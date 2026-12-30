import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLUGIN_VERSION } from './rules.mjs';
import { buildProbeExpression, buildRendererScript } from './renderer.mjs';

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]']);

export function defaultPortFile(platform = process.platform, env = process.env, home = homedir()) {
  if (env.AGY_DEVTOOLS_PORT_FILE) return env.AGY_DEVTOOLS_PORT_FILE;
  if (platform === 'darwin') {
    return join(home, 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort');
  }
  if (platform === 'win32') {
    return join(env.APPDATA || join(home, 'AppData', 'Roaming'), 'Antigravity', 'DevToolsActivePort');
  }
  return join(env.XDG_CONFIG_HOME || join(home, '.config'), 'Antigravity', 'DevToolsActivePort');
}

export function defaultLogFile(env = process.env, home = homedir()) {
  const dir = env.PLUGIN_DATA
    ? join(env.PLUGIN_DATA, 'logs')
    : join(home, '.gemini', 'antigravity', 'sidecar_data', 'agy-subagent-capsule', 'logs');
  return join(dir, 'sidecar.log');
}

export function createLogger(logFile = defaultLogFile()) {
  let ensured = false;
  return line => {
    const entry = `[${new Date().toISOString()}] ${line}\n`;
    try {
      if (!ensured) {
        mkdirSync(dirname(logFile), { recursive: true });
        ensured = true;
      }
      appendFileSync(logFile, entry, 'utf8');
    } catch {
      // Never crash sidecar on log write failures.
    }
  };
}

export function readDevToolsPort(portFile = defaultPortFile()) {
  if (!existsSync(portFile)) return null;
  try {
    const firstLine = readFileSync(portFile, 'utf8').split(/\r?\n/)[0]?.trim();
    const port = Number(firstLine);
    return Number.isInteger(port) && port > 0 && port <= 65535 ? port : null;
  } catch {
    return null;
  }
}

export function filterChatPages(targets, port) {
  const expectedWsOrigin = `ws://127.0.0.1:${port}`;
  return targets.filter(t => {
    if (!t || t.type !== 'page' || typeof t.id !== 'string' || !t.id) return false;
    try {
      const pageUrl = new URL(t.url);
      if ((pageUrl.protocol !== 'http:' && pageUrl.protocol !== 'https:') || !LOOPBACK_HOSTS.has(pageUrl.hostname)) {
        return false;
      }
      const wsUrl = new URL(t.webSocketDebuggerUrl);
      if (wsUrl.origin !== expectedWsOrigin || !wsUrl.pathname.startsWith('/devtools/page/')) {
        return false;
      }
      return !wsUrl.username && !wsUrl.password && !wsUrl.search && !wsUrl.hash;
    } catch {
      return false;
    }
  });
}

export function evaluateOverCdp(wsUrl, expression, timeoutMs = 4000) {
  return new Promise((resolvePromise, reject) => {
    const ws = new WebSocket(wsUrl);
    let settled = false;
    const finish = (err, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { ws.close(); } catch {}
      if (err) reject(err);
      else resolvePromise(val);
    };
    const timer = setTimeout(() => finish(new Error('CDP evaluate timeout')), timeoutMs);
    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: { expression, returnByValue: true, awaitPromise: false },
      }));
    });
    ws.addEventListener('message', event => {
      try {
        const msg = JSON.parse(String(event.data));
        if (msg.id !== 1) return;
        if (msg.error) finish(new Error(msg.error.message || 'CDP error'));
        else if (msg.result?.exceptionDetails) finish(new Error(msg.result.exceptionDetails.text || 'Runtime exception'));
        else finish(null, msg.result?.result?.value);
      } catch (err) {
        finish(err);
      }
    });
    ws.addEventListener('error', () => finish(new Error('CDP WebSocket error')));
    ws.addEventListener('close', () => finish(new Error('CDP WebSocket closed before response')));
  });
}

export async function syncOnce({
  portFile = defaultPortFile(),
  probe = buildProbeExpression(PLUGIN_VERSION),
  script = buildRendererScript(),
  evaluate = evaluateOverCdp,
  fetchImpl = fetch,
  log = () => {},
} = {}) {
  const port = readDevToolsPort(portFile);
  if (!port) return { status: 'no-port', mounted: 0, skipped: 0, pages: 0 };

  let targets;
  try {
    const resp = await fetchImpl(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(2000) });
    if (!resp.ok) return { status: 'http-error', mounted: 0, skipped: 0, pages: 0 };
    targets = await resp.json();
  } catch {
    return { status: 'unreachable', mounted: 0, skipped: 0, pages: 0 };
  }

  const pages = filterChatPages(Array.isArray(targets) ? targets : [], port);
  let mounted = 0;
  let skipped = 0;
  for (const page of pages) {
    try {
      const state = await evaluate(page.webSocketDebuggerUrl, probe);
      if (state === 'ready' || state === 'upgrade') {
        const res = await evaluate(page.webSocketDebuggerUrl, script);
        if (res === 'mounted') {
          mounted++;
          log(`Mounted v${PLUGIN_VERSION} (${state}) on page ${page.id}`);
        } else {
          skipped++;
        }
      } else {
        skipped++;
      }
    } catch (err) {
      skipped++;
      log(`CDP error on page ${page.id}: ${err?.message || err}`);
    }
  }
  return { status: 'ok', mounted, skipped, pages: pages.length };
}

export async function startSidecar({
  portFile = defaultPortFile(),
  intervalMs = 1500,
  log = createLogger(),
} = {}) {
  const probe = buildProbeExpression(PLUGIN_VERSION);
  const script = buildRendererScript();
  let stopped = false;
  let running = false;
  let lastStatus = '';

  log(`Sidecar starting (v${PLUGIN_VERSION}), portFile=${portFile}`);

  const tick = async () => {
    if (stopped || running) return;
    running = true;
    try {
      const result = await syncOnce({ portFile, probe, script, log });
      if (result.status !== lastStatus) {
        lastStatus = result.status;
        log(`Sync status=${result.status}, pages=${result.pages}, mounted=${result.mounted}`);
      }
    } catch (err) {
      log(`Tick error: ${err?.message || err}`);
    } finally {
      running = false;
    }
  };

  await tick();
  const timer = setInterval(tick, intervalMs);

  return {
    probe,
    script,
    stop: () => {
      stopped = true;
      clearInterval(timer);
      log('Sidecar stopped.');
    },
  };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  startSidecar().then(sidecar => {
    const shutdown = () => {
      sidecar.stop();
      process.exit(0);
    };
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
  }).catch(err => {
    console.error('[agy-subagent-capsule sidecar]', err?.message || err);
    process.exit(1);
  });
}

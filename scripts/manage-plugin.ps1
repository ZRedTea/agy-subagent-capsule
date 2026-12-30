param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('install', 'uninstall')]
    [string]$Action,
    [string]$PluginsDirectory = (Join-Path $env:USERPROFILE '.gemini\config\plugins')
)

$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$pluginName = 'agy-subagent-capsule'
$pluginRoot = [IO.Path]::GetFullPath($PluginsDirectory).TrimEnd('\', '/')
$destination = [IO.Path]::GetFullPath((Join-Path $pluginRoot $pluginName))

if ((Split-Path -Parent $destination) -ne $pluginRoot -or (Split-Path -Leaf $destination) -ne $pluginName) {
    throw "Invalid plugin destination: $destination"
}
if ((Test-Path -LiteralPath $destination) -and ((Get-Item -LiteralPath $destination -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
    throw "Plugin destination is a link. Remove it manually first: $destination"
}

if ($Action -eq 'uninstall') {
    if (Test-Path -LiteralPath $destination) {
        Remove-Item -LiteralPath $destination -Recurse -Force
        Write-Host "Removed $pluginName from $destination"
    } else {
        Write-Host "Not installed: $destination"
    }
    exit 0
}

New-Item -ItemType Directory -Path $pluginRoot -Force | Out-Null

# Copy files directly into the target directory so updates succeed cleanly on Windows
# even while Antigravity's running sidecar holds a CWD handle on sidecars\agy_subagent_capsule.
New-Item -ItemType Directory -Path $destination -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $repoRoot 'plugin.json') -Destination $destination -Force
Copy-Item -LiteralPath (Join-Path $repoRoot 'logo.svg') -Destination $destination -Force
$destSidecars = Join-Path $destination 'sidecars'
New-Item -ItemType Directory -Path $destSidecars -Force | Out-Null
Copy-Item -Path (Join-Path $repoRoot 'sidecars\*') -Destination $destSidecars -Recurse -Force

Write-Host "Installed/updated $pluginName at $destination"
Write-Host "Enable $pluginName in Antigravity Plugins (Customizations -> Installed)."

@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File ".\scripts\manage-plugin.ps1" -Action install %*
if errorlevel 1 goto :fail
powershell -NoProfile -ExecutionPolicy Bypass -File ".\scripts\enable-cdp.ps1" -Ask
if errorlevel 1 goto :fail
exit /b 0
:fail
set "EXIT_CODE=%errorlevel%"
pause
exit /b %EXIT_CODE%

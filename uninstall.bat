@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File ".\scripts\manage-plugin.ps1" -Action uninstall
if errorlevel 1 pause

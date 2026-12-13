@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Stopping Gemini Pet and watcher...
powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='electron.exe'\" | Where-Object { $_.CommandLine -like '*Antigravity-Gemini-Pet*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='wscript.exe'\" | Where-Object { $_.CommandLine -like '*antigravity-watcher.vbs*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
node scripts\uninstall-hook.js
echo.
echo [OK] Uninstalled hooks and startup watcher. You may now delete this folder if desired.
pause

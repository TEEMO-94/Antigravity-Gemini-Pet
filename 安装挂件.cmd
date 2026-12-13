@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ===============================================
echo   Antigravity Gemini Pet - One-Click Installer
echo ===============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Please install Node.js 18+ from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules\electron\dist\electron.exe" (
  echo [1/3] Installing Electron desktop runtime...
  set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
  set ELECTRON_CUSTOM_DIR={{ version }}
  call npm.cmd install --no-audit --no-fund
  if not exist "node_modules\electron\dist\electron.exe" (
    node node_modules\electron\install.js
  )
) else (
  echo [1/3] Electron runtime already installed.
)

if not exist "node_modules\electron\dist\electron.exe" (
  echo [ERROR] Electron download failed. Check network or retry.
  pause
  exit /b 1
)

echo [2/3] Registering Antigravity global task-done hook...
node scripts\install-hook.js
if errorlevel 1 (
  echo [WARN] Hook registration skipped or failed. You can still run the desktop pet standalone.
)

echo [3/3] Launching Gemini Pet and Antigravity follow watcher...
start "" /D "%~dp0." "%~dp0node_modules\electron\dist\electron.exe" "%~dp0." --from-watcher
start "" wscript.exe "%~dp0antigravity-watcher.vbs"

echo.
echo [OK] Done! Gemini-chan is now live in the bottom-right corner.
echo Tip: Open a new Antigravity chat or restart Antigravity for hooks to take effect.
pause

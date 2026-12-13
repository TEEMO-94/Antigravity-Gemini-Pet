@echo off
cd /d "%~dp0"
if not exist "node_modules\electron\dist\electron.exe" (
  call "%~dp0安装挂件.cmd"
  exit /b
)
start "" /D "%~dp0." "%~dp0node_modules\electron\dist\electron.exe" "%~dp0."

@echo off
powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='electron.exe'\" | Where-Object { $_.CommandLine -like '*Antigravity-Gemini-Pet*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"
echo Gemini Pet stopped.

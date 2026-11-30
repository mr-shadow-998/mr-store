@echo off
setlocal
set "ROOT=%USERPROFILE%\Desktop\MR-Store-Agent"
if not exist "%ROOT%" mkdir "%ROOT%"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $u='https://raw.githubusercontent.com/mr-shadow-998/mr-store/main/tools/setup-queue-agent.ps1'; $p=Join-Path $env:USERPROFILE 'Desktop\MR-Store-Agent\setup-queue-agent.ps1'; Invoke-WebRequest -Uri $u -OutFile $p -UseBasicParsing; & $p"
if errorlevel 1 (
  echo.
  echo Setup ruk gaya. Desktop par help.txt parhein.
  pause
  exit /b 1
)
echo.
echo MR Store Queue Agent setup complete.
pause

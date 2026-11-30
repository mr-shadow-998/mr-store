@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $d=[Environment]::GetFolderPath('Desktop'); $r=Join-Path $d 'MR-Store-Agent'; New-Item -ItemType Directory -Force -Path $r | Out-Null; $p=Join-Path $r 'setup-queue-agent.ps1'; Invoke-WebRequest -Uri 'https://raw.githubusercontent.com/mr-shadow-998/mr-store/main/tools/setup-queue-agent.ps1' -OutFile $p -UseBasicParsing; & $p"
if errorlevel 1 (
  echo.
  echo Setup ruk gaya. Desktop par help.txt parhein.
  pause
  exit /b 1
)
echo.
echo MR Store Queue Agent setup complete.
pause

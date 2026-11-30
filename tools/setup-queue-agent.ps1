$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$Desktop = [Environment]::GetFolderPath("Desktop")
$AgentRoot = Join-Path $Desktop "MR-Store-Agent"
$Workspace = Join-Path $AgentRoot "workspace"
$KeyDir = Join-Path $env:LOCALAPPDATA "MRStoreAgent"
$KeyFile = Join-Path $KeyDir "gemini.dpapi"
$Queue = Join-Path $Desktop "que.txt"
$Answer = Join-Path $Desktop "ans.txt"
$Help = Join-Path $Desktop "help.txt"
$TaskName = "MR Store Queue Agent"

New-Item -ItemType Directory -Force -Path $AgentRoot,$Workspace,$KeyDir | Out-Null
foreach($f in @($Queue,$Answer,$Help)){if(!(Test-Path -LiteralPath $f)){New-Item -ItemType File -Path $f -Force|Out-Null}}
$Watcher = Join-Path $AgentRoot "queue-agent.ps1"
$watcherUrl = "https://raw.githubusercontent.com/mr-shadow-998/mr-store/main/tools/queue-agent.ps1"
Invoke-WebRequest -Uri $watcherUrl -OutFile $Watcher -UseBasicParsing

# Gemini key ko clipboard se read karke Windows DPAPI CurrentUser se encrypt karein.
if(!(Test-Path -LiteralPath $KeyFile)){
  $key = (Get-Clipboard -Raw).Trim()
  if($key -notmatch '^AIza[0-9A-Za-z_-]{20,}

# Public MR Store repo ka local working copy (no secrets included).
$zip = Join-Path $AgentRoot "mr-store-main.zip"
$repoDir = Join-Path $Workspace "mr-store"
if(!(Test-Path -LiteralPath $repoDir)){
  Invoke-WebRequest -Uri "https://github.com/mr-shadow-998/mr-store/archive/refs/heads/main.zip" -OutFile $zip -UseBasicParsing
  Expand-Archive -LiteralPath $zip -DestinationPath $Workspace -Force
  $extracted = Join-Path $Workspace "mr-store-main"
  if(Test-Path -LiteralPath $extracted){Rename-Item -LiteralPath $extracted -NewName "mr-store"}
  Remove-Item -LiteralPath $zip -Force -ErrorAction SilentlyContinue
}

# Purane queue content ko automatically process na karein; user ki agli edit se start hoga.
$raw = Get-Content -LiteralPath $Queue -Raw -Encoding UTF8
$sha = [System.Security.Cryptography.SHA256]::Create()
try{$hash=[Convert]::ToBase64String($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($raw)))}finally{$sha.Dispose()}
@{lastHash=$hash;failedHash=""}|ConvertTo-Json|Set-Content -LiteralPath (Join-Path $AgentRoot "state.json") -Encoding UTF8

$argument = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $Watcher + '"'
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $argument
$trigger = New-ScheduledTaskTrigger -AtLogOn
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description "Checks Desktop que.txt every minute and writes Roman Urdu answers to ans.txt." -Force | Out-Null
Start-ScheduledTask -TaskName $TaskName
Write-Output "MR Store Queue Agent setup complete. Existing que.txt content preserved; next new edit will be processed."
Write-Output "Stop karne ke liye Desktop\MR-Store-Agent\STOP_AGENT file banayein."
){
    Add-Content -LiteralPath $Help -Value ("[" + (Get-Date -Format s) + "] Google AI Studio se Gemini API key copy karein, phir setup script dobara chalayein. Clipboard mein valid key nahi mili.") -Encoding UTF8
    throw "Clipboard mein valid Gemini API key nahi mili. Key ko chat mein paste na karein."
  }
  Add-Type -AssemblyName System.Security
  $bytes = [Text.Encoding]::UTF8.GetBytes($key)
  $encrypted = [Security.Cryptography.ProtectedData]::Protect($bytes,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
  [IO.File]::WriteAllBytes($KeyFile,$encrypted)
  [Array]::Clear($bytes,0,$bytes.Length)
  $key = $null
  Set-Clipboard -Value ""
}

# Public MR Store repo ka local working copy (no secrets included).
$zip = Join-Path $AgentRoot "mr-store-main.zip"
$repoDir = Join-Path $Workspace "mr-store"
if(!(Test-Path -LiteralPath $repoDir)){
  Invoke-WebRequest -Uri "https://github.com/mr-shadow-998/mr-store/archive/refs/heads/main.zip" -OutFile $zip -UseBasicParsing
  Expand-Archive -LiteralPath $zip -DestinationPath $Workspace -Force
  $extracted = Join-Path $Workspace "mr-store-main"
  if(Test-Path -LiteralPath $extracted){Rename-Item -LiteralPath $extracted -NewName "mr-store"}
  Remove-Item -LiteralPath $zip -Force -ErrorAction SilentlyContinue
}

# Purane queue content ko automatically process na karein; user ki agli edit se start hoga.
$raw = Get-Content -LiteralPath $Queue -Raw -Encoding UTF8
$sha = [System.Security.Cryptography.SHA256]::Create()
try{$hash=[Convert]::ToBase64String($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($raw)))}finally{$sha.Dispose()}
@{lastHash=$hash;failedHash=""}|ConvertTo-Json|Set-Content -LiteralPath (Join-Path $AgentRoot "state.json") -Encoding UTF8

$argument = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $Watcher + '"'
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $argument
$trigger = New-ScheduledTaskTrigger -AtLogOn
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description "Checks Desktop que.txt every minute and writes Roman Urdu answers to ans.txt." -Force | Out-Null
Start-ScheduledTask -TaskName $TaskName
Write-Output "MR Store Queue Agent setup complete. Existing que.txt content preserved; next new edit will be processed."
Write-Output "Stop karne ke liye Desktop\MR-Store-Agent\STOP_AGENT file banayein."

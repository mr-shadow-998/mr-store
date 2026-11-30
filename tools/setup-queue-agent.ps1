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
New-Item -ItemType Directory -Force -Path $AgentRoot, $Workspace, $KeyDir | Out-Null
foreach ($file in @($Queue, $Answer, $Help)) { if (!(Test-Path -LiteralPath $file)) { New-Item -ItemType File -Path $file -Force | Out-Null } }
trap {
  try { Add-Content -LiteralPath $Help -Value ("[" + (Get-Date -Format s) + "] Setup error: " + $_.Exception.Message) -Encoding UTF8 } catch {}
  throw
}
$clipboardText = (Get-Clipboard -Raw).Trim()
if ($clipboardText -match '^AIza[0-9A-Za-z_-]{20,}
$watcherUrl = "https://raw.githubusercontent.com/mr-shadow-998/mr-store/main/tools/queue-agent.ps1"
$Watcher = Join-Path $AgentRoot "queue-agent.ps1"
Invoke-WebRequest -Uri $watcherUrl -OutFile $Watcher -UseBasicParsing
$tokens = $null
$parseErrors = $null
[System.Management.Automation.Language.Parser]::ParseFile($Watcher, [ref]$tokens, [ref]$parseErrors) | Out-Null
if ($parseErrors.Count -gt 0) {
  $details = ($parseErrors | ForEach-Object { $_.Message }) -join "; "
  Add-Content -LiteralPath $Help -Value ("[" + (Get-Date -Format s) + "] Agent script syntax error: " + $details) -Encoding UTF8
  throw "Queue agent script syntax check fail ho gaya. help.txt check karein."
}
$repoDir = Join-Path $Workspace "mr-store"
if (!(Test-Path -LiteralPath $repoDir)) {
  $zip = Join-Path $AgentRoot "mr-store-main.zip"
  Invoke-WebRequest -Uri "https://github.com/mr-shadow-998/mr-store/archive/refs/heads/main.zip" -OutFile $zip -UseBasicParsing
  Expand-Archive -LiteralPath $zip -DestinationPath $Workspace -Force
  $extracted = Join-Path $Workspace "mr-store-main"
  if (Test-Path -LiteralPath $extracted) { Rename-Item -LiteralPath $extracted -NewName "mr-store" }
  Remove-Item -LiteralPath $zip -Force -ErrorAction SilentlyContinue
}
$StateFile = Join-Path $AgentRoot "state.json"
$raw = Get-Content -LiteralPath $Queue -Raw -Encoding UTF8
$sha = [System.Security.Cryptography.SHA256]::Create()
try { $hash = [Convert]::ToBase64String($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($raw))) } finally { $sha.Dispose() }
if (Test-Path -LiteralPath $StateFile) {
  try { $state = Get-Content -LiteralPath $StateFile -Raw -Encoding UTF8 | ConvertFrom-Json; $state.failedHash = ""; $state | ConvertTo-Json | Set-Content -LiteralPath $StateFile -Encoding UTF8 }
  catch { @{ lastHash = $hash; failedHash = "" } | ConvertTo-Json | Set-Content -LiteralPath $StateFile -Encoding UTF8 }
} else { @{ lastHash = $hash; failedHash = "" } | ConvertTo-Json | Set-Content -LiteralPath $StateFile -Encoding UTF8 }
$argument = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $Watcher + '"'
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $argument
$trigger = New-ScheduledTaskTrigger -AtLogOn
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description "MR Store queue agent: Desktop que.txt ko har 60 seconds check karta hai aur Roman Urdu jawab ans.txt mein likhta hai." -Force | Out-Null
Start-ScheduledTask -TaskName $TaskName
Write-Output "MR Store Queue Agent install/start ho gaya."
Write-Output "Queue: $Queue"
Write-Output "Answers: $Answer"
Write-Output "Issues: $Help"
Write-Output "Stop: Desktop\MR-Store-Agent\STOP_AGENT file banayein."
) {
  Add-Type -AssemblyName System.Security
  $bytes = [Text.Encoding]::UTF8.GetBytes($clipboardText)
  try {
    $encrypted = [Security.Cryptography.ProtectedData]::Protect($bytes, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser)
    [IO.File]::WriteAllBytes($KeyFile, $encrypted)
  } finally {
    [Array]::Clear($bytes, 0, $bytes.Length)
    $clipboardText = $null
    Set-Clipboard -Value ""
  }
} elseif (!(Test-Path -LiteralPath $KeyFile)) {
  Add-Content -LiteralPath $Help -Value ("[" + (Get-Date -Format s) + "] Gemini API key clipboard mein nahi mili. Google AI Studio mein key create karke copy karein, phir launcher dobara chalayein. Key ko que.txt ya ChatGPT chat mein paste na karein.") -Encoding UTF8
  throw "Clipboard mein valid Gemini API key nahi mili. Key ko chat mein paste na karein."
}
$watcherUrl = "https://raw.githubusercontent.com/mr-shadow-998/mr-store/main/tools/queue-agent.ps1"
$Watcher = Join-Path $AgentRoot "queue-agent.ps1"
Invoke-WebRequest -Uri $watcherUrl -OutFile $Watcher -UseBasicParsing
$repoDir = Join-Path $Workspace "mr-store"
if (!(Test-Path -LiteralPath $repoDir)) {
  $zip = Join-Path $AgentRoot "mr-store-main.zip"
  Invoke-WebRequest -Uri "https://github.com/mr-shadow-998/mr-store/archive/refs/heads/main.zip" -OutFile $zip -UseBasicParsing
  Expand-Archive -LiteralPath $zip -DestinationPath $Workspace -Force
  $extracted = Join-Path $Workspace "mr-store-main"
  if (Test-Path -LiteralPath $extracted) { Rename-Item -LiteralPath $extracted -NewName "mr-store" }
  Remove-Item -LiteralPath $zip -Force -ErrorAction SilentlyContinue
}
$StateFile = Join-Path $AgentRoot "state.json"
$raw = Get-Content -LiteralPath $Queue -Raw -Encoding UTF8
$sha = [System.Security.Cryptography.SHA256]::Create()
try { $hash = [Convert]::ToBase64String($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($raw))) } finally { $sha.Dispose() }
if (Test-Path -LiteralPath $StateFile) {
  try { $state = Get-Content -LiteralPath $StateFile -Raw -Encoding UTF8 | ConvertFrom-Json; $state.failedHash = ""; $state | ConvertTo-Json | Set-Content -LiteralPath $StateFile -Encoding UTF8 }
  catch { @{ lastHash = $hash; failedHash = "" } | ConvertTo-Json | Set-Content -LiteralPath $StateFile -Encoding UTF8 }
} else { @{ lastHash = $hash; failedHash = "" } | ConvertTo-Json | Set-Content -LiteralPath $StateFile -Encoding UTF8 }
$argument = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $Watcher + '"'
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $argument
$trigger = New-ScheduledTaskTrigger -AtLogOn
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description "MR Store queue agent: Desktop que.txt ko har 60 seconds check karta hai aur Roman Urdu jawab ans.txt mein likhta hai." -Force | Out-Null
Start-ScheduledTask -TaskName $TaskName
Write-Output "MR Store Queue Agent install/start ho gaya."
Write-Output "Queue: $Queue"
Write-Output "Answers: $Answer"
Write-Output "Issues: $Help"
Write-Output "Stop: Desktop\MR-Store-Agent\STOP_AGENT file banayein."

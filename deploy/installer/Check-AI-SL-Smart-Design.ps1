# AI SL Smart Design - health check (read only: it changes nothing on this PC).
# Start menu > AI SL Smart Design > Check AI SL Smart Design, or: powershell -ExecutionPolicy Bypass -File Check-AI-SL-Smart-Design.ps1
# Each line says OK or PROBLEM, and what to do about a problem.
$ErrorActionPreference = 'SilentlyContinue'
$Id = '2f01d600-c9ec-4d94-ade9-69b8b6f0bfa7'
$Port = 44317
$App = Join-Path $env:LOCALAPPDATA 'Programs\AIVisualBuilderPilot'
$problems = 0
function Line($ok, $what, $fix) {
    if ($ok) { Write-Host "  OK       $what" -ForegroundColor Green }
    else { Write-Host "  PROBLEM  $what" -ForegroundColor Red; if ($fix) { Write-Host "           -> $fix" -ForegroundColor Yellow }; $script:problems++ }
}
Write-Host ''
Write-Host 'AI SL Smart Design - check' -ForegroundColor Cyan
Write-Host ''

# 1. installed
Line (Test-Path (Join-Path $App 'app\server.py')) 'Installed on this PC (for this Windows user)' 'Run AI-SL-Smart-Design-Setup.exe.'

# 2. the local service answers over https (this also proves the certificate is trusted)
$svc = $false; $tls = $false
try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 6 "https://localhost:$Port/v10.html"; $svc = $r.StatusCode -eq 200; $tls = $true }
catch { if ("$($_.Exception.Message)" -match 'trust|SSL|TLS|certificate') { $tls = $false; $svc = $true } }
Line $svc "The AI SL Smart Design service is running (https://localhost:$Port)" 'Sign out of Windows and back in (it starts at sign-in), or run the setup exe again.'
if ($svc) { Line $tls 'Its security certificate is trusted' 'Run the setup exe again and click Yes when Windows asks to install the certificate.' }

# 3. activation
if ($svc -and $tls) {
    try {
        $a = (Invoke-WebRequest -UseBasicParsing -TimeoutSec 6 -Headers @{ 'X-AIVB-Client' = '1' } "https://localhost:$Port/api/activation").Content | ConvertFrom-Json
        Line ([bool]$a.ok) ("Activated" + $(if ($a.expires) { " (valid until $($a.expires))" } else { '' })) ("Not activated yet: " + $(if ($a.message) { $a.message } else { 'open AI SL Smart Design in PowerPoint and enter your activation key.' }))
    } catch { Line $false 'Activation could be read' 'Restart the PC and run this check again.' }
}

# 4. the add-in in PowerPoint: from the Microsoft 365 admin center (Centralized Deployment)
$wef = Join-Path $env:LOCALAPPDATA 'Microsoft\Office\16.0\Wef'
$central = [bool](Get-ChildItem $wef -Recurse -File | Select-String -Pattern $Id -List | Select-Object -First 1)
$dev = [bool](Get-ItemProperty 'HKCU:\Software\Microsoft\Office\16.0\WEF\Developer' -Name $Id)
Line ($central -or $dev) 'The add-in has reached PowerPoint' ('Not yet. Check: (1) IT deployed it in the Microsoft 365 admin center to you or the whole organization; ' +
    '(2) PowerPoint is signed in with your WORK account (File > Account); (3) sign out of Office and back in, restart PowerPoint; it can take up to 24 hours after the deployment.')
if ($central -and $dev) { Line $false 'The add-in is registered only once' 'It is both admin-deployed and developer-registered: remove the developer registration (ask the AI SL Smart Design owner).' }
Write-Host ("           (source: " + $(if ($central) { 'Microsoft 365 admin center' } elseif ($dev) { 'developer registration on this PC' } else { 'none yet' }) + ')') -ForegroundColor DarkGray

# 5. PowerPoint account and version
# (newer Office keeps its sign-in elsewhere, so this is a hint, not a problem: a company SharePoint site in Office's
#  settings or an organisation identity means a work account was used)
$idn = Get-ItemProperty 'HKCU:\Software\Microsoft\Office\16.0\Common\Identity'
$ids = @(Get-ChildItem 'HKCU:\Software\Microsoft\Office\16.0\Common\Identity\Identities' | ForEach-Object { Get-ItemProperty $_.PSPath } | Where-Object { $_.ProviderId -match 'AD|OrgId' -or $_.IdP -match 'AAD|OrgId' })
if ($ids.Count -or "$($idn.TrustedSiteUrlForUserAgentVersionInfo)" -match 'sharepoint\.com' -or $idn.ADUserName) {
    Write-Host '  OK       Office has been used with a work account' -ForegroundColor Green
} else {
    Write-Host '  NOTE     Could not confirm a work account in Office: check File > Account shows your company account.' -ForegroundColor Yellow
}
$ver = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Office\ClickToRun\Configuration').VersionToReport
Line ([bool]$ver) ("Microsoft 365 PowerPoint" + $(if ($ver) { " $ver" } else { '' })) 'Install Microsoft 365 Apps (PowerPoint 2016 MSI and older versions do not support this add-in).'

# 6. the company add-ins behind the SL Design, SL Animation and SL Smart Design tools
foreach ($n in 'SL_Smart_Design_v2_Key_Dec_25', 'SL_Audomation') {
    $k = Get-ItemProperty "HKCU:\Software\Microsoft\Office\16.0\PowerPoint\AddIns\$n"
    Line ([bool]$k -and $k.AutoLoad -eq 1) "$n is set to load with PowerPoint" 'Run the setup exe again (with PowerPoint closed).'
}

Write-Host ''
if ($problems) { Write-Host "$problems problem(s) found - fix them in the order shown, then run this check again." -ForegroundColor Yellow }
else { Write-Host 'Everything is in place. In PowerPoint: Home > AI SL Smart Design.' -ForegroundColor Green }
Write-Host ''
if ($Host.Name -eq 'ConsoleHost' -and -not $env:AIVB_CHECK_NOPAUSE) { Read-Host 'Press Enter to close' | Out-Null }

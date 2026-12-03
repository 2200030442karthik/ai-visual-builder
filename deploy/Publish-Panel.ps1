# AI SL Smart Design - publish the panel to the web (GitHub Pages), where Microsoft 365 Centralized Deployment loads it.
# The manifest IT deployed points to https://2200030442karthik.github.io/ai-visual-builder/local-ai/v10.html.
# That address is served by a small PUBLIC repository (github.com/2200030442karthik/ai-visual-builder) that holds ONLY
# the panel: the pages, the browser scripts, the design packs, the icons and the vendor libraries. The full project
# (service, activation, installer, tests) stays in the PRIVATE source repository and is never copied there.
# Every PowerPoint gets the new panel the next time it opens it (about a minute after the push). No IT, no reinstall.
# The service on each PC (activation, Claude, PowerPoint commands) changes only with a new exe (Make-InstallerExe.ps1).
# Usage: powershell -ExecutionPolicy Bypass -File deploy\Publish-Panel.ps1
$ErrorActionPreference = 'Stop'
$PanelRepo = 'https://github.com/2200030442karthik/ai-visual-builder.git'
$Root = Split-Path -Parent $PSScriptRoot
$Src = Join-Path $Root 'local-ai'
Set-Location $Root
if (git status --porcelain) { throw 'Commit your changes first (git status shows uncommitted work).' }

# Only these files are published (tracked in git, so nothing private or generated can slip in).
$files = git -C $Src ls-files -- '*.html' '*.js' 'packs/*.js' 'vendor/*' 'assets/*' |
    Where-Object { $_ -notmatch '/' -or $_ -match '^(packs|vendor|assets)/' } |
    Where-Object { $_ -notmatch '^tests/' -and $_ -ne 'admin.html' } |
    Where-Object { $_ -match '\.(html|js|png|json|txt)$' } |
    Where-Object { $_ -notmatch '\.json$' -or $_ -match '^assets/.+/(index|iconlib)\.json$' }
if (-not ($files -contains 'v10.html') -or -not ($files -contains 'hostbase.js')) { throw 'The panel files were not found.' }

$wt = Join-Path $env:TEMP "aislsd-panel-$PID"
git clone -q --depth 1 $PanelRepo $wt
if ($LASTEXITCODE -ne 0) { throw "Could not clone $PanelRepo (does the public panel repository exist?)." }
try {
    Get-ChildItem $wt -Force | Where-Object Name -ne '.git' | Remove-Item -Recurse -Force
    foreach ($f in $files) {
        $to = Join-Path $wt ('local-ai\' + $f)
        New-Item -ItemType Directory -Force (Split-Path $to) | Out-Null
        Copy-Item (Join-Path $Src $f) $to
    }
    Set-Content -Encoding ascii (Join-Path $wt '.nojekyll') ''
    Set-Content -Encoding ascii (Join-Path $wt 'README.md') "AI SL Smart Design - PowerPoint panel (web files only). It needs the AI SL Smart Design installer and an activation key to work."
    $leak = Get-ChildItem $wt -Recurse -File | Where-Object { $_.FullName -notmatch '\\\.git\\' -and $_.Extension -match '^\.(py|ps1|bat|csv|ppam|exe|pem|pfx|key|bin)$' }
    if ($leak) { throw "Refusing to publish: $($leak.Name -join ', ')" }
    git -C $wt add -A
    if (-not (git -C $wt status --porcelain)) { Write-Host 'The published panel is already up to date.' -ForegroundColor Green; return }
    $rev = (git rev-parse --short HEAD).Trim()
    git -C $wt commit -q -m "Panel from source $rev"
    git -C $wt push -q origin HEAD:main
    if ($LASTEXITCODE -ne 0) { throw 'The push to GitHub failed. Nothing was published.' }
    Write-Host "Published $($files.Count) panel files (source $rev)." -ForegroundColor Green
    Write-Host 'GitHub Pages updates in about a minute: https://2200030442karthik.github.io/ai-visual-builder/local-ai/v10.html' -ForegroundColor Green
} finally {
    Set-Location $Root
    Remove-Item -Recurse -Force $wt -ErrorAction SilentlyContinue
}

# AI SL Smart Design - publish the panel to the web (GitHub Pages), where Microsoft 365 Centralized Deployment loads it.
# The manifest IT deployed points to https://2200030442karthik.github.io/ai-visual-builder/local-ai/v10.html, which
# GitHub Pages serves from the "main" branch. This merges the current branch into main and pushes it: every PowerPoint
# gets the new panel the next time it opens it (about a minute after the push). No IT, no reinstall.
# The service on each PC (activation, Claude, PowerPoint commands) changes only with a new exe (Make-InstallerExe.ps1).
# Usage: powershell -ExecutionPolicy Bypass -File deploy\Publish-Panel.ps1
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
if (git status --porcelain) { throw 'Commit your changes first (git status shows uncommitted work).' }
$branch = (git branch --show-current).Trim()
if ($branch -eq 'main') { throw 'Run this from your working branch, not main.' }
git fetch -q origin
$wt = Join-Path $env:TEMP "aislsd-publish-$PID"
git worktree add -q -B main $wt origin/main
try {
    git -C $wt merge --no-edit -m "Publish the panel from $branch" $branch
    if ($LASTEXITCODE -ne 0) { throw "The merge into main stopped (conflict). Nothing was published." }
    git -C $wt push -q origin main
    if ($LASTEXITCODE -ne 0) { throw 'The push to GitHub failed. Nothing was published.' }
    Write-Host "Published: main is now $((git -C $wt log -1 --format='%h %s').Trim())" -ForegroundColor Green
    Write-Host 'GitHub Pages updates in about a minute: https://2200030442karthik.github.io/ai-visual-builder/local-ai/v10.html' -ForegroundColor Green
} finally {
    git worktree remove --force $wt
}

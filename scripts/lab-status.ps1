# Quick lab status check
$ErrorActionPreference = "Stop"
$projectRoot = Split-Path $PSScriptRoot -Parent
Set-Location $projectRoot

$nodePath = "C:\Program Files\nodejs"
$gitPath = "C:\Program Files\Git\cmd"
$ghPath = "C:\Program Files\GitHub CLI"
$env:Path = "$nodePath;$gitPath;$ghPath;$env:Path"

Write-Host "=== Lab Status ===" -ForegroundColor Cyan
Write-Host ""

function Show-Status($name, $ok, $detail) {
    if ($ok) {
        Write-Host "[OK] $name" -ForegroundColor Green -NoNewline
    } else {
        Write-Host "[--] $name" -ForegroundColor Yellow -NoNewline
    }
    if ($detail) {
        Write-Host " - $detail"
    } else {
        Write-Host ""
    }
}

Show-Status "Node.js" ([bool](Get-Command node -ErrorAction SilentlyContinue)) (node --version 2>$null)
Show-Status "Git" ([bool](Get-Command git -ErrorAction SilentlyContinue)) (git --version 2>$null)
Show-Status "GitHub CLI" ([bool](Get-Command gh -ErrorAction SilentlyContinue)) ((gh --version 2>$null | Select-Object -First 1))
Show-Status "dist/main.cjs" (Test-Path "dist/main.cjs") $null
Show-Status "dist/post.cjs" (Test-Path "dist/post.cjs") $null
Show-Status "node_modules" (Test-Path "node_modules") $null

$credentialsReady = $false
if (Test-Path "lab.env") {
    $labEnv = Get-Content "lab.env" -Raw
    $credentialsReady = -not (
        $labEnv -match "your-client-id-here" -or
        $labEnv -match "your-user/your-repo" -or
        $labEnv -match "path\\to\\your-app"
    )
    if ($credentialsReady) {
        Show-Status "lab.env" $true "configured"
    } else {
        Show-Status "lab.env" $true "placeholders - run npm run configure-lab"
    }
} else {
    Show-Status "lab.env" $false "missing - run npm run setup-lab"
}

$ghAuthed = $false
if (Get-Command gh -ErrorAction SilentlyContinue) {
    $prev = $ErrorActionPreference
    $ErrorActionPreference = "SilentlyContinue"
    gh auth status 2>&1 | Out-Null
    $ghAuthed = $LASTEXITCODE -eq 0
    $ErrorActionPreference = $prev
}
if ($ghAuthed) {
    Show-Status "gh authenticated" $true $null
} else {
    Show-Status "gh authenticated" $false "run gh auth login"
}

Write-Host ""
Write-Host "Next command:" -ForegroundColor Cyan
if ((Test-Path "lab.env") -and $credentialsReady) {
    Write-Host "  npm run lab"
} else {
    Write-Host "  npm run continue-lab"
}
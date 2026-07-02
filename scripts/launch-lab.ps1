# One-command lab launcher for first-time setup
$ErrorActionPreference = "Stop"
$projectRoot = Split-Path $PSScriptRoot -Parent
Set-Location $projectRoot

$env:Path = "C:\Program Files\nodejs;C:\Program Files\Git\cmd;C:\Program Files\GitHub CLI;$env:Path"

Write-Host ""
Write-Host "  GitHub App Token Lab" -ForegroundColor Cyan
Write-Host "  ====================" -ForegroundColor Cyan
Write-Host ""

& "$PSScriptRoot\lab-status.ps1"

$credentialsReady = $false
if (Test-Path "lab.env") {
    $labEnv = Get-Content "lab.env" -Raw
    $credentialsReady = -not (
        $labEnv -match "your-client-id-here" -or
        $labEnv -match "your-user/your-repo" -or
        $labEnv -match "path\\to\\your-app"
    )
}

if ($credentialsReady) {
    Write-Host "Credentials found. Starting live lab..." -ForegroundColor Green
    npm run lab
    exit $LASTEXITCODE
}

Write-Host ""
Write-Host "SETUP (one time)" -ForegroundColor Yellow
Write-Host "  1. Create a GitHub App (opening browser...)"
Write-Host "  2. Generate and download a private key (.pem)"
Write-Host "  3. Install the app on your repository"
Write-Host "  4. Run: npm run configure-lab"
Write-Host ""

Start-Process "https://github.com/settings/apps/new"

if (-not (Test-Path "lab.env")) {
    Copy-Item "lab.env.example" "lab.env"
}

Write-Host "Running demo lab while you set up credentials..." -ForegroundColor Cyan
Write-Host ""
npm run demo-lab
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host ""
Write-Host "When your GitHub App is ready, run:" -ForegroundColor Green
Write-Host "  npm run configure-lab"
Write-Host "  npm run lab"
Write-Host ""
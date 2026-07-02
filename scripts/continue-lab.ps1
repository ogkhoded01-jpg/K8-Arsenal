# Continue the GitHub App Token lab from where setup left off.
# Run: .\scripts\continue-lab.ps1

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path $PSScriptRoot -Parent
Set-Location $projectRoot

$nodePath = "C:\Program Files\nodejs"
$gitPath = "C:\Program Files\Git\cmd"
$ghPath = "C:\Program Files\GitHub CLI"
$env:Path = "$nodePath;$gitPath;$ghPath;$env:Path"

Write-Host "=== Continue GitHub App Token Lab ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Ensure build passes
Write-Host "[1/4] Building and testing..." -ForegroundColor Yellow
npm run build | Out-Null
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm test | Out-Null
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Host "      Build and tests passed." -ForegroundColor Green

# Step 2: Ensure lab.env exists
Write-Host "[2/4] Checking credentials file..." -ForegroundColor Yellow
if (-not (Test-Path "lab.env")) {
    Copy-Item "lab.env.example" "lab.env"
    Write-Host "      Created lab.env - fill in your GitHub App credentials." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Open https://github.com/settings/apps/new to create a GitHub App, then edit lab.env:"
    Write-Host "  notepad lab.env"
    Write-Host ""
    Start-Process "https://github.com/settings/apps/new"
    exit 0
}

$labEnv = Get-Content "lab.env" -Raw
$credentialsReady = -not (
    $labEnv -match "your-client-id-here" -or
    $labEnv -match "your-user/your-repo" -or
    $labEnv -match "path\\to\\your-app"
)

if (-not $credentialsReady) {
    Write-Host "      lab.env still has placeholder values." -ForegroundColor Yellow
    Write-Host "[3/4] Running demo lab (mocked API, no credentials needed)..." -ForegroundColor Yellow
    npm run demo-lab
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    Write-Host ""
    Write-Host "      Demo complete. To run against real GitHub:" -ForegroundColor Cyan
    Write-Host "        npm run configure-lab"
    Write-Host "        npm run continue-lab"
    exit 0
}

Write-Host "      lab.env looks configured." -ForegroundColor Green

# Step 3: Run the local lab
Write-Host "[3/4] Running local token lab..." -ForegroundColor Yellow
npm run lab
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# Step 4: Optional GitHub Actions deploy
Write-Host "[4/4] GitHub Actions deploy (optional)..." -ForegroundColor Yellow
$ghStatus = gh auth status 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "      gh not logged in. To deploy to GitHub Actions, run:" -ForegroundColor Yellow
    Write-Host "        gh auth login"
    Write-Host "        gh repo create your-user/github-app-token-lab --public --source=. --push"
    Write-Host "      Then add APP_CLIENT_ID (variable) and APP_PRIVATE_KEY (secret) in repo settings."
    exit 0
}

Write-Host "      gh is authenticated. You can push with:" -ForegroundColor Green
Write-Host "        gh repo create your-user/github-app-token-lab --public --source=. --push"
Write-Host "      Then run the 'lab' workflow from the Actions tab."
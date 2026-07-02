# GitHub App Token Lab - one-time setup helper
# Run from the project root: .\scripts\setup-lab.ps1

$ErrorActionPreference = "Stop"

Write-Host "=== GitHub App Token Lab Setup ===" -ForegroundColor Cyan
Write-Host ""

# Ensure Node is available
$nodePath = "C:\Program Files\nodejs"
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    if (Test-Path "$nodePath\node.exe") {
        $env:Path = "$nodePath;$env:Path"
    } else {
        Write-Host "Node.js not found. Install with: winget install OpenJS.NodeJS.LTS" -ForegroundColor Red
        exit 1
    }
}

Write-Host "Node: $(node --version)" -ForegroundColor Green
Write-Host ""

# Build the action
Write-Host "Building action..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Running tests..." -ForegroundColor Yellow
npm test
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host ""
Write-Host "Build and tests passed." -ForegroundColor Green
Write-Host ""
Write-Host "=== GitHub App Registration ===" -ForegroundColor Cyan
Write-Host "1. Open https://github.com/settings/apps/new"
Write-Host "2. Set a name (e.g. my-token-lab-app)"
Write-Host "3. Uncheck Webhook -> Active (not needed for this lab)"
Write-Host "4. Under Repository permissions, set at least:"
Write-Host "     - Metadata: Read-only (required)"
Write-Host "     - Contents: Read-only (for checkout demos)"
Write-Host "5. Choose 'Only on this account' and create the app"
Write-Host "6. Note the Client ID on the app settings page"
Write-Host "7. Generate a private key (.pem) and save it locally"
Write-Host "8. Install the app on your target repository"
Write-Host ""
if (-not (Test-Path "lab.env")) {
    Copy-Item "lab.env.example" "lab.env"
    Write-Host "Created lab.env from template. Edit it with your credentials." -ForegroundColor Yellow
} else {
    Write-Host "lab.env already exists." -ForegroundColor Green
}

Write-Host ""
Write-Host "=== Configure credentials ===" -ForegroundColor Cyan
Write-Host "Edit lab.env and set APP_CLIENT_ID, APP_PRIVATE_KEY, GITHUB_REPOSITORY"
Write-Host "  notepad lab.env"
Write-Host ""
Write-Host "=== Run the lab ===" -ForegroundColor Cyan
Write-Host "npm run lab"
Write-Host ""
Write-Host "=== GitHub Actions (optional) ===" -ForegroundColor Cyan
Write-Host "Push this repo to GitHub, then add:"
Write-Host "  - Repository variable: APP_CLIENT_ID"
Write-Host "  - Repository secret:  APP_PRIVATE_KEY"
Write-Host "Run the 'lab' workflow from the Actions tab."
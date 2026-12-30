$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
Write-Host "WOMEN. local commerce studio" -ForegroundColor Magenta
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "Install Node.js 20.19+ on Windows first." }
if (-not (Test-Path ".env")) {
  npm run setup
  if ($LASTEXITCODE -ne 0) { throw "Configuration setup failed." }
}
Write-Host "Ensure XAMPP MySQL is running. The project uses the existing women database. Edit .env if your MySQL username/password or port differ."
npm ci
if ($LASTEXITCODE -ne 0) { throw "npm ci failed." }
npm run db:migrate
if ($LASTEXITCODE -ne 0) { throw "Database migration failed. Check MySQL in XAMPP and .env." }
npm run db:seed -- --local-admin
if ($LASTEXITCODE -ne 0) { throw "Seed failed. No database reset was attempted." }
npm run build
if ($LASTEXITCODE -ne 0) { throw "Build failed." }
Write-Host "Storefront: http://localhost:4300" -ForegroundColor Green
Write-Host "Admin: http://localhost:4300/admin/login" -ForegroundColor Green
npm start

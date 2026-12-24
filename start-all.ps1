# Starts every backend service in its own window, in the right order.
# Run from this folder:  Set-ExecutionPolicy -Scope Process Bypass   then   .\start-all.ps1
# mvnw needs to find powershell.exe
$env:Path += ";C:\Windows\System32\WindowsPowerShell\v1.0"
if (-not $env:GEMINI_API_KEY) {
    
$env:GEMINI_API_KEY = Read-Host "Paste your Gemini API key (or press Enter to skip AI)"
}
if (-not $env:GROQ_API_KEY) {
    
$env:GROQ_API_KEY = Read-Host "Paste your Groq API key (backup AI, or press Enter to skip)"
}
# Port 8080 is used by the NxtWave ccbp-ide container, so stop it. Then start RabbitMQ + Keycloak.
docker stop ccbp-ide 2>$null | Out-Null
docker compose -f "$PSScriptRoot\docker-compose.yml" up -d
docker start fitness-postgres fitness-mongo | Out-Null
$shell = (Get-Process -Id $PID).Path
$root = $PSScriptRoot
function Start-App($name, $waitSeconds) {
    
Write-Host "Starting $name ..." -ForegroundColor Cyan
    
$cmd = "`$host.UI.RawUI.WindowTitle='$name'; `$env:Path += ';C:\Windows\System32\WindowsPowerShell\v1.0'; Set-Location '$root\$name'; .\mvnw spring-boot:run"
    
Start-Process $shell -ArgumentList "-NoExit -Command `"$cmd`""
    
Start-Sleep -Seconds $waitSeconds
}
Start-App "eureka" 40          # 1. phone book first
Start-App "configserver" 40    # 2. settings server
Start-App "userservice" 5
Start-App "activityservice" 5
Start-App "aiservice" 5
Start-App "gateway" 5
# 3. The website (frontend-v2) in its own window
Write-Host "Starting website ..." -ForegroundColor Cyan
$web = "`$host.UI.RawUI.WindowTitle='website'; Set-Location '$root\frontend-v2'; if (-not (Test-Path node_modules)) { npm install }; npm run dev"
Start-Process $shell -ArgumentList "-NoExit -Command `"$web`""
Write-Host ""
Write-Host "All started! Wait about 2 minutes." -ForegroundColor Green
Write-Host "Check http://localhost:8761 (5 services UP), then open http://localhost:5173 and log in: akshay / akshay123"
# Open the website in the browser after the services have had time to start
Start-Sleep -Seconds 60
Start-Process "http://localhost:5173"

# Skrypt uruchamiający serwer deweloperski Angular (ng serve)
# Skrypt powinien znajdować się w katalogu głównym projektu

$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "Zmiana katalogu na: $scriptPath" -ForegroundColor Cyan
Set-Location $scriptPath

Write-Host "Uruchamianie serwera deweloperskiego Angular..." -ForegroundColor Cyan
Write-Host "Aplikacja będzie dostępna pod adresem: http://localhost:4200/" -ForegroundColor Green

npx @angular/cli serve

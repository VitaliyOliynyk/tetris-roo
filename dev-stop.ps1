# Skrypt zatrzymujący serwer deweloperski Angular na porcie 4200
$port = 4200
Write-Host "Szukanie procesu nasłuchującego na porcie $port..." -ForegroundColor Yellow

try {
    # Metoda 1: Użycie Get-NetTCPConnection (PowerShell 5.1+ na Windows)
    if (Get-Command Get-NetTCPConnection -ErrorAction SilentlyContinue) {
        $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
        if ($connections) {
            foreach ($conn in $connections) {
                $pidValue = $conn.OwningProcess
                Write-Host "Znaleziono proces o PID: $pidValue. Zatrzymywanie..." -ForegroundColor Cyan
                try {
                    Stop-Process -Id $pidValue -Force
                    Write-Host "Proces $pidValue został zatrzymany." -ForegroundColor Green
                } catch {
                    Write-Host "Błąd podczas zatrzymywania procesu: $_" -ForegroundColor Red
                }
            }
        } else {
            Write-Host "Nie znaleziono procesu nasłuchującego na porcie $port." -ForegroundColor Yellow
        }
    } else {
        # Metoda 2: Fallback do netstat
        $netstat = netstat -ano | Select-String ":$port\s"
        if ($netstat) {
            foreach ($line in $netstat) {
                $lineStr = $line.Line
                $parts = $lineStr -split '\s+'
                $pidValue = $parts[-1]
                if ($pidValue -match '^\d+$') {
                    Write-Host "Znaleziono proces o PID: $pidValue. Zatrzymywanie..." -ForegroundColor Cyan
                    try {
                        Stop-Process -Id $pidValue -Force
                        Write-Host "Proces $pidValue został zatrzymany." -ForegroundColor Green
                    } catch {
                        Write-Host "Błąd podczas zatrzymywania procesu: $_" -ForegroundColor Red
                    }
                }
            }
        } else {
            Write-Host "Nie znaleziono procesu nasłuchującego na porcie $port." -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "Wystąpił błąd: $_" -ForegroundColor Red
}
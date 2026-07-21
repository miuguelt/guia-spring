param(
    [switch]$Stop,
    [switch]$Status
)

$Port = 25026
$portLoaderPath = Join-Path $env:USERPROFILE "Documents\Aplicaciones\_infrastructure\devbraind\config\ports-loader.ps1"
if (Test-Path -LiteralPath $portLoaderPath) {
    . $portLoaderPath
    try { $Port = [int](Get-Port "guia-spring-web") } catch { Write-Host "⚠️  No se encontró guia-spring-web en el registro; usando $Port." -ForegroundColor Yellow }
} else {
    Write-Host "ℹ️  Registro central no disponible; usando puerto portable $Port." -ForegroundColor DarkGray
}
$WebDir = Join-Path $PSScriptRoot "web"

if ($Status) {
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($conn) { Write-Host "ONLINE - Puerto $Port en uso (PID: $($conn.OwningProcess))" -ForegroundColor Green }
    else { Write-Host "OFFLINE - Puerto $Port libre" -ForegroundColor Yellow }
    exit
}

if ($Stop) {
    Get-Process -Name python -ErrorAction SilentlyContinue | Where-Object { $_.Id -in (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue).OwningProcess } | Stop-Process -Force
    Get-Process -Name python -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match "dev_server.py" } | Stop-Process -Force
    Write-Host "Servidor detenido." -ForegroundColor Yellow
    exit
}

Write-Host ""
Write-Host "  SENA ADSO - Guía Spring Boot - Guía Web" -ForegroundColor Cyan
Write-Host "  http://localhost:$Port" -ForegroundColor Green
Write-Host ""

try {
    # 1. Comprobar y liberar el puerto si ya está en uso antes de arrancar
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    if ($conn) {
        Write-Host "Puerto $Port ocupado. Deteniendo proceso previo (PID: $($conn.OwningProcess))..." -ForegroundColor Yellow
        Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue | Stop-Process -Force
        Start-Sleep -Seconds 2 # Esperar a que Windows libere el puerto
    }

    # 2. Usamos Start-Job para heredar perfectamente el entorno virtual y variables del terminal activo del usuario
    $server = Start-Job -ScriptBlock {
        param($scriptRoot)
        Set-Location -LiteralPath $scriptRoot
        python -u dev_server.py
    } -ArgumentList $PSScriptRoot

    Start-Sleep -Seconds 2 # Esperar a que el proceso bindeé el puerto
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    $procId = if ($conn) { $conn.OwningProcess } else { "Activo" }

    Write-Host "Guia web iniciada en puerto $Port (Python dev_server.py con Hot Reload - PID $procId)" -ForegroundColor Green
    Write-Host "NOTA: El navegador se actualizara automaticamente al guardar cambios." -ForegroundColor Cyan
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
}

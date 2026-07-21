param(
    [switch]$Daemon,
    [switch]$LiveReload,
    [switch]$ApiOnly,
    [switch]$WebOnly
)

# =============================================
# DevBrain Setup — Guía Spring Boot 3 ADSO 2026
# =============================================

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$Port = 25026
$AppPort = 31026

# El registro central evita colisiones entre proyectos DevBrain. Los valores
# locales mantienen el proyecto portable cuando se descarga fuera de DevBrain.
$portLoaderPath = Join-Path $env:USERPROFILE "Documents\Aplicaciones\_infrastructure\devbraind\config\ports-loader.ps1"
if (Test-Path -LiteralPath $portLoaderPath) {
    . $portLoaderPath
    try { $Port = [int](Get-Port "guia-spring-web") } catch { Write-Host "⚠️  No se encontró guia-spring-web en el registro; usando $Port." -ForegroundColor Yellow }
    try { $AppPort = [int](Get-Port "guia-spring-api") } catch { Write-Host "⚠️  No se encontró guia-spring-api en el registro; usando $AppPort." -ForegroundColor Yellow }
} else {
    Write-Host "ℹ️  Registro central no disponible; usando puertos portables $Port/$AppPort." -ForegroundColor DarkGray
}

Write-Host "🍃 Guia Spring Boot 3 - SENA ADSO" -ForegroundColor Green
Write-Host "====================================`n" -ForegroundColor DarkGray

# ─── Verificar Java ───
$javaVersion = java -version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Java no encontrado. Instala Java 21+ desde:" -ForegroundColor Red
    Write-Host "   https://adoptium.net/" -ForegroundColor Cyan
    exit 1
}

# ─── Generar Maven Wrapper si no existe ───
$wrapperDir = Join-Path $ProjectRoot "recursos\codigo-ejemplo\.mvn\wrapper"
$wrapperJar = Join-Path $wrapperDir "maven-wrapper.jar"

if (-not (Test-Path $wrapperJar)) {
    Write-Host "📥 Descargando Maven Wrapper..." -ForegroundColor Yellow
    if (-not (Test-Path $wrapperDir)) { New-Item -ItemType Directory -Path $wrapperDir -Force | Out-Null }
    
    $wrapperUrl = "https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.3.2/maven-wrapper-3.3.2.jar"
    try {
        Invoke-WebRequest -Uri $wrapperUrl -OutFile $wrapperJar -ErrorAction Stop
        Write-Host "✅ Maven Wrapper descargado correctamente" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  No se pudo descargar Maven Wrapper (sin internet?). Usando Maven local si está instalado." -ForegroundColor Yellow
    }
}

# ─── Elegir modo ───
$choice = "3"
if ($ApiOnly) { $choice = "2" }
elseif ($WebOnly) { $choice = "1" }
elseif (-not $Daemon) {
    Write-Host "Selecciona el modo de inicio:" -ForegroundColor Cyan
    Write-Host "  [1] Servir Guía Web (puerto $Port)" -ForegroundColor White
    Write-Host "  [2] Iniciar API Spring Boot (puerto $AppPort)" -ForegroundColor White
    Write-Host "  [3] Ambos" -ForegroundColor White
    Write-Host ""
    $choice = Read-Host "Opción (1/2/3)"
}

# ─── Servir Guía Web ───
function Start-GuiaWeb {
    $serveDir = if (Test-Path (Join-Path $ProjectRoot "web\index.html")) {
        Join-Path $ProjectRoot "web"
    } else { $ProjectRoot }
    
    $logDir = Join-Path $ProjectRoot "logs"
    if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir -Force | Out-Null }
    
    $outLog = Join-Path $logDir "dev_guia-spring.log"
    $errLog = Join-Path $logDir "dev_guia-spring_err.log"
    
    if ($LiveReload) {
        $npxPath = (Get-Command npx -ErrorAction SilentlyContinue).Source
        if ($npxPath) {
            Write-Host "🌐 Sirviendo guía web con live-reload en http://localhost:$Port" -ForegroundColor Green
            Write-Host "   (LiveReload: los cambios en HTML/CSS/JS recargan automáticamente)" -ForegroundColor DarkGray
            $psi = @{
                FilePath = $npxPath
                ArgumentList = @("live-server", "--port=$Port", "--no-browser", $serveDir)
                WindowStyle = "Hidden"
                WorkingDirectory = $ProjectRoot
                RedirectStandardOutput = $outLog
                RedirectStandardError = $errLog
                PassThru = $true
            }
            $global:webProcess = Start-Process @psi
            return
        } else {
            Write-Host "⚠️  LiveReload requiere Node.js. Usando servidor Python; si no recarga, refresca con F5 tras editar." -ForegroundColor Yellow
        }
    }
    
    Write-Host "🌐 Sirviendo guía web en http://localhost:$Port" -ForegroundColor Green
    Write-Host "   (Python fallback: refresca con F5 tras editar HTML/CSS/JS)" -ForegroundColor DarkGray

    $psi = @{
        FilePath = "python"
        ArgumentList = @("-u", "dev_server.py")
        WindowStyle = "Hidden"
        WorkingDirectory = $ProjectRoot
        RedirectStandardOutput = $outLog
        RedirectStandardError = $errLog
        PassThru = $true
    }
    $global:webProcess = Start-Process @psi
    Start-Sleep -Seconds 1
}

# ─── Iniciar API Spring Boot ───
function Start-SpringApi {
    $apiDir = Join-Path $ProjectRoot "recursos\codigo-ejemplo"
    $logDir = Join-Path $ProjectRoot "logs"
    if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir -Force | Out-Null }
    $apiLog = Join-Path $logDir "spring-api.log"
    $apiErrLog = Join-Path $logDir "spring-api-err.log"
    
    
    # Cargar variables de entorno desde .env si existe
    $envFile = Join-Path $apiDir ".env"
    if (Test-Path $envFile) {
        Get-Content $envFile | ForEach-Object {
            $line = $_.Trim()
            if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
                $key, $value = $line.Split("=", 2)
                $key = $key.Trim()
                $value = $value.Trim()
                if ($value.StartsWith('"') -and $value.EndsWith('"')) { $value = $value.Substring(1, $value.Length - 2) }
                if ($value.StartsWith("'") -and $value.EndsWith("'")) { $value = $value.Substring(1, $value.Length - 2) }
                Set-Item -Path "env:$key" -Value $value
                [System.Environment]::SetEnvironmentVariable($key, $value, [System.EnvironmentVariableTarget]::Process)
            }
        }
    }

    # La asignación del registro gana sobre cualquier valor previo del proceso.
    Set-Item -Path "env:SERVER_PORT" -Value $AppPort
    
    $mvnCmd = if (Test-Path $wrapperJar) {
        ".\mvnw spring-boot:run"
    } else {
        $mvnPath = (Get-Command mvn -ErrorAction SilentlyContinue).Source
        if (-not $mvnPath) {
            Write-Host "❌ No hay Maven Wrapper ni Maven local." -ForegroundColor Red
            Write-Host "   Ejecuta: cd recursos/codigo-ejemplo && .\mvnw spring-boot:run" -ForegroundColor Yellow
            return
        }
        "mvn spring-boot:run"
    }
    
    Write-Host "☕ Iniciando API Spring Boot en http://localhost:$AppPort" -ForegroundColor Green
    Write-Host "   (Primera compilación: 2-5 min, logs en $apiLog)" -ForegroundColor DarkGray
    
    $psi = @{
        FilePath = "cmd.exe"
        ArgumentList = "/c cd /d `"$apiDir`" && $mvnCmd"
        WindowStyle = "Hidden"
        RedirectStandardOutput = $apiLog
        RedirectStandardError = $apiErrLog
        PassThru = $true
    }
    $global:apiProcess = Start-Process @psi
    Start-Sleep -Seconds 2
    Write-Host "   Logs: Get-Content -Wait '$apiLog'" -ForegroundColor DarkGray
}

# ─── Ejecutar según opción ───
switch ($choice) {
    "1" { Start-GuiaWeb }
    "2" { Start-SpringApi }
    "3" { Start-GuiaWeb; Start-SpringApi }
    default { Write-Host "Opción inválida" -ForegroundColor Red; exit 1 }
}

if (-not $Daemon) {
    Write-Host "`nPresiona Ctrl+C para detener" -ForegroundColor DarkGray
    try {
        while ($true) { Start-Sleep -Seconds 10 }
    } finally {
        if ($global:webProcess -and -not $global:webProcess.HasExited) {
            $global:webProcess.Kill()
        }
        if ($global:apiProcess -and -not $global:apiProcess.HasExited) {
            $global:apiProcess.Kill()
        }
    }
}

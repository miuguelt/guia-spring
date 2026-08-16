param(
    [string]$OutputPath = "$env:TEMP\fincas-api-spring-boot.zip"
)

# ============================================================
# Exportar Proyecto — Empaqueta recursos/codigo-ejemplo/ para
# que el aprendiz lo descargue desde la guía web
# ============================================================

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$SourceDir = Join-Path $ProjectRoot "recursos\codigo-ejemplo"
$TempRoot = [IO.Path]::GetFullPath([IO.Path]::GetTempPath())
$TempDir = [IO.Path]::GetFullPath((Join-Path $TempRoot ("fincas-api-export-" + [guid]::NewGuid().ToString("N"))))
if (-not $TempDir.StartsWith($TempRoot, [StringComparison]::OrdinalIgnoreCase)) {
    throw "El directorio de exportación quedó fuera del área temporal permitida."
}

Write-Host "📦 Exportando proyecto fincas-api..." -ForegroundColor Green

if (-not (Test-Path $SourceDir)) {
    Write-Host "❌ No se encuentra recursos/codigo-ejemplo/" -ForegroundColor Red
    exit 1
}

# ─── Crear staging único ───
New-Item -ItemType Directory -Path $TempDir | Out-Null

# ─── Copiar SSOT ───
Write-Host "   Copiando archivos del proyecto..." -ForegroundColor DarkGray
Copy-Item -Path "$SourceDir\*" -Destination $TempDir -Recurse -Force

# ─── Eliminar archivos innecesarios para el aprendiz ───
$exclude = @(
    ".env",
    "*.class",
    "target",
    "app",
    "tests",
    "requirements.txt",
    "run.py",
    "copilot-instructions.md",
    ".pytest_cache",
    "__pycache__"
)
foreach ($pattern in $exclude) {
    Get-ChildItem -Path $TempDir -Filter $pattern -Recurse -ErrorAction SilentlyContinue | 
        Remove-Item -Force -Recurse -ErrorAction SilentlyContinue
}

# ─── Descargar Maven Wrapper JAR si no existe ───
$wrapperJar = Join-Path $TempDir ".mvn\wrapper\maven-wrapper.jar"
if (-not (Test-Path $wrapperJar)) {
    Write-Host "   Descargando Maven Wrapper..." -ForegroundColor DarkGray
    $wrapperDir = Split-Path $wrapperJar -Parent
    if (-not (Test-Path $wrapperDir)) { New-Item -ItemType Directory -Path $wrapperDir -Force | Out-Null }
    try {
        Invoke-WebRequest -Uri "https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.3.2/maven-wrapper-3.3.2.jar" `
            -OutFile $wrapperJar -ErrorAction Stop
    } catch {
        Write-Host "   ⚠️  No se pudo descargar maven-wrapper.jar - el aprendiz deberá ejecutar setup.ps1" -ForegroundColor Yellow
    }
}

# ─── Crear ZIP ───
if (Test-Path $OutputPath) { Remove-Item -Path $OutputPath -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($TempDir, $OutputPath)

# ─── Limpiar ───
if ((Test-Path -LiteralPath $TempDir) -and $TempDir.StartsWith($TempRoot, [StringComparison]::OrdinalIgnoreCase)) {
    Remove-Item -LiteralPath $TempDir -Recurse -Force
}

Write-Host "✅ Proyecto exportado: $OutputPath" -ForegroundColor Green
Write-Host "   Tamaño: $( [math]::Round((Get-Item $OutputPath).Length / 1KB) ) KB" -ForegroundColor DarkGray

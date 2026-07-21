#Requires -Version 7.0
<#
.SYNOPSIS
    Genera automáticamente Controller, Service, Repository y DTOs desde una Entity Java.
.DESCRIPTION
    Lee una Entity JPA y genera todos los archivos necesarios para el CRUD completo.
    Sigue el patrón del proyecto: records para DTOs, inyección por constructor,
    validaciones Jakarta, y manejo de excepciones ResourceNotFoundException.
.EXAMPLE
    .\generar-crud.ps1 -EntityName "Producto" -Fields "nombre:String,precio:Double,stock:Integer"
.EXAMPLE
    .\generar-crud.ps1 -EntityName "Categoria" -Fields "nombre:String,descripcion:String" -Table "categorias"
#>

param(
    [Parameter(Mandatory=$true)]
    [string]$EntityName,
    
    [Parameter(Mandatory=$true)]
    [string]$Fields,
    
    [string]$Table = "",
    
    [string]$BasePackage = "co.sena.adso.fincasapi",
    
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

# Parsear campos
$fieldList = @()
foreach ($fieldDef in $Fields.Split(",")) {
    $parts = $fieldDef.Trim().Split(":")
    if ($parts.Count -ne 2) {
        Write-Error "Formato inválido: '$fieldDef'. Use 'nombre:Tipo'"
        exit 1
    }
    $fieldList += [PSCustomObject]@{
        Name = $parts[0].Trim()
        Type = $parts[1].Trim()
        Capitalized = (Get-Culture).TextInfo.ToTitleCase($parts[0].Trim())
    }
}

if ($fieldList.Count -eq 0) {
    Write-Error "Debe proporcionar al menos un campo"
    exit 1
}

# Calcular nombres
$entityLower = $EntityName.ToLower()
$entityPlural = "${entityLower}s"
$basePath = "src\main\java\co\sena\adso\fincasapi"

Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  Generador CRUD Spring Boot 3 - ADSO 2026                 ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "Entity: $EntityName" -ForegroundColor Yellow
Write-Host "Campos: $($fieldList.Count)" -ForegroundColor Yellow
Write-Host "Tabla: $(if ($Table) { $Table } else { $entityPlural })" -ForegroundColor Yellow
Write-Host ""

# ═══════════════════════════════════════════════════════════════
# 1. REPOSITORY
# ═══════════════════════════════════════════════════════════════
$repositoryCode = @"
package $BasePackage.repository;

import $BasePackage.entity.$EntityName;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ${EntityName}Repository extends JpaRepository<$EntityName, Long> {
}
"@

# ═══════════════════════════════════════════════════════════════
# 2. REQUEST DTO
# ═══════════════════════════════════════════════════════════════
$requestFields = @()
foreach ($field in $fieldList) {
    $validation = switch ($field.Type) {
        "String" { "    @NotBlank(message = `"$($field.Name) es obligatorio`")`n    @Size(max = 100, message = `"Máximo 100 caracteres`")" }
        "Double" { "    @Positive(message = `"$($field.Name) debe ser positivo`")`n    @NotNull(message = `"$($field.Name) es obligatorio`")" }
        "Integer" { "    @Positive(message = `"$($field.Name) debe ser positivo`")`n    @NotNull(message = `"$($field.Name) es obligatorio`")" }
        "Long" { "    @Positive(message = `"$($field.Name) debe ser positivo`")`n    @NotNull(message = `"$($field.Name) es obligatorio`")" }
        default { "    @NotNull(message = `"$($field.Name) es obligatorio`")" }
    }
    $requestFields += "$validation`n    $($field.Type) $($field.Name)"
}

$requestDTOCode = @"
package $BasePackage.dto;

import jakarta.validation.constraints.*;

public record ${EntityName}RequestDTO(
$($requestFields -join ",`n`n")
) {}
"@

# ═══════════════════════════════════════════════════════════════
# 3. RESPONSE DTO
# ═══════════════════════════════════════════════════════════════
$responseFields = @("    Long id")
foreach ($field in $fieldList) {
    $responseFields += "    $($field.Type) $($field.Name)"
}

$fromEntityMappings = @()
foreach ($field in $fieldList) {
    $fromEntityMappings += "            entity.get$($field.Capitalized)()"
}

$responseDTOCode = @"
package $BasePackage.dto;

import $BasePackage.entity.$EntityName;

public record ${EntityName}ResponseDTO(
$($responseFields -join ",`n")
) {
    public static ${EntityName}ResponseDTO fromEntity($EntityName entity) {
        return new ${EntityName}ResponseDTO(
            entity.getId(),
$($fromEntityMappings -join ",`n")
        );
    }
}
"@

# ═══════════════════════════════════════════════════════════════
# 4. SERVICE
# ═══════════════════════════════════════════════════════════════
$constructorParams = @()
$setters = @()
$newEntityParams = @()
foreach ($field in $fieldList) {
    $constructorParams += "dto.$($field.Name)()"
    $setters += "        entity.set$($field.Capitalized)(dto.$($field.Name)());"
    $newEntityParams += "dto.$($field.Name)()"
}

$serviceCode = @"
package $BasePackage.service;

import $BasePackage.dto.*;
import $BasePackage.entity.$EntityName;
import $BasePackage.exception.ResourceNotFoundException;
import $BasePackage.repository.${EntityName}Repository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ${EntityName}Service {

    private final ${EntityName}Repository ${entityLower}Repository;

    public ${EntityName}Service(${EntityName}Repository ${entityLower}Repository) {
        this.${entityLower}Repository = ${entityLower}Repository;
    }

    @Transactional(readOnly = true)
    public List<${EntityName}ResponseDTO> findAll() {
        return ${entityLower}Repository.findAll().stream()
            .map(${EntityName}ResponseDTO::fromEntity)
            .toList();
    }

    @Transactional(readOnly = true)
    public ${EntityName}ResponseDTO findById(Long id) {
        $EntityName entity = ${entityLower}Repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("$EntityName", id));
        return ${EntityName}ResponseDTO.fromEntity(entity);
    }

    @Transactional
    public ${EntityName}ResponseDTO create(${EntityName}RequestDTO dto) {
        $EntityName entity = new $EntityName($($newEntityParams -join ", "));
        return ${EntityName}ResponseDTO.fromEntity(${entityLower}Repository.save(entity));
    }

    @Transactional
    public ${EntityName}ResponseDTO update(Long id, ${EntityName}RequestDTO dto) {
        $EntityName entity = ${entityLower}Repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("$EntityName", id));
$($setters -join "`n")
        return ${EntityName}ResponseDTO.fromEntity(${entityLower}Repository.save(entity));
    }

    @Transactional
    public void delete(Long id) {
        if (!${entityLower}Repository.existsById(id)) {
            throw new ResourceNotFoundException("$EntityName", id);
        }
        ${entityLower}Repository.deleteById(id);
    }
}
"@

# ═══════════════════════════════════════════════════════════════
# 5. CONTROLLER
# ═══════════════════════════════════════════════════════════════
$controllerCode = @"
package $BasePackage.controller;

import $BasePackage.dto.*;
import $BasePackage.service.${EntityName}Service;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/$entityPlural")
public class ${EntityName}Controller {

    private final ${EntityName}Service ${entityLower}Service;

    public ${EntityName}Controller(${EntityName}Service ${entityLower}Service) {
        this.${entityLower}Service = ${entityLower}Service;
    }

    @GetMapping
    public List<${EntityName}ResponseDTO> listar() {
        return ${entityLower}Service.findAll();
    }

    @GetMapping("/{id}")
    public ${EntityName}ResponseDTO obtener(@PathVariable Long id) {
        return ${entityLower}Service.findById(id);
    }

    @PostMapping
    public ResponseEntity<${EntityName}ResponseDTO> crear(@Valid @RequestBody ${EntityName}RequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(${entityLower}Service.create(dto));
    }

    @PutMapping("/{id}")
    public ${EntityName}ResponseDTO actualizar(@PathVariable Long id, @Valid @RequestBody ${EntityName}RequestDTO dto) {
        return ${entityLower}Service.update(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        ${entityLower}Service.delete(id);
    }
}
"@

# ═══════════════════════════════════════════════════════════════
# ESCRIBIR ARCHIVOS
# ═══════════════════════════════════════════════════════════════
if ($DryRun) {
    Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
    Write-Host "║  MODO DRY RUN - No se escribirán archivos                 ║" -ForegroundColor Magenta
    Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta
    Write-Host ""
}

$files = @(
    @{ Path = "$basePath\repository\${EntityName}Repository.java"; Content = $repositoryCode; Type = "Repository" },
    @{ Path = "$basePath\dto\${EntityName}RequestDTO.java"; Content = $requestDTOCode; Type = "RequestDTO" },
    @{ Path = "$basePath\dto\${EntityName}ResponseDTO.java"; Content = $responseDTOCode; Type = "ResponseDTO" },
    @{ Path = "$basePath\service\${EntityName}Service.java"; Content = $serviceCode; Type = "Service" },
    @{ Path = "$basePath\controller\${EntityName}Controller.java"; Content = $controllerCode; Type = "Controller" }
)

foreach ($file in $files) {
    $fullPath = Join-Path "recursos\codigo-ejemplo" $file.Path
    
    if ($DryRun) {
        Write-Host "✓ [DRY RUN] $($file.Type): $($file.Path)" -ForegroundColor Green
        Write-Host "────────────────────────────────────────" -ForegroundColor DarkGray
        Write-Host $file.Content
        Write-Host ""
    } else {
        $dir = Split-Path $fullPath -Parent
        if (-not (Test-Path $dir)) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
        }
        Set-Content -Path $fullPath -Value $file.Content -Encoding UTF8
        Write-Host "✓ Generado: $($file.Type) → $($file.Path)" -ForegroundColor Green
    }
}

Write-Host ""
# ═══════════════════════════════════════════════════════════════
# SYNC: Actualizar bloques SSOT de la guía web
# ═══════════════════════════════════════════════════════════════
Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  SYNC SSOT: Actualizando modules-content.js               ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$generatedBlocks = @(
    @{ file = "src/main/java/$($BasePackage.Replace('.', '/'))/controller/${EntityName}Controller.java"; lang = "java"; title = "Controller REST generado"; code = $controllerCode },
    @{ file = "src/main/java/$($BasePackage.Replace('.', '/'))/service/${EntityName}Service.java"; lang = "java"; title = "Service generado"; code = $serviceCode },
    @{ file = "src/main/java/$($BasePackage.Replace('.', '/'))/repository/${EntityName}Repository.java"; lang = "java"; title = "Repository generado"; code = $repositoryCode },
    @{ file = "src/main/java/$($BasePackage.Replace('.', '/'))/dto/${EntityName}RequestDTO.java"; lang = "java"; title = "Request DTO generado"; code = $requestDTOCode },
    @{ file = "src/main/java/$($BasePackage.Replace('.', '/'))/dto/${EntityName}ResponseDTO.java"; lang = "java"; title = "Response DTO generado"; code = $responseDTOCode }
)
$generatedJson = $generatedBlocks | ConvertTo-Json -Depth 5 -Compress
$generatedJs = @"
// Generado por generar-crud.ps1 — no editar a mano.
if (window.MODULES && window.MODULES.m8) {
    window.MODULES.m8.codeBlocks.push(...$generatedJson);
}
"@
$ProjectRoot = $PSScriptRoot
$generatedJsPath = Join-Path $ProjectRoot "web\js\generated-crud-modules.js"
if (-not $DryRun) {
    Set-Content -Path $generatedJsPath -Value $generatedJs -Encoding UTF8
    Write-Host "✓ SSOT web actualizado: web/js/generated-crud-modules.js" -ForegroundColor Green
} else {
    Write-Host "✓ [DRY RUN] SSOT web: web/js/generated-crud-modules.js" -ForegroundColor Green
}

# ═══════════════════════════════════════════════════════════════
# SYNC: Crear migración Flyway
# ═══════════════════════════════════════════════════════════════
$migrationDir = "recursos\codigo-ejemplo\src\main\resources\db\migration"
$nextVersion = 1
$existingMigrations = Get-ChildItem "$migrationDir\V*__*.sql" -ErrorAction SilentlyContinue
if ($existingMigrations) {
    $lastVersion = $existingMigrations | ForEach-Object { 
        [int]($_.Name -replace 'V(\d+)__.*', '$1')
    } | Measure-Object -Maximum | Select-Object -ExpandProperty Maximum
    $nextVersion = $lastVersion + 1
}

$tableName = if ($Table) { $Table } else { $entityPlural }
$columns = @()
$columns += "    id BIGSERIAL PRIMARY KEY"
foreach ($field in $fieldList) {
    $sqlType = switch ($field.Type) {
        "String" { "VARCHAR(100) NOT NULL" }
        "Double" { "DOUBLE PRECISION NOT NULL" }
        "Integer" { "INTEGER NOT NULL" }
        "Long" { "BIGINT NOT NULL" }
        "Boolean" { "BOOLEAN NOT NULL DEFAULT false" }
        "LocalDate" { "DATE" }
        "LocalDateTime" { "TIMESTAMP" }
        default { "VARCHAR(100)" }
    }
    $columns += "    $($field.Name) $sqlType"
}

$migrationCode = @"
-- Migration: V${nextVersion}__create_${tableName}_table.sql
-- Generated by generar-crud.ps1 for entity $EntityName

CREATE TABLE $tableName (
$($columns -join ",`n")
);
"@

$migrationFile = "$migrationDir\V${nextVersion}__create_${tableName}_table.sql"
if (-not $DryRun) {
    Set-Content -Path $migrationFile -Value $migrationCode -Encoding UTF8
    Write-Host "✓ Migración Flyway: V${nextVersion}__create_${tableName}_table.sql" -ForegroundColor Green
}

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  ✓ CRUD completo generado para $EntityName" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "Próximos pasos:" -ForegroundColor Yellow
Write-Host "  1. Crear la Entity $EntityName.java (si no existe)" -ForegroundColor White
Write-Host "  2. Ejecutar: .\mvnw spring-boot:run" -ForegroundColor White
Write-Host "  3. Probar endpoints en /api/$entityPlural" -ForegroundColor White
Write-Host ""
Write-Host "Endpoints generados:" -ForegroundColor Yellow
Write-Host "  GET    /api/$entityPlural" -ForegroundColor White
Write-Host "  GET    /api/$entityPlural/{id}" -ForegroundColor White
Write-Host "  POST   /api/$entityPlural" -ForegroundColor White
Write-Host "  PUT    /api/$entityPlural/{id}" -ForegroundColor White
Write-Host "  DELETE /api/$entityPlural/{id}" -ForegroundColor White

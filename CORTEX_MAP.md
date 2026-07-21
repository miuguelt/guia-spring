# CORTEX MAP — Guía Spring Boot 3

**Proyecto:** Guía interactiva Spring Boot 3 | SENA ADSO 2026  
**Fase:** 2 de 5 — monolito empresarial  
**Stack:** Java 21, Spring Boot 3.3, Spring Data JPA, PostgreSQL 16, Maven

## Flujo de aprendizaje

```text
Mapa mental → REST/HTTP → capas → IoC/DI → JPA → DTO/validación
    → Repository/Service → CRUD → errores → relaciones/seguridad
    → tests → ciclo de vida → IA responsable
```

## Archivos de la guía

```text
web/index.html                         shell, navegación y zonas vacías
web/css/styles.css                     diseño mobile-first y diagramas
web/js/modules-content.js              SSOT base de módulos y bloques de código
web/js/modules-content-2..6.js         continuaciones SSOT, sin claves duplicadas
web/js/generated-crud-modules.js       bloques agregados por generar-crud.ps1
web/js/code-renderer.js                headers de archivo, Prism y copiar
web/js/simulators.js                   simulaciones locales y step-throughs
web/js/simulators-extra.js             laboratorios de decisiones y construcción
web/js/main.js                         navegación, progreso y tabs
recursos/codigo-ejemplo/                proyecto Maven funcional
```

Las continuaciones existen para respetar el límite de tamaño por archivo; se cargan después de `modules-content.js` y amplían el mismo `window.MODULES`.

## Proyecto SSOT

```text
recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/
├── controller/    rutas REST
├── dto/           contratos de entrada y salida
├── entity/        mapeo JPA
├── exception/     errores del dominio y handler global
├── repository/    consultas Spring Data
└── service/       lógica y transacciones
```

El código de los bloques educativos debe corresponder con estos archivos. `generar_guia.py` lee la carpeta real para generar el DOCX; `exportar-proyecto.ps1` empaqueta el proyecto para el aprendiz.

## Puertos y arranque

| Servicio | URL | Cómo iniciar |
|---|---|---|
| Guía web | `http://localhost:25026` | `..\setup.ps1 -WebOnly` |
| API | `http://localhost:31026` | `..\setup.ps1 -ApiOnly` |
| PostgreSQL compartido | `localhost:5434` | Infraestructura DevBrain |
| LiveReload Java | `35729` | Spring Boot DevTools |

La API se inicia con `mvnw spring-boot:run`, con `fork=true` y `addResources=true`. El auto-build del IDE es obligatorio: DevTools detecta los `.class`, no el archivo `.java` sin compilar.

## Checklist de una nueva sección

- [ ] Existe un objetivo observable y una verificación local.
- [ ] Los ejemplos de código están en `codeBlocks`, con ruta, lenguaje y título.
- [ ] La sección agrega simulación o diagrama cuando mejora la comprensión.
- [ ] El código real en `recursos/codigo-ejemplo/` y el bloque SSOT coinciden.
- [ ] La guía conserva `#ide-workflow` antes de `#tutorial-pasos`.
- [ ] La vista funciona en 375 px y en escritorio.

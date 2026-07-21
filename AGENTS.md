# CATEGORIA: guide — Guía Interactiva Spring Boot 3 ADSO 2026

Stack: Java 21+, Spring Boot 3.3+, JPA/Hibernate, PostgreSQL 16+, Maven.

Reglas vinculantes: `MODULAR_CODE_GUIDE_STANDARD` en `~/.config/opencode/AGENTS.md`

## Estructura

```
recursos/codigo-ejemplo/    ← SSOT del código (proyecto Maven Spring Boot)
  pom.xml
  .mvn/wrapper/             ← Maven Wrapper (setup.ps1 lo descarga)
  src/main/java/co/sena/adso/fincasapi/
    controller/              ← RestControllers
    dto/                     ← Records (Request/Response)
    entity/                  ← JPA Entities
    exception/               ← Excepciones + GlobalExceptionHandler
    repository/              ← Spring Data JPA Repositories
    service/                 ← Lógica de negocio
  src/main/resources/
    application.properties   ← Config BD
web/                        ← Guía web interactiva
  index.html                ← Contenedores con data-module-id
  css/styles.css
  js/
    modules-content.js      ← DATOS SSOT: contenido de todos los módulos
    code-renderer.js        ← RENDER: bloques con file headers dinámicos
    gamification.js         ← XP, niveles
    simulators.js           ← Simuladores interactivos
    main.js                 ← UI, navegación, búsqueda, quiz
generar_guia.py             ← Genera DOCX desde SSOT
generar-crud.ps1            ← Genera Controller/Service/Repository/DTOs desde campos
setup.ps1                   ← DevBrain: sirve guía web + inicia API
exportar-proyecto.ps1       ← Empaqueta SSOT para descarga del aprendiz
```

## Comandos

```powershell
# Servir guía web + API (modo DevBrain)
.\setup.ps1

# Servir solo la guía web
.\start-windows.ps1

# Generar DOCX
python generar_guia.py

# Generar CRUD completo desde campos (Controller, Service, Repository, DTOs)
.\generar-crud.ps1 -EntityName "Producto" -Fields "nombre:String,precio:Double,stock:Integer"

# Vista previa sin escribir archivos
.\generar-crud.ps1 -EntityName "Categoria" -Fields "nombre:String" -DryRun

# Empaquetar proyecto para aprendiz
.\exportar-proyecto.ps1
```

## Reglas del Proyecto Descargable

1. `modules-content.js` es el SSOT de datos de código para la web (NO inline en HTML)
2. Cada nueva sección en la guía DEBE agregar su módulo en `modules-content.js`
3. El proyecto `recursos/codigo-ejemplo/` debe estar SIEMPRE completo funcional y sincronizado con la teoría
4. Todo cambio en archivos Java DEBE reflejarse en `modules-content.js` (copy desde SSOT)
5. `index.html` DEBE tener una sección #descargar con instrucciones de setup
6. `setup.ps1` DEBE poder iniciar tanto la guía web como la API Spring Boot
7. El proyecto debe incluir `.mvn/wrapper/maven-wrapper.properties` para que `setup.ps1` descargue el wrapper automáticamente
8. Los endpoints de cURL en la sección de descarga deben probar TODA la teoría: CRUD, validaciones (400), excepciones (404, 422), asociaciones N:M
9. **Hot-reload DEBE estar configurado y documentado técnicamente** (ver reglas abajo)

## Reglas IDE Workflow (Obligatorio — MODULAR_CODE_GUIDE_STANDARD §8)

1. La guía DEBE tener una sección `#ide-workflow` ANTES de `#tutorial-pasos`
2. IDE primario: **Antigravity** (ecosistema DevBrain)
3. IDE secundario: **VS Code + Extension Pack for Java + Spring Boot Extension Pack**
4. Los módulos `m-ide-antigravity` y `m-ide-vscode` en `modules-content.js` son el SSOT del contenido IDE
5. Cada paso debe incluir: atajos de teclado, comandos de terminal, y verificación de resultado
6. El aprendiz debe terminar la sección con: proyecto ejecutándose + breakpoint funcionando + hot-reload verificado
7. La sección usa tabs HTML para alternar entre Antigravity y VS Code

## Reglas de Hot Reload (Spring Boot DevTools) — Verificación Obligatoria

Siempre que modifiques archivos relacionados con hot-reload (pom.xml, application.properties, modules-content.js, index.html), verifica:

### Configuración técnica (SSOT recursos/codigo-ejemplo/)
- [ ] `pom.xml`: DevTools presente con `<optional>true</optional>`
- [ ] `pom.xml`: `spring-boot-maven-plugin` con `<fork>true</fork>` y `<addResources>true</addResources>`
- [ ] `application.properties`: Contiene `spring.devtools.restart.enabled=true`, `spring.devtools.restart.poll-interval=2s`, `spring.devtools.restart.quiet-period=1s`, `spring.devtools.livereload.enabled=true`
- [ ] La app se ejecuta con `.\\mvnw spring-boot:run` (NO con `java -jar`)
- [ ] El log de inicio DEBE mostrar "LiveReload server is running on port 35729"

### Documentación web (modules-content.js + index.html)
- [ ] VS Code Paso 5 (Hot Reload): Explica el flujo REAL (editar → IDE compila → DevTools detecta → restart)
- [ ] VS Code Paso 5: Incluye comando `Ctrl+Shift+P → Java: Build Automatically → ON`
- [ ] Antigravity Paso 6 (Hot Reload): Explica el mismo flujo real
- [ ] FAQ: La entrada "HOT-RELOAD no funciona" menciona la causa más común (auto-build del IDE)
- [ ] Ninguna parte dice falsamente que "guardar .java reinicia automáticamente"
- [ ] Logs esperados documentados: "Restarting due to changed file..." y "LiveReload server is running on port 35729"

### Web server (setup.ps1)
- [ ] `setup.ps1` soporta flag `-LiveReload` para usar `npx live-server` si Node.js disponible
- [ ] Si usa Python http.server, muestra mensaje: "refresca con F5 tras editar"

### Verificación visual
Cada sección del IDE Workflow DEBE mostrar:
- Antigravity tab: Pasos 1-6 (Instalar, Abrir, JDK, Ejecutar, Debug, Hot Reload)
- VS Code tab: Pasos 1-5 (Extensiones, Abrir, Ejecutar, Debug, Hot Reload)
- Hot Reload paso incluye atajos de teclado y comando de verificación

## Reglas de CSS, Contenedores y Mobile-First (Obligatorio)

1. **Evitar Selectores Genéricos de Bloque en Contenedores**:
   - NUNCA aplicar estilos estructurales disruptivos como `display: block` de forma indiscriminada a etiquetas en línea comunes (`strong`, `code`, `span`, `em`) dentro de selectores de contenedores (ej. `.mi-contenedor strong { display: block }`).
   - Usar siempre selectores específicos (ej. `.mi-contenedor strong:first-of-type`) o clases CSS dedicadas para evitar que el texto interior o palabras resaltadas sufran saltos de línea imprevistos o pierdan el formato.

2. **Filosofía Mobile-First**:
   - Los estilos base en `styles.css` DEBEN escribirse pensando primero en pantallas móviles y resoluciones pequeñas (layouts de 1 columna, anchos automáticos, scroll horizontal en tablas y bloques de código, paddings ajustados).
   - El escalado y adaptación a pantallas medianas y grandes se debe realizar de manera progresiva mediante Media Queries basadas en anchos mínimos (ej. `@media (min-width: 768px)`, `@media (min-width: 1024px)`).
   - NUNCA usar `@media (max-width: ...)` como la estrategia principal de maquetación, para asegurar que la vista móvil sea siempre la prioridad y la más fluida y estable.

3. **Presentación de Código y Bloques PRE/CODE**:
   - NUNCA aplicar propiedades de scroll (`overflow-y: auto`, `overflow: auto`) o alturas máximas (`max-height`) directamente a etiquetas `code` internas en bloques de código.
   - El contenedor `<pre>` DEBE ser el único responsable de manejar el desbordamiento, el scroll vertical/horizontal y el padding. Las etiquetas `<code>` internas deben tener `display: block`, `background: transparent`, `padding: 0` y `overflow: visible` para evitar recortes de texto en la primera línea.
   - Realizar un reseteo preventivo a `transparent` de los tokens de Prism (ej. `.token.tag`, `.token.keyword`) para evitar colisiones con clases CSS utilitarias de la interfaz (como badges `.tag`).



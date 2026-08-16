# Registro de evolución · Guía Spring

## 2026-08-15 · Iteración 2.0.0

### Problema observado

- El SDK recibía un objeto y contenedores indefinidos; el navegador fallaba al renderizar la navegación.
- La guía ofrecía mucho contenido, pero la finalización dependía de navegación/XP y no de una evidencia de aprendizaje.
- La secuencia mezclaba base y temas avanzados sin una condición de entrada explícita.
- La portada atribuía una “Fase 2 SENA” y horas que la fuente curricular pública no permite confirmar.
- El ejemplo usaba Spring Boot 3.3.4, cambios automáticos de esquema en desarrollo y un secreto JWT fijo.
- En 320 px el mapa mental desbordaba; entre 768 y 1023 px el menú quedaba inaccesible.

### Hipótesis

Una ruta base M1–M11, seguida de extensiones condicionadas, será más transferible si cada módulo termina en una práctica de 2–4 pasos, una reflexión propia y un criterio visible. El XP queda como señal secundaria.

### Cambios aplicados

- Manifiesto curricular e industrial con competencia SENA verificable y RAP/horas marcados como pendientes de confirmación.
- Registro de ocho entregables desde diagnóstico hasta portafolio y plan profesional.
- Ruta declarativa con 17 microprácticas, evidencia local, criterio y transferencia a otro dominio.
- DevBrain Learner SDK como única fuente de navegación, progreso, almacenamiento y XP.
- Portada con producto final, estrategia de versiones y señales públicas de Colombia consultadas al 15 de agosto de 2026.
- Ejemplo actualizado a Spring Boot 3.5.16 y springdoc 2.8.17; Flyway activo, Hibernate en validación y secretos obligatorios por entorno.
- Prueba TDD que reproduce y evita la exposición de detalles internos en respuestas JWT.
- Diseño móvil corregido y validado en 320, 390, 768, 1024, 1440, 1920 y 2560 px.

### Evidencia de verificación

- `node --test tests/guide-learning-path.test.mjs`: 5/5 pruebas pasan.
- `mvnw.cmd test`: suite Java completa pasa con Spring Boot 3.5.16.
- Navegador: navegación inicial, M1, persistencia de checklist/reflexión y habilitación de “Completar evidencia” comprobadas.
- Navegador: sin desbordamiento horizontal en los siete anchos; menú visible o accesible según el punto de quiebre.
- TDD JWT: la prueba falló al encontrar el detalle interno y pasó después de usar un mensaje público genérico.

### Límites y siguiente experimento

- La aceptación institucional del RAP, actividad y duración corresponde al instructor.
- El patrón `core-before-distributed-complexity` queda como candidato local hasta observar transferencia en aprendices reales.
- Próxima prueba con usuarios: pedir a un aprendiz crear un segundo recurso sin copiar “Finca” y medir en qué paso solicita ayuda.


## 2026-08-15 10:09 -05:00 - validated

- Iteración: adso-spring-backend-web-2026-20260815100918047
- Estándar: 2.0.0
- Resumen: Ruta Spring progresiva con evidencia local, transferencia a dominio propio, estrategia Colombia 2026 y ejemplo actualizado/seguro.
- Evidencia: 5/5 pruebas Node; suite Maven completa en verde; gates strict de guía y entregables en verde; web quality 0 errores y 0 advertencias; browser 320-2560 sin overflow y consola limpia
- Retroalimentación: SDK corregido como SSoT; RAP y horas requieren confirmación del instructor; Spring Boot 3.5.16 queda como puente hacia 4.1
- Reglas candidatas: core-before-distributed-complexity

## 2026-08-15 · Iteración 2.1.0

### Problema observado

- Las reflexiones y checklist quedaban encerrados en el almacenamiento del navegador.
- El registro declaraba ocho artefactos, pero el aprendiz todavía no tenía una plantilla utilizable para reunirlos.
- Los tests web del ejemplo dependían de `@MockBean`, en retirada, y Mockito avisaba que la auto-adjunción será bloqueada por JDK futuros.

### Hipótesis

Si el aprendiz puede exportar su diario a Markdown y continuar en una plantilla que enlaza evidencia reproducible, será más fácil pasar de “completé la guía” a “puedo mostrar y defender una aplicación propia”.

### Cambios aplicados

- Exportador puro y probado para crear un dossier de 17 módulos sin leer claves ajenas al diario.
- Interfaz con estados vacío, listo, éxito y error; nombre del proyecto guardado localmente y aviso de privacidad.
- Plantilla Markdown para `SPRING-A01`–`SPRING-A08`, con microejercicios, criterios, réplica de dominio y revisión por pares.
- Tests de Controller migrados a `@MockitoBean`; Mockito se configura como agente explícito y conserva la cobertura de JaCoCo.
- ZIP del proyecto regenerado sin `.env` ni `target` y con la configuración/pruebas actuales.

### Evidencia de verificación

- `node --test tests/guide-learning-path.test.mjs`: 7/7 pruebas pasan, incluidas estructura, privacidad y nombre portable del dossier.
- `mvnw.cmd test`: 102 pruebas, 0 fallos, 0 errores y 0 omitidas.
- Navegador: estado inicial, habilitación por nombre y preparación del dossier comprobados; consola sin errores.
- Responsive: sin desbordamiento horizontal y con el constructor visible en 320, 390, 768, 1024, 1440, 1920 y 2560 px.
- ZIP: 104 entradas, incluye POM/tests y excluye `.env` y `target`.

### Límites y siguiente experimento

- El entorno del navegador de pruebas no expuso el evento de descarga del archivo `Blob`; la acción y el contenido generado se validaron por separado.
- La exportación organiza evidencia, pero no comprueba que un enlace, commit o explicación sean suficientes.
- Próxima prueba con usuarios: observar si un aprendiz puede completar `SPRING-A03` y defender la separación de responsabilidades usando solo guía, proyecto y plantilla.
- Patrón candidato: `portable-evidence-before-human-review`.

## 2026-08-15 11:16 -05:00 - validated

- Iteración: adso-spring-backend-web-2026-20260815111626546
- Estándar: 2.0.0
- Resumen: Dossier Markdown exportable, plantilla de ocho artefactos y pruebas Spring preparadas para JDK futuros.
- Evidencia: 7/7 pruebas Node; 102/102 pruebas Maven; gates strict de guía y entregables; web quality 22 archivos sin errores ni advertencias; browser 320-2560 sin overflow y consola limpia; ZIP verificado sin secretos ni target
- Retroalimentación: La exportación organiza evidencia pero no certifica competencia; RAP, horas y aceptación institucional requieren confirmación del instructor; El navegador de pruebas no expuso el evento de descarga Blob; núcleo y estado se validaron por separado
- Reglas candidatas: core-before-distributed-complexity; portable-evidence-before-human-review

## 2026-08-15 · Iteración 2.1.1

### Problema observado

- A 200 % de zoom, tres bloques de configuración conservaron una rejilla de dos columnas aunque cada tarjeta solo tenía 253 px.
- El encabezado flex redujo las rutas a 7 px de ancho: una letra por línea y hasta 684 px de alto.
- La verificación anterior de `scrollWidth` no detectó el daño porque no existía desbordamiento de página.

### Cambio aplicado

- Prueba de regresión escrita primero y comprobada en rojo.
- Rejilla automática por capacidad con mínimo de 20 rem; se eliminaron conteos de columnas forzados.
- Consulta de contenedor para reorganizar controles, ruta, lenguaje y copia en componentes estrechos.
- Cache-buster de la hoja de estilos para que la corrección llegue al navegador local abierto.
- Regla canónica DevBrain 8.1 sincronizada a los proyectos: ningún texto esencial puede comprimirse a una columna de una letra y la revisión debe incluir zoom al 200 %.

### Evidencia

- Pruebas Node: 8/8 en verde; el nuevo test falló antes de modificar el CSS.
- Antes a 640 px: tarjeta 253 px, ruta 7 px y altura 684 px.
- Después a 640 px: tarjeta 515 px, ruta mínima 203 px y altura 19 px.
- 320–2560 px: `scrollWidth === clientWidth`, encabezado superior contenido y rutas legibles.
- Captura renderizada revisada con los tres bloques de configuración en una sola columna legible.

## 2026-08-15 11:33 -05:00 - validated

- Iteración: adso-spring-backend-web-2026-20260815113317203
- Estándar: 2.0.0
- Resumen: Responsividad por capacidad del componente y regla DevBrain contra texto esencial comprimido a una letra por línea.
- Evidencia: prueba TDD en rojo y luego 8/8 Node; antes 640 px: ruta 7 px y 684 px de alto; después 640 px: ruta mínima 203 px y 19 px de alto; browser 320-2560 y paisaje sin overflow; web quality 22 archivos sin errores ni advertencias; DevBrain SSoT 8.1 sincronizado y configuración canónica válida
- Retroalimentación: La ausencia de overflow de página no demuestra legibilidad interna; Validar por capacidad del componente y zoom 200 por ciento
- Reglas candidatas: responsive-by-component-capacity

## 2026-08-15 - vocabulario del aprendiz

### Problema reportado

- El instructor observó que los aprendices SENA no reconocen la palabra "dossier"; la sección principal de exportación quedaba sin sentido para quien la lee por primera vez.

### Cambio aplicado

- "Dossier" sustituido por "portafolio de evidencias" en interfaz, exportador, plantilla, manifiesto y registro de entregables. Archivo descargado: `portafolio-<proyecto>-<fecha>.md`; plantilla renombrada a `plantilla-portafolio-api-spring.md`.
- Nueva sección "Diccionario de la guía" (`#glosario`) con 21 términos: cada uno conserva el nombre técnico y agrega significado en palabras simples más el motivo por el que importa. Enlace directo desde el héroe.
- Etiquetas del panel de práctica reescritas: "Criterio de calidad: cómo saber que quedó bien", "Llévalo a tu propio proyecto", "Por qué lo piden en el trabajo".
- Glosas en línea donde el término no se podía evitar: slice vertical, dominio propio, suite, reproducible, Markdown.
- Profundidad intacta: no se eliminó ningún concepto, contrato, criterio ni entregable.

### Evidencia

- Pruebas Node: 9/9 en verde; los dos casos nuevos ("vocabulario técnico traducido" y las aserciones del portafolio) fallaron antes del cambio.
- Navegador a 320, 768 y 2560 px: `scrollWidth === clientWidth`, glosario de 1, 2 y 3 columnas, título de término en una línea (mínimo 224 px de ancho a 320 px).
- Exportación comprobada en vivo: `portafolio-api-de-inventario-para-cafeteria-2026-08-15.md`, encabezado "Portafolio de evidencias · …" y secciones nuevas presentes; plantilla responde HTTP 200; consola sin errores.

## 2026-08-15 - vocabulario en contexto

### Problema pendiente de la iteración anterior

- El diccionario vivía solo en el inicio: el aprendiz que se traba en M14 tenía que abandonar la práctica para buscar la palabra.
- M4, M14 y M16 seguían escritos en jerga ("doble de prueba", "entity graph", "DTO projection", "timeout, pool y capacidad").

### Cambio aplicado

- `web/js/glossary.js`: catálogo de 26 términos como única fuente de verdad, con mapa `byModule` de los 17 módulos. El bloque estático del HTML desapareció; ya no hay texto duplicado.
- `web/js/glossary-view.js`: pinta el diccionario del inicio y agrega dentro de cada práctica un desplegable "Palabras de esta práctica (n)" con sus términos y enlace al diccionario completo.
- Enunciados de M4, M14 y M16 reescritos en lenguaje directo sin perder el concepto: la pieza de prueba, el conteo de consultas del problema N+1 y la medición antes de pedir más servidor.
- M10: "dónde se inyectan los secretos" pasó a "de dónde toma sus contraseñas y claves", que era ambiguo con inyección de dependencias.

### Evidencia

- Pruebas Node: 10/10 en verde. Las dos nuevas fallaron primero; una de ellas detectó dos defectos reales de mapeo (M10 y M14) antes de que llegaran al aprendiz.
- La prueba "cada módulo enlaza los términos que su práctica realmente usa" recorre la jerga del texto de cada actividad y exige que esté en su vocabulario: impide que vuelva a aparecer una palabra sin traducir.
- Navegador: 26 términos en el diccionario, 17 módulos con ayuda contextual, el enlace desde M14 regresa al inicio y posiciona el glosario; a 320 px sin desbordamiento, término en una línea (194 px). Consola sin errores.

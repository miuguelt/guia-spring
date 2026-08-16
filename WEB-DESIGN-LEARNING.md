# Aprendizajes de diseño web · Guía Spring

## Contexto validado

Guía técnica extensa, en español de Colombia, para aprendices que deben alternar explicación, código, práctica y evidencia. La prioridad no es consumir todo el temario, sino construir un producto y poder repetir el método.

## Patrones aplicados

### Ruta progresiva desde evidencia hasta transferencia

- **Decisión:** navegación etiquetada como Base M1–M11 y Extensiones M12–M16 + IA.
- **Resultado observado:** el aprendiz puede distinguir el mínimo profesional de los temas que dependen de una necesidad.
- **Límite:** las extensiones siguen accesibles para no convertir la secuencia en un bloqueo artificial.

### Ejemplo → práctica → aplicación propia

- **Decisión:** cada módulo termina con 2–4 pasos, reflexión, criterio y consigna de réplica fuera del dominio Finca.
- **Resultado observado:** el botón de finalización permanece deshabilitado hasta completar evidencia suficiente.
- **Límite:** la longitud mínima detecta esfuerzo básico, no calidad conceptual; el criterio y el instructor conservan esa decisión.

### Evidencia local con límites explícitos

- **Decisión:** checklist y reflexión se guardan mediante el almacenamiento del DevBrain Learner SDK.
- **Resultado observado:** un borrador sobrevive a la recarga sin enviar datos a un servidor.
- **Límite:** el estado local no es certificado ni calificación.

## Hallazgos responsivos y accesibles

- El mapa radial necesitó convertirse en rejilla por debajo de 420 px.
- El control del sidebar debe permanecer visible hasta 1023 px; ocultarlo desde 768 px dejaba una franja sin navegación.
- Código y tablas conservan desplazamiento propio; el documento no presenta overflow horizontal entre 320 y 2560 px.
- Se eliminó el truncamiento visual y se añadió foco visible. En móvil, la etiqueta visual compacta del botón conserva un nombre accesible dinámico.
- La animación decorativa no se crea cuando el usuario prefiere movimiento reducido.

## Patrón candidato local

`core-before-distributed-complexity`: enseñar un monolito modular probado antes de nube, contenedores, eventos o microservicios. La evidencia de esta iteración apoya su coherencia curricular y de interfaz, pero todavía no hay datos de uso suficientes para promoverlo al catálogo global.

## Próxima validación

Observar a dos aprendices: uno con solo Java/SQL y otro con experiencia CRUD. Medir tiempo hasta el primer slice propio, puntos de abandono y calidad de la explicación de responsabilidades. Ajustar la ruta por evidencia, no por cantidad de contenido.

## Iteración 2.1 · Del navegador al portafolio

### Portafolio de evidencias exportable como puente de transferencia

- **Decisión:** convertir las 17 evidencias locales en un Markdown que conserva pasos, reflexión, criterio y consigna de transferencia, sin exportar otras claves del SDK.
- **Resultado observado:** el estado inicial explica qué falta; al nombrar el proyecto se habilita la acción y la interfaz confirma que el portafolio fue preparado. El núcleo puro genera un documento con 17 secciones y distingue avance local de validación humana.
- **Límite:** la automatización comprueba estructura y contenido, no la veracidad ni calidad de las evidencias. El navegador de pruebas no expuso el evento de descarga para el archivo `Blob`, aunque ejecutó la acción sin errores; se mantiene prueba automatizada del Markdown y su nombre portable.

### Plantilla de producto antes de la evaluación

- **Decisión:** ofrecer una plantilla ampliada que convierte `SPRING-A01`–`SPRING-A08` en tablas, microejercicios, criterios y espacios para evidencia reproducible.
- **Resultado observado:** cada etapa deja una salida que alimenta la siguiente; la plantilla termina en réplica de dominio propio, revisión por pares y plan de 90 días.
- **Límite:** sigue siendo una adaptación didáctica; la aceptación institucional y el resultado de aprendizaje específico requieren confirmación del instructor.

### Compatibilidad de pruebas como contenido implícito

- **Decisión:** reemplazar `@MockBean` por `@MockitoBean` y cargar Mockito como agente explícito junto a JaCoCo.
- **Resultado observado:** 102 pruebas pasan sin advertencias de API Spring obsoleta ni de auto-adjunción dinámica de Mockito; solo permanece una advertencia informativa de la JVM sobre class data sharing al usar agentes.
- **Límite:** la migración del laboratorio a Spring Boot 4.1 y Java 25 sigue siendo un ejercicio posterior, no una promesa de compatibilidad automática.

El patrón `portable-evidence-before-human-review` queda como **candidato local**. Requiere observar si los aprendices realmente completan enlaces y decisiones fuera de la guía antes de promoverlo.

## Iteración 2.1.1 · Responsividad por capacidad del componente

### Fallo observado

Con un viewport efectivo de 640 px —la condición producida por 200 % de zoom sobre una ventana de 1280 px— la rejilla fija mantenía dos bloques de código de 253 px. En cada encabezado, controles, insignia y botón conservaron su ancho, mientras la ruta cayó a 7 px: una letra por línea y hasta 684 px de alto. La página no tenía overflow horizontal, por lo que medir solo `scrollWidth` dio un falso positivo de calidad.

### Corrección y resultado

- La rejilla usa `repeat(auto-fit, minmax(min(100%, 20rem), 1fr))` y deja de imponer dos o tres columnas por viewport.
- Cada ventana de código declara una consulta de contenedor; cuando el componente baja de 30 rem, controles y copia ocupan la primera fila y la ruta usa una segunda fila completa.
- La ruta conserva `word-break: normal`, un mínimo legible dentro del componente y saltos solo cuando la cadena técnica lo necesita.
- A 640 px los bloques pasaron de 253 a 515 px y las rutas de 7 a más de 200 px, en una sola línea. Entre 320 y 2560 px no hay overflow; el menor ancho de ruta observado fue 76 px a 320 px, con cuatro líneas legibles en lugar de una letra por línea.

### Aprendizaje promovido

La regla se añadió al SSoT DevBrain 8.1: la responsividad se valida por capacidad del componente, texto largo y zoom, no únicamente por breakpoint o ausencia de overflow. Es una regla global de calidad y no un patrón visual opcional.

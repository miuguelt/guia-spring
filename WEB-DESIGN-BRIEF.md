# Contrato de diseño web · Guía Spring

- **Usuario y tarea primaria:** aprendiz ADSO que conoce Java, SQL y Git básicos y necesita construir su primera API Spring completa, entenderla y repetir el patrón en un dominio propio.
- **Resultado observable:** API REST ejecutable con contrato HTTP, slice vertical, PostgreSQL/Flyway, validación, errores, pruebas, seguridad y observabilidad; más un portafolio de evidencias transferible.
- **Jerarquía:** reto y producto → diagnóstico → ruta base → extensiones → evidencia por módulo → transferencia profesional.
- **Dirección visual:** laboratorio técnico sobrio, progresivo y legible. Se preserva el sistema oscuro y verde existente, pero la jerarquía da prioridad a la ruta, el código y la evidencia sobre la decoración o el XP.
- **Componentes reutilizables:** navegación SDK por etapas, barra de evidencia, tarjetas de ruta, panel de microejercicio, checklist, campo de bitácora local, exportador Markdown, plantilla de ocho artefactos, código copiable, tablas desplazables y simuladores con límites explícitos.
- **Estados requeridos:** evidencia vacía, borrador guardado, criterio todavía incompleto, módulo completado, nombre de proyecto ausente, portafolio listo, exportación preparada, error recuperable, almacenamiento no disponible, recurso externo no disponible y modo offline para el contenido central.
- **Responsive:** 320, 390, 768, 1440, 1920 y 2560 px, paisaje y zoom al 200 %; el sidebar se transforma en menú y las rejillas responden al ancho real del componente mediante `auto-fit`/consultas de contenedor. Código y tablas no generan overflow de página, y rutas, etiquetas y acciones se reubican antes de comprimir texto esencial a una columna ilegible.
- **Accesibilidad:** HTML semántico, flujo completo por teclado, foco visible, estado anunciado, `prefers-reduced-motion`, contraste objetivo WCAG 2.2 AA y zoom al 200 %.
- **Privacidad:** la evidencia se guarda localmente mediante el SDK y el portafolio solo recibe checklist, reflexión y avance; no se solicitan datos reales de personas, credenciales ni información productiva.
- **Rendimiento:** sin nueva librería de interfaz; JavaScript inicial proporcional a una guía estática; fuentes externas con fallback y aprendizaje central disponible aunque fallen.
- **Criterio de salida:** un módulo solo se completa con checklist y evidencia mínima. El aprendiz puede exportar el diario, completar los ocho artefactos y llevarlos a revisión; la web no certifica competencia ni sustituye al instructor.

## Patrones aplicados como hipótesis

1. `progressive-route-from-evidence-to-transfer`
   - Fuente: catálogo DevBrain, verificado en la serie de guías ADSO.
   - Uso: separar ruta base de extensiones y mostrar el siguiente incremento.
   - Beneficio esperado: reduce prerrequisitos ocultos y evita que microservicios o Kubernetes aparezcan como punto de partida.
   - Riesgo: una secuencia demasiado rígida puede bloquear exploración; las extensiones permanecen navegables y explican sus condiciones de entrada.

2. `example-template-application-transfer`
   - Fuente: catálogo DevBrain, verificado en dos guías.
   - Uso: cada módulo combina caso de fincas, microejercicio y réplica en dominio propio.
   - Beneficio esperado: convierte explicación en procedimiento repetible.
   - Riesgo: copiar el ejemplo sin comprenderlo; la evidencia exige una decisión propia.

3. `local-copyable-evidence-with-boundaries`
   - Fuente: catálogo DevBrain, verificado en cuatro guías.
   - Uso: bitácora y checklist locales, copiables y no oficiales.
   - Beneficio esperado: permite llevar el resultado al portafolio sin enviar datos a terceros.
   - Riesgo: confundir texto guardado con validación; la interfaz indica qué falta confirmar con el instructor.

## Patrón candidato

- `core-before-distributed-complexity`: enseñar primero un monolito modular probado y presentar nube, contenedores, eventos y microservicios como decisiones condicionadas por necesidades observables. Se validará en esta guía; no se promueve aún al catálogo global.

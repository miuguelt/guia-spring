# Portafolio de evidencias de una API Spring Boot

> Plantilla de trabajo y autoevaluación: aquí reúnes las pruebas de lo que construiste. No certifica competencia ni reemplaza la revisión del instructor. Usa datos inventados y nunca pegues contraseñas, tokens, claves ni información personal.

## Datos del proyecto

- Nombre del proyecto:
- Problema que resuelve:
- Personas usuarias:
- Tema (dominio) distinto al ejemplo de fincas:
- Repositorio:
- Integrantes y responsabilidades:
- Fecha de revisión:
- Persona que revisó la evidencia:

## Cómo trabajar con esta plantilla

1. Completa un entregable cuando la parte correspondiente ya funcione; no lo llenes por adelantado.
2. Enlaza archivos, commits, pruebas o resultados que permitan comprobar cada afirmación.
3. Pide a otra persona que siga el README sin que tú le expliques nada de viva voz.
4. Registra qué falló, qué cambiaste y cómo verificaste la corrección.
5. Deja escritos los límites que conoces: un portafolio creíble no esconde lo que falta.

---

## SPRING-A01 · Diagnóstico y entorno reproducible

**Propósito:** comprobar que tienes lo necesario instalado antes de culpar a Spring por un fallo. «Reproducible» significa que otra persona logra el mismo resultado siguiendo tus pasos escritos.

### Registro del entorno

| Comprobación | Versión o estado | Evidencia reproducible |
|---|---|---|
| Java |  |  |
| Maven Wrapper |  |  |
| Git |  |  |
| PostgreSQL |  |  |
| Arranque de la API |  |  |
| Health o endpoint inicial |  |  |

### Práctica corta

- [ ] Arranqué el proyecto desde una copia limpia.
- [ ] Registré el primer error completo antes de cambiar código.
- [ ] Expliqué la causa, el cambio mínimo y la comprobación posterior.

**Hallazgo y decisión:**

> Escribe aquí.

**Criterio:** otra persona puede repetir el arranque siguiendo el registro sin depender de información oral.

---

## SPRING-A02 · Contrato HTTP del recurso

**Propósito:** acordar qué recibe y devuelve la API sin depender de Entity o Repository.

### Recurso elegido

- Sustantivo del recurso:
- Necesidad de la persona usuaria:
- Datos válidos:
- Datos que deben rechazarse:

| Método | Ruta | Entrada | Éxito | Respuesta | Errores comprobados |
|---|---|---|---|---|---|
| POST |  |  | 201 |  | 400 / 409 / 422 |
| GET |  |  | 200 |  | 404 |
| PUT o PATCH |  |  | 200 |  | 400 / 404 |
| DELETE |  |  | 204 | Sin cuerpo | 404 / 409 |

### Práctica corta

- [ ] Ejecuté un caso feliz desde `requests.http`, curl, Bruno o Postman.
- [ ] Ejecuté al menos un dato inválido y un recurso inexistente.
- [ ] Verifiqué que el estado HTTP y el cuerpo coinciden con el contrato.

**Decisión de contrato que puedo defender:**

> Escribe aquí.

**Criterio:** el contrato puede probarse sin conocer la estructura interna y no responde 200 para todos los resultados.

---

## SPRING-A03 · Slice vertical de un dominio propio

**Propósito:** demostrar que puedes repetir el patrón fuera del ejemplo guiado. Un *slice vertical* es una funcionalidad completa de punta a punta; un *dominio propio* es el tema que tú elijas (inventario, citas, transporte), no fincas.

### Flujo del incremento

`Petición → DTO de entrada → Controller → Service → Repository → Entity/PostgreSQL → DTO de salida`

| Componente | Responsabilidad en este recurso | Archivo o enlace |
|---|---|---|
| Request DTO |  |  |
| Controller |  |  |
| Service |  |  |
| Repository |  |  |
| Entity |  |  |
| Response DTO |  |  |
| Prueba |  |  |

### Práctica corta

- [ ] Implementé una sola operación de extremo a extremo antes de ampliar el CRUD.
- [ ] Escribí la regla de negocio en una frase observable.
- [ ] Comprobé que HTTP, negocio y persistencia no quedaron mezclados.

**Regla de negocio y ubicación elegida:**

> Escribe aquí.

**Criterio:** cada archivo conserva una responsabilidad principal y el recorrido completo tiene una prueba.

---

## SPRING-A04 · Migración y modelo PostgreSQL

**Propósito:** hacer reproducible el esquema y sus restricciones.

- Nombre de la migración:
- Tabla y relaciones:
- Restricciones de integridad:
- Índices y consulta que justifican cada índice:
- Estrategia de recuperación si la migración falla:

### Prueba desde una base vacía

```text
Pega una salida breve o enlaza el registro de Flyway.
```

### Práctica corta

- [ ] Ejecuté todas las migraciones desde una base vacía.
- [ ] Provocé una violación de restricción y observé el error esperado.
- [ ] Confirmé que Hibernate valida el esquema en vez de crearlo silenciosamente.

**Criterio:** una base vacía alcanza el esquema esperado sin pasos manuales ocultos.

---

## SPRING-A05 · Suite mínima de calidad

**Propósito:** tener un conjunto de pruebas automáticas (la *suite*) que te avise si algo se dañó, antes de integrar o publicar.

| Nivel | Comportamiento probado | Primero falló por | Evidencia en verde |
|---|---|---|---|
| Service |  |  |  |
| Web / Controller |  |  |  |
| Persistencia o migración |  |  |  |

### Ciclo TDD de una regla

- Rojo — prueba que expresa el comportamiento:
- Verde — cambio mínimo que la satisface:
- Refactor — mejora sin cambiar el comportamiento:
- Riesgo de regresión que queda cubierto:

```text
Pega el resumen de `mvnw test`; no hace falta copiar cientos de líneas.
```

**Criterio:** las pruebas expresan resultados observables y fallan por la razón esperada antes de la corrección.

---

## SPRING-A06 · Seguridad y operación

**Propósito:** preparar una API que también responda de forma segura fuera del camino feliz.

| Decisión | Configuración elegida | Prueba o evidencia |
|---|---|---|
| Rutas públicas |  |  |
| Rutas protegidas y roles |  |  |
| Origen de secretos | Variables de entorno |  |
| CORS |  |  |
| Health y observabilidad |  |  |
| Correlación de logs |  |  |
| Error uniforme |  |  |

### Práctica corta

- [ ] Probé una petición sin credencial, una inválida y una válida.
- [ ] Revisé que el error no revele stack trace, secretos o datos internos.
- [ ] Arranqué con una configuración inválida y documenté cómo recuperarse.

**Criterio:** los fallos pueden diagnosticarse sin exponer información sensible.

---

## SPRING-A07 · API lista para portafolio

**Propósito:** integrar una demostración ejecutable, verificable y explicable.

### Recorrido de primera vez

- Enlace al README:
- Comando de arranque:
- Comando de pruebas:
- Datos ficticios de demostración:
- Colección de peticiones u OpenAPI:
- Tiempo que tardó otra persona en ejecutar el proyecto:
- Obstáculo que encontró y corrección realizada:

### Tres decisiones que puedo defender

1. Decisión, alternativa descartada y evidencia:
2. Decisión, alternativa descartada y evidencia:
3. Decisión, alternativa descartada y evidencia:

### Límites actuales

1. Límite observable:
2. Límite observable:

### Guion de demostración de 5 minutos

1. Problema y personas usuarias.
2. Contrato de una operación.
3. Recorrido por las capas.
4. Una prueba y un error controlado.
5. Límite actual y siguiente incremento.

**Criterio:** una persona técnica puede ejecutar, probar y revisar la API sin instrucciones privadas.

---

## SPRING-A08 · Plan de evolución profesional

**Propósito:** elegir el siguiente aprendizaje a partir de una brecha comprobable.

- Rol o vacante objetivo:
- Fuente y fecha de consulta:
- Evidencia que ya poseo:
- Brecha prioritaria:
- Siguiente incremento: CI/CD, contenedor, nube, observabilidad, mensajería, frontend u otro.
- Por qué aporta valor a este producto:
- Criterio observable de finalización:
- Fecha de revisión:

### Plan de 90 días

| Periodo | Incremento pequeño | Evidencia que produciré | Condición para continuar |
|---|---|---|---|
| Días 1–30 |  |  |  |
| Días 31–60 |  |  |  |
| Días 61–90 |  |  |  |

**Criterio:** cada tecnología elegida responde a una brecha o necesidad y tiene una comprobación observable.

---

## Autoevaluación final

Marca cada punto solo si puedes enlazar o mostrar evidencia.

- [ ] El dominio es propio y no una copia literal de Fincas.
- [ ] El README permite ejecutar la API desde una copia limpia.
- [ ] El contrato HTTP incluye éxitos y errores reales.
- [ ] Las reglas de negocio viven fuera del Controller.
- [ ] Flyway reproduce el esquema desde una base vacía.
- [ ] La suite cubre negocio, web y persistencia o migración.
- [ ] Los secretos provienen del entorno y no del repositorio.
- [ ] Puedo explicar tres decisiones y dos límites actuales.
- [ ] El siguiente aprendizaje responde a una brecha comprobada.
- [ ] Otra persona revisó el recorrido y registré su retroalimentación.

## Retroalimentación y siguiente cambio

- Persona revisora:
- Evidencia revisada:
- Aspecto más sólido:
- Riesgo o duda principal:
- Cambio concreto que haré:
- Fecha de nueva verificación:

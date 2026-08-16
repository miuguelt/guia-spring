# Fincas API — laboratorio Spring Boot 3.5.16

Proyecto base de la Guía SENA ADSO. Está pensado para que puedas leer una petición completa y luego repetir el patrón con una entidad propia.

## Requisitos

- JDK 21 LTS. Java 25 LTS es el siguiente horizonte de migración.
- PostgreSQL 16 o superior en `localhost:5434`.
- API Spring Boot en `http://localhost:31026` (puerto registrado para esta guía).
- PowerShell 7.

## Arranque reproducible

1. Copia `.env.example` como `.env` y cambia la contraseña y el secreto JWT. No confirmes `.env` en Git.
2. Abre PowerShell en esta carpeta.
3. Ejecuta:

```powershell
.\run-dev.ps1
```

El proyecto usa `spring-boot-devtools`. El IDE debe compilar automáticamente los `.java`; DevTools detecta los `.class` compilados y reinicia la aplicación. La consola debe mostrar `LiveReload server is running on port 35729`.

El arranque aplica las migraciones Flyway y Hibernate solo valida el esquema; así el modelo de datos es reproducible y no depende de cambios automáticos. En desarrollo `app.security.enabled=false` para practicar CRUD sin fabricar un token. En un entorno protegido usa el perfil de producción, donde la cadena de seguridad exige autenticación JWT.

## Estrategia de versiones

Spring Boot 3.5.16 es el último parche con soporte comunitario de la línea 3.5 y sirve como puente estable para este laboratorio. El producto actual de Spring es 4.1; después de dominar y probar la API, crea una rama de migración, sigue las notas oficiales y vuelve a ejecutar toda la suite. Los conceptos y evidencias de la guía se mantienen aunque cambie la versión.

## Recorrido recomendado

1. `GET /api/hello` confirma que la aplicación vive.
2. Revisa `controller/FincaController.java` y localiza las cinco rutas.
3. Sigue `FincaService` → `FincaRepository` → `Finca` → tabla `fincas`.
4. Prueba el CRUD en `requests.http`.
5. Provoca 400, 404 y 422; después revisa `GlobalExceptionHandler`.
6. Repite el patrón con un recurso de tu propio dominio. Usa el generador solo para comparar estructura y revisa cada línea antes de conservarla.

## Contrato de Fincas

| Método | Ruta | Resultado |
|---|---|---|
| GET | `/api/fincas` | Lista y 200 |
| GET | `/api/fincas/{id}` | DTO y 200; si no existe, 404 |
| POST | `/api/fincas` | DTO creado y 201 |
| PUT | `/api/fincas/{id}` | DTO actualizado y 200 |
| DELETE | `/api/fincas/{id}` | Sin cuerpo y 204 |

## Asociaciones y reglas

`FincaCultivo` modela la relación N:M como una entidad intermedia. La asociación guarda `areaSembradaHa`, `fechaSiembra`, `temporada` y `estado`; si el área supera las hectáreas de la finca, el Service lanza `BusinessException` y la API responde 422.

## Calidad

```powershell
.\mvnw.cmd test
```

Los tests del proyecto muestran tres niveles: reglas del Service con Mockito, contrato web con MockMvc y comportamiento del filtro JWT. Una evidencia profesional registra qué falló, qué cambio lo corrigió y qué comando demuestra el resultado.

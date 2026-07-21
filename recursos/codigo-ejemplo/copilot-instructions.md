# Fincas API — Contexto para IA (Spring Boot 3 · SENA ADSO)
# Pega este archivo en el chat de tu IA antes de pedir código.

## Stack
- Spring Boot 3.3+, Java 21 LTS
- Spring Data JPA + Hibernate 6
- PostgreSQL 16 (Docker)
- Jakarta EE (NO javax.*)
- Maven + mvnw wrapper

## Arquitectura por Capas
Controller → Service → Repository → Entity
- Controllers: SOLO HTTP (recibir request, retornar ResponseEntity)
- Services: lógica de negocio + @Transactional
- Repositories: extends JpaRepository<Entity, Long>
- Entities: @Entity + @Table + Jakarta annotations

## Reglas de Código (SIEMPRE seguir)
- DI: Constructor injection ONLY. NO @Autowired en fields
- DTOs: Java Records. RequestDTO + ResponseDTO SEPARADOS
- Imports: jakarta.persistence.* (NO javax.*)
- FetchType: SIEMPRE LAZY en colecciones
- @Transactional en TODOS los métodos de escritura
- readOnly=true en métodos de solo lectura
- Queries: parámetros nombrados (:param), NO concatenación de String
- Excepciones: ResourceNotFoundException (404), BusinessException (422)
- GlobalExceptionHandler con @RestControllerAdvice

## Entidades del Proyecto
- Finca (id, nombre, propietario, municipio, vereda, hectareas)
- Cultivo (id, nombre, tipo, cicloDias)
- FincaCultivo (asociativa N:M entre Finca y Cultivo, con areaSembrada)
- Categoria (id, nombre, descripcion)
- Producto (id, nombre, precio, stock, categoria)
- Usuario (id, username, password, role)
- Perfil (id, nombre, apellido, usuario)

## Convenciones de Nombres
- Dominio: términos en español (Finca, Cultivo, hectareas)
- Código: métodos/variables en inglés camelCase
- Paquete base: co.sena.adso.fincasapi
- Endpoints: /api/fincas, /api/cultivos, /api/auth

## Seguridad
- Spring Security + JWT (filtro antes de UsernamePasswordAuthenticationFilter)
- CORS: allowedOrigins específicos (NO wildcard *)
- CSRF: deshabilitado para API stateless

## Lo que NO hacer (Anti-patrones)
- NO usar javax.persistence (siempre jakarta.persistence)
- NO poner lógica de negocio en Controller
- NO usar FetchType.EAGER en colecciones
- NO exponer entidades JPA directamente (usar DTOs)
- NO aceptar id/createdAt en RequestDTOs
- NO concatenar String en @Query (SQL Injection)
- NO retornar 200 OK para errores (usar HTTP codes correctos)
- NO usar @Autowired en fields (usar constructor injection)
- NO usar ddl-auto=update en producción (usar Flyway)

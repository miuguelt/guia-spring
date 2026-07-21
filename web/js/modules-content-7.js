/* SSOT continuation: scalability — pagination, N+1, advanced queries, pooling. */

Object.assign(window.MODULES, {
  m13: page(
    'Paginación y ordenamiento', 'Módulo 13', 'Entrega los datos en páginas ordenadas para que tu API no colapse cuando la tabla crezca.', '70 min', '📄',
    moduleHero('Módulo 13', '📄', 'Paginación: entregar datos sin ahogar al cliente', 'Cuando la tabla tiene 10.000 registros, enviarlos todos de golpe mata el rendimiento. La paginación los entrega por lotes controlados.', '70 minutos', ['Pageable', 'Sort', 'Performance']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>¿Por qué no enviar todo de una vez?</h2>
    <p>Imagina que tu tabla <code>fincas</code> tiene 50.000 registros. Si tu endpoint <code>GET /api/fincas</code> devuelve los 50.000, el cliente recibe un JSON de varios megabytes, el navegador se congela renderizándolo, y PostgreSQL gastó tiempo enviando todos esos registros innecesarios. La <strong>paginación</strong> resuelve esto: el cliente pide solo una "página" (por ejemplo, 10 registros a la vez), y puede navegar por las demás páginas cuando las necesite.</p>
    <h2>¿Qué es <code>Pageable</code>?</h2>
    <p>Es la interfaz mágica de Spring Data. Cuando la pones como parámetro en tu Controller, Spring <strong>automáticamente</strong> lee los parámetros de la URL: <code>?page=0&amp;size=10&amp;sort=nombre,asc</code>. Tú no tienes que parsear nada. Le pasas el <code>Pageable</code> al Repository y este genera el SQL con <code>LIMIT</code> y <code>OFFSET</code> por ti.</p>
  </section>
  <section class="pagination-params" aria-label="Parámetros de paginación">
    <div class="pagination-param-card">
      <code>page</code>
      <span>Número de página (empieza en 0)</span>
      <small>?page=0 → primera página</small>
    </div>
    <div class="pagination-param-card">
      <code>size</code>
      <span>Cantidad de registros por página</span>
      <small>?size=10 → 10 registros</small>
    </div>
    <div class="pagination-param-card">
      <code>sort</code>
      <span>Campo y dirección de ordenamiento</span>
      <small>?sort=nombre,asc → ordena A-Z</small>
    </div>
  </section>
  <section class="pagination-contract">
    <h2>El contrato del <code>Page&lt;T&gt;</code></h2>
    <p>Cuando el Controller devuelve un <code>Page&lt;FincaResponseDTO&gt;</code>, el JSON de respuesta incluye:</p>
    <div class="table-responsive"><table class="table">
      <thead><tr><th>Campo JSON</th><th>Significado</th><th>Ejemplo</th></tr></thead>
      <tbody>
        <tr><td><code>content</code></td><td>Los datos reales de esta página</td><td>[finca1, finca2, ...]</td></tr>
        <tr><td><code>totalElements</code></td><td>Total de registros en toda la tabla</td><td>50000</td></tr>
        <tr><td><code>totalPages</code></td><td>Cuántas páginas existen</td><td>5000</td></tr>
        <tr><td><code>number</code></td><td>Página actual</td><td>0</td></tr>
        <tr><td><code>size</code></td><td>Tamaño de cada página</td><td>10</td></tr>
        <tr><td><code>first</code></td><td>¿Es la primera página?</td><td>true</td></tr>
        <tr><td><code>last</code></td><td>¿Es la última página?</td><td>false</td></tr>
      </tbody>
    </table></div>
    <p class="diagram-caption">En React, los datos están en <code>response.content</code>, no directamente en la raíz. Esto es un error común.</p>
  </section>
  <div class="simulator-slot sim-pagination-container" data-simulator="pagination"></div>
  <div class="simulator-slot sim-pageable-container" data-simulator="pageable-flow"></div>
  <section class="pagination-comparison">
    <article>
      <h3><code>Page&lt;T&gt;</code></h3>
      <p>Ejecuta <strong>2 queries</strong>: una para los datos (con LIMIT) y otra para contar el total (<code>COUNT(*)</code>). Úsalo cuando necesitas mostrar al cliente cuántas páginas hay en total.</p>
    </article>
    <article>
      <h3><code>Slice&lt;T&gt;</code></h3>
      <p>Ejecuta <strong>1 query</strong>: solo trae los datos (con LIMIT + 1 para detectar si hay más página). Úsalo para scroll infinito donde no necesitas el total.</p>
    </article>
  </section>
  <div data-code-module="m13"></div>
  ${learningBox('Reglas de paginación', ['El cliente decide cuántos registros quiere (size), no el backend.', 'Limita el size máximo a 100 para proteger la BD.', 'Siempre ofrece sort para que el cliente ordene por el campo que necesite.', 'En React: lee <code>response.content</code>, no <code>response</code> directamente.'])}
  ${moduleFooter('m12', 'm14', 'Módulo 14: Problema N+1')}
</div>`,
    [
      codeBlock('src/main/java/co/sena/adso/fincasapi/controller/FincaController.java', 'java', 'Endpoint paginado en el Controller', `@GetMapping("/paginado")
public Page<FincaResponseDTO> listarPaginado(Pageable pageable) {
    return fincaService.findAllPaginado(pageable);
}`),
      codeBlock('src/main/java/co/sena/adso/fincasapi/service/FincaService.java', 'java', 'Service delega al Repository', `@Transactional(readOnly = true)
public Page<FincaResponseDTO> findAllPaginado(Pageable pageable) {
    return fincaRepository.findAll(pageable)
        .map(FincaResponseDTO::fromEntity);
}`),
      codeBlock('PowerShell', 'powershell', 'Ejemplo: pedir la primera página, 10 registros, ordenados por nombre', `# 10 fincas, página 0, ordenadas por nombre ascendente
curl.exe "http://localhost:31026/api/fincas/paginado?page=0&size=10&sort=nombre,asc"

# Página 2, ordenadas por hectáreas descendente
curl.exe "http://localhost:31026/api/fincas/paginado?page=2&size=10&sort=hectareas,desc"`)
    ]
  ),

  m14: page(
    'Problema N+1 y Fetch Strategies', 'Módulo 14', 'Detecta y corrige el error de rendimiento más común en JPA: cuando una consulta se multiplica en docenas.', '65 min', '🔎',
    moduleHero('Módulo 14', '🔎', 'N+1: la consulta que se multiplica en silencio', 'Una línea de código que parece inofensiva puede generar 101 queries SQL. Aprende a detectarlo y corregirlo antes de llegar a producción.', '65 minutos', ['N+1', 'LAZY', 'JOIN FETCH', 'EntityGraph']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>¿Qué es el problema N+1?</h2>
    <p>Imagina que quieres listar todas las asociaciones <code>FincaCultivo</code> junto con el nombre de la finca y el cultivo. Con <code>FetchType.LAZY</code>, Spring solo carga <code>FincaCultivo</code>. Pero cuando el DTO accede a <code>finca.getNombre()</code>, Hibernate ejecuta <strong>otra query</strong> para cargar la finca. Y otra para cada cultivo. Resultado: <strong>1 query inicial + N queries extra</strong> = N+1 queries totales.</p>
    <p>Si hay 100 asociaciones, se ejecutan <strong>101 queries</strong>. Esto no se nota con 5 registros, pero con 10.000 tu API tarda minutos en responder.</p>
  </section>
  <div class="n-plus-one-visual" aria-label="Visualización del problema N+1">
    <div class="n-plus-one-column n-plus-one-bad">
      <h3>❌ Sin JOIN FETCH</h3>
      <div class="n-plus-one-queries">
        <div class="n-plus-one-query n-plus-one-first"><code>SELECT * FROM finca_cultivo</code></div>
        <div class="n-plus-one-query"><code>SELECT * FROM fincas WHERE id=1</code></div>
        <div class="n-plus-one-query"><code>SELECT * FROM cultivos WHERE id=1</code></div>
        <div class="n-plus-one-query"><code>SELECT * FROM fincas WHERE id=2</code></div>
        <div class="n-plus-one-query"><code>SELECT * FROM cultivos WHERE id=3</code></div>
        <div class="n-plus-one-query"><code>... 96 queries más</code></div>
      </div>
      <strong class="status-error">101 queries · lento</strong>
    </div>
    <div class="n-plus-one-column n-plus-one-good">
      <h3>✅ Con JOIN FETCH</h3>
      <div class="n-plus-one-queries">
        <div class="n-plus-one-query n-plus-one-first"><code>SELECT fc.*, f.*, c.*<br>FROM finca_cultivo fc<br>JOIN fincas f ON fc.finca_id = f.id<br>JOIN cultivos c ON fc.cultivo_id = c.id</code></div>
      </div>
      <strong class="status-ok">1 query · rápido</strong>
    </div>
  </div>
  <section class="concept-intro">
    <h2>Las 3 soluciones</h2>
    <ul class="numbered-list">
      <li><strong>JOIN FETCH (recomendada):</strong> Le dices a Hibernate que cargue las relaciones en la misma query usando SQL JOIN. Se escribe con <code>@Query</code> en el Repository.</li>
      <li><strong>@EntityGraph:</strong> Declaras qué relaciones cargar sin escribir SQL. Spring genera el JOIN por ti. Más limpio pero menos flexible.</li>
      <li><strong>FetchType.EAGER:</strong> Carga siempre las relaciones automáticamente. <strong>Evítalo</strong>: carga datos que quizás no necesitas y puede causar más N+1 en cascada.</li>
    </ul>
  </section>
  <div class="simulator-slot sim-n-plus-one-container" data-simulator="n-plus-one"></div>
  <section class="concept-intro">
    <h2>Cómo detectar el N+1 en tu proyecto</h2>
    <p>Activa <code>spring.jpa.show-sql=true</code> en <code>application-dev.properties</code> (ya está activado en el proyecto). Cada vez que hagas un request, mira la consola: si ves muchas queries <code>SELECT</code> para un solo endpoint, tienes N+1.</p>
    <p class="diagram-caption">Regla práctica: si un endpoint lista entidades con relaciones y ves más de 3 queries en la consola, hay un N+1 que resolver.</p>
  </section>
  <div data-code-module="m14"></div>
  ${learningBox('Diagnóstico de N+1', ['Activa show-sql en desarrollo y observa las queries de cada endpoint.', 'Si ves SELECT repetidos para fincas o cultivos, necesitas JOIN FETCH.', 'El DTO debe recibir datos ya cargados, nunca disparar lazy loading.', 'LAZY es correcto como default; el problema es no cargar lo que sí necesitas.'])}
  ${moduleFooter('m13', 'm15', 'Módulo 15: Consultas avanzadas')}
</div>`,
    [
      codeBlock('src/main/java/co/sena/adso/fincasapi/entity/FincaCultivo.java', 'java', 'Relaciones LAZY (el default correcto)', `@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "finca_id", nullable = false)
private Finca finca;

@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "cultivo_id", nullable = false)
private Cultivo cultivo;`),
      codeBlock('src/main/java/co/sena/adso/fincasapi/repository/FincaCultivoRepository.java', 'java', 'JOIN FETCH: carga todo en 1 query', `@Repository
public interface FincaCultivoRepository extends JpaRepository<FincaCultivo, Long> {

    @Query("SELECT fc FROM FincaCultivo fc JOIN FETCH fc.finca JOIN FETCH fc.cultivo")
    List<FincaCultivo> findAllWithFincaAndCultivo();
}`),
      codeBlock('src/main/java/co/sena/adso/fincasapi/service/FincaCultivoService.java', 'java', 'El Service usa el método con JOIN FETCH', `@Transactional(readOnly = true)
public List<FincaCultivoResponseDTO> findAll() {
    return fincaCultivoRepository.findAllWithFincaAndCultivo()
        .stream()
        .map(FincaCultivoResponseDTO::fromEntity)
        .toList();
}`)
    ]
  ),

  m15: page(
    'Consultas avanzadas: JPQL, Native y Criteria', 'Módulo 15', 'Domina las 4 formas de consultar en JPA y elige la correcta según el escenario.', '75 min', '🔬',
    moduleHero('Módulo 15', '🔬', 'Consultas avanzadas: más allá de findAll()', 'Spring Data te da métodos gratuitos (findByNombre), pero necesitas JPQL para filtros complejos, Native para SQL puro y Criteria para filtros dinámicos.', '75 minutos', ['JPQL', 'Native Query', 'Criteria API', 'Specification']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>Las 4 formas de consultar en JPA</h2>
    <p>Spring Data JPA te permite elegir el nivel de control según la complejidad de la consulta. No hay una "mejor" — cada una tiene su momento correcto.</p>
  </section>
  <div class="table-responsive"><table class="table">
    <thead><tr><th>Enfoque</th><th>Cuándo usarlo</th><th>Ejemplo</th><th>Limitación</th></tr></thead>
    <tbody>
      <tr><td><strong>Derived Query</strong></td><td>Filtros simples por un campo</td><td><code>findByMunicipio(String)</code></td><td>No soporta OR, ni BETWEEN, ni joins complejos</td></tr>
      <tr><td><strong>@Query JPQL</strong></td><td>Consultas que usan nombres de Entity</td><td><code>@Query("SELECT c FROM Cultivo c WHERE c.tipo = :tipo")</code></td><td>Orientado a objetos, no a tablas SQL</td></tr>
      <tr><td><strong>Native Query</strong></td><td>SQL específico de PostgreSQL</td><td><code>@Query(value = "SELECT * FROM fincas WHERE hectareas > :min", nativeQuery = true)</code></td><td>No portable entre bases de datos</td></tr>
      <tr><td><strong>Criteria API / Specification</strong></td><td>Filtros dinámicos (el usuario elige qué filtrar)</td><td><code>FincaSpecification.withFilters(municipio, propietario, null, null)</code></td><td>Código más verboso</td></tr>
    </tbody>
  </table></div>
  <div class="simulator-slot sim-sql-generator-container" data-simulator="sql-generator"></div>
  <section class="concept-intro">
    <h2>¿Qué es la Criteria API?</h2>
    <p>Cuando el usuario puede filtrar por cualquier combinación de campos (municipio O propietario O hectáreas mínimas), no puedes escribir un <code>@Query</code> por cada combinación. La <strong>Criteria API</strong> construye la query <strong>programáticamente</strong>: solo agrega condiciones cuando el parámetro tiene valor. Spring la empaqueta en <code>Specification&lt;T&gt;</code> para que sea reutilizable.</p>
    <p>El proyecto usa <code>FincaSpecification</code> para el endpoint <code>GET /api/fincas/buscar</code>: si envías <code>?municipio=Pitalito</code> solo filtra por municipio; si envías <code>?municipio=Pitalito&amp;hectareasMin=5</code> combina ambos filtros.</p>
  </section>
  <div data-code-module="m15"></div>
  ${learningBox('Selección de consulta', ['Filtro simple → Derived Query (findByX).', 'Consulta con JOIN → @Query JPQL.', 'Función de PostgreSQL (JSONB, array) → Native Query.', 'Filtros dinámicos del usuario → Criteria API + Specification.'])}
  ${moduleFooter('m14', 'm16', 'Módulo 16: Pooling y resiliencia')}
</div>`,
    [
      codeBlock('src/main/java/co/sena/adso/fincasapi/repository/FincaRepository.java', 'java', 'Las 3 formas en un solo Repository', `public interface FincaRepository extends JpaRepository<Finca, Long>,
                                          JpaSpecificationExecutor<Finca> {

    // 1. Derived Query: Spring genera el SQL automáticamente
    List<Finca> findByMunicipio(String municipio);
    List<Finca> findByNombreContainingIgnoreCase(String nombre);

    // 2. Native Query: SQL puro para PostgreSQL
    @Query(value = "SELECT * FROM fincas WHERE hectareas > :min", nativeQuery = true)
    List<Finca> findFincasWithMinHectareas(@Param("min") Double min);

    // 3. Criteria API: via JpaSpecificationExecutor (ver Specification abajo)
}`),
      codeBlock('src/main/java/co/sena/adso/fincasapi/specification/FincaSpecification.java', 'java', 'Filtros dinámicos con Criteria API', `public class FincaSpecification {
    public static Specification<Finca> withFilters(
            String municipio, String propietario,
            Double hectareasMin, String nombre) {

        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (municipio != null && !municipio.isBlank()) {
                predicates.add(cb.equal(root.get("municipio"), municipio));
            }
            if (propietario != null && !propietario.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("propietario")),
                    "%" + propietario.toLowerCase() + "%"));
            }
            if (hectareasMin != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                    root.get("hectareas"), hectareasMin));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}`),
      codeBlock('PowerShell', 'powershell', 'Filtros dinámicos: combina los que quieras', `# Solo municipio
curl.exe "http://localhost:31026/api/fincas/buscar?municipio=Pitalito"

# Municipio + hectáreas mínimas
curl.exe "http://localhost:31026/api/fincas/buscar?municipio=Pitalito&hectareasMin=5"

# Propietario (búsqueda parcial, case-insensitive)
curl.exe "http://localhost:31026/api/fincas/buscar?propietario=ana"`)
    ]
  ),

  m16: page(
    'Connection Pooling y resiliencia', 'Módulo 16', 'Configura el pool de conexiones para que tu API soporte usuarios concurrentes sin agotar PostgreSQL.', '60 min', '🔌',
    moduleHero('Módulo 16', '🔌', 'Pool de conexiones: el guardián de la base de datos', 'Cada request HTTP abre una conexión a PostgreSQL. Sin un pool, 100 usuarios simultáneos abrirían 100 conexiones y tumbarían la base de datos. HikariCP mantiene un grupo limitado y reutilizable.', '60 minutos', ['HikariCP', 'Pool', 'Resiliencia', 'Conexiones']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>¿Qué es un pool de conexiones?</h2>
    <p>Crear una conexión nueva a PostgreSQL toma ~30ms. Si 100 usuarios hacen un request al mismo tiempo, crear 100 conexiones toma 3 segundos y satura PostgreSQL. Un <strong>pool</strong> (HikariCP) crea las conexiones <strong>una sola vez</strong> al iniciar la aplicación y las <strong>reutiliza</strong>. Cuando un request termina, la conexión vuelve al pool en lugar de cerrarse.</p>
  </section>
  <section class="pool-parameters" aria-label="Parámetros del pool">
    <div class="pool-param-card">
      <code>maximum-pool-size</code>
      <span>Conexiones máximas simultáneas</span>
      <small>Dev: 5 · Prod: 20</small>
    </div>
    <div class="pool-param-card">
      <code>minimum-idle</code>
      <span>Conexiones que siempre permanecen abiertas</span>
      <small>Dev: 2 · Prod: 5</small>
    </div>
    <div class="pool-param-card">
      <code>idle-timeout</code>
      <span>Milisegundos antes de cerrar una conexión inactiva</span>
      <small>300000ms = 5 minutos</small>
    </div>
  </section>
  <section class="concept-intro">
    <h2>¿Cuántas conexiones necesita tu pool?</h2>
    <p>La fórmula clásica de PostgreSQL es: <code>conexiones = (CPU_cores * 2) + disco_spindle</code>. Para un servidor con 4 cores SSD: ~9 conexiones por instancia de la API. Si tienes 3 instancias de la API detrás de un load balancer, cada una necesita un pool más pequeño.</p>
    <p class="diagram-caption">Regla práctica: no pongas maximum-pool-size mayor a 20. Si necesitas más, escala horizontalmente (más instancias) en lugar de más conexiones por instancia.</p>
  </section>
  <div class="simulator-slot sim-pool-monitor-container" data-simulator="pool-monitor"></div>
  <section class="pool-dev-prod">
    <div class="pool-profile pool-profile-dev">
      <h3>🛠️ Desarrollo</h3>
      <p>Pool pequeño (5) para no agotar PostgreSQL local. Logging DEBUG para ver cada SQL.</p>
      <code>maximum-pool-size=5</code>
      <code>show-sql=true</code>
    </div>
    <div class="pool-profile pool-profile-prod">
      <h3>🚀 Producción</h3>
      <p>Pool más grande (20). Logging WARN para no inundar los logs. Flyway activo para migraciones.</p>
      <code>maximum-pool-size=20</code>
      <code>show-sql=false</code>
    </div>
  </section>
  <div data-code-module="m16"></div>
  ${learningBox('Resiliencia del pool', ['El pool evita agotar PostgreSQL limitando conexiones concurrentes.', 'Si el pool se agota, el request espera pool_timeout milisegundos y luego falla con timeout.', 'En desarrollo usa pool pequeño para detectar problemas temprano.', 'En producción usa pool de 10-20 y escala con más instancias, no con más conexiones.'])}
  ${moduleFooter('m15', 'ia-development', 'Cierre: IA responsable')}
</div>`,
    [
      codeBlock('src/main/resources/application-dev.properties', 'properties', 'Pool de desarrollo — 5 conexiones máximo', `spring.datasource.hikari.maximum-pool-size=5
spring.datasource.hikari.minimum-idle=2
spring.datasource.hikari.idle-timeout=300000
spring.datasource.hikari.pool-name=FincasAPIDevPool`),
      codeBlock('src/main/resources/application-prod.properties', 'properties', 'Pool de producción — 20 conexiones máximo', `spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.idle-timeout=300000
spring.datasource.hikari.pool-name=FincasAPIProdPool`)
    ]
  )
});

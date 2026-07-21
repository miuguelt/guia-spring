/* SSOT continuation: repository, service and the guided CRUD laboratory. */

Object.assign(window.MODULES, {
  m7: page(
    'Repository y Service: datos contra decisiones', 'Módulo 7', 'Aprende a distinguir una consulta de una regla de negocio y a encerrar operaciones en una transacción.', '80 min', '⚙️',
    moduleHero('Módulo 7', '⚙️', 'Repository y Service: buscar no es decidir', 'Repository sabe cómo preguntar a la base de datos. Service sabe si la operación tiene sentido para el negocio.', '80 minutos', ['Spring Data', 'Service', 'Transacciones']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>¿Por qué no llamamos al Repository directo desde el Controller?</h2>
    <p>Si el <em>Controller</em> guarda datos directamente usando el <em>Repository</em>, terminamos mezclando respuestas HTTP con reglas del negocio. El <strong>Service</strong> es el intermediario inteligente. Si necesitas verificar que un área no supere el límite antes de guardar, esa regla va en el Service. Así, si mañana el proyecto cambia y ya no usas una API web sino una aplicación de consola, tus reglas de negocio en el Service siguen intactas.</p>
    <h2>¿Qué hace <code>@Transactional</code>?</h2>
    <p>Es el modo "todo o nada". Imagina que creas una Finca y le asignas 3 cultivos. Si ocurre un error guardando el tercer cultivo, no quieres que los datos queden a medias en la base de datos. <code>@Transactional</code> asegura que <strong>todas</strong> las operaciones del método se guarden en bloque (<em>Commit</em>), y si hay una excepción, <strong>deshace todo</strong> lo que había hecho (<em>Rollback</em>).</p>
  </section>
  <section class="responsibility-split"><article><span class="responsibility-icon">🔍</span><h2>Repository</h2><p>Solo interactúa con la Base de Datos (JPA/Hibernate). No sabe qué es JSON ni qué es HTTP.</p></article><article><span class="responsibility-icon">🧠</span><h2>Service</h2><p>Tiene las reglas del negocio. Busca, calcula, coordina y decide si se lanza un error.</p></article></section>
  <div class="simulator-slot sim-transaction-container" data-simulator="transaction"></div>
  <div class="simulator-slot sim-responsibility-container" data-simulator="responsibility"></div>
  <section class="transaction-visual" aria-label="Transacción con commit y rollback"><div class="tx-path"><span>leer</span><b>→</b><span>validar</span><b>→</b><span>guardar</span><b>→</b><span class="tx-commit">COMMIT</span></div><p>Si la regla falla antes del commit, <code>@Transactional</code> revierte los cambios de la operación.</p></section>
  <div data-code-module="m7"></div>
  ${learningBox('Reto de análisis', ['Busca el if que impide sembrar más hectáreas que las disponibles.', 'Identifica qué línea convierte la entidad a DTO.', 'Explica qué diferencia hay entre readOnly=true y una transacción de escritura.'])}
  ${moduleFooter('m6', 'm8', 'Módulo 8: construir el CRUD')}
</div>`,
    [
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/repository/FincaRepository.java', 'java', 'Repository generado por Spring Data', `public interface FincaRepository extends JpaRepository<Finca, Long>,
                                         JpaSpecificationExecutor<Finca> {
    List<Finca> findByMunicipio(String municipio);
    List<Finca> findByNombreContainingIgnoreCase(String nombre);

    @Query(value = "SELECT * FROM fincas WHERE hectareas > :min", nativeQuery = true)
    List<Finca> findFincasWithMinHectareas(@Param("min") Double min);
}`),
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/service/FincaService.java', 'java', 'Fragmento de Service con transacciones', `/**
 * La capa Service (Servicio) contiene la Lógica de Negocio.
 */
@Service
public class FincaService {
    private final FincaRepository fincaRepository;

    public FincaService(FincaRepository fincaRepository) {
        this.fincaRepository = fincaRepository;
    }

    /**
     * @Transactional(readOnly = true) le dice a la base de datos que esta operación
     * es SOLO de lectura.
     */
    @Transactional(readOnly = true)
    public FincaResponseDTO findById(Long id) {
        Finca finca = fincaRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Finca", id));
        return FincaResponseDTO.fromEntity(finca);
    }

    /**
     * @Transactional (sin readOnly) envuelve el método en una transacción de base de datos.
     */
    @Transactional
    public FincaResponseDTO create(FincaRequestDTO dto) {
        Finca finca = new Finca(dto.nombre(), dto.propietario(), dto.vereda(), dto.municipio(), dto.hectareas());
        return FincaResponseDTO.fromEntity(fincaRepository.save(finca));
    }
}`),
    ]
  ),

  m8: page(
    'Laboratorio: construir todas las rutas CRUD', 'Módulo 8', 'Sigue este orden para crear tu propia entidad y obtener cinco rutas verificables sin copiar piezas desconectadas.', '100 min', '🛠️',
    moduleHero('Módulo 8', '🛠️', 'CRUD completo: de campos a rutas', 'El proyecto de Fincas es tu ejemplo guía. Cambia Finca por una entidad de tu proyecto ADSO y repite el mismo ciclo.', '100 minutos', ['CRUD', 'Endpoints', 'Práctica']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>¿Por qué empezamos construyendo un CRUD?</h2>
    <p>Crear (Create), Leer (Read), Actualizar (Update) y Eliminar (Delete) son las 4 operaciones fundamentales de cualquier sistema de información. Al construir un CRUD paso a paso, pones en práctica todos los conceptos aislados que vimos (Entity, Repository, Service, Controller, DTO y Excepciones). Es el mejor laboratorio para entender cómo fluye la información desde el JSON HTTP hasta que se guarda en el disco duro de PostgreSQL.</p>
  </section>
  <section class="crud-contract"><h2>Contrato que vas a construir</h2><div class="crud-route-grid"><div><b>GET</b><code>/api/fincas</code><span>200 · lista</span></div><div><b>GET</b><code>/api/fincas/{id}</code><span>200 / 404</span></div><div><b>POST</b><code>/api/fincas</code><span>201 · creado</span></div><div><b>PUT</b><code>/api/fincas/{id}</code><span>200 · actualizado</span></div><div><b>DELETE</b><code>/api/fincas/{id}</code><span>204 · eliminado</span></div></div></section>
  <div class="simulator-slot sim-crud-container" data-simulator="crud"></div>
  <div class="simulator-slot sim-crud-builder-container" data-simulator="crud-builder"></div>
  <ol class="construction-steps">
    <li><span class="step-number">1</span><div><h3>Define el problema y los campos</h3><p>Ejemplo: <code>Producto(nombre:String, precio:Double, stock:Integer)</code>. Decide qué es obligatorio y qué regla de negocio existe.</p><p class="verification">Verifica: puedes escribir un JSON válido y uno inválido antes de crear clases.</p></div></li>
    <li><span class="step-number">2</span><div><h3>Crea Entity + migración (Tu "Modelo")</h3><p>Mapea la clase a una tabla y crea la migración SQL. El id lo genera la base de datos.</p><p class="verification">Verifica: arranca la app y confirma que Flyway/DDL encuentra la tabla.</p></div></li>
    <li><span class="step-number">3</span><div><h3>Crea RequestDTO y ResponseDTO</h3><p>El Request recibe datos con <code>@Valid</code>; el Response expone solo el contrato público.</p><p class="verification">Verifica: un campo vacío debe producir 400, no un 500.</p></div></li>
    <li><span class="step-number">4</span><div><h3>Crea Repository (Tu "Consultor SQL" o DAO)</h3><p>Extiende <code>JpaRepository&lt;TuEntidad, Long&gt;</code>. Agrega consultas solo cuando el caso las necesite.</p><p class="verification">Verifica: prueba <code>findAll()</code> y <code>findById()</code> con datos semilla.</p></div></li>
    <li><span class="step-number">5</span><div><h3>Crea Service (Tu "Cerebro" o Reglas)</h3><p>Implementa listar, buscar por id, crear, actualizar y eliminar. Aquí vive el 404 y la regla de negocio.</p><p class="verification">Verifica: un id inexistente lanza <code>ResourceNotFoundException</code>.</p></div></li>
    <li><span class="step-number">6</span><div><h3>Crea Controller (Tus "Rutas" tipo Flask)</h3><p>Usa <code>@RequestMapping</code>, <code>@GetMapping</code>, <code>@PostMapping</code>, <code>@PutMapping</code> y <code>@DeleteMapping</code>.</p><p class="verification">Verifica: prueba las cinco rutas en Swagger o <code>requests.http</code>.</p></div></li>
    <li><span class="step-number">7</span><div><h3>Automatiza la repetición</h3><p>Cuando entiendas el patrón, usa el generador para producir archivos base y luego revisa cada línea.</p><p class="verification">Comando: <code>.\generar-crud.ps1 -EntityName Producto -Fields "nombre:String,precio:Double,stock:Integer"</code></p></div></li>
    <li><span class="step-number">8</span><div><h3>Prueba, documenta y entrega</h3><p>Agrega tests, actualiza <code>modules-content.js</code>, ejecuta el proyecto desde cero y registra decisiones.</p><p class="verification">Verifica: otra persona puede clonar, ejecutar y probar tu CRUD.</p></div></li>
  </ol>
  <div data-code-module="m8"></div>
  ${learningBox('Producto final del laboratorio', ['Una entidad nueva con sus cinco rutas.', 'Un caso 400, uno 404 y una regla 422 verificable.', 'Un test del Service y un test del Controller.', 'Una explicación oral del viaje de POST desde JSON hasta PostgreSQL.'])}
  ${moduleFooter('m7', 'm9', 'Módulo 9: errores HTTP')}
</div>`,
    [
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/controller/FincaController.java', 'java', 'Fragmento: cinco rutas del CRUD', `/**
 * Los Controllers (Controladores) son la puerta de entrada a nuestra API.
 */
@RestController
@RequestMapping("/api/fincas")
public class FincaController {
    private final FincaService fincaService;

    public FincaController(FincaService fincaService) {
        this.fincaService = fincaService;
    }

    @GetMapping
    public List<FincaResponseDTO> listar() { return fincaService.findAll(); }

    @GetMapping("/{id}")
    public FincaResponseDTO obtener(@PathVariable Long id) { return fincaService.findById(id); }

    /**
     * @PostMapping responde a peticiones HTTP POST, se usa para "Crear".
     */
    @PostMapping
    public ResponseEntity<FincaResponseDTO> crear(@Valid @RequestBody FincaRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fincaService.create(dto));
    }

    @PutMapping("/{id}")
    public FincaResponseDTO actualizar(@PathVariable Long id, @Valid @RequestBody FincaRequestDTO dto) {
        return fincaService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) { fincaService.delete(id); }
}`),
      codeBlock('generar-crud.ps1', 'powershell', 'Generador para repetir el patrón', `.\generar-crud.ps1 -EntityName Producto -Fields "nombre:String,precio:Double,stock:Integer"

# Vista previa antes de escribir archivos
.\generar-crud.ps1 -EntityName Categoria -Fields "nombre:String" -DryRun`)
    ]
  )
});

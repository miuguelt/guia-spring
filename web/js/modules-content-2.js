/* SSOT continuation: architecture and dependency injection. */

Object.assign(window.MODULES, {
  m3: page(
    'Arquitectura por capas y ciclo de una petición', 'Módulo 3', 'Separa responsabilidades para que cada cambio tenga un lugar claro.', '70 min', '🏗️',
    moduleHero('Módulo 3', '🏗️', 'Arquitectura por capas: cada pieza sabe qué hacer', 'El patrón mental es Controller → Service → Repository → Entity. La respuesta vuelve en sentido contrario.', '70 minutos', ['MVC', 'Capas', 'Flujo']) + `
<div class="content-container">
  <section class="layer-diagram" aria-label="Arquitectura de la API por capas">
    <div class="layer-row layer-client"><span>Cliente</span><small>curl, Swagger o frontend</small></div>
    <div class="layer-connector">↓ HTTP + JSON</div>
    <div class="layer-row layer-controller"><span>Controller</span><small>recibe, valida entrada, responde</small></div>
    <div class="layer-connector">↓ DTO</div>
    <div class="layer-row layer-service"><span>Service</span><small>reglas, transacciones, decisiones</small></div>
    <div class="layer-connector">↓ Entity / consulta</div>
    <div class="layer-row layer-repository"><span>Repository</span><small>traduce la intención a JPA/SQL</small></div>
    <div class="layer-connector">↓ registros</div>
    <div class="layer-row layer-database"><span>PostgreSQL</span><small>persistencia duradera</small></div>
  </section>
  <p class="diagram-caption">Regla de oro: el Controller no decide negocio y el Repository no conoce HTTP.</p>
  
  <section class="analogy-table" style="margin-top: 2rem;"><h2>💡 Analogías con lo que ya sabes</h2>
  <div class="table-responsive"><table class="table">
  <thead><tr><th>Capa Spring Boot</th><th>Equivalente en Flask</th><th>Equivalente en Java Swing</th><th>¿Qué hace?</th></tr></thead>
  <tbody>
  <tr><td><strong>Controller</strong><br><small>@RestController</small></td><td>Rutas (<code>@app.route</code>)</td><td>Controladores / ActionListeners</td><td>Recibe la petición web y decide a quién llamar.</td></tr>
  <tr><td><strong>Service</strong><br><small>@Service</small></td><td>Lógica dentro de la ruta</td><td>Métodos de cálculo / Reglas</td><td>El "cerebro". Tiene los <code>if</code>, cálculos y validaciones de negocio.</td></tr>
  <tr><td><strong>Repository</strong><br><small>JpaRepository</small></td><td>Queries SQL a mano</td><td>Clases DAO / Consultas JDBC</td><td>Habla exclusivamente con la Base de Datos.</td></tr>
  <tr><td><strong>Entity / Model</strong><br><small>@Entity</small></td><td>Clases del Modelo</td><td>Clases POJO tradicionales</td><td>Mapea cómo es una fila en la tabla de la BD.</td></tr>
  <tr><td><strong>Vistas</strong></td><td>Jinja (HTML)</td><td>JFrames / JPanels</td><td><em>No existen aquí.</em> Retornamos JSON puro.</td></tr>
  </tbody></table></div></section>

  <div class="simulator-slot sim-lifecycle-container" data-simulator="lifecycle" style="margin-top: 2rem;"></div>
  <div class="simulator-slot sim-layer-decision-container" data-simulator="layer-decision"></div>
  <section class="analogy-table"><h2>Cómo reconocer una responsabilidad en el código</h2><div class="table-responsive"><table class="table"><thead><tr><th>Si ves...</th><th>Probablemente pertenece a...</th><th>Porque...</th></tr></thead><tbody><tr><td><code>@GetMapping</code>, <code>@RequestBody</code></td><td>Controller</td><td>Habla HTTP.</td></tr><tr><td><code>if</code> de capacidad, duplicados o reglas</td><td>Service</td><td>Decide si el negocio permite la operación.</td></tr><tr><td><code>findByMunicipio</code>, <code>@Query</code></td><td>Repository</td><td>Define cómo buscar datos.</td></tr><tr><td><code>@Entity</code>, <code>@Column</code></td><td>Entity</td><td>Mapea el modelo persistente.</td></tr></tbody></table></div></section>
  <div data-code-module="m3"></div>
  ${learningBox('Práctica de lectura', ['Toma POST /api/fincas y señala qué línea recibe el JSON.', 'Sigue el objeto desde FincaRequestDTO hasta FincaResponseDTO.', 'Pon un breakpoint en Controller y otro en Service; observa el orden.'])}
  ${moduleFooter('m2', 'm4', 'Módulo 4: IoC y DI')}
</div>`,
    [
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/controller/FincaController.java', 'java', 'Fragmento de capa HTTP', `package co.sena.adso.fincasapi.controller;

import co.sena.adso.fincasapi.dto.*;
import co.sena.adso.fincasapi.service.FincaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/**
 * Los Controllers (Controladores) son la puerta de entrada a nuestra API.
 * @RestController: Convierte automáticamente las respuestas a formato JSON.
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
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/repository/FincaRepository.java', 'java', 'Contrato de persistencia', `@Repository
public interface FincaRepository extends JpaRepository<Finca, Long>,
                                          JpaSpecificationExecutor<Finca> {
    List<Finca> findByMunicipio(String municipio);
    List<Finca> findByNombreContainingIgnoreCase(String nombre);
}`)
    ]
  ),

  m4: page(
    'Inversión de control e inyección de dependencias', 'Módulo 4', 'Comprende quién crea los objetos, cuándo los conecta y por qué el constructor facilita probarlos.', '60 min', '💉',
    moduleHero('Módulo 4', '💉', 'IoC y DI: Spring arma el equipo', 'Tú declaras qué necesita una clase; el contenedor de Spring crea los Beans y entrega sus dependencias.', '60 minutos', ['IoC', 'DI', 'Beans']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>¿Por qué ya no usamos <code>new</code>?</h2>
    <p>Normalmente, si un <em>Service</em> necesita un <em>Repository</em>, harías: <code>FincaRepository repo = new FincaRepository()</code>. Pero esto "amarra" fuertemente las clases (alto acoplamiento). Si luego el repositorio requiere configuraciones complejas, tendrías que cambiar el código del Service. <strong>Inversión de Control (IoC)</strong> significa que tú ya no creas los objetos manualmente; Spring asume el rol de "Jefe de Ensamblaje" (el Contenedor de Beans).</p>
    <h2>¿Qué es la Inyección de Dependencias (DI)?</h2>
    <p>Es el método de entrega de Spring. En lugar de crear el objeto, tú simplemente dices "necesito esto" en el constructor de tu clase. Spring crea el <code>FincaRepository</code> una sola vez al arrancar, y te lo "inyecta" (te lo entrega) listo para usar. Esto hace que tu código sea modular, limpio y muy fácil de probar (porque en un Test puedes inyectarle un repositorio falso o <em>mock</em>).</p>
  </section>
  <div class="bean-lifecycle" aria-label="Ciclo de vida simplificado de un Bean"><div><b>1. Descubrir</b><span>@Component / @Service</span></div><i>→</i><div><b>2. Crear</b><span>constructor</span></div><i>→</i><div><b>3. Inyectar</b><span>Repository disponible</span></div><i>→</i><div><b>4. Usar</b><span>peticiones HTTP</span></div><i>→</i><div><b>5. Destruir</b><span>apagar contexto</span></div></div>
  <div class="simulator-slot sim-ioc-container" data-simulator="ioc"></div>
  <div class="simulator-slot sim-bean-lifecycle-container" data-simulator="bean-lifecycle"></div>
  <section class="comparison-grid"><article><h3>Constructor</h3><p>La dependencia es obligatoria, el campo puede ser <code>final</code> y el test puede usar un mock.</p></article><article><h3>Field injection</h3><p>Oculta la dependencia, dificulta instanciar la clase y vuelve el test más frágil.</p></article></section>
  <div data-code-module="m4"></div>
  ${learningBox('Prueba mental', ['¿Qué Bean necesita FincaService para funcionar?', '¿Qué pasaría si FincaRepository no existe en el contexto?', '¿Puedes construir FincaService en un test sin levantar PostgreSQL?'])}
  ${moduleFooter('m3', 'm5', 'Módulo 5: JPA y PostgreSQL')}
</div>`,
    [
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/service/FincaService.java', 'java', 'Constructor injection', `/**
 * La capa Service (Servicio) contiene la Lógica de Negocio.
 */
@Service
public class FincaService {
    // Dependencia del repositorio
    private final FincaRepository fincaRepository;

    public FincaService(FincaRepository fincaRepository) {
        this.fincaRepository = fincaRepository;
    }
}`),
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/FincasApiApplication.java', 'java', 'El contexto inicia aquí', `@SpringBootApplication
public class FincasApiApplication {
    public static void main(String[] args) {
        SpringApplication.run(FincasApiApplication.class, args);
    }
}`)
    ]
  )
});

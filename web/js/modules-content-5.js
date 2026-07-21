/* SSOT continuation: error handling, associations and security. */

Object.assign(window.MODULES, {
  m9: page(
    'Errores HTTP y manejo global', 'Módulo 9', 'Convierte excepciones técnicas en respuestas que una persona cliente pueda entender y corregir.', '65 min', '🛡️',
    moduleHero('Módulo 9', '🛡️', 'Errores: fallar también tiene un contrato', 'Un buen backend no oculta el error: informa status, causa y siguiente acción sin filtrar detalles peligrosos.', '65 minutos', ['HTTP', 'ExceptionHandler', 'Diagnóstico']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>¿Por qué lanzamos Excepciones en el Service?</h2>
    <p>En lugar de devolver <code>null</code> o textos de error cuando algo falla (ej. buscar una finca que no existe), es mejor <strong>lanzar una Excepción</strong>. Esto detiene la ejecución inmediatamente y evita que el error cause daños silenciosos en otras partes. Así, el Service se mantiene limpio y enfocado en el flujo correcto.</p>
    <h2>¿Por qué usamos un <code>@RestControllerAdvice</code>?</h2>
    <p>Si no usáramos esta clase, tendríamos que envolver TODOS los métodos de los Controllers en bloques <code>try-catch</code>, repitiendo el mismo código. El <strong>GlobalExceptionHandler</strong> funciona como un "paracaídas" global: atrapa automáticamente cualquier excepción lanzada por la aplicación, la traduce a un bonito objeto JSON estandarizado y le pone el código HTTP correcto (404, 400, 500) antes de enviarla al cliente.</p>
  </section>
  <div class="error-map"><article><strong>400</strong><h3>Entrada inválida</h3><p>Corrige JSON o campos anotados.</p></article><article><strong>404</strong><h3>No encontrado</h3><p>Revisa el id o la ruta.</p></article><article><strong>422</strong><h3>Regla de negocio</h3><p>Los datos tienen forma válida, pero la operación no es permitida.</p></article><article><strong>500</strong><h3>Error inesperado</h3><p>Revisa logs; no muestres stack trace al cliente.</p></article></div>
  <div class="simulator-slot sim-error-container" data-simulator="errors"></div>
  <div class="simulator-slot sim-exception-pipeline-container" data-simulator="exception-pipeline"></div>
  <section class="exception-flow"><div><span>Exception</span><small>nace en Service</small></div><b>→</b><div><span>@RestControllerAdvice</span><small>centraliza</small></div><b>→</b><div><span>JSON de error</span><small>status + detalles</small></div></section>
  <div data-code-module="m9"></div>
  ${learningBox('Diagnóstico paso a paso', ['Lee el status antes de leer el mensaje.', 'Ubica la primera clase de tu código en el stack trace.', 'Decide si es un error de entrada, existencia, negocio o infraestructura.'])}
  ${moduleFooter('m8', 'm10', 'Módulo 10: relaciones y seguridad')}
</div>`,
    [
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/exception/ResourceNotFoundException.java', 'java', 'Excepción de recurso', `public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String recurso, Long id) {
        super(recurso + " con el ID " + id + " no fue encontrado en la base de datos.");
    }
}`),
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/exception/GlobalExceptionHandler.java', 'java', 'Traducir excepciones a HTTP', `@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
            "status", 404,
            "error", "Not Found",
            "message", ex.getMessage()
        ));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationErrors(MethodArgumentNotValidException ex) {
        List<Map<String, String>> errores = ex.getBindingResult().getFieldErrors().stream()
            .map(err -> Map.of("campo", err.getField(), "mensaje", err.getDefaultMessage()))
            .toList();
        return ResponseEntity.badRequest().body(Map.of("status", 400, "detalles", errores));
    }
}`)
    ]
  ),

  m10: page(
    'Relaciones JPA y seguridad', 'Módulo 10', 'Modela relaciones sin perder el control del JSON y entiende cómo un filtro decide si una petición puede pasar.', '80 min', '🔗',
    moduleHero('Módulo 10', '🔗', 'Relaciones: conectar entidades con intención', 'Una relación N:M se vuelve una tabla intermedia cuando la asociación tiene datos propios, como área sembrada o fecha.', '80 minutos', ['N:M', 'JWT', 'Seguridad']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>¿Por qué crear la clase FincaCultivo?</h2>
    <p>Si una Finca tiene muchos Cultivos y un Cultivo está en muchas Fincas (N:M), podríamos pensar en usar simples listas de objetos. Pero, ¿dónde guardas "cuántas hectáreas de Maíz se sembraron en la Finca A"? Ese dato no es de la Finca ni del Cultivo, es de la <strong>relación</strong>. Por eso creamos una <em>Entidad Asociativa</em> (<code>FincaCultivo</code>) que une a ambos y guarda los datos de ese cruce.</p>
    <h2>El peligro del JSON Infinito</h2>
    <p>Si devuelves la Entity <code>Finca</code> directamente al Controller, el convertidor JSON verá que Finca tiene una lista de Cultivos. Entrará al Cultivo y verá que pertenece a la Finca. Volverá a la Finca... ¡y causará un ciclo infinito (StackOverflow)! Por eso <strong>nunca devolvemos Entities con relaciones</strong> en el Controller; siempre usamos un DTO plano que rompe el ciclo.</p>
    <h2>Seguridad, Autenticación y CORS</h2>
    <p>Para proteger nuestra API necesitamos dos cosas: verificar <strong>quién</strong> entra (Autenticación con <code>AuthController</code> y <code>PasswordEncoder</code>) y permitir que aplicaciones frontend de otros puertos (como React en <code>localhost:5173</code>) puedan consumir la API. Esto último se hace configurando <strong>CORS (Cross-Origin Resource Sharing)</strong>. El token JWT que generamos al hacer Login será la llave maestra para las demás rutas protegidas.</p>
  </section>
  <section class="relation-visual" aria-label="Relación muchos a muchos entre fincas y cultivos"><div><b>Finca</b><small>1</small></div><i>↘</i><div class="relation-join"><b>FincaCultivo</b><small>fincaId · cultivoId · area · fecha</small></div><i>↙</i><div><b>Cultivo</b><small>1</small></div></section>
  <p class="diagram-caption">La entidad asociativa permite que una finca tenga muchos cultivos y un cultivo aparezca en muchas fincas.</p>
  <div class="simulator-slot sim-security-container" data-simulator="security"></div>
  <div class="simulator-slot sim-relation-builder-container" data-simulator="relation-builder"></div>
  <section class="security-sequence"><span>Request</span><b>→</b><span>JwtAuthenticationFilter</span><b>→</b><span>SecurityFilterChain</span><b>→</b><span>Controller</span></section>
  <div data-code-module="m10"></div>
  ${learningBox('Decisión de diseño', ['Si la relación tiene atributos propios, crea entidad asociativa.', 'Evita serializar Entity directamente para no caer en ciclos JSON.', 'En desarrollo local se puede desactivar la exigencia de token con app.security.enabled=false; en producción debe ser true.'])}
  ${moduleFooter('m9', 'm11', 'Módulo 11: pruebas y ciclo de vida')}
</div>`,
    [
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/entity/FincaCultivo.java', 'java', 'Entidad asociativa N:M', `@Entity
@Table(name = "finca_cultivo")
public class FincaCultivo {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "finca_id", nullable = false)
    private Finca finca;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cultivo_id", nullable = false)
    private Cultivo cultivo;

    @Column(name = "area_sembrada_ha", nullable = false)
    private Double areaSembradaHa;
}`),
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/controller/FincaCultivoController.java', 'java', 'Rutas de la relación', `@RestController
@RequestMapping("/api/finca-cultivos")
public class FincaCultivoController {
    @GetMapping("/finca/{fincaId}")
    public List<FincaCultivoResponseDTO> listarPorFinca(@PathVariable Long fincaId) {
        return fcService.findByFincaId(fincaId);
    }

    @PostMapping
    public ResponseEntity<FincaCultivoResponseDTO> crear(@Valid @RequestBody FincaCultivoRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(fcService.create(dto));
    }
}`),
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/config/SecurityConfig.java', 'java', 'Puerta de entrada de seguridad', `@Configuration
@EnableWebSecurity
public class SecurityConfig {
    private final JwtAuthenticationFilter jwtAuthFilter;

    @Value("\${app.security.enabled:true}")
    private boolean securityEnabled;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        if (securityEnabled) {
            http.authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**", "/api/hello").permitAll()
                .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**", "/actuator/health").permitAll()
                .anyRequest().authenticated());
        } else {
            http.authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        }
        return http.build();
    }
}`),
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/controller/AuthController.java', 'java', 'Autenticación (Login)', `@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UsuarioService usuarioService;
    private final JwtService jwtService;

    public AuthController(UsuarioService usuarioService, JwtService jwtService) {
        this.usuarioService = usuarioService;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(@Valid @RequestBody AuthRequestDTO request) {
        if (usuarioService.validarCredenciales(request.email(), request.password())) {
            String jwtToken = jwtService.generateToken(request.email());
            return ResponseEntity.ok(new AuthResponseDTO(jwtToken, "Autenticación exitosa"));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }
}`),
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/config/CorsConfig.java', 'java', 'Apertura al Frontend (CORS)', `@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:5173", "http://localhost:3000")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}`)
    ]
  )
});

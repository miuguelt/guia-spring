/* SSOT continuation: testing, software lifecycle, IDE workflow and AI. */

const workflowStep = (number, title, shortcut, command, verify) => `<article class="workflow-step"><span class="step-number">${number}</span><div><h3>${title}</h3><p><strong>Atajo:</strong> <code>${shortcut}</code></p><p><strong>Terminal:</strong> <code>${command}</code></p><p class="verification"><strong>Verifica:</strong> ${verify}</p></div></article>`;

Object.assign(window.MODULES, {
  m11: page(
    'Pruebas y ciclo de vida del software', 'Módulo 11', 'Cierra el ciclo: planear, construir, probar, desplegar, observar y mejorar.', '80 min', '🧪',
    moduleHero('Módulo 11', '🧪', 'El código es parte de un ciclo, no el final', 'Una funcionalidad nace de una necesidad, se diseña, se construye, se verifica, se entrega y se mantiene con feedback.', '80 minutos', ['JUnit', 'MockMvc', 'SDLC']) + `
<div class="content-container">
  <section class="sdlc-map" aria-label="Ciclo de vida de software"><div class="sdlc-active"><b>1. Descubrir</b><span>problema y usuarios</span></div><i>→</i><div><b>2. Diseñar</b><span>modelo y contrato</span></div><i>→</i><div><b>3. Construir</b><span>capas y código</span></div><i>→</i><div><b>4. Verificar</b><span>tests y escenarios</span></div><i>→</i><div><b>5. Entregar</b><span>deploy y documentación</span></div><i>→</i><div><b>6. Aprender</b><span>métricas y feedback</span></div></section>
  <div class="simulator-slot sim-sdlc-container" data-simulator="sdlc"></div>
  <div class="simulator-slot sim-test-pyramid-container" data-simulator="test-pyramid"></div>
  <section class="concept-intro">
    <h2>¿Por qué automatizar las pruebas?</h2>
    <p>Puedes probar tu API a mano en Postman, pero ¿qué pasa cuando tienes 50 rutas y modificas una regla base? Probar todo a mano tomaría horas. Las pruebas automatizadas (Tests) son código que prueba tu código. En milisegundos verifican que lo que funcionaba ayer sigue funcionando hoy, dándote seguridad para modificar el proyecto sin miedo a romperlo (evitando <em>regresiones</em>).</p>
    <h2>La Pirámide de Pruebas</h2>
    <p>No probamos todo de la misma forma. Las pruebas <strong>Unitarias</strong> (ej. con <code>Mockito</code>) son súper rápidas porque prueban la lógica del <em>Service</em> desconectando la Base de Datos (simulando sus respuestas). Las pruebas <strong>Web</strong> (con <code>MockMvc</code>) verifican que el <em>Controller</em> reciba y entregue bien el JSON HTTP. Las de <strong>Integración</strong> son más lentas pero 100% reales: levantan todo Spring y la Base de Datos para asegurar que todas las piezas encajan de verdad.</p>
    <h2>🤖 Tu Copiloto en Pruebas</h2>
    <p>En el mercado laboral actual, <strong>nadie escribe pruebas repetitivas desde cero letra por letra</strong>. La industria en Colombia espera que uses IA para generar la base de tus tests (MockMvc o Mockito). Tu trabajo de ingeniería es <em>diseñar los casos límite</em> y validar que la IA entienda las reglas de negocio. Un prompt típico: <code>"Genera un test MockMvc para un POST /api/fincas que devuelva 400 si el área es negativa."</code></p>
  </section>
  <section class="testing-pyramid"><div class="test-level test-unit"><b>Unitarias</b><span>Service aislado con Mockito</span></div><div class="test-level test-web"><b>Web</b><span>Controller + MockMvc</span></div><div class="test-level test-integration"><b>Integración</b><span>Contexto + base de datos</span></div></section>
  <div data-code-module="m11"></div>
  ${learningBox('Definition of Done de tu CRUD', ['Compila con <code>.\\mvnw test</code>.', 'Tiene happy path y errores 400/404/422.', 'La documentación indica cómo ejecutar y qué rutas probar.', 'Otra persona entiende qué cambia si modifica una regla.'])}
  ${moduleFooter('m10', 'm12', 'Módulo 12: Integración con Frontend')}
</div>`,
    [
      codeBlock('recursos/codigo-ejemplo/src/test/java/co/sena/adso/fincasapi/service/FincaServiceTest.java', 'java', 'Test unitario del Service', `@ExtendWith(MockitoExtension.class)
class FincaServiceTest {
    @Mock
    private FincaRepository fincaRepository;

    @InjectMocks
    private FincaService fincaService;

    @Test
    void findById_shouldThrowException_whenNotFound() {
        when(fincaRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> fincaService.findById(99L))
            .isInstanceOf(ResourceNotFoundException.class)
            .hasMessageContaining("99");
    }
}`),
      codeBlock('recursos/codigo-ejemplo/src/test/java/co/sena/adso/fincasapi/controller/FincaControllerTest.java', 'java', 'Test HTTP del Controller', `mockMvc.perform(post("/api/fincas")
        .contentType(MediaType.APPLICATION_JSON)
        .content(objectMapper.writeValueAsString(request)))
    .andExpect(status().isCreated())
    .andExpect(jsonPath("$.id").value(2));`)
    ]
  ),

  m12: page(
    'Pase a React (Consumir la API)', 'Módulo 12', 'Aprende cómo un Frontend moderno como React, Vue o Angular consume la API que acabas de construir, enviando credenciales y lidiando con paginación.', '45 min', '⚛️',
    moduleHero('Módulo 12', '⚛️', 'Spring no vive aislado: conectando con React', 'De nada sirve una API si nadie la consume. Aquí aprenderás el flujo real de Auth y peticiones Fetch.', '45 minutos', ['Fetch', 'CORS', 'LocalStorage']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>1. Login y Guardar el Token</h2>
    <p>Para entrar a React, primero debes hacer <code>POST /api/auth/login</code>. Si es exitoso, el servidor te devuelve un Token JWT. React no es mágico: debe guardar este token en <code>localStorage</code> o en una Cookie para no perderlo al recargar la página.</p>
    <h2>2. Enviar el Token (Bearer)</h2>
    <p>Cuando quieres consultar fincas privadas (ej. <code>GET /api/fincas</code>), el Frontend debe incluir manualmente un encabezado en la petición llamado <code>Authorization: Bearer <TU_TOKEN></code>. Si olvida esto, Spring responderá con un error <code>401 Unauthorized</code>.</p>
    <h2>3. Paginación de Spring Data en React</h2>
    <p>Cuando pides <code>/api/fincas</code> y el Controller retorna un <code>Page<FincaResponseDTO></code>, no recibes una lista normal. Recibes un objeto JSON inmenso. La lista real viene dentro de <code>response.data.content</code>. Datos clave como <code>totalPages</code> y <code>totalElements</code> también vienen en ese JSON y se usan en React para pintar los botones de [1] [2] [3].</p>
    <h2>🤖 El Copiloto en Integraciones</h2>
    <p>¿CORS te bloquea? ¿Recibes 401 y no sabes por qué? Usar la IA como asistente de depuración es el pan de cada día en las empresas de desarrollo en Colombia. Pega tu error exacto de la consola y dile: <code>"Recibo un error de CORS al hacer fetch desde localhost:5173 hacia localhost:31026. Este es mi SecurityConfig..."</code>. La IA te ayudará a ajustar los <em>headers</em> mucho más rápido para que te concentres en hacer funcionar la app.</p>
  </section>
  <div data-code-module="m12"></div>
  ${learningBox('Checklist Frontend-Backend', ['¿React envía Content-Type: application/json?', '¿Configuraste CorsConfig.java en Spring para permitir localhost:5173?', '¿Manejas el 401 en React borrando el token y mandando al usuario al login?'])}
  ${moduleFooter('m11', 'm13', 'Módulo 13: Paginación')}
</div>`,
    [
      codeBlock('frontend/src/api/auth.js', 'javascript', 'Ejemplo: Fetch Login en React', `export const login = async (email, password) => {
  const res = await fetch('http://localhost:31026/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  if (!res.ok) throw new Error('Credenciales inválidas');
  
  const data = await res.json();
  localStorage.setItem('token', data.token); // Guardar JWT
};`),
      codeBlock('frontend/src/api/fincas.js', 'javascript', 'Ejemplo: Fetch con Token y Paginación', `export const getFincas = async (page = 0) => {
  const token = localStorage.getItem('token');
  
  const res = await fetch(\`http://localhost:31026/api/fincas?page=\${page}\`, {
    headers: {
      'Authorization': \`Bearer \${token}\`
    }
  });

  const data = await res.json();
  
  // Spring retorna Page<T>, los datos están en content
  return {
    fincas: data.content,
    totalPages: data.totalPages
  };
};`)
    ]
  ),

  'ia-development': page(
    'IA en el Mercado Laboral Actual', 'Cierre', 'Integra IA como un desarrollador junior a tu cargo. Aprende a liderar, verificar y optimizar en el contexto del mercado laboral colombiano.', '35 min', '🧠',
    moduleHero('Cierre', '🧠', 'IA como copiloto, tú eres el arquitecto', 'En la industria del software actual, no pagan por memorizar código, pagan por resolver problemas con criterio. Usa IA para velocidad, usa tu mente para calidad y arquitectura.', '35 minutos', ['Copilot', 'Arquitectura', 'Productividad']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>La Realidad del Mercado Colombiano</h2>
    <p>Las empresas de tecnología hoy (fábricas de software, startups, bancos) asumen que usas ChatGPT, Claude o GitHub Copilot. <strong>Esperan el doble de productividad</strong>, pero con <em>cero regresiones</em>. Un aprendiz moderno no pregunta "cómo hacer un for", sino "cómo estructurar este microservicio de forma escalable". Tu valor diferencial es saber <strong>qué preguntar</strong> y <strong>auditar lo que la IA responde</strong> verificando la seguridad y arquitectura (Clean Code, SSoT).</p>
  </section>
  <section class="ai-loop"><div><b>1. Contexto</b><span>stack (Spring 3, Java 21), BD</span></div><i>→</i><div><b>2. Prompt Claro</b><span>Arquitectura, DTOs, Excepciones</span></div><i>→</i><div><b>3. Auditoría</b><span>¿Rompe algo? ¿Seguridad?</span></div><i>→</i><div><b>4. Test & Commit</b><span>Ejecutar pruebas y documentar</span></div></section>
  <div class="simulator-slot sim-prompt-container" data-simulator="prompt-lab"></div>
  <section class="ai-rules">
    <h2>Reglas de Oro del Desarrollador Moderno</h2>
    <ul>
      <li><strong>Tú diseñas, la IA teclea:</strong> Pide a la IA que escriba el CRUD base, pero tú defines qué DTO se usa y cómo funciona el Controller.</li>
      <li><strong>Auditoría de Seguridad:</strong> NUNCA confíes en consultas generadas sin revisar que usen <em>PreparedStatements</em> y no expongan datos en <code>application.properties</code>.</li>
      <li><strong>El modo "Explicador":</strong> Usa la IA para descifrar stacks de errores inmensos (típicos de Spring y Hibernate) pegando los logs completos y pidiendo "explica el causante raíz".</li>
    </ul>
  </section>
  <div data-code-module="m-ia"></div>
  ${learningBox('Reto final', ['Pide a tu IA que genere un servicio complejo forzando el uso de DTOs y manejo global de excepciones.', 'Fuerza un error de dependencias cíclicas en JPA y pide a la IA que lo explique.', 'Haz que la IA te haga una entrevista técnica simulando ser un reclutador de una empresa en Colombia.'])}
  ${moduleFooter('m16', 'welcome', 'Volver al mapa')}
</div>`,
    [
      codeBlock('Prompt Avanzado', 'text', 'Arquitectura como Código', `Actúa como un arquitecto Java Senior. 
Estoy construyendo una API en Spring Boot 3 con Java 21 y PostgreSQL.
Tengo las entidades Usuario y Rol (N:M).
Necesito implementar un método para asignar roles a un usuario.
Reglas:
1. Usa DTOs para Request y Response (sin exponer la Entidad).
2. Lanza ResourceNotFoundException si el usuario o el rol no existen.
3. Asegura transaccionalidad (@Transactional).
Genera solo el código del Service y justifica por qué tomaste esas decisiones de diseño.`),
      codeBlock('Prompt Debugger', 'text', 'Analizar logs masivos', `Estoy recibiendo este error en mi aplicación Spring Boot:
"org.hibernate.LazyInitializationException: could not initialize proxy - no Session"
El error ocurre cuando intento mapear una entidad a DTO dentro del Controller.
Explícame el motivo arquitectónico del error, por qué ocurre fuera del Service, y propón dos formas de solucionarlo (EntityGraph o FetchType.EAGER) con sus pros y contras.`)
    ]
  ),

  'm-ide-antigravity': {
    title: 'Workflow Antigravity',
    html: `<div class="workflow-list">
      ${workflowStep(1, 'Instalar y preparar', 'Ctrl+Alt+P', 'java -version', 'Aparece Java 21 o superior y Antigravity está actualizado.')}
      ${workflowStep(2, 'Abrir el proyecto', 'Ctrl+O', 'Set-Location recursos/codigo-ejemplo', 'El explorador muestra pom.xml, src y .mvn/wrapper.')}
      ${workflowStep(3, 'Seleccionar JDK', 'Ctrl+Shift+P → Java: Configure Java Runtime', 'java -version', 'El runtime del proyecto queda en JDK 21 y no en un JRE.')}
      ${workflowStep(4, 'Ejecutar con DevTools', 'Ctrl+F5', '.\\mvnw spring-boot:run', 'La consola muestra la app en 31026 y “LiveReload server is running on port 35729”.')}
      ${workflowStep(5, 'Depurar', 'F5 → Java Attach', 'curl.exe http://localhost:31026/api/hello', 'Pon un breakpoint en HelloController y la ejecución se detiene cuando llega la petición.')}
      ${workflowStep(6, 'Comprobar hot-reload real', 'Ctrl+S', 'Get-Content -Wait ..\\..\\logs\\spring-api.log', 'Edita un método, espera a que Antigravity compile, DevTools detecte el .class y lee “Restarting due to changed file...”. Guardar .java por sí solo no reinicia la app.')}
      <div class="simulator-slot sim-hot-reload-container" data-simulator="hot-reload"></div>
    </div>`
  },

  'm-ide-vscode': {
    title: 'Workflow VS Code',
    html: `<div class="workflow-list">
      ${workflowStep(1, 'Instalar extensiones', 'Ctrl+Shift+X', 'code --install-extension vscjava.vscode-java-pack', 'Ves Extension Pack for Java y Spring Boot Extension Pack instalados.')}
      ${workflowStep(2, 'Abrir y seleccionar JDK', 'Ctrl+K Ctrl+O', 'code recursos/codigo-ejemplo', 'VS Code detecta pom.xml y el proyecto usa JDK 21.')}
      ${workflowStep(3, 'Ejecutar la API', 'Ctrl+F5', '.\\mvnw spring-boot:run', 'La terminal inicia Spring Boot en 31026 sin usar java -jar.')}
      ${workflowStep(4, 'Depurar una ruta', 'F5', 'curl.exe http://localhost:31026/api/hello', 'Un breakpoint en HelloController se activa y puedes inspeccionar variables.')}
      ${workflowStep(5, 'Verificar hot-reload', 'Ctrl+Shift+P → Java: Build Automatically → ON', 'Get-Content -Wait ..\\..\\logs\\spring-api.log', 'Edita y guarda .java; el IDE compila a .class, DevTools detecta el cambio y el log muestra “Restarting due to changed file...” y “LiveReload server is running on port 35729”. Si no aparece, revisa primero auto-build.')}
      <div class="simulator-slot sim-hot-reload-container" data-simulator="hot-reload"></div>
    </div>`
  }
});

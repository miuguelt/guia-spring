/* Laboratorios locales: no llaman a la API; hacen visible el concepto. */

const SIMULATORS = {
  init() {
    this.initializr();
    this.request();
    this.restContract();
    this.lifecycle();
    this.ioc();
    this.jpa();
    this.dto();
    this.transaction();
    this.crud();
    this.errors();
    this.security();
    this.sdlc();
  },

  mount(selector, template, setup) {
    document.querySelectorAll(selector).forEach(container => {
      if (container.dataset.mounted === 'true') return;
      container.innerHTML = template;
      container.dataset.mounted = 'true';
      setup.call(this, container);
    });
  },

  award(container, amount, reason) {
    if (container.dataset.awarded === 'true') return;
    container.dataset.awarded = 'true';
    if (window.GAMIFICATION) window.GAMIFICATION.addXP(amount, reason);
    if (window.confetti) window.confetti({ particleCount: 45, spread: 50, colors: ['#39A900', '#00d4aa'] });
  },

  initializr() {
    this.mount('.sim-initializr-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🍃</span><div><h2>Simulación de Spring Initializr</h2><p>Activa dependencias y observa cómo se construye tu archivo <code>pom.xml</code>.</p></div></header>
        <div class="sim-controls"><label class="form-label" for="init-java">Java<select class="form-select" id="init-java"><option>21</option><option>17</option></select></label><label class="form-check"><input class="form-check-input" type="checkbox" data-dep="web" checked disabled /><span class="form-check-label">Spring Web</span></label><label class="form-check"><input class="form-check-input" type="checkbox" data-dep="jpa" checked /><span class="form-check-label">Spring Data JPA</span></label><label class="form-check"><input class="form-check-input" type="checkbox" data-dep="postgres" checked /><span class="form-check-label">PostgreSQL</span></label><label class="form-check"><input class="form-check-input" type="checkbox" data-dep="validation" checked /><span class="form-check-label">Validation</span></label><label class="form-check"><input class="form-check-input" type="checkbox" data-dep="devtools" checked /><span class="form-check-label">DevTools</span></label></div>
        <div class="code-block-wrapper"><pre class="sim-code-output"><code class="language-xml" id="sim-initializr-code"></code></pre></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Comprobar configuración</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const update = () => {
          const java = container.querySelector('#init-java').value;
          const depsXml = {
            web: `<dependency>\n  <groupId>org.springframework.boot</groupId>\n  <artifactId>spring-boot-starter-web</artifactId>\n</dependency>`,
            jpa: `<dependency>\n  <groupId>org.springframework.boot</groupId>\n  <artifactId>spring-boot-starter-data-jpa</artifactId>\n</dependency>`,
            postgres: `<dependency>\n  <groupId>org.postgresql</groupId>\n  <artifactId>postgresql</artifactId>\n  <scope>runtime</scope>\n</dependency>`,
            validation: `<dependency>\n  <groupId>org.springframework.boot</groupId>\n  <artifactId>spring-boot-starter-validation</artifactId>\n</dependency>`,
            devtools: `<dependency>\n  <groupId>org.springframework.boot</groupId>\n  <artifactId>spring-boot-devtools</artifactId>\n  <scope>runtime</scope>\n  <optional>true</optional>\n</dependency>`
          };
          
          let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<project>\n  <!-- ... configuración base de Spring Boot ... -->\n  <properties>\n    <java.version>${java}</java.version>\n  </properties>\n\n  <dependencies>\n`;
          
          ['web', 'jpa', 'postgres', 'validation', 'devtools'].forEach(key => {
            if (container.querySelector(`[data-dep="${key}"]`).checked) {
              xml += '    ' + depsXml[key].replace(/\n/g, '\n    ') + '\n';
            }
          });
          
          xml += `    <dependency>\n      <groupId>org.springframework.boot</groupId>\n      <artifactId>spring-boot-starter-test</artifactId>\n      <scope>test</scope>\n    </dependency>\n  </dependencies>\n</project>`;
          
          const codeEl = container.querySelector('#sim-initializr-code');
          codeEl.textContent = xml;
          if (window.Prism) Prism.highlightElement(codeEl);
        };
        container.querySelectorAll('select, input').forEach(input => input.addEventListener('change', update));
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { container.querySelector('.sim-feedback').textContent = '✅ Base lista: Java 21 + Web + JPA + PostgreSQL + DevTools.'; this.award(container, 30, 'Proyecto Spring Boot configurado'); });
        update();
      });
  },

  request() {
    this.mount('.sim-request-container', `
      <article class="simulator-card sim-http-simulator">
        <header class="sim-header sim-http-header">
          <span class="sim-icon sim-http-icon">📨</span>
          <div class="sim-header-copy"><span class="sim-eyebrow">LABORATORIO INTERACTIVO · CAPA WEB</span><h2>Simulador del viaje HTTP y REST</h2><p>Configura una operación y sigue la solicitud desde el cliente hasta la respuesta de la API.</p></div>
          <span class="sim-local-badge">● SIMULACIÓN LOCAL</span>
        </header>
        <div class="sim-http-hint" role="note"><span>💡</span><p>No llama a la API real: hace visible el contrato y el recorrido interno de Spring Boot.</p></div>
        <div class="sim-controls sim-http-controls">
          <label class="form-label">Recurso<select class="form-select" data-request-resource><option value="fincas">fincas</option><option value="productos">productos</option></select></label>
          <label class="form-label">Intención<select class="form-select" data-request-method><option value="GET">GET · listar colección</option><option value="GET_ID">GET · obtener recurso</option><option value="POST">POST · crear recurso</option><option value="PUT">PUT · actualizar recurso</option><option value="DELETE">DELETE · eliminar recurso</option></select></label>
        </div>
        <section class="sim-http-request-card" aria-label="Solicitud HTTP generada">
          <div class="sim-http-card-heading"><span class="sim-eyebrow">SOLICITUD</span><span class="sim-http-method" data-request-badge>GET</span></div>
          <code class="sim-http-route" data-request-line>GET /api/fincas</code>
          <div class="sim-http-request-meta"><div><span>Encabezado</span><code data-request-headers>Accept: application/json</code></div><div><span>Cuerpo</span><code data-request-body>(sin body)</code></div></div>
        </section>
        <section class="sim-http-journey-panel" aria-label="Recorrido de la solicitud">
          <div class="sim-http-panel-heading"><div><span class="sim-eyebrow">RECORRIDO</span><h3>¿Qué sucede dentro de la aplicación?</h3></div><span class="sim-step-counter" data-request-counter>Listo para iniciar</span></div>
          <div class="sim-http-progress" aria-hidden="true"><span data-request-progress></span></div>
          <ol class="sim-http-steps" data-request-steps></ol>
          <div class="sim-http-explainer" data-request-explainer aria-live="polite"></div>
        </section>
        <section class="sim-http-response-card" aria-live="polite" aria-label="Respuesta esperada">
          <div class="sim-http-card-heading"><span class="sim-eyebrow">RESPUESTA ESPERADA</span><span class="sim-http-status" data-request-status>200 OK</span></div>
          <div class="sim-http-response-content"><code data-request-response>FincaResponseDTO[]</code><p data-request-outcome>La API devuelve una colección sin modificar datos.</p></div>
        </section>
        <footer class="sim-footer sim-http-footer"><div class="sim-http-actions"><button class="btn btn-primary" type="button" data-sim-action="run">Iniciar viaje</button><button class="btn btn-ghost" type="button" data-sim-action="reset">Reiniciar</button></div><span class="sim-feedback" role="status" data-request-feedback></span></footer>
      </article>`, function (container) {
        const data = {
          GET: { label: 'Listar colección', badge: 'GET', route: '/api/{resource}', headers: 'Accept: application/json', body: '(sin body)', status: '200 OK', statusClass: 'is-success', response: '{ "datos": [ ... ] }', outcome: 'La API devuelve todos los recursos disponibles sin modificar datos.', steps: [['Cliente', 'Prepara una consulta de lectura.', 'GET + URL'], ['HTTP', 'El verbo GET expresa que solo quieres consultar.', 'Método seguro'], ['Controller', 'La ruta @GetMapping recibe la solicitud.', '@GetMapping'], ['Service', 'Coordina la consulta findAll().', 'Regla de aplicación'], ['Repository', 'Spring Data ejecuta SELECT en PostgreSQL.', 'findAll()'], ['Respuesta', 'La colección vuelve como JSON y HTTP 200.', '200 OK']] },
          GET_ID: { label: 'Obtener recurso', badge: 'GET', route: '/api/{resource}/1', headers: 'Accept: application/json', body: '(sin body)', status: '200 OK · o 404', statusClass: 'is-success', response: '{ "id": 1, ... }', outcome: 'Si el id existe, recibes un DTO; si no existe, la API responde 404 Not Found.', steps: [['Cliente', 'Pide un recurso específico con su identificador.', 'GET + /1'], ['HTTP', 'El id viaja en la ruta como path variable.', 'Path variable'], ['Controller', 'El método recibe id=1 y delega.', '@GetMapping("/{id}")'], ['Service', 'Busca y decide qué hacer si no existe.', 'findById(1)'], ['Repository', 'Spring Data consulta por clave primaria.', 'findById()'], ['Respuesta', 'DTO + 200 o error uniforme 404.', '200 OK / 404']] },
          POST: { label: 'Crear recurso', badge: 'POST', route: '/api/{resource}', headers: 'Content-Type: application/json', body: '{ "nombre": "La Aurora", ... }', status: '201 CREATED', statusClass: 'is-success', response: '{ "id": 1, ... }', outcome: 'El body válido se persiste y la API devuelve el nuevo recurso con su id.', steps: [['Cliente', 'Envía los datos del nuevo recurso.', 'POST + JSON'], ['HTTP', 'POST expresa una creación y transporta body.', 'Content-Type'], ['Controller', 'Recibe @Valid y convierte el JSON a DTO.', '@PostMapping'], ['Service', 'Aplica reglas y construye la Entity.', 'create(dto)'], ['Repository', 'save(entity) persiste el registro.', 'save()'], ['Respuesta', 'Vuelve el DTO creado con HTTP 201.', '201 Created']] },
          PUT: { label: 'Actualizar recurso', badge: 'PUT', route: '/api/{resource}/1', headers: 'Content-Type: application/json', body: '{ "nombre": "La Aurora renovada", ... }', status: '200 OK · o 404', statusClass: 'is-success', response: '{ "id": 1, "actualizado": true }', outcome: 'La ruta identifica el recurso y el body aporta el estado actualizado.', steps: [['Cliente', 'Envía id y representación actualizada.', 'PUT + /1 + JSON'], ['HTTP', 'PUT expresa una actualización completa.', 'Content-Type'], ['Controller', 'Recibe id, @Valid y RequestDTO.', '@PutMapping'], ['Service', 'Verifica existencia y aplica cambios.', 'update(1, dto)'], ['Repository', 'save(entity) actualiza la fila.', 'save()'], ['Respuesta', 'Devuelve el estado actualizado o 404.', '200 OK / 404']] },
          DELETE: { label: 'Eliminar recurso', badge: 'DELETE', route: '/api/{resource}/1', headers: 'Accept: application/json', body: '(sin body)', status: '204 NO CONTENT', statusClass: 'is-success', response: '(cuerpo vacío)', outcome: 'La operación termina sin contenido: el status confirma que el recurso fue eliminado.', steps: [['Cliente', 'Indica qué recurso deja de existir.', 'DELETE + /1'], ['HTTP', 'DELETE expresa una eliminación.', 'Método destructivo'], ['Controller', 'Recibe el id y llama al servicio.', '@DeleteMapping'], ['Service', 'Comprueba existencia y coordina el borrado.', 'deleteById(1)'], ['Repository', 'Spring Data ejecuta DELETE en PostgreSQL.', 'delete()'], ['Respuesta', 'La API confirma sin enviar JSON.', '204 No Content']] }
        };
        const methodSelect = container.querySelector('[data-request-method]');
        const resourceSelect = container.querySelector('[data-request-resource]');
        const stepsOutput = container.querySelector('[data-request-steps]');
        let currentStep = 0;
        let started = false;

        const currentData = () => data[methodSelect.value];
        const renderSummary = () => {
          const item = currentData();
          const resource = resourceSelect.value;
          container.querySelector('[data-request-badge]').textContent = item.badge;
          container.querySelector('[data-request-line]').textContent = `${item.badge} ${item.route.replace('{resource}', resource)}`;
          container.querySelector('[data-request-headers]').textContent = item.headers;
          container.querySelector('[data-request-body]').textContent = item.body;
          container.querySelector('[data-request-status]').textContent = item.status;
          container.querySelector('[data-request-status]').className = `sim-http-status ${item.statusClass}`;
          container.querySelector('[data-request-response]').textContent = item.response;
          container.querySelector('[data-request-outcome]').textContent = item.outcome;
        };
        const renderSteps = () => {
          const item = currentData();
          stepsOutput.innerHTML = item.steps.map(([name, detail, artifact], index) => {
            const state = index < currentStep ? 'is-done' : (index === currentStep ? 'is-active' : 'is-pending');
            const stateLabel = index < currentStep ? 'Completado' : (index === currentStep && started ? 'En curso' : 'Pendiente');
            return `<li class="sim-http-step ${state}"><button class="sim-http-step-button" type="button" data-request-step="${index}" aria-current="${index === currentStep ? 'step' : 'false'}"><span class="sim-http-step-number">${index < currentStep ? '✓' : index + 1}</span><span class="sim-http-step-copy"><strong>${name}</strong><small>${detail}</small></span><span class="sim-http-step-state">${stateLabel}</span></button><span class="sim-http-step-artifact">${artifact}</span></li>`;
          }).join('');
          const progress = started ? Math.round(currentStep / (item.steps.length - 1) * 100) : 0;
          container.querySelector('[data-request-progress]').style.width = `${progress}%`;
          container.querySelector('[data-request-counter]').textContent = started ? `Paso ${Math.min(currentStep + 1, item.steps.length)} de ${item.steps.length}` : 'Listo para iniciar';
          container.querySelector('[data-request-explainer]').innerHTML = `<strong>${item.steps[currentStep][0]} · ${started ? 'observa esta capa' : 'primero ocurre esto'}</strong><p>${item.steps[currentStep][1]}</p><code>${item.steps[currentStep][2]}</code>`;
          const runButton = container.querySelector('[data-sim-action="run"]');
          runButton.textContent = started && currentStep < item.steps.length - 1 ? 'Siguiente paso' : (started ? 'Viaje completado' : 'Iniciar viaje');
          runButton.disabled = started && currentStep === item.steps.length - 1;
        };
        const reset = () => { started = false; currentStep = 0; container.querySelector('[data-request-feedback]').textContent = ''; renderSummary(); renderSteps(); };
        const advance = () => {
          const item = currentData();
          if (!started) { started = true; currentStep = 0; }
          else if (currentStep < item.steps.length - 1) currentStep += 1;
          renderSteps();
          if (currentStep === item.steps.length - 1) { container.querySelector('[data-request-feedback]').textContent = '✅ Viaje completado: intención, capas y respuesta están conectadas.'; this.award(container, 35, 'Viaje HTTP y REST completado'); }
          else container.querySelector('[data-request-feedback]').textContent = `Siguiente: ${item.steps[currentStep + 1][0]}.`;
        };
        methodSelect.addEventListener('change', reset);
        resourceSelect.addEventListener('change', reset);
        container.querySelector('[data-sim-action="run"]').addEventListener('click', advance);
        container.querySelector('[data-sim-action="reset"]').addEventListener('click', reset);
        stepsOutput.addEventListener('click', event => { const step = event.target.closest('[data-request-step]'); if (!step) return; started = true; currentStep = Number(step.dataset.requestStep); renderSteps(); });
        reset();
      });
  },

  lifecycle() {
    this.mount('.sim-lifecycle-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🔁</span><div><h2>Petición paso a paso</h2><p>Avanza o retrocede para ver qué ocurre con <code>POST /api/fincas</code>.</p></div></header>
        <div class="stepper-controls"><button class="btn btn-ghost" type="button" data-step="prev">← Atrás</button><span data-step-label></span><button class="btn btn-primary" type="button" data-step="next">Siguiente →</button></div><div class="lifecycle-stage" aria-live="polite"></div>
      </article>`, function (container) {
        const stages = [
          ['Cliente', 'Envía JSON con nombre, propietario y hectáreas.', 'curl / Swagger / frontend'],
          ['Controller', '@Valid convierte el body y llama a fincaService.create(dto).', 'contrato HTTP'],
          ['Service', 'Construye Finca y decide qué reglas de negocio ejecutar.', 'orquestación'],
          ['Repository', 'save(finca) entrega la operación a Spring Data JPA.', 'persistencia'],
          ['PostgreSQL', 'INSERT INTO fincas...; la base genera el id.', 'dato durable'],
          ['Respuesta', 'Entity → ResponseDTO → 201 Created + JSON.', 'contrato de salida']
        ];
        let current = 0;
        const render = () => { const [name, detail, label] = stages[current]; container.querySelector('[data-step-label]').textContent = `Paso ${current + 1} de ${stages.length}`; container.querySelector('.lifecycle-stage').innerHTML = `<strong>${name}</strong><p>${detail}</p><span>${label}</span>`; container.querySelector('[data-step="prev"]').disabled = current === 0; container.querySelector('[data-step="next"]').disabled = current === stages.length - 1; };
        container.querySelector('[data-step="prev"]').addEventListener('click', () => { current = Math.max(0, current - 1); render(); });
        container.querySelector('[data-step="next"]').addEventListener('click', () => { current = Math.min(stages.length - 1, current + 1); render(); });
        render();
      });
  },

  ioc() {
    this.mount('.sim-ioc-container', `
      <article class="simulator-card"><header class="sim-header"><span class="sim-icon">🧩</span><div><h2>Contenedor IoC visual</h2><p>Compara qué tan fácil es probar cada forma de inyección.</p></div></header><div class="sim-controls"><label class="form-label">Forma<select class="form-select" data-ioc-type><option value="constructor">Constructor (recomendada)</option><option value="field">Field injection</option></select></label></div><div class="ioc-result" aria-live="polite"></div><footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Validar Bean</button><span class="sim-feedback"></span></footer></article>`, function (container) {
        const update = () => { const constructor = container.querySelector('[data-ioc-type]').value === 'constructor'; container.querySelector('.ioc-result').innerHTML = constructor ? '<strong>✅ Dependencia explícita</strong><p><code>new FincaService(mockRepo)</code> funciona en un test sin levantar Spring.</p>' : '<strong>⚠️ Dependencia oculta</strong><p>La clase parece tener constructor vacío y el campo queda <code>null</code> al probarla manualmente.</p>'; };
        container.querySelector('[data-ioc-type]').addEventListener('change', update);
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { container.querySelector('.sim-feedback').textContent = '✅ IoC entendido: el contenedor crea y conecta Beans.'; this.award(container, 30, 'Inyección de dependencias comprendida'); });
        update();
      });
  },

  jpa() {
    this.mount('.sim-jpa-container', `
      <article class="simulator-card"><header class="sim-header"><span class="sim-icon">🔄</span><div><h2>Mapeador Entity ↔ SQL</h2><p>Selecciona una anotación para ver su efecto en la tabla.</p></div></header><div class="sim-controls"><label class="form-label">Concepto<select class="form-select" data-jpa-type><option value="id">@Id + @GeneratedValue</option><option value="column">@Column(nullable=false)</option><option value="many">@ManyToOne + @JoinColumn</option></select></label></div><div class="mapping-output" aria-live="polite"></div></article>`, function (container) {
        const values = { id: ['Java: @Id @GeneratedValue', 'SQL: id BIGSERIAL PRIMARY KEY', 'La BD genera el identificador.'], column: ['Java: @Column(nullable = false)', 'SQL: nombre VARCHAR(100) NOT NULL', 'El campo no puede quedar vacío.'], many: ['Java: @ManyToOne + @JoinColumn(name = "finca_id")', 'SQL: finca_id BIGINT REFERENCES fincas(id)', 'Una fila apunta a otra entidad.'] };
        const update = () => { const value = values[container.querySelector('[data-jpa-type]').value]; container.querySelector('.mapping-output').innerHTML = `<strong>${value[0]}</strong><b>↕ Hibernate</b><strong>${value[1]}</strong><p>${value[2]}</p>`; };
        container.querySelector('[data-jpa-type]').addEventListener('change', update); update();
      });
  },

  dto() {
    this.mount('.sim-dto-container', `
      <article class="simulator-card"><header class="sim-header"><span class="sim-icon">🛡️</span><div><h2>Laboratorio de validación</h2><p>Cambia el nombre y las hectáreas para observar 400 o 201.</p></div></header><div class="sim-controls sim-form-grid"><label class="form-label">Nombre<input class="form-control" data-dto-name value="La Aurora" /></label><label class="form-label">Hectáreas<input class="form-control" data-dto-area type="number" value="6.5" /></label></div><div class="dto-result" aria-live="polite"></div><footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="validate">Enviar JSON</button></footer></article>`, function (container) {
        const validate = () => { const name = container.querySelector('[data-dto-name]').value.trim(); const area = Number(container.querySelector('[data-dto-area]').value); const result = container.querySelector('.dto-result'); if (!name || !area || area <= 0) { result.innerHTML = '<strong class="status-error">HTTP 400 Bad Request</strong><p>Corrige: nombre obligatorio y hectáreas positivas.</p>'; } else { result.innerHTML = '<strong class="status-ok">HTTP 201 Created</strong><p>El RequestDTO pasó validación y el Service puede continuar.</p>'; } };
        container.querySelector('[data-sim-action="validate"]').addEventListener('click', () => { validate(); if (container.querySelector('.dto-result').classList) this.award(container, 30, 'Validación DTO comprobada'); });
        validate();
      });
  },

  transaction() {
    this.mount('.sim-transaction-container', `
      <article class="simulator-card"><header class="sim-header"><span class="sim-icon">↩️</span><div><h2>Commit o rollback</h2><p>Simula una operación con dos cambios y un error en el segundo.</p></div></header><label class="form-check"><input class="form-check-input" type="checkbox" data-tx-enabled checked /><span class="form-check-label">Usar @Transactional</span></label><div class="tx-steps"><span data-tx-step="1">1. Reducir stock <b>pendiente</b></span><span data-tx-step="2">2. Crear asociación <b>pendiente</b></span></div><div class="tx-result" aria-live="polite">Aún no hay operación.</div><footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="run">Ejecutar operación</button></footer></article>`, function (container) {
        container.querySelector('[data-sim-action="run"]').addEventListener('click', () => { const enabled = container.querySelector('[data-tx-enabled]').checked; container.querySelector('[data-tx-step="1"] b').textContent = 'OK'; container.querySelector('[data-tx-step="2"] b').textContent = 'FALLA'; container.querySelector('.tx-result').innerHTML = enabled ? '<strong class="status-ok">ROLLBACK</strong><p>El primer cambio se revierte: la base queda consistente.</p>' : '<strong class="status-error">INCONSISTENCIA</strong><p>Sin transacción, el primer cambio permanece aunque el segundo falle.</p>'; this.award(container, 30, '@Transactional comprendido'); });
      });
  },

  crud() {
    this.mount('.sim-crud-container', `
      <article class="simulator-card"><header class="sim-header"><span class="sim-icon">🧪</span><div><h2>Explorador del contrato CRUD</h2><p>Selecciona una operación y recorre el método, la entrada, la capa y la salida.</p></div></header><div class="sim-controls"><label class="form-label">Operación<select class="form-select" data-crud-operation><option value="list">Listar</option><option value="find">Buscar por id</option><option value="create">Crear</option><option value="update">Actualizar</option><option value="delete">Eliminar</option></select></label></div><div class="crud-result" aria-live="polite"></div><footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Confirmar contrato</button><span class="sim-feedback"></span></footer></article>`, function (container) {
        const operations = { list: ['GET', '/api/fincas', 'Controller.listar() → Service.findAll()', '200 + lista de FincaResponseDTO'], find: ['GET', '/api/fincas/1', 'Controller.obtener(1) → Service.findById(1)', '200 + DTO o 404'], create: ['POST', '/api/fincas', 'Controller.crear(@Valid dto) → Service.create(dto)', '201 + DTO'], update: ['PUT', '/api/fincas/1', 'Controller.actualizar(1, dto) → Service.update()', '200 + DTO'], delete: ['DELETE', '/api/fincas/1', 'Controller.eliminar(1) → Service.delete()', '204 sin body'] };
        const update = () => { const row = operations[container.querySelector('[data-crud-operation]').value]; container.querySelector('.crud-result').innerHTML = `<div><strong>${row[0]}</strong><code>${row[1]}</code></div><p>${row[2]}</p><span>${row[3]}</span>`; };
        container.querySelector('[data-crud-operation]').addEventListener('change', update); container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { container.querySelector('.sim-feedback').textContent = '✅ Ya puedes trasladar este contrato a tu entidad.'; this.award(container, 40, 'Contrato CRUD comprendido'); }); update();
      });
  },

  errors() {
    this.mount('.sim-error-container', `
      <article class="simulator-card"><header class="sim-header"><span class="sim-icon">🚦</span><div><h2>Clasificador de errores</h2><p>Elige el escenario y decide cuál es la respuesta correcta.</p></div></header><div class="sim-controls"><label class="form-label">Escenario<select class="form-select" data-error-type><option value="400">JSON vacío</option><option value="404">Id 9999</option><option value="422">Área sembrada excesiva</option><option value="500">NullPointer inesperado</option></select></label></div><div class="error-result" aria-live="polite"></div></article>`, function (container) {
        const cases = { 400: ['400 Bad Request', 'El cliente puede corregir el JSON o completar un campo.'], 404: ['404 Not Found', 'El recurso no existe; revisa el id.'], 422: ['422 Unprocessable Entity', 'La forma es válida, pero una regla de negocio impide guardar.'], 500: ['500 Internal Server Error', 'Revisa logs y tests; no expongas la traza al cliente.'] };
        const update = () => { const result = cases[container.querySelector('[data-error-type]').value]; container.querySelector('.error-result').innerHTML = `<strong>${result[0]}</strong><p>${result[1]}</p>`; }; container.querySelector('[data-error-type]').addEventListener('change', update); update();
      });
  },

  security() {
    this.mount('.sim-security-container', `
      <article class="simulator-card"><header class="sim-header"><span class="sim-icon">🔐</span><div><h2>Simulador del filtro JWT</h2><p>Observa por qué una misma ruta puede terminar en 401 o 200.</p></div></header><div class="sim-controls"><label class="form-check"><input class="form-check-input" type="checkbox" data-token /><span class="form-check-label">Enviar Authorization: Bearer válido</span></label></div><div class="security-result" aria-live="polite"></div></article>`, function (container) {
        const update = () => { const valid = container.querySelector('[data-token]').checked; container.querySelector('.security-result').innerHTML = valid ? '<strong class="status-ok">200 OK · pasa el filtro</strong><p>JwtAuthenticationFilter valida el token y Spring deja continuar al Controller.</p>' : '<strong class="status-error">401 Unauthorized · acceso detenido</strong><p>La ruta exige autenticación y no llegó un token válido.</p>'; }; container.querySelector('[data-token]').addEventListener('change', update); update();
      });
  },

  sdlc() {
    this.mount('.sim-sdlc-container', `
      <article class="simulator-card"><header class="sim-header"><span class="sim-icon">🧭</span><div><h2>Ciclo de vida interactivo</h2><p>Avanza para ver el artefacto que produce cada fase.</p></div></header><div class="stepper-controls"><button class="btn btn-ghost" type="button" data-step="prev">← Atrás</button><span data-step-label></span><button class="btn btn-primary" type="button" data-step="next">Siguiente →</button></div><div class="sdlc-stage" aria-live="polite"></div></article>`, function (container) {
        const stages = [['Descubrir', 'Historia de usuario y criterios de aceptación'], ['Diseñar', 'Contrato HTTP, modelo entidad-relación y decisiones'], ['Construir', 'Entity, DTO, Repository, Service y Controller'], ['Verificar', 'Tests, cURL, 400/404/422 y revisión'], ['Entregar', 'README, migraciones, configuración y despliegue'], ['Aprender', 'Feedback, logs y siguiente iteración']]; let current = 0; const render = () => { const stage = stages[current]; container.querySelector('[data-step-label]').textContent = `Fase ${current + 1} de ${stages.length}`; container.querySelector('.sdlc-stage').innerHTML = `<strong>${stage[0]}</strong><p>${stage[1]}</p>`; container.querySelector('[data-step="prev"]').disabled = current === 0; container.querySelector('[data-step="next"]').disabled = current === stages.length - 1; }; container.querySelector('[data-step="prev"]').addEventListener('click', () => { current = Math.max(0, current - 1); render(); }); container.querySelector('[data-step="next"]').addEventListener('click', () => { current = Math.min(stages.length - 1, current + 1); render(); }); render();
      });
  },

  restContract() {
    this.mount('.sim-rest-contract-container', `
      <article class="simulator-card sim-contract-simulator">
        <header class="sim-header">
          <span class="sim-icon">📝</span>
          <div class="sim-header-copy">
            <span class="sim-eyebrow">LABORATORIO INTERACTIVO · CONTRATO REST</span>
            <h2>Generador de Rutas Spring Boot</h2>
            <p>Diseña tu contrato REST y obtén el código <b>Java @RestController</b> exacto para implementarlo.</p>
          </div>
        </header>
        <div class="sim-controls sim-form-grid">
          <label class="form-label">Intención HTTP<select class="form-select" data-contract-action><option value="getAll">Listar recursos (GET)</option><option value="getById">Obtener recurso por ID (GET)</option><option value="create">Crear recurso (POST)</option><option value="update">Actualizar recurso (PUT)</option><option value="delete">Eliminar recurso (DELETE)</option></select></label>
          <label class="form-label">Nombre del recurso<input class="form-control" type="text" data-contract-resource value="fincas" placeholder="ej. productos, usuarios" /></label>
        </div>
        
        <div class="sim-contract-result">
           <div class="code-block-wrapper" style="margin-bottom: 12px;">
             <div class="code-header"><span class="code-lang">java</span><span class="code-filename">Tus endpoints en Spring Boot</span></div>
             <pre class="sim-code-output"><code class="language-java" id="sim-contract-java-code"></code></pre>
           </div>
           <div class="code-block-wrapper">
             <div class="code-header"><span class="code-lang">http</span><span class="code-filename">Cómo lo llama el cliente (cURL / Fetch)</span></div>
             <pre class="sim-code-output"><code class="language-http" id="sim-contract-http-code"></code></pre>
           </div>
        </div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="verify">Comprender anotaciones</button><span class="sim-feedback"></span></footer>
      </article>`, function(container) {
        const update = () => {
          let resource = container.querySelector('[data-contract-resource]').value.trim().toLowerCase() || 'recursos';
          const action = container.querySelector('[data-contract-action]').value;
          let resourceCapitalized = resource.charAt(0).toUpperCase() + resource.slice(1);
          let singular = resource.endsWith('s') ? resource.slice(0, -1) : resource;
          let singularCapitalized = singular.charAt(0).toUpperCase() + singular.slice(1);
          
          let javaCode = '';
          let httpCode = '';
          
          if(action === 'getAll') {
              javaCode = `@GetMapping("/api/${resource}")\npublic List<${singularCapitalized}ResponseDTO> listar() {\n    return ${singular}Service.findAll();\n}`;
              httpCode = `GET /api/${resource} HTTP/1.1\nHost: localhost:8080\nAccept: application/json`;
          } else if(action === 'getById') {
              javaCode = `@GetMapping("/api/${resource}/{id}")\npublic ResponseEntity<${singularCapitalized}ResponseDTO> obtener(@PathVariable Long id) {\n    return ResponseEntity.ok(${singular}Service.findById(id));\n}`;
              httpCode = `GET /api/${resource}/1 HTTP/1.1\nHost: localhost:8080\nAccept: application/json`;
          } else if(action === 'create') {
              javaCode = `@PostMapping("/api/${resource}")\npublic ResponseEntity<${singularCapitalized}ResponseDTO> crear(@Valid @RequestBody ${singularCapitalized}RequestDTO dto) {\n    ${singularCapitalized}ResponseDTO nuevo = ${singular}Service.create(dto);\n    return ResponseEntity.status(HttpStatus.CREATED).body(nuevo);\n}`;
              httpCode = `POST /api/${resource} HTTP/1.1\nHost: localhost:8080\nContent-Type: application/json\n\n{\n  "nombre": "Ejemplo nuevo"\n}`;
          } else if(action === 'update') {
              javaCode = `@PutMapping("/api/${resource}/{id}")\npublic ResponseEntity<${singularCapitalized}ResponseDTO> actualizar(@PathVariable Long id, @Valid @RequestBody ${singularCapitalized}RequestDTO dto) {\n    return ResponseEntity.ok(${singular}Service.update(id, dto));\n}`;
              httpCode = `PUT /api/${resource}/1 HTTP/1.1\nHost: localhost:8080\nContent-Type: application/json\n\n{\n  "nombre": "Ejemplo actualizado"\n}`;
          } else if(action === 'delete') {
              javaCode = `@DeleteMapping("/api/${resource}/{id}")\npublic ResponseEntity<Void> eliminar(@PathVariable Long id) {\n    ${singular}Service.delete(id);\n    return ResponseEntity.noContent().build();\n}`;
              httpCode = `DELETE /api/${resource}/1 HTTP/1.1\nHost: localhost:8080`;
          }
          
          const javaEl = container.querySelector('#sim-contract-java-code');
          const httpEl = container.querySelector('#sim-contract-http-code');
          javaEl.textContent = javaCode;
          httpEl.textContent = httpCode;
          if (window.Prism) {
              Prism.highlightElement(javaEl);
              Prism.highlightElement(httpEl);
          }
        };
        
        container.querySelector('[data-contract-action]').addEventListener('change', update);
        container.querySelector('[data-contract-resource]').addEventListener('input', update);
        container.querySelector('[data-sim-action="verify"]').addEventListener('click', () => { 
           container.querySelector('.sim-feedback').textContent = '✅ Observa cómo la URL y los verbos HTTP se mapean directo a anotaciones (@GetMapping, @PostMapping) y el Body al @RequestBody en Spring.';
           if(typeof this.award === 'function') this.award(container, 40, 'Contrato REST Java generado');
        });
        update();
      });
  }
};

window.SIMULATORS = SIMULATORS;
document.addEventListener('DOMContentLoaded', () => SIMULATORS.init());


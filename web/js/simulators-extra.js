/* Laboratorios complementarios: decisiones de diseño que conviene practicar. */

(function registerExtraSimulators() {
  const labs = window.SIMULATORS;
  if (!labs) return;

  const escapeHtml = value => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  labs.restContract = function () {
    this.mount('.sim-rest-contract-container', `
      <article class="simulator-card sim-rest-contract-lab">
        <header class="sim-header sim-http-header"><span class="sim-icon">🧾</span><div class="sim-header-copy"><span class="sim-eyebrow">LABORATORIO DE DISEÑO · CONTRATO</span><h2>Construye una petición REST correcta</h2><p>Decide qué necesita la solicitud y recibe una revisión técnica antes de enviarla.</p></div></header>
        <div class="sim-contract-layout">
          <section class="sim-contract-builder" aria-label="Configuración de la petición">
            <div class="sim-http-panel-heading"><div><span class="sim-eyebrow">CONFIGURACIÓN</span><h3>1. Define la intención</h3></div><span class="sim-contract-step-mark">A</span></div>
            <div class="sim-controls sim-form-grid">
              <label class="form-label">Método<select class="form-select" data-rest-method><option value="GET">GET · listar</option><option value="GET_ID">GET · obtener por id</option><option value="POST">POST · crear</option><option value="PUT">PUT · actualizar</option><option value="DELETE">DELETE · eliminar</option></select></label>
              <label class="form-label">Recurso<select class="form-select" data-rest-resource><option value="fincas">fincas</option><option value="productos">productos</option></select></label>
              <label class="form-label sim-contract-id-field">Id de recurso<input class="form-control" type="number" min="1" value="1" data-rest-id /></label>
            </div>
            <label class="form-label sim-json-field">Body JSON <span class="sim-field-help" data-rest-body-hint>Este método normalmente no necesita body.</span><textarea class="form-control sim-json-input" data-rest-body spellcheck="false" placeholder="Escribe un JSON válido..."></textarea></label>
          </section>
          <section class="sim-contract-review" aria-live="polite" aria-label="Revisión del contrato REST">
            <div class="sim-http-panel-heading"><div><span class="sim-eyebrow">REVISIÓN</span><h3>2. Comprueba el contrato</h3></div><span class="sim-contract-score" data-rest-score>— / 3</span></div>
            <div class="sim-contract-checks" data-rest-checks></div>
            <div class="sim-contract-preview" data-rest-preview></div>
          </section>
        </div>
        <footer class="sim-footer sim-http-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Validar contrato</button><span class="sim-feedback" role="status"></span></footer>
      </article>`, function (container) {
        const descriptions = {
          GET: { label: 'Consulta una colección', status: '200 OK', bodyRequired: false, idRequired: false, route: resource => `/api/${resource}`, reason: 'GET pregunta qué recursos existen y no debería cambiar datos.' },
          GET_ID: { label: 'Consulta un recurso específico', status: '200 OK o 404 Not Found', bodyRequired: false, idRequired: true, route: (resource, id) => `/api/${resource}/${id}`, reason: 'El id identifica el recurso que quieres leer; si no existe, responde 404.' },
          POST: { label: 'Crea un recurso', status: '201 Created', bodyRequired: true, idRequired: false, route: resource => `/api/${resource}`, reason: 'POST necesita la representación JSON del recurso que se va a crear.' },
          PUT: { label: 'Actualiza un recurso', status: '200 OK o 404 Not Found', bodyRequired: true, idRequired: true, route: (resource, id) => `/api/${resource}/${id}`, reason: 'PUT combina el id de la ruta con el nuevo estado del recurso en el body.' },
          DELETE: { label: 'Elimina un recurso', status: '204 No Content o 404 Not Found', bodyRequired: false, idRequired: true, route: (resource, id) => `/api/${resource}/${id}`, reason: 'DELETE identifica qué recurso eliminar y normalmente termina sin body.' }
        };
        const defaultBodies = {
          fincas: '{\n  "nombre": "La Aurora",\n  "propietario": "Ana",\n  "vereda": "El Centro",\n  "municipio": "Vélez",\n  "hectareas": 6.5\n}',
          productos: '{\n  "nombre": "Abono orgánico",\n  "precio": 45000,\n  "stock": 20\n}'
        };
        const methodSelect = container.querySelector('[data-rest-method]');
        const resourceSelect = container.querySelector('[data-rest-resource]');
        const idInput = container.querySelector('[data-rest-id]');
        const bodyInput = container.querySelector('[data-rest-body]');
        const idField = container.querySelector('.sim-contract-id-field');
        const bodyHint = container.querySelector('[data-rest-body-hint]');
        const score = container.querySelector('[data-rest-score]');
        const checks = container.querySelector('[data-rest-checks]');
        const preview = container.querySelector('[data-rest-preview]');
        const feedback = container.querySelector('.sim-feedback');

        const updateBody = () => {
          if (!descriptions[methodSelect.value].bodyRequired) { bodyInput.value = ''; return; }
          if (!bodyInput.value.trim()) bodyInput.value = defaultBodies[resourceSelect.value];
        };
        const update = () => {
          const method = methodSelect.value;
          const resource = resourceSelect.value;
          const id = idInput.value.trim() || '1';
          const data = descriptions[method];
          const route = data.route(resource, id);
          const bodyText = bodyInput.value.trim();
          const hasBody = Boolean(bodyText);
          let jsonValid = true;
          if (hasBody) { try { JSON.parse(bodyText); } catch { jsonValid = false; } }
          const checksData = [
            ['Método + ruta', data.idRequired ? Boolean(idInput.value.trim()) : true, data.idRequired ? `La ruta usa ${route}.` : `La ruta apunta a la colección ${route}.`],
            ['Body JSON', data.bodyRequired ? hasBody && jsonValid : !hasBody, data.bodyRequired ? (jsonValid ? 'El body aporta los datos del recurso.' : 'El body tiene que ser JSON válido.') : 'Este método se suele enviar sin cuerpo.'],
            ['Respuesta', true, `La API puede responder ${data.status}.`]
          ];
          const validCount = checksData.filter(item => item[1]).length;
          score.textContent = `${validCount} / ${checksData.length}`;
          score.classList.toggle('is-complete', validCount === checksData.length);
          checks.innerHTML = checksData.map(([label, valid, detail]) => `<div class="sim-contract-check ${valid ? 'is-valid' : 'is-invalid'}"><span class="sim-contract-check-icon">${valid ? '✓' : '!'}</span><div><strong>${escapeHtml(label)}</strong><small>${escapeHtml(detail)}</small></div></div>`).join('');
          preview.innerHTML = `<div class="sim-http-card-heading"><span class="sim-eyebrow">PETICIÓN GENERADA</span><span class="sim-http-method">${escapeHtml(method === 'GET_ID' ? 'GET' : method)}</span></div><code class="sim-http-route">${escapeHtml(`${method === 'GET_ID' ? 'GET' : method} ${route}`)}</code><pre class="hljs-pre sim-contract-code">${escapeHtml(`${method === 'GET_ID' ? 'GET' : method} ${route}\n${data.bodyRequired ? 'Content-Type: application/json\n\n' + (bodyText || '(body pendiente)') : 'Accept: application/json\n\n(sin body)'}`)}</pre><p class="sim-result-note"><strong>${escapeHtml(data.label)}.</strong> ${escapeHtml(data.reason)}</p>`;
          idField.hidden = !data.idRequired;
          bodyHint.textContent = data.bodyRequired ? 'Obligatorio para crear o actualizar.' : 'Este método normalmente no necesita body.';
          container.dataset.contractExpected = String(validCount === checksData.length);
        };
        methodSelect.addEventListener('change', () => { updateBody(); update(); });
        resourceSelect.addEventListener('change', () => { bodyInput.value = ''; updateBody(); update(); });
        idInput.addEventListener('input', update);
        bodyInput.addEventListener('input', update);
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => {
          const valid = container.dataset.contractExpected === 'true';
          feedback.textContent = valid ? '✅ Contrato válido: método, ruta, entrada y respuesta son coherentes.' : '🔎 Revisa los indicadores: la ruta debe pedir lo que el método expresa y el body debe ser JSON válido cuando haga falta.';
          if (valid) this.award(container, 25, 'Contrato REST diseñado');
        });
        updateBody();
        update();
      });
  };

  labs.layerDecision = function () {
    this.mount('.sim-layer-decision-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🧭</span><div><h2>Decide la capa correcta</h2><p>Lee una responsabilidad y ubícala antes de escribir código.</p></div></header>
        <div class="sim-controls sim-form-grid"><label class="form-label">Fragmento<select class="form-select" data-layer-case><option value="0">@PostMapping + @RequestBody</option><option value="1">if (area > hectareas)</option><option value="2">findByMunicipio(String municipio)</option><option value="3">@Entity + @Column</option></select></label><label class="form-label">Tu respuesta<select class="form-select" data-layer-answer><option value="controller">Controller</option><option value="service">Service</option><option value="repository">Repository</option><option value="entity">Entity</option></select></label></div>
        <div class="sim-quiz-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Comprobar capa</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const cases = [
          ['@PostMapping + @RequestBody', 'controller', 'Habla el protocolo HTTP y recibe el JSON.'],
          ['if (area > hectareas)', 'service', 'Aplica una regla de negocio antes de guardar.'],
          ['findByMunicipio(String municipio)', 'repository', 'Define una forma de consultar persistencia.'],
          ['@Entity + @Column', 'entity', 'Describe cómo se mapea el objeto a una tabla.']
        ];
        const update = () => { const item = cases[Number(container.querySelector('[data-layer-case]').value)]; container.querySelector('.sim-quiz-output').innerHTML = `<strong class="sim-result-title">${escapeHtml(item[0])}</strong><p>¿Dónde vive este código?</p>`; };
        container.querySelector('[data-layer-case]').addEventListener('change', update);
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => {
          const item = cases[Number(container.querySelector('[data-layer-case]').value)];
          const valid = container.querySelector('[data-layer-answer]').value === item[1];
          container.querySelector('.sim-feedback').textContent = valid ? `✅ Correcto. ${item[2]}` : '🔁 Revisa la intención: HTTP, negocio, consulta o persistencia.';
          if (valid) this.award(container, 25, 'Responsabilidades por capa identificadas');
        });
        update();
      });
  };

  labs.beanLifecycle = function () {
    this.mount('.sim-bean-lifecycle-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🫘</span><div><h2>Viaje de un Bean</h2><p>Avanza para observar cómo Spring descubre, crea, conecta y usa una clase.</p></div></header>
        <div class="stepper-controls"><button class="btn btn-ghost" type="button" data-bean-step="prev">← Atrás</button><span data-bean-label></span><button class="btn btn-primary" type="button" data-bean-step="next">Siguiente →</button></div>
        <div class="sim-bean-stage" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Completar ciclo</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const stages = [
          ['1. Descubrir', '@Service le dice al escaneo de Spring que FincaService es candidato.', 'anotación'],
          ['2. Crear', 'Spring ejecuta el constructor y prepara la instancia.', 'constructor'],
          ['3. Inyectar', 'Entrega FincaRepository porque la dependencia existe en el contexto.', 'dependencia'],
          ['4. Usar', 'Una petición llama al Bean y este ejecuta su método.', 'runtime'],
          ['5. Destruir', 'Al apagar el contexto se liberan recursos y conexiones.', 'shutdown']
        ];
        let current = 0;
        const render = () => { const stage = stages[current]; container.querySelector('[data-bean-label]').textContent = `Paso ${current + 1} de ${stages.length}`; container.querySelector('.sim-bean-stage').innerHTML = `<strong>${escapeHtml(stage[0])}</strong><p>${escapeHtml(stage[1])}</p><span>${escapeHtml(stage[2])}</span>`; container.querySelector('[data-bean-step="prev"]').disabled = current === 0; container.querySelector('[data-bean-step="next"]').disabled = current === stages.length - 1; };
        container.querySelector('[data-bean-step="prev"]').addEventListener('click', () => { current = Math.max(0, current - 1); render(); });
        container.querySelector('[data-bean-step="next"]').addEventListener('click', () => { current = Math.min(stages.length - 1, current + 1); render(); });
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { const valid = current === stages.length - 1; container.querySelector('.sim-feedback').textContent = valid ? '✅ Bean completo: Spring controla su ciclo, tú defines su responsabilidad.' : '➡️ Avanza hasta destrucción para cerrar el ciclo.'; if (valid) this.award(container, 25, 'Ciclo de vida de Bean comprendido'); });
        render();
      });
  };

  labs.entityMapper = function () {
    this.mount('.sim-entity-mapper-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🧱</span><div><h2>Constructor de Entity y tabla</h2><p>Activa piezas del modelo y compara la clase Java con el SQL resultante.</p></div></header>
        <div class="sim-controls sim-choice-grid"><label><input type="checkbox" class="form-check-input" data-entity-part="id" checked /> id generado</label><label><input type="checkbox" class="form-check-input" data-entity-part="name" checked /> nombre obligatorio</label><label><input type="checkbox" class="form-check-input" data-entity-part="area" /> hectáreas positivas</label><label><input type="checkbox" class="form-check-input" data-entity-part="relation" /> relación con Cultivo</label></div>
        <div class="sim-code-pair" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Validar mapeo</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const update = () => {
          const has = part => container.querySelector(`[data-entity-part="${part}"]`).checked;
          const java = ['@Entity', '@Table(name = "fincas")', 'public class Finca {'];
          const sqlColumns = [];
          if (has('id')) { java.push('  @Id', '  @GeneratedValue(strategy = GenerationType.IDENTITY)', '  private Long id;'); sqlColumns.push('  id BIGSERIAL PRIMARY KEY'); }
          if (has('name')) { java.push('  @Column(nullable = false, length = 100)', '  private String nombre;'); sqlColumns.push('  nombre VARCHAR(100) NOT NULL'); }
          if (has('area')) { java.push('  @Positive', '  private Double hectareas;'); sqlColumns.push('  hectareas DOUBLE PRECISION CHECK (hectareas > 0)'); }
          if (has('relation')) { java.push('  @ManyToOne', '  private Cultivo cultivo;'); sqlColumns.push('  cultivo_id BIGINT REFERENCES cultivos(id)'); }
          java.push('}');
          const sql = ['CREATE TABLE fincas (', ...sqlColumns.map((line, index) => index === sqlColumns.length - 1 ? line : `${line},`), ');'];
          container.querySelector('.sim-code-pair').innerHTML = `<pre class="hljs-pre sim-code-output">${escapeHtml(java.join('\n'))}</pre><pre class="hljs-pre sim-code-output">${escapeHtml(sql.join('\n'))}</pre>`;
        };
        container.querySelectorAll('input').forEach(input => input.addEventListener('change', update));
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { const valid = container.querySelector('[data-entity-part="id"]').checked && container.querySelector('[data-entity-part="name"]').checked; container.querySelector('.sim-feedback').textContent = valid ? '✅ Mapeo mínimo válido: identidad + campo de negocio.' : '🔎 Una tabla necesita identificador y el campo que representa el dato principal.'; if (valid) this.award(container, 25, 'Entidad y tabla relacionadas'); });
        update();
      });
  };

  labs.dtoBoundary = function () {
    this.mount('.sim-dto-boundary-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🚪</span><div><h2>Frontera Entity → DTO</h2><p>Decide qué campos pueden salir por JSON y detecta exposiciones peligrosas.</p></div></header>
        <div class="sim-controls sim-choice-grid"><label><input type="checkbox" class="form-check-input" data-dto-field="id" checked /> id público</label><label><input type="checkbox" class="form-check-input" data-dto-field="nombre" checked /> nombre</label><label><input type="checkbox" class="form-check-input" data-dto-field="hectareas" checked /> hectáreas</label><label><input type="checkbox" class="form-check-input" data-dto-field="password" /> password sensible</label><label><input type="checkbox" class="form-check-input" data-dto-field="relation" /> Entity relacionada completa</label></div>
        <div class="sim-dto-boundary-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Revisar contrato</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const update = () => {
          const fields = [...container.querySelectorAll('[data-dto-field]:checked')].map(input => input.dataset.dtoField);
          const risky = fields.includes('password') || fields.includes('relation');
          const json = fields.length ? `{ ${fields.map(field => `"${field}": ...`).join(', ')} }` : '{ }';
          container.querySelector('.sim-dto-boundary-output').innerHTML = `<pre class="hljs-pre sim-code-output">${escapeHtml(`ResponseDTO → JSON\n${json}`)}</pre><p class="sim-result-note">${risky ? '⚠️ Revisa: no expongas secretos ni relaciones completas sin una razón.' : '✅ Superficie pública controlada.'}</p>`;
          container.dataset.dtoSafe = String(!risky);
        };
        container.querySelectorAll('input').forEach(input => input.addEventListener('change', update));
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { const valid = container.dataset.dtoSafe === 'true'; container.querySelector('.sim-feedback').textContent = valid ? '✅ El DTO protege la Entity y expone solo datos necesarios.' : '🔐 Quita password o la relación completa y usa un DTO específico.'; if (valid) this.award(container, 25, 'Frontera Entity-DTO comprendida'); });
        update();
      });
  };

  labs.responsibility = function () {
    this.mount('.sim-responsibility-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">⚙️</span><div><h2>Repository o Service</h2><p>Clasifica acciones reales del proyecto y evita poner reglas de negocio en la capa equivocada.</p></div></header>
        <div class="sim-controls sim-form-grid"><label class="form-label">Acción<select class="form-select" data-responsibility-case><option value="0">findByMunicipio("Vélez")</option><option value="1">validar área sembrada</option><option value="2">findById(id).orElseThrow(...)</option><option value="3">convertir Entity a ResponseDTO</option></select></label><label class="form-label">Pertenece a<select class="form-select" data-responsibility-answer><option value="repository">Repository</option><option value="service">Service</option></select></label></div>
        <div class="sim-quiz-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Comprobar decisión</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const cases = [
          ['findByMunicipio("Vélez")', 'repository', 'Es una consulta derivada de Spring Data.'],
          ['validar área sembrada', 'service', 'Es una regla que decide si el negocio permite guardar.'],
          ['findById(id).orElseThrow(...)', 'service', 'El Repository busca; el Service decide qué excepción lanzar.'],
          ['convertir Entity a ResponseDTO', 'service', 'El Service coordina la transformación de salida.']
        ];
        const update = () => { const item = cases[Number(container.querySelector('[data-responsibility-case]').value)]; container.querySelector('.sim-quiz-output').innerHTML = `<strong class="sim-result-title">${escapeHtml(item[0])}</strong><p>¿Quién debería ser responsable?</p>`; };
        container.querySelector('[data-responsibility-case]').addEventListener('change', update);
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { const item = cases[Number(container.querySelector('[data-responsibility-case]').value)]; const valid = container.querySelector('[data-responsibility-answer]').value === item[1]; container.querySelector('.sim-feedback').textContent = valid ? `✅ Correcto. ${item[2]}` : '🔁 Repository pregunta; Service decide y coordina.'; if (valid) this.award(container, 25, 'Responsabilidades Repository-Service diferenciadas'); });
        update();
      });
  };

  labs.crudBuilder = function () {
    this.mount('.sim-crud-builder-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🏭</span><div><h2>Generador mental de un CRUD</h2><p>Escribe una entidad y observa cómo se propaga por capas y rutas antes de ejecutar el generador.</p></div></header>
        <div class="sim-controls sim-form-grid"><label class="form-label">Entidad<input class="form-control" data-crud-entity value="Producto" /></label><label class="form-label">Campos <small>(uno por línea: nombre:Tipo)</small><textarea class="form-control" data-crud-fields rows="4">nombre:String
precio:Double
stock:Integer</textarea></label></div>
        <div class="sim-crud-builder-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Validar diseño</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const validTypes = ['String', 'Integer', 'Long', 'Double', 'Boolean'];
        const parse = () => container.querySelector('[data-crud-fields]').value.split(/[\n,]+/).map(value => value.trim()).filter(Boolean).map(value => { const [name, type] = value.split(':').map(part => part.trim()); return { name, type }; });
        const update = () => {
          const entity = container.querySelector('[data-crud-entity]').value.trim() || 'TuEntidad';
          const fields = parse();
          const validEntity = /^[A-Z][A-Za-z0-9]*$/.test(entity);
          const validFields = fields.length > 0 && fields.every(field => /^[a-z][A-Za-z0-9]*$/.test(field.name) && validTypes.includes(field.type));
          const fieldText = fields.map(field => `  ${field.type || '?'} ${field.name || '?'};`).join('\n') || '  // agrega al menos un campo';
          const routes = ['GET /api/' + entity.toLowerCase() + 's', 'GET /api/' + entity.toLowerCase() + 's/{id}', 'POST /api/' + entity.toLowerCase() + 's', 'PUT /api/' + entity.toLowerCase() + 's/{id}', 'DELETE /api/' + entity.toLowerCase() + 's'];
          const status = validEntity && validFields ? '✅ Diseño interpretable' : '🔎 Revisa PascalCase, nombres camelCase y tipos soportados.';
          container.querySelector('.sim-crud-builder-output').innerHTML = `<p class="sim-result-note">${status}</p><pre class="hljs-pre sim-code-output">Entity ${escapeHtml(entity)} {\n${escapeHtml(fieldText)}\n}\n\nRutas a implementar:\n${escapeHtml(routes.join('\n'))}\n\nCapas:\nEntity → Request/ResponseDTO → Repository → Service → Controller</pre>`;
          container.dataset.crudValid = String(validEntity && validFields);
        };
        container.querySelectorAll('input, textarea').forEach(input => input.addEventListener('input', update));
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { const valid = container.dataset.crudValid === 'true'; container.querySelector('.sim-feedback').textContent = valid ? '✅ Ya tienes el contrato mental para ejecutar generar-crud.ps1.' : '🛠️ Corrige la entidad o los campos antes de generar clases.'; if (valid) this.award(container, 40, 'Patrón CRUD proyectado'); });
        update();
      });
  };

  labs.exceptionPipeline = function () {
    this.mount('.sim-exception-pipeline-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🧯</span><div><h2>Ruta de una excepción</h2><p>Localiza dónde nace el error y cómo GlobalExceptionHandler lo convierte en JSON.</p></div></header>
        <div class="sim-controls"><label class="form-label">Escenario<select class="form-select" data-exception-case><option value="validation">@NotBlank falla</option><option value="notfound">id 9999 no existe</option><option value="business">área sembrada excesiva</option><option value="unexpected">error inesperado</option></select></label></div>
        <div class="sim-exception-pipeline-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Seguir la excepción</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const cases = {
          validation: ['Controller', 'MethodArgumentNotValidException', 'GlobalExceptionHandler', '400 + detalles por campo'],
          notfound: ['Service', 'ResourceNotFoundException', 'GlobalExceptionHandler', '404 + recurso e id'],
          business: ['Service', 'BusinessException', 'GlobalExceptionHandler', '422 + regla incumplida'],
          unexpected: ['cualquier capa', 'RuntimeException', 'handler genérico + logs', '500 + mensaje seguro']
        };
        const update = () => { const item = cases[container.querySelector('[data-exception-case]').value]; container.querySelector('.sim-exception-pipeline-output').innerHTML = `<div class="sim-flow sim-exception-flow"><span>${escapeHtml(item[0])}</span><b>→</b><span>${escapeHtml(item[1])}</span><b>→</b><span>${escapeHtml(item[2])}</span><b>→</b><span>${escapeHtml(item[3])}</span></div>`; };
        container.querySelector('[data-exception-case]').addEventListener('change', update);
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { const item = cases[container.querySelector('[data-exception-case]').value]; container.querySelector('.sim-feedback').textContent = `✅ Nace en ${item[0]}, se traduce en ${item[3]}.`; this.award(container, 25, 'Flujo global de excepciones comprendido'); });
        update();
      });
  };

  labs.relationBuilder = function () {
    this.mount('.sim-relation-builder-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🔗</span><div><h2>Constructor de relaciones JPA</h2><p>Decide si necesitas una tabla intermedia y evita ciclos al serializar JSON.</p></div></header>
        <div class="sim-controls sim-choice-grid"><label class="form-label">Relación<select class="form-select" data-relation-kind><option value="many-many">Finca ↔ Cultivo (N:M)</option><option value="one-many">Finca → Cultivos (1:N)</option></select></label><label><input type="checkbox" class="form-check-input" data-relation-attributes checked /> La relación tiene datos propios</label><label><input type="checkbox" class="form-check-input" data-relation-json checked /> Usar DTOs para el JSON</label></div>
        <div class="sim-relation-builder-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Validar relación</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const update = () => {
          const kind = container.querySelector('[data-relation-kind]').value;
          const attributes = container.querySelector('[data-relation-attributes]').checked;
          const dto = container.querySelector('[data-relation-json]').checked;
          const associative = kind === 'many-many' && attributes;
          const java = associative ? '@Entity FincaCultivo\n@ManyToOne Finca\n@ManyToOne Cultivo\nareaSembradaHa, fechaSiembra' : (kind === 'many-many' ? '@ManyToMany + @JoinTable\n(solo si la relación no tiene atributos propios)' : '@OneToMany(mappedBy = "finca")\nFinca contiene una colección de Cultivo');
          const warning = !dto ? '⚠️ Sin DTO puedes provocar ciclos o exponer demasiada información.' : (associative ? '✅ Entidad asociativa: la relación tiene identidad y atributos propios.' : '✅ El mapeo coincide con la decisión seleccionada.');
          container.querySelector('.sim-relation-builder-output').innerHTML = `<pre class="hljs-pre sim-code-output">${escapeHtml(java)}</pre><p class="sim-result-note">${escapeHtml(warning)}</p>`;
          container.dataset.relationValid = String(associative && dto);
        };
        container.querySelectorAll('select, input').forEach(input => input.addEventListener('change', update));
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { const valid = container.dataset.relationValid === 'true'; container.querySelector('.sim-feedback').textContent = valid ? '✅ Correcto: N:M con atributos propios se modela como FincaCultivo y se expone con DTO.' : '🔎 Para este laboratorio usa N:M + atributos propios + DTOs.'; if (valid) this.award(container, 30, 'Relación asociativa diseñada'); });
        update();
      });
  };

  labs.testPyramid = function () {
    this.mount('.sim-test-pyramid-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🧪</span><div><h2>Elige la prueba adecuada</h2><p>Relaciona una pregunta del sistema con el nivel de test que responde mejor.</p></div></header>
        <div class="sim-controls sim-form-grid"><label class="form-label">Pregunta<select class="form-select" data-test-case><option value="service">¿El Service lanza 404?</option><option value="controller">¿POST devuelve 201?</option><option value="integration">¿JPA guarda en PostgreSQL?</option><option value="validation">¿Un DTO inválido devuelve 400?</option></select></label><label class="form-label">Prueba<select class="form-select" data-test-answer><option value="unit">Unit test + Mockito</option><option value="web">MockMvc</option><option value="integration">Integración</option></select></label></div>
        <div class="sim-test-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Comprobar estrategia</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const cases = {
          service: ['unit', 'Unit test + Mockito', 'Aísla reglas del Service y simula el Repository.'],
          controller: ['web', 'MockMvc', 'Prueba la ruta HTTP, status y JSON sin abrir un navegador.'],
          integration: ['integration', 'Integración', 'Comprueba el contexto y la persistencia real o de prueba.'],
          validation: ['web', 'MockMvc', 'Envía JSON inválido y verifica HTTP 400 + detalles.']
        };
        const update = () => { const item = cases[container.querySelector('[data-test-case]').value]; container.querySelector('.sim-test-output').innerHTML = `<strong class="sim-result-title">${escapeHtml(item[1])}</strong><p>${escapeHtml(item[2])}</p>`; };
        container.querySelector('[data-test-case]').addEventListener('change', update);
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { const item = cases[container.querySelector('[data-test-case]').value]; const valid = container.querySelector('[data-test-answer]').value === item[0]; container.querySelector('.sim-feedback').textContent = valid ? `✅ Correcto: ${item[2]}` : '🔁 Piensa qué frontera quieres probar: método aislado, HTTP o persistencia.'; if (valid) this.award(container, 25, 'Estrategia de pruebas elegida'); });
        update();
      });
  };

  labs.promptLab = function () {
    this.mount('.sim-prompt-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🧠</span><div><h2>Constructor de prompts verificables</h2><p>Convierte una petición vaga a la IA en una tarea con contexto, restricciones y prueba.</p></div></header>
        <div class="sim-controls sim-form-grid"><label class="form-label">Objetivo<select class="form-select" data-prompt-goal><option value="explain">Explicar una clase</option><option value="debug">Diagnosticar un error</option><option value="test">Proponer un test</option><option value="design">Comparar diseños</option></select></label><label class="form-label">Capa<select class="form-select" data-prompt-layer><option>Service</option><option>Controller</option><option>Entity</option><option>Repository</option></select></label><label class="form-label">Evidencia<select class="form-select" data-prompt-evidence><option>archivo y código actual</option><option>stack trace y log</option><option>contrato HTTP</option><option>test que falla</option></select></label></div>
        <textarea class="form-control sim-prompt-output" data-prompt-output rows="7" readonly aria-label="Prompt generado"></textarea>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="generate">Generar prompt</button><button class="btn btn-ghost" type="button" data-sim-action="copy">Copiar</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const goalText = { explain: 'Explica la responsabilidad y el flujo de esta clase en tres niveles: principiante, técnico y caso real.', debug: 'Diagnostica el problema, separa causa raíz de síntomas y propone verificaciones antes de editar.', test: 'Propón un test unitario o web, explica qué frontera prueba y añade un caso límite.', design: 'Compara dos alternativas por complejidad, testabilidad, seguridad y mantenimiento.' };
        const update = () => { const goal = container.querySelector('[data-prompt-goal]').value; const layer = container.querySelector('[data-prompt-layer]').value; const evidence = container.querySelector('[data-prompt-evidence]').value; container.querySelector('[data-prompt-output]').value = `Estoy aprendiendo Spring Boot 3 con Java 21.\nCapa: ${layer}.\nEvidencia disponible: ${evidence}.\n\nObjetivo: ${goalText[goal]}\n\nRestricciones: conserva el patrón Controller → Service → Repository, no inventes APIs y señala cualquier supuesto.\nVerificación obligatoria: indica el comando, test o petición HTTP que demuestra la respuesta.`; };
        container.querySelectorAll('select').forEach(input => input.addEventListener('change', update));
        container.querySelector('[data-sim-action="generate"]').addEventListener('click', () => { update(); container.querySelector('.sim-feedback').textContent = '✅ Prompt listo: ahora verifica la respuesta con código, test o HTTP.'; this.award(container, 20, 'Prompt técnico construido'); });
        container.querySelector('[data-sim-action="copy"]').addEventListener('click', async () => { const output = container.querySelector('[data-prompt-output]'); try { await navigator.clipboard.writeText(output.value); container.querySelector('.sim-feedback').textContent = '📋 Prompt copiado.'; } catch { container.querySelector('.sim-feedback').textContent = 'Selecciona y copia el prompt manualmente.'; } });
        update();
      });
  };

  labs.hotReload = function () {
    this.mount('.sim-hot-reload-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🔥</span><div><h2>Hot-reload sin mitos</h2><p>Comprueba el flujo real: editar → compilar → detectar .class → reiniciar.</p></div></header>
        <label class="form-check"><input class="form-check-input" type="checkbox" data-hot-build checked /><span class="form-check-label">Auto-build del IDE activado</span></label>
        <div class="stepper-controls"><button class="btn btn-ghost" type="button" data-hot-step="prev">← Atrás</button><span data-hot-label></span><button class="btn btn-primary" type="button" data-hot-step="next">Siguiente →</button></div>
        <div class="sim-hot-stage" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Verificar flujo</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const stages = [
          ['Editar', 'Cambias un método en un archivo .java.', 'Ctrl+S'],
          ['Compilar', 'El IDE convierte el .java actualizado en .class.', 'Java: Build Automatically → ON'],
          ['Detectar', 'Spring DevTools observa el .class y registra el cambio.', 'poll-interval=2s'],
          ['Reiniciar', 'La aplicación reinicia el contexto sin volver a lanzar el comando.', 'Restarting due to changed file...'],
          ['Reflejar', 'El navegador puede recargar con LiveReload.', 'LiveReload server is running on port 35729']
        ];
        let current = 0;
        const render = () => { const stage = stages[current]; const build = container.querySelector('[data-hot-build]').checked; const blocked = current > 0 && !build; container.querySelector('[data-hot-label]').textContent = `Paso ${current + 1} de ${stages.length}`; container.querySelector('.sim-hot-stage').innerHTML = blocked ? '<strong class="status-error">⛔ Flujo detenido</strong><p>El IDE no compiló el .java; DevTools no puede detectar un cambio que aún no existe como .class.</p><span>Activa Auto-build y vuelve a avanzar.</span>' : `<strong>${escapeHtml(stage[0])}</strong><p>${escapeHtml(stage[1])}</p><span>${escapeHtml(stage[2])}</span>`; container.querySelector('[data-hot-step="prev"]').disabled = current === 0; container.querySelector('[data-hot-step="next"]').disabled = current === stages.length - 1 || blocked; };
        container.querySelector('[data-hot-build]').addEventListener('change', render);
        container.querySelector('[data-hot-step="prev"]').addEventListener('click', () => { current = Math.max(0, current - 1); render(); });
        container.querySelector('[data-hot-step="next"]').addEventListener('click', () => { current = Math.min(stages.length - 1, current + 1); render(); });
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => { const valid = container.querySelector('[data-hot-build]').checked && current === stages.length - 1; container.querySelector('.sim-feedback').textContent = valid ? '✅ Flujo correcto: guardar solo inicia el proceso; el auto-build produce el .class que DevTools detecta.' : '🔎 Activa auto-build y recorre todos los pasos hasta el log de LiveReload.'; if (valid) this.award(container, 30, 'Hot-reload real comprobado'); });
        render();
      });
  };

  labs.pagination = function () {
    this.mount('.sim-pagination-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">📄</span><div><h2>Visualizador de paginación</h2><p>Configura página, tamaño y orden. Observa el SQL y la respuesta JSON generados.</p></div></header>
        <div class="sim-controls sim-form-grid">
          <label class="form-label">Página<input class="form-control" type="number" min="0" value="0" data-pg-page /></label>
          <label class="form-label">Tamaño<select class="form-select" data-pg-size><option value="5">5</option><option value="10" selected>10</option><option value="20">20</option><option value="50">50</option></select></label>
          <label class="form-label">Ordenar por<select class="form-select" data-pg-sort><option value="nombre">nombre</option><option value="hectareas">hectareas</option><option value="municipio">municipio</option></select></label>
          <label class="form-label">Dirección<select class="form-select" data-pg-dir><option value="asc">ascendente</option><option value="desc">descendente</option></select></label>
        </div>
        <div class="sim-pg-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Comprobar SQL</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const TOTAL = 47;
        const update = () => {
          const page = Math.max(0, parseInt(container.querySelector('[data-pg-page]').value) || 0);
          const size = parseInt(container.querySelector('[data-pg-size]').value);
          const sort = container.querySelector('[data-pg-sort]').value;
          const dir = container.querySelector('[data-pg-dir]').value;
          const totalPages = Math.ceil(TOTAL / size);
          const offset = page * size;
          const startIdx = offset;
          const endIdx = Math.min(offset + size, TOTAL);
          const items = [];
          for (let i = startIdx; i < endIdx; i++) items.push(i + 1);
          const first = page === 0;
          const last = page >= totalPages - 1;
          container.querySelector('.sim-pg-output').innerHTML =
            '<div class="sim-pg-records"><p class="sim-pg-label">Registros en esta página</p><div class="sim-pg-grid">' +
            items.map(function (n) { return '<span class="sim-pg-item">' + n + '</span>'; }).join('') +
            '</div><small>Mostrando ' + (startIdx + 1) + '–' + endIdx + ' de ' + TOTAL + ' registros</small></div>' +
            '<div class="sim-pg-pages"><p class="sim-pg-label">Páginas</p><div class="sim-pg-page-nav">' +
            Array.from({ length: Math.min(totalPages, 10) }, function (_, i) {
              return '<button class="sim-pg-page-btn' + (i === page ? ' is-active' : '') + '" type="button" data-pg-goto="' + i + '">' + (i + 1) + '</button>';
            }).join('') +
            (totalPages > 10 ? '<span class="sim-pg-ellipsis">… ' + totalPages + '</span>' : '') +
            '</div></div>' +
            '<pre class="hljs-pre sim-code-output">' + escapeHtml(
              'GET /api/fincas/paginado?page=' + page + '&size=' + size + '&sort=' + sort + ',' + dir + '\n\n' +
              '-- SQL generado por Hibernate:\n' +
              'SELECT id, nombre, propietario, vereda, municipio, hectareas\n' +
              'FROM fincas\n' +
              'ORDER BY ' + sort + ' ' + dir.toUpperCase() + '\n' +
              'LIMIT ' + size + ' OFFSET ' + offset + ';\n\n' +
              '-- JSON de respuesta (Page<FincaResponseDTO>):\n' +
              '{\n' +
              '  "content": [ /* ' + items.length + ' FincaResponseDTO */ ],\n' +
              '  "totalElements": ' + TOTAL + ',\n' +
              '  "totalPages": ' + totalPages + ',\n' +
              '  "number": ' + page + ',\n' +
              '  "size": ' + size + ',\n' +
              '  "first": ' + first + ',\n' +
              '  "last": ' + last + '\n' +
              '}'
            ) + '</pre>';
        };
        container.querySelectorAll('input, select').forEach(function (el) { el.addEventListener('change', update); el.addEventListener('input', update); });
        container.querySelector('.sim-pg-output').addEventListener('click', function (event) {
          const btn = event.target.closest('[data-pg-goto]');
          if (btn) { container.querySelector('[data-pg-page]').value = btn.dataset.pgGoto; update(); }
        });
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => {
          container.querySelector('.sim-feedback').textContent = '✅ Pageable funciona: Spring lee la URL y genera LIMIT/OFFSET automáticamente.';
          labs.award(container, 35, 'Paginación comprendida');
        });
        update();
      });
  };

  labs.pageableFlow = function () {
    this.mount('.sim-pageable-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🔄</span><div><h2>Flujo de Pageable paso a paso</h2><p>Sigue cómo Spring transforma una URL en una query SQL paginada.</p></div></header>
        <div class="stepper-controls"><button class="btn btn-ghost" type="button" data-step="prev">← Atrás</button><span data-step-label></span><button class="btn btn-primary" type="button" data-step="next">Siguiente →</button></div>
        <div class="sim-pageable-stage" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Completar flujo</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const stages = [
          ['1. URL del cliente', 'GET /api/fincas/paginado?page=0&size=10&sort=nombre,asc', 'Petición HTTP'],
          ['2. Spring procesa', 'Convierte los query params en un objeto Pageable con page=0, size=10, Sort(ASC, "nombre").', 'PageRequest.of(0, 10, Sort.by("nombre").ascending())'],
          ['3. Controller recibe', 'El parámetro Pageable se inyecta automáticamente. No hay que parsear nada manualmente.', 'public Page<DTO> listarPaginado(Pageable pageable)'],
          ['4. Repository ejecuta', 'findAll(pageable) genera el SQL con LIMIT y OFFSET.', 'SELECT * FROM fincas ORDER BY nombre ASC LIMIT 10 OFFSET 0'],
          ['5. Page<T> responde', 'El JSON incluye content (los datos), totalPages, totalElements, number, size, first, last.', 'Page<FincaResponseDTO> → JSON estructurado']
        ];
        let current = 0;
        const render = function () {
          const stage = stages[current];
          container.querySelector('[data-step-label]').textContent = 'Paso ' + (current + 1) + ' de ' + stages.length;
          container.querySelector('.sim-pageable-stage').innerHTML = '<strong>' + escapeHtml(stage[0]) + '</strong><p>' + escapeHtml(stage[1]) + '</p><span>' + escapeHtml(stage[2]) + '</span>';
          container.querySelector('[data-step="prev"]').disabled = current === 0;
          container.querySelector('[data-step="next"]').disabled = current === stages.length - 1;
        };
        container.querySelector('[data-step="prev"]').addEventListener('click', () => { current = Math.max(0, current - 1); render(); });
        container.querySelector('[data-step="next"]').addEventListener('click', () => { current = Math.min(stages.length - 1, current + 1); render(); });
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => {
          const valid = current === stages.length - 1;
          container.querySelector('.sim-feedback').textContent = valid ? '✅ Flujo completo: URL → Pageable → Repository → SQL → Page<T>.' : '➡️ Avanza hasta el último paso para cerrar el flujo.';
          if (valid) labs.award(container, 30, 'Flujo Pageable comprendido');
        });
        render();
      });
  };

  labs.nPlusOne = function () {
    this.mount('.sim-n-plus-one-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🔎</span><div><h2>Detective N+1</h2><p>Compara cuántas queries se ejecutan con y sin JOIN FETCH para el mismo endpoint.</p></div></header>
        <div class="sim-controls sim-form-grid">
          <label class="form-label">Registros en finca_cultivo<select class="form-select" data-npo-records><option value="5">5</option><option value="20">20</option><option value="100">100</option></select></label>
          <label class="form-label">Estrategia<select class="form-select" data-npo-strategy><option value="lazy">FetchType.LAZY (sin JOIN FETCH)</option><option value="fetch">JOIN FETCH</option></select></label>
        </div>
        <div class="sim-npo-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Diagnosticar N+1</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const update = function () {
          const n = parseInt(container.querySelector('[data-npo-records]').value);
          const strategy = container.querySelector('[data-npo-strategy]').value;
          const isLazy = strategy === 'lazy';
          const queries = isLazy ? (1 + 2 * n) : 1;
          const ms = isLazy ? (queries * 3) : 8;
          let queriesHtml = '';
          if (isLazy) {
            queriesHtml = '<div class="sim-npo-query sim-npo-first"><code>1. SELECT * FROM finca_cultivo</code></div>';
            const show = Math.min(n, 5);
            for (let i = 0; i < show; i++) {
              queriesHtml += '<div class="sim-npo-query sim-npo-extra"><code>' + (i * 2 + 2) + '. SELECT * FROM fincas WHERE id=' + (i + 1) + '</code></div>';
              queriesHtml += '<div class="sim-npo-query sim-npo-extra"><code>' + (i * 2 + 3) + '. SELECT * FROM cultivos WHERE id=' + (i + 1) + '</code></div>';
            }
            if (n > 5) queriesHtml += '<div class="sim-npo-query sim-npo-more">... y ' + (2 * (n - 5)) + ' queries más</div>';
          } else {
            queriesHtml = '<div class="sim-npo-query sim-npo-first"><code>SELECT fc.*, f.*, c.*\nFROM finca_cultivo fc\nJOIN fincas f ON fc.finca_id = f.id\nJOIN cultivos c ON fc.cultivo_id = c.id</code></div>';
          }
          container.querySelector('.sim-npo-output').innerHTML =
            '<div class="sim-npo-result ' + (isLazy ? 'is-slow' : 'is-fast') + '">' +
            '<div class="sim-npo-stats"><span class="sim-npo-count">' + queries + ' quer' + (queries === 1 ? 'y' : 'ies') + ' SQL</span>' +
            '<span class="sim-npo-time">~' + ms + 'ms</span></div>' +
            '<div class="sim-npo-queries">' + queriesHtml + '</div></div>';
        };
        container.querySelectorAll('select').forEach(function (el) { el.addEventListener('change', update); });
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => {
          const strategy = container.querySelector('[data-npo-strategy]').value;
          container.querySelector('.sim-feedback').textContent = strategy === 'lazy'
            ? '🔴 N+1 detectado: usa JOIN FETCH en el Repository para resolverlo.'
            : '✅ JOIN FETCH resuelve el N+1: todas las relaciones en 1 query.';
          if (strategy === 'fetch') labs.award(container, 35, 'N+1 diagnosticado y resuelto');
        });
        update();
      });
  };

  labs.sqlGenerator = function () {
    this.mount('.sim-sql-generator-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🔬</span><div><h2>Comparador de enfoques JPA</h2><p>Selecciona un enfoque y compara el código Java con el SQL que genera.</p></div></header>
        <div class="sim-controls sim-form-grid">
          <label class="form-label">Enfoque<select class="form-select" data-sql-approach>
            <option value="derived">Derived Query (findByX)</option>
            <option value="jpql">@Query JPQL</option>
            <option value="native">@Query Native</option>
            <option value="criteria">Criteria API / Specification</option>
          </select></label>
        </div>
        <div class="sim-sql-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Comparar enfoques</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const approaches = {
          derived: {
            title: 'Derived Query Method',
            java: 'List<Finca> findByMunicipio(String municipio);',
            sql: 'SELECT * FROM fincas WHERE municipio = ?;',
            use: 'Filtro simple por un solo campo. Spring genera el SQL automáticamente.',
            limit: 'No soporta OR, ni BETWEEN, ni joins complejos.'
          },
          jpql: {
            title: '@Query con JPQL',
            java: '@Query("SELECT f FROM Finca f WHERE f.hectareas > :min AND f.municipio = :mun")\nList<Finca> findBySizeAndCity(@Param("min") Double min, @Param("mun") String mun);',
            sql: 'SELECT id, nombre, propietario, vereda, municipio, hectareas\nFROM fincas\nWHERE hectareas > ? AND municipio = ?;',
            use: 'Consultas con múltiples condiciones y JOINs. Orientado a nombres de Entity.',
            limit: 'Usa nombres de clase Java, no nombres de tabla SQL.'
          },
          native: {
            title: '@Query con SQL Nativo',
            java: '@Query(value = "SELECT * FROM fincas WHERE hectareas > :min", nativeQuery = true)\nList<Finca> findFincasWithMinHectareas(@Param("min") Double min);',
            sql: 'SELECT * FROM fincas WHERE hectareas > ?;',
            use: 'Funciones específicas de PostgreSQL (JSONB, arrays, window functions).',
            limit: 'No portable entre bases de datos. Pierdes las ventajas de Hibernate.'
          },
          criteria: {
            title: 'Criteria API + Specification',
            java: 'Specification<Finca> spec = (root, query, cb) -> {\n  List<Predicate> predicates = new ArrayList<>();\n  if (municipio != null)\n    predicates.add(cb.equal(root.get("municipio"), municipio));\n  if (hectareasMin != null)\n    predicates.add(cb.greaterThanOrEqualTo(root.get("hectareas"), hectareasMin));\n  return cb.and(predicates.toArray(new Predicate[0]));\n};\nrepository.findAll(spec);',
            sql: 'SELECT * FROM fincas WHERE municipio = ? AND hectareas >= ?;',
            use: 'Filtros dinámicos donde el usuario elige qué campos filtrar.',
            limit: 'Código más verboso. Requiere JpaSpecificationExecutor en el Repository.'
          }
        };
        const update = function () {
          var approach = approaches[container.querySelector('[data-sql-approach]').value];
          container.querySelector('.sim-sql-output').innerHTML =
            '<div class="sim-sql-compare">' +
            '<div class="sim-sql-panel"><p class="sim-sql-panel-label">Código Java</p><pre class="hljs-pre sim-code-output">' + escapeHtml(approach.java) + '</pre></div>' +
            '<div class="sim-sql-panel"><p class="sim-sql-panel-label">SQL generado por Hibernate</p><pre class="hljs-pre sim-code-output">' + escapeHtml(approach.sql) + '</pre></div>' +
            '</div>' +
            '<div class="sim-sql-context">' +
            '<p><strong>✅ Cuándo usar:</strong> ' + escapeHtml(approach.use) + '</p>' +
            '<p><strong>⚠️ Limitación:</strong> ' + escapeHtml(approach.limit) + '</p>' +
            '</div>';
        };
        container.querySelector('[data-sql-approach]').addEventListener('change', update);
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => {
          container.querySelector('.sim-feedback').textContent = '✅ Cada enfoque tiene su momento: Derived para lo simple, Criteria para lo dinámico.';
          if (typeof labs.award === 'function') labs.award(container, 30, 'Enfoques JPA comparados');
        });
        update();
      });
  };

  labs.poolMonitor = function () {
    this.mount('.sim-pool-monitor-container', `
      <article class="simulator-card">
        <header class="sim-header"><span class="sim-icon">🔌</span><div><h2>Monitor de pool de conexiones</h2><p>Simula carga concurrente y observa cómo HikariCP administra las conexiones.</p></div></header>
        <div class="sim-controls sim-form-grid">
          <label class="form-label">Requests simultáneos<input class="form-control" type="range" min="1" max="30" value="8" data-pool-requests style="width:100%" /></label>
          <label class="form-label">Perfil<select class="form-select" data-pool-profile><option value="dev">Desarrollo (pool: 5)</option><option value="prod">Producción (pool: 20)</option></select></label>
        </div>
        <div class="sim-pool-output" aria-live="polite"></div>
        <footer class="sim-footer"><button class="btn btn-primary" type="button" data-sim-action="check">Comprobar resiliencia</button><span class="sim-feedback"></span></footer>
      </article>`, function (container) {
        const update = function () {
          var requests = parseInt(container.querySelector('[data-pool-requests]').value);
          var isDev = container.querySelector('[data-pool-profile]').value === 'dev';
          var poolSize = isDev ? 5 : 20;
          var active = Math.min(requests, poolSize);
          var pending = Math.max(0, requests - poolSize);
          var idle = poolSize - active;
          var exhausted = pending > 0;
          var bars = '';
          for (var i = 0; i < poolSize; i++) {
            var cls = i < active ? 'is-active' : 'is-idle';
            bars += '<div class="sim-pool-bar-cell ' + cls + '"></div>';
          }
          container.querySelector('.sim-pool-output').innerHTML =
            '<div class="sim-pool-visual">' +
            '<div class="sim-pool-bars">' + bars + '</div>' +
            '<div class="sim-pool-legend">' +
            '<span class="sim-pool-legend-item"><span class="sim-pool-dot is-active"></span> Activas: ' + active + '</span>' +
            '<span class="sim-pool-legend-item"><span class="sim-pool-dot is-idle"></span> Idle: ' + idle + '</span>' +
            '<span class="sim-pool-legend-item"><span class="sim-pool-dot is-pending"></span> Esperando: ' + pending + '</span>' +
            '</div></div>' +
            (exhausted
              ? '<div class="sim-pool-warning"><strong class="status-error">⚠️ Pool agotado</strong><p>' + pending + ' requests están esperando una conexión. Si esperan más de pool_timeout, fallarán con error 500. Solución: reduce el pool_timeout o aumenta el pool (no más de 20 por instancia).</p></div>'
              : '<div class="sim-pool-ok"><strong class="status-ok">✅ Pool saludable</strong><p>Todas las requests tienen conexión disponible. ' + idle + ' conexiones en reposo dentro del pool.</p></div>');
        };
        container.querySelector('[data-pool-requests]').addEventListener('input', update);
        container.querySelector('[data-pool-profile]').addEventListener('change', update);
        container.querySelector('[data-sim-action="check"]').addEventListener('click', () => {
          var requests = parseInt(container.querySelector('[data-pool-requests]').value);
          var poolSize = container.querySelector('[data-pool-profile]').value === 'dev' ? 5 : 20;
          var exhausted = requests > poolSize;
          container.querySelector('.sim-feedback').textContent = exhausted
            ? '🔴 Pool agotado: necesitas más instancias de la API, no más conexiones por instancia.'
            : '✅ Resiliencia correcta: el pool absorbe la carga concurrente.';
          if (!exhausted && typeof labs.award === 'function') labs.award(container, 30, 'Pool de conexiones configurado');
        });
        update();
      });
  };

  const baseInit = labs.init.bind(labs);
  labs.init = function () {
    baseInit();
    this.restContract();
    this.layerDecision();
    this.beanLifecycle();
    this.entityMapper();
    this.dtoBoundary();
    this.responsibility();
    this.crudBuilder();
    this.exceptionPipeline();
    this.relationBuilder();
    this.testPyramid();
    this.promptLab();
    this.hotReload();
    this.pagination();
    this.pageableFlow();
    this.nPlusOne();
    this.sqlGenerator();
    this.poolMonitor();
  };
})();

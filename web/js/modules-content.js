/*
 * SSOT de la guía Spring Boot.
 * Las continuaciones modules-content-2..6.js completan este mismo objeto para
 * mantener cada archivo legible. El código Java que se enseña vive en
 * codeBlocks y se copia desde recursos/codigo-ejemplo/.
 */
const MODULES_CONTENT = {};

const codeBlock = (file, lang, title, code) => ({ file, lang, title, code });
const page = (title, number, desc, time, icon, html, codeBlocks = []) => ({
  title, number, desc, time, icon, html, codeBlocks
});
const moduleHero = (number, icon, title, desc, time, tags) => `
<div class="module-hero">
  <p class="module-number">${icon} ${number}</p>
  <h1>${title}</h1>
  <p class="hero-description">${desc}</p>
  <div class="module-meta"><span>⏱️ ${time}</span>${tags.map(tag => `<span>${tag}</span>`).join('')}</div>
</div>`;
const learningBox = (title, items) => `<section class="learning-box"><h2>✅ ${title}</h2><ul>${items.map(item => `<li>${item}</li>`).join('')}</ul></section>`;
const moduleFooter = (previous, next, nextTitle) => `<div class="module-nav-footer"><button class="btn btn-ghost" type="button" data-page="${previous}">← Anterior</button><button class="btn btn-primary" type="button" data-page="${next}">${nextTitle} →</button></div>`;

MODULES_CONTENT['m-setup-run'] = {
  codeBlocks: [
    codeBlock('recursos/codigo-ejemplo/.env.example', 'properties', 'Variables locales', `DB_HOST=localhost
DB_PORT=5434
DB_NAME=adso_fincas
DB_USER=postgres
DB_PASSWORD=CAMBIA_ESTA_CONTRASENA
JWT_SECRET=GENERA_UN_SECRETO_BASE64_DE_32_BYTES
JWT_EXPIRATION=86400000`),
    codeBlock('recursos/codigo-ejemplo/run-dev.ps1', 'powershell', 'Ejecutar en la carpeta del proyecto', `Copy-Item .env.example .env
# Completa DB_PASSWORD y genera JWT_SECRET como explica el README.
.\\run-dev.ps1`),
    codeBlock('recursos/codigo-ejemplo/pom.xml', 'xml', 'Dependencias mínimas para comenzar', `<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-web</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-devtools</artifactId>
  <optional>true</optional>
</dependency>`)
  ]
};

MODULES_CONTENT['m-setup-curls'] = {
  codeBlocks: [
    codeBlock('Guía de verificación — PowerShell', 'powershell', 'CRUD, errores y N:M', `# 1. GET: leer la semilla
curl.exe http://localhost:31026/api/fincas

# 2. POST: crear y guardar el id de la respuesta
curl.exe -X POST http://localhost:31026/api/fincas -H "Content-Type: application/json" -d '{"nombre":"La Aurora","propietario":"Ana","vereda":"El Centro","municipio":"Vélez","hectareas":6.5}'

# 3. PUT: actualizar la finca 1
curl.exe -X PUT http://localhost:31026/api/fincas/1 -H "Content-Type: application/json" -d '{"nombre":"La Aurora renovada","propietario":"Ana","vereda":"El Centro","municipio":"Vélez","hectareas":7.0}'

# 4. DELETE: eliminar la finca creada cuando ya conozcas su id
curl.exe -X DELETE http://localhost:31026/api/fincas/1

# 5. 400: el nombre está vacío y las hectáreas no son positivas
curl.exe -X POST http://localhost:31026/api/fincas -H "Content-Type: application/json" -d '{"nombre":"","propietario":"Ana","vereda":"El Centro","municipio":"Vélez","hectareas":-1}'

# 6. 404: el id no existe
curl.exe http://localhost:31026/api/fincas/9999

# 7. 422: la regla de negocio rechaza más área sembrada que la finca
curl.exe -X POST http://localhost:31026/api/finca-cultivos -H "Content-Type: application/json" -d '{"fincaId":1,"cultivoId":1,"areaSembradaHa":999.0,"fechaSiembra":"2026-03-15","temporada":"PRIMAVERA","estado":"ACTIVO"}'

# 8. N:M: asociar un cultivo que sí cabe en la finca
curl.exe -X POST http://localhost:31026/api/finca-cultivos -H "Content-Type: application/json" -d '{"fincaId":1,"cultivoId":1,"areaSembradaHa":5.0,"fechaSiembra":"2026-03-15","temporada":"PRIMAVERA","estado":"ACTIVO"}'`)
  ]
};

MODULES_CONTENT.m1 = page(
  'Mapa mental de Spring Boot', 'Módulo 1', 'Reconoce el problema, las herramientas y la estructura del proyecto antes de escribir código.', '55 min', '🧭',
  moduleHero('Módulo 1', '🧭', 'Mapa mental: de la idea al proyecto', 'Primero entiendes el sistema completo; después agregas una pieza a la vez.', '55 minutos', ['Spring Boot', 'Maven', 'PostgreSQL']) + `
<div class="content-container">
  <section class="concept-intro"><h2>¿Qué problema resuelve Spring Boot?</h2><p>Te da un punto de entrada para una aplicación Java, configura un servidor HTTP, descubre tus componentes y conecta tus clases con PostgreSQL. Tú decides las reglas del negocio; Spring se encarga de gran parte de la infraestructura repetitiva.</p></section>
  <section class="concept-map" aria-label="Mapa de herramientas del proyecto">
    <div class="concept-map-core"><span>🍃</span><strong>Spring Boot</strong><small>orquesta la aplicación</small></div>
    <div class="concept-map-branch branch-top"><b>Maven</b><small>dependencias y ciclo de build</small></div>
    <div class="concept-map-branch branch-right"><b>Spring Web</b><small>HTTP y REST</small></div>
    <div class="concept-map-branch branch-bottom"><b>Spring Data JPA</b><small>objetos ↔ tablas</small></div>
    <div class="concept-map-branch branch-left"><b>PostgreSQL</b><small>persistencia durable</small></div>
  </section>
  <section class="mental-contract"><h2>Tu mapa de carpetas</h2><div class="folder-tree"><div>📁 <strong>src/main/java/.../fincasapi</strong></div><div class="tree-indent">├── 📁 controller <span>recibe HTTP</span></div><div class="tree-indent">├── 📁 service <span>decide reglas</span></div><div class="tree-indent">├── 📁 repository <span>consulta datos</span></div><div class="tree-indent">├── 📁 entity <span>representa tablas</span></div><div class="tree-indent">├── 📁 dto <span>define el contrato JSON</span></div><div class="tree-indent">└── 📁 exception <span>uniforma errores</span></div></div></section>
  <section class="concept-intro">
    <h2>¿Por qué dividimos todo en capas y archivos separados?</h2>
    <p>En Spring Boot usamos arquitectura por capas para no mezclar responsabilidades. Cada tipo de archivo tiene una única tarea clara:</p>
    <ul class="numbered-list">
      <li><strong>Entity:</strong> Representa la estructura de una tabla en la base de datos (PostgreSQL). Solo le importa la persistencia.</li>
      <li><strong>Repository:</strong> Interfaz que habla con la base de datos para buscar, guardar o borrar Entities sin tener que escribir SQL manual.</li>
      <li><strong>Service:</strong> El "cerebro" de la aplicación. Contiene las reglas de negocio, validaciones lógicas complejas y orquesta las transacciones (<code>@Transactional</code>).</li>
      <li><strong>Controller:</strong> Es el "recepcionista" de la puerta HTTP. Recibe la petición JSON, delega el trabajo al Service y devuelve la respuesta final HTTP con su código (Ej. 201 Created).</li>
      <li><strong>DTO (Data Transfer Object):</strong> Clases que definen exactamente qué datos entran y salen en el JSON. Aislan la base de datos del exterior.</li>
    </ul>
    <p>Mantenerlos separados asegura que el código sea predecible: si la respuesta JSON debe cambiar, solo tocas el DTO y el Controller; la base de datos (Entity) sigue intacta.</p>
  </section>
  <div class="simulator-slot sim-initializr-container" data-simulator="initializr"></div>
  ${learningBox('Antes de avanzar puedes explicar', ['Qué aporta Spring Boot y qué aporta Maven.', 'Cuál es la diferencia entre código de aplicación y configuración.', 'Por qué el proyecto descargable será tu laboratorio, no una caja negra.'])}
  <div data-code-module="m1"></div>
  ${moduleFooter('welcome', 'm2', 'Módulo 2: REST y HTTP')}
</div>`,
  [
    codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/FincasApiApplication.java', 'java', 'Punto de entrada', `package co.sena.adso.fincasapi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class FincasApiApplication {
    public static void main(String[] args) {
        SpringApplication.run(FincasApiApplication.class, args);
    }
}`),
    codeBlock('recursos/codigo-ejemplo/src/main/resources/application-dev.properties', 'properties', 'Perfil de desarrollo y hot-reload', `spring.datasource.url=jdbc:postgresql://\${DB_HOST:localhost}:\${DB_PORT:5434}/\${DB_NAME:adso_fincas}
spring.jpa.hibernate.ddl-auto=validate
spring.flyway.enabled=true
spring.devtools.restart.enabled=true
spring.devtools.restart.poll-interval=2s
spring.devtools.restart.quiet-period=1s
spring.devtools.livereload.enabled=true
spring.devtools.livereload.port=35729`)
  ]
);

MODULES_CONTENT.m2 = page(
  'REST y HTTP', 'Módulo 2', 'Diseña rutas como contratos: recurso, método HTTP, entrada, salida y código de estado.', '60 min', '🌐',
  moduleHero('Módulo 2', '🌐', 'REST y HTTP: hablar con tu API', 'Una ruta no es solo una anotación: es un acuerdo entre quien solicita y quien responde.', '60 minutos', ['HTTP', 'JSON', 'REST']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>¿Por qué usamos REST y no cualquier URL?</h2>
    <p>En el pasado, se inventaban URLs como <code>/guardarFinca</code> o <code>/borrarFinca?id=5</code>. Esto era un caos porque cada API era distinta. <strong>REST</strong> es un estándar que nos dice: "Piensa en recursos (sustantivos), no en acciones (verbos)". La URL siempre es el recurso (<code>/api/fincas</code>) y la acción la define el Verbo HTTP (GET, POST, PUT, DELETE). Así, cualquier Frontend del mundo sabrá cómo usar tu API intuitivamente.</p>
    <h2>¿Por qué importan los Códigos de Estado (Status Codes)?</h2>
    <p>Si buscas una finca que no existe y el servidor devuelve un texto vacío con estado "200 OK", le está mintiendo al cliente. El código HTTP (ej. <strong>404 Not Found</strong>, <strong>201 Created</strong>, <strong>400 Bad Request</strong>) es la primera señal que lee el navegador o aplicación móvil para saber qué pasó, antes incluso de leer el JSON. Es el idioma universal de la web.</p>
  </section>
  <div class="rest-actions-grid">
    <div class="rest-action-card">
      <div class="rest-action-header"><span class="sim-http-method is-get">GET</span><code>/api/fincas</code></div>
      <h3>Listar Colección</h3>
      <p>¿Qué recursos existen?</p>
      <div class="rest-action-footer"><span>Respuesta típica:</span> <strong>200 OK + lista</strong></div>
    </div>
    <div class="rest-action-card">
      <div class="rest-action-header"><span class="sim-http-method is-get">GET</span><code>/api/fincas/{id}</code></div>
      <h3>Obtener Recurso</h3>
      <p>¿Cuál recurso necesito?</p>
      <div class="rest-action-footer"><span>Respuesta típica:</span> <strong>200 OK + objeto / 404</strong></div>
    </div>
    <div class="rest-action-card">
      <div class="rest-action-header"><span class="sim-http-method is-post">POST</span><code>/api/fincas</code></div>
      <h3>Crear Recurso</h3>
      <p>¿Qué datos nuevos llegan?</p>
      <div class="rest-action-footer"><span>Respuesta típica:</span> <strong>201 Created + objeto</strong></div>
    </div>
    <div class="rest-action-card">
      <div class="rest-action-header"><span class="sim-http-method is-put">PUT</span><code>/api/fincas/{id}</code></div>
      <h3>Actualizar Recurso</h3>
      <p>¿Qué cambió?</p>
      <div class="rest-action-footer"><span>Respuesta típica:</span> <strong>200 OK + objeto</strong></div>
    </div>
    <div class="rest-action-card">
      <div class="rest-action-header"><span class="sim-http-method is-delete">DELETE</span><code>/api/fincas/{id}</code></div>
      <h3>Eliminar Recurso</h3>
      <p>¿Qué recurso deja de existir?</p>
      <div class="rest-action-footer"><span>Respuesta típica:</span> <strong>204 No Content</strong></div>
    </div>
  </div>
  <div class="simulator-slot sim-request-container" data-simulator="request"></div>
  <div class="simulator-slot sim-rest-contract-container" data-simulator="rest-contract"></div>
  <section class="route-checklist"><h2>Checklist de una ruta</h2><div class="check-grid"><div><b>1. Verbo</b><span>¿GET, POST, PUT o DELETE?</span></div><div><b>2. Ruta</b><span>¿La URL identifica colección o recurso?</span></div><div><b>3. Entrada</b><span>¿Path, query o body JSON?</span></div><div><b>4. Salida</b><span>¿DTO y status correcto?</span></div></div></section>
  <div data-code-module="m2"></div>
  ${learningBox('Verificación en tu proyecto', ['Abre Swagger y localiza GET /api/hello.', 'Cambia el texto de la respuesta y prueba F5 o DevTools.', 'Explica por qué POST devuelve 201 y DELETE devuelve 204.'])}
  ${moduleFooter('m1', 'm3', 'Módulo 3: arquitectura')}
</div>`,
  [
    codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/controller/HelloController.java', 'java', 'Primer endpoint', `package co.sena.adso.fincasapi.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class HelloController {
    @GetMapping("/api/hello")
    public Map<String, String> hello() {
        return Map.of("mensaje", "Hola desde Spring Boot 3", "programa", "ADSO 2026");
    }
}`),
    codeBlock('requests.http', 'http', 'Probar sin salir del IDE', `GET http://localhost:31026/api/hello

### La ruta de colección
GET http://localhost:31026/api/fincas

### Crear un recurso
POST http://localhost:31026/api/fincas
Content-Type: application/json

{
  "nombre": "La Aurora",
  "propietario": "Ana",
  "vereda": "El Centro",
  "municipio": "Vélez",
  "hectareas": 6.5
}`)
  ]
);

window.MODULES = MODULES_CONTENT;


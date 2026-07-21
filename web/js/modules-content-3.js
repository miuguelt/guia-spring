/* SSOT continuation: persistence, entities, DTOs and validation. */

Object.assign(window.MODULES, {
  m5: page(
    'JPA y PostgreSQL: objetos que se vuelven registros', 'Módulo 5', 'Relaciona una clase Java con una tabla y entiende qué ocurre cuando guardas una entidad.', '75 min', '🗄️',
    moduleHero('Módulo 5', '🗄️', 'JPA: traducir entre dos mundos', 'JPA no es la base de datos: es el contrato que permite que Hibernate convierta operaciones sobre objetos en SQL.', '75 minutos', ['JPA', 'Hibernate', 'SQL']) + `
<div class="content-container">
  <section class="mapping-visual" aria-label="Mapeo de entidad a tabla"><div class="mapping-side"><span>☕</span><strong>Finca.java</strong><small>id, nombre, hectareas</small></div><div class="mapping-arrow">@Entity<br />↕ Hibernate</div><div class="mapping-side"><span>🗄️</span><strong>fincas</strong><small>id, nombre, hectareas</small></div></section>
  <div class="simulator-slot sim-jpa-container" data-simulator="jpa"></div>
  <div class="simulator-slot sim-entity-mapper-container" data-simulator="entity-mapper"></div>
  <section class="concept-intro">
    <h2>¿Por qué usamos JPA e Hibernate?</h2>
    <p>Para que Java hable con PostgreSQL normalmente tendrías que escribir cadenas de texto con SQL manual (usando JDBC), lo cual es tedioso y fácil de romper. <strong>JPA (Java Persistence API)</strong> son las reglas estándar que dicen "podemos mapear una Clase Java a una Tabla". <strong>Hibernate</strong> es la herramienta (el motor) que implementa esas reglas: toma tu entidad (ej. <code>Finca.java</code>) y la traduce de forma transparente y automática a sentencias SQL (INSERT, SELECT) sin que tú tengas que escribirlas.</p>
    <h2>El recorrido de <code>save()</code></h2><ol class="numbered-list"><li>El Service envía un objeto <code>Finca</code> al Repository.</li><li>El Repository delega el trabajo a Hibernate.</li><li>Hibernate lee la anotación <code>@Entity</code> y genera un <code>INSERT</code> o <code>UPDATE</code> en SQL nativo.</li><li>PostgreSQL ejecuta la orden y devuelve el ID generado.</li><li>El Service recibe el objeto con su ID, lo convierte a DTO, y el ciclo termina.</li></ol>
  </section>
  <div data-code-module="m5"></div>
  ${learningBox('Verificación en PostgreSQL', ['Abre V1__create_fincas_table.sql y encuentra las columnas.', 'Compara @Column(nullable = false) con NOT NULL.', 'Observa en el log el SQL producido por una petición POST.'])}
  ${moduleFooter('m4', 'm6', 'Módulo 6: DTO y validación')}
</div>`,
    [
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/entity/Finca.java', 'java', 'Fragmento de entidad persistente', `@Entity
@Table(name = "fincas")
public class Finca {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false)
    private Double hectareas;
}`),
      codeBlock('recursos/codigo-ejemplo/src/main/resources/db/migration/V1__create_fincas_table.sql', 'sql', 'Tabla equivalente', `CREATE TABLE fincas (
    id BIGSERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    propietario VARCHAR(100) NOT NULL,
    vereda VARCHAR(100) NOT NULL,
    municipio VARCHAR(100) NOT NULL,
    hectareas DOUBLE PRECISION NOT NULL
);`)
    ]
  ),

  m6: page(
    'DTOs, records y validación de entrada', 'Módulo 6', 'Protege el modelo interno y convierte datos inválidos en una respuesta 400 comprensible.', '70 min', '📦',
    moduleHero('Módulo 6', '📦', 'DTO: el contrato que sale y entra', 'La Entity representa persistencia; el DTO representa lo que una persona cliente necesita enviar o recibir.', '70 minutos', ['DTO', 'Records', 'Jakarta Validation']) + `
<div class="content-container">
  <section class="concept-intro">
    <h2>¿Por qué Request y Response en archivos separados?</h2>
    <p>Separamos <strong>FincaRequestDTO</strong> (lo que el cliente envía) de <strong>FincaResponseDTO</strong> (lo que el servidor devuelve) porque tienen propósitos distintos. Por ejemplo, al crear una Finca, el cliente no envía el <code>id</code> (la BD lo genera), pero el servidor sí lo devuelve. Separarlos respeta el <strong>Principio de Responsabilidad Única</strong>, evita enviar campos nulos y aclara el contrato de la API.</p>
    <h2>¿Por qué usamos <code>public record</code>?</h2>
    <p>Los <em>Records</em> (introducidos en Java 14) son clases inmutables perfectas para transportar datos. Nos evitan escribir getters, setters y constructores. Son concisos, seguros y hacen que el código sea mucho más limpio para los DTOs.</p>
  </section>
  <section class="dto-visual" aria-label="Separación entre entidad y DTO"><div class="dto-column"><h3>Entity</h3><p>id, campos internos, relaciones, metadatos</p><span>vive cerca de JPA</span></div><div class="dto-transform">fromEntity()<br />→</div><div class="dto-column dto-safe"><h3>ResponseDTO</h3><p>solo los campos públicos necesarios</p><span>viaja en JSON</span></div></section>
  <div class="simulator-slot sim-dto-container" data-simulator="dto"></div>
  <div class="simulator-slot sim-dto-boundary-container" data-simulator="dto-boundary"></div>
  <section class="validation-flow"><div><b>JSON llega</b><span>nombre: ""</span></div><i>→</i><div><b>@Valid inspecciona</b><span>@NotBlank falla</span></div><i>→</i><div><b>Advice responde</b><span>400 + detalle</span></div></section>
  <div data-code-module="m6"></div>
  ${learningBox('Regla de diseño', ['Nunca devuelvas una Entity si contiene información sensible o relaciones que no necesitas.', 'Las anotaciones de validación describen datos inválidos; las reglas de negocio siguen en Service.', 'El mensaje de error debe decir campo, problema y cómo corregirlo.'])}
  ${moduleFooter('m5', 'm7', 'Módulo 7: Repository y Service')}
</div>`,
    [
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/dto/FincaRequestDTO.java', 'java', 'Fragmento de DTO de entrada', `public record FincaRequestDTO(
    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100, message = "Máximo 100 caracteres")
    String nombre,

    @NotBlank(message = "El propietario es obligatorio")
    String propietario,

    @Positive(message = "Las hectáreas deben ser positivas")
    @NotNull(message = "Las hectáreas son obligatorias")
    Double hectareas
) {}`),
      codeBlock('recursos/codigo-ejemplo/src/main/java/co/sena/adso/fincasapi/dto/FincaResponseDTO.java', 'java', 'DTO de salida', `public record FincaResponseDTO(
    Long id,
    String nombre,
    String propietario,
    String vereda,
    String municipio,
    Double hectareas
) {
    public static FincaResponseDTO fromEntity(Finca entity) {
        return new FincaResponseDTO(
            entity.getId(), entity.getNombre(), entity.getPropietario(),
            entity.getVereda(), entity.getMunicipio(), entity.getHectareas()
        );
    }
}`)
    ]
  )
});

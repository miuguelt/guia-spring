/**
 * Ruta pedagógica de la guía Spring.
 * Datos declarativos: cada módulo produce una evidencia pequeña y transferible.
 */
(function exposeLearningPath(global) {
  const activities = {
    m1: {
      stage: '1 · Orientar',
      mode: 'core',
      exercise: {
        title: 'Dibuja el recorrido antes de programar',
        steps: [
          'Elige una petición del proyecto y escribe quién la inicia.',
          'Ordena Controller, Service, Repository y PostgreSQL.',
          'Anota qué responsabilidad no debe asumir cada capa.'
        ],
        evidence: {
          prompt: 'Explica el recorrido con tus palabras y señala una responsabilidad que estaba mezclada o no entendías.',
          minCharacters: 80
        },
        criterion: 'La explicación conserva el orden de ida y regreso y asigna una responsabilidad concreta a cada capa.',
        transfer: 'Repite el mapa con el recurso principal de una aplicación que quieras construir, no con Finca.'
      },
      industrySignal: 'Comunicar arquitectura y límites de responsabilidad aparece antes que elegir patrones avanzados.'
    },
    m2: {
      stage: '1 · Orientar',
      mode: 'core',
      exercise: {
        title: 'Escribe un contrato HTTP comprobable',
        steps: [
          'Escoge un recurso de tu dominio y define una ruta de colección.',
          'Añade entrada, salida y código de éxito.',
          'Provoca un caso 400 o 404 y describe cómo lo reconocerá el cliente.'
        ],
        evidence: {
          prompt: 'Registra método, ruta, JSON mínimo, estado de éxito y un error esperado. Justifica por qué esos estados son correctos.',
          minCharacters: 100
        },
        criterion: 'La ruta usa sustantivos, el verbo HTTP expresa la operación y los estados no dependen de leer un mensaje informal.',
        transfer: 'Agrega el contrato a requests.http o a la documentación de la API propia que usarás como portafolio.'
      },
      industrySignal: 'APIs REST, contratos claros y depuración HTTP siguen siendo base común en vacantes Java de Colombia.'
    },
    m3: {
      stage: '1 · Orientar',
      mode: 'core',
      exercise: {
        title: 'Clasifica decisiones por capa',
        steps: [
          'Localiza una anotación HTTP, una regla con if y una operación de datos.',
          'Asigna cada fragmento a Controller, Service o Repository.',
          'Mueve en tu propuesta el fragmento que esté en la capa incorrecta.'
        ],
        evidence: {
          prompt: 'Describe tres fragmentos, su capa correcta y el problema que evitarías al separarlos.',
          minCharacters: 90
        },
        criterion: 'HTTP queda en Controller, la decisión de negocio en Service y la consulta o persistencia en Repository.',
        transfer: 'Usa la misma clasificación al revisar una aplicación anterior y registra una mejora pequeña, no una reescritura total.'
      },
      industrySignal: 'Código mantenible, SOLID y límites claros son señales repetidas en perfiles backend y full stack.'
    },
    m4: {
      stage: '1 · Orientar',
      mode: 'core',
      exercise: {
        title: 'Reemplaza una pieza real por una pieza de prueba',
        steps: [
          'Mira un Service y anota de qué otra clase depende para trabajar (casi siempre un Repository).',
          'Crea el Service en una prueba pasándole por el constructor un mock: una pieza falsa que responde lo que tú le digas.',
          'Comprueba una decisión del Service sin arrancar el servidor ni PostgreSQL.'
        ],
        evidence: {
          prompt: 'Explica qué pieza reemplazaste, qué comportamiento pudiste probar aislado y por qué recibirla por el constructor fue lo que lo permitió.',
          minCharacters: 100
        },
        criterion: 'La prueba crea el Service con new y le entrega sus dependencias; no usa @Autowired sobre atributos, porque eso impide reemplazarlos.',
        transfer: 'Diseña el primer Service de tu propio tema recibiendo sus dependencias por el constructor, para poder probarlo antes de conectarlo a la base de datos.'
      },
      industrySignal: 'Inyección explícita y pruebas aisladas reducen acoplamiento y facilitan revisión, mantenimiento y automatización.'
    },
    m5: {
      stage: '2 · Construir',
      mode: 'core',
      exercise: {
        title: 'Crea una migración que funcione desde cero',
        steps: [
          'Define tabla, claves, restricciones e índice para un recurso pequeño.',
          'Escribe una migración Flyway con nombre versionado.',
          'Arranca contra una base limpia y confirma que Hibernate valida el esquema.'
        ],
        evidence: {
          prompt: 'Registra el nombre de la migración, las restricciones elegidas y la evidencia del arranque desde una base vacía.',
          minCharacters: 100
        },
        criterion: 'La estructura nace de la migración y ddl-auto valida; el esquema no depende de cambios implícitos durante desarrollo.',
        transfer: 'Crea la primera migración del dominio propio y documenta cómo recuperar un fallo sin borrar datos de otra persona.'
      },
      industrySignal: 'SQL, PostgreSQL y cambios de esquema reproducibles son una base más durable que memorizar anotaciones JPA.'
    },
    m6: {
      stage: '2 · Construir',
      mode: 'core',
      exercise: {
        title: 'Rompe el contrato con datos límite',
        steps: [
          'Envía un campo obligatorio vacío y un valor fuera de rango.',
          'Relaciona cada rechazo con una restricción del DTO de entrada.',
          'Verifica que la respuesta no exponga Entity ni detalles internos.'
        ],
        evidence: {
          prompt: 'Copia dos casos inválidos, el estado recibido y el cambio que haría más útil el mensaje para quien consume la API.',
          minCharacters: 100
        },
        criterion: 'Los datos inválidos reciben 400 con campo y razón; el contrato de salida sigue separado del modelo persistente.',
        transfer: 'Diseña RequestDTO y ResponseDTO distintos para un recurso propio y prueba una frontera real del dominio.'
      },
      industrySignal: 'Validación, contratos estables y mensajes accionables son parte de seguridad y calidad, no decoración del endpoint.'
    },
    m7: {
      stage: '2 · Construir',
      mode: 'core',
      exercise: {
        title: 'Ubica una regla y su transacción',
        steps: [
          'Formula una regla que involucre al menos una consulta y una decisión.',
          'Implementa la decisión en Service y deja Repository declarativo.',
          'Prueba el camino permitido y el rechazado.'
        ],
        evidence: {
          prompt: 'Explica la regla, qué consulta necesita, dónde empieza la transacción y qué prueba demuestra el rechazo.',
          minCharacters: 100
        },
        criterion: 'La regla no vive en Controller ni en un método derivado del Repository y ambos caminos tienen resultado observable.',
        transfer: 'Agrega una regla pequeña a tu dominio, como unicidad, capacidad o transición de estado, antes de sumar más endpoints.'
      },
      industrySignal: 'El valor de un backend está en reglas consistentes y transacciones comprensibles, no solo en CRUD generado.'
    },
    m8: {
      stage: '2 · Construir',
      mode: 'core',
      exercise: {
        title: 'Replica un slice sin copiar Finca',
        steps: [
          'Elige un recurso diferente y define una regla propia.',
          'Construye Entity, migración, DTOs, Repository, Service y Controller.',
          'Ejecuta crear, consultar, actualizar, eliminar y un error.'
        ],
        evidence: {
          prompt: 'Resume el recurso, la regla, los archivos creados y las cinco comprobaciones ejecutadas. Incluye un límite todavía pendiente.',
          minCharacters: 140
        },
        criterion: 'El slice funciona de extremo a extremo, conserva responsabilidades y contiene al menos una decisión que no existía en el ejemplo.',
        transfer: 'Este slice se convierte en el núcleo de tu API de portafolio y en la entrada obligatoria para las extensiones de la guía.'
      },
      industrySignal: 'Una aplicación pequeña, ejecutable y explicable demuestra más que una lista extensa de tecnologías sin integración.'
    },
    m9: {
      stage: '3 · Verificar',
      mode: 'core',
      exercise: {
        title: 'Diseña un error que ayude a recuperarse',
        steps: [
          'Provoca 400, 404 y una regla de negocio rechazada.',
          'Compara status, código estable, detalle y campos.',
          'Elimina del mensaje cualquier dato interno o excepción sensible.'
        ],
        evidence: {
          prompt: 'Registra el contrato de error elegido y explica qué puede decidir el cliente con cada campo sin leer logs del servidor.',
          minCharacters: 100
        },
        criterion: 'Cada familia de error tiene estado coherente, estructura estable y una acción posible sin filtrar información sensible.',
        transfer: 'Usa el mismo formato en el recurso propio y agrega una prueba web que impida regresar a mensajes inconsistentes.'
      },
      industrySignal: 'Diagnóstico, soporte y seguridad dependen de errores consistentes y logs útiles, especialmente en sistemas distribuidos.'
    },
    m10: {
      stage: '3 · Verificar',
      mode: 'core',
      exercise: {
        title: 'Delimita acceso y secretos',
        steps: [
          'Clasifica rutas públicas y protegidas con una razón.',
          'Prueba una petición sin token, con token inválido y con token válido.',
          'Confirma que claves y contraseñas vienen del entorno y no del repositorio.'
        ],
        evidence: {
          prompt: 'Haz una tabla de ruta contra quién puede entrar, anota los tres resultados que obtuviste y explica de dónde toma sus contraseñas y claves la aplicación en cada entorno.',
          minCharacters: 120
        },
        criterion: 'La política usa mínimo privilegio, responde 401/403 de forma predecible y no expone valores sensibles en código o mensajes.',
        transfer: 'Define una política mínima para tu API antes de agregar roles, OAuth o un proveedor de identidad que el proyecto no necesite.'
      },
      industrySignal: 'Spring Security y prácticas de seguridad aparecen de forma consistente en perfiles Java intermedios y avanzados.'
    },
    m11: {
      stage: '3 · Verificar',
      mode: 'core',
      exercise: {
        title: 'Haz fallar una prueba antes de corregir',
        steps: [
          'Escribe una prueba para una regla o respuesta que aún no cumple.',
          'Confirma que falla por la razón esperada.',
          'Implementa el cambio mínimo y ejecuta toda la suite.'
        ],
        evidence: {
          prompt: 'Registra nombre de la prueba, fallo inicial, cambio mínimo y resultado final de la suite. Señala qué regresión evita.',
          minCharacters: 120
        },
        criterion: 'La prueba expresa comportamiento visible, falla antes del cambio y permanece como protección automatizada después.',
        transfer: 'Añade el comando de pruebas al README y prepara un pipeline que lo ejecute en cada propuesta de cambio.'
      },
      industrySignal: 'JUnit, Mockito, integración continua y revisión de código son habilidades base incluso en vacantes Java junior.'
    },
    m12: {
      stage: '4 · Extender',
      mode: 'extension',
      exercise: {
        title: 'Conecta un cliente sin filtrar detalles internos',
        steps: [
          'Consume una ruta de lista y una de creación desde el frontend.',
          'Representa loading, vacío, éxito y error recuperable.',
          'Confirma que el cliente solo conoce DTOs y contrato HTTP.'
        ],
        evidence: {
          prompt: 'Describe el flujo del cliente, los cuatro estados visibles y un cambio de backend que no debería romper la interfaz.',
          minCharacters: 100
        },
        criterion: 'La interfaz no asume la estructura de Entity, conserva la entrada del usuario al fallar y ofrece una acción de recuperación.',
        transfer: 'Integra React o Angular solo si tu producto necesita interfaz; una API documentada sigue siendo un entregable válido.'
      },
      industrySignal: 'Perfiles full stack combinan Spring con React o Angular, pero el contrato desacoplado sigue siendo el punto de unión.'
    },
    m13: {
      stage: '4 · Extender',
      mode: 'extension',
      exercise: {
        title: 'Pon un límite observable a una colección',
        steps: [
          'Genera suficientes registros para que una lista completa deje de ser razonable.',
          'Solicita una página con tamaño y orden explícitos.',
          'Comprueba límites para tamaño negativo, excesivo y página inexistente.'
        ],
        evidence: {
          prompt: 'Registra el contrato de paginación, el límite máximo y qué cambia para el cliente cuando no hay resultados.',
          minCharacters: 90
        },
        criterion: 'El servidor impone un tamaño razonable y devuelve metadatos sin convertir la ausencia de resultados en un error técnico.',
        transfer: 'Aplica paginación al recurso con crecimiento real; no la agregues a catálogos pequeños que siempre caben en memoria.'
      },
      industrySignal: 'Escalabilidad empieza con límites y medición; no requiere dividir la aplicación en microservicios.'
    },
    m14: {
      stage: '4 · Extender',
      mode: 'extension',
      exercise: {
        title: 'Cuenta las consultas antes de decir que está lento',
        steps: [
          'Activa en el archivo de configuración que se muestre el SQL en la consola.',
          'Lista un recurso con sus relaciones y cuenta cuántas consultas salieron: si son una por cada fila, ese es el problema N+1.',
          'Prueba una de las tres soluciones —fetch join, entity graph o traer solo los campos en un DTO— y vuelve a contar.'
        ],
        evidence: {
          prompt: 'Anota cuántas consultas salían antes y cuántas después, explica por qué se multiplicaban y qué límite tiene la solución que elegiste.',
          minCharacters: 100
        },
        criterion: 'El número de consultas baja en el caso que mediste, y la mejora no esconde una lista sin paginar ni carga relaciones que nadie pidió.',
        transfer: 'Mide una consulta de tu propio tema y guarda el antes y el después: esa comparación es tu decisión de rendimiento, revisable por otra persona.'
      },
      industrySignal: 'Rendimiento y depuración SQL diferencian una API demostrativa de una aplicación que puede operar con datos reales.'
    },
    m15: {
      stage: '4 · Extender',
      mode: 'extension',
      exercise: {
        title: 'Construye un filtro combinable y seguro',
        steps: [
          'Elige dos filtros opcionales con tipos y límites claros.',
          'Compón la consulta sin concatenar SQL del usuario.',
          'Prueba ningún filtro, uno, ambos y un valor inválido.'
        ],
        evidence: {
          prompt: 'Describe los filtros, la estrategia de composición y los cuatro casos probados. Explica cómo evitas consultas inseguras.',
          minCharacters: 110
        },
        criterion: 'La consulta mantiene tipado, parámetros seguros y comportamiento predecible al combinar o omitir filtros.',
        transfer: 'Añade solo filtros que respondan a una búsqueda real del usuario y conserva ejemplos en requests.http.'
      },
      industrySignal: 'Consultas mantenibles, seguridad de datos y capacidad de diagnóstico son más transferibles que memorizar una API específica.'
    },
    m16: {
      stage: '4 · Extender',
      mode: 'extension',
      exercise: {
        title: 'Mide antes de pedir más servidor',
        steps: [
          'Abre el endpoint de salud (health) y una métrica útil mientras la API atiende varias peticiones seguidas.',
          'Escribe una sospecha que se pueda comprobar con números, por ejemplo: “se demora porque solo hay 10 conexiones disponibles a la base”.',
          'Cambia un solo valor, repite la medición y decide si la mejora fue real o fue casualidad.'
        ],
        evidence: {
          prompt: 'Anota qué mediste, qué sospechabas, qué cambiaste y la comparación de números. Di también qué dato te faltaría antes de llevar esto a la nube.',
          minCharacters: 110
        },
        criterion: 'La decisión se apoya en salud, métricas o tiempos medidos; no agrega recursos ni complejidad sin haber visto dónde estaba el tapón.',
        transfer: 'Escribe un runbook corto de tu API —qué revisar cuando falla y en qué orden— y deja nube, contenedores y Kubernetes para cuando tengas una necesidad medida.'
      },
      industrySignal: 'Cloud, DevOps, Docker y Kubernetes son demandados, pero requieren observabilidad y operación básica para aportar valor.'
    },
    'ia-development': {
      stage: '5 · Evolucionar',
      mode: 'extension',
      exercise: {
        title: 'Usa IA con una prueba y una decisión humana',
        steps: [
          'Formula una tarea pequeña con contexto, restricciones y criterio.',
          'Pide una propuesta sin compartir secretos ni datos personales.',
          'Ejecuta pruebas, revisa el diff y registra qué aceptas o corriges.'
        ],
        evidence: {
          prompt: 'Registra propósito, contexto enviado, verificación ejecutada, riesgo detectado y decisión final bajo tu responsabilidad.',
          minCharacters: 120
        },
        criterion: 'La salida de IA queda limitada por una prueba o criterio independiente y la bitácora distingue propuesta de decisión.',
        transfer: 'Incluye una bitácora humano-IA en tu repositorio y usa IA para acortar retroalimentación, no para omitir comprensión.'
      },
      industrySignal: 'El uso de IA gana valor cuando mejora pruebas, documentación y revisión sin desplazar seguridad, criterio ni autoría.'
    }
  };

  global.SPRING_LEARNING_PATH = Object.freeze({
    version: '2.0.0',
    strategy: 'monolith-first',
    activities
  });
})(window);

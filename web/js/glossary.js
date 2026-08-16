/**
 * Catálogo de vocabulario de la guía. Datos declarativos y única fuente de
 * verdad: el diccionario del inicio y las ayudas por módulo se generan de aquí.
 * Cada término conserva su nombre técnico y agrega significado y motivo.
 */
(function exposeGlossary(global) {
  const terms = [
    {
      id: 'portafolio-evidencias',
      name: 'Portafolio de evidencias',
      plain: 'El archivo o carpeta donde reúnes las pruebas de lo que hiciste: qué construiste, cómo lo probaste y cómo cualquiera puede comprobarlo.',
      why: 'Es lo que entregas y sustentas; el botón “Descargar mi portafolio” arma el borrador por ti.'
    },
    {
      id: 'evidencia',
      name: 'Evidencia',
      plain: 'Algo que otra persona puede ver y verificar sin creerte: un comando y su salida, una captura, un enlace, un commit, una prueba en verde.',
      why: '“Lo hice” no es evidencia; “aquí está el resultado y así se repite” sí lo es.'
    },
    {
      id: 'dominio',
      name: 'Dominio',
      plain: 'El tema del que trata tu programa: fincas y cultivos en el ejemplo; inventario, citas médicas o transporte en el tuyo. “Dominio propio” significa tu tema, no el de la guía.',
      why: 'Copiar Fincas demuestra que sigues pasos; cambiar de dominio demuestra que entendiste.'
    },
    {
      id: 'api',
      name: 'API',
      plain: 'La puerta de entrada de tu programa para que otros programas, como una app móvil o una página web, le pidan datos o acciones.',
      why: 'Tu producto final es una API, no una pantalla.'
    },
    {
      id: 'endpoint',
      name: 'Endpoint',
      plain: 'Cada dirección concreta de esa puerta, con su verbo: GET /api/fincas lista fincas y POST /api/fincas crea una.',
      why: 'Es la unidad que pruebas con Postman, curl o requests.http.'
    },
    {
      id: 'contrato-http',
      name: 'Contrato HTTP',
      plain: 'El acuerdo escrito de qué recibe y qué devuelve cada endpoint, incluidos los errores: 201 al crear, 400 si el dato viene mal, 404 si no existe.',
      why: 'Si el contrato está claro, el frontend puede avanzar sin esperar a que termines.'
    },
    {
      id: 'slice-vertical',
      name: 'Slice vertical',
      plain: 'Una sola funcionalidad terminada de punta a punta —petición, controlador, regla, base de datos y respuesta— en vez de media aplicación por capas.',
      why: 'Una rebanada completa se puede probar y mostrar; cinco capas a medias, no.'
    },
    {
      id: 'capas',
      name: 'Controller, Service y Repository',
      plain: 'Las tres capas del recorrido: Controller recibe y responde por HTTP, Service decide con las reglas del negocio y Repository consulta o guarda en la base de datos.',
      why: 'Cuando cada decisión vive en su capa, puedes cambiar una sin romper las otras.'
    },
    {
      id: 'dto',
      name: 'DTO',
      plain: 'Objeto que solo transporta datos entre tu API y quien la consume (Data Transfer Object). Lo que entra y sale no es la tabla de la base de datos.',
      why: 'Evita exponer tu modelo interno y te deja cambiarlo sin romper a los clientes.'
    },
    {
      id: 'migracion',
      name: 'Migración',
      plain: 'Archivo con el SQL que crea o cambia la base de datos, numerado y guardado en el repositorio; en esta guía las maneja Flyway.',
      why: 'Permite que cualquiera levante la misma base desde cero, sin instrucciones habladas.'
    },
    {
      id: 'suite-pruebas',
      name: 'Suite de pruebas',
      plain: 'El conjunto de pruebas automáticas que se ejecutan con un solo comando (mvnw test) y te dicen si algo se dañó.',
      why: 'Es la diferencia entre “a mí me sirve” y “se puede comprobar”.'
    },
    {
      id: 'regresion',
      name: 'Regresión',
      plain: 'Algo que ya funcionaba y se dañó por un cambio nuevo, casi siempre sin que nadie se diera cuenta.',
      why: 'Las pruebas existen sobre todo para atrapar esto antes que el usuario.'
    },
    {
      id: 'reproducible',
      name: 'Reproducible',
      plain: 'Que otra persona, en otro computador, obtiene el mismo resultado siguiendo tus pasos escritos.',
      why: 'Criterio de varios entregables: si necesita que estés al lado explicando, no es reproducible.'
    },
    {
      id: 'observable',
      name: 'Observable o medible',
      plain: 'Que se puede ver o medir: un código de estado, un tiempo en milisegundos, un número de consultas. No es una opinión.',
      why: '“Quedó más rápido” no sirve; “bajó de 40 a 3 consultas” sí.'
    },
    {
      id: 'bitacora',
      name: 'Bitácora',
      plain: 'Registro corto con fecha de qué hiciste, qué falló, qué cambiaste y cómo lo verificaste.',
      why: 'Es la evidencia de tu proceso, no solo del resultado final.'
    },
    {
      id: 'transferir',
      name: 'Transferir',
      plain: 'Repetir lo aprendido en tu propio proyecto, sin la guía al lado y con tus propias decisiones.',
      why: 'Cada módulo termina con esto porque es lo que demuestra aprendizaje real.'
    },
    {
      id: 'criterio-calidad',
      name: 'Criterio de calidad',
      plain: 'La frase que define cuándo tu práctica “quedó bien”. La lees antes de marcar el módulo como completado.',
      why: 'Te deja autoevaluarte con la misma vara con la que te van a calificar.'
    },
    {
      id: 'inyeccion-dependencias',
      name: 'Inyección de dependencias',
      plain: 'En vez de que una clase cree por dentro lo que necesita, se lo entregas por el constructor y Spring se encarga de pasárselo.',
      why: 'Así puedes reemplazar esa pieza en una prueba sin levantar la base de datos.'
    },
    {
      id: 'mock',
      name: 'Mock o doble de prueba',
      plain: 'Una pieza falsa que se hace pasar por la real, como el repositorio, y responde lo que tú le digas.',
      why: 'Te permite probar una regla sola, sin servidor ni PostgreSQL, en milisegundos.'
    },
    {
      id: 'validacion',
      name: 'Validación',
      plain: 'Revisar los datos que llegan antes de usarlos: campos obligatorios, rangos, formatos. Lo que no cumple se rechaza con 400 y un mensaje claro.',
      why: 'Sin validación, un dato malo se guarda y el error aparece semanas después.'
    },
    {
      id: 'transaccion',
      name: 'Transacción',
      plain: 'Un bloque de operaciones sobre la base de datos que se aplica completo o no se aplica: si algo falla a la mitad, todo vuelve atrás.',
      why: 'Evita dejar datos a medio guardar cuando una regla falla.'
    },
    {
      id: 'paginacion',
      name: 'Paginación',
      plain: 'Devolver los resultados por páginas, con tamaño y orden explícitos, en vez de mandar la lista completa.',
      why: 'Una lista sin límite funciona con 10 registros y tumba la API con 100 000.'
    },
    {
      id: 'n-mas-1',
      name: 'Problema N+1',
      plain: 'Tu programa hace 1 consulta para traer la lista y luego una consulta más por cada elemento. Con 100 filas son 101 viajes a la base de datos.',
      why: 'Se detecta mirando el log de SQL, no adivinando; es la causa típica de una API lenta.'
    },
    {
      id: 'minimo-privilegio',
      name: 'Mínimo privilegio',
      plain: 'Dar a cada usuario o servicio solo los permisos que necesita para su tarea, y nada más.',
      why: 'Si roban una credencial, el daño queda limitado a ese permiso.'
    },
    {
      id: 'observabilidad',
      name: 'Observabilidad',
      plain: 'Lo que tu aplicación cuenta de sí misma mientras corre: estado de salud, métricas y logs con los que puedes diagnosticar sin adivinar.',
      why: 'Sin señales no sabes si un cambio mejoró algo o solo movió el problema.'
    },
    {
      id: 'runbook',
      name: 'Runbook',
      plain: 'Instructivo corto para operar la aplicación cuando algo falla: qué revisar, en qué orden y a quién avisar.',
      why: 'Es lo que te piden en soporte y operación; sin él, todo depende de quien escribió el código.'
    }
  ];

  const byModule = {
    m1: ['capas', 'slice-vertical', 'evidencia'],
    m2: ['contrato-http', 'endpoint', 'api'],
    m3: ['capas', 'criterio-calidad'],
    m4: ['inyeccion-dependencias', 'mock', 'suite-pruebas'],
    m5: ['migracion', 'reproducible'],
    m6: ['dto', 'validacion', 'contrato-http'],
    m7: ['transaccion', 'capas', 'observable'],
    m8: ['slice-vertical', 'dominio', 'dto', 'migracion'],
    m9: ['contrato-http', 'observable'],
    m10: ['minimo-privilegio', 'observable'],
    m11: ['suite-pruebas', 'regresion', 'observable'],
    m12: ['dto', 'contrato-http'],
    m13: ['paginacion', 'observable'],
    m14: ['n-mas-1', 'dto', 'observable'],
    m15: ['validacion', 'observable'],
    m16: ['observabilidad', 'runbook', 'observable'],
    'ia-development': ['bitacora', 'suite-pruebas', 'criterio-calidad']
  };

  global.GUIDE_GLOSSARY = Object.freeze({ terms, byModule });
})(window);

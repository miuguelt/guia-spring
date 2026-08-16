/**
 * Convierte la evidencia local en Markdown portable. Este módulo es puro:
 * no lee almacenamiento, no crea descargas y no envía datos a servicios.
 */
(function exposePortfolioExporter(global) {
  function cleanBlock(value) {
    return String(value ?? '')
      .replace(/\r\n?/g, '\n')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .trim();
  }

  function cleanInline(value, fallback = '') {
    const text = cleanBlock(value).replace(/\s+/g, ' ');
    return (text || fallback).replace(/([\\`*_{}\[\]()#+.!|])/g, '\\$1');
  }

  function isoDate(value) {
    const candidate = value ? new Date(value) : new Date();
    const valid = Number.isNaN(candidate.getTime()) ? new Date() : candidate;
    return valid.toISOString().slice(0, 10);
  }

  function buildFilename(projectName, generatedAt) {
    const slug = String(projectName ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'proyecto-spring';
    return `portafolio-${slug}-${isoDate(generatedAt)}.md`;
  }

  function responseBlock(reflection) {
    const answer = cleanBlock(reflection);
    if (!answer) return '_Sin evidencia registrada todavía._';
    return answer.split('\n').map(line => `> ${line || ' '}`).join('\n');
  }

  function moduleSection({ id, index, activity, title, record, completed }) {
    const checks = Array.isArray(record?.checks) ? record.checks : [];
    const steps = activity.exercise.steps.map((step, stepIndex) =>
      `- [${checks[stepIndex] === true ? 'x' : ' '}] ${cleanBlock(step)}`
    );
    const status = completed ? 'Completada en la guía' : 'Pendiente en la guía';
    const route = activity.mode === 'core' ? 'Ruta base' : 'Extensión opcional';

    return [
      `## ${index + 1}. ${id.toUpperCase()} — ${cleanInline(title, id.toUpperCase())}`,
      '',
      `- Etapa: ${cleanInline(activity.stage)}`,
      `- Ruta: ${route}`,
      `- Estado en la guía: ${status}`,
      `- Por qué lo piden en el trabajo: ${cleanBlock(activity.industrySignal)}`,
      '',
      `### Práctica corta: ${cleanInline(activity.exercise.title)}`,
      '',
      ...steps,
      '',
      '### Evidencia del aprendiz',
      '',
      cleanBlock(activity.exercise.evidence.prompt),
      '',
      responseBlock(record?.reflection),
      '',
      '### Criterio de calidad: cómo saber que quedó bien',
      '',
      cleanBlock(activity.exercise.criterion),
      '',
      '### Llévalo a tu propio proyecto',
      '',
      cleanBlock(activity.exercise.transfer)
    ].join('\n');
  }

  function buildMarkdown({
    guideTitle,
    projectName,
    activities = {},
    modules = {},
    records = {},
    completedIds = [],
    generatedAt
  }) {
    const entries = Object.entries(activities);
    const completed = new Set(completedIds);
    const completedCount = entries.filter(([id]) => completed.has(id)).length;
    const sections = entries.map(([id, activity], index) => moduleSection({
      id,
      index,
      activity,
      title: modules[id]?.title,
      record: records[id],
      completed: completed.has(id)
    }));

    return [
      `# Portafolio de evidencias · ${cleanInline(projectName, 'Proyecto Spring')}`,
      '',
      `Guía: ${cleanInline(guideTitle, 'Ruta Spring Boot')}`,
      '',
      `Fecha de descarga: ${isoDate(generatedAt)}`,
      '',
      `Avance registrado en la guía: ${completedCount}/${entries.length} evidencias.`,
      '',
      '> Este archivo organiza tu autoevaluación y se guarda solo en tu computador. No certifica competencia ni reemplaza la revisión del instructor, mentor o equipo técnico.',
      '',
      '## Cómo usar este portafolio',
      '',
      '1. Adjunta enlaces, resultados de pruebas o commits que permitan comprobar cada cosa que afirmas.',
      '2. Donde falte evidencia, escríbela con tus palabras: qué decidiste, qué resultado obtuviste y cómo lo verificaste.',
      '3. Revisa el portafolio con otra persona y anota los cambios que harás después.',
      '',
      ...sections.flatMap(section => [section, '']),
      '## Revisión final',
      '',
      '- [ ] Otra persona puede ejecutar la API siguiendo el README.',
      '- [ ] Las decisiones importantes tienen prueba, salida o enlace verificable.',
      '- [ ] No incluí contraseñas, claves, datos personales ni credenciales reales.',
      '- [ ] Registré límites actuales y un siguiente incremento medible.',
      ''
    ].join('\n');
  }

  global.PortfolioExporter = Object.freeze({ buildFilename, buildMarkdown });
})(window);

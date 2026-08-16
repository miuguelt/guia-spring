import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function read(relativePath) {
  return readFileSync(path.join(projectRoot, relativePath), 'utf8');
}

function loadBrowserModule(relativePath, exportName) {
  const context = { window: {}, console };
  vm.createContext(context);
  vm.runInContext(read(relativePath), context, { filename: relativePath });
  return context.window[exportName];
}

test('la ruta cubre todos los módulos con una micropráctica transferible', () => {
  const learningPath = loadBrowserModule('web/js/learning-path.js', 'SPRING_LEARNING_PATH');
  const expectedIds = [
    ...Array.from({ length: 16 }, (_, index) => `m${index + 1}`),
    'ia-development'
  ];

  assert.deepEqual(Object.keys(learningPath.activities), expectedIds);

  for (const id of expectedIds) {
    const activity = learningPath.activities[id];
    assert.ok(activity.stage, `${id} debe declarar su etapa`);
    assert.match(activity.mode, /^(core|extension)$/);
    assert.ok(activity.exercise.title.length >= 12, `${id} necesita un título accionable`);
    assert.ok(activity.exercise.steps.length >= 2 && activity.exercise.steps.length <= 4);
    assert.ok(activity.exercise.evidence.prompt.length >= 30);
    assert.ok(activity.exercise.evidence.minCharacters >= 40);
    assert.ok(activity.exercise.criterion.length >= 30);
    assert.ok(activity.exercise.transfer.length >= 30);
    assert.ok(activity.industrySignal.length >= 20);
  }
});

test('la ruta base precede a las extensiones y no mezcla complejidad distribuida', () => {
  const learningPath = loadBrowserModule('web/js/learning-path.js', 'SPRING_LEARNING_PATH');
  const coreIds = Object.entries(learningPath.activities)
    .filter(([, activity]) => activity.mode === 'core')
    .map(([id]) => id);
  const extensionIds = Object.entries(learningPath.activities)
    .filter(([, activity]) => activity.mode === 'extension')
    .map(([id]) => id);

  assert.deepEqual(coreIds, Array.from({ length: 11 }, (_, index) => `m${index + 1}`));
  assert.deepEqual(extensionIds, [
    'm12', 'm13', 'm14', 'm15', 'm16', 'ia-development'
  ]);
  assert.equal(learningPath.strategy, 'monolith-first');
});

test('una evidencia requiere checklist completo y reflexión suficiente', () => {
  const journal = loadBrowserModule('web/js/evidence-journal.js', 'EvidenceJournal');
  const activity = {
    exercise: {
      steps: ['Primero', 'Después'],
      evidence: { minCharacters: 40 }
    }
  };

  assert.equal(journal.getReadiness({ checks: [true, true], reflection: 'corto' }, activity).ready, false);
  assert.equal(journal.getReadiness({ checks: [true, false], reflection: 'Esta explicación supera con claridad los cuarenta caracteres pedidos.' }, activity).ready, false);

  const ready = journal.getReadiness({
    checks: [true, true],
    reflection: '  Esta explicación supera con claridad los cuarenta caracteres pedidos.  '
  }, activity);

  assert.equal(ready.ready, true);
  assert.equal(ready.completedSteps, 2);
  assert.equal(ready.totalSteps, 2);
  assert.equal(ready.characters, 69);
});

test('la aplicación delega navegación, progreso y XP al DevBrain Learner SDK', () => {
  const main = read('web/js/main.js');
  const html = read('web/index.html');

  assert.match(html, /id="sdk-module-nav"/);
  assert.match(html, /js\/learning-path\.js/);
  assert.match(html, /js\/evidence-journal\.js/);
  assert.match(html, /js\/portfolio-exporter\.js/);
  assert.match(html, /js\/portfolio-download\.js/);
  assert.match(html, /id="portfolio-project"/);
  assert.match(html, /data-action="export-portfolio"/);
  assert.match(main, /routerContainer:\s*document\.getElementById\('main-content'\)/);
  assert.match(main, /sidebarContainer:\s*document\.getElementById\('sdk-module-nav'\)/);
  assert.match(main, /modules:\s*navigationModules/);
  assert.match(main, /sdkApp\.navigation\.showPage/);
  assert.match(main, /sdkApp\.gamification\.addXP/);
  assert.doesNotMatch(main, /function\s+showPage\s*\(/);
  assert.doesNotMatch(main, /gamification\.xp\.addXp/);
});

test('el manifiesto y el registro mantienen trazabilidad pedagógica mínima', () => {
  const manifest = JSON.parse(read('guide.manifest.json'));
  const registry = JSON.parse(read('deliverables.registry.json'));

  assert.equal(manifest.guide.language, 'es-CO');
  assert.equal(manifest.curricularAlignment.program.code, '228118');
  assert.equal(manifest.curricularAlignment.competency.code, '220501096');
  assert.match(manifest.curricularAlignment.learningResults[0], /POR_CONFIRMAR/);
  assert.equal(manifest.learnerContract.completionRule.includes('evidencia'), true);
  assert.equal(manifest.route.core.modules.length, 11);
  assert.ok(manifest.sources.length >= 6);

  assert.ok(registry.artifacts.length >= 8);
  assert.equal(registry.portfolioTemplate, 'web/downloads/plantilla-portafolio-api-spring.md');
  const template = read(registry.portfolioTemplate);
  assert.match(template, /SPRING-A01/);
  assert.match(template, /SPRING-A08/);
  assert.match(template, /dominio propio/i);
  for (const artifact of registry.artifacts) {
    for (const field of ['purpose', 'inputs', 'instructions', 'example', 'templateFields', 'criterion', 'instrument', 'evidence', 'nextStep']) {
      assert.ok(artifact[field], `${artifact.id} debe incluir ${field}`);
    }
  }
});

test('el portafolio exporta avance, evidencias y criterios sin certificar competencia', () => {
  const learningPath = loadBrowserModule('web/js/learning-path.js', 'SPRING_LEARNING_PATH');
  const exporter = loadBrowserModule('web/js/portfolio-exporter.js', 'PortfolioExporter');
  const records = {
    m1: {
      checks: [true, true],
      reflection: 'Separé el contrato HTTP de la regla de negocio y lo verifiqué con una petición reproducible.'
    }
  };

  const markdown = exporter.buildMarkdown({
    guideTitle: 'Spring Boot 3.5: de una idea a una API profesional',
    projectName: 'Inventario cafetería',
    activities: learningPath.activities,
    modules: { m1: { title: 'Fundamentos de Spring' } },
    records,
    completedIds: ['m1'],
    generatedAt: '2026-08-15T15:30:00.000Z'
  });

  assert.match(markdown, /# Portafolio de evidencias · Inventario cafetería/);
  assert.match(markdown, /Fecha de descarga: 2026-08-15/);
  assert.match(markdown, /Avance registrado en la guía: 1\/17 evidencias/);
  assert.match(markdown, /Fundamentos de Spring/);
  assert.match(markdown, /Separé el contrato HTTP de la regla de negocio/);
  assert.match(markdown, /Sin evidencia registrada todavía/);
  assert.match(markdown, /Criterio de calidad/);
  assert.match(markdown, /Llévalo a tu propio proyecto/);
  assert.match(markdown, /Por qué lo piden en el trabajo/);
  assert.doesNotMatch(markdown, /dossier/i);
  assert.match(markdown, /no certifica competencia/i);
  assert.doesNotMatch(markdown, /localStorage|storagePrefix|spring_evidence/i);
});

test('el exportador crea nombres de archivo portables y no vacíos', () => {
  const exporter = loadBrowserModule('web/js/portfolio-exporter.js', 'PortfolioExporter');

  assert.equal(
    exporter.buildFilename('API de Café / Norte', '2026-08-15T15:30:00.000Z'),
    'portafolio-api-de-cafe-norte-2026-08-15.md'
  );
  assert.equal(
    exporter.buildFilename('   ', '2026-08-15T15:30:00.000Z'),
    'portafolio-proyecto-spring-2026-08-15.md'
  );
});

test('la guía traduce su vocabulario técnico en lugar de asumirlo', () => {
  const html = read('web/index.html');
  const registry = JSON.parse(read('deliverables.registry.json'));
  const superficies = [
    html,
    read('web/js/portfolio-exporter.js'),
    read('web/js/portfolio-download.js'),
    read('web/js/evidence-workbench.js'),
    read(registry.portfolioTemplate)
  ];

  for (const superficie of superficies) {
    assert.doesNotMatch(superficie, /dossier/i, 'ninguna superficie visible puede usar palabras que el aprendiz no reconoce');
  }

  const glossary = loadBrowserModule('web/js/glossary.js', 'GUIDE_GLOSSARY');
  const ids = glossary.terms.map(term => term.id);

  assert.ok(glossary.terms.length >= 21, 'el diccionario debe cubrir el vocabulario de toda la ruta');
  assert.equal(new Set(ids).size, ids.length, 'no puede haber términos duplicados');
  for (const term of glossary.terms) {
    assert.match(term.id, /^[a-z0-9-]+$/);
    assert.ok(term.name.length >= 3, `${term.id} necesita nombre visible`);
    assert.ok(term.plain.length >= 40, `${term.id} necesita una definición en palabras simples`);
    assert.ok(term.why.length >= 20, `${term.id} debe explicar por qué importa`);
  }

  for (const termino of [
    'Portafolio de evidencias',
    'Evidencia',
    'Dominio',
    'Endpoint',
    'Contrato HTTP',
    'Slice vertical',
    'DTO',
    'Migración',
    'Regresión',
    'Bitácora'
  ]) {
    assert.ok(glossary.terms.some(term => term.name === termino), `el diccionario debe definir "${termino}"`);
  }

  assert.match(html, /id="glosario"/);
  assert.match(html, /id="glossary-list"/);
  assert.match(html, /js\/glossary\.js/);
  assert.match(html, /js\/glossary-view\.js/);
});

test('cada módulo enlaza los términos que su práctica realmente usa', () => {
  const glossary = loadBrowserModule('web/js/glossary.js', 'GUIDE_GLOSSARY');
  const learningPath = loadBrowserModule('web/js/learning-path.js', 'SPRING_LEARNING_PATH');
  const ids = new Set(glossary.terms.map(term => term.id));

  for (const [moduleId, terms] of Object.entries(glossary.byModule)) {
    assert.ok(learningPath.activities[moduleId], `${moduleId} no existe en la ruta`);
    assert.ok(terms.length >= 1 && terms.length <= 5, `${moduleId} debe enlazar entre 1 y 5 términos`);
    for (const termId of terms) {
      assert.ok(ids.has(termId), `${moduleId} enlaza un término inexistente: ${termId}`);
    }
  }

  for (const moduleId of Object.keys(learningPath.activities)) {
    assert.ok(glossary.byModule[moduleId], `${moduleId} debe declarar su vocabulario`);
  }

  const jerga = [
    [/slice/i, 'slice-vertical'],
    [/\bDTO\b/, 'dto'],
    [/mock|doble de prueba/i, 'mock'],
    [/inyección|inyecta/i, 'inyeccion-dependencias'],
    [/N\+1/, 'n-mas-1'],
    [/runbook/i, 'runbook'],
    [/regresión/i, 'regresion'],
    [/privilegio/i, 'minimo-privilegio'],
    [/bitácora/i, 'bitacora'],
    [/migración|migraciones/i, 'migracion']
  ];

  for (const [moduleId, activity] of Object.entries(learningPath.activities)) {
    const texto = [
      activity.exercise.title,
      ...activity.exercise.steps,
      activity.exercise.evidence.prompt,
      activity.exercise.criterion,
      activity.exercise.transfer
    ].join(' ');

    for (const [patron, termId] of jerga) {
      if (!patron.test(texto)) continue;
      assert.ok(
        glossary.byModule[moduleId].includes(termId),
        `${moduleId} usa "${patron}" sin enlazar el término ${termId}`
      );
    }
  }
});

test('los bloques de código preservan rutas legibles en contenedores estrechos', () => {
  const css = read('web/css/styles.css');

  assert.match(
    css,
    /\.setup-step--run \[data-code-module\]\s*\{[^}]*repeat\(auto-fit,\s*minmax\(min\(100%,\s*20rem\),\s*1fr\)\)/s
  );
  assert.match(css, /\.code-window\s*\{[^}]*container-type:\s*inline-size/s);
  assert.match(css, /\.code-file-path\s*\{[^}]*word-break:\s*normal/s);
  assert.match(
    css,
    /@container\s*\(max-width:\s*30rem\)\s*\{[^}]*\.code-window-header\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+auto/s
  );
  assert.doesNotMatch(
    css,
    /\.setup-step--run \[data-code-module\]\s*\{[^}]*grid-template-columns:\s*repeat\([23],/s
  );
});

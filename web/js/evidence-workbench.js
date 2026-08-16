/**
 * Prácticas breves por módulo. Persiste solamente en el almacenamiento local
 * del DevBrain Learner SDK; la guía no envía respuestas a ningún servidor.
 */
(function exposeEvidenceWorkbench(global) {
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function create({ activities, storage, onStateChange = () => {} }) {
    const records = new Map();
    const panels = new Map();

    function storageKey(moduleId) {
      return `evidence_${moduleId}`;
    }

    function load(moduleId, activity) {
      if (records.has(moduleId)) return records.get(moduleId);
      let stored = {};
      try {
        stored = storage?.get(storageKey(moduleId)) || {};
      } catch (error) {
        console.warn('[EvidenceWorkbench] No fue posible leer la evidencia local.', error);
      }
      const readiness = global.EvidenceJournal.getReadiness(stored, activity);
      const record = { checks: readiness.checks, reflection: readiness.reflection };
      records.set(moduleId, record);
      return record;
    }

    function save(moduleId, record, panel) {
      records.set(moduleId, record);
      try {
        storage?.set(storageKey(moduleId), record);
        panel.querySelector('[data-persistence]').textContent = 'Guardado en este dispositivo.';
      } catch (error) {
        panel.querySelector('[data-persistence]').textContent = 'No se pudo guardar: conserva una copia de tu respuesta.';
        console.warn('[EvidenceWorkbench] No fue posible guardar la evidencia local.', error);
      }
    }

    function refresh(moduleId) {
      const activity = activities[moduleId];
      const panel = panels.get(moduleId);
      if (!activity || !panel) return;
      const record = records.get(moduleId) || load(moduleId, activity);
      const readiness = global.EvidenceJournal.getReadiness(record, activity);
      const counter = panel.querySelector('[data-counter]');
      const status = panel.querySelector('[data-status]');
      counter.textContent = `${readiness.characters}/${readiness.minCharacters} caracteres mínimos`;
      status.textContent = readiness.ready
        ? 'Evidencia lista. Ya puedes completar el módulo.'
        : `Avance: ${readiness.completedSteps}/${readiness.totalSteps} pasos y ${readiness.characters}/${readiness.minCharacters} caracteres.`;
      panel.dataset.ready = readiness.ready ? 'true' : 'false';
      onStateChange(moduleId, readiness);
    }

    function buildPanel(moduleId, activity) {
      const panel = element('section', 'practice-lab');
      panel.dataset.evidencePanel = moduleId;
      panel.setAttribute('aria-labelledby', `practice-title-${moduleId}`);

      const eyebrow = element('p', 'practice-eyebrow', `${activity.stage} · ${activity.mode === 'core' ? 'Ruta base' : 'Extensión opcional'}`);
      const title = element('h2', '', activity.exercise.title);
      title.id = `practice-title-${moduleId}`;
      const intro = element('p', 'practice-intro', 'Hazlo en tu copia del proyecto. Marca cada paso solo cuando puedas mostrar el resultado.');
      const checklist = element('div', 'practice-checklist');
      const record = load(moduleId, activity);

      activity.exercise.steps.forEach((step, index) => {
        const label = element('label', 'practice-check');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = record.checks[index] === true;
        checkbox.addEventListener('change', () => {
          record.checks[index] = checkbox.checked;
          save(moduleId, record, panel);
          refresh(moduleId);
        });
        label.append(checkbox, element('span', '', step));
        checklist.appendChild(label);
      });

      const prompt = element('label', 'practice-prompt', activity.exercise.evidence.prompt);
      prompt.htmlFor = `evidence-${moduleId}`;
      const textarea = document.createElement('textarea');
      textarea.id = `evidence-${moduleId}`;
      textarea.rows = 5;
      textarea.value = record.reflection;
      textarea.placeholder = 'Escribe una explicación propia, una decisión y cómo la comprobaste…';
      textarea.addEventListener('input', () => {
        record.reflection = textarea.value;
        save(moduleId, record, panel);
        refresh(moduleId);
      });

      const meta = element('div', 'practice-meta');
      meta.append(
        element('span', '', `Por qué lo piden en el trabajo: ${activity.industrySignal}`),
        element('span', 'practice-counter', '').cloneNode(true)
      );
      meta.lastElementChild.dataset.counter = '';

      const criterion = element('div', 'practice-criterion');
      criterion.append(element('strong', '', 'Criterio de calidad: cómo saber que quedó bien'), element('p', '', activity.exercise.criterion));
      const transfer = element('div', 'practice-transfer');
      transfer.append(element('strong', '', 'Llévalo a tu propio proyecto'), element('p', '', activity.exercise.transfer));
      const status = element('p', 'practice-status');
      status.dataset.status = '';
      status.setAttribute('aria-live', 'polite');
      const persistence = element('small', 'practice-persistence', 'Guardado en este dispositivo.');
      persistence.dataset.persistence = '';

      panel.append(eyebrow, title, intro, checklist, prompt, textarea, meta, criterion, transfer, status, persistence);
      panels.set(moduleId, panel);
      return panel;
    }

    function mountAll() {
      Object.entries(activities).forEach(([moduleId, activity]) => {
        const page = document.getElementById(`page-${moduleId}`);
        if (!page || page.querySelector(`[data-evidence-panel="${moduleId}"]`)) return;
        const panel = buildPanel(moduleId, activity);
        const footer = page.querySelector('.module-nav-footer');
        if (footer) footer.before(panel);
        else page.appendChild(panel);
        refresh(moduleId);
      });
    }

    function getRecord(moduleId) {
      const activity = activities[moduleId];
      return activity ? load(moduleId, activity) : null;
    }

    function getReadiness(moduleId) {
      const activity = activities[moduleId];
      return activity ? global.EvidenceJournal.getReadiness(getRecord(moduleId), activity) : { ready: false };
    }

    function getAllRecords() {
      return Object.fromEntries(Object.keys(activities).map(moduleId => {
        const record = getRecord(moduleId);
        return [moduleId, {
          checks: [...record.checks],
          reflection: record.reflection
        }];
      }));
    }

    function focus(moduleId) {
      panels.get(moduleId)?.querySelector('input:not(:checked), textarea')?.focus();
    }

    return Object.freeze({ mountAll, getRecord, getAllRecords, getReadiness, focus });
  }

  global.EvidenceWorkbench = Object.freeze({ create });
})(window);

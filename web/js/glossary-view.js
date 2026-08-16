/**
 * Presenta el catálogo de vocabulario: el diccionario completo del inicio y la
 * ayuda contextual dentro de cada práctica. No guarda estado ni usa red.
 */
(function exposeGlossaryView(global) {
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function create({ glossary }) {
    const byId = new Map(glossary.terms.map(term => [term.id, term]));

    function card(term) {
      const wrapper = element('div');
      const definition = element('dd', '', term.plain);
      definition.appendChild(element('span', 'glossary-why', term.why));
      wrapper.append(element('dt', '', term.name), definition);
      return wrapper;
    }

    function mountCatalog() {
      const list = document.getElementById('glossary-list');
      if (!list) return;
      list.replaceChildren(...glossary.terms.map(card));
    }

    function hint(moduleId) {
      const terms = (glossary.byModule[moduleId] || [])
        .map(id => byId.get(id))
        .filter(Boolean);
      if (!terms.length) return null;

      const details = element('details', 'module-glossary');
      details.dataset.moduleGlossary = moduleId;
      details.appendChild(element('summary', '', `Palabras de esta práctica (${terms.length})`));
      const list = element('dl', 'module-glossary-list');
      list.append(...terms.map(card));
      details.appendChild(list);

      const link = element('a', 'module-glossary-link', 'Ver el diccionario completo');
      link.href = '#glosario';
      link.dataset.scrollTarget = '#glosario';
      details.appendChild(link);
      return details;
    }

    function mountModuleHints() {
      document.querySelectorAll('[data-evidence-panel]').forEach(panel => {
        const moduleId = panel.dataset.evidencePanel;
        if (panel.querySelector('[data-module-glossary]')) return;
        const block = hint(moduleId);
        if (!block) return;
        const checklist = panel.querySelector('.practice-checklist');
        if (checklist) checklist.after(block);
        else panel.appendChild(block);
      });
    }

    return Object.freeze({ mountCatalog, mountModuleHints });
  }

  global.GlossaryView = Object.freeze({ create });
})(window);

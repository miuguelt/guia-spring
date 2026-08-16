/**
 * Controlador de la descarga local del portafolio de evidencias. Solo entrega
 * al exportador los registros de evidencia; no extrae otras claves del SDK ni usa red.
 */
(function exposePortfolioDownload(global) {
  function create({ exporter, workbench, storage, activities, modules, getCompletedIds }) {
    let input;
    let button;
    let status;

    function projectName() {
      return input?.value.trim() || '';
    }

    function show(message, state = 'idle') {
      status.textContent = message;
      status.dataset.state = state;
    }

    function update() {
      const valid = projectName().length >= 3;
      button.disabled = !valid;
      show(valid
        ? 'Listo para descargar tu portafolio en un archivo de este computador.'
        : 'Escribe al menos 3 caracteres para identificar tu proyecto.');
    }

    function remember() {
      try {
        storage.set('portfolio_project', projectName());
      } catch (error) {
        show('No se pudo recordar el nombre; todavía puedes descargar el portafolio.', 'warning');
        console.warn('[PortfolioDownload] No fue posible guardar el nombre local.', error);
      }
    }

    function mount() {
      input = document.getElementById('portfolio-project');
      button = document.querySelector('[data-action="export-portfolio"]');
      status = document.getElementById('portfolio-status');
      if (!input || !button || !status) return;
      try {
        input.value = storage.get('portfolio_project') || '';
      } catch (error) {
        console.warn('[PortfolioDownload] No fue posible leer el nombre local.', error);
      }
      input.addEventListener('input', () => {
        remember();
        update();
      });
      update();
    }

    function download() {
      if (!input || projectName().length < 3) {
        input?.focus();
        update();
        return;
      }
      try {
        const generatedAt = new Date().toISOString();
        const markdown = exporter.buildMarkdown({
          guideTitle: document.title,
          projectName: projectName(),
          activities,
          modules,
          records: workbench.getAllRecords(),
          completedIds: getCompletedIds(),
          generatedAt
        });
        const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }));
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = exporter.buildFilename(projectName(), generatedAt);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        show('Portafolio descargado. Ábrelo, agrega enlaces que otra persona pueda comprobar y revísalo con alguien más.', 'success');
      } catch (error) {
        show('No fue posible crear el portafolio. Tus respuestas siguen guardadas; vuelve a intentarlo.', 'error');
        console.error('[PortfolioDownload] Falló la exportación local.', error);
      }
    }

    return Object.freeze({ mount, download });
  }

  global.PortfolioDownload = Object.freeze({ create });
})(window);

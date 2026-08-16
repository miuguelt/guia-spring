/**
 * Reglas puras para decidir si una microevidencia está lista.
 * La interfaz y la persistencia viven en EvidenceWorkbench.
 */
(function exposeEvidenceJournal(global) {
  function normalizeReflection(value) {
    return String(value || '').trim().replace(/\s+/g, ' ');
  }

  function normalizeChecks(checks, totalSteps) {
    return Array.from({ length: totalSteps }, (_, index) => checks?.[index] === true);
  }

  function getReadiness(record = {}, activity = {}) {
    const totalSteps = activity.exercise?.steps?.length || 0;
    const minCharacters = activity.exercise?.evidence?.minCharacters || 0;
    const checks = normalizeChecks(record.checks, totalSteps);
    const reflection = normalizeReflection(record.reflection);
    const completedSteps = checks.filter(Boolean).length;
    const characters = reflection.length;

    return {
      ready: totalSteps > 0 && completedSteps === totalSteps && characters >= minCharacters,
      checks,
      reflection,
      completedSteps,
      totalSteps,
      characters,
      minCharacters
    };
  }

  global.EvidenceJournal = Object.freeze({ getReadiness, normalizeReflection });
})(window);

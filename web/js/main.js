const PAGE_ORDER = ['welcome', ...Object.keys(window.SPRING_LEARNING_PATH.activities)];
const LEVELS = [
  { name: 'Explorador', min: 0, icon: '🧭' },
  { name: 'Constructor', min: 500, icon: '🛠️' },
  { name: 'Verificador', min: 1500, icon: '🧪' },
  { name: 'Backend profesional', min: 4000, icon: '🚀' }
];

const navigationModules = PAGE_ORDER.slice(1).map(id => {
  const activity = window.SPRING_LEARNING_PATH.activities[id];
  const title = window.MODULES[id]?.title || id;
  return { id, title: `${activity.mode === 'core' ? 'Base' : 'Ext.'} · ${title}` };
});

let currentPage = 'welcome';
let evidenceWorkbench;
let portfolioDownload;
let glossaryView;

function renderModules() {
  const container = document.getElementById('module-pages-container');
  container.replaceChildren();
  navigationModules.forEach(({ id }) => {
    const page = document.createElement('article');
    page.className = 'module-page';
    page.id = `page-${id}`;
    page.innerHTML = window.MODULES[id]?.html || '<p>Contenido en preparación.</p>';
    container.appendChild(page);
  });
}

function completedIds() {
  const stored = window.sdkApp.storage.get('completed');
  return Array.isArray(stored) ? stored : [];
}

function updateProgress() {
  const progress = window.sdkApp.navigation.getProgress();
  document.getElementById('progress-bar').style.width = `${progress.percentage}%`;
  document.getElementById('progress-pct').textContent = `${progress.percentage}%`;
}

function updateGamification() {
  const xp = window.sdkApp.gamification.getXP();
  const level = window.sdkApp.gamification.getLevel();
  const levelIndex = LEVELS.findIndex(item => item.name === level.name);
  document.getElementById('user-level').textContent = `Nivel ${Math.max(1, levelIndex + 1)}`;
  document.getElementById('user-level-name').textContent = `${level.icon || ''} ${level.name}`.trim();
  document.getElementById('user-xp').textContent = `${xp} XP`;
  document.getElementById('xp-progress-fill').style.width = `${window.sdkApp.gamification.getLevelProgress()}%`;
}

function updateCompletionAction() {
  const button = document.querySelector('[data-action="mark-complete"]');
  const label = button.querySelector('.btn-label');
  if (currentPage === 'welcome') {
    button.disabled = true;
    label.textContent = 'Completa una práctica';
    button.setAttribute('aria-label', 'Completa una práctica antes de continuar');
    return;
  }
  if (completedIds().includes(currentPage)) {
    button.disabled = true;
    label.textContent = 'Evidencia completada';
    button.setAttribute('aria-label', 'Evidencia completada');
    return;
  }
  const ready = evidenceWorkbench?.getReadiness(currentPage).ready === true;
  button.disabled = !ready;
  label.textContent = ready ? 'Completar evidencia' : 'Completa la práctica';
  button.setAttribute('aria-label', ready ? 'Completar evidencia' : 'Completa la práctica antes de continuar');
}

function updateNextAction() {
  const button = document.getElementById('next-btn');
  const lastPage = PAGE_ORDER.at(-1);
  button.disabled = currentPage === lastPage;
  button.firstChild.textContent = currentPage === lastPage ? 'Fin de la ruta ' : 'Siguiente ';
}

function handleNavigation(pageId) {
  if (!PAGE_ORDER.includes(pageId)) return;
  currentPage = pageId;
  document.getElementById('tutorial-pasos').hidden = pageId === 'welcome';
  const activity = window.SPRING_LEARNING_PATH.activities[pageId];
  document.getElementById('breadcrumb-current').textContent = pageId === 'welcome'
    ? 'Mapa de la guía'
    : `${activity.stage} · ${window.MODULES[pageId]?.title || pageId}`;
  if (window.innerWidth < 1024) {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarToggle').setAttribute('aria-expanded', 'false');
  }
  window.renderAllCodeBlocks?.(document.getElementById(`page-${pageId}`) || document);
  window.SIMULATORS?.init();
  updateProgress();
  updateCompletionAction();
  updateNextAction();
}

function goNext() {
  if (currentPage === 'welcome') window.sdkApp.navigation.showPage('m1');
  else window.sdkApp.navigation.goNext();
}

function markComplete() {
  if (currentPage === 'welcome' || completedIds().includes(currentPage)) return;
  if (!evidenceWorkbench.getReadiness(currentPage).ready) {
    evidenceWorkbench.focus(currentPage);
    return;
  }
  window.sdkApp.navigation.markComplete(currentPage);
  window.sdkApp.gamification.addXP(120, `Evidencia de ${window.MODULES[currentPage]?.title || currentPage}`);
  updateProgress();
  updateGamification();
  updateCompletionAction();
  const progress = window.sdkApp.navigation.getProgress();
  if (progress.completed >= progress.total) showVictoryModal();
}

function switchTab(button, panelId) {
  const tabs = button.closest('[data-tabs]');
  tabs.querySelectorAll('.tab-btn').forEach(tab => {
    const selected = tab === button;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  tabs.querySelectorAll('.tab-panel').forEach(panel => panel.classList.toggle('active', panel.id === panelId));
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const open = sidebar.classList.toggle('open');
  document.getElementById('sidebarToggle').setAttribute('aria-expanded', String(open));
}

function showVictoryModal() {
  const modal = document.getElementById('victory-modal');
  const progress = window.sdkApp.navigation.getProgress();
  modal.hidden = false;
  const stats = modal.querySelectorAll('.v-stat strong');
  stats[0].textContent = `${progress.completed}/${progress.total}`;
  stats[1].textContent = `${progress.percentage}%`;
  modal.querySelector('.modal-close').focus();
}

function bindInterface() {
  document.addEventListener('click', event => {
    const pageTrigger = event.target.closest('[data-page]');
    if (pageTrigger) {
      event.preventDefault();
      window.sdkApp.navigation.showPage(pageTrigger.dataset.page);
      return;
    }
    const scrollTrigger = event.target.closest('[data-scroll-target]');
    if (scrollTrigger) {
      event.preventDefault();
      window.sdkApp.navigation.showPage('welcome');
      requestAnimationFrame(() => document.querySelector(scrollTrigger.dataset.scrollTarget)?.scrollIntoView());
      return;
    }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'toggle-sidebar') toggleSidebar();
    if (action === 'mark-complete') markComplete();
    if (action === 'next') goNext();
    if (action === 'export-portfolio') portfolioDownload?.download();
    if (action === 'close-victory') document.getElementById('victory-modal').hidden = true;
    const tab = event.target.closest('[data-tab]');
    if (tab) switchTab(tab, tab.dataset.tab);
  });
  document.querySelector('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    document.getElementById('main-content').focus();
  });
}

function createParticles() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const container = document.getElementById('particles');
  for (let index = 0; index < 12; index += 1) {
    const particle = document.createElement('span');
    particle.className = 'particle';
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 12}s`;
    particle.style.animationDuration = `${15 + Math.random() * 15}s`;
    container.appendChild(particle);
  }
}

function initApp() {
  const requestedPage = PAGE_ORDER.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'welcome';
  renderModules();
  window.sdkApp = window.DevBrainSDK.createApp({
    storagePrefix: 'spring',
    guideId: 'guia-spring',
    routerContainer: document.getElementById('main-content'),
    sidebarContainer: document.getElementById('sdk-module-nav'),
    modules: navigationModules,
    levels: LEVELS
  });
  evidenceWorkbench = window.EvidenceWorkbench.create({
    activities: window.SPRING_LEARNING_PATH.activities,
    storage: window.sdkApp.storage,
    onStateChange: updateCompletionAction
  });
  evidenceWorkbench.mountAll();
  glossaryView = window.GlossaryView.create({ glossary: window.GUIDE_GLOSSARY });
  glossaryView.mountCatalog();
  glossaryView.mountModuleHints();
  portfolioDownload = window.PortfolioDownload.create({
    exporter: window.PortfolioExporter,
    workbench: evidenceWorkbench,
    storage: window.sdkApp.storage,
    activities: window.SPRING_LEARNING_PATH.activities,
    modules: window.MODULES,
    getCompletedIds: completedIds
  });
  portfolioDownload.mount();
  window.sdkApp.navigation.onNavigate(({ pageId }) => handleNavigation(pageId));
  window.sdkApp.navigation.onModuleComplete(updateProgress);
  window.sdkApp.gamification.onXPAdded(updateGamification);
  window.sdkApp.gamification.onLevelUp(updateGamification);

  document.getElementById('ide-antigravity-inject').innerHTML = window.MODULES['m-ide-antigravity']?.html || '';
  document.getElementById('ide-vscode-inject').innerHTML = window.MODULES['m-ide-vscode']?.html || '';
  bindInterface();
  createParticles();
  window.renderAllCodeBlocks?.(document);
  window.SIMULATORS?.init();
  updateGamification();
  window.sdkApp.navigation.showPage(requestedPage);
  handleNavigation(requestedPage);
}

document.addEventListener('DOMContentLoaded', initApp);

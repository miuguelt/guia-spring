const PAGE_ORDER = ['welcome', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12', 'm13', 'm14', 'm15', 'm16', 'ia-development'];
let completedModules = JSON.parse(localStorage.getItem('spring_completed') || '[]').filter(id => PAGE_ORDER.includes(id));
let currentPage = 'welcome';

function renderModules() {
  const container = document.getElementById('module-pages-container');
  if (!container || !window.MODULES) return;
  container.replaceChildren();
  PAGE_ORDER.filter(id => id !== 'welcome').forEach(id => {
    const module = window.MODULES[id];
    if (!module) return;
    const page = document.createElement('article');
    page.className = 'module-page';
    page.id = `page-${id}`;
    page.innerHTML = module.html || '';
    container.appendChild(page);
  });
}

function showPage(pageId) {
  if (!PAGE_ORDER.includes(pageId)) return;
  document.querySelectorAll('.module-page').forEach(page => page.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  const page = document.getElementById(`page-${pageId}`);
  if (page) page.classList.add('active');
  const navItem = document.getElementById(`nav-${pageId}`);
  if (navItem) navItem.classList.add('active');
  const tutorial = document.getElementById('tutorial-pasos');
  if (tutorial) tutorial.hidden = pageId === 'welcome';
  currentPage = pageId;
  const module = window.MODULES?.[pageId];
  const crumb = document.getElementById('breadcrumb-current');
  if (crumb) crumb.textContent = pageId === 'welcome' ? 'Mapa de la guía' : (module?.title || pageId);
  const sidebar = document.getElementById('sidebar');
  if (sidebar && window.innerWidth < 1024) {
    sidebar.classList.remove('open');
    document.getElementById('sidebarToggle')?.setAttribute('aria-expanded', 'false');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  window.renderAllCodeBlocks?.(document);
  window.SIMULATORS?.init();
  updateProgress();
}

function goNext() {
  const index = PAGE_ORDER.indexOf(currentPage);
  if (index >= 0 && index < PAGE_ORDER.length - 1) showPage(PAGE_ORDER[index + 1]);
}

function markComplete() {
  if (currentPage === 'welcome' || completedModules.includes(currentPage)) return;
  completedModules.push(currentPage);
  localStorage.setItem('spring_completed', JSON.stringify(completedModules));
  updateProgress();
  if (currentPage === 'm11' && window.confetti) window.confetti({ particleCount: 160, spread: 110, colors: ['#00d4aa', '#8b5cf6', '#f59e0b'] });
  window.GAMIFICATION?.addXP(120, `${window.MODULES?.[currentPage]?.title || currentPage} completado`);
  if (completedModules.length === PAGE_ORDER.length - 1) showVictoryModal();
}

function updateProgress() {
  const total = PAGE_ORDER.length - 1;
  const done = completedModules.length;
  const percentage = total ? Math.round(done / total * 100) : 0;
  const progress = document.getElementById('progress-bar');
  const label = document.getElementById('progress-pct');
  if (progress) progress.style.width = `${percentage}%`;
  if (label) label.textContent = `${percentage}%`;
}

function switchTab(button, panelId) {
  const tabs = button.closest('[data-tabs]');
  if (!tabs) return;
  tabs.querySelectorAll('.tab-btn').forEach(tab => {
    const selected = tab === button;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', selected ? 'true' : 'false');
  });
  tabs.querySelectorAll('.tab-panel').forEach(panel => panel.classList.toggle('active', panel.id === panelId));
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.getElementById('sidebarToggle');
  const open = sidebar?.classList.toggle('open') || false;
  toggle?.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function filterModules(event) {
  const query = event.target.value.toLowerCase().trim();
  document.querySelectorAll('.nav-item').forEach(item => {
    item.hidden = query !== '' && !item.textContent.toLowerCase().includes(query);
  });
}

function showVictoryModal() {
  const modal = document.getElementById('victory-modal');
  if (!modal) return;
  modal.hidden = false;
  const stats = modal.querySelectorAll('.v-stat strong');
  if (stats[0]) stats[0].textContent = `${completedModules.length}/${PAGE_ORDER.length - 1}`;
  if (stats[1]) stats[1].textContent = `${Math.round(completedModules.length / (PAGE_ORDER.length - 1) * 100)}%`;
}

function closeVictoryModal() {
  const modal = document.getElementById('victory-modal');
  if (modal) modal.hidden = true;
}

function bindInterface() {
  document.addEventListener('click', event => {
    const pageTrigger = event.target.closest('[data-page]');
    if (pageTrigger) {
      event.preventDefault();
      showPage(pageTrigger.dataset.page);
      return;
    }
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'toggle-sidebar') toggleSidebar();
    if (action === 'mark-complete') markComplete();
    if (action === 'next') goNext();
    if (action === 'close-victory') closeVictoryModal();
    const tab = event.target.closest('[data-tab]');
    if (tab) switchTab(tab, tab.dataset.tab);
  });
  document.getElementById('moduleSearch')?.addEventListener('input', filterModules);
}

function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  for (let index = 0; index < 18; index += 1) {
    const particle = document.createElement('span');
    particle.className = 'particle';
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 12}s`;
    particle.style.animationDuration = `${15 + Math.random() * 15}s`;
    container.appendChild(particle);
  }
}

function initApp() {
  renderModules();
  const anti = document.getElementById('ide-antigravity-inject');
  const vscode = document.getElementById('ide-vscode-inject');
  if (anti && window.MODULES['m-ide-antigravity']) anti.innerHTML = window.MODULES['m-ide-antigravity'].html;
  if (vscode && window.MODULES['m-ide-vscode']) vscode.innerHTML = window.MODULES['m-ide-vscode'].html;
  bindInterface();
  window.renderAllCodeBlocks?.(document);
  window.SIMULATORS?.init();
  window.GAMIFICATION?.init();
  createParticles();
  showPage(currentPage);
}

document.addEventListener('DOMContentLoaded', initApp);
window.showPage = showPage;
window.goNext = goNext;
window.markComplete = markComplete;
window.toggleSidebar = toggleSidebar;

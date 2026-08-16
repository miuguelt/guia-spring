(function(global) {
  /* --- core/storage-adapter.js --- */
  /**
   * Adaptador de almacenamiento para localStorage con soporte de namespace.
   * Permite aislar los datos de diferentes guías educativas.
   */
  class StorageAdapter {
    /**
     * @param {string} prefix - Prefijo para las claves en localStorage (ej. 'devbrain_guide_3')
     */
    constructor(prefix) {
      this.prefix = prefix;
    }
  
    /**
     * Obtiene y parsea un valor del storage.
     * @param {string} key - Clave del valor a obtener
     * @returns {any} El valor parseado o null si no existe
     */
    get(key) {
      try {
        const item = localStorage.getItem(`${this.prefix}_${key}`);
        return item ? JSON.parse(item) : null;
      } catch (e) {
        console.error(`Error leyendo clave ${key} del storage`, e);
        return null;
      }
    }
  
    /**
     * Guarda un valor en el storage.
     * @param {string} key - Clave del valor
     * @param {any} value - Valor a serializar y guardar
     */
    set(key, value) {
      try {
        localStorage.setItem(`${this.prefix}_${key}`, JSON.stringify(value));
      } catch (e) {
        console.error(`Error guardando clave ${key} en storage`, e);
      }
    }
  
    /**
     * Elimina un valor del storage.
     * @param {string} key - Clave a eliminar
     */
    remove(key) {
      localStorage.removeItem(`${this.prefix}_${key}`);
    }
  
    /**
     * Devuelve todas las claves asociadas a este prefijo como un objeto.
     * @returns {Object} Diccionario con todas las claves y valores
     */
    getAll() {
      const result = {};
      const prefixStr = `${this.prefix}_`;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefixStr)) {
          const shortKey = key.slice(prefixStr.length);
          result[shortKey] = this.get(shortKey);
        }
      }
      return result;
    }
  
    /**
     * Exporta todo el contenido del storage asociado a este prefijo como string JSON.
     * Útil para transferir progreso entre guías.
     * @returns {string} Datos en formato JSON
     */
    export() {
      return JSON.stringify(this.getAll());
    }
  
    /**
     * Importa datos desde un string JSON exportado previamente.
     * @param {string} jsonString - Datos en formato JSON
     * @returns {boolean} true si fue exitoso, false si hubo error
     */
    import(jsonString) {
      try {
        const data = JSON.parse(jsonString);
        if (typeof data === 'object' && data !== null) {
          for (const [key, value] of Object.entries(data)) {
            this.set(key, value);
          }
          return true;
        }
        return false;
      } catch (e) {
        console.error('Error importando datos', e);
        return false;
      }
    }
  
    /**
     * Elimina todas las claves asociadas a este prefijo en el storage.
     */
    clear() {
      const prefixStr = `${this.prefix}_`;
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefixStr)) {
          keysToRemove.push(key);
        }
      }
      for (const key of keysToRemove) {
        localStorage.removeItem(key);
      }
    }
  }
  

  /* --- core/event-bus.js --- */
  /**
   * Sistema de eventos pub/sub utilizando EventTarget nativo del navegador.
   */
  class EventBus {
    constructor() {
      this.target = new EventTarget();
      this.listeners = new WeakMap();
    }
  
    /**
     * Registra un listener para un evento.
     * @param {string} eventName - Nombre del evento
     * @param {Function} callback - Función a ejecutar
     */
    on(eventName, callback) {
      const wrapper = (e) => callback(e.detail);
      this.listeners.set(callback, wrapper);
      this.target.addEventListener(eventName, wrapper);
    }
  
    /**
     * Elimina un listener para un evento.
     * @param {string} eventName - Nombre del evento
     * @param {Function} callback - Función a eliminar
     */
    off(eventName, callback) {
      const wrapper = this.listeners.get(callback);
      if (wrapper) {
        this.target.removeEventListener(eventName, wrapper);
        this.listeners.delete(callback);
      }
    }
  
    /**
     * Emite un evento a todos los listeners registrados.
     * @param {string} eventName - Nombre del evento
     * @param {any} detail - Datos adjuntos al evento
     */
    emit(eventName, detail = null) {
      const event = new CustomEvent(eventName, { detail });
      this.target.dispatchEvent(event);
    }
  
    /**
     * Registra un listener que se ejecuta solo una vez.
     * @param {string} eventName - Nombre del evento
     * @param {Function} callback - Función a ejecutar
     */
    once(eventName, callback) {
      const wrapper = (e) => callback(e.detail);
      this.target.addEventListener(eventName, wrapper, { once: true });
    }
  }
  

  /* --- core/utils.js --- */
  /**
   * Funciones de utilidad para manipulación del DOM, exportación y textos.
   */
  
  /**
   * Copia texto al portapapeles y provee retroalimentación visual.
   * @param {string} text - Texto a copiar
   * @param {HTMLElement} buttonEl - Botón para mostrar feedback
   * @param {string} successText - Texto a mostrar al copiar
   * @param {number} duration - Duración del mensaje de éxito en ms
   */
  async function copyText(text, buttonEl, successText = '¡Copiado!', duration = 1600) {
    try {
      await navigator.clipboard.writeText(text);
      if (buttonEl) {
        const originalText = buttonEl.textContent;
        buttonEl.textContent = successText;
        setTimeout(() => {
          buttonEl.textContent = originalText;
        }, duration);
      }
    } catch (err) {
      console.error('Error copiando al portapapeles:', err);
    }
  }
  
  /**
   * Descarga texto como un archivo usando Blob.
   * @param {string} text - Contenido del archivo
   * @param {string} filename - Nombre del archivo a descargar
   * @param {string} mime - Tipo MIME del archivo
   */
  function downloadText(text, filename, mime = 'text/plain') {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  
  /**
   * Escapa el texto para ser incluido de forma segura en un archivo CSV.
   * @param {string|number} text - Valor a escapar
   * @returns {string} Valor escapado
   */
  function csvCell(text) {
    const str = String(text ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }
  
  /**
   * Escapa el texto para ser incluido de forma segura en una tabla Markdown.
   * @param {string|number} text - Valor a escapar
   * @returns {string} Valor escapado
   */
  function mdCell(text) {
    return String(text ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  }
  
  /**
   * Genera una cadena de texto en formato tabla Markdown.
   * @param {Array<Object>} rows - Filas de datos
   * @param {Array<{key: string, label: string}>} schema - Esquema de columnas
   * @returns {string} Tabla en formato Markdown
   */
  function toMarkdownTable(rows, schema) {
    if (!rows || rows.length === 0) return '';
    
    const headers = schema.map(col => mdCell(col.label)).join(' | ');
    const separator = schema.map(() => '---').join(' | ');
    
    const body = rows.map(row => {
      return schema.map(col => mdCell(row[col.key])).join(' | ');
    }).join('\n| ');
    
    return `| ${headers} |\n| ${separator} |\n| ${body} |`;
  }
  
  /**
   * Genera una cadena de texto en formato CSV.
   * @param {Array<Object>} rows - Filas de datos
   * @param {Array<{key: string, label: string}>} schema - Esquema de columnas
   * @returns {string} Datos en formato CSV
   */
  function toCSV(rows, schema) {
    if (!rows || rows.length === 0) return '';
    
    const headers = schema.map(col => csvCell(col.label)).join(',');
    
    const body = rows.map(row => {
      return schema.map(col => csvCell(row[col.key])).join(',');
    }).join('\n');
    
    return `${headers}\n${body}`;
  }
  
  /**
   * Asigna texto a un elemento de forma segura contra XSS.
   * @param {HTMLElement} element - Elemento DOM
   * @param {string} text - Texto a insertar
   */
  function safeTextContent(element, text) {
    if (element) {
      element.textContent = text;
    }
  }
  
  /**
   * Helper para crear elementos DOM con atributos e hijos de forma segura.
   * @param {string} tag - Etiqueta HTML (ej. 'div')
   * @param {Object} attrs - Diccionario de atributos
   * @param {Array<HTMLElement|string>} children - Elementos hijos o texto
   * @returns {HTMLElement} El elemento creado
   */
  function createElement(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    
    for (const [key, value] of Object.entries(attrs)) {
      if (key === 'className' || key === 'class') {
        el.className = value;
      } else if (key.startsWith('on') && typeof value === 'function') {
        el.addEventListener(key.substring(2).toLowerCase(), value);
      } else {
        el.setAttribute(key, value);
      }
    }
    
    for (const child of children) {
      if (typeof child === 'string' || typeof child === 'number') {
        el.appendChild(document.createTextNode(String(child)));
      } else if (child instanceof Node) {
        el.appendChild(child);
      }
    }
    
    return el;
  }
  

  /* --- core/config-loader.js --- */
  /**
   * Gestor de configuración de las guías educativas.
   */
  class ConfigLoader {
    /**
     * @param {Object} options - Opciones iniciales
     * @param {string} options.guideId - Identificador de la guía
     * @param {string} options.storagePrefix - Prefijo de storage
     * @param {Array} options.levels - Niveles disponibles
     * @param {Array} options.modules - Módulos disponibles
     */
    constructor({ guideId = 'default_guide', storagePrefix = 'db_sdk', levels = [], modules = [] } = {}) {
      this.config = {
        guideId,
        storagePrefix,
        levels,
        modules
      };
    }
  
    /**
     * Carga y parsea un archivo de manifiesto (guide.manifest.json).
     * @param {string} url - URL del manifiesto
     * @returns {Promise<Object>} Datos del manifiesto
     */
    async loadManifest(url) {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Error cargando manifiesto: ${response.statusText}`);
        }
        const data = await response.json();
        
        if (data.guideId) this.config.guideId = data.guideId;
        if (data.storagePrefix) this.config.storagePrefix = data.storagePrefix;
        if (data.levels) this.config.levels = data.levels;
        if (data.modules) this.config.modules = data.modules;
        
        return data;
      } catch (err) {
        console.error('Error en loadManifest:', err);
        throw err;
      }
    }
  
    /**
     * Retorna la lista de módulos de la configuración.
     * @returns {Array} Lista de módulos
     */
    getModules() {
      return this.config.modules;
    }
  
    /**
     * Retorna la definición de niveles de la configuración.
     * @returns {Array} Definición de niveles
     */
    getLevels() {
      return this.config.levels;
    }
  
    /**
     * Retorna el identificador de la guía.
     * @returns {string} Identificador
     */
    getGuideId() {
      return this.config.guideId;
    }
  }
  

  /* --- gamification/xp-engine.js --- */
  /**
   * XP and leveling engine.
   * @module gamification/xp-engine
   */
  
  class XpEngine {
    /**
     * @param {import('../core/storage-adapter.js').StorageAdapter} storage
     * @param {import('../core/event-bus.js').EventBus} events
     * @param {Array<{name: string, min: number, icon: string}>} levels
     */
    constructor(storage, events, levels) {
      this.storage = storage;
      this.events = events;
      this.levels = levels || [
        { name: 'Novato', min: 0, icon: '🌱' },
        { name: 'Aprendiz', min: 100, icon: '📘' },
        { name: 'Experimentado', min: 300, icon: '🔥' },
        { name: 'Maestro', min: 600, icon: '👑' }
      ];
      this.currentXp = 0;
      this.currentLevel = this.levels[0];
    }
  
    /**
     * Carga la experiencia y calcula el nivel actual.
     * @returns {XpEngine}
     */
    init() {
      this.currentXp = Number(this.storage.get('xp')) || 0;
      this._calculateLevel();
      return this;
    }
  
    /**
     * Añade experiencia y emite eventos si hay subida de nivel.
     * @param {number} amount - Cantidad de XP a añadir
     * @param {string} reason - Razón de la recompensa
     */
    addXP(amount, reason) {
      if (amount <= 0) return;
      
      this.currentXp += amount;
      this.storage.set('xp', this.currentXp);
      
      const oldLevel = this.currentLevel;
      this._calculateLevel();
      
      this.events.emit('xp:added', {
        amount,
        reason,
        total: this.currentXp,
        level: this.currentLevel
      });
      
      if (oldLevel.name !== this.currentLevel.name) {
        this.events.emit('level:up', {
          oldLevel,
          newLevel: this.currentLevel
        });
      }
    }
  
    /**
     * Obtiene la experiencia actual.
     * @returns {number}
     */
    getXP() {
      return this.currentXp;
    }
  
    /**
     * Obtiene el nivel actual.
     * @returns {{name: string, min: number, icon: string}}
     */
    getLevel() {
      return this.currentLevel;
    }
  
    /**
     * Calcula el progreso hacia el siguiente nivel (0-100%).
     * @returns {number}
     */
    getLevelProgress() {
      const currentIndex = this.levels.findIndex(l => l.name === this.currentLevel.name);
      const nextLevel = this.levels[currentIndex + 1];
      
      if (!nextLevel) return 100; // Nivel máximo
      
      const xpInCurrentLevel = this.currentXp - this.currentLevel.min;
      const xpNeededForNext = nextLevel.min - this.currentLevel.min;
      
      return Math.min(100, Math.max(0, Math.round((xpInCurrentLevel / xpNeededForNext) * 100)));
    }
  
    /**
     * Reinicia la experiencia a cero.
     */
    reset() {
      this.currentXp = 0;
      this.storage.remove('xp');
      this.storage.remove('badges');
      this._calculateLevel();
      this.events.emit('xp:reset');
    }
  
    /**
     * Calcula y actualiza el nivel actual basado en la experiencia.
     * @private
     */
    _calculateLevel() {
      // Buscar el nivel más alto donde min <= currentXp
      const sortedLevels = [...this.levels].sort((a, b) => b.min - a.min);
      const level = sortedLevels.find(l => this.currentXp >= l.min) || this.levels[0];
      this.currentLevel = level;
    }
  }
  

  /* --- gamification/toast-component.js --- */
  /**
   * Animated XP toast notification component.
   * @module gamification/toast-component
   */
  
  class ToastComponent {
    /**
     * @param {import('../core/event-bus.js').EventBus} events
     */
    constructor(events) {
      this.events = events;
      this.container = null;
    }
  
    /**
     * Inicializa el componente de notificaciones.
     * @returns {ToastComponent}
     */
    init() {
      this._createContainer();
      
      this.events.on('xp:added', (data) => {
        this.show(data.amount, data.reason);
      });
      
      this.events.on('level:up', (data) => {
        this.showLevelUp(data.newLevel);
      });
      
      return this;
    }
  
    /**
     * Muestra un toast de experiencia obtenida.
     * @param {number} amount - Cantidad de XP
     * @param {string} reason - Razón
     */
    show(amount, reason) {
      const toast = document.createElement('div');
      toast.className = 'sdk-xp-toast';
      
      const xpSpan = document.createElement('span');
      xpSpan.className = 'xp-amount';
      xpSpan.textContent = `+${amount} XP`;
      
      const reasonSpan = document.createElement('span');
      reasonSpan.className = 'xp-reason';
      reasonSpan.textContent = reason;
      
      toast.appendChild(xpSpan);
      toast.appendChild(reasonSpan);
      
      this._showToast(toast);
    }
  
    /**
     * Muestra una notificación especial de subida de nivel.
     * @param {{name: string, icon: string}} level - Objeto nivel
     */
    showLevelUp(level) {
      const toast = document.createElement('div');
      toast.className = 'sdk-xp-toast level-up-toast';
      
      const iconSpan = document.createElement('span');
      iconSpan.className = 'level-icon';
      iconSpan.textContent = level.icon;
      
      const textSpan = document.createElement('span');
      textSpan.className = 'level-text';
      textSpan.textContent = `¡Subiste a nivel ${level.name}!`;
      
      toast.appendChild(iconSpan);
      toast.appendChild(textSpan);
      
      this._showToast(toast, 5000);
      this._triggerConfetti();
    }
  
    /**
     * Añade el toast al DOM y gestiona su ciclo de vida.
     * @param {HTMLElement} toast - Elemento DOM del toast
     * @param {number} duration - Duración en ms
     * @private
     */
    _showToast(toast, duration = 3500) {
      this.container.appendChild(toast);
      
      // Animar entrada
      requestAnimationFrame(() => {
        toast.classList.add('show');
      });
      
      // Auto-eliminar
      setTimeout(() => {
        toast.classList.remove('show');
        toast.addEventListener('transitionend', () => {
          if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
          }
        });
      }, duration);
    }
  
    /**
     * Crea el contenedor principal de toasts si no existe.
     * @private
     */
    _createContainer() {
      let container = document.getElementById('sdk-toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'sdk-toast-container';
        container.style.position = 'fixed';
        container.style.top = '20px';
        container.style.right = '20px';
        container.style.zIndex = '9999';
        container.style.display = 'flex';
        container.style.flexDirection = 'column';
        container.style.gap = '10px';
        document.body.appendChild(container);
      }
      this.container = container;
    }
  
    /**
     * Ejecuta efecto de confeti si la librería está disponible.
     * @private
     */
    _triggerConfetti() {
      if (window.confetti && typeof window.confetti === 'function') {
        window.confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    }
  }
  

  /* --- gamification/index.js --- */
  /**
   * Gamification module entry.
   * @module gamification
   */
  
  
  
  
  /**
   * Creates and initializes the gamification module.
   * @param {import('../core/storage-adapter.js').StorageAdapter} storage
   * @param {import('../core/event-bus.js').EventBus} events
   * @param {Array<{name: string, min: number, icon: string}>} levels
   * @returns {Object} Gamification API
   */
  function createGamification(storage, events, levels) {
    const engine = new XpEngine(storage, events, levels).init();
    const toast = new ToastComponent(events).init();
  
    return {
      addXP: (amount, reason) => engine.addXP(amount, reason),
      getXP: () => engine.getXP(),
      getLevel: () => engine.getLevel(),
      getLevelProgress: () => engine.getLevelProgress(),
      reset: () => engine.reset(),
      onLevelUp: (callback) => events.on('level:up', callback),
      onXPAdded: (callback) => events.on('xp:added', callback)
    };
  }
  

  /* --- navigation/spa-router.js --- */
  /**
   * Hash-based SPA router.
   * @module navigation/spa-router
   */
  
  class SpaRouter {
    /**
     * @param {Object} config
     * @param {HTMLElement} config.container
     * @param {Array<Object>} config.modules
     * @param {import('../core/event-bus.js').EventBus} config.events
     * @param {Function} [config.onNavigate]
     */
    constructor(config) {
      this.container = config.container;
      this.modules = config.modules || [];
      this.events = config.events;
      this.onNavigate = config.onNavigate || (() => {});
      this.currentPageId = null;
    }
  
    /**
     * Initializes the router and handles initial hash.
     */
    init() {
      window.addEventListener('hashchange', () => this._handleHashChange());
      
      // Check initial hash or go to first module
      const initialHash = window.location.hash.slice(1);
      const isValid = this.modules.some(m => m.id === initialHash);
      
      if (initialHash && isValid) {
        this.showPage(initialHash);
      } else if (this.modules.length > 0) {
        this.showPage(this.modules[0].id);
      }
      
      return this;
    }
  
    /**
     * Shows a specific page by ID.
     * @param {string} pageId 
     */
    showPage(pageId) {
      const pages = this.container.querySelectorAll('.module-page');
      let pageFound = false;
      
      pages.forEach(page => {
        if (page.id === `page-${pageId}` || page.id === pageId) {
          page.style.display = 'block';
          pageFound = true;
        } else {
          page.style.display = 'none';
        }
      });
      
      if (!pageFound) {
        console.warn(`[SpaRouter] Page not found for id: ${pageId}`);
        return;
      }
  
      this.currentPageId = pageId;
      
      // Update hash silently if needed
      if (window.location.hash !== `#${pageId}`) {
        // Temporarily remove listener to avoid double triggers
        const currentHash = window.location.hash;
        window.location.hash = pageId;
      }
  
      // Update active class on nav items
      document.querySelectorAll('[data-module-link]').forEach(link => {
        if (link.dataset.moduleLink === pageId) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
  
      this.events.emit('navigation:changed', { pageId });
      this.onNavigate(pageId);
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  
    /**
     * Navigates to the next module in order.
     */
    goNext() {
      const currentIndex = this.modules.findIndex(m => m.id === this.currentPageId);
      if (currentIndex >= 0 && currentIndex < this.modules.length - 1) {
        this.showPage(this.modules[currentIndex + 1].id);
      }
    }
  
    /**
     * Navigates to the previous module in order.
     */
    goPrev() {
      const currentIndex = this.modules.findIndex(m => m.id === this.currentPageId);
      if (currentIndex > 0) {
        this.showPage(this.modules[currentIndex - 1].id);
      }
    }
  
    /**
     * Returns current page ID.
     * @returns {string|null}
     */
    getCurrentPage() {
      return this.currentPageId;
    }
  
    /**
     * @private
     */
    _handleHashChange() {
      const hash = window.location.hash.slice(1);
      if (hash && hash !== this.currentPageId) {
        this.showPage(hash);
      }
    }
  }
  

  /* --- navigation/sidebar.js --- */
  /**
   * Sidebar manager.
   * @module navigation/sidebar
   */
  
  class Sidebar {
    /**
     * @param {Object} config
     * @param {HTMLElement} config.container
     * @param {Array<Object>} config.modules
     * @param {import('../core/event-bus.js').EventBus} config.events
     * @param {Function} [config.onModuleClick]
     */
    constructor(config) {
      this.container = config.container;
      this.modules = config.modules || [];
      this.events = config.events;
      this.onModuleClick = config.onModuleClick || (() => {});
      this.items = new Map(); // Store item elements by moduleId
    }
  
    /**
     * Generates sidebar HTML.
     */
    render() {
      this.container.innerHTML = '';
      
      // Search input
      const searchContainer = document.createElement('div');
      searchContainer.className = 'sidebar-search';
      
      const searchInput = document.createElement('input');
      searchInput.type = 'text';
      searchInput.placeholder = 'Buscar módulo...';
      searchInput.addEventListener('input', (e) => this.filterModules(e.target.value));
      
      searchContainer.appendChild(searchInput);
      this.container.appendChild(searchContainer);
      
      // Modules list
      const nav = document.createElement('nav');
      nav.className = 'sidebar-nav';
      
      const ul = document.createElement('ul');
      
      this.modules.forEach(module => {
        const li = document.createElement('li');
        
        const a = document.createElement('a');
        a.href = `#${module.id}`;
        a.dataset.moduleLink = module.id;
        a.className = 'module-link';
        a.addEventListener('click', (e) => {
          // Only prevent default if we want to handle entirely via JS,
          // but hash navigation works nicely natively.
          this.onModuleClick(module.id);
        });
        
        const titleSpan = document.createElement('span');
        titleSpan.textContent = module.title;
        titleSpan.className = 'module-title';
        
        const badgeSpan = document.createElement('span');
        badgeSpan.className = 'module-badge';
        badgeSpan.style.display = 'none';
        badgeSpan.textContent = '✓';
        
        a.appendChild(titleSpan);
        a.appendChild(badgeSpan);
        li.appendChild(a);
        ul.appendChild(li);
        
        this.items.set(module.id, { li, badgeSpan, title: module.title });
      });
      
      nav.appendChild(ul);
      this.container.appendChild(nav);
    }
  
    /**
     * Updates completion badge visibility.
     * @param {string} moduleId 
     * @param {boolean} completed 
     */
    updateBadge(moduleId, completed) {
      const item = this.items.get(moduleId);
      if (item && item.badgeSpan) {
        item.badgeSpan.style.display = completed ? 'inline-block' : 'none';
      }
    }
  
    /**
     * Filters visible modules by search text.
     * @param {string} query 
     */
    filterModules(query) {
      const lowerQuery = query.toLowerCase();
      
      this.items.forEach((item, moduleId) => {
        if (item.title.toLowerCase().includes(lowerQuery)) {
          item.li.style.display = 'block';
        } else {
          item.li.style.display = 'none';
        }
      });
    }
  
    /**
     * Toggles mobile sidebar visibility.
     */
    toggleMobile() {
      this.container.classList.toggle('sidebar-mobile-open');
    }
  }
  

  /* --- navigation/progress-tracker.js --- */
  /**
   * Course progress manager.
   * @module navigation/progress-tracker
   */
  
  class ProgressTracker {
    /**
     * @param {import('../core/storage-adapter.js').StorageAdapter} storage
     * @param {import('../core/event-bus.js').EventBus} events
     * @param {Array<Object>} modules
     */
    constructor(storage, events, modules) {
      this.storage = storage;
      this.events = events;
      this.modules = modules || [];
      this.completed = new Set();
    }
  
    /**
     * Loads completed modules from storage.
     * @returns {ProgressTracker}
     */
    init() {
      try {
        const stored = this.storage.get('completed');
        if (stored) {
          if (Array.isArray(stored)) { this.completed = new Set(stored); }
        }
      } catch (e) {
        console.error('[ProgressTracker] Error loading progress', e);
        this.completed = new Set();
      }
      return this;
    }
  
    /**
     * Marks a module as completed.
     * @param {string} moduleId 
     */
    markComplete(moduleId) {
      if (this.completed.has(moduleId)) return;
      
      this.completed.add(moduleId);
      
      try {
        this.storage.set('completed', Array.from(this.completed));
      } catch (e) {
        console.error('[ProgressTracker] Error saving progress', e);
      }
      
      this.events.emit('module:completed', {
        moduleId,
        progress: this.getProgress()
      });
    }
  
    /**
     * Checks if a module is complete.
     * @param {string} moduleId 
     * @returns {boolean}
     */
    isComplete(moduleId) {
      return this.completed.has(moduleId);
    }
  
    /**
     * Returns array of completed module IDs.
     * @returns {Array<string>}
     */
    getCompleted() {
      return Array.from(this.completed);
    }
  
    /**
     * Returns current progress object.
     * @returns {{completed: number, total: number, percentage: number}}
     */
    getProgress() {
      const total = this.modules.length;
      const completed = this.completed.size;
      const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
      
      return { completed, total, percentage };
    }
  
    /**
     * Returns true if all modules are complete.
     * @returns {boolean}
     */
    isAllComplete() {
      return this.modules.length > 0 && this.completed.size >= this.modules.length;
    }
  
    /**
     * Updates a progress bar DOM element.
     * @param {HTMLElement} container 
     */
    renderProgressBar(container) {
      if (!container) return;
      
      const { percentage } = this.getProgress();
      
      let bar = container.querySelector('.sdk-progress-bar-fill');
      let text = container.querySelector('.sdk-progress-text');
      
      if (!bar) {
        container.innerHTML = '';
        container.className = 'sdk-progress-container';
        
        const track = document.createElement('div');
        track.className = 'sdk-progress-track';
        
        bar = document.createElement('div');
        bar.className = 'sdk-progress-bar-fill';
        
        text = document.createElement('span');
        text.className = 'sdk-progress-text';
        
        track.appendChild(bar);
        container.appendChild(track);
        container.appendChild(text);
      }
      
      bar.style.width = `${percentage}%`;
      if (text) {
        text.textContent = `${percentage}% Completado`;
      }
    }
  }
  

  /* --- navigation/index.js --- */
  /**
   * Navigation module entry.
   * @module navigation
   */
  
  
  
  
  
  /**
   * Creates and initializes the navigation module.
   * @param {import('../core/storage-adapter.js').StorageAdapter} storage
   * @param {import('../core/event-bus.js').EventBus} events
   * @param {Object} config
   * @param {HTMLElement} config.container Router pages container
   * @param {HTMLElement} config.sidebarContainer Sidebar element container
   * @param {Array<Object>} config.modules List of modules [{id, title}]
   * @returns {Object} Navigation API
   */
  function createNavigation(storage, events, config) {
    const router = new SpaRouter({
      container: config.container,
      modules: config.modules,
      events: events
    });
    
    const sidebar = new Sidebar({
      container: config.sidebarContainer,
      modules: config.modules,
      events: events,
      onModuleClick: (id) => router.showPage(id)
    });
    
    const progress = new ProgressTracker(storage, events, config.modules);
  
    // Initialize
    progress.init();
    sidebar.render();
    router.init();
  
    // Sync state initially
    const completedIds = progress.getCompleted();
    completedIds.forEach(id => sidebar.updateBadge(id, true));
  
    // Sync state on events
    events.on('module:completed', (data) => {
      sidebar.updateBadge(data.moduleId, true);
    });
  
    return {
      showPage: (pageId) => router.showPage(pageId),
      goNext: () => router.goNext(),
      goPrev: () => router.goPrev(),
      getCurrentPage: () => router.getCurrentPage(),
      markComplete: (moduleId) => progress.markComplete(moduleId),
      getProgress: () => progress.getProgress(),
      filterModules: (query) => sidebar.filterModules(query),
      toggleSidebar: () => sidebar.toggleMobile(),
      renderProgressBar: (container) => progress.renderProgressBar(container),
      onNavigate: (callback) => events.on('navigation:changed', callback),
      onModuleComplete: (callback) => events.on('module:completed', callback)
    };
  }
  

  /* --- builders/table-renderer.js --- */
  /**
   * Utilidades seguras para renderizar tablas
   */
  
  /**
   * Renderiza thead de una tabla
   * @param {Array} schema 
   * @returns {HTMLTableSectionElement}
   */
  function renderTableHead(schema) {
    const thead = document.createElement('thead');
    const tr = document.createElement('tr');
    
    schema.forEach(field => {
      const th = document.createElement('th');
      th.textContent = field.label;
      tr.appendChild(th);
    });
    
    thead.appendChild(tr);
    return thead;
  }
  
  /**
   * Renderiza tbody de una tabla
   * @param {Array} rows 
   * @param {Array} schema 
   * @returns {HTMLTableSectionElement}
   */
  function renderTableBody(rows, schema) {
    const tbody = document.createElement('tbody');
    
    rows.forEach(row => {
      tbody.appendChild(renderTableRow(row, schema));
    });
    
    if (rows.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = schema.length;
      td.textContent = 'No hay datos.';
      td.className = 'sdk-text-center sdk-text-muted';
      tr.appendChild(td);
      tbody.appendChild(tr);
    }
    
    return tbody;
  }
  
  /**
   * Renderiza tr de una tabla
   * @param {Object} row 
   * @param {Array} schema 
   * @returns {HTMLTableRowElement}
   */
  function renderTableRow(row, schema) {
    const tr = document.createElement('tr');
    
    schema.forEach(field => {
      const td = document.createElement('td');
      // Uso de textContent para prevenir XSS
      td.textContent = row[field.key] || '';
      tr.appendChild(td);
    });
    
    return tr;
  }
  

  /* --- builders/exporters.js --- */
  /**
   * Utilidades para exportación de datos
   */
  
  /**
   * Convierte datos a tabla Markdown
   * @param {Array} rows 
   * @param {Array} schema 
   * @returns {string}
   */
  function toMarkdownTable(rows, schema) {
    if (!rows || rows.length === 0) return '';
    
    const headers = schema.map(f => f.label);
    const keys = schema.map(f => f.key);
    
    let md = '| ' + headers.join(' | ') + ' |\n';
    md += '| ' + headers.map(() => '---').join(' | ') + ' |\n';
    
    rows.forEach(row => {
      const rowValues = keys.map(k => {
        let val = row[k] || '';
        // Escapar pipes en markdown
        return String(val).replace(/\|/g, '\\|').replace(/\n/g, ' ');
      });
      md += '| ' + rowValues.join(' | ') + ' |\n';
    });
    
    return md;
  }
  
  /**
   * Convierte datos a CSV
   * @param {Array} rows 
   * @param {Array} schema 
   * @returns {string}
   */
  function toCSV(rows, schema) {
    if (!rows || rows.length === 0) return '';
    
    const headers = schema.map(f => f.label);
    const keys = schema.map(f => f.key);
    
    const escapeCSV = (val) => {
      const str = String(val || '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return '"' + str.replace(/"/g, '""') + '"';
      }
      return str;
    };
    
    let csv = headers.map(escapeCSV).join(',') + '\n';
    
    rows.forEach(row => {
      csv += keys.map(k => escapeCSV(row[k])).join(',') + '\n';
    });
    
    return csv;
  }
  
  /**
   * Convierte a JSON string
   * @param {Array} rows 
   * @returns {string}
   */
  function toJSON(rows) {
    return JSON.stringify(rows, null, 2);
  }
  
  /**
   * Copia texto al portapapeles
   * @param {string} text 
   * @param {HTMLElement} buttonEl 
   * @param {string} successText 
   * @param {number} duration 
   */
  async function copyToClipboard(text, buttonEl, successText = '¡Copiado!', duration = 2000) {
    try {
      await navigator.clipboard.writeText(text);
      if (buttonEl) {
        const originalText = buttonEl.textContent;
        buttonEl.textContent = successText;
        setTimeout(() => {
          buttonEl.textContent = originalText;
        }, duration);
      }
    } catch (err) {
      console.error('Error al copiar: ', err);
    }
  }
  
  /**
   * Descarga contenido como archivo
   * @param {string} text 
   * @param {string} filename 
   * @param {string} mime 
   */
  function downloadFile(text, filename, mime = 'text/plain') {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 0);
  }
  

  /* --- builders/validation-rules.js --- */
  /**
   * Reglas de validación para formularios
   */
  
  /**
   * Verifica campos requeridos
   * @param {Array} rows 
   * @param {Array} schema 
   * @returns {Array} Advertencias
   */
  function requiredFieldCheck(rows, schema) {
    const warnings = [];
    const requiredKeys = schema.filter(f => f.required).map(f => f.key);
    
    rows.forEach((row, index) => {
      requiredKeys.forEach(key => {
        if (!row[key] || String(row[key]).trim() === '') {
          warnings.push(`Fila ${index + 1}: el campo ${key} está vacío.`);
        }
      });
    });
    
    return warnings;
  }
  
  /**
   * Verifica trazabilidad de fuente
   * @param {Array} rows 
   * @param {string} sourceKey 
   * @returns {Array} Advertencias
   */
  function sourceTraceabilityCheck(rows, sourceKey = 'source') {
    const warnings = [];
    
    rows.forEach((row, index) => {
      if (!row[sourceKey] || String(row[sourceKey]).trim() === '') {
        warnings.push(`Fila ${index + 1} no tiene trazabilidad (falta fuente/origen).`);
      }
    });
    
    return warnings;
  }
  
  /**
   * Verifica duplicados en una columna
   * @param {Array} rows 
   * @param {string} key 
   * @returns {Array} Advertencias
   */
  function duplicateCheck(rows, key) {
    const warnings = [];
    const seen = new Set();
    
    rows.forEach((row, index) => {
      const val = String(row[key] || '').trim();
      if (val) {
        if (seen.has(val)) {
          warnings.push(`Fila ${index + 1}: Valor duplicado en ${key} -> "${val}".`);
        }
        seen.add(val);
      }
    });
    
    return warnings;
  }
  
  /**
   * Crea un validador compuesto
   * @param {Array} rules - Arreglo de objetos { check: Function, warn: string }
   * @returns {Function} Función validadora
   */
  function createValidator(rules) {
    return function(rows, schema) {
      let allWarnings = [];
      
      rules.forEach(rule => {
        if (rule.check) {
          const warnings = rule.check(rows, schema) || [];
          if (warnings.length > 0) {
            allWarnings = allWarnings.concat(warnings.map(w => `${rule.warn} | ${w}`));
          }
        }
      });
      
      return allWarnings;
    };
  }
  

  /* --- builders/form-engine.js --- */
  
  
  
  /**
   * FormEngine
   * Generador de formularios basado en esquemas para constructores de artefactos
   */
  class FormEngine {
    /**
     * @param {Object} config - Configuración del formulario
     * @param {string} config.id - Identificador único
     * @param {HTMLElement} config.container - Contenedor DOM
     * @param {Array} config.schema - Esquema de campos
     * @param {Object} [config.example] - Datos de ejemplo
     * @param {Object} config.events - Event bus
     * @param {Object} config.storage - Gestor de almacenamiento
     * @param {Array} [config.exports] - Tipos de exportación ('markdown', 'csv', 'clipboard')
     * @param {Function} [config.onRowAdded] - Callback al añadir fila
     * @param {Array} [config.validationRules] - Reglas de validación
     */
    constructor(config) {
      this.id = config.id;
      this.container = config.container;
      this.schema = config.schema || [];
      this.example = config.example || null;
      this.events = config.events;
      this.storage = config.storage;
      this.exports = config.exports || ['clipboard', 'csv'];
      this.onRowAdded = config.onRowAdded || null;
      this.validationRules = config.validationRules || [];
      
      this.rows = [];
      this.formElement = null;
      this.tableElement = null;
      this.statusElement = null;
    }
  
    /**
     * Inicializa el formulario, carga estado previo y renderiza
     */
    init() {
      // Cargar estado previo
      if (this.storage) {
        const saved = this.storage.get(`${this.id}_rows`);
        if (saved && Array.isArray(saved)) {
          this.rows = saved;
        }
      }
      
      this.renderForm();
      this.renderTable();
    }
  
    /**
     * Renderiza el formulario utilizando métodos DOM seguros
     */
    renderForm() {
      this.container.innerHTML = '';
      
      // Contenedor principal
      const wrapper = document.createElement('div');
      wrapper.className = 'sdk-form-engine';
      
      // Formulario
      this.formElement = document.createElement('form');
      this.formElement.className = 'sdk-form-grid';
      this.formElement.addEventListener('submit', (e) => {
        e.preventDefault();
        this.addRow();
      });
      
      // Campos del formulario
      this.schema.forEach(field => {
        const fieldGroup = document.createElement('div');
        fieldGroup.className = `sdk-form-group ${field.fullWidth ? 'sdk-full-width' : ''}`;
        
        const label = document.createElement('label');
        label.textContent = field.label;
        label.setAttribute('for', `${this.id}_${field.key}`);
        
        if (field.tooltip) {
          const tooltip = document.createElement('span');
          tooltip.textContent = ' ⓘ';
          tooltip.className = 'sdk-tooltip';
          tooltip.setAttribute('title', field.tooltip);
          label.appendChild(tooltip);
        }
        
        let input;
        if (field.type === 'textarea') {
          input = document.createElement('textarea');
        } else {
          input = document.createElement('input');
          input.type = field.type || 'text';
        }
        
        input.id = `${this.id}_${field.key}`;
        input.name = field.key;
        if (field.required) {
          input.required = true;
        }
        
        fieldGroup.appendChild(label);
        fieldGroup.appendChild(input);
        this.formElement.appendChild(fieldGroup);
      });
      
      // Acciones del formulario
      const actionsGroup = document.createElement('div');
      actionsGroup.className = 'sdk-form-actions sdk-full-width';
      
      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.textContent = 'Añadir';
      submitBtn.className = 'sdk-btn sdk-btn-primary';
      actionsGroup.appendChild(submitBtn);
      
      if (this.example) {
        const exampleBtn = document.createElement('button');
        exampleBtn.type = 'button';
        exampleBtn.textContent = 'Cargar Ejemplo';
        exampleBtn.className = 'sdk-btn sdk-btn-secondary';
        exampleBtn.addEventListener('click', () => this.loadExample());
        actionsGroup.appendChild(exampleBtn);
      }
      
      this.formElement.appendChild(actionsGroup);
      wrapper.appendChild(this.formElement);
      
      // Estado/Mensajes
      this.statusElement = document.createElement('div');
      this.statusElement.className = 'sdk-form-status';
      wrapper.appendChild(this.statusElement);
      
      // Toolbar de tabla
      const tableToolbar = document.createElement('div');
      tableToolbar.className = 'sdk-table-toolbar';
      
      if (this.exports.includes('csv')) {
        const csvBtn = document.createElement('button');
        csvBtn.textContent = 'Descargar CSV';
        csvBtn.className = 'sdk-btn sdk-btn-sm';
        csvBtn.addEventListener('click', () => {
          const csv = toCSV(this.rows, this.schema);
          downloadFile(csv, `${this.id}_export.csv`, 'text/csv');
        });
        tableToolbar.appendChild(csvBtn);
      }
      
      if (this.exports.includes('clipboard') || this.exports.includes('markdown')) {
        const copyBtn = document.createElement('button');
        copyBtn.textContent = 'Copiar MD';
        copyBtn.className = 'sdk-btn sdk-btn-sm';
        copyBtn.addEventListener('click', () => {
          const md = toMarkdownTable(this.rows, this.schema);
          copyToClipboard(md, copyBtn, '¡Copiado!', 2000);
        });
        tableToolbar.appendChild(copyBtn);
      }
      
      const clearBtn = document.createElement('button');
      clearBtn.textContent = 'Limpiar';
      clearBtn.className = 'sdk-btn sdk-btn-sm sdk-btn-danger';
      clearBtn.addEventListener('click', () => {
        if (confirm('¿Estás seguro de limpiar todos los datos?')) {
          this.clear();
        }
      });
      tableToolbar.appendChild(clearBtn);
      
      wrapper.appendChild(tableToolbar);
      
      // Tabla
      this.tableElement = document.createElement('table');
      this.tableElement.className = 'sdk-table';
      this.tableElement.appendChild(renderTableHead(this.schema));
      
      wrapper.appendChild(this.tableElement);
      this.container.appendChild(wrapper);
    }
  
    /**
     * Carga los datos de ejemplo en los campos
     */
    loadExample() {
      if (!this.example) return;
      
      this.schema.forEach(field => {
        const input = this.formElement.elements[field.key];
        if (input && this.example[field.key] !== undefined) {
          input.value = this.example[field.key];
        }
      });
    }
  
    /**
     * Añade una nueva fila con los datos del formulario
     */
    addRow() {
      const newRow = {};
      let isValid = true;
      
      this.schema.forEach(field => {
        const input = this.formElement.elements[field.key];
        if (input) {
          const value = input.value.trim();
          if (field.required && !value) {
            isValid = false;
          }
          newRow[field.key] = value;
        }
      });
      
      if (!isValid) return;
      
      this.rows.push(newRow);
      this.formElement.reset();
      
      this.saveState();
      this.renderTable();
      this.validate();
      
      if (this.onRowAdded) {
        this.onRowAdded(newRow);
      }
      
      if (this.events) {
        this.events.emit('builder:row:added', { id: this.id, row: newRow });
      }
    }
  
    /**
     * Renderiza el cuerpo de la tabla
     */
    renderTable() {
      const oldBody = this.tableElement.querySelector('tbody');
      if (oldBody) {
        this.tableElement.removeChild(oldBody);
      }
      
      const tbody = renderTableBody(this.rows, this.schema);
      this.tableElement.appendChild(tbody);
    }
  
    /**
     * Limpia el estado
     */
    clear() {
      this.rows = [];
      this.saveState();
      this.renderTable();
      this.statusElement.textContent = '';
    }
  
    /**
     * Retorna copia de las filas
     */
    getRows() {
      return [...this.rows];
    }
  
    /**
     * Guarda el estado
     */
    saveState() {
      if (this.storage) {
        this.storage.set(`${this.id}_rows`, this.rows);
      }
    }
  
    /**
     * Ejecuta reglas de validación
     */
    validate() {
      if (!this.validationRules || this.validationRules.length === 0) return [];
      
      let warnings = [];
      this.validationRules.forEach(rule => {
        if (rule.check) {
          const result = rule.check(this.rows, this.schema);
          if (result && result.length > 0) {
            warnings = warnings.concat(result.map(w => rule.warn + ': ' + w));
          }
        }
      });
      
      if (warnings.length > 0) {
        this.statusElement.innerHTML = '';
        warnings.forEach(w => {
          const p = document.createElement('p');
          p.className = 'sdk-warning';
          p.textContent = `⚠️ ${w}`;
          this.statusElement.appendChild(p);
        });
      } else {
        this.statusElement.innerHTML = '';
      }
      
      return warnings;
    }
  }
  

  /* --- builders/index.js --- */

  
  /**
   * Inicializa módulo builders
   * @param {Object} storage - Instancia de almacenamiento
   * @param {Object} events - Instancia de EventBus
   * @returns {Object} API
   */
  function createBuilders(storage, events) {
    const instances = new Map();
    
    return {
      /**
       * Crea e inicializa un FormEngine
       * @param {Object} config 
       * @returns {FormEngine}
       */
      create(config) {
        const fullConfig = {
          ...config,
          storage,
          events
        };
        
        const engine = new FormEngine(fullConfig);
        engine.init();
        instances.set(config.id, engine);
        return engine;
      },
      
      /**
       * Obtiene todos los constructores
       * @returns {Map}
       */
      getAll() {
        return instances;
      }
    };
  }
  

  /* --- simulators/registry.js --- */
  /**
   * Registro de plugins de simuladores
   */
  class SimulatorRegistry {
    /**
     * @param {Object} events - Event bus
     * @param {Object} gamification - Sistema de gamificación
     */
    constructor(events, gamification) {
      this.events = events;
      this.gamification = gamification;
      this.plugins = new Map();
      this.activeSimulators = [];
    }
  
    /**
     * Registra un plugin
     * @param {Object} plugin 
     */
    register(plugin) {
      if (!plugin.type || typeof plugin.render !== 'function') {
        console.warn('Plugin inválido. Debe tener type y render()');
        return;
      }
      this.plugins.set(plugin.type, plugin);
    }
  
    /**
     * Escanea el DOM e inicializa simuladores
     */
    init() {
      const containers = document.querySelectorAll('[data-simulator], [class*="sim-"][class*="-container"]');
      
      containers.forEach(container => {
        let type = container.getAttribute('data-simulator');
        if (!type) {
          // Extraer type de clase, ej. sim-quiz-container -> quiz
          const match = container.className.match(/sim-([a-z0-9-]+)-container/i);
          if (match) type = match[1];
        }
        
        if (type && this.plugins.has(type)) {
          const PluginClass = this.plugins.get(type);
          // Asumiendo que PluginClass es una clase que extiende BaseSimulator
          const instance = new PluginClass({
            container,
            events: this.events,
            gamification: this.gamification,
            // Pasar dataset como config adicional
            ...container.dataset
          });
          
          instance.render(container);
          this.activeSimulators.push(instance);
        }
      });
    }
  
    /**
     * Obtiene un plugin
     * @param {string} type 
     * @returns {Object}
     */
    get(type) {
      return this.plugins.get(type);
    }
  
    /**
     * Retorna todos los plugins
     * @returns {Map}
     */
    getAll() {
      return this.plugins;
    }
  
    /**
     * Limpieza
     */
    destroy() {
      this.activeSimulators.forEach(sim => {
        if (typeof sim.destroy === 'function') {
          sim.destroy();
        }
      });
      this.activeSimulators = [];
    }
  }
  

  /* --- simulators/base-simulator.js --- */
  /**
   * Clase base para simuladores
   */
  class BaseSimulator {
    /**
     * @param {Object} config 
     * @param {string} config.type
     * @param {string} config.label
     * @param {number} config.xpReward
     * @param {HTMLElement} config.container
     * @param {Object} config.events
     * @param {Object} config.gamification
     */
    constructor(config) {
      this.type = config.type;
      this.label = config.label || 'Simulador';
      this.xpReward = config.xpReward || 10;
      this.container = config.container;
      this.events = config.events;
      this.gamification = config.gamification;
    }
  
    /**
     * Método abstracto para renderizar
     * @param {HTMLElement} container 
     */
    render(container) {
      throw new Error('El método render() debe ser implementado');
    }
  
    /**
     * Validación opcional
     * @param {Object} state 
     * @returns {boolean}
     */
    validate(state) {
      return true;
    }
  
    /**
     * Otorga puntos de experiencia
     */
    awardXP() {
      if (this.gamification) {
        this.gamification.addXP(this.xpReward, this.label);
      }
    }
  
    /**
     * Emite evento
     * @param {string} name 
     * @param {Object} detail 
     */
    emitEvent(name, detail = {}) {
      if (this.events) {
        this.events.emit(`simulator:${this.type}:${name}`, {
          simulator: this,
          ...detail
        });
      }
    }
  
    /**
     * Limpieza
     */
    destroy() {
      if (this.container) {
        this.container.innerHTML = '';
      }
    }
  }
  

  /* --- simulators/dnd-engine.js --- */
  /**
   * Motor reutilizable para Drag and Drop
   */
  class DnDEngine {
    /**
     * @param {Object} config 
     * @param {HTMLElement} config.canvas - Área de soltado
     * @param {HTMLElement} config.palette - Área de elementos arrastrables
     * @param {Function} config.onDrop - Callback al soltar
     * @param {Function} config.onReorder - Callback al reordenar
     * @param {Function} config.onDelete - Callback al eliminar
     */
    constructor(config) {
      this.canvas = config.canvas;
      this.palette = config.palette;
      this.onDrop = config.onDrop || (() => {});
      this.onReorder = config.onReorder || (() => {});
      this.onDelete = config.onDelete || (() => {});
      
      this.draggedItemType = null;
      this.draggedItemLabel = null;
    }
  
    /**
     * Inicializa listeners
     */
    init() {
      if (!this.canvas || !this.palette) return;
  
      this.canvas.addEventListener('dragover', (e) => {
        e.preventDefault();
        this.canvas.classList.add('sdk-drag-over');
      });
  
      this.canvas.addEventListener('dragleave', () => {
        this.canvas.classList.remove('sdk-drag-over');
      });
  
      this.canvas.addEventListener('drop', (e) => {
        e.preventDefault();
        this.canvas.classList.remove('sdk-drag-over');
        this.handleDrop(e);
      });
    }
  
    /**
     * Registra un elemento arrastrable
     * @param {string} type 
     * @param {string} label 
     * @param {string} icon 
     */
    addPaletteItem(type, label, icon = '') {
      const item = document.createElement('div');
      item.className = 'sdk-dnd-palette-item';
      item.draggable = true;
      item.dataset.type = type;
      item.dataset.label = label;
      item.innerHTML = `<span>${icon}</span> <span>${label}</span>`;
      
      item.addEventListener('dragstart', (e) => {
        this.draggedItemType = type;
        this.draggedItemLabel = label;
        e.dataTransfer.setData('text/plain', type);
        e.dataTransfer.effectAllowed = 'copy';
      });
      
      this.palette.appendChild(item);
    }
  
    /**
     * Procesa el evento de soltar
     * @param {DragEvent} event 
     */
    handleDrop(event) {
      if (!this.draggedItemType) return;
      
      const wrapper = document.createElement('div');
      wrapper.className = 'sdk-dnd-canvas-item';
      wrapper.dataset.type = this.draggedItemType;
      
      const content = document.createElement('div');
      content.className = 'sdk-dnd-content';
      content.textContent = this.draggedItemLabel;
      
      const toolbar = document.createElement('div');
      toolbar.className = 'sdk-dnd-toolbar';
      
      const btnUp = document.createElement('button');
      btnUp.textContent = '↑';
      btnUp.onclick = () => this.handleReorder(wrapper, 'up');
      
      const btnDown = document.createElement('button');
      btnDown.textContent = '↓';
      btnDown.onclick = () => this.handleReorder(wrapper, 'down');
      
      const btnDel = document.createElement('button');
      btnDel.textContent = '×';
      btnDel.className = 'sdk-text-danger';
      btnDel.onclick = () => this.handleDelete(wrapper);
      
      toolbar.appendChild(btnUp);
      toolbar.appendChild(btnDown);
      toolbar.appendChild(btnDel);
      
      wrapper.appendChild(content);
      wrapper.appendChild(toolbar);
      
      this.canvas.appendChild(wrapper);
      this.onDrop({ type: this.draggedItemType, label: this.draggedItemLabel, element: wrapper });
      
      this.draggedItemType = null;
      this.draggedItemLabel = null;
    }
  
    /**
     * Reordena un elemento
     * @param {HTMLElement} wrapper 
     * @param {string} direction 'up' o 'down'
     */
    handleReorder(wrapper, direction) {
      if (direction === 'up' && wrapper.previousElementSibling) {
        this.canvas.insertBefore(wrapper, wrapper.previousElementSibling);
      } else if (direction === 'down' && wrapper.nextElementSibling) {
        this.canvas.insertBefore(wrapper.nextElementSibling, wrapper);
      }
      this.onReorder({ element: wrapper, direction });
    }
  
    /**
     * Elimina un elemento
     * @param {HTMLElement} wrapper 
     */
    handleDelete(wrapper) {
      this.canvas.removeChild(wrapper);
      this.onDelete({ element: wrapper });
    }
  
    /**
     * Retorna los elementos actuales en el canvas
     * @returns {Array}
     */
    getCanvasElements() {
      return Array.from(this.canvas.children).map(el => ({
        type: el.dataset.type,
        element: el
      }));
    }
  
    /**
     * Limpia el canvas
     */
    clear() {
      this.canvas.innerHTML = '';
    }
  
    /**
     * Limpia eventos
     */
    destroy() {
      // Los eventos en canvas se pierden si se elimina del DOM
    }
  }
  

  /* --- simulators/index.js --- */
  
  
  /**
   * Inicializa módulo simulators
   * @param {Object} events - Instancia de EventBus
   * @param {Object} gamification - Instancia de GamificationEngine
   * @returns {Object} API
   */
  function createSimulators(events, gamification) {
    const registry = new SimulatorRegistry(events, gamification);
    
    return {
      /**
       * Registra un plugin
       * @param {Object} plugin 
       */
      register(plugin) {
        registry.register(plugin);
      },
      
      /**
       * Inicializa todos los simuladores en el DOM
       */
      init() {
        registry.init();
      },
      
      /**
       * Obtiene un plugin
       * @param {string} type 
       * @returns {Object}
       */
      get(type) {
        return registry.get(type);
      },
      
      /**
       * Limpieza
       */
      destroy() {
        registry.destroy();
      }
    };
  }
  

  /* --- simulators/plugins/quiz-plugin.js --- */
  
  
  /**
   * Plugin de simulador de cuestionario (Quiz)
   */
  class QuizPlugin extends BaseSimulator {
    constructor(config) {
      super({
        type: 'quiz',
        label: 'Quiz',
        xpReward: 15,
        ...config
      });
      
      // Parse questions from config or set defaults
      try {
        this.questions = config.questions ? JSON.parse(config.questions) : [];
      } catch(e) {
        this.questions = [];
      }
      
      this.currentQuestion = null;
    }
  
    /**
     * @param {HTMLElement} container 
     */
    render(container) {
      this.container = container;
      this.container.innerHTML = '';
      
      if (!this.questions || this.questions.length === 0) {
        this.container.textContent = 'No hay preguntas configuradas.';
        return;
      }
      
      // Pick random question
      const idx = Math.floor(Math.random() * this.questions.length);
      this.currentQuestion = this.questions[idx];
      
      const card = document.createElement('div');
      card.className = 'sdk-quiz-card';
      
      const qText = document.createElement('h3');
      qText.textContent = this.currentQuestion.question;
      card.appendChild(qText);
      
      const optionsContainer = document.createElement('div');
      optionsContainer.className = 'sdk-quiz-options';
      
      this.currentQuestion.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'sdk-btn sdk-btn-outline';
        btn.textContent = opt;
        btn.onclick = () => this.evaluateAnswer(i, btn, optionsContainer);
        optionsContainer.appendChild(btn);
      });
      
      card.appendChild(optionsContainer);
      
      const feedback = document.createElement('div');
      feedback.className = 'sdk-quiz-feedback';
      feedback.style.display = 'none';
      card.appendChild(feedback);
      
      this.container.appendChild(card);
    }
  
    /**
     * Evalúa la respuesta
     * @param {number} selectedIdx 
     * @param {HTMLElement} btn 
     * @param {HTMLElement} container 
     */
    evaluateAnswer(selectedIdx, btn, container) {
      // Disable buttons
      Array.from(container.children).forEach(b => {
        b.disabled = true;
      });
      
      const isCorrect = selectedIdx === this.currentQuestion.correct;
      const feedback = this.container.querySelector('.sdk-quiz-feedback');
      feedback.style.display = 'block';
      
      if (isCorrect) {
        btn.classList.add('sdk-correct');
        feedback.textContent = '¡Correcto!';
        feedback.className = 'sdk-quiz-feedback sdk-text-success';
        this.awardXP();
        this.emitEvent('completed', { success: true });
      } else {
        btn.classList.add('sdk-incorrect');
        feedback.textContent = 'Incorrecto. Intenta de nuevo.';
        feedback.className = 'sdk-quiz-feedback sdk-text-danger';
        this.emitEvent('completed', { success: false });
      }
      
      setTimeout(() => {
        this.render(this.container);
      }, 2000);
    }
  }
  
  // Configuración requerida para el registro
  QuizPlugin.type = 'quiz';
  

  /* --- simulators/plugins/debug-plugin.js --- */
  
  
  /**
   * Plugin de simulador de depuración (Fix-the-Bug)
   */
  class DebugPlugin extends BaseSimulator {
    constructor(config) {
      super({
        type: 'debug',
        label: 'Debug',
        xpReward: 20,
        ...config
      });
      
      try {
        this.challenges = config.challenges ? JSON.parse(config.challenges) : [];
      } catch(e) {
        this.challenges = [];
      }
      
      this.currentChallenge = null;
    }
  
    /**
     * @param {HTMLElement} container 
     */
    render(container) {
      this.container = container;
      this.container.innerHTML = '';
      
      if (!this.challenges || this.challenges.length === 0) {
        this.container.textContent = 'No hay retos configurados.';
        return;
      }
      
      const idx = Math.floor(Math.random() * this.challenges.length);
      this.currentChallenge = this.challenges[idx];
      
      const wrapper = document.createElement('div');
      wrapper.className = 'sdk-debug-challenge';
      
      const title = document.createElement('h3');
      title.textContent = this.currentChallenge.title || 'Encuentra el error';
      wrapper.appendChild(title);
      
      const codeBlock = document.createElement('pre');
      codeBlock.className = 'sdk-code-block sdk-bg-dark sdk-text-light';
      codeBlock.textContent = this.currentChallenge.buggyCode;
      wrapper.appendChild(codeBlock);
      
      const optionsContainer = document.createElement('div');
      optionsContainer.className = 'sdk-debug-options';
      
      this.currentChallenge.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'sdk-btn sdk-btn-secondary';
        btn.textContent = opt;
        btn.onclick = () => this.evaluate(i, btn, optionsContainer, wrapper);
        optionsContainer.appendChild(btn);
      });
      
      wrapper.appendChild(optionsContainer);
      this.container.appendChild(wrapper);
    }
  
    /**
     * Evalúa la solución
     * @param {number} selectedIdx 
     * @param {HTMLElement} btn 
     * @param {HTMLElement} container 
     * @param {HTMLElement} wrapper 
     */
    evaluate(selectedIdx, btn, container, wrapper) {
      Array.from(container.children).forEach(b => {
        b.disabled = true;
      });
      
      const isCorrect = selectedIdx === this.currentChallenge.correct;
      
      let explanationDiv = wrapper.querySelector('.sdk-debug-explanation');
      if (!explanationDiv) {
        explanationDiv = document.createElement('div');
        explanationDiv.className = 'sdk-debug-explanation';
        wrapper.appendChild(explanationDiv);
      }
      
      if (isCorrect) {
        btn.classList.add('sdk-btn-success');
        explanationDiv.innerHTML = ''; const p1 = document.createElement('p'); p1.className = 'sdk-text-success'; p1.textContent = '¡Solucionado!'; const p2 = document.createElement('p'); p2.textContent = this.currentChallenge.explanation; explanationDiv.appendChild(p1); explanationDiv.appendChild(p2);
        this.awardXP();
        this.emitEvent('solved', { challenge: this.currentChallenge });
        
        const nextBtn = document.createElement('button');
        nextBtn.className = 'sdk-btn sdk-btn-primary sdk-mt-2';
        nextBtn.textContent = 'Siguiente reto';
        nextBtn.onclick = () => this.render(this.container);
        explanationDiv.appendChild(nextBtn);
        
      } else {
        btn.classList.add('sdk-btn-danger');
        explanationDiv.innerHTML = ''; const p1 = document.createElement('p'); p1.className = 'sdk-text-danger'; p1.textContent = 'Esa no es la solución. Revisa el código de nuevo.'; explanationDiv.appendChild(p1);
        
        setTimeout(() => {
          Array.from(container.children).forEach(b => {
            b.disabled = false;
          });
          btn.classList.remove('sdk-btn-danger');
          explanationDiv.innerHTML = '';
        }, 2000);
      }
    }
  }
  
  DebugPlugin.type = 'debug';
  


  // SDK API
  const DevBrainSDK = {
    QuizPlugin,
    DebugPlugin,
    createApp: function(options = {}) {
      const storagePrefix = options.storagePrefix || 'devbrain_sdk';
      const storage = new StorageAdapter(storagePrefix);
      const events = new EventBus();
      const config = new ConfigLoader(options);
      
      const gamification = createGamification(storage, events, options.levels);
      
      const navigation = createNavigation(storage, events, {
        container: options.routerContainer,
        sidebarContainer: options.sidebarContainer,
        modules: options.modules || []
      });
      
      const builders = createBuilders(storage, events);
      
      const simulators = createSimulators(events, gamification);
      
      return {
        storage,
        events,
        config,
        gamification,
        navigation,
        builders,
        simulators
      };
    }
  };
  
  global.DevBrainSDK = DevBrainSDK;
})(window);


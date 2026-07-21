/* Renderizador único de bloques SSOT. El HTML solo declara data-code-module. */

const CODE_LANG = {
  java: { icon: '☕', label: 'Java' },
  xml: { icon: '📄', label: 'XML' },
  properties: { icon: '⚙️', label: 'Properties' },
  sql: { icon: '📊', label: 'SQL' },
  powershell: { icon: '🪟', label: 'PowerShell' },
  http: { icon: '🌐', label: 'HTTP' },
  text: { icon: '📝', label: 'Texto' },
  json: { icon: '📋', label: 'JSON' },
  bash: { icon: '💻', label: 'Bash' }
};

function renderCodeBlock(container, block) {
  const language = CODE_LANG[block.lang] || { icon: '📄', label: block.lang || 'Texto' };
  const wrapper = document.createElement('article');
  wrapper.className = 'code-window';

  const header = document.createElement('header');
  header.className = 'code-window-header';

  const controls = document.createElement('div');
  controls.className = 'code-window-controls';
  controls.innerHTML = `
    <span class="control-dot close"></span>
    <span class="control-dot minimize"></span>
    <span class="control-dot maximize"></span>
  `;

  const title = document.createElement('div');
  title.className = 'code-window-title';
  title.innerHTML = `<span aria-hidden="true">${language.icon}</span>`;
  const path = document.createElement('span');
  path.className = 'code-file-path';
  path.textContent = block.file;
  const badge = document.createElement('span');
  badge.className = 'code-lang-badge';
  badge.textContent = language.label;
  title.append(path, badge);

  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'btn btn-ghost btn-copy-code';
  copy.setAttribute('aria-label', `Copiar ${block.file}`);
  copy.textContent = '📋 Copiar';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      copy.textContent = '✅ Copiado';
      window.setTimeout(() => { copy.textContent = '📋 Copiar'; }, 1800);
    } catch {
      copy.textContent = '⚠️ Copia manual';
      window.setTimeout(() => { copy.textContent = '📋 Copiar'; }, 1800);
    }
  });

  header.append(controls, title, copy);

  const pre = document.createElement('pre');
  pre.className = 'hljs-pre';
  const code = document.createElement('code');
  code.className = `language-${block.lang || 'text'}`;
  code.textContent = block.code;
  pre.appendChild(code);
  wrapper.append(header, pre);
  container.appendChild(wrapper);
  if (window.Prism) window.Prism.highlightElement(code);
}

function renderPromptBox(container, prompt) {
  const box = document.createElement('article');
  box.className = 'prompt-box';
  const label = document.createElement('strong');
  label.textContent = '🤖 Prompt para practicar';
  const text = document.createElement('p');
  text.textContent = prompt.text;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'btn btn-ghost';
  copy.textContent = '📋 Copiar prompt';
  copy.addEventListener('click', async () => {
    await navigator.clipboard.writeText(prompt.text);
    copy.textContent = '✅ Copiado';
    window.setTimeout(() => { copy.textContent = '📋 Copiar prompt'; }, 1800);
  });
  box.append(label, text, copy);
  container.appendChild(box);
}

function renderAllCodeBlocks(root = document) {
  root.querySelectorAll('[data-code-module]').forEach(container => {
    const moduleId = container.dataset.codeModule;
    const module = MODULES_CONTENT[moduleId];
    if (!module || container.dataset.rendered === 'true') return;
    container.replaceChildren();
    (module.codeBlocks || module.blocks || []).forEach(block => {
      if (block.type === 'prompt') renderPromptBox(container, block);
      else renderCodeBlock(container, block);
    });
    container.dataset.rendered = 'true';
  });
}

window.renderAllCodeBlocks = renderAllCodeBlocks;

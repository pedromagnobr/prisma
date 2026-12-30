const { Plugin, addIcon, getIcon: stepIcon } = require('obsidian');
addIcon('prisma-url-global', '<g transform="scale(4.1667)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.6A8 8 0 1 0 18.4 16M21 3 12 12M15 3h6v6"/></g>');
addIcon('prisma-link-interno', '<g transform="scale(4.1667)" fill="none" stroke="currentColor" style="stroke-width: var(--icon-stroke, 2)" stroke-linecap="round" stroke-linejoin="round"><path d="M13.1404 10C13.6728 10.3955 14.1134 10.9001 14.4322 11.4796C14.7511 12.0591 14.9407 12.6999 14.9882 13.3586C15.0357 14.0172 14.94 14.6783 14.7076 15.297C14.4751 15.9157 14.1115 16.4775 13.6412 16.9443L10.8588 19.7073C9.98423 20.5462 8.81284 21.0103 7.59697 20.9998C6.38109 20.9893 5.21801 20.505 4.35822 19.6512C3.49844 18.7974 3.01074 17.6424 3.00018 16.435C2.98961 15.2276 3.45702 14.0644 4.30173 13.1959L5.88768 11.6117M10.8596 14C10.3272 13.6045 9.88658 13.0999 9.56776 12.5204C9.24894 11.9409 9.05935 11.3001 9.01185 10.6414C8.96435 9.98279 9.06004 9.32171 9.29245 8.70302C9.52486 8.08433 9.88853 7.52251 10.3588 7.05567L13.1412 4.29268C14.0158 3.45384 15.1872 2.98968 16.403 3.00017C17.6189 3.01067 18.782 3.49497 19.6418 4.34877C20.5016 5.20257 20.9893 6.35756 20.9998 7.56498C21.0104 8.77239 20.543 9.93562 19.6983 10.8041L18.1123 12.379"/></g>');
addIcon('prisma-link-externo', '<g transform="scale(4.1667)" fill="none" stroke="currentColor" style="stroke-width: var(--icon-stroke, 2)" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 1 1 0 10h-2M8 12h8"/></g>');
const LINK_MENU_ICONS = { 'lucide-link': 'prisma-link-interno', 'lucide-external-link': 'prisma-link-externo' };
const FOLDER_STEPS = [
  { label: 'Retroceder', icon: 'arrow-left', clicked: 'circle-arrow-left', ended: 'arrow-left-to-line' },
  { label: 'Prosseguir', icon: 'arrow-right', clicked: 'circle-arrow-right', ended: 'arrow-right-to-line' }
];
const FOLDER_STEP_CLICK = 1000;
const folderStepClicks = new WeakMap();
const folderStepIcons = new WeakMap();
function folderStepScope(button) {
  return button.closest('.workspace-leaf, .hover-popover') || button;
}
function paintFolderStep(button) {
  const index = Number(button.getAttribute('data-prisma-folder-step'));
  const click = folderStepClicks.get(folderStepScope(button));
  const clicked = !!click && click.index === index && click.welcome === !!button.closest('.bv-nav');
  const step = FOLDER_STEPS[index];
  const name = clicked ? step.clicked : button.classList.contains('prisma-navigation-unavailable') ? step.ended : step.icon;
  button.classList.toggle('prisma-navigation-clicked', clicked);
  const host = button.querySelector('.bv-nav-glyph, .menu-item-icon') || button;
  const current = host.querySelector('svg');
  if (current && folderStepIcons.get(current) === name) return;
  const icon = stepIcon(name); if (!icon) return;
  folderStepIcons.set(icon, name);
  if (current) current.replaceWith(icon); else host.prepend(icon);
}
function clickFolderStep(button, index) {
  if (button.classList.contains('prisma-navigation-unavailable')) return;
  const scope = folderStepScope(button), win = button.ownerDocument.defaultView;
  const click = { index, welcome: !!button.closest('.bv-nav'), until: Date.now() + FOLDER_STEP_CLICK };
  folderStepClicks.set(scope, click);
  const paint = () => {
    if (folderStepClicks.get(scope) !== click) return;
    if (Date.now() >= click.until) folderStepClicks.delete(scope);
    else win.requestAnimationFrame(paint);
    if (scope === button) paintFolderStep(button);
    else scope.querySelectorAll('[data-prisma-folder-step]').forEach(paintFolderStep);
  };
  paint();
}
function setFolderNavigationState(button, index, enabled) {
  const step = String(index);
  const disabled = String(!enabled);
  if (button.getAttribute('data-prisma-folder-step') !== step) button.setAttribute('data-prisma-folder-step', step);
  button.classList.toggle('prisma-navigation-unavailable', !enabled);
  if (button.getAttribute('aria-disabled') !== disabled) button.setAttribute('aria-disabled', disabled);
  if (button.tagName === 'BUTTON' && button.disabled !== !enabled) button.disabled = !enabled;
  paintFolderStep(button);
}
const prismaMessage = text => /prisma/i.test(text) ? text : 'Prisma: ' + text;
const ProfileSettings = (() => {
function fields(source, allowed, names = allowed) {
  const result = Object.create(null);
  for (const line of source.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const match = /^[ \t]*([^:]+):[ \t]*(.*)$/.exec(line);
    const name = match?.[1].trim().toLowerCase();
    if (!allowed.includes(name)) throw Error('Use somente os campos ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' e ' + names.at(-1) : names.join('')) + '.');
    if (Object.hasOwn(result, name)) throw Error('Campo repetido: ' + name + '.');
    let value = match[2].trim();
    if (/^(".*"|'.*')$/.test(value)) value = value.slice(1, -1).trim();
    result[name] = value;
  }
  return result;
}
function value(value) {
  if (!value || value.toLocaleLowerCase('pt-BR') === 'nenhum') return null;
  if (/^\[\[[^\]\r\n]+\]\]$/.test(value.trim())) throw Error('Informe uma referência de perfil completa, como [[Nota]].perfil.perfil ou [[Nota]].linha.13.');
  const reference = /^\[\[([^\]\r\n]+)\]\]\.(?:linha\.(\d+)|perfil\.(.+))$/.exec(value);
  if (reference) {
    const profile = { target: reference[1].split('|')[0].trim() };
    if (!profile.target) return null;
    if (reference[2] !== undefined) {
      profile.line = Number(reference[2]);
      return Number.isSafeInteger(profile.line) && profile.line > 0 ? profile : null;
    }
    const name = reference[3].trim().normalize('NFC');
    if (!name || /\s/u.test(name) || name.toLocaleLowerCase('pt-BR') === 'nenhum') return null;
    return { ...profile, profileName: name };
  }
  const name = value.trim().normalize('NFC');
  return name && !/\s/u.test(name) && !name.startsWith('[[') ? { name } : null;
}
function blocks(text, language) {
  const lines = text.split(/\r?\n/), result = [];
  let fence = null, start = 0, selected = false;
  for (let index = 0; index < lines.length; index++) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(lines[index].replace(/^\uFEFF/, ''));
    if (!marker) continue;
    if (fence) {
      if (marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) {
        if (selected) result.push({ line: start + 1, endLine: index, source: lines.slice(start + 1, index).join('\n') });
        fence = null;
      }
    } else { fence = marker[1]; start = index; selected = [].concat(language).includes(marker[2].trim()); }
  }
  return result;
}
async function resolve(plugin, local, sourcePath, language, parse, readFields, visited = new Set()) {
  const profile = local.profile;
  if (!profile?.target) return local;
  if (visited.size >= 32) return null;
  try {
    const file = plugin.app.metadataCache.getFirstLinkpathDest(profile.target, sourcePath);
    if (!file || file.extension !== 'md') return null;
    let read = plugin.profileFiles.get(file.path);
    if (!read) {
      read = plugin.app.vault.cachedRead(file).then(text => blocks(text, language).map(block => {
        try { const options = parse(block.source, file.path); return { ...block, options, profile: options.profile }; }
        catch (_) { let profile = null; try { profile = value(readFields(block.source).perfil); } catch (_) {} return { ...block, options: null, profile }; }
      })).catch(error => { if (plugin.profileFiles.get(file.path) === read) plugin.profileFiles.delete(file.path); throw error; });
      plugin.profileFiles.set(file.path, read);
    }
    const block = (await read).find(block => profile.profileName !== undefined ? block.profile?.name === profile.profileName : block.line === profile.line);
    if (!block?.options?.profile) return null;
    const key = file.path + '\n' + block.line;
    if (visited.has(key)) return null;
    visited.add(key);
    return resolve(plugin, { ...block.options, configLine: block.line }, file.path, language, parse, readFields, visited);
  } catch (_) { return null; }
}
function alternativeText(text) {
  return text?.toLocaleLowerCase('pt-BR') === 'nenhum' ? '' : text || '';
}
function shortText(text, alternative) {
  if (alternative && [...alternative].length > [...text].length) throw Error('O trecho deve ser menor que o texto.');
  return alternative || '';
}
return { fields, value, blocks, resolve, shortText, alternativeText };

})();
const SearchPlugin = (() => {
const module = { exports: {} }; const exports = module.exports;
const { Plugin, MarkdownRenderChild, MarkdownRenderer, MarkdownView, Component, Notice, Platform, Scope, setIcon, getIcon, setTooltip } = require('obsidian');

const LANGUAGE = 'pesquisa-nativa';
const DEFAULT_FAVORITE = 'https://pedromx.com/prisma';
const DEFAULT_TEXT = 'Pesquisar na nota';
const linkContentCache = new WeakMap();
const nativeEditorClasses = new WeakMap();
const nativeCopyEditors = new WeakMap();
const iconConfirmations = new WeakMap();
function confirmIcon(icon, name, restore, owner) {
  let state = iconConfirmations.get(icon);
  if (!state) { state = {}; iconConfirmations.set(icon, state); owner.register(() => { clearTimeout(state.timer); iconConfirmations.delete(icon); }); }
  clearTimeout(state.timer); setIcon(icon, name);
  state.timer = setTimeout(() => setIcon(icon, restore), 1000);
}
function embeddedSearchHeading(markdown) {
  if (!markdown.includes('!((')) return false;
  const match = /^ {0,3}#{1,6}[ \t]+(.+)$/.exec(markdown); if (!match) return false;
  const text = match[1].replace(/[ \t]+#+[ \t]*$/, '').trim(), tokens = referenceTokens(text);
  return tokens.length === 1 && tokens[0].embed && tokens[0].from === 0 && tokens[0].to === text.length;
}
function searchOnlyHeading(element) {
  if (!(/^H[1-6]$/.test(element?.tagName || '') || element?.classList?.contains('HyperMD-header')) || !element.querySelector('.pn-remote-embed')) return false;
  const clone = element.cloneNode(true);
  clone.querySelectorAll('.pn-remote-embed, .prisma-copier, .plugin-copy-section-buttons, .pn-sr-only').forEach(node => node.remove());
  return !clone.textContent.replace(/^ {0,3}#{1,6}(?:[ \t]+|$)/, '').trim();
}
let accessibleId = 0;
function editorManagedText(element) {
  const editor = element.closest?.('.cm-content, [contenteditable="true"]');
  if (!editor) return false;
  const rendered = element.closest('.cm-embed-block, .cm-preview-code-block, .markdown-rendered, [contenteditable="false"]');
  return !rendered || !editor.contains(rendered);
}
function accessibleName(element, text) {
  const label = element.ownerDocument.createElement('span');
  label.className = 'pn-sr-only'; label.hidden = true;
  label.id = 'pn-label-' + (++accessibleId);
  label.textContent = text;
  const editor = editorManagedText(element) ? element.closest('.cm-content, [contenteditable="true"]') : null;
  const host = editor ? editor.parentElement : ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName) ? element.parentElement : element;
  (host || element).appendChild(label);
  element.setAttribute('aria-labelledby', label.id);
}
function silenceHoverHints(root) {
  for (const element of [root, ...root.querySelectorAll('[title], [aria-label]')]) {
    if (element.matches?.('a.pn-search-link[href]')) continue;
    if (editorManagedText(element) || element.closest?.('.internal-embed, .markdown-embed, .file-embed, .media-embed, .pn-native-editor')) continue;
    element.removeAttribute('title');
    const label = element.getAttribute('aria-label');
    if (label && !element.hasAttribute('aria-labelledby')) accessibleName(element, label);
    element.removeAttribute('aria-label');
  }
}
function configFields(source) { return ProfileSettings.fields(source, ['perfil', 'elementos', 'texto', 'trecho', 'invertido', 'foco', 'pagina-inicial', 'favorito', ...[1, 2, 3, 4, 5, 6].flatMap(number => ['n' + number, 'u' + number])], ['perfil', 'elementos', 'texto', 'trecho', 'invertido', 'foco', 'pagina-inicial', 'favorito', 'n1-6', 'u1-6']); }
function boxText(source) {
  return configFields(source).texto || DEFAULT_TEXT;
}
const BUTTON_OPTION = /^b[1-6]$/;
let configuredButtons = [];
const buttonOption = number => ({
  name: 'b' + number, action: 'b' + number, number, optional: true,
  get button() { return configuredButtons.find(button => button.number === number); },
  get label() { return this.button?.name || 'Botão ' + number; },
  get icon() { return this.button?.icon || 'mouse-pointer-click'; },
  get hover() { return this.button?.hover || this.icon; }
});
function requireButton(option) {
  if (option?.number && !option.button) throw new Error('Configure o botão ' + option.number + ' no elemento Prisma da nota marcada.');
}
const SEARCH_OPTIONS = [
  { name: 'prisma', action: 'prisma', label: 'Prisma', icon: 'pyramid' },
  { name: 'pagina-inicial', action: 'home', label: 'Página Inicial', icon: 'home' },
  { name: 'favorito', action: 'favorite', label: 'Favorito', icon: 'star' },
  { name: 'nota-diaria', action: 'daily', label: 'Nota Diária', icon: 'calendar-days' },
  ...[1, 2, 3, 4, 5, 6].map(level => ({ name: 'h' + level, key: 'h' + level, label: '#' + level, icon: null, title: 'Cabeçalho ' + level, optional: level === 1 || level === 6 })),
  { name: 'tags', key: 'tag', label: 'Etiquetas', icon: 'tags', title: 'Etiquetas' },
  { name: 'link-interno', key: 'internal', label: 'Links internos', icon: 'link', title: 'Links internos' },
  { name: 'link-externo', key: 'external', label: 'Links externos', icon: 'link-2', title: 'Links externos' },
  { name: 'anexos', key: 'attachment', label: 'Anexos', icon: 'paperclip', title: 'Anexos' },
  { name: 'configuracoes', action: 'settings', label: 'Configurações', icon: 'settings' },
  { name: 'barra-lateral', action: 'sidebar', label: 'Barra Lateral', icon: 'panel-left' },
  { name: 'retroceder', action: 'previous', label: FOLDER_STEPS[0].label, icon: FOLDER_STEPS[0].icon },
  { name: 'prosseguir', action: 'next', label: FOLDER_STEPS[1].label, icon: FOLDER_STEPS[1].icon },
  { name: 'explorador-de-arquivos', action: 'explorer', label: 'Explorador de Arquivos', icon: 'folder' },
  { name: 'procurar', action: 'search', label: 'Procurar', icon: 'search' },
  { name: 'marcadores', action: 'bookmarks', label: 'Marcadores', icon: 'bookmark' },
  { name: 'troca-rapida', action: 'switcher', label: 'Troca rápida', icon: 'arrow-left-right' },
  { name: 'criar', action: 'create', label: 'Criar nova nota', icon: 'plus', optional: true },
  { name: 'voltar', action: 'back', label: 'Voltar', icon: 'chevron-left', optional: true },
  { name: 'avancar', action: 'forward', label: 'Avançar', icon: 'chevron-right', optional: true },
  { name: 'url-global', action: 'access', label: 'Acessar a URL global', icon: 'prisma-url-global', optional: true },
  ...[1, 2, 3, 4, 5, 6].flatMap(number => [
    { name: 'n' + number, action: 'n' + number, label: 'Nota ' + number, icon: 'file-text', optional: true },
    { name: 'u' + number, action: 'u' + number, label: 'URL ' + number, icon: 'globe', optional: true }
  ]),
  ...[1, 2, 3, 4, 5, 6].map(buttonOption)
];
const DEFAULT_ELEMENTS = SEARCH_OPTIONS.filter(option => !option.optional);
const INSERT = '```pesquisa-nativa\nperfil: nenhum\nelementos: ' + DEFAULT_ELEMENTS.map(option => option.name).join(', ') + '\ntexto: Pesquisar na nota\ntrecho: nenhum\ninvertido: falso\nfoco: falso\npagina-inicial: https://pedromx.com/pagina-inicial\nfavorito: https://pedromx.com/obsidian\n```\n';
const textCanvases = new WeakMap(), fittedTextNodes = new WeakMap();
function textMeasure(element, weight, slant) {
  const doc = element.ownerDocument;
  let context = textCanvases.get(doc);
  if (!context) { context = doc.createElement('canvas').getContext('2d'); textCanvases.set(doc, context); }
  const style = doc.defaultView.getComputedStyle(element);
  context.font = [slant || style.fontStyle, weight || style.fontWeight, style.fontSize, style.fontFamily].join(' ');
  return text => context.measureText(text).width;
}
function searchTextWidth(input, style = input.ownerDocument.defaultView.getComputedStyle(input)) {
  return input.clientWidth - (Number.parseFloat(style.paddingLeft) || 0) - (Number.parseFloat(style.paddingRight) || 0);
}
function fitsSearchText(input, text) {
  return textMeasure(input)(text) <= searchTextWidth(input);
}
function plainEllipsis(text, width, measure) {
  if (measure(text) <= width) return text;
  const chars = Array.from(text); let low = 0, high = chars.length;
  while (low < high) { const middle = Math.ceil((low + high) / 2); if (measure(chars.slice(0, middle).join('') + '...') <= width) low = middle; else high = middle - 1; }
  return chars.slice(0, low).join('') + '...';
}
function emphasisRuns(text) {
  const tokens = [], space = char => !char || /\s/.test(char), mark = char => /[\p{P}\p{S}]/u.test(char || '');
  let plain = '';
  const flush = () => { if (plain) tokens.push({ text: plain }); plain = ''; };
  for (let index = 0; index < text.length;) {
    const char = text[index];
    if (char === '\\' && /[*_]/.test(text[index + 1] || '')) { plain += text[index + 1]; index += 2; continue; }
    if (char !== '*' && char !== '_') { plain += char; index++; continue; }
    let end = index; while (text[end] === char) end++;
    const before = text[index - 1], after = text[end];
    const left = !space(after) && (!mark(after) || space(before) || mark(before)), right = !space(before) && (!mark(before) || space(after) || mark(after));
    flush();
    tokens.push({ char, count: end - index, length: end - index, open: left && (char === '*' || !right || mark(before)), close: right && (char === '*' || !left || mark(after)) });
    index = end;
  }
  flush();
  for (let close = 0; close < tokens.length; close++) {
    const closer = tokens[close];
    while (closer.close && closer.count) {
      let open = close - 1;
      for (; open >= 0; open--) {
        const opener = tokens[open];
        if (opener.char !== closer.char || !opener.open || !opener.count) continue;
        if ((opener.close || closer.open) && (opener.length + closer.length) % 3 === 0 && (opener.length % 3 || closer.length % 3)) continue;
        break;
      }
      if (open < 0) break;
      const size = Math.min(tokens[open].count, closer.count, 2);
      for (const token of tokens.slice(open + 1, close)) { token[size === 2 ? 'bold' : 'italic'] = true; token.open = token.close = false; }
      tokens[open].count -= size; closer.count -= size;
    }
  }
  const runs = [];
  for (const token of tokens) {
    const value = token.char ? token.char.repeat(token.count) : token.text, bold = !!token.bold, italic = !!token.italic, last = runs.at(-1);
    if (!value) continue;
    if (last && last.bold === bold && last.italic === italic) last.text += value; else runs.push({ text: value, bold, italic });
  }
  return runs;
}
function runsText(runs) {
  return runs.map(run => run.text).join('');
}
function runsEllipsis(runs, width, measure) {
  if (measure(runs) <= width) return runs;
  const cut = count => {
    const kept = [];
    for (const run of runs) { const chars = Array.from(run.text).slice(0, count); count -= chars.length; if (chars.length) kept.push({ ...run, text: chars.join('') }); }
    if (kept.length) kept.at(-1).text += '...'; else kept.push({ text: '...' });
    return kept;
  };
  let low = 0, high = Array.from(runsText(runs)).length;
  while (low < high) { const middle = Math.ceil((low + high) / 2); if (measure(cut(middle)) <= width) low = middle; else high = middle - 1; }
  return cut(low);
}
function fitWelcomeLabels(root) {
  if (root.querySelector('.pn-box')) return;
  const available = Number.parseFloat(root.closest('.boas-vindas')?.style.getPropertyValue('--bv-search-width'));
  const width = Math.min(root.clientWidth, Number.isFinite(available) ? available : root.clientWidth);
  if (!(width > 0)) return;
  const rendered = root.querySelector('.bv-markdown');
  if (!rendered) return;
  const blocks = [...rendered.querySelectorAll('p, h1, h2, h3, h4, h5, h6')].filter(node => !node.parentElement.closest('p, h1, h2, h3, h4, h5, h6'));
  let requiredWidth = 0;
  for (const label of blocks.length ? blocks : [rendered]) {
    const links = [...label.querySelectorAll(root.ownerDocument.body.classList.contains('prisma-indicators') ? 'a.pn-search-link, a.external-link, a.internal-link' : 'a.external-link')];
    const icons = links.reduce((sum, link) => sum + (Number.parseFloat(root.ownerDocument.defaultView.getComputedStyle(link).fontSize) || 16) * .85 + 3, 0);
    const maximum = Math.max(0, width - 2 * icons - 2);
    const walker = root.ownerDocument.createTreeWalker(label, 4), parts = [];
    for (let node; (node = walker.nextNode());) {
      if (node.parentElement.closest('.pn-sr-only, .bv-sr-only, [hidden], .bv-trailing-dots')) continue;
      const saved = fittedTextNodes.get(node);
      const original = saved && saved.rendered === node.nodeValue ? saved.original : node.nodeValue;
      parts.push({ node, original, measure: textMeasure(node.parentElement) });
    }
    const full = parts.reduce((sum, part) => sum + part.measure(part.original), 0);
    requiredWidth = Math.max(requiredWidth, full + 2 * icons + 2);
    let remaining = Math.max(0, maximum - Math.max(0, ...parts.map(part => part.measure('...')))), ended = false, last = null;
    for (const part of parts) {
      let value = part.original;
      if (full > maximum) {
        if (ended) value = '';
        else if (part.measure(value) > remaining) { value = plainEllipsis(value, remaining + part.measure('...'), part.measure).slice(0, -3); ended = true; last = part.node; }
        else { remaining -= part.measure(value); last = part.node; }
      }
      fittedTextNodes.set(part.node, { original: part.original, rendered: value });
      if (part.node.nodeValue !== value) part.node.nodeValue = value;
    }
    let dots = label.querySelector('.bv-trailing-dots');
    if (full > maximum && last) {
      if (!dots) { dots = root.ownerDocument.createElement('span'); dots.className = 'bv-trailing-dots'; dots.textContent = '...'; }
      if (last.nextSibling !== dots) last.parentNode.insertBefore(dots, last.nextSibling);
    } else dots?.remove();
    for (const link of links) link.classList.toggle('bv-link-truncated', !link.textContent.trim());
    label.style.maxWidth = width + 'px';
  }
  return requiredWidth;
}
function miniSearchOption(name) {
  return SEARCH_OPTIONS.find(option => option.name === name && !['home', 'favorite'].includes(option.action) && !/^[nu][1-6]$/.test(option.action || '')) || null;
}
function optionNames(value) {
  const names = value.split(',').map(name => name.trim().toLowerCase()).filter(Boolean);
  const seen = new Set();
  for (const name of names) {
    if (seen.has(name)) throw new Error('Elemento repetido em elementos: ' + name + '.');
    seen.add(name);
  }
  return names;
}
function boxElements(source) {
  const value = configFields(source).elementos;
  const names = optionNames(value || '');
  if (!names.length) return DEFAULT_ELEMENTS;
  if (names.length === 1 && names[0] === 'nenhum') return [];
  if (names.includes('nenhum')) throw new Error('Use elementos: nenhum sozinho ou liste cada elemento individualmente.');
  return names.map(name => {
    const option = SEARCH_OPTIONS.find(option => option.name === name);
    if (!option) throw new Error('Elemento desconhecido em elementos: ' + name + '.');
    return option;
  });
}
const profileValue = ProfileSettings.value;
function boxOptions(source, configPath = '') {
  const fields = configFields(source);
  for (const element of boxElements(source)) {
    requireButton(element);
    if (/^[nu][1-6]$/.test(element.action || '')) navigationTarget(source, element.action);
  }
  const placeholder = fields.texto || DEFAULT_TEXT;
  const alternative = ProfileSettings.alternativeText(fields.trecho);
  const shortPlaceholder = ProfileSettings.shortText(runsText(emphasisRuns(placeholder)), runsText(emphasisRuns(alternative))) ? alternative : '';
  const focus = focusValue(fields.foco);
  return { source, configPath, fields, placeholder, shortPlaceholder, elements: boxElements(source), inverted: focusValue(fields.invertido), profile: profileValue(fields.perfil), focus };
}
function focusValue(value) {
  const text = (value || '').trim().toLocaleLowerCase('pt-BR');
  if (value === undefined || text === 'falso') return false;
  if (text === 'verdadeiro') return true;
  throw new Error('Use verdadeiro ou falso.');
}
const profileBlocks = text => ProfileSettings.blocks(text, LANGUAGE);
async function firstFocusTarget(plugin, source, path) {
  for (const block of profileBlocks(source)) {
    try {
      const local = boxOptions(block.source, path);
      const options = await plugin.resolveProfile(local, path) || local;
      if (options.focus) return { ...block, line: block.line - 1 };
    } catch (_) {}
  }
  return null;
}
class SearchAutofocus {
  constructor(plugin) { this.plugin = plugin; this.app = plugin.app; this.current = null; this.entries = new WeakMap(); }
  watch() {
    if (!this.app.workspace?.on) return;
    for (const event of ['file-open', 'active-leaf-change', 'layout-change']) this.plugin.registerEvent(this.app.workspace.on(event, () => this.refresh()));
    this.plugin.register(() => this.stop());
    this.app.workspace.onLayoutReady?.(() => this.refresh());
  }
  stop() {
    const state = this.current;
    if (!state) return;
    state.cancelled = true; clearTimeout(state.timer); state.cleanup?.(); this.current = null;
  }
  interaction() {
    if (this.current) { this.current.interrupted = true; clearTimeout(this.current.timer); this.current.cleanup?.(); }
  }
  refresh(force = false, requestedLeaf = null, referenceProfile = null) {
    const leaf = requestedLeaf || this.app.workspace?.activeLeaf;
    const view = leaf?.view;
    if (!(view instanceof MarkdownView) || !view.file || !['source', 'preview'].includes(view.getMode())) { this.stop(); return; }
    const mode = view.getMode(), path = view.file.path;
    if (this.plugin.navigation?.modeSwitches.has(leaf)) {
      if (this.current?.leaf === leaf) this.stop();
      return;
    }
    const record = this.plugin.navigation?.records?.get(leaf), opening = record?.path === path ? record : null;
    if (opening?.loading) { if (this.current?.leaf === leaf) this.stop(); return; }
    for (const other of this.app.workspace.getLeavesOfType('markdown')) if (other !== leaf && other.view?.file && !this.entries.has(other) && !this.plugin.navigation?.records?.get(other)) this.entries.set(other, { view: other.view, path: other.view.file.path, mode: other.view.getMode(), opening: null });
    const previous = this.entries.get(leaf);
    if (!force && previous?.path === path && (previous.opening || null) === opening) {
      if (this.current && (this.current.leaf !== leaf || this.current.view !== view || this.current.mode !== mode)) this.stop();
      return;
    }
    this.entries.set(leaf, { view, path, mode, opening });
    this.stop();
    const state = { leaf, view, path, mode, opening, force, referenceProfile, source: view.getViewData(), cancelled: false, interrupted: false, acted: false, attempts: 0 };
    this.current = state;
    const doc = view.containerEl.ownerDocument;
    const cancel = () => { state.interrupted = true; clearTimeout(state.timer); state.cleanup?.(); };
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    events.forEach(event => doc.addEventListener(event, cancel, true));
    const focused = () => { if (this.valid(state) && state.target && !state.acted) this.attempt(state); };
    doc.defaultView?.addEventListener('focus', focused);
    state.cleanup = () => { events.forEach(event => doc.removeEventListener(event, cancel, true)); doc.defaultView?.removeEventListener('focus', focused); };
    this.resolve(state);
  }
  async resolve(state) {
    if (!this.valid(state)) { state.cleanup(); return; }
    state.source = state.view.getViewData();
    const source = state.source;
    let target;
    let savedSource;
    try {
      state.fileSource ??= this.app.vault?.cachedRead?.(state.view.file).catch(() => null);
      savedSource = await state.fileSource;
      const first = state.force ? referenceBlock(source, state.referenceProfile) : null;
      target = state.force ? first ? { ...first, line: first.line - 1 } : null : await firstFocusTarget(this.plugin, source, state.path);
    }
    catch (_) { state.cleanup(); return; }
    if (!this.valid(state)) { state.cleanup(); return; }
    const loaded = savedSource == null || savedSource.replace(/\r\n?/g, '\n') === source.replace(/\r\n?/g, '\n');
    if (!target && loaded) { state.cleanup(); return; }
    const rendered = target && !loaded && [...this.plugin.boxes].some(box => !box.disposed && box.sourcePath === state.path && box.input?.getClientRects().length && state.view.containerEl.contains(box.containerEl) && profileBlocks(source).some(block => block.source.replace(/\r\n/g, '\n') === box.localOptions.source.replace(/\r\n/g, '\n')));
    if (state.view.getViewData() !== source || !target || (!loaded && !rendered)) {
      if (++state.attempts >= 75) { state.cleanup(); return; }
      state.timer = setTimeout(() => this.resolve(state), 20);
      return;
    }
    state.target = target; this.attempt(state);
  }
  valid(state) {
    return this.current === state && !state.cancelled && !state.interrupted && (state.force || !this.plugin.navigation?.isDirected(state)) && this.app.workspace.activeLeaf === state.leaf && state.leaf.view === state.view && state.view.file?.path === state.path && state.view.getMode() === state.mode;
  }
  suppressCoordinates(state) {
    const coordinate = this.app.plugins?.getPlugin?.('coordenada-inteligente');
    const record = coordinate?.records?.get?.(state.leaf);
    if (record && Object.hasOwn(record, 'sameFile')) {
      record.sameFile = true;
      coordinate.cancel?.(record);
    }
  }
  findBox(state) {
    const matches = [...this.plugin.boxes].filter(box => !box.remoteReference && !box.disposed && box.input?.getClientRects().length && box.sourcePath === state.path && state.view.containerEl.contains(box.containerEl) && box.localOptions.source.replace(/\r\n/g, '\n') === state.target.source.replace(/\r\n/g, '\n'));
    for (const box of matches) {
      if (box.sourceLine === state.target.line) return box;
      const editor = state.view.editor, cm = editor?.cm;
      if (cm?.posAtDOM) {
        try {
          const line = editor.offsetToPos(cm.posAtDOM(box.containerEl)).line;
          if (line >= state.target.line && line <= state.target.endLine) return box;
        } catch (_) {}
      }
    }
    const duplicates = profileBlocks(state.source).filter(block => block.source.replace(/\r\n/g, '\n') === state.target.source.replace(/\r\n/g, '\n'));
    if (duplicates.length === 1 && matches.length === 1) return matches[0];
    if (state.mode === 'preview' && matches.length === duplicates.length) return matches.sort((a, b) => a.containerEl.compareDocumentPosition(b.containerEl) & 2 ? 1 : -1)[0];
    return null;
  }
  attempt(state) {
    if (!this.valid(state)) { state.cleanup(); return; }
    if (!state.view.containerEl.ownerDocument.hasFocus()) return;
    if (state.view.getViewData() !== state.source) {
      state.positioned = false;
      this.resolve(state); return;
    }
    const box = this.findBox(state);
    if (box?.input?.getClientRects().length) {
      this.suppressCoordinates(state);
      const doc = box.input.ownerDocument;
      if (doc.hasFocus() && !state.acted) {
        state.acted = true;
        box.input.scrollIntoView({ block: 'center' }); box.input.focus({ preventScroll: true });
      }
      state.cleanup(); return;
    } else if (!state.positioned) {
      state.positioned = true;
      if (state.mode === 'source') {
        const editor = state.view.editor;
        const cursor = editor.getCursor();
        if (cursor.line >= state.target.line && cursor.line <= state.target.endLine) {
          const outside = state.target.line > 0 ? state.target.line - 1 : state.target.endLine + 1 < editor.lineCount() ? state.target.endLine + 1 : null;
          if (outside !== null) editor.setCursor({ line: outside, ch: editor.getLine(outside).length });
        }
        editor.cm?.contentDOM?.blur();
        editor.scrollIntoView({ from: { line: state.target.line, ch: 0 }, to: { line: state.target.line, ch: 0 } }, true);
      } else {
        this.positioning = true;
        try { state.view.setEphemeralState({ line: state.target.line }); } finally { this.positioning = false; }
      }
    }
    if (++state.attempts >= 75) { state.cleanup(); return; }
    state.timer = setTimeout(() => this.attempt(state), 20);
  }
}
function copySourceMetadata(source, existing = {}) {
  const lines = source.split(/\r\n|\r|\n/);
  const point = (line, col) => ({ line, col, offset: lineOffset(source, line) + col });
  const headings = parseNote(source).filter(section => section.level).map(section => {
    const end = section.line + section.headingMarkdown.split('\n').length - 1;
    return { heading: section.title, level: section.level, position: { start: point(section.line, 0), end: point(end, lines[end].length) } };
  });
  return { ...existing, headings, sections: [{ type: 'paragraph', position: { start: point(0, 0), end: point(lines.length - 1, lines[lines.length - 1].length) } }] };
}
function resultFile(app, path) {
  const direct = app.vault.getAbstractFileByPath(path);
  return direct?.extension === 'md' ? direct : app.metadataCache.getFirstLinkpathDest(path, path);
}
function sectionCopyMode(event) {
  if (event.type !== 'click' || !event.ctrlKey) return 'content';
  if (event.shiftKey) return 'subsections';
  return event.altKey ? 'heading-and-content' : 'heading';
}
function runCopySectionCommand(app, file, source, line, controls, mode, doc) {
  if (controls?.copyAt) return controls.copyAt(file, source, line, false, mode, doc);
  const provider = nativeCopyProvider(app);
  if (provider?.copyAt) return provider.copyAt(file, source, line);
  const command = app.commands?.commands?.[(provider?.manifest?.id || 'copiar-secao') + ':copy-section-copy-current'];
  if (typeof command?.callback !== 'function') throw new Error('O comando do Copiar Seção não está disponível.');
  const workspace = app.workspace, metadata = app.metadataCache;
  const cache = copySourceMetadata(source, metadata.getFileCache(file) || {});
  const facade = Object.create(MarkdownView.prototype);
  for (const [key, value] of Object.entries({ app, file, data: source, getViewData: () => source, getMode: () => 'source', editor: { getCursor: () => ({ line, ch: 0 }), getValue: () => source, posToOffset: position => lineOffset(source, position.line) + position.ch } })) Object.defineProperty(facade, key, { configurable: true, writable: true, value });
  const restore = [];
  const replace = (object, key, value) => {
    const descriptor = Object.getOwnPropertyDescriptor(object, key);
    Object.defineProperty(object, key, { configurable: true, writable: true, value });
    restore.push(() => descriptor ? Object.defineProperty(object, key, descriptor) : delete object[key]);
  };
  try {
    const active = workspace.getActiveViewOfType, getCache = metadata.getFileCache;
    replace(workspace, 'getActiveViewOfType', function(type) { return type === MarkdownView ? facade : active.call(this, type); });
    replace(metadata, 'getFileCache', function(target) { return target?.path === file.path ? cache : getCache.call(this, target); });
    replace(workspace, 'activeEditor', facade);
    return command.callback();
  } finally {
    let failure;
    for (const reset of restore.reverse()) { try { reset(); } catch (error) { failure = error; } }
    if (failure) throw failure;
  }
}
function displayedHeading(markdown) {
  for (const token of referenceTokens(markdown).filter(token => !token.embed).reverse()) markdown = markdown.slice(0, token.from) + referenceTitle(token.target, null) + markdown.slice(token.to);
  return normalize(plainText(markdown.replace(/\[\[([^\]]+)\]\]/g, (_, value) => value.includes('|') ? value.slice(value.indexOf('|') + 1) : value))).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}
const BUTTON_ACTION = /^acao-\d$/;
function navigationTarget(source, field) {
  let target = (['url-global', 'acao'].includes(field) || BUTTON_ACTION.test(field) ? ProfileSettings.fields(source, [field]) : configFields(source))[field] || (field === 'favorito' ? DEFAULT_FAVORITE : '');
  const missingMessage = /^[nu][1-6]$/.test(field) || BUTTON_ACTION.test(field) ? 'Configure o campo ' + field + '.' : field === 'favorito' ? 'Favorito não configurado' : 'Página inicial não configurada';
  if (!target) throw new Error(missingMessage);
  const wiki = target.match(/^\[\[([^]+)\]\]$/);
  const markdown = target.match(/^\[[^\]]*\]\(([^]+)\)$/);
  if (wiki) target = wiki[1].split('|')[0].trim();
  else if (markdown) target = markdown[1].trim().replace(/^<([^]+)>$/, '$1');
  if (!target) throw new Error(missingMessage);
  if (/^\/\//.test(target)) target = 'https:' + target;
  const scheme = target.match(/^([a-z][a-z\d+.-]*):/i)?.[1].toLowerCase();
  if (field === 'favorito' && ['javascript', 'data', 'vbscript'].includes(scheme)) throw new Error('Use uma nota, link ou comando do Obsidian no Favorito.');
  const linkField = ['url-global', 'acao', 'pagina-inicial'].includes(field) || BUTTON_ACTION.test(field), unusable = scheme && (scheme.length === 1 || ['javascript', 'data', 'vbscript', 'comando'].includes(scheme) || /^[^:]+:(?:\s|$)/.test(target));
  if (field === 'url-global' && (!scheme || unusable)) throw new Error('O campo url-global: aceita somente link externo com protocolo, como https:// ou obsidian://.');
  if (linkField && unusable) throw new Error('Use um link interno ou um endereço com protocolo, como https:// ou obsidian://, em ' + field + ':.');
  if (!linkField && field !== 'favorito' && scheme && !['http', 'https', 'mailto', 'obsidian'].includes(scheme)) throw new Error('Use um link interno ou um endereço http, https, mailto ou obsidian em ' + field + ':.');
  if (/^u[1-6]$/.test(field) && !scheme) throw new Error('O campo ' + field + ': aceita somente link externo com protocolo, como https://.');
  if (/^n[1-6]$/.test(field) && scheme) throw new Error('O campo ' + field + ': aceita somente link interno.');
  return { kind: scheme ? 'external' : 'internal', target };
}
const PAGE_ACTIONS = new Map([['criar', 'create'], ['nota-diaria', 'daily']]);
function pageAction(value) { return PAGE_ACTIONS.get(value?.toLowerCase()); }
function opensPrismaNote(value) { return !value || value.toLocaleLowerCase('pt-BR') === 'configurar'; }
function validateAccess(fields) {
  for (const field of ['url-global', 'acao']) {
    if (!ProfileSettings.alternativeText(fields[field]) || field === 'acao' && (opensPrismaNote(fields[field]) || pageAction(fields[field]))) continue;
    navigationTarget(field + ': ' + fields[field], field);
  }
}
function accessLabel(source) {
  try {
    if (navigationTarget(source, 'url-global').kind !== 'external') return '';
    return /^\[([^\]]*)\]\(/.exec(ProfileSettings.fields(source, ['url-global'])['url-global'])?.[1].replace(/[*`~]/g, '').trim() || '';
  } catch (_) { return ''; }
}
function configuredSearchLinks(source) {
  let fields;
  try { fields = configFields(source); } catch (_) { return []; }
  return Object.entries(fields).flatMap(([field, value]) => {
    if (!['pagina-inicial', 'favorito'].includes(field) && !/^[nu][1-6]$/.test(field)) return [];
    if (!value || /^nenhum$/i.test(value) || /^comando:/i.test(value)) return [];
    try {
      const { kind, target } = navigationTarget(source, field);
      if (kind === 'external' && !/^(?:https?:\/\/|mailto:|obsidian:\/\/)/i.test(target)) return [];
      return [{ target, internal: kind === 'internal' }];
    } catch (_) { return []; }
  });
}
const homeTarget = source => navigationTarget(source, 'pagina-inicial');
function dailyNoteInfo(app) {
  const plugin = app.internalPlugins?.getPluginById?.('daily-notes');
  const options = plugin?.instance?.options, moment = require('obsidian').moment;
  if (!options || plugin.enabled === false || typeof moment !== 'function') return null;
  const date = moment(), filename = date.format(options.format || 'YYYY-MM-DD');
  const path = [options.folder, filename].filter(Boolean).join('/').replace(/\\/g, '/').replace(/\/{2,}/g, '/').replace(/^\//, '') + '.md';
  return { options, date, filename, path };
}
function dailyNoteDate(app, path) {
  const info = dailyNoteInfo(app), moment = require('obsidian').moment;
  if (!info) return null;
  const folder = String(info.options.folder || '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, ''), prefix = folder && folder + '/';
  if (!path.startsWith(prefix)) return null;
  const name = path.slice(prefix.length).replace(/\.md$/i, ''), format = info.options.format || 'YYYY-MM-DD';
  const date = moment(name, format, true);
  if (!date.isValid() || date.format(format) !== name || date.clone().add(1, 'day').format(format) === name) return null;
  return date.clone().locale('en').format('YYYY-MM-DD');
}
function homeLink(app, target, sourcePath) {
  const path = target.split('#')[0], { metadataCache } = app;
  if (!path || path.includes('/')) return target;
  return metadataCache.getFirstLinkpathDest('/' + path, sourcePath) || !metadataCache.getFirstLinkpathDest(path, sourcePath) ? '/' + target : target;
}
function internalActionTarget(app, action, source, sourcePath) {
  const daily = () => {
    const info = dailyNoteInfo(app);
    return info ? app.vault.getAbstractFileByPath(info.path)?.path || null : null;
  };
  if (action === 'daily') return daily();
  if (!['home', 'favorite'].includes(action) && !/^n[1-6]$/.test(action || '')) return null;
  try {
    const value = navigationTarget(source, action === 'home' ? 'pagina-inicial' : action === 'favorite' ? 'favorito' : action);
    let target = value.target;
    if (value.kind !== 'internal') {
      const url = new URL(target);
      if (url.protocol !== 'obsidian:' || url.searchParams.get('vault') && url.searchParams.get('vault') !== app.vault.getName()) return null;
      if (url.hostname === 'daily') return daily();
      if (url.hostname !== 'open') return null;
      target = url.searchParams.get('file'); if (!target) return null;
    } else if (action === 'home') target = homeLink(app, target, sourcePath);
    const marker = target.indexOf('#'), path = marker < 0 ? target : target.slice(0, marker);
    const file = app.metadataCache.getFirstLinkpathDest(path || sourcePath, sourcePath);
    return file ? file.path + (marker < 0 ? '' : target.slice(marker)) : target;
  } catch (_) { return null; }
}
function insertionText(app, editor) { return (editor?.getCursor('from').ch ? '\n' : '') + INSERT; }
function toggleSearchOption(selected, key) {
  const active = selected.has(key);
  selected.clear();
  if (!active) selected.add(key);
}
async function openResult(app, sourcePath, line, container, remote = false) {
  const file = resultFile(app, sourcePath);
  if (!file || file.extension !== 'md') return;
  sourcePath = file.path;
  const leaves = app.workspace.getLeavesOfType('markdown').filter(leaf => leaf.view.file?.path === sourcePath);
  let leaf = leaves.find(leaf => container && leaf.view.containerEl.contains(container)) || leaves.find(leaf => leaf === app.workspace.activeLeaf) || leaves[0];
  if (!leaf) {
    if (file?.extension === 'md') { leaf = app.workspace.getLeaf(false); await leaf.openFile(file, { active: true, eState: { line } }); }
  }
  if (leaf) app.plugins?.getPlugin?.('prisma')?.search?.navigation?.mark(leaf, sourcePath);
  if (!leaf) throw new Error('A nota deste resultado não está disponível.');
  const source = leaf.view.getViewData();
  const section = parseNote(source).find(section => section.line === line);
  if (!section) throw new Error('O trecho mudou. Atualize a busca e selecione o resultado novamente.');
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const from = { line: section.line, ch: 0 };
  const to = { line: section.endLine, ch: lines[section.endLine].length };
  if (leaf.view.getMode() !== 'source') {
    const state = leaf.getViewState();
    await leaf.setViewState({ ...state, state: { ...state.state, mode: 'source' } });
  }
  app.workspace.setActiveLeaf(leaf, { focus: true });
  leaf.view.editor.setSelection(from, to);
  leaf.view.editor.scrollIntoView({ from, to }, true);
  leaf.view.editor.focus();
}
async function openAction(app, action, source, sourcePath, external = target => window.open(target, '_blank', 'noopener,noreferrer'), origin = null) {
  const leaf = origin && app.workspace.getLeavesOfType('markdown').find(leaf => leaf.view.containerEl.contains(origin));
  const activate = () => { if (leaf) app.workspace.setActiveLeaf(leaf, { focus: false }); };
  const navigate = async target => {
    activate(); await app.workspace.openLinkText(target, sourcePath, false);
  };
  if (action === 'previous' || action === 'next') { await navigateSibling(app, action === 'next' ? 1 : 0, origin, sourcePath); return; }
  if (action === 'daily') {
    activate();
    if (!app.commands.executeCommandById('daily-notes')) throw new Error('Ative o plugin nativo Notas diárias nas configurações do Obsidian.');
    return;
  }
  if (action === 'create') {
    activate();
    if (!app.commands.executeCommandById('file-explorer:new-file')) throw new Error('Não foi possível criar a nota no Obsidian.');
    return;
  }
  if (action === 'switcher') {
    if (!app.commands.executeCommandById('switcher:open')) throw new Error('Ative o plugin nativo Troca rápida nas configurações do Obsidian.');
    return;
  }
  if (action === 'prisma') {
    if (app.commands.executeCommandById('prisma-beta:abrir-pagina-plugin')) return;
    const plugin = app.plugins?.getPlugin?.('prisma');
    if (!plugin?.runPrismaPage) throw new Error('Comando Prisma: Ação indisponível.');
    plugin.runPrismaPage(true);
    return;
  }
  if (action === 'back' || action === 'forward') {
    activate();
    if (!app.commands.executeCommandById('app:go-' + action)) throw new Error('Não foi possível ' + (action === 'back' ? 'voltar' : 'avançar') + ' no Obsidian.');
    return;
  }
  if (BUTTON_OPTION.test(action)) {
    activate();
    requireButton(SEARCH_OPTIONS.find(option => option.action === action));
    if (!app.commands.executeCommandById('prisma-beta:botao-' + action.slice(1)) &&
        !app.commands.executeCommandById('prisma:botao-' + action.slice(1))) throw new Error('Configure o botão ' + action.slice(1) + ' no elemento Prisma da nota marcada.');
    return;
  }
  if (action === 'access') {
    activate();
    if (!app.commands.executeCommandById('prisma-beta:acessar') &&
        !app.commands.executeCommandById('prisma:acessar')) throw new Error('Comando Prisma: Acessar a URL global indisponível.');
    return;
  }
  if (['home', 'favorite', 'url-global', 'acao'].includes(action) || /^[nu][1-6]$/.test(action) || BUTTON_ACTION.test(action)) {
    const home = navigationTarget(source, action === 'home' ? 'pagina-inicial' : action === 'favorite' ? 'favorito' : action);
    if (action === 'favorite' && /^comando:/i.test(home.target)) {
      if (!app.commands.executeCommandById(home.target.slice('comando:'.length).trim())) throw new Error('Comando do Favorito não encontrado.');
      return;
    }
    if (home.kind === 'external') {
      let target = home.target;
      if (/^obsidian:\/\/daily(?:\?|$)/i.test(target)) {
        const vault = new URL(target).searchParams.get('vault');
        if (!vault || vault === app.vault.getName()) {
          activate();
          if (!app.commands.executeCommandById('daily-notes')) throw new Error('Ative o plugin nativo Notas diárias nas configurações do Obsidian.');
          return;
        }
      }
      if (/^obsidian:\/\/open(?:\?|$)/i.test(target)) {
        const params = new URL(target).searchParams;
        if ((!params.get('vault') || params.get('vault') === app.vault.getName()) && params.get('file')) {
          await navigate(params.get('file')); return;
        }
      }
      external(target);
    }
    else await navigate(action === 'home' ? homeLink(app, home.target, sourcePath) : home.target);
    return;
  }
  if (action === 'settings') { app.setting.open(); return; }
  if (action === 'sidebar') {
    if (!app.commands.executeCommandById('app:toggle-left-sidebar')) throw new Error('Não foi possível acionar a barra lateral esquerda.');
    return;
  }
  const nativeViews = { bookmarks: ['bookmarks', 'Marcadores'], explorer: ['file-explorer', 'Explorador de arquivos'], search: ['search', 'Procurar'] };
  if (nativeViews[action]) {
    const [type, label] = nativeViews[action];
    if (action === 'search' && await module.exports.nativeTools.toggleSearch?.()) return;
    try {
      const leaf = app.workspace.getLeavesOfType(type)[0] || await app.workspace.ensureSideLeaf(type, 'left', { active: true, reveal: true });
      await app.workspace.revealLeaf(leaf);
      if (leaf.view.getViewType() !== type) throw new Error(label + ' indisponível');
      if (action === 'search') leaf.view.containerEl?.querySelector('input[type="search"], .search-input-container input')?.focus();
    } catch (_) {
      throw new Error('Ative o plugin nativo ' + label + ' nas configurações do Obsidian para abrir essa guia.');
    }
  }
}
function lineOffset(source, line) {
  const endings = /\r\n|\r|\n/g;
  let offset = 0, match;
  while (line-- > 0 && (match = endings.exec(source))) offset = match.index + match[0].length;
  return offset;
}
function resultDraft(source, result, path, includeUntitled = false) {
  const sections = parseNote(source).filter(section => !section.hidden || includeUntitled && section.level);
  let section = sections.find(section => section.line === result.line && section.headingMarkdown === result.headingMarkdown);
  if (!section) {
    const same = sections.filter(section => section.headingMarkdown === result.headingMarkdown);
    if (same.length === 1) section = same[0];
  }
  if (!section) throw new Error('O trecho mudou. Atualize a busca antes de editar.');
  const lines = source.split(/\r\n|\r|\n/);
  const from = lineOffset(source, section.line);
  const to = lineOffset(source, section.endLine) + lines[section.endLine].length;
  return { path, source, from, to, original: source.slice(from, to), value: source.slice(from, to), headingMarkdown: section.headingMarkdown, line: section.line };
}
function draftRange(source, draft) {
  if (source === draft.source) return { from: draft.from, to: draft.to };
  let prefix = 0, suffix = 0;
  while (prefix < Math.min(source.length, draft.source.length) && source[prefix] === draft.source[prefix]) prefix++;
  while (suffix < Math.min(source.length, draft.source.length) - prefix && source[source.length - 1 - suffix] === draft.source[draft.source.length - 1 - suffix]) suffix++;
  let shift = 0;
  if (draft.source.length - suffix <= draft.from) shift = source.length - draft.source.length;
  else if (prefix < draft.to) throw new Error('Este trecho foi alterado em outro lugar. Sua edição foi preservada; confira a origem antes de aplicar.');
  const range = { from: draft.from + shift, to: draft.to + shift };
  if (source.slice(range.from, range.to) !== draft.original) throw new Error('Não foi possível localizar o trecho original. Sua edição foi preservada.');
  return range;
}
function citationDraft(app, source, target) {
  let subpath = target.subpath || '';
  try { subpath = decodeURIComponent(subpath); } catch (_) {}
  const title = subpath.replace(/^#/, '');
  if (title && !title.startsWith('^')) {
    const sections = parseNote(source).filter(section => !section.hidden);
    const exact = text => plainText(text).normalize('NFC').trim().toLocaleLowerCase();
    const similar = sections.filter(section => normalize(plainText(section.title)).trim() === normalize(plainText(title)).trim());
    const section = sections.find(section => exact(section.title) === exact(title)) || (similar.length === 1 ? similar[0] : null);
    if (!section) throw new Error('O título incorporado mudou. Atualize a busca antes de editar.');
    return resultDraft(source, section, target.path);
  }
  let from = 0, to = source.length;
  if (title.startsWith('^')) {
    const file = app.vault.getAbstractFileByPath(target.path);
    const block = app.metadataCache.getFileCache(file)?.blocks?.[title.slice(1)];
    if (!block) throw new Error('O bloco incorporado não está disponível para edição.');
    from = block.position.start.offset; to = block.position.end.offset;
    if (from < 0 || to < from || to > source.length) throw new Error('O bloco incorporado mudou. Atualize a busca antes de editar.');
    for (const point of [block.position.start, block.position.end]) {
      if (Number.isInteger(point.line) && Number.isInteger(point.col) && lineOffset(source, point.line) + point.col !== point.offset) throw new Error('O bloco incorporado mudou. Aguarde a atualização da nota antes de editar.');
    }
    if (!source.slice(from, to + title.length + 4).includes(title)) throw new Error('O identificador do bloco incorporado mudou. Atualize a busca antes de editar.');
  }
  return { path: target.path, source, from, to, original: source.slice(from, to), value: source.slice(from, to), headingMarkdown: target.path + subpath, line: 0 };
}
async function editableNoteSource(app, path, container) {
  const views = app.workspace.getLeavesOfType('markdown').map(leaf => leaf.view).filter(view => view instanceof MarkdownView && view.file?.path === path);
  const view = views.find(view => view.getMode() === 'source') || views.find(view => view.containerEl.contains(container)) || views[0];
  if (view) return view.getViewData();
  const file = app.vault.getAbstractFileByPath(path);
  if (!file || file.extension !== 'md') throw new Error('A nota incorporada não está disponível.');
  return app.vault.cachedRead(file);
}
async function saveResultDraft(app, draft, value) {
  if (value === draft.original) return;
  const file = app.vault.getAbstractFileByPath(draft.path);
  if (!file || file.extension !== 'md') throw new Error('A nota de origem não está disponível. Sua edição foi preservada.');
  const replacement = value.replace(/\r\n|\r|\n/g, draft.source.includes('\r\n') ? '\r\n' : '\n');
  const views = app.workspace.getLeavesOfType('markdown').map(leaf => leaf.view).filter(view => view instanceof MarkdownView && view.file?.path === draft.path && view.getMode() === 'source');
  const view = views.find(view => view === app.workspace.activeLeaf?.view) || views[0];
  if (view) {
    const source = view.editor.getValue();
    const range = draftRange(source, draft);
    view.editor.replaceRange(replacement, view.editor.offsetToPos(range.from), view.editor.offsetToPos(range.to));
  } else {
    await app.vault.process(file, source => {
      const range = draftRange(source, draft);
      return source.slice(0, range.from) + replacement + source.slice(range.to);
    });
  }
}
function createResultEditor(app, container, file, value, changed, component, submit) {
  let Native = nativeEditorClasses.get(app);
  if (!Native) {
    const factory = app.embedRegistry?.embedByExtension?.md;
    if (typeof factory !== 'function') throw new Error('O editor nativo incorporado não está disponível nesta versão do Obsidian.');
    let probe;
    try {
      probe = factory({ app, containerEl: container.ownerDocument.createElement('div') }, null, '');
      probe.editable = true; probe.showEditor();
      Native = Object.getPrototypeOf(Object.getPrototypeOf(probe.editMode)).constructor;
      if (typeof Native !== 'function' || typeof Native.prototype.set !== 'function') throw new Error('Editor nativo incompatível.');
      nativeEditorClasses.set(app, Native);
    } finally { probe?.unload(); }
  }
  const controller = { app, file, path: file.path, containerEl: container, contentEl: container, scroll: 0, getMode: () => 'source', getViewType: () => 'markdown', onMarkdownScroll() {}, showSearch() {}, toggleMode() {}, requestSave() {} };
  class ResultEditor extends Native {
    updateBottomPadding() {}
    onUpdate(update, docChanged) {
      super.onUpdate(update, docChanged);
      if ((docChanged || update?.docChanged) && this.resultChanged) this.resultChanged(this.editor.getValue());
    }
  }
  const native = new ResultEditor(app, container, controller);
  try {
    component.addChild(native);
    controller.editMode = native; controller.editor = native.editor; nativeCopyEditors.set(container, controller);
    native.set(value);
    native.resultChanged = changed;
  } catch (error) { component.removeChild(native); throw error; }
  const cm = native.editor?.cm || native.cm;
  const previous = app.workspace.activeEditor;
  const scope = submit && Scope ? new Scope(app.scope) : null;
  let scoped = false;
  scope?.register(['Mod'], 'Enter', () => { submit(); return false; });
  const popScope = () => { if (scoped) { app.keymap.popScope(scope); scoped = false; } };
  component.registerDomEvent(container, 'focusin', () => {
    app.workspace.activeEditor = controller; app.mobileToolbar?.update();
    if (scope && !scoped && app.keymap) { app.keymap.pushScope(scope); scoped = true; }
  });
  component.registerDomEvent(container, 'focusout', event => { if (!container.contains(event.relatedTarget)) popScope(); });
  let closed = false;
  return {
    native, editor: native.editor,
    focus() { native.editor.focus(); },
    value() { return native.editor.getValue(); },
    destroy() {
      if (closed) return;
      closed = true; native.resultChanged = null; nativeCopyEditors.delete(container);
      popScope();
      if (app.workspace.activeEditor === controller) { app.workspace.activeEditor = previous; app.mobileToolbar?.update(); }
      component.removeChild(native);
      if (cm && !cm.destroyed) cm.destroy();
    }
  };
}
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();

function parseNote(source) {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const sections = [];
  let current = { title: '', level: 0, line: 0, blocks: [] };
  let pending = [], pendingLine = 0, fence = null, skip = false;
  const flush = () => {
    if (pending.join('\n').trim()) current.blocks.push({ markdown: pending.join('\n'), line: pendingLine });
    pending = [];
  };
  const push = (line, number) => { if (!pending.length) pendingLine = number; pending.push(line); };
  let start = 0;
  if (lines[0] === '---') {
    const end = lines.findIndex((line, i) => i > 0 && /^(---|\.\.\.)\s*$/.test(line));
    if (end !== -1) start = end + 1;
  }
  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    if (fence) {
      if (!skip) push(line, i);
      if (new RegExp('^ {0,3}' + fence.char + '{' + fence.length + ',}\\s*$').test(line)) {
        fence = null; skip = false; flush();
      }
      continue;
    }
    const opening = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (opening) {
      flush();
      fence = { char: opening[1][0], length: opening[1].length };
      skip = opening[2].trim().split(/\s/)[0] === LANGUAGE;
      if (!skip) push(line, i);
      continue;
    }
    const atx = line.match(/^ {0,3}(#{1,6})(?:[ \t]+(.*)|\s*)$/);
    const setext = !atx && line.trim() && !/^ {4}|^\t/.test(line) && i + 1 < lines.length && lines[i + 1].match(/^ {0,3}(=+|-+)\s*$/);
    if (atx || setext) {
      flush(); sections.push(current);
      current = { title: atx ? (atx[2] || '').replace(/(?:^|\s+)#+\s*$/, '').trim() : line.trim(), level: atx ? atx[1].length : (setext[1][0] === '=' ? 1 : 2), line: i, headingMarkdown: setext ? line + '\n' + lines[i + 1] : line, blocks: [] };
      if (setext) i++;
    } else if (!line.trim()) flush();
    else push(line, i);
  }
  flush(); sections.push(current);
  const parsed = sections.filter(section => section.level || section.blocks.length);
  for (const section of parsed) {
    section.hidden = !section.level || !plainText(section.title).replace(/<!--[^]*?-->/g, '').trim();
  }
  for (let index = 0; index < parsed.length; index++) {
    const section = parsed[index];
    const parts = section.blocks.map(block => block.markdown);
    let child = index + 1;
    for (; child < parsed.length; child++) {
      if (parsed[child].hidden) continue;
      if (!section.level || parsed[child].level <= section.level) break;
      parts.push(parsed[child].headingMarkdown, ...parsed[child].blocks.map(block => block.markdown));
    }
    section.endLine = child < parsed.length ? parsed[child].line - 1 : lines.length - 1;
    while (section.endLine > section.line && !lines[section.endLine].trim()) section.endLine--;
    section.fullMarkdown = parts.join('\n\n');
  }
  return parsed;
}

function plainText(markdown) {
  return markdown.replace(/!?(\[\[)([^\]]+)\]\]/g, (_, __, value) => value.replace('|', ' '))
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_~`]/g, '');
}

function categories(markdown, references = new Map(), resolveLink = null) {
  const found = new Set();
  let fence = null;
  let text = markdown.split('\n').filter(line => {
    if (fence) {
      if (new RegExp('^ {0,3}' + fence.char + '{' + fence.length + ',}\\s*$').test(line)) fence = null;
      return false;
    }
    const opening = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (opening) { fence = { char: opening[1][0], length: opening[1].length }; return false; }
    return !/^(?: {4}|\t)/.test(line);
  }).join('\n').replace(/`+[^`]*`+/g, '').replace(/<!--[^]*?-->/g, '');
  const citations = referenceTokens(text);
  const linkedFile = target => {
    let path = target.split('|')[0].split('#')[0];
    try { path = decodeURIComponent(path); } catch (_) {}
    try { return resolveLink?.(path); } catch (_) { return null; }
  };
  if (citations.some(token => { if (resolveLink?.broken?.has((token.embed ? '!' : '') + token.target)) return false; const { note } = referenceTarget(token.target); return linkedFile(note === '.aqui' ? '' : note)?.extension === 'md'; })) found.add('internal');
  for (const token of citations.reverse()) text = text.slice(0, token.from) + ' '.repeat(token.to - token.from) + text.slice(token.to);
  const attachment = target => /\.(?:png|jpe?g|gif|webp|svg|avif|bmp|pdf|mp3|mp4|wav|ogg|webm|mov|m4a|zip|docx?|xlsx?|pptx?|canvas)(?:[?#]|$)/i.test(target);
  for (const match of text.matchAll(/(!?)\[\[([^\]]+)\]\]/g)) {
    const target = match[2].split('|')[0];
    const file = linkedFile(target);
    if (file?.extension ? file.extension !== 'md' : attachment(target)) found.add('attachment');
    else if (file?.extension === 'md') found.add('internal');
  }
  const classify = (target, embed) => {
    const uri = !embed && /^(?!https?:)([a-z][a-z\d+.-]+):/i.exec(target);
    if (uri) found.add(uri[1].toLowerCase() === 'obsidian' ? 'internal' : 'external');
    if (embed || attachment(target)) found.add('attachment');
    else if (uri) return;
    else if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) found.add('external');
    else { const file = linkedFile(target); if (file?.extension) found.add(file.extension !== 'md' ? 'attachment' : 'internal'); }
  };
  for (const match of text.matchAll(/(!?)\[[^\]\n]*\]\(\s*(?:<([^>\n]+)>|([^\s)>]+))/g)) classify(match[2] || match[3], !!match[1]);
  for (const match of text.matchAll(/(!?)\[([^\]\n]+)\](?:\[([^\]\n]*)\])?(?!\(|\[)/g)) {
    const target = references.get(normalize(match[3] || match[2]));
    if (target) classify(target, !!match[1]);
  }
  for (const match of text.matchAll(/<([a-z][a-z\d+.-]+):[^\s<>]+>/gi)) found.add(match[1].toLowerCase() === 'obsidian' ? 'internal' : 'external');
  if (/(?:https?:\/\/|mailto:)[^\s<>]+/i.test(text.replace(/obsidian:\/\/[^\s<>]*/gi, ''))) found.add('external');
  if (/(?:^|[\s(])#[\p{L}\p{N}_/-]*[\p{L}_/-][\p{L}\p{N}_/-]*/u.test(text)) found.add('tag');
  return found;
}

function hasVisibleContent(root) {
  return !!root.textContent.trim() || !!root.querySelector(':not(p, span, div, br, strong, em)');
}

function searchUnits(blocks) {
  const units = [], paragraphs = [];
  for (const block of blocks) {
    const rows = block.markdown.split('\n');
    if (/^ {0,3}(`{3,}|~{3,})/.test(rows[0])) { units.push(block.markdown); continue; }
    if (rows.length > 1 && /\|/.test(rows[0]) && /^\s*\|?[\s:|-]+\|/.test(rows[1])) {
      for (const row of rows.slice(2)) if (row.trim()) units.push(rows.slice(0, 2).join('\n') + '\n' + row);
      continue;
    }
    if (/^ {0,3}(?:[-+*]|\d+[.)])\s+/.test(rows[0])) {
      let item = [];
      for (const row of rows) {
        if (/^ {0,3}(?:[-+*]|\d+[.)])\s+/.test(row) && item.length) { units.push(item.join('\n')); item = []; }
        item.push(row);
      }
      if (item.length) units.push(item.join('\n'));
      continue;
    }
    paragraphs.push(block.markdown);
  }
  if (paragraphs.length) units.push(paragraphs.join('\n\n'));
  return units;
}

function searchNote(source, query, mode, selected, resolveLink = null) {
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  if (!terms.length && !selected.size) return [];
  const references = new Map();
  for (const match of source.matchAll(/^ {0,3}\[([^\]]+)\]:\s*<?([^\s>]+)/gm)) references.set(normalize(match[1]), match[2]);
  const levels = [...selected].filter(key => /^h[1-6]$/.test(key));
  const types = [...selected].filter(key => !key.startsWith('h'));
  const results = [];
  const seen = new Set();
  const sections = parseNote(source);
  const phrase = normalize(query.trim()).replace(/\s+/g, ' ');
  const precise = phrase.length >= 4;
  const monthQuery = /^(?:janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)(?:[ /.-]+(?:\d{2}|\d{4}))?$/.test(phrase);
  const escapePattern = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = terms.map(term => {
    const numeric = /^\d+$/.test(term) || /^\d{4}-\d{2}-\d{2}$/.test(term);
    const beginning = precise || /\d/.test(term) ? '(?:^|[^\\p{L}\\p{N}])' : '';
    return new RegExp(beginning + escapePattern(term) + (numeric ? '(?![\\p{L}\\p{N}])' : ''), 'u');
  });
  const normalizedText = text => normalize(plainText(text.replace(/^ {0,3}(?:[-+*]|\d+[.)])\s+/gm, ''))).replace(/\s+/g, ' ');
  const matchesText = text => {
    const normalized = normalizedText(text);
    return patterns.every(pattern => pattern.test(normalized));
  };
  const excerptUnit = (unit, title) => {
    const rows = unit.split('\n');
    if (rows.length <= 10 && unit.length <= 800 || /^ {0,3}(?:`{3,}|~{3,}|[-+*]\s|\d+[.)]\s)/.test(unit) || /^\s*\|?[\s:|-]+\|/m.test(unit)) return unit;
    const heading = normalizedText(title);
    const missing = new Set(patterns.filter(pattern => !pattern.test(heading)));
    const candidates = rows.map((row, index) => {
      const normalized = normalizedText(row);
      return { index, matches: patterns.filter(pattern => pattern.test(normalized)) };
    });
    const selectedRows = new Set();
    while (missing.size) {
      let best = null, score = 0;
      for (const candidate of candidates) {
        const found = candidate.matches.filter(pattern => missing.has(pattern)).length;
        if (found > score) { score = found; best = candidate; }
      }
      if (!best) return unit;
      for (const pattern of best.matches) missing.delete(pattern);
      for (let index = Math.max(0, best.index - 1); index <= Math.min(rows.length - 1, best.index + 1); index++) selectedRows.add(index);
    }
    return [...selectedRows].sort((a, b) => a - b).map(index => rows[index]).join('\n');
  };
  let coveredUntil = -1;
  for (const section of sections) {
    if (section.hidden) continue;
    if (mode === 'section' && section.line <= coveredUntil) continue;
    if (levels.length && !levels.includes('h' + section.level)) continue;
    const monthMatch = monthQuery && section.blocks.some(block => matchesText(section.title + '\n' + block.markdown));
    const compact = mode === 'section' && !levels.length && (types.length || (!monthMatch && precise && !matchesText(section.title)));
    if (compact) {
      const titleKinds = categories(section.title, references, resolveLink);
      const titleType = types.some(type => titleKinds.has(type));
      const titleMatch = terms.length && matchesText(section.title);
      const filterContext = types.length && terms.length ? searchUnits(section.blocks).filter(unit => !/^ {0,3}(`{3,}|~{3,})/.test(unit)).map(unit => unit.replace(/!?\[\[[^\]\n]+\]\]|!?\[[^\]\n]+\](?:\([^\n)]*\)|\[[^\]\n]*\])|!?\(\([^\n]*?\)\)|(?:https?:\/\/|mailto:)[^\s<>]+|(?:^|[\s(])#[\p{L}\p{N}_/-]*[\p{L}_/-][\p{L}\p{N}_/-]*/gu, ' ')).join('\n') : '';
      const contextMatch = titleMatch || (types.length && terms.length && (monthMatch || matchesText(section.title + '\n' + filterContext)));
      if (titleType && (!terms.length || contextMatch || searchUnits(section.blocks).some(unit => matchesText(section.title + '\n' + unit)))) {
        results.push({ markdown: section.fullMarkdown, title: section.title, headingMarkdown: section.headingMarkdown, level: section.level, line: section.line, endLine: section.endLine, rank: matchesText(section.title) ? normalize(plainText(section.title)).trim() === phrase ? 0 : 1 : 2 });
        coveredUntil = section.endLine;
        continue;
      }
      const excerpts = [];
      for (const block of section.blocks) {
        const rows = block.markdown.split('\n');
        const fenced = /^ {0,3}(`{3,}|~{3,})/.test(rows[0]);
        const table = rows.length > 1 && /\|/.test(rows[0]) && /^\s*\|?[\s:|-]+\|/.test(rows[1]);
        const candidates = fenced ? [block.markdown] : table ? rows.slice(2) : rows;
        const list = /^ {0,3}(?:[-+*]|\d+[.)])\s+/.test(rows[0]);
        const excerptStart = excerpts.length;
        for (const candidate of candidates) {
          if (!candidate.trim() || /^ {0,3}\[[^\]]+\]:\s*/.test(candidate)) continue;
          const candidateKinds = categories(list && !fenced ? candidate.trimStart() : candidate, references, resolveLink);
          if (types.length && !types.some(type => candidateKinds.has(type))) continue;
          if (terms.length && !contextMatch && !matchesText(section.title + '\n' + (filterContext ? filterContext + '\n' : '') + candidate)) continue;
          if (!excerpts.includes(candidate)) excerpts.push(candidate);
          if (!types.length && excerpts.length === 3) break;
        }
        if (table && excerpts.length > excerptStart) {
          const matchingRows = excerpts.splice(excerptStart);
          excerpts.push(rows.slice(0, 2).join('\n') + '\n' + matchingRows.join('\n'));
        }
        if (!types.length && excerpts.length === 3) break;
      }
      let multiline = false;
      if (terms.length && !excerpts.length && !contextMatch) {
        for (const unit of searchUnits(section.blocks)) {
          if (!matchesText(section.title + '\n' + unit)) continue;
          const kinds = categories(unit, references, resolveLink);
          if (types.length && !titleType && !types.some(type => kinds.has(type))) continue;
          if (types.length) {
            const rows = unit.split('\n');
            const table = rows.length > 1 && /\|/.test(rows[0]) && /^\s*\|?[\s:|-]+\|/.test(rows[1]);
            const valid = (table ? rows.slice(2) : rows).filter(row => types.some(type => categories(row.trimStart(), references, resolveLink).has(type)));
            if (!valid.length || !matchesText(section.title + '\n' + filterContext + '\n' + valid.join('\n'))) continue;
            excerpts.push((table ? rows.slice(0, 2).concat(valid) : valid).join('\n'));
          } else excerpts.push(excerptUnit(unit, section.title));
          multiline = true;
        }
      }
      if (!excerpts.length && !(titleType && (!terms.length || contextMatch))) continue;
      let markdown = excerpts.join('\n');
      const direct = section.blocks.map(block => block.markdown).join('\n\n');
      const shortSection = terms.length && !types.length && !terms.some(term => /^\d{4}-\d/.test(term)) && direct.trim().split('\n').length <= 10 && direct.length <= 800 && !/^ {0,3}(?:`{3,}|~{3,}|[-+*]\s|\d+[.)]\s)/m.test(direct) && !/^\s*\|?[\s:|-]+\|/m.test(direct);
      if (shortSection) markdown = direct;

      const fingerprint = normalize(titleType ? section.title + (markdown ? '\n' + markdown : '') : markdown || section.title).replace(/^#{1,6}\s+/gm, '').replace(/\s+/g, ' ').trim();
      const key = section.line + '|' + fingerprint;
      if (seen.has(key)) continue;
      seen.add(key);
      const rank = titleMatch ? normalize(plainText(section.title)).trim() === phrase ? 0 : 1 : multiline ? 3 : 2;
      results.push({ markdown, title: section.title, headingMarkdown: section.headingMarkdown, level: section.level, line: section.line, endLine: section.endLine, content: direct, compact: true, filtered: !!types.length, multiline, shortSection: !!shortSection, rank });
      continue;
    }
    const blocks = mode === 'section' ? [{ markdown: section.fullMarkdown, searchMarkdown: section.blocks.map(block => block.markdown).join('\n\n'), line: section.line }] : section.blocks;
    for (const block of blocks) {
      const searchMarkdown = block.searchMarkdown ?? block.markdown;
      if (mode === 'section' ? !matchesText(section.title) && !searchUnits(section.blocks).some(unit => matchesText(section.title + '\n' + unit)) : !matchesText(searchMarkdown)) continue;
      const kinds = categories((mode === 'section' ? section.title + '\n' : '') + (mode === 'section' ? block.markdown : searchMarkdown), references, resolveLink);
      if (types.length && !types.some(type => kinds.has(type))) continue;
      results.push({ ...block, title: section.title, headingMarkdown: section.headingMarkdown, level: section.level, endLine: section.endLine, rank: matchesText(section.title) ? normalize(plainText(section.title)).trim() === phrase ? 0 : 1 : 2 });
      if (mode === 'section') coveredUntil = section.endLine;
    }
  }
  return precise ? results.sort((a, b) => a.rank - b.rank || a.line - b.line) : results;
}

const resultArrowUpdates = new WeakMap();
function resultMinimumHeight(body) {
  const win = body.ownerDocument.defaultView || window, base = 12 * parseFloat(win.getComputedStyle(body).fontSize);
  if (!body.clientHeight || !(base > 0) || body.scrollHeight <= base + 2) return '12em';
  const top = body.getBoundingClientRect().top - body.scrollTop, walker = body.ownerDocument.createTreeWalker(body, 4);
  let lines = 0, bottom = -Infinity, height = 0;
  for (let node; (node = walker.nextNode());) {
    const parent = node.parentElement;
    if (!node.data.trim() || !parent || parent.closest('h1, h2, h3, h4, h5, h6, button, svg, script, style, [hidden], [aria-hidden="true"], .pn-sr-only')) continue;
    const range = body.ownerDocument.createRange(); range.selectNodeContents(node);
    const space = parseFloat(win.getComputedStyle(parent).lineHeight) || 0;
    for (const line of range.getClientRects()) {
      if (!line.width || !line.height) continue;
      if (line.top + line.height / 2 > bottom) {
        if (lines === 3) return `max(12em, min(${Math.ceil(height)}px, 75vh))`;
        lines++;
      }
      bottom = Math.max(bottom, line.bottom);
      height = Math.max(height, line.bottom - top + Math.max(0, space - line.height) / 2);
    }
  }
  return `max(12em, min(${body.scrollHeight}px, 75vh))`;
}
function addResultArrows(article, body, owner, compact, filtered = false) {
  body.style.maxHeight = filtered ? 'none' : compact ? '12em' : 'min(36em, 75vh)';
  body.style.overflow = filtered ? 'visible' : 'hidden';
  article.classList.add('pn-result-with-arrows');
  const controls = body.ownerDocument.createElement('div'); controls.className = 'pn-result-arrows';
  const buttons = [];
  const refresh = () => {
    const maximum = Math.max(0, body.scrollHeight - body.clientHeight);
    const available = !filtered && body.clientHeight > 0 && maximum > 2;
    const disabled = [!available || body.scrollTop <= 1, !available || body.scrollTop >= maximum - 1.5];
    buttons.forEach((button, index) => { if (button.disabled !== disabled[index]) button.disabled = disabled[index]; });
  };
  let applied = '12em';
  const update = () => {
    if (!filtered && compact) {
      const height = resultMinimumHeight(body);
      if (height !== applied) { applied = height; body.style.maxHeight = height; }
    }
    refresh();
  };
  for (const [icon, label, direction] of [['chevron-up', 'Rolar para cima', -1], ['chevron-down', 'Rolar para baixo', 1]]) {
    const button = body.ownerDocument.createElement('button'); button.type = 'button'; button.className = 'pn-result-arrow';
    setIcon(button, icon); accessibleName(button, label);
    const keepEditor = event => { event.preventDefault(); event.stopPropagation(); };
    owner.registerDomEvent(button, 'pointerdown', keepEditor);
    owner.registerDomEvent(button, 'mousedown', keepEditor);
    owner.registerDomEvent(button, 'click', event => {
      keepEditor(event);
      const maximum = Math.max(0, body.scrollHeight - body.clientHeight);
      body.scrollTop = Math.max(0, Math.min(maximum, body.scrollTop + direction * Math.max(48, Math.round(body.clientHeight * .75))));
      refresh();
    });
    buttons.push(button); controls.appendChild(button);
  }
  for (const type of ['pointerdown', 'mousedown']) owner.registerDomEvent(controls, type, event => event.preventDefault());
  article.appendChild(controls);
  owner.registerDomEvent(body, 'scroll', refresh, { passive: true });
  owner.registerDomEvent(body, 'load', update, true);
  owner.registerDomEvent(controls, 'pointerover', refresh);
  owner.registerDomEvent(body.ownerDocument.defaultView, 'resize', update, { passive: true });
  if (!filtered) {
    const observer = new (body.ownerDocument.defaultView || window).ResizeObserver(update);
    observer.observe(body);
    for (const child of body.children) observer.observe(child);
    owner.register(() => observer.disconnect());
  }
  resultArrowUpdates.set(article, update);
  update(); return update;
}

function hasNoteContent(source) {
  return !!source.replace(/^\uFEFF?---[^\S\r\n]*\r?\n[\s\S]*?\r?\n(?:---|\.\.\.)[^\S\r\n]*(?:\r?\n|$)/, '').replace(/<!--[\s\S]*?-->|%%[\s\S]*?%%/g, '').replace(/^ {0,3}#{1,6}\s*$/gm, '').trim();
}
async function refreshInternalLinks(root, app, sourcePath, filterInternal = false) {
  if (!root || !app.metadataCache?.getFirstLinkpathDest) return;
  let cache = linkContentCache.get(app);
  if (!cache) { cache = new Map(); linkContentCache.set(app, cache); }
  await Promise.all([...root.querySelectorAll('a.internal-link')].map(async link => {
    let target = link.getAttribute('data-href') || link.getAttribute('href') || '';
    try { target = decodeURIComponent(target); } catch (_) {}
    const path = target.split('#')[0];
    const file = app.metadataCache.getFirstLinkpathDest(path || sourcePath, sourcePath);
    link.classList.toggle('is-unresolved', !file);
    if (filterInternal && !link.closest('.pn-native-editor')) {
      if (!file && !link.hidden) { link.hidden = true; link.dataset.prismaFilteredLink = 'true'; }
      else if (file && link.dataset.prismaFilteredLink === 'true') { link.hidden = false; delete link.dataset.prismaFilteredLink; }
    }
    link.classList.remove('pn-link-empty');
    if (!file || file.extension !== 'md' || !app.vault?.cachedRead) return;
    const stamp = `${file.stat?.mtime || 0}:${file.stat?.size ?? ''}`;
    let entry = cache.get(file.path);
    if (!entry || entry.stamp !== stamp) {
      entry = { stamp, content: app.vault.cachedRead(file).then(hasNoteContent).catch(() => true) };
      cache.set(file.path, entry);
    }
    link.classList.toggle('pn-link-empty', !await entry.content);
  }));
}

class SearchBox extends MarkdownRenderChild {
  constructor(element, plugin, sourcePath, options = boxOptions(''), sourceLine = null) {
    super(element);
    this.plugin = plugin; this.app = plugin.app; this.sourcePath = sourcePath;
    this.localOptions = options; this.effectiveOptions = options;
    this.sourceLine = sourceLine;
    this.placeholder = options.placeholder;
    this.elements = options.elements;
    this.config = options.source; this.configPath = options.configPath || sourcePath;
    this.selected = new Set(); this.revision = 0; this.disposed = false;
  }
  onload() {
    this.plugin.boxes.add(this);
    const root = this.containerEl.createDiv({ cls: 'pn-box', attr: { tabindex: '-1', role: 'group' } });
    this.copyRoot = root; root.setAttribute('data-prisma-source-path', this.sourcePath);
    if (this.containerEl.closest('.internal-embed, .markdown-embed')) root.classList.add('pn-cited-search');
    if (this.remoteReference && referenceTarget(this.remoteReference.target).profileName === null) root.classList.add('pn-generic-search');
    const toolbar = root.createDiv({ cls: 'pn-search-tools' });
    const search = toolbar.createDiv({ cls: 'pn-search' });
    const icon = search.createEl('button', { cls: 'pn-search-icon', attr: { type: 'button' } });
    const glyph = icon.createSpan(); setIcon(glyph, 'binoculars'); accessibleName(icon, 'Inverter ordem dos resultados');
    for (const type of ['pointerdown', 'mousedown']) this.registerDomEvent(icon, type, event => event.preventDefault());
    this.registerDomEvent(icon, 'click', event => { event.preventDefault(); event.stopPropagation(); this.reverseResults = !this.reverseResults; this.visibleLimit = 40; confirmIcon(glyph, 'arrow-down-up', 'binoculars', this); this.update(); });
    this.input = search.createEl('input', { type: 'search', placeholder: runsText(this.placeholderRuns(this.placeholder)), attr: { autocomplete: 'off', spellcheck: 'false' } });
    accessibleName(this.input, runsText(this.placeholderRuns(this.placeholder)));
    this.clear = this.button(search, 'Limpar busca', 'x', () => { this.input.value = ''; if (this.miniOption) { this.selected.delete(this.miniOption.key); } this.syncMiniOption(); this.update(); this.input.focus({ preventScroll: true }); });
    this.clear.classList.add('pn-clear'); this.clear.hidden = true;
    this.miniOption = this.remoteReference?.filterName && referenceTarget(this.remoteReference.target).profileName === null ? miniSearchOption(this.remoteReference.filterName) : null;
    if (this.miniOption) {
      this.miniSlot = search.createSpan({ cls: 'pn-mini-slot' });
      this.miniButton = this.button(this.miniSlot, this.miniOption.label, this.miniOption.icon, event => this.activateMiniOption(event));
      if (this.miniOption.number) this.watchButton(this.miniButton, this.miniOption, this);
      this.miniButton.classList.add('pn-mini-option'); this.syncMiniOption();
      this.registerDomEvent(root, 'focusout', event => { if ((!Platform?.isMobile || event.relatedTarget) && !root.contains(event.relatedTarget)) this.deactivateMiniOption(); });
    }
    const win = root.ownerDocument.defaultView;
    const desktopMenu = !Platform?.isMobile && win.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches;
    const menu = desktopMenu ? toolbar.createDiv({ cls: 'pn-menu' }) : toolbar;
    const controls = menu.createDiv({ cls: 'pn-controls' });
    controls.hidden = !this.elements.length;
    const filters = controls.createDiv({ cls: 'pn-filters', attr: { role: 'group' } });
    this.controls = controls; this.filters = filters;
    this.renderSearchOptions();
    if (desktopMenu) this.setupSearchNavigation(menu);
    this.results = root.createDiv({ cls: 'pn-results' });
    this.results.hidden = true;
    this.status = root.createDiv({ cls: 'pn-status', attr: { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' } });
    this.syncResultPlacement();
    this.registerDomEvent(this.input, 'input', () => { this.fitSearchText(); this.schedule(); });
    this.registerDomEvent(this.input, 'focus', () => this.fitSearchText());
    this.registerDomEvent(this.input, 'blur', () => { clearTimeout(this.fitTimer); this.fitTimer = setTimeout(() => this.fitSearchText(), 0); });
    if (win.ResizeObserver) {
      const observer = new win.ResizeObserver(() => this.fitSearchText());
      observer.observe(this.input);
      if (this.remoteReference) observer.observe(toolbar);
      this.register(() => observer.disconnect());
    }
    this.register(() => clearTimeout(this.fitTimer));
    this.registerDomEvent(this.containerEl, 'pointerdown', event => {
      this.pointerFocusOutsideSearch = !search.contains(event.target);
      if ([this.containerEl, root, toolbar, controls, filters].includes(event.target)) event.preventDefault();
    }, true);
    const releasePointerFocus = () => {
      clearTimeout(this.pointerFocusTimer);
      this.pointerFocusTimer = setTimeout(() => { this.pointerFocusOutsideSearch = false; }, 0);
    };
    this.registerDomEvent(root.ownerDocument, 'pointerup', releasePointerFocus);
    this.registerDomEvent(root.ownerDocument, 'pointercancel', releasePointerFocus);
    this.register(() => clearTimeout(this.pointerFocusTimer));
    this.registerDomEvent(search, 'click', event => {
      if (event.target === search) this.input.focus({ preventScroll: true });
    });
    this.registerDomEvent(this.containerEl, 'focusin', event => {
      if (!this.remoteReference && !this.pointerFocusOutsideSearch && [this.containerEl, root, toolbar, search, controls, filters].includes(event.target)) this.input.focus({ preventScroll: true });
    });
    this.registerDomEvent(this.input, 'keydown', event => {
      if (event.key === 'Escape') { event.stopPropagation(); this.input.value = ''; this.update(); }
    });
    this.registerEvent(this.app.vault.on('modify', file => { if (file.path === this.sourcePath) this.schedule(true); }));
    this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
      if (this.editSession?.draft.path === oldPath) {
        this.plugin.resultDrafts.delete(oldPath); this.editSession.draft.path = file.path;
        this.plugin.resultDrafts.set(file.path, this.editSession.draft); this.plugin.scheduleDraftSave();
      }
      if (oldPath === this.sourcePath) {
        this.sourcePath = file.path; this.localOptions.configPath = file.path;
        this.copyRoot.setAttribute('data-prisma-source-path', file.path);
        if (this.configPath === oldPath) this.configPath = file.path;
        this.schedule(true); this.refreshProfile();
      }
    }));
    this.registerEvent(this.app.workspace.on('editor-change', (_editor, view) => { if (view.file?.path === this.sourcePath) this.schedule(true); }));
    if (this.app.metadataCache?.on) this.registerEvent(this.app.metadataCache.on('changed', file => {
      if (file && this.referencesCitation(file.path)) this.schedule(true);
    }));
    this.register(() => clearTimeout(this.timer));
    this.register(() => clearTimeout(this.citationTimer));
    const observer = new root.ownerDocument.defaultView.MutationObserver(() => { silenceHoverHints(root); this.prepareCitationEditors(); this.syncResultAppearance(); });
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['title', 'aria-label'] });
    this.register(() => observer.disconnect());
    this.refreshProfile();
    this.plugin.autofocus?.refresh();
  }
  measureNote(scroller) {
    if (scroller?.classList.contains('cm-scroller')) {
      const editor = require('@codemirror/view').EditorView.findFromDOM(scroller);
      if (editor) { editor.requestMeasure(); editor.lineBlockAtHeight(0); }
      return;
    }
    const floating = !!scroller?.closest('.hover-popover'), seen = new Set();
    const visit = component => {
      if (!component || seen.has(component)) return;
      seen.add(component);
      if (component.renderer?.previewEl === scroller) component.renderer.measureAttachedSections?.();
      if (!floating) return;
      visit(component.hoverPopover); component._children?.forEach(visit);
    };
    this.app.workspace.iterateAllLeaves(leaf => { visit(leaf.view?.previewMode); if (floating) visit(leaf.view); });
  }
  preserveSearchPosition(change) {
    const toolbar = this.input?.closest('.pn-search-tools');
    if (!toolbar?.isConnected) { change(); return; }
    const win = toolbar.ownerDocument.defaultView;
    const scrollers = [];
    for (let node = toolbar.parentElement; node; node = node.parentElement) if (/^(auto|scroll|overlay)$/.test(win.getComputedStyle(node).overflowY)) scrollers.push(node);
    if (!scrollers.length && toolbar.ownerDocument.scrollingElement) scrollers.push(toolbar.ownerDocument.scrollingElement);
    const before = toolbar.getBoundingClientRect();
    const visible = before.bottom > 0 && before.top < win.innerHeight && scrollers.every(node => { const bounds = node.getBoundingClientRect(); return before.bottom > bounds.top && before.top < bounds.bottom; });
    change();
    const hold = () => {
      if (!visible || !toolbar.isConnected) return;
      const delta = toolbar.getBoundingClientRect().top - before.top;
      const scroller = scrollers.find(node => node.scrollHeight > node.clientHeight + 1) || scrollers[0];
      if (scroller && Math.abs(delta) > .5) scroller.scrollTop += delta;
    };
    if (toolbar.getBoundingClientRect().top < before.top) hold();
    scrollers.forEach(node => this.measureNote(node));
    hold();
  }
  syncResultPlacement() {
    const root = this.copyRoot, toolbar = root.querySelector(':scope > .pn-search-tools');
    const inverted = !!this.effectiveOptions.inverted && !root.classList.contains('pn-generic-search');
    this.preserveSearchPosition(() => {
      root.classList.toggle('pn-results-above', inverted);
      const ordered = inverted ? [this.results, toolbar, this.status] : [toolbar, this.results, this.status];
      ordered.forEach((node, index) => { if (root.children[index] !== node) root.insertBefore(node, root.children[index] || null); });
    });
  }
  placeholderRuns(text) {
    return text === this.forcedPlaceholder || text === this.remoteReference?.shortPlaceholder ? [{ text }] : emphasisRuns(text);
  }
  showPlaceholder(runs) {
    if (!this.placeholderDisplay) return;
    const display = this.placeholderDisplay, input = this.input, formatted = runs.some(run => run.bold || run.italic), key = JSON.stringify(runs);
    display.hidden = !formatted; input.classList.toggle('pn-input-formatted', formatted);
    if (!formatted) return;
    if (this.placeholderKey !== key) {
      this.placeholderKey = key;
      display.lastChild.replaceChildren(...runs.map(run => {
        let node = display.ownerDocument.createTextNode(run.text);
        for (const tag of [run.italic && 'em', run.bold && 'strong']) if (tag) { const element = display.ownerDocument.createElement(tag); element.appendChild(node); node = element; }
        return node;
      }));
    }
    const centered = input.ownerDocument.defaultView.getComputedStyle(input).textAlign === 'center';
    Object.assign(display.style, { left: input.offsetLeft + 'px', top: input.offsetTop + 'px', width: input.clientWidth + 'px', height: input.clientHeight + 'px', justifyContent: centered ? 'center' : 'flex-start' });
  }
  placeholderMeasure() {
    const input = this.input, formatted = [this.placeholder, this.effectiveOptions.shortPlaceholder].some(text => text && this.placeholderRuns(text).some(run => run.bold || run.italic));
    if (formatted && !this.placeholderDisplay) {
      this.placeholderDisplay = input.parentElement.createSpan({ cls: 'pn-input-placeholder', attr: { 'aria-hidden': 'true' } });
      this.placeholderDisplay.createEl('strong').hidden = true; this.placeholderDisplay.createSpan();
    }
    const weight = this.placeholderDisplay && input.ownerDocument.defaultView.getComputedStyle(this.placeholderDisplay.firstChild).fontWeight, measures = new Map();
    return runs => runs.reduce((sum, run) => {
      const key = (run.bold ? 'b' : '') + (run.italic ? 'i' : '');
      if (!measures.has(key)) measures.set(key, textMeasure(input, run.bold && weight, run.italic && 'italic'));
      return sum + measures.get(key)(run.text);
    }, 0);
  }
  fitSearchText() {
    if (this.disposed || !this.input?.isConnected) return;
    const input = this.input, win = input.ownerDocument.defaultView, style = win.getComputedStyle(input);
    if (!input.clientWidth && !input.closest?.('.boas-vindas')) return;
    const width = searchTextWidth(input, style);
    const measure = textMeasure(input), measureRuns = this.placeholderMeasure();
    const short = this.remoteReference?.shortPlaceholder || this.effectiveOptions.shortPlaceholder;
    const delta = Number.parseFloat(style.getPropertyValue('--bv-primary-width-delta')) || 0;
    const usesShortText = !!short && (Platform?.isMobile || measureRuns(this.placeholderRuns(this.placeholder)) > width + delta);
    if (input.closest?.('.boas-vindas')) input.toggleAttribute('data-prisma-using-short-text', usesShortText);
    const text = usesShortText ? short : this.placeholder;
    input.style.setProperty('--pn-placeholder-width', Math.ceil(measureRuns(this.placeholderRuns(Platform?.isMobile && short ? short : this.placeholder))) + 'px');
    const runs = runsEllipsis(this.placeholderRuns(text), width, measureRuns), placeholder = runsText(runs);
    if (input.placeholder !== placeholder) input.placeholder = placeholder;
    this.showPlaceholder(runs);
    const value = plainEllipsis(input.value, width, measure), truncated = value !== input.value && input.ownerDocument.activeElement !== input;
    if (!this.inputDisplay && truncated) this.inputDisplay = input.parentElement.createSpan({ cls: 'pn-input-display', attr: { 'aria-hidden': 'true' } });
    if (this.inputDisplay) {
      this.inputDisplay.hidden = !truncated;
      if (truncated) { this.inputDisplay.textContent = value; Object.assign(this.inputDisplay.style, { left: input.offsetLeft + 'px', top: input.offsetTop + 'px', width: input.clientWidth + 'px', height: input.clientHeight + 'px', justifyContent: style.textAlign === 'center' ? 'center' : 'flex-start' }); }
    }
    input.classList.toggle('pn-input-truncated', truncated);
  }
  syncMiniOption() {
    if (!this.miniButton) return;
    this.miniButton.hidden = !!this.input.value && !(Platform?.isMobile ? this.miniOption.key : ['internal', 'external', 'attachment', 'tag'].includes(this.miniOption.key));
    if (this.miniSlot) this.miniSlot.hidden = this.miniButton.hidden;
    if (this.miniOption.key) this.miniButton.setAttribute('aria-pressed', String(this.selected.has(this.miniOption.key)));
  }
  deactivateMiniOption() {
    if (!this.miniOption?.key || !this.selected.delete(this.miniOption.key)) return;
    this.syncMiniOption();
    if (this.editSession || this.startingEdit) { this.refreshAfterEdit = true; return; }
    this.update();
  }
  activateMiniOption(event) {
    event.preventDefault(); event.stopPropagation();
    const { key, action } = this.miniOption;
    if (action) {
      const popup = this.containerEl.closest('.hover-popover');
      const route = popup && this.plugin.floatingNavigation.action(popup, action, this.config, ['previous', 'next'].includes(action) ? this.sourcePath : this.configPath);
      Promise.resolve(route || openAction(this.app, action, this.config, this.configPath, undefined, this.containerEl)).catch(error => new Notice(prismaMessage(error.message)));
      return;
    }
    toggleSearchOption(this.selected, key); this.syncMiniOption(); this.update();
  }
  watchButton(button, option, owner) {
    const paint = over => {
      const icon = over ? option.hover : option.icon, glyph = button.dataset.icon !== icon && getIcon(icon);
      if (!glyph) return;
      button.dataset.icon = icon;
      button.querySelector('svg')?.replaceWith(glyph);
    };
    owner.registerDomEvent(button, 'pointerenter', event => { if (event.pointerType === 'mouse') paint(true); });
    owner.registerDomEvent(button, 'pointerleave', () => paint(false));
    button.dataset.icon = option.icon;
  }
  refreshButtons() {
    if (this.elements.some(option => option.number)) this.renderSearchOptions();
    if (!this.miniOption?.button) return;
    const glyph = getIcon(this.miniOption.icon), label = this.miniButton.ownerDocument.getElementById(this.miniButton.getAttribute('aria-labelledby'));
    if (glyph) this.miniButton.querySelector('svg')?.replaceWith(glyph);
    this.miniButton.dataset.icon = this.miniOption.icon;
    if (label) label.textContent = this.miniOption.label;
  }
  renderSearchOptions() {
    this.controls.hidden = !this.elements.length;
    if (this.filterComponent) this.removeChild(this.filterComponent);
    const owner = new Component(); this.addChild(owner); this.filterComponent = owner;
    this.filters.empty(); this.optionButtons = [];
    for (const key of [...this.selected]) if (this.miniOption?.key !== key && !this.elements.some(element => element.key === key)) this.selected.delete(key);
    for (const option of this.elements) {
      const { key, label, icon, action } = option;
      if (internalActionTarget(this.app, action, this.config, this.configPath)) { this.actionLink(this.filters, label, icon, action, owner); continue; }
      const button = this.button(this.filters, label, icon, event => {
        if (action) {
          event.preventDefault(); event.stopPropagation();
          const popup = this.containerEl.closest('.hover-popover');
          const route = popup && this.plugin.floatingNavigation.action(popup, action, this.config, ['previous', 'next'].includes(action) ? this.sourcePath : this.configPath);
          if (route) { route.catch(error => new Notice(prismaMessage(error.message))); return; }
          openAction(this.app, action, this.config, this.configPath, undefined, this.containerEl).catch(error => new Notice(error.message));
          return;
        }
        toggleSearchOption(this.selected, key);
        this.optionButtons.forEach(filter => filter.setAttribute('aria-pressed', String(this.selected.has(filter.getAttribute('data-pn-filter')))));
        this.reset.hidden = !this.selected.size; this.update();
      }, owner);
      if (option.number) this.watchButton(button, option, owner);
      if (!action) {
        button.setAttribute('aria-pressed', String(this.selected.has(key)));
        button.setAttribute('data-pn-filter', key); this.optionButtons.push(button);
      }
    }
    this.reset = this.button(this.filters, 'Limpar seleção', 'x', () => {
      this.selected.clear(); this.optionButtons.forEach(button => button.setAttribute('aria-pressed', 'false'));
      this.reset.hidden = true; this.update();
    }, owner);
    this.reset.hidden = !this.selected.size;
    this.updateSearchNavigation();
  }
  setupSearchNavigation(menu) {
    this.searchMenu = menu;
    this.scrollPrevious = this.button(menu, 'Mostrar opções anteriores', 'chevron-left', () => this.scrollSearchOptions(-1));
    this.scrollNext = this.button(menu, 'Mostrar próximas opções', 'chevron-right', () => this.scrollSearchOptions(1));
    this.scrollPrevious.classList.add('pn-scroll-arrow', 'pn-scroll-previous');
    this.scrollNext.classList.add('pn-scroll-arrow', 'pn-scroll-next');
    const update = () => this.updateSearchNavigation();
    const win = menu.ownerDocument.defaultView;
    this.registerDomEvent(this.controls, 'scroll', update, { passive: true });
    this.registerDomEvent(menu, 'pointerenter', update);
    this.registerDomEvent(win, 'resize', update);
    if (win.ResizeObserver) {
      const observer = new win.ResizeObserver(update);
      observer.observe(this.controls); observer.observe(this.filters);
      this.register(() => observer.disconnect());
    }
    this.updateSearchNavigation();
  }
  updateSearchNavigation() {
    if (!this.searchMenu) return;
    this.searchMenu.hidden = !this.elements.length;
    const width = this.controls.clientWidth;
    const maximum = Math.max(0, this.controls.scrollWidth - width);
    const position = Math.max(0, Math.min(this.controls.scrollLeft, maximum));
    const before = width > 0 && position > 1;
    const after = width > 0 && maximum - position > 1;
    this.scrollPrevious.hidden = !before; this.scrollNext.hidden = !after;
    this.searchMenu.setAttribute('data-pn-before', String(before));
    this.searchMenu.setAttribute('data-pn-after', String(after));
  }
  scrollSearchOptions(direction) {
    const width = this.controls.clientWidth;
    const maximum = Math.max(0, this.controls.scrollWidth - width);
    const doc = this.controls.ownerDocument, win = doc.defaultView;
    const buttons = [...this.filters.children].filter(button => !button.hidden && button.offsetWidth > 0);
    const bounds = this.controls.getBoundingClientRect();
    const visible = buttons.filter(button => { const rect = button.getBoundingClientRect(); return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1; }).length;
    let left = direction < 0 ? 0 : maximum;
    if (width > 0 && visible <= 8) {
      const first = buttons[0], second = buttons[1];
      const gap = Number.parseFloat(win.getComputedStyle?.(this.filters).columnGap) || 6;
      const step = first && second ? Math.abs(second.getBoundingClientRect().left - first.getBoundingClientRect().left) : (first?.offsetWidth || 38) + gap;
      left = Math.max(0, Math.min(maximum, this.controls.scrollLeft + (direction < 0 ? -1 : 1) * step));
    }
    const reduced = win.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    this.controls.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  }
  applyOptions(options) {
    if (this.forcedPlaceholder) options = { ...options, placeholder: this.forcedPlaceholder };
    if (this.effectiveOptions.source === options.source && this.effectiveOptions.configPath === options.configPath && this.placeholder === options.placeholder) return;
    const changed = this.elements.map(element => element.name).join(',') !== options.elements.map(element => element.name).join(',');
    this.effectiveOptions = options; this.config = options.source; this.configPath = options.configPath || this.sourcePath;
    this.elements = options.elements; this.placeholder = options.placeholder;
    this.syncResultPlacement();
    this.input.placeholder = runsText(this.placeholderRuns(options.placeholder));
    const label = this.input.ownerDocument.getElementById(this.input.getAttribute('aria-labelledby'));
    if (label) label.textContent = runsText(this.placeholderRuns(options.placeholder));
    if (changed) this.renderSearchOptions();
    this.fitSearchText(); this.schedule(true);
  }
  async refreshProfile() {
    const request = Symbol(); this.profileRequest = request;
    const resolved = await this.plugin.resolveProfile(this.localOptions, this.sourcePath);
    if (this.disposed || this.profileRequest !== request) return;
    this.applyOptions(resolved || this.localOptions);
  }
  button(parent, label, icon, action, owner = this) {
    const button = parent.createEl('button', { cls: 'pn-button', attr: { type: 'button' } });
    if (icon) setIcon(button, icon); else button.textContent = label;
    if (icon === 'panel-left') {
      const svg = button.querySelector?.('svg');
      const frame = svg?.querySelector('rect'); const panel = svg?.querySelector('path');
      frame?.setAttribute('rx', '3'); frame?.setAttribute('ry', '3');
      if (panel) { panel.setAttribute('d', 'M6 3H9V21H6A3 3 0 0 1 3 18V6A3 3 0 0 1 6 3Z'); panel.setAttribute('fill', 'currentColor'); panel.setAttribute('stroke', 'none'); }
    }
    const index = FOLDER_STEPS.findIndex(step => step.label === label);
    if (index >= 0) {
      const file = this.app.vault.getAbstractFileByPath(this.sourcePath);
      setFolderNavigationState(button, index, !!folderNeighbours(file)[index]);
    }
    accessibleName(button, label);
    for (const type of ['pointerdown', 'mousedown']) owner.registerDomEvent(button, type, event => { event.preventDefault(); event.stopPropagation(); });
    owner.registerDomEvent(button, 'click', event => { event.preventDefault(); event.stopPropagation(); if (index >= 0) clickFolderStep(button, index); action(event); }); return button;
  }
  actionLink(parent, label, icon, action, owner) {
    const target = internalActionTarget(this.app, action, this.config, this.configPath);
    const link = parent.createEl('a', { cls: 'pn-button internal-link pn-action-link', attr: { href: target, 'data-href': target } });
    if (icon) setIcon(link, icon); else link.textContent = label;
    accessibleName(link, label);
    for (const type of ['pointerover', 'mouseover']) owner.registerDomEvent(link, type, event => event.stopPropagation());
    owner.registerDomEvent(link, 'click', event => {
      const value = internalActionTarget(this.app, action, this.config, this.configPath);
      if (value) {
        link.setAttribute('href', value); link.setAttribute('data-href', value);
        const popup = link.closest('.hover-popover');
        if (popup && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && (!event.button || event.button === 0)) {
          event.preventDefault(); event.stopPropagation();
          (action === 'daily' ? this.plugin.floatingNavigation.openDaily(popup) : this.plugin.floatingNavigation.open(popup, value, this.configPath)).catch(error => new Notice(prismaMessage(error.message)));
        }
        return;
      }
      event.preventDefault(); event.stopPropagation();
      openAction(this.app, action, this.config, this.configPath, undefined, this.containerEl).catch(error => new Notice(error.message));
    });
    return link;
  }
  schedule(external = false) {
    if (this.startingEdit || this.editSession && external) { this.refreshAfterEdit = true; return; }
    this.revision++;
    clearTimeout(this.timer);
    if (!this.input.value.trim()) { this.update(); return; }
    this.clear.hidden = false; this.syncMiniOption();
    this.timer = setTimeout(() => this.update(), 140);
  }
  async source() {
    const views = this.app.workspace.getLeavesOfType('markdown').map(leaf => leaf.view).filter(view => view instanceof MarkdownView && view.file?.path === this.sourcePath);
    const view = views.find(view => view.containerEl.contains(this.containerEl)) || views[0];
    if (view) return view.getViewData();
    const file = resultFile(this.app, this.sourcePath);
    if (!file || file.extension !== 'md') throw new Error('Nota indisponível');
    return this.app.vault.cachedRead(file);
  }
  resultHostView() {
    return this.app.workspace.getLeavesOfType('markdown').map(leaf => leaf.view).find(view => view instanceof MarkdownView && view.containerEl.contains(this.containerEl));
  }
  syncResultAppearance() {
    if (!this.results?.querySelectorAll) return;
    this.results.classList.toggle('pn-has-editing', !!this.results.querySelector('.pn-result-editing'));
    for (const article of this.results.querySelectorAll('.pn-result-with-arrows')) resultArrowUpdates.get(article)?.();
    for (const body of this.results.querySelectorAll('.pn-result-body')) body.classList.toggle('pn-has-native-content', !!body.querySelector('.internal-embed, .markdown-embed, .file-embed, .media-embed, .block-language-relogio-transparente, .relogio-transparente, .pn-remote-embed'));
  }
  decorateCopySections(article, result, source, owner) {
    const copy = nativeCopyProvider(this.app);
    if (!copy?.settings || copy._loaded === false) return;
    const view = this.resultHostView();
    const writing = view?.getMode() === 'source';
    if (writing ? !copy.settings.displayInLivePreview : !copy.settings.displayInReadingMode) return;
    const appearance = copy.modeFor?.(resultFile(this.app, this.sourcePath));
    if (appearance === '0') return;
    const levels = typeof copy.displayLevels === 'function' ? copy.displayLevels() : [1, 2, 3, 4, 5, 6].filter(level => copy.settings['displayH' + level]);
    const sections = parseNote(source).filter(section => section.level && section.line >= result.line && section.line <= result.endLine);
    let cursor = 0;
    for (const heading of article.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
      if (searchOnlyHeading(heading)) continue;
      if (heading.closest('.internal-embed, .pn-native-editor')) continue;
      const level = Number(heading.tagName.slice(1));
      if (!levels.includes(level)) continue;
      const clone = heading.cloneNode(true);
      clone.querySelectorAll('.plugin-copy-section-buttons, .pn-sr-only, [hidden]').forEach(buttons => buttons.remove());
      const text = displayedHeading(clone.textContent);
      const index = sections.findIndex((section, i) => i >= cursor && section.level === level && displayedHeading(section.title) === text);
      if (index < 0) continue;
      cursor = index + 1;
      const section = sections[index];
      heading.setAttribute('data-prisma-source-path', this.sourcePath); heading.setAttribute('data-prisma-copy-line', String(section.line));
      heading.querySelectorAll(':scope > .plugin-copy-section-buttons').forEach(buttons => buttons.remove());
      const wrap = heading.createSpan({ cls: 'plugin-copy-section-buttons' + (copy.copyAt ? ' prisma-copier' : '') });
      if (appearance) wrap.dataset.prismaCopy = appearance;
      if (copy.settings.displayAlways) wrap.classList.add('plugin-copy-section-buttons-displayAlways');
      const button = wrap.createSpan({ cls: 'plugin-copy-section-button', attr: { role: 'button', tabindex: '0' } });
      const icon = button.createSpan(); setIcon(icon, 'copy'); accessibleName(button, 'Copiar seção');
      let locked = false;
      const execute = async event => {
        if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
        event.preventDefault(); event.stopPropagation();
        if (locked) return;
        locked = true;
        try {
          const current = await this.source();
          const draft = resultDraft(current, section, this.sourcePath, true);
          const file = resultFile(this.app, this.sourcePath);
          if (!file) throw new Error('A nota da seção não está disponível.');
          const mode = sectionCopyMode(event);
          const controls = copy === this.plugin.controls?.copyProvider || mode !== 'content' ? this.plugin.controls : null;
          await runCopySectionCommand(this.app, file, current, draft.line, controls, mode, button.ownerDocument);
          confirmIcon(icon, 'check', 'copy', owner);
        } catch (error) { new Notice(error.message); }
        finally { locked = false; }
      };
      for (const type of ['pointerdown', 'mousedown']) owner.registerDomEvent(button, type, event => { event.preventDefault(); event.stopPropagation(); });
      owner.registerDomEvent(button, 'click', execute); owner.registerDomEvent(button, 'keydown', execute);
    }
  }
  clearRender() {
    if (this.renderComponent) { this.removeChild(this.renderComponent); this.renderComponent = null; }
    this.results.empty();
  }
  prepareCitationEditors() {
    if (!this.renderComponent || !this.results || this.disposed) return;
    for (const embed of this.results.querySelectorAll('.internal-embed[src]')) {
      if (embed.closest('.pn-native-editor')) continue;
      const nativeOrigin = embed.querySelector(':scope > .markdown-embed-link:not(.pn-embed-open)');
      const addedOrigin = embed.querySelector(':scope > .pn-embed-open');
      if (nativeOrigin && addedOrigin) addedOrigin.remove();
      if (embed.querySelector(':scope > .pn-embed-edit')) continue;
      const source = embed.getAttribute('src')?.split('|')[0];
      if (!source) continue;
      const hash = source.indexOf('#');
      const path = hash < 0 ? source : source.slice(0, hash);
      const file = this.app.metadataCache.getFirstLinkpathDest(path || this.sourcePath, this.sourcePath);
      if (!file || file.extension !== 'md') continue;
      const target = { path: file.path, subpath: hash < 0 ? '' : source.slice(hash) };
      const result = { headingMarkdown: source, line: 0 };
      const button = this.button(embed, 'Editar incorporação: ' + source, this.editSession ? 'pencil-off' : 'pencil', () => this.editSession?.article === embed ? this.finishEdit(true) : this.beginEdit(result, embed, button, target), this.renderComponent);
      button.classList.add('pn-result-edit', 'pn-embed-edit');
      if (!nativeOrigin) {
        const open = this.button(embed, 'Abrir conteúdo incorporado na origem', 'maximize-2', async () => {
          if (this.editSession && !await this.finishEdit(true)) return;
          this.app.workspace.openLinkText(target.path + target.subpath, this.sourcePath, false);
        }, this.renderComponent);
        open.classList.add('markdown-embed-link', 'pn-embed-open');
      }
    }
  }
  referencesCitation(path) {
    if (!this.results) return false;
    for (const embed of this.results.querySelectorAll('.internal-embed[src]')) {
      if (embed.closest('.pn-native-editor')) continue;
      const target = (embed.getAttribute('src') || '').split('|')[0].split('#')[0] || this.sourcePath;
      if (this.app.metadataCache.getFirstLinkpathDest(target, this.sourcePath)?.path === path) return true;
    }
    return false;
  }
  async beginEdit(result, article, editButton, target) {
    if (this.editSession) { this.editSession.input.focus(); return; }
    if (this.startingEdit) return;
    this.startingEdit = true;
    let session;
    try {
      const active = this.plugin.editingBox;
      if (active && active !== this && !await active.finishEdit(true)) return;
      const path = target?.path || this.sourcePath;
      const saved = this.plugin.resultDrafts.get(path);
      if (saved && !target && saved.headingMarkdown !== result.headingMarkdown) {
        new Notice('Há uma edição pendente nesta nota. Reabra o resultado em que a edição foi iniciada.'); return;
      }
      const source = target ? await editableNoteSource(this.app, path, this.containerEl) : await this.source();
      if (this.disposed || !article.isConnected) return;
      const currentDraft = target ? citationDraft(this.app, source, target) : resultDraft(source, result, path);
      if (saved && saved.headingMarkdown !== currentDraft.headingMarkdown) {
        new Notice('Há uma edição pendente nesta nota. Reabra o resultado em que a edição foi iniciada.'); return;
      }
      const draft = saved || currentDraft;
      const file = this.app.vault.getAbstractFileByPath(path);
      if (!file || file.extension !== 'md') throw new Error('Nota indisponível para edição.');
      clearTimeout(this.timer); this.revision++;
      this.refreshAfterEdit = false;
      const owner = new Component(); this.addChild(owner);
      const host = article.createDiv({ cls: 'pn-native-editor markdown-source-view mod-cm6' });
      session = { draft, owner, article, host, editButton, saving: false, hidden: [] };
      this.editSession = session; this.plugin.editingBox = this;
      session.cancel = this.button(article, 'Descartar edição', 'x', () => this.finishEdit(false), owner);
      session.cancel.classList.add('pn-edit-cancel');
      session.input = createResultEditor(this.app, host, file, draft.value, value => {
        draft.value = value; this.plugin.resultDrafts.set(draft.path, draft); this.plugin.scheduleDraftSave();
      }, owner, () => this.finishEdit(true));
      article.classList.add('pn-result-editing');
      this.syncResultAppearance();
      if (target) for (const preview of article.querySelectorAll(':scope > .markdown-embed-content, :scope > .markdown-embed-title')) {
        session.hidden.push([preview, preview.hidden]); preview.hidden = true;
      }
      setIcon(editButton, 'check'); this.syncEditIcons();
      const label = editButton.ownerDocument.getElementById(editButton.getAttribute('aria-labelledby'));
      if (label) label.textContent = 'Aplicar edição';
      this.plugin.resultDrafts.set(draft.path, draft); this.plugin.scheduleDraftSave();
      session.input.focus();
    } catch (error) {
      if (session) this.releaseEdit(session);
      new Notice(error.message); console.error('Pesquisa nativa:', error);
    } finally { this.startingEdit = false; }
  }
  syncEditIcons() {
    for (const button of this.results.querySelectorAll('.pn-result-edit')) {
      if (button === this.editSession?.editButton || button.closest('.pn-native-editor') || button.closest('.pn-results') !== this.results) continue;
      setIcon(button, this.editSession ? 'pencil-off' : 'pencil');
    }
  }
  releaseEdit(session) {
    session.input?.destroy(); this.removeChild(session.owner);
    session.cancel?.remove(); session.host.remove(); session.article.classList.remove('pn-result-editing');
    this.syncResultAppearance();
    for (const [preview, hidden] of session.hidden || []) preview.hidden = hidden;
    setIcon(session.editButton, 'pencil');
    const label = session.editButton.ownerDocument.getElementById(session.editButton.getAttribute('aria-labelledby'));
    if (label) label.textContent = 'Editar resultado';
    if (this.editSession === session) { this.editSession = null; this.syncEditIcons(); }
    if (this.plugin.editingBox === this) this.plugin.editingBox = null;
  }
  async finishEdit(save) {
    const session = this.editSession;
    if (!session) return true;
    if (session.saving) return false;
    session.saving = true; session.editButton.disabled = true;
    try {
      session.draft.value = session.input.value();
      if (save) await saveResultDraft(this.app, session.draft, session.draft.value);
      this.plugin.resultDrafts.delete(session.draft.path); this.plugin.persistResultDrafts();
      this.releaseEdit(session);
      if (!this.disposed) {
        session.editButton.disabled = false;
        const request = JSON.stringify([this.input.value.trim(), [...this.selected].sort()]);
        if (session.draft.path === this.sourcePath || this.refreshAfterEdit || request !== this.lastRequest) await this.update();
        else {
          await refreshInternalLinks(this.results, this.app, this.sourcePath, this.selected.has('internal')); this.prepareCitationEditors();
          clearTimeout(this.citationTimer);
          this.citationTimer = setTimeout(() => { if (!this.disposed) this.schedule(true); }, 200);
        }
      }
      return true;
    } catch (error) {
      session.saving = false; session.editButton.disabled = false;
      this.plugin.resultDrafts.set(session.draft.path, session.draft); this.plugin.persistResultDrafts();
      new Notice(error.message); return false;
    }
  }
  async update() {
    if (this.editSession || this.startingEdit) { this.refreshAfterEdit = true; return; }
    const revision = ++this.revision;
    const query = this.input.value.trim();
    const request = JSON.stringify([query, [...this.selected].sort()]);
    if (request !== this.lastRequest) { this.visibleLimit = 40; this.lastRequest = request; }
    this.clear.hidden = !this.input.value; this.syncMiniOption();
    if (!query && !this.selected.size) { this.preserveSearchPosition(() => { this.clearRender(); this.results.hidden = true; this.status.textContent = ''; }); return; }
    this.status.textContent = 'Pesquisando…';
    const component = new Component(); this.addChild(component);
    const stale = () => this.disposed || revision !== this.revision;
    try {
      const source = await this.source();
      if (stale()) { this.removeChild(component); return; }
      const resolveLink = target => this.app.metadataCache.getFirstLinkpathDest(target || this.sourcePath, this.sourcePath);
      if (this.selected.has('internal') && source.includes('((')) resolveLink.broken = await brokenReferences(this.plugin, source, this.sourcePath);
      if (stale()) { this.removeChild(component); return; }
      const matches = searchNote(source, query, 'section', this.selected, resolveLink);
      if (this.reverseResults) matches.reverse();
      const staging = this.containerEl.ownerDocument.createElement('div');
      staging.className = 'pn-result-list';
      const refreshArrows = [];
      const limit = this.visibleLimit || 40;
      for (const result of matches.slice(0, limit)) {
        const citation = /^!\[\[([^\]\r\n]+)\]\]$/.exec(result.markdown?.trim() || '');
        const citedFile = citation && this.app.metadataCache.getFirstLinkpathDest(citation[1].split(/[|#]/)[0] || this.sourcePath, this.sourcePath);
        const citationOnly = citedFile?.extension === 'md';
        const article = staging.createEl('article', { cls: 'pn-result markdown-rendered' + (result.compact ? ' pn-result-compact' : '') + (result.filtered || result.multiline || result.shortSection ? ' pn-result-filtered' : '') + (citationOnly ? ' pn-result-citation-only' : '') });
        const titleElement = article.createDiv({ cls: 'pn-result-title markdown-rendered' });
        await MarkdownRenderer.render(this.app, result.headingMarkdown, titleElement, this.sourcePath, component);
        if (stale()) { this.removeChild(component); return; }
        const expand = article.createEl('button', { cls: 'pn-result-open', attr: { type: 'button' } });
        setIcon(expand, 'maximize-2');
        accessibleName(expand, 'Selecionar conteúdo na nota: ' + plainText(result.title));
        for (const type of ['pointerdown', 'mousedown']) component.registerDomEvent(expand, type, event => { event.preventDefault(); event.stopPropagation(); });
        component.registerDomEvent(expand, 'click', event => { event.preventDefault(); event.stopPropagation(); this.plugin.autofocus?.interaction(); openResult(this.app, this.sourcePath, result.line, this.containerEl, !!this.remoteReference).catch(error => new Notice(error.message)); });
        const edit = this.button(article, 'Editar resultado', 'pencil', () => this.editSession?.article === article ? this.finishEdit(true) : this.beginEdit(result, article, edit), component);
        edit.classList.add('pn-result-edit');
        const body = article.createDiv({ cls: 'pn-result-body markdown-rendered' });
        if (result.markdown) await MarkdownRenderer.render(this.app, result.markdown, body, this.sourcePath, component);
        if (result.content && !hasVisibleContent(body)) { body.empty(); await MarkdownRenderer.render(this.app, result.content, body, this.sourcePath, component); }
        refreshArrows.push(addResultArrows(article, body, component, matches.length > 1, result.filtered));
        this.decorateCopySections(article, result, source, component);
        if (stale()) { this.removeChild(component); return; }
      }
      if (!matches.length) staging.createDiv({ cls: 'pn-empty', text: 'Nenhum resultado nesta nota.' });
      if (matches.length > limit) {
        const more = this.button(staging, `Mostrar mais (${matches.length - limit})`, null, () => { this.visibleLimit = limit + 40; this.update(); }, component);
        more.classList.add('pn-more');
      }
      if (stale()) { this.removeChild(component); return; }
      await refreshInternalLinks(staging, this.app, this.sourcePath, this.selected.has('internal'));
      if (stale()) { this.removeChild(component); return; }
      silenceHoverHints(staging);
      this.preserveSearchPosition(() => {
        this.clearRender(); this.renderComponent = component; this.results.appendChild(staging); this.results.hidden = false;
        this.prepareCitationEditors();
        this.syncResultAppearance();
        refreshArrows.forEach(refresh => refresh());
        this.status.textContent = `${matches.length} ${matches.length === 1 ? 'resultado' : 'resultados'} nesta nota`;
      });
    } catch (error) {
      this.removeChild(component);
      if (stale()) return;
      this.preserveSearchPosition(() => { this.clearRender(); this.results.createDiv({ cls: 'pn-empty', text: 'Não foi possível ler esta nota.' }); this.results.hidden = false; this.status.textContent = 'Busca indisponível'; });
      console.error('Pesquisa nativa:', error);
    }
  }
  onunload() {
    this.disposed = true; this.revision++; clearTimeout(this.timer); clearTimeout(this.citationTimer);
    if (this.editSession) {
      const session = this.editSession;
      if (session.input) session.draft.value = session.input.value();
      this.plugin.resultDrafts.set(session.draft.path, session.draft); this.plugin.persistResultDrafts();
      this.releaseEdit(session);
    }
    this.plugin.boxes.delete(this); this.containerEl.empty();
  }
}

class ButtonSearch extends MarkdownRenderChild {
  constructor(element, plugin, sourcePath, source, sourceLine) {
    super(element);
    this.plugin = plugin; this.sourcePath = sourcePath; this.source = source; this.sourceLine = sourceLine;
  }
  onload() { this.plugin.buttonSearches.add(this); this.refresh(); }
  onunload() { this.plugin.buttonSearches.delete(this); }
  refresh() {
    try {
      const options = boxOptions(this.source, this.sourcePath);
      if (this.box) return;
      this.containerEl.empty();
      this.box = this.addChild(new SearchBox(this.containerEl, this.plugin, this.sourcePath, options, this.sourceLine));
    } catch (error) {
      if (this.box) this.removeChild(this.box);
      this.box = null;
      this.containerEl.empty();
      this.containerEl.createDiv({ cls: 'pn-config-error', text: 'Prisma: ' + error.message, attr: { role: 'alert' } });
    }
  }
}
module.exports = class PesquisaNativa extends Plugin {
  onload() {
    this.boxes = new Set();
    let drafts;
    try { drafts = this.app.loadLocalStorage?.('prisma:pesquisa-nativa:drafts'); } catch (_) {}
    this.resultDrafts = new Map((Array.isArray(drafts) ? drafts : []).filter(draft => draft && ['path', 'source', 'original', 'value', 'headingMarkdown'].every(key => typeof draft[key] === 'string') && Number.isInteger(draft.from) && Number.isInteger(draft.to) && draft.from >= 0 && draft.to >= draft.from && draft.source.slice(draft.from, draft.to) === draft.original).map(draft => [draft.path, draft]));
    this.profileFiles = new Map(); this.running = true; this.buttonSearches = new Set();
    this.floatingNavigation = new FloatingNavigation(this);
    this.navigation = new SearchNavigation(this); this.navigation.install();
    this.autofocus = new SearchAutofocus(this); this.autofocus.watch();
    this.registerEvent(this.app.vault.on('modify', file => {
      this.profileFiles.delete(file.path); linkContentCache.get(this.app)?.delete(file.path);
      this.refreshProfiles();
      for (const box of this.boxes) refreshInternalLinks(box.results, this.app, box.sourcePath, box.selected.has('internal'));
    }));
    for (const event of ['create', 'delete', 'rename']) this.registerEvent(this.app.vault.on(event, () => { this.profileFiles.clear(); linkContentCache.get(this.app)?.clear(); this.refreshProfiles(); }));
    this.registerEvent(this.app.metadataCache.on('resolved', () => {
      this.refreshProfiles();
      for (const box of this.boxes) {
        if (box.selected.has('internal')) box.schedule(true);
        else refreshInternalLinks(box.results, this.app, box.sourcePath);
      }
    }));
    this.registerMarkdownCodeBlockProcessor(LANGUAGE, (source, element, context) => {
      if (element.closest('.pn-results, .pn-result-list')) return;
      try {
        const line = context.getSectionInfo?.(element)?.lineStart, sourceLine = Number.isInteger(line) ? line : null;
        if (boxElements(source).some(option => option.number)) context.addChild(new ButtonSearch(element, this, context.sourcePath, source, sourceLine));
        else context.addChild(new SearchBox(element, this, context.sourcePath, boxOptions(source, context.sourcePath), sourceLine));
      } catch (error) {
        element.createDiv({ cls: 'pn-config-error', text: 'Prisma: ' + error.message, attr: { role: 'alert' } });
      }
    });
    this.addCommand({ id: 'inserir-pesquisa-nativa', name: 'Inserir a pesquisa nativa', icon: 'binoculars', editorCallback: editor => editor.replaceSelection(insertionText(this.app, editor)) });
    this.insertRibbon = this.addRibbonIcon('binoculars', 'Inserir a pesquisa nativa', () => {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view || view.getMode() !== 'source') { new Notice('Abra uma nota em edição para inserir a pesquisa nativa.'); return; }
      view.editor.replaceSelection(insertionText(this.app, view.editor));
    });
  }
  async resolveProfile(options, sourcePath, visited = new Set()) { return ProfileSettings.resolve(this, options, sourcePath, LANGUAGE, boxOptions, configFields, visited); }
  setButtons(buttons) {
    configuredButtons = buttons;
    if (!this.running) return;
    for (const search of this.buttonSearches) search.refresh();
    for (const box of this.boxes) box.refreshButtons();
    this.profileFiles.clear();
    this.refreshProfiles();
    for (const search of this.remoteSearches || []) search.schedule();
  }
  refreshProfiles() {
    if (!this.running) return;
    for (const box of this.boxes) if (box.localOptions.profile?.target) box.refreshProfile();
  }
  scheduleDraftSave() {
    clearTimeout(this.draftTimer);
    this.draftTimer = setTimeout(() => this.persistResultDrafts(), 300);
  }
  persistResultDrafts() {
    clearTimeout(this.draftTimer);
    try { this.app.saveLocalStorage?.('prisma:pesquisa-nativa:drafts', [...this.resultDrafts.values()]); }
    catch (error) { console.error('Pesquisa nativa: não foi possível preservar o rascunho.', error); }
  }
  onunload() {
    this.persistResultDrafts();
    this.autofocus?.stop();
    this.running = false; this.profileFiles.clear();
    linkContentCache.delete(this.app);
    for (const box of [...this.boxes]) box.unload();
  }
};

const { WorkspaceLeaf, EditorSuggest, prepareFuzzySearch, parseFrontMatterAliases, editorLivePreviewField, editorInfoField } = require('obsidian');
function nativeCopyProvider(app) {
  for (const id of ['copiar-secao', 'copy-section']) {
    const plugin = app.plugins?.getPlugin?.(id);
    if (plugin && plugin._loaded !== false) return plugin;
  }
  return app.plugins?.getPlugin?.('prisma')?.controls?.copyProvider || null;
}
function referenceTarget(target, allowFilter = false) {
  const alias = target.indexOf('|');
  const destination = alias < 0 ? target : target.slice(0, alias);
  const separator = destination.indexOf('#');
  const filtered = allowFilter && separator >= 0 && destination.startsWith('##', separator);
  return { note: (separator < 0 ? destination : destination.slice(0, separator)).trim(), profileName: separator < 0 || filtered ? null : destination.slice(separator + 1).trim().normalize('NFC'), displayName: alias < 0 ? null : target.slice(alias + 1).trim(), filterName: filtered ? destination.slice(separator + 2).trim().toLowerCase() : null };
}
function referenceTitle(target, file = null, embedded = false) {
  const { note, displayName, profileName } = referenceTarget(target);
  const title = file?.basename || file?.name?.replace(/\.md$/i, '') || (file?.path || note).replace(/^.*[\\/]/, '').replace(/\.md$/i, '');
  return displayName || (note === '.aqui' && profileName === null && !embedded ? title : (embedded ? 'Pesquisando em ' : 'Pesquisar em ') + title);
}
function referenceProfile(source) {
  try { const profile = profileValue(configFields(source).perfil); return profile?.name || profile?.profileName || null; } catch (_) { return null; }
}
function referenceBlock(source, profileName = null) {
  return profileName === null ? null : profileBlocks(source).find(block => referenceProfile(block.source) === profileName);
}
async function referenceSource(plugin, file) {
  const view = plugin.app.workspace.getLeavesOfType('markdown').map(leaf => leaf.view).find(view => view instanceof MarkdownView && view.file?.path === file.path);
  return view ? view.getViewData() : plugin.app.vault.cachedRead(file);
}
function referenceTokens(text) {
  const tokens = [];
  const lines = text.split('\n'); let fence = null, offset = 0, frontmatter = lines[0]?.replace(/^\uFEFF/, '') === '---';
  for (let lineNumber = 0; lineNumber < lines.length; lineNumber++) {
    const line = lines[lineNumber];
    if (frontmatter) { if (lineNumber && /^(---|\.\.\.)\s*$/.test(line)) frontmatter = false; offset += line.length + 1; continue; }
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) { if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null; offset += line.length + 1; continue; }
    if (marker) { fence = marker[1]; offset += line.length + 1; continue; }
    if (/^(?: {4}|\t)/.test(line)) { offset += line.length + 1; continue; }
    for (let index = 0; index < line.length;) {
      if (line[index] === '\\') { index += 2; continue; }
      if (line[index] === '`') {
        const ticks = /^`+/.exec(line.slice(index))[0]; const end = line.indexOf(ticks, index + ticks.length);
        index = end < 0 ? line.length : end + ticks.length; continue;
      }
      const embed = line.startsWith('!((', index), start = embed ? index + 3 : line.startsWith('((', index) && line[index - 1] !== '!' ? index + 2 : -1;
      if (start < 0) { index++; continue; }
      let end = -1, nesting = 0;
      for (let cursor = start; cursor < line.length; cursor++) {
        if (line[cursor] === '(') nesting++;
        else if (line[cursor] === ')' && nesting) nesting--;
        else if (line[cursor] === ')' && line[cursor + 1] === ')') { end = cursor; break; }
      }
      if (end < 0) { index++; continue; }
      let target = line.slice(start, end).trim();
      const to = end + 2;
      const parsed = referenceTarget(target, embed), filterName = parsed.filterName ?? undefined;
      if (filterName !== undefined) target = parsed.note + (parsed.displayName === null ? '' : '|' + parsed.displayName);
      if (target && !target.includes('((')) tokens.push({ from: offset + index, to: offset + to, target, embed, ...(filterName !== undefined ? { filterName } : {}) });
      index = to;
    }
    offset += line.length + 1;
  }
  return tokens;
}
function searchReferenceFile(app, target, sourcePath, trackedPath = '') {
  if (target === '.aqui') target = sourcePath || app.workspace.getActiveFile?.()?.path || app.workspace.activeLeaf?.view?.file?.path || '';
  let file = app.metadataCache.getFirstLinkpathDest(target, sourcePath);
  if (!file && trackedPath) file = app.vault.getAbstractFileByPath(trackedPath);
  if (!file) {
    const wanted = normalize(target.replace(/\.md$/i, ''));
    const matches = (app.vault.getMarkdownFiles?.() || []).filter(file => normalize(file.path.replace(/\.md$/i, '')) === wanted || normalize(file.basename || file.name?.replace(/\.md$/i, '') || '') === wanted);
    if (matches.length === 1) file = matches[0];
  }
  if (!file || file.extension !== 'md') throw Error('Nota não encontrada: ' + target + '.');
  return file;
}
async function brokenReferences(plugin, source, sourcePath) {
  const broken = new Set(), tokens = new Map(referenceTokens(source).map(token => [(token.embed ? '!' : '') + token.target, token]));
  await Promise.all([...tokens].map(async ([key, token]) => {
    const { note, profileName } = referenceTarget(token.target);
    try {
      if (profileName === null ? !token.embed && note !== '.aqui' : !referenceBlock(await referenceSource(plugin, searchReferenceFile(plugin.app, note || sourcePath, sourcePath)), profileName)) broken.add(key);
    } catch (_) { broken.add(key); }
  }));
  return broken;
}
async function referenceData(plugin, target, sourcePath, trackedPath = '', embedded = false) {
  const { note, profileName } = referenceTarget(target);
  if (profileName === null && !embedded && note !== '.aqui') throw Error('Perfil de pesquisa inválido.');
  const file = searchReferenceFile(plugin.app, note || sourcePath, sourcePath, trackedPath);
  const source = await referenceSource(plugin, file);
  const block = referenceBlock(source, profileName);
  if (profileName !== null && !block) throw Error('Perfil de pesquisa inválido.');
  const options = boxOptions(profileName === null ? 'elementos: nenhum' : block.source, file.path);
  return { file, source, options, profileName, block: block ? { ...block, line: block.line - 1 } : null, title: referenceTitle(target, file, embedded) };
}
function destinationState(state) {
  const coordinate = value => typeof value === 'number' ? value > 0 : typeof value === 'string' ? value.trim() !== '' && value !== '0' : !!value && typeof value === 'object' && Object.values(value).some(coordinate);
  return !!state && typeof state === 'object' && (anchorDestination(state) || ['line', 'startLoc', 'endLoc', 'cursor', 'selection', 'selections'].some(key => coordinate(state[key])));
}
function anchorDestination(state) { return !!state && ['subpath', 'heading', 'block'].some(key => state[key] !== undefined && state[key] !== null && state[key] !== ''); }
function openingDestination(state) { return anchorDestination(state) || !!state && ['line', 'startLoc', 'endLoc'].some(key => state[key] !== undefined && state[key] !== null); }
function welcomeContentStart(lines) {
  const last = lines.length - 1;
  let first = 0;
  if (lines[0]?.replace(/^\uFEFF/, '') === '---') {
    const end = lines.findIndex((text, index) => index > 0 && /^(?:---|\.\.\.)\s*$/.test(text));
    if (end >= 0) first = Math.min(last, end + 1);
  }
  while (first < lines.length) {
    let opening = first;
    while (opening < lines.length && !lines[opening].trim()) opening++;
    const fence = /^ {0,3}(`{3,}|~{3,})[ \t]*(boas-vindas|relogio-transparente|pesquisa-nativa|prisma)[ \t]*$/i.exec(lines[opening] || '');
    if (fence) {
      let closing = opening + 1;
      while (closing < lines.length) {
        const match = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(lines[closing]);
        if (match && match[1][0] === fence[1][0] && match[1].length >= fence[1].length) break;
        closing++;
      }
      if (closing >= lines.length) break;
      first = closing + 1; continue;
    }
    const text = lines[opening]?.trim() || '', tokens = referenceTokens(text);
    if (tokens.length === 1 && tokens[0].embed && tokens[0].from === 0 && tokens[0].to === text.length) { first = opening + 1; continue; }
    break;
  }
  return Math.min(last, first);
}
function welcomePositionLine(source, position) {
  if (position == null || String(position).trim().toLowerCase() === 'nenhum') return null;
  const match = /^(0|[1-6]0?|8(?!\.)|9(?=\.))(?:\.([0-9]))?$/.exec(String(position).trim());
  if (!match) return null;
  const lines = source.split(/\r\n?|\n/), last = lines.length - 1;
  const first = welcomeContentStart(lines);
  const base = Number(match[1]), selected = match[2] === undefined ? null : Number(match[2]);
  if (base === 0) return selected === 0 ? last : Math.min(last, first + (selected ?? 1) - 1);
  if (base === 8) return last;
  if (base === 9) {
    const range = welcomeEndRange(source), end = positionOutsideElements(source, range.last, range);
    return end === null ? null : Math.max(Math.min(first, end), end - Math.max(0, selected - 1));
  }
  const sections = parseNote(source), headings = sections.filter(section => section.level === (base > 9 ? base / 10 : base));
  const heading = base < 10 ? headings[0] : headings[headings.length - 1];
  if (!heading) return last;
  if (selected === null) return heading.line;
  const next = sections.find(section => section.line > heading.line && section.level > 0 && section.level <= heading.level);
  const end = next ? next.line - 1 : last;
  return selected === 0 ? end : Math.min(end, heading.line + selected - 1);
}
function positionOutsideElements(source, coordinate, endRange = null) {
  const lines = source.split(/\r\n?|\n/);
  const invalid = new Set();
  let fence = null, frontmatter = lines[0]?.replace(/^\uFEFF/, '') === '---';
  for (let index = 0; index < lines.length; index++) {
    const text = lines[index];
    if (frontmatter) {
      if (index && /^(?:---|\.\.\.)\s*$/.test(text)) frontmatter = false;
      continue;
    }
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(text);
    if (fence) {
      if (fence.element) invalid.add(index);
      if (marker && marker[1][0] === fence.marker[0] && marker[1].length >= fence.marker.length && !marker[2].trim()) fence = null;
    } else if (marker) {
      const element = /^(?:boas-vindas|relogio-transparente|pesquisa-nativa|prisma)$/i.test(marker[2].trim());
      fence = { marker: marker[1], element };
      if (element) invalid.add(index);
    } else if (endRange && index >= endRange.first && index <= endRange.last && /^ {0,3}\[\^[^\]\r\n]+\]:/.test(text)) {
      endRange.last = index - 1;
    } else if (text.includes('!((') && referenceTokens(text).some(token => token.embed)) invalid.add(index);
  }
  if (endRange) {
    for (let line = endRange.last; line >= endRange.first; line--) {
      if (!invalid.has(line)) return line;
    }
    return null;
  }
  const line = Math.max(0, Math.min(lines.length - 1, Math.floor(coordinate)));
  if (!invalid.has(line)) return coordinate;
  let after = line + 1;
  for (let next = after; next < lines.length; next++) {
    if (invalid.has(next)) after = next + 1;
    else if (lines[next].trim()) return after;
  }
  if (after < lines.length) return after;
  for (let previous = line - 1; previous >= 0; previous--) if (!invalid.has(previous)) return previous;
  return null;
}
function welcomeEndRange(source, code = 9) {
  const lines = source.split(/\r\n?|\n/);
  const last = lines.length - 1;
  if (code === 9) {
    const frontmatterEnd = lines[0]?.replace(/^\uFEFF/, '') === '---'
      ? lines.findIndex((text, index) => index > 0 && /^(?:---|\.\.\.)\s*$/.test(text)) : -1;
    return { first: frontmatterEnd + 1, last };
  }
  const sections = parseNote(source);
  const level = code / (code < 1000 ? 100 : 1000);
  const headings = sections.filter(section => section.level === level);
  const heading = code < 1000 ? headings[0] : headings.at(-1);
  if (!heading) return welcomeEndRange(source);
  const next = sections.find(section => section.line > heading.line && section.level > 0 && section.level <= level);
  return { first: heading.line, last: next ? next.line - 1 : last };
}
function welcomePositionPoint(source, position) {
  if (String(position).trim() === '7') {
    const lines = source.split(/\r\n?|\n/), line = positionOutsideElements(source, lines.length - 1);
    return line === null ? null : { line, ch: lines[line].length };
  }
  if (/^(?:9|[1-6]000?)$/.test(String(position).trim())) {
    const range = welcomeEndRange(source, Number(position));
    const line = positionOutsideElements(source, range.last, range);
    return line === null ? null : { line, ch: source.split(/\r\n?|\n/)[line].length };
  }
  const target = welcomePositionLine(source, position);
  if (target === null) return null;
  const line = positionOutsideElements(source, target);
  return line === null ? null : { line, ch: source.split(/\r\n?|\n/)[line].length };
}
function noteScroll(view) {
  const mode = view.getMode?.() === 'preview' ? view.previewMode : view.sourceMode;
  return mode?.getScroll?.() ?? view.currentMode?.getScroll?.() ?? view.getEphemeralState?.()?.scroll;
}
function noteScroller(view) {
  if (view?.getMode?.() === 'source') return view.editor?.cm?.scrollDOM || null;
  return view?.containerEl?.querySelector('.markdown-reading-view > .markdown-preview-view') || null;
}
function visitedState(leaf, path) {
  const entries = [...(leaf.history?.forwardHistory || []), ...(leaf.history?.backHistory || [])];
  const state = entries.reverse().find(entry => entry?.state?.state?.file === path)?.eState;
  return state ? { ...state } : undefined;
}
function placeInitialWritingCursor(view, useDefault) {
  const editor = view.editor, cursor = editor?.getCursor?.();
  if (!cursor) return;
  const source = view.getViewData();
  const target = positionOutsideElements(source, cursor.line);
  const point = target !== null && target !== cursor.line
    ? { line: target, ch: source.split(/\r\n?|\n/)[target].length }
    : useDefault && cursor.line === 0 && cursor.ch === 0 && !editor.somethingSelected?.()
      ? welcomePositionPoint(source, '0') : null;
  if (!point || !(point.line || point.ch)) return;
  if (editor.cm?.dispatch && editor.posToOffset) {
    editor.cm.dispatch({ selection: { anchor: editor.posToOffset(point) }, scrollIntoView: false });
  } else {
    const scroll = editor.getScrollInfo?.();
    if (!scroll || !editor.scrollTo) return;
    editor.setCursor(point);
    editor.scrollTo(scroll.left, scroll.top);
  }
}
function welcomePositionApplied(view, point) {
  if (!point) return false;
  if (view.getMode() === 'source') {
    const editor = view.editor, cursor = editor?.getCursor?.();
    return !!cursor && cursor.line === point.line && cursor.ch === point.ch && !editor.somethingSelected?.();
  }
  const scroll = view.previewMode?.getScroll?.();
  return typeof scroll === 'number' && Math.abs(scroll - point.line) < .5;
}
function welcomeLineText(text) {
  return text.replace(/!?\[\[([^\]]+)\]\]/g, (_, target) => target.includes('|') ? target.slice(target.indexOf('|') + 1) : target)
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]*>/g, '')
    .replace(/^\s*(?:>\s*)*(?:#{1,6}\s+|[-+*]\s+(?:\[[ xX]\]\s*)?|\d+[.)]\s+)?/, '').replace(/[*_~`]/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .normalize('NFKC').toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ').trim();
}
function welcomePreviewOffset(preview, source, point, scroller) {
  const lines = source.split(/\r\n?|\n/);
  if (point.line === 0) return 0;
  if (point.line === lines.length - 1) return scroller.scrollHeight;
  let first = 0;
  if (lines[0]?.replace(/^\uFEFF/, '') === '---') {
    const end = lines.findIndex((line, index) => index > 0 && /^(?:---|\.\.\.)\s*$/.test(line));
    if (end >= 0) first = end + 1;
    if (point.line < first) return 0;
  }
  let targetLine = point.line;
  while (targetLine < lines.length && !welcomeLineText(lines[targetLine])) targetLine++;
  if (targetLine >= lines.length) return scroller.scrollHeight;
  const text = welcomeLineText(lines[targetLine]);
  const excluded = '.pn-box, .boas-vindas, .internal-embed, .prisma-copier, .plugin-copy-section-buttons, .pn-sr-only, .bv-sr-only, [hidden], script, style, button, svg';
  const ignored = node => { const match = node.closest(excluded); return !!match && preview.contains(match); };
  const section = parseNote(source).find(item => item.level && item.line === targetLine);
  if (section) {
    const headings = [...preview.querySelectorAll('h' + section.level)].filter(node => !ignored(node) && displayedHeading(node.getAttribute('data-heading') || node.textContent) === displayedHeading(section.title));
    const occurrence = parseNote(source).filter(item => item.level === section.level && item.line < targetLine && displayedHeading(item.title) === displayedHeading(section.title)).length;
    const node = headings[occurrence];
    if (node) return scroller.scrollTop + node.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
  }
  const blocks = [...preview.querySelectorAll('p, li, pre, td, th')].filter(node => !ignored(node) && welcomeLineText(node.textContent) === text);
  const occurrence = lines.slice(first, targetLine).filter(line => welcomeLineText(line) === text).length;
  const exact = blocks[occurrence];
  if (exact) {
    const range = preview.ownerDocument.createRange(); range.selectNodeContents(exact);
    const rects = [...range.getClientRects()].filter(rect => rect.height > 0);
    const rect = rects[rects.length - 1] || exact.getBoundingClientRect();
    return scroller.scrollTop + rect.top - scroller.getBoundingClientRect().top;
  }
  const walker = preview.ownerDocument.createTreeWalker(preview, 4), positions = []; let rendered = '', previousBlock;
  for (let node; (node = walker.nextNode());) {
    if (!node.parentElement || ignored(node.parentElement)) continue;
    const block = node.parentElement.closest('p,li,pre,td,th,h1,h2,h3,h4,h5,h6');
    if (previousBlock && previousBlock !== block && !rendered.endsWith(' ')) { rendered += ' '; positions.push(positions[positions.length - 1]); }
    previousBlock = block;
    for (let index = 0; index < node.nodeValue.length;) {
      const char = String.fromCodePoint(node.nodeValue.codePointAt(index)); index += char.length;
      for (const value of char.normalize('NFKC').toLocaleLowerCase('pt-BR')) {
        const normalized = /\s/.test(value) ? ' ' : value;
        if (normalized === ' ' && (!rendered || rendered.endsWith(' '))) continue;
        rendered += normalized; positions.push({ node, offset: index });
      }
    }
  }
  let index = -1;
  for (let count = 0; count <= occurrence; count++) { index = rendered.indexOf(text, index + 1); if (index < 0) break; }
  const end = index < 0 ? null : positions[index + text.length - 1];
  if (end) {
    const range = preview.ownerDocument.createRange(); range.setStart(end.node, Math.max(0, end.offset - 1)); range.setEnd(end.node, end.offset);
    const rect = range.getBoundingClientRect();
    if (rect.height > 0) return scroller.scrollTop + rect.top - scroller.getBoundingClientRect().top;
  }
  const previous = parseNote(source).filter(item => item.level && item.line <= targetLine).pop();
  if (!previous) return 0;
  const node = [...preview.querySelectorAll('h' + previous.level)].find(item => !ignored(item) && displayedHeading(item.getAttribute('data-heading') || item.textContent) === displayedHeading(previous.title));
  return node ? scroller.scrollTop + node.getBoundingClientRect().top - scroller.getBoundingClientRect().top : 0;
}
function positionWelcomePreview(preview, host, source, position, owner) {
  const point = welcomePositionPoint(source, position);
  if (!point) return;
  const scroller = preview.scrollHeight > preview.clientHeight ? preview : host;
  scroller.scrollTop = String(position) === '7' ? scroller.scrollHeight : Math.max(0, welcomePreviewOffset(preview, source, point, scroller));

}

class FloatingNavigation {
  constructor(plugin) {
    this.plugin = plugin; this.app = plugin.app; this.states = new WeakMap(); this.active = new Set(); this.dailyTasks = new Map();
    plugin.register(() => { for (const state of [...this.active]) this.close(state); });
  }
  discard(render) {
    if (!render || render.disposed) return;
    render.disposed = true; this.plugin.removeChild(render.owner); render.host.remove();
  }
  close(state) {
    state.closed = true; state.generation++; state.observer?.disconnect();
    this.discard(state.current); for (const render of state.pending) this.discard(render);
    state.pending.clear(); state.original.style.display = state.display;
    this.states.delete(state.popup); this.active.delete(state);
  }
  state(popup) {
    const previous = this.states.get(popup); if (previous) return previous;
    const original = popup.querySelector('.markdown-embed-content') || popup.querySelector('.markdown-preview-view') || popup.firstElementChild;
    if (!original?.parentElement) throw new Error('O conteúdo da prévia atual não está disponível.');
    const preview = original.matches?.('.markdown-preview-view') ? original : original.querySelector?.('.markdown-preview-view') || original;
    const style = popup.ownerDocument.defaultView?.getComputedStyle?.(preview);
    const state = { popup, original, display: original.style.display, height: original.getBoundingClientRect().height, nested: !original.matches?.('.markdown-preview-view'), previewClass: preview.matches?.('.markdown-preview-view') ? preview.className : 'markdown-preview-view markdown-rendered', fontSize: style?.fontSize, lineHeight: style?.lineHeight, fontFamily: style?.fontFamily, textSize: style?.getPropertyValue('--font-text-size'), generation: 0, pending: new Set() };
    const Observer = popup.ownerDocument.defaultView?.MutationObserver;
    if (Observer && popup.parentElement) {
      state.observer = new Observer(() => { if (!popup.isConnected) this.close(state); });
      state.observer.observe(popup.parentElement, { childList: true });
    }
    this.states.set(popup, state); this.active.add(state); return state;
  }
  async open(popup, target, sourcePath, preserveScroll = false) {
    this.plugin.autofocus?.interaction(); this.plugin.controls?.cancelPosition();
    const state = this.state(popup), request = ++state.generation;
    const currentHost = state.current?.host || state.original;
    const currentPreview = currentHost.matches('.markdown-preview-view') ? currentHost : currentHost.querySelector('.markdown-preview-view');
    const currentScroller = currentPreview && currentPreview.scrollHeight > currentPreview.clientHeight ? currentPreview : currentHost;
    const scroll = preserveScroll ? currentScroller.scrollTop : null;
    const marker = target.indexOf('#'), path = marker < 0 ? target : target.slice(0, marker), subpath = marker < 0 ? '' : target.slice(marker + 1);
    const file = this.app.metadataCache.getFirstLinkpathDest(path || sourcePath, sourcePath);
    if (!file || file.extension !== 'md') throw new Error('A nota de destino não está disponível: ' + target + '.');
    const source = await referenceSource(this.plugin, file);
    if (state.closed || request !== state.generation || !popup.isConnected) return;
    const host = popup.ownerDocument.createElement('div'); host.className = (state.original.className || 'markdown-embed-content') + ' prisma-preview-destination';
    host.setAttribute('data-prisma-source-path', file.path);
    host.style.display = 'none'; host.style.overflow = 'auto';
    if (state.height > 0) host.style.height = Math.ceil(state.height) + 'px';
    const preview = state.nested ? host.appendChild(popup.ownerDocument.createElement('div')) : host;
    preview.className = state.previewClass + (state.nested ? '' : ' prisma-preview-destination');
    for (const property of ['fontSize', 'lineHeight', 'fontFamily']) if (state[property]) preview.style[property] = state[property];
    if (state.textSize) preview.style.setProperty('--font-text-size', state.textSize);
    state.original.parentElement.appendChild(host);
    const owner = new MarkdownRenderChild(host), render = { owner, host };
    state.pending.add(render); this.plugin.addChild(owner);
    try {
      await MarkdownRenderer.render(this.app, source, preview, file.path, owner);
      const focus = !subpath && !preserveScroll ? await firstFocusTarget(this.plugin, source, file.path) : null;
      if (state.closed || request !== state.generation || !popup.isConnected) { this.discard(render); return; }
      this.discard(state.current); state.current = render; state.original.style.display = 'none'; host.style.display = '';
      if (subpath) {
        let name; try { name = decodeURIComponent(subpath); } catch (_) { name = subpath; }
        const heading = name.startsWith('^') ? [...preview.querySelectorAll('[data-block-id]')].find(element => element.getAttribute('data-block-id') === name.slice(1)) : [...preview.querySelectorAll('h1,h2,h3,h4,h5,h6')].find(element => displayedHeading(element.getAttribute('data-heading') || element.textContent) === displayedHeading(name));
        if (heading) preview.scrollTop = heading.getBoundingClientRect().top - preview.getBoundingClientRect().top;
      } else if (preserveScroll) {
        const scroller = preview.scrollHeight > preview.clientHeight ? preview : host;
        scroller.scrollTop = scroll;
      } else if (focus) {
        const matches = [...this.plugin.boxes].filter(box => !box.disposed && box.sourcePath === file.path && preview.contains(box.containerEl) && box.localOptions.source.replace(/\r\n/g, '\n') === focus.source.replace(/\r\n/g, '\n'));
        const box = matches.find(box => box.sourceLine === focus.line) || matches[0];
        if (box?.input) { box.input.scrollIntoView({ block: 'center' }); box.input.focus({ preventScroll: true }); }
      } else {
        const position = this.plugin.controls?.positionFor({ file, getViewData: () => source });
        if (position) positionWelcomePreview(preview, host, source, position, owner);
      }
    } catch (error) { this.discard(render); throw error; }
    finally { state.pending.delete(render); }
  }
  action(popup, action, config, sourcePath) {
    if (action === 'previous' || action === 'next') return navigateSibling(this.app, action === 'next' ? 1 : 0, popup, sourcePath);
    if (action === 'daily') return this.openDaily(popup);
    if (!['home', 'favorite'].includes(action) && !/^n[1-6]$/.test(action || '')) return null;
    let configured;
    try { configured = navigationTarget(config, action === 'home' ? 'pagina-inicial' : action === 'favorite' ? 'favorito' : action); } catch (_) { return null; }
    if (/^obsidian:\/\/daily(?:\?|$)/i.test(configured.target)) {
      const vault = new URL(configured.target).searchParams.get('vault');
      if (!vault || vault === this.app.vault.getName()) return this.openDaily(popup);
    }
    const target = internalActionTarget(this.app, action, config, sourcePath);
    return target ? this.open(popup, target, sourcePath) : null;
  }
  handleLink(event, sourcePath) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button && event.button !== 0) return false;
    const link = event.target?.closest?.('a[href], a[data-href]'), popup = link?.closest('.hover-popover');
    if (!popup) return false;
    let target = link.getAttribute('data-href') || link.getAttribute('href') || '', daily = false;
    if (/^obsidian:/i.test(target)) {
      let url; try { url = new URL(target); } catch (_) { return false; }
      if (url.searchParams.get('vault') && url.searchParams.get('vault') !== this.app.vault.getName()) return false;
      if (url.hostname === 'daily') daily = true;
      else if (url.hostname === 'open' && url.searchParams.get('file')) target = url.searchParams.get('file');
      else return false;
    } else {
      if (!link.classList.contains('internal-link')) return false;
      if (/^app:\/\/obsidian\.md\//i.test(target)) { try { target = decodeURIComponent(new URL(target).pathname.slice(1)); } catch (_) { return false; } }
      else if (/^[a-z][a-z\d+.-]*:/i.test(target)) return false;
    }
    if (!target && !daily) return false;
    event.preventDefault(); event.stopPropagation();
    (daily ? this.openDaily(popup) : this.open(popup, target, sourcePath)).catch(error => new Notice(prismaMessage(error.message)));
    return true;
  }
  async openDaily(popup) {
    this.plugin.autofocus?.interaction(); this.plugin.controls?.cancelPosition();
    const info = dailyNoteInfo(this.app);
    if (!info) throw new Error('Ative o plugin nativo Notas diárias nas configurações do Obsidian.');
    let file = this.app.vault.getAbstractFileByPath(info.path);
    if (!file) {
      let pending = this.dailyTasks.get(info.path);
      if (!pending) {
        pending = this.createDaily(info).finally(() => this.dailyTasks.delete(info.path));
        this.dailyTasks.set(info.path, pending);
      }
      file = await pending;
    }
    await this.open(popup, file.path, file.path);
  }
  async createDaily(info) {
    const { options, date, filename, path } = info;
    const template = options.template && this.app.metadataCache.getFirstLinkpathDest(options.template, '');
    let content = template ? await this.app.vault.cachedRead(template) : '';
    content = content.replace(/\{\{\s*(date|time|title|yesterday|tomorrow)(?:\s*:\s*([^}]+?))?\s*\}\}/gi, (_, key, format) => {
      key = key.toLowerCase();
      if (key === 'title') return filename.split('/').pop();
      const value = date.clone();
      if (key === 'yesterday') value.subtract(1, 'day'); else if (key === 'tomorrow') value.add(1, 'day');
      return value.format(format || (key === 'time' ? 'HH:mm' : options.format || 'YYYY-MM-DD'));
    });
    const folders = path.split('/'); folders.pop();
    let parent = '';
    for (const folder of folders) {
      parent = parent ? parent + '/' + folder : folder;
      if (!this.app.vault.getAbstractFileByPath(parent)) { try { await this.app.vault.createFolder(parent); } catch (error) { if (!this.app.vault.getAbstractFileByPath(parent)) throw error; } }
    }
    return this.app.vault.getAbstractFileByPath(path) || await this.app.vault.create(path, content);
  }
}
class SearchNavigation {
  constructor(plugin) { this.plugin = plugin; this.app = plugin.app; this.records = new WeakMap(); this.links = new Set(); this.forced = new Set(); this.welcomeOpenings = new WeakMap(); this.modeSwitches = new WeakMap(); }
  scheduleWritingCursor(leaf, useDefault = true) {
    this.cancelWritingCursor?.();
    const view = leaf.view, path = view.file?.path, doc = view.containerEl.ownerDocument;
    const events = ['pointerdown', 'keydown', 'touchstart', 'beforeinput'];
    let timer, attempts = 0;
    const cancel = () => {
      clearTimeout(timer);
      for (const event of events) doc.removeEventListener(event, cancel, true);
      if (this.cancelWritingCursor === cancel) this.cancelWritingCursor = null;
    };
    const apply = () => {
      if (!this.plugin.running || leaf !== this.app.workspace.activeLeaf || leaf.view !== view ||
          view.file?.path !== path || view.getMode?.() !== 'source' || this.modeSwitches.has(leaf)) {
        cancel(); return;
      }
      placeInitialWritingCursor(view, useDefault);
      if (++attempts < 12) timer = setTimeout(apply, 32);
      else cancel();
    };
    this.cancelWritingCursor = cancel;
    for (const event of events) doc.addEventListener(event, cancel, true);
    apply();
  }
  wrap(object, key, factory) {
    if (!object || typeof object[key] !== 'function') return;
    const original = object[key], descriptor = Object.getOwnPropertyDescriptor(object, key), replacement = factory(original);
    object[key] = replacement;
    this.plugin.register(() => { if (object[key] === replacement) { if (descriptor) Object.defineProperty(object, key, descriptor); else delete object[key]; } });
  }
  mark(leaf, path) {
    const current = this.records.get(leaf);
    if (current?.path === path) current.directed = true;
    else this.records.set(leaf, { path, directed: true, loading: false });
    const focus = this.plugin.autofocus?.current;
    if (focus && focus.leaf === leaf) this.plugin.autofocus.interaction();
  }
  complete(leaf, record) {
    record.loading = false;
    if (this.records.get(leaf) !== record || !this.plugin.running) return;
    if (this.app.workspace.activeLeaf === leaf && leaf.view?.file?.path === record.path) {
      this.plugin.controls?.plugin.updateNavigation();
      if (record.welcomeTransition) this.plugin.autofocus?.suppressCoordinates({ leaf });
      if (leaf.view.getMode?.() === 'source') this.scheduleWritingCursor(leaf, false);
      else if (leaf.view.getMode?.() === 'preview' && !record.welcomeTransition) {
        const scroll = noteScroll(leaf.view);
        if (Number.isFinite(scroll)) {
          const safe = positionOutsideElements(leaf.view.getViewData(), scroll);
          if (safe !== null && safe !== scroll) leaf.view.setEphemeralState({ scroll: safe });
        }
      }
      this.plugin.autofocus?.refresh(); this.plugin.controls?.enter(true);
    }
    setTimeout(() => { record.initializing = false; }, 0);
  }
  isDirected(state) {
    if (state.force) return false;
    if (this.forced.has(state.path) || [...this.links].some(link => link.path === state.path)) return true;
    const record = this.records.get(state.leaf);
    if (record?.path === state.path && record.directed) return true;
    return false;
  }
  install() {
    const navigation = this;
    this.wrap(this.app.workspace, 'openLinkText', original => function(target, sourcePath, ...args) {
      if (!navigation.plugin.running) return original.call(this, target, sourcePath, ...args);
      let intent;
      if (typeof target === 'string' && target.includes('#')) {
        const file = navigation.app.metadataCache.getFirstLinkpathDest(target.split('#')[0] || sourcePath, sourcePath);
        if (file) { intent = { path: file.path }; navigation.links.add(intent); }
      }
      let result;
      try { result = original.call(this, target, sourcePath, ...args); }
      catch (error) { navigation.links.delete(intent); throw error; }
      return Promise.resolve(result).finally(() => navigation.links.delete(intent));
    });
    this.wrap(WorkspaceLeaf?.prototype, 'openFile', original => function(file, state, ...args) {
      if (!navigation.plugin.running) return original.call(this, file, state, ...args);
      const previous = navigation.records.get(this);
      const welcomeTransition = navigation.welcomeOpenings.get(this)?.path === file?.path;
      const record = { path: file?.path, loading: true, initializing: true, welcomeTransition, directed: welcomeTransition || openingDestination(state?.eState) || navigation.forced.has(file?.path) || [...navigation.links].some(link => link.path === file?.path) };
      navigation.records.set(this, record);
      if (record.directed && navigation.plugin.autofocus?.current?.leaf === this) navigation.plugin.autofocus.interaction();
      let result;
      try { result = original.call(this, file, state, ...args); }
      catch (error) { record.loading = false; if (previous) navigation.records.set(this, previous); else navigation.records.delete(this); throw error; }
      return Promise.resolve(result).then(value => { navigation.complete(this, record); return value; }, error => { record.loading = false; if (previous) navigation.records.set(this, previous); else navigation.records.delete(this); throw error; });
    });
    this.wrap(WorkspaceLeaf?.prototype, 'setViewState', original => function(state, ephemeral, ...args) {
      if (!navigation.plugin.running) return original.call(this, state, ephemeral, ...args);
      const path = state?.state?.file || this.view?.file?.path;
      const current = navigation.records.get(this);
      if (current?.loading) {
        if (anchorDestination(ephemeral)) navigation.mark(this, path);
        return original.call(this, state, ephemeral, ...args);
      }
      if (state?.type === 'markdown' && path && this.view?.file?.path !== path) {
        const record = { path, directed: openingDestination(ephemeral) || navigation.forced.has(path) || [...navigation.links].some(link => link.path === path), loading: true, initializing: true };
        navigation.records.set(this, record);
        let result;
        try { result = original.call(this, state, ephemeral, ...args); } catch (error) { record.loading = false; if (current) navigation.records.set(this, current); else navigation.records.delete(this); throw error; }
        return Promise.resolve(result).then(value => { navigation.complete(this, record); return value; }, error => { record.loading = false; if (current) navigation.records.set(this, current); else navigation.records.delete(this); throw error; });
      }
      const mode = state?.state?.mode;
      const switching = state?.type === 'markdown' && path === this.view?.file?.path &&
        (mode === 'preview' || mode === 'source') && (mode !== this.view?.getMode?.() || navigation.modeSwitches.has(this));
      const scroll = switching ? noteScroll(this.view) : undefined;
      const token = switching ? { scroll: Number.isFinite(scroll) ? scroll : undefined } : null;
      if (token) {
        navigation.cancelWritingCursor?.();
        navigation.modeSwitches.set(this, token);
        if (navigation.plugin.autofocus?.current?.leaf === this) navigation.plugin.autofocus.stop();
        if (navigation.plugin.controls?.positionTask?.leaf === this) navigation.plugin.controls.cancelPosition();
        navigation.plugin.autofocus?.suppressCoordinates({ leaf: this });
        if (token.scroll !== undefined && !anchorDestination(ephemeral)) {
          token.scroll = positionOutsideElements(this.view.getViewData(), token.scroll) ?? undefined;
          ephemeral = { ...ephemeral, scroll: token.scroll, line: undefined, cursor: undefined };
        }
      }
      if (anchorDestination(ephemeral) || !switching && !current?.initializing && openingDestination(ephemeral)) navigation.mark(this, path);
      let result;
      try { result = original.call(this, state, ephemeral, ...args); }
      catch (error) {
        if (token && navigation.modeSwitches.get(this) === token) navigation.modeSwitches.delete(this);
        throw error;
      }
      return Promise.resolve(result).finally(() => {
        if (token) {
          if (navigation.modeSwitches.get(this) !== token) return;
          navigation.modeSwitches.delete(this);
          if (this.view?.file?.path === path && this.view.getMode?.() === mode) {
            const entry = { view: this.view, path, mode, opening: current?.path === path ? current : null };
            navigation.plugin.autofocus?.entries.set(this, entry);
            navigation.plugin.controls?.positionEntries.set(this, entry);
            navigation.plugin.autofocus?.suppressCoordinates({ leaf: this });
            if (mode === 'source') navigation.scheduleWritingCursor(this, !anchorDestination(ephemeral));
            return;
          }
        }
        navigation.plugin.autofocus?.refresh(); navigation.plugin.controls?.enter();
      });
    });
    for (const prototype of [WorkspaceLeaf?.prototype, MarkdownView.prototype]) this.wrap(prototype, 'setEphemeralState', original => function(state, ...args) {
      const transition = navigation.modeSwitches.get(this.leaf || this);
      if (transition?.scroll !== undefined && state && !anchorDestination(state)) {
        state = { ...state, scroll: transition.scroll, line: undefined, cursor: undefined };
      }
      if (navigation.plugin.running && !navigation.plugin.autofocus?.positioning && destinationState(state)) {
        const leaf = this.leaf || this;
        const record = navigation.records.get(leaf);
        if (anchorDestination(state) || !navigation.modeSwitches.has(leaf) && !record?.loading && !record?.initializing && openingDestination(state)) navigation.mark(leaf, this.file?.path || leaf.view?.file?.path);
      }
      return original.call(this, state, ...args);
    });
    this.plugin.register(() => { this.cancelWritingCursor?.(); this.releaseScroll?.(); this.links.clear(); this.forced.clear(); });
  }
  async openWelcome(file, origin, respectPin = false) {
    const workspace = this.app.workspace;
    const source = workspace.getLeavesOfType('markdown').find(item => item.view.containerEl.contains(origin));
    const view = (source || workspace.getMostRecentLeaf?.())?.view;
    const mode = view?.getMode?.();
    const held = this.heldScroll?.leaf === source && this.heldScroll?.path === view?.file?.path ? this.heldScroll.top : undefined;
    const top = held ?? noteScroller(view)?.scrollTop;
    const state = mode === 'preview' || mode === 'source' ? { mode } : undefined;
    const leaf = source && !(respectPin && source.pinned) ? source : workspace.getLeaf(false);
    if (workspace.activeLeaf !== leaf) workspace.setActiveLeaf?.(leaf, { focus: false });
    await this.openDirect(leaf, file, { active: false, state }, top);
  }
  async openNeighbour(file) {
    const leaf = this.app.workspace.getLeaf(false);
    await this.openDirect(leaf, file, { active: true, eState: visitedState(leaf, file.path) });
  }
  async openDirect(leaf, file, options, top) {
    const intent = { path: file.path };
    this.welcomeOpenings.set(leaf, intent);
    this.plugin.autofocus?.interaction(); this.plugin.controls?.cancelPosition();
    this.releaseScroll?.();
    try {
      if (Number.isFinite(top)) this.holdScroll(leaf, file.path, top, intent);
      await leaf.openFile(file, options);
    } finally { if (this.welcomeOpenings.get(leaf) === intent) this.welcomeOpenings.delete(leaf); }
  }
  holdScroll(leaf, path, top, intent) {
    const doc = leaf.view.containerEl.ownerDocument, win = doc.defaultView;
    const events = ['pointerdown', 'touchstart', 'wheel', 'keydown'], held = { leaf, path, top };
    const started = win.performance.now();
    let frame, opened = false, settled = started;
    const release = () => {
      win.cancelAnimationFrame(frame);
      for (const event of events) doc.removeEventListener(event, interrupt, true);
      if (this.heldScroll === held) { this.heldScroll = null; this.releaseScroll = null; }
    };
    const interrupt = event => {
      if (event.type !== 'wheel' && event.target?.closest?.('button') && (event.type !== 'keydown' || ['Enter', ' '].includes(event.key))) return;
      release();
    };
    const apply = () => {
      const now = win.performance.now(), loading = this.welcomeOpenings.get(leaf) === intent;
      const current = leaf.view?.file?.path === path;
      if (!this.plugin.running || opened && !current || !loading && !current || now - started > 5000) { release(); return; }
      const scroller = current ? noteScroller(leaf.view) : null;
      if (scroller) {
        opened = true;
        const target = Math.min(top, Math.max(0, scroller.scrollHeight - scroller.clientHeight));
        if (Math.abs(scroller.scrollTop - target) >= 1) { scroller.scrollTop = target; settled = now; }
        if (loading || target < top && now - started < 1500) settled = now;
        if (now - settled > 500) { release(); return; }
      }
      frame = win.requestAnimationFrame(apply);
    };
    this.heldScroll = held; this.releaseScroll = release;
    for (const event of events) doc.addEventListener(event, interrupt, true);
    apply();
  }
  async open(target, sourcePath, newLeaf = false) {
    const data = await referenceData(this.plugin, target, sourcePath);
    this.forced.add(data.file.path);
    try {
      const leaf = this.app.workspace.getLeaf(newLeaf);
      await leaf.openFile(data.file, { active: true });
      if (!this.plugin.running) return;
      this.mark(leaf, data.file.path);
      this.app.workspace.setActiveLeaf(leaf, { focus: true });
      const source = leaf.view.getMode() === 'source' && leaf.view.containerEl.querySelector?.('.markdown-source-view');
      if (source && !source.classList.contains('is-live-preview')) {
        const state = leaf.getViewState();
        await leaf.setViewState({ ...state, state: { ...state.state, source: false } });
      }
      this.plugin.autofocus.suppressCoordinates({ leaf });
      this.plugin.autofocus.refresh(true, leaf, data.profileName);
    } finally { this.forced.delete(data.file.path); }
  }
}
class RemoteSearch extends MarkdownRenderChild {
  constructor(container, plugin, target, sourcePath, measure = null, filterName = null) { super(container); this.plugin = plugin; this.target = target; this.sourcePath = sourcePath; this.measure = measure; this.filterName = filterName; this.disposed = false; }
  onload() {
    this.plugin.remoteSearches.add(this);
    this.registerEvent(this.plugin.app.vault.on('modify', file => { if (file.path === this.targetPath) this.schedule(); }));
    for (const event of ['create', 'delete', 'rename']) this.registerEvent(this.plugin.app.vault.on(event, (file, oldPath) => {
      if (event === 'rename' && oldPath === this.targetPath) this.targetPath = file.path;
      if (event === 'rename' && oldPath === this.sourcePath) this.sourcePath = file.path;
      this.schedule();
    }));
    this.registerEvent(this.plugin.app.workspace.on('editor-change', (_editor, view) => { if (view.file?.path === this.targetPath) this.schedule(); }));
    this.registerEvent(this.plugin.app.metadataCache.on('resolved', () => this.schedule()));
    const Observer = this.containerEl.ownerDocument.defaultView?.ResizeObserver;
    if (Observer && this.measure) { const observer = new Observer(() => this.measure()); observer.observe(this.containerEl); this.register(() => observer.disconnect()); }
    this.register(() => clearTimeout(this.timer));
    this.refresh();
  }
  schedule() { clearTimeout(this.timer); this.timer = setTimeout(() => this.refresh(), 80); }
  async refresh() {
    const request = Symbol(); this.request = request;
    try {
      if (this.filterName !== null && !miniSearchOption(this.filterName)) throw Error('Elemento indisponível para pesquisa');
      if (this.filterName !== null) requireButton(miniSearchOption(this.filterName));
      const data = await referenceData(this.plugin, this.target, this.sourcePath, this.targetPath, true);
      if (this.disposed || request !== this.request || !this.plugin.running) return;
      this.targetPath = data.file.path;
      const placeholder = referenceTarget(this.target).displayName || (data.profileName === null ? 'Pesquisa' : null);
      if (this.box && this.box.sourcePath === data.file.path) {
        this.box.localOptions = data.options; this.box.forcedPlaceholder = placeholder; this.box.refreshProfile();
      } else {
        if (this.box) this.removeChild(this.box);
        this.containerEl.empty();
        const content = this.containerEl.createDiv({ cls: 'pn-remote-search' });
        this.box = new SearchBox(content, this.plugin, data.file.path, data.options);
        this.box.remoteReference = this; this.box.forcedPlaceholder = placeholder; this.box.placeholder = placeholder || data.options.placeholder;
        this.addChild(this.box);
      }
      this.measure?.();
    } catch (error) {
      if (this.disposed || request !== this.request) return;
      if (this.box) { this.removeChild(this.box); this.box = null; }
      this.containerEl.empty();
      if (referenceTarget(this.target).profileName !== null) this.containerEl.appendChild(referenceError(this.containerEl.ownerDocument));
      else this.containerEl.createSpan({ cls: 'pn-config-error', text: 'Prisma: ' + error.message });
      this.measure?.();
    }
  }
  onunload() { this.disposed = true; this.request = null; this.plugin.remoteSearches.delete(this); }
}
function referenceError(doc) {
  const error = doc.createElement('div'); error.className = 'markdown-rendered'; error.setAttribute('role', 'alert');
  const block = error.appendChild(doc.createElement('pre'));
  const code = block.appendChild(doc.createElement('code')); code.textContent = 'Prisma: Perfil de pesquisa inválido.';
  return error;
}
function referenceHint(link, path) {
  const text = path.replace(/\.md$/i, '');
  if (link.getAttribute('aria-label') === text) return;
  try { setTooltip(link, text); }
  catch (_) { link.setAttribute('aria-label', text); link.removeAttribute('data-tooltip-position'); }
}
function previewReference(plugin, link, path, sourcePath, owner) {
  owner.registerDomEvent(link, 'pointerover', event => event.stopPropagation());
  owner.registerDomEvent(link, 'mouseover', event => {
    event.stopPropagation();
    const editing = link.closest('.markdown-rendered, .markdown-preview-view, .internal-embed, .cm-embed-block, .markdown-source-view')?.matches('.markdown-source-view');
    plugin.app.workspace.trigger('hover-link', { event, source: editing ? 'editor' : 'preview', hoverParent: owner, targetEl: link, linktext: path(), sourcePath });
  });
}
function referenceAnchor(plugin, doc, target, sourcePath, owner) {
  const { note, profileName } = referenceTarget(target);
  if (!profileName && note !== '.aqui') return referenceError(doc);
  let file = null;
  try { file = searchReferenceFile(plugin.app, note || sourcePath, sourcePath); } catch (_) {}
  const link = doc.createElement('a'); link.className = 'pn-search-link'; link.textContent = referenceTitle(target, file);
  link.setAttribute('href', (note === '.aqui' ? file?.path || sourcePath : note || sourcePath) + (profileName === null ? '' : '#' + profileName));
  const open = event => {
    if (event.button !== undefined && ![0, 1].includes(event.button)) return;
    event.preventDefault(); event.stopPropagation();
    if (note === '.aqui' && profileName === null) {
      const current = searchReferenceFile(plugin.app, '.aqui', sourcePath);
      plugin.app.workspace.openLinkText(current.path, sourcePath, !!(event.ctrlKey || event.metaKey || event.button === 1)); return;
    }
    plugin.navigation.open(target, sourcePath, !!(event.ctrlKey || event.metaKey || event.button === 1)).catch(error => new Notice(prismaMessage(error.message)));
  };
  owner.registerDomEvent(link, 'click', open); owner.registerDomEvent(link, 'auxclick', event => { if (event.button === 1) open(event); });
  previewReference(plugin, link, () => owner.targetPath || file?.path || note || sourcePath, sourcePath, owner);
  referenceHint(link, file?.path || note || sourcePath);
  return link;
}
class ProfileReference extends MarkdownRenderChild {
  constructor(container, plugin, target, sourcePath, measure = null) {
    super(container); this.plugin = plugin; this.target = target; this.sourcePath = sourcePath; this.measure = measure; this.disposed = false;
    try { this.targetFile = searchReferenceFile(plugin.app, referenceTarget(target).note || sourcePath, sourcePath); this.targetPath = this.targetFile.path; } catch (_) {}
  }
  onload() {
    const app = this.plugin.app;
    if (app.vault?.on) {
      this.registerEvent(app.vault.on('modify', file => { if (!this.targetPath || file.path === this.targetPath) this.refresh(); }));
      for (const event of ['create', 'delete', 'rename']) this.registerEvent(app.vault.on(event, (file, oldPath) => {
        if (event === 'rename' && oldPath === this.targetPath) this.targetPath = file.path;
        if (event === 'rename' && oldPath === this.sourcePath) { this.sourcePath = file.path; this.anchor = null; }
        this.refresh();
      }));
    }
    if (app.workspace?.on) this.registerEvent(app.workspace.on('editor-change', (_editor, view) => { if (!this.targetPath || view.file?.path === this.targetPath) this.refresh(); }));
    if (app.metadataCache?.on) this.registerEvent(app.metadataCache.on('resolved', () => this.refresh()));
    this.refresh();
  }
  async refresh() {
    const request = Symbol(); this.request = request;
    try {
      const data = await referenceData(this.plugin, this.target, this.sourcePath, this.targetPath);
      if (this.disposed || this.request !== request || !this.plugin.running) return;
      this.targetPath = data.file.path;
      this.anchor ||= referenceAnchor(this.plugin, this.containerEl.ownerDocument, this.target, this.sourcePath, this);
      referenceHint(this.anchor, data.file.path);
      const changed = this.anchor.textContent !== data.title || this.containerEl.firstChild !== this.anchor;
      if (this.anchor.textContent !== data.title) this.anchor.textContent = data.title;
      if (this.containerEl.firstChild !== this.anchor) this.containerEl.replaceChildren(this.anchor);
      this.containerEl.removeAttribute('aria-busy');
      if (changed) this.measure?.();
    } catch (_) {
      if (!this.disposed && this.request === request && this.plugin.running && this.containerEl.firstElementChild?.getAttribute('role') !== 'alert') { this.containerEl.replaceChildren(referenceError(this.containerEl.ownerDocument)); this.containerEl.removeAttribute('aria-busy'); this.measure?.(); }
    }
  }
  onunload() { this.disposed = true; this.request = null; }
}
function referenceLink(plugin, doc, target, sourcePath, owner, measure = null) {
  if (!referenceTarget(target).profileName && referenceTarget(target).note !== '.aqui') return referenceError(doc);
  const host = doc.createElement('span'); host.setAttribute('aria-busy', 'true');
  const reference = new ProfileReference(host, plugin, target, sourcePath, measure);
  const pending = host.appendChild(doc.createElement('a')); pending.className = 'pn-search-link'; pending.textContent = referenceTitle(target, reference.targetFile); pending.setAttribute('aria-disabled', 'true');
  owner.addChild(reference);
  return host;
}
function welcomeNoteLink(plugin, doc, target, sourcePath, owner) {
  const { note } = referenceTarget(target);
  let file = null;
  try { file = searchReferenceFile(plugin.app, note || sourcePath, sourcePath); } catch (_) {}
  const destination = file?.path || note || sourcePath;
  const link = doc.createElement('a'); link.className = 'pn-search-link internal-link'; link.textContent = referenceTitle(target, file);
  link.setAttribute('href', destination); link.setAttribute('data-href', destination);
  previewReference(plugin, link, () => destination, sourcePath, owner);
  const open = event => {
    if (event.button !== undefined && ![0, 1].includes(event.button)) return;
    event.preventDefault(); event.stopPropagation();
    const popup = link.closest('.hover-popover'), newLeaf = !!(event.ctrlKey || event.metaKey || event.button === 1);
    const action = popup && !newLeaf ? plugin.floatingNavigation.open(popup, destination, sourcePath) : plugin.app.workspace.openLinkText(destination, sourcePath, newLeaf);
    Promise.resolve(action).catch(error => new Notice(prismaMessage(error.message)));
  };
  owner.registerDomEvent(link, 'click', open); owner.registerDomEvent(link, 'auxclick', event => { if (event.button === 1) open(event); });
  return link;
}
function renderSearchReferences(plugin, element, context) {
  if (element.closest('pre, code, .pn-search-reference')) return;
  const doc = element.ownerDocument, walker = doc.createTreeWalker(element, 4), nodes = [];
  for (let node; (node = walker.nextNode());) if (node.parentElement && !editorManagedText(node.parentElement) && !node.parentElement.closest('pre, code, a, script, style, textarea, .pn-search-reference, mjx-container, .math')) nodes.push(node);
  for (const node of nodes) {
    const tokens = referenceTokens(node.nodeValue); if (!tokens.length) continue;
    const fragment = doc.createDocumentFragment(); let offset = 0;
    for (const token of tokens) {
      fragment.appendChild(doc.createTextNode(node.nodeValue.slice(offset, token.from)));
      if (token.embed) {
        const host = doc.createElement('span'); host.className = 'pn-remote-embed';
        const search = new RemoteSearch(host, plugin, token.target, context.sourcePath, null, token.filterName);
        search.shortPlaceholder = node.parentElement.closest('[data-prisma-welcome-short-search]')?.getAttribute('data-prisma-welcome-short-search');
        fragment.appendChild(host); context.addChild(search);
      } else {
        const host = doc.createElement(referenceTarget(token.target).profileName || referenceTarget(token.target).note === '.aqui' ? 'span' : 'div'), owner = new MarkdownRenderChild(host); host.className = 'pn-search-reference';
        const noteLink = referenceTarget(token.target).profileName === null && node.parentElement.closest('[data-prisma-welcome-link-only]');
        const link = noteLink ? welcomeNoteLink(plugin, doc, token.target, context.sourcePath, owner) : referenceLink(plugin, doc, token.target, context.sourcePath, owner);
        const shortLabel = noteLink && node.parentElement.closest('[data-prisma-welcome-short-link]')?.getAttribute('data-prisma-welcome-short-link');
        if (shortLabel) {
          link.textContent = shortLabel;
          link.setAttribute('data-prisma-using-short-text', '');
        }
        host.appendChild(link); fragment.appendChild(host); context.addChild(owner);
      }
      offset = token.to;
    }
    const parent = node.parentElement;
    fragment.appendChild(doc.createTextNode(node.nodeValue.slice(offset))); node.replaceWith(fragment);
    if (searchOnlyHeading(parent)) parent.classList.add('pn-search-heading');
  }
}
function referenceTrigger(cursor, editor) {
  const before = editor.getLine(cursor.line).slice(0, cursor.ch);
  const opening = [...before.matchAll(/!?\(\(/g)].pop();
  if (!opening) return null;
  const match = { index: opening.index, 1: before.slice(opening.index + opening[0].length) };
  if (match[1].includes('))') || match[1].includes('((')) return null;
  const start = { line: cursor.line, ch: match.index };
  const from = editor.posToOffset(start), to = editor.posToOffset(cursor);
  const token = referenceTokens(editor.getValue().slice(0, to) + '))').find(token => token.from === from && token.to === to + 2);
  if (!token && match[1].trim()) return null;
  if (!token && !referenceTokens(editor.getValue().slice(0, to) + 'Nota))').some(token => token.from === from && token.to === to + 6)) return null;
  const cm = editor.cm;
  if (cm?.state) {
    const { syntaxTree } = require('@codemirror/language');
    for (let node = syntaxTree(cm.state).resolveInner(from, 1); node; node = node.parent) if (/code|math|link|url|comment|frontmatter/i.test(node.name)) return null;
  }
  return { start, end: cursor, query: match[1] };
}
function installReferenceSuggestions(plugin) {
  if (!EditorSuggest || !plugin.registerEditorSuggest) return;
  class ReferenceSuggest extends EditorSuggest {
    constructor(app) {
      super(app);
      const native = app.workspace?.editorSuggest?.suggests?.find(suggest => typeof suggest.suggestManager?.getDisplaySuggestions === 'function' && typeof suggest.renderSuggestion === 'function');
      if (native) {
        try { this.displayManager = new native.suggestManager.constructor(app, () => this.referenceContext?.file?.path || ''); this.displayRenderer = native.renderSuggestion; } catch (_) {}
      }
      this.scope?.register([], 'Tab', event => { if (!event.isComposing && this.suggestions?.useSelectedItem?.(event)) return false; });
    }
    onTrigger(cursor, editor) { return referenceTrigger(cursor, editor); }
    async getSuggestions(context) {
      this.referenceContext = context;
      const embedded = context.editor.getRange(context.start, context.end).startsWith('!');
      const { note, profileName, displayName, filterName } = referenceTarget(context.query, embedded);
      if (displayName === null && this.displayManager) this.displayManager.mode = 'file';
      const displayInstruction = this.displayManager?.getInstructions?.().find(instruction => instruction.command === '|') || { command: '|', purpose: 'Exibir texto' };
      this.setInstructions?.(displayName === null ? [{ command: '#', purpose: 'Selecionar perfil' }, ...(embedded ? [{ command: '##', purpose: 'Selecionar elemento' }] : []), displayInstruction] : []);
      if (displayName !== null) {
        const target = context.query.slice(0, context.query.indexOf('|')).trim();
        if (this.displayManager && this.displayRenderer) {
          this.displayManager.mode = 'display';
          const values = await this.displayManager.getDisplaySuggestions(null, note === '.aqui' ? context.file?.path || '' : note || context.file?.path || '', profileName === null ? '' : '#' + profileName, displayName);
          return values.slice(0, this.limit).map(value => ({ name: value.alias, path: value.path, target, display: true, native: value, score: value.score }));
        }
        let aliases = [], path = note;
        try {
          const file = searchReferenceFile(this.app, note || context.file?.path || '', context.file?.path || '');
          path = file.path;
          if (typeof parseFrontMatterAliases === 'function') aliases = parseFrontMatterAliases(this.app.metadataCache.getFileCache(file)?.frontmatter) || [];
        } catch (_) {}
        const fuzzy = prepareFuzzySearch?.(displayName);
        const matches = [...new Set(aliases)].map(name => {
          const match = displayName ? fuzzy ? fuzzy(name) : normalize(name).includes(normalize(displayName)) ? { score: 0 } : null : { score: 0 };
          return match ? { name, path, target, display: true, score: match.score } : null;
        }).filter(Boolean).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'pt-BR')).slice(0, this.limit);
        return matches.length ? matches : [{ name: displayName, path, target, display: true, score: 0 }];
      }
      if (filterName !== null) return SEARCH_OPTIONS.filter(option => miniSearchOption(option.name) && option.name.startsWith(filterName) && (!option.number || option.button)).map(option => ({ name: option.name, path: note, filter: true })).slice(0, this.limit);
      let values;
      if (profileName !== null) {
        try {
          const file = searchReferenceFile(this.app, note || context.file?.path || '', context.file?.path || '');
          const source = await referenceSource(plugin, file);
          values = [...new Set(profileBlocks(source).map(block => referenceProfile(block.source)).filter(Boolean))].map(name => ({ name, path: file.path, profile: true }));
        } catch (_) { return []; }
      } else values = this.app.vault.getMarkdownFiles().map(file => ({ name: file.basename, path: file.path, profile: false }));
      if (profileName === null && note.startsWith('.') && '.aqui'.startsWith(note.toLowerCase()) && context.file) values.unshift({ name: context.file.basename || context.file.name?.replace(/\.md$/i, '') || context.file.path, path: context.file.path, profile: false, here: true });
      const query = profileName === null ? note : profileName;
      const fuzzy = prepareFuzzySearch?.(query);
      return values.map(value => {
        const text = value.here ? '.aqui' : value.profile ? value.name : value.path.replace(/\.md$/i, '');
        const match = query ? fuzzy ? fuzzy(text) : normalize(text).includes(normalize(query)) ? { score: 0 } : null : { score: 0 };
        return match ? { ...value, score: match.score } : null;
      }).filter(Boolean).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'pt-BR')).slice(0, this.limit);
    }
    renderSuggestion(value, element) {
      if (value.display) {
        if (value.native && this.displayRenderer) { this.displayRenderer.call({ suggestManager: this.displayManager }, value.native, element); return; }
        element.addClass('mod-complex');
        const content = element.createDiv({ cls: 'suggestion-content' });
        const title = content.createDiv({ cls: 'suggestion-title' });
        if (value.name) title.textContent = value.name;
        else title.createSpan({ cls: 'suggestion-empty-suggestion', text: 'Exibir texto' });
        content.createDiv({ cls: 'suggestion-note', text: value.target });
        const auxiliary = element.createDiv({ cls: 'suggestion-aux' });
        setIcon(auxiliary.createSpan({ cls: 'suggestion-flair' }), 'forward');
        return;
      }
      element.addClass('mod-complex', 'pn-reference-suggestion');
      const folder = value.path.includes('/') ? value.path.slice(0, value.path.lastIndexOf('/') + 1) : '';
      if (value.filter || value.profile || folder) {
        const icon = element.createDiv({ cls: 'suggestion-icon' }); setIcon(icon, value.filter ? miniSearchOption(value.name)?.icon || 'filter' : value.profile ? 'binoculars' : 'file-text');
      }
      const content = element.createDiv({ cls: 'suggestion-content' });
      content.createDiv({ cls: 'suggestion-title', text: value.name });
      if (value.filter || value.profile || folder) content.createDiv({ cls: 'suggestion-note', text: value.filter ? (miniSearchOption(value.name)?.key ? 'Filtro' : 'Atalho') : value.profile ? 'Perfil' : folder });
    }
    selectSuggestion(value, event) {
      const context = this.context; if (!context) return;
      const { editor, start, end } = context;
      const marker = editor.getRange(start, end).startsWith('!') ? '!((' : '((';
      const parsed = referenceTarget(context.query, marker === '!((');
      if (value.display) {
        const target = value.target || context.query.slice(0, context.query.indexOf('|')).trim();
        const tail = editor.getLine(end.line).slice(end.ch);
        const complete = referenceTokens(marker + context.query + tail)[0];
        const closing = complete ? complete.to - marker.length - context.query.length : 0;
        const text = marker + target + '|' + value.name + '))';
        editor.replaceRange(text, start, { line: end.line, ch: end.ch + closing });
        if (event?.key === 'Tab' && editor.setSelection) {
          const from = { line: start.line, ch: start.ch + marker.length + target.length + 1 };
          editor.setSelection(from, { line: from.line, ch: from.ch + value.name.length });
        } else editor.setCursor({ line: start.line, ch: start.ch + text.length });
        this.close();
        setTimeout(() => editor.focus?.(), 0);
        return;
      }
      let target;
      if (value.filter) target = parsed.note + '##' + value.name;
      else if (value.profile) target = (parsed.note || '') + '#' + value.name;
      else if (value.here) target = '.aqui';
      else target = this.app.metadataCache.fileToLinktext(this.app.vault.getAbstractFileByPath(value.path), context.file?.path || '', true);
      const tail = editor.getLine(end.line).slice(end.ch);
      const prefix = '((Nota';
      const suffix = tail.startsWith('|') ? referenceTokens(prefix + tail)[0] : null;
      const suffixLength = suffix ? suffix.to - prefix.length : 0;
      const alias = parsed.displayName !== null ? '|' + parsed.displayName : suffix ? tail.slice(0, suffixLength - 2) : '';
      const closing = suffix ? suffixLength : tail.startsWith('))') ? 2 : tail.startsWith(')') ? 1 : 0;
      const text = marker + target + alias + '))';
      editor.replaceRange(text, start, { line: end.line, ch: end.ch + closing });
      editor.setCursor({ line: start.line, ch: start.ch + marker.length + target.length + (value.profile ? alias.length + 2 : 0) });
      this.close();
    }
  }
  const suggest = new ReferenceSuggest(plugin.app); suggest.limit = 50;
  plugin.registerEditorSuggest(suggest);
  plugin.register(() => suggest.close());
}
function sectionCopyButton(doc, controls, target, owner, mode) {
  const wrap = doc.createElement('span'); wrap.dataset.prismaCopy = mode; wrap.className = 'plugin-copy-section-buttons prisma-copier'; wrap.setAttribute('contenteditable', 'false');
  const button = doc.createElement('span'); button.className = 'plugin-copy-section-button'; button.setAttribute('role', 'button'); button.tabIndex = 0;
  const icon = doc.createElement('span'); setIcon(icon, 'copy'); button.appendChild(icon); accessibleName(button, 'Copiar seção'); wrap.appendChild(button);
  const keepEditor = event => { event.preventDefault(); event.stopPropagation(); };
  owner.registerDomEvent(button, 'pointerdown', keepEditor); owner.registerDomEvent(button, 'mousedown', keepEditor);
  let copying = false;
  const copy = async event => {
    if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    keepEditor(event);
    if (copying || !controls.running || wrap.dataset.prismaCopy === '0' || externalCopier(controls.app)) return;
    copying = true;
    try {
      const copied = await controls.copyTarget(await target(), sectionCopyMode(event), doc);
      if (copied !== false) confirmIcon(icon, 'check', 'copy', owner);
    }
    catch (error) { new Notice(prismaMessage(error.message)); }
    finally { copying = false; }
  };
  owner.registerDomEvent(button, 'click', copy); owner.registerDomEvent(button, 'keydown', copy);
  return wrap;
}
function installEditorCopiers(controls) {
  if (!editorInfoField || typeof controls.plugin.registerEditorExtension !== 'function') return;
  const { StateField, StateEffect } = require('@codemirror/state');
  const { Decoration, EditorView, ViewPlugin, WidgetType } = require('@codemirror/view');
  const { foldedRanges } = require('@codemirror/language');
  const changed = StateEffect.define(), views = new Set(), owners = new Map(), parsed = new WeakMap();
  class CopierWidget extends WidgetType {
    constructor(path, line, level, mode) { super(); this.path = path; this.line = line; this.level = level; this.mode = mode; }
    eq(other) { return this.path === other.path && this.line === other.line && this.level === other.level && this.mode === other.mode; }
    toDOM(view) {
      const owner = new Component(); owner.load?.();
      const wrap = sectionCopyButton(view.dom.ownerDocument, controls, () => {
        const file = controls.app.vault.getAbstractFileByPath(this.path) || view.state.field(editorInfoField, false)?.file;
        if (!file || file.extension !== 'md') return null;
        return { file, source: view.state.doc.toString(), line: this.line, full: false };
      }, owner, this.mode);
      owners.set(wrap, owner); return wrap;
    }
    ignoreEvent() { return true; }
    destroy(wrap) { owners.get(wrap)?.unload(); owners.delete(wrap); }
  }
  const build = state => {
    const file = state.field(editorInfoField, false)?.file;
    if (!controls.running || externalCopier(controls.app) || !file?.path) return Decoration.none;
    let note = parsed.get(state.doc);
    if (!note) {
      const source = state.doc.toString();
      note = { headings: parseNote(source).filter(heading => heading.level), properties: controls.noteProperties(source) };
      parsed.set(state.doc, note);
    }
    const mode = controls.copyMode(note.properties);
    if (mode === '0') return Decoration.none;
    const ranges = [], folds = foldedRanges(state), { headings } = note;
    for (let index = 0; index < headings.length; index++) {
      const heading = headings[index];
      if (embeddedSearchHeading(heading.headingMarkdown)) continue;
      const line = state.doc.line(heading.line + 1);
      const end = state.doc.line(heading.line + heading.headingMarkdown.split('\n').length).to;
      if (state.selection.ranges.some(range => range.from <= end && range.to >= line.from)) continue;
      let at = line.to;
      folds.between(line.from, end, (from, to) => { if (from >= line.from && from <= end && to > at) at = to; });
      ranges.push(Decoration.line({ class: 'prisma-copiable-line' }).range(line.from));
      ranges.push(Decoration.widget({ widget: new CopierWidget(file.path, heading.line, heading.level, mode), side: 1 }).range(at));
    }
    return Decoration.set(ranges, true);
  };
  const field = StateField.define({ create: build, update: (value, transaction) => transaction.docChanged || transaction.selection || transaction.reconfigured || foldedRanges(transaction.startState) !== foldedRanges(transaction.state) || transaction.effects.some(effect => effect.is(changed)) ? build(transaction.state) : value, provide: field => EditorView.decorations.from(field) });
  const tracker = ViewPlugin.fromClass(class { constructor(view) { this.view = view; views.add(view); } destroy() { views.delete(this.view); } });
  let queued = false;
  controls.refreshEditorCopiers = () => {
    if (queued) return; queued = true;
    queueMicrotask(() => { queued = false; if (!controls.running) return; for (const view of views) if (!view.destroyed) view.dispatch({ effects: changed.of(null) }); });
  };
  controls.plugin.registerEditorExtension([field, tracker]);
  controls.register(() => { for (const owner of owners.values()) owner.unload(); owners.clear(); views.clear(); controls.refreshEditorCopiers = null; });
}
const PROTECTED_ELEMENTS = /^(?:boas-vindas|relogio-transparente|pesquisa-nativa)$/i;
function installLock(controls) {
  if (!editorInfoField || typeof controls.plugin.registerEditorExtension !== 'function') return;
  const { EditorState, Prec, StateEffect, StateField, ChangeSet, Transaction } = require('@codemirror/state');
  const { Decoration, EditorView, ViewPlugin, WidgetType } = require('@codemirror/view');
  const events = ['input', 'delete', 'move', 'indent', 'searchReplace'], scanned = new WeakMap();
  const scan = doc => {
    let result = scanned.get(doc);
    if (result) return result;
    const blocks = [];
    let fence = null, frontmatter = false, start = 0, position = 0, number = 0;
    for (const lines = doc.iterLines(); !lines.next().done;) {
      const text = lines.value, from = position, to = from + text.length;
      position = to + 1; number++;
      if (number === 1 && text === '---') { frontmatter = true; continue; }
      if (frontmatter) {
        if (/^(?:---|\.\.\.)\s*$/.test(text)) { frontmatter = false; start = Math.min(doc.length, position); }
        continue;
      }
      const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(text);
      if (!marker) continue;
      if (!fence) fence = { marker: marker[1], from, start: position, language: marker[2].trim(), element: PROTECTED_ELEMENTS.test(marker[2].trim()) };
      else if (!marker[2].trim() && marker[1][0] === fence.marker[0] && marker[1].length >= fence.marker.length) {
        if (fence.element) blocks.push({ from: fence.from, to, language: fence.language, code: [fence.start, Math.max(fence.start, from - 1)] });
        fence = null;
      }
    }
    result = { blocks, start }; scanned.set(doc, result);
    return result;
  };
  const existing = transaction => new Set(scan(transaction.startState.doc).blocks.map(block => transaction.changes.mapPos(block.from, 1)));
  const draft = StateField.define({
    create: () => null,
    update: (value, transaction) => {
      if (!controls.locked || value === null && !transaction.docChanged) return null;
      const head = transaction.newSelection.main.head, { blocks } = scan(transaction.newDoc);
      if (value !== null) {
        const from = transaction.changes.mapPos(value, -1), block = blocks.find(block => block.from === from);
        return head >= from && (!block || head <= block.to) ? from : null;
      }
      const written = blocks.find(block => head >= block.from && head <= block.to);
      return written && !transaction.isUserEvent('set') && !existing(transaction).has(written.from) ? written.from : null;
    }
  });
  const intact = (doc, blocks, changes, result) => {
    const kept = new Map(scan(result).blocks.map(block => [block.from, block.to]));
    return blocks.every(block => {
      const from = changes.mapPos(block.from, 1), to = changes.mapPos(block.to, -1);
      return kept.get(from) === to && result.sliceString(from, to) === doc.sliceString(block.from, block.to);
    });
  };
  const spare = (transaction, blocks) => {
    const parts = [];
    let written = null;
    const write = (from, to, insert, length) => { parts.push({ from, to, insert }); if (length) written = { from, length }; };
    transaction.changes.iterChanges((from, to, fromB, toB, inserted) => {
      const text = inserted.toString(), gaps = [];
      let cursor = from;
      for (const block of blocks) {
        if (block.from - 1 > to || block.to + 1 < from) continue;
        if (block.from - 1 > cursor) gaps.push([cursor, Math.min(to, block.from - 1)]);
        cursor = Math.max(cursor, block.to + 1);
      }
      if (cursor < to) gaps.push([cursor, to]);
      if (gaps.length) { gaps.forEach(([from, to], index) => write(from, to, index ? '' : text, index ? 0 : text.length)); return; }
      if (!text || from !== to && !text.trim()) return;
      if (from === to && blocks.some(block => block.from === from)) { write(from, from, text.replace(/\n?$/, '\n'), text.replace(/\n$/, '').length); return; }
      const after = blocks.findLast(block => from === to ? block.to === from : from <= block.from && to >= block.to);
      if (after) { const insert = text.replace(/^\n?/, '\n'); write(after.to, after.to, insert, insert.length); }
    });
    const changes = ChangeSet.of(parts, transaction.startState.doc.length);
    const anchor = written ? changes.mapPos(written.from, -1) + written.length : parts.length ? changes.mapPos(parts[0].from, -1) : 0;
    return { changes, anchor };
  };
  const outside = (doc, blocks, start, head, previous) => {
    const block = blocks.find(block => head >= block.from && head <= block.to);
    if (!block) return head;
    const walk = forward => {
      for (let current = block; ;) {
        const next = forward ? current.to + 1 : current.from - 1;
        if (next < start || next > doc.length) return null;
        current = blocks.find(block => next >= block.from && next <= block.to);
        if (!current) return next;
      }
    };
    const forward = previous <= block.from || previous <= block.to && head > (block.from + block.to) / 2;
    return walk(forward) ?? walk(!forward) ?? (forward ? block.to : block.from);
  };
  const unnamed = (transaction, blocks) => {
    if (transaction.annotation(Transaction.userEvent)) return false;
    return transaction.startState.selection.ranges.some(range => blocks.some(block => range.from <= block.to && range.to >= block.from));
  };
  const guard = EditorState.transactionFilter.of(transaction => {
    if (!controls.locked || !transaction.docChanged && !transaction.selection) return transaction;
    const { startState, changes } = transaction, doc = startState.doc, free = startState.field(draft, false) ?? null;
    const blocks = scan(doc).blocks.filter(block => block.from !== free);
    if (transaction.docChanged && blocks.length && (events.some(event => transaction.isUserEvent(event)) || unnamed(transaction, blocks))) {
      let near = false;
      changes.iterChangedRanges((from, to) => { near ||= blocks.some(block => from <= block.to + 1 && to >= block.from - 1); });
      if (near && !intact(doc, blocks, changes, transaction.newDoc)) {
        controls.warnLock();
        if (transaction.isUserEvent('move') || transaction.isUserEvent('indent')) return [];
        const spared = spare(transaction, blocks);
        if (spared.changes.empty || !intact(doc, blocks, spared.changes, spared.changes.apply(doc))) return [];
        return { changes: spared.changes, selection: { anchor: spared.anchor }, userEvent: transaction.annotation(Transaction.userEvent), scrollIntoView: true };
      }
    }
    if (!startState.field(editorLivePreviewField, false)) return transaction;
    const selection = transaction.newSelection, { head, from, to, empty } = selection.main;
    if (selection.ranges.length !== 1) return transaction;
    const { blocks: current, start } = scan(transaction.newDoc);
    if (!current.length) return transaction;
    const known = transaction.docChanged ? existing(transaction) : null, open = free === null ? null : changes.mapPos(free, -1);
    const closed = current.filter(block => block.from !== open && (!known || known.has(block.from)));
    if (!empty && !closed.some(block => from >= block.from && to <= block.to)) return transaction;
    const anchor = outside(transaction.newDoc, closed, start, head, changes.mapPos(startState.selection.main.head));
    return empty && anchor === head ? transaction : [transaction, { selection: { anchor }, sequential: true }];
  });
  const changed = StateEffect.define(), views = new Set(), owners = new Map();
  class ElementCover extends WidgetType {
    constructor(language, code, path) { super(); this.language = language; this.code = code; this.path = path; }
    eq(other) { return this.language === other.language && this.code === other.code && this.path === other.path; }
    toDOM(view) {
      const owner = new Component(); owner.load?.();
      const wrap = view.dom.ownerDocument.createElement('div');
      wrap.className = 'cm-preview-code-block cm-embed-block markdown-rendered cm-lang-' + this.language; wrap.tabIndex = -1;
      const element = wrap.createDiv('block-language-' + this.language);
      const getSectionInfo = target => {
        if (!wrap.contains(target) || !view.contentDOM.contains(wrap)) return null;
        const { doc } = view.state, position = view.posAtDOM(wrap), block = scan(doc).blocks.find(block => position >= block.from && position <= block.to);
        return block ? { lineStart: doc.lineAt(block.from).number - 1, lineEnd: doc.lineAt(block.to).number - 1, text: doc.toString() } : null;
      };
      try { elementProcessors[this.language](this.code, element, { docId: this.path, sourcePath: this.path, frontmatter: {}, promises: [], addChild: child => owner.addChild(child), getSectionInfo }); }
      catch (error) { element.textContent = error.message; }
      const Observer = view.dom.ownerDocument.defaultView?.ResizeObserver;
      if (Observer) { const observer = new Observer(() => view.requestMeasure()); observer.observe(wrap); owner.register(() => observer.disconnect()); }
      owners.set(wrap, owner); return wrap;
    }
    get estimatedHeight() { return 50; }
    ignoreEvent() { return true; }
    destroy(wrap) { owners.get(wrap)?.unload(); owners.delete(wrap); }
  }
  const elementProcessors = require('obsidian').MarkdownPreviewRenderer?.codeBlockPostProcessors || {};
  const covered = (state, previous = Decoration.none) => {
    const kept = new Set();
    previous.between(0, state.doc.length, from => { kept.add(from); });
    if (!controls.locked || !state.field(editorLivePreviewField, false)) return Decoration.none;
    const path = state.field(editorInfoField, false)?.file?.path, free = state.field(draft, false) ?? null;
    if (!path) return Decoration.none;
    return Decoration.set(scan(state.doc).blocks
      .filter(block => block.from !== free && Object.hasOwn(elementProcessors, block.language) && (kept.has(block.from) || state.selection.ranges.some(range => range.from <= block.to && range.to >= block.from)))
      .map(block => Decoration.replace({ widget: new ElementCover(block.language, state.doc.sliceString(...block.code), path), block: true }).range(block.from, block.to)));
  };
  const cover = StateField.define({
    create: state => covered(state),
    update: (value, transaction) => transaction.docChanged || transaction.selection || transaction.reconfigured || transaction.effects.length ? covered(transaction.state, value.map(transaction.changes)) : value,
    provide: field => EditorView.decorations.from(field)
  });
  const tracker = ViewPlugin.fromClass(class { constructor(view) { this.view = view; views.add(view); } destroy() { views.delete(this.view); } });
  controls.refreshLock = () => queueMicrotask(() => {
    for (const view of views) if (!view.destroyed) view.dispatch({ effects: changed.of(null), ...(controls.locked && controls.running ? { selection: view.state.selection } : {}) });
  });
  controls.plugin.registerEditorExtension([draft, guard, Prec.highest(cover), tracker]);
  controls.register(() => { controls.refreshLock = null; controls.locked = false; for (const owner of owners.values()) owner.unload(); owners.clear(); views.clear(); });
}
function installReferenceEditor(plugin) {
  if (!editorLivePreviewField || !editorInfoField) return;
  const { StateField } = require('@codemirror/state');
  const { Decoration, EditorView, WidgetType } = require('@codemirror/view');
  const { syntaxTree } = require('@codemirror/language');
  class ReferenceWidget extends WidgetType {
    constructor(token, sourcePath, heading = false) { super(); this.token = token; this.sourcePath = sourcePath; this.heading = heading; }
    eq(other) { return this.token.target === other.token.target && this.token.embed === other.token.embed && this.token.filterName === other.token.filterName && this.sourcePath === other.sourcePath && this.heading === other.heading; }
    toDOM(view) {
      const doc = view.dom.ownerDocument, target = referenceTarget(this.token.target), host = doc.createElement(this.heading ? 'span' : this.token.embed || !target.profileName && target.note !== '.aqui' ? 'div' : 'span'); host.className = this.token.embed ? 'pn-remote-embed' + (this.heading ? ' pn-heading-search' : '') : 'pn-search-reference';
      host.setAttribute('contenteditable', 'false');
      const child = this.token.embed ? new RemoteSearch(host, plugin, this.token.target, this.sourcePath, () => view.requestMeasure(), this.token.filterName) : new MarkdownRenderChild(host);
      if (!this.token.embed) host.appendChild(referenceLink(plugin, doc, this.token.target, this.sourcePath, child, () => view.requestMeasure()));
      plugin.addChild(child); children.set(host, child); return host;
    }
    ignoreEvent() { return true; }
    destroy(host) { const child = children.get(host); if (child) { plugin.removeChild(child); children.delete(host); } }
  }
  const children = new WeakMap();
  const cache = new WeakMap();
  const build = state => {
    if (!state.field(editorLivePreviewField, false)) return Decoration.none;
    let tokens = cache.get(state.doc); if (!tokens) { tokens = referenceTokens(state.doc.toString()); cache.set(state.doc, tokens); }
    const sourcePath = state.field(editorInfoField, false)?.file?.path || '';
    const ranges = [], tree = syntaxTree(state);
    for (const token of tokens) {
      const from = token.from, to = token.to;
      const heading = token.embed && embeddedSearchHeading(state.doc.lineAt(from).text);
      if (state.selection.ranges.some(range => range.empty ? range.head >= from && range.head <= to : range.from < to && range.to > from)) continue;
      let skipped = false;
      for (let node = tree.resolveInner(token.from, 1); node; node = node.parent) if (/code|math|link|url|comment|frontmatter/i.test(node.name)) { skipped = true; break; }
      if (!skipped) ranges.push(Decoration.replace({ widget: new ReferenceWidget(token, sourcePath, heading), block: !heading && (token.embed || !referenceTarget(token.target).profileName && referenceTarget(token.target).note !== '.aqui') }).range(from, to));
    }
    return Decoration.set(ranges, true);
  };
  const field = StateField.define({ create: build, update: (value, transaction) => transaction.docChanged || transaction.selection || transaction.reconfigured || syntaxTree(transaction.startState) !== syntaxTree(transaction.state) ? build(transaction.state) : value, provide: field => EditorView.decorations.from(field) });
  plugin.registerEditorExtension(field);
}
function installUriLinks(plugin) {
  const { Prec } = require('@codemirror/state');
  const { Decoration, MatchDecorator, ViewPlugin } = require('@codemirror/view');
  const web = Decoration.mark({ class: 'prisma-uri-link', inclusive: true });
  const own = Decoration.mark({ class: 'prisma-uri-link prisma-own-link', inclusive: true });
  const other = Decoration.mark({ class: 'prisma-uri-link prisma-action-link', inclusive: true });
  const matcher = new MatchDecorator({ regexp: /\]\(\s*<?([a-z][a-z0-9+.-]*):(?:\([^()]*\)|[^()])*\)/gi, decoration: match => /^https?$/i.test(match[1]) ? web : match[1].toLowerCase() === 'obsidian' ? own : other });
  plugin.registerEditorExtension(Prec.lowest(ViewPlugin.fromClass(class {
    constructor(view) { this.decorations = matcher.createDeco(view); }
    update(update) { this.decorations = matcher.updateDeco(update, this.decorations); }
  }, { decorations: value => value.decorations })));
}
function installInternalLinks(plugin) {
  if (!editorLivePreviewField) return;
  const { RangeSet } = require('@codemirror/state');
  const { Decoration, ViewPlugin, WidgetType } = require('@codemirror/view');
  const { syntaxTree } = require('@codemirror/language');
  class IndicatorWidget extends WidgetType {
    constructor(broken) { super(); this.broken = broken; }
    eq(other) { return this.broken === other.broken; }
    toDOM(view) {
      const indicator = view.dom.ownerDocument.createElement('span');
      indicator.className = 'prisma-link-indicator' + (this.broken ? ' is-unresolved' : '');
      indicator.setAttribute('aria-hidden', 'true');
      return indicator;
    }
  }
  const found = Decoration.widget({ widget: new IndicatorWidget(false) }), missing = Decoration.widget({ widget: new IndicatorWidget(true) });
  const { metadataCache, vault } = plugin.app, views = new Set();
  const resolved = (link, sourcePath) => {
    const path = link.replace(/\u00a0/g, ' ').split('#')[0].trim();
    return !!metadataCache.getFirstLinkpathDest(path || sourcePath, sourcePath);
  };
  const address = target => {
    const link = /^<([^>]*)>|^\S+/.exec(target), path = link?.[1] ?? link?.[0] ?? '';
    try { return decodeURIComponent(path); } catch (_) { return path; }
  };
  const tail = Decoration.mark({ class: 'prisma-link-tail', inclusive: true });
  const shown = state => !!plugin.controls?.plugin.indicators && !!state.field(editorLivePreviewField, false);
  const build = view => {
    const { state } = view;
    if (!shown(state)) return Decoration.none;
    const ends = new Map(), tree = syntaxTree(state), sourcePath = state.field(editorInfoField, false)?.file?.path || '';
    for (const { from, to } of view.visibleRanges) {
      let embedded = false, image = false, target = null, close = 0, open = 0;
      tree.iterate({ from: state.doc.lineAt(from).from, to: state.doc.lineAt(to).to, enter: node => {
        const { name } = node;
        if (/comment|math|codeblock|inline-code|frontmatter|footref|barelink|footnote/.test(name)) return;
        if (/formatting-link-start/.test(name)) { embedded = /formatting-embed/.test(name); open = node.to; }
        else if (/formatting-link-end/.test(name)) { if (!embedded) ends.set(node.to, [node.from, resolved(state.sliceDoc(open, node.from).split(/\\?\|/)[0], sourcePath)]); }
        else if (/formatting-link-string/.test(name)) {
          if (state.sliceDoc(node.from, node.to) === '(') { target = null; return; }
          if (target && !image && !/^<?(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) ends.set(node.to, [close, resolved(address(target), sourcePath)]);
          target = null;
        } else if (/formatting-link(?:_|$)|formatting-image/.test(name)) { image = /image/.test(name); close = node.from; }
        else if (/string_url/.test(name)) target = (target || '') + state.sliceDoc(node.from, node.to).trim();
      } });
    }
    return Decoration.set([...ends].flatMap(([end, [start, exists]]) => [tail.range(start, end), (exists ? found : missing).range(end)]), true);
  };
  plugin.registerEditorExtension(ViewPlugin.fromClass(class {
    constructor(view) { this.view = view; this.shown = shown(view.state); this.decorations = build(view); views.add(this); }
    destroy() { views.delete(this); }
    refresh() {
      const decorations = build(this.view);
      if (RangeSet.eq([this.decorations], [decorations])) return;
      this.decorations = decorations;
      this.view.dispatch({});
    }
    update(update) {
      const active = shown(update.state);
      if (!update.docChanged && !update.viewportChanged && this.shown === active && syntaxTree(update.startState) === syntaxTree(update.state)) return;
      this.shown = active;
      this.decorations = build(update.view);
    }
  }, { decorations: value => value.decorations }));
  let timer = 0;
  const mark = (root, sourcePath, foreign) => {
    for (const link of root.querySelectorAll('.internal-link[data-href]:not(.pn-button, .pn-search-link)')) {
      const target = address('<' + link.getAttribute('data-href') + '>');
      if (foreign && /^[.#]/.test(target) && link.closest(foreign)) continue;
      link.classList.toggle('is-unresolved', !resolved(target, sourcePath));
    }
  };
  plugin.registerMarkdownPostProcessor((element, context) => mark(element, context.sourcePath || ''));
  const update = () => {
    for (const view of [...views]) view.refresh();
    plugin.app.workspace.iterateAllLeaves(({ view }) => { if (view?.containerEl) mark(view.containerEl, view.file?.path || '', '.markdown-embed, .bases-view'); });
  };
  const refresh = () => { window.clearTimeout(timer); timer = window.setTimeout(update, 50); };
  plugin.registerEvent(metadataCache.on('resolved', refresh));
  for (const event of ['create', 'delete', 'rename']) plugin.registerEvent(vault.on(event, refresh));
  plugin.register(() => window.clearTimeout(timer));
}
const OriginalSearchPlugin = module.exports;
module.exports = class extends OriginalSearchPlugin {
  onload() {
    super.onload();
    this.remoteSearches = new Set();
    this.registerMarkdownPostProcessor((element, context) => renderSearchReferences(this, element, context));
    this.registerHoverLinkSource?.('pesquisa-nativa', { display: 'Pesquisa nativa', defaultMod: true });
    installReferenceSuggestions(this);
    installReferenceEditor(this);
    installUriLinks(this);
    installInternalLinks(this);
  }
  onunload() {
    for (const remote of [...(this.remoteSearches || [])]) remote.unload();
    super.onunload();
  }
};

function welcomeSearchLabel(text) {
  const [token] = referenceTokens(text);
  if (!token?.embed || token.from !== 0 || token.to !== text.length) return null;
  return referenceTarget(token.target).displayName || '';
}
function welcomePhrase(text, inset = 0) {
  const tokens = referenceTokens(text);
  const expanded = tokens.find(token => token.embed && referenceTarget(token.target).profileName === null);
  if (expanded) {
    if ((text.slice(0, expanded.from) + text.slice(expanded.to)).trim()) throw Error('A pesquisa expandida deve ocupar sozinha o campo texto, sem texto adicional ou outras incorporações.');
    return inset > 1 ? '((' + expanded.target + '))' : text.slice(expanded.from, expanded.to);
  }
  for (const token of tokens.slice().reverse()) if (token.embed) text = text.slice(0, token.from) + text.slice(token.from + 1);
  return text;
}
async function navigateSibling(app, index, origin = null, sourcePath = '') {
  try {
    const scope = origin?.closest?.('[data-prisma-source-path]');
    const context = scope?.getAttribute('data-prisma-source-path') || sourcePath;
    const file = context ? resultFile(app, context) : app.workspace.getActiveFile?.();
    const next = folderNeighbours(file)[index]; if (!next) return;
    const popup = origin?.matches?.('.hover-popover') ? origin : origin?.closest?.('.hover-popover');
    const search = app.plugins?.getPlugin?.('prisma')?.search;
    if (popup) { if (search?.floatingNavigation) await search.floatingNavigation.open(popup, next.path, file.path); }
    else if (origin && search?.navigation) await search.navigation.openWelcome(next, origin, true);
    else if (search?.navigation) await search.navigation.openNeighbour(next);
    else await app.workspace.openLinkText(next.path, file.path, false);
  } catch (_) {}
}
function compareFolderItems(a, b) {
  return a.name.localeCompare(b.name, 'pt-BR', { numeric: true, sensitivity: 'base' }) || a.path.localeCompare(b.path);
}
function folderNotes(folder) {
  return (folder?.children || []).filter(item => item.extension === 'md').sort(compareFolderItems);
}
function folderNeighbours(file) {
  const files = folderNotes(file?.parent);
  const index = files.findIndex(item => item.path === file?.path);
  if (index < 0) return [null, null];
  const neighbours = [files[index - 1] || null, files[index + 1] || null];
  if (neighbours[0] && neighbours[1]) return neighbours;
  const container = file.parent.parent;
  if (!container?.parent) return neighbours;
  const folders = container.children.filter(item => item.children).sort(compareFolderItems);
  const position = folders.findIndex(item => item.path === file.parent.path);
  if (position < 0) return neighbours;
  for (let step = position - 1; !neighbours[0] && step >= 0; step--) neighbours[0] = folderNotes(folders[step]).pop() || null;
  for (let step = position + 1; !neighbours[1] && step < folders.length; step++) neighbours[1] = folderNotes(folders[step])[0] || null;
  return neighbours;
}
module.exports.nativeTools = { buttonIcon: name => BUTTON_OPTION.test(name) ? SEARCH_OPTIONS.find(option => option.name === name).icon : null, navigationTarget, sectionCopyMode, openAction, accessLabel, validateAccess, opensPrismaNote, pageAction, configuredSearchLinks, navigateSibling, fitWelcomeLabels, fitsSearchText, welcomePhrase, welcomeSearchLabel, welcomePositionLine, welcomePositionPoint, welcomePositionApplied, noteScroller, dailyNoteDate, folderNeighbours, confirmIcon, searchOnlyHeading, copySourceMetadata, icons: Object.fromEntries(SEARCH_OPTIONS.filter(option => option.icon).map(option => [option.name, [option.icon]])), editorManagedText, sectionCopyButton, installEditorCopiers, installLock, displayedHeading, parseNote, firstFocusTarget, nativeCopyEditors };

return module.exports;
})();
const ClockPlugin = (() => {
const module = { exports: {} }; const exports = module.exports;
"use strict";

const { Plugin, MarkdownView, MarkdownRenderChild, Notice, getIcon } = require("obsidian");
const CLOCK_ICON = getIcon("clock-fading") ? "clock-fading" : "alarm-clock";
const LANGUAGE = "relogio-transparente";
const WEEKDAYS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const pad = value => String(value).padStart(2, "0");

const profileValue = ProfileSettings.value;
function rawOptions(source) { return ProfileSettings.fields(source, ["perfil", "linhas", "ajuste", "formato", "fuso"]); }
function parseOptions(source, configPath = "") {
  const raw = rawOptions(source);
  const unknown = Object.keys(raw).find(key => !["fuso", "formato", "ajuste", "perfil", "linhas"].includes(key));
  if (unknown) throw new Error(`Configuração inválida: ${unknown}. Use apenas perfil, linhas, ajuste, formato e fuso.`);
  const linhas = (raw.linhas ?? "verdadeiro").toLocaleLowerCase("pt-BR");
  if (linhas !== "verdadeiro" && linhas !== "falso") throw new Error("Use verdadeiro ou falso.");
  const formato = raw.formato || "24h";
  if (formato !== "24h" && formato !== "12h") throw new Error("Use formato: 24h ou formato: 12h.");
  let offsetMinutes;
  if (raw.fuso !== undefined) {
    const match = typeof raw.fuso === "string" && /^UTC([+-])(\d{2}):(\d{2})$/.exec(raw.fuso.trim());
    if (!match) throw new Error("Use um fuso como UTC-03:00 ou UTC+04:00.");
    const hours = Number(match[2]);
    const minutes = Number(match[3]);
    if (hours > 14 || minutes > 59 || (hours === 14 && minutes !== 0)) throw new Error("Fuso fora do intervalo UTC-14:00 a UTC+14:00.");
    offsetMinutes = (hours * 60 + minutes) * (match[1] === "-" ? -1 : 1);
  }
  let adjustmentMs = 0;
  if (raw.ajuste !== undefined) {
    const match = typeof raw.ajuste === "string" && /^([+-]?\d+)\s*ms$/i.exec(raw.ajuste.trim());
    adjustmentMs = /^[+-]?\d+$/.test(raw.ajuste) ? Number(raw.ajuste) : match ? Number(match[1]) : NaN;
    if (!Number.isSafeInteger(adjustmentMs) || !Number.isFinite(new Date(Date.now() + adjustmentMs).getTime())) {
      throw new Error("Use milissegundos, como ajuste: +1000ms, ajuste: -1000ms e ajuste: 0ms.");
    }
  }
  const profile = profileValue(raw.perfil);
  return { source, configPath, linhas: linhas === "verdadeiro", formato, offsetMinutes, adjustmentMs, profile };
}


function clockParts(now, options = {}) {
  const fixed = options.offsetMinutes !== undefined;
  const date = fixed ? new Date(now.getTime() + options.offsetMinutes * 60000) : now;
  const hours = fixed ? date.getUTCHours() : date.getHours();
  const minutes = fixed ? date.getUTCMinutes() : date.getMinutes();
  const seconds = fixed ? date.getUTCSeconds() : date.getSeconds();
  const weekday = fixed ? date.getUTCDay() : date.getDay();
  const day = fixed ? date.getUTCDate() : date.getDate();
  const month = fixed ? date.getUTCMonth() : date.getMonth();
  const use24Hour = options.formato !== "12h";
  return {
    time: `${pad(use24Hour ? hours : (hours % 12 || 12))}:${pad(minutes)}:${pad(seconds)}`,
    date: `${WEEKDAYS[weekday].toLowerCase()}, ${day} de ${MONTHS[month].toLowerCase()}`,
    period: use24Hour ? "" : (hours < 12 ? "AM" : "PM")
  };
}

function append(parent, tag, className, text) {
  const element = parent.ownerDocument.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  parent.appendChild(element);
  return element;
}

class ClockRenderer extends MarkdownRenderChild {
  constructor(containerEl, plugin, options = {}, sourcePath = "") {
    super(containerEl);
    this.plugin = plugin;
    this.options = options;
    this.effectiveOptions = options;
    this.sourcePath = sourcePath;
  }
  onload() {
    this.root = append(this.containerEl, "div", "relogio-transparente");
    append(this.root, "hr", "Clock_Divider").setAttribute("aria-hidden", "true");
    const face = append(this.root, "div", "Clock_Face");
    const row = append(face, "div", "Clock__time-container");
    this.timeEl = append(row, "time", "Clock__time");
    this.timeEl.setAttribute("role", "timer");
    this.timeEl.setAttribute("aria-live", "off");
    this.periodEl = append(row, "div", "Clock__am-pm");
    this.dateEl = append(face, "div", "Clock_Date");
    append(this.root, "hr", "Clock_Divider").setAttribute("aria-hidden", "true");
    this.plugin.attachClock(this);
  }
  update(now) {
    const noLines = this.effectiveOptions.linhas === false;
    if (this.root.classList.contains("relogio-sem-linhas") !== noLines) this.root.classList.toggle("relogio-sem-linhas", noLines);
    const parts = clockParts(now, this.effectiveOptions);
    for (const [element, text] of [[this.timeEl, parts.time], [this.periodEl, parts.period], [this.dateEl, parts.date]]) {
      if (element.textContent !== text) element.textContent = text;
    }
    this.timeEl.dateTime = now.toISOString();
    this.periodEl.hidden = !parts.period;
  }
  onunload() {
    this.plugin.detachClock(this);
    if (this.root) this.root.remove();
  }
}

class RelogioTransparente extends Plugin {
  async onload() {
    this.clocks = new Set();
    this.documents = new Map();
    this.timer = null;
    this.running = true;
    this.profileFiles = new Map();
    this.registerEvent(this.app.vault.on("modify", file => {
      this.profileFiles.delete(file.path);
      this.refreshProfiles();
    }));
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      for (const clock of this.clocks) if (clock.sourcePath === oldPath) clock.sourcePath = file.path;
      this.profileFiles.clear();
      this.refreshProfiles();
    }));
    for (const event of ["create", "delete"]) this.registerEvent(this.app.vault.on(event, () => {
      this.profileFiles.clear();
      this.refreshProfiles();
    }));
    this.registerEvent(this.app.metadataCache.on("resolved", () => this.refreshProfiles()));
    const renderClock = (source, el, ctx) => {
      try { ctx.addChild(new ClockRenderer(el, this, parseOptions(source, ctx.sourcePath), ctx.sourcePath)); }
      catch (error) { el.createEl("p", { text: `${this.manifest.name}: ${error.message}` }); }
    };
    this.registerMarkdownCodeBlockProcessor(LANGUAGE, renderClock);
    this.addCommand({
      id: "inserir-relogio", name: "Inserir o relógio transparente", icon: CLOCK_ICON,
      editorCallback: editor => this.insertClock(editor)
    });
    this.insertRibbon = this.addRibbonIcon(CLOCK_ICON, "Inserir o relógio transparente", () => {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view || view.getMode() !== "source") {
        new Notice("Abra uma nota em modo de edição para inserir o relógio transparente.");
        return;
      }
      this.insertClock(view.editor);
      view.editor.focus();
    });
  }

  insertClock(editor) {
    const pos = editor.getCursor("from");
    const prefix = pos.ch > 0 ? "\n" : "";
    editor.replaceSelection(`${prefix}\`\`\`${LANGUAGE}\nperfil: nenhum\najuste: 0ms\nformato: 24h\nfuso: UTC-03:00\nlinhas: verdadeiro\n\`\`\`\n`);
  }

  async resolveProfile(options, sourcePath, visited = new Set()) { return ProfileSettings.resolve(this, options, sourcePath, LANGUAGE, parseOptions, rawOptions, visited); }
  async refreshClockProfile(clock) {
    const request = Symbol();
    clock.profileRequest = request;
    const resolved = await this.resolveProfile(clock.options, clock.sourcePath);
    if (!this.running || !this.clocks.has(clock) || clock.profileRequest !== request) return;
    clock.effectiveOptions = resolved || clock.options;
    clock.update(this.clockNow(clock));
    this.scheduleTick();
  }
  refreshProfiles() {
    for (const clock of this.clocks) if (clock.options.profile?.target) this.refreshClockProfile(clock);
  }

  attachClock(clock) {
    this.clocks.add(clock);
    const doc = clock.containerEl.ownerDocument;
    let entry = this.documents.get(doc);
    if (!entry) {
      const refresh = () => { if (this.running) { this.refreshAll(); this.scheduleTick(); } };
      doc.addEventListener("visibilitychange", refresh);
      if (doc.defaultView) {
        doc.defaultView.addEventListener("focus", refresh);
        doc.defaultView.addEventListener("pageshow", refresh);
      }
      entry = { count: 0, cleanup: () => {
        doc.removeEventListener("visibilitychange", refresh);
        if (doc.defaultView) {
          doc.defaultView.removeEventListener("focus", refresh);
          doc.defaultView.removeEventListener("pageshow", refresh);
        }
      } };
      this.documents.set(doc, entry);
    }
    entry.count++;
    clock.update(this.clockNow(clock));
    this.refreshClockProfile(clock);
    this.scheduleTick();
  }
  detachClock(clock) {
    if (!this.clocks.delete(clock)) return;
    const doc = clock.containerEl.ownerDocument;
    const entry = this.documents.get(doc);
    if (entry && --entry.count === 0) { entry.cleanup(); this.documents.delete(doc); }
    if (!this.clocks.size) { clearTimeout(this.timer); this.timer = null; }
  }
  refreshAll() {
    for (const clock of this.clocks) clock.update(this.clockNow(clock));
  }
  clockNow(clock) {
    return new Date(Date.now() + ((clock.effectiveOptions || clock.options).adjustmentMs || 0));
  }
  scheduleTick() {
    clearTimeout(this.timer);
    this.timer = null;
    if (!this.running || !this.clocks.size) return;
    const waitMs = Math.min(...Array.from(this.clocks, clock => 1000 - (this.clockNow(clock).getTime() % 1000))) + 5;
    this.timer = setTimeout(() => { this.refreshAll(); this.scheduleTick(); }, waitMs);
  }
  onunload() {
    this.running = false;
    clearTimeout(this.timer);
    this.timer = null;
    if (this.profileFiles) this.profileFiles.clear();
    if (this.clocks) for (const clock of [...this.clocks]) clock.unload();
    if (this.documents) {
      for (const entry of this.documents.values()) entry.cleanup();
      this.documents.clear();
    }
  }
}

Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RelogioTransparente;

return module.exports.default;
})();
const WelcomePlugin = (() => {
const module = { exports: {} }; const exports = module.exports;
const { Plugin, MarkdownView, MarkdownRenderChild, MarkdownRenderer, Component, Notice, getIcon } = require('obsidian');

const LANGUAGE = 'boas-vindas';
const INSERT = '```boas-vindas\nperfil: nenhum\nicone: sol\ntexto: **Boas-vindas**\ntrecho: nenhum\nrecuo: 0\nescala: 175%-150%\ncalendario: hoje\nsetas: hierarquia\npng-direito: nenhum\npng-esquerdo: nenhum\n```\n';
const NATIVE_ICONS = {
  leitura: ['book-open'], edicao: ['pencil'], nota: ['file-text'], cofre: ['vault'], relogio: ['clock'],
  ...SearchPlugin.nativeTools.icons,
  url: ['globe'], limpar: ['x'],
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(level => ['h' + level, ['heading-' + level]]))
};
const DRAWINGS = {
  cafe: [['path', { d: 'M4 9h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z' }], ['path', { d: 'M16 10h1a3 3 0 0 1 0 6h-1M7 3v3M11 2v4M15 3v3M3 22h15' }]],
  cha: [['path', { d: 'M4 9h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4ZM17 10h1a3 3 0 0 1 0 6h-1M3 22h16M10 9v4l-2 1v3h4v-3l-2-1M7 3c-2 2 2 2 0 4M13 2c-2 2 2 2 0 4' }]],
  sol: [['circle', { cx: 12, cy: 12, r: 4 }], ['path', { d: 'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5' }]],
  lua: [['path', { d: 'M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z' }]]
};

const CALENDAR_FIELD = 'calendario';
const CALENDAR_TODAY = 'hoje';
const CALENDAR_CHECK = 60000;
const ARROW_FOLDERS = 'hierarquia';
const ARROW_NONE = 'nenhum';
const ARROW_MISSING = 'Propriedade não encontrada. Selecione hierarquia, nenhum ou uma propriedade de data ou de data e hora.';
const ORDER_NAMES = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });
function orderDate(properties, name) {
  const find = name => Object.keys(properties || {}).find(key => key.normalize('NFC').toLowerCase() === name);
  const key = find(name);
  const match = key && /^(\d{4})-(\d{2})-(\d{2})(?:$|[T ](\d{2}):(\d{2})(?::(\d{2}))?)/.exec(String(properties[key] ?? '').trim());
  if (!match) return null;
  const [year, month, day, hour, minute, second] = match.slice(1).map(part => Number(part || 0));
  const date = new Date(year, month - 1, day, hour, minute, second);
  return date.getMonth() === month - 1 && date.getDate() === day ? date.getTime() : null;
}
class ArrowTrails {
  constructor(app) { this.app = app; this.trails = new Map(); }
  host(root) { return this.app.workspace.getLeavesOfType('markdown').find(leaf => leaf.view.containerEl.contains(root)) || root.closest('.hover-popover') || root; }
  cached(file) { return this.scope(file).every(item => this.app.metadataCache.getFileCache(item)); }
  scope(file) { return (file.parent?.children || []).filter(item => item.extension === 'md'); }
  entry(file, order) { return { file, date: orderDate(this.app.metadataCache.getFileCache(file)?.frontmatter, order) }; }
  photograph(file, order) {
    return this.scope(file).map(item => this.entry(item, order)).filter(entry => entry.date !== null).sort((a, b) => a.date - b.date || ORDER_NAMES.compare(a.file.name, b.file.name) || a.file.path.localeCompare(b.file.path));
  }
  neighbours(root, file, order) {
    if (!file || !this.app.metadataCache.getFileCache(file)) return [null, null];
    if (this.entry(file, order).date === null) return null;
    const matches = trail => (trail?.path === file.path || trail?.leaving === file.path) && trail.order === order;
    const host = root.isConnected ? this.host(root) : [...this.trails].find(([, trail]) => matches(trail))?.[0];
    if (!host) return [null, null];
    const current = this.trails.get(host);
    let trail = matches(current) ? current : null;
    if (!trail) {
      trail = { path: file.path, order, entries: this.photograph(file, order), provisional: !this.cached(file) };
      this.trails.set(host, trail);
    }
    const index = trail.entries.findIndex(entry => entry.file === file);
    const find = step => {
      for (let position = index + step; index >= 0 && trail.entries[position]; position += step) {
        const item = trail.entries[position].file;
        if (this.app.vault.getAbstractFileByPath(item.path) === item && item.parent === file.parent) return item;
      }
      return null;
    };
    return [find(-1), find(1)];
  }
  follow(root, file) { const trail = this.trails.get(this.host(root)); if (trail) { trail.leaving = trail.path; trail.path = file.path; } }
  indexed() {
    for (const [host, trail] of this.trails) {
      const file = trail.provisional && this.app.vault.getAbstractFileByPath(trail.path);
      if (file && this.cached(file)) this.trails.delete(host);
    }
  }
  add(file) {
    if (file.extension !== 'md') return;
    for (const trail of this.trails.values()) {
      const current = this.app.vault.getAbstractFileByPath(trail.path);
      if (current?.parent !== file.parent || trail.entries.some(entry => entry.file === file)) continue;
      const entry = this.entry(file, trail.order), position = trail.entries.findIndex(item => item.date > entry.date);
      if (entry.date === null) continue;
      trail.entries.splice(position < 0 ? trail.entries.length : position, 0, entry);
    }
  }
  rename(file, oldPath) { for (const trail of this.trails.values()) if (trail.path === oldPath) trail.path = file.path; this.add(file); }
  prune() {
    for (const [host, trail] of this.trails) {
      const path = host.view ? host.view.file?.path : trail.path;
      if (host.view ? path !== trail.path && path !== trail.leaving || !host.view.containerEl.isConnected : !host.isConnected) this.trails.delete(host);
      else if (path === trail.path) trail.leaving = null;
    }
  }
}
const WELCOME_FIELDS = ['perfil', 'texto', 'icone', 'png-esquerdo', 'png-direito', 'recuo', 'setas', CALENDAR_FIELD, 'escala', 'trecho'];
function fields(source) { return ProfileSettings.fields(source, WELCOME_FIELDS); }
const profileValue = ProfileSettings.value;
const DATE_WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const DATE_MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function noteDate(properties, name = 'criado') {
  const find = name => Object.keys(properties || {}).find(key => key.normalize('NFC').toLowerCase() === name);
  const key = find(name);
  const match = key && /^(\d{4})-(\d{2})-(\d{2})(?=$|[T ])/.exec(String(properties[key] ?? '').trim());
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return [match[3] + '/' + DATE_MONTHS[month - 1], ' · ', DATE_WEEKDAYS[date.getUTCDay()]];
}
function options(source, configPath = '') {
  const raw = fields(source);
  const icon = (raw.icone || 'sol').toLowerCase();
  if (icon !== 'nenhum' && !Object.hasOwn(NATIVE_ICONS, icon) && !Object.hasOwn(DRAWINGS, icon) && !getIcon(icon)) throw Error('Ícone inválido. Insira um ícone da pesquisa nativa, um ícone embutido do Obsidian ou uma das seguintes opções: sol, lua, leitura, edicao, cafe, cha, nota, URL, cofre, relogio, limpar ou nenhum.');
  const insets = /^([0-3])(?:-([0-3]))?$/.exec(raw.recuo ?? '0');
  if (!insets) throw Error('Use recuo de 0 a 3 ou um par como recuo: 0-1.');
  const inset = Number(insets[1]), tightInset = Number(insets[2] ?? insets[1]);
  if (tightInset < inset) throw Error('O segundo recuo deve ser igual ou maior que o primeiro.');
  const arrows = (raw.setas ?? ARROW_FOLDERS).normalize('NFC').toLowerCase();
  if (!arrows || arrows === 'verdadeiro' || arrows === 'falso') throw Error(ARROW_MISSING);
  const calendar = (raw[CALENDAR_FIELD] ?? 'nenhum').normalize('NFC').toLowerCase();
  const phrase = raw.texto && raw.texto.toLocaleLowerCase('pt-BR') !== 'nenhum' ? raw.texto : '';
  const welcomeText = SearchPlugin.nativeTools.welcomePhrase(phrase);
  const plainText = text => text.replace(/\[([^\]]+)\]\([^)]*\)|\[\[([^\]]+)\]\]/g, (_, label, wiki) => label ?? wiki.split('|').at(-1)).replace(/([*_~`]+)(.*?)\1/g, '$2');
  const searchLabel = SearchPlugin.nativeTools.welcomeSearchLabel(phrase);
  const alternative = ProfileSettings.alternativeText(raw.trecho);
  const alternativeLabel = alternative && SearchPlugin.nativeTools.welcomeSearchLabel(alternative);
  const shortSearch = searchLabel === null ? '' : ProfileSettings.shortText(searchLabel || 'Pesquisa', alternativeLabel ?? alternative);
  const shortPhrase = searchLabel === null && ProfileSettings.shortText(plainText(welcomeText), plainText(alternative)) ? alternative : '';
  if (shortPhrase) SearchPlugin.nativeTools.welcomePhrase(shortPhrase);
  const scaleText = raw.escala ?? '175%-150%';
  const scales = /^(100|125|150|175|200)%(?:-(100|125|150|175|200)%)?$/.exec(scaleText);
  if (!scales) throw Error('Use escala com valores de 100%, 125%, 150%, 175% ou 200%, como 200%-150%.');
  const scale = Number(scales[1]);
  const tightScale = Number(scales[2] ?? scales[1]);
  if (tightScale > scale) throw Error('A segunda escala deve ser igual ou menor que a primeira.');
  return { source, configPath, profile: profileValue(raw.perfil), phrase, shortPhrase, shortSearch, scale, tightScale, left: raw['png-esquerdo'] || '', right: raw['png-direito'] || '', icon, arrows: arrows !== ARROW_NONE, arrowOrder: arrows === ARROW_FOLDERS || arrows === ARROW_NONE ? '' : arrows, date: calendar === 'nenhum' ? '' : calendar, inset, tightInset };
}

function imageTarget(value) {
  let target = value.trim();
  if (target.toLowerCase() === 'nenhum') return '';
  const wiki = /^!?\[\[([^\]\r\n]+)\]\]$/.exec(target);
  const markdown = /^!?\[[^\]]*\]\((.+)\)$/.exec(target);
  if (wiki) target = wiki[1].split('|')[0].trim();
  else if (markdown) {
    target = markdown[1].replace(/^<(.+)>$/, '$1');
    try { target = decodeURIComponent(target); } catch (_) {}
  }
  if (/^[a-z][a-z\d+.-]*:|^\/\//i.test(target)) return '';
  return target.replace(/\\/g, '/').split('#')[0];
}
function cleanPath(value) {
  const parts = [];
  for (const part of value.split('/')) {
    if (part === '..') { if (!parts.length) return ''; parts.pop(); }
    else if (part && part !== '.') parts.push(part);
  }
  return parts.join('/');
}
function imageFile(app, value, sourcePath) {
  const target = imageTarget(value);
  if (!target) return null;
  const png = file => file?.extension?.toLowerCase() === 'png';
  const resolved = app.metadataCache.getFirstLinkpathDest(target, sourcePath);
  if (png(resolved)) return resolved;
  const folder = sourcePath.slice(0, Math.max(0, sourcePath.lastIndexOf('/') + 1));
  const candidates = [cleanPath(folder + target), cleanPath(target)].filter(Boolean);
  for (const path of candidates) {
    for (const candidate of [path, path + '.png']) {
      const file = app.vault.getAbstractFileByPath(candidate);
      if (png(file)) return file;
    }
  }
  const matches = app.vault.getFiles().filter(file => png(file) && (file.name === target || file.basename === target));
  return matches.length === 1 ? matches[0] : null;
}
function iconElement(doc, name) {
  if (name === 'nenhum') return null;
  let icon;
  if (Object.hasOwn(NATIVE_ICONS, name)) {
    const candidates = [SearchPlugin.nativeTools.buttonIcon(name), ...NATIVE_ICONS[name]].filter(Boolean);
    for (const candidate of candidates) { icon = getIcon(candidate); if (icon) break; }
  } else if (!Object.hasOwn(DRAWINGS, name)) icon = getIcon(name);
  else {
    const ns = 'http://www.w3.org/2000/svg';
    icon = doc.createElementNS(ns, 'svg');
    for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) icon.setAttribute(key, value);
    for (const [tag, attrs] of DRAWINGS[name]) {
      const shape = doc.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attrs)) shape.setAttribute(key, String(value));
      icon.appendChild(shape);
    }
  }
  if (!icon) return null;
  if (icon.ownerDocument !== doc) icon = doc.importNode(icon, true);
  icon.setAttribute('aria-hidden', 'true'); icon.setAttribute('focusable', 'false');
  icon.removeAttribute('aria-label'); icon.removeAttribute('title');
  for (const element of icon.querySelectorAll('[title], [aria-label], title')) {
    if (element.tagName.toLowerCase() === 'title') element.remove();
    else { element.removeAttribute('title'); element.removeAttribute('aria-label'); }
  }
  return icon;
}
function phraseMarkdown(phrase) {
  const entity = char => char === '<' ? '&lt;' : '&gt;';
  const literal = text => text.replace(/\\[\s\S]|[`=$#%^|[\]<>]/g, token => /[<>]$/.test(token) ? entity(token.at(-1)) : token.length > 1 ? token : '\\' + token);
  if (/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(phrase)) return phrase.replace(/[-*_]/g, '\\$&');
  return phrase.replace(/!?(\[\[[^[\]\r\n]+\]\])|!?\[((?:\\.|[^[\]\\])*)\](\((?:[^()\s\\]|\\.|\([^()\s]*\)|\s+"[^"]*")+\))|\bhttps?:\/\/[^\s<>]+|\\[\s\S]|[`=$#%^|[\]<>]/g, (token, wiki, label, target) => {
    if (wiki) return wiki.replace(/[<>]/g, entity);
    if (target) return '[' + literal(label) + ']' + target.replace(/[<>]/g, entity);
    return /^http/.test(token) ? token : literal(token);
  }).replace(/^\s*~{3,}/, token => token.replace(/~/g, '\\~')).replace(/^(\s*)([-+*])(?=\s|$)/, '$1\\$2').replace(/^(\s*\d+)([.)])(?=\s|$)/, '$1\\$2');
}
function silencePhraseHints(root) {
  for (const element of [root, ...root.querySelectorAll('[title], [aria-label]')]) {
    const label = element.getAttribute('aria-label');
    if (label && !element.getAttribute('aria-labelledby')) {
      const text = element.ownerDocument.createElement('span');
      text.className = 'bv-sr-only'; text.textContent = label;
      text.id = 'bv-link-' + (++phraseLabelId);
      element.appendChild(text); element.setAttribute('aria-labelledby', text.id);
    }
    element.removeAttribute('title'); element.removeAttribute('aria-label');
  }
}
let phraseLabelId = 0;
function welcomeLayoutInset(inset, mobile) { return mobile ? inset : Math.max(0, inset - 1); }
function welcomeSearchWidth(width, sideWidth, inset) {
  const gap = 8;
  const leftCenter = sideWidth / 2 + (width / 2 - 33 - sideWidth) * inset / 3;
  return Math.max(0, width - 2 * leftCenter - 40 - 2 * gap);
}
function welcomeWidthPlan(width, sideWidth, inset, mobile, hasMini, arrows) {
  const navigationInset = mobile && hasMini && inset <= 1 ? 1 - inset : inset;
  const layoutInset = welcomeLayoutInset(navigationInset, mobile);
  const edgeDesktop = !mobile && navigationInset === 0;
  const balancedMobile = mobile && layoutInset <= 1;
  const navigationWidth = balancedMobile ? 32 : edgeDesktop ? 40 : sideWidth;
  let available = welcomeSearchWidth(width, layoutInset === 0 && !balancedMobile ? Math.max(44, navigationWidth) : navigationWidth, layoutInset);
  let center = null;
  if (edgeDesktop) available = Math.max(0, width - 96);
  if (balancedMobile && width > 0) {
    const preferred = navigationWidth / 2 + (width / 2 - 33 - navigationWidth) * (layoutInset - 1) / 3;
    const base = Math.max(20, Math.min(preferred, (width - 56 - 180) / 2));
    center = layoutInset === 0 ? Math.max(22, base - 12) : base;
    available = Math.max(0, width - 2 * center - 56);
  }
  if (!arrows) available = Math.min(width, available + (edgeDesktop ? 96 : 56));
  if (mobile && hasMini && navigationInset === 0) available = Math.min(available, Math.max(0, width - 16));
  return { navigationInset, balancedMobile, available, center };
}
function welcomeNavigationTop(root, target) {
  if (!root?.isConnected || !target?.isConnected) return null;
  const bounds = root.getBoundingClientRect(), content = target.getBoundingClientRect();
  if (!(bounds.width > 0 && bounds.height > 0 && content.height > 0 && target.offsetHeight > 0)) return null;
  let top = 0, node = target;
  while (node && node !== root) { top += node.offsetTop; node = node.offsetParent; }
  if (node !== root) {
    const scale = root.offsetHeight > 0 ? bounds.height / root.offsetHeight : 1;
    top = (content.top - bounds.top) / scale;
  }
  return top + target.offsetHeight / 2 - 20;
}
function welcomeNavigationFits(root, target, navigation, obstacles) {
  const bounds = root.getBoundingClientRect();
  const buttons = navigation.map(({ button }) => button.getBoundingClientRect());
  const intersects = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
  if (buttons.some(rect => !(rect.width > 0 && rect.height > 0) || rect.left < bounds.left - 1 || rect.right > bounds.right + 1) || intersects(buttons[0], buttons[1])) return false;
  let content = target.getBoundingClientRect();
  if (!target.matches('.pn-search')) {
    const range = target.ownerDocument.createRange(); range.selectNodeContents(target);
    const text = range.getBoundingClientRect();
    if (text.width > 0 && text.height > 0) content = text;
  }
  const occupied = [content, ...obstacles.filter(node => node && !node.hidden).map(node => node.getBoundingClientRect())].filter(rect => rect.width > 0 && rect.height > 0);
  return !buttons.some(button => occupied.some(rect => intersects(button, rect)));
}
function sideMetrics(ratio) { return { height: 32, width: 32 * ratio }; }
function imageMetrics(ratio) {
  const height = 32 / Math.sqrt(Math.max(1, ratio));
  return { height, width: height * ratio };
}
class Welcome extends MarkdownRenderChild {
  constructor(containerEl, plugin, local, sourcePath) { super(containerEl); this.plugin = plugin; this.local = local; this.sourcePath = sourcePath; this.disposed = false; }
  onload() {
    this.plugin.elements.add(this);
    this.date = this.containerEl.createDiv({ cls: 'bv-date' });
    this.date.hidden = true;
    this.root = this.containerEl.createDiv({ cls: LANGUAGE });
    this.registerDomEvent(this.root, 'click', event => this.plugin.search?.floatingNavigation?.handleLink(event, this.effectiveOptions?.configPath || this.sourcePath), true);
    this.leftSlot = this.root.createDiv({ cls: 'bv-side bv-left' });
    this.left = this.leftSlot.createEl('img', { cls: 'bv-image', attr: { alt: '', 'aria-hidden': 'true', draggable: 'false' } });
    const center = this.root.createDiv({ cls: 'bv-center' });
    this.icon = center.createSpan({ cls: 'bv-icon', attr: { 'aria-hidden': 'true' } });
    this.phrase = this.root.createDiv({ cls: 'bv-phrase' });
    this.rightSlot = this.root.createDiv({ cls: 'bv-side bv-right' });
    this.right = this.rightSlot.createEl('img', { cls: 'bv-image', attr: { alt: '', 'aria-hidden': 'true', draggable: 'false' } });
    this.navigation = ['bv-nav-left', 'bv-nav-right'].map((side, index) => {
      const slot = this.root.createDiv({ cls: 'bv-nav ' + side });
      slot.hidden = true;
      const button = slot.createEl('button', { attr: { type: 'button' } });
      button.createSpan({ cls: 'bv-nav-glyph' });
      setFolderNavigationState(button, index, false);
      const label = button.createSpan({ cls: 'bv-sr-only', text: FOLDER_STEPS[index].label });
      label.id = 'bv-nav-' + (++phraseLabelId); button.setAttribute('aria-labelledby', label.id);
      for (const type of ['pointerover', 'mouseover']) this.registerDomEvent(button, type, event => event.stopPropagation());
      this.registerDomEvent(button, 'click', event => {
        event.preventDefault(); event.stopPropagation();
        const file = this.neighbours?.[index]; if (!file || slot.hidden) return;
        clickFolderStep(button, index);
        if (this.effectiveOptions?.arrowOrder) this.plugin.trails.follow(this.root, file);
        const popup = this.root.closest('.hover-popover');
        const open = popup ? this.plugin.search.floatingNavigation.open(popup, file.path, this.sourcePath, true) : this.plugin.search.navigation.openWelcome(file, this.root);
        Promise.resolve(open).catch(() => {});
      });
      return { slot, button };
    });
    for (const image of [this.left, this.right]) {
      this.registerDomEvent(image, 'load', () => this.refresh());
      this.registerDomEvent(image, 'error', () => { image.hidden = true; this.updateVisibility(); this.updateLayout(); this.scheduleNavigation(); });
    }
    const Observer = this.root.ownerDocument.defaultView?.ResizeObserver;
    if (Observer) {
      const observer = new Observer(entries => {
        const width = entries[0]?.contentRect.width;
        const changed = width !== this.observedWidth; this.observedWidth = width;
        if (width > 0 && changed) {
          this.updateLayout();
          this.refresh();
        }
        this.scheduleNavigation();
      });
      observer.observe(this.root); this.register(() => observer.disconnect());
      const contentObserver = new Observer(() => this.scheduleNavigation());
      contentObserver.observe(this.phrase); this.register(() => contentObserver.disconnect());
    }
    const Intersection = this.root.ownerDocument.defaultView?.IntersectionObserver;
    if (Intersection) {
      const observer = new Intersection(entries => { if (entries.some(entry => entry.isIntersecting)) this.scheduleNavigation(); });
      observer.observe(this.root); this.register(() => observer.disconnect());
    }
    for (const type of ['resize', 'pageshow', 'focus']) this.registerDomEvent(this.root.ownerDocument.defaultView, type, () => this.scheduleNavigation());
    this.registerDomEvent(this.root.ownerDocument, 'visibilitychange', () => { if (!this.root.ownerDocument.hidden) this.scheduleNavigation(); });
    this.register(() => { if (this.navigationFrame != null) this.root.ownerDocument.defaultView.cancelAnimationFrame(this.navigationFrame); });
    this.registerEvent(this.plugin.app.metadataCache.on('changed', file => { if (file.path === this.sourcePath) this.syncDate(); }));
    this.refresh();
  }
  syncDate() {
    const name = this.effectiveOptions?.date, now = new Date();
    window.clearTimeout(this.dayTimer);
    if (name === CALENDAR_TODAY && !this.disposed) this.dayTimer = window.setTimeout(() => this.syncDate(), Math.min(CALENDAR_CHECK, new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now + 50));
    const file = name && name !== CALENDAR_TODAY && this.plugin.app.vault.getAbstractFileByPath(this.sourcePath);
    const properties = name === CALENDAR_TODAY ? { [CALENDAR_TODAY]: localDay(now) } : file && this.plugin.app.metadataCache.getFileCache(file)?.frontmatter;
    const parts = name ? noteDate(properties, name) : null;
    if (this.date.textContent !== (parts || []).join('')) {
      this.date.empty();
      for (const text of parts || []) this.date.createSpan({ text });
    }
    this.date.hidden = !parts || !!this.arrowMissing;
    this.syncDateScale();
  }
  syncDateScale() {
    const { scale = 100, tightScale = scale } = this.effectiveOptions || {};
    const compact = this.compactLayout ?? !!require('obsidian').Platform?.isMobile;
    this.date.style.setProperty('--bv-date-scale', String((compact ? tightScale : scale) / 100));
  }
  async refresh() {
    const request = Symbol(); this.request = request;
    const effective = await this.plugin.resolveProfile(this.local, this.sourcePath) || this.local;
    if (this.disposed || this.request !== request || !this.plugin.running) return;
    this.effectiveOptions = effective;
    this.syncDate();
    if (!this.miniReady) {
      const hasMini = SearchPlugin.nativeTools.welcomeSearchLabel(effective.phrase) !== null;
      this.root.classList.toggle('bv-mini-settling', hasMini);
    }
    this.hasPhrase = !!effective.phrase;
    const noteFile = this.plugin.app.vault.getAbstractFileByPath(this.sourcePath);
    this.neighbours = effective.arrowOrder ? this.plugin.trails.neighbours(this.root, noteFile, effective.arrowOrder) : SearchPlugin.nativeTools.folderNeighbours(noteFile);
    this.showArrowError(!this.neighbours);
    this.navigation.forEach(({ slot, button }, index) => { if (!this.hasPhrase || this.phraseError) slot.hidden = true; setFolderNavigationState(button, index, !!this.neighbours?.[index]); });
    if (this.iconName !== effective.icon) {
      this.icon.empty(); const svg = iconElement(this.root.ownerDocument, effective.icon);
      if (svg) this.icon.appendChild(svg);
      this.icon.hidden = !svg;
      this.iconName = effective.icon;
    }
    for (const [image, value] of [[this.left, effective.left], [this.right, effective.right]]) {
      const file = imageFile(this.plugin.app, value, effective.configPath || this.sourcePath);
      if (!file) { image.hidden = true; image.removeAttribute('src'); continue; }
      const resource = this.plugin.app.vault.getResourcePath(file);
      const src = resource + (resource.includes('?') ? '&' : '?') + 'bv=' + (file.stat?.mtime || 0);
      if (image.getAttribute('src') !== src) image.setAttribute('src', src);
      image.hidden = false;
    }
    this.root.classList.toggle('bv-text-only', this.hasPhrase && !this.icon.hidden && SearchPlugin.nativeTools.welcomeSearchLabel(effective.phrase) === null);
    this.updateVisibility();
    this.updateLayout();
    if (this.measuredPhrase !== effective.phrase) {
      this.measuredPhrase = effective.phrase;
      this.fullPhraseWidth = undefined;
    }
    const useShortPhrase = this.useShortPhrase();
    const phrase = SearchPlugin.nativeTools.welcomePhrase(useShortPhrase ? effective.shortPhrase : effective.phrase || '', this.searchTooNarrow ? 2 : this.layoutInset);
    const shortLink = effective.shortSearch && (this.searchTooNarrow || require('obsidian').Platform?.isMobile);
    const phraseKey = JSON.stringify([phrase, effective.shortSearch, shortLink, effective.configPath || this.sourcePath]);
    if (phraseKey === this.phraseKey && this.renderedShortPhrase === useShortPhrase) { this.syncNavigation(); return; }
    if (!phrase) {
      if (this.phraseComponent) this.removeChild(this.phraseComponent);
      this.phraseComponent = null; this.renderedShortPhrase = false; this.phrase.empty(); this.phrase.hidden = true; this.phraseKey = phraseKey; this.phraseError = false; this.syncNavigation();
      return;
    }
    const owner = new Component(); this.addChild(owner);
    const staged = this.root.ownerDocument.createElement('div'); staged.className = 'bv-markdown markdown-rendered';
    if (effective.shortSearch) staged.setAttribute('data-prisma-welcome-short-search', effective.shortSearch);
    if (shortLink) staged.setAttribute('data-prisma-welcome-short-link', effective.shortSearch);
    if (this.layoutInset > 1 || this.searchTooNarrow) staged.setAttribute('data-prisma-welcome-link-only', 'true');
    let renderError = false;
    this.phraseRenderRequest = request;
    try { await MarkdownRenderer.render(this.plugin.app, phraseMarkdown(phrase), staged, effective.configPath || this.sourcePath, owner); }
    catch (_) { renderError = true; staged.empty(); staged.textContent = phrase; }
    if (this.disposed || this.request !== request || !this.plugin.running) { this.removeChild(owner); return; }
    for (const embed of staged.querySelectorAll('.internal-embed, img, iframe, object, embed, audio, video')) embed.remove();
    silencePhraseHints(staged);
    const Observer = staged.ownerDocument.defaultView?.MutationObserver;
    if (Observer) {
      const observer = new Observer(() => { silencePhraseHints(staged); if (staged.isConnected) this.scheduleNavigation(); });
      observer.observe(staged, { subtree: true, childList: true, attributes: true, attributeFilter: ['title', 'aria-label', 'data-prisma-using-short-text'] });
      owner.register(() => observer.disconnect());
    }
    if (this.phraseComponent) this.removeChild(this.phraseComponent);
    this.phraseRenderRequest = null;
    this.renderedPhrase = effective.phrase;
    this.renderedShortPhrase = useShortPhrase;
    this.phrase.empty(); this.phrase.appendChild(staged); this.phrase.hidden = false; this.phraseComponent = owner; this.phraseKey = phraseKey; this.phraseError = renderError; this.syncNavigation();
  }
  scheduleNavigation() {
    if (this.disposed || this.navigationFrame != null) return;
    this.navigationFrame = this.root.ownerDocument.defaultView.requestAnimationFrame(() => { this.navigationFrame = null; this.syncNavigation(); });
  }
  useShortPhrase() {
    const options = this.effectiveOptions;
    const available = this.primarySearchWidth;
    const width = Math.min(this.phrase.clientWidth, Number.isFinite(available) ? available : this.phrase.clientWidth);
    return !!(options?.shortPhrase &&
      (require('obsidian').Platform?.isMobile || width > 0 && this.fullPhraseWidth > width));
  }
  syncPngVisibility() {
    const { width, height } = this.root.getBoundingClientRect();
    if (!(width > 0 && height > 0)) return;
    const input = this.phrase.querySelector('.pn-generic-search .pn-search input[type="search"]');
    const { phrase = '', scale = 100, tightScale = scale } = this.effectiveOptions || {};
    const hasSearch = !!input || SearchPlugin.nativeTools.welcomeSearchLabel(phrase) !== null;
    const usesShortText = this.renderedShortPhrase || !!this.phrase.querySelector('[data-prisma-using-short-text]');
    const useSecondary = !!require('obsidian').Platform?.isMobile || usesShortText;
    if (!!this.compactLayout !== useSecondary) {
      this.compactLayout = useSecondary;
      this.syncDateScale();
      this.updateLayout();
    }
    const images = [this.left, this.right];
    const applyScale = compact => {
      const iconSize = 32 * (compact ? tightScale : scale) / 100;
      this.root.style.setProperty('--bv-icon-size', iconSize + 'px');
      for (const [index, image] of images.entries()) {
        image.style.scale = compact ? String(tightScale / scale) : '';
        const innerAligned = this.activeInset === 3;
        image.style.transformOrigin = compact ? ((index === 0) === innerAligned ? 'right center' : 'left center') : '';
      }
    };
    const imagesFit = () => {
      const bounds = this.root.getBoundingClientRect();
      const icon = this.icon.hidden ? null : this.icon.getBoundingClientRect();
      const [left, right] = images.map(image => image.hidden ? null : image.getBoundingClientRect());
      return (!left || (left.left >= bounds.left - 1 && left.right <= (icon?.width ? icon.left - 7.5 : bounds.right))) &&
        (!right || (right.right <= bounds.right + 1 && right.left >= (icon?.width ? icon.right + 7.5 : bounds.left))) &&
        (!left || !right || right.left - left.right >= 8);
    };
    const useCompact = useSecondary && tightScale < scale;
    applyScale(useCompact);
    const fits = hasSearch && !usesShortText && this.activeInset !== 3
      ? (input?.clientWidth > 0 ? SearchPlugin.nativeTools.fitsSearchText(input, '1234567890123456') : width >= 344 && width * 96 >= height * 344)
      : imagesFit();
    this.root.classList.toggle('bv-hide-pngs', !fits);
  }
  syncNavigation() {
    if (this.disposed || !this.navigation) return;
    this.syncPngVisibility();
    const requiredWidth = SearchPlugin.nativeTools.fitWelcomeLabels(this.phrase);
    if (requiredWidth !== undefined && this.effectiveOptions?.shortPhrase &&
        this.renderedPhrase === this.effectiveOptions.phrase && this.phraseRenderRequest !== this.request) {
      if (!this.renderedShortPhrase) this.fullPhraseWidth = requiredWidth;
      if (this.useShortPhrase() !== this.renderedShortPhrase) this.refresh();
    }
    const toolbar = this.phrase.querySelector('.pn-box > .pn-search-tools');
    if (toolbar && this.root?.isConnected && this.root.offsetWidth > 0 && this.root.offsetHeight > 0) {
      const root = this.root.getBoundingClientRect();
      const bounds = toolbar.getBoundingClientRect();
      const previous = Number.parseFloat(toolbar.style.translate) || 0;
      const offset = root.left + root.width / 2 - bounds.left - bounds.width / 2 + previous;
      if (Math.abs(offset - previous) > .1) toolbar.style.translate = offset + 'px 0';
      for (const node of this.phrase.querySelectorAll('.pn-box > .pn-results, .pn-box > .pn-status')) {
        node.style.width = root.width + 'px'; node.style.maxWidth = 'none';
        const rect = node.getBoundingClientRect(), current = Number.parseFloat(node.style.translate) || 0;
        const left = root.left - rect.left + current;
        if (Math.abs(left - current) > .1) node.style.translate = left + 'px 0';
      }
    }
    if (!this.miniReady && this.root.classList.contains('bv-mini-settling') && this.root.clientWidth > 0 &&
        (toolbar || this.phrase.querySelector('.pn-search-reference, .pn-config-error, .bv-error') || this.phraseError) &&
        [this.left, this.right].every(image => image.hidden || !image.hasAttribute('src') || image.complete)) {
      this.miniReady = true;
      this.root.classList.remove('bv-mini-settling');
    }
    const failed = this.phraseError || !!this.phrase.querySelector('.pn-config-error, .bv-error, [role="alert"]');
    const searches = [...this.phrase.querySelectorAll('.pn-search')];
    const target = searches.find(node => node.offsetHeight > 0) || (searches.length ? null : this.phrase);
    const top = welcomeNavigationTop(this.root, target);
    if (top !== null) this.root.style.setProperty('--bv-nav-top', top + 'px');
    for (const [index, { slot, button }] of this.navigation.entries()) {
      slot.hidden = this.effectiveOptions?.arrows === false || !this.hasPhrase || !!failed || top === null;
      slot.style.marginBlockStart = '0px'; slot.style.translate = 'none';
      slot.style.gridArea = 'auto'; slot.style.top = 'var(--bv-nav-top)';
      setFolderNavigationState(button, index, !!this.neighbours?.[index]);
    }
    const obstacles = this.root.classList.contains('bv-hide-pngs') ? [this.icon] : [this.icon, this.left, this.right];
    if (this.effectiveOptions?.arrows !== false && top !== null && this.hasPhrase && !failed && !welcomeNavigationFits(this.root, target, this.navigation, obstacles)) {
      for (const { slot } of this.navigation) slot.hidden = true;
    }
  }
  showArrowError(missing) {
    if (missing && !this.arrowError) this.arrowError = this.containerEl.createDiv({ cls: 'bv-error', text: 'Prisma: ' + ARROW_MISSING });
    if (this.arrowError) this.arrowError.hidden = !missing;
    this.arrowMissing = missing;
    this.syncDate();
  }
  updateVisibility() { this.root.hidden = this.arrowMissing || !this.hasPhrase && this.icon.hidden && this.left.hidden && this.right.hidden; }
  updateLayout() {
    if (this.disposed) return;
    const ratio = Math.max(1, ...[this.left, this.right].filter(image => !image.hidden && image.naturalWidth > 0 && image.naturalHeight > 0).map(image => image.naturalWidth / image.naturalHeight));
    const metrics = sideMetrics(ratio);
    this.root.style.setProperty('--bv-side-width', metrics.width + 'px');
    const width = this.root.clientWidth || this.root.getBoundingClientRect().width;
    const { inset = 0, tightInset = inset, phrase = '', arrows = true } = this.effectiveOptions || {};
    const mobile = !!require('obsidian').Platform?.isMobile;
    const hasMini = SearchPlugin.nativeTools.welcomeSearchLabel(phrase) !== null;
    this.layoutInset = welcomeLayoutInset(inset, mobile);
    const primary = welcomeWidthPlan(width, metrics.width, inset, mobile, hasMini, arrows);
    const activeInset = this.activeInset = mobile || this.compactLayout ? tightInset : inset;
    const active = activeInset === inset ? primary : welcomeWidthPlan(width, metrics.width, activeInset, mobile, hasMini, arrows);
    this.root.setAttribute('data-bv-recuo', String(activeInset));
    this.root.setAttribute('data-bv-nav-recuo', String(active.navigationInset));
    if (active.center !== null) this.root.style.setProperty('--bv-search-nav-center', active.center + 'px');
    else this.root.style.removeProperty('--bv-search-nav-center');
    this.primarySearchWidth = primary.available;
    this.searchTooNarrow = width > 0 && primary.available < (mobile && hasMini ? 156 : 140);
    if (width > 0) {
      this.root.style.setProperty('--bv-search-width', active.available + 'px');
      this.root.style.setProperty('--bv-primary-width-delta', (primary.available - active.available) + 'px');
    }
    const pngScale = (this.effectiveOptions?.scale ?? 100) / 100;
    this.root.style.setProperty('--bv-icon-row-height', (this.icon.hidden ? 42 : Math.max(42, 32 * pngScale)) + 'px');
    this.root.classList.toggle('bv-scaled-pngs', pngScale > 1 && (!this.left.hidden || !this.right.hidden));
    for (const image of [this.left, this.right]) {
      const ratio = image.naturalWidth > 0 && image.naturalHeight > 0 ? image.naturalWidth / image.naturalHeight : 1;
      const size = imageMetrics(ratio);
      const scaledWidth = size.width * pngScale;
      const height = pngScale === 1 ? size.height : scaledWidth / ratio;
      if (pngScale === 1) image.style.removeProperty('width');
      else image.style.width = scaledWidth + 'px';
      image.style.setProperty('--bv-image-height', height + 'px');
      const slot = image.parentElement;
      if (pngScale !== 1 && !image.hidden) slot.style.width = Math.max(32, scaledWidth) + 'px';
      else if (active.balancedMobile) slot.style.width = Math.max(32, size.width) + 'px';
      else slot.style.removeProperty('width');
      if (height > 42 && !image.hidden) slot.style.height = height + 'px';
      else slot.style.removeProperty('height');
    }
  }
  onunload() { this.disposed = true; this.request = null; window.clearTimeout(this.dayTimer); this.plugin.elements.delete(this); this.date?.remove(); this.root?.remove(); }
}
class PrismaElement extends Welcome {
  onload() {
    super.onload();
    this.root.classList.add('prisma-element');
    this.conflict = this.containerEl.createDiv({ cls: 'pn-config-error prisma-element-conflict', attr: { role: 'alert' } });
    this.toggle = this.createButton(this.leftSlot, () => this.toggleNote());
    this.settings = this.createButton(this.rightSlot, () => this.editSource());
    require('obsidian').setIcon(this.settings.glyph, 'settings');
    this.settings.label.textContent = 'Editar o elemento';
    const { metadataCache } = this.plugin.app;
    this.registerEvent(metadataCache.on('changed', file => { if (file.path === this.sourcePath) this.syncToggle(); }));
    this.registerEvent(metadataCache.on('resolved', () => this.syncToggle()));
    this.syncToggle(); this.syncMenu(this.config.menu); this.syncConflict();
  }
  onunload() { super.onunload(); this.conflict?.remove(); }
  syncMenu(visible) {
    for (const [slot, control] of [[this.leftSlot, this.toggle], [this.rightSlot, this.settings]]) {
      if (!visible) control.button.remove();
      else if (control.button.parentElement !== slot) slot.appendChild(control.button);
    }
  }
  syncConflict() {
    if (!this.conflict) return;
    const message = this.plugin.search?.controls?.plugin.prismaConflict(this.sourcePath) || '';
    this.conflict.hidden = !message;
    if (this.conflict.textContent !== message) this.conflict.textContent = message;
  }
  createButton(slot, action) {
    const button = slot.createEl('button', { cls: 'prisma-element-button', attr: { type: 'button' } });
    const glyph = button.createSpan({ cls: 'bv-nav-glyph' });
    const label = button.createSpan({ cls: 'bv-sr-only' });
    label.id = 'bv-nav-' + (++phraseLabelId); button.setAttribute('aria-labelledby', label.id);
    for (const type of ['pointerover', 'mouseover']) this.registerDomEvent(button, type, event => event.stopPropagation());
    this.registerDomEvent(button, 'click', event => {
      event.preventDefault(); event.stopPropagation();
      Promise.resolve().then(action).catch(error => new Notice(prismaMessage(error.message)));
    });
    return { button, glyph, label };
  }
  sourceLine(view, embedded) {
    const lines = text => text.replace(/\r\n?/g, '\n').trimEnd();
    const cm = view.editor?.cm;
    let line;
    if (!embedded) {
      if (view.getMode() === 'source' && cm?.posAtDOM && cm.contentDOM?.contains(this.containerEl)) {
        try { line = view.editor.offsetToPos(cm.posAtDOM(this.containerEl)).line; } catch (_) {}
      }
      line ??= this.context.getSectionInfo?.(this.containerEl)?.lineStart;
    }
    const blocks = ProfileSettings.blocks(view.getViewData(), 'prisma').filter(block => lines(block.source) === lines(this.blockSource));
    const block = blocks.find(block => line >= block.line - 1 && line <= block.endLine) || blocks[0];
    if (block) return block.line - (block.endLine === block.line ? 1 : 0);
    if (Number.isInteger(line)) return line + 1;
    throw Error('O código do elemento não foi encontrado na nota.');
  }
  async editSource() {
    const { workspace, vault } = this.plugin.app, { search } = this.plugin;
    const embedded = !!this.containerEl.closest('.internal-embed, .hover-popover, .pn-results');
    let leaf = workspace.getLeavesOfType('markdown').find(leaf => leaf.view.file?.path === this.sourcePath && leaf.view.containerEl.contains(this.containerEl));
    if (!leaf) {
      const file = vault.getAbstractFileByPath(this.sourcePath);
      if (!file) throw Error('Nota não encontrada.');
      leaf = workspace.getLeaf(false);
      await leaf.openFile(file, { active: true });
    }
    await search.controls.editLine(leaf, this.sourcePath, this.sourceLine(leaf.view, embedded));
  }
  propertyKeys(properties) { return Object.keys(properties || {}).filter(key => key.toLowerCase() === 'prisma'); }
  syncToggle(value) {
    if (value === undefined) {
      const file = this.plugin.app.vault.getAbstractFileByPath(this.sourcePath);
      const properties = file && this.plugin.app.metadataCache.getFileCache(file)?.frontmatter;
      value = this.propertyKeys(properties).some(key => properties[key] === true);
    }
    if (this.enabled === value) return;
    this.enabled = value;
    require('obsidian').setIcon(this.toggle.glyph, value ? 'toggle-right' : 'toggle-left');
    this.toggle.label.textContent = value ? 'Desmarcar a nota' : 'Marcar a nota';
    this.toggle.button.classList.toggle('is-enabled', value);
  }
  async toggleNote() {
    if (this.toggling) return;
    const file = this.plugin.app.vault.getAbstractFileByPath(this.sourcePath);
    if (!file) throw Error('Nota não encontrada.');
    this.toggling = true;
    const value = !this.enabled;
    try {
      await this.plugin.app.fileManager.processFrontMatter(file, properties => {
        const keys = this.propertyKeys(properties);
        for (const key of keys.length ? keys : ['prisma']) properties[key] = value;
      });
      if (!this.disposed) this.syncToggle(value);
    } finally { this.toggling = false; }
  }
}
module.exports = class BoasVindas extends Plugin {
  prismaElement(container, source, context, text, config) {
    const { sourcePath } = context;
    const layout = options('icone: prisma\ntexto: **' + text + '**\nsetas: nenhum' + Object.entries(config.layout).map(([field, value]) => '\n' + field + ': ' + value).join(''), sourcePath);
    return Object.assign(new PrismaElement(container, this, layout, sourcePath), { blockSource: source, context, config });
  }
  onload() {
    this.elements = new Set(); this.profileFiles = new Map(); this.running = true; this.trails = new ArrowTrails(this.app);
    this.registerEvent(this.app.workspace.on('file-open', () => this.trails.prune()));
    this.registerEvent(this.app.metadataCache.on('resolved', () => this.trails.indexed()));
    this.registerEvent(this.app.metadataCache.on('changed', file => this.trails.add(file)));
    this.registerEvent(this.app.vault.on('rename', (file, oldPath) => this.trails.rename(file, oldPath)));
    this.registerMarkdownCodeBlockProcessor(LANGUAGE, (source, element, context) => {
      try { context.addChild(new Welcome(element, this, options(source, context.sourcePath), context.sourcePath)); }
      catch (error) { element.createDiv({ cls: 'bv-error', text: 'Prisma: ' + error.message }); }
    });
    for (const event of ['modify', 'create', 'delete', 'rename']) this.registerEvent(this.app.vault.on(event, (file, oldPath) => {
      if (event === 'rename') for (const element of this.elements) if (element.sourcePath === oldPath) { element.sourcePath = file.path; element.local.configPath = file.path; }
      this.profileFiles.clear(); this.refreshAll();
    }));
    this.registerEvent(this.app.metadataCache.on('resolved', () => { this.profileFiles.clear(); this.refreshAll(); }));
    const insert = editor => { editor.replaceSelection((editor.getCursor('from').ch ? '\n' : '') + INSERT); };
    this.addCommand({ id: 'inserir-boas-vindas', name: 'Inserir boas-vindas', icon: 'sun', editorCallback: insert });
    this.insertRibbon = this.addRibbonIcon('sun', 'Inserir boas-vindas', () => {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view || view.getMode() !== 'source') { new Notice('Abra uma nota em edição para inserir as boas-vindas.'); return; }
      insert(view.editor);
    });
  }
  async resolveProfile(local, sourcePath, visited = new Set()) { return ProfileSettings.resolve(this, local, sourcePath, LANGUAGE, options, fields, visited); }
  refreshAll() { for (const element of this.elements) element.refresh(); }
  onunload() { this.running = false; this.profileFiles.clear(); for (const element of [...this.elements]) element.unload(); }
};

module.exports.nativeOptions = options;
module.exports.noteDate = noteDate;
module.exports.calendarField = CALENDAR_FIELD;
return module.exports;
})();
const CopySectionEngine = (() => {
const module = { exports: {} }; const exports = module.exports;
var Bi=Object.create;var it=Object.defineProperty;var Ri=Object.getOwnPropertyDescriptor;var _i=Object.getOwnPropertyNames;var Oi=Object.getPrototypeOf,Di=Object.prototype.hasOwnProperty;var Hi=(e,n)=>()=>(n||e((n={exports:{}}).exports,n),n.exports),Nn=(e,n)=>{for(var t in n)it(e,t,{get:n[t],enumerable:!0})},Bn=(e,n,t,r)=>{if(n&&typeof n=="object"||typeof n=="function")for(let i of _i(n))!Di.call(e,i)&&i!==t&&it(e,i,{get:()=>n[i],enumerable:!(r=Ri(n,i))||r.enumerable});return e};var Vi=(e,n,t)=>(t=e!=null?Bi(Oi(e)):{},Bn(n||!e||!e.__esModule?it(t,"default",{value:e,enumerable:!0}):t,e)),ji=e=>Bn(it({},"__esModule",{value:!0}),e);var ei=Hi((gd,Jr)=>{"use strict";var Et=Object.prototype.hasOwnProperty,Xr=Object.prototype.toString,Wr=Object.defineProperty,Gr=Object.getOwnPropertyDescriptor,$r=function(n){return typeof Array.isArray=="function"?Array.isArray(n):Xr.call(n)==="[object Array]"},Yr=function(n){if(!n||Xr.call(n)!=="[object Object]")return!1;var t=Et.call(n,"constructor"),r=n.constructor&&n.constructor.prototype&&Et.call(n.constructor.prototype,"isPrototypeOf");if(n.constructor&&!t&&!r)return!1;var i;for(i in n);return typeof i=="undefined"||Et.call(n,i)},Kr=function(n,t){Wr&&t.name==="__proto__"?Wr(n,t.name,{enumerable:!0,configurable:!0,value:t.newValue,writable:!0}):n[t.name]=t.newValue},Zr=function(n,t){if(t==="__proto__")if(Et.call(n,t)){if(Gr)return Gr(n,t).value}else return;return n[t]};Jr.exports=function e(){var n,t,r,i,o,s,a=arguments[0],u=1,l=arguments.length,c=!1;for(typeof a=="boolean"&&(c=a,a=arguments[1]||{},u=2),(a==null||typeof a!="object"&&typeof a!="function")&&(a={});u<l;++u)if(n=arguments[u],n!=null)for(t in n)r=Zr(a,t),i=Zr(n,t),a!==i&&(c&&i&&(Yr(i)||(o=$r(i)))?(o?(o=!1,s=r&&$r(r)?r:[]):s=r&&Yr(r)?r:{},Kr(a,{name:t,newValue:e(c,s,i)})):typeof i!="undefined"&&Kr(a,{name:t,newValue:i}));return a}});var fa={};Nn(fa,{default:()=>ca});module.exports=ji(fa);var Ei=require("obsidian"),Pi={};var di={},hi={},De={};var Rn=require("obsidian");function copySectionDisplay(plugin,element,level){if(!plugin)return;if(plugin.isAlwaysVisible(level))element.addClass("plugin-copy-section-buttons-displayAlways");if(plugin.settings.displayOnHover&&!plugin.settings[`displayH${level}`])element.addClass("plugin-copy-section-hover-only")}function Ae(e,n,t){let r=document.createElement("span"),i=document.createElement("span");return r.addClass("plugin-copy-section-button"),r.addClass(`plugin-copy-section-button-${e}`),(0,Rn.setIcon)(i,n),r.appendChild(i),t&&t.appendChild(r),{container:r,button:i}}var ot=class e{constructor(n,t,r){this.metadata=n;this.start=t;this.end=r}sliceAbsolute(n,t){let r=Math.max(this.start,n||0),i=this.end===void 0||t===void 0?t:Math.min(this.end,t);return new e(this.metadata,r,i)}sliceRelative(n,t){let r=this.end?this.end-this.start:void 0,i=this.start+(n||0),o=r!==void 0&&t!==void 0?this.start+Math.min(t,r):r!==void 0&&t===void 0?this.start+r:r===void 0&&t!==void 0?this.start+t:void 0;return this.sliceAbsolute(i,o)}get from(){return this.start}get to(){return this.end!==void 0?this.end:this.metadata.sections?this.metadata.sections[this.metadata.sections.length-1].position.end.offset:this.from}*getPositionedIndexes(n){if(n)for(let t=0;t<n.length;t++){let r=n[t];if(this.end&&r.position.end.offset>this.end)return;r.position.start.offset>=this.start&&(yield t)}}*getHeadingIndexes(){yield*this.getPositionedIndexes(this.metadata.headings)}*getHeadings(){for(let n of this.getHeadingIndexes())yield this.metadata.headings[n]}getHeadingRelative(n){let t;for(let r of this.getHeadingIndexes()){t=r;break}if(t!==void 0)return this.metadata.headings[t+n]}*getSectionIndexes(){yield*this.getPositionedIndexes(this.metadata.sections)}*getSections(){for(let n of this.getSectionIndexes())yield this.metadata.sections[n]}*getSectionsExpanded(){let n;for(let t of this.getSectionIndexes()){let r=this.metadata.sections[t];(!n&&this.from<r.position.start.offset||n&&n.position.end.offset<r.position.start.offset)&&(yield{type:"gap",position:{start:n?n.position.end:{col:0,line:0,offset:this.from},end:r.position.start}}),yield r,n=r}(!n||n.position.end.offset<this.to)&&(yield{type:"gap",position:{start:n?n.position.end:{col:0,line:0,offset:0},end:{col:0,line:0,offset:this.to}}})}};var qe=class e{constructor(n){this.position=n}static countNewlines(n,t,r){return n.slice(t,r).split(`
`).length-1}static obsidianCol(n,t){let r=n.lastIndexOf(`
`,t);if(r===-1)return t;if(t===r){let i=n.lastIndexOf(`
`,r-1);return i===-1?t:t===i+1?0:t-(i+1)}return t===r+1?0:t-(r+1)}static fromOffsets(n,t,r){t=t===void 0?0:t,r=r===void 0?n.length:r;let i=e.countNewlines(n,0,t);return new e({start:{col:e.obsidianCol(n,t),line:i,offset:t},end:{col:e.obsidianCol(n,r),line:i+e.countNewlines(n,t,r),offset:r}})}static gap(n,t,r){return e.fromOffsets(n,t?t.position.end.offset:void 0,r?r.position.start.offset:void 0)}static fromUnistPosition(n){if(n.start.offset===void 0||n.end.offset===void 0)throw new Error("SyntaxNodePosition requires unist positions to have an offset");return new e({start:{col:n.start.column-1,line:n.start.line-1,offset:n.start.offset},end:{col:n.end.column-1,line:n.end.line-1,offset:n.end.offset}})}static fromObsidianPos(n){return new e(n)}get from(){return this.position.start.offset}get to(){return this.position.end.offset}get unistPosition(){return{start:{column:this.position.start.col+1,line:this.position.start.line+1,offset:this.position.start.offset},end:{column:this.position.end.col+1,line:this.position.end.line+1,offset:this.position.end.offset}}}get obsidianPos(){return this.position}sliceAbsolute(n,t,r,i){return t=t===void 0?this.position.start.offset:i?t:Math.min(Math.max(this.position.start.offset,t),this.position.end.offset),r=r===void 0?this.position.end.offset:i?r:Math.max(Math.min(this.position.end.offset,r),this.position.start.offset),e.fromOffsets(n,t,r)}sliceRelative(n,t,r,i){return t=t===void 0?void 0:this.position.start.offset+t,r=r===void 0?void 0:this.position.start.offset+r,this.sliceAbsolute(n,t,r,i)}};var Le=class e{constructor(n,t,r,i){this.doc=n;this.node=t;this.parent=r;this.index=i;if(!this.node.position)throw new Error("assertion failure: all parsed Nodes are expected to have a position");this.nodePosition=qe.fromUnistPosition(this.node.position)}static createGap(n,t){if(!n&&!t)throw new Error("can't gap between nothing and nothing");let r=(n==null?void 0:n.doc)||t.doc,i=qe.gap(r,n==null?void 0:n.position,t==null?void 0:t.position),o={type:"gap",position:i.unistPosition,value:r.slice(i.from,i.to)};return new e(r,o)}static isParent(n){return"children"in n&&n.children.length>0}extendTo(n){let t=new e(this.doc,this.node,this.parent,this.index);return this.typeOverride!==void 0&&(t.type=this.typeOverride),t.nodePosition=this.nodePosition.sliceAbsolute(this.doc,this.position.from,n,!0),t}slice(n,t){let r=new e(this.doc,this.node,this.parent,this.index);return this.typeOverride!==void 0&&(r.type=this.typeOverride),r.nodePosition=this.nodePosition.sliceRelative(this.doc,n,t),r}get simpleSpan(){return{type:this.type,position:this.position.obsidianPos}}get firstChild(){return e.isParent(this.node)?new e(this.doc,this.node.children[0],this,0):void 0}get children(){return e.isParent(this.node)?this.node.children.map((n,t)=>new e(this.doc,n,this,t)):[]}get siblings(){return!this.parent||this.index===void 0?[]:this.parent.children}get nextSibling(){if(!(!this.parent||this.index===void 0))return this.parent.children[this.index+1]}get type(){if(this.typeOverride!==void 0)return this.typeOverride;if(this.node.type==="html")return this.doc.slice(this.position.from,this.position.from+4)==="<!--"?"comment":"literal";let n={code:"literal",comment:"comment",gap:"text",inlineCode:"literal",tag:"tag",text:"text",thematicBreak:"text"};return this.node.type in n?n[this.node.type]:this.node.type}set type(n){this.typeOverride=n}get position(){return this.nodePosition}toString(){return this.doc.slice(this.position.from,this.position.to)}};var qi={};function we(e,n){let t=n||qi,r=typeof t.includeImageAlt=="boolean"?t.includeImageAlt:!0,i=typeof t.includeHtml=="boolean"?t.includeHtml:!0;return On(e,r,i)}function On(e,n,t){if(Ui(e)){if("value"in e)return e.type==="html"&&!t?"":e.value;if(n&&"alt"in e&&e.alt)return e.alt;if("children"in e)return _n(e.children,n,t)}return Array.isArray(e)?_n(e,n,t):""}function _n(e,n,t){let r=[],i=-1;for(;++i<e.length;)r[i]=On(e[i],n,t);return r.join("")}function Ui(e){return!!(e&&typeof e=="object")}var Dn=document.createElement("i");function ve(e){let n="&"+e+";";Dn.innerHTML=n;let t=Dn.textContent;return t.charCodeAt(t.length-1)===59&&e!=="semi"||t===n?!1:t}function W(e,n,t,r){let i=e.length,o=0,s;if(n<0?n=-n>i?0:i+n:n=n>i?i:n,t=t>0?t:0,r.length<1e4)s=Array.from(r),s.unshift(n,t),e.splice(...s);else for(t&&e.splice(n,t);o<r.length;)s=r.slice(o,o+1e4),s.unshift(n,0),e.splice(...s),o+=1e4,n+=1e4}function Y(e,n){return e.length>0?(W(e,e.length,0,n),e):n}var Hn={}.hasOwnProperty;function Vn(e){let n={},t=-1;for(;++t<e.length;)Qi(n,e[t]);return n}function Qi(e,n){let t;for(t in n){let i=(Hn.call(e,t)?e[t]:void 0)||(e[t]={}),o=n[t],s;if(o)for(s in o){Hn.call(i,s)||(i[s]=[]);let a=o[s];Wi(i[s],Array.isArray(a)?a:a?[a]:[])}}}function Wi(e,n){let t=-1,r=[];for(;++t<n.length;)(n[t].add==="after"?e:r).push(n[t]);W(e,0,0,r)}function st(e,n){let t=Number.parseInt(e,n);return t<9||t===11||t>13&&t<32||t>126&&t<160||t>55295&&t<57344||t>64975&&t<65008||(t&65535)===65535||(t&65535)===65534||t>1114111?"\uFFFD":String.fromCodePoint(t)}function fe(e){return e.replace(/[\t\n\r ]+/g," ").replace(/^ | $/g,"").toLowerCase().toUpperCase()}var J=de(/[A-Za-z]/),K=de(/[\dA-Za-z]/),jn=de(/[#-'*+\--9=?A-Z^-~]/);function Ue(e){return e!==null&&(e<32||e===127)}var Qe=de(/\d/),qn=de(/[\dA-Fa-f]/),Un=de(/[!-/:-@[-`{-~]/);function w(e){return e!==null&&e<-2}function V(e){return e!==null&&(e<0||e===32)}function I(e){return e===-2||e===-1||e===32}var Qn=de(/\p{P}|\p{S}/u),Wn=de(/\s/);function de(e){return n;function n(t){return t!==null&&t>-1&&e.test(String.fromCharCode(t))}}function P(e,n,t,r){let i=r?r-1:Number.POSITIVE_INFINITY,o=0;return s;function s(u){return I(u)?(e.enter(t),a(u)):n(u)}function a(u){return I(u)&&o++<i?(e.consume(u),a):(e.exit(t),n(u))}}var Gn={tokenize:Gi};function Gi(e){let n=e.attempt(this.parser.constructs.contentInitial,r,i),t;return n;function r(a){if(a===null){e.consume(a);return}return e.enter("lineEnding"),e.consume(a),e.exit("lineEnding"),P(e,n,"linePrefix")}function i(a){return e.enter("paragraph"),o(a)}function o(a){let u=e.enter("chunkText",{contentType:"text",previous:t});return t&&(t.next=u),t=u,s(a)}function s(a){if(a===null){e.exit("chunkText"),e.exit("paragraph"),e.consume(a);return}return w(a)?(e.consume(a),e.exit("chunkText"),o):(e.consume(a),s)}}var Yn={tokenize:$i},$n={tokenize:Yi};function $i(e){let n=this,t=[],r=0,i,o,s;return a;function a(C){if(r<t.length){let _=t[r];return n.containerState=_[1],e.attempt(_[0].continuation,u,l)(C)}return l(C)}function u(C){if(r++,n.containerState._closeFlow){n.containerState._closeFlow=void 0,i&&R();let _=n.events.length,D=_,x;for(;D--;)if(n.events[D][0]==="exit"&&n.events[D][1].type==="chunkFlow"){x=n.events[D][1].end;break}k(r);let B=_;for(;B<n.events.length;)n.events[B][1].end={...x},B++;return W(n.events,D+1,0,n.events.slice(_)),n.events.length=B,l(C)}return a(C)}function l(C){if(r===t.length){if(!i)return d(C);if(i.currentConstruct&&i.currentConstruct.concrete)return b(C);n.interrupt=!!(i.currentConstruct&&!i._gfmTableDynamicInterruptHack)}return n.containerState={},e.check($n,c,p)(C)}function c(C){return i&&R(),k(r),d(C)}function p(C){return n.parser.lazy[n.now().line]=r!==t.length,s=n.now().offset,b(C)}function d(C){return n.containerState={},e.attempt($n,f,b)(C)}function f(C){return r++,t.push([n.currentConstruct,n.containerState]),d(C)}function b(C){if(C===null){i&&R(),k(0),e.consume(C);return}return i=i||n.parser.flow(n.now()),e.enter("chunkFlow",{_tokenizer:i,contentType:"flow",previous:o}),S(C)}function S(C){if(C===null){L(e.exit("chunkFlow"),!0),k(0),e.consume(C);return}return w(C)?(e.consume(C),L(e.exit("chunkFlow")),r=0,n.interrupt=void 0,a):(e.consume(C),S)}function L(C,_){let D=n.sliceStream(C);if(_&&D.push(null),C.previous=o,o&&(o.next=C),o=C,i.defineSkip(C.start),i.write(D),n.parser.lazy[C.start.line]){let x=i.events.length;for(;x--;)if(i.events[x][1].start.offset<s&&(!i.events[x][1].end||i.events[x][1].end.offset>s))return;let B=n.events.length,j=B,z,O;for(;j--;)if(n.events[j][0]==="exit"&&n.events[j][1].type==="chunkFlow"){if(z){O=n.events[j][1].end;break}z=!0}for(k(r),x=B;x<n.events.length;)n.events[x][1].end={...O},x++;W(n.events,j+1,0,n.events.slice(B)),n.events.length=x}}function k(C){let _=t.length;for(;_-- >C;){let D=t[_];n.containerState=D[1],D[0].exit.call(n,e)}t.length=C}function R(){i.write([null]),o=void 0,i=void 0,n.containerState._closeFlow=void 0}}function Yi(e,n,t){return P(e,e.attempt(this.parser.constructs.document,n,t),"linePrefix",this.parser.constructs.disable.null.includes("codeIndented")?void 0:4)}function Me(e){if(e===null||V(e)||Wn(e))return 1;if(Qn(e))return 2}function ze(e,n,t){let r=[],i=-1;for(;++i<e.length;){let o=e[i].resolveAll;o&&!r.includes(o)&&(n=o(n,t),r.push(o))}return n}var We={name:"attention",resolveAll:Ki,tokenize:Zi};function Ki(e,n){let t=-1,r,i,o,s,a,u,l,c;for(;++t<e.length;)if(e[t][0]==="enter"&&e[t][1].type==="attentionSequence"&&e[t][1]._close){for(r=t;r--;)if(e[r][0]==="exit"&&e[r][1].type==="attentionSequence"&&e[r][1]._open&&n.sliceSerialize(e[r][1]).charCodeAt(0)===n.sliceSerialize(e[t][1]).charCodeAt(0)){if((e[r][1]._close||e[t][1]._open)&&(e[t][1].end.offset-e[t][1].start.offset)%3&&!((e[r][1].end.offset-e[r][1].start.offset+e[t][1].end.offset-e[t][1].start.offset)%3))continue;u=e[r][1].end.offset-e[r][1].start.offset>1&&e[t][1].end.offset-e[t][1].start.offset>1?2:1;let p={...e[r][1].end},d={...e[t][1].start};Kn(p,-u),Kn(d,u),s={type:u>1?"strongSequence":"emphasisSequence",start:p,end:{...e[r][1].end}},a={type:u>1?"strongSequence":"emphasisSequence",start:{...e[t][1].start},end:d},o={type:u>1?"strongText":"emphasisText",start:{...e[r][1].end},end:{...e[t][1].start}},i={type:u>1?"strong":"emphasis",start:{...s.start},end:{...a.end}},e[r][1].end={...s.start},e[t][1].start={...a.end},l=[],e[r][1].end.offset-e[r][1].start.offset&&(l=Y(l,[["enter",e[r][1],n],["exit",e[r][1],n]])),l=Y(l,[["enter",i,n],["enter",s,n],["exit",s,n],["enter",o,n]]),l=Y(l,ze(n.parser.constructs.insideSpan.null,e.slice(r+1,t),n)),l=Y(l,[["exit",o,n],["enter",a,n],["exit",a,n],["exit",i,n]]),e[t][1].end.offset-e[t][1].start.offset?(c=2,l=Y(l,[["enter",e[t][1],n],["exit",e[t][1],n]])):c=0,W(e,r-1,t-r+3,l),t=r+l.length-c-2;break}}for(t=-1;++t<e.length;)e[t][1].type==="attentionSequence"&&(e[t][1].type="data");return e}function Zi(e,n){let t=this.parser.constructs.attentionMarkers.null,r=this.previous,i=Me(r),o;return s;function s(u){return o=u,e.enter("attentionSequence"),a(u)}function a(u){if(u===o)return e.consume(u),a;let l=e.exit("attentionSequence"),c=Me(u),p=!c||c===2&&i||t.includes(u),d=!i||i===2&&c||t.includes(r);return l._open=!!(o===42?p:p&&(i||!d)),l._close=!!(o===42?d:d&&(c||!p)),n(u)}}function Kn(e,n){e.column+=n,e.offset+=n,e._bufferIndex+=n}var Bt={name:"autolink",tokenize:Xi};function Xi(e,n,t){let r=0;return i;function i(f){return e.enter("autolink"),e.enter("autolinkMarker"),e.consume(f),e.exit("autolinkMarker"),e.enter("autolinkProtocol"),o}function o(f){return J(f)?(e.consume(f),s):f===64?t(f):l(f)}function s(f){return f===43||f===45||f===46||K(f)?(r=1,a(f)):l(f)}function a(f){return f===58?(e.consume(f),r=0,u):(f===43||f===45||f===46||K(f))&&r++<32?(e.consume(f),a):(r=0,l(f))}function u(f){return f===62?(e.exit("autolinkProtocol"),e.enter("autolinkMarker"),e.consume(f),e.exit("autolinkMarker"),e.exit("autolink"),n):f===null||f===32||f===60||Ue(f)?t(f):(e.consume(f),u)}function l(f){return f===64?(e.consume(f),c):jn(f)?(e.consume(f),l):t(f)}function c(f){return K(f)?p(f):t(f)}function p(f){return f===46?(e.consume(f),r=0,c):f===62?(e.exit("autolinkProtocol").type="autolinkEmail",e.enter("autolinkMarker"),e.consume(f),e.exit("autolinkMarker"),e.exit("autolink"),n):d(f)}function d(f){if((f===45||K(f))&&r++<63){let b=f===45?d:p;return e.consume(f),b}return t(f)}}var he={partial:!0,tokenize:Ji};function Ji(e,n,t){return r;function r(o){return I(o)?P(e,i,"linePrefix")(o):i(o)}function i(o){return o===null||w(o)?n(o):t(o)}}var at={continuation:{tokenize:to},exit:no,name:"blockQuote",tokenize:eo};function eo(e,n,t){let r=this;return i;function i(s){if(s===62){let a=r.containerState;return a.open||(e.enter("blockQuote",{_container:!0}),a.open=!0),e.enter("blockQuotePrefix"),e.enter("blockQuoteMarker"),e.consume(s),e.exit("blockQuoteMarker"),o}return t(s)}function o(s){return I(s)?(e.enter("blockQuotePrefixWhitespace"),e.consume(s),e.exit("blockQuotePrefixWhitespace"),e.exit("blockQuotePrefix"),n):(e.exit("blockQuotePrefix"),n(s))}}function to(e,n,t){let r=this;return i;function i(s){return I(s)?P(e,o,"linePrefix",r.parser.constructs.disable.null.includes("codeIndented")?void 0:4)(s):o(s)}function o(s){return e.attempt(at,n,t)(s)}}function no(e){e.exit("blockQuote")}var ut={name:"characterEscape",tokenize:ro};function ro(e,n,t){return r;function r(o){return e.enter("characterEscape"),e.enter("escapeMarker"),e.consume(o),e.exit("escapeMarker"),i}function i(o){return Un(o)?(e.enter("characterEscapeValue"),e.consume(o),e.exit("characterEscapeValue"),e.exit("characterEscape"),n):t(o)}}var lt={name:"characterReference",tokenize:io};function io(e,n,t){let r=this,i=0,o,s;return a;function a(p){return e.enter("characterReference"),e.enter("characterReferenceMarker"),e.consume(p),e.exit("characterReferenceMarker"),u}function u(p){return p===35?(e.enter("characterReferenceMarkerNumeric"),e.consume(p),e.exit("characterReferenceMarkerNumeric"),l):(e.enter("characterReferenceValue"),o=31,s=K,c(p))}function l(p){return p===88||p===120?(e.enter("characterReferenceMarkerHexadecimal"),e.consume(p),e.exit("characterReferenceMarkerHexadecimal"),e.enter("characterReferenceValue"),o=6,s=qn,c):(e.enter("characterReferenceValue"),o=7,s=Qe,c(p))}function c(p){if(p===59&&i){let d=e.exit("characterReferenceValue");return s===K&&!ve(r.sliceSerialize(d))?t(p):(e.enter("characterReferenceMarker"),e.consume(p),e.exit("characterReferenceMarker"),e.exit("characterReference"),n)}return s(p)&&i++<o?(e.consume(p),c):t(p)}}var Zn={partial:!0,tokenize:so},ct={concrete:!0,name:"codeFenced",tokenize:oo};function oo(e,n,t){let r=this,i={partial:!0,tokenize:D},o=0,s=0,a;return u;function u(x){return l(x)}function l(x){let B=r.events[r.events.length-1];return o=B&&B[1].type==="linePrefix"?B[2].sliceSerialize(B[1],!0).length:0,a=x,e.enter("codeFenced"),e.enter("codeFencedFence"),e.enter("codeFencedFenceSequence"),c(x)}function c(x){return x===a?(s++,e.consume(x),c):s<3?t(x):(e.exit("codeFencedFenceSequence"),I(x)?P(e,p,"whitespace")(x):p(x))}function p(x){return x===null||w(x)?(e.exit("codeFencedFence"),r.interrupt?n(x):e.check(Zn,S,_)(x)):(e.enter("codeFencedFenceInfo"),e.enter("chunkString",{contentType:"string"}),d(x))}function d(x){return x===null||w(x)?(e.exit("chunkString"),e.exit("codeFencedFenceInfo"),p(x)):I(x)?(e.exit("chunkString"),e.exit("codeFencedFenceInfo"),P(e,f,"whitespace")(x)):x===96&&x===a?t(x):(e.consume(x),d)}function f(x){return x===null||w(x)?p(x):(e.enter("codeFencedFenceMeta"),e.enter("chunkString",{contentType:"string"}),b(x))}function b(x){return x===null||w(x)?(e.exit("chunkString"),e.exit("codeFencedFenceMeta"),p(x)):x===96&&x===a?t(x):(e.consume(x),b)}function S(x){return e.attempt(i,_,L)(x)}function L(x){return e.enter("lineEnding"),e.consume(x),e.exit("lineEnding"),k}function k(x){return o>0&&I(x)?P(e,R,"linePrefix",o+1)(x):R(x)}function R(x){return x===null||w(x)?e.check(Zn,S,_)(x):(e.enter("codeFlowValue"),C(x))}function C(x){return x===null||w(x)?(e.exit("codeFlowValue"),R(x)):(e.consume(x),C)}function _(x){return e.exit("codeFenced"),n(x)}function D(x,B,j){let z=0;return O;function O(A){return x.enter("lineEnding"),x.consume(A),x.exit("lineEnding"),te}function te(A){return x.enter("codeFencedFence"),I(A)?P(x,F,"linePrefix",r.parser.constructs.disable.null.includes("codeIndented")?void 0:4)(A):F(A)}function F(A){return A===a?(x.enter("codeFencedFenceSequence"),T(A)):j(A)}function T(A){return A===a?(z++,x.consume(A),T):z>=s?(x.exit("codeFencedFenceSequence"),I(A)?P(x,v,"whitespace")(A):v(A)):j(A)}function v(A){return A===null||w(A)?(x.exit("codeFencedFence"),B(A)):j(A)}}}function so(e,n,t){let r=this;return i;function i(s){return s===null?t(s):(e.enter("lineEnding"),e.consume(s),e.exit("lineEnding"),o)}function o(s){return r.parser.lazy[r.now().line]?t(s):n(s)}}var Ge={name:"codeIndented",tokenize:uo},ao={partial:!0,tokenize:lo};function uo(e,n,t){let r=this;return i;function i(l){return e.enter("codeIndented"),P(e,o,"linePrefix",5)(l)}function o(l){let c=r.events[r.events.length-1];return c&&c[1].type==="linePrefix"&&c[2].sliceSerialize(c[1],!0).length>=4?s(l):t(l)}function s(l){return l===null?u(l):w(l)?e.attempt(ao,s,u)(l):(e.enter("codeFlowValue"),a(l))}function a(l){return l===null||w(l)?(e.exit("codeFlowValue"),s(l)):(e.consume(l),a)}function u(l){return e.exit("codeIndented"),n(l)}}function lo(e,n,t){let r=this;return i;function i(s){return r.parser.lazy[r.now().line]?t(s):w(s)?(e.enter("lineEnding"),e.consume(s),e.exit("lineEnding"),i):P(e,o,"linePrefix",5)(s)}function o(s){let a=r.events[r.events.length-1];return a&&a[1].type==="linePrefix"&&a[2].sliceSerialize(a[1],!0).length>=4?n(s):w(s)?i(s):t(s)}}var Rt={name:"codeText",previous:fo,resolve:co,tokenize:po};function co(e){let n=e.length-4,t=3,r,i;if((e[t][1].type==="lineEnding"||e[t][1].type==="space")&&(e[n][1].type==="lineEnding"||e[n][1].type==="space")){for(r=t;++r<n;)if(e[r][1].type==="codeTextData"){e[t][1].type="codeTextPadding",e[n][1].type="codeTextPadding",t+=2,n-=2;break}}for(r=t-1,n++;++r<=n;)i===void 0?r!==n&&e[r][1].type!=="lineEnding"&&(i=r):(r===n||e[r][1].type==="lineEnding")&&(e[i][1].type="codeTextData",r!==i+2&&(e[i][1].end=e[r-1][1].end,e.splice(i+2,r-i-2),n-=r-i-2,r=i+2),i=void 0);return e}function fo(e){return e!==96||this.events[this.events.length-1][1].type==="characterEscape"}function po(e,n,t){let r=this,i=0,o,s;return a;function a(d){return e.enter("codeText"),e.enter("codeTextSequence"),u(d)}function u(d){return d===96?(e.consume(d),i++,u):(e.exit("codeTextSequence"),l(d))}function l(d){return d===null?t(d):d===32?(e.enter("space"),e.consume(d),e.exit("space"),l):d===96?(s=e.enter("codeTextSequence"),o=0,p(d)):w(d)?(e.enter("lineEnding"),e.consume(d),e.exit("lineEnding"),l):(e.enter("codeTextData"),c(d))}function c(d){return d===null||d===32||d===96||w(d)?(e.exit("codeTextData"),l(d)):(e.consume(d),c)}function p(d){return d===96?(e.consume(d),o++,p):o===i?(e.exit("codeTextSequence"),e.exit("codeText"),n(d)):(s.type="codeTextData",c(d))}}var ft=class{constructor(n){this.left=n?[...n]:[],this.right=[]}get(n){if(n<0||n>=this.left.length+this.right.length)throw new RangeError("Cannot access index `"+n+"` in a splice buffer of size `"+(this.left.length+this.right.length)+"`");return n<this.left.length?this.left[n]:this.right[this.right.length-n+this.left.length-1]}get length(){return this.left.length+this.right.length}shift(){return this.setCursor(0),this.right.pop()}slice(n,t){let r=t==null?Number.POSITIVE_INFINITY:t;return r<this.left.length?this.left.slice(n,r):n>this.left.length?this.right.slice(this.right.length-r+this.left.length,this.right.length-n+this.left.length).reverse():this.left.slice(n).concat(this.right.slice(this.right.length-r+this.left.length).reverse())}splice(n,t,r){let i=t||0;this.setCursor(Math.trunc(n));let o=this.right.splice(this.right.length-i,Number.POSITIVE_INFINITY);return r&&$e(this.left,r),o.reverse()}pop(){return this.setCursor(Number.POSITIVE_INFINITY),this.left.pop()}push(n){this.setCursor(Number.POSITIVE_INFINITY),this.left.push(n)}pushMany(n){this.setCursor(Number.POSITIVE_INFINITY),$e(this.left,n)}unshift(n){this.setCursor(0),this.right.push(n)}unshiftMany(n){this.setCursor(0),$e(this.right,n.reverse())}setCursor(n){if(!(n===this.left.length||n>this.left.length&&this.right.length===0||n<0&&this.left.length===0))if(n<this.left.length){let t=this.left.splice(n,Number.POSITIVE_INFINITY);$e(this.right,t.reverse())}else{let t=this.right.splice(this.left.length+this.right.length-n,Number.POSITIVE_INFINITY);$e(this.left,t.reverse())}}};function $e(e,n){let t=0;if(n.length<1e4)e.push(...n);else for(;t<n.length;)e.push(...n.slice(t,t+1e4)),t+=1e4}function pt(e){let n={},t=-1,r,i,o,s,a,u,l,c=new ft(e);for(;++t<c.length;){for(;t in n;)t=n[t];if(r=c.get(t),t&&r[1].type==="chunkFlow"&&c.get(t-1)[1].type==="listItemPrefix"&&(u=r[1]._tokenizer.events,o=0,o<u.length&&u[o][1].type==="lineEndingBlank"&&(o+=2),o<u.length&&u[o][1].type==="content"))for(;++o<u.length&&u[o][1].type!=="content";)u[o][1].type==="chunkText"&&(u[o][1]._isInFirstContentOfListItem=!0,o++);if(r[0]==="enter")r[1].contentType&&(Object.assign(n,ho(c,t)),t=n[t],l=!0);else if(r[1]._container){for(o=t,i=void 0;o--;)if(s=c.get(o),s[1].type==="lineEnding"||s[1].type==="lineEndingBlank")s[0]==="enter"&&(i&&(c.get(i)[1].type="lineEndingBlank"),s[1].type="lineEnding",i=o);else if(!(s[1].type==="linePrefix"||s[1].type==="listItemIndent"))break;i&&(r[1].end={...c.get(i)[1].start},a=c.slice(i,t),a.unshift(r),c.splice(i,t-i+1,a))}}return W(e,0,Number.POSITIVE_INFINITY,c.slice(0)),!l}function ho(e,n){let t=e.get(n)[1],r=e.get(n)[2],i=n-1,o=[],s=t._tokenizer;s||(s=r.parser[t.contentType](t.start),t._contentTypeTextTrailing&&(s._contentTypeTextTrailing=!0));let a=s.events,u=[],l={},c,p,d=-1,f=t,b=0,S=0,L=[S];for(;f;){for(;e.get(++i)[1]!==f;);o.push(i),f._tokenizer||(c=r.sliceStream(f),f.next||c.push(null),p&&s.defineSkip(f.start),f._isInFirstContentOfListItem&&(s._gfmTasklistFirstContentOfListItem=!0),s.write(c),f._isInFirstContentOfListItem&&(s._gfmTasklistFirstContentOfListItem=void 0)),p=f,f=f.next}for(f=t;++d<a.length;)a[d][0]==="exit"&&a[d-1][0]==="enter"&&a[d][1].type===a[d-1][1].type&&a[d][1].start.line!==a[d][1].end.line&&(S=d+1,L.push(S),f._tokenizer=void 0,f.previous=void 0,f=f.next);for(s.events=[],f?(f._tokenizer=void 0,f.previous=void 0):L.pop(),d=L.length;d--;){let k=a.slice(L[d],L[d+1]),R=o.pop();u.push([R,R+k.length-1]),e.splice(R,2,k)}for(u.reverse(),d=-1;++d<u.length;)l[b+u[d][0]]=b+u[d][1],b+=u[d][1]-u[d][0]-1;return l}var _t={resolve:go,tokenize:xo},mo={partial:!0,tokenize:yo};function go(e){return pt(e),e}function xo(e,n){let t;return r;function r(a){return e.enter("content"),t=e.enter("chunkContent",{contentType:"content"}),i(a)}function i(a){return a===null?o(a):w(a)?e.check(mo,s,o)(a):(e.consume(a),i)}function o(a){return e.exit("chunkContent"),e.exit("content"),n(a)}function s(a){return e.consume(a),e.exit("chunkContent"),t.next=e.enter("chunkContent",{contentType:"content",previous:t}),t=t.next,i}}function yo(e,n,t){let r=this;return i;function i(s){return e.exit("chunkContent"),e.enter("lineEnding"),e.consume(s),e.exit("lineEnding"),P(e,o,"linePrefix")}function o(s){if(s===null||w(s))return t(s);let a=r.events[r.events.length-1];return!r.parser.constructs.disable.null.includes("codeIndented")&&a&&a[1].type==="linePrefix"&&a[2].sliceSerialize(a[1],!0).length>=4?n(s):e.interrupt(r.parser.constructs.flow,t,n)(s)}}function dt(e,n,t,r,i,o,s,a,u){let l=u||Number.POSITIVE_INFINITY,c=0;return p;function p(k){return k===60?(e.enter(r),e.enter(i),e.enter(o),e.consume(k),e.exit(o),d):k===null||k===32||k===41||Ue(k)?t(k):(e.enter(r),e.enter(s),e.enter(a),e.enter("chunkString",{contentType:"string"}),S(k))}function d(k){return k===62?(e.enter(o),e.consume(k),e.exit(o),e.exit(i),e.exit(r),n):(e.enter(a),e.enter("chunkString",{contentType:"string"}),f(k))}function f(k){return k===62?(e.exit("chunkString"),e.exit(a),d(k)):k===null||k===60||w(k)?t(k):(e.consume(k),k===92?b:f)}function b(k){return k===60||k===62||k===92?(e.consume(k),f):f(k)}function S(k){return!c&&(k===null||k===41||V(k))?(e.exit("chunkString"),e.exit(a),e.exit(s),e.exit(r),n(k)):c<l&&k===40?(e.consume(k),c++,S):k===41?(e.consume(k),c--,S):k===null||k===32||k===40||Ue(k)?t(k):(e.consume(k),k===92?L:S)}function L(k){return k===40||k===41||k===92?(e.consume(k),S):S(k)}}function ht(e,n,t,r,i,o){let s=this,a=0,u;return l;function l(f){return e.enter(r),e.enter(i),e.consume(f),e.exit(i),e.enter(o),c}function c(f){return a>999||f===null||f===91||f===93&&!u||f===94&&!a&&"_hiddenFootnoteSupport"in s.parser.constructs?t(f):f===93?(e.exit(o),e.enter(i),e.consume(f),e.exit(i),e.exit(r),n):w(f)?(e.enter("lineEnding"),e.consume(f),e.exit("lineEnding"),c):(e.enter("chunkString",{contentType:"string"}),p(f))}function p(f){return f===null||f===91||f===93||w(f)||a++>999?(e.exit("chunkString"),c(f)):(e.consume(f),u||(u=!I(f)),f===92?d:p)}function d(f){return f===91||f===92||f===93?(e.consume(f),a++,p):p(f)}}function mt(e,n,t,r,i,o){let s;return a;function a(d){return d===34||d===39||d===40?(e.enter(r),e.enter(i),e.consume(d),e.exit(i),s=d===40?41:d,u):t(d)}function u(d){return d===s?(e.enter(i),e.consume(d),e.exit(i),e.exit(r),n):(e.enter(o),l(d))}function l(d){return d===s?(e.exit(o),u(s)):d===null?t(d):w(d)?(e.enter("lineEnding"),e.consume(d),e.exit("lineEnding"),P(e,l,"linePrefix")):(e.enter("chunkString",{contentType:"string"}),c(d))}function c(d){return d===s||d===null||w(d)?(e.exit("chunkString"),l(d)):(e.consume(d),d===92?p:c)}function p(d){return d===s||d===92?(e.consume(d),c):c(d)}}function be(e,n){let t;return r;function r(i){return w(i)?(e.enter("lineEnding"),e.consume(i),e.exit("lineEnding"),t=!0,r):I(i)?P(e,r,t?"linePrefix":"lineSuffix")(i):n(i)}}var Ot={name:"definition",tokenize:wo},ko={partial:!0,tokenize:bo};function wo(e,n,t){let r=this,i;return o;function o(f){return e.enter("definition"),s(f)}function s(f){return ht.call(r,e,a,t,"definitionLabel","definitionLabelMarker","definitionLabelString")(f)}function a(f){return i=fe(r.sliceSerialize(r.events[r.events.length-1][1]).slice(1,-1)),f===58?(e.enter("definitionMarker"),e.consume(f),e.exit("definitionMarker"),u):t(f)}function u(f){return V(f)?be(e,l)(f):l(f)}function l(f){return dt(e,c,t,"definitionDestination","definitionDestinationLiteral","definitionDestinationLiteralMarker","definitionDestinationRaw","definitionDestinationString")(f)}function c(f){return e.attempt(ko,p,p)(f)}function p(f){return I(f)?P(e,d,"whitespace")(f):d(f)}function d(f){return f===null||w(f)?(e.exit("definition"),r.parser.defined.push(i),n(f)):t(f)}}function bo(e,n,t){return r;function r(a){return V(a)?be(e,i)(a):t(a)}function i(a){return mt(e,o,t,"definitionTitle","definitionTitleMarker","definitionTitleString")(a)}function o(a){return I(a)?P(e,s,"whitespace")(a):s(a)}function s(a){return a===null||w(a)?n(a):t(a)}}var Dt={name:"hardBreakEscape",tokenize:So};function So(e,n,t){return r;function r(o){return e.enter("hardBreakEscape"),e.consume(o),i}function i(o){return w(o)?(e.exit("hardBreakEscape"),n(o)):t(o)}}var Ht={name:"headingAtx",resolve:Co,tokenize:To};function Co(e,n){let t=e.length-2,r=3,i,o;return e[r][1].type==="whitespace"&&(r+=2),t-2>r&&e[t][1].type==="whitespace"&&(t-=2),e[t][1].type==="atxHeadingSequence"&&(r===t-1||t-4>r&&e[t-2][1].type==="whitespace")&&(t-=r+1===t?2:4),t>r&&(i={type:"atxHeadingText",start:e[r][1].start,end:e[t][1].end},o={type:"chunkText",start:e[r][1].start,end:e[t][1].end,contentType:"text"},W(e,r,t-r+1,[["enter",i,n],["enter",o,n],["exit",o,n],["exit",i,n]])),e}function To(e,n,t){let r=0;return i;function i(c){return e.enter("atxHeading"),o(c)}function o(c){return e.enter("atxHeadingSequence"),s(c)}function s(c){return c===35&&r++<6?(e.consume(c),s):c===null||V(c)?(e.exit("atxHeadingSequence"),a(c)):t(c)}function a(c){return c===35?(e.enter("atxHeadingSequence"),u(c)):c===null||w(c)?(e.exit("atxHeading"),n(c)):I(c)?P(e,a,"whitespace")(c):(e.enter("atxHeadingText"),l(c))}function u(c){return c===35?(e.consume(c),u):(e.exit("atxHeadingSequence"),a(c))}function l(c){return c===null||c===35||V(c)?(e.exit("atxHeadingText"),a(c)):(e.consume(c),l)}}var Xn=["address","article","aside","base","basefont","blockquote","body","caption","center","col","colgroup","dd","details","dialog","dir","div","dl","dt","fieldset","figcaption","figure","footer","form","frame","frameset","h1","h2","h3","h4","h5","h6","head","header","hr","html","iframe","legend","li","link","main","menu","menuitem","nav","noframes","ol","optgroup","option","p","param","search","section","summary","table","tbody","td","tfoot","th","thead","title","tr","track","ul"],Vt=["pre","script","style","textarea"];var jt={concrete:!0,name:"htmlFlow",resolveTo:Po,tokenize:Ao},Io={partial:!0,tokenize:vo},Eo={partial:!0,tokenize:Lo};function Po(e){let n=e.length;for(;n--&&!(e[n][0]==="enter"&&e[n][1].type==="htmlFlow"););return n>1&&e[n-2][1].type==="linePrefix"&&(e[n][1].start=e[n-2][1].start,e[n+1][1].start=e[n-2][1].start,e.splice(n-2,2)),e}function Ao(e,n,t){let r=this,i,o,s,a,u;return l;function l(m){return c(m)}function c(m){return e.enter("htmlFlow"),e.enter("htmlFlowData"),e.consume(m),p}function p(m){return m===33?(e.consume(m),d):m===47?(e.consume(m),o=!0,S):m===63?(e.consume(m),i=3,r.interrupt?n:h):J(m)?(e.consume(m),s=String.fromCharCode(m),L):t(m)}function d(m){return m===45?(e.consume(m),i=2,f):m===91?(e.consume(m),i=5,a=0,b):J(m)?(e.consume(m),i=4,r.interrupt?n:h):t(m)}function f(m){return m===45?(e.consume(m),r.interrupt?n:h):t(m)}function b(m){let Z="CDATA[";return m===Z.charCodeAt(a++)?(e.consume(m),a===Z.length?r.interrupt?n:F:b):t(m)}function S(m){return J(m)?(e.consume(m),s=String.fromCharCode(m),L):t(m)}function L(m){if(m===null||m===47||m===62||V(m)){let Z=m===47,xe=s.toLowerCase();return!Z&&!o&&Vt.includes(xe)?(i=1,r.interrupt?n(m):F(m)):Xn.includes(s.toLowerCase())?(i=6,Z?(e.consume(m),k):r.interrupt?n(m):F(m)):(i=7,r.interrupt&&!r.parser.lazy[r.now().line]?t(m):o?R(m):C(m))}return m===45||K(m)?(e.consume(m),s+=String.fromCharCode(m),L):t(m)}function k(m){return m===62?(e.consume(m),r.interrupt?n:F):t(m)}function R(m){return I(m)?(e.consume(m),R):O(m)}function C(m){return m===47?(e.consume(m),O):m===58||m===95||J(m)?(e.consume(m),_):I(m)?(e.consume(m),C):O(m)}function _(m){return m===45||m===46||m===58||m===95||K(m)?(e.consume(m),_):D(m)}function D(m){return m===61?(e.consume(m),x):I(m)?(e.consume(m),D):C(m)}function x(m){return m===null||m===60||m===61||m===62||m===96?t(m):m===34||m===39?(e.consume(m),u=m,B):I(m)?(e.consume(m),x):j(m)}function B(m){return m===u?(e.consume(m),u=null,z):m===null||w(m)?t(m):(e.consume(m),B)}function j(m){return m===null||m===34||m===39||m===47||m===60||m===61||m===62||m===96||V(m)?D(m):(e.consume(m),j)}function z(m){return m===47||m===62||I(m)?C(m):t(m)}function O(m){return m===62?(e.consume(m),te):t(m)}function te(m){return m===null||w(m)?F(m):I(m)?(e.consume(m),te):t(m)}function F(m){return m===45&&i===2?(e.consume(m),H):m===60&&i===1?(e.consume(m),q):m===62&&i===4?(e.consume(m),ne):m===63&&i===3?(e.consume(m),h):m===93&&i===5?(e.consume(m),se):w(m)&&(i===6||i===7)?(e.exit("htmlFlowData"),e.check(Io,ae,T)(m)):m===null||w(m)?(e.exit("htmlFlowData"),T(m)):(e.consume(m),F)}function T(m){return e.check(Eo,v,ae)(m)}function v(m){return e.enter("lineEnding"),e.consume(m),e.exit("lineEnding"),A}function A(m){return m===null||w(m)?T(m):(e.enter("htmlFlowData"),F(m))}function H(m){return m===45?(e.consume(m),h):F(m)}function q(m){return m===47?(e.consume(m),s="",re):F(m)}function re(m){if(m===62){let Z=s.toLowerCase();return Vt.includes(Z)?(e.consume(m),ne):F(m)}return J(m)&&s.length<8?(e.consume(m),s+=String.fromCharCode(m),re):F(m)}function se(m){return m===93?(e.consume(m),h):F(m)}function h(m){return m===62?(e.consume(m),ne):m===45&&i===2?(e.consume(m),h):F(m)}function ne(m){return m===null||w(m)?(e.exit("htmlFlowData"),ae(m)):(e.consume(m),ne)}function ae(m){return e.exit("htmlFlow"),n(m)}}function Lo(e,n,t){let r=this;return i;function i(s){return w(s)?(e.enter("lineEnding"),e.consume(s),e.exit("lineEnding"),o):t(s)}function o(s){return r.parser.lazy[r.now().line]?t(s):n(s)}}function vo(e,n,t){return r;function r(i){return e.enter("lineEnding"),e.consume(i),e.exit("lineEnding"),e.attempt(he,n,t)}}var qt={name:"htmlText",tokenize:Mo};function Mo(e,n,t){let r=this,i,o,s;return a;function a(h){return e.enter("htmlText"),e.enter("htmlTextData"),e.consume(h),u}function u(h){return h===33?(e.consume(h),l):h===47?(e.consume(h),D):h===63?(e.consume(h),C):J(h)?(e.consume(h),j):t(h)}function l(h){return h===45?(e.consume(h),c):h===91?(e.consume(h),o=0,b):J(h)?(e.consume(h),R):t(h)}function c(h){return h===45?(e.consume(h),f):t(h)}function p(h){return h===null?t(h):h===45?(e.consume(h),d):w(h)?(s=p,q(h)):(e.consume(h),p)}function d(h){return h===45?(e.consume(h),f):p(h)}function f(h){return h===62?H(h):h===45?d(h):p(h)}function b(h){let ne="CDATA[";return h===ne.charCodeAt(o++)?(e.consume(h),o===ne.length?S:b):t(h)}function S(h){return h===null?t(h):h===93?(e.consume(h),L):w(h)?(s=S,q(h)):(e.consume(h),S)}function L(h){return h===93?(e.consume(h),k):S(h)}function k(h){return h===62?H(h):h===93?(e.consume(h),k):S(h)}function R(h){return h===null||h===62?H(h):w(h)?(s=R,q(h)):(e.consume(h),R)}function C(h){return h===null?t(h):h===63?(e.consume(h),_):w(h)?(s=C,q(h)):(e.consume(h),C)}function _(h){return h===62?H(h):C(h)}function D(h){return J(h)?(e.consume(h),x):t(h)}function x(h){return h===45||K(h)?(e.consume(h),x):B(h)}function B(h){return w(h)?(s=B,q(h)):I(h)?(e.consume(h),B):H(h)}function j(h){return h===45||K(h)?(e.consume(h),j):h===47||h===62||V(h)?z(h):t(h)}function z(h){return h===47?(e.consume(h),H):h===58||h===95||J(h)?(e.consume(h),O):w(h)?(s=z,q(h)):I(h)?(e.consume(h),z):H(h)}function O(h){return h===45||h===46||h===58||h===95||K(h)?(e.consume(h),O):te(h)}function te(h){return h===61?(e.consume(h),F):w(h)?(s=te,q(h)):I(h)?(e.consume(h),te):z(h)}function F(h){return h===null||h===60||h===61||h===62||h===96?t(h):h===34||h===39?(e.consume(h),i=h,T):w(h)?(s=F,q(h)):I(h)?(e.consume(h),F):(e.consume(h),v)}function T(h){return h===i?(e.consume(h),i=void 0,A):h===null?t(h):w(h)?(s=T,q(h)):(e.consume(h),T)}function v(h){return h===null||h===34||h===39||h===60||h===61||h===96?t(h):h===47||h===62||V(h)?z(h):(e.consume(h),v)}function A(h){return h===47||h===62||V(h)?z(h):t(h)}function H(h){return h===62?(e.consume(h),e.exit("htmlTextData"),e.exit("htmlText"),n):t(h)}function q(h){return e.exit("htmlTextData"),e.enter("lineEnding"),e.consume(h),e.exit("lineEnding"),re}function re(h){return I(h)?P(e,se,"linePrefix",r.parser.constructs.disable.null.includes("codeIndented")?void 0:4)(h):se(h)}function se(h){return e.enter("htmlTextData"),s(h)}}var Se={name:"labelEnd",resolveAll:Bo,resolveTo:Ro,tokenize:_o},zo={tokenize:Oo},Fo={tokenize:Do},No={tokenize:Ho};function Bo(e){let n=-1,t=[];for(;++n<e.length;){let r=e[n][1];if(t.push(e[n]),r.type==="labelImage"||r.type==="labelLink"||r.type==="labelEnd"){let i=r.type==="labelImage"?4:2;r.type="data",n+=i}}return e.length!==t.length&&W(e,0,e.length,t),e}function Ro(e,n){let t=e.length,r=0,i,o,s,a;for(;t--;)if(i=e[t][1],o){if(i.type==="link"||i.type==="labelLink"&&i._inactive)break;e[t][0]==="enter"&&i.type==="labelLink"&&(i._inactive=!0)}else if(s){if(e[t][0]==="enter"&&(i.type==="labelImage"||i.type==="labelLink")&&!i._balanced&&(o=t,i.type!=="labelLink")){r=2;break}}else i.type==="labelEnd"&&(s=t);let u={type:e[o][1].type==="labelLink"?"link":"image",start:{...e[o][1].start},end:{...e[e.length-1][1].end}},l={type:"label",start:{...e[o][1].start},end:{...e[s][1].end}},c={type:"labelText",start:{...e[o+r+2][1].end},end:{...e[s-2][1].start}};return a=[["enter",u,n],["enter",l,n]],a=Y(a,e.slice(o+1,o+r+3)),a=Y(a,[["enter",c,n]]),a=Y(a,ze(n.parser.constructs.insideSpan.null,e.slice(o+r+4,s-3),n)),a=Y(a,[["exit",c,n],e[s-2],e[s-1],["exit",l,n]]),a=Y(a,e.slice(s+1)),a=Y(a,[["exit",u,n]]),W(e,o,e.length,a),e}function _o(e,n,t){let r=this,i=r.events.length,o,s;for(;i--;)if((r.events[i][1].type==="labelImage"||r.events[i][1].type==="labelLink")&&!r.events[i][1]._balanced){o=r.events[i][1];break}return a;function a(d){return o?o._inactive?p(d):(s=r.parser.defined.includes(fe(r.sliceSerialize({start:o.end,end:r.now()}))),e.enter("labelEnd"),e.enter("labelMarker"),e.consume(d),e.exit("labelMarker"),e.exit("labelEnd"),u):t(d)}function u(d){return d===40?e.attempt(zo,c,s?c:p)(d):d===91?e.attempt(Fo,c,s?l:p)(d):s?c(d):p(d)}function l(d){return e.attempt(No,c,p)(d)}function c(d){return n(d)}function p(d){return o._balanced=!0,t(d)}}function Oo(e,n,t){return r;function r(p){return e.enter("resource"),e.enter("resourceMarker"),e.consume(p),e.exit("resourceMarker"),i}function i(p){return V(p)?be(e,o)(p):o(p)}function o(p){return p===41?c(p):dt(e,s,a,"resourceDestination","resourceDestinationLiteral","resourceDestinationLiteralMarker","resourceDestinationRaw","resourceDestinationString",32)(p)}function s(p){return V(p)?be(e,u)(p):c(p)}function a(p){return t(p)}function u(p){return p===34||p===39||p===40?mt(e,l,t,"resourceTitle","resourceTitleMarker","resourceTitleString")(p):c(p)}function l(p){return V(p)?be(e,c)(p):c(p)}function c(p){return p===41?(e.enter("resourceMarker"),e.consume(p),e.exit("resourceMarker"),e.exit("resource"),n):t(p)}}function Do(e,n,t){let r=this;return i;function i(a){return ht.call(r,e,o,s,"reference","referenceMarker","referenceString")(a)}function o(a){return r.parser.defined.includes(fe(r.sliceSerialize(r.events[r.events.length-1][1]).slice(1,-1)))?n(a):t(a)}function s(a){return t(a)}}function Ho(e,n,t){return r;function r(o){return e.enter("reference"),e.enter("referenceMarker"),e.consume(o),e.exit("referenceMarker"),i}function i(o){return o===93?(e.enter("referenceMarker"),e.consume(o),e.exit("referenceMarker"),e.exit("reference"),n):t(o)}}var Ut={name:"labelStartImage",resolveAll:Se.resolveAll,tokenize:Vo};function Vo(e,n,t){let r=this;return i;function i(a){return e.enter("labelImage"),e.enter("labelImageMarker"),e.consume(a),e.exit("labelImageMarker"),o}function o(a){return a===91?(e.enter("labelMarker"),e.consume(a),e.exit("labelMarker"),e.exit("labelImage"),s):t(a)}function s(a){return a===94&&"_hiddenFootnoteSupport"in r.parser.constructs?t(a):n(a)}}var Qt={name:"labelStartLink",resolveAll:Se.resolveAll,tokenize:jo};function jo(e,n,t){let r=this;return i;function i(s){return e.enter("labelLink"),e.enter("labelMarker"),e.consume(s),e.exit("labelMarker"),e.exit("labelLink"),o}function o(s){return s===94&&"_hiddenFootnoteSupport"in r.parser.constructs?t(s):n(s)}}var Ye={name:"lineEnding",tokenize:qo};function qo(e,n){return t;function t(r){return e.enter("lineEnding"),e.consume(r),e.exit("lineEnding"),P(e,n,"linePrefix")}}var Ce={name:"thematicBreak",tokenize:Uo};function Uo(e,n,t){let r=0,i;return o;function o(l){return e.enter("thematicBreak"),s(l)}function s(l){return i=l,a(l)}function a(l){return l===i?(e.enter("thematicBreakSequence"),u(l)):r>=3&&(l===null||w(l))?(e.exit("thematicBreak"),n(l)):t(l)}function u(l){return l===i?(e.consume(l),r++,u):(e.exit("thematicBreakSequence"),I(l)?P(e,a,"whitespace")(l):a(l))}}var $={continuation:{tokenize:$o},exit:Ko,name:"list",tokenize:Go},Qo={partial:!0,tokenize:Zo},Wo={partial:!0,tokenize:Yo};function Go(e,n,t){let r=this,i=r.events[r.events.length-1],o=i&&i[1].type==="linePrefix"?i[2].sliceSerialize(i[1],!0).length:0,s=0;return a;function a(f){let b=r.containerState.type||(f===42||f===43||f===45?"listUnordered":"listOrdered");if(b==="listUnordered"?!r.containerState.marker||f===r.containerState.marker:Qe(f)){if(r.containerState.type||(r.containerState.type=b,e.enter(b,{_container:!0})),b==="listUnordered")return e.enter("listItemPrefix"),f===42||f===45?e.check(Ce,t,l)(f):l(f);if(!r.interrupt||f===49)return e.enter("listItemPrefix"),e.enter("listItemValue"),u(f)}return t(f)}function u(f){return Qe(f)&&++s<10?(e.consume(f),u):(!r.interrupt||s<2)&&(r.containerState.marker?f===r.containerState.marker:f===41||f===46)?(e.exit("listItemValue"),l(f)):t(f)}function l(f){return e.enter("listItemMarker"),e.consume(f),e.exit("listItemMarker"),r.containerState.marker=r.containerState.marker||f,e.check(he,r.interrupt?t:c,e.attempt(Qo,d,p))}function c(f){return r.containerState.initialBlankLine=!0,o++,d(f)}function p(f){return I(f)?(e.enter("listItemPrefixWhitespace"),e.consume(f),e.exit("listItemPrefixWhitespace"),d):t(f)}function d(f){return r.containerState.size=o+r.sliceSerialize(e.exit("listItemPrefix"),!0).length,n(f)}}function $o(e,n,t){let r=this;return r.containerState._closeFlow=void 0,e.check(he,i,o);function i(a){return r.containerState.furtherBlankLines=r.containerState.furtherBlankLines||r.containerState.initialBlankLine,P(e,n,"listItemIndent",r.containerState.size+1)(a)}function o(a){return r.containerState.furtherBlankLines||!I(a)?(r.containerState.furtherBlankLines=void 0,r.containerState.initialBlankLine=void 0,s(a)):(r.containerState.furtherBlankLines=void 0,r.containerState.initialBlankLine=void 0,e.attempt(Wo,n,s)(a))}function s(a){return r.containerState._closeFlow=!0,r.interrupt=void 0,P(e,e.attempt($,n,t),"linePrefix",r.parser.constructs.disable.null.includes("codeIndented")?void 0:4)(a)}}function Yo(e,n,t){let r=this;return P(e,i,"listItemIndent",r.containerState.size+1);function i(o){let s=r.events[r.events.length-1];return s&&s[1].type==="listItemIndent"&&s[2].sliceSerialize(s[1],!0).length===r.containerState.size?n(o):t(o)}}function Ko(e){e.exit(this.containerState.type)}function Zo(e,n,t){let r=this;return P(e,i,"listItemPrefixWhitespace",r.parser.constructs.disable.null.includes("codeIndented")?void 0:5);function i(o){let s=r.events[r.events.length-1];return!I(o)&&s&&s[1].type==="listItemPrefixWhitespace"?n(o):t(o)}}var gt={name:"setextUnderline",resolveTo:Xo,tokenize:Jo};function Xo(e,n){let t=e.length,r,i,o;for(;t--;)if(e[t][0]==="enter"){if(e[t][1].type==="content"){r=t;break}e[t][1].type==="paragraph"&&(i=t)}else e[t][1].type==="content"&&e.splice(t,1),!o&&e[t][1].type==="definition"&&(o=t);let s={type:"setextHeading",start:{...e[r][1].start},end:{...e[e.length-1][1].end}};return e[i][1].type="setextHeadingText",o?(e.splice(i,0,["enter",s,n]),e.splice(o+1,0,["exit",e[r][1],n]),e[r][1].end={...e[o][1].end}):e[r][1]=s,e.push(["exit",s,n]),e}function Jo(e,n,t){let r=this,i;return o;function o(l){let c=r.events.length,p;for(;c--;)if(r.events[c][1].type!=="lineEnding"&&r.events[c][1].type!=="linePrefix"&&r.events[c][1].type!=="content"){p=r.events[c][1].type==="paragraph";break}return!r.parser.lazy[r.now().line]&&(r.interrupt||p)?(e.enter("setextHeadingLine"),i=l,s(l)):t(l)}function s(l){return e.enter("setextHeadingLineSequence"),a(l)}function a(l){return l===i?(e.consume(l),a):(e.exit("setextHeadingLineSequence"),I(l)?P(e,u,"lineSuffix")(l):u(l))}function u(l){return l===null||w(l)?(e.exit("setextHeadingLine"),n(l)):t(l)}}var Jn={tokenize:es};function es(e){let n=this,t=e.attempt(he,r,e.attempt(this.parser.constructs.flowInitial,i,P(e,e.attempt(this.parser.constructs.flow,i,e.attempt(_t,i)),"linePrefix")));return t;function r(o){if(o===null){e.consume(o);return}return e.enter("lineEndingBlank"),e.consume(o),e.exit("lineEndingBlank"),n.currentConstruct=void 0,t}function i(o){if(o===null){e.consume(o);return}return e.enter("lineEnding"),e.consume(o),e.exit("lineEnding"),n.currentConstruct=void 0,t}}var er={resolveAll:ir()},tr=rr("string"),nr=rr("text");function rr(e){return{resolveAll:ir(e==="text"?ts:void 0),tokenize:n};function n(t){let r=this,i=this.parser.constructs[e],o=t.attempt(i,s,a);return s;function s(c){return l(c)?o(c):a(c)}function a(c){if(c===null){t.consume(c);return}return t.enter("data"),t.consume(c),u}function u(c){return l(c)?(t.exit("data"),o(c)):(t.consume(c),u)}function l(c){if(c===null)return!0;let p=i[c],d=-1;if(p)for(;++d<p.length;){let f=p[d];if(!f.previous||f.previous.call(r,r.previous))return!0}return!1}}}function ir(e){return n;function n(t,r){let i=-1,o;for(;++i<=t.length;)o===void 0?t[i]&&t[i][1].type==="data"&&(o=i,i++):(!t[i]||t[i][1].type!=="data")&&(i!==o+2&&(t[o][1].end=t[i-1][1].end,t.splice(o+2,i-o-2),i=o+2),o=void 0);return e?e(t,r):t}}function ts(e,n){let t=0;for(;++t<=e.length;)if((t===e.length||e[t][1].type==="lineEnding")&&e[t-1][1].type==="data"){let r=e[t-1][1],i=n.sliceStream(r),o=i.length,s=-1,a=0,u;for(;o--;){let l=i[o];if(typeof l=="string"){for(s=l.length;l.charCodeAt(s-1)===32;)a++,s--;if(s)break;s=-1}else if(l===-2)u=!0,a++;else if(l!==-1){o++;break}}if(n._contentTypeTextTrailing&&t===e.length&&(a=0),a){let l={type:t===e.length||u||a<2?"lineSuffix":"hardBreakTrailing",start:{_bufferIndex:o?s:r.start._bufferIndex+s,_index:r.start._index+o,line:r.end.line,column:r.end.column-a,offset:r.end.offset-a},end:{...r.end}};r.end={...l.start},r.start.offset===r.end.offset?Object.assign(r,l):(e.splice(t,0,["enter",l,n],["exit",l,n]),t+=2)}t++}return e}var Wt={};Nn(Wt,{attentionMarkers:()=>ls,contentInitial:()=>rs,disable:()=>cs,document:()=>ns,flow:()=>os,flowInitial:()=>is,insideSpan:()=>us,string:()=>ss,text:()=>as});var ns={42:$,43:$,45:$,48:$,49:$,50:$,51:$,52:$,53:$,54:$,55:$,56:$,57:$,62:at},rs={91:Ot},is={[-2]:Ge,[-1]:Ge,32:Ge},os={35:Ht,42:Ce,45:[gt,Ce],60:jt,61:gt,95:Ce,96:ct,126:ct},ss={38:lt,92:ut},as={[-5]:Ye,[-4]:Ye,[-3]:Ye,33:Ut,38:lt,42:We,60:[Bt,qt],91:Qt,92:[Dt,ut],93:Se,95:We,96:Rt},us={null:[We,er]},ls={null:[42,95]},cs={null:[]};function or(e,n,t){let r={_bufferIndex:-1,_index:0,line:t&&t.line||1,column:t&&t.column||1,offset:t&&t.offset||0},i={},o=[],s=[],a=[],u=!0,l={attempt:z(B),check:z(j),consume:_,enter:D,exit:x,interrupt:z(j,{interrupt:!0})},c={code:null,containerState:{},defineSkip:k,events:[],now:L,parser:e,previous:null,sliceSerialize:b,sliceStream:S,write:f},p=n.tokenize.call(c,l),d;return n.resolveAll&&o.push(n),c;function f(T){return s=Y(s,T),R(),s[s.length-1]!==null?[]:(O(n,0),c.events=ze(o,c.events,c),c.events)}function b(T,v){return ps(S(T),v)}function S(T){return fs(s,T)}function L(){let{_bufferIndex:T,_index:v,line:A,column:H,offset:q}=r;return{_bufferIndex:T,_index:v,line:A,column:H,offset:q}}function k(T){i[T.line]=T.column,F()}function R(){let T;for(;r._index<s.length;){let v=s[r._index];if(typeof v=="string")for(T=r._index,r._bufferIndex<0&&(r._bufferIndex=0);r._index===T&&r._bufferIndex<v.length;)C(v.charCodeAt(r._bufferIndex));else C(v)}}function C(T){u=void 0,d=T,p=p(T)}function _(T){w(T)?(r.line++,r.column=1,r.offset+=T===-3?2:1,F()):T!==-1&&(r.column++,r.offset++),r._bufferIndex<0?r._index++:(r._bufferIndex++,r._bufferIndex===s[r._index].length&&(r._bufferIndex=-1,r._index++)),c.previous=T,u=!0}function D(T,v){let A=v||{};return A.type=T,A.start=L(),c.events.push(["enter",A,c]),a.push(A),A}function x(T){let v=a.pop();return v.end=L(),c.events.push(["exit",v,c]),v}function B(T,v){O(T,v.from)}function j(T,v){v.restore()}function z(T,v){return A;function A(H,q,re){let se,h,ne,ae;return Array.isArray(H)?Z(H):"tokenize"in H?Z([H]):m(H);function m(Q){return He;function He(ue){let ye=ue!==null&&Q[ue],Ee=ue!==null&&Q.null,Nt=[...Array.isArray(ye)?ye:ye?[ye]:[],...Array.isArray(Ee)?Ee:Ee?[Ee]:[]];return Z(Nt)(ue)}}function Z(Q){return se=Q,h=0,Q.length===0?re:xe(Q[h])}function xe(Q){return He;function He(ue){return ae=te(),ne=Q,Q.partial||(c.currentConstruct=Q),Q.name&&c.parser.constructs.disable.null.includes(Q.name)?rt(ue):Q.tokenize.call(v?Object.assign(Object.create(c),v):c,l,Ft,rt)(ue)}}function Ft(Q){return u=!0,T(ne,ae),q}function rt(Q){return u=!0,ae.restore(),++h<se.length?xe(se[h]):re}}}function O(T,v){T.resolveAll&&!o.includes(T)&&o.push(T),T.resolve&&W(c.events,v,c.events.length-v,T.resolve(c.events.slice(v),c)),T.resolveTo&&(c.events=T.resolveTo(c.events,c))}function te(){let T=L(),v=c.previous,A=c.currentConstruct,H=c.events.length,q=Array.from(a);return{from:H,restore:re};function re(){r=T,c.previous=v,c.currentConstruct=A,c.events.length=H,a=q,F()}}function F(){r.line in i&&r.column<2&&(r.column=i[r.line],r.offset+=i[r.line]-1)}}function fs(e,n){let t=n.start._index,r=n.start._bufferIndex,i=n.end._index,o=n.end._bufferIndex,s;if(t===i)s=[e[t].slice(r,o)];else{if(s=e.slice(t,i),r>-1){let a=s[0];typeof a=="string"?s[0]=a.slice(r):s.shift()}o>0&&s.push(e[i].slice(0,o))}return s}function ps(e,n){let t=-1,r=[],i;for(;++t<e.length;){let o=e[t],s;if(typeof o=="string")s=o;else switch(o){case-5:{s="\r";break}case-4:{s=`
`;break}case-3:{s=`\r
`;break}case-2:{s=n?" ":"	";break}case-1:{if(!n&&i)continue;s=" ";break}default:s=String.fromCharCode(o)}i=o===-2,r.push(s)}return r.join("")}function Gt(e){let r={constructs:Vn([Wt,...(e||{}).extensions||[]]),content:i(Gn),defined:[],document:i(Yn),flow:i(Jn),lazy:{},string:i(tr),text:i(nr)};return r;function i(o){return s;function s(a){return or(r,o,a)}}}function $t(e){for(;!pt(e););return e}var sr=/[\0\t\n\r]/g;function Yt(){let e=1,n="",t=!0,r;return i;function i(o,s,a){let u=[],l,c,p,d,f;for(o=n+(typeof o=="string"?o.toString():new TextDecoder(s||void 0).decode(o)),p=0,n="",t&&(o.charCodeAt(0)===65279&&p++,t=void 0);p<o.length;){if(sr.lastIndex=p,l=sr.exec(o),d=l&&l.index!==void 0?l.index:o.length,f=o.charCodeAt(d),!l){n=o.slice(p);break}if(f===10&&p===d&&r)u.push(-3),r=void 0;else switch(r&&(u.push(-5),r=void 0),p<d&&(u.push(o.slice(p,d)),e+=d-p),f){case 0:{u.push(65533),e++;break}case 9:{for(c=Math.ceil(e/4)*4,u.push(-2);e++<c;)u.push(-1);break}case 10:{u.push(-4),e=1;break}default:r=!0,e=1}p=d+1}return a&&(r&&u.push(-5),n&&u.push(n),u.push(null)),u}}var ds=/\\([!-/:-@[-`{-~])|&(#(?:\d{1,7}|x[\da-f]{1,6})|[\da-z]{1,31});/gi;function xt(e){return e.replace(ds,hs)}function hs(e,n,t){if(n)return n;if(t.charCodeAt(0)===35){let i=t.charCodeAt(1),o=i===120||i===88;return st(t.slice(o?2:1),o?16:10)}return ve(t)||e}function me(e){return!e||typeof e!="object"?"":"position"in e||"type"in e?ar(e.position):"start"in e||"end"in e?ar(e):"line"in e||"column"in e?Kt(e):""}function Kt(e){return ur(e&&e.line)+":"+ur(e&&e.column)}function ar(e){return Kt(e&&e.start)+"-"+Kt(e&&e.end)}function ur(e){return e&&typeof e=="number"?e:1}var cr={}.hasOwnProperty;function Zt(e,n,t){return typeof n!="string"&&(t=n,n=void 0),ms(t)($t(Gt(t).document().write(Yt()(e,n,!0))))}function ms(e){let n={transforms:[],canContainEols:["emphasis","fragment","heading","paragraph","strong"],enter:{autolink:o(zn),autolinkProtocol:z,autolinkEmail:z,atxHeading:o(Ln),blockQuote:o(ue),characterEscape:z,characterReference:z,codeFenced:o(ye),codeFencedFenceInfo:s,codeFencedFenceMeta:s,codeIndented:o(ye,s),codeText:o(Ee,s),codeTextData:z,data:z,codeFlowValue:z,definition:o(Nt),definitionDestinationString:s,definitionLabelString:s,definitionTitleString:s,emphasis:o(Ai),hardBreakEscape:o(vn),hardBreakTrailing:o(vn),htmlFlow:o(Mn,s),htmlFlowData:z,htmlText:o(Mn,s),htmlTextData:z,image:o(Li),label:s,link:o(zn),listItem:o(vi),listItemValue:d,listOrdered:o(Fn,p),listUnordered:o(Fn),paragraph:o(Mi),reference:m,referenceString:s,resourceDestinationString:s,resourceTitleString:s,setextHeading:o(Ln),strong:o(zi),thematicBreak:o(Ni)},exit:{atxHeading:u(),atxHeadingSequence:D,autolink:u(),autolinkEmail:He,autolinkProtocol:Q,blockQuote:u(),characterEscapeValue:O,characterReferenceMarkerHexadecimal:xe,characterReferenceMarkerNumeric:xe,characterReferenceValue:Ft,characterReference:rt,codeFenced:u(L),codeFencedFence:S,codeFencedFenceInfo:f,codeFencedFenceMeta:b,codeFlowValue:O,codeIndented:u(k),codeText:u(A),codeTextData:O,data:O,definition:u(),definitionDestinationString:_,definitionLabelString:R,definitionTitleString:C,emphasis:u(),hardBreakEscape:u(F),hardBreakTrailing:u(F),htmlFlow:u(T),htmlFlowData:O,htmlText:u(v),htmlTextData:O,image:u(q),label:se,labelText:re,lineEnding:te,link:u(H),listItem:u(),listOrdered:u(),listUnordered:u(),paragraph:u(),referenceString:Z,resourceDestinationString:h,resourceTitleString:ne,resource:ae,setextHeading:u(j),setextHeadingLineSequence:B,setextHeadingText:x,strong:u(),thematicBreak:u()}};fr(n,(e||{}).mdastExtensions||[]);let t={};return r;function r(g){let y={type:"root",children:[]},E={stack:[y],tokenStack:[],config:n,enter:a,exit:l,buffer:s,resume:c,data:t},M=[],N=-1;for(;++N<g.length;)if(g[N][1].type==="listOrdered"||g[N][1].type==="listUnordered")if(g[N][0]==="enter")M.push(N);else{let ie=M.pop();N=i(g,ie,N)}for(N=-1;++N<g.length;){let ie=n[g[N][0]];cr.call(ie,g[N][1].type)&&ie[g[N][1].type].call(Object.assign({sliceSerialize:g[N][2].sliceSerialize},E),g[N][1])}if(E.tokenStack.length>0){let ie=E.tokenStack[E.tokenStack.length-1];(ie[1]||lr).call(E,void 0,ie[0])}for(y.position={start:ge(g.length>0?g[0][1].start:{line:1,column:1,offset:0}),end:ge(g.length>0?g[g.length-2][1].end:{line:1,column:1,offset:0})},N=-1;++N<n.transforms.length;)y=n.transforms[N](y)||y;return y}function i(g,y,E){let M=y-1,N=-1,ie=!1,ke,le,Ve,je;for(;++M<=E;){let X=g[M];switch(X[1].type){case"listUnordered":case"listOrdered":case"blockQuote":{X[0]==="enter"?N++:N--,je=void 0;break}case"lineEndingBlank":{X[0]==="enter"&&(ke&&!je&&!N&&!Ve&&(Ve=M),je=void 0);break}case"linePrefix":case"listItemValue":case"listItemMarker":case"listItemPrefix":case"listItemPrefixWhitespace":break;default:je=void 0}if(!N&&X[0]==="enter"&&X[1].type==="listItemPrefix"||N===-1&&X[0]==="exit"&&(X[1].type==="listUnordered"||X[1].type==="listOrdered")){if(ke){let Pe=M;for(le=void 0;Pe--;){let ce=g[Pe];if(ce[1].type==="lineEnding"||ce[1].type==="lineEndingBlank"){if(ce[0]==="exit")continue;le&&(g[le][1].type="lineEndingBlank",ie=!0),ce[1].type="lineEnding",le=Pe}else if(!(ce[1].type==="linePrefix"||ce[1].type==="blockQuotePrefix"||ce[1].type==="blockQuotePrefixWhitespace"||ce[1].type==="blockQuoteMarker"||ce[1].type==="listItemIndent"))break}Ve&&(!le||Ve<le)&&(ke._spread=!0),ke.end=Object.assign({},le?g[le][1].start:X[1].end),g.splice(le||M,0,["exit",ke,X[2]]),M++,E++}if(X[1].type==="listItemPrefix"){let Pe={type:"listItem",_spread:!1,start:Object.assign({},X[1].start),end:void 0};ke=Pe,g.splice(M,0,["enter",Pe,X[2]]),M++,E++,Ve=void 0,je=!0}}}return g[y][1]._spread=ie,E}function o(g,y){return E;function E(M){a.call(this,g(M),M),y&&y.call(this,M)}}function s(){this.stack.push({type:"fragment",children:[]})}function a(g,y,E){this.stack[this.stack.length-1].children.push(g),this.stack.push(g),this.tokenStack.push([y,E||void 0]),g.position={start:ge(y.start),end:void 0}}function u(g){return y;function y(E){g&&g.call(this,E),l.call(this,E)}}function l(g,y){let E=this.stack.pop(),M=this.tokenStack.pop();if(M)M[0].type!==g.type&&(y?y.call(this,g,M[0]):(M[1]||lr).call(this,g,M[0]));else throw new Error("Cannot close `"+g.type+"` ("+me({start:g.start,end:g.end})+"): it\u2019s not open");E.position.end=ge(g.end)}function c(){return we(this.stack.pop())}function p(){this.data.expectingFirstListItemValue=!0}function d(g){if(this.data.expectingFirstListItemValue){let y=this.stack[this.stack.length-2];y.start=Number.parseInt(this.sliceSerialize(g),10),this.data.expectingFirstListItemValue=void 0}}function f(){let g=this.resume(),y=this.stack[this.stack.length-1];y.lang=g}function b(){let g=this.resume(),y=this.stack[this.stack.length-1];y.meta=g}function S(){this.data.flowCodeInside||(this.buffer(),this.data.flowCodeInside=!0)}function L(){let g=this.resume(),y=this.stack[this.stack.length-1];y.value=g.replace(/^(\r?\n|\r)|(\r?\n|\r)$/g,""),this.data.flowCodeInside=void 0}function k(){let g=this.resume(),y=this.stack[this.stack.length-1];y.value=g.replace(/(\r?\n|\r)$/g,"")}function R(g){let y=this.resume(),E=this.stack[this.stack.length-1];E.label=y,E.identifier=fe(this.sliceSerialize(g)).toLowerCase()}function C(){let g=this.resume(),y=this.stack[this.stack.length-1];y.title=g}function _(){let g=this.resume(),y=this.stack[this.stack.length-1];y.url=g}function D(g){let y=this.stack[this.stack.length-1];if(!y.depth){let E=this.sliceSerialize(g).length;y.depth=E}}function x(){this.data.setextHeadingSlurpLineEnding=!0}function B(g){let y=this.stack[this.stack.length-1];y.depth=this.sliceSerialize(g).codePointAt(0)===61?1:2}function j(){this.data.setextHeadingSlurpLineEnding=void 0}function z(g){let E=this.stack[this.stack.length-1].children,M=E[E.length-1];(!M||M.type!=="text")&&(M=Fi(),M.position={start:ge(g.start),end:void 0},E.push(M)),this.stack.push(M)}function O(g){let y=this.stack.pop();y.value+=this.sliceSerialize(g),y.position.end=ge(g.end)}function te(g){let y=this.stack[this.stack.length-1];if(this.data.atHardBreak){let E=y.children[y.children.length-1];E.position.end=ge(g.end),this.data.atHardBreak=void 0;return}!this.data.setextHeadingSlurpLineEnding&&n.canContainEols.includes(y.type)&&(z.call(this,g),O.call(this,g))}function F(){this.data.atHardBreak=!0}function T(){let g=this.resume(),y=this.stack[this.stack.length-1];y.value=g}function v(){let g=this.resume(),y=this.stack[this.stack.length-1];y.value=g}function A(){let g=this.resume(),y=this.stack[this.stack.length-1];y.value=g}function H(){let g=this.stack[this.stack.length-1];if(this.data.inReference){let y=this.data.referenceType||"shortcut";g.type+="Reference",g.referenceType=y,delete g.url,delete g.title}else delete g.identifier,delete g.label;this.data.referenceType=void 0}function q(){let g=this.stack[this.stack.length-1];if(this.data.inReference){let y=this.data.referenceType||"shortcut";g.type+="Reference",g.referenceType=y,delete g.url,delete g.title}else delete g.identifier,delete g.label;this.data.referenceType=void 0}function re(g){let y=this.sliceSerialize(g),E=this.stack[this.stack.length-2];E.label=xt(y),E.identifier=fe(y).toLowerCase()}function se(){let g=this.stack[this.stack.length-1],y=this.resume(),E=this.stack[this.stack.length-1];if(this.data.inReference=!0,E.type==="link"){let M=g.children;E.children=M}else E.alt=y}function h(){let g=this.resume(),y=this.stack[this.stack.length-1];y.url=g}function ne(){let g=this.resume(),y=this.stack[this.stack.length-1];y.title=g}function ae(){this.data.inReference=void 0}function m(){this.data.referenceType="collapsed"}function Z(g){let y=this.resume(),E=this.stack[this.stack.length-1];E.label=y,E.identifier=fe(this.sliceSerialize(g)).toLowerCase(),this.data.referenceType="full"}function xe(g){this.data.characterReferenceType=g.type}function Ft(g){let y=this.sliceSerialize(g),E=this.data.characterReferenceType,M;E?(M=st(y,E==="characterReferenceMarkerNumeric"?10:16),this.data.characterReferenceType=void 0):M=ve(y);let N=this.stack[this.stack.length-1];N.value+=M}function rt(g){let y=this.stack.pop();y.position.end=ge(g.end)}function Q(g){O.call(this,g);let y=this.stack[this.stack.length-1];y.url=this.sliceSerialize(g)}function He(g){O.call(this,g);let y=this.stack[this.stack.length-1];y.url="mailto:"+this.sliceSerialize(g)}function ue(){return{type:"blockquote",children:[]}}function ye(){return{type:"code",lang:null,meta:null,value:""}}function Ee(){return{type:"inlineCode",value:""}}function Nt(){return{type:"definition",identifier:"",label:null,title:null,url:""}}function Ai(){return{type:"emphasis",children:[]}}function Ln(){return{type:"heading",depth:0,children:[]}}function vn(){return{type:"break"}}function Mn(){return{type:"html",value:""}}function Li(){return{type:"image",title:null,url:"",alt:null}}function zn(){return{type:"link",title:null,url:"",children:[]}}function Fn(g){return{type:"list",ordered:g.type==="listOrdered",start:null,spread:g._spread,children:[]}}function vi(g){return{type:"listItem",spread:g._spread,checked:null,children:[]}}function Mi(){return{type:"paragraph",children:[]}}function zi(){return{type:"strong",children:[]}}function Fi(){return{type:"text",value:""}}function Ni(){return{type:"thematicBreak"}}}function ge(e){return{line:e.line,column:e.column,offset:e.offset}}function fr(e,n){let t=-1;for(;++t<n.length;){let r=n[t];Array.isArray(r)?fr(e,r):gs(e,r)}}function gs(e,n){let t;for(t in n)if(cr.call(n,t))switch(t){case"canContainEols":{let r=n[t];r&&e[t].push(...r);break}case"transforms":{let r=n[t];r&&e[t].push(...r);break}case"enter":case"exit":{let r=n[t];r&&Object.assign(e[t],r);break}}}function lr(e,n){throw e?new Error("Cannot close `"+e.type+"` ("+me({start:e.start,end:e.end})+"): a different token (`"+n.type+"`, "+me({start:n.start,end:n.end})+") is open"):new Error("Cannot close document, a token (`"+n.type+"`, "+me({start:n.start,end:n.end})+") is still open")}function yt(e){let n=this;n.parser=t;function t(r){return Zt(r,{...n.data("settings"),...e,extensions:n.data("micromarkExtensions")||[],mdastExtensions:n.data("fromMarkdownExtensions")||[]})}}var pr={}.hasOwnProperty;function dr(e,n){let t=n||{};function r(i,...o){let s=r.invalid,a=r.handlers;if(i&&pr.call(i,e)){let u=String(i[e]);s=pr.call(a,u)?a[u]:r.unknown}if(s)return s.call(this,i,...o)}return r.handlers=t.handlers||{},r.invalid=t.invalid,r.unknown=t.unknown,r}var xs={}.hasOwnProperty;function Xt(e,n){let t=-1,r;if(n.extensions)for(;++t<n.extensions.length;)Xt(e,n.extensions[t]);for(r in n)if(xs.call(n,r))switch(r){case"extensions":break;case"unsafe":{hr(e[r],n[r]);break}case"join":{hr(e[r],n[r]);break}case"handlers":{ys(e[r],n[r]);break}default:e.options[r]=n[r]}return e}function hr(e,n){n&&e.push(...n)}function ys(e,n){n&&Object.assign(e,n)}function mr(e,n,t,r){let i=t.enter("blockquote"),o=t.createTracker(r);o.move("> "),o.shift(2);let s=t.indentLines(t.containerFlow(e,o.current()),ks);return i(),s}function ks(e,n,t){return">"+(t?"":" ")+e}function kt(e,n){return gr(e,n.inConstruct,!0)&&!gr(e,n.notInConstruct,!1)}function gr(e,n,t){if(typeof n=="string"&&(n=[n]),!n||n.length===0)return t;let r=-1;for(;++r<n.length;)if(e.includes(n[r]))return!0;return!1}function Jt(e,n,t,r){let i=-1;for(;++i<t.unsafe.length;)if(t.unsafe[i].character===`
`&&kt(t.stack,t.unsafe[i]))return/[ \t]/.test(r.before)?"":" ";return`\\
`}function xr(e,n){let t=String(e),r=t.indexOf(n),i=r,o=0,s=0;if(typeof n!="string")throw new TypeError("Expected substring");for(;r!==-1;)r===i?++o>s&&(s=o):o=1,i=r+n.length,r=t.indexOf(n,i);return s}function Ke(e,n){return!!(n.options.fences===!1&&e.value&&!e.lang&&/[^ \r\n]/.test(e.value)&&!/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value))}function yr(e){let n=e.options.fence||"`";if(n!=="`"&&n!=="~")throw new Error("Cannot serialize code with `"+n+"` for `options.fence`, expected `` ` `` or `~`");return n}function kr(e,n,t,r){let i=yr(t),o=e.value||"",s=i==="`"?"GraveAccent":"Tilde";if(Ke(e,t)){let p=t.enter("codeIndented"),d=t.indentLines(o,ws);return p(),d}let a=t.createTracker(r),u=i.repeat(Math.max(xr(o,i)+1,3)),l=t.enter("codeFenced"),c=a.move(u);if(e.lang){let p=t.enter(`codeFencedLang${s}`);c+=a.move(t.safe(e.lang,{before:c,after:" ",encode:["`"],...a.current()})),p()}if(e.lang&&e.meta){let p=t.enter(`codeFencedMeta${s}`);c+=a.move(" "),c+=a.move(t.safe(e.meta,{before:c,after:`
`,encode:["`"],...a.current()})),p()}return c+=a.move(`
`),o&&(c+=a.move(o+`
`)),c+=a.move(u),l(),c}function ws(e,n,t){return(t?"":"    ")+e}function Fe(e){let n=e.options.quote||'"';if(n!=='"'&&n!=="'")throw new Error("Cannot serialize title with `"+n+"` for `options.quote`, expected `\"`, or `'`");return n}function wr(e,n,t,r){let i=Fe(t),o=i==='"'?"Quote":"Apostrophe",s=t.enter("definition"),a=t.enter("label"),u=t.createTracker(r),l=u.move("[");return l+=u.move(t.safe(t.associationId(e),{before:l,after:"]",...u.current()})),l+=u.move("]: "),a(),!e.url||/[\0- \u007F]/.test(e.url)?(a=t.enter("destinationLiteral"),l+=u.move("<"),l+=u.move(t.safe(e.url,{before:l,after:">",...u.current()})),l+=u.move(">")):(a=t.enter("destinationRaw"),l+=u.move(t.safe(e.url,{before:l,after:e.title?" ":`
`,...u.current()}))),a(),e.title&&(a=t.enter(`title${o}`),l+=u.move(" "+i),l+=u.move(t.safe(e.title,{before:l,after:i,...u.current()})),l+=u.move(i),a()),s(),l}function br(e){let n=e.options.emphasis||"*";if(n!=="*"&&n!=="_")throw new Error("Cannot serialize emphasis with `"+n+"` for `options.emphasis`, expected `*`, or `_`");return n}function ee(e){return"&#x"+e.toString(16).toUpperCase()+";"}function Ne(e,n,t){let r=Me(e),i=Me(n);return r===void 0?i===void 0?t==="_"?{inside:!0,outside:!0}:{inside:!1,outside:!1}:i===1?{inside:!0,outside:!0}:{inside:!1,outside:!0}:r===1?i===void 0?{inside:!1,outside:!1}:i===1?{inside:!0,outside:!0}:{inside:!1,outside:!1}:i===void 0?{inside:!1,outside:!1}:i===1?{inside:!0,outside:!1}:{inside:!1,outside:!1}}en.peek=bs;function en(e,n,t,r){let i=br(t),o=t.enter("emphasis"),s=t.createTracker(r),a=s.move(i),u=s.move(t.containerPhrasing(e,{after:i,before:a,...s.current()})),l=u.charCodeAt(0),c=Ne(r.before.charCodeAt(r.before.length-1),l,i);c.inside&&(u=ee(l)+u.slice(1));let p=u.charCodeAt(u.length-1),d=Ne(r.after.charCodeAt(0),p,i);d.inside&&(u=u.slice(0,-1)+ee(p));let f=s.move(i);return o(),t.attentionEncodeSurroundingInfo={after:d.outside,before:c.outside},a+u+f}function bs(e,n,t){return t.options.emphasis||"*"}var Be=(function(e){if(e==null)return Is;if(typeof e=="function")return wt(e);if(typeof e=="object")return Array.isArray(e)?Ss(e):Cs(e);if(typeof e=="string")return Ts(e);throw new Error("Expected function, string, or object as test")});function Ss(e){let n=[],t=-1;for(;++t<e.length;)n[t]=Be(e[t]);return wt(r);function r(...i){let o=-1;for(;++o<n.length;)if(n[o].apply(this,i))return!0;return!1}}function Cs(e){let n=e;return wt(t);function t(r){let i=r,o;for(o in e)if(i[o]!==n[o])return!1;return!0}}function Ts(e){return wt(n);function n(t){return t&&t.type===e}}function wt(e){return n;function n(t,r,i){return!!(Es(t)&&e.call(this,t,typeof r=="number"?r:void 0,i||void 0))}}function Is(){return!0}function Es(e){return e!==null&&typeof e=="object"&&"type"in e}var Sr=[],bt=!0,Te=!1,St="skip";function tn(e,n,t,r){let i;typeof n=="function"&&typeof t!="function"?(r=t,t=n):i=n;let o=Be(i),s=r?-1:1;a(e,void 0,[])();function a(u,l,c){let p=u&&typeof u=="object"?u:{};if(typeof p.type=="string"){let f=typeof p.tagName=="string"?p.tagName:typeof p.name=="string"?p.name:void 0;Object.defineProperty(d,"name",{value:"node ("+(u.type+(f?"<"+f+">":""))+")"})}return d;function d(){let f=Sr,b,S,L;if((!n||o(u,l,c[c.length-1]||void 0))&&(f=Ps(t(u,c)),f[0]===Te))return f;if("children"in u&&u.children){let k=u;if(k.children&&f[0]!==St)for(S=(r?k.children.length:-1)+s,L=c.concat(k);S>-1&&S<k.children.length;){let R=k.children[S];if(b=a(R,S,L)(),b[0]===Te)return b;S=typeof b[1]=="number"?b[1]:S+s}}return f}}}function Ps(e){return Array.isArray(e)?e:typeof e=="number"?[bt,e]:e==null?Sr:[e]}function nn(e,n,t,r){let i,o,s;typeof n=="function"&&typeof t!="function"?(o=void 0,s=n,i=t):(o=n,s=t,i=r),tn(e,o,a,i);function a(u,l){let c=l[l.length-1],p=c?c.children.indexOf(u):void 0;return s(u,p,c)}}function Ct(e,n){let t=!1;return nn(e,function(r){if("value"in r&&/\r?\n|\r/.test(r.value)||r.type==="break")return t=!0,Te}),!!((!e.depth||e.depth<3)&&we(e)&&(n.options.setext||t))}function Cr(e,n,t,r){let i=Math.max(Math.min(6,e.depth||1),1),o=t.createTracker(r);if(Ct(e,t)){let c=t.enter("headingSetext"),p=t.enter("phrasing"),d=t.containerPhrasing(e,{...o.current(),before:`
`,after:`
`});return p(),c(),d+`
`+(i===1?"=":"-").repeat(d.length-(Math.max(d.lastIndexOf("\r"),d.lastIndexOf(`
`))+1))}let s="#".repeat(i),a=t.enter("headingAtx"),u=t.enter("phrasing");o.move(s+" ");let l=t.containerPhrasing(e,{before:"# ",after:`
`,...o.current()});return/^[\t ]/.test(l)&&(l=ee(l.charCodeAt(0))+l.slice(1)),l=l?s+" "+l:s,t.options.closeAtx&&(l+=" "+s),u(),a(),l}rn.peek=As;function rn(e){return e.value||""}function As(){return"<"}on.peek=Ls;function on(e,n,t,r){let i=Fe(t),o=i==='"'?"Quote":"Apostrophe",s=t.enter("image"),a=t.enter("label"),u=t.createTracker(r),l=u.move("![");return l+=u.move(t.safe(e.alt,{before:l,after:"]",...u.current()})),l+=u.move("]("),a(),!e.url&&e.title||/[\0- \u007F]/.test(e.url)?(a=t.enter("destinationLiteral"),l+=u.move("<"),l+=u.move(t.safe(e.url,{before:l,after:">",...u.current()})),l+=u.move(">")):(a=t.enter("destinationRaw"),l+=u.move(t.safe(e.url,{before:l,after:e.title?" ":")",...u.current()}))),a(),e.title&&(a=t.enter(`title${o}`),l+=u.move(" "+i),l+=u.move(t.safe(e.title,{before:l,after:i,...u.current()})),l+=u.move(i),a()),l+=u.move(")"),s(),l}function Ls(){return"!"}sn.peek=vs;function sn(e,n,t,r){let i=e.referenceType,o=t.enter("imageReference"),s=t.enter("label"),a=t.createTracker(r),u=a.move("!["),l=t.safe(e.alt,{before:u,after:"]",...a.current()});u+=a.move(l+"]["),s();let c=t.stack;t.stack=[],s=t.enter("reference");let p=t.safe(t.associationId(e),{before:u,after:"]",...a.current()});return s(),t.stack=c,o(),i==="full"||!l||l!==p?u+=a.move(p+"]"):i==="shortcut"?u=u.slice(0,-1):u+=a.move("]"),u}function vs(){return"!"}an.peek=Ms;function an(e,n,t){let r=e.value||"",i="`",o=-1;for(;new RegExp("(^|[^`])"+i+"([^`]|$)").test(r);)i+="`";for(/[^ \r\n]/.test(r)&&(/^[ \r\n]/.test(r)&&/[ \r\n]$/.test(r)||/^`|`$/.test(r))&&(r=" "+r+" ");++o<t.unsafe.length;){let s=t.unsafe[o],a=t.compilePattern(s),u;if(s.atBreak)for(;u=a.exec(r);){let l=u.index;r.charCodeAt(l)===10&&r.charCodeAt(l-1)===13&&l--,r=r.slice(0,l)+" "+r.slice(u.index+1)}}return i+r+i}function Ms(){return"`"}function un(e,n){let t=we(e);return!!(!n.options.resourceLink&&e.url&&!e.title&&e.children&&e.children.length===1&&e.children[0].type==="text"&&(t===e.url||"mailto:"+t===e.url)&&/^[a-z][a-z+.-]+:/i.test(e.url)&&!/[\0- <>\u007F]/.test(e.url))}ln.peek=zs;function ln(e,n,t,r){let i=Fe(t),o=i==='"'?"Quote":"Apostrophe",s=t.createTracker(r),a,u;if(un(e,t)){let c=t.stack;t.stack=[],a=t.enter("autolink");let p=s.move("<");return p+=s.move(t.containerPhrasing(e,{before:p,after:">",...s.current()})),p+=s.move(">"),a(),t.stack=c,p}a=t.enter("link"),u=t.enter("label");let l=s.move("[");return l+=s.move(t.containerPhrasing(e,{before:l,after:"](",...s.current()})),l+=s.move("]("),u(),!e.url&&e.title||/[\0- \u007F]/.test(e.url)?(u=t.enter("destinationLiteral"),l+=s.move("<"),l+=s.move(t.safe(e.url,{before:l,after:">",...s.current()})),l+=s.move(">")):(u=t.enter("destinationRaw"),l+=s.move(t.safe(e.url,{before:l,after:e.title?" ":")",...s.current()}))),u(),e.title&&(u=t.enter(`title${o}`),l+=s.move(" "+i),l+=s.move(t.safe(e.title,{before:l,after:i,...s.current()})),l+=s.move(i),u()),l+=s.move(")"),a(),l}function zs(e,n,t){return un(e,t)?"<":"["}cn.peek=Fs;function cn(e,n,t,r){let i=e.referenceType,o=t.enter("linkReference"),s=t.enter("label"),a=t.createTracker(r),u=a.move("["),l=t.containerPhrasing(e,{before:u,after:"]",...a.current()});u+=a.move(l+"]["),s();let c=t.stack;t.stack=[],s=t.enter("reference");let p=t.safe(t.associationId(e),{before:u,after:"]",...a.current()});return s(),t.stack=c,o(),i==="full"||!l||l!==p?u+=a.move(p+"]"):i==="shortcut"?u=u.slice(0,-1):u+=a.move("]"),u}function Fs(){return"["}function Re(e){let n=e.options.bullet||"*";if(n!=="*"&&n!=="+"&&n!=="-")throw new Error("Cannot serialize items with `"+n+"` for `options.bullet`, expected `*`, `+`, or `-`");return n}function Tr(e){let n=Re(e),t=e.options.bulletOther;if(!t)return n==="*"?"-":"*";if(t!=="*"&&t!=="+"&&t!=="-")throw new Error("Cannot serialize items with `"+t+"` for `options.bulletOther`, expected `*`, `+`, or `-`");if(t===n)throw new Error("Expected `bullet` (`"+n+"`) and `bulletOther` (`"+t+"`) to be different");return t}function Ir(e){let n=e.options.bulletOrdered||".";if(n!=="."&&n!==")")throw new Error("Cannot serialize items with `"+n+"` for `options.bulletOrdered`, expected `.` or `)`");return n}function Tt(e){let n=e.options.rule||"*";if(n!=="*"&&n!=="-"&&n!=="_")throw new Error("Cannot serialize rules with `"+n+"` for `options.rule`, expected `*`, `-`, or `_`");return n}function Er(e,n,t,r){let i=t.enter("list"),o=t.bulletCurrent,s=e.ordered?Ir(t):Re(t),a=e.ordered?s==="."?")":".":Tr(t),u=n&&t.bulletLastUsed?s===t.bulletLastUsed:!1;if(!e.ordered){let c=e.children?e.children[0]:void 0;if((s==="*"||s==="-")&&c&&(!c.children||!c.children[0])&&t.stack[t.stack.length-1]==="list"&&t.stack[t.stack.length-2]==="listItem"&&t.stack[t.stack.length-3]==="list"&&t.stack[t.stack.length-4]==="listItem"&&t.indexStack[t.indexStack.length-1]===0&&t.indexStack[t.indexStack.length-2]===0&&t.indexStack[t.indexStack.length-3]===0&&(u=!0),Tt(t)===s&&c){let p=-1;for(;++p<e.children.length;){let d=e.children[p];if(d&&d.type==="listItem"&&d.children&&d.children[0]&&d.children[0].type==="thematicBreak"){u=!0;break}}}}u&&(s=a),t.bulletCurrent=s;let l=t.containerFlow(e,r);return t.bulletLastUsed=s,t.bulletCurrent=o,i(),l}function Pr(e){let n=e.options.listItemIndent||"one";if(n!=="tab"&&n!=="one"&&n!=="mixed")throw new Error("Cannot serialize items with `"+n+"` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`");return n}function Ar(e,n,t,r){let i=Pr(t),o=t.bulletCurrent||Re(t);n&&n.type==="list"&&n.ordered&&(o=(typeof n.start=="number"&&n.start>-1?n.start:1)+(t.options.incrementListMarker===!1?0:n.children.indexOf(e))+o);let s=o.length+1;(i==="tab"||i==="mixed"&&(n&&n.type==="list"&&n.spread||e.spread))&&(s=Math.ceil(s/4)*4);let a=t.createTracker(r);a.move(o+" ".repeat(s-o.length)),a.shift(s);let u=t.enter("listItem"),l=t.indentLines(t.containerFlow(e,a.current()),c);return u(),l;function c(p,d,f){return d?(f?"":" ".repeat(s))+p:(f?o:o+" ".repeat(s-o.length))+p}}function Lr(e,n,t,r){let i=t.enter("paragraph"),o=t.enter("phrasing"),s=t.containerPhrasing(e,r);return o(),i(),s}var fn=Be(["break","delete","emphasis","footnote","footnoteReference","image","imageReference","inlineCode","inlineMath","link","linkReference","mdxJsxTextElement","mdxTextExpression","strong","text","textDirective"]);function vr(e,n,t,r){return(e.children.some(function(s){return fn(s)})?t.containerPhrasing:t.containerFlow).call(t,e,r)}function Mr(e){let n=e.options.strong||"*";if(n!=="*"&&n!=="_")throw new Error("Cannot serialize strong with `"+n+"` for `options.strong`, expected `*`, or `_`");return n}pn.peek=Ns;function pn(e,n,t,r){let i=Mr(t),o=t.enter("strong"),s=t.createTracker(r),a=s.move(i+i),u=s.move(t.containerPhrasing(e,{after:i,before:a,...s.current()})),l=u.charCodeAt(0),c=Ne(r.before.charCodeAt(r.before.length-1),l,i);c.inside&&(u=ee(l)+u.slice(1));let p=u.charCodeAt(u.length-1),d=Ne(r.after.charCodeAt(0),p,i);d.inside&&(u=u.slice(0,-1)+ee(p));let f=s.move(i+i);return o(),t.attentionEncodeSurroundingInfo={after:d.outside,before:c.outside},a+u+f}function Ns(e,n,t){return t.options.strong||"*"}function zr(e,n,t,r){return t.safe(e.value,r)}function Fr(e){let n=e.options.ruleRepetition||3;if(n<3)throw new Error("Cannot serialize rules with repetition `"+n+"` for `options.ruleRepetition`, expected `3` or more");return n}function Nr(e,n,t){let r=(Tt(t)+(t.options.ruleSpaces?" ":"")).repeat(Fr(t));return t.options.ruleSpaces?r.slice(0,-1):r}var Br={blockquote:mr,break:Jt,code:kr,definition:wr,emphasis:en,hardBreak:Jt,heading:Cr,html:rn,image:on,imageReference:sn,inlineCode:an,link:ln,linkReference:cn,list:Er,listItem:Ar,paragraph:Lr,root:vr,strong:pn,text:zr,thematicBreak:Nr};var Rr=[Bs];function Bs(e,n,t,r){if(n.type==="code"&&Ke(n,r)&&(e.type==="list"||e.type===n.type&&Ke(e,r)))return!1;if("spread"in t&&typeof t.spread=="boolean")return e.type==="paragraph"&&(e.type===n.type||n.type==="definition"||n.type==="heading"&&Ct(n,r))?void 0:t.spread?1:0}var Ie=["autolink","destinationLiteral","destinationRaw","reference","titleQuote","titleApostrophe"],_r=[{character:"	",after:"[\\r\\n]",inConstruct:"phrasing"},{character:"	",before:"[\\r\\n]",inConstruct:"phrasing"},{character:"	",inConstruct:["codeFencedLangGraveAccent","codeFencedLangTilde"]},{character:"\r",inConstruct:["codeFencedLangGraveAccent","codeFencedLangTilde","codeFencedMetaGraveAccent","codeFencedMetaTilde","destinationLiteral","headingAtx"]},{character:`
`,inConstruct:["codeFencedLangGraveAccent","codeFencedLangTilde","codeFencedMetaGraveAccent","codeFencedMetaTilde","destinationLiteral","headingAtx"]},{character:" ",after:"[\\r\\n]",inConstruct:"phrasing"},{character:" ",before:"[\\r\\n]",inConstruct:"phrasing"},{character:" ",inConstruct:["codeFencedLangGraveAccent","codeFencedLangTilde"]},{character:"!",after:"\\[",inConstruct:"phrasing",notInConstruct:Ie},{character:'"',inConstruct:"titleQuote"},{atBreak:!0,character:"#"},{character:"#",inConstruct:"headingAtx",after:`(?:[\r
]|$)`},{character:"&",after:"[#A-Za-z]",inConstruct:"phrasing"},{character:"'",inConstruct:"titleApostrophe"},{character:"(",inConstruct:"destinationRaw"},{before:"\\]",character:"(",inConstruct:"phrasing",notInConstruct:Ie},{atBreak:!0,before:"\\d+",character:")"},{character:")",inConstruct:"destinationRaw"},{atBreak:!0,character:"*",after:`(?:[ 	\r
*])`},{character:"*",inConstruct:"phrasing",notInConstruct:Ie},{atBreak:!0,character:"+",after:`(?:[ 	\r
])`},{atBreak:!0,character:"-",after:`(?:[ 	\r
-])`},{atBreak:!0,before:"\\d+",character:".",after:`(?:[ 	\r
]|$)`},{atBreak:!0,character:"<",after:"[!/?A-Za-z]"},{character:"<",after:"[!/?A-Za-z]",inConstruct:"phrasing",notInConstruct:Ie},{character:"<",inConstruct:"destinationLiteral"},{atBreak:!0,character:"="},{atBreak:!0,character:">"},{character:">",inConstruct:"destinationLiteral"},{atBreak:!0,character:"["},{character:"[",inConstruct:"phrasing",notInConstruct:Ie},{character:"[",inConstruct:["label","reference"]},{character:"\\",after:"[\\r\\n]",inConstruct:"phrasing"},{character:"]",inConstruct:["label","reference"]},{atBreak:!0,character:"_"},{character:"_",inConstruct:"phrasing",notInConstruct:Ie},{atBreak:!0,character:"`"},{character:"`",inConstruct:["codeFencedLangGraveAccent","codeFencedMetaGraveAccent"]},{character:"`",inConstruct:"phrasing",notInConstruct:Ie},{atBreak:!0,character:"~"}];function Or(e){return e.label||!e.identifier?e.label||"":xt(e.identifier)}function Dr(e){if(!e._compiled){let n=(e.atBreak?"[\\r\\n][\\t ]*":"")+(e.before?"(?:"+e.before+")":"");e._compiled=new RegExp((n?"("+n+")":"")+(/[|\\{}()[\]^$+*?.-]/.test(e.character)?"\\":"")+e.character+(e.after?"(?:"+e.after+")":""),"g")}return e._compiled}function Hr(e,n,t){let r=n.indexStack,i=e.children||[],o=[],s=-1,a=t.before,u;r.push(-1);let l=n.createTracker(t);for(;++s<i.length;){let c=i[s],p;if(r[r.length-1]=s,s+1<i.length){let b=n.handle.handlers[i[s+1].type];b&&b.peek&&(b=b.peek),p=b?b(i[s+1],e,n,{before:"",after:"",...l.current()}).charAt(0):""}else p=t.after;o.length>0&&(a==="\r"||a===`
`)&&c.type==="html"&&(o[o.length-1]=o[o.length-1].replace(/(\r?\n|\r)$/," "),a=" ",l=n.createTracker(t),l.move(o.join("")));let d=n.handle(c,e,n,{...l.current(),after:p,before:a});u&&u===d.slice(0,1)&&(d=ee(u.charCodeAt(0))+d.slice(1));let f=n.attentionEncodeSurroundingInfo;n.attentionEncodeSurroundingInfo=void 0,u=void 0,f&&(o.length>0&&f.before&&a===o[o.length-1].slice(-1)&&(o[o.length-1]=o[o.length-1].slice(0,-1)+ee(a.charCodeAt(0))),f.after&&(u=p)),l.move(d),o.push(d),a=d.slice(-1)}return r.pop(),o.join("")}function Vr(e,n,t){let r=n.indexStack,i=e.children||[],o=n.createTracker(t),s=[],a=-1;for(r.push(-1);++a<i.length;){let u=i[a];r[r.length-1]=a,s.push(o.move(n.handle(u,e,n,{before:`
`,after:`
`,...o.current()}))),u.type!=="list"&&(n.bulletLastUsed=void 0),a<i.length-1&&s.push(o.move(Rs(u,i[a+1],e,n)))}return r.pop(),s.join("")}function Rs(e,n,t,r){let i=r.join.length;for(;i--;){let o=r.join[i](e,n,t,r);if(o===!0||o===1)break;if(typeof o=="number")return`
`.repeat(1+o);if(o===!1)return`

<!---->

`}return`

`}var _s=/\r?\n|\r/g;function jr(e,n){let t=[],r=0,i=0,o;for(;o=_s.exec(e);)s(e.slice(r,o.index)),t.push(o[0]),r=o.index+o[0].length,i++;return s(e.slice(r)),t.join("");function s(a){t.push(n(a,i,!a))}}function Ur(e,n,t){let r=(t.before||"")+(n||"")+(t.after||""),i=[],o=[],s={},a=-1;for(;++a<e.unsafe.length;){let c=e.unsafe[a];if(!kt(e.stack,c))continue;let p=e.compilePattern(c),d;for(;d=p.exec(r);){let f="before"in c||!!c.atBreak,b="after"in c,S=d.index+(f?d[1].length:0);i.includes(S)?(s[S].before&&!f&&(s[S].before=!1),s[S].after&&!b&&(s[S].after=!1)):(i.push(S),s[S]={before:f,after:b})}}i.sort(Os);let u=t.before?t.before.length:0,l=r.length-(t.after?t.after.length:0);for(a=-1;++a<i.length;){let c=i[a];c<u||c>=l||c+1<l&&i[a+1]===c+1&&s[c].after&&!s[c+1].before&&!s[c+1].after||i[a-1]===c-1&&s[c].before&&!s[c-1].before&&!s[c-1].after||(u!==c&&o.push(qr(r.slice(u,c),"\\")),u=c,/[!-/:-@[-`{-~]/.test(r.charAt(c))&&(!t.encode||!t.encode.includes(r.charAt(c)))?o.push("\\"):(o.push(ee(r.charCodeAt(c))),u++))}return o.push(qr(r.slice(u,l),t.after)),o.join("")}function Os(e,n){return e-n}function qr(e,n){let t=/\\(?=[!-/:-@[-`{-~])/g,r=[],i=[],o=e+n,s=-1,a=0,u;for(;u=t.exec(o);)r.push(u.index);for(;++s<r.length;)a!==r[s]&&i.push(e.slice(a,r[s])),i.push("\\"),a=r[s];return i.push(e.slice(a)),i.join("")}function Qr(e){let n=e||{},t=n.now||{},r=n.lineShift||0,i=t.line||1,o=t.column||1;return{move:u,current:s,shift:a};function s(){return{now:{line:i,column:o},lineShift:r}}function a(l){r+=l}function u(l){let c=l||"",p=c.split(/\r?\n|\r/g),d=p[p.length-1];return i+=p.length-1,o=p.length===1?o+d.length:1+d.length+r,c}}function dn(e,n){let t=n||{},r={associationId:Or,containerPhrasing:js,containerFlow:qs,createTracker:Qr,compilePattern:Dr,enter:o,handlers:{...Br},handle:void 0,indentLines:jr,indexStack:[],join:[...Rr],options:{},safe:Us,stack:[],unsafe:[..._r]};Xt(r,t),r.options.tightDefinitions&&r.join.push(Vs),r.handle=dr("type",{invalid:Ds,unknown:Hs,handlers:r.handlers});let i=r.handle(e,void 0,r,{before:`
`,after:`
`,now:{line:1,column:1},lineShift:0});return i&&i.charCodeAt(i.length-1)!==10&&i.charCodeAt(i.length-1)!==13&&(i+=`
`),i;function o(s){return r.stack.push(s),a;function a(){r.stack.pop()}}}function Ds(e){throw new Error("Cannot handle value `"+e+"`, expected node")}function Hs(e){let n=e;throw new Error("Cannot handle unknown node `"+n.type+"`")}function Vs(e,n){if(e.type==="definition"&&e.type===n.type)return 0}function js(e,n){return Hr(e,this,n)}function qs(e,n){return Vr(e,this,n)}function Us(e,n){return Ur(this,e,n)}function It(e){let n=this;n.compiler=t;function t(r){return dn(r,{...n.data("settings"),...e,extensions:n.data("toMarkdownExtensions")||[]})}}function hn(e){if(e)throw e}var At=Vi(ei(),1);function Ze(e){if(typeof e!="object"||e===null)return!1;let n=Object.getPrototypeOf(e);return(n===null||n===Object.prototype||Object.getPrototypeOf(n)===null)&&!(Symbol.toStringTag in e)&&!(Symbol.iterator in e)}function mn(){let e=[],n={run:t,use:r};return n;function t(...i){let o=-1,s=i.pop();if(typeof s!="function")throw new TypeError("Expected function as last argument, not "+s);a(null,...i);function a(u,...l){let c=e[++o],p=-1;if(u){s(u);return}for(;++p<i.length;)(l[p]===null||l[p]===void 0)&&(l[p]=i[p]);i=l,c?ti(c,a)(...l):s(null,...l)}}function r(i){if(typeof i!="function")throw new TypeError("Expected `middelware` to be a function, not "+i);return e.push(i),n}}function ti(e,n){let t;return r;function r(...s){let a=e.length>s.length,u;a&&s.push(i);try{u=e.apply(this,s)}catch(l){let c=l;if(a&&t)throw c;return i(c)}a||(u&&u.then&&typeof u.then=="function"?u.then(o,i):u instanceof Error?i(u):o(u))}function i(s,...a){t||(t=!0,n(s,...a))}function o(s){i(null,s)}}var U=class extends Error{constructor(n,t,r){super(),typeof t=="string"&&(r=t,t=void 0);let i="",o={},s=!1;if(t&&("line"in t&&"column"in t?o={place:t}:"start"in t&&"end"in t?o={place:t}:"type"in t?o={ancestors:[t],place:t.position}:o={...t}),typeof n=="string"?i=n:!o.cause&&n&&(s=!0,i=n.message,o.cause=n),!o.ruleId&&!o.source&&typeof r=="string"){let u=r.indexOf(":");u===-1?o.ruleId=r:(o.source=r.slice(0,u),o.ruleId=r.slice(u+1))}if(!o.place&&o.ancestors&&o.ancestors){let u=o.ancestors[o.ancestors.length-1];u&&(o.place=u.position)}let a=o.place&&"start"in o.place?o.place.start:o.place;this.ancestors=o.ancestors||void 0,this.cause=o.cause||void 0,this.column=a?a.column:void 0,this.fatal=void 0,this.file="",this.message=i,this.line=a?a.line:void 0,this.name=me(o.place)||"1:1",this.place=o.place||void 0,this.reason=this.message,this.ruleId=o.ruleId||void 0,this.source=o.source||void 0,this.stack=s&&o.cause&&typeof o.cause.stack=="string"?o.cause.stack:"",this.actual=void 0,this.expected=void 0,this.note=void 0,this.url=void 0}};U.prototype.file="";U.prototype.name="";U.prototype.reason="";U.prototype.message="";U.prototype.stack="";U.prototype.column=void 0;U.prototype.line=void 0;U.prototype.ancestors=void 0;U.prototype.cause=void 0;U.prototype.fatal=void 0;U.prototype.place=void 0;U.prototype.ruleId=void 0;U.prototype.source=void 0;var oe={basename:Qs,dirname:Ws,extname:Gs,join:$s,sep:"/"};function Qs(e,n){if(n!==void 0&&typeof n!="string")throw new TypeError('"ext" argument must be a string');Xe(e);let t=0,r=-1,i=e.length,o;if(n===void 0||n.length===0||n.length>e.length){for(;i--;)if(e.codePointAt(i)===47){if(o){t=i+1;break}}else r<0&&(o=!0,r=i+1);return r<0?"":e.slice(t,r)}if(n===e)return"";let s=-1,a=n.length-1;for(;i--;)if(e.codePointAt(i)===47){if(o){t=i+1;break}}else s<0&&(o=!0,s=i+1),a>-1&&(e.codePointAt(i)===n.codePointAt(a--)?a<0&&(r=i):(a=-1,r=s));return t===r?r=s:r<0&&(r=e.length),e.slice(t,r)}function Ws(e){if(Xe(e),e.length===0)return".";let n=-1,t=e.length,r;for(;--t;)if(e.codePointAt(t)===47){if(r){n=t;break}}else r||(r=!0);return n<0?e.codePointAt(0)===47?"/":".":n===1&&e.codePointAt(0)===47?"//":e.slice(0,n)}function Gs(e){Xe(e);let n=e.length,t=-1,r=0,i=-1,o=0,s;for(;n--;){let a=e.codePointAt(n);if(a===47){if(s){r=n+1;break}continue}t<0&&(s=!0,t=n+1),a===46?i<0?i=n:o!==1&&(o=1):i>-1&&(o=-1)}return i<0||t<0||o===0||o===1&&i===t-1&&i===r+1?"":e.slice(i,t)}function $s(...e){let n=-1,t;for(;++n<e.length;)Xe(e[n]),e[n]&&(t=t===void 0?e[n]:t+"/"+e[n]);return t===void 0?".":Ys(t)}function Ys(e){Xe(e);let n=e.codePointAt(0)===47,t=Ks(e,!n);return t.length===0&&!n&&(t="."),t.length>0&&e.codePointAt(e.length-1)===47&&(t+="/"),n?"/"+t:t}function Ks(e,n){let t="",r=0,i=-1,o=0,s=-1,a,u;for(;++s<=e.length;){if(s<e.length)a=e.codePointAt(s);else{if(a===47)break;a=47}if(a===47){if(!(i===s-1||o===1))if(i!==s-1&&o===2){if(t.length<2||r!==2||t.codePointAt(t.length-1)!==46||t.codePointAt(t.length-2)!==46){if(t.length>2){if(u=t.lastIndexOf("/"),u!==t.length-1){u<0?(t="",r=0):(t=t.slice(0,u),r=t.length-1-t.lastIndexOf("/")),i=s,o=0;continue}}else if(t.length>0){t="",r=0,i=s,o=0;continue}}n&&(t=t.length>0?t+"/..":"..",r=2)}else t.length>0?t+="/"+e.slice(i+1,s):t=e.slice(i+1,s),r=s-i-1;i=s,o=0}else a===46&&o>-1?o++:o=-1}return t}function Xe(e){if(typeof e!="string")throw new TypeError("Path must be a string. Received "+JSON.stringify(e))}var ni={cwd:Zs};function Zs(){return"/"}function _e(e){return!!(e!==null&&typeof e=="object"&&"href"in e&&e.href&&"protocol"in e&&e.protocol&&e.auth===void 0)}function ri(e){if(typeof e=="string")e=new URL(e);else if(!_e(e)){let n=new TypeError('The "path" argument must be of type string or an instance of URL. Received `'+e+"`");throw n.code="ERR_INVALID_ARG_TYPE",n}if(e.protocol!=="file:"){let n=new TypeError("The URL must be of scheme file");throw n.code="ERR_INVALID_URL_SCHEME",n}return Xs(e)}function Xs(e){if(e.hostname!==""){let r=new TypeError('File URL host must be "localhost" or empty on darwin');throw r.code="ERR_INVALID_FILE_URL_HOST",r}let n=e.pathname,t=-1;for(;++t<n.length;)if(n.codePointAt(t)===37&&n.codePointAt(t+1)===50){let r=n.codePointAt(t+2);if(r===70||r===102){let i=new TypeError("File URL path must not include encoded / characters");throw i.code="ERR_INVALID_FILE_URL_PATH",i}}return decodeURIComponent(n)}var gn=["history","path","basename","stem","extname","dirname"],Je=class{constructor(n){let t;n?_e(n)?t={path:n}:typeof n=="string"||Js(n)?t={value:n}:t=n:t={},this.cwd="cwd"in t?"":ni.cwd(),this.data={},this.history=[],this.messages=[],this.value,this.map,this.result,this.stored;let r=-1;for(;++r<gn.length;){let o=gn[r];o in t&&t[o]!==void 0&&t[o]!==null&&(this[o]=o==="history"?[...t[o]]:t[o])}let i;for(i in t)gn.includes(i)||(this[i]=t[i])}get basename(){return typeof this.path=="string"?oe.basename(this.path):void 0}set basename(n){yn(n,"basename"),xn(n,"basename"),this.path=oe.join(this.dirname||"",n)}get dirname(){return typeof this.path=="string"?oe.dirname(this.path):void 0}set dirname(n){ii(this.basename,"dirname"),this.path=oe.join(n||"",this.basename)}get extname(){return typeof this.path=="string"?oe.extname(this.path):void 0}set extname(n){if(xn(n,"extname"),ii(this.dirname,"extname"),n){if(n.codePointAt(0)!==46)throw new Error("`extname` must start with `.`");if(n.includes(".",1))throw new Error("`extname` cannot contain multiple dots")}this.path=oe.join(this.dirname,this.stem+(n||""))}get path(){return this.history[this.history.length-1]}set path(n){_e(n)&&(n=ri(n)),yn(n,"path"),this.path!==n&&this.history.push(n)}get stem(){return typeof this.path=="string"?oe.basename(this.path,this.extname):void 0}set stem(n){yn(n,"stem"),xn(n,"stem"),this.path=oe.join(this.dirname||"",n+(this.extname||""))}fail(n,t,r){let i=this.message(n,t,r);throw i.fatal=!0,i}info(n,t,r){let i=this.message(n,t,r);return i.fatal=void 0,i}message(n,t,r){let i=new U(n,t,r);return this.path&&(i.name=this.path+":"+i.name,i.file=this.path),i.fatal=!1,this.messages.push(i),i}toString(n){return this.value===void 0?"":typeof this.value=="string"?this.value:new TextDecoder(n||void 0).decode(this.value)}};function xn(e,n){if(e&&e.includes(oe.sep))throw new Error("`"+n+"` cannot be a path: did not expect `"+oe.sep+"`")}function yn(e,n){if(!e)throw new Error("`"+n+"` cannot be empty")}function ii(e,n){if(!e)throw new Error("Setting `"+n+"` requires `path` to be set too")}function Js(e){return!!(e&&typeof e=="object"&&"byteLength"in e&&"byteOffset"in e)}var oi=(function(e){let r=this.constructor.prototype,i=r[e],o=function(){return i.apply(o,arguments)};return Object.setPrototypeOf(o,r),o});var ea={}.hasOwnProperty,Sn=class e extends oi{constructor(){super("copy"),this.Compiler=void 0,this.Parser=void 0,this.attachers=[],this.compiler=void 0,this.freezeIndex=-1,this.frozen=void 0,this.namespace={},this.parser=void 0,this.transformers=mn()}copy(){let n=new e,t=-1;for(;++t<this.attachers.length;){let r=this.attachers[t];n.use(...r)}return n.data((0,At.default)(!0,{},this.namespace)),n}data(n,t){return typeof n=="string"?arguments.length===2?(bn("data",this.frozen),this.namespace[n]=t,this):ea.call(this.namespace,n)&&this.namespace[n]||void 0:n?(bn("data",this.frozen),this.namespace=n,this):this.namespace}freeze(){if(this.frozen)return this;let n=this;for(;++this.freezeIndex<this.attachers.length;){let[t,...r]=this.attachers[this.freezeIndex];if(r[0]===!1)continue;r[0]===!0&&(r[0]=void 0);let i=t.call(n,...r);typeof i=="function"&&this.transformers.use(i)}return this.frozen=!0,this.freezeIndex=Number.POSITIVE_INFINITY,this}parse(n){this.freeze();let t=Pt(n),r=this.parser||this.Parser;return kn("parse",r),r(String(t),t)}process(n,t){let r=this;return this.freeze(),kn("process",this.parser||this.Parser),wn("process",this.compiler||this.Compiler),t?i(void 0,t):new Promise(i);function i(o,s){let a=Pt(n),u=r.parse(a);r.run(u,a,function(c,p,d){if(c||!p||!d)return l(c);let f=p,b=r.stringify(f,d);na(b)?d.value=b:d.result=b,l(c,d)});function l(c,p){c||!p?s(c):o?o(p):t(void 0,p)}}}processSync(n){let t=!1,r;return this.freeze(),kn("processSync",this.parser||this.Parser),wn("processSync",this.compiler||this.Compiler),this.process(n,i),ai("processSync","process",t),r;function i(o,s){t=!0,hn(o),r=s}}run(n,t,r){si(n),this.freeze();let i=this.transformers;return!r&&typeof t=="function"&&(r=t,t=void 0),r?o(void 0,r):new Promise(o);function o(s,a){let u=Pt(t);i.run(n,u,l);function l(c,p,d){let f=p||n;c?a(c):s?s(f):r(void 0,f,d)}}}runSync(n,t){let r=!1,i;return this.run(n,t,o),ai("runSync","run",r),i;function o(s,a){hn(s),i=a,r=!0}}stringify(n,t){this.freeze();let r=Pt(t),i=this.compiler||this.Compiler;return wn("stringify",i),si(n),i(n,r)}use(n,...t){let r=this.attachers,i=this.namespace;if(bn("use",this.frozen),n!=null)if(typeof n=="function")u(n,t);else if(typeof n=="object")Array.isArray(n)?a(n):s(n);else throw new TypeError("Expected usable value, not `"+n+"`");return this;function o(l){if(typeof l=="function")u(l,[]);else if(typeof l=="object")if(Array.isArray(l)){let[c,...p]=l;u(c,p)}else s(l);else throw new TypeError("Expected usable value, not `"+l+"`")}function s(l){if(!("plugins"in l)&&!("settings"in l))throw new Error("Expected usable value but received an empty preset, which is probably a mistake: presets typically come with `plugins` and sometimes with `settings`, but this has neither");a(l.plugins),l.settings&&(i.settings=(0,At.default)(!0,i.settings,l.settings))}function a(l){let c=-1;if(l!=null)if(Array.isArray(l))for(;++c<l.length;){let p=l[c];o(p)}else throw new TypeError("Expected a list of plugins, not `"+l+"`")}function u(l,c){let p=-1,d=-1;for(;++p<r.length;)if(r[p][0]===l){d=p;break}if(d===-1)r.push([l,...c]);else if(c.length>0){let[f,...b]=c,S=r[d][1];Ze(S)&&Ze(f)&&(f=(0,At.default)(!0,S,f)),r[d]=[l,f,...b]}}}},Cn=new Sn().freeze();function kn(e,n){if(typeof n!="function")throw new TypeError("Cannot `"+e+"` without `parser`")}function wn(e,n){if(typeof n!="function")throw new TypeError("Cannot `"+e+"` without `compiler`")}function bn(e,n){if(n)throw new Error("Cannot call `"+e+"` on a frozen processor.\nCreate a new processor first, by calling it: use `processor()` instead of `processor`.")}function si(e){if(!Ze(e)||typeof e.type!="string")throw new TypeError("Expected node, got `"+e+"`")}function ai(e,n,t){if(!t)throw new Error("`"+e+"` finished async. Use `"+n+"` instead")}function Pt(e){return ta(e)?e:new Je(e)}function ta(e){return!!(e&&typeof e=="object"&&"message"in e&&"messages"in e)}function na(e){return typeof e=="string"||ra(e)}function ra(e){return!!(e&&typeof e=="object"&&"byteLength"in e&&"byteOffset"in e)}var ui=Cn().use(yt).use(It).freeze();function*ia(e){var o;let n=ui().parse(e),t=[],r,i=new Le(e,n);for(;i;){let s=i;s.firstChild||((!r&&s.position.from>0||r&&r.position.to<s.position.from)&&(yield Le.createGap(r,s)),s.position.from<s.position.to&&(yield s,r=s)),s.firstChild?(t.push(s),i=s.firstChild):s.nextSibling?i=s.nextSibling:i=((o=t.pop())==null?void 0:o.nextSibling)||void 0}r&&r.position.to<e.length&&(yield Le.createGap(r))}function*oa(e,n){let t;for(let r of e)n&&r.type in n&&(r.type=n[r.type]),t?r.type===t.type?t=t.extendTo(r.position.to):(yield t,t=r):t=r;t&&(yield t)}function li(e){return n=>oa(n,e)}var sa=[(e,n,t)=>{if(t!==0||n!==0||e.substring(0,4)!==`---
`)return;let r=e.indexOf(`
---
`,3);if(r!==-1)return{type:"metadata",from:0,to:r+5}},(e,n)=>{let t=e.indexOf("\\",n);if(!(t===-1||t===e.length-1))return{type:"literal",from:t,to:t+2}},(e,n)=>{let t=e.indexOf("[[",n);if(t===-1)return;let r=e.indexOf("]]",t+2);return{type:"link",from:t,to:r===-1?t+2:r+2}},(e,n)=>{let t=e.indexOf("[",n);if(t===-1)return;let r=e.indexOf("](",t+1);if(r===-1)return;let i=e.indexOf(")",r+2);if(i!==-1)return{type:"link",from:t,to:i+1}},(e,n)=>{let t=e.indexOf("%%",n);if(t===-1)return;let r=e.indexOf("%%",t+2);return{type:"comment",from:t,to:r===-1?t+2:r+2,continue:r===-1}},(e,n)=>{let t=/#[^\u2000-\u206F\u2E00-\u2E7F'!"#$%&()*+,.:;<=>?@^`{|}~\[\]\\\s]+/gu;for(;n<e.length;){t.lastIndex=n;let r=t.exec(e);if(!r)return;let i=r.index;if(i!==0&&!/\s/.test(e[i-1])){n=i+1;continue}if(i+r[0].length<e.length&&!/\s/.test(e[i+r[0].length])){n=i+1;continue}return{type:"tag",from:i,to:i+r[0].length}}}];function*aa(e){let n="default",t,r,i;for(r of e){if(i===void 0?i=0:i++,n==="default"&&r.type!=="text"){yield r;continue}if(n==="in-comment"){if(!t)throw new Error("Logic Error: still in a comment, but no 'next' node is waiting for us");let u=r.toString().indexOf("%%");if(u===-1){t=t.extendTo(r.position.to);continue}t=t.extendTo(t.position.to+u+2),yield t,t=void 0,n="default",r=r.slice(u+2),r.type="text"}let o=r.toString(),s=0;for(;s<o.length;){let a;for(let u of sa){let l=u(o,s,i);l&&(!a||a.from>l.from)&&(a=l)}if(!a){let u=r.slice(s,o.length);u.type="text",yield u,s=o.length;break}if(a.from>s){let u=r.slice(s,a.from);u.type="text",yield u}if(t=r.slice(a.from,a.to),t.type=a.type,a.continue){a.type==="comment"&&(n="in-comment");break}yield t,s=a.to,t=void 0}}t&&r&&(t=t.extendTo(r.position.to),yield t)}function*Tn(e){for(let n of e){let t=n.toString(),r=0;for(;r<t.length;){let i=t.indexOf(`
`,r);if(i===-1){yield n.slice(r);break}yield n.slice(r,i+1),r=i+1}}}var Lt=[li({gap:"text"}),aa,li({gap:"text",literal:"text"})];function*In(e,n){let r=ia(e);for(let i of n||Lt)r=i(r);for(let i of r)yield i.simpleSpan}function et(e,n=`
`){return typeof n=="string"?[...Array(e.split(n).length-1)].map(()=>n).join(""):(n.flags.includes("g")||(n=new RegExp(n.source,n.flags+"g")),[...e.matchAll(n)].map(t=>t[0]).join(""))}function Oe(e,n,t){return typeof e=="object"&&"sliceString"in e?e.sliceString(n,t):e.slice(n,t)}function fi(e,n){var a;if(!n.stripComments&&!n.stripLinks&&!n.stripMetadata&&!n.stripTagLines)return e;let t="",r="",i=!1,o=!1,s=!1;for(let u of In(e,[...Lt,Tn])){let l=Oe(e,u.position.start.offset,u.position.end.offset),c=l.lastIndexOf(`
`);if(u.type==="comment"&&(s=!0),u.type==="tag"&&(o=!0),(!n.stripComments||u.type!=="comment")&&(!n.stripTagLines||u.type!=="tag")&&!/^\s*$/.test(l)&&(i=!0),n.stripLinks&&u.type==="link"){let p=l.startsWith("[[")&&l.endsWith("]]"),d=!p&&l.startsWith("[")&&l.includes("](")&&l.endsWith(")");if(p){let[f,b,S]=(a=l.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/))!=null?a:[];r+=S||b;continue}if(d){let f=l.replace(/\[([^\]]+)\]\([^\)]+\)/g,"$1");r+=f;continue}r+=l;continue}if(n.stripComments&&u.type==="comment"){s=!0,n.stripModifiedEmpty||(t+=et(Oe(e,u.position.start.offset,u.position.end.offset),`
`));continue}if(!(n.stripMetadata&&u.type==="metadata")&&(r+=l,c!==-1)){if(n.stripTagLines&&!i&&o||n.stripComments&&!i&&s){n.stripModifiedEmpty||(t+=et(r,`
`)),r="",s=!1,i=!1,o=!1;continue}t+=r,r="",s=!1,i=!1,o=!1}}return r.length>0&&(n.stripTagLines&&!i&&o||n.stripComments&&!i&&s?n.stripModifiedEmpty||(t+=et(r,`
`)):t+=r),t}function pe(e,n,t,r){var p;let i=Object.assign({},e.settings,r||{}),o=(p=e.app.workspace.activeEditor)==null?void 0:p.file;if(!o)throw new Error("Nenhuma nota ativa no editor");let s=e.app.metadataCache.getFileCache(o);if(!(s!=null&&s.sections))throw new Error("Os dados da nota ainda não estão disponíveis");let a=new ot(s,t),u=a.getHeadingRelative(0);if(!u&&!i.full)throw new Error("A seção informada não contém um título disponível nos dados da nota");let l=u&&!i.full?[...a.getHeadings()].slice(1).find(d=>i.excludeSubsections||d.level<=u.level):void 0,c=a.sliceAbsolute(!i.full&&!i.includeSectionHeading&&u?u.position.end.offset:void 0,l?l.position.start.offset:void 0);let copied=fi(Oe(n,c.from,c.to),i);return !i.full&&!i.includeSectionHeading?copied.replace(/^(?:[\t ]*(?:\r\n|\n|\r))+/g,""):copied}
return pe;
})();
const { Component: ElementComponent, MarkdownRenderChild: ElementRenderChild, MarkdownView: ElementMarkdownView, Notice: ElementNotice, setIcon: elementIcon, setTooltip: elementTooltip, MarkdownRenderer: ElementRenderer } = require('obsidian');
const ELEMENT_COPY_SETTINGS = Object.freeze({ displayAlways: false, displayOnHover: true, displayTitle: true, displayH1: true, displayH2: true, displayH3: true, displayH4: true, displayH5: true, displayH6: true, displayInLivePreview: true, displayInSourceMode: true, displayInReadingMode: true, excludeSubsections: true, includeSectionHeading: false, stripComments: true, stripLinks: false, stripMetadata: false, stripModifiedEmpty: false, stripTagLines: false });
const PRISMA_OPEN_COMMAND = 'Ação';
const PRISMA_SETUP_LABEL = 'Configurar o Prisma';
const PRISMA_ACCESS_COMMAND = 'Acessar a URL global';
const PRISMA_ACCESS_RIBBON = 'Acessar';
const PRISMA_CREATE_COMMAND = 'Criar nova nota';
const PRISMA_CREATE_ICON = 'plus';
const PRISMA_ACCESS_ICON = 'prisma-url-global';
const PRISMA_STEP_RIBBONS = ['Voltar', 'Avançar'];
const BARS_VIEWS = [['explorer', 'folder-closed', 'Explorador de arquivos'], ['bookmarks', 'bookmark', 'Marcadores'], ['search', 'search', 'Procurar'], ['daily', 'calendar-days', 'Nota Diária']];
const BARS_STEPS = ['retroceder', 'prosseguir'];
const BARS_TAB = 'tab:';
const BARS_BUTTON = 'botao-';
const BARS_DRAG = 5;
const BARS_HIDDEN = { left: ['file-explorer', 'bookmarks', 'search'], right: ['search'] };
const BARS_ORDER = { left: 'sequence', right: 'right-sequence' };
const BARS_LOCKED_COMMANDS = ['workspace:close', 'workspace:move-to-new-window'];
const SYNC_PREFIX = 'Sincronização: ';
const SYNC_STATES = {
  'Fully synced': 'Completa',
  'Connecting to server': 'Conectando ao servidor',
  'Indexing...': 'Indexando...',
  'Initializing...': 'Inicializando...',
  'Uninitialized': 'Não inicializada',
  'Paused': 'Pausada',
  'Resumed': 'Retomada',
  'Error': 'Erro'
};
const SYNC_ACTIONS = [
  ['Uploading ', 'Enviando '],
  ['Downloading ', 'Baixando '],
  ['Computing hash ', 'Verificando '],
  ['Comparing ', 'Comparando '],
  ['Merging ', 'Mesclando '],
  ['Renaming conflicted file ', 'Renomeando arquivo em conflito '],
  ['Deleting remote file ', 'Excluindo arquivo remoto '],
  ['Deleting remote folder ', 'Excluindo pasta remota '],
  ['Deleting ', 'Excluindo ']
];
const SEARCH_VIEW = 'search';
const SEARCH_COMMAND = 'global-search:open';
const PRISMA_LANGUAGE = 'prisma';
const PRISMA_FIELDS = ['pagina-inicial', 'favorito', 'url-global'];
const PRISMA_LINK_FIELDS = ['url-global', 'acao'];
const PRISMA_CALENDAR_FIELD = WelcomePlugin.calendarField;
const PRISMA_LAYOUT_FIELDS = ['recuo', 'escala', PRISMA_CALENDAR_FIELD];
const PRISMA_COPY_FIELD = 'copiar';
const PRISMA_POSITION_FIELD = 'posicionar';
const PRISMA_DATE_FIELD = 'criado';
const PRISMA_MODIFIED_FIELD = 'modificado';
const PRISMA_TAG_FIELD = 'tags';
const PRISMA_PROPERTIES_FIELD = 'propriedades';
const PRISMA_NOTE_PROPERTIES = [PRISMA_TAG_FIELD, PRISMA_DATE_FIELD, PRISMA_MODIFIED_FIELD, PRISMA_COPY_FIELD, PRISMA_POSITION_FIELD];
const PRISMA_TAG_VALUE = /^(?!\d+$)[^\u2000-\u206F\u2E00-\u2E7F'!"#$%&()*+,.:;<=>?@^`{|}~[\]\\\s]+$/;
const PRISMA_PASTE_FIELD = 'colagem-corretiva';
const PRISMA_INDICATORS_FIELD = 'indicadores';
const PRISMA_APPEARANCE_FIELD = 'aparencia-modificada';
const PRISMA_BARS_FIELD = 'interface-modificada';
const PRISMA_SWITCHES = [PRISMA_INDICATORS_FIELD, PRISMA_APPEARANCE_FIELD, PRISMA_BARS_FIELD];
const PRISMA_SWITCH_LABELS = {
  [PRISMA_INDICATORS_FIELD]: { verdadeiro: 'Indicadores ativados.', falso: 'Indicadores desativados.' },
  [PRISMA_APPEARANCE_FIELD]: { verdadeiro: 'Aparência modificada ativada.', falso: 'Aparência modificada desativada.' }
};
const PRISMA_BUTTON_FIELDS = ['nome', 'icone', 'ativado', 'acao'];
const PRISMA_BUTTON_HINTS = ['nome-N', 'icone-N', 'ativado-N', 'acao-N'];
const PRISMA_BUTTON_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const PRISMA_BUTTON_NAME = 30;
const PRISMA_BUTTON_COMMAND = 'Apertar o botão ';
const PRISMA_BUTTON_LINK = /^botao(\d)$/;
const PRISMA_LOCK_FIELD = 'trancar';
const PRISMA_LOCK_NOTICE = 10000;
const PRISMA_STATE_NOTICE = 3000;
const PRISMA_MENU_FIELD = 'menu';
const PRISMA_DATE_DELAY = 600;
const PRISMA_DATE_TEMPLATE_WAIT = 300000;
const PRISMA_MODIFIED_DELAY = 3000;
const PRISMA_MODIFIED_READING_DELAY = 300;
const PRISMA_MODIFIED_RETRY = 250;
const PRISMA_MODIFIED_SAVE = 5000;
const PRISMA_CURSOR_WAIT = 3000;
const PRISMA_MOMENT_VALUE = /^(?:null|~|\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?)$/i;
const PRISMA_BLOCK_FIELDS = [PRISMA_LOCK_FIELD, ...PRISMA_LAYOUT_FIELDS, PRISMA_MENU_FIELD, PRISMA_PROPERTIES_FIELD, PRISMA_TAG_FIELD, PRISMA_COPY_FIELD, PRISMA_POSITION_FIELD, PRISMA_PASTE_FIELD, ...PRISMA_SWITCHES, ...PRISMA_FIELDS, 'acao'];
const PRISMA_ELEMENT_FIELDS = [...PRISMA_BLOCK_FIELDS, ...PRISMA_BUTTON_NUMBERS.flatMap(number => prismaButtonFields(number))];
const twoDigits = value => String(value).padStart(2, '0');
const localDay = date => [date.getFullYear(), twoDigits(date.getMonth() + 1), twoDigits(date.getDate())].join('-');
const localMoment = date => localDay(date) + 'T' + [date.getHours(), date.getMinutes()].map(twoDigits).join(':');
const PRISMA_PAGE_NAMES = ['Prisma', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(number => 'Prisma-' + number)];
const prismaPageSource = ({ [PRISMA_COPY_FIELD]: copy, [PRISMA_POSITION_FIELD]: position, [PRISMA_LOCK_FIELD]: lock, [PRISMA_INDICATORS_FIELD]: indicators = 'verdadeiro', [PRISMA_APPEARANCE_FIELD]: appearance = 'verdadeiro', [PRISMA_BARS_FIELD]: modified = 'verdadeiro' }, now = new Date()) => '---\ntags: configurar\ncriado: ' + localDay(now) + '\nmodificado: ' + localMoment(now) + '\ncopiar: 0\nposicionar: 0\nprisma: true\n---\n```prisma\n' + PRISMA_LOCK_FIELD + ': ' + lock + '\nrecuo: 0\nescala: 175%-150%\n' + PRISMA_CALENDAR_FIELD + ': nenhum\nmenu: verdadeiro\npropriedades: ' + PRISMA_NOTE_PROPERTIES.join(', ') + '\ntags: rascunho\ncopiar: ' + copy + '\nposicionar: ' + position + '\n' + PRISMA_PASTE_FIELD + ': verdadeiro\n' + PRISMA_INDICATORS_FIELD + ': ' + indicators + '\n' + PRISMA_APPEARANCE_FIELD + ': ' + appearance + '\n' + PRISMA_BARS_FIELD + ': ' + modified + '\npagina-inicial: [[Sumário]]\nfavorito: https://pedromx.com/pt-BR/obsidian\nurl-global: [Abrir navegador](https://pedromx.com/pagina-inicial)\nacao: https://community.obsidian.md/plugins/prisma\n```\n';
const PRISMA_TOOLBAR_KEY = 'mobileToolbarOrder';
const PRISMA_TOOLBAR_VERSION = 'prisma-unified-135';
const PRISMA_DESTINATION_COMMANDS = [
  { field: 'pagina-inicial', action: 'home', name: 'Abrir a página inicial', icon: 'home', hotkeys: [{ modifiers: ['Alt'], key: 'Home' }] },
  { field: 'favorito', action: 'favorite', name: 'Abrir o favorito', icon: 'star', hotkeys: [{ modifiers: ['Alt'], key: 'End' }] },
  ...['primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta'].map((ordinal, index) => ({
    field: 'u' + (index + 1), action: 'u' + (index + 1), name: 'Acessar a ' + ordinal + ' URL', icon: 'globe'
  })),
  ...['primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta'].map((ordinal, index) => ({
    field: 'n' + (index + 1), action: 'n' + (index + 1), name: 'Abrir a ' + ordinal + ' nota', icon: 'file-text'
  }))
];
const PRISMA_LINKS = new Map(PRISMA_DESTINATION_COMMANDS.map(destination => [destination.field.replace(/^n(?=\d)/, 'nota').replace(/^u(?=\d)/, 'url'), destination]));
const POSITION_COMMAND = 'Posicionamento ao início da nota';
const COPY_TOGGLE = 'Alternar copiadores';
const POSITION_TOGGLE = 'Alternar posicionamento';
const LOCKED = 'verdadeiro';
const LOCK_COMMAND = 'Trancar';
const LOCK_TOGGLE = 'Trancar/Destrancar';
const LOCK_LABELS = { falso: 'Destrancado', verdadeiro: 'Trancado' };
const LOCK_ACTIONS = { falso: 'Trancar', verdadeiro: 'Destrancar' };
const LOCK_ICONS = { falso: 'lock-open', verdadeiro: 'lock' };
const POSITION_LABELS = {
  0: POSITION_COMMAND, 9: 'Posicionamento ao fim da nota', 99: 'Posicionamento desligado', 999: 'Posicionamento desativado',
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].flatMap(level => [[level, 'Posicionamento no primeiro cabeçalho ' + level], [level + '0', 'Posicionamento no último cabeçalho ' + level]]))
};
const POSITION_CUSTOM = { label: 'Posicionamento personalizado', icon: 'sliders-horizontal' };
const POSITION_STATES = { setup: { label: 'Configurar o posicionamento', icon: 'mouse-pointer-2' }, invalid: POSITION_CUSTOM };
const SAVED_POSITIONS = ['999', '9', '1', '10', '0'];
const COPY_LABELS = { 1: 'Exibindo copiadores', 2: 'Mantendo copiadores', 0: 'Ocultando copiadores' };
const COPY_STATES = { setup: { label: 'Configurar copiadores', icon: 'copy' } };
const COPY_TITLES = [...Object.values(COPY_LABELS), COPY_STATES.setup.label];
const COPY_ICONS = { 1: 'copy-minus', 2: 'copy-check', 0: 'copy-x' };
const POSITION_ORDER = [0, 9, 1, 2, 3, 4, 5, 6, 10, 20, 30, 40, 50, 60, 99].map(String);
const PRISMA_CONTROLS = {
  [PRISMA_COPY_FIELD]: { standard: '1', next: { 1: '2', 2: '0', 0: '1', 10: '20', 20: '0' }, pattern: /^(?:[012]|10|20)$/ },
  [PRISMA_POSITION_FIELD]: { standard: '0', next: Object.fromEntries(POSITION_ORDER.map((value, index) => [value, POSITION_ORDER[(index + 1) % POSITION_ORDER.length]])), pattern: /^(?:7|8|99|999|[1-6]000?|(?:0|9|[1-6]0?)(?:\.[0-9])?)$/ },
  [PRISMA_LOCK_FIELD]: { standard: 'falso', next: { falso: 'verdadeiro', verdadeiro: 'falso' }, pattern: /^(?:verdadeiro|falso)$/ }
};
const POSITION_VALUE = /^(?:7|8|99|[1-6]000?|(?:0|9|[1-6]0?)(?:\.[0-9])?)$/;
function positionLabel(value) { return POSITION_LABELS[value] || POSITION_CUSTOM.label; }
const POSITION_TITLES = new Set([...Object.values(POSITION_STATES).map(state => state.label), ...Object.values(POSITION_LABELS)]);
function prismaFields(source) { return ProfileSettings.fields(source, PRISMA_ELEMENT_FIELDS, [...PRISMA_BLOCK_FIELDS, ...PRISMA_BUTTON_HINTS]); }
function prismaButtonFields(number) { return PRISMA_BUTTON_FIELDS.map(field => field + '-' + number); }
function prismaButton(fields, number) {
  const names = prismaButtonFields(number);
  if (!names.some(field => field in fields)) return null;
  const [name, icon, hover, action] = names.map(field => ProfileSettings.alternativeText(fields[field]));
  const refuse = field => { throw Error('Campo ' + field + ' inválido.'); };
  if (!name || !icon) throw Error('O botão ' + number + ' precisa obrigatoriamente do nome e o ícone.');
  if ([...name].length > PRISMA_BUTTON_NAME) refuse(names[0]);
  const { getIcon } = require('obsidian');
  if (!getIcon(icon)) refuse(names[1]);
  if (hover && !getIcon(hover)) refuse(names[2]);
  if (action) try { SearchPlugin.nativeTools.navigationTarget(names[3] + ': ' + action, names[3]); } catch (_) { refuse(names[3]); }
  return { number, name, icon, hover: hover || icon };
}
function notePropertyNames(value) {
  const names = (value || '').split(',').map(name => name.trim().toLowerCase()).filter(Boolean);
  if (!names.length || names.length === 1 && names[0] === 'nenhum') return [];
  for (const [index, name] of names.entries()) {
    if (!PRISMA_NOTE_PROPERTIES.includes(name)) throw Error('Use em propriedades: ' + PRISMA_NOTE_PROPERTIES.slice(0, -1).join(', ') + ' e ' + PRISMA_NOTE_PROPERTIES.at(-1) + ', separadas por vírgula, ou somente nenhum.');
    if (names.indexOf(name) !== index) throw Error('Propriedade repetida em propriedades: ' + name + '.');
  }
  return names;
}
function stampModified(text, value) {
  const frontmatter = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!frontmatter) return text;
  const start = text.indexOf('\n') + 1, block = text.slice(start, frontmatter[0].length);
  const property = /^((["']?)modificado\2[ \t]*:)(?:[ \t]+([^\r\n]*))?(?=\r?\n([^\r\n]*))/im.exec(block);
  if (!property) return text;
  const current = (property[3] || '').replace(/(?:^|[ \t]+)#.*$/, '').trim().replace(/^(["'])(.*)\1$/, '$2').trim();
  if (current ? !PRISMA_MOMENT_VALUE.test(current) : /^(?:[ \t]+\S|-[ \t])/.test(property[4])) return text;
  const from = start + property.index;
  return text.slice(0, from) + property[1] + ' ' + value + text.slice(from + property[0].length);
}
function prismaOptions(source, configPath = '') {
  const fields = prismaFields(source);
  SearchPlugin.nativeTools.validateAccess(Object.fromEntries(PRISMA_LINK_FIELDS.map(field => [field, fields[field]])));
  if (fields[PRISMA_COPY_FIELD] && !PRISMA_CONTROLS[PRISMA_COPY_FIELD].pattern.test(fields[PRISMA_COPY_FIELD])) throw Error('Use copiar: 0 para ocultar, 1 ou 10 para exibir e 2 ou 20 para manter os copiadores.');
  if (fields[PRISMA_POSITION_FIELD] && !PRISMA_CONTROLS[PRISMA_POSITION_FIELD].pattern.test(fields[PRISMA_POSITION_FIELD])) throw Error('Use em posicionar um dos números do README, como 0, 9, 1, 10 ou 999.');
  const tag = ProfileSettings.alternativeText(fields[PRISMA_TAG_FIELD]);
  if (tag && !PRISMA_TAG_VALUE.test(tag)) throw Error('Use em tags uma tag válida, sem espaços, como projeto ou projeto/ideia, ou nenhum.');
  notePropertyNames(fields[PRISMA_PROPERTIES_FIELD]);
  if (!['verdadeiro', 'falso'].includes((fields[PRISMA_PASTE_FIELD] ?? 'verdadeiro').toLowerCase())) throw Error('Use colagem-corretiva: verdadeiro ou colagem-corretiva: falso.');
  for (const field of PRISMA_SWITCHES) if (field in fields && !['verdadeiro', 'falso'].includes(fields[field].toLowerCase())) throw Error('Campo ' + field + ' inválido. Use verdadeiro ou falso.');
  if (!['verdadeiro', 'falso'].includes((fields[PRISMA_LOCK_FIELD] ?? 'falso').toLowerCase())) throw Error('Use trancar: verdadeiro ou trancar: falso.');
  const menu = (fields[PRISMA_MENU_FIELD] ?? 'verdadeiro').toLowerCase();
  if (!['verdadeiro', 'falso'].includes(menu)) throw Error('Use menu: verdadeiro ou menu: falso.');
  for (const number of PRISMA_BUTTON_NUMBERS) prismaButton(fields, number);
  const layout = Object.fromEntries(PRISMA_LAYOUT_FIELDS.filter(field => field in fields).map(field => [field, fields[field]]));
  WelcomePlugin.nativeOptions(Object.entries(layout).map(([field, value]) => field + ': ' + value).join('\n'));
  return { source, configPath, layout, menu: menu === 'verdadeiro' };
}
function prismaLine(source, field) { return source.match(new RegExp('^[\\t ]*' + field + '[\\t ]*:[^\\r\\n]*', 'im'))?.[0]; }
function prismaValue(line, field) { return ProfileSettings.fields(line, [field])[field]; }
function writePrismaValue(lines, first, last, field, value) {
  const eol = lines[first - 1].endsWith('\r') ? '\r' : '';
  const names = lines.slice(first, last).map(line => /^[ \t]*([^:#]+):/.exec(line)?.[1].trim().toLowerCase() ?? '');
  const index = names.indexOf(field);
  if (index >= 0) {
    const line = lines[first + index], name = line.slice(0, line.indexOf(':'));
    lines[first + index] = name + ': ' + value + eol;
    return last;
  }
  const position = PRISMA_SWITCHES.indexOf(field), below = position < 0 ? -1 : names.findIndex(name => PRISMA_SWITCHES.indexOf(name) > position);
  const above = position < 0 || below >= 0 ? -1 : names.findLastIndex(name => PRISMA_SWITCHES.includes(name));
  let after = field === PRISMA_LOCK_FIELD ? first : below >= 0 ? first + below : above >= 0 ? first + above + 1 : last;
  while (after > first && !lines[after - 1].trim()) after--;
  lines.splice(after, 0, field + ': ' + value + eol);
  return last + 1;
}
function positionIcon(value) {
  if (!POSITION_VALUE.test(value)) return 'ban';
  const number = Math.trunc(Number(value));
  if (number === 99) return 'ban';
  if (number === 7) return 'chevron-down';
  if (number === 8 || value === '0.0') return 'arrow-down';
  if (number === 0) return 'arrow-up-to-line';
  if (number === 9) return 'arrow-down-to-line';
  return 'heading-' + String(number)[0];
}
const PRISMA_PROPERTIES = ['prisma', PRISMA_COPY_FIELD, PRISMA_POSITION_FIELD, PRISMA_DATE_FIELD, PRISMA_MODIFIED_FIELD].map(key => '.metadata-property[data-property-key="' + key + '"]').join(', ');
function propertyState(property) {
  const holder = property.querySelector('.metadata-property-value');
  const checkbox = holder?.querySelector('input[type="checkbox"]');
  const checked = checkbox && checkbox.dataset.indeterminate !== 'true' && !checkbox.indeterminate ? checkbox.checked : null;
  const input = holder?.querySelector('input, [contenteditable="true"]');
  const type = property.getAttribute('data-property-type');
  const numeric = type ? type === 'number' : !!input?.matches('input[type="number"], .metadata-input-number');
  const text = (input?.value ?? input?.textContent ?? holder?.textContent ?? '').trim().replace(',', '.');
  const key = property.getAttribute('data-property-key');
  switch (key) {
    case 'prisma': return { icon: 'pyramid', active: typeof checked === 'boolean' };
    case PRISMA_DATE_FIELD:
    case PRISMA_MODIFIED_FIELD: {
      const date = holder?.querySelector('.date-input');
      const active = date ? date.getAttribute('aria-invalid') !== 'true' && !date.querySelector('.date-input-placeholder')
        : !!text && (!!input?.matches('input[type="date"], input[type="datetime-local"]') || !!WelcomePlugin.noteDate({ criado: text }));
      return { icon: key === PRISMA_MODIFIED_FIELD ? 'square-pen' : 'calendar-days', active };
    }
    case PRISMA_POSITION_FIELD: return { icon: positionIcon(numeric ? text : ''), active: numeric && POSITION_VALUE.test(text) };
    default:
      if (typeof checked === 'boolean') return { icon: COPY_ICONS[checked ? 2 : 1], active: true };
      return { icon: numeric && COPY_ICONS[text] || '', active: numeric && !!COPY_ICONS[text] };
  }
}
function updateProperty(property) {
  const { icon, active } = propertyState(property);
  if (property.classList.contains('prisma-property-active') !== active) property.classList.toggle('prisma-property-active', active);
  const holder = property.querySelector('.metadata-property-icon');
  if (!holder) return;
  const current = holder.querySelector('.prisma-property-icon');
  if ((current?.dataset.prismaIcon || '') === icon) return;
  current?.remove();
  if (!icon) return;
  const element = property.ownerDocument.createElement('span');
  element.className = 'prisma-property-icon'; element.dataset.prismaIcon = icon;
  elementIcon(element, icon); holder.appendChild(element);
}

function renderedSectionText(heading, level) {
  try {
    const host = heading.closest('.markdown-preview-view, .markdown-embed-content, .hover-popover');
    if (!host) return '';
    const next = [...host.querySelectorAll('h1,h2,h3,h4,h5,h6')].find(node => node !== heading && Number(node.tagName.slice(1)) <= level && (heading.compareDocumentPosition(node) & 4) && node.closest('.markdown-preview-view, .markdown-embed-content, .hover-popover') === host);
    const range = heading.ownerDocument.createRange(); range.setStartAfter(heading);
    if (next) range.setEndBefore(next); else range.setEnd(host, host.childNodes.length);
    const content = range.cloneContents();
    content.querySelectorAll('.prisma-copier, .plugin-copy-section-buttons, .pn-sr-only, .bv-sr-only, [hidden], button, svg').forEach(node => node.remove());
    return content.textContent || '';
  } catch (_) { return ''; }
}
function duplicateCopySection(matches, rendered) {
  const normalize = text => text.replace(/!?\[\[([^\]]+)\]\]/g, (_, target) => target.includes('|') ? target.slice(target.indexOf('|') + 1) : target).replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]*>/g, '').normalize('NFKC').toLocaleLowerCase('pt-BR').replace(/[^\p{L}\p{N}]/gu, '');
  const visible = normalize(rendered); if (!visible) return null;
  const scored = matches.map(section => {
    const body = normalize(section.blocks.map(block => block.markdown).join('\n'));
    let score = 0; while (score < Math.min(visible.length, body.length, 512) && visible[score] === body[score]) score++;
    return { section, score, minimum: Math.min(24, body.length, visible.length) };
  }).sort((a, b) => b.score - a.score);
  const best = scored[0];
  return best && best.minimum > 0 && best.score >= best.minimum && best.score > (scored[1]?.score || 0) ? best.section : null;
}
function externalCopier(app) {
  for (const id of ['copiar-secao', 'copy-section']) {
    const plugin = app.plugins?.getPlugin?.(id);
    if (plugin && plugin._loaded !== false) return plugin;
  }
  return null;
}
function elementCopyText(app, file, source, line, full, mode) {
  const metadata = SearchPlugin.nativeTools.copySourceMetadata(source, app.metadataCache.getFileCache(file) || {});
  const heading = metadata.headings.find(heading => heading.position.start.line === line);
  if (!full && !heading) throw Error('O título da seção mudou. Atualize a nota antes de copiar.');
  const facade = { settings: ELEMENT_COPY_SETTINGS, app: { workspace: { activeEditor: { file } }, metadataCache: { getFileCache: () => metadata } } };
  const options = full ? { full: true, excludeSubsections: false } : {
    includeSectionHeading: mode === 'heading-and-content' || mode === 'subsections',
    excludeSubsections: mode !== 'subsections'
  };
  const copied = CopySectionEngine(facade, source, full ? 0 : heading.position.start.offset, options).trimEnd();
  if (copied.trim()) return copied;
  return full ? file.basename || (file.name || file.path).replace(/^.*[\\/]/, '').replace(/\.md$/i, '') : heading.heading || '#'.repeat(heading.level);
}
function copiedVisibleText(node) {
  if (node.nodeType === 3) return node.nodeValue;
  if (node.nodeType !== 1 || node.hidden || node.matches('script, style, button, [role="button"], .pn-sr-only, .pn-input-placeholder, .prisma-copier, .pn-result-arrows, .plugin-copy-section-buttons')) return '';
  if (node.ownerDocument.defaultView.getComputedStyle(node).display === 'none') return '';
  if (node.tagName === 'BR') return '\n';
  if (node.tagName === 'IMG') return node.getAttribute('alt') || '';
  if (['INPUT', 'TEXTAREA'].includes(node.tagName)) return node.value || node.getAttribute('placeholder') || '';
  const separatedBlock = /^(?:P|H[1-6]|BLOCKQUOTE|PRE|UL|OL|TABLE)$/;
  let content = '', previousBlock = false;
  for (const child of node.childNodes) {
    const text = copiedVisibleText(child);
    if (!text) continue;
    const block = separatedBlock.test(child.tagName);
    if (previousBlock && block && !content.endsWith('\n\n')) content += '\n';
    content += text;
    if (child.nodeType !== 3 || text.trim()) previousBlock = block;
  }
  if (!content) return '';
  if (/^(?:P|DIV|H[1-6]|LI|TR|BLOCKQUOTE|PRE|UL|OL|TABLE|SECTION)$/.test(node.tagName)) {
    return content.endsWith('\n') ? content : content + '\n';
  }
  return node.tagName === 'TD' || node.tagName === 'TH' ? content + '\t' : content;
}
async function elementCopyPayload(app, file, source, line, full, doc, mode) {
  const titleOnly = mode === 'heading';
  const heading = titleOnly && !full ? SearchPlugin.nativeTools.parseNote(source).find(section => section.level && section.line === line) : null;
  if (titleOnly && !full && !heading) throw Error('O título da seção mudou. Atualize a nota antes de copiar.');
  const markdown = !titleOnly ? elementCopyText(app, file, source, line, full, mode)
    : full ? file.basename || file.name : heading.title;
  const owner = new ElementComponent(), root = doc.createElement('div'); root.className = 'markdown-rendered';
  root.style.cssText = 'position:fixed;left:-100000px;top:0;width:1000px;opacity:0;pointer-events:none'; doc.body.appendChild(root);
  try {
    owner.load?.(); await ElementRenderer.render(app, markdown, root, file.path, owner);
    const plain = copiedVisibleText(root).trimEnd();
    if (titleOnly) {
      const title = (full ? markdown : plain).trim() || '#'.repeat(heading?.level || 1);
      const html = doc.createElement('span');
      html.setAttribute('data-prisma-copy', encodeURIComponent(title));
      html.textContent = title;
      return { markdown: title, plain: title, html: html.outerHTML };
    }
    const clone = root.cloneNode(true);
    clone.querySelectorAll('script, style, button, [role="button"], [hidden], .pn-sr-only, .pn-input-placeholder, .prisma-copier, .pn-result-arrows, .plugin-copy-section-buttons').forEach(node => node.remove());
    const html = doc.createElement('div'); html.setAttribute('data-prisma-copy', encodeURIComponent(markdown)); html.innerHTML = clone.innerHTML;
    return { markdown, plain, html: html.outerHTML };
  } finally { owner.unload(); root.remove(); }
}
async function writeElementCopy(payload, doc) {
  payload.plain = typeof payload.plain === 'string' && payload.plain.length ? payload.plain : String(payload.markdown || '');
  let mobile = !!doc.body?.classList?.contains('is-mobile');
  try { mobile ||= !!require('obsidian').Platform?.isMobile; } catch (_) {}
  const nativeWindow = doc.defaultView;
  if (mobile) {
    try { if (nativeWindow.navigator?.clipboard?.writeText) { await nativeWindow.navigator.clipboard.writeText(payload.plain); return; } } catch (_) {}
    try { const bridge = nativeWindow.Capacitor?.Plugins?.Clipboard; if (bridge?.write) { await bridge.write({ string: payload.plain }); return; } } catch (_) {}
    try { const bridge = nativeWindow.cordova?.plugins?.clipboard; if (bridge?.copy) { await new Promise((resolve, reject) => bridge.copy(payload.plain, resolve, reject)); return; } } catch (_) {}
  }
  try {
    const clipboard = require('electron').clipboard;
    if (clipboard?.write) { clipboard.write({ text: payload.plain, html: payload.html }); return; }
  } catch (_) {}
  const win = doc.defaultView, clipboard = win.navigator?.clipboard;
  if (clipboard?.write && win.ClipboardItem) {
    try { await clipboard.write([new win.ClipboardItem({ 'text/plain': new win.Blob([payload.plain], { type: 'text/plain' }), 'text/html': new win.Blob([payload.html], { type: 'text/html' }) })]); return; } catch (_) {}
  }
  if (clipboard?.writeText) { try { await clipboard.writeText(payload.plain); return; } catch (_) {} }
  const input = doc.createElement('textarea'); input.value = payload.plain; input.style.cssText = 'position:fixed;left:-100000px;top:0';
  const active = doc.activeElement, selection = win.getSelection(), ranges = selection ? Array.from({ length: selection.rangeCount }, (_, index) => selection.getRangeAt(index).cloneRange()) : [];
  const start = active?.selectionStart, end = active?.selectionEnd;
  const copy = event => { event.preventDefault(); event.clipboardData.setData('text/plain', payload.plain); event.clipboardData.setData('text/html', payload.html); };
  doc.addEventListener('copy', copy); doc.body.appendChild(input);
  let copied = false;
  try { input.focus?.({ preventScroll: true }); input.select(); input.setSelectionRange?.(0, input.value.length); copied = !!doc.execCommand?.('copy'); }
  finally { doc.removeEventListener('copy', copy); input.remove(); active?.focus?.({ preventScroll: true }); if (selection) { selection.removeAllRanges(); for (const range of ranges) selection.addRange(range); } if (typeof start === 'number') active.setSelectionRange?.(start, end); }
  if (!copied) { if (clipboard?.writeText) await clipboard.writeText(payload.plain); else throw Error('Não foi possível acessar a área de transferência.'); }
}
class ElementControls extends ElementComponent {
  constructor(plugin) {
    super(); this.plugin = plugin; this.app = plugin.app; this.documents = new Map(); this.headings = new WeakMap(); this.positionTask = null; this.positionEntries = new WeakMap(); this.copiers = new Map(); this.plainPaste = new WeakMap();
    this.copy = PRISMA_CONTROLS[PRISMA_COPY_FIELD].standard; this.position = PRISMA_CONTROLS[PRISMA_POSITION_FIELD].standard;
    const controls = this;
    this.copyProvider = { settings: ELEMENT_COPY_SETTINGS, get _loaded() { return !externalCopier(controls.app); }, modeFor: file => this.fileCopyMode(file), displayLevels: () => [1, 2, 3, 4, 5, 6], copyAt: (file, source, line) => this.copyAt(file, source, line) };
  }
  onload() {
    this.running = true;
    SearchPlugin.nativeTools.installEditorCopiers(this);
    SearchPlugin.nativeTools.installLock(this);
    this.copyRibbon = this.plugin.addRibbonIcon(COPY_ICONS[1], COPY_LABELS[1], () => this.plugin.changePrismaControl(PRISMA_COPY_FIELD));
    this.positionRibbon = this.plugin.addRibbonIcon('mouse-pointer-2', POSITION_COMMAND, () => this.plugin.changePrismaControl(PRISMA_POSITION_FIELD));
    this.lockRibbon = this.plugin.addRibbonIcon(LOCK_ICONS.falso, LOCK_COMMAND, () => this.plugin.changePrismaControl(PRISMA_LOCK_FIELD));
    this.updateRibbon(this.copyRibbon, this.copyLabel()); this.updateRibbon(this.positionRibbon, this.positionLabel()); this.updateRibbon(this.lockRibbon, this.lockLabel());
    this.plugin.addCommand({ id: 'alternar-copiador', name: COPY_TOGGLE, icon: 'copy', callback: () => this.plugin.changePrismaControl(PRISMA_COPY_FIELD, true) });
    this.plugin.addCommand({ id: 'alternar-posicionamento', name: POSITION_TOGGLE, icon: 'mouse-pointer-2', callback: () => this.plugin.changePrismaControl(PRISMA_POSITION_FIELD, true) });
    this.plugin.addCommand({ id: 'trancar', name: LOCK_TOGGLE, icon: 'lock', callback: () => this.plugin.changePrismaControl(PRISMA_LOCK_FIELD, true) });
    this.registerEvent(this.app.workspace.on('file-open', () => { this.sync(); this.enter(true); }));
    for (const event of ['active-leaf-change', 'layout-change']) this.registerEvent(this.app.workspace.on(event, () => { this.sync(); this.enter(); }));
    this.registerEvent(this.app.vault.on('modify', () => this.hideAll()));
    this.registerEvent(this.app.metadataCache.on('changed', () => this.syncCopiers()));
    this.plugin.registerMarkdownPostProcessor((element, context) => this.trackHeadings(element, context));
    this.app.workspace.onLayoutReady?.(() => { if (this.running) { this.sync(); this.enter(true); } });
    this.sync();
    const interval = setInterval(() => { this.sync(); this.enter(); this.plugin.search.autofocus.refresh(); }, 1000); this.register(() => clearInterval(interval));
  }
  ready() {
    this.configured = true;
    this.releaseWaiting?.();
    const leaf = this.app.workspace.activeLeaf, view = leaf?.view;
    if (this.interacted && view?.file) {
      const record = this.plugin.search.navigation.records?.get(leaf);
      this.positionEntries.set(leaf, { view, path: view.file.path, mode: view.getMode?.(), opening: record?.path === view.file.path ? record : null });
    } else this.enter(true);
  }
  waitForConfig() {
    if (this.releaseWaiting) return;
    const doc = this.copyRibbon?.ownerDocument || document, events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    const interact = () => { this.interacted = true; };
    for (const event of events) doc.addEventListener(event, interact, true);
    this.releaseWaiting = () => { for (const event of events) doc.removeEventListener(event, interact, true); };
    this.register(this.releaseWaiting);
  }
  announce(field) {
    const label = { [PRISMA_COPY_FIELD]: this.copyLabel(), [PRISMA_POSITION_FIELD]: this.positionLabel(), [PRISMA_LOCK_FIELD]: this.lockLabel() }[field];
    this.stateNotice?.hide();
    this.stateNotice = new ElementNotice('Prisma: ' + label + '.', PRISMA_STATE_NOTICE);
  }
  warnLock() {
    const now = Date.now(), recent = now - (this.lockWarned || 0) < PRISMA_LOCK_NOTICE;
    if (recent) return;
    this.lockWarned = now;
    setTimeout(() => new ElementNotice('Prisma: Trancado. Para editar ou apagar, clique no botão ' + LOCK_LABELS.verdadeiro + ' ou use o comando ' + LOCK_TOGGLE + '.', PRISMA_LOCK_NOTICE), 0);
  }
  applyConfig(config, clicked = false) {
    this.correctPaste = config[PRISMA_PASTE_FIELD];
    const locked = config[PRISMA_LOCK_FIELD] === LOCKED;
    if (this.locked !== locked) {
      this.locked = locked;
      this.updateRibbon(this.lockRibbon, this.lockLabel());
      this.refreshLock?.();
    }
    const position = config[PRISMA_POSITION_FIELD], copy = config[PRISMA_COPY_FIELD][0];
    const positionChanged = this.position !== position, copyChanged = this.copy !== copy;
    if (positionChanged) {
      this.cancelPosition();
      this.position = position;
      const leaf = this.app.workspace.activeLeaf;
      if (clicked && leaf?.view?.file) this.positionEntries.set(leaf, { view: leaf.view, path: leaf.view.file.path, mode: leaf.view.getMode?.() });
    }
    if (positionChanged || this.positionState !== config.positionState) {
      this.positionState = config.positionState;
      this.updateRibbon(this.positionRibbon, this.positionLabel());
    }
    const copyStateChanged = this.copyState !== config.copyState;
    this.copy = copy; this.copyState = config.copyState;
    if (copyChanged || copyStateChanged) this.updateRibbon(this.copyRibbon, this.copyLabel());
    if (copyChanged) this.sync(true);
  }
  copyLabel() { return COPY_STATES[this.copyState]?.label || COPY_LABELS[this.copy]; }
  copyIcon() { return COPY_STATES[this.copyState]?.icon || COPY_ICONS[this.copy]; }
  lockLabel() { return LOCK_LABELS[this.locked ? 'verdadeiro' : 'falso']; }
  lockIcon() { return LOCK_ICONS[this.locked ? 'verdadeiro' : 'falso']; }
  positionIcon() { return POSITION_STATES[this.positionState]?.icon || (POSITION_LABELS[this.position] ? positionIcon(this.position) : POSITION_CUSTOM.icon); }
  positionLabel() { return POSITION_STATES[this.positionState]?.label || positionLabel(this.position); }
  noteProperties(source) {
    const frontmatter = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/.exec(source);
    if (!frontmatter) return null;
    try {
      const properties = require('obsidian').parseYaml(frontmatter[1]);
      if (typeof properties?.posicionar === 'number') properties.posicionar = /^posicionar:[ \t]*([0-9]+(?:\.[0-9]+)?)[ \t]*(?:#.*)?\r?$/m.exec(frontmatter[1])?.[1] ?? properties.posicionar;
      return properties;
    } catch (_) { return null; }
  }
  copyMode(properties) {
    const value = properties?.[PRISMA_COPY_FIELD];
    if (typeof value === 'boolean') return value ? '2' : '1';
    return typeof value === 'number' && COPY_LABELS[value] ? String(value) : this.copy;
  }
  fileCopyMode(file) { return this.copyMode(file && this.app.metadataCache.getFileCache(file)?.frontmatter); }
  syncCopiers() {
    const modes = new Map();
    for (const [wrap, file] of this.copiers) {
      if (!modes.has(file)) modes.set(file, this.fileCopyMode(file));
      const mode = modes.get(file);
      if (wrap.dataset.prismaCopy !== mode) wrap.dataset.prismaCopy = mode;
    }
  }
  async editLine(leaf, path, line) {
    const { workspace } = this.app, { navigation } = this.plugin.search;
    navigation.mark(leaf, path);
    if (leaf.view.getMode() !== 'source') {
      const state = leaf.getViewState();
      await leaf.setViewState({ ...state, state: { ...state.state, mode: 'source' } });
    }
    workspace.setActiveLeaf(leaf, { focus: true });
    navigation.cancelWritingCursor?.();
    this.cancelPosition();
    const { editor } = leaf.view, position = { line, ch: editor.getLine(line).length };
    editor.setCursor(position);
    editor.scrollIntoView({ from: position, to: position }, true);
    editor.focus();
  }
  updateRibbon(element, label) {
    if (!element) return;
    const icon = element === this.copyRibbon ? this.copyIcon() : element === this.lockRibbon ? this.lockIcon() : this.positionIcon();
    const item = this.app.workspace.leftRibbon?.items?.find(item => item.buttonEl === element);
    if (item) { item.title = label; item.icon = icon; }
    element.setAttribute('aria-label', label);
    elementTooltip?.(element, label, { placement: 'right' });
    elementIcon(element, icon);
    if (element === this.copyRibbon) { element.classList.remove('is-active'); element.classList.add('prisma-copy-ribbon'); }
    else if (element === this.positionRibbon) element.classList.add('prisma-position-ribbon');
    this.app.mobileNavbar?.updateRibbonMenuItem?.();
    for (const doc of this.documents.keys()) this.updateMobileRibbon(doc.body);
  }
  updateMobileRibbon(root) {
    const availability = this.plugin.navigationAvailabilityByDocument?.get(root?.ownerDocument);
    if (!root?.ownerDocument?.body?.classList.contains('is-mobile')) return;
    const entries = new Set(root.querySelectorAll?.('.menu-item') || []);
    const containing = root.closest?.('.menu-item'); if (containing) entries.add(containing);
    for (const entry of entries) {
      const title = entry.querySelector('.menu-item-title');
      const text = title?.textContent;
      if (text === PRISMA_SETUP_LABEL || text === 'Prisma') {
        const label = this.plugin.prismaPage ? 'Prisma' : PRISMA_SETUP_LABEL;
        if (text !== label) title.textContent = label;
        this.plugin.paintPageButton(entry);
        continue;
      }
      const navigation = FOLDER_STEPS.findIndex(step => step.label === text);
      if (navigation >= 0) {
        setFolderNavigationState(entry, navigation, !!availability?.[navigation]);
        continue;
      }
      const position = POSITION_TITLES.has(text);
      const copy = COPY_TITLES.includes(text);
      if (!position && !copy) continue;
      entry.classList.toggle('prisma-position-ribbon', position);
      entry.classList.toggle('prisma-copy-ribbon', copy);
      const label = position ? this.positionLabel() : this.copyLabel();
      if (text !== label) title.textContent = label;
      const icon = position ? this.positionIcon() : this.copyIcon();
      const iconEl = entry.querySelector('.menu-item-icon');
      if (iconEl && iconEl.dataset.prismaIcon !== icon) { iconEl.dataset.prismaIcon = icon; elementIcon(iconEl, icon); }
    }
    const toolbarSelector = '.mobile-toolbar .mobile-toolbar-option, .mobile-toolbar button';
    const toolbarButtons = new Set(root.querySelectorAll?.(toolbarSelector) || []);
    const toolbarButton = root.closest?.(toolbarSelector); if (toolbarButton) toolbarButtons.add(toolbarButton);
    for (const button of toolbarButtons) {
      const id = button.getAttribute('data-command-id') || button.getAttribute('data-command');
      const title = button.getAttribute('aria-label') || button.getAttribute('title') || '';
      const matches = (command, ...labels) => id === this.plugin.manifest.id + ':' + command || labels.some(label => title === label || title === this.plugin.manifest.name + ': ' + label);
      const navigation = matches('avancar-nota', FOLDER_STEPS[1].label) ? 1 : matches('voltar-nota', FOLDER_STEPS[0].label) ? 0 : null;
      if (navigation !== null) {
        setFolderNavigationState(button, navigation, !!availability?.[navigation]);
        continue;
      }
      const opensPrisma = matches('abrir-pagina-plugin', PRISMA_OPEN_COMMAND, PRISMA_SETUP_LABEL, 'Prisma');
      const label = matches('alternar-posicionamento', POSITION_TOGGLE, ...POSITION_TITLES) ? this.positionLabel() : matches('alternar-copiador', COPY_TOGGLE, ...COPY_TITLES) ? this.copyLabel() : opensPrisma ? this.plugin.manifest.name + ': ' + PRISMA_OPEN_COMMAND : null;
      if (!label) continue;
      if (opensPrisma) this.plugin.paintPageButton(button);
      if (title !== label) button.setAttribute('aria-label', label);
      if (button.hasAttribute('title') && button.getAttribute('title') !== label) button.setAttribute('title', label);
    }
    const navbar = this.app.mobileNavbar;
    const quick = this.app.vault.getConfig?.('mobileQuickRibbonItem');
    const item = this.app.workspace.leftRibbon?.items?.find(item => item.id === quick);
    const button = navbar?.ribbonMenuItemEl;
    if (button) {
      button.classList.toggle('prisma-position-ribbon', !!item && item.buttonEl === this.positionRibbon);
      this.plugin.paintPageButton(button, item?.buttonEl === this.plugin.pageRibbon);
      const step = item && [this.plugin.backRibbon, this.plugin.advanceRibbon].indexOf(item.buttonEl);
      if (step === 0 || step === 1) setFolderNavigationState(button, step, !!availability?.[step]);
      else if (button.hasAttribute('data-prisma-folder-step')) {
        button.removeAttribute('data-prisma-folder-step');
        button.removeAttribute('aria-disabled');
        button.classList.remove('prisma-navigation-unavailable', 'prisma-navigation-clicked');
        if (button.tagName === 'BUTTON') button.disabled = false;
      }
    }
  }
  sync(refresh = false) {
    if (!this.running) return;
    this.plugin.updateNavigation?.();
    if (this.plugin.prefersBeta?.()) { this.plugin.unload(); return; }
    for (const state of this.documents.values()) if (state.target && this.isEditingSection(state.target, state.heading)) this.hide(state);
    const external = externalCopier(this.app), changed = this.external !== external;
    this.external = external;
    const docs = new Set();
    for (const leaf of this.app.workspace.getLeavesOfType('markdown')) if (leaf.view.containerEl?.ownerDocument) docs.add(leaf.view.containerEl.ownerDocument);
    if (this.copyRibbon?.ownerDocument) docs.add(this.copyRibbon.ownerDocument);
    for (const doc of docs) this.watchDocument(doc);
    this.plugin.paintSwitches();
    for (const [doc, state] of this.documents) {
      doc.querySelectorAll(PRISMA_PROPERTIES).forEach(updateProperty);
      const active = !external;
      if (doc.body.classList.contains('prisma-copy-active') !== active) doc.body.classList.toggle('prisma-copy-active', active);
      if (!active) this.hide(state);
    }
    this.syncCopiers();
    const editorActive = external ? null : this.copy;
    if (this.editorCopyActive !== editorActive) { this.editorCopyActive = editorActive; this.refreshEditorCopiers?.(); }
    if (changed || refresh) for (const box of this.plugin.search.boxes) box.schedule(true);
  }
  watchDocument(doc) {
    if (!doc.body) return;
    const missing = !doc.body.classList.contains('prisma-elements');
    if (missing) doc.body.classList.add('prisma-elements');
    this.plugin.paintSwitches(doc);
    const current = this.documents.get(doc);
    if (current) {
      if (!current.button.isConnected) doc.body.appendChild(current.button);
      if (missing) this.markBlocks(doc.body);
      return;
    }
    this.markBlocks(doc.body);
    const refreshProperty = event => {
      const property = event.target?.closest?.(PRISMA_PROPERTIES);
      if (property) updateProperty(property);
    };
    for (const event of ['input', 'change']) this.registerDomEvent(doc, event, refreshProperty);
    this.register(() => doc.querySelectorAll('.prisma-property-active').forEach(property => property.classList.remove('prisma-property-active')));
    this.register(() => doc.querySelectorAll('.prisma-property-icon').forEach(icon => icon.remove()));
    const button = doc.createElement('button'); button.className = 'prisma-copy-popover clickable-icon'; button.type = 'button';
    const copyIcon = doc.createElement('span'); elementIcon(copyIcon, 'copy'); button.appendChild(copyIcon);
    const labelKey = Symbol.for('prisma-copy-label-counter'); doc[labelKey] = (doc[labelKey] || 0) + 1;
    const copyLabel = doc.createElement('span'); copyLabel.hidden = true; copyLabel.id = 'prisma-copy-label-' + doc[labelKey]; copyLabel.textContent = 'Copiar seção';
    button.appendChild(copyLabel); button.setAttribute('aria-labelledby', copyLabel.id); doc.body.appendChild(button);
    const state = { doc, button, copyIcon, copyLabel, generation: 0 }; this.documents.set(doc, state);
    const ownerKey = Symbol.for('prisma-element-controls');
    const owners = doc[ownerKey] ||= new Set(); owners.add(this);
    this.updateMobileRibbon(doc.body);
    if (doc.defaultView) this.registerDomEvent(doc.defaultView, 'focus', () => {
      this.plugin.navigationDocument = doc;
      this.plugin.updateNavigation();
    });
    const Observer = doc.defaultView?.MutationObserver;
    if (Observer) {
      const observer = new Observer(records => {
        for (const record of records) {
          if (record.type === 'attributes') {
            if (record.target === doc.body) {
              if (!doc.body.classList.contains('prisma-elements')) { doc.body.classList.add('prisma-elements'); this.markBlocks(doc.body); }
              this.plugin.paintSwitches(doc);
              const active = !externalCopier(this.app);
              if (doc.body.classList.contains('prisma-copy-active') !== active) doc.body.classList.toggle('prisma-copy-active', active);
            } else if (record.target.matches?.('.cm-embed-block, .cm-preview-code-block, .el-pre, .block-language-pesquisa-nativa, .pn-box, .block-language-relogio-transparente, .relogio-transparente, .block-language-boas-vindas, .boas-vindas, .block-language-prisma, .edit-block-button, .code-block-flair')) this.markBlocks(record.target);
          }
          const dated = record.target.nodeType === 1 && record.target.closest('.date-input')?.closest(PRISMA_PROPERTIES);
          if (dated) updateProperty(dated);
          for (const node of record.addedNodes) if (node.nodeType === 1) {
            const content = '.block-language-pesquisa-nativa, .pn-box, .block-language-relogio-transparente, .relogio-transparente, .block-language-boas-vindas, .boas-vindas, .block-language-prisma, .edit-block-button, .code-block-flair';
            if (node.matches(content) || node.querySelector(content)) this.markBlocks(node);
            const property = node.closest(PRISMA_PROPERTIES);
            if (property) updateProperty(property);
            else node.querySelectorAll(PRISMA_PROPERTIES).forEach(updateProperty);
            this.updateMobileRibbon(node);
          }
          if (record.type !== 'attributes' && record.target.nodeType === 1 && record.target.closest?.('.menu-item')) this.updateMobileRibbon(record.target);
        }
      });
      observer.observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); this.register(() => observer.disconnect());
    }
    this.registerDomEvent(doc, 'pointerover', event => this.over(state, event));
    this.registerDomEvent(doc, 'pointermove', event => this.over(state, event));
    this.registerDomEvent(doc, 'pointerout', event => {
      if (state.heading?.contains(event.relatedTarget) || button.contains(event.relatedTarget)) return;
      clearTimeout(state.timer); state.timer = setTimeout(() => this.hide(state), 90);
    });
    this.registerDomEvent(doc, 'scroll', () => this.hide(state), true);
    this.registerDomEvent(doc, 'pointerdown', event => { if (!button.contains(event.target)) this.hide(state); }, true);
    this.registerDomEvent(doc, 'selectionchange', () => { if (state.target && this.isEditingSection(state.target, state.heading)) this.hide(state); });
    this.registerDomEvent(doc, 'keydown', () => this.hide(state), true);
    this.registerDomEvent(doc, 'keydown', event => { if ((event.ctrlKey || event.metaKey) && event.shiftKey && (event.key || '').toLowerCase() === 'v') this.plainPaste.set(doc, Date.now()); else this.plainPaste.delete(doc); }, true);
    const inputView = target => {
      const content = target?.closest?.('.cm-content[contenteditable="true"]');
      if (!content) return null;
      const host = content.closest('.pn-native-editor');
      const embedded = host && SearchPlugin.nativeTools.nativeCopyEditors.get(host);
      const view = embedded || this.app.workspace.getLeavesOfType('markdown').map(leaf => leaf.view).find(view => view.editor?.cm?.contentDOM === content) || this.app.workspace.activeEditor;
      return view?.editor?.cm?.contentDOM === content ? view : null;
    };
    this.registerDomEvent(doc, 'paste', event => {
      if (event.target?.closest?.('input, textarea, select')) return;
      const view = inputView(event.target);
      if (view) this.handlePaste(event, view.editor);
    }, true);
    this.registerDomEvent(doc, 'beforeinput', event => {
      if (!this.correctPaste || event.inputType !== 'insertText' || !event.cancelable || !/[\r\n]/.test(event.data || '')) return;
      if (event.target?.closest?.('input, textarea, select, table')) return;
      const cm = inputView(event.target)?.editor.cm;
      if (!cm || cm.composing || cm.state.readOnly) return;
      event.preventDefault(); event.stopImmediatePropagation();
      cm.dispatch(cm.state.replaceSelection(event.data), { userEvent: 'input.paste', scrollIntoView: true });
    }, true);
    if (doc.defaultView) this.registerDomEvent(doc.defaultView, 'resize', () => this.hide(state));
    this.registerDomEvent(button, 'pointerdown', event => { event.preventDefault(); event.stopPropagation(); });
    this.registerDomEvent(button, 'click', async event => {
      event.preventDefault(); event.stopPropagation();
      if (!state.target || this.fileCopyMode(state.target.file) === '0' || externalCopier(this.app)) return;
      try {
        const copied = await this.copyTarget(await this.target(state.heading), SearchPlugin.nativeTools.sectionCopyMode(event), doc);
        if (copied !== false) SearchPlugin.nativeTools.confirmIcon(state.copyIcon, 'check', 'copy', this);
      } catch (error) { new ElementNotice(prismaMessage(error.message)); }
    });
    this.register(() => { clearTimeout(state.timer); button.remove(); });
    this.register(() => {
      owners.delete(this);
      if (owners.size) return;
      delete doc[ownerKey]; doc.body.classList.remove('prisma-elements', 'prisma-copy-active');
      for (const node of doc.querySelectorAll('.prisma-native-block, .prisma-edit-block-control')) node.classList.remove('prisma-native-block', 'prisma-edit-block-control');
    });
  }
  markBlocks(root) {
    const content = '.block-language-pesquisa-nativa, .pn-box, .block-language-relogio-transparente, .relogio-transparente, .block-language-boas-vindas, .boas-vindas, .block-language-prisma';
    const boundaries = '.markdown-source-view, .markdown-preview-view, .internal-embed, .markdown-embed, .file-embed, .media-embed, .pn-native-editor';
    const containers = '.cm-embed-block, .cm-preview-code-block, .el-pre, ' + content;
    const wrappers = new Set();
    const containing = root.closest?.('.prisma-native-block'); if (containing) wrappers.add(containing);
    const nodes = root.matches?.(content) ? [root, ...root.querySelectorAll(content)] : [...root.querySelectorAll(content)];
    for (const node of nodes) {
      for (let wrapper = node; wrapper && !wrapper.matches(boundaries); wrapper = wrapper.parentElement) {
        if (wrapper.matches(containers)) {
          if (!wrapper.classList.contains('prisma-native-block')) wrapper.classList.add('prisma-native-block');
          wrappers.add(wrapper);
        }
      }
    }
    for (const wrapper of wrappers) for (const control of wrapper.querySelectorAll('.edit-block-button, .code-block-flair')) if (control.closest(containers) === wrapper && !control.classList.contains('prisma-edit-block-control')) control.classList.add('prisma-edit-block-control');
  }
  trackHeadings(element, context) {
    const doc = element.ownerDocument; if (doc) this.watchDocument(doc);
    for (const heading of element.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
      if (SearchPlugin.nativeTools.searchOnlyHeading(heading)) continue;
      if (heading.closest('.hover-popover') !== element.closest('.hover-popover')) continue;
      const citation = heading.closest('.internal-embed[src]');
      if (citation && citation !== element.closest('.internal-embed[src]') && element.contains(citation)) continue;
      const info = context.getSectionInfo?.(heading) || context.getSectionInfo?.(element);
      const file = this.app.vault.getAbstractFileByPath(context.sourcePath) || this.app.metadataCache.getFirstLinkpathDest(context.sourcePath, context.sourcePath);
      this.headings.set(heading, { path: context.sourcePath, file: file?.extension === 'md' ? file : null, line: info?.lineStart });
      if (file?.extension === 'md' && !heading.hasAttribute('data-prisma-source-path')) heading.setAttribute('data-prisma-source-path', file.path);
      if (SearchPlugin.nativeTools.editorManagedText(heading) || heading.closest('.pn-result-list, .pn-result-body, .pn-results') && !heading.closest('.internal-embed') || typeof context.addChild !== 'function' || heading.querySelector(':scope > .prisma-copier')) continue;
      const owner = new ElementRenderChild(heading);
      const wrap = SearchPlugin.nativeTools.sectionCopyButton(heading.ownerDocument, this, () => this.target(heading), owner, this.fileCopyMode(file));
      this.copiers.set(wrap, file);
      heading.appendChild(wrap); owner.register(() => { this.copiers.delete(wrap); wrap.remove(); }); context.addChild(owner);
    }
  }
  async over(state, event) {
    if (state.button.contains(event.target)) { clearTimeout(state.timer); return; }
    if (externalCopier(this.app)) { this.hide(state); return; }
    const heading = event.target?.closest?.('h1,h2,h3,h4,h5,h6,.HyperMD-header,.inline-title');
    if (SearchPlugin.nativeTools.searchOnlyHeading(heading)) { this.hide(state); return; }
    if (!heading || heading.closest('.suggestion-container,.popover.hover-popover .prisma-copy-popover')) return;
    if (heading.querySelector('.prisma-copier')) { this.hide(state); return; }
    if (heading.closest('.pn-results') && !heading.closest('.internal-embed,.pn-native-editor')) return;
    const signature = heading.getAttribute('data-heading') || heading.textContent;
    if (state.heading === heading && state.target && state.signature === signature) { clearTimeout(state.timer); return; }
    if (state.pending === heading && state.pendingSignature === signature) return;
    this.hide(state); const generation = state.generation;
    state.pending = heading; state.pendingSignature = signature;
    try {
      const target = await this.target(heading);
      if (!target || this.fileCopyMode(target.file) === '0' || generation !== state.generation || !heading.isConnected || !this.running || this.isEditingSection(target, heading)) return;
      if ((heading.getAttribute('data-heading') || heading.textContent) !== signature) return;
      state.heading = heading; state.target = target; state.signature = signature;
      const rect = heading.getBoundingClientRect();
      const range = state.doc.createRange(); range.selectNodeContents(heading);
      const rendered = [...range.getClientRects()];
      for (const element of heading.querySelectorAll('a, svg, img, .pn-search-reference')) rendered.push(...element.getClientRects());
      const textRects = rendered.filter(rect => rect.width > 0 && rect.height > 2);
      const line = textRects.reduce((last, item) => !last || item.bottom > last.bottom ? item : last, null) || rect;
      const lineRects = textRects.filter(item => item.bottom > line.top && item.top < line.bottom);
      const end = { right: Math.max(line.right, ...lineRects.map(item => item.right)), top: line.top, height: line.height };
      const width = state.doc.documentElement.clientWidth;
      const fits = end.right + 34 <= width - 8;
      state.button.style.left = Math.max(rect.left, Math.min(fits ? end.right + 8 : end.right - 26, width - 34)) + 'px';
      state.button.style.top = (fits ? Math.max(rect.top, end.top + (end.height - 26) / 2) : line.bottom + 8) + 'px';
      const label = target.full ? 'Copiar nota' : 'Copiar seção';
      if (state.copyLabel.textContent !== label) state.copyLabel.textContent = label;
      state.button.classList.add('is-visible');
    } catch (_) { this.hide(state); }
    finally { if (state.generation === generation) { state.pending = null; state.pendingSignature = null; } }
  }
  isEditingSection(target, heading) {
    const host = heading?.closest?.('.pn-native-editor');
    const embedded = host && SearchPlugin.nativeTools.nativeCopyEditors.get(host);
    const view = embedded || this.app.workspace.getActiveViewOfType?.(ElementMarkdownView);
    if (!view || (!embedded && view.getMode() !== 'source') || view.file?.path !== target.file.path || !view.editor) return false;
    if (target.full) return heading === heading.ownerDocument.activeElement || heading.contains(heading.ownerDocument.activeElement);
    const section = SearchPlugin.nativeTools.parseNote(view.editor.getValue()).find(section => section.level && section.line === target.line);
    if (!section) return false;
    const end = section.line + section.headingMarkdown.split('\n').length - 1;
    const selections = view.editor.listSelections?.() || [{ anchor: view.editor.getCursor(), head: view.editor.getCursor() }];
    return selections.some(({ anchor, head }) => Math.min(anchor.line, head.line) <= end && Math.max(anchor.line, head.line) >= section.line);
  }
  hide(state) { clearTimeout(state.timer); state.generation++; state.heading = null; state.target = null; state.signature = null; state.pending = null; state.pendingSignature = null; if (state.button.classList.contains('is-visible')) state.button.classList.remove('is-visible'); }
  hideAll() { for (const state of this.documents.values()) this.hide(state); }
  async target(heading) {
    if (!heading || SearchPlugin.nativeTools.searchOnlyHeading(heading)) return null;
    const editorHost = heading.closest('.pn-native-editor');
    const embedded = editorHost && SearchPlugin.nativeTools.nativeCopyEditors.get(editorHost);
    const view = embedded || this.app.workspace.getLeavesOfType('markdown').map(leaf => leaf.view).find(view => view instanceof ElementMarkdownView && view.containerEl.contains(heading));
    const marker = this.headings.get(heading);
    const citation = heading.closest('.internal-embed[src]');
    const scope = heading.closest('[data-prisma-source-path]');
    const scoped = scope && (!citation || !scope.contains(citation));
    const ownPath = heading.getAttribute('data-prisma-source-path');
    const ownFile = ownPath && (this.app.vault.getAbstractFileByPath(ownPath) || this.app.metadataCache.getFirstLinkpathDest(ownPath, marker?.path || ownPath));
    const markedFile = marker?.file || (marker?.path && (this.app.vault.getAbstractFileByPath(marker.path) || this.app.metadataCache.getFirstLinkpathDest(marker.path, marker.path)));
    let file = embedded?.file || ownFile || markedFile || view?.file;
    if (!embedded && !ownFile && !markedFile && scoped) file = this.app.vault.getAbstractFileByPath(scope.getAttribute('data-prisma-source-path')) || file;
    else if (!embedded && !ownFile && !markedFile && citation) {
      const target = citation.getAttribute('src').split('|')[0].split('#')[0];
      file = this.app.metadataCache.getFirstLinkpathDest(target, scope?.getAttribute('data-prisma-source-path') || marker?.path || view?.file?.path || '') || file;
    }
    if (!file || file.extension !== 'md') return null;
    const editor = embedded?.editor || (!scoped && !citation && view?.file?.path === file.path && view?.getMode() === 'source' ? view.editor : null);
    const source = editor ? editor.getValue() : await this.noteSource(file);
    const full = heading.classList.contains('inline-title');
    if (full) return { file, source, line: 0, full: true };
    const sections = SearchPlugin.nativeTools.parseNote(source).filter(section => section.level);
    const cm = editor?.cm;
    if (cm?.posAtDOM && heading.closest('.cm-editor')) {
      try {
        const line = editor.offsetToPos(cm.posAtDOM(heading)).line;
        const section = sections.find(section => section.line === line);
        if (section) return { file, source, line, full: false };
      } catch (_) {}
    }
    const level = /^H[1-6]$/.test(heading.tagName) ? Number(heading.tagName.slice(1)) : Number([...heading.classList].find(name => /^HyperMD-header-[1-6]$/.test(name))?.slice(-1));
    const clone = heading.cloneNode(true); clone.querySelectorAll('.plugin-copy-section-buttons, .prisma-copier, .pn-sr-only, [hidden]').forEach(node => node.remove());
    const text = heading.getAttribute('data-heading') || clone.textContent;
    const plain = value => value.replace(/<[^>]*>|[*_`]/g, '').replace(/^\s*#{1,6}\s*/, '').replace(/\s+/g, ' ').trim();
    let matches = sections.filter(section => section.level === level && plain(section.title) === plain(text));
    if (!matches.length) matches = sections.filter(section => section.level === level && SearchPlugin.nativeTools.displayedHeading(section.title) === SearchPlugin.nativeTools.displayedHeading(text));
    const copyLine = heading.getAttribute('data-prisma-copy-line');
    const exact = matches.find(section => section.line === (copyLine === null ? marker?.line : Number(copyLine)));
    const section = exact || (matches.length === 1 ? matches[0] : duplicateCopySection(matches, renderedSectionText(heading, level)));
    return section ? { file, source, line: section.line, full: false } : null;
  }
  async noteSource(file) {
    const view = this.app.workspace.getLeavesOfType('markdown').map(leaf => leaf.view).find(view => view instanceof ElementMarkdownView && view.file?.path === file.path);
    return view ? view.getViewData() : this.app.vault.cachedRead(file);
  }
  copyTarget(target, mode, doc) {
    if (!target) throw new Error('Não foi possível localizar a seção desta prévia.');
    return this.copyAt(target.file, target.source, target.line, target.full, mode, doc);
  }
  async copyAt(file, source, line, full = false, mode = 'content', doc = this.app.workspace.activeLeaf?.view?.containerEl?.ownerDocument || document) {
    const request = this.copyRequest = (this.copyRequest || 0) + 1;
    const payload = await elementCopyPayload(this.app, file, source, line, full, doc, mode);
    if (this.running !== false && request === this.copyRequest) { await writeElementCopy(payload, doc); this.lastCopy = payload; return true; }
    return false;
  }
  handlePaste(event, editor) {
    if (event.defaultPrevented || !event.clipboardData) return;
    const doc = event.target?.ownerDocument || document;
    const plain = event.shiftKey || Date.now() - (this.plainPaste.get(doc) || 0) < 1000;
    this.plainPaste.delete(doc);
    const text = event.clipboardData.getData('text/plain');
    const raw = event.clipboardData.getData('text/html');
    if (!raw) {
      if (this.lastCopy && text === this.lastCopy.plain) { event.preventDefault(); editor.replaceSelection(text); }
      return;
    }
    if (!raw.includes('data-prisma-copy')) return;
    const template = doc.createElement('template'); template.innerHTML = raw;
    const marker = template.content.querySelector('[data-prisma-copy]'); if (!marker) return;
    let markdown; try { markdown = decodeURIComponent(marker.getAttribute('data-prisma-copy')); } catch (_) { return; }
    event.preventDefault(); editor.replaceSelection(plain ? text : markdown);
  }
  positionFor(view) {
    if (this.position === '999') return null;
    const source = view?.getViewData?.();
    const properties = typeof source === 'string' ? this.noteProperties(source) : this.app.metadataCache.getFileCache(view.file)?.frontmatter;
    const value = properties?.[PRISMA_POSITION_FIELD];
    const own = typeof value === 'number' || typeof value === 'string' ? String(value).trim() : '';
    const position = POSITION_VALUE.test(own) ? own : this.position;
    return position === '99' ? null : position;
  }
  enter(opened = false) {
    if (!this.configured) { this.waitForConfig(); return; }
    const leaf = this.app.workspace.activeLeaf, view = leaf?.view;
    if (!(view instanceof ElementMarkdownView) || !view.file) { this.cancelPosition(); return; }
    const previous = this.positionEntries.get(leaf);
    const record = this.plugin.search.navigation.records?.get(leaf), opening = record?.path === view.file.path ? record : null;
    if (opening?.loading) { this.cancelPosition(); return; }
    if (this.positionTask?.leaf !== leaf) this.cancelPosition();
    if (this.plugin.search.navigation.modeSwitches.has(leaf)) return;
    const mode = view.getMode();
    if (previous?.path === view.file.path && (previous.opening || null) === opening) {
      if (previous.mode !== mode) {
        this.positionEntries.set(leaf, { view, path: view.file.path, mode, opening });
        if (previous.mode === 'preview' && mode === 'source') this.plugin.search.navigation.scheduleWritingCursor(leaf);
      }
      return;
    }
    this.positionEntries.set(leaf, { view, path: view.file.path, mode, opening }); this.cancelPosition();
    if (opening?.welcomeTransition) return;
    if (this.positionFor(view) && (opened || previous || opening)) this.beginPosition();
  }
  cancelPosition() { const task = this.positionTask; if (!task) return; task.cancelled = true; clearTimeout(task.timer); task.cleanup?.(); this.positionTask = null; }
  beginPosition() {
    const leaf = this.app.workspace.activeLeaf, view = leaf?.view;
    if (!(view instanceof ElementMarkdownView) || !view.file) return;
    const opening = this.plugin.search.navigation.records?.get(leaf);
    const position = this.positionFor(view);
    if (!position) return;
    const task = { leaf, view, path: view.file.path, mode: view.getMode(), position, opening, attempts: 0 };
    if (!this.plugin.search.navigation.isDirected(task)) this.plugin.search.autofocus.suppressCoordinates(task);
    this.positionTask = task;
    const doc = view.containerEl.ownerDocument, cancel = () => this.cancelPosition();
    for (const event of ['pointerdown','keydown','wheel','touchstart']) doc.addEventListener(event, cancel, true);
    task.cleanup = () => { for (const event of ['pointerdown','keydown','wheel','touchstart']) doc.removeEventListener(event, cancel, true); };
    if (task.mode === 'preview') this.applyPosition(task);
    else task.timer = setTimeout(() => this.applyPosition(task), 40);
  }
  async applyPosition(task) {
    const valid = () => this.running && !task.cancelled && this.positionTask === task && this.positionFor(task.view) === task.position && this.app.workspace.activeLeaf === task.leaf && task.leaf.view === task.view && task.view.file?.path === task.path && task.view.getMode() === task.mode && (!task.opening || this.plugin.search.navigation.records?.get(task.leaf) === task.opening);
    if (!valid()) { task.cleanup(); return; }
    try {
      const source = task.view.getViewData();
      const stored = await this.app.vault.cachedRead(task.view.file);
      if (!valid()) { task.cleanup(); return; }
      if (this.plugin.search.navigation.records?.get(task.leaf)?.loading || source !== stored && task.attempts < 3) {
        if (++task.attempts < 50) { task.timer = setTimeout(() => this.applyPosition(task), 40); return; }
        task.cleanup(); return;
      }
      if (this.plugin.search.navigation.isDirected(task)) { task.cleanup(); return; }
      const focus = await SearchPlugin.nativeTools.firstFocusTarget(this.plugin.search, source, task.path);
      if (focus || !valid()) { task.cleanup(); return; }
      const lines = source.split(/\r\n?|\n/);
      const point = SearchPlugin.nativeTools.welcomePositionPoint(source, task.position);
      if (task.mode === 'preview' && task.position === '7') { this.scrollToEnd(task, lines.length - 1); return; }
      if (!point || task.mode === 'preview' && SearchPlugin.nativeTools.welcomePositionApplied(task.view, point)) { task.cleanup(); return; }
      const { line } = point;
      this.plugin.search.autofocus.interaction();
      this.plugin.search.autofocus.positioning = true;
      try {
        if (task.mode === 'source') {
          const editor = task.view.editor, position = { line, ch: lines[line].length };
          editor.setCursor(position);
        } else task.view.setEphemeralState({ scroll: line });
      } finally { this.plugin.search.autofocus.positioning = false; }
    } catch (_) {}
    task.cleanup();
  }
  scrollToEnd(task, line) {
    const { search } = this.plugin, win = task.view.containerEl.ownerDocument.defaultView, started = win.performance.now();
    search.autofocus.interaction();
    search.autofocus.positioning = true;
    try { task.view.setEphemeralState({ scroll: line }); } finally { search.autofocus.positioning = false; }
    let settled = started;
    const apply = () => {
      if (!this.running || task.cancelled) return;
      const now = win.performance.now(), scroller = SearchPlugin.nativeTools.noteScroller(task.view);
      if (this.app.workspace.activeLeaf !== task.leaf || task.view.file?.path !== task.path || task.view.getMode() !== task.mode || !scroller || now - settled > 500 || now - started > 5000) { task.cleanup(); return; }
      const top = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      if (Math.abs(scroller.scrollTop - top) >= 1) { scroller.scrollTop = top; settled = now; }
      win.requestAnimationFrame(apply);
    };
    apply();
  }
  onunload() { this.running = false; this.cancelPosition(); this.hideAll(); this.copiers.clear(); this.documents.clear(); this.app.mobileNavbar?.ribbonMenuItemEl?.classList.remove('prisma-position-ribbon'); }
}

class SearchPane {
  constructor(plugin) {
    this.plugin = plugin; this.app = plugin.app; this.pressing = false;
  }
  start() {
    const { plugin, app: { workspace } } = this;
    this.watchOpening();
    SearchPlugin.nativeTools.toggleSearch = () => this.toggle();
    plugin.register(() => { delete SearchPlugin.nativeTools.toggleSearch; });
    plugin.registerEvent(workspace.on('layout-change', () => this.sync()));
    this.sync();
  }
  enabled(id) { return !!this.app.internalPlugins?.getEnabledPluginById?.(id); }
  get active() { return this.plugin.interfaceActive() && this.enabled('global-search'); }
  leaves(split, type = SEARCH_VIEW) { return this.app.workspace.getLeavesOfType(type).filter(leaf => leaf.getRoot() === split); }
  shows(leaf, split) { return !!leaf && !split.collapsed && leaf.parent?.children?.[leaf.parent.currentTab] === leaf; }
  get visible() {
    const { rightSplit } = this.app.workspace;
    return this.leaves(rightSplit).some(leaf => this.shows(leaf, rightSplit));
  }
  press() {
    this.pressing = true;
    setTimeout(() => { this.pressing = false; }, 0);
  }
  watchOpening() {
    const { workspace } = this.app, pane = this, original = workspace.ensureSideLeaf;
    if (typeof original !== 'function') return;
    const own = Object.hasOwn(workspace, 'ensureSideLeaf');
    const ensure = function (type, side, options) {
      return type === SEARCH_VIEW && pane.active ? pane.open(options) : original.apply(this, arguments);
    };
    workspace.ensureSideLeaf = ensure;
    this.plugin.register(() => {
      if (workspace.ensureSideLeaf !== ensure) return;
      if (own) workspace.ensureSideLeaf = original; else delete workspace.ensureSideLeaf;
    });
  }
  async open({ active, reveal = true, state } = {}) {
    const { workspace } = this.app, pressed = this.pressing;
    this.pressing = false;
    this.sync();
    if (pressed && this.visible) {
      workspace.rightSplit.collapse();
      return this.leaves(workspace.rightSplit)[0];
    }
    let [leaf] = this.leaves(workspace.rightSplit);
    if (!leaf) {
      leaf = workspace.getRightLeaf(false);
      if (!this.plugin.readBarsStorage(SEARCH_VIEW)) this.plugin.writeBarsStorage(SEARCH_VIEW, { index: -1 });
    }
    if (active || reveal) await leaf.loadIfDeferred?.();
    if (state || leaf.view.getViewType() !== SEARCH_VIEW) await leaf.setViewState({ type: SEARCH_VIEW, state });
    if (reveal) await workspace.revealLeaf(leaf);
    if (active) workspace.setActiveLeaf(leaf, { focus: true });
    return leaf;
  }
  async toggle() {
    if (!this.active) return false;
    this.sync();
    if (this.visible) { this.app.workspace.rightSplit.collapse(); return true; }
    const leaf = await this.open({ active: true });
    leaf.view.containerEl?.querySelector('input[type="search"], .search-input-container input')?.focus();
    return true;
  }
  reset() {
    for (const leaf of this.leaves(this.app.workspace.rightSplit)) {
      const { state } = leaf.getViewState();
      if (!state?.query) continue;
      if (typeof leaf.view.setQuery === 'function') leaf.view.setQuery('');
      else leaf.setViewState({ type: SEARCH_VIEW, state: { ...state, query: '' } });
    }
  }
  move(leaf, slot, index = -1) {
    const { parent } = slot, { workspace } = this.app;
    if (typeof leaf.parent?.removeChild !== 'function' || typeof parent?.insertChild !== 'function') { slot.detach(); return; }
    leaf.parent.removeChild(leaf);
    leaf.setDimension?.(null);
    parent.insertChild(index, leaf);
    slot.detach();
    if (workspace.activeLeaf === leaf) {
      const recent = workspace.getMostRecentLeaf(workspace.rootSplit);
      if (recent) workspace.setActiveLeaf(recent, { focus: false });
    }
  }
  sync() {
    const { plugin, app: { workspace } } = this, { leftSplit, rightSplit } = workspace;
    if (!workspace.layoutReady || !leftSplit || !rightSplit) return;
    if (this.active) {
      for (const leaf of this.leaves(leftSplit)) {
        const { parent } = leaf, selected = parent.children[parent.currentTab] === leaf;
        if (!plugin.readBarsStorage(SEARCH_VIEW)) plugin.writeBarsStorage(SEARCH_VIEW, { index: parent.children.indexOf(leaf) });
        this.move(leaf, workspace.getRightLeaf(false));
        const bookmarks = selected && this.leaves(leftSplit, 'bookmarks').find(other => other.parent === parent);
        if (bookmarks) parent.selectTab?.(bookmarks);
      }
      return;
    }
    const placed = !plugin.interfaceActive() && plugin.readBarsStorage(SEARCH_VIEW);
    if (!placed) return;
    plugin.writeBarsStorage(SEARCH_VIEW, null);
    for (const leaf of this.leaves(rightSplit)) this.move(leaf, workspace.getLeftLeaf(false), placed.index);
  }
}
class BarStrip {
  constructor(bars, side, view, core) {
    this.bars = bars; this.app = bars.app; this.side = side; this.view = view; this.core = core;
    this.moved = new Set(); this.flashes = new WeakMap();
  }
  get split() { return this.app.workspace[this.side + 'Split']; }
  newLeaf() {
    const { workspace } = this.app;
    return this.side === 'left' ? workspace.getLeftLeaf(false) : workspace.getRightLeaf(false);
  }
  button(icon, run, label = '', flash = false) {
    const button = createDiv({ cls: 'clickable-icon prisma-bar-action' });
    require('obsidian').setIcon(button, icon);
    if (label) this.label(button, label);
    button.addEventListener('click', () => {
      if (this.dropped === this.holder(button)) return;
      if (flash) this.flash(button);
      run();
    });
    button.addEventListener('pointerdown', event => this.drag(event, this.holder(button)));
    return button;
  }
  holder(button) { return button.closest('.prisma-bar-steps') || button; }
  savedOrder() {
    const saved = this.bars.plugin.readBarsStorage(BARS_ORDER[this.side]), [first, second] = BARS_STEPS;
    return Array.isArray(saved) ? saved.filter(name => typeof name === 'string').map(name => name === second ? first : name).filter((name, index, order) => name !== first || order.indexOf(name) === index) : [];
  }
  flash(button) {
    clearTimeout(this.flashes.get(button));
    button.classList.add('is-active');
    this.flashes.set(button, setTimeout(() => button.classList.remove('is-active'), FOLDER_STEP_CLICK));
  }
  label(button, label) {
    if (button.getAttribute('aria-label') === label) return;
    button.setAttribute('aria-label', label);
    elementTooltip?.(button, label, { placement: 'bottom' });
  }
  group() {
    const group = this.split?.children?.[0];
    return group?.tabHeaderContainerEl && Array.isArray(group.children) ? group : null;
  }
  leaveHost() {
    this.host?.classList.remove('prisma-bars', 'prisma-bars-' + this.side);
    this.releaseHost?.(); this.releaseHost = null;
    this.host = null;
  }
  clear() {
    this.stopDrag?.();
    for (const button of this.buttons?.values() || []) button.remove();
    this.buttons = null;
    for (const header of this.moved) header.style.order = '';
    this.moved.clear();
    this.leaveHost();
  }
  keepGroup() {
    const { workspace } = this.app;
    if (!workspace.layoutReady || this.split?.children?.length !== 0 || !this.bars.search.enabled(this.core)) return;
    this.newLeaf()?.setViewState({ type: this.view });
  }
  sequence(tabs) {
    const names = [...this.buttons.keys()], order = this.savedOrder();
    names.forEach((name, index) => { if (!order.includes(name)) order.splice(index ? order.indexOf(names[index - 1]) + 1 : 0, 0, name); });
    const waiting = [...tabs], shown = [];
    for (const name of order) {
      if (!name.startsWith(BARS_TAB)) {
        const button = this.buttons.get(name);
        if (button && !shown.some(([, element]) => element === button)) shown.push([name, button]);
        continue;
      }
      const index = waiting.findIndex(header => this.tabName(header) === name);
      if (index >= 0) shown.push([name, waiting.splice(index, 1)[0]]);
    }
    return [...shown, ...waiting.map(header => [this.tabName(header), header])];
  }
  tabName(header) { return BARS_TAB + header.getAttribute('data-type'); }
  arrange() {
    if (!this.buttons) return;
    this.keepGroup();
    const group = this.group();
    if (!group) return;
    const host = group.tabHeaderContainerEl;
    if (this.host !== host) {
      this.leaveHost();
      this.host = host;
      this.watchTabs(host);
    }
    host.classList.add('prisma-bars', 'prisma-bars-' + this.side);
    this.bars.syncViews();
    const tabs = group.children.map(leaf => leaf.tabHeaderEl).filter(header => header && !BARS_HIDDEN[this.side].includes(header.getAttribute('data-type')));
    for (const button of this.buttons.values()) if (button.parentElement !== host) host.append(button);
    for (const header of this.moved) if (!tabs.includes(header)) { if (!this.bars.holds(header)) header.style.order = ''; this.moved.delete(header); }
    for (const header of tabs) this.moved.add(header);
    this.shown = this.sequence(tabs);
    this.paint(this.shown);
  }
  paint(shown) {
    shown.forEach(([, element], index) => {
      if (element.style.order !== String(index + 1)) element.style.order = String(index + 1);
    });
  }
  moveTo(element, x) {
    const box = element => element.getBoundingClientRect(), visible = order => order.map(([, other]) => other).filter(other => box(other).width);
    const entry = this.shown.find(([, other]) => other === element);
    const others = this.shown.filter(other => other !== entry);
    let index = others.findLastIndex(([, other]) => { const { left, width } = box(other); return width && left + width / 2 < x; }) + 1;
    while (index && index < others.length && !box(others[index][1]).width) index++;
    others.splice(index, 0, entry);
    const before = visible(this.shown);
    if (visible(others).every((other, index) => other === before[index])) return this.shown;
    return others;
  }
  save(shown) {
    const names = shown.map(([name]) => name), previous = [...this.savedOrder(), ...this.buttons.keys()];
    previous.forEach((name, index) => { if (!names.includes(name)) names.splice(names.indexOf(previous[index - 1]) + 1, 0, name); });
    this.bars.plugin.writeBarsStorage(BARS_ORDER[this.side], names);
    this.arrange();
  }
  watchTabs(host) {
    const tabOf = event => event.target.closest?.('.workspace-tab-header');
    const refuse = event => { if (this.bars.locked && tabOf(event)) { event.preventDefault(); event.stopPropagation(); } };
    const close = event => { if (event.type === 'auxclick' || event.target.closest?.('.workspace-tab-header-inner-close-button')) refuse(event); };
    const drop = event => {
      const tab = this.bars.draggedTab;
      if (!tab) return;
      const x = event.clientX;
      host.win.setTimeout(() => {
        if (this.host !== host) return;
        this.arrange();
        if (this.shown.some(([, element]) => element === tab)) this.save(this.moveTo(tab, x));
      }, 0);
    };
    const events = { dragstart: refuse, contextmenu: refuse, auxclick: close, click: close, drop };
    for (const [name, listener] of Object.entries(events)) host.addEventListener(name, listener, true);
    this.releaseHost = () => { for (const [name, listener] of Object.entries(events)) host.removeEventListener(name, listener, true); };
  }
  drag(event, button) {
    this.dropped = null;
    if (event.button !== 0 || this.bars.locked) return;
    const { win } = button, start = event.clientX;
    let shown = null;
    const move = event => {
      if (!shown && Math.abs(event.clientX - start) < BARS_DRAG) return;
      if (!shown) button.classList.add('prisma-bar-dragging');
      shown = this.moveTo(button, event.clientX);
      this.paint(shown);
    };
    const stop = save => {
      win.removeEventListener('pointermove', move);
      win.removeEventListener('pointerup', up);
      win.removeEventListener('pointercancel', cancel);
      win.removeEventListener('keydown', key, true);
      button.classList.remove('prisma-bar-dragging');
      this.stopDrag = null;
      if (!shown) return;
      this.dropped = button;
      win.setTimeout(() => { if (this.dropped === button) this.dropped = null; }, 0);
      if (save) this.save(shown); else this.arrange();
    };
    const up = () => stop(true), cancel = () => stop(false);
    const key = event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); stop(false); } };
    this.stopDrag = cancel;
    win.addEventListener('pointermove', move);
    win.addEventListener('pointerup', up);
    win.addEventListener('pointercancel', cancel);
    win.addEventListener('keydown', key, true);
  }
}
class SyncButtons {
  constructor(bars) {
    this.bars = bars; this.app = bars.app;
    this.entries = new Map();
  }
  get sync() { return this.app.internalPlugins?.getEnabledPluginById?.('sync'); }
  get connected() {
    try { return !!this.sync?.getRemoteVaultId?.() && !!this.sync.statusIconEl && typeof this.sync.addStatusIconMenuItems === 'function'; } catch (_) { return false; }
  }
  watch(status) {
    if (this.status === status) return;
    this.observer?.disconnect();
    this.observer = null;
    this.status = status;
    const Observer = status?.ownerDocument.defaultView?.MutationObserver;
    if (!Observer) return;
    this.observer = new Observer(() => this.update());
    this.observer.observe(status, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-label'] });
  }
  update() {
    const { workspace, internalPlugins } = this.app;
    this.watch(this.sync && internalPlugins.getPluginById?.('sync')?.statusBarEl);
    this.bars.statusMenu.place(this.status, this.connected);
    const main = workspace.rightSidebarToggleButtonEl, hosts = new Set();
    if (this.connected && main) {
      hosts.add(main);
      for (const { containerEl } of workspace.floatingSplit?.children || []) {
        const header = containerEl?.querySelector('.workspace-tabs.mod-top-right-space > .workspace-tab-header-container');
        if (header) hosts.add(header);
      }
    }
    for (const host of [...this.entries.keys()]) if (!hosts.has(host)) this.remove(host);
    for (const host of hosts) {
      if (!this.entries.has(host)) this.add(host, host === main);
      this.paint(this.entries.get(host).button);
    }
  }
  add(host, main) {
    const button = createDiv({ cls: 'clickable-icon prisma-sync-button', attr: { role: 'button', tabindex: '0' } });
    const open = event => { event.preventDefault(); event.stopPropagation(); this.open(event, button); };
    button.addEventListener('click', open);
    button.addEventListener('contextmenu', open);
    button.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') open(event); });
    if (!main) {
      const element = createDiv('sidebar-toggle-button prisma-sync-window');
      element.append(button);
      host.append(element);
      this.entries.set(host, { button, remove: () => element.remove() });
      return;
    }
    const attributes = ['role', 'tabindex', 'aria-label'].map(name => [name, host.getAttribute(name)]);
    for (const [name] of attributes) host.removeAttribute(name);
    host.classList.add('prisma-sync-host');
    host.append(button);
    this.entries.set(host, { button, remove: () => {
      button.remove();
      host.classList.remove('prisma-sync-host');
      for (const [name, value] of attributes) if (value !== null) host.setAttribute(name, value);
    } });
  }
  remove(host) {
    this.entries.get(host).remove();
    this.entries.delete(host);
  }
  paint(button) {
    const { statusIconEl } = this.sync, icon = statusIconEl.querySelector('svg');
    const label = this.status?.getAttribute('aria-label') || 'Sync';
    if (icon && button.firstElementChild?.outerHTML !== icon.outerHTML) button.replaceChildren(button.ownerDocument.importNode(icon, true));
    for (const state of ['mod-success', 'mod-working', 'mod-error']) button.classList.toggle(state, statusIconEl.classList.contains(state));
    if (button.getAttribute('aria-label') !== label) elementTooltip(button, label, { placement: 'bottom' });
  }
  open(event, button) {
    if (!this.connected || button.classList.contains('has-active-menu')) return;
    const { Menu } = require('obsidian'), menu = new Menu();
    this.sync.addStatusIconMenuItems(menu);
    menu.setParentElement?.(button);
    menu.showAtPosition(this.position(event, button), button.ownerDocument);
  }
  position(event, button) {
    const { left, bottom } = button.getBoundingClientRect();
    return event.type === 'keydown' ? { x: left, y: bottom } : { x: event.clientX, y: event.clientY };
  }
  clear() {
    this.watch(null);
    for (const host of [...this.entries.keys()]) this.remove(host);
  }
}
class SyncText {
  constructor(app) { this.app = app; }
  get syncPlugin() { return this.app.internalPlugins?.getPluginById?.('sync'); }
  translate(status) {
    if (typeof status !== 'string') return null;
    if (Object.hasOwn(SYNC_STATES, status)) return SYNC_PREFIX + SYNC_STATES[status];
    const action = SYNC_ACTIONS.find(([english]) => status.startsWith(english));
    return action ? SYNC_PREFIX + action[1] + status.slice(action[0].length) : null;
  }
  set(active) {
    if (active === !!this.active) return;
    this.active = active;
    if (!active) { this.stop(); return; }
    this.patchMenu();
    this.watch();
    this.changed = this.app.internalPlugins?.on?.('change', () => this.watch());
  }
  patchMenu() {
    const sync = this.syncPlugin?.instance;
    if (typeof sync?.addStatusIconMenuItems !== 'function') return;
    const own = Object.hasOwn(sync, 'addStatusIconMenuItems'), original = sync.addStatusIconMenuItems;
    let translating = true;
    const patched = (...args) => {
      const result = original.apply(sync, args);
      if (translating) this.translateMenu(args[0], sync.syncStatus);
      return result;
    };
    sync.addStatusIconMenuItems = patched;
    this.releaseMenu = () => {
      translating = false;
      if (sync.addStatusIconMenuItems !== patched) return;
      if (own) sync.addStatusIconMenuItems = original; else delete sync.addStatusIconMenuItems;
    };
  }
  translateMenu(menu, status) {
    const text = this.translate(status);
    if (!text || !Array.isArray(menu?.items)) return;
    menu.items.find(entry => entry.section === 'status' && entry.titleEl?.textContent.includes(status))?.setTitle(text);
  }
  watch() {
    const status = this.syncPlugin?.statusBarEl;
    if (this.status === status) return;
    this.observer?.disconnect();
    this.observer = null;
    this.status = status;
    const Observer = status?.ownerDocument.defaultView?.MutationObserver;
    if (!Observer) return;
    this.observer = new Observer(() => this.translateTooltip());
    this.observer.observe(status, { attributes: true, attributeFilter: ['aria-label'] });
    this.translateTooltip();
  }
  translateTooltip() {
    const text = this.translate(this.status.getAttribute('aria-label'));
    if (text) elementTooltip(this.status, text, { placement: 'top' });
  }
  stop() {
    if (this.changed) this.app.internalPlugins.offref(this.changed);
    this.releaseMenu?.();
    this.changed = this.releaseMenu = null;
    this.observer?.disconnect();
    this.observer = null;
    const status = this.syncPlugin?.instance?.syncStatus, text = this.translate(status);
    if (text && this.status?.getAttribute('aria-label') === text) elementTooltip(this.status, status, { placement: 'top' });
    this.status = null;
  }
}
class StatusMenu {
  constructor(bars) {
    this.bars = bars; this.plugin = bars.plugin;
  }
  show() {
    if (!this.element) {
      const element = this.element = this.plugin.addStatusBarItem();
      element.classList.add('mod-clickable', 'prisma-status');
      require('obsidian').setIcon(element.createDiv('status-bar-item-segment').createSpan('status-bar-item-icon'), 'pyramid');
      for (const name of ['click', 'contextmenu']) element.addEventListener(name, event => this.open(event));
    }
    this.element.style.display = '';
    this.paint();
  }
  hide() {
    this.place(null, false);
    if (this.element) this.element.style.display = 'none';
  }
  get label() { return this.plugin.prismaPage ? 'Prisma: Configurado' : 'Prisma: Não configurado'; }
  paint() {
    if (!this.element) return;
    this.plugin.paintPageButton(this.element, true, true);
    if (this.element.getAttribute('aria-label') !== this.label) elementTooltip(this.element, this.label, { placement: 'top' });
  }
  place(status, connected) {
    if (this.status !== status) this.status?.classList.remove('prisma-status-replaced');
    this.status = status;
    if (!status) return;
    if (status.classList.contains('prisma-status-replaced') !== connected) status.classList.toggle('prisma-status-replaced', connected);
    if (this.element && status.isConnected && status.nextElementSibling !== this.element) status.after(this.element);
  }
  open(event) {
    const { Menu } = require('obsidian'), { plugin } = this, { controls } = plugin, menu = Menu.forEvent(event);
    event.preventDefault();
    menu.setParentElement?.(this.element);
    menu.addSections?.(['status', 'info', 'global']);
    const add = (section, title, icon, run) => menu.addItem(item => item.setSection(section).setTitle(title).setIcon(icon).onClick(run));
    menu.addItem(item => {
      item.setSection('status').setTitle(this.label).setIsLabel(true);
      item.removeIcon?.();
      item.titleEl?.classList.add('u-small');
    });
    const state = controls.locked ? 'verdadeiro' : 'falso';
    add('status', LOCK_ACTIONS[state], controls.locked ? LOCK_ICONS.falso : LOCK_ICONS.verdadeiro, () => plugin.changePrismaControl(PRISMA_LOCK_FIELD, true));
    add('status', COPY_TOGGLE, 'copy', () => plugin.changePrismaControl(PRISMA_COPY_FIELD, true));
    add('status', POSITION_TOGGLE, 'mouse-pointer-2', () => plugin.changePrismaControl(PRISMA_POSITION_FIELD, true));
    add('info', 'Configurações do plugin', 'settings', () => plugin.editPrismaPage().catch(error => new ElementNotice(prismaMessage(error.message))));
    const toggle = (field, active, off, on, icon) => add('global', active ? off : on, icon, () => plugin.changePrismaSwitch(field, !active));
    toggle(PRISMA_INDICATORS_FIELD, plugin.indicators, 'Desativar os indicadores', 'Ativar os indicadores', 'link');
    toggle(PRISMA_APPEARANCE_FIELD, plugin.appearance, 'Desativar a aparência modificada', 'Ativar a aparência modificada', 'palette');
    add('global', 'Desativar a interface modificada', 'panels-top-left', () => plugin.changePrismaSwitch(PRISMA_BARS_FIELD, false));
  }
}
class OwnRibbons {
  constructor(plugin) {
    this.plugin = plugin; this.app = plugin.app;
  }
  async open(action) {
    try { await SearchPlugin.nativeTools.openAction(this.app, action); }
    catch (error) { new ElementNotice(prismaMessage(error.message)); }
  }
  ownButton(button, key) {
    button.dataset.prismaButton = key;
    button.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') this.paintOwnButton(button, true); });
    button.addEventListener('pointerleave', () => this.paintOwnButton(button, false));
    return button;
  }
  syncOwnRibbons() {
    const { plugin } = this, previous = this.ownRibbons || new Map(), next = new Map();
    const moved = [...previous.keys()].join() !== plugin.buttons.map(({ number }) => BARS_BUTTON + number).join();
    if (moved && this.ready) { plugin.rememberRibbon?.(); plugin.rememberRibbon = null; }
    for (const { number, name, icon } of plugin.buttons) {
      const key = BARS_BUTTON + number, button = previous.get(key) || this.ownButton(plugin.addRibbonIcon(icon, key, () => plugin.runButton(number)), key);
      plugin.setRibbonLabel(button, name);
      this.paintOwnButton(button, button.matches(':hover'));
      next.set(key, button);
    }
    for (const [key, button] of previous) if (!next.has(key)) this.dropRibbon(button);
    this.ownRibbons = next;
    if (moved && this.ready) plugin.initializeRibbon();
  }
  dropRibbon(button) {
    const ribbon = this.app.workspace.leftRibbon, item = ribbon?.items?.find(item => item.buttonEl === button);
    if (item) ribbon.removeRibbonAction?.(item.id);
    button.remove();
  }
  paintOwnButton(button, over) {
    const own = this.plugin.buttons.find(({ number }) => BARS_BUTTON + number === button.dataset.prismaButton);
    const item = own && this.app.workspace.leftRibbon?.items?.find(item => item.buttonEl === button);
    if (item) item.icon = own.icon;
    const icon = own && (over ? own.hover : own.icon);
    if (!icon || button.dataset.prismaIcon === icon) return;
    button.dataset.prismaIcon = icon;
    require('obsidian').setIcon(button, icon);
  }
}
class ElementBars extends OwnRibbons {
  constructor(plugin) {
    super(plugin);
    this.active = plugin.savedInterface('sequence-on');
    this.left = new BarStrip(this, 'left', 'bookmarks', 'bookmarks');
    this.right = new BarStrip(this, 'right', SEARCH_VIEW, 'global-search');
    this.syncButtons = new SyncButtons(this);
    this.statusMenu = new StatusMenu(this);
    this.openMenu = event => {
      const item = event.target === this.ribbonHost && plugin.dailyRibbon();
      if (item?.hidden) { this.dailyItem = item; this.dailyButton = item.buttonEl; item.buttonEl = null; }
    };
    this.closeMenu = () => { if (this.dailyItem) this.dailyItem.buttonEl = this.dailyButton; this.dailyItem = this.dailyButton = null; };
    this.watchEdits();
  }
  start() {
    this.ready = true;
    if (this.active) this.show();
    this.plugin.initializeRibbon();
    const { plugin, app: { workspace, internalPlugins } } = this;
    plugin.registerEvent(workspace.on('layout-change', () => this.arrange()));
    plugin.registerEvent(workspace.on('window-frame-change', () => this.updateSync()));
    plugin.registerEvent(workspace.on('resize', () => this.syncSearchClose()));
    const changed = internalPlugins?.on?.('change', () => this.arrange());
    if (changed) plugin.registerEvent(changed);
    this.guardCommands();
  }
  setActive(active) {
    if (active === this.active) return;
    this.plugin.writeBarsStorage('state', active ? 'verdadeiro' : 'falso');
    if (!this.ready) { this.active = active; return; }
    this.plugin.rememberRibbon?.(); this.plugin.rememberRibbon = null;
    if (active) { this.active = true; this.show(); }
    else { this.hide(); this.active = false; }
    this.plugin.paintPageButton(this.plugin.pageRibbon);
    this.plugin.initializeRibbon();
    this.plugin.updateNavigation();
  }
  nativeItems() {
    const { plugin } = this, items = this.app.workspace.leftRibbon?.items || [];
    return [...[plugin.pageRibbon, plugin.backRibbon, plugin.advanceRibbon].map(button => items.find(item => item.buttonEl === button)), plugin.dailyRibbon()].filter(Boolean);
  }
  show() {
    const { plugin } = this;
    if (!plugin.readBarsStorage('previous')) plugin.writeBarsStorage('previous', Object.fromEntries(this.nativeItems().map(item => [item.id, !!item.hidden])));
    this.viewRibbons = BARS_VIEWS.map(([action, icon, label]) => plugin.addRibbonIcon(icon, label, () => this.open(action)));
    const { left, right } = this, steps = createDiv('prisma-bar-steps');
    for (const [index, step] of FOLDER_STEPS.entries()) {
      const button = left.button(step.icon, () => { clickFolderStep(button, index); return plugin.openFolderStep(index, button.ownerDocument); }, step.label);
      setFolderNavigationState(button, index, false);
      steps.append(button);
    }
    const searchGroup = createDiv('prisma-bar-steps');
    this.searchClose = left.button('x', () => this.closeRight(), 'Fechar');
    searchGroup.append(left.button('search', () => this.open('search'), 'Procurar', true), this.searchClose);
    left.buttons = new Map([
      ['prisma', left.button('pyramid', () => plugin.runPrismaPage(true))],
      ['nota-diaria', left.button('calendar-days', () => this.open('daily'), 'Nota Diária')],
      [BARS_STEPS[0], steps],
      ['marcadores', left.button('bookmark', () => this.openBookmarks(), 'Marcadores', true)],
      ['procurar', searchGroup]
    ]);
    right.buttons = new Map();
    this.ribbonHost = this.app.workspace.leftRibbon?.containerEl;
    this.ribbonHost?.addEventListener('contextmenu', this.openMenu, true);
    this.ribbonHost?.addEventListener('contextmenu', this.closeMenu);
    this.statusMenu.show();
    this.syncPage();
    this.syncOwnRibbons();
    this.arrange();
    plugin.updateNavigation();
  }
  restoreNative(items) {
    const previous = this.plugin.readBarsStorage('previous') || {};
    for (const item of items) item.hidden = !!this.plugin.ribbonHidden(previous, item);
    this.app.workspace.leftRibbon?.onChange?.(true);
  }
  hide() {
    if (!this.active) return;
    this.restoreNative(this.nativeItems());
    this.plugin.writeBarsStorage('previous', null);
    this.clear();
    for (const button of [...(this.viewRibbons || []), ...(this.ownRibbons?.values() || [])]) this.dropRibbon(button);
    this.viewRibbons = this.ownRibbons = null;
  }
  unload() {
    this.plugin.rememberRibbon = null;
    if (!this.active || !this.left.buttons) return;
    const daily = this.plugin.dailyRibbon();
    if (daily) this.restoreNative([daily]);
    this.clear();
    this.active = false;
  }
  clear() {
    this.left.clear();
    this.right.clear();
    this.syncButtons.clear();
    this.statusMenu.hide();
    this.ribbonHost?.removeEventListener('contextmenu', this.openMenu, true);
    this.ribbonHost?.removeEventListener('contextmenu', this.closeMenu);
    this.ribbonHost = null;
  }
  syncPage() {
    const button = this.left.buttons?.get('prisma');
    if (!button) return;
    this.left.label(button, 'Prisma');
    this.statusMenu.paint();
  }
  get locked() { return !!this.active && !!this.plugin.controls?.locked; }
  get search() { return this.plugin.searchPane; }
  async openBookmarks() {
    const { workspace } = this.app;
    try {
      let [leaf] = this.search.leaves(workspace.leftSplit, 'bookmarks');
      if (!leaf) {
        leaf = workspace.getLeftLeaf(false);
        await leaf.setViewState({ type: 'bookmarks' });
      }
      await workspace.revealLeaf(leaf);
      workspace.setActiveLeaf(leaf, { focus: true });
    } catch (error) { new ElementNotice(prismaMessage(error.message)); }
  }
  syncViews() {
    if (!this.left.buttons) return;
    const views = [[this.left, 'marcadores', 'bookmarks'], [this.left, 'procurar', 'global-search']];
    for (const [strip, name, id] of views) strip.buttons.get(name).style.display = this.search.enabled(id) ? '' : 'none';
    this.syncSearchClose();
  }
  syncSearchClose() {
    if (this.active && this.left.buttons) this.searchClose.style.display = this.search.visible ? '' : 'none';
  }
  arrange() {
    if (!this.active || !this.left.buttons) return;
    this.left.arrange();
    this.right.arrange();
    this.updateSync();
  }
  holds(header) { return [this.left, this.right].some(({ host }) => host?.contains(header)); }
  updateSync() { if (this.active && this.left.buttons) this.syncButtons.update(); }
  collapseRight() { this.app.workspace.rightSplit.collapse(); }
  closeRight() {
    this.collapseRight();
    this.search.reset();
  }
  watchEdits() {
    const { workspace } = this.app;
    const start = event => { this.draggedTab = event.target.closest?.('.workspace-tab-header') || null; };
    const end = () => { this.draggedTab = null; };
    const over = event => {
      if (!this.draggedTab || !this.locked) return;
      if (![workspace.leftSplit?.containerEl, workspace.leftSidebarToggleButtonEl, workspace.rightSplit?.containerEl, workspace.rightSidebarToggleButtonEl].some(element => element?.contains(event.target))) return;
      event.stopImmediatePropagation();
      this.app.dragManager?.hideOverlay?.();
    };
    const events = { dragstart: start, dragend: end, dragover: over, dragenter: over, drop: over };
    for (const [name, listener] of Object.entries(events)) window.addEventListener(name, listener, true);
    this.plugin.register(() => { for (const [name, listener] of Object.entries(events)) window.removeEventListener(name, listener, true); });
  }
  guardCommands() {
    for (const id of BARS_LOCKED_COMMANDS) {
      const command = this.app.commands?.commands?.[id], original = command?.checkCallback;
      if (typeof original !== 'function') continue;
      const guarded = checking => {
        const { workspace: { activeLeaf, rightSplit } } = this.app;
        if (this.left.buttons && activeLeaf && this.search.leaves(rightSplit).includes(activeLeaf)) {
          if (!checking && id === 'workspace:close') rightSplit.collapse();
          return true;
        }
        const groups = this.locked ? [this.left.group(), this.right.group()] : [];
        return activeLeaf && groups.includes(activeLeaf.parent) ? true : original.call(command, checking);
      };
      command.checkCallback = guarded;
      this.plugin.register(() => { if (command.checkCallback === guarded) command.checkCallback = original; });
    }
  }
}
class PhoneSync extends SyncButtons {
  update() {
    const connected = this.bars.shown && this.connected;
    this.watch(connected ? this.sync.statusIconEl : null);
    const views = new Map();
    if (connected) this.app.workspace.iterateRootLeaves(({ view }) => {
      const more = view?.moreOptionsButtonEl;
      if (more && more.parentElement === view.actionsEl) views.set(view.actionsEl, more);
    });
    for (const host of [...this.entries.keys()]) if (!views.has(host)) this.remove(host);
    for (const [host, more] of views) {
      if (!this.entries.has(host)) this.add(host);
      const { button } = this.entries.get(host);
      if (button.nextElementSibling !== more) more.before(button);
      this.paint(button);
    }
  }
  add(host) {
    const button = createEl('button', { cls: 'clickable-icon view-action prisma-sync-button prisma-phone-sync' });
    button.addEventListener('click', event => this.open(event, button));
    this.entries.set(host, { button, remove: () => button.remove() });
  }
  position(event, button) {
    const { x, bottom, width } = button.getBoundingClientRect();
    return { x, y: bottom, width, overlap: true, left: true };
  }
}
class PhoneBar extends OwnRibbons {
  constructor(plugin) {
    super(plugin);
    this.items = new Map();
    this.syncButtons = new PhoneSync(this);
  }
  static supported() {
    const { Platform } = require('obsidian');
    return !!Platform?.isAndroidApp && Platform.isPhone;
  }
  start() {
    this.ready = true;
    const { plugin, app: { workspace, internalPlugins, vault } } = this;
    const update = () => this.update();
    for (const event of ['layout-change', 'active-leaf-change', 'resize']) plugin.registerEvent(workspace.on(event, update));
    plugin.registerEvent(vault.on('config-changed', update));
    const changed = internalPlugins?.on?.('change', update);
    if (changed) plugin.registerEvent(changed);
    if (plugin.interfaceActive()) this.show();
  }
  show() {
    const { plugin } = this, daily = plugin.dailyRibbon();
    this.active = true;
    if (daily && !plugin.readBarsStorage('phone-daily')) plugin.writeBarsStorage('phone-daily', { hidden: !!daily.hidden });
    if (!this.app.loadLocalStorage?.(plugin.ribbonStorageKey())) plugin.freeDailyRibbon();
    this.viewRibbons = BARS_VIEWS.map(([action, icon, label]) => plugin.addRibbonIcon(icon, label, () => this.open(action)));
    this.syncOwnRibbons();
    this.update();
  }
  hide() {
    if (!this.active) return;
    this.active = false;
    this.update();
    for (const button of [...this.viewRibbons, ...(this.ownRibbons?.values() || [])]) this.dropRibbon(button);
    this.viewRibbons = this.ownRibbons = null;
    this.restoreDaily();
    this.plugin.writeBarsStorage('phone-daily', null);
  }
  restoreDaily() {
    const daily = this.plugin.dailyRibbon();
    if (daily) daily.hidden = !!this.plugin.readBarsStorage('phone-daily')?.hidden;
  }
  unload() {
    if (!this.active) return;
    this.plugin.rememberRibbon = null;
    this.active = false;
    this.update();
    for (const button of [...this.viewRibbons, ...(this.ownRibbons?.values() || [])]) this.dropRibbon(button);
    this.restoreDaily();
  }
  dropRibbon(button) {
    const { items } = this.app.workspace.leftRibbon, index = items.findIndex(item => item.buttonEl === button);
    super.dropRibbon(button);
    if (index >= 0) items.splice(index, 1);
  }
  commands() {
    const { plugin, app: { vault, commands } } = this;
    const configured = vault.getConfig?.('mobileNavbarCommands'), available = plugin.nativeNavbarAvailability();
    const steps = plugin.phoneBarCommands().slice(2, 4);
    const names = new Map(plugin.buttons.map(({ number, name }) => [plugin.manifest.id + ':' + BARS_BUTTON + number, name]));
    return [...new Set([...(Array.isArray(configured) ? configured : plugin.phoneBarCommands()), plugin.manifest.id + ':criar-nota'])]
      .filter(id => available[steps.indexOf(id)] !== false)
      .map(id => ({ id, command: commands.findCommand(id) }))
      .filter(({ command }) => command)
      .map(({ id, command }) => ({ id, name: names.get(id) || command.name || id, icon: command.icon || 'question-mark-glyph' }));
  }
  update() {
    const host = this.app.mobileNavbar?.containerEl, menu = host?.querySelector('.mobile-navbar-action-menu');
    const active = !!this.active && !!menu && PhoneBar.supported() && !host.ownerDocument.body.classList.contains('has-native-chrome');
    this.shown = active;
    this.syncButtons.update();
    host?.classList.toggle('prisma-phone-bar', active);
    const listed = active ? this.commands() : [], ids = new Set(listed.map(({ id }) => id));
    for (const [id, { element }] of this.items) if (!ids.has(id)) { element.remove(); this.items.delete(id); }
    let previous = null;
    for (const { id, name, icon } of listed) {
      const item = this.items.get(id) || this.create(id);
      if (item.icon !== icon) { item.icon = icon; elementIcon(item.button, icon); }
      if (item.name !== name) { item.name = name; elementTooltip(item.button, name, { placement: 'top' }); }
      if (previous ? previous.nextElementSibling !== item.element : menu.parentElement.firstElementChild !== item.element) {
        if (previous) previous.after(item.element); else menu.parentElement.prepend(item.element);
      }
      previous = item.element;
    }
  }
  create(id) {
    const element = createDiv('mobile-navbar-action prisma-phone-action'), button = element.createSpan({ cls: 'clickable-icon', attr: { role: 'button' } });
    button.addEventListener('click', () => this.press(id));
    const item = { element, button };
    this.items.set(id, item);
    return item;
  }
  press(id) {
    const { plugin } = this;
    if (id === plugin.phoneBarCommands()[0]) return plugin.runPrismaPage(true);
    if (id === SEARCH_COMMAND) plugin.searchPane.press();
    return this.app.commands.executeCommandById(id);
  }
}
module.exports = class Prisma extends Plugin {
  schedulePrismaPage() {
    clearTimeout(this.prismaPageTimer);
    this.prismaPageTimer = setTimeout(() => this.refreshPrismaPage(), 80);
  }
  refreshPrismaPage() {
    const { vault, metadataCache, workspace } = this.app;
    const candidates = vault.getMarkdownFiles().filter(file => {
      const properties = metadataCache.getFileCache(file)?.frontmatter || {};
      return Object.keys(properties).some(key => key.toLowerCase() === 'prisma' && properties[key] === true);
    });
    const ranks = new Map();
    if (candidates.length > 1) {
      const explorer = workspace.getLeavesOfType('file-explorer')[0]?.view?.containerEl;
      explorer?.querySelectorAll('.nav-file-title[data-path]').forEach((entry, index) => ranks.set(entry.getAttribute('data-path'), index));
      candidates.sort((a, b) => {
        const depth = a.path.split('/').length - b.path.split('/').length;
        if (depth) return depth;
        const rankA = ranks.get(a.path) ?? Infinity, rankB = ranks.get(b.path) ?? Infinity;
        if (rankA !== rankB) return rankA - rankB;
        return a.path.localeCompare(b.path, 'pt-BR', { numeric: true, sensitivity: 'base' }) || a.path.localeCompare(b.path);
      });
    }
    const [page = null, ...ignored] = candidates;
    this.prismaPage = page; this.ignoredPages = ignored;
    this.setRibbonLabel(this.pageRibbon, page ? 'Prisma' : PRISMA_SETUP_LABEL);
    this.bars?.syncPage();
    this.syncPrismaConflict();
    this.updateAccessRibbon();
    this.refreshPrismaConfig();
    return page;
  }
  paintPageButton(button, own = !this.bars?.active, lit = own && !this.interfaceActive()) {
    button.classList.toggle('prisma-page-note', lit && !!this.prismaPage);
    button.classList.toggle('prisma-page-conflict', own && !!this.ignoredPages?.length);
  }
  syncPrismaConflict() {
    if (this.pageRibbon) this.paintPageButton(this.pageRibbon);
    this.bars?.syncPage();
    for (const doc of this.controls?.documents?.keys() || []) this.controls.updateMobileRibbon(doc.body);
    for (const element of this.welcome?.elements || []) element.syncConflict?.();
    if (!this.conflictReady) return;
    const paths = this.ignoredPages.map(file => file.path), warned = this.warnedPages || [];
    this.warnedPages = paths;
    if (paths.some(path => !warned.includes(path))) new ElementNotice(prismaMessage('Há mais de uma nota marcada. Vale a nota ' + this.pageName(this.prismaPage) + '. Desmarque ' + this.ignoredPages.map(file => this.pageName(file)).join(', ') + '.'), 10000);
  }
  pageName(file) {
    const same = [this.prismaPage, ...this.ignoredPages].filter(other => other?.basename === file.basename);
    return same.length > 1 ? file.path.replace(/\.md$/i, '') : file.basename;
  }
  prismaConflict(path) {
    return this.ignoredPages?.some(file => file.path === path) ? prismaMessage('Esta nota não está valendo, porque há mais de uma marcada. Vale a nota ' + this.pageName(this.prismaPage) + '.') : '';
  }
  prismaBlocks(source, path) {
    return ProfileSettings.blocks(source, PRISMA_LANGUAGE).map(({ source, line }) => ({ source, path, line }));
  }
  async readPrismaConfig(read) {
    const page = this.prismaPage;
    const blocks = page ? this.prismaBlocks(await read(page), page.path) : [];
    const config = { page, paths: [page?.path], owners: {}, missing: [] };
    for (const [field, { standard, pattern }] of Object.entries(PRISMA_CONTROLS)) {
      const owner = blocks.find(block => prismaLine(block.source, field));
      const text = owner && prismaValue(prismaLine(owner.source, field), field);
      const value = field === PRISMA_LOCK_FIELD ? text?.toLowerCase() : text;
      config.owners[field] = owner || blocks[0];
      if (!owner && blocks.length) config.missing.push(field);
      config[field] = pattern.test(value ?? '') ? value : !owner && blocks.length && this.savedControls?.[field] || standard;
      const setup = !value && !(!owner && blocks.length && this.savedControls?.[field]) ? 'setup' : null;
      if (field === PRISMA_COPY_FIELD) config.copyState = setup;
      if (field === PRISMA_POSITION_FIELD) config.positionState = value && !pattern.test(value) ? 'invalid' : setup;
    }
    const paste = blocks.map(({ source }) => prismaLine(source, PRISMA_PASTE_FIELD)).find(Boolean);
    config[PRISMA_PASTE_FIELD] = !paste || (prismaValue(paste, PRISMA_PASTE_FIELD) || '').toLowerCase() !== 'falso';
    for (const field of PRISMA_SWITCHES) {
      const line = blocks.map(({ source }) => prismaLine(source, field)).find(Boolean);
      const value = line && (prismaValue(line, field) || '').toLowerCase();
      config[field] = value === 'verdadeiro' || value !== 'falso' && !!this.typing && this.switchActive(field);
    }
    const kept = number => this.typing ? this.buttons.filter(button => button.number === number) : [];
    config.buttons = PRISMA_BUTTON_NUMBERS.flatMap(number => {
      const names = prismaButtonFields(number);
      for (const { source, path } of blocks) {
        const lines = names.map(field => prismaLine(source, field));
        if (!lines.some(Boolean)) continue;
        try { return [{ ...prismaButton(ProfileSettings.fields(lines.filter(Boolean).join('\n'), names), number), line: lines.at(-1) || '', path }]; } catch (_) { return kept(number); }
      }
      return kept(number);
    });
    return config;
  }
  async refreshPrismaConfig(clicked = false) {
    const request = this.configRequest = Symbol();
    try {
      const config = await this.readPrismaConfig(async file => this.unsavedNotes.get(file) ?? this.app.vault.cachedRead(file));
      if (this.configRequest !== request) return;
      this.configPaths = config.paths;
      this.controls?.applyConfig(config, clicked);
      if (config.page || this.conflictReady) {
        this.applySwitches(config[PRISMA_INDICATORS_FIELD], config[PRISMA_APPEARANCE_FIELD]);
        this.updateButtons(config.buttons);
        this.bars?.setActive(config[PRISMA_BARS_FIELD]);
        this.arrangeMobile(config[PRISMA_BARS_FIELD]);
        this.searchPane.sync();
      }
    } catch (_) {}
  }
  async readSavedNote(file) {
    for (const leaf of this.app.workspace.getLeavesOfType('markdown')) if (leaf.view.file === file) await leaf.view.save?.();
    this.unsavedNotes.delete(file);
    return this.app.vault.read(file);
  }
  async writePrismaFields(block, values) {
    const file = this.app.vault.getAbstractFileByPath(block.path);
    if (!file) throw new Error('Nota não encontrada: ' + block.path + '.');
    this.editedNotes.set(file, new Date());
    await this.app.vault.process(file, text => {
      const current = ProfileSettings.blocks(text, PRISMA_LANGUAGE).find(current => current.line === block.line);
      if (current?.source !== block.source) throw new Error('A nota ' + file.basename + ' mudou durante a gravação. Tente de novo.');
      const lines = text.split('\n');
      let last = current.endLine;
      for (const [field, value] of Object.entries(values)) last = writePrismaValue(lines, current.line, last, field, value);
      return lines.join('\n');
    });
    this.unsavedNotes.delete(file);
  }
  changePrismaControl(field, announce = false) {
    this.controlChange = this.controlChange.then(async () => {
      if (await this.stepPrismaControl(field) && announce) this.controls.announce(field);
    }).catch(error => { new ElementNotice(prismaMessage(error.message)); });
    return this.controlChange;
  }
  paintSwitches(doc) {
    const { containerEl, floatingSplit } = this.app.workspace;
    const docs = doc ? [doc] : [containerEl?.ownerDocument, ...(floatingSplit?.children || []).map(({ containerEl }) => containerEl?.ownerDocument)];
    for (const { body } of docs.filter(doc => doc?.body)) {
      for (const [name, active] of [['prisma-indicators', this.indicators], ['prisma-appearance', this.appearance]]) if (body.classList.contains(name) !== active) body.classList.toggle(name, active);
    }
  }
  clearSwitches() {
    this.indicators = this.appearance = false;
    this.paintSwitches();
    this.syncText?.set(false);
    const { workspace } = this.app;
    window.setTimeout(() => workspace.trigger('css-change'));
  }
  startAppearance() {
    this.syncText?.set(this.appearance);
    this.app.workspace.trigger('css-change');
  }
  applySwitches(indicators, appearance) {
    const { workspace } = this.app, linksChanged = this.indicators !== indicators, lookChanged = this.appearance !== appearance;
    if (!linksChanged && !lookChanged) return;
    this.indicators = indicators; this.appearance = appearance;
    this.writeBarsStorage('indicators', indicators ? 'verdadeiro' : null);
    this.writeBarsStorage('appearance', appearance ? 'verdadeiro' : null);
    this.paintSwitches();
    if (linksChanged) {
      workspace.updateOptions?.();
      for (const element of this.welcome?.elements || []) element.updateLayout?.();
    }
    if (lookChanged) this.startAppearance();
  }
  updateButtons(buttons) {
    const state = JSON.stringify(buttons);
    if (this.buttonState === state) return;
    this.buttonState = state;
    this.writeBarsStorage('buttons', buttons.length ? buttons : null);
    const previous = this.buttons;
    this.buttons = buttons;
    for (const { number } of previous) if (!buttons.some(button => button.number === number)) this.removeCommand(BARS_BUTTON + number);
    for (const { number, icon } of buttons) {
      const old = previous.find(button => button.number === number);
      if (old?.icon !== icon) this.addCommand({ id: BARS_BUTTON + number, name: PRISMA_BUTTON_COMMAND + number, icon, callback: () => this.runButton(number) });
    }
    if (this.bars?.left.buttons) this.bars.syncOwnRibbons();
    if (this.phoneBar?.active) { this.phoneBar.syncOwnRibbons(); this.phoneBar.update(); }
    this.search?.setButtons(buttons);
    for (const element of this.welcome?.elements || []) if (/^b[1-6]$/.test(element.iconName)) { element.iconName = null; element.refresh(); }
    if (!this.mobileReady || !require('obsidian').Platform?.isMobile) return;
    this.app.mobileToolbar?.update?.();
    this.app.nativeChrome?.requestPost?.();
  }
  findButton(number) { return this.buttons.find(button => button.number === number); }
  async pressLinkedButton(number) {
    if (!this.refreshPrismaPage()) throw new Error('Marque uma nota com a caixa de seleção prisma.');
    await this.refreshPrismaConfig();
    if (!this.findButton(number)) throw new Error('Configure o botão ' + number + ' no elemento Prisma da nota marcada.');
    return this.runButton(number);
  }
  async runButton(number) {
    const button = this.findButton(number);
    if (!button) return;
    const field = prismaButtonFields(number).at(-1);
    try {
      if (!ProfileSettings.alternativeText(prismaValue(button.line, field))) throw new Error('Configure o campo ' + field + '.');
      await this.refuseLinkCycle(this.prismaPage, field);
      await SearchPlugin.nativeTools.openAction(this.app, field, button.line, button.path);
    } catch (error) { new ElementNotice(prismaMessage(error.message)); }
  }
  switchActive(field) {
    return field === PRISMA_INDICATORS_FIELD ? this.indicators : field === PRISMA_APPEARANCE_FIELD ? this.appearance : this.interfaceActive();
  }
  changePrismaSwitch(field, active) {
    const value = active ? 'verdadeiro' : 'falso', choice = { [field]: value };
    this.controlChange = this.controlChange.then(async () => {
      await this.whenNotesIndexed();
      let page = this.refreshPrismaPage();
      if (page) {
        const blocks = this.prismaBlocks(await this.readSavedNote(page), page.path);
        const owner = blocks.find(block => prismaLine(block.source, field)) || blocks[0];
        if (!owner) throw new Error('Falta o elemento na nota ' + page.basename + '. Adicione-o para mudar esta opção.');
        await this.writePrismaFields(owner, choice);
      } else {
        const { file, created } = await this.preparePrismaPage(choice);
        if (!created) return;
        page = file;
        new ElementNotice('A nota ' + page.basename + ' foi criada na raiz do cofre com a sua escolha.');
      }
      await this.refreshPrismaConfig(true);
      const label = PRISMA_SWITCH_LABELS[field]?.[value];
      if (label) {
        this.controls.stateNotice?.hide();
        this.controls.stateNotice = new ElementNotice('Prisma: ' + label, PRISMA_STATE_NOTICE);
      } else new ElementNotice('Prisma: Interface modificada desativada. Para ativar de novo, use interface-modificada: verdadeiro na nota ' + page.basename + '.', PRISMA_LOCK_NOTICE);
    }).catch(error => { new ElementNotice(prismaMessage(error.message)); });
    return this.controlChange;
  }
  async stepPrismaControl(field) {
    const { standard, next } = PRISMA_CONTROLS[field];
    const read = file => this.readSavedNote(file);
    await this.whenNotesIndexed();
    if (!this.refreshPrismaPage()) {
      const choice = field === PRISMA_LOCK_FIELD && next[standard];
      const { file, created } = await this.preparePrismaPage(choice ? { [field]: choice } : {});
      if (!created) return;
      new ElementNotice('A nota ' + file.basename + ' foi criada na raiz do cofre' + (choice ? ' com a sua escolha.' : '.'));
      await this.refreshPrismaConfig(true);
      if (!choice) await this.editPrismaField((await this.readPrismaConfig(read)).owners[field], field);
      return true;
    }
    const config = await this.readPrismaConfig(read), owner = config.owners[field];
    if (!owner) throw new Error('Falta o elemento na nota ' + config.page.basename + '. Adicione-o para mudar esta opção.');
    const state = { [PRISMA_COPY_FIELD]: config.copyState, [PRISMA_POSITION_FIELD]: config.positionState }[field];
    if (state) {
      if (state === 'invalid') return this.editPrismaField(owner, field);
      await this.writePrismaFields(owner, { [field]: standard });
      await this.refreshPrismaConfig(true);
      await this.editPrismaField((await this.readPrismaConfig(read)).owners[field], field);
      return true;
    }
    await this.writePrismaFields(owner, { [field]: next[config[field]] ?? standard });
    await this.refreshPrismaConfig(true);
    return true;
  }
  async editPrismaField(block, field) {
    const { vault, workspace } = this.app;
    const file = vault.getAbstractFileByPath(block.path);
    let leaf = [workspace.activeLeaf, ...workspace.getLeavesOfType('markdown')].find(leaf => leaf?.view instanceof ElementMarkdownView && leaf.view.file === file);
    if (!leaf) {
      leaf = workspace.getLeaf(false);
      await leaf.openFile(file, { active: true });
    }
    const offset = block.source.split('\n').findIndex(line => prismaLine(line, field));
    await this.controls.editLine(leaf, file.path, block.line + offset);
  }
  setRibbonLabel(ribbon, label) {
    if (!ribbon || ribbon.getAttribute('aria-label') === label) return false;
    const item = this.app.workspace.leftRibbon?.items?.find(item => item.buttonEl === ribbon);
    if (item) item.title = label;
    ribbon.setAttribute('aria-label', label);
    elementTooltip?.(ribbon, label, { placement: 'right' });
    this.app.mobileNavbar?.updateRibbonMenuItem?.();
    return true;
  }
  async updateAccessRibbon() {
    if (!this.accessRibbon) return;
    const request = this.accessRequest = Symbol();
    let label = '';
    try {
      const field = this.prismaPage && await this.prismaField(this.prismaPage, 'url-global');
      if (field) label = SearchPlugin.nativeTools.accessLabel(field.line);
    } catch (_) {}
    if (this.accessRequest === request) this.setRibbonLabel(this.accessRibbon, label || PRISMA_ACCESS_COMMAND);
  }
  watchNewNotes() {
    const { vault, workspace } = this.app, plugin = this;
    const inherited = !Object.hasOwn(vault, 'create'), create = vault.create;
    const timers = new Set();
    this.newNotes = new Map();
    const schedule = (file, date) => {
      const timer = setTimeout(() => { timers.delete(timer); this.addNoteProperties(file, date).catch(() => {}); }, PRISMA_DATE_DELAY);
      timers.add(timer);
    };
    const createNote = async function (path, data, options) {
      const file = await create.apply(this, arguments);
      if (plugin.newNotes && file?.extension === 'md' && !options?.ctime && !options?.mtime) {
        const now = new Date();
        const date = SearchPlugin.nativeTools.dailyNoteDate(plugin.app, file.path) || localDay(now);
        plugin.newNotes.set(file, { date, time: now.getTime() });
        schedule(file, date);
      }
      return file;
    };
    vault.create = createNote;
    this.registerEvent(workspace.on('templater:all-templates-executed', () => {
      for (const [file, { date, time }] of this.newNotes) {
        if (Date.now() - time > PRISMA_DATE_TEMPLATE_WAIT) this.newNotes.delete(file);
        else schedule(file, date);
      }
    }));
    this.register(() => {
      this.newNotes = null;
      for (const timer of timers) clearTimeout(timer);
      if (vault.create !== createNote) return;
      if (inherited) delete vault.create;
      else vault.create = create;
    });
  }
  isTemplateNote(path) {
    const templates = this.app.internalPlugins?.getPluginById?.('templates');
    const folders = [templates?.enabled && templates.instance?.options?.folder, this.app.plugins?.getPlugin?.('templater-obsidian')?.settings?.templates_folder];
    return folders.some(folder => {
      const name = typeof folder === 'string' ? folder.replace(/^\/+|\/+$/g, '') : '';
      return name && path.toLowerCase().startsWith(name.toLowerCase() + '/');
    });
  }
  async newNoteProperties(page, date) {
    const read = file => this.app.vault.cachedRead(file);
    const blocks = this.prismaBlocks(await read(page), page.path);
    const configured = field => {
      for (const { source } of blocks) {
        const line = prismaLine(source, field);
        if (line) return prismaValue(line, field);
      }
    };
    const names = notePropertyNames(configured(PRISMA_PROPERTIES_FIELD)), config = await this.readPrismaConfig(read);
    const copy = config[PRISMA_COPY_FIELD], position = config[PRISMA_POSITION_FIELD];
    const tagName = ProfileSettings.alternativeText(configured(PRISMA_TAG_FIELD));
    const values = {
      [PRISMA_TAG_FIELD]: PRISMA_TAG_VALUE.test(tagName) ? [tagName] : undefined,
      [PRISMA_COPY_FIELD]: copy === '1' || copy === '2' ? copy === '2' : Number(copy[0]),
      [PRISMA_POSITION_FIELD]: POSITION_VALUE.test(position) ? Number(position) : undefined,
      [PRISMA_DATE_FIELD]: date,
      [PRISMA_MODIFIED_FIELD]: localMoment(new Date())
    };
    return names.filter(name => values[name] !== undefined).map(name => [name, values[name]]);
  }
  async addNoteProperties(file, date) {
    const { vault, workspace, fileManager, metadataCache } = this.app;
    await this.whenNotesIndexed();
    const page = this.refreshPrismaPage();
    if (!page || this.isTemplateNote(file.path)) return;
    const additions = await this.newNoteProperties(page, date);
    if (!additions.length) return;
    for (const leaf of workspace.getLeavesOfType('markdown')) if (leaf.view.file === file) await leaf.view.save?.();
    if (!this.newNotes || vault.getAbstractFileByPath(file.path) !== file) return;
    const keysOf = (properties, name) => Object.keys(properties || {}).filter(key => key.toLowerCase() === name);
    const tagged = !!require('obsidian').getAllTags(metadataCache.getFileCache(file) || {})?.length;
    const filled = (properties, name) => name === PRISMA_TAG_FIELD && tagged || keysOf(properties, name).some(key => [properties[key]].flat().some(value => value !== null && value !== ''));
    const missing = properties => additions.filter(([name]) => !filled(properties, name));
    const frontmatter = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(await vault.read(file));
    if (frontmatter && !missing(require('obsidian').parseYaml(frontmatter[1])).length) return;
    this.keepCursorAfterProperties(file);
    this.stampedNotes.add(file);
    try {
      await fileManager.processFrontMatter(file, properties => {
        for (const [name, addition] of missing(properties)) properties[keysOf(properties, name)[0] || name] = addition;
      });
    } finally { this.stampedNotes.delete(file); }
  }
  keepCursorAfterProperties(file) {
    const { workspace } = this.app, properties = view => /^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/.exec(view.editor.cm.state.doc.toString());
    const waiting = new Set(workspace.getLeavesOfType('markdown').map(leaf => leaf.view).filter(view => view.file === file && view.editor?.cm && !properties(view)));
    if (!waiting.size) return;
    const event = workspace.on('editor-change', (_editor, view) => {
      if (waiting.has(view)) queueMicrotask(() => {
        const inserted = view.file === file && properties(view);
        if (!inserted || !waiting.delete(view)) return;
        const { cm } = view.editor, { main } = cm.state.selection;
        if (main.empty && main.head === 0) cm.dispatch({ selection: { anchor: inserted[0].length } });
        if (!waiting.size) stop();
      });
    });
    const stop = () => { clearTimeout(timer); workspace.offref(event); };
    const timer = setTimeout(stop, PRISMA_CURSOR_WAIT);
  }
  watchNoteEdits() {
    const { vault, workspace } = this.app, plugin = this, wrapped = {};
    this.editedNotes = new WeakMap(); this.arrivedProperties = new WeakMap(); this.liveMinutes = new WeakMap(); this.liveEdits = new Map(); this.stampedNotes = new Set(); this.pendingNotes = new Map(); this.modifiedWrites = new Set();
    const changed = (file, options) => {
      if (!plugin.pendingNotes || file?.extension !== 'md' || options?.ctime || options?.mtime || plugin.stampedNotes.has(file)) return;
      if (plugin.arrivedProperties.get(file) && !plugin.app.metadataCache.getFileCache(file)?.frontmatter) return;
      const now = new Date(), edited = plugin.editedNotes.get(file);
      if (edited || workspace.getLeavesOfType('markdown').some(leaf => leaf.view.file === file)) plugin.scheduleModified(file, edited && now - edited < PRISMA_MODIFIED_SAVE ? edited : now);
    };
    for (const method of ['modify', 'append', 'process']) {
      const inherited = !Object.hasOwn(vault, method), original = vault[method];
      const write = async function (file, data, options) {
        let different = true;
        const args = [...arguments];
        if (method === 'process') args[1] = text => {
          const result = data(text);
          different = result !== text;
          return result;
        };
        const result = await original.apply(this, args);
        if (different) changed(file, options);
        return result;
      };
      wrapped[method] = { inherited, original, write };
      vault[method] = write;
    }
    this.registerEvent(workspace.on('editor-change', (_editor, view) => {
      const file = view?.file;
      if (!file || !this.pendingNotes || this.stampingEditor) return;
      if (this.propertiesArrived(view)) return;
      const date = new Date();
      this.editedNotes.set(file, date);
      if (this.pendingNotes.has(file)) this.scheduleModified(file, date);
      if (this.liveMinutes.get(file) !== localMoment(date)) this.scheduleLive(view, { file, date });
    }));
    const leave = () => {
      const active = workspace.getActiveFile();
      for (const file of [...this.pendingNotes?.keys() || []]) if (file !== active) this.writeModified(file, true);
    };
    for (const event of ['file-open', 'active-leaf-change', 'layout-change']) this.registerEvent(workspace.on(event, leave));
    const stop = () => {
      for (const { timer } of this.pendingNotes?.values() || []) clearTimeout(timer);
      for (const { timer } of this.liveEdits?.values() || []) clearTimeout(timer);
      this.pendingNotes = null; this.liveEdits = null;
    };
    this.registerEvent(workspace.on('quit', tasks => {
      stop();
      if (this.modifiedWrites.size) tasks?.addPromise?.(Promise.all(this.modifiedWrites));
    }));
    this.register(() => {
      stop();
      for (const [method, { inherited, original, write }] of Object.entries(wrapped)) {
        if (vault[method] !== write) continue;
        if (inherited) delete vault[method];
        else vault[method] = original;
      }
    });
  }
  propertiesArrived(view) {
    const { file } = view, first = view.editor?.cm?.state.doc.line(1).text;
    if (!/^\uFEFF?---[ \t]*$/.test(first ?? '') || this.app.metadataCache.getFileCache(file)?.frontmatter) { this.arrivedProperties.delete(file); return false; }
    const arrived = !this.arrivedProperties.has(file);
    this.arrivedProperties.set(file, arrived);
    if (!arrived) return false;
    clearTimeout(this.pendingNotes.get(file)?.timer); this.pendingNotes.delete(file);
    clearTimeout(this.liveEdits.get(view)?.timer); this.liveEdits.delete(view);
    return true;
  }
  scheduleModified(file, date) {
    clearTimeout(this.pendingNotes.get(file)?.timer);
    const editing = this.app.workspace.getLeavesOfType('markdown').some(({ view }) => view.file === file && view.getMode?.() === 'source');
    const timer = setTimeout(() => this.writeModified(file), editing ? PRISMA_MODIFIED_DELAY : PRISMA_MODIFIED_READING_DELAY);
    this.pendingNotes.set(file, { date, timer });
  }
  scheduleLive(view, { file, date, waiting = false }, delay = 0) {
    clearTimeout(this.liveEdits.get(view)?.timer);
    this.liveEdits.set(view, { file, date, waiting, timer: setTimeout(() => this.stampLive(view), delay) });
  }
  stampLive(view) {
    const edit = this.liveEdits?.get(view);
    if (!edit) return;
    this.liveEdits.delete(view);
    const { file, date, waiting } = edit, cm = view.editor?.cm;
    if (view.file !== file || !cm || view.getMode?.() !== 'source' || !waiting && !view.dirty || this.isTemplateNote(file.path)) return;
    if (!this.app.workspace.getLeavesOfType('markdown').some(leaf => leaf.view === view)) return;
    const { activeElement, body } = view.containerEl.ownerDocument;
    if (cm.composing || activeElement?.closest('.metadata-container') && view.containerEl.contains(activeElement)) {
      this.scheduleLive(view, { file, date, waiting: true }, PRISMA_MODIFIED_RETRY);
      return;
    }
    if (activeElement && activeElement !== body && !view.containerEl.contains(activeElement)) return;
    const text = cm.state.doc.toString(), frontmatter = /^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n---[ \t]*(?=\r?\n|$)/.exec(text);
    if (frontmatter && activeElement === cm.contentDOM && cm.state.selection.main.head > 0 && cm.state.selection.main.head <= frontmatter[0].length) return;
    const value = localMoment(date);
    this.stampEditor(view, value);
    this.liveMinutes.set(file, value);
  }
  stampEditor(view, value) {
    const { cm } = view.editor, before = cm.state.doc.toString(), after = stampModified(before, value);
    if (after === before) return;
    let from = 0, removed = before.length, added = after.length;
    while (before[from] === after[from]) from++;
    while (removed > from && added > from && before[removed - 1] === after[added - 1]) { removed--; added--; }
    this.stampingEditor = true;
    try {
      cm.dispatch({ changes: { from, to: removed, insert: after.slice(from, added) }, annotations: require('@codemirror/state').Transaction.addToHistory.of(false) });
      view.loadFrontmatter?.(after);
    } finally { this.stampingEditor = false; }
  }
  writeModified(file, leaving) {
    const write = this.stampNote(file, leaving).finally(() => this.modifiedWrites.delete(write));
    this.modifiedWrites.add(write);
    return write;
  }
  async stampNote(file, leaving = false) {
    const pending = this.pendingNotes?.get(file);
    if (!pending) return;
    const { vault, workspace } = this.app;
    const views = workspace.getLeavesOfType('markdown').map(leaf => leaf.view).filter(view => view.file === file);
    if (!leaving && views.some(view => view.editor?.cm?.composing || view.containerEl.ownerDocument.activeElement?.closest('.metadata-container') && view.containerEl.contains(view.containerEl.ownerDocument.activeElement))) {
      this.scheduleModified(file, pending.date);
      return;
    }
    clearTimeout(pending.timer);
    this.pendingNotes.delete(file);
    if (vault.getAbstractFileByPath(file.path) !== file || this.isTemplateNote(file.path)) return;
    const value = localMoment(pending.date);
    this.stampedNotes.add(file);
    try {
      const editing = views.find(view => view.getMode?.() === 'source' && view.editor?.cm);
      if (editing) this.stampEditor(editing, value);
      for (const view of views) await view.save?.();
      const source = await vault.read(file);
      if (stampModified(source, value) !== source) await vault.process(file, text => stampModified(text, value));
    } catch (_) {
    } finally { this.stampedNotes.delete(file); }
  }
  async prismaField(page, field) {
    const source = await this.app.vault.cachedRead(page);
    const blocks = this.prismaBlocks(source, page.path);
    if (['pagina-inicial', 'favorito'].includes(field)) blocks.push(...ProfileSettings.blocks(source, 'pesquisa-nativa').map(block => ({ source: block.source, path: page.path })));
    for (const block of blocks) {
      const line = prismaLine(block.source, field);
      const value = line && prismaValue(line, field);
      if (field === 'acao' ? value : ProfileSettings.alternativeText(value)) return { line: field + ': ' + value, value, path: block.path };
    }
    return null;
  }
  async preparePrismaPage(choices = {}) {
    const { vault, metadataCache } = this.app;
    await this.whenNotesIndexed();
    const marked = this.refreshPrismaPage();
    if (marked) return { file: marked };
    const notes = new Map(vault.getMarkdownFiles().map(file => [file.path.toLowerCase(), file]));
    let path;
    for (const name of PRISMA_PAGE_NAMES) {
      const existing = notes.get((name + '.md').toLowerCase());
      if (!existing) { path = name + '.md'; break; }
      const [block] = ProfileSettings.blocks(await vault.cachedRead(existing), PRISMA_LANGUAGE);
      if (!block) continue;
      new ElementNotice('A nota ' + existing.basename + ' já tem o elemento. Marque nela a caixa de seleção.');
      await this.showPrismaBlock(existing, block.line - 1);
      return { file: existing };
    }
    if (!path) throw new Error('As notas Prisma e Prisma-1 a Prisma-0 já existem, sem o elemento. Adicione-o a uma delas e marque a caixa de seleção.');
    const file = await vault.create(path, prismaPageSource({ ...Object.fromEntries(Object.entries(PRISMA_CONTROLS).map(([field, { standard }]) => [field, standard])), ...choices }));
    if (!metadataCache.getFileCache(file)?.frontmatter) await new Promise(resolve => {
      const finish = () => { clearTimeout(timer); metadataCache.offref(event); resolve(); };
      const event = metadataCache.on('changed', changed => { if (changed.path === file.path) finish(); });
      const timer = setTimeout(finish, 2000);
      this.register(finish);
    });
    this.refreshPrismaPage();
    return { file, created: true };
  }
  async showPrismaBlock(file, line) {
    const { workspace } = this.app, { navigation } = this.search;
    let leaf = [workspace.activeLeaf, ...workspace.getLeavesOfType('markdown')].find(leaf => leaf?.view instanceof ElementMarkdownView && leaf.view.file === file);
    if (leaf) workspace.setActiveLeaf(leaf, { focus: true });
    else {
      leaf = workspace.getLeaf(false);
      await leaf.openFile(file, { active: true });
    }
    navigation.mark(leaf, file.path);
    this.controls.cancelPosition();
    leaf.view.setEphemeralState({ scroll: line });
  }
  runPrismaPage(button = this.pressingPage) {
    return this.openPrismaPage(button && !this.controls?.locked).catch(error => new ElementNotice(prismaMessage(error.message)));
  }
  async editPrismaPage() {
    const { workspace } = this.app, file = this.refreshPrismaPage() || await this.newPrismaPage();
    let leaf = [workspace.activeLeaf, ...workspace.getLeavesOfType('markdown')].find(leaf => leaf?.getViewState().type === 'markdown' && leaf.getViewState().state?.file === file.path);
    if (leaf) await leaf.loadIfDeferred?.();
    else {
      leaf = workspace.getLeaf(false);
      await leaf.openFile(file, { active: true });
    }
    const [block] = ProfileSettings.blocks(leaf.view.getViewData(), PRISMA_LANGUAGE);
    if (block) await this.controls.editLine(leaf, file.path, block.line - (block.endLine === block.line ? 1 : 0));
    else workspace.setActiveLeaf(leaf, { focus: true });
  }
  async newPrismaPage() {
    this.prismaPageCreation ||= this.preparePrismaPage().finally(() => { this.prismaPageCreation = null; });
    return (await this.prismaPageCreation).file;
  }
  async openPrismaPage(setup = false) {
    const { workspace } = this.app;
    let file = this.refreshPrismaPage();
    if (file) {
      const field = setup ? null : await this.prismaField(file, 'acao');
      if (field && !ProfileSettings.alternativeText(field.value)) return;
      const action = field && SearchPlugin.nativeTools.pageAction(field.value);
      if (action) return SearchPlugin.nativeTools.openAction(this.app, action, field.line, field.path);
      if (field && !SearchPlugin.nativeTools.opensPrismaNote(field.value)) {
        await this.refuseLinkCycle(file, 'acao');
        return SearchPlugin.nativeTools.openAction(this.app, 'acao', field.line, field.path);
      }
    } else file = await this.newPrismaPage();
    const active = workspace.getActiveFile?.();
    if (active?.path !== file.path) return workspace.openLinkText(file.path, active?.path || '', false);
  }
  async searchField(file, field) {
    const fieldLine = new RegExp('^[\\t ]*' + field + '[\\t ]*:[^\\r\\n]*', 'im');
    for (const block of ProfileSettings.blocks(await this.app.vault.cachedRead(file), 'pesquisa-nativa')) {
      const line = block.source.match(fieldLine)?.[0];
      if (!line) continue;
      return ProfileSettings.alternativeText(ProfileSettings.fields(line, [field])[field]) ? { line, path: file.path } : null;
    }
    return null;
  }
  linkedField(target) {
    const command = /^comando:\s*prisma:(.+)$/i.exec(target)?.[1].trim();
    if (command?.startsWith(BARS_BUTTON)) return PRISMA_BUTTON_FIELDS.at(-1) + '-' + command.slice(BARS_BUTTON.length);
    if (command) return command === 'abrir-pagina-plugin' ? 'acao' : command === 'acessar' ? 'url-global' : command.startsWith('abrir-destino-') ? command.slice('abrir-destino-'.length) : null;
    let url;
    try { url = new URL(target); } catch (_) { return null; }
    if (url.protocol !== 'obsidian:' || url.hostname !== 'prisma') return null;
    const vault = url.searchParams.get('vault');
    if (vault && vault !== this.app.vault.getName()) return null;
    const name = [...url.searchParams.keys()].find(key => key !== 'action' && key !== 'vault') || 'acao';
    const button = PRISMA_BUTTON_LINK.exec(name);
    return button ? PRISMA_BUTTON_FIELDS.at(-1) + '-' + button[1] : PRISMA_LINKS.get(name)?.field || name;
  }
  async refuseLinkCycle(file, field) {
    const visited = new Set();
    for (let next = field; next; ) {
      if (visited.has(next)) throw new Error('O campo ' + field + ' aponta para ele mesmo. Escolha outro destino.');
      visited.add(next);
      const own = PRISMA_BUTTON_NUMBERS.find(number => prismaButtonFields(number).at(-1) === next);
      const configured = own !== undefined ? this.findButton(own) : /^[nu][1-6]$/.test(next) ? await this.searchField(file, next) : await this.prismaField(file, next);
      if (!configured) return;
      let target;
      try { target = SearchPlugin.nativeTools.navigationTarget(configured.line, next).target; } catch (_) { return; }
      next = this.linkedField(target);
    }
  }
  async openPrismaDestination({ field, action }) {
    const file = this.refreshPrismaPage();
    if (!file) throw new Error('Marque uma nota com a caixa de seleção prisma.');
    if (PRISMA_FIELDS.includes(field)) {
      const configured = await this.prismaField(file, field);
      if (configured) {
        await this.refuseLinkCycle(file, field);
        return SearchPlugin.nativeTools.openAction(this.app, action, configured.line, configured.path);
      }
      throw new Error('Configure ' + field + ' no elemento Prisma ou na Pesquisa nativa da nota marcada.');
    }
    const configured = await this.searchField(file, field);
    if (configured) {
      await this.refuseLinkCycle(file, field);
      return SearchPlugin.nativeTools.openAction(this.app, action, configured.line, configured.path);
    }
    throw new Error('Configure ' + field + ' na Pesquisa Nativa da nota marcada.');
  }
  runPrismaDestination(destination) {
    return this.openPrismaDestination(destination).catch(error => new ElementNotice(prismaMessage(error.message)));
  }
  runCreateNote() {
    return SearchPlugin.nativeTools.openAction(this.app, 'create', '', '').catch(error => new ElementNotice(prismaMessage(error.message)));
  }
  runPrismaAccess() {
    return this.accessPrisma().catch(error => new ElementNotice('Prisma: Não foi possível acessar o link. ' + error.message));
  }
  async accessPrisma() {
    const file = this.refreshPrismaPage();
    const openExternal = url => window.open(url, '_blank', 'noopener,noreferrer');
    if (file) {
      const { vault, workspace } = this.app;
      const source = await vault.cachedRead(file);
      const field = await this.prismaField(file, 'url-global');
      if (field) {
        await this.refuseLinkCycle(file, 'url-global');
        return SearchPlugin.nativeTools.openAction(this.app, 'url-global', field.line, field.path);
      }
      const owner = new ElementComponent();
      const root = window.document.createElement('div');
      let link;
      try {
        owner.load();
        const destinations = new Map();
        const placeholder = 'https://prisma.invalid/acessar/' + Math.random().toString(36).slice(2) + '/';
        const markdown = source.replace(/^\uFEFF?---[\t ]*\r?\n(?:[^\r\n]*\r?\n)*?---[\t ]*(?:\r?\n|$)/, '')
          .replace(/^ {0,3}(`{3,}|~{3,})([^\r\n]*)\r?\n([\s\S]*?)(^ {0,3}\1[`~]*[\t ]*(?:\r?\n|$)|(?![\s\S]))/gm, (block, fence, language, body, end) => {
            const element = language.trim();
            if (!end || ![PRISMA_LANGUAGE, 'pesquisa-nativa'].includes(element)) return '\n';
            const links = SearchPlugin.nativeTools.configuredSearchLinks(element === 'pesquisa-nativa' ? body : body.split(/\r?\n/).filter(line => /^[\t ]*(?:pagina-inicial|favorito)[\t ]*:/i.test(line)).join('\n'));
            if (!links.length) return '\n';
            const markers = links.map(destination => {
              const url = placeholder + destinations.size;
              destinations.set(url, destination);
              return '[Prisma](<' + url + '>)';
            });
            return '\n' + markers.join('\n\n') + '\n\n';
          });
        await ElementRenderer.render(this.app, markdown, root, file.path, owner);
        for (const anchor of root.querySelectorAll('a[href]')) {
          if (anchor.matches('.tag, .footnote-link, .footnote-backref') || anchor.closest('.internal-embed, .external-embed')) continue;
          const href = anchor.getAttribute('href');
          if (destinations.has(href)) { link = destinations.get(href); break; }
          if (anchor.classList.contains('internal-link')) {
            const target = anchor.getAttribute('data-href') || href;
            if (target) { link = { target, internal: true }; break; }
          } else if (/^(?:https?:\/\/|mailto:|obsidian:\/\/)/i.test(href)) {
            link = { target: href, internal: false }; break;
          }
        }
      } finally {
        owner.unload();
      }
      if (link) {
        if (link.internal) return workspace.openLinkText(link.target, file.path, false);
        return openExternal(link.target);
      }
    }
    return openExternal('https://pedromx.com');
  }
  whenNotesIndexed() {
    const { vault, metadataCache } = this.app;
    if (this.notesIndexed || vault.getMarkdownFiles().every(file => metadataCache.getFileCache(file))) return Promise.resolve();
    return new Promise(resolve => {
      const finish = () => { this.notesIndexed = true; clearTimeout(timer); metadataCache.offref(event); resolve(); };
      const event = metadataCache.on('resolved', finish);
      const timer = setTimeout(finish, 10000);
      this.register(finish);
    });
  }
  async openPrismaLink(params) {
    const [name = 'acao'] = Object.keys(params).filter(key => key !== 'action' && key !== 'vault');
    const destination = PRISMA_LINKS.get(name), button = PRISMA_BUTTON_LINK.exec(name);
    if (!destination && !button && !['acao', 'url-global'].includes(name)) throw new Error('Link não reconhecido: obsidian://prisma?' + name);
    await new Promise(resolve => this.app.workspace.onLayoutReady(resolve));
    await this.whenNotesIndexed();
    if (button) return this.pressLinkedButton(Number(button[1]));
    if (name === 'acao') return this.openPrismaPage();
    if (name === 'url-global') return this.accessPrisma();
    return this.openPrismaDestination(destination);
  }
  prefersBeta() {
    if (this.manifest.id !== 'prisma') return false;
    const manager = this.app.plugins, beta = manager?.getPlugin?.('prisma-beta');
    return !!(beta && beta._loaded !== false || manager?.enabledPlugins?.has?.('prisma-beta'));
  }
  savedInterface(used) {
    const state = this.readBarsStorage('state') || (this.readBarsStorage(used) ? 'verdadeiro' : 'falso');
    this.writeBarsStorage('state', state);
    return state === 'verdadeiro';
  }
  interfaceActive() {
    return this.bars ? this.bars.active : !this.mobileInterfaceOff;
  }
  ribbonHiddenKey(active = this.interfaceActive()) {
    if (this.phoneBar && active) return this.manifest.id + ':phone-menu-hidden';
    const mobile = !!require('obsidian').Platform?.isMobile;
    return this.manifest.id + (mobile ? ':mobile-ribbon-' : active ? ':bars-ribbon-' : ':ribbon-') + (active ? 'hidden' : 'off-hidden');
  }
  ribbonStorageKey(name = 'order') {
    return this.manifest.id + (this.phoneBar?.active ? ':phone-menu-' : require('obsidian').Platform?.isMobile ? ':mobile-ribbon-' : this.bars?.active ? ':bars-ribbon-' : ':ribbon-') + name;
  }
  async loadRibbonOrder() {
    const mobile = !!require('obsidian').Platform?.isMobile;
    const prefix = this.manifest.id + ':';
    const known = order => Array.isArray(order) && order.some(id => typeof id === 'string' && id.startsWith(prefix));
    let order;
    try { order = this.app.loadLocalStorage?.(this.manifest.id + (mobile ? ':mobile-ribbon-order' : ':ribbon-order')); } catch (_) {}
    if (known(order)) return order;
    order = this.controlData[mobile ? 'mobileRibbonItems' : 'desktopRibbonItems'];
    if (!known(order) && !this.readBarsStorage('previous')) {
      try {
        const layout = JSON.parse(await this.app.vault.adapter.read(this.app.vault.configDir + (mobile ? '/workspace-mobile.json' : '/workspace.json')));
        order = Object.keys(layout['left-ribbon']?.hiddenItems || {});
      } catch (_) {}
    }
    if (!known(order)) return null;
    const positions = [...SAVED_POSITIONS, '99'].map(value => prefix + POSITION_LABELS[value]);
    const current = positions[this.controlData.controls?.position];
    const position = order.includes(current) ? current : order.filter(id => positions.includes(id)).at(-1);
    return order.filter(id => id === position || !positions.includes(id)).map(id => id === position ? prefix + POSITION_COMMAND : id);
  }
  readRibbonItems(ribbon) {
    const items = new Map(ribbon.items.filter(item => item.buttonEl?.parentElement).map(item => [item.buttonEl, item]));
    const groups = new Map();
    for (const button of items.keys()) {
      const parent = button.parentElement;
      if (!groups.has(parent)) groups.set(parent, [...parent.children].filter(child => items.has(child)));
    }
    return ribbon.items.map(item => items.has(item.buttonEl) ? items.get(groups.get(item.buttonEl.parentElement).shift()) : item);
  }
  applyRibbonItems(ribbon, ordered) {
    let changed = ordered.some((item, index) => item !== ribbon.items[index]);
    if (changed) ribbon.items.splice(0, ribbon.items.length, ...ordered);
    const groups = new Map();
    for (const { buttonEl } of ordered) {
      const parent = buttonEl?.parentElement;
      if (!parent) continue;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(buttonEl);
    }
    for (const [parent, buttons] of groups) {
      const current = [...parent.children].filter(child => buttons.includes(child));
      if (current.every((button, index) => button === buttons[index])) continue;
      const slots = current.map(button => {
        const slot = parent.ownerDocument.createTextNode('');
        button.before(slot);
        return slot;
      });
      slots.forEach((slot, index) => slot.replaceWith(buttons[index]));
      changed = true;
    }
    if (changed) this.app.workspace.requestSaveLayout?.();
  }
  readBarsStorage(name) {
    try { return this.app.loadLocalStorage?.(this.manifest.id + ':bars-' + name); } catch (_) {}
  }
  writeBarsStorage(name, value) {
    try { this.app.saveLocalStorage?.(this.manifest.id + ':bars-' + name, value); } catch (_) {}
  }
  get ribbonOwner() { return this.bars || this.phoneBar; }
  freeDailyRibbon() {
    const ribbon = this.app.workspace.leftRibbon, daily = this.dailyRibbon();
    if (!daily) return;
    const ordered = this.readRibbonItems(ribbon).filter(item => item !== daily);
    const last = ordered.findLastIndex(item => /^(?:switcher|graph|canvas):/.test(item.id));
    if (last < 0) return;
    ordered.splice(last + 1, 0, daily);
    this.applyRibbonItems(ribbon, ordered);
  }
  dailyRibbon() {
    return this.app.workspace.leftRibbon?.items?.find(item => item.buttonEl && item.id.startsWith('daily-notes:'));
  }
  buttonPlaces() {
    return PRISMA_BUTTON_NUMBERS.map(number => this.manifest.id + ':' + BARS_BUTTON + number);
  }
  spareRibbons() {
    const [explorer, bookmarks, search, daily] = this.ribbonOwner?.viewRibbons || [];
    return { before: [this.pageRibbon, daily, this.backRibbon, this.advanceRibbon, bookmarks, search], after: [explorer] };
  }
  keepButtonPlaces(previous, order) {
    const places = this.buttonPlaces(), missing = previous.filter(id => places.includes(id) && !order.includes(id));
    if (!missing.length) return order;
    const shared = previous.filter(id => order.includes(id)), runs = shared.map(id => [id]);
    let steady = [];
    shared.forEach((id, index) => {
      for (let before = 0; before < index; before++) {
        if (order.indexOf(shared[before]) < order.indexOf(id) && runs[before].length >= runs[index].length) runs[index] = [...runs[before], id];
      }
      if (runs[index].length > steady.length) steady = runs[index];
    });
    const anchors = new Set(steady), kept = [...order];
    for (const id of missing) {
      const before = previous.slice(0, previous.indexOf(id)).findLast(other => anchors.has(other));
      kept.splice(kept.indexOf(before) + 1, 0, id);
      anchors.add(id);
    }
    return kept;
  }
  matchRibbonOrder(order, items) {
    if (!order) return order;
    const listed = new Set(items.map(item => item.id)), places = this.buttonPlaces();
    const renamed = items.filter(item => item.buttonEl && !order.includes(item.id) && !places.includes(item.id));
    return order.map(id => {
      if (listed.has(id) || places.includes(id)) return id;
      const owner = id.slice(0, id.indexOf(':') + 1);
      const index = owner ? renamed.findIndex(item => item.id.startsWith(owner)) : -1;
      return index < 0 ? id : renamed.splice(index, 1)[0].id;
    });
  }
  ribbonHidden(saved, item) {
    if (typeof saved?.[item.id] === 'boolean') return saved[item.id];
    if (item !== this.dailyRibbon()) return undefined;
    return Object.entries(saved || {}).find(([id]) => id.startsWith('daily-notes:'))?.[1];
  }
  raisePageRibbon(saved, listed, daily) {
    const flag = this.bars.active ? 'spare-order' : 'page-off';
    if (this.readBarsStorage(flag)) return saved;
    this.writeBarsStorage(flag, true);
    if (!saved) return saved;
    const id = button => button && listed.find(item => item.buttonEl === button)?.id;
    if (this.bars.active) {
      const { before, after } = this.spareRibbons(), moved = [...before.map(id), ...this.buttonPlaces(), ...after.map(id)].filter(Boolean);
      const order = saved.filter(id => !moved.includes(id));
      const last = order.findLastIndex(id => this.standardRibbons.some(button => id === listed.find(item => item.buttonEl === button)?.id));
      if (last < 0) return null;
      order.splice(last + 1, 0, ...moved);
      return order;
    }
    const [home, favorite, access] = this.optionalRibbons, create = this.createRibbon, search = this.search?.insertRibbon;
    const inserts = [this.welcome?.insertRibbon, this.clock?.insertRibbon];
    const controls = [this.controls?.copyRibbon, this.controls?.positionRibbon, this.controls?.lockRibbon];
    const previous = [home, favorite, access, this.pageRibbon, daily?.buttonEl, ...inserts, search, create, ...controls, this.backRibbon, this.advanceRibbon];
    const ids = previous.map(id).filter(id => saved.includes(id)), page = id(this.pageRibbon), target = id(search);
    if (!saved.includes(page) || !saved.includes(target) || saved.filter(id => ids.includes(id)).some((id, index) => id !== ids[index])) return saved;
    const order = saved.filter(id => id !== page);
    order.splice(order.indexOf(target), 0, page);
    return order;
  }
  arrangeRibbon(saved, items, listed) {
    const flag = !this.bars ? 'sequence-mobile' : this.bars.active ? 'sequence-on' : 'sequence-off';
    if (this.readBarsStorage(flag)) return saved;
    this.writeBarsStorage(flag, true);
    if (!saved) return saved;
    let hidden;
    try { hidden = this.app.loadLocalStorage?.(this.ribbonHiddenKey()); } catch (_) {}
    const spare = [this.pageRibbon, this.backRibbon, this.advanceRibbon, ...(this.ribbonOwner?.viewRibbons || [])];
    const unseen = new Set(items.filter(item => spare.includes(item.buttonEl) && this.ribbonHidden(hidden, item)).map(item => item.id));
    const id = button => button && listed.find(item => item.buttonEl === button)?.id;
    const shown = items.map(item => item.id).filter(id => saved.includes(id) && !unseen.has(id));
    const move = (order, moved, target, after) => {
      const rest = order.filter(id => !moved.includes(id)), index = rest.indexOf(target);
      if (index < 0) return order;
      rest.splice(index + after, 0, ...moved.filter(id => order.includes(id)));
      return rest;
    };
    const create = [id(this.createRibbon)], search = id(this.search?.insertRibbon);
    const inserts = [id(this.welcome?.insertRibbon), id(this.clock?.insertRibbon)];
    const former = this.bars?.active ? move(shown, inserts, search, 1) : shown;
    const current = saved.filter(id => shown.includes(id)), same = order => order.every((id, index) => id === current[index]);
    if (![shown, former, move(former, create, search, 1)].some(same)) return saved;
    const slots = [...shown];
    return saved.filter(id => !unseen.has(id)).map(id => shown.includes(id) ? slots.shift() : id);
  }
  initializeRibbon() {
    const ribbon = this.app.workspace.leftRibbon;
    if (!Array.isArray(ribbon?.items)) return;
    const [home, favorite, access] = this.optionalRibbons, create = this.createRibbon;
    const inserts = [this.welcome?.insertRibbon, this.clock?.insertRibbon], search = this.search?.insertRibbon;
    const controls = [this.controls?.copyRibbon, this.controls?.positionRibbon, this.controls?.lockRibbon];
    const desktop = this.bars && !this.bars.active;
    const former = [this.pageRibbon, home, favorite, access, ...inserts, search, create, ...controls, this.backRibbon, this.advanceRibbon];
    const buttons = (this.ribbonOwner?.active
      ? [home, favorite, access, ...inserts, search, ...controls, create, ...this.spareRibbons().before, ...(this.ribbonOwner.ownRibbons?.values() || []), ...this.spareRibbons().after]
      : desktop ? [home, favorite, access, ...inserts, this.pageRibbon, search, ...controls, create, this.backRibbon, this.advanceRibbon]
        : [this.pageRibbon, home, favorite, access, ...inserts, search, ...controls, create, this.backRibbon, this.advanceRibbon]).filter(Boolean);
    const items = buttons.map(button => ribbon.items.find(item => item.buttonEl === button)).filter(Boolean);
    if (!items.length) return;
    this.standardRibbons = buttons;
    let saved;
    try { saved = this.app.loadLocalStorage?.(this.ribbonStorageKey()); } catch (_) {}
    if (!Array.isArray(saved)) saved = this.ribbonOwner?.active ? null : this.ribbonOrder;
    const daily = desktop && this.dailyRibbon();
    saved = this.matchRibbonOrder(saved, ribbon.items);
    if (daily) saved = this.releaseDailyRibbon(ribbon, items, saved, daily);
    if (desktop) {
      if (saved && !this.readBarsStorage('default')) {
        const ids = former.map(button => items.find(item => item.buttonEl === button)?.id).filter(id => saved.includes(id));
        if (ids.every((id, index) => id === saved[index])) saved = null;
      }
      this.writeBarsStorage('default', true);
    }
    if (this.bars) saved = this.raisePageRibbon(saved, ribbon.items, daily);
    saved = this.arrangeRibbon(saved, items, ribbon.items);
    let ordered = this.readRibbonItems(ribbon).filter(item => !items.includes(item));
    if (!saved) {
      ordered = [...items, ...ordered];
    }
    else {
      const place = (item, order, minimum = 0) => {
        const index = order.indexOf(item.id);
        const find = id => ordered.findIndex(other => other.buttonEl && other.id === id);
        let target = -1;
        for (let before = index - 1; before >= 0 && target < 0; before--) target = find(order[before]) + 1 || -1;
        for (let after = index + 1; after < order.length && target < 0; after++) target = find(order[after]);
        target = Math.max(minimum, target < 0 ? ordered.length : target);
        ordered.splice(target, 0, item);
        return target + 1;
      };
      let minimum = 0;
      for (const item of items.filter(item => saved.includes(item.id)).sort((a, b) => saved.indexOf(a.id) - saved.indexOf(b.id))) minimum = place(item, saved, minimum);
      const standard = items.map(item => item.id);
      for (const item of items) if (!saved.includes(item.id)) place(item, standard);
    }
    this.applyRibbonItems(ribbon, ordered);
    this.applyRibbonVisibility(ribbon, items);
    this.watchRibbon(ribbon, items, saved || this.standardPlaces(items));
  }
  standardPlaces(items) {
    const own = this.buttonPlaces(), ids = items.map(item => item.id).filter(id => !own.includes(id));
    if (!this.ribbonOwner?.active) return ids;
    const [explorer] = this.spareRibbons().after, index = items.filter(item => !own.includes(item.id)).findIndex(item => item.buttonEl === explorer);
    ids.splice(index < 0 ? ids.length : index, 0, ...own);
    return ids;
  }
  addOptionalRibbon(icon, title, callback) {
    const button = this.addRibbonIcon(icon, title, callback);
    const item = this.app.workspace.leftRibbon?.items?.find(item => item.buttonEl === button);
    if (item) item.hidden = true;
    return button;
  }
  releaseDailyRibbon(ribbon, items, saved, daily) {
    if (this.readBarsStorage('daily-free')) return saved;
    this.writeBarsStorage('daily-free', true);
    const own = id => items.some(item => item.id === id), index = saved ? saved.indexOf(daily.id) : -1;
    if (index < 1 || !own(saved[index - 1]) || !own(saved[index + 1])) return saved;
    this.freeDailyRibbon();
    return saved.filter(id => id !== daily.id);
  }
  movedRibbons() {
    return this.ribbonOwner ? [this.pageRibbon, this.backRibbon, this.advanceRibbon, ...(this.ribbonOwner.viewRibbons || []), ...(this.ribbonOwner.ownRibbons?.values() || []), ...this.optionalRibbons] : this.optionalRibbons;
  }
  rememberedRibbons() {
    return this.ribbonOwner?.active ? [...this.ribbonItems, this.dailyRibbon()].filter(Boolean) : this.ribbonItems;
  }
  formerPhoneMarks(items, former) {
    return former && Object.fromEntries(items.map(({ id }) => [id, !!former[id]]));
  }
  applyRibbonVisibility(ribbon, items) {
    const active = this.interfaceActive(), read = key => { try { return this.app.loadLocalStorage?.(key); } catch (_) {} };
    this.ribbonItems = items;
    const remembered = this.rememberedRibbons(), moved = this.movedRibbons();
    const saved = read(this.ribbonHiddenKey()) || active && this.phoneBar && this.formerPhoneMarks(items.filter(item => !moved.includes(item.buttonEl)), read(this.manifest.id + ':mobile-ribbon-hidden'));
    if (!active && !saved) {
      const kept = Object.fromEntries(items.filter(item => !moved.includes(item.buttonEl)).map(item => [item.id, !!item.hidden]));
      try { this.app.saveLocalStorage?.(this.ribbonHiddenKey(true), { ...kept, ...read(this.ribbonHiddenKey(true)) }); } catch (_) {}
    }
    const views = active && this.bars?.viewRibbons?.map(button => remembered.find(item => item.buttonEl === button)?.id);
    if (views && saved && !(views[1] in saved)) delete saved[views[0]];
    for (const item of remembered) {
      const hidden = this.ribbonHidden(saved, item);
      if (typeof hidden === 'boolean') item.hidden = hidden;
      else if (!active) item.hidden = ![this.pageRibbon, this.controls?.lockRibbon].includes(item.buttonEl);
      else if (this.ribbonOwner && (moved.includes(item.buttonEl) || !items.includes(item))) item.hidden = !this.optionalRibbons.includes(item.buttonEl);
    }
    if (typeof ribbon.onChange === 'function') ribbon.onChange(true);
    else for (const item of remembered) item.buttonEl.style.display = item.hidden ? 'none' : '';
  }
  watchRibbon(ribbon, items, places) {
    let kept = {};
    try { kept = this.app.loadLocalStorage?.(this.ribbonHiddenKey()) || {}; } catch (_) {}
    const own = this.buttonPlaces(), absent = Object.fromEntries(Object.entries(kept).filter(([id]) => own.includes(id) && !items.some(item => item.id === id)));
    const list = items => items.map(item => item.id).join('\n');
    let listed = list(ribbon.items), shown = list(this.readRibbonItems(ribbon)), current = false, stored, storedHidden;
    this.rememberRibbon = () => {
      if (items.some(item => !ribbon.items.includes(item) || !item.buttonEl)) return;
      const visible = this.readRibbonItems(ribbon);
      if (listed !== list(ribbon.items)) current = true;
      else if (shown !== list(visible)) current = false;
      listed = list(ribbon.items); shown = list(visible);
      const hidden = { ...absent, ...Object.fromEntries(this.rememberedRibbons().map(item => [item.id, !!item.hidden])) };
      const hiddenText = JSON.stringify(hidden);
      if (hiddenText !== storedHidden) try { this.app.saveLocalStorage?.(this.ribbonHiddenKey(), hidden); storedHidden = hiddenText; } catch (_) {}
      const order = (current ? ribbon.items : visible).filter(item => item.buttonEl).map(item => item.id);
      const text = JSON.stringify(order);
      if (text === stored) return;
      places = this.keepButtonPlaces(places, order);
      try { this.app.saveLocalStorage?.(this.ribbonStorageKey(), places); stored = text; } catch (_) {}
    };
    if (!this.ribbonWatched) {
      this.ribbonWatched = true;
      const remember = () => this.rememberRibbon?.();
      const Observer = this.pageRibbon.ownerDocument.defaultView?.MutationObserver;
      if (Observer) {
        const observer = new Observer(remember);
        for (const parent of new Set(items.map(item => item.buttonEl.parentElement).filter(Boolean))) observer.observe(parent, { childList: true });
        this.register(() => observer.disconnect());
      }
      const interval = setInterval(remember, 1000);
      this.register(() => clearInterval(interval));
    }
    this.rememberRibbon();
  }
  async loadSavedData() {
    try { return await this.loadData() || {}; } catch (_) { return {}; }
  }
  readSavedControls({ controls } = {}) {
    const saved = {};
    if (typeof controls?.copyVisible === 'boolean') saved[PRISMA_COPY_FIELD] = controls.copyVisible ? '1' : '0';
    if (SAVED_POSITIONS[controls?.position]) saved[PRISMA_POSITION_FIELD] = SAVED_POSITIONS[controls.position];
    return saved;
  }
  clearSavedData() {
    this.controlChange = this.controlChange.then(async () => {
      const { vault: { adapter, configDir } } = this.app;
      const path = (this.manifest.dir || configDir + '/plugins/' + this.manifest.id) + '/data.json';
      if (!await adapter.exists(path)) return;
      this.savedControls = this.readSavedControls(await this.loadSavedData());
      if (this.refreshPrismaPage()) {
        const { missing, owners } = await this.readPrismaConfig(file => this.readSavedNote(file));
        const choices = missing.filter(field => this.savedControls[field]).map(field => [field, this.savedControls[field]]);
        if (choices.length) await this.writePrismaFields(owners[choices[0][0]], Object.fromEntries(choices));
      }
      await adapter.remove(path);
      this.savedControls = null;
      await this.refreshPrismaConfig();
    }).catch(error => { new ElementNotice('Prisma: Não foi possível apagar o data.json. ' + error.message); });
    return this.controlChange;
  }
  async startPrismaConfig() {
    if (!this.refreshPrismaPage()) await this.whenNotesIndexed();
    this.refreshPrismaPage();
    await this.refreshPrismaConfig();
    this.controls.ready();
    await this.whenNotesIndexed();
    this.conflictReady = true;
    this.refreshPrismaPage();
    await this.refreshPrismaConfig();
    await this.clearSavedData();
  }
  initializeHotkeyOrder() {
    const root = this.app.setting?.modalEl || this.app.setting?.containerEl;
    if (!root?.querySelectorAll) return;
    const [home, favorite, ...others] = PRISMA_DESTINATION_COMMANDS.map(({ name }) => name);
    const names = [PRISMA_OPEN_COMMAND, home, 'Inserir boas-vindas', 'Inserir o relógio transparente', 'Inserir a pesquisa nativa', COPY_TOGGLE, POSITION_TOGGLE, LOCK_TOGGLE, ...FOLDER_STEPS.map(step => step.label), favorite, PRISMA_ACCESS_COMMAND, PRISMA_CREATE_COMMAND, ...others, ...PRISMA_BUTTON_NUMBERS.map(number => PRISMA_BUTTON_COMMAND + number)];
    const ranks = new Map(names.map((name, index) => [this.manifest.name + ': ' + name, index]));
    const reorder = () => {
      const groups = new Map();
      for (const label of root.querySelectorAll('.setting-item-name')) {
        const rank = ranks.get(label.textContent.trim());
        const row = label.closest('.setting-item'), parent = row?.parentElement;
        if (rank === undefined || !parent) continue;
        if (!groups.has(parent)) groups.set(parent, []);
        groups.get(parent).push({ row, rank });
      }
      for (const [parent, entries] of groups) {
        const sorted = [...entries].sort((a, b) => a.rank - b.rank);
        if (entries.every((entry, index) => entry === sorted[index])) continue;
        const slots = entries.map(({ row }) => { const slot = root.ownerDocument.createTextNode(''); parent.insertBefore(slot, row); return slot; });
        sorted.forEach(({ row }, index) => slots[index].replaceWith(row));
      }
    };
    const Observer = root.ownerDocument.defaultView?.MutationObserver;
    if (!Observer) return;
    const observer = new Observer(reorder);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    this.register(() => observer.disconnect());
    reorder();
  }
  navigationLeaf(doc) {
    if (!doc) return null;
    const workspace = this.app.workspace, active = workspace.activeLeaf;
    const leaves = workspace.getLeavesOfType('markdown');
    const belongsToDocument = leaf => leaf?.view?.containerEl?.ownerDocument === doc;
    if (belongsToDocument(active) && leaves.includes(active)) {
      if (active.view.file?.extension === 'md') this.navigationLeaves.set(doc, active);
      return active;
    }
    const previous = this.navigationLeaves.get(doc);
    if (belongsToDocument(previous) && leaves.includes(previous) && previous.view.file?.extension === 'md') return previous;
    const local = leaves.filter(leaf => belongsToDocument(leaf) && leaf.view.file?.extension === 'md');
    const next = local.find(leaf => leaf.containerEl?.classList.contains('mod-active')) || local[0];
    if (next) this.navigationLeaves.set(doc, next);
    return next || null;
  }
  openFolderStep(index, doc = this.navigationDocument) {
    const workspace = this.app.workspace;
    const leaf = this.navigationLeaf(doc || workspace.activeLeaf?.view?.containerEl?.ownerDocument);
    if (!leaf?.view.file) return;
    if (workspace.activeLeaf !== leaf) workspace.setActiveLeaf?.(leaf, { focus: false });
    return SearchPlugin.nativeTools.navigateSibling(this.app, index, null, leaf.view.file.path);
  }
  updateNavigation() {
    const app = this.app, cache = this.neighbourAvailability ??= new Map();
    const available = path => {
      if (!path) return [false, false];
      const file = app.vault.getAbstractFileByPath(path) || app.metadataCache.getFirstLinkpathDest(path, path);
      if (!file) return [false, false];
      if (!cache.has(file.path)) cache.set(file.path, SearchPlugin.nativeTools.folderNeighbours(file).map(Boolean));
      return cache.get(file.path);
    };
    const docs = new Set(this.controls?.documents?.keys() || []);
    for (const leaf of app.workspace.getLeavesOfType('markdown')) {
      if (leaf.view.containerEl?.ownerDocument) docs.add(leaf.view.containerEl.ownerDocument);
    }
    for (const ribbon of [this.pageRibbon, this.backRibbon, this.advanceRibbon]) {
      if (ribbon?.ownerDocument) docs.add(ribbon.ownerDocument);
    }
    for (const doc of docs) {
      if (doc.hasFocus?.()) this.navigationDocument = doc;
      const file = this.navigationReady ? this.navigationLeaf(doc)?.view.file : null;
      const availability = available(file?.path);
      this.navigationAvailabilityByDocument.set(doc, availability);
      for (const [index, button] of [this.backRibbon, this.advanceRibbon].entries()) {
        if (button?.ownerDocument === doc) setFolderNavigationState(button, index, availability[index]);
      }
      this.controls?.updateMobileRibbon(doc.body);
      for (const button of doc.querySelectorAll('[data-prisma-folder-step]')) {
        if (button.matches('.menu-item') || button.closest('.bv-nav') || button === app.mobileNavbar?.ribbonMenuItemEl) continue;
        const path = button.closest('.pn-box[data-prisma-source-path]')?.getAttribute('data-prisma-source-path');
        const index = Number(button.getAttribute('data-prisma-folder-step'));
        setFolderNavigationState(button, index, (path ? available(path) : availability)[index]);
      }
    }
    this.refreshNativeNavbar();
  }
  phoneBarCommands() {
    return [this.manifest.id + ':' + 'abrir-pagina-plugin', 'daily-notes', this.manifest.id + ':' + 'voltar-nota', this.manifest.id + ':' + 'avancar-nota', 'bookmarks:open', 'global-search:open'];
  }
  toolbarLead(...history) {
    const list = this.app.mobileToolbar?.barEl ? 'editor:toolbar-commands' : 'command-palette:open';
    return [list, ...history, ...['inserir-boas-vindas', 'inserir-relogio', 'inserir-pesquisa-nativa'].map(id => this.manifest.id + ':' + id)];
  }
  arrangeToolbar(current) {
    const first = this.toolbarLead('editor:undo', 'editor:redo');
    return [...first, ...current.filter(id => !first.includes(id))];
  }
  upgradeToolbar(key) {
    const { vault } = this.app, current = vault.getConfig(key), previous = this.readBarsStorage('toolbar'), [list, ...inserts] = this.toolbarLead();
    this.writeBarsStorage('toolbar-placed', 2);
    if (!Array.isArray(current)) return;
    const lead = current[0] === list ? [list] : [];
    if (inserts.some((id, index) => current[lead.length + index] !== id)) return;
    const rest = current.slice(lead.length + inserts.length), kept = Array.isArray(previous) ? previous.filter(id => rest.includes(id)) : [];
    if (kept.join() !== rest.filter(id => kept.includes(id)).join()) return;
    const history = ['editor:undo', 'editor:redo'].filter(id => rest.includes(id));
    if (!history.length) return;
    vault.setConfig(key, [...lead, ...history, ...inserts, ...rest.filter(id => !history.includes(id))]);
    this.app.mobileToolbar?.update?.();
  }
  initializeLinkMenu() {
    const toolbar = this.app.mobileToolbar, original = toolbar?.showToolbarMenu;
    if (typeof original !== 'function') return;
    const own = Object.hasOwn(toolbar, 'showToolbarMenu');
    let active = true;
    const patched = (button, items, ...args) => {
      const links = active && this.indicators && Array.isArray(items) && button === toolbar.bar?.builtins?.get('editor:insert-wikilink');
      return original.call(toolbar, button, links ? items.map(item => ({ ...item, icon: LINK_MENU_ICONS[item.icon] || item.icon })) : items, ...args);
    };
    toolbar.showToolbarMenu = patched;
    this.register(() => {
      active = false;
      if (toolbar.showToolbarMenu !== patched) return;
      if (own) toolbar.showToolbarMenu = original; else delete toolbar.showToolbarMenu;
    });
  }
  arrangeMobile(active) {
    const { app } = this, { vault } = app, platform = require('obsidian').Platform;
    if (!this.mobileReady || !platform?.isMobile || typeof vault.getConfig !== 'function' || typeof vault.setConfig !== 'function') return;
    const layouts = [{ key: app.mobileToolbar?.barEl ? 'mobileToolbarButtons' : 'mobileToolbarCommands', name: 'toolbar', arrange: current => this.arrangeToolbar(current) }];
    if (active) { this.initializeMobileToolbar(); this.initializeMobileDefaults(); }
    if (platform.isPhone) layouts.push({ key: 'mobileNavbarCommands', name: 'phone', arrange: () => this.phoneBarCommands() });
    for (const { key, name, arrange } of layouts) {
      const current = vault.getConfig(key), previous = this.readBarsStorage(name), placed = name + '-placed';
      if (!Array.isArray(current)) continue;
      if (active) {
        const state = this.readBarsStorage(placed);
        if (state === true && name === 'toolbar') this.upgradeToolbar(key);
        if (state) continue;
        if (!Array.isArray(previous)) this.writeBarsStorage(name, current);
        this.writeBarsStorage(placed, name === 'toolbar' ? 2 : true);
      } else {
        this.writeBarsStorage(name, null);
        this.writeBarsStorage(placed, null);
      }
      if (!active && !Array.isArray(previous)) continue;
      const native = !active && name === 'phone' && previous.join() === arrange().join();
      const next = active ? arrange(current) : native ? undefined : previous;
      if (next && current.join() === next.join()) continue;
      vault.setConfig(key, next);
      if (name === 'toolbar') app.mobileToolbar?.update?.();
      else app.nativeChrome?.requestPost?.();
    }
    if (!active) { this.clearMobileToolbar(); this.clearMobileDefaults(); }
    this.setMobileRibbon(active);
  }
  setMobileRibbon(active) {
    if (active === this.interfaceActive()) return;
    this.rememberRibbon?.(); this.rememberRibbon = null;
    this.writeBarsStorage('state', active ? 'verdadeiro' : 'falso');
    this.mobileInterfaceOff = !active;
    if (active) this.phoneBar?.show(); else this.phoneBar?.hide();
    this.initializeRibbon();
    this.syncPrismaConflict();
    this.app.nativeChrome?.requestPost?.();
  }
  mobileDefaults() {
    return { mobilePullAction: this.manifest.id + ':abrir-destino-' + PRISMA_DESTINATION_COMMANDS[0].field };
  }
  clearMobileDefaults() {
    const { app } = this, { vault } = app;
    if (!require('obsidian').Platform?.isPhone || !vault.config) return;
    for (const [key, value] of Object.entries(this.mobileDefaults())) {
      const storageKey = this.manifest.id + ':default-' + key;
      try {
        if (!app.loadLocalStorage(storageKey)) continue;
        if (vault.config[key] === value) vault.setConfig(key, undefined);
        app.saveLocalStorage(storageKey, null);
      } catch (_) {}
    }
  }
  clearMobileToolbar() {
    const { app } = this, { vault } = app;
    if (app.loadLocalStorage?.(this.manifest.id + ':' + PRISMA_TOOLBAR_KEY) !== PRISMA_TOOLBAR_VERSION || this.readBarsStorage('commands')) return;
    const full = vault.getConfig('mobileToolbarCommands');
    if (!Array.isArray(full)) return;
    const left = this.readBarsStorage('commands-own') ? full : full.filter(id => !this.toolbarCommands().includes(id));
    this.writeBarsStorage('commands', { full, left });
    if (left.length === full.length) return;
    vault.setConfig('mobileToolbarCommands', left);
    app.mobileToolbar?.update?.();
  }
  initializeMobileDefaults() {
    if (!require('obsidian').Platform?.isPhone) return;
    const vault = this.app.vault;
    if (!vault.config || typeof vault.getConfig !== 'function' || typeof vault.setConfig !== 'function') return;
    for (const [key, value] of Object.entries(this.mobileDefaults())) {
      const storageKey = this.manifest.id + ':default-' + key;
      try {
        if (vault.getConfig(key) === undefined || this.app.loadLocalStorage(storageKey)) continue;
        if (vault.config[key] === undefined) vault.setConfig(key, value);
        this.app.saveLocalStorage(storageKey, true);
      } catch (_) {}
    }
  }
  initializeNativeNavbar() {
    const chrome = this.app.nativeChrome, commands = this.app.commands;
    if (typeof chrome?.getNavbarButtons !== 'function' || typeof commands?.findCommand !== 'function') return;
    const ids = ['voltar-nota', 'avancar-nota'].map(id => this.manifest.id + ':' + id);
    const replace = (target, name, create) => {
      const own = Object.getOwnPropertyDescriptor(target, name);
      const replacement = create(target[name]);
      target[name] = replacement;
      return () => {
        if (target[name] !== replacement) return;
        if (own) Object.defineProperty(target, name, own); else delete target[name];
      };
    };
    let active = true;
    const restoreButtons = replace(chrome, 'getNavbarButtons', original => (...args) => {
      if (!active) return original.apply(chrome, args);
      const available = this.nativeNavbarAvailability();
      const buttons = new Map(this.buttons.map(({ number, name }) => [this.manifest.id + ':' + BARS_BUTTON + number, name]));
      const hidden = new Set(ids.filter((id, index) => !available[index]));
      const restore = replace(commands, 'findCommand', find => function (id) {
        if (hidden.has(id)) return undefined;
        const command = find.call(this, id), own = command && buttons.get(id);
        return own ? { ...command, name: own } : command;
      });
      try { return original.apply(chrome, args); } finally { restore(); }
    });
    const page = this.manifest.id + ':abrir-pagina-plugin';
    const restoreMore = typeof chrome.getNavbarMoreButton === 'function' ? replace(chrome, 'getNavbarMoreButton', original => (...args) => {
      if (!active) return original.apply(chrome, args);
      const execute = id => {
        if (active && id === page) return this.runPrismaPage(true);
        if (active && id === SEARCH_COMMAND) this.searchPane.press();
        return commands.executeCommandById(id);
      };
      const app = Object.create(this.app, { commands: { value: Object.create(commands, { executeCommandById: { value: execute } }) } });
      return original.apply(Object.create(chrome, { app: { value: app } }), args);
    }) : null;
    const restorePress = chrome.commands instanceof Map ? replace(chrome.commands, 'get', original => button => {
      if (active && button === 'navbar:command:' + page) {
        this.pressingPage = true;
        setTimeout(() => { this.pressingPage = false; }, 0);
      }
      if (active && button === 'navbar:command:' + SEARCH_COMMAND) this.searchPane.press();
      return original.call(chrome.commands, button);
    }) : null;
    const syncing = () => active && this.usesSyncHeader();
    const restoreHeader = typeof chrome.getAndroidHeader === 'function' ? replace(chrome, 'getAndroidHeader', original => (...args) => {
      const header = original.apply(chrome, args);
      try { return syncing() ? this.placeSyncButton(chrome, header) : header; } catch (_) { return header; }
    }) : null;
    this.register(() => { active = false; this.pressingPage = false; restoreButtons(); restoreMore?.(); restorePress?.(); restoreHeader?.(); chrome.requestPost?.(); });
    this.refreshNativeNavbar();
  }
  usesSyncHeader() {
    const platform = require('obsidian').Platform;
    if (!platform?.isAndroidApp || !platform.isPhone || !this.interfaceActive()) return false;
    try { return !!this.app.internalPlugins?.getEnabledPluginById?.('sync')?.getRemoteVaultId?.(); } catch (_) { return false; }
  }
  placeSyncButton(chrome, header) {
    const actions = header?.actions, last = actions?.at(-1);
    if (last?.id !== 'view-actions:right-sidebar') return header;
    const source = chrome.getSidebarButton('right', 'sync');
    const button = source && chrome.getNativeButton('view-actions:prisma-sync', source);
    if (!button) return header;
    const others = actions.slice(0, -1), more = others.at(-1)?.id === 'view-actions:more' ? others.pop() : null;
    return { ...header, actions: [...others, button, ...(more ? [more] : [])] };
  }
  nativeNavbarAvailability() {
    const file = this.navigationReady ? this.navigationLeaf(this.app.workspace.containerEl?.ownerDocument)?.view.file : null;
    return SearchPlugin.nativeTools.folderNeighbours(file).map(Boolean);
  }
  refreshNativeNavbar() {
    this.phoneBar?.update();
    const chrome = this.app.nativeChrome;
    if (typeof chrome?.requestPost !== 'function') return;
    const state = this.nativeNavbarAvailability().join();
    if (this.nativeNavbarState === state) return;
    this.nativeNavbarState = state;
    chrome.requestPost();
  }
  toolbarCommands() {
    return ['abrir-pagina-plugin', 'inserir-boas-vindas', 'inserir-relogio', 'inserir-pesquisa-nativa', 'alternar-copiador', 'alternar-posicionamento', 'voltar-nota', 'avancar-nota'].map(id => this.manifest.id + ':' + id);
  }
  initializeMobileToolbar() {
    if (!require('obsidian').Platform?.isMobile) return;
    const vault = this.app.vault;
    if (typeof vault.getConfig !== 'function' || typeof vault.setConfig !== 'function') return;
    const removed = this.readBarsStorage('commands');
    if (removed) {
      const now = vault.getConfig('mobileToolbarCommands');
      this.writeBarsStorage('commands', null);
      if (Array.isArray(now) && removed.full.length !== removed.left.length) {
        const added = removed.full.filter(id => !removed.left.includes(id) && !now.includes(id));
        vault.setConfig('mobileToolbarCommands', now.join() === removed.left.join() ? removed.full : [...now, ...added]);
        this.app.mobileToolbar?.update?.();
      }
      return;
    }
    const storageKey = this.manifest.id + ':' + PRISMA_TOOLBAR_KEY;
    if (this.app.loadLocalStorage?.(storageKey) === PRISMA_TOOLBAR_VERSION) return;
    if (this.controlData[PRISMA_TOOLBAR_KEY] === PRISMA_TOOLBAR_VERSION) { this.app.saveLocalStorage?.(storageKey, PRISMA_TOOLBAR_VERSION); return; }
    const current = vault.getConfig('mobileToolbarCommands');
    if (!Array.isArray(current)) return;
    const commands = this.toolbarCommands(), placed = commands.some(command => current.includes(command));
    if (placed) this.writeBarsStorage('commands-own', true);
    const ordered = placed ? current : [...current, ...commands];
    try {
      if (current.length !== ordered.length || current.some((id, index) => id !== ordered[index])) {
        vault.setConfig('mobileToolbarCommands', ordered);
        this.app.mobileToolbar?.update?.();
      }
    } catch (_) { return; }
    this.app.saveLocalStorage?.(storageKey, PRISMA_TOOLBAR_VERSION);
  }
  async onload() {
    if (this.prefersBeta()) return;
    this.controlData = await this.loadSavedData();
    if (this.prefersBeta()) return;
    this.savedControls = this.readSavedControls(this.controlData);
    this.buttons = [];
    this.indicators = this.readBarsStorage('indicators') === 'verdadeiro';
    this.appearance = this.readBarsStorage('appearance') === 'verdadeiro';
    this.controlChange = Promise.resolve(); this.unsavedNotes = new WeakMap(); this.ignoredPages = [];
    this.prismaVersionLabel = this.manifest.id === 'prisma-beta' ? 'Prisma Beta ' + this.manifest.version.replace(/-beta$/, '') : 'Prisma ' + this.manifest.version;
    this.ribbonOrder = await this.loadRibbonOrder();
    if (this.prefersBeta()) return;
    if (!require('obsidian').Platform?.isMobile) { this.bars = new ElementBars(this); this.register(() => this.bars.unload()); }
    else {
      this.mobileInterfaceOff = !this.savedInterface('sequence-mobile');
      if (PhoneBar.supported()) { this.phoneBar = new PhoneBar(this); this.register(() => this.phoneBar.unload()); }
    }
    this.syncText = new SyncText(this.app);
    this.register(() => this.clearSwitches());
    this.searchPane = new SearchPane(this);
    this.navigationLeaves = new WeakMap();
    this.navigationAvailabilityByDocument = new WeakMap();
    this.addCommand({ id: 'abrir-pagina-plugin', name: PRISMA_OPEN_COMMAND, icon: 'pyramid', callback: () => this.runPrismaPage() });
    this.addCommand({ id: 'acessar', name: PRISMA_ACCESS_COMMAND, icon: PRISMA_ACCESS_ICON, hotkeys: [{ modifiers: ['Alt'], key: 'F2' }], callback: () => this.runPrismaAccess() });
    this.addCommand({ id: 'criar-nota', name: PRISMA_CREATE_COMMAND, icon: PRISMA_CREATE_ICON, callback: () => this.runCreateNote() });
    const pageRibbonId = this.manifest.id === 'prisma-beta' ? 'Prisma Beta 2.7.0' : 'Prisma 2.7.0';
    this.pageRibbon = this.addRibbonIcon('pyramid', pageRibbonId, () => this.runPrismaPage(true));
    this.refreshPrismaPage();
    for (const event of ['changed', 'resolved']) this.registerEvent(this.app.metadataCache.on(event, () => this.schedulePrismaPage()));
    for (const event of ['create', 'delete', 'rename']) this.registerEvent(this.app.vault.on(event, () => this.schedulePrismaPage()));
    this.registerEvent(this.app.vault.on('modify', file => { this.unsavedNotes.delete(file); if (this.configPaths?.includes(file.path)) this.refreshPrismaConfig(); }));
    this.registerEvent(this.app.workspace.on('editor-change', (editor, { file } = {}) => {
      if (!file || !this.configPaths?.includes(file.path)) return;
      this.unsavedNotes.set(file, editor.getValue());
      clearTimeout(this.typing);
      this.typing = window.setTimeout(() => { this.typing = null; this.refreshPrismaConfig(); }, 2000);
      this.refreshPrismaConfig();
    }));
    this.register(() => clearTimeout(this.prismaPageTimer));
    this.register(() => clearTimeout(this.typing));
    [this.backRibbon, this.advanceRibbon] = FOLDER_STEPS.map((step, index) => {
      const ribbon = this.addRibbonIcon(step.icon, PRISMA_STEP_RIBBONS[index], event => {
        const button = event?.currentTarget || ribbon;
        if (button?.matches?.('[data-prisma-folder-step]')) clickFolderStep(button, index);
        return this.openFolderStep(index, button?.ownerDocument);
      });
      this.setRibbonLabel(ribbon, step.label);
      setFolderNavigationState(ribbon, index, false);
      return ribbon;
    });
    const [home, favorite] = PRISMA_DESTINATION_COMMANDS;
    this.optionalRibbons = [
      this.addOptionalRibbon(home.icon, 'Página inicial', () => this.runPrismaDestination(home)),
      this.addOptionalRibbon(favorite.icon, 'Favorito', () => this.runPrismaDestination(favorite)),
      this.addOptionalRibbon(PRISMA_ACCESS_ICON, PRISMA_ACCESS_RIBBON, () => this.runPrismaAccess())
    ];
    this.accessRibbon = this.optionalRibbons[2];
    this.createRibbon = this.addRibbonIcon(PRISMA_CREATE_ICON, PRISMA_CREATE_COMMAND, () => this.runCreateNote());
    this.setRibbonLabel(this.accessRibbon, PRISMA_ACCESS_COMMAND);
    this.updateAccessRibbon();
    this.watchNewNotes();
    this.watchNoteEdits();
    this.updateNavigation();
    this.search = new SearchPlugin(this.app, this.manifest);
    this.clock = new ClockPlugin(this.app, this.manifest);
    this.welcome = new WelcomePlugin(this.app, this.manifest);
    this.welcome.search = this.search;
    this.controls = new ElementControls(this);
    this.search.controls = this.controls;
    this.registerEvent(this.app.workspace.on('editor-paste', (event, editor) => this.controls.handlePaste(event, editor)));
    for (const component of [this.welcome, this.clock, this.search]) this.addChild(component);
    this.addChild(this.controls);
    this.addCommand({ id: 'voltar-nota', name: FOLDER_STEPS[0].label, icon: FOLDER_STEPS[0].icon, hotkeys: [{ modifiers: ['Alt'], key: 'PageUp' }], callback: () => this.openFolderStep(0) });
    this.addCommand({ id: 'avancar-nota', name: FOLDER_STEPS[1].label, icon: FOLDER_STEPS[1].icon, hotkeys: [{ modifiers: ['Alt'], key: 'PageDown' }], callback: () => this.openFolderStep(1) });
    for (const destination of PRISMA_DESTINATION_COMMANDS) {
      this.addCommand({
        id: 'abrir-destino-' + destination.field,
        name: destination.name,
        icon: destination.icon,
        hotkeys: destination.hotkeys,
        callback: () => this.runPrismaDestination(destination)
      });
    }
    this.registerMarkdownCodeBlockProcessor(PRISMA_LANGUAGE, (source, element, context) => {
      try {
        const config = prismaOptions(source, context.sourcePath);
        context.addChild(this.welcome.prismaElement(element, source, context, this.prismaVersionLabel, config));
      }
      catch (error) { element.createDiv({ cls: 'pn-config-error', text: 'Prisma: ' + error.message, attr: { role: 'alert' } }); }
    });
    this.registerObsidianProtocolHandler('prisma', params => this.openPrismaLink(params).catch(error => new ElementNotice(prismaMessage(error.message))));
    for (const event of ['create', 'delete', 'rename']) this.registerEvent(this.app.vault.on(event, () => { this.neighbourAvailability?.clear(); this.updateNavigation(); }));
    this.app.workspace.onLayoutReady(() => {
      this.navigationReady = true;
      this.refreshPrismaPage();
      this.searchPane.start();
      if (this.appearance) this.startAppearance();
      this.updateButtons(this.readBarsStorage('buttons') || []);
      if (this.bars) this.bars.start(); else { this.phoneBar?.start(); this.initializeRibbon(); }
      this.mobileReady = true; this.initializeNativeNavbar(); this.initializeLinkMenu(); this.initializeHotkeyOrder();
      this.updateNavigation();
      this.startPrismaConfig();
    });
  }
  async onExternalSettingsChange() {
    if (!this.prefersBeta() && this.conflictReady) await this.clearSavedData();
  }
};


/* nosourcemap */

/* nosourcemap */
/* nosourcemap */
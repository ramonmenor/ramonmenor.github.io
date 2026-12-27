// Buscador rápido (⌘K / Ctrl+K o la tecla «/»): abre cualquier app, pieza del catálogo o juego, resuelve cálculos y lanza acciones.
// Necesita auth-guard.js (catálogo), quick-answers.js y app-icons.js.
(function () {
  // La portada es solo la pantalla de activación
  if (location.pathname === '/') return;

  const { solve, plain } = window.RMQuick;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  const inert = [];
  let root, input, list, items = [], index = 0, lastFocus = null;

  const PAGES = [
    { title: 'HUD', hint: 'Inicio del sistema', href: '/hud/', words: 'inicio hub panel consola sci-fi' },
    { title: 'Blog', hint: 'Entradas', href: '/blog/', words: 'posts articulos notas entradas' },
    { title: 'My apps', hint: 'Todas las apps', href: '/myapps/', words: 'aplicaciones' },
    { title: 'Catálogo', hint: 'Landings y componentes', href: '/catalogo/', words: 'landings componentes piezas ejemplos' },
    { title: 'Juegos', hint: 'Arcade, puzles, mesa y aventuras', href: '/juegos/', words: 'juegos brisca arcade aventura puzzles logica' },
    { title: 'Programar con IA', hint: 'Guía de Claude Code y Codex', href: '/programar-con-ia/', words: 'claude code codex agentes inteligencia artificial prompts encargos agents.md opencode copilot antigravity' },
    { title: 'CV', hint: 'Perfil y contacto', href: '/cv/', words: 'curriculum perfil contacto' },
    { title: 'Panel de Control', hint: 'Permisos y PIN', href: '/apps/panel-control/index.html', icon: 'panel-control', words: 'permisos pin privacidad ajustes' },
  ];

  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { return []; }
  }

  function apps() {
    return window.RMApps.getAll().filter((a) => a.visible).map((a) => ({
      id: a.id, title: a.title, hint: a.isPrivate ? 'Privada' : 'App', href: `${a.path}index.html`, icon: a.id,
      words: `${a.id} ${a.desc} ${a.tags.join(' ')}`,
    }));
  }

  // Los accesos guardados en Herramientas Externas; si esa app es privada, solo con la sesión abierta
  function links() {
    const app = window.RMApps.getAppById('herramientas-externas');
    if (app?.isPrivate && !window.RMAccess.isUnlocked()) return [];
    const saved = readJson('rm_external_tools_state');
    return (Array.isArray(saved) ? saved : []).filter((t) => /^https?:\/\//i.test(t.url || '')).map((t) => ({
      title: String(t.title), hint: 'Enlace ↗', href: t.url, external: true, icon: 'herramientas-externas', words: `${t.desc || ''} ${t.url}`,
    }));
  }

  // Las piezas del catálogo, los juegos y las entradas del blog se piden una sola vez, al abrir el buscador, y solo salen al buscar
  let pieces = null;
  function loadPieces() {
    if (pieces) return;
    pieces = [];
    const pide = (url) => fetch(url).then((r) => (r.ok ? r.json() : []));
    Promise.all([pide('/catalogo/indice.json'), pide('/juegos/indice.json'), pide('/blog/indice.json')]).then(([all, juegos, blog]) => {
      pieces = [
        ...all.map((p) => ({
          title: p.titulo, hint: p.tipo, href: `/catalogo/${p.slug}/index.html`, piece: true,
          words: `catalogo ${p.categoria} ${p.objeto} ${p.regla} ${p.desc}`,
        })),
        ...juegos.map((j) => ({
          title: j.titulo, hint: 'Juego', href: `/juegos/${j.slug}/index.html`, piece: true,
          words: `juegos ${j.genero} ${j.gesto} ${j.desc}`,
        })),
        ...blog.map((e) => ({
          title: e.titulo, hint: 'Blog', href: `/blog/${e.slug}/`, piece: true, words: `blog ${e.resumen}`,
        })),
      ];
      if (!root.hidden && input.value) render();
    }).catch(() => { pieces = null; });
  }

  function actions() {
    const light = window.RMTheme.get() === 'light';
    const out = [{ title: light ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro', hint: 'Acción', words: 'tema claro oscuro luz color modo', run: window.RMTheme.toggle }];
    if (window.RMAccess.isUnlocked()) {
      out.push({ title: 'Bloquear apps privadas', hint: 'Acción', words: 'cerrar sesion pin seguridad candado', run: window.RMAccess.lock });
    }
    if (window.rmPwaPrompt) {
      out.push({
        title: 'Instalar como app', hint: 'Acción', words: 'pwa movil escritorio descargar',
        run: () => { window.rmPwaPrompt.prompt(); window.rmPwaPrompt = null; },
      });
    }
    out.push({
      title: 'Cerrar sistema', hint: 'Acción', words: 'salir portada',
      // Sin depender de auth-guard.js: la caché puede servir una versión anterior
      run: () => { sessionStorage.setItem('rm_system_active', 'closing'); location.href = '/'; },
    });
    return out;
  }

  // Todas las palabras deben aparecer. Pesa más el principio de una palabra que un trozo
  // de en medio: "tema" es el modo claro/oscuro, no "Cerrar sisTEMA".
  function score(item, terms) {
    const title = ` ${plain(item.title)}`;
    const all = `${title} ${plain(item.words || '')}`;
    let total = 0;
    for (const t of terms) {
      if (title.startsWith(` ${t}`)) total += 4;
      else if (title.includes(` ${t}`)) total += 3;
      else if (all.includes(` ${t}`)) total += 2;
      else if (all.includes(t)) total += 1;
      else return 0;
    }
    return total;
  }

  function results(query) {
    const terms = plain(query).split(/\s+/).filter(Boolean);
    if (!terms.length) {
      const all = apps();
      const recent = readJson('rm_recent_apps').map((id) => all.find((a) => a.id === id)).filter(Boolean)
        .filter((a) => a.id !== window.RMApps.getCurrentAppId()).slice(0, 4);
      const rest = all.filter((a) => !recent.includes(a));
      return [...recent.map((a) => ({ ...a, group: 'Recientes' })), ...rest.map((a) => ({ ...a, group: 'Apps' })),
        ...PAGES.map((p) => ({ ...p, group: 'Páginas' })), ...actions().map((a) => ({ ...a, group: 'Acciones' }))];
    }
    const answers = solve(query).map((r) => ({
      title: r.value, hint: 'Copiar', sub: r.label, swatch: r.swatch, group: 'Respuesta', answer: true,
      run: () => window.RMUI.copy(r.value, `Copiado: ${r.value}`),
    }));
    const found = [...apps(), ...links(), ...PAGES, ...(pieces || []), ...actions()]
      // Las piezas pesan menos: «tema» debe cambiar el tema, no abrir «Tema persiana»
      .map((item) => ({ item, s: score(item, terms) * (item.piece ? 0.4 : 1) })).filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s).map((x) => ({ ...x.item, group: 'Resultados' }));
    return [...answers, ...found];
  }

  function build() {
    const style = document.createElement('style');
    style.textContent = `
      .rmp { position: fixed; inset: 0; z-index: 99995; display: flex; justify-content: center; align-items: flex-start; padding: 12vh 16px 16px; background: var(--rm-scrim); }
      .rmp[hidden] { display: none; }
      .rmp, .rmp * { box-sizing: border-box; }
      .rmp-box { width: min(620px, 100%); max-height: 70vh; display: flex; flex-direction: column; background: var(--rm-surface); border: 1px solid var(--rm-line-strong); box-shadow: 0 24px 80px rgba(0,0,0,.45); color: var(--rm-text); }
      .rmp-top { display: flex; align-items: center; border-bottom: 1px solid var(--rm-line); }
      .rmp .rmp-input { flex: 1; min-width: 0; padding: 18px 20px; font: 500 16px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: var(--rm-text); background: transparent; border: 0; outline: 0; box-shadow: none; }
      .rmp-input::placeholder { color: var(--rm-muted); }
      .rmp .rmp-close { margin-right: 12px; padding: 6px 9px; font: 700 10px/1 ui-monospace, Menlo, monospace; letter-spacing: .08em; text-transform: uppercase; color: var(--rm-muted); background: transparent; border: 1px solid var(--rm-line); cursor: pointer; }
      .rmp-list { overflow-y: auto; padding: 6px 0 8px; overscroll-behavior: contain; }
      .rmp-group { padding: 12px 20px 6px; font: 700 10px/1.2 ui-monospace, Menlo, monospace; letter-spacing: .2em; text-transform: uppercase; color: var(--rm-muted); }
      .rmp-item { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 8px 20px; cursor: pointer; border-left: 2px solid transparent; }
      .rmp-item[aria-selected="true"] { background: var(--rm-tint); border-left-color: var(--rm-cyan); }
      .rmp-icon { flex: none; width: 20px; height: 20px; display: grid; place-items: center; color: var(--rm-cyan); }
      .rmp-icon svg { width: 20px; height: 20px; }
      .rmp-swatch { width: 18px; height: 18px; border: 1px solid var(--rm-line-strong); }
      .rmp-text { flex: 1; min-width: 0; font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .rmp-item.is-answer .rmp-text { font-size: 20px; font-weight: 800; font-variant-numeric: tabular-nums; }
      .rmp-sub { display: block; font-size: 12px; font-weight: 400; color: var(--rm-muted); overflow: hidden; text-overflow: ellipsis; }
      .rmp-hint { flex: none; font: 11px/1 ui-monospace, Menlo, monospace; color: var(--rm-muted); }
      .rmp-empty { padding: 26px 20px; font-size: 13px; line-height: 1.6; color: var(--rm-muted); }
      .rmp-foot { padding: 10px 20px; font: 11px/1.5 ui-monospace, Menlo, monospace; color: var(--rm-muted); border-top: 1px solid var(--rm-line); }
      @media (max-width: 640px) { .rmp { padding: 12px; } .rmp-box { max-height: calc(100dvh - 24px); } }
    `;
    document.head.appendChild(style);

    root = document.createElement('div');
    root.id = 'rm-palette';
    root.className = 'rmp';
    root.hidden = true;
    root.innerHTML = `
      <div class="rmp-box" role="dialog" aria-modal="true" aria-label="Buscador rápido">
        <div class="rmp-top">
          <input class="rmp-input" type="text" role="combobox" aria-expanded="true" aria-controls="rmp-list" aria-autocomplete="list" aria-label="Buscar o calcular" placeholder="Busca una app o escribe un cálculo" autocomplete="off" autocapitalize="off" spellcheck="false" />
          <button type="button" class="rmp-close" aria-label="Cerrar buscador">Esc</button>
        </div>
        <div class="rmp-list" id="rmp-list" role="listbox" aria-label="Resultados"></div>
        <div class="rmp-foot">Prueba: 20% de 150 · 80 + 21% · 10 km a millas · días hasta 24/06</div>
      </div>
    `;
    document.body.appendChild(root);
    input = root.querySelector('.rmp-input');
    list = root.querySelector('.rmp-list');

    input.addEventListener('input', () => { index = 0; render(); });
    input.addEventListener('keydown', onKey);
    root.querySelector('.rmp-close').addEventListener('click', close);
    root.addEventListener('mousedown', (e) => { if (e.target === root) close(); });
    list.addEventListener('mousemove', (e) => {
      const el = e.target.closest('.rmp-item');
      if (el && Number(el.dataset.i) !== index) { index = Number(el.dataset.i); mark(false); }
    });
    list.addEventListener('click', (e) => {
      const el = e.target.closest('.rmp-item');
      if (el) choose(items[Number(el.dataset.i)], e.metaKey || e.ctrlKey);
    });
  }

  function render() {
    items = results(input.value);
    list.textContent = '';
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'rmp-empty';
      empty.textContent = 'Nada con ese nombre. Prueba otra palabra, o un cálculo como 12,5 * 3.';
      list.appendChild(empty);
    }
    let group = '';
    items.forEach((item, i) => {
      if (item.group !== group) {
        group = item.group;
        const g = document.createElement('div');
        g.className = 'rmp-group';
        g.setAttribute('role', 'presentation');
        g.textContent = group;
        list.appendChild(g);
      }
      const el = document.createElement('div');
      el.className = `rmp-item${item.answer ? ' is-answer' : ''}`;
      el.id = `rmp-${i}`;
      el.dataset.i = i;
      el.setAttribute('role', 'option');
      const icon = document.createElement('span');
      icon.className = 'rmp-icon';
      if (item.swatch) {
        const sw = document.createElement('span');
        sw.className = 'rmp-swatch';
        sw.style.background = item.swatch;
        icon.appendChild(sw);
      } else if (item.icon && window.RMIcons) icon.innerHTML = window.RMIcons.get(item.icon);
      else icon.textContent = item.answer ? '=' : '›';
      const text = document.createElement('span');
      text.className = 'rmp-text';
      text.textContent = item.title;
      if (item.sub) {
        const sub = document.createElement('span');
        sub.className = 'rmp-sub';
        sub.textContent = item.sub;
        text.appendChild(sub);
      }
      const hint = document.createElement('span');
      hint.className = 'rmp-hint';
      hint.textContent = item.hint;
      el.append(icon, text, hint);
      list.appendChild(el);
    });
    list.scrollTop = 0;
    mark(false);
  }

  function mark(scroll) {
    list.querySelectorAll('.rmp-item').forEach((el, i) => {
      el.setAttribute('aria-selected', String(i === index));
      if (i === index && scroll) el.scrollIntoView({ block: 'nearest' });
    });
    if (items.length) input.setAttribute('aria-activedescendant', `rmp-${index}`);
    else input.removeAttribute('aria-activedescendant');
  }

  function choose(item, newTab) {
    if (!item) return;
    close();
    if (item.run) item.run();
    else if (item.external || newTab) window.open(item.href, '_blank', 'noopener');
    else location.href = item.href;
  }

  function onKey(e) {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      index = (index + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      mark(true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(items[index], e.metaKey || e.ctrlKey);
    } else if (e.key === 'Tab') {
      // El foco no sale del diálogo mientras está abierto
      e.preventDefault();
      root.querySelector('.rmp-close').focus();
    }
  }

  function open() {
    if (!root) build();
    if (!root.hidden) return;
    lastFocus = document.activeElement;
    // Lo de detrás queda fuera del alcance del teclado; se respeta lo que ya bloqueaba la portilla de PIN
    Array.from(document.body.children).forEach((el) => {
      if (el !== root && !el.inert) { el.inert = true; inert.push(el); }
    });
    root.hidden = false;
    loadPieces();
    document.documentElement.style.overflow = 'hidden';
    input.value = '';
    index = 0;
    render();
    input.focus();
  }

  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    inert.splice(0).forEach((el) => { el.inert = false; });
    document.documentElement.style.overflow = '';
    lastFocus?.focus?.();
  }

  document.addEventListener('keydown', (e) => {
    const isOpen = root && !root.hidden;
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      isOpen ? close() : open();
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      close();
    } else if (e.key === '/' && !isOpen && !e.metaKey && !e.ctrlKey && !e.altKey
      && !e.target.closest?.('input, textarea, select, [contenteditable]')) {
      e.preventDefault();
      open();
    }
  });
  document.addEventListener('click', (e) => { if (e.target.closest?.('[data-palette-open]')) open(); });

  function paintKeys() {
    document.querySelectorAll('[data-palette-key]').forEach((el) => { el.textContent = isMac ? '⌘K' : 'Ctrl K'; });
  }
  // auth-guard.js crea la cabecera en DOMContentLoaded, justo antes que esto
  if (document.readyState === 'complete') paintKeys();
  else document.addEventListener('DOMContentLoaded', paintKeys);

  window.RMPalette = { open, close };
})();

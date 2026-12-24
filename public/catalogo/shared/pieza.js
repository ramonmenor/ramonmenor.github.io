// Barra común de las piezas del catálogo y de los juegos: volver, anterior y siguiente.
// Va en un shadow DOM para que ni la pieza la estropee a ella ni ella a la pieza.
// data-pos="abajo-izquierda | abajo-derecha | arriba-izquierda | arriba-derecha"
(function () {
  if (window.self !== window.top || new URLSearchParams(location.search).has('limpio')) return;
  const pos = document.currentScript?.dataset.pos || 'abajo-izquierda';
  const [seccion, slug] = location.pathname.split('/').filter(Boolean);
  const nombre = seccion === 'juegos' ? 'Juegos' : 'Catálogo';

  const host = document.createElement('div');
  host.style.cssText = `position:fixed;z-index:2147483000;${pos.startsWith('arriba') ? 'top' : 'bottom'}:max(14px,env(safe-area-inset-${pos.startsWith('arriba') ? 'top' : 'bottom'}));${pos.endsWith('derecha') ? 'right' : 'left'}:14px`;
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      nav { display: flex; font: 600 13px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #ecfeff; background: #071219; border: 1px solid rgba(103,232,249,.45); }
      a { display: grid; place-items: center; min-width: 40px; height: 40px; padding: 0 13px; box-sizing: border-box; color: inherit; text-decoration: none; }
      a + a { padding: 0; border-left: 1px solid rgba(103,232,249,.25); }
      a:hover { background: rgba(34,211,238,.18); }
      a:focus-visible { outline: 2px solid #67e8f9; outline-offset: 2px; }
      @media print { nav { display: none; } }
    </style>
    <nav aria-label="${nombre}"><a href="/${seccion}/">${nombre}</a></nav>`;
  document.body.appendChild(host);

  fetch(`/${seccion}/indice.json`).then((r) => r.json()).then((piezas) => {
    const i = piezas.findIndex((p) => p.slug === slug);
    if (i < 0) return;
    const link = (step, sign, label) => {
      const p = piezas[(i + step + piezas.length) % piezas.length];
      const a = document.createElement('a');
      a.href = `/${seccion}/${p.slug}/index.html`;
      a.textContent = sign;
      a.title = `${label}: ${p.titulo}`;
      a.setAttribute('aria-label', a.title);
      return a;
    };
    root.querySelector('nav').append(link(-1, '‹', 'Anterior'), link(1, '›', 'Siguiente'));
  }).catch(() => {});
})();

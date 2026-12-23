// Lo que comparten las webs por sectores: menú, formularios, agenda y la tira de «web de muestra». Nada de aspecto.
window.W = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const num = (n, d = 0) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }), eur = (n, d = 0) => `${num(n, d)}\u00a0€`;
  const dia = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; }, fecha = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => d.toLocaleDateString('es-ES', o);
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), azar = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
  document.documentElement.classList.add('js');

  // Recalcula al tocar cualquier campo. fn recibe los valores y el formulario
  function calc(f, fn) { const va = () => fn(Object.fromEntries(new FormData(f)), f); f.addEventListener('input', va); f.addEventListener('submit', (e) => e.preventDefault()); va(); return va; }

  // Próximos días y horas, sin festivos nacionales. libre(fecha, hora) decide los huecos
  const FESTIVOS = ['1-1', '6-1', '1-5', '15-8', '12-10', '1-11', '6-12', '8-12', '25-12'];
  function agenda(el, { dias = 6, horas = ['9:00', '10:00', '11:00', '12:00', '16:00', '17:00', '18:00'], cierra = [0], libre = (d, h) => azar(d.getDate() * 7 + h.length + parseInt(h)) > .38, elige = () => {}, rotulo = 'Día y hora' } = {}) {
    const L = []; for (let i = 1; L.length < dias; i++) { const d = dia(i); if (!cierra.includes(d.getDay()) && !FESTIVOS.includes(`${d.getDate()}-${d.getMonth() + 1}`)) L.push(d); } let D = L[0], H = '';
    const id = `ag${$$('.ag-dias').length}`;
    el.innerHTML = `<fieldset><legend class="oculto">${rotulo}: día</legend><div class="ag-dias">${L.map((d, i) => `<label class="radio"><input type="radio" name="dia" value="${fecha(d)}" data-i="${i}" ${i ? '' : 'checked'}><span>${fecha(d, { weekday: 'short' })} <b>${d.getDate()}</b></span></label>`).join('')}</div></fieldset><fieldset><legend class="oculto">${rotulo}: hora</legend><div class="ag-horas" id="${id}"></div></fieldset>`;
    const pinta = () => { $(`#${id}`).innerHTML = horas.map((h) => `<label class="radio"><input type="radio" name="hora" value="${h}" required ${libre(D, h) ? '' : 'disabled'}><span>${h}</span></label>`).join(''); H = ''; };
    el.addEventListener('change', (e) => { if (e.target.name === 'dia') { D = L[+e.target.dataset.i]; pinta(); } else if (e.target.name === 'hora') H = e.target.value; elige({ dia: D, texto: fecha(D), hora: H }); }); pinta(); elige({ dia: D, texto: fecha(D), hora: H });
  }

  // ¿Está abierto ahora? horario: { 1: [[9, 14], [16, 20]], … } con 0 = domingo
  function abierto(horario, ahora = new Date()) {
    const h = ahora.getHours() + ahora.getMinutes() / 60, hh = (x) => `${Math.floor(x)}:${String(Math.round(x % 1 * 60)).padStart(2, '0')}`, d = ahora.getDay();
    const t = (horario[d] || []).find(([a, b]) => h >= a && h < b); if (t) return { si: true, texto: `Abierto hasta las ${hh(t[1])}` };
    for (let i = 0; i < 8; i++) { const q = (horario[(d + i) % 7] || []).find(([a]) => i || a > h); if (q) return { si: false, texto: `Cerrado. Abrimos ${i === 0 ? 'hoy' : i === 1 ? 'mañana' : `el ${fecha(dia(i), { weekday: 'long' })}`} a las ${hh(q[0])}` }; }
    return { si: false, texto: 'Cerrado' };
  }

  // Menú
  $$('header > .nav').forEach((n, i) => { n.id ||= `nav${i}`; const b = document.createElement('button'); b.type = 'button'; b.className = 'menu'; b.textContent = 'Menú'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', n.id); n.before(b);
    const pon = (si) => { n.classList.toggle('abierto', si); b.setAttribute('aria-expanded', si); b.textContent = si ? 'Cerrar' : 'Menú'; }; b.addEventListener('click', () => pon(!n.classList.contains('abierto'))); n.addEventListener('click', (e) => { if (e.target.closest('a')) pon(false); }); document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && n.classList.contains('abierto')) { pon(false); b.focus(); } }); });

  // Formularios: <form data-ok="Gracias, {nombre}."> valida, avisa junto al campo y no envía nada
  $$('form[data-ok]').forEach((f) => {
    f.noValidate = true; const quita = (c) => { c.removeAttribute('aria-invalid'); $(`#${c.dataset.fallo}`)?.remove(); };
    f.addEventListener('input', (e) => quita(e.target));
    f.addEventListener('submit', (e) => {
      e.preventDefault(); let primero = null; const grupos = new Set();
      for (const c of f.elements) {
        if (!c.willValidate || c.type === 'submit') continue; quita(c); if (c.validity.valid || grupos.has(c.name)) continue; if (c.type === 'radio') grupos.add(c.name);
        const v = c.validity, t = c.dataset.falta || (v.valueMissing ? (c.type === 'checkbox' ? 'Hay que marcar esta casilla.' : c.type === 'radio' || c.tagName === 'SELECT' ? 'Elige una opción.' : 'Falta este dato.') : c.type === 'email' ? 'Escribe un correo completo, como ana@correo.es.' : c.type === 'tel' ? 'Escribe un teléfono de 9 cifras.' : 'Revisa este dato.');
        const s = document.createElement('small'); s.className = 'fallo'; s.id = c.dataset.fallo = `f${Math.random().toString(36).slice(2, 8)}`; s.textContent = t; c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', s.id);
        if (c.type === 'radio') c.closest('fieldset, div').append(s); else (c.closest('label') || c).insertAdjacentElement(c.closest('label') ? 'beforeend' : 'afterend', s); primero ||= c;
      }
      if (primero) { primero.focus(); return; }
      const d = Object.fromEntries(new FormData(f)), p = document.createElement('p'); p.className = 'hecho'; p.setAttribute('role', 'status'); p.tabIndex = -1; p.textContent = f.dataset.ok.replace(/\{(\w+)\}/g, (_, k) => d[k] || ''); const s = document.createElement('small'); s.textContent = 'Es una web de muestra: no se ha enviado nada.'; p.append(s); f.replaceWith(p); p.focus();
    });
  });

  // Tira superior: deja claro que es una muestra y permite pasar a la siguiente. Con ?limpio no sale
  if (self === top && !new URLSearchParams(location.search).has('limpio')) {
    const h = document.createElement('div'), r = h.attachShadow({ mode: 'open' }), yo = location.pathname.split('/').filter(Boolean).slice(1, 3).join('/');
    r.innerHTML = `<style>nav{display:flex;align-items:center;gap:4px 18px;min-height:40px;padding:0 16px;font:500 14px/1.2 system-ui,sans-serif;color:#d5f7fb;background:#071219}span{margin-right:auto}a{color:inherit;padding:11px 0;text-underline-offset:3px}a:focus-visible{outline:2px solid #67e8f9;outline-offset:2px}@media(max-width:620px){nav{gap:4px 13px;font-size:13px;padding:0 12px}.l{display:none}}@media print{nav{display:none}}</style><nav aria-label="Catálogo por sectores"><span>Web de muestra<i class="l" style="font-style:normal">, con un negocio inventado</i></span><a href="/sectores/">Todas</a></nav>`;
    document.body.prepend(h);
    fetch('/sectores/indice.json').then((x) => x.json()).then((L) => { const i = L.findIndex((p) => p.ruta === yo); if (i < 0) return; $('a', r).href = `/sectores/#${L[i].sector}`; [[-1, 'Anterior'], [1, 'Siguiente']].forEach(([k, t]) => { const p = L[(i + k + L.length) % L.length], a = document.createElement('a'); a.href = `/sectores/${p.ruta}/index.html`; a.textContent = t; a.title = `${p.nombre}, ${p.oficio.toLowerCase()}`; $('nav', r).append(a); }); }).catch(() => {});
  }
  return { $, $$, quieto, num, eur, dia, fecha, lim, azar, calc, agenda, abierto };
})();

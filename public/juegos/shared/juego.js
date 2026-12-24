// Lo que comparten los juegos: guardado, marcas para la página de juegos, sonido y movimiento reducido.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const lim = (x, a, b) => Math.min(b, Math.max(a, x));
export const mezcla = (a, b, t) => a + (b - a) * t;
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function lee(clave, def = null) {
  try { return JSON.parse(localStorage.getItem(clave)) ?? def; } catch { return def; }
}
export function guarda(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin almacenamiento se juega igual */ }
}
// Lo que enseña /juegos/ en la ficha de cada juego: «Récord: 14 pisos», «Capítulo 2»…
export function marca(slug, texto) {
  guarda('juegos_marcas', { ...lee('juegos_marcas', {}), [slug]: texto });
}

// Azar repetible, para que los mapas salgan siempre iguales
export function dado(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Sonido: todo sintetizado, sin archivos ----------
let ctx = null;
let callado = lee('juegos_callado', false);
function audio() {
  if (callado) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
// Una nota: frecuencia, duración, forma de onda, volumen, retraso y frecuencia final (para que suba o caiga)
export function nota(f, { d = 0.12, tipo = 'triangle', vol = 0.12, en = 0, a = f } = {}) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + en, o = c.createOscillator(), g = c.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  if (a !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, a), t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + d + 0.02);
}
export const acorde = (fs, op = {}) => fs.forEach((f, i) => nota(f, { ...op, en: (op.en || 0) + i * (op.paso ?? 0.07) }));
// Un soplo de ruido filtrado: golpes, salpicaduras, viento
export function ruido({ d = 0.15, f = 900, vol = 0.15, en = 0, q = 0.8 } = {}) {
  const c = audio();
  if (!c) return;
  const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), m = b.getChannelData(0);
  for (let i = 0; i < n; i++) m[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = c.createBufferSource(), bq = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; bq.type = 'bandpass'; bq.frequency.value = f; bq.Q.value = q; g.gain.value = vol;
  s.connect(bq).connect(g).connect(c.destination);
  s.start(c.currentTime + en);
}
export const haySonido = () => !callado;
export const contexto = audio;
export function botonSonido(b) {
  const pinta = () => { b.textContent = callado ? 'Poner sonido' : 'Quitar sonido'; };
  b.addEventListener('click', () => {
    callado = !callado;
    guarda('juegos_callado', callado);
    if (callado) ctx?.suspend(); else nota(660, { d: 0.1 });
    pinta();
    dispatchEvent(new CustomEvent('juego_sonido', { detail: !callado }));
  });
  pinta();
}

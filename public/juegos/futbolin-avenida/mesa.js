// Física del futbolín, vista desde arriba. x va de portería a portería, z de un lado a otro. Nada de dibujo aquí.
export const L = 6, A = 3.4, GOL = 1.2, BOLA = 0.17, PIE = 0.2, PATA = 0.62; // medio largo, media anchura, media portería, radios y largo de la pata
const barra = (eq, x, n, sep, tope) => ({ eq, x, n, sep, tope, z: 0, vz: 0, a: 0, va: 0, gesto: 0 });
// Tú (equipo 0) atacas hacia la derecha
export const barras = () => [
  barra(0, -5.25, 1, 0, 1.15), barra(0, -3.75, 2, 2.3, 1.75), barra(1, -2.25, 3, 1.85, 1.1), barra(0, -0.75, 4, 1.45, 0.8),
  barra(1, 0.75, 4, 1.45, 0.8), barra(0, 2.25, 3, 1.85, 1.1), barra(1, 3.75, 2, 2.3, 1.75), barra(1, 5.25, 1, 0, 1.15),
];
export const muneco = (b, k) => b.z + (k - (b.n - 1) / 2) * b.sep;
export const sentido = (b) => (b.eq === 0 ? 1 : -1);
export function mesa(azar = Math.random) {
  const m = { b: barras(), x: 0, z: 0, vx: 0, vz: 0, goles: [0, 0], parada: 0, viva: false, golpes: [], quiere: Array(8).fill(0), alza: Array(8).fill(false), azar };
  return m;
}
export function saca(m, hacia = 0) { Object.assign(m, { x: 0, z: -A + BOLA + 0.05, vx: (m.azar() - 0.5) * 1.2 + hacia * 0.9, vz: 3 + m.azar() * 1.5, parada: 0, viva: true }); }
export function chuta(m, i) { const b = m.b[i]; if (b.gesto === 0 || b.gesto === 1) { b.gesto = 2; b.t = 0; } }
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const H = 1 / 480;
function minipaso(m) {
  for (let i = 0; i < 8; i++) {
    const b = m.b[i], s = sentido(b), z = b.z; b.z = lim(b.z + lim(m.quiere[i] - b.z, -(b.vmax || 13) * H, (b.vmax || 13) * H), -b.tope, b.tope); b.vz = (b.z - z) / H;
    // Gesto: 0 quieto, 1 pierna atrás, 2 chute, 3 vuelta
    const a = b.a; if (b.gesto === 0 && m.alza[i]) b.gesto = 1; if (b.gesto === 1 && !m.alza[i]) b.gesto = 0;
    if (b.gesto === 2) { b.t += H; const u = b.t < 0.045 ? 0 : 1; b.a += u ? s * 21 * H : -s * 13 * H; if (b.a * s > 1.05) b.gesto = 3; } else { const meta = b.gesto === 1 ? -s * 1.25 : 0; b.a += lim(meta - b.a, -9 * H, 9 * H); if (b.gesto === 3 && Math.abs(b.a) < 0.02) b.gesto = 0; }
    b.va = (b.a - a) / H;
  }
  if (!m.viva) return null;
  m.x += m.vx * H; m.z += m.vz * H; const roce = Math.exp(-0.32 * H); m.vx *= roce; m.vz *= roce;
  if (Math.abs(m.z) > A - BOLA) { m.z = Math.sign(m.z) * (A - BOLA); if (Math.abs(m.vz) > 1) m.golpes.push(['banda', Math.abs(m.vz)]); m.vz *= -0.78; }
  if (Math.abs(m.x) > L - BOLA) { if (Math.abs(m.z) < GOL - BOLA * 0.6) { if (Math.abs(m.x) > L + BOLA) { const de = m.x > 0 ? 0 : 1; m.goles[de]++; m.viva = false; return ['gol', de]; } } else { m.x = Math.sign(m.x) * (L - BOLA); if (Math.abs(m.vx) > 1) m.golpes.push(['banda', Math.abs(m.vx)]); m.vx *= -0.78; } }
  // El campo cae un poco hacia dentro en las esquinas, como en las mesas buenas: la bola no se queda allí muerta
  if (Math.abs(m.x) > L - 0.6) m.vx -= Math.sign(m.x) * 2.4 * H * (Math.abs(m.z) > GOL ? 1 : 0); if (Math.abs(m.z) > A - 0.6) m.vz -= Math.sign(m.z) * 2 * H;
  for (let i = 0; i < 8; i++) {
    const b = m.b[i]; if (Math.abs(b.x - m.x) > 1.1) continue; const alto = PATA * (1 - Math.cos(b.a)); if (alto > BOLA * 1.5) continue; // el pie pasa por encima
    const px = b.x + Math.sin(b.a) * PATA, vpx = Math.cos(b.a) * PATA * b.va;
    for (let k = 0; k < b.n; k++) {
      const pz = muneco(b, k), dx = m.x - px, dz = m.z - pz, d = Math.hypot(dx, dz), r = BOLA + PIE; if (d >= r || d === 0) continue;
      const nx = dx / d, nz = dz / d, vr = (m.vx - vpx) * nx + (m.vz - b.vz) * nz; m.x = px + nx * r; m.z = pz + nz * r;
      if (vr < 0) { const e = 1 + (Math.abs(b.va) > 6 ? 0.55 : 0.35); m.vx -= e * vr * nx; m.vz -= e * vr * nz; if (vr < -0.8) m.golpes.push(['pie', -vr, i]); }
    }
  }
  const v = Math.hypot(m.vx, m.vz); if (v > 18) { m.vx *= 18 / v; m.vz *= 18 / v; } m.x = lim(m.x, -L - 0.3, L + 0.3); m.z = lim(m.z, -A + BOLA, A - BOLA);
  return null;
}
// Avanza dt segundos. Devuelve ['gol', quién] o ['soplo'] si la bola llevaba un rato muerta donde no llega nadie
export function paso(m, dt) {
  m.resto = (m.resto || 0) + dt; let r = null; while (m.resto >= H) { m.resto -= H; r = minipaso(m) || r; }
  if (m.viva) { const v = Math.hypot(m.vx, m.vz); m.parada = v < 0.35 ? m.parada + dt : 0; if (m.parada > 2.2) { m.parada = 0; m.vx = (m.azar() - 0.5) * 3 - Math.sign(m.x) * 0.8; m.vz = -Math.sign(m.z || 1) * (1 + m.azar() * 1.5); r = r || ['soplo']; } }
  return r;
}
// ---------- Los rivales ----------
export const RIVALES = [
  { id: 'nico', nombre: 'Nico, el sobrino', dice: 'Tiene nueve años y chuta a todo.', vmax: 3.2, tarda: 0.24, fallo: 0.34, acierto: 0.45 },
  { id: 'manolo', nombre: 'Manolo, el del bar', dice: 'Juega con una mano. Con la otra seca vasos.', vmax: 5.5, tarda: 0.14, fallo: 0.19, acierto: 0.72 },
  { id: 'puri', nombre: 'Puri, la del tercero', dice: 'Dejó la competición porque no quedaba nadie.', vmax: 9.5, tarda: 0.07, fallo: 0.07, acierto: 0.95 },
];
// Mueve las barras de un equipo. Memoria propia: ve la bola con retraso y con error
export function piensa(m, eq, r, mem, dt) {
  mem.t = (mem.t || 0) - dt; if (mem.t <= 0) { mem.t = r.tarda * (0.7 + m.azar() * 0.6); mem.x = m.x; mem.z = m.z; mem.vx = m.vx; mem.vz = m.vz; mem.e = (m.azar() - 0.5) * 2 * r.fallo; }
  for (let i = 0; i < 8; i++) {
    const b = m.b[i]; if (b.eq !== eq) continue; b.vmax = r.vmax; const s = sentido(b), viene = (mem.vx * (b.x - mem.x)) > 0.2, ti = viene ? Math.min(0.9, (b.x - mem.x) / mem.vx) : 0; let z = mem.z + mem.vz * ti; if (z > A) z = 2 * A - z; if (z < -A) z = -2 * A - z; z += mem.e;
    if (b.n === 1) z = lim(z, -GOL, GOL); let mejor = 0, d = 1e9; for (let k = 0; k < b.n; k++) { const o = (k - (b.n - 1) / 2) * b.sep, q = lim(z - o, -b.tope, b.tope), f = Math.abs(q + o - z) * 4 + Math.abs(q - b.z); if (f < d) { d = f; mejor = q; } } m.quiere[i] = mejor;
    const dx = (m.x - b.x) * s, cerca = [...Array(b.n).keys()].some((k) => Math.abs(muneco(b, k) - m.z) < PIE + BOLA * 0.8);
    m.alza[i] = (mem.x - b.x) * s < -0.45 && (m.vx * s > 0.5 || Math.abs(mem.x - b.x) > 1.2) && b.n > 1; // deja pasar la suya
    b.espera = (b.espera || 0) - dt; if (dx > -0.12 && dx < 0.62 && cerca && b.espera <= 0) { b.espera = 0.25; if (m.azar() < r.acierto) chuta(m, i); }
  }
}

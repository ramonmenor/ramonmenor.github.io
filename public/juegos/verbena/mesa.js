// Física del pinball. La mesa mide 500 x 900, con y hacia abajo. Aquí no se pinta nada.
export const R = 11, GRAV = 500, FAROLES = [[166, 300, 31], [299, 300, 31], [232, 392, 31]], NORIA = [232, 535, 40], HOYO = [76, 262, 17];
export const LETRAS = [['V', 150, 176], ['E', 232, 158], ['R', 314, 176], ['B', 92, 452], ['E', 373, 452], ['N', 75, 690], ['A', 390, 690]];
export const GLOBOS = [[26, 484], [26, 522], [26, 560]], PATOS = [[439, 484], [439, 522], [439, 560]]; // dianas de los lados
const esp = (l) => l.map(([x, y]) => [465 - x, y]);
const guia = [[53, 640], [53, 718], [146, 788]], honda = [[97, 632], [97, 706], [148, 744]];
// Cuñas de las paredes: la bola que baja pegada al lado vuelve hacia los faroles
export const CUNAS = [[[20, 330], [64, 394], [20, 424]], [[445, 344], [401, 400], [445, 428]], [[20, 616], [29, 640], [20, 668]], [[445, 616], [436, 640], [445, 668]]];
export const ARCO = { x: 250, y: 232, r: 230 };
const tramos = (l, tipo, cierra) => l.slice(0, cierra ? undefined : -1).map((a, i) => ({ a, b: l[(i + 1) % l.length], tipo }));
export const PAREDES = [
  ...tramos([[20, 232], [20, 900]], 'pared'), ...tramos([[480, 232], [480, 900]], 'pared'), ...tramos([[445, 318], [445, 900]], 'pared'),
  ...tramos(Array.from({ length: 49 }, (_, i) => { const g = Math.PI + (i / 48) * Math.PI; return [ARCO.x + Math.cos(g) * ARCO.r, ARCO.y + Math.sin(g) * ARCO.r]; }), 'arco'),
  ...CUNAS.flatMap((q) => tramos(q, 'cuna')), ...tramos(guia, 'guia'), ...tramos(esp(guia), 'guia'), ...tramos(honda, 'honda', true).map((t, i) => ({ ...t, tipo: i === 2 ? 'goma' : 'pared', lado: 0 })), ...tramos(esp(honda), 'honda', true).map((t, i) => ({ ...t, tipo: i === 2 ? 'goma' : 'pared', lado: 1 })),
];
export const HONDAS = [honda, esp(honda)], GUIAS = [guia, esp(guia)], PORTILLO = { a: [445, 318], b: [480, 250] };
export const PALAS = [{ x: 150, y: 794, l: 66, s: 1 }, { x: 315, y: 794, l: 66, s: -1 }], ABAJO = 0.5, ARRIBA = -0.52, GROSOR = 8;
export const mesa = (azar = Math.random) => ({ x: 462, y: 845, vx: 0, vy: 0, viva: false, carril: true, pala: [ABAJO, ABAJO], w: [0, 0], sube: [false, false], noria: 0, vn: 0, letras: LETRAS.map(() => false), globos: [1, 1, 1], patos: [1, 1, 1], hoyo: 0, quieta: 0, eventos: [], azar, falta: false, resto: 0 });
export function pon(m) { Object.assign(m, { x: 462, y: 845, vx: 0, vy: 0, viva: true, carril: true, hoyo: 0, quieta: 0, falta: false, muelle: [true, true] }); }
export function lanza(m, fuerza) { if (m.carril && m.y > 820) { m.vy = -(900 + 400 * fuerza); m.vx = 0; return true; } return false; }
export function empuja(m, dx) { if (!m.hoyo) { m.vx += dx * 90; m.vy -= 70; } }
const DT = 1 / 900, ev = (m, ...e) => m.eventos.push(e);
export const punta = (m, i) => { const p = PALAS[i], a = m.pala[i]; return [p.x + Math.cos(a) * p.l * p.s, p.y + Math.sin(a) * p.l]; };
const cerca = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return [ax + dx * t, ay + dy * t]; };
// Choca la bola con un punto (cx,cy) que se mueve a (ux,uy). Devuelve la fuerza del golpe
function choca(m, cx, cy, rad, rebote, ux = 0, uy = 0) { const dx = m.x - cx, dy = m.y - cy, d = Math.hypot(dx, dy); if (d >= rad || d === 0) return 0; const nx = dx / d, ny = dy / d, v = (m.vx - ux) * nx + (m.vy - uy) * ny; m.x = cx + nx * rad; m.y = cy + ny * rad; if (v >= 0) return 0; m.vx -= (1 + rebote) * v * nx; m.vy -= (1 + rebote) * v * ny; return -v; }
function mini(m) {
  for (let i = 0; i < 2; i++) { const meta = m.sube[i] && !m.falta ? ARRIBA : ABAJO, d = meta - m.pala[i], v = (d < 0 ? 19 : 11) * DT, p = Math.abs(d) < v ? d : Math.sign(d) * v; m.pala[i] += p; m.w[i] = p / DT; }
  m.noria += m.vn * DT; m.vn *= 1 - 0.7 * DT; if (!m.viva) return;
  if (m.hoyo > 0) { m.hoyo -= DT; m.x = HOYO[0]; m.y = HOYO[1]; if (m.hoyo <= 0) { m.hoyo = -0.5; m.vx = 250 + m.azar() * 160; m.vy = -60 + m.azar() * 150; ev(m, 'sale'); } return; } if (m.hoyo < 0) m.hoyo = Math.min(0, m.hoyo + DT);
  m.vy += GRAV * DT; const f = 1 - 0.09 * DT; m.vx *= f; m.vy *= f; const v = Math.hypot(m.vx, m.vy); if (v > 1500) { m.vx *= 1500 / v; m.vy *= 1500 / v; } m.x += m.vx * DT; m.y += m.vy * DT;
  if (m.carril && m.x < 436 && m.y < 330) { m.carril = false; ev(m, 'entra'); }
  for (const t of PAREDES) { if (Math.min(t.a[0], t.b[0]) - R > m.x || Math.max(t.a[0], t.b[0]) + R < m.x || Math.min(t.a[1], t.b[1]) - R > m.y || Math.max(t.a[1], t.b[1]) + R < m.y) continue; const [cx, cy] = cerca(m.x, m.y, t.a, t.b), g = choca(m, cx, cy, R, t.tipo === 'arco' ? 0.12 : t.tipo === 'cuna' ? 0.55 : t.tipo === 'guia' ? 0.25 : 0.42); if (g > 60 && t.tipo === 'goma') { const s = t.lado ? -1 : 1; m.vx = s * (330 + m.azar() * 90); m.vy = -(230 + m.azar() * 110); ev(m, 'goma', t.lado); } else if (g > 160) ev(m, 'pared', g); }
  if (!m.carril) { const [cx, cy] = cerca(m.x, m.y, PORTILLO.a, PORTILLO.b); choca(m, cx, cy, R, 0.3); }
  FAROLES.forEach(([x, y, r], i) => { if (choca(m, x, y, r + R, 0.5)) { const d = Math.hypot(m.x - x, m.y - y); m.vx += (m.x - x) / d * (270 + m.azar() * 70); m.vy += (m.y - y) / d * (270 + m.azar() * 70); ev(m, 'farol', i); } });
  { const [x, y, r] = NORIA, vt = (m.vx * -(m.y - y) + m.vy * (m.x - x)) / r, g = choca(m, x, y, r + R, 0.55); if (g) { m.vn += Math.max(-9, Math.min(9, vt * 0.03 + (m.azar() - 0.5) * 4)); if (g > 40) ev(m, 'noria'); } }
  for (const [n, l] of [['globos', GLOBOS], ['patos', PATOS]]) l.forEach(([x, y], i) => { if (m[n][i] && Math.abs(m.x - x) < R + 9 && Math.abs(m.y - y) < 17) { m[n][i] = 0; m.vx = (n === 'globos' ? 1 : -1) * Math.max(140, Math.abs(m.vx) * 0.7); ev(m, n, i, m[n].every((q) => !q)); } });
  LETRAS.forEach(([, x, y], i) => { if (!m.letras[i] && Math.hypot(m.x - x, m.y - y) < 21) { m.letras[i] = true; ev(m, 'letra', i, m.letras.every(Boolean)); } });
  if (!m.hoyo && !m.carril && Math.hypot(m.x - HOYO[0], m.y - HOYO[1]) < HOYO[2] && v < 1050) { m.hoyo = 1.5; m.vx = m.vy = 0; ev(m, 'tombola'); return; }
  for (let i = 0; i < 2; i++) { const p = PALAS[i]; if (Math.hypot(m.x - p.x, m.y - p.y) > p.l + 30) continue; const [cx, cy] = cerca(m.x, m.y, [p.x, p.y], punta(m, i)), rx = cx - p.x, ry = cy - p.y, w = m.w[i] * p.s; if (choca(m, cx, cy, R + GROSOR, 0.3, -w * ry, w * rx) > 120 && Math.abs(m.w[i]) > 5) ev(m, 'pala', i); }
  if (m.carril && m.y > 845) { m.y = 845; if (m.vy > 0) m.vy = m.vy > 60 ? -m.vy * 0.2 : 0; }
  { const q = m.x < 50 ? 0 : m.x > 415 && m.x < 445 ? 1 : -1; if (q >= 0 && m.y > 790 && m.vy > 0 && m.muelle[q]) { m.muelle[q] = false; m.vy = -900; m.vx = 0; ev(m, 'muelle', q); } }
  if (m.y > 915) { m.viva = false; ev(m, 'cae'); return; }
  m.quieta = !m.carril && Math.hypot(m.vx, m.vy) < 14 ? m.quieta + DT : 0; if (m.quieta > 1.6) { m.quieta = 0; m.vx = (m.azar() - 0.5) * 300; m.vy = -260; ev(m, 'atasco'); }
}
export function paso(m, dt) { m.resto += dt; while (m.resto >= DT) { m.resto -= DT; mini(m); } }
// Un jugador apañado, para probar la mesa y para la portada: levanta la pala cuando la bola le pasa por encima
export function piloto(m, mem, dt) { for (let i = 0; i < 2; i++) { const p = PALAS[i], d = (m.x - p.x) * p.s, alto = p.y + Math.sin(ABAJO) * Math.max(0, d) - m.y; mem[i] = Math.max(0, (mem[i] || 0) - dt); if (!mem[i] && d > 22 && d < 74 && alto < 34 && alto > -12 && m.vy > -60) mem[i] = 0.16 + m.azar() * 0.1; m.sube[i] = mem[i] > 0; } }

// La carrera sin dibujo: la acera tiene tres carriles y los obstáculos vienen por filas.
// bajo: se salta. alto: se esquiva. Las filas enteras: zanja (se salta) y colchon (te agachas).
export const ANCHO = 2.1, SALTO = 0.64, ALTURA = 1.75, AGACHA = 0.62, HUECO = 60, PIERDE = 92;
export const BAJOS = ['caja', 'valla', 'bolardos', 'perro'], ALTOS = ['mesa', 'contenedor', 'senora', 'andamio', 'planta'];
export const velocidad = (dia) => Math.min(19, 11 + dia * 0.9), respiro = (dia) => Math.max(0.8, 1.32 - dia * 0.06);
export function calle(dia, azar = Math.random) {
  const v = velocidad(dia), filas = [], monedas = [], elige = (l) => l[Math.floor(azar() * l.length)]; let d = v * 2.4, carril = 1, antes = '';
  while (d < v * 110) {
    const q = azar(), dif = Math.min(1, 0.25 + dia * 0.12); let f = [null, null, null], tipo = 'fila';
    if (q < 0.1 + dif * 0.08 && antes !== 'zanja') tipo = 'zanja'; else if (q < 0.2 + dif * 0.16 && antes !== 'colchon') tipo = 'colchon';
    else { const n = azar() < 0.25 + dif * 0.55 ? (azar() < dif * 0.45 ? 3 : 2) : 1, sitios = [0, 1, 2].sort(() => azar() - 0.5).slice(0, n); if (n < 3 && azar() < 0.6 && !sitios.includes(carril)) sitios[0] = carril; const altos = azar() < 0.35 + dif * 0.3 ? Math.min(2, n) : Math.min(1, n - (azar() < 0.4 ? 1 : 0)); sitios.forEach((s, i) => { f[s] = i < altos ? elige(ALTOS) : elige(BAJOS); }); }
    filas.push({ d, tipo, f }); antes = tipo;
    // Las monedas marcan un camino que se puede hacer
    const libres = [0, 1, 2].filter((c) => !f[c]), pasables = [0, 1, 2].filter((c) => !ALTOS.includes(f[c])), va = tipo !== 'fila' ? carril : (libres.length ? libres : pasables).sort((a, b) => Math.abs(a - carril) - Math.abs(b - carril))[0], salta = tipo === 'zanja' || BAJOS.includes(f[va]);
    if (azar() < 0.62) for (let i = -2; i <= 2; i++) { const t = i * 0.1; monedas.push({ d: d + t * v, c: va, y: salta ? Math.max(0, 1 - (t / (SALTO / 2)) ** 2) * ALTURA + 0.7 : tipo === 'colchon' ? 0.45 : 0.8 }); }
    carril = va; d += v * respiro(dia) * (0.92 + azar() * 0.4);
  }
  return { dia, v, filas, monedas };
}
export const corredor = (c) => ({ c, d: 0, carril: 1, x: 0, y: 0, t: 0, salto: 0, agachado: 0, hueco: HUECO, golpes: 0, torpe: 0, k: 0, km: 0, monedas: 0, fin: null, eventos: [], cola: null });
export function lado(s, n) { if (s.fin) return; const q = Math.min(2, Math.max(0, s.carril + n)); if (q !== s.carril) { s.carril = q; s.eventos.push(['lado', n]); } }
export function salta(s) { if (s.fin) return; if (s.salto > 0) { if (s.salto < 0.16) s.cola = 'salta'; return; } s.salto = SALTO; s.agachado = 0; s.eventos.push(['salta']); }
export function agacha(s) { if (s.fin) return; if (s.salto > 0) { s.salto = Math.min(s.salto, 0.09); s.cola = 'agacha'; return; } s.agachado = AGACHA; s.eventos.push(['agacha']); }
function choque(s, f) { const pie = s.y, bajo = s.agachado > 0; if (f.tipo === 'zanja') return pie < 0.25; if (f.tipo === 'colchon') return !bajo; for (let c = 0; c < 3; c++) { const o = f.f[c]; if (!o || Math.abs(s.x - (c - 1) * ANCHO) > 1.15) continue; if (ALTOS.includes(o) || pie < 0.55) return true; } return false; }
export function paso(s, dt) {
  if (s.fin) return; s.t += dt; s.torpe = Math.max(0, s.torpe - dt); const v = s.c.v * (s.torpe ? 0.42 : Math.min(1, 0.55 + s.t)); s.d += v * dt; const x = (s.carril - 1) * ANCHO, m = ANCHO / 0.15 * dt; s.x += Math.max(-m, Math.min(m, x - s.x));
  if (s.salto > 0) { s.salto = Math.max(0, s.salto - dt); const u = 1 - s.salto / SALTO; s.y = 4 * u * (1 - u) * ALTURA; if (!s.salto) { s.y = 0; s.eventos.push(['pisa']); if (s.cola) { const q = s.cola; s.cola = null; (q === 'salta' ? salta : agacha)(s); } } } if (s.agachado > 0) s.agachado = Math.max(0, s.agachado - dt);
  while (s.k < s.c.filas.length && s.c.filas[s.k].d <= s.d + 0.35) { const f = s.c.filas[s.k++]; if (s.torpe < 0.25 && choque(s, f)) { s.golpes++; s.torpe = 0.85; s.hueco += 9; s.salto = 0; s.y = 0; s.eventos.push(['golpe', f]); } else s.eventos.push(['pasa', f]); }
  for (const o of s.c.monedas) { if (o.ya || o.d > s.d + 0.6 || o.d < s.d - 0.6) continue; if (Math.abs((o.c - 1) * ANCHO - s.x) < 0.95 && Math.abs(o.y - (s.y + (s.agachado ? 0.5 : 0.8))) < 0.95) { o.ya = true; s.monedas++; s.eventos.push(['moneda', o]); } }
  s.hueco -= dt * (s.torpe ? 0 : 1.42); if (s.hueco <= 0) { s.fin = 'sube'; s.eventos.push(['sube']); } else if (s.hueco >= PIERDE) { s.fin = 'pierde'; s.eventos.push(['pierde']); }
}
// Corredor automático: mira la fila siguiente y hace lo justo. fallo: probabilidad de equivocarse en cada fila
export function piloto(s, mem, fallo = 0, azar = Math.random) { const f = s.c.filas[s.k]; if (!f || s.fin) return; const t = (f.d - s.d) / s.c.v; if (mem.k !== s.k) { mem.k = s.k; mem.hecho = false; mem.mal = azar() < fallo; if (!mem.mal && f.tipo === 'fila') { const bien = [0, 1, 2].filter((c) => !ALTOS.includes(f.f[c])).sort((a, b) => Math.abs(a - s.carril) + (f.f[a] ? 0.5 : 0) - Math.abs(b - s.carril) - (f.f[b] ? 0.5 : 0)); mem.va = bien[0]; } else mem.va = s.carril; } if (mem.mal) return; if (s.carril !== mem.va && t < 0.75) lado(s, Math.sign(mem.va - s.carril)); if (mem.hecho) return; if (t < 0.33 && (f.tipo === 'zanja' || (f.tipo === 'fila' && f.f[mem.va]))) { mem.hecho = true; salta(s); } else if (t < 0.22 && f.tipo === 'colchon') { mem.hecho = true; agacha(s); } }

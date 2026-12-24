// Parchís español para cuatro. Sin dibujo ni azar: el dado se lo dan de fuera.
// Cada ficha guarda su avance: 0 en casa, 1 en la salida, 64 la última casilla común, 65 a 71 el pasillo y 72 la meta.
export const COLORES = ['amarillo', 'azul', 'rojo', 'verde'], META = 72, SEGUROS = new Set([5, 12, 17, 22, 29, 34, 39, 46, 51, 56, 63, 68]);
export const casilla = (c, p) => (p >= 1 && p <= 64 ? ((4 + 17 * c + p - 1) % 68) + 1 : null);
export const nueva = (fichas = 4, empieza = 0) => ({ f: COLORES.map(() => Array(fichas).fill(0)), turno: empieza, seises: 0, ultima: null, gana: null });
export const en = (E, s) => { const l = []; E.f.forEach((fs, c) => fs.forEach((p, i) => { if (p && casilla(c, p) === s) l.push([c, i]); })); return l; };
const pareja = (l) => l.length === 2 && l[0][0] === l[1][0];
export const barrera = (E, s) => pareja(en(E, s));
export const enCasa = (E, c) => E.f[c].some((p) => p === 0);
// Lo que vale el dado: con todas fuera de casa, el seis cuenta siete
export const vale = (E, c, dado) => (dado === 6 && !enCasa(E, c) ? 7 : dado);
function destino(E, c, i, n) {
  const p = E.f[c][i], a = p + n; if (p === 0 || p === META || a > META) return null;
  for (let q = p + 1; q <= a; q++) { if (q <= 64) { const l = en(E, casilla(c, q)); if (pareja(l)) return null; if (q === a && l.length === 2) return null; } else if (q < META && E.f[c].filter((x) => x === q).length === 2) return null; }
  let come = null; if (a <= 64 && !SEGUROS.has(casilla(c, a))) come = en(E, casilla(c, a)).find(([d]) => d !== c) || null; return { i, de: p, a, come };
}
// Todas las jugadas legales con ese dado. premio: contar 20 o 10, sin obligaciones
export function jugadas(E, c, dado, premio = false) {
  if (!premio && dado === 5 && enCasa(E, c)) { const l = en(E, casilla(c, 1)); if (!pareja(l) || l[0][0] !== c) { const i = E.f[c].indexOf(0), otro = l.length === 2 ? [...l].reverse().find(([d]) => d !== c) : null; return [{ i, de: 0, a: 1, come: otro || null, sale: true }]; } }
  const n = premio ? dado : vale(E, c, dado); let js = E.f[c].map((_, i) => destino(E, c, i, n)).filter(Boolean);
  if (!premio && dado === 6) { const abre = js.filter((j) => j.de <= 64 && barrera(E, casilla(c, j.de))); if (abre.length) js = abre; }
  return js.filter((j, k) => js.findIndex((x) => x.de === j.de) === k); // dos fichas en la misma casilla son la misma jugada
}
// Mueve y devuelve lo que toca contar después: 20 si come, 10 si llega
export function mueve(E, c, j) { E.f[c][j.i] = j.a; E.ultima = j.i; if (j.come) E.f[j.come[0]][j.come[1]] = 0; if (E.f[c].every((p) => p === META)) E.gana = c; return j.come ? 20 : j.a === META ? 10 : 0; }
// Tercer seis seguido: la última ficha movida vuelve a casa, salvo que ya esté en el pasillo
export function tresSeises(E, c) { const i = E.ultima; if (i === null || E.f[c][i] === 0 || E.f[c][i] > 64) return null; E.f[c][i] = 0; return i; }
export const pasa = (E) => { E.turno = (E.turno + 1) % 4; E.seises = 0; E.ultima = null; };
// ---------- Los de la mesa ----------
export const MESA = [null, { nombre: 'Encarna', come: 60, seguro: 6, miedo: 2, prisa: 0.1, barrera: 4 }, { nombre: 'Julián', come: 16, seguro: 18, miedo: 9, prisa: 0.1, barrera: 16 }, { nombre: 'Kike', come: 24, seguro: 3, miedo: 1, prisa: 0.6, barrera: 0 }];
export function peligro(E, c, p) { if (!p || p > 64) return 0; const s = casilla(c, p); if (SEGUROS.has(s) || en(E, s).length === 2) return 0; let n = 0; E.f.forEach((fs, d) => { if (d !== c) fs.forEach((q) => { if (q && q <= 64) { const k = (s - casilla(d, q) + 68) % 68; if (k >= 1 && k <= 7 && q + k <= 64) n++; } }); }); return n; }
export function elige(E, c, js, r, azar = Math.random) {
  let mejor = js[0], nota = -1e9; for (const j of js) { const F = { ...E, f: E.f.map((x) => x.slice()) }; mueve(F, c, j); let n = azar() * 3 + j.a * r.prisa; if (j.come) n += r.come + E.f[j.come[0]][j.come[1]] * 0.3; if (j.a === META) n += 34; if (j.sale) n += 30; if (j.de <= 64 && j.a > 64) n += 16; const s = casilla(c, j.a); if (s && SEGUROS.has(s)) n += r.seguro; if (j.de && j.de <= 64 && SEGUROS.has(casilla(c, j.de))) n -= r.seguro * 0.7; n += (peligro(E, c, j.de) - peligro(F, c, j.a)) * r.miedo * (0.6 + j.a / 64); if (s && barrera(F, s)) n += r.barrera; if (n > nota) { nota = n; mejor = j; } } return mejor;
}

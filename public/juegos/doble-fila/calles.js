// Reglas de Doble fila, sin nada de dibujo. Una calle son 36 letras (6 x 6): cada letra es un vehículo, A es tu coche y sale por la derecha de la fila 3.
export const N = 6, SALIDA = 2;
export function lee(mapa) {
  const v = {};
  [...mapa].forEach((l, i) => { if (l === '.') return; const x = i % N, y = Math.floor(i / N); if (!v[l]) v[l] = { id: l, x, y, largo: 1, h: true }; else { v[l].largo++; v[l].h = v[l].y === y; } });
  return Object.values(v).sort((a, b) => (a.id < b.id ? -1 : 1));
}
const ocupa = (vs, pos) => { const t = new Uint8Array(N * N); vs.forEach((v, i) => { for (let k = 0; k < v.largo; k++) t[v.h ? v.y * N + pos[i] + k : (pos[i] + k) * N + v.x] = i + 1; }); return t; };
export const posiciones = (vs) => vs.map((v) => (v.h ? v.x : v.y));
// Hasta dónde puede ir el vehículo i: [mínimo, máximo]
export function margen(vs, pos, i, t = ocupa(vs, pos)) {
  const v = vs[i], casilla = (p) => (v.h ? t[v.y * N + p] : t[p * N + v.x]); let a = pos[i], b = pos[i];
  while (a > 0 && !casilla(a - 1)) a--; while (b + v.largo < N && !casilla(b + v.largo)) b++; return [a, b];
}
export const fuera = (vs, pos) => pos[0] + vs[0].largo === N;
export function* vecinos(vs, pos) { const t = ocupa(vs, pos); for (let i = 0; i < vs.length; i++) { const [a, b] = margen(vs, pos, i, t); for (let p = a; p <= b; p++) if (p !== pos[i]) { const q = pos.slice(); q[i] = p; yield [q, i, p]; } } }
// Camino más corto hasta la salida desde donde estés: lista de [vehículo, posición]
export function resuelve(vs, desde, tope = 200000) {
  const clave = (p) => p.join(''), de = new Map([[clave(desde), null]]); let capa = [desde];
  if (fuera(vs, desde)) return [];
  while (capa.length && de.size < tope) {
    const sig = [];
    for (const p of capa) for (const [q, i, a] of vecinos(vs, p)) {
      const k = clave(q); if (de.has(k)) continue; de.set(k, [clave(p), i, a]);
      if (fuera(vs, q)) { const r = []; let c = k; while (de.get(c)) { const [ant, j, b] = de.get(c); r.unshift([j, b]); c = ant; } return r; }
      sig.push(q);
    }
    capa = sig;
  }
  return null;
}

// Nombre, plano y mínimo de movimientos (comprobado: ninguna se puede sacar en menos)
export const CALLES = [
  ['Calle del Pan', 'JC..MMJCBBBFAA...FLLLEEEKKIIDDGGHH..', 3],
  ['Calle Nueva', 'F.MM..FJJEE.AA.D..KK.DCCIIBBLLGGHHH.', 4],
  ['Calle Vieja', 'LG....LGIHDCAAIHDC..BBB.EJFMK.EJFMK.', 5],
  ['Calle del Pez', 'CCCBB.KKHJDDAAHJ..MMHFFF.EE.IL.GG.IL', 6],
  ['Plaza del Carbón', '.BB.LLGGFCCIAAFJDIMMHJD.EEHJ....HKK.', 7],
  ['Calle Sin Salida', '.LLCCC.IIIKKAA.JDHBB.JDHMEEE..MFFGG.', 8],
  ['Calle Ancha', 'JJ.BBBLLDDDEAA.CHEKK.CH.I.MMH.IGGFF.', 9],
  ['Calle Estrecha', '..BBBHGGELLHAAEMCFJKEMCFJK..D.JKIID.', 10],
  ['Calle de los Gatos', 'J.BBHHJLLLFFAA..MGCCC.MG...IIK.EEDDK', 11],
  ['Cuesta del Reventón', 'LHH.I.LJJJIGAA.BDGECCBD.E..BFFMM.KK.', 12],
  ['Calle del Mercado', 'MEF...MEFIDHAABIDH.CB..L.CBGJLKKKGJL', 13],
  ['Calle de la Siesta', '.LFFEE.L.IDDAA.IM.HCCCMJH.BGGJKKB...', 14],
  ['Pasaje del Reloj', '.CCMMK...LDK.AALD..JJIFF..GIEEBBGHH.', 15],
  ['Calle del Agua', '.HHGGF..DEKFAADEK.L..EJJLCCC.B.MMIIB', 16],
  ['Calle del Codo', 'KKJJJH.BB..H.AA.EFMMCCEFGGILLF..I.DD', 17],
  ['Plaza de la Paciencia', 'DD..I.GL..I.GLAAIK.BBFFK.JEMCC.JEMHH', 18],
  ['Calle de las Prisas', 'MMM.IJGCCCIJG.BAAEDDBL.E..BLHH.KK.FF', 20],
  ['Calle del Laberinto', 'JF.GG.JF..D.JAA.D.CCB.D...BHH.IIEE..', 21],
  ['Avenida de Hacienda', '.EEHH....JCC.AAJB.GGGIB..DLIBF.DLKKF', 22],
  ['Callejón de Nunca Salir', '..HCFFL.HCEMLAACEM.G..JK.GBBJKIIIDD.', 24],
];

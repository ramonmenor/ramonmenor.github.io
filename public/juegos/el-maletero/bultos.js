// Los bultos y sus formas (casillas x,y) y las cuentas de encajarlos. Sin dibujo.
const f = (...filas) => filas.flatMap((l, y) => [...l].map((c, x) => (c === '#' ? [x, y] : null)).filter(Boolean));
export const BULTOS = {
  maleta: { nombre: 'Maleta grande', c: f('##', '##', '##') }, trolley: { nombre: 'Maleta de cabina', c: f('##', '##') }, neceser: { nombre: 'Neceser', c: f('#', '#') },
  sombrilla: { nombre: 'Sombrilla', c: f('#', '#', '#', '#', '#') }, silla: { nombre: 'Silla plegable', c: f('#', '#', '#') }, balon: { nombre: 'Balón', c: f('#') },
  guitarra: { nombre: 'Guitarra', c: f('.#', '.#', '##', '##') }, pato: { nombre: 'Flotador de pato', c: f('#.', '##', '##') }, planta: { nombre: 'Planta de la abuela', c: f('###', '.#.') },
  ventilador: { nombre: 'Ventilador', c: f('.#.', '###', '.#.') }, cojin: { nombre: 'Cojín del cuello', c: f('#.#', '###') }, botas: { nombre: 'Botas de agua', c: f('#.', '##') },
  palo: { nombre: 'Palo de golf', c: f('#.', '#.', '#.', '##') }, manguera: { nombre: 'Rollo de la piscina', c: f('.##', '##.') }, nevera: { nombre: 'Nevera de playa', c: f('###', '###') },
};
// Gira un cuarto de vuelta a la derecha las veces que digas y la deja pegada al 0,0
export function gira(c, n = 1) { let q = c; for (let i = 0; i < ((n % 4) + 4) % 4; i++) { const h = Math.max(...q.map((p) => p[1])); q = q.map(([x, y]) => [h - y, x]); } return q; }
export const medida = (c) => [Math.max(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) + 1];
export const giros = (c) => { const v = new Map(); for (let n = 0; n < 4; n++) { const g = gira(c, n), k = g.map(String).sort().join('|'); if (!v.has(k)) v.set(k, n); } return [...v.values()]; };
export const suelo = (plano) => plano.flatMap((l, y) => [...l].map((c, x) => (c === '.' ? [x, y] : null)).filter(Boolean));
// ¿Cabe la forma en x,y? ocupado: conjunto de "x,y"
export const cabe = (c, x, y, libres, ocupado) => c.every(([a, b]) => { const k = `${a + x},${b + y}`; return libres.has(k) && !ocupado.has(k); });
// Busca soluciones rellenando siempre la primera casilla vacía. Devuelve cuántas hay (hasta el tope) y la primera
export function encaja(plano, ids, tope = 1, pasos = 3e6) {
  const casillas = suelo(plano), libres = new Set(casillas.map(String)), cuenta = {}, puesto = new Set(), pila = []; let n = 0, primera = null; ids.forEach((i) => { cuenta[i] = (cuenta[i] || 0) + 1; }); const formas = Object.fromEntries(Object.keys(cuenta).map((i) => [i, giros(BULTOS[i].c).map((g) => [g, gira(BULTOS[i].c, g)])]));
  (function va() {
    if (n >= tope || pasos-- < 0) return; const h = casillas.find((p) => !puesto.has(String(p))); if (!h) { n++; primera = primera || pila.slice(); return; }
    for (const i in cuenta) { if (!cuenta[i]) continue; for (const [g, c] of formas[i]) { const a = c.reduce((m, p) => (p[1] < m[1] || (p[1] === m[1] && p[0] < m[0]) ? p : m)), x = h[0] - a[0], y = h[1] - a[1]; if (!cabe(c, x, y, libres, puesto)) continue; c.forEach((p) => puesto.add(`${p[0] + x},${p[1] + y}`)); cuenta[i]--; pila.push([i, g, x, y]); va(); pila.pop(); cuenta[i]++; c.forEach((p) => puesto.delete(`${p[0] + x},${p[1] + y}`)); if (n >= tope) return; } }
  })();
  return { n, primera, agotado: pasos < 0 };
}
// Los doce viajes. Las # son los pasos de rueda y lo que no es maletero
export const VIAJES = [
  { titulo: 'Una noche en casa de tu hermana', plano: ['....', '....', '....'], ids: 'botas neceser planta silla', dice: 'Es una noche.', fin: 'Tu hermana ha preguntado si te mudas.' },
  { titulo: 'Día de playa', plano: ['.....', '.....', '.....'], ids: 'neceser planta botas balon sombrilla', dice: 'La planta viene porque necesita sol.', fin: 'Volveréis a las dos horas porque hace viento.' },
  { titulo: 'Puente de mayo', plano: ['.....', '.....', '.....', '.....'], ids: 'botas ventilador neceser balon trolley pato', dice: 'Dan lluvia. Pero también calor.', fin: 'El pato mira por la luna trasera. Los de atrás saludan.' },
  { titulo: 'El festival', plano: ['......', '......', '......', '#....#'], ids: 'botas neceser trolley manguera guitarra silla', dice: 'Nadie sabe tocar la guitarra.', fin: 'Alguien ha dicho «Wonderwall» antes de arrancar.' },
  { titulo: 'El piso de la playa', plano: ['.....', '.....', '.....', '.....', '.....'], ids: 'neceser ventilador botas planta nevera manguera balon', dice: 'Lleva todo lo que allí también venden.', fin: 'La nevera va vacía. Se llena allí. Todos los años igual.' },
  { titulo: 'Camping con los cuñados', plano: ['......', '......', '......', '#....#'], ids: 'balon trolley silla pato manguera cojin', dice: 'Ellos llevan la tienda. Han dicho.', fin: 'La tienda se la ha dejado tu cuñado en el garaje.' },
  { titulo: 'Quince días en el pueblo', plano: ['......', '#....#', '#....#', '......', '......'], ids: 'balon cojin botas ventilador manguera trolley planta', dice: 'Solo hay una manera de meterlo todo.', fin: 'Era la única manera y has dado con ella. A la vuelta, con los tomates, no cabrá.' },
  { titulo: 'Vuelta de estudiar fuera', plano: ['......', '......', '......', '......', '......'], ids: 'planta guitarra neceser ventilador manguera trolley palo', dice: 'Cuatro años de carrera y un palo de golf.', fin: 'Falta el título. Lo mandan por correo, dicen.' },
  { titulo: 'Agosto entero', plano: ['.......', '.......', '#.....#', '.......', '.......'], ids: 'palo maleta cojin ventilador manguera balon planta silla', dice: 'Una maleta para cuatro. Las demás cosas son necesarias.', fin: 'Ha cerrado con la rodilla, pero ha cerrado.' },
  { titulo: 'Recoger a la abuela', plano: ['.......', '.......', '.......', '.......', '#.....#'], ids: 'manguera sombrilla planta guitarra trolley neceser ventilador botas', dice: 'Dice que ella no lleva casi nada.', fin: 'La abuela va delante con otra planta en el regazo.' },
  { titulo: 'Una mudanza pequeña', plano: ['.......', '#.....#', '#.....#', '.......', '.......', '.......'], ids: 'botas trolley planta neceser trolley guitarra ventilador pato cojin', dice: 'En un viaje, dijiste.', fin: 'En un viaje. Lo dijiste y lo has hecho. Que quede escrito.' },
  { titulo: 'Las vacaciones de verdad', plano: ['........', '........', '#......#', '#......#', '........', '........'], ids: 'silla planta guitarra palo sombrilla manguera ventilador botas cojin trolley', dice: 'Diez bultos, un maletero y tres horas de atasco.', fin: 'Todo dentro. Las llaves del coche, también.' },
].map((v) => ({ ...v, ids: v.ids.split(' ') }));

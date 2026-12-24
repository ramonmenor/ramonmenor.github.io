// Reglas de la brisca y la cabeza de Fermina. Sin nada de pantalla, para poder probarlo aparte.
export const VALOR = { 1: 11, 3: 10, 12: 4, 11: 3, 10: 2 };
const ORDEN = [2, 4, 5, 6, 7, 10, 11, 12, 3, 1];
export const vale = (c) => VALOR[c.n] || 0;
const rango = (c) => ORDEN.indexOf(c.n);
// ¿Gana la segunda carta a la primera?
export const gana2 = (a, b, triunfo) => (b.palo === a.palo ? rango(b) > rango(a) : b.palo === triunfo);
export const cambiable = (mano, muestra) => muestra && vale(muestra) > 0 && mano.some((c) => c.palo === muestra.palo && c.n === 7);

// Con el mazo agotado se sabe qué lleva el otro: se mira la mano entera hasta el final
export function apura(mia, suya, mesa, triunfo) {
  let mejor = -Infinity, carta = null;
  for (const c of mia) {
    const r = mia.filter((x) => x !== c); let v;
    if (mesa) {
      const p = vale(mesa) + vale(c), gano = gana2(mesa, c, triunfo);
      v = gano ? p + (r.length ? apura(r, suya, null, triunfo).v : 0) : -p - (suya.length ? apura(suya, r, null, triunfo).v : 0);
    } else {
      // Yo salgo: el otro contesta lo que más le convenga
      v = -apura(suya, r, c, triunfo).v;
    }
    if (v > mejor) { mejor = v; carta = c; }
  }
  return { v: mejor, carta };
}
const min = (l, f) => l.reduce((a, b) => (f(b) < f(a) ? b : a));
// Lo que cuesta desprenderse de una carta: los puntos que lleva y el poder que se pierde
const coste = (c, triunfo) => vale(c) * 2 + rango(c) * 0.15 + (c.palo === triunfo ? 7 + rango(c) * 0.8 : 0);

export function piensa({ mano, mesa, triunfo, vistas, quedan, seria }) {
  const barata = min(mano, (c) => coste(c, triunfo));
  if (!seria && Math.random() < 0.3) return mano[Math.floor(Math.random() * mano.length)];
  if (seria && quedan === 0) {
    const otras = []; for (const palo of ['oros', 'copas', 'espadas', 'bastos']) for (const n of ORDEN) if (!vistas.some((v) => v.palo === palo && v.n === n) && !mano.some((v) => v.palo === palo && v.n === n)) otras.push({ palo, n });
    if (otras.length <= 3) return apura(mano, otras, mesa, triunfo).carta;
  }
  if (mesa) {
    const buenas = mano.filter((c) => gana2(mesa, c, triunfo)), delPalo = buenas.filter((c) => c.palo !== triunfo), p = vale(mesa);
    // Si gana sin gastar triunfo, mete la que más puntos lleva
    if (delPalo.length) { const c = delPalo.reduce((a, b) => (vale(b) > vale(a) ? b : a)); if (p + vale(c) > 0 || coste(c, triunfo) <= coste(barata, triunfo) + 2) return c; }
    if (buenas.length) { const t = min(buenas, (c) => coste(c, triunfo)); if (p >= 10 || (p >= 3 && vale(t) === 0) || (p > 0 && rango(t) < 3) || vale(barata) > p + 4) return t; }
    return barata;
  }
  // Al salir, la más barata; una brisca solo si ya no quedan triunfos que la maten
  if (seria) {
    const triunfosFuera = 10 - vistas.filter((c) => c.palo === triunfo).length - mano.filter((c) => c.palo === triunfo).length;
    const segura = mano.find((c) => c.n === 1 && c.palo !== triunfo && triunfosFuera === 0); if (segura) return segura;
  }
  return barata;
}

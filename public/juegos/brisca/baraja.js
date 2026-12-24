// Baraja española dibujada en SVG, con su pinta: el marco se corta una vez en copas, dos en espadas y tres en bastos.
export const PALOS = ['oros', 'copas', 'espadas', 'bastos'];
export const NUMEROS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
const NOMBRE = { 1: 'As', 2: 'Dos', 3: 'Tres', 4: 'Cuatro', 5: 'Cinco', 6: 'Seis', 7: 'Siete', 10: 'Sota', 11: 'Caballo', 12: 'Rey' };
export const nombre = (c) => `${NOMBRE[c.n]} de ${c.palo}`;
const COL = {
  oros: ['#b3261e', '#e3b02c', '#24508a'], copas: ['#24508a', '#c8322b', '#e3b02c'],
  espadas: ['#2f7a52', '#3f7fc0', '#c8322b'], bastos: ['#c8322b', '#3f8a3a', '#e3b02c'],
};
export const SIMBOLOS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="s-oros" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#e9b62c" stroke="#7d4d0c" stroke-width="1.6"/><circle cx="20" cy="20" r="13.4" fill="#f6d266" stroke="#b3261e" stroke-width="1.7"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="20" cy="12.4" rx="2.5" ry="4.8" fill="#b3261e" transform="rotate(${a} 20 20)"/>`).join('')}<circle cx="20" cy="20" r="3.4" fill="#24508a"/></symbol>
<symbol id="s-copas" viewBox="0 0 40 40"><path d="M7 6h26c0 12-5.500 18.500-10.500 20.200V32H29v5H11v-5h6.500v-5.800C12.500 24.500 7 18 7 6z" fill="#e9b62c" stroke="#7d4d0c" stroke-width="1.500" stroke-linejoin="round"/><path d="M8.500 13h23c-.4 2.200-1.100 4-2 5.600H10.500c-.9-1.600-1.600-3.400-2-5.600z" fill="#c8322b"/><ellipse cx="20" cy="6" rx="13" ry="3.200" fill="#9c2019" stroke="#7d4d0c" stroke-width="1.400"/><circle cx="20" cy="29.500" r="2.300" fill="#24508a"/></symbol>
<symbol id="s-espadas" viewBox="0 0 40 40"><path d="M20 .8l4.600 6V27h-9.200V6.800z" fill="#a9cbe6" stroke="#1d4576" stroke-width="1.400" stroke-linejoin="round"/><path d="M20 4v22" stroke="#1d4576" stroke-width="1.300"/><path d="M9.500 26.200h21c2.300 0 2.300 4.600 0 4.600h-21c-2.300 0-2.300-4.600 0-4.600z" fill="#e9b62c" stroke="#7d4d0c" stroke-width="1.200"/><path d="M17.400 30.800h5.200v5h-5.200z" fill="#c8322b" stroke="#7d1a14"/><circle cx="20" cy="37" r="2.400" fill="#e9b62c" stroke="#7d4d0c"/></symbol>
<symbol id="s-bastos" viewBox="0 0 40 40"><path d="M27 9c5-1 8 1 9.500 5-4 1.500-7.500.5-9.500-2zM13.500 24c-4-1.500-7.500 0-9 3.500 3.500 1.800 7 1.200 9.200-1.200z" fill="#5a9c3c" stroke="#255a1f" stroke-width="1.200" stroke-linejoin="round"/><path d="M14 14.500l-5-2.500 1.800-4 5.400 2.300zM25.500 24l5.200-1.800 1.300 4-5.500 2z" fill="#9a6430" stroke="#4a2a10" stroke-width="1.300" stroke-linejoin="round"/><path d="M16.500 38.500c.3-10-3.600-15.500-3.200-24.500C13.600 6 16 1.500 20.400 1.500S28 5.500 28 13c0 9-3.800 15-4 25.500z" fill="#a8713a" stroke="#4a2a10" stroke-width="1.500" stroke-linejoin="round"/><path d="M17.500 9c-.8 7 1 12 1.500 19M22.500 6c1.200 7-.8 13-1.200 21" fill="none" stroke="#7a4a20" stroke-width="1.200" stroke-linecap="round"/><ellipse cx="9.700" cy="9.900" rx="1.600" ry="2.200" fill="#f0d9ac" stroke="#4a2a10" transform="rotate(-25 9.700 9.900)"/><ellipse cx="31.500" cy="24.200" rx="1.600" ry="2.200" fill="#f0d9ac" stroke="#4a2a10" transform="rotate(-18 31.500 24.200)"/><path d="M16.400 32.500h7.700l-.1 3.600h-7.500z" fill="#c8322b"/></symbol>
<pattern id="reves" width="14" height="14" patternUnits="userSpaceOnUse"><path fill="#fff" d="M0 0h14v14H0z"/><path d="M7 0l7 7-7 7-7-7z" fill="#24508a"/><circle cx="7" cy="7" r="2.200" fill="#fff"/><circle r="2.200" fill="#c8322b"/><circle cx="14" r="2.200" fill="#c8322b"/><circle cy="14" r="2.200" fill="#c8322b"/><circle cx="14" cy="14" r="2.200" fill="#c8322b"/></pattern>
</defs></svg>`;
const uso = (p, x, y, t, giro = 0) => `<use href="#s-${p}" x="${x - t / 2}" y="${y - t / 2}" width="${t}" height="${t}"${giro ? ` transform="rotate(${giro} ${x} ${y})"` : ''}/>`;
const SITIOS = {
  1: [[50, 77, 62]], 2: [[50, 46, 38], [50, 108, 38]], 3: [[50, 37, 33], [50, 77, 33], [50, 117, 33]],
  4: [[32, 45, 31], [68, 45, 31], [32, 109, 31], [68, 109, 31]], 5: [[31, 42, 30], [69, 42, 30], [50, 77, 30], [31, 112, 30], [69, 112, 30]],
  6: [[32, 39, 29], [68, 39, 29], [32, 77, 29], [68, 77, 29], [32, 115, 29], [68, 115, 29]],
  7: [[31, 37, 27], [69, 37, 27], [50, 57, 27], [31, 77, 27], [69, 77, 27], [31, 117, 27], [69, 117, 27]],
};
const PIEL = '#eebf98', T = '#2a1c14';
const cara = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${PIEL}" stroke="${T}"/><circle cx="${x - r * 0.36}" cy="${y - 0.5}" r="1.100" fill="${T}"/><circle cx="${x + r * 0.36}" cy="${y - 0.5}" r="1.100" fill="${T}"/><path d="M${x} ${y}v${r * 0.32}M${x - 2.4} ${y + r * 0.58}q2.400 1.600 4.800 0" fill="none" stroke="${T}"/>`;
function rey(p, [a, b, c]) {
  return `<g stroke="${T}" stroke-linejoin="round"><path d="M22 140L24 86Q28 64 45 63 62 64 66 86L68 140z" fill="${c}"/><path d="M31 140L34 74h22l3 66z" fill="${a}"/><path d="M41 74h8l2 66H39z" fill="${b}"/><path d="M34 100h22v6H34z" fill="#f4ead6"/>
  <path d="M27 72q18-13 36 0-3 9-18 9t-18-9z" fill="#fffaf0"/><path d="M58 78q12 4 15 14" fill="none" stroke-width="9.500" stroke-linecap="round"/><path d="M58 78q12 4 15 14" fill="none" stroke="${c}" stroke-width="7.500" stroke-linecap="round"/></g>
  <g fill="${T}"><circle cx="34" cy="75" r=".9"/><circle cx="41" cy="78" r=".9"/><circle cx="49" cy="78" r=".9"/><circle cx="56" cy="75" r=".9"/></g>${cara(45, 50, 11)}
  <path d="M34 50q0 19 11 21 11-2 11-21-3 6-6 6.500-5-2.500-10 0-3-.5-6-6.500z" fill="${p === 'oros' || p === 'espadas' ? '#8a5328' : '#cfc7bb'}" stroke="${T}"/><path d="M42 58.500q3 2 6 0" fill="none" stroke="${T}"/>
  <path d="M33 42l-3-17 8 7 7-11 7 11 8-7-3 17q-12-4-24 0z" fill="#e9b62c" stroke="${T}" stroke-linejoin="round"/><circle cx="45" cy="34" r="2.200" fill="${a}"/><circle cx="37.500" cy="36.500" r="1.400" fill="${c}"/><circle cx="52.500" cy="36.500" r="1.400" fill="${c}"/>${uso(p, 74, p === 'oros' || p === 'copas' ? 72 : 68, p === 'oros' || p === 'copas' ? 32 : 46)}<circle cx="74" cy="93" r="4.500" fill="${PIEL}" stroke="${T}"/>`;
}
function sota(p, [a, b, c]) {
  return `<g stroke="${T}" stroke-linejoin="round"><path d="M34 72L20 118q9 5 18 1z" fill="${c}"/><path d="M36 108h9l-1 28h-8z" fill="${b}"/><path d="M47 108h9l1 28h-8z" fill="${c}"/><path d="M29 140q0-5 8-5h7v5zM48 140v-5h7q8 0 8 5z" fill="${T}"/>
  <path d="M29 114L35 72q11-8 22 0l6 42q-17 6-34 0z" fill="${a}"/><path d="M42 69h8l3 47H39z" fill="${b}"/><path d="M33 94q13 4 26 0l.6 5q-13 4-27.200 0z" fill="#e9b62c"/><path d="M55 76q11 3 17 13" fill="none" stroke-width="9.500" stroke-linecap="round"/><path d="M55 76q11 3 17 13" fill="none" stroke="${a}" stroke-width="7.500" stroke-linecap="round"/>
  <path d="M34 50q-1 12 4 16h16q5-4 4-16z" fill="#6b3d1c"/></g>${cara(46, 52, 9.6)}<path d="M36.500 48q9-6 19 0" fill="none" stroke="#6b3d1c" stroke-width="3.500"/><path d="M37 69q9 6 18 0l-2-4q-7 3-14 0z" fill="#fffaf0" stroke="${T}"/>
  <path d="M31 45q3-15 17-15 13 1 14 13-15-6-31 2z" fill="${b}" stroke="${T}" stroke-linejoin="round"/><path d="M55 32q8-13 19-10-3 10-17 15z" fill="#fffaf0" stroke="${T}"/>${uso(p, 73, p === 'oros' || p === 'copas' ? 69 : 65, p === 'oros' || p === 'copas' ? 31 : 45)}<circle cx="73" cy="90" r="4.400" fill="${PIEL}" stroke="${T}"/>`;
}
function caballo(p, [a, b, c]) {
  const pelo = p === 'copas' || p === 'bastos' ? '#f1ebdd' : '#9a6a42', crin = p === 'copas' || p === 'bastos' ? '#a89c86' : '#4a2c16';
  return `<path d="M20 96Q7 100 11 124q7-5 8-18z" fill="${crin}" stroke="${T}"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${T}" stroke-width="8.500"><path d="M27 106l-3 28M37 110l1 24M60 110l0 24M68 104l12 12-6 12"/></g><g stroke="${pelo}" stroke-width="6.500"><path d="M27 106l-3 28M37 110l1 24M60 110l0 24M68 104l12 12-6 12"/></g></g>
  <path d="M20 135h8v5h-9zM34 135h8v5h-9zM56 135h8v5h-9zM70 126l7 4-3 5-7-3z" fill="${T}"/>
  <path d="M18 100q0-13 15-14h24q8-2 11-14l4-8 6-4 1 6 13 14q2 6-4 7l-9-2q-2 16-9 24-9 8-28 6-24 1-24-15z" fill="${pelo}" stroke="${T}" stroke-linejoin="round"/><path d="M78 61l-6 4q-4 3-6 12-3 9-9 12 9 2 13-6 5-8 8-22z" fill="${crin}"/><circle cx="80" cy="72" r="1.300" fill="${T}"/><path d="M84 81l-7-8M69 86q8-1 9-11" stroke="${b}" stroke-width="2" fill="none"/>
  <path d="M29 87h31l3 15q-18 5-36 0z" fill="${c}" stroke="${T}"/><path d="M27.500 98q18 5 35 0l.6 4q-18 5-36 0z" fill="#e9b62c"/><g stroke="${T}" stroke-linejoin="round"><path d="M40 86h12l3 24h-9z" fill="${b}"/><path d="M44 109h13v5H45z" fill="${T}"/><path d="M31 89l4-28q9-6 18 0l3 28q-12 4-25 0z" fill="${a}"/><path d="M40 59h8l1 31h-10z" fill="${b}"/></g>
  <path d="M51 64q8 0 13-8" fill="none" stroke="${T}" stroke-width="8.500" stroke-linecap="round"/><path d="M51 64q8 0 13-8" fill="none" stroke="${a}" stroke-width="6.500" stroke-linecap="round"/><path d="M34 39q-1 11 3 15h14q4-4 3-15z" fill="#6b3d1c" stroke="${T}"/>${cara(44, 43, 8.6)}<path d="M31 36q2-12 13-12 12 0 14 11-13-4-27 1z" fill="${c}" stroke="${T}" stroke-linejoin="round"/>${uso(p, 66, 38, p === 'oros' || p === 'copas' ? 27 : 36)}<circle cx="65" cy="54" r="4" fill="${PIEL}" stroke="${T}"/>`;
}
export function dibuja(c) {
  const cortes = PALOS.indexOf(c.palo), trozos = [];
  // Marco con la pinta
  const x0 = 9, x1 = 91, hueco = 7, largo = x1 - x0, borde = (y) => {
    let x = x0; const centro = Array.from({ length: cortes }, (_, i) => x0 + largo * (i + 1) / (cortes + 1));
    let d = ''; for (const m of centro) { d += `M${x} ${y}H${m - hueco / 2}`; x = m + hueco / 2; } return `${d}M${x} ${y}H${x1}`;
  };
  trozos.push(`<path d="${borde(12)}${borde(142)}M${x0} 12V142M${x1} 12V142" fill="none" stroke="#24508a" stroke-width="1.300"/>`);
  if (c.n <= 7) trozos.push(...SITIOS[c.n].map(([x, y, t]) => uso(c.palo, x, y, c.palo === 'espadas' || c.palo === 'bastos' ? t * 1.18 : t)));
  else trozos.push({ 10: sota, 11: caballo, 12: rey }[c.n](c.palo, COL[c.palo]));
  const num = `<text x="4.500" y="13.500" font-size="13.500" font-weight="700" font-family="Asap Condensed, Arial Narrow, sans-serif" fill="${T}" paint-order="stroke" stroke="#fffdf6" stroke-width="4">${c.n}</text>`;
  return `<svg viewBox="0 0 100 154" aria-hidden="true">${trozos.join('')}${num}<g transform="rotate(180 50 77)">${num}</g></svg>`;
}
export const REVES = '<svg viewBox="0 0 100 154" aria-hidden="true"><rect x="6" y="6" width="88" height="142" rx="4" fill="url(#reves)" stroke="#24508a" stroke-width="2"/></svg>';

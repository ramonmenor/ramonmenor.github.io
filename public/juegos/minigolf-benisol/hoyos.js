// Los nueve hoyos y la física de la bola. Sin nada de dibujo, para poder probarlos aparte.
// Mapa: . suelo · o salida · x hoyo · s arena · q e z c esquinas en diagonal (arriba izquierda, arriba derecha, abajo izquierda, abajo derecha)
export const T = 2, R = 0.27, HOYO = 0.5, FUERZA = 17;
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export const HOYOS = [
  { nombre: 'Primera línea de playa', par: 2, color: '#f2542d', mapa: [
    'q...e', '..x..', '.....', ' ... ', ' ... ', ' ... ', ' ... ', ' .o. ', ' ... '] },
  { nombre: 'La esquina del chiringuito', par: 3, color: '#f4b63f', mapa: [
    '......e', '.x.....', '.......', '    ...', '    ...', '    ...', '    ...', '    .o.', '    ...'] },
  { nombre: 'Flotadores', par: 3, color: '#e8432e', mapa: [
    'q...e', '..x..', '.....', '.....', '.....', '.....', '.....', '.....', '..o..', 'z...c'],
    flotadores: [[1.3, 3], [3.7, 3], [2.5, 4.4], [1.1, 5.8], [3.9, 5.8]] },
  { nombre: 'La duna', par: 3, pista: 'Hay que pasar la cuesta. La arena de los lados frena', color: '#3f7fc4', mapa: [
    ' ... ', ' .x. ', ' ... ', 's...s', 's...s', 's...s', ' ... ', ' ... ', ' .o. ', ' ... '],
    alto: (x, z) => 1.25 * Math.exp(-(((z - 4.5) / 1.05) ** 2)) },
  { nombre: 'El molino', par: 3, pista: 'Espera a que se aparte el aspa', color: '#2c6fb0', mapa: [
    'q...e', '..x..', '.....', 'z...c', '  .  ', 'q...e', '.....', '.....', '..o..', 'z...c'],
    molino: [2.5, 4.5] },
  { nombre: 'La paella', par: 3, pista: 'Bola en el arroz, un golpe de castigo', color: '#f29b1f', mapa: [
    '  ...  ', '  .x.  ', 'q.....e', '.......', '.......', '.......', '.......', 'z.....c', '  ...  ', '  .o.  ', '  ...  '],
    paella: [3.5, 5, 1.8] },
  { nombre: 'El tobogán', par: 3, pista: 'Sube la cuesta y métela por el tubo', color: '#1f9ec4', mapa: [
    '.....  ', '.x...  ', '.....  ', '       ', '    ...', '    ...', 'q......', '......c', '...    ', '.o.    ', '...    '],
    alto: (x, z) => (z > 3 ? 1.7 * suave(6.9, 5.6, z) * suave(3.2, 4.4, x) : 0),
    tubo: { de: [5.5, 4.7], a: [4.3, 1.5], dir: [-1, 0], v: 4.2 } },
  { nombre: 'Salen las barcas', par: 3, color: '#e0457b', mapa: [
    'q...e', '..x..', '.....', '.....', '.....', '.....', '.....', '.....', '.....', '..o..', 'z...c'],
    barcas: [[3, 1.15, 0], [5, 1.5, 2], [7, 1.0, 4]] },
  { nombre: 'El peñón', par: 4, pista: 'El hoyo está en lo alto', color: '#7a5bb5', mapa: [
    'q.....e', '.......', '...x...', '.......', 'z.....c', '  ...  ', '  ...  ', '  ...  ', '  .o.  ', '  ...  '],
    alto: (x, z) => 1.35 * (1 - suave(0.7, 2.2, Math.hypot(x - 3.5, z - 2.5))) },
];
for (const h of HOYOS) {
  h.M = h.mapa.length; h.N = h.mapa[0].length;
  h.mapa.forEach((f, j) => { const o = f.indexOf('o'), x = f.indexOf('x'); if (o >= 0) h.salida = [(o + 0.5) * T, (j + 0.5) * T]; if (x >= 0) h.copa = [(x + 0.5) * T, (j + 0.5) * T]; });
  // Alturas en unidades del mundo
  const f = h.alto; h.y = f ? (x, z) => f(x / T, z / T) : () => 0;
}
export const casilla = (h, x, z) => h.mapa[Math.floor(z / T)]?.[Math.floor(x / T)] ?? ' ';
const DIAG = { q: [1, 1, 0, 1], e: [-1, 1, 1, 1], z: [1, -1, 0, 0], c: [-1, -1, 1, 0] };

// Obstáculos que se mueven, según la hora
export const giroMolino = (t) => t * 0.95;
export function cajas(h, t) {
  const r = [];
  if (h.molino) {
    const cuarto = Math.PI / 2, a = ((giroMolino(t) % cuarto) + cuarto) % cuarto, d = Math.min(a, cuarto - a);
    if (d < 0.3) r.push({ x: h.molino[0] * T, z: (h.molino[1] + 0.62) * T, w: 1.1, d: 0.16, vx: 0 });
  }
  for (const [z, v, fase] of h.barcas || []) r.push({ x: h.N * T / 2 + Math.sin(t * v + fase) * (h.N * T / 2 - 1.5), z: (z + 0.5) * T, w: 1.35, d: 0.42, vx: Math.cos(t * v + fase) * v * (h.N * T / 2 - 1.5) });
  return r;
}

// Un paso de la bola b = {x, z, vx, vz}. Devuelve lo que ha pasado: 'copa', 'agua', 'tubo', 'parada', 'golpe' o null
export function paso(h, b, t, dt) {
  let suceso = null;
  const e = 0.05, gx = (h.y(b.x + e, b.z) - h.y(b.x - e, b.z)) / (2 * e), gz = (h.y(b.x, b.z + e) - h.y(b.x, b.z - e)) / (2 * e);
  const arena = casilla(h, b.x, b.z) === 's', roce = arena ? 13 : 2.1, cuesta = Math.hypot(gx, gz) * 9.8;
  b.vx -= gx * 9.8 * dt; b.vz -= gz * 9.8 * dt;
  const v = Math.hypot(b.vx, b.vz), nv = Math.max(0, v - (roce + v * 0.32) * dt);
  if (v > 0) { b.vx *= nv / v; b.vz *= nv / v; }
  b.x += b.vx * dt; b.z += b.vz * dt;

  const rebota = (nx, nz, hondo, rest, vx = 0) => {
    b.x += nx * hondo; b.z += nz * hondo;
    const vn = (b.vx - vx) * nx + b.vz * nz;
    if (vn < 0) { b.vx -= (1 + rest) * vn * nx; b.vz -= (1 + rest) * vn * nz; if (vn < -0.7) { suceso = 'golpe'; b.fuerza = -vn; } }
  };
  const contra = (cx, cz, w, d, rest, vx) => {
    const px = Math.min(cx + w, Math.max(cx - w, b.x)), pz = Math.min(cz + d, Math.max(cz - d, b.z)), dx = b.x - px, dz = b.z - pz, q = Math.hypot(dx, dz);
    if (q >= R) return;
    if (q > 1e-6) rebota(dx / q, dz / q, R - q, rest, vx);
    else { const a = w - Math.abs(b.x - cx), c = d - Math.abs(b.z - cz); if (a < c) rebota(Math.sign(b.x - cx) || 1, 0, a + R, rest, vx); else rebota(0, Math.sign(b.z - cz) || 1, c + R, rest, vx); }
  };
  // Primero las paredes de los lados y después las de las esquinas, para que no tropiece en las juntas
  const ci = Math.floor(b.x / T), cj = Math.floor(b.z / T);
  for (const [i, j] of [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) {
    if ((h.mapa[cj + j]?.[ci + i] ?? ' ') === ' ') contra((ci + i + 0.5) * T, (cj + j + 0.5) * T, T / 2, T / 2, 0.74);
  }
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const k = DIAG[h.mapa[cj + j]?.[ci + i]];
    if (!k) continue;
    const [nx, nz, ex, ez] = k, x0 = (ci + i + ex) * T, z0 = (cj + j + ez) * T, s = Math.SQRT1_2;
    if (b.x < (ci + i) * T - R || b.x > (ci + i + 1) * T + R || b.z < (cj + j) * T - R || b.z > (cj + j + 1) * T + R) continue;
    const q = (b.x - x0) * nx * s + (b.z - z0) * nz * s;
    if (q < R && q > -T) rebota(nx * s, nz * s, R - q, 0.74);
  }
  for (const c of cajas(h, t)) contra(c.x, c.z, c.w, c.d, 0.6, c.vx);
  for (const [fx, fz] of h.flotadores || []) {
    const dx = b.x - fx * T, dz = b.z - fz * T, q = Math.hypot(dx, dz), r = 0.72 + R;
    if (q < r) { rebota(dx / q, dz / q, r - q, 0.95); if (suceso === 'golpe') suceso = 'flotador'; }
  }

  const v2 = Math.hypot(b.vx, b.vz), dc = Math.hypot(b.x - h.copa[0], b.z - h.copa[1]);
  if (dc < HOYO) {
    if (v2 < 7) return 'copa';
    b.vx *= 0.985; b.vz *= 0.985;
  }
  if (h.paella && Math.hypot(b.x - h.paella[0] * T, b.z - h.paella[1] * T) < h.paella[2] * T - 0.25) return 'agua';
  if (h.tubo && Math.hypot(b.x - h.tubo.de[0] * T, b.z - h.tubo.de[1] * T) < 0.75) return 'tubo';
  if (!Number.isFinite(b.x) || casilla(h, b.x, b.z) === ' ') return 'fuera';
  if (v2 < 0.13 && cuesta < roce) { b.vx = b.vz = 0; return 'parada'; }
  return suceso;
}
export function saleDelTubo(h, b) {
  const { a, dir, v } = h.tubo;
  b.x = a[0] * T; b.z = a[1] * T; b.vx = dir[0] * v; b.vz = dir[1] * v;
}
export const golpe = (b, ang, f) => { const v = Math.max(0.6, f ** 1.25 * FUERZA); b.vx = Math.cos(ang) * v; b.vz = Math.sin(ang) * v; };
export const PASO = 1 / 240;

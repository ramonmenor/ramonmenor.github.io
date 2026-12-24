// Los seis palos: cuántos pulsos tiene la vuelta, en cuáles van las palmas y qué toca la guitarra. Sin pantalla ni sonido.
// toque: [pulso, acorde, forma]; r = rasgueo, b = bajo, a = arpegio
export const PALOS = [
  { id: 'tangos', nombre: 'Tangos', pulso: 158, n: 8, fuertes: [2, 4, 6], vueltas: 14, color: '#d3202f', luz: '#ffffff', dice: 'El primer tiempo se calla. Palma en los otros tres.',
    toque: [[[0, 'Am', 'b'], [2, 'Am', 'r'], [4, 'G', 'r'], [6, 'G', 'r'], [7, 'G', 'a']], [[0, 'F', 'b'], [2, 'F', 'r'], [4, 'E', 'r'], [6, 'E', 'r'], [7, 'E', 'a']]] },
  { id: 'rumba', nombre: 'Rumba', pulso: 236, n: 8, fuertes: [0, 3, 6], vueltas: 20, color: '#e58a00', luz: '#fff3cf', dice: 'Tres palmas que no caen donde esperas: larga, larga, corta.',
    toque: [[[0, 'Am', 'r'], [3, 'Am', 'r'], [5, 'Am', 'a'], [6, 'Am', 'r']], [[0, 'G', 'r'], [3, 'G', 'r'], [5, 'G', 'a'], [6, 'G', 'r']], [[0, 'F', 'r'], [3, 'F', 'r'], [5, 'F', 'a'], [6, 'F', 'r']], [[0, 'E', 'r'], [3, 'E', 'r'], [5, 'E', 'a'], [6, 'E', 'r']]] },
  { id: 'solea', nombre: 'Soleá', pulso: 112, n: 12, fuertes: [0, 3, 6, 8, 10], vueltas: 7, color: '#263a8f', luz: '#f4f1ff', dice: 'Despacio y con peso. Doce tiempos y cinco palmas.',
    toque: [[[0, 'E', 'b'], [1, 'E', 'a'], [2, 'E', 'a'], [3, 'F', 'r'], [4, 'F', 'a'], [5, 'F', 'a'], [6, 'E', 'r'], [7, 'E', 'a'], [8, 'F', 'r'], [9, 'F', 'a'], [10, 'E', 'r']], [[0, 'E', 'b'], [1, 'Am', 'a'], [2, 'Am', 'a'], [3, 'Am', 'r'], [4, 'G', 'a'], [5, 'G', 'a'], [6, 'G', 'r'], [7, 'F', 'a'], [8, 'F', 'r'], [9, 'E', 'a'], [10, 'E', 'r']]] },
  { id: 'alegrias', nombre: 'Alegrías', pulso: 164, n: 12, fuertes: [0, 3, 6, 8, 10], vueltas: 10, color: '#00919c', luz: '#eafffb', dice: 'Las mismas cinco palmas que la soleá, pero con sol de Cádiz.',
    toque: [[[0, 'EM', 'b'], [1, 'EM', 'a'], [2, 'EM', 'a'], [3, 'EM', 'r'], [4, 'B7', 'a'], [5, 'B7', 'a'], [6, 'B7', 'r'], [7, 'B7', 'a'], [8, 'B7', 'r'], [9, 'B7', 'a'], [10, 'EM', 'r']], [[0, 'EM', 'b'], [1, 'A', 'a'], [2, 'A', 'a'], [3, 'A', 'r'], [4, 'EM', 'a'], [5, 'EM', 'a'], [6, 'B7', 'r'], [7, 'B7', 'a'], [8, 'B7', 'r'], [9, 'B7', 'a'], [10, 'EM', 'r']]] },
  { id: 'seguiriya', nombre: 'Seguiriya', pulso: 176, n: 12, fuertes: [0, 2, 4, 7, 10], vueltas: 10, color: '#5c1f78', luz: '#f7e6ff', dice: 'Dos cortas, dos largas y una corta. La más seria de todas.',
    toque: [[[0, 'A', 'b'], [2, 'A', 'r'], [4, 'Bb', 'r'], [5, 'Bb', 'a'], [7, 'Bb', 'r'], [8, 'Bb', 'a'], [10, 'A', 'r'], [11, 'A', 'a']], [[0, 'A', 'b'], [2, 'Dm', 'r'], [4, 'Dm', 'r'], [5, 'Dm', 'a'], [7, 'Bb', 'r'], [8, 'Bb', 'a'], [10, 'A', 'r'], [11, 'A', 'a']]] },
  { id: 'bulerias', nombre: 'Bulerías', pulso: 236, n: 12, fuertes: [0, 3, 6, 8, 10], vueltas: 15, color: '#0b7a3e', luz: '#ffffff', dice: 'La fiesta. Doce tiempos a toda prisa. Suerte.',
    toque: [[[0, 'A', 'r'], [1, 'A', 'a'], [2, 'A', 'a'], [3, 'Bb', 'r'], [4, 'Bb', 'a'], [5, 'Bb', 'a'], [6, 'Bb', 'r'], [7, 'Bb', 'a'], [8, 'Bb', 'r'], [9, 'A', 'a'], [10, 'A', 'r'], [11, 'A', 'a']], [[0, 'Dm', 'r'], [1, 'Dm', 'a'], [2, 'Dm', 'a'], [3, 'C', 'r'], [4, 'C', 'a'], [5, 'C', 'a'], [6, 'Bb', 'r'], [7, 'Bb', 'a'], [8, 'Bb', 'r'], [9, 'A', 'a'], [10, 'A', 'r'], [11, 'A', 'a']]] },
];
export const ACORDES = {
  Am: [110, 164.8, 220, 261.6, 329.6], G: [98, 146.8, 196, 246.9, 392], F: [87.3, 130.8, 174.6, 220, 349.2], E: [82.4, 123.5, 164.8, 207.7, 329.6], EM: [82.4, 164.8, 207.7, 246.9, 415.3], B7: [123.5, 155.6, 220, 246.9, 370], A: [110, 164.8, 220, 277.2, 329.6], Bb: [116.5, 174.6, 233.1, 293.7, 329.6], Dm: [146.8, 220, 293.7, 349.2, 440], C: [130.8, 164.8, 196, 261.6, 329.6],
};
export const VENTANA = { ole: 0.05, bien: 0.095, casi: 0.145 };
export const seg = (p) => 60 / p.pulso;
// Todas las palmas de una actuación, en segundos desde el principio. La primera vuelta es solo para escuchar
export function palmas(p) { const l = []; for (let v = 1; v <= p.vueltas; v++) for (const f of p.fuertes) l.push({ v, f, t: (v * p.n + f) * seg(p) }); return l; }
// En una de cada tantas vueltas la guitarra se calla y sigues tú solo
export const callada = (p, v) => v > 2 && v < p.vueltas && v % 4 === 3;
export function juzga(d) { const a = Math.abs(d); return a <= VENTANA.ole ? 'ole' : a <= VENTANA.bien ? 'bien' : a <= VENTANA.casi ? 'casi' : null; }
export const PUNTOS = { ole: 1, bien: 0.75, casi: 0.4 };
// Tanto por ciento de compás: lo que suman tus palmas, menos las que sobran
export const nota = (hechas, sobran, total) => Math.max(0, Math.round((hechas.reduce((s, h) => s + PUNTOS[h], 0) - sobran * 0.3) / total * 100));

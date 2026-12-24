// Las labores. Cada letra es un hilo de la paleta; el punto es tela sin bordar.
export const LABORES = [
  { id: 'corazon', nombre: 'Corazón', nivel: 'Fácil', hilos: { r: '#c8283c' }, dibujo: [
    '.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'] },
  { id: 'casa', nombre: 'Casa', nivel: 'Fácil', hilos: { t: '#b8442a', p: '#d9a566', a: '#3a6ea5' }, dibujo: [
    '..t..', '.ttt.', 'ttttt', '.p.p.', '.pap.'] },
  { id: 'taza', nombre: 'Café con leche', nivel: 'Fácil', hilos: { m: '#7a4a2a', v: '#2f7f86' }, dibujo: [
    'mmmm..', 'vvvvvv', 'vvvv.v', 'vvvvvv', '.vv...', 'vvvv..'] },
  { id: 'cereza', nombre: 'Cerezas', nivel: 'Media', hilos: { r: '#c8283c', b: '#f2a0a8', v: '#3f8a4a' }, dibujo: [
    '....vvv.', '...vvvvv', '...v.vv.', '..v..v..', '.rr...v.', 'rbrr.rrr', 'rrrr.rbr', '.rr..rrr'] },
  { id: 'gato', nombre: 'Gato sentado', nivel: 'Media', hilos: { g: '#e08a3a', o: '#2f6b3f', n: '#7a3a1a', c: '#f6dfc0' }, dibujo: [
    'g......g..', 'gg....gg..', 'gggggggg..', 'gogggogg..', 'gggnnggg..', '.gccccg..g', '.gggggg..g', 'ggggggggg.', 'gggggggg..', 'gg.gg.gg..'] },
  { id: 'pez', nombre: 'Boquerón', nivel: 'Media', hilos: { a: '#2f7fae', p: '#8fb8cc', n: '#1a2a3a', f: '#1f5f8a' }, dibujo: [
    '....ff....', '...aaaa..f', '.aaaaaa.ff', 'aanaaaafff', 'aaaaaaafff', '.pppppp.ff', '..ppppp..f', '....f.....'] },
  { id: 'seta', nombre: 'Seta', nivel: 'Media', hilos: { r: '#cf3a2a', b: '#f3ead6', t: '#d8bf94', v: '#4f8f4a' }, dibujo: [
    '...rrrr...', '..rrbrrr..', '.rbrrrrbr.', 'rrrrrbrrrr', 'rbrrrrrrbr', '..tt.tt...', '...tttt...', '...tttt...', 'v..tttt..v', 'vvvttttvvv'] },
  { id: 'ancla', nombre: 'Ancla', nivel: 'Media', hilos: { a: '#24487a', r: '#c8283c' }, dibujo: [
    '....aa....', '...a..a...', '....aa....', '.rrraarrr.', '....aa....', '....aa....', 'aa..aa..aa', 'aaa.aa.aaa', '.aaaaaaaa.', '...aaaa...'] },
  { id: 'gallo', nombre: 'Gallo', nivel: 'Media', hilos: { r: '#d03028', b: '#f2e4c8', n: '#2a2a30', o: '#e8a030', v: '#2f6f5a' }, dibujo: [
    '.rr.....vv', '.rrr...vvv', '.bbb...vvv', 'obnb..vvv.', '.rbbbbbvv.', '.rbbbbbbb.', '..bbbbbb..', '...bbbb...', '....oo....', '...oo.oo..'] },
  { id: 'velero', nombre: 'Velero', nivel: 'Larga', hilos: { b: '#efe4cc', r: '#c93a30', m: '#7a4a2a', a: '#3f8fb8' }, dibujo: [
    '.....m......', '.....mr.....', '....bmrr....', '...bbmrrr...', '...bbmrrr...', '..bbbmrrrr..', '.bbbbmrrrrr.', '.....m......', 'mmmmmmmmmmmm', '.mmmmmmmmmm.', '..mmmmmmmm..', 'aa.aaa.aaa.a'] },
  { id: 'tetera', nombre: 'Tetera', nivel: 'Larga', hilos: { a: '#3565a0', b: '#cfe0ee', o: '#d9a53a' }, dibujo: [
    '......o......', '.....ooo.....', '....aaaaa....', 'aa.aaaaaaa.aa', 'aaaabbbbbaa.a', '.aabaaaaabaaa', '..abaabaabaaa', '...baaaaab.a.', '...abbbbbaa..', '...aaaaaaa...', '....aaaaa....', '...ooooooo...'] },
  { id: 'cactus', nombre: 'Cactus de la oficina', nivel: 'Larga', hilos: { v: '#3f8a55', c: '#7fb56a', f: '#e0508a', t: '#c0653a', o: '#8a4426' }, dibujo: [
    '.....ff.....', '....ffff....', '....vcvv....', '.f..vcvv..f.', 'vv..vcvv.vv.', 'vc..vcvv.vc.', 'vcvvvcvvvvc.', '.vvvvcvvvv..', '....vcvv....', '....vcvv....', '..tttttttt..', '..oooooooo..', '...tttttt...', '...tttttt...'] },
  { id: 'buho', nombre: 'Búho', nivel: 'De domingo', hilos: { m: '#7a5232', c: '#c89a66', a: '#f0b52e', n: '#22201e', o: '#d9772a' }, dibujo: [
    'mm..........mm', 'mmm........mmm', 'mmmmmmmmmmmmmm', 'mmaaammmmaaamm', 'maaaaammaaaaam', 'maannaooaannam', 'maannaooaannam', 'mmaaammmmaaamm', 'mmmccccccccmmm', 'mmccmccmccmccm', 'mmcccmccmcccmm', '.mmccccccccmm.', '..mmccccccmm..', '....oo..oo....', '..ooo....ooo..'] },
  { id: 'tren', nombre: 'El tren de la abuela', nivel: 'De domingo', hilos: { r: '#c23328', n: '#2a2c34', a: '#f0c040', h: '#a9b4bd', g: '#5a5f6a' }, dibujo: [
    '....hhh........', '..hhhhhh.......', '...hh..........', '...............', '..nnn...rrrrrrr', '...n.....r...r.', '...n..aa.r...r.', '.rrrrrrrrr...r.', 'rrrrrrrrrrrrrr.', 'narrrrrrrrrrrr.', '.rrrrrrrrrrrrr.', 'nnnnnnnnnnnnnnn', '.gg..gg..ggggg.', 'gaaggaagggaaagg', '.gg..gg..ggggg.'] },
  { id: 'geranios', nombre: 'Geranios en el patio', nivel: 'De domingo', hilos: { r: '#d42f45', p: '#f08aa0', v: '#3f8a4a', o: '#2a5f38', t: '#c4633a', a: '#2f6fb0' }, dibujo: [
    '...rr.....pp...', '..rrrr...pppp..', '.rrarr..ppappp.', '..rrrr...pppp..', '...rv.....vp...', '.vv.v..rr.v.vv.', '..vvv.rrrrvvv..', '...vvvrrarvv...', '...oovvrrvoo...', '....oooovoo....', '..ttttttttttt..', '..ttttttttttt..', '...taaaaaaat...', '...ttttttttt...', '....ttttttt....'] },
];
export const pistas = (linea) => { const r = []; let n = 0; for (const c of linea) { if (c) n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r.length ? r : [0]; };
export const plano = (l) => l.dibujo.map((f) => [...f].map((c) => (c === '.' ? 0 : 1)));

// Los cafés, con la parte de café que lleva cada uno (el resto, leche) y hasta dónde se llena el vaso
export const CAFES = [
  { id: 'solo', nombre: 'Solo', un: 'un solo', cafe: 1, lleno: 1 }, { id: 'largo', nombre: 'Largo', un: 'un largo', cafe: 0.87, lleno: 1 }, { id: 'semilargo', nombre: 'Semilargo', un: 'un semilargo', cafe: 0.75, lleno: 1 },
  { id: 'solocorto', nombre: 'Solo corto', un: 'un solo corto', cafe: 0.6, lleno: 0.6 }, { id: 'mitad', nombre: 'Mitad', un: 'un mitad', cafe: 0.5, lleno: 1 }, { id: 'entrecorto', nombre: 'Entrecorto', un: 'un entrecorto', cafe: 0.4, lleno: 1 },
  { id: 'corto', nombre: 'Corto', un: 'un corto', cafe: 0.3, lleno: 1 }, { id: 'sombra', nombre: 'Sombra', un: 'una sombra', cafe: 0.2, lleno: 1 }, { id: 'nube', nombre: 'Nube', un: 'una nube', cafe: 0.1, lleno: 1 },
  { id: 'nada', nombre: 'No me lo ponga', un: 'un «no me lo ponga»', cafe: 0, lleno: 0 },
];
// Error de un vaso: lo que se va el café más lo que se va el total, que se perdona un poco más
export const error = (q, cafe, leche) => Math.abs(cafe - q.cafe) + Math.abs(cafe + leche - q.lleno) * 0.7;
export const parecido = (cafe, leche) => CAFES.reduce((m, q) => (error(q, cafe, leche) < error(m, cafe, leche) ? q : m));
export function juzga(q, cafe, leche) { const e = error(q, cafe, leche); if (e <= 0.045) return { n: 3, propina: 50 }; if (e <= 0.09) return { n: 2, propina: 20 }; if (parecido(cafe, leche).id === q.id) return { n: 1, propina: 0 }; return { n: 0, propina: 0, es: parecido(cafe, leche) }; }
export const TURNOS = [
  { id: 'primero', nombre: 'Primer día', dice: 'Con el azulejo a la vista y la raya pintada en el vaso los tres primeros.', paciencia: 17, rayas: 3, clientes: 8 },
  { id: 'lunes', nombre: 'Un lunes', dice: 'Sin rayas. La gente entra a trabajar a las ocho y son menos cinco.', paciencia: 10, rayas: 0, clientes: 10 },
  { id: 'santa', nombre: 'Viernes de feria', dice: 'Han colgado un calendario encima del azulejo. Te lo tienes que saber.', paciencia: 7.5, rayas: 0, clientes: 12, tapado: true },
];

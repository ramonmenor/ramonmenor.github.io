import { entradas } from '../../entradas';

// Índice público del blog: lo lee el buscador rápido
export const GET = async () => new Response(
  JSON.stringify((await entradas()).map((e) => ({ slug: e.id, titulo: e.data.titulo, resumen: e.data.resumen }))),
  { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
);

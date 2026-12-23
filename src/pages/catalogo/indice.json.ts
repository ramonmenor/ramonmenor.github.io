import piezas from '../../data/catalogo.json';

// Índice público del catálogo: lo leen el buscador rápido y la barra de cada pieza
export const GET = () => new Response(JSON.stringify(piezas), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });

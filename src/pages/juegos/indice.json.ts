import juegos from '../../data/juegos.json';

// Índice público de los juegos: lo leen el buscador rápido y la barra de cada juego
export const GET = () => new Response(JSON.stringify(juegos), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });

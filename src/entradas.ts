import { getCollection } from 'astro:content';

// Entradas del blog, de la más nueva a la más antigua. Los borradores solo salen en desarrollo.
export const entradas = async () =>
  (await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.borrador))
    .sort((a, b) => b.data.fecha.valueOf() - a.data.fecha.valueOf() || a.id.localeCompare(b.id));

export const fechaLarga = (fecha: Date) =>
  fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const fechaCorta = (fecha: Date) =>
  fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export const fechaIso = (fecha: Date) => fecha.toISOString().slice(0, 10);

export const minutos = (texto = '') => Math.max(1, Math.round(texto.split(/\s+/).length / 220));

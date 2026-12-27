import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Cada entrada del blog es un .md en src/content/blog/. El nombre del archivo es su dirección: /blog/<nombre>/
const blog = defineCollection({
  loader: glob({ pattern: ['**/*.md', '!**/_*'], base: './src/content/blog' }),
  schema: z.object({
    titulo: z.string(),
    resumen: z.string(),
    fecha: z.coerce.date(),
    borrador: z.boolean().default(false),
  }),
});

export const collections = { blog };

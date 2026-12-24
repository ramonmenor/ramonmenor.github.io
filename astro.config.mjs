import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwind from "@astrojs/tailwind";
import db from "@astrojs/db";

// La caché guarda los archivos de /apps/shared 4 horas. Al compilar, cada página
// los pide con la huella de su contenido (?v=…) y nunca mezcla versiones.
const huellas = {
  name: 'huellas-shared',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const dist = fileURLToPath(dir);
      const conHuella = (ruta) => {
        const hash = createHash('sha1').update(readFileSync(join(dist, ruta))).digest('hex').slice(0, 8);
        return `${ruta}?v=${hash}`;
      };
      const versionar = (carpeta, extension) => {
        for (const nombre of readdirSync(carpeta, { recursive: true })) {
          if (!nombre.endsWith(extension)) continue;
          const archivo = join(carpeta, nombre);
          const texto = readFileSync(archivo, 'utf8');
          writeFileSync(archivo, texto.replace(/(?<=["'])\/apps\/shared\/[\w-]+\.(js|css)(?=["'])/g, conHuella));
        }
      };
      // Primero los CSS: app-theme.css importa tokens.css y su huella debe cambiar con él
      versionar(join(dist, 'apps/shared'), '.css');
      versionar(dist, '.html');
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://ramonmenor.es',
  integrations: [sitemap(), tailwind(), db(), huellas],
  output: 'static',
  prefetch: false
});
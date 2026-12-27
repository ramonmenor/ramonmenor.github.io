import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwind from "@astrojs/tailwind";
import db from "@astrojs/db";

// La caché guarda 4 horas los archivos compartidos de las apps y del catálogo. Al
// compilar, cada página los pide con la huella de su contenido (?v=…) y nunca
// mezcla versiones.
const huellas = {
  name: 'huellas-shared',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const dist = fileURLToPath(dir);
      const compartidas = [join(dist, 'apps/shared'), join(dist, 'catalogo/shared')];
      const versionar = (carpeta, extension) => {
        for (const nombre of readdirSync(carpeta, { recursive: true })) {
          if (!nombre.endsWith(extension)) continue;
          const archivo = join(carpeta, nombre);
          const texto = readFileSync(archivo, 'utf8');
          // Rutas entre comillas a un shared: "/apps/shared/theme.js", "../shared/web.css"…
          writeFileSync(archivo, texto.replace(/(?<=["'])[\w./-]+\/shared\/[\w-]+\.(js|css)(?=["'])/g, (ruta) => {
            const destino = ruta.startsWith('/') ? join(dist, ruta) : resolve(dirname(archivo), ruta);
            if (!compartidas.includes(dirname(destino))) return ruta;
            const hash = createHash('sha1').update(readFileSync(destino)).digest('hex').slice(0, 8);
            return `${ruta}?v=${hash}`;
          }));
        }
      };
      // Primero los CSS: app-theme.css importa tokens.css y su huella debe cambiar con él
      for (const carpeta of compartidas) versionar(carpeta, '.css');
      versionar(dist, '.html');
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://ramonmenor.es',
  integrations: [sitemap(), tailwind(), db(), huellas],
  output: 'static',
  // Código de las entradas del blog, con colores para el modo claro y el oscuro
  markdown: { shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'dark' } },
  prefetch: false
});
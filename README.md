# Ramón Menor — Suite Personal & Hub de Aplicaciones

Espacio de trabajo personal y hub de micro-aplicaciones independientes, diseñado con **Astro**, **Tailwind CSS** y **Playwright**, optimizado para el uso diario y centrado en una experiencia **mobile-first** e instalable como **PWA**.

Sitio en producción: [ramonmenor.es](https://ramonmenor.es)

---

## 🚀 Concepto & Arquitectura

El proyecto está diseñado bajo un modelo de **suite de herramientas desacopladas**:

- **HUD (`/hud/`)**: Es lo primero que se ve al activar el sistema. Reúne el buscador, seis módulos (las apps abiertas hace poco van primero), el directorio de secciones, la telemetría del navegador y una consola que admite órdenes (`ayuda`, `abrir json`, `tema`…) y cálculos. Las ventanas se pliegan y se cierran, y se recuerda.
- **Lista de apps (`src/data/apps.json`)**: de aquí salen My apps, el HUD y la cuenta de la portada.
- **Micro-Apps Autónomas (`/public/apps/`)**: Cada herramienta reside en su propio directorio independiente. Son aplicaciones client-side autónomas desarrolladas con tecnologías web estándar (HTML5, Vanilla JS, CSS3, Web APIs) sin atarse rígidamente al ciclo de vida del framework.
- **Control de Acceso (`auth-guard.js`)**: Sistema de permisos con PIN maestro (se guarda solo su huella SHA-256; el contenido de las apps no se cifra). Permite alternar cualquier aplicación entre **Pública** o **Privada** desde el [Panel de Control](/apps/panel-control/).
- **Paleta única (`shared/tokens.css`)**: Los colores de todas las páginas y apps salen de aquí, en versión oscura y clara. Para cambiar un color basta con tocar este archivo.
- **Buscador rápido (`shared/command-palette.js`)**: Se abre con `⌘K` / `Ctrl+K`, con `/` o con el botón **Buscar**. Encuentra apps, enlaces guardados y acciones, y resuelve cálculos al vuelo (`80 + 21%`, `10 km a millas`, `días hasta 24/06`).
- **PWA & Mobile-First**: Preparado para añadirse a la pantalla de inicio en smartphones (iOS / Android) y funcionar a pantalla completa sin barras del navegador.

---

## 🛠️ Catálogo de Aplicaciones

### Gestión Personal & Finanzas
- **Dividir Cuenta & Ticket (`/apps/dividir-cuenta/`)**: Apunta lo pedido, toca quién paga cada plato y mira el resultado en un ticket. Incluye **escáner OCR de tickets** con la cámara o desde la galería (Tesseract.js), desglose individual y generador de resúmenes para WhatsApp y Bizum.
- **Amigo Invisible (`/apps/amigo-invisible/`)**: Sortea quién regala a quién, con parejas que no se pueden tocar, pistas, presupuesto y fecha. Cada persona recibe un sobre cerrado, pasando el móvil o con su propio enlace por WhatsApp o email, y quien organiza tampoco ve el resultado. El email se abre ya escrito en tu programa de correo, porque la web no tiene servidor que lo mande. El enlace lleva el sobre en el `#`, que no llega al servidor; va codificado, no cifrado.
- **Hábitos & Rutinas (`/apps/habitos/`)**: Rastreador de hábitos diarios con seguimiento visual de 7 días, racha, contador de cumplimiento diario y persistencia local.
- **Cuaderno Privado (`/apps/notas-privadas/`)**: Bloc de notas rápido con guardado persistente en `localStorage`, protegido bajo PIN maestro.

### Utilidades & Herramientas Dev
- **Temporizador Pomodoro (`/apps/pomodoro/`)**: Cronómetro de bloques de enfoque y descansos configurables con avisos sonoros (Web Audio API) y contador de ciclos.
- **JSON Formatter & Validator (`/apps/json-formatter/`)**: Validador sintáctico, formateador con sangría adaptable y minificador en tiempo real.
- **SQL Formatter (`/apps/sql-formatter/`)**: Formateador y embellecedor de consultas SQL complejas con palabras clave en mayúsculas estándar.
- **Hashes & UUIDs (`/apps/hash-uuid/`)**: Generador de UUID v4 en lote, contraseñas criptográficas y hashes SHA-256 / SHA-512 al vuelo con WebCrypto.
- **Colores & Contraste WCAG (`/apps/color-converter/`)**: Conversión bidireccional entre HEX, RGB y HSL con calculadora en vivo de contrastes de accesibilidad WCAG.

### Sistema & Infraestructura
- **Base64 & URL Encoder (`/apps/base64-converter/`)**: Codificación y decodificación Base64 con soporte UTF-8 completo y utilidades URL-Safe.
- **Servidores & Accesos (`/apps/mis-servidores/`)**: Fichero privado de servidores, credenciales SSH y configuraciones DevOps, protegido por PIN.
- **Herramientas Externas (`/apps/herramientas-externas/`)**: Gestor de accesos directos personalizables a servicios externos, sincronizado en tiempo real con la página principal.

---

## 🧺 Catálogo de Landings & Componentes (`/catalogo/`)

Doscientas cuarenta piezas originales sin librerías: ciento setenta landings (comercio, viajes, oficios, servicios, medios, construcción, salud, automoción, hostelería, profesionales, belleza, turismo, eventos, educación, hogar, industria y campo) y setenta componentes interactivos (menús, tema, formularios, avisos, scroll, carruseles y fechas), con diez piezas por categoría.

- **Piezas (`public/catalogo/<slug>/`)**: un `index.html` que solo comparte con las demás las fuentes y la barra del catálogo, con `previa.webp` y `previa.mp4` para la tarjeta. Con `?limpio` en la URL se oculta la barra del catálogo.
- **Datos (`src/data/catalogo.json`)**: de aquí salen la página, el buscador rápido y la navegación entre piezas. Para añadir una pieza, crea su carpeta y su entrada en este archivo.
- **Fuentes (`public/catalogo/shared/fonts/`)**: alojadas en el propio sitio, con sus licencias en `LICENCIAS.md`.

---

## 🎲 Juegos (`/juegos/`)

Juegos agrupados por el rato que piden:

- **Un minuto**: Un piso más, Cercanías, Que se va el autobús, Palmas, Una nube, Pinball Verbena, Futbolín Avenida, La rana, Canicas, Diana de dardos, Chapas, Caída de dominó, Comba, Tirar latas, Tiro con arco y Puestos de patos.
- **Un café**: Minigolf Benisol, Correo de las islas, Brisca, Punto de cruz, Doble fila, El maletero, Petanca, Bolos del pueblo, Futbolín, Regata, Torre de bloques y Teleférico.
- **Una tarde**: Parchís y dos aventuras de apuntar y hacer clic, El faro de Punta Gris y El caso del roscón.

Más de la mitad usan [three.js](https://threejs.org/). Los demás son canvas, SVG y HTML.

- **Juegos (`public/juegos/<slug>/`)**: un `index.html` por juego, con `previa.webp` y `previa.mp4` para la tarjeta. La tarjeta funciona también sin vídeo. Las reglas que se pueden probar sin pantalla van aparte (`reglas.js`, `calles.js`, `bultos.js`, `mesa.js`, `carrera.js`…). Con `?limpio` se oculta la barra.
- **Compartido (`public/juegos/shared/`)**: `juego.js` (guardado, marcas y sonido sintetizado), `escena.js` (preparación de three.js) y `three.min.js` (versión 0.188 empaquetada, licencia MIT en `three.LICENSE.txt`).
- **Datos (`src/data/juegos.json`)**: de aquí salen la página, el buscador rápido y la navegación entre juegos. Cada juego guarda su récord en el navegador y la página lo enseña en su tarjeta.

---

## ✍️ Blog (`/blog/`)

Se entra desde la portada, junto a **Activar sistema**. Cada entrada es un archivo Markdown.

- **Entradas (`src/content/blog/<slug>.md`)**: con `titulo`, `resumen` y `fecha`. Para empezar una, copia `_plantilla.md`. La lista, el buscador rápido y el recuento del HUD se actualizan solos.
- **Borradores**: con `borrador: true`, la entrada solo se ve en desarrollo.
- **Aspecto (`src/layouts/Blog.astro`)**: una ventana del SYS_OS. El texto va en iA Writer Quattro, una letra de ordenador pensada para leer, alojada en `public/fonts/` (licencia OFL).
- **Tono y reglas (`.claude/skills/escribir-blog/SKILL.md`)**: cómo deben sonar las entradas. Las reglas nuevas se apuntan ahí.

---

## 🤖 Programar con IA (`/programar-con-ia/`)

Guía práctica para trabajar con agentes de código. El selector **Claude Code / Codex** cambia todas las órdenes de la página (se recuerda, y se puede enlazar con `?con=codex`), y el constructor de encargos enseña qué tiene que adivinar el agente cuando falta información.

- **Contenido (`src/pages/programar-con-ia.astro`)**: textos y órdenes están en listas al principio del archivo. Al repasarlos contra la documentación oficial, cambia también la fecha `revisado`.

---

## 🔒 Control de Acceso & Privacidad

1. **Sin servidores externos para tus datos**: Todas las notas, servidores, hábitos y configuraciones se almacenan exclusivamente en el navegador (`localStorage` / `sessionStorage`).
2. **PIN Maestro**: Las aplicaciones marcadas como privadas requieren la introducción de un PIN maestro verificado criptográficamente en el cliente mediante SHA-256.
3. **Panel de Gestión**: Desde `/apps/panel-control/` es posible cambiar el PIN, modificar los permisos de visibilidad de cada app y bloquear la sesión.

---

## 🧪 Pruebas Automatizadas (Playwright E2E)

El proyecto cuenta con una batería completa de pruebas End-to-End con **Playwright**, ejecutándose tanto en resoluciones de escritorio (**Desktop Chrome**) como en entornos móviles (**Mobile Chrome / Pixel 5**):

```bash
# Ejecutar todas las pruebas E2E
npm run test:e2e

# Ejecutar pruebas con interfaz visual interactiva
npm run test:e2e:ui

# Ver reporte HTML de la última ejecución
npm run test:e2e:report
```

---

## 💻 Desarrollo Local

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo (puerto 4321)
npm run dev

# 3. Compilar el sitio estático para producción
npm run build

# 4. Previsualizar la distribución estática
npm run preview
```

---

## 📄 Licencia & Contacto

Desarrollado por **Ramón Menor** ([minombre@ramonmenor.es](mailto:minombre@ramonmenor.es)).  
Repositorio alojado en [GitHub Pages](https://github.com/ramonmenor/ramonmenor.github.io).

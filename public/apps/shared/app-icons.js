// Iconos propios de Ramon Menor Lab — SVG de línea geométrica, heredan el color con currentColor.
(function () {
  const S = (body, extra) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false" ${extra || ''}>${body}</svg>`;

  const ICONS = {
    // Texto de relleno: bloque de líneas dentro de un marco
    "lorem-ipsum": S(`
      <rect x="3" y="4" width="18" height="16"/>
      <path d="M6 8h12M6 11.5h12M6 15h8M6 18h5"/>
      <path d="M3 4h4v2H3z" fill="currentColor" stroke="none"/>
    `),

    // Contador: líneas de texto con un dígito destacado
    "contador-palabras": S(`
      <path d="M3 6h10M3 10h7M3 14h9M3 18h6"/>
      <rect x="15" y="9" width="6" height="9"/>
      <path d="M17 12v3M19 12v3"/>
    `),

    // Propinas: ticket con línea de reparto
    "calculadora-propinas": S(`
      <path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/>
      <path d="M8 8h8M8 12h8"/>
      <path d="M8 16h3M9.5 14.5v3"/>
    `),

    // Fechas: dos bloques separados por un intervalo
    "diferencia-fechas": S(`
      <rect x="2" y="6" width="7" height="12"/>
      <rect x="15" y="6" width="7" height="12"/>
      <path d="M11 12h2M10 12l1.5-1.5M12 12l-1.5 1.5"/>
      <path d="M2 10h7M15 10h7"/>
    `),

    // Unidades: dos escalas enfrentadas
    "conversor-unidades": S(`
      <path d="M3 8h18M3 16h18"/>
      <path d="M7 5v6M12 5v4M17 5v6M9 19v-4M15 19v-6"/>
    `),

    // Porcentajes: círculos y barra diagonal
    "porcentajes": S(`
      <circle cx="7" cy="7" r="3.2"/>
      <circle cx="17" cy="17" r="3.2"/>
      <path d="M5 19L19 5"/>
    `),

    // Contraseñas: escudo con cerradura
    "contrasenas": S(`
      <path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/>
      <rect x="9.5" y="11.5" width="5" height="4.5"/>
      <path d="M10.8 11.5V10a1.2 1.2 0 012.4 0v1.5"/>
    `),

    // Dividir cuenta: ticket segmentado
    "dividir-cuenta": S(`
      <path d="M4 3h16v18l-2.7-2-2.6 2-2.7-2-2.7 2-2.6-2L4 21z"/>
      <path d="M7 8h4M7 12h4M14 8h3M14 12h3"/>
      <path d="M12 6v12" stroke-dasharray="2 2"/>
    `),

    // Amigo invisible: regalo con la caja de puntos, porque no se ve quién lo hace
    "amigo-invisible": S(`
      <path d="M3 8h18v4H3zM12 8v13"/>
      <path d="M5 12v9h14v-9" stroke-dasharray="2 2"/>
      <path d="M12 8C10 3 5.5 3 6.5 6S12 8 12 8s4.5 1 5.5-2S14 3 12 8z"/>
    `),

    // JSON: llaves
    "json": S(`
      <path d="M9 3C6.5 3 7 7 7 9s-2 2-2 3 2 1 2 3 0 6 2 6"/>
      <path d="M15 3c2.5 0 2 4 2 6s2 2 2 3-2 1-2 3 0 6-2 6"/>
      <path d="M11 12h2"/>
    `),

    // SQL: cilindros apilados
    "sql-formatter": S(`
      <ellipse cx="12" cy="6" rx="7" ry="2.6"/>
      <path d="M5 6v6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6"/>
      <path d="M5 12v6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-6"/>
    `),

    // Base64: conversión binaria
    "base64-converter": S(`
      <rect x="3" y="5" width="6" height="14"/>
      <rect x="15" y="5" width="6" height="14"/>
      <path d="M5 9h2M5 13h2M5 17h2"/>
      <path d="M17 12h2M10 12h4M12.5 10l1.5 2-1.5 2"/>
    `),

    // Color: muestras superpuestas
    "color-converter": S(`
      <rect x="3" y="3" width="9" height="9"/>
      <rect x="12" y="12" width="9" height="9"/>
      <path d="M12 3h9v9" stroke-dasharray="2 2"/>
      <path d="M3 12v9h9" stroke-dasharray="2 2"/>
    `),

    // Hash y UUID: retícula con almohadilla
    "hash-uuid": S(`
      <path d="M9 3L7 21M17 3l-2 18M3.5 8.5h17M3.5 15.5h17"/>
      <rect x="10" y="10" width="4" height="4" fill="currentColor" stroke="none"/>
    `),

    // Pomodoro: esfera de tiempo con marca
    "pomodoro": S(`
      <circle cx="12" cy="13" r="8"/>
      <path d="M12 9v4l2.5 2"/>
      <path d="M9 2h6M12 2v3"/>
      <path d="M20 5l1.5 1.5" />
    `),

    // Hábitos: diana de anillos
    "habitos": S(`
      <circle cx="12" cy="12" r="8.5"/>
      <circle cx="12" cy="12" r="5"/>
      <rect x="10.5" y="10.5" width="3" height="3" fill="currentColor" stroke="none"/>
    `),

    // Notas privadas: hoja con candado
    "notas-privadas": S(`
      <path d="M5 3h9l5 5v13H5z"/>
      <path d="M14 3v5h5"/>
      <rect x="9" y="13" width="6" height="5"/>
      <path d="M10.2 13v-1.2a1.8 1.8 0 013.6 0V13"/>
    `),

    // Servidores: bastidores apilados
    "mis-servidores": S(`
      <rect x="3" y="4" width="18" height="6"/>
      <rect x="3" y="14" width="18" height="6"/>
      <path d="M7 7h1M7 17h1"/>
      <rect x="16" y="6.2" width="2.5" height="1.6" fill="currentColor" stroke="none"/>
      <rect x="16" y="16.2" width="2.5" height="1.6" fill="currentColor" stroke="none"/>
    `),

    // Herramientas externas: salida fuera del marco
    "herramientas-externas": S(`
      <path d="M13 4H4v16h16v-9"/>
      <path d="M10 14L20 4M15 4h5v5"/>
    `),
  };

  // Insignias de texto corto (apps con icono tipográfico)
  const GLYPHS = { "panel-control": "⚙" };

  window.RMIcons = {
    get(id) {
      const key = id === "json-formatter" ? "json" : id;
      return ICONS[key] || GLYPHS[key] || ICONS["json"];
    },
    // Rellena todos los huecos de una página
    mount(root) {
      (root || document).querySelectorAll("[data-icon]").forEach((el) => {
        const id = el.getAttribute("data-icon");
        if (id && !el.dataset.iconDone) {
          el.innerHTML = window.RMIcons.get(id);
          el.dataset.iconDone = "1";
        }
      });
    },
  };

  document.addEventListener("DOMContentLoaded", () => window.RMIcons.mount());
})();
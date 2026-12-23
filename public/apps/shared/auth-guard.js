// Ramón Menor - Control de acceso por PIN, catálogo de apps y cabecera común
(function() {
  const STORAGE_KEY = 'rm_private_access_session';
  const PIN_HASH_KEY = 'rm_master_pin_hash';
  const PERMISSIONS_KEY = 'rm_apps_permissions_override';

  // Default master PIN is '1234' (SHA-256: 03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4)
  const DEFAULT_PIN_HASH = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';

  const DEFAULT_APPS = [
    {
      id: "json-formatter",
      title: "Formateador & Validador JSON",
      path: "/apps/json-formatter/",
      icon: "{ }",
      desc: "Valida la sintaxis, embellece con sangría configurable y compacta (minifica) datos JSON en tiempo real sin salir del navegador.",
      tags: ["JSON", "Formateador", "Validador", "Minify"],
      isPrivate: false,
      visible: true
    },
    {
      id: "sql-formatter",
      title: "Formateador SQL",
      path: "/apps/sql-formatter/",
      icon: "SQL",
      desc: "Convierte consultas SQL complejas o desordenadas en código limpio, formateado y con palabras clave en mayúsculas estándar.",
      tags: ["SQL", "Consultas", "Bases de datos", "Limpieza"],
      isPrivate: false,
      visible: true
    },
    {
      id: "hash-uuid",
      title: "Generador de Hashes & UUIDs",
      path: "/apps/hash-uuid/",
      icon: "#",
      desc: "Genera UUIDs v4 en lote, passwords criptográficamente seguros y calcula hashes SHA-256, SHA-512 y SHA-1 al vuelo.",
      tags: ["UUID v4", "SHA-256", "Contraseñas", "WebCrypto"],
      isPrivate: false,
      visible: true
    },
    {
      id: "color-converter",
      title: "Convertidor de Colores & Contraste",
      path: "/apps/color-converter/",
      icon: "🎨",
      desc: "Conversión bidireccional entre HEX, RGB y HSL con calculadora en vivo de ratios de contraste WCAG (AA/AAA).",
      tags: ["HEX", "RGB", "HSL", "WCAG Contrast"],
      isPrivate: false,
      visible: true
    },
    {
      id: "base64-converter",
      title: "Codificador Base64 & URL",
      path: "/apps/base64-converter/",
      icon: "64",
      desc: "Codifica y decodifica texto con soporte UTF-8 completo, además de utilidades directas para URL encoding.",
      tags: ["Base64", "URL Encode", "UTF-8", "String Tools"],
      isPrivate: false,
      visible: true
    },
    {
      id: "notas-privadas",
      title: "Bloc de Notas Privado",
      path: "/apps/notas-privadas/",
      icon: "📝",
      desc: "Bloc de notas rápido y persistente en almacenamiento local. Ideal para borradores, snippets temporales y listas de tareas.",
      tags: ["Privada", "Notas", "LocalStorage", "Borradores"],
      isPrivate: true,
      visible: true
    },
    {
      id: "mis-servidores",
      title: "Mis Servidores & Accesos",
      path: "/apps/mis-servidores/",
      icon: "⚡",
      desc: "Fichero privado de servidores, IPs, accesos SSH habituales y gestor del PIN maestro de acceso.",
      tags: ["Privada", "DevOps", "Servidores", "Seguridad"],
      isPrivate: true,
      visible: true
    },
    {
      id: "dividir-cuenta",
      title: "Dividir Cuenta & Ticket",
      path: "/apps/dividir-cuenta/",
      icon: "🧾",
      desc: "Calcula qué tiene que pagar cada persona en un restaurante según lo que ha pedido o compartido. Genera desglose para WhatsApp y Bizum.",
      tags: ["Restaurante", "Bizum", "Finanzas", "Calculadora"],
      isPrivate: false,
      visible: true
    },
    {
      id: "amigo-invisible",
      title: "Amigo Invisible",
      path: "/apps/amigo-invisible/",
      icon: "🎁",
      desc: "Sortea quién regala a quién, separa a las parejas y reparte un sobre cerrado a cada persona pasando el móvil, por WhatsApp o por email.",
      tags: ["Sorteo", "Regalos", "Navidad", "WhatsApp", "Email"],
      isPrivate: false,
      visible: true
    },
    {
      id: "pomodoro",
      title: "Temporizador Pomodoro",
      path: "/apps/pomodoro/",
      icon: "⏱️",
      desc: "Temporizador de enfoque y descansos con bloques personalizables, contador de ciclos y avisos sonoros.",
      tags: ["Productividad", "Pomodoro", "Enfoque", "Tiempo"],
      isPrivate: false,
      visible: true
    },
    {
      id: "habitos",
      title: "Hábitos & Rutinas",
      path: "/apps/habitos/",
      icon: "🎯",
      desc: "Seguimiento diario de hábitos y rachas semanales para mantener la constancia en tus rutinas.",
      tags: ["Hábitos", "Rutinas", "Productividad", "Objetivos"],
      isPrivate: false,
      visible: true
    },
    {
      id: "herramientas-externas",
      title: "Herramientas Externas",
      path: "/apps/herramientas-externas/",
      icon: "↗",
      desc: "Gestor de accesos directos personalizables a herramientas y servicios web externos con enlaces directos.",
      tags: ["Accesos", "Enlaces", "Herramientas", "Dashboard"],
      isPrivate: false,
      visible: true
    },
    {
      id: "lorem-ipsum",
      title: "Generador de Lorem Ipsum",
      path: "/apps/lorem-ipsum/",
      icon: "📰",
      desc: "Genera texto de relleno en párrafos, oraciones o palabras para maquetas y mockups.",
      tags: ["Lorem", "Texto", "Maquetas", "Relleno"],
      isPrivate: false,
      visible: true
    },
    {
      id: "contador-palabras",
      title: "Contador de Palabras",
      path: "/apps/contador-palabras/",
      icon: "🔢",
      desc: "Cuenta palabras, caracteres, párrafos y calcula el tiempo de lectura de cualquier texto.",
      tags: ["Palabras", "Caracteres", "Texto", "Lectura"],
      isPrivate: false,
      visible: true
    },
    {
      id: "calculadora-propinas",
      title: "Calculadora de Propinas",
      path: "/apps/calculadora-propinas/",
      icon: "🧾",
      desc: "Calcula la propina sobre el total de la cuenta y el importe que corresponde a cada persona.",
      tags: ["Propinas", "Cuenta", "Reparto", "Finanzas"],
      isPrivate: false,
      visible: true
    },
    {
      id: "diferencia-fechas",
      title: "Diferencia entre Fechas",
      path: "/apps/diferencia-fechas/",
      icon: "📅",
      desc: "Calcula los días, semanas, meses y años que hay entre dos fechas.",
      tags: ["Fechas", "Días", "Calendario", "Cálculo"],
      isPrivate: false,
      visible: true
    },
    {
      id: "conversor-unidades",
      title: "Conversor de Unidades",
      path: "/apps/conversor-unidades/",
      icon: "📐",
      desc: "Convierte distancia, peso, temperatura, velocidad, volumen, datos y tiempo.",
      tags: ["Unidades", "Distancia", "Peso", "Temperatura"],
      isPrivate: false,
      visible: true
    },
    {
      id: "porcentajes",
      title: "Calculadora de Porcentajes",
      path: "/apps/porcentajes/",
      icon: "％",
      desc: "Resuelve X% de Y, qué porcentaje es X de Y y la variación entre dos valores.",
      tags: ["Porcentajes", "Cálculo", "Variación", "Matemáticas"],
      isPrivate: false,
      visible: true
    },
    {
      id: "contrasenas",
      title: "Generador de Contraseñas",
      path: "/apps/contrasenas/",
      icon: "🔐",
      desc: "Genera contraseñas aleatorias con crypto.getRandomValues, con longitud y tipos de caracteres configurables.",
      tags: ["Contraseñas", "Seguridad", "Aleatorio", "Passwords"],
      isPrivate: false,
      visible: true
    }
  ];

  async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function isUnlocked() {
    return sessionStorage.getItem(STORAGE_KEY) === 'unlocked' || localStorage.getItem(STORAGE_KEY) === 'unlocked';
  }

  function getSavedHash() {
    return localStorage.getItem(PIN_HASH_KEY) || DEFAULT_PIN_HASH;
  }

  function unlockSession(remember) {
    sessionStorage.setItem(STORAGE_KEY, 'unlocked');
    if (remember) {
      localStorage.setItem(STORAGE_KEY, 'unlocked');
    }
  }

  function getOverrides() {
    try {
      const data = localStorage.getItem(PERMISSIONS_KEY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  }

  function saveOverrides(overrides) {
    localStorage.setItem(PERMISSIONS_KEY, JSON.stringify(overrides));
    window.dispatchEvent(new CustomEvent('rm_apps_config_changed', { detail: overrides }));
  }

  // App Permissions API
  window.RMApps = {
    DEFAULT_APPS,
    getAll: function() {
      const overrides = getOverrides();
      return DEFAULT_APPS.map(app => {
        const custom = overrides[app.id] || {};
        return {
          ...app,
          isPrivate: typeof custom.isPrivate === 'boolean' ? custom.isPrivate : app.isPrivate,
          visible: typeof custom.visible === 'boolean' ? custom.visible : app.visible
        };
      });
    },
    getAppById: function(id) {
      return this.getAll().find(a => a.id === id);
    },
    getCurrentAppId: function() {
      const path = window.location.pathname;
      const match = path.match(/\/apps\/([^\/]+)/);
      return match ? match[1] : null;
    },
    isCurrentAppPrivate: function() {
      const id = this.getCurrentAppId();
      if (!id || id === 'shared') return false;
      if (id === 'panel-control') return true; // Control Panel is ALWAYS protected
      const app = this.getAppById(id);
      return app ? app.isPrivate : false;
    },
    setAppPermission: function(id, isPrivate) {
      const overrides = getOverrides();
      if (!overrides[id]) overrides[id] = {};
      overrides[id].isPrivate = isPrivate;
      saveOverrides(overrides);
    },
    setAppVisibility: function(id, visible) {
      const overrides = getOverrides();
      if (!overrides[id]) overrides[id] = {};
      overrides[id].visible = visible;
      saveOverrides(overrides);
    },
    resetPermissions: function() {
      localStorage.removeItem(PERMISSIONS_KEY);
      window.dispatchEvent(new CustomEvent('rm_apps_config_changed', { detail: {} }));
    },
    exportConfig: function() {
      return JSON.stringify(this.getAll(), null, 2);
    },
    importConfig: function(jsonStr) {
      try {
        const list = JSON.parse(jsonStr);
        const overrides = {};
        if (Array.isArray(list)) {
          list.forEach(item => {
            if (item.id) {
              overrides[item.id] = {
                isPrivate: item.isPrivate,
                visible: item.visible
              };
            }
          });
        } else if (typeof list === 'object') {
          Object.assign(overrides, list);
        }
        saveOverrides(overrides);
        return true;
      } catch (e) {
        return false;
      }
    }
  };

  // Access Control API
  window.RMAccess = {
    isUnlocked,
    lock: function() {
      sessionStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
      location.reload();
    },
    unlockSession,
    sha256,
    changePin: async function(oldPin, newPin) {
      const oldHash = await sha256(oldPin);
      if (oldHash !== getSavedHash()) {
        return { success: false, message: 'El PIN actual es incorrecto.' };
      }
      if (!newPin || newPin.length < 4) {
        return { success: false, message: 'El nuevo PIN debe tener al menos 4 caracteres.' };
      }
      const newHash = await sha256(newPin);
      localStorage.setItem(PIN_HASH_KEY, newHash);
      return { success: true, message: 'PIN maestro actualizado correctamente.' };
    }
  };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Aviso breve en pantalla, con el estilo de la web
  let toastTimer = null;
  function toast(message) {
    document.querySelector('.rm-toast')?.remove();
    clearTimeout(toastTimer);
    const el = document.createElement('div');
    el.className = 'rm-toast';
    el.setAttribute('role', 'status');
    el.textContent = message;
    document.body.appendChild(el);
    toastTimer = setTimeout(() => el.remove(), 2200);
  }

  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      toast(message || 'Copiado al portapapeles');
      return true;
    } catch (e) {
      toast('No se ha podido copiar');
      return false;
    }
  }

  window.RMUI = { escapeHtml, toast, copy };

  // Cerrar sistema: la portada muestra el apagado y termina en el botón de activar.
  // Cualquier botón con la clase close-system lo lanza.
  function closeSystem() {
    sessionStorage.setItem('rm_system_active', 'closing');
    location.href = '/';
  }
  window.RMSystem = { close: closeSystem };
  document.addEventListener('click', (e) => {
    if (e.target.closest?.('.close-system')) closeSystem();
  });

  // ---------- PWA: en todas las páginas, no solo en las bloqueadas ----------
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.rmPwaPrompt = e;
  });
  function ensureHeadLink(rel, href) {
    if (document.querySelector(`link[rel="${rel}"]`)) return;
    const link = document.createElement('link');
    link.rel = rel;
    link.href = href;
    document.head.appendChild(link);
  }

  // Apps abiertas hace poco: el buscador rápido las enseña primero
  function rememberVisit(id) {
    try {
      const recent = JSON.parse(localStorage.getItem('rm_recent_apps') || '[]').filter((x) => x !== id);
      localStorage.setItem('rm_recent_apps', JSON.stringify([id, ...recent].slice(0, 5)));
    } catch (e) {}
  }

  const currentAppId = window.RMApps.getCurrentAppId();

  // Portada, My apps, CV y HUD: sin cabecera de app ni bloqueo
  if (!currentAppId || currentAppId === 'shared') return;

  ensureHeadLink('manifest', '/manifest.webmanifest');
  ensureHeadLink('apple-touch-icon', '/apple-touch-icon.png');

  const currentApp = currentAppId === 'panel-control'
    ? { title: 'Panel de Control', desc: '' }
    : window.RMApps.getAppById(currentAppId) || { title: document.title.split('—')[0].trim(), desc: '' };
  const requiresAuth = window.RMApps.isCurrentAppPrivate();

  // ---------- Cabecera común ----------
  function setupHeader() {
    const header = document.querySelector('body > header, body > .container > header') || document.createElement('header');

    // Descripción breve: la de la propia página, o la del catálogo
    const desc = (header.querySelector('p')?.textContent || currentApp.desc || '').trim();

    header.className = 'rm-app-header';
    header.innerHTML = `
      <div class="rm-bar">
        <a href="/myapps/" class="rm-bar-btn">← My apps</a>
        <span class="rm-bar-spacer"></span>
        ${requiresAuth ? '<button type="button" class="rm-bar-btn is-danger" id="rm-lock-btn">Bloquear</button>' : ''}
        <button type="button" class="rm-bar-btn" data-palette-open>Buscar <span class="rm-hide-sm" data-palette-key></span></button>
        <button type="button" class="rm-bar-btn" data-theme-toggle></button>
      </div>
      <div class="rm-title-block">
        <p class="rm-eyebrow">● Módulo // My apps</p>
        <h1 class="rm-app-title">${escapeHtml(currentApp.title)}</h1>
        <p class="rm-app-desc">${escapeHtml(desc)}</p>
      </div>
    `;
    // Fuera del contenedor de la app, para que ocupe todo el ancho sin desbordar
    document.body.prepend(header);
    window.RMTheme?.refresh();
    document.getElementById('rm-lock-btn')?.addEventListener('click', () => window.RMAccess.lock());

    // Efecto de entrada del contenido, como en el CV
    document.querySelector('main, .container')?.classList.add('rm-enter');
  }

  // ---------- Portilla de PIN de las apps privadas ----------
  function showGate() {
    const gate = document.createElement('div');
    gate.id = 'rm-access-gate';
    gate.className = 'rm-gate';
    gate.innerHTML = `
      <div class="rm-gate-box">
        <p class="rm-eyebrow">● Acceso restringido</p>
        <h2>${escapeHtml(currentApp.title)}</h2>
        <p>Esta aplicación es privada. Introduce tu PIN maestro para entrar.</p>
        <form id="rm-gate-form" class="rm-gate-form">
          <input type="password" id="rm-pin-input" placeholder="PIN maestro" aria-label="PIN maestro" autocomplete="current-password" />
          <div id="rm-gate-error" class="rm-gate-error" role="alert" hidden>PIN incorrecto. Vuelve a intentarlo.</div>
          <label><input type="checkbox" id="rm-remember-check" checked /> Recordar en este navegador</label>
          <button type="submit" class="btn-primary">Desbloquear</button>
        </form>
        <a href="/myapps/" class="rm-gate-back">← Volver a My apps</a>
      </div>
    `;
    document.body.appendChild(gate);

    // El contenido de detrás no se puede alcanzar con el teclado ni con lectores de pantalla
    const behind = Array.from(document.body.children).filter((el) => el !== gate && el.id !== 'rm-palette');
    behind.forEach((el) => { el.inert = true; });

    const input = document.getElementById('rm-pin-input');
    const errorEl = document.getElementById('rm-gate-error');
    input.focus();

    document.getElementById('rm-gate-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if ((await sha256(input.value.trim())) === getSavedHash()) {
        unlockSession(document.getElementById('rm-remember-check').checked);
        behind.forEach((el) => { el.inert = false; });
        gate.remove();
      } else {
        errorEl.hidden = false;
        input.value = '';
        input.focus();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupHeader();
    if (requiresAuth && !isUnlocked()) showGate();
    rememberVisit(currentAppId);
  });
})();

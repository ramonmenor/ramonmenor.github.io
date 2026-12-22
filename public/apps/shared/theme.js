// Modo claro / oscuro compartido por toda la web. Se carga en <head>, antes de pintar.
// Cualquier botón con el atributo data-theme-toggle alterna el modo.
(function () {
  const KEY = 'rm_theme';
  const root = document.documentElement;

  function get() {
    try {
      return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark';
    } catch (e) {
      return 'dark';
    }
  }

  function paintControls(mode) {
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.textContent = mode === 'light' ? '◐ Oscuro' : '◑ Claro';
      btn.setAttribute('aria-label', mode === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = mode === 'light' ? '#f4f8fa' : '#03060a';
  }

  function apply(mode) {
    root.dataset.theme = mode;
    paintControls(mode);
    window.dispatchEvent(new CustomEvent('rm_theme_changed', { detail: mode }));
  }

  function set(mode) {
    try { localStorage.setItem(KEY, mode); } catch (e) {}
    apply(mode);
  }

  window.RMTheme = {
    get,
    set,
    toggle: () => set(get() === 'light' ? 'dark' : 'light'),
    refresh: () => paintControls(get()),
  };

  apply(get());
  document.addEventListener('DOMContentLoaded', () => paintControls(get()));
  document.addEventListener('click', (e) => {
    if (e.target.closest?.('[data-theme-toggle]')) window.RMTheme.toggle();
  });
  // Mantiene sincronizadas las demás pestañas abiertas
  window.addEventListener('storage', (e) => { if (e.key === KEY) apply(get()); });
})();

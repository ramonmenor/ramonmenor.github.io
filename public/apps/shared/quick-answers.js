// Respuestas al instante para el buscador rápido. Todo se calcula en el navegador.
//   20% de 150 · 80 + 21% · (12,5 * 3) / 2 · 10 km a millas · 30 c a f · #22d3ee · días hasta 24/06/2027
// RMQuick.solve(texto) devuelve [{ value, label }], o [] si no hay nada que calcular.
(function () {
  const LENGTH = 'longitud', MASS = 'peso', VOLUME = 'volumen', SPEED = 'velocidad', DATA = 'datos', TIME = 'tiempo', TEMP = 'temperatura';

  // [tipo, factor respecto a la unidad base, símbolo, alias…]
  const UNITS = [
    [LENGTH, 0.001, 'mm', 'milimetro', 'milimetros'],
    [LENGTH, 0.01, 'cm', 'centimetro', 'centimetros'],
    [LENGTH, 1, 'm', 'metro', 'metros'],
    [LENGTH, 1000, 'km', 'kilometro', 'kilometros'],
    [LENGTH, 0.0254, 'in', 'pulgada', 'pulgadas'],
    [LENGTH, 0.3048, 'ft', 'pie', 'pies'],
    [LENGTH, 0.9144, 'yd', 'yarda', 'yardas'],
    [LENGTH, 1609.344, 'mi', 'milla', 'millas'],
    [MASS, 0.001, 'g', 'gramo', 'gramos'],
    [MASS, 1, 'kg', 'kilo', 'kilos', 'kilogramo', 'kilogramos'],
    [MASS, 1000, 't', 'tonelada', 'toneladas'],
    [MASS, 0.028349523125, 'oz', 'onza', 'onzas'],
    [MASS, 0.45359237, 'lb', 'libra', 'libras'],
    [VOLUME, 0.001, 'ml', 'mililitro', 'mililitros'],
    [VOLUME, 1, 'l', 'litro', 'litros'],
    [VOLUME, 3.785411784, 'gal', 'galon', 'galones'],
    [SPEED, 1, 'm/s'],
    [SPEED, 1 / 3.6, 'km/h', 'kmh'],
    [SPEED, 0.44704, 'mph'],
    [SPEED, 1852 / 3600, 'kn', 'nudo', 'nudos'],
    [DATA, 1, 'B', 'byte', 'bytes'],
    [DATA, 1024, 'KB', 'kilobyte', 'kilobytes'],
    [DATA, 1024 ** 2, 'MB', 'megabyte', 'megabytes', 'mega', 'megas'],
    [DATA, 1024 ** 3, 'GB', 'gigabyte', 'gigabytes', 'giga', 'gigas'],
    [DATA, 1024 ** 4, 'TB', 'terabyte', 'terabytes', 'tera', 'teras'],
    [TIME, 1, 's', 'segundo', 'segundos'],
    [TIME, 60, 'min', 'minuto', 'minutos'],
    [TIME, 3600, 'h', 'hora', 'horas'],
    [TIME, 86400, 'd', 'dia', 'dias'],
    [TIME, 604800, 'sem', 'semana', 'semanas'],
    [TEMP, null, '°C', 'c', 'celsius', 'centigrados'],
    [TEMP, null, '°F', 'f', 'fahrenheit'],
    [TEMP, null, 'K', 'k', 'kelvin'],
  ];
  const UNIT_BY_NAME = new Map();
  UNITS.forEach(([kind, factor, symbol, ...names]) => {
    [symbol, ...names].forEach((n) => UNIT_BY_NAME.set(n.toLowerCase().replace('°', ''), { kind, factor, symbol }));
  });

  const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const format = (n, digits = 6) => {
    // Con números muy pequeños, los decimales fijos darían 0
    const opts = n !== 0 && Math.abs(n) < 0.001 ? { maximumSignificantDigits: 4 } : { maximumFractionDigits: digits };
    return n.toLocaleString('es-ES', { ...opts, useGrouping: 'always' });
  };

  // Admite 1.234,56 y 1.500 (español) y también 1234.56
  function toNumber(raw) {
    const s = raw.replace(/\s/g, '');
    if (s.includes(',') && s.includes('.')) {
      return s.lastIndexOf(',') > s.lastIndexOf('.') ? Number(s.replace(/\./g, '').replace(',', '.')) : Number(s.replace(/,/g, ''));
    }
    if (s.includes(',')) return Number(s.replace(',', '.'));
    if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(s) || /^-[1-9]\d{0,2}(\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, ''));
    return Number(s);
  }
  const NUM = '(-?\\d[\\d.,]*)';

  function percent(q) {
    let m = q.match(new RegExp(`^${NUM}\\s*%\\s*(?:de|of)\\s*${NUM}$`));
    if (m) {
      const [a, b] = [toNumber(m[1]), toNumber(m[2])];
      return [{ value: (a / 100) * b, label: `${format(a)} % de ${format(b)}` }];
    }
    m = q.match(new RegExp(`^${NUM}\\s*([+-])\\s*${NUM}\\s*%$`));
    if (m) {
      const [a, p] = [toNumber(m[1]), toNumber(m[3])];
      const part = (a * p) / 100;
      return [{ value: m[2] === '+' ? a + part : a - part, label: `${format(a)} ${m[2] === '+' ? 'más' : 'menos'} el ${format(p)} % (${format(part)})` }];
    }
    return null;
  }

  function convertTemp(v, from, to) {
    const c = from === '°C' ? v : from === '°F' ? ((v - 32) * 5) / 9 : v - 273.15;
    return to === '°C' ? c : to === '°F' ? (c * 9) / 5 + 32 : c + 273.15;
  }

  function units(q) {
    const m = q.match(new RegExp(`^${NUM}\\s*°?\\s*([a-z/]+)\\s+(?:a|en|to|in|son)\\s+°?\\s*([a-z/]+)$`));
    if (!m) return null;
    const from = UNIT_BY_NAME.get(m[2]);
    const to = UNIT_BY_NAME.get(m[3]);
    if (!from || !to || from.kind !== to.kind) return null;
    const v = toNumber(m[1]);
    const out = from.kind === TEMP ? convertTemp(v, from.symbol, to.symbol) : (v * from.factor) / to.factor;
    return [{ value: out, unit: to.symbol, label: `${format(v)} ${from.symbol} en ${to.symbol} · ${from.kind}` }];
  }

  function color(q) {
    const m = q.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
    if (!m) return null;
    const hex = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const [x, y, z] = [r / 255, g / 255, b / 255];
    const max = Math.max(x, y, z), min = Math.min(x, y, z), d = max - min, l = (max + min) / 2;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    if (d) h = max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
    const swatch = `#${hex}`;
    return [
      { text: `rgb(${r}, ${g}, ${b})`, label: 'Color en RGB', swatch },
      { text: `hsl(${Math.round(h * 60)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`, label: 'Color en HSL', swatch },
    ];
  }

  function dates(q) {
    const m = q.match(/^dias\s+(hasta|desde|para)\s+(?:el\s+)?(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?$/);
    if (!m) return null;
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const [day, month] = [Number(m[2]), Number(m[3])];
    const at = (y) => Date.UTC(y, month - 1, day);
    let year = m[4] ? Number(m[4]) : now.getFullYear();
    // Sin año: la próxima vez que llegue la fecha, o la última que pasó
    if (!m[4] && m[1] !== 'desde' && at(year) < today) year++;
    if (!m[4] && m[1] === 'desde' && at(year) > today) year--;
    const target = new Date(at(year));
    if (target.getUTCDate() !== day || target.getUTCMonth() !== month - 1) return null;
    const diff = Math.round((target.getTime() - today) / 864e5);
    const n = Math.abs(diff);
    const when = diff === 0 ? 'Es hoy' : diff > 0 ? 'Faltan' : 'Han pasado';
    const shown = target.toLocaleDateString('es-ES', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return [{ text: `${format(n)} ${n === 1 ? 'día' : 'días'}`, label: `${when} · ${shown}` }];
  }

  // Calculadora con precedencia y paréntesis, sin eval
  function arithmetic(q) {
    const src = q.replace(/[x×]/g, '*').replace(/[÷:]/g, '/').replace(/−/g, '-').replace(/\*\*/g, '^');
    if (!/\d/.test(src) || !/[+\-*/^]/.test(src.replace(/^\s*-/, '')) || /[^\d\s.,+\-*/^()]/.test(src)) return null;
    const tokens = src.match(/\d[\d.,]*|[.,]\d+|[+\-*/^()]/g) || [];
    let i = 0;
    const peek = () => tokens[i];
    function sum() {
      let v = product();
      while (peek() === '+' || peek() === '-') v = tokens[i++] === '+' ? v + product() : v - product();
      return v;
    }
    function product() {
      let v = unary();
      while (peek() === '*' || peek() === '/') v = tokens[i++] === '*' ? v * unary() : v / unary();
      return v;
    }
    function unary() {
      if (peek() === '-') { i++; return -unary(); }
      if (peek() === '+') { i++; return unary(); }
      return power();
    }
    function power() {
      const base = atom();
      if (peek() !== '^') return base;
      i++;
      return base ** unary();
    }
    function atom() {
      const t = tokens[i++];
      if (t === '(') {
        const v = sum();
        if (tokens[i++] !== ')') throw new Error('paréntesis');
        return v;
      }
      if (t === undefined || !/\d/.test(t)) throw new Error('número');
      return toNumber(t);
    }
    try {
      const v = sum();
      if (i !== tokens.length || !Number.isFinite(v)) return null;
      return [{ value: v, label: 'Resultado' }];
    } catch (e) {
      return null;
    }
  }

  function solve(input) {
    const q = plain(String(input || '').trim()).replace(/\s+/g, ' ').replace(/€/g, '').replace(/=$/, '').trim();
    if (!q) return [];
    const found = color(q) || percent(q) || units(q) || dates(q) || arithmetic(q) || [];
    return found
      .filter((r) => r.text || Number.isFinite(r.value))
      .map((r) => {
        // 0.1 + 0.2 debe dar 0,3
        const text = r.text || format(Number(r.value.toPrecision(12))) + (r.unit ? ` ${r.unit}` : '');
        return { value: text, label: r.label, swatch: r.swatch };
      });
  }

  window.RMQuick = { solve, plain };
})();

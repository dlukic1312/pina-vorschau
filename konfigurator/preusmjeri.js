// The 3D configurator on the opening page replaces this one. It stays for browsers without WebGL (?klasik=1).
(() => {
  const q = new URLSearchParams(location.search), hash = location.hash;
  // Explicit classic/test views and deep links must not lose state on redirect.
  if (q.has('klasik') || q.has('test-upita') || q.has('ansicht') || hash) return;
  try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return; } catch { return; }
  const m = /^ma(0[1-9]|[12]\d|3[0-6])$/.exec(q.get('model') || '');
  location.replace('../#konfigurator' + (m ? '-' + m[0] : ''));
})();

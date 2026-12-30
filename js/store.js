// All personal data goes through here. js/sync.js copies it between devices.
const Store = (() => {
  const KEY = 'my-kitchen-v1';
  const now = Date.now();
  const fresh = () => ({ kitchen: { salt: now, blackpepper: now, oil: now, sugar: now, water: now }, dates: {}, shop: [], log: {}, mine: [], tips: [], items: [], lessons: [], extra: {}, draft: null, timers: [], sv: false });
  const valid = d => d && typeof d === 'object' && ['kitchen', 'log'].every(k => d[k] && typeof d[k] === 'object') && ['shop', 'mine'].every(k => Array.isArray(d[k])) && ['tips', 'items', 'lessons'].every(k => d[k] === undefined || Array.isArray(d[k]));
  let data = fresh();
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (valid(d)) data = { ...fresh(), ...d }; } catch { /* blocked or damaged storage: start fresh */ }
  return {
    get data() { return data; },
    save() { try { localStorage.setItem(KEY, JSON.stringify(data)); globalThis.syncChanged?.(); return true; } catch { return false; } },
    export() { return JSON.stringify(data, null, 1); },
    import(text) { const d = JSON.parse(text); if (!valid(d)) throw new Error('not a backup'); delete d.media; data = { ...fresh(), ...d }; return this.save(); },
  };
})();

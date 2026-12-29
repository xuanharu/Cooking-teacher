// Several timers at once. They store their end time, so a reload does not lose them.
const Timers = (() => {
  const box = document.getElementById('timers');
  const list = () => Store.data.timers;
  let audio;
  const fmt = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  const left = t => t.paused != null ? t.paused : (t.end - Date.now()) / 1000;
  function unlock() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { /* no sound available */ } }
  function beep() {
    navigator.vibrate?.([300, 150, 300]);
    if (!audio) return;
    [0, .25, .5].forEach((d, i) => { const o = audio.createOscillator(), g = audio.createGain(), s = audio.currentTime + d; o.frequency.value = [660, 784, 988][i]; g.gain.setValueAtTime(.25, s); g.gain.exponentialRampToValueAtTime(.001, s + .24); o.connect(g).connect(audio.destination); o.start(s); o.stop(s + .25); });
  }
  function draw() {
    box.replaceChildren(...list().map(t => {
      const d = document.createElement('div'); d.className = 'timer'; d.dataset.id = t.id;
      const n = document.createElement('span'); n.className = 'tname'; n.textContent = t.label;
      const c = document.createElement('strong'); c.setAttribute('role', 'timer');
      d.append(n, c);
      for (const [act, text, label] of [['tpause', t.paused != null ? 'Go' : 'Pause'], ['tplus', '+1 min'], ['tstop', 'Stop']].map(a => [...a, a[1] + ' ' + t.label])) {
        const b = document.createElement('button'); b.dataset.act = act; b.dataset.id = t.id; b.textContent = text; b.setAttribute('aria-label', label); d.append(b);
      }
      return d;
    }));
    document.body.classList.toggle('has-timers', list().length > 0);
    tick();
  }
  let last = 0;
  function tick() {
    let next = null, ringing = false;
    for (const t of list()) {
      const s = left(t), el = box.querySelector(`[data-id="${t.id}"]`);
      if (el) { el.querySelector('strong').textContent = s > 0 ? fmt(s) : 'Done!'; el.classList.toggle('done', s <= 0); }
      if (s <= 0) ringing = true; else if (t.paused == null && (next == null || s < next)) next = s;
    }
    if (ringing && Date.now() - last > 2500) { last = Date.now(); beep(); }
    document.title = ringing ? 'Timer done!' : next != null ? fmt(next) + ' · My Little Kitchen' : 'My Little Kitchen';
  }
  setInterval(tick, 500);
  return {
    draw,
    start(min, label) { unlock(); list().push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), label, end: Date.now() + min * 60000 }); Store.save(); draw(); },
    act(act, id) {
      unlock(); const i = list().findIndex(t => t.id === id), t = list()[i]; if (!t) return;
      if (act === 'tstop') list().splice(i, 1);
      if (act === 'tplus') { const s = Math.max(0, left(t)) + 60; if (t.paused != null) t.paused = s; else t.end = Date.now() + s * 1000; }
      if (act === 'tpause') { if (t.paused != null) { t.end = Date.now() + t.paused * 1000; delete t.paused; } else if (left(t) > 0) t.paused = left(t); }
      Store.save(); draw();
    },
  };
})();

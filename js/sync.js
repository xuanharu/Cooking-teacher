// Keeps laptop and phone the same, without a login page. The data sits in a secret gist (a small private file)
// on the owner's own GitHub account. The code (a GitHub token that may only touch gists) is saved in each browser,
// never in this folder and never in a backup.
const Sync = (() => {
  const API = 'https://api.github.com/gists', KEY = 'my-kitchen-sync', DATA_FILE = 'my-kitchen-data.json', MEDIA_FILE = 'my-kitchen-media.txt', MAX_FILE = 8e6;
  // conf = { token, gist, media, base: { path: hash } }. base is what both sides had after the last sync.
  let conf = null, busy = false, again = false, applying = false, timer, state = '', at = 0, skipped = 0;
  try { conf = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage blocked */ }
  const keepConf = () => { try { conf ? localStorage.setItem(KEY, JSON.stringify(conf)) : localStorage.removeItem(KEY); return true; } catch { return false; } };

  async function call(path, method = 'GET', body) {
    const r = await fetch(API + path, { method, cache: 'no-cache', headers: { Authorization: 'Bearer ' + conf.token, Accept: 'application/vnd.github+json', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
    if (!r.ok) throw Object.assign(new Error('GitHub ' + r.status), { status: r.status });
    return r.json();
  }
  const textOf = async f => { if (!f.truncated) return f.content; const r = await fetch(f.raw_url); if (!r.ok) throw new Error('file ' + r.status); return r.text(); };

  // ---- one flat list of { path: value }, so a change on each device to different things keeps both
  const MAPS = ['kitchen', 'dates', 'extra'], LISTS = ['shop', 'mine', 'tips', 'items', 'lessons'];
  const stable = v => Array.isArray(v) ? '[' + v.map(x => stable(x ?? null)).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join() + '}' : JSON.stringify(v);
  function hash(v) { if (v === undefined) return undefined; const s = stable(v); let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }
  function flat(d) {
    const o = new Map();
    for (const m of MAPS) for (const k in d[m] || {}) o.set(m + '/' + k, d[m][k]);
    for (const m of LISTS) for (const x of d[m] || []) o.set(m + '/' + (x.id || 'text:' + x.text), x);
    for (const id in d.log || {}) for (const n of d.log[id]) o.set('log/' + id + '/' + n.d, n);
    return o;
  }
  function unflat(o) {
    const d = { kitchen: {}, dates: {}, extra: {}, log: {}, shop: [], mine: [], tips: [], items: [], lessons: [] };
    for (const [p, v] of o) { const i = p.indexOf('/'), m = p.slice(0, i), k = p.slice(i + 1); if (m === 'log') (d.log[k.slice(0, k.lastIndexOf('/'))] ||= []).push(v); else if (LISTS.includes(m)) d[m].push(v); else d[m][k] = v; }
    for (const id in d.log) d.log[id].sort((a, b) => a.d - b.d);
    return d;
  }
  // Only one side changed: take that side. Both changed the same thing: this device wins. First meeting: keep everything.
  function merge(mine, theirs, base) {
    const out = new Map(), pick = p => { const l = mine.get(p), r = theirs.get(p); return base ? (hash(l) === base[p] ? r : l) : r ?? l; };
    for (const p of [...[...theirs.keys()].filter(p => !mine.has(p)), ...mine.keys()]) { const v = pick(p); if (v !== undefined) out.set(p, v); }
    return out;
  }
  const hashes = o => Object.fromEntries([...o].map(([p, v]) => [p, hash(v)]));
  const same = (a, b) => { const x = hashes(a), y = hashes(b), k = Object.keys(x); return k.length === Object.keys(y).length && k.every(p => x[p] === y[p]); };

  // ---- one round
  async function findGists() {
    const all = []; for (let p = 1; p < 11; p++) { const l = await call(`?per_page=100&page=${p}`); all.push(...l); if (l.length < 100) break; }
    const oldest = f => all.filter(g => g.files[f]).sort((a, b) => a.created_at < b.created_at ? -1 : 1)[0]?.id;
    const make = async (f, content) => (await call('', 'POST', { description: 'My Little Kitchen (made by the site, do not delete)', public: false, files: { [f]: { content } } })).id;
    conf.gist = oldest(DATA_FILE) || await make(DATA_FILE, '{}');
    conf.media = oldest(MEDIA_FILE) || await make(MEDIA_FILE, 'Pictures and videos of My Little Kitchen');
    keepConf();
  }
  // do not swap the page while something is being written or a word is open
  const occupied = () => sheet.open || !!ed || ['new', 'write', 'item', 'tip', 'cook'].includes(location.hash.split('/')[1]) || document.activeElement?.matches?.('textarea,select,input:not([type=checkbox],[type=radio],[type=file])');

  async function round() {
    if (!conf.gist || !conf.media) await findGists();
    const f = (await call('/' + conf.gist)).files[DATA_FILE], theirs = flat(f ? JSON.parse(await textOf(f)) : {});
    if (!conf) return;
    const mine = flat(Store.data), all = merge(mine, theirs, conf.base), incoming = !same(all, mine);
    if (incoming && occupied()) { state = 'wait'; later(4000); return; }
    if (incoming) {
      const old = {}; for (const k of [...MAPS, ...LISTS, 'log']) old[k] = Store.data[k];
      Object.assign(Store.data, unflat(all)); sync();
      applying = true; const ok = Store.save(); applying = false;
      if (!ok) { Object.assign(Store.data, old); sync(); throw Object.assign(new Error('full'), { full: true }); }
      render(true);
    }
    if (!same(all, theirs)) await call('/' + conf.gist, 'PATCH', { files: { [DATA_FILE]: { content: JSON.stringify(unflat(all)) } } });
    if (!conf) return;
    conf.base = hashes(all); keepConf();
    await media(JSON.stringify(unflat(all)));
    if (conf) { state = 'ok'; at = Date.now(); }
  }
  // pictures and videos: each one is its own file, sent once
  async function media(text) {
    const need = [...new Set(text.match(/"id":"m[a-z0-9]{12,}"/g) || [])].map(x => x.slice(6, -1)).filter(id => !/^my/.test(id));
    if (!need.length) return;
    const here = new Set(await Media.ids()), sent = new Set(conf.sent || []), up = need.filter(id => here.has(id) && !sent.has(id)), down = need.filter(id => !here.has(id));
    skipped = 0; if (!up.length && !down.length) return;
    const files = (await call('/' + conf.media)).files; let got = 0;
    for (const id of up) {
      if (!files[id + '.txt']) { const d = await Media.data(id); if (!d) continue; if (d.length > MAX_FILE) { skipped++; continue; } await call('/' + conf.media, 'PATCH', { files: { [id + '.txt']: { content: d } } }); }
      if (!conf) return; sent.add(id); conf.sent = [...sent]; keepConf();
    }
    for (const id of down) if (files[id + '.txt']) { await Media.restore([{ id, data: await textOf(files[id + '.txt']) }]); got++; }
    if (got && !occupied()) render(true);
  }

  async function run() {
    if (!conf || applying) return;
    if (busy) { again = true; return; }
    busy = true; clearTimeout(timer); const was = state;
    try { await round(); } catch (e) {
      if (e.status === 404 && conf) { conf.gist = conf.media = null; conf.base = null; conf.sent = []; keepConf(); if (was !== 'gone') { state = 'gone'; later(1000); } else state = 'denied'; }
      else state = e.status === 401 ? 'denied' : e.status === 403 ? 'denied' : e.full ? 'full' : 'offline';
      if (state === 'denied' && was !== 'denied') toast('Sync stopped. Connect again on the Kitchen page.');
    }
    busy = false; paint(); if (again) { again = false; later(500); }
  }
  const later = (ms = 1500) => { if (!conf || applying) return; clearTimeout(timer); timer = setTimeout(run, ms); };

  async function connect(token) {
    token = token.trim(); if (!/^[\w-]{20,255}$/.test(token)) return toast('That does not look like a GitHub code.');
    const old = conf; conf = { token }; state = '';
    try { await findGists(); } catch (e) { conf = old; keepConf(); return toast(e.status ? 'GitHub did not accept that code. Check that "gist" is ticked.' : 'No connection. Try again.'); }
    if (!keepConf()) { conf = null; return toast('This browser does not allow saving.'); }
    await run(); location.hash = '#/kitchen'; render(true); if (state === 'ok') toast('Connected. Your devices now stay the same.');
  }

  // ---- what the page shows
  const says = () => ({ ok: `Up to date${at ? ' at ' + new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : ''}.`, wait: 'New changes will show when you finish writing.', offline: 'No connection. Your changes are safe here and go out later.', denied: 'The code no longer works. Disconnect, then connect again with a new code.', full: 'This browser has no space left for the changes.' }[state] || 'Checking…') + (skipped ? ` ${skipped} large ${skipped === 1 ? 'video stays' : 'videos stay'} on this device only.` : '');
  const paint = () => { const e = document.getElementById('syncsays'); if (e) e.textContent = says(); };
  const web = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[)/.test(location.hostname);
  const joinLink = () => location.href.split('#')[0] + '#/join/' + conf.token;
  const form = '<form data-form="sync" class="inline"><label>Code<input name="token" type="password" required autocomplete="off" placeholder="ghp_…"></label><button class="btn">Connect</button></form>';
  function panel() {
    if (!conf) return `<section class="backup" id="sync"><h2>Same on laptop and phone</h2><p>Connect each device once. After that, changes travel by themselves.</p>
      <ol class="how"><li><a href="https://github.com/settings/tokens/new?scopes=gist&description=My%20Little%20Kitchen" target="_blank" rel="noopener">Make a code on GitHub</a>. Only "gist" should be ticked. Set Expiration to "No expiration", then press Generate token.</li><li>Copy the code and paste it here.</li></ol>${form}</section>`;
    const q = web ? qr(joinLink()) : '';
    return `<section class="backup" id="sync"><h2>Same on laptop and phone</h2><p id="syncsays" role="status">${says()}</p>
      <details><summary>Connect another device</summary>${q ? `<p>Point the phone camera at this, open the link and press Connect.</p>${q}` : ''}<p>${q ? 'Or open' : 'Open'} this site on the other device, go to Kitchen and paste the same code there.</p><button class="btn line" data-act="synccopy">Copy the code</button><p class="note">Keep the code private. It opens your kitchen data and the gists on your GitHub account.</p></details>
      <div class="row"><button class="btn line" data-act="syncnow">Sync now</button><button class="link" data-act="syncoff">Disconnect this device</button></div></section>`;
  }
  let invite = '';
  function join(token) { if (token) { invite = token; history.replaceState(null, '', location.pathname + location.search + '#/join'); } return invite ? '<div class="none"><img src="images/ui/empty.webp" alt="" width="400" height="280"><h1>Connect this device?</h1><p>Your kitchen, recipes and tips will be the same here and on your other device. Only continue if you made this link yourself.</p><button class="btn big" data-act="syncjoin">Connect</button></div>' : pages.lost(); }

  // Small QR maker: version 5, level L, up to 106 characters
  function qr(s) {
    const b = [...new TextEncoder().encode(s)]; if (b.length > 106) return '';
    const N = 37, bits = [], push = (v, n) => { while (n--) bits.push(v >> n & 1); };
    push(4, 4); push(b.length, 8); b.forEach(x => push(x, 8)); push(0, 4);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0; cw.length < 108; p ^= 1) cw.push(p ? 17 : 236);
    const ex = [], lg = []; for (let i = 0, x = 1; i < 255; i++) { ex[i] = x; lg[x] = i; x <<= 1; if (x > 255) x ^= 285; }
    const mul = (x, y) => x && y ? ex[(lg[x] + lg[y]) % 255] : 0;
    let g = [1]; for (let i = 0; i < 26; i++) { const n = [...g, 0]; g.forEach((c, j) => n[j + 1] ^= mul(c, ex[i])); g = n; }
    const rem = [...cw, ...Array(26).fill(0)]; for (let i = 0; i < 108; i++) { const c = rem[i]; if (c) g.forEach((v, j) => rem[i + j] ^= mul(v, c)); }
    const all = [...cw, ...rem.slice(108)], m = Array.from({ length: N }, () => Array(N).fill(null)), set = (r, c, v) => { if (r >= 0 && c >= 0 && r < N && c < N) m[r][c] = v ? 1 : 0; };
    for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const d = Math.max(Math.abs(i - 3), Math.abs(j - 3)); set(r + i, c + j, d !== 2 && d < 4); }
    for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(30 + i, 30 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
    for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const F = [...'111011111000100'].map(Number); // level L, mask 0
    [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]].forEach(([r, c], i) => set(r, c, F[i]));
    F.forEach((v, i) => i < 7 ? set(N - 1 - i, 8, v) : set(8, N - 15 + i, v)); set(N - 8, 8, 1);
    let k = 0, up = true; for (let c = N - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const x of [c, c - 1]) if (m[r][x] === null) { const v = k < 1072 ? all[k >> 3] >> 7 - k % 8 & 1 : 0; k++; m[r][x] = v ^ ((r + x) % 2 === 0); } } up = !up; }
    return `<svg class="qr" viewBox="-4 -4 45 45" role="img" aria-label="QR code that connects your phone" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h45v45H-4z"/><path d="${m.map((l, r) => l.map((v, c) => v ? `M${c} ${r}h1v1h-1z` : '').join('')).join('')}"/></svg>`;
  }

  return {
    panel, join, changed: () => later(), qr,
    forms: { sync(f) { connect(f.get('token')); } },
    acts: {
      syncnow() { state = ''; paint(); run(); },
      syncjoin(d, el) { el.disabled = true; connect(invite).finally(() => { el.disabled = false; }); },
      async synccopy() { try { await navigator.clipboard.writeText(conf.token); toast('Code copied'); } catch { toast('This browser did not allow copying.'); } },
      syncoff(d, el) { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Tap again to disconnect'; return; } conf = null; keepConf(); clearTimeout(timer); render(true); toast('Disconnected. Your data is still here.'); },
    },
    start() {
      run();
      setInterval(() => { if (!document.hidden) run(); }, 20000);
      document.addEventListener('visibilitychange', () => run()); // coming back: fetch. leaving: send what is waiting
      addEventListener('online', () => run());
    },
  };
})();

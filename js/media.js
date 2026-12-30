// The user's pictures and videos. They live in IndexedDB, because videos are too big for localStorage.
// Everywhere else only a small reference is kept:
//   {k:'img'|'vid', id}  a saved file      {k:'yt'|'vimeo', id}  an online video      {k:'url', url}  a link to a video file
const Media = (() => {
  const MAX_VIDEO = 100e6, urls = new Map();
  let opening;
  const open = () => opening ||= new Promise((ok, no) => {
    const q = indexedDB.open('my-kitchen-media', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('files', { keyPath: 'id' });
    q.onsuccess = () => ok(q.result); q.onerror = () => { opening = null; no(q.error); };
  });
  const run = async (mode, fn) => { const db = await open(); return new Promise((ok, no) => { const t = db.transaction('files', mode), q = fn(t.objectStore('files')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); };
  const newId = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const put = rec => run('readwrite', s => s.put(rec));
  const get = id => run('readonly', s => s.get(id));

  async function shrink(file) {
    if (file.type === 'image/gif') return file;
    const b = await createImageBitmap(file), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    return new Promise((ok, no) => c.toBlob(r => r ? ok(r) : no(new Error('image')), 'image/jpeg', .82));
  }
  const playable = file => new Promise(ok => { const v = document.createElement('video'), u = URL.createObjectURL(file), end = r => { clearTimeout(t); URL.revokeObjectURL(u); ok(r); }, t = setTimeout(() => end(true), 8000); v.preload = 'metadata'; v.onloadedmetadata = () => end(true); v.onerror = () => end(false); v.src = u; });

  // returns a reference, or throws an Error whose message can be shown to the user
  async function add(file) {
    const video = file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(file.name || '');
    let blob;
    if (video) {
      if (file.size > MAX_VIDEO) throw new Error('That video is over 100 MB. Trim it, or put it on YouTube and paste the link.');
      if (!await playable(file)) throw new Error('This browser cannot play that video. Try an MP4 file.');
      blob = file;
    } else { try { blob = await shrink(file); } catch { throw new Error('Could not read that picture. Try a JPG or PNG.'); } }
    const id = newId();
    try { await put({ id, blob, at: Date.now() }); } catch { throw new Error('Not saved: there is no space left in this browser.'); }
    navigator.storage?.persist?.().catch(() => {});
    return { k: video ? 'vid' : 'img', id };
  }
  function link(text) {
    let u; try { u = new URL(text.trim()); } catch { return null; }
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.replace(/^(www|m)\./, '');
    if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const id = host === 'youtu.be' ? u.pathname.slice(1).split('/')[0] : u.searchParams.get('v') || (/^\/(shorts|embed|live)\/([\w-]+)/.exec(u.pathname) || [])[2];
      return /^[\w-]{6,20}$/.test(id || '') ? { k: 'yt', id } : null;
    }
    if (host.endsWith('vimeo.com')) { const id = (/(\d{5,})/.exec(u.pathname) || [])[1]; return id ? { k: 'vimeo', id } : null; }
    return /\.(mp4|webm|m4v)$/i.test(u.pathname) ? { k: 'url', url: u.href } : null;
  }
  // YouTube refuses to play inside a page opened as a plain file, so show a link there
  const online = location.protocol.startsWith('http');
  function html(m) {
    if (m.k === 'img' && /^m\w+$/.test(m.id)) return `<button type="button" class="shot" data-act="zoom" aria-label="Make the picture bigger"><img data-media="${m.id}" alt=""></button>`;
    if (m.k === 'vid' && /^m\w+$/.test(m.id)) return `<video data-media="${m.id}" controls playsinline preload="metadata"></video>`;
    if (m.k === 'url' && /^https:\/\//.test(m.url)) return `<video src="${esc(m.url)}" controls playsinline preload="metadata"></video>`;
    if ((m.k === 'yt' || m.k === 'vimeo') && /^[\w-]+$/.test(m.id)) {
      const yt = m.k === 'yt', page = yt ? 'https://www.youtube.com/watch?v=' + m.id : 'https://vimeo.com/' + m.id;
      return `<div class="online">${online ? `<iframe src="${yt ? 'https://www.youtube-nocookie.com/embed/' : 'https://player.vimeo.com/video/'}${m.id}" title="Video" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" allow="fullscreen; picture-in-picture; encrypted-media"></iframe>` : ''}<a href="${page}" target="_blank" rel="noopener">Watch on ${yt ? 'YouTube' : 'Vimeo'}</a></div>`;
    }
    return '';
  }
  async function urlOf(id) { if (!urls.has(id)) { const r = await get(id); if (!r) return null; if (!urls.has(id)) urls.set(id, URL.createObjectURL(r.blob)); } return urls.get(id); }
  // fill in the pictures and videos that html() left empty
  function show(root = document) {
    root.querySelectorAll('[data-media]:not([src])').forEach(async e => {
      let u = null; try { u = await urlOf(e.dataset.media); } catch { /* storage blocked */ }
      if (u) e.src = u; else (e.closest('.shot') || e).replaceWith(Object.assign(document.createElement('p'), { className: 'note', textContent: 'This picture or video is not saved in this browser.' }));
    });
  }
  const toData = blob => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => no(f.error); f.readAsDataURL(blob); });
  return {
    add, link, html, show,
    ids: () => run('readonly', s => s.getAllKeys()),
    async data(id) { const r = await get(id); return r && toData(r.blob); },
    // files used in `text` as backup records. Stops at 250 MB, so the backup can still be opened again.
    async backup(text) {
      const out = []; let size = 0, left = 0;
      const ids = (await run('readonly', s => s.getAllKeys())).filter(id => text.includes(id));
      for (const id of ids) { const r = await get(id); if (size + r.blob.size > 250e6) { left++; continue; } size += r.blob.size; out.push(JSON.stringify({ id, data: await toData(r.blob) })); }
      return { out, left };
    },
    async restore(list) { for (const f of list) if (/^m\w+$/.test(f?.id) && /^data:(image|video)\//.test(f.data)) await put({ id: f.id, blob: await (await fetch(f.data)).blob(), at: Date.now() }); },
    // remove files nothing points to any more. A day of grace protects work in another tab.
    async clean(text) { try { const all = await run('readonly', s => s.getAllKeys()); for (const id of all) if (!text.includes(id)) { const r = await get(id); if (r && Date.now() - r.at > 864e5) await run('readwrite', s => s.delete(id)); } } catch { /* nothing to clean */ } },
  };
})();

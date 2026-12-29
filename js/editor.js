// Writing recipes and lessons with blocks, and the # picker for ingredients.
// `ed` is the page being written: {kind, id, f: form fields, blocks: [...]}. It is saved as a draft while you type.
let ed = null, draftTimer;
const BLOCKS = { heading: 'Heading', text: 'Text', picture: 'Picture', gallery: 'Gallery', video: 'Video', steps: 'Numbered steps', foods: 'Ingredients', tip: 'Tip box' };
const blockArt = { heading: 'lemon', text: 'pasta', picture: 'tomato', gallery: 'strawberry', video: 'heatmedium', steps: 'cutslice', foods: 'carrot', tip: 'garlic' };
const HASH_HELP = 'Type # and a name in English or Swedish to add an ingredient with its picture.';

// ---- # names. Typed as "#gul lök", stored as [[onion|gul lök]] so a later rename does not break it.
const foldKeep = s => s.toLowerCase().replace(/./gu, c => c.normalize('NFD')[0]);
function toIds(text) {
  text = text.normalize('NFC');
  return text.replace(/#(?=\p{L})/gu, '\u0001').split('\u0001').map((part, i) => {
    if (!i) return part;
    const f = foldKeep(part), hit = names.find(([n]) => f.startsWith(n) && /^(e?s)?($|[^a-z0-9])/.test(f.slice(n.length)));
    if (!hit) return '#' + part;
    const len = hit[0].length + /^(e?s(?![a-z0-9]))?/.exec(f.slice(hit[0].length))[0].length, word = part.slice(0, len);
    return `[[${hit[1]}${/[|\]]/.test(word) ? '' : '|' + word}]]` + part.slice(len);
  }).join('');
}
const fromIds = text => String(text || '').replace(/\[\[(\w+)(?:\|([^\]]+))?\]\]/g, (m, id, w) => IT[id] ? '#' + (w && toIds('#' + w).startsWith(`[[${id}`) ? w : IT[id].en) : w || '');
const idsIn = text => [...new Set([...String(text || '').matchAll(/\[\[(\w+)/g)].map(m => m[1]).filter(id => IT[id]))];
const picsIn = text => { const ids = idsIn(text); return ids.length ? `<div class="pics">${ids.map(id => pic(id, '', IT[id].en)).join('')}</div>` : ''; };

// ---- reading
const mediaHtml = list => (list || []).map(m => Media.html(m)).join('');
function blockHtml(b) {
  const t = b.t || '', lines = t.split('\n').filter(s => s.trim());
  switch (b.type) {
    case 'heading': return `<h2>${esc(t)}</h2>`;
    case 'text': return `<p class="free">${rich(t)}</p>${picsIn(t)}`;
    case 'tip': return `<p class="tip free">${rich(t)}</p>${picsIn(t)}`;
    case 'steps': return `<ol class="steps">${lines.map(s => `<li><p>${rich(s)}</p>${picsIn(s)}</li>`).join('')}</ol>`;
    case 'foods': return `<div class="foods">${(b.ids || []).filter(id => IT[id]).map(id => `<button type="button" class="jar" data-act="term" data-id="${id}">${pic(id)}<span>${esc(cap(name(id)))}</span></button>`).join('')}</div>`;
    case 'gallery': return `<div class="gallery">${mediaHtml(b.media)}</div>`;
    case 'picture': case 'video': return b.media?.length ? `<figure class="mine">${mediaHtml(b.media)}${t ? `<figcaption>${rich(t)}</figcaption>` : ''}</figure>` : '';
    default: return '';
  }
}
const lessonCover = l => { const m = l.blocks.filter(b => b.type === 'picture' || b.type === 'gallery').flatMap(b => b.media || []).find(m => m.k === 'img'); return m && /^m\w+$/.test(m.id) ? `<img data-media="${m.id}" alt="" width="800" height="560">` : '<img src="images/lessons/mytips.webp" alt="" width="800" height="560">'; };

// buttons to add a file or a link. `to` is "ed:<block>" or "step:<recipe>:<step>"
const adder = (to, { image = true, video = true, many = true } = {}) => `<div class="adder"><label class="btn line">${image && video ? 'Add picture or video' : video ? 'Choose a video' : many ? 'Add pictures' : 'Choose a picture'}<input type="file" class="hide" data-to="${to}" accept="${[image && 'image/*', video && 'video/*'].filter(Boolean).join(',')}" ${many ? 'multiple' : ''}></label>${video ? `<details><summary>Use a video link</summary><div class="inline"><label>YouTube, Vimeo or .mp4 link<input type="url" class="linkbox" placeholder="https://youtu.be/..."></label><button type="button" class="btn" data-act="addlink" data-to="${to}">Add</button></div></details>` : ''}</div>`;
const thumbs = (list, to) => list?.length ? `<div class="thumbs">${list.map((m, i) => `<div>${Media.html(m)}<button type="button" class="link" data-act="dropmedia" data-to="${to}" data-n="${i}">Remove</button></div>`).join('')}</div>` : '';

// ---- where added files go
function target(to) {
  const [kind, a, b] = to.split(':');
  if (kind === 'ed') { const block = ed?.blocks[+a]; return block && { list: () => block.media ||= [], one: ['picture', 'video'].includes(block.type), done: () => { keepDraft(); drawBlocks(); } }; }
  const r = find(a); if (!r?.steps[+b]) return null;
  return { list: () => r.mine ? r.steps[+b].media ||= [] : (D().extra[a] ||= {})[+b] ||= [], done: () => { save(); render(true); } };
}
async function receiveFiles(input) {
  const files = [...input.files], t = target(input.dataset.to); input.value = ''; if (!files.length || !t) return;
  toast(files.length > 1 ? `Adding ${files.length} files…` : 'Adding…');
  const got = []; let bad = '';
  for (const f of files) try { got.push(await Media.add(f)); } catch (e) { bad = e.message; }
  if (got.length) { const l = t.list(); if (t.one) l.length = 0; l.push(...got); t.done(); }
  toast(bad || (got.length > 1 ? `${got.length} files added` : 'Added'));
}

// ---- writing
const blank = type => type === 'foods' ? { type, ids: [] } : ['picture', 'gallery', 'video'].includes(type) ? { type, t: '', media: [] } : { type, t: '' };
function keepDraft() { clearTimeout(draftTimer); draftTimer = setTimeout(flushDraft, 500); }
function flushDraft() { clearTimeout(draftTimer); if (ed) { D().draft = ed; if (!Store.save()) toast('The draft could not be saved. Storage is full.'); } }
function dropDraft() { clearTimeout(draftTimer); ed = null; D().draft = null; Store.save(); }
function openEditor(kind, id, make) {
  const same = d => d && d.kind === kind && d.id === (id || '') && Array.isArray(d.blocks) && d.f;
  if (same(ed)) return false;
  if (same(D().draft)) { ed = D().draft; return true; }
  ed = { kind, id: id || '', ...make() }; return false;
}
function blockEdit(b, i) {
  const n = ed.blocks.length, step = b.type === 'step', title = step ? `Step ${i + 1}` : BLOCKS[b.type] || b.type, to = 'ed:' + i;
  const area = (rows, ph, hash = true) => `<textarea data-b="${i}" rows="${rows}" ${hash ? 'data-hash' : ''} maxlength="6000" aria-label="${title}" placeholder="${ph}">${esc(b.t)}</textarea>`;
  const caption = `<input data-b="${i}" data-hash maxlength="200" aria-label="Caption" placeholder="Caption, if you want one" value="${esc(b.t)}">`;
  const body = {
    step: () => area(3, i ? 'Fry the #onion for 5 min.' : 'Chop the #onion and #morot.') + thumbs(b.media, to) + adder(to),
    heading: () => `<input data-b="${i}" maxlength="100" aria-label="Heading" placeholder="Why it works" value="${esc(b.t)}">`,
    text: () => area(4, 'Write here. #ginger shows a picture of ginger.'), tip: () => area(2, 'One thing worth remembering.'),
    steps: () => area(4, 'One step per line.'),
    picture: () => thumbs(b.media, to) + adder(to, { video: false, many: false }) + (b.media?.length ? caption : ''),
    gallery: () => thumbs(b.media, to) + adder(to, { video: false }),
    video: () => thumbs(b.media, to) + adder(to, { image: false, many: false }) + (b.media?.length ? caption : ''),
    foods: () => `<div class="foods">${(b.ids || []).filter(id => IT[id]).map(id => `<div class="jar">${pic(id)}<span>${esc(cap(name(id)))}</span><button type="button" class="link" data-act="dropfood" data-b="${i}" data-id="${id}" aria-label="Remove ${esc(name(id))}">Remove</button></div>`).join('')}</div><input data-foodbox="${i}" data-hash aria-label="Add an ingredient" placeholder="Type a name, such as #lök">`,
  }[b.type]?.() || '';
  return `<section class="block" data-i="${i}"><div class="bar"><b>${title}</b><button type="button" data-act="moveblock" data-b="${i}" data-d="-1" ${i ? '' : 'disabled'} aria-label="Move ${title} up">Up</button><button type="button" data-act="moveblock" data-b="${i}" data-d="1" ${i < n - 1 ? '' : 'disabled'} aria-label="Move ${title} down">Down</button><button type="button" data-act="dropblock" data-b="${i}" aria-label="Delete ${title}">Delete</button></div>${body}</section>`;
}
function drawBlocks() { const box = $('#blocks'); if (!box || !ed) return; box.innerHTML = ed.blocks.map(blockEdit).join(''); Media.show(box); }
const draftNote = back => back ? '<p class="tip">Your unsaved draft is back. <button type="button" class="link" data-act="discard">Start over</button></p>' : '';

function editRecipe(id) {
  const r = id ? D().mine.find(x => x.id === id) : null; if (id && !r) return pages.lost();
  const back = openEditor('recipe', id, () => ({ f: { name: r?.name || '', min: r?.min || 30, serves: r?.serves || 2, ing: r ? r.ing.map(i => i[3]).join('\n') : '' }, photo: r?.photo || null, blocks: r ? r.steps.map(s => ({ type: 'step', t: fromIds(s.t), media: [...(s.media || [])] })) : [{ type: 'step', t: '', media: [] }] }));
  const f = ed.f; photo = ed.photo;
  return strip('red', r ? 'Edit recipe' : 'Add a recipe') + draftNote(back) + `<form data-form="recipe" class="form editor"><label>Name<input name="name" required maxlength="80" value="${esc(f.name)}" placeholder="Mum's chicken soup"></label>
    <div class="two"><label>Minutes<input name="min" type="number" min="1" max="1440" required value="${esc(f.min)}"></label><label>People<input name="serves" type="number" min="1" max="20" required value="${esc(f.serves)}"></label></div>
    <label>Photo of the dish<input type="file" id="photo" accept="image/*"></label><img id="preview" alt="Your photo" ${photo ? `src="${esc(photo)}"` : 'hidden'}>
    <label>Ingredients, one per line<textarea name="ing" rows="6" required placeholder="300 g chicken thigh fillet&#10;2 carrots&#10;1 gul lök">${esc(f.ing)}</textarea><small>Known ingredients get a picture and a Swedish name.</small></label>
    <div><h2>Steps</h2><p class="note">${HASH_HELP} Write a time such as "20 min" and the step gets a timer.</p><div id="blocks">${ed.blocks.map(blockEdit).join('')}</div><button type="button" class="btn line" data-act="addblock" data-type="step">Add a step</button></div>
    <div class="row"><button class="btn big">Save recipe</button><button type="button" class="link" data-act="discard" data-leave="${r ? 'recipe/' + id : 'recipes'}">Cancel</button></div></form>`;
}
function editLesson(id) {
  const l = id ? D().lessons.find(x => x.id === id) : null; if (id && !l) return pages.lost();
  const back = openEditor('lesson', id, () => ({ f: { name: l?.name || '', sum: l?.sum || '' }, blocks: l ? l.blocks.map(b => ({ ...b, ...(b.t != null ? { t: fromIds(b.t) } : {}), ...(b.media ? { media: [...b.media] } : {}), ...(b.ids ? { ids: [...b.ids] } : {}) })) : [{ type: 'text', t: '' }] }));
  return strip('green', l ? 'Edit lesson' : 'Write a lesson', 'Build it from blocks. Add them in any order and move them later.') + draftNote(back) + `<form data-form="lesson" class="form editor"><label>Title<input name="name" required maxlength="80" value="${esc(ed.f.name)}" placeholder="How to fold dumplings"></label>
    <label>Short description<input name="sum" maxlength="140" value="${esc(ed.f.sum)}" placeholder="Three folds that hold together."></label>
    <div id="write"><p class="note">${HASH_HELP}</p><div id="blocks">${ed.blocks.map(blockEdit).join('')}</div>
    <h2>Add a block</h2><div class="palette">${Object.entries(BLOCKS).map(([k, t]) => `<button type="button" data-act="addblock" data-type="${k}">${pic(blockArt[k])}${t}</button>`).join('')}</div></div><div id="look" class="lesson" hidden></div>
    <div class="row"><button class="btn big">Save lesson</button><button type="button" class="btn line big" data-act="preview" aria-pressed="false">Preview</button><button type="button" class="link" data-act="discard" data-leave="${l ? 'lesson/' + id : 'learn'}">Cancel</button></div></form>`;
}
// blocks as they are saved: # turned into links to ingredients, empty ones left out
const cleanBlocks = () => ed.blocks.map(b => b.t != null && b.type !== 'heading' ? { ...b, t: toIds(b.t.trim()) } : { ...b }).filter(b => b.t?.trim() || b.media?.length || b.ids?.length).filter(b => !['picture', 'video', 'gallery'].includes(b.type) || b.media?.length);

const editActs = {
  addblock(d) { ed.blocks.push(d.type === 'step' ? { type: 'step', t: '', media: [] } : blank(d.type)); keepDraft(); drawBlocks(); const e = $('#blocks').lastElementChild; e.scrollIntoView({ block: 'center' }); $('textarea,input:not([type=file]),.btn', e)?.focus({ preventScroll: true }); },
  moveblock(d) { const i = +d.b, j = i + +d.d; if (j < 0 || j >= ed.blocks.length) return; [ed.blocks[i], ed.blocks[j]] = [ed.blocks[j], ed.blocks[i]]; keepDraft(); drawBlocks(); const e = $(`.block[data-i="${j}"]`); e.scrollIntoView({ block: 'nearest' }); ($(`[data-d="${d.d}"]:not(:disabled)`, e) || $('[data-act=moveblock]:not(:disabled)', e))?.focus({ preventScroll: true }); },
  dropblock(d, el) { const b = ed.blocks[+d.b]; if ((b.t?.trim() || b.media?.length || b.ids?.length) && !el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Sure?'; return; } ed.blocks.splice(+d.b, 1); keepDraft(); drawBlocks(); $('[data-act=addblock]')?.focus({ preventScroll: true }); },
  dropfood(d) { const b = ed.blocks[+d.b]; b.ids = b.ids.filter(x => x !== d.id); keepDraft(); drawBlocks(); },
  dropmedia(d, el) { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Tap again'; return; } const t = target(d.to); if (t) { t.list().splice(+d.n, 1); t.done(); } },
  addlink(d, el) { const box = $('.linkbox', el.closest('.adder')), m = Media.link(box.value), t = target(d.to); if (!m) { toast('Paste a full YouTube, Vimeo or .mp4 link that starts with https.'); box.focus(); return; } const l = t.list(); if (t.one) l.length = 0; l.push(m); t.done(); toast('Video added'); },
  discard(d) { dropDraft(); if (d.leave) location.hash = '#/' + d.leave; else render(); },
  preview(d, el) { const on = $('#look').hidden; $('#look').hidden = !on; $('#write').hidden = on; el.textContent = on ? 'Keep writing' : 'Preview'; el.setAttribute('aria-pressed', on); if (on) { $('#look').innerHTML = cleanBlocks().map(blockHtml).join('') || '<p class="note">Nothing to show yet.</p>'; Media.show($('#look')); } },
  zoom(d, el) { const img = $('img', el); if (!img?.src) return; sheet.innerHTML = `<img class="zoomed" src="${esc(img.src)}" alt=""><button class="btn line" data-act="close">Close</button>`; if (!sheet.open) sheet.showModal(); },
  dellesson(d, el) { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Tap again to delete'; return; } D().lessons = D().lessons.filter(l => l.id !== d.id); save(); location.hash = '#/learn'; toast('Lesson deleted'); },
};
const editForms = {
  lesson(f) {
    const blocks = cleanBlocks(); if (!blocks.length) return toast('Add some text, a picture or a video first.');
    const l = { id: ed.id || 'les' + Date.now().toString(36), mine: true, name: f.get('name').trim(), sum: f.get('sum').trim(), blocks }, old = D().lessons;
    if (!l.name) return toast('Give your lesson a title.');
    D().lessons = old.some(x => x.id === l.id) ? old.map(x => x.id === l.id ? l : x) : [l, ...old];
    if (!Store.save()) { D().lessons = old; return toast('Not saved: storage is full.'); }
    dropDraft(); location.hash = '#/lesson/' + l.id; toast('Lesson saved');
  },
  recipe(f) {
    const ing = f.get('ing').split('\n').map(s => s.trim().replace(/#(?=\p{L})/gu, '')).filter(Boolean), steps = cleanBlocks(), id = ed.id || 'my-' + Date.now().toString(36);
    if (!ing.length || !steps.length) return toast('Add at least one ingredient and one step.');
    const r = { id, mine: true, name: f.get('name').trim(), min: +f.get('min'), serves: +f.get('serves'), level: 0, photo: ed.photo, ing: ing.map(l => [match(l), 0, '', l]),
      steps: steps.map(({ t, media }) => { const m = t.match(/(\d+)\s*min/i); return { t, media, ...(m && +m[1] ? { min: +m[1] } : {}) }; }) };
    const old = D().mine; D().mine = old.some(x => x.id === id) ? old.map(x => x.id === id ? r : x) : [r, ...old];
    if (!Store.save()) { D().mine = old; return toast('Not saved: storage is full. Try without the photo.'); }
    dropDraft(); location.hash = '#/recipe/' + id; toast('Recipe saved');
  },
};

// ---- the # picker: a row of pictures under the box you type in
const picker = { el: null, box: null, at: -1, picked: null, i: 0 };
function closePicker() { picker.el?.remove(); picker.el = null; picker.box?.removeAttribute('aria-expanded'); }
function updatePicker(box) {
  const food = box.dataset.foodbox != null, before = box.value.slice(0, box.selectionStart).normalize('NFC');
  const m = /#([^#\n]{0,30})$/.exec(before), at = m ? m.index : food ? 0 : -1, raw = m ? m[1] : food ? before : null;
  closePicker(); if (raw == null || (!m && !raw.trim()) || (picker.picked?.box === box && picker.picked.at === at && before.length > at + 1 && before.startsWith(picker.picked.text))) return;
  picker.picked = null;
  const q = foldKeep(raw), hits = [];
  for (const i of Object.values(IT)) {
    const en = foldKeep(i.en), sv = foldKeep(i.sv), score = sv.startsWith(q) || en.startsWith(q) ? 0 : q.length > 1 && (en.includes(' ' + q) || sv.includes(q)) ? 1 : -1;
    if (score >= 0) hits.push({ id: i.id, s: score * 1000 + (has(i.id) ? 0 : 100) + en.length, word: !en.startsWith(q) && (sv.startsWith(q) || sv.includes(q)) ? i.sv : i.en });
  }
  if (!hits.length) return;
  hits.sort((a, b) => a.s - b.s);
  const el = document.createElement('div'); el.className = 'hash'; el.id = 'hashlist'; el.setAttribute('role', 'listbox'); el.setAttribute('aria-label', 'Ingredients');
  el.innerHTML = hits.slice(0, 8).map((h, i) => `<button type="button" role="option" tabindex="-1" id="hash${i}" data-id="${h.id}" data-word="${esc(h.word)}" aria-selected="${!i}">${pic(h.id)}<b>${esc(IT[h.id].en)}</b><small lang="sv">${esc(IT[h.id].sv)}</small></button>`).join('');
  $$('img', el).forEach(i => i.loading = 'eager');
  box.after(el); Object.assign(picker, { el, box, at, i: 0 });
  box.setAttribute('aria-expanded', 'true'); box.setAttribute('aria-controls', 'hashlist'); box.setAttribute('aria-activedescendant', 'hash0');
}
function choose(b) {
  const { box, at } = picker; closePicker();
  if (box.dataset.foodbox != null) { const k = +box.dataset.foodbox, l = ed.blocks[k].ids ||= []; if (!l.includes(b.dataset.id)) l.push(b.dataset.id); keepDraft(); drawBlocks(); $(`[data-foodbox="${k}"]`).focus({ preventScroll: true }); return; }
  const end = box.selectionStart, word = '#' + b.dataset.word;
  box.setRangeText(word + (/^\s/.test(box.value.slice(end)) ? '' : ' '), at, end, 'end');
  picker.picked = { box, at, text: box.value.slice(0, at) + word };
  box.focus(); box.dispatchEvent(new Event('input', { bubbles: true }));
}
document.addEventListener('pointerdown', e => { if (e.target.closest('.hash')) e.preventDefault(); });
document.addEventListener('mousedown', e => { if (e.target.closest('.hash')) e.preventDefault(); });
document.addEventListener('click', e => { const b = e.target.closest('.hash button'); if (b) choose(b); });
document.addEventListener('focusout', e => { if (e.target === picker.box) setTimeout(() => { if (document.activeElement !== picker.box) closePicker(); }, 150); });
document.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (!picker.el || e.target !== picker.box) { if (e.key === 'Enter' && e.target.matches?.('.editor .block input')) { e.preventDefault(); if (e.target.matches('.linkbox')) $('[data-act=addlink]', e.target.closest('.adder')).click(); } return; }
  const all = $$('button', picker.el), move = { ArrowDown: 1, ArrowRight: 0, ArrowUp: -1 }[e.key];
  if (move) { e.preventDefault(); picker.i = (picker.i + move + all.length) % all.length; all.forEach((b, i) => b.setAttribute('aria-selected', i === picker.i)); all[picker.i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); picker.box.setAttribute('aria-activedescendant', 'hash' + picker.i); }
  else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); choose(all[picker.i]); }
  else if (e.key === 'Escape') { e.preventDefault(); closePicker(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (ed && t.closest('.editor')) { if (t.dataset.b != null) ed.blocks[+t.dataset.b].t = t.value; else if (t.name && t.name in ed.f) ed.f[t.name] = t.value; keepDraft(); }
  if (t.matches('[data-hash]')) updatePicker(t);
});
document.addEventListener('change', e => { if (e.target.dataset.to) receiveFiles(e.target); });
// pasting a whole recipe into an empty step makes one step per line
document.addEventListener('paste', e => {
  const t = e.target; if (!ed || t.dataset?.b == null || t.value || ed.blocks[+t.dataset.b].type !== 'step') return;
  const l = e.clipboardData.getData('text').split(/\r?\n/).map(s => s.trim().replace(/^\d+[.)]\s+/, '')).filter(Boolean); if (l.length < 2) return;
  e.preventDefault(); const i = +t.dataset.b; ed.blocks[i].t = l[0]; ed.blocks.splice(i + 1, 0, ...l.slice(1).map(t => ({ type: 'step', t, media: [] }))); keepDraft(); drawBlocks(); toast(`${l.length} steps added`);
});
addEventListener('pagehide', () => { if (ed) flushDraft(); });

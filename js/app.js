const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const main = $('#main'), sheet = $('#sheet'), D = () => Store.data, IT = {};
// IT = built-in items plus the user's own. Also drops links to items that no longer exist.
function sync() {
  const okId = i => i && /^my\w+$/.test(i.id) && i.en && i.sv && DATA.sections.some(s => s.id === i.sec);
  D().items = D().items.filter(okId);
  for (const k in IT) delete IT[k];
  Object.assign(IT, DATA.items);
  for (const i of D().items) IT[i.id] = { ...i, days: +i.days || 0, mine: true, group: sect(i.sec).group };
  for (const id in D().kitchen) if (!Object.hasOwn(IT, id)) delete D().kitchen[id];
  if (!D().dates || typeof D().dates !== 'object') D().dates = {};
  for (const id in D().dates) if (!has(id) || !okDate(D().dates[id]?.d)) delete D().dates[id];
  D().lessons = D().lessons.filter(l => l && /^les\w+$/.test(l.id) && l.name && Array.isArray(l.blocks));
  if (!D().extra || typeof D().extra !== 'object') D().extra = {};
  D().shop = D().shop.filter(s => !s.id || Object.hasOwn(IT, s.id));
  makeNames();
  for (const r of D().mine) r.ing = r.ing.map(([id, ...x]) => [id && Object.hasOwn(IT, id) ? id : match(x[2]), ...x]);
}
const sect = id => DATA.sections.find(s => s.id === id);
const inSect = s => [...s.items.map(id => IT[id]), ...D().items.filter(i => i.sec === s.id).map(i => IT[i.id])];
const DAY = 864e5;
const cap = s => s[0].toUpperCase() + s.slice(1);
const pic = (id, cls = '', alt = '') => `<img class="${cls}${IT[id]?.photo ? ' photo' : ''}" src="${esc(IT[id]?.photo || `images/items/${IT[id]?.img || id}.webp`)}" alt="${esc(alt)}" width="200" height="200" loading="lazy">`;
const name = id => D().sv ? IT[id].sv : IT[id].en;
const term = (id, words) => `<button class="term" data-act="term" data-id="${id}"${D().sv ? ' lang="sv"' : ''}>${D().sv ? esc(IT[id].sv) : esc(words || IT[id].en)}</button>`;
// [[item|words]] and ((lesson|words)). Text is escaped first, so it is safe for the user's own recipes too.
const rich = s => esc(s)
  .replace(/\[\[(\w+)(?:\|([^\]]+))?\]\]/g, (m, id, w) => Object.hasOwn(IT, id) ? term(id).replace(/>[^<]*</, () => `>${D().sv ? esc(IT[id].sv) : w || esc(IT[id].en)}<`) : w || '')
  .replace(/\(\((\w+)\|([^)]+)\)\)/g, (m, id, w) => `<a href="#/lesson/${id}">${w}</a>`);


function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); }
function save() { if (!Store.save()) toast('Could not save. Browser storage is full or blocked.'); badge(); }
function badge() { const n = D().shop.filter(s => !s.done).length, b = $('#shopcount'); b.hidden = !n; b.textContent = n; b.setAttribute('aria-label', n + ' items to buy'); }
function speak(text) {
  if (!('speechSynthesis' in window)) return toast('This browser cannot read words aloud.');
  const v = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith('sv'));
  if (!v) return toast('No Swedish voice on this device. Add one in the language or text-to-speech settings.');
  const u = new SpeechSynthesisUtterance(text); u.lang = 'sv-SE'; u.voice = v; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
window.speechSynthesis?.getVoices();

// ---- kitchen logic
const has = id => id in D().kitchen;
// Dates typed from a package: dates[id] = { d: '2027-03-14', k: 'best' or 'use' }. They win over the rough guide.
const okDate = d => /^20\d\d-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d));
const dated = id => D().dates[id], today = () => { const t = new Date(); return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()); };
const isRaw = id => { const i = IT[id]; return ['chicken', 'beef', 'pork', 'fish'].includes(i.sec) && i.days > 0 && i.days < 4; };
const showDate = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC', ...(new Date(d).getUTCFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
const unsafe = id => has(id) && dated(id)?.k === 'use' && daysLeft(id) < 0;
const usable = id => id === 'water' || has(id) && !unsafe(id); // there is always water in the tap
const undo = {}; // gives the date back if a food is tapped off by mistake
function setHave(id, on) {
  if (on) { D().kitchen[id] = Date.now(); if (undo[id]) D().dates[id] = undo[id]; } else { if (dated(id)) undo[id] = dated(id); delete D().kitchen[id]; delete D().dates[id]; }
}
function setDate(id, d, k) {
  if (!d) { delete D().dates[id]; save(); return true; }
  if (!okDate(d)) return false;
  if (!has(id)) D().kitchen[id] = Date.now();
  D().dates[id] = { d, k: k === 'use' ? 'use' : 'best' }; save(); return true;
}
const daysLeft = id => dated(id) ? Math.round((Date.parse(dated(id).d) - today()) / DAY) : IT[id].days ? Math.ceil((D().kitchen[id] + IT[id].days * DAY - Date.now()) / DAY) : Infinity;
const leftText = n => n < 0 ? 'Check it' : n === 0 ? 'Today' : n === 1 ? '1 day' : n + ' days';
const leftOf = id => { const n = daysLeft(id); return unsafe(id) ? 'Do not eat' : dated(id) && n > 14 ? showDate(dated(id).d) : leftText(n); };
const about = n => n >= 60 ? `about ${Math.round(n / 30)} months` : n >= 14 ? `about ${Math.round(n / 7)} weeks` : n === 1 ? '1 day' : `about ${n} days`;
const keepOf = id => { const [p, shut, open, ice] = (DATA.keep[id] || '|||').split('|'), i = IT[id]; return [['Where', DATA.places[p]], [p ? 'How long' : 'Keeps', shut || (i.days ? about(i.days) : '')], ['Once opened or cut', open], ['In the freezer', ice]].filter(x => x[1]); };
const recipes = () => [...D().mine, ...DATA.recipes];
const find = id => recipes().find(r => r.id === id);
const missing = r => r.ing.filter(i => i[0] && !i[4] && !usable(i[0])).map(i => i[0]);
const soon = () => Object.keys(D().kitchen).filter(id => IT[id] && daysLeft(id) <= 2).sort((a, b) => daysLeft(a) - daysLeft(b));
function ranked() {
  const s = new Set(soon().filter(usable));
  return recipes().filter(r => r.ing.some(i => i[0])).map(r => ({ r, m: missing(r), s: r.ing.filter(i => s.has(i[0])).length })).sort((a, b) => a.m.length - b.m.length || b.s - a.s || a.r.level - b.r.level);
}
function addShop(ids) {
  let n = 0;
  for (const id of ids) { const old = D().shop.find(s => s.id === id); if (!old) { D().shop.push({ id, done: false }); n++; } else if (old.done) { old.done = false; n++; } }
  save(); toast(n ? `Added ${n === 1 ? name(ids[0]) : n + ' items'} to the shopping list` : 'Already on the list');
}
const qty = (q, u) => { if (!q) return ''; const n = Math.round(q * 4) / 4, w = Math.floor(n), f = { .25: '¼', .5: '½', .75: '¾' }[n - w] || ''; const num = u === 'g' ? Math.round(q / 5) * 5 : (w || !f ? w : '') + f; return `${num || '¼'}${u && u !== 'pc' ? ' ' + (D().sv ? DATA.units[u] : u) : ''}`; };
const rimg = r => r.photo || (r.mine ? 'images/ui/empty.webp' : `images/recipes/${r.id}.webp`);
const status = r => { const m = missing(r); return !r.ing.some(i => i[0]) ? '' : m.length ? `<span class="need">Missing ${m.length === 1 ? esc(name(m[0])) : m.length + ' things'}</span>` : '<span class="ready">You have everything</span>'; };
const card = r => `<a class="card" href="#/recipe/${r.id}"><img src="${esc(rimg(r))}" alt="" width="800" height="560" loading="lazy"><div><h3>${esc(r.name)}</h3><p>${r.min} min · ${r.mine ? 'My recipe' : 'Level ' + r.level}</p>${status(r)}</div></a>`;
const shelf = id => { const n = daysLeft(id); return `<button class="jar" data-act="term" data-id="${id}">${pic(id)}<span>${esc(cap(name(id)))}</span>${n <= 2 ? `<em class="${n < 0 ? 'late' : ''}">${leftOf(id)}</em>` : ''}</button>`; };
const strip = (color, title, text = '') => `<header class="strip" style="background-image:url(images/ui/caro-${color}.webp)"><div class="paper"><h1>${title}</h1>${text ? `<p>${text}</p>` : ''}</div></header>`;

const tipPic = t => t.photo ? `<img class="tipimg" src="${esc(t.photo)}" alt="">` : pic(t.item && IT[t.item] ? t.item : 'spatula', 'tipimg');
const plain = s => s.replace(/\[\[(\w+)(?:\|([^\]]+))?\]\]/g, (m, id, w) => w || (Object.hasOwn(IT, id) ? name(id) : '')).replace(/\(\((\w+)\|([^)]+)\)\)/g, '$2');
// small card; a click opens it to full size
const tipCard = t => `<li><details><summary>${tipPic(t)}<span><b>${esc(t.title)}</b><small>${esc(plain(t.text).slice(0, 120))}</small></span></summary><div class="tipbody">${t.photo ? `<img class="tipfull" src="${esc(t.photo)}" alt="">` : ''}<p>${rich(t.text)}</p>${picsIn(t.text)}<div class="row">${t.lesson && lessonOf(t.lesson) ? `<a href="#/lesson/${t.lesson}">${esc(lessonOf(t.lesson).name)}</a>` : ''}<a href="#/tip/${t.id}">Edit</a><button class="link" data-act="deltip" data-id="${t.id}">Delete</button></div></div></details></li>`;
const lessons = () => [...D().lessons, ...DATA.lessons];
const lessonOf = id => lessons().find(l => l.id === id);
const stepMedia = (r, i) => (r.mine ? r.steps[i].media : D().extra[r.id]?.[i]) || [];
const stepPics = (r, s) => r.mine ? picsIn(s.t) : s.show?.length ? `<div class="pics">${s.show.map(x => pic(x)).join('')}</div>` : '';

// ---- pages
const pages = {
  home() {
    const own = Object.keys(D().kitchen).filter(id => IT[id]), cold = own.filter(id => ['dairy', 'meat', 'veg'].includes(IT[id].group));
    const rows = [['dairy'], ['meat'], ['veg']].map(g => cold.filter(id => g.includes(IT[id].group))).filter(r => r.length);
    const top = ranked().slice(0, 3), s = soon().filter(usable), bad = own.filter(unsafe);
    return `<section class="hero"><img src="images/ui/hero.webp" alt="" width="1400" height="560"><div class="paper"><h1>What are we cooking today?</h1><p>${cold.length ? 'Here is what fits the food you have.' : 'Fill your fridge first, and I will find recipes that fit.'}</p><a class="btn" href="#/${cold.length ? 'recipes' : 'kitchen'}">${cold.length ? 'See all recipes' : 'Fill my fridge'}</a></div></section>
    <div class="cols"><section><div class="head"><h2>My fridge</h2><a href="#/kitchen">Change</a></div>
      <div class="fridge">${rows.length ? rows.map(r => `<div class="shelf">${r.map(shelf).join('')}</div>`).join('') : `<div class="none"><p>The fridge is empty.</p><a class="btn" href="#/kitchen">Add food</a></div>`}</div>
      ${s.length ? `<p class="soon"><b>Use soon:</b> ${s.map(id => term(id)).join(', ')}</p>` : ''}${bad.length ? `<p class="soon bad"><b>Past the use-by date, do not eat:</b> ${bad.map(id => term(id)).join(', ')}</p>` : ''}${own.length ? '<p class="soon"><a href="#/dates">Dates on my food</a></p>' : ''}</section>
    <section class="quick"><h2>Quick timer</h2><div class="presets">${[1, 3, 5, 10, 15, 30].map(m => `<button data-act="timer" data-min="${m}" data-label="${m} min">${m}<small>min</small></button>`).join('')}</div>
      <form data-form="timer" class="inline"><label>Other time <input name="min" type="number" inputmode="numeric" min="1" max="600" required placeholder="min"></label><label>For <input name="label" maxlength="30" placeholder="eggs"></label><button class="btn">Start</button></form></section></div>
    <section><div class="head"><h2>${cold.length ? 'Cook from what I have' : 'Good first recipes'}</h2><a href="#/recipes">All recipes</a></div><div class="cards">${(cold.length ? top.map(x => x.r) : DATA.recipes.slice(0, 3)).map(card).join('')}</div></section>`;
  },
  recipes() {
    return strip('red', 'Recipes', 'Start at level 1. Each recipe teaches you one new thing.') +
      `<div class="tools"><input type="search" id="rq" placeholder="Search a dish or ingredient" aria-label="Search recipes"><div class="chips" role="group" aria-label="Filter">${[['all', 'All'], ['ready', 'I can cook now'], ['Western', 'Western'], ['Asian', 'Asian'], ['fast', 'Under 30 min'], ['mine', 'My recipes']].map(([k, t]) => `<button data-act="filter" data-k="${k}" aria-pressed="${k === filter}">${t}</button>`).join('')}</div><a class="btn" href="#/new">Add a recipe</a></div><div id="rlist"></div>`;
  },
  recipe(id) {
    const r = find(id); if (!r) return pages.lost();
    const n = servings[id] || r.serves, k = n / r.serves, m = missing(r), log = D().log[id] || [];
    return `<article class="recipe"><div class="rtop"><img class="rimg" src="${esc(rimg(r))}" alt="" width="800" height="560"><div><h1>${esc(r.name)}</h1><p>${r.min} minutes${r.mine ? '' : ` · ${r.kind} · Level ${r.level}`}</p>${r.learn ? `<p class="learn">You will learn: <b>${esc(r.learn)}</b></p>` : ''}${status(r)}
      <div class="row"><a class="btn big" href="#/cook/${r.id}">Start cooking</a>${m.length ? `<button class="btn line" data-act="shopmissing" data-id="${r.id}">Add missing to list</button>` : ''}</div>${r.mine ? `<div class="row"><a href="#/new/${r.id}">Edit</a><button class="link" data-act="delrecipe" data-id="${r.id}">Delete</button></div>` : ''}</div></div>
      <div class="rbody"><section><div class="head"><h2>Ingredients</h2>${r.mine ? `<span>For ${r.serves}</span>` : `<div class="serv"><button data-act="serv" data-d="-1" data-id="${id}" aria-label="Fewer people">−</button><span>${n} ${n === 1 ? 'person' : 'people'}</span><button data-act="serv" data-d="1" data-id="${id}" aria-label="More people">+</button></div>`}</div>
      <ul class="ings">${r.ing.map(i => r.mine ? `<li>${i[0] ? pic(i[0]) : ''}<span>${esc(i[3])}${i[0] ? ` <small>${term(i[0], IT[i[0]].sv)}</small>` : ''}</span>${!i[0] ? '' : usable(i[0]) ? '<i class="ready">Have it</i>' : `<button class="link" data-act="shopadd" data-id="${i[0]}">Buy</button>`}</li>` : i[0] ? `<li>${pic(i[0])}<span><b>${qty(i[1] * k, i[2])}</b> ${term(i[0])}${i[3] ? ` <small>${esc(i[3])}</small>` : ''}${i[4] ? ' <small>(optional)</small>' : ''}</span>${usable(i[0]) ? '<i class="ready">Have it</i>' : `<button class="link" data-act="shopadd" data-id="${i[0]}" aria-label="Add ${esc(name(i[0]))} to shopping list">Buy</button>`}</li>` : `<li><span>${esc(i[3])}</span></li>`).join('')}</ul></section>
      <section><h2>Steps</h2><ol class="steps">${r.steps.map((s, i) => `<li><p>${rich(s.t)}</p>${stepPics(r, s)}${thumbs(stepMedia(r, i), `step:${r.id}:${i}`)}${s.why ? `<p class="why"><b>Why?</b> ${rich(s.why)}</p>` : ''}${s.min ? tbtn(s, r) : ''}<details class="own"><summary>Add my picture or video</summary>${adder(`step:${r.id}:${i}`)}</details></li>`).join('')}</ol></section></div>
      ${log.length ? `<section><h2>My notes</h2><ul class="log">${log.map((l, i) => ({ l, i })).reverse().map(({ l, i }) => `<li><b>${'★'.repeat(l.rate)}${'☆'.repeat(5 - l.rate)}</b> <time>${new Date(l.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</time>${l.note ? `<p>${esc(l.note)}</p>` : ''}<button class="link" data-act="dellog" data-id="${id}" data-i="${i}">Remove</button></li>`).join('')}</ul></section>` : ''}</article>`;
  },
  cook(id, at) {
    const r = find(id); if (!r) return pages.lost();
    const n = r.steps.length, i = Math.min(Math.max(+at || 0, 0), n), s = r.steps[i];
    const bar = `<div class="cooktop"><a href="#/recipe/${id}">Close</a><span>${esc(r.name)}</span><span>${i < n ? `Step ${i + 1} of ${n}` : 'Finished'}</span></div><div class="dots">${r.steps.map((_, j) => `<i class="${j < i ? 'past' : j === i ? 'now' : ''}"></i>`).join('')}</div>`;
    if (i === n) {
      const used = [...new Set(r.ing.map(x => x[0]))].filter(x => x && has(x) && ['dairy', 'meat', 'veg'].includes(IT[x].group));
      return `<div class="cook">${bar}<form data-form="done" data-id="${id}" class="finish"><img src="${esc(rimg(r))}" alt="" width="800" height="560"><h1>You made it!</h1>
        <fieldset class="stars"><legend>How was it?</legend>${[1, 2, 3, 4, 5].map(v => `<label><input type="radio" name="rate" value="${v}" ${v === 4 ? 'checked' : ''}><span>${v}</span></label>`).join('')}</fieldset>
        <label>What would you change next time?<textarea name="note" rows="3" maxlength="500" placeholder="A little less salt"></textarea></label>
        ${used.length ? `<fieldset><legend>Tick what is used up</legend><div class="used">${used.map(x => `<label>${pic(x)}<span>${esc(name(x))}</span><input type="checkbox" name="used" value="${x}"></label>`).join('')}</div></fieldset>` : ''}
        <div class="row"><button class="btn big">Save</button><a href="#/cook/${id}/${n - 1}">Back to last step</a></div></form></div>`;
    }
    return `<div class="cook">${bar}<div class="now">${(ids => ids.length ? `<div class="bigpics">${ids.map(x => pic(x)).join('')}</div>` : stepMedia(r, i).length ? '' : `<div class="bigpics"><img class="wide" src="${esc(rimg(r))}" alt=""></div>`)(r.mine ? idsIn(s.t) : s.show || [])}${stepMedia(r, i).length ? `<div class="stepmedia">${mediaHtml(stepMedia(r, i))}</div>` : ''}<p class="say">${rich(s.t)}</p>${s.why ? `<p class="why"><b>Why?</b> ${rich(s.why)}</p>` : ''}${s.min ? tbtn(s, r) : ''}</div>
      <div class="cooknav">${i ? `<a class="btn line big" href="#/cook/${id}/${i - 1}">Back</a>` : '<span></span>'}<a class="btn big" href="#/cook/${id}/${i + 1}">${i === n - 1 ? 'Finish' : 'Next'}</a></div></div>`;
  },
  learn() {
    return strip('green', 'Learn', 'Short lessons with pictures. Read one while the water boils.') + `<section class="mytips"><div class="head"><h2>My tips</h2><a class="btn" href="#/tip">Add a tip</a></div>${D().tips.length ? `<ul class="tips">${D().tips.map(tipCard).join('')}</ul>` : `<div class="tipempty"><img src="images/lessons/mytips.webp" alt="" width="800" height="560"><p>Learned something new, from a video, a friend or a mistake? Write it down here with a picture.</p></div>`}</section><section class="mylessons"><div class="head"><h2>My lessons</h2><a class="btn" href="#/write">Write a lesson</a></div>${D().draft?.kind === 'lesson' ? `<p class="note">You have an unfinished lesson. <a href="#/write${D().draft.id ? '/' + D().draft.id : ''}">Continue writing</a></p>` : ''}${D().lessons.length ? `<div class="cards">${D().lessons.map(l => `<a class="card" href="#/lesson/${l.id}">${lessonCover(l)}<div><h3>${esc(l.name)}</h3><p>${esc(l.sum)}</p></div></a>`).join('')}</div>` : '<p>Make your own lesson with text, pictures, videos and galleries.</p>'}</section><h2 class="lh">Lessons</h2><div class="cards">${DATA.lessons.map(l => `<a class="card" href="#/lesson/${l.id}"><img src="images/lessons/${l.id}.webp" alt="" width="800" height="560" loading="lazy"><div><h3>${l.name}</h3><p>${l.sum}</p></div></a>`).join('')}</div>
    <section class="wordlink"><div><h2>Swedish words</h2><p>Found a word on a package? Look it up in Swedish or English.</p><a class="btn" href="#/words">Open the word list</a></div><div class="pics">${['milk', 'butter', 'soy', 'flour', 'coconutmilk'].map(x => pic(x)).join('')}</div></section>`;
  },
  lesson(id) {
    const my = D().lessons.find(x => x.id === id);
    if (my) { const own = D().tips.filter(t => t.lesson === id); return `<article class="lesson"><p><a href="#/learn">All lessons</a></p><h1>${esc(my.name)}</h1>${my.sum ? `<p class="lead">${esc(my.sum)}</p>` : ''}<div class="row"><a class="btn line" href="#/write/${id}">Edit</a><button class="link" data-act="dellesson" data-id="${id}">Delete</button></div><div class="written">${my.blocks.map(blockHtml).join('')}</div>${own.length ? `<section><h2>My tips about this</h2><ul class="tips">${own.map(tipCard).join('')}</ul></section>` : ''}</article>`; }
    const l = DATA.lessons.find(x => x.id === id); if (!l) return pages.lost();
    const next = DATA.lessons[(DATA.lessons.indexOf(l) + 1) % DATA.lessons.length], own = D().tips.filter(t => t.lesson === id), use = DATA.recipes.filter(r => JSON.stringify(r.steps).includes(`((${id}|`)).slice(0, 3);
    return `<article class="lesson"><p><a href="#/learn">All lessons</a></p><div class="lhead"><img src="images/lessons/${id}.webp" alt="" width="800" height="560"><div><h1>${l.name}</h1><p>${l.sum}</p></div></div>${l.body.map(b => `<section>${b.h ? `<h2>${b.h}</h2>` : ''}${b.p ? `<p>${rich(b.p)}</p>` : ''}${b.img ? `<figure><img src="images/lessons/${b.img}.webp" alt="${esc(b.alt)}" width="800" height="560" loading="lazy">${b.legend ? '<figcaption><span class="k fast">Fry quickly</span><span class="k slow">Cook slowly</span><span class="k roast">Roast in the oven</span></figcaption>' : ''}</figure>` : ''}${b.cards ? `<div class="facts">${b.cards.map(c => `<div>${pic(c[0])}<div><h3>${rich(c[1])}</h3><p>${rich(c[2])}</p></div></div>`).join('')}</div>` : ''}${b.table ? `<table><thead><tr>${b.table.head.map(h => `<th scope="col">${h}</th>`).join('')}${b.table.timer ? '<th scope="col">Timer</th>' : ''}</tr></thead><tbody>${b.table.rows.map(r => `<tr>${r.map((c, i) => `<td data-h="${b.table.head[i]}">${rich(c)}</td>`).join('')}${b.table.timer ? `<td class="tt">${rowTimer(r)}</td>` : ''}</tr>`).join('')}</tbody></table>` : ''}${b.tip ? `<p class="tip">${rich(b.tip)}</p>` : ''}</section>`).join('')}
    <section><div class="head"><h2>My tips about this</h2><a class="btn line" href="#/tip/for/${id}">Add a tip</a></div>${own.length ? `<ul class="tips">${own.map(tipCard).join('')}</ul>` : '<p class="note">No tips yet.</p>'}</section>
    ${use.length ? `<section><h2>Practise it</h2><div class="cards">${use.map(card).join('')}</div></section>` : ''}<p><a class="btn line" href="#/lesson/${next.id}">Next: ${next.name}</a></p></article>`;
  },
  kitchen() {
    return strip('blue', 'My kitchen', 'Tap what you have at home. Tap again when it is gone.') + `<div class="tools"><input type="search" id="kq" placeholder="Find food, in English or Swedish" aria-label="Find food"><a class="btn" href="#/item">Add an ingredient</a><a class="btn line" href="#/dates">Dates on my food</a></div>
    <div class="jump" role="group" aria-label="Go to a group">${DATA.sections.map(s => `<button data-act="jump" data-id="${s.id}">${pic(s.items[0])}${s.title}</button>`).join('')}</div>
    ${DATA.sections.map(s => `<section class="kgroup" id="sec-${s.id}"><h2 tabindex="-1">${s.title}</h2><div class="tiles">${inSect(s).map(tile).join('')}</div></section>`).join('')}${nohit}
    ${Sync.panel()}
    <p class="note">Without a date, the days are a rough guide counted from when you tapped. Press "Add date" to use the date on the package.</p>
    <section class="backup"><h2>Backup</h2><p>Your data, pictures and videos are saved in this browser. Save a file now and then, or use it to move to another device.</p><div class="row"><button class="btn line" data-act="export">Save a backup</button><label class="btn line">Load a backup<input type="file" id="import" accept="application/json,.json" hidden></label></div></section>`;
  },
  dates() {
    const own = Object.keys(D().kitchen).filter(id => IT[id]), key = id => dated(id) ? daysLeft(id) : isFinite(daysLeft(id)) ? daysLeft(id) + .5 : 1e6;
    own.sort((a, b) => key(a) - key(b) || IT[a].en.localeCompare(IT[b].en));
    return strip('yellow', 'Dates on my food', 'Copy the date from the package. The food to use first is at the top.') + `<div class="datehelp"><p><b lang="sv">Bäst före</b> is best before. The food is often fine later, so look, smell and taste.</p><p><b lang="sv">Sista förbrukningsdag</b> is use by. Do not eat it after that day.</p><p>Only a month on the package? Choose the last day of that month.</p></div>
    ${own.length ? `<ul class="dates">${own.map(id => `<li data-row="${id}">${pic(id)}<div class="dn"><b>${term(id)}</b>${dateNote(id)}</div><label>Date<input type="date" data-date="${id}" value="${dated(id)?.d || ''}" min="2020-01-01" max="2099-12-31"></label><label>Kind${kindPick(id)}</label></li>`).join('')}</ul>` : '<div class="none"><p>Your kitchen is empty. Tap the food you have first.</p></div>'}<p><a class="btn line" href="#/kitchen">Back to my kitchen</a></p>`;
  },
  shop() {
    const L = D().shop, done = L.filter(s => s.done).length;
    const row = (s, i) => `<li class="${s.done ? 'done' : ''}"><label><input type="checkbox" data-shop="${i}" ${s.done ? 'checked' : ''}>${s.id ? pic(s.id) : '<span class="nopic"></span>'}<span>${s.id ? `<b lang="sv">${esc(cap(IT[s.id].sv))}</b><small>${esc(IT[s.id].en)}</small>` : `<b>${esc(s.text)}</b>`}</span></label>${s.id ? `<button class="say" data-act="speak" data-sv="${esc(IT[s.id].sv)}" aria-label="Hear ${esc(IT[s.id].sv)}">Listen</button>` : ''}<button class="link" data-act="delshop" data-i="${i}" aria-label="Remove ${esc(s.id ? IT[s.id].en : s.text)}">Remove</button></li>`;
    const idx = L.map((s, i) => ({ s, i })).filter(x => !x.s.id || IT[x.s.id]);
    const sec = [...['veg', 'meat', 'dairy', 'pantry', 'drink', 'tool'].map(g => [DATA.groups[g], idx.filter(x => x.s.id && IT[x.s.id].group === g)]), ['Other', idx.filter(x => !x.s.id)]].filter(x => x[1].length);
    return strip('yellow', 'Shopping list', 'In Swedish, so you can match it to the shelf.') + `<form data-form="shop" class="inline add"><label>Add something <input name="item" list="allitems" required maxlength="60" autocomplete="off" placeholder="milk"></label><button class="btn">Add</button></form>${datalist()}
    ${sec.length ? sec.map(([h, r]) => `<section><h2>${h}</h2><ul class="shop">${r.map(x => row(x.s, x.i)).join('')}</ul></section>`).join('') : `<div class="none"><img src="images/ui/empty.webp" alt="" width="400" height="280"><p>Nothing to buy. Open a recipe and add what is missing.</p><a class="btn" href="#/recipes">Find a recipe</a></div>`}
    ${done ? `<div class="stickbar"><button class="btn big" data-act="bought">Put ${done} bought ${done === 1 ? 'item' : 'items'} in my kitchen</button></div>` : ''}`;
  },
  words() {
    const it = i => `<li data-q="${esc((i.en + ' ' + i.sv).toLowerCase())}"><button data-act="term" data-id="${i.id}">${pic(i.id)}<b lang="sv">${esc(i.sv)}</b><span>${esc(i.en)}</span></button></li>`;
    return strip('blue', 'Swedish words', 'Type a word in Swedish or English. You can type a, o without the dots.') + `<div class="tools"><input type="search" id="wq" placeholder="mjölk, or milk" aria-label="Find a word"><a class="btn" href="#/item">Add an ingredient</a></div>
    <section class="kgroup"><h2>On packages and shelves</h2><ul class="labels">${DATA.labels.map(([sv, en, n]) => `<li data-q="${esc((sv + ' ' + en).toLowerCase())}"><button class="say" data-act="speak" data-sv="${esc(sv)}" aria-label="Hear ${esc(sv)}">Listen</button><div><b lang="sv">${esc(sv)}</b> <span>${esc(en)}</span>${n ? `<small>${esc(n)}</small>` : ''}</div></li>`).join('')}</ul></section>
    ${[...DATA.sections.map(s => [s.title, inSect(s)]), [DATA.groups.tool, Object.values(IT).filter(i => i.group === 'tool')]].map(([t, l]) => `<section class="kgroup"><h2>${t}</h2><ul class="words">${l.map(it).join('')}</ul></section>`).join('')}${nohit}`;
  },
  new: id => editRecipe(id),
  write: id => editLesson(id),
  item(id) {
    const i = id ? D().items.find(x => x.id === id) : null; if (id && !i) return pages.lost();
    photo = i?.photo || null; const [, type = 'box', color = 'blue'] = /^pk-(\w+)-(\w+)$/.exec(i?.img || '') || [], look = i?.img.startsWith('food-') ? i.img : type;
    const opt = (v, label, img) => `<label><input type="radio" name="look" value="${v}" ${v === look ? 'checked' : ''}><span><img src="images/items/${img}.webp" alt="" width="200" height="200">${label}</span></label>`;
    const d = draft; draft = {};
    return strip('blue', i ? 'Edit ingredient' : 'Add an ingredient', 'It works like the others: in your kitchen, word list, shopping list and recipes.') + `<form data-form="item" data-id="${i ? id : ''}" class="form">
    <div class="two"><label>English name<input name="en" required maxlength="40" autocomplete="off" value="${esc(i?.en || d.en)}" placeholder="halloumi"></label><label>Swedish name<input name="sv" lang="sv" required maxlength="40" autocomplete="off" value="${esc(i?.sv || d.sv)}" placeholder="halloumi"></label></div>
    <label>Group<select name="sec" required><option value="">Choose a group</option>${DATA.sections.map(s => `<option value="${s.id}" ${s.id === i?.sec ? 'selected' : ''}>${s.title}</option>`).join('')}</select></label>
    <fieldset class="looks"><legend>Package</legend><div>${Object.entries(DATA.packs).map(([k, t]) => opt(k, t, `pk-${k}-${color}`)).join('')}</div></fieldset>
    <fieldset class="colors"><legend>Package color</legend><div>${Object.entries(DATA.packColors).map(([k, t]) => `<label><input type="radio" name="color" value="${k}" ${k === color ? 'checked' : ''}><span class="c-${k}">${t}</span></label>`).join('')}</div></fieldset>
    <fieldset class="looks"><legend>Or without a package</legend><div>${Object.entries(DATA.foods).map(([k, t]) => opt(k, t, k)).join('')}</div></fieldset>
    <label>Or use your own photo<input type="file" id="photo" accept="image/*"></label><img id="preview" alt="Your photo" ${photo ? `src="${esc(photo)}"` : 'hidden'}>${photo ? '<button type="button" class="link" data-act="nophoto">Remove photo</button>' : ''}
    <label>Keeps for how many days?<input name="days" type="number" inputmode="numeric" min="0" max="999" value="${i ? i.days || '' : ''}" placeholder="Leave empty if you are not sure"></label>
    <label>Note<textarea name="tip" rows="3" maxlength="300" placeholder="Fry it in slices until golden.">${esc(i?.tip)}</textarea></label>
    ${i ? '' : '<label class="check"><input type="checkbox" name="have" checked> I have it at home now</label>'}
    <div class="row"><button class="btn big">Save ingredient</button><a href="#/kitchen">Cancel</a>${i ? `<button type="button" class="link" data-act="delitem" data-id="${id}">Delete</button>` : ''}</div></form>`;
  },
  tip(id, about) {
    const t = id && id !== 'for' ? D().tips.find(x => x.id === id) : null; if (id && id !== 'for' && !t) return pages.lost();
    photo = t?.photo || null; const les = t ? t.lesson : about;
    return strip('green', t ? 'Edit tip' : 'Add a tip') + `<form data-form="tip" data-id="${t ? id : ''}" class="form"><label>Title<input name="title" required maxlength="80" value="${esc(t?.title)}" placeholder="Peel ginger with a spoon"></label>
    <label>Your tip<textarea name="text" data-hash rows="6" required maxlength="3000" placeholder="Scrape the skin off with the edge of a teaspoon. Less waste than a knife.">${esc(fromIds(t?.text))}</textarea><small>${HASH_HELP}</small></label>
    <label>Goes with lesson<select name="lesson"><option value="">No lesson</option>${lessons().map(l => `<option value="${l.id}" ${l.id === les ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select></label>
    <label>Photo<input type="file" id="photo" accept="image/*"><small>No photo? You get a drawing that fits the food in your title.</small></label><img id="preview" alt="Your photo" ${photo ? `src="${esc(photo)}"` : 'hidden'}>
    ${photo ? '<button type="button" class="link" data-act="nophoto">Remove photo</button>' : ''}
    <div class="row"><button class="btn big">Save tip</button><a href="#/${les && lessonOf(les) ? 'lesson/' + les : 'learn'}">Cancel</a></div></form>`;
  },
  join: token => Sync.join(token),
  lost: () => `<div class="none"><img src="images/ui/empty.webp" alt="" width="400" height="280"><h1>That page is not here</h1><a class="btn" href="#/">Go home</a></div>`,
};
const rowTimer = r => { const m = r[1].startsWith('½') ? .5 : parseInt(r[1], 10), what = r[0].replace(/\[\[(\w+)(?:\|([^\]]+))?\]\]/g, (x, id, w) => w || IT[id].en); return `<button class="mini" data-act="timer" data-min="${m}" data-label="${esc(what)}" aria-label="Start timer for ${esc(what)}">Start ${m === .5 ? '30 s' : m + ' min'}</button>`; };
const nohit = '<div class="nohit none" hidden><p>Not in the list yet.</p><button class="btn" data-act="additem">Add it myself</button></div>';
const tbtn = (s, r) => `<button class="tbtn" data-act="timer" data-min="${s.min}" data-label="${esc(r.name)}">Start ${s.min} min timer</button>`;
// break long Swedish compound words between their parts
const shy = s => esc(s).replace(/(matlagnings|kycklingbröst|kycklinglår|buljong|chili|vitlöks|majs|mikrovågs|bakplåts|aluminium|jordnöts|paprika|revbens|vatten|potatis|spis|fläsk|kidney|karde|farin|sallads)(?=[a-zåäöé]{4})/i, '$1&shy;');
const tile = i => { const on = has(i.id), n = on ? daysLeft(i.id) : 0; return `<div class="tw" data-q="${esc((i.en + ' ' + i.sv).toLowerCase())}"><button class="tile" data-act="have" data-id="${i.id}" aria-pressed="${on}">${pic(i.id)}<b>${shy(cap(name(i.id)))}</b><small${D().sv ? '' : ' lang="sv"'}>${D().sv ? esc(i.en) : shy(i.sv)}</small>${on && n < Infinity ? `<em class="${n <= 2 ? 'late' : ''}">${leftOf(i.id)}</em>` : ''}</button>${on ? `<button class="link datebtn" data-act="term" data-id="${i.id}" aria-label="${dated(i.id) ? 'Change' : 'Add'} date for ${esc(name(i.id))}">${dated(i.id) ? 'Change date' : 'Add date'}</button>` : ''}</div>`; };
const kindOf = id => dated(id)?.k || (isRaw(id) ? 'use' : 'best');
const kindPick = id => `<select name="kind" data-kind="${id}">${[['best', 'Best before (bäst före)'], ['use', 'Use by (sista förbrukningsdag)']].map(([k, t]) => `<option value="${k}" ${k === kindOf(id) ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
const dateNote = id => { const n = daysLeft(id); return `<small class="dnote${n <= 2 ? ' late' : ''}">${n === Infinity ? 'No date yet' : leftOf(id) + (dated(id) ? '' : ' (guess)')}</small>`; };
const datalist = () => `<datalist id="allitems">${Object.values(IT).map(i => `<option value="${esc(i.en)}">${esc(i.sv)}</option>`).join('')}</datalist>`;
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

let draft = {}, filter = 'all', photo = null, lock = null; const servings = {};
function rlist() {
  const q = fold($('#rq')?.value || '');
  const L = recipes().filter(r => (filter === 'all' || (filter === 'ready' && r.ing.some(i => i[0]) && !missing(r).length) || (filter === 'fast' && r.min < 30) || (filter === 'mine' && r.mine) || r.kind === filter) && (!q || fold(r.name + ' ' + r.ing.map(i => i[0] ? IT[i[0]].en + ' ' + IT[i[0]].sv : i[3]).join(' ')).includes(q)));
  const by = [['My recipes', L.filter(r => r.mine)], ['Level 1: first steps', L.filter(r => r.level === 1)], ['Level 2: browning and stir-frying', L.filter(r => r.level === 2)], ['Level 3: sauces and slow cooking', L.filter(r => r.level === 3)]].filter(x => x[1].length);
  const msg = filter === 'mine' && !q ? ['You have not added a recipe yet.', '#/new', 'Add a recipe'] : filter === 'ready' && !q ? ['Nothing fits yet. Add more food to your kitchen.', '#/kitchen', 'Open my kitchen'] : ['No recipe matches.', '', ''];
  $('#rlist').innerHTML = by.map(([h, r]) => `<section><h2>${h}</h2><div class="cards">${r.map(card).join('')}</div></section>`).join('') || `<div class="none"><img src="images/ui/empty.webp" alt="" width="400" height="280"><p>${msg[0]}</p>${msg[1] ? `<a class="btn" href="${msg[1]}">${msg[2]}</a>` : ''}</div>`;
}
function filterDom(input) {
  const q = fold(input.value); let any = false;
  $$('.kgroup').forEach(g => { let n = 0; $$('[data-q]', g).forEach(e => { const ok = fold(e.dataset.q).includes(q); e.hidden = !ok; n += ok; }); g.hidden = !n; any = any || n > 0; });
  $('.nohit').hidden = any;
}
const dateSays = id => { const { d, k } = dated(id), n = daysLeft(id), w = showDate(d); return n < 0 ? (k === 'use' ? `The use-by date was ${w}. Do not eat it.` : `Best before ${w}. Often still fine: look, smell and taste first.`) : `${k === 'use' ? 'Use by' : 'Best before'} ${w} (${n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days'}).`; };
function openTerm(id) {
  const i = IT[id], on = has(id), tool = i.group === 'tool', n = on ? daysLeft(id) : 0;
  sheet.innerHTML = `${pic(id, 'spic')}<p class="sv" lang="sv">${esc(i.sv)}</p><p class="en">${esc(i.en)}</p><button class="btn line" data-act="speak" data-sv="${esc(i.sv)}">Listen</button>${i.tip ? `<p class="stip">${esc(i.tip)}</p>` : ''}${on && n < Infinity ? `<p class="note${n <= 2 ? ' late' : ''}">${dated(id) ? dateSays(id) : n < 0 ? 'Past the usual time. Check it before you use it.' : n === 0 ? 'Best used today.' : `Best within ${leftText(n)}.`}</p>` : ''}${tool ? '' : `${keepOf(id).length ? `<dl class="keep">${keepOf(id).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(cap(b))}</dd></div>`).join('')}</dl><p class="rough">Rough guide. The date on the package comes first.</p>` : ''}<form data-form="date" data-id="${id}" class="dateform"><label>Date on my package<input type="date" name="d" required value="${dated(id)?.d || ''}" min="2020-01-01" max="2099-12-31"></label><label>Kind${kindPick(id)}</label><div class="row"><button class="btn">Save date</button>${dated(id) ? `<button type="button" class="link" data-act="nodate" data-id="${id}">Remove date</button>` : ''}</div></form>`}
  <div class="row">${tool ? '' : `<button class="btn" data-act="sheethave" data-id="${id}">${on ? 'It is used up' : 'I have this'}</button>`}<button class="btn line" data-act="shopadd" data-id="${id}">Add to list</button><button class="btn line" data-act="close">Close</button></div>${i.mine ? `<p class="row"><a href="#/item/${id}">Edit this ingredient</a></p>` : ''}`;
  if (!sheet.open) sheet.showModal();
}
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });

async function wake(on) {
  try { if (on && !lock) { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => lock = null); } else if (!on && lock) { await lock.release(); lock = null; } } catch { lock = null; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && location.hash.startsWith('#/cook/')) wake(true); });

function render(keep) {
  const [p = '', a, b] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent), page = p || 'home', y = scrollY;
  closePicker(); if (ed && !(page === 'new' && ed.kind === 'recipe' || page === 'write' && ed.kind === 'lesson')) { if (D().draft) flushDraft(); ed = null; }
  main.innerHTML = (Object.hasOwn(pages, page) ? pages[page] : pages.lost)(a, b);
  main.className = 'p-' + page; document.body.classList.toggle('cooking', page === 'cook');
  const nav = { recipe: 'recipes', cook: 'recipes', new: 'recipes', lesson: 'learn', tip: 'learn', write: 'learn', words: 'learn', item: 'kitchen', dates: 'kitchen' }[page] || page;
  $$('[data-nav]').forEach(x => x.dataset.nav === nav ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  const lang = $('.lang'); lang.setAttribute('aria-pressed', D().sv);
  if (page === 'recipes') rlist();
  wake(page === 'cook'); badge(); Media.show(main);
  if (keep === true) scrollTo(0, y); else { scrollTo(0, 0); if (keep) main.focus({ preventScroll: true }); }
}
addEventListener('hashchange', () => { if (sheet.open) sheet.close(); render('nav'); });

const acts = {
  ...editActs, ...Sync.acts,
  term: d => openTerm(d.id), close: () => sheet.close(), speak: d => speak(d.sv),
  lang() { D().sv = !D().sv; save(); render(true); toast(D().sv ? 'Food and tools are now in Swedish' : 'Back to English'); },
  have(d, el) { setHave(d.id, !has(d.id)); save(); const t = document.createElement('template'); t.innerHTML = tile(IT[d.id]); const n = t.content.firstChild; el.closest('.tw').replaceWith(n); n.firstChild.focus(); },
  nodate(d) { setDate(d.id, ''); sheet.close(); render(true); toast('Date removed'); },
  sheethave(d) { setHave(d.id, !has(d.id)); save(); sheet.close(); render(true); },
  shopadd: d => { addShop([d.id]); if (sheet.open) sheet.close(); },
  shopmissing: d => addShop(missing(find(d.id))),
  delshop(d) { D().shop.splice(+d.i, 1); save(); render(true); },
  bought() { for (const s of D().shop) if (s.done && s.id && IT[s.id].group !== 'tool') { D().kitchen[s.id] = Date.now(); delete D().dates[s.id]; delete undo[s.id]; } D().shop = D().shop.filter(s => !s.done); save(); render(); toast('Your kitchen is up to date'); },
  timer: d => { Timers.start(+d.min, d.label); toast(`Timer started: ${d.min === '0.5' ? '30 seconds' : d.min + ' min'}`); },
  tpause: d => Timers.act('tpause', d.id), tplus: d => Timers.act('tplus', d.id), tstop: d => Timers.act('tstop', d.id),
  filter(d) { filter = d.k; $$('.chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === filter)); rlist(); },
  serv(d) { const r = find(d.id); servings[d.id] = Math.min(20, Math.max(1, (servings[d.id] || r.serves) + +d.d)); render(true); $(`[data-act="serv"][data-d="${d.d}"]`).focus(); },
  delrecipe(d, el) { if (el.dataset.sure) { D().mine = D().mine.filter(r => r.id !== d.id); delete D().log[d.id]; if (D().draft?.id === d.id) D().draft = null; save(); location.hash = '#/recipes'; toast('Recipe deleted'); } else { el.dataset.sure = 1; el.textContent = 'Tap again to delete'; } },
  jump(d) { const s = $('#sec-' + d.id); s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $('h2', s).focus({ preventScroll: true }); },
  additem() { const q = $('#kq,#wq'), v = q.value.trim(); draft = q.id === 'wq' ? { sv: v } : { en: v }; location.hash = '#/item'; },
  delitem(d, el) { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Tap again to delete'; return; } D().items = D().items.filter(i => i.id !== d.id); sync(); save(); location.hash = '#/kitchen'; toast('Ingredient deleted'); },
  deltip(d, el) { if (el.dataset.sure) { D().tips = D().tips.filter(t => t.id !== d.id); save(); render(true); toast('Tip deleted'); } else { el.dataset.sure = 1; el.textContent = 'Tap again to delete'; } },
  nophoto(d, el) { photo = null; const p = $('#preview'); p.hidden = true; p.removeAttribute('src'); el.remove(); },
  dellog(d) { D().log[d.id].splice(+d.i, 1); save(); render(true); },
  async export() {
    toast('Making the backup…'); const text = Store.export(); let m = { out: [], left: 0 };
    try { m = await Media.backup(text); } catch { m.left = -1; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text.replace(/\}\s*$/, ''), ',"media":[', ...m.out.flatMap((x, i) => i ? [',', x] : [x]), ']}'], { type: 'application/json' })); a.download = 'my-kitchen-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    toast(m.left ? (m.left < 0 ? 'Saved, but without your pictures and videos.' : `Saved, but ${m.left} large files did not fit.`) : 'Backup saved');
  },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) { if (b.tagName === 'BUTTON') e.preventDefault(); acts[b.dataset.act]?.(b.dataset, b); } });

// match a free-text ingredient line to a known item; the longest name wins
let names = [];
const makeNames = () => { names = Object.values(IT).flatMap(i => [[fold(i.en), i.id], [fold(i.sv), i.id]]).concat([['spaghetti', 'pasta'], ['chicken', 'chickenthigh'], ['beef', 'chuck'], ['ground beef', 'mince'], ['pork', 'porkbelly'], ['salmon', 'salmon'], ['rice', 'rice'], ['noodle', 'noodles'], ['oil', 'oil'], ['cream', 'cream'], ['curry paste', 'currypaste'], ['cabbage', 'cabbage'], ['oregano', 'oregano'], ['pepper', 'blackpepper'], ['flour', 'flour'], ['potatoes', 'potato'], ['tomatoes', 'tomato'], ['shrimp', 'prawns'], ['pork mince', 'porkmince'], ['pan', 'fryingpan'], ['pot', 'pot'], ['beans', 'greenbeans'], ['courgettes', 'zucchini'], ['zucchini', 'zucchini'], ['eggplant', 'eggplant'], ['strawberries', 'strawberry'], ['tuna', 'tuna'], ['curry', 'currypowder'], ['cod', 'cod'], ['tenderloin', 'porkfillet'], ['feta', 'feta'], ['sausage', 'falukorv'], ['thermometer', 'thermometer'], ['knife', 'knife'], ['seaweed', 'nori'], ['sjogras', 'nori'], ['nori', 'nori'], ['ajinomoto', 'msg'], ['msg', 'msg'], ['daikon', 'daikon'], ['shiitake', 'shiitake'], ['kombu', 'kombu'], ['wakame', 'wakame'], ['miso', 'miso'], ['wraps', 'tortilla'], ['instant ramen', 'instantnoodles'], ['blueberries', 'blueberry'], ['cocoa', 'cocoa'], ['tea', 'tea'], ['te', 'tea'], ['dumpling', 'dumplings'], ['gyoza', 'dumplings'], ['banh bot loc', 'tapiocadumplings'], ['tapioca flour', 'tapiocastarch'], ['tapiokastarkelse', 'tapiocastarch'], ['bubbelvatten', 'sparklingwater'], ['mineral water', 'sparklingwater'], ['oat milk', 'oatmilk'], ['soy milk', 'soymilk'], ['soda', 'softdrink']]).sort((a, b) => (a[1] === 'water') - (b[1] === 'water') || b[0].length - a[0].length); }; // water last: "tuna in water" is tuna
const match = (line, tools) => { const f = fold(line); return names.find(([n, id]) => (tools || IT[id].group !== 'tool') && new RegExp('(^|[^a-z])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(e?s)?($|[^a-z])').test(f))?.[1] || null; };
const forms = {
  timer(f) { const m = +f.get('min'); Timers.start(m, f.get('label').trim() || m + ' min'); toast(`Timer started: ${m} min`); return true; },
  shop(f) { const t = f.get('item').trim(); if (!t) return; const q = fold(t), hit = Object.values(IT).find(i => fold(i.en) === q || fold(i.sv) === q); if (hit) addShop([hit.id]); else { D().shop.push({ text: t, done: false }); save(); } render(true); $('[name=item]').focus(); },
  done(f, el) { const id = el.dataset.id; (D().log[id] ||= []).push({ d: Date.now(), rate: +f.get('rate'), note: f.get('note').trim() }); f.getAll('used').forEach(x => { setHave(x, false); delete undo[x]; }); save(); location.hash = '#/recipe/' + id; toast('Saved to your notes'); },
  date(f, el) { const id = el.dataset.id; if (!setDate(id, f.get('d'), f.get('kind'))) return toast('Choose a full date.'); sheet.close(); render(true); toast(`Date saved for ${name(id)}`); },
  item(f, el) {
    const id = el.dataset.id || 'my' + Date.now().toString(36), en = f.get('en').trim(), sv = f.get('sv').trim(), sec = f.get('sec'), look = f.get('look');
    if (!en || !sv) return toast('Write both names.');
    const twin = Object.values(IT).find(i => i.id !== id && fold(i.en) === fold(en) && fold(i.sv) === fold(sv));
    if (twin) return toast(`You already have ${twin.en} (${twin.sv}) in the list.`);
    const i = { id, en, sv, sec, days: f.get('days') === '' ? sect(sec).days : +f.get('days'), tip: f.get('tip').trim(), img: look.startsWith('food-') ? look : `pk-${look}-${f.get('color')}`, photo };
    const old = D().items, had = D().kitchen[id];
    D().items = old.some(x => x.id === id) ? old.map(x => x.id === id ? i : x) : [...old, i];
    if (f.get('have')) D().kitchen[id] = Date.now();
    if (!Store.save()) { D().items = old; if (!had) delete D().kitchen[id]; return toast('Not saved: storage is full. Try without the photo.'); }
    sync(); save(); location.hash = '#/kitchen'; toast(cap(name(id)) + ' added to ' + sect(sec).title);
    setTimeout(() => $(`.tile[data-id="${id}"]`)?.scrollIntoView({ block: 'center' }), 60);
  },
  tip(f, el) {
    const id = el.dataset.id || 'tip-' + Date.now().toString(36), title = f.get('title').trim(), text = toIds(f.get('text').trim());
    if (!title || !text) return toast('Write a title and a tip.');
    const t = { id, title, text, lesson: f.get('lesson'), photo, item: match(title, true) || idsIn(text)[0] || match(text, true) }, old = D().tips;
    D().tips = old.some(x => x.id === id) ? old.map(x => x.id === id ? t : x) : [t, ...old];
    if (!Store.save()) { D().tips = old; return toast('Not saved: storage is full. Try without the photo.'); }
    location.hash = t.lesson ? '#/lesson/' + t.lesson : '#/learn'; toast('Tip saved');
  },
  ...editForms, ...Sync.forms,
};
document.addEventListener('submit', e => { const f = e.target.dataset.form; if (f) { e.preventDefault(); if (forms[f](new FormData(e.target), e.target)) e.target.reset(); } });
document.addEventListener('input', e => { if (e.target.id === 'rq') rlist(); if (['kq', 'wq'].includes(e.target.id)) filterDom(e.target); });
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.shop) { D().shop[+t.dataset.shop].done = t.checked; save(); render(true); $(`[data-shop="${t.dataset.shop}"]`)?.focus({ preventScroll: true }); }
  if (t.id === 'import' && t.files[0]) { try { const text = await t.files[0].text(), ok = Store.import(text); ed = null; sync(); try { await Media.restore(JSON.parse(text).media || []); } catch { toast('The pictures and videos did not fit in this browser.'); } Timers.draw(); render(); toast(ok ? 'Backup loaded' : 'Loaded, but it could not be saved here.'); } catch { toast('That file is not a kitchen backup.'); } }
  const row = t.closest('[data-row]');
  if (row) { const id = row.dataset.row, d = $('input', row).value; if (d || t.type === 'date') { if (setDate(id, d, $('select', row).value)) $('.dnote', row).outerHTML = dateNote(id); } }
  if (t.name === 'color') $$('.looks img[src*="/pk-"]').forEach(p => p.src = p.getAttribute('src').replace(/-\w+\.webp$/, `-${t.value}.webp`));
  if (t.id === 'photo' && t.files[0]) {
    try { const b = await createImageBitmap(t.files[0]), k = Math.min(1, 800 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); photo = c.toDataURL('image/jpeg', .75); const p = $('#preview'); p.src = photo; p.hidden = false; if (ed) { ed.photo = photo; keepDraft(); } }
    catch { toast('Could not read that picture. Try a JPG or PNG.'); }
  }
});

sync(); render(); Timers.draw(); Media.clean(JSON.stringify(D()));
globalThis.syncChanged = Sync.changed; Sync.start();
// Save everything for offline use on first visit (only works on https or localhost)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(async () => {
    const c = await caches.open('kitchen-1'), have = new Set((await c.keys()).map(r => r.url));
    const shows = DATA.recipes.flatMap(r => r.steps.flatMap(s => s.show)).concat(DATA.lessons.flatMap(l => l.body.flatMap(b => (b.cards || []).map(x => x[0]))));
    const files = ['./', 'manifest.webmanifest', 'fonts/shantell.woff2', 'fonts/atkinson.woff2', ...$$('link[rel=stylesheet],script[src]').map(x => x.getAttribute('href') || x.getAttribute('src')),
      ...[...new Set([...Object.keys(DATA.items), ...shows, ...Object.keys(DATA.foods), ...Object.keys(DATA.packs).flatMap(p => Object.keys(DATA.packColors).map(c => `pk-${p}-${c}`))])].map(i => `images/items/${i}.webp`), ...DATA.recipes.map(r => `images/recipes/${r.id}.webp`), ...DATA.lessons.map(l => `images/lessons/${l.id}.webp`), ...['mytips', 'beefcuts', 'porkcuts'].map(x => `images/lessons/${x}.webp`), ...['hero', 'empty', 'caro-blue', 'caro-red', 'caro-green', 'caro-yellow'].map(x => `images/ui/${x}.webp`), 'images/ui/icon.png'];
    const todo = files.filter(f => !have.has(new URL(f, location).href));
    // wait for the page, then fetch two at a time so visible pictures come first
    if (document.readyState !== 'complete') await new Promise(ok => addEventListener('load', ok, { once: true }));
    const worker = async () => { while (todo.length) await c.add(todo.shift()).catch(() => {}); };
    await Promise.all([worker(), worker()]);
  }).catch(() => {});
}

// Renders tools/art.js to /images with headless Edge or Chrome. No npm packages needed.
// node tools/build-art.js [name | --new]     --new draws only pictures that do not exist yet
const fs = require('fs'), path = require('path'), os = require('os'), { execFile } = require('child_process');
const root = path.join(__dirname, '..');
const browser = [process.env.BROWSER_EXE, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
if (!browser) throw new Error('Set BROWSER_EXE to Edge or Chrome');
const all = require('./art.js').filter(a => process.argv[2] === '--new' ? !fs.existsSync(path.join(root, 'images', a.file)) : !process.argv[2] || a.file.includes(process.argv[2]));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'art-'));
const run = (args) => new Promise((ok, no) => execFile(browser, args, { maxBuffer: 1 << 28 }, (err, so) => err ? no(err) : ok(so)));
async function render(i) {
  const batch = all.slice(i, i + 12), html = path.join(tmp, i + '.html');
  fs.writeFileSync(html, `<meta charset=utf-8><body><script>const A=${JSON.stringify(batch).replace(/</g, '\\u003c')};
Promise.all(A.map(a=>new Promise(ok=>{const m=new Image;m.onload=()=>{const c=document.createElement('canvas');c.width=a.W*a.k;c.height=a.H*a.k;const x=c.getContext('2d');x.drawImage(m,0,0,c.width,c.height);const p=document.createElement('pre');p.textContent=a.file+'|'+c.toDataURL(a.file.endsWith('png')?'image/png':'image/webp',.84);document.body.append(p);ok()};m.onerror=()=>{const p=document.createElement('pre');p.textContent=a.file+'|ERR';document.body.append(p);ok()};m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(a.svg)})));</script>`);
  const dom = await run(['--headless=new', '--disable-gpu', '--user-data-dir=' + path.join(tmp, 'p' + i), '--virtual-time-budget=60000', '--dump-dom', 'file:///' + html.replace(/\\/g, '/')]);
  const got = [...dom.matchAll(/<pre>([^|<]+)\|(?:data:image\/\w+;base64,([^<]+)|ERR)<\/pre>/g)];
  for (const [, f, b] of got) { if (!b) { console.log('FAILED', f); continue; } fs.writeFileSync(path.join(root, 'images', f), Buffer.from(b, 'base64')); }
  console.log(`${i + batch.length}/${all.length}`, got.length === batch.length ? 'ok' : `only ${got.length} of ${batch.length}`);
}
// three browsers at a time
const jobs = Array.from({ length: Math.ceil(all.length / 12) }, (_, i) => i * 12);
const worker = async () => { while (jobs.length) await render(jobs.shift()); };
Promise.all([worker(), worker(), worker()]).catch(e => { console.error(e); process.exit(1); });

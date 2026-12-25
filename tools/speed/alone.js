// A hand-drawn level where no painters work in the background (the game opened from a file, or painters that gave up on a slow
// computer). The page then paints ahead by itself, a picture at a time, on the card with the controls and in the middle of play
// (Quill.ahead): it runs the level's drawing hooks for places that are not in the picture yet. That must not change the game
// and must not hold it up. Here the computer pair plays, the page paints ahead on the card, after a few seconds and later on;
// everything the game knows is compared before and after, and the longest halt is measured.
//   node tools/speed/alone.js [codes, or w14, or all] [seconds=0,4,30] [--calls=300] [--show=14] [--stores]    (needs playwright: NODE_PATH=$(npm root -g))
// Prints "same" or what changed (--stores: in the kits' stores of pictures too). A fault it found: the race of 14-4 started over for ever.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const words = process.argv.slice(2).filter(a => !a.startsWith('--')), opt = (k, d) => { const a = process.argv.find(q => q.startsWith('--' + k)); return a ? a.split('=')[1] || true : d; };
const want = (words[0] || 'all').split(','), times = (words[1] || '0,4,30').split(',').map(Number), calls = +opt('calls', 300), stores = !!opt('stores', false), root = process.env.ROOT || path.join(__dirname, '..', '..');
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };

// runs in the page
async function look({ code, times, calls, names, stores }) {
  const P = __pipbo, i = LEVELS.findIndex((l, k) => levelCode(k) === code), out = [];
  const SKIP = /Canvas|Node|Context|Element|Path2D|Bitmap|Audio|Window|Worker|Promise|Weak|Font|Texture|WebGL|Gradient|Pattern|Document/;
  // (told apart by the object, not by the way there: many things in a level can be reached by two)
  const ids = new WeakMap(), label = []; let last = 0;
  const snap = () => {
    const m = new Map(), stack = [], seen = new Set();
    const val = (v, p) => { if (typeof v === 'function') return 'fn'; if (v === null || typeof v !== 'object') return v; if (!ids.has(v)) { ids.set(v, ++last); label[last] = p; } if (!seen.has(v)) { seen.add(v); stack.push(v); } return '#' + ids.get(v); };
    for (const n of names) { let v; try { v = (0, eval)(n); } catch (e) { continue; } m.set('|' + n, val(v, n)); }
    while (stack.length) {
      const v = stack.pop(), id = ids.get(v), p = label[id], at = k => id + '|' + k, kind = v.constructor ? v.constructor.name : ''; if (SKIP.test(kind)) continue;
      if (ArrayBuffer.isView(v)) { let h = v.length; for (let k = 0; k < v.length; k++) h = (h * 31 + v[k] * 1000) % 1e12; m.set(at('numbers'), h); continue; }
      if (v instanceof Map) { if (stores) m.set(at('size'), v.size); for (const [k, q] of v) if (typeof k !== 'object') { const o = val(q, p + '<' + k + '>'); if (stores) m.set(at('<' + k + '>'), o); } continue; }
      if (v instanceof Set) { if (stores) m.set(at('size'), v.size); continue; }
      if (Array.isArray(v)) m.set(at('length'), v.length); for (const k of Object.keys(v)) m.set(at(k), val(v[k], p + '.' + k));
    }
    return m;
  };
  const name = k => { const [id, q] = k.split('|'); return id ? label[+id] + '.' + q : q; }, say = v => String(v).slice(0, 24);
  const diff = (a, b) => { const o = [], of = m => new Set([...m.keys()].map(k => k.split('|')[0])), known = of(a), still = of(b); for (const [k, v] of a) if (!b.has(k)) { if (still.has(k.split('|')[0])) o.push(name(k) + ' gone'); } else if (!Object.is(v, b.get(k))) o.push(name(k) + ' ' + say(v) + ' -> ' + say(b.get(k))); for (const k of b.keys()) if (!a.has(k) && known.has(k.split('|')[0])) o.push(name(k) + ' new'); return o; };
  window.requestAnimationFrame = () => 0; G.manual = true; Painters.broken = true; let s = 7919;
  Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  P.loadLevel(i, 'ready'); G.introT = 0; G.cpuOn = [true, true];
  for (const at of times) {
    if (at > 0) { if (G.mode === 'ready') { G.mode = 'play'; const o = document.getElementById('overlay'); if (o) o.style.display = 'none'; } while (G.time < at && G.mode === 'play') { P.step(DT); G.clock += DT; } }
    if (G.mode !== 'play' && G.mode !== 'ready') { out.push([at, 'the game is over: ' + G.mode]); break; }
    P.render(1 / 60); let ms = 0, n = 0, sum = 0;
    const a = snap(); G.manual = false; Quill.opens = false; Quill._spots = null;
    for (; n < calls && sum < 40000; n++) { Quill._n = 7; const t0 = performance.now(); Quill.ahead(); if (!Quill._spots) break; const t = performance.now() - t0; ms = Math.max(ms, t); sum += t; if (!Quill._sky && !Quill._spots.length) { n++; break; } }
    G.manual = true; const own = /^(G|Cam|C)\./, d = diff(a, snap()).filter(q => !/^Quill\.|^Cam\._art|^Backdrop\.(_|cache|last)/.test(q) && (stores || own.test(q) || !/ new$|\.length /.test(q)));
    if (!Quill._spots) { out.push([at, 'same', 'no camera that travels: the page paints nothing ahead']); break; } out.push([at, d.length ? d : 'same', n + ' calls, longest ' + Math.round(ms) + ' ms, together ' + (sum / 1000).toFixed(1) + ' s' + (Quill._sky || Quill._spots.length ? ', not at an end' : '')]);
  }
  return out;
}

(async () => {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u === '/' ? 'index.html' : u);
    fs.readFile(f, (e, data) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(data); });
  }).listen(0);
  await new Promise(r => srv.on('listening', r));
  const files = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1]), own = {};
  for (const f of files) { const w = (f.match(/world(\d+)/) || [])[1] || 0; for (const m of fs.readFileSync(path.join(root, f), 'utf8').matchAll(/^(?:const|let|var) ([A-Za-z_$][\w$]*)/gm)) (own[w] = own[w] || []).push(m[1]); }
  const b = await chromium.launch(); let bad = 0;
  const open = async () => { const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.on('pageerror', e => console.log('ERROR', e.message)); await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); return p; };
  let p = await open(); const list = (await p.evaluate(() => LEVELS.map((l, k) => [levelCode(k), !!l.drawn]))).filter(([c, y]) => y && (want.includes('all') || want.includes(c) || want.includes('w' + c.split('-')[0]))).map(q => q[0]); await p.close();
  for (const code of list) {
    p = await open(); const names = ['G', 'Cam', 'C', 'Lumen', 'Backdrop', 'CPU', 'FX', ...(own[code.split('-')[0]] || [])];
    try { for (const [at, d, note] of await p.evaluate(look, { code, times, calls, names, stores })) { const same = !Array.isArray(d); if (!same) bad++; console.log(code, 'at ' + at + ' s:', same ? d : d.length + ' changed', note ? '(' + note + ')' : ''); if (!same) for (const q of d.slice(0, +opt('show', 14))) console.log('     ' + q); } } catch (e) { bad++; console.log(code, 'FAILED', e.message.slice(0, 400)); }
    await p.close();
  }
  console.log(bad ? bad + ' times something was changed' : 'All ' + list.length + ' levels stay as they were.'); await b.close(); srv.close(); process.exitCode = bad ? 1 : 0;
})();

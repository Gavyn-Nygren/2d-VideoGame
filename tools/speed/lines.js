// Hair-thin lines between tiles that the older copy of the game does not show: both copies play the same moments at 3200 x 1800
// in one page, and straight lines of 20 px or more that only the new picture has are listed.
//   node tools/speed/lines.js <old copy> <new copy> <codes> [seconds, 12] [folder for the pictures]
// "|1524 x3 from 420 (-6.4)": a line down the picture at x = 1524, three pieces of 20 px, the first at y = 420, 6.4 darker than
// what is beside it. One or two short ones are mostly fine marks that have become crisper: look at the pictures. The same distance
// between several is a joint between tiles that falls in the middle of a pixel: see Pictures.scale in js/pictures.js.
const fs = require('fs'), http = require('http'), os = require('os'), path = require('path'), { chromium } = require('playwright');
const [A, B, codes, times = '12', out = path.join(os.tmpdir(), 'pipbo-lines')] = process.argv.slice(2), roots = [A, B].map(d => path.resolve(d));
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };

// in the page: play copy i up to t seconds and read its picture as brightness
function prepare() {
  window.shot = (i, code, t, first) => {
    const w = document.getElementById('f' + i).contentWindow, P = w.__pipbo, G = P.G, cv = w.document.getElementById('game');
    if (first) {
      w.__seed(7); w.document.getElementById('overlay').style.display = 'none'; cv.width = 3200; cv.height = 1800;
      P.Lumen.force = 0; G.manual = true; G.cpuOn = [true, true]; G.clock = 0; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0;
    }
    while (G.time < t && G.mode === 'play') {
      P.step(P.DT); G.clock += P.DT;
      if (G.tickN % 4 === 0) { for (const q of G.players) if (q.alive) P.heroAnim(q); P.updateParticles(P.DT * 4); }
    }
    for (let k = 0; k < 2; k++) { w.__seed(99); P.render(1 / 60); }
    const c = window['c' + i] = document.createElement('canvas'); c.width = 3200; c.height = 1800;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0);
    const d = g.getImageData(0, 0, 3200, 1800).data, L = new Float32Array(3200 * 1800);
    for (let k = 0; k < L.length; k++) L[k] = d[k * 4] * 0.3 + d[k * 4 + 1] * 0.59 + d[k * 4 + 2] * 0.11;
    return L;
  };
  window.compare = (code, t, first) => {
    const a = shot(0, code, t, first), b = shot(1, code, t, first), N = 20, found = new Map(); let sum = 0;
    for (let k = 0; k < a.length; k++) sum += Math.abs(a[k] - b[k]);
    // u runs across the lines, v along them; a line differs from what lies 2 px to either side of it, all along a piece of N px
    const scan = (across, along, su, sv, name) => {
      for (let u = 7; u < across - 7; u++) {
        let now = 0, old = 0, size = 0, n = 0;
        for (let v = 0; v < along; v++) {
          const o = u * su + v * sv, l = b[o - 2 * su], r = b[o + 2 * su], l0 = a[o - 2 * su], r0 = a[o + 2 * su], q = Math.abs(l - r) > 6 ? 0 : b[o] - (l + r) / 2;
          now += q; size += Math.abs(q); old += Math.abs(l0 - r0) > 6 ? 0 : a[o] - (l0 + r0) / 2;
          if (++n < N) continue;
          const m = now / N, m0 = old / N;
          if (Math.abs(m) > 2.2 && Math.abs(m0) < Math.abs(m) * 0.35 && size / N < Math.abs(m) * 1.5) {
            // not where the old picture has a mark of its own nearby
            const p = []; for (let w = -7; w <= 7; w++) { let s = 0; for (let k = v - N + 1; k <= v; k++) s += a[(u + w) * su + k * sv]; p.push(s / N); }
            const s0 = (p[0] + p[1] + p[2]) / 3, s1 = (p[12] + p[13] + p[14]) / 3;
            if (p.every((x, w) => Math.abs(x - (s0 + (s1 - s0) * w / 14)) <= Math.max(1.1, Math.abs(m) * 0.5))) { const k = name + u; if (!found.has(k)) found.set(k, []); found.get(k).push([v - N + 1, m.toFixed(1)]); }
          }
          now = old = size = n = 0;
        }
      }
    };
    scan(3200, 1800, 1, 3200, '|'); scan(1800, 3200, 3200, 1, '-');
    const list = [...found].sort((p, q) => q[1].length - p[1].length);
    return { mean: (sum / a.length).toFixed(2), lines: list.length, text: list.slice(0, 7).map(([k, v]) => `${k} x${v.length} from ${v[0][0]} (${v[0][1]})`).join('; ') };
  };
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => {
    const [, i, f] = /^\/([01])\/([^?]*)/.exec(q.url) || [];
    if (!f) { r.setHeader('content-type', 'text/html'); r.end('<body></body>'); return; }
    fs.readFile(path.join(roots[i], decodeURIComponent(f)), (e, d) => { if (e) r.statusCode = 404; else r.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream'); r.end(d); });
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { let s = 1; Math.random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; window.__seed = n => { s = n; }; window.requestAnimationFrame = () => 0; });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.evaluate(prepare);
  await p.evaluate(async () => {
    for (const i of [0, 1]) { const f = document.createElement('iframe'); f.id = 'f' + i; f.style.cssText = 'width:960px;height:540px'; f.src = `/${i}/index.html?lumen=0`; document.body.append(f); }
    for (const i of [0, 1]) { const f = document.getElementById('f' + i); while (!f.contentWindow.__pipbo || f.contentDocument.fonts.status !== 'loaded') await new Promise(r => setTimeout(r, 100)); }
  });
  for (const code of codes.split(',')) for (const [n, t] of times.split(',').map(Number).entries()) {
    const r = await p.evaluate(([code, t, first]) => compare(code, t, first), [code, t, !n]);
    console.log(code, t + ' s', 'difference', r.mean, 'lines', r.lines, r.text);
    if (r.lines) for (const i of [0, 1]) fs.writeFileSync(path.join(out, `${code}-${t}-${['old', 'new'][i]}.png`), Buffer.from((await p.evaluate(i => window['c' + i].toDataURL('image/png'), i)).split(',')[1], 'base64'));
  }
  await b.close(); srv.close();
})();

// is the picture the same? A = one copy of the game, B = another: pixel differences of the same moments (seeded, light on)
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const [A, B, codes, times = '6', W1 = '1600', out = require('path').join(require('os').tmpdir(), 'pipbo-same')] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async root => { const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => console.log('ERR', root, e.message)); p.on('console', m => { if (/error|warning/.test(m.type()) && !/ReadPixels|willReadFrequently/.test(m.text())) console.log(root.slice(-12), m.text().slice(0, 300)); });
    await p.addInitScript(() => { let s = 1; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; Math.random = r; window.__seed = n => { s = n; }; });
    await p.goto('file://' + path.resolve(root, 'index.html') + '?lumen=1'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded'); await p.evaluate(() => { window.requestAnimationFrame = () => 0; }); return p; };
  const pa = await open(A), pb = await open(B);
  const shot = (p, code, t, W1, first) => p.evaluate(({ code, t, W1, first }) => { const P = __pipbo, G = P.G, cv = document.getElementById('game'); if (first) { __seed(7); const i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code); document.getElementById('overlay').style.display = 'none'; cv.width = W1; cv.height = W1 * 9 / 16; G.clock = 100; G.manual = true; G.cpuOn = [true, true]; G.clock = 0; P.loadLevel(i); G.introT = 0; G.tickN = 0; }
    while (G.time < t && G.mode === 'play') { P.step(P.DT); G.clock += P.DT; if (G.tickN % 4 === 0) { for (const q of G.players) if (q.alive) P.heroAnim(q); P.updateParticles(P.DT * 4); } }
    for (let k = 0; k < 3; k++) { __seed(99); P.render(1 / 60); } return cv.toDataURL('image/png'); }, { code, t, W1, first });
  for (const code of codes.split(',')) { let first = true; for (const t of times.split(',').map(Number)) {
    const [x, y] = await Promise.all([shot(pa, code, t, +W1, first), shot(pb, code, t, +W1, first)]); first = false;
    const r = await pa.evaluate(async ([x, y]) => { const im = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); }; const a = await im(x), b2 = await im(y); let n1 = 0, n8 = 0, mx = 0, sum = 0, at = null; for (let i = 0; i < a.data.length; i++) { const d = Math.abs(a.data[i] - b2.data[i]); if (d) { sum += d; if (d > 2) n1++; if (d > 8) n8++; if (d > mx) { mx = d; at = [(i >> 2) % a.width, Math.floor((i >> 2) / a.width)]; } } } return { mean: +(sum / a.data.length).toFixed(4), over2: +(n1 / a.data.length * 100).toFixed(3) + '%', over8: +(n8 / a.data.length * 100).toFixed(3) + '%', max: mx, at }; }, [x, y]);
    console.log(code, 't' + t, JSON.stringify(r));
    for (const [n, u] of [['a', x], ['b', y]]) fs.writeFileSync(`${out}/${code}-${t}-${n}.png`, Buffer.from(u.split(',')[1], 'base64')); } }
  await b.close();
})();

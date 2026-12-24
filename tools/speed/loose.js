// Which pictures cost the graphics chip more than they should? (js/pictures.js)
//   node tools/speed/loose.js <codes> [secs] [width]
//     shrunk    a picture nobody called finished with Pictures.still(cv) is drawn smaller than it is
//     enlarged  a picture is painted for less than the screen has, and enlarged with the 'high' filter. How many screens of it
// Nothing is really copied, so it is quick at any width: 3200 is a laptop with a sharp screen.
const { chromium } = require('playwright'), path = require('path'), [codes, secs = '12', width = '3200'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  for (const code of codes.split(',')) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } }); await p.goto('file://' + path.resolve(__dirname, '../../index.html')); await p.waitForFunction(() => window.__pipbo);
    const r = await p.evaluate(async ({ code, secs, width }) => {
      window.requestAnimationFrame = () => 0; const P = __pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), cv = document.getElementById('game'); document.getElementById('overlay').style.display = 'none'; cv.width = width; cv.height = width * 9 / 16; P.Lumen.force = 0;
      G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; P.render(1 / 60);
      const by = {}; let frames = 0;
      ctx.drawImage = function (im, ...a) {
        if (this.imageSmoothingQuality !== 'low' && this.imageSmoothingEnabled && im.width > 1) {
          const n = a.length, m = this.getTransform(), kx = n === 8 ? a[6] / a[2] : n === 4 ? a[2] / im.width : 1, ky = n === 8 ? a[7] / a[3] : n === 4 ? a[3] / im.height : 1, s = Math.min(Math.abs(kx) * Math.hypot(m.a, m.b), Math.abs(ky) * Math.hypot(m.c, m.d));
          if (s > 1.001 || s > 0 && s < 0.999 && !Pictures._small.has(im)) {
            const at = n === 8 ? a.slice(4) : n === 4 ? a : [a[0], a[1], im.width, im.height], c = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => [m.a * (at[0] + at[2] * u) + m.c * (at[1] + at[3] * v) + m.e, m.b * (at[0] + at[2] * u) + m.d * (at[1] + at[3] * v) + m.f]), span = (k, max) => Math.max(0, Math.min(max, Math.max(...c.map(q => q[k]))) - Math.max(0, Math.min(...c.map(q => q[k]))));
            const w = new Error().stack.split('\n').slice(2).map(l => (l.match(/at (?:Object\.)?(\S+) .*?([\w-]+\.js):(\d+)/) || []).slice(1)).filter(q => q.length && !/pictures|lens/.test(q[1])).slice(0, 2).map(q => q[0] + ' ' + q[1] + ':' + q[2]).join(' < ');
            const id = (s > 1 ? 'enlarged ' : 'shrunk ') + w, q = by[id] = by[id] || { n: 0, px: 0, s, area: 0 }; q.n++; q.px = Math.max(q.px, im.width * im.height); q.s = s > 1 ? Math.max(q.s, s) : Math.min(q.s, s); q.area += span(0, canvas.width) * span(1, canvas.height) / canvas.width / canvas.height;
          }
        }
      };
      const t0 = performance.now(); while (G.mode === 'play' && G.time < secs && performance.now() - t0 < 20000) { for (let k = 0; k < 60 && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; } P.render(1 / 60); frames++; }
      return Object.entries(by).sort((x, y) => y[1].area - x[1].area).slice(0, 8).map(([k, q]) => `${(q.area / frames).toFixed(2)} screens in ${(q.n / frames).toFixed(1)} pictures a frame, up to ${(q.px / 1e6).toFixed(2)} million pixels, scale ${q.s.toFixed(2)}: ${k}`);
    }, { code, secs: +secs, width: +width });
    console.log(code, r.length ? '' : 'none'); for (const l of r) console.log('   ' + l); await p.close();
  }
  await b.close();
})();

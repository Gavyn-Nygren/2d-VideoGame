// When the picture shakes, does the last one show in a strip along the edges?
//   node tools/quill/edges.js <codes> [secs]      the computer plays; every four seconds the picture is shaken over a magenta ground
// Prints the moments at which magenta was left along an edge.
const { chromium } = require('playwright'), path = require('path'), [codes, secs = '60'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } });
  await p.goto('file://' + path.resolve(__dirname, '../../index.html')); await p.waitForFunction(() => window.__pipbo);
  for (const code of codes.split(',')) {
    const bad = await p.evaluate(({ code, secs }) => {
      window.requestAnimationFrame = () => 0; const P = __pipbo, G = P.G, out = []; document.getElementById('overlay').style.display = 'none';
      G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0; P.render(1 / 60);
      const w = canvas.width, h = canvas.height;
      for (let t = 4; t <= secs; t += 4) {
        for (let k = 0; k < 480; k++) P.step(1 / 120);
        let most = 0;
        for (let k = 0; k < 4; k++) {
          G.shake = 1; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#ff00ff'; ctx.fillRect(0, 0, w, h); ctx.restore(); P.render(1 / 60);
          let n = 0; for (const r of [[0, 0, w, 1], [0, h - 1, w, 1], [0, 0, 1, h], [w - 1, 0, 1, h]]) { const d = ctx.getImageData(...r).data; for (let q = 0; q < d.length; q += 4) if (d[q] > 110 && d[q + 2] > 110 && d[q + 1] < 0.45 * d[q]) n++; }
          most = Math.max(most, n);
        }
        G.shake = 0; if (most > 40) out.push(t + ' s (' + most + ' px)');
      }
      return out;
    }, { code, secs: +secs });
    console.log(code, bad.length ? 'a strip at ' + bad.join(', ') : 'no strips');
  }
  await b.close();
})();

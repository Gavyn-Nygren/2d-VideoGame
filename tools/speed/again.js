// Does a level paint its pictures again and again? (A store that is too small for what is on the screen does that every frame:
// 22-3 did when the ship heeled over, about a second for each picture.)
//   node tools/speed/again.js <codes> [secs] [width]      the computer plays; nothing is really drawn, so it is quick
// Prints how many frames painted something new, how many million pixels, and the painters behind it when it is more than a few.
const { chromium } = require('playwright'), path = require('path'), [codes, secs = '60', width = '3200'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  for (const code of codes.split(',')) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    await p.addInitScript(() => { window.__made = []; const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width'); Object.defineProperty(HTMLCanvasElement.prototype, 'width', { get: d.get, set(v) { d.set.call(this, v); if (window.__on && v > 1) window.__made.push([this, new Error().stack]); } }); });
    await p.goto('file://' + path.resolve(__dirname, '../../index.html')); await p.waitForFunction(() => window.__pipbo);
    const r = await p.evaluate(async ({ code, secs, width }) => {
      window.requestAnimationFrame = () => 0; const P = __pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), cv = document.getElementById('game'); document.getElementById('overlay').style.display = 'none'; cv.width = width; cv.height = width * 9 / 16; P.Lumen.force = 0;
      const Q = CanvasRenderingContext2D.prototype; for (const k of ['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText', 'drawImage', 'clip']) Q[k] = () => {}; ctx.drawImage = () => {};
      G.manual = true; G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; P.render(1 / 60); window.__on = true;
      const by = {}; let frames = 0, busy = 0, px = 0; const t0 = performance.now();
      while (G.mode === 'play' && G.time < secs && performance.now() - t0 < 25000) {
        for (let k = 0; k < 12 && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; } __made.length = 0; P.render(1 / 60); frames++; let f = 0;
        for (const [c, st] of new Map(__made)) { const n = c.width * c.height / 1e6; f += n; const w = st.split('\n').slice(2).map(l => (l.match(/at (?:Object\.)?(\S+) .*?([\w-]+\.js):(\d+)/) || []).slice(1)).filter(q => q.length).slice(0, 3).map(q => q[0] + ' ' + q[1] + ':' + q[2]).join(' < '); by[w] = (by[w] || 0) + n; }
        px += f; if (f > 0.02) busy++; if (frames % 40 === 0) await new Promise(r => setTimeout(r, 0));
      }
      return { t: G.time.toFixed(0), frames, busy, px: px.toFixed(0), by: Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => v.toFixed(0) + 'M ' + k) };
    }, { code, secs: +secs, width: +width });
    console.log(`${code} ${r.t} s: ${r.busy} of ${r.frames} frames painted, ${r.px}M pixels`); if (r.busy > r.frames * 0.25 || r.px / r.frames > 1) for (const l of r.by) console.log('     ' + l); await p.close();
  }
  await b.close();
})();

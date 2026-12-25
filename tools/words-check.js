#!/usr/bin/env node
// Finds words that cannot be read: printed on top of each other, cut off at the picture's edge, or under the Menu button.
//   node tools/words-check.js [level codes, comma separated, or "all"] [--fps=3] (pictures a second) [--max=330] [--min=2] [--shots=dir]
// The computer plays both seats while every fillText on the game's canvas is measured. A line in the answer: how many pictures
// showed it, when it was seen first, and the words. Signs and labels that belong to the scenery may be listed too: look before
// you change anything. --min hides what was seen in fewer pictures; --shots saves a picture of every find.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const args = process.argv.slice(2), list = args.find(a => !a.startsWith('--')) || 'all';
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const fps = +opt('fps', 3), max = +opt('max', 330), min = +opt('min', 2), shots = opt('shots', '');

// runs in the page: notes where each text on the game's canvas lands, in picture px
function listen() {
  const proto = CanvasRenderingContext2D.prototype, fill = proto.fillText, stroke = proto.strokeText, W = 960, H = 540;
  window.__words = []; let lined = '';
  proto.strokeText = function (s, ...a) { if (this.canvas.id === 'game') lined = String(s); return stroke.call(this, s, ...a); };
  proto.fillText = function (s, x, y, ...a) {
    fill.call(this, s, x, y, ...a); s = String(s); if (this.canvas.id !== 'game' || s.trim().length < 2) return; // (single letters are key caps and comic lettering)
    const m = this.getTransform(), z = this.canvas.width / W, size = parseFloat((/([\d.]+)px/.exec(this.font) || [0, 10])[1]), w = this.measureText(s).width, h = size * 0.7;
    if (Math.abs(m.b) > Math.abs(m.a) * 0.35 || this.globalAlpha < 0.4) return;
    const l = this.textAlign === 'center' ? x - w / 2 : this.textAlign === 'right' || this.textAlign === 'end' ? x - w : x, t = this.textBaseline === 'middle' ? y - h / 2 : this.textBaseline === 'top' ? y : y - h;
    const p = [[l, t], [l + w, t], [l, t + h], [l + w, t + h]].map(([a, b]) => [(m.a * a + m.c * b + m.e) / z, (m.b * a + m.d * b + m.f) / z]), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    __words.push({ s, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), lined: lined === s }); lined = '';
  };
  window.__faults = () => {
    const out = [], area = q => (q.x1 - q.x0) * (q.y1 - q.y0), both = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    const list = __words.filter(q => q.x1 > 0 && q.x0 < W && q.y1 > 0 && q.y0 < H && area(q) > 20);
    for (const id of ['menuBtn', 'toast']) { const e = document.getElementById(id), g = document.getElementById('game').getBoundingClientRect(); if (!e || e.hidden) continue; const r = e.getBoundingClientRect(), k = W / g.width; if (r.width) list.push({ s: id === 'toast' ? 'toast: ' + e.textContent : '[Menu button]', x0: (r.left - g.left) * k, x1: (r.right - g.left) * k, y0: (r.top - g.top) * k, y1: (r.bottom - g.top) * k, dom: true }); }
    list.forEach((a, i) => {
      if (a.lined && ((a.x0 < -4 && a.x1 > 30) || (a.x1 > W + 4 && a.x0 < W - 30) || (a.y0 < -3 && a.y1 > 4) || (a.y1 > H + 3 && a.y0 < H - 4))) out.push('cut off: ' + a.s);
      for (const b of list.slice(i + 1)) if (a.s !== b.s && !(a.dom && b.dom) && both(a, b) > Math.min(area(a), area(b)) * 0.14) out.push('on top of each other: ' + a.s + '  ><  ' + b.s);
    });
    return out;
  };
}

if (require.main !== module) { module.exports = { listen }; return; } // (tools/w13/people.js --words reads along with wilder players)

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on('pageerror', e => console.log('page error:', String(e).slice(0, 200)));
  await page.addInitScript(listen);
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?lumen=0');
  await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0; const say = window.toast; let said = -9; window.toast = m => { say(m); said = __pipbo.G.clock; };
    window.__toastEnd = () => { if (__pipbo.G.clock - said > 2.6) document.getElementById('toast').hidden = true; };
  });
  const codes = list === 'all' ? await page.evaluate(() => __pipbo.LEVELS.map((l, i) => __pipbo.levelCode(i))) : list.split(',');
  for (const code of codes) {
    const known = await page.evaluate(async c => {
      const P = __pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === c); if (i < 0) return false;
      document.getElementById('overlay').style.display = 'none'; G.manual = true; G.cpuOn = [true, true]; if (P.LEVELS[i].view3d) await P.K3D.need(); P.loadLevel(i); G.introT = 0; P.K3D.noRender = true; return true; // (a 3D level's own picture isn't needed)
    }, code);
    if (!known) { console.log(code, 'no such level'); continue; }
    const seen = new Map(); let t = 0, mode = 'play';
    while (mode === 'play' && t < max) {
      t += 1 / fps;
      const r = await page.evaluate(n => {
        const P = __pipbo, G = P.G; for (let k = 0; k < n && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; }
        if (P.updateParticles) P.updateParticles(n * P.DT); __toastEnd(); __words.length = 0; P.render(n * P.DT); return [G.mode, __faults()];
      }, Math.round(120 / fps));
      mode = r[0];
      for (const f of new Set(r[1])) {
        const k = f.replace(/\d+/g, '#'), q = seen.get(k) || { n: 0, t, f }; q.n++; seen.set(k, q);
        if (shots && q.n === min) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, code + '-t' + t.toFixed(1).padStart(5, '0') + '.jpg'), quality: 80 }); }
      }
    }
    const list = [...seen.values()].filter(q => q.n >= min).sort((a, b) => a.t - b.t);
    console.log(code, list.length ? '' : 'every word can be read', '(' + Math.round(t) + ' s)'); for (const q of list) console.log('   ' + String(q.n).padStart(4) + 'x from ' + q.t.toFixed(1).padStart(5) + ' s  ' + q.f.slice(0, 170));
  }
  await browser.close();
})();

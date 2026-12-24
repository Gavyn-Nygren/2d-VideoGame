#!/usr/bin/env node
// Finds backdrop layers whose own top or bottom edge comes into the picture: a pole or a pipe that ends in mid-air, because
// the layers sink as the camera climbs. Give such a layer `tall` (js/backdrop.js) and paint it from y = -tall.
//   node tools/w16/edges.js [level codes, comma separated] [--secs=170]
// The computer plays both seats. An edge counts only where the layer has paint on it and the scene shows.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), codes = (args.find(a => !a.startsWith('--')) || '16-1,16-2,16-3,16-4').split(',');
const secs = +(args.find(a => a.startsWith('--secs=')) || '--secs=170').slice(7);

// in the page: play one level and note every edge that shows
function watch({ code, secs }) {
  const P = window.__pipbo, G = P.G, found = {}, edges = new Map(); let scene = '', box = [-1e9, 1e9, -1e9, 1e9];
  window.requestAnimationFrame = () => 0; G.manual = true; G.cpuOn = [true, true]; P.loadLevel(P.LEVELS.findIndex((l, i) => P.levelCode(i) === code)); G.introT = 0;
  const painted = (cv, top) => { // which columns of a layer have paint on their first or last row
    if (!edges.has(cv)) edges.set(cv, {}); const e = edges.get(cv), k = top ? 'top' : 'bottom'; if (e[k]) return e[k];
    const row = document.createElement('canvas'); row.width = cv.width; row.height = 1; const c = row.getContext('2d'); c.drawImage(cv, 0, top ? 0 : cv.height - 1, cv.width, 1, 0, 0, cv.width, 1);
    const d = c.getImageData(0, 0, cv.width, 1).data; return e[k] = Array.from({ length: cv.width }, (_, i) => d[i * 4 + 3] > 60);
  };
  const part = CQ.scene, draw = Backdrop.draw;
  CQ.scene = function (n, y, x0 = -1e5, y0 = -1e5, x1 = 1e5, y1 = 1e5) { box = [Cam.sx(x0), Cam.sx(x1), Cam.sy(y0), Cam.sy(y1)]; try { return part.call(this, n, y, x0, y0, x1, y1); } finally { box = [-1e9, 1e9, -1e9, 1e9]; } };
  Backdrop.draw = function (n) { scene = n; return draw.call(this, n); };
  Backdrop.strip = function (q) { // (nothing is copied here: only where it would go)
    const { s, ox, oy } = this.spot(q.L.par, q.w), y = H - H * s + oy, left = W / 2 + (ox - W / 2) * s, top = y - (q.L.tall || 0) * s, end = y + H * s;
    for (const [shows, at, up] of [[top > 0.6, top, true], [end < H - 0.6 && !q.L.below, end, false]]) {
      if (!shows || at < box[2] || at > box[3]) continue; const row = painted(q.cv, up); let n = 0;
      for (let x = Math.max(0, box[0]); x < Math.min(W, box[1]); x += 4) if (row[Math.floor((((x - left) / s) % q.w + q.w) % q.w / q.w * row.length)]) n++;
      if (!n) continue; const k = `${scene}, layer ${q.L.par}: its ${up ? 'top' : 'bottom'}`, f = found[k] = found[k] || { px: 0, n: 0, at: 0 }, px = up ? at : H - at; f.n++; if (px > f.px) { f.px = px; f.at = G.time; }
    }
  };
  for (let k = 0; k < secs * 120 && G.mode === 'play'; k++) { P.step(P.DT); G.clock += P.DT; if (k % 24 === 0) P.render(); }
  return Object.entries(found).map(([k, f]) => `${k} shows, up to ${f.px.toFixed(0)} px (at ${f.at.toFixed(1)} s), in ${f.n} pictures`);
}

(async () => {
  const browser = await chromium.launch(); let bad = 0;
  await Promise.all(codes.map(async code => {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.on('pageerror', e => { bad++; console.log(code, 'error:', e.message); });
    await page.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo);
    const list = await page.evaluate(watch, { code, secs }); bad += list.length; console.log(code, list.length ? '\n  ' + list.join('\n  ') : 'no edge shows'); await page.close();
  }));
  await browser.close(); process.exitCode = bad ? 1 : 0;
})();

#!/usr/bin/env node
// Every painter of the drawn garden (js/levels/world31/garden-pen.js) on one sheet: node tools/w31/garden-sheet.js <out.jpg> [name,name...]
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
const pos = process.argv.slice(2);
(async () => {
  const out = pos[0] || 'build/garden.jpg'; fs.mkdirSync(path.dirname(out), { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => console.log('ERR', e.stack || e)); page.on('console', m => m.type() === 'error' && console.log(m.text()));
  await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo);
  const res = await page.evaluate(only => {
    window.requestAnimationFrame = () => 0; Quill.set ? 0 : 0; const was = Quill.on; Quill.on = () => true;
    const cv = document.createElement('canvas'), cw = 230, ch = 250, D = {
      blade: c => { for (let i = 0; i < 4; i++) GDN.blade(c, 60 + i * 34, 235, 200 - i * 20, (i - 1.5) * 50, 14 + i * 5, ['#6fae4a', '#86bd52', '#5b9a4a', '#a0c45a'][i], i + 1); },
      tuft: c => GDN.tuft(c, 115, 235, 190, 9, '#6fae4a', 3), stalk: c => GDN.stalk(c, 115, 235, 200, 20, 9, '#5f9a45', 4, 3),
      daisy: c => GDN.daisy(c, 115, 235, 185, {}, 2), sunflower: c => GDN.sunflower(c, 115, 235, 185, {}, 2), poppy: c => GDN.poppy(c, 115, 235, 185, {}, 2), tulip: c => GDN.tulip(c, 115, 235, 200, {}, 2),
      bell: c => GDN.bell(c, 90, 235, 210, {}, 2), puff: c => GDN.puff(c, 115, 235, 190, {}, 2), lavender: c => GDN.lavender(c, 115, 235, 200, {}, 2), clover: c => GDN.clover(c, 115, 235, 190, '#4fa045', 2),
      foxglove: c => GQ.foxglove(c, 115, 235, 215, {}, 2), allium: c => GQ.allium(c, 115, 235, 190, {}, 2), corn: c => GQ.corn(c, 115, 235, 190, {}, 2), holly: c => GQ.holly(c, 115, 235, 215, {}, 2),
      hosta: c => GDN.hosta(c, 115, 235, 120, '#4f8f56', 2), moss: c => GDN.moss(c, 20, 210, x => 160 + Math.sin(x * 0.03) * 20, 40, '#7aa843', 2), shroom: c => GDN.shroom(c, 115, 235, 190, {}, 2),
      boulder: c => GDN.boulder(c, 115, 235, 210, 150, {}, 3), pot: c => GDN.pot(c, 115, 235, 190, {}, 2), can: c => GDN.can(c, 100, 235, 130), gnome: c => GDN.gnome(c, 115, 238, 215, {}), boot: c => GDN.boot(c, 90, 235, 190),
      planks: c => GDN.planks(c, 230, 30, 250, 46, '#b98a5a', 2), home: c => GDN.home(c, 115, 235, 120, {}), lantern: c => GDN.lantern(c, 115, 235, 200), barrow: c => GDN.barrow(c, 115, 235, 100), head: c => GDN.head(c, 115, 125, 100, '#f0a0b8', '#f0c050', {}) };
    const names = Object.keys(D).filter(k => !only || only.includes(k)), cols = only ? Math.min(4, names.length) : 6, K = only ? 3 : 2; cv.width = cw * cols * K; cv.height = ch * Math.ceil(names.length / cols) * K; const c = cv.getContext('2d'); c.scale(K, K); c.fillStyle = '#cfd8c0'; c.fillRect(0, 0, 9999, 9999); const ms = {};
    names.forEach((n, i) => { c.save(); c.translate(i % cols * cw, Math.floor(i / cols) * ch); c.beginPath(); c.rect(0, 0, cw, ch); c.clip(); const t = performance.now(); D[n](c); ms[n] = Math.round(performance.now() - t); c.restore(); }); Quill.on = was; return { url: cv.toDataURL('image/jpeg', 0.92), ms };
  }, pos[1] ? pos[1].split(',') : null);
  fs.writeFileSync(out, Buffer.from(res.url.split(',')[1], 'base64')); console.log(out, JSON.stringify(res.ms)); await browser.close();
})();

#!/usr/bin/env node
// 35-1 Moonwick Academy at a real keyboard: one person beside the computer, played through key presses in the browser (the game's
// own listeners and pollInput), not by setting p.input as the other tools do. What the person wants comes from the class's brain;
// it reaches the game only as W A S D and F, or the arrows and /. So a key that a class forgets to read (the up key is the jump
// key on a keyboard, input.up is a controller's stick), or one that is named wrongly, leaves the class unfinished.
//   node tools/w35/keys.js [class,class | all] [--as=pip,bo] [--max=500 (s of play)] [--jobs=4]
'use strict';
const path = require('path'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const ORDER = ['broom', 'lift', 'cauldron', 'glow', 'morph', 'size', 'frostflame', 'shield', 'portal', 'beast', 'exam', 'duel'], first = args.find(a => !a.startsWith('--')) || 'all';

// (runs in the page)
function play({ cls, me, max }) {
  window.requestAnimationFrame = () => 0; for (const k of ['overlay', 'toast']) { const e = document.getElementById(k); if (e) { e.style.display = 'none'; e.hidden = true; } }
  let s = 991 + me; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const P = window.__pipbo, G = P.G, DT = P.DT, KEY = me ? { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', down: 'ArrowDown', act: 'Slash' } : { left: 'KeyA', right: 'KeyD', jump: 'KeyW', down: 'KeyS', act: 'KeyF' };
  G.manual = true; G.cpuOn = [me !== 0, me !== 1]; P.CPU.skillOf = ['normal', 'normal']; P.MODES.wizschool.test.jump(cls, { seed: 5 }); G.cpuOn = [me !== 0, me !== 1]; G.introT = 0;
  const down = {}, brain = P.CPU.brains.wizschool, mind = {}, send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true, cancelable: true })), used = {};
  let n = 0; const start = G.mst.phase; for (; n < max / DT && G.mode === 'play' && G.mst.phase === start && !G.mst.cut; n++) {
    const p = G.players[me], o = G.players[1 - me]; let want = {}; try { want = brain.think(mind, p, o, DT, cpuInfo(p)) || {}; } catch (e) { return { done: false, err: String(e) }; }
    for (const k of Object.keys(KEY)) {
      const w = k === 'jump' ? want.jump || want.up : want[k], on = w === 'tap' ? !(down[k] > 0) : !!w;
      if (on && !(down[k] > 0)) { send('keydown', KEY[k]); used[k] = (used[k] || 0) + 1; down[k] = w === 'tap' ? 6 : 1; }
      else if (down[k] > 1) down[k]--; else if (!on && down[k] > 0) { send('keyup', KEY[k]); down[k] = 0; }
    }
    P.pollInput(DT); P.step(DT); G.clock += DT; if (n % 60 === 0) { G.particles.length = 0; }
  }
  const st = G.mst; return { done: !!st.cut || st.phase !== start || G.mode !== 'play', secs: Math.round(n * DT), used, at: st.ph && G.players.map(p => Math.round(p.x + st.cam.x) + ',' + Math.round(p.y + p.h + st.cam.y)).join(' / ') };
}
(async () => {
  const jobs = []; for (const c of first === 'all' ? ORDER : first.split(',')) for (const w of opt('as', 'pip,bo').split(',')) jobs.push([c, w]);
  const b = await chromium.launch(); let bad = 0; const n = jobs.length;
  await Promise.all(Array.from({ length: +opt('jobs', 4) }, async () => { for (let j; (j = jobs.shift());) {
    const page = await b.newPage(); page.on('pageerror', e => { bad++; console.log('page error:', String(e).slice(0, 200)); });
    await page.goto('file://' + path.resolve(opt('root', path.join(__dirname, '..', '..')), 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
    const r = await page.evaluate(play, { cls: ORDER.indexOf(j[0]), me: j[1] === 'bo' ? 1 : 0, max: +opt('max', 500) }); if (!r.done) bad++;
    console.log(`${r.done ? 'ok   ' : 'FAULT'} ${j[0].padEnd(10)} as ${j[1].padEnd(3)} ${r.secs} s, keys ${JSON.stringify(r.used)}${r.done ? '' : ' ' + (r.err || r.at)}`); await page.close();
  } }));
  console.log(`--- ${n - bad} of ${n} classes finished with real keys`); await b.close(); process.exit(bad ? 1 : 0);
})();

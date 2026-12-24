// 25-1 Defend the Heart: every zombie and boss drawn in every pose it has, and as it falls. A pose that is seldom seen (the
// Behemoth throwing somebody, wave 12 and later) can hide an error from whole games, for the game goes on when a picture fails.
//   node tools/w25/poses.js [picture.png]      (says which poses failed; the picture shows them all in rows)
'use strict';
const path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => console.log('page error:', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?lumen=0'); await p.waitForFunction(() => window.__pipbo && document.fonts.status === 'loaded');
  const out = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; G.manual = true; loadLevel(LEVELS.findIndex((l, k) => levelCode(k) === '25-1')); G.introT = 0; if (typeof readyGo === 'function') readyGo(); step(DT); step(DT); render(1 / 60);
    const T = 32, st = G.mst, move = kind => ({ type: 'move', kind, dur: 0.5, x0: 10, y0: 13, tx: 11, ty: 13 }), dig = (tx, ty) => ({ type: 'dig', tx, ty });
    const ACTS = { walk: move('walk'), jump: move('jump'), climb: move('climb'), fall: move('fall'), 'dig on': dig(11, 13), 'dig down': dig(10, 14), 'dig up': dig(10, 12), chew: { type: 'chew' }, wait: { type: 'wait', dur: 0.5 }, spit: { type: 'spit' }, air: { type: 'air', dur: 1.15, x0: 0, y0: 0, x1: 9, y1: 9, h: 150 }, throw: { type: 'throw' }, idle: null };
    const BOSS = { tusk: ['in', 'aim', 'charge', 'dazed', 'leap', 'back'], worm: ['come', 'warn', 'out', 'sink'], queen: ['glide', 'perch', 'dig'] }, bad = {}, saw = []; let n = 0;
    const rows = []; for (const kind of Object.keys(ZF.zombies)) for (const a of BOSS[kind] || Object.keys(ACTS)) if (!BOSS[kind] && (a === 'throw') !== (kind === 'behemoth') && a === 'throw' || a === 'spit' && kind !== 'spitter') continue; else rows.push([kind, a]);
    const cv = canvas, W0 = cv.width, sc = W0 / 1600; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#c9bfa4'; ctx.fillRect(0, 0, cv.width, cv.height);
    rows.forEach(([kind, a], i) => { for (const t of [0.02, 0.3, 0.6, 0.85, 1.1]) for (const face of [1, -1]) for (const flash of [0, 0.05]) {
      const act = ACTS[a] && Object.assign({ t: Math.min(t, ACTS[a].dur || 9) }, ACTS[a]), z = { id: 7 + i, kind, cx: 10, cy: 13, px: 336, py: 448, hp: 5, max: 9, arm: 1, side: 1, face, look: i % 6, t: t * 3 + 1, s: t, st: BOSS[kind] ? a : undefined, act: BOSS[kind] ? null : act, flash, fuse: t, spin: t * 5, rec: 0, hid: kind === 'worm' && (a === 'come' || a === 'warn') };
      const col = i % 20, row = Math.floor(i / 20), seen = t === 0.6 && face === 1 && !flash; n++;
      ctx.save(); if (seen) { ctx.setTransform(sc * 0.72, 0, 0, sc * 0.72, (col * 80 + 40 - 336 * 0.72) * sc, (row * 118 + 104 - 448 * 0.72) * sc); } else ctx.setTransform(1, 0, 0, 1, -9999, -9999);
      try { ZFC.draw(z, z.t); if (!BOSS[kind] || a === BOSS[kind][0]) { ctx.save(); ctx.setTransform(1, 0, 0, 1, -9999, -9999); ZFC.ghost({ kind, x: 336, y: 448, vx: 40, vy: -90, vr: 3, rot: 0.4, face, t, id: 3, look: i % 6, goal: 1.5, boss: !!BOSS[kind], rest: t > 0.5 }, 1 / 60); ctx.restore(); } } catch (e) { bad[`${kind}, ${a}: ${e.message}`] = (bad[`${kind}, ${a}: ${e.message}`] || 0) + 1; }
      ctx.restore(); if (seen) saw.push([`${kind} ${a}`, col * 80 + 40, row * 118 + 116]);
    } });
    ctx.setTransform(sc, 0, 0, sc, 0, 0); ctx.fillStyle = '#2c2620'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; for (const [s, x, y] of saw) ctx.fillText(s, x, y);
    return { n, bad, url: process(cv) }; function process(c) { return c.toDataURL('image/png'); }
  });
  const list = Object.entries(out.bad); console.log(`${out.n} pictures of poses, ${list.length ? 'FAILED: ' : 'none failed'}`); for (const [k, n] of list) console.log(`  ${n}x ${k}`);
  if (process.argv[2]) require('fs').writeFileSync(process.argv[2], Buffer.from(out.url.split(',')[1], 'base64')); await b.close(); process.exit(list.length ? 1 : 0);
})();

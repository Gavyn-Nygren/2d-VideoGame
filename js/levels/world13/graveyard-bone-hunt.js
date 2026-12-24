/* Pip & Bo - 13-2 Graveyard Bone Hunt (mode 'bonehunt', team; rebuilt Dec 2026). Paintings, music: graveyard-bone-art.js.

   Mr. Bones' band plays at midnight, but the band is in pieces all over the graveyard, and Old Hush, the ghost who keeps
   it quiet, wants it to stay that way. One walk from the gate to the moon; every bone found makes the music fuller.
   1 The Old Gate       hold the action on a mound to dig (two dig twice as fast). A skull, ribs, arms; the arms open the gate.
   2 Fetch!             a bone dog runs off with the legs. After him, over walls and rolling pumpkins; one from each side
                        and he gives up.
   3 Dancing Stones     the drummer is back: tombstones rise in a wave to the beat. Then drums that lift stones for the other.
   4 Hush!              Old Hush looks: stand still as a statue until he turns away. At last he stamps the ground open.
   5 The Catacombs      a bridge of ribs, one for Pip, one for Bo, each lifts the next. Horns blow you up a shaft.
   6 The Giant          the hill is a skull. He stands up with you on his head and wades to the bell tower; swat the sleepy
                        moths, jump what comes. Ring the bell together: midnight.
   7 The Ghost Train    run its roofs, car by car, in front of the silence that swallows it.
   8 Midnight Concert   play your notes with the whole band until even Old Hush taps his foot.
   GBH holds the places; a hero's state is st.s[id].m ('free', 'dig', 'drum', 'zzz', 'hush'). */
'use strict';

const GBH = (() => {
  const gy = 24 * T, base = 39 * T, car = [];
  // the ghost train: [kind, width in tiles, deck height, gap before it]
  [['caboose', 7.4, 270, 1], ['coffins', 9.4, 306, 2.1], ['saloon', 9, 252, 2.2], ['pumpkins', 8, 296, 2.2], ['organ', 8.6, 316, 2.1], ['clock', 7, 196, 1.5], ['stage', 15, 300, 2.2]].reduce((x, [kind, w, y, gap], i) => { const q = { i, kind, x: x + gap * T, w: w * T, y }; car.push(q); return q.x + q.w; }, 328.4 * T);
  return {
    gy, base, car, stage: car[6],
    // mounds and lids: what, column, row of the ground, how fast one digs it up
    digs: [['skull', 14.5, 24, 0.55], ['ribs', 27.4, 19, 0.6], ['arms', 33.4, 26, 0.6], ['legs', 46.5, 24, 0.55], ['xylo', 223, 39, 0.55], ['horn', 250.6, 39, 0.55],
      ['b', 18.3, 24, 0.95], ['b', 41.6, 24, 0.95], ['b', 119.4, 24, 0.95], ['b', 153.6, 18, 0.95], ['b', 174.6, 18, 0.95], ['b', 210.4, 24, 0.95], ['b', 215, 39, 0.95], ['b', 265.4, 24, 0.95]],
    gate: { c: 38, k0: 21 }, gate2: { c: 112, k0: 20 },
    yard: [98.6 * T, 111.6 * T], roll: [57, 70, 80, 88],
    pits: [[74, 77, 24], [92, 95, 24], [122, 141, 24], [158, 171, 18], [228, 249, 39]].map(q => q.map(c => c * T)),
    beat: 0.5, stones: [124, 127, 130, 133, 136, 139], stoneW: 56,
    drums: [[142.9, 24, 0], [150.9, 18, 0], [156.4, 18, 1], [172.8, 18, 1]],
    lifts: [[145.4, 22, 0], [147.7, 20, 0], [159.7, 18, 1], [162.8, 18, 1], [165.9, 18, 1], [169, 18, 1]],
    hush: [182.5 * T, 212 * T], away: [2.3, 1.7, 2.4, 1.4, 2.0, 1.6], look: 1.45, warn: 0.7,
    hole: [214, 221],
    bars: Array.from({ length: 9 }, (_, i) => ({ x: (229.7 + i * 2.28) * T, y: base - Math.sin((i + 0.5) / 9 * Math.PI) * 40 })), barW: 48,
    air: [[257.9, 39, 31.4], [255.2, 34, 26.4], [260.4, 29, 21.4]], airW: 32, airT: [2.0, 1.0],
    giant: { x: 271.6 * T, low: gy - 74, high: 256, to: 315.7 * T, v: 58, sh: 94 },
    // what the giant wades through (b a bough at head height, s a string of lanterns at his chest); each sends a crow
    way: [['b', 282.5], ['s', 290], ['b', 297.5], ['s', 304], ['b', 309.5]].map(([k, c]) => ({ k, x: c * T })),
    tower: { x: 319.2 * T, w: 8.4 * T, y: 262, bell: 323.4 * T, rope: [321 * T, 325.8 * T] }, rings: 6,
    // the concert: whose note comes when (0 left, 1 right, 2 both), a beat and a half apart
    tune: [0, 1, 0, 1, 2, 0, 0, 1, 1, 2, 0, 1, 2, 2], notes: 14, spot: [3.4, 11.6].map(c => car[6].x + c * T),
    parts: [[0, 'The Old Gate', 'Hold the action on a mound to dig'], [114, 'The Dancing Stones', 'Ride the wave, hop to the beat'], [262, 'The Sleeping Giant', 'That is no hill... Hop on, both of you']],
  };
})();
const GBH_LAND = Land.make(440, 48, m => {
  // the old gate: a crypt to climb (steps of tombs on both sides), a hollow behind it, the gatehouse
  m.ground(0, 1, 6); m.ground(0, 20, 24); m.put(4, 23, '1'); m.put(6, 23, '2'); m.ground(21, 24, 23); m.fill(23, 21, 1, 2, '%'); m.ground(25, 29, 24); m.fill(25, 19, 5, 5, '%'); m.ground(30, 34, 26); m.fill(30, 22, 1, 4, '%'); m.fill(31, 24, 1, 2, '%'); m.ground(35, 73, 24); m.fill(38, 8, 2, 16, '%');
  // the lane: walls, hay, pumpkins, two ditches; the yard with its gate
  m.fill(53, 23, 1, 1, '%'); m.fill(60, 23, 3, 1, '%'); m.fill(61, 22, 1, 1, '%'); m.fill(67, 23, 2, 1, '%'); m.ground(77, 91, 24); m.fill(83, 22, 1, 2, '%'); m.fill(88, 23, 1, 1, '%'); m.ground(95, 121, 24); m.fill(97, 23, 1, 1, '%'); m.fill(112, 8, 2, 16, '%');
  // stones, drums, the garden of statues
  m.ground(141, 148, 24); m.ground(149, 157, 18); m.ground(171, 177, 18); m.ground(178, 179, 20); m.ground(180, 181, 22); m.ground(182, 253, 24); for (const c of [189, 197, 205]) m.fill(c, 23, 1, 1, '%');
  m.fill(214, 24, 8, 5, '%'); m.fill(222, 12, 2, 12, '%');
  // the catacombs under it, and the shaft
  m.clear(206, 29, 48, 10); m.clear(228, 39, 21, 9); m.fill(252, 29, 2, 6); m.fill(252, 20, 1, 4, '%'); m.ground(254, 261, 39); m.fill(254, 34, 3, 2, '%'); m.fill(259, 29, 3, 2, '%'); m.ground(262, 330, 24); m.fill(284, 17, 2, 7, '%'); m.wall(253, 24, 9, 15, 'g'); m.wall(214, 24, 8, 5, 'g');
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Graveyard Bone Hunt'); for (const k of ['rooms', 'ownHUD', 'noFalls', 'signs', 'switches', 'legend', 'tip', 'medals', 'act']) delete LV[k];
  Object.assign(LV, GBH_LAND, {
    big: true, respawn: 'safe', recordName: 'Graveyard Bone Hunt 2', passPartners: true, outfit: 'gbband', act: { label: 'dig, play' }, switches: {}, signs: [],
    scenes: ['gbgate', 'gblane', 'gbmarsh', 'gbgarden', 'gbcrypt', 'gbvalley', 'gbsky'],
    cam: { zoom: 1.4, min: 0.8, look: 90, pad: [160, 105], y: 0.7 },
    theme: { scene: 'gbgate', terrain: { base: 'forest', col: '#5f5148', col2: '#463a39', deep: '#1b1614', stone: '#918b7e', grass: '#6f9a4a', grass2: '#345a3c', flowers: ['#ffb35c', '#f4ead0', '#ff8a4a'],
      by: [[112, { grass: '#66843f', grass2: '#33482c', col: '#57493c', col2: '#3f352e', flowers: ['#e6dcb8', '#c8b070'] }], [176, { grass: '#7f8f58', grass2: '#46563a', col: '#5c5548', col2: '#443e36', flowers: ['#f0e8d4', '#b8584a'] }], [208, { body: 'rock', col: '#6f5e52', col2: '#54443e', deep: '#140e14', stone: '#a8917a', top: 'slab', grass: '#a08d78', grass2: '#6a5a50', flowers: [], under: 'roots' }], [256, { grass: '#6c7f58', grass2: '#384638', col: '#565046', col2: '#3e3a35', flowers: ['#e0dcc0'] }]] },
      skyTop: '#10243a', skyBot: '#e08a4a', look: { day: 0.94, sun: [730, 190], sunCol: '#ffc98a', rays: 0.2, haze: 0.05, hazeCol: '#d98a5a', shadowTint: '#1a1c38', lightTint: '#ffe4c0', mist: 0.1, mistCol: '#c8b0a0', bloom: 0.3, rim: 0.6, soft: 0.4, vignette: 0.3 } },
    tip: 'Dig up the skeleton band before midnight. When Old Hush looks your way, do not move a muscle!',
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump <kbd>F</kbd> dig, drum, swat and play', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump <kbd>/</kbd> dig, drum, swat and play' },
  });
})();

const GBHu = {
  cx: p => p.x + p.w / 2, feet: p => p.y + p.h, free: (st, p) => p.alive && st.s[p.id].m === 'free',
  // the top of the ground at x (looking down from y0), in px; null over a pit
  top(x, y0 = 14 * T) { const c = Math.floor(x / T), g = G.level.grid; for (let r = Math.floor(y0 / T); r < 44; r++) { const ch = g[r][c]; if (ch === '#' || ch === '%') return r * T; } return null; },
  open(c, r, w, h) { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) G.level.grid[y][x] = '.'; },
};

MODES.bonehunt = {
  medals: { bronze: 'Get the band to its midnight concert', goals: [{ key: 'time', gold: 260, silver: 420 }, { key: 'bones', gold: 40, silver: 24, more: true, word: 'bone', words: 'bones' }, { key: 'falls', gold: 5, silver: 12, word: 'fall' }] },
  medalValues() { return { bones: Pickups.got }; },
  stats() { const st = G.mst; return [['Bones', Pickups.got + ' of ' + Pickups.total], ['Caught by Old Hush', st.caught]]; },

  setup(st, L) {
    const D = GBH, gy = D.gy;
    Object.assign(st, {
      ph: 'walk', t: 0, s: [0, 1].map(() => ({ m: 'free', t: 0 })), part: -1, caught: 0, scroll: 0, sv: 0, zone: 0, said: {}, swing: [0, 0], cool: [0, 0], acted: [false, false], lead: 0,
      digs: D.digs.map(([kind, c, r, v]) => ({ kind, x: c * T, y: r * T, v, k: 0, by: [false, false], done: 0 })),
      mr: { ribs: 0, arms: 0, legs: 0, head: 0 }, band: [], trail: [{ x: 5 * T, y: gy, g: true }], gate: 0, gate2: 0,
      dog: { ph: 'none', x: 46.5 * T, y: gy, t: 0, dir: 1, vx: 0 }, rolls: [], rolled: 0, bat: [], batT: 1,
      hush: { on: false, done: false, ph: 'away', t: 0, n: 0, k: 0 }, hole: { t: -1, k: 0 }, bars: 0, note: 0, air: -1, airT: 0,
      g: { x: D.giant.x, y: D.giant.low, k: 0, step: 0, sleepy: 0, out: 0, zs: [], n: 0, zt: 1.2, yawn: 0, wake: 0, face: 0, hit: new Set(), crows: [] },
      bell: { th: 0.1, om: 0, hits: 0, side: 0, done: false, t: 0 }, tr: { k: 0, x: 0 }, cloud: { x: 0, v: 0, on: false }, show: { t: 0, n: 0, hits: 0, q: [], next: 0, wind: 0, joy: 0 },
      sh: { x: 0, y: 0, k: 0, look: 0, mood: 0, say: 0 },
    });
    const M = o => Movers.add(o);
    st.stones = D.stones.map((c, i) => M({ kind: 'stone', i, hx: c * T, x: c * T - D.stoneW / 2, y: gy + 95, w: D.stoneW, h: 12, k: 0, off: true }));
    st.lifts = D.lifts.map(([c, r, g], i) => M({ kind: 'lift', i, g, x: c * T - 26, y1: r * T, y0: g ? r * T + 96 : gy + 12, y: g ? r * T + 96 : gy + 12, w: 52, h: 12, k: 0, off: true }));
    st.drums = D.drums.map(([c, r, g], i) => ({ i, g, x: c * T, y: r * T, hit: 0 })); st.drumK = [0, 0]; st.kept = [0, 0];
    st.barsM = D.bars.map((b, i) => M({ kind: 'bar', i, x: b.x - D.barW / 2, y: b.y - 60, w: D.barW, h: 10, k: 0, off: true, hit: 0, played: false }));
    const g = st.g; g.head = M({ kind: 'skull', x: g.x - 56, y: g.y, w: 112, h: 12 }); g.sh = [M({ kind: 'sh', x: g.x - 132, y: g.y + D.giant.sh, w: 74, h: 10, off: true }), M({ kind: 'sh', x: g.x + 58, y: g.y + D.giant.sh, w: 74, h: 10, off: true })];
    // what helps somebody who keeps falling: a coffin lid over an open grave, and a drummer who holds his beat
    st.oops = D.pits.map(() => 0); st.planks = [0, 1].map(i => M({ kind: 'plank', i, x: D.pits[i][0], y: D.pits[i][2], w: D.pits[i][1] - D.pits[i][0], h: 10, k: 0, off: true }));
    // his other lids: a bridge from stone to stone for whoever keeps falling between them
    st.laid = {}; st.boards = [[2, 121, 3, 7], [3, 156.6, 3.1, 5]].flatMap(([i, c, w, n]) => Array.from({ length: n }, (_, k) => M({ kind: 'board', i, x: (c + k * w) * T, y: D.pits[i][2], w: w * T, h: 10, k: 0, wait: k * 0.16, off: true })));
    st.floor = M({ kind: 'floor', x: D.tower.x, y: D.tower.y, w: D.tower.w, h: 14 });
    st.cars = D.car.map(q => M({ kind: 'car', i: q.i, q, x: q.x, y: q.y, w: q.w, h: 14, off: true, fall: 0, vy: 0 }));
    st.lids = [2, 4.7, 7.4].map((c, i) => ({ x: D.car[1].x + c * T, t: i * 0.7, pop: 0 }));
    // bones to pick up: along the way, and three in every small mound
    const A = (n, x0, y0, x1, y1, up = 0) => Pickups.line('gbbone', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    A(2, 23.2, 19.6, 24.4, 18.2); A(2, 33.4, 23.6, 34.6, 22.6); A(3, 73.6, 21.6, 77.4, 21.6, 34); A(3, 91.6, 21.6, 95.4, 21.6, 34); A(1, 61.5, 20.2, 61.5, 20.2); A(1, 83.5, 19.8, 83.5, 19.8); A(4, 127, 20.8, 136, 20.8, 26); A(2, 145.4, 20, 147.7, 18.2); A(3, 162.8, 15.8, 169, 15.8, 14); A(1, 189.5, 21.2, 189.5, 21.2); A(1, 205.5, 21.2, 205.5, 21.2);
    A(3, 232, 35.4, 245, 35.4, 26); A(2, 257.9, 36, 257.9, 33); A(2, 255.2, 30.6, 255.2, 27.8); A(2, 260.4, 26, 260.4, 23);
    for (const w of D.way) Pickups.add('gbbone', w.x, w.k === 'b' ? 154 : 262);
    A(3, D.car[1].x / T + 2, 6.2, D.car[1].x / T + 7.4, 6.2); A(2, D.car[2].x / T + 3, 5.7, D.car[2].x / T + 6, 5.7); A(3, D.car[3].x / T + 2, 6.9, D.car[3].x / T + 6, 6.9, 20); A(1, D.car[5].x / T + 3.5, 4, D.car[5].x / T + 3.5, 4);
    Pickups.total += 3 * st.digs.filter(d => d.kind === 'b').length;
    this.dress(st);
  },

  // ---------- states of a hero
  set(st, p, m, o) { const s = st.s[p.id]; Object.assign(s, { m, t: 0 }, o); return s; },
  say(st, key, str, x, y, col = '#fff6e2', size = 20) { if (key && st.said[key]) return; if (key) st.said[key] = true; FX.word(str, x, y, col, size); },

  pre(dt) {
    const st = G.mst, ps = G.players; st.t += dt; st.lead = 0;
    for (const p of ps) if (p.alive) st.lead = Math.max(st.lead, GBHu.cx(p));
    for (const p of ps) {
      const s = st.s[p.id]; s.t += dt; st.acted[p.id] = p.alive && p.pendingAct; p.pendingAct = false; st.swing[p.id] = Math.max(0, st.swing[p.id] - dt); st.cool[p.id] -= dt;
      if (!p.alive) { if (s.m !== 'free') this.set(st, p, 'free'); continue; }
      if (s.m === 'dig' || s.m === 'drum') { if (!p.input.act || (s.m === 'dig' && s.d.done)) this.set(st, p, 'free'); else { p.pendingJump = false; p.jumpBuf = 0; } }
      else if (s.m === 'zzz') { p.pendingJump = false; p.jumpBuf = 0; if (s.t > 1.25) this.set(st, p, 'free'); }
      else if (s.m === 'hush') { p.pendingJump = false; p.jumpBuf = 0; const u = Math.min(1, s.t / 1.15), e = u * u * (3 - 2 * u); s.x = s.x0 + (s.x1 - s.x0) * e; s.y = s.y0 + (s.y1 - s.y0) * e - Math.sin(u * Math.PI) * 74; if (u >= 1) { Sfx.play('gbPop'); FX.smoke(s.x + 11, s.y + 13, 6, 'rgba(214,232,255,0.8)', 8); this.set(st, p, 'free'); } }
      if (s.m === 'free' && p.grounded) this.handle(st, p);
    }
    this.digStep(st, dt); this.dogStep(st, dt); this.rollStep(st, dt); this.stoneStep(st, dt); this.plankStep(st, dt); this.drumStep(st, dt); this.hushStep(st, dt); this.holeStep(st, dt); this.barStep(st, dt); this.airStep(st, dt); this.giantStep(st, dt); this.bellStep(st, dt); this.trainStep(st, dt); this.showStep(st, dt); this.bandStep(st, dt);
  },
  // a held action: the mound or the drum at your feet
  handle(st, p) {
    if (!p.input.act) return; const x = GBHu.cx(p), y = GBHu.feet(p), q = st.drums.find(q => Math.abs(x - q.x) < 34 && Math.abs(y - q.y) < 8);
    const d = st.digs.find(d => !d.done && Math.abs(x - d.x) < 44 && Math.abs(y - d.y) < 8);
    if (d && !(q && Math.abs(x - q.x) < Math.abs(x - d.x))) { const o = other(p), so = st.s[o.id], taken = o.alive && so.m === 'dig' && so.d === d ? so.side : 0, side = taken ? -taken : x < d.x ? -1 : 1; this.set(st, p, 'dig', { d, side, x: d.x + side * 24 - p.w / 2 }); return; }
    if (q) this.set(st, p, 'drum', { q, x: q.x - 27 - p.w / 2 });
  },

  // ---------- digging things up
  digStep(st, dt) {
    for (const d of st.digs) {
      if (d.done) { d.done += dt; continue; }
      const n = G.players.filter(p => p.alive && st.s[p.id].m === 'dig' && st.s[p.id].d === d); d.on = n.length; if (!n.length) continue;
      d.k += dt * d.v * n.length; d.tick = (d.tick || 0) - dt;
      if (d.tick <= 0) { d.tick = 0.26 / Math.sqrt(n.length); Sfx.play(d.y > 30 * T && d.kind !== 'b' ? 'gbLid' : 'gbDig'); for (const p of n) { const s = st.s[p.id]; FX.shards(d.x + s.side * 9, d.y - 6, 4, ['#6a4d3a', '#8a6a4c', '#4a3428'], 190); FX.dust(d.x + s.side * 12, d.y, s.side, 2); } }
      if (d.k >= 1) { d.done = 0.001; for (const p of n) this.set(st, p, 'free'); this.dug(st, d); }
    }
  },
  dug(st, d) {
    const y = d.y - 20; Sfx.play('gbPop'); FX.ring(d.x, y, 50, '#fff0c8', 5, 0.35); FX.shards(d.x, y, 14, ['#6a4d3a', '#8a6a4c', '#4a3428', '#a08058'], 330); fxShake(0.12); const mr = st.mr;
    if (d.kind === 'b') { for (let i = 0; i < 3; i++) Pickups.list.push({ kind: 'gbbone', x: d.x + (i - 1) * 26, y: d.y - 26 - (i & 1) * 30, r: 15, pop: st.t }); return; }
    Sfx.play('roundWin');
    if (d.kind === 'skull') { mr.head = 0.001; mr.x = d.x; mr.y = d.y; st.band.push({ id: 'bones', x: d.x, y: d.y, i: 0, off: 46, hop: null, face: 1, pop: 0.7 }); this.say(st, '', 'Ta-daa!', d.x, d.y - 60, '#ffe08a', 28); HUD.chapter('Mr. Bones', 'Find the rest of him, and his band'); }
    else if (d.kind === 'ribs' || d.kind === 'arms') { mr[d.kind] = 0.001; mr.fly = { kind: d.kind, x: d.x, y: d.y - 20, t: 0 }; FX.word(d.kind === 'ribs' ? 'Ribs!' : 'Arms!', d.x, d.y - 50, '#ffe08a', 26); }
    else if (d.kind === 'legs') { Object.assign(st.dog, { ph: 'pop', x: d.x, y: d.y, t: 0 }); Sfx.play('gbBark'); FX.word('Woof!', d.x, d.y - 56, '#ffe08a', 28); }
    else if (d.kind === 'xylo') { this.join(st, 'xylo', d.x, d.y, 'Ribsy!'); st.bars = 2; }
    else if (d.kind === 'horn') { this.join(st, 'horn', d.x, d.y, 'Slide!'); st.air = 0; }
  },
  join(st, id, x, y, name) { st.band.push({ id, x, y, i: st.trail.length - 1, off: 46 + st.band.length * 44, hop: null, face: 1, pop: 0.9 }); FX.word(name, x, y - 70, '#ffe08a', 28); FX.ring(x, y - 30, 80, '#c3dcb4', 6, 0.5); Lumen.flash('#c8ffe0', 0.16); Cam.punch(0.04); },

  // ---------- the bone dog
  dogStep(st, dt) {
    const d = st.dog, D = GBH; if (d.ph === 'none') return; d.t += dt;
    if (d.ph === 'pop') { d.y = GBH.gy - Math.sin(Math.min(1, d.t / 0.7) * Math.PI) * 60; if (d.t > 0.9) { d.ph = 'run'; d.t = 0; HUD.chapter('Fetch!', 'He has the legs. After him!'); Sfx.play('gbBark'); } return; }
    const gr = x => { let y = 1e9; for (const o of [-16, 0, 16]) { const q = GBHu.top(x + o); if (q !== null) y = Math.min(y, q); } return y > 1e8 ? D.gy : y; };
    if (d.ph === 'run') {
      const want = clamp((st.lead + 250 - d.x) * 3 + 200, 40, 380); d.vx = approach(d.vx, want, 900 * dt); d.x += d.vx * dt; d.dir = 1;
      const y = Math.min(gr(d.x), gr(d.x + 34)); d.y = approach(d.y, y, (y < d.y ? 420 : 520) * dt); if (d.t % 1.7 < dt) Sfx.play('gbBark');
      if (d.x > D.yard[1] - 60) { d.ph = 'yard'; d.t = 0; d.y = D.gy; HUD.say('One of you on each side of him!', 3.4); } return;
    }
    const ps = G.players.filter(p => p.alive && GBHu.cx(p) > 97.2 * T && Math.abs(GBHu.feet(p) - D.gy) < 130), near = ps.slice().sort((a, b) => Math.abs(GBHu.cx(a) - d.x) - Math.abs(GBHu.cx(b) - d.x))[0];
    if (d.ph === 'yard') {
      d.y = D.gy; const L = ps.some(p => GBHu.cx(p) < d.x && GBHu.cx(p) > d.x - 116), R = ps.some(p => GBHu.cx(p) > d.x && GBHu.cx(p) < d.x + 116), tired = d.t > 17;
      if ((L && R) || (tired && near && Math.abs(GBHu.cx(near) - d.x) < 40)) { d.ph = 'give'; d.t = 0; Sfx.play('gbWhine'); Sfx.play('roundWin'); FX.word('Good dog!', d.x, d.y - 66, '#ffe08a', 28); for (let i = 0; i < 4; i++) FX.glint(d.x - 24 + i * 16, d.y - 40 - (i & 1) * 14, '#ffb7c8', 12); return; }
      if (tired || !near) { d.vx = approach(d.vx, 0, 900 * dt); d.x += d.vx * dt; return; }
      const nx = GBHu.cx(near), a = Math.sign(d.x - nx) || 1, gap = Math.abs(d.x - nx); d.dir = a;
      if ((d.x + a * 46 > D.yard[1] || d.x + a * 46 < D.yard[0]) && gap < 128 && (gap > 20 || d.t > 0.6)) { d.ph = 'leap'; d.t = 0; d.x0 = d.x; d.x1 = clamp(nx - a * 170, D.yard[0] + 20, D.yard[1] - 20); Sfx.play('gbBark'); FX.dust(d.x, d.y, -a, 6); return; }
      d.vx = approach(d.vx, gap < 210 ? a * 236 : 0, 1500 * dt); d.x = clamp(d.x + d.vx * dt, D.yard[0], D.yard[1]); return;
    }
    if (d.ph === 'leap') { const u = Math.min(1, d.t / 0.62); d.x = d.x0 + (d.x1 - d.x0) * u; d.y = D.gy - Math.sin(u * Math.PI) * 112; d.dir = Math.sign(d.x1 - d.x0); if (u >= 1) { d.ph = 'yard'; d.vx = 0; FX.dust(d.x, D.gy, 0, 6); } return; }
    if (d.ph === 'give' && d.t > 1.1) { d.ph = 'pal'; st.mr.legs = 0.001; st.mr.fly = { kind: 'legs', x: d.x, y: d.y - 20, t: 0 }; st.band.push({ id: 'dog', x: d.x, y: d.y, i: st.trail.length - 1, off: 90, hop: null, face: 1, pop: 0 }); }
  },

  // ---------- pumpkins that roll down the lane
  rollStep(st, dt) {
    const D = GBH; if (st.rolled < D.roll.length && st.lead > D.roll[st.rolled] * T && st.dog.ph === 'run') { const x = st.lead + 15 * T, y = GBHu.top(x) || D.gy; st.rolls.push({ x, y: y - 60, vx: -128 - st.rolled * 8, vy: 0, a: 0, r: 18 }); st.rolled++; Sfx.play('gbRoll'); }
    for (const q of st.rolls) {
      if (q.out) continue; q.vy = Math.min(q.vy + 1500 * dt, 700); const front = GBHu.top(q.x - q.r - 2, Math.max(0, q.y - 30)), g = GBHu.top(q.x, Math.max(0, q.y - 30)); let nx = q.x + q.vx * dt; if (front !== null && front < q.y + q.r - 6) { nx = q.x; if (q.vy > -100) q.vy = Math.min(q.vy, -400); } q.x = nx; q.y += q.vy * dt; q.a += q.vx / q.r * dt;
      if (g !== null && q.y + q.r > g) { q.y = g - q.r; if (q.vy > 160) { q.vy *= -0.32; Sfx.play('gbRoll'); FX.dust(q.x, g, 0, 3); } else q.vy = 0; } if (q.y > 27 * T || q.x < st.lead - 1200) q.out = true;
      for (const p of G.players) { if (!p.alive || q.out) continue; const dx = GBHu.cx(p) - q.x, dy = p.y + p.h / 2 - q.y; if (Math.abs(dx) > q.r + 9 || Math.abs(dy) > q.r + 12) continue; q.out = true; FX.splash(q.x, q.y, 1.4, '#ff9a3c'); FX.shards(q.x, q.y, 14, ['#ff8a2a', '#e06a18', '#ffd27a', '#5f8a3a'], 320); Sfx.play('gbSplat'); if (p.vy > 30 && dy < -8) { p.vy = -470; p.grounded = false; p.offT = 0.05; FX.word('Squash!', q.x, q.y - 34, '#ffb35c', 24); } else { knock(p, -240, -230, 0.42, 0.4); FX.word('Bonk!', q.x, q.y - 40, '#ffffff', 22); FX.hit(q.x, q.y, { k: 0.6, dir: Math.PI }); } }
    }
  },

  // ---------- tombstones that dance, drums that lift them
  stoneStep(st, dt) {
    const D = GBH, on = st.dog.ph === 'pal' && st.lead > 113 * T; if (on && !st.drummer && st.lead > 116.5 * T) { st.drummer = 1; this.join(st, 'drum', 118 * T, D.gy, 'Rattles!'); Sfx.play('gbBark'); st.beat0 = st.t + 0.6; }
    const b = st.drummer ? (st.t - st.beat0) / D.beat : -9; st.beatN = b;
    const U = 3 + Math.min(2.2, st.oops[2] * 0.5);   // (how many beats a stone stays up: longer for those who fall in)
    for (const m of st.stones) { let k = 0; if (b > 0 && st.oops[2] > 3 && (m.stay || (b - m.i) % 6 < 0.4 && b > m.i)) { m.stay = true; m.shake = false; k = approach(m.k, 1, dt * 5); } else if (b > 0) { const c = ((b - m.i) % 6 + 6) % 6; k = c < U ? clamp(c / 0.35, 0, 1) : c < U + 0.7 ? 1 - (c - U) / 0.7 : 0; m.shake = c > U - 0.8 && c < U; if (c < 0.12 && !m.was) { m.was = true; if (Cam.see(m.hx, D.gy, 60)) { Sfx.play('gbStone' + (m.i % 3)); FX.dust(m.hx, D.gy + 14, 0, 4, 'rgba(190,230,214,0.8)'); } } if (c > 1) m.was = false; } m.k = k; m.off = k < 0.5; Movers.to(m, m.hx - m.w / 2, D.gy + (1 - k) * (1 - k) * 95 + (st.laid[2] ? 8 : 0)); }
  },
  // fell into a pit again: the band lends a hand
  oops(st, i) {
    const n = ++st.oops[i]; if (i < 2 && n === 3) { const m = st.planks[i]; m.k = 0.001; Sfx.play('gbLid'); HUD.say('Mr. Bones has a coffin lid to spare. Walk over it!', 3.4); }
    if ((i === 2 && n === 6) || (i === 3 && n === 4)) { st.laid[i] = 1; if (i === 3) st.kept[1] = 1; HUD.say('Mr. Bones lays his coffin lids from stone to stone. Walk over them!', 4); }
    if (i === 2 && (n === 2 || n === 4)) HUD.say(n === 2 ? 'Rattles holds the stones up longer: go when the first one rises!' : 'One long drum roll: now the stones stay up. Take your time!', 4);
  },
  plankStep(st, dt) {
    for (const m of st.boards) if (st.laid[m.i] && m.k < 1 && (m.wait -= dt) <= 0) { m.k = Math.min(1, m.k + dt * 3); if (m.k === 1) { m.off = false; Sfx.play('gbLid'); FX.dust(m.x + 4, m.y, -1, 3); } }
    for (const m of st.planks) if (m.k > 0 && m.k < 1) { m.k = Math.min(1, m.k + dt * 1.5); if (m.k === 1) { m.off = false; Sfx.play('gbCrash'); fxShake(0.2); FX.dust(m.x, m.y, -1, 5); FX.dust(m.x + m.w, m.y, 1, 5); } }
  },
  drumStep(st, dt) {
    const by = [false, false]; for (const p of G.players) if (p.alive && st.s[p.id].m === 'drum') by[st.s[p.id].q.g] = true;
    for (const q of st.drums) { const n = G.players.some(p => p.alive && st.s[p.id].m === 'drum' && st.s[p.id].q === q); q.hit = Math.max(0, q.hit - dt * 5); q.on = n; if (n) { q.tick = (q.tick || 0) - dt; if (q.tick <= 0) { q.tick = 0.25; q.hit = 1; Sfx.play('gbDrum'); FX.ring(q.x, q.y - 26, 26, '#ffe9b0', 2.4, 0.25); } } }
    // once both are up there the stones stay: whoever slips back down climbs up alone
    [149, 171].forEach((c, g) => { if (G.players.every(p => p.alive && p.grounded && GBHu.cx(p) > c * T && GBHu.feet(p) < 19 * T)) st.kept[g] = 1; });
    by.forEach((on, g) => { st.drumK[g] = on || st.kept[g] ? 1.1 : Math.max(0, st.drumK[g] - dt); });
    for (const m of st.lifts) { const n = m.g ? m.i - 2 : m.i, want = st.drumK[m.g] > 0; m.d = want ? Math.min(1, (m.d || 0) + dt) : 0; m.k = want ? (m.d > n * 0.1 ? approach(m.k, 1, dt * 3.4) : m.k) : approach(m.k, 0, dt * 1.7); const e = m.k * m.k * (3 - 2 * m.k); m.off = m.k < 0.06; Movers.to(m, m.x, m.y0 + (m.y1 - m.y0) * e + (m.g && st.laid[3] ? 8 : m.k > 0.9 ? Math.sin(st.t * 25 + m.i) * 0.6 : 0)); }
  },

  // ---------- Old Hush looks: nobody moves
  hushStep(st, dt) {
    const h = st.hush, D = GBH, [a, b] = D.hush, sh = st.sh; if (h.done && h.k <= 0) return;
    if (!h.on && !h.done && st.lead > a) { h.on = true; h.t = 0; h.ph = 'away'; h.len = 1.3; HUD.chapter('Old Hush', 'When he looks, stand still!'); Sfx.play('gbHush'); }
    if (!h.on) { h.k = Math.max(0, h.k - dt); return; } h.k = Math.min(1, h.k + dt * 1.6); h.t += dt;
    if (h.ph === 'away' && h.t > h.len) { h.ph = 'warn'; h.t = 0; Sfx.play('gbWarn'); }
    else if (h.ph === 'warn' && h.t > D.warn) { h.ph = 'look'; h.t = 0; Sfx.play('gbHush'); }
    else if (h.ph === 'look' && h.t > D.look) { h.ph = 'away'; h.t = 0; h.len = D.away[h.n++ % D.away.length] + Math.min(1.2, st.caught * 0.15); }   // (kinder to those he keeps catching)
    
    sh.look = approach(sh.look, h.ph === 'look' ? 1 : h.ph === 'warn' ? 0.45 : 0, dt * 6);
    for (const p of G.players) {
      if (h.ph !== 'look' || h.t < 0.16 || !GBHu.free(st, p) || GBHu.cx(p) < a || GBHu.cx(p) > b) continue; if (p.grounded && Math.abs(p.vx) < 26) continue;
      const x1 = Math.max(a - 70, p.x - 7.5 * T), y1 = (GBHu.top(x1 + 11, 16 * T) || D.gy) - p.h; st.caught++; this.set(st, p, 'hush', { x: p.x, y: p.y, x0: p.x, y0: p.y, x1, y1: Math.min(y1, (GBHu.top(x1, 16 * T) || D.gy) - p.h, (GBHu.top(x1 + 22, 16 * T) || D.gy) - p.h) }); Sfx.play('gbShh'); FX.word('Shhh!', GBHu.cx(p), p.y - 30, '#dcdcc4', 28); FX.ring(GBHu.cx(p), p.y + 13, 60, '#dcdcc4', 6, 0.4);
    }
    if (G.players.every(p => !p.alive || GBHu.cx(p) > b)) { h.on = false; h.done = true; h.ph = 'away'; }
    else if (st.lead > b) { /* (one is through: he keeps watching the other) */ }
  },
  // he stamps, and the ground gives way
  holeStep(st, dt) {
    const q = st.hole, [c0, c1] = GBH.hole; if (q.t < 0) { if (st.lead > (c0 + 1.6) * T && G.players.every(p => !p.alive || GBHu.cx(p) > GBH.hush[1] - 20)) { q.t = 0; st.hush.on = false; st.hush.done = true; Sfx.play('gbHush'); fxShake(0.2); FX.word('QUIET!!!', (c0 + 4) * T, 18 * T, '#dcdcc4', 40); } return; }
    q.t += dt; if (q.t < 1.0) { if (Math.random() < dt * 30) FX.dust((c0 + Math.random() * 8) * T, GBH.gy, 0, 2); return; }
    if (!q.k) { q.k = 1; GBHu.open(c0, 24, 8, 5); Sfx.play('gbCrash'); fxShake(0.6); Cam.kick(0, 14); for (let i = 0; i < 6; i++) FX.shards((c0 + 0.7 + i * 1.3) * T, GBH.gy + 40, 9, ['#8a7a68', '#6f5e52', '#5f9a6a', '#a8917a'], 360); FX.smoke((c0 + 4) * T, GBH.gy + 60, 20, 'rgba(200,190,170,0.8)', 20); HUD.chapter('The Catacombs', 'Wake Ribsy, then play her bones'); }
  },

  // ---------- the bridge of ribs: Pip's rib, Bo's rib, each lifts the next
  barStep(st, dt) {
    const D = GBH; for (const m of st.barsM) {
      const up = m.i < st.bars; if (up && m.k === 0) { Sfx.play('gbStone' + m.i % 3); } m.k = approach(m.k, up ? 1 : 0, dt * 4); m.off = m.k < 0.4; m.hit = Math.max(0, m.hit - dt * 2.2); const e = 1 - Math.pow(1 - m.k, 3); Movers.to(m, m.x, D.bars[m.i].y - (1 - e) * 60 + m.hit * 3);
      if (up && !m.played && (m.on[m.i % 2] || (m.on[1 - m.i % 2] && G.players[m.i % 2].x > m.x + 70))) { m.played = true; m.hit = 1; st.note = m.i; Sfx.play('gbNote', m.i); FX.ring(m.x + m.w / 2, m.y, 44, PCOL[m.i % 2], 5, 0.35); FX.glint(m.x + m.w / 2, m.y - 30, '#fff0c0', 12); st.bars = Math.max(st.bars, Math.min(9, m.i + 2)); if (m.i === 8) { st.bars = 9; FX.word('Encore!', m.x, m.y - 60, '#ffe08a', 28); Sfx.play('roundWin'); } }
      else if (up && !m.played && m.on[1 - m.i % 2] && !st.said['bar' + m.i]) { st.said['bar' + m.i] = true; FX.word((m.i % 2 ? 'Bo' : 'Pip') + '’s note!', m.x + m.w / 2, m.y - 44, PCOL[m.i % 2], 18); }
    }
  },
  // ---------- horns that blow you up the shaft
  airOn(st, i) { const [on, off] = GBH.airT; return st.air >= 0 && (st.airT + i * 1.1) % (on + off) < on; },
  airStep(st, dt) { if (st.air < 0) return; st.air = Math.min(1, st.air + dt); st.airT += dt; GBH.air.forEach((q, i) => { const on = this.airOn(st, i); if (on && !st['a' + i] && Cam.see(q[0] * T, q[1] * T, 60)) { Sfx.play('gbHorn', i); FX.smoke(q[0] * T, q[1] * T - 10, 6, 'rgba(255,240,200,0.7)', 9); } st['a' + i] = on; }); },

  // ---------- the giant
  giantStep(st, dt) {
    const D = GBH, K = D.giant, g = st.g, ps = G.players, put = () => { Movers.to(g.head, g.x - 56, g.y); g.sh.forEach((m, i) => { m.off = g.k < 0.55; Movers.to(m, g.x + (i ? 58 : -132), g.y + K.sh + Math.sin(g.step + i * 3) * 3); }); };
    if (st.ph === 'walk') { if (ps.every(p => p.alive && g.head.on[p.id])) { g.out += dt; if (g.out > 0.45) { st.ph = 'rise'; g.t = 0; Sfx.play('gbRumble'); Sfx.play('gbGiant'); HUD.chapter('Big Bert', 'The bass player is awake!'); } } else g.out = 0; return; }
    if (st.ph === 'rise') {
      g.t += dt; const u = clamp((g.t - 0.5) / 2.5, 0, 1); g.k = u * u * (3 - 2 * u); g.y = K.low + (K.high - K.low) * g.k + (g.t < 0.5 ? Math.sin(g.t * 60) * 1.5 : 0); put(); if (Math.random() < dt * 40) FX.shards(g.x + (Math.random() - 0.5) * 240, D.gy, 2, ['#5d8f86', '#4d5568', '#38405a', '#8a93a8'], 380); if (Math.random() < dt * 16) FX.dust(g.x + (Math.random() - 0.5) * 260, D.gy, 0, 5); fxShake(0.12);
      if (g.t > 3.2) { st.ph = 'stride'; g.t = 0; g.zt = 1.4; Sfx.play('gbStomp'); HUD.say('Swat the sleepy moths before they reach his eyes!', 4); } return;
    }
    if (!['stride', 'tower', 'midnight', 'board', 'depart', 'train'].includes(st.ph) || g.gone) return;
    if (st.ph === 'stride') {
      g.t += dt; g.yawn = Math.max(0, g.yawn - dt); g.sleepy = Math.max(0, g.sleepy - dt * 0.09); const nap = g.nap > 0;
      if (nap) { for (const p of ps) if (st.acted[p.id] && g.head.on[p.id]) { g.nap--; g.hitT = 1; Sfx.play('gbDrum'); FX.ring(GBHu.cx(p), p.y + p.h, 30, '#ffe9b0', 4, 0.25); if (g.nap <= 0) { g.nap = 0; g.sleepy = 0; Sfx.play('gbGiant'); FX.word('Awake!', g.x, g.y - 70, '#ffe08a', 30); } } }
      const v = nap ? 0 : K.v * (g.yawn > 0 ? 0.45 : 1), was = Math.floor(g.step / Math.PI); g.x += v * dt; g.step += v * dt / 26; g.hitT = Math.max(0, (g.hitT || 0) - dt * 4); if (Math.floor(g.step / Math.PI) !== was) { Sfx.play('gbStomp'); fxShake(0.1); FX.dust(g.x + (was & 1 ? 40 : -40), D.gy, 0, 12); }
      g.y = K.high + Math.abs(Math.sin(g.step)) * 6 + (nap ? 10 : 0) + g.sleepy * 2; put();
      this.stars(st, g, dt, nap);
      for (const w of D.way) if (!g.hit.has(w) && w.x - g.x < (w.k === 's' ? 44 : 30)) {
        g.hit.add(w); if (w.k === 's') { Sfx.play('gbSnap'); FX.sparks(w.x, g.y + 80, 14, '#ffd27a'); FX.word('Twang!', w.x + 10, g.y + 20, '#ffe08a', 24); } else { FX.leaves(w.x, g.y - 20, 16, ['#6b8f5a', '#a8794a', '#c9a24a']); Sfx.play('gbDig'); }
        g.crows.push({ x: g.x + 520, dy: w.k === 'b' ? -15 : K.sh - 15, t: 0 }); Sfx.play('gbCaw');
      }
      for (const w of g.crows) {
        w.t += dt; w.x -= 235 * dt; w.y = g.y + w.dy + Math.sin(w.t * 5) * 3; if (w.x < g.x - 460) w.out = true;
        for (const p of ps) if (!w.out && p.alive && Math.abs(GBHu.cx(p) - w.x) < 22 + (st.swing[p.id] > 0 ? 18 : 0) && Math.abs(p.y + p.h / 2 - w.y) < 21) { w.out = true; FX.leaves(w.x, w.y, 8, ['#2a2c3c', '#4a4e66', '#1c1d2a']); if (st.swing[p.id] > 0) { Sfx.play('gbSwat'); FX.word('Shoo!', w.x, w.y - 26, '#ffe08a', 22); } else { knock(p, -200, -150, 0.4, 0.3); FX.hit(w.x, w.y, { k: 0.6, dir: Math.PI }); FX.word('Bonk!', w.x, w.y - 26, '#ffffff', 22); Sfx.play('bonk'); } }
      } g.crows = g.crows.filter(w => !w.out);
      for (const p of ps) if (p.alive && (GBHu.feet(p) > D.gy - 60 || GBHu.cx(p) < g.x - 260)) { FX.word('Whoops!', GBHu.cx(p), p.y - 24, '#ffffff', 22); kill(p); }
      if (g.x >= K.to) { g.x = K.to; st.ph = 'tower'; g.zs.length = 0; g.crows.length = 0; HUD.chapter('The Bell Tower', 'One rope each: pull as the bell swings to you'); Sfx.play('gbStomp'); } return;
    }
    if (st.ph === 'depart' || st.ph === 'train') { g.x -= st.sv * dt; if (g.x < D.giant.to - 1500) { g.gone = true; g.head.off = true; g.sh.forEach(m => { m.off = true; }); return; } }
    g.y = approach(g.y, K.high - 32 + Math.sin(st.t * 1.4) * 2, 70 * dt); put();   // (on tiptoe, so both can step across)
    if (['tower', 'midnight', 'board'].includes(st.ph)) for (const p of ps) if (p.alive && GBHu.feet(p) > D.gy - 60) kill(p);   // (down on the grass nobody could see them)
  },
  // sleepy moths: they flutter to the light of his eyes, from the front, over his head, from behind
  stars(st, g, dt, nap) {
    g.zt -= dt; if (g.zt <= 0 && g.x < GBH.giant.to - 260 && !nap) {
      const k = [0, 1, 0, 2, 1, 0, 1, 2][g.n % 8], s = k === 2 ? -1 : 1; g.n++; g.zt = g.n < 4 ? 1.75 : 1.35; g.zs.push({ k, x: g.x + s * 470, dy: k === 1 ? -16 : GBH.giant.sh - 18, s, t: 0 }); st.sh.puff = 1; Sfx.play('gbStar');
    }
    st.sh.puff = Math.max(0, (st.sh.puff || 0) - dt * 2);
    for (const z of g.zs) {
      z.t += dt; z.x -= z.s * (z.k === 1 ? 150 : 165) * dt; z.y = g.y + z.dy + Math.sin(z.t * 3.4) * 7;
      for (const p of G.players) {
        if (z.out || !p.alive) continue; const dx = z.x - GBHu.cx(p), dy = z.y - (p.y + p.h / 2);
        if (st.swing[p.id] > 0 && Math.abs(dy) < 40 && dx * p.face > -20 && dx * p.face < 58) { z.out = true; st.swats = (st.swats || 0) + 1; Sfx.play('gbSwat'); FX.hit(z.x, z.y, { k: 0.4, col: '#d8dcc0', dir: p.face > 0 ? 0 : Math.PI }); FX.shards(z.x, z.y, 9, ['#d2dcc8', '#fff4c2', '#8fb8f0'], 300); }
        else if (Math.abs(dx) < 23 && Math.abs(dy) < 25 && st.s[p.id].m === 'free') { z.out = true; this.set(st, p, 'zzz', {}); Sfx.play('gbYawn'); FX.word('Zzz...', GBHu.cx(p), p.y - 22, '#d2dcc8', 24); }
      }
      if (!z.out && Math.abs(z.x - g.x) < (z.k === 1 ? 14 : 54)) { z.out = true; g.sleepy = Math.min(3, g.sleepy + 1); g.yawn = 1.6; Sfx.play('gbYawn'); FX.word('Yaaawn', g.x, g.y - 60, '#d2dcc8', 26); if (g.sleepy >= 2.6) { g.nap = 6; FX.word('Zzz!', g.x + 60, g.y - 90, '#d2dcc8', 36); } }
    }
    g.zs = g.zs.filter(z => !z.out);
  },

  // ---------- the bell
  bellStep(st, dt) {
    const b = st.bell, D = GBH.tower, w2 = 5.6; if (st.ph !== 'tower') { if (b.done) { b.om += -w2 * Math.sin(b.th) * dt; b.om *= Math.exp(-dt * 0.12); b.th += b.om * dt; } return; }
    b.t += dt; b.om += -w2 * Math.sin(b.th) * dt; const A = 0.12 + b.hits * 0.12, e = Math.sqrt(b.th * b.th + b.om * b.om / w2); if (e > 0.001) { const k = 1 + clamp(A / e - 1, -1, 1) * Math.min(1, dt * 2.4); b.th *= k; b.om *= k; } b.th += b.om * dt;
    // it swings to the left (away from the right rope): the left rope pulls
    const side = b.om < 0 ? 0 : 1; if (side !== b.side) { if (b.pulled === false) b.hits = Math.max(0, b.hits - 1); if (b.hits > 1) { Sfx.play('gbBong', 0.4 + b.hits * 0.08); } b.side = side; b.pulled = false; }
    b.at = [-1, -1]; G.players.forEach((p, i) => { if (p.alive && p.grounded) D.rope.forEach((x, k) => { if (Math.abs(GBHu.cx(p) - x) < 30 && b.at[k] < 0) b.at[k] = i; }); }); b.yank = [0, 1].map(k => Math.max(0, ((b.yank || [])[k] || 0) - dt * 3));
    b.at.forEach((i, k) => { if (i < 0 || !st.acted[i]) return; b.yank[k] = 1; const p = G.players[i]; if (k === b.side && !b.pulled) { b.pulled = true; b.hits++; Sfx.play('gbHeave'); FX.sparks(GBHu.cx(p), p.y, 6, '#ffe08a', null, 0, 190); FX.word(['Heave!', 'Ho!', 'Heave!', 'Ho!', 'Heave!', 'HO!'][b.hits - 1] || 'Ho!', GBHu.cx(p), p.y - 26, '#ffe08a', 22); if (b.hits >= GBH.rings) this.midnight(st); } });
  },
  midnight(st) {
    st.ph = 'midnight'; st.bell.done = true; st.mt = 0; st.strikes = 0; hitStop(0.12); G.slow = !G.manual && !reduceMotion ? 0.5 : 1; Lumen.flash('#d8f4ff', 0.6); fxShake(0.5); HUD.chapter('Midnight!', 'All aboard the ghost train');
  },

  // ---------- the ghost train
  trainStep(st, dt) {
    const D = GBH, tr = st.tr, ps = G.players, floor = st.floor, c = st.cloud;
    if (st.ph === 'midnight') { st.mt += dt; if (st.mt > 0.35) G.slow = 1; if (st.mt > st.strikes * 0.42 && st.strikes < 12) { st.strikes++; Sfx.play('gbBong', 1); FX.ring(D.tower.bell, D.tower.y - 90, 150, '#c8f0ff', 7, 0.7); fxShake(0.12); } if (st.mt > 1.2 && !st.whistled) { st.whistled = true; Sfx.play('gbWhistle'); } tr.k = clamp((st.mt - 1.1) / 2.6, 0, 1); if (tr.k >= 1) { st.ph = 'board'; for (const m of st.cars) m.off = false; Sfx.play('gbSteam'); FX.smoke(D.car[0].x + 30, D.car[0].y + 80, 14, 'rgba(220,255,240,0.7)', 16); } return; }
    if (!['board', 'depart', 'train', 'show', 'bow'].includes(st.ph)) return;
    for (const m of st.cars) {
      if (m.off) continue; const q = m.q, load = (m.on[0] ? 1 : 0) + (m.on[1] ? 1 : 0), run = clamp(st.sv / 500, 0, 1); m.sag = (m.sag || 0) + (load * 3 - (m.sag || 0)) * Math.min(1, dt * 7);
      if (c.on && m.i < 6 && !m.fall && c.x > q.x + q.w + 12) { m.fall = 0.001; Sfx.play('gbSnap'); } if (m.fall) { m.fall += dt; m.vy += 500 * dt; if (m.fall > 1.6) { m.off = true; continue; } }
      Movers.to(m, q.x + (m.fall ? -m.fall * 130 : 0), (m.fall ? m.y + m.vy * dt : q.y + m.sag + Math.sin(st.t * 2.1 + m.i * 1.3) * 3 * run));
    }
    if (st.ph === 'show' || st.ph === 'bow') for (const p of ps) if (p.alive && GBHu.feet(p) < D.stage.y + 4) { const x = clamp(p.x, D.stage.x + 14, D.stage.x + D.stage.w - 14 - p.w); if (x !== p.x) { p.x = x; p.vx = 0; } }   // (the arch's posts)
    for (const p of ps) if (p.alive && GBHu.feet(p) > 520) { FX.word('Poof!', GBHu.cx(p), p.y - 30, '#dcdcc4', 26); kill(p); }
    if (st.ph === 'board') { if (ps.every(p => p.alive && st.cars.some(m => m.on[p.id]))) { st.ph = 'depart'; Sfx.play('gbWhistle'); HUD.chapter('The Ghost Train', 'Run for the engine, car by car!'); st.dep = 0; } return; }
    if (st.ph === 'depart' || st.ph === 'train' || st.ph === 'show' || st.ph === 'bow') { st.sv = approach(st.sv, 560, dt * 190); st.scroll += st.sv * dt; if (!floor.off) { Movers.to(floor, floor.x - st.sv * dt, floor.y); if (floor.x < D.tower.x - 900) floor.off = true; } st.chug = (st.chug || 0) - dt * st.sv / 560; if (st.chug <= 0) { st.chug = 0.27; if (st.ph !== 'bow') Sfx.play('gbChug'); } }
    if (st.ph === 'depart') { st.dep += dt; if (st.dep > 1.6) { st.ph = 'train'; c.on = true; c.x = D.car[0].x - 330; Sfx.play('gbHush'); HUD.say('Old Hush is behind you. Run!', 3); } }
    if (st.ph !== 'train') return;
    // the silence that follows: always near, faster when they are far ahead
    const live = ps.filter(p => p.alive), rear = live.length ? Math.min(...live.map(GBHu.cx)) : c.x + 300; c.v = clamp(46 + (rear - c.x - 190) * 0.55, 40, 175); c.x = Math.min(c.x + c.v * dt, D.stage.x + 6);
    for (const p of ps) if (p.alive && GBHu.cx(p) < c.x - 14) { Sfx.play('gbShh'); FX.word('Shhh!', GBHu.cx(p), p.y - 24, '#dcdcc4', 26); kill(p); }
    // coffin lids that throw you, bats that fly at you, organ pipes that blow
    for (const l of st.lids) { l.t += dt; const u = l.t % 2.1; l.pop = u > 1.7 ? 1 - (u - 1.7) / 0.4 : 0; if (u > 1.7 && !l.was) { l.was = true; if (Cam.see(l.x, D.car[1].y, 60)) Sfx.play('gbLid'); for (const p of ps) if (p.alive && p.grounded && st.cars[1].on[p.id] && Math.abs(GBHu.cx(p) - l.x) < 30) { p.vy = -760; p.grounded = false; p.onMover = null; p.offT = 0.1; FX.word('Boing!', l.x, p.y - 20, '#c3dcb4', 24); Sfx.play('jump'); } } if (u < 1) l.was = false; }
    const on = i => ps.some(p => p.alive && GBHu.cx(p) > D.car[i].x - 60 && GBHu.cx(p) < D.car[i].x + D.car[i].w);
    st.batT -= dt; if (st.batT <= 0 && (on(2) || on(3))) { const i = on(3) ? 3 : 2, q = D.car[i]; st.batT = 1.9; st.bat.push({ x: q.x + q.w + 260, y: q.y - 15, i, t: 0 }); Sfx.play('gbBat'); }
    for (const b of st.bat) { b.t += dt; b.x -= 215 * dt; if (b.x < c.x) b.out = true; for (const p of ps) if (!b.out && p.alive && Math.abs(GBHu.cx(p) - b.x) < 21 && Math.abs(p.y + p.h / 2 - b.y) < 21) { b.out = true; if (st.swing[p.id] > 0) { Sfx.play('gbSwat'); FX.hit(b.x, b.y, { k: 0.4, dir: 0 }); } else { knock(p, -230, -190, 0.35, 0.35); FX.hit(b.x, b.y, { k: 0.5, dir: Math.PI }); FX.word('Eek!', b.x, b.y - 30, '#ffffff', 22); } } } st.bat = st.bat.filter(b => !b.out);
    if (ps.every(p => p.alive && st.cars[6].on[p.id])) { st.ph = 'show'; st.show.t = 0; HUD.chapter('The Midnight Concert', 'Play your notes with the band'); Sfx.play('roundWin'); c.on = false; }
  },
  pipeOn(st, i) { return st.ph === 'train' && (st.t + i * 1.2) % 2.4 < 1.5; },
  pipes: [2.2, 6.2],

  // ---------- the concert: notes fly to the two players in turn
  showStep(st, dt) {
    const s = st.show, D = GBH; if (st.ph === 'bow') { s.t += dt; s.joy = Math.min(1, s.joy + dt); if (Math.random() < dt * 5) { const x = D.stage.x + Math.random() * D.stage.w, y = 60 + Math.random() * 90; FX.ring(x, y, 60, ['#ffe08a', '#c3dcb4', '#e08a68', '#a8c8cc'][Math.floor(Math.random() * 4)], 4, 0.6); FX.sparks(x, y, 18, ['#ffe08a', '#c3dcb4', '#e08a68', '#a8c8cc'][Math.floor(Math.random() * 4)], null, 0, 260); } if (s.t > 4.6) levelClear(); return; }
    if (st.ph !== 'show') return; s.t += dt; s.wind = Math.max(0, s.wind - dt);
    s.at = [-1, -1]; G.players.forEach((p, i) => { if (p.alive && p.grounded) D.spot.forEach((x, k) => { if (Math.abs(GBHu.cx(p) - x) < 28 && s.at[k] < 0) s.at[k] = i; }); }); const both = s.at[0] >= 0 && s.at[1] >= 0; s.both = both; s.ready = both ? (s.ready || 0) + dt : 0;
    const gap = s.n < 5 ? 0.86 : 0.7; if (both && s.ready > 0.7) { s.next -= dt; if (s.next <= 0) { const k = D.tune[s.n % D.tune.length]; s.n++; s.next = gap; for (const i of k === 2 ? [0, 1] : [k]) s.q.push({ i, t: 1.35, two: k === 2 }); } }
    for (const q of s.q) { q.t -= dt; if (q.t < -0.24) { q.out = true; s.wind = 0.5; st.missed = (st.missed || 0) + 1; Sfx.play('gbShh'); FX.word('Shhh!', D.spot[q.i], D.stage.y - 70, '#dcdcc4', 22); } }
    s.at.forEach((i, k) => { if (i < 0 || !st.acted[i]) return; const q = s.q.filter(q => q.i === k && !q.out).sort((a, b) => a.t - b.t)[0]; s['h' + k] = 1; if (q && Math.abs(q.t) < 0.24) { q.out = true; s.hits++; Sfx.play('gbPlay', k, s.hits); FX.ring(D.spot[k], D.stage.y - 34, 50, PCOL[i], 6, 0.35); FX.glint(D.spot[k], D.stage.y - 60, '#fff0c0', 14); FX.word(Math.abs(q.t) < 0.09 ? 'Perfect!' : 'Nice!', D.spot[k], D.stage.y - 66, Math.abs(q.t) < 0.09 ? '#ffe08a' : '#ffffff', 22); if (s.hits >= D.notes) { st.ph = 'bow'; s.t = 0; s.q.length = 0; Sfx.play('gbFanfare'); Lumen.flash('#fff0c8', 0.4); FX.word('Bravo!', D.stage.x + D.stage.w / 2, 120, '#ffe08a', 44); } } else Sfx.play('gbClonk'); });
    for (const k of [0, 1]) s['h' + k] = Math.max(0, (s['h' + k] || 0) - dt * 4); s.q = s.q.filter(q => !q.out);
  },

  // ---------- the band walks where you walked: it steps on solid ground only, and leaps what lies between
  bandStep(st, dt) {
    const tr = st.trail, last = tr[tr.length - 1], lead = G.players.filter(p => p.alive && GBHu.cx(p) > last.x + 5).sort((a, b) => b.x - a.x)[0], mr = st.mr;
    if (lead && ['walk', 'rise'].includes(st.ph)) tr.push({ x: GBHu.cx(lead), y: GBHu.feet(lead), g: lead.tileGround });
    if (st.ph === 'stride' && st.g.x - 130 > last.x) tr.push({ x: st.g.x - 125, y: GBH.gy, g: true });
    for (const k of ['ribs', 'arms', 'legs']) if (mr[k]) mr[k] = Math.min(1, mr[k] + dt * 1.6); if (mr.head) mr.head = Math.min(1, mr.head + dt); if (mr.fly) { mr.fly.t += dt; if (mr.fly.t > 0.6) { mr.fly = null; Sfx.play('gbClack'); const b = st.band[0]; if (b) { FX.ring(b.x, b.y - 30, 46, '#fff0c8', 4, 0.3); b.pop = 0.5; } } }
    const g1 = GBH.gate, g2 = GBH.gate2; if (mr.ribs && mr.arms && !mr.fly && !st.gate) { st.gate = 0.001; Sfx.play('gbGate'); } if (mr.legs && !mr.fly && !st.gate2) { st.gate2 = 0.001; Sfx.play('gbGate'); FX.word('All together now!', st.band[0].x, st.band[0].y - 100, '#ffe08a', 26); }
    for (const [k, q] of [['gate', g1], ['gate2', g2]]) if (st[k] > 0 && st[k] < 1) { st[k] = Math.min(1, st[k] + dt * 0.9); if (st[k] > 0.7 && G.level.grid[q.k0][q.c] === '%') GBHu.open(q.c, q.k0, 2, 24 - q.k0); }
    for (const b of st.band) {
      b.pop = Math.max(0, b.pop - dt); b.still = (b.still || 0) + dt; if (b.stage) continue;
      if (b.hop) { const h = b.hop; h.t += dt; const u = Math.min(1, h.t / h.T); b.x = h.x0 + (h.x1 - h.x0) * u; b.y = h.y0 + (h.y1 - h.y0) * u - Math.sin(u * Math.PI) * h.up; b.still = 0; if (u >= 1) { b.i = h.i; b.hop = null; Sfx.play('gbClack'); FX.dust(b.x, b.y, 0, 4); } continue; }
      if (st.hush.on && st.hush.ph === 'look') continue;
      const goal = last.x - b.off; let go = 330 * dt;
      while (go > 0 && b.i < tr.length - 1) { const n = tr[b.i + 1]; if (n.x > goal && n.x > b.x) break; if (!n.g) { let j = b.i + 2; while (j < tr.length && !tr[j].g) j++; if (j < tr.length && (tr[j].x <= goal || tr[j].x - goal < 60)) { const q = tr[j], L = Math.hypot(q.x - b.x, q.y - b.y); b.hop = { x0: b.x, y0: b.y, x1: q.x, y1: q.y, i: j, t: 0, T: 0.34 + L / 900, up: 46 + L * 0.2 + Math.max(0, b.y - q.y) * 0.3 }; b.face = 1; } break; } const L = Math.hypot(n.x - b.x, n.y - b.y); if (L <= go) { b.x = n.x; b.y = n.y; b.i++; go -= L; b.still = 0; } else { b.x += (n.x - b.x) / L * go; b.y += (n.y - b.y) / L * go; go = 0; b.still = 0; } }
    }
    if (['midnight', 'board', 'depart', 'train', 'show', 'bow'].includes(st.ph) && st.tr.k > 0.5) for (const b of st.band) b.stage = true;
  },

  onRespawn(p) {
    const st = G.mst, o = other(p), g = st.g; this.set(st, p, 'free');
    if (st.ph === 'rise' || st.ph === 'stride') { p.x = g.x - 11; p.y = g.y - p.h - 40; }
    else if (st.ph === 'tower' || st.ph === 'midnight') { p.x = GBH.tower.x + 40 + p.id * 30; p.y = GBH.tower.y - p.h; }
    else if (st.ph === 'board' || st.ph === 'depart') { p.x = GBH.car[0].x + 60 + p.id * 40; p.y = GBH.car[0].y - p.h - 20; }
    else if (st.ph === 'train' || st.ph === 'show' || st.ph === 'bow') { const q = GBH.car.find(q => o.alive && GBHu.cx(o) > q.x - 20 && GBHu.cx(o) < q.x + q.w + 20 && st.cloud.x < q.x + q.w - 130 && !st.cars[q.i].fall) || GBH.car.find(q => q.x + q.w > st.cloud.x + 190 && !st.cars[q.i].fall) || GBH.stage; p.x = clamp(o.alive ? GBHu.cx(o) - 30 : q.x + 30, Math.max(q.x + 16, st.cloud.x + 130), q.x + q.w - 50); p.y = q.y - p.h - 26; }
    else { for (const q of GBH.pits) if (Math.abs(GBHu.feet(p) - q[2]) < 12 && p.x < q[0] && p.x > q[0] - 46 - p.w) p.x = q[0] - 46 - p.w; return; }   // (a few steps back from the edge, not on it)
    p.vy = 0;
  },

  // ---------- after the players moved
  step(dt) {
    const st = G.mst, ps = G.players, D = GBH; Pickups.step();
    for (const p of ps) {
      const s = st.s[p.id]; if (!p.alive) { p.pose = null; continue; } p.hands = null; p.pose = null; p.mood = null;
      if (s.m === 'dig' || s.m === 'drum') { p.x = s.x; p.vx = 0; p.face = s.m === 'drum' ? 1 : -s.side; p.pose = s.m === 'dig' ? 'push' : null; p.mood = 'fierce'; }
      else if (s.m === 'zzz') { p.vx = 0; p.mood = 'sleepy'; if (p.grounded) p.pose = 'crouch'; }
      else if (s.m === 'hush') { p.x = s.x; p.y = s.y; p.vx = p.vy = 0; p.grounded = false; p.mood = 'scared'; }
      else if (st.acted[p.id] && st.cool[p.id] <= 0 && ['stride', 'train'].includes(st.ph)) { st.swing[p.id] = 0.2; st.cool[p.id] = 0.32; Sfx.play('whoosh'); }
      const x = GBHu.cx(p), y = GBHu.feet(p);
      // the horns' wind, in the shaft and on the train
      if (s.m === 'free') { D.air.forEach((q, i) => { if (this.airOn(st, i) && Math.abs(x - q[0] * T) < D.airW && y < q[1] * T + 4 && y > q[2] * T) { p.vy = approach(p.vy, -330, 5200 * dt); p.jumping = false; p.floaty = 0.2; if (p.grounded) { p.grounded = false; p.offT = 0.05; } } }); this.pipes.forEach((c, i) => { if (this.pipeOn(st, i) && Math.abs(x - D.car[4].x - c * T) < 30 && y < D.car[4].y + 14 && y > 120) { p.vy = approach(p.vy, -340, 5200 * dt); p.jumping = false; if (p.grounded) { p.vy = -200; p.grounded = false; p.onMover = null; p.offT = 0.1; } } }); }
      // the pits: two open graves, the marsh, and the dark under the ribs
      D.pits.forEach((q, i) => { const deep = [74, 74, 84, 114, 74][i]; if (!p.alive || x < q[0] - 4 || x > q[1] + 4 || y < q[2] + deep || y > q[2] + 260) return; if (i === 2 || i === 3) { FX.splash(x, q[2] + deep - 6, 1.3, '#cdd6a8'); Sfx.play('splash'); FX.word('Splash!', x, q[2] + 20, '#dfe4c0', 24); } else { FX.smoke(x, q[2] + 60, 10, 'rgba(206,196,170,0.8)', 11); FX.word('Oof!', x, q[2] + 20, '#ece0c4', 24); } kill(p); this.oops(st, i); });
      if (!p.alive) continue;
      if (st.hush.on && st.hush.ph === 'look' && s.m === 'free' && x > D.hush[0] && x < D.hush[1]) p.mood = 'wow'; if (st.ph === 'bow') { p.mood = 'happy'; if (p.grounded) p.pose = 'cheer'; }
    }
    this.scene(st, dt);
  },
  // where we are: names of the parts, the picture's frame, the light (graveyard-bone-art.js)
  scene(st) {
    const ps = G.players, D = GBH, x = st.lead / T; for (let i = st.part + 1; i < D.parts.length; i++) if (x > D.parts[i][0] && st.ph === 'walk') { st.part = i; HUD.chapter(D.parts[i][1], D.parts[i][2]); }
    const g = st.g; Cam.shot = null;
    if (st.ph === 'rise') Cam.shot = { x: g.x - 380, y: Math.min(g.y - 170, D.gy - 330), w: 760, h: 428, t: 9 };
    else if (st.ph === 'stride') Cam.shot = { x: g.x - 350, y: g.y - 178, w: 800, h: 450, t: 9 };
    else if (st.ph === 'tower' || st.ph === 'midnight') Cam.shot = { x: Math.min(D.tower.x - 235, ...ps.filter(p => p.alive).map(p => Math.max(D.tower.x - 330, GBHu.cx(p) - 70))), y: 10, w: 760, h: 428, t: 9 };   // (and so does whoever stays on his shoulder)
    else if (st.ph === 'board') Cam.shot = { x: Math.min(D.tower.x + 20, Math.max(D.tower.x - 235, Math.min(...ps.map(p => p.alive ? GBHu.cx(p) - 90 : D.tower.x + 20)))), y: 10, w: 760, h: 428, t: 9 };   // (whoever is still on the giant's head stays in the picture)
    else if (st.ph === 'show' || st.ph === 'bow') Cam.shot = { x: D.stage.x - 130, y: -8, w: 720, h: 405, t: 9 };
  },
};

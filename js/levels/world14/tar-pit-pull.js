/* Pip & Bo - 14-3 Tar Pit Pull (rebuilt Dec 2026): one long escape through a tar jungle. Tar holds you fast and swallows you
   slowly; a friend on firm ground throws a vine and hauls you out (hold the action). So you jump in on purpose, trusting
   each other.
   1 Swamp Edge       an old vine carries one over and tears; the other jumps in and is pulled across.
   2 The Raft         two vines swing one hero over; from there they haul the raft with their friend on it past dead snags.
   3 Sinking Logs     hop over logs that sink under you; tar bubbles burst and throw them up in the air.
   4 Little Horn      a baby triceratops is stuck. One on each side of her: HEAVE together on the beat.
   5 Ride!            the volcano wakes and a flood of mud comes down the valley. Both ride her down the mud slide: jump
                      the branches, charge through the rocks, and pull a friend who was knocked off back up.
   6 One last pull    she leaps the tar lake and only just catches the edge. Pull her up before the wave gets there.
   Movers (raft, logs, her back) carry the heroes; TARPIT holds the places. What stands about is painted by World 14's pen
   (dino-tar.js, dino-props.js, dino-land.js), hung up in dress(). */
'use strict';

const TARPIT = (() => {
  const gy = 24 * T, x0 = 119 * T, len = 275 * T, lake = x0 + len, y1 = 30 * T, sm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  return {
    gy, py: gy + 17, reach: 340, x0, len, lake, bank: lake + 10 * T, y1,
    pits: [[18, 27], [37, 55], [63, 77], [80, 93], [99, 107]].map(q => q.map(c => c * T)),
    vines: [22.4, 41.4, 49.6].map((c, i) => ({ x: c * T, y: 14.2 * T, L: 7.1 * T, far: (i ? 55 : 27) * T })),
    raft: { x0: 37 * T + 10, x1: 55 * T - 106, w: 96 }, snags: [43, 49],
    logs: [[66, 0], [70, 1], [74, 0], [82.4, 2], [86.5, 1], [90.6, 2]],          // column, and 1 = over a bubble, 2 = it drifts
    calf: { x: 103 * T, out: 114 * T, hand: [[97.4, 0], [108.8, 0]] },
    // the mud slide's ground: down 6 tiles over its length, in waves
    f: x => { const u = x - x0; if (u <= 0) return gy; return gy + sm(u / len) * (y1 - gy) + sm(u / 520) * sm((len - u) / 420) * (Math.sin(u / 230) * 46 + Math.sin(u / 97 + 1) * 11) - sm((u - len + 240) / 240) * 26; },
    gaps: [[2560, 190], [5180, 210]].map(([u, w]) => [x0 + u, w]),
    back: 46, speed: 322,
    // what is in the way: r a rock (charge), b a low branch (jump), p a pterodactyl that swoops at the riders
    way: [['r', 780], ['b', 1240], ['r', 1700], ['b', 2150], ['p', 3050], ['r', 3480], ['b', 3900], ['r', 4330], ['p', 4760], ['b', 5650], ['r', 6080], ['b', 6480], ['p', 6880], ['r', 7280], ['r', 7640]].map(([k, u]) => ({ k, x: x0 + u })),
    cks: [0, 2820, 5460], fall: [117, 118.5 * T],  // an old rock fall shuts the valley behind Little Horn (its first column, its middle) until she charges through it
  };
})();
const TARPIT_LAND = Land.make(430, 40, m => {
  m.ground(0, 1, 6); m.ground(0, 17, 24); m.fill(2, 22, 3, 2); m.fill(12, 23, 6, 1); m.put(6, 23, '1'); m.put(8, 23, '2');
  m.ground(27, 36, 24); m.fill(27, 23, 4, 1); m.put(34, 23, 'F'); m.ground(55, 62, 24); m.put(58, 23, 'F'); m.ground(77, 79, 24); m.ground(93, 98, 24); m.put(95, 23, 'F'); m.ground(107, 118, 24);
  for (const c of TARPIT.snags) m.fill(c, 23, 1, 8, '%'); m.fill(TARPIT.fall[0], 17, 2, 7, '%');
  const k = Math.round(TARPIT.bank / T); m.ground(k, 429, 30); m.fill(k + 17, 22, 9, 8, '#'); m.ground(428, 429, 4);
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Tar Pit Pull');
  for (const k of ['rooms', 'ownStep', 'ownHUD', 'noFalls', 'signs', 'switches', 'legend', 'medals']) delete LV[k];
  Object.assign(LV, TARPIT_LAND, {
    drawn: true, big: true, respawn: 'safe', recordName: 'Tar Pit Pull 3', passPartners: true, act: { label: 'pull' },
    cam: { zoom: 1.3, min: 0.74, look: 90, pad: [170, 110], y: 0.68 },
    theme: { scene: 'tarjungle', terrain: { base: 'forest', col: '#5d4836', col2: '#43342a', deep: '#171212', grass: '#6c8c42', grass2: '#314a2e', flowers: ['#e9d8a0', '#c97a50', '#f1ead0'] }, skyTop: '#1f5a68', skyBot: '#f6cf86', look: { sun: [770, 210], sunCol: '#ffdf9a', rays: 0.42, haze: 0.08, hazeCol: '#e8c98a', shadowTint: '#2a2438', lightTint: '#ffeac2', mist: 0.12, mistCol: '#d9cf9a', bloom: 0.36, vignette: 0.34 } },
    tip: 'Stuck in the tar? Your partner throws a vine and pulls you out. Trust each other and jump in!',
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> move <kbd>W</kbd> jump, let go of a vine <kbd>F</kbd> pull, charge', bo: '<kbd>←</kbd><kbd>→</kbd> move <kbd>↑</kbd> jump, let go of a vine <kbd>/</kbd> pull, charge' },
    switches: {},
    signs: [],
  });
})();

PICKUP_ART.amber = c => { const was = ctx; ctx = c; try { blitSprite(TARPITu.sp('amber', 28, 30, 14, 15, q => DPEN.amber(q)), 0, 0); } finally { ctx = was; } };

Object.assign(Sfx.extra, {
  tpSplat() { this.noise(0.3, { f: 420, to: 120, vol: 0.12 }); this.tone(130, 0.24, 'sine', 0.09, 58); },
  tpGulp() { this.tone(210, 0.34, 'sine', 0.08, 62); this.tone(420, 0.09, 'sine', 0.05, 760, 0.3); },
  tpShlorp() { this.noise(0.28, { f: 260, to: 1500, vol: 0.1 }); this.tone(120, 0.24, 'sine', 0.09, 480); this.tone(640, 0.08, 'triangle', 0.05, 980, 0.2); },
  tpVine() { this.noise(0.1, { f: 2400, to: 900, vol: 0.05 }); this.tone(320, 0.09, 'triangle', 0.04, 460); },
  tpSnap() { this.noise(0.09, { f: 3200, to: 600, vol: 0.12 }); this.tone(520, 0.12, 'square', 0.03, 140); },
  tpHaul() { this.tone(150 + Math.random() * 30, 0.08, 'triangle', 0.035, 190); },
  tpHeave() { this.tone(98, 0.24, 'sawtooth', 0.045, 150); this.noise(0.2, { f: 300, to: 700, vol: 0.05 }); },
  tpBeat() { this.tone(196, 0.07, 'sine', 0.06, 160); },
  tpCry() { this.tone(430, 0.22, 'sawtooth', 0.025, 620); this.tone(620, 0.26, 'sawtooth', 0.022, 340, 0.2); },
  tpRoar() { this.noise(0.9, { f: 340, to: 90, vol: 0.14 }); this.tone(92, 0.9, 'sawtooth', 0.07, 44); this.tone(138, 0.7, 'square', 0.03, 60); },
  tpRumble() { this.noise(0.5, { f: 150, to: 80, vol: 0.09 }); },
  tpCharge() { this.tone(180, 0.2, 'sawtooth', 0.04, 330); this.noise(0.18, { f: 900, to: 2000, vol: 0.05 }); },
  tpBubble() { this.tone(160, 0.14, 'sine', 0.07, 420); this.noise(0.12, { f: 800, to: 300, vol: 0.06 }); },
});

const TARPITu = {
  cx: p => p.x + p.w / 2,
  put(s, x, y, a = 0, sx = 1, sy = 1) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); },
  sp: (k, w, h, ox, oy, f) => artSprite('tp' + k, w, h, ox, oy, c => { const p = Quill.pure; Quill.pure = true; f(Quill.raw(c)); Quill.pure = p; }, 1.42),
  // a leafy vine between two points, sagging by `sag`
  vine(x0, y0, x1, y1, sag, w = 4, leaves = true) {
    const q = []; for (let i = 0; i <= 4; i++) { const u = i / 4; q.push(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 2 * u * (1 - u)); } DPEN.rope(q, w, { leaf: leaves ? 30 : 0, t: G.clock, size: 12 });
  },
};

MODES.tarpit = {
  softOf(q, u) { DPEN.puffOf(q, u); },
  medals: { bronze: 'Escape the tar jungle together', goals: [{ key: 'time', gold: 130, silver: 210 }, { key: 'amber', gold: 26, silver: 15, more: true, word: 'amber', words: 'pieces of amber' }, { key: 'falls', gold: 2, silver: 7, word: 'fall' }] },
  medalValues() { return { amber: Pickups.got }; },
  stats() { const st = G.mst; return [['Amber', Pickups.got + ' of ' + Pickups.total], ['Pulled out', st.pulls[0] + st.pulls[1]]]; },

  setup(st, L) {
    const gy = TARPIT.gy;
    Object.assign(st, { part: 0, pulls: [0, 0], sunk: [0, 0], bank: [null, null], s: [0, 1].map(() => ({ m: 'free', t: 0, sink: 0, cd: 0 })), rope: null, red: 0, news: 0, phase: 'calf', ride: null, ck: 0, wave: { x: 0, on: false, up: 0 }, smashed: new Set(), hits: 0, mama: 0 });
    DINO.erupt = DINO.shade = 0; st.light = '';
    st.vines = TARPIT.vines.map((v, i) => ({ ...v, i, th: 0.12, om: 0, by: null, used: -1, torn: 0 }));
    st.raft = Movers.add({ kind: 'raft', x: TARPIT.raft.x0, y: TARPIT.py - 9, w: TARPIT.raft.w, h: 14 });
    st.logs = TARPIT.logs.map(([c, k], i) => Movers.add({ kind: 'log', i, k, hx: c * T, x: c * T - 38, y: TARPIT.py - 9, w: 76, h: 14, sink: 0, down: 0, t: i * 0.9, hop: 0, vh: 0 }));
    // the log she lay on: it comes up when the one behind the empty hole keeps sinking in it, or is left far behind (`late`)
    st.logs.push(Movers.add({ kind: 'log', i: 6, k: 0, hx: TARPIT.calf.x, x: TARPIT.calf.x - 38, y: TARPIT.py + 60, w: 76, h: 14, sink: 1, down: 0, t: 1, hop: 0, vh: 0, off: true, late: true }));
    st.calf = { x: TARPIT.calf.x, y: TARPIT.py + 26, k: 0, show: 0, t: 0, a: 0, head: 0, mood: 'sad', run: null };
    st.back = Movers.add({ kind: 'back', x: TARPIT.calf.x - 38, y: TARPIT.py + 26 - 44, w: 66, h: 10 });
    this.heaveNew(st, 5, [TARPIT.calf.hand[0][0] * T, TARPIT.calf.hand[1][0] * T], gy);
    for (const [a, b] of TARPIT.pits) Pools.add({ kind: 'tar', x: a - 2, y: TARPIT.py, w: b - a + 4, h: 330 });
    for (const [x, w] of TARPIT.gaps) Pools.add({ kind: 'tar', x: x - 4, y: TARPIT.f(x) + 74, w: w + 8, h: 300 });
    Pools.add({ kind: 'tar', x: TARPIT.lake - 4, y: TARPIT.y1 + 30, w: TARPIT.bank - TARPIT.lake + 8, h: 300 });
    const look = DPEN.lookOf('mudslide'), g = TARPIT.gaps;
    const deco = (c, x, y, h) => { if (h % 5 === 0) QB.fern(c, x, y + 2, 17 + h % 15, { leaf: ['#5f7c3e', '#768a48'][h & 1] }, h % 9); else if (h % 11 === 1) QB.rock(c, x, y + 6, 17 + h % 14, { mid: '#7d7064', moss: '#768a48' }, h % 7); else if (h % 9 === 2) QB.reeds(c, x, y + 2, 26 + h % 14, { leaf: '#6d8446' }, h % 6); else if (h % 17 === 3) DPEN.horsetail(c, x, y + 3, 34 + h % 22, {}, h % 5); };
    st.land = [Slope.make({ f: TARPIT.f, look, id: 'tpA', from: 116 * T, x1: g[0][0], depth: 620, deco }), Slope.make({ f: TARPIT.f, look, id: 'tpB', x0: g[0][0] + g[0][1], x1: g[1][0], depth: 620, deco }), Slope.make({ f: TARPIT.f, look, id: 'tpC', x0: g[1][0] + g[1][1], x1: TARPIT.lake, depth: 620, deco })];
    // amber: a trail to follow, and some for the brave
    const A = (n, x0, y0, x1, y1, up) => Pickups.line('amber', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    A(2, 3, 20.6, 4.4, 20.6, 0); A(2, 21, 20.4, 24, 20.4, 12); A(1, 35, 22.6, 35, 22.6, 0); A(3, 43.6, 19.6, 47.6, 19.6, 26); A(2, 43.5, 21.6, 49.5, 21.6, 0); A(1, 70, 18.6, 70, 18.6, 0); A(1, 78, 21.4, 78, 21.4, 0); A(1, 86.5, 18.6, 86.5, 18.6, 0); A(1, 90.6, 21.4, 90.6, 21.4, 0);
    for (const w of TARPIT.way) if (w.k === 'b' || w.k === 'p') Pickups.add('amber', w.x, TARPIT.f(w.x) - 122); else if (w.k === 'r') Pickups.line('amber', 2, w.x + 90, TARPIT.f(w.x + 90) - 62, w.x + 130, TARPIT.f(w.x + 130) - 62, 0);
    this.dress(gy);
  },
  heaveNew(st, need, hand, y) { st.heave = { need, hand, y, k: 0, t: 0, hit: [false, false], at: [-1, -1], last: 0, pull: 0, on: false }; },

  dress(gy) {
    const pen = f => c => { const p = Quill.pure; Quill.pure = true; f(Quill.raw(c)); Quill.pure = p; }, D = DPEN, P = (l, x, y, box, key, f, o) => Props.add(l, x, y, box, 'tp' + key, pen(f), o), f = TARPIT.f, G1 = '#5f7f42', G2 = '#768a46', G3 = '#47683c';
    const trunk = (c, w, seed, y = 24) => P('back', c * T, y * T + 8, [-w * 1.3, -650, w * 1.3, 20], 'tr' + w + seed, q => D.giant(q, 0, 0, w, 650, { col: ['#6b4c38', '#5f4637', '#73533c'][seed % 3], seed }));
    const palm = (c, s, seed, y = 24) => P('back', c * T, y * T + 4, [-s * 0.7, -s * 1.15, s * 0.7, 12], 'pa' + s + seed, q => QB.tree(q, 0, 0, s, { leaf: seed & 1 ? '#6d8a42' : '#5f7f4a' }, seed, 'palm'), { sway: 2 });
    const fern = (c, s, seed, y = 24) => P('back', c * T, y * T + 3, [-s * 1.3, -s * 1.3, s * 1.3, 10], 'fe' + s + seed, q => QB.fern(q, 0, 0, s, { leaf: seed & 1 ? G1 : G3 }, seed));
    const horse = (c, s, seed, y = 24) => P('back', c * T, y * T + 3, [-s * 0.6, -s * 1.2, s * 0.6, 8], 'ho' + s + seed, q => D.horsetail(q, 0, 0, s, {}, seed), { sway: 1.5 });
    const cyc = (c, s, seed, y = 24) => P('back', c * T, y * T + 3, [-s * 1.1, -s * 1.4, s * 1.1, 8], 'cy' + s + seed, q => D.cycad(q, 0, 0, s, { leaf: G2 }, seed));
    const reed = (c, s, seed, y = 24) => P('front', c * T, y * T + 2, [-s, -s * 1.4, s, 8], 're' + s + seed, q => QB.reeds(q, 0, 0, s, { leaf: '#66803f' }, seed), { sway: 3 });
    const mush = (c, s, seed, y = 24) => P('mid', c * T, y * T + 2, [-s * 1.4, -s * 1.5, s * 1.4, 6], 'mu' + s + seed, q => D.shroom(q, 0, 0, s, { cap: ['#a8744a', '#96543c'][seed & 1] }, seed));
    const story = (c, k, y = 24) => P('back', c * T, y * T, [-80, -110, 80, 20], 'story' + k, q => D.story(q, k)), stump = c => P('mid', c * T, gy + 2, [-44, -46, 44, 10], 'stump', q => D.vineStump(q, 2));
    // every hollow: a bank behind it, mud down its sides, and what lies in the tar
    const hollow = (a, b, ya, yb, tar, i) => { const m = (a + b) / 2, w = b - a; P('back', m, tar - 17, [-w / 2 - 14, -56, w / 2 + 14, 32], 'shore' + Math.round(w) + i, q => D.farShore(q, w, i + 2)); P('bank', a, ya, [-70, -40, 250, 345], 'bankL' + i % 3, q => D.tarBank(q, 1, 1 + i % 3)); P('bank', b, yb, [-250, -40, 70, 345], 'bankR' + i % 3, q => D.tarBank(q, -1, 4 + i % 3)); for (let k = 0; k * 170 < w - 200; k++) { const z = (i * 2 + k) % 4; P('sunk', a + 130 + k * 170 + (i * 37 + k * 23) % 40, tar + 62 + (k * 53 + i * 31) % 70, [-90, -50, 110, 70], 'sunk' + z, q => D.sunk(q, z, z)); } };
    TARPIT.pits.forEach(([a, b], i) => hollow(a, b, i ? gy : 23 * T, i ? gy : 23 * T, TARPIT.py, i)); TARPIT.gaps.forEach(([x, w], i) => hollow(x, x + w, f(x), f(x + w), f(x) + 74, 5 + i)); hollow(TARPIT.lake, TARPIT.bank, f(TARPIT.lake), TARPIT.y1, TARPIT.y1 + 30, 7);
    // the forest floor turns into the bare mud of the slide little by little, and the first tongue of it lies on the grass
    const X = 116 * T; P('bank', X, gy, [-216, -8, 5, 420], 'seam', q => {
      const mud = Terra.look(D.lookOf('mudslide')), sl = o => Object.assign({ f: x => (x < X ? gy : f(x)), x0: -Infinity, x1: Infinity, from: X - 214, to: X + 4 }, o), n1 = Quill.n1; q.translate(-X, -gy); Slope.paint(q, sl({ t: Object.assign({}, mud, { top: 'none' }) }), X - 214, X + 4, gy, gy + 418);
      q.globalCompositeOperation = 'destination-out'; for (let y = -8; y < 424; y += 6) { const e = X - 30 + n1(3, y * 0.02) * 46 + n1(5, y * 0.09) * 16, g = q.createLinearGradient(e - 130, 0, e, 0); g.addColorStop(0, '#000'); g.addColorStop(0.5, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(X - 220, gy + y, 230, 6); } q.globalCompositeOperation = 'source-over';
      const tongue = Quill.path(g => { g.moveTo(X + 4, gy - 3); g.lineTo(X - 30, gy - 3); g.bezierCurveTo(X - 58, gy - 3, X - 78, gy, X - 75, gy + 5); g.bezierCurveTo(X - 70, gy + 11, X - 52, gy + 8, X - 40, gy + 12); g.lineTo(X - 30, gy + 40); g.lineTo(X + 4, gy + 40); g.closePath(); });
      q.save(); tongue.on(q); q.clip(); Slope.paint(q, sl({ t: mud }), X - 214, X + 4, gy - 6, gy + 60); q.restore(); Quill.line(q, [X - 38, gy + 13, X - 52, gy + 9, X - 68, gy + 9, X - 75, gy + 5, X - 66, gy - 1, X - 40, gy - 3], 1.5, '#241512', { smooth: true, wob: 0.2 });
    });
    // the trees that hold the vines
    TARPIT.vines.forEach((v, i) => { const [c, y, d] = [[16.3, 23, 1], [35.1, 24, 1], [56.3, 24, -1]][i], reach = Math.abs(c * T - v.x), g = y * T + 8 - v.y; P('back', v.x, v.y, d > 0 ? [-reach - 110, -360, 190, g + 20] : [-190, -360, reach + 110, g + 20], 'swing' + i, q => D.swingTree(q, { reach, ground: g, dir: d, seed: i + 2 })); });
    for (const c of TARPIT.snags) P('mid', (c + 0.5) * T, 23 * T, [-46, -8, 46, 104], 'snag' + c % 2, q => D.tarStump(q, 1 + c % 2));
    story(13.2, 'swing', 23); story(28.8, 'pull', 23); story(32, 'raft'); story(60.7, 'sink');
    trunk(8, 74, 1); fern(3.4, 44, 1, 22); cyc(10.4, 84, 3); horse(6, 96, 2); fern(6.6, 34, 2); mush(11.4, 26, 1); reed(17.4, 44, 1, 23); reed(27.4, 40, 2, 23); palm(30.4, 230, 3, 23); fern(34.2, 40, 3); reed(36.6, 46, 3);
    stump(58.4); trunk(61.8, 66, 5); cyc(59.6, 76, 6); fern(55.7, 34, 4); fern(62.4, 38, 5); mush(57.3, 26, 2); reed(55.4, 44, 5); reed(62.6, 42, 6);
    trunk(78.6, 44, 7); fern(77.7, 34, 7); mush(79.2, 22, 3); trunk(96.8, 70, 8); palm(94, 200, 8); horse(95.6, 90, 8); fern(98.2, 36, 8); for (const [c] of TARPIT.calf.hand) stump(c); cyc(110.6, 90, 9); fern(108, 30, 9); palm(112, 240, 9); horse(116.4, 100, 9); trunk(118, 58, 10); reed(107.6, 40, 9);
    // under the leaves: mushrooms that glow, and fireflies over the tar
    const glow = (c, s, seed, y = 24, l = 'mid') => Props.add(l, c * T, y * T + 2, [-90, -90, 90, 20], 'tpGlow' + s + seed, () => {
      const k = (0.35 + DINO.shade * 0.65) * (0.86 + Math.sin(G.clock * 1.6 + seed * 2) * 0.14), col = seed & 1 ? '#7fd8c4' : '#9cc4e0'; TARPITu.put(TARPITu.sp('glow' + s + seed, s * 3.6, s * 3, s * 1.8, s * 2.6, n => D.shroom(n, 0, 0, s * 1.5, { cap: seed & 1 ? '#4f8d8a' : '#5f7f9c', stem: '#c4d0bc', glow: col }, seed)), 0, 0, 0);
      Lumen.lamp(c * T, y * T - s, s * 7, col, 0.85 * k); }, { live: true });
    [[36.1, 22, 1], [55.2, 24, 2], [59.4, 36, 3], [62.8, 24, 4], [77.4, 32, 5], [79.7, 20, 6]].forEach(q => glow(q[0], q[1], q[2], 24, 'back')); [[43.5, 16, 7, 23.1], [49.5, 14, 8, 23.1]].forEach(([c, s, k, y]) => glow(c + 0.3, s, k, y));
    for (let i = 0; i < 11; i++) { const x = (40 + i * 5) * T, y = gy - 90 - (i * 53) % 150; Props.add('front', x, y, [-90, -60, 90, 60], 'tpFly' + i, (q, t) => { const X = Math.sin(t * 0.5 + i) * 60 + Math.sin(t * 1.3 + i * 2) * 14, Y = Math.sin(t * 0.8 + i * 3) * 34, a = DINO.shade * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7)); if (a < 0.03) return; q.fillStyle = 'rgba(222,240,160,' + a + ')'; q.beginPath(); q.arc(X, Y, 2, 0, 6.3); q.fill(); Lumen.lamp(x + X, y + Y, 40, '#d6ec96', 0.42 * a); }, { live: true }); }
    // the clearing: a meadow in full bloom round the baby
    for (const [c, s, k] of [[93.6, 40, 1], [95, 52, 2], [98.6, 38, 3], [107.7, 46, 4], [109.6, 58, 5], [111.4, 40, 6], [113.6, 52, 7], [115.2, 38, 8], [117.2, 54, 9]]) P('back', c * T, gy + 3, [-s * 1.2, -s * 1.7, s * 1.2, 8], 'mag' + s + k, q => D.magnolia(q, s, k), { sway: 2.4 });
    for (const [c, k] of [[94.4, 2], [96.2, 5], [107.3, 3], [112.4, 7], [116.2, 4]]) P('front', c * T, gy + 5, [-26, -36, 26, 8], 'bud' + k, q => D.magnolia(q, 20, k), { sway: 1.6 });
    // along the slide: big trees behind it, and dead ones whose last bough reaches over it
    const R = Brush.rng(31), Lp = (k, x, box, key, fn, o) => P(k, x, f(x), box, key, fn, o);
    for (let x = TARPIT.x0 + 260, i = 0; x < TARPIT.lake - 100; x += R(190, 330), i++) { if (TARPIT.gaps.some(g => x > g[0] - 90 && x < g[0] + g[1] + 90) || TARPIT.way.some(w => w.k === 'b' && x > w.x - 100 && x < w.x + 190)) continue; const s = i % 5, k = i % 3; if (s === 0) Lp('back', x, [-90, -650, 90, 36], 'str' + k, q => D.giant(q, 0, 14, 62, 660, { col: '#5f4637', seed: 20 + k })); else if (s === 1) Lp('back', x, [-170, -290, 170, 20], 'spa' + k, q => QB.tree(q, 0, 8, 240, { leaf: '#6d8a42' }, k + 3, 'palm'), { sway: 2 }); else if (s === 2) Lp('back', x, [-190, -300, 190, 20], 'sum' + k, q => D.umbrella(q, 0, 8, 270, { leaf: '#6f7d42' }, k + 2), { sway: 1 }); else if (s === 3) Lp('back', x, [-104, -130, 104, 14], 'scy' + k, q => D.cycad(q, 0, 6, 92, { leaf: G2 }, k)); else Lp('back', x, [-70, -136, 70, 14], 'sho' + k, q => D.horsetail(q, 0, 6, 110, {}, k), { sway: 1.5 }); }
    TARPIT.way.forEach((w, i) => { if (w.k === 'b') Lp('back', w.x, [-60, -290, 150, 24], 'limb' + i % 2, q => D.lowBough(q, 42, 47, 21, 3 + i % 2)); });
    const y2 = 30, k = Math.round(TARPIT.bank / T); trunk(k + 10.5, 84, 12, y2); palm(k + 7, 230, 11, y2); cyc(k + 13, 90, 12, y2); fern(k + 9, 40, 12, y2); horse(k + 14.6, 110, 12, y2); mush(k + 6, 26, 5, y2); reed(k + 0.6, 44, 12, y2); trunk(k + 20, 60, 13, 22); palm(k + 23.6, 200, 13, 22); for (const c of [2.3, 4.6]) P('mid', (k + c) * T, TARPIT.y1 + 2, [-44, -46, 44, 10], 'stump', q => D.vineStump(q, 2));
  },

  // ---------- states of a hero
  set(st, p, m, o) { const s = st.s[p.id]; Object.assign(s, { m, t: 0 }, o); return s; },
  fly(st, p, x, y, up, secs, then) { this.set(st, p, 'fly', { fx: p.x, fy: p.y, tx: x, ty: y, up, secs, then }); },
  splat(st, p, q) {
    const s = st.s[p.id]; if (s.m !== 'free' && s.m !== 'fly') return; this.set(st, p, 'tar', { x: clamp(p.x, q.x + 4, q.x + q.w - p.w - 4), sink: 0, pool: q, wig: 0, side: 0, edge: 0, bub: 0 });
    Pools.wave(TARPITu.cx(p), 230); FX.splash(TARPITu.cx(p), q.y, 1, POOL_KINDS.tar.drop); Sfx.play('tpSplat'); FX.word('Stuck!', TARPITu.cx(p), q.y - 36, '#ffcf8a', 18);
  },
  // a word that takes the place of the one before it, so a quick row of them stays readable
  // where a shout about the calf goes: over the ring that counts the pulls; at the bank the chapter's name is up there, so left of it
  beside(st) { const c = st.calf, k = st.phase === 'cling'; return [c.x - (k ? 126 : 0), c.y - (k ? 142 : 168)]; },
  shout(...a) { if (this._word) this._word.life = Math.min(this._word.life, 0.06); this._word = fxAdd({ kind: 'word', str: String(a[0]), x: a[1], y: a[2], vx: 0, vy: -46, life: 0.95, col: a[3], size: a[4], grav: 40, drag: 1.4 }); },
  gulp(st, p) { const s = st.s[p.id]; FX.splash(TARPITu.cx(p), s.pool.y, 0.8, POOL_KINDS.tar.drop); FX.word('Bloop!', TARPITu.cx(p), s.pool.y - 24, '#e9d6ff', 20); Sfx.play('tpGulp'); if (st.rope && st.rope.to === p) st.rope = null; st.sunk[p.id]++; this.set(st, p, 'free'); kill(p); },

  pre(dt) {
    const st = G.mst, ps = G.players; st.news -= dt; st.jumped = [false, false]; st.acted = [false, false];
    // a dead snag in the middle of the tar is no place to come back to: the last bank is
    for (const p of ps) if (G.safe[p.id]) { if (this.snagged(G.safe[p.id])) G.safe[p.id] = st.bank[p.id]; else st.bank[p.id] = G.safe[p.id]; }
    this.vines(st, dt); this.raftStep(st, dt); this.logsStep(st, dt); this.calfStep(st, dt);
    for (const p of ps) {
      const s = st.s[p.id]; s.t += dt; s.cd -= dt; if (!p.alive) { if (s.m !== 'free') this.set(st, p, 'free'); p.pose = null; continue; }
      const jump = p.pendingJump, act = p.pendingAct; if (s.m !== 'free') { p.pendingJump = false; p.jumpBuf = 0; p.coyote = 0; } if (act) { p.pendingAct = false; st.acted[p.id] = true; }
      if (jump) st.jumped[p.id] = true;
      const mv = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0);
      if (s.m === 'vine') this.onVine(st, p, s, dt, mv, jump);
      else if (s.m === 'tar') this.inTar(st, p, s, dt, mv);
      else if (s.m === 'fly') { const u = Math.min(1, s.t / s.secs); s.x = s.fx + (s.tx - s.fx) * u; s.y = s.fy + (s.ty - s.fy) * u - Math.sin(u * Math.PI) * s.up; if (u >= 1) { p.x = s.tx; p.y = s.ty; const f = s.then; this.set(st, p, 'free'); if (f) f(p); } }
      else if (s.m === 'pull') { s.y = null; }
      else if (s.m === 'ride' || s.m === 'drag') this.riding(st, p, s, dt, mv, jump);
      else if (act) this.grabRope(st, p);
    }
    this.ropeStep(st, dt); this.heaveStep(st, dt); this.rideStep(st, dt);
  },

  // ---------- vines to swing on
  vines(st, dt) {
    for (const v of st.vines) {
      if (v.torn) { v.torn += dt; continue; }
      const w2 = 1500 / v.L; let drive = 0; const p = v.by; if (p) { const mv = (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0); drive = v.om * mv > -0.12 ? mv * 1.75 : 0; } // (a held key swings along and never brakes, so holding one side is enough to get going)
      else drive = (Math.sin(G.time * Math.sqrt(w2) + v.i) * 0.26 - v.th) * 1.2;
      v.om += (-w2 * Math.sin(v.th) + drive) * dt; v.om *= Math.exp(-dt * (p ? 0.1 : 0.7)); v.th = clamp(v.th + v.om * dt, -1.2, 1.2); if (Math.abs(v.th) >= 1.2) v.om = 0;
      v.hx = v.x + Math.sin(v.th) * v.L; v.hy = v.y + Math.cos(v.th) * v.L;
      for (const q of G.players) if (!v.by && q.alive && st.s[q.id].m === 'free' && !q.grounded && !(st.s[q.id].cd > 0 && st.s[q.id].last === v) && Math.abs(TARPITu.cx(q) - v.hx) < 25 && Math.abs(q.y + 2 - v.hy) < 30) {
        v.by = q; v.om += clamp(q.vx, -240, 240) / v.L * 0.75; v.used = q.id; this.set(st, q, 'vine', { v }); Sfx.play('tpVine'); FX.leaves(v.hx, v.hy, 5); break;
      }
      // an old vine holds one ride: it tears once its rider stands on the far side
      if (v.used >= 0 && !v.by) { const q = G.players[v.used]; if (q.alive && q.grounded && q.x > v.far - 6 && st.s[q.id].m === 'free') { v.torn = 0.001; Sfx.play('tpSnap'); FX.leaves(v.hx, v.hy - 100, 12); FX.shards(v.x, v.y + 40, 6, ['#5fa846', '#8cc85e', '#6b4a3a'], 160); if (!st.told) { st.told = true; FX.word('Snap!', v.x, v.y + 120, '#d8f59a', 22); } } }
    }
  },
  onVine(st, p, s, dt, mv, jump) {
    const v = s.v; s.x = v.hx - p.w / 2; s.y = v.hy + 1; if (mv) p.face = mv;
    if ((jump && s.t > 0.12) || (p.input.down && s.t > 0.3)) { v.by = null; const c = Math.cos(v.th), sn = Math.sin(v.th), sp = v.om * v.L; this.set(st, p, 'free', { cd: 0.55, last: v, vx: clamp(sp * c * 1.05, -420, 420), vy: jump ? -sp * sn * 0.8 - 330 : 0, go: true }); Sfx.play('jump'); FX.leaves(v.hx, v.hy, 4); }
  },

  // ---------- stuck in the tar
  inTar(st, p, s, dt, mv) {
    const q = s.pool, roped = st.rope && st.rope.to === p;
    if (mv && mv !== s.side) { s.side = mv; s.wig = 1; Pools.wave(TARPITu.cx(p), 40 * mv); if (Math.random() < 0.5) FX.bubbles(TARPITu.cx(p), q.y, 1); } s.wig = Math.max(0, s.wig - dt * 2.4);
    if (!roped) { s.sink += dt / 6.5 * (1 - 0.55 * s.wig); s.x += mv * 17 * dt; }
    s.x = clamp(s.x, q.x + 3, q.x + q.w - p.w - 3); s.y = q.y - 17 + s.sink * 34 + Math.sin(s.t * 5) * 1.2;
    // right at the bank you can crawl out by yourself
    const l = s.x - q.x < 15 && mv < 0 && tile(Math.floor((q.x - 8) / T), Math.floor((q.y - 20) / T) + 1) === '#', r = q.x + q.w - s.x - p.w < 15 && mv > 0 && tile(Math.floor((q.x + q.w + 8) / T), Math.floor((q.y - 20) / T) + 1) === '#'; s.edge = l || r ? s.edge + dt : 0;
    if (s.edge > 0.45) { this.out(st, p, l ? q.x - 26 : q.x + q.w + 4, TARPIT.gy, 34); return; }
    s.bub -= dt; if (s.bub <= 0) { s.bub = 0.5; FX.bubbles(TARPITu.cx(p), q.y, 1); }
    if (s.sink >= 1) this.gulp(st, p);
  },
  out(st, p, x, feet, up) { const s = st.s[p.id]; Sfx.play('tpShlorp'); FX.splash(TARPITu.cx(p), s.pool ? s.pool.y : p.y + p.h, 1.3, POOL_KINDS.tar.drop); Pools.wave(TARPITu.cx(p), 300); fxShake(0.1); this.fly(st, p, x, feet - p.h, up, 0.42, q => { FX.dust(TARPITu.cx(q), q.y + q.h, 0, 6); q.sx = 1.3; q.sy = 0.7; Sfx.play('land'); }); },

  // ---------- the vine you throw
  snagged(q) { return TARPIT.snags.some(c => q.x > (c - 1) * T && q.x < (c + 1) * T); },
  raftTo(st, p) { const r = TARPIT.raft, x = TARPITu.cx(p); return p.y + p.h < TARPIT.gy + 4 && p.grounded ? (x > 54.9 * T && x < 62 * T ? r.x1 : x < 37.1 * T && x > 27 * T ? r.x0 : null) : null; },
  // how far a vine flies: farther for a friend who went under again and again since the last time somebody pulled them out
  reach(st, o) { return TARPIT.reach + Math.min(2, st.sunk[o.id]) * 120; },
  canPull(st, p) {
    const o = other(p), so = st.s[o.id]; if (!p.alive || !p.grounded || st.s[p.id].m !== 'free') return null;
    if (o.alive && so.m === 'tar' && Math.abs(TARPITu.cx(o) - TARPITu.cx(p)) < this.reach(st, o)) return 'p';
    const t = this.raftTo(st, p); if (t !== null && Math.abs(st.raft.x - t) > 4 && !(o.alive && st.vines.some(v => v.by === o))) return 'raft';
    return null;
  },
  grabRope(st, p) {
    if (st.rope) return; const k = this.canPull(st, p); if (!k) { const o = other(p); if (o.alive && st.s[o.id].m === 'tar' && p.grounded) FX.word('Too far!', TARPITu.cx(p), p.y - 16, '#ffd98a', 16); return; }
    st.rope = { by: p, to: k === 'p' ? other(p) : 'raft', t: 0, off: 0, tick: 0 }; this.set(st, p, 'pull', { x: p.x }); Sfx.play('whoosh');
  },
  ropeStep(st, dt) {
    const r = st.rope; if (!r) return; const p = r.by, s = st.s[p.id], end = () => { st.rope = null; if (st.s[p.id].m === 'pull') this.set(st, p, 'free'); };
    if (!p.alive || s.m !== 'pull' || !p.grounded && s.t > 0.15) return end();
    r.t += dt; r.off = p.input.act ? 0 : r.off + dt; if (r.off > 0.45) return end(); if (r.t < 0.16) return;
    r.tick -= dt; if (r.tick <= 0) { r.tick = 0.24; Sfx.play('tpHaul'); FX.dust(TARPITu.cx(p), p.y + p.h, r.dir || 0, 2); }
    if (r.to === 'raft') { const t = this.raftTo(st, p); if (t === null) return end(); const d = t - st.raft.x; r.dir = Math.sign(d); st.raft.pull = Math.sign(d); p.face = d > 0 ? -1 : 1; if (Math.abs(d) < 3) end(); return; }
    const o = r.to, so = st.s[o.id]; if (!o.alive || so.m !== 'tar') return end();
    const d = TARPITu.cx(p) - (so.x + o.w / 2), dir = Math.sign(d); p.face = -dir; r.dir = dir; const help = (dir > 0 && o.input.right) || (dir < 0 && o.input.left); so.x += dir * (86 + (help ? 52 : 0)) * dt; Pools.wave(so.x, 14); if (Math.random() < dt * 14) FX.bubbles(so.x + 11, so.pool.y, 1);
    so.sink = Math.max(0, so.sink - dt * 0.12); const q = so.pool, atBank = dir > 0 ? so.x + o.w > q.x + q.w - 10 : so.x < q.x + 10;
    if (atBank || Math.abs(d) < 42) { st.pulls[p.id]++; st.sunk[o.id] = 0; const land = atBank ? (dir > 0 ? Math.max(q.x + q.w + 6, Math.min(p.x - 6, q.x + q.w + 34)) : Math.min(q.x - 30, Math.max(p.x + 6, q.x - 54))) : p.x - dir * 8; FX.word('Shlorp!', so.x + 11, q.y - 40, '#d8f59a', 22); this.out(st, o, land, p.y + p.h, 58); end(); }
  },

  raftStep(st, dt) { const m = st.raft; m.duo = m.on[0] && m.on[1] ? (m.duo || 0) + dt : 0; const both = m.duo && (m.x > TARPIT.raft.x0 + 16 || st.vines[1].torn || st.vines[2].torn || m.duo > 7); // (two who only stand there and wait get across too)
    // two far apart: the picture doesn't look ahead of the one who runs on, or its edge would push the other off the raft into the tar
    Cam.cfg.look = G.players[0].alive && G.players[1].alive && Math.abs(G.players[0].x - G.players[1].x) > 900 ? 0 : 90;
    // an empty raft comes back to whoever stands on the near bank or on a snag: without it there is no way over
    m.lone = !m.on[0] && !m.on[1] && G.players.some(p => p.alive && (this.raftTo(st, p) === TARPIT.raft.x0 || (p.grounded && this.snagged(p) && m.x > p.x))) ? (m.lone || 0) + dt : 0;
    // one alone on it whose friend has run on, or stands over there and doesn't think of reeling: it drifts over by itself after a while
    const i = !!m.on[0] !== !!m.on[1] ? (m.on[0] ? 0 : 1) : -1, q = i < 0 ? null : G.players[1 - i]; if (m.pull) m.solo = 0; else if (!q) m.solo = Math.max(0, (m.solo || 0) - dt * 3); /* (a hop over a snag doesn't stop it) */ else if (q.alive) m.solo = q.x > 55 * T ? Math.min(8, (m.solo || 0) + dt * (q.x > 63 * T ? 1 : 0.45)) : 0;
    m.v = approach(m.v || 0, (m.pull || (m.solo > 4 ? 1 : both ? 0.5 : m.lone > 1 && m.x > TARPIT.raft.x0 ? -0.6 : 0)) * 104, dt * 320); m.pull = 0; const x = clamp(m.x + m.v * dt, TARPIT.raft.x0, TARPIT.raft.x1), load = (m.on[0] ? 1 : 0) + (m.on[1] ? 1 : 0); m.load = (m.load || 0) + (load * 4 - (m.load || 0)) * Math.min(1, dt * 6); if (Math.abs(m.v) > 20 && Math.random() < dt * 20) Pools.wave(x + (m.v > 0 ? m.w : 0), 26); Movers.to(m, x, TARPIT.py - 9 + m.load + Math.sin(G.time * 1.7) * 1.4); },
  logsStep(st, dt) {
    for (const m of st.logs) {
      if (m.late) { m.wait = st.phase === 'mount' && G.players.some(p => p.alive && p.x < 93 * T) ? (m.wait || 0) + dt : 0; if (st.phase !== 'mount' || (m.wait < 4 && Math.max(...st.sunk) < 2)) continue; m.late = false; m.down = 0.02; Sfx.play('tpBubble'); FX.bubbles(m.hx, TARPIT.py, 6); Pools.wave(m.hx, 300); }
      m.t += dt; const n = (m.on[0] ? 1 : 0) + (m.on[1] ? 1 : 0);
      if (m.down > 0) { m.down -= dt; if (m.down <= 0) { m.sink = 0.98; m.off = false; } }
      else { m.sink = clamp(m.sink + (n ? (n > 1 ? 0.6 : 0.36) : -0.55) * dt, 0, 1); if (n && Math.random() < dt * 9 * m.sink) FX.bubbles(m.x + Math.random() * m.w, TARPIT.py, 1); if (m.sink >= 1 && n) { m.off = true; m.down = 1.1; Sfx.play('tpGulp'); FX.splash(m.x + 38, TARPIT.py, 1.2, POOL_KINDS.tar.drop); Pools.wave(m.x + 38, 320); } }
      if (m.k === 1) { // a bubble swells under it, and bursts
        const c = m.t % 3.6; m.swell = c > 2.3 ? (c - 2.3) / 1.3 : 0; if (c < m.c0) { Sfx.play('tpBubble'); m.vh = 330; m.sink = Math.min(m.sink, 0.2); FX.splash(m.x + 38, TARPIT.py, 1.8, POOL_KINDS.tar.drop); FX.ring(m.x + 38, TARPIT.py - 10, 60, '#ffcf8a', 5, 0.35); Pools.wave(m.x + 38, 420); for (const p of G.players) if (p.alive && m.on[p.id]) { p.vy = -850; p.grounded = false; p.onMover = null; p.offT = 0.1; m.on[p.id] = false; FX.word('Pop!', TARPITu.cx(p), p.y - 14, '#ffe9b0', 20); } } m.c0 = c;
      }
      if (m.vh || m.hop > 0) { m.hop = Math.max(0, m.hop + m.vh * dt); m.vh -= 1100 * dt; if (m.hop <= 0) { m.vh = 0; Pools.wave(m.x + 38, 160); } }
      Movers.to(m, m.hx - 38 + (m.k === 2 ? Math.sin(m.t * 0.9 + m.i) * 34 : 0), TARPIT.py - 9 + m.sink * 34 - m.hop + Math.sin(m.t * 2) * 1.3 - (m.swell || 0) * 9);
    }
  },

  // ---------- everybody heaves on the beat
  heaveStep(st, dt) {
    const h = st.heave; if (!h || h.k >= h.need) return; const at = i => G.players.findIndex((p, k) => p.alive && p.grounded && ['free', 'heave'].includes(st.s[k].m) && Math.abs(TARPITu.cx(p) - h.hand[i]) < 24 && Math.abs(p.y + p.h - h.y) < 8 && h.at.indexOf(k) !== 1 - i);
    if (st.phase !== 'calf' && st.phase !== 'cling') return;
    h.at = [-1, -1]; h.at[0] = at(0); h.at[1] = at(1); h.pull = Math.max(0, h.pull - dt * 2.2);
    const P = 1.3; if (h.at[0] < 0 && h.at[1] < 0) { h.t = 0; h.on = false; h.hit = [false, false]; return; } h.on = true;
    const was = h.t; h.t += dt; if (was < P && h.t >= P) Sfx.play('tpBeat');
    for (let i = 0; i < 2; i++) { const k = h.at[i]; if (k < 0) continue; const p = G.players[k]; if (st.acted[k] || (st.jumped[k] && false)) { if (h.t > P - 0.32) { if (!h.hit[i]) { h.hit[i] = true; Sfx.play('tpHeave'); FX.sparks(TARPITu.cx(p), p.y, 6, '#ffe08a', null, 0, 180); } } else if (h.t > 0.3) FX.word('Wait...', TARPITu.cx(p), p.y - 14, '#ffffff', 14); } }
    if ((h.hit[0] && h.hit[1]) || h.t >= P + 0.26) {
      if (h.hit[0] && h.hit[1]) { h.k++; h.pull = 1; this.shout(['Heave!', 'And again!', 'She moves!', 'Nearly!', 'Heave!'][h.k % 5], ...this.beside(st), '#ffcf5a', 26); Sfx.play('tpCry'); fxShake(0.16); Cam.punch(0.04); const q = Pools.list.find(q => st.calf.x > q.x && st.calf.x < q.x + q.w); if (q) { Pools.wave(st.calf.x, 360); FX.splash(st.calf.x, q.y, 1.4, POOL_KINDS.tar.drop); } if (h.k >= h.need) this.freed(st); }
      else if (h.hit[0] || h.hit[1]) { h.pull = 0.4; this.shout(h.at[0] < 0 || h.at[1] < 0 ? 'Too heavy for one!' : 'Together!', ...this.beside(st), '#ffffff', 17); }
      h.t = 0; h.hit = [false, false];
    }
  },
  freed(st) {
    const c = st.calf; hitStop(0.1); fxShake(0.35); Sfx.play('tpShlorp'); Sfx.play('roundWin'); FX.ring(c.x, c.y - 30, 120, '#ffe9b0', 9, 0.5); FX.splash(c.x, c.y - 20, 3, POOL_KINDS.tar.drop); this.shout('SHLORP!', c.x, c.y - 120, '#d8f59a', 34);
    if (st.phase === 'calf') { st.phase = 'hop'; c.t = 0; c.hx = c.x; c.hy = c.y; c.mood = 'joy'; st.back.off = true; }
    else { st.phase = 'home'; c.t = 0; c.hx = c.x; c.hy = c.y; c.mood = 'joy'; }
  },
  calfStep(st, dt) {
    const c = st.calf, h = st.heave, gy = TARPIT.gy; c.t += dt;
    if (st.phase === 'calf') { c.show += (h.k / h.need + h.pull * 0.06 - c.show) * Math.min(1, dt * 9); c.y = TARPIT.py + 30 - c.show * 34 + Math.sin(c.t * 2.2) * 1.4; c.head = Math.sin(c.t * 1.6) * 0.07 - h.pull * 0.22; Movers.to(st.back, c.x - 38, c.y - TARPIT.back + 2); if (Math.random() < dt * 1.5) FX.bubbles(c.x + (Math.random() - 0.5) * 70, TARPIT.py, 1); return; }
    if (st.phase === 'hop') { const u = Math.min(1, c.t / 0.75); c.x = c.hx + (TARPIT.calf.out - c.hx) * u; c.y = c.hy + (gy - c.hy) * u - Math.sin(u * Math.PI) * 120; c.a = Math.sin(u * 3.14) * -0.25; c.run = 0; if (u >= 1) { st.phase = 'wake'; c.t = 0; c.a = 0; FX.dust(c.x, gy, 0, 14); Sfx.play('stomp'); fxShake(0.2); FX.word('Little Horn is free!', c.x - 90, gy - 120, '#ffcf5a', 22); } return; }
    if (st.phase === 'wake') { // she shakes the tar off; then the mountain answers
      c.head = c.t < 0.9 ? Math.sin(c.t * 40) * 0.18 : -0.12; if (c.t < 0.9 && Math.random() < dt * 40) FX.splash(c.x + (Math.random() - 0.5) * 60, gy - 40, 0.12, POOL_KINDS.tar.drop); c.mood = c.t < 1.1 ? 'joy' : 'wow'; if (c.t > 1.1) { if (!c.boom) { c.boom = true; Sfx.play('tpRoar'); Sfx.play('tpRumble'); fxShake(0.7); Lumen.flash('#ffb070', 0.5); HUD.chapter('Ride!', 'The volcano is awake. Hop on!'); st.wave.on = true; st.wave.x = 82 * T; } DINO.erupt = Math.min(1, DINO.erupt + dt * 1.2); }
      if (c.t > 1.5) { st.phase = 'mount'; c.t = 0; st.back.off = false; } Movers.to(st.back, c.x - 36, c.y - TARPIT.back); return;
    }
    if (st.phase === 'mount') { c.run = null; c.head = Math.sin(c.t * 5) * 0.05; st.wave.x = Math.min(st.wave.x + 60 * dt, c.x - 330, Math.min(...G.players.map(p => p.x)) - 230); c.y = gy; Movers.to(st.back, c.x - 36, c.y - TARPIT.back + Math.abs(Math.sin(c.t * 6)) * -2); st.rum = (st.rum || 0) - dt; if (st.rum <= 0) { st.rum = 0.8; Sfx.play('tpRumble'); fxShake(0.12); }
      for (const p of G.players) if (p.alive && st.s[p.id].m === 'free' && st.back.on[p.id]) this.mount(st, p); if (G.players.every(p => st.s[p.id].m === 'ride')) this.start(st, 0); return; }
    if (st.phase === 'cling') { const y0 = TARPIT.y1 + 46; c.show += (h.k / h.need + h.pull * 0.08 - c.show) * Math.min(1, dt * 9); c.x = TARPIT.bank - 26 + c.show * 20; c.y = y0 - c.show * 36; c.a = -0.72 + c.show * 0.3; c.head = Math.sin(c.t * 8) * 0.08; c.run = c.t * 9; c.mood = 'sad'; const lim = TARPIT.bank - 190 + Math.sin(c.t) * 14; st.wave.x += clamp(lim - st.wave.x, -200 * dt, 150 * dt); return; }
    if (st.phase === 'home') { const u = Math.min(1, c.t / 0.7), tx = TARPIT.bank + 6.6 * T; c.run = null; c.x = c.hx + (tx - c.hx) * u; c.y = c.hy + (TARPIT.y1 - c.hy) * u - Math.sin(u * Math.PI) * 100; c.a = -0.45 * (1 - u); if (u >= 1 && !c.home) { c.home = true; FX.dust(c.x, TARPIT.y1, 0, 16); Sfx.play('stomp'); fxShake(0.25); HUD.chapter('Home safe!', 'Mama has been looking everywhere'); }
      st.mama = clamp((c.t - 0.8) / 1.3, 0, 1); if (c.t > 1.9 && !c.love) { c.love = true; Sfx.play('tpRoar'); fxShake(0.2); for (let i = 0; i < 3; i++) FX.glint(c.x + 40 + i * 24, TARPIT.y1 - 80 - i * 16, '#ffb7c8', 14); FX.word('Mama!', c.x + 24, TARPIT.y1 - 104, '#ffcf5a', 28); } st.wave.x = Math.min(st.wave.x + 60 * dt, TARPIT.bank - 130); if (c.t > 0.9 && !st.wave.low) Sfx.play('tpGulp'); st.wave.low = clamp((c.t - 0.9) / 2, 0, 1); DINO.erupt = Math.max(0.25, DINO.erupt - dt * 0.4);
      if (c.t > 3.5) levelClear(); return; }
    // running, leaping
    if (st.ride && st.phase !== 'swallow') { const r = st.ride; c.x = r.x; c.y = r.y; c.run = r.air ? 0.8 : r.x / 21; c.a += ((r.air ? clamp(r.vy / 900, -0.4, 0.4) : Slope.slope(TARPIT.f, r.x, 24)) - c.a) * Math.min(1, dt * 12); c.head = r.ch > 0 ? 0.42 : r.stun > 0 ? Math.sin(c.t * 40) * 0.2 : 0; c.mood = r.stun > 0 ? 'sad' : 'wow'; Movers.to(st.back, r.x - 36, r.y - TARPIT.back + 4000); }
  },

  // ---------- the ride
  mount(st, p) { this.set(st, p, 'ride', { rx: p.id ? 2 : -24, ry: 0, rv: 0, back: 0 }); Sfx.play('land'); FX.word(p.id ? 'Bo is on!' : 'Pip is on!', TARPITu.cx(p), p.y - 14, PCOL[p.id], 18); },
  start(st, u) {
    st.phase = 'ride'; const x = TARPIT.x0 + u; st.ride = { x: u ? x : TARPIT.calf.out, y: u ? TARPIT.f(x) : TARPIT.gy, v: u ? 200 : 60, vy: 0, air: false, ch: 0, cool: 0, stun: 0, t: 0, tick: 0 }; st.wave.on = true; st.wave.x = st.ride.x - 330; st.wave.t = 0; Cam.cfg.pad = [330, 120]; if (!u) { Sfx.play('tpCry'); }
  },
  canGetOff(st, p) { const o = other(p); return st.phase === 'mount' && st.s[p.id].m === 'ride' && st.s[p.id].t > 0.5 && st.s[o.id].m !== 'ride' && (!o.alive || TARPITu.cx(o) < 107.4 * T); },
  riding(st, p, s, dt, mv, jump) {
    const r = st.ride, c = st.calf;
    // still waiting for the friend: whoever got on too early can get off again and pull
    if (this.canGetOff(st, p) && st.acted[p.id]) { Sfx.play('jump'); this.fly(st, p, 108.4 * T, TARPIT.gy - p.h, 40, 0.5, q => FX.dust(TARPITu.cx(q), q.y + q.h, 0, 5)); return; }
    if (s.m === 'ride') { s.rx = clamp(s.rx + mv * 70 * dt, -34, 12); if (jump && s.ry <= 0) { s.rv = 500; s.ry = 0.1; Sfx.play('jump'); p.sx = 0.75; p.sy = 1.28; } if (s.ry > 0 || s.rv > 0) { if (!p.input.jump && s.rv > 170) s.rv = 170; s.ry += s.rv * dt; s.rv -= 1500 * dt; if (s.ry <= 0) { s.ry = 0; s.rv = 0; p.sx = 1.2; p.sy = 0.8; } } const a = c.a; s.x = c.x + Math.cos(a) * s.rx + Math.sin(a) * TARPIT.back - 0; s.y = c.y - Math.cos(a) * TARPIT.back + Math.sin(a) * (s.rx + 11) - s.ry - p.h + 2; s.imm = (s.imm || 0) - dt; }
    else { // sliding along behind on the end of a vine
      const o = other(p), so = st.s[o.id]; let k = mv > 0 ? 24 : 0; if (o.alive && so.m === 'ride' && o.input.act) { k += 104; s.tug = (s.tug || 0) - dt; if (s.tug <= 0) { s.tug = 0.22; Sfx.play('tpHaul'); } } s.back = Math.max(0, s.back - k * dt); const x = r.x - 44 - s.back; s.x += (x - s.x) * Math.min(1, dt * 14); const g = TARPIT.gaps.find(g => s.x > g[0] - 14 && s.x < g[0] + g[1] + 6), y = g ? TARPIT.f(g[0]) - 40 : TARPIT.f(s.x + 11) - p.h + 5; s.y += (y - s.y) * Math.min(1, dt * 16); if (!g && Math.random() < dt * 40) FX.splash(s.x + 4, s.y + p.h, 0.12, '#7a5238');
      if (s.back <= 0) { st.pulls[o.id]++; Sfx.play('tpShlorp'); FX.word('Back on!', TARPITu.cx(p), p.y - 16, '#d8f59a', 20); this.set(st, p, 'ride', { rx: p.id ? 2 : -24, ry: 12, rv: 150, imm: 0.7 }); } }
  },
  knock(st, p, word) { const s = st.s[p.id]; if (s.m !== 'ride' || s.imm > 0) return; Sfx.play('bonk'); FX.hit(TARPITu.cx(p), p.y + 8, { k: 0.7, dir: Math.PI }); FX.word(word, TARPITu.cx(p), p.y - 16, '#ffffff', 22); p.stun = 0; this.set(st, p, 'drag', { back: 116, x: p.x, y: p.y }); st.hits++; },
  rideStep(st, dt) {
    const r = st.ride, w = st.wave;
    if (st.phase === 'swallow') { st.sw -= dt; w.x += 160 * dt; if (st.sw <= 0) { let u = 0; for (const q of TARPIT.cks) if (r.x - TARPIT.x0 > q) u = q; this.start(st, u); G.players.forEach(p => { G.spawnPts[p.id] = { x: st.ride.x - 20 + p.id * 24, y: st.ride.y - TARPIT.back - PH }; if (p.alive) this.set(st, p, 'ride', { rx: p.id ? 2 : -24, ry: 0, rv: 0, imm: 1.2 }); else p.respawnT = 0.01; }); st.smashed.clear(); } return; }
    if (st.phase !== 'ride') return; r.t += dt; const f = TARPIT.f, was = r.x;
    // her feet
    r.stun -= dt; r.ch -= dt; r.cool -= dt; const want = r.stun > 0 ? 96 : TARPIT.speed + (r.ch > 0 ? 66 : 0); if (!r.air) r.v = approach(r.v, want, dt * (r.v > want ? 900 : 330)); r.x += r.v * dt;
    if (r.ch < -0.02 && r.cool <= 0 && !r.air) for (const p of G.players) if (st.acted[p.id] && st.s[p.id].m === 'ride') { r.ch = 0.85; r.cool = 1.05; Sfx.play('tpCharge'); FX.ring(r.x + 40, r.y - 40, 40, '#ffe08a', 4, 0.25); break; }
    const g = TARPIT.gaps.find(g => was < g[0] - 26 && r.x >= g[0] - 26);
    if (g) { r.air = true; r.vy = -470; r.v = Math.max(r.v, 300); Sfx.play('whoosh'); FX.word('Hold on!', r.x + 30, r.y - 120, '#ffcf5a', 24); }
    if (r.x >= TARPIT.lake - 16 && !r.leap) { r.leap = true; r.air = true; r.vy = -560; r.v = 330; r.land = true; Sfx.play('tpCry'); Sfx.play('whoosh'); if (!G.manual && !reduceMotion) G.slow = 0.42; FX.word('LEAP!', r.x, r.y - 130, '#ffcf5a', 36); }
    if (r.air) { r.vy += 1050 * dt; r.y += r.vy * dt; const over = TARPIT.gaps.some(g => r.x > g[0] - 30 && r.x < g[0] + g[1] - 14); if (r.vy > 0 && !over && !r.leap && r.y >= f(r.x)) { r.air = false; r.y = f(r.x); FX.dust(r.x, r.y, 0, 18); FX.splash(r.x, r.y, 1.4, '#7a5238'); Sfx.play('stomp'); fxShake(0.3); Cam.kick(0, 8); }
      if (r.leap && r.x > TARPIT.bank - 34) { this.crash(st); return; } } else r.y = f(r.x);
    r.tick -= dt; if (!r.air && r.tick <= 0) { r.tick = 0.055; FX.splash(r.x - 34, r.y, 0.14, '#7a5238'); if (r.ch > 0) FX.sparks(r.x + 44, r.y - 34, 2, '#ffe08a', Math.PI, 0.5, 260); if (r.t % 0.26 < 0.055) Sfx.play('tpRumble'); }
    // the old rock fall that shut the valley: she goes straight through it
    if (!st.open && r.x > TARPIT.fall[1] - 92) {
      st.open = true; const x = TARPIT.fall[1], y = TARPIT.gy; for (let q = 17; q < 24; q++) for (const k of [0, 1]) G.level.grid[q][TARPIT.fall[0] + k] = '.';
      hitStop(0.07); fxShake(0.5); FX.hit(x - 30, y - 60, { k: 1.8, col: '#ffcf5a', dir: 0 }); for (const h of [30, 90, 150]) { FX.shards(x, y - h, 20, ['#a08a86', '#7f6b68', '#d99a3c', '#6f5341'], 520); FX.dust(x, y - h, 0, 10); } FX.word('SMASH!', x + 10, y - 190, '#ffcf5a', 36); Sfx.play('stomp'); Sfx.play('tpCharge');
    }
    // what is in the way
    for (const o of TARPIT.way) {
      if (st.smashed.has(o)) continue; const d = o.x - r.x;
      if (o.k === 'r' && d < 62 && d > 20) { st.smashed.add(o); const y = f(o.x); if (r.ch > -0.04) { FX.hit(o.x, y - 30, { k: 1.2, col: '#ffcf5a', dir: 0 }); FX.shards(o.x, y - 30, 22, ['#a08a86', '#7f6b68', '#ffb636', '#d9c8bc'], 460); FX.word('SMASH!', o.x + 20, y - 90, '#ffcf5a', 30); Sfx.play('stomp'); } else { r.stun = 0.5; r.v = 60; st.hits++; FX.hit(o.x, y - 30, { k: 1.4, dir: Math.PI }); FX.shards(o.x, y - 30, 14, ['#a08a86', '#7f6b68'], 300); FX.word('Bonk!', o.x, y - 90, '#ffffff', 28); Sfx.play('bonk'); Sfx.play('tpCry'); for (const p of G.players) { const s = st.s[p.id]; if (s.m === 'ride') { s.rv = 260; s.ry = Math.max(s.ry, 0.1); } } } }
      if (o.k === 'b' || o.k === 'p') { const y = o.k === 'b' ? f(o.x) - 60 : f(o.x) - 58, oy = y; for (const p of G.players) { const s = st.s[p.id]; if (p.alive && s.m === 'ride' && s.x + p.w > o.x - 13 && s.x < o.x + 13 && s.y + p.h > oy - 6 && s.y < oy + 12) this.knock(st, p, o.k === 'b' ? 'Bonk!' : 'Squawk!'); } if (d < -90) st.smashed.add(o); }
    }
    // the wave: it hangs back a little when they are in trouble, never when they are fast
    const gap = r.x - w.x; w.t = (w.t || 0) + dt; w.x += TARPIT.speed * clamp(0.62 + gap / 262 * 0.38, 0.62, 1.25) * dt;
    for (const p of G.players) if (p.alive && st.s[p.id].m === 'drag' && st.s[p.id].x < w.x + 12) { FX.word('Glug!', TARPITu.cx(p), p.y - 20, '#e9d6ff', 24); this.set(st, p, 'free'); kill(p); }
    if (w.x > r.x - 58) { st.phase = 'swallow'; st.sw = 1.0; Sfx.play('tpGulp'); FX.splash(r.x, r.y - 20, 3, POOL_KINDS.tar.drop); FX.word('GLUG!', r.x, r.y - 110, '#e9d6ff', 34); fxShake(0.4); const live = G.players.filter(p => p.alive); live.forEach((p, i) => { this.set(st, p, 'free'); kill(p); if (i) G.falls--; }); return; }
    if (w.t % 0.5 < dt) { Sfx.play('tpRumble'); fxShake(0.06); }
    Cam.lead = { x: r.x + 380, y: f(r.x + 300) - 50 };
    // ash and embers over the whole valley
    const V = Cam.view(); if (Math.random() < dt * 34) { const k = Math.random() < 0.6; fxAdd({ kind: 'soft', x: V.x + V.w * (0.15 + Math.random() * 1.1), y: V.y + V.h * Math.random() * 0.85, vx: -60 - Math.random() * 90, vy: k ? -20 - Math.random() * 50 : 20 + Math.random() * 30, life: 1.4 + Math.random(), size: k ? 1.4 + Math.random() * 1.6 : 2 + Math.random() * 2, col: k ? 'rgba(255,176,86,0.95)' : 'rgba(70,52,60,0.7)', grav: 0 }); }
  },
  onRespawn(p) { const st = G.mst; if (st.phase === 'ride') { const r = st.ride; p.x = r.x - 20; p.y = r.y - 100; this.set(st, p, 'ride', { rx: p.id ? 2 : -24, ry: 60, rv: 0, imm: 1.4 }); } else if (st.phase === 'cling' || st.phase === 'home') { p.x = TARPIT.bank + (3 + p.id * 3) * T; p.y = TARPIT.y1 - p.h; } },
  onKill(p) { const st = G.mst; for (const v of st.vines) if (v.by === p) v.by = null; },
  crash(st) {
    const r = st.ride, c = st.calf; st.phase = 'cling'; G.slow = 1; Cam.lead = null; Cam.cfg.pad = [200, 120]; c.show = 0; c.t = 0; r.air = false; Sfx.play('stomp'); fxShake(0.5); hitStop(0.08); FX.hit(TARPIT.bank, TARPIT.y1, { k: 1.3 }); FX.dust(TARPIT.bank, TARPIT.y1, 1, 20); FX.word('Oof!', TARPIT.bank - 20, TARPIT.y1 - 90, '#ffffff', 26); st.wave.x = Math.min(st.wave.x, TARPIT.lake - 200);
    G.players.forEach((p, i) => { if (p.alive) { p.x = c.x - 12; this.fly(st, p, TARPIT.bank + (3.4 + i * 3.2) * T, TARPIT.y1 - p.h, 110, 0.7, q => FX.dust(TARPITu.cx(q), q.y + q.h, 0, 8)); } }); this.heaveNew(st, 4, [TARPIT.bank + 2.3 * T, TARPIT.bank + 4.6 * T], TARPIT.y1); HUD.chapter('One last pull!', 'Don’t let go of Little Horn'); st.back.off = true;
  },

  // ---------- after the players moved: states put them where they belong
  step(dt) {
    const st = G.mst, ps = G.players; Pickups.step();
    for (const p of ps) {
      const s = st.s[p.id]; if (!p.alive) continue;
      if (s.go) { s.go = false; p.vx = s.vx; p.carryVx = s.vx; p.vy = s.vy; p.knockT = 0.3; }
      if (s.m === 'free') { p.pose = null; p.hands = null; } else if (s.m === 'pull') { p.x = s.x; p.vx = 0; p.pose = 'pull'; }
      else { p.x = s.x; p.y = s.y; p.vx = 0; p.vy = 0; p.lastVy = 0; p.grounded = s.m === 'ride' && s.ry <= 0; p.jumping = false; p.onMover = null; p.pose = s.m === 'vine' ? 'hang' : s.m === 'tar' ? 'swim' : s.m === 'ride' ? (s.ry > 0 ? null : 'sit') : s.m === 'drag' ? 'hang' : null; if (s.m === 'ride' || s.m === 'drag') p.face = 1; }
      const h = st.heave; if (h && h.on && h.at.includes(p.id) && s.m === 'free' && Math.abs(p.vx) < 20) { p.pose = 'pull'; p.face = TARPITu.cx(p) < st.calf.x ? 1 : -1; }
      p.mood = s.m === 'tar' ? 'scared' : s.m === 'drag' ? 'scared' : s.m === 'ride' ? (st.wave.x > st.ride?.x - 190 ? 'scared' : 'wow') : s.m === 'pull' || p.pose === 'pull' ? 'fierce' : st.phase === 'home' ? 'happy' : null; if (st.phase === 'home' && s.m === 'free' && p.grounded) p.pose = 'cheer';
    }
    Pools.step({ onIn: (p, q) => { if (st.phase === 'home') return; this.splat(st, p, q); } });
    // new parts, the light of the day
    const far = Math.max(...ps.map(p => (p.alive ? p.x : 0))), at = [0, 32 * T, 58 * T, 93 * T], names = [['Swamp Edge', 'Jump, grab, swing'], ['The Raft', 'One swings over, then reels it in'], ['Sinking Logs', 'Keep moving'], ['Little Horn', 'Stand on both sides and heave together']];
    if (!st.hello) { st.hello = true; HUD.chapter(...names[0]); } for (let i = st.part + 1; i < at.length; i++) if (far > at[i]) { st.part = i; HUD.chapter(...names[i]); if (i === 3) Cam.show(94 * T, 11 * T, 22 * T, 16 * T, 1.7); }
    // the light: golden at the edge of the swamp, teal gloom under the leaves (raft and logs), a bright clearing for Little
    // Horn, then the red of the volcano
    const cx = (ps[0].x + ps[1].x) / 2 / T, red = DINO.erupt, in01 = (a, b) => clamp((cx - a) / (b - a), 0, 1), dim = red > 0.02 || st.phase !== 'calf' ? 0 : in01(38, 47) * (1 - in01(86, 95)), open = in01(88, 97) * (1 - red);
    DINO.shade += clamp(dim - DINO.shade, -dt * 0.7, dt * 0.7); const key = [red, DINO.shade, open].map(v => Math.round(v * 25)).join();
    if (key !== st.light) {
      st.light = key; const sh = DINO.shade, m = (a, b, c, d) => a + (b - a) * red + (c - a) * sh + (d - a) * open, col = (a, b, c, d) => Brush.mix(Brush.mix(Brush.mix(a, d, open), c, sh), b, red);
      Lumen.look({ day: m(1, 0.78, 0.76, 1.08), dayCol: col('#ffffff', '#ffb494', '#a9ece2', '#fff8e0'), hazeCol: col('#e8c98a', '#e8683c', '#5fc4b4', '#ffe9a8'), haze: m(0.08, 0.06, 0.1, 0.1), mistCol: col('#d9cf9a', '#a8484a', '#8fe0cc', '#fff0c0'), shadowTint: col('#2a2438', '#3a1030', '#0c2a38', '#3a3048'), sunCol: col('#ffdf9a', '#ff9a5c', '#c9ffe6', '#fff0b0'), rays: m(0.42, 0.1, 0.3, 0.7), vignette: m(0.34, 0.5, 0.48, 0.2) });
    }
  },

  // ---------- drawing
  pictures() {
    const st = G.mst, E = TARPIT, B = E.bank; DINO.scout(this, [], see => {
      for (const mood of ['', 'happy', 'joy', 'wow', 'sad']) DINO.trike(ctx, { mood }); for (const u of [0.5, 1]) see({ mama: u, phase: 'home' }, B, E.y1 - 100);
      const d = Object.assign({}, st.calf, { x: E.x0 + 900, y: E.f(E.x0 + 900) }), er = DINO.erupt; DINO.erupt = 1; for (const o of E.way) see({ phase: 'ride', calf: Object.assign({}, d, { x: o.x - 200, y: E.f(o.x - 200) }), ride: { x: o.x - 200, ch: 1, t: 0 }, wave: Object.assign({}, st.wave, { on: true, x: o.x - 420 }) }, o.x - 100, E.f(o.x) - 60); Backdrop.soon(); DINO.erupt = er;
    });
  },
  back() { Props.draw('back'); },
  draw() {
    const st = G.mst, { sp, put } = TARPITu, V = Cam.view(); if (V.x + V.w > 115 * T && V.x < TARPIT.lake + 40) for (const l of st.land) l.draw();
    // Mama comes over the hill: from behind it (painted here and not in back(), or the haze of the far country lies on her)
    if (st.mama > 0) { const u = 1 - Math.pow(1 - st.mama, 3), hx = Math.round(TARPIT.bank / T + 17) * T, hy = 22 * T; ctx.save(); ctx.beginPath(); ctx.moveTo(hx - 900, hy - 600); ctx.lineTo(hx + 900, hy - 600); ctx.lineTo(hx + 900, hy); ctx.lineTo(hx, hy); ctx.lineTo(hx, TARPIT.y1 + 30); ctx.lineTo(hx - 900, TARPIT.y1 + 30); ctx.closePath(); ctx.clip(); ctx.translate(TARPIT.bank + (24 - 8.2 * u) * T, TARPIT.y1 + 4 + Math.abs(Math.sin(u * 9)) * -5); ctx.scale(-1, 1); DINO.trikeBig(ctx, { fine: 3, col: '#8c5339', frill: '#74373b', head: 0.12 + Math.sin(G.clock * 2) * 0.03, run: u < 1 ? u * 9 : null, mood: u >= 1 ? 'joy' : '' }); ctx.restore(); }
    Props.draw('mid');
    for (const v of st.vines) if (!v.torn && Cam.see(v.x, v.y + 150, 420)) { TARPITu.vine(v.x, v.y + 2, v.hx, v.hy, 0, 4.4); put(sp('hand', 48, 48, 24, 18, c => DPEN.knot(c)), v.hx, v.hy, -v.th); } else if (v.torn && v.torn < 1.4) { const y = v.y + 40 + v.torn * v.torn * 520; TARPITu.vine(v.hx - 10, y, v.hx + 24, y + 170, 12, 4); } else if (v.torn && Cam.see(v.x, v.y, 200)) TARPITu.vine(v.x, v.y - 8, v.x + Math.sin(G.clock * 1.3) * 4, v.y + 46, 0, 4);
    for (const m of st.logs) if (Cam.see(m.x + 38, m.y, 80) && !(m.off && m.down < 0.9)) { if (m.swell > 0) this.bubble(m.x + 38, TARPIT.py + 4, 16 + m.swell * 40, m.swell); put(sp('log' + m.i % 3, 100, 54, 50, 24, c => DPEN.tarLog(c, 1 + m.i % 3)), m.x + 38, m.y, Math.sin(m.t * 1.8) * 0.02 + ((m.on[0] || m.on[1]) ? Math.sin(m.t * 6) * 0.02 : 0)); }
    if (Cam.see(st.raft.x + 48, TARPIT.py, 120)) put(sp('raft', 120, 62, 60, 28, c => DPEN.raft(c)), st.raft.x + 48, st.raft.y, Math.sin(G.clock * 1.7) * 0.012);
    if (!st.open && Cam.see(TARPIT.fall[1], TARPIT.gy - 100, 200)) put(sp('fall', 230, 260, 112, 236, c => DPEN.rockfall(c)), TARPIT.fall[1], TARPIT.gy + 4, 0);
    Pickups.draw();
    for (const o of TARPIT.way) if (Cam.see(o.x, TARPIT.f(o.x), 260) && !(st.smashed.has(o) && o.k === 'r')) { const y = TARPIT.f(o.x); if (o.k === 'r') put(sp('rock' + (o.x | 0) % 2, 150, 104, 75, 88, c => DPEN.amberRock(c, 1 + (o.x | 0) % 2)), o.x, y + 5, Slope.slope(TARPIT.f, o.x) * 0.9); }
    this.rope(st); this.calfDraw(st);
  },
  bubble(x, y, r, k) { // a dome of tar, stretched thin, the light on its shoulder
    const w = Math.sin(G.clock * 30) * k * 1.5, a = r * 1.15 + w, b = r - w; DPEN.bare(c => { const g = c.createRadialGradient(x + r * 0.3, y - r * 0.5, r * 0.1, x, y, r * 1.1); g.addColorStop(0, '#8f7358'); g.addColorStop(0.4, '#463830'); g.addColorStop(1, '#1a1412'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, a, b, 0, Math.PI, 0); c.fill(); const q = [], h = []; for (let i = 0; i <= 14; i++) q.push(x - Math.cos(i / 14 * 3.1416) * a, y - Math.sin(i / 14 * 3.1416) * b); for (let i = 0; i <= 5; i++) h.push(x + Math.cos(0.35 + i * 0.18) * a * 0.8, y - Math.sin(0.35 + i * 0.18) * b * 0.8); Quill.line(c, q, 1.8, '#0c0808', { wob: 0, a: 0.1, b: 0.1 }); Quill.line(c, h, 2.4, 'rgba(240,206,150,0.85)', { smooth: true, wob: 0 }); });
  },
  calfDraw(st) {
    const c = st.calf; if (!Cam.see(c.x, c.y, 200)) return; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); DINO.trike(ctx, { run: c.run, head: c.head, mood: c.mood }); ctx.restore();
    if (st.phase === 'ride' && st.ride.ch > 0) { const S = []; for (let i = 0; i < 6; i++) { const y = c.y - 10 - i * 13, x = c.x - 50 - (G.clock * 900 + i * 47) % 70; S.push([x, y, x - 26, y - 1, x - 52 - i % 3 * 12, y + 1]); } DPEN.gust(S, '#f7e4b8', 0.75, 2.4); }
  },
  rope(st) {
    const r = st.rope, h = st.heave;
    if (r && r.by.alive) { const p = r.by, x0 = TARPITu.cx(p) - (p.face > 0 ? -12 : 12), y0 = p.y + 12, tx = r.to === 'raft' ? st.raft.x + (p.x > st.raft.x ? 93 : 3) : TARPITu.cx(r.to), ty = r.to === 'raft' ? st.raft.y - 9 : r.to.y + 9, u = Math.min(1, r.t / 0.16); TARPITu.vine(x0, y0, x0 + (tx - x0) * u, y0 + (ty - y0) * u - Math.sin(u * 3.14) * 30, 14 - Math.min(14, r.t * 40) + Math.sin(G.clock * 30) * 1, 4); }
    if (h && (st.phase === 'calf' || st.phase === 'cling')) h.hand.forEach((x, i) => { const k = h.at[i], c = st.calf, side = x < c.x ? -1 : 1, hx = c.x + (st.phase === 'cling' ? 30 : side * 22), hy = c.y - (st.phase === 'cling' ? 58 : 34); if (k >= 0) { const p = G.players[k], lean = h.pull * 10; TARPITu.vine(TARPITu.cx(p) - side * 11 + side * lean * 0, p.y + 13, hx, hy, 16 - h.pull * 18 + Math.sin(G.clock * 3 + i) * 2, 4.4); } else TARPITu.vine(x, h.y - 15, hx, hy, 34, 4); });
    if (st.phase === 'ride') for (const p of G.players) if (st.s[p.id].m === 'drag') TARPITu.vine(TARPITu.cx(p) + 4, p.y + 2, st.calf.x - 30, st.calf.y - 36, 8, 4);
  },
  drawTop() {
    const st = G.mst; Pools.draw(); Props.draw('sunk'); Props.draw('bank');
    // swooping pterodactyls, the low branches' flags, the wave
    for (const o of TARPIT.way) if (o.k === 'p') { const near = st.ride ? o.x - st.ride.x : 999, y = TARPIT.f(o.x) - 58; if (st.phase === 'ride' && near < 700 && near > -500) { const u = near / 700; ctx.save(); ctx.translate(o.x + near * 0.22 * Math.sign(near) * Math.sign(near), y - Math.pow(Math.abs(u), 1.4) * 330 - (near < 0 ? near * -0.35 : 0)); ctx.scale(-1, 1); ctx.rotate(clamp(u * 0.7, -0.4, 0.6)); DINO.ptero(ctx, { flap: Math.sin(G.clock * 13), col: '#c9705a', wing: '#e8a06a', gaze: [0.4, 0.3] }); ctx.restore(); } }
    if (st.wave.on) this.waveDraw(st); Props.draw('front');
  },
  waveDraw(st) { // (DPEN.flood paints it)
    const w = st.wave, V = Cam.view(), t = G.clock, g = x => (x > TARPIT.lake ? TARPIT.y1 + 30 : TARPIT.f(x)); if (w.x < V.x - 110) return;
    // home: the lake swallows it. It goes down behind the surface of the tar
    const down = (w.low || 0) * 250, Y = TARPIT.y1 + 32; if (w.low >= 1) return; ctx.save(); if (down) { ctx.beginPath(); ctx.rect(V.x - 30, V.y - 30, V.w + 60, Y - V.y + 30); ctx.clip(); ctx.translate(0, down); }
    DPEN.flood({ X: w.x, foot: g(w.x) + 8, H: 176 + Math.sin(t * 2.6) * 10, L: V.x - 20, g, t, gaps: TARPIT.gaps.map(([x, w]) => [x, w, g(x) + 74]) }); ctx.restore();
    if (down) for (let x = Math.floor(V.x / 46) * 46, i = 0; x < Math.min(V.x + V.w, w.x + 50); x += 46, i++) { const u = (t * 1.1 + i * 0.37) % 1; QWater.foam(x + i % 3 * 9, Y - Math.sin(u * 3.14) * 9, (16 + i % 4 * 5) * Math.sin(u * 3.14) * Math.min(1, (1 - w.low) * 3), i, DPEN.MUD, Math.min(1, (1 - u) * 3), u * 2 + i); }
    if (st.phase !== 'cling' && st.phase !== 'home' && !reduceMotion && Math.random() < 0.5) FX.splash(w.x + 24, g(w.x), 0.3, '#61412f');
  },
  hud() {
    const st = G.mst, ps = G.players, h = st.heave; HUD.count(0, c => PICKUP_ART.amber(c, 0), Pickups.got, Pickups.total); if (G.mode !== 'play') return;
    for (const p of ps) {
      if (!p.alive) continue; const o = other(p), s = st.s[p.id], so = st.s[o.id];
      if (s.m === 'free' && this.canPull(st, p) === 'p') HUD.prompt(p.id, 'act', 'Hold: pull!'); else if (s.m === 'free' && this.canPull(st, p) === 'raft' && (st.raft.on[o.id] || this.raftTo(st, p) === TARPIT.raft.x0 && !st.raft.on[p.id])) HUD.prompt(p.id, 'act', 'Hold: reel in');
      if (s.m === 'vine') { if (s.v.th > 0.5 && s.v.om > -0.4) HUD.prompt(p.id, 'jump', 'Let go!'); else HUD.prompt(p.id, ['left', 'right'], 'Swing'); }
      if (s.m === 'tar' && !(st.rope && st.rope.to === p)) { const mv = TARPITu.cx(o) > TARPITu.cx(p) ? 'right' : 'left'; HUD.prompt(p.id, mv, 'Wade'); }
      if (s.m === 'ride' && so.m === 'drag') HUD.prompt(p.id, 'act', 'Hold: pull ' + (o.id ? 'Bo' : 'Pip') + ' in!');
      if (this.canGetOff(st, p) && s.t > 1.5) HUD.prompt(p.id, 'act', 'Hop down and help');
      if (st.phase === 'mount' && s.m === 'free') HUD.point(st.calf.x, st.calf.y - 74, { text: 'Hop on!' });
    }
    if (st.phase === 'ride') { const n = TARPIT.way.find(o => !st.smashed.has(o) && o.x > st.ride.x + 30 && o.x < st.ride.x + (o.k === 'r' ? 400 : 330)); if (n && st.ride.x < TARPIT.x0 + 3700) for (const p of ps) if (st.s[p.id].m === 'ride') { if (n.k === 'r') { if (st.ride.ch <= 0 && st.s[1 - p.id].m === 'ride') HUD.prompt(p.id, 'act', 'Charge!'); } else if (n.x < st.ride.x + 210) HUD.prompt(p.id, 'jump', 'Jump!'); } }
    if (h && (st.phase === 'calf' || st.phase === 'cling') && ps.some(p => p.alive && Math.abs(p.x - st.calf.x) < 340)) {
      const both = h.at[0] >= 0 && h.at[1] >= 0; h.hand.forEach((x, i) => { if (h.at[i] < 0) HUD.point(x, h.y - 40, { text: h.on ? 'One here!' : '' }); });
      if (h.on) { const X = Cam.sx(st.calf.x), Y = Cam.sy(st.calf.y - (st.phase === 'cling' ? 150 : 104)), P = 1.3, u = clamp(h.t / P, 0, 1), hot = h.t > P - 0.32; ctx.save(); ctx.globalAlpha = both ? 1 : 0.55; ctx.fillStyle = 'rgba(16,18,24,0.72)'; circle(X, Y, 27); ctx.fill(); ctx.strokeStyle = hot ? '#ffcf5a' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5; circle(X, Y, 15); ctx.stroke(); ctx.strokeStyle = hot ? '#ffffff' : '#d8f59a'; ctx.lineWidth = 3; circle(X, Y, 15 + (1 - u) * 34); ctx.stroke(); ctx.restore(); for (let i = 0; i < h.need; i++) { ctx.fillStyle = i < h.k ? '#ffcf5a' : 'rgba(16,18,24,0.6)'; circle(X - (h.need - 1) * 8 + i * 16, Y + 38, 5); ctx.fill(); ctx.strokeStyle = '#fff3d0'; ctx.lineWidth = 1.4; ctx.stroke(); }
        if (both && hot) h.at.forEach(k => HUD.prompt(k, 'act', 'Heave!')); }
    }
  },
};

/* ---------- the music: a jungle groove, and hard drums for the ride in front of the tar wave ---------- */
SONGS.tarjungle = {
  bpm: 116, vol: 0.42, root: 50, scale: 'dorian', form: ['A', 'B'],
  inst: { lead: 'marimba', bass: 'upright', comp: 'pizz' }, oct: { lead: 1 },
  bass: '0 . 0 2 . 0 3 .', comp: '. . x . . x . x',
  drums: { t: 'x..x..x...x..x..', T: '........x.......', z: 'x.xxx.xxx.xxx.xx', w: '....o.......o...' },
  sec: {
    A: { ch: [0, 0, 3, 4], lead: ['0 2 4 . 6 4 2 .', '4 2 0 . -1 0 2 .', '3 5 7 . 8 7 5 .', '4 . 6 4 1 - - .'] },
    B: { ch: [5, 3, 0, 0], lead: ['5 7 9 . 7 5 4 .', '3 5 7 . 5 3 1 .', '2 4 6 . 7 6 4 2', '0 - . 0 0 - - .'] },
  },
};
SONGS.tarride = {
  bpm: 164, vol: 0.297, root: 50, scale: 'minor', form: ['A', 'B'],
  inst: { lead: 'brass', bass: 'tuba', arp: 'marimba' }, oct: { arp: 1 },
  bass: '0 . 0 0 . 0 2 .', arp: '0 2 1 2 0 2 1 2',
  drums: { T: 'x..x..x.x..x..x.', t: '..x..x...x..xx.x', k: 'x...x...x...x...', z: 'x.x.x.x.x.x.x.x.' },
  sec: {
    A: { ch: [0, 0, 5, 6], lead: ['0 - 2 4 - 2 0 -', '4 - 4 5 4 - 2 -', '5 - 7 9 - 7 5 -', '6 - 8 6 4 - - .'] },
    B: { ch: [3, 3, 4, 4], lead: ['3 - 5 7 - 5 3 -', '7 - 9 10 9 - 7 -', '4 - 6 8 - 6 4 -', '8 - 6 - 4 6 8 -'] },
  },
};
MUSIC_BY_LEVEL['Tar Pit Pull'] = 'tarjungle';
MODES.tarpit.music = () => ({ song: G.mst && ['ride', 'swallow', 'cling'].includes(G.mst.phase) ? 'tarride' : 'tarjungle' });

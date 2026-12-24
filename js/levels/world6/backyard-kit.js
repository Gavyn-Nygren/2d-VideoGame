/* Pip & Bo - World 6 Backyard Bash: painters its levels share (Dec 2026). Loaded after js/backdrop.js.
     YARD.critter(c, kind, o)     a chunky animal with its feet at 0, 0, about 34 high, looking right. kind: bunny duck bear
                                  cat pig sheep frog fox. o: { scarf: '#..', mood: 'happy' joy strain scared dizzy,
                                  arms: [[x, y], [x, y]] (where its paws are), lean, mud: 0..1 }
     YARD.fan(kind, side, mood)   the same as a cached picture (blitSprite it): a spectator with a team scarf
     YARD.bleacher(c, x, w, rows, col, col2)   a wooden stand with its feet at y = 0, one step every 24 px
     YARD.bunting(c, x0, y0, x1, y1, sag, cols)   a string of little flags
   Scenes: 'tugfair' 'tugorchard' 'tugstorm' 'tugsnow' 'tugfalls' (6-2). */
'use strict';

const YARD = {
  KIND: {
    bunny: { hi: '#ffffff', mid: '#efe6df', lo: '#c9b8b4', edge: '#7a6470', belly: '#ffffff' }, duck: { hi: '#fff2a0', mid: '#ffd53f', lo: '#e8a21e', edge: '#96601a', belly: '#fff3b8' },
    bear: { hi: '#d6a06a', mid: '#b0733f', lo: '#7e4b2a', edge: '#4c2b1c', belly: '#e8c598' }, cat: { hi: '#c9d0e2', mid: '#95a0bd', lo: '#666f94', edge: '#383d5e', belly: '#e4e8f4' },
    pig: { hi: '#ffd6dc', mid: '#f9a5b6', lo: '#d8738e', edge: '#8c3d58', belly: '#ffe3e6' }, sheep: { hi: '#ffffff', mid: '#f3eee6', lo: '#cfc4c4', edge: '#6f6270', belly: '#ffffff' },
    frog: { hi: '#b6ee8a', mid: '#69c25b', lo: '#3b8d49', edge: '#1f5633', belly: '#e2f7bb' }, fox: { hi: '#ffc288', mid: '#f08a3c', lo: '#c25a22', edge: '#74300f', belly: '#fff0dc' },
  },
  critter(c, kind, o = {}) {
    if (Quill.on() && typeof YC !== 'undefined') { YC.critter(c, kind, o); return; }
    const K = this.KIND[kind], m = o.mood || 'happy', w = 15, h = 31, E = (x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.3); c.fill(); }, ln = (col, lw, ...q) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; if (o.lean) c.rotate(o.lean);
    const limb = (x0, y0, x1, y1) => { ln(K.edge, 7, [x0, y0], [x1, y1]); ln(K.lo, 4.4, [x0, y0], [x1, y1]); E(x1, y1, 4, 4, K.edge); E(x1, y1, 2.9, 2.9, K.mid); };
    // tail
    if (kind === 'fox') { c.fillStyle = K.edge; c.beginPath(); c.moveTo(-10, -8); c.quadraticCurveTo(-36, -4, -30, -26); c.quadraticCurveTo(-18, -22, -10, -14); c.fill(); c.fillStyle = K.mid; c.beginPath(); c.moveTo(-10, -9.6); c.quadraticCurveTo(-33, -6, -28.6, -22.4); c.quadraticCurveTo(-18, -20, -10, -13); c.fill(); E(-28.4, -20, 3, 4.6, '#fff0dc', 0.2); }
    if (kind === 'cat') { ln(K.edge, 6, [-12, -6], [-20, -9], [-22, -18]); ln(K.mid, 3.4, [-12, -6], [-20, -9], [-22, -18]); } if (kind === 'bunny' || kind === 'sheep' || kind === 'bear') { E(-15, -8, 5.6, 5.4, K.edge); E(-15, -8, 4.2, 4, kind === 'bear' ? K.mid : '#fff'); } if (kind === 'pig') { c.strokeStyle = K.edge; c.lineWidth = 2; c.beginPath(); c.arc(-17, -11, 3, 0, 5.4); c.stroke(); } if (kind === 'duck') { c.fillStyle = K.edge; c.beginPath(); c.moveTo(-10, -4); c.lineTo(-24, -15); c.lineTo(-11, -17); c.fill(); c.fillStyle = K.mid; c.beginPath(); c.moveTo(-10, -6); c.lineTo(-21, -13.6); c.lineTo(-11, -15); c.fill(); }
    if (o.arms) limb(o.arms[0][1] < -22 ? -12 : -7, -14, o.arms[0][0], o.arms[0][1]);
    // ears behind the head
    const ear = (x, y, rx, ry, rot, inn) => { E(x, y, rx + 1.5, ry + 1.5, K.edge, rot); E(x, y, rx, ry, K.mid, rot); if (inn) E(x + 0.4, y + 0.8, rx * 0.52, ry * 0.66, inn, rot); };
    const droop = m === 'scared' || m === 'dizzy' ? 0.5 : 0;
    if (kind === 'bunny') { ear(-5, -h - 11, 3.7, 12, -0.14 - droop, '#ffb7c6'); ear(5, -h - 11, 3.7, 12, 0.2 + droop, '#ffb7c6'); } if (kind === 'bear') { ear(-10, -h + 1, 5, 5, 0, '#e0a878'); ear(10, -h + 1, 5, 5, 0, '#e0a878'); }
    if (kind === 'cat' || kind === 'fox') for (const s of [-1, 1]) { c.fillStyle = K.edge; c.beginPath(); c.moveTo(s * 14.4, -h + 9); c.lineTo(s * 12.6, -h - 11); c.lineTo(s * 0.6, -h + 1); c.fill(); c.fillStyle = K.mid; c.beginPath(); c.moveTo(s * 13, -h + 8); c.lineTo(s * 11.6, -h - 7.6); c.lineTo(s * 2.4, -h + 2); c.fill(); c.fillStyle = kind === 'fox' ? '#5a2410' : '#ffb7c6'; c.beginPath(); c.moveTo(s * 11.4, -h + 5); c.lineTo(s * 10.8, -h - 3.6); c.lineTo(s * 5.4, -h + 2); c.fill(); }
    if (kind === 'pig') for (const s of [-1, 1]) { c.fillStyle = K.edge; c.beginPath(); c.moveTo(s * 13, -h + 6); c.lineTo(s * 14, -h - 7.6); c.lineTo(s * 2, -h - 0.6); c.fill(); c.fillStyle = K.mid; c.beginPath(); c.moveTo(s * 11.6, -h + 5); c.lineTo(s * 12.2, -h - 4.8); c.lineTo(s * 3.6, -h + 0.6); c.fill(); }
    // body
    const body = d => { c.beginPath(); c.moveTo(0, -h - d); c.bezierCurveTo(w * 0.86 + d, -h - d, w + d, -h * 0.72, w + d, -h * 0.42); c.bezierCurveTo(w + 1 + d, -4, w * 0.8 + d, d, 0, d); c.bezierCurveTo(-w * 0.8 - d, d, -w - 1 - d, -4, -w - d, -h * 0.42); c.bezierCurveTo(-w - d, -h * 0.72, -w * 0.86 - d, -h - d, 0, -h - d); c.closePath(); };
    if (kind === 'sheep') for (const [x, y, r] of [[-13, -25, 7], [-15, -14, 7], [-11, -5, 7], [13, -25, 7], [15, -14, 7], [11, -5, 7], [-6, -33, 7.4], [6, -33, 7.4]]) { E(x, y, r + 1.4, r + 1.4, K.edge); } c.fillStyle = K.edge; body(1.5); c.fill();
    const g = c.createRadialGradient(5, -h * 0.84, 2, 0, -h * 0.5, h * 0.8); g.addColorStop(0, K.hi); g.addColorStop(0.45, K.mid); g.addColorStop(1, K.lo); c.fillStyle = g; body(0); c.fill();
    if (kind === 'sheep') { for (const [x, y, r] of [[-13, -25, 7], [-15, -14, 7], [-11, -5, 7], [13, -25, 7], [15, -14, 7], [11, -5, 7], [-6, -33, 7.4], [6, -33, 7.4]]) { E(x, y, r, r, K.mid); E(x + 1.4, y - 2, r * 0.55, r * 0.5, '#fff'); } E(2.4, -20.4, 11.4, 9.6, K.edge); E(2.4, -20.4, 10, 8.3, '#e6b79a'); }
    c.save(); body(0); c.clip(); if (kind !== 'sheep') E(3, -5, 9.6, 8.6, K.belly); if (kind === 'cat') for (const y of [-27, -23]) for (const s of [-1, 1]) ln(K.lo, 1.6, [s * 15, y], [s * 9.6, y + 0.8]); if (kind === 'fox') { E(12, -17, 9, 6, '#fff0dc'); E(-8, -16, 9, 6, '#fff0dc'); } if (o.mud) { c.fillStyle = 'rgba(92,56,28,0.92)'; c.beginPath(); c.moveTo(-20, 4); const y = -h * 0.95 * o.mud; for (let i = 0; i <= 8; i++) c.quadraticCurveTo(-20 + i * 5 - 2.5, y + (i % 2 ? 5 : -3), -20 + i * 5, y + (i % 2 ? 2 : 0)); c.lineTo(20, 4); c.fill(); } c.restore();
    // feet
    const fc = kind === 'duck' ? '#f08a2c' : K.lo; for (const x of [-7, 6]) { E(x + 1.6, -0.6, 6.2, 3.3, K.edge); E(x + 1.8, -1, 4.8, 2.2, fc); }
    // scarf
    if (o.scarf) { c.fillStyle = Brush.dark(o.scarf, 0.4); rrOn(c, -14.6, -13.6, 29.2, 6.8, 3.2); c.fill(); c.fillStyle = o.scarf; rrOn(c, -13.8, -13, 27.6, 5, 2.5); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; rrOn(c, -12, -12.4, 23, 1.2, 0.6); c.fill(); c.fillStyle = Brush.dark(o.scarf, 0.4); c.beginPath(); c.moveTo(-9, -9); c.lineTo(-14, 1); c.lineTo(-5, 0); c.lineTo(-3, -9); c.fill(); c.fillStyle = o.scarf; c.beginPath(); c.moveTo(-8, -9.4); c.lineTo(-12.2, -0.6); c.lineTo(-6, -1); c.lineTo(-4, -9.4); c.fill(); }
    // face
    const ey = -21, ink = '#2a1f33'; if (kind === 'frog') for (const x of [-5, 8]) { E(x, -h - 0.4, 6.6, 6.4, K.edge); E(x, -h - 0.4, 5.2, 5, K.mid); }
    const fy = kind === 'frog' ? -h - 0.8 : ey; for (const x of [-3.4, 8.4]) {
      if (m === 'joy') { c.strokeStyle = ink; c.lineWidth = 2; c.beginPath(); c.arc(x, fy + 1.4, 2.9, 3.5, 5.95); c.stroke(); } else if (m === 'dizzy') { c.strokeStyle = ink; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - 2.4, fy - 2.4); c.lineTo(x + 2.4, fy + 2.4); c.moveTo(x + 2.4, fy - 2.4); c.lineTo(x - 2.4, fy + 2.4); c.stroke(); } else if (m === 'strain') { const s = x < 0 ? 1 : -1; ln(ink, 2, [x - s * 2.6, fy - 2.4], [x + s * 2.2, fy], [x - s * 2.6, fy + 2.2]); } else { const r = m === 'scared' ? 3.6 : 2.7; if (m === 'scared' || kind === 'frog') { E(x, fy, r + 1.4, r + 1.7, ink); E(x, fy, r + 0.5, r + 0.8, '#fff'); E(x + 0.6, fy, 1.7, 2, ink); } else { E(x, fy, r, r + 0.7, ink); E(x + 0.9, fy - 1.2, 1, 1.1, '#fff'); } }
    }
    if (kind === 'duck') { const op = m === 'joy' || m === 'scared' ? 3.4 : 1; E(3.4, -15.6 + op * 0.5, 7.8, 3.2 + op, '#a14f10'); E(3.4, -16.6, 6.6, 2.4, '#ff9a3a'); E(3.4, -14.4 + op, 5.4, 1.9, '#f08a2c'); }
    else if (kind === 'pig') { E(3.2, -15.6, 6.4, 4.9, K.edge); E(3.2, -15.8, 5.2, 3.8, '#ffc0cc'); E(1.2, -15.6, 1, 1.6, K.edge); E(5.2, -15.6, 1, 1.6, K.edge); }
    else if (kind === 'frog') { c.strokeStyle = K.edge; c.lineWidth = 2; c.beginPath(); if (m === 'joy') { c.arc(2, -23, 8, 0.25, 2.9); c.closePath(); c.fillStyle = '#8c2f45'; c.fill(); } else c.arc(2, -25, 8, 0.4, 2.7); c.stroke(); }
    else { E(2.8, -16.4, 5.4, 4, kind === 'sheep' ? '#f3d0b8' : K.belly); E(3, -18, 2.1, 1.5, kind === 'bunny' ? '#e8738c' : ink); }
    if (kind !== 'duck' && kind !== 'frog' && kind !== 'pig') { if (m === 'joy' || m === 'scared') { E(3, -13.6, m === 'joy' ? 3.4 : 2.4, 2.9, '#6d2338'); E(3, -12.2, 2, 1.2, '#ff8fa0'); } else ln(ink, 1.3, [0.4, -14.6], [2.9, -13.8], [5.4, -14.8]); }
    if (kind === 'cat') for (const s of [-1, 1]) for (const d of [0, 2]) ln('rgba(255,255,255,0.8)', 0.8, [3 + s * 6, -16 + d], [3 + s * 13, -17 + d * 1.7]); E(-7.6, -16.2, 2.2, 1.4, 'rgba(255,120,130,0.4)'); E(12, -16.2, 2, 1.4, 'rgba(255,120,130,0.4)');
    if (o.arms) limb(o.arms[1][1] < -22 ? 13 : 9, -13, o.arms[1][0], o.arms[1][1]);
    c.restore();
  },
  fan(kind, side, mood = 'happy') { if (Quill.on() && typeof YC !== 'undefined') return YC.fan(kind, side, mood); return artSprite('yfan' + kind + side + mood, 60, 78, 30, 70, c => { if (side) c.scale(-1, 1); this.critter(c, kind, { scarf: side === null ? null : side ? '#4f86e8' : '#ff7a3c', mood, arms: mood === 'joy' ? [[-19, -33], [21, -33]] : [[-13, -8], [13, -7]] }); }, 1.6); },
  // the same string of flags by hand: cloth cut on a slant, each one hanging a little its own way
  flags(c0, x0, y0, x1, y1, sag, cols) { YP.on(c0, c => { const n = Math.max(3, Math.round(Math.abs(x1 - x0) / 17)), P = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * 3.14) * sag], R = Brush.rng(Math.round(Math.abs(x1 - x0) + sag)), q = []; for (let i = 0; i < n; i++) { const a = P((i + 0.12) / n), b = P((i + 0.88) / n), mx = (a[0] + b[0]) / 2 + R(-1.6, 1.6), my = (a[1] + b[1]) / 2 + R(12, 15.5), col = Quill.tone(cols[i % cols.length]); YP.form(c, [a, b, [(b[0] + mx) / 2 + 1, (b[1] + my) / 2, mx, my], [(a[0] + mx) / 2 + 0.6, (a[1] + my) / 2, a[0], a[1]]], col, { w: 1.1, seed: i + 2, size: [2, 8], ang: 1.4 }); } for (let i = 0; i <= n; i++) q.push(...P(i / n)); Quill.line(c, q, 2.2, YP.ink, { smooth: true, wob: 0, a: 0, b: 0 }); Quill.line(c, q, 1, '#a58a5c', { smooth: true, wob: 0, a: 0, b: 0 }); }); },
  bleacher(c, x, w, rows, col = '#b9793f', col2 = '#8a5630') {
    for (let r = rows - 1; r >= 0; r--) { const y = -16 - r * 24, dx = r * 5; c.fillStyle = 'rgba(40,18,24,0.42)'; c.fillRect(x + dx, y + 7, w - dx * 2, 18); for (let i = 0; i <= w / 70; i++) Brush.beam(c, x + dx + 8 + i * ((w - dx * 2 - 16) / Math.floor(w / 70)), 0, x + dx + 8 + i * ((w - dx * 2 - 16) / Math.floor(w / 70)), y + 4, 6, col2, i + r); Brush.boards(c, x + dx, y, w - dx * 2, 8, r & 1 ? Brush.lite(col, 0.08) : col, r + 3, { row: 8 }); c.fillStyle = 'rgba(255,236,196,0.5)'; c.fillRect(x + dx, y, w - dx * 2, 1.4); c.fillStyle = 'rgba(40,18,24,0.35)'; c.fillRect(x + dx, y + 6.6, w - dx * 2, 1.8); }
  },
  bunting(c, x0, y0, x1, y1, sag = 24, cols = ['#e2574c', '#ffd34a', '#4f9be8', '#6cc56a', '#fff3dc']) { if (Quill.on() && typeof YP !== 'undefined') return this.flags(c, x0, y0, x1, y1, sag, cols); const n = Math.max(3, Math.round(Math.abs(x1 - x0) / 17)), P = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * 3.14) * sag]; c.strokeStyle = '#5a4236'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...P(i / n)); c.stroke(); for (let i = 0; i < n; i++) { const a = P((i + 0.12) / n), b = P((i + 0.88) / n), col = cols[i % cols.length]; c.fillStyle = Brush.dark(col, 0.25); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 14); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo((a[0] + b[0]) / 2 - 1, (a[1] + b[1]) / 2); c.lineTo(...b); c.lineTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 13); c.fill(); } },
};

/* ---------- the places ---------- */
// woods along a hill line
function yardWoods(c, w, p, R, f, n, s, leafs, kinds, dy = 8) { for (let i = 0; i < n; i++) { const x = (i + R(0.05, 0.95)) / n * w; p(x, s[1] * 0.7, X => Brush.tree(c, X, f(x) + dy, R(s[0], s[1]), { leaf: R.pick(leafs), trunk: '#6d4c3f' }, i + n, R.pick(kinds))); } }

Backdrop.scene('tugfair', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#3f93e0'], [0.36, '#83c8f2'], [0.64, '#cdeef4'], [0.84, '#fff1cc'], [1, '#ffe0a6']], { sun: [170, 120, 34, '#fff0a8'], seed: 9 }); },
  clouds: { n: 7, y: [60, 220], w: [110, 320], pal: { lite: '#ffffff', mid: '#e9f0fb', dark: '#b3c8e6' }, speed: 6, par: 0.04, seed: 8 },
  layers: [
    { par: 0.08, w: 1.5, blur: 0.8, paint(c, w, h, R, p) { const f = Brush.ridge(12, w, 372, 34, 4); Brush.range(c, w, h, { base: 380, amp: 120, n: 9, col: '#93b9dc', lite: '#bfdaf0', dark: '#7aa0cc', haze: '#c9e4ee', seed: 12 }); yardWoods(c, w, p, R, f, 80, [24, 44], ['#7fb8a4', '#6fae9a'], ['pine', 'oak']); Brush.hill(c, w, h, f, { top: '#92cba4', bot: '#8ac99a', rim: '#d5f2cc', seed: 3 }); } },
    { par: 0.2, w: 1.8, paint(c, w, h, R, p) {
      const f = Brush.ridge(22, w, 410, 20, 3); yardWoods(c, w, p, R, f, 34, [40, 78], ['#66b856', '#7fc45a', '#53a55c'], ['oak', 'poplar', 'birch']);
      Brush.hill(c, w, h, f, { top: '#9bd76c', bot: '#66b65c', rim: '#ecfbae', tex: 'field', seed: 6 });
      for (const [u, a, b, s] of [[0.1, '#e2574c', '#fff3dc', 82], [0.17, '#4f86d8', '#fff3dc', 62], [0.43, '#f0a83c', '#fff3dc', 74], [0.72, '#6cb45a', '#fff3dc', 66], [0.79, '#e2574c', '#fff3dc', 92], [0.87, '#a86ac0', '#fff3dc', 60]]) p(u * w, 80, X => Brush.tent(c, X, f(u * w) + 10, s, { a, b }));
      p(0.3 * w, 120, X => { const y = f(0.3 * w) + 8; Brush.beam(c, X - 46, y, X, y - 100, 8, '#c8503f'); Brush.beam(c, X + 46, y, X, y - 100, 8, '#c8503f'); });
      for (let i = 0; i < 8; i++) { const x = i / 8 * w; YARD.bunting(c, x, f(x) - 34, x + w / 8, f(x + w / 8) - 34, 16); for (const X of [x]) Brush.beam(c, X, f(x) + 8, X, f(x) - 38, 3, '#7b5638'); }
    } },
    { par: 0.42, w: 2, paint(c, w, h, R, p) {
      const f = Brush.ridge(32, w, 468, 16, 3); yardWoods(c, w, p, R, f, 12, [130, 200], ['#4fa348', '#62b04a', '#3f9650'], ['oak', 'birch', 'blossom', 'poplar']); for (let i = 0; i < 16; i++) { const x = R(0, w); p(x, 40, X => Brush.bush(c, X, f(x) + 8, R(36, 60), { leaf: '#4a9d47', berry: i % 3 ? null : '#ff8fb0' }, i)); }
      Brush.hill(c, w, h, f, { top: '#74c04c', bot: '#459648', rim: '#dbf890', tex: 'grass', seed: 8 }); Brush.fence(c, 0, w, x => f(x) + 6, 22, '#fff3dc', 5);
    } },
  ],
  liveSky(t) { for (const [i, x, y, s, a, b] of [[0, 640, 120, 1, '#e2574c', '#ffd34a'], [1, 830, 200, 0.6, '#4f86d8', '#fff3dc'], [2, 380, 210, 0.45, '#6cb45a', '#fff3dc']]) { ctx.save(); ctx.translate(((x + t * (3 + i) - (G.camX || 0) * 0.06) % 1160 + 1160) % 1160 - 100, y + Math.sin(t * 0.4 + i * 2) * 8); ctx.scale(s, s); yardBalloon(a, b); ctx.restore(); } },
  live(t, k, at) { if (k !== 1) return; const w = W * 1.8, f = Brush.ridge(22, w, 410, 20, 3), q = at(0.3 * w, f(0.3 * w) - 92); if (!q.on) return; ctx.translate(q.x, q.y); ctx.scale(q.s, q.s); yardWheel(t * 0.18); },
});
function yardBalloon(a, b) {
  const sp = artSprite('yballoon' + a, 84, 120, 42, 62, c => { for (let i = 0; i < 6; i++) { c.fillStyle = i & 1 ? b : a; c.beginPath(); const u = (i - 3) / 3, v = (i - 2) / 3; c.moveTo(0, -60); c.bezierCurveTo(u * 52, -58, u * 48, -8, u * 11, 14); c.lineTo(v * 11, 14); c.bezierCurveTo(v * 48, -8, v * 52, -58, 0, -60); c.fill(); } const g = c.createLinearGradient(-38, 0, 38, 0); g.addColorStop(0, 'rgba(40,30,80,0.35)'); g.addColorStop(0.6, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.35)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -60); c.bezierCurveTo(52, -58, 48, -8, 11, 14); c.lineTo(-11, 14); c.bezierCurveTo(-48, -8, -52, -58, 0, -60); c.fill(); c.strokeStyle = '#6b4a36'; c.lineWidth = 1; for (const x of [-9, 9]) { c.beginPath(); c.moveTo(x, 14); c.lineTo(x * 0.8, 32); c.stroke(); } c.fillStyle = '#8a5630'; rrOn(c, -9, 31, 18, 13, 3); c.fill(); c.fillStyle = '#c98b4e'; rrOn(c, -8, 32, 16, 4, 2); c.fill(); }, 1.3); blitSprite(sp, 0, 0);
}
function yardWheel(a) {
  if (Quill.on() && typeof YP !== 'undefined') { YP.live(() => { // iron and timber, with little roofed cabins that hang straight
    YP.put(YP.sp('ywheel', [-88, -88, 88, 88], c => { const ring = (r, w, col) => { c.lineWidth = w + 2; c.strokeStyle = YP.ink; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * 0.5236); QB.beam(c, 4, 0, 79, 0, 3, i & 1 ? '#9c4438' : '#d8c193', i + 2); c.restore(); } const L = []; for (let i = 0; i < 12; i++) { const p = i * 0.5236, q = p + 0.5236; L.push([Math.cos(p) * 42, Math.sin(p) * 42, Math.cos(q) * 42, Math.sin(q) * 42], [Math.cos(p) * 70, Math.sin(p) * 70, Math.cos((p + q) / 2) * 80, Math.sin((p + q) / 2) * 80, Math.cos(q) * 70, Math.sin(q) * 70]); } Quill.lines(c, L, 1.4, YP.ink, { wob: 0.2 }); ring(70, 3, '#9c4438'); ring(81, 4.4, '#9c4438'); c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,226,180,0.55)'; c.beginPath(); c.arc(0, 0, 82, -1.9, 0.6); c.stroke(); YP.form(c, YP.oval(0, 0, 10), '#c79a48', { w: 1.6, size: [2, 8] }); for (let i = 0; i < 6; i++) YP.e(c, Math.cos(i * 1.047) * 6.4, Math.sin(i * 1.047) * 6.4, 1.2, 1.2, YP.ink); }), 0, 0, a);
    for (let i = 0; i < 12; i++) { const q = a + i * 0.5236, col = ['#41649f', '#c79a3c', '#6d8a4a', '#a8402f'][i % 4]; YP.put(YP.sp('ycabin' + i % 4, [-13, -5, 13, 25], c => { Quill.line(c, [0, -2, 0, 5], 1.8, YP.ink, { wob: 0 }); YP.form(c, [[-8, 12], [8, 12], [7, 21], [0, 23.4, -7, 21]], col, { w: 1.3, size: [2, 8] }); Quill.lines(c, [[-7, 11, -6.4, 5], [7, 11, 6.4, 5]], 1.5, YP.ink, { wob: 0 }); YP.form(c, [[-10, 6.4], [-5, 0.4, 0, 0], [5, 0.4, 10, 6.4], [0, 4.6, -10, 6.4]], qMix(col, '#e9dabb', 0.35), { w: 1.3, size: [2, 7] }); for (const x of [-3, 3]) { YP.e(c, x, 9.4, 2, 2.2, '#5b4038'); } Quill.lines(c, [[-7, 14.6, 0, 16, 7, 14.6]], 1, 'rgba(255,240,210,0.6)', { smooth: true }); }), Math.cos(q) * 81, Math.sin(q) * 81, Math.sin(a * 6 + i) * 0.08); }
  }); return; }
  ctx.save(); ctx.rotate(a); blitSprite(artSprite('ywheel', 172, 172, 86, 86, c => { c.strokeStyle = '#a83a3a'; c.lineWidth = 4; for (const r of [80, 70]) { circleOn(c, 0, 0, r); c.stroke(); } c.strokeStyle = '#fff3dc'; c.lineWidth = 1.6; circleOn(c, 0, 0, 80); c.stroke(); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * 0.5236); c.strokeStyle = i & 1 ? '#c8503f' : '#e8c06a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(80, 0); c.stroke(); c.restore(); } c.fillStyle = '#c8503f'; circleOn(c, 0, 0, 10); c.fill(); c.fillStyle = '#ffd34a'; circleOn(c, 0, 0, 6); c.fill(); }, 1.2), 0, 0); ctx.restore();
  for (let i = 0; i < 12; i++) { const q = a + i * 0.5236, x = Math.cos(q) * 80, y = Math.sin(q) * 80, col = ['#4f86d8', '#ffd34a', '#6cb45a', '#e2574c'][i % 4]; ctx.fillStyle = Brush.dark(col, 0.35); rr(x - 8, y + 1, 16, 13, 4); ctx.fill(); ctx.fillStyle = col; rr(x - 7, y + 2, 14, 9, 3); ctx.fill(); ctx.fillStyle = 'rgba(255,250,220,0.85)'; ctx.fillRect(x - 5, y + 3, 10, 4); }
}

Backdrop.scene('tugorchard', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#5a7fc4'], [0.3, '#a9b8dc'], [0.55, '#f6d3b0'], [0.8, '#ffcf82'], [1, '#ffb85c']], { sun: [700, 250, 46, '#fff0b4'], seed: 19 }); },
  clouds: { n: 6, y: [50, 200], w: [140, 360], pal: { lite: '#fff3dc', mid: '#f7cfa8', dark: '#c79aa0' }, speed: 4, par: 0.04, seed: 18 },
  layers: [
    { par: 0.07, w: 1.5, blur: 0.8, paint(c, w, h, R, p) { Brush.range(c, w, h, { base: 384, amp: 110, n: 8, col: '#c79a9e', lite: '#f2c4a4', dark: '#a87f94', haze: '#f3c79c', seed: 21 }); const f = Brush.ridge(42, w, 386, 22, 4); yardWoods(c, w, p, R, f, 90, [26, 48], ['#d99256', '#c97f52', '#e0ab5a'], ['oak', 'poplar']); Brush.hill(c, w, h, f, { top: '#dcae62', bot: '#d29a56', rim: '#ffe3a0', seed: 13 }); } },
    { par: 0.2, w: 1.8, paint(c, w, h, R, p) {
      const f = Brush.ridge(52, w, 418, 18, 3); Brush.hill(c, w, h, f, { top: '#d8b04e', bot: '#b58a3e', rim: '#ffefa6', tex: 'field', seed: 16 });
      for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) { const x = (i + r * 0.33) / 17 * w; if (r < 2 && Math.abs(x - w * 0.36) < 90) continue; p(x, 40, X => Brush.tree(c, X, f(x) + 6 + r * 20, 38 + r * 9, { leaf: ['#cf5a34', '#e08a35', '#d9a93c'][(i + r) % 3], fruit: '#ffe9b0' }, i + r * 20, 'oak')); }
      p(w * 0.36, 90, X => { const y = f(w * 0.36) + 8; Brush.boards(c, X - 46, y - 52, 92, 52, '#a8392f', 4, { up: true, row: 9 }); c.fillStyle = '#6f4a3c'; c.beginPath(); c.moveTo(X - 56, y - 50); c.lineTo(X - 34, y - 86); c.lineTo(X + 34, y - 86); c.lineTo(X + 56, y - 50); c.fill(); c.fillStyle = '#8a6450'; c.beginPath(); c.moveTo(X - 6, y - 52); c.lineTo(X + 8, y - 84); c.lineTo(X + 33, y - 84); c.lineTo(X + 53, y - 52); c.fill(); c.strokeStyle = '#ffe9cf'; c.lineWidth = 3; c.strokeRect(X - 17, y - 36, 34, 36); c.beginPath(); c.moveTo(X - 17, y - 36); c.lineTo(X + 17, y); c.moveTo(X + 17, y - 36); c.lineTo(X - 17, y); c.stroke(); });
    } },
    { par: 0.44, w: 2, paint(c, w, h, R, p) { const f = Brush.ridge(62, w, 470, 14, 3); yardWoods(c, w, p, R, f, 13, [140, 215], ['#d2532f', '#e2822f', '#e5ad38', '#b9442c'], ['oak', 'oak', 'birch', 'poplar']); for (let i = 0; i < 16; i++) { const x = R(0, w); p(x, 40, X => Brush.bush(c, X, f(x) + 8, R(34, 56), { leaf: R.pick(['#c77a35', '#a8562f']), berry: '#e23f3a' }, i)); } Brush.hill(c, w, h, f, { top: '#c69a42', bot: '#8f6632', rim: '#ffe99a', tex: 'grass', seed: 18 }); } },
  ],
  live(t, k, at) { if (k === 0) BackLife.birds(t, 9, 150, 16, 'rgba(90,50,60,0.55)'); if (k === 1) { const w = W * 1.8, f = Brush.ridge(52, w, 418, 18, 3), q = at(w * 0.36 + 26, f(w * 0.36) - 78); if (q.on) BackLife.smoke(t, q.x, q.y, 0.8 * q.s, '255,240,220'); } },
});

Backdrop.scene('tugstorm', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#1d2540'], [0.35, '#37456a'], [0.62, '#5f7088'], [0.82, '#8f9a92'], [1, '#b6ab86']], { seed: 29 }); },
  clouds: { n: 13, y: [30, 210], w: [240, 560], pal: { lite: '#76829c', mid: '#4a5674', dark: '#262f4c' }, speed: 26, par: 0.05, seed: 28 },
  layers: [
    { par: 0.08, w: 1.5, blur: 1, paint(c, w, h, R, p) { const f = Brush.ridge(72, w, 384, 30, 4); yardWoods(c, w, p, R, f, 80, [26, 50], ['#4a6272', '#425a6a'], ['pine', 'oak']); Brush.hill(c, w, h, f, { top: '#566e74', bot: '#5d766f', rim: '#8ea39a', seed: 23 }); } },
    { par: 0.2, w: 1.8, paint(c, w, h, R, p) { const f = Brush.ridge(82, w, 414, 20, 3); yardWoods(c, w, p, R, f, 26, [44, 84], ['#41644e', '#385a4a', '#4c6e4c'], ['oak', 'poplar', 'dead']); Brush.hill(c, w, h, f, { top: '#67824c', bot: '#46603f', rim: '#a9bd78', tex: 'field', seed: 26 }); p(w * 0.3, 90, X => Brush.windmill(c, X, f(w * 0.3) + 6, 140, { wall: '#c9c0b4', roof: '#6b4250' }, null)); for (const u of [0.42, 0.74]) p(u * w, 70, X => Brush.house(c, X, f(u * w) + 6, 58, { roof: '#6b4250', wall: '#b9ac9c', glass: '#ffd873' }, 3)); } },
    { par: 0.44, w: 2, paint(c, w, h, R, p) { const f = Brush.ridge(92, w, 470, 14, 3); yardWoods(c, w, p, R, f, 11, [130, 210], ['#345845', '#3f6646', '#2c4d42'], ['oak', 'poplar', 'dead', 'pine']); for (let i = 0; i < 60; i++) { const x = R(0, w); p(x, 20, X => Brush.reeds(c, X, f(x) + 6, R(40, 66), { leaf: '#9c9150' }, i)); } Brush.hill(c, w, h, f, { top: '#5b7140', bot: '#33482f', rim: '#9cb068', tex: 'grass', seed: 28 }); Brush.fence(c, 0, w, x => f(x) + 6, 24, '#8a7460', 5); } },
  ],
  liveSky(t) { // lightning every few seconds: the sky flickers and a bolt stands for a moment
    const n = Math.floor(t / 5.3), u = t - n * 5.3, h = hash(n, 41); if (u > 0.34) return; const k = u < 0.06 || (u > 0.11 && u < 0.18) ? 1 : 1 - u / 0.34; ctx.fillStyle = `rgba(205,220,255,${0.34 * k})`; ctx.fillRect(0, 0, W, H); let x = 90 + h % 780, y = 60; ctx.strokeStyle = `rgba(255,252,225,${k})`; ctx.lineJoin = 'round'; for (const lw of [7, 2.6]) { ctx.globalAlpha = lw > 5 ? 0.35 : 1; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x, y); let X = x; for (let i = 0; i < 9; i++) { X += (hash(n, i + 3) % 70) - 35; ctx.lineTo(X, y + 34 * (i + 1)); } ctx.stroke(); } ctx.globalAlpha = 1;
  },
  live(t, k, at) { if (k !== 1) return; const w = W * 1.8, f = Brush.ridge(82, w, 414, 20, 3), q = at(w * 0.3, f(w * 0.3) + 6 - 140 * 0.62); if (q.on) Brush.sails(ctx, q.x, q.y, 66 * q.s, '#d8cfc0', t * 3.4); },
});

Backdrop.scene('tugsnow', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#4a5fa8'], [0.3, '#8f9ad6'], [0.56, '#e2b4d6'], [0.78, '#ffd3bf'], [1, '#ffeacb']], { sun: [250, 300, 36, '#fff3cf'], stars: 30, seed: 39 }); },
  clouds: { n: 6, y: [70, 210], w: [140, 340], pal: { lite: '#fff4f0', mid: '#e9cde2', dark: '#a7a3d4' }, speed: 4, par: 0.04, seed: 38 },
  layers: [
    { par: 0.06, w: 1.5, blur: 0.8, paint(c, w, h) { Brush.range(c, w, h, { base: 392, amp: 236, n: 7, col: '#8d97cf', lite: '#f3c6d8', dark: '#6b77b6', haze: '#d9c4e2', snow: '#fff8f6', snowTo: 0.6, seed: 31 }); } },
    { par: 0.18, w: 1.7, paint(c, w, h, R, p) {
      const f = Brush.ridge(102, w, 402, 24, 4); for (let i = 0; i < 90; i++) { const x = (i + R(0, 1)) / 90 * w, s = R(38, 78); p(x, 40, X => yardPine(c, X, f(x) + 8, s, '#5a7ea2', i)); } Brush.hill(c, w, h, f, { top: '#f1ecfa', bot: '#c3cdea', rim: '#ffffff', tex: 'snow', seed: 33 });
      for (const u of [0.22, 0.3, 0.68]) p(u * w, 70, X => { const y = f(u * w) + 8; Brush.house(c, X, y, 54, { wall: '#9a6a48', roof: '#8a4a4e', glass: '#ffe08a' }, 3); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(X - 38, y - 27); c.lineTo(X - 20, y - 50); c.quadraticCurveTo(X, y - 56, X + 20, y - 50); c.lineTo(X + 38, y - 27); c.quadraticCurveTo(X + 20, y - 36, X, y - 33); c.quadraticCurveTo(X - 18, y - 36, X - 38, y - 27); c.fill(); });
    } },
    { par: 0.42, w: 2, paint(c, w, h, R, p) { const f = Brush.ridge(112, w, 468, 14, 3); for (let i = 0; i < 17; i++) { const x = (i + R(0.1, 0.9)) / 17 * w, s = R(130, 235); p(x, 90, X => yardPine(c, X, f(x) + 10, s, '#2f6a72', i + 50)); } Brush.hill(c, w, h, f, { top: '#fbf6ff', bot: '#b7c6ea', rim: '#ffffff', tex: 'snow', seed: 34 }); } },
  ],
  live(t, k, at) { if (k !== 1) return; const w = W * 1.7, f = Brush.ridge(102, w, 402, 24, 4); for (const u of [0.22, 0.68]) { const q = at(u * w + 14, f(u * w) - 42); if (q.on) BackLife.smoke(t, q.x, q.y, 0.8 * q.s, '255,250,255'); } },
});
// a pine heavy with snow
function yardPine(c, x, y, s, col, seed) {
  Brush.tree(c, x, y, s, { leaf: col, trunk: '#5b4448' }, seed, 'pine'); const R = Brush.rng(seed + 5);
  if (Quill.on() && typeof YP !== 'undefined' && s > 60) { YP.on(c, q => { // every bough carries its own load, with a ragged hem and a blue shade
    for (let i = 0; i < 6; i++) { const v = i / 6, yy = y - s * (0.95 - v * 0.74), hw = s * (0.035 + v * 0.19), dx = R(-0.12, 0.12) * hw, n = 3 + i, P = Quill.path(g => { g.moveTo(x - hw + dx, yy + s * 0.05); g.quadraticCurveTo(x - hw * 0.5 + dx, yy - s * 0.01, x - hw * 0.12 + dx, yy - s * 0.055); g.quadraticCurveTo(x + dx, yy - s * 0.075, x + hw * 0.16 + dx, yy - s * 0.052); g.quadraticCurveTo(x + hw * 0.55 + dx, yy - s * 0.01, x + hw + dx, yy + s * 0.052); for (let k = 1; k <= n * 2; k++) { const u = 1 - k / n, X = x + dx + hw * u; g.quadraticCurveTo(X + hw / n * 0.5, yy + s * (k & 1 ? 0.05 : 0.002) + R(-1, 1), X, yy + s * (k & 1 ? 0.02 : 0.036) * (1 - Math.abs(u) * 0.3) + (k === n * 2 ? s * 0.02 : 0)); } g.closePath(); }); YP.form(q, P, '#f1efe8', { w: clamp(s * 0.006, 0.9, 1.8), ink: '#33476a', seed: seed + i, size: [hw * 0.3, hw], a: 0.22, cross: false }); q.save(); P.on(q); q.clip(); q.fillStyle = 'rgba(92,120,172,0.3)'; q.beginPath(); q.ellipse(x - hw * 0.6 + dx, yy + s * 0.05, hw * 0.8, s * 0.035, 0.3, 0, 6.3); q.fill(); q.restore(); }
  }); return; }
  for (let i = 0; i < 5; i++) { const v = i / 5, yy = y - s * (0.94 - v * 0.7), hw = s * (0.045 + v * 0.2); c.fillStyle = 'rgba(255,255,255,0.94)'; c.beginPath(); c.moveTo(x - hw, yy + s * 0.05); c.quadraticCurveTo(x - hw * 0.4, yy - s * 0.05, x + R(-2, 2), yy - s * 0.07); c.quadraticCurveTo(x + hw * 0.5, yy - s * 0.045, x + hw, yy + s * 0.05); c.quadraticCurveTo(x + hw * 0.5, yy + s * 0.012, x + hw * 0.2, yy + s * 0.045); c.quadraticCurveTo(x - hw * 0.3, yy + s * 0.01, x - hw, yy + s * 0.05); c.fill(); }
}

Backdrop.scene('tugfalls', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#4a3f94'], [0.28, '#a35fa6'], [0.5, '#f0818a'], [0.72, '#ffb26a'], [1, '#ffe39a']], { sun: [480, 268, 50, '#fff0b0'], stars: 24, seed: 49 }); },
  clouds: { n: 7, y: [60, 230], w: [140, 380], pal: { lite: '#ffdcae', mid: '#f2938e', dark: '#8a5aa0' }, speed: 4, par: 0.04, seed: 48 },
  layers: [
    { par: 0.06, w: 1.5, blur: 0.8, paint(c, w, h, R, p) { Brush.range(c, w, h, { base: 400, amp: 190, n: 7, col: '#a4648e', lite: '#f7a47e', dark: '#7c4f86', haze: '#f0967e', seed: 41 }); } },
    { par: 0.17, w: 1.7, paint(c, w, h, R, p) {
      // flat-topped red cliffs with falls of their own
      for (let i = 0; i < 9; i++) { const x = (i + 0.5) / 9 * w, bw = R(80, 150), top = 300 + R(-70, 50); p(x, 160, X => { const S = Brush.rng(i + 7); c.fillStyle = '#7d4562'; c.beginPath(); c.moveTo(X - bw * 0.62, h); c.lineTo(X - bw * 0.5, top + 14); c.lineTo(X - bw * 0.44, top); c.lineTo(X + bw * 0.44, top + S(-6, 6)); c.lineTo(X + bw * 0.52, top + 18); c.lineTo(X + bw * 0.64, h); c.fill(); c.save(); c.clip(); for (let r = 0; r < 12; r++) { const y = top + r * 22; c.fillStyle = r & 1 ? 'rgba(240,140,110,0.32)' : 'rgba(70,34,70,0.28)'; c.beginPath(); c.moveTo(X - bw, y); for (let q = -1; q <= 1.01; q += 0.2) c.lineTo(X + q * bw, y + S(-3, 3)); c.lineTo(X + bw, y + 12); c.lineTo(X - bw, y + 12); c.fill(); } const g = c.createLinearGradient(X - bw * 0.6, 0, X + bw * 0.6, 0); g.addColorStop(0, 'rgba(50,20,60,0.5)'); g.addColorStop(0.5, 'rgba(255,170,110,0.16)'); g.addColorStop(1, 'rgba(50,20,60,0.34)'); c.fillStyle = g; c.fillRect(X - bw, top, bw * 2, h); c.restore(); for (let q = 0; q < 6; q++) Brush.tree(c, X + S(-0.42, 0.42) * bw, top + 5, S(18, 36), { leaf: S.pick(['#5a7a52', '#7d8a4a']) }, q + i * 9, S.pick(['oak', 'pine'])); }); }
      const f = Brush.ridge(122, w, 470, 18, 4); yardWoods(c, w, p, R, f, 60, [30, 60], ['#4f6a58', '#5f7a52', '#47605c'], ['oak', 'pine', 'palm']); Brush.hill(c, w, h, f, { top: '#5a7a56', bot: '#3f5c58', rim: '#d8a878', seed: 43 });
    } },
  ],
  live(t, k, at) { if (k === 0) BackLife.birds(t, 10, 170, 15, 'rgba(70,30,80,0.7)', 1.1); if (k === 1) { const w = W * 1.7; for (const u of [0.055, 0.5, 0.83]) { const q = at(u * w, 330); if (!q.on) continue; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.s, q.s); ctx.fillStyle = 'rgba(255,232,214,0.75)'; ctx.fillRect(-9, 0, 18, 150); ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 9; i++) ctx.fillRect(-8 + (i * 5) % 15, ((t * 130 + i * 41) % 150), 1.8, 18); ctx.fillStyle = 'rgba(255,240,225,0.4)'; for (let i = 0; i < 4; i++) { circle(-12 + i * 8, 146 + Math.sin(t * 2 + i) * 3, 12); ctx.fill(); } ctx.restore(); } } },
});

/* Pip & Bo - 2-1 Brick by Brick (rebuilt Dec 2026): a day on a toy-brick building site. Bo drives the crane along its rail
   and drops falling-block pieces; Pip crosses the site on whatever they turn into, and knocks away what is in the way.
   1 Wet Concrete        pits to bridge
   2 The Big Wall        steps up a wall, while little nibbler robots chew at them
   3 The Wrecking Ball   it smashes across the road; bricks in its way take a hit or two and make it dizzy: hop over then
   4 The Bucket          Pip rides in the crane's bucket over a deep shaft, hops out to push a button, hops back in
   5 Chomper             a digger with a big mouth comes after Pip: bridge the pits fast, or drop a brick on its head
   6 Topping Out         fly the golden roof (and Pip) to the top of the new town hall
   Bricks are '%' cells with their looks in st.cell. The backdrop is 'blocktown' (js/backdrops/world2.js). */
'use strict';

const BY = {
  g: 19, rail: 2.4 * T, cabY: 3.4 * T, gy: 19 * T,
  pits: [[26, 35], [46, 60], [200, 208], [215, 224], [231, 242], [250, 262]], // the concrete
  wall: { x0: 80, x1: 95, row: 10 }, ball: [{ x: 112 * T, ph: 0 }, { x: 131 * T, ph: 2.2 }], ballL: 15.4 * T, ballR: 44, ballA: 0.95, ballW: 1.95,
  shaft: [151, 190], towers: [[160, 161, 13], [173, 174, 15]], shutter: [173, 7, 15], plinth: [167, 169, 17],
  hall: [281, 290, 11], roofW: 8 * T,
  // the falling pieces: cells in an n x n box, and their colour
  kinds: { I: [[[0, 1], [1, 1], [2, 1], [3, 1]], 4, '#4fc3e8'], O: [[[0, 0], [1, 0], [0, 1], [1, 1]], 2, '#ffd046'], T: [[[0, 1], [1, 1], [2, 1], [1, 0]], 3, '#b07cf5'], S: [[[1, 0], [2, 0], [0, 1], [1, 1]], 3, '#62cf78'], Z: [[[0, 0], [1, 0], [1, 1], [2, 1]], 3, '#ff6a78'], L: [[[0, 1], [1, 1], [2, 1], [2, 0]], 3, '#ff9d45'], J: [[[0, 0], [0, 1], [1, 1], [2, 1]], 3, '#6f97ff'] },
};
POOL_KINDS.concrete = { top: '#d7d9de', mid: '#a9adb8', deep: '#6c7182', foam: '#f3f4f6', drop: '#b9bdc8', a: 1 };
PICKUP_ART.bolt = c => { const hex = (r, dy) => { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * 1.0472) * r, Math.sin(i * 1.0472) * r + dy); c.closePath(); }; c.fillStyle = '#a8660f'; hex(9.6, 0.9); c.fill(); c.fillStyle = '#ffc53d'; hex(8.8, 0); c.fill(); c.fillStyle = '#ffe490'; hex(6.6, -0.6); c.fill(); c.fillStyle = '#a8660f'; circleOn(c, 0, 0, 3.8); c.fill(); c.fillStyle = '#5d3510'; circleOn(c, 0.4, 0.5, 2.9); c.fill(); c.fillStyle = 'rgba(255,255,255,0.8)'; circleOn(c, -3.6, -4.2, 1.5); c.fill(); };

const BY_LAND = Land.make(312, 27, m => {
  const g = BY.g; m.ground(0, 150, g); m.ground(191, 311, g); for (const [a, b] of BY.pits) { m.clear(a, g, b - a + 1, 2); }
  m.put(3, g - 1, '1'); m.put(5, g - 1, '2'); m.fill(BY.wall.x0, BY.wall.row, BY.wall.x1 - BY.wall.x0 + 1, g - BY.wall.row, '#');
  for (const [a, b, y] of BY.towers) m.fill(a, y, b - a + 1, 27 - y, '#'); m.fill(BY.plinth[0], BY.plinth[2], 3, 27 - BY.plinth[2], '#'); m.fill(BY.shutter[0], BY.shutter[1], 2, BY.shutter[2] - BY.shutter[1], '%');
  m.fill(BY.hall[0], BY.hall[2], BY.hall[1] - BY.hall[0] + 1, g - BY.hall[2], '%');
});

(() => {
  const LV = LEVELS.find(l => l.name === 'Brick by Brick');
  for (const k of ['map', 'signs', 'medals', 'switches', 'build']) delete LV[k];
  Object.assign(LV, BY_LAND, {
    mode: 'brickyard', drawn: true, big: true, respawn: 'safe', recordName: 'Brick by Brick 2', ownArt: '%', outfit: 'builders', passPartners: true,
    cam: { zoom: 1.2, min: 0.7, look: 70, pad: [190, 62], y: 0.5, leash: false },
    theme: { scene: 'blocktown', terrain: { base: 'desert', col: '#c98f58', col2: '#a56d42', top: 'grass', grass: '#9acb58', grass2: '#5d9a48' }, look: { day: 1, dayCol: '#fff6e2', sunCol: '#fff0b4', rays: 0.3, mist: 0.05, bloom: 0.3 } },
    music: 'blocks',
    tip: 'Bo drives the crane and drops bricks. Pip crosses the building site on them!',
    jobs: {
      runner: { title: 'Builder', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> hammer', howTo: ['Cross on the bricks your partner drops', 'The hammer knocks bricks away'] },
      crane: { title: 'Crane driver', legend: '<kbd>A</kbd><kbd>D</kbd> drive <kbd>W</kbd> turn it <kbd>S</kbd> drop it', howTo: ['Drop bricks where your partner needs them', 'Not on their head!'] },
    },
    job: ['runner', 'crane'],
    signs: [
      { x: 11.6 * T, y: BY.gy, text: 'Crane this way', post: true, size: 15 }, { x: 22 * T, y: BY.gy, text: 'Fresh concrete\nDo not swim', post: true }, { x: 64 * T, y: BY.gy, text: 'Watch out for\nnibblers', post: true },
      { x: 100 * T, y: BY.gy, text: 'Wrecking ball!\nWhen it bounces, hop over', post: true }, { x: 146.5 * T, y: BY.gy, text: 'Bucket stop', post: true, size: 16 }, { x: 195 * T, y: BY.gy, text: 'Do not feed\nthe digger', post: true }, { x: 269.4 * T, y: BY.gy, text: 'New town hall\nNeeds a roof', post: true },
    ],
  });
})();
if (typeof defineOutfit === 'function') defineOutfit('builders', {
  pip: [['hardhat', { col: '#ffd23e' }], ['vest', { col: '#d8f04a' }], ['belt', { col: '#7a4a2c' }]],
  bo: [['hardhat', { col: '#ffffff' }], ['overalls', { col: '#ff8a2e', pocket: true }]],
});

Object.assign(Sfx.extra, {
  byThud() { this.tone(110, 0.16, 'triangle', 0.13, 60); this.noise(0.09, { f: 700, to: 200, vol: 0.07 }); this.tone(330, 0.04, 'square', 0.02, 220); },
  byDrop() { this.noise(0.1, { f: 2400, to: 900, vol: 0.035 }); this.tone(520, 0.05, 'square', 0.025, 380); },
  byTurn() { this.tone(660, 0.045, 'square', 0.028, 880); },
  byNew() { this.tone(300, 0.05, 'triangle', 0.035, 420); },
  byMotor() { this.tone(82, 0.16, 'sawtooth', 0.012, 90); },
  byHammer() { this.tone(900, 0.035, 'square', 0.04, 500); this.noise(0.04, { f: 3000, to: 1200, vol: 0.05 }); },
  byBreak() { this.noise(0.18, { f: 1800, to: 500, vol: 0.09 }); this.tone(260, 0.08, 'square', 0.04, 120); },
  byBall() { this.tone(70, 0.4, 'sawtooth', 0.12, 38); this.noise(0.28, { f: 900, to: 120, vol: 0.14 }); },
  byWhoosh() { this.noise(0.4, { f: 260, to: 900, vol: 0.035 }); },
  byClang() { this.tone(420, 0.35, 'triangle', 0.08, 400); this.tone(1130, 0.25, 'sine', 0.05, 1100); },
  byButton() { this.tone(500, 0.06, 'square', 0.05); this.tone(750, 0.12, 'square', 0.05, 750, 0.07); },
  byShutter() { this.noise(0.8, { f: 700, to: 300, vol: 0.06 }); this.tone(140, 0.7, 'sawtooth', 0.03, 60); },
  byRoar() { this.tone(92, 0.7, 'sawtooth', 0.13, 48); this.tone(138, 0.6, 'square', 0.05, 66, 0.04); this.noise(0.6, { f: 700, to: 160, vol: 0.12 }); },
  byChomp() { this.tone(180, 0.07, 'square', 0.08, 70); this.noise(0.08, { f: 1500, to: 400, vol: 0.1 }); this.tone(120, 0.08, 'square', 0.07, 60, 0.12); },
  byEngine() { this.tone(56, 0.14, 'sawtooth', 0.035, 50); this.noise(0.08, { f: 260, to: 160, vol: 0.02 }); },
  byGlub() { for (let i = 0; i < 4; i++) this.tone(220 - i * 26, 0.12, 'sine', 0.07, 120 - i * 14, i * 0.17); },
  bySqueak() { this.tone(1500, 0.07, 'square', 0.03, 600); this.tone(800, 0.1, 'triangle', 0.05, 200, 0.05); },
  byFire() { this.noise(0.35, { f: 2600, to: 300, vol: 0.09 }); this.tone(1200, 0.3, 'triangle', 0.03, 300); },
});

/* ---------- pictures ---------- */
const BYart = {
  // one cell of a brick; m says which sides go on in the same brick (1 up, 2 right, 4 down, 8 left)
  cell(c, col, m) {
    const d = Brush.dark(col, 0.48), l = Brush.lite(col, 0.5), x0 = m & 8 ? 0 : 1, x1 = m & 2 ? T : T - 1, y0 = m & 1 ? 0 : 1, y1 = m & 4 ? T : T - 1;
    if (!(m & 1)) for (const x of [5, 18]) { c.fillStyle = d; rrOn(c, x - 1, -5, 9, 8, 2); c.fill(); c.fillStyle = col; rrOn(c, x, -4, 7, 6, 1.6); c.fill(); c.fillStyle = l; c.fillRect(x + 0.6, -4, 5.8, 1.5); }
    c.fillStyle = d; c.beginPath(); const r = (a, b) => (m & (a | b) ? 0 : 3.4), q = [r(1, 8), r(1, 2), r(4, 2), r(4, 8)]; c.roundRect(m & 8 ? -0.3 : 0, m & 1 ? -0.3 : 0, T + (m & 8 ? 0.3 : 0) + (m & 2 ? 0.3 : 0), T + (m & 1 ? 0.3 : 0) + (m & 4 ? 0.3 : 0), q); c.fill();
    const g = c.createLinearGradient(0, 0, T, T); g.addColorStop(0, Brush.lite(col, 0.14)); g.addColorStop(1, Brush.dark(col, 0.1)); c.fillStyle = g; const a0 = m & 8 ? 0 : 1.8, a1 = m & 2 ? T : T - 1.8, b0 = m & 1 ? 0 : 1.8, b1 = m & 4 ? T : T - 1.8; c.fillRect(a0, b0, a1 - a0, b1 - b0);
    if (!(m & 1)) { c.fillStyle = l; c.fillRect(a0, b0, a1 - a0, 2.6); } if (!(m & 8)) { c.fillStyle = Brush.a(l, 0.7); c.fillRect(a0, b0, 2.2, b1 - b0); } if (!(m & 4)) { c.fillStyle = Brush.a(d, 0.55); c.fillRect(a0, b1 - 3, a1 - a0, 3); } if (!(m & 2)) { c.fillStyle = Brush.a(d, 0.4); c.fillRect(a1 - 2.4, b0, 2.4, b1 - b0); }
    // a round dimple in the middle, and a glint
    c.fillStyle = Brush.a(d, 0.5); circleOn(c, 15.4, 15.8, 6.4); c.fill(); c.fillStyle = Brush.lite(col, 0.08); circleOn(c, 15, 15.2, 5.6); c.fill(); c.fillStyle = Brush.a(l, 0.85); c.beginPath(); c.arc(15, 15.2, 4.6, 3.4, 5.2); c.strokeStyle = l; c.lineWidth = 1.4; c.stroke();
    if (!(m & 1) && !(m & 8)) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(8, 7, 3.4, 1.6, -0.6, 0, 6.3); c.fill(); }
  },
  stripes(c, x, y, w, h, a = '#ffcf33', b = '#33364a', k = 12) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = a; c.fillRect(x, y, w, h); c.fillStyle = b; for (let i = -h; i < w + h; i += k * 2) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + k, y + h); c.lineTo(x + i + k + h, y); c.lineTo(x + i + h, y); c.fill(); } c.restore(); },
  // the crane's cabin: the back half (behind the driver) and the front half. 0,0 = the middle of its floor
  cab(c, front) {
    const Y = '#ffc42e', D = '#a8650c'; if (!front) { c.fillStyle = D; rrOn(c, -40, -74, 80, 80, 12); c.fill(); c.fillStyle = '#ffdf7a'; rrOn(c, -37, -71, 74, 74, 10); c.fill(); c.fillStyle = '#3b476e'; rrOn(c, -31, -60, 62, 44, 7); c.fill(); const g = c.createLinearGradient(0, -60, 0, -16); g.addColorStop(0, '#7fb9e6'); g.addColorStop(1, '#cdeefb'); c.fillStyle = g; rrOn(c, -28, -57, 56, 40, 5); c.fill(); c.fillStyle = '#6b4a35'; rrOn(c, -14, -30, 28, 14, 4); c.fill(); return; }
    c.fillStyle = D; rrOn(c, -41, -20, 82, 28, 8); c.fill(); const g = c.createLinearGradient(-38, 0, 38, 0); g.addColorStop(0, '#ffe07a'); g.addColorStop(0.5, Y); g.addColorStop(1, '#e09a18'); c.fillStyle = g; rrOn(c, -38, -18, 76, 23, 6); c.fill(); this.stripes(c, -36, -1, 72, 6, '#ffcf33', '#33364a', 7);
    for (const s of [-1, 1]) { c.fillStyle = '#5a4a3a'; circleOn(c, s * 25, -9.5, 7); c.fill(); c.fillStyle = '#fffbe0'; circleOn(c, s * 25, -10, 5.4); c.fill(); c.fillStyle = '#ffffff'; circleOn(c, s * 25 - 1.6, -11.6, 2); c.fill(); } c.strokeStyle = D; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, -14, 9, 0.5, 2.64); c.stroke();
    c.fillStyle = D; rrOn(c, -44, -80, 88, 12, 6); c.fill(); c.fillStyle = Y; rrOn(c, -42, -78.5, 84, 8, 4); c.fill(); c.fillStyle = '#fff0b8'; c.fillRect(-38, -77.5, 76, 2); c.fillStyle = 'rgba(255,255,255,0.32)'; c.beginPath(); c.moveTo(-24, -57); c.lineTo(-10, -57); c.lineTo(-22, -20); c.lineTo(-28, -20); c.lineTo(-28, -46); c.fill();
  },
  trolley(c) { c.fillStyle = '#3d4258'; rrOn(c, -34, -12, 68, 18, 5); c.fill(); c.fillStyle = '#6b7392'; rrOn(c, -31, -10, 62, 12, 4); c.fill(); for (const x of [-22, 22]) { c.fillStyle = '#2b2f42'; circleOn(c, x, -13, 8); c.fill(); c.fillStyle = '#a9b1c8'; circleOn(c, x, -13, 4.4); c.fill(); } },
  rail(c, w) { BlockKit.truss(c, 0, 0, w, 0, 22, '#ff8b3d'); c.fillStyle = '#7a3c1c'; c.fillRect(0, -14, w, 5); c.fillStyle = '#ffc089'; c.fillRect(0, -14, w, 1.6); },
  pylon(c, h) { BlockKit.truss(c, 0, 0, 0, -h, 26, '#ff8b3d'); BlockKit.brick(c, -34, 4, 68, 26, '#c9cfdd', 4, 5); BlockKit.truss(c, 0, -h + 60, 58, -h + 4, 10, '#ff8b3d'); BlockKit.truss(c, 0, -h + 60, -58, -h + 4, 10, '#ff8b3d'); },
  hook(c) { c.fillStyle = '#33364a'; rrOn(c, -11, -8, 22, 16, 4); c.fill(); this.stripes(c, -9, -6, 18, 12, '#ffcf33', '#33364a', 5); c.fillStyle = '#c0392b'; rrOn(c, -17, 7, 34, 8, 3); c.fill(); c.fillStyle = '#ff7a66'; c.fillRect(-15, 8, 30, 2); },
  // the wrecking ball, a bit cross; dizzy after it ran into bricks
  ball(c, R, dizzy) {
    const g = c.createRadialGradient(R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.1); g.addColorStop(0, '#aab3cc'); g.addColorStop(0.4, '#5f6885'); g.addColorStop(1, '#262b44'); c.fillStyle = '#1b1e33'; circleOn(c, 0, 0, R); c.fill(); c.fillStyle = g; circleOn(c, 0, 0, R - 2.4); c.fill(); const q = Brush.rng(4); for (let i = 0; i < 22; i++) { const a = q(0, 6.28), r = q(0.2, 0.85) * R; c.fillStyle = q() < 0.5 ? 'rgba(20,22,44,0.35)' : 'rgba(200,210,235,0.2)'; circleOn(c, Math.cos(a) * r, Math.sin(a) * r, q(1, 5)); c.fill(); }
    for (const s of [-1, 1]) { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(s * R * 0.34, -R * 0.02, R * 0.2, R * 0.23, 0, 0, 6.3); c.fill(); if (dizzy) { c.strokeStyle = '#1b1e33'; c.lineWidth = R * 0.08; c.lineCap = 'round'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(s * R * 0.34 - R * 0.1, -R * 0.02 - k * R * 0.11); c.lineTo(s * R * 0.34 + R * 0.1, -R * 0.02 + k * R * 0.11); c.stroke(); } continue; } c.fillStyle = '#1b1e33'; circleOn(c, s * R * 0.3, R * 0.04, R * 0.1); c.fill(); c.strokeStyle = '#1b1e33'; c.lineWidth = R * 0.12; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * R * 0.58, -R * 0.36); c.lineTo(s * R * 0.12, -R * 0.16); c.stroke(); } c.lineWidth = R * 0.09; c.beginPath(); c.arc(0, R * 0.62, R * 0.24, 3.6, 5.8); c.stroke();
    c.fillStyle = '#1b1e33'; rrOn(c, -R * 0.24, -R * 1.18, R * 0.48, R * 0.26, 4); c.fill();
  },
  bucket(c, front) {
    const w = 118, h = 46; if (front) c.translate(0, 7); if (!front) { c.fillStyle = '#7a3b1a'; c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(w / 2, -h); c.lineTo(w / 2 - 12, 8); c.lineTo(-w / 2 + 12, 8); c.fill(); c.fillStyle = '#9c5226'; c.fillRect(-w / 2 + 10, -h + 6, w - 20, h - 8); return; }
    c.fillStyle = '#8a3f17'; c.beginPath(); c.moveTo(-w / 2 + 2, -20); c.lineTo(w / 2 - 2, -20); c.lineTo(w / 2 - 13, 12); c.lineTo(-w / 2 + 13, 12); c.closePath(); c.fill(); const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#ffb25a'); g.addColorStop(0.5, '#ff8b3d'); g.addColorStop(1, '#cf5f1c'); c.fillStyle = g; c.beginPath(); c.moveTo(-w / 2 + 5, -17); c.lineTo(w / 2 - 5, -17); c.lineTo(w / 2 - 15, 9); c.lineTo(-w / 2 + 15, 9); c.closePath(); c.fill(); this.stripes(c, -40, -10, 80, 9, '#ffe06a', '#33364a', 8); c.fillStyle = '#ffd9a8'; c.fillRect(-w / 2 + 6, -17, w - 12, 2.6); for (const s of [-1, 1]) { c.fillStyle = '#5a2a12'; circleOn(c, s * 47, -12, 3); c.fill(); }
  },
  button(c, down) { c.fillStyle = '#33364a'; rrOn(c, -22, -9, 44, 9, 3); c.fill(); this.stripes(c, -20, -7, 40, 6, '#ffcf33', '#33364a', 6); c.fillStyle = '#8a1622'; rrOn(c, -14, down ? -12 : -20, 28, down ? 4 : 12, 5); c.fill(); c.fillStyle = down ? '#6fd070' : '#ff4a55'; rrOn(c, -13, down ? -13 : -21, 26, down ? 3.6 : 8, 4); c.fill(); if (!down) { c.fillStyle = 'rgba(255,255,255,0.6)'; rrOn(c, -9, -19.6, 10, 2.4, 1); c.fill(); } },
  shutter(c, h) { for (let y = 0; y < h; y += 15) { c.fillStyle = '#4a5270'; c.fillRect(0, y, 60, 15); const g = c.createLinearGradient(0, y, 0, y + 14); g.addColorStop(0, '#d2d8e6'); g.addColorStop(0.4, '#98a2be'); g.addColorStop(1, '#6d7796'); c.fillStyle = g; c.fillRect(1, y + 0.6, 58, 13); } this.stripes(c, 0, h - 14, 60, 14, '#ffcf33', '#33364a', 9); c.fillStyle = '#e84a4a'; circleOn(c, 30, h / 2 - 8, 17); c.fill(); c.fillStyle = '#fff'; rrOn(c, 19, h / 2 - 12, 22, 7, 2); c.fill(); },
  // a nibbler: a little round robot that is all teeth
  nib(c, t, open) { const w = Math.sin(t * 16); for (const s of [-1, 1]) { c.fillStyle = '#33364a'; rrOn(c, s * 8 - 4, -5 + (s * w > 0 ? -2.5 : 0), 9, 6, 2); c.fill(); } c.fillStyle = '#254a44'; circleOn(c, 0, -17, 15); c.fill(); const g = c.createRadialGradient(4, -23, 2, 0, -17, 15); g.addColorStop(0, '#a5f2d6'); g.addColorStop(1, '#2fa58c'); c.fillStyle = g; circleOn(c, 0, -17, 13.4); c.fill(); c.strokeStyle = '#254a44'; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, -30); c.lineTo(-6, -38); c.stroke(); c.fillStyle = '#ff5a5a'; circleOn(c, -6, -39, 3); c.fill(); for (const x of [2, 10]) { c.fillStyle = '#fff'; circleOn(c, x, -22, 4); c.fill(); c.fillStyle = '#1b1e33'; circleOn(c, x + 1.2, -21.6, 2); c.fill(); } const o = 3 + open * 6; c.fillStyle = '#1b2a30'; rrOn(c, -4, -15, 18, o, 2); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-3 + i * 4.2, -15); c.lineTo(1 + i * 4.2, -15); c.lineTo(-1 + i * 4.2, -11.6); c.fill(); } },
  // Chomper, facing right. 0,0 = the ground under its middle; the lower jaw is a separate picture
  digger(c, stone) {
    const S = q => (stone ? Brush.mix(q, '#a9adb8', 0.86) : q), O = S('#ff6a2e'), D = S('#7c2412'), K = S('#2c2f44');
    // the arm and the engine house
    c.fillStyle = D; rrOn(c, -128, -170, 170, 122, 22); c.fill(); const g = c.createLinearGradient(-120, -170, 30, -50); g.addColorStop(0, S('#ffa04a')); g.addColorStop(0.45, O); g.addColorStop(1, S('#b83a16')); c.fillStyle = g; rrOn(c, -123, -165, 160, 112, 18); c.fill();
    c.fillStyle = S('#ffcf33'); c.fillRect(-123, -84, 160, 9); c.fillStyle = K; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-123 + i * 20, -75); c.lineTo(-113 + i * 20, -75); c.lineTo(-104 + i * 20, -84); c.lineTo(-114 + i * 20, -84); c.fill(); } for (let i = 0; i < 5; i++) { c.fillStyle = D; rrOn(c, -108, -150 + i * 12, 44, 6, 3); c.fill(); }
    c.fillStyle = K; rrOn(c, -100, -206, 16, 42, 4); c.fill(); rrOn(c, -72, -196, 14, 32, 4); c.fill(); c.fillStyle = S('#8a90a8'); c.fillRect(-97, -204, 4, 38);
    // the head: upper jaw is a digger's scoop with teeth
    c.fillStyle = D; c.beginPath(); c.moveTo(-10, -196); c.quadraticCurveTo(70, -226, 140, -176); c.quadraticCurveTo(168, -150, 164, -112); c.lineTo(20, -100); c.lineTo(-10, -130); c.closePath(); c.fill(); const h = c.createLinearGradient(0, -210, 60, -100); h.addColorStop(0, S('#ffb45a')); h.addColorStop(0.5, O); h.addColorStop(1, S('#c2431b')); c.fillStyle = h; c.beginPath(); c.moveTo(-3, -191); c.quadraticCurveTo(70, -218, 136, -171); c.quadraticCurveTo(160, -148, 158, -117); c.lineTo(24, -106); c.lineTo(-4, -133); c.closePath(); c.fill();
    c.fillStyle = S('#f4f1e6'); for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(38 + i * 17.6, -109 - i * 0.9); c.lineTo(54 + i * 17.6, -110 - i * 0.9); c.lineTo(47 + i * 17.6, -86 - i); c.closePath(); c.fill(); c.strokeStyle = D; c.lineWidth = 1.6; c.stroke(); }
    const R = Brush.rng(9); for (let i = 0; i < 60; i++) { c.fillStyle = Brush.a(S(R() < 0.6 ? '#7a2a14' : '#ffd9a0'), R(0.15, 0.4)); circleOn(c, R(-118, 30), R(-160, -60), R(1, 5)); c.fill(); } for (const [x, y] of [[-114, -157], [28, -157], [-114, -62], [28, -62]]) { c.fillStyle = D; circleOn(c, x, y, 3.4); c.fill(); c.fillStyle = S('#ffd0a0'); circleOn(c, x - 0.8, y - 0.8, 1.6); c.fill(); }
    if (stone) { c.fillStyle = '#8b90a0'; rrOn(c, 40, -172, 70, 8, 4); c.fill(); }
  },
  jaw(c, stone) { const S = q => (stone ? Brush.mix(q, '#a9adb8', 0.86) : q); c.fillStyle = S('#7c2412'); c.beginPath(); c.moveTo(-14, -16); c.lineTo(136, -4); c.quadraticCurveTo(150, 30, 104, 42); c.lineTo(10, 36); c.quadraticCurveTo(-22, 16, -14, -16); c.fill(); const g = c.createLinearGradient(0, -10, 0, 40); g.addColorStop(0, S('#ff8a42')); g.addColorStop(1, S('#a83412')); c.fillStyle = g; c.beginPath(); c.moveTo(-8, -9); c.lineTo(130, 2); c.quadraticCurveTo(140, 28, 102, 36); c.lineTo(12, 30); c.quadraticCurveTo(-14, 14, -8, -9); c.fill(); c.fillStyle = S('#f4f1e6'); for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(18 + i * 19, -11 + i * 1.6); c.lineTo(34 + i * 19, -10 + i * 1.6); c.lineTo(27 + i * 19, -31 + i * 1.6); c.closePath(); c.fill(); c.strokeStyle = S('#7c2412'); c.lineWidth = 1.6; c.stroke(); } },
  tread(c) { c.fillStyle = '#23263a'; rrOn(c, -146, -58, 210, 58, 29); c.fill(); c.fillStyle = '#4a5070'; rrOn(c, -138, -50, 194, 42, 21); c.fill(); },
  roof(c, w) {
    const h = 74; c.fillStyle = '#8a5208'; c.beginPath(); c.moveTo(-w * 0.34, 0); c.lineTo(w * 0.34, 0); c.lineTo(w * 0.62, h - 14); c.lineTo(w * 0.62, h); c.lineTo(-w * 0.62, h); c.lineTo(-w * 0.62, h - 14); c.closePath(); c.fill(); const g = c.createLinearGradient(-w * 0.6, 0, w * 0.6, h); g.addColorStop(0, '#fff0a8'); g.addColorStop(0.35, '#ffcf3a'); g.addColorStop(1, '#d98a12'); c.fillStyle = g; c.beginPath(); c.moveTo(-w * 0.33, 3); c.lineTo(w * 0.33, 3); c.lineTo(w * 0.6, h - 14); c.lineTo(-w * 0.6, h - 14); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(138,82,8,0.55)'; c.lineWidth = 2; for (let j = 1; j < 5; j++) { const u = j / 5, ww = w * (0.33 + 0.27 * u); c.beginPath(); c.moveTo(-ww, 3 + u * (h - 17)); c.lineTo(ww, 3 + u * (h - 17)); c.stroke(); for (let i = -6; i <= 6; i++) { const x = (i + (j & 1) * 0.5) * w * 0.09; if (Math.abs(x) < ww - 6) { c.beginPath(); c.moveTo(x, 3 + u * (h - 17)); c.lineTo(x * 0.95, 3 + (u - 0.2) * (h - 17)); c.stroke(); } } }
    BlockKit.brick(c, -w * 0.62, h, w * 1.24, 15, '#ffe27a', 0); for (let i = 0; i < 8; i++) { c.fillStyle = '#fff6cc'; circleOn(c, (i - 3.5) * w * 0.15, h - 7, 3); c.fill(); }
  },
  mixer(c) { c.fillStyle = '#33364a'; circleOn(c, -26, -9, 9); c.fill(); circleOn(c, 26, -9, 9); c.fill(); c.fillStyle = '#e8b52e'; c.fillRect(-34, -22, 68, 9); BlockKit.truss(c, -20, -20, 0, -46, 7, '#e8b52e'); c.save(); c.translate(2, -54); c.rotate(-0.5); const g = c.createLinearGradient(0, -24, 0, 24); g.addColorStop(0, '#ff9a5a'); g.addColorStop(1, '#b84a1e'); c.fillStyle = '#6e2a10'; c.beginPath(); c.moveTo(-30, -14); c.lineTo(-6, -27); c.lineTo(20, -22); c.lineTo(36, -13); c.lineTo(36, 13); c.lineTo(20, 22); c.lineTo(-6, 27); c.lineTo(-30, 14); c.closePath(); c.fill(); c.fillStyle = g; c.beginPath(); c.moveTo(-27, -12); c.lineTo(-5, -24); c.lineTo(19, -19); c.lineTo(33, -11); c.lineTo(33, 11); c.lineTo(19, 19); c.lineTo(-5, 24); c.lineTo(-27, 12); c.closePath(); c.fill(); c.fillStyle = '#ffd9a8'; c.fillRect(-5, -23, 4, 46); c.fillStyle = '#a9adb8'; c.beginPath(); c.ellipse(34, 0, 5, 11, 0, 0, 6.3); c.fill(); c.restore(); },
  hall(c) {
    const [a, b, r] = BY.hall, w = (b - a + 1) * T, h = (BY.g - r) * T, rows = 10, rh = h / rows; for (let j = 0; j < rows; j++) for (let i = -1; i < 6; i++) { const bw = w / 5, x = i * bw + (j & 1 ? bw / 2 : 0), x0 = Math.max(0, x), x1 = Math.min(w, x + bw); if (x1 > x0) BlockKit.brick(c, x0, (j + 1) * rh, x1 - x0, rh, ['#ff8f78', '#ffa98c', '#ff9b80', '#ffb79a'][(i * 3 + j * 5 + 20) % 4]); }
    BlockKit.brick(c, -12, rh * 0.7, w + 24, rh * 0.9, '#fff0d2'); BlockKit.brick(c, -12, h, w + 24, rh * 0.7, '#e8ddc8'); for (const x of [0.2, 0.8]) for (const y of [0.24, 0.52]) { c.fillStyle = '#fff0d2'; rrOn(c, x * w - 27, y * h - 6, 54, 66, 8); c.fill(); c.fillStyle = '#3f4d80'; rrOn(c, x * w - 21, y * h, 42, 54, 6); c.fill(); c.fillStyle = '#8fd0f0'; c.fillRect(x * w - 18, y * h + 3, 17, 23); c.fillRect(x * w + 1, y * h + 3, 17, 23); c.fillStyle = '#ffe9a6'; c.fillRect(x * w - 18, y * h + 28, 17, 23); c.fillRect(x * w + 1, y * h + 28, 17, 23); }
    c.fillStyle = '#fff0d2'; circleOn(c, w / 2, h * 0.32, 38); c.fill(); c.fillStyle = '#5a4a78'; circleOn(c, w / 2, h * 0.32, 32); c.fill(); c.fillStyle = '#fffaf0'; circleOn(c, w / 2, h * 0.32, 28); c.fill(); c.strokeStyle = '#33364a'; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const q = i * 0.5236; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2 + Math.cos(q) * 23, h * 0.32 + Math.sin(q) * 23); c.lineTo(w / 2 + Math.cos(q) * 25.5, h * 0.32 + Math.sin(q) * 25.5); c.stroke(); } c.lineWidth = 4; c.beginPath(); c.moveTo(w / 2, h * 0.32 - 17); c.lineTo(w / 2, h * 0.32); c.lineTo(w / 2 + 12, h * 0.32 + 6); c.stroke();
    c.fillStyle = '#fff0d2'; c.beginPath(); c.moveTo(w / 2 - 34, h - 14); c.lineTo(w / 2 - 34, h - 72); c.arc(w / 2, h - 72, 34, Math.PI, 0); c.lineTo(w / 2 + 34, h - 14); c.fill(); c.fillStyle = '#7a4a35'; c.beginPath(); c.moveTo(w / 2 - 27, h - 10); c.lineTo(w / 2 - 27, h - 70); c.arc(w / 2, h - 70, 27, Math.PI, 0); c.lineTo(w / 2 + 27, h - 10); c.fill(); c.strokeStyle = '#4a2a20'; c.lineWidth = 2; c.beginPath(); c.moveTo(w / 2, h - 96); c.lineTo(w / 2, h - 10); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#ffc53d'; circleOn(c, w / 2 + s * 7, h - 42, 2.8); c.fill(); }
  },
};

/* ---------- rules ---------- */
MODES.brickyard = {
  medals: { bronze: 'The golden roof is on', goals: [{ key: 'time', gold: 150, silver: 240 }, { key: 'bolts', gold: 34, silver: 20, more: true, word: 'bolt' }, { key: 'falls', gold: 3, silver: 8, word: 'accident' }] },
  medalValues() { return { bolts: Pickups.got }; },
  stats() { return [['Golden bolts', Pickups.got + ' of ' + Pickups.total], ['Bricks dropped', String(G.mst.dropped)]]; },
  mid: p => p.x + p.w / 2, feet: p => p.y + p.h,
  key: (x, y) => y * 1000 + x,
  get run() { return G.players[0]; }, get drv() { return G.players[1]; },

  setup(st) {
    Object.assign(st, {
      part: 0, t: 0, eve: 0, cell: {}, fall: [], dropped: 0, zone: 'blocks',
      cab: { x: 9 * T, y: BY.gy - 8, v: 0, in: false, up: 0, sw: 0, sv: 0 }, piece: null, next: 'O', bag: [], wait: 0.6, prev: {},
      balls: BY.ball.map(b => ({ x0: b.x, ph: b.ph, x: b.x, y: 0, hot: 0, cd: 0, dizzy: 0 })), nibs: [], nibT: 3, ham: 0, hamCd: 0,
      bucket: { m: Movers.add({ kind: 'bucket', x: 0, y: 0, w: 104, h: 12, off: true }), y: 8 * T, on: false, k: 0 }, gate: 0, pressed: false,
      dig: { mode: 'under', x: 184 * T, y: 30 * T, t: 0, jaw: 0, stun: 0, sink: 0, v: 0 }, roof: { m: Movers.add({ kind: 'roof', x: 274.6 * T - 80, y: BY.gy - 89, w: 160, h: 12, off: true }), on: false, done: 0, y: 0 }, fire: 0,
    });
    st.next = this.deal(st); const L = (n, x0, y0, x1, y1, up) => Pickups.line('bolt', n, x0 * T, y0 * T, x1 * T, y1 * T, up);
    L(3, 28, 17.4, 33.5, 17.4, 50); L(5, 48, 17.4, 58.5, 17.4, 60); L(3, 71, 14.4, 77, 11.6, 0); L(4, 84, 8.8, 92, 8.8, 0); L(2, 105, 16.6, 119, 16.6, 0); L(2, 124.6, 16.6, 138, 16.6, 0); L(4, 154, 14, 160.8, 10.4, 30); L(3, 164, 13.4, 168.4, 15.4, 0); L(4, 172, 10.4, 184, 13, 40); for (const [a, b] of BY.pits.slice(2)) L(3, a + 2, 17.2, b - 1, 17.2, 40);
    for (const x of [30, 53, 74, 88, 112, 131, 147, 210, 236, 256]) Pickups.add('bolt', x * T, BY.cabY + 34, { only: 1, r: 26 });
    for (const [a, b] of BY.pits) Pools.add({ kind: 'concrete', x: a * T - 3, y: (BY.g + 1) * T + 9, w: (b - a + 1) * T + 6, h: T - 6 }); Pools.add({ x: 151 * T - 3, y: 24 * T, w: 40 * T + 6, h: 120 });
    Cam.lock({ x: 0, y: 12, w: 312 * T, h: 27 * T - 12 }); this.dress();
  },
  deal(st) { if (!st.bag.length) { st.bag = ['I', 'O', 'T', 'L', 'J', 'O', 'I', 'L', 'S', 'T', 'J']; for (let i = st.bag.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [st.bag[i], st.bag[j]] = [st.bag[j], st.bag[i]]; } } return st.bag.pop(); },

  dress() {
    const gy = BY.gy, P = (l, x, y, box, key, paint, o) => Props.add(l, x * T, y, box, 'by' + key, paint, o), K = BlockKit;
    for (let x = 14; x < 300; x += 26) { const over = x > 151 && x < 191; P('back', x, over ? 27 * T : gy + 4, [-64, over ? -27 * T + BY.rail : -gy + BY.rail - 4, 64, 6], 'pyl' + (over ? 1 : 0), c => BYart.pylon(c, (over ? 27 * T : gy + 4) - BY.rail)); }
    const tree = (x, s, col, seed) => P('back', x, gy + 3, [-s * 0.5, -s, s * 0.5, 6], 'tr' + s + seed, c => K.tree(c, 0, 0, s, col, seed)), cone = (x, y = gy) => P('mid', x, y + 1, [-14, -30, 14, 3], 'cone', c => K.cone(c, 0, 0, 28)), mixer = (x, y = gy) => P('back', x, y + 2, [-42, -88, 46, 4], 'mixer', c => BYart.mixer(c)), pile = (x, y, seed) => P('back', x, y + 1, [-70, -78, 70, 4], 'pile' + seed, c => { const R = Brush.rng(seed); for (const [a, b, w] of [[-46, 0, 44], [0, 0, 44], [46, 0, 44], [-23, -23, 44], [24, -23, 44], [0, -46, 44]]) K.brick(c, a - w / 2, b, w, 22, R.pick(K.cols), 3, 4); }), tube = (x, y, seed) => P('back', x, y + 1, [-50, -60, 50, 4], 'tube' + seed, c => { for (const [a, b] of [[-26, 0], [26, 0], [0, -26]]) { c.fillStyle = '#5a6078'; circleOn(c, a, b - 16, 17); c.fill(); c.fillStyle = '#c9cfdd'; circleOn(c, a, b - 16, 15); c.fill(); c.fillStyle = '#2f344c'; circleOn(c, a, b - 16, 9.6); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(a, b - 16, 12.6, 3.5, 4.6); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); } }), sand = (x, s) => P('back', x, gy + 3, [-s, -s * 0.8, s, 4], 'sand' + s, c => K.sand(c, 0, 0, s));
    const barrier = (x, y = gy) => P('mid', x, y + 1, [-34, -44, 34, 3], 'barr', c => { for (const s of [-1, 1]) { c.fillStyle = '#5a6078'; c.fillRect(s * 24 - 3, -40, 6, 40); c.fillRect(s * 24 - 8, -4, 16, 4); } BYart.stripes(c, -32, -38, 64, 14, '#ffffff', '#ee5a3a', 9); BYart.stripes(c, -32, -20, 64, 8, '#ffffff', '#ee5a3a', 9); c.fillStyle = '#ffb02e'; circleOn(c, 0, -42, 5); c.fill(); }), frame = (x, w, h, col, seed, y = gy) => P('back', x, y + 3, [-w * 0.6, -h - w * 0.16, w * 0.6, 6], 'fr' + seed, c => K.frame(c, 0, 0, w, h, col, seed)), tower = (x, w, h, col, seed) => P('back', x, gy + 3, [-w * 0.6, -h - w * 1.1, w * 0.6, 6], 'tw' + seed, c => K.tower(c, 0, 0, w, h, col, seed));
    tower(1.2, 130, 250, '#7fc6ea', 21); tree(5, 96, '#6cbf5c', 2); mixer(15.4); pile(18.8, gy, 3); cone(24.6); barrier(20.8); tree(37.4, 120, '#7abf4e', 4); tube(40.6, gy, 1); cone(44.8); cone(36.6); frame(43.4, 120, 210, '#ffb84a', 5); tower(63, 150, 300, '#ff9d8a', 22); mixer(69); sand(74.4, 74); cone(61.8);
    for (const x of [82, 86, 90, 94]) cone(x, BY.wall.row * T); pile(88, BY.wall.row * T, 6); frame(87, 200, 100, '#8fd39a', 7, BY.wall.row * T); tree(98.4, 130, '#86cc5e', 5); barrier(104.6); barrier(121.6); tube(120.4, gy, 2); frame(122, 130, 260, '#7fc6ea', 9); sand(125.2, 60); barrier(139.6); tree(142, 110, '#58ab50', 7); tower(147.6, 140, 330, '#ffd86a', 24);
    pile(150 - 6, gy, 8); tree(193, 116, '#7abf4e', 8); barrier(198.4); frame(211.6, 150, 240, '#ff93a8', 11); mixer(212, gy); cone(209.6); cone(229.4); tower(227, 150, 290, '#8fd39a', 25); pile(228.4, gy, 9); tree(245, 140, '#86cc5e', 10); tube(246.6, gy, 3); cone(248.4); sand(266.6, 80); tree(268, 120, '#6cbf5c', 11);
    P('mid', BY.hall[0], BY.hall[2] * T, [-16, -4, 316, (BY.g - BY.hall[2]) * T + 4], 'hall', c => BYart.hall(c)); tree(294, 150, '#7abf4e', 12); tower(303, 170, 280, '#c9a2f0', 26); tree(298, 110, '#ffb25e', 13); for (const s of [278.6, 292.4]) P('mid', s, gy, [-6, -90, 36, 4], 'bflag', (c, t) => { c.fillStyle = '#5b4a52'; c.fillRect(-2, -84, 4, 84); c.fillStyle = '#ffd873'; circleOn(c, 0, -85, 4); c.fill(); for (let i = 0; i < 9; i++) { c.fillStyle = K.cols[i % 8]; c.fillRect(2 + i * 3, -82 + Math.sin(t * 5 + i * 0.6) * 2, 3.3, 20); } }, { live: true });
  },

  // ---------- bricks
  solid(x, y) { return y >= 27 || x < 0 || x >= 312 || (y >= 0 && G.level.grid[y][x] !== '.' && G.level.grid[y][x] !== '1' && G.level.grid[y][x] !== '2'); },
  fits(cells, x, y) { return cells.every(([a, b]) => !this.solid(x + a, y + b)); },
  turned(cells, n) { return cells.map(([a, b]) => [n - 1 - b, a]); },
  land(cells, x, y) { let r = y; while (r < 27 && this.fits(cells, x, r + 1)) r++; return r; },
  put(st, q) {
    const has = (a, b) => q.cells.some(c => c[0] === a && c[1] === b); q.id = st.dropped;
    for (const [a, b] of q.cells) { const x = q.x + a, y = q.row + b; if (y < 0) continue; G.level.grid[y][x] = '%'; st.cell[this.key(x, y)] = { col: q.col, m: (has(a, b - 1) ? 1 : 0) | (has(a + 1, b) ? 2 : 0) | (has(a, b + 1) ? 4 : 0) | (has(a - 1, b) ? 8 : 0), hp: 2, off: 0, id: q.id }; FX.dust((x + 0.5) * T, (y + 1) * T, 0, 2); }
    Sfx.play('byThud'); fxShake(0.12); Cam.kick(0, 4);
    for (const p of Pools.list) if (p.kind === 'concrete' && q.x * T < p.x + p.w && (q.x + 3) * T > p.x && (q.row + 3) * T > p.y) Pools.splash((q.x + 1.5) * T, p, 1.1);
  },
  // knock one cell: it cracks, then goes, and what stood on it drops down a step
  hit(st, x, y, n = 1) {
    const k = this.key(x, y), q = st.cell[k]; if (!q) return false; q.hp -= n; FX.shards((x + 0.5) * T, (y + 0.5) * T, 5, [q.col, Brush.lite(q.col, 0.5)], 160); if (q.hp > 0) { q.shake = 0.25; Sfx.play('crack'); return true; }
    delete st.cell[k]; G.level.grid[y][x] = '.'; FX.shards((x + 0.5) * T, (y + 0.5) * T, 14, [q.col, Brush.lite(q.col, 0.5), Brush.dark(q.col, 0.3)], 280); Sfx.play('byBreak');
    for (const [dx, dy, bit] of [[0, -1, 4], [1, 0, 8], [0, 1, 1], [-1, 0, 2]]) { const o = st.cell[this.key(x + dx, y + dy)]; if (o && o.id === q.id) o.m &= ~bit; }
    this.settle(st, x); this.loose(st, x); return true;
  },
  // a piece near column x that nothing holds up any more comes down too
  loose(st, x) {
    for (let k = 0; k < 6; k++) {
      const held = {}, cols = {}; for (let a = x - 5; a <= x + 5; a++) for (let r = 0; r < 27; r++) { const o = st.cell[this.key(a, r)]; if (!o) continue; (cols[o.id] = cols[o.id] || new Set()).add(a); const u = st.cell[this.key(a, r + 1)]; if (r === 26 || (u ? u.id !== o.id : this.solid(a, r + 1))) held[o.id] = true; }
      const id = Object.keys(cols).find(i => !held[i]); if (!id) return; for (const a of cols[id]) this.settle(st, a);
    }
  },
  // everything in this column drops as far as it can
  settle(st, x) {
    let free = 26; for (let r = 26; r >= 0; r--) { const k = this.key(x, r), o = st.cell[k]; if (!o) { if (this.solid(x, r)) free = r - 1; continue; } if (free > r) { const n = free - r; delete st.cell[k]; G.level.grid[r][x] = '.'; st.cell[this.key(x, free)] = o; G.level.grid[free][x] = '%'; o.off -= n * T; o.id = -1 - x; o.m &= 5; const l = st.cell[this.key(x - 1, r)], e = st.cell[this.key(x + 1, r)]; if (l) l.m &= ~2; if (e) e.m &= ~8; if (!st.cell[this.key(x, free - 1)] || free === 0) o.m &= ~1; const under = st.cell[this.key(x, free + 1)]; if (!under || under.id !== o.id) o.m &= ~4; } free--; }
    for (let r = 26; r > 0; r--) { const o = st.cell[this.key(x, r)], u = st.cell[this.key(x, r - 1)]; if (o && !u) o.m &= ~1; if (u && !o) u.m &= ~4; }
    return true;
  },

  // ---------- the crane
  craneStep(st, dt) {
    const c = st.cab, d = this.drv, r = this.run, i = d.input, pr = st.prev; if (!d.alive) return;
    if (!c.in) { if (Math.abs(this.mid(d) - c.x) < 20 && d.grounded) { c.in = true; Sfx.play('byMotor'); FX.word('All aboard!', c.x, c.y - 100, '#ffe08a', 20); } return; }
    c.up = Math.min(1, c.up + dt * 0.75); const e = c.up * c.up * (3 - 2 * c.up); c.y = BY.gy - 8 + (BY.cabY + 40 - BY.gy + 8) * e;
    const edge = i.jump && !pr.jump, dn = i.down && !pr.down, B = st.bucket, lift = st.zone === 'bucket' && B.on || st.zone === 'roof' && st.roof.on; st.prev = { jump: i.jump, down: i.down };
    if (c.up >= 1) {
      const want = (i.right ? 1 : 0) - (i.left ? 1 : 0), top = lift ? 200 : 330; c.v += clamp(want * top - c.v, -1500 * dt, 1500 * dt); if (Math.abs(c.v) > 60) { st.mot = (st.mot || 0) - dt; if (st.mot <= 0) { st.mot = 0.15; Sfx.play('byMotor'); } }
      const rx = this.mid(r), was = c.x, a = clamp(st.zone === 'bucket' && B.on ? 143 * T : rx - 11 * T, 3 * T, 309 * T), b = st.zone === 'bucket' && B.on ? 194 * T : clamp(rx + 17 * T, 3 * T, 309 * T); c.x += c.v * dt; if (c.x < a) { c.x = Math.min(a, c.x + 420 * dt); c.v = Math.max(c.v, 0); } if (c.x > b) { c.x = Math.max(b, c.x - 420 * dt); c.v = Math.min(c.v, 0); } c.rv = (c.x - was) / dt;
    }
    const acc = (c.rv || 0) - (c.lv || 0); c.lv = c.rv || 0; c.sv += (-c.sw * 60 - c.sv * 3.2) * dt - acc * 0.0022; c.sw = clamp(c.sw + c.sv * dt, -0.5, 0.5);
    d.x = c.x - d.w / 2; d.y = c.y - 24 - d.h; d.vx = d.vy = 0; d.face = r.x > d.x ? 1 : -1; d.grounded = false; d.coyote = 0; d.jumpBuf = 0; d.pendingJump = false; heroPose(d.id, 'sit');
    Cam.lead = { x: c.x, y: 1.3 * T }; if (c.up < 1) return;
    // what hangs on the hook
    if (st.zone === 'blocks') {
      if (!st.piece) { st.wait -= dt; if (st.wait <= 0) { const k = BY.kinds[st.next]; st.piece = { kind: st.next, cells: k[0].map(q => q.slice()), n: k[1], col: k[2], a: 0 }; st.next = this.deal(st); Sfx.play('byNew'); } }
      const q = st.piece; if (q) {
        q.a = Math.min(1, q.a + dt * 5); q.spin = Math.max(0, (q.spin || 0) - dt * 9); if (edge) { q.cells = this.turned(q.cells, q.n); q.spin = 1; Sfx.play('byTurn'); }
        const col = this.colOf(st); q.x = col; q.top = Math.round((c.y + 62) / T); q.fit = this.fits(q.cells, col, q.top); q.row = q.fit ? this.land(q.cells, col, q.top) : null;
        if (dn && q.a >= 1) { if (q.fit) { st.fall.push({ cells: q.cells, n: q.n, col: q.col, x: col, y: c.y + 62, v: 260, row: 0 }); st.piece = null; st.wait = st.part === 5 ? 0.28 : 0.5; st.dropped++; Sfx.play('byDrop'); } else { q.no = 0.3; Sfx.play('bonk'); } }
        if (q.no) q.no = Math.max(0, q.no - dt);
      }
    } else if (st.piece) { st.piece = null; st.wait = 0.3; }
    if (st.zone === 'bucket') this.bucketStep(st, dt, i); if (st.zone === 'roof') this.roofStep(st, dt, i);
  },
  colOf(st) { const q = st.piece, xs = q.cells.map(c => c[0]), a = Math.min(...xs), b = Math.max(...xs); return Math.round(st.cab.x / T - (a + b + 1) / 2); },
  fallStep(st, dt) {
    const r = this.run; st.fall = st.fall.filter(q => {
      q.v = Math.min(980, q.v + 2300 * dt); const ny = q.y + q.v * dt; let row = Math.floor(ny / T);
      // onto the digger's head
      const D = st.dig; if (D.mode === 'chase' && q.cells.some(([a, b]) => (q.x + a + 0.5) * T > D.x - 120 && (q.x + a + 0.5) * T < D.x + 150 && ny + (b + 1) * T > D.y - 176)) { D.stun = 1.7; D.v = 0; Sfx.play('byClang'); fxShake(0.3); FX.word('BONK!', D.x + 60, D.y - 230, '#ffe08a', 28); FX.shards((q.x + 1) * T, D.y - 180, 24, [q.col, '#fff'], 320); return false; }
      if (!this.fits(q.cells, q.x, row + 1)) { let y = row; while (y > 0 && !this.fits(q.cells, q.x, y)) y--; q.row = y; const hitR = r.alive && q.cells.some(([a, b]) => rectHit(r, (q.x + a) * T + 2, (y + b) * T + 2, T - 4, T - 4)); if (hitR) this.squash(st, r); this.put(st, q); return false; }
      q.y = ny; if (r.alive && q.cells.some(([a, b]) => rectHit(r, (q.x + a) * T + 5, ny + b * T + 5, T - 10, T - 10))) { if (r.grounded) this.squash(st, r); else { r.vy = Math.max(r.vy, q.v * 0.8); } }
      return true;
    });
    for (const k in st.cell) { const q = st.cell[k]; if (q.off < 0) { q.fv = (q.fv || 0) + 1500 * dt; q.off = Math.min(0, q.off + q.fv * dt); if (!q.off) q.fv = 0; } if (q.shake) q.shake = Math.max(0, q.shake - dt); }
  },
  squash(st, p) { Sfx.play('squash', p.id); FX.word('SQUASH!', this.mid(p), p.y - 26, '#ffb3a0', 26); const f = this.feet(p); kill(p); st.flat = { x: this.mid(p), y: f, t: 0.75 }; },

  // ---------- the hammer
  hammerStep(st, dt) {
    const p = this.run; st.hamCd -= dt; st.ham = Math.max(0, st.ham - dt * 4.5); if (!p.alive || !p.input.down || st.hamCd > 0 || p.stun > 0 || st.bucket.m.on[0]) return; st.hamCd = 0.3; st.ham = 1; const f = p.face, cx = this.mid(p), row = Math.floor((p.y + 13) / T);
    const x = Math.floor((cx + f * 26) / T), spots = [[x, row], [x, row - 1], [Math.floor(cx / T), row + 1]]; for (const [a, b] of spots) if (st.cell[this.key(a, b)]) { this.hit(st, a, b); Sfx.play('byHammer'); FX.hit((a + 0.5) * T - f * 12, (b + 0.5) * T, { k: 0.45, col: '#fff3c0' }); return; }
    const n = st.nibs.find(n => Math.abs(n.x - cx - f * 24) < 34 && Math.abs(n.y - this.feet(p)) < 30); if (n) this.pop(st, n); Sfx.play('whoosh');
  },
  pop(st, n) { n.dead = 1; Sfx.play('bySqueak'); FX.smoke(n.x, n.y - 14, 7, 'rgba(220,255,240,0.8)', 14); FX.shards(n.x, n.y - 16, 12, ['#2fa58c', '#a5f2d6', '#ffffff'], 240); FX.word('Pop!', n.x, n.y - 44, '#a5f2d6', 18); },
  nibStep(st, dt) {
    const r = this.run, x = this.mid(r); if (st.part === 2) { st.nibT -= dt; if (st.nibT <= 0 && !st.nibs.length && x < 80 * T) { const near = Object.keys(st.cell).some(k => { const c = k % 1000; return c > 64 && c < 80; }); st.nibT = 9; if (near) { st.nibs.push({ x: 62.4 * T, y: BY.gy, v: 1, bite: 0, t: 0 }); FX.dust(62.4 * T, BY.gy, 0, 8); Sfx.play('bySqueak'); } } }
    st.nibs = st.nibs.filter(n => {
      n.t += dt; const c = Math.floor((n.x + 16) / T), row = BY.g - 1, wall = st.cell[this.key(c, row)]; if (r.alive && Math.abs(x - n.x) < 25) { const f = this.feet(r); if (r.vy > 60 && f > n.y - 34 && f < n.y - 8) { r.vy = -430; r.grounded = false; this.pop(st, n); return false; } if (f > n.y - 20 && !r.stun && r.grounded) { r.vx = Math.sign(x - n.x || 1) * 230; r.vy = -190; r.stun = 0.25; Sfx.play('bonk'); FX.word('Nip!', x, r.y - 14, '#a5f2d6', 16); } }
      if (n.dead) return false; if (wall) { n.bite += dt; if (n.bite > 1.5) { n.bite = 0; n.ate = (n.ate || 0) + 1; this.hit(st, c, row, 2); Sfx.play('byChomp'); if (n.ate > 1) { FX.word('Burp!', n.x, n.y - 44, '#a5f2d6', 18); FX.smoke(n.x, n.y - 14, 5, 'rgba(220,255,240,0.7)', 12); return false; } } } else { n.bite = 0; n.x += 52 * dt; } return n.x < 79 * T;
    });
  },

  // ---------- the wrecking balls
  // bricks make it dizzy: for a while it swings at half speed, which is the time to hop over the bricks and run
  ballTurn(b, t) { const d = Math.min(t, b.dizzy); return BY.ballW * (d * 0.5 + t - d); }, // how far its swing gets in t seconds
  ballStep(st, dt) {
    const r = this.run; st.balls.forEach((b, i) => {
      if (Math.abs(this.mid(r) - b.x0) > 26 * T && !Cam.see(b.x0, 10 * T, 500)) return; const was = Math.cos(b.ph); b.ph += this.ballTurn(b, dt); b.dizzy = Math.max(0, b.dizzy - dt); b.cd -= dt; b.hot = Math.max(0, b.hot - dt * 3); const a = BY.ballA * Math.sin(b.ph), ox = b.x, py = 2 * T; b.x = b.x0 + Math.sin(a) * BY.ballL; b.y = py + Math.cos(a) * BY.ballL; b.a = a; const dir = Math.sign(b.x - ox); if (was * Math.cos(b.ph) < 0 && Cam.see(b.x, b.y, 300)) Sfx.play('byWhoosh');
      const R = BY.ballR; if (b.cd <= 0) { let hit = 0; for (let y = Math.floor((b.y - R) / T); y <= Math.floor((b.y + R) / T); y++) for (let x = Math.floor((b.x - R) / T); x <= Math.floor((b.x + R) / T); x++) { if (!st.cell[this.key(x, y)]) continue; const nx = clamp(b.x, x * T, (x + 1) * T), ny = clamp(b.y, y * T, (y + 1) * T); if (Math.hypot(nx - b.x, ny - b.y) < R && hit < 3) { hit++; this.hit(st, x, y); } } if (hit) { b.ph = Math.PI - b.ph; b.cd = 0.25; b.hot = 1; b.dizzy = 1.8; Sfx.play('byBall'); fxShake(0.32); Cam.kick(dir * 8, 0); FX.boom(b.x + dir * R * 0.8, b.y, 0.5); FX.word('CRASH!', b.x, b.y - 70, '#ffe08a', 24); } }
      if (r.alive && r.stun <= 0 && Math.hypot(clamp(b.x, r.x, r.x + r.w) - b.x, clamp(b.y, r.y, r.y + r.h) - b.y) < R - 3) { const home = b.x0 - 6.6 * T; Sfx.play('byBall'); FX.hit(this.mid(r), r.y + 10, { k: 1.2, col: '#ffe08a' }); FX.word('POW!', this.mid(r), r.y - 30, '#ffb3a0', 28); fxShake(0.3); hitStop(0.06); r.stun = 0.75; r.vy = -520; r.vx = clamp((home - this.mid(r)) / 0.62, -640, 640); r.grounded = false; G.falls++; rumble(r.id, 0.8, 0.5, 200); }
    });
  },

  // ---------- the bucket over the shaft
  bucketStep(st, dt, i) {
    const B = st.bucket, m = B.m, c = st.cab, r = this.run; if (!B.on) { B.on = true; B.y = c.y + 120; B.vy = 0; B.x = c.x; m.off = false; } B.k = Math.min(1, B.k + dt * 2);
    const w = 104, want = (i.down ? 1 : 0) - (i.jump ? 1 : 0); B.vy += clamp(want * 210 - B.vy, -1200 * dt, 1200 * dt); let ny = clamp(B.y + B.vy * dt, 8.4 * T, BY.gy - 13), nx = c.x; const free = (x, y) => { const a = Math.floor((x - w / 2) / T), b = Math.floor((x + w / 2) / T), t0 = Math.floor((y - 40) / T), t1 = Math.floor((y + 11) / T); for (let q = t0; q <= t1; q++) for (let z = a; z <= b; z++) if (this.solid(z, q)) return false; return true; };
    if (!free(nx, B.y)) { const bump = Math.abs(c.v) > 40; nx = B.x; c.x = B.x; if (bump) { Sfx.play('byClang'); FX.hit(B.x + Math.sign(c.v) * 56, B.y - 10, { k: 0.6, col: '#fff3c0' }); Cam.kick(Math.sign(c.v) * 5, 0); } c.v = bump ? -c.v * 0.35 : 0; } if (!free(nx, ny)) { ny = B.y; B.vy = 0; }
    B.x = nx; B.y = ny; Movers.to(m, B.x - w / 2, B.y);
    if (st.gate < 1 && !st.pressed) { const [a, b, y] = BY.plinth; if (r.alive && r.tileGround && Math.abs(this.feet(r) - y * T) < 3 && Math.abs(this.mid(r) - (a + b + 1) / 2 * T) < 22) { st.pressed = true; Sfx.play('byButton'); Sfx.play('byShutter'); HUD.say('The shutter is going down!', 2.4); Cam.show(158 * T, 6 * T, 26 * T, 14.6 * T, 1.6); } }
  },
  gateStep(st, dt) { if (!st.pressed || st.gate >= 1) return; const [x, y0, y1] = BY.shutter, n0 = Math.floor(st.gate * (y1 - y0)); st.gate = Math.min(1, st.gate + dt * 0.8); for (let k = n0; k < Math.floor(st.gate * (y1 - y0) + 1e-6); k++) for (const q of [x, x + 1]) G.level.grid[y0 + k][q] = '.'; if (Math.random() < dt * 30) FX.sparks((x + Math.random() * 2) * T, y1 * T, 2, '#ffe08a', null, 0, 160); },

  // ---------- Chomper
  digStep(st, dt) {
    const D = st.dig, r = this.run, x = this.mid(r); D.t += dt; D.jaw = Math.max(0, D.jaw - dt * 3);
    if (D.mode === 'under') { if (st.part === 5) { D.mode = 'rise'; D.t = 0; Sfx.play('byRoar'); Cam.show(182 * T, 4 * T, 34 * T, 19 * T, 2.1); } return; }
    if (D.mode === 'rise') { const u = clamp(D.t / 1.5, 0, 1); D.y = 30 * T + (BY.gy - 30 * T) * (1 - Math.pow(1 - u, 3)); D.x = 187 * T; fxShake(0.12); if (Math.random() < dt * 60) FX.shards(191 * T, BY.gy, 2, ['#c98f58', '#a56d42', '#e6b872'], 260); if (D.t > 1.5 && !D.r) { D.r = true; D.jaw = 1; Sfx.play('byRoar'); fxShake(0.5); FX.ring(D.x + 110, D.y - 120, 220, '#ffffff', 6, 0.6); } if (D.t > 2.3) { D.mode = 'chase'; D.t = 0; } return; }
    if (D.mode === 'chase') {
      const [pa, pb] = BY.pits[5], front = D.x + 135, gap = x - front; D.stun = Math.max(0, D.stun - dt); const want = D.stun > 0 ? 0 : clamp(74 + gap * 0.16, 62, 210); D.v += (want - D.v) * Math.min(1, dt * 3); D.x += D.v * dt; st.eng = (st.eng || 0) - dt; if (st.eng <= 0) { st.eng = 0.14; Sfx.play('byEngine'); } if (Math.random() < dt * 9) FX.smoke(D.x - 92, D.y - 206, 1, 'rgba(70,70,90,0.5)', 12);
      if (D.v > 20 && Math.random() < dt * 20) FX.dust(D.x - 120 + Math.random() * 180, D.y, -1, 1); if (D.v > 20 && D.t % 0.9 < dt) D.jaw = 1;
      for (let c = Math.floor((D.x - 40) / T); c <= Math.floor((D.x + 120) / T); c++) for (let y = BY.g - 7; y < BY.g; y++) if (st.cell[this.key(c, y)]) { this.hit(st, c, y, 2); D.jaw = 1; if (Math.random() < 0.3) Sfx.play('byChomp'); }
      if (r.alive && x < front - 8 && this.feet(r) > D.y - 190) { D.jaw = 1; Sfx.play('byChomp'); FX.word('CHOMP!', x, r.y - 40, '#ffb3a0', 30); kill(r); D.x = Math.max(187 * T, Math.min(D.x, (G.safe[0] ? G.safe[0].x : x) - 135 - 11 * T)); D.v = 0; D.stun = Math.max(D.stun, 1.2); }
      if (x > (pb + 1.4) * T && r.grounded) D.go = true; if (D.go) D.v = Math.max(D.v, 230); if (D.x > (pa + 5) * T) { if (D.go) { D.mode = 'sink'; D.t = 0; Pools.list.filter(q => q.kind === 'concrete')[5].glub = true; Sfx.play('byRoar'); fxShake(0.5); FX.word('Uh oh.', D.x + 60, D.y - 240, '#ffffff', 26); for (let i = 0; i < 6; i++) Pools.splash((pa + 1 + i * 2) * T, Pools.list[5], 1.8); } else { D.x = (pa + 5) * T; } }
      return;
    }
    if (D.mode === 'sink') { const u = clamp(D.t / 2.4, 0, 1); D.y = BY.gy + u * 74; D.x += (((BY.pits[5][0] + 7) * T) - D.x) * Math.min(1, dt * 2); if (D.t % 0.5 < dt && u < 1) { Pools.splash(D.x - 100 + Math.random() * 230, Pools.list[5], 0.9); } if (!D.g2 && u > 0.2) { D.g2 = true; Sfx.play('byGlub'); } D.stone = clamp((D.t - 2.2) / 1, 0, 1); if (D.stone >= 1 && !D.s2) { D.s2 = true; Sfx.play('byClang'); FX.word('Set like stone!', D.x, D.y - 230, '#e8ebf2', 22); FX.glint && FX.glint(D.x + 60, D.y - 180); } }
  },

  // ---------- the golden roof
  roofStep(st, dt, i) {
    const R = st.roof, m = R.m, c = st.cab; if (R.done) return; if (!R.on) { if (Math.abs(c.x - (m.x + m.w / 2)) < 20) { R.on = true; R.y = m.y; R.vy = 0; R.lx = c.x; Sfx.play('byClang'); c.v = 0; R.dx = 0; } return; }
    const want = (i.down ? 1 : 0) - (i.jump ? 1 : 0), H0 = BY.hall, cx = (H0[0] + H0[1] + 1) / 2 * T, w = 148; R.vy += clamp(want * 190 - R.vy, -1000 * dt, 1000 * dt); let ny = clamp(R.y + R.vy * dt, 6.6 * T, BY.gy - 89), x = c.x; const over = x + w > H0[0] * T && x - w < (H0[1] + 1) * T, floor = H0[2] * T - 89;
    if (over && ny > floor + 4 && R.y > floor + 6) { c.x = x = R.lx; if (Math.abs(c.v) > 40) { Sfx.play('byClang'); Cam.kick(5, 0); } c.v = -c.v * 0.3; } if (over && ny >= floor && R.y <= floor + 6) { ny = floor; if (Math.abs(x - cx) < 26) { R.done = 1; c.v = 0; x = cx; Sfx.play('byThud'); Sfx.play('roundWin'); fxShake(0.4); for (let k = 0; k < 10; k++) FX.dust((H0[0] + k) * T, H0[2] * T, k < 5 ? -1 : 1, 3); FX.word('It fits!', cx, floor - 70, '#ffe08a', 34); for (const p of G.players) p.mood = 'happy'; } }
    R.lx = x; R.y = ny; Movers.to(m, x - m.w / 2, ny);
  },

  pre(dt) { const st = G.mst; this.craneStep(st, dt); this.digStep(st, dt); if (st.roof.done) this.endStep(st, dt); },
  endStep(st, dt) { const R = st.roof, was = R.done; R.done += dt; st.fire -= dt; if (st.fire <= 0) { st.fire = 0.22; const V = Cam.view(), x = V.x + (0.1 + Math.random() * 0.8) * V.w, y = V.y + (0.1 + Math.random() * 0.35) * V.h, c = BlockKit.cols[Math.random() * 8 | 0]; FX.sparks(x, y, 34, [c, '#ffffff'], null, 0, 380); FX.ring(x, y, 90, c, 4, 0.5); Lumen.flash && Lumen.flash(c, 0.1); Sfx.play('byFire'); } for (const p of G.players) heroPose(p.id, 'cheer'); if (was < 1.4 && R.done >= 1.4) { const c = (BY.hall[0] + BY.hall[1] + 1) / 2 * T; confetti(c - 60, 6 * T); confetti(c + 60, 6 * T); } if (R.done > 3.9) levelClear(); },
  step(dt) {
    const st = G.mst, r = this.run, x = this.mid(r) / T; st.t += dt; Pickups.step(); this.fallStep(st, dt); this.hammerStep(st, dt); this.nibStep(st, dt); if (x > 92 && x < 146) this.ballStep(st, dt); this.gateStep(st, dt); if (st.flat) { st.flat.t -= dt; if (st.flat.t <= 0) st.flat = null; }
    Pools.step({ onIn: (p, q) => { if (p.id) return; Pools.splash(this.mid(p), q, 1.3); if (q.kind === 'concrete') FX.word('Splorch!', this.mid(p), q.y - 34, '#e8ebf2', 22); kill(p); } }); if (G.mode !== 'play') return;
    const part = !st.cab.in ? 0 : st.part < 1 ? 1 : st.part; if (part !== st.part) { st.part = part; HUD.chapter('Wet Concrete', 'Drop bricks to make a way across'); }
    if (r.alive && r.grounded) {
      if (st.part === 1 && x > 62) { st.part = 2; HUD.chapter('The Big Wall', 'Build steps, and mind the nibblers'); Cam.show(60 * T, 2 * T, 36 * T, 20 * T, 2); }
      if (st.part === 2 && x > 97) { st.part = 3; HUD.chapter('The Wrecking Ball', 'Wait behind the bricks. When the ball bounces off, hop over!'); Cam.show(98 * T, 2 * T, 34 * T, 19 * T, 2.2); }
      if (st.part === 3 && x > 143) { st.part = 4; st.zone = 'bucket'; HUD.chapter('The Bucket', 'Lower it, hop in, hold on'); setJobs(['rider', 'lifter']); }
      if (st.part === 4 && x > 191.6 && !st.bucket.m.on[0]) { st.part = 5; st.zone = 'blocks'; st.bucket.on = false; st.bucket.m.off = true; st.wait = 0.2; setJobs(null); HUD.chapter('Chomper!', 'Run! Bricks on its head slow it down'); Lumen.look({ dayCol: '#ffe2c0', sunCol: '#ffd08a', lightTint: '#ffe6c4', shadowTint: '#3a2350' }); }
      if (st.part === 5 && st.dig.mode === 'sink' && st.dig.t > 3) { st.part = 6; st.zone = 'roof'; st.roof.m.off = false; HUD.chapter('Topping Out', 'Fly the golden roof to the top'); setJobs(['rider', 'lifter']); }
    }
    st.eve = approach(st.eve, st.part >= 6 ? 1 : st.part >= 5 ? 0.55 : 0, dt * 0.16); if (!st.roof.done) r.mood = st.part === 5 && st.dig.mode !== 'sink' ? 'scared' : null; this.drv.mood = st.dig.mode === 'rise' ? 'wow' : null;
  },
  // back on firm ground: never inside a brick, never next to the digger
  onRespawn(p) {
    if (p.id) return; const st = G.mst, D = st.dig;
    // the bricks they last stood on are gone (or they were down in the concrete): the nearest place that still holds them
    const row = c => { let y = 2; while (y < 27 && !this.solid(c, y)) y++; return y <= BY.g + 1 ? y : 0; }, c = Math.floor(this.mid(p) / T);
    if (this.feet(p) > (BY.g + 1) * T + 4 || !row(Math.floor(p.x / T)) && !row(Math.floor((p.x + p.w - 0.1) / T))) for (let k = 0; k < 40; k++) { const q = [c - k, c + k].find(row); if (q === undefined) continue; p.x = (q + 0.5) * T - p.w / 2; p.y = row(q) * T - p.h; G.safe[0] = { x: p.x, y: p.y }; if (D.mode === 'chase') D.x = Math.max(187 * T, Math.min(D.x, p.x - 135 - 9 * T)); break; }
    for (let k = 0; k < 14; k++) { const c0 = Math.floor(p.x / T), c1 = Math.floor((p.x + p.w - 0.1) / T), a = Math.floor(p.y / T), b = Math.floor((p.y + p.h - 0.1) / T); let bad = false; for (let y = a; y <= b; y++) for (let x = c0; x <= c1; x++) if (this.solid(x, y)) bad = true; if (!bad) break; p.y = a * T - p.h; }
  },

  // ---------- drawing
  sprite(k, w, h, ox, oy, f) { return artSprite('by2' + k, w, h, ox, oy, f, Math.max(1.01, Cam.cfg.zoom)); },
  place(s, x, y, a = 0, sx = 1, sy = 1) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(s, 0, 0); ctx.restore(); },
  cellPic(col, m) { return this.sprite('c' + col + m, 32, 38, 1, 7, c => BYart.cell(c, col, m)); },
  pieceAt(cells, col, x, y, al = 1) { const has = (a, b) => cells.some(c => c[0] === a && c[1] === b); ctx.globalAlpha = al; for (const [a, b] of [...cells].sort((p, q) => q[1] - p[1])) blitSprite(this.cellPic(col, (has(a, b - 1) ? 1 : 0) | (has(a + 1, b) ? 2 : 0) | (has(a, b + 1) ? 4 : 0) | (has(a - 1, b) ? 8 : 0)), x + a * T, y + b * T); ctx.globalAlpha = 1; },
  back() { Props.draw('back'); },
  draw() {
    const st = G.mst, t = G.clock, c = st.cab, V = Cam.view(), art = BYart; Props.draw('mid');
    // the second crane's balls
    if (Cam.see(121 * T, 10 * T, 900)) for (const b of st.balls) { const py = 2 * T, L = Math.hypot(b.x - b.x0, b.y - py) || 1; ctx.strokeStyle = '#33364a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(b.x0, py); ctx.lineTo(b.x, b.y - 40); ctx.stroke(); ctx.strokeStyle = '#a9b1c8'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(b.x0, py); ctx.lineTo(b.x, b.y - 40); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = 'rgba(30,24,50,0.22)'; ctx.beginPath(); ctx.ellipse(b.x, BY.gy - 1, Math.max(8, 44 - (BY.gy - b.y) * 0.08), 6, 0, 0, 6.3); ctx.fill(); const dz = b.dizzy > 0; this.place(this.sprite(dz ? 'ballDz' : 'ball', 96, 110, 48, 58, q => art.ball(q, BY.ballR, dz)), b.x, b.y, -(b.a || 0) * 0.8, 1 + b.hot * 0.08, 1 - b.hot * 0.08);
      if (dz) for (let i = 0; i < 3; i++) { const a = G.time * 5 + i * 2.09; ctx.save(); ctx.translate(b.x + Math.cos(a) * 46, b.y - 50 + Math.sin(a) * 10); ctx.scale(0.8, 0.8); PICKUP_ART.star(ctx, G.time); ctx.restore(); } }
    // Chomper comes behind the bricks
    this.drawDigger(st, t);
    // the bricks
    const g = G.level.grid; for (let y = Math.min(26, Math.ceil((V.y + V.h) / T)); y >= Math.max(0, Math.floor(V.y / T) - 1); y--) for (let x = Math.max(0, Math.floor(V.x / T)); x <= Math.min(311, Math.ceil((V.x + V.w) / T)); x++) { const q = st.cell[this.key(x, y)]; if (!q) continue; const dx = q.shake ? Math.sin(t * 70) * 2 * q.shake * 4 : 0; blitSprite(this.cellPic(q.col, q.m), x * T + dx, y * T + q.off); if (q.hp < 2) drawCrack(x * T + dx, y * T + q.off); }
    for (const q of st.fall) { this.pieceAt(q.cells, q.col, q.x * T, q.y); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; for (const [a, b] of q.cells) if (!q.cells.some(z => z[0] === a && z[1] === b - 1)) for (const o of [8, 22]) { ctx.beginPath(); ctx.moveTo((q.x + a) * T + o, q.y + b * T - 8); ctx.lineTo((q.x + a) * T + o, q.y + b * T - 8 - Math.min(60, q.v * 0.07)); ctx.stroke(); } }
    // the shutter and its button
    if (st.gate < 1 && Cam.see(174 * T, 11 * T, 300)) { const [x, y0, y1] = BY.shutter, h = (y1 - y0) * T; ctx.save(); ctx.beginPath(); ctx.rect(x * T - 4, y0 * T - 4, 68, h + 4); ctx.clip(); blitSprite(this.sprite('shut', 64, h + 6, 2, 2, q => art.shutter(q, h)), x * T, y0 * T + h * st.gate); ctx.restore(); }
    if (Cam.see(168.5 * T, 17 * T, 100)) blitSprite(this.sprite('btn' + (st.pressed ? 1 : 0), 50, 30, 25, 26, q => art.button(q, st.pressed)), 168.5 * T, BY.plinth[2] * T);
    for (const n of st.nibs) { ctx.save(); ctx.translate(n.x, n.y); art.nib(ctx, n.t, n.bite > 0 ? Math.abs(Math.sin(n.t * 18)) : 0.2); ctx.restore(); }
    Pools.draw(); Pickups.draw();
    // rail, trolley, cable, cabin
    const w = 480; for (let i = Math.floor(V.x / w); i <= Math.floor((V.x + V.w) / w); i++) blitSprite(this.sprite('rail', w + 4, 40, 2, 20, q => art.rail(q, w)), i * w, BY.rail);
    this.drawCrane(st, t); if (st.flat) { const p = this.run, q = st.flat; ctx.fillStyle = PCOL[0]; ctx.strokeStyle = '#7a2412'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(q.x, q.y - 4, 24, 4.5, 0, 0, 6.3); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(q.x + s * 7, q.y - 5, 4.6, 2.4, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#1b1e33'; circle(q.x + s * 7, q.y - 5, 1.4); ctx.fill(); } }
  },
  drawCrane(st, t) {
    const c = st.cab, art = BYart; const x = c.x, y = c.y; blitSprite(this.sprite('trol', 80, 40, 40, 24, q => art.trolley(q)), x, BY.rail + 6);
    ctx.fillStyle = '#5c6484'; ctx.fillRect(x - 6, BY.rail + 10, 12, Math.max(0, y - 84 - BY.rail)); ctx.fillStyle = '#a9b1c8'; ctx.fillRect(x - 4, BY.rail + 10, 3, Math.max(0, y - 84 - BY.rail)); blitSprite(this.sprite('cabB', 96, 100, 48, 86, q => art.cab(q, false)), x, y);
    const q = st.piece, bk = st.bucket, rf = st.roof;
    if (q && c.up >= 1) {
      // where it will land
      const xs = q.cells.map(z => z[0]), ys = q.cells.map(z => z[1]), r = this.run, bad = q.row !== null && q.row !== undefined && r.alive && q.cells.some(([a, b]) => rectHit(r, (q.x + a) * T + 4, (q.row + b) * T + 4, T - 8, T - 8)); if (q.fit) { const x0 = (q.x + Math.min(...xs)) * T, x1 = (q.x + Math.max(...xs) + 1) * T, y1 = (q.row + Math.max(...ys) + 1) * T; const gr = ctx.createLinearGradient(0, y + 90, 0, y1); gr.addColorStop(0, bad ? 'rgba(255,90,90,0)' : 'rgba(255,255,255,0)'); gr.addColorStop(1, bad ? 'rgba(255,70,70,0.34)' : 'rgba(255,255,255,0.26)'); ctx.fillStyle = gr; ctx.fillRect(x0, y + 90, x1 - x0, Math.max(0, y1 - y - 90)); ctx.save(); ctx.globalAlpha = 0.5 + 0.12 * Math.sin(t * 6); for (const [a, b] of q.cells) { ctx.fillStyle = bad ? '#ff5a5a' : q.col; rr((q.x + a) * T + 2, (q.row + b) * T + 2, T - 4, T - 4, 4); ctx.fill(); } ctx.globalAlpha = 1; ctx.strokeStyle = bad ? '#ff3a3a' : '#ffffff'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); for (const [a, b] of q.cells) ctx.strokeRect((q.x + a) * T + 3, (q.row + b) * T + 3, T - 6, T - 6); ctx.setLineDash([]); ctx.restore(); if (bad) { ctx.fillStyle = '#eb3c50'; circle(this.mid(r), r.y - 26, 11); ctx.fill(); text('!', this.mid(r), r.y - 25, 17, '#fff', 'center'); } }
      const e = q.a * q.a * (3 - 2 * q.a); ctx.save(); ctx.translate(x, y + 6); ctx.rotate(-c.sw); ctx.strokeStyle = '#33364a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 26 * e); ctx.stroke(); blitSprite(this.sprite('hook', 40, 30, 20, 12, z => art.hook(z)), 0, 30 * e); ctx.translate(0, 48 * e); ctx.scale(e, e); const w = (Math.min(...xs) + Math.max(...xs) + 1) / 2 * T, h = (Math.min(...ys) + Math.max(...ys) + 1) / 2 * T, th = (Math.max(...ys) - Math.min(...ys) + 1) * T / 2; ctx.translate(0, th); if (q.spin) ctx.rotate(-q.spin * 1.5708); if (q.no) ctx.translate(Math.sin(t * 60) * 4, 0); this.pieceAt(q.cells, q.col, -w, -h); ctx.restore();
    } else if (bk.on) this.drawBucket(st, false); else if (st.zone === 'roof') { ctx.strokeStyle = '#33364a'; ctx.lineWidth = 3; const m = rf.m, cx = m.x + m.w / 2; if (rf.on) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 10, y + 6); ctx.lineTo(cx + s * 70, m.y + 4); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 40); ctx.stroke(); blitSprite(this.sprite('hook', 40, 30, 20, 12, z => art.hook(z)), x, y + 40); } }
    if (Cam.see(rf.m.x + 80, rf.m.y, 400)) { const cx = rf.m.x + rf.m.w / 2; blitSprite(this.sprite('roof', 330, 100, 165, 6, z => art.roof(z, 240)), cx, rf.m.y); if (st.zone === 'roof') Lumen.lamp(cx, rf.m.y + 30, 190, '#ffd76a', 0.4); if (rf.done) { const u = clamp((rf.done - 1) * 3, 0, 1), h = 66 * u; ctx.fillStyle = '#5b4a52'; ctx.fillRect(cx + 40, rf.m.y - h, 4, h); if (u >= 1) { for (let i = 0; i < 12; i++) { ctx.fillStyle = i & 1 ? PCOL[0] : PCOL[1]; ctx.fillRect(cx + 44 + i * 4, rf.m.y - 64 + Math.sin(t * 6 + i * 0.55) * 3, 4.4, 28); } } } }
  },
  drawBucket(st, front) { const B = st.bucket, m = B.m, x = m.x + m.w / 2; if (!B.on) return; const e = B.k; if (!front) { ctx.strokeStyle = '#33364a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(st.cab.x, st.cab.y); ctx.lineTo(x, m.y - 92); ctx.moveTo(x, m.y - 92); ctx.lineTo(x - 56, m.y - 14); ctx.moveTo(x, m.y - 92); ctx.lineTo(x + 56, m.y - 14); ctx.stroke(); blitSprite(this.sprite('hook', 40, 30, 20, 12, z => BYart.hook(z)), x, m.y - 96); } ctx.globalAlpha = e; blitSprite(this.sprite('buck' + (front ? 1 : 0), 126, 64, 63, 48, z => BYart.bucket(z, front)), x, m.y); ctx.globalAlpha = 1; },
  drawDigger(st, t) {
    const D = st.dig; if (D.mode === 'under' || !Cam.see(D.x, D.y - 100, 340)) return; const art = BYart, move = D.mode === 'chase' && D.v > 8, bob = move ? Math.sin(t * 22) * 1.6 : 0, S = D.stone || 0; ctx.save(); if (D.mode === 'sink') { ctx.beginPath(); ctx.rect(D.x - 400, D.y - 400, 800, BY.gy + 34 - (D.y - 400)); ctx.clip(); }
    ctx.translate(D.x, D.y + bob); const open = D.stun > 0 ? 0.32 : D.jaw * 0.5 + (move ? 0.12 + 0.08 * Math.sin(t * 9) : 0.1); const body = k => { this.place(this.sprite('jaw' + k, 180, 90, 20, 40, c => art.jaw(c, k)), 22, -88, open + 0.02); blitSprite(this.sprite('dig' + k, 312, 250, 136, 232, c => art.digger(c, k)), 0, 0); }; if (S < 1) body(0); if (S > 0) { ctx.globalAlpha = S; body(1); ctx.globalAlpha = 1; }
    if (S < 1) { blitSprite(this.sprite('tread', 230, 70, 154, 62, c => art.tread(c)), 0, 0); ctx.strokeStyle = '#8b92b0'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.fillStyle = '#767e9e'; circle(-122 + i * 32.6, -28, 13); ctx.fill(); ctx.fillStyle = '#c9cfdd'; circle(-122 + i * 32.6, -28, 5); ctx.fill(); const a = D.x * 0.06 + i; ctx.beginPath(); ctx.moveTo(-122 + i * 32.6, -28); ctx.lineTo(-122 + i * 32.6 + Math.cos(a) * 12, -28 + Math.sin(a) * 12); ctx.stroke(); } ctx.fillStyle = '#11131f'; for (let i = 0; i < 12; i++) { const u = ((i * 18 + D.x) % 216 + 216) % 216; rr(-150 + u, -4, 9, 5, 1.5); ctx.fill(); rr(66 - u, -61, 9, 5, 1.5); ctx.fill(); } }
    // the eyes are headlamps
    for (const [ex, k] of [[58, 1], [98, 0.82]]) { ctx.fillStyle = S > 0.5 ? '#8b90a0' : '#4a1a10'; circle(ex, -178, 19 * k); ctx.fill(); ctx.fillStyle = S > 0.5 ? '#c3c7d0' : '#fff6c8'; circle(ex, -178, 15 * k); ctx.fill(); if (D.stun > 0) { ctx.strokeStyle = '#4a1a10'; ctx.lineWidth = 3; for (const q of [0.78, 2.36]) { ctx.beginPath(); ctx.moveTo(ex - Math.cos(q) * 9, -178 - Math.sin(q) * 9); ctx.lineTo(ex + Math.cos(q) * 9, -178 + Math.sin(q) * 9); ctx.stroke(); } } else { const up = D.mode === 'sink'; ctx.fillStyle = S > 0.5 ? '#8b90a0' : '#1b1e33'; circle(ex + (up ? 0 : 5), -178 + (up ? -4 : 3), 6.4 * k); ctx.fill(); if (!up) { ctx.strokeStyle = '#4a1a10'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex - 18, -198 + (k < 1 ? 14 : -2)); ctx.lineTo(ex + 14, -196 + (k < 1 ? -2 : 10)); ctx.stroke(); } if (S < 0.5) Lumen.lamp(D.x + ex, D.y - 178, 130, '#ffe9a0', 0.8); } }
    if (D.stun > 0) for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.57; ctx.save(); ctx.translate(70 + Math.cos(a) * 62, -226 + Math.sin(a) * 12); PICKUP_ART.star(ctx, t); ctx.restore(); } ctx.restore();
  },
  drawTop() {
    const st = G.mst, c = st.cab, p = this.run; blitSprite(this.sprite('cabF', 96, 100, 48, 86, q => BYart.cab(q, true)), c.x, c.y); if (st.bucket.on) this.drawBucket(st, true); Props.draw('front');
    // the next brick waits on the cabin's roof
    if (st.zone === 'blocks' && c.up >= 1) { const k = BY.kinds[st.next], xs = k[0].map(q => q[0]), ys = k[0].map(q => q[1]); ctx.save(); ctx.translate(c.x + 66, c.y - 44); ctx.fillStyle = 'rgba(28,32,48,0.78)'; rr(-21, -22, 42, 38, 8); ctx.fill(); ctx.scale(0.3, 0.3); this.pieceAt(k[0], k[2], -(Math.min(...xs) + Math.max(...xs) + 1) / 2 * T, -(Math.min(...ys) + Math.max(...ys) + 1) / 2 * T - 8); ctx.restore(); }
    // the hammer
    if (p.alive && st.ham > 0) { const a = -1.9 + (1 - st.ham) * 2.7; ctx.save(); ctx.translate(this.mid(p) + p.face * 8, p.y + 12); ctx.scale(p.face, 1); ctx.rotate(a + 1.57); ctx.fillStyle = '#8a5a35'; rr(-2, -24, 4, 26, 2); ctx.fill(); ctx.fillStyle = '#7a1c22'; rr(-9, -34, 18, 13, 3); ctx.fill(); ctx.fillStyle = '#ff5a5a'; rr(-8, -33, 16, 10, 3); ctx.fill(); ctx.restore(); }
  },
  hud() {
    const st = G.mst, r = this.run, c = st.cab; HUD.count(0, q => PICKUP_ART.bolt(q, 0), Pickups.got, Pickups.total);
    if (!c.in) HUD.point(c.x, c.y - 92, { id: 1 }); if (st.zone === 'bucket') { const B = st.bucket; if (!B.m.on[0] && this.mid(r) < 151 * T && B.on) HUD.point(B.x, B.y - 50, { id: 0 }); if (!st.pressed && this.mid(r) > 151 * T) HUD.point(168.5 * T, BY.plinth[2] * T - 26, { id: 0 }); if (this.mid(r) > 176 * T && this.mid(r) < 191 * T) HUD.point(193 * T, BY.gy - 20, {}); }
    if (st.zone === 'roof' && !st.roof.done) { if (!st.roof.on) HUD.point(st.roof.m.x + 80, st.roof.m.y - 14, { id: 1 }); else HUD.point((BY.hall[0] + BY.hall[1] + 1) / 2 * T, BY.hall[2] * T - 20, {}); }
  },
};
LEVELS.find(l => l.name === 'Brick by Brick').jobs.rider = { title: 'Rider', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump', howTo: ['Hop on and hold on'] };
LEVELS.find(l => l.name === 'Brick by Brick').jobs.lifter = { title: 'Crane driver', legend: '<kbd>A</kbd><kbd>D</kbd> drive <kbd>W</kbd> up <kbd>S</kbd> down', howTo: ['Fly your partner across'] };

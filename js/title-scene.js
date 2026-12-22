/* Pip & Bo - The view over the worlds: the living picture behind the title and the menus (Dec 2026).

   Pip and Bo stand on their hill and look out over the places the game goes to: the castle, the floating tower, the bay
   with the pirate ship and the lighthouse, the fair, the volcano, the desert and the snow. One day goes by in DAY seconds:
   morning, noon, sunset, and a night with lit windows, a camp fire and fireworks over the fair.
   On the world map the hill sinks away and the view travels along, a stretch further for every page and world.

   render() (js/render.js) hands the whole frame to TitleScene.render(dt) while G.mode is 'title'. The land is painted once
   into wide pictures (near ones wider, so they slide faster); what moves is drawn live, on the same land coordinates.
     TitleScene.go(pan, up)     where the view should be: pan 0..1 along the land, up 1 = without the hill in front
     TitleScene.mirror(cv)      a copy that covers any shape of box (a phone held upright; see mountPreviews)
   Light: with Lumen on, sun shafts, bloom and the glow of the fire come on top (TitleScene.light, js/lumen.js look()). */
'use strict';

const tsLerp = (a, b, k) => a + (b - a) * k;

const TitleScene = {
  DAY: 104, t: 9, pan: 0.3, up: 0, _pan: 0.3, _up: 0, mx: 0, my: 0, _mx: 0, _my: 0, L: null, key: '', fw: [], light: null,
  go(pan, up) { this._pan = clamp(pan, 0, 1); this._up = up; },

  // ----- the time of day. at: when it is fully that time; tint: what the land is multiplied by; n: how lit the windows are
  times: [
    { at: 8, sky: 0, tint: [255, 238, 214], n: 0 }, { at: 30, sky: 1, tint: [255, 255, 252], n: 0 }, { at: 50, sky: 2, tint: [255, 184, 142], n: 0.45 },
    { at: 66, sky: 3, tint: [98, 112, 196], n: 1 }, { at: 92, sky: 3, tint: [98, 112, 196], n: 1 },
  ],
  skies: [
    { seed: 3, stops: [[0, '#4f9ad8'], [0.36, '#9ccfe6'], [0.62, '#ffe3b4'], [0.8, '#ffc9a0']] },
    { seed: 3, stops: [[0, '#2f7fd6'], [0.45, '#7cc4ee'], [0.78, '#d9f0f2']] },
    { seed: 3, stops: [[0, '#3b3a86'], [0.3, '#a0559a'], [0.52, '#f07f6c'], [0.72, '#ffc37a']] },
    { seed: 3, stops: [[0, '#0b1236'], [0.45, '#22306e'], [0.8, '#4a5a9c']], stars: 230, streaks: 0 },
  ],
  now() {
    const T = this.times, u = this.t % this.DAY; let i = T.length - 1; for (let k = 0; k < T.length; k++) if (u >= T[k].at) i = k;
    const a = T[i], b = T[(i + 1) % T.length], len = (b.at - a.at + this.DAY) % this.DAY, k0 = ((u - a.at + this.DAY) % this.DAY) / len, k = clamp((k0 - 0.45) / 0.55, 0, 1), s = k * k * (3 - 2 * k);
    return { u, a: a.sky, b: b.sky, k: s, tint: a.tint.map((v, j) => Math.round(tsLerp(v, b.tint[j], s))), n: tsLerp(a.n, b.n, s) };
  },

  // ----- painting: every layer w px wide, 540 high
  W1: 1240, W2: 1460, W3: 1760,
  far(x) { return 352 + Math.sin(x * 0.0072 + 0.6) * 15 + Math.sin(x * 0.019) * 6; },
  // the near hills: high at the left, down into the bay, up again under the fair, and out into the dunes
  near(x) {
    const bump = (m, w, h) => h * Math.exp(-(((x - m) / w) ** 2));
    return 470 - bump(260, 230, 46) + bump(720, 135, 130) - bump(1090, 170, 64) - bump(1560, 230, 42) + Math.sin(x * 0.021) * 4;
  },
  pic(w, h, paint) { const s = this.sc, cv = document.createElement('canvas'); cv.width = Math.ceil(w * s); cv.height = Math.ceil(h * s); const c = cv.getContext('2d'); c.scale(s, s); paint(c); return cv; },
  build() {
    const s = Math.max(1, Math.min(2.5, canvas.width / W)), key = canvas.width + 'x' + canvas.height; if (this.L && this.key === key) return this.L;
    this.key = key; this.sc = s;
    const L = this.L = { sky: this.skies.map(o => this.pic(W, H, c => Brush.sky(c, W, H, o.stops, o))) };
    L.clouds = [[-60, 168, 270, 5], [250, 92, 170, 11], [520, 176, 230, 21], [820, 84, 150, 8], [1010, 196, 280, 31], [1330, 128, 200, 14]].map(([x, y, w, q]) => ({ x, y, w, cv: this.pic(w * 1.3, w * 0.64, c => Brush.cloud(c, w * 0.65, w * 0.6, w, { lite: '#ffffff', mid: '#eef4fb', dark: '#b9cbe2' }, q)) }));
    L.range = this.pic(this.W1, H, c => this.paintRange(c)); L.land = this.pic(this.W2, H, c => this.paintLand(c)); L.hills = this.pic(this.W3, H, c => this.paintHills(c));
    L.isle = this.pic(190, 250, c => this.paintIsle(c)); L.ship = this.pic(130, 120, c => this.paintShip(c)); L.balloons = [['#e8503e', '#fff0cf', '#3f7fd0'], ['#3f8fd8', '#ffe08a', '#e8503e'], ['#7a56b8', '#ffd166', '#5fb98a']].map(p => this.pic(70, 104, c => this.paintBalloon(c, p)));
    L.front = this.pic(W + 80, H + 40, c => this.paintFront(c)); L.leaves = [0, 1].map(k => Brush.blur(this.pic(330, 210, c => this.paintLeaves(c, k)), 1.6 * s));
    L.sun = this.glowPic('#fff3c4', 0.95); L.off = document.createElement('canvas'); L.off.width = canvas.width; L.off.height = canvas.height; L.glow = {};
    return L;
  },
  glowPic(col, a = 1) { return this.pic(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, Brush.a(col, a)); g.addColorStop(0.3, Brush.a(col, a * 0.42)); g.addColorStop(1, Brush.a(col, 0)); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }); },

  paintRange(c) {
    const w = this.W1;
    Brush.range(c, w, H, { base: 392, amp: 190, n: 8, col: '#9db4d6', lite: '#c6d8ee', dark: '#7f97c0', haze: '#cfe0ec', snow: '#ffffff', seed: 14, fill: false });
    // the volcano
    const vx = 830, vy = 214, R = Brush.rng(8), side = (s, k) => [vx + s * (26 + k * 150 + Math.sin(k * 9 + s) * 5), vy + Math.pow(k, 0.86) * 200], P = [];
    for (let i = 10; i >= 0; i--) P.push(side(-1, i / 10)); for (let i = 0; i <= 10; i++) P.push(side(1, i / 10));
    const path = () => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
    let g = c.createLinearGradient(vx - 130, 0, vx + 130, 0); g.addColorStop(0, '#5d5480'); g.addColorStop(0.55, '#85759c'); g.addColorStop(1, '#a893ae'); path(); c.fillStyle = g; c.fill(); c.save(); path(); c.clip();
    for (let i = 0; i < 26; i++) { const k = R(0.05, 0.9), q = R(-1, 1), x = vx + q * (30 + k * 140), y = vy + k * 190; c.strokeStyle = Brush.a(q > 0 ? '#c9b4c4' : '#463f68', 0.4); c.lineWidth = R(2, 6); c.beginPath(); c.moveTo(x, y); c.lineTo(x + q * 16, y + R(18, 44)); c.stroke(); }
    for (const [dx, l, b] of [[-15, 96, -20], [3, 142, 12], [17, 70, 22]]) for (const [lw, col] of [[8, '#d9482e'], [4.4, '#ff8f3a'], [1.8, '#ffe08a']]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(vx + dx, vy - 4); c.bezierCurveTo(vx + dx + b * 0.2, vy + l * 0.3, vx + dx + b * 1.5, vy + l * 0.5, vx + dx + b, vy + l); c.stroke(); }
    c.restore(); c.fillStyle = '#ff9a45'; c.beginPath(); c.ellipse(vx, vy, 26, 5, 0, 0, 6.3); c.fill(); c.fillStyle = '#ffe9a0'; c.beginPath(); c.ellipse(vx, vy + 0.6, 17, 2.8, 0, 0, 6.3); c.fill();
    g = c.createLinearGradient(0, 320, 0, 400); g.addColorStop(0, 'rgba(207,224,236,0)'); g.addColorStop(1, 'rgba(207,224,236,0.95)'); c.fillStyle = g; c.globalCompositeOperation = 'source-atop'; c.fillRect(0, 320, w, 80); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#cfe0ec'; c.fillRect(0, 399, w, 141);
  },
  lights: { land: [], hills: [] },
  lit(layer, x, y, r = 14, col = '#ffd27a') { this.lights[layer].push([x, y, r, col]); },

  paintLand(c) {
    const w = this.W2, f = x => this.far(x), R = Brush.rng(23); this.lights.land = [];
    // two rows of country behind each other, woods on them, then the sea in front
    const back = x => f(x) - 16 + Math.sin(x * 0.013) * 9;
    Brush.hill(c, w, H, back, { top: '#9ccfae', bot: '#7fb99c', tex: '', seed: 4 });
    for (let x = 8; x < w; x += R(9, 26)) Brush.tree(c, x, back(x) + R(1, 6), R(15, 26), { leaf: R.pick(['#7fbd97', '#74b08f', '#8fc79a']), trunk: '#7a6a66' }, Math.round(x), R.pick(['pine', 'oak', 'poplar']));
    Brush.hill(c, w, H, f, { top: '#8fcf78', bot: '#5fa866', tex: 'field', seed: 6 });
    // fields in strips on the slopes
    for (const [x, y, l, col] of [[500, 384, 96, '#e9d06a'], [650, 380, 80, '#c8dc7a'], [150, 384, 100, '#b9da79'], [1010, 380, 110, '#e2b95e']]) { c.save(); c.translate(x, y); c.transform(1, -0.08, -0.7, 1, 0, 0); c.fillStyle = col; rrOn(c, 0, 0, l, 24, 3); c.fill(); c.strokeStyle = Brush.a(Brush.dark(col, 0.35), 0.5); c.lineWidth = 1.1; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(3, i * 4); c.lineTo(l - 3, i * 4); c.stroke(); } c.restore(); }
    for (let i = 0; i < 74; i++) { const x = R(0, w); if (Math.abs(x - 392) < 92 || Math.abs(x - 625) < 66) continue; Brush.tree(c, x, f(x) + R(4, 34), R(20, 38), { leaf: R.pick(['#57a552', '#6ab558', '#4a9654', '#7fc061']) }, i + 60, R.pick(['oak', 'pine', 'pine', 'poplar', 'birch'])); }
    this.castle(c, 392, f(392) + 14);
    // a village with a windmill
    for (const [x, d, s, roof] of [[596, 22, 32, '#c9563f'], [634, 14, 28, '#4f77b8'], [666, 28, 34, '#d98a3a'], [980, 18, 30, '#c9563f'], [1012, 27, 34, '#8a5ab0']]) { Brush.house(c, x, f(x) + d, s, { roof }, x); this.lit('land', x - s * 0.24, f(x) + d - s * 0.3, 12); this.lit('land', x + s * 0.24, f(x) + d - s * 0.3, 12); }
    Brush.windmill(c, 552, f(552) + 16, 58, {}, 99);
    // far to the right: the rocket on its pad, with the control dome
    { const x = 1300, y = f(1300) + 10; for (const i of [-1, 1]) Brush.beam(c, x + i * 15 + 14, y, x + i * 6 + 14, y - 74, 3, '#8b93a8'); for (let i = 0; i < 6; i++) Brush.beam(c, x + 3, y - 8 - i * 12, x + 26, y - 14 - i * 12, 2, '#a9b1c4'); this.rocket(c, x - 4, y - 2, 1); c.fillStyle = '#dfe6ef'; c.beginPath(); c.arc(x - 66, y + 2, 24, Math.PI, 0); c.fill(); c.fillStyle = '#9fb4cc'; c.beginPath(); c.arc(x - 66, y + 2, 24, -1.2, 0); c.lineTo(x - 66, y + 2); c.fill(); c.fillStyle = '#6fd0e8'; for (let i = 0; i < 3; i++) { rrOn(c, x - 82 + i * 12, y - 9, 8, 5, 2); c.fill(); } this.lit('land', x - 66, y - 7, 26, '#8fe4ff'); }
    // the bay
    const sea = c.createLinearGradient(0, 404, 0, H); sea.addColorStop(0, '#8fd6e4'); sea.addColorStop(0.25, '#4fb3d2'); sea.addColorStop(1, '#2b7fae');
    c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= w; x += 8) c.lineTo(x, 408 + Math.sin(x * 0.02) * 4 + Math.sin(x * 0.0065 + 2) * 6); c.lineTo(w, H); c.closePath(); c.fillStyle = sea; c.fill(); c.strokeStyle = '#f6efcf'; c.lineWidth = 4; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.4; c.beginPath(); for (let x = 0; x <= w; x += 8) c.lineTo(x, 412.5 + Math.sin(x * 0.02) * 4 + Math.sin(x * 0.0065 + 2) * 6); c.stroke();
    for (let i = 0; i < 260; i++) { const y = 416 + Math.pow(R(), 1.4) * 116, x = R(0, w), l = 5 + (y - 410) * 0.13; c.strokeStyle = R() < 0.6 ? 'rgba(255,255,255,0.32)' : 'rgba(20,90,140,0.3)'; c.lineWidth = 1 + (y - 410) * 0.008; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 1.6, x + l, y); c.stroke(); }
    // the lighthouse on its rock
    { const x = 842, y = 436; Brush.rock(c, x - 12, y + 9, 34, { stone: '#8d8796' }, 3); Brush.rock(c, x + 14, y + 8, 30, { stone: '#7e7a8c' }, 5); for (let i = 0; i < 5; i++) { const a = 9 - i * 1.1, b = 9 - (i + 1) * 1.1, y0 = y - i * 13, g = c.createLinearGradient(x - 9, 0, x + 9, 0), col = i & 1 ? '#fff4e2' : '#e0503f'; g.addColorStop(0, Brush.dark(col, 0.34)); g.addColorStop(0.7, col); c.fillStyle = g; c.beginPath(); c.moveTo(x - a, y0); c.lineTo(x + a, y0); c.lineTo(x + b, y0 - 13); c.lineTo(x - b, y0 - 13); c.fill(); }
      c.fillStyle = '#3b3f55'; c.fillRect(x - 7, y - 68, 14, 3); c.fillStyle = '#ffe9a0'; c.fillRect(x - 4, y - 76, 8, 8); c.fillStyle = '#c9402f'; c.beginPath(); c.moveTo(x - 7, y - 76); c.lineTo(x, y - 85); c.lineTo(x + 7, y - 76); c.fill(); }
  },
  castle(c, x, y) {
    const wall = '#c9bccb', roof = '#4f6fc0';
    c.fillStyle = '#79b765'; c.beginPath(); c.ellipse(x, y + 6, 120, 30, 0, Math.PI, 0); c.fill();
    const T2 = [[-62, 92, 0], [58, 98, 0], [-30, 128, 0], [30, 136, 0], [0, 172, 0]]; T2.sort((a, b) => b[1] - a[1]);
    for (const [dx, s] of T2) { Brush.tower(c, x + dx, y - 6, s, { wall, roof: dx === 0 ? '#d9563f' : roof, glass: '#ffe08a' }, dx + 90); this.lit('land', x + dx, y - 6 - s * 0.51, s * 0.16); this.lit('land', x + dx, y - 6 - s * 0.26, s * 0.14); c.strokeStyle = '#6b5a55'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + dx, y - 6 - s * 1.05); c.lineTo(x + dx, y - 6 - s * 1.18); c.stroke(); }
    Brush.stones(c, x - 78, y - 34, 156, 38, wall, 5, { row: 8 }); c.fillStyle = Brush.dark(wall, 0.12); for (let i = 0; i < 11; i++) c.fillRect(x - 78 + i * 14.6, y - 41, 9, 8); c.fillStyle = Brush.a('#3a2f55', 0.16); c.fillRect(x - 78, y - 34, 60, 38);
    c.fillStyle = '#4a3a3a'; c.beginPath(); c.moveTo(x - 11, y + 4); c.lineTo(x - 11, y - 14); c.arc(x, y - 14, 11, Math.PI, 0); c.lineTo(x + 11, y + 4); c.fill(); c.strokeStyle = '#8a6a4a'; c.lineWidth = 1.4; for (const i of [-6, 0, 6]) { c.beginPath(); c.moveTo(x + i, y + 4); c.lineTo(x + i, y - 20); c.stroke(); }
    this.lit('land', x, y - 8, 26);
    c.strokeStyle = '#ecd9a4'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 6); c.bezierCurveTo(x - 6, y + 22, x + 70, y + 20, x + 60, y + 44); c.stroke();
  },
  rocket(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#d9483a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 7, -20); c.quadraticCurveTo(s * 17, -12, s * 15, 0); c.lineTo(s * 6, -6); c.fill(); } const g = c.createLinearGradient(-10, 0, 10, 0); g.addColorStop(0, '#a9b4cc'); g.addColorStop(0.65, '#ffffff'); c.fillStyle = g; c.beginPath(); c.moveTo(-8, -4); c.bezierCurveTo(-13, -34, -7, -52, 0, -64); c.bezierCurveTo(7, -52, 13, -34, 8, -4); c.closePath(); c.fill(); c.fillStyle = '#d9483a'; c.beginPath(); c.moveTo(-6.6, -50); c.quadraticCurveTo(-3, -60, 0, -64); c.quadraticCurveTo(3, -60, 6.6, -50); c.fill(); c.fillStyle = '#2f5f9c'; circleOn(c, 0, -36, 4.6); c.fill(); c.fillStyle = '#9fe0ff'; circleOn(c, 0.6, -36.6, 3); c.fill(); c.fillStyle = '#5a6178'; c.fillRect(-5, -5, 10, 4); c.restore(); },

  paintHills(c) {
    const w = this.W3, f = x => this.near(x), R = Brush.rng(41); this.lights.hills = [];
    // green hills that turn to sand on the far right and snow on the far left
    Brush.hill(c, w, H + 60, f, { top: '#7fc45c', bot: '#3f8a4c', rim: '#d9f29a', tex: 'grass', seed: 12 });
    const patch = (x0, x1, top, bot, soft) => { const g = c.createLinearGradient(x0, 0, x1, 0), a = soft > 0 ? 0 : 1; g.addColorStop(a, Brush.a(top, 0)); g.addColorStop(a ? 0.55 : 0.45, Brush.a(top, 1)); g.addColorStop(1 - a, Brush.a(bot, 1)); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(Math.min(x0, x1), 300, Math.abs(x1 - x0), 260); c.restore(); };
    patch(1270, w, '#f0cd84', '#e0ae62', 1); patch(0, 190, '#e4eefb', '#f4faff', -1);
    // the snowy end: pines, a hut, a snowman
    for (const [x, d, s] of [[20, 8, 74], [52, 26, 92], [96, 10, 66], [132, 30, 78]]) { Brush.tree(c, x, f(x) + d, s, { leaf: '#4b8f86' }, x, 'pine'); c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(x + (i & 1 ? 5 : -5) * (1 - i * 0.18), f(x) + d - s * (0.3 + i * 0.17), s * (0.16 - i * 0.028), 3, 0, Math.PI, 0); c.fill(); } }
    // woods and meadows on the left hill
    for (let i = 0; i < 30; i++) { const x = 176 + R() * 370; Brush.tree(c, x, f(x) + R(6, 60), R(40, 74), { leaf: R.pick(['#4f9f47', '#66b24e', '#3f8f4c', '#83bf55']) }, i + 7, R.pick(['oak', 'pine', 'birch', 'poplar', 'oak'])); }
    for (let i = 0; i < 5; i++) { const x = 200 + i * 78; Brush.tree(c, x, f(x) + 44, R(44, 58), { leaf: i & 1 ? '#f29ac0' : '#f7b45a' }, i + 90, i & 1 ? 'blossom' : 'oak'); }
    // the fair: big top, stalls, coaster, the wheel's legs (the wheel itself turns: live())
    this.coaster(c); const tx = 1168, ty = f(1168) + 16;
    Brush.tent(c, tx, ty, 92, { a: '#e2503f' }); this.lit('hills', tx, ty - 12, 44, '#ffcf7a');
    for (const [x, d, col] of [[1040, 24, '#4f9ad8'], [1078, 34, '#f2b23f'], [1236, 26, '#7a5ab8'], [1120, 40, '#4fae7a']]) this.stall(c, x, f(x) + d, col);
    { const { x, y, r } = this.wheel; for (const s of [-1, 1]) Brush.beam(c, x, y, x + s * r * 0.52, f(x + s * r * 0.52) + 6, 6, '#e9e2f2'); c.fillStyle = '#c94a5c'; rrOn(c, x - r * 0.62, f(x) + 0, r * 1.24, 12, 3); c.fill(); }
    // strings of bulbs from pole to pole
    for (const [x0, x1] of [[1054, 1112], [1112, 1152], [1190, 1262]]) { const y0 = f(x0) - 20, y1 = f(x1) - 20; for (const [x, y] of [[x0, y0], [x1, y1]]) { c.strokeStyle = '#5a4636'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x, y + 48); c.stroke(); } for (let i = 1; i < 8; i++) { const u = i / 8, x = tsLerp(x0, x1, u), y = tsLerp(y0, y1, u) + Math.sin(u * 3.14) * 11; c.fillStyle = ['#ffe08a', '#ff9a7a', '#8fe0ff'][i % 3]; circleOn(c, x, y, 1.9); c.fill(); this.lit('hills', x, y, 8, ['#ffd27a', '#ff9a7a', '#8fe0ff'][i % 3]); } }
    // the desert: pyramids, palms, a tent
    for (const [x, d, s] of [[1500, 6, 124], [1602, 18, 88], [1430, 20, 58]]) { const y = f(x) + d; c.fillStyle = '#e9bf72'; c.beginPath(); c.moveTo(x - s * 0.62, y); c.lineTo(x, y - s * 0.86); c.lineTo(x + s * 0.62, y); c.fill(); c.fillStyle = '#b9833f'; c.beginPath(); c.moveTo(x - s * 0.62, y); c.lineTo(x, y - s * 0.86); c.lineTo(x - s * 0.16, y); c.fill(); c.strokeStyle = 'rgba(120,70,30,0.22)'; c.lineWidth = 1; for (let i = 1; i < 11; i++) { const k = i / 11, yy = y - s * 0.86 * (1 - k); c.beginPath(); c.moveTo(x - s * 0.62 * k, yy); c.lineTo(x + s * 0.62 * k, yy); c.stroke(); } }
    for (const [x, s] of [[1548, 58], [1672, 74], [1712, 56], [1392, 52]]) Brush.tree(c, x, f(x) + 14, s, { leaf: '#5fa452' }, x, 'palm');
    // a path down to the beach, fences, flowers
    c.strokeStyle = '#f0dfae'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(330, H); c.bezierCurveTo(400, 500, 470, 470, 560, 512); c.stroke();
    Brush.flowers(c, 200, 600, x => f(x) + 26 + (x * 7 % 40), ['#ffffff', '#ffd447', '#ff8fae'], 5, 15, 0.8); Brush.flowers(c, 960, 1260, x => f(x) + 46 + (x * 5 % 26), ['#ffffff', '#ffd447'], 6, 17, 0.8);
  },
  wheel: { x: 1012, y: 338, r: 56 },
  // the coaster: a line through points that move on with u (0..1); the train rides it live
  rail(u) {
    const q = ((u % 1) + 1) % 1, P = [[1108, 424], [1140, 366], [1172, 330], [1206, 352], [1232, 402], [1262, 396], [1282, 352], [1262, 330], [1240, 352], [1262, 402], [1306, 408], [1334, 372], [1356, 402], [1330, 432], [1240, 440], [1150, 440]], n = P.length, f = q * n, i = Math.floor(f), t = f - i, g = k => P[(k + n) % n], a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2);
    return [0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t));
  },
  coaster(c) {
    c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const [x, y] = this.rail(i / 46), y1 = this.near(x) + 12; if (y > y1 - 6 || i / 46 > 0.8) continue; c.strokeStyle = '#c9b8d6'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y1); c.stroke(); }
    for (const [lw, col, d] of [[5.4, '#8a3f58', 1], [3.4, '#ff7a8a', 0]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 160; i++) { const [x, y] = this.rail(i / 160); i ? c.lineTo(x, y + d) : c.moveTo(x, y + d); } c.stroke(); }
    for (let i = 0; i < 26; i++) { const [x, y] = this.rail(i / 26); this.lit('hills', x, y, 7, '#ff9ab0'); }
  },
  stall(c, x, y, col) { c.fillStyle = '#8a5a3a'; c.fillRect(x - 13, y - 15, 26, 15); c.fillStyle = '#3a2a3a'; c.fillRect(x - 11, y - 22, 22, 9); c.fillStyle = '#ffd98a'; c.fillRect(x - 11, y - 20, 22, 4); for (let i = 0; i < 6; i++) { c.fillStyle = i & 1 ? '#fff6e4' : col; c.beginPath(); c.moveTo(x - 15 + i * 5, y - 22); c.lineTo(x - 12 + i * 4, y - 31); c.lineTo(x - 8 + i * 4, y - 31); c.lineTo(x - 10 + i * 5, y - 22); c.arc(x - 12.5 + i * 5, y - 22, 2.5, 0, Math.PI); c.fill(); } this.lit('hills', x, y - 17, 18); },

  // the floating island with the wizard's tower
  paintIsle(c) {
    const x = 95, y = 128, R = Brush.rng(5), P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([x - 78 + u * 156, y + Math.sin(u * 3.14) * 78 * (0.62 + 0.38 * Math.abs(Math.sin(i * 1.9))) + 3]); }
    let g = c.createLinearGradient(x - 80, 0, x + 80, 0); g.addColorStop(0, '#5c5478'); g.addColorStop(0.7, '#9286a4'); g.addColorStop(1, '#b8a8b8'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 80, y); for (const p of P) c.lineTo(p[0], p[1]); c.lineTo(x + 80, y); c.fill(); c.save(); c.clip(); for (let i = 0; i < 22; i++) { const px = x + R(-74, 74), py = y + R(4, 60); c.strokeStyle = R() < 0.5 ? 'rgba(255,240,230,0.26)' : 'rgba(40,30,70,0.3)'; c.lineWidth = R(1.5, 4); c.beginPath(); c.moveTo(px, py); c.lineTo(px + R(-7, 7), py + R(10, 24)); c.stroke(); } c.restore();
    // a waterfall over the edge
    g = c.createLinearGradient(0, y, 0, y + 112); g.addColorStop(0, '#d9f6ff'); g.addColorStop(0.5, 'rgba(190,235,250,0.8)'); g.addColorStop(1, 'rgba(210,240,250,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 42, y - 1); c.lineTo(x + 55, y - 1); c.quadraticCurveTo(x + 60, y + 60, x + 64, y + 112); c.lineTo(x + 40, y + 112); c.quadraticCurveTo(x + 46, y + 50, x + 42, y - 1); c.fill();
    const f = X => y - 7 * Math.sin(clamp((X - x + 82) / 164, 0, 1) * 3.14); c.fillStyle = '#6fbb55'; c.beginPath(); c.moveTo(x - 82, y + 2); for (let X = x - 82; X <= x + 82; X += 4) c.lineTo(X, f(X)); c.lineTo(x + 82, y + 2); for (let X = x + 82; X >= x - 82; X -= 8) c.lineTo(X, y + 6 + (X / 8 & 1) * 4); c.fill();
    Brush.tree(c, x - 56, f(x - 56) + 2, 46, { leaf: '#5aa84e' }, 4, 'oak'); Brush.tree(c, x + 66, f(x + 66) + 2, 34, { leaf: '#4a9656' }, 6, 'pine');
    Brush.tower(c, x + 2, f(x) + 3, 108, { wall: '#d6c8b8', roof: '#7a4fb8', glass: '#ffe08a' }, 3); Brush.tower(c, x - 22, f(x - 22) + 4, 62, { wall: '#c6b8aa', roof: '#5a3f9c', glass: '#ffe08a' }, 8); Brush.grass(c, x - 78, x + 78, f, 5, ['#4f9a44', '#79c45a', '#a5dc70'], 4);
  },
  paintShip(c) {
    const x = 65, y = 96; c.fillStyle = '#6b4330'; c.beginPath(); c.moveTo(x - 46, y - 24); c.quadraticCurveTo(x - 40, y + 4, x - 24, y + 8); c.lineTo(x + 28, y + 8); c.quadraticCurveTo(x + 44, y - 4, x + 54, y - 22); c.quadraticCurveTo(x + 20, y - 10, x - 22, y - 13); c.lineTo(x - 24, y - 27); c.closePath(); c.fill();
    c.strokeStyle = '#d9a24a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 24, y - 14); c.quadraticCurveTo(x + 18, y - 10, x + 53, y - 22); c.stroke(); c.strokeStyle = 'rgba(30,14,14,0.4)'; c.lineWidth = 1; for (const d of [-4, 1]) { c.beginPath(); c.moveTo(x - 40, y + d); c.quadraticCurveTo(x, y + d + 4, x + 42, y + d - 4); c.stroke(); } c.fillStyle = '#ffd98a'; for (let i = 0; i < 4; i++) c.fillRect(x - 18 + i * 14, y - 7, 5, 4); c.fillRect(x - 40, y - 20, 5, 5); c.fillRect(x - 32, y - 20, 5, 5);
    c.strokeStyle = '#5a3a2a'; c.lineWidth = 3; for (const [mx, h] of [[-8, 80], [22, 66]]) { c.beginPath(); c.moveTo(x + mx, y - 10); c.lineTo(x + mx, y - h); c.stroke(); } c.lineWidth = 2; c.beginPath(); c.moveTo(x + 50, y - 20); c.lineTo(x + 63, y - 34); c.stroke();
    const sail = (sx, sy, w2, h2, m) => { const g = c.createLinearGradient(sx - w2, 0, sx + w2, 0); g.addColorStop(0, '#d9c9b0'); g.addColorStop(0.6, '#fff8ea'); c.fillStyle = g; c.beginPath(); c.moveTo(sx - w2, sy); c.lineTo(sx + w2, sy); c.quadraticCurveTo(sx + w2 + 8, sy + h2 * 0.6, sx + w2 + 2, sy + h2); c.quadraticCurveTo(sx, sy + h2 * 0.84, sx - w2 + 2, sy + h2); c.quadraticCurveTo(sx - w2 + 6, sy + h2 * 0.5, sx - w2, sy); c.fill(); if (m) { c.fillStyle = '#c9402f'; circleOn(c, sx + 3, sy + h2 * 0.42, 6); c.fill(); c.fillStyle = '#fff8ea'; circleOn(c, sx + 1.2, sy + h2 * 0.4, 1.5); c.fill(); circleOn(c, sx + 5, sy + h2 * 0.4, 1.5); c.fill(); } };
    sail(x - 8, y - 74, 14, 20); sail(x - 8, y - 52, 19, 34, 1); sail(x + 22, y - 60, 11, 16); sail(x + 22, y - 42, 15, 26); c.fillStyle = '#2f2a3f'; c.beginPath(); c.moveTo(x - 8, y - 82); c.lineTo(x - 26, y - 78); c.lineTo(x - 8, y - 73); c.fill();
  },
  paintBalloon(c, [a, b, d]) {
    const x = 35, y = 36, r = 31; for (let i = 0; i < 7; i++) { const u0 = -1 + i * 2 / 7, u1 = u0 + 2 / 7; c.fillStyle = tMix(i & 1 ? b : a, '#2a1838', 0.26 * (1 - (i + 1) / 7)); c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x + u0 * r * 1.32, y - r * 0.4, x + u0 * r, y + 4); c.quadraticCurveTo(x + u0 * r * 0.7, y + r * 0.9, x + u0 * 7, y + r * 1.24); c.lineTo(x + u1 * 7, y + r * 1.24); c.quadraticCurveTo(x + u1 * r * 0.7, y + r * 0.9, x + u1 * r, y + 4); c.quadraticCurveTo(x + u1 * r * 1.32, y - r * 0.4, x, y - r); c.fill(); }
    c.fillStyle = d; c.beginPath(); c.ellipse(x, y + 4, r, 5, 0, 0, Math.PI); c.ellipse(x, y - 1, r, 4, 0, Math.PI, 0, true); c.fill(); c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.ellipse(x + 12, y - 14, 5, 10, 0.5, 0, 6.3); c.fill();
    c.strokeStyle = '#6b5a4a'; c.lineWidth = 1; for (const s of [-6, 6]) { c.beginPath(); c.moveTo(x + s, y + r * 1.24); c.lineTo(x + s, y + 48); c.stroke(); } c.fillStyle = '#a8703f'; rrOn(c, x - 8, y + 47, 16, 12, 3); c.fill(); c.fillStyle = '#d9a86a'; c.fillRect(x - 8, y + 47, 16, 3);
  },

  // ----- the hill in front
  hill(x) { return x < 380 ? 466 - 14 * Math.sin(clamp((x + 40) / 380, 0, 1) * 3) + Math.pow(clamp((x - 296) / 84, 0, 1), 1.7) * 50 : x < 690 ? 514 + Math.sin((x - 380) / 310 * 3.14) * 10 : 514 - Math.pow(Math.sin(clamp((x - 690) / 310, 0, 1) * 1.57), 1.5) * 34; },
  paintFront(c) {
    c.translate(40, 0); const f = x => this.hill(x), q = Slope.make({ f, look: { base: 'meadow' }, id: 'title', depth: 200 }), R = Brush.rng(77);
    // behind the edge: bushes, a fence, the signpost
    Brush.fence(c, 700, 1000, x => f(x) + 4, 30, '#b5793f', 3); Brush.bush(c, -18, f(-18) + 8, 62, { leaf: '#4f9f47', berry: '#e8503e' }, 4); Brush.bush(c, 948, f(948) + 9, 66, { leaf: '#58a84c', berry: '#e8503e' }, 9); Brush.bush(c, 884, f(884) + 9, 40, { leaf: '#6ab852' }, 5); Brush.fern(c, 344, f(344) + 8, 42, { leaf: '#5fb04c' }, 2);
    this.signpost(c, 44, f(44) + 6);
    Slope.paint(c, q, -40, W + 40, 420, H + 40);
    Brush.rock(c, 352, f(352) + 7, 34, { stone: '#9a93a0' }, 4); Brush.mushroom(c, 846, f(846) + 4, 24, {}, 2); Brush.mushroom(c, 862, f(862) + 5, 16, { cap: '#e08a3a' }, 3); Brush.stump(c, 726, f(726) + 5, 40, {}, 6);
    // the ring of stones and the logs of the camp fire
    const { x, y } = this.fire; for (let i = 0; i < 7; i++) { c.fillStyle = Brush.mix('#8d8796', '#b5adb8', (i * 5 % 7) / 7); c.beginPath(); c.ellipse(x - 21 + i * 7, y + 1 + (i % 2) * 1.6, 5, 3.8, 0, 0, 6.3); c.fill(); } Brush.beam(c, x - 14, y - 1, x + 12, y - 9, 6, '#7a4a30'); Brush.beam(c, x - 12, y - 9, x + 14, y - 1, 6, '#8a5638');
    Brush.flowers(c, -30, 60, x2 => f(x2), ['#ff8fae', '#ffd447', '#ffffff'], 3, 16, 1.5); Brush.flowers(c, 700, 960, x2 => f(x2), ['#ffffff', '#ffd447', '#8fb8ff', '#ff8fae'], 8, 20, 1.4);
    for (let i = 0; i < 3; i++) Brush.reeds(c, 420 + i * 70 + R(-9, 9), 530, 30, { leaf: '#4f9a4c' }, i);
  },
  signpost(c, x, y) {
    Brush.beam(c, x, y, x, y - 118, 9, '#8a5a35'); const icon = [
      () => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, r = i & 1 ? 3 : 7; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
      () => { c.beginPath(); c.moveTo(-8, 6); c.lineTo(-8, -3); c.lineTo(-5, -3); c.lineTo(-5, -6); c.lineTo(-2, -6); c.lineTo(-2, -3); c.lineTo(2, -3); c.lineTo(2, -6); c.lineTo(5, -6); c.lineTo(5, -3); c.lineTo(8, -3); c.lineTo(8, 6); c.fill(); },
      () => { c.lineWidth = 2.2; c.beginPath(); for (let i = -9; i <= 9; i++) c.lineTo(i, Math.sin(i * 0.7) * 3); c.stroke(); },
      () => { c.lineWidth = 1.8; for (let i = 0; i < 3; i++) { const a = i * 1.047; c.beginPath(); c.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); c.lineTo(-Math.cos(a) * 7, -Math.sin(a) * 7); c.stroke(); } }];
    [['#d98a3a', 1, -104], ['#4f8fd0', -1, -84], ['#5fae5a', 1, -64], ['#c9563f', -1, -44]].forEach(([col, s, dy], i) => { c.save(); c.translate(x, y + dy); c.rotate((i % 2 ? 1 : -1) * 0.05); c.scale(s, 1); const p = d => { c.beginPath(); c.moveTo(-14, -8 + d); c.lineTo(34, -8 + d); c.lineTo(44, d); c.lineTo(34, 8 + d); c.lineTo(-14, 8 + d); c.closePath(); }; c.fillStyle = Brush.dark(col, 0.45); p(2); c.fill(); c.fillStyle = col; p(0); c.fill(); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(-13, -7.4, 46, 1.6); c.strokeStyle = 'rgba(40,20,20,0.2)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-12, 1); c.lineTo(38, 2); c.stroke(); c.translate(18, 0); c.fillStyle = c.strokeStyle = '#fff6df'; icon[i](); c.restore(); });
  },
  paintLeaves(c, k) {
    const R = Brush.rng(9 + k); if (k) { c.translate(330, 0); c.scale(-1, 1); } Brush.beam(c, -20, 18, 190, 52, 9, '#5a3f30');
    for (let i = 0; i < 74; i++) { const u = R(), x = -10 + u * 225 + R(-16, 16), y = 12 + u * 42 + R(-28, 40) * (1 - u * 0.4); Brush.leaf(c, x, y, R(26, 46), R(0.2, 2.4), R.pick(['#2f7a3c', '#3f8f44', '#55a84a', '#74bf52'])); }
  },

  // ----- the frame
  render(dt) {
    const still = reduceMotion; if (!still) this.t += dt; const k = Math.min(1, dt * 1.9); this.pan += (this._pan - this.pan) * k; this.up += (this._up - this.up) * Math.min(1, dt * 2.6); this._mx += (this.mx - this._mx) * Math.min(1, dt * 3); this._my += (this.my - this._my) * Math.min(1, dt * 3);
    const L = this.build(), T = this.now(), s = canvas.width / W, oc = L.off.getContext('2d'), sway = still ? 0 : Math.sin(this.t * 0.11) * 9 + this._mx * 12, lift = this.up * 26 + (still ? 0 : this._my * 5);
    const shift = (w, par) => -(this.pan * (w - W)) - sway * par, X1 = shift(this.W1, 0.25), X2 = shift(this.W2, 0.5), X3 = shift(this.W3, 0.9), sunny = this.sunAt(T);
    this.light = { day: 1, dayCol: '#ffffff', sun: sunny.at, sunCol: sunny.col, sunOff: sunny.k < 0.05, rays: 0.42 * sunny.k, shadow: 0.2, rim: 0.3, bevel: 0.3, deep: 0.15, soft: 0.1, haze: 0.02, hazeCol: '#ffffff', mist: 0.05 + T.n * 0.07, mistCol: T.n > 0.6 ? '#8f9fe0' : '#ffffff', mistY: 430, bloom: 0.3, bloomAt: 0.86, sat: 1.12, contrast: 1.05, vignette: 0.2, lift: '#000000', split: 0.12 };
    // the sky straight on the screen, the land on a canvas of its own (so that the hour colours only the land). Wiped first: with
    // no sky to cover it, the last lit picture would be lit again, and again, until the whole screen was one bright yellow
    ctx.save(); ctx.setTransform(s, 0, 0, s, 0, 0); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H); ctx.drawImage(L.sky[T.a], 0, 0, W, H); if (T.k > 0 && T.a !== T.b) { ctx.globalAlpha = T.k; ctx.drawImage(L.sky[T.b], 0, 0, W, H); ctx.globalAlpha = 1; }
    this.heavens(T, sunny);
    oc.setTransform(s, 0, 0, s, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.globalAlpha = 1; oc.clearRect(0, 0, W, H); oc.imageSmoothingEnabled = true;
    for (const q of L.clouds) { const span = this.W1 + 460, x = (((q.x + (still ? 0 : this.t * (2.2 + q.w * 0.006)) + X1 * 0.6) % span) + span) % span - 400; oc.drawImage(q.cv, x, q.y - q.w * 0.6 + lift * 0.2, q.w * 1.3, q.w * 0.64); }
    oc.drawImage(L.range, X1, lift * 0.4, this.W1, H); this.liveRange(oc, X1, lift * 0.4, T);
    oc.drawImage(L.land, X2, lift * 0.7, this.W2, H); this.liveLand(oc, X2, lift * 0.7, T);
    oc.drawImage(L.hills, X3, lift, this.W3, H); this.liveHills(oc, X3, lift, T);
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop'; this.tint(oc, L, T.tint);
    ctx.drawImage(L.off, 0, 0, W, H); this.glows(X2, lift * 0.7, X3, lift, T); ctx.restore();
    // the heroes are drawn on an empty canvas, so that the hour can colour them too; the hill slides in behind them, then the view
    const live = Lumen._live; if (live) Lumen.mark(); else { const b = L.back || (L.back = document.createElement('canvas')); if (b.width !== canvas.width || b.height !== canvas.height) { b.width = canvas.width; b.height = canvas.height; } const bc = b.getContext('2d'); bc.globalCompositeOperation = 'copy'; bc.drawImage(canvas, 0, 0); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.restore(); }
    ctx.save(); ctx.setTransform(s, 0, 0, s, 0, 0);
    if (this.up < 0.98) {
      const fx = -sway * 1.5, fy = this.up * 250 + (still ? 0 : this._my * 8); ctx.save(); ctx.translate(fx, fy); this.heroes(T);
      const [r, g, b] = T.tint; ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = `rgba(${r},${g},${b},${0.42 * (1 - (r + g + b) / 765)})`; ctx.globalAlpha = 1; ctx.fillRect(-60, 0, W + 120, H + 60);
      oc.setTransform(s, 0, 0, s, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, W, H); oc.drawImage(L.front, fx - 40, fy, W + 80, H + 40); oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop'; this.tint(oc, L, T.tint);
      ctx.globalCompositeOperation = 'destination-over'; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.off, 0, 0); ctx.restore();
      ctx.save(); ctx.translate(fx, fy); this.liveFront(T); ctx.restore();
    }
    if (!live) { ctx.globalCompositeOperation = 'destination-over'; ctx.drawImage(L.back, 0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    // leaves close to the lens
    oc.setTransform(s, 0, 0, s, 0, 0); oc.clearRect(0, 0, W, H);
    for (const j of [0, 1]) { const a = still ? 0 : Math.sin(this.t * 0.7 + j * 2) * 0.018, q = j ? 1 : 0.8; oc.save(); oc.translate(j ? W + 26 - sway * 2.4 : -34 - sway * 2.4, (j ? -26 : -40) - this.up * 40); oc.rotate(a * (j ? -1 : 1)); oc.drawImage(L.leaves[j], j ? -330 * q : 0, 0, 330 * q, 210 * q); oc.restore(); }
    oc.setTransform(1, 0, 0, 1, 0, 0); this.tint(oc, L, T.tint); ctx.drawImage(L.off, 0, 0, W, H);
    ctx.restore();
    if (!Lumen.finish(dt)) drawFinish();
  },
  // multiply what is on canvas c by a colour, and leave its empty spots empty
  tint(c, L, [r, g, b]) {
    if (r + g + b > 762) { c.globalCompositeOperation = 'source-over'; return; }
    const w = L.off.width, h = L.off.height, m = L.mul || (L.mul = document.createElement('canvas')); if (m.width !== w || m.height !== h) { m.width = w; m.height = h; }
    const q = m.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(L.off, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = `rgb(${r},${g},${b})`; q.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-atop'; c.drawImage(m, 0, 0); c.globalCompositeOperation = 'source-over';
  },
  glow(x, y, r, col, a) { const L = this.L, g = L.glow[col] || (L.glow[col] = this.glowPic(col)); ctx.globalAlpha = clamp(a, 0, 1); ctx.drawImage(g, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; },

  // the sun goes from upper right down behind the hills; at night the moon takes its place
  sunAt(T) { const u = T.u, k = clamp((u - 8) / 46, 0, 1), rise = u > 92 ? (u - 92) / (this.DAY - 92 + 8) : u < 8 ? (u + this.DAY - 92) / (this.DAY - 92 + 8) : 1, x = 806 - k * 96, y = 118 - Math.sin(k * 2.2) * 50 + Math.pow(k, 5) * 330 + (1 - rise) * 300; return { at: [x, y], k: clamp((370 - y) / 90, 0, 1), col: k > 0.75 ? '#ff9a5a' : '#fff0c4', low: k }; },
  heavens(T, sun) {
    const L = this.L, [x, y] = sun.at; if (sun.k > 0) { const col = sun.low > 0.7 ? '#ffb070' : '#ffe9a8'; this.glow(x, y, 190, col, 0.55 * sun.k); this.glow(x, y, 84, col, 0.7 * sun.k); ctx.fillStyle = sun.low > 0.7 ? '#fff0c8' : '#fffbe6'; circle(x, y, 27); ctx.fill(); }
    if (T.n > 0.5) { const k = clamp((T.n - 0.5) * 2, 0, 1), mx = 792, my = 96 + (1 - k) * 40; this.glow(mx, my, 130, '#cfdcff', 0.5 * k); ctx.globalAlpha = k; ctx.fillStyle = '#f2f4ff'; circle(mx, my, 25); ctx.fill(); ctx.fillStyle = 'rgba(150,165,215,0.45)'; for (const [dx, dy, r] of [[-8, -6, 6], [7, 5, 8], [-4, 11, 4], [11, -9, 3.4]]) { circle(mx + dx, my + dy, r); ctx.fill(); } ctx.globalAlpha = 1;
      // a shooting star now and then
      const q = (this.t * 0.16) % 1; if (q < 0.09) { const v = q / 0.09, sx = 120 + v * 260 + Math.floor(this.t * 0.16) % 3 * 170, sy = 50 + v * 70, g = ctx.createLinearGradient(sx - 90, sy - 25, sx, sy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${k * Math.sin(v * 3.14)})`); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 90, sy - 25); ctx.lineTo(sx, sy); ctx.stroke(); } }
  },
  liveRange(c, X, Y, T) {
    const t = this.t, x = X + 830, y = Y + 210; for (let i = 0; i < 7; i++) { const u = (t * 0.07 + i / 7) % 1; c.fillStyle = `rgba(${235 - 40 * u},${226 - 20 * u},${236},${0.62 * (1 - u) * Math.min(1, u * 8)})`; circleOn(c, x + Math.sin(t * 0.3 + i * 2) * 3 + u * u * 74, y - u * 96, 7 + u * 23); c.fill(); }
    // the dragon goes round the mountain
    const u = (t * 0.022) % 1, dx = x + Math.cos(u * 6.283) * 190, dy = y + 8 + Math.sin(u * 12.566) * 24 - 26, fs = -Math.sign(Math.sin(u * 6.283)) || 1, w = Math.sin(t * 7); c.save(); c.translate(dx, dy); c.scale(fs * 0.9, 0.9); c.fillStyle = '#c94a3f'; c.beginPath(); c.moveTo(-34, 3); c.quadraticCurveTo(-14, -5, 6, -4); c.quadraticCurveTo(14, -12, 23, -9); c.lineTo(30, -5); c.lineTo(22, -3); c.quadraticCurveTo(14, 6, 0, 7); c.quadraticCurveTo(-18, 7, -34, 3); c.fill(); c.fillStyle = '#ffce6a'; c.beginPath(); c.ellipse(2, 4, 10, 2.6, 0.1, 0, 6.3); c.fill(); for (const [col, o] of [['#8a2f3a', 4], ['#e0644f', 0]]) { c.fillStyle = col; c.beginPath(); c.moveTo(4 + o, -3); c.quadraticCurveTo(-4 + o, -14 - w * 12, -22 + o, -10 - w * 20); c.quadraticCurveTo(-14 + o, -4 - w * 6, -10 + o, -2); c.fill(); } c.restore();
  },
  liveLand(c, X, Y, T) {
    const t = this.t, L = this.L; if (X > -80) c.globalAlpha = 1;
    Brush.sails(c, X + 552, Y + this.far(552) + 16 - 58 * 0.62, 27, '#fff7e6', t * 0.5);
    // glitter on the water
    for (let i = 0; i < 26; i++) { const h = (i * 137.5) % 1, x = X + (i * 211 + 40) % this.W2, y = Y + 420 + (i * 37) % 96, a = Math.max(0, Math.sin(t * 1.6 + i * 2.1)); c.fillStyle = `rgba(255,255,255,${0.7 * a})`; c.fillRect(x - 5 - h, y, 10, 1.4); }
    // the pirate ship crosses the bay and back
    const u = (t * 0.008) % 1, a = u * 6.283, sx = X + 900 - Math.cos(a) * 160, dir = Math.sin(a) >= 0 ? 1 : -1, sy = Y + 462 + Math.sin(t * 1.3) * 1.6, k = 0.86; c.fillStyle = 'rgba(16,60,100,0.28)'; c.beginPath(); c.ellipse(sx, sy + 6, 46, 6, 0, 0, 6.3); c.fill(); c.save(); c.translate(sx, sy); c.rotate(Math.sin(t * 1.1) * 0.03); c.scale(dir * k, k); c.drawImage(L.ship, -65, -99, 130, 120); c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(sx - dir * 34, sy + 6); c.quadraticCurveTo(sx - dir * 54, sy + 4, sx - dir * 76, sy + 8); c.stroke();
    // the floating island, and balloons
    c.drawImage(L.isle, X + 150, Y + 62 + Math.sin(t * 0.5) * 5, 168, 221);
    [[930, 150, 0.9, 0.35], [1120, 90, 0.68, 0.27], [700, 60, 0.56, 0.4]].forEach(([bx, by, q, v], i) => { const x = X + bx + Math.sin(t * 0.05 * (1 + v) + i * 2) * 60, y = Y + by + Math.sin(t * v + i) * 7; c.drawImage(L.balloons[i], x - 35 * q, y - 40 * q, 70 * q, 104 * q); });
    for (let i = 0; i < 9; i++) { const x = ((i * 23 + (i % 3) * 15 + t * 17) % (this.W2 + 200)) - 100 + X, y = Y + 176 + (i % 4) * 9 + Math.sin(t * 0.6 + i) * 4, w = Math.sin(t * 7 + i) * 3; c.strokeStyle = 'rgba(50,50,86,0.6)'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 6, y - w); c.quadraticCurveTo(x - 2.5, y - 2, x, y + 1); c.quadraticCurveTo(x + 2.5, y - 2, x + 6, y - w); c.stroke(); }
  },
  liveHills(c, X, Y, T) {
    const t = this.t, { x, y, r } = this.wheel, a = t * 0.16, cx = X + x, cy = Y + y, P = i => [cx + Math.cos(a + i * 0.5236) * r, cy + Math.sin(a + i * 0.5236) * r];
    c.lineCap = 'round'; for (const [lw, col] of [[4.6, '#a83f58'], [2.6, '#ff8a9a']]) { c.strokeStyle = col; c.lineWidth = lw; circleOn(c, cx, cy, r); c.stroke(); circleOn(c, cx, cy, r * 0.82); c.lineWidth = lw * 0.5; c.stroke(); }
    c.strokeStyle = '#f3e9f7'; c.lineWidth = 1.5; for (let i = 0; i < 12; i++) { const [px, py] = P(i); c.beginPath(); c.moveTo(cx, cy); c.lineTo(px, py); c.stroke(); } for (let i = 0; i < 12; i++) { const [px, py] = P(i), col = ['#ffd447', '#5fb8e8', '#ff8a5a', '#7fcf6a'][i % 4]; c.fillStyle = '#4a3f5c'; c.fillRect(px - 0.7, py, 1.4, 5); c.fillStyle = col; rrOn(c, px - 6, py + 4, 12, 9, 3); c.fill(); c.fillStyle = Brush.dark(col, 0.4); c.fillRect(px - 4, py + 6, 8, 3); }
    c.fillStyle = '#ffd447'; circleOn(c, cx, cy, 7); c.fill(); c.fillStyle = '#c94a5c'; circleOn(c, cx, cy, 3.6); c.fill();
    for (let i = 0; i < 4; i++) { const u = t * 0.055 + 0.02 * Math.sin(t * 0.7) - i * 0.013, [px, py] = this.rail(u), [qx, qy] = this.rail(u + 0.004); c.save(); c.translate(X + px, Y + py); c.rotate(Math.atan2(qy - py, qx - px)); c.fillStyle = i ? '#ffd447' : '#4f8fe0'; rrOn(c, -6.5, -8, 13, 7, 2.6); c.fill(); c.fillStyle = '#4a3f5c'; circleOn(c, -3.4, -1, 1.7); c.fill(); circleOn(c, 3.4, -1, 1.7); c.fill(); c.fillStyle = '#ffd9b8'; circleOn(c, 0, -10, 2.6); c.fill(); c.restore(); }
    // flags on the big top and the hill
    const fl = (fx, fy, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(X + fx, Y + fy); const w = Math.sin(t * 4 + fx) * 2; c.quadraticCurveTo(X + fx + 8, Y + fy - 2 + w, X + fx + 16, Y + fy + 4 + w); c.lineTo(X + fx, Y + fy + 9); c.fill(); }; fl(1168, this.near(1168) + 16 - 92, '#ffd447');
  },
  // lit windows, bulbs, the lighthouse and the fireworks: light on top of the darkened land
  glows(X2, Y2, X3, Y3, T) {
    const n = T.n, t = this.t; if (n <= 0.02) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [list, X, Y] of [[this.lights.land, X2, Y2], [this.lights.hills, X3, Y3]]) for (let i = 0; i < list.length; i++) { const [x, y, r, col] = list[i], sx = X + x; if (sx < -r || sx > W + r) continue; const f = 0.82 + 0.18 * Math.sin(t * 2.2 + i * 1.7); this.glow(sx, Y + y, r, col, 0.6 * n * f); this.glow(sx, Y + y, r * 0.3, '#fff2cc', 0.7 * n * f); }
    { const { x, y, r } = this.wheel, a = t * 0.16; for (let i = 0; i < 24; i++) { const q = a + i * 0.2618, c = ['#ffd27a', '#ff8fa8', '#8fe0ff'][(i + Math.floor(t * 2)) % 3]; this.glow(X3 + x + Math.cos(q) * r, Y3 + y + Math.sin(q) * r, 9, c, 0.75 * n); } this.glow(X3 + x, Y3 + y, r * 1.5, '#ff9ab0', 0.16 * n); }
    // the lamp of the lighthouse sweeps round
    { const x = X2 + 842, y = Y2 + 364, q = t * 0.7, c = Math.cos(q), l = 330 * c, w = 10 + 24 * Math.abs(c); if (Math.abs(c) > 0.1) { const g = ctx.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, `rgba(255,240,190,${0.4 * n})`); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x + l, y - w); ctx.lineTo(x + l, y + w); ctx.lineTo(x, y + 2); ctx.fill(); } this.glow(x, y, 20 + 10 * Math.max(0, Math.sin(q)), '#fff0be', n); }
    this.glow(this.sunAt(T).at[0] * 0 + X2 * 0 + -(this.pan * (this.W1 - W)) + 830, 214, 70, '#ff7a3a', 0.6 * n);
    // fireworks over the fair
    if (n > 0.9 && !reduceMotion) this.fireworks(X3 + 1120, T);
    ctx.restore();
  },
  fireworks(x0, T) {
    const t = this.t, per = 1.15; for (let j = 0; j < 4; j++) {
      const i = Math.floor(t / per) - j, u = (t - i * per) / 3.2; if (u >= 1 || u < 0 || i < 0) continue; const R = Brush.rng(i * 7 + 3), x = x0 + R(-190, 150), y = R(70, 190), col = R.pick(['#ffd27a', '#ff8fa8', '#8fe0ff', '#b9ff9a', '#ffb0f0']), n = R.int(16, 26), rad = R(46, 82);
      if (u < 0.22) { const v = u / 0.22, yy = tsLerp(400, y, 1 - (1 - v) ** 2); this.glow(x, yy, 7, '#fff2cc', 0.9); ctx.strokeStyle = 'rgba(255,220,160,0.4)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yy + 26 * (1 - v) + 6); ctx.stroke(); continue; }
      const v = (u - 0.22) / 0.78, r = rad * (1 - (1 - v) ** 3), a = (1 - v) ** 1.3; if (v < 0.16) this.glow(x, y, 90, col, 0.5 * (1 - v / 0.16));
      for (let k = 0; k < n; k++) { const q = k / n * 6.283 + i, d = r * (k & 1 ? 1 : 0.62), px = x + Math.cos(q) * d, py = y + Math.sin(q) * d + v * v * 34; this.glow(px, py, 6.5, k & 1 ? col : '#fff2cc', a); ctx.strokeStyle = Brush.a(col, a * 0.5); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x + Math.cos(q) * d * 0.8, y + Math.sin(q) * d * 0.8 + v * v * 24); ctx.stroke(); }
    }
  },

  // ----- Pip and Bo, and the fire
  fire: { x: 288, y: 458 },
  heroes(T) {
    const t = this.t, u = reduceMotion ? 0 : t % 21, night = T.n > 0.75, hop = (a, l = 0.55, h = 26) => { const k = (u - a) / l; return k > 0 && k < 1 ? 4 * h * k * (1 - k) : 0; }, S = 2.9;
    const look = [clamp(0.5 + this._mx * 0.6, -1, 1), clamp(-0.35 + this._my * 0.6, -1, 1)];
    const A = [{ x: 126, face: 1 }, { x: 212, face: 1 }];
    // a little play that goes round: they look out, hop, wave, touch hands, point at something far away
    A[0].h = hop(3) + hop(3.7) + hop(12.2, 0.7, 34); A[1].h = hop(3.35) + hop(12.2, 0.7, 34) + hop(16); A[0].o = {}; A[1].o = {};
    if (u > 5.5 && u < 8) { for (const q of A) { q.o.pose = 'cheer'; q.o.gaze = [0, 0.1]; } A[1].face = -1; }
    if (u > 11.6 && u < 13.4) { A[0].x += 5; A[1].x -= 5; A[1].face = -1; A[0].o.hands = [null, [12.6, -23]]; A[1].o.hands = [[-12.6, -23], null]; }
    if (u > 14.4 && u < 18) { A[1].o.hands = [null, [20, -26 - Math.sin(t * 6) * 0.8]]; A[1].o.mood = 'wow'; A[1].o.gaze = [1, -0.6]; A[0].o.gaze = [1, -0.6]; }
    if (night) { const boom = (t / 1.15) % 1 < 0.45; for (const q of A) { q.o.gaze = [1, -0.8]; q.o.mood = boom ? 'wow' : 'happy'; if (u > 8 && u < 11) q.o.pose = 'cheer'; } }
    A.forEach((q, id) => { const h = q.h, y = this.hill(q.x) + 1; ctx.fillStyle = `rgba(24,40,30,${0.3 - h * 0.004})`; ctx.beginPath(); ctx.ellipse(q.x, y + 1, 32 - h * 0.3, 5.4, 0, 0, 6.3); ctx.fill(); Lens.hero(id, q.x, y - h, Object.assign({ s: S, face: q.face, air: h > 1, vy: h > 1 ? -60 : 0, gaze: look }, q.o)); });
  },
  liveFront(T) {
    const t = this.t, { x, y } = this.fire, k = clamp((T.n - 0.2) / 0.4, 0, 1);
    if (k > 0) {
      ctx.save(); for (const [w, h, col, v] of [[15, 38, '#ff6a2a', 0], [10.5, 28, '#ffa53a', 1.4], [6, 18, '#ffe48a', 2.6]]) { const a = Math.sin(t * 9 + v) * 2.4, hh = h * k * (0.86 + 0.14 * Math.sin(t * 13 + v)); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w, y - 5); ctx.quadraticCurveTo(x - w * 1.1, y - hh * 0.5, x + a, y - 5 - hh); ctx.quadraticCurveTo(x + w * 1.1, y - hh * 0.5, x + w, y - 5); ctx.quadraticCurveTo(x, y + 2, x - w, y - 5); ctx.fill(); }
      ctx.globalCompositeOperation = 'lighter'; this.glow(x, y - 16, 120 + Math.sin(t * 8) * 5, '#ff9a4a', 0.4 * k); this.glow(x, y - 14, 40, '#ffd27a', 0.6 * k);
      for (let i = 0; i < 8; i++) { const u = (t * 0.45 + i / 8) % 1; this.glow(x + Math.sin(t * 2 + i * 2) * 9 * u + (i - 4) * 2, y - 18 - u * 92, 4, '#ffb45a', k * (1 - u)); } ctx.restore();
      Lumen.lamp(x, y - 18, 230, '#ffa050', 0.9 * k * (0.92 + 0.08 * Math.sin(t * 11)));
    }
    if (T.n < 0.3) for (let i = 0; i < 3; i++) { // butterflies
      const a = t * (0.4 + i * 0.09) + i * 2.2, bx = 780 + Math.sin(a) * 74 + i * 26, by = 440 + Math.sin(a * 1.7) * 24, w = Math.abs(Math.sin(t * 11 + i)); ctx.fillStyle = ['#ffb03a', '#8fd0ff', '#ff9ac0'][i]; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(bx + s * 4 * w, by, 4.4 * w + 0.6, 5.4, s * 0.4, 0, 6.3); ctx.fill(); } ctx.fillStyle = '#4a3a3a'; ctx.fillRect(bx - 0.7, by - 4, 1.4, 8);
    } else { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const a = t * (0.2 + (i % 5) * 0.05) + i * 1.9, fx = 700 + (i * 53) % 270 + Math.sin(a) * 26, fy = 430 + (i * 29) % 70 + Math.cos(a * 1.3) * 14; this.glow(fx, fy, 9, '#d9ff8a', 0.8 * clamp(T.n * 2 - 0.8, 0, 1) * Math.max(0, Math.sin(t * 1.4 + i * 2.3))); } ctx.restore(); }
  },

  // a copy of the picture that covers a box of any other shape (js/previews/preview-core.js calls it for the title)
  mirror(cv) {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const odd = Math.abs(w / h - W / H) > 0.06; cv.style.visibility = odd ? 'visible' : 'hidden'; if (!odd) return;
    const d = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(w * d), ch = Math.round(h * d); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    const k = Math.max(cw / canvas.width, ch / canvas.height), sw = cw / k, sh = ch / k, mid = w < h ? 0.17 : 0.5; cv.getContext('2d').drawImage(canvas, clamp(canvas.width * mid - sw / 2, 0, canvas.width - sw), canvas.height - sh, sw, sh, 0, 0, cw, ch);
  },
};
LOST.push(() => { TitleScene.L = null; });
window.addEventListener('pointermove', e => { TitleScene.mx = (e.clientX / innerWidth - 0.5) * 2; TitleScene.my = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });

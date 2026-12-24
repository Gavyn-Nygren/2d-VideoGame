/* Pip & Bo - World 6: the five pools of 6-4 Sumo Bounce: what stands where, the water, the mats, and the skies (Backdrop
   scenes). The things themselves are painted in pool-art.js (POOLART). X = 0 is the middle of the mat, y = 0 the water.

     POOL.props(place)              what stands on the shore, from the back to the front: [{ k, x, y, b, f(c), flip }, ...]
     POOL.shore(place, X, wy)       draws it        POOL.paint(c, place)   all of it at once, for a level preview
     POOL.seats(place)              who watches: [x, y, animal, side, ring colour or null]
     POOL.water(place, X, wy, ...)  the surface behind the mat, or the rows of waves before it
     POOL.mat(place, hw)            the mat, hw to each side, its top at 0, 0; POOL.under(place, hw): how deep it hangs
     POOL.arm(pts, w)               one arm of the octopus, bent through four points
     POOL.lamps                     where the lanterns of the lagoon hang, for the light */
'use strict';

const POOL = {
  look: {
    garden: { sun: [760, 110], shadowTint: '#2f3f86' }, park: { sun: [480, 90], lightTint: '#fff3d2', shadowTint: '#1f4f8a' }, sky: { sun: [170, 330], sunCol: '#ffd9a0', lightTint: '#ffeccf', shadowTint: '#5a4a92' },
    night: { day: 0.84, sun: [700, 120], sunCol: '#cfe0ff', lightTint: '#d8e6ff', shadowTint: '#0f1c4a', rays: 0 }, sea: { sun: [480, 390], sunCol: '#ffb06a', lightTint: '#ffdcb0', shadowTint: '#40205a' },
  },
  R: { garden: 700, park: 820, sky: 1150, night: 640, sea: 820 },
  // a mat's body: where it begins under the top, how thick it is at the rim, how far its belly hangs
  BODY: { garden: [6, 34, 26], park: [5, 36, 20], sky: [4, 24, 4], night: [0, 24, 40], sea: [4, 26, 24] },
  WATER: {
    garden: { deep: '#2c6a80', mid: '#4d97a6', lite: '#9ccfcb', foam: '#f4f2e2', line: '#1d4454' }, park: { deep: '#1f6f74', mid: '#3fa09c', lite: '#a6d8c4', foam: '#f7f3e2', line: '#174a4e' },
    night: { deep: '#101d3c', mid: '#1f3d66', lite: '#4d7fa0', foam: '#cfe2ea', line: '#0a1226' }, sea: { deep: '#3d2a55', mid: '#7c5478', lite: '#d99a8a', foam: '#fbe2c4', line: '#281a3c' },
  },
  lamps: [-600, -330, 330, 600], cap: (x, R) => POOLART.cap(x, R), _props: {},
  seats(place) {
    return { garden: [[-560, -10, 'bear', 0, null], [-505, -10, 'cat', 1, null], [-395, 8, 'duck', 0, '#c4934a'], [-335, 11, 'pig', 0, '#a94a36'], [345, 9, 'frog', 1, '#4a698c'], [405, 12, 'bunny', 1, '#a94a36'], [250, -11, 'fox', 1, null], [292, -11, 'sheep', 0, null], [-250, -11, 'bunny', 0, null], [-205, -11, 'frog', 1, null], [520, -10, 'cat', 1, null]],
      park: [[-545, -11, 'fox', 0, null], [-500, -11, 'duck', 0, null], [-372, 10, 'bear', 0, '#b5623f'], [-256, -11, 'pig', 0, null], [-212, -11, 'bunny', 0, null], [215, -11, 'cat', 1, null], [258, -11, 'frog', 1, null], [372, 10, 'sheep', 1, '#3f7f80'], [500, -11, 'bunny', 1, null], [548, -11, 'bear', 1, null]],
      sky: [], night: [[-515, -10, 'duck', 0, null], [-470, -10, 'cat', 0, null], [-425, -10, 'bunny', 0, null], [-356, 10, 'fox', 0, '#a94a36'], [352, 10, 'pig', 1, '#4a698c'], [415, -10, 'frog', 1, null], [462, -10, 'sheep', 1, null], [510, -10, 'bear', 1, null]],
      sea: [[-440, 10, 'duck', 0, '#c4934a'], [-372, 14, 'frog', 0, '#a94a36'], [410, 10, 'bunny', 1, '#4a698c'], [478, 14, 'pig', 1, '#75895a'], [-505, 14, 'sheep', 0, '#a94a36']] }[place];
  },
  props(place) {
    if (this._props[place]) return this._props[place]; const A = POOLART, L = [], add = (k, x, y, b, f, flip) => L.push({ k: 'pl' + k, x, y, b, f, flip }), both = (k, x, y, b, f) => { add(k, -x, y, b, f); add(k, x, y, b, f, true); };
    const bush = (x, y, s, leaf, berry, v) => add('bush' + s + leaf + v, x, y, [-s, -s * 1.25, s, 12], c => QB.bush(c, 0, 0, s, { leaf, berry }, v)), rim = () => { for (let i = -5; i < 5; i++) { const v = ((i * 7 + 35) % 3); add('rim' + place + v, i * 160, 0, [-3, -22, 165, 18], c => A.rim[place](c, v)); } };
    if (place === 'garden') {
      for (let i = -3; i < 3; i++) add('fence', i * 240, -14, [-6, -62, 252, 10], c => QB.fence(c, 0, 244, () => 0, 48, '#a48f70', 3)); for (let i = 0; i < 19; i++) { const v = i % 4; bush(-730 + i * 81 + (i * 37 % 20), -12, [58, 48, 64, 52][v], ['#5f7f3e', '#74904a', '#4f7040', '#6b8a46'][v], [null, '#c98a86', null, '#d9b45e'][v], v + 1); }
      add('hutA', -640, -14, [-68, -182, 68, 8], c => A.hut(c, '#7f957f', 3)); add('hutB', -536, -14, [-68, -182, 68, 8], c => A.hut(c, '#b06a52', 5)); add('tower', 660, -10, [-130, -310, 50, 14], c => A.tower(c));
      for (const x of [-700, -468, -318, 318, 470, 560]) add('pole', x, -12, [-9, -200, 9, 8], c => { QB.beam(c, 0, 3, 0, -186, 5, '#8a6a4c', 4); YP.form(c, YP.oval(0, -190, 4, 4.4), '#c79a48', { w: 1.1, size: [1, 4] }); }); for (const [a, b] of [[-468, -318], [318, 470]]) add('flags' + (b - a), a, -196, [-4, -6, b - a + 4, 52], c => YARD.bunting(c, 0, 0, b - a, 0, 24)); add('flags90', 470, -196, [-4, -6, 94, 44], c => YARD.bunting(c, 0, 0, 90, 0, 16));
      add('parR', -396, -12, [-66, -146, 68, 6], c => A.parasol(c, '#b5533c', 2)); add('chairB', -440, -10, [-46, -62, 40, 6], c => A.deckchair(c, '#4a698c')); add('parO', 404, -12, [-66, -146, 68, 6], c => A.parasol(c, '#c4934a', 6)); add('chairR', 446, -10, [-46, -62, 40, 6], c => A.deckchair(c, '#a94a36'), true);
      for (const [x, k, r] of [[-586, 0, 1], [600, 1, 2], [-300, 1, 3], [306, 0, 4]]) add('pot' + k, x, -10, [-38, -66, 38, 6], c => A.pot(c, k ? '#c98a86' : '#b5493c', k + 2)); for (const [x, k, r] of [[-352, 0, 15], [-150, 1, 17], [150, 0, 17], [356, 1, 14]]) add('ball' + k + r, x, -12 - r, [-r - 3, -r - 3, r + 3, r + 3], c => A.ball(c, r, k ? '#4a698c' : '#a94a36', k ? '#dcb45e' : A.CREAM, k + 1));
      rim(); add('ladder', -300, 0, [-16, -40, 40, 44], c => A.ladder(c)); add('ladder', 440, 0, [-16, -40, 40, 44], c => A.ladder(c));
    } else if (place === 'park') {
      both('palmA', 582, -12, [-180, -280, 180, 12], c => A.palm(c, 190, 24, 3)); both('palmB', 346, -12, [-130, -190, 130, 12], c => A.palm(c, 128, -18, 6)); both('palmC', 752, -12, [-180, -300, 180, 12], c => A.palm(c, 216, -26, 9)); for (let i = 0; i < 21; i++) { const v = i % 3; add('fern' + v, -720 + i * 72, -12, [-46, -58, 46, 10], c => QB.fern(c, 0, 0, 52, { leaf: ['#4f7f48', '#6d9450', '#3f6d4a'][v] }, v + 2)); }
      add('slideL', -676, -12, [-80, -394, 262, 16], c => { c.scale(-1, 1); A.slide(c, '#b5623f', '#4f7a74', 2); }); add('slideR', 676, -12, [-262, -394, 80, 16], c => A.slide(c, '#c4934a', '#a5553f', 5)); both('pump', 436, -12, [-18, -86, 40, 6], c => A.pump(c)); both('pump', 170, -12, [-18, -86, 40, 6], c => A.pump(c)); rim();
    } else if (place === 'night') {
      both('willow', 668, -8, [-210, -330, 210, 16], c => QB.tree(c, 0, 0, 310, { leaf: '#3f6a52', trunk: '#4a3a44' }, 3, 'willow')); for (let i = 0; i < 17; i++) { const v = i % 3; add('reed' + v, -720 + i * 90 + (i * 31 % 24), -8, [-44, -100, 44, 12], c => QB.reeds(c, 0, 0, [92, 74, 84][v], { leaf: ['#33584e', '#3f6a52', '#2c4c4a'][v] }, v + 2)); }
      for (let i = 0; i < 11; i++) add('pile', -722 + i * 144.4, 6, [-9, -44, 9, 32], c => QB.beam(c, 0, 28, 0, -38, 9, '#4f3832', 4)); rim(); for (const x of this.lamps) add('lamp', x, -12, [-50, -172, 50, 16], c => A.lamppost(c)); for (const [a, b] of [[-600, -330], [330, 600], [-760, -600], [600, 760]]) { const w = b - a; add('cord' + w, a, -152, [-4, -4, w + 4, 74], c => { Quill.line(c, [0, 0, w * 0.25, 24, w / 2, 32, w * 0.75, 24, w, 0], 1.6, YP.ink, { smooth: true, a: 0, b: 0, wob: 0 }); const n = w > 200 ? 5 : 3; for (let i = 1; i <= n; i++) { const u = i / (n + 1); c.save(); c.translate(w * u, 32 * 4 * u * (1 - u) + 17); c.scale(0.6, 0.6); A.lantern(c, ['#c9693c', '#d9a03c', '#b9506a'][i % 3], i); c.restore(); } }); }
      for (const x of this.lamps) for (const d of [-30, 30]) add('lant' + (d < 0), x + d, -116, [-22, -34, 22, 34], c => A.lantern(c, d < 0 ? '#c9583c' : '#d9a03c', d < 0 ? 1 : 2)); add('boat', -604, 10, [-68, -48, 70, 14], c => A.boat(c));
    } else if (place === 'sea') {
      add('stackA', -676, 6, [-170, -390, 200, 26], c => A.stack(c, 210, 200, 3, [[-34, -190, 150, -34, 4], [30, -190, 120, 30, 9]])); add('stackB', 690, 6, [-200, -400, 180, 26], c => A.stack(c, 230, 226, 11, [[20, -216, 140, -36, 5]])); add('stackC', -560, 12, [-80, -120, 80, 26], c => A.stack(c, 116, 92, 6)); add('stackD', 566, 12, [-80, -100, 80, 26], c => A.stack(c, 104, 70, 8));
      add('net', -486, 6, [-64, -114, 64, 32], c => A.net(c)); add('buoyR', 356, 4, [-20, -62, 20, 12], c => A.buoy(c, '#a94a36')); add('buoyG', -318, 6, [-20, -62, 20, 12], c => A.buoy(c, '#4f7f6a'));
    }
    return (this._props[place] = L);
  },
  shore(place, X, wy) { const V = Cam.view(); for (const q of this.props(place)) { const x0 = q.flip ? -q.b[2] : q.b[0], x1 = q.flip ? -q.b[0] : q.b[2]; if (!Quill.scouting && (X + q.x + x1 < V.x - 10 || X + q.x + x0 > V.x + V.w + 10)) continue; const sp = YP.sp(q.k, q.b, q.f); if (q.flip) YP.put(sp, X + q.x, wy + q.y, 0, -1, 1); else blitSprite(sp, X + q.x, wy + q.y); } },
  paint(c, place) { for (const q of this.props(place)) { c.save(); c.translate(q.x, q.y); if (q.flip) c.scale(-1, 1); YP.on(c, q.f); c.restore(); } },

  // a strip 320 px wide, side by side over the whole picture, d px further on
  row(sp, X, y, d) { const V = Cam.view(), n = Math.floor((V.x - X - d) / 320); for (let i = n; X + d + i * 320 < V.x + V.w; i++) blitSprite(sp, X + d + i * 320, y); },
  water(place, X, wy, t, swell, front) {
    const K = this.WATER[place], a = place === 'sea' ? 6 : 3, z = a * 0.35 + swell * 6, A = POOLART;
    if (!front) { this.row(YP.sp('plwater' + place, [0, 0, 320, 70], c => A.water(c, K, 70)), X, wy - 6, 0); this.row(YP.sp('plcrest0' + place, [0, -10, 320, 60], c => A.crest(c, K, a * 0.8, 58, 3, 0.5)), X, wy + 1 + Math.sin(t * 1.7) * z, -(t * 9) % 320); return; }
    this.row(YP.sp('plcrest1' + place, [0, -12, 320, 50], c => A.crest(c, K, a, 48, 1, 0.62)), X, wy + 8 + Math.sin(t * 1.5 + 1) * z, (t * 13) % 320); this.row(YP.sp('plcrest2' + place, [0, -12, 320, 50], c => A.crest(c, K, a * 1.15, 48, 2, 0.8)), X, wy + 22 + Math.sin(t * 1.3 + 2.4) * z * 1.2, -(t * 18) % 320);
  },

  under(place, hw) { const [, th, belly] = this.BODY[place]; return this.cap(hw, this.R[place]) + th + belly / 2; },
  mat(place, hw, t) {
    const A = POOLART, R = this.R[place], [, th, belly] = this.BODY[place], y = this.cap(hw, R) + th, low = []; for (let i = 0; i <= 14; i++) { const u = i / 14; low.push(hw - hw * 2 * u, y + belly * 2 * u * (1 - u)); }
    if (place === 'sky') for (let i = 0; i < 20; i++) { const x = -266 + i * 28; if (Math.abs(x) < hw - 14) YP.put(YP.sp('plpatch' + i % 6, [-15, -5, 15, 46], c => A.patch(c, i % 6)), x, y + belly * 0.5 * (1 - x * x / hw / hw) - 2, Math.sin(t * 1.6 + i * 0.7) * 0.09); }
    ctx.save(); ctx.beginPath(); for (let i = 0; i <= 24; i++) { const x = -hw + hw * 2 * i / 24; ctx.lineTo(x, this.cap(x, R) - 4); } for (let i = 0; i < low.length; i += 2) ctx.lineTo(low[i], low[i + 1]); ctx.closePath(); ctx.clip(); blitSprite(YP.sp('plmat' + place, [-284, -6, 284, 132], c => A.mats[place](c)), 0, 0);
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; for (const [w, a] of [[22, 0.16], [12, 0.2]]) { ctx.strokeStyle = `rgba(26,14,30,${a})`; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i < low.length; i += 2) ctx.lineTo(low[i], low[i + 1]); ctx.stroke(); } ctx.restore(); Quill.line(ctx, [hw, this.cap(hw, R), ...low, -hw, this.cap(hw, R)], 2.4, YP.ink, { a: 0, b: 0, wob: 0.3, seed: 5 });
  },
  end(place) { return YP.sp('plend' + place, [-26, -26, 26, 48], c => POOLART.ends[place](c)); },

  // the straight arm of POOLART.arm laid along the curve p[0] .. p[3], slice by slice; side 1 or -1: where its suckers look
  arm(p, w, side = 1) {
    const sp = YP.sp('plarm', [-34, -34, 264, 34], c => POOLART.arm(c)), kx = sp.width / 298, N = 40, Q = []; let L = 0; for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u, x = v * v * v * p[0][0] + 3 * v * v * u * p[1][0] + 3 * v * u * u * p[2][0] + u * u * u * p[3][0], y = v * v * v * p[0][1] + 3 * v * v * u * p[1][1] + 3 * v * u * u * p[2][1] + u * u * u * p[3][1]; if (i) L += Math.hypot(x - Q[i - 1][0], y - Q[i - 1][1]); Q.push([x, y, L]); }
    const z = w / 28.4, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; for (let i = 0; i < N; i++) { const a = Q[i], b = Q[i + 1], s0 = a[2] / L * 262, s1 = b[2] / L * 262 + (i < N - 1 ? 1.6 : 2), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.01) continue; ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); ctx.scale(1, side); ctx.drawImage(sp, (s0 + 34) * kx, 0, Math.min(sp.width - (s0 + 34) * kx, (s1 - s0) * kx), sp.height, 0, -34 * z, l * (s1 - s0) / (b[2] - a[2]) * L / 262, 68 * z); ctx.restore(); } ctx.imageSmoothingEnabled = sm;
  },
};

/* ---------- the skies ---------- */
Backdrop.scene('sumogarden', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#2f8fe0'], [0.4, '#74c6f2'], [0.7, '#c6eef6'], [1, '#fff3d0']], { sun: [760, 110, 36, '#fff0a0'], seed: 6 }); },
  clouds: { n: 7, y: [70, 230], w: [120, 340], pal: { lite: '#ffffff', mid: '#e6f2fc', dark: '#a9cdec' }, speed: 6, par: 0.04, seed: 5 },
  layers: [
    { par: 0.08, w: 1.5, blur: 0.8, paint(c, w, h, R, p) { const f = Brush.ridge(52, w, 338, 30, 4); yardWoods(c, w, p, R, f, 70, [26, 48], ['#7fc0a4', '#6fb59a'], ['oak', 'pine']); Brush.hill(c, w, h, f, { top: '#96d2a8', bot: '#84c89a', rim: '#dff6d2', seed: 3 }); } },
    { par: 0.2, w: 1.8, paint(c, w, h, R, p) { const f = Brush.ridge(62, w, 372, 16, 3); yardWoods(c, w, p, R, f, 30, [44, 80], ['#66b856', '#7fc45a', '#53a55c'], ['oak', 'poplar', 'birch']); Brush.hill(c, w, h, f, { top: '#9bd76c', bot: '#66b65c', rim: '#ecfbae', tex: 'grass', seed: 6 }); const cs = [['#e2574c', '#fff3dc'], ['#4f86d8', '#fdeccb'], ['#6a5aa0', '#dff0f0'], ['#3f9a7a', '#fff0d0'], ['#d8842a', '#f6e0ea'], ['#c8506a', '#e6f0dc']]; for (let i = 0; i < 9; i++) { const x = (i + 0.4) / 9 * w; p(x, 90, X => Brush.house(c, X, f(x) + 12, 78 + (i * 7 % 4) * 9, { roof: cs[i % 6][0], wall: cs[i % 6][1] }, i + 2)); } } },
    { par: 0.4, w: 2, paint(c, w, h, R, p) { const f = Brush.ridge(72, w, 432, 12, 3); yardWoods(c, w, p, R, f, 13, [120, 190], ['#4fa348', '#62b04a', '#3f9650'], ['oak', 'blossom', 'birch', 'oak', 'poplar']); for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 40, X => Brush.bush(c, X, f(x) + 8, R(40, 66), { leaf: '#4a9d47', berry: i % 3 ? null : '#ff8fb0' }, i)); } Brush.hill(c, w, h, f, { top: '#74c04c', bot: '#459648', rim: '#dbf890', tex: 'grass', seed: 8 }); } },
  ],
  live(t, k, at) { if (k === 0) BackLife.birds(t, 7, 160, 15); if (k === 1) for (const u of [0.044, 0.377, 0.71]) { const q = at(W * 1.8 * u + 16, 296); if (q.on) BackLife.smoke(t, q.x, q.y, 0.6 * q.s); }
    if (k === 1) { const w = W * 1.8, u = 0.2, q = at(w * u, Brush.ridge(62, w, 372, 16, 3)(w * u) + 5); if (q.on) YP.live(() => { const s = q.s, hx = q.x + 7 * s, hy = q.y - 21 * s, kx = q.x + (74 + Math.sin(t * 0.3) * 16) * s, ky = q.y - (178 + Math.sin(t * 0.8) * 7) * s, a = 0.5 + Math.sin(t * 0.7) * 0.14; Quill.line(ctx, [hx, hy, (hx + kx) / 2 + 12 * s, (hy + ky) / 2 + 22 * s, kx, ky], 0.9, 'rgba(60,46,44,0.8)', { smooth: true, wob: 0 }); const T1 = []; for (let i = 0; i < 9; i++) T1.push(kx - Math.sin(a) * 20 - i * 5 + Math.sin(t * 3 + i) * 3, ky + Math.cos(a) * 20 + i * 5); Quill.line(ctx, T1, 1.1, 'rgba(60,46,44,0.8)', { smooth: true, wob: 0 }); for (let i = 2; i < 9; i += 2) { ctx.fillStyle = i % 4 ? '#b5563c' : '#4a698c'; ctx.beginPath(); ctx.moveTo(T1[i * 2] - 4, T1[i * 2 + 1] - 2.4); ctx.lineTo(T1[i * 2] + 4, T1[i * 2 + 1] + 2.4); ctx.lineTo(T1[i * 2] + 4, T1[i * 2 + 1] - 2.4); ctx.lineTo(T1[i * 2] - 4, T1[i * 2 + 1] + 2.4); ctx.fill(); } YP.put(YP.sp('plkite', [-24, -36, 24, 40], c => POOLART.kite(c)), kx, ky, a, 0.62 * s); ctx.save(); ctx.translate(q.x, q.y); ctx.scale(0.56 * s, 0.56 * s); YARD.critter(ctx, 'bunny', { mood: 'joy', arms: [[4, -30], [13, -36]], scarf: '#c4934a' }); ctx.restore(); }); } },
});
Backdrop.scene('sumopark', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#0f8fd8'], [0.36, '#4fc6ee'], [0.7, '#b4f0ee'], [1, '#fff6cc']], { sun: [480, 90, 40, '#fff6b0'], seed: 2 }); },
  clouds: { n: 5, y: [60, 190], w: [90, 260], pal: { lite: '#ffffff', mid: '#e2f8fb', dark: '#9ad8e8' }, speed: 8, par: 0.05, seed: 3 },
  layers: [
    { par: 0.07, w: 1.5, blur: 0.8, paint(c, w, h, R, p) { c.fillStyle = '#5fc0dc'; c.fillRect(0, 372, w, 170); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(R(0, w), 376 + R(0, 40), R(12, 50), 1.6); } const f = Brush.ridge(12, w, 372, 26, 4); yardWoods(c, w, p, R, x => f(x) + 14, 60, [22, 46], ['#7fb8a4', '#8fc4a0'], ['oak', 'poplar', 'oak']); Brush.hill(c, w, h, x => f(x) + 14, { top: '#7fcfb0', bot: '#5fb89a', rim: '#d8f6d2', seed: 3 }); } },
    { par: 0.2, w: 1.8, paint(c, w, h, R, p) { // lookouts with chutes, and the great bucket in its frame
      const f = Brush.ridge(22, w, 404, 12, 3), cols = [['#b5623f', '#4f7a74'], ['#4f8a88', '#a5553f'], ['#c4934a', '#5d7a9e'], ['#75895a', '#a5553f'], ['#b9788a', '#4f7a74'], ['#5d7a9e', '#8a5d3a']]; for (const [u, s, d, i] of [[0.06, 0.6, 1, 0], [0.2, 0.74, -1, 1], [0.34, 0.56, 1, 2], [0.47, 0.7, 1, 3], [0.74, 0.76, -1, 4], [0.9, 0.58, 1, 5]]) p(u * w, 200, X => YP.on(c, k => { k.save(); k.translate(X, f(u * w) + 8); k.scale(s * d, s); POOLART.slide(k, cols[i][0], cols[i][1], i + 2); k.restore(); })); p(0.6 * w, 80, X => YP.on(c, k => { k.save(); k.translate(X, 214); POOLART.gantry(k); k.restore(); }));
      yardWoods(c, w, p, R, f, 26, [36, 64], ['#4fb878', '#7fd06a', '#3f9f78'], ['oak', 'poplar']); Brush.hill(c, w, h, f, { top: '#ffe2a0', bot: '#f0b860', rim: '#fffbe0', seed: 6 }); } },
    { par: 0.42, w: 2, paint(c, w, h, R, p) { const f = Brush.ridge(32, w, 446, 8, 3); for (let i = 0; i < 12; i++) { const x = (i + R(0.1, 0.8)) / 12 * w; { const q = [R(110, 190), R(-34, 34)]; p(x, 150, X => YP.on(c, k => { k.save(); k.translate(X, f(x) + 8); POOLART.palm(k, q[0], q[1], i + 3); k.restore(); })); }; } for (let i = 0; i < 24; i++) { const x = R(0, w); p(x, 40, X => Brush.fern(c, X, f(x) + 8, R(40, 60), { leaf: '#3fae6a' }, i)); } Brush.hill(c, w, h, f, { top: '#7fd06a', bot: '#3f9f6a', rim: '#e6ffb0', tex: 'grass', seed: 8 }); } },
  ],
  live(t, k, at) { if (k === 0) BackLife.birds(t, 6, 130, 18, 'rgba(255,255,255,0.8)', 1.1); if (k === 1) { const q = at(W * 1.8 * 0.6, 214); if (q.on) YP.live(() => { const u = t / 6 % 1, a = u > 0.82 ? Math.sin((u - 0.82) / 0.18 * 3.14) * 1.9 : 0, o = clamp((u - 0.86) * 30, 0, 1) * clamp((0.985 - u) * 30, 0, 1); ctx.translate(q.x, q.y); ctx.scale(q.s, q.s); if (o > 0) { ctx.save(); ctx.globalAlpha *= o; YP.pic('plpour', [-4, -12, 52, 216], c => POOLART.pour(c), 16, 6); ctx.restore(); } ctx.save(); ctx.rotate(a); YP.pic('plbucket', [-34, -30, 34, 32], c => POOLART.bucket(c)); ctx.restore(); Quill.line(ctx, [-46, -4, -28, -4], 3, YP.ink, { wob: 0 }); Quill.line(ctx, [28, -4, 46, -4], 3, YP.ink, { wob: 0 }); }); } },
});
Backdrop.scene('sumosky', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#5a7fd8'], [0.32, '#a3b4ee'], [0.56, '#ffd2c4'], [0.78, '#ffe6b8'], [1, '#fff6e0']], { sun: [170, 330, 48, '#fff2b8'], seed: 8 }); },
  clouds: { n: 9, y: [80, 330], w: [90, 300], pal: { lite: '#ffffff', mid: '#fde4dc', dark: '#c4b0e0' }, speed: 14, par: 0.06, seed: 9 },
  layers: [
    { par: 0.08, w: 1.5, blur: 1, paint(c, w, h, R, p) { Brush.range(c, w, h, { base: 420, amp: 170, n: 6, col: '#a08fd0', lite: '#e0c4e4', dark: '#8472ba', haze: '#ffe0d2', snow: '#fff8f4', seed: 22 }); for (let i = 0; i < 26; i++) { const x = R(0, w); p(x, 200, X => Brush.cloud(c, X, 420 + R(-14, 40), R(140, 300), { lite: '#fff6f0', mid: '#f8dcdc', dark: '#c0a8dc' }, i)); } c.fillStyle = '#f6dcdc'; c.fillRect(0, 440, w, 110); } },
    { par: 0.22, w: 1.8, paint(c, w, h, R, p) { for (let i = 0; i < 30; i++) { const x = R(0, w); p(x, 230, X => Brush.cloud(c, X, 446 + R(-16, 46), R(180, 360), { lite: '#ffffff', mid: '#ffe8de', dark: '#cbb2de' }, i + 40)); } c.fillStyle = '#ffeae2'; c.fillRect(0, 476, w, 80); } },
  ],
  liveSky(t) { YP.live(() => { for (const [i, x, y, s, a] of [[0, 620, 160, 0.42, '#b04f33'], [1, 860, 240, 0.29, '#4f8a80'], [2, 330, 220, 0.25, '#c4934a'], [3, 90, 140, 0.34, '#5d7a9e'], [4, 480, 290, 0.17, '#9a5a78']]) YP.pic('plfar' + i, [-46, -48, 46, 74], c => { c.scale(s, s); for (const d of [-1, 1]) Quill.line(c, [d * 10, 128, d * 18, 146], 2.4, YP.ink, { wob: 0 }); POOLART.balloon(c, a, i + 2); c.translate(0, 144); c.scale(0.8, 0.8); POOLART.basket(c); POOLART.basket(c, true); }, ((x - t * (9 + i * 2)) % 1160 + 1160) % 1160 - 100, y + Math.sin(t * 0.5 + i * 2) * 9); }); },
  live(t, k) { if (k === 0) BackLife.birds(t, 11, 210, -22, 'rgba(90,60,120,0.6)', 1.2); },
});
Backdrop.scene('sumonight', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#0c1640'], [0.4, '#1f3a78'], [0.7, '#3f6fa4'], [1, '#7fb4c4']], { seed: 4 }); const R = Brush.rng(3); for (let i = 0; i < 170; i++) { c.fillStyle = `rgba(255,250,225,${R(0.3, 1)})`; circleOn(c, R(0, w), R(0, h * 0.62), R(0.5, 1.6)); c.fill(); } YP.on(c, k => { const g = k.createRadialGradient(700, 120, 40, 700, 120, 210); g.addColorStop(0, 'rgba(255,248,214,0.42)'); g.addColorStop(0.35, 'rgba(214,226,240,0.16)'); g.addColorStop(1, 'rgba(180,206,240,0)'); k.fillStyle = g; k.fillRect(480, 0, 440, 340); const M = YP.oval(700, 120, 44); YP.form(k, M, '#f0e6c6', { w: 1.2, ink: '#6a7298', size: [4, 14], cross: false, a: 0.3 }); for (const [x, y, r] of [[684, 106, 9], [716, 134, 12], [714, 98, 5], [688, 142, 6], [724, 112, 4]]) { YP.e(k, x, y, r, r * 0.86, 'rgba(176,164,146,0.42)'); YP.e(k, x + r * 0.16, y - r * 0.14, r * 0.7, r * 0.58, 'rgba(150,140,130,0.3)'); } }); },
  clouds: { n: 4, y: [90, 220], w: [120, 300], pal: { lite: '#7f9ad0', mid: '#4f6ba8', dark: '#2a3f78' }, speed: 4, par: 0.04, seed: 12 },
  layers: [
    { par: 0.08, w: 1.5, blur: 0.8, paint(c, w, h) { Brush.range(c, w, h, { base: 396, amp: 210, n: 7, col: '#2f4a86', lite: '#5a7ab4', dark: '#1f3468', haze: '#4f7aa4', seed: 42 }); } },
    { par: 0.2, w: 1.8, paint(c, w, h, R, p) { const f = Brush.ridge(82, w, 386, 24, 3); yardWoods(c, w, p, R, f, 44, [40, 84], ['#1f4f5a', '#2a5f5e', '#1a4454'], ['pine', 'oak', 'pine']); Brush.hill(c, w, h, f, { top: '#2f6a66', bot: '#1f4a5a', rim: '#7fc4a8', tex: 'grass', seed: 6 }); for (const [u, s] of [[0.2, 1], [0.52, 1.2], [0.8, 0.9]]) p(u * w, 90, X => YP.on(c, k => { k.save(); k.translate(X, f(u * w) + 10); POOLART.pagoda(k, s); k.restore(); })); } },
    { par: 0.42, w: 2, paint(c, w, h, R, p) { const f = Brush.ridge(92, w, 446, 10, 3); for (let i = 0; i < 40; i++) { const x = R(0, w); p(x, 40, X => Brush.reeds(c, X, f(x) + 10, R(50, 96), { leaf: '#1f4a52' }, i)); } for (let i = 0; i < 20; i++) { const x = R(0, w); p(x, 40, X => Brush.bush(c, X, f(x) + 8, R(40, 70), { leaf: '#22545a', berry: i % 4 ? null : '#ffd07a' }, i)); } Brush.hill(c, w, h, f, { top: '#2a5f5e', bot: '#163a4a', rim: '#6ab49a', tex: 'grass', seed: 8 }); } },
  ],
  live(t, k) { if (k === 1) YP.live(() => { for (let i = 0; i < 9; i++) { const x = ((i * 131 + t * (5 + i % 3)) % 1100) - 60, y = 330 - ((t * 7 + i * 47) % 300), s = 0.55 + (i % 3) * 0.2, g = ctx.createRadialGradient(x, y, 1, x, y, 28 * s); g.addColorStop(0, 'rgba(255,206,120,0.5)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; circle(x, y, 28 * s); ctx.fill(); YP.put(YP.sp('plskylamp', [-12, -18, 12, 15], c => POOLART.skylamp(c)), x, y, Math.sin(t + i) * 0.08, s); } }); },
});
Backdrop.scene('sumosea', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#3a2f7a'], [0.26, '#8a4a92'], [0.48, '#e8686a'], [0.68, '#ffa45a'], [1, '#ffe08a']], { sun: [480, 390, 70, '#ffe08a'], seed: 5 }); },
  clouds: { n: 8, y: [60, 270], w: [120, 380], pal: { lite: '#ffd0a4', mid: '#e88a86', dark: '#8a4f92' }, speed: 7, par: 0.05, seed: 6 },
  layers: [
    { par: 0.06, w: 1.4, paint(c, w, h, R, p) { const g = c.createLinearGradient(0, 392, 0, 540); g.addColorStop(0, '#ffb064'); g.addColorStop(0.4, '#c8628a'); g.addColorStop(1, '#5a3f86'); c.fillStyle = g; c.fillRect(0, 392, w, 150); for (let i = 0; i < 130; i++) { const x = R(0, w), y = 394 + R(0, 70), d = Math.abs(x - 480 * 1.1); c.fillStyle = d < 130 ? 'rgba(255,240,180,0.75)' : 'rgba(255,200,150,0.3)'; c.fillRect(x, y, R(14, 60), 1.8); } for (const [u, W1, H1] of [[0.13, 210, 60], [0.82, 280, 84], [0.62, 120, 34]]) p(u * w, 180, X => YP.on(c, k => { k.save(); k.translate(X, 396); POOLART.isle(k, W1, H1, u * 20); k.restore(); })); p(w * 0.93, 60, X => YP.on(c, k => { k.save(); k.translate(X, 402); POOLART.lighthouse(k); k.restore(); })); } },
  ],
  live(t, k) { if (k) return; BackLife.birds(t, 9, 230, 13, 'rgba(70,30,80,0.7)', 1.2); YP.live(() => { for (const [i, x0, s, v, col] of [[0, 160, 0.8, 7, '#e9d9b8'], [1, 700, 0.6, -5, '#b5563c'], [2, 900, 1, 6, '#c79a48']]) YP.put(YP.sp('plsail' + i, [-44, -76, 44, 20], c => POOLART.sail(c, col)), ((x0 + t * v) % 1100 + 1100) % 1100 - 70, 418 + s * 12 + Math.sin(t * 1.3 + x0) * 2, Math.sin(t * 1.1 + x0) * 0.03, v > 0 ? s : -s, s); }); },
});

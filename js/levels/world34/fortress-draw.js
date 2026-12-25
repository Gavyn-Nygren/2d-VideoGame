/* Pip & Bo - 34-2 Ice Fortress Raid: what one sees of it, drawn with the pen (Dec 2026). The rules and the hud are in
   ice-fortress-raid.js; the pictures in fortress-art.js, fortress-ground.js, fortress-things.js and fortress-folk.js (FORT). */
'use strict';

(() => {
  const F = FORT, D = NordPen, pen = F.pen.bind(F), INK = D.INK, put = F.put.bind(F), raw = () => Quill.raw(ctx);
  // cold air one can see: curls of the pen in a thin white wash
  for (const i of [0, 1, 2]) pen('gust' + i, [-70, -60, 70, 60], c => {
    const R = Brush.rng(i * 9 + 4), q = []; for (let j = 0; j < 13; j++) { const a = j / 13 * 6.283, r = R(0.72, 1); q.push(Math.cos(a) * 60 * r, Math.sin(a) * 44 * r); } const P = D.blob(q); for (let j = 0; j < 16; j++) Quill.fill(c, D.ell(R(-34, 34), R(-22, 22), R(14, 32), R(9, 20), R(-0.4, 0.4)), 'rgba(232,246,246,0.13)'); Quill.fill(c, P, 'rgba(226,242,244,0.2)');
    const L = []; for (const [x, y, s, d] of [[-26, -4, 1, 1], [16, -16, 0.8, -1], [14, 18, 0.9, 1], [-14, 24, 0.6, -1]]) { const z = [x - 34 * s * d, y + 13 * s]; for (let k = 0; k <= 9; k++) { const a = 1.9 - k * 0.62, r = (15 - k * 1.2) * s; z.push(x + Math.cos(a) * r * d, y + Math.sin(a) * r); } L.push(z); } Quill.lines(c, L, 2.6, 'rgba(66,112,134,0.6)', { smooth: true, seed: i, a: 0.2, b: 0.5 }); Quill.lines(c, L.map(z => z.map((v, k) => (k & 1 ? v - 1.6 : v))), 1.8, 'rgba(255,255,255,0.95)', { smooth: true, seed: i, a: 0.2, b: 0.5 });
    c.fillStyle = 'rgba(255,255,255,0.95)'; for (let j = 0; j < 14; j++) { c.beginPath(); c.arc(R(-54, 54), R(-40, 40), R(1, 2.8), 0, 6.3); c.fill(); } }, 1.1);
  // an iron cup on a bracket, fixed to whatever is on its left; the fire burns at 0, 0
  pen('sconce', [-22, -14, 22, 40], c => { Quill.line(c, [-14, 32, -12, 20, 0, 18, 0, 8], 6, INK, { smooth: true, a: 0, b: 0 }); Quill.line(c, [-14, 32, -12, 20, 0, 18, 0, 8], 3.6, '#59656c', { smooth: true, a: 0, b: 0 }); D.form(c, D.poly([-17, 12, -11, 12, -11, 36, -17, 36]), '#4f5a62', { w: 1.6, ink: '#1c2226' }); D.form(c, D.poly([-11, -3, 11, -3, 6, 10, -6, 10]), '#59656c', { w: 1.8, ink: '#1c2226', seed: 3 }); Quill.lines(c, [[-9, 2, 9, 2]], 1.6, '#c79a48', { a: 0, b: 0 }); });
  // lines over the picture in their own colours, whatever the pen of the level does
  const lines = (L, w, col, a = 1) => { const c = raw(); c.save(); c.lineCap = c.lineJoin = 'round'; c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const q of L) for (let i = 0; i < q.length; i += 2) i ? c.lineTo(q[i], q[i + 1]) : c.moveTo(q[i], q[i + 1]); c.stroke(); c.restore(); };

  delete PICKUP_ART.rune; PICKUP_ART.rune = (c, t) => { const g = ctx, p = F.sp('rune'), b = F.P.rune.box; c = Quill.raw(c); c.save(); c.rotate(Math.sin((t || 0) * 2) * 0.1); if (p !== Quill.none) c.drawImage(p, b[0], b[1], b[2] - b[0], b[3] - b[1]); c.restore(); ctx = g; };

  Object.assign(MODES.icefort, {
    dress(st) {
      const y = IFR.y, P = (l, x, h, key, o) => { const q = F.P[key]; Props.add(l, x * T, y(h), q.box, 'fo' + key, q.paint, o); }, Q = (l, d, key, o) => { const q = F.P[key]; Props.add(l, IFR.x0 + d, IFR.at(d), q.box, 'fo' + key, q.paint, o); }, lamp = (x, yy, r, k, col = '#ffbe6a') => st.lit.push([x, yy, r, col, k]); st.lit = []; st.fires = []; st.men = [];
      const torch = (x, h, l = 'mid', Y = y(h)) => { const q = F.P.torch; Props.add(l, x * T, Y, q.box, 'fotorch', q.paint); st.fires.push([x * T, Y - 82, 0.8]); }, fire = (x, h, k = 1.1) => { P('mid', x, h, 'brazier'); st.fires.push([x * T, y(h) - 42, k]); }, sconce = (x, h, s) => { const q = F.P.sconce; Props.add('back', x * T, y(h), q.box, 'fosconce' + s, s > 0 ? q.paint : (c, ...a) => { c.save(); c.scale(-1, 1); q.paint(c, ...a); c.restore(); }); st.fires.push([x * T, y(h) - 2, 0.6]); };
      const win = (x, h, w = 26, H2 = 46, who = 0, l = 'back') => { P(l, x, h, F.window(w, H2, who)); lamp(x * T, y(h) - H2 * 0.5, w * 3.4, 0.5, '#ffae5a'); }, ban = (x, h, w, H2, s, l = 'back') => P(l, x, h, F.banner(w, H2, s)), tree = (x, h, s, k, l = 'back') => P(l, x, h, F.pine(s, k), { sway: 0.5 }), rune = (x, h, k, l = 'back') => { P(l, x, h, 'rune' + k); lamp(x * T, y(h) - 56, 90, 0.4, '#6ff0d0'); }, man = (x, h, k, f = 1) => st.men.push([x * T, y(h), k, f]), shard = (x, h, s, k, l = 'back') => P(l, x, h, F.shards(s, k)), hang = (x0, x1, h, k) => P('mid', x0, h, F.hang(Math.round((x1 - x0) * T), k));
      // 1 the beach: their ship drawn up on it, their friends who keep their heads down, and the way to the wall
      P('back', 4.6, 0, 'ship'); fire(8.4, 0); man(7, 0, 1); man(9.9, 0, 0, -1); for (const [x, s, k] of [[0.2, 220, 3], [15.2, 150, 4], [23.2, 200, 5], [28.6, 130, 6], [38, 220, 7], [43.8, 140, 8], [51.2, 190, 9], [53.4, 120, 10]]) tree(x, 0, s, k);
      [[18.7, 0], [34.1, 1], [47.1, 2]].forEach(([x, k]) => { P('mid', x, 0, 'shel' + k); lamp(x * T + (k ? -30 : 30), y(0) - 46, 120, 0.6); }); man(17.3, 0, 2); man(33, 0, 3); man(46, 0, 0); man(48.4, 0, 1, -1); rune(30.2, 0, 2); rune(43.6, 0, 5); P('back', 22.2, 0, 'snowman'); P('back', 52.6, 0, 'snowman'); for (const x of [14, 24.4, 38.8, 50.2]) torch(x, 0); torch(41, 1); shard(31.6, 0, 46, 3); shard(54.8, 0, 60, 4);
      // in the ice of the hill, deep down: what the glacier has swallowed
      [[60, 196, 1, 0.94, -0.06, 1], [600, 172, 0, 0.9, 0.34, 1], [1080, 146, 2, 0.8, 0.4, -1], [1560, 166, 1, 0.86, 0.38, -1], [2060, 150, 0, 0.84, 0.3, 1]].forEach(([d, deep, k, z, r, f]) => { const q = F.P['beast' + k]; Props.add('mid', IFR.x0 + d, IFR.at(d) + deep, [-190, -170, 190, 170].map(v => v * z), `fodeep${k}${z}${f}`, (c, ...a) => { c.save(); c.rotate(r); c.scale(z * f, z); q.paint(c, ...a); c.restore(); }); });
      // 2 the wall: a round tower at its corner, what has been in the ice since the beginning, lit windows, dragons that drip
      for (const i of [0, 1, 2, 3]) Props.add('back', 56 * T, y(0) - i * 300, F.P.butt.box, 'fobutt', F.P.butt.paint); Props.add('back', 56 * T, y(0) - 1016, F.P.butt.box, 'fobutt', F.P.butt.paint); P('back', 56, 44, 'buttop'); P('back', 58.2, 44, F.merlons(10));
      { const q = F.P.beast2; Props.add('back', 61.3 * T, y(17), q.box.map(v => v * 0.86), 'fobeast2s', (c, ...a) => { c.save(); c.scale(0.86, 0.86); q.paint(c, ...a); c.restore(); }); } P('back', 70.4, 15.4, 'beast1'); P('back', 80, 4.9, 'beast0');
      for (const [x, h, w, H2, who] of [[66.8, 3.4, 26, 46, 1], [72.4, 4.4, 22, 38, 0], [63, 12.4, 0, 0, 0], [59, 9.4, 22, 38, 1], [59.4, 23.6, 22, 38, 0], [58.9, 33, 26, 46, 1], [81, 30.4, 30, 52, 1], [81.6, 36, 26, 46, 2], [59.2, 39.8, 22, 38, 2], [80.6, 24.6, 22, 38, 0]]) if (w) win(x, h, w, H2, who); ban(79.4, 41.4, 34, 130, 5); win(61.4, 41.2, 22, 38, 1);
      for (const [x, h] of IFR.icicles.slice(0, 2)) P('back', x, h, 'spout'); P('back', 82.6, 14.2, 'chute'); lamp(82.6 * T, y(15), 130, 0.6, '#ff9a4a'); hang(63, 66, 9, 3); hang(69, 77, 9, 4); hang(66, 77, 20, 5); hang(77, 85, 42, 6); shard(61.4, 0, 60, 7); shard(83.4, 0, 80, 8); shard(75.8, 0, 44, 9); torch(68.8, 0, 'back'); torch(75.4, 10, 'back'); torch(67.2, 21, 'back'); P('back', 71.4, 21, 'snowman');
      // 3 the ramparts: a walk between battlements, towers behind it, the horn
      [[79.4, 6], [94.8, 6], [109.6, 2], [116, 2]].forEach(([x, n]) => P('back', x, 44, F.merlons(n))); for (const [x, w, h, s, k] of [[86.4, 100, 300, 3, 1], [97.4, 80, 240, 5, 0], [104.6, 120, 380, 7, 1], [118.4, 96, 280, 9, 0]]) { P('back', x, 44, F.towers(w, h, s, k)); lamp(x * T, y(44) - h * 0.5, w * 1.6, 0.25, '#ffb765'); } P('back', 82.6, 44, 'horn'); P('back', 111.2, 44, 'rack'); for (const x of [81, 90.6, 100.8, 112.4, 119.6]) torch(x, 44, 'back'); ban(104.6, 51, 40, 150, 3); ban(86.4, 51.4, 34, 130, 6); hang(91.2, 92, 44, 1); hang(106.2, 107, 44, 2);
      // 4 the courtyard
      P('mid', 122.9, 20, 'shel1'); lamp(122.9 * T - 30, y(20) - 46, 120, 0.6); for (const [x, h, w, H2, who] of [[124, 29, 26, 46, 1], [128.2, 32.6, 30, 52, 2], [138.4, 33, 30, 52, 1], [143.4, 29, 26, 46, 2]]) win(x, h, w, H2, who); P('back', 133.2, 26.8, 'beast0'); ban(125.9, 35.4, 40, 150, 3); ban(141, 35.4, 40, 150, 5); ban(133.2, 37, 34, 130, 6); P('back', 121.4, 38, F.merlons(12)); P('back', 142.2, 20, 'fount'); lamp(142 * T, y(24), 130, 0.35, '#7ff0e0'); P('back', 126.6, 20, 'dummy'); P('back', 128.6, 20, 'rack'); torch(125.4, 20, 'back'); torch(145.2, 20, 'back'); fire(139.8, 20, 1);
      // 5 the hill, and the slide down to the gate
      tree(154.2, 42, 170, 3); tree(166.4, 42, 220, 5); man(157.4, 42, 0); man(158.9, 42, 3, -1); torch(155.8, 42, 'back'); torch(165.2, 42, 'back'); rune(153.2, 42, 2);
      IFR.doors.forEach(d => { Q('back', d - 34, 'gtow'); Q('back', d + 118, 'gtow2'); lamp(IFR.x0 + d - 34, IFR.at(d) - 100, 150, 0.6); lamp(IFR.x0 + d - 34, IFR.at(d) - 196, 90, 0.4, '#ffae5a'); });
      for (let d = 330, k = 0; d < 2700; d += 88, k++) { const near = IFR.doors.some(q => Math.abs(q + 40 - d) < 140), h = hash(k, 31); if (near) continue; if (h % 5 === 0) torch((IFR.x0 + d) / T, 0, 'back', IFR.at(d) + 3); else if (h % 5 === 1) Q('back', d, F.shards(60, h % 3)); else if (h % 5 === 2) { Q('back', d, 'rune' + [1, 2, 3, 5][h % 4]); lamp(IFR.x0 + d, IFR.at(d) - 56, 80, 0.35, '#6ff0d0'); } else Q('back', d, F.pine(150 + h % 3 * 34, h % 4 + 3), { sway: 0.5 }); }
      // 6 the hall
      for (const x of [266, 274.5]) { P('back', x, 19, F.tall(x < 270 ? 60 : 75)); lamp(x * T, y(25), 210, 0.4, '#8ffbd8'); } for (const x of [261.6, 270.2, 278.8]) { P('back', x, 12, 'pillar'); sconce(x - 1.2, 18.4, -1); sconce(x + 1.2, 18.4, 1); } for (const x of [264, 274, 284, 294]) P('back', x, 40, 'truss');
      P('hall', 263.4, 12, 'table'); P('hall', 272, 12, 'table'); P('back', 283.6, 12, 'hoard'); lamp(283.6 * T, y(13), 130, 0.45, '#ffd26a'); ban(270.2, 37, 44, 190, 3); ban(278.8, 37, 44, 190, 5); ban(261.6, 37, 40, 150, 4);
    },
    // things that move for the eye only
    look(st, dt) {
      // the hand: where it is, how it is turned, and 1 = it points back to him (it lies on his own knee)
      const g = st.gi, h = st.hand, X = IFR.seat * T, Y0 = IFR.y(12); let to = [X - 92, Y0 - 206, 0.12, 1], sp = 7;
      if (st.part >= 6) {
        if (g.mode === 'aim') { to = [g.tx, IFR.y(13.6) - 330 + Math.sin(g.t * 9) * 5, 0.12, 0]; sp = 12; } else if (!h.off || g.mode === 'fall') { to = [g.mode === 'fall' ? g.tx : h.x + h.w / 2, g.mode === 'fall' ? IFR.y(13.6) : h.y, 0, 0]; sp = 60; } else if (g.mode === 'hurt') { to = [X - 84, Y0 - 470, -0.5, 1]; sp = 8; } else if (g.mode === 'beaten') { to = [X - 160, Y0 - 62, 0.2, 0]; sp = 3; } else if (g.mode === 'wake') to = [X - 240, Y0 - 420, -0.5, 0];
        const q = st.hd || (st.hd = to.slice()); for (let i = 0; i < 4; i++) q[i] += (to[i] - q[i]) * Math.min(1, dt * sp);
      }
      if (st.gi.mode === 'hurt' && g.cuts >= 3 || g.mode === 'beaten') st.chT = Math.min(1, (st.chT || 0) + dt * 2.2);
      const V = Cam.view(), up = V.x + V.w / 2 > 86 * T ? 1 : 0; st.bk = st.bk === undefined ? up : clamp(st.bk + (up ? dt : -dt) * 0.55, 0, 1);
      for (const f of st.fires) if (Math.random() < dt * 0.4 && Cam.see(f[0], f[1], 60)) FX.sparks(f[0], f[1] - 10, 1, '#ffb057', -1.57, 0.4, 80);
      if (st.gate && st.part >= 6 && Math.random() < dt * 5) FX.glint(262 * T + Math.random() * 24 * T, IFR.y(13 + Math.random() * 20), '#dff8ff', 5);
    },

    // the fjord sinks behind them as they climb; on the wall the towers of the fortress come up out of the clouds
    backdrop() {
      F.scenes(); const V = Cam.view(), h = IFR.F - (V.y + V.h * 0.5) / T, x = (V.x + V.w / 2) / T, was = Cam.y, st = G.mst, u = st.bk === undefined ? (x > 86 ? 1 : 0) : st.bk, a = -130 + clamp((h - 6) / 40, -0.1, 1.4) * 330, b = 60 + clamp((h - 12) / 34, -0.2, 1.9) * 200, low = Math.min(a, b), floor = Cam.mapH() - 120, at = q => { Cam.y = Cam.mapH() - H / Cam.z - q; };
      if (u <= 0) { at(a); Backdrop.draw('w34shore'); } else if (u >= 1) { at(b); Backdrop.draw('w34keep'); } else { at(low); SeaPen.turn('w34shore', floor + a - low, 'w34keep', floor + b - low, u, { sun: [0, 0] }); } Cam.y = was; NORSE.snow(V, G.clock); return true;
    },
    back() {
      const st = G.mst, t = reduceMotion ? 0 : G.clock; Props.draw('back'); for (const [x, y, r, col, k] of st.lit) if (Cam.see(x, y, r)) Lumen.lamp(x, y, r, col, k * (0.93 + Math.sin(t * 6 + x) * 0.07));
      for (const [x, y, k] of st.fires) if (Cam.see(x, y, 260)) { D.fire(x, y, k, t + x); Lumen.lamp(x, y - 14, 190 * k + 40, '#ffa24a', 0.7 + Math.sin(t * 12 + x) * 0.06); }
    },
    rope(P, w = 3) { const c = raw(); c.save(); c.lineCap = c.lineJoin = 'round'; const go = () => { c.beginPath(); for (let i = 0; i < P.length; i += 2) c.lineTo(P[i], P[i + 1]); c.stroke(); }; c.strokeStyle = INK; c.lineWidth = w + 2.4; go(); c.strokeStyle = '#bfa06c'; c.lineWidth = w; go(); c.lineCap = 'butt'; c.setLineDash([2.4, 3.2]); c.strokeStyle = '#7d6142'; c.lineWidth = w * 0.7; go(); c.restore(); },
    knot(x, y) { put('knot', x, y); },
    chain(x0, y0, x1, y1) { const L = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); for (let i = 0; i < L; i += 14) put('link', i, 0); ctx.restore(); },

    draw() {
      const st = G.mst, t = reduceMotion ? 0 : G.clock, see = (x, y, m) => Cam.see(x, y, m), pip = G.players[0];
      if (see(200 * T, IFR.y(28), 1900)) { const L = st.land || (st.land = Slope.make({ f: x => IFR.at(x - IFR.x0), x0: 140 * T, x1: 256.4 * T, from: 153 * T, to: 256 * T, look: 'fortice', depth: 520, id: 'ifride' })); L.draw(Cam.view(), Math.max(1, Cam.art() * 0.94)); }
      this.drawFace(st, see, t); Props.draw('mid');
      for (const [x, y, k, f] of st.men) if (see(x, y - 30, 80)) { const u = Math.sin(t * (2 + k * 0.23) + k * 2 + x), hop = k === 1 || k === 3 ? Math.max(0, u) * 4 : 0; put('man' + k + (u > 0 ? 'b' : ''), x, y - hop, { flip: f < 0 }); }
      for (const s of st.stuck) { if (s.on !== undefined && st.ram.on) [s.x, s.y] = this.ramPt(st, s.on); if (see(s.x, s.y, 40)) put('stuck', s.x, s.y + 2, { rot: s.r + Math.sin(Math.max(0, 0.4 - s.t) * 60) * 0.12, a: clamp(9 - s.t, 0, 1) }); }   // (what hit the ram goes with it)
      for (const s of st.steps) if (see(s.x, s.y, 80)) put('step' + (s.off ? 0 : 1), s.x + 36, s.y, { flip: s.i & 1 });
      this.drawLift(st, see, t); this.drawCat(st, see, t); this.drawGates(st, see, t); this.drawRam(st, see, t);
      for (const b of st.blocks) {
        if (b.hp <= 0 || b.kind === 'brute') continue; const x = (b.x + b.w / 2) * T + (b.hit > 0 ? Math.sin(b.hit * 90) * 4 : 0), y = IFR.y(b.h), wood = b.kind === 'stakes'; if (!see(x, y, 200)) continue; put(b.kind, x, y);
        const n = Math.round((1 - b.hp / b.max) * 7), R = Brush.rng(b.x + 2), L = []; for (let i = 0; i < n; i++) { let X = x + R(-20, 20), Y = y - R(14, b.hh * T - 14); const q = [X, Y]; for (let j = 0; j < 4; j++) q.push(X += R(-10, 10), Y += R(-12, 12)); L.push(q); } if (n) { lines(L, 4, wood ? '#1f1512' : '#1f4257'); lines(L.map(q => q.map((v, i) => (i & 1 ? v : v + 1.6))), 1.5, wood ? '#d9b98a' : '#ffffff'); }
      }
      for (const f of st.foes) { if (f.dead > 2.6 || !see(f.x, f.y, 200)) continue; if (f.k === 'bow') F.frostling(f.x, f.y, { dir: f.dir || -1, a: f.a, rot: f.dead ? f.rot : 0, t, eek: !!f.dead }); else F.brute(f.x, f.y, { dir: f.dir || -1, a: f.a, sw: f.swing || 0, hit: f.hit, rot: f.dead ? f.rot : 0, t }); }
      // icicles, snowballs, arrows, axes
      for (const d of st.drops) if (see(d.x, d.y, 90)) { const g = d.fall ? 1 : d.grow === undefined ? 1 : d.grow; put('icicle', d.x + (!d.fall && d.t < 0.8 ? Math.sin(d.t * 80) * 2.4 : 0), d.y, { sx: 0.6 + g * 0.4, sy: g }); }
      for (const b of st.balls) if (see(b.x, b.y, 80)) put(b.big ? 'stone' : 'snowball', b.x + (b.big ? Math.sin(b.a) * 30 : 0), b.y + (b.big ? Math.cos(b.a) * 30 : 0), { rot: b.a });
      Pickups.draw(); this.drawHall(st, see, t);
      // what Pip's next axe goes for
      const q = pip.alive && st.axeT <= 0 && G.mode === 'play' && !st.win ? this.aim(st, pip) : null; if (q) { const k = 1 + Math.sin(t * 7) * 0.08, c = raw(); c.save(); c.translate(q.x, q.y); c.rotate(t * 0.8); c.lineCap = 'round'; for (const [col, w] of [[INK, 6], ['#f0c465', 3]]) { c.strokeStyle = col; c.lineWidth = w; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 20 * k, i * 1.571 + 0.25, i * 1.571 + 1.15); c.stroke(); } } c.restore(); }
    },
    drawFace(st, see, t) {
      if (!see(70 * T, IFR.y(34), 470)) return; const f = st.face, X = 70 * T, Y = IFR.y(30), tk = f.tickle && !f.done ? f.tickle : 0, bl = f.done && f.t < 0.5, g = f.again > 0 ? Math.min(1, f.again) : 0, w = tk ? Math.sin(tk * 34) * Math.min(1, tk) : g ? Math.sin(t * 34) * g : 0, p = G.players.filter(p => p.alive).sort((a, b) => Math.hypot(a.x - X, a.y - Y) - Math.hypot(b.x - X, b.y - Y))[0];
      F.stoneface(X, Y, { t, tk, bl, w, look: p ? [p.x, p.y] : null });
      if (bl) { const u = f.t * 2, L = []; for (let i = 0; i < 18; i++) { const an = -1.571 + (i / 17 - 0.5) * 1.7, r0 = 70 + f.t * 560 + (i % 3) * 30, r1 = r0 + 60 + (i % 4) * 34; L.push([X + Math.cos(an) * r0, Y + 14 + Math.sin(an) * r0, X + Math.cos(an) * r1, Y + 14 + Math.sin(an) * r1]); put('gust' + i % 3, X + Math.cos(an) * (r0 + 40), Y + 14 + Math.sin(an) * (r0 + 40), { s: 0.6 + u * 1.5, rot: an + i, a: (1 - u) * 0.8 }); } lines(L, 5, '#ffffff', 1 - u); }
    },
    drawLift(st, see, t) {
      const l = st.lift, top = IFR.y(26.6), wx = 83.2 * T, y0 = IFR.y(10), y1 = IFR.y(21), u = clamp((y0 - l.y) / (y0 - y1), 0, 1), wy = IFR.y(24) + u * 13.4 * T; if (!see(80 * T, IFR.y(17), 500)) return; const mx = l.x + l.w / 2;
      put('gib', mx, top); this.rope([mx - 60, l.y - 58, mx, top + 60, mx, top + 14]); this.rope([mx + 60, l.y - 58, mx, top + 60]); this.rope([wx, top + 12, wx, wy]); if (!st.liftGo) { const [kx, ky] = IFR.lift.knot; this.rope([wx, wy + 40, kx * T, IFR.y(ky), kx * T - 4, IFR.y(10) + 4]); this.knot(kx * T, IFR.y(ky)); } put('weight', wx, wy, { rot: st.liftGo ? 0 : Math.sin(t * 1.4) * 0.03 }); put('lift', l.x, l.y);
    },
    drawCat(st, see, t) {
      const s = st.spoon, c = st.cat; if (!see(133 * T, IFR.y(22), 420)) return; const ax = 134.8 * T, ay = IFR.y(20) - 106, a0 = Math.atan2(s.y + 6 - ay, s.x + s.w / 2 - ax), e = c.arm || 0, a = a0 + e * 1.75 + (e >= 1 ? Math.sin(Math.min(8, (c.t - 0.28) * 26)) * 0.12 * Math.max(0, 1 - (c.t - 0.28) * 1.6) : 0), L = Math.hypot(s.x + s.w / 2 - ax, s.y + 6 - ay);
      put('catarm', ax, ay, { rot: a, sx: L / 178, sy: 1 }); put('cata', 133.4 * T, IFR.y(20)); if (e > 0) put('spoon', ax + Math.cos(a) * L, ay + Math.sin(a) * L, { rot: e * 1.75 }); else put('spoon', s.x + s.w / 2, s.y + 6);   // (it rides level until it flies)
      const [kx, ky] = IFR.tie; if (c.tied) { this.rope([s.x + s.w - 6, s.y + 6, kx * T, IFR.y(ky), 138.4 * T, IFR.y(20) - 10]); this.knot(kx * T, IFR.y(ky)); } else this.rope([138.4 * T, IFR.y(20) - 8, 138.9 * T + Math.sin(t * 3) * 2, IFR.y(20) - 2, 139.8 * T, IFR.y(20) - 1]); put('peg', 138.4 * T, IFR.y(20));
    },
    drawGates(st, see, t) {
      const r = st.ram; IFR.doors.forEach((d, i) => {
        const X = IFR.x0 + d + 44, Y = IFR.at(d); if (!see(X, Y - 120, 330)) return; const o = r.open[i] || 0, u = clamp(o / 0.22, 0, 1), e = u * u, ky = Y - 196; put('port', X, IFR.at(d + 44) - 176 - e * 150); put('lintel', X, Y - 226);
        if (!o) { this.rope([X, Y - 216, X, ky + 14]); put('counter', X, ky + 20, { rot: Math.sin(t * 1.8 + i) * 0.05 }); this.knot(X, ky); } else if (o < 1.2) put('counter', X - o * 40, ky + 20 + o * o * 700, { rot: o * 3 });
      });
      if (see(256 * T, IFR.y(16), 400)) { if (!st.gate) put('gate', 255.4 * T, IFR.y(20)); if (st.gate > 1.3) put('gatesnow', 256 * T, IFR.y(12) + 2, { sx: 1, sy: clamp((st.gate - 1.3) / 0.3, 0.05, 1) }); put('gatef', 255.4 * T, IFR.y(20)); if (st.gate) for (const [x, a, s] of [[255.6, -0.5, 1], [260.6, 0.9, 0.8], [262.8, 1.4, 0.6]]) put('plank', x * T, IFR.y(12) + 3, { rot: a, s }); }
    },
    drawRam(st, see, t) {
      const r = st.ram, k = st.deck; let X, Y, a = 0; if (!r.on && !r.done) { X = k.x; Y = k.y; } else if (r.on) [X, Y, a] = this.ramPt(st, 0); else { const u = r.t; X = IFR.x0 + r.d + Math.min(1, u * 1.4) * 130; Y = IFR.y(12) - 42 + 6; a = Math.max(-0.12, -u * 0.5); } if (!see(X + 95, Y, 300)) return;
      ctx.save(); ctx.translate(X, Y); ctx.rotate(a); for (const x of [40, 156]) put('wheel', x, 22, { rot: r.d / 19 }); put('ram', 0, 0); for (const x of [34, 150]) put('wheel', x, 25, { rot: r.d / 19 }); if (!r.on && !r.done) put('brake', 184, 10, { rot: st.bashT > 0 ? 0.3 : 0 }); ctx.restore(); Lumen.lamp(X + 214, Y + 14, 90, '#ffb057', 0.4); void t;
    },
    drawHall(st, see, t) {
      if (Quill.scouting) Props.draw('hall');   // (his tables are drawn only once they are in there)
      if (!see(280 * T, IFR.y(26), 900) || st.part < 5) return; const g = st.gi, h = st.hand, X = IFR.seat * T, Y0 = IFR.y(12), p = G.players.filter(p => p.alive).sort((a, b) => b.x - a.x)[0], hd = st.hd || [X - 92, Y0 - 206, 0.12, 1], cut = st.chT || 0, k = st.ket, calm = g.mode === 'sleep' || g.mode === 'idle' || g.mode === 'wake', scared = g.mode === 'hurt' || g.mode === 'beaten';
      // somebody is always eating at his tables
      for (const [x, i] of [[264.4, 0], [266.6, 1], [273.2, 2], [275.6, 3]]) F.frostling(x * T, Y0 - 30 + (calm || scared ? 0 : 20), { dir: i & 1 ? -1 : 1, a: 0, t: t * 1.3 + i, eek: scared, eat: calm }); Props.draw('hall');
      const cx = X - 14, hang = IFR.y(37.2); if (!cut) for (const q of [-1, 0, 1]) this.chain(cx + q * 14, hang - 96, cx + q * 14, IFR.y(40) + 4);
      const m = F.giant.draw(X, Y0, { g, t, hand: hd, look: p ? [p.x, p.y] : null, blink: true, kettle: !k.show, hat: cut >= 1 }); st.mouth = m; Lumen.lamp(X - 60, Y0 - 420, 260, '#bfeaff', 0.3);
      if (cut < 1) { const y = hang + cut * cut * 170; put('chand', cx, y, { rot: cut * 0.12 }); for (let i = 0; i < 9; i++) { const q = i / 9 * 6.283; D.fire(cx + Math.cos(q) * 136, y + Math.sin(q) * 23 - 23, 0.24, t + i); } Lumen.lamp(cx, y, 330, '#ffc470', 0.8); }
      // the three chains that hold it, over their pulleys
      IFR.knots.forEach(([x, hh], i) => { const c = g.cut[i], Y = IFR.y(hh), T0 = IFR.y(40) + 4; if (!c) { this.chain(x * T, T0, x * T, Y + 56); put('cweight', x * T, Y + 62, { rot: Math.sin(t * 1.2 + i) * 0.04 }); this.knot(x * T, Y); } else { this.chain(x * T, T0, x * T + Math.sin(c * 8) * 20 * Math.max(0, 1 - c), Y - 60); if (c < 1.5) put('cweight', x * T, Y + 62 + c * c * 900, { rot: c * 4 }); } });
      const c = raw();
      // where the hand will land
      if (g.mode === 'aim' || g.mode === 'fall') { const u = clamp(g.t / 0.95, 0, 1); c.save(); c.fillStyle = `rgba(10,18,28,${0.25 + u * 0.4})`; c.beginPath(); c.ellipse(g.tx, Y0 + 2, 50 + u * 34, 7 + u * 3, 0, 0, 6.3); c.fill(); c.setLineDash([10, 8]); c.lineDashOffset = -t * 40; for (const [col, w] of [['rgba(28,18,20,0.8)', 5], [`rgba(240,178,96,${0.5 + u * 0.5})`, 2.6]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(g.tx, Y0 + 2, 84, 10, 0, 0, 6.3); c.stroke(); } c.restore(); }
      if (k.show) { if (!st.win) { c.fillStyle = 'rgba(10,18,28,0.45)'; c.beginPath(); c.ellipse(k.x, Y0 + 3, 56, 7, 0, 0, 6.3); c.fill(); } put('kettle', k.x, k.y, { rot: k.a || 0 }); }
      if (g.mode === 'inhale') { const [mx, my] = m, u = Math.min(1, g.t); for (let i = 0; i < 30; i++) { const q = (hash(i, 5) % 997 / 997 + t * 1.3) % 1, a = 2.4 + (hash(i, 9) % 100) / 100 * 1.2, R = (1 - q) * 460 + 24, at = (r, d) => [mx + Math.cos(a + d) * r, my + Math.sin(a + d) * r]; lines([[...at(R, 0), ...at(R + 16, 0.012), ...at(R + 34, 0.05), ...at(R + 48, 0.1)]], 1.6 + q * 2, 'rgba(228,246,248,0.9)', q * u); } }
      F.giant.reach(X, Y0, { g, t, hand: hd, shake: g.poke > 0 || g.mode === 'hurt' }); void h;
    },

    drawTop() {
      const st = G.mst, [pip, bo] = G.players, t = reduceMotion ? 0 : G.clock, V = Cam.view(), g = st.gi, k = st.ket; SeaPen.fx(D.P.ice, (x, y) => (x > 168 * T && x < 256 * T ? y > IFR.at(x - IFR.x0) : tile(Math.floor(x / T), Math.floor(y / T)) === '#')); if (k.show) put('kettlef', k.x, k.y, { rot: k.a || 0 });
      // the axe in Pip's hand, and the ones in the air
      for (const a of st.axes) { const u = clamp(a.t / a.d, 0, 1), at = v => [a.x0 + (a.x1 - a.x0) * v, a.y0 + (a.y1 - a.y0) * v - Math.sin(v * 3.14) * (a.back ? 26 : 12)]; for (let i = 3; i >= 0; i--) { const v = clamp(u - i * 0.06, 0, 1), [x, y] = at(v); if (i && v <= 0) continue; put('axe', x, y, { rot: a.a - i * 0.5, a: i ? 0.2 : 1 }); } }
      if (pip.alive && !st.axes.some(a => !a.stay) && !st.air[0] && !st.ket.in[0]) { const f = pip.face || 1, sw = st.throwT > 0 ? st.throwT / 0.24 : 0; put('axe', pip.x + 11 + f * 14, pip.y + pip.h - 9, { rot: f * (0.32 - sw * 1.6), flip: f < 0 }); }
      // Bo's shield: on the arm, in front, or over both of them, with whatever has stuck in it
      if (bo.alive && !st.air[1] && !st.ket.in[1]) {
        const f = bo.face || 1, u = st.up, over = this.overhead(st) ? 1 : 0; st.ovk = (st.ovk || 0) + (over - (st.ovk || 0)) * 0.25; const o = st.ovk * u, b = st.bashT > 0 ? Math.sin((1 - st.bashT / 0.3) * 3.14) : 0, x = bo.x + 11 + f * (12 + b * 17) * (1 - o), y = bo.y + (14 - u) * (1 - o) - 9 * o, s = 0.72 + 0.5 * Math.max(u, b); ctx.save(); ctx.translate(x, y); ctx.rotate(-1.571 * o * f); ctx.scale((0.52 + 0.1 * (1 - u)) * s * f, s); put('shield', 0, 0); ctx.restore();
        for (const q of st.spikes[1]) put('stuck', x + (o > 0.5 ? q * 0.62 : f * 5), y + (o > 0.5 ? -4 : q * 0.5), { rot: o > 0.5 ? 0 : f * 1.86, s: 0.8 }); if (u > 0.5 && (st.vol.on > 0 || g.mode === 'blow')) { const c = raw(); c.save(); c.lineCap = 'round'; for (const [col, w] of [['rgba(40,30,24,0.5)', 4.4], ['rgba(244,216,150,0.9)', 2]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); if (o > 0.5) c.arc(bo.x + 11, bo.y + 16, 52, -2.5, -0.64); else c.arc(bo.x + 11, bo.y + 13, 40, f > 0 ? -0.9 : 2.24, f > 0 ? 0.9 : 4.04); c.stroke(); } c.restore(); }
      }
      for (const p of G.players) { if (!p.alive) continue; if (p.id === 0 || st.up < 0.1) for (const q of st.spikes[p.id]) if (q > G.time) put('stuck', p.x + 6, p.y + 6, { rot: -0.2, s: 0.8 }); if (st.ice[p.id] > 0) put('held', p.x + 11 + Math.sin(st.ice[p.id] * 50) * (st.ice[p.id] < 0.6 ? 2.4 : 0), p.y + p.h); } st.spikes[0] = st.spikes[0].filter(q => q > G.time);
      // arrows in the air, and the dark swarm of them that comes over the wall while the horn still blows
      for (const a of st.arrows) if (Cam.see(a.x, a.y, 60)) put('arrow', a.x, a.y, { rot: Math.atan2(a.vy, a.vx), s: a.rain ? 1.15 : 1.05 }); if (st.vol.horn > 0) { const u = clamp(st.vol.horn / 1.15, 0, 1); for (let i = 0; i < 26; i++) { const h = hash(i, 13); put('arrow', V.x + (h % 997) / 997 * V.w, V.y - 4 + ((h >>> 9) % 90) - (1 - u) * 90, { rot: 1.9, s: 0.7, a: u * 0.6 }); } }
      // the breath, and the lee behind the shield
      if (g.mode === 'blow' && st.mouth) {
        const [mx, my] = st.mouth, Y0 = IFR.y(12), safe = bo.alive && st.up > 0.12, bx = bo.x + 11, k2 = clamp(g.t * 6, 0, 1) * clamp((2 - g.t) * 4, 0, 1), L = [[], []];
        for (let i = 0; i < 46; i++) { const h = hash(i, 41), u = (h % 997 / 997 + t * 0.9) % 1, a = 2.5 + (h >>> 10) % 100 / 100 * 0.62, R = 20 + u * 780, x = mx + Math.cos(a) * R, y = Math.min(Y0 - 24, my + Math.sin(a) * R); if (safe && x < bx + 46 && y > Y0 - 110) continue; put('gust' + i % 3, x, y, { s: 0.3 + u * 1.7, rot: h % 7 + t * (i & 1 ? 1.4 : -1.2), a: k2 * 0.72 * Math.min(1, u * 5) * (1 - u * 0.7) }); }
        for (let i = 0; i < 80; i++) { const h = hash(i, 23), u = (h % 997 / 997 + t * (1.5 + h % 5 * 0.2)) % 1, a = 2.5 + (h >>> 10) % 100 / 100 * 0.62, R = u * 780, x = mx + Math.cos(a) * R, y = Math.min(Y0 - 6 - h % 30, my + Math.sin(a) * R); if (safe && x < bx + 26 && y > Y0 - 78) continue; const l = 34 * (0.5 + u); L[i & 1].push([x, y, x + Math.cos(a) * l, y + (y < Y0 - 40 ? Math.sin(a) * l * 0.8 : 0)]); } lines(L[0], 2, 'rgba(255,255,255,0.9)', k2); lines(L[1], 4, 'rgba(206,238,242,0.8)', k2);
        if (safe) for (let i = 0; i < 5; i++) { const u = (t * 2.4 + i / 5) % 1, q = []; for (let j = 0; j <= 8; j++) { const v = j / 8, a = (1 - v) * (1 - v), b = 2 * v * (1 - v), c = v * v; q.push(a * (bx + 30) + b * (bx + 34 - u * 20) + c * (bx - 40 - u * 130), a * (Y0 - 24) + b * (Y0 - 70 - u * 40) + c * (Y0 - 90 - u * 70)); } lines([q], 4, '#ffffff', k2 * (1 - u)); }
      }
      Props.draw('front'); if (!(st.part >= 6 && !st.win)) NORSE.snow(V, G.clock * (st.ram.on ? 1.8 : 1) + 7);
    },
    // everything that shows only later: the painters get to it in good time
    pictures() {
      // (in the order the painters should take them. What stands in the level is a prop and has its picture already: not twice)
      const stands = new Set(Props.list.map(q => q.key)); for (const k of ['fr0', 'fr1', 'fr2', 'arrow', 'stuck', 'held', 'axe', 'shield']) F.sp(k); SeaPen.lumps(IFR.dust, 'rgba(191,210,219,0.75)'); F.scenes(); if (Quill.scouting) for (const n of ['w34shore', 'w34keep']) Backdrop.get(n); for (const k in F.P) if (!stands.has('fo' + k)) F.sp(k);
      SeaPen.lumps(SeaPen.spray(D.P.ice), SeaPen.FIRE, SeaPen.SOOT, SeaPen.SMOKE); SeaPen.flash(0, 0, 1, 0);
    },
  });
})();

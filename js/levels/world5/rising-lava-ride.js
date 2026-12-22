/* Pip & Bo - Level 5-4 Rising Lava: the ride on the sun stone. The volcano breaks out under it and throws it high over the
   crater; there it dances on top of the fire fountain with both of you on it, then one last burst sends it across the
   country and into the sea.
   The stone tilts with whatever stands on it (you two, a rock that lands on it) and with the fountain under it, and
   everything on it slides downhill: one of you left, the other right, and it lies still. Touch a rock to kick it off.
   Whoever slides off is spat straight back up by the fountain (sooty, and it counts as a tumble, nothing more).
   st.ride: { X, Y the middle of its top, a the tilt, half its half width, t, mode: 'up' | 'dance' | 'fly' | 'land' }. */
'use strict';

const LAVA_RIDE = {
  up: 940, shake: 0.9, upTime: 2.4,        // the launch: px, s of shaking, s of flight
  dance: 25,                               // s on top of the fountain
  half: 122, lever: 2.6, spring: 8.5, damp: 2.1, max: 0.5, slide: 330,   // how it tilts, and px/s down a full slope
  rockW: 1.15, toss: 1.05,
  // [second, where on the stone (-1 left .. 1 right), px over it]: gems that hang over the stone for a while
  gems: [[1.2, -0.75, 20], [1.2, 0.75, 20], [3.4, -0.35, 78], [3.4, 0.35, 78], [6, -0.8, 60], [6, 0.8, 60], [8.6, 0, 88], [10.4, -0.85, 22], [10.4, 0.85, 22], [12.4, -0.5, 84], [12.4, 0.5, 84],
    [15, -0.8, 30], [15, 0.8, 30], [17, -0.2, 90], [17, 0.2, 90], [19.4, -0.8, 66], [19.4, 0.8, 66], [21.6, -0.45, 24], [21.6, 0.45, 24], [21.6, 0, 88]], gemLife: 4.2,
  rocks: [[4.6, 0.55], [8.2, -0.55], [13.2, 0.6], [16.4, -0.6], [18.6, 0.5]], rockWarn: 1.1, rockStay: 4.5,
  gusts: [[6.6, -1], [11.6, 1], [15.2, -1], [20.6, 1]], gustWarn: 0.8, gust: 1.0, gustK: 1.15,
  // the flight: s until it meets the sea, the skips after that, s until it lies on the beach, and until the end card
  sea: 2.9, skips: [2.9, 3.75, 4.35], beach: 5.1, end: 6.6,
};
Object.assign(MODES.lava, {
  RIDE: LAVA_RIDE,
  rideStart(st, D) {
    st.partT.push(G.time - st.partStart); st.partStart = G.time;
    st.phase = 'ride'; D.state = 'up'; st.rocks = []; st.freezeT = 0;
    st.ride = { D, mode: 'up', t: 0, X: (D.x0 + D.x1) / 2, Y: D.y, y0: D.y, a: 0, va: 0, v: 0, half: LAVA_RIDE.half, gems: [], rocks: [], gust: 0, gustW: 0, toss: [null, null], n: 0 };
    for (let k = 0; k < D.w; k++) st.tall[D.r][D.c + k] = '.';
    for (const p of G.players) { p.jumpBuf = 0; MODES.lava.nearDone(st, p.id); st.hints[p.id] = null; }
    Sfx.play('lavaRumble'); rumble(0, 0.7, 0.7, 900); rumble(1, 0.7, 0.7, 900);
    const f = Cam.cfg; if (f) { f.zoom = 1.1; f.y = 0.6; }
  },
  // the top of the stone under x
  rideY(R, x) { return R.Y + Math.tan(R.a) * (x - R.X); },
  // walking on the stone: the engine's keys, the tilted stone as the ground, and a slide downhill
  rideMove(st, dt, R) {
    const K = LAVA_RIDE, ps = G.players, M = MODES.lava;
    for (const p of ps) {
      const k = p.id, S = R.toss[k];
      if (S) { // spat back up by the fountain
        S.t += dt; const u = Math.min(1, S.t / K.toss), x1 = R.X + (k ? 1 : -1) * 34 - p.w / 2, y1 = M.rideY(R, R.X) - p.h;
        p.pendingJump = false; p.jumpBuf = 0; p.x = S.x + (x1 - S.x) * u; p.y = S.y + (y1 - S.y) * u - Math.sin(u * Math.PI) * (150 + (S.y - y1) * 0.25); p.vx = p.vy = 0; p.grounded = false; p.rot = u * 6.283 * (k ? -1 : 1); p.stun = 0;
        if (u >= 1) { R.toss[k] = null; p.rot = 0; Sfx.play('land'); }
        continue;
      }
      const was = p.grounded, v0 = p.vy; control(p, dt); if (was && p.vy < v0 - 300) p.vy += Math.min(0, R.v) * 0.6;
      const cx0 = p.x + p.w / 2, on0 = was && Math.abs(cx0 - R.X) < R.half + 6;
      p.x += p.vx * dt + (on0 ? Math.sin(R.a) * K.slide * dt : 0); p.y += p.vy * dt;
      const cx = p.x + p.w / 2, gy = M.rideY(R, cx), over = Math.abs(cx - R.X) < R.half + 6, foot = p.y + p.h;
      const on = over && p.vy >= Math.min(0, R.v) - 60 && foot >= gy - (was ? 9 : 0.5) && foot < gy + 34;
      if (on) { if (!was && p.lastVy > 200) { p.sx = 1.2; p.sy = 0.82; Sfx.play('land'); R.va += (cx - R.X) / R.half * 0.5; } p.y = gy - p.h; p.vy = 0; p.jumping = false; }
      p.grounded = p.tileGround = on; p.onOneWay = false; p.onPartner = false; p.lastVy = on ? 0 : p.vy;
      if (p.y > R.Y + 190) {
        R.toss[k] = { t: 0, x: p.x, y: p.y }; st.tosses[k]++; G.falls++; st.soot[k] = 6; Sfx.play('lavaSizzle'); Sfx.play('lavaBoing', k); rumble(k, 0.5, 0.5, 200); FX.splash(cx, p.y, 1.5, '#ffb347'); FX.smoke(cx, p.y, 6, 'rgba(60,50,58,0.7)', 10);
      }
    }
  },
  rideTick(st, dt) {
    const R = st.ride, K = LAVA_RIDE, ps = G.players, M = MODES.lava, D = R.D, R0 = M.rand; R.t += dt;
    if (R.mode === 'up') {
      const u = clamp((R.t - K.shake) / K.upTime, 0, 1), e = 1 - Math.pow(1 - u, 2.4), y = R.y0 - K.up * e;
      if (R.t < K.shake && !reduceMotion) G.shake = Math.max(G.shake, 0.16 + 0.2 * R.t / K.shake);
      if (R.t >= K.shake && R.t - dt < K.shake) { Sfx.play('lavaErupt'); rumble(0, 1, 1, 700); rumble(1, 1, 1, 700); FX.hit(R.X, R.Y + 20, { k: 2, col: '#ffcf6b' }); Lumen.flash('#ffb060', 0.9); Cam.kick(0, 30); HUD.chapter('Eruption!', 'Keep the stone level'); }
      R.v = (y - R.Y) / dt; R.Y = y; R.a = Math.sin(R.t * 7) * 0.05 * (1 - u); D.y = y;
      st.lavaY = Math.min(st.lavaY + 0, Math.max(st.lavaY - 380 * dt, R.y0 + 26));
      M.rideMove(st, dt, R);
      if (u >= 1) { R.mode = 'dance'; R.t = 0; R.va = 0.3; R.Y0 = R.Y; R.X0 = R.X; }
      return;
    }
    if (R.mode === 'dance') {
      const t = R.t, y = R.Y0 + Math.sin(t * 1.9) * 13 + Math.sin(t * 3.7) * 5 - R.gustW * 10; R.v = (y - R.Y) / dt; R.Y = y; R.X = R.X0 + Math.sin(t * 0.55) * 60; D.y = y;
      // what it carries tilts it
      let q = 0; for (const p of ps) if (p.grounded && !R.toss[p.id]) q += clamp((p.x + p.w / 2 - R.X) / R.half, -1, 1);
      for (const r of R.rocks) if (r.on) q += r.u * K.rockW;
      // the fountain swells under one side
      R.gust = 0; R.gustW = 0; for (const [g0, side] of K.gusts) { if (t > g0 - K.gustWarn && t < g0) { R.gustW = 1 - (g0 - t) / K.gustWarn; R.side = side; if (t - dt <= g0 - K.gustWarn) Sfx.play('lavaRumble'); } else if (t >= g0 && t < g0 + K.gust) { R.gust = side; R.gustW = 1 - (t - g0) / K.gust; R.side = side; if (t - dt < g0) { Sfx.play('lavaSurge'); FX.splash(R.X + side * R.half * 0.8, R.Y + 24, 1.6, '#ffb347'); } } }
      q -= R.gust * K.gustK;
      R.va += (q * K.lever - R.a * K.spring - R.va * K.damp) * dt; R.a = clamp(R.a + R.va * dt, -K.max, K.max); if (Math.abs(R.a) >= K.max) R.va = 0;
      M.rideMove(st, dt, R);
      // gems
      for (; R.n < K.gems.length && K.gems[R.n][0] <= t; R.n++) R.gems.push({ u: K.gems[R.n][1], h: K.gems[R.n][2], t: 0 });
      for (const g of R.gems) {
        g.t += dt; g.x = R.X + g.u * R.half; g.y = M.rideY(R, g.x) - g.h; if (g.t < 0.35) continue;
        const p = ps.find(p => !R.toss[p.id] && Math.abs(p.x + p.w / 2 - g.x) < 28 && Math.abs(p.y + p.h / 2 - g.y) < 32);
        if (p) { g.by = p; st.gems[p.id]++; Sfx.play('lavaGem', p.id); FX.glint(g.x, g.y, '#fff2b0', 12); FX.sparks(g.x, g.y, 5, '#ffd76a', null, 3, 160); }
      }
      R.gems = R.gems.filter(g => !g.by && g.t < K.gemLife);
      // rocks
      for (const [r0, u] of K.rocks) if (t >= r0 - K.rockWarn && t - dt < r0 - K.rockWarn) { R.rocks.push({ u, t: 0, at: K.rockWarn, on: false, v: 0, rot: 0 }); Sfx.play('lavaWhistle'); }
      for (const r of R.rocks) {
        r.t += dt; const x = R.X + r.u * R.half, gy = M.rideY(R, x) - 13;
        if (!r.on && !r.off) {
          r.x = x; r.y = gy - Math.max(0, r.at - r.t) * 620;
          for (const p of ps) if (!R.toss[p.id] && r.at - r.t < 0.12 && Math.abs(p.x + p.w / 2 - x) < 26 && p.y > r.y - 60) M.knock(p, -Math.sign(r.u), false);
          if (r.t >= r.at) { r.on = true; r.t = 0; R.va += r.u * 1.1; Sfx.play('crumble'); FX.shards(x, gy, 8, ['#4a3a44', '#6a5460', '#ff8a3d'], 240); if (!reduceMotion) G.shake = Math.max(G.shake, 0.12); }
        } else if (r.on) {
          const push = ps.some(p => !R.toss[p.id] && p.grounded && Math.abs(p.x + p.w / 2 - x) < 27); if (!r.go && (push || r.t > K.rockStay)) { r.go = 1; Sfx.play('bonk'); }
          r.v += (r.go ? Math.sign(r.u) * 900 : Math.sin(R.a) * 500) * dt; r.v *= 1 - dt * 1.5; if (!r.go) r.v = clamp(r.v, -60, 60); r.u += r.v * dt / R.half; r.rot += r.v * dt / 13; r.x = x; r.y = gy;
          if (Math.abs(r.u) > 1.02) { r.on = false; r.off = true; r.vy = -120; r.vx = Math.sign(r.u) * 120; }
        } else { r.vy += 1500 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vx * dt / 13; }
      }
      R.rocks = R.rocks.filter(r => !(r.off && r.y > R.Y + 500));
      if (t >= K.dance && !R.toss[0] && !R.toss[1] && ps.every(p => Math.abs(p.x + p.w / 2 - R.X) < R.half)) {
        R.mode = 'fly'; R.t = 0; R.gems = []; R.rocks = []; R.gustW = 0; Sfx.play('lavaErupt'); rumble(0, 1, 1, 600); rumble(1, 1, 1, 600); FX.hit(R.X, R.Y + 24, { k: 2, col: '#ffcf6b' }); Lumen.flash('#ffc080', 1); if (!reduceMotion) G.shake = Math.max(G.shake, 0.5);
        R.fx = ps.map(p => clamp(p.x + p.w / 2 - R.X, -86, 86)); if (Math.abs(R.fx[0] - R.fx[1]) < 34) R.fx = R.fx[0] <= R.fx[1] ? [-26, 26] : [26, -26];
        R.Yf = R.Y;
      }
      return;
    }
    // the flight: nothing to do but hold on (the picture is drawn by MODES.lava.drawFly; the stone stays where the camera is)
    const t = R.t, u = clamp(t / K.sea, 0, 1); let y = -70 * Math.sin(Math.min(1, t / 1.5) * Math.PI / 2) + Math.pow(u, 2.6) * 178, a = Math.sin(t * 2.3) * 0.16 * (1 - u) - 0.1 * u;
    for (let i = 1; i < K.skips.length; i++) { const s0 = K.skips[i - 1], s1 = K.skips[i]; if (t >= s0 && t < s1) { const w = (t - s0) / (s1 - s0); y = 108 - Math.sin(w * Math.PI) * (i === 1 ? 62 : 26); a = -0.14 * Math.cos(w * Math.PI); } }
    if (t >= K.skips[2]) { const w = clamp((t - K.skips[2]) / (K.beach - K.skips[2]), 0, 1); y = 108 - w * 6; a = -0.05 * (1 - w); }
    for (const s of K.skips) if (t >= s && t - dt < s) { Sfx.play('splash'); Sfx.play('lavaSizzle'); for (const q of [-90, 0, 90]) FX.splash(R.X + q, R.Yf + 122, 1.3, '#dff6ff'); for (let i = 0; i < 12; i++) FX.smoke(R.X + (R0() - 0.5) * 230, R.Yf + 124, 1, 'rgba(240,248,255,0.45)', 11); rumble(0, 0.4, 0.4, 140); rumble(1, 0.4, 0.4, 140); if (!reduceMotion) G.shake = Math.max(G.shake, 0.2); }
    if (t >= K.beach && t - dt < K.beach) { Sfx.play('lavaClunk'); FX.dust(R.X + 100, R.Yf + 126, 1, 16, 'rgba(240,220,170,0.9)'); R.mode = 'fly'; for (let i = 0; i < 40; i++) confetti(R.X + (R0() - 0.5) * 300, R.Yf - 60); }
    R.v = (R.Yf + y - R.Y) / dt; R.Y = R.Yf + y; R.a = a; D.y = R.Y;
    for (const p of ps) { p.pendingJump = false; p.jumpBuf = 0; const x = R.X + R.fx[p.id]; p.x = x - p.w / 2; p.y = M.rideY(R, x) - p.h; p.vx = p.vy = 0; p.grounded = p.tileGround = true; p.stun = 0; if (t > K.beach) { const j = Math.max(0, Math.sin((t - K.beach) * 7 + p.id * 1.4)); p.y -= j * 26; } }
    if (t >= K.end && G.mode === 'play') levelClear();
  },
});

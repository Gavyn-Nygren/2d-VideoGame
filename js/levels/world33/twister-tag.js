/* Pip & Bo - Level 33-4 Twister Tag (versus, World 33 Storm Chasers): the rules and the drawing of a round. The things to
   pick up are in twister-art.js, the five places in twister-places.js, the funnels in funnel.js. */
'use strict';

/* ===== 33-4 Twister Tag (mode 'twistertag', versus, best of 5, rebuilt Dec 2026) =====
   Each player IS a tornado, riding on top of it (Pip on a barn door, Bo in a bathtub), seen from the front and above on land
   64 x 36 tiles big. Everything on it can be picked up; a round is another place with trouble of its own.
     GRADES     what a twister carries is its weight m; m makes the grade F0 .. F5 (TT.GR). Small stuff needs F0, a cow F1, a
                tractor F2, a shed F3, a barn F4. A new grade: taller, wider, louder, a little slower.
     DASH       the action: a lunge (0.3 s, ready again after 2.4 s) that throws the biggest thing it carries. A throw or a
                ram shakes weight out of the other twister, and it lies on the ground for anyone.
     SWALLOW    two grades bigger (one when on fire, or in the last 10 s) and right on top of the other for 0.75 s: gulp, the
                round is won. The small one is dragged in and can dash out. Never in the first 15 s.
     TIME       45 s; from 28 s the storm closes in from the edges. Time up: the heavier twister wins, the other dies away.
     CATCH-UP   a round behind = that twister starts as an F1 (announced; off in sudden death).
   st: { t, clock, place, tw: [T, T], items, crops, scar } T: { x, y (its foot), m, g, r (core), pull, h, top, held, ... }.
   MODES.twistertag.plan(st, id) is what the prompts and the computer read. */
(() => {
  const K = STORMCHASE, TAU = Math.PI * 2, W0 = 1920, KIND = TAG.K;
  const TT = { acc: 1250, dashV: 860, dashT: 0.3, dashCd: 2.4, shotV: 1050, shotMax: 800, safeT: 15, eatT: 0.75, roundTime: 45, wallAt: 28, lastT: 10, GR: [0, 15, 42, 84, 140, 215] };
  const rnd = (a, b) => a + Math.random() * (b - a), grade = m => { let g = 0; while (g < 5 && m >= TT.GR[g + 1]) g++; return g; };
  const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3), live = () => isLive() && G.mode === 'play';
  // from the weight to the shape; sm follows m softly, so the funnel swells
  const shape = T => { const q = Math.sqrt(Math.min(T.sm, 280)); T.r = 17 + q * 3.5; T.pull = 70 + q * 9.4 + (T.fire > 0 ? 40 : 0); T.h = 190 + q * 17.5; T.top = 108 + q * 15; };
  const vmax = T => 385 - Math.sqrt(Math.min(T.m, 280)) * 7.4;
  const wallK = st => clamp((st.t - TT.wallAt) / (TT.roundTime - TT.wallAt), 0, 1);
  const bounds = st => { const k = wallK(st); return { x0: TAG.X0 + 520 * k, x1: TAG.X1 - 520 * k, y0: TAG.Y0 + 14 + 150 * k, y1: TAG.Y1 - 150 * k }; };
  const gap = (st, T) => (T.fire > 0 || st.t > TT.roundTime - TT.lastT ? 1 : 2);   // how many grades bigger it must be to swallow

  /* ---------- a round ---------- */
  function newRound(st, n, info) {
    const w = info.wins || [0, 0], pl = TAG.places[(n - 1) % TAG.places.length];
    Object.assign(st, { round: n, t: 0, end: null, place: pl, items: [], shots: [], marks: [], crops: [], said: {}, scarOf: null, trail: [null, null], pumpT: undefined, blow: 4 });
    st.tw = [0, 1].map(id => {
      const gold = info.suddenDeath || st.noHelp ? false : w[1 - id] - w[id] >= 1, m = gold ? 18 : 0;
      const T = { id, x: id ? 1490 : 430, y: 700, vx: 0, vy: 0, fx: id ? -1 : 1, fy: 0, base: m, m, sm: m, g: grade(m), held: [], dash: 0, cd: 1.4, ram: false, stun: 0, eat: 0, eaten: 0, fade: 0, fire: 0, pop: 0, drag: 0, born: 0, gold, wet: false, spin: Math.random() * 9, hurtT: 0 };
      shape(T); return T;
    });
    for (const [k, x0, y0, x1, y1] of pl.crops) for (const mir of [0, 1]) { const cols = Math.round((x1 - x0) / TAG.CELL), rows = Math.floor((y1 - y0) / TAG.ROW) + 1; st.crops.push({ k, x0: mir ? W0 - x1 : x0, y0, cols, rows, cut: new Uint8Array(cols * rows) }); }
    for (const [k, x, y, v] of pl.stuff) { st.put(k, x, y, v); const o = st.put(k, W0 - x, y, v); o.flip = !KIND[k].walk || true; }
    for (const [k, x, y, v] of pl.mid) st.put(k, x, y, v);
    pl.start(st); Cam.lock({ x: 0, y: -170, w: W0, h: 1250 }); Lumen.look(pl.look); HUD.chapter(pl.name, pl.sub); mirror(st);
  }
  const put = st => (k, x, y, v = 0) => { const o = { k, v: v % KIND[k].v, m: KIND[k].m * (st.place.rich || 1), x, y, z: 0, vx: 0, vy: 0, vz: 0, rot: 0, vr: 0, st: 'stand', wob: 0, face: 1, flip: false, run: 0, wt: Math.random() * 3, a: 0, rr: 0, hv: 0 }; st.items.push(o); return o; };

  /* ---------- weight ---------- */
  function weigh(T) { T.m = T.base + T.held.reduce((a, o) => a + o.m, 0); return T.m; }
  function take(st, T, o) {
    const q = KIND[o.k]; if (o.st === 'held') return; o.st = 'held'; o.a = Math.atan2(o.y - T.y, o.x - T.x); o.rr = Math.max(20, dist(o, T)); o.lift = 0; o.hv = q.need >= 3 ? rnd(0.3, 0.62) : q.need === 2 ? rnd(0.2, 0.75) : rnd(0.12, 0.95); o.vr = rnd(2, 5) * (Math.random() < 0.5 ? -1 : 1) * (q.need >= 3 ? 0.35 : 1);
    T.held.push(o); st.stat.got[T.id]++; if (o.k === 'cow') st.stat.cows[T.id]++;
    if (T.held.length > 26) { const s = T.held.reduce((a, b) => (b.m < a.m ? b : a)); T.held.splice(T.held.indexOf(s), 1); T.base += s.m; s.st = 'gone'; }
    const big = q.need >= 3; if (G.time - (T.snd || 0) > 0.07) { T.snd = G.time; Sfx.play('ttSuck', 1.5 - q.need * 0.16); } if (q.say && Math.random() < (big ? 1 : 0.6)) Sfx.play(q.say);
    if (big) { fxShake(0.16 + 0.05 * q.need); FX.dust(o.x, o.y, 0, 12, st.place.dust); if (st.t - (T.bigT || -9) > 1.6 || q.need > 3) { T.bigT = st.t; FX.word(['', '', '', 'BIG ONE!', 'HUGE!', 'WHAAAT?!'][q.need], T.x, T.y - T.h * 0.6, PCOL[T.id], 22 + q.need * 3); } rumble(T.id, 0.3, 0.5, 180); } else if (q.need === 2) fxShake(0.05);
    if (q.wash) { FX.splash(o.x, o.y - 60, 3, '#cfeeff'); }
    if (q.fuel) { T.fire = 7; st.fires.push({ x: o.x, y: o.y, t: 6 }); FX.boom(o.x, o.y - 20, 1.2); Sfx.play('ttFire'); if (!st.said.fire) { st.said.fire = 1; HUD.say('Fire twister! One grade bigger is enough now', 3); } }
    weigh(T);
  }
  // shake `share` of its weight out of a twister; it lands around it
  function lose(st, T, share, vx = 0, vy = 0) {
    let left = clamp(T.m * share, 3, T.m * 0.5); const all = left; if (left <= 0) return 0;
    for (const o of T.held.slice().sort((a, b) => a.m - b.m)) { if (left <= 0) break; if (o.m > left * 1.7) continue; T.held.splice(T.held.indexOf(o), 1); left -= o.m; const a = rnd(0, TAU), sp = rnd(180, 340); Object.assign(o, { st: 'fly', x: T.x + Math.cos(a) * T.r, y: T.y + Math.sin(a) * T.r * 0.5, z: rnd(40, 110), vx: Math.cos(a) * sp + vx * 0.2, vy: Math.sin(a) * sp * 0.6 + vy * 0.2, vz: rnd(180, 380), vr: rnd(-9, 9), safe: 0.7 }); }
    if (left > 0.5) { const c = Math.min(left, T.base); T.base -= c; for (let k = 0; k < Math.min(4, Math.ceil(c / 1.6)); k++) { const a = rnd(0, TAU), o = st.put(k & 1 ? 'tin' : 'plank', T.x, T.y); o.m = c / Math.min(4, Math.ceil(c / 1.6)) * 0.8; Object.assign(o, { st: 'fly', z: 60, vx: Math.cos(a) * 240, vy: Math.sin(a) * 140, vz: rnd(200, 360), vr: 7, safe: 0.7 }); } }
    weigh(T); return all;
  }
  const hit = st => (T, share, why, vx = 0, vy = 0, by = -1) => {
    if (T.eaten || st.end) return; const n = lose(st, T, share, vx, vy); T.stun = Math.max(T.stun, 0.3); T.vx = vx; T.vy = vy; T.dash = 0; T.hurtT = 0.5; T.eat = 0;
    FX.hit(T.x, T.y - T.h * 0.4, { k: 1.1, col: PCOL[T.id], dir: Math.atan2(vy, vx || 0.01) }); Sfx.play('ttHit'); if (n >= 1) FX.word('-' + Math.round(n), T.x, T.y - T.h * 0.8, '#ffffff', 26); rumble(T.id, 0.5, 0.7, 220); if (by >= 0) st.stat.hits[by]++;
  };
  // a big thing breaks when it lands hard
  function smash(st, o) { const q = KIND[o.k]; if (!q.into) return; o.st = 'gone'; FX.shards(o.x, o.y - 20, 12, ['#c89a62', '#8a5c34', '#d8d2c0'], 340); FX.dust(o.x, o.y, 0, 10, st.place.dust); Sfx.play('ttBreak'); fxShake(0.12); const m = o.m * 0.85 / q.into.length; q.into.forEach((k, i) => { const a = i / q.into.length * TAU + 0.4, p = st.put(k, o.x + Math.cos(a) * 14, o.y + Math.sin(a) * 8, i); p.m = m; Object.assign(p, { st: 'fly', z: 26, vx: Math.cos(a) * rnd(90, 210), vy: Math.sin(a) * rnd(50, 120), vz: rnd(170, 330), vr: rnd(-8, 8), safe: 0.25 }); }); }

  /* ---------- the tick ---------- */
  const NOIN = { left: false, right: false, jump: false, down: false, up: false, act: false };
  function tick(st, dt, on) {
    if (!st.tw) return; if (on) st.t += dt; st.clock += dt;
    for (const T of st.tw) twister(st, T, dt, on);
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    if (on) { mow(st); meet(st, dt); blown(st, dt); }
    things(st, dt, on); shots(st, dt, on); st.place.tick(st, dt, on);
    if (on && !st.end) swallow(st, dt);
    for (const T of st.tw) {
      const was = T.g; weigh(T); T.g = grade(T.m); T.sm += (T.m - T.sm) * Math.min(1, dt * 3.2); shape(T); T.pop = Math.max(0, T.pop - dt * 1.8); if (st.end && st.end.w === T.id) T.fire = Math.min(T.fire, 1); st.stat.top[T.id] = Math.max(st.stat.top[T.id], T.g);
      if (on && T.g > was && T.g > (T.best || (T.gold ? 1 : 0))) { T.best = T.g; T.pop = 1; Sfx.play('ttGrade', T.g); FX.ring(T.x, T.y, 90 + T.r, PCOL[T.id], 7, 0.45); FX.word('F' + T.g + '!', T.x, T.y - T.h - 40, PCOL[T.id], 32 + T.g * 3); Cam.punch(0.03 + T.g * 0.008); fxShake(0.08 + T.g * 0.03); rumble(T.id, 0.2, 0.5, 160); }
    }
    if (on && !st.said.wall && st.t > TT.wallAt) { st.said.wall = 1; Sfx.play('stormThunder'); Lumen.flash('#dfeaff', 0.3); HUD.say('The storm is closing in!', 2.4); }
    if (on && !st.said.last && st.t > TT.roundTime - TT.lastT) { st.said.last = 1; Sfx.play('stormSiren'); HUD.say('Last 10 seconds: one grade bigger can swallow!', 3); }
    // out of time: the lighter funnel dies away
    if (on && !st.end && st.t >= TT.roundTime - 0.05) { const [A, B] = st.tw; st.end = { w: Math.abs(A.m - B.m) < 1 ? -1 : A.m > B.m ? 0 : 1, why: 'time', t: 0 }; if (st.end.w >= 0) { st.stat.wins[st.end.w]++; Sfx.play('ttRope'); } }
    // the round is decided; everyone gets to watch it for two seconds before the banner
    if (st.end) { const e = st.end; e.t += dt; if (G.slow < 1 && e.t > 0.35) G.slow = 1; if (on) { G.match.timeLeft = Math.max(G.match.timeLeft + dt, 0.03); if (e.t > (e.w < 0 ? 0.3 : 2)) { const n = e.w >= 0 ? NAMES[e.w] : ''; matchRoundEnd(e.w, e.w < 0 ? 'Time! Two twisters just as heavy!' : e.why === 'gulp' ? n + ' swallowed ' + NAMES[1 - e.w] + '!' : 'Time! ' + n + "'s twister is heavier!"); } } }
    mirror(st);
  }
  function twister(st, T, dt, on) {
    const p = G.players[T.id], ok = on && T.stun <= 0 && !T.eaten && !st.end, i = ok ? p.input : NOIN;
    T.spin += dt; for (const k of ['stun', 'hurtT', 'fire']) if (T[k] > 0) T[k] -= dt; if (on && T.cd > 0) { T.cd -= dt; if (T.cd <= 0 && !K.quiet(T.id)) Sfx.play('ttReady'); }
    T.born = on ? 1 : Math.min(1, T.born + dt * 0.75); if (T.eaten) return;
    let ix = (i.right ? 1 : 0) - (i.left ? 1 : 0), iy = (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0); const n = Math.hypot(ix, iy); if (n) { ix /= n; iy /= n; T.fx = ix; T.fy = iy; }
    T.wet = !!(st.place.water && st.place.water(T.x, T.y));
    if (ok && p.pendingAct && T.cd <= 0) dash(st, T);
    if (T.dash > 0) { T.dash -= dt; if (Math.random() < dt * 60) FX.dust(T.x, T.y, -Math.sign(T.fx), 1, st.place.dust); if (T.dash <= 0) { T.vx *= 0.5; T.vy *= 0.5; } }
    else { const v = vmax(T) * (T.wet ? 1.16 : 1), a = TT.acc * (T.wet ? 0.5 : 1); T.vx = approach(T.vx, ix * v, a * dt); T.vy = approach(T.vy, iy * v * 0.82, a * dt); }
    T.x += T.vx * dt; T.y += T.vy * dt; const B = bounds(st), e = T.r * 0.5;
    if (T.x < B.x0 + e) { T.x = B.x0 + e; T.vx = Math.max(T.vx, 40); } if (T.x > B.x1 - e) { T.x = B.x1 - e; T.vx = Math.min(T.vx, -40); } if (T.y < B.y0) { T.y = B.y0; T.vy = Math.max(T.vy, 0); } if (T.y > B.y1) { T.y = B.y1; T.vy = Math.min(T.vy, 0); }
    if (!on) return;
    // the torn-up track it leaves
    const q = st.trail[T.id]; if (!q || Math.hypot(q.x - T.x, (q.y - T.y) * 2) > T.r * 0.55) { st.trail[T.id] = { x: T.x, y: T.y }; if (!T.wet) { st.marks.push([T.x, T.y, T.r, T.fire > 0]); if (st.marks.length > 400) st.marks.shift(); } else FX.ring(T.x, T.y, T.r * 1.3, 'rgba(230,250,255,0.6)', 3, 0.5); }
  }
  function dash(st, T) {
    T.dash = TT.dashT; T.cd = TT.dashCd; T.ram = true; T.vx = T.fx * TT.dashV; T.vy = T.fy * TT.dashV * 0.8; T.eat = 0; st.stat.dashes[T.id]++; Sfx.play('ttDash'); Cam.kick(-T.fx * 6, -T.fy * 4); FX.ring(T.x, T.y, 60 + T.r, 'rgba(255,255,255,0.8)', 4, 0.25);
    const o = T.held.filter(h => h.lift > 0.5).sort((a, b) => b.m - a.m)[0]; if (!o) return;
    // it flies the way the twister faces, bent a little towards the other one when that is close to the line
    const B = st.tw[1 - T.id], dx = B.x + B.vx * 0.2 - T.x, dy = (B.y + B.vy * 0.2 - T.y), a0 = Math.atan2(T.fy, T.fx), a1 = Math.atan2(dy, dx), d = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), a = !B.eaten && Math.abs(d) < 0.5 ? a1 : a0;
    T.held.splice(T.held.indexOf(o), 1); weigh(T); Object.assign(o, { st: 'shot', by: T.id, x: T.x + Math.cos(a) * (T.r + 20), y: T.y + Math.sin(a) * (T.r + 20) * 0.7, z: 34, vx: Math.cos(a) * TT.shotV, vy: Math.sin(a) * TT.shotV * 0.85, vz: 0, vr: 14, dist: 0 }); st.shots.push(o); if (o.k === 'cow') Sfx.play('stormMoo');
  }
  function shots(st, dt, on) {
    const B = bounds(st);
    for (const o of st.shots) {
      o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt; o.dist += TT.shotV * dt; const T = st.tw[1 - o.by]; if (Math.random() < dt * 40) FX.smoke(o.x, o.y - o.z, 1, 'rgba(240,234,220,0.5)', 7);
      if (on && !T.eaten && Math.abs(o.x - T.x) < T.r + 22 && Math.abs(o.y - T.y) < T.r * 0.7 + 26) { st.hit(T, 0.09 + Math.min(0.16, o.m * 0.011), 'shot', o.vx * 0.45, o.vy * 0.45, o.by); o.st = 'fly'; o.vx *= -0.18; o.vy *= -0.18; o.vz = 260; o.safe = 0.5; o.hard = true; }
      else if (o.dist > TT.shotMax || o.x < B.x0 || o.x > B.x1 || o.y < B.y0 - 10 || o.y > B.y1 + 10) { o.st = 'fly'; o.vx *= 0.25; o.vy *= 0.25; o.vz = 90; o.hard = true; o.x = clamp(o.x, B.x0 + 20, B.x1 - 20); o.y = clamp(o.y, B.y0, B.y1); }
    }
    st.shots = st.shots.filter(o => o.st === 'shot');
  }
  function things(st, dt, on) {
    const B = bounds(st);
    for (const T of st.tw) for (const o of T.held) { o.lift = Math.min(1, o.lift + dt * 1.5); o.a -= dt * (4.6 - o.hv * 1.8 - KIND[o.k].need * 0.35); o.rot += o.vr * dt; }
    for (const o of st.items) {
      if (o.st === 'held' || o.st === 'shot' || o.st === 'gone') continue; const q = KIND[o.k]; if (o.safe > 0) o.safe -= dt;
      if (o.st === 'fly') {
        o.x += o.vx * dt; o.y += o.vy * dt; o.vz -= 1000 * dt; o.z += o.vz * dt; o.rot += o.vr * dt;
        if (o.z <= 0 && o.vz < 0) { o.z = 0; const wet = st.place.water && st.place.water(o.x, o.y); if (wet) FX.splash(o.x, o.y, 0.6, '#e0f6ff'); else FX.dust(o.x, o.y, 0, 3, st.place.dust); if (o.hard && q.need >= 2 || q.need >= 3 && q.into && o.vz < -300) { smash(st, o); continue; } if (Math.abs(o.vz) > 220 && !wet) { o.vz *= -0.35; o.vx *= 0.5; o.vy *= 0.5; } else { o.st = 'stand'; o.vx = o.vy = 0; o.rot = 0; o.hard = false; } o.x = clamp(o.x, TAG.X0, TAG.X1); o.y = clamp(o.y, TAG.Y0 + 10, TAG.Y1); }
        if (o.safe > 0 || o.z > 90) continue;
      }
      if (!on) continue; o.wob = Math.max(0, o.wob - dt * 3);
      if (o.run) { o.x += o.run * dt; o.y += Math.sin(st.t * 5 + o.wt * 4) * 20 * dt; if (Math.random() < dt * 5) FX.dust(o.x, o.y, -Math.sign(o.run), 1, st.place.dust); if (o.run > 0 ? o.x > W0 + 90 : o.x < -90) { o.st = 'gone'; continue; } }
      else if (o.x < B.x0 - 24 || o.x > B.x1 + 24 || o.y < B.y0 - 34 || o.y > B.y1 + 24) { o.wob = 1; if ((o.far = (o.far || 0) + dt) > 0.6) { o.st = 'gone'; FX.dust(o.x, o.y, 0, 4, st.place.dust); continue; } }
      let T = null, bd = 1e9; for (const A of st.tw) if (!A.eaten) { const d = dist(o, A); if (d < bd) { bd = d; T = A; } }
      if (!T || st.end) continue;
      if (q.walk && !o.run && o.st === 'stand') walk(st, o, q, T, bd, dt);
      if (bd > T.pull + q.w * 0.22) continue;
      if (q.need > T.g) { o.wob = Math.min(1, o.wob + dt * 7); continue; }
      if (bd < T.r + 16 + q.w * 0.18) { o.run = 0; take(st, T, o); continue; }
      const dx = T.x - o.x, dy = T.y - o.y, d = Math.hypot(dx, dy) || 1, sp = 170 + (T.pull - bd) * 4.2; o.wob = 1; o.run = 0; o.st = 'stand'; o.x += (dx / d - dy / d * 0.7) * sp * dt; o.y += (dy / d + dx / d * 0.7) * sp * dt * 0.8; o.z = Math.min(20, o.z + dt * 60); o.rot = Math.sin(st.clock * 20 + o.wt) * 0.2;
    }
    st.items = st.items.filter(o => o.st !== 'gone' && o.st !== 'held');
  }
  // animals wander, and run when a twister comes
  function walk(st, o, q, T, d, dt) {
    o.wt -= dt; const wet = st.place.water; let sp = 0;
    if (d < T.pull + 170) { const a = Math.atan2(o.y - T.y, o.x - T.x); o.vx = Math.cos(a) * q.walk; o.vy = Math.sin(a) * q.walk * 0.6; sp = 1; if (!o.fear) { o.fear = true; if (q.say && Math.random() < 0.3) Sfx.play(q.say); } }
    else { o.fear = false; if (o.wt <= 0) { o.wt = rnd(1, 3); const go = Math.random() < 0.5; o.vx = go ? rnd(-1, 1) * 34 : 0; o.vy = go ? rnd(-1, 1) * 16 : 0; } sp = o.vx || o.vy ? 0.5 : 0; }
    const nx = clamp(o.x + o.vx * dt, TAG.X0 + 10, TAG.X1 - 10), ny = clamp(o.y + o.vy * dt, TAG.Y0 + 20, TAG.Y1 - 10); if (!wet || st.place.water(nx, ny) === !!q.wet) { o.x = nx; o.y = ny; } o.hop = sp; if (Math.abs(o.vx) > 4) o.flip = o.vx < 0;
  }
  // corn, wheat, tulips and reeds are ripped out as a twister goes over them
  function mow(st) {
    if (G.tickN & 1) return;
    for (const T of st.tw) if (!T.eaten) for (const c of st.crops) {
      const rr = T.r + 24, C2 = TAG.CELL, R2 = TAG.ROW; if (T.x < c.x0 - rr || T.x > c.x0 + c.cols * C2 + rr || T.y < c.y0 - rr || T.y > c.y0 + c.rows * R2 + rr) continue;
      for (let j = Math.max(0, Math.floor((T.y - rr - c.y0) / R2)); j < Math.min(c.rows, (T.y + rr - c.y0) / R2 + 1); j++) for (let i = Math.max(0, Math.floor((T.x - rr - c.x0) / C2)); i < Math.min(c.cols, (T.x + rr - c.x0) / C2 + 1); i++) {
        const n = j * c.cols + i; if (c.cut[n]) continue; const x = c.x0 + (i + 0.5) * C2, y = c.y0 + j * R2; if (Math.hypot(x - T.x, (y - T.y) * 1.3) > rr) continue;
        c.cut[n] = 1; T.base += 0.2; st.marks.push([x, y, 13, false]); if (Math.random() < 0.6) { const a = Math.atan2(y - T.y, x - T.x) - 1.3; fxAdd({ kind: 'leaf', x, y: y - 16, vx: Math.cos(a) * 190, vy: Math.sin(a) * 90 - rnd(90, 230), life: rnd(0.5, 1), col: { corn: '#6f9a3c', wheat: '#e8bf58', tulip: '#f08a9a', reed: '#7ab054' }[c.k], size: rnd(4, 8), grav: 60, rot: rnd(0, 3), vr: rnd(-9, 9) }); }
        if (G.time - (T.mowS || 0) > 0.09) { T.mowS = G.time; Sfx.play('ttMow'); }
      }
    }
  }
  // the two funnels: ram, push, drag, burn
  function meet(st, dt) {
    const [A, B] = st.tw; if (A.eaten || B.eaten || st.end) return; const d = dist(A, B) || 1;
    for (const [M, O] of [[A, B], [B, A]]) {
      if (M.dash > 0 && M.ram && d < M.r + O.r + 14) { M.ram = false; const dx = (O.x - M.x) / d, dy = (O.y - M.y) / d; st.hit(O, 0.1 + 0.02 * M.g, 'ram', dx * 520, dy * 420, M.id); M.vx *= -0.3; M.vy *= -0.3; M.dash = 0; }
      if (M.fire > 0 && d < M.pull * 0.8 + O.r) { const n = Math.min(6 * dt, O.m * 0.4); let need = n; const c = Math.min(O.base, need); O.base -= c; need -= c; if (need > 0 && O.held.length) { const h = O.held[0]; h.m = Math.max(0.2, h.m - need); } M.base += n * 0.8; if (Math.random() < dt * 12) FX.sparks(O.x + rnd(-20, 20), O.y - rnd(20, 120), 2, '#ffb04a'); }
    }
    // the bigger one drags the smaller towards it
    const big = A.g > B.g ? A : B.g > A.g ? B : null, sm = big === A ? B : A; sm.drag = 0; if (big) big.drag = 0;
    if (big && big.g >= sm.g + gap(st, big) && st.t > TT.safeT && d < big.pull + 70) { const k = 1 - d / (big.pull + 70), f = 60 + 170 * k; sm.drag = 0.3 + 0.7 * k; if (sm.dash <= 0) { sm.x += (big.x - sm.x) / d * f * dt; sm.y += (big.y - sm.y) / d * f * dt; } }
    else { const need = (A.r + B.r) * 0.62; if (d < need && A.dash <= 0 && B.dash <= 0) { const p = (need - d) / 2, nx = (B.x - A.x) / d, ny = (B.y - A.y) / d; A.x -= nx * p; A.y -= ny * p; B.x += nx * p; B.y += ny * p; } }
  }
  function swallow(st, dt) {
    for (const A of st.tw) {
      const B = st.tw[1 - A.id]; if (st.t > TT.safeT && A.g >= B.g + gap(st, A) && dist(A, B) < A.r + 18 && B.dash <= 0) { A.eat += dt; if (Math.random() < dt * 30) FX.sparks(B.x, B.y - 40, 1, PCOL[B.id]); if (A.eat < TT.eatT) continue;
        B.eaten = 1; st.end = { w: A.id, why: 'gulp', t: 0 }; st.stat.swallows[A.id]++; st.stat.wins[A.id]++; Sfx.play('ttGulp'); Lumen.flash('#fff2c8', 0.5); FX.hit(A.x, A.y - A.h * 0.3, { k: 2, col: PCOL[A.id] }); FX.word('GULP!', A.x, A.y - A.h - 60, PCOL[A.id], 58); for (const o of B.held) { o.a = Math.atan2(B.y - A.y, B.x - A.x) + rnd(-1, 1); o.rr = 60; o.lift = 0; A.held.push(o); } A.base += B.base; B.held = []; B.base = 0; A.pop = 1; if (!G.manual) G.slow = 0.35; rumble(B.id, 0.6, 1, 400); rumble(A.id, 0.3, 0.6, 300); Cam.punch(0.09);
        for (const id of [0, 1]) if (typeof cpuSay === 'function' && cpuOn(id)) cpuSay(id, id === A.id ? 'Delicious!' : 'I am so dizzy!'); return;
      } else A.eat = Math.max(0, A.eat - dt * 1.6);
    }
  }
  // the wind keeps bringing small things in
  function blown(st, dt) {
    st.blow -= dt; if (st.blow > 0 || st.t > 38) return; st.blow = rnd(1.1, 1.9); if (st.items.length > 150) return; const top = Math.min(4, Math.max(1, Math.max(st.tw[0].g, st.tw[1].g)));
    const s = st.place.stuff.filter(q => { const n = KIND[q[0]].need; return n <= top && !KIND[q[0]].fuel && (n >= top - 2 || Math.random() < 0.4); }); if (!s.length) return; const [k, , , v] = s[Math.floor(Math.random() * s.length)], x = rnd(420, 900), y = rnd(TAG.Y0 + 60, TAG.Y1 - 60); for (const X of [x, W0 - x]) st.drop(k, X, y + rnd(-20, 20), v);
  }
  function mirror(st) { for (const T of st.tw) { const p = G.players[T.id], q = st.end && st.end.w >= 0 && T.id === 1 - st.end.w ? falling(st) : seat(st, T); p.x = q.x - PW / 2; p.y = clamp(q.y, -110, 1060) - PH; p.vx = T.vx * 0.5; p.vy = 0; p.grounded = true; p.hide = true; p.noShade = true; p.face = T.fx < -0.2 ? -1 : T.fx > 0.2 ? 1 : p.face; } const lo = st.tw[0].y > st.tw[1].y ? st.tw[0] : st.tw[1], w = st.end && st.end.w >= 0 ? st.tw[st.end.w] : lo; Cam.lead = { x: w.x, y: w.y + 26 }; }

  /* ---------- what is going on: for the prompts and the computer ---------- */
  function plan(st, id) {
    const A = st.tw[id], B = st.tw[1 - id], d = dist(A, B), soon = st.t > TT.safeT - 1.5;
    const n = Math.hypot(A.fx, A.fy) || 1, dx = B.x - A.x, dy = B.y - A.y, ca = (dx * A.fx + dy * A.fy) / (n * (Math.hypot(dx, dy) || 1));
    return { me: A, them: B, dx, dy, dist: d, threat: soon && B.g >= A.g + gap(st, B), prey: soon && A.g >= B.g + gap(st, A), drag: A.drag, ready: A.cd <= 0 && A.stun <= 0, aimed: ca > 0.88 && d < 560 && A.held.length > 0, items: st.items, crops: st.crops, bounds: bounds(st), place: st.place, st, TT, KIND, vmax };
  }

  MODES.twistertag = {
    plan, TT, grade,
    setup(st, L) {
      for (const row of L.grid) row.fill('.'); TAG.sharp = 1.1;
      Object.assign(st, { t: 0, clock: 0, noHelp: !!this.testNoHelp, stat: { wins: [0, 0], top: [0, 0], cows: [0, 0], swallows: [0, 0], got: [0, 0], hits: [0, 0], dashes: [0, 0] }, stats: { helps: 0 }, put: put(st), take: (T, o) => take(st, T, o), hit: hit(st), bounds: () => bounds(st), hideMarks: true, fires: [] });
      st.drop = (k, x, y, v) => { const o = st.put(k, x, y, v); Object.assign(o, { st: 'fly', z: 420, vz: -120, vx: rnd(-60, 60), vr: rnd(-6, 6) }); return o; };
    },
    resetRound(n, info) { newRound(G.mst, n, info); G.particles.length = 0; G.slow = 1; },
    go() { const st = G.mst, g = st.tw.find(T => T.gold); Sfx.play('stormSiren'); if (g) { st.stats.helps++; Sfx.play('stormHelp'); HUD.say(NAMES[g.id] + ' is a round behind and starts as an F1', 3); } else if (st.round === 1) HUD.say('Pick things up to grow. Two grades bigger? Swallow the other one!', 4.5); },
    step(dt) { tick(G.mst, dt, true); },
    idle(dt) { tick(G.mst, dt, false); },
    timeUp() { const [A, B] = G.mst.tw; return Math.abs(A.m - B.m) < 1 ? -1 : A.m > B.m ? 0 : 1; }, // (the tick ends a round itself, just before this)
    tiebreak() { const s = G.mst.stat; return s.got[0] !== s.got[1] ? { winner: s.got[0] > s.got[1] ? 0 : 1, reason: 'Most things picked up this match wins the tiebreak!' } : -1; },
    stats() { const s = G.mst.stat; return s ? [{ label: 'Things picked up', values: s.got }, { label: 'Biggest twister', values: s.top.map(g => 'F' + g) }, { label: 'Cows', values: s.cows }, { label: 'Hits', values: s.hits }] : []; },
  };

  /* ---------- drawing: the land ---------- */
  // the land of a round is painted in steps; the next round's is painted ahead while this one is played
  const LAND = []; KEPT.push(() => { LAND.length = 0; });
  function land(i) { if (LAND[i]) return LAND[i]; const k = Math.min(2, Math.max(1, canvas.width / W)), cv = document.createElement('canvas'); cv.width = W0 * k; cv.height = 790 * k; const c = cv.getContext('2d'); c.scale(k, k); c.translate(0, -290); return (LAND[i] = { cv, job: TAG.places[i].ground(c, Brush.rng(i * 7 + 3)), k, warm: [...new Set([...TAG.places[i].stuff, ...TAG.places[i].mid].map(q => q[0] + '|' + (q[3] || 0)))] }); }
  function paintLand(i, ms) {
    const q = land(i), t0 = performance.now();
    while (q.job) { if (q.job.next().done) q.job = null; if (performance.now() - t0 > ms) return; }
    while (q.warm.length) { const [k, v] = q.warm.pop().split('|'); TAG.sprite(k, +v % KIND[k].v); if (performance.now() - t0 > ms) return; }
  }
  // ploughed-up earth: painted into a picture of its own over the land
  function scars(st) {
    const cv = st.scar || (st.scar = document.createElement('canvas')); if (st.scarOf !== st.round) { st.scarOf = st.round; cv.width = 960; cv.height = 400; st.marks.length = 0; st.ploughed = []; st.scarLost = lostN; }
    if (st.scarLost !== lostN) { st.scarLost = lostN; st.marks.unshift(...st.ploughed); st.ploughed = []; } // (js/core.js: wiped, so the round's marks go on again)
    if (st.marks.length) { const c = cv.getContext('2d'); for (const [x, y, r, hot] of st.marks) { const X = x / 2, Y = (y - 290) / 2, R = r * 0.62; const P1 = hot ? ['rgba(24,14,16,0.5)', 'rgba(70,34,22,0.4)'] : st.place.scar || ['rgba(84,58,40,0.36)', 'rgba(140,102,64,0.36)', 'rgba(62,44,36,0.28)']; for (let i = 0; i < 5; i++) { const a = Math.random() * TAU, d = Math.random() * R * 0.6, g = R * (0.4 + Math.random() * 0.55); c.drawImage(softPuff(P1[i % P1.length]), X + Math.cos(a) * d - g, Y + Math.sin(a) * d * 0.4 - g * 0.42, g * 2, g * 0.84); } } st.ploughed.push(...st.marks); st.marks.length = 0; }
    if (st.ploughed.length) ctx.drawImage(cv, 0, 290, 1920, 800);
  }
  function backLand(st) {
    const i = TAG.places.indexOf(st.place), t = st.clock; if (LAND._k !== canvas.width) { LAND.length = 0; LAND._k = canvas.width; } paintLand(i, 1e9); if (isLive() && st.t > 3) { const n = (i + 1) % TAG.places.length; paintLand(n, 3); } for (const k in LAND) if (+k >= 0 && +k !== i && +k !== (i + 1) % 5) delete LAND[k];
    ctx.imageSmoothingEnabled = true; TAG.sky(st.place, t); ctx.drawImage(LAND[i].cv, 0, 290, W0, 790); scars(st);
    // cloud shadows sliding over
    ctx.save(); const sp = softPuff('rgba(18,20,44,1)'); for (let j = 0; j < 5; j++) { const x = ((j * 520 + t * 34) % (W0 + 900)) - 450, y = 420 + (j * 173) % 560; ctx.globalAlpha = 0.17; ctx.drawImage(sp, x - 330, y - 100, 660, 200); } ctx.restore();
    if (st.place.under) st.place.under(st);
  }

  /* ---------- drawing: things ---------- */
  const visible = (x, y, m) => Cam.see(x, y - 40, m * Cam.z + 40);
  function drawItem(st, o) {
    const q = KIND[o.k], s = TAG.sc(o.y); if (!visible(o.x, o.y, q.w)) return; let rot = o.rot, y = o.y - o.z, dx = 0;
    if (o.z > 4) { ctx.fillStyle = 'rgba(18,14,34,0.28)'; ctx.beginPath(); ctx.ellipse(o.x, o.y, q.w * 0.36 * s, q.w * 0.1 * s, 0, 0, TAU); ctx.fill(); }
    if (o.st === 'stand') { if (o.wob > 0) { dx = Math.sin(st.clock * 44 + o.wt * 9) * 2.6 * o.wob; rot += Math.sin(st.clock * 31 + o.wt) * 0.035 * o.wob; } if (o.run || o.hop === 1) { const g = Math.abs(Math.sin(st.clock * 13 + o.wt * 3)); y -= g * 7; rot += Math.sin(st.clock * 13 + o.wt * 3) * 0.09; } else if (q.wet) { y += Math.sin(st.clock * 2 + o.wt * 3) * 2; rot += Math.sin(st.clock * 1.6 + o.wt * 2) * 0.05; } }
    TAG.draw(o.k, o.x + dx, y, { v: o.v, s, rot, flip: o.flip !== (o.run < 0 && !o.flip) && o.flip });
    if (q.lamp && o.st === 'stand' && st.place.look.day < 0.9) Lumen.lamp(o.x, y + (q.lampY || -40) * s, 60 + q.w * 0.75, q.lamp, st.place.look.day < 0.7 ? 0.9 : 0.45);
  }
  // standing crops, a row at a time; the ones near a twister thrash about
  function pushCrops(st, push) {
    const V = Cam.view(), C2 = TAG.CELL; for (const c of st.crops) { if (c.x0 > V.x + V.w + 40 || c.x0 + c.cols * C2 < V.x - 40) continue; const hh = TAG.cropH(c.k); for (let j = 0; j < c.rows; j++) { const y = c.y0 + j * TAG.ROW; push(y, () => {
      const sp = TAG.cropStrip(c.k, j % 3), k = _spriteScale * sp.k, near = st.tw.filter(T => !T.eaten && Math.abs(T.y - y) < T.pull + 60), sway = Math.sin(st.clock * 1.7 + j * 0.6 + c.x0) * 2.5; let i = 0;
      while (i < c.cols) {
        if (c.cut[j * c.cols + i]) { i++; continue; } const x = c.x0 + i * C2, T = near.find(q => Math.abs(q.x - x - 15) < q.pull + 80);
        if (T) { const dx = T.x - x - 15, d = Math.hypot(dx, (T.y - y) * 1.3), f = clamp(1 - d / (T.pull + 90), 0, 1), sk = clamp(dx / 90, -1, 1) * f * 0.7 + Math.sin(st.clock * 26 + i * 1.7 + j) * 0.16 * f; ctx.save(); ctx.transform(1, 0, -sk, 1, x, y); ctx.drawImage(sp, (16 + i % 8 * C2 - 3) * k, 0, (C2 + 6) * k, sp.height, -3, -hh - 2, C2 + 6, sp.height / k); ctx.restore(); i++; continue; }
        let n = 1; while (i % 8 + n < 8 && i + n < c.cols && !c.cut[j * c.cols + i + n] && !near.some(q => Math.abs(q.x - c.x0 - (i + n) * C2 - 15) < q.pull + 80)) n++;
        ctx.save(); ctx.transform(1, 0, -sway / hh, 1, x, y); ctx.drawImage(sp, (16 + i % 8 * C2 - 3) * k, 0, (n * C2 + 6) * k, sp.height, -3, -hh - 2, n * C2 + 6, sp.height / k); ctx.restore(); i += n;
      } }); } }
  }

  /* ---------- drawing: the twisters ---------- */
  const opt = (st, T) => { const s = TAG.sc(T.y) * (1 + 0.12 * Math.sin(T.pop * Math.PI)), k = T.fade; return { foot: T.r * 1.15 * s * (1 - k * 0.8), top: T.top * s * (1 - k * 0.7) * (0.35 + 0.65 * T.born), lean: clamp(T.vx * 0.2, -90, 90) * s, snake: (12 + T.sm * 0.1 + k * 50) * s, seed: T.id * 2, pal: T.fire > 0 ? 'fire' : T.wet ? 'water' : ['pip', 'bo'][T.id], spin: 0.85, s, H: T.h * s }; };
  // where the rider sits
  function seat(st, T) { const o = opt(st, T), p = FUNNEL.at(1, T.x, T.y, o.H, T.spin, o), bob = Math.sin(st.clock * 5 + T.id) * 3 * o.s; return { x: p.x, y: p.y + 6 * o.s + bob, s: o.s }; }
  const heldAt = (T, h, o) => { const e = h.lift * h.lift * (3 - 2 * h.lift), p = FUNNEL.at(h.hv * e, T.x, T.y, o.H, T.spin, o), q = KIND[h.k], R = Math.max(p.r + 10 + q.w * 0.16, 0) * e + h.rr * (1 - e); return { x: p.x + Math.cos(h.a) * R, y: p.y + Math.sin(h.a) * R * 0.32, front: Math.sin(h.a) > 0, s: (q.need >= 3 ? 0.56 : q.need === 2 ? 0.72 : 0.92) * o.s * (0.94 + 0.1 * Math.sin(h.a)) }; };
  function drawTwister(st, T) {
    const t = st.clock, o = opt(st, T), dust = T.wet ? 'rgba(226,246,252,0.95)' : T.fire > 0 ? 'rgba(255,150,60,0.9)' : st.place.dust, A = plan(st, T.id), up = 1 - T.born;
    if (T.eaten || T.fade >= 1) return;
    ctx.save(); ctx.fillStyle = 'rgba(14,12,30,0.34)'; ctx.beginPath(); ctx.ellipse(T.x, T.y + 4, T.r * 1.9 * o.s, T.r * 0.72 * o.s, 0, 0, TAU); ctx.fill();
    // how far it pulls, the dash filling up, and red while it can swallow
    const hot = A.prey; ctx.globalAlpha = T.fade ? 0 : hot ? 0.55 + 0.3 * Math.sin(t * 12) : 0.4; ctx.strokeStyle = hot ? '#ff5038' : PCOL[T.id]; ctx.lineWidth = hot ? 5 : 3; ctx.setLineDash([16, 12]); ctx.lineDashOffset = t * 50 * (T.id ? 1 : -1); ctx.beginPath(); ctx.ellipse(T.x, T.y, T.pull, T.pull / 1.6, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = T.fade ? 0 : 0.95; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(14,12,30,0.5)'; ctx.beginPath(); ctx.ellipse(T.x, T.y, T.r * 1.5, T.r * 0.75, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = T.cd <= 0 ? '#ffffff' : PCOL[T.id]; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(T.x, T.y, T.r * 1.5, T.r * 0.75, 0, -1.57, -1.57 + TAU * clamp(1 - T.cd / TT.dashCd, 0, 1)); ctx.stroke(); ctx.globalAlpha = 1;
    const F = Object.assign({}, o, { a: (0.97 - T.fade * 0.6) * (T.hurtT > 0 && Math.sin(t * 60) > 0 ? 0.7 : 1), mouth: true }), y = T.y - up * 260, held = front => { for (const h of T.held) { const p = heldAt(T, h, o); if (p.front !== front) continue; TAG.draw(h.k, p.x, p.y + KIND[h.k].h * 0.5 * p.s, { v: h.v, s: p.s, rot: h.rot || 0.001 }); } };
    const bits = { n: 16 + T.g * 7, cols: T.fire > 0 ? ['#ffd24a', '#ff8a2a', '#fff2b0'] : st.place.bits, s: 1.1 + T.g * 0.12 };
    if (T.born >= 1) FUNNEL.skirt(T.x, T.y, T.r * 1.7 * o.s, t, { col: dust, n: 12 + T.g }); FUNNEL.bits(T.x, y, o.H, T.spin, Object.assign({ front: false }, o, bits)); held(false);
    FUNNEL.draw(T.x, y, o.H, T.spin, F);
    if (T.born >= 1) FUNNEL.skirt(T.x, T.y, T.r * 1.7 * o.s, t, { col: dust, n: 12 + T.g, front: true }); FUNNEL.bits(T.x, y, o.H, T.spin, Object.assign({}, o, bits, { front: true })); held(true);
    if (T.fire > 0) { for (let i = 0; i < 2; i++) if (Math.random() < 0.5) { const v = Math.random(), p = FUNNEL.at(v, T.x, T.y, o.H, T.spin, o); fxAdd({ kind: 'soft', x: p.x + rnd(-1, 1) * p.r, y: p.y, vx: rnd(-40, 40), vy: rnd(-130, -40), life: rnd(0.25, 0.6), col: ['rgba(255,196,80,0.9)', 'rgba(255,110,40,0.85)'][i], size: rnd(5, 12), grow: -8, grav: -80 }); } Lumen.lamp(T.x, T.y - o.H * 0.35, 330, '#ff8a3a', 1.3); }
    const dk = 1 - st.place.look.day; if (dk > 0.05 && !(T.fire > 0)) { Lumen.lamp(T.x + o.lean * 0.4, y - o.H * 0.55, o.H * 0.8, T.id ? '#a8c8ff' : '#ffc898', 0.12 + dk * 1.15 + (Math.sin(t * 3.1 + T.id * 2) > 0.93 ? 0.6 : 0)); Lumen.lamp(o.lean + T.x, y - o.H - 20, 120, '#fff0d8', dk * 1.6); }
    if (T.fade < 0.2) rider(st, T, seat(st, T), y - T.y);
    ctx.restore();
    // its grade, on the ground in front of it
    if (!T.fade && T.born >= 1) { const yy = T.y + T.r * 0.75 + 17, z = 21 + T.g * 1.6 + 9 * Math.sin(T.pop * Math.PI); bigText('F' + T.g, T.x, yy, z, hot ? '#ffd24a' : PCOL[T.id], 1); }
  }
  // Pip surfs on a barn door, Bo sits in a bathtub
  function rider(st, T, q, dy = 0) {
    const end = st.end, won = end && end.w === T.id, A = plan(st, T.id), face = T.fx < -0.2 ? -1 : T.fx > 0.2 ? 1 : (T.id ? -1 : 1), s = 1.75 * q.s, tilt = clamp(T.vx / 900, -0.4, 0.4);
    const mood = won ? 'happy' : T.stun > 0 ? undefined : A.drag > 0 || A.threat && A.dist < 420 ? 'scared' : A.prey ? 'fierce' : T.hurtT > 0 ? 'wow' : T.pop > 0 ? 'wow' : T.dash > 0 ? 'fierce' : 'happy';
    ctx.save(); ctx.translate(q.x, q.y + dy); ctx.scale(s, s); ctx.rotate(tilt * 0.6 + Math.sin(st.clock * 3.4 + T.id) * 0.05);
    ride(T.id, st.clock, { face, mood, tilt: -tilt * 0.5, stun: T.stun > 0 ? 1 : 0, vx: T.vx * 0.5, cheer: won, point: T.dash > 0 });
    ctx.restore();
  }
  function ride(id, t, o = {}) {
    const P2 = TAG, h = o.hero || ((x, y, e) => heroDraw(Object.assign({ id, x: x - PW / 2, y: y - PH, w: PW, h: PH, vx: 0, vy: 0, face: o.face || 1, grounded: true, alive: true, sx: 1, sy: 1, stun: o.stun || 0, noShade: true, mood: o.mood, tilt: o.tilt || 0, stompSafe: 0, input: NOIN }, e)));
    if (id === 0) {
      ctx.save(); ctx.rotate(0.04 * Math.sin(t * 5)); P2.P(ctx, [-25, 1, 19, -4, 27, 3, -17, 9], P2.lg(ctx, -25, 0, 27, 0, '#8a2c22', '#c8483a', '#e8745a'), '#3e0f0c', 1.6); P2.L(ctx, [-20, 1.8, 21, -2.4], '#f4ead2', 1.6); P2.L(ctx, [-15, 7, 24, 2.8], '#f4ead2', 1.6); P2.L(ctx, [-16, 2, 20, 2.4], '#f4ead2', 1.2); ctx.restore();
      h(0, 3, { hands: o.cheer ? null : [[-17, -13 + Math.sin(t * 6) * 3], [17, -15 - Math.sin(t * 6) * 3]], pose: o.cheer ? 'cheer' : undefined });
    } else { h(0, 0, { pose: o.cheer ? 'cheer' : 'sit', hands: o.cheer ? null : [[-17, -8], [17, -8]] }); ctx.save(); ctx.translate(0, 7); ctx.scale(0.94, 0.8); P2.K.bath.paint(ctx, 0); ctx.restore(); ctx.fillStyle = 'rgba(240,252,255,0.95)'; for (const [x, y, r] of [[-14, -13, 3.4], [-8, -14.4, 3], [13, -13.4, 3.6], [7, -14.2, 2.8], [18, -12.4, 2.4]]) { circle(x, y + 1 + Math.sin(t * 4 + x) * 0.6, r); ctx.fill(); } for (const s of [-1, 1]) { ctx.fillStyle = HERO_SKIN[1].mid; ctx.strokeStyle = HERO_SKIN[1].edge; ctx.lineWidth = 1.2; if (!o.cheer) { circle(s * 17, -11, 3); ctx.fill(); ctx.stroke(); } } }
  }
  TAG.ride = ride;
  // the loser: round and round and out of the top, or down on an umbrella as the funnel dies
  function falling(st) {
    const e = st.end, L = st.tw[1 - e.w], A = st.tw[e.w], u = e.t; let x, y, rot = 0, brolly = false;
    if (e.why === 'gulp') { const o = opt(st, A), k = clamp(u / 1.25, 0, 1), d = A.x > 960 ? -1 : 1; if (k < 1) { const p = FUNNEL.at(0.1 + k * 0.9, A.x, A.y, o.H, A.spin, o), a = u * 11; x = p.x + Math.cos(a) * (p.r + 16); y = p.y + Math.sin(a) * (p.r + 16) * 0.32; rot = u * 9; } else { const v = Math.min(u - 1.25, 3); x = A.x + d * (110 + v * 210); y = A.y - o.H - 20 - Math.sin(Math.min(1, v * 1.5) * 1.57) * 70 + v * v * 60; brolly = v > 0.2; } }
    else { const o = opt(st, L); x = L.x + Math.sin(u * 2) * 26; y = Math.min(L.y, L.y - L.h * o.s * (1 - clamp((u - 0.15) / 2.1, 0, 1))); brolly = y < L.y - 4 && u > 0.2; }
    return { x, y, rot, brolly, L };
  }
  function loser(st) {
    const e = st.end; if (!e || e.w < 0) return; const u = e.t, s = 1.6; if (e.why === 'time') { st.tw[1 - e.w].fade = clamp(u / 0.9, 0, 1); if (u < 0.18) return; } const { x, y, rot, brolly, L } = falling(st);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (rot) { ctx.translate(0, -13); ctx.rotate(rot); ctx.translate(0, 13); }
    if (brolly) { const c = ['#f2c53a', '#4fb8a0'][L.id]; ctx.rotate(Math.sin(u * 5) * 0.14); TAG.L(ctx, [6, -12, 6, -46], '#5a3a24', 1.8); for (let i = 0; i < 5; i++) { ctx.fillStyle = i & 1 ? '#fff6e4' : c; ctx.beginPath(); ctx.moveTo(6, -58); ctx.quadraticCurveTo(-16 + i * 9 - 2, -56, -18 + i * 9.6, -43); ctx.quadraticCurveTo(-13 + i * 9.6, -47, -8.4 + i * 9.6, -43); ctx.quadraticCurveTo(-6 + i * 9, -56, 6, -58); ctx.fill(); } }
    heroDraw({ id: L.id, x: -PW / 2, y: -PH, w: PW, h: PH, vx: 0, vy: brolly ? 60 : 500, face: 1, grounded: !brolly && !rot, alive: true, sx: 1, sy: 1, stun: rot ? 1 : 0, noShade: true, mood: brolly ? 'sad' : undefined, hands: brolly ? [null, [7, -18]] : null, stompSafe: 0, input: NOIN }); ctx.restore();
  }

  Object.assign(MODES.twistertag, {
    backdrop() { const S = G.mst.place && G.mst.place.sky; ctx.fillStyle = S ? S.near[1] : '#334'; ctx.fillRect(0, 0, W, H); return true; },
    back() { if (G.mst.tw) backLand(G.mst); },
    draw() {
      const st = G.mst; if (!st.tw) return; const list = [], push = (y, f) => list.push([y, f]);
      for (const o of st.items) push(o.st === 'fly' ? o.y + 2 : o.y, () => drawItem(st, o)); for (const o of st.shots) push(o.y, () => drawItem(st, o)); pushCrops(st, push); if (st.place.things) st.place.things(st, push); for (const T of st.tw) push(T.y, () => drawTwister(st, T));
      list.sort((a, b) => a[0] - b[0]); for (const q of list) q[1](); if (st.place.over) st.place.over(st); loser(st);
    },
    drawTop() {
      const st = G.mst; if (!st.tw) return; const t = st.clock, k = wallK(st), V = Cam.view();
      // the storm's wall: churning cloud from every side
      if (k > 0) { const B = bounds(st), S = st.place.sky, d = Brush.a(Brush.dark(S.cl[2], 0.3), 0.92), g = (x0, y0, x1, y1, x, y, w, h) => { const q = ctx.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, d); q.addColorStop(0.6, Brush.a(S.cl[2], 0.8)); q.addColorStop(1, Brush.a(S.cl[2], 0)); ctx.fillStyle = q; ctx.fillRect(x, y, w, h); }; const e = 50;
        g(B.x0 - 260, 0, B.x0 + e, 0, 0, -170, B.x0 + e, 1250); g(B.x1 + 260, 0, B.x1 - e, 0, B.x1 - e, -170, W0 - B.x1 + e, 1250); g(0, B.y1 + 170, 0, B.y1 + 10, B.x0 - 50, B.y1 + 10, B.x1 - B.x0 + 100, 1070 - B.y1); const P1 = [softPuff(Brush.a(S.cl[2], 0.95)), softPuff(Brush.a(Brush.mix(S.cl[1], S.cl[2], 0.3), 0.9)), softPuff(Brush.a(Brush.mix(S.cl[0], S.cl[1], 0.6), 0.7))];
        for (const s2 of [0, 1]) { const q = Math.sin(t * 2.3 + s2 * 4) * Math.sin(t * 7.1 + s2); if (q > 0.72) Lumen.lamp(s2 ? B.x1 + 120 : B.x0 - 120, 420 + 420 * (0.5 + 0.5 * Math.sin(t * 0.9 + s2 * 2)), 330, '#cfe0ff', (q - 0.72) * 5); }
        for (let i = 0; i < 40; i++) for (const s of [0, 1]) { const y = -140 + ((i * 97 + t * (90 + i % 4 * 30) * (s ? 1 : -1)) % 1240 + 1240) % 1240, r = 80 + 34 * Math.sin(i * 3.1 + t), x = (s ? B.x1 + 34 : B.x0 - 34) + (s ? 1 : -1) * ((i * 53) % 90) + Math.sin(t * 2 + i) * 14; if (x < V.x - 160 || x > V.x + V.w + 160) continue; ctx.globalAlpha = 0.85 * Math.min(1, k * 8); ctx.drawImage(P1[i % 3], x - r, y - r * 0.8, r * 2, r * 1.6); }
        for (let i = 0; i < 22; i++) { const x = B.x0 + ((i * 137 + t * 120) % (B.x1 - B.x0 + 1)), r = 70 + 26 * Math.sin(i * 2.3 + t); ctx.drawImage(P1[i % 3], x - r, B.y1 + 44 + (i * 31) % 40 - r * 0.6, r * 2, r * 1.3); } ctx.globalAlpha = 1; }
      if (st.place.rain) { ctx.save(); ctx.strokeStyle = 'rgba(214,232,248,0.3)'; ctx.lineWidth = 1.4 / Cam.z; ctx.beginPath(); const n = Math.round(190 * st.place.rain); for (let i = 0; i < n; i++) { const v = 0.8 + (i * 0.618 % 1) * 0.8, x = V.x + (((i * 0.7549 % 1 * V.w - t * 420 * v) % V.w) + V.w) % V.w, y = V.y + ((i * 0.5698 % 1 * V.h + t * 1250 * v) % V.h); ctx.moveTo(x, y); ctx.lineTo(x - 9 * v, y + 27 * v); } ctx.stroke(); ctx.restore(); }
      // straw and leaves carried across on the wind
      ctx.save(); for (let i = 0; i < 26; i++) { const v = 0.7 + (i % 6) * 0.13, x = V.x + ((i * 211 + t * 360 * v) % (V.w + 80)) - 40, y = V.y + ((i * 149 + Math.sin(t * 1.4 + i) * 40) % V.h + V.h) % V.h; ctx.globalAlpha = 0.75; ctx.fillStyle = st.place.bits[i % st.place.bits.length]; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 5 * v + i); ctx.fillRect(-4.5, -1.3, 9, 2.6); ctx.restore(); } ctx.restore();
      if (!(st.bz > 0) && Math.random() < 0.004) { st.bz = 0.3; Lumen.flash('#dce8ff', 0.16); Sfx.play('ttFar'); } else if (st.bz > 0) st.bz -= 0.016;
    },
    hud() {
      const st = G.mst; if (!st.tw || !G.match) return; const z = hudBig() ? 1.25 : 1, on = G.match.phase === 'live';
      for (const T of st.tw) {
        const w = 176 * z, h = 40 * z, x = T.id ? W - 14 - w : 14, y = H - 12 - h, a = TT.GR[T.g], b = TT.GR[T.g + 1], k = T.g > 4 ? 1 : clamp((T.sm - a) / (b - a), 0, 1);
        ctx.fillStyle = 'rgba(20,22,28,0.72)'; rr(x, y, w, h, h / 2); ctx.fill(); ctx.strokeStyle = PCOL[T.id]; ctx.lineWidth = 2; rr(x, y, w, h, h / 2); ctx.stroke();
        text('F' + T.g, x + 28 * z, y + h / 2 + 1, (22 + 8 * Math.sin(T.pop * Math.PI)) * z, PCOL[T.id], 'center'); ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(x + 52 * z, y + 12 * z, 108 * z, 9 * z, 4.5 * z); ctx.fill(); ctx.fillStyle = T.g > 4 ? C.gold : PCOL[T.id]; if (k > 0.04) { rr(x + 52 * z, y + 12 * z, 108 * z * k, 9 * z, 4.5 * z); ctx.fill(); }
        const c = clamp(1 - T.cd / TT.dashCd, 0, 1); ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(x + 52 * z, y + 26 * z, 108 * z, 4 * z, 2 * z); ctx.fill(); ctx.fillStyle = c >= 1 ? '#ffffff' : 'rgba(255,255,255,0.5)'; rr(x + 52 * z, y + 26 * z, Math.max(4, 108 * z * c), 4 * z, 2 * z); ctx.fill();
        if (!on || K.quiet(T.id) || T.eaten || st.end) continue; const A = plan(st, T.id), q = seat(st, T), at = [q.x, q.y - 60 * q.s];
        if (A.drag > 0 && A.ready) HUD.prompt(T.id, 'act', 'Get out!', { at }); else if (A.aimed && A.ready && (st.round <= 2 || T.held.some(o => o.m > 6))) HUD.prompt(T.id, 'act', 'Throw', { at }); else if (st.round === 1 && st.t < 6 && st.t > 1.5) HUD.prompt(T.id, ['left', 'right'], 'Go', { at });
        if (A.prey && A.dist < 700) HUD.point(st.tw[1 - T.id].x, st.tw[1 - T.id].y - st.tw[1 - T.id].h - 90, { id: T.id, text: 'Swallow!' });
      }
    },
  });

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    ttSuck(p) { const k = p || 1; this.tone(260 * k, 0.13, 'sine', 0.045, 900 * k); this.noise(0.08, { f: 900 * k, to: 2600 * k, vol: 0.03 }); },
    ttMow() { this.noise(0.09, { f: 1700, to: 3200, vol: 0.028 }); },
    ttGrade(g) { const b = 220 * Math.pow(1.19, g || 1); [1, 1.25, 1.5, 2].forEach((k, i) => this.tone(b * k, 0.16, 'triangle', 0.05, null, i * 0.055)); this.noise(0.6, { f: 200, to: 1500, vol: 0.07 }); },
    ttDash() { this.noise(0.34, { f: 500, to: 2800, vol: 0.12 }); this.tone(170, 0.26, 'sawtooth', 0.03, 620); },
    ttReady() { this.tone(880, 0.07, 'triangle', 0.03, 1320); },
    ttHit() { this.noise(0.2, { f: 900, to: 180, vol: 0.18 }); this.tone(150, 0.2, 'square', 0.055, 55); this.tone(1400, 0.05, 'triangle', 0.03, 500); },
    ttGulp() { this.tone(520, 0.42, 'sawtooth', 0.05, 70); this.tone(80, 0.6, 'sine', 0.09, 38, 0.3); this.noise(0.7, { f: 2400, to: 160, vol: 0.14 }); this.tone(180, 0.12, 'square', 0.05, 90, 0.62); },
    ttBreak() { this.noise(0.3, { f: 1500, to: 260, vol: 0.12 }); for (let i = 0; i < 4; i++) this.tone(rnd(260, 520), 0.06, 'square', 0.025, 140, i * 0.045); },
    ttBarn() { this.tone(90, 0.7, 'sawtooth', 0.05, 180); this.noise(0.8, { f: 400, to: 1300, vol: 0.12 }); for (let i = 0; i < 5; i++) this.tone(rnd(200, 420), 0.05, 'square', 0.03, 130, i * 0.09); },
    ttSnap() { this.tone(1500, 0.05, 'square', 0.04, 500); this.noise(0.16, { f: 2600, to: 500, vol: 0.1 }); this.tone(240, 0.3, 'sawtooth', 0.03, 90, 0.04); },
    ttFire() { this.noise(0.9, { f: 160, to: 1900, vol: 0.17 }); this.tone(70, 0.7, 'sawtooth', 0.06, 190); },
    ttRope() { this.tone(420, 1, 'sine', 0.05, 110); this.noise(0.9, { f: 1500, to: 200, vol: 0.06 }); },
    ttStampede() { for (let i = 0; i < 22; i++) this.tone(rnd(60, 95), 0.07, 'sine', 0.05, 44, i * 0.09 + rnd(0, 0.04)); this.tone(150, 0.6, 'sawtooth', 0.03, 115, 0.2); },
    ttHum() { this.tone(120, 1.05, 'sawtooth', 0.022, 900); },
    ttBolt() { this.noise(0.12, { f: 5000, to: 1200, vol: 0.2 }); this.noise(1.1, { f: 420, to: 70, vol: 0.2, delay: 0.05 }); this.tone(60, 0.8, 'sawtooth', 0.06, 32, 0.04); },
    ttSplosh() { this.noise(0.6, { f: 1600, to: 240, vol: 0.16 }); this.tone(110, 0.4, 'sine', 0.07, 260); },
    ttTrain() { for (const d of [0, 0.5]) { this.tone(311, 0.4, 'square', 0.03, 305, d); this.tone(392, 0.4, 'square', 0.03, 385, d); this.tone(466, 0.4, 'square', 0.022, 458, d); } },
    ttDing() { this.tone(1180, 0.16, 'triangle', 0.06, 1170); this.tone(2360, 0.08, 'sine', 0.02); },
    ttFar() { this.noise(1.5, { f: 150, to: 60, vol: 0.06 }); },
    ttCluck() { for (let i = 0; i < 3; i++) this.tone(620 + i * 70, 0.05, 'square', 0.022, 900, i * 0.07); }, ttOink() { this.tone(300, 0.1, 'sawtooth', 0.035, 180); this.tone(340, 0.12, 'sawtooth', 0.035, 200, 0.12); },
    ttBaa() { for (let i = 0; i < 6; i++) this.tone(430 + (i & 1) * 40, 0.05, 'sawtooth', 0.028, 400, i * 0.05); }, ttQuack() { for (let i = 0; i < 2; i++) this.tone(420, 0.09, 'square', 0.028, 300, i * 0.11); },
    ttHorn() { this.tone(370, 0.22, 'square', 0.03); this.tone(466, 0.22, 'square', 0.03); }, ttHonk() { this.tone(110, 0.8, 'sawtooth', 0.05, 106); this.tone(165, 0.8, 'sawtooth', 0.035, 160); },
    ttOrgan() { [523, 659, 784, 1047, 784, 1175, 1047].forEach((f, i) => this.tone(f * (1 + i * 0.02), 0.13, 'square', 0.03, f * 1.03, i * 0.09)); },
  });

  /* ---------- the level ---------- */
  // Pip had time for the flying cap and a scarf; Bo was in the bath
  defineOutfit('w33twist', { pip: [['pilotcap', { col: '#8a5a32', lens: '#ffe9a0', scarf: '#f6f0dc' }], ['belt', { col: '#5b3a24' }]], bo: [['swimcap', { col: '#7fd0b4' }], ['scarf', { col: '#fff4dc' }]] });
  STORMCHASE.defs.twistertag = {
    name: 'Twister Tag', recordName: 'Twister Tag 2', drawn: true, world: 32, kind: 'versus', mode: 'twistertag', ownStep: true, outfit: 'w33twist',
    big: true, cam: { zoom: 1.05, min: 0.5, look: 50, pad: [250, 120], leash: false, y: 0.5 },
    match: { bestOf: 5, roundTime: TT.roundTime },
    act: { label: 'dash' }, tagLift: 10,
    legend: { pip: '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> spin around', bo: '<kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> spin around', pad: 'stick spins around,' },
    tip: 'You ARE a tornado! Pick things up to grow from F0 to F5. The action is a dash that throws your biggest thing. Two grades bigger? Swallow the other twister!',
    switches: {}, signs: [],
    map: [...Array(23).fill('.'.repeat(64)), '.'.repeat(14) + '1' + '.'.repeat(34) + '2' + '.'.repeat(14), ...Array(12).fill('.'.repeat(64))],
  };
})();

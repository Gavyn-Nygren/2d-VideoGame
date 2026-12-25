/* Pip & Bo - Level 36-4 Stunt Show Showdown (versus, World 36 Movie Studio): the rules and the drawing. The pictures are in
   film-art.js and film-places.js (FILM). */
'use strict';

/* ===== 36-4 Stunt Show Showdown (mode 'stuntshow', versus, best of 5, rebuilt Dec 2026) =====
   The studio's live stunt show, five acts, both performers at once in one big moving picture. Whoever has more points when
   an act is over wins the round. Every act is something else (SS.ACTS):
     1 THE BUS JUMP    motorbikes, two lanes on one track, six jumps, longer and longer. The action is the turbo (it
                       runs hot), jump at the lip of a ramp gives a little extra, ◀ ▶ turn the bike over in the air. 1, 2, 3
                       flips = 1, 3, 6 points, level on both wheels +1, a hoop +1, first over the line +2. Too short = down on
                       the buses, wheels not under you = a wipe-out and the flips are lost.
     2 THE HIGH DIVE   four dives, each from higher up. Hold the action to bend the board, let go to fly; in the air hold it to
                       tuck and turn, let go to stretch. A full turn +1, in without a splash +2 or +3, the bullseye +1, stars
                       on the way +1, flat on the belly 0.
     3 THE AIR SHOW    biplanes: the nose turns to where the stick points, the action is the turbo. Balloons +1, stars +3, cut the
                       other one's ribbon +2, through the barn +3.
     4 THE BIG BOUNCE  one enormous trampoline for both. The action as your feet touch it = higher; through the fire hoops
                       +1 +2 +3; down = a slam that flattens whoever is about to take off.
     5 THE GRAND FINALE  the bikes again, through a city of plywood that blows up right behind them.
   GOLD HELP (a round behind; off in sudden death): more forgiving landings, entries and bounces. Announced.
   st: { act, P: [a, b], t, clock, end, joy (how loud the crowd is), cam } ; everything an act needs it keeps in st.a.
   MODES.stuntshow.plan(st, id) is what the prompts and the computer read. */
(() => {
  const F = FILM, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const SS = { GY: 1900, X0: 420, cap: 45, G: 560, turn: 440, land: 40, clean: 15, V: 500, WY: 1876, CX: 2600, AX: 1800, AW: 1480, AT: 1130, BX: 2600, BY: 1866, bed: 330 };
  const rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, norm = a => ((a + 180) % 360 + 360) % 360 - 180, angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), NOIN = { left: false, right: false, up: false, down: false, act: false, jump: false };
  const FLIPS = [0, 1, 3, 6, 10, 15];
  const apex = (P, g) => P.y - (P.vy < 0 ? P.vy * P.vy / (2 * g) : 0); // (how high this jump will go: the picture makes room before it is needed)
  const live = () => isLive() && G.mode === 'play';
  // words that pop up look for a free place: not on a performer, not on another word (a new one rises faster than an old one), not
  // behind the scoreboard. Where the picture moves fast they ride along with it
  const BODY = { bike: [76, 178, 76, 10], dive: [118, 178, 118, 16], plane: [76, 142, 76, 44], bounce: [66, 178, 66, 10], wet: [58, 104, 58, 10] }; // (left, up, right, down of a performer's feet, with the button tag over the head)
  const SPOTS = [[0, 0], [0, -34], [0, -68], [1, 0], [-1, 0], [1, -36], [-1, -36], [1, 38], [-1, 38], [0, -102], [1, 76], [-1, 76], [1.6, 0], [-1.6, 0], [1.6, 44], [-1.6, 44], [0, -136], [0, -170], [0, -204], [0, 70], [0, 104], [0, -238]];
  // (with the button tag, if one is showing: it keeps its size when the picture draws back. P.tip = [when, how far from the feet, under them])
  const bodies = st => st.P.map(P => {
    const B = BODY[P.s === 'wet' ? 'wet' : st.act.key], y = P.y - (P.back && st.act.key === 'bike' ? 84 : 0), b = [P.x - B[0], y - B[1], P.x + B[2], y + B[3]], q = P.tip && Math.abs(st.clock - P.tip[0]) < 0.4 && P.tip, z = 1 / Cam.z; if (!q) return b;
    return [Math.min(b[0], P.x - 62 * z), Math.min(b[1], P.y + q[1] - 64 * z), Math.max(b[2], P.x + 62 * z), q[2] ? Math.max(b[3], P.y + q[2] + 50 * z) : Math.max(b[3], P.y + q[1] - 24 * z)];
  });
  const word = (text, x, y, col, size) => {
    const st = G.mst, V = Cam.view(), z = Cam.z, half = F.wide(text, size), top = V.y + 84 / z + size * 0.6, old = G.particles.filter(q => q.kind === 'word' && q.life > 0.1), side = half + 86, body = bodies(st);
    const free = (X, Y) => Y > top && X > V.x + half + 8 && X < V.x + V.w - half - 8 && !body.some(b => X + half > b[0] && X - half < b[2] && Y + size * 0.6 > b[1] && Y - size * 0.6 < b[3]) && !old.some(q => Math.abs(q.x - X) < (q.half || F.wide(q.str, q.size)) + half + 8 && Y - q.y > (q.size + size) * -0.6 && Y - q.y < (q.size + size) * 0.6 + 30);
    x = clamp(x, V.x + half + 10, V.x + V.w - half - 10); y = Math.max(y, top + 1); const at = SPOTS.find(([a, b]) => free(x + a * side, y + b)) || [0, 0]; FX.word(text, x + at[0] * side, y + at[1], col, size);
    const w = G.particles[G.particles.length - 1]; if (w && w.kind === 'word' && st.act.key !== 'bounce') Object.assign(w, { half, cam: [Cam.cx, Cam.cy, z] });
  };
  const gain = (st, P, n, what, x, y, big) => { if (st.end) return; P.pts += n; P.pop = 1; st.last = P.id; st.joy = Math.min(3, st.joy + 0.5 + n * 0.3); word((what ? what + ' ' : '') + '+' + n, x, y, big ? '#ffe27a' : PCOL[P.id], big ? 32 : 22); Sfx.play('shPoint', n); };

  /* ---------- 1 and 5: the bikes ---------- */
  // [run up to the lip, height of the ramp, how far it is to the landing, what stands there, height of the hoops]
  const COURSE = {
    bus: [[1050, 84, 470, 'taxi', [0.5]], [1000, 112, 640, 'bus', [0.5]], [1000, 130, 800, 'lorry', [0.32, 0.68]], [1000, 110, 700, 'limo', [0.36, 0.64]], [1050, 150, 960, 'bus', [0.3, 0.7]], [1150, 190, 1260, 'airliner', [0.24, 0.5, 0.76]]],
    city: [[1000, 100, 560, 'taxi', [0.5]], [820, 120, 700, 'limo', [0.36, 0.64]], [860, 150, 760, 'fire', [0.5]], [820, 110, 620, 'bus', [0.4]], [900, 170, 980, 'fire', [0.3, 0.7]], [820, 130, 780, 'lorry', [0.35, 0.65]], [1150, 200, 1230, 'gap', [0.2, 0.4, 0.6, 0.8]]],
  };
  const SIZE = { taxi: [124, 50], bus: [196, 78], lorry: [304, 122], limo: [272, 50], airliner: [640, 112], fire: [90, 40], gap: [0, 0] }, RUN = 300, DOWN = 270;
  function track(list) {
    let x = SS.X0; const js = [], hoops = []; list.forEach(([run, h, D, k, hs], i) => {
      const lip = x + run, h2 = h * 0.82, T = D / SS.V, vy = (h2 - h) / T + SS.G * T / 2 + 16, [w] = SIZE[k], n = w ? Math.max(1, Math.floor((D - 60) / (w + 8))) : 0, at = []; for (let q = 0; q < n; q++) at.push(lip + D / 2 + (q - (n - 1) / 2) * (w + 8)); const j = { i, a: lip - RUN, lip, h, D, b: lip + D, h2, c: lip + D + DOWN, k, at, vy, sq: at.map(() => 0) }; js.push(j);
      for (const u of hs) { const t = u * T * 1.04; hoops.push({ x: lip + u * D * 1.04, y: SS.GY - h - vy * t + SS.G * t * t / 2 - 24, got: [0, 0], j: i }); } x = j.c;
    });
    return { js, hoops, goal: x + 620 };
  }
  // the ground under x: soft = the roofs of what they jump over
  function ground(A, x) {
    const y = SS.GY; for (const j of A.js) {
      if (x < j.a || x > j.c) continue; if (x <= j.lip) { const u = (x - j.a) / RUN; return { y: y - j.h * u ** 1.6, s: -Math.atan(1.6 * j.h * u ** 0.6 / RUN) / DEG }; } if (x >= j.b) { const u = (x - j.b) / DOWN; return { y: y - j.h2 * (1 - u) ** 1.25, s: Math.atan(1.25 * j.h2 * (1 - u) ** 0.25 / DOWN) / DEG }; }
      const [w, h] = SIZE[j.k]; for (let i = 0; i < j.at.length; i++) if (Math.abs(x - j.at[i]) < w / 2) return { y: y - h * (1 - 0.45 * j.sq[i]), s: 0, soft: true, i, j }; return { y, s: 0, soft: true, i: -1, j };
    } return { y, s: 0 };
  }
  function bike(st, P, dt, on) {
    const A = st.a, p = G.players[P.id], ok = on && !st.end && !P.done, i = ok ? p.input : NOIN, O = st.P[1 - P.id]; P.pop = Math.max(0, P.pop - dt * 3); if (P.down > 0) { P.down -= dt; P.v += (90 - P.v) * dt * 2; P.x += P.v * dt; const g = ground(A, P.x); if (P.y < g.y) { P.vy += 1300 * dt; P.y = Math.min(g.y, P.y + P.vy * dt); if (P.y >= g.y && P.vy > 160) P.vy *= -0.45; } else P.y = g.y; P.rot += (P.down > 0.35 ? 620 : 0) * dt; P.whl += P.v * dt * 0.04; if (P.down <= 0) { P.rot = 0; P.v = 240; P.y = g.y; P.air = null; } return; }
    if (ok && p.pendingJump) P.hop = 0.24; P.hop = Math.max(0, P.hop - dt); P.whl += P.v * dt / 13;
    const turbo = ok && i.act && P.hot <= 0; if (P.hot > 0) { P.hot -= dt; P.heat = P.hot > 0 ? 1 : 0; if (Math.random() < dt * 20) FX.smoke(P.x - 30, P.y - 30, 1, 'rgba(60,60,70,0.7)', 10); } else P.heat = clamp(P.heat + (turbo ? 0.6 : -0.55) * dt, 0, 1); if (P.heat >= 1 && P.hot <= 0) { P.hot = 1.3; Sfx.play('shHiss'); word('Too hot!', P.x, P.y - 90, '#ffd0c0', 20); } if (turbo && !P.turbo) Sfx.play('shTurbo', P.id); P.turbo = turbo;
    if (turbo && Math.random() < dt * 50) FX.sparks(P.x - 46, P.y - 14, 1, '#ffb04a', 3.14, 0.3, 260);
    let tv = !on ? 0 : st.end && st.end.w >= 0 ? park(P, O) : P.done || st.end ? 60 : P.hot > 0 ? 310 : turbo ? 650 : 455; if (ok) tv += clamp((O.x - P.x - 160) * 0.16, 0, 70) + clamp((O.x - P.x - 900) * 0.3, 0, 200); /* (far behind: catches up, so that one picture is enough for both) */ if (!P.air) P.v += (tv - P.v) * Math.min(1, dt * (turbo ? 1.9 : tv < 100 ? 2.4 : 1.1)); else if (turbo) P.v += 40 * dt;
    const x0 = P.x; P.x += P.v * dt; if (P.done && P.x > A.goal + 590) { P.x = Math.max(x0, A.goal + 590); P.v = 0; } /* (the bales) */ for (const h of A.hoops) if (!h.got[P.id] && x0 <= h.x && P.x > h.x && Math.abs(P.y - 24 - h.y) < 62) { h.got[P.id] = 1; h.pop = 1; st.stat.hoops[P.id]++; gain(st, P, 1, '', h.x, h.y - 60); Sfx.play('shHoop'); FX.sparks(h.x, h.y, 14, '#ffc45a', 0, 0.9, 320); FX.ring(h.x, h.y, 60, '#ffe2a0', 5, 0.3); }
    if (!P.air) {
      const j = A.js.find(q => x0 <= q.lip && P.x > q.lip), g = ground(A, P.x); if (j) { let k = clamp(P.v / SS.V, 0.62, 1.3); const pop = P.hop > 0; if (k > 1) { k = 1 + (k - 1) * 0.35; P.v = SS.V * k; } P.air = { t: 0, j, spin: 0 }; P.vy = -j.vy * k * (pop ? 1.06 : 1); P.rot = ground(A, j.lip - 2).s; P.hop = 0; Sfx.play('shLaunch', j.i); if (pop) word('Pop!', P.x, P.y - 90, '#ffffff', 18); FX.dust(P.x, P.y, -1, 8, 'rgba(230,200,160,0.8)'); if (!j.lit) { j.lit = st.clock; st.joy = Math.min(3, st.joy + 0.8); Cam.punch(0.02); } }
      else if (P.hop > 0 && ok && !A.js.some(q => P.x > q.a - 60 && P.x < q.lip)) { P.hop = 0; P.air = { t: 0, spin: 0 }; P.vy = -210; Sfx.play('shHop'); } else { P.y = g.y; P.rot += norm(g.s - P.rot) * Math.min(1, dt * 14); P.vy = 0; }
    } else {
      const a = P.air, ix = (i.right ? 1 : 0) - (i.left ? 1 : 0); a.t += dt; P.vy += SS.G * dt; P.y += P.vy * dt; const to = Math.atan2(P.vy, Math.max(200, P.v)) / DEG; if (ix) P.av += (ix * SS.turn - P.av) * Math.min(1, dt * 9); else { P.av *= Math.exp(-dt * 7); P.rot += norm(to - P.rot) * Math.min(1, dt * 1.7); } P.rot += P.av * dt; a.spin += P.av * dt;
      const g = ground(A, P.x), full = Math.floor((Math.abs(a.spin) + 75) / 360); if (full > (a.said || 0)) { a.said = full; Sfx.play('shFlip', full); word(['', 'Flip!', 'Double!', 'Triple!', 'Four!', 'Five!'][Math.min(5, full)], P.x, P.y - 80, '#ffffff', 18 + full * 4); st.joy = Math.min(3, st.joy + 0.3); }
      if (P.y >= g.y && P.vy > 0 || P.y > g.y + 60) touch(st, P, g, full);
    }
    if (on && !P.done && P.x >= A.goal) { P.done = true; const first = !O.done; if (first) { gain(st, P, 2, 'First!', P.x, P.y - 110, true); A.late = 5; } FX.dust(P.x, P.y, 1, 14, 'rgba(230,200,160,0.8)'); Sfx.play('shCheer'); }
  }
  // after the finish they come to rest side by side, so that neither hides the other: whoever is in front rolls on, the other one waits
  function park(P, O) { const gap = Math.abs(P.x - O.x), ahead = P.x === O.x ? P.id > 0 : P.x > O.x; return ahead ? (gap < 330 ? 280 : 0) : gap > 350 ? clamp((gap - 330) * 1.6, 60, 455) : 0; }
  function touch(st, P, g, full) {
    const a = P.air; P.y = Math.min(P.y, g.y); P.av = 0;
    if (g.soft) { // on top of the buses
      if (g.i >= 0) g.j.sq[g.i] = Math.min(1, g.j.sq[g.i] + 0.6); P.air = { t: 0, spin: 0, j: a.j }; P.vy = -270; P.v = Math.max(330, P.v * 0.78); P.rot = norm(P.rot) * 0.4; st.stat.falls[P.id]++; Sfx.play('shCrunch'); FX.shards(P.x, P.y, 14, ['#c8a070', '#e8d0a0', '#e0523a'], 300); FX.smoke(P.x, P.y, 6, 'rgba(230,210,180,0.8)', 12); word(['Crunch!', 'Cardboard!', 'Oof!'][Math.random() * 3 | 0], P.x, P.y - 80, '#ffffff', 22); Cam.kick(0, 6); return;
    }
    const err = Math.abs(norm(P.rot - g.s)), T = a.t; P.air = null; if (!K0(P.id)) rumble(P.id, 0.2, 0.3, 90);
    if (err > SS.land * (P.gold ? 1.35 : 1) && T > 0.3) { P.down = 1.05; P.vy = -230; P.v *= 0.62; P.y -= 2; st.stat.falls[P.id]++; Sfx.play('shWipe'); FX.hit(P.x, P.y - 14, { k: 1, col: '#ffe2b0' }); FX.shards(P.x, P.y, 10, ['#d8d8e0', '#ffd447', PCOL[P.id]], 340); word(full ? 'Wipe-out!' : 'Whoops!', P.x, P.y - 90, '#ffd0c0', 28); fxShake(0.2); return; }
    P.rot = g.s; Sfx.play('shLand2', full); FX.dust(P.x - 20, P.y, -1, 9, 'rgba(230,200,160,0.85)'); Cam.kick(0, 3 + full * 2); if (T < 0.45) return; const n = FLIPS[Math.min(5, full)], wy = P.y + (P.back ? -84 : 0); st.stat.flips[P.id] += full; if (n) gain(st, P, n, ['', 'Flip!', 'Double flip!', 'Triple flip!', 'Four flips!!', 'FIVE!!!'][Math.min(5, full)], P.x, wy - 110, full > 1); if (err < SS.clean) { gain(st, P, 1, 'Level!', P.x + 30, wy - (n ? 78 : 104)); P.heat = 0; P.v += 60; }
  }
  const bikes = (list, boom) => ({
    init(st) { st.a = Object.assign(track(COURSE[list]), { boom: boom ? { x: SS.X0 - 760, v: 0, t: 0, n: 0 } : null, late: 99 }); const back = st.round % 2 ? 1 : 0; for (const P of st.P) Object.assign(P, { x: SS.X0 - (P.id === back ? 30 : 0), y: SS.GY, v: 0, vy: 0, rot: 0, av: 0, air: null, down: 0, heat: 0, hot: 0, hop: 0, whl: 0, back: P.id === back, done: false, toast: 0 }); },
    step(st, dt, on) {
      const A = st.a; for (const P of st.P) bike(st, P, dt, on); for (const j of A.js) for (let i = 0; i < j.sq.length; i++) if (j.k === 'fire') j.sq[i] = 0; for (const h of A.hoops) if (h.pop) h.pop = Math.max(0, h.pop - dt * 2.4);
      const [a, b] = st.P; if (Math.abs(a.x - b.x) > 1150) { const l = a.x < b.x ? a : b, f = a.x < b.x ? b : a; if (!l.air && l.down <= 0) l.x = f.x - 1150; }
      if (A.boom) blast(st, dt, on); if (on && !st.end) { A.late -= a.done || b.done ? dt : 0; if (a.done && b.done || A.late <= 0) finish(st); }
    },
    aim(st) { const [a, b] = st.P, e = st.end && st.end.w >= 0 && st.end.t > 0.4 && st.P[st.end.w], lo = Math.min(a.x, b.x), hi = Math.max(a.x, b.x), top = Math.min(apex(a, SS.G), apex(b, SS.G), SS.GY - 60), z = clamp(Math.min(W / (hi - lo + 760), (H - 80) / (SS.GY + 100 - top + 130)), 0.37, 0.96), vw = W / (st.cam ? st.cam.z : z); if (e) return { x: e.x + 6, y: SS.GY + (e.back ? -70 : 8) - 108, z: 0.8, k: 4 }; /* (below the card, above the judges) */ return { x: Math.min((lo + hi) / 2 + (st.a.boom ? 40 : 136) / z - 90, lo - 120 + vw / 2), low: SS.GY + 100, z }; },
  });
  // the finale: everything they have passed goes up
  function blast(st, dt, on) {
    const A = st.a, B = A.boom, lead = Math.max(st.P[0].x, st.P[1].x), last = Math.min(st.P[0].x, st.P[1].x); if (!on) return; B.t += dt; const far = last - 330 - B.x; B.v = B.t < 1 || st.end ? 0 : clamp(450 + far * 1.8, 330, 780); B.x = Math.min(A.goal - 460, Math.max(B.x + B.v * dt, lead - 1300)); B.n -= dt;
    if (B.n <= 0 && B.t > 1) { B.n = rnd(0.2, 0.42); const x = B.x + rnd(-240, 110), y = SS.GY - rnd(60, 380); FX.boom(x, y, rnd(1, 1.9)); Sfx.play('shBoom', clamp(1 - far / 900, 0.3, 1)); fxShake(0.1 + clamp(-far / 300, 0, 1) * 0.2); }
    for (const j of A.js) if (j.lit) j.at.forEach((x, i) => { j.fly = j.fly || j.at.map(() => 0); if (j.fly[i] || j.k === 'fire' || st.clock - j.lit < 0.35 + i * 0.3) return; j.fly[i] = st.clock; FX.boom(x, SS.GY - 50, 1.5); FX.shards(x, SS.GY - 60, 12, ['#ffd447', '#e0523a', '#3a2a34'], 420); Sfx.play('shBoom', 0.9); fxShake(0.2); });
    for (const P of st.P) { P.toast = Math.max(0, P.toast - dt); if (P.x < B.x + 30 && B.t > 1.5 && !P.toast && !P.done && !st.end) { P.toast = 3; P.down = 0; P.air = { t: 0, spin: 0 }; P.vy = -430; P.v = 700; P.rot = -20; P.pts = Math.max(0, P.pts - 1); st.stat.falls[P.id]++; Sfx.play('shBoom', 1.2); FX.boom(P.x - 30, P.y - 20, 1.6); word('Toasted! -1', P.x, P.y - 120, '#ffb090', 30); } }
  }

  /* ---------- 2: the dive ---------- */
  const DIVES = [460, 720, 960, 1200], LAST = DIVES.length - 1, bx = id => SS.CX + (id ? 268 : -268), tx = id => SS.CX + (id ? 118 : -118);
  function stars(st) { const A = st.a, h = DIVES[A.k], n = 2 + A.k; A.stars = []; for (const id of [0, 1]) for (let i = 0; i < n; i++) A.stars.push({ id, x: lerp(bx(id), tx(id), 0.3 + 0.6 * i / n) + (i & 1 ? 46 : -34) * (id ? -1 : 1), y: SS.WY - h + 130 + (h - 300) * (i + 0.5) / n, got: 0 }); }
  const dive = {
    init(st) { st.a = { k: 0, ph: 'up', t: 0, y: SS.WY - 200, stars: [], waves: [] }; for (const P of st.P) Object.assign(P, { x: bx(P.id), y: SS.WY - 200, vx: 0, vy: 0, rot: 0, av: 0, load: 0, s: 'board', wet: 0, spin: 0 }); stars(st); },
    step(st, dt, on) {
      const A = st.a; A.t += on ? dt : 0; for (const P of st.P) P.pop = Math.max(0, P.pop - dt * 3); for (const w of A.waves) w.t += dt; A.waves = A.waves.filter(w => w.t < 1.6);
      if (A.ph === 'up') { // (the boards go up to the next height, and the helicopter hoists both of them out of the water to the boards)
        const top = SS.WY - DIVES[A.k], u = A.k ? ease(A.t / 1.25) : 1; A.lift = u < 1 ? Math.min(1, A.t * 4) : 0; if (on) A.y += (top - A.y) * Math.min(1, dt * 3.8);
        for (const P of st.P) { P.x = A.k ? lerp(P.from[0], bx(P.id), u) : bx(P.id); P.y = A.k ? lerp(P.from[1], A.y, u) : A.y; P.rot = A.lift ? Math.sin(A.t * 7 + P.id * 2) * 9 * (1 - u) : 0; P.s = 'board'; P.load = 0; P.idle = 0; P.vy = 0; if (A.lift && Math.random() < dt * 26 * (1 - u)) FX.splash(P.x, P.y - 6, 0.12, '#dff6f6'); }
        if (on && u >= 1 && Math.abs(top - A.y) < 6) { A.y = top; A.ph = 'go'; A.t = 0; A.lift = 0; Sfx.play('shRoll'); } return;
      }
      if (A.ph === 'go') { for (const P of st.P) diver(st, P, dt, on); if (st.P.every(P => P.s === 'wet' && P.wet > 0.9)) { A.t = 0; if (A.k === LAST) { A.ph = 'done'; finish(st); } else { A.ph = 'up'; A.k++; for (const P of st.P) P.from = [P.x, P.y]; stars(st); if (A.k === LAST) HUD.say('The last one, from the very top!', 1.3); } } } else for (const P of st.P) diver(st, P, dt, on);
    },
    // both divers in the picture and below the scoreboard, however late the second one jumps; if even that is too far apart, the one nearest the water in the air
    aim(st) {
      const [a, b] = st.P, A = st.a, lo = Math.max(a.y, b.y), hi = Math.min(a.y, b.y), z = clamp(H / (A.ph === 'up' ? 700 : lo - hi + Math.abs(a.vy - b.vy) * 0.17 + 440), 0.3, 1), now = st.cam ? st.cam.z : z, h = H / now, deep = st.P.every(P => P.s === 'wet'), e = st.end && st.end.t > 0.4;
      const T = st.P.filter(P => P.s === 'air').sort((p, q) => q.y - p.y)[0] || st.P.find(P => P.s === 'board') || a, v = T.s === 'air' ? T.vy * 0.13 : 0;
      const y = deep ? SS.WY - (e ? 10 : 150) : clamp((lo + hi) / 2 + (a.vy + b.vy) * 0.09 - (A.lift ? 120 : 48 / now - 18), T.y + v + 90 - h / 2, T.y + v - 126 - 64 / now + h / 2);
      return { x: SS.CX, y: Math.min(y, SS.WY + (e ? 195 : 104) - h / 2), z, k: A.ph === 'up' ? 12 : 7 };
    },
  };
  function diver(st, P, dt, on) {
    const A = st.a, p = G.players[P.id], ok = on && !st.end, i = ok ? p.input : NOIN, d = P.id ? -1 : 1;
    if (P.s === 'board') {
      P.idle += dt; const auto = P.idle > 5; if (i.act || auto) { if (!P.load) Sfx.play('shBend'); P.load += dt / 0.8; P.x = bx(P.id); } const go = P.load > 0 && (!i.act && !auto || P.load > 1.3); P.y = A.y + 26 * ease(Math.min(1, P.load)); if (!go) return;
      const l = Math.min(1, P.load) * (P.load > 1.29 ? 0.6 : 1); P.s = 'air'; P.vy = -(150 + 230 * l); const fall = (-P.vy + Math.sqrt(P.vy * P.vy + 2 * SS.G * (SS.WY - A.y))) / SS.G; P.vx = (tx(P.id) - P.x) / fall; P.spin = 0; P.rot = 0; P.y = A.y - 2; P.load = 0; P.said = 0; Sfx.play('shBoing', l); word(l > 0.85 ? 'Boing!' : 'Hup!', P.x + d * 104, P.y - 84, '#ffffff', 24); return;
    }
    if (P.s === 'air') {
      P.vy += SS.G * dt; const ix = (i.right ? 1 : 0) - (i.left ? 1 : 0); P.vx += (ix * 150 - (ix ? P.vx * 0.6 : 0)) * dt * 2; P.x = clamp(P.x + P.vx * dt, SS.CX - 300, SS.CX + 300); P.y += P.vy * dt; P.tuck = i.act; P.av += ((i.act ? 640 : 74) - P.av) * Math.min(1, dt * (i.act ? 7 : 9)); P.rot += P.av * d * dt; P.spin += P.av * dt; const n = Math.floor((P.spin + 30) / 360); if (n > P.said) { P.said = n; Sfx.play('shFlip', n); }
      for (const s of A.stars) if (!s.got && s.id === P.id && Math.hypot(s.x - P.x, s.y - P.y + 26) < 48) { s.got = 1; gain(st, P, 1, '', s.x, s.y - 20); FX.glint(s.x, s.y, '#fff2b0', 18); }
      if (P.y < SS.WY + 6) return; const a = ((P.rot % 180) + 180) % 180, err = Math.min(a, 180 - a), g = P.gold ? 1.35 : 1, turns = Math.floor((P.spin + 40) / 360), X = P.x; P.s = 'wet'; P.wet = 0; P.vy *= 0.4; A.waves.push({ x: X, t: 0, k: err > 30 * g ? 1.8 : err > 12 * g ? 1 : 0.5 });
      if (err > 30 * g) { st.stat.falls[P.id]++; Sfx.play('shFlop'); FILM.splash(X, SS.WY, 6); word('SPLAT!', X, SS.WY - 90, '#ffd0c0', 40); fxShake(0.25); Cam.kick(0, 9); return; }
      Sfx.play('shPlunge'); FILM.splash(X, SS.WY, err < 12 * g ? 1.6 : 3); st.stat.flips[P.id] += turns; if (turns) gain(st, P, turns, turns + (turns > 1 ? ' turns' : ' turn'), X, SS.WY - 130, turns > 2); gain(st, P, err < 12 * g ? 3 : 2, err < 12 * g ? 'Like a needle!' : 'Clean!', X, SS.WY - 90, err < 12 * g); if (Math.abs(X - tx(P.id)) < 30) gain(st, P, 1, 'Bullseye!', X, SS.WY - 50); return;
    }
    P.wet += dt; P.vy *= Math.exp(-dt * 4); P.y = SS.WY + 40 * Math.exp(-P.wet * 3) + (P.wet > 0.5 ? 12 : 26); P.rot = 0;
  }

  /* ---------- 3: the aeroplanes ---------- */
  const barn = { x: SS.AX + SS.AW * 0.5, w: 128, h: 118 };
  function balloon(st, first) { const A = st.a, gold = !first && A.goldT <= 0; if (gold) A.goldT = 6.5; A.bal.push({ x: SS.AX + rnd(90, SS.AW - 90), y: first ? rnd(SS.AT + 120, SS.GY - 170) : SS.GY + 40, v: rnd(26, 50) * (gold ? 1.5 : 1), k: gold ? 4 : Math.random() * 4 | 0, w: rnd(0, 6) }); }
  const planes = {
    init(st) { st.a = { bal: [], goldT: 4, next: 0, smash: 0 }; for (let i = 0; i < 9; i++) balloon(st, true); for (const P of st.P) Object.assign(P, { x: SS.AX + (P.id ? SS.AW - 190 : 190), y: SS.GY - 330, a: P.id ? Math.PI : 0, v: 300, roll: P.id ? -1 : 1, boost: 1, dizzy: 0, rib: [], cut: 0, barnT: 0, inb: 0, prop: 0 }); },
    step(st, dt, on) {
      const A = st.a; if (on) { A.goldT -= dt; A.next -= dt; if (A.next <= 0 && A.bal.length < 11) { A.next = 0.7; balloon(st); } } for (const b of A.bal) { b.y -= b.v * dt; b.x += Math.sin(st.clock * 0.9 + b.w) * 14 * dt; if (b.y < SS.AT - 60) b.gone = 1; } A.smash = Math.max(0, A.smash - dt); A.bonk = Math.max(0, (A.bonk || 0) - dt); for (const P of st.P) pilot(st, P, dt, on); A.bal = A.bal.filter(b => !b.gone);
      const [a, b] = st.P; if (on && !st.end && Math.hypot(a.x - b.x, a.y - b.y) < 54 && a.dizzy <= 0 && b.dizzy <= 0 && !(A.bonk > 0)) { const q = Math.atan2(b.y - a.y, b.x - a.x); A.bonk = 1.6; a.dizzy = b.dizzy = 0.7; a.a = q + Math.PI; b.a = q; a.v = b.v = 330; a.kx = -Math.cos(q) * 620; a.ky = -Math.sin(q) * 620; b.kx = -a.kx; b.ky = -a.ky; Sfx.play('shClonk'); FX.hit((a.x + b.x) / 2, (a.y + b.y) / 2, { k: 1.1, col: '#ffe2b0' }); word('BONK!', (a.x + b.x) / 2, (a.y + b.y) / 2 - 60, '#ffffff', 34); fxShake(0.2); }
    },
    aim(st) { if (st.end && st.end.w >= 0 && st.end.t > 0.3) return { x: barn.x, y: SS.GY + 60 - H / 2 / (st.cam ? st.cam.z : 0.6), z: 0.6, k: 3 }; const [a, b] = st.P, top = Math.min(a.y, b.y) - 64, lo = Math.max(a.y, b.y) + 60, z = clamp(Math.min((H - 130) / (lo - top), W / (Math.abs(a.x - b.x) + 210)), 0.44, 0.655), z1 = st.cam ? st.cam.z : z, vw = Math.min(W / z1, SS.AW + 140), vh = H / z1; return { x: clamp((a.x + b.x) / 2, SS.AX + vw / 2 - 70, SS.AX + SS.AW - vw / 2 + 70), y: Math.min(clamp((a.y + b.y) / 2, SS.GY - vh / 2, SS.GY + 60 - vh / 2), top - 130 / z1 + vh / 2), z }; }, // (130: below the scoreboard, 210: room at both sides when they fly at the two ends of the show)
  };
  function pilot(st, P, dt, on) {
    const A = st.a, p = G.players[P.id], ok = on && !st.end && P.dizzy <= 0, i = ok ? p.input : NOIN, O = st.P[1 - P.id]; P.pop = Math.max(0, P.pop - dt * 3); P.dizzy = Math.max(0, P.dizzy - dt); P.barnT = Math.max(0, P.barnT - dt); P.prop += dt * (P.turbo ? 60 : 36); if (P.cut > 0 && (P.cut -= dt) <= 0) P.rib = [];
    const ix = (i.right ? 1 : 0) - (i.left ? 1 : 0), iy = (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0); let to = ix || iy ? Math.atan2(iy, ix) : null, rate = 4; P.turbo = ok && i.act && P.boost > 0; const lap = st.end && st.end.w >= 0; // (the act is over: each flies its rounds on its own side of the results)
    if (lap) { const dx = P.x - barn.x - (P.id ? 550 : -550), dy = P.y - SS.GY + 440, far = Math.hypot(dx, dy); to = Math.atan2(dy, dx) + (P.id ? -1 : 1) * (Math.PI / 2 + clamp((far - 88) / 90, -0.8, 1) * 1.5); rate = 7; P.turbo = far > 330; } if (P.turbo && !P.was) Sfx.play('shTurbo', P.id); P.was = P.turbo; P.boost = clamp(P.boost + (P.turbo ? -0.42 : 0.2) * dt, 0, 1);
    // the edge of the show turns them round, the ground lets nobody through
    const L = SS.AX + 70, R = SS.AX + SS.AW - 70; if (lap) ; else if (P.x < L && Math.cos(P.a) < 0.3 || P.x > R && Math.cos(P.a) > -0.3) { to = Math.atan2(P.y < SS.AT + 260 ? 0.5 : -0.5, P.x < L ? 1 : -1); rate = 6; } if (P.y < SS.AT + 40 && Math.sin(P.a) < 0.2) { to = Math.atan2(0.7, Math.cos(P.a) < 0 ? -1 : 1); rate = 6; }
    if (P.dizzy > 0) { P.a += dt * 13; if (P.dizzy - dt <= 0 && P.kx) P.a = Math.atan2(P.ky, P.kx); } else if (to !== null) { const d = angDiff(to, P.a); P.a += clamp(d, -rate * dt, rate * dt); } P.v += ((P.turbo ? 490 : 305) + Math.sin(P.a) * 60 - P.v) * Math.min(1, dt * 2.6); const px = P.x, f = P.dizzy > 0 ? 0.15 : 1; P.x = clamp(P.x + (Math.cos(P.a) * P.v * f + (P.kx || 0)) * dt, SS.AX - 20, SS.AX + SS.AW + 20); P.y += (Math.sin(P.a) * P.v * f + (P.ky || 0)) * dt; P.kx = (P.kx || 0) * Math.exp(-dt * 2.4); P.ky = (P.ky || 0) * Math.exp(-dt * 2.4); P.roll += ((Math.cos(P.a) >= 0 ? 1 : -1) - P.roll) * Math.min(1, dt * 7);
    if (P.y > SS.GY - 34) { P.y = SS.GY - 34; if (Math.sin(P.a) > 0) { const hard = Math.sin(P.a) > 0.5; P.a = Math.atan2(hard ? -0.55 : -0.12, Math.cos(P.a) < 0 ? -1 : 1); if (hard) { Sfx.play('shHop'); FX.dust(P.x, SS.GY, 0, 10, 'rgba(230,210,150,0.8)'); P.v *= 0.8; } } if (Math.random() < dt * 14) FX.dust(P.x, SS.GY, 0, 2, 'rgba(230,210,150,0.7)'); }
    // the barn: low through the doors is daring, anything else is a roof
    const db = P.x - barn.x, in0 = Math.abs(px - barn.x) < barn.w, in1 = Math.abs(db) < barn.w; if (in1 && P.y > SS.GY - 196 && P.dizzy <= 0) { if (P.y > SS.GY - barn.h) { if (!in0) { P.inb = Math.sign(px - barn.x); A.smash = 0.9; Sfx.play('shCrunch'); FX.shards(P.x, P.y, 16, ['#c8452c', '#f4e4c0', '#8a5a34'], 420); st.joy = Math.min(3, st.joy + 0.6); } P.y = clamp(P.y, SS.GY - barn.h + 24, SS.GY - 30); P.a = Math.cos(P.a) >= 0 ? 0 : Math.PI; } else if (!P.inb) { P.y = SS.GY - 200; P.dizzy = 0.35; P.kx = (Math.abs(db) < 24 ? Math.sign(Math.cos(P.a)) || 1 : Math.sign(db)) * 330; P.ky = -520; Sfx.play('shClonk'); word('Bonk!', P.x, P.y - 40, '#ffffff', 22); } else P.y = SS.GY - barn.h + 24; }
    if (P.inb && !in1) { if (Math.sign(db) !== P.inb) { if (P.barnT <= 0) { P.barnT = 5; gain(st, P, 3, 'Through the barn!', P.x, P.y - 80, true); st.stat.flips[P.id]++; Cam.punch(0.03); } A.smash = 0.9; FX.shards(P.x, P.y, 18, ['#c8452c', '#f4e4c0', '#8a5a34'], 460); FX.leaves(P.x, P.y, 14, ['#e8c84a', '#f4e08a']); Sfx.play('shCrunch'); } P.inb = 0; }
    // the ribbon behind it
    const tail = [P.x - Math.cos(P.a) * 74, P.y - Math.sin(P.a) * 74]; if (P.cut <= 0) { const f = P.rib[0]; if (!f || Math.hypot(f[0] - tail[0], f[1] - tail[1]) > 13) { P.rib.unshift(tail); if (P.rib.length > 15) P.rib.pop(); } }
    if (!on || st.end) return; for (const b of A.bal) if (!b.gone && Math.hypot(b.x - P.x, b.y - P.y) < 50) { b.gone = 1; const g = b.k === 4; gain(st, P, g ? 3 : 1, '', b.x, b.y - 26, g); st.stat.hoops[P.id]++; Sfx.play('shPop', g ? 1 : 0); FX.shards(b.x, b.y, g ? 20 : 9, g ? ['#ffd447', '#fff6c8'] : ['#f0563a', '#ffc53d', '#5fc06a', '#f08ab0'][b.k], 300); FX.ring(b.x, b.y, g ? 70 : 40, '#ffffff', 4, 0.25); }
    if (O.cut <= 0 && P.dizzy <= 0) for (let k = 3; k < O.rib.length; k++) if (Math.hypot(O.rib[k][0] - P.x, O.rib[k][1] - P.y) < 30) { O.cut = 5; O.loose = O.rib.slice(k).map(q => q.slice()); O.rib = O.rib.slice(0, 2); O.looseT = 1.6; gain(st, P, 2, 'Snip!', P.x, P.y - 50); st.stat.cuts[P.id]++; Sfx.play('shSnip'); break; }
  }

  /* ---------- 4: the trampoline ---------- */
  const HOOPS = [[-430, 250, 1], [-215, 330, 1], [215, 330, 1], [430, 250, 1], [0, 430, 2], [-330, 520, 2], [330, 520, 2], [-150, 660, 3], [150, 660, 3], [0, 790, 3]];
  const light = (A, not) => { const c = A.hoops.filter(h => !h.lit && h !== not && h.wait <= 0), h = c[Math.random() * c.length | 0]; if (h) { h.lit = 1; h.pop = 1; } };
  const bounce = {
    init(st) { st.a = { hoops: HOOPS.map(([x, y, n]) => ({ x: SS.BX + x, y: SS.BY - y, n, lit: 0, wait: 0, pop: 0 })), dent: [] }; for (const i of [0, 3, 4, 7]) st.a.hoops[i].lit = 1; for (const P of st.P) Object.assign(P, { x: SS.BX + (P.id ? 150 : -150), y: SS.BY, vx: 0, vy: 0, pow: 760, tap: 0, slam: false, late: 0, rot: 0, fl: 0, landT: 9 }); },
    step(st, dt, on) {
      const A = st.a; for (const h of A.hoops) { h.wait = Math.max(0, h.wait - dt); h.pop = Math.max(0, h.pop - dt * 2); } for (const d of A.dent) d.t += dt; A.dent = A.dent.filter(d => d.t < 0.5); for (const P of st.P) jumper(st, P, dt, on); const [a, b] = st.P;
      if (on && Math.abs(a.x - b.x) < 40 && Math.abs(a.y - b.y) < 46 && !(a.y > SS.BY - 8 && b.y > SS.BY - 8) && !A.bumpT) { A.bumpT = 0.5; const [u, d] = a.y < b.y ? [a, b] : [b, a], s = Math.sign(a.x - b.x) || 1; a.vx = 300 * s; b.vx = -300 * s; u.vy = -Math.max(420, Math.min(Math.abs(u.vy) * 0.7, Math.sqrt(2600 * Math.max(0, u.y - SS.BY + 865)))); u.slam = false; // (never higher than the best jump, however fast a slam came down)
      d.vy = Math.max(160, d.vy); Sfx.play('shClonk'); FX.hit((a.x + b.x) / 2, (a.y + b.y) / 2 - 20, { k: 0.8, col: '#ffe2b0' }); word('Bonk!', (a.x + b.x) / 2, u.y - 60, '#ffffff', 24); } A.bumpT = Math.max(0, (A.bumpT || 0) - dt);
    },
    aim(st) { const [a, b] = st.P, e = st.end && st.end.w >= 0 && st.end.t > 0.3 && st.P[st.end.w]; if (e) { const z = clamp((H - 280) / (SS.BY + 110 - Math.min(a.y, b.y)), 0.36, 0.84); return { x: clamp((a.x + b.x) / 2, SS.BX - 200, SS.BX + 200), low: SS.BY + 192 / z, z, k: 3 }; } const top = Math.min(apex(a, 1300), apex(b, 1300), SS.BY - 380) - 130, z = clamp(Math.min((H - 80) / (SS.GY + 80 - top), W / (Math.abs(a.x - b.x) + 320)), 0.36, 0.84), vw = W / z; return { x: clamp((a.x + b.x) / 2, SS.BX - Math.max(0, 780 - vw / 2), SS.BX + Math.max(0, 780 - vw / 2)), low: SS.GY + 78, z, k: 3, in: 1.3 }; },
  };
  function jumper(st, P, dt, on) {
    const A = st.a, p = G.players[P.id], ok = on && !st.end, i = ok ? p.input : NOIN, O = st.P[1 - P.id], g = P.gold ? 1.45 : 1; P.pop = Math.max(0, P.pop - dt * 3); P.landT += dt; if (!on) { P.y = SS.BY; P.vy = 0; return; } if (ok && (p.pendingAct || p.pendingJump)) { P.tap = 0.15 * g; if (P.late > 0 && !P.good) { P.good = true; P.pow = Math.min(1440, P.pow + 200); P.vy = Math.min(P.vy, -P.pow); boing(st, P); } } P.tap = Math.max(0, P.tap - dt); P.late = Math.max(0, P.late - dt);
    const mid = P.id ? 110 : -110, ix = st.end && st.end.w >= 0 ? clamp((SS.BX + (st.P[0].x < st.P[1].x ? mid : -mid) - P.x) / 120, -1, 1) : (i.right ? 1 : 0) - (i.left ? 1 : 0); P.vx += (ix * 360 - P.vx) * Math.min(1, dt * (ix ? 4 : 1.6)); if (i.down && P.vy > -260 && P.y < SS.BY - 60) { if (!P.slam) Sfx.play('shSlam'); P.slam = true; P.vy += 3000 * dt; } P.vy += 1300 * dt; const y0 = P.y; P.x = clamp(P.x + P.vx * dt, SS.BX - 700, SS.BX + 700); P.y += P.vy * dt; P.rot += (P.slam ? 0 : P.vx * 0.9 * (Math.abs(P.vy) > 200 ? 1 : 0.3)) * dt; if (P.slam) P.rot = 0; else if (!ix) P.rot += norm(-P.rot) * Math.min(1, dt * 3);
    for (const h of A.hoops) if (h.lit && !st.end && Math.abs(P.x - h.x) < 48 && (y0 - 24 - h.y) * (P.y - 24 - h.y) <= 0) { h.lit = 0; h.wait = 2.2; h.pop = 1; gain(st, P, h.n, '', h.x, h.y - 50, h.n > 2); st.stat.hoops[P.id]++; Sfx.play('shHoop'); FX.sparks(h.x, h.y, 16 + h.n * 6, '#ffc45a', null, 3.2, 340); FX.ring(h.x, h.y, 64, '#ffe2a0', 6, 0.3); light(A, h); }
    const bed = Math.abs(P.x - SS.BX) < SS.bed + 20, fl = bed ? SS.BY : SS.GY; if (P.y < fl || P.vy < 0) return; P.y = fl; P.landT = 0;
    if (!bed) { P.vy = -470; P.vx = Math.sign(SS.BX - P.x) * 210; P.pow = 760; P.slam = false; Sfx.play('shHop'); FX.dust(P.x, fl, 0, 6, 'rgba(160,190,240,0.6)'); return; }
    P.good = P.tap > 0 && !P.slam; P.late = P.slam ? 0 : 0.11 * g; if (P.good) P.pow = Math.min(1440, P.pow + 200); else P.pow = st.end && st.end.w >= 0 ? (st.end.w === P.id ? 330 : 230) : Math.max(700, P.pow - 130); if (O.landT > 0.03 && O.landT < 0.22 && P.good && O.y > SS.BY - 90) { P.pow = Math.min(1500, P.pow + 160); word('Double bounce!', P.x, P.y - 90, '#ffffff', 22); } A.dent.push({ x: P.x, t: 0, k: P.pow / 1000 }); P.vy = -P.pow;
    if (P.slam) { P.slam = false; P.pow = Math.max(900, P.pow * 0.85); P.vy = -P.pow; Cam.kick(0, 10); Sfx.play('shBoom', 0.5); A.dent.push({ x: P.x, t: 0.08, k: 1.6 }, { x: P.x, t: 0, k: 1.6 }); if (O.y > SS.BY - 210 && Math.abs(O.x - P.x) < 420 && !st.end) { O.pow = 700; O.vy = 260; O.flat = 0.8; st.stat.cuts[P.id]++; gain(st, P, 1, 'Flattened!', O.x, O.y - 60); } } else if (P.good) boing(st, P); else Sfx.play('shBoing', 0.2); if (P.rot) P.rot = norm(P.rot) * 0.3;
  }
  function boing(st, P) { const u = (P.pow - 700) / 800; P.good = true; P.tap = 0; Sfx.play('shBoing', 0.3 + u * 0.7); if (P.pow > 1300 && !P.sky) { P.sky = true; word('Sky high!', P.x, P.y - 90, '#ffe27a', 26); } if (P.pow < 1000) P.sky = false; }

  /* ---------- the show ---------- */
  SS.ACTS = [
    Object.assign(bikes('bus'), { key: 'bike', name: 'The Bus Jump', sub: 'Turbo, take off, flip, land level', look: 'day' }),
    Object.assign(dive, { key: 'dive', name: 'The High Dive', sub: 'Turn as often as you dare, then stretch', look: 'bay' }),
    Object.assign(planes, { key: 'plane', name: 'The Air Show', sub: 'Balloons, ribbons, and one small barn', look: 'air', secs: 34 }),
    Object.assign(bounce, { key: 'bounce', name: 'The Big Bounce', sub: 'Press as your feet touch it to go higher', look: 'night', secs: 34 }),
    Object.assign(bikes('city', true), { key: 'bike', name: 'The Grand Finale', sub: 'Do not look back', look: 'blaze' }),
  ];
  const K0 = id => STUDIO.quiet(id);
  function newRound(st, n, info) {
    const w = info.wins || [0, 0], act = SS.ACTS[(n - 1) % 5]; Object.assign(st, { round: n, act, t: 0, end: null, joy: 0.4, a: {}, cam: null, jets: [] }); st.P = [0, 1].map(id => ({ id, pts: 0, pop: 0, gold: !(info.suddenDeath || st.noHelp) && w[1 - id] - w[id] >= 1 }));
    F.scenes(); Lumen.look(F.LIGHT[act.look]); act.init(st); camera(st, 0, true); Cam.reset();
  }
  function finish(st) {
    if (st.end) return; const [a, b] = st.P; if (a.pts === b.pts && st.last >= 0) { const P = st.P[st.last]; P.pts++; P.pop = 1; HUD.say('Level! The judges give ' + NAMES[P.id] + ' a point for the last trick', 3); } // (nobody rides a whole act again because of a tie)
    const w = a.pts === b.pts ? -1 : a.pts > b.pts ? 0 : 1; st.end = { w, t: 0, cards: w < 0 ? null : [clamp(Math.round(6 + st.P[w].pts / 9), 6, 9), clamp(Math.round(7 + st.P[w].pts / 9), 7, 10), 10] }; st.joy = 3; if (w >= 0) { st.stat.wins[w]++; Sfx.play('shCheer'); Sfx.play('shWin'); } else Sfx.play('shDrum'); }
  function camera(st, dt, now) {
    const q = st.act.aim(st), y = z => (q.low ? q.low - H / z / 2 : q.y); if (!st.cam || now) st.cam = { x: q.x, y: y(q.z), z: q.z }; const c = st.cam, k = q.k || 5, f = Cam.cfg; // (low: the lower edge of the picture stands there)
    c.z += (q.z - c.z) * Math.min(1, dt * (q.z < c.z ? 6 : q.in || 2.4)); c.x += (q.x - c.x) * Math.min(1, dt * k * 1.3); c.y += (y(c.z) - c.y) * Math.min(1, dt * (q.low ? 14 : k));
    f.leash = false; f.look = 0; f.y = 0.5; f.zoom = f.min = c.z; Cam.cx = c.x; Cam.cy = c.y; Cam._z = c.z; Cam.lx = 0; Cam.place(); F.ride(bodies(st)); // (the game's own camera would only lag behind this one)
    for (const p of G.players) Object.assign(p, { x: c.x - PW / 2, y: c.y - PH, vx: 0, vy: 0, grounded: true, alive: true, hide: true, stun: 0, jumping: false }); st.hideMarks = true;
  }
  function tick(st, dt, on) {
    if (!st.P) return; st.clock += dt; if (on) st.t += dt; st.joy = Math.max(0.3, st.joy - dt * 0.7); st.act.step(st, dt, on); for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; } camera(st, dt); for (const P of st.P) { if (P.looseT > 0) P.looseT -= dt; if (P.flat > 0) P.flat -= dt; }
    if (on && !st.end && G.match.timeLeft < 0.05) finish(st);
    if (st.end) { const e = st.end; e.t += dt; if (e.w >= 0 && Math.random() < dt * 6) confetti(st.cam.x + rnd(-400, 400), st.cam.y - 260, 6); if (on) { G.match.timeLeft = Math.max(G.match.timeLeft + dt, 0.06); if (e.t > (e.w < 0 ? 1 : 2.7)) { const [a, b] = st.P; matchRoundEnd(e.w, e.w < 0 ? `A tie, ${a.pts} all! Once more!` : `${st.act.name}: ${Math.max(a.pts, b.pts)} to ${Math.min(a.pts, b.pts)}`); } } }
  }
  MODES.stuntshow = {
    SS, ground,
    plan(st, id) { return { st, P: st.P[id], O: st.P[1 - id], act: st.act, A: st.a, SS, ground: x => ground(st.a, x), barn, bx, tx }; },
    setup(st, L) { for (const r of L.grid) r.fill('.'); Object.assign(st, { clock: 0, noHelp: !!this.testNoHelp, stats: { helps: 0 }, stat: { wins: [0, 0], flips: [0, 0], hoops: [0, 0], falls: [0, 0], cuts: [0, 0], top: [0, 0] }, hideMarks: true }); },
    resetRound(n, info) { newRound(G.mst, n, info); G.particles.length = 0; G.slow = 1; },
    go() { const st = G.mst, g = st.P.find(P => P.gold); G.match.timeLeft = st.act.secs || SS.cap; Sfx.play('shGo'); st.joy = 2; if (g) { st.stats.helps++; HUD.say(NAMES[g.id] + ' is a round behind: softer landings', 3); } if (st.act.key === 'bike') for (const P of st.P) P.v = 200; },
    step(dt) { tick(G.mst, dt, true); }, idle(dt) { tick(G.mst, dt, false); },
    timeUp() { const [a, b] = G.mst.P; return a.pts === b.pts ? -1 : a.pts > b.pts ? 0 : 1; },
    tiebreak() { const s = G.mst.stat; return s.flips[0] !== s.flips[1] ? { winner: s.flips[0] > s.flips[1] ? 0 : 1, reason: 'More flips and turns wins the tiebreak!' } : -1; },
    stats() { const s = G.mst.stat; return s ? [{ label: 'Flips and turns', values: s.flips }, { label: 'Hoops and balloons', values: s.hoops }, { label: 'Snips and slams', values: s.cuts }, { label: 'Wipe-outs', values: s.falls }] : []; },
  };

  /* ---------- drawing: the bikes ---------- */
  const lane = P => (P.back ? [-70, 1.1] : [8, 1.28]);
  function rider(st, P) {
    const c = ctx, [dy, s] = lane(P), won = st.end && st.end.w === P.id, g = ground(st.a, P.x), h = g.y - P.y; c.fillStyle = `rgba(30,14,30,${0.34 / (1 + h / 160)})`; c.beginPath(); c.ellipse(P.x, g.y + dy - 1, 56 * s / (1 + h / 500), 9, g.s * DEG, 0, TAU); c.fill();
    const G1 = G.players[P.id], down = P.down > 0, k = down ? 1 - P.down / 1.05 : 0; G1.hide = false; c.save(); c.translate(P.x, P.y + dy); if (down) c.translate(20, -26 - Math.sin(Math.min(1, k * 1.4) * Math.PI) * 50); else c.translate(0, -24 * s); c.rotate(P.rot * DEG); c.scale(s, s); c.translate(0, 24);
    const hero = () => Lens.hero(P.id, -13, -33, { s: 1.75, face: 1, air: !!P.air, vx: P.air ? 0 : 1, vy: P.vy, hands: won && !P.air ? [[-15, -30], [15, -32]] : [[12, -13], [15, -11]], mood: won ? 'joy' : P.air ? P.air.said ? 'joy' : 'wow' : P.turbo ? 'fierce' : 'happy', gaze: [1, 0] });
    if (!down) hero(); for (const x of [-27, 28]) F.put('wheel', x, -13, { rot: P.whl % TAU, s: 1.04 }); F.put('bike' + P.id, 0, 0); if (P.turbo && !down) { const f = 0.8 + 0.3 * Math.sin(st.clock * 50); for (const [w, l, q] of [[8, 46, 'rgba(255,110,40,0.85)'], [4.6, 30, '#fff0b0']]) { c.fillStyle = q; c.beginPath(); c.moveTo(-48, -12 - w); c.quadraticCurveTo(-60, -12 - w, -48 - l * f, -12); c.quadraticCurveTo(-60, -12 + w, -48, -12 + w); c.fill(); } Lumen.lamp(P.x - 50, P.y + dy - 14, 90, '#ffa04a', 0.8); } c.restore();
    if (down) { const u = Math.min(1, k * 1.5); Lens.hero(P.id, P.x + 60 + u * 60, P.y + dy - 4 - Math.sin(u * Math.PI) * 90, { s: 1.75 * s, rot: u < 1 ? u * 12.5 : 0, air: u < 1, stun: true, mood: 'scared' }); } G1.hide = true;
    // how hot the engine is
    if (!st.end && !down && (P.heat > 0.05 || P.hot > 0)) { const x = P.x - 34, y = P.y + dy - 104 * s; c.fillStyle = 'rgba(24,16,28,0.6)'; rr(x - 2, y - 2, 72, 9, 4); c.fill(); c.fillStyle = P.hot > 0 ? (st.clock * 8 & 1 ? '#ff5a4a' : '#ffb0a0') : P.heat > 0.72 ? '#ff7a4a' : '#ffd447'; rr(x, y, 68 * Math.max(0.04, P.heat), 5, 2.5); c.fill(); }
  }
  // (in the pool they stand on rafts)
  function raft(st, q, x, k, h) { const t = st.clock, y = SS.WY + 104 + Math.sin(t * 1.7 + k * 2) * 5, r = Math.sin(t * 1.3 + k) * 0.03, V = Cam.view(); if (y - 160 > V.y + V.h) return; F.put('wring', x, y + 26, { s: 1.7 }); F.put('sboard', x, y + 4, { rot: r }); F.put(q, x + (q === 'boss' ? -16 : 0), y - 5, { s: 0.94, rot: r, flip: q === 'op' || q === 'camera' ? h & 1 : false }); if (q === 'boss' && Math.sin(t * 1.3 + k) > 0.6) for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + 70, y - 59, 14 + i * 11, -0.5, 0.5); ctx.stroke(); } }
  // the people who make the film, close to the lens
  function crew(st, every, o = {}) { const V = Cam.view(), t = st.clock, K1 = ['op', 'boom', 'slate', 'lamp', 'boss', 'sparky', 'camera']; for (let k = Math.floor((V.x - 200) / every); k * every < V.x + V.w + 200; k++) { const h = hash(k, 21), x = k * every + h % 120, q = K1[((k % 7) + 7) % 7]; if (x < (o.x0 || -1e9) || x > (o.x1 || 1e9)) continue; if (o.raft) { raft(st, q === 'lamp' ? 'sparky' : q, x, k, h); continue; } const y = SS.GY + 96, bob = q === 'boss' || q === 'slate' || q === 'sparky' ? Math.abs(Math.sin(t * 6 + k)) * 6 * Math.min(1, st.joy) : 0; F.put(q, x, y - bob, { s: 0.94, flip: q === 'op' || q === 'camera' ? h & 1 : false }); if (q === 'lamp') Lumen.lamp(x - 10, y - 142, 120, '#ffe8b0', 0.7); if (q === 'boss' && Math.sin(t * 1.3 + k) > 0.6) for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + 86, y - 54, 14 + i * 11, -0.5, 0.5); ctx.stroke(); } } }
  const T0 = F.show;
  function drawBikes(st) {
    const A = st.a, c = ctx, t = st.clock, V = Cam.view(), y = SS.GY, city = !!A.boom, seen = (x, m = 340) => x > V.x - m && x < V.x + V.w + m;
    if (!city) { F.stand(SS.X0 - 900, A.goal + 1600, y - 114, t, { rows: 4, joy: st.joy > 1 }); T0.ground('lot', y - 98); for (let k = Math.floor(V.x / 900); k * 900 < V.x + V.w + 100; k++) { F.put('mast', k * 900 + 200, y - 90, { s: 0.9 }); Lumen.lamp(k * 900 + 200, y - 450, 90, '#fff2c8', 0.4); } } else {
      // the street of plywood. Whatever the fire has reached turns black, leans, burns and falls
      T0.ground('street', y - 156); for (let k = Math.floor((V.x - 200) / 236); k * 236 < V.x + V.w + 200; k++) { const h = hash(k, 3), x = k * 236 + h % 24, d = A.boom.x - x, fall = clamp((d + 60) / 420, 0, 1), q = ((k % 6) + 6) % 6; c.save(); c.translate(x, y - 106); if (fall > 0) c.transform(1, 0, fall * 0.5 * (h & 1 ? 1 : -1), 1 - ease(fall) * 0.72, 0, 0); if (fall < 0.3) F.put('front' + q, 0, 0, { s: 1.02 }); if (fall > 0) F.put('char' + q, 0, 0, { s: 1.02, a: Math.min(1, fall * 4) }); c.restore(); if (fall > 0) for (let i = 0; i < 3; i++) F.fire(x - 80 + i * 78, y - 102 - (i === 1 ? 60 * (1 - fall) : 0), 1.6 + Math.sin(k + i) * 0.4, t + i, 0.5); else if (h % 3 === 0) Lumen.lamp(x, y - 144, 90, '#ffc878', 0.5); }
    }
    // the start and the finish, and what stands behind the track: the poles that carry the hoops
    for (const [x, w] of [[SS.X0 - 150, 'START'], [A.goal, 'FINISH']]) if (seen(x, 400)) { F.put('checks', x, y - 86); F.put('gate' + w, x, y - 88); }
    Lumen.mark(); for (const h of A.hoops) if (seen(h.x, 120)) T0.post(h.x - 38, h.y - 26, y - 88);
    for (const j of A.js) {
      if (j.c < V.x - 200 || j.a > V.x + V.w + 200) continue;
      if (j.k === 'gap') { T0.pit(j.lip + 4, j.D - 8); for (let x = j.lip + 50; x < j.b - 30; x += 78) if (seen(x)) F.jet(x, y + 30, 70 + 44 * Math.sin(t * 5 + x), t + x, '#ff6a2a'); }
      j.at.forEach((x, i) => { if (!seen(x)) return; const q = j.sq[i], up = j.fly && j.fly[i] ? t - j.fly[i] : 0; if (j.k === 'fire') { F.put('burner', x, y - 4); F.jet(x, y - 18, 60 + 38 * Math.sin(t * 4.4 + i * 1.3), t + i, '#ff7a2a'); return; } if (up) { const h = Math.max(0, 430 * up - 330 * up * up), on = h > 0; c.save(); c.translate(x + Math.min(up, 1.3) * 40 * (i & 1 ? 1 : -1), y - 20 - h); F.put(j.k, 0, on ? 30 : 0, { rot: on ? up * 2.6 * (i & 1 ? 1 : -1) : 0.1 * (i & 1 ? 1 : -1) }); c.restore(); if (up > 0.1) for (let n = 0; n < 2; n++) F.fire(x - 30 + n * 56, y - 20 - h - 14, 1.5, t + n * 2 + i, 0.5); return; } c.save(); c.translate(x, y - 20); c.scale(1 + q * 0.06, 1 - q * 0.45); F.put(j.k, 0, 0, { rot: q ? Math.sin(i * 7) * 0.04 * q : 0 }); c.restore(); });
      for (const [x, h, up] of [[j.a, j.h, true], [j.b, j.h2, false]]) if (x < V.x + V.w + 30 && x + 330 > V.x) { T0.deck(x, h, up); T0.lamps(x, h, up, t); } if (j.lit && st.clock - j.lit < 1.5) { const u = st.clock - j.lit, k = Math.sin(Math.min(1, u / 1.5) * Math.PI); for (const [x, y0] of [[j.lip + 16, y - 82], [j.lip + 16, y + 28], [j.b - 16, y - 82]]) F.jet(x, y0, 210 * k, t + x, city ? '#ff6a2a' : '#ffa03a'); }
    }
    const [a, b] = st.P[0].back ? st.P : [st.P[1], st.P[0]], rings = f => { for (const h of A.hoops) if (seen(h.x, 80)) F.ring(h.x, h.y - 26, 1.34 + h.pop * 0.14, t, f); }; rings(0); rider(st, a); rider(st, b); rings(1); for (const x of [SS.X0 - 150, A.goal]) if (seen(x, 200)) F.put('gatepost', x + 62, y + 34); if (A.goal < V.x + V.w + 300) F.put('bales', A.goal + 760, y + 30);
    crew(st, 520, { x0: SS.X0 - 700, x1: A.goal + 900 });
    if (city) { const x = A.boom.x; if (A.boom.t > 1 && x > V.x - 500) T0.blaze(x, y, t, V); for (let i = 0; i < 30; i++) { const u = (t * 0.4 + i * 0.37) % 1; c.fillStyle = `rgba(250,${150 + i * 3},80,${1 - u})`; circle(V.x + (i * 137 + t * 90 * (i % 3 + 1)) % V.w, V.y + V.h * (1 - u), 1.6 + i % 3); c.fill(); } }
  }

  /* ---------- drawing: the dive ---------- */
  function drawDive(st) {
    const A = st.a, c = ctx, t = st.clock, V = Cam.view(), wy = SS.WY, wave = k => x => wy + k + Math.sin(x / 60 + t * 1.8 + k) * 4 + Math.sin(x / 27 - t * 1.2) * 2;
    F.stand(SS.CX - 1300, SS.CX + 1300, wy - 44, t, { rows: 4, joy: st.joy > 1 }); for (let k = Math.floor(V.x / 960); k * 960 < V.x + V.w; k++) F.put('quay', k * 960, wy - 18);
    for (const s of [-1, 1]) F.put('potpalm', SS.CX + s * 545, wy - 6, { flip: s > 0 }); T0.water(wy + 6, ['#8cc8bc', '#4a9ca6', '#2c6f82'], 1, t, wave(6), true);
    for (const s of [-1, 1]) { const X = SS.CX + s * 400, top = A.y, P = st.P[s < 0 ? 0 : 1], on = P.s === 'board'; T0.tower(X, wy, top + 4, t, s); T0.board(X - s * 40, SS.CX + s * 236, top, on ? 26 * ease(Math.min(1, P.load)) : Math.sin(Math.min(9, A.t * 30)) * 6 * Math.exp(-A.t * 3), s < 0 ? '#d2572f' : '#3f77b8'); F.put('sparky', X + s * 30, top - 2, { flip: s > 0, s: 1.1 }); }
    // where to come down
    for (const id of [0, 1]) { const x = tx(id), y = wave(20)(x); F.put('target' + id, x, y, { rot: Math.sin(t * 1.6 + id) * 0.02 }); if (A.k === LAST && A.ph !== 'up') for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; F.fire(x + Math.cos(a) * 98, y + Math.sin(a) * 17, 0.95, t + i, i % 3 ? 0 : 0.5); } }
    Lumen.mark(); for (const s of A.stars) if (!s.got) { F.put('star', s.x, s.y + Math.sin(t * 3 + s.y) * 4, { rot: Math.sin(t * 2 + s.x) * 0.2, s: 0.9 }); if (Math.sin(t * 3 + s.y) > 0.98) FX.glint(s.x + 8, s.y - 8, '#fffbe0', 12); }
    for (const P of st.P) { const G1 = G.players[P.id], d = P.id ? -1 : 1, air = P.s === 'air', won = st.end && st.end.w === P.id; if (air && P.av > 200) for (let i = 1; i < 5; i++) { c.strokeStyle = rgbaOf(hexOf(PCOL[P.id]), 0.3 - i * 0.05); c.lineWidth = 9 - i; c.beginPath(); c.arc(P.x, P.y - 26 - P.vy * 0.012 * i, 42, P.rot * DEG + i, P.rot * DEG + i + 0.9); c.stroke(); } G1.hide = false; const tk = air && P.tuck, wet = P.s === 'wet'; Lens.hero(P.id, P.x, P.y, { s: 2.3, face: d, air: !wet, vy: P.vy, rot: P.rot * DEG, sy: tk ? 0.8 : air ? 1.08 : 1, sx: tk ? 1.08 : 1, hands: wet ? (won || P.wet < 1.4 ? [[-15, -30], [15, -30]] : null) : A.lift ? [[-5, -41], [5, -41]] : tk ? [[-8, -5], [8, -5]] : air ? [[-9, -36], [9, -36]] : P.load ? [[-14, -12], [14, -12]] : [[-15, -20], [15, -20]], mood: wet || A.lift ? 'joy' : air ? (P.y > wy - 330 ? 'scared' : 'fierce') : P.load ? 'fierce' : A.k === LAST ? 'scared' : 'happy', gaze: [0, 1] }); G1.hide = true; if (air) { const n = Math.floor((P.spin + 30) / 360); if (n) { const k = Math.max(1, 0.76 / Cam.z), X = P.x - d * (44 + 16 * k); c.font = `700 ${Math.round(30 * k)}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.lineWidth = 6 * k; c.strokeStyle = '#2c1c1a'; c.strokeText('x' + n, X, P.y - 40); c.fillStyle = '#f6d98e'; c.fillText('x' + n, X, P.y - 40); } } }
    for (const w of A.waves) for (let i = 0; i < 3; i++) { const u = w.t - i * 0.16; if (u < 0) continue; c.strokeStyle = `rgba(250,250,236,${Math.max(0, 0.9 - u)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(w.x, wy + 30, 30 + u * 170 * w.k, (30 + u * 170 * w.k) * 0.17, 0, 0, TAU); c.stroke(); } T0.water(wy + 34, ['rgba(110,190,184,0.74)', 'rgba(58,136,150,0.9)', '#28637a'], 0.88, t, wave(34), false);
    // the camera in the helicopter
    { const x = SS.CX + Math.sin(t * 0.5) * 130, y = Math.min(st.P[0].y, st.P[1].y, A.y + 200) - 116 - (A.lift || 0) * 84 + Math.sin(t * 1.7) * 8; if (A.lift) for (const P of st.P) { const q = [x + (P.id ? 26 : -26), y - 6, P.x, P.y - 97]; for (const [w, col] of [[5, '#2c1c1a'], [2.4, '#c9a06a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); } } rotor(x, y, t, 0.8); F.put('copter', x, y, { s: 0.8, rot: Math.cos(t * 0.5) * 0.08 }); } crew(st, 560, { raft: true });
  }
  // two blades that blur into a disc
  function rotor(x, y, t, s) { const c = ctx, r = 100 * s; c.fillStyle = 'rgba(60,52,60,0.16)'; c.beginPath(); c.ellipse(x + 8 * s, y - 56 * s, r, 7 * s, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(48,40,48,0.8)'; c.lineWidth = 4 * s; c.lineCap = 'round'; const q = r * Math.cos(t * 40); c.beginPath(); c.moveTo(x + 8 * s - q, y - 56 * s - Math.sin(t * 40) * 4 * s); c.lineTo(x + 8 * s + q, y - 56 * s + Math.sin(t * 40) * 4 * s); c.stroke(); }

  /* ---------- drawing: the air show ---------- */
  const smoothLine = q => { const p = []; for (const [x, y] of q) p.push(x, y); return p.length < 8 ? p : Quill.curve(p); };
  function drawPlanes(st) {
    const A = st.a, c = ctx, t = st.clock, y = SS.GY; F.stand(SS.AX + 40, SS.AX + SS.AW * 0.36, y - 26, t, { rows: 2, joy: st.joy > 1 }); T0.ground('meadow', y - 26);
    F.put('sock' + (Math.floor(t * 7) & 3), SS.AX + SS.AW * 0.8, y - 6); F.put('lorry', SS.AX + SS.AW * 0.92, y - 4, { s: 0.8 }); for (const u of [0.36, 0.64, 0.675]) F.put('hay', SS.AX + SS.AW * u, y + 2);
    for (const b of A.bal) F.put('balloon' + b.k, b.x, b.y, { s: 1.55, rot: Math.sin(t * 1.4 + b.w) * 0.12 }); const rib = (q, col) => { if (q.length < 2) return; const L = smoothLine(q.map(([x, yy], i) => [x, yy + Math.sin(t * 13 - i * 0.9) * Math.min(1, i / 5) * 7])); for (const [w, k] of [[16.5, '#2c1c1a'], [12.5, col], [3.4, '#efe3c8']]) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < L.length; i += 2) c.lineTo(L[i], L[i + 1]); c.stroke(); } };
    Lumen.mark(); for (const P of st.P) { rib(P.cut > 0 ? P.rib : P.rib.slice(), PCOL[P.id]); if (P.looseT > 0 && P.loose) { c.save(); c.globalAlpha = P.looseT / 1.6; c.translate(0, (1.6 - P.looseT) ** 2 * 60); rib(P.loose, PCOL[P.id]); c.restore(); } }
    for (const P of st.P) { const G1 = G.players[P.id], s = 1.24, r = Math.max(0.25, Math.abs(P.roll)) * (P.roll < 0 ? -1 : 1), won = st.end && st.end.w === P.id; if (P.turbo && Math.random() < 0.6) FX.smoke(P.x - Math.cos(P.a) * 90, P.y - Math.sin(P.a) * 90, 1, rgbaOf(hexOf(PCOL[P.id]), 0.7), 12); G1.hide = false; c.save(); c.translate(P.x, P.y); c.rotate(P.a); c.scale(s, s * r); Lens.hero(P.id, -13, -2, { s: 1.62, face: 1, air: true, hands: won ? [[-15, -32], [15, -32]] : [[9, -12], [13, -12]], mood: P.dizzy > 0 ? 'scared' : P.turbo ? 'joy' : won ? 'joy' : 'happy', stun: P.dizzy > 0, gaze: [1, 0] }); F.put('plane' + P.id, 0, 0); const q = Math.sin(P.prop); c.fillStyle = 'rgba(244,236,214,0.34)'; c.beginPath(); c.ellipse(64, 0, 5, 34, 0, 0, TAU); c.fill(); c.lineCap = 'round'; for (const [w, k] of [[6.6, '#2c1c1a'], [4.2, '#a8763f']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(64, -32 * q); c.lineTo(64, 32 * q); c.stroke(); } c.restore(); G1.hide = true; if (!st.end && P.boost < 0.98) { c.fillStyle = 'rgba(30,20,22,0.6)'; rr(P.x - 32, P.y + 62, 64, 8, 4); c.fill(); c.fillStyle = P.boost < 0.2 ? '#e0603a' : '#e0b34c'; rr(P.x - 30, P.y + 64, 60 * P.boost, 4, 2); c.fill(); } }
    { const sh = A.smash > 0 ? Math.sin(t * 60) * 5 * A.smash : 0; [0, 1].forEach(i => F.put('roofer' + i + (Math.sin(t * (st.joy > 1 ? 9 : 4) + i * 2) > 0 ? 'a' : 'b'), barn.x - 46 + i * 62, y - barn.h - 74 - Math.abs(Math.sin(t * 5 + i)) * 3 * st.joy)); F.put('barnpic', barn.x + sh, y); Lumen.lamp(barn.x - 98, y - 70, 60, '#ffd98a', 0.4); Lumen.lamp(barn.x + 98, y - 70, 60, '#ffd98a', 0.4); } crew(st, 640, {});
  }

  /* ---------- drawing: the trampoline ---------- */
  function drawBounce(st) {
    const A = st.a, c = ctx, t = st.clock, y = SS.GY, top = y - 60 - 4 * 30 - 34; for (let i = 0; i < 5; i++) { const x = SS.BX - 720 + i * 360, a = Math.sin(t * 0.7 + i * 1.9) * 0.5; F.beam(x, top - 36, -1.57 + a, 1100, ['#fff2c8', '#ffe0b0', '#e6f0e6', '#ffe8c0', '#e8f0d8'][i], 0.1, 0.16); }
    F.stand(SS.BX - 1500, SS.BX + 1500, y - 60, t, { rows: 4, joy: st.joy > 1, dark: true }); for (let i = 0; i < 5; i++) { const x = SS.BX - 720 + i * 360; F.put('search', x, top + 6, { rot: Math.sin(t * 0.7 + i * 1.9) * 0.4 }); Lumen.lamp(x, top - 38, 70, '#fff0c0', 0.7); } T0.ground('fair', y - 42);
    T0.gantry(SS.BX, 600, y - 34, SS.BY - 960, A.hoops); for (const P of st.P) { c.fillStyle = 'rgba(255,240,200,0.14)'; c.beginPath(); c.ellipse(P.x, y - 6, 130, 26, 0, 0, TAU); c.fill(); }
    for (const s of [-1, 1]) F.put('mat', SS.BX + s * 560, y);
    const halo = f => { for (const h of A.hoops) { if (!h.lit && h.pop <= 0 && f) continue; F.halo(h.x, h.y, 1 + h.pop * 0.16, t, f, { lit: h.lit }); if (!f && h.lit && h.n > 1) for (let i = 0; i < h.n; i++) F.put('star', h.x + (i - (h.n - 1) / 2) * 26, h.y - 46, { s: 0.42 }); if (!f && !h.lit) F.halo(h.x, h.y, 1, t, 1, {}); } }; halo(0);
    F.put('tramp', SS.BX, SS.BY + 4, { s: 1.84 }); for (const d of A.dent) { const u = d.t / 0.5, k = Math.exp(-u * 3) * Math.cos(u * 14) * d.k; c.fillStyle = `rgba(16,14,30,${0.5 * (1 - u)})`; c.beginPath(); c.ellipse(d.x, SS.BY + 6 + k * 5, 70, 12, 0, 0, TAU); c.fill(); c.strokeStyle = `rgba(246,236,208,${0.7 * (1 - u)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(d.x, SS.BY + 4, 60 + u * 190, 9 + u * 20, 0, 0, TAU); c.stroke(); }
    // a follow spot for each of them, from the bridge of lamps
    for (const P of st.P) { const x = SS.BX + (P.id ? 250 : -250), y0 = SS.BY - 920, dx = P.x - x, dy = P.y - 50 - y0; F.beam(x, y0, Math.atan2(dy, dx), Math.hypot(dx, dy) + 70, P.id ? '#d6ecff' : '#ffe9c4', 0.1, 0.3); Lumen.lamp(P.x, P.y - 48, 150, '#fff2d6', 1); }
    Lumen.mark(); for (const P of [...st.P].sort((a, b) => b.y - a.y)) { const G1 = G.players[P.id], won = st.end && st.end.w === P.id, fl = P.flat > 0 && P.y > SS.BY - 60, up = P.vy < -100, h = SS.BY - P.y; if (up && P.pow > 1000) for (let i = 1; i < 4; i++) { c.fillStyle = rgbaOf(hexOf(PCOL[P.id]), 0.24 - i * 0.06); circle(P.x - P.vx * 0.02 * i, P.y - 26 - P.vy * 0.022 * i, 22 - i * 4); c.fill(); } c.fillStyle = `rgba(12,10,24,${0.4 / (1 + h / 200)})`; c.beginPath(); c.ellipse(P.x, SS.BY + 6, 30 + h * 0.02, 5, 0, 0, TAU); c.fill(); G1.hide = false; Lens.hero(P.id, P.x, P.y, { s: 2.5, face: P.vx < -20 ? -1 : 1, air: true, vy: P.vy, rot: P.rot * DEG, sy: fl ? 0.42 : P.landT < 0.09 ? 0.72 : P.slam ? 0.9 : up ? 1.08 : 1, sx: fl ? 1.4 : P.landT < 0.09 ? 1.16 : 1, hands: P.slam ? [[-8, -4], [8, -4]] : won ? [[-15, -32], [15, -32]] : up ? [[-10, -35], [10, -35]] : [[-17, -22], [17, -22]], mood: fl ? 'sad' : P.slam ? 'fierce' : up ? 'joy' : 'happy' }); G1.hide = true; if (P.slam) FX.trail({ x: P.x - 8, y: P.y - 40, w: 16, h: 20, id: P.id }, 'rgba(255,240,200,0.6)'); }
    halo(1); crew(st, 620, {});
  }

  Object.assign(MODES.stuntshow, {
    softOf(q, u) { F.puffOf(q, u); },
    pictures() { F.scenes(); F.puffs(); const hs = []; for (const k in COURSE) for (const [, h] of COURSE[k]) hs.push([h, true], [h * 0.82, false]); T0.pictures(hs, COURSE.city.filter(q => q[3] === 'gap').map(q => q[2] - 8)); for (const k of G.level.def.scenes) Backdrop.get(k); },
    opening(st) { if (st.act) camera(st, 0, true); },
    backdrop() { const st = G.mst; if (st.act) Backdrop.draw('w36' + st.act.look); return true; },
    draw() { const st = G.mst; if (!st.P) return; ({ bike: drawBikes, dive: drawDive, plane: drawPlanes, bounce: drawBounce })[st.act.key](st); },
    // where the name tags go: over the riders, pilots and jumpers, not where the camera looks
    tagSpot(id) { const st = G.mst, P = st.P && st.P[id]; if (!P || !st.act) return {}; const [dx, up] = { bike: [10, 118], dive: [0, 108], plane: [0, 84], bounce: [0, 116] }[st.act.key] || [0, 100]; return { x: P.x + dx - PW / 2, y: P.y - up }; },
    drawTop() {
      const st = G.mst; if (!st.P) return; const t = st.clock, V = Cam.view(); if (st.act.look === 'blaze' || st.joy > 1.2 || st.end) for (let i = 0; i < 26; i++) { const x = V.x + ((i * 173 - t * (30 + i % 5 * 14)) % V.w + V.w) % V.w, y = V.y + ((i * 97 + t * (80 + i % 4 * 26)) % V.h); ctx.save(); ctx.translate(x, y); ctx.rotate(t * (2 + i % 3) + i); ctx.fillStyle = ['#ffd447', '#f0563a', '#5fc0a0', '#fff0d8', '#f08ab0'][i % 5]; ctx.fillRect(-4, -2.4, 8, 4.8); ctx.restore(); }
      if ((st.act.look === 'night' || st.act.look === 'blaze') && st.end && Math.random() < 0.1) { const x = V.x + rnd(0.12, 0.88) * V.w, y = V.y + rnd(0.12, 0.45) * V.h, c = ['#ff8a6a', '#ffd447', '#6affc0', '#7ac8ff', '#ff8ad8'][Math.random() * 5 | 0]; FX.sparks(x, y, 34, c, null, 6.3, 440); FX.sparks(x, y, 14, '#ffffff', null, 6.3, 240); FX.ring(x, y, 90, c, 3, 0.5); Lumen.flash(c, 0.1); Sfx.play('shBurst', Math.random() * 5 | 0); }
    },
    hud() {
      const st = G.mst; if (!st.P || !G.match) return; const z = hudBig() ? 1.25 : 1, on = G.match.phase === 'live' && !st.end, c = ctx;
      // the points: a plate on each side of the clock (prompts and words keep clear of all three)
      { const big = hudBig(), y = big ? 58 : 48, h = big ? 36 : 28, w = big ? 78 : 58, box = G.matchHudBox; for (const P of st.P) { const x = W / 2 + (P.id ? 1 : -1) * (big ? 88 : 66); pill(x, y, w, h, 'center'); c.save(); c.translate(x, y + h / 2 + 0.5); const k = 1 + P.pop * 0.35; c.scale(k, k); text(P.pts, 0, 0, big ? 28 : 21, PCOL[P.id], 'center'); c.restore(); } if (box && box.clock) Object.assign(box.clock, { x0: W / 2 - 66 * z - w / 2, x1: W / 2 + 66 * z + w / 2, y1: y + h + 4 }); }
      { // the clapperboard names the act
        const m = G.match, u = m.phase === 'ready' ? ease(m.t * 4) : m.phase === 'count' ? 1 : m.phase === 'live' ? 1 - ease(st.t * 2.4 - 0.4) : 0; if (u > 0) { const a = m.phase === 'live' ? 0 : -0.42; c.save(); c.translate(792, 440 + (1 - u) * 220); c.rotate(0.03); F.put('clapper', 0, 0); F.put('clapbar', -146, -58); F.put('clapbar', -146, -58, { rot: a }); c.textAlign = 'center'; c.fillStyle = '#ffd98a'; c.font = '700 15px "Atkinson Hyperlegible", system-ui, sans-serif'; c.fillText('ACT ' + ((st.round - 1) % 5 + 1), 0, -34); c.fillStyle = '#fff6e4'; c.font = '700 31px "Lilita One", sans-serif'; c.fillText(st.act.name, 0, 2); c.fillStyle = '#e8dcc8'; c.font = '400 15px "Atkinson Hyperlegible", system-ui, sans-serif'; const w = st.act.sub.split(', '); if (c.measureText(st.act.sub).width > 276) { const h = Math.ceil(w.length / 2); c.fillText(w.slice(0, h).join(', ') + ',', 0, 35); c.fillText(w.slice(h).join(', '), 0, 54); } else c.fillText(st.act.sub, 0, 42); c.restore(); } }
      if (st.end && st.end.cards) st.end.cards.forEach((n, i) => { // the judges come up with their cards
        const e = st.end, x = W / 2 + (i - 1) * 236, u = ease((e.t - 0.15 - i * 0.12) * 2.6), y = H + 190 - u * 176; if (u <= 0) return; F.put('judge' + i, x, y + (i === 2 ? -Math.abs(Math.sin(e.t * 9)) * 10 : Math.sin(e.t * 2 + i) * 2), { s: 1.02 }); const q = ease((e.t - 0.6 - i * 0.34) * 5); if (q <= 0) return; if (!e['c' + i]) { e['c' + i] = 1; Sfx.play('shCard', i); } c.save(); c.translate(x + [70, 74, 72][i], y - 70 - q * (i === 2 ? 118 : 74)); c.rotate([-0.06, 0.05, 0.12][i]); F.put('card', 0, 0); c.font = '700 56px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillStyle = PCOL[e.w]; { const b = c.measureText(n); c.fillText(n, 0, -8 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2); } if (i < 2) F.put('jarm' + i, 0, 92); c.restore(); });
      if (!on) return; for (const P of st.P) if (!K0(P.id)) hint(st, P);
    },
  });
  function hint(st, P) {
    const A = st.a, k = st.act.key, say = (w, s, y = -120) => { const flip = k === 'dive' ? 150 : 0; P.tip = [st.clock, y, flip && Cam.sy(P.y + y) < 170 ? y + flip : 0]; HUD.prompt(P.id, w, s, { at: [P.x, P.y + y], flip }); }; // (a diver high up in the picture: the tag goes under them, not over their face and the number of turns)
    if (k === 'bike') { if (P.done || P.down > 0) return; const dy = P.back ? -170 : -140; if (P.air) { if (P.air.t > 0.12 && P.air.j && P.air.t < 0.8 && st.t < 30) say(['left', 'right'], 'Flip!', dy); return; } const j = A.js.find(q => q.lip > P.x), d = j ? j.lip - P.x : 9999; if (d < 720 && d > 120 && P.hot <= 0) say('act', P.turbo ? '' : 'Turbo!', dy); else if (d <= 120) say('jump', 'Pop!', dy); }
    if (k === 'dive') { if (P.s === 'board' && A.ph === 'go') say('act', P.load > 0.8 ? 'Let go!' : P.load ? '' : 'Hold!'); if (P.s === 'air') { const left = SS.WY - P.y; if (left < 360 + P.vy * 0.2) { if (P.tuck) say('act', 'Let go!'); } else if (!P.tuck) say('act', 'Turn!'); } }
    if (k === 'plane' && st.t < 9 && P.dizzy <= 0) { const V = Cam.view(), up = P.x > V.x + V.w - 230 && P.y - 96 < V.y + 150 ? 40 + 64 / Cam.z : -96; if (st.t < 5) say(['up', 'down'], 'Steer', up); else say('act', 'Turbo', up); } // (up at the right the menu button is in the way)
    if (k === 'bounce') { const T = P.vy > 0 ? (SS.BY - P.y) / P.vy : 9; if (T < 0.2 && st.t < 16) say('act', 'Now!'); else if (P.y < SS.BY - 330 && P.vy > 0 && st.P[1 - P.id].y > SS.BY - 200 && st.t < 24) say('down', 'Slam!'); }
  }

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    shPoint(n) { [523, 659, 784, 1047, 1319, 1568].slice(0, 1 + Math.min(5, n)).forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.05, null, i * 0.05)); this.tone(1047, 0.06, 'square', 0.014); },
    shHoop() { this.noise(0.28, { f: 700, to: 2600, vol: 0.1 }); this.tone(880, 0.12, 'triangle', 0.04, 1320); },
    shHiss() { this.noise(0.8, { f: 5200, to: 1800, vol: 0.1 }); this.tone(220, 0.4, 'sawtooth', 0.03, 80); },
    shTurbo(id) { this.tone(id ? 104 : 88, 0.6, 'sawtooth', 0.05, id ? 240 : 210); this.noise(0.5, { f: 400, to: 2200, vol: 0.09 }); },
    shLaunch(i) { this.noise(0.6, { f: 500, to: 3000, vol: 0.13 }); this.tone(196 + (i || 0) * 26, 0.6, 'sawtooth', 0.035, 620 + (i || 0) * 60); this.tone(90, 0.24, 'square', 0.06, 50); },
    shHop() { this.tone(240, 0.14, 'triangle', 0.06, 480); this.noise(0.1, { f: 700, to: 300, vol: 0.07 }); },
    shFlip(n) { this.noise(0.2, { f: 900, to: 2400, vol: 0.07 }); this.tone(440 * Math.pow(1.122, n * 2), 0.12, 'triangle', 0.05, 660 * Math.pow(1.122, n * 2)); },
    shCheer() { for (let i = 0; i < 4; i++) this.noise(1.1, { f: 900 + i * 260, to: 1300 + i * 200, vol: 0.05 }, i * 0.09); for (let i = 0; i < 5; i++) this.tone(rnd(520, 900), 0.24, 'sawtooth', 0.01, rnd(700, 1200), rnd(0, 0.5)); },
    shCrunch() { this.noise(0.3, { f: 1500, to: 200, vol: 0.2 }); this.tone(130, 0.18, 'square', 0.05, 60); this.noise(0.14, { f: 3000, to: 900, vol: 0.06 }, 0.1); },
    shWipe() { this.tone(520, 0.5, 'sawtooth', 0.05, 90); this.noise(0.4, { f: 1300, to: 140, vol: 0.22 }, 0.06); for (let i = 0; i < 4; i++) this.tone(rnd(900, 1800), 0.05, 'triangle', 0.03, 400, 0.2 + i * 0.08); },
    shLand2(n) { this.noise(0.16, { f: 800, to: 160, vol: 0.16 }); this.tone(110, 0.16, 'sine', 0.12, 48); if (n) this.noise(0.5, { f: 1100, to: 1500, vol: 0.05 }, 0.08); },
    shBoom(k = 1) { this.noise(0.7, { f: 700, to: 60, vol: 0.24 * k }); this.tone(74, 0.5, 'sine', 0.16 * k, 30); this.noise(0.3, { f: 2400, to: 400, vol: 0.07 * k }); },
    shRoll() { for (let i = 0; i < 16; i++) this.noise(0.05, { f: 1900, to: 1100, vol: 0.03 + i * 0.002 }, i * 0.05); }, shDrum() { for (let i = 0; i < 14; i++) this.noise(0.05, { f: 1700, to: 1000, vol: 0.05 }, i * 0.06); this.tone(196, 0.3, 'triangle', 0.05, 150, 0.9); },
    shBend() { this.tone(140, 0.7, 'triangle', 0.05, 300); this.noise(0.3, { f: 300, to: 700, vol: 0.04 }); },
    shBoing(k = 0.5) { this.tone(150 + k * 60, 0.34, 'triangle', 0.1, 420 + k * 460); this.tone(90, 0.12, 'sine', 0.1, 60); if (k > 0.6) this.tone(620, 0.16, 'triangle', 0.03, 1240, 0.06); },
    shFlop() { this.noise(0.5, { f: 1800, to: 200, vol: 0.32 }); this.tone(120, 0.2, 'square', 0.09, 50); this.noise(0.9, { f: 1200, to: 500, vol: 0.1 }, 0.1); },
    shPlunge() { this.tone(700, 0.2, 'sine', 0.09, 180); this.noise(0.4, { f: 900, to: 2600, vol: 0.12 }, 0.04); for (let i = 0; i < 4; i++) this.tone(rnd(260, 420), 0.08, 'sine', 0.05, rnd(500, 800), 0.2 + i * 0.07); },
    shClonk() { this.tone(190, 0.16, 'square', 0.08, 80); this.tone(1240, 0.12, 'triangle', 0.05, 900); this.noise(0.1, { f: 1600, to: 400, vol: 0.13 }); },
    shPop(g) { this.noise(0.07, { f: 3400, to: 900, vol: 0.2 }); this.tone(g ? 988 : 660, 0.1, 'triangle', 0.05, g ? 1976 : 990); if (g) [1319, 1568, 1976].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.04, null, 0.06 + i * 0.05)); },
    shSnip() { for (const d of [0, 0.07]) this.noise(0.05, { f: 6000, to: 3000, vol: 0.12 }, d); this.tone(1100, 0.2, 'triangle', 0.04, 440, 0.1); },
    shSlam() { this.tone(900, 0.4, 'sawtooth', 0.04, 160); this.noise(0.4, { f: 2600, to: 500, vol: 0.09 }); },
    shGo() { this.tone(262, 0.5, 'sawtooth', 0.05); this.tone(392, 0.5, 'sawtooth', 0.04, null, 0.06); this.tone(523, 0.6, 'sawtooth', 0.04, null, 0.12); this.tone(98, 0.3, 'sine', 0.14, 46); this.noise(0.8, { f: 1000, to: 1600, vol: 0.06 }, 0.1); },
    shCard(i) { this.noise(0.06, { f: 2400, to: 1200, vol: 0.1 }); this.tone([392, 523, 784][i || 0], 0.18, 'triangle', 0.07, null, 0.03); },
    shWin() { [523, 659, 784, 1047, 1319].forEach((f, i) => { this.tone(f, 0.26, 'sawtooth', 0.026, null, i * 0.1); this.tone(f / 2, 0.3, 'triangle', 0.04, null, i * 0.1); }); },
    shBurst(i) { this.noise(0.5, { f: 1200, to: 120, vol: 0.14 }); this.tone(500 + i * 90, 0.3, 'triangle', 0.03, 1100 + i * 120); for (let k = 0; k < 5; k++) this.noise(0.04, { f: 4600, to: 3000, vol: 0.04 }, 0.15 + k * 0.06); },
  });

  defineOutfit('w36show', {
    pip: [['cape', { col: '#ffd447' }], ['vest', { col: '#c8303a', trim: '#fff2d0' }], ['helmet', { col: '#e8402c', stripe: '#ffd447' }]],
    bo: [['cape', { col: '#8ae0c4' }], ['vest', { col: '#2f8f86', trim: '#eafff6' }], ['pilotcap', { col: '#7a4a2c' }], ['goggles', { up: true }]],
  });
  STUDIO.defs.stuntshow = {
    name: 'Stunt Show Showdown', drawn: true, recordName: 'Stunt Show Showdown 2', world: 35, kind: 'versus', mode: 'stuntshow', ownStep: true, noFalls: true, outfit: 'w36show', big: true,
    scenes: ['w36day', 'w36bay', 'w36air', 'w36night', 'w36blaze'],
    cam: { zoom: 0.9, min: 0.5, look: 0, pad: [60, 60], leash: false, y: 0.5 },
    match: { bestOf: 5, roundTime: SS.cap, endY: 166 }, // (the card of a round stands above the two on the stage)
    act: { label: 'go' },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> flip and steer', bo: '<kbd>←</kbd><kbd>→</kbd> flip and steer', pad: 'stick flips and steers,' },
    tip: 'Five acts: bikes, a high dive, an air show, a giant trampoline and a finale that blows up. Most points wins the act!',
    switches: {}, signs: [],
    map: [...Array(62).fill('.'.repeat(570)), '.'.repeat(13) + '12' + '.'.repeat(555), ...Array(7).fill('.'.repeat(570))],
  };
})();

/* Pip & Bo - Level 29-1 Rooftop Moonlight Run (team, World 29 Ninja Dojo). Rebuilt Dec 2026. */
'use strict';

/* ===== 29-1 Rooftop Moonlight Run (mode 'roofrun', team, one long adventure, Gavyn's pick) =====
   Still ninjas with a grappling hook over the moonlit roofs of the old town, but now both of them have one, and they have
   somewhere to be: it is the night of the lantern festival, the town is dark, and the great moon lantern on the castle
   has to be lit. Every sky lantern they touch on the way lights up and rises, and the town wakes up behind them.
   THE MOVES (the same for both, all the way)
     ◀ ▶ run, ▲ jump (hold = higher), ▼ slide: under washing and low beams, and fast down a steep roof.
     Action, held = the hook. It takes the nearest hook-on ahead (ringed in their colour); let go on the way up to fly.
     A let-go between S.relA and S.relB radians is Perfect and flies further; two Perfects at once ('TOGETHER!') light
     every lantern around them. Held on the ground near a gap it jumps too.
   THE JOURNEY (x px, st.part / st.state)
     1 Lantern Lane     roofs, cats, washing, ski-jump roofs, lantern masts over the festival streets.
     2 The Temple Bell  red gates, cedars, then the great bell: both sit on the log and lean with it ('bell') until it goes
                        BOOONG and flings them over the moat.
     3 Kite Harbour     each hero's own kite (phoenix, dragon) tows them over the river; roofs of party boats.
     4 The Firework Works  somebody's lantern touches a fuse. Everything behind them goes up, house by house (st.blast):
                        run, slide, hook on to rockets as they rise. The dragon rocket takes them along ('fly').
     5 The Moon Pagoda  ('tower') it is coming down from the bottom, so up they go, corner by corner. At the top it leans:
                        hold on, and jump off as it falls ('topple'). The peak of the level.
     6 The Great Lantern  the castle roofs, and both light the moon together ('end').
   A miss costs about a second: an awning bounces them back (the third time in one place on to the next roof). In the works
   the blast throws them forward instead.
   GOLD HELP (announced, counted): two misses in one place = a golden rope for that hero until the end of the part: it
   reaches further and lets go by itself at the right moment.
   plan(st, id) says what to do now; the prompts and the computer read it. Rules use st.clock and K.hash only.
   Art: roof-art.js (ROOF), ninja-art.js (NJA). */
(() => {
  const K = NINJA, TAU = Math.PI * 2, COLS = 1160, ROWS = 104, Y0 = 2600, PB = 1500, TH = 150;
  const S = {
    run: 300, slide: 540, jump: 570, g: 1500, reach: 300, rope: 168, relA: 0.45, relB: 1.02, leash: 640, idleWait: 12, trip: 0.45, toss: 0.95,
    logL: 215, logNeed: 1.5, blast: 262, ride: 262, rideT: 6.6, floors: 7, drop0: 2.6, dropT: 2.35, fall: 3.3, jumpA: 0.55, jumpB: 0.95, goldT: 235, silverT: 380,
  };
  const PARTS = [{ title: 'Lantern Lane', sub: 'Light up the town', scene: 'rfTown' }, { title: 'The Temple Bell', sub: 'Shh... or not', scene: 'rfTemple' }, { title: 'Kite Harbour', sub: 'Catch your own kite', scene: 'rfRiver' }, { title: 'The Firework Works', sub: 'Mind the fuse', scene: 'rfWorks' }, { title: 'The Moon Pagoda', sub: 'Up! It is coming down!', scene: 'rfMoon' }, { title: 'The Great Lantern', sub: 'The whole town is waiting', scene: 'rfMoon' }];
  const H0 = { ridge: 14, gable: 84, arch: 58, slide: 112, flat: 0, gate: 0, boat: 0 };

  /* ---------- the way ---------- */
  function build() {
    const c = { roofs: [], hooks: [], lamps: [], obs: [], x: [0, 0, 0, 0, 0, 0] }; let x = 0, y = Y0, part = 0, v = 0, L = null;
    const lamp = (X, Y) => c.lamps.push({ x: X, y: Y, i: c.lamps.length, part });
    const roof = (w, k = 'ridge', o = {}) => {
      y = (part === 5 ? PB + 40 : Y0) + (o.at || 0); const r = L = { i: c.roofs.length, x0: x, x1: x + w, w, y, k, h: o.h === undefined ? H0[k] : o.h, part, v: v++ }; c.roofs.push(r); x += w;
      for (const [q, d] of o.on || []) { const X = r.x0 + d; if (q === 'l' || q === 'L') for (let i = 0; i < (q === 'L' ? 5 : 3); i++) lamp(X + i * 54, top(r, X + i * 54) - 40); else if (q === 'a') for (const [e, u] of [[-56, 62], [0, 100], [56, 62]]) lamp(X + e, top(r, X) - u); else c.obs.push({ x: X, k: q, duck: q === 'wash' || q === 'beam', r, i: c.obs.length }); }
      return r;
    };
    const gap = (g, n = 2) => { const a = x, b = x + g; for (let i = 1; i <= n; i++) { const u = i / (n + 1); lamp(a + g * u, y - 74 - Math.sin(u * Math.PI) * 34); } x = b; };
    const hooks = (g, list, k, o = {}) => { for (const [dx, up, q = {}] of list) { const ids = k === 'kite' ? [0, 1] : [null]; for (const id of ids) c.hooks.push(Object.assign({ x: x + dx + (id === 1 ? 46 : 0), y: y - up - (id === 1 ? 44 : 0), k, id, i: c.hooks.length, L: S.rope, vx: 0, vy: 0, part, v: v++, t: 0, ph: 'wait' }, q)); const h = c.hooks[c.hooks.length - 1]; if (k !== 'kite') for (let i = 0; i < 5; i++) { const a = -0.62 + i * 0.31; lamp(h.x + Math.sin(a) * S.rope, h.y + Math.cos(a) * S.rope); } else for (let i = 0; i < 4; i++) lamp(x + dx + 40 + (q.tow || 400) * (i + 0.6) / 4, y - up + S.rope - 24 - (i & 1) * 22); } x += g; if (o.end) for (let i = 0; i < o.end; i++) lamp(x - 110 + i * 50, y - 130 + i * 22); };
    const cut = p => { part = p; c.x[p] = x; };
    // 1 Lantern Lane
    roof(780, 'ridge', { on: [['l', 330], ['cat', 540], ['a', 540]] }); gap(120); roof(430, 'gable', { on: [['L', 100]] }); gap(130); roof(560, 'ridge', { on: [['cat', 170], ['a', 170], ['wash', 400]] }); gap(140); roof(500, 'slide', { on: [['L', 130]] }); gap(200, 3); roof(430, 'ridge', { on: [['l', 160]] });
    hooks(390, [[195, 250]], 'mast', { end: 2 }); roof(560, 'ridge', { at: -20, on: [['cat', 230], ['a', 230], ['l', 380]] }); gap(130); roof(410, 'arch', { on: [['L', 100]] }); hooks(800, [[190, 255], [605, 255]], 'mast', { end: 2 });
    roof(450, 'gable', { on: [['L', 110]] }); gap(150); roof(620, 'ridge', { at: 20, on: [['wash', 210], ['fish', 400], ['a', 400]] }); gap(140); roof(520, 'slide', { on: [['L', 140]] }); hooks(860, [[250, 280], [660, 260]], 'mast', { end: 2 }); roof(480, 'ridge', { on: [['l', 150]] });
    // 2 The Temple Bell
    cut(1); gap(150); roof(640, 'slide', { h: 130, on: [['L', 170]] }); gap(180, 3); for (let i = 0; i < 4; i++) { roof(170, 'gate', { at: -30 + (i & 1) * 34 }); gap(118, 1); } roof(660, 'arch', { h: 84, on: [['cat', 330], ['a', 330], ['l', 460]] }); hooks(820, [[200, 260], [620, 260]], 'cedar', { end: 2 }); roof(560, 'gable', { h: 104, on: [['L', 170]] }); gap(150);
    const b = roof(1120, 'flat', { on: [['l', 90]] }); c.bell = { x: b.x0 + 470, y: b.y, r: b }; for (let i = 0; i < 12; i++) lamp(b.x0 + 620 + i * 76, b.y - 190 - Math.sin(i / 11 * Math.PI) * 190); x += 700; c.fling = roof(520, 'ridge', { on: [['l', 240]] });
    // 3 Kite Harbour
    cut(2); gap(150); roof(500, 'gable', { on: [['L', 120]] }); hooks(800, [[170, 245, { tow: 430, T: 1.75 }]], 'kite', { end: 2 }); roof(460, 'ridge', { on: [['fish', 230], ['a', 230]] }); gap(140); roof(380, 'arch', { on: [['l', 130]] }); hooks(1340, [[170, 245, { tow: 330, T: 1.4 }], [770, 250, { tow: 360, T: 1.5 }]], 'kite', { end: 2 });
    roof(540, 'slide', { on: [['L', 150]] }); gap(190, 3); for (let i = 0; i < 3; i++) { roof(200, 'boat', { at: 60 + (i & 1) * 26 }); gap(140, 1); } roof(300, 'boat', { at: 40 }); hooks(400, [[200, 236]], 'mast', { end: 2 }); roof(600, 'ridge', { on: [['wash', 260], ['l', 420]] });
    // 4 The Firework Works
    cut(3); gap(150); roof(760, 'ridge', { on: [['l', 160], ['keg', 500], ['a', 500]] }); gap(140); roof(480, 'gable', { on: [['L', 120]] }); gap(150); roof(620, 'ridge', { on: [['beam', 180], ['keg', 390], ['a', 390]] }); hooks(800, [[195, 250], [600, 255]], 'rocket', { end: 2 }); roof(560, 'slide', { on: [['L', 150]] }); gap(200, 3); roof(520, 'ridge', { on: [['beam', 230], ['l', 330]] }); gap(150); roof(420, 'arch', { on: [['L', 110]] });
    hooks(400, [[198, 252]], 'rocket', { end: 2 }); roof(680, 'ridge', { on: [['keg', 200], ['a', 200], ['beam', 440]] }); gap(150); const e = roof(900, 'flat', { on: [['l', 180]] }); c.rocket = { x: e.x0 + 560, y: e.y, r: e };
    // the ride: lanterns now left, now right
    for (let i = 0; i < 9; i++) for (const d of [-26, 26]) lamp(rideX(c, 0.9 + i * 0.6) + [150, -150][i & 1] + d, rideY(0.9 + i * 0.6) - 40 - (d > 0 ? 22 : 0));
    // 5 The Moon Pagoda
    part = 4; c.px = c.rocket.x + 1500; c.x[4] = 1e9; for (let i = 0; i < S.floors - 1; i++) { const s = side(i), w = fw(i); for (let k = 0; k < 3; k++) lamp(c.px - s * (w * 0.1) + s * k * w * 0.2, fy(i) - 42); }
    // 6 The Great Lantern
    x = c.px + 860; part = 5; c.x[5] = 1e9; c.castle = roof(560, 'ridge', { on: [['l', 340]] }); hooks(840, [[205, 262], [620, 258]], 'mast', { end: 2 }); roof(480, 'gable', { h: 100, on: [['L', 120]] }); gap(150); const m = c.last = roof(1050, 'flat', { on: [['L', 110]] }); c.moon = { x: m.x0 + 640, y: m.y };
    c.w = x; return c;
  }
  const top = (r, x) => r.y - ROOF.rise(r.k === 'gate' || r.k === 'boat' ? 'flat' : r.k, clamp((x - r.x0) / r.w, 0, 1), r.h), slopeOf = (r, x) => (top(r, Math.min(r.x1, x + 5)) - top(r, Math.max(r.x0, x - 5))) / (Math.min(r.x1, x + 5) - Math.max(r.x0, x - 5));
  const side = i => (i & 1 ? -1 : 1), fw = i => 640 - i * 48, fy = i => PB - i * TH; // the pagoda's floors: the corner to climb by, width, height
  const rideX = (c, t) => c.rocket.x + Math.max(0, t - 1) * 60, rideY = t => Y0 - 200 - S.ride * Math.max(0, t);

  /* ---------- the tick ---------- */
  function start(st) {
    st.c = build(); st.total = st.c.lamps.length; st.lit = 0; st.clock = 0; st.state = 'go'; st.t = 0; st.part = -1; st.mix = 1; st.was = null; st.blast = null; st.log = { a: 0, w: 0, hits: 0 }; st.did = {}; st.fw = []; st.slow = 1; st.drops = []; st.show = 0; st.party = false; ROOF.lit = 0; ROOF.show = 0;
    st.h = [0, 1].map(id => ({ id, x: id ? 130 : 200, y: top(st.c.roofs[0], 160), vx: 0, vy: 0, face: 1, air: false, duck: false, on: st.c.roofs[0], rope: null, a: 0, w: 0, len: 0, coy: 0, buf: 0, toss: null, trip: 0, inv: 0, fails: 0, gold: false, last: null, lastT: -9, land: -9, seat: false, fl: 0, soot: -9 })); K.fx(st); mirror(st);
  }
  const to = (st, s) => { st.state = s; st.t = 0; }, lead = st => Math.max(st.h[0].x, st.h[1].x), rear = st => Math.min(st.h[0].x, st.h[1].x), roofs = st => st.c.roofs;
  function partTo(st, i, quiet) { if (i <= st.part) return; st.was = st.part < 0 ? null : PARTS[st.part].scene; st.part = i; st.mix = st.was === null || st.was === PARTS[i].scene ? 1 : 0; if (!quiet) HUD.chapter(PARTS[i].title, PARTS[i].sub); for (const h of st.h) h.gold = false; if (i === 3) Music.cue({ song: 'escapes', amb: 'city' }); if (i === 4) Music.cue({ song: 'dragon', amb: 'wind' }); if (i === 5) Music.cue({ song: 'ninja', amb: 'night' }); }
  function tick(st, dt0) {
    if (!st.h) return; K.track(st); st.waiting = st.state !== 'end' && K.idle(st, dt0, S.idleWait); const live = G.introT <= 0 && !st.waiting, dt = dt0 * st.slow; st.slow = 1;
    if (!st.waiting) { st.clock += dt; st.t += dt; } if (st.state === 'go') for (let i = 3; i >= 0; i--) if (lead(st) >= st.c.x[i] - (i ? 40 : 0) && i > st.part) { partTo(st, i); break; }
    st.mix = Math.min(1, st.mix + dt * 0.8);
    if (!st.waiting) {
      hooksGo(st, dt);
      if (st.state === 'go') { for (const h of st.h) walk(st, h, dt, live); if (live) { board(st); blast(st, dt); zip(st); } } else if (st.state === 'bell') bell(st, dt, live); else if (st.state === 'fly') fly(st, dt, live); else if (st.state === 'float') float(st, dt); else if (st.state === 'tower') tower(st, dt, live); else if (st.state === 'topple') topple(st, dt, live); else finale(st, dt);
      if (live) take(st);
    }
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    ROOF.lit = st.lit / st.total; ROOF.show = st.show; camera(st, dt0); K.tickFx(st, dt); mirror(st);
  }
  function camera(st, dt) {
    if (Cam.cfg === undefined) return; const sw = st.h.some(h => h.rope), s = st.state, b = st.c.bell, want = { go: st.part === 5 && rear(st) > st.c.last.x0 - 60 ? 0.9 : st.part === 3 ? 0.96 : sw ? 0.98 : 1.14, bell: 0.86, fly: 0.82, float: 0.8, tower: 0.86, topple: 0.72, end: 0.86 }[s] || 1, y = { go: st.part === 5 ? 0.7 : 0.6, bell: 0.7, fly: 0.62, float: 0.5, tower: 0.66, topple: 0.6, end: 0.72 }[s] || 0.6;
    Cam.cfg.zoom += (want - Cam.cfg.zoom) * Math.min(1, dt * 1.6); Cam.cfg.y += (y - Cam.cfg.y) * Math.min(1, dt * 2); Cam.cfg.look = s === 'go' ? 120 : 0; Cam.lead = null;
    if (st.blast && s === 'go') Cam.lead = { x: Math.max(st.blast.x - 40, rear(st) - 430), y: Y0 - 60 }; if (s === 'bell') Cam.shot = { x: b.x - 390, y: b.y - 480, w: 1000, h: 562, t: 0.1 }; if (s === 'end') Cam.shot = { x: st.c.moon.x - 560, y: st.c.moon.y - 486, w: 1000, h: 562, t: 0.1 };
    if (s === 'topple') { const u = st.tip ? st.tip.u : 0, e = Math.min(1, u * 1.15), y = fy(S.floors - 1) - 290; Cam.shot = { x: st.c.px - 520 + 190 * e, y: y + (PB - 640 - y) * e * e, w: 1340, h: 754, t: 0.1 }; }
  }

  /* ---------- running, jumping, sliding ---------- */
  function walk(st, h, dt, live) {
    const p = G.players[h.id], can = live && !h.toss && h.trip <= 0, i = can ? p.input : NO_INPUT, press = can && p.pendingJump, dir = (i.right ? 1 : 0) - (i.left ? 1 : 0); h.inv = Math.max(0, h.inv - dt); h.trip = Math.max(0, h.trip - dt); h.act = !!i.act; if (h.toss) { tossed(st, h, dt); return; } if (h.seat) { h.vx = 0; return; } if (h.rope) { swing(st, h, dt, dir, i); return; }
    if (press) h.buf = 0.12; else h.buf -= dt; const r = h.on; if (dir) h.face = dir;
    if (i.act && live && h.trip <= 0) { const q = pick(st, h); if (q && (h.air || q.x > r.x1 - 40)) { latch(st, h, q); return; } }
    if (!h.air) {
      const m = slopeOf(r, h.x), was = h.duck; h.duck = !!i.down; if (h.duck && !was && Math.abs(h.vx) > 180) Sfx.play('rfSlide', h.id);
      if (h.duck) { h.vx += m * 1500 * dt; h.vx = Math.abs(h.vx) > 90 || !dir ? approach(h.vx, 0, dt * (m * h.vx > 0 && Math.abs(m) > 0.12 ? 0 : 190)) : dir * 110; h.vx = clamp(h.vx, -S.slide, S.slide); if (Math.abs(h.vx) > 230 && (h.dust = (h.dust || 0) - dt) <= 0) { h.dust = 0.05; FX.sparks(h.x - 10 * h.face, h.y - 2, 2, '#ffd98a', Math.PI + 0.5, 0.7, 150); } }
      else { const want = h.trip > 0 ? 60 * h.face : dir * S.run * (1 + clamp(m * dir, -0.5, 0.8) * 0.5); h.vx = approach(h.vx, want, dt * (dir && h.vx * dir > Math.abs(want) ? 260 : dir ? 1700 : 2300)); }
      if (h.buf > 0 && h.trip <= 0) { jump(st, h, m); } else {
        h.x += h.vx * dt; if (h.x < 40) { h.x = 40; h.vx = 0; } { const w = wallAt(st, h); if (h.x > w) { h.x = w; h.vx = Math.min(0, h.vx); } }
        if (h.x > r.x1 + 7 || h.x < r.x0 - 7) { h.air = true; h.vy = Math.min(60, m * h.vx * 1.15); h.coy = 0.14; h.y = top(r, h.x); if (h.vy < -120) { Sfx.play('rfWhoosh'); if (h.vx > 420) K.pop(st, h.x, h.y - 60, 'WHEEE!', PCOL[h.id], 24); } } else { h.y = top(r, h.x); hits(st, h); if (Math.abs(h.vx) > 200 && !h.duck && (h.stepT = (h.stepT || 0) - dt) <= 0) { h.stepT = 0.17; Sfx.play('rfStep', h.id); } }
      }
      if (!h.air) return;
    }
    // in the air
    h.coy -= dt; if (h.buf > 0 && h.coy > 0 && h.trip <= 0) jump(st, h, 0); h.duck = false; const want = dir * S.run; if (dir && h.vx * dir < S.run) h.vx = approach(h.vx, want, dt * 1000); else if (!dir) h.vx = approach(h.vx, 0, dt * 420); else h.vx = approach(h.vx, want, dt * 120);
    h.vy += S.g * dt * (h.vy < 0 && (i.jump || i.up) ? 0.86 : 1); h.vy = Math.min(h.vy, 900); const y0 = h.y; h.x = Math.min(wallAt(st, h), Math.max(40, h.x + h.vx * dt)); h.y += h.vy * dt; settle(st, h, y0); if (h.air) hits(st, h);
    if (h.air && h.y > (h.on ? h.on.y : Y0) + 190 && h.vy > 0) fallen(st, h);
  }
  const wallAt = (st, h) => { const c = st.c, r = h.on; return r === c.bell.r && !st.log.done ? c.bell.x + 140 : r === c.rocket.r ? r.x1 - 60 : r === c.last ? r.x1 - 30 : 1e9; };
  function jump(st, h, m) { h.air = true; h.vy = -S.jump + Math.min(0, m * h.vx * 0.5); h.buf = 0; h.coy = 0; h.duck = false; Sfx.play('rfJump', h.id); FX.dust(h.x, h.y, 0, 3); }
  function settle(st, h, y0) { for (const r of roofs(st)) { if (r.x0 > h.x + 40) break; if (h.x > r.x1 + 9 || h.x < r.x0 - 15 || r.gone || h.vy < 0) continue; const t = top(r, h.x), lip = h.x < r.x0 + 12 && h.vx > 0; if (h.y >= t && y0 <= t + 9 + Math.abs(h.vx) * 0.012) return landed(st, h, r, t); if (lip && h.y > t && h.y < t + 62) { st.stats.phew++; K.pop(st, h.x, t - 56, 'Phew!', '#ffffff', 20); Sfx.play('rfPhew'); h.x = r.x0 + 4; landed(st, h, r, top(r, r.x0 + 4)); h.vx = Math.max(h.vx * 0.5, 120); return; } } }
  function landed(st, h, r, t) { const hard = h.vy > 620; h.y = t; h.air = false; h.vy = 0; h.rope = null; if (h.on !== r) { h.on = r; h.fails = 0; } h.land = st.clock; h.spin = 0; FX.dust(h.x, t, 0, hard ? 8 : 4); Sfx.play('rfLand', hard ? 1 : 0); if (hard) Cam.kick(0, 5); }
  function hits(st, h) { for (const q of st.c.obs) { const d = q.x - h.x; if (Math.abs(d) > 80 || q['t' + h.id] || h.inv > 0) continue; if (q.r.gone) continue; const base = top(q.r, q.x), up = base - h.y;
    if (q.duck ? Math.abs(d) < 58 && !h.duck && up < 42 && up > -20 : Math.abs(d) < 19 && up < 23 && up > -20) { q['t' + h.id] = 1; q.hit = st.clock; q.who = h.id; h.trip = S.trip; h.inv = 0.9; h.vx = 90 * Math.sign(h.vx || 1); st.stats.bumps++; Sfx.play(q.k === 'cat' ? 'rfMeow' : q.k === 'wash' ? 'rfCloth' : 'rfBonk'); FX.hit(q.x, base - (q.duck ? 44 : 16), { k: 0.4 }); K.pop(st, q.x, base - 84, { cat: 'MEOW!', wash: 'Mmmf!', fish: 'Clonk!', keg: 'Bonk!', beam: 'BONK!' }[q.k], '#ffe0b0', 24); rumble(h.id, 0.3, 0.4, 120); } } }

  /* ---------- the hook ---------- */
  function pick(st, h) {
    let best = null, bs = 1e9; const R = h.gold ? 390 : S.reach, f = h.face; for (const q of st.c.hooks) { if (Math.abs(q.x - h.x) > R || (q.id !== null && q.id !== h.id) || !ready(q) || (q === h.last && st.clock - h.lastT < 0.55)) continue; const dx = (q.x - h.x) * f, dy = h.y - 17 - q.y; if (dx < -40 || dy < 34 || Math.hypot(dx, dy) > R) continue; const s = Math.abs(dx - 120); if (s < bs) { bs = s; best = q; } } return best;
  }
  const ready = q => (q.k === 'rocket' ? q.ph === 'hover' : q.k === 'kite' ? q.ph === 'wait' : true);
  function latch(st, h, q) {
    const dx = h.x - q.x, dy = h.y - 17 - q.y; h.rope = q; h.len = Math.hypot(dx, dy); h.a = Math.atan2(dx, dy); h.w = (h.vx * Math.cos(h.a) - h.vy * Math.sin(h.a)) / Math.max(120, h.len); if (!h.air) h.w += 0.9 * h.face; h.air = true; h.duck = false; h.t0 = st.clock; st.stats.hooks++; st.did.hook = (st.did.hook || 0) + 1; if (q.k === 'kite') { q.ph = 'go'; q.t = 0; } if (!q.lit) { q.lit = st.clock; FX.sparks(q.x, q.y + 40, 10, '#ffd98a', null, 0, 180); } Sfx.play('rfHook', h.id); FX.ring(q.x, q.y, 30, PCOL[h.id], 3, 0.25);
  }
  function swing(st, h, dt, dir, i) {
    const q = h.rope, f = h.face; h.len = approach(h.len, q.L, dt * 520); const n = 2; for (let k = 0; k < n; k++) { h.w += (-(S.g / h.len) * Math.sin(h.a) + dir * (h.w * dir >= -0.2 ? 1.5 : 0.7)) * dt / n; h.w *= 1 - 0.14 * dt / n; h.a += h.w * dt / n; } if (Math.abs(h.a) > 1.45) { h.a = 1.45 * Math.sign(h.a); h.w *= -0.2; } if (dir) h.face = h.w * dir > 0 ? dir : h.face;
    const x0 = h.x, y0 = h.y; h.x = q.x + Math.sin(h.a) * h.len; h.y = q.y + Math.cos(h.a) * h.len + 17; h.vx = h.len * h.w * Math.cos(h.a) + q.vx; h.vy = -h.len * h.w * Math.sin(h.a) + q.vy;
    const kiteEnd = q.k === 'kite' ? q.t > q.T - 0.1 : true, auto = h.gold && h.a * f > S.relA + 0.1 && h.w * f > 0 && kiteEnd, gone = q.k === 'rocket' && q.ph === 'up'; if (!i.act || auto || gone) return letGo(st, h, q);
    if (h.vy > 0 && st.clock - h.t0 > 0.25) { h.vy = Math.max(1, h.vy); settle(st, h, y0); if (!h.air) { h.rope = null; if (q.k === 'kite') { q.ph = 'off'; q.t = 0; } } }
  }
  function letGo(st, h, q) {
    const f = h.vx >= 0 ? 1 : -1, a = h.a * f, good = a > S.relA && a < S.relB && h.w * f > 0; h.rope = null; h.last = q; h.lastT = st.clock; h.air = true; h.coy = 0; if (q.k === 'kite') { q.ph = 'off'; q.t = 0; } if (good) { const o = st.h[1 - h.id]; h.good = st.clock; if (st.clock - (o.good || -9) < 0.8 && Math.abs(o.x - h.x) < 420) together(st, h, o); h.vx *= 1.1; h.vy = Math.min(h.vy, -120) - 130; st.stats.perfect++; h.spin = 1; h.spinT = st.clock; Sfx.play('rfPerfect', st.stats.perfect % 5); K.pop(st, h.x + 70, h.y - 60, 'Perfect!', '#ffe07a', 24); FX.sparks(h.x, h.y - 14, 9, '#ffe07a', Math.PI, 1.2, 200); } else { h.vy -= 50; Sfx.play('rfWhoosh'); }
  }
  function together(st, h, o) { // both let go at the right moment: every lantern around them lights up
    const x = (h.x + o.x) / 2, y = (h.y + o.y) / 2; h.good = o.good = -9; st.stats.team++; Sfx.play('rfTeam'); FX.ring(x, y, 300, '#ffe6a8', 8, 0.6); K.pop(st, x + 190, y - 110, 'TOGETHER!', '#ffd24a', 40); st.fw.push({ x: clamp(Cam.sx(x) + 60, 140, W - 140), y: 130, t: 0.08, c: '#ffc24a', r: 170 }); for (const q of st.c.lamps) if (!q.lit && Math.hypot(q.x - x, q.y - y) < 330) light(st, q);
  }
  function hooksGo(st, dt) {
    for (const q of st.c.hooks) {
      if (q.k === 'kite') { const x0 = q.x, y0 = q.y; if (q.hx === undefined) { q.hx = q.x; q.hy = q.y; } q.t += dt; if (q.ph === 'wait') { q.x = q.hx + Math.sin(st.clock * 1.3 + q.i) * 7; q.y = q.hy + Math.sin(st.clock * 1.9 + q.i) * 6; } else if (q.ph === 'go') { const u = clamp(q.t / q.T, 0, 1), e = u * u * (3 - 2 * u); q.x = q.hx + q.tow * e; q.y = q.hy + Math.sin(u * Math.PI) * 26 - 12 * u; } else { q.x += 260 * dt; q.y -= 320 * dt; if (q.t > 0.9) { q.ph = 'wait'; q.x = q.hx; q.y = q.hy; } q.vx = q.vy = 0; continue; } q.vx = (q.x - x0) / dt; q.vy = (q.y - y0) / dt; if (Math.abs(q.vx) > 900) q.vx = q.vy = 0; }
      else if (q.k === 'rocket') { if (q.hy === undefined) { q.hy = q.y; q.ph = 'rack'; q.y = q.hy + 420; } const near = lead(st) > q.x - 560 && rear(st) < q.x + 120, held = st.h.some(h => h.rope === q); q.t += dt; q.vx = q.vy = 0; if (q.ph === 'rack' && near && q.t > 0.4) { q.ph = 'rise'; q.t = 0; Sfx.play('rfRocket'); } else if (q.ph === 'rise') { const u = clamp(q.t / 0.45, 0, 1); q.y = q.hy + 420 * (1 - u) * (1 - u); if (u >= 1) { q.ph = 'hover'; q.t = 0; } } else if (q.ph === 'hover') { q.y = q.hy + Math.sin(st.clock * 5 + q.i) * 5; if (held) q.t = Math.min(q.t, 2.6); if (q.t > 4.2) { q.ph = 'up'; q.t = 0; } } else if (q.ph === 'up') { q.y = q.hy - 900 * q.t * q.t - 200 * q.t; if (q.t > 0.7) { st.fw.push({ x: Cam.sx(q.x), y: 120, t: 0.25, c: ROOF.TINT[q.i % 5], r: 110 }); Sfx.play('rfBurst'); q.ph = 'rack'; q.t = 0; q.y = q.hy + 420; } } }
    }
    for (const f of st.fw) f.t += dt * 0.42; if (st.fw.length && st.fw[0].t >= 1) st.fw.shift();
  }

  /* ---------- when it goes wrong ---------- */
  const nextRoof = (st, x) => roofs(st).find(r => r.x0 > x) || roofs(st)[roofs(st).length - 1];
  function throwTo(st, h, r, x, o = {}) { h.toss = { t: 0, T: o.T || S.toss, x0: h.x, y0: h.y, x1: x, y1: top(r, x), up: o.up || 130, r }; h.rope = null; h.air = true; h.duck = false; h.vx = 0; }
  function fallen(st, h) {
    h.fails++; st.stats.whoops++; if (st.log2) st.log2.push('p' + (st.part + 1) + ' r' + h.on.i + ' ' + ['pip', 'bo'][h.id] + '@' + Math.round(h.x - h.on.x1)); Sfx.play('rfBoing', h.id); FX.dust(h.x, h.y, 0, 12); K.pop(st, h.x, h.y - 60, ['BOING!', 'Whoops!', 'BOING!'][h.fails % 3], '#ffffff', 28); rumble(h.id, 0.4, 0.4, 160); const r = h.on; if (h.fails === 2 && !h.gold) { h.gold = true; K.goldHelp(st, (h.id ? 'Bo' : 'Pip') + ' gets a golden rope: it lets go by itself!'); } if (h.fails > 2) { const n = nextRoof(st, r.x1 - 1); throwTo(st, h, n, n.x0 + 70, { T: 1.15, up: 220 }); } else throwTo(st, h, r, Math.max(r.x0 + 40, r.x1 - 90)); h.bounce = true;
  }
  function tossed(st, h, dt) { const q = h.toss; q.t += dt; const u = clamp(q.t / q.T, 0, 1); h.x = q.x0 + (q.x1 - q.x0) * u; h.y = q.y0 + (q.y1 - q.y0) * u - Math.sin(u * Math.PI) * q.up; h.vx = (q.x1 - q.x0) / q.T; h.vy = u < 0.5 ? -200 : 200; if (u >= 1) { h.toss = null; h.vy = 0; h.vx = Math.min(h.vx, 200); h.on = q.r; h.y = top(q.r, h.x); h.air = false; h.inv = 0.6; h.land = st.clock; h.bounce = false; FX.dust(h.x, h.y, 0, 9); Sfx.play('rfLand', 1); } }
  function zip(st) { const a = st.h[0].x > st.h[1].x ? st.h[0] : st.h[1], b = st.h[1 - a.id]; if (a.x - b.x > S.leash && !a.air && !b.toss && !b.seat && !a.on.gone) { b.lag = (b.lag || 0) + DT; if (b.lag > 0.9) { b.lag = 0; st.stats.zips++; Sfx.play('rfHook', b.id); K.pop(st, b.x, b.y - 70, 'ZIP!', PCOL[b.id], 28); throwTo(st, b, a.on, Math.max(a.on.x0 + 20, a.x - 70), { T: 0.8, up: 190 }); } } else b.lag = 0; }
  function blast(st, dt) { // everything behind them goes up, house by house
    if (st.part !== 3 || st.state !== 'go') return; const c = st.c, x0 = c.x[3]; if (!st.blast) { if (lead(st) > x0 + 560) { st.blast = { x: x0 + 30, t: 0 }; Sfx.play('rfFuse'); K.pop(st, x0 + 420, Y0 - 150, 'Psssst...', '#ffd98a', 30); } return; }
    const b = st.blast, back = rear(st), d = back - b.x, end = c.rocket.r.x0 - 40; b.t += dt; if (b.t < 1.5) return; if (b.t - dt < 1.5) { K.pop(st, back + 40, Y0 - 190, 'RUN!', '#ff9a5a', 48); fxShake(0.5); }
    const v = d > 560 ? S.blast * 1.5 : d < 150 ? S.blast * 0.72 : S.blast; b.x = Math.min(end, b.x + v * dt); for (const r of roofs(st)) if (r.part === 3 && !r.gone && r.x1 < b.x + 40) { r.gone = st.clock; fxShake(0.4); Cam.kick(0, 10); Sfx.play('rfBoom'); Lumen.flash('#ffb060', 0.3); for (let i = 0; i < 4; i++) FX.boom(r.x0 + r.w * (i + 0.5) / 4, r.y - 10 + (i & 1) * 60, 0.8); for (let i = 0; i < 3; i++) st.fw.push({ x: 60 + K.hash(r.i * 3 + i) * 420, y: 80 + K.hash(r.i * 5 + i) * 150, t: 0.12 + i * 0.05, c: ['#ff6a4a', '#ffc24a', '#6ad0ff', '#ff7fb8', '#8af08a'][(r.i + i) % 5], r: 90 + i * 24 }); for (const i of [0, 1]) rumble(i, 0.5, 0.6, 200); }
    for (const h of st.h) if (!h.toss && h.inv <= 0 && h.x < b.x + 6 && b.x < end) { st.stats.whoops++; h.soot = st.clock; Sfx.play('rfBoom'); FX.boom(h.x, h.y, 0.9); K.pop(st, h.x, h.y - 90, 'KABOOM!', '#ffcf5a', 38); const r = roofs(st).find(q => q.x0 > b.x + 190) || c.rocket.r; throwTo(st, h, r, r.x0 + 90, { T: 1.1, up: 260 }); h.bounce = true; }
  }

  /* ---------- the temple bell ---------- */
  const seatAt = (st, id) => { const b = st.c.bell, a = st.log.a, X = b.x + Math.sin(a) * S.logL, Y = b.y - 312 + Math.cos(a) * S.logL; return [X + (id ? -58 : 48), Y - 24]; };
  function board(st) { // on to the log, or on to the dragon rocket
    const c = st.c; for (const h of st.h) { if (h.toss || h.air || h.seat) continue; const p = G.players[h.id];
      if (st.part === 1 && h.on === c.bell.r && Math.abs(h.x - c.bell.x) < 150 && (p.pendingAct || p.pendingJump || p.input.act)) { h.seat = true; h.on2 = st.clock; const q = seatAt(st, h.id); h.fx = h.x; h.fy = h.y; [h.x, h.y] = q; Sfx.play('rfJump', h.id); } else if (st.part === 3 && h.on === c.rocket.r && h.x > c.rocket.x - 110) { h.seat = true; h.on2 = st.clock; h.fx = h.x; h.fy = h.y; h.x = c.rocket.x + (h.id ? 78 : -78); h.y = c.rocket.y - 62; Sfx.play('rfHook', h.id); } }
    for (const h of st.h) if (h.seat && st.part === 1) [h.x, h.y] = seatAt(st, h.id); if (st.h.every(h => h.seat && st.clock - h.on2 > 0.35)) { if (st.part === 1) { to(st, 'bell'); st.log = { a: 0.16, w: 0, hits: 0 }; } else { to(st, 'fly'); st.rk = { x: 0, v: 0 }; Sfx.play('rfFuse'); st.blast = null; } }
  }
  function bell(st, dt, live) {
    const L = st.log, b = st.c.bell; st.push = [0, 1].map(id => { const i = live ? G.players[id].input : NO_INPUT; return (i.right ? 1 : 0) - (i.left ? 1 : 0); }); if (!L.done) { for (const d of st.push) if (d) L.w += d * dt * (d * L.w > -0.05 ? 0.95 : 0.6); L.w += -(S.g * 0.62 / S.logL) * Math.sin(L.a) * dt; L.w *= 1 - 0.2 * dt; L.a += L.w * dt; if (L.a < -0.72) { L.a = -0.72; L.w = Math.max(0, L.w); }
      if (L.a > 0.4 && L.w > 0) { const v = L.w; L.hits++; const big = v > S.logNeed || L.hits > 6; L.a = 0.4; L.w = -v * 0.72; Sfx.play(big ? 'rfBong' : 'rfDong', Math.min(4, L.hits)); FX.ring(b.x + 330, b.y - 160, big ? 620 : 130 + L.hits * 40, '#ffe6a8', big ? 12 : 5, big ? 0.9 : 0.5); K.pop(st, b.x + 330, b.y - 330 + (big ? -20 : 0), big ? 'BOOOONG!' : ['Dong', 'Dong!', 'DONG!'][Math.min(2, L.hits - 1)], '#ffe07a', big ? 62 : 26 + L.hits * 5); fxShake(big ? 0.7 : 0.15); Cam.punch(big ? 0.09 : 0.02); L.ring = st.clock; if (big) { L.done = st.clock; Lumen.flash('#ffe6a8', 0.4); st.stats.bell = 1; for (const i of [0, 1]) rumble(i, 0.8, 0.8, 400); } } }
    for (const h of st.h) { [h.x, h.y] = seatAt(st, h.id); h.face = 1; } if (L.done) { for (const q of st.c.lamps) if (q.part === 1 && !q.lit && Math.abs(q.x - b.x - 330) < (st.clock - L.done) * 900) light(st, q); if (st.clock - L.done > 0.35) { to(st, 'go'); for (const h of st.h) { h.seat = false; h.air = true; throwTo(st, h, st.c.fling, st.c.fling.x0 + (h.id ? 90 : 160), { T: 1.7, up: 330 }); h.fly = true; } Sfx.play('rfFling'); st.log.a = 0.3; st.log.w = -0.8; } }
  }
  /* ---------- the dragon rocket ---------- */
  function fly(st, dt, live) {
    const t = st.t - 1.1, c = st.c, k = st.rk, push = [0, 1].map(id => { const i = live ? G.players[id].input : NO_INPUT; return (i.right ? 1 : 0) - (i.left ? 1 : 0); }); st.push = push; if (t < 0) { if (st.t >= 0.5 && st.t - dt < 0.5) K.pop(st, c.rocket.x, c.rocket.y - 330, 'HOLD ON!', '#ffcf5a', 44); fxShake(0.12); if ((k.sm = (k.sm || 0) - dt) <= 0) { k.sm = 0.05; FX.smoke(c.rocket.x + (K.hash(st.clock * 99) - 0.5) * 90, c.rocket.y - 6, 1); } } else {
      if (t - dt < 0) { Sfx.play('rfLift'); fxShake(0.9); Cam.punch(0.08); c.rocket.r.gone = st.clock + 0.3; Lumen.flash('#ffb060', 0.5); for (let i = 0; i < 6; i++) FX.boom(c.rocket.x - 200 + i * 80, c.rocket.y, 1); }
      k.v = approach(k.v, (push[0] + push[1]) * 175, dt * 620); if (!push[0] && !push[1]) k.v = approach(k.v, 0, dt * 300); k.x = clamp(k.x + k.v * dt, -220, 220); if (st.t > 4) partTo(st, 4, true); if ((k.sm = (k.sm || 0) - dt) <= 0) { k.sm = 0.028; const [x, y] = rocketAt(st); FX.sparks(x, y + 190, 3, '#ffd24a', 1.57, 0.7, 420); fxAdd({ kind: 'soft', x: x + (K.hash(st.clock * 77) - 0.5) * 60, y: y + 210, vx: 0, vy: 90, life: 1.1, col: 'rgba(255,214,170,0.5)', size: 26, grow: 46, grav: 0, drag: 1 }); }
    }
    const [x, y] = rocketAt(st); for (const h of st.h) { h.x = x + (h.id ? 78 : -78); h.y = y + 40; h.face = h.id ? -1 : 1; } if (t > S.rideT) { to(st, 'float'); partTo(st, 4, true); Sfx.play('rfBurst'); Sfx.play('rfBoom'); fxShake(0.8); Lumen.flash('#fff0c0', 0.6); for (let i = 0; i < 5; i++) st.fw.push({ x: 480 + (i - 2) * 130, y: 190 + (i & 1) * 60, t: 0.2 + i * 0.04, c: ['#ff6a4a', '#ffc24a', '#6ad0ff', '#ff7fb8', '#8af08a'][i], r: 190 }); K.pop(st, x, y - 60, 'KABLOOM!', '#ffe07a', 60); for (const h of st.h) { h.fx = h.x; h.fy = h.y; h.seat = false; } }
  }
  function rocketAt(st) { const t = Math.max(0, st.t - 1.1), c = st.c; return [rideX(c, t) + st.rk.x, rideY(t) + 130 - (t < 0.5 ? 0 : 0) + (t <= 0 ? 0 : Math.sin(st.clock * 30) * 1.5)]; }
  function float(st, dt) { // down on two paper umbrellas to the foot of the pagoda
    const c = st.c, T = 2.7, u = clamp(st.t / T, 0, 1); for (const h of st.h) { const x1 = c.px + (h.id ? -210 : -130), y1 = fy(0); h.x = h.fx + (x1 - h.fx) * (u * u * (3 - 2 * u)) + Math.sin(st.t * 3 + h.id) * 16 * (1 - u); h.y = h.fy + (y1 - h.fy) * (0.25 * u + 0.75 * u * u) - Math.sin(Math.min(1, u * 2) * Math.PI) * 90; h.vx = 60; h.vy = 80; h.air = true; h.face = 1; } if (st.t >= T) { to(st, 'tower'); for (const h of st.h) { h.fl = 0; h.y = fy(0); h.air = false; h.vx = h.vy = 0; h.on = null; h.zip = null; FX.dust(h.x, h.y, 0, 8); } Sfx.play('rfLand', 1); st.gone = 0; HUD.chapter(PARTS[4].title, PARTS[4].sub); }
  }
  /* ---------- the moon pagoda comes down ---------- */
  function tower(st, dt, live) {
    const c = st.c, topF = S.floors - 1; for (const h of st.h) { const p = G.players[h.id], i = live && h.trip <= 0 ? p.input : NO_INPUT, dir = (i.right ? 1 : 0) - (i.left ? 1 : 0); h.trip = Math.max(0, h.trip - dt); h.inv = Math.max(0, h.inv - dt);
      if (h.zip) { const z = h.zip; z.t += dt; const u = clamp(z.t / z.T, 0, 1), e = u * u * (3 - 2 * u); h.x = z.x0 + (z.x1 - z.x0) * e + z.s * Math.sin(u * Math.PI) * 46; h.y = z.y0 + (z.y1 - z.y0) * e - Math.sin(Math.max(0, u - 0.5) * TAU) * 34; if (u >= 1) { h.fl = z.to; h.zip = null; h.y = fy(h.fl); h.vx = 0; h.land = st.clock; FX.dust(h.x, h.y, 0, 5); Sfx.play('rfLand', 0); } continue; }
      const w = fw(h.fl) / 2 - 14; h.vx = approach(h.vx, dir * S.run, dt * 1900); if (dir) h.face = dir; h.x = clamp(h.x + h.vx * dt, c.px - w, c.px + w); const base = fy(h.fl); if (live && p.pendingJump && !h.air) { h.air = true; h.vy = -470; Sfx.play('rfJump', h.id); } if (h.air) { h.vy += S.g * dt; h.y += h.vy * dt; if (h.y >= base) { h.y = base; h.air = false; h.vy = 0; } } else h.y = base;
      if (h.fl < topF && live && (p.pendingAct || i.act)) { const s = side(h.fl), cx = c.px + s * fw(h.fl) * 0.5; if (Math.abs(h.x - cx) < 105) { zipUp(st, h, 0.42); st.stats.hooks++; } else if (p.pendingAct && st.clock - (h.miss || -9) > 0.6) { h.miss = st.clock; K.pop(st, h.x, h.y - 60, s > 0 ? 'At the right corner!' : 'At the left corner!', '#ffffff', 18); } }
    }
    const due = S.drop0 + st.gone * S.dropT; if (st.gone < topF - 1 && st.t > due) { drop(st); } st.shake = clamp((st.t - due + 0.9) / 0.9, 0, 1); if (st.shake > 0.2) fxShake(0.08 * st.shake);
    if (st.h.every(h => h.fl === topF && !h.zip && !h.air) && st.gone >= topF - 3) { while (st.gone < topF - 2) drop(st); to(st, 'topple'); for (const h of st.h) { h.fx = h.x; h.fy = h.y; h.off = 0; } Sfx.play('rfCreak'); K.pop(st, c.px, fy(topF) - 170, 'It is tipping over!', '#ffd98a', 34); }
  }
  function zipUp(st, h, T) { const s = side(h.fl); h.zip = { t: 0, T, x0: h.x, y0: h.y, x1: st.c.px + s * (fw(h.fl + 1) / 2 - 26), y1: fy(h.fl + 1), to: h.fl + 1, s }; h.air = false; h.vy = 0; Sfx.play('rfHook', h.id); }
  function drop(st) { const i = st.gone++, c = st.c; st.drops.push({ i, t: st.clock }); fxShake(0.6); Cam.kick(0, 12); Sfx.play('rfCrumble'); for (let k = 0; k < 7; k++) FX.dust(c.px + (k - 3) * 90, fy(i), 0, 8); FX.shards(c.px, fy(i) - 50, 26, ['#4a5a9a', '#c8402f', '#ffd98a', '#f0e6da'], 460); for (const h of st.h) { rumble(h.id, 0.5, 0.6, 200); if (h.fl === i) { st.stats.whoops++; h.inv = 1; K.pop(st, h.x, h.y - 80, 'WAAAH!', PCOL[h.id], 30); if (!h.zip) zipUp(st, h, 0.8); } } }
  // the last three floors go over like a tree; the heroes on the golden spire
  const PV = { x: 150, y: PB + 10 };
  function tipAt(st) { const t = st.t, sink = clamp((t - 0.5) / 0.7, 0, 1), u = clamp((t - 1.2) / (S.fall - 1.2), 0, 1); return { sink: sink * sink, u, a: (t < 1.2 ? Math.sin(t * 9) * 0.012 + 0.03 * clamp(t / 1.2, 0, 1) : 0.03) + 1.46 * Math.pow(u, 2.5) }; }
  const swingBy = (a, dx, up, base) => { const X = dx - PV.x, Y = -up; return [PV.x + X * Math.cos(a) - Y * Math.sin(a), base + X * Math.sin(a) + Y * Math.cos(a)]; };
  function topple(st, dt, live) {
    const c = st.c, q = tipAt(st), topF = S.floors - 1, rest = topF - st.gone, H1 = rest * TH, base = fy(st.gone) + (PB + 10 - fy(st.gone)) * q.sink; st.tip = Object.assign(q, { base }); if (q.u > S.jumpA - 0.02 && q.u < 1 && st.h.some(h => !h.off)) st.slow = 0.42;
    if (st.t >= 1.15 && st.t - dt < 1.15) { fxShake(0.8); Sfx.play('rfCrumble'); for (let k = 0; k < 7; k++) FX.dust(c.px + (k - 3) * 80, PB, 0, 9); Sfx.play('rfCreak'); }
    for (const h of st.h) { const p = G.players[h.id]; if (h.off) { if (h.toss) tossed(st, h, dt); continue; } const g = clamp(st.t / 0.7, 0, 1), P = swingBy(q.a, h.id ? 20 : -20, H1 + (h.id ? 96 : 160), base); h.x = h.fx + (c.px + P[0] - h.fx) * g; h.y = h.fy + (P[1] - h.fy) * g - Math.sin(g * Math.PI) * 40; h.air = false;
      if (live && p.pendingJump && q.u > 0.12) { if (q.u >= S.jumpA && q.u <= S.jumpB) { h.off = 1; st.stats.leaps++; Sfx.play('rfPerfect', 4); K.pop(st, h.x, h.y - 60, 'LEAP!', '#ffe07a', 34); throwTo(st, h, c.castle, c.castle.x0 + (h.id ? 150 : 230), { T: 1.2, up: 260 }); h.fly = true; } else if (st.clock - (h.miss || -9) > 0.7) { h.miss = st.clock; K.pop(st, h.x, h.y - 50, 'Not yet!', '#ffffff', 20); } } }
    if (q.u >= 1 && !st.crash) { st.crash = st.clock; fxShake(1); Cam.kick(0, 20); Sfx.play('rfBoom'); Sfx.play('rfCrumble'); for (let k = 0; k < 14; k++) FX.dust(c.px + 160 + k * 52, PB, 0, 9); FX.shards(c.px + 500, PB - 40, 46, ['#4a5a9a', '#c8402f', '#ffd98a', '#f0e6da'], 620); for (const h of st.h) if (!h.off) { h.off = 1; st.stats.whoops++; K.pop(st, h.x, h.y - 60, 'WAAAH!', PCOL[h.id], 30); throwTo(st, h, c.castle, c.castle.x0 + (h.id ? 150 : 230), { T: 1.2, up: 200 }); h.bounce = true; } }
    if (st.h.every(h => h.off && !h.toss) && st.crash) { to(st, 'go'); partTo(st, 5); for (const h of st.h) h.fly = false; }
  }
  /* ---------- the great lantern ---------- */
  function finale(st, dt) {
    const c = st.c, t = st.t, at = q => t >= q && t - dt < q; st.show = clamp((t - 0.6) / 2.4, 0, 1); for (const h of st.h) { const x1 = c.moon.x + (h.id ? -330 : -250), u = clamp((t - 0.9) / 1.2, 0, 1), dx = x1 - h.x; if (u > 0) { h.vx = clamp(dx * 5, -260, 260); h.x += h.vx * dt; if (Math.abs(dx) < 4) h.vx = 0; } h.y = top(c.last, h.x); h.air = false; h.face = t > 2.2 || u <= 0 ? 1 : -1; h.duck = false; }
    if (at(0.05)) { st.moonOn = st.clock; Sfx.play('rfWhoomp'); Lumen.flash('#fff2c0', 0.6); FX.ring(c.moon.x, c.moon.y - 232, 520, '#ffe6a8', 14, 0.9); Cam.punch(0.08); fxShake(0.4); K.pop(st, c.moon.x, c.moon.y - 430, 'WHOOOSH!', '#fff0b0', 52); } if (at(1)) Sfx.play('rfFanfare'); if (at(1.4) || at(2.2) || at(3) || at(3.6) || at(4.3)) { Sfx.play('rfBurst'); for (let i = 0; i < 3; i++) st.fw.push({ x: 120 + K.hash(t * 9 + i) * 720, y: 70 + K.hash(t * 5 + i * 3) * 150, t: 0.2 + i * 0.03, c: ['#ff6a4a', '#ffc24a', '#6ad0ff', '#ff7fb8', '#8af08a'][Math.floor(t * 3 + i) % 5], r: 130 }); } if (at(2.6)) K.confetti(st, c.moon.x - 290, c.moon.y - 240, 50);
    if (t > 5.4 && !st.cleared) { st.cleared = true; st.stats.time = G.time; G.level.goal = { x: c.moon.x - 290, y: c.moon.y - 60 }; levelClear(); }
  }
  function lightIt(st) { const c = st.c; if (st.state !== 'go' || st.part !== 5) return; for (const h of st.h) { const p = G.players[h.id]; if (h.on === c.last && !h.toss && Math.abs(h.x - c.moon.x) < 210 && p.pendingAct) { h.lit = st.clock; Sfx.play('rfHook', h.id); FX.sparks(h.x, h.y - 40, 8, '#ffd98a', -1.57, 1, 200); } } if (st.h.every(h => st.clock - (h.lit || -9) < 1.2)) { to(st, 'end'); } }

  function light(st, q) { q.lit = st.clock; st.lit++; st.combo = st.clock - (st.lastL || -9) < 0.6 ? Math.min(12, (st.combo || 0) + 1) : 0; st.lastL = st.clock; Sfx.play('rfLamp', st.combo); FX.glint(q.x, q.y, '#fff2c0'); if (st.lit % 12 === 0) { st.fw.push({ x: clamp(Cam.sx(q.x) + 60, 80, W - 80), y: 90 + K.hash(st.lit) * 110, t: 0.05, c: ['#ff6a4a', '#ffc24a', '#6ad0ff', '#ff7fb8', '#8af08a'][st.lit / 12 % 5], r: 110 }); Sfx.play('rfBurst'); } }
  function take(st) { lightIt(st); for (const q of st.c.lamps) if (!q.lit) for (const h of st.h) if (Math.abs(q.x - h.x) < 36 && Math.abs(q.y - h.y + 17) < 40) { light(st, q); break; } }
  function mirror(st) { for (const h of st.h) { const p = G.players[h.id], sky = st.state === 'fly' || st.state === 'float' || st.state === 'tower' || st.state === 'topple'; p.x = h.x - PW / 2; p.y = (sky ? h.y : h.toss || h.seat ? (h.on ? h.on.y : Y0) - 40 : Math.min(h.y, (h.on ? h.on.y : Y0) + 40)) - PH; p.vx = h.vx; p.vy = h.air && !h.rope ? h.vy : 0; p.alive = true; p.grounded = !h.air; p.stun = 0; p.face = h.face; } }

  /* ---------- what to do now ---------- */
  function plan(st, id) {
    const h = st.h[id], o = st.h[1 - id], c = st.c, out = { dir: 0, jump: false, duck: false, act: false, tap: false, say: null }; if (h.toss && st.state !== 'topple') return out;
    if (st.state === 'go') {
      if (h.rope) { const q = h.rope, end = q.k !== 'kite' || q.t > q.T - 0.12; out.dir = 1; out.act = !(end && h.a > S.relA + 0.1 && h.w > 0); if (!out.act) out.say = ['act', 'Let go!', 'let']; else if (st.did.hook < 4) out.say = ['act', 'Hold on...', 'let']; return out; }
      const r = h.on, q = pick(st, Object.assign({}, h, { face: 1 })); if (h.seat) return out;
      if (h.air) { out.dir = 1; const n = roofs(st).find(w => w.x1 > h.x + 10), over = n && n.x0 < h.x + 30; if (over && h.x > n.x0 + 60) out.dir = h.vx > 330 ? 0 : 1; if (q && (h.vy > -230 || q.x - h.x < 150)) { out.act = true; if ((st.did.hook || 0) < 8) out.say = ['act', 'Hook!', 'hook']; } else if (q && (st.did.hook || 0) < 8) out.say = ['act', 'Hook!', 'hook']; else out.up = h.vy < 0; return out; }
      if (st.part === 1 && r === c.bell.r) { const d = c.bell.x + (id ? -58 : 48) - h.x; if (Math.abs(d) > 30) out.dir = Math.sign(d); else { out.tap = true; } if (Math.abs(d) < 150) out.say = ['act', 'Sit on the log!', 'log']; return out; }
      if (st.part === 5 && r === c.last) { const d = c.moon.x + (id ? -110 : 110) - h.x; if (Math.abs(d) > 26) out.dir = Math.sign(d); else if (Math.abs(o.x - c.moon.x) < 200 && o.on === r) out.tap = true; if (Math.abs(h.x - c.moon.x) < 200) out.say = ['act', 'Light it together!', 'moon']; for (const w of c.obs) if (w.r === r && !w.duck && Math.abs(w.x - h.x) < 60) out.jump = true; return out; }
      const chase = !!st.blast, dist = r.x1 - h.x, v = Math.max(120, h.vx); if (!chase && h.x - o.x > 260 && !o.toss && (o.x < r.x0 - 30 || h.x - o.x > 420)) { if (dist > 60 || h.x - o.x > 330) return out; }
      out.dir = 1; const u = (h.x - r.x0) / r.w; if (r.k === 'slide' && u > 0.05 && u < 0.66) { out.duck = true; if ((st.did.slide || 0) < 1) out.say = ['down', 'Slide!', 'slide']; }
      for (const w of c.obs) { const d = w.x - h.x; if (w['t' + id] || w.r !== r) continue; if (w.duck && d > -62 && d < 74 + v * 0.1) { out.duck = true; out.say = ['down', 'Slide under!', 'duck']; } if (!w.duck && d > 6 && d < 34 + v * 0.13) { out.jump = true; if (st.part < 1) out.say = ['jump', 'Hop!', 'hop']; } }
      if (dist < 16 + v * 0.045) { const hk = c.hooks.filter(w => w.x > r.x1 && w.x < r.x1 + 330 && (w.id === null || w.id === id)); if (hk.length && !hk.some(ready)) { out.dir = 0; return out; } out.jump = true; } else if (dist < 190 && r.i < 2) out.say = ['jump', 'Jump!', 'gap']; if (st.clock < 5 && r.i === 0 && !out.say) out.say = ['right', 'This way', 'go']; return out;
    }
    if (st.state === 'bell') { const L = st.log; if (L.done) return out; out.dir = Math.abs(L.w) < 0.12 ? (L.a > 0 ? -1 : 1) : Math.sign(L.w); out.say = [out.dir > 0 ? 'right' : 'left', out.dir > 0 ? 'Lean!' : 'Lean back!', 'lean']; return out; }
    if (st.state === 'fly') { const t = st.t - 1.1, k = Math.round((t - 0.9 + 0.18) / 0.6); if (t < 0.2 || k > 8) return out; const want = [150, -150][Math.max(0, k) & 1] + 0, d = want - st.rk.x; if (Math.abs(d) > 26) out.dir = Math.sign(d); out.say = [out.dir < 0 ? 'left' : 'right', 'Steer!', 'steer']; return out; }
    if (st.state === 'tower') { if (h.zip || h.fl >= S.floors - 1) return out; const s = side(h.fl), d = c.px + s * fw(h.fl) * 0.5 - h.x; if (Math.abs(d) > 84) { out.dir = Math.sign(d); out.say = [s > 0 ? 'right' : 'left', 'To the corner!', 'corner']; } else { out.tap = true; out.say = ['act', 'Hook up!', 'up']; } return out; }
    if (st.state === 'topple') { if (h.off) return out; const u = st.tip ? st.tip.u : 0; if (u > S.jumpA + 0.06) { out.jump = true; } if (u >= S.jumpA) out.say = ['jump', 'JUMP!', 'leap']; return out; }
    return out;
  }

  /* ---------- drawing ---------- */
  const put = (sp, x, y, k = 1, r = 0, kx = 1) => { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); ctx.scale(k * kx, k); blitSprite(sp, 0, 0); ctx.restore(); };
  const roofPic = r => (r.k === 'gate' ? ROOF.gate() : r.k === 'boat' ? ROOF.boat(r.v) : ROOF.house({ k: r.k, w: r.w, h: r.h, part: r.part, v: r.v % 6 }));
  // the pictures are painted one a frame ahead of the heroes, so nothing stutters when a new house comes into view
  function warm(st) {
    if (!st.todo) { const c = st.c, seen = {}; st.todo = []; const add = (k, fn, x) => { if (!seen[k]) { seen[k] = 1; st.todo.push({ fn, x }); } }; for (const r of c.roofs) add([r.k, r.w, r.h, r.part, r.v % 6].join(), () => roofPic(r), r.x0); for (let p = 0; p < 4; p++) add('front' + p, () => ROOF.front(p), c.x[p]); for (const q of c.hooks) add(q.k + q.id + q.v % 4, () => (q.k === 'mast' ? ROOF.mast(q.v) : q.k === 'cedar' ? ROOF.cedar() : q.k === 'kite' ? ROOF.kite(q.id) : ROOF.rocket(q.v)), q.x); add('belf', () => { ROOF.belfry(true); ROOF.belfry(false); }, c.bell.x); add('bell', () => { ROOF.bell(); ROOF.log(); ROOF.monk(false); ROOF.monk(true); }, c.bell.x); add('big', () => ROOF.bigRocket(), c.rocket.x); add('front4', () => ROOF.front(4), c.rocket.x); for (let i = 0; i < S.floors; i++) add('tier' + i, () => ROOF.tier(i, fw(i)), c.rocket.x + i); add('spire', () => ROOF.spire(), c.rocket.x + 20); add('moon', () => { ROOF.moon(false); ROOF.moon(true); }, c.moon.x); st.todo.sort((a, b) => b.x - a.x); }
    if (st.todo.length && (st.wait = (st.wait || 0) + 1) % 3 === 0) st.todo.pop().fn();
  }
  function backdrop(st) {
    const V = Cam.view(), t = reduceMotion ? 0 : G.clock, up = st.part >= 4 && st.state !== 'fly', sy = up ? (PB + 60 - V.y) * (H / V.h) - 470 : (Y0 - V.y) * (H / V.h) - 330;
    const show = (name, a, fy) => { if (a <= 0) return; const b = Backdrop.get(name), camX = V.x; ctx.globalAlpha = a; ctx.drawImage(b.sky, 0, 0, W, H); if (b.S.liveSky && a === 1) { ctx.save(); b.S.liveSky(t); ctx.restore(); } for (const q of b.clouds) ctx.drawImage(q.cv, ((q.x - camX * q.par - t * (b.S.clouds.speed || 4)) % 1300 + 1300) % 1300 - 200, q.y - q.h * 0.9 + fy * 0.04, q.w, q.h);
      if (a === 1) for (const f of st.fw) NJA.firework(f.t, f.x, f.y, f.r, f.c, Math.round(f.x)); b.layers.forEach((q, k) => { const w = q.w, s = 1.06 + q.L.par * 0.2, dy = clamp(fy, -90, 1400) * q.L.par * 1.25, ox = -(((camX * q.L.par) % w) + w) % w, X0 = ox * s; for (let x = X0; x < W; x += w * s) if (x + w * s > 0) ctx.drawImage(q.cv, x, H - H * s + dy + 14, w * s + 0.6, H * s); if (b.S.live && a === 1) { ctx.save(); b.S.live(t, k, (x, y) => { let X = X0 + (((x % w) + w) % w) * s; if (X > W + 160) X -= w * s; return { x: X, y: H - H * s + dy + 14 + y * s, s, on: X > -160 && X < W + 160 }; }); ctx.restore(); } }); ctx.globalAlpha = 1; };
    G.camX = V.x; const name = PARTS[Math.max(0, st.part)].scene, f1 = clamp(sy, -80, 1400); if (st.was && st.mix < 1) { show(st.was, 1, st.part === 4 ? (Y0 - V.y) * (H / V.h) - 330 : f1); show(name, st.mix, up ? f1 : st.part === 4 ? 0 : f1); } else show(name, 1, st.part === 4 && !up ? 0 : f1);
  }
  const he = (h, x, y, o = {}) => NJA.hero(h.id, x, y, Object.assign({ s: 1.32, face: h.face, vx: h.vx, vy: h.vy, grounded: !h.air, tails: clamp(0.25 + Math.abs(h.vx) / 480, 0, 1) }, o));
  function rope(id, x0, y0, x1, y1, slack = 0) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + slack; ctx.lineCap = 'round'; for (const [w, c] of [[5, id ? '#17305f' : '#6a1f10'], [2.6, id ? '#a8d4ff' : '#ffc89a']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); } }
  const claw = (id, x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = '#2a2f56'; ctx.lineWidth = 6; ctx.lineCap = 'round'; const p = () => { ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -2); ctx.moveTo(-9, 2); ctx.quadraticCurveTo(-8, -10, 0, -9); ctx.quadraticCurveTo(8, -10, 9, 2); ctx.stroke(); }; p(); ctx.strokeStyle = '#dfe6f4'; ctx.lineWidth = 3; p(); ctx.restore(); };
  function man(st, h, t) {
    let x = h.x, y = h.y + 2; const o = {}; if (t - h.soot < 3) o.mood = 'dizzy';
    if (h.toss) { const u = h.toss.t / h.toss.T; o.rot = h.face * u * TAU * (h.fly ? 2 : 1); o.mood = h.bounce ? 'scared' : 'wow'; o.grounded = false; o.hands = [[-13, -30], [13, -30]]; return he(h, x, y, o); }
    if (st.state === 'fly') { return he(h, x, y, { grounded: false, pose: 'hang', vx: 0, vy: 0, mood: 'wow', tails: 1, rot: (st.push ? st.push[h.id] : 0) * 0.3 + Math.sin(t * 9 + h.id) * 0.05 }); }
    if (st.state === 'float') { const s = Math.sin(st.t * 3 + h.id) * 0.16; put(ROOF.parasol(h.id), x + Math.sin(s) * 10, y - 66, 0.8, s); return he(h, x, y, { grounded: false, pose: 'hang', vx: 0, vy: 0, rot: s, mood: 'happy', tails: 0.6 }); }
    if (h.seat && st.part === 1) { const g = clamp((t - h.on2) / 0.3, 0, 1); if (g < 1) { x = h.fx + (x - h.fx) * g; y = h.fy + (y - h.fy) * g - Math.sin(g * Math.PI) * 60; } const d = st.push ? st.push[h.id] : 0; return he(h, x, y, { pose: g < 1 ? undefined : 'sit', grounded: g >= 1, rot: st.log.a * -0.6 + d * 0.32, vx: 0, vy: 0, mood: st.log.w > 1.2 ? 'wow' : 'grit', hands: [[-12, -22], [12, -22]], tails: Math.min(1, Math.abs(st.log.w) * 0.5) }); }
    if (h.seat) return he(h, h.fx + (x - h.fx) * clamp((t - h.on2) / 0.3, 0, 1), h.fy + (y - h.fy) * clamp((t - h.on2) / 0.3, 0, 1), { pose: 'hang', grounded: false, vx: 0, vy: 0, mood: 'wow' });
    if (st.state === 'topple' && !h.off) { const g = clamp(st.t / 0.7, 0, 1); return he(h, x, y, { pose: g < 1 ? undefined : 'hang', grounded: false, rot: g < 1 ? 0 : (st.tip ? st.tip.a * 0.75 : 0), vx: 0, vy: 0, mood: 'scared', face: 1, tails: st.tip ? 0.3 + st.tip.u * 0.7 : 0.3 }); }
    if (h.zip) { const z = h.zip, i = z.to; rope(h.id, x, y - 34, st.c.px + z.s * fw(i) * 0.5, z.y1 + 24); claw(h.id, st.c.px + z.s * fw(i) * 0.5, z.y1 + 20, 0.3 * z.s); return he(h, x, y, { pose: 'hang', grounded: false, vx: 0, vy: -300, rot: z.s * 0.3, mood: 'fierce', tails: 0.8 }); }
    if (h.rope) { const q = h.rope, a = h.a, cx = x, cy = y - 19, hx = cx - Math.sin(a) * 27, hy = cy - Math.cos(a) * 27, age = t - h.t0; rope(h.id, hx, hy, q.x, q.y, age < 0.15 ? 26 * (1 - age / 0.15) : 0); claw(h.id, q.x, q.y, -a); he(h, x, y, { grounded: false, pose: 'hang', vx: 0, vy: 0, rot: -a, mood: h.w * h.face > 1.6 ? 'wow' : 'happy', tails: clamp(Math.abs(h.w) * 0.36, 0.2, 1), face: h.w >= 0 ? 1 : -1 }); return; }
    if (st.state === 'end') { const up = st.t > 2.4; return he(h, x, y, up ? { pose: 'cheer', mood: 'joy', vx: 0 } : { mood: 'wow', vx: h.vx, gaze: [4, -8] }); }
    if (h.trip > 0) { const q = st.c.obs.find(w => w.k === 'wash' && w['t' + h.id] && t - w.hit < 1); he(h, x, y, { mood: 'dizzy', rot: h.face * 0.35 * Math.sin(h.trip / S.trip * Math.PI) }); if (q) { ctx.fillStyle = '#d8506a'; ctx.beginPath(); ctx.ellipse(x, y - 38, 19, 12, 0.2, 0, TAU); ctx.fill(); } return; }
    if (!h.air) { const m = h.on && st.state === 'go' ? Math.atan(slopeOf(h.on, h.x)) : 0; if (h.duck) { const slide = Math.abs(h.vx) > 140; return he(h, x, y, { pose: slide ? 'sit' : 'crouch', rot: m - (slide ? h.face * 0.28 : 0), vx: slide ? 0 : h.vx, mood: slide ? 'wow' : undefined, hands: slide ? [[-15, -24], [12, -28]] : undefined }); } return he(h, x, y, { rot: m * 0.55 }); }
    if (h.spin && t - h.spinT < 0.42) { o.rot = (t - h.spinT) / 0.42 * TAU * h.face; o.mood = 'joy'; } if (h.act && st.state === 'go') { o.hands = h.face > 0 ? [[-9, -12], [13, -40]] : [[-13, -40], [9, -12]]; } he(h, x, y, o);
  }
  function lamps(st, V, t) {
    let n = 0; for (const q of st.c.lamps) { if (q.x < V.x - 60 || q.x > V.x + V.w + 60) continue; const u = q.lit ? st.clock - q.lit : 0; if (q.lit && u > 11) continue; const y = q.y + Math.sin(t * 1.7 + q.i * 1.9) * 4 - (q.lit ? 60 * Math.max(0, u - 0.15) + 7 * u * u * 0.5 : 0), x = q.x + (q.lit ? Math.sin(t * 0.8 + q.i) * 14 * Math.min(1, u) : 0); if (y < V.y - 50 || y > V.y + V.h + 40) continue; const pop = q.lit ? 1 + 0.5 * Math.max(0, 1 - u * 4) : 1; if (q.lit) { ctx.globalAlpha = Math.min(1, (11 - u) / 2); if (n++ < 12) Lumen.lamp(x, y, 90, ROOF.TINT[q.i % 5], 0.4); NJA.glow(ctx, x, y, 34, '#ffb05a', 0.34 * Math.min(1, u * 3)); } put(ROOF.lamp(!!q.lit, q.i), x, y, 0.95 * pop, Math.sin(t * 1.3 + q.i) * 0.09); ctx.globalAlpha = 1; }
  }
  const POST = '#ffcf7a';
  function hookPic(st, q, t) {
    const near = st.h.filter(h => st.target[h.id] === q), sway = Math.sin(t * 1.4 + q.i) * 0.05 + st.h.reduce((s, h) => s - (h.rope === q ? h.a * 0.25 : 0), 0);
    if (q.k === 'kite') { const tilt = q.ph === 'go' ? 0.16 : Math.sin(t * 1.6 + q.i) * 0.08; put(ROOF.kite(q.id), q.x, q.y - 34, 0.9, tilt); ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 4; circle(q.x, q.y, 8); ctx.stroke(); }
    else if (q.k === 'rocket') { if (q.ph !== 'rack') { put(ROOF.rocket(q.v), q.x + (q.ph === 'hover' ? Math.sin(t * 47) * 1.2 : 0), q.y + 36, 1.15); const g = 1 + 0.3 * Math.sin(t * 40); NJA.glow(ctx, q.x, q.y + 118, 50 * g, '#ffb04a', 0.8); ctx.fillStyle = '#fff2b0'; ctx.beginPath(); ctx.moveTo(q.x - 9, q.y + 90); ctx.lineTo(q.x + 9, q.y + 90); ctx.lineTo(q.x, q.y + 118 + 14 * g); ctx.fill(); Lumen.lamp(q.x, q.y + 110, 240, '#ffa04a', 0.9); if (Math.floor(t * 60) % 2 === 0) FX.sparks(q.x, q.y + 116, 1, '#ffd24a', 1.57, 0.5, 260); } }
    else { put(ROOF.big(!!q.lit, ['#ff7a4a', '#ffb03a', '#ff5a6a'][q.v % 3]), q.x, q.y, 0.8, sway); if (q.lit) Lumen.lamp(q.x, q.y + 46, 250, '#ff9a5a', 0.75); }
    near.forEach((h, i) => { const r = 24 + i * 9 + Math.sin(t * 8) * 2; ctx.strokeStyle = 'rgba(20,14,40,0.6)'; ctx.lineWidth = 7; circle(q.x, q.y, r); ctx.stroke(); ctx.strokeStyle = PCOL[h.id]; ctx.lineWidth = 4; ctx.setLineDash([12, 7]); ctx.lineDashOffset = -t * 40; circle(q.x, q.y, r); ctx.stroke(); ctx.setLineDash([]); });
  }
  function obsPic(q, t) { if (q.r.gone) return; const y = top(q.r, q.x) + 3, s = q.hit === undefined ? 9 : t - q.hit, sh = Math.max(0, 1 - s * 2); if (q.k === 'cat') NJA.cat(q.x, y, 0.95, { sit: s > 0.8, face: -1, walk: s < 0.8 ? t * 20 : 0, paw: s < 0.8 ? 1 : 0 }); else put(q.k === 'wash' ? ROOF.washing(q.i) : q.k === 'fish' ? ROOF.fish() : q.k === 'keg' ? ROOF.keg() : ROOF.beam(), q.x, y, 1, Math.sin(t * 40) * 0.1 * sh); }
  function pagoda(st, V, t) {
    const c = st.c, F = S.floors, topF = F - 1; if (V.x > c.px + 1100 && V.x < 1e8 && st.part < 4) return; if (Math.abs(V.x + V.w / 2 - c.px) > 2400) return; const tip = st.state === 'topple' || st.crash ? st.tip : null, sh = st.state === 'tower' ? (st.shake || 0) * Math.sin(t * 46) * 3.4 : 0;
    // rubble of the fallen floors
    for (const d of st.drops) { const u = st.clock - d.t; if (u < 2.4) { const s = d.i & 1 ? 1 : -1; ctx.save(); ctx.globalAlpha = clamp(2.4 - u, 0, 1); ctx.translate(c.px + s * u * 60, fy(d.i) + 540 * u * u * 0.6); ctx.rotate(s * u * 0.3); blitSprite(ROOF.tier(d.i, fw(d.i)), 0, 0); ctx.restore(); } }
    const from = st.gone || 0, paint = base => { for (let i = topF; i >= from; i--) { if (i === topF) blitSprite(ROOF.spire(), 0, base - (i - from) * TH - 112); blitSprite(ROOF.tier(i, fw(i)), (i - from) * sh * 0.4, base - (i - from) * TH); } };
    if (tip) { if (st.crash && st.clock - st.crash > 3) return; ctx.save(); ctx.translate(c.px + PV.x, tip.base); ctx.rotate(tip.a); ctx.translate(-PV.x, 0); if (st.crash) ctx.globalAlpha = clamp(3 - (st.clock - st.crash), 0, 1); paint(0); ctx.restore(); } else { ctx.save(); ctx.translate(c.px + sh, 0); paint(fy(from)); ctx.restore(); }
    if (!tip) for (let i = from; i < topF; i++) { const s = side(i), X = c.px + s * fw(i) * 0.5, y = fy(i + 1) + 26, on = st.h.filter(h => h.fl === i && !h.zip); NJA.lamp(X, y, 24, '#ffb84a', 1, Math.sin(t * 2 + i) * 0.1); if (st.state === 'tower' && on.length) on.forEach((h, k) => { ctx.strokeStyle = PCOL[h.id]; ctx.lineWidth = 4; ctx.setLineDash([12, 7]); ctx.lineDashOffset = -t * 40; circle(X, y - 2, 24 + k * 9 + Math.sin(t * 8) * 2); ctx.stroke(); ctx.setLineDash([]); }); }
  }
  function belfry(st, V, t) {
    const b = st.c.bell; if (Math.abs(V.x + V.w / 2 - b.x) > 1500) return; const X = b.x + 200, L = st.log, ring = L.ring ? st.clock - L.ring : 9, sw = Math.sin(ring * 9) * 0.13 * Math.exp(-ring * 0.9) * (L.done ? 1.6 : 0.7); blitSprite(ROOF.belfry(true), X, b.y); NJA.lamp(X - 280, b.y - 300, 34, '#ffb84a', 1, 0.05); NJA.lamp(X + 288, b.y - 300, 34, '#ffb84a', 1, -0.05);
    put(ROOF.bell(), b.x + 330, b.y - 296, 1, sw); const lx = b.x + Math.sin(L.a) * S.logL, ly = b.y - 312 + Math.cos(L.a) * S.logL; for (const d of [-104, 96]) { ctx.strokeStyle = '#4a2f2a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(b.x + d, b.y - 312); ctx.lineTo(lx + d, ly - 20); ctx.stroke(); ctx.strokeStyle = '#e8d8a8'; ctx.lineWidth = 4; ctx.stroke(); } blitSprite(ROOF.log(), lx, ly);
    for (const h of st.h) if (h.seat) man(st, h, t); blitSprite(ROOF.belfry(false), X, b.y); const awake = L.hits > 0; put(ROOF.monk(awake), b.x + 590, b.y - (awake ? Math.max(0, Math.sin(t * 9)) * 8 : 0), 0.82 * (awake ? 1 : 1 + Math.sin(t * 2) * 0.02)); if (!awake) for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - u; text('z', b.x + 610 + u * 26 + i * 4, b.y - 90 - u * 50, 14 + u * 12, '#fff'); ctx.globalAlpha = 1; } else if (L.done) K0(b, t);
  }
  const K0 = (b, t) => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(b.x + 590 + s * 30, b.y - 66, 8 + i * 7 + Math.sin(t * 30) * 2, s > 0 ? -0.6 : 2.54, s > 0 ? 0.6 : 3.74); ctx.stroke(); } };
  function bigRocket(st, V, t) {
    const c = st.c, r = c.rocket; if (st.part < 3 || st.state === 'float' || st.state === 'tower' || st.state === 'topple' || st.part === 5) return; const f = st.state === 'fly', [x, y] = f ? rocketAt(st) : [r.x, r.y - 70]; if (Math.abs(V.x + V.w / 2 - x) > 1200) return; const go = f && st.t > 1.1, a = f ? st.rk.v * 0.0011 : 0;
    if (go) { const g = 1 + 0.2 * Math.sin(t * 50); NJA.glow(ctx, x, y + 190, 190 * g, '#ffa04a', 0.9); ctx.save(); ctx.translate(x, y + 160); ctx.rotate(a); for (const [w, l, cl] of [[46, 190, '#ff7a2a'], [32, 140, '#ffc24a'], [17, 86, '#fffbe0']]) { ctx.fillStyle = cl; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(-w * 0.8, l * 0.5 * g, Math.sin(t * 40) * 6, l * g); ctx.quadraticCurveTo(w * 0.8, l * 0.5 * g, w, 0); ctx.fill(); } ctx.restore(); Lumen.lamp(x, y + 220, 520, '#ffa04a', 1.2); } else { Brush.beam(ctx, x - 80, r.y, x - 60, r.y - 250, 12, '#6a4038', 1); Brush.beam(ctx, x + 80, r.y, x + 60, r.y - 250, 12, '#6a4038', 2); if (f) FX.sparks(x + 40, y + 160, 2, '#ffd24a', null, 0, 200); }
    ctx.save(); ctx.translate(x + (f && !go ? Math.sin(t * 60) * 3 : 0), y); ctx.rotate(a); for (const s of [-1, 1]) { ctx.strokeStyle = '#3a1a14'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(s * 50, -30); ctx.lineTo(s * 78, -4); ctx.stroke(); ctx.strokeStyle = '#e8d8a8'; ctx.lineWidth = 4; ctx.stroke(); } blitSprite(ROOF.bigRocket(), 0, 0); ctx.restore();
  }
  function wall(st, V, t) { // the fire behind them
    const b = st.blast; if (!b || b.t < 1.5) return; const x = b.x; if (x < V.x - 300) return; ctx.save(); const g = ctx.createLinearGradient(x - 520, 0, x + 60, 0); g.addColorStop(0, 'rgba(255,120,50,0.55)'); g.addColorStop(0.7, 'rgba(255,170,80,0.5)'); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(V.x - 20, V.y - 20, x + 60 - V.x + 20, V.h + 40); for (let i = 0; i < 26; i++) { const u = (t * (1.1 + (i % 4) * 0.2) + i * 0.171) % 1, X = x - 20 - (i % 6) * 44 + Math.sin(i * 7) * 30 + u * 40, Y = Y0 + 190 - ((i * 67) % 560) - u * 90, r = 40 + (i % 5) * 16; ctx.globalAlpha = 0.75 * Math.sin(u * Math.PI); ctx.drawImage(softPuff(['#ff8a3a', '#ffd06a', '#5a2a30', '#ff5a3a'][i % 4]), X - r, Y - r, r * 2, r * 2); } ctx.restore(); Lumen.lamp(x, Y0 - 60, 520, '#ff9a4a', 1.1); if (Math.floor(t * 30) % 3 === 0) FX.sparks(x, Y0 - 200 + K.hash(t * 31) * 300, 3, ['#ffd24a', '#ff7fb8', '#6ad0ff', '#8af08a'][Math.floor(t * 9) % 4], 0, 1, 420);
  }
  const FRONT = [[0, 1], [1, 2], [2, 3], [3, 9]];
  function ground(st, V) { // the street, the garden, the river and the yard below
    const c = st.c, ends = [c.x[1] + 75, c.x[2] + 75, c.x[3] + 75, c.rocket.x + 2600], y = Y0 + 268; if (V.y + V.h < y - 100) return; for (let p = 0; p < 4; p++) { const a = p ? ends[p - 1] : -400, b = ends[p]; if (b < V.x || a > V.x + V.w) continue; ctx.save(); ctx.beginPath(); ctx.rect(a, y - 100, b - a, 600); ctx.clip(); for (let i = Math.floor((Math.max(a, V.x) - a) / ROOF.FW); a + i * ROOF.FW < Math.min(b, V.x + V.w); i++) blitSprite(ROOF.front(p), a + i * ROOF.FW, y); ctx.restore(); }
    for (let p = 0; p < 3; p++) if (ends[p] > V.x - 260 && ends[p] < V.x + V.w + 260) blitSprite(ROOF.seam(p), ends[p], y + 12);
  }
  function draw(st) {
    const V = Cam.view(), t = st.clock, c = st.c, see = (x, m = 200) => x > V.x - m && x < V.x + V.w + m; warm(st); st.target = st.h.map(h => (st.state === 'go' && !h.rope && !h.toss && !h.seat && (h.air || h.on.x1 - h.x < 260) ? pick(st, Object.assign({}, h, { face: h.face || 1 })) : null)); if (st.crash && st.part < 5 || st.part === 5) c.crash = true;
    for (const q of c.hooks) if (see(q.x, 400)) { if (q.k === 'mast') blitSprite(ROOF.mast(q.v), q.x, q.y - 4); else if (q.k === 'cedar') blitSprite(ROOF.cedar(), q.x, q.y); }
    if (st.part >= 4 || st.state === 'fly') pagoda(st, V, t);
    for (const r of c.roofs) { if (r.x1 < V.x - 120 || r.x0 > V.x + V.w + 120) continue; if (r.gone) { const u = st.clock - r.gone; if (u < 0 || u > 1.6) { if (u < 0) blitSprite(roofPic(r), r.x0, r.y); continue; } ctx.save(); ctx.globalAlpha = clamp(1.6 - u, 0, 1); ctx.translate(r.x0 + r.w / 2, r.y + 420 * u * u); ctx.rotate((r.i & 1 ? 1 : -1) * u * 0.16); blitSprite(roofPic(r), -r.w / 2, 0); ctx.restore(); continue; } if (r.k === 'gate') put(ROOF.gate(), r.x0 + r.w / 2, r.y); else if (r.k === 'boat') put(ROOF.boat(r.v), r.x0 + r.w / 2, r.y + 106 + Math.sin(t * 1.6 + r.i) * 2, r.w / 176); else blitSprite(roofPic(r), r.x0, r.y); }
    if (st.part >= 3) for (let i = -4; i < 4; i++) { const x = c.castle.x0 - 1200 + i * ROOF.FW; if (see(x + 750, 900) && V.y < PB + 500) blitSprite(ROOF.front(4), x, PB + 210); } ground(st, V);
    for (const q of c.obs) if (see(q.x)) obsPic(q, t); if (see(c.moon.x, 420)) { const on = !!st.moonOn, u = on ? st.clock - st.moonOn : 0; if (on) NJA.glow(ctx, c.moon.x, c.moon.y - 232, 330 + 60 * Math.max(0, 1 - u), '#ffe6a8', 0.75); blitSprite(ROOF.moon(on), c.moon.x, c.moon.y); if (on) Lumen.lamp(c.moon.x, c.moon.y - 232, 760, '#ffe6a8', 1.2); }
    belfry(st, V, t); bigRocket(st, V, t); for (const q of c.hooks) if (see(q.x) && q.k !== 'cedarx') hookPic(st, q, t); lamps(st, V, t); wall(st, V, t);
    for (const h of st.h) if (!(h.seat && st.part === 1)) man(st, h, t);
    if (st.state === 'tower' && st.gone < S.floors - 1) { const y = fy(st.gone) + 40; for (let i = 0; i < 12; i++) { const u = (t * 0.6 + i / 12) % 1, x = c.px - 360 + i * 66; ctx.globalAlpha = 0.6 * (1 - u); ctx.drawImage(softPuff('#c8b8d8'), x - 70, y - 40 - u * 70, 140, 110); } ctx.globalAlpha = 1; }
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    { const lg = hudBig(), fs = lg ? 20 : 14, s = fmtTime(G.time); ctx.font = K.FONT(fs); const w = ctx.measureText(s).width + 28, h = lg ? 40 : 28; pill(W - HUD.right, 12, w, h, 'right'); text(s, W - HUD.right - 14, 12 + h / 2 + 0.5, fs, st.waiting ? '#aab' : C.paper, 'right', 'body'); }
    HUD.count(0, (c, x, y) => { c.save(); c.translate(x, y); c.scale(0.62, 0.62); blitSprite(ROOF.lamp(true, 0), 0, 0); c.restore(); }, st.lit, st.total);
    if (st.waiting) K.drawMsg(st, { text: K.BREAK, col: '#ffffff', t: 1, life: 2 }, W - 150); else K.drawMsg(st, st.msg, W - 150);
    if (st.state === 'topple' && st.tip && st.tip.u > S.jumpA - 0.02 && st.tip.u < 1) bigText('JUMP!', W / 2, 150, 60 + Math.sin(G.clock * 20) * 5, '#ffe07a');
    if (G.introT > 0 || st.waiting) return; for (const id of [0, 1]) { const pl = plan(st, id), h = st.h[id]; if (!pl.say) continue; const [w, s, key] = pl.say; if (st.state === 'tower' && h.fl > 2) continue; const o = st.h[1 - id], close = Math.abs(o.x - h.x) < 130 && Math.abs(o.y - h.y) < 90, side = close ? (h.x < o.x || (h.x === o.x && !id) ? -50 : 50) : 0; HUD.prompt(id, w, s, { at: [h.x + side, h.y - 52] }); }
  }

  MODES.roofrun = {
    S, plan, start, build, test: { Y0, PB, top, pick },
    medals: { bronze: 'Light the great lantern', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'whoops', gold: 5, silver: 14, text: n => `At most ${n} whoops`, gap: (v, n) => { const d = Math.max(1, Math.ceil(v - n)); return `${d} fewer whoops`; } },
      { key: 'lamps', gold: 0.7, silver: 0.45, more: true, pct: true, word: 'the sky lanterns' },
    ] },
    medalValues() { const st = G.mst, s = st.stats; return s ? { whoops: s.whoops, lamps: st.lit / (st.total || 1) } : {}; },
    setup(st, L) {
      st.stats = { whoops: 0, hooks: 0, perfect: 0, phew: 0, bumps: 0, zips: 0, helps: 0, team: 0, bell: 0, leaps: 0 }; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); start(st); const X = this.testX;
      if (X) { const c = st.c; if (X === 'tower' || X === 'topple' || X === 'castle' || X === 'fly') { st.part = 3; partTo(st, X === 'castle' ? 5 : X === 'fly' ? 3 : 4); if (X === 'castle') st.h.forEach(h => { h.on = c.castle; h.x = c.castle.x0 + 120 + h.id * 50; h.y = top(h.on, h.x); }); else if (X === 'fly') { st.part = 3; st.h.forEach(h => { h.on = c.rocket.r; h.x = c.rocket.r.x0 + 100 + h.id * 50; h.y = top(h.on, h.x); }); } else { to(st, 'float'); st.h.forEach(h => { h.fx = c.px - 400; h.fy = PB - 500; }); } } else { const r = c.roofs.find(q => q.x1 > X); st.h.forEach(h => { h.on = r; h.x = r.x0 + 60 + h.id * 50; h.y = top(r, h.x); }); } mirror(st); }
    },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; if (!st.h) return false; backdrop(st); return true; },
    draw() { const st = G.mst; if (!st.h) return; const p = Math.max(0, st.part); Lumen.look({ day: [0.9, 0.86, 0.94, 0.88, 0.94, 0.96][p] + 0.06 * ROOF.lit, dayCol: ['#e0e4ff', '#d8fff0', '#ffe8f0', '#ffe4d4', '#e4e8ff', '#e8eaff'][p], sun: [[706, 138], [250, 128], [560, 214], [200, 110], [480, 220], [480, 220]][p], sunCol: '#fff4dc', rays: 0.12, haze: 0.05, mist: p === 1 ? 0.12 : 0, mistCol: '#a8dcc0', shadowTint: '#141040', deep: 0.25 }); draw(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.h) return; K.drawParts(st, 0); for (const q of st.pops) { const a = clamp((1.4 - q.t) / 0.3, 0, 1); ctx.globalAlpha = a; bigText(q.s, q.x, q.y - q.t * 30, q.size, q.col, 1 + 0.25 * Math.max(0, 1 - q.t / 0.15)); ctx.globalAlpha = 1; } },
    hud() { const st = G.mst; if (st.h) hud(st); },
    stats() { const st = G.mst, s = st.stats; if (!s) return []; const out = [{ label: 'Sky lanterns', value: st.lit + ' of ' + st.total }, { label: 'Whoops', value: String(s.whoops) }, { label: 'Perfect swings', value: s.perfect + ' of ' + s.hooks }]; if (s.team) out.push({ label: 'Swings together', value: String(s.team) }); out.push(s.leaps === 2 ? '★ Both leaped off the falling pagoda!' : s.phew ? 'Close calls at the edge: ' + s.phew : 'The monk is still awake.'); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out; },
  };

  /* ---------- the level ---------- */
  NINJA.defs.roofrun = {
    name: 'Rooftop Moonlight Run', recordName: 'Rooftop Moonlight Run 2', world: 28, kind: 'team', mode: 'roofrun', ownStep: true, ownHUD: true, noFalls: true, big: true, act: { labels: ['hook', 'hook'] },
    cam: { zoom: 1.06, min: 0.7, look: 120, pad: [200, 150], y: 0.6, leash: false },
    legend: {
      pip: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> slide <kbd>F</kbd> hook (hold to swing)',
      bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> slide <kbd>/</kbd> hook (hold to swing)',
      pad: 'stick runs, down slides, <span data-glyph="a"></span> jumps,',
    },
    tip: 'Light the lanterns all the way to the castle! Hold to swing on the hook, let go on the way up.',
    theme: { life: '', motes: '' }, scenes: ['rfTown', 'rfTemple', 'rfRiver', 'rfWorks', 'rfMoon'], switches: {}, signs: [],
    map: (() => { const r = '.'.repeat(COLS), m = Array(ROWS).fill(r); m[85] = '....2.1.' + r.slice(8); return m; })(),
  };

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    rfJump(p) { this.tone(p ? 330 : 392, 0.1, 'triangle', 0.032, p ? 520 : 620); }, rfLand(k) { this.tone(k ? 110 : 150, k ? 0.12 : 0.07, 'sine', k ? 0.07 : 0.04, 80); this.noise(0.06, { f: 1400, to: 500, vol: k ? 0.05 : 0.025 }); }, rfStep(p) { this.noise(0.03, { f: p ? 1700 : 2100, to: 900, vol: 0.018 }); },
    rfSlide() { this.noise(0.4, { f: 2600, to: 900, vol: 0.05 }); }, rfWhoosh() { this.noise(0.24, { f: 500, to: 1900, vol: 0.05 }); }, rfHook(p) { this.noise(0.08, { f: 3200, to: 1400, vol: 0.05 }); this.tone(p ? 880 : 988, 0.08, 'square', 0.018, p ? 1320 : 1480, 0.03); this.tone(p ? 1760 : 1976, 0.12, 'triangle', 0.02, null, 0.06); },
    rfLamp(n) { const q = Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][n || 0] / 12); this.tone(587 * q, 0.12, 'triangle', 0.034); this.tone(1174 * q, 0.16, 'sine', 0.018, null, 0.04); }, rfPerfect(n) { [0, 4, 7, 12].forEach((k, i) => this.tone(523 * Math.pow(2, (k + (n || 0) * 2) / 12), 0.12, 'triangle', 0.034, null, i * 0.045)); },
    rfTeam() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.045, null, i * 0.05)); this.noise(0.3, { f: 1200, to: 3200, vol: 0.05 }); }, rfPhew() { this.tone(520, 0.08, 'triangle', 0.035, 700); this.tone(700, 0.12, 'triangle', 0.03, 880, 0.08); }, rfBoing() { this.tone(150, 0.3, 'sine', 0.07, 460); this.tone(90, 0.12, 'triangle', 0.05, 60); }, rfBonk() { this.tone(300, 0.12, 'square', 0.03, 130); this.noise(0.08, { f: 700, to: 200, vol: 0.07 }); }, rfCloth() { this.noise(0.3, { f: 1500, to: 400, vol: 0.07 }); }, rfMeow() { this.tone(620, 0.12, 'sine', 0.045, 880); this.tone(880, 0.2, 'sine', 0.04, 520, 0.11); },
    rfDong(n) { const f = 150 + (n || 0) * 8, v = 0.05 + (n || 0) * 0.015; this.tone(f, 1.2, 'sine', v); this.tone(f * 2.4, 0.7, 'sine', v * 0.4); this.tone(f * 3.76, 0.4, 'triangle', v * 0.2); }, rfBong() { [98, 147, 236, 370, 523].forEach((f, i) => this.tone(f, 3 - i * 0.4, i < 3 ? 'sine' : 'triangle', 0.13 / (1 + i * 0.7))); this.noise(0.3, { f: 900, to: 120, vol: 0.14 }); }, rfFling() { this.tone(260, 0.6, 'triangle', 0.05, 1200); this.noise(0.7, { f: 400, to: 2400, vol: 0.08 }); },
    rfFuse() { this.noise(1.3, { f: 5200, to: 6800, vol: 0.035 }); }, rfBoom() { this.noise(0.6, { f: 700, to: 80, vol: 0.2 }); this.tone(80, 0.5, 'sine', 0.15, 36); this.noise(0.5, { f: 4200, to: 2400, vol: 0.03 }); }, rfBurst() { this.noise(0.22, { f: 1200, to: 260, vol: 0.08 }); for (let i = 0; i < 6; i++) this.tone(1500 + i * 260, 0.05, 'square', 0.009, null, 0.12 + i * 0.05); }, rfRocket() { this.noise(0.6, { f: 700, to: 3000, vol: 0.07 }); this.tone(500, 0.5, 'sawtooth', 0.014, 1700); }, rfLift() { this.noise(2.4, { f: 300, to: 1500, vol: 0.18 }); this.tone(60, 1.8, 'sawtooth', 0.07, 190); },
    rfCreak() { this.tone(120, 0.9, 'sawtooth', 0.04, 70); this.tone(190, 0.5, 'sawtooth', 0.03, 130, 0.4); this.tone(90, 0.8, 'square', 0.02, 60, 0.7); }, rfCrumble() { this.noise(0.9, { f: 900, to: 90, vol: 0.2 }); [220, 180, 140, 110, 90].forEach((f, i) => this.tone(f, 0.12, 'square', 0.035, f * 0.6, i * 0.07)); }, rfWhoomp() { this.noise(0.9, { f: 200, to: 1800, vol: 0.14 }); [262, 330, 392, 523].forEach((f, i) => this.tone(f, 1.4, 'triangle', 0.045, null, 0.12 + i * 0.05)); },
    rfFanfare() { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.055, null, i * 0.12)); },
  });
})();

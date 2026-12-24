/* Pip & Bo - Level 34-4 Longship Race (versus, World 34 Viking Voyage): the rules and the drawing. The pictures are in
   sea-art.js, sea-places.js and race-art.js (NORSE). */
'use strict';

/* ===== 34-4 Longship Race (mode 'longshiprace', versus, best of 5, rebuilt Dec 2026) =====
   Each player beats the drum on their own longship and the crew rows to it. Both ships are on the same water, seen from
   the side, on three lanes one behind the other; a round is another sea with trouble of its own.
     THE BEAT   the action is a drum beat = one stroke of the oars. A ring closes round the drum while the oars swing
                forward again: beat as it touches the drum for a perfect stroke. Perfect ones in a row (P.cb 0..6) bring
                the sail out bit by bit and the beat gets quicker; far too early tangles the oars.
     STEER      up / down: a lane over. Into the other ship alongside = it is shoved a lane on and loses its rhythm.
                Nobody rows through anybody: straight behind another ship is a bump that helps the one in front.
     CHESTS     what floats in one is thrown with left or right: a barrel of HERRING (at the lane the other one is in: get
                out of it), an angry GOOSE (always finds them; sits on their drum, a change of lane shakes it), or a HORN
                (own wind for two seconds, and nothing stops the ship). Whoever is behind finds geese and horns.
     SEAS       1 the Fjord, 2 the Pack Ice (fields of ice: with a good rhythm you break through, and the one behind may use
                the channel), 3 the Maelstrom (no lanes: round and round a whirlpool that pulls harder and harder, up is out;
                in the hole first = lost), 4 the Storm (giant waves from behind carry whoever is on their front), 5 the
                Serpent's Night (its back is a ramp for anybody fast enough).
     CATCH-UP   a round behind = a wider ring (announced; off in sudden death). Far behind = a little more wind.
   st: { t, clock, sea (LR.SEAS), P: [ship, ship], ob, rolls, shots, ... }; MODES.longshiprace.plan(st, id) is what the
   prompts and the computer read. */
(() => {
  const N = NORSE, TAU = Math.PI * 2, B = N.bowl;
  const LR = { LY: [700, 776, 860], SC: [0.62, 0.71, 0.82], BOT: 915, X0: 420, cap: 45, CX: 7000, CY: 720, hole: 66, RIM: 432, gapMax: 660, win: 0.15, goldWin: 0.21 };
  const rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, u) => a + (b - a) * u, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, NOIN = { left: false, right: false, up: false, down: false, act: false, jump: false };
  const G3 = x => [[x, 'g', 0], [x, 'g', 1], [x, 'g', 2]];
  // [x, what, lane]: r rock, b berg, w wreck, f floe, W whale, s the serpent's back, g chest; ice: [from, to] fields of ice
  LR.SEAS = [
    { name: 'The Fjord', sub: 'Beat the drum when the ring touches it', pal: 'gold', look: 'gold', len: 10800, list: [[1500, 'r', 1], ...G3(2400), [3200, 'r', 0], [3260, 'r', 2], [4200, 'w', 1], [5000, 'r', 2], [5060, 'r', 1], ...G3(5900), [6800, 'r', 0], [6860, 'r', 1], [7700, 'W', 1], [8700, 'r', 2], [8760, 'r', 0], [9600, 'r', 1]] },
    { name: 'The Pack Ice', sub: 'Break through it, or follow in the channel', pal: 'ice', look: 'ice', len: 11600, ice: [[3300, 5000], [7600, 9100]], list: [[1300, 'f', 0], [1340, 'f', 2], [2000, 'b', 1], ...G3(2700), [5700, 'b', 0], [5760, 'f', 1], [6200, 'b', 2], ...G3(6900), [9600, 'b', 1], [9660, 'f', 2], [10300, 'W', 1], [10900, 'b', 0]] },
    { name: 'The Maelstrom', sub: 'Keep out of the hole!', pal: 'storm', look: 'open', whirl: true, len: 0, list: [] },
    { name: 'The Storm', sub: 'Let the giant waves carry you', pal: 'storm', look: 'storm', storm: true, len: 13000, list: [[1500, 'w', 1], ...G3(2400), [3300, 'r', 0], [3360, 'r', 1], [4300, 'r', 2], [5000, 'w', 0], ...G3(5800), [6600, 'r', 1], [6660, 'r', 2], [7600, 'W', 0], [8500, 'r', 0], [8560, 'w', 1], ...G3(9400), [10200, 'r', 2], [10260, 'r', 0], [11200, 'r', 1], [12000, 'W', 2]] },
    { name: 'The Serpent’s Night', sub: 'An old friend came to watch', pal: 'moon', look: 'moon', night: true, len: 13200, list: [[1500, 's', 1], ...G3(2300), [3100, 's', 0], [3200, 'r', 1], [4000, 's', 2], [4800, 'r', 0], [4860, 'r', 1], ...G3(5700), [6500, 's', 1], [7300, 'r', 2], [7360, 'r', 0], [8100, 's', 0], [8140, 's', 2], ...G3(9000), [9800, 'r', 1], [10000, 's', 0], [10700, 's', 1], [10800, 'r', 2], [11600, 'r', 0], [11660, 'r', 1], [12300, 's', 2], [12340, 's', 0]] },
  ];
  const SEA = LR.SEAS, HB = { r: 52, b: 70, w: 96, f: 96, W: 120, s: 120, g: 40 };
  const laneY = f => { const i = clamp(Math.floor(f), 0, 1), u = f - i; return lerp(LR.LY[i], LR.LY[i + 1], u); }, laneS = f => { const i = clamp(Math.floor(f), 0, 1); return lerp(LR.SC[i], LR.SC[i + 1], f - i); };
  const live = () => isLive() && G.mode === 'play';

  /* ---------- the water ---------- */
  const swell = (st, x) => { let y = 0; for (const w of st.rolls) { const d = (x - w.x) / w.w; if (d > -1 && d < 1) y += w.a * Math.cos(d * 1.5708) ** 2; } return y; };
  const sea = (st, i, x) => { const t = st.clock, a = st.sea.storm ? 15 : st.sea.ice ? 6 : 9; return a * Math.sin(x / 105 - t * 1.6 + i * 2.1) + a * 0.5 * Math.sin(x / 47 + t * 1.1 + i) + swell(st, x + i * 26); };
  const water = (st, f, x) => { const i = clamp(Math.floor(f), 0, 1); return laneY(f) - lerp(sea(st, i, x), sea(st, i + 1, x), f - i); };

  /* ---------- a round ---------- */
  function newRound(st, n, info) {
    const w = info.wins || [0, 0], S = SEA[(n - 1) % SEA.length], back = n % 2;
    Object.assign(st, { round: n, t: 0, sea: S, end: null, rolls: [], rollT: 4, shots: [], bits: [], said: {}, cut: [0, 0, 0], boltT: 2, bolts: [], camx: 0, z: 1, pull: 0, chestT: 5 });
    st.ob = S.list.map(([x, k, lane], i) => ({ i, k, x: x + LR.X0, lane, v: i % 3, up: k === 'W' || k === 's' ? 0 : 1, done: [false, false], gone: false, bob: i * 1.7 }));
    st.P = [0, 1].map(id => {
      const gold = info.suddenDeath || st.noHelp ? false : w[1 - id] - w[id] >= 1, lane = (id === 0) === !!back ? 2 : 0;
      return { id, lane, ly: lane, x: LR.X0, y: 0, v: 0, u: 0, T: 0.62, cb: 0, best: 0, crab: 0, slip: 0, goose: 0, horn: 0, item: null, air: null, cd: 0, hit: 0, drum: 0, last: '', rot: 0, gold, r: 300, a: id === (back ? 0 : 1) ? 1.571 : -1.571, dir: 1, ix: 0, iy: 0, sink: 0, sail: 0.12 };
    });
    if (S.whirl) st.ob = [[0.4, 210, 'w'], [2.6, 350, 'r'], [4.4, 270, 'k'], [5.6, 390, 'k']].map(([a, r, k], i) => ({ i, k, a, r, v: i % 3, done: [0, 0], w: 0.34 + (430 - r) / 700, bob: i }));
    N.scenes(); Lumen.look(N.LIGHT[S.look]); place(st, 0, true); mirror(st); Cam.reset();
  }

  /* ---------- the drum ---------- */
  const win = P => (P.gold ? LR.goldWin : LR.win) * (P.slip > 0 ? 0.6 : 1), ready = P => P.crab <= 0 && !P.sink;
  function beat(st, P) {
    const e = P.u / P.T, w = win(P), full = (P.goose > 0 ? 0.6 : 1) * (P.slip > 0 ? 0.75 : 1), W0 = shipAt(st, P, -84, N.deck(-86) - 28); let q = 'good'; P.drum = 1; st.stat.beats[P.id]++;
    if (e < 0.6) { q = 'crab'; P.cb = 0; P.crab = 0.42; P.v += 8; Sfx.play('lrCrab'); FX.word('Tangled!', W0[0], W0[1] - 30, '#ffd0c0', 18); }
    else if (Math.abs(e - 1) <= w) { q = 'perfect'; P.cb = Math.min(6, P.cb + 1); P.best = Math.max(P.best, P.cb); P.v += 80 * full; st.stat.perfect[P.id]++; Sfx.play('lrDrum', P.cb, P.id); FX.ring(W0[0], W0[1], 34, '#ffe27a', 4, 0.3); if (P.cb === 6 && !P.told) { P.told = true; FX.word('Full sail!', W0[0] + 40, W0[1] - 60, '#ffe27a', 24); Sfx.play('lrSail'); } }
    else { P.v += (e < 1 ? 54 : 50) * full; if (e > 1.6) P.cb = Math.max(0, P.cb - 2); if (e > 2.4) P.cb = 0; Sfx.play('lrDrum', -1, P.id); }
    if (P.cb < 5) P.told = false; P.last = q; P.lastT = 0.5; P.u = 0; P.T = 0.64 - P.cb * 0.029;
    if (q !== 'crab') for (const d of [-60, 10, 70]) FX.splash(P.x + d * P.s, water2(st, P, P.x + d * P.s), 0.35, '#f4feff');
  }
  const water2 = (st, P, x) => (st.sea.whirl ? P.y : water(st, P.ly, x));
  // a spot on a ship, in the level's own pixels
  function shipAt(st, P, lx, ly) { const s = P.s || 0.7, c = Math.cos(P.rot), q = Math.sin(P.rot), X = lx * (P.fx || 1); return [P.x + (X * c - ly * q) * s, P.y + (X * q + ly * c) * s]; }

  function common(st, P, dt, on) {
    const p = G.players[P.id], ok = on && !st.end && !P.sink, i = ok ? p.input : NOIN; P.u += dt; P.cd = Math.max(0, P.cd - dt); P.drum = Math.max(0, P.drum - dt * 5); for (const k of ['crab', 'slip', 'goose', 'horn', 'hit', 'lastT']) if (P[k] > 0) P[k] -= dt;
    if (P.u > P.T * 2.4 && P.cb) P.cb = 0; P.sail += ((P.horn > 0 ? 1 : 0.12 + P.cb / 6 * 0.5) - P.sail) * Math.min(1, dt * 6);
    if (ok && p.pendingAct && ready(P) && P.u > 0.09) beat(st, P);
    const iy = (i.down ? 1 : 0) - (i.up || i.jump ? 1 : 0), ix = (i.right ? 1 : 0) - (i.left ? 1 : 0); if (ok && iy && iy !== P.iy) P.steer = iy; P.iy = iy; if (ok && ix && ix !== P.ix && P.item) use(st, P); P.ix = ix; if (P.goose > 0 && Math.random() < dt * 1.6) Sfx.play('lrHonk');
  }

  /* ---------- the race ---------- */
  function row(st, P, dt, on) {
    common(st, P, dt, on); const O = st.P[1 - P.id], S = st.sea, behind = O.x - P.x; let v0 = on && !st.end ? 165 : st.end ? 120 : 0; if (on && !st.end) v0 += clamp((behind - 180) * 0.09, 0, 70);
    if (P.horn > 0) { v0 += 340; if (Math.random() < dt * 30) FX.sparks(P.x - 120 * P.s, P.y - 100 * P.s, 1, '#fff6c8', 3.14, 0.5, 200); } const k = v0 ? 0.62 : 2; P.v += (v0 - P.v) * k * dt;
    // the wave underneath: down its front it helps a lot, up its back it holds a little
    const f = P.ly, sl = (water(st, f, P.x + 60) - water(st, f, P.x - 60)) / 120; if (on && !P.air) { const push = sl * (sl > 0 ? (S.storm ? 780 : 420) : 260); P.v += push * dt; P.surf = S.storm && sl > 0.16 ? (P.surf || 0) + dt : 0; if (P.surf > 0.5 && !P.said) { P.said = true; FX.word('Surf it!', P.x + 60, P.y - 150 * P.s, '#dffcff', 24); Sfx.play('lrSurf'); } if (!P.surf) P.said = false; }
    // the ice: a field of it holds the ship, unless somebody broke a channel
    const bow = P.x + 140 * P.s, l = P.lane; if (S.ice) for (const [a, b] of S.ice) { if (bow < a + LR.X0 || bow > b + LR.X0 || P.air || bow <= st.cut[l]) continue; st.cut[l] = bow; if (P.horn <= 0) P.v -= Math.max(0, P.v - 150) * (P.cb >= 4 ? 0.16 : 0.62) * dt; if (Math.random() < dt * P.v / 14) { FX.shards(bow, P.y - 6, 3, ['#ffffff', '#c8f2fa', '#7fcbe0'], 200); if (Math.random() < 0.4) Sfx.play('lrIce', 0.5); } }
    P.v = clamp(P.v, 0, 760); P.x += P.v * dt; if (P.steer) { const d = P.steer; P.steer = 0; if (!P.air) steer(st, P, d); } P.ly += clamp(P.lane - P.ly, -1, 1) * Math.min(1, dt * 9);
    if (P.air) { P.air.t += dt; if (P.air.t >= P.air.T) { P.air = null; Sfx.play('ssLand', 0.7); FX.splash(P.x, P.y, 1.8, '#ffffff'); Cam.kick(0, 4); } } else if (on && !st.end) meet(st, P);
  }
  function steer(st, P, d) {
    const to = P.lane + d; if (P.goose > 0) { P.goose -= 1.1; if (P.goose <= 0) { P.goose = 0; const [x, y] = shipAt(st, P, -110, -100); st.bits.push({ k: 'goose', x, y, vx: P.v - 120, vy: -260, t: 0 }); FX.word('Shoo!', x, y - 30, '#ffffff', 20); } } if (to < 0 || to > 2) { P.ly += d * 0.12; return; }
    const O = st.P[1 - P.id], near = Math.abs(O.x - P.x) < 250 * laneS(1), was = P.lane; Sfx.play('lrSteer');
    if (near && O.lane === to && !O.air && !st.end) {
      const on = to + d, X = (P.x + O.x) / 2, Y = (P.y + O.y) / 2 - 20; if (P.cd > 0) return; P.cd = 0.7; st.stat.shoves[P.id]++; Sfx.play('lrShove'); FX.hit(X, Y, { k: 0.8, col: '#ffe2b0' }); Cam.kick(0, d * 6); fxShake(0.16);
      O.cb = P.horn > 0 ? 0 : Math.max(0, O.cb - 2); O.v *= P.horn > 0 ? 0.6 : 0.9; O.hit = 0.4;
      if (on >= 0 && on <= 2) { O.lane = on; O.cd = 0.5; P.lane = to; FX.word('Move over!', X, Y - 70, PCOL[P.id], 24); } else { P.ly = was + d * 0.35; P.v *= 0.95; FX.word('Bonk!', X, Y - 70, '#ffffff', 22); } return;
    }
    P.lane = to; for (const s of [-70, 70]) FX.splash(P.x + s * P.s, P.y, 0.5, '#ffffff');
  }
  const hop = (st, P, T, H2) => { P.air = { t: 0, T, H: H2 }; };
  function meet(st, P) {
    const l = Math.round(P.ly), s = LR.SC[l]; if (Math.abs(P.ly - l) > 0.4) return;
    for (const o of st.ob) {
      if (o.gone || o.done[P.id] || o.lane !== l) continue; const d = o.x - P.x; if (d > 130 * s + HB[o.k] * s || d < -110 * s - HB[o.k] * s * 0.6) continue; const hard = 'rbwf'.includes(o.k);
      if (o.k === 'g') { if (d > 90 * s || P.item) continue; o.gone = true; const back = st.P[1 - P.id].x - P.x; P.item = gift(st, P, back); P.itemT = G.time; Sfx.play('lrChest'); FX.glint(o.x, P.y - 30, '#fff2b0', 22); st.stat.chests[P.id]++; continue; }
      o.done[P.id] = true;
      if (hard) {
        const X = P.x + 120 * s, Y = P.y - 16; if (P.horn > 0 || o.k === 'f' && P.v > 360) { o.gone = true; P.v *= 0.96; Sfx.play(o.k === 'f' || o.k === 'b' ? 'lrIce' : 'lrCrash', 1.2); FX.shards(X, Y, 16, o.k === 'f' || o.k === 'b' ? ['#ffffff', '#c8f2fa', '#7fcbe0'] : ['#5a6472', '#a9683a', '#8a96a4'], 420); FX.splash(X, Y, 2, '#ffffff'); FX.word('Smash!', X, Y - 60, '#ffffff', 26); Cam.punch(0.03); continue; }
        P.v *= 0.36; P.cb = 0; P.u = 0; P.hit = 0.6; st.stat.crashes[P.id]++; hop(st, P, 0.62, 60); Sfx.play('ssCrack'); FX.hit(X, Y, { k: 1, col: '#ffe2b0' }); FX.shards(X, Y, 10, ['#a9683a', '#74401f', '#d99a58']); FX.word(['Crunch!', 'Ouch!', 'Who put that there?'][o.i % 3], P.x, P.y - 120 * s, '#ffffff', 22); fxShake(0.2); if (!VIKING.quiet(P.id)) rumble(P.id, 0.5, 0.6, 200);
      } else if (P.v > 290) { hop(st, P, o.k === 'W' ? 1.25 : 1.05, o.k === 'W' ? 190 : 160); P.v += 120; Sfx.play(o.k === 'W' ? 'lrWhale' : 'ssFly'); FX.splash(o.x, P.y, 2.4, '#ffffff'); FX.word(['Wheee!', 'Up we go!', 'Hoppla!'][o.i % 3], P.x + 40, P.y - 170, '#ffe27a', 28); o.happy = G.time; } else { P.v *= 0.6; P.cb = 0; hop(st, P, 0.6, 50); Sfx.play('lrShove'); FX.word('Bump!', P.x, P.y - 120 * s, '#ffffff', 22); }
    }
  }
  function gift(st, P, back) { const u = Math.random(); if (back > 160) return u < 0.45 ? 'horn' : u < 0.8 ? 'goose' : 'fish'; if (back < -160) return u < 0.8 ? 'fish' : 'horn'; return u < 0.5 ? 'fish' : u < 0.75 ? 'goose' : 'horn'; }
  function use(st, P) {
    const O = st.P[1 - P.id], k = P.item; P.item = null; st.stat.thrown[P.id]++; const [x, y] = shipAt(st, P, 60, -110);
    if (k === 'horn') { P.horn = 2.1; P.cb = Math.max(P.cb, 3); Sfx.play('lrHorn'); FX.word('BRÖÖÖT!', x, y - 50, '#ffe27a', 30); FX.ring(x, y, 130, '#fff2b0', 7, 0.5); Cam.punch(0.03); return; }
    st.shots.push({ k, by: P.id, x0: x, y0: y, x, y, t: 0, T: k === 'fish' ? 0.72 : 1, lane: O.lane, r: O.r, rot: 0 }); Sfx.play(k === 'fish' ? 'lrThrow' : 'lrHonk');
  }
  function shots(st, dt) {
    for (const q of st.shots) {
      q.t += dt; const O = st.P[1 - q.by], u = Math.min(1, q.t / q.T), whirl = st.sea.whirl, fish = q.k === 'fish'; let tx = O.x + (fish ? 10 : -100 * O.s), ty = O.y - (fish ? 30 : 120) * O.s; if (fish && !whirl && !q.fix) { q.tx = O.x + O.v * (q.T - q.t); } if (fish && !whirl) { tx = q.tx; ty = laneY(q.lane) - 20; } q.x = lerp(q.x0 += (whirl ? 0 : st.P[q.by].v * dt * (1 - u)), tx, u); q.y = lerp(q.y0, ty, u) - Math.sin(u * Math.PI) * (fish ? 190 : 150); q.rot += dt * (fish ? 11 : 0); q.flip = tx < q.x0; if (u < 1) continue; q.end = true;
      const hit = fish ? whirl ? Math.abs(O.r - q.r) < 44 : Math.abs(O.ly - q.lane) < 0.5 && !O.air : true; if (!hit) { FX.splash(q.x, q.y + 20, 2, '#ffffff'); FX.word('Missed!', q.x, q.y - 40, '#dff4ff', 20); Sfx.play('vikingSplash'); continue; } st.stat.hits[q.by]++;
      if (fish) { O.slip = 2.4; O.cb = 0; O.v *= 0.78; O.hit = 0.5; Sfx.play('lrFish'); FX.hit(q.x, q.y, { k: 0.8, col: '#cfeeff' }); for (let i = 0; i < 9; i++) st.bits.push({ k: 'fish', x: q.x, y: q.y, vx: (whirl ? 0 : O.v) + rnd(-190, 190), vy: rnd(-420, -160), t: 0, r: rnd(0, 6), vr: rnd(-12, 12) }); FX.word('Splotch!', q.x, q.y - 70, '#dff4ff', 26); } else { O.goose = 3.4; O.cb = Math.max(0, O.cb - 2); Sfx.play('lrHonk'); FX.word('HONK!', tx, ty - 40, '#ffffff', 28); }
    }
    st.shots = st.shots.filter(q => !q.end); for (const b of st.bits) { b.t += dt; b.vy += (b.k === 'goose' ? -60 : 900) * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.vr) b.r += b.vr * dt; } st.bits = st.bits.filter(b => b.t < (b.k === 'goose' ? 2 : 1.1));
  }
  function pair(st, dt) {
    const [A, C] = st.P; if (st.end) return; const F = A.x > C.x ? A : C, R = F === A ? C : A, room = 330 * laneS((F.ly + R.ly) / 2); if (Math.abs(F.ly - R.ly) < 0.55 && !F.air && !R.air && F.x - R.x < room) { const push = room - (F.x - R.x); if (Math.abs(F.ly - R.ly) < 0.3 || push < 60) { R.x -= push * Math.min(1, dt * 14); if (R.v > F.v) { const d = R.v - F.v; if (d > 60 && R.cd <= 0) { R.cd = 0.8; Sfx.play('lrShove'); FX.hit((F.x + R.x) / 2, R.y - 30, { k: 0.5, col: '#ffe2b0' }); FX.word('Thanks for the push!', F.x, F.y - 130 * F.s, PCOL[F.id], 18); } F.v += d * 0.5; R.v = F.v - Math.min(20, d * 0.2); } } }
    if (F.x - R.x > LR.gapMax) R.x = F.x - LR.gapMax;   // (the wake carries whoever is that far behind)
  }
  function world(st, dt, on) {
    const S = st.sea, lead = Math.max(st.P[0].x, st.P[1].x); for (const o of st.ob) if ((o.k === 'W' || o.k === 's') && lead > o.x - 1050) { if (!o.up) { Sfx.play(o.k === 'W' ? 'lrBlow' : 'ssPurr'); } o.up = Math.min(1, o.up + dt * 1.3); }
    for (const w of st.rolls) { w.t += dt; w.x += w.v * dt; w.a = w.A * Math.min(1, w.t * 1.2); } st.rolls = st.rolls.filter(w => w.x < lead + 1500);
    if (S.storm && on) { st.rollT -= dt; if (st.rollT <= 0) { st.rollT = 5.2; st.rolls.push({ x: Math.min(st.P[0].x, st.P[1].x) - 800, v: 585, w: 360, A: 74, a: 0, t: 0 }); Sfx.play('lrRoll'); if (!st.said.roll) { st.said.roll = 1; HUD.say('A giant wave! Row with it', 2.6); } } }
    if (S.storm) { st.boltT -= dt; if (st.boltT <= 0) { st.boltT = rnd(1.6, 4); st.bolts.push({ x: rnd(60, 900), s: Math.random() * 99 | 0, t: 0 }); Sfx.play('ssThunder'); Lumen.flash('#d8fff0', 0.22); } for (const q of st.bolts) q.t += dt; st.bolts = st.bolts.filter(q => q.t < 0.6); }
    if (!on || st.end) return; const goal = LR.X0 + S.len, first = st.P.filter(P => P.x + 170 * P.s >= goal).sort((a, b) => b.x - a.x)[0]; if (first) finish(st, first.id, 'line');
    const far = goal - lead; if (!st.said.last && far < 2200) { st.said.last = 1; HUD.say('The finish is in sight!', 2.2); Sfx.play('vikingCheer'); }
  }
  function finish(st, w, why) { st.end = { w, why, t: 0 }; if (w >= 0) { st.stat.wins[w]++; const P = st.P[w]; Sfx.play('vikingCheer'); Sfx.play('lrWin'); Lumen.flash('#fff2c8', 0.3); FX.word(why === 'line' ? NAMES[w] + '!' : 'Phew!', P.x, P.y - 200 * P.s, PCOL[w], 46); G.slow = 0.45; } }

  /* ---------- the maelstrom ---------- */
  function spin(st, P, dt, on) {
    common(st, P, dt, on); const O = st.P[1 - P.id], far = O.r - P.r; if (P.sink) { P.sink += dt; P.r = Math.max(8, P.r - dt * 70); P.a -= dt * (5 + P.sink * 5); return; }
    let v0 = on ? 165 + clamp(far * 0.22, 0, 34) : 165; if (P.horn > 0) v0 += 330; P.v += (v0 - P.v) * 0.62 * dt; const need = 235 + st.pull, out = on && !st.end ? clamp((P.v - need) * 0.42, -74, 56) : 0; P.r += out * dt; P.out = out; if (P.steer) { const d = P.steer; P.steer = 0; if (on && P.cd <= 0) swerve(st, P, -d); }   // (up is out)
    if (P.kick) { const k = P.kick * Math.min(1, dt * 7); P.r += k; P.kick -= k; if (Math.abs(P.kick) < 0.5) P.kick = 0; } P.r = Math.min(P.r, LR.RIM); P.a -= dt * (150 + P.v * 0.34) / (P.r + 40); if (!on || st.end) return;
    for (const o of st.ob) { if (o.gone) continue; const da = Math.atan2(Math.sin(o.a - P.a), Math.cos(o.a - P.a)) * P.r, near = Math.abs(da) < 74 && Math.abs(o.r - P.r) < 27; if (!near) { if (o.done[P.id] > 0) o.done[P.id] -= dt; continue; } if (o.k === 'g') { if (P.item) continue; o.gone = true; P.item = gift(st, P, far * 3); Sfx.play('lrChest'); FX.glint(P.x, P.y - 40, '#fff2b0', 22); st.stat.chests[P.id]++; continue; } if (o.done[P.id] > 0) continue; o.done[P.id] = 1.2; if (P.horn > 0) { o.gone = true; Sfx.play('lrCrash'); FX.shards(P.x, P.y - 20, 14, ['#5a6472', '#a9683a'], 400); continue; } P.v *= 0.62; P.cb = 0; P.hit = 0.5; st.stat.crashes[P.id]++; Sfx.play('ssCrack'); FX.hit(P.x, P.y - 20, { k: 0.8, col: '#ffe2b0' }); FX.word('Crunch!', P.x, P.y - 90, '#ffffff', 22); }
    if (P.r < LR.hole + 40 && !P.scared) { P.scared = true; FX.word('Row! ROW!', P.x, P.y - 80, '#ffb0a0', 26); Sfx.play('stormSiren'); } else if (P.r > LR.hole + 90) P.scared = false;
    if (P.r <= LR.hole) { P.sink = 0.01; Sfx.play('ssGulp'); FX.word('Aaaaah!', P.x, P.y - 70, PCOL[P.id], 34); Cam.punch(0.05); finish(st, 1 - P.id, 'hole'); }
  }
  function swerve(st, P, d) {
    const O = st.P[1 - P.id], da = Math.atan2(Math.sin(O.a - P.a), Math.cos(O.a - P.a)) * (P.r + O.r) / 2, dr = O.r - P.r; P.cd = 0.34; Sfx.play('lrSteer'); if (P.goose > 0) P.goose = Math.max(0, P.goose - 1.1);
    if (Math.abs(da) < 130 && Math.abs(dr) < 62 && Math.sign(dr || d) === d) { P.kick = d * 14; O.kick = d * 58; O.cb = Math.max(0, O.cb - 2); O.v *= 0.92; O.hit = 0.4; P.cd = 0.8; st.stat.shoves[P.id]++; Sfx.play('lrShove'); FX.hit((P.x + O.x) / 2, (P.y + O.y) / 2 - 20, { k: 0.8, col: '#ffe2b0' }); FX.word(d < 0 ? 'Down you go!' : 'Move over!', P.x, P.y - 90, PCOL[P.id], 24); return; }
    // in is quick and gives speed, out costs some
    P.kick = d * 34; P.v += d < 0 ? 34 : -30;
  }
  function whirl(st, dt, on) {
    if (on && !st.end) st.pull = 9 * st.t + Math.max(0, st.t - 22) * 9; for (const o of st.ob) { o.a -= o.w * dt; if (o.k === 'g') o.r -= dt * 17; } st.ob = st.ob.filter(o => !o.gone && o.r > 60); if (!on || st.end) return;
    st.chestT -= dt; if (st.chestT <= 0) { st.chestT = 7; const a = (st.P[0].a + st.P[1].a) / 2 + Math.PI * 0.8; for (const q of [0, Math.PI]) st.ob.push({ i: st.ob.length, k: 'g', a: a + q, r: 350, v: 0, done: [0, 0], w: 0.3, bob: q }); }
    if (!st.said.pull && st.t > 20) { st.said.pull = 1; HUD.say('It pulls harder and harder!', 2.4); Sfx.play('stormThunder'); }
  }

  /* ---------- the tick ---------- */
  // where everybody is on the picture
  function place(st, dt, now) {
    const S = st.sea; for (const P of st.P) {
      if (S.whirl) { const [x, y] = B.at(LR.CX, LR.CY, P.r, P.a), sn = Math.sin(P.a); P.x = x; P.y = y + Math.sin(st.clock * 3 + P.id) * 2; P.s = (0.5 + 0.11 * sn) * (P.sink ? clamp(1 - P.sink * 0.8, 0.2, 1) : 1); P.fx = (sn >= 0 ? 1 : -1) * Math.max(0.34, Math.min(1, Math.abs(sn) * 1.7)); P.rot = Math.cos(P.a) * 0.2 * Math.sign(P.fx) * (sn >= 0 ? 1 : 1) + (P.sink ? P.sink * 3 : 0); continue; }
      const y = water(st, P.ly, P.x), a = P.air, h = a ? Math.sin(a.t / a.T * Math.PI) * a.H : 0, s = laneS(clamp(P.ly, 0, 2)); P.s = s; P.fx = 1; P.y = y - h * (0.7 + s * 0.3); const sl = Math.atan((water(st, P.ly, P.x + 90 * s) - water(st, P.ly, P.x - 90 * s)) / (180 * s)), to = a ? -0.3 + a.t / a.T * 0.56 : sl; P.rot = now ? to : P.rot + (to - P.rot) * Math.min(1, dt * 11);
    }
    // the picture: both ships, more water in front than behind
    const f = Cam.cfg; f.leash = false; f.look = 0; f.y = 0.5; if (S.whirl) { st.camx = LR.CX; st.z = 0.9; } else { const [A, C] = st.P, lo = Math.min(A.x, C.x), hi = Math.max(A.x, C.x), gap = hi - lo, z = clamp(W / (gap + 790), 0.665, 1); st.z += (z - st.z) * (now ? 1 : Math.min(1, dt * 2)); const vw = W / st.z, x = lo - 200 + vw / 2 + clamp(gap - 300, 0, 200) * 0.3; st.camx += (x - st.camx) * (now ? 1 : Math.min(1, dt * 6)); } f.zoom = f.min = st.z;
  }
  function mirror(st) { const y = st.sea.whirl ? LR.CY - 74 : LR.BOT - H / 2 / st.z; for (const p of G.players) Object.assign(p, { x: st.camx - PW / 2, y: y - PH, vx: 0, vy: 0, grounded: true, alive: true, hide: true, stun: 0, jumping: false }); st.hideMarks = true; }
  function tick(st, dt, on) {
    if (!st.P) return; st.clock += dt; if (on) st.t += dt; const S = st.sea;
    if (S.whirl) { whirl(st, dt, on); for (const P of st.P) spin(st, P, dt, on); } else { world(st, dt, on); for (const P of st.P) row(st, P, dt, on); pair(st, dt); }
    shots(st, dt); for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; } place(st, dt); mirror(st);
    if (on && !st.end && st.t >= LR.cap - 0.05) { const [A, C] = st.P, d = S.whirl ? A.r - C.r : A.x - C.x; finish(st, Math.abs(d) < 4 ? -1 : d > 0 ? 0 : 1, 'time'); }
    if (st.end) { const e = st.end; e.t += dt; if (G.slow < 1 && e.t > 0.5) G.slow = 1; if (e.w >= 0 && Math.random() < dt * 5) confetti(st.P[e.w].x + rnd(-90, 90), st.P[e.w].y - 200, 6); if (on) { G.match.timeLeft = Math.max(G.match.timeLeft + dt, 0.03); if (e.t > (e.w < 0 ? 0.3 : S.whirl ? 2.6 : 2)) { const n = e.w >= 0 ? NAMES[e.w] : ''; matchRoundEnd(e.w, e.w < 0 ? 'Time! Side by side!' : e.why === 'line' ? n + ' is first across the line!' : e.why === 'hole' ? NAMES[1 - e.w] + ' went down the hole!' : S.whirl ? 'Time! ' + n + ' is further out!' : 'Time! ' + n + ' is ahead!'); } } }
  }

  /* ---------- what is going on: for the prompts and the computer ---------- */
  function plan(st, id) {
    const P = st.P[id], O = st.P[1 - id], e = P.u / P.T; return { P, O, st, e, win: win(P), ready: ready(P), whirl: !!st.sea.whirl, gap: st.sea.whirl ? P.r - O.r : P.x - O.x, side: !st.sea.whirl && Math.abs(P.x - O.x) < 210, inc: st.shots.find(q => q.by !== id && q.k === 'fish'), ob: st.ob, LR, HB };
  }

  MODES.longshiprace = {
    plan, LR,
    setup(st, L) { for (const r of L.grid) r.fill('.'); Object.assign(st, { t: 0, clock: 0, noHelp: !!this.testNoHelp, stats: { helps: 0 }, stat: { wins: [0, 0], beats: [0, 0], perfect: [0, 0], shoves: [0, 0], hits: [0, 0], crashes: [0, 0], chests: [0, 0], thrown: [0, 0] }, hideMarks: true }); },
    resetRound(n, info) { newRound(G.mst, n, info); G.particles.length = 0; G.slow = 1; },
    tagSpot(id) { const st = G.mst, p = G.players[id], P = st.P && st.P[id]; if (!P) return { x: p.x, y: p.y }; const y = N.deck(-140) - 9; return { x: P.x - 140 * P.s * P.fx - p.w / 2, y: P.y + (y - 2.3 * PH - 26) * P.s, h: (2.3 * PH + 26) * P.s }; }, // (the name tags: over the drummers)
    roundLines() { const s = G.mst.sea; return s ? [s.name, s.sub] : null; },
    go() { const st = G.mst, g = st.P.find(P => P.gold); for (const P of st.P) { P.u = 0; P.T = 0.62; P.v = 60; } Sfx.play('lrStart'); if (g) { st.stats.helps++; HUD.say(NAMES[g.id] + ' is a round behind: a wider ring', 3); } },
    step(dt) { tick(G.mst, dt, true); },
    idle(dt) { tick(G.mst, dt, false); },
    timeUp() { const st = G.mst, [A, C] = st.P, d = st.sea.whirl ? A.r - C.r : A.x - C.x; return Math.abs(d) < 4 ? -1 : d > 0 ? 0 : 1; },
    tiebreak() { const s = G.mst.stat; return s.perfect[0] !== s.perfect[1] ? { winner: s.perfect[0] > s.perfect[1] ? 0 : 1, reason: 'Most perfect beats this match wins the tiebreak!' } : -1; },
    stats() { const s = G.mst.stat; return s ? [{ label: 'Perfect beats', values: [0, 1].map(i => s.perfect[i] + ' of ' + s.beats[i]) }, { label: 'Shoves', values: s.shoves }, { label: 'Geese and herring landed', values: s.hits }, { label: 'Crashes', values: s.crashes }] : []; },
  };

  /* ---------- drawing: a ship ---------- */
  const HS = 2.3;   // (how big the two are on their ships)
  function shipDraw(st, P, o = {}) {
    const t = st.clock, O = st.P[1 - P.id], e = P.u / P.T, idle = !live() && !st.end, won = st.end && st.end.w === P.id, D = N.deck, s = P.s, glass = !st.sea.whirl && O.ly < P.ly - 0.3 && Math.abs(O.x - P.x) < 330 * s ? 0.62 : 0, tied = P.crab > 0;
    const row = won ? null : idle ? 0 : P.air ? null : tied ? 0.2 + 0.1 * Math.sin(t * 40) : e < 0.4 ? e / 0.4 * 0.5 : 0.5 + Math.min(1, (e - 0.4) / 0.6) * 0.5, near = P.sink || P.hit > 0 || P.goose > 0 || P.slip > 0, K1 = { t: t + P.id * 3, sail: P.sail, cloth: P.horn > 0 ? 'gold' : ['pip', 'bo'][P.id], glass, row, skip: 1, mood: won ? 'joy' : near ? 'fear' : 'row', flag: PCOL[P.id], skew: P.horn > 0 ? 0.1 : 0 };
    ctx.save(); ctx.translate(P.x, P.y + (o.dy || 0)); ctx.rotate(P.rot); ctx.scale(s * P.fx, s); N.ship(0, 0, Object.assign({ back: true }, K1));
    // the drum and whoever beats it
    const up = tied ? 0.2 : Math.min(1, e) ** 1.6, dy = D(-86) + 1, hit = P.drum > 0.5; ctx.save(); ctx.translate(-84, dy); ctx.scale(1.22 + P.drum * 0.12, 1.22 - P.drum * 0.16); N.put('drum', 0, 0); ctx.restore();
    const hands = won ? null : [[10, -13 - up * 14], [16, -11 - (tied ? 0 : up) * 17]], G1 = G.players[P.id]; G1.hide = false; N.put('barrel', -144, D(-144) + 15, { s: 1.5 }); Lens.hero(P.id, -140, D(-140) - 9, { s: HS, face: 1, hands, pose: won ? 'cheer' : '', stun: tied, mood: won ? 'happy' : P.sink ? 'scared' : P.goose > 0 ? 'wow' : P.slip > 0 ? 'sad' : P.horn > 0 || P.cb > 4 ? 'happy' : P.air ? 'wow' : 'fierce', gaze: [1, 0] }); G1.hide = true;
    if (hands) N.live(c => { const L = hands.map(([x, y]) => [-140 + x * HS, D(-140) - 9 + y * HS, -140 + x * HS + 19, D(-140) - 9 + y * HS + (hit ? 12 : 2)]); Quill.lines(c, L, 5, '#231720', { a: 0, b: 0, wob: 0 }); Quill.lines(c, L, 3, '#c9a070', { a: 0, b: 0, wob: 0 }); for (const l of L) { c.fillStyle = '#d9c7a0'; c.strokeStyle = '#231720'; c.lineWidth = 1.5; c.beginPath(); c.arc(l[2], l[3], 4.2, 0, TAU); c.fill(); c.stroke(); } });
    if (P.slip > 0) for (let i = 0; i < 6; i++) N.put('fish', -40 + i * 26, D(-40 + i * 26) - 8 - Math.abs(Math.sin(t * 11 + i * 1.8)) * 26, { rot: Math.sin(t * 14 + i) * 1.2, s: 0.95 });
    if (P.item) { const k = P.item, q = 1 + 0.05 * Math.sin(t * 7); ctx.save(); ctx.translate(112, D(112) + 6); ctx.scale(q, 2 - q); if (k === 'goose') N.put('gooseSit', 0, -20, { s: 1 }); else if (k === 'horn') { N.put('barrel', 0, -14, { s: 0.8, rot: 0.24 }); N.put('horn', 0, -46, { s: 0.95, rot: Math.sin(t * 4) * 0.08 }); } else N.put('herring', 0, -20, { s: 1.05 }); ctx.restore(); }
    N.ship(0, 0, Object.assign({ front: true }, K1)); if (P.goose > 0) N.put('goose' + ((t * 9 | 0) & 1), -86, dy - 62 + Math.sin(t * 21) * 5, { s: 0.92, rot: Math.sin(t * 17) * 0.16 }); ctx.restore();
    if (!st.end && !P.sink && !o.plain) ring(st, P, e);
    if (st.sea.night || st.sea.storm) { const [x, y] = shipAt(st, P, 118, -118); Lumen.lamp(x, y, 190 * s + 40, '#ffcf80', 0.8); const [a, b] = shipAt(st, P, -120, -110); Lumen.lamp(a, b, 130, '#ffe0a8', 0.6); }
  }
  // the ring that closes round the drum; six beads count the perfect beats in a row
  const ring = (...a) => SeaPen.bare(() => ringed(...a));
  function ringed(st, P, e) {
    const [x, y] = shipAt(st, P, -84, N.deck(-86) - 28), t = st.clock, w = win(P), z = Math.max(0.78, P.s) * 1.05, r0 = 23 * z; ctx.save(); ctx.translate(x, y); const on = Math.abs(e - 1) <= w, k = clamp(1 - e, -0.5, 1), r = Math.max(6, r0 + (k > 0 ? k * 76 : k * 26) * z), a = !live() ? 0 : P.crab > 0 ? 0.25 : clamp((e - 0.12) * 3, 0, 1);
    ctx.globalAlpha = 0.9; ctx.lineWidth = 6 * z; ctx.strokeStyle = 'rgba(24,14,20,0.55)'; circle(0, 0, r0); ctx.stroke(); ctx.lineWidth = 3 * z; ctx.strokeStyle = on ? '#fff6c8' : 'rgba(255,255,255,0.75)'; circle(0, 0, r0); ctx.stroke();
    if (a > 0) { ctx.globalAlpha = a; ctx.lineWidth = (on ? 9 : 6) * z; ctx.strokeStyle = 'rgba(24,14,20,0.6)'; circle(0, 0, r); ctx.stroke(); ctx.lineWidth = (on ? 6 : 3.4) * z; ctx.strokeStyle = on ? '#f3c65a' : e > 1 ? '#d9694a' : PCOL[P.id]; circle(0, 0, r); ctx.stroke(); }
    ctx.globalAlpha = 1; for (let i = 0; i < 6; i++) { const A = -1.35 + i * 0.42, X = Math.cos(A) * (r0 + 10 * z), Y = Math.sin(A) * (r0 + 10 * z), f = i < P.cb; ctx.fillStyle = f ? '#f3c65a' : 'rgba(255,255,255,0.25)'; ctx.strokeStyle = 'rgba(24,14,20,0.7)'; ctx.lineWidth = 1.4; circle(X, Y, (f ? 4 + (i === P.cb - 1 ? P.drum * 3 : 0) : 2.6) * z); ctx.fill(); ctx.stroke(); } ctx.restore(); void t;
  }

  /* ---------- drawing: the race ---------- */
  function thing(st, o, i, line) {
    const t = st.clock, s = LR.SC[i], y = line(o.x), bob = Math.sin(t * 2 + o.bob) * 3 * s, put = (k, q) => N.put(k, o.x, y + 6, q);
    if (o.k === 'g') { ctx.save(); ctx.translate(o.x, y - 4 + bob); ctx.rotate(Math.sin(t * 2.2 + o.bob) * 0.14); N.put('chest', 0, 0, { s: s * 1.35 }); ctx.restore(); if (Math.sin(t * 2.6 + o.bob) > 0.96) FX.glint(o.x + rnd(-20, 20), y - 40, '#fffbe0', 12); }
    else if (o.k === 'r') { put('skerry' + o.v, { s: s * 0.8 }); if (st.sea.storm || st.sea.night) { N.put('buoy', o.x - 58 * s, y + 12, { s: s * 0.95, rot: Math.sin(t * 2.4 + o.bob) * 0.16 }); if ((t * 1.6 + o.bob) % 1 < 0.6) Lumen.lamp(o.x - 58 * s, y - 34 * s, 120 * s, '#ff9a5a', 0.9); } } else if (o.k === 'b') N.put('berg' + (o.v % 3), o.x, y + 8, { s: s * [0.8, 0.5, 0.42][o.v % 3] }); else if (o.k === 'w') put('wreck', { s: s * 0.72, rot: Math.sin(t * 1.4) * 0.03 }); else if (o.k === 'f') N.put('floe', o.x, y - 1 + bob * 0.6, { s: s * 1.05, rot: Math.sin(t * 1.5 + o.bob) * 0.03 });
    else if (o.up > 0) { const q = ease(o.up), hum = Math.sin(t * 1.4 + o.bob) * 3; if (o.k === 'W') { N.put('whale', o.x, y + (1 - q) * 110 * s + hum + 6, { s: s * 0.92 }); if (o.up >= 1) SeaPen.jet(o.x + 34 * s, y - 52 * s, 74 * s * (0.8 + 0.2 * Math.sin(t * 5)), 17 * s, t, SeaPen.spray(NordPen.P[st.sea.pal]), { out: 1.6, foot: 0 }); }
      else { const h = 92 * q * s; N.body(N.loop(o.x - 140 * s, o.x + 140 * s, y + 40 * s + (1 - q) * 90 + hum, h, 38 * s, t * 1.3), 38 * s, { flow: Math.floor(t * 1.3) }); } }
  }
  // a field of ice: one row of slabs behind the ship, the others in front of it; broken to bits where somebody came through
  function ice(st, i, line, front) {
    const V = Cam.view(), s = LR.SC[i], step = 92 * s, t = st.clock, rows = front ? i < 2 ? [24, 46] : [26, 52, 80] : [-3];
    for (const [a, b] of st.sea.ice) {
      const x0 = a + LR.X0, x1 = b + LR.X0; if (x1 < V.x - 100 || x0 > V.x + V.w + 100) continue;
      rows.forEach((dy, n) => { const n0 = front ? n + 1 : 0; for (let k = Math.max(0, Math.floor((V.x - 100 - x0) / step)); x0 + k * step < Math.min(x1, V.x + V.w + 100); k++) {
        const x = x0 + (k + 0.5 + (n0 % 2) * 0.5) * step, r = hash(k, i * 5 + n0 + 3), m = r % 3, z = s * (1.06 + n0 * 0.04), y = line(x) + dy * s; if (x >= st.cut[i]) { N.put('slab' + m, x, y + Math.sin(t * 1.3 + k + n0) * 1.4, { s: z }); continue; }
        if (n0 > 1) { N.put('slab' + m, x + Math.sin(t * 0.9 + r) * 5, y + 4 + Math.sin(t * 2 + k) * 2.4, { s: z * 0.8, rot: Math.sin(t * 1.3 + r) * 0.06 }); continue; }
        for (const d of [-1, 1]) N.put('slab' + (m + d + 3) % 3, x + d * 21 * s, y + (d > 0 ? 9 : -5) * s + Math.sin(t * 2.6 + k * d) * 3, { s: s * (0.36 + r % 9 * 0.014), rot: Math.sin(t * 1.7 + r) * 0.2 });
      } });
    }
  }
  // whoever came to look, beside the way
  function crowd(st) {
    const V = Cam.view(), t = st.clock, S = st.sea, y = LR.LY[0] - 34, goal = LR.X0 + S.len; if (!S.ice) { if (V.x < 1500) N.shore(LR.X0 - 40, y - 10, t, -1, S.night); if (V.x + V.w > goal - 700) N.shore(goal + 330, y - 10, t, 1, S.night || S.storm); }
    for (let k = Math.max(1, Math.floor(V.x / 760) - 1); k * 760 < V.x + V.w + 300; k++) {
      const r = hash(k, 5), x = k * 760 + r % 260, on = x > 1500 && x < goal - 500; if (!on && !S.ice) continue; const Y = y + r % 12, m = r % 5;
      const up = i => Math.max(0, Math.sin(t * 6 + i * 1.4 + k)), folk = (i, X, y1) => N.put('folk' + (i + r) % 8 + (Math.sin(t * 5 + i * 2 + k) > 0 ? '' : 's'), X, y1 - up(i) * 8, { s: 0.52, flip: i & 1 });
      if (S.ice) { N.put('floe', x, Y, { s: 0.92 }); for (let i = 0; i < 3 + r % 2; i++) if (m < 2) folk(i, x - 52 + i * 32, Y - 8); else N.put('puffin' + (up(i) > 0.5 ? '!' : ''), x - 48 + i * 27, Y - 8 - up(i) * 7, { s: 1.1, flip: i & 1 }); if (m === 1) N.put('berg1', x + 260, Y + 4, { s: 0.6 }); continue; }
      if (m === 0) N.put('stack' + (r >>> 3) % 2, x, Y + 8, { s: 0.46 }); else if (m === 4) { N.put('beacon', x, Y + 4, { s: 0.72 }); if (S.night || S.storm) N.fire(x, Y - 154, 1, t, 1); } else { N.put('skerry' + r % 3, x, Y + 6, { s: 0.72 }); const X = x + 186, b = Math.sin(t * 1.9 + k) * 1.5; N.put('logs', X, Y + 2 + b, { s: 0.94 }); for (let i = 0; i < 4; i++) folk(i, X - 66 + i * 34, Y - 5 + b); N.put('barrel', X + 72, Y - 24 + b, { s: 0.9, rot: 0.24 }); }
    }
    // the old friend swims along
    if (S.night) { const X = st.camx + 150 + Math.sin(t * 0.4) * 130, hx = X + 250, hy = LR.LY[0] - 84 + Math.sin(t * 1.5) * 7; for (const [d, w, h] of [[-330, 190, 52], [-90, 200, 64]]) N.body(N.loop(X + d - w / 2, X + d + w / 2, LR.LY[0] - 6, h, 24, t * 1.5), 24, { flow: Math.floor(t * 1.5) }); const q = []; for (let i = 0; i <= 14; i++) { const u = i / 14; q.push([X + 130 + u * u * 96, LR.LY[0] + 40 + (hy + 8 - LR.LY[0] - 40) * Math.sin(u * 1.5708)]); } N.body(q, 27, {}); N.head(hx, hy, { s: 0.52, mood: 'sweet', open: 0.14 + 0.1 * Math.sin(t * 4), look: [-0.6, 0.5], blink: t % 2.9 < 0.12 }); }
  }
  function race(st) {
    const S = st.sea, t = st.clock, V = Cam.view(), goal = LR.X0 + S.len, gate = goal > V.x - 400 && goal < V.x + V.w + 400; crowd(st); if (gate) N.put('post', goal + 120, LR.LY[0] - 14, { s: 0.74 });
    for (let i = 0; i < 3; i++) {
      const line = x => LR.LY[i] - sea(st, i, x), s = LR.SC[i], sc = 0.4 + s * 0.4; N.water(S.pal, 'back', line, { dy: -9 * s, sc, cut: i < 2 ? 230 : 0 }); if (i === 0) Lumen.mark(); if (S.ice) ice(st, i, line);
      for (const x of [goal]) if (gate) N.put('buoy', x, line(x) + 6, { s: s * 1.1, rot: Math.sin(t * 2 + i) * 0.12 }); if (V.x < LR.X0 + 700 && i !== 1) N.put('buoy', LR.X0 + 190 * s, line(LR.X0 + 190 * s) + 24 * s, { s: s * 0.9 });
      for (const o of st.ob) if (o.lane === i && !o.gone && o.x > V.x - 200 && o.x < V.x + V.w + 200) thing(st, o, i, line);
      for (const P of st.P) if (Math.round(clamp(P.ly, 0, 2)) === i) shipDraw(st, P);
      N.water(S.pal, 'front', line, { sc, cut: i < 2 ? 170 : 0 }); N.foam(S.pal, line, { t: t + i * 3 }); if (S.ice) ice(st, i, line, true);
    }
    if (gate) { N.put('post', goal - 120, LR.LY[2] + 52, { s: 1.02 }); N.banner(goal + 120, LR.LY[0] - 14 - 210, goal - 120, LR.LY[2] + 52 - 284, t); }
  }
  function loose(st) { for (const q of st.shots) { if (q.k === 'fish') N.put('herring', q.x, q.y, { rot: q.rot, s: 0.95 }); else N.put('goose' + ((q.t * 11 | 0) & 1), q.x, q.y, { s: 1, flip: q.flip }); if (q.k === 'fish' && !st.sea.whirl && q.t / q.T > 0.15) { const y = laneY(q.lane); const L = [], a = 66 - q.t / q.T * 30, b = 15 - q.t / q.T * 6; for (let i = 0; i < 5; i++) { const p = []; for (let j = 0; j <= 5; j++) { const w = q.t * 4 + i * 1.2566 + j * 0.18; p.push((q.tx || q.x) + Math.cos(w) * a, y - 6 + Math.sin(w) * b); } L.push(p); } N.live(c => { Quill.lines(c, L, 6.6, 'rgba(38,20,14,0.6)', { smooth: true, a: 0.4, b: 0.4, wob: 0 }); Quill.lines(c, L, 4, '#d9583c', { smooth: true, a: 0.4, b: 0.4, wob: 0 }); }); } } for (const b of st.bits) if (b.k === 'fish') N.put('fish', b.x, b.y, { rot: b.r }); else N.put('goose' + ((b.t * 13 | 0) & 1), b.x, b.y, { flip: true, s: 0.95 }); }
  function maelstrom(st) {
    const t = st.clock, sp = st.t; N.maelstrom(LR.CX, LR.CY, t * (1 + Math.min(1, sp / 40) * 0.5), { top: LR.CY - 262 }); Lumen.mark(); const list = [];
    // what drifts here lies in the water: its foot is under it (dip px), and a lip of foam runs along in front, w to each side
    const float = (x, y, w, dip, fn) => { ctx.save(); ctx.beginPath(); ctx.moveTo(x - w * 2, y - 220); ctx.lineTo(x + w * 2, y - 220); ctx.lineTo(x + w * 2, y); ctx.quadraticCurveTo(x, y + w * 0.3, x - w * 2, y); ctx.closePath(); ctx.clip(); fn(y + dip); ctx.restore(); N.put('cap', x, y - w * 0.04, { s: w / 96 }); };
    for (const o of st.ob) {
      const [x, y] = B.at(LR.CX, LR.CY, o.r, o.a), s = 0.5 + 0.12 * Math.sin(o.a), hum = Math.sin(t * 3 + o.bob) * 2;
      list.push([y, () => { if (o.k === 'g') float(x, y, 40 * s * 1.5, 7 * s, Y => N.put('chest', x, Y + hum, { s: s * 1.5, rot: Math.sin(t * 2 + o.bob) * 0.16 })); else if (o.k === 'w') float(x, y, 172 * s * 0.62, 4, Y => N.put('wreck', x, Y + hum, { s: s * 0.62, rot: Math.cos(o.a) * 0.2, flip: Math.sin(o.a) < 0 })); else { float(x + 20, y - 2, 26 * s * 1.4, 8 * s, Y => N.put('buoy', x + 20, Y + hum * 0.6, { s: s * 1.4, rot: Math.sin(t * 2) * 0.2 })); float(x - 13, y, 40 * s, 5 * s, Y => N.put('barrel', x - 13, Y - hum * 0.6, { s: s * 2, rot: Math.sin(t * 2.4 + o.bob) * 0.3 })); } }]);
    }
    for (const P of st.P) if (!(P.sink > 1.1)) list.push([P.y + 4, () => { const [x, y] = [P.x, P.y]; { const W1 = [], W2 = []; for (let i = 0; i < 9; i++) for (const [q, d] of [[W1, 7], [W2, -9]]) q.push(...B.at(LR.CX, LR.CY, P.r + d + i * d * 0.2, P.a + 0.06 + i * 0.09)); N.live(c => { for (const q of [W1, W2]) Quill.line(c, q, 5, rgbaOf(NordPen.P.storm.foam, 0.6), { smooth: true, a: 0, b: 0.9, wob: 0 }); }); } shipDraw(st, P); ctx.save(); ctx.globalAlpha = 0.8; for (const d of [-50, 0, 50]) N.put('cap', x + d * P.s * 1.8, y + 7, { s: 0.4 }); ctx.restore(); }]);
    list.sort((a, b) => a[0] - b[0]); for (const q of list) q[1]();
    // the one that went down comes back up, by a way of its own
    for (const P of st.P) if (P.sink > 1.2) { const u = Math.min(1, (P.sink - 1.2) / 1.2), x = LR.CX + u * 330 * (P.id ? 1 : -1), y = LR.CY + 60 - Math.sin(u * 2.6) * 330, keep = { x: P.x, y: P.y, s: P.s, rot: P.rot, fx: P.fx }; SeaPen.jet(LR.CX, LR.CY + 130, 40 + 270 * Math.sin(Math.min(1, u * 1.6) * 1.57), 46, t, SeaPen.spray(NordPen.P.storm)); Object.assign(P, { x, y, s: 0.46, rot: u * 9, fx: 1 }); shipDraw(st, P, { plain: true }); Object.assign(P, keep); }
  }

  Object.assign(MODES.longshiprace, {
    // everything that only shows in a later round, for the painters in the background
    pictures() { N.pictures(['gold', 'ice', 'storm', 'moon'], [...[0, 1, 2, 3, 4].flatMap(i => [`crew${i}fear`, `crew${i}joy`]), 'puffin!', 'whale', 'gooseSit', 'goose0', 'goose1', 'herring', 'fish', 'horn', 'tok0', 'tok1', 'sail-pip', 'sail-bo', 'sail-gold', 'floe']); N.swirl(); if (Quill.scouting) Backdrop.get('w34open'); for (const n of ['gold', 'ice', 'storm', 'moon']) QWater.sheet(32, SeaPen.spray(NordPen.P[n])); QWater.sheet(80, SeaPen.spray(NordPen.P.storm)); },
    backdrop() {
      const st = G.mst; if (!st.P) return true; const S = st.sea, t = st.clock, was = Cam.y, y0 = S.whirl ? Cam.sy(LR.CY - 262) : Cam.sy(LR.LY[0]); Cam.y = Cam.mapH() - H / Cam.z - 20; ctx.save(); ctx.translate(0, y0 - (S.whirl ? 372 : 448)); Backdrop.draw('w34' + S.look); ctx.restore(); Cam.y = was;
      for (const q of st.bolts) if (q.t < 0.34 && (q.t * 20 | 0) % 3 !== 1) MODES.serpentchase.bolt(q); if (S.whirl) return true;
      SeaPen.bare(() => { ctx.fillStyle = NordPen.P[S.pal].mid; ctx.fillRect(0, y0 - 24, W, H); }); const big = S.storm ? 2 : 1; N.swell(S.pal, y0 - 40, 3 * big, 170, 0.4, t, 1, 0.4); N.swell(S.pal, y0 - 22, 5 * big, 230, 0.62, t + 5, 1, 0.5); return true;
    },
    draw() { const st = G.mst; if (!st.P) return; if (st.sea.whirl) maelstrom(st); else race(st); loose(st); },
    drawTop() {
      const st = G.mst; if (!st.P) return; const S = st.sea, t = st.clock, V = Cam.view();
      SeaPen.fx(NordPen.P[S.pal]); if (S.storm || S.whirl) N.rain(V, t, S.storm ? 1 : 0.35); if (S.ice) N.snow(V, t); else N.spray(V, t, S.pal, S.storm ? 520 : 240); if (S.look === 'gold' || S.look === 'ice') N.gulls(V, t);
      if (S.night && st.end && Math.random() < 0.09) { const x = V.x + rnd(0.15, 0.85) * V.w, y = V.y + rnd(60, 230), c = ['#ff8a6a', '#ffd447', '#6affc0', '#7ac8ff', '#ff8ad8'][Math.random() * 5 | 0]; (st.fw = st.fw || []).push({ x, y, t, c: Math.random() * 5 | 0 }); Lumen.flash(c, 0.1); Sfx.play('ssBurst', Math.random() * 5 | 0); }
      if (st.fw) { st.fw = st.fw.filter(f => t - f.t < 1.7 && t >= f.t); for (const f of st.fw) SeaPen.firework(f.x, f.y, 150, (t - f.t) / 1.7, f.c); }
    },
    hud() {
      const st = G.mst; if (!st.P || !G.match) return; const S = st.sea, z = hudBig() ? 1.25 : 1, on = G.match.phase === 'live' && !st.end, V = Cam.view(), R = V.x + V.w;
      // how far it still is
      if (!S.whirl && (on || st.end)) { const w = 300 * z, x0 = W / 2 - w / 2, y = 86 * z, at = x => x0 + clamp((x - LR.X0) / S.len, 0, 1) * w; N.live(c => { SeaPen.cable(c, [x0, y, x0 + w / 2, y + 2, x0 + w, y], 4 * z, '#c9aa7c'); Quill.line(c, [x0 + w, y + 7 * z, x0 + w, y - 18 * z], 3.4 * z, '#231720', { a: 0, b: 0, wob: 0 }); Quill.line(c, [x0 + w, y + 7 * z, x0 + w, y - 18 * z], 1.8 * z, '#a17a52', { a: 0, b: 0, wob: 0 }); c.fillStyle = '#a23f30'; c.strokeStyle = '#231720'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x0 + w + 1, y - 18 * z); c.lineTo(x0 + w + 15 * z, y - 13 * z); c.lineTo(x0 + w + 1, y - 7 * z); c.closePath(); c.fill(); c.stroke(); }); for (const P of [...st.P].sort((a, b) => a.x - b.x)) N.put('tok' + P.id, at(P.x), y, { s: 0.86 * z }); }
      if (!on) return; for (const o of st.ob) if (!S.whirl && !o.gone && o.k !== 'g' && o.x > R && o.x < R + 460) N.warn(o.k === 'W' || o.k === 's' ? 'hop' : 'turn', Cam.sy(LR.LY[o.lane] - 26), (o.x - R) / 460);
      for (const P of st.P) {
        if (VIKING.quiet(P.id) || P.sink) continue; const q = plan(st, P.id), at = shipAt(st, P, -140, N.deck(-140) - 84), say = (w, s) => HUD.prompt(P.id, w, s, { at });
        if (q.inc && q.inc.t > 0.05 && !q.whirl && q.inc.lane === P.lane) say(P.lane > 0 ? 'up' : 'down', 'Dodge!'); else if (P.item && (st.round < 4 || G.time - P.itemT > 2.5)) say(['left', 'right'], P.item === 'horn' ? 'Blow it!' : 'Throw!'); else if (q.whirl && P.r < LR.hole + 100) say('up', 'Out!');
        else if (!q.whirl && st.round < 3) { const o = st.ob.find(b => !b.gone && !b.done[P.id] && b.lane === P.lane && 'rbw'.includes(b.k) && b.x > P.x && b.x - P.x < 640); if (o) { const free = l => l >= 0 && l < 3 && !st.ob.some(b => !b.gone && b.lane === l && 'rbw'.includes(b.k) && Math.abs(b.x - o.x) < 200); say(free(P.lane - 1) ? 'up' : 'down', ''); } }
        if (st.round === 1 && st.t < 11 && Math.abs(q.e - 1) < 0.2 && q.ready) say('act', 'Now!');
      }
    },
  });

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    lrDrum(c, id) { const n = Math.max(0, c), f = (id ? 92 : 78) * (c < 0 ? 0.86 : 1); this.tone(f * 1.7, 0.22, 'sine', c < 0 ? 0.09 : 0.14, f * 0.6); this.noise(0.05, { f: 900, to: 240, vol: 0.09 }); this.noise(0.22, { f: 700, to: 1700, vol: 0.02 }, 0.1); if (c > 0) { const q = 330 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14][n] / 12); this.tone(q, 0.1, 'triangle', 0.035); if (n > 3) this.tone(q * 1.5, 0.12, 'triangle', 0.024, null, 0.04); } this.tone(id ? 196 : 165, 0.1, 'sawtooth', 0.011, id ? 165 : 139, 0.05); },
    lrCrab() { for (let i = 0; i < 5; i++) this.tone(rnd(240, 520), 0.06, 'square', 0.028, 150, i * 0.045); this.noise(0.24, { f: 1400, to: 300, vol: 0.07 }); },
    lrSail() { this.noise(0.4, { f: 300, to: 1800, vol: 0.09 }); [523, 659, 784].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.04, null, i * 0.06)); },
    lrSteer() { this.noise(0.16, { f: 900, to: 1900, vol: 0.05 }); this.tone(240, 0.1, 'triangle', 0.02, 330); },
    lrShove() { this.tone(120, 0.2, 'square', 0.08, 52); this.noise(0.18, { f: 1300, to: 240, vol: 0.18 }); this.tone(820, 0.07, 'triangle', 0.03, 380, 0.03); },
    lrIce(k) { const q = k || 1; this.noise(0.22, { f: 5200, to: 1500, vol: 0.09 * q }); for (let i = 0; i < 4; i++) this.tone(rnd(1500, 3400), 0.05, 'triangle', 0.018 * q, 900, i * 0.03); },
    lrCrash() { this.noise(0.34, { f: 1700, to: 160, vol: 0.22 }); this.tone(100, 0.3, 'square', 0.07, 40); },
    lrChest() { [659, 880, 1175].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.045, null, i * 0.05)); this.tone(300, 0.08, 'square', 0.03, 180); },
    lrThrow() { this.noise(0.24, { f: 500, to: 2400, vol: 0.09 }); this.tone(230, 0.2, 'triangle', 0.04, 520); },
    lrFish() { this.noise(0.26, { f: 1100, to: 200, vol: 0.2 }); for (let i = 0; i < 6; i++) this.tone(rnd(300, 700), 0.05, 'sine', 0.05, rnd(700, 1200), 0.05 + i * 0.07); },
    lrHonk() { for (const d of [0, 0.15]) { this.tone(410, 0.12, 'sawtooth', 0.045, 330, d); this.tone(620, 0.12, 'square', 0.02, 500, d); } },
    lrHorn() { this.tone(146, 0.9, 'sawtooth', 0.07, 150); this.tone(220, 0.8, 'sawtooth', 0.045, 226, 0.06); this.tone(293, 0.7, 'square', 0.02, 300, 0.12); this.noise(1.1, { f: 400, to: 2200, vol: 0.09 }, 0.1); },
    lrWhale() { this.tone(170, 0.8, 'sine', 0.09, 420); this.tone(120, 0.6, 'sine', 0.06, 260, 0.2); this.noise(0.5, { f: 600, to: 3000, vol: 0.1 }); },
    lrBlow() { this.noise(0.7, { f: 2600, to: 900, vol: 0.07 }); this.tone(130, 0.7, 'sine', 0.05, 200); },
    lrSurf() { this.noise(0.9, { f: 500, to: 2600, vol: 0.09 }); this.tone(330, 0.4, 'triangle', 0.03, 880); },
    lrRoll() { this.noise(1.8, { f: 160, to: 700, vol: 0.16 }); this.tone(56, 1.4, 'sine', 0.08, 90); },
    lrStart() { this.tone(196, 0.5, 'sawtooth', 0.06, 200); this.tone(294, 0.5, 'sawtooth', 0.05, 300, 0.1); this.tone(110, 0.3, 'sine', 0.13, 50); },
    lrWin() { [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'sawtooth', 0.028, null, i * 0.09)); [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f / 2, 0.3, 'triangle', 0.04, null, i * 0.09)); },
  });

  defineOutfit('w34race', {
    pip: [['tunic', { col: '#e8c14a', belt: '#8a2c22' }], ['winghelm', { col: '#a7adb0', trim: '#b8392c' }]],
    bo: [['vest', { col: '#4fa07a', trim: '#f4ead2' }], ['viking', { col: '#8a5cc0', horn: '#dff4ff', trim: '#f4ead2' }]],
  });

  VIKING.defs.longshiprace = {
    name: 'Longship Race', recordName: 'Longship Race 2', world: 33, drawn: true, noTiles: true, kind: 'versus', mode: 'longshiprace', ownStep: true, noFalls: true, outfit: 'w34race', big: true,
    scenes: ['w34gold', 'w34ice', 'w34open', 'w34storm', 'w34moon'],
    cam: { zoom: 1, min: 0.6, look: 0, pad: [60, 60], leash: false, y: 0.5 },
    match: { bestOf: 5, roundTime: LR.cap },
    act: { label: 'drum' },
    legend: { pip: '<kbd>W</kbd><kbd>S</kbd> steer <kbd>A</kbd><kbd>D</kbd> throw', bo: '<kbd>↑</kbd><kbd>↓</kbd> steer <kbd>←</kbd><kbd>→</kbd> throw', pad: 'stick steers and throws,' },
    tip: 'Beat your drum when the ring touches it: the crew rows to it! Steer round the rocks, shove the other ship, and throw what floats in the chests.',
    switches: {}, signs: [],
    map: [...Array(27).fill('.'.repeat(500)), '.'.repeat(14) + '12' + '.'.repeat(484), ...Array(12).fill('.'.repeat(500))],
  };
})();

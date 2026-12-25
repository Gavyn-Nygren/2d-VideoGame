/* Pip & Bo - 27-4 Robot Rumble (rebuilt Dec 2026; versus, best of 5): build your robot while you fight with it.
   Gavyn's pick: "grab parts off a belt to build your own robot fast, then the robots wrestle to push each other off the
   platform". Each sits in a round glass cockpit on a bare little robot. Parts hang on hooks over the arena and drop at GO:
   drive into one and it bolts itself on. Legs change how you move, the arm is what your action button does:
     legs   wheel (fast), springs (high jumps, and a stomp), treads (heavy, hard to push), jets (hold jump to hover)
     arms   glove (long punch), hammer (slow and hard), saw (cuts as long as it touches), flamer, magnet
   Action: a quick strike. Keep holding: the arm charges, and letting go gives the big one of that arm: a rocket punch, a
   slam with a shock wave, a flying saw blade, a fireball, or the magnet's pull, which steals the other one's arm.
   ▼: duck behind the shield. It stops quick strikes ("Clonk!", and the striker is thrown off), not big ones.
   A robot is made of plates (RUM.hp). Every hit knocks some off; a big hit knocks the arm off too, and it lies there for
   whoever is there first. No plates left: it falls to bits. A fall off the edge costs plates as well.
   Parts keep coming on small parachutes; after 15 s the Mega Core makes whoever gets it a giant for a while; after 36 s
   the arena overloads and everything counts double.
   Five rounds, five arenas (RUM_ARENAS), each with dangers of its own:
     1 The Pit        saws that come up out of the floor, jets of fire
     2 The Press      two belts, a press in the middle, shredders at the ends
     3 Storm Crane    a steel beam on chains that tips, a wrecking ball, lightning
     4 Foundry        plates that sink into molten steel, ladles that pour
     5 The Giant      a tray in the hands of a giant who slaps, blows, sneezes and tips it
   The dangers are zones (st.Z): a box, and in how many seconds it bites. The rules, the warning lights and the computer all
   read the same list. Chance only decides which parts come. Every top-level name begins with RUM / rum, sounds with rb. */
'use strict';

const RUM = {
  F: 820, mid: 900, cols: 60, rows: 40, g: 2100, hp: 18, hw: 38, h: 112, duck: 70, charge: 0.7, guard: 1.5, overAt: 36, megaAt: 15, megaT: 8, time: 58, fall: 3,
  LEGS: { '': { v: 250, a: 1500, j: 660, w: 0.95 }, wheel: { v: 440, a: 1250, j: 700, w: 0.95 }, spring: { v: 300, a: 1500, j: 960, w: 0.85 }, tread: { v: 255, a: 1500, j: 610, w: 1.7 }, jet: { v: 330, a: 1300, j: 690, w: 0.9 } },
  // wind = before it lands, act = how long it can land, rest = after; r = reach, push / up = how the other one flies
  ARMS: {
    '': { wind: 0.07, act: 0.11, rest: 0.2, r: 76, push: 300, up: 170, dmg: 1, big: { wind: 0.12, act: 0.24, rest: 0.34, r: 90, push: 620, up: 330, dmg: 2, dash: 640 } },
    glove: { wind: 0.06, act: 0.13, rest: 0.24, r: 124, push: 450, up: 200, dmg: 1, big: { wind: 0.12, act: 0.2, rest: 0.42, r: 262, push: 860, up: 380, dmg: 3 } },
    hammer: { wind: 0.2, act: 0.1, rest: 0.34, r: 112, push: 330, up: 430, dmg: 2, big: { wind: 0.3, act: 0.12, rest: 0.5, r: 130, push: 560, up: 640, dmg: 3, wave: 1 } },
    saw: { wind: 0.08, act: 0.42, rest: 0.2, r: 98, push: 150, up: 90, dmg: 1, tick: 0.24, big: { wind: 0.14, act: 0.06, rest: 0.5, r: 0, push: 420, up: 300, dmg: 2, shot: 'blade' } },
    flame: { wind: 0.05, act: 0.5, rest: 0.22, r: 178, push: 120, up: 60, dmg: 1, heat: 3.4, big: { wind: 0.14, act: 0.06, rest: 0.46, r: 0, push: 520, up: 420, dmg: 3, shot: 'ball' } },
    magnet: { wind: 0.09, act: 0.1, rest: 0.26, r: 142, push: 300, up: 150, dmg: 1, stun: 0.34, big: { wind: 0.16, act: 0.5, rest: 0.34, r: 460, push: 0, up: 0, dmg: 1, pull: 1 } },
  },
  NAME: { wheel: 'Wheel', spring: 'Springs', tread: 'Treads', jet: 'Jets', glove: 'Boxer', hammer: 'Hammer', saw: 'Saw', flame: 'Flamer', magnet: 'Magnet', plates: 'Repair', mega: 'MEGA CORE' },
  LEG: ['wheel', 'spring', 'tread', 'jet'], ARM: ['glove', 'hammer', 'saw', 'flame', 'magnet'],
};
const rumPing = (t, T1) => { const q = ((t / T1) % 2 + 2) % 2; return q < 1 ? q : 2 - q; }, rumEase = u => u * u * (3 - 2 * u);

// one arena each: S = the floors, step() moves them and lays the zones: M.zone(st, id, kind, x0, x1, y0, y1, secs, o)
const RUM_ARENAS = [
  { name: 'The Pit', hint: 'Saws below, fire in between!', scene: 'rbpit', look: 'pit', edge: 'wall', L: 170, R: 1630, S: () => [{ x0: 130, x1: 1670 }],
    step(st, a, dt, M) {
      const F = RUM.F, t = a.t, hot = st.hot; a.saws = [];
      for (let i = 0; i < 2; i++) { const T0 = t - 4.2, q = ((T0 % 6.4) + 6.4) % 6.4, up = T0 < 0 ? 0 : hot ? 1 : q < 0.35 ? q / 0.35 : q < 3.7 ? 1 : q < 4 ? (4 - q) / 0.3 : 0, next = T0 < 0 ? -T0 : q > 4 ? 6.4 - q : 9, u = rumEase(rumPing(Math.max(0, T0), hot ? 1.15 : 1.7)), x = i ? 1470 - 430 * u : 330 + 430 * u; a.saws.push({ x, up, warn: next < 1 ? 1 - next : 0, dir: rumPing(T0 + 0.02, 1.7) > rumPing(T0, 1.7) ? 1 : -1 }); if (up > 0.4 || next < 1) M.zone(st, 'saw' + i, 'saw', x - 48, x + 48, F - 52, F + 10, up > 0.4 ? 0 : next, { push: 340, up: 640, dmg: 1 }); }
      a.vents = []; const P = hot ? 3.3 : 4.8; [[245, 1555], [545, 1255], [900]].forEach((X, g) => { const T0 = t - 10 - g * P / 3, q = ((T0 % P) + P) % P, live = T0 > -0.9, on = T0 >= 0 && q < 0.95, next = on ? 0 : P - q; for (const x of X) { a.vents.push({ x, on: on ? Math.min(1, q * 8, (0.95 - q) * 8) : 0, warn: live && !on && next < 0.9 ? 1 - next / 0.9 : 0 }); if (live && (on || next < 0.9)) M.zone(st, 'vent' + x, 'fire', x - 36, x + 36, F - 250, F + 10, next, { push: 260, up: 560, dmg: 1 }); } if (on && q < dt * 1.5) { Sfx.play('rbFire'); } });
    } },
  { name: 'The Press', hint: 'Mind the middle!', scene: 'rbpress', look: 'press', edge: 'wall', L: 128, R: 1672, S: () => [{ x0: 90, x1: 806, belt: 1 }, { x0: 806, x1: 994 }, { x0: 994, x1: 1710, belt: -1 }],
    step(st, a, dt, M) {
      const F = RUM.F, t = a.t, hot = st.hot, C = 8.5, q = t % (C * 2), dir = q < C ? 1 : -1, near = (q % C) > C - 1; a.siren = near ? (q % C) - C + 1 : 0; const want = (hot ? 175 : 105) * dir * (near ? 0.25 : 1); a.v = approach(a.v === undefined ? want : a.v, want, 260 * dt); a.S[0].vx = a.v; a.S[2].vx = -a.v; a.roll = (a.roll || 0) + a.v * dt;
      for (const [i, x0, x1, s] of [[0, 60, 176, 1], [1, 1624, 1740, -1]]) M.zone(st, 'shred' + i, 'saw', x0, x1, F - 90, F + 10, 0, { push: 620, up: 420, dmg: 1, dir: s });
      const P = hot ? 2.7 : 3.9, T0 = t - 3.4, p = ((T0 % P) + P) % P, was = a.press || 0; a.press = T0 < 0 ? 0 : p < 0.09 ? p / 0.09 : p < 0.5 ? 1 : p < 1.4 ? 1 - rumEase((p - 0.5) / 0.9) : 0; const next = T0 < 0 ? -T0 : p < 0.3 ? 0 : P - p; a.warn = next > 0 && next < 1 ? 1 - next : 0; if (next < 1) M.zone(st, 'press', 'press', 806, 994, F - 300, F + 10, next > 0 ? next : 0, { push: 420, up: 120, dmg: 3, out: true }); if (was < 1 && a.press >= 1) { Sfx.play('rbPress'); Cam.kick(0, 10); FX.dust(820, F, -1, 7, '#c8b8a0'); FX.dust(980, F, 1, 7, '#c8b8a0'); FX.sparks(820, F - 6, 8, '#f0c47a'); FX.sparks(980, F - 6, 8, '#f0c47a'); }
    } },
  { name: 'Storm Crane', hint: 'It tips! Duck under the ball', scene: 'rbstorm', look: 'storm', edge: 'open', L: -200, R: 2000, S: () => [{ x0: 300, x1: 1500, cx: 900, slope: 0 }],
    step(st, a, dt, M) {
      const F = RUM.F, t = a.t, hot = st.hot, s = a.S[0]; let q = 0; for (const B of st.R) if (B.on === s) q += (B.x - s.cx) / 600 * M.weight(B); const want = clamp(q * (hot ? 0.17 : 0.105), -0.24, 0.24) + Math.sin(t * 0.9) * 0.022; a.w = (a.w || 0) + ((want - s.slope) * 9 - (a.w || 0) * 2.6) * dt; s.slope += a.w * dt;
      const P = hot ? 4.4 : 6.4, T0 = t - 6, k = Math.floor(T0 / P), p = T0 - k * P, d = k % 2 ? -1 : 1, near = T0 < 0 ? -T0 : P - p, u = p / 1.55; a.ball = null; if (T0 >= 0 && u < 1) { const X = -1020 + 2040 * u; a.ball = { x: 900 + d * X, y: F - 120 - 300 * (X / 1000) ** 2, d }; M.zone(st, 'ball', 'ball', a.ball.x - 52, a.ball.x + 52, a.ball.y - 52, a.ball.y + 44, 0, { push: 860, up: 340, dmg: 2, dir: d }); if (u < 0.1 && !a.whoosh) { a.whoosh = 1; Sfx.play('rbBall'); } } else a.whoosh = 0;
      a.come = near < 1.2 && !a.ball ? { d: (T0 < 0 ? 0 : k + 1) % 2 ? -1 : 1, k: 1 - near / 1.2 } : null; if (a.ball && u < 0.5) M.zone(st, 'ball2', 'ball', 640, 1160, F - 172, F - 76, Math.max(0.05, (0.42 - u) * 1.55), { ghost: true, dir: d }); if (a.come) M.zone(st, 'ball2', 'ball', 640, 1160, F - 172, F - 76, near + 0.55, { ghost: true, dir: a.come.d });
      const P2 = hot ? 3.2 : 5.2, T2 = t - 11, k2 = Math.floor(T2 / P2), p2 = T2 - k2 * P2; a.rods = []; for (const [i, x] of [[0, 470], [1, 900], [0, 1330]]) { const mine = ((T2 < 0 ? 0 : k2 + 1) % 2) === i, n2 = T2 < 0 ? -T2 : P2 - p2, on = T2 >= 0 && k2 % 2 === i && p2 < 0.16; a.rods.push({ x, warn: mine && n2 < 1.1 ? 1 - n2 / 1.1 : 0, on }); if (on || mine && n2 < 1.1) M.zone(st, 'bolt' + x, 'bolt', x - 92, x + 92, -200, F + 60, on ? 0 : n2, { push: 200, up: 420, dmg: 1, stun: 0.55 }); if (on && p2 < dt * 1.5) { Sfx.play('rbBolt'); st.flash = 1; Cam.kick(0, 8); FX.sparks(x, F - 20, 16, '#dfe6da'); } }
    } },
  { name: 'Foundry', hint: 'The plates sink!', scene: 'rbfoundry', look: 'foundry', edge: 'lava', L: -200, R: 2000, S: () => [{ x0: 210, x1: 640, y0: 820 }, { x0: 700, x1: 1100, y0: 820 }, { x0: 1160, x1: 1590, y0: 820 }],
    step(st, a, dt, M) {
      const F = RUM.F, t = a.t, hot = st.hot; a.lava = approach(a.lava || F + 128, F + (hot ? 84 : 128) + Math.sin(t * 1.3) * 5, 60 * dt);
      a.S.forEach((s, i) => { const load = st.R.reduce((n, B) => n + (B.on === s ? M.weight(B) : 0), 0); s.sink = clamp((s.sink || 0) + (load ? load * (hot ? 24 : 14) : -44) * dt, 0, 74); let deep = 0; if (i === 1) { const P = 9, T0 = t - 15, p = ((T0 % P) + P) % P, near = T0 < 0 ? -T0 : P - p; s.warn = near < 1.3 ? 1 - near / 1.3 : 0; if (T0 >= 0 && p < 4.3) deep = p < 0.8 ? rumEase(p / 0.8) : p < 3.3 ? 1 : 1 - rumEase(p - 3.3); s.deep = deep; if (deep > 0.35 || near < 1.3) M.zone(st, 'sunk', 'sink', 700, 1100, F - 20, F + 300, deep > 0.35 ? 0 : near + 0.4, { ghost: true }); if (T0 >= 0 && p < dt * 1.5) Sfx.play('rbSiren'); } const y = s.y0 + s.sink + deep * 170 + Math.sin(t * 1.7 + i * 2) * 3; s.vy = (y - s.y) / Math.max(dt, 1e-4); s.y = y; });
      const P = hot ? 2.5 : 3.6, T0 = t - 5, k = Math.floor(T0 / P), p = T0 - k * P; a.ladles = []; for (const [i, x] of [[0, 430], [1, 900], [0, 1370]]) { const g = (T0 < 0 ? 0 : k) % 2 === i, on = T0 >= 0 && g && p > 0 && p < 1.05, mine = on || (T0 < 0 ? i === 0 && -T0 < 1.1 : (k + 1) % 2 === i && P - p < 1.1), near = T0 < 0 ? -T0 : P - p; a.ladles.push({ x, on: on ? Math.min(1, p * 5, (1.05 - p) * 5) : 0, warn: mine && !on ? 1 - near / 1.1 : 0 }); if (mine) M.zone(st, 'pour' + x, 'fire', x - 46, x + 46, F - 700, F + 140, on ? 0 : near, { push: 330, up: 460, dmg: 1 }); if (on && p < dt * 1.5) Sfx.play('rbPour'); }
    } },
  { name: 'The Giant', hint: 'Watch his hands and his nose!', scene: 'rbgiant', look: 'giant', edge: 'open', L: -200, R: 2000, S: () => [{ x0: 330, x1: 1470, cx: 900, slope: 0 }],
    step(st, a, dt, M) {
      const F = RUM.F, t = a.t, hot = st.hot, s = a.S[0], P = hot ? 3 : 4.4, T0 = t - 4.4, k = Math.floor(T0 / P), p = T0 - k * P, L = st.flip ? ['slapR', 'slapL', 'blow', 'slapC', 'tip', 'sneeze'] : ['slapL', 'slapR', 'blow', 'slapC', 'tip', 'sneeze'], now = T0 < 0 ? '' : L[k % L.length], next = L[(T0 < 0 ? 0 : k + 1) % L.length], near = T0 < 0 ? -T0 : P - p, box = { slapL: [360, 760], slapR: [1040, 1440], slapC: [700, 1100] };
      a.ev = now; a.p = p; a.next = next; a.near = near; a.warn = near < 1.15 ? 1 - near / 1.15 : 0; a.palm = null; a.wind = 0; let tip = 0;
      if (now[0] === 's' && now[1] === 'l') { const [x0, x1] = box[now], d = p < 0.1 ? p / 0.1 : p < 0.55 ? 1 : p < 1.2 ? 1 - rumEase((p - 0.55) / 0.65) : 0; if (d > 0) a.palm = { x: (x0 + x1) / 2, d, side: now }; if (p < 0.3) M.zone(st, 'palm', 'press', x0, x1, F - 420, F + 60, 0, { push: 460, up: 300, dmg: 2, out: true }); if (p >= 0.1 && !a.hit) { a.hit = 1; Sfx.play('rbSlap'); Cam.kick(0, 13); s.dip = 26; for (let i = 0; i < 5; i++) FX.dust(x0 + (x1 - x0) * i / 4, F, i - 2, 3, '#e8dcc8'); } } else a.hit = 0;
      if (near < 1.15 && box[next]) { const [x0, x1] = box[next]; a.palm = a.palm || { x: (x0 + x1) / 2, d: 0, up: a.warn, side: next }; M.zone(st, 'palm', 'press', x0, x1, F - 420, F + 60, near, { push: 460, up: 300, dmg: 2, out: true }); }
      if (now === 'blow' && p < 1.7) { a.wind = Math.min(1, p * 4, (1.7 - p) * 4); for (const B of st.R) if (B.m === 'go') B.vx += clamp((B.x - 900) / 90, -1, 1) * (B.on ? 1050 : 760) * a.wind / M.weight(B) * dt; if (p < dt * 1.5) Sfx.play('rbBlow'); }
      if (now === 'tip' && p < 3) tip = Math.sin(p / 3 * 6.2832) * 0.2 * (st.flip ? -1 : 1); if (now === 'sneeze' && p >= 0.06 && !a.achoo) { a.achoo = 1; Sfx.play('rbSneeze'); Cam.kick(0, 16); st.flash = 0.35; FX.word('ACHOO!', 900, F - 330, '#dfe8cf', 70); s.dip = 34; for (const B of st.R) if (B.m === 'go' && B.on) { B.vy = -880 / Math.sqrt(M.weight(B)); B.vx += B.x < 900 ? -140 : 140; B.on = null; B.stun = Math.max(B.stun, 0.25); } } else if (now !== 'sneeze') a.achoo = 0;
      s.slope += (tip - s.slope) * Math.min(1, dt * 7); s.dip = (s.dip || 0) * Math.exp(-dt * 5); const y = F + s.dip + Math.sin(t * 1.1) * 5; s.vy = (y - s.y) / Math.max(dt, 1e-4); s.y = y;
    } },
];

/* ---------- the rules ---------- */
MODES.robotrumble = {
  test: { RUM, ARENAS: RUM_ARENAS },
  setup(st) { st.wordsUnder = [{ x0: 14, x1: 336, y0: 0, y1: 84 }, { x0: W - 336, x1: W - 14, y0: 0, y1: 84 }]; st.stat = { hits: [0, 0], big: [0, 0], parts: [0, 0], blocks: [0, 0], falls: [0, 0], steals: [0, 0] }; st.noHelp = !!this.testNoHelp; st.arms = []; st.legs = []; st.t = 0; st.hideMarks = true; st.R = null; st.crowd = 0; for (const p of G.players) p.hide = true; },
  roundLines() { const n = (G.match.round - 1) % RUM_ARENAS.length, A = RUM_ARENAS[this.testStage !== undefined ? this.testStage : n]; return [A.name, A.hint]; },
  // the kinds of parts come from a shuffled pile, so all of them turn up
  deal(st, slot) { const pile = slot === 'leg' ? st.legs : st.arms; if (!pile.length) { pile.push(...(slot === 'leg' ? RUM.LEG : RUM.ARM)); for (let i = pile.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pile[i], pile[j]] = [pile[j], pile[i]]; } } return pile.pop(); },
  rob(k, st) { return { k, x: RUM.mid + (k ? 480 : -480), y: RUM.F, vx: 0, vy: 0, face: k ? -1 : 1, leg: '', arm: '', hp: RUM.hp, max: RUM.hp, m: 'go', t: 0, on: null, atk: null, ch: 0, duck: 0, gs: 1, stun: 0, inv: 0, buf: 0, jb: 0, coy: 0, hz: {}, flash: 0, heat: 0, burn: 0, zap: 0, flat: 0, mega: 0, fuel: 1, roll: 0, walk: 0, mood: 'fierce', moodT: 0, sq: 0, sv: 0, bolt: {}, held: false, lean: 0, gold: 0 }; },
  resetRound(n, info) {
    const st = G.mst, i = this.testStage !== undefined ? this.testStage : (n - 1) % RUM_ARENAS.length, A = RUM_ARENAS[i]; Object.assign(st, { n, i, A, rt: 0, over: 0, winner: -1, hot: 0, slow: 1, Z: [], items: [], shots: [], bits: [], waves: [], flash: 0, told: {}, next: 5.2, drops: 0, core: 0, flip: Math.random() < 0.5, drop: 0, end: null, by: '' });
    st.a = { t: 0, S: A.S() }; for (const s of st.a.S) { s.y = s.y0 || RUM.F; s.vx = s.vx || 0; s.slope = 0; s.cx = s.cx || (s.x0 + s.x1) / 2; s.vy = 0; } G.particles.length = 0;
    st.R = [0, 1].map(k => { const B = this.rob(k, st), d = !info.suddenDeath && !st.noHelp ? info.wins[1 - k] - info.wins[k] : 0; if (d > 0) { B.gold = d * 2; B.hp = B.max = RUM.hp + B.gold; } B.on = this.under(st, B.x, RUM.F - 4, RUM.F + 4); return B; });
    const legs = [this.deal(st, 'leg'), this.deal(st, 'leg')], arms = [this.deal(st, 'arm'), this.deal(st, 'arm')]; for (const [slot, kind, x] of [['leg', legs[0], -330], ['arm', arms[0], -130], ['arm', arms[1], 130], ['leg', legs[1], 330]]) st.items.push(this.item(slot, kind, RUM.mid + x, RUM.F - 210, 'hook'));
    this.seat(st); st.A.step(st, st.a, 1e-4, this); st.Z.length = 0; Cam.reset(); this.lens(st, 0, true); Cam.reset();
  },
  item(slot, kind, x, y, m) { return { slot, kind, x, y, vx: 0, vy: 0, m, t: 0, r: 0, life: 9, skip: null, skipT: 0 }; },
  go() { const st = G.mst; for (const q of st.items) if (q.m === 'hook') { q.m = 'fall'; q.vy = 60; } Sfx.play('rbBell'); Sfx.play('mkCheer'); st.crowd = 1.2; },
  idle(dt) {
    const st = G.mst, m = G.match; if (!st.R) return; st.t += dt; for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; } if (m && (m.phase === 'end' || m.phase === 'over')) { this.run(st, dt, false); return; }
    // before the bell: they come down on their chains
    st.drop = Math.min(1, st.drop + dt / 1.15); const u = st.drop; for (const B of st.R) { const h = u < 1 ? (1 - u * u) * 560 : 0; if (B.y < RUM.F - 1 && h === 0) { B.sv = 5; Sfx.play('rbLand'); Cam.kick(0, 6); FX.dust(B.x, RUM.F, 0, 6); } B.y = (B.on ? this.top(B.on, B.x) : RUM.F) - h; B.t += dt; this.settle(B, dt); } this.seat(st); this.lens(st, dt); this.loose(st, dt); st.crowd = Math.max(0, st.crowd - dt * 0.6); st.a.v = st.a.v || 0;
  },
  // (the arena's name comes up once "GO!" has gone)
  step(dt) { const st = G.mst; st.t += dt; this.run(st, dt, true); if (!st.named && st.rt > 0.8 && !st.over) { st.named = true; HUD.chapter(st.A.name, st.A.hint); } },

  /* ---------- the floors ---------- */
  top(s, x) { return s.y + s.slope * (x - s.cx); },
  under(st, x, y0, y1) { let best = null, by = 1e9; for (const s of st.a.S) if (x > s.x0 - 14 && x < s.x1 + 14) { const y = this.top(s, x); if (y >= y0 - 8 && y <= y1 && y < by) { best = s; by = y; } } return best; },
  weight(B) { return RUM.LEGS[B.leg].w * (B.mega > 0 ? 1.9 : 1); },
  size(B) { return B.mega > 0 ? 1.42 : 1; },
  high(B) { return (RUM.h - (RUM.h - RUM.duck) * B.duck) * this.size(B) * (B.flat > 0 ? 0.5 : 1); },
  zone(st, id, kind, x0, x1, y0, y1, secs, o) { st.Z.push(Object.assign({ id, kind, x0, x1, y0, y1, in: secs, dmg: 1, push: 300, up: 300 }, o)); },

  run(st, dt0, live) {
    const a = st.a; st.slow = approach(st.slow, 1, dt0 * (st.over ? 0.75 : 2.4)); const dt = dt0 * st.slow; a.t += dt; st.rt += dt; st.flash = Math.max(0, st.flash - dt0 * 2.4); st.crowd = Math.max(0, st.crowd - dt * 0.5); st.Z.length = 0; st.A.step(st, a, dt, this);
    const [p, q] = G.players; for (const B of st.R) { const P = G.players[B.k], on = live && !st.over; this.move(st, B, on ? P.input : NO_INPUT, on && P.pendingJump, on && P.pendingAct, dt); P.pendingJump = P.pendingAct = false; }
    this.wrestle(st, dt); this.strikes(st, dt); this.fly(st, dt); this.bite(st, dt); this.loose(st, dt); this.supply(st, live && !st.over); this.pieces(st, dt);
    if (live && !st.over) { if (!st.hot && st.rt > RUM.overAt) { st.hot = 1; Sfx.play('rbSiren'); HUD.chapter('OVERLOAD!', 'Every hit counts double'); st.crowd = 1; Cam.kick(0, 8); } if (st.rt > RUM.time) { const d = st.R[0].hp - st.R[1].hp, w = d > 0 ? 0 : d < 0 ? 1 : st.last === undefined ? -1 : st.last; this.finish(st, w, 'More plates left!', false); } }
    if (st.over) { st.over += dt0; if (live && st.over > 0.75) { matchRoundEnd(st.winner, st.by); } const W2 = st.R[st.winner]; if (W2 && W2.m === 'go') { W2.mood = 'happy'; W2.moodT = 1; if (st.over > 0.9 && W2.on && !W2.stun) { W2.vy = -430; W2.on = null; Sfx.play('rbHop'); FX.dust(W2.x, W2.y, 0, 4); } } }
    this.seat(st); this.lens(st, dt0);
  },

  /* ---------- one robot ---------- */
  move(st, B, inp, jump, act, dt) {
    const L = RUM.LEGS[B.leg], A = st.a, O = st.R[1 - B.k]; B.t += dt; for (const q of ['stun', 'inv', 'buf', 'jb', 'coy', 'flash', 'burn', 'zap', 'flat', 'moodT', 'cd', 'let']) B[q] = Math.max(0, (B[q] || 0) - dt); for (const q in B.hz) B.hz[q] -= dt; B.heat = Math.max(0, B.heat - dt * 0.7); for (const q in B.bolt) B.bolt[q] = Math.max(0, B.bolt[q] - dt * 2.6);
    if (B.mega > 0) { B.mega -= dt; if (B.mega <= 0) { B.mega = 0; Sfx.play('rbShrink'); FX.ring(B.x, B.y - 60, 80, '#f0cc7a', 6, 0.4); } } if (B.m === 'gone') return; if (B.m === 'lift') { this.lifted(st, B, dt); return; }
    const free = B.stun <= 0 && B.flat <= 0; if (jump) B.jb = 0.13; if (act) B.buf = 0.16; const s = B.on; if (s) { B.coy = 0.09; B.fuel = Math.min(1, B.fuel + dt * 1.6); }
    // behind the shield: as long as the strength lasts
    const duck = free && inp.down && s && !B.atk && B.gs > 0.02; if (duck && !B.ducking) { B.ducking = true; B.dT = 0; Sfx.play('rbDuck'); } if (!duck) B.ducking = false; B.dT = (B.dT || 0) + dt; B.duck = approach(B.duck, B.ducking ? 1 : 0, dt * 11); B.gs = B.ducking ? Math.max(0, B.gs - dt / RUM.guard) : Math.min(1, B.gs + dt * 0.55); if (B.ducking && B.gs <= 0.02) { B.stun = 0.35; Sfx.play('rbFizz'); }
    // driving; the robots always look at each other
    const mv = free && !B.ducking ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0, slowk = (B.ch > 0.1 ? 0.62 : 1) * (B.atk && B.arm !== 'saw' && s ? 0.45 : 1) * (B.mega > 0 ? 1.1 : 1), want = mv * L.v * slowk, ac = L.a * (s ? 1 : 0.62) * (B.stun > 0 ? 0.35 : 1); if (mv || s) B.vx = approach(B.vx, want, (mv ? ac * (B.vx * mv < 0 ? 1.7 : 1) : ac * (B.leg === 'wheel' ? 0.7 : 1.25)) * dt); if (Math.abs(O.x - B.x) > 6 && !(B.atk && B.atk.t < 0.3) && O.m === 'go') B.face = O.x > B.x ? 1 : -1; B.mv = mv;
    if (s && s.slope) B.vx += RUM.g * s.slope * (B.leg === 'tread' ? 0.3 : 0.62) * (B.ducking ? 0.45 : 1) * dt;
    if (B.jb > 0 && B.coy > 0 && free && !B.ducking) { B.vy = -L.j; B.on = null; B.coy = B.jb = 0; B.sv = -5; Sfx.play(B.leg === 'spring' ? 'rbSpring' : 'rbHop'); FX.dust(B.x, B.y, 0, 4); }
    let g = RUM.g; if (!B.on && B.vy < -120 && !inp.jump && !B.stun) g *= 1.9; if (B.leg === 'jet' && !B.on && inp.jump && B.vy > -120 && B.fuel > 0 && free) { B.fuel -= dt / 0.95; B.vy = approach(B.vy, -70, 3200 * dt); g = 0; B.jet = 0.08; if (!B.jetS || B.t > B.jetS) { B.jetS = B.t + 0.13; Sfx.play('rbJet'); } } B.jet = Math.max(0, (B.jet || 0) - dt);
    const y0 = B.y; if (B.on) { const q = B.on; B.x += (B.vx + q.vx) * dt; if (B.x < q.x0 - 16 || B.x > q.x1 + 16) { const n = this.under(st, B.x, B.y - 6, B.y + 8); B.on = n; if (!n) B.vy = 0; else B.y = this.top(n, B.x); } else B.y = this.top(q, B.x); }
    if (!B.on) { B.vy = Math.min(1500, B.vy + g * dt); B.x += B.vx * dt; B.y += B.vy * dt; if (B.vy > 0) { const n = this.under(st, B.x, y0, B.y); if (n) { const v = B.vy; B.on = n; B.y = this.top(n, B.x); B.vy = 0; B.sv = Math.min(9, 2 + v / 160) * (B.leg === 'spring' ? 1.4 : 1); if (v > 250) { Sfx.play('rbLand', clamp(v / 1100, 0.3, 1)); FX.dust(B.x, B.y, 0, 3 + (v > 700 ? 4 : 0)); if (B.mega > 0) { Cam.kick(0, 7); FX.ring(B.x, B.y, 90, '#f4e6bc', 5, 0.3); } } } } }
    // the ends: tyres to bounce off, or nothing at all
    if (st.A.edge === 'wall') { const w = RUM.hw; if (B.x < st.A.L + w && B.vx <= 0 || B.x > st.A.R - w && B.vx >= 0) { const d = B.x < RUM.mid ? 1 : -1, v = Math.abs(B.vx); B.x = d > 0 ? st.A.L + w : st.A.R - w; B.vx = v > 260 ? d * v * 0.62 : Math.max(0, B.vx * d) * d; if (v > 260) { Sfx.play('rbTyre'); FX.dust(B.x - d * w, B.y - 40, d, 4); A.bump = [d > 0 ? 0 : 1, 1]; } } }
    else if (st.A.edge === 'lava' ? B.y > A.lava + 16 && !B.on : B.y > RUM.F + 300) this.drop(st, B);
    if (st.A.edge === 'lava' && B.on && B.y > A.lava + 16) this.drop(st, B); if (A.bump) { A.bump[1] = Math.max(0, A.bump[1] - dt * 3); }
    this.arm(st, B, inp, free, dt); this.settle(B, dt); B.roll += (B.vx) * dt / 34; B.walk += Math.abs(B.vx) * dt / 46; B.lean += (clamp(B.vx / 900, -0.24, 0.24) - B.lean) * Math.min(1, dt * 9);
    if (B.hp <= 3 && Math.random() < dt * 9) FX.smoke(B.x - B.face * 20, B.y - 96 * this.size(B), 1, 'rgba(60,56,64,0.55)', 9); if (B.burn > 0 && Math.random() < dt * 22) FX.sparks(B.x + (Math.random() - 0.5) * 50, B.y - 30 - Math.random() * 60, 1, '#e9a552');
  },
  // the body gives a little on its springs
  settle(B, dt) { B.sv += (-B.sq * 260 - B.sv * 17) * dt; B.sq += B.sv * dt; B.sq = clamp(B.sq, -0.16, 0.3); },
  // the arm: a tap strikes at once, held it charges, let go it gives the big one
  arm(st, B, inp, free, dt) {
    const A = RUM.ARMS[B.arm]; if (B.atk) { const q = B.atk, s = q.s; q.t += dt; if (q.t - dt < s.wind && q.t >= s.wind) this.swing(st, B, q); if (q.t > s.wind + s.act + s.rest || B.stun > 0) B.atk = null; }
    if (!free) { B.ch = 0; B.full = false; return; } if (B.ducking) { B.ch = 0; B.full = false; return; }
    if (!B.atk && B.buf > 0) { B.buf = 0; this.begin(B, A, false); }
    else if (!B.atk && inp.act) { const was = B.ch; B.ch = Math.min(RUM.charge, B.ch + dt); if (was < 0.08 && B.ch >= 0.08) Sfx.play('rbWind'); if (!B.full && B.ch >= RUM.charge) { B.full = true; Sfx.play('rbFull'); FX.glint(B.x + B.face * 30, B.y - 70, '#f6e6b4'); } }
    else if (!B.atk && B.ch > 0) { if (B.full) this.begin(B, A.big, true); B.ch = 0; B.full = false; }
  },
  begin(B, s, big) { B.atk = { s, big, t: 0, hit: false, tick: 0, kind: B.arm }; B.mood = 'fierce'; B.moodT = 0.5; if (B.arm === 'hammer') Sfx.play('rbHeave'); },
  swing(st, B, q) {
    const s = q.s, f = B.face; if (q.kind === 'glove' || q.kind === '') Sfx.play(q.big ? 'rbRocket' : 'rbSwing'); else if (q.kind === 'saw') Sfx.play('rbSaw'); else if (q.kind === 'flame') Sfx.play('rbFlame'); else if (q.kind === 'magnet') Sfx.play(q.big ? 'rbPull' : 'rbZap'); if (s.dash) B.vx = f * s.dash;
    if (q.big && q.kind === 'glove') B.vx += f * 160; if (s.shot) st.shots.push({ kind: s.shot, k: B.k, x: B.x + f * 60, y: B.y - (s.shot === 'blade' ? 34 : 74) * this.size(B), vx: f * (s.shot === 'blade' ? 860 : 620), vy: s.shot === 'ball' ? -250 : 0, f, t: 0, hit: 0, s, m: B.mega > 0 });
    if (q.kind === 'hammer' && B.on) { FX.dust(B.x + f * 84, B.y, f, q.big ? 9 : 4); Cam.kick(0, q.big ? 10 : 4); Sfx.play('rbSlam', q.big ? 1 : 0.6); if (s.wave) for (const d of [1, -1]) st.waves.push({ k: B.k, x: B.x + f * 70, d, t: 0, s, hit: false, y: B.y, on: B.on }); }
  },

  /* ---------- hits ---------- */
  hurt(st, O, h) {
    const B = h.from; if (O.m !== 'go' || O.inv > 0 || st.over) return false; const f = h.vx > 0 ? 1 : -1, X = h.x, Y = h.y;
    if (B && O.ducking && !h.big) { O.vx = f * 130; O.gs = Math.max(0.05, O.gs - 0.16); st.stat.blocks[O.k]++; if (!h.far) { B.vx = -f * 330; B.stun = Math.max(B.stun, O.dT < 0.22 ? 0.5 : 0.24); B.atk = null; } O.inv = 0.14; Sfx.play('rbClonk'); FX.sparks(X, Y, 10, '#f4e6bc'); FX.word(O.dT < 0.22 ? 'CLONK!!' : 'Clonk!', X, Y - 40, '#e2e2d2', O.dT < 0.22 ? 30 : 22); return true; }
    let d = h.dmg + (B && B.mega > 0 ? 1 : 0); if (B && O.ducking) { d = 1; O.stun = 0.5; O.ducking = false; O.gs = 0; FX.word('Crack!', X, Y - 60, '#ecc294', 26); } if (st.hot) d *= 2; const w = this.weight(O); O.hp = Math.max(0, O.hp - d); O.vx = h.vx / w * (st.hot ? 1.2 : 1); if (h.vy) { O.vy = -h.vy / Math.sqrt(w); O.on = null; } O.stun = Math.max(O.stun, (h.stun || (h.big ? 0.42 : 0.2)) * (O.mega > 0 ? 0.4 : 1)); O.inv = h.big ? 0.75 : h.inv || 0.34; O.flash = 0.16; O.atk = null; O.ch = 0; O.full = false; O.mood = 'scared'; O.moodT = 0.6; O.sv = 3; if (B) { st.stat.hits[B.k]++; if (h.big) st.stat.big[B.k]++; B.mood = 'happy'; B.moodT = 0.5; st.last = B.k; }
    for (let i = 0; i < Math.min(6, d); i++) st.bits.push(this.bit(O, 'plate', X, Y, f)); const big = h.big || d >= 3; FX.hit(X, Y, { k: big ? 1.5 : 0.8, col: big ? '#f0cc7a' : '#f7f0dc', dir: f > 0 ? 0 : 3.1416 }); FX.sparks(X, Y, big ? 22 : 9, '#f0c47a'); Sfx.play(big ? 'rbBigHit' : 'rbHit'); if (h.word) FX.word(h.word, X, Y - 46, big ? '#f0c05a' : '#f7f0dc', big ? 40 : 24); if (big) { Cam.punch(0.05); st.crowd = Math.max(st.crowd, 0.9); Sfx.play('rbOoh'); }
    if (h.big && O.arm && !h.steal && O.hp > 0) this.lose(st, O, f); if (O.hp <= 0) this.wreck(st, O, B, h); return true;
  },
  // the arm comes off and lies there for whoever is there first
  lose(st, O, f) { const it = this.item('arm', O.arm, O.x, O.y - 80 * this.size(O), 'loose'); it.vx = f * 230 + O.vx * 0.2; it.vy = -640; it.r = 0; it.skip = O.k; it.skipT = 0.9; st.items.push(it); O.arm = ''; Sfx.play('rbOff'); FX.sparks(O.x, O.y - 70, 12, '#eebf6e'); },
  bit(O, kind, x, y, f) { return { kind, k: O.k, x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 30, vx: f * (80 + Math.random() * 300) + (Math.random() - 0.5) * 220, vy: -240 - Math.random() * 420, r: Math.random() * 6, vr: (Math.random() - 0.5) * 18, t: 0, v: Math.floor(Math.random() * 4), hop: 0 }; },
  wreck(st, O, B, h) {
    O.m = 'gone'; O.t = 0; O.goneY = O.y; O.eject = { x: O.x, y: O.y - 90, vx: clamp(O.vx * 0.3, -160, 160), vy: -980, t: 0 }; for (let i = 0; i < 18; i++) st.bits.push(this.bit(O, i < 8 ? 'plate' : ['cog', 'spring', 'nut', 'pipe'][i % 4], O.x + (i % 5 - 2) * 14, O.y - 20 - (i % 6) * 16, i % 2 ? 1 : -1)); for (const [slot, kind] of [['arm', O.arm], ['leg', O.leg]]) if (kind) { const b = this.bit(O, slot, O.x, O.y - 60, O.x > RUM.mid ? -1 : 1); b.part = kind; st.bits.push(b); }
    FX.boom(O.x, O.y - 60, 0.95); FX.ring(O.x, O.y - 60, 170, '#f4e6bc', 9, 0.5); FX.smoke(O.x, O.y - 50, 9, 'rgba(70,66,76,0.6)', 20); Sfx.play('rbBoom'); st.flash = 0.8; this.finish(st, 1 - O.k, h.why || (B ? NAMES[B.k] + '’s robot stands!' : NAMES[O.k] + ' fell to bits!'), true);
  },
  finish(st, w, by, slow) { if (st.over) return; st.over = 0.001; st.winner = w; st.by = by; st.crowd = 2.4; if (slow) { st.slow = 0.16; } Sfx.play('mkCheer'); if (w < 0) { matchRoundEnd(-1, 'Too close to call!'); } },
  // over the edge, or into the steel
  drop(st, B) {
    const lava = st.A.edge === 'lava'; if (B.m !== 'go') return; st.stat.falls[B.k]++; const d = (lava ? 2 : RUM.fall) * (st.hot ? 2 : 1); B.hp = Math.max(0, B.hp - d); B.atk = null; B.ch = 0; B.mega = 0; for (let i = 0; i < 4; i++) st.bits.push(this.bit(B, 'plate', B.x, B.y - 60, i % 2 ? 1 : -1)); B.flash = 0.3; B.mood = 'scared'; B.moodT = 1; if (!st.over) st.last = 1 - B.k;
    if (lava) { Sfx.play('rbSizzle'); FX.splash(B.x, st.a.lava, 1.4, '#e9a04a'); FX.smoke(B.x, st.a.lava - 20, 6, 'rgba(90,60,50,0.5)', 16); FX.word('HOT! HOT! HOT!', B.x, st.a.lava - 150, '#e9a04a', 32); B.burn = 1.3; } else { Sfx.play('rbFall'); }
    if (B.hp <= 0) { if (!lava) B.y = RUM.F + 200; B.vx = 0; this.wreck(st, B, null, { why: NAMES[B.k] + (lava ? ' took a bath!' : ' went over the edge!') }); return; }
    if (lava) { const s = st.a.S.filter(q => !(q.deep > 0.2)).sort((a, b) => Math.abs(a.cx - B.x) - Math.abs(b.cx - B.x))[0]; B.on = null; B.y = st.a.lava - 4; B.vy = -1080; B.vx = clamp((clamp(B.x, s.x0 + 90, s.x1 - 90) - B.x) * 1.15, -520, 520); B.stun = 0.3; B.inv = 1.1; } else { B.m = 'lift'; B.t = 0; B.lx = B.x; B.ly = RUM.F + 300; B.on = null; }
  },
  lifted(st, B, dt) {
    const s = st.a.S[0], X = RUM.mid + (B.lx < RUM.mid ? -300 : 300), u = clamp(B.t / 0.85, 0, 1), e = rumEase(u); B.x = B.lx + (X - B.lx) * e; B.y = B.ly + (this.top(s, X) - 210 - B.ly) * Math.sin(e * 1.5708); B.vx = B.vy = 0; if (u >= 1) { B.m = 'go'; B.inv = 1; B.stun = 0; B.vy = 80; B.let = 0.6; B.lx = B.x; B.ly = B.y; Sfx.play('rbOff'); }
  },
  // chest to chest: the heavier one pushes, whoever drives harder wins ground; from above, springs stomp
  wrestle(st, dt) {
    const [A, B] = st.R; if (A.m !== 'go' || B.m !== 'go') return; const wa = RUM.hw * this.size(A), wb = RUM.hw * this.size(B), ox = wa + wb - Math.abs(A.x - B.x), ha = this.high(A), hb = this.high(B), oy = Math.min(A.y, B.y) - Math.max(A.y - ha, B.y - hb); if (ox <= 0 || oy <= 0) return; const U = A.y < B.y ? A : B, D = U === A ? B : A;
    if (oy < 40 && U.vy > 60 && !U.on) { const st2 = U.leg === 'spring' || U.mega > 0; U.y = D.y - this.high(D) - 1; U.vy = st2 ? -760 : -430; U.vx += (U.x < D.x ? -1 : 1) * 130; D.sv = 6; Sfx.play('rbSpring'); if (st2) this.hurt(st, D, { from: U, dmg: U.mega > 0 ? 2 : 1, vx: (D.x > U.x ? 1 : -1) * 160, vy: 0, x: D.x, y: D.y - this.high(D), word: 'STOMP!', stun: 0.4 }); else { D.stun = Math.max(D.stun, 0.12); if (st.t - (st.bo || -9) > 1.6) FX.word('Boing!', U.x, U.y - 20, '#f4e6bc', 22); st.bo = st.t; } return; }
    const d = A.x < B.x ? -1 : 1, ma = this.weight(A) * (A.ducking ? 1.5 : 1), mb = this.weight(B) * (B.ducking ? 1.5 : 1), sa = mb / (ma + mb), v = (B.vx - A.vx) * d; A.x += d * ox * sa * Math.min(1, dt * 26); B.x -= d * ox * (1 - sa) * Math.min(1, dt * 26); if (v > 0) { if (v > 420 && !(st.bumpT > st.t)) { st.bumpT = st.t + 0.5; Sfx.play('rbClonk'); FX.sparks((A.x + B.x) / 2, A.y - 60, 8); } const m = (A.vx * ma + B.vx * mb) / (ma + mb), push = 1 - Math.exp(-dt * 14); A.vx += (m - A.vx) * push; B.vx += (m - B.vx) * push; }
  },
  // is O inside what B's arm sweeps?
  inReach(B, O, r) { const z = this.size(B), dx = (O.x - B.x) * B.face, top = O.y - this.high(O), low = B.y - 22 * z, hi = B.y - 104 * z - (B.arm === 'hammer' ? 60 : 0); return dx > -24 && dx < r * z + RUM.hw * this.size(O) && top < low && O.y > hi; },
  strikes(st, dt) {
    const [A, B] = st.R, act = q => q.m === 'go' && q.atk && q.atk.t >= q.atk.s.wind && q.atk.t < q.atk.s.wind + q.atk.s.act && !q.atk.s.shot;
    // both at the same moment: metal on metal
    if (act(A) && act(B) && !A.atk.hit && !B.atk.hit && !A.atk.s.heat && !B.atk.s.heat && !A.atk.s.pull && !B.atk.s.pull && this.inReach(A, B, A.atk.s.r) && this.inReach(B, A, B.atk.s.r)) { const k = A.atk.big && B.atk.big ? 1.6 : 1; if (A.atk.big === B.atk.big) { for (const q of [A, B]) { q.atk.hit = true; q.vx = -q.face * 430 * k / this.weight(q); q.stun = 0.22; } const x = (A.x + B.x) / 2, y = (A.y + B.y) / 2 - 74; Sfx.play('rbClang'); FX.hit(x, y, { k: 1.4, col: '#f6e6b4' }); FX.sparks(x, y, 34, '#f0c47a'); FX.ring(x, y, 110, '#f4e6bc', 6, 0.35); FX.word('CLANG!', x, y - 50, '#f4e6bc', 36); st.crowd = Math.max(st.crowd, 0.7); return; } }
    for (const q of [A, B]) {
      if (!act(q)) continue; const O = st.R[1 - q.k], w = q.atk, s = w.s, z = this.size(q), hx = (q.x + O.x) / 2 + q.face * 14, hy = clamp(q.y - 74 * z, O.y - this.high(O) + 8, O.y - 14); if (O.m !== 'go' || !this.inReach(q, O, s.r)) continue;
      if (s.pull) { if (!w.hit) { w.hit = true; if (O.ducking) { O.gs = Math.max(0.05, O.gs - 0.3); FX.word('Clonk!', O.x, O.y - 120, '#e2e2d2', 22); Sfx.play('rbClonk'); continue; } if (O.inv > 0) continue; const got = O.arm; this.hurt(st, O, { from: q, dmg: 1, vx: -q.face * 1, vy: 260, x: O.x, y: O.y - 80, big: true, steal: true, stun: 0.6 }); if (O.m !== 'go') continue; O.vx = -q.face * clamp(Math.abs(O.x - q.x) * 2.6, 200, 980); if (got) { O.arm = ''; const it = this.item('arm', got, O.x, O.y - 90, 'fetch'); it.to = q.k; st.items.push(it); st.stat.steals[q.k]++; FX.word('STOLEN!', O.x, O.y - 150, '#e0a08c', 34); Sfx.play('rbSteal'); } } continue; }
      if (s.heat) { O.heat += s.heat * dt; O.burn = 0.3; if (O.heat >= 1) { if (O.ducking) O.heat = 0.4; else { O.heat = 0; this.hurt(st, O, { from: q, dmg: s.dmg, vx: q.face * s.push, vy: s.up, x: hx, y: hy, word: 'Hot!', inv: 0.2 }); O.burn = 0.8; } } continue; }
      if (s.tick) { if (w.t > w.tick) { w.tick = w.t + s.tick; if (this.hurt(st, O, { from: q, dmg: 1, vx: q.face * s.push, vy: s.up, x: hx, y: hy, inv: 0.16, stun: 0.12 })) FX.sparks(hx, hy, 18, '#f0cc7a'); } continue; }
      if (!w.hit) { w.hit = this.hurt(st, O, { from: q, dmg: s.dmg, vx: q.face * s.push * (q.mega > 0 ? 1.4 : 1), vy: s.up, x: hx, y: hy, big: w.big, stun: s.stun, word: w.big ? (q.kind === 'hammer' ? 'CRUNCH!' : 'KA-POW!') : q.arm === 'hammer' ? 'Bonk!' : q.arm === 'magnet' ? 'Zap!' : 'Pow!' }); if (w.hit && s.stun) O.zap = 0.4; }
    }
  },
  // blades, fireballs, shock waves
  fly(st, dt) {
    for (const s of st.shots) { const B = st.R[s.k], O = st.R[1 - s.k]; s.t += dt; if (s.kind === 'blade') { s.vx -= s.f * 1650 * dt; s.x += s.vx * dt; const back = s.vx * s.f < 0; if (back && s.hit < 2) s.hit = Math.min(s.hit, 1); const fl = this.under(st, s.x, s.y - 40, s.y + 260); if (fl) { const y = this.top(fl, s.x) - 34; s.y += (y - s.y) * Math.min(1, dt * 14); if (Math.random() < dt * 40) FX.sparks(s.x, y + 30, 2, '#f0c47a'); } if (s.t > 1.5 || back && (B.x - s.x) * s.f > -30) { s.done = true; } }
      else { s.vy += 520 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (Math.random() < dt * 50) FX.smoke(s.x, s.y, 1, 'rgba(214,120,60,0.5)', 9); const fl = this.under(st, s.x, s.y - 20, s.y + 16); if (fl || s.t > 2.2) { s.done = true; if (fl) { Sfx.play('rbBurst'); FX.boom(s.x, s.y, 0.35); if (O.m === 'go' && Math.abs(O.x - s.x) < 100 && O.y > s.y - 60) this.hurt(st, O, { from: B, dmg: 1, vx: (O.x > s.x ? 1 : -1) * 300, vy: 300, x: s.x, y: s.y - 20, far: true }); } } }
      if (!s.done && O.m === 'go' && s.hit < (s.vx * s.f < 0 ? 2 : 1)) { const h = this.high(O), r = s.kind === 'blade' ? 30 : 24; if (Math.abs(O.x - s.x) < RUM.hw * this.size(O) + r && s.y + r > O.y - h && s.y - r < O.y) { s.hit++; const ok = this.hurt(st, O, { from: B, dmg: s.s.dmg - (s.hit > 1 ? 1 : 0), vx: Math.sign(s.vx) * s.s.push, vy: s.s.up, x: s.x, y: s.y, big: s.hit < 2, far: true, word: s.kind === 'ball' ? 'FWOOM!' : 'SLICED!' }); if (ok && s.kind === 'ball') { s.done = true; O.burn = 1; FX.boom(s.x, s.y, 0.5); Sfx.play('rbBurst'); } } } }
    st.shots = st.shots.filter(s => !s.done);
    for (const w of st.waves) { w.t += dt; w.x += w.d * 620 * dt; const fl = this.under(st, w.x, w.y - 60, w.y + 80); if (!fl || w.t > 0.5) { w.done = true; continue; } w.y = this.top(fl, w.x); if (Math.random() < dt * 60) FX.dust(w.x, w.y, w.d, 1); const O = st.R[1 - w.k]; if (!w.hit && O.m === 'go' && O.y > w.y - 34 && Math.abs(O.x - w.x) < 50) { w.hit = true; this.hurt(st, O, { from: st.R[w.k], dmg: 1, vx: w.d * 260, vy: 560, x: w.x, y: w.y - 20, far: true, word: 'Whoa!' }); } } st.waves = st.waves.filter(w => !w.done);
  },
  // what the arena does to them
  bite(st, dt) {
    for (const z of st.Z) { if (z.ghost || z.in > 0) continue; for (const B of st.R) { if (B.m !== 'go' || (B.hz[z.id] || 0) > 0) continue; const w = (RUM.hw - 8) * this.size(B); if (B.x + w < z.x0 || B.x - w > z.x1 || B.y < z.y0 || B.y - this.high(B) > z.y1) continue; const mid = (z.x0 + z.x1) / 2, d = z.dir || (z.out ? (B.x < mid ? -1 : 1) : B.x < mid ? -1 : 1); if (B.inv > 0 && z.kind !== 'press') continue; const inv = B.inv; B.inv = 0; const duck = B.ducking; B.ducking = false;
      if (this.hurt(st, B, { from: null, dmg: z.dmg, vx: d * z.push, vy: z.up, x: clamp(B.x, z.x0, z.x1), y: B.y - 40, big: z.dmg > 1, stun: z.stun || 0.3, word: { saw: 'BZZZT!', fire: 'Hot!', press: 'SQUASH!', ball: 'BONG!', bolt: 'ZAP!' }[z.kind] })) { B.hz[z.id] = 0.95; B.inv = Math.max(B.inv, 0.8); if (z.kind === 'press') { B.flat = 0.6; B.sq = 0; } if (z.kind === 'fire') { B.burn = 0.9; Sfx.play('rbSizzle'); } if (z.kind === 'bolt') B.zap = 0.6; if (z.kind === 'saw') { Sfx.play('rbSaw'); FX.sparks(B.x, B.y - 20, 26, '#f0c47a'); } if (z.kind === 'ball') Sfx.play('rbBong'); } else { B.inv = inv; B.ducking = duck; } } }
  },

  /* ---------- parts ---------- */
  supply(st, on) {
    if (!on) return; if (!st.core && st.rt > RUM.megaAt) { st.core = 1; const q = this.item('mega', 'mega', RUM.mid, RUM.F - 640, 'chute'); q.life = 14; st.items.push(q); Sfx.play('rbCore'); HUD.say('The Mega Core!', 2.4); st.crowd = 1; }
    if (st.rt > st.next && st.items.length < 4) { st.next = st.rt + 5.4; const n = st.drops++, side = (n % 2 ? 1 : -1) * (st.flip ? 1 : -1), slot = n % 3 === 2 ? 'plates' : st.R.some(B => !B.arm) || n % 2 ? 'arm' : 'leg'; const q = this.item(slot, slot === 'plates' ? 'plates' : this.deal(st, slot), RUM.mid + side * (slot === 'plates' ? 60 : 210), RUM.F - 600, 'chute'); st.items.push(q); Sfx.play('rbDrone'); }
  },
  loose(st, dt) {
    const a = st.a; for (const q of st.items) {
      q.t += dt; q.skipT = Math.max(0, q.skipT - dt); if (q.m === 'hook') { q.y = RUM.F - 210 + Math.sin(st.t * 2 + q.x) * 5; continue; }
      if (q.m === 'fetch') { const B = st.R[q.to]; const X = B.x + B.face * 40, Y = B.y - 76; q.x += (X - q.x) * Math.min(1, dt * 7); q.y += (Y - q.y) * Math.min(1, dt * 7); q.r += dt * 14; if (Math.hypot(X - q.x, Y - q.y) < 34 || q.t > 0.8) { q.done = true; if (B.m === 'go') this.fit(st, B, q); } continue; }
      if (q.m === 'chute') { q.vy = approach(q.vy, 150, 500 * dt); q.x += Math.sin(q.t * 1.8 + q.x * 0.01) * 16 * dt; } else if (q.m !== 'rest') q.vy += 1500 * dt; if (q.m === 'rest') { q.life -= dt; if (!q.s || q.x < q.s.x0 || q.x > q.s.x1) { q.m = 'fall'; q.s = null; } else { q.x += (q.s.vx || 0) * dt + q.s.slope * 260 * dt; q.y = this.top(q.s, q.x) - 26; } }
      else { q.x += q.vx * dt; const y0 = q.y; q.y += q.vy * dt; q.r += q.m === 'loose' ? q.vx * dt * 0.02 : 0; const f = q.vy > 0 ? this.under(st, q.x, y0 + 26, q.y + 26) : null; if (f) { q.y = this.top(f, q.x) - 26; if (q.vy > 300 && (q.hop || 0) < 2) { q.vy *= -0.36; q.vx *= 0.5; q.hop = (q.hop || 0) + 1; Sfx.play('mkTin', 0.7); } else { q.m = 'rest'; q.s = f; q.vy = q.vx = 0; q.r = 0; } } }
      if (st.A.edge === 'wall') q.x = clamp(q.x, st.A.L + 70, st.A.R - 70); if (st.A.edge === 'lava' && q.y > a.lava || q.y > RUM.F + 340 || q.life <= 0) { q.done = true; if (q.life <= 0) FX.smoke(q.x, q.y, 3); }
      if (st.over) continue; for (const B of st.R) { if (q.done || B.m !== 'go' || q.skipT > 0 && q.skip === B.k || G.match && G.match.phase !== 'live') continue; const h = this.high(B), w = RUM.hw * this.size(B) + 22; if (Math.abs(q.x - B.x) > w || q.y + 24 < B.y - h || q.y - 24 > B.y) continue; if (q.slot === 'arm' && B.arm && (q.m === 'loose' || q.old) || q.kind === B.arm || q.kind === B.leg) continue; q.done = true; this.fit(st, B, q); }
      if (q.m === 'loose') q.old = true;
    } st.items = st.items.filter(q => !q.done);
  },
  fit(st, B, q) {
    B.bolt[q.slot] = 1; B.mood = 'happy'; B.moodT = 0.8; st.stat.parts[B.k]++; const X = B.x, Y = B.y - 70 * this.size(B); if (q.slot === 'plates') { B.hp = Math.min(B.max, B.hp + 3); Sfx.play('rbFix'); FX.word('+3 plates', X, Y - 60, '#b9cf9a', 26); } else if (q.slot === 'mega') { B.mega = RUM.megaT; B.sv = 8; Sfx.play('rbMega'); FX.ring(X, Y, 150, '#f0cc7a', 9, 0.6); FX.boom(X, Y, 0.4); FX.word('MEGA!', X, Y - 90, '#f0cc7a', 56); Cam.punch(0.08); st.flash = 0.4; st.crowd = 1.4; } else { if (q.slot === 'leg' && B.leg || q.slot === 'arm' && B.arm) { const b = this.bit(B, q.slot, X, Y, -B.face); b.part = B[q.slot]; st.bits.push(b); } B[q.slot] = q.kind; B.atk = null; Sfx.play('rbFix'); FX.sparks(X, Y + (q.slot === 'leg' ? 40 : 0), 14, '#dfe6da'); FX.word(RUM.NAME[q.kind] + '!', X, Y - 60, PCOL[B.k], 26); B.sv = 3; }
    if (B.k < 2) rumble(B.k, 0.2, 0.4, 90);
  },
  // what flies about and comes to rest: plates, cogs, springs
  pieces(st, dt) { for (const b of st.bits) { b.t += dt; if (b.still) continue; b.vy += 1500 * dt; const y0 = b.y; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; if (b.vy > 0) { const s = this.under(st, b.x, y0 + 8, b.y + 8); if (s) { b.y = this.top(s, b.x) - 8; if (b.hop++ < 2) { b.vy *= -0.4; b.vx *= 0.6; b.vr *= 0.5; } else { b.still = true; } } } } st.bits = st.bits.filter(b => b.t < 3.4 && b.y < 1300); if (st.bits.length > 70) st.bits.splice(0, st.bits.length - 70); for (const O of st.R) if (O.eject) { const e = O.eject; e.t += dt; if (e.vy < 0) e.vy += 1300 * dt; else e.vy = approach(e.vy, 92, 700 * dt); e.x += (e.vx + Math.sin(e.t * 2) * 30) * dt; e.y = Math.min(RUM.F - 6, e.y + e.vy * dt); e.vx *= Math.exp(-dt * 0.6); } },

  // the engine's own bodies follow (for the camera and the prompts)
  seat(st) { for (const p of G.players) { const B = st.R[p.id], e = B.eject; p.alive = true; p.hide = true; p.noShade = true; p.x = (e ? e.x : B.x) - p.w / 2; p.y = (e ? e.y : B.y - this.high(B)) - 6; p.vx = B.vx; p.vy = 0; p.grounded = true; p.face = B.face; p.stun = 0; p.rot = 0; } },
  // both of them, as close as they allow
  lens(st, dt, snap) {
    const L = st.R.map(B => ({ x: B.m === 'gone' ? (st.over ? clamp(B.x, 300, 1500) : B.x) : B.x, y: Math.min(B.m === 'lift' ? RUM.F - 100 : B.y, RUM.F + 40) - (B.m === 'gone' ? 60 : this.high(B)) })), low = { pit: 96, press: 104, storm: 150, foundry: 168, giant: 196 }[st.A.look], more = { pit: 0, press: 40, storm: 90, foundry: 60, giant: 210 }[st.A.look]; let x0 = Math.min(L[0].x, L[1].x), x1 = Math.max(L[0].x, L[1].x); if (st.over && st.winner >= 0 && st.over > 0.5) { const w = L[st.winner]; x0 = Math.min(x0, w.x); } let w = clamp(x1 - x0 + 560, 900 + more, 1540); if (st.drop < 1 || !G.match || G.match.phase === 'count' || G.match.phase === 'ready' || G.match.phase === 'intro') w = 1380; const top = Math.min(L[0].y, L[1].y), h0 = RUM.F + low - (top - 60); w = Math.min(1600, Math.max(w, h0 * W / H)); st.vw = snap || !st.vw ? w : st.vw + (w - st.vw) * Math.min(1, dt * (w > st.vw ? 5 : 1.6)); const h = st.vw * H / W, cx = (x0 + x1) / 2; Cam.shot = { x: clamp(cx - st.vw / 2, 0, 1800 - st.vw), y: RUM.F + low * (0.55 + 0.45 * st.vw / 1200) - h, w: st.vw, h, t: 1 };
  },
  stats() { const s = G.mst.stat; return [{ label: 'Rounds won', values: (G.match ? G.match.wins : [0, 0]).slice() }, { label: 'Hits', values: s.hits.slice() }, { label: 'Big ones', values: s.big.slice() }, { label: 'Parts bolted on', values: s.parts.slice() }, { label: 'Strikes blocked', values: s.blocks.slice() }, { label: 'Over the edge', values: s.falls.slice() }]; },
};

/* ---------- light, and what stands behind the robots ---------- */
Object.assign(MODES.robotrumble, {
  LIGHT: {
    pit: { day: 0.92, dayCol: '#f8ead8', rays: 0.03, sun: [480, 0], sunCol: '#ffd6a0', haze: 0.03, hazeCol: '#6a4638', bloom: 0.16, shadowTint: '#1e1828', lightTint: '#fff2dc', vignette: 0.28, deep: 0.24, soft: 0.4, shadow: 0.36, rim: 0.7 },
    press: { day: 1, dayCol: '#fffbec', rays: 0.14, sun: [420, 60], sunCol: '#fbeec4', haze: 0.02, hazeCol: '#d0cca4', bloom: 0.12, shadowTint: '#28303a', lightTint: '#fff8e2', vignette: 0.2, deep: 0.22, soft: 0.36, shadow: 0.36, rim: 0.6 },
    storm: { day: 0.88, dayCol: '#e6ecea', rays: 0, sun: [480, 40], sunCol: '#dfe6e2', haze: 0.03, hazeCol: '#5f737c', bloom: 0.16, shadowTint: '#182030', lightTint: '#f8f2e0', vignette: 0.32, deep: 0.26, soft: 0.42, shadow: 0.36, rim: 0.7 },
    foundry: { day: 0.88, dayCol: '#f6e2cc', rays: 0, sun: [480, 520], sunCol: '#f0a564', haze: 0.03, hazeCol: '#8a4a34', bloom: 0.18, shadowTint: '#1e1622', lightTint: '#ffecd0', vignette: 0.3, deep: 0.26, soft: 0.4, shadow: 0.34, rim: 0.8 },
    giant: { day: 1.02, dayCol: '#ffffff', rays: 0.14, sun: [770, 220], sunCol: '#fff0c4', haze: 0.01, hazeCol: '#e8e0c0', bloom: 0.1, shadowTint: '#2f3a50', lightTint: '#fffaf0', vignette: 0.15, deep: 0.2, soft: 0.34, shadow: 0.36, rim: 0.5 },
  },
  backdrop() {
    const st = G.mst; if (!st || !st.A) return false; const L = this.LIGHT[st.A.look], keep = Cam.y, z = Cam.z || 1, V = Cam.view(); Lumen.look(st.flash > 0.02 ? Object.assign({}, L, { day: Math.min(1.3, L.day + st.flash * 0.36) }) : L); const want = Cam.mapH() - H / z; Cam.y = want - clamp((RUM.F - 210 - (V.y + V.h / 2)) * 0.6, 0, 260); Backdrop.draw(st.A.scene); Cam.y = keep; if (st.flash > 0) { const c = Quill.raw(ctx); c.fillStyle = `rgba(244,244,232,${st.flash * 0.26})`; c.fillRect(0, 0, W, H); } return true;
  },
  // kept pictures: painted once with the pen (js/levels/world27/rumble-art.js) and then only copied
  sp(k, w, h, ox, oy, f, q) { return IRW.sp('rb' + k, w, h, ox, oy, f, q || 1.3); },
  put(sp, x, y, r = 0, sx = 1, sy = sx) { ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); blitSprite(sp, 0, 0); ctx.restore(); },
  // [w, h, x and y of its zero, painter, sharpness], by the arena that shows it
  PICS: {
    pit: { fpit0: [242, 381, 0, 1, c => P27.rbFloor(c, 'pit', 0)], fpit1: [242, 381, 0, 1, c => P27.rbFloor(c, 'pit', 1)], fpit2: [242, 381, 0, 1, c => P27.rbFloor(c, 'pit', 2)], slot: [460, 20, 12, 5, c => P27.rbSlot(c, 430)], vent: [88, 20, 44, 5, c => P27.rbVent(c)], tyres: [80, 440, 46, 434, c => P27.rbTyres(c)] },
    press: { fpress0: [242, 381, 0, 1, c => P27.rbFloor(c, 'press', 0)], fpress1: [242, 381, 0, 1, c => P27.rbFloor(c, 'press', 1)], fpress2: [242, 381, 0, 1, c => P27.rbFloor(c, 'press', 2)], case: [242, 398, 0, 0, c => P27.rbCase(c)], btop: [50, 18, 24, 0, c => { c.translate(-24, 0); P27.rbBeltTop(c); }], brol: [38, 38, 19, 19, c => P27.rbRoller(c)], drum: [134, 134, 67, 67, c => P27.rbDrum(c)], hopL: [130, 150, 65, 120, c => P27.rbHopper(c, 1)], hopR: [130, 150, 65, 120, c => P27.rbHopper(c, -1)], anvil: [200, 90, 100, 6, c => P27.rbAnvil(c)], anvleg: [190, 322, 95, 1, c => { const g = c.createLinearGradient(0, 0, 0, 320); for (const x of [-56, 56]) P27.column(c, x, -4, 324, 40, '#56635f'); IRW.girder(c, -40, 90, 40, 90, 16, '#4a5652', 3); g.addColorStop(0, 'rgba(18,16,24,0.6)'); g.addColorStop(0.3, 'rgba(18,16,24,0.1)'); g.addColorStop(1, 'rgba(18,16,24,0.8)'); c.fillStyle = g; c.globalCompositeOperation = 'source-atop'; c.fillRect(-95, 0, 190, 322); }], pframe: [310, 800, 155, 764, c => P27.rbFrameP(c)], phead: [204, 440, 102, 428, c => P27.rbHead(c)], pbar: [300, 60, 150, 30, c => P27.rbBar(c)], sir0: [34, 34, 17, 17, c => IRW.lens(c, 0, 0, 13, { rim: IRW.GUN, col: '#5a2a26' })], sir1: [34, 34, 17, 17, c => IRW.lens(c, 0, 0, 13, { on: 1, rim: IRW.GUN, col: '#d8643c' })] },
    storm: { rod: [36, 220, 18, 212, c => P27.rbRod(c)], beam: [1216, 92, 608, 6, c => P27.rbBeam(c)], ball: [126, 138, 63, 78, c => P27.rbBall(c)], come: [64, 64, 32, 32, c => { IRW.skin(c, IRW.round(0, 0, 27), '#a5382d', { vol: 'ball', seed: 3 }); Quill.ink(c, IRW.round(0, 0, 22.4), 1.6, IRW.T(IRW.CREAM), { wob: 0.2 }); const P = IRW.poly([[-4, -16], [4.4, -16], [2.6, 4], [-2.4, 4]]); Quill.fill(c, P, IRW.T(IRW.CREAM)); Quill.fill(c, IRW.round(0, 11, 3.6), IRW.T(IRW.CREAM)); }] },
    foundry: { ladle: [196, 226, 98, 98, c => P27.ladle(c, 130, '#5d5250')], slab430: [470, 90, 235, 20, c => P27.rbSlab(c, 430)], slab400: [440, 90, 220, 20, c => P27.rbSlab(c, 400)] },
    giant: { gtor: [1260, 690, 630, 150, c => P27.gTorso(c), 1], ghead: [520, 460, 260, 326, c => P27.gHead(c)], gjaw: [370, 124, 185, 20, c => P27.gJaw(c)], gchk: [130, 130, 65, 65, c => P27.gCheek(c)], glip: [130, 110, 65, 55, c => P27.gLips(c)], gbrow: [150, 44, 75, 26, c => P27.gBrow(c)], tray: [1160, 72, 580, 8, c => P27.rbTray(c)], ghand: [306, 480, 110, 48, c => P27.gHand(c)], gpalm: [430, 920, 215, 910, c => P27.gPalm(c), 1], gfin: [270, 970, 135, 60, c => P27.gFinger(c), 1], gey0: [70, 70, 35, 35, c => P27.gEye(c, 0)], gey1: [70, 70, 35, 35, c => P27.gEye(c, 1)], glid: [104, 104, 52, 100, c => P27.gLid(c)] },
    all: { fr0: [100, 68, 50, 62, c => P27.rbFrame(c, 0)], fr1: [100, 68, 50, 62, c => P27.rbFrame(c, 1)], dome: [70, 42, 35, 38, c => P27.rbDome(c)], seat: [42, 44, 21, 34, c => P27.rbSeat(c)], stack: [16, 36, 8, 31, c => P27.rbStack(c)], hk: [36, 54, 18, 32, c => P27.rbHook(c)], bhook: [90, 106, 45, 66, c => { c.scale(2.1, 2.1); P27.rbHook(c); }], cu0: [116, 106, 58, 100, c => P27.rbChute(c, 0)], cu1: [116, 106, 58, 100, c => P27.rbChute(c, 1)], cu2: [116, 106, 58, 100, c => P27.rbChute(c, 2)], cu3: [116, 106, 58, 100, c => P27.rbChute(c, 3)], point: [26, 20, 13, 10, c => { const P = IRW.poly([[-10, -6], [10, -6], [0, 7]]); Quill.fill(c, P, IRW.T(IRW.CREAM)); Quill.ink(c, P, 1.8, IRW.ink(IRW.SOOT), { wob: 0.2 }); }] },
  },
  pic(n) { for (const q of Object.values(this.PICS)) if (q[n]) return this.sp(n, ...q[n]); return null; },
  // what is shown later on, for the painters to paint ahead: every part on both robots, the arenas still to come
  pictures() {
    const st = G.mst, t = G.clock, cr = st.crowd; for (const n of [0, 1]) { st.crowd = n; P27.lively(RUM_ARENAS.map(A => A.scene)); } st.crowd = cr; if (!st.R) return; for (const n of Object.keys(this.PICS.all)) this.pic(n); for (const k of [0, 1]) for (const q of ['', 'glove', 'hammer', 'saw', 'flame', 'magnet', 'wheel', 'spring', 'tread', 'jet', 'plates', 'mega']) this.partSp(q, k); for (const k of [0, 1]) for (const leg of ['', 'wheel', 'tread', 'spring', 'jet']) this.legs(Object.assign({}, st.R[k], { leg, roll: 0 }), k, -34, t); for (const k of [0, 1]) for (let i = 0; i < 4; i++) this.treadPic(k, i);
    for (const k of [0, 1]) { this.shieldPic(k); this.sawArm(k); for (const q of ['plate', 'cog', 'nut', 'spring', 'pipe']) for (let v = 0; v < 4; v++) this.bitPic(q, k, v); } for (const q of Object.keys(RUM.NAME)) this.namePic(q); for (const A of RUM_ARENAS) for (const n of Object.keys(this.PICS[A.look] || {})) this.pic(n); for (let k = 0; k < 3; k++) { this.crustPic(k); this.nearPic('press', k); } for (let k = 0; k < 8; k++) { this.nearPic('pit', k, 0); this.nearPic('pit', k, 1); } this.nearPic('giant', 0); this.nearPic('giant', 1); this.nearPic('leaf', 0);
  },
  // a floor of tiles from x0 to x1
  tiles(look, x0, x1, V) { for (let i = Math.floor(Math.max(x0, V.x - 10) / 240); i * 240 < Math.min(x1, V.x + V.w + 10); i++) { const v = ((i * 7) % 5 + 5) % 5 % 3; blitSprite(this.pic('f' + look + v), i * 240, RUM.F); } },
  // a light that says: not here in a moment
  mark(x0, x1, y, k, t, col = '232,112,64') { if (k <= 0) return; const c = Quill.raw(ctx), a = (0.25 + 0.55 * k) * (0.6 + 0.4 * Math.sin(t * (14 + k * 22))); c.fillStyle = `rgba(${col},${a})`; c.fillRect(x0, y - 5, x1 - x0, 9); const g = c.createLinearGradient(0, y - 130 * k - 20, 0, y); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a * 0.5})`); c.fillStyle = g; c.fillRect(x0, y - 130 * k - 20, x1 - x0, 130 * k + 20); },
  glow(x, y, r, col, a) { const c = Quill.raw(ctx), g = c.createRadialGradient(x, y, r * 0.1, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); },

  arena(st, t, V) {
    const a = st.a, F = RUM.F, look = st.A.look, c = Quill.raw(ctx); if (look === 'pit') {
      this.tiles('pit', 0, 1800, V); for (const s of [0, 1]) { const x0 = s ? 1040 : 330, sw = a.saws && a.saws[s]; blitSprite(this.pic('slot'), x0, F - 1); if (sw) { this.mark(x0, x0 + 430, F + 2, sw.warn, t); if (sw.up > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x0 - 60, F - 90, 560, 91); ctx.clip(); this.put(this.partSp('saw', 0), sw.x, F + 46 - 52 * sw.up, t * 30, 1.5); ctx.restore(); Lumen.lamp(sw.x, F - 20, 120, '#f6d29a', 0.4); if (!st.pv && Math.random() < 0.5) FX.sparks(sw.x + 20, F - 2, 1, '#f0c47a'); } } }
      for (const v of a.vents || []) { blitSprite(this.pic('vent'), v.x, F); if (v.warn > 0) { c.fillStyle = `rgba(226,120,60,${0.35 + v.warn * 0.5})`; c.fillRect(v.x - 30, F - 1, 60, 7); this.flameShape(v.x, F + 2, -1.571, 14 + v.warn * 30, 9, t, v.x); Lumen.lamp(v.x, F - 10, 90, '#f0a05a', v.warn * 0.5); } if (v.on > 0) this.fireColumn(v.x, F + 2, 250 * v.on, 34, t); }
      for (const s of [0, 1]) { const x = s ? 1650 : 150, b = a.bump && a.bump[0] === s ? a.bump[1] : 0, X = x + (s ? 1 : -1) * Math.sin(b * 12) * b * 9; this.put(this.pic('tyres'), X, F, 0, s ? -1 : 1, 1); this.glow(X + (s ? -2 : 2), F - 394, 90, '250,224,160', 0.4); Lumen.lamp(x, F - 390, 170, '#f8d9a0', 0.55); }
    } else if (look === 'press') {
      this.tiles('press', 0, 100, V); this.tiles('press', 1700, 1800, V); for (const [x0, x1, d] of [[100, 806, 1], [994, 1700, -1]]) { ctx.save(); ctx.beginPath(); ctx.rect(x0, F - 20, x1 - x0, 420); ctx.clip(); for (let x = x0; x < x1; x += 240) blitSprite(this.pic('case'), x, F); const o = (((a.roll || 0) * d) % 48 + 48) % 48, dir = (a.v || 0) * d >= 0 ? 1 : -1; for (let x = x0 - 48 + o; x < x1 + 48; x += 48) this.put(this.pic('btop'), x + 24, F, 0, dir, 1); for (let x = x0 + 30; x < x1; x += 60) this.put(this.pic('brol'), x, F + 38, (a.roll || 0) * d / 16); ctx.restore(); }
      for (const [x, d] of [[118, 1], [1682, -1]]) { this.put(this.pic('drum'), x, F - 22, t * 5 * d); blitSprite(this.pic(d > 0 ? 'hopL' : 'hopR'), x - d * 24, F + 2); }
      c.fillStyle = '#39423f'; c.fillRect(806, F + 60, 188, 340); blitSprite(this.pic('anvleg'), 900, F + 74); blitSprite(this.pic('anvil'), 900, F); this.mark(808, 992, F, a.warn || 0, t); blitSprite(this.pic('pframe'), 900, F);
    } else if (look === 'storm') {
      const s = a.S[0], hx = 900, hy = F - 470; IRW.links(hx, hy - 700, hx, hy - 50, 1.05); this.put(this.pic('bhook'), hx, hy); ctx.save(); ctx.translate(s.cx, s.y); ctx.rotate(Math.atan(s.slope)); const r = Math.atan(s.slope), H0 = [Math.sin(r) * -(F - hy), -(F - hy) * Math.cos(r)]; for (const x of [-540, -270, 270, 540]) IRW.links(x, 8, H0[0] + x * 0.012, H0[1] + 12, 0.6);
      for (const q of a.rods || []) { const X = q.x - s.cx; blitSprite(this.pic('rod'), X, 1); if (q.warn > 0) { this.glow(X, -196, 34 + q.warn * 26 + Math.sin(t * 40) * 4, '236,244,240', 0.5 + q.warn * 0.4); for (let i = 0; i < 3; i++) this.zigzag(X, -196, X + Math.sin(t * 9 + i * 2) * 60 * q.warn, -196 + Math.cos(t * 7 + i * 2) * 60 * q.warn, 10, 5, Math.floor(t * 26) + i, 'rgba(236,244,240,0.9)', 2); this.mark(X - 92, X + 92, 2, q.warn * 0.9, t, '206,224,226'); } }
      blitSprite(this.pic('beam'), 0, 0); ctx.restore(); for (const q of a.rods || []) if (q.warn > 0) Lumen.lamp(q.x, F - 190, 170, '#e2ecea', q.warn * 0.9);
    } else if (look === 'foundry') {
      for (const s of a.S) for (const d of [-1, 1]) { const x = s.cx + d * ((s.x1 - s.x0) / 2 - 22); IRW.links(x, F - 900, x, s.y - 12, 0.8); } for (const l of a.ladles || []) { const tip = l.on > 0 ? 0.5 : l.warn * 0.35, x = l.x - 71; IRW.links(x, F - 1100, x, F - 552, 0.9); this.put(this.pic('ladle'), x, F - 470, tip); Lumen.lamp(x, F - 480, 160, '#f0b064', 0.6); }
      for (const s of a.S) { const w = s.x1 - s.x0; ctx.save(); if (s.warn > 0) ctx.translate(Math.sin(t * 60) * 2.4 * s.warn, 0); blitSprite(this.slabPic(w), s.cx, s.y); if (s.warn > 0) this.mark(s.x0 + 8, s.x1 - 8, s.y + 6, s.warn, t); const g = clamp((s.sink || 0) / 74, 0, 1); if (g > 0.35) { c.fillStyle = `rgba(226,112,52,${(g - 0.35) * 0.6})`; c.fillRect(s.x0 + 4, s.y + 6, w - 8, 52); } ctx.restore(); }
    } else if (look === 'giant') this.giant(st, t, V);
  },
  slabPic(w) { return this.PICS.foundry['slab' + w] ? this.pic('slab' + w) : this.sp('slab' + w, w + 40, 90, w / 2 + 20, 20, c => P27.rbSlab(c, w)); },
  fireColumn(x, y, h, w, t) { if (h < 4) return; IRW.flame(x - w * 0.5, y, w * 1.1, h * 0.52, t * 1.6, 1, x + 1); IRW.flame(x + w * 0.5, y, w * 1.1, h * 0.44, t * 1.6, 1, x + 2); IRW.flame(x, y, w * 2.1, h * 1.06, t * 1.5, 1, x); const c = Quill.raw(ctx); for (let i = 0; i < 8; i++) { const u = (t * 1.5 + i * 0.125) % 1; c.fillStyle = `rgba(246,196,112,${1 - u})`; c.beginPath(); c.arc(x + Math.sin(t * 9 + i * 2.6) * u * 34, y - u * h * 1.25, 2.2 * (1 - u) + 0.6, 0, 6.3); c.fill(); } Lumen.lamp(x, y - h * 0.4, 260, '#f0a05a', 0.85); Lumen.lamp(x, y - h * 0.8, 160, '#f2b878', 0.5); },

  /* ---------- the giant who holds the tray ---------- */
  giant(st, t, V) {
    const a = st.a, F = RUM.F, s = a.S[0], cx = 900 + (V.x + V.w / 2 - 900) * 0.3, ev = a.ev || '', p = a.p || 0, breathe = Math.sin(t * 1.1) * 5, blow = ev === 'blow' && p < 1.7 ? 1 : 0, puff = a.next === 'blow' ? a.warn || 0 : 0, sneeze = ev === 'sneeze' && p < 0.8 ? 1 - p / 0.8 : 0, itch = a.next === 'sneeze' ? a.warn || 0 : 0, slap = (a.next || '').startsWith('slap') ? a.warn || 0 : 0, hy = F - 338 + breathe * 0.6 - itch * 26 + sneeze * 60 + blow * 10, c = Quill.raw(ctx);
    blitSprite(this.pic('gtor'), cx, F - 250 + breathe); const tilt = s.slope * 0.35 + Math.sin(t * 0.6) * 0.02 - itch * 0.05; ctx.save(); ctx.translate(cx, hy); ctx.rotate(tilt); const open = blow || puff > 0 ? 4 : sneeze ? 60 * sneeze : itch * 22 + (Math.sin(t * 0.8) > 0.96 ? 14 : 0) + st.crowd * 7; c.fillStyle = '#1b1c1e'; c.beginPath(); c.roundRect(-160, 60, 320, 50 + open, 30); c.fill(); this.put(this.pic('gjaw'), 0, 106 + open); blitSprite(this.pic('ghead'), 0, 0); if (puff > 0 || blow) { const u = blow ? 1 - p / 1.9 : puff; for (const d of [-1, 1]) this.put(this.pic('gchk'), d * 124, 66, 0, 0.5 + u * 0.66); this.put(this.pic('glip'), 0, 104, 0, 0.6 + u * 0.7 + (blow ? Math.sin(t * 50) * 0.03 : 0)); }
    // the eyes follow whoever hits hardest; the lids say how he feels
    const X = st.R.reduce((n, B) => n + B.x, 0) / 2, lx = clamp((X - cx) / 40, -14, 14), shut = Math.max(sneeze > 0 ? 1 : 0, itch * 0.7, st.rt < 1.4 && !st.over ? 0.8 - st.rt * 0.5 : 0, (t % 4.7) < 0.14 ? 1 : 0); for (const d of [-1, 1]) { const ex = d * 88, ey = -14; ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, 42.4, 0, 6.3); ctx.clip(); blitSprite(this.pic(slap > 0 || st.hot ? 'gey1' : 'gey0'), ex + lx, ey + 10); blitSprite(this.pic('glid'), ex, ey - 26 + shut * 72); ctx.restore(); ctx.save(); ctx.translate(ex, ey - 66 - itch * 14 - sneeze * 6 + slap * 14); ctx.rotate(d * (slap * 0.34 - itch * 0.24 - 0.05)); blitSprite(this.pic('gbrow'), 0, 0); ctx.restore(); } ctx.restore(); if (shut < 0.6) for (const d of [-1, 1]) Lumen.lamp(cx + d * 88 + lx, hy, 90, '#f6d592', 0.3);
    // the tray and the hands that hold it
    ctx.save(); ctx.translate(s.cx, s.y); ctx.rotate(Math.atan(s.slope)); for (const d of [-1, 1]) if (!this.busy(st, d)) this.put(this.pic('ghand'), d * 560, 16, 0, d, 1); if (slap > 0) { const b = { slapL: [360, 760], slapR: [1040, 1440], slapC: [700, 1100] }[a.next]; this.mark(b[0] - s.cx, b[1] - s.cx, 4, slap, t); } blitSprite(this.pic('tray'), 0, 0); for (const d of [-1, 1]) if (!this.busy(st, d)) { ctx.save(); ctx.beginPath(); ctx.rect(-700, -60, 1400, 122); ctx.clip(); this.put(this.pic('ghand'), d * 560, 16, 0, d, 1); ctx.restore(); } ctx.restore();
  },
  // is that hand (-1 left, 1 right) in the air just now, to slap or to lift somebody back?
  busy(st, d) { const q = st.a.palm, up = st.R.find(B => B.m === 'lift' || B.let > 0); return !!q && (q.side === 'slapL' ? d < 0 : d > 0) || !!up && (up.x < 900 ? d < 0 : d > 0); },
});

/* ---------- the robots ---------- */
Object.assign(MODES.robotrumble, {
  // an arm or a leg: a ribbed hose from one point to the other
  tube(x0, y0, x1, y1, bend, w, col, edge) { const c = Quill.raw(ctx), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + bend, go = d => { c.beginPath(); c.moveTo(x0, y0 + d); c.quadraticCurveTo(mx, my + d, x1, y1 + d); c.stroke(); }; c.lineCap = 'round'; c.strokeStyle = edge; c.lineWidth = w + 3.2; go(0); c.strokeStyle = col; c.lineWidth = w; go(0); c.lineCap = 'butt'; c.strokeStyle = 'rgba(24,18,28,0.55)'; c.lineWidth = w * 0.94; c.setLineDash([1.2, w * 0.36]); go(0); c.setLineDash([]); c.strokeStyle = 'rgba(248,232,200,0.42)'; c.lineWidth = w * 0.2; go(-w * 0.22); },
  // one part as a picture, for the body, the ground and the HUD
  partSp(kind, k) {
    const A = P27; switch (kind) {
      case 'glove': return this.sp('gl' + k, 66, 58, 26, 32, c => A.rbGlove(c, k)); case 'hammer': return this.sp('ha' + k, 80, 116, 40, 94, c => A.rbHammer(c, k)); case 'saw': return this.sp('bl', 78, 78, 39, 39, c => A.rbBlade(c)); case 'flame': return this.sp('fl' + k, 82, 54, 34, 25, c => A.rbFlamer(c, k)); case 'magnet': return this.sp('ma' + k, 76, 66, 32, 33, c => A.rbMagnet(c, k)); case '': return this.sp('fi' + k, 46, 50, 16, 25, c => A.rbFist(c, k));
      case 'wheel': return this.sp('wh' + k, 68, 68, 34, 34, c => A.rbWheel(c, k)); case 'spring': return this.sp('si' + k, 46, 66, 23, 33, c => A.rbSpring(c, k)); case 'tread': return this.treadPic(k, 0); case 'jet': return this.sp('po' + k, 34, 50, 17, 25, c => A.rbPod(c, k)); case 'plates': return this.sp('kit', 58, 72, 28, 40, c => A.rbKit(c)); case 'mega': return this.sp('core', 70, 74, 35, 37, c => A.rbCore(c));
    } return null;
  },
  treadPic(k, i) { return this.sp('tr' + k + i, 124, 54, 62, 13, c => P27.rbTread(c, k, i / 4)); },
  shieldPic(k) { return this.sp('sh' + k, 38, 74, 19, 37, c => P27.rbShield(c, k)); },
  sawArm(k) { return this.sp('sa' + k, 90, 62, 44, 45, c => P27.rbSawArm(c, k)); },
  bitPic(kind, k, v) { return this.sp('bt' + kind + (kind === 'plate' ? k + '' + v : ''), 40, 44, 20, 22, c => P27.rbBit(c, kind, k, v)); },
  // what hangs there, on an enamel tag clipped to the chain
  namePic(kind) { const s = RUM.NAME[kind] || '', w = Math.round(30 + s.length * 9.4); return this.sp('nm' + kind, w + 12, 40, w / 2 + 6, 20, c => { for (const x of [-5, 5]) Quill.lines(c, [[x, -16, x, -8]], 2, IRW.ink(IRW.GUN), { a: 0, b: 0, wob: 0 }); IRW.board(c, 0, 2, w, 27, s, { col: IRW.CREAM, ink: '#4a2a22', size: 18, seed: s.length }); }); },
  // fire that points along r, l long
  flameShape(x, y, r, l, w, t, seed = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(r + 1.5708); IRW.flame(0, 0, w * 2.3, l * (0.92 + 0.1 * Math.sin(t * 37 + seed)), t * 1.7, 1, seed); ctx.restore(); },
  // the jet of the flamethrower: narrow at its mouth, billowing at its end
  fireJet(x, y, l, t) { const c = Quill.raw(ctx); for (const [k, m, col, sp] of [[1, 1, '#9e3320', 1], [0.92, 0.78, '#cf5a25', 1.2], [0.8, 0.54, '#e99a3c', 1.5], [0.6, 0.28, '#fbe3a4', 1.8]]) { const L = l * k, n = 9, e = (i, s) => { const u = i / n, b = (6 + 27 * Math.pow(u, 0.75)) * m * (1 + 0.2 * Math.sin(u * 13 - t * 22 * sp + s * 2)); return [x + u * L, y + s * b + Math.sin(t * 13 + u * 5) * u * 7]; }; c.beginPath(); c.moveTo(x, y - 5 * m); for (let i = 1; i <= n; i++) { const [a, b] = e(i, -1), [p, q] = e(i - 0.5, -1); c.quadraticCurveTo(p, q - 4 * m, a, b); } const T = e(n, 0); for (const s of [-0.55, 0.05, 0.6]) c.quadraticCurveTo(T[0] + (26 + 9 * Math.sin(t * 19 + s * 7)) * m, T[1] + s * 30 * m - 8 * m, T[0] + 5 * m, T[1] + (s + 0.36) * 30 * m); for (let i = n; i > 0; i--) { const [a, b] = e(i, 1), [p, q] = e(i - 0.5, 1); c.lineTo(a, b); c.quadraticCurveTo(p, q + 4 * m, ...e(i - 1, 1)); } c.closePath(); c.fillStyle = col; c.fill(); if (k === 1) { c.strokeStyle = 'rgba(62,20,18,0.85)'; c.lineWidth = 1.6; c.stroke(); } } },
  zigzag(x0, y0, x1, y1, amp, n, seed, col, w) { const c = Quill.raw(ctx); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let i = 1; i < n; i++) { const u = i / n, d = ((hash(i, seed) % 200) / 100 - 1) * amp; c.lineTo(x0 + (x1 - x0) * u + nx * d, y0 + (y1 - y0) * u + ny * d); } c.lineTo(x1, y1); c.stroke(); },

  legs(B, k, hy, t) {
    const L = P27.RB[k], air = !B.on, pop = 1 + 0.35 * (B.bolt.leg || 0), kind = B.leg, hip = () => this.put(this.sp('hb' + k, 80, 16, 40, 9, c => P27.rbHip(c, k)), 0, hy + 5); if (kind === 'wheel') { this.put(this.sp('fo' + k, 76, 28, 38, 12, c => P27.rbFork(c, k)), 0, hy + 4); this.put(this.partSp('wheel', k), 0, -30, B.roll * B.face, pop); return; }
    if (kind === 'tread') { const u = B.roll * 34 * B.face / 11.1; this.put(this.treadPic(k, Math.floor((u - Math.floor(u)) * 4) % 4), 0, -34, 0, pop); return; }
    if (kind === 'spring') { const c = Quill.raw(ctx), ex = air ? 9 : 0, bot = air ? 6 + ex : 0; hip(); for (const x of [-21, 21]) { const y0 = hy + 8, y1 = -9 + bot, n = 8; c.lineJoin = 'round'; c.lineCap = 'round'; for (const [w, col, d] of [[6.6, '#26222a', 0], [4, '#9aa098', 0], [1.3, 'rgba(255,246,222,0.75)', -1]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(x + (i % 2 ? 11 : -11), y0 + (y1 - y0) * i / n + d); c.stroke(); } this.put(this.sp('pd', 42, 18, 21, 7, c => P27.rbPad(c, k)), x, y1, 0, pop); } return; }
    if (kind === 'jet') { const h = air ? 0 : -7 + Math.sin(t * 6 + k) * 2, on = B.jet > 0 || air && B.vy < 0; hip(); for (const x of [-26, 26]) { this.flameShape(x, h - 1, 1.571, on ? 62 : 20 + Math.abs(B.vx) * 0.03, 8, t, x); this.put(this.partSp('jet', k), x, -20 + h, clamp(B.vx * B.face / 900, -0.4, 0.4), pop); } return; }
    for (const i of [0, 1]) { const ph = B.walk + i * 3.1416, X = (i ? 15 : -15) + (air ? 0 : Math.sin(ph) * 13 * Math.min(1, Math.abs(B.vx) / 90)) * Math.sign(B.vx * B.face || 1), Y = air ? 4 : -Math.max(0, Math.cos(ph)) * 9 * Math.min(1, Math.abs(B.vx) / 90); this.tube(i ? 14 : -14, hy, X, Y - 9, 0, 9, L.iron, L.edge); this.put(this.sp('ft' + k, 42, 24, 17, 18, c => P27.rbFoot(c, k)), X, Y, 0, pop); }
  },

  weapon(st, B, k, hy, t) {
    const c = Quill.raw(ctx), L = P27.RB[k], q = B.atk, kind = B.arm, S = [14, hy - 30], pop = 1 + 0.45 * (B.bolt.arm || 0), ch = B.ch / RUM.charge, jit = ch > 0.15 ? Math.sin(t * 90) * ch * 1.8 : 0; let e = 0, w = 0; if (q) { const s = q.s, u = q.t; if (u < s.wind) w = u / s.wind; else if (u < s.wind + s.act) e = Math.min(1, (u - s.wind) / 0.05); else e = 1 - rumEase(clamp((u - s.wind - s.act) / (s.rest * 0.8), 0, 1)); } const back = Math.max(w, ch) * 20, big = q && q.big ? 1 : 0;
    // a big one is being saved up: a ring that closes, and rays when it is full
    const spark = (x, y) => { if (ch <= 0.1) return; const r = 34 * (1 - ch) + 14; c.strokeStyle = B.full ? `rgba(250,228,164,${0.7 + 0.3 * Math.sin(t * 30)})` : `rgba(244,214,150,${ch * 0.8})`; c.lineWidth = 2.6; c.beginPath(); c.arc(x, y, B.full ? 34 + Math.sin(t * 24) * 3 : r, 0, 6.3); c.stroke(); if (B.full) { c.strokeStyle = 'rgba(252,240,206,0.9)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 5, r1 = i % 2 ? 46 : 51; c.moveTo(x + Math.cos(a) * 39, y + Math.sin(a) * 39); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); } c.stroke(); } };
    if (kind === 'glove') { const r = q ? q.s.r + 6 : 0, x = 48 - back + (r - 48) * e + jit, y = S[1] + 4, n = 3 + Math.round(e * (big ? 6 : 2)), x0 = S[0] + 6, l = x - 18 - x0; for (const [lw, col] of [[6.6, L.edge], [4, '#8f9690'], [1.2, 'rgba(250,240,214,0.6)']]) { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; for (const m of [1, -1]) { c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(x0 + l * i / n, y + (i % 2 ? 9 : -9) * m); c.stroke(); } } c.fillStyle = '#b98d42'; c.strokeStyle = L.edge; c.lineWidth = 1; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x0 + l * (i + 0.5) / n, y, 2.3, 0, 6.3); c.fill(); c.stroke(); } this.put(this.partSp(kind, k), x, y, 0, pop * (1 + e * (big ? 0.75 : 0.16))); spark(x + 8, y); }
    else if (kind === 'hammer') { const X = 30 + e * 10, Y = S[1] + 10, a0 = 0.5 - ch * 1.5, a = q ? (q.t < q.s.wind ? 0.5 - 1.7 * rumEase(w) : -1.2 + (1.62 + 1.2) * e) : a0; if (q && e > 0.05 && q.t < q.s.wind + q.s.act) { for (const [r0, r1, al] of [[44, 92, 0.2], [66, 92, 0.26]]) { c.fillStyle = `rgba(250,236,204,${al})`; c.beginPath(); c.arc(X, Y, r1 * (big ? 1.25 : 1), -2.7, -1.571 + a, false); c.arc(X, Y, r0, -1.571 + a, -2.4, true); c.fill(); } } this.tube(S[0], S[1], X, Y, 6, 11, L.iron, L.edge); this.put(this.partSp(kind, k), X, Y, a + jit * 0.03, pop * (big ? 1.25 : 1)); spark(X + Math.sin(a) * 60, Y - Math.cos(a) * 60); }
    else if (kind === 'saw') { const act = q && !q.big && q.t > q.s.wind && q.t < q.s.wind + q.s.act, x = 62 - back + (act ? 14 : 0) + jit, y = S[1] + 12 + (act ? Math.sin(t * 70) * 2.4 : 0), gone = q && q.big && q.t > q.s.wind; this.tube(S[0], S[1], x - 30, y, 8, 11, L.iron, L.edge); if (!gone) this.put(this.partSp(kind, k), x, y, t * (q || ch > 0.1 ? 34 : 5), pop); this.put(this.sawArm(k), x, y); spark(x, y); }
    else if (kind === 'flame') { const x = 40 - back * 0.7 + jit, y = S[1] + 8, act = q && !q.big && q.t > q.s.wind && q.t < q.s.wind + q.s.act; this.tube(S[0], S[1], x - 20, y + 4, 8, 11, L.iron, L.edge); if (act) this.fireJet(x + 34, y + 4, 172, t); else this.flameShape(x + 34, y + 4, -0.3, 13 + ch * 26, 4 + ch * 5, t, k); this.put(this.partSp(kind, k), x, y, 0, pop); spark(x + 28, y + 4); }
    else if (kind === 'magnet') { const x = 46 - back + e * (big ? 6 : 22) + jit, y = S[1] + 6; this.tube(S[0], S[1], x - 22, y, 8, 11, L.iron, L.edge); this.put(this.partSp(kind, k), x, y, 0, pop * (1 + big * e * 0.35)); const n = Math.floor(t * 24); if (q && e > 0.3 && !big) { this.zigzag(x + 34, y - 14, q.s.r, y - 2, 13, 5, n, 'rgba(180,206,214,0.75)', 5); this.zigzag(x + 34, y + 14, q.s.r, y + 2, 13, 5, n + 3, '#fbf8ea', 2.4); } if (q && big && e > 0.3) { for (let i = 0; i < 6; i++) { const u = 1 - ((t * 2.6 + i / 6) % 1); c.strokeStyle = `rgba(226,232,216,${0.7 * (1 - u * 0.8)})`; c.lineWidth = 4 - u * 2; c.beginPath(); c.arc(x + 20 + u * 390, y, 20 + u * 56, -1.1, 1.1); c.stroke(); } } else if (Math.sin(t * 5 + k) > 0.7) this.zigzag(x + 30, y - 16, x + 30, y + 16, 7, 4, n, 'rgba(236,244,240,0.9)', 1.8); spark(x + 26, y); }
    else { const r = q ? q.s.r - 12 : 0, x = 44 - back + (r - 44) * e + jit, y = S[1] + 8; this.tube(S[0], S[1], x - 8, y, 8 * (1 - e), 11, L.iron, L.edge); this.put(this.partSp('', k), x, y, 0, pop * (1 + big * e * 0.6)); spark(x + 6, y); }
    this.put(this.sp('jb' + k, 34, 34, 17, 17, g => P27.mkBall(g, 14, IRW.lit(L.col, 0.1))), S[0], S[1]);
  },

  LOSE: [2, 4, 0, 5, 3, 1],
  robot(st, B, t) {
    const k = B.k, p = G.players[k], L = P27.RB[k], c = Quill.raw(ctx); if (B.m === 'gone') return; const z = this.size(B), d = B.duck, flat = B.flat > 0 ? Math.min(1, B.flat * 6, (0.62 - B.flat) * 12 + 0.4) : 0, blink = B.inv > 0.4 && B.m === 'go' && !B.flash && Math.sin(t * 38) > 0.55; ctx.save(); ctx.translate(B.x, B.y); if (B.zap > 0) ctx.translate(Math.sin(t * 120) * 3, 0); ctx.scale(z * B.face * (1 + flat * 0.42 + B.sq * 0.5), z * (1 - flat * 0.56 - B.sq)); if (blink) ctx.globalAlpha = 0.55; const s = B.on; if (s && s.slope) ctx.rotate(Math.atan(s.slope) * B.face);
    const base = { wheel: -43, jet: -37 }[B.leg] || -34, hy = base + d * 13 + (B.on && Math.abs(B.vx) > 30 ? Math.abs(Math.sin(B.walk)) * -2.4 : Math.sin(t * 3 + k * 2) * 0.8), lean = B.lean * B.face + (B.stun > 0 ? -0.16 : 0) + (B.atk && B.atk.t > B.atk.s.wind ? 0.08 : 0) - (B.ch / RUM.charge) * 0.09;
    // the shield rides on the back, and swings round to the front
    const sh = this.shieldPic(k); if (d < 0.35) { this.tube(-8, hy - 30, -34, hy - 24, 6, 10, L.iron, L.edge); this.put(sh, -40, hy - 24, 0.22, 0.92); }
    this.legs(B, k, hy, t); ctx.save(); ctx.translate(0, hy); ctx.rotate(lean);
    // two little chimneys that puff
    for (const x of [-36, -27]) this.put(this.pic('stack'), x, -46 + (x + 36) * 0.4, -0.16);
    const sink = d * 24, hx = 2; ctx.save(); ctx.translate(hx, -57); ctx.beginPath(); ctx.rect(-60, -90, 120, 98); ctx.clip(); this.put(this.pic('seat'), -4, 4 + sink); ctx.save(); ctx.translate(0, 13 + sink + Math.sin(t * 7 + k) * (Math.abs(B.vx) > 60 ? 1 : 0.3)); ctx.scale(1.24, 1.24); const mood = B.moodT > 0 ? B.mood : st.over ? 'happy' : B.hp <= 4 ? 'scared' : B.stun > 0 ? 'wow' : 'fierce'; if (B.head) B.head(mood); else drawPlayer(Object.assign({}, p, { x: -11, y: -26, hide: false, noShade: true, vx: 0, vy: 0, grounded: true, face: 1, sx: 1, sy: 1, rot: 0, stun: 0, mood })); ctx.restore(); this.put(this.pic('dome'), 0, 1 + sink); ctx.restore();
    // bare iron, and over it the plates that are left
    this.put(this.pic('fr' + k), 0, 0); const left = B.hp / B.max * 6, n = Math.ceil(left - 0.001); for (let i = 0; i < 6; i++) { const r = this.LOSE.indexOf(i), pl = this.sp('pl' + k + i, 100, 68, 50, 62, g => P27.rbPlate(g, k, i)); if (r < 6 - n) continue; const loose = r === 6 - n && left % 1 > 0 && left % 1 < 0.7; if (loose) { ctx.save(); const cx = [-28, 0, 30][i % 3], cy = i < 3 ? -56 : -24; ctx.translate(cx, cy); ctx.rotate(0.09 + Math.sin(t * 9 + i) * 0.03 * Math.min(1, Math.abs(B.vx) / 100)); ctx.translate(-cx, -cy); blitSprite(pl, 0, 0); ctx.restore(); } else blitSprite(pl, 0, 0); }
    if (n < 6 && Math.sin(t * 13 + k * 3) > 0.86 - (6 - n) * 0.05) { const i = Math.floor(t * 9) % 4; this.zigzag(-22 + i * 14, -44, -12 + i * 14, -20, 6, 4, Math.floor(t * 30), '#f8e2ac', 1.6); }
    if (B.mega > 0) { this.glow(0, -28, 38, '250,220,150', 0.5 + 0.15 * Math.sin(t * 12)); this.put(this.partSp('mega', 0), 0, -28, t * 2, 0.46); }
    if (B.flash > 0) { P27.rbPath(c, k); c.fillStyle = `rgba(255,248,230,${Math.min(0.8, B.flash * 6)})`; c.fill(); }
    this.put(this.sp('co' + k, 80, 24, 40, 14, g => P27.rbCollar(g, k)), 2, -57); ctx.restore();
    ctx.save(); ctx.translate(0, hy); ctx.rotate(lean); ctx.translate(0, -hy); this.weapon(st, B, k, hy, t); ctx.restore();
    if (d >= 0.35) { this.tube(6, hy - 28, 44, hy - 20, 5, 10, L.iron, L.edge); this.put(sh, 50, hy - 22, 0, 1.12, 1.12); if (B.dT < 0.24) { c.strokeStyle = `rgba(252,240,208,${1 - B.dT * 4})`; c.lineWidth = 3; c.beginPath(); c.ellipse(52, hy - 22, 22 + B.dT * 60, 44 + B.dT * 40, 0, 0, 6.3); c.stroke(); } }
    ctx.globalAlpha = 1; if (B.burn > 0) for (let i = 0; i < 5; i++) this.flameShape(-30 + i * 15, hy - 8 - (i * 23) % 50, -1.571 + Math.sin(t * 9 + i) * 0.3, 22 + (i * 7) % 12, 6, t, i * 2); if (B.zap > 0) for (let i = 0; i < 3; i++) this.zigzag(-40 + i * 10, hy - 60 + i * 24, 40, hy - 40 + i * 18, 14, 6, Math.floor(t * 30) + i, i ? '#fbf8ea' : 'rgba(180,206,214,0.8)', i ? 2 : 4); ctx.restore();
    // how long the shield still holds
    if (B.gs < 0.98 && B.m === 'go') { const y = B.y - this.high(B) - 22, v = B.gs; c.fillStyle = 'rgba(28,24,30,0.85)'; c.beginPath(); c.roundRect(B.x - 23, y, 46, 8, 3); c.fill(); c.strokeStyle = '#b98d42'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = v < 0.3 ? '#c8553a' : '#c9cdbf'; c.beginPath(); c.roundRect(B.x - 20.5, y + 2, Math.max(3, 41 * v), 4, 1.5); c.fill(); }
    if (B.m === 'lift' || B.let > 0) this.rescue(st, B);
  },
  // whoever lost their robot comes down on a parachute
  ejected(st, B, t) { const e = B.eject; if (!e) return; const p = G.players[B.k], open = clamp((e.t - 0.75) * 3, 0, 1), land = e.y >= RUM.F - 8; ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(land ? 0 : Math.sin(e.t * 2.4) * 0.14 * open + (1 - open) * e.t * 7); if (open > 0 && !land) this.put(this.pic('cu' + B.k), 0, -20, 0, open * 1.05, 1.05); this.put(this.pic('seat'), -4, 0); ctx.scale(1.2, 1.2); if (B.head) B.head('sad'); else drawPlayer(Object.assign({}, p, { x: -11, y: -27, hide: false, noShade: true, vx: 0, vy: 0, grounded: true, face: B.face, sx: 1, sy: 1, rot: 0, stun: 0, mood: 'sad' })); ctx.restore(); },

  /* ---------- parts, bits, things that fly ---------- */
  thing(st, q, t) {
    const chute = q.m === 'chute', hook = q.m === 'hook', r = q.m === 'rest', y = q.y + (r ? -4 + Math.sin(t * 4 + q.x) * 3 : 0), sc = { hammer: 0.72, tread: 0.62, wheel: 0.78, saw: 0.74, mega: 1.1, plates: 0.95 }[q.kind] || 0.9, oy = { hammer: 26, tread: -8 }[q.kind] || 0; if (r && q.life < 2 && Math.sin(t * 22) > 0.2) return;
    if (hook) { IRW.links(q.x, q.y - 700, q.x, q.y - 66, 0.42); this.put(this.pic('hk'), q.x, q.y - 40); blitSprite(this.namePic(q.kind), q.x, q.y - 92); } if (chute) this.put(this.pic('cu' + (q.slot === 'plates' ? 3 : 2)), q.x, q.y - 18, Math.sin(q.t * 1.8) * 0.08);
    if (!hook && q.m !== 'fetch') this.glow(q.x, y, 56, q.slot === 'plates' ? '206,224,168' : q.slot === 'mega' ? '250,220,150' : '250,240,212', 0.5 + 0.14 * Math.sin(t * 6));
    this.put(this.partSp(q.kind, 0), q.x, y + oy * sc, q.m === 'loose' || q.m === 'fetch' || q.kind === 'wheel' && q.m === 'fall' ? q.r : q.slot === 'mega' ? Math.sin(t * 2) * 0.2 : 0, sc); if (r) blitSprite(this.pic('point'), q.x, y - 54 + Math.abs(Math.sin(t * 5)) * -6);
  },
  scraps(st, t) { for (const b of st.bits) { const a = clamp((3.4 - b.t) * 2.5, 0, 1); ctx.globalAlpha = a; if (b.part) this.put(this.partSp(b.part, b.k), b.x, b.y - 8, b.r, 0.8); else this.put(this.bitPic(b.kind, b.k, b.v), b.x, b.y, b.r); } ctx.globalAlpha = 1; void t; },
  shotsDraw(st, t) {
    const c = Quill.raw(ctx); for (const s of st.shots) { if (s.kind === 'blade') { const d = Math.sign(s.vx), g = c.createLinearGradient(s.x - d * 80, 0, s.x, 0); g.addColorStop(0, 'rgba(240,236,220,0)'); g.addColorStop(1, 'rgba(240,236,220,0.4)'); c.fillStyle = g; c.beginPath(); c.moveTo(s.x - d * 80, s.y); c.lineTo(s.x, s.y - 26); c.lineTo(s.x, s.y + 26); c.fill(); this.put(this.partSp('saw', 0), s.x, s.y, t * 44 * s.f, 1.1); } else { const a = Math.atan2(s.vy, s.vx); this.flameShape(s.x + Math.cos(a) * 14, s.y + Math.sin(a) * 14, a + 3.1416, 104, 21, t, 3); for (const [r, col, o] of [[23, '#9e3320', 0], [20.6, '#cf5a25', 0], [16, '#e99a3c', 3], [9.6, '#fbe3a4', 5]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 14; i++) { const u = i / 14 * 6.2832, q = r * (1 + 0.07 * Math.sin(u * 3 + t * 21 + r)); c.lineTo(s.x + Math.cos(a) * o + Math.cos(u) * q, s.y + Math.sin(a) * o + Math.sin(u) * q); } c.fill(); } } }
    // a shock wave runs along the floor: it throws up the dust of the boards
    for (const w of st.waves) { const a = 1 - w.t / 0.5, h = 46 * a + 14; c.beginPath(); c.moveTo(w.x - w.d * 58, w.y); c.quadraticCurveTo(w.x - w.d * 8, w.y - h * 0.4, w.x + w.d * 12, w.y - h); c.quadraticCurveTo(w.x + w.d * 4, w.y - h * 0.4, w.x + w.d * 26, w.y); c.closePath(); c.fillStyle = `rgba(234,216,176,${0.85 * a})`; c.fill(); c.strokeStyle = `rgba(74,50,40,${a})`; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = `rgba(255,248,226,${a})`; c.lineWidth = 2; c.beginPath(); c.moveTo(w.x - w.d * 22, w.y - h * 0.22); c.quadraticCurveTo(w.x, w.y - h * 0.44, w.x + w.d * 9, w.y - h * 0.86); c.stroke(); }
  },
});

/* ---------- the picture ---------- */
Object.assign(MODES.robotrumble, {
  draw() { const st = G.mst; if (!st.R) return; const V = Cam.view(), t = G.clock; this.arena(st, t, V); for (const q of st.items) if (q.m === 'hook' || q.m === 'chute') this.thing(st, q, t); },
  drawTop() {
    const st = G.mst; if (!st.R) return; const V = Cam.view(), t = G.clock, a = st.a, look = st.A.look, F = RUM.F, c = Quill.raw(ctx); this.scraps(st, t); for (const q of st.items) if (q.m !== 'hook' && q.m !== 'chute') this.thing(st, q, t); const front = st.last === undefined ? 0 : st.last;
    if (st.drop < 1) for (const R of st.R) for (const x of [-22, 22]) IRW.links(R.x + x, R.y - 900, R.x + x, R.y - 88, 0.46); for (const R of st.R) if (R.on) { const y = this.top(R.on, R.x); c.fillStyle = 'rgba(18,14,22,0.34)'; c.beginPath(); c.ellipse(R.x, y + 3, 56 * this.size(R), 6, 0, 0, 6.3); c.fill(); }
    this.robot(st, st.R[1 - front], t); this.robot(st, st.R[front], t); this.shotsDraw(st, t); for (const R of st.R) this.ejected(st, R, t);
    for (const R of st.R) { if (R.m === 'gone') continue; const z = this.size(R), day = look === 'giant' ? 0.1 : look === 'press' ? 0.16 : 0.36; Lumen.lamp(R.x + R.face * 34 * z, R.y - 76 * z, 130, '#fbe8bc', day); Lumen.lamp(R.x, R.y - 104 * z, 80, '#fff4de', day); if (R.mega > 0) Lumen.lamp(R.x, R.y - 80, 240, '#f4d690', 0.28); if (R.atk && R.arm === 'flame' && !R.atk.big && R.atk.t < 0.55) Lumen.lamp(R.x + R.face * 130, R.y - 60, 220, '#f0a05a', 0.8); if (R.burn > 0) Lumen.lamp(R.x, R.y - 50, 140, '#f0a05a', 0.6); if (R.full) Lumen.lamp(R.x + R.face * 50, R.y - 60, 110, '#f6dc9c', 0.6); } for (const s of st.shots) if (s.kind === 'ball') Lumen.lamp(s.x, s.y, 200, '#f0a564', 0.8); for (const q of st.items) if (q.slot === 'mega') Lumen.lamp(q.x, q.y, 200, '#f4d690', 0.7);
    if (look === 'press') { const d = a.press || 0, shake = a.warn > 0 ? Math.sin(t * 70) * 3 * a.warn : 0, y = F - 330 * (1 - d); this.put(this.pic('phead'), 900 + shake, y); for (const s of [-1, 1]) { const on = (a.warn > 0 || a.siren > 0) && Math.sin(t * 20) > 0; blitSprite(this.pic(on ? 'sir1' : 'sir0'), 900 + s * 116, F - 380); if (on) Lumen.lamp(900 + s * 116, F - 380, 160, '#f08a5c', 0.8); } blitSprite(this.pic('pbar'), 900, F - 440); }
    if (look === 'storm') {
      if (a.ball) { const px = 900, py = F - 1500, dx = px - a.ball.x, dy = py - a.ball.y, l = Math.hypot(dx, dy), u = 60 / l, v = Math.min(1, 1100 / l), g = c.createLinearGradient(a.ball.x - a.ball.d * 170, 0, a.ball.x, 0); g.addColorStop(0, 'rgba(228,232,224,0)'); g.addColorStop(1, 'rgba(228,232,224,0.26)'); IRW.links(a.ball.x + dx * v, a.ball.y + dy * v, a.ball.x + dx * u, a.ball.y + dy * u, 1.05); c.fillStyle = g; c.beginPath(); c.moveTo(a.ball.x - a.ball.d * 170, a.ball.y - 26); c.lineTo(a.ball.x, a.ball.y - 50); c.lineTo(a.ball.x, a.ball.y + 50); c.fill(); this.put(this.pic('ball'), a.ball.x, a.ball.y, (a.ball.x - px) / 900 * -0.5, a.ball.d, 1); Lumen.lamp(a.ball.x + a.ball.d * 30, a.ball.y - 20, 150, '#e6eae4', 0.6); }
      for (const q of a.rods || []) if (q.on) { const n = Math.floor(t * 40); this.zigzag(q.x + 40, V.y - 20, q.x, F - 200, 46, 9, n, 'rgba(190,212,218,0.5)', 14); this.zigzag(q.x + 40, V.y - 20, q.x, F - 200, 46, 9, n, '#fbf8ea', 5); for (const d of [-1, 1]) this.zigzag(q.x, F - 190, q.x + d * 90, F - 4, 22, 6, n + d, '#fbf8ea', 3.6); Lumen.lamp(q.x, F - 120, 420, '#eaf0ea', 1); }
      if (a.come) this.put(this.pic('come'), a.come.d > 0 ? V.x + 46 : V.x + V.w - 46, F - 230, 0, 1 + 0.13 * Math.sin(t * 16));
    }
    if (look === 'foundry') { for (const l of a.ladles || []) if (l.on > 0) this.pour(st, l, t); else if (l.warn > 0) this.mark(l.x - 46, l.x + 46, (this.under(st, l.x, F - 200, F + 300) || { y: a.lava }).y + 4, l.warn, t); this.steel(st, t, V); }
    if (look === 'giant') { const q = a.palm; if (q) { const s = a.S[0], y = this.top(s, q.x) - (q.d > 0 ? 430 * (1 - q.d) : 430 + 40 * Math.sin(t * 5)); blitSprite(this.pic('gpalm'), q.x, y); } if (a.wind > 0) { c.strokeStyle = `rgba(252,250,238,${0.55 * a.wind})`; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const d = i % 2 ? 1 : -1, u = (t * 1.8 + (hash(i, 5) % 100) / 100) % 1, x = 900 + d * (30 + u * 640), y = F - 210 + (hash(i, 9) % 200) - u * 20; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + d * 40, y - 9, x + d * (60 + 50 * u), y); if (i % 4 === 0) c.arc(x + d * (60 + 50 * u), y - 9, 9, 1.571, d > 0 ? -2.4 : 5.5, d > 0); c.stroke(); } } }
    this.near(st, t, V);
  },
  // steel runs out of a tipped ladle and splashes on what is under it
  pour(st, l, t) {
    const F = RUM.F, c = Quill.raw(ctx), s = this.under(st, l.x, F - 300, F + 400), y1 = s ? Math.min(this.top(s, l.x), st.a.lava) : st.a.lava, w = 42 * l.on, y0 = F - 440, g = c.createLinearGradient(l.x - w / 2, 0, l.x + w / 2, 0); for (const [u, q] of [[0, '#a8431f'], [0.22, '#e08a3e'], [0.5, '#fdf0c2'], [0.7, '#f3bc6a'], [1, '#b8481f']]) g.addColorStop(u, q);
    c.fillStyle = g; c.beginPath(); c.moveTo(l.x - 14, y0 - 2); c.quadraticCurveTo(l.x + w * 0.5, y0 - 8, l.x + w * 0.46, y0 + 40); const n = 8, X = (i, d) => l.x + d * w * (0.42 + 0.05 * Math.sin(i * 1.9 + t * 14 * d) + 0.012 * i); for (let i = 1; i <= n; i++) c.lineTo(X(i, 1), y0 + 40 + (y1 - y0 - 40) * i / n); for (let i = n; i >= 1; i--) c.lineTo(X(i, -1), y0 + 40 + (y1 - y0 - 40) * i / n); c.quadraticCurveTo(l.x - w * 0.4, y0 + 30, l.x - 14, y0 - 2); c.fill(); c.strokeStyle = 'rgba(84,28,20,0.75)'; c.lineWidth = 1.4; c.stroke();
    for (let i = 0; i < 7; i++) { const u = (t * (1.1 + i * 0.1) + i * 0.27) % 1; c.fillStyle = i % 2 ? 'rgba(255,252,232,0.7)' : 'rgba(176,72,32,0.4)'; c.beginPath(); c.roundRect(l.x - w * 0.3 + (hash(i, 9) % 100) / 100 * w * 0.56, y0 + 30 + u * (y1 - y0 - 80), 2.6, 40, 1.3); c.fill(); }
    this.glow(l.x, y1 - 6, 110, '250,196,108', 0.5); for (let i = 0; i < 10; i++) { const u = (t * 2.2 + i / 10) % 1, d = i % 2 ? 1 : -1, x = l.x + d * u * (50 + (i * 17) % 46), y = y1 - Math.sin(u * 3.1) * (34 + (i * 11) % 26), r = 6.5 * (1 - u) + 1.6; c.fillStyle = '#8f3a20'; c.beginPath(); c.arc(x, y, r + 1.2, 0, 6.3); c.fill(); c.fillStyle = '#f0a850'; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); c.fillStyle = '#fdf0c2'; c.beginPath(); c.arc(x + r * 0.2, y - r * 0.25, r * 0.5, 0, 6.3); c.fill(); }
    Lumen.lamp(l.x, F - 200, 260, '#f0a85e', 0.8); Lumen.lamp(l.x, y1 - 20, 240, '#f2b472', 0.8); if (Math.random() < 0.6 && !Quill.scouting) FX.sparks(l.x, y1 - 4, 2, '#f0c47a');
  },
  crustPic(k) { return this.sp('crust' + k, 190, 60, 95, 30, q => { const R = Brush.rng(k * 5 + 3), w = [84, 58, 40][k], h = [19, 12, 8][k], E = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, m = R(0.82, 1.08); E.push([Math.cos(a) * w * m, Math.sin(a) * h * m]); } const P = IRW.poly(E); Quill.ink(q, P, 5, 'rgba(250,196,104,0.75)', { wob: 0.4, a: 0, b: 0 }); IRW.skin(q, P, '#6e3a2a', { vol: 0, wear: 0, grime: 0.8, shade: 0.6, seed: k }); const L = []; for (let i = 0; i < 4 - k; i++) { const x = R(-0.6, 0.4) * w; L.push([x, -h * R(0.3, 0.8), x + R(6, 14), R(-3, 3), x + R(-4, 18), h * R(0.3, 0.8)]); } Quill.lines(q, L, 1.8, '#f0a04c', { a: 0.1, b: 0.1 }); }, 1); },
  // the molten steel in front of the plates: bright where it is open, plates of crust that drift on it
  steel(st, t, V) {
    const y = st.a.lava, a = V.x - 20, b = V.x + V.w + 20, q = Quill.raw(ctx), wave = (x, k) => Math.sin(x * 0.018 + t * 1.6 + k * 2) * 4.4 + Math.sin(x * 0.041 - t * 2.3 + k) * 2.2, bot = V.y + V.h + 20, g = q.createLinearGradient(0, y - 8, 0, y + 170); for (const [u, k] of [[0, '#fbe6a8'], [0.1, '#f2b95e'], [0.36, '#d9762f'], [1, '#7a2c1c']]) g.addColorStop(u, k);
    q.fillStyle = g; q.beginPath(); q.moveTo(a, bot); for (let x = a; x <= b + 12; x += 12) q.lineTo(x, y + wave(x, 0)); q.lineTo(b + 12, bot); q.closePath(); q.fill(); for (const [lw, col, d] of [[2.2, 'rgba(96,34,22,0.8)', 0], [2.4, 'rgba(255,250,226,0.9)', 3.4]]) { q.strokeStyle = col; q.lineWidth = lw; q.beginPath(); for (let x = a; x <= b + 12; x += 12) q.lineTo(x, y + d + wave(x, 0)); q.stroke(); }
    for (const [n, dy, v, k] of [[110, 26, 10, 2], [170, 56, 7, 1], [250, 102, 4, 0]]) for (let i = Math.floor((a - t * v) / n) - 1; i * n + t * v < b + 100; i++) { const h = hash(i, 33 + n), x = i * n + t * v + h % (n * 0.4); blitSprite(this.crustPic(k), x, y + dy + (h >>> 5) % 14 + wave(x, k + 1) * 0.6); }
    for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i * 0.37) % 1, n = Math.floor(t * 0.7 + i * 0.37), X = 100 + hash(n, i) % 1600, r = 4 + Math.sin(Math.min(1, u * 2) * 1.57) * 11; q.globalAlpha = Math.min(1, (1 - u) * 3); q.fillStyle = '#f6cf86'; q.beginPath(); q.arc(X, y + 6, r, 3.1416, 6.2832); q.fill(); q.strokeStyle = '#8f3a20'; q.lineWidth = 1.4; q.stroke(); } q.globalAlpha = 1; for (let x = Math.ceil(V.x / 260) * 260; x < V.x + V.w; x += 260) Lumen.lamp(x, y + 20, 260, '#f0a05a', 0.55);
  },
  // the layer nearest to us, dark against the light: it slides faster than the arena
  nearPic(look, k, up) {
    const dark = (c, a, w, h) => { c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(28,18,26,${a})`; c.fillRect(-w, -h, w * 2, h * 2); c.globalCompositeOperation = 'source-over'; };
    if (look === 'pit') return this.sp('near' + k + up, 38, 52, 19, 48, c => { P27.fan(c, k, up); dark(c, 0.8, 30, 80); }, 3); if (look === 'press') return this.sp('nscrap' + k, 330, 130, 165, 122, c => { P27.heap(c, -150, 6, 300, 104, 40 + k, { d: '#2c2c28', m: '#6a675a', pop: ['#8a4a3a', '#4d6a72', '#8f743c'] }); dark(c, 0.7, 200, 200); });
    if (look === 'giant') return this.sp('ncl' + k, 420, 200, 210, 150, c => QB.cloud(c, 0, 20, 340, { lite: '#fffaea', mid: '#efe6d2', dark: '#b4c2c2' }, 7 + k, {}), 1); return this.sp('leaf', 18, 12, 9, 6, c => { const P = Quill.path(g => { g.moveTo(-7, 0); g.quadraticCurveTo(0, -5, 7, 0); g.quadraticCurveTo(0, 5, -7, 0); }); Quill.fill(c, P, '#8a9c54'); Quill.ink(c, P, 0.9, IRW.ink('#6a7c44'), { wob: 0 }); Quill.lines(c, [[-6, 0, 6, 0]], 0.6, IRW.ink('#6a7c44'), { a: 0, b: 0, wob: 0 }); });
  },
  near(st, t, V) {
    const c = Quill.raw(ctx), look = st.A.look, off = (V.x + V.w / 2 - 900) * 0.35; if (look === 'pit') { const y = V.y + V.h; for (let i = 0; i < 15; i++) { const x = 40 + i * 124 - off + (hash(i, 3) % 40), up = st.crowd > 0.12 && hash(i, 6) % 3 ? 1 : 0, j = Math.max(0, Math.sin(t * (6 + i % 4) + i)) * (3 + Math.min(1, st.crowd) * 22), k = hash(i, 2) % 8; if (x < V.x - 80 || x > V.x + V.w + 80) continue; this.put(this.nearPic('pit', k, up), x, y + 44 - j, 0, 2.5); } }
    if (look === 'storm') { c.strokeStyle = 'rgba(222,230,226,0.36)'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 90; i++) { const h = hash(i, 13), sp = 1.5 + (h % 100) / 160, u = (t * sp + (h % 997) / 997) % 1, x = V.x + (((h >>> 7) % 1000) / 1000 * 1.3 - 0.1) * V.w - u * 110, y = V.y - 40 + u * (V.h + 80), l = 26 + h % 26; c.moveTo(x, y); c.lineTo(x - l * 0.2, y + l); } c.stroke(); const s = st.a.S[0]; c.strokeStyle = 'rgba(232,238,232,0.8)'; c.lineWidth = 1.3; for (let i = 0; i < 26; i++) { const u = (t * 3 + i * 0.37) % 1, n = Math.floor(t * 3 + i * 0.37), x = s.x0 + 10 + hash(n, i) % 1180, y = this.top(s, x) - 1, r = 3 + u * 8; c.globalAlpha = 1 - u; c.beginPath(); c.moveTo(x - r, y - u * 7); c.lineTo(x - r * 0.4, y); c.moveTo(x + r, y - u * 7); c.lineTo(x + r * 0.4, y); c.stroke(); } c.globalAlpha = 1; }
    if (look === 'press') { const y = V.y + V.h; for (let i = 0; i < 5; i++) { const x = 100 + i * 420 - off; this.put(this.nearPic('press', i % 3), x, y + 26, 0, 1.15); } }
    if (look === 'giant') { const y = V.y + V.h; for (let i = 0; i < 6; i++) { const x = ((i * 380 - off - t * 14) % 2200 + 2200) % 2200 - 200; blitSprite(this.nearPic('giant', i % 2), x, y + 40); } for (let i = 0; i < 9; i++) { const u = (t * 0.12 + i * 0.13) % 1, x = V.x + ((hash(i, 4) % 100) / 100) * V.w + Math.sin(t + i) * 30 - u * 80, y2 = V.y + u * V.h; this.put(this.nearPic('leaf', 0), x, y2, t * 2 + i); } }
    if (st.hot) { const a = 0.1 + 0.05 * Math.sin(t * 7), g = c.createRadialGradient(V.x + V.w / 2, V.y + V.h / 2, V.w * 0.3, V.x + V.w / 2, V.y + V.h / 2, V.w * 0.64); g.addColorStop(0, 'rgba(196,74,36,0)'); g.addColorStop(1, `rgba(196,74,36,${a * 2})`); c.fillStyle = g; c.fillRect(V.x, V.y, V.w, V.h); }
  },
  // a hook (or the giant's hand) brings back whoever fell
  rescue(st, B) {
    const up = B.m === 'lift', q = up ? 0 : Math.pow(1 - B.let / 0.6, 2) * 900, x = up ? B.x : B.lx, y = up ? B.y : B.ly; if (st.A.look === 'giant') { this.put(this.pic('gfin'), x, y + 4 + q); return; } IRW.links(x, y - 1000 - q, x, y - 170 - q, 0.8); this.put(this.pic('bhook'), x, y - 132 - q, 0, 0.8);
  },

  /* ---------- the bars, and a word for whoever plays ---------- */
  barPic() { return this.sp('bar', 320, 40, 160, 20, c => { IRW.skin(c, IRW.box(-156, -15, 312, 30, 5), '#5a5250', { vol: 'y', seed: 3 }); Quill.fill(c, IRW.box(-150, -9.6, 300, 19.2, 2), '#1f1b20'); Quill.ink(c, IRW.box(-150, -9.6, 300, 19.2, 2), 1.2, IRW.ink(IRW.GUN), { wob: 0.1 }); for (const x of [-153, 153]) IRW.rivet(c, x, 0, 1.6, IRW.BRASS); }); },
  cellPic(cw, col, n) { return this.sp('cell' + n + col, cw + 4, 20, 2, 1, c => { const P = IRW.poly([[3.4, 0], [cw + 0.4, 0], [cw - 2.8, 17], [0.2, 17]]); IRW.skin(c, P, col, { vol: 'y', shade: 0, wear: 0.4, grime: 0.2, w: 1, seed: 3 }); }); },
  sockPic(on) { return this.sp('sock' + on, 40, 40, 20, 20, c => { Quill.fill(c, IRW.round(0, 0, 15), '#2a262b'); IRW.ring(c, 0, 0, 13, 16.6, on ? IRW.BRASS : IRW.GUN); if (!on) Quill.lines(c, [[-5, 0, 5, 0], [0, -5, 0, 5]], 1.6, 'rgba(226,212,180,0.4)', {}); }); },
  hud() {
    const st = G.mst; if (!st.R) return; const c = Quill.raw(ctx), t = G.clock, w = 300; for (const B of st.R) {
      const r = B.k === 1, x0 = r ? W - 20 - w : 20, y = 52, n = B.max, cw = (w - 4) / n, own = P27.RB[B.k]; blitSprite(this.barPic(), x0 + w / 2, y + 8.6); B.show = B.show === undefined || B.show < B.hp ? B.hp : B.show + (B.hp - B.show) * 0.06; for (let i = 0; i < n; i++) { const X = r ? x0 + w - 2 - (i + 1) * cw : x0 + 2 + i * cw, on = i < B.hp, was = i < Math.ceil(B.show - 0.05); if (!on && !was) continue; blitSprite(this.cellPic(cw, on ? (i >= RUM.hp ? '#c9973f' : B.hp <= 4 && Math.sin(t * 12) <= 0 ? own.trim : own.col) : '#f4ead0', n), X, y); }
      // what it is made of
      let X = r ? W - 38 : 38; for (const kind of [B.arm, B.leg]) { blitSprite(this.sockPic(kind ? 1 : 0), X, y + 44); if (kind) this.put(this.partSp(kind, B.k), X, y + 44 + (kind === 'hammer' ? 9 : kind === 'tread' ? -4 : 0), kind === 'hammer' ? 0.6 : 0, { tread: 0.21, hammer: 0.25, wheel: 0.35, saw: 0.32 }[kind] || 0.35); X += r ? -38 : 38; }
      if (B.mega > 0) { const v = B.mega / RUM.megaT; blitSprite(this.sockPic(1), X, y + 44); c.strokeStyle = '#f0c66a'; c.lineWidth = 3.4; c.beginPath(); c.arc(X, y + 44, 14.6, -1.571, -1.571 + v * 6.283); c.stroke(); this.put(this.partSp('mega', 0), X, y + 44, 0, 0.32); }
    }
    if (G.mode !== 'play' || !G.match || G.match.phase !== 'live' || st.over || st.n > 2) return; const once = (key, n, f) => { if ((st.hint = st.hint || {}, st.hint[key] || 0) < n) { st.hint[key] = (st.hint[key] || 0) + 1; f(); } }; for (const B of st.R) { if (typeof cpuOn === 'function' && cpuOn(B.k) || B.m !== 'go') continue; const O = st.R[1 - B.k], at = [B.x, B.y - this.high(B) - 46], d = Math.abs(O.x - B.x); if (!st.stat.hits[B.k] && d < 230) once('hit' + B.k, 500, () => HUD.prompt(B.k, 'act', 'Strike!', { at })); else if (O.full && d < 300 && !st.stat.blocks[B.k]) once('duck' + B.k, 260, () => HUD.prompt(B.k, 'jump', 'Jump!', { at })); else if (O.atk && d < 220 && st.stat.blocks[B.k] < 1) once('blk' + B.k, 300, () => HUD.prompt(B.k, 'down', 'Shield!', { at })); else if (st.stat.hits[B.k] && !st.stat.big[B.k] && st.rt > 7) once('big' + B.k, 600, () => HUD.prompt(B.k, 'act', B.full ? 'Let go!' : 'Hold it!', { at })); }
  },
});

Object.assign(Sfx.extra, {
  rbBell() { for (let i = 0; i < 3; i++) { this.tone(1046, 0.5, 'triangle', 0.13, 1040, i * 0.16); this.tone(1568, 0.4, 'sine', 0.07, 1560, i * 0.16); } },
  rbHop() { this.noise(0.12, { f: 600, to: 1400, vol: 0.09 }); this.tone(150, 0.14, 'square', 0.05, 280); },
  rbSpring() { this.tone(180, 0.26, 'triangle', 0.16, 620); this.tone(260, 0.2, 'sine', 0.1, 880, 0.05); },
  rbLand(k = 1) { this.tone(92, 0.18, 'sine', 0.26 * k, 40); this.noise(0.12, { f: 520, to: 110, vol: 0.16 * k }); this.tone(700, 0.04, 'square', 0.02 * k, 420, 0.02); },
  rbJet() { this.noise(0.16, { f: 1500, to: 900, vol: 0.07 }); },
  rbDuck() { this.tone(420, 0.07, 'square', 0.05, 220); this.noise(0.05, { f: 1800, to: 900, vol: 0.08 }); },
  rbFizz() { this.tone(300, 0.3, 'sawtooth', 0.05, 90); this.noise(0.2, { f: 2200, to: 600, vol: 0.06 }); },
  rbWind() { this.tone(160, 0.6, 'sawtooth', 0.04, 560); },
  rbFull() { this.tone(1320, 0.1, 'triangle', 0.1, 1760); this.tone(1980, 0.14, 'sine', 0.06, 2200, 0.05); },
  rbSwing() { this.noise(0.1, { f: 900, to: 300, vol: 0.12 }); this.tone(240, 0.08, 'square', 0.04, 130); },
  rbRocket() { this.noise(0.34, { f: 1800, to: 240, vol: 0.22 }); this.tone(170, 0.3, 'sawtooth', 0.1, 60); },
  rbHeave() { this.noise(0.2, { f: 300, to: 900, vol: 0.09 }); this.tone(110, 0.2, 'triangle', 0.09, 200); },
  rbSlam(k = 1) { this.tone(80, 0.34, 'sine', 0.36 * k, 30); this.noise(0.24, { f: 700, to: 80, vol: 0.24 * k }); this.tone(480, 0.14, 'triangle', 0.07 * k, 320); },
  rbSaw() { this.tone(620, 0.34, 'sawtooth', 0.06, 760); this.noise(0.32, { f: 4200, to: 3000, vol: 0.09 }); },
  rbFlame() { this.noise(0.5, { f: 700, to: 1700, vol: 0.18 }); this.tone(70, 0.4, 'sawtooth', 0.05, 50); },
  rbZap() { this.tone(1400, 0.12, 'sawtooth', 0.06, 260); this.noise(0.1, { f: 3600, to: 1200, vol: 0.1 }); },
  rbPull() { this.tone(110, 0.6, 'sawtooth', 0.09, 330); this.tone(220, 0.6, 'sine', 0.09, 660); },
  rbSteal() { this.tone(880, 0.12, 'square', 0.06, 1180); this.tone(1175, 0.2, 'triangle', 0.1, 1560, 0.1); },
  rbHit() { this.tone(190, 0.12, 'square', 0.1, 70); this.noise(0.1, { f: 1900, to: 500, vol: 0.18 }); this.tone(820, 0.1, 'triangle', 0.05, 600); },
  rbBigHit() { this.tone(120, 0.34, 'sine', 0.4, 34); this.noise(0.34, { f: 1700, to: 120, vol: 0.32 }); for (let i = 0; i < 4; i++) this.tone(500 + i * 190, 0.08, 'triangle', 0.05, 330, 0.05 + i * 0.045); },
  rbOoh() { this.noise(0.9, { f: 700, to: 1100, vol: 0.09 }); this.tone(330, 0.5, 'sine', 0.03, 250); },
  rbClonk() { this.tone(330, 0.2, 'square', 0.09, 210); this.tone(498, 0.24, 'triangle', 0.13, 430); this.noise(0.06, { f: 2600, to: 1200, vol: 0.12 }); },
  rbClang() { for (const [f, v] of [[620, 0.14], [931, 0.1], [1480, 0.07], [2210, 0.04]]) this.tone(f, 0.6, 'triangle', v, f * 0.985); this.noise(0.1, { f: 3800, to: 1400, vol: 0.2 }); },
  rbOff() { this.tone(520, 0.08, 'square', 0.07, 260); this.tone(300, 0.12, 'square', 0.06, 140, 0.07); this.noise(0.1, { f: 2400, to: 700, vol: 0.12 }); },
  rbFix() { for (let i = 0; i < 4; i++) this.tone(420 + i * 130, 0.045, 'square', 0.05, 480 + i * 130, i * 0.045); this.tone(1175, 0.16, 'triangle', 0.1, 1400, 0.2); },
  rbMega() { [262, 392, 523, 784].forEach((f, i) => { this.tone(f, 0.4, 'sawtooth', 0.06, f, i * 0.08); this.tone(f * 2, 0.3, 'triangle', 0.08, f * 2, i * 0.08); }); this.tone(60, 0.7, 'sine', 0.3, 40); },
  rbShrink() { this.tone(700, 0.5, 'triangle', 0.1, 140); },
  rbCore() { for (let i = 0; i < 6; i++) this.tone(784 + (i % 3) * 196, 0.09, 'triangle', 0.08, 784 + (i % 3) * 196, i * 0.09); },
  rbDrone() { this.tone(240, 0.4, 'triangle', 0.05, 300); this.tone(660, 0.1, 'sine', 0.05, 880, 0.3); },
  rbBoom() { this.tone(70, 0.9, 'sine', 0.48, 24); this.noise(0.9, { f: 1300, to: 50, vol: 0.38 }); for (let i = 0; i < 7; i++) this.tone(380 + (i * 270) % 900, 0.1, 'triangle', 0.05, 240, 0.12 + i * 0.07); },
  rbBurst() { this.noise(0.4, { f: 1400, to: 120, vol: 0.26 }); this.tone(110, 0.3, 'sine', 0.26, 40); },
  rbTyre() { this.tone(130, 0.22, 'triangle', 0.2, 260); this.noise(0.08, { f: 700, to: 300, vol: 0.12 }); },
  rbFire() { this.noise(0.8, { f: 500, to: 1500, vol: 0.18 }); this.tone(64, 0.6, 'sawtooth', 0.06, 48); },
  rbSizzle() { this.noise(0.6, { f: 5200, to: 2600, vol: 0.13 }); this.tone(520, 0.3, 'triangle', 0.07, 900); },
  rbPress() { this.tone(56, 0.6, 'sine', 0.46, 26); this.noise(0.34, { f: 900, to: 60, vol: 0.32 }); this.tone(392, 0.5, 'triangle', 0.08, 380, 0.02); this.noise(0.6, { f: 3400, to: 1800, vol: 0.06 }, 0.25); },
  rbSiren() { for (let i = 0; i < 3; i++) { this.tone(520, 0.2, 'square', 0.05, 740, i * 0.34); this.tone(740, 0.14, 'square', 0.05, 520, i * 0.34 + 0.2); } },
  rbBall() { this.noise(1.3, { f: 200, to: 620, vol: 0.2 }); this.tone(74, 1.2, 'triangle', 0.11, 120); },
  rbBong() { for (const [f, v] of [[98, 0.3], [147, 0.16], [262, 0.08]]) this.tone(f, 0.9, 'sine', v, f * 0.97); this.noise(0.1, { f: 1500, to: 400, vol: 0.2 }); },
  rbBolt() { this.noise(0.12, { f: 6000, to: 2200, vol: 0.34 }); this.noise(1.4, { f: 420, to: 60, vol: 0.3 }, 0.06); this.tone(52, 1, 'sine', 0.26, 30, 0.05); },
  rbPour() { this.noise(1.1, { f: 900, to: 500, vol: 0.13 }); this.tone(90, 0.9, 'triangle', 0.07, 70); },
  rbSlap() { this.noise(0.24, { f: 1300, to: 90, vol: 0.36 }); this.tone(66, 0.5, 'sine', 0.42, 28); this.tone(523, 0.7, 'triangle', 0.09, 510); this.tone(784, 0.6, 'sine', 0.06, 770); },
  rbBlow() { this.noise(1.7, { f: 340, to: 1200, vol: 0.22 }); },
  rbSneeze() { this.noise(0.5, { f: 2600, to: 200, vol: 0.34 }); this.tone(220, 0.4, 'sawtooth', 0.12, 70); },
  rbFall() { this.tone(900, 0.7, 'triangle', 0.09, 160); },
});

const RUM_DEF = Object.assign({
  name: 'Robot Rumble', world: 26, drawn: true, kind: 'versus', mode: 'robotrumble', ownStep: true, big: true, tagLift: 26, recordName: 'Robot Rumble 2',
  cam: { zoom: 1.05, min: 0.5, look: 0, pad: [190, 120], y: 0.5, leash: false }, scenes: RUM_ARENAS.map(A => A.scene), theme: { terrain: 'w27plate', scene: 'rbpit', sun: 'rgba(255,240,200,0)' },
  match: { bestOf: 5 }, act: { label: 'strike, hold for big one' },
  legend: { down: 'duck behind the shield', padDown: 'down ducks behind the shield' },
  howTo: ['Drive into a part and it bolts itself on.'],
  tip: 'Grab parts, build your robot and knock the other one to bits! Every arm has a big strike: hold, then let go.', switches: {}, signs: [],
}, Land.make(RUM.cols, RUM.rows, m => { m.put(13, 26, '1'); m.put(46, 26, '2'); }));

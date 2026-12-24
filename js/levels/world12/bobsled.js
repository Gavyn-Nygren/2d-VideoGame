/* Pip & Bo - 12-2 Bobsled (rebuilt Dec 2026, team): one ride from the summit to the stadium, seen from behind the sled.
   Push off together on the beat, jump in, then lean the same way into every bend: each lean is half the steering, so two
   against each other cancel out. The run is a pipe (radius R, an angle a on its wall): bends carry the sled up the wall,
   leaning brings it down, over the lip it tips out. Pip in front throws snowballs, Bo at the back drifts through the red
   bends (more grip, and letting go gives a shot of speed). ▲ lifts your own end of the sled over a log, both together leap
   a gap; ▼ ducks under beams and makes the sled quicker.
   Summit at sunset > Lantern Woods > Crystal Tunnel (a whole tube: ride over the ceiling) > the Yeti, on his own slab of
   ice > the village > the stadium. Medals: crystals. A crash costs five and a moment; logs and gaps need both, so nobody
   finishes alone. The track is made once (sldTrack: a bend k and a slope s every 4 m, and the items), the same every time.
   The picture is real perspective: sldView works out where every 4 m of the pipe are on the screen, at(z, a, h) turns a
   place on the track (metres along, angle, height off the ice) into [x, y, pixels in a metre]. Paint: SLDart, WINTER. */
'use strict';

const SLD = {
  R: 5, lip: 1.02, DS: 4, D: 640, back: 7.6, up: 3.3, hor: 196, N: 74, // pipe radius (m), angle of the lip, length of a piece, focal length (px), camera behind and above, horizon, pieces drawn
  G: 11, lean: 6.4, damp: 1.7, v: 31, tuck: 2.2, boost: 13, drift: 0.55, hop: 0.62, jump: 1.3, beat: 0.52, win: 0.13,
  parts: [
    { id: 'summit', z: 0, title: 'The Summit', sub: 'Push on the beat, then jump in' }, { id: 'woods', z: 470, title: 'Lantern Woods', sub: 'Lean together' }, { id: 'cave', z: 1390, title: 'The Crystal Tunnel', sub: 'Ride all the way round' },
    { id: 'gorge', z: 2230, title: 'Yeti Gorge', sub: 'He was asleep' }, { id: 'village', z: 3180, title: 'Snowdrop Village', sub: 'Mind the washing' }, { id: 'arena', z: 3830, title: 'The Ice Stadium', sub: 'One last jump' }, { id: 'end', z: 1e9 } ], fin: 4200, stop: 4330,
};
(() => {
  const LV = LEVELS.find(l => l.name === 'Bobsled');
  Object.assign(LV, {
    big: true, noTiles: true, cam: { zoom: 1, min: 0.5, leash: false }, map: GAMES.field(40, 20), recordName: 'Bobsled 2', job: ['pilot', 'brake'], act: { label: 'push', labels: ['throw', 'drift'] },
    theme: { look: { rays: 0.1, bloom: 0.36, vignette: 0.26, soft: 0, shadow: 0, rim: 0, bevel: 0, deep: 0, mist: 0, haze: 0 } },
    tip: 'One long ride down the mountain. Lean the same way, or the sled goes nowhere!',
    howTo: ['Logs and gaps: you both jump. Beams: you both duck.', 'Collect the crystals. A crash costs five.'],
    jobs: {
      pilot: { title: 'Front seat', act: 'throw', legend: '<kbd>A</kbd><kbd>D</kbd> lean <kbd>W</kbd> lift the front <kbd>S</kbd> duck <kbd>F</kbd> snowball', howTo: ['Your snowballs break snowmen, ice and a certain somebody.'] },
      brake: { title: 'Back seat', act: 'drift', legend: '<kbd>A</kbd><kbd>D</kbd> lean <kbd>W</kbd> lift the back <kbd>S</kbd> duck <kbd>F</kbd> hold to drift', howTo: ['Hold the drift through a red bend, let go for speed.'] },
    },
  }); for (const k of ['rooms', 'jobSwap', 'jobOf', 'ownHUD', 'legend', 'roomWord']) delete LV[k];
})();
Object.assign(Sfx.extra, {
  sldPush(k) { this.noise(0.12, { f: 500, to: 1400, vol: 0.1 }); this.tone(k > 1 ? 392 : k ? 330 : 160, 0.12, 'triangle', 0.08, k > 1 ? 587 : 240); }, sldBeat() { this.tone(180, 0.07, 'sine', 0.1, 110); }, sldGem(n) { const k = Math.pow(2, ((n || 0) % 13) / 12); this.tone(880 * k, 0.07, 'triangle', 0.05); this.tone(1320 * k, 0.16, 'sine', 0.045, null, 0.04); },
  sldThrow() { this.noise(0.13, { f: 900, to: 2600, vol: 0.09 }); }, sldPuff() { this.noise(0.24, { f: 1700, to: 380, vol: 0.14 }); this.tone(190, 0.1, 'sine', 0.08, 90); }, sldIce() { this.noise(0.3, { f: 4200, to: 1500, vol: 0.12 }); this.tone(1800, 0.2, 'triangle', 0.05, 900); }, sldHop() { this.tone(230, 0.16, 'triangle', 0.07, 420); }, sldLand() { this.noise(0.16, { f: 800, to: 200, vol: 0.13 }); },
  sldBoost() { this.noise(0.6, { f: 500, to: 4200, vol: 0.14 }); this.tone(200, 0.4, 'sawtooth', 0.04, 760); }, sldCrash() { this.noise(0.6, { f: 1400, to: 130, vol: 0.2 }); this.tone(150, 0.3, 'square', 0.06, 50); }, sldBonk() { this.tone(300, 0.14, 'square', 0.06, 130); this.noise(0.08, { f: 900, to: 400, vol: 0.1 }); }, sldDrift() { this.noise(0.12, { f: 2600, to: 1800, vol: 0.045 }); },
  sldRoar() { this.tone(120, 0.8, 'sawtooth', 0.11, 60); this.tone(127, 0.8, 'square', 0.06, 56); this.noise(0.8, { f: 700, to: 200, vol: 0.12 }); }, sldYelp() { this.tone(420, 0.24, 'sawtooth', 0.06, 180); }, sldBig() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.07, null, i * 0.08)); this.noise(0.5, { f: 1000, to: 5000, vol: 0.08 }); },
});

// ----- the track: what bends where, and what lies on it. a is the angle on the pipe's wall (0 the bottom, + right)
const sldTrack = () => {
  const k = [], s = [], bends = [], items = [], DS = SLD.DS, add = (kind, z, a, o) => { const q = Object.assign({ k: kind, z, a: a || 0, hit: 0 }, o); items.push(q); return q; };
  let z = 0; const go = (len, bend = 0, slope = 0, red = 0) => { const n = Math.round(len / DS), z0 = z; for (let i = 0; i < n; i++) { const e = Math.min(1, (i + 0.5) / 6, (n - i - 0.5) / 6); k.push(bend * e); s.push(slope * Math.sin((i + 0.5) / n * 3.14159)); } z += n * DS; if (bend) bends.push({ z0, z1: z, d: Math.sign(bend), red, c: 0 }); return z0; };
  const gems = (z0, n, a0, a1 = a0, gap = 9) => { for (let i = 0; i < n; i++) add('gem', z0 + i * gap, a0 + (a1 - a0) * (n > 1 ? i / (n - 1) : 0)); }, arc = (z0, len, d, top = 0.62) => { const n = Math.round(len / 9); for (let i = 0; i < n; i++) add('gem', z0 + i * 9, d * top * Math.sin((i + 0.5) / n * 3.14159)); };
  const log = z => add('log', z), beam = z => add('beam', z), man = (z, a) => add('man', z, a), ice = (z, a) => add('ice', z, a), pad = (z, a) => add('pad', z, a), goal = (z, a) => add('goal', z, a, { h: 2.6 }), pen = (z, a, w) => add('pen', z, a, { a0: a, w }), gap = (z, len) => add('gap', z, 0, { len });
  // the summit: the ramp, a first look at everything
  go(130, 0, 0.1); let q = go(70, 0, 0.06); gems(q, 6, 0); q = go(110, -1 / 95); arc(q + 14, 84, 1, 0.45); q = go(80, 0, 0.12); gems(q + 6, 6, 0.4, -0.4); go(80, 1 / 80); arc(z - 72, 60, -1, 0.5);
  // the woods: snowmen, logs, beams, the first red bend
  q = go(110, 0, 0.05); man(q + 34, -0.3); man(q + 40, 0.3); gems(q + 26, 3, 0); pad(q + 78, 0); q = go(100, -1 / 62); arc(q + 10, 80, 1); q = go(90, 0, -0.06); log(q + 40); gems(q + 56, 3, 0); q = go(110, 1 / 46, 0, 1); arc(q + 14, 84, -1, 0.7); q = go(100, 0, 0.1); beam(q + 38); gems(q + 48, 5, -0.4, 0.4); q = go(90, 1 / 70); man(q + 40, -0.62); man(q + 46, 0.12); arc(q + 10, 27, -1, 0.3); goal(q + 74, -0.2);
  q = go(80, -1 / 60); arc(q + 8, 63, 1); q = go(110, 0, -0.05); log(q + 22); pen(q + 66, 0, 1.6); pen(q + 72, 0, -1.6); gems(q + 84, 3, 0.5); q = go(130, -1 / 42, 0.04, 1); arc(q + 14, 100, 1, 0.75);
  // the tunnel: crystals run round the wall and over the ceiling, spikes of ice, light pads
  while (z < 1390) go(20); q = go(110); gems(q + 24, 9, 0, 1.57); q = go(190, 1 / 130); gems(q, 19, 1.8, 6.283); q = go(120, 0, 0.06); for (const [d, a] of [[10, 0.7], [16, -0.7], [52, 0], [58, 1.4], [58, -1.4]]) ice(q + d, a); gems(q + 10, 3, 0); gems(q + 48, 3, 0.7); pad(q + 92, 0); q = go(140, -1 / 90); gems(q + 6, 14, -0.4, -3.14); q = go(130, 0, -0.05); gems(q, 6, -3.14, -3.14); for (const [d, a] of [[30, -2.4], [40, 2.2], [70, -0.8], [74, 0.2]]) ice(q + d, a); goal(q + 90, -0.4); pad(q + 104, -0.4); go(80, 1 / 70); arc(z - 74, 60, -1, 0.6);
  while (z < 2200) go(20);
  // the gorge: gaps, and the Yeti who throws whatever he finds
  q = go(120, 0, 0.1); gap(q + 78, 16); gems(q + 78, 3, 0, 0, 6); q = go(120, -1 / 60); arc(q + 12, 90, 1, 0.55); q = go(120, 0, 0.05); pad(q + 20, 0.2); gems(q + 40, 6, 0.3, -0.3); q = go(120, 1 / 50, 0, 1); arc(q + 14, 90, -1, 0.7); q = go(110, 0, 0.12); gap(q + 60, 20); gems(q + 60, 4, 0, 0, 6); q = go(110, -1 / 66); arc(q + 10, 81, 1, 0.5); q = go(100, 0, -0.04); gems(q + 10, 8, -0.5, 0.5); q = go(110, 1 / 54); arc(q + 10, 90, -1, 0.6);
  while (z < 3090) go(20); q = go(90, 0, 0.16); gap(q + 40, 26); gems(q + 40, 5, 0, 0, 6);
  // the village: washing lines, snowmen on every corner, over the market
  q = go(90, 0, 0.04); beam(q + 34); gems(q + 44, 4, 0); q = go(90, -1 / 52); arc(q + 8, 72, 1); q = go(80, 0); man(q + 26, 0); man(q + 32, 0.62); man(q + 32, -0.62); goal(q + 60, 0.3); q = go(100, 1 / 42, 0, 1); arc(q + 12, 81, -1, 0.7); q = go(90, 0, 0.1); beam(q + 22); log(q + 56); gems(q + 66, 3, 0); q = go(80, -1 / 58); arc(q + 8, 63, 1); q = go(100, 0, 0.08); pen(q + 20, 0, 2); man(q + 50, -0.4); man(q + 54, 0.35); pad(q + 80, 0);
  while (z < 3830) go(20);
  // the stadium
  q = go(110, 1 / 80); arc(q + 6, 90, -1, 0.5); q = go(110, 0, 0.05); gems(q + 6, 7, -0.4, 0.4); pad(q + 84, 0); q = go(70, 0, 0.2); gap(q + 38, 30); gems(q + 38, 5, 0, 0, 7); add('hoop', q + 54, 0, { h: 3.4 }); go(600, 0, 0);
  items.sort((p, r) => p.z - r.z); return { k, s, bends, items, len: z };
};
const SLD_ALL = { t: null, get() { return this.t || (this.t = sldTrack()); } }, sldPart = z => { let i = 0; while (SLD.parts[i + 1].z <= z) i++; return i; }, sldTube = z => z > SLD.parts[2].z && z < SLD.parts[3].z - 30;
const sldK = (T, z) => T.k[clamp(Math.floor(z / SLD.DS), 0, T.k.length - 1)] || 0, sldBend = (T, z) => T.bends.find(b => z >= b.z0 && z < b.z1), sldWrap = a => { while (a > Math.PI) a -= 6.283185; while (a < -Math.PI) a += 6.283185; return a; };
const sldHopH = t => { const u = t / SLD.hop; return u > 0 && u < 1 ? 1.15 * 4 * u * (1 - u) : 0; };
// how the sled moves on the wall of the pipe. The same numbers for the game and the computer
const sldSlide = (b, lean, drift, T, dt) => { const tube = sldTube(b.z), G = tube ? (b.z > 2080 ? 13 : 6) : SLD.G, c = b.v * b.v * sldK(T, b.z) * (drift ? SLD.drift : 1); b.w += ((-G * Math.sin(b.a) - c * Math.cos(b.a) + lean * SLD.lean) / SLD.R * 1.25 - SLD.damp * b.w) * dt; b.a += b.w * dt; };

MODES.bobsled = {
  medals: { bronze: 'Reach the stadium', goals: [{ key: 'gems', gold: 300, silver: 200, more: true, word: 'crystal' }] },
  medalValues() { return { gems: G.mst.gems }; },
  stats() { const st = G.mst; return [{ label: 'Crystals', value: String(st.gems) }, { label: 'Your time', value: st.time.toFixed(2) + ' s' }, { label: 'Crashes', value: String(st.crashes) }, { label: 'Snowball hits', value: String(st.bops) }]; },
  setup(st) { const T = SLD_ALL.get(); GAMES.hide(); Object.assign(st, { T: 0, tr: T, items: T.items.map(q => Object.assign({}, q)), gems: 0, crashes: 0, bops: 0, time: 0, ph: 'push', part: -1, balls: [], loose: [], fails: {}, chain: 0, chT: 0, end: 0, push: [[-9, 0], [-9, 0]], yeti: null, roll: 0, cam: 0, shake: 0 }); st.b = { z: 8, v: 2.6, a: 0, w: 0, hop: [9, 9], ask: [-9, -9], duck: [0, 0], dizzy: [0, 0], look: [0, 0], cd: 0, boost: 0, ch: 0, drift: 0, air: 0, crash: 0, in: [0, 0], lean: [0, 0], safe: 0, tilt: 0, kick: 0 }; for (const b of T.bends) b.c = 0; GAMES.look(W / 2, H / 2, 1, Infinity); },
  lean(st) { const b = st.b; return b.lean[0] * (b.dizzy[0] > 0 ? 0 : 1) + b.lean[1] * (b.dizzy[1] > 0 ? 0 : 1); },
  step(dt) {
    const st = G.mst, b = st.b, T = st.tr, P = G.players; st.T += dt; Cam.box = { x: 0, y: 0, w: W, h: H }; GAMES.look(W / 2, H / 2, 1, 5); st.chT -= dt; if (st.chT < 0) st.chain = 0; b.cd = Math.max(0, b.cd - dt); b.kick = Math.max(0, b.kick - dt * 3); st.shake = Math.max(0, st.shake - dt * 2.4);
    P.forEach((p, i) => { b.lean[i] = approach(b.lean[i], (p.input.right ? 1 : 0) - (p.input.left ? 1 : 0), dt * 9); b.duck[i] = approach(b.duck[i], p.input.down ? 1 : 0, dt * 9); b.hop[i] += dt; b.dizzy[i] = Math.max(0, b.dizzy[i] - dt); b.look[i] = Math.max(0, b.look[i] - dt); p.vx = p.vy = 0; });
    const k = sldPart(b.z); if (k !== st.part) { st.part = k; const Q = SLD.parts[k]; HUD.chapter(Q.title, Q.sub); }
    if (!st.woke && b.z > SLD.parts[3].z + 106 && b.z < SLD.parts[4].z - 200) { st.woke = 1; this.wake(st); }
    if (st.ph === 'push') this.push(st, dt); else if (st.ph === 'end') this.finish(st, dt); else if (b.crash > 0) this.crashed(st, dt); else this.ride(st, dt);
    if (st.ph !== 'push') this.balls(st, dt); // (also in a crash and past the finish: a snowball never stops in the air)
    for (const p of P) p.pendingJump = p.pendingAct = false; this.loose(st, dt); if (!st.end) st.time += dt; sldView(st); P.forEach((p, i) => { const [x, y] = SV.at(b.z - 0.7 + (i ? 0 : 1.2), b.a, 1.4 + sldHopH(b.hop[i])); GAMES.at(i, x + (st.ph === 'push' && !b.in[i] ? (i ? 78 : -78) : 0), y); }); // (beside the sled while they push)
  },
  idle() { const st = G.mst; Cam.box = { x: 0, y: 0, w: W, h: H }; GAMES.look(W / 2, H / 2, 1, Infinity); sldView(st); },

  // ----- the start: push on the beat, jump in
  push(st, dt) {
    const b = st.b, B = SLD.beat, was = Math.floor(st.T / B); if (Math.floor((st.T - dt) / B) !== was) Sfx.play('sldBeat'); const u = ((st.T + B / 2) % B) - B / 2, n = Math.round(st.T / B); b.v = Math.max(2.6, b.v - 1.1 * dt); b.z += b.v * dt; b.a += (0 - b.a) * dt * 4;
    G.players.forEach((p, i) => {
      if (b.in[i]) { b.in[i] += dt; return; } const [lx, ly] = SV.at ? SV.at(b.z - 2.2, 0, 1.6) : [480, 300], x = lx + (i ? 200 : -200);
      if (p.pendingAct && st.push[i][0] !== n) { const good = Math.abs(u) < SLD.win, both = good && st.push[1 - i][0] === n && st.push[1 - i][1]; st.push[i] = [n, good, st.T]; b.v = Math.min(21, b.v + (good ? (both ? 3 : 2) : 0.7)); FX.word(both ? 'Together!' : good ? 'Push!' : 'Off the beat', x, ly - 30, both ? '#ffe08a' : good ? '#ffffff' : '#b8c4e0', both ? 26 : 19); Sfx.play('sldPush', both ? 2 : good ? 1 : 0); rumble(i, good ? 0.4 : 0.15, 0.3, 90); if (both) Cam.punch(0.02); }
      if (b.z > 46 && p.pendingJump || b.z > 84) { b.in[i] = 0.001; const late = b.z > 84; if (late) b.v *= 0.8; FX.word(late ? 'Wait for me!' : 'In!', x, ly - 50, PCOL[i], 22); Sfx.play('sldHop'); }
    });
    if (b.in[0] > 0.45 && b.in[1] > 0.45) { st.ph = 'ride'; b.boost = 0.9; Sfx.play('sldBoost'); Cam.punch(-0.03); }
  },

  // ----- the ride
  ride(st, dt) {
    const b = st.b, T = st.tr, P = G.players, z0 = b.z, bend = sldBend(T, b.z), tube = sldTube(b.z); b.safe = Math.max(0, b.safe - dt); b.boost = Math.max(0, b.boost - dt);
    // Bo drifts: grip now, speed when letting go
    const hold = P[1].input.act && b.air <= 0 && b.dizzy[1] <= 0; if (hold) { b.drift += dt; if (bend && Math.abs(b.a) > 0.1) b.ch = Math.min(1, b.ch + dt * (bend.red ? 0.62 : 0.4)); if (st.T % 0.1 < dt) Sfx.play('sldDrift'); } else if (b.drift > 0) { if (b.ch > 0.3) { b.boost = 0.5 + b.ch * 1.3; Sfx.play('sldBoost'); const [x, y] = SV.at(b.z, b.a, 2.4); FX.word(b.ch > 0.85 ? 'SUPER DRIFT!' : 'Drift!', x, y - 60, b.ch > 0.85 ? '#ffd447' : '#8fdcff', b.ch > 0.85 ? 32 : 24); Cam.punch(-0.03); rumble(1, 0.5, 0.6, 200); if (b.ch > 0.85) this.gain(st, 3); } b.drift = 0; b.ch = 0; }
    let want = SLD.v + (b.duck[0] + b.duck[1]) * SLD.tuck - (hold ? 3 : 0); if (b.boost > 0) want += SLD.boost; b.v = approach(b.v, want, dt * (b.v < want ? 13 : 9));
    if (b.air > 0) { b.air -= dt; b.w *= 1 - 2 * dt; b.a += (0 - b.a) * dt * (b.fall ? 5 : 1.2) + this.lean(st) * 0.5 * dt; if (b.air <= 0) { b.air = b.fall = 0; b.w *= 0.4; b.kick = 1; st.shake = 1; Sfx.play('sldLand'); const [x, y] = SV.at(b.z, b.a, 0); for (const d of [-1, 1]) FX.dust(x + d * 40, y, d, 12, '#ffffff'); fxShake(0.3); rumble(0, 0.6, 0.7, 180); rumble(1, 0.6, 0.7, 180); } } else sldSlide(b, this.lean(st), hold, T, dt);
    if (!tube) b.a = sldWrap(b.a); b.z += b.v * dt; b.tilt += (clamp(b.w * 0.24 + this.lean(st) * 0.07, -0.5, 0.5) - b.tilt) * (1 - Math.exp(-dt * 9));
    if (b.tub && !tube && Math.abs(b.a) > 0.8) { b.air = b.air0 = 1; b.fall = 1; const [x, y] = SV.at(b.z, b.a, 1); FX.word('Wheee!', x, y, '#ffe08a', 34); Sfx.play('sldBig'); } // out of the tunnel upside down: a somersault back onto the ice
    b.tub = tube;    if (!tube && Math.abs(b.a) > SLD.lip + 0.14 && b.air <= 0) { this.crash(st, 'Over the top!'); return; }
    // hops, each their own end
    P.forEach((p, i) => { const k = p.input; if (p.pendingJump || k.left || k.right || k.up || k.down || k.act) b.ask[i] = st.T; if (p.pendingJump && b.hop[i] > SLD.hop + 0.1 && b.air <= 0) { b.hop[i] = 0; Sfx.play('sldHop'); } });
    // whoever has missed the same log or gap three times only has to jump somewhere on the way to it: the hop comes by itself, just in time
    for (const q of st.items) { if (q.z > b.z + 30) break; if (q.hit || q.z < b.z || !(st.fails[q.z] > 2) || (q.k !== 'log' && q.k !== 'gap')) continue; if (q.z - b.z < b.v * 0.2) [0, 1].forEach(i => { if (st.T - b.ask[i] < 3.2 && b.hop[i] > SLD.hop + 0.1 && b.air <= 0) { b.hop[i] = 0; Sfx.play('sldHop'); } }); }
    const h = b.air > 0 ? this.airH(b) : 0;
    if (P[0].pendingAct && b.cd <= 0 && b.dizzy[0] <= 0) this.throwBall(st);
    for (const q of st.items) {
      if (q.z > b.z + 60) break; if (q.z < b.z - 40 || q.hit) continue; if (q.k === 'pen') q.a = q.a0 + Math.sin(st.T * q.w + q.z) * 0.72; const d = Math.abs(tube ? sldWrap(b.a - q.a) : b.a - q.a) * SLD.R, on = q.z > z0 && q.z <= b.z;
      if (q.k === 'gem') { if (Math.abs(q.z - b.z) < 1.4 && (d < 1.75 || b.air > 0 && d < 3)) { q.hit = st.T; this.gain(st, 1, q); } }
      else if (q.k === 'pad') { if (on && d < 1.9 && h < 0.5) { b.boost = 1.4; b.kick = 1; Sfx.play('sldBoost'); Cam.punch(-0.035); } }
      else if (q.k === 'log') { const [f, r] = [q.z > z0 + 1 && q.z <= b.z + 1, q.z > z0 - 1 && q.z <= b.z - 1], tol = 0.22 / (1 + (st.fails[q.z] || 0) * 0.5); if (b.safe > 0 || b.air > 0) continue; if (f && sldHopH(b.hop[0]) < tol) { this.crash(st, 'The front hit it!', q); return; } if (r && sldHopH(b.hop[1]) < tol) { this.crash(st, 'The back hit it!', q); return; } if (r) { q.hit = st.T; const [x, y] = SV.at(b.z, b.a, 2); FX.word('Hop!', x, y - 60, '#ffe08a', 26); this.gain(st, 2); } }
      else if (q.k === 'gap') { if (on) { const late = SLD.hop * (1 + (st.fails[q.z] || 0) * 0.3), ok = [0, 1].map(i => b.hop[i] < late); if (ok[0] && ok[1]) { b.air = SLD.jump + q.len * 0.012; b.air0 = b.air; b.boost = Math.max(b.boost, 0.7); q.ok = 1; const [x, y] = SV.at(b.z, b.a, 2); FX.word('BIG JUMP!', x, Math.max(120, y - 190), '#ffe08a', 36); Sfx.play('sldBig'); Cam.punch(0.05); this.gain(st, 3); b.look = [0.9, 0.9]; } else { q.no = 1; this.crash(st, ok[0] ? 'Bo did not jump!' : ok[1] ? 'Pip did not jump!' : 'Jump together!', q); return; } } }
      else if (q.k === 'beam') { if (on && b.air <= 0) { q.hit = st.T; let ok = 0; P.forEach((p, i) => { if (b.duck[i] > 0.4) ok++; else { b.dizzy[i] = 1.3; const [x, y] = SV.at(b.z + (i ? -0.6 : 0.6), b.a, 2.2); FX.word('Bonk!', x + (i ? 30 : -30), y - 20, '#ffffff', 24); FX.hit(x, y, { k: 0.6, col: '#ffffff' }); Sfx.play('sldBonk'); rumble(i, 0.5, 0.6, 180); } }); if (ok === 2) { const [x, y] = SV.at(b.z, b.a, 2); FX.word('Smooth!', x, y - 50, '#8fe0ff', 24); this.gain(st, 2); } } }
      else if (q.k === 'hoop') { if (on) { q.hit = st.T; this.gain(st, 12); Sfx.play('sldBig'); Lumen.flash('#ffe9a8', 0.35); FX.word('THROUGH THE RING!', W / 2, 150, '#ffe08a', 34); for (let i = 0; i < 4; i++) confetti(200 + i * 190, 140); } }
      else if (q.k === 'goal') { if (q.z < b.z) q.hit = -1; }
      else if (Math.abs(q.z - b.z) < 1.5 && d < (q.k === 'ice' ? 1.55 : 1.6) && b.air <= 0 && b.safe <= 0) { // something in the way
        q.hit = st.T; const [x, y] = SV.at(q.z, q.a, 1); if (q.k === 'ice') { this.crash(st, 'Crack!'); FX.shards(x, y, 18, ['#dff6ff', '#8fd8f4', '#ffffff'], 420); Sfx.play('sldIce'); return; } if (q.k === 'pen') { FX.word('Squeak!', x, y - 50, '#ffffff', 22); q.fly = st.T; b.v *= 0.85; Sfx.play('sldYelp'); continue; }
        this.burst(x, y, 1.4); b.v *= 0.5; b.boost = 0; b.dizzy[0] = Math.max(b.dizzy[0], 0.5); FX.word(q.k === 'roll' ? 'Splat!' : 'Flump!', x, y - 70, '#ffffff', 28); this.lose(st, 2); Sfx.play('sldPuff'); fxShake(0.25); b.snow = st.T; for (const i of [0, 1]) rumble(i, 0.5, 0.5, 160); }
    }
    for (const q of st.items) if (q.k === 'roll' && !q.hit) { q.z += b.v * 0.55 * dt; q.a += Math.sin(st.T * 2 + q.s) * 0.1 * dt; if (q.z < b.z - 12) q.hit = -1; } if (st.yeti) this.yeti(st, dt);
    if (b.z >= SLD.fin) { st.ph = 'end'; st.end = 0.001; st.stopV = b.v; Sfx.play('sldBig'); FX.word('FINISH!', W / 2, 170, '#ffe08a', 48); for (let i = 0; i < 5; i++) confetti(120 + i * 180, 120); Lumen.flash('#ffffff', 0.25); }
  },
  airH(b) { const u = 1 - b.air / (b.air0 || 1.3); return 4 * 3.1 * u * (1 - u); },
  gain(st, n, q) { st.gems += n; st.chain++; st.chT = 1.2; Sfx.play('sldGem', st.chain); if (q) { const [x, y, s] = SV.at(q.z, q.a, 0.8); FX.glint(x, y); } st.pop = 1; },
  lose(st, n) { const k = Math.min(st.gems, n); st.gems -= k; const b = st.b, [x, y] = SV.at(b.z, b.a, 1.2); for (let i = 0; i < k; i++) st.loose.push({ x, y, vx: (Math.random() - 0.5) * 500, vy: -260 - Math.random() * 240, t: 0 }); },
  loose(st, dt) { for (const g of st.loose) { g.t += dt; g.vy += 900 * dt; g.x += g.vx * dt; g.y += g.vy * dt; } if (st.loose.length && st.loose[0].t > 1.2) st.loose.shift(); },
  burst(x, y, k) { FX.dust(x, y, -1, 10 * k, '#ffffff'); FX.dust(x, y, 1, 10 * k, '#eaf4ff'); FX.shards(x, y - 10, 10 * k, ['#ffffff', '#d4e8ff', '#b4d4f4'], 340); },
  crash(st, why, gate) {
    const b = st.b, [x, y] = SV.at(b.z, b.a, 1); st.crashes++; b.crash = gate && gate.k === 'gap' ? 1.7 : 1.45; b.cT = b.crash; b.gate = gate || null; b.side = b.a > 0 ? 1 : -1; b.boost = b.ch = b.drift = 0; b.back = gate ? gate.z - (gate.k === 'gap' ? 52 : 46) : b.z; if (gate) st.fails[gate.z] = (st.fails[gate.z] || 0) + 1; this.lose(st, 5); this.burst(x, y, 2.2); Sfx.play('sldCrash'); fxShake(0.6); FX.word(why, W / 2, 190, '#ffffff', 34); for (const i of [0, 1]) rumble(i, 0.8, 0.8, 320);
  },
  crashed(st, dt) { const b = st.b; b.v = Math.max(0, b.v - (b.gate && b.gate.k === 'gap' ? 14 : 50) * dt); b.z += b.v * dt; if (st.yeti) this.yeti(st, dt, true); b.crash -= dt; if (b.crash <= 0) { b.crash = 0; b.z = Math.min(b.z, b.back); Object.assign(b, { v: 20, a: 0, w: 0, safe: 1.1, tilt: 0, hop: [9, 9], air: 0 }); for (const q of st.items) if (q.k === 'pad' && q.z > b.z) q.hit = 0; Sfx.play('sldLand'); FX.dust(480, 440, 1, 10, '#ffffff'); } },

  // ----- Pip's snowballs find what they are thrown at
  throwBall(st) { const b = st.b; b.cd = 0.34; b.thr = st.T; let best = null, bs = 1e9; const see = (q, z, a) => { const dz = z - b.z, d = Math.abs(sldWrap(b.a - a)) * SLD.R; if (dz < 4 || dz > 62 || d > 4.4) return; const s = dz * 0.5 + d * 9; if (s < bs) { bs = s; best = q; } }; for (const q of st.items) { if (q.z > b.z + 62) break; if (!q.hit && (q.k === 'man' || q.k === 'ice' || q.k === 'goal' || q.k === 'roll')) see(q, q.z, q.a); } if (st.yeti && st.yeti.hp > 0 && st.yeti.on) see(st.yeti, st.yeti.z, st.yeti.a); st.balls.push({ z: b.z + 1.5, a: b.a, t: 0, to: best, h: 1.6 }); Sfx.play('sldThrow'); },
  balls(st, dt) {
    const b = st.b; for (const o of st.balls) { o.t += dt; o.z += (b.v + 62) * dt; const q = o.to; if (q && (!q.hit || q === st.yeti)) { const k = clamp(dt * 9, 0, 1); o.a += sldWrap(q.a - o.a) * k; o.h += ((q.k === 'goal' ? 2.6 : q === st.yeti ? 2 : 0.9) - o.h) * k; if (o.z >= q.z) { o.dead = 1; const [x, y] = SV.at(q.z, q.a, o.h); this.burst(x, y, 0.6); Sfx.play('sldPuff'); st.bops++;
      if (q === st.yeti) this.bop(st, x, y); else { q.hit = st.T; if (q.k === 'goal') { FX.word('Bullseye!', x, y - 40, '#ffe08a', 28); this.gain(st, 6); Sfx.play('sldBig'); } else { FX.shards(x, y, 12, q.k === 'ice' ? ['#dff6ff', '#8fd8f4'] : ['#ffffff', '#ff9a3a', '#3a3f58'], 300); this.gain(st, q.k === 'roll' ? 1 : 2); if (q.k === 'ice') Sfx.play('sldIce'); } } } } if (o.t > 1.1) o.dead = 1; } st.balls = st.balls.filter(o => !o.dead);
  },
  // ----- the Yeti: rides ahead on a slab of ice and throws. Ten hits and he has had enough
  wake(st) { st.yeti = { z: st.b.z + 70, a: 0, hp: 10, t: 0, thr: 2.6, on: 0, wind: 0, hurt: 0, safe: 0 }; Sfx.play('sldRoar'); fxShake(0.5); },
  yeti(st, dt, quiet) {
    const y = st.yeti, b = st.b; y.t += dt; y.hurt = Math.max(0, y.hurt - dt); y.safe = Math.max(0, y.safe - dt); if (y.hp <= 0) { y.gone = (y.gone || 0) + dt; y.z += 46 * dt; if (y.gone > 2.6) st.yeti = null; return; } if (!y.off && b.z > SLD.parts[4].z - 150) { y.off = 1; y.on = y.wind = 0; FX.word('Hrmpf!', W / 2, 116, '#bfe9ff', 34); Sfx.play('sldRoar'); } // nobody beat him: he has had his fun and rides away
    if (y.off) { y.z += (b.v + 26) * dt; if (y.z > b.z + 120) st.yeti = null; return; } if (y.t > 1.2 && !y.on) { y.on = 1; FX.word('ROAAAR!', W / 2, 116, '#bfe9ff', 44); Sfx.play('sldRoar'); fxShake(0.4); }
    y.z += (b.v + (b.z + 17.5 + Math.sin(y.t * 0.9) * 3 - y.z) * 1.6) * dt; y.z = Math.max(y.z, b.z + 11); y.a = Math.sin(y.t * 0.8) * 0.5;
    if (!quiet && y.on) { y.thr -= dt; y.wind = clamp(1 - y.thr / 0.65, 0, 1); if (y.thr <= 0) { const near = st.items.some(q => (q.k === 'gap') && q.z > b.z - 5 && q.z < b.z + 75); y.thr = 1.5 + (y.t * 7 % 1) * 0.5; y.wind = 0; if (!near) { const q = { k: 'roll', s: y.t, z: y.z - 1.5, a: clamp(b.a * 0.7 + Math.sin(y.t * 3) * 0.2, -0.75, 0.75), hit: 0 }; const i = st.items.findIndex(p => p.z > q.z); st.items.splice(i < 0 ? st.items.length : i, 0, q); Sfx.play('sldThrow'); } } }
  },
  bop(st, x, y) { const Y = st.yeti; if (Y.hp <= 0) return; if (Y.safe > 0) { FX.word('Blocked', x, y - 40, '#b8d4f0', 18); return; } Y.hp--; Y.hurt = 0.45; Y.safe = 1.35; this.gain(st, 2); FX.word(['Bop!', 'Hey!', 'Ow!', 'Bonk!'][Y.hp & 3], x, y - 50, '#ffffff', 26); if (Y.hp <= 0) { this.gain(st, 15); Sfx.play('sldYelp'); Sfx.play('sldBig'); FX.word('YETI DOWN!', W / 2, 160, '#ffe08a', 44); Lumen.flash('#dff4ff', 0.3); fxShake(0.5); st.b.look = [1.4, 1.4]; for (let i = 0; i < 3; i++) confetti(300 + i * 180, 160); } },

  // ----- home: feet out, the sled slides sideways and stops, everybody cheers
  finish(st, dt) {
    const b = st.b; st.end += dt; b.a += (0 - b.a) * dt * 3; b.w = 0; b.tilt *= 1 - 3 * dt; b.brake = (G.players[0].input.down ? 1 : 0) + (G.players[1].input.down ? 1 : 0); const left = SLD.stop - b.z; b.v = left > 0 ? Math.max(3.5, Math.min(b.v, Math.sqrt(Math.max(0, left) * 2 * 5.2)) - b.brake * 3 * dt) : 0; if (b.v < 4 && b.brake) b.v = 0; b.z += b.v * dt; if (b.v > 6 && st.end % 0.04 < dt) { const [x, y] = SV.at(b.z, b.a, 0); FX.dust(x + (Math.random() - 0.5) * 130, y, Math.random() < 0.5 ? -1 : 1, 2, '#ffffff'); }
    if (b.v <= 0 && !st.home) { st.home = st.T; Sfx.play('sldBig'); this.burst(480, 420, 1.6); for (let i = 0; i < 5; i++) confetti(120 + i * 180, 130); } if (st.home) { b.spin = Math.min(1, (b.spin || 0) + dt * 2.6); if (st.T - st.home > 3.4 && G.mode === 'play') levelClear(); }
  },
};

/* ---------- the view: where every piece of the pipe is on the screen ---------- */
const SV = { n: 0, i0: 0, z: 0, x: [], y: [], d: [], at: null, yaw: 0, roll: 0, a: 0 };
function sldView(st) {
  const b = st.b, T = st.tr, S = SLD, first = !SV.st || SV.st !== st; SV.st = st; if (first) { SV.a = b.a; SV.roll = 0; SV.h = 0; if (G.mode !== 'preview') SV.yaw = 0; SV.back = S.back; }
  const k = first ? 1 : 1 - Math.exp(-DT * 5.5), tube = sldTube(b.z) && b.z > SLD.parts[2].z + 6; if (first) SV.tu = 0; const wr = Math.round((b.a - SV.a) / 6.283185) * 6.283185; if (wr) { SV.a += wr; SV.roll -= wr * SV.tu; } // (the way out of the tunnel counts its angle from 0 again)
  SV.tu = first ? (tube ? 1 : 0) : approach(SV.tu, tube ? 1 : 0, DT * 2.2); SV.a += (b.a - SV.a) * (first ? 1 : 1 - Math.exp(-DT * (5.5 + SV.tu * 6))); const air = b.air > 0 ? MODES.bobsled.airH(b) : 0; SV.h += (air * 0.5 - SV.h) * (first ? 1 : 1 - Math.exp(-DT * 6)); SV.back += (S.back + (b.boost > 0 ? 1.7 : 0) + (st.home ? 1.4 : 0) - SV.back) * k * 0.6;
  const flat = clamp(-SV.a * 0.42, -0.42, 0.42); SV.roll += (flat + (-SV.a - flat) * SV.tu - SV.roll) * (first ? 1 : 1 - Math.exp(-DT * (5.5 + SV.tu * 24))); const zc = b.z - SV.back, r = S.R - S.up; SV.z = zc; SV.i0 = Math.floor(zc / S.DS); SV.yaw += sldK(T, b.z) * b.v * DT * (G.mode === 'play' ? 1 : 0);
  // the middle line of the pipe, seen along the direction of the track under the sled
  const A = SV.a * (0.8 + 0.2 * SV.tu); let cx = -Math.sin(A) * r, cy = S.R - Math.cos(A) * r + SV.h, dx = 0, dy = 0; SV.cx = cx; SV.cy = cy; const u0 = zc / S.DS - SV.i0; let X = 0, Y = 0; // X, Y: the pipe's bottom, from the camera's piece on
  const look = 3; for (let i = 0; i < look; i++) { dx -= (T.k[SV.i0 + i] || 0) * S.DS * 0.5; } dy = 0; SV.x.length = SV.y.length = SV.d.length = 0;
  for (let i = 0; i <= S.N; i++) { const j = SV.i0 + i; SV.x.push(X); SV.y.push(Y); SV.d.push((i - u0) * S.DS); const kk = T.k[clamp(j, 0, T.k.length - 1)] || 0, sl = T.s[clamp(j, 0, T.s.length - 1)] || 0; dx += kk * S.DS; X += dx * S.DS; Y -= dy * S.DS; dy += (sl - (T.s[Math.max(0, SV.i0)] || 0)) * 0.12; }
   const cs = Math.cos(SV.roll), sn = Math.sin(SV.roll), shx = st.shake ? Math.sin(st.T * 70) * st.shake * 5 : 0; SV.cs = cs; SV.sn = sn; SV.sh = shx; const HX = W / 2, HY = S.hor;
  SV.pt = (X3, Y3, d) => { const q = S.D / Math.max(0.6, d), px = (X3 - SV.ox + cx) * q, py = (cy - Y3) * q; return [HX + px * cs + py * sn + shx, HY - px * sn + py * cs, q]; };
  // the bottom of the pipe f pieces ahead, on a smooth curve through the pieces
  SV.mid = f => { const i = clamp(Math.floor(f), 0, S.N - 1), u = f - i, c = A => { const p1 = A[i], p2 = A[i + 1], p0 = i ? A[i - 1] : 2 * p1 - p2, p3 = i + 2 <= S.N ? A[i + 2] : 2 * p2 - p1; return u < 0 ? p1 + (p2 - p1) * u : p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); }; return [c(SV.x), c(SV.y)]; };
  SV.at = (z, a, h = 0) => { const m = SV.mid((z - zc) / S.DS + u0), R = S.R - h; return SV.pt(m[0] + Math.sin(a) * R, m[1] + S.R - Math.cos(a) * R, z - zc); };
  SV.ox = SV.mid(u0)[0];
  // the same for something beside the track: x metres to the right of the middle, y above the bottom of the pipe
  SV.by = (z, x, y) => { const m = SV.mid((z - zc) / S.DS + u0); return SV.pt(m[0] + x, m[1] + y, z - zc); };
}


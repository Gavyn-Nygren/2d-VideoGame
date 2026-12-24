/* Pip & Bo - 34-1 Sea Serpent Chase (rebuilt Dec 2026): out of the fjord in a longship, and the thing they hook is as long as
   the fjord.
   One long voyage over real waves, fixed jobs: Pip has the sail (hold the action or down: the sail drops and the ship races
   down the back of a wave; let go and it flies off the top; jump = the whole crew hops), Bo has the bow (runs about on deck,
   jumps, holds the action to draw and lets go to shoot, a tap will do: the arrow finds what matters most; next to a crab it is a kick).

   The sea is a height line, SS.h(x), and everything stands in SS.EV by its x. Places: the Fjord, the Open Sea, the Fog, the
   Storm, (swallowed) the Belly, and by the light of the moon the way Home on the serpent's back: it had an old anchor
   stuck in its teeth.
   st.flow: 'sea' (they sail) | 'gulp' (into its mouth) | 'haul' (both pull at the anchor) | 'end'.
   The eight shields along the rail are their health; the last one gone and they are back at the last checkpoint.
   Pictures: chase-draw.js, sea-art.js (NORSE: water, ship, serpent), sea-places.js (backdrops, rocks, the belly).
   Computer partner: js/cpu/levels/world34/sea-serpent-chase.js. Sounds: ss... below. */
'use strict';

const SS = {
  SL: 1560, cols: 2400, rows: 80, HOP: 510,
  PARTS: [[0, 'gold'], [6600, 'open'], [20000, 'fog'], [32400, 'storm'], [44200, 'belly'], [55000, 'moon']],
  // how high the waves go, eased from one spot to the next; the giants on top of that: middle, half width, height
  AMP: [[0, 6], [900, 12], [2400, 46], [6200, 64], [8600, 98], [18800, 100], [20600, 62], [31800, 66], [33200, 118], [41200, 120], [43600, 60], [44300, 22], [46500, 40], [52600, 38], [53500, 8], [54600, 8], [55400, 60], [58000, 128], [66600, 128], [68200, 24], [69000, 9], [72000, 9]],
  GIANT: [[34250, 760, 170], [36650, 860, 230], [39450, 950, 300], [42700, 1350, 560]],
  DRAW: 0.28, // how long it takes until Bo's bow is drawn
  // x, what: r rock, w wreck, a arch, l low loop of the serpent, h high loop, B bite (how many hits), T tail, S spit (how many),
  // c crabs, W a wave over the deck, L a beacon to light (1: the lighthouse), G a gland, u bubbles, f a raft of fireworks,
  // o a shield in the water, y flying fish
  EV: [
    [1100, 'y', 3], [2350, 'r', 0], [3300, 'o'], [3700, 'big'], [4650, 'r', 1], [5250, 'B', 1],
    [7400, 'l'], [8100, 'S', 3], [9100, 'y', 4], [10200, 'h'], [11000, 'r', 2], [11600, 'T'], [12800, 'l'], [13400, 'W'], [14000, 'B', 1], [15500, 'h'], [16300, 'l'], [16900, 'o'], [17200, 'S', 3], [18300, 'T'], [19200, 'B', 2],
    [21000, 'L'], [21900, 'r', 1], [22500, 'c', 2], [23400, 'a'], [24100, 'L'], [24900, 'r', 0], [25600, 'r', 2], [26100, 'y', 4], [26900, 'L'], [27600, 'w'], [28100, 'B', 1], [29300, 'a'], [29900, 'L'], [30300, 'c', 3], [30900, 'r', 1], [31650, 'L', 1],
    [33100, 'W'], [33700, 'T'], [35200, 'l'], [35700, 'o'], [36000, 'S', 3], [37500, 'W'], [38200, 'h'], [38700, 'B', 2], [40500, 'T'], [41050, 'o'],
    [45500, 'G'], [46100, 'u'], [46800, 'w'], [47500, 'G'], [48100, 'c', 3], [48900, 'u'], [49500, 'G'], [50300, 'hermit'], [50900, 'w'], [51300, 'G'], [51900, 'u'], [52600, 'G'],
    [58900, 'f'], [60100, 'f'], [61300, 'f'], [62500, 'f'], [63700, 'f'], [64900, 'f'], [66100, 'f'],
  ],
  // drawn only: stacks beside the way
  DECOR: [[7050, 'stack1', 0.7], [20600, 'stack0', 0.9], [21650, 'stack1', 0.8], [22700, 'stack0', 1], [25200, 'stack1', 1.05], [26350, 'stack0', 0.85], [28500, 'stack1', 0.95], [30650, 'stack0', 1], [35000, 'stack1', 0.9], [40300, 'stack0', 0.8]],
  cps: [560, 2600, 5000, 7100, 9800, 11800, 13800, 15900, 18000, 20300, 22300, 24500, 26600, 28700, 30200, 32300, 35000, 37200, 38500, 40900, 44700, 47200, 49700, 52100, 56600, 60700, 64300, 67300],
  amp(x) { const A = this.AMP; let i = 1; while (i < A.length - 1 && x > A[i][0]) i++; const [a, p] = A[i - 1], [b, q] = A[i], u = clamp((x - a) / (b - a), 0, 1); return p + (q - p) * u * u * (3 - 2 * u); },
  phi(x) { const f = q => q / 980 * 6.2832 + 0.55 * Math.sin(q / 2900); return x < 57000 ? f(x) : f(57000) + (x - 57000) / 1500 * 6.2832; },
  h(x) { const a = this.amp(x); let y = a * 0.9 * (1 + Math.sin(this.phi(x))) + a * 0.22 * Math.sin(x / 980 * 2.7 + 1); for (const [m, w, k] of this.GIANT) { const d = (x - m) / w; if (d > -1 && d < 1) y += k * Math.cos(d * 1.5708) ** 2; } return this.SL - y; },
  part(x) { let p = 0; for (let i = 0; i < this.PARTS.length; i++) if (x >= this.PARTS[i][0]) p = i; return p; },
  W0: { r: 74, w: 104 }, H0: { r: [58, 76, 84], w: 96 },
};
const SS_SEA = { map: [...Array(50).fill('.'.repeat(SS.cols)), '.'.repeat(17) + '12' + '.'.repeat(SS.cols - 19), ...Array(SS.rows - 51).fill('.'.repeat(SS.cols))] };

defineOutfit('w34sea', {
  pip: [['cape', { col: '#2f8f7a' }], ['viking', { col: '#f0b93a', horn: '#fffaf0', trim: '#8a4a1c' }]],
  bo: [['furtrim', { col: '#f4ead2', under: '#5a7a3a', belt: '#7a4a2a' }], ['beanie', { col: '#6aa04a', band: '#f4ead2' }]],
});

Object.assign(Sfx.extra, {
  ssDive() { this.noise(0.4, { f: 1800, to: 300, vol: 0.05 }); this.tone(300, 0.24, 'sine', 0.03, 140); },
  ssFly() { this.noise(0.5, { f: 400, to: 2400, vol: 0.06 }); this.tone(220, 0.3, 'triangle', 0.03, 520); },
  ssLand(k) { this.noise(0.42, { f: 1500, to: 180, vol: 0.12 * (k || 1) }); this.tone(80, 0.2, 'sine', 0.08 * (k || 1), 44); },
  ssClean(n) { const f = 440 * Math.pow(2, Math.min(n || 0, 7) * 2 / 12); this.tone(f, 0.12, 'triangle', 0.05); this.tone(f * 1.5, 0.2, 'triangle', 0.04, null, 0.06); },
  ssHop() { this.tone(150, 0.14, 'square', 0.03, 300); for (const d of [0, 0.03, 0.05]) this.tone(190 + d * 900, 0.12, 'sawtooth', 0.014, 280 + d * 900, d); },
  ssDraw() { this.tone(110, 0.34, 'sawtooth', 0.012, 190); this.tone(700, 0.3, 'triangle', 0.008, 1100); },
  ssShot() { this.tone(520, 0.09, 'triangle', 0.07, 180); this.noise(0.18, { f: 1200, to: 4200, vol: 0.08 }); },
  ssRoar(k) { const q = k || 1; this.tone(104, 1.1, 'sawtooth', 0.07 * q, 52); this.tone(156, 0.9, 'square', 0.03 * q, 70, 0.05); this.noise(1.1, { f: 700, to: 160, vol: 0.16 * q }); },
  ssOw() { this.tone(420, 0.2, 'sawtooth', 0.05, 760); this.tone(700, 0.4, 'sawtooth', 0.045, 180, 0.18); this.noise(0.3, { f: 1200, to: 300, vol: 0.1 }, 0.1); },
  ssSnap() { this.noise(0.09, { f: 3000, to: 700, vol: 0.28 }); this.tone(160, 0.14, 'square', 0.08, 60); this.tone(900, 0.05, 'square', 0.04, 300); },
  ssCrack() { this.noise(0.2, { f: 2400, to: 300, vol: 0.22 }); for (let i = 0; i < 4; i++) this.tone(260 + i * 90, 0.05, 'square', 0.03, 130, i * 0.03); this.tone(700, 0.16, 'triangle', 0.04, 300); },
  ssPearl(n) { const f = 880 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][(n || 0) % 8] / 12); this.tone(f, 0.07, 'triangle', 0.035); this.tone(f * 2, 0.12, 'sine', 0.02, null, 0.03); },
  ssScale(n = 0) { [784, 988, 1319, 1568].forEach((f, i) => this.tone(f * 2 ** (n / 6), 0.12, 'triangle', 0.045, null, i * 0.045)); },
  ssFire() { this.noise(0.8, { f: 300, to: 1500, vol: 0.16 }); this.tone(196, 0.5, 'triangle', 0.05, 392); this.tone(294, 0.6, 'triangle', 0.04, 587, 0.06); },
  ssGulp() { this.tone(320, 0.5, 'sine', 0.12, 60); this.tone(180, 0.3, 'sine', 0.1, 420, 0.5); this.noise(0.6, { f: 500, to: 100, vol: 0.16 }); },
  ssHic(n) { const f = 200 + (n || 0) * 34; this.tone(f, 0.12, 'sine', 0.12, f * 2.4); this.noise(0.12, { f: 600, to: 1800, vol: 0.1 }); this.tone(f * 0.5, 0.3, 'sine', 0.08, f * 0.3, 0.14); },
  ssBubble() { for (let i = 0; i < 6; i++) this.tone(260 + i * 90, 0.09, 'sine', 0.04, 520 + i * 110, i * 0.05); },
  ssPull(k) { this.tone(120 + (k || 0) * 160, 0.12, 'sawtooth', 0.03, 180 + (k || 0) * 200); this.tone(900, 0.04, 'square', 0.01, 500); },
  ssSneeze() { this.tone(260, 0.6, 'sawtooth', 0.05, 620); this.noise(0.5, { f: 600, to: 2600, vol: 0.12 }); this.noise(1.1, { f: 4200, to: 200, vol: 0.3 }); this.tone(700, 0.7, 'sawtooth', 0.08, 90, 0.1); },
  ssPurr() { for (let i = 0; i < 9; i++) this.tone(82 + (i % 3) * 5, 0.09, 'triangle', 0.05, 66, i * 0.1); this.tone(330, 0.5, 'sine', 0.03, 440, 0.2); },
  ssRocket() { this.noise(0.8, { f: 900, to: 4200, vol: 0.07 }); this.tone(500, 0.8, 'sine', 0.03, 1700); },
  ssBurst(n) { this.noise(0.5, { f: 2600, to: 240, vol: 0.2 }); this.tone(90, 0.3, 'sine', 0.1, 40); for (let i = 0; i < 5; i++) this.tone(1200 + ((n || 0) * 170 + i * 260) % 1300, 0.1, 'triangle', 0.018, null, 0.12 + i * 0.05); },
  ssKick() { this.tone(300, 0.08, 'square', 0.05, 120); this.tone(900, 0.2, 'triangle', 0.03, 1500, 0.03); },
  ssPinch() { this.tone(1400, 0.05, 'square', 0.04, 900); this.tone(1200, 0.05, 'square', 0.04, 800, 0.08); },
  ssThunder() { this.noise(1.6, { f: 260, to: 60, vol: 0.28 }); this.noise(0.2, { f: 3800, to: 900, vol: 0.12 }); this.tone(48, 1.4, 'sine', 0.09, 30); },
});

MODES.serpentchase = {
  medals: { bronze: 'Bring the ship home', goals: [{ key: 'pearls', gold: 165, silver: 110, more: true, word: 'pearl' }, { key: 'glow', gold: 12, silver: 4, more: true, word: 'golden scale' }, { key: 'lost', gold: 4, silver: 15, word: 'lost shield', plural: 'shields lost' }] },
  medalValues() { const s = G.mst; return { pearls: s.got, glow: s.glow, lost: s.lostN }; },
  stats() { const s = G.mst; return [['Pearls', s.got + ' of ' + s.so.length], ['Golden scales', s.glow + ' of ' + s.glowN], ['Shields lost', s.lostN + (G.falls ? ', and ' + G.falls + ' dunkings' : '')]]; },

  setup(st) {
    NORSE.scenes(); this.h = this.h || (x => SS.h(x)); const x = SS.cps[0];
    Object.assign(st, {
      flow: 'sea', t: 0, part: -1, cp: 0, tries: 0, got: 0, glow: 0, glowN: 0, lostN: 0, told: {}, win: 0, sunk: null, veil: 0, veilCol: '#0c1c34', slowT: 0, look: '', mix: 1, was: '', combo: 0, fog: 0, boltT: 2, bolts: [], camy: SS.SL - 60, zoom: 0.84,
      b: { x, y: SS.h(x), vx: 60, vy: 0, on: true, rot: 0, air: 0, held: false, sail: 1, dip: 0, dv: 0, row: 0 },
      o: { rx: 40, y: 0, vy: 0, on: true, run: 0, draw: -1, kickT: 0, ski: 0, stun: 0, cool: 0, flyT: 0 }, sh: Array(8).fill(true), chips: [], arrows: [], globs: [], crabs: [], fish: [], fw: [], wash: null, wake: [],
      s: { mode: 'lurk', t: 0, open: 0 }, ev: SS.EV.map(([X, t, n], i) => ({ i, x: X, t, n: n || 0, done: false, up: 0, y: 0 })), so: [], trail: [], ride: 0, lift: 0, haul: null, gulp: null, out: 0, herm: null, big: null, tower: null,
    });
    for (const e of st.ev) { if (e.t === 'l') e.gl = [{ u: 0.5 }]; if (e.t === 'h') e.gl = [{ u: 0.2 }, { u: 0.5 }, { u: 0.8 }]; if (e.gl) st.glowN += e.gl.length; if (e.t === 'T') st.glowN++; }
    st.so = this.strew(); st.o.y = this.deckY(st); this.seat(st);
  },
  // the pearls hang where a ship that is sailed well flies: sail it once without anybody watching
  strew() {
    if (this._so) return this._so.map(q => ({ x: q[0], y: q[1], by: 0 })); const out = [], b = { x: 700, y: SS.h(700), vx: 420, vy: 0, on: true, air: 0 }, h = this.h; let fly = [], n = 0;
    const clear = x => !SS.EV.some(e => 'rwalh'.includes(e[1]) && Math.abs(e[0] - x) < 260) && !(x > 42000 && x < 45000) && !(x > 53000 && x < 55600) && x < 67800;
    while (b.x < 68000 && n++ < 30000) {
      if (b.x > 42300 && b.x < 44700) { b.x = 44700; b.y = h(b.x); b.vx = 480; b.vy = 0; b.on = true; fly = []; } if (b.x > 53200 && b.x < 55600) { b.x = 55600; b.y = h(b.x); b.vx = 640; b.vy = 0; b.on = true; fly = []; }
      const s = (h(b.x + 5) - h(b.x - 5)) / 10, held = b.on ? s > 0.2 : b.air > 0.5 && this.lands(b, h) > 0.14, r = NORSE.sail(b, held, h, 1 / 120, this.sailing(b.x)); if (!b.on) fly.push([b.x, b.y]);
      if (r === 'land') { if (b.flew > 0.34) { const k = Math.min(6, Math.max(3, Math.round(b.flew * 6))); for (let i = 0; i < k; i++) { const q = fly[Math.floor((i + 0.7) / (k + 0.4) * (fly.length - 1))]; if (clear(q[0])) out.push([Math.round(q[0]), Math.round(q[1] - 56)]); } } fly = []; }
    }
    // and in rows over the crests where nobody flies
    for (let x = 1500; x < 67600; x += 40) { const a = SS.h(x - 40), c = SS.h(x), d = SS.h(x + 40); if (c <= a && c < d && clear(x) && !out.some(q => Math.abs(q[0] - x) < 420)) for (const k of [-90, -30, 30, 90]) out.push([x + k, Math.round(SS.h(x + k) - 118)]); }
    this._so = out.sort((p, q) => p[0] - q[0]); return this.strew();
  },
  sailing(x) { return x > 57400 ? { base: 700, g: 560, dive: 4.2, min: 520, max: 1060 } : x > 44200 && x < 55000 ? { base: 470, g: 720, max: 760 } : { base: x < 3200 ? 380 + x * 0.04 : 510, min: 330 }; },
  // the slope of the water where a plunge from here would end
  lands(b, h) { let x = b.x, y = b.y, vy = b.vy; for (let i = 0; i < 90; i++) { vy += 2880 / 60; x += b.vx / 60; y += vy / 60; if (y >= h(x)) return (h(x + 8) - h(x - 8)) / 16; } return 0; },

  say(st, k, secs = 9e9) { if (st.told[k] > G.time) return false; st.told[k] = G.time + secs; return true; },
  at(st, lx, ly) { const b = st.b, c = Math.cos(b.rot), s = Math.sin(b.rot), Y = b.y - st.lift + b.dip; return [b.x + lx * c - ly * s, Y + lx * s + ly * c]; },
  deckY(st) { return this.at(st, st.o.rx, NORSE.deck(st.o.rx))[1]; },
  boAt(st) { const o = st.o; if (o.ski > 0) return [o.sx, o.sy - 24]; const [x] = this.at(st, o.rx, NORSE.deck(o.rx)); return [x, o.y - 22]; },

  // ---------- Pip at the sail
  sail(st, dt) {
    const b = st.b, p = G.players[0], inp = st.win || st.jam > 0 ? {} : p.input, held = !!(inp.down || inp.act), O = this.sailing(b.x), h = this.h; p.pendingAct = false; if (st.jam > 0) st.jam -= dt;
    if (held !== b.held) { b.held = held; if (held) Sfx.play('ssDive'); } b.sail += ((held ? 0.16 : 1) - b.sail) * Math.min(1, dt * 13);
    if (st.hic > 0) { st.hic -= dt; O.base += 260; } if (b.x > 68250) { O.base = Math.max(0, (69020 - b.x) * 1.1); O.min = 0; b.vx += (O.base - b.vx) * Math.min(1, dt * 2); } else if (b.x > 53000 && b.x < 53900) { O.base = Math.max(0, (53640 - b.x) * 1.4); O.min = 0; b.vx = Math.min(b.vx, O.base + 30); }
    if (p.pendingJump) { p.pendingJump = false; b.want = 0.14; } if (b.want > 0) { b.want -= dt; if ((b.on || b.air < 0.1) && !st.win && !(b.hopT > 0) && b.x < 68300) { b.vy = Math.min(b.vy, 0) - SS.HOP; b.y -= 5; b.on = false; b.air = 0.12; b.want = 0; b.hopT = 0.3; b.dv = -90; Sfx.play('ssHop'); FX.splash(b.x - 60, h(b.x - 60), 0.7, '#e8fbff'); FX.splash(b.x + 60, h(b.x + 60), 0.7, '#e8fbff'); } } if (b.hopT > 0) b.hopT -= dt;
    const r = NORSE.sail(b, held, h, dt, O);
    if (r === 'off' && b.vy < -170) { Sfx.play('ssFly'); FX.splash(b.x + 120, h(b.x + 120), 0.8, '#ffffff'); }
    if (r === 'land') {
      const k = clamp(b.imp / 620, 0.25, 1.5); b.dv = 130 * k; if (b.flew > 0.16) { Sfx.play('ssLand', Math.min(1.2, k + 0.2)); for (const d of [-110, 0, 120]) FX.splash(b.x + d, h(b.x + d), 0.5 + k * 0.7, '#eafcff'); Cam.kick(0, 6 * k); }
      if (b.clean && b.flew > 0.3) { st.combo++; Sfx.play('ssClean', st.combo); FX.ring(b.x, b.y - 10, 90, '#fff6d0', 5, 0.4); if (st.combo % 3 === 1) FX.word(['Smooth!', 'Like a bird!', 'What a ride!'][(st.combo / 3 | 0) % 3], b.x + 40, b.y - 250, '#ffe08a', 24); } else if (b.flew > 0.3 && b.imp > 760) { st.combo = 0; if (this.say(st, 'splat', 7)) FX.word('Splat!', b.x, b.y - 190, '#dff4ff', 20); }
    }
    // it leans with the water, and sits on it like on a spring
    const slope = Math.atan((h(b.x + 110) - h(b.x - 110)) / 220), a = b.on ? slope : clamp(Math.atan2(b.vy, b.vx) * 0.62, -0.5, 0.62); b.rot += (a - b.rot) * Math.min(1, dt * (b.on ? 11 : 4)); b.dv += (-b.dip * 190 - b.dv * 7) * dt; b.dip = clamp(b.dip + b.dv * dt, -16, 26); b.row = (b.row + dt * (0.55 + b.vx / 1400)) % 1;
    if (b.on && b.vx > 380 && Math.random() < dt * (b.vx / 22)) FX.splash(b.x + 140, h(b.x + 140) - 2, 0.14 + b.vx / 4000, '#f4feff');
    if (!st.wake.length || Math.abs(b.x - st.wake[st.wake.length - 1][0]) > 46) { if (b.on) st.wake.push([b.x - 120, 0]); if (st.wake.length > 26) st.wake.shift(); } for (const w of st.wake) w[1] += dt;
  },

  // ---------- Bo on deck
  deck(st, dt) {
    const o = st.o, b = st.b, p = G.players[1], off = o.stun > 0 || st.sunk || st.win; let inp = off ? {} : p.input; if (o.stun > 0) o.stun -= dt; if (o.kickT > 0) o.kickT -= dt; if (o.cool > 0) o.cool -= dt;
    if (o.ski > 0) return this.skiing(st, dt, inp);
    const v = ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * (o.draw >= 0 ? 130 : 215); o.run += (v - o.run) * Math.min(1, dt * (off ? 4 : 16)); if (v) p.face = Math.sign(v); o.rx = clamp(o.rx + o.run * dt, -104, 134); const was = o.deck === undefined ? this.deckY(st) : o.deck, dy = this.deckY(st), dv = clamp((dy - was) / dt, -1200, 1200); o.deck = dy;
    if (p.pendingJump) { p.pendingJump = false; o.want = 0.12; } if (o.want > 0) { o.want -= dt; if (o.on && !off) { o.on = false; o.vy = Math.min(dv, 0) * 0.7 - 600; o.want = 0; Sfx.play('jump', 1); } }
    if (!o.on) { o.vy += 1750 * dt; o.y += o.vy * dt; if (o.y >= dy && o.vy > dv - 40) { o.on = true; o.y = dy; for (const c of st.crabs) if (c.on && Math.abs(c.rx - o.rx) < 34) this.kick(st, c); } } else o.y = dy;
    // the bow: hold to draw, let go to shoot. With a crab at his feet the same button is a kick
    if (p.pendingAct) { p.pendingAct = false; const c = st.crabs.find(q => q.on && Math.abs(q.rx - o.rx) < 56); if (off) o.draw = -1; else if (c) { this.kick(st, c); o.draw = -1; } else if (o.cool <= 0) { o.draw = 0; Sfx.play('ssDraw'); } }
    if (o.draw >= 0) { if (off) o.draw = -1; else if (inp.act || o.draw < SS.DRAW) o.draw += dt; else { this.shoot(st); o.draw = -1; } } // (a short tap draws the bow all the way too: whoever sees "Shoot!" for the first time taps)
    o.aim = off ? null : this.aim(st);
  },
  kick(st, c) { c.on = false; c.gone = 0.01; c.vx = 260 + st.b.vx * 0.3; c.vy = -520; [c.x, c.y] = this.at(st, c.rx, NORSE.deck(c.rx) - 8); st.o.kickT = 0.24; Sfx.play('ssKick'); FX.hit(c.x, c.y, { k: 0.5, col: '#ffd0a0' }); if (st.jamBy === c) st.jamBy = null; if (this.say(st, 'crab', 6)) FX.word('Off my ship!', c.x, c.y - 60, '#ffe08a', 22); },
  // what is worth an arrow just now
  aim(st) {
    const b = st.b, s = st.s, out = [], add = (x, y, pr, ref, r = 26) => { const d = x - b.x; if (d > -760 && d < 900) out.push({ x, y, pr, ref, r, d: Math.hypot(d, y - b.y) }); };
    if (s.mode === 'bite' && s.t > 0.7 && s.t < s.T + 0.2 && !s.ow) add(s.mx, s.my, 9, { k: 'mouth' }, 40); if (s.mode === 'tail' && s.t > 0.7 && s.t < 2.7 && !s.ow) add(s.gx, s.gy, 8, { k: 'tail' }); if (s.mode === 'spit' && s.t > 0.8 && !s.ow) add(s.mx, s.my, 5, { k: 'spitter' }, 40);
    for (const g of st.globs) if (!g.hit && g.t > 0.25) add(g.x, g.y, 7, { k: 'glob', g }, 24);
    for (const e of st.ev) if (Math.abs(e.x - b.x) < 1000) { if (e.t === 'L' && !e.lit) add(e.x, this.fireY(e), 6, { k: 'beacon', e }); if (e.t === 'G' && !e.hit) add(e.x, SS.SL - 330 + 118, 6, { k: 'gland', e }); if (e.t === 'f' && !e.lit) add(e.x, this.h(e.x) - 30, 6, { k: 'raft', e }); }
    for (const [x, y, e, q] of this.scales(st)) add(x, y, x < b.x + 200 ? 5.5 : 4, { k: 'glow', e, q }); // (one that is about to be gone comes before a head that spits)
    if (!out.length) return null; const f = G.players[1].face || 1; return out.sort((p, q) => q.pr - p.pr || (p.d - (Math.sign(p.x - b.x) === f ? 140 : 0)) - (q.d - (Math.sign(q.x - b.x) === f ? 140 : 0)))[0];
  },
  // the golden scales in reach that nobody has hit yet
  scales(st) { const b = st.b, out = []; for (const e of st.ev) if (e.gl && e.up > 0.7 && !e.sink && Math.abs(e.x - b.x) < 1000) for (const q of e.gl) if (!q.hit && !q.due) { const [x, y] = this.glowAt(e, q); if (x > b.x - 470 && x < b.x + 900) out.push([x, y, e, q]); } return out; },
  glowAt(e, q) { const L = this.loopOf(e), a = Math.PI * q.u, R = L.r + 2; return [e.x - Math.cos(a) * (L.w / 2 + R * 0.4), L.y - Math.sin(a) * (L.H + R * 0.5)]; },
  loopOf(e) { const hi = e.t === 'h', H0 = hi ? 430 : 92, y = this.h(e.x) + 34 + (1 - e.up) * (H0 + 90) + (e.sink || 0) * 420; return { w: hi ? 640 : 300, H: H0, r: hi ? 54 : 40, y }; },
  fireY(e) { return (e.n ? SS.SL - 640 : this.h(e.x) - 226) + 6; },
  shoot(st) {
    const o = st.o, [x, y] = this.boAt(st), q = o.aim, f = G.players[1].face || 1; o.cool = 0.16; Sfx.play('ssShot'); const X = q ? q.x : x + f * 520, Y = q ? q.y : y - 40;
    st.arrows.push({ x0: x, y0: y, x, y, t: 0, T: clamp(Math.hypot(X - x, Y - y) / 1900, 0.12, 0.5), tx: X, ty: Y, ref: q && q.ref, fire: st.part === 2 || st.part === 5, flip: Math.sign(X - x) || 1 });
  },
  where(st, r) { const s = st.s; if (r.k === 'mouth' || r.k === 'spitter') return [s.mx, s.my]; if (r.k === 'tail') return [s.gx, s.gy]; if (r.k === 'glob') return [r.g.x, r.g.y]; if (r.k === 'beacon') return [r.e.x, this.fireY(r.e)]; if (r.k === 'gland') return [r.e.x, SS.SL - 212]; if (r.k === 'raft') return [r.e.x, this.h(r.e.x) - 30]; return this.glowAt(r.e, r.q); },
  strike(st, a) {
    const r = a.ref, s = st.s, x = a.x, y = a.y, hit = (k, col) => FX.hit(x, y, { k, col });
    // off its hard head, its tail or a blob the arrow leaps on to a golden scale, if one is in reach: a coil lies across the way while
    // the head keeps Bo busy, and only the very quick had an arrow left for it
    if (!s.ow && s.mode === { mouth: 'bite', spitter: 'spit', tail: 'tail' }[r.k] || r.k === 'glob' && !r.g.hit) { const q = this.scales(st).sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y))[0]; if (q) { q[3].due = true; st.arrows.push({ hop: 110, x0: x, y0: y, x, y, t: 0, T: clamp(Math.hypot(q[0] - x, q[1] - y) / 1500, 0.22, 0.6), tx: q[0], ty: q[1], ref: { k: 'glow', e: q[2], q: q[3] }, fire: a.fire, flip: Math.sign(q[0] - x) || 1 }); } }
    if (r.k === 'mouth' && s.mode === 'bite' && !s.ow) { hit(1, '#ffd9a0'); s.n--; if (s.n > 0) { s.flinch = 0.4; s.T += 0.7; Sfx.play('ssOw'); FX.word('Once more!', x, y - 120, '#ffe08a', 24); } else { s.ow = 0.01; Sfx.play('ssOw'); FX.word(['Right in the gob!', 'Bull’s-eye!', 'Ha! Eat that!'][st.i3 = ((st.i3 || 0) + 1) % 3], x + 60, y - 150, '#ffe08a', 28); FX.splash(x, y, 1.2, '#d8ffe8'); } }
    else if (r.k === 'spitter' && s.mode === 'spit' && !s.ow) { hit(0.9, '#ffd9a0'); s.ow = 0.01; Sfx.play('ssOw'); FX.word('Shut it!', x, y - 120, '#ffe08a', 26); }
    else if (r.k === 'tail' && s.mode === 'tail' && !s.ow) { hit(1, '#ffe27a'); s.ow = 0.01; st.glow++; Sfx.play('ssScale'); Sfx.play('ssOw'); FX.shards(x, y, 12, ['#ffd447', '#fff6c8']); }
    else if (r.k === 'glob' && !r.g.hit) { r.g.hit = true; FX.splash(x, y, 1.4, '#a8f0b0'); FX.ring(x, y, 40, '#c8ffc8', 5); Sfx.play('ssKick'); st.globs = st.globs.filter(q => q !== r.g); }
    else if (r.k === 'beacon' && !r.e.lit) this.light(st, r.e);
    else if (r.k === 'gland' && !r.e.hit) { r.e.hit = 0.01; st.hic = 1.2; st.hicN = (st.hicN || 0) + 1; hit(0.9, '#e8ff9a'); Sfx.play('ssHic', st.hicN); FX.splash(x, y, 2, '#e8ff8a'); FX.word('Hic!', x, y - 60, '#f4ffb0', 34); fxShake(0.3); for (let i = 0; i < 4; i++) st.fish.push({ x: x + 40 + i * 50, y: SS.SL - 60, vx: st.b.vx * 0.9 + i * 24, vy: -640 - i * 30, t: 0, k: 'pearl' }); }
    else if (r.k === 'raft' && !r.e.lit) { r.e.lit = 0.01; Sfx.play('ssFire'); hit(0.6, '#ffb84a'); }
    else if (r.k === 'glow' && !r.q.hit) { // off a golden scale the arrow leaps on to the next one of the same coil: one good shot rings the whole arch
      r.q.hit = true; st.glow++; hit(0.7, '#ffe27a'); const left = r.e.gl.filter(q => !q.hit && !q.due), n = left.sort((p, q) => Math.abs(p.u - r.q.u) - Math.abs(q.u - r.q.u))[0]; Sfx.play('ssScale', r.e.gl.length - 1 - left.length);
      if (n) { n.due = true; st.arrows.push({ hop: 70, x0: x, y0: y, x, y, t: 0, T: 0.22, tx: x, ty: y, ref: { k: 'glow', e: r.e, q: n }, fire: a.fire, flip: 1 }); } else if (r.e.gl.length > 1) FX.word('Ting, ting, ting!', x, y - 60, '#ffe27a', 24);
      FX.shards(x, y, 10, ['#ffd447', '#fff6c8', '#f0902a']); if (st.glow < 4) FX.word('A golden scale!', x, y - 50, '#ffe27a', 20); }
  },
  light(st, e, self) { e.lit = 0.01; Sfx.play('ssFire'); FX.sparks(e.x, this.fireY(e) - 10, 16, '#ffc46a'); Lumen.flash('#ffb84a', 0.3); if (!self) { FX.word(e.n ? 'Light!' : 'Lit!', e.x, this.fireY(e) - 80, '#ffd890', 28); st.lit = (st.lit || 0) + 1; } if (e.n) { st.tower = { t: 0, x: e.x }; } },

  // he was washed off: skiing behind the ship on a shield until he hauls himself in
  overboard(st) { const o = st.o; if (o.ski > 0) return; [o.sx] = this.boAt(st); o.sy = o.y; o.ski = 2.1; o.draw = -1; o.sv = -260; o.skiV = 0; Sfx.play('vikingSplash'); FX.word('Whoa!', o.sx, o.y - 70, '#dff4ff', 24); },
  skiing(st, dt, inp) {
    const o = st.o, b = st.b, p = G.players[1]; o.ski -= dt * (inp.right || inp.act ? 1.6 : 1); if (p.pendingAct || p.pendingJump) { if (p.pendingJump && o.sy > this.h(o.sx) - 8) o.sv = -380; p.pendingAct = p.pendingJump = false; o.ski -= 0.18; }
    const want = b.x - 330 + clamp((2.1 - o.ski) / 2.1, 0, 1) * 130; o.sx += (want - o.sx) * Math.min(1, dt * 5); o.sv += 1500 * dt; o.sy += o.sv * dt; const y = this.h(o.sx); if (o.sy > y) { o.sy = y; o.sv = Math.min(o.sv, (this.h(o.sx + 4) - this.h(o.sx - 4)) / 8 * b.vx); if (Math.random() < dt * 40) FX.splash(o.sx - 14, y, 0.3, '#ffffff'); }
    if (o.ski <= 0) { o.ski = 0; o.rx = -90; o.y = o.sy; o.on = false; o.vy = -420; o.deck = undefined; o.y = Math.min(o.sy, this.deckY(st) - 60); Sfx.play('jump', 1); FX.word('Back aboard!', this.boAt(st)[0], o.y - 40, '#ffe08a', 20); }
  },

  // ---------- being hit
  harm(st, n, x, y, word) {
    if (st.sunk || st.safe > 0) return; st.safe = 0.7; const have = st.sh.map((v, i) => (v ? i : -1)).filter(i => i >= 0); for (let k = 0; k < n && have.length; k++) { const i = have.splice(Math.floor(Math.random() * have.length), 1)[0], [X, Y] = this.at(st, -126 + i * 36, -34); st.sh[i] = false; st.lostN++; st.chips.push({ i, x: X, y: Y, vx: st.b.vx * 0.6 - 120 + k * 90, vy: -420 - k * 60, r: 0, vr: 9 - k * 14, t: 0 }); }
    st.combo = 0; Sfx.play('ssCrack'); FX.hit(x, y, { k: 1, col: '#ffe2b0' }); FX.shards(x, y, 9, ['#a9683a', '#74401f', '#d99a58']); if (word) FX.word(word, x, y - 60, '#ffffff', 24); if (!st.sh.some(Boolean)) this.sink(st);
  },
  sink(st) { st.sunk = { t: 0 }; G.falls++; st.tries++; Sfx.play('ssGulp'); G.players.forEach(p => { p.pendingJump = p.pendingAct = false; }); },
  sinking(st, dt) {
    const S = st.sunk, b = st.b; S.t += dt; b.vx *= Math.exp(-dt * 2.4); b.x += b.vx * dt; b.y += 150 * dt; b.rot += (-0.8 - b.rot) * dt * 2.4; st.o.on = true; st.o.deck = undefined; st.o.y = this.deckY(st); if (Math.random() < dt * 30) FX.bubbles(b.x + (Math.random() - 0.5) * 240, this.h(b.x) + 10, 2); st.veil = clamp((S.t - 0.6) / 0.4, 0, 1); st.veilCol = '#0c2438';
    if (S.t > 1.15) this.restart(st, st.cp);
  },
  restart(st, i) {
    const b = st.b, x = SS.cps[i]; Object.assign(b, { x, y: SS.h(x) - 260, vx: 520, vy: 100, on: false, rot: 0, air: 0.1, dip: 0, dv: 0, want: 0, sail: 1 }); Object.assign(st.o, { stun: 0, ski: 0, draw: -1, on: true, vy: 0, run: 0, rx: 40, deck: undefined }); st.o.y = this.deckY(st); st.sh = Array(8).fill(true); st.sunk = null; st.veil = 1; st.s = { mode: 'lurk', t: 0, open: 0 }; st.globs = []; st.crabs = []; st.fish = []; st.wash = null; st.jam = 0; st.jamBy = null; st.arrows = []; st.safe = 1.5; st.trail = []; st.wake = [];
    for (const e of st.ev) if (e.x > x - 40) { e.done = false; e.up = 0; e.sink = 0; }
    Cam.cx = x + 140; st.camy = b.y + 200; Cam.cy = st.camy - 80; Cam.lx = 160; this.seat(st); Cam.place();
  },
};

/* ---------- what happens on the way ---------- */
Object.assign(MODES.serpentchase, {
  road(st, dt) {
    const b = st.b, h = this.h, s = st.s;
    for (const e of st.ev) {
      const d = e.x - b.x; if (e.lit) e.lit += dt; if (e.hit) e.hit += dt; if (d > 1500 || d < -1500) continue;
      // loops of the serpent: up when they come near, away when they are past
      if (e.gl) { if (d < 1150 && !e.sink) e.up = Math.min(1, e.up + dt * 1.7); if (d < -680) e.sink = Math.min(1, (e.sink || 0) + dt * 1.2); if (e.up > 0 && e.up < 1 && Math.random() < dt * 26) FX.splash(e.x + (Math.random() < 0.5 ? -1 : 1) * this.loopOf(e).w / 2, h(e.x), 1, '#eafcff'); }
      if (!e.done) {
        if ((e.t === 'r' || e.t === 'w') && Math.abs(d) < SS.W0[e.t] + 50) { const top = h(e.x) - (e.t === 'r' ? SS.H0.r[e.n] : SS.H0.w), k = Math.abs(d) < SS.W0[e.t] * 0.6 + 40; if (k && b.y > top + 16) { e.done = true; b.vy = -430; b.on = false; b.air = 0.15; b.vx *= 0.62; this.harm(st, 1, e.x - 30, top, 'Crunch!'); } }
        if (e.t === 'l' && e.up > 0.6 && Math.abs(d) < 150) { const L = this.loopOf(e), top = L.y - L.H * Math.sqrt(Math.max(0, 1 - (d / (L.w / 2)) ** 2)) - L.r; if (b.y > top + 30 && Math.abs(d) < 120) { e.done = true; b.vy = -460; b.on = false; b.air = 0.15; b.vx *= 0.7; this.harm(st, 1, b.x + 60, top, 'Bump!'); } }
        if (e.t === 'h' && e.up > 0.8 && Math.abs(d) < 250) { const L = this.loopOf(e), roof = L.y - L.H * Math.sqrt(Math.max(0, 1 - (d / (L.w / 2)) ** 2)) + L.r; if (b.y - 90 < roof && Math.abs(d) < 200) { e.done = true; b.vy = Math.max(b.vy, 260); this.harm(st, 1, b.x, roof, 'Mind your heads!'); } }
        if (e.t === 'a' && Math.abs(d) < 190 && b.y < h(e.x) - 200) { e.done = true; b.vy = Math.max(b.vy, 240); this.harm(st, 1, b.x, b.y - 200, 'Bonk!'); }
        if (e.t === 'o' && Math.abs(d) < 130) { e.done = true; let n = 2; st.sh = st.sh.map(v => v || (n-- > 0)); Sfx.play('ssScale'); FX.ring(e.x, h(e.x) - 20, 70, '#fff2b0', 5); FX.word('New shields!', e.x, h(e.x) - 90, '#ffe08a', 22); }
        if (e.t === 'u' && Math.abs(d) < 70 && b.y > h(b.x) - 90) { e.done = true; b.vy = -760; b.on = false; b.air = 0.2; Sfx.play('ssBubble'); FX.splash(e.x, h(e.x), 2.6, '#e8ff9a'); FX.word('Blub!', e.x + 40, h(e.x) - 120, '#f4ffb0', 28); }
        if (d < 0) {
          if ('BTS'.includes(e.t)) { if (s.mode === 'lurk') { e.done = true; this.attack(st, e); } } else if (e.t === 'c') { e.done = true; for (let i = 0; i < e.n; i++) st.crabs.push({ to: 60 + i * 34, rx: 236, h: -60, on: false, t: -i * 0.3 }); if (this.say(st, 'crabs')) FX.word('Crabs!', b.x + 60, b.y - 260, '#ff9a6a', 30); Sfx.play('ssPinch'); }
          else if (e.t === 'W') { e.done = true; st.wash = { t: -0.75, hit: false }; } else if (e.t === 'y') { e.done = true; for (let i = 0; i < e.n; i++) st.fish.push({ x: b.x + 420 + i * 120, y: h(b.x + 420 + i * 120), vx: b.vx * 0.3 - 60, vy: -690 - (i % 2) * 60, t: -i * 0.24, k: 'fish' }); }
          else if (e.t === 'big') { e.done = true; st.big = { t: 0 }; Sfx.play('ssRoar', 0.5); } else if (e.t === 'hermit') { e.done = true; st.herm = { x: e.x + 700, y: h(e.x + 700), t: 0, rot: 0 }; }
        }
        if (e.t === 'L' && !e.lit && e.n && d < 120) this.light(st, e, true);
      }
      if (e.t === 'f' && e.lit > 0.5 && !e.shot) { e.shot = true; for (let i = 0; i < 5; i++) st.fw.push({ x: e.x + (i - 2) * 26, y: h(e.x) - 40, vx: (i - 2) * 46 + b.vx * 0.55, t: -i * 0.22, T: 0.95 + (i * 7 % 5) * 0.08, c: (e.i + i) % 5 }); Sfx.play('ssRocket'); if (this.say(st, 'fw', 5)) FX.word('Ooooh!', e.x, h(e.x) - 150, '#fff2b0', 28); }
    }
    // the pearls
    for (const q of st.so) if (!q.by) { if (q.x < b.x - 400) continue; if (q.x > b.x + 400) break; const [X, Y] = [q.x - b.x, q.y - (b.y - st.lift)]; let who = 0; if (Math.abs(X) < 178 && Y > -120 && Y < 20 || Math.abs(X) < 100 && Y > -290 && Y < 0) who = 1; const [bx, by] = this.boAt(st); if (Math.hypot(q.x - bx, q.y - by) < 56) who = 2; if (who) { q.by = who; st.got++; st.run = G.time < (st.runT || 0) ? (st.run || 0) + 1 : 0; st.runT = G.time + 0.8; Sfx.play('ssPearl', st.run); FX.glint(q.x, q.y, '#fffbe8', 15); FX.sparks(q.x, q.y, 5, '#fff2d0'); } }
    if (st.big) { st.big.t += dt; if (st.big.t > 4) st.big = null; } if (st.wash) this.washes(st, dt); if (st.herm) this.hermit(st, dt); if (st.tower) st.tower.t += dt;
    for (const f of st.fw) f.t += dt; for (const f of st.fw) { if (f.t > 0 && f.t < f.T) { f.x += f.vx * dt; f.y -= (900 - f.t * 520) * dt; } else if (f.t >= f.T && !f.pop) { f.pop = true; Sfx.play('ssBurst', f.c); Lumen.flash(['#ff8a6a', '#ffe27a', '#8affc8', '#8ad0ff', '#ffa0e0'][f.c], 0.12); } } st.fw = st.fw.filter(f => f.t < f.T + 1.7);
  },
  washes(st, dt) {
    const w = st.wash, o = st.o, b = st.b, was = w.t; w.t += dt; if (was < 0 && w.t >= 0) { Sfx.play('ssLand', 1.2); for (let i = 0; i < 4; i++) FX.splash(b.x + 130 + i * 14, b.y - 40, 1.6, '#ffffff'); b.dv = 120; } if (w.t < 0) return; const x = 176 - w.t * 330; w.x = x;
    if (!w.hit && o.ski <= 0 && Math.abs(x - o.rx) < 26 && o.y > this.deckY(st) - 32) { w.hit = true; this.overboard(st); } for (const c of st.crabs) if (c.on && Math.abs(c.rx - x) < 20) this.kick(st, c); if (w.t > 1.05) { if (!w.hit && this.say(st, 'dry', 20)) FX.word('Still dry!', this.boAt(st)[0], o.y - 50, '#dff4ff', 20); st.wash = null; }
  },
  hermit(st, dt) {
    const q = st.herm, b = st.b, h = this.h; q.t += dt; if (q.fly) { q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += dt * 3.4; if (q.y > h(q.x) && q.vy > 0) { q.fly = false; q.rot = 0; FX.splash(q.x, h(q.x), 3, '#ffffff'); Sfx.play('ssLand', 1); } return; }
    const want = q.join ? b.x - 420 : q.x; if (!q.join && b.x > q.x - 60) { q.join = true; FX.word('Visitors!', q.x, q.y - 150, '#f4ffb0', 30); Sfx.play('vikingCheer'); } if (q.join) q.x += (Math.max(0, b.vx * 0.98) + (want - q.x) * 1.6) * dt; q.y = h(q.x); q.rot = Math.atan((h(q.x + 40) - h(q.x - 40)) / 80);
  },

  // ---------- the serpent comes up: B bites from behind, T brings its tail down on the ship, S spits from in front
  attack(st, e) {
    const s = st.s = { mode: { B: 'bite', T: 'tail', S: 'spit' }[e.t], t: 0, n: e.n || 1, m: e.n, T: 2.35, open: 0, ow: 0, x: -520, y: 0, shots: 0, slow: st.tries > 1 ? 0.75 : 1 }; if (s.mode === 'bite') { Sfx.play('ssRoar', 1); fxShake(0.25); if (this.say(st, 'b1')) { FX.word('It’s ENORMOUS!', st.b.x + 60, st.b.y - 290, '#ffffff', 32); st.slowT = 0.8; } } else if (s.mode === 'tail') Sfx.play('ssRoar', 0.6);
  },
  serpent(st, dt) {
    const s = st.s, b = st.b, h = this.h, sh = b.y - st.lift; s.t += dt * (s.slow || 1); if (s.flinch > 0) s.flinch -= dt; if (s.ow) s.ow += dt; const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
    if (s.mode === 'bite') {
      const up = ease(s.t / 0.8), near = clamp((s.t - 0.8) / (s.T - 0.8), 0, 1), lunge = ease((s.t - s.T) / 0.16), back = s.ow ? ease(s.ow / 0.9) : ease((s.t - s.T - 0.5) / 0.8);
      s.x = -505 + near * 70 + lunge * 225 - (s.flinch > 0 ? 60 : 0) - back * 200; s.y = 250 - up * 430 + Math.sin(s.t * 3) * 10 + lunge * 80 + back * 460; s.open = s.ow ? 0.5 * (1 - back) : s.t < s.T ? ease((s.t - 0.55) / 0.5) * (0.85 + 0.15 * Math.sin(s.t * 14)) : 1 - lunge; s.rot = -0.1 + Math.sin(s.t * 2.4) * 0.06 + (s.ow ? -0.7 * (1 - back) : 0) + lunge * 0.12; s.mood = s.ow || s.flinch > 0 ? 'ow' : 'mean'; s.sy = s.sy === undefined ? sh : s.sy + (sh - s.sy) * Math.min(1, dt * 6);
      s.hx = b.x + s.x; s.hy = s.sy + s.y; s.mx = s.hx + 74; s.my = s.hy + 4; if (s.t < 0.5 && Math.random() < dt * 50) FX.splash(s.hx, h(s.hx), 1.6, '#eafcff');
      if (!s.ow && !s.bit && s.t > s.T + 0.1) { s.bit = true; Sfx.play('ssSnap'); fxShake(0.4); b.vx = Math.max(b.vx, 720); const [x, y] = this.at(st, -170, -50); this.harm(st, 2, x, y, 'Chomp!'); if (st.o.rx < -60) this.overboard(st); } if ((s.ow ? s.ow : s.t - s.T - 0.5) > 1) this.lurk(st);
    } else if (s.mode === 'tail') {
      const up = ease(s.t / 0.8), slam = ease((s.t - 2.5) / 0.22), back = s.ow ? ease(s.ow / 0.8) : ease((s.t - 3.1) / 0.8); s.x = 330 + Math.sin(s.t * 2) * 16 - slam * 180; s.y = 160 - up * 480 + slam * 330 + back * 420; s.rot = -1.75 - Math.sin(s.t * 5) * 0.12 - slam * 1.5 + (s.ow ? Math.sin(s.t * 40) * 0.2 : 0); s.sy = s.sy === undefined ? sh : s.sy + (sh - s.sy) * Math.min(1, dt * 6); s.hx = b.x + s.x; s.hy = s.sy + s.y; s.gx = s.hx + Math.cos(s.rot) * 42; s.gy = s.hy + Math.sin(s.rot) * 42;
      if (!s.ow && !s.bit && s.t > 2.68) { s.bit = true; Sfx.play('ssLand', 1.4); fxShake(0.4); const [x, y] = this.at(st, 90, -40); FX.splash(x, y + 30, 3, '#ffffff'); if (b.on || h(b.x) - b.y < 70) { this.harm(st, 2, x, y, 'Slap!'); if (st.o.on && Math.abs(st.o.rx - 80) < 60) this.overboard(st); } else FX.word('Missed!', x, y - 80, '#dff4ff', 24); } if ((s.ow ? s.ow : s.t - 3.1) > 0.9) this.lurk(st);
    } else if (s.mode === 'spit') {
      const last = 1.1 + s.m * 0.75, up = ease(s.t / 0.7), back = s.ow ? ease(s.ow / 0.8) : ease((s.t - last - 0.3) / 0.8); s.x = 640; s.y = 220 - up * 400 + Math.sin(s.t * 2.6) * 14 + back * 460; const u = (s.t - 1.1) / 0.75, k = u - Math.floor(u); s.open = s.t > 0.8 && s.t < last ? (k > 0.7 || k < 0.2 ? 0.8 : 0.15) : 0.05; s.rot = s.ow ? 0.6 * (1 - back) : 0; s.mood = s.ow ? 'ow' : 'mean'; s.sy = s.sy === undefined ? sh : s.sy + (sh - s.sy) * Math.min(1, dt * 6); s.hx = b.x + s.x; s.hy = s.sy + s.y; s.mx = s.hx - 80; s.my = s.hy;
      if (!s.ow && s.shots < s.m && s.t > 1.1 + s.shots * 0.75) { st.globs.push({ x0: 560, y0: s.my - sh, tx: [40, -60, 100, 0][s.shots % 4], t: 0, T: 1.25, x: s.mx, y: s.my }); s.shots++; Sfx.play('ssHic', -2); } if ((s.ow ? s.ow : s.t - last - 0.3) > 0.9) this.lurk(st);
    } else { s.open = 0; }
    // blobs of something green on their way to the deck
    for (const g of st.globs) { g.t += dt * (st.tries > 1 ? 0.8 : 1); const u = clamp(g.t / g.T, 0, 1), [X, Y] = this.at(st, g.tx, NORSE.deck(g.tx)); g.x = b.x + g.x0 + (X - b.x - g.x0) * u; g.y = sh + g.y0 + (Y - sh - g.y0) * u - Math.sin(u * 3.1416) * 170; if (u >= 1 && !g.hit) { g.hit = g.land = true; FX.splash(X, Y, 1.8, '#a8f0b0'); this.harm(st, 1, X, Y, 'Splotch!'); if (Math.abs(st.o.rx - g.tx) < 50 && st.o.ski <= 0) { st.o.stun = 0.8; st.o.slime = 2.2; } } } st.globs = st.globs.filter(g => !g.hit); if (st.o.slime > 0) st.o.slime -= dt;
  },
  lurk(st) { st.s = { mode: 'lurk', t: 0, open: 0 }; },

  things(st, dt) {
    const b = st.b, o = st.o, h = this.h; if (st.safe > 0) st.safe -= dt;
    for (const a of st.arrows) { a.t += dt; const u = Math.min(1, a.t / a.T); if (a.ref) [a.tx, a.ty] = this.where(st, a.ref); if (!a.hop) a.x0 += b.vx * dt * (1 - u); const px = a.x, py = a.y; a.x = a.x0 + (a.tx - a.x0) * u; a.y = a.y0 + (a.ty - a.y0) * u - Math.sin(u * 3.1416) * (a.hop || 26); a.rot = Math.atan2(a.y - py, a.x - px); if (a.fire && Math.random() < dt * 60) FX.sparks(a.x, a.y, 1, '#ffb84a', null, 0, 60); if (u >= 1) { a.end = true; if (a.ref) this.strike(st, a); else if (a.y > h(a.x) - 30) FX.splash(a.x, h(a.x), 0.5, '#ffffff'); } } st.arrows = st.arrows.filter(a => !a.end);
    for (const c of st.chips) { c.t += dt; c.vy += 1200 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt; if (c.y > h(c.x) && !c.wet) { c.wet = true; FX.splash(c.x, h(c.x), 0.6, '#ffffff'); } } st.chips = st.chips.filter(c => c.y < h(c.x) + 120);
    // crabs leap out of the sea and over the bow, get up, and go for Pip's toes
    st.jamBy = null; for (const c of st.crabs) { c.t += dt; if (c.gone) { c.gone += dt; c.vy += 1500 * dt; c.x += c.vx * dt; c.y += c.vy * dt; continue; } if (!c.on) { if (c.t < 0) continue; if (!c.out) { c.out = true; const x = b.x + 236; FX.splash(x, h(x), 0.9, '#ffffff'); } const u = Math.min(1, c.t / 0.95); c.rx = 236 + (c.to - 236) * u; c.h = -60 * (1 - u) + Math.sin(u * 3.1416) * 170; if (u >= 1) { c.h = 0; c.on = true; c.lazy = 0.5; Sfx.play('ssPinch'); } continue; } if (c.lazy > 0) { c.lazy -= dt; continue; } if (c.rx > -118) c.rx -= dt * 62; else { st.jamBy = c; c.nip = (c.nip || 0) - dt; if (c.nip <= 0) { c.nip = 1.5; st.jam = 0.6; Sfx.play('ssPinch'); const [x, y] = this.at(st, -132, -84); FX.word('Ouch!', x, y - 40, '#ff9a7a', 22); } } } st.crabs = st.crabs.filter(c => !(c.gone > 1.4)); if (st.sunk) st.crabs = [];
    const [bx, by] = this.boAt(st); for (const f of st.fish) { f.t += dt; if (f.t < 0) { f.x += b.vx * dt; f.y = h(f.x); continue; } if (!f.up) { f.up = true; FX.splash(f.x, h(f.x), 0.7, '#ffffff'); } f.vy += 900 * dt; f.x += (f.vx + (f.k === 'fish' ? b.vx * 0.42 : 0)) * dt; f.y += f.vy * dt; if (Math.hypot(f.x - bx, f.y - by) < 50 || f.k === 'pearl' && Math.abs(f.x - b.x) < 150 && f.y > b.y - 160 && f.vy > 0) { f.end = true; st.extra = (st.extra || 0) + 1; st.got = Math.min(st.so.length, st.got + 1); Sfx.play('ssPearl', st.extra); FX.glint(f.x, f.y, '#fffbe8', 15); if (f.k === 'fish') FX.word('Supper!', f.x, f.y - 30, '#ffe08a', 18); } else if (f.vy > 0 && f.y > h(f.x) + 8) { f.end = true; FX.splash(f.x, h(f.x), 0.6, '#ffffff'); } } st.fish = st.fish.filter(f => !f.end);
  },

  // ---------- swallowed: the ship flies off the greatest wave of all, straight into its mouth
  gulping(st, dt) {
    const g = st.gulp, b = st.b, was = g.t; g.t += dt; const u = clamp(g.t / 1.7, 0, 1), e = u * u * (3 - 2 * u); b.x = g.x0 + (g.mx - g.x0) * u; b.y = g.y0 + (g.my - g.y0) * u - Math.sin(u * 3.1416) * 110; b.rot = -0.3 + u * 0.7; b.on = false; b.sail = 1; g.s = 1 - e * 0.5; st.o.on = true; st.o.deck = undefined; st.o.ski = 0; st.o.y = this.deckY(st);
    if (was < 1.7 && g.t >= 1.7) { Sfx.play('ssSnap'); fxShake(0.5); } if (was < 2.05 && g.t >= 2.05) Sfx.play('ssGulp'); st.veil = clamp((g.t - 1.9) / 0.35, 0, 1); st.veilCol = '#1c0820';
    if (g.t > 2.9) { st.flow = 'sea'; st.gulp = null; st.cp = SS.cps.indexOf(44700); st.tries = 0; const b2 = st.b; Object.assign(b2, { x: 44500, y: SS.SL - 330, vx: 460, vy: 60, on: false, rot: 0.3, air: 0.1 }); st.veil = 1; st.camy = SS.SL - 60; Cam.cx = b2.x + 120; Cam.cy = SS.SL - 160; Cam.lx = 120; st.trail = []; st.wake = []; }
  },
  // both of them pull at the anchor in its tooth: every press counts, more when they take turns
  hauling(st, dt) {
    const q = st.haul, b = st.b; q.t += dt; b.vx = 0; b.on = true; b.y = this.h(b.x); b.sail = 1; st.o.on = true; st.o.deck = undefined; st.o.rx += (70 - st.o.rx) * Math.min(1, dt * 4); st.o.y = this.deckY(st); G.players[1].face = 1; b.row = (b.row + dt * (0.6 + q.tug)) % 1; q.tug = Math.max(0, q.tug - dt * 2.6); b.rot += (-0.05 - q.tug * 0.1 - b.rot) * Math.min(1, dt * 9);
    G.players.forEach((p, i) => { if ((p.pendingAct || p.pendingJump) && q.t > 0.5 && !q.out) { p.pendingAct = p.pendingJump = false; q.by[i] = Math.min(1, q.by[i] + (st.tries > 1 ? 0.09 : 0.066)); q.tug = Math.min(1.3, q.tug + 0.5); Sfx.play('ssPull', q.k); FX.sparks(q.ax, q.ay, 3, '#ffe08a'); } }); q.k = (q.by[0] + q.by[1]) / 2; for (const i of [0, 1]) if (!q.out) q.by[i] = Math.max(0, q.by[i] - dt * 0.03);
    if (q.k > 0.985 && !q.out) { q.out = 0.01; Sfx.play('ssClean', 7); Sfx.play('ssCrack'); FX.hit(q.ax, q.ay - 60, { k: 1, col: '#ffe2b0' }); FX.shards(q.ax, q.ay - 60, 12, ['#dfd2ae', '#8a4f36', '#b56a64']); FX.word('It’s out!', q.ax - 60, q.ay - 120, '#ffe08a', 38); Cam.punch(0.08); }
    if (q.out) { const was = q.out; q.out += dt; if (was < 0.9 && q.out >= 0.9) { FX.word('Aaah... aaaah...', b.x + 90, b.y - 300, '#f4ffb0', 36); Sfx.play('ssPurr'); } if (q.out > 0.9) fxShake((q.out - 0.9) * 0.2); if (was < 2.1 && q.out >= 2.1) { Sfx.play('ssSneeze'); st.veilCol = '#fff6dc'; } if (q.out > 2.1) { st.veil = clamp((q.out - 2.1) / 0.18, 0, 1); b.x += dt * 1600; }
      if (q.out > 2.5) { st.flow = 'sea'; st.haul = null; st.out = 0.01; st.cp = SS.cps.indexOf(56600); st.tries = 0; Object.assign(b, { x: 55250, y: SS.SL - 520, vx: 760, vy: -640, on: false, rot: -0.4, air: 0.1, dip: 0 }); st.camy = b.y + 40; Cam.cx = b.x + 60; Cam.cy = b.y; Cam.lx = 60; st.trail = []; st.wake = []; st.sh = Array(8).fill(true); if (st.herm) Object.assign(st.herm, { x: b.x - 230, y: b.y + 70, vx: 660, vy: -520, fly: true, join: true }); FX.word('CHOO!', b.x + 60, b.y - 150, '#ffffff', 60); } }
  },

  // ---------- the tick
  step(dt) {
    const st = G.mst, b = st.b; st.t += dt; if (st.veil > 0 && st.flow === 'sea' && !st.sunk) st.veil = Math.max(0, st.veil - dt * 2.2);
    if (st.flow === 'gulp') this.gulping(st, dt); else if (st.flow === 'haul') { this.hauling(st, dt); if (st.herm) this.hermit(st, dt); this.things(st, dt); }
    else if (st.sunk) { this.sinking(st, dt); this.things(st, dt); }
    else {
      this.sail(st, dt); this.deck(st, dt); this.road(st, dt); this.serpent(st, dt); this.things(st, dt); const n = SS.cps[st.cp + 1]; if (n && b.x > n && !st.sunk) { st.cp++; st.tries = 0; }
      if (b.x > 42760 && b.x < 44200) { st.flow = 'gulp'; st.gulp = { t: 0, x0: b.x, y0: b.y, mx: 43560, my: SS.SL - 640, s: 1 }; st.lurkN = 0; this.lurk(st); st.globs = []; st.crabs = []; st.wash = null; st.safe = 0; Sfx.play('ssRoar', 1.2); FX.word('Oh no oh no oh no', b.x + 40, b.y - 300, '#ffffff', 34); }
      if (b.x > 53560 && b.x < 54400) { st.flow = 'haul'; st.haul = { t: 0, by: [0, 0], k: 0, tug: 0, out: 0, ax: 54130, ay: SS.SL - 300 }; st.crabs = []; }
      if (st.out) { st.out += dt; if (b.on) st.out = 0; } if (b.x > 57300 && !st.ride) { st.ride = 0.01; Sfx.play('ssPurr'); FX.word('Friends?', b.x + 200, b.y - 260, '#ffe08a', 30); } if (st.ride) { st.ride += dt; st.lift += ((b.x > 68300 ? 0 : 58) - st.lift) * Math.min(1, dt * 1.8); const T0 = st.trail[st.trail.length - 1]; if (!T0 || Math.hypot(b.x - T0[0], b.y - T0[1]) > 22) { st.trail.push([b.x, b.y]); if (st.trail.length > 64) st.trail.shift(); } }
      if (b.x > 68960 || (b.x > 68800 && b.vx < 60)) { if (!st.win) { st.win = 0.01; Sfx.play('vikingCheer'); Sfx.play('ssPurr'); confetti(b.x + 60, b.y - 200, 70); } } if (st.win && (st.win += dt) > 2.4) { G.players.forEach(p => { p.pendingAct = p.pendingJump = false; }); levelClear(); return; }
    }
    this.events(st, dt); this.seat(st, dt); if (!G.manual) G.slow = st.slowT > 0 ? 0.5 : st.flow === 'gulp' && st.gulp.t < 1.7 ? 0.62 : st.out > 0.1 && st.out < 1 ? 0.6 : 1; if (st.slowT > 0) st.slowT -= dt * 1.4;
  },
  idle(dt) { const st = G.mst; if (st.b) this.seat(st, dt); },
  events(st, dt) {
    const b = st.b, x = b.x, k = st.flow === 'gulp' ? 3 : SS.part(x), f = Cam.cfg; if (k !== st.part) { st.was = st.part >= 0 ? SS.PARTS[st.part][1] : ''; st.mix = st.was && k < 4 ? 0 : 1; st.part = k; const N = [['The big fish', 'Pip has the sail, Bo has the bow'], ['Out at sea', 'It is still behind us'], ['The fog', 'Light the old beacons'], ['The storm', 'Big waves'], ['Swallowed!', 'There must be a way out'], null][k]; if (N) HUD.chapter(...N); }
    if (st.mix < 1) st.mix = Math.min(1, st.mix + dt * 0.5); const L = SS.PARTS[k][1]; if (st.look !== L) { st.look = L; Lumen.look(NORSE.LIGHT[L]); }
    const lit = st.ev.filter(e => e.t === 'L' && e.lit && e.x > x - 1700 && e.x < x + 900).length, want = k === 2 && x < 31700 ? (lit ? 0.12 : x < 20900 ? 0.5 : 0.85) : 0; st.fog += (want - st.fog) * Math.min(1, dt * (want < st.fog ? 1.3 : 0.6));
    if (k === 3) { st.boltT -= dt; if (st.boltT <= 0) { st.boltT = 1.6 + Math.random() * 3; st.bolts.push({ x: 60 + Math.random() * 840, s: Math.random() * 99 | 0, t: 0 }); Sfx.play('ssThunder'); Lumen.flash('#d8fff0', 0.24); } } for (const q of st.bolts) q.t += dt; st.bolts = st.bolts.filter(q => q.t < 0.6);
    // the camera: follows the ship softly up and down, further off when it is fast, flies or climbs a giant
    const s = st.s, bite = s.mode === 'bite', big = SS.GIANT.some(q => Math.abs(x - q[0]) < q[1] + 200), z = st.win ? 0.92 : st.flow === 'haul' ? 0.8 : st.flow === 'gulp' ? 0.62 : st.ride ? 0.66 : big ? 0.62 : bite || s.mode === 'tail' ? 0.72 : st.tower && st.tower.t < 5 ? 0.62 : 0.86 - clamp((b.vx - 420) / 600, 0, 1) * 0.15 - clamp((SS.h(x) - b.y - 60) / 300, 0, 1) * 0.08;
    st.zoom += (z - st.zoom) * Math.min(1, dt * 1.8); f.zoom = f.min = st.zoom; f.leash = false; f.y = 0.62; f.look = st.win || x > 68200 ? 90 : bite ? 4 : st.flow === 'gulp' ? 100 : st.flow === 'haul' ? 0 : s.mode === 'spit' ? 200 : 170; const cy = st.flow === 'gulp' ? b.y + 40 : b.y - st.lift + (b.on ? 0 : clamp(b.vy, -800, 500) * 0.15); st.camy += (cy - st.camy) * Math.min(1, dt * (2.6 + Math.min(6, Math.abs(cy - st.camy) / 45))); if (st.flow === 'haul') Cam.lead = { x: 54080, y: st.camy - 232 }; else Cam.lead = null;
  },
  // the name tags: over the two of them on the ship
  tagSpot(id) { const st = G.mst, p = G.players[id]; if (!st.b) return { x: p.x, y: p.y }; const [x, y] = id ? [this.boAt(st)[0], st.o.y] : this.at(st, -134, NORSE.deck(-134)), h = 1.62 * PH + 24; return { x: x - p.w / 2, y: y - h, h }; },
  // the engine's two heroes ride where the camera should look (they are drawn by hand)
  seat(st) { const b = st.b; for (const p of G.players) Object.assign(p, { x: b.x - 11 + (p.id ? 20 : -20), y: st.camy - 26, vx: st.flow === 'haul' ? 0 : Math.max(b.vx, 330), vy: 0, grounded: true, alive: true, hide: true, jumping: false, stun: 0 }); G.players[0].face = 1; st.hideMarks = true; },
});

/* ---------- what stands on the screen (the pictures: chase-draw.js) ---------- */
Object.assign(MODES.serpentchase, {
  hud() {
    const st = G.mst, b = st.b, o = st.o; HUD.count(0, () => NORSE.put('pearl1', 0, 0, { s: 0.86 }), st.got, st.so.length); HUD.count(1, () => NORSE.put('glowhud', 0, 0, { s: 0.5 }), st.glow, st.glowN); if (G.mode !== 'play' || st.win || st.sunk || st.gulp) return;
    const [px, py] = this.at(st, -134, -140), [bx, by] = this.boAt(st), pip = [px, py + 16], bo = [bx, by - 28], P = (id, w, s) => HUD.prompt(id, w, s, { at: id ? bo : pip }), slow = st.tries > 1, h = this.h, s = st.s;
    if (st.haul) { const q = st.haul; if (!q.out && q.t > 0.5) { P(0, 'act', 'Pull!'); P(1, 'act', 'Pull!'); HUD.meter(b.x + 40, b.y - 300, 220, q.k, '#ffd447'); } return; }
    const rock = st.ev.find(e => 'rwl'.includes(e.t) && !e.done && e.x > b.x + 40 && e.x - b.x < 420), sl = (h(b.x + 60) - h(b.x - 20)) / 80;
    if (rock && b.on && (st.told.hop || 0) < 99 && (b.x < 13000 || slow)) P(0, 'jump', 'Hop!'); else if (b.x < 6000 || slow && b.x < 12000) { if (b.on && sl > 0.12) P(0, 'act', 'Hold: down the wave'); else if (b.on && sl < -0.12 && b.held) P(0, 'act', 'Let go: fly!'); }
    if (st.wash && st.wash.t < 0.35 && o.on) P(1, 'jump', 'Jump the wave!'); else if (st.jamBy) { const [x, y] = this.at(st, st.jamBy.rx, -90); HUD.point(x, y, { id: 1, text: 'Kick it off!' }); } else if (st.crabs.some(c => c.on && Math.abs(c.rx - o.rx) < 56)) P(1, 'act', 'Kick!'); else if (o.aim && o.draw < 0 && (o.aim.pr >= 6 && (b.x < 15000 || slow) || (st.told['n' + o.aim.ref.k] || 0) < 1)) { P(1, 'act', o.aim.ref.k === 'mouth' ? 'Hold, let go!' : { beacon: 'Light it!', gland: 'Tickle it!', raft: 'Light it!', tail: 'Shoot!', glob: 'Shoot!' }[o.aim.ref.k] || 'Shoot!'); } else if (o.draw > SS.DRAW && b.x < 15000) P(1, 'act', 'Let go!');
    // what is coming, at the edge of the picture
    const V = Cam.view(), R = V.x + V.w; for (const e of st.ev) if (!e.done && 'rwlh'.includes(e.t) && e.x > R && e.x < R + 520) this.warn(e.t === 'h' ? 'duck' : 'hop', Cam.sy(h(e.x) - 40), (e.x - R) / 520);
  },
});

VIKING.defs.serpentchase = Object.assign({
  name: 'Sea Serpent Chase', world: 33, drawn: true, noTiles: true, kind: 'team', mode: 'serpentchase', recordName: 'Sea Serpent Chase 2', big: true, ownStep: true, noFalls: true, outfit: 'w34sea',
  scenes: ['w34gold', 'w34open', 'w34fog', 'w34storm', 'w34moon'],
  cam: { zoom: 0.84, min: 0.84, look: 170, pad: [60, 60], y: 0.62, leash: false },
  theme: { look: Object.assign({ lightTint: '#fff0d4', vignette: 0.28, shadow: 0.34 }, { day: 1, dayCol: '#fff0d4', sun: [700, 262], sunCol: '#ffd27a' }) },
  act: { label: 'dive', labels: ['dive', 'bow'] },
  legend: { pip: '<kbd>F</kbd> hold to dive, then fly <kbd>W</kbd> hop', bo: '<kbd>←</kbd><kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>/</kbd> shoot, kick a crab' },
  tip: 'Pip has the sail, Bo has the bow. Something very long has noticed you.',
  medals: MODES.serpentchase.medals, switches: {}, signs: [],
}, SS_SEA);

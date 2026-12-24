/* Pip & Bo - 11-3 Hurdle Dash (rebuilt Dec 2026, versus, best of 5): two runners in one picture, five races in five places.
   Hold ▶ to run. Jump the low things, slide (▼) under the high ones, jump the gaps. Jumping off the gold strip in front of
   a hurdle is a perfect jump: a push forward and a bolt (two at most). The action spends a bolt: a dash that smashes
   hurdles, knocks the other one out of the way, and wins photo finishes.
   Round 1 the stadium at sunset, rounds 2-4 (shuffled) Main Street in the morning, the rooftops in the rain and the roof of
   a moving train (signals sweep along it: slide!), round 5 the grand final with rolling balls and swinging hammers.
   Falling into a gap throws you back out a second later. Whoever is behind has the wind in their back (up to 16%).
   The rules of one runner are one function (dshRun), shared by the game and the computer's look ahead. Courses are made
   fresh for every match from letters (dshCourse), the same for both. Own step on js/levels/world11/games-kit.js. x along
   the track, y down; both run on the same ground, Pip a little further away. Brain: js/cpu/levels/world11/hurdle-dash.js */
'use strict';

// deep: how far down what catches them in a gap is (water, a mole's shoulders, a cloth over the alley, the guard's net), and how long that takes
const DSH = { G: 700, run: 400, gr: 2100, jump: 650, lane: [-36, 8], shear: [-7, 6], up: 130, deep: { stadium: [36, 0.95], street: [40, 0.95], roofs: [118, 0.9], train: [100, 0.9], final: [36, 0.95] },
  places: {
    stadium: { title: 'Sunset Stadium', sub: 'Jump off the gold', len: 9300, set: 'hhhHbpjhbH', gap: [390, 520] }, street: { title: 'Main Street', sub: 'Mind the shopping', len: 9800, set: 'hhHbbjohjp', gap: [380, 500] },
    roofs: { title: 'Rooftops', sub: 'Do not look down', len: 9700, set: 'hhbbjh', gap: [360, 460] }, train: { title: 'The Express', sub: 'Signals ahead: slide!', len: 9400, set: 'hhHhbj', gap: [380, 470] },
    final: { title: 'The Grand Final', sub: 'Everything at once', len: 11600, set: 'hHbpjommob', gap: [370, 470] } } };
(() => {
  const LV = LEVELS.find(l => l.name === 'Hurdle Dash');
  Object.assign(LV, {
    big: true, cam: { zoom: 1.1, min: 0.5, leash: false }, map: GAMES.field(500, 34), noTiles: true, loadScene: 'summergames', recordName: 'Hurdle Dash 2', match: { bestOf: 5, roundTime: 60 }, act: { label: 'dash' }, stomp: false,
    drawn: true, theme: { look: { rays: 0.2, bloom: 0.3, vignette: 0.24, soft: 0 } },
    tip: 'Five races: a stadium, a street, the rooftops, a train and the grand final. First over the line!',
    howTo: ['Jump off the gold strip: a push and a bolt.', 'A bolt is a dash: it smashes hurdles and shoves the other.'],
    legend: { pip: '<kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> slide <kbd>F</kbd> dash', bo: '<kbd>→</kbd> run <kbd>↑</kbd> jump <kbd>↓</kbd> slide <kbd>/</kbd> dash' },
  });
})();
Object.assign(Sfx.extra, {
  dshStep() { this.noise(0.03, { f: 700, to: 260, vol: 0.03 }); }, dshPerf(n) { const k = Math.pow(2, Math.min(10, n || 0) / 12); this.tone(700 * k, 0.09, 'triangle', 0.07); this.tone(1050 * k, 0.16, 'triangle', 0.06, null, 0.06); }, dshHit() { this.noise(0.16, { f: 1500, to: 300, vol: 0.14 }); this.tone(220, 0.14, 'square', 0.05, 90); },
  dshDash() { this.noise(0.35, { f: 500, to: 3600, vol: 0.13 }); this.tone(240, 0.26, 'sawtooth', 0.045, 760); }, dshSlide() { this.noise(0.24, { f: 1500, to: 700, vol: 0.06 }); }, dshPad() { this.tone(240, 0.24, 'sine', 0.1, 720); }, dshHorn() { this.tone(311, 0.5, 'sawtooth', 0.05); this.tone(370, 0.5, 'sawtooth', 0.045); this.tone(466, 0.5, 'sawtooth', 0.04); },
  dshThunder() { this.noise(1.2, { f: 400, to: 60, vol: 0.18 }); }, dshCrowd() { this.noise(1.8, { f: 900, to: 1400, vol: 0.1, q: 0.6 }); }, dshSplash() { this.noise(0.4, { f: 1900, to: 400, vol: 0.13 }); }, dshBall() { this.tone(120, 0.2, 'sine', 0.12, 70); }, dshGun() { this.noise(0.18, { f: 3000, to: 200, vol: 0.2 }); },
});

// ----- the courses. h a hurdle, H two, b something high, p a pit, j a springboard with stars, o a ball rolling at you, m a hammer
const dshCourse = (id, rand) => {
  const P = DSH.places[id], C = { id, len: P.len, segs: [], items: [] }, R = (a, b) => a + rand() * (b - a), add = o => { o.hit = [0, 0]; C.items.push(o); return o; }; let last = '', bag = [];
  const pick = () => { for (let i = 0; i < 9; i++) { if (!bag.length) bag = P.set.split(''); const k = bag.splice(Math.floor(rand() * bag.length), 1)[0]; if (k === last && k !== 'h') { bag.push(k); continue; } last = k; return k; } return 'h'; };
  const hur = x => add({ k: 'hur', x, h: 42, art: Math.floor(rand() * 9) }), stars = (x, n, h, arc = 0) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; add({ k: 'star', x: x + i * 58, h: h + arc * 4 * u * (1 - u) }); } };
  const thing = (k, x, g) => { // returns how much track it takes
    if (k === 'h') { hur(x); if (rand() < 0.4) stars(x - 58, 3, 74, 26); return 0; } if (k === 'H') { hur(x); hur(x + 250); return 250; } if (k === 'b') { add({ k: 'bar', x, art: Math.floor(rand() * 9) }); stars(x - 29, 2, 10); return 0; } if (k === 'j') { add({ k: 'pad', x }); stars(x + 70, 6, 120, 80); hur(x + 210); if (rand() < 0.5) hur(x + 300); return 330; }
    if (k === 'o') { add({ k: 'ball', x: x + 330, x0: x + 330, v: 190, r: 27, t0: 0 }); return 180; } if (k === 'm') { add({ k: 'ham', x, ph: R(0, 6) }); stars(x - 58, 3, 12); return 60; } return 0; };
  if (id === 'roofs') { let x = -700, y = 0, w = 1700; for (let i = 0; x < P.len + 1500; i++) { C.segs.push([x, x + w, y, y, i]); const end = x > P.len - 700; if (i && !end) for (let q = x + 260; q < x + w - 170;) { const k = pick(); if (k === 'j' && q > x + w - 520) { hur(q); q += 330; continue; } q += thing(k, q, y) + R(...P.gap); } const g = end ? 0 : R(130, 190); if (g) stars(x + w + g / 2 - 58, 3, 70, 34); x += w + g; if (g) y = clamp(y + (rand() < 0.5 ? -1 : 1) * R(18, 52), -90, 40); w = x > P.len - 900 ? 3000 : R(560, 980); } }
  else if (id === 'train') { let x = -768; for (let i = 0; x < P.len + 40; i++) { let w = i ? 700 + 84 * Math.floor(rand() * 3) : 1568; if (x + w > P.len - 200) { w = 1400; while (x + w < P.len + 430) w += 168; } const low = i % 3 === 2 ? 52 : 0; C.segs.push([x, x + w, low, low, i]); if (i && x < P.len - 500) for (let q = x + 250; q < Math.min(x + w - 160, P.len - 260);) { const k = pick(); if (k === 'j' && q > x + w - 500) { hur(q); q += 330; continue; } q += thing(k, q, 0) + R(...P.gap); } x += w + 76; } for (let i = 0; i < 9; i++) add({ k: 'bar', sig: 1, x: 0, mv: 560, t0: 4.6 + i * 3.7, x1: P.len + 500 }); }
  else { let x = 0; const cut = []; for (let q = 1000; q < P.len - 420;) { const k = pick(); if (k === 'p') { const w = Math.round(R(13, 17)) * 10; hur(q - 46); C.items[C.items.length - 1].pit = 1; cut.push([q, q + w]); stars(q, 3, 80, 30); q += w + R(...P.gap); continue; } q += thing(k, q, 0) + R(...P.gap); } let a = -900, i = 0; for (const [p, q] of cut) { C.segs.push([a, p, 0, 0, i++]); a = q; } C.segs.push([a, P.len + 2600, 0, 0, i]); void x; }
  C.items = C.items.filter(q => q.mv || q.x < P.len - 170).sort((a, b) => a.x - b.x); C.gold = C.items.filter(q => q.k === 'hur'); C.moving = C.items.filter(q => q.mv || q.k === 'ball'); return C;
};
// the ground under x: its height, or null over a gap. Main Street goes up and down
const dshG = (C, x) => { for (const s of C.segs) if (x >= s[0] && x <= s[1]) return DSH.G + s[2] + (C.id === 'street' ? -34 * Math.sin(x / 640) - 16 * Math.sin(x / 270 + 2) : 0); return null; };
const dshEdge = (C, x) => { for (const s of C.segs) if (s[0] > x) return s[0]; return x + 200; };
const dshX = (q, t) => (q.k === 'ball' ? (q.t0 ? q.x0 - q.v * (t - q.t0) : q.x0) : q.mv ? q.x1 - q.mv * (t - q.t0) : q.x), dshHam = (q, t) => Math.sin(t * 2.3 + q.ph) * 1.15;

// one runner, one step. inp: { left, right, down, jump, hop (pressed now), dash (pressed now) }. ev(what, q) is told what happens (none in the look ahead)
function dshRun(r, inp, dt, C, t, ev) {
  if (r.fall > 0) { // down into it, then an arc out of it onto the far side
    const [d, F] = DSH.deep[C.id], T0 = F * 0.36, T1 = F - T0; r.fall -= dt; const s = F - Math.max(0, r.fall), y0 = DSH.G + d, y1 = dshG(C, r.fe) - 30, v0 = (y1 - y0) / T1 - 700 * T1; if (s < T0) { r.y = y0 + Math.sin(s / T0 * 3.14) * 26; return; }
    const q = s - T0; if (!r.out) { r.out = true; if (ev) ev('out'); } r.x = r.fx + (r.fe - r.fx) * q / T1; r.y = y0 + v0 * q + 700 * q * q; if (r.fall <= 0) { r.fall = 0; r.x = r.fe; r.y = y1; r.vy = v0 + 1400 * T1; r.vx = 280; r.on = false; r.safe = 0.9; r.stun = 0; } return; }
  r.stun = Math.max(0, r.stun - dt); r.bt = Math.max(0, r.bt - dt); r.push = Math.max(0, r.push - dt); r.safe = Math.max(0, r.safe - dt); r.co = Math.max(0, r.co - dt); r.buf = inp.hop ? 0.12 : Math.max(0, r.buf - dt);
  if (inp.dash && r.ch >= 1 && r.bt <= 0 && r.stun <= 0 && !r.done) { r.ch--; r.bt = 0.55; if (r.vy > 0) r.vy *= 0.3; if (ev) ev('dash'); }
  let want = inp.right ? DSH.run * (1 + r.wind) : inp.left ? 110 : 0; if (r.push > 0) want += 115; if (r.stun > 0) want *= 0.42; if (r.bt > 0) want = 700; if (r.done) want = Math.max(0, 330 - (t - r.done) * 260);
  const sl = inp.down && r.on && r.stun <= 0 ? 1 : 0; if (sl && !r.sl && ev) ev('slide'); r.sl = sl; if (sl && r.bt <= 0) want *= 0.95; const k = r.bt > 0 ? 5200 : r.on ? (want > r.vx ? 880 : 1100) : 420; r.vx += clamp(want - r.vx, -k * dt, k * dt);
  if (r.buf > 0 && (r.on || r.co > 0) && !r.done) { r.buf = 0; r.co = 0; r.on = false; r.vy = -DSH.jump; r.perf = null; for (const q of C.gold) { const d = q.x - r.x; if (d > 40 && d < 108) { r.perf = q; break; } if (d > 200) break; } if (ev) ev('jump'); }
  if (!r.on) { r.vy += (DSH.gr + (r.vy < -200 && !inp.jump && !r.pad ? 2400 : 0) + (inp.down && r.vy > -300 ? 2600 : 0)) * dt; if (r.bt > 0 && r.vy > 60) r.vy = 60; }
  const px = r.x, py = r.y; r.x += r.vx * dt; let g = dshG(C, r.x); const g0 = dshG(C, px);
  if (r.on) { r.pad = false; if (g === null) { r.on = false; r.co = 0.09; r.vy = 0; } else if (g < r.y - 24) { r.x = px; r.vx *= 0.3; r.vy = -430; r.on = false; r.stun = 0.25; if (ev) ev('wall'); } else if (g > r.y + 22) { r.on = false; r.co = 0.07; r.vy = 0; } else r.y = g; }
  else {
    r.y += r.vy * dt; if (g !== null && r.y >= g) { if (r.vy >= 0 && (g0 === null ? r.y < g + 34 : py <= g0 + 20)) { const v = r.vy; r.y = g; r.vy = 0; r.on = true; if (ev) ev('land', v); } else if (g0 === null && r.y > g + 6) { r.x = px; r.vx = Math.min(r.vx, 30); g = null; } } // against the side of the next roof: still over the gap
    if (g === null && r.y > DSH.G + DSH.deep[C.id][0]) { r.fall = DSH.deep[C.id][1]; r.fx = r.x; r.fe = dshEdge(C, r.x) + 24; r.out = false; r.vx = r.vy = 0; if (ev) ev('fall'); return; }
  }
  // what stands in the way
  const G0 = g === null ? DSH.G : g, up = G0 - r.y, id = r.id; const n = C.items.length, m = C.moving.length; for (let i = -m; i < n; i++) { // first what moves, then what stands (sorted by x)
    const q = i < 0 ? C.moving[i + m] : C.items[i]; if (i >= 0) { if (q.x < px - 60 || q.mv || q.k === 'ball') continue; if (q.x > r.x + 60) break; } if (q.hit[id]) continue; const x = dshX(q, t);
    if (q.k === 'star') { if (Math.abs(x - r.x) < 30 && Math.abs(up + 16 - q.h) < 34) { if (ev) { q.hit[id] = t; ev('star', q); } else if (!(r.eaten && r.eaten.has(q))) { (r.eaten = r.eaten || new Set()).add(q); r.gain = (r.gain || 0) + 1; } } continue; }
    if (q.k === 'hur') { if (px < x - 6 && r.x >= x - 6) { if (up < q.h - 9) { if (r.bt > 0) { if (ev) { q.hit[id] = t; ev('smash', q); } } else if (r.safe <= 0) { if (ev) q.hit[id] = t; r.stun = 0.42; r.vx *= 0.42; r.perf = null; if (ev) ev('trip', q); else r.pain = (r.pain || 0) + 1; } } else if (r.perf === q) { r.push = 1.05; r.perf = null; r.ch = Math.min(2, r.ch + (r.behind ? 0.75 : 0.5)); if (ev) ev('perfect', q); else r.gain = (r.gain || 0) + 2; } } continue; }
    if (q.k === 'bar') { const w = q.mv ? 26 : 12; if (Math.abs(x - r.x) < w && !r.sl && up < 118 && up > -30) { if (r.safe > 0) continue; if (r.bt > 0 && !q.mv) { if (ev) { q.hit[id] = t; ev('smash', q); } continue; } if (ev) q.hit[id] = t; r.stun = 0.5; r.vx *= q.mv ? 0.1 : 0.35; r.safe = 0.5; if (r.vy < 0) r.vy = 60; if (ev) ev('bonk', q); else r.pain = (r.pain || 0) + 1.2; } else if (px < x && r.x >= x && r.sl) { r.push = Math.max(r.push, 0.5); if (ev) { q.hit[id] = -t; ev('under', q); } } continue; }
    if (q.k === 'pad') { if (Math.abs(x - r.x) < 26 && up < 10 && r.vy >= 0) { r.vy = -900; r.on = false; r.pad = true; if (ev) ev('pad', q); } continue; }
    if (q.k === 'ball') { if (q.t0 && Math.abs(x - r.x) < q.r + 10 && up < q.r * 1.7 && r.safe <= 0) { if (r.bt > 0) { if (ev) { q.hit[id] = t; ev('smash', q); } continue; } r.stun = 0.5; r.vx = -150; r.safe = 0.9; if (ev) { q.hit[id] = t; ev('bowl', q); } else r.pain = (r.pain || 0) + 1.4; } continue; }
    if (q.k === 'ham') { const a = dshHam(q, t), hx = x + Math.sin(a) * 150, hy = 176 - Math.cos(a) * 150; if (Math.abs(hx - r.x) < 38 && Math.abs(up + 14 - hy) < 36 && r.safe <= 0 && r.bt <= 0) { r.stun = 0.5; r.vx = Math.cos(t * 2.3 + q.ph) > 0 ? 330 : -260; r.vy = -340; r.on = false; r.safe = 0.9; if (ev) ev('ham', q); else r.pain = (r.pain || 0) + 1.4; } }
  }
}

MODES.hurdles = {
  rand: Math.random,
  setup(st) { const mid = ['street', 'roofs', 'train']; for (let i = 2; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [mid[i], mid[j]] = [mid[j], mid[i]]; } st.order = ['stadium', ...mid, 'final']; st.stat = { perf: [0, 0], hits: [0, 0], dash: [0, 0], top: [0, 0], best: [99, 99] }; st.T = 0; this.place(st, 'stadium'); },
  place(st, id) { GAMES.hide(); Object.assign(st, { id, C: dshCourse(id, this.rand), t: 0, over: 0, won: -1, rush: 0, look: null, photo: 0 }); st.r = [0, 1].map(k => ({ id: k, x: 200, y: DSH.G, vx: 0, vy: 0, on: true, sl: 0, stun: 0, bt: 0, push: 0, safe: 0, co: 0, buf: 0, fall: 0, ch: 0, wind: 0, done: 0, perf: null, chain: 0, trail: [], ph: 0 })); for (const r of st.r) r.y = dshG(st.C, r.x); this.cam(st, Infinity); },
  resetRound(n, info) { const st = G.mst, id = this.test || (info.suddenDeath ? 'final' : st.order[Math.min(n, 5) - 1]); this.place(st, id); G.slow = 1; st.pl = DSH.places[id]; },
  roundLines() { const P = G.mst.pl; return P ? [P.title, P.sub] : null; },
  go() { Sfx.play('dshGun'); Sfx.play('dshCrowd'); const st = G.mst; for (const r of st.r) FX.dust(r.x - 14, r.y + DSH.lane[r.id], -1, 7); },
  stats() { const s = G.mst.stat; return [{ label: 'Perfect jumps', values: s.perf }, { label: 'Bumps and trips', values: s.hits }, { label: 'Dashes', values: s.dash }, { label: 'Top speed', values: s.top.map(v => Math.round(v / 11) + ' km/h') }]; },
  timeUp() { const [a, b] = G.mst.r; return { winner: Math.abs(a.x - b.x) < 4 ? -1 : a.x > b.x ? 0 : 1, reason: 'Further along the track!' }; },
  tiebreak() { const s = G.mst.stat.perf; return s[0] === s[1] ? -1 : { winner: s[0] > s[1] ? 0 : 1, reason: 'More perfect jumps in the match!' }; },
  idle(dt) { const st = G.mst; if (!st.r) return; st.T += dt; st.r.forEach(r => { if (r.done) { r.ph += dt; if (r.vx > 4) { r.vx = Math.max(0, r.vx - 300 * dt); r.x += r.vx * dt; } const g = dshG(st.C, r.x); if (g !== null) r.y = Math.min(g, r.y + 600 * dt); } GAMES.at(r.id, r.x + DSH.shear[r.id], r.y + DSH.lane[r.id]); }); this.cam(st, 5); },

  step(dt) {
    const st = G.mst, C = st.C; st.T += dt; st.t += dt; st.rush += dt; const [a, b] = st.r, lead = Math.max(a.x, b.x);
    for (const q of C.items) { if (q.k === 'ball' && !q.t0 && q.x0 - lead < 820) { q.t0 = st.t; Sfx.play('dshBall'); } if (q.mv && !q.horn && st.t > q.t0 - 0.2 && dshX(q, st.t) - lead < 1500) { q.horn = 1; Sfx.play('dshHorn'); } }
    if (C.id === 'roofs' && st.T % 6.4 < dt) { Lumen.flash('#cfdcff', 0.4); Sfx.play('dshThunder'); st.zap = st.T; }
    st.r.forEach((r, i) => {
      const p = G.players[i], n = p.input, o = st.r[1 - i]; r.wind = clamp((o.x - r.x - 60) / 2000, 0, 0.27); r.behind = o.x > r.x + 120; const inp = { left: n.left, right: n.right || !!r.done, down: n.down && !r.done, jump: n.jump, hop: p.pendingJump, dash: p.pendingAct }; if (p.pendingAct && r.ch < 1 && !r.done && r.bt <= 0 && !(r.no > st.t)) { r.no = st.t + 0.8; this.say(r, 'No bolt!', 16, '#d8d0c0', 0); } p.pendingJump = p.pendingAct = false; p.vx = p.vy = 0;
      const x0 = r.x; dshRun(r, inp, dt, C, st.t, (w, q) => this.told(st, r, o, w, q)); st.stat.top[i] = Math.max(st.stat.top[i], r.vx); r.ph += Math.abs(r.x - x0) * 0.06; if (r.on && Math.floor(r.ph / 3.14) !== r.sf) { r.sf = Math.floor(r.ph / 3.14); if (!r.sl) { Sfx.play('dshStep'); if (r.vx > 250) FX.dust(r.x - 8 + DSH.shear[i], r.y + DSH.lane[i], -1, 1); } } if (r.sl && r.vx > 120 && Math.random() < dt * 50) FX.dust(r.x - 16, r.y + DSH.lane[i], -1, 1, C.id === 'roofs' ? '#bcd4f4' : undefined);
      if (r.bt > 0 || r.push > 0) { r.trail.push([r.x, r.y]); if (r.trail.length > 14) r.trail.shift(); } else if (r.trail.length) r.trail.shift();
      if (!r.done && r.x >= C.len) { r.done = st.t - (r.x - C.len) / Math.max(60, r.vx); if (st.won < 0) { st.won = i; this.tape(st, r, o); } }
      GAMES.at(i, r.x + DSH.shear[i], r.y + DSH.lane[i]);
    });
    // a dash knocks the other one out of the way
    for (const [p, q] of [[a, b], [b, a]]) if (p.bt > 0 && q.bt <= 0 && q.safe <= 0 && q.fall <= 0 && !q.done && Math.abs(q.x - p.x - 14) < 40 && Math.abs(p.y - q.y) < 46) { q.stun = 0.55; q.vx *= 0.35; q.safe = 1; if (q.on) { q.on = false; q.vy = -260; } FX.hit(q.x, q.y - 20, { k: 0.8, col: PCOL[p.id] }); this.say(q, 'Coming through!', 22, PCOL[p.id], 3); Sfx.play('dshHit'); rumble(q.id, 0.5, 0.6, 180); }
    if (st.won >= 0) { const L = st.r[1 - st.won]; st.tie = L.done && Math.abs(L.done - st.r[st.won].done) < 1e-4; st.over += dt; const end = L.done ? st.over > 0.55 : st.over > 0.9; if (end && isLive()) { let w = st.won, why = ''; if (L.done && L.done < st.r[w].done) w = 1 - w; const g = Math.abs((L.done || st.t) - st.r[st.won].done); why = !L.done ? 'First over the line, by a mile!' : g < 0.12 ? 'Photo finish: ' + g.toFixed(2) + ' s!' : 'First over the line, by ' + g.toFixed(1) + ' s'; G.slow = 1; matchRoundEnd(st.tie ? -1 : w, st.tie ? 'Exactly the same time!' : why); } }
    this.cam(st, 5);
  },
  tape(st, r, o) { const close = st.C.len - o.x < 260 && !o.done; st.stat.best[r.id] = Math.min(st.stat.best[r.id], r.done); FX.word(close ? 'PHOTO FINISH!' : 'FINISH!', st.C.len + 190, r.y - 170, '#f2cf66', close ? 40 : 34); Lumen.flash('#ffffff', close ? 0.4 : 0.2); Sfx.play('dshCrowd'); Sfx.play('dshPerf', 8); for (let i = 0; i < 5; i++) confetti(st.C.len - 160 + i * 90, r.y - 260); Cam.punch(0.06); st.photo = st.T; if (!G.manual && close) G.slow = 0.35; },
  told(st, r, o, w, q) {
    const i = r.id, x = r.x + DSH.shear[i], y = r.y + DSH.lane[i], S = st.stat, col = PCOL[i];
    if (w === 'jump') { Sfx.play('jump'); FX.dust(x - 8, y, -1, 3); } else if (w === 'land') { Sfx.play('land', 0.5); FX.dust(x, y, 0, q > 700 ? 8 : 3); } else if (w === 'slide') Sfx.play('dshSlide');
    else if (w === 'perfect') { r.chain++; S.perf[i]++; this.say(r, r.chain > 2 ? 'Perfect x' + r.chain : 'Perfect!', 20 + Math.min(10, r.chain * 2), '#f2cf66'); FX.ring(q.x, y - 40, 60, '#ffd447', 5, 0.3); Sfx.play('dshPerf', r.chain); if (r.ch >= 1 && r.ch % 1 < 0.01) FX.glint(x, y - 50); }
    else if (w === 'trip') { r.chain = 0; q.wob = st.T; S.hits[i]++; this.say(r, ['Clang!', 'Clatter!', 'Bonk!'][(q.x | 0) % 3], 22, null, 2); FX.hit(q.x, y - 26, { k: 0.55, col: '#ffffff' }); Sfx.play('dshHit'); rumble(i, 0.4, 0.5, 150); if (st.id === 'street') FX.shards(q.x, y - 30, 10, ['#c8702e', '#a83a34', '#7f9448'], 260); }
    else if (w === 'bonk') { r.chain = 0; S.hits[i]++; this.say(r, q.mv ? 'BONG!' : 'Bonk!', 26, null, 2); FX.hit(x + 10, y - 40, { k: 0.8, col: '#ffffff' }); Sfx.play('dshHit'); fxShake(0.25); rumble(i, 0.6, 0.7, 200); } else if (w === 'under') { (S.under = S.under || [0, 0])[i]++; this.say(r, 'Smooth!', 17, '#c8dcdc', 0); }
    else if (w === 'smash') { q.gone = st.T; q.hit = [st.t, st.t]; FX.shards(dshX(q, st.t), y - 30, 16, ['#e6dabb', '#a8503a', '#8d6540', '#c49a3c'], 420); this.say(r, 'SMASH!', 26, col, 2); Sfx.play('dshHit'); fxShake(0.3); } else if (w === 'dash') { S.dash[i]++; FX.ring(x, y - 20, 90, col, 6, 0.3); FX.sparks(x - 20, y - 18, 14, col, 3.14, 0.6, 360); Sfx.play('dshDash'); Cam.punch(-0.025); rumble(i, 0.3, 0.5, 120); }
    else if (w === 'star') { r.ch = Math.min(2, r.ch + (r.behind ? 0.16 : 0.1)); Sfx.play('jvRing', 3); FX.glint(q.x, y - q.h - 8); FX.shards(q.x, y - q.h - 8, 5, [col, '#f0e4c4'], 140); } else if (w === 'pad') { this.say(r, 'Boing!', 22); Sfx.play('dshPad'); q.pop = st.T; } else if (w === 'wall') { this.say(r, 'Oof!', 20); FX.dust(x + 10, y - 10, 1, 6); Sfx.play('dshHit'); }
    else if (w === 'fall') { r.chain = 0; S.hits[i]++; if (st.id === 'stadium' || st.id === 'final') { FX.splash(x, DSH.G + DSH.lane[i] + 14, 2.4, '#c8dcd8'); Sfx.play('dshSplash'); this.say(r, 'Splash!', 26, '#c8dcdc', 3); } else { this.say(r, 'Whoops!', 26, col, 3); Sfx.play('fall'); } } else if (w === 'out') { if (st.id === 'stadium' || st.id === 'final') { FX.splash(x, DSH.G + DSH.lane[i] + 14, 1.4, '#c8dcd8'); Sfx.play('dshSplash'); } else { Sfx.play('dshPad'); this.say(r, st.id === 'street' ? 'Up you go!' : 'Boing!', 20, col); } }
    else if (w === 'bowl') { r.chain = 0; S.hits[i]++; this.say(r, 'BOWLED!', 28, null, 3); FX.hit(x + 16, y - 24, { k: 0.9, col: '#ffffff' }); Sfx.play('dshHit'); fxShake(0.3); rumble(i, 0.6, 0.6, 200); } else if (w === 'ham') { r.chain = 0; S.hits[i]++; this.say(r, 'WHAM!', 30, null, 3); FX.hit(x, y - 24, { k: 1, col: '#ffd447' }); Sfx.play('dshHit'); fxShake(0.35); rumble(i, 0.7, 0.7, 220); }
  },
  cam(st, k) {
    // too far apart for one picture: a person who plays against the computer always sees their own runner, two people see the leader
    const [a, b] = st.r, me = cpuHuman(), gap = Math.abs(a.x - b.x); st.apart = me !== null && gap > (st.apart ? 760 : 980) && !(G.match && G.match.phase === 'end');
    const L = st.apart ? st.r[me].x : Math.max(a.x, b.x), B = st.apart ? L : Math.min(a.x, b.x), d = L - B, done = st.won !== -1, z = clamp(W / (d + (done ? 620 : 800)), 0.6, done ? 1.34 : 1.14), vw = W / z, x = clamp((L + B) / 2 + 130, L + 330 - vw / 2, B - 90 + vw / 2), g = x => dshG(st.C, x), gy = ((g(L) || DSH.G) + (g(B) || DSH.G)) / 2, hi = Math.min(a.y, b.y, gy); Cam.box = { x: 0, y: 0, w: 14000, h: DSH.G + 420 };
    const dip = (st.id === 'roofs' || st.id === 'train') && (a.fall > 0 || b.fall > 0) ? 34 / z : 0; GAMES.look((L + 330 > B - 90 + vw ? L + 330 - vw / 2 : x) + (done && st.id === 'train' ? 190 : 0), gy - DSH.up / z - clamp(gy - hi - 90, 0, 200) * 0.35 + dip, z, k);
  },
};

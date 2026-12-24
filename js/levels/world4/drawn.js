/* Pip & Bo - World 4's own pieces for the hand-drawn look (js/quill.js; Dec 2026), shared by its four levels.

     W4.beast(kind, team, up)   one of the animals in the crowd, down to the waist, looking to the right: a picture for blitSprite,
                                its waist at (0, 0), about 62 px tall. team 0 / 1 = in Pip's / Bo's colours, up = cheering.
                                kinds: W4.KINDS (jungle, snow, beach)
     W4.puff(x, y, r, i, tone, a, turn)   a lump of steam, smoke, ash or snow, r big. tone: W4.TONES
     W4.flame(x, y, s, seed, cols)        a flame that stands at (x, y), drawn every frame. cols: [ink, outer, mid, inner, heart]
     W4.loop(q), W4.tube(c, q, w0, w1, col, o)   a closed smooth shape through points; a limb, rope or trunk along a curve, shaded
     W4.rope(c, q, w, col)      a twisted rope along points
     W4.look(dt)                which way the players look: no flicker when they brake or step back a little
     W4.midX(x, str, size), W4.word(str, x, y, col, size)   words beside a player, never cut off at the edge of the screen
     W4.scout(mode, later) shows the background painters all five places of a level and what comes later in a round
     W4.hold(dt)                keeps the round card up until the new place is painted (call it first in idle)
     W4.slab(c, x, y, w, h, col, seed, o)        one dressed stone or board end with worn corners, light on its top
   All painters take the plain context and colours as they are (Quill.pens). */
'use strict';

WORLDS[3].kits = ['backdrops/world1-drawn.js'];   // its skies and hills are drawn with World 1's kit (DrawnKit): the background painters load that, too
const W4_TEAM = [['#cf5a34', '#eeb079', '#8c3420', '#3f1814'], ['#3f70ae', '#a9c6de', '#274a80', '#14264a']];   // [mid, light, dark, deep]
const W4 = {
  ink: '#2a1f1a',
  // The background painters (js/painters.js) list what the level's hooks draw at the start: round 1's place. Here they see
  // the other rounds as well, the crowd as it walks, sits and cheers, and what comes later: `later(st, n)` sets up, or draws, what
  // only shows in the course of round n.
  // Without this the page painted every new place itself: play stood still for up to a second.
  // (drawTop calls it; only a painter gets past the first line)
  scout(mode, later) {
    if (!Quill.scouting || !Painters.on || this._seen === G.level) return; this._seen = G.level;
    const st = G.mst, M = G.match, was = [Cam.x, Cam.y, Cam.z, G.clock, M.phase, M.end], wide = W / Cam.cfg.min, at = (x, y) => ({ x, y, s: 1, on: true });
    for (let n = 1; n <= 5; n++) {
      mode.resetRound(n, { first: n === 1, wins: [0, 0] }); M.phase = 'live'; M.end = null; Cam.y = 0; Cam.z = Cam.cfg.min;
      if (!mode.backdrop) Backdrop.draw(G.level.def.scenes[n - 1]);
      for (const won of [[0, 0], [1, 1]]) { st.fans = st.look = won; if (won[0]) { later(st, n); st.fans = st.look = won; } for (let x = 0; x < Cam.mapW(); x += wide) { Cam.x = x; for (const h of ['backdrop', 'back', 'draw', 'drawTop']) drawHook(h); } }
      // what lives in the backdrop is only drawn once its layer is there: here as it walks and sits (even i) and cheers (odd i)
      const S = Backdrop.def(G.level.def.scenes[n - 1]);
      for (let i = 0; i < 40; i++) { const t = i * 0.37; st.fans = st.look = i & 1 ? [1, 1] : [0, 0]; if (S.liveSky) S.liveSky(t); if (S.live) S.layers.forEach((L, k) => Quill.live(() => S.live(t, k, at))); }
    }
    [Cam.x, Cam.y, Cam.z, G.clock, M.phase, M.end] = was; mode.resetRound(1, { first: true, wins: [0, 0] });
  },
  // The round card stays up until everything on the screen is painted: on a slow computer, or after a round won in seconds,
  // the painters may not have got to the new place yet, and play would begin on a hill without its stones. After HOLD
  // seconds the page paints what is missing itself, a few pictures a frame, still behind the card.
  HOLD: 3.5, _held: 0, _frame: 0,
  hold(dt) {
    const m = G.match; if (!m || m.phase !== 'ready') { this._held = 0; return; }
    if (!Painters.on || !Painters.busy() || this._held > 12) return;
    const at = MATCH.place - 0.3; if (m.t > at) { m.t = at; this._held += dt; }
    if (this._held < this.HOLD || this._frame === Painters._idle) return; this._frame = Painters._idle;   // (once a drawn frame)
    const Q = Painters.first.filter(t => t.state === 'new').slice(0, 8); if (!Q.length) for (const h of Painters.hands) Q.push(...h.jobs);
    for (const t of Q) t.state = 'no';
  },
  // which way the players look, where it is only for the eye (4-3, 4-4, 4-2 in part; call it in step). In the air you look where you fly:
  // pressing the other way to land short is no turn. The computer also takes a short step back (to stand right for a jump
  // or a hit) without turning round for it
  // (air: in 4-2 the way one looks decides about throws and catches, so there it is only the computer, and only while it flies)
  look(dt, air) {
    if (air) { for (const p of G.players) if (cpuOn(p.id) && !p.grounded && Math.abs(p.vx) > 40) p.face = Math.sign(p.vx); return; }
    const L = G.mst.eyes || (G.mst.eyes = { dir: [0, 0], t: [0, 0], n: [0, 0] });
    for (const p of G.players) {
      const k = p.id, fly = Math.abs(p.vx) > 40 ? Math.sign(p.vx) : p.face;
      if (!cpuOn(k)) { if (!p.grounded) p.face = fly; continue; }
      // (the more it has turned in the last moments, the longer it keeps looking the same way)
      L.n[k] = Math.max(0, L.n[k] - dt / 0.8); L.t[k] = fly === L.dir[k] ? 0 : L.t[k] + dt; if (!L.dir[k] || L.t[k] > 0.13 + 0.07 * L.n[k]) { L.dir[k] = fly; L.t[k] = 0; L.n[k]++; }
      p.face = L.dir[k];
    }
  },
  // words that pop up beside a player near the edge of the screen are moved in as far as they need to be read: midX for the
  // middle of a word on the screen, word() for FX.word (drawn in the level)
  half(str, size) { return String(str).length * size * 0.31 + 14; },
  midX(x, str, size) { const h = Math.min(W / 2, W4.half(str, size)); return clamp(x, h, W - h); },
  word(str, x, y, col, size) { const h = W4.half(str, size), l = Cam.x + h, r = Cam.x + W / Cam.z - h; FX.word(str, l < r ? clamp(x, l, r) : x, y, col, size); },
  pic(key, w, h, ox, oy, fn, k) { return QThings.pic('w4' + key, w, h, ox, oy, fn, k); },
  loop(q) { const e = Quill.curve(q, true); return Quill.path(g => { g.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) g._add(e[i], e[i + 1], 0); g.closePath(); }); },
  poly(q) { return Quill.path(g => { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); }); },
  inside(c, P, fn) { c.save(); P.on(c); c.clip(); fn(); c.restore(); },
  // the outline of a limb along a curve: w0 thick where it starts, w1 where it ends
  tubeOf(q, w0, w1, swell = 0) {
    const e = Quill.curve(q), n = e.length >> 1, A = [], B = []; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = e[b * 2] - e[a * 2], dy = e[b * 2 + 1] - e[a * 2 + 1], l = Math.hypot(dx, dy) || 1, u = i / (n - 1), r = (w0 + (w1 - w0) * u) / 2 * (1 + swell * Math.sin(u * 3.1416)), nx = -dy / l * r, ny = dx / l * r; A.push(e[i * 2] + nx, e[i * 2 + 1] + ny); B.unshift(e[i * 2] - nx, e[i * 2 + 1] - ny); if (i === n - 1) for (const s of [0.7, 0, -0.7]) { const k = Math.cos(s * 1.5); A.push(e[i * 2] + nx * s + dx / l * r * k, e[i * 2 + 1] + ny * s + dy / l * r * k); } }
    return Quill.path(g => { const p = A.concat(B); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g._add(p[i], p[i + 1], 0); g.closePath(); });
  },
  tube(c, q, w0, w1, col, o = {}) { const P = this.tubeOf(q, w0, w1, o.swell); Quill.form(c, P, col, Object.assign({ cross: false, k: 0.6 }, o)); return P; },
  rope(c, q, w, col = '#b08a5a', seed = 1) {
    const P = this.tubeOf(q, w, w), e = Quill.curve(q), ink = hexOf(Quill.inkOf(col)), L = [], H = []; Quill.fill(c, P, col); let run = 0; for (let i = 2; i < e.length; i += 2) { const dx = e[i] - e[i - 2], dy = e[i + 1] - e[i - 1], l = Math.hypot(dx, dy) || 1; run += l; if (run < w * 0.72) continue; run = 0; const nx = -dy / l * w * 0.5, ny = dx / l * w * 0.5, tx = dx / l * w * 0.42, ty = dy / l * w * 0.42; L.push([e[i] - nx - tx, e[i + 1] - ny - ty, e[i] + nx + tx, e[i + 1] + ny + ty]); H.push([e[i] - nx * 0.7 + tx * 0.2, e[i + 1] - ny * 0.7 + ty * 0.2, e[i] + tx * 0.9, e[i + 1] + ty * 0.9]); }
    Quill.lines(c, H, Math.max(0.5, w * 0.16), rgbaOf(hexOf(qMix(col, '#fff0cf', 0.55)), 0.9), { wob: 0, seed }); Quill.lines(c, L, Math.max(0.55, w * 0.16), rgbaOf(ink, 0.8), { wob: 0, seed, a: 0.1, b: 0.1 }); Quill.ink(c, P, clamp(w * 0.2, 0.7, 1.4), ink, { seed, wob: 0.15 });
  },
  slab(c, x, y, w, h, col, seed = 1, o = {}) {
    const R = Brush.rng(seed * 13 + 5), j = k => R(-k, k), q = Math.min(4, h * 0.24), P = Quill.path(g => { g.moveTo(x + q, y + j(0.5)); for (let i = 1; i < w / 34; i++) g.lineTo(x + w * i / (w / 34) + j(4), y + j(0.7)); g.lineTo(x + w - q, y + j(0.5)); g.lineTo(x + w + j(0.4), y + q); if (R() < 0.6) g.lineTo(x + w - R(0, 1.6), y + h * 0.5); g.lineTo(x + w - j(0.6), y + h - q); g.lineTo(x + w - q * 1.2, y + h + j(0.4)); for (let i = 1; i < w / 40; i++) g.lineTo(x + w - w * i / (w / 40) + j(4), y + h + j(0.7)); g.lineTo(x + q, y + h + j(0.4)); g.lineTo(x + j(0.5), y + h - q); g.lineTo(x + j(0.4), y + q); g.closePath(); }), ink = hexOf(Quill.inkOf(col));
    Quill.fill(c, P, col); this.inside(c, P, () => { Quill.dabs(c, [x, y, w, h], [qMix(col, '#fff0cf', 0.35), qMix(col, '#2b2230', 0.32), col], Math.round(4 + w * h / 130), { size: [h * 0.7, h * 2.6], a: 0.36, turn: 0.12, seed }); c.fillStyle = rgbaOf(hexOf(qMix(col, '#fff3d6', 0.62)), 0.85); c.fillRect(x, y, w, Math.max(1.4, h * 0.18)); c.fillStyle = rgbaOf(hexOf(qMix(col, '#231a24', 0.6)), 0.5); c.fillRect(x, y + h * 0.72, w, h * 0.3); Quill.hatch(c, [x, y + h * 0.3, w, h * 0.7], { ang: -0.95, gap: 3, len: h * 0.6, w: 0.75, col: ink, a: 0.5, dens: (X, Y) => clamp((Y - y - h * 0.35) / h + (x + w * 0.3 - X) / w * 0.6, 0, 0.8), seed }); if (o.mark) o.mark(ink); const K = []; for (let i = 0; i < w / 46; i++) { const X = x + R(0.05, 0.95) * w; K.push([X, y + 1, X + j(3), y + h * R(0.4, 0.8), X + j(6), y + h]); } Quill.lines(c, K, 0.8, rgbaOf(ink, 0.7), { wob: 0.4, seed }); });
    Quill.ink(c, P, o.w || clamp(h * 0.1, 0.9, 1.7), ink, { seed, wob: 0.25 });
  },

  // ---------- lumps of steam, smoke, ash, snow
  TONES: {
    steam: { lite: '#fdf9ec', mid: '#e4e6e0', dark: '#b6c0c4', ink: '#59656c' }, smoke: { lite: '#d8cdbf', mid: '#a99c93', dark: '#71676a', ink: '#352c31' },
    ash: { lite: '#8d6f64', mid: '#5b4448', dark: '#352832', ink: '#1a121b' }, fire: { lite: '#ffe9a8', mid: '#f2a045', dark: '#b8452a', ink: '#5a1c14' },
    snow: { lite: '#fffdf4', mid: '#e6edf0', dark: '#b2c4d3', ink: '#50667c' }, dust: { lite: '#efdcb8', mid: '#cdb088', dark: '#9a7d5f', ink: '#4e3a2b' }, night: { lite: '#cfd9e6', mid: '#8fa0ba', dark: '#54658a', ink: '#1c2744' },
  },
  puff(x, y, r, i, tone = 'steam', a = 1, turn = 0) {
    if (a <= 0.01 || r < 0.6) return; const n = ((i % 5) + 5) % 5, sp = this.pic('puff' + tone + n, 84, 76, 42, 40, c => { const R = Brush.rng(n * 19 + 3), L = [[0, 0, 15]], m = 4 + n % 2; for (let k = 0; k < m; k++) { const b = k / m * 6.283 + R(-0.4, 0.4); L.push([Math.cos(b) * R(11, 17), Math.sin(b) * R(8, 13), R(8, 12.5)]); } QB.billow(c, L, W4.TONES[tone], n + 2); }, 1.6), s = r / 30, g = ctx.globalAlpha;
    ctx.save(); ctx.translate(x, y); if (turn) ctx.rotate(turn); ctx.scale(n & 1 ? -s : s, s); ctx.globalAlpha = g * a; ctx.drawImage(sp, -42, -40, 84, 76); ctx.restore();
  },
  FIRE: ['#4a1c12', '#c9572a', '#e8983c', '#fbd77c', '#fff6d8'],
  flame(x, y, s, seed = 0, K = this.FIRE) {
    const t = reduceMotion ? 0.4 : G.clock, lick = (w, h, dx, col, i) => { const b = Math.sin(t * 7.3 + seed * 1.7 + i * 2) * 3.4, k = Math.sin(t * 5.1 + seed + i * 3) * 2.4, f = 0.9 + 0.1 * Math.sin(t * 11 + i + seed); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(dx - w * 0.5, 0); ctx.bezierCurveTo(dx - w * 1.25, -h * 0.32, dx - w * 0.3 + k, -h * 0.55, dx + b, -h * f); ctx.bezierCurveTo(dx + w * 0.42 + k, -h * 0.56, dx + w * 1.25, -h * 0.3, dx + w * 0.5, 0); ctx.closePath(); ctx.fill(); };
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); lick(9.6, 35, 0, K[0], 0); lick(5.4, 22, -6, K[0], 1); lick(5.2, 19.6, 6.6, K[0], 2); lick(8.4, 32.6, 0, K[1], 0); lick(4.4, 19.6, -6, K[1], 1); lick(4.2, 17.2, 6.6, K[1], 2); lick(6, 24, 0.4, K[2], 0); lick(2.6, 11.6, -5.4, K[2], 1); lick(3.9, 15.4, 0.3, K[3], 0); lick(2, 8, 0.2, K[4], 0);
    ctx.fillStyle = K[2]; for (let i = 0; i < 4; i++) { const u = (t * 0.62 + i * 0.27 + seed * 0.13) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(Math.sin(u * 6 + i * 2.4 + seed) * 7, -20 - u * 34, 1.1 - u * 0.4, 0, 6.3); ctx.fill(); } ctx.restore();
  },

  // ---------- the crowd
  KINDS: { jungle: ['monkey', 'toucan', 'iguana', 'sloth', 'jaguar', 'macaw', 'coati', 'frog'], snow: ['penguin', 'hare', 'fox', 'owl', 'bear', 'moose', 'husky', 'badger'], beach: ['otter', 'pelican', 'turtle', 'gull', 'crab', 'seal', 'flamingo', 'raccoon'] },
  beast(kind, team, up) { return this.pic('beast' + kind + team + (up ? 1 : 0), 92, 104, 46, 86, c => { c.lineCap = c.lineJoin = 'round'; W4Beasts.whole(c, kind, team, up); }, 1.7); },
};
Quill.pens(W4, ['tube', 'rope', 'slab']);

// how the animals are drawn: a head looking a little to the right at (0, -36), about 30 wide; shoulders at -20, waist at 0
const W4Beasts = {
  // coat: [mid, light, dark], belly, what it wears (cap, scarf, vest, band, bow)
  SPEC: {
    monkey: { coat: ['#7d5338', '#ab7d54', '#4a2e22'], belly: '#dcb88c', wear: 'vest' }, toucan: { coat: ['#34343c', '#5c5e68', '#1c1b22'], belly: '#f3ead6', wear: 'scarf', wing: 1 }, iguana: { coat: ['#6f8f45', '#a3b765', '#42592f'], belly: '#d3cc8d', wear: 'sash' }, sloth: { coat: ['#94806a', '#bda98c', '#5f4e40'], belly: '#cdbb9d', wear: 'scarf', fur: 1 },
    jaguar: { coat: ['#cf9a4c', '#ecc77e', '#8a5a2a'], belly: '#f3e6c8', wear: 'sash', spots: 1 }, macaw: { coat: ['#b83a2c', '#dc7044', '#74211f'], belly: '#cf5a34', wear: 'band', wing: 2 }, coati: { coat: ['#a0683c', '#c99160', '#653e26'], belly: '#e2c69a', wear: 'vest' }, frog: { coat: ['#5f9a50', '#9cc268', '#35603a'], belly: '#e6dfa0', wear: 'scarf' },
    penguin: { coat: ['#3b4150', '#666f80', '#1f232e'], belly: '#f6f0e0', wear: 'scarf', wing: 1 }, hare: { coat: ['#e9e4d8', '#fdfaf0', '#b0aca8'], belly: '#fbf7ea', wear: 'scarf' }, fox: { coat: ['#c4683a', '#e39a5e', '#803c22'], belly: '#f4e8d0', wear: 'scarf', fur: 1 }, owl: { coat: ['#93785a', '#c0a680', '#5b4635'], belly: '#e2d3b0', wear: 'cap', wing: 1 },
    bear: { coat: ['#7a563c', '#a37a55', '#4b3325'], belly: '#a37a55', wear: 'cap', fur: 1, wide: 3 }, moose: { coat: ['#6d5140', '#947259', '#42302a'], belly: '#8f7058', wear: 'scarf', wide: 2 }, husky: { coat: ['#6f7a88', '#a4aeb8', '#3f4756'], belly: '#f4f0e4', wear: 'cap', fur: 1 }, badger: { coat: ['#5a5a60', '#8b8a8c', '#2c2b31'], belly: '#3a383d', wear: 'scarf', fur: 1 },
    otter: { coat: ['#7e5c43', '#a98662', '#4c3529'], belly: '#d5bd98', wear: 'band' }, pelican: { coat: ['#ece4d2', '#fffaec', '#b4aa9e'], belly: '#fbf5e4', wear: 'cap', wing: 1 }, turtle: { coat: ['#7c9a5c', '#aebf7c', '#4c6440'], belly: '#dccb92', wear: 'cap', shell: 1 }, gull: { coat: ['#e9e6dd', '#fffdf4', '#a9adb2'], belly: '#fbf8ee', wear: 'scarf', wing: 1 },
    crab: { coat: ['#c9502f', '#e88a58', '#81281d'], belly: '#eec08c', wear: 'band' }, seal: { coat: ['#8a8f98', '#b8bcc0', '#555b68'], belly: '#d8d6cc', wear: 'scarf' }, flamingo: { coat: ['#db8a86', '#f3b9a8', '#a2545c'], belly: '#eeaaa0', wear: 'bow', wing: 1 }, raccoon: { coat: ['#8a837c', '#b5ada2', '#524c4a'], belly: '#d9d0c0', wear: 'band', fur: 1 },
  },
  whole(c, kind, team, up) {
    const S = this.SPEC[kind], T4 = W4_TEAM[team], [m, l, d] = S.coat, ink = hexOf(Quill.inkOf(m)), w = 14 + (S.wide || 0), sd = kind.length * 7 + kind.charCodeAt(0), K = { S, T4, m, l, d, ink, up, sd };
    if (kind === 'crab') return this.crab(c, K);
    if (S.shell) { const P = W4.loop([-20, 14, -21, -6, -13, -22, 0, -26, 13, -22, 21, -6, 20, 14]); Quill.form(c, P, '#8a6a44', { seed: sd, w: 1.5 }); Quill.lines(c, [[-20, -4, -13, -8], [20, -4, 13, -8], [-13, -20, -8, -14], [13, -20, 8, -14]], 1, ink, {}); }
    if (up) this.flag(c, 25, -44, team);
    for (const s of [-1, 1]) if (up) this.arm(c, s, K);
    // shoulders and chest
    let P = W4.loop([-w, 16, -w - 0.6, 0, -w + 2.4, -13, -7, -20, 7, -20, w - 2.4, -13, w + 0.6, 0, w, 16]); if (S.fur) P = Quill.shaggy(P, 5, 2.4, sd, 0.5); Quill.form(c, P, m, { seed: sd, w: 1.4, ang: 1.3, mark: () => { const B = W4.loop([-7.4, 16, -7, -4, 0, -13, 7.4, -4, 8, 16]); Quill.fill(c, B, S.belly); Quill.dabs(c, [-8, -12, 16, 28], [qMix(S.belly, '#fff6dc', 0.4), qMix(S.belly, d, 0.35)], 12, { size: [6, 14], ang: 1.4, a: 0.4, seed: sd }); if (S.spots) this.rosettes(c, [-w, -14, w * 2, 28], d, sd); if (S.fur) Quill.fur(c, [-w, -20, w * 2, 36], [l, d], 34, () => 1.6, { l0: 3, l1: 7, w: 0.8, a: 0.55, seed: sd }); } });
    this.wear(c, S.wear, T4, w, sd); for (const s of [-1, 1]) if (!up) this.arm(c, s, K);
    c.save(); c.translate(0, up ? -37.5 : -36); if (up) c.rotate(-0.06); this[kind](c, K); c.restore();
  },
  flag(c, x, y, team) {
    const [m, l, d, dd] = W4_TEAM[team]; Quill.line(c, [x - 5, 6 + y * 0.2, x + 1, y - 26], 2.6, W4.ink, { a: 0, b: 0, wob: 0.1 }); Quill.line(c, [x - 5, 6 + y * 0.2, x + 1, y - 26], 1.4, '#a77d50', { a: 0, b: 0, wob: 0.1 });
    const P = Quill.path(g => { g.moveTo(x + 1, y - 26); g.bezierCurveTo(x - 6, y - 30, x - 13, y - 20, x - 24, y - 24); g.lineTo(x - 19, y - 17); g.lineTo(x - 23, y - 10); g.bezierCurveTo(x - 13, y - 7, x - 7, y - 16, x - 1.4, y - 12); g.closePath(); }); Quill.fill(c, P, m); W4.inside(c, P, () => { Quill.dabs(c, [x - 24, y - 30, 26, 22], [l, d, m], 12, { size: [7, 18], a: 0.4, seed: 3 }); c.fillStyle = rgbaOf(l, 0.95); c.beginPath(); if (team) { c.arc(x - 10, y - 18.6, 4.2, 0.8, 5.5); c.quadraticCurveTo(x - 11, y - 18.6, x - 7, y - 15.6); } else { c.arc(x - 10, y - 18.6, 3, 0, 6.3); for (let i = 0; i < 8; i++) { const a = i * 0.785; c.moveTo(x - 10 + Math.cos(a - 0.25) * 3.6, y - 18.6 + Math.sin(a - 0.25) * 3.6); c.lineTo(x - 10 + Math.cos(a) * 5.8, y - 18.6 + Math.sin(a) * 5.8); c.lineTo(x - 10 + Math.cos(a + 0.25) * 3.6, y - 18.6 + Math.sin(a + 0.25) * 3.6); } } c.fill(); }); Quill.ink(c, P, 1.1, dd, { seed: 3 + team, wob: 0.15 });
  },
  arm(c, s, K) {
    const { S, m, l, d, up, sd } = K; if (S.wing) { const q = up ? [s * 11, -14, s * 20, -24, s * 25, -40] : [s * 12, -14, s * 17, -2, s * 13, 12], cols = S.wing === 2 ? ['#d9a23c', '#3f6f9a'] : [m, d]; const P = up ? W4.loop([s * 10, -17, s * 17, -28, s * 25, -45, s * 27, -36, s * 25, -24, s * 20, -13, s * 12, -6]) : W4.loop([s * 9, -17, s * 16, -13, s * 18.6, 0, s * 16, 14, s * 11, 10, s * 9, -4]); Quill.form(c, P, m, { seed: sd + s, w: 1.3, ang: up ? -1.1 * s : 1.5, mark: () => { const F = []; for (let i = 0; i < 5; i++) F.push(up ? [s * (13 + i * 2), -9 - i * 5, s * (19 + i * 1.6), -17 - i * 6] : [s * (9 + i * 1.8), 2 + i * 1.4, s * (10 + i * 1.6), 14]); c.save(); c.globalAlpha = 0.75; if (S.wing === 2) { c.fillStyle = cols[0]; c.fillRect(s > 0 ? 8 : -30, up ? -26 : -4, 22, 6); c.fillStyle = cols[1]; c.fillRect(s > 0 ? 8 : -30, up ? -50 : 2, 22, up ? 24 : 16); } c.restore(); Quill.lines(c, F, 1, rgbaOf(W4.ink, 0.7), { a: 0.1, b: 0.4 }); } }); return; }
    const q = up ? [s * 11, -13, s * 20, -21, s * 21, -40 + (s < 0 ? 4 : 0)] : [s * 12, -13, s * 18, -2, s * 9, 7]; W4.tube(c, q, 8.6, 6, m, { seed: sd + s, w: 1.3 }); const e = q.slice(-2), H = Quill.path(g => g.ellipse(e[0], e[1] - (up ? 2 : 0), 4.2, 3.8, 0, 0, 6.3)); Quill.form(c, H, S.wear === 'vest' || S.fur ? d : l, { seed: sd, w: 1.1, cross: false }); if (up) Quill.lines(c, [[e[0] - 1.6, e[1] - 5.4, e[0] - 1.4, e[1] - 2.6], [e[0] + 1, e[1] - 5.6, e[0] + 1, e[1] - 2.8]], 0.7, W4.ink, { a: 0, b: 0 });
  },
  wear(c, kind, T4, w, sd) {
    const [m, l, d, dd] = T4; if (kind === 'vest') { for (const s of [-1, 1]) { const P = Quill.path(g => { g.moveTo(s * 4, -20); g.quadraticCurveTo(s * 5, -4, s * 5.6, 16); g.lineTo(s * (w + 0.4), 16); g.quadraticCurveTo(s * (w + 1), -4, s * (w - 2), -14); g.lineTo(s * 8, -20.5); g.closePath(); }); Quill.form(c, P, m, { seed: sd + s, w: 1.2, ang: 1.5, mark: () => { c.fillStyle = l; c.fillRect(-20, 7, 40, 1.6); c.fillRect(-20, 10, 40, 0.8); const Z = []; for (let i = -6; i < 6; i++) Z.push([i * 4, 6, i * 4 + 2, 3, i * 4 + 4, 6]); Quill.lines(c, Z, 0.8, l, { a: 0, b: 0, wob: 0 }); } }); } return; }
    if (kind === 'sash') { const P = Quill.path(g => { g.moveTo(-w - 0.4, -11); g.lineTo(-w + 6, -17); g.quadraticCurveTo(2, -4, w + 0.6, 5); g.lineTo(w + 0.4, 13); g.quadraticCurveTo(0, 5, -w - 0.4, -11); g.closePath(); }); Quill.form(c, P, m, { seed: sd, w: 1.2, ang: 0.6, mark: () => Quill.lines(c, [[-w, -8, 2, 1, w + 1, 10], [-w + 4, -15, 4, -3.4, w + 1, 6.6]], 1, l, { a: 0, b: 0, smooth: true, wob: 0.1 }) }); return; }
    if (kind === 'bow') { for (const s of [-1, 1]) Quill.form(c, W4.loop([0, -17, s * 6, -21.5, s * 9.5, -19, s * 9, -12.6, s * 6, -11.6]), m, { seed: sd + s, w: 1.1 }); Quill.form(c, Quill.path(g => g.ellipse(0, -16.6, 2.4, 2.9, 0, 0, 6.3)), l, { w: 1 }); return; }
    if (kind === 'band' || kind === 'cap') { for (let i = -3; i <= 3; i++) QB.ball(c, i * 3.4, -14.6 + Math.cos(i * 0.42) * 3.4 - 2, i ? 1.9 : 2.6, i & 1 ? l : m, i + 5); return; }
    // a knitted scarf, one end over the shoulder
    const A = Quill.path(g => { g.moveTo(4, -17); g.quadraticCurveTo(10, -10, 9.4, 4); g.lineTo(3.4, 5); g.quadraticCurveTo(4, -8, -1, -14); g.closePath(); }), B = W4.loop([-11.4, -19, -6, -14.4, 2, -12.6, 10.4, -16, 11.6, -20.4, 5, -22, -5, -22, -10.6, -22.4]); for (const [P, k] of [[A, 0], [B, 1]]) Quill.form(c, P, m, { seed: sd + k, w: 1.2, ang: k ? 0.1 : 1.5, mark: () => { const L = []; for (let i = -4; i < 5; i++) L.push(k ? [i * 3.4, -24, i * 3.4 + 1.6, -11] : [0, -14 + i * 4.4 + 8, 12, -13 + i * 4.4 + 8]); Quill.lines(c, L, k ? 1.7 : 2, l, { a: 0, b: 0, wob: 0.1 }); Quill.lines(c, L.map(q => q.map((v, i) => v + (i & 1 ? 0 : 1.7))), 0.6, rgbaOf(dd, 0.6), { a: 0, b: 0, wob: 0 }); } }); Quill.lines(c, [[4, 4.8, 3.8, 7.6], [6, 4.6, 6.2, 7.6], [8.4, 4, 8.8, 7]], 1, m, { a: 0, b: 0 });
  },
  rosettes(c, [x, y, w, h], d, sd) { const R = Brush.rng(sd); for (let i = 0; i < w * h / 34; i++) { const X = x + R() * w, Y = y + R() * h, r = R(1, 1.9); c.strokeStyle = d; c.lineWidth = 1; c.beginPath(); c.arc(X, Y, r, R(0, 6), R(7, 10)); c.stroke(); } },
  eye(c, x, y, r, col = '#241a18', lid) { c.fillStyle = '#1c1414'; c.beginPath(); c.ellipse(x, y, r, r * 1.12, 0, 0, 6.3); c.fill(); if (col !== '#241a18') { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r * 0.78, r * 0.9, 0, 0, 6.3); c.fill(); c.fillStyle = '#1c1414'; c.beginPath(); c.ellipse(x + r * 0.15, y, r * 0.42, r * 0.56, 0, 0, 6.3); c.fill(); } c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(x + r * 0.34, y - r * 0.4, r * 0.3, 0, 6.3); c.fill(); if (lid !== 0) Quill.line(c, [x - r * 1.3, y - r * 0.5, x, y - r * 1.45, x + r * 1.35, y - r * 0.4], 0.9, W4.ink, { smooth: true, wob: 0 }); },
  mouth(c, x, y, w, up, ink) { if (up) { const P = Quill.path(g => { g.moveTo(x - w, y - 1); g.quadraticCurveTo(x, y + 0.6, x + w, y - 1.4); g.quadraticCurveTo(x + w * 0.5, y + w * 1.3, x - w * 0.1, y + w * 1.2); g.quadraticCurveTo(x - w * 0.8, y + w, x - w, y - 1); g.closePath(); }); Quill.fill(c, P, '#5a1f22'); W4.inside(c, P, () => { c.fillStyle = '#c8635a'; c.beginPath(); c.ellipse(x + w * 0.1, y + w * 1.15, w * 0.7, w * 0.5, 0, 0, 6.3); c.fill(); }); Quill.ink(c, P, 0.9, ink, { wob: 0.1 }); } else Quill.line(c, [x - w, y - 0.6, x, y + 1.2, x + w, y - 1.2], 1, ink, { smooth: true, wob: 0.1 }); },
  // a furry head: outline points, with the hairs that follow it
  mask(c, q, K, o = {}) { let P = W4.loop(q); if (K.S.fur) P = Quill.shaggy(P, 4.6, o.out || 2, K.sd, 0.45); Quill.form(c, P, o.col || K.m, { seed: K.sd, w: 1.4, ang: o.ang || 1.2, mark: () => { if (K.S.fur || o.hair) Quill.fur(c, P.box(), [K.l, K.d], 46, o.dir || ((x, y) => Math.atan2(y - 2, x) + 0.25), { l0: 3, l1: 6.5, w: 0.75, a: 0.5, seed: K.sd }); if (o.mark) o.mark(); } }); return P; },
  ear(c, x, y, r, col, inner, sd, sy = 1) { Quill.form(c, Quill.path(g => g.ellipse(x, y, r, r * sy, 0, 0, 6.3)), col, { seed: sd, w: 1.2, cross: false }); Quill.fill(c, Quill.path(g => g.ellipse(x + 0.4, y + 0.6, r * 0.55, r * 0.6 * sy, 0, 0, 6.3)), inner); },
  // (each with its head at 0, 0, looking right)
  monkey(c, K) {
    this.ear(c, -14, 1, 5.6, K.m, '#dcb088', 3); this.ear(c, 14.4, 0, 4.8, K.m, '#dcb088', 4); this.mask(c, [-13, 3, -12, -9, 0, -15, 12, -10, 13.6, 2, 9, 12, -1, 15, -10, 11], K, { hair: 1 });
    Quill.form(c, W4.loop([-8, -3, -4, -9.6, 2, -6.4, 8, -9.6, 12, -3, 11, 5, 13, 9, 8, 14, 0, 14.4, -5.6, 9.4, -6.6, 4]), '#e3bd92', { seed: 5, w: 0.9, shade: 0.35, cross: false }); this.eye(c, -1.6, -1.6, 2, '#241a18'); this.eye(c, 7.4, -2, 2, '#241a18'); Quill.lines(c, [[1.8, 5, 2.8, 5.8], [5.6, 5, 4.8, 5.8]], 1.1, K.ink, {}); this.mouth(c, 3.6, 9, 5, K.up, K.ink); Quill.lines(c, [[-3, -14.4, -4.6, -19], [0, -15, 0.6, -20], [3, -14, 5, -17.6]], 1.6, K.d, { a: 0, b: 0.8 });
  },
  toucan(c, K) {
    this.mask(c, [-12, 4, -12, -8, -3, -14, 8, -12, 12, -3, 9, 9, 0, 14, -9, 12], K); Quill.fill(c, W4.loop([-6, 14, -8, 5, -1, 0, 8, 0, 9.4, 8, 4, 14.4]), K.S.belly); Quill.fill(c, Quill.path(g => g.ellipse(4, -5, 4.4, 4.2, 0, 0, 6.3)), '#7fb0b4'); this.eye(c, 4.4, -5, 2.2);
    const o = K.up ? 3.4 : 0, up = W4.loop([7, -9, 16, -12.4, 27, -8, 31, 2, 27, 1.6, 17, -1, 8, 0]), lo = W4.loop([8, 0.6 + o * 0.2, 17, 0.4 + o, 26, 3 + o, 20, 6 + o * 1.3, 10, 6 + o * 0.6]); Quill.form(c, lo, '#d98a34', { seed: 6, w: 1.1 }); Quill.form(c, up, '#e6a03c', { seed: 4, w: 1.3, ang: 0.2, mark: () => { c.fillStyle = '#3a2420'; c.beginPath(); c.ellipse(31, 1, 6, 9, 0.3, 0, 6.3); c.fill(); c.fillStyle = rgbaOf('#c8502f', 0.6); c.fillRect(6, -13, 8, 16); } }); Quill.lines(c, [[13, -10.4, 13.6, -1.6], [18, -11, 18.6, -0.6], [23, -9.4, 23, 0.6]], 0.8, rgbaOf(K.ink, 0.5), { wob: 0.2 });
  },
  iguana(c, K) {
    const S = []; for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.27, r = 12.6; S.push(Quill.path(g => { g.moveTo(Math.cos(a - 0.11) * r, Math.sin(a - 0.11) * r); g.lineTo(Math.cos(a - 0.1) * (r + 8), Math.sin(a - 0.1) * (r + 8)); g.lineTo(Math.cos(a + 0.13) * r, Math.sin(a + 0.13) * r); g.closePath(); })); } for (const P of S) { Quill.fill(c, P, '#d2a04a'); Quill.ink(c, P, 0.9, K.ink, { wob: 0.1 }); }
    this.mask(c, [-12, 5, -12.6, -6, -4, -13, 6, -11.6, 15, -6, 21, 0, 20, 5, 12, 8, 4, 10, -6, 12], K, { ang: 0.2, mark: () => { const R = Brush.rng(8); for (let i = 0; i < 60; i++) { const x = R(-13, 20), y = R(-13, 11); c.strokeStyle = rgbaOf(i % 3 ? K.d : K.l, 0.6); c.lineWidth = 0.6; c.beginPath(); c.arc(x, y, 1.3, 0.4, 3.4); c.stroke(); } } }); Quill.form(c, W4.loop([-4, 10, 4, 9, 9, 8, 6, 15, 1, 20, -4, 16]), '#d9a75a', { seed: 3, w: 1.1 }); this.eye(c, 5, -4.6, 2.9, '#d98a2c'); Quill.lines(c, [[18.4, -1.6, 19.2, -0.8]], 1.2, K.ink, {}); if (K.up) this.mouth(c, 14, 4, 5, 1, K.ink); else Quill.line(c, [20.4, 2.6, 12, 4, 3, 2.6], 1.1, K.ink, { smooth: true, wob: 0.1 }); QB.ball(c, -7, 4, 2.6, '#c9b46a', 3);
  },
  sloth(c, K) {
    this.mask(c, [-15, 4, -14, -9, 0, -16, 14, -10, 15.4, 4, 9, 14, -2, 16.4, -11, 13], K, { out: 3 }); Quill.form(c, W4.loop([-9, -1, -5, -9, 3, -10.4, 11, -7, 13, 2, 9, 10, 1, 12.4, -6, 8.4]), '#e6d6b6', { seed: 2, w: 0.8, shade: 0.35, cross: false }); for (const [x, s] of [[-3, -1], [8.4, 1]]) { c.save(); c.translate(x, -0.6); c.rotate(s * 0.55); Quill.fill(c, Quill.path(g => g.ellipse(0, 0, 5, 2.7, 0, 0, 6.3)), '#5a4638'); c.restore(); this.eye(c, x + 0.4, -1.2, 1.6, '#241a18', 0); } Quill.fill(c, W4.loop([0, 2.4, 3, 1.6, 6, 2.4, 3.2, 5.4]), '#3a2a26'); this.mouth(c, 3.2, 7.4, 4.6, K.up, K.ink);
  },
  jaguar(c, K) {
    this.ear(c, -10, -12, 4.6, K.m, '#3a2a26', 3); this.ear(c, 9, -12.4, 4.2, K.m, '#3a2a26', 4); this.mask(c, [-14, 2, -12, -9, -1, -13.6, 11, -10, 14, 0, 11, 10, 2, 14, -9, 11], K, { mark: () => this.rosettes(c, [-14, -14, 28, 14], K.d, 9) }); Quill.form(c, W4.loop([-3, 4, 4, 1.4, 11, 4, 13, 9, 7, 13.4, 0, 13, -4.4, 9]), '#f6ecd4', { seed: 4, w: 0.8, shade: 0.3, cross: false }); this.eye(c, -2.6, -2.4, 2.4, '#b8a03a'); this.eye(c, 8.2, -2.8, 2.3, '#b8a03a'); Quill.fill(c, W4.loop([1.4, 2.6, 4.4, 1.6, 7.6, 2.4, 4.8, 5.6]), '#b8605a'); this.mouth(c, 5, 8, 4, K.up, K.ink); const W2 = []; for (let i = 0; i < 3; i++) W2.push([9, 6.6 + i * 1.6, 18, 4.4 + i * 3], [0, 7 + i * 1.6, -9, 5 + i * 3]); Quill.lines(c, W2, 0.6, '#fff8e6', { a: 0, b: 0.7 }); Quill.lines(c, [[-7, -9, -4.6, -6], [-3, -11.4, -1.6, -7.6], [3, -12, 3.2, -8], [8, -11, 6.6, -7.4]], 1.4, K.d, { a: 0, b: 0.6 });
  },
  macaw(c, K) {
    this.mask(c, [-12, 5, -12, -7, -4, -14, 6, -13, 12, -5, 10, 8, 1, 14, -9, 12], K); const W3 = W4.loop([-3, -6, 5, -9, 10, -4, 9, 5, 3, 8, -3, 3]); Quill.form(c, W3, '#f3e9d6', { seed: 2, w: 0.8, shade: 0.25, cross: false }); Quill.lines(c, [[-1, 0, 5, -1.4], [-0.4, 2.4, 5.4, 1.4], [0.6, 5, 6, 4]], 0.8, '#7a2a28', { wob: 0.1 }); this.eye(c, 3, -4.6, 2.2, '#e2c25c'); const o = K.up ? 3 : 0; Quill.form(c, W4.loop([8, 5 + o, 12, 5 + o, 13, 9 + o, 9, 11 + o]), '#4a4244', { seed: 3, w: 1 }); Quill.form(c, W4.loop([7, -6, 14, -8, 20, -3, 20.6, 5, 18, 10, 16.6, 4, 9, 4]), '#e8dcc4', { seed: 6, w: 1.3, mark: () => { c.fillStyle = '#3f3638'; c.beginPath(); c.ellipse(19, 8, 4.4, 6, 0, 0, 6.3); c.fill(); } }); Quill.lines(c, [[-6, -13, -10, -18], [-2, -14, -4, -20], [2, -14, 2.4, -19]], 1.8, K.l, { a: 0, b: 0.7 });
  },
  coati(c, K) {
    this.ear(c, -9, -11, 4.4, K.m, '#e2c69a', 3); this.ear(c, 5, -13, 3.8, K.m, '#e2c69a', 4); this.mask(c, [-13, 3, -11, -9, -1, -13, 8, -9.6, 14, -3, 23, -1, 25, 3, 21, 6, 12, 7.4, 4, 12, -7, 12], K, { hair: 1 }); Quill.fill(c, W4.loop([8, 0, 16, 0.4, 24, 1, 20, 5.4, 10, 6]), '#e9d6b4'); Quill.fill(c, W4.loop([-3, -3, 4, -7.4, 9, -4, 6, 0.4, -1, 1.4]), '#523222'); for (const [x, y] of [[-3.4, 3.6], [1.6, -9.6]]) Quill.fill(c, Quill.path(g => g.ellipse(x, y, 2.4, 1.6, 0, 0, 6.3)), '#f0dfbe'); this.eye(c, 3.6, -3.4, 2); QB.ball(c, 24, 0.8, 2.4, '#3a2a28', 2); if (K.up) this.mouth(c, 15, 5.4, 4.4, 1, K.ink); else Quill.line(c, [22, 5, 15, 6.6, 9, 5.6], 1, K.ink, { smooth: true, wob: 0.1 });
  },
  frog(c, K) {
    for (const x of [-7.4, 7.4]) Quill.form(c, Quill.path(g => g.arc(x, -9, 5.6, 0, 6.3)), K.m, { seed: 3, w: 1.2, cross: false }); this.mask(c, [-16, 3, -13, -6, -4, -9.6, 5, -9.6, 14, -6, 17, 3, 11, 11, 0, 13.4, -11, 11], K, { ang: 0.1, mark: () => { const R = Brush.rng(5); for (let i = 0; i < 16; i++) { c.fillStyle = rgbaOf(i & 1 ? K.d : K.l, 0.6); c.beginPath(); c.ellipse(R(-15, 15), R(-9, 2), R(0.8, 2), R(0.7, 1.4), 0, 0, 6.3); c.fill(); } c.fillStyle = rgbaOf('#efe6b0', 0.8); c.beginPath(); c.ellipse(1, 13, 14, 6, 0, 0, 6.3); c.fill(); } }); for (const x of [-7, 8]) this.eye(c, x, -9.4, 3.2, '#d9a43a'); Quill.lines(c, [[-0.4, -2, 0, -1.2], [3, -2, 2.8, -1.2]], 1, K.ink, {}); if (K.up) this.mouth(c, 1, 4, 10, 1, K.ink); else Quill.line(c, [-14, 2, -6, 6, 3, 6.6, 15, 2], 1.2, K.ink, { smooth: true, wob: 0.1 });
  },
  penguin(c, K) {
    this.mask(c, [-13, 4, -12, -9, 0, -15, 12, -10, 13, 3, 8, 13, -8, 13], K); Quill.form(c, W4.loop([-7, -2, -3, -8, 2, -5, 8, -8.4, 12, -2, 9.6, 8, 2, 12, -6, 8]), '#f7f1e2', { seed: 2, w: 0.7, shade: 0.28, cross: false }); this.eye(c, -1.6, -2, 2); this.eye(c, 7.6, -2.4, 2); const o = K.up ? 3 : 0; if (o) Quill.form(c, W4.loop([0, 4, 5, 5, 10, 4, 5.6, 9.4]), '#b8602c', { w: 0.9 }); Quill.form(c, W4.loop([-1, 1.6, 4, 0, 14, 2.6, 5, 5]), '#e29a3c', { seed: 3, w: 1.1, cross: false }); Quill.lines(c, [[-2, -14.6, -4, -18.6], [1, -15, 1.4, -19]], 1.4, K.d, { a: 0, b: 0.7 });
  },
  hare(c, K) {
    for (const [x, a, k] of [[-5, -0.28, 0], [5.4, 0.2, 1]]) { c.save(); c.translate(x, -10); c.rotate(a + (K.up ? a * 0.6 : 0)); Quill.form(c, W4.loop([-3.6, 2, -4.4, -10, -1, -23, 2.4, -20, 4, -8, 3, 2]), K.m, { seed: 3 + k, w: 1.2 }); Quill.fill(c, W4.loop([-1.6, 0, -2, -9, 0, -18, 1.6, -8, 1.4, 0]), '#e0b3a4'); Quill.fill(c, W4.loop([-3, -15, -1, -23.6, 2, -20.6, 1.4, -17]), '#4a4244'); c.restore(); }
    this.mask(c, [-12, 4, -11.4, -7, -1, -13, 10, -9.6, 14, 1, 11, 10, 2, 14, -8, 11.6], K, { hair: 1 }); this.eye(c, -1.4, -2.4, 2.3); this.eye(c, 8.4, -2.8, 2.2); Quill.fill(c, W4.loop([4, 2.6, 6.4, 1.8, 8.8, 2.6, 6.4, 4.8]), '#c97f76'); this.mouth(c, 6.2, 6.4, 3.4, K.up, K.ink); c.fillStyle = '#fffdf4'; c.fillRect(5, 6.8, 1.5, 2.6); c.fillRect(6.8, 6.7, 1.5, 2.6); Quill.lines(c, [[10, 5, 18, 3], [10, 6.4, 18, 7], [1, 6, -7, 5], [1, 7.4, -7, 9]], 0.55, rgbaOf(K.ink, 0.6), { a: 0, b: 0.6 });
  },
  fox(c, K) {
    for (const [x, k] of [[-9, 0], [8, 1]]) { const P = Quill.path(g => { g.moveTo(x - 5.4, -6); g.quadraticCurveTo(x - 5, -15, x - (k ? -1 : 2), -21); g.quadraticCurveTo(x + 4.6, -14, x + 5.4, -7); g.closePath(); }); Quill.form(c, P, K.m, { seed: 3 + k, w: 1.2 }); Quill.fill(c, Quill.path(g => { g.moveTo(x - 2.4, -8); g.lineTo(x - (k ? -1 : 1.4), -16); g.lineTo(x + 2.8, -8.6); g.closePath(); }), '#3a2a28'); }
    this.mask(c, [-15, 2, -11, -8, 0, -12, 11, -8.6, 14.6, 0, 20, 5, 19, 8.6, 9, 11, 0, 13.4, -10, 11], K); Quill.fill(c, W4.loop([-9, 11, -7, 3, 1, 3.4, 8, 1.6, 19, 6, 17, 9, 8, 11, 0, 13.6]), '#f6ecd8'); this.eye(c, -1, -1.6, 2, '#c08a34'); this.eye(c, 9, -2, 2, '#c08a34'); QB.ball(c, 19.4, 5, 2.2, '#2c2224', 2); if (K.up) this.mouth(c, 11, 8, 4.4, 1, K.ink); else Quill.line(c, [18, 8.4, 11, 9.6, 6, 7.6], 1, K.ink, { smooth: true, wob: 0.1 });
  },
  owl(c, K) {
    for (const s of [-1, 1]) Quill.form(c, Quill.path(g => { g.moveTo(s * 5, -12); g.quadraticCurveTo(s * 10, -14, s * 14, -21); g.quadraticCurveTo(s * 15, -12, s * 12, -5); g.closePath(); }), K.m, { seed: 3, w: 1.1 }); this.mask(c, [-14, 3, -13, -9, 0, -13, 13, -9, 14, 3, 8, 13, -8, 13], K, { mark: () => { const L = []; for (let i = 0; i < 26; i++) { const x = -14 + (i * 37 % 28), y = -13 + (i * 13 % 26); L.push([x - 1.6, y, x, y + 1.8, x + 1.6, y]); } Quill.lines(c, L, 0.8, rgbaOf(K.d, 0.8), { wob: 0 }); } }); for (const x of [-5.4, 6.4]) { Quill.form(c, Quill.path(g => g.arc(x, -1, 6.6, 0, 6.3)), '#ead9b4', { seed: 3, w: 0.8, shade: 0.3, cross: false }); const L = []; for (let i = 0; i < 12; i++) { const a = i * 0.52; L.push([x + Math.cos(a) * 4, -1 + Math.sin(a) * 4, x + Math.cos(a) * 6.2, -1 + Math.sin(a) * 6.2]); } Quill.lines(c, L, 0.6, rgbaOf(K.d, 0.7), {}); this.eye(c, x + 0.4, -1, 3.2, '#dca03a', 0); } if (K.up) Quill.form(c, W4.loop([-1.4, 5, 2.4, 5, 0.6, 10]), '#8a5a2c', { w: 0.8 }); Quill.form(c, W4.loop([-2, 1.4, 0.6, 0, 3.2, 1.4, 0.8, 7.4]), '#c89244', { seed: 3, w: 1, cross: false });
  },
  bear(c, K) {
    this.ear(c, -12, -11, 5.4, K.m, '#a37a55', 3); this.ear(c, 11, -12, 5, K.m, '#a37a55', 4); this.mask(c, [-16, 3, -14, -9, 0, -15, 14, -10, 16, 2, 12, 12, 1, 15.6, -11, 13], K, { out: 2.4 }); Quill.form(c, W4.loop([-4, 4, 4, 0, 12, 3.4, 13, 9, 7, 14, 0, 13.6, -5, 9.6]), '#c9a67c', { seed: 4, w: 0.9, shade: 0.35, cross: false }); this.eye(c, -3.4, -3, 2); this.eye(c, 9, -3.4, 2); Quill.fill(c, W4.loop([1.6, 2.4, 5, 1, 9, 2.4, 5.4, 6]), '#2c2024'); this.mouth(c, 5.4, 9, 4.2, K.up, K.ink);
  },
  moose(c, K) {
    for (const s of [-1, 1]) { const P = W4.loop([s * 6, -11, s * 13, -15, s * 17, -24, s * 20, -17, s * 25, -27, s * 26, -17, s * 31, -21, s * 29, -11, s * 20, -7, s * 11, -8]); Quill.form(c, P, '#cdb48c', { seed: 5, w: 1.3 }); } for (const s of [-1, 1]) this.ear(c, s * 13.6, -5, 4.4, K.m, '#c9a98a', 3, 0.6); this.mask(c, [-10, -2, -9, -11, 0, -14, 9, -11, 11, -3, 13, 6, 13, 13, 4, 17, -5, 14, -7, 6], K, { hair: 1 }); Quill.form(c, W4.loop([-6, 7, 3, 4, 13, 6, 14, 13, 5, 17.4, -5.4, 14.6]), '#a78668', { seed: 3, w: 0.8, cross: false }); this.eye(c, -3, -4, 2); this.eye(c, 7, -4.4, 2); Quill.lines(c, [[-0.4, 8.6, 1, 10], [8.6, 8.4, 7.4, 9.8]], 1.6, K.ink, {}); this.mouth(c, 4, 13, 5, K.up, K.ink);
  },
  husky(c, K) {
    for (const [x, k] of [[-9, 0], [8, 1]]) { const P = Quill.path(g => { g.moveTo(x - 4.6, -7); g.quadraticCurveTo(x - 4, -15, x, -20); g.quadraticCurveTo(x + 4.4, -14, x + 4.8, -7); g.closePath(); }); Quill.form(c, P, K.m, { seed: 3 + k, w: 1.2 }); Quill.fill(c, Quill.path(g => { g.moveTo(x - 1.8, -9); g.lineTo(x + 0.2, -16); g.lineTo(x + 2.4, -9); g.closePath(); }), '#d6a598'); } this.mask(c, [-14, 2, -11, -9, 0, -13, 11, -9, 15, 1, 12, 11, 2, 14.6, -9, 12], K); Quill.form(c, W4.loop([-10, 4, -7, -5, -2, -8.6, 2.4, -3, 7, -8.8, 11, -5, 13, 4, 10, 11, 2, 14, -7, 11.6]), '#f8f3e6', { seed: 4, w: 0.6, shade: 0.25, cross: false }); this.eye(c, -2.6, -2, 2.2, '#7fb4cc'); this.eye(c, 8, -2.4, 2.2, '#7fb4cc'); Quill.fill(c, W4.loop([2, 3, 5, 2, 8, 3, 5, 6]), '#2c2428'); this.mouth(c, 5, 8.4, 4.2, K.up, K.ink); if (K.up) Quill.form(c, W4.loop([3.6, 11, 7, 11, 7.6, 16, 5.4, 18, 3.4, 15.6]), '#cf7570', { w: 0.8 });
  },
  badger(c, K) {
    this.ear(c, -10.6, -10, 3.8, '#f2ecdc', '#3a383d', 3); this.ear(c, 9, -11, 3.6, '#f2ecdc', '#3a383d', 4); this.mask(c, [-14, 3, -11, -8, 0, -12, 10, -9, 15, 0, 21, 4, 20, 8, 10, 11, 1, 14, -10, 12], K, { col: '#f0eadb' }); for (const P of [W4.loop([-9, -9, -4, -9, 1, 0, 10, 5, 4, 7, -5, 3, -10, -3]), W4.loop([5, -11, 9, -9, 13, -1, 17, 3, 11, 1.6, 7, -3])]) Quill.form(c, P, '#34333a', { seed: 3, w: 0.8, cross: false }); this.eye(c, -1.6, -1, 1.8, '#c8a050'); this.eye(c, 10.6, -2, 1.7, '#c8a050'); QB.ball(c, 20.4, 4.4, 2.3, '#2c2224', 2); if (K.up) this.mouth(c, 12, 8, 4.4, 1, K.ink); else Quill.line(c, [19, 8, 12, 9.4, 7, 8], 1, K.ink, { smooth: true, wob: 0.1 });
  },
  otter(c, K) {
    this.ear(c, -12, -8, 3.4, K.m, '#c9a27c', 3); this.ear(c, 11, -9, 3.2, K.m, '#c9a27c', 4); this.mask(c, [-14.6, 3, -12, -9, 0, -13, 12, -9, 15, 2, 11, 11, 1, 14, -10, 12], K, { hair: 1 }); Quill.form(c, W4.loop([-6, 4, 0, 1, 4, 3, 8, 0.8, 13, 4, 13, 9, 7, 13, 1, 13, -5, 10]), '#e3cfae', { seed: 4, w: 0.8, shade: 0.3, cross: false }); this.eye(c, -3, -2.6, 2.1); this.eye(c, 8.6, -3, 2.1); Quill.fill(c, W4.loop([1, 1.6, 4, 0.4, 7, 1.4, 4, 4.4]), '#2c2024'); this.mouth(c, 4, 7.4, 4.6, K.up, K.ink); Quill.lines(c, [[11, 6, 20, 4], [11, 7.6, 20, 8], [-3, 6.4, -13, 5], [-3, 8, -13, 9.4]], 0.6, '#fff8e6', { a: 0, b: 0.6 });
  },
  pelican(c, K) {
    this.mask(c, [-11, 4, -11, -8, -2, -14, 8, -11, 11, -2, 7, 9, -4, 14], K); this.eye(c, 4.4, -4.6, 2, '#d8c05c'); const o = K.up ? 5 : 0; Quill.form(c, W4.loop([5, 1, 18, 3 + o * 0.4, 31, 5 + o, 24, 14 + o, 13, 17 + o * 0.6, 5, 11]), '#e3a35c', { seed: 4, w: 1.2, mark: () => { const L = []; for (let i = 0; i < 6; i++) L.push([8 + i * 3.6, 3, 9 + i * 3, 18]); Quill.lines(c, L, 0.7, rgbaOf('#7a4424', 0.6), { smooth: true }); } }); Quill.form(c, W4.loop([5, -3, 18, -3, 33, 0.6, 34.6, 5, 32, 3.4, 18, 2.6, 5, 2.4]), '#eec070', { seed: 6, w: 1.2 }); Quill.lines(c, [[-6, -12, -11, -15], [-8, -9, -13.6, -10.6], [-3, -14, -6.4, -18.4]], 1.8, '#c9bfae', { a: 0, b: 0.7 });
  },
  turtle(c, K) {
    this.mask(c, [-11, 5, -11, -7, -2, -13, 8, -11, 14, -3, 15, 4, 9, 10, 0, 13, -8, 12], K, { mark: () => { const R = Brush.rng(4); for (let i = 0; i < 13; i++) { c.strokeStyle = rgbaOf(K.d, 0.8); c.lineWidth = 0.9; c.beginPath(); const x = R(-10, 8), y = R(-12, -3); c.ellipse(x, y, R(1.6, 3), R(1.2, 2.2), 0, 0, 6.3); c.stroke(); } } }); this.eye(c, 4.6, -3.4, 2.5, '#8a6a3a'); Quill.lines(c, [[13.4, -1.6, 14, -0.8]], 1.1, K.ink, {}); if (K.up) this.mouth(c, 8, 4, 5.4, 1, K.ink); else Quill.line(c, [15, 3, 8, 5.4, 1, 3.4], 1.1, K.ink, { smooth: true, wob: 0.1 }); this.hat(c, K, 0, -11.4, 1);
  },
  gull(c, K) {
    this.mask(c, [-12, 4, -11, -8, -1, -13, 9, -10, 12, -1, 8, 10, -2, 14, -9, 12], K); this.eye(c, 4.6, -3.4, 2, '#e2c65c'); const o = K.up ? 3 : 0; Quill.form(c, W4.loop([9, 1 + o * 0.6, 17, 2.4 + o, 20, 4 + o, 13, 5.6 + o, 8, 5]), '#d58b34', { seed: 3, w: 1 }); Quill.form(c, W4.loop([9, -4.4, 17, -3.6, 23, 1, 22.6, 5, 20, 2.4, 9, 1.6]), '#e8ab48', { seed: 4, w: 1.2, mark: () => { c.fillStyle = '#c24a34'; c.beginPath(); c.arc(19, 1.6, 1.4, 0, 6.3); c.fill(); } });
  },
  crab(c, K) {
    const { S, m, l, d, ink, up, sd } = K; for (const s of [-1, 1]) { const e = up ? [s * 25, -36] : [s * 25, -10]; W4.tube(c, up ? [s * 14, -10, s * 23, -16, e[0], e[1]] : [s * 14, -4, s * 24, 2, e[0], e[1]], 6, 5, m, { seed: sd + s, w: 1.2 }); c.save(); c.translate(e[0], e[1] - 5); c.scale(s, 1); c.rotate(up ? -0.2 : 0.3); Quill.form(c, W4.loop([-6, 5, -7, -4, -3, -11, 1, -12, -0.6, -5, 4, -11, 8, -6, 6, 3, 1, 7]), m, { seed: sd, w: 1.3 }); c.restore(); }
    for (const s of [-1, 1]) { Quill.line(c, [s * 6, -20, s * 7.4, -32], 4.4, ink, { a: 0, b: 0, wob: 0 }); Quill.line(c, [s * 6, -20, s * 7.4, -32], 2.6, m, { a: 0, b: 0, wob: 0 }); Quill.form(c, Quill.path(g => g.arc(s * 7.4, -34, 4.4, 0, 6.3)), '#f6ecd6', { w: 1, shade: 0.3, cross: false }); this.eye(c, s * 7.4 + 1, -34, 2.3, '#241a18', 0); }
    const P = W4.loop([-21, -2, -18, -16, -6, -22, 6, -22, 18, -16, 21, -2, 15, 12, 0, 16, -15, 12]); Quill.form(c, P, m, { seed: sd, w: 1.5, mark: () => { const R = Brush.rng(4); for (let i = 0; i < 20; i++) { c.fillStyle = rgbaOf(i & 1 ? d : l, 0.6); c.beginPath(); c.ellipse(R(-20, 20), R(-21, -6), R(0.8, 2.2), R(0.7, 1.6), 0, 0, 6.3); c.fill(); } c.fillStyle = rgbaOf(S.belly, 0.75); c.beginPath(); c.ellipse(0, 14, 17, 9, 0, 0, 6.3); c.fill(); } }); this.mouth(c, 1, -6, 7, up, ink); c.save(); c.translate(0, 21); this.wear(c, 'bow', K.T4, 14, sd); c.restore();
  },
  seal(c, K) {
    this.mask(c, [-14, 4, -12, -9, 0, -13.6, 12, -9, 14.6, 2, 11, 11, 1, 14.4, -10, 12], K, { mark: () => { const R = Brush.rng(6); for (let i = 0; i < 18; i++) { c.fillStyle = rgbaOf(K.d, 0.5); c.beginPath(); c.ellipse(R(-13, 12), R(-13, -2), R(0.8, 2), R(0.6, 1.4), 0, 0, 6.3); c.fill(); } } }); Quill.form(c, W4.loop([-5, 5, 1, 2, 5, 3.6, 9, 1.6, 14, 5, 13, 10, 7, 13, 1, 13, -4, 10]), '#d9d8d0', { seed: 4, w: 0.8, shade: 0.3, cross: false }); this.eye(c, -3, -2.4, 2.7); this.eye(c, 9, -2.8, 2.6); Quill.fill(c, W4.loop([2, 2, 5, 0.8, 8, 1.8, 5, 4.6]), '#2c2428'); this.mouth(c, 5, 7.6, 4, K.up, K.ink); Quill.lines(c, [[12, 6, 21, 4], [12, 7.6, 21, 8.4], [-2, 6.4, -12, 5], [-2, 8, -12, 9.6]], 0.6, rgbaOf(K.ink, 0.6), { a: 0, b: 0.6 });
  },
  flamingo(c, K) {
    W4.tube(c, [0, 18, -5, 12, -3, 5, 0, -1], 7, 7, K.m, { seed: 3, w: 1.2 }); this.mask(c, [-9, -2, -7, -11, 1, -14, 8, -11, 10, -4, 6, 2, -3, 4], K); this.eye(c, 3.4, -6.6, 1.9, '#e2c65c'); const o = K.up ? 2.6 : 0; Quill.form(c, W4.loop([7, -1 + o, 12, 0 + o, 16, 6 + o, 12.6, 6 + o, 7, 2.4 + o]), '#e8d8c0', { w: 0.9 }); Quill.form(c, W4.loop([7, -8, 14, -8, 19.6, -2, 19.6, 6, 17, 10, 15.6, 3, 11, -1, 7.4, -1]), '#f0dcc4', { seed: 4, w: 1.2, mark: () => { c.fillStyle = '#3a2c2c'; c.beginPath(); c.ellipse(18.6, 7, 4, 6, 0, 0, 6.3); c.fill(); } }); Quill.lines(c, [[-3, -13, -7, -17], [0, -14, -2, -19]], 1.6, K.l, { a: 0, b: 0.7 });
  },
  raccoon(c, K) {
    this.ear(c, -10.6, -11, 4.4, K.m, '#f0e8d8', 3); this.ear(c, 9.4, -12, 4.2, K.m, '#f0e8d8', 4); this.mask(c, [-15, 3, -11, -9, 0, -13, 11, -9.6, 15, 0, 18, 5, 16, 9, 8, 11.4, 0, 14, -10, 12], K); Quill.fill(c, W4.loop([-10, 6, -6, -6, 1, -9, 2.4, -3, 6, -9, 12, -6, 14, 2, 17, 6, 8, 11, 0, 13.4, -7, 11]), '#efe7d8'); Quill.form(c, W4.loop([-12, 3, -7, -4.6, 0, -4.6, 3.4, -1, 7, -5, 13, -3, 15, 2, 9, 3.4, 4, 1, -1, 3.6, -7, 6]), '#38343a', { seed: 3, w: 0.7, cross: false }); this.eye(c, -2.6, -1, 1.9, '#b89a60'); this.eye(c, 9, -1.4, 1.9, '#b89a60'); QB.ball(c, 16.6, 5, 2.2, '#2c2224', 2); if (K.up) this.mouth(c, 9.4, 8, 4, 1, K.ink); else Quill.line(c, [15, 8, 9.4, 9.4, 5, 8], 1, K.ink, { smooth: true, wob: 0.1 });
  },
  // a straw hat with a band in the team's colour
  hat(c, K, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.08); const st = '#d9bb7c'; Quill.form(c, Quill.path(g => g.ellipse(0, 0, 15, 3.6, 0, 0, 6.3)), st, { w: 1.1, seed: 3 }); Quill.form(c, W4.loop([-8, 0, -7, -8, 0, -10.6, 7, -8, 8, 0]), st, { w: 1.1, seed: 4, mark: () => { c.fillStyle = K.T4[0]; c.fillRect(-10, -4, 20, 4); const L = []; for (let i = 0; i < 6; i++) L.push([-8, -11 + i * 1.6, 8, -11 + i * 1.6]); Quill.lines(c, L, 0.45, 'rgba(90,60,30,0.5)', {}); } }); c.restore(); },
};

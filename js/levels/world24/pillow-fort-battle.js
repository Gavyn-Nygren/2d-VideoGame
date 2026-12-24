/* Pip & Bo - Level 24-4 Pillow Fort Battle: the rules (drawing: fort-draw.js, backdrops: fort-scenes.js, computer:
   js/cpu/levels/world24/). Versus, best of 5, five rounds that each play in another make-believe (rebuilt December 2026).

   Every round: BUILD (about 8 s): a balloon carries the next soft thing over your bed; ◀ ▶ steer it, the action lets it
   drop. Five things, then the teddy king sits down on top. FIGHT: knock the other king off his tower. He is beaten when he
   touches the bed or the floor.
     ◀ ▶ ▲        run and jump; the springy pouf in front of your tower throws you as high as your king
     hold action  aim (the longer, the farther), let go to throw. A quick tap lobs one at the other tower.
     action just as a pillow reaches you: catch it! It is hot, and your next throw hits much harder.
     ▼            in front of your tower: hold it steady. In the dark: hide under your blanket.
   Presents float down on parachutes, the same for both: a golden pillow, a plush whale, three socks, a feather bomb.
   After 20 s of fighting it storms pillows and everything hits harder, so a round never drags on. At the bell the king who
   sits higher wins.

   The towers are real: BOXES (js/boxes.js) is a small physics engine, one world
   for each side. A body is { x, y, a, vx, vy, w, hw, hh, im, ii, fr, kind }; body 0 of a side is its bed (it can move:
   the ships rock), body 1 the floor.

   The rounds (PFORT.ROUNDS): castle, sea (both forts are ships that rock, a whale spouts between them), dark (lights out;
   when the footsteps come, hide, or it is back to bed with you), lava (the floor is lava, hop on the cushions; the volcano
   throws laundry), moon (hardly any gravity, and a planet that bends every throw). last (sudden death): tiny towers. */
'use strict';

const PFORT = {
  COLS: 44, ROWS: 27, CX: 660, FY: 690, BX: 400, BW: 122, BH: 92, G: 1500, ANG: 0.9, V0: 430, V1: 1060, CHARGE: 0.72, PG: 1150, RELOAD: 0.34, SC: 1.55,
  ROUNDS: [
    { k: 'castle', name: 'Pillow Castles', scene: 'fort-castle', set: ['cushion', 'roll', 'keep', 'brick', 'brick'], day: [0.92, '#ffe6d8', 0.3, '#e8bd90'] },
    { k: 'sea', name: 'The Blanket Sea', scene: 'fort-sea', set: ['crate', 'chest', 'barrel', 'roll', 'crate'], day: [0.96, '#fff0e0', 0.4, '#ffe0a0'] },
    { k: 'dark', name: 'Lights Out!', scene: 'fort-dark', set: ['books', 'cushion', 'drum', 'star', 'books'], day: [0.42, '#98a8f0', 0, '#c8d8ff'] },
    { k: 'lava', name: 'The Floor Is Lava', scene: 'fort-lava', set: ['rock', 'log', 'egg', 'rock2', 'rock'], day: [0.8, '#ffc8b0', 0.2, '#ff8a4a'] },
    { k: 'moon', name: 'Pillows on the Moon', scene: 'fort-moon', set: ['tin', 'cheese', 'radio', 'foil', 'cheese'], day: [0.82, '#d8dcff', 0.1, '#c8d8ff'] },
  ],
  LAST: { k: 'castle', last: 1, name: 'The Last Pillow', scene: 'fort-castle', set: ['cushion'], day: [0.92, '#ffe6d8', 0.3, '#e8bd90'] },
  // half width, half height, weight, grip
  KIND: {
    bed: [95, 15, 1, 0.9], cushion: [36, 23, 0.9, 0.8], roll: [54, 17, 0.9, 0.62], keep: [30, 32, 0.9, 0.75], brick: [42, 22, 1.1, 0.8], crate: [31, 28, 1.1, 0.85], chest: [43, 26, 1.2, 0.75], barrel: [30, 29, 1, 0.75], books: [44, 24, 1.3, 0.7],
    drum: [34, 25, 0.8, 0.7], star: [32, 28, 0.8, 0.8], rock: [45, 25, 1.3, 0.85], rock2: [33, 28, 1.3, 0.85], log: [56, 18, 1, 0.6], egg: [28, 32, 0.9, 0.7], tin: [29, 32, 0.9, 0.65], cheese: [45, 24, 1, 0.8], radio: [40, 26, 1, 0.75], foil: [34, 27, 0.7, 0.7], king: [24, 25, 1.25, 0.95],
  },
  // what flies: size, how hard it hits, how many things it goes through
  AMMO: { pillow: [17, 1, 1], gold: [20, 1.75, 1], whale: [34, 1.8, 3], sock: [13, 0.72, 1], bomb: [20, 1, 1], hot: [18, 1.55, 1], laundry: [16, 0.7, 1] },
  J: 520,
  gk() { return G.mst.R.k === 'moon' ? 0.36 : 1; },
  side(k) { return k ? 1 : -1; },
  bx(k) { return this.CX + this.side(k) * this.BX; },
  top() { return this.FY - this.BH; },

  // ---------- the physics of one tower
  body(kind, x, y, a = 0) { const [hw, hh, d, fr] = this.KIND[kind]; return Object.assign(BOXES.body(hw, hh, { d, fr }, x, y, a), { kind, c: 0 }); },
  // the bed and the floor of side k
  world(k, wide) { const W = { k, b: [BOXES.fixed(this.bx(k), this.top() + 40, this.BW, 40), BOXES.fixed(this.CX, this.FY + 60, 900, 60)], c: new Map(), live: 0 }; void wide; return W; },
  king(W) { return W.b.find(b => b.kind === 'king'); },
  // the king of side k is put back on top (while they build, and once if his fort falls over by itself as the fight begins)
  rescue(k) {
    const F = this, W = G.mst.w[k]; const K = F.king(W); let T = null; for (const b of W.b) if (b.im && b !== K && (!T || b.y - b.hh < T.y - T.hh) && b.y < F.top() - 4) T = b;
    // nothing left on the bed, or he has slid off three times: the things are piled up again neatly (without this the fight never began)
    W.res = (W.res || 0) + 1; if (!T || W.res > 3) { W.res = 0; let y = F.top() - 1; for (const b of W.b.filter(b => b.im && b !== K).sort((a, b) => b.hw - a.hw)) { b.x = F.bx(k); b.y = y - b.hh; b.a = b.vx = b.vy = b.w = 0; y -= b.hh * 2 + 1; F.fluff(b.x, b.y, 6, 120); T = b; } }
    K.x = T ? T.x : F.bx(k); K.y = (T ? T.y - Math.max(T.hh, Math.abs(Math.sin(T.a)) * T.hw) : F.top()) - 80; K.a = K.vx = K.w = 0; K.vy = 40; F.fluff(K.x, K.y, 8, 90); Sfx.play('pfTada');
  },
  // how high the king sits over the bed, in px (0: he is down)
  sits(W) { const K = this.king(W); if (!K) return 0; const c = Math.abs(Math.cos(K.a)), s = Math.abs(Math.sin(K.a)); return this.top() - (K.y + K.hh * c + K.hw * s); },
  blast(W, x, y, J, r, noKing) { for (const b of W.b) if (b.im && !(noKing && b.kind === 'king')) { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1; if (d < r) { const k = J * (1 - d / r * 0.6); BOXES.push(b, b.x - dx * 0.2, b.y + b.hh * 0.3, dx / d * k, dy / d * k - k * 0.35); } } },

  // ---------- feathers
  fluff(x, y, n, v = 160, col) { const F = G.mst.fe; if (!F) return; for (let i = 0; i < n; i++) { if (F.length > 260) F.shift(); const a = Math.random() * 6.3, q = v * (0.3 + Math.random()); F.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * 0.4, a: Math.random() * 6.3, s: 0.6 + Math.random() * 0.8, p: Math.random() * 6.3, t: 0, col: col || 0 }); } },
  feathers(st, dt) {
    const g = this.gk(), lava = st.R.k === 'lava', sea = st.R.k === 'sea'; for (const f of st.fe) { f.t += dt; const d = Math.min(1, dt * 3.4); f.vx += (Math.sin(f.t * 2.4 + f.p) * 46 + (st.wind || 0) - f.vx) * d; f.vy += (62 * g - f.vy) * d; f.x += f.vx * dt; f.y += f.vy * dt; f.a += Math.cos(f.t * 2.4 + f.p) * 1.6 * dt; const y = this.FY + 4 + (f.p * 7 % 1) * 40; if (f.y > y) { f.t = 99; if (!lava && !sea) { st.lie.push([f.x, y, f.a, f.s, f.col]); st.lieN++; } else if (lava) FX.sparks(f.x, y, 1, '#dd9a48'); } } st.fe = st.fe.filter(f => f.t < 12);
  },

  // ---------- pillows in the air
  // one tick for something that flies (also used to draw the aim and by the computer)
  fly(st, o, dt) {
    const m = st.R.k === 'moon', g = this.PG * (m ? 0.36 : 1); if (m && !o.spent) { const P = st.mid, dx = P.x - o.x, dy = P.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < 330) { const q = 270000 / (d + 60) * 0.36; o.vx += dx / d * q * dt; o.vy += dy / d * q * dt; } }
    if (st.R.k === 'sea' && st.spout > 0 && Math.abs(o.x - this.CX) < 30 && o.y < this.FY - 60) o.vy -= 5200 * st.spout * dt; o.vy += g * dt; o.x += o.vx * dt; o.y += o.vy * dt;
  },
  speed(ch) { return (this.V0 + (this.V1 - this.V0) * ch) * (G.mst.R.k === 'moon' ? 0.6 : 1); },
  hand(q) { return [q.x + (q.k ? -1 : 1) * 14, q.y - 62]; },
  launch(st, q, ch, type, soft = 1) {
    const [x, y] = this.hand(q), d = q.k ? -1 : 1, v = this.speed(ch), a = this.ANG, one = (type, da = 0, f = 1) => { const [r, j, n] = this.AMMO[type]; st.shots.push({ type, k: q.k, x, y, vx: Math.cos(a + da) * v * f * d, vy: -Math.sin(a + da) * v * f, r, j: j * soft, n, t: 0, a: 0, hits: [] }); };
    if (type === 'sock') { one('sock', -0.13); one('sock'); one('sock', 0.13); } else one(type); q.cd = this.RELOAD * (st.storm ? 0.6 : 1); q.thr = 0.28; st.stat.thrown[q.k]++; Sfx.play('pfThrow', (type === 'whale' ? 0.6 : 1) * (0.9 + ch * 0.4)); this.fluff(x, y, 2, 60);
  },
  // a pillow bursts; what is left of it drops
  poof(st, o, n = 9) { const [r] = this.AMMO[o.type]; this.fluff(o.x, o.y, st.storm ? n * 0.6 : n, 210, o.type === 'gold' ? 1 : o.type === 'laundry' ? 2 : 0); FX.ring(o.x, o.y, r * 2.2, 'rgba(255,255,255,0.8)', 4, 0.2); o.spent = 1; },
  hits(st, o, b) { const c = Math.cos(b.a), s = Math.sin(b.a), dx = o.x - b.x, dy = o.y - b.y, u = c * dx + s * dy, v = -s * dx + c * dy, U = clamp(u, -b.hw, b.hw), V = clamp(v, -b.hh, b.hh), d = Math.hypot(u - U, v - V); return d < o.r ? [b.x + c * U - s * V, b.y + s * U + c * V] : null; },
  shots(st, dt) {
    for (const o of st.shots) {
      o.t += dt; o.a += (o.spent ? 5 : 9) * dt * (o.k === 1 ? -1 : 1); this.fly(st, o, dt); if (o.spent) { o.st = (o.st || 0) + dt; o.vx *= 1 - dt; if (o.y > this.FY - 8 && o.vy > 0) { o.y = this.FY - 8; o.vy *= -0.35; o.vx *= 0.5; } continue; }
      if (o.t > 0.12 && Math.random() < dt * (o.type === 'pillow' ? 5 : 22)) this.fluff(o.x, o.y, 1, 20, o.type === 'gold' ? 1 : 0);
      // what stands in the middle
      if (this.mid(st, o)) continue;
      // a hero in the way: caught, or fwump!
      if (o.k >= 0 || o.vy > 0) { let done = 0; for (const q of st.q) { if (q.k === o.k || q.stun > 0 || q.safe > 0 || q.hide) continue; const dx = o.x - q.x, dy = o.y - (q.y - 32); if (Math.abs(dx) < 24 + o.r && Math.abs(dy) < 34 + o.r) { this.fwump(st, q, o); done = 1; break; } } if (done) continue; }
      // the towers
      for (const k of o.k < 0 ? [0, 1] : [1 - o.k]) { const W = st.w[k]; for (const b of W.b) { if (!b.im || o.hits.includes(b)) continue; const p = this.hits(st, o, b); if (!p) continue; o.hits.push(b); if (o.type === 'bomb') { this.boom(st, o, W); break; } const v = Math.hypot(o.vx, o.vy) || 1, f = this.J * o.j * (0.62 + 0.38 * Math.min(1, v / 900 / (st.R.k === 'moon' ? 0.6 : 1))) * (st.storm ? 1.3 + clamp((st.fight - 24) / 26, 0, 1.4) * 1.5 : 1) * (st.R.k === 'moon' ? 0.85 : 1); BOXES.push(b, p[0], p[1], o.vx / v * f, o.vy / v * f * 0.45 - f * 0.12); this.knock(st, o, b, k); o.n--; if (o.n <= 0) { this.poof(st, o, 8 + o.j * 7); o.vx *= -0.24; o.vy = -120; break; } else { o.vx *= 0.7; this.fluff(o.x, o.y, 10); } } }
      if (!o.spent && o.y > this.FY - 10) { if (o.type === 'bomb') this.boom(st, o, null); else { this.poof(st, o, 5); o.vy = -160; o.vx *= 0.3; Sfx.play('pfSoft'); } }
    }
    st.shots = st.shots.filter(o => (o.st || 0) < 1.1 && o.x > -200 && o.x < this.CX * 2 + 200);
  },
  knock(st, o, b, k) { const K = b.kind === 'king'; if (o.k >= 0) { st.stat.hits[o.k]++; } Sfx.play(K ? 'pfKing' : o.j > 1.4 ? 'pfBig' : 'pfHit', 0.9 + Math.random() * 0.25); if (o.j > 1.4 || K) { hitStop(0.035); fxShake(K ? 0.12 : 0.08); Cam.kick(this.side(k) * 5, -2); } if (K) PFORT.say(['OOF!', 'HEY!', 'MY CROWN!'][(st.kn = (st.kn || 0) + 1) % 3], b.x, b.y - 56, '#ecc766', 24); else if (o.j > 1.4) PFORT.say('WHUMP!', o.x, o.y - 30, '#f4ecd8', 26); },
  // a word that pops up, kept inside the picture
  say(str, x, y, col, size) { const V = Cam.view(), h = Math.min(V.w / 2, String(str).length * size * 0.31 + 14); FX.word(str, clamp(x, V.x + h, V.x + V.w - h), Math.max(V.y + 96, y), col, size); },
  boom(st, o, W) { PFORT.say('POOOOF!', o.x, o.y - 46, '#f4ecd8', 40); Sfx.play('pfBoom'); fxShake(0.2); hitStop(0.05); FX.ring(o.x, o.y, 150, '#f4ecd8', 8, 0.4); this.poof(st, o, 46); o.st = 9; for (const w of W ? [W] : st.w) this.blast(w, o.x, o.y + 26, this.J * 1.15, W ? 150 : 110); for (const q of st.q) if (q.k !== o.k && Math.hypot(q.x - o.x, q.y - 30 - o.y) < 80 && !(q.stun > 0)) this.fwump(st, q, null); },
  // the hero q is hit (or catches it, when the action was pressed just now)
  fwump(st, q, o) {
    if (o && q.want > 0 && o.type !== 'whale') { q.want = 0; q.load = o.type === 'pillow' || o.type === 'laundry' ? 'hot' : o.type; q.cd = 0; q.ch = 0; q.aim = 0; q.happy = 0.8; o.st = 9; o.spent = 1; st.stat.caught[q.k]++; Sfx.play('pfCatch'); hitStop(0.05); PFORT.say('CAUGHT IT!', q.x, q.y - 118, q.k ? '#a9c4dc' : '#e8bd90', 34); FX.ring(q.x, q.y - 50, 50, '#ecc766', 5, 0.3); FX.sparks(q.x, q.y - 60, 12, '#ecc766'); rumble(q.k, 0.3, 0.2, 90); return; }
    q.stun = 0.62; q.safe = 1.5; q.aim = 0; q.ch = 0; q.vy = -330; q.vx = (o ? Math.sign(o.vx) || 1 : 1) * 240; q.gr = 0; Sfx.play('pfFwump', q.k ? 0.88 : 1); rumble(q.k, 0.5, 0.4, 160); PFORT.say('FWUMP!', q.x, q.y - 100, '#f4ecd8', 30); if (o) { if (o.k >= 0) st.stat.fwump[o.k]++; this.poof(st, o, 16); o.vx *= -0.2; } else this.fluff(q.x, q.y - 40, 16);
  },
  // what stands between the two sides
  mid(st, o) {
    const k = st.R.k, dx = o.x - this.CX, bump = () => { this.poof(st, o, 6); o.vx *= -0.35; o.vy = -140; Sfx.play('pfSoft', 0.8); st.midJ = 1; return true; };
    if (k === 'moon') { const P = st.mid; return Math.hypot(o.x - P.x, o.y - P.y) < P.r + o.r * 0.6 ? bump() : false; } if (k === 'lava') { const h = this.FY - 210; return o.y > h && Math.abs(dx) < 26 + (o.y - h) * 0.42 ? bump() : false; } if (k === 'sea') return Math.abs(dx) < 86 && o.y > this.FY - 62 ? bump() : false;
    return Math.abs(dx) < 50 + o.r * 0.5 && o.y > this.FY - 118 ? bump() : false;
  },

  // ---------- the two of them
  hero(k) { return { k, x: this.CX + this.side(k) * 260, y: this.FY, vx: 0, vy: 0, gr: 1, face: k ? -1 : 1, cd: 0, ch: 0, aim: 0, want: 0, stun: 0, safe: 0, load: 'pillow', thr: 0, happy: 0, hug: 0, hide: 0, sad: 0, tilt: 0 }; },
  // the ground under a hero: the rug, the deck of a rocking ship, or a cushion in the lava (9999: lava)
  CUSH: [128, 246, 400, 540],
  ground(st, q) {
    if (st.R.k === 'sea') { const B = st.w[q.k].b[0]; return this.FY - 8 + Math.tan(B.a) * (q.x - B.x) + (B.y - this.top() - 40); } if (st.R.k !== 'lava') return this.FY;
    for (let i = 0; i < 4; i++) { const x = this.CX + this.side(q.k) * this.CUSH[i]; if (Math.abs(q.x - x) < (i === 2 ? 62 : 48)) return this.FY - 12 + Math.sin(st.rt * 1.5 + i * 1.9 + q.k) * 5; } return 9999;
  },
  move(st, q, dt, free) {
    const p = G.players[q.k], I = p.input, g = this.gk(), press = !free && TOY.pressed(p), up = !free && !!(I.jump || I.up), ok = !free && q.stun <= 0, d = ok ? (I.right ? 1 : 0) - (I.left ? 1 : 0) : 0, bx = this.bx(q.k), gy = this.ground(st, q);
    for (const f of ['cd', 'want', 'stun', 'safe', 'thr', 'happy', 'sad']) q[f] = Math.max(0, q[f] - dt); const down = ok && !!I.down && q.gr;
    // hold the tower, or hide in the dark
    q.hide = down && st.R.k === 'dark' ? 1 : 0; q.hug = down && !q.hide && Math.abs(q.x - bx) < 112 ? 1 : 0; if (q.hug) this.steady(st, q, dt);
    const still = q.hide || q.hug, v = still ? 0 : d * 320 * (q.aim ? 0.6 : 1); q.vx += clamp(v - q.vx, -(q.gr ? 3400 : 1700) * dt, (q.gr ? 3400 : 1700) * dt); if (q.stun > 0 && q.gr) q.vx *= 1 - 5 * dt; q.x += q.vx * dt; const lo = q.k ? this.CX + 84 : 52, hi = q.k ? this.CX * 2 - 52 : this.CX - 84; if (q.x < lo || q.x > hi) { q.x = clamp(q.x, lo, hi); q.vx = 0; } if (!q.aim && d && ok) q.face = d; if (q.aim || !d && q.gr && ok) q.face = q.k ? -1 : 1;
    // up and down; the pouf in front of the tower is a spring
    const pouf = st.R.k === 'lava' || Math.abs(q.x - bx) < 44, sp = Math.abs(q.x - bx) < 46; void pouf; q.jb = up && !q.up0 ? 0.12 : Math.max(0, (q.jb || 0) - dt); q.up0 = up; q.coy = q.gr ? 0.09 : Math.max(0, (q.coy || 0) - dt);
    if (ok && q.jb > 0 && (q.gr || q.coy > 0) && !still) { q.jb = q.coy = 0; const hi = sp && q.gr; q.vy = -(hi ? 1120 : 740) * Math.sqrt(g) * (g < 1 ? 1.05 : 1); q.gr = 0; q.spr = hi ? 1 : 0; Sfx.play(hi ? 'pfSpring' : 'jump', q.k ? 0.9 : 1.05); if (hi) { st.pouf[q.k] = 1; FX.dust(q.x, q.y, 0, 6, 'rgba(255,240,230,0.8)'); } }
    if (!q.gr) { q.vy += (q.vy < 0 && !up && ok ? 2.0 : 1) * 1900 * g * dt; q.y += q.vy * dt; if (q.vy > 0 && q.y >= gy && q.y - q.vy * dt < gy + 14) { q.y = gy; const v0 = q.vy; q.vy = 0; q.gr = 1; if (v0 > 260) { FX.dust(q.x, q.y, 0, 4, 'rgba(255,240,230,0.6)'); Sfx.play('pfLand'); } if (sp && ok && v0 > 300) { st.pouf[q.k] = 0.6; } } } else if (gy > 9000) { q.gr = 0; q.vy = 40; } else q.y = gy;
    if (st.R.k === 'lava' && q.y > this.FY + 26) { q.y = this.FY + 26; q.vy = -820; q.stun = 0.34; q.safe = 0.9; q.gr = 0; const T = this.CUSH.map(c => this.CX + this.side(q.k) * c).sort((a, b) => Math.abs(a - q.x) - Math.abs(b - q.x))[0]; q.vx = clamp((T - q.x) * 1.2, -260, 260); q.aim = 0; q.ch = 0; st.stat.hot[q.k]++; Sfx.play('pfHot'); PFORT.say('HOT! HOT! HOT!', q.x, q.y - 90, '#dd9a48', 30); FX.smoke(q.x, q.y - 10, 8); FX.sparks(q.x, q.y, 14, '#ff8a3a'); q.burn = 1.6; rumble(q.k, 0.4, 0.4, 140); }
    q.burn = Math.max(0, (q.burn || 0) - dt);
    // the pillow: press to catch, hold to aim, let go to throw
    if (!ok || q.hide || q.hug) { if (q.aim) { q.aim = 0; q.ch = 0; } return; } if (press) { const inc = st.shots.some(o => o.k !== q.k && !o.spent && Math.abs(o.x + o.vx * 0.1 - q.x) < 74 && Math.abs(o.y + o.vy * 0.1 - q.y + 34) < 92); q.want = 0.2; if (inc) q.block = 1; }
    if (I.act && !q.block && q.cd <= 0) { if (!q.aim) { q.aim = 1; q.ch = 0; q.at = 0; } q.at += dt; q.ch = Math.min(1, q.at / this.CHARGE); if (q.ch >= 1 && !q.full) { q.full = 1; Sfx.play('pfFull'); } } else if (q.aim) { q.aim = 0; q.full = 0; const tap = q.at < 0.14; this.launch(st, q, tap ? this.lob(st, q) : q.ch, q.load, tap ? 1 - 0.12 * Math.max(0, q.taps - 2) : 1); q.load = 'pillow'; q.ch = 0; } if (!I.act) q.block = 0;
  },
  // a quick tap: about how far to throw to reach the other tower. One tap after the other gets wilder, and from the third on weaker (down to 0.64 of the push): aiming pays
  lob(st, q) { const W = st.w[1 - q.k], K = this.king(W) || W.b[2] || W.b[0]; const c = this.reach(st, q, K.x, K.y + 40); q.taps = Math.min(5, Math.max(0, (q.taps || 0) - (G.time - (q.tapT || 0)) * 0.25) + 1); q.tapT = G.time; return clamp((c === null ? 0.7 : c) + (Math.random() - 0.5) * (0.16 + 0.09 * (q.taps - 1)), 0, 1); },
  // the charge that brings a pillow from q to (tx, ty); null: nothing does
  reach(st, q, tx, ty, n = 26) { let best = null, bd = 60; const [x, y] = this.hand(q), d = q.k ? -1 : 1; for (let i = 0; i <= n; i++) { const ch = i / n, v = this.speed(ch), o = { x, y, vx: Math.cos(this.ANG) * v * d, vy: -Math.sin(this.ANG) * v, r: 17 }; for (let s = 0; s < 150; s++) { this.fly(st, o, 1 / 40); if (st.R.k !== 'sea' && this.block(st, o)) break; const e = Math.hypot(o.x - tx, o.y - ty); if (e < bd) { bd = e; best = ch; } if (o.y > this.FY || (o.x - tx) * d > 60) break; } } return best; },
  block(st, o) { const k = st.R.k, dx = Math.abs(o.x - this.CX); return k === 'moon' ? Math.hypot(o.x - st.mid.x, o.y - st.mid.y) < st.mid.r + 10 : k === 'lava' ? o.y > this.FY - 210 && dx < 26 + (o.y - this.FY + 210) * 0.42 : dx < 58 && o.y > this.FY - 118; },
  // both arms round the tower: it leans less and slides back over the bed
  steady(st, q, dt) { const W = st.w[q.k], B = W.b[0]; for (const b of W.b) { if (!b.im || b.y > this.top() + 10) continue; const f = Math.min(1, dt * 5); b.vx -= (b.vx - B.vx) * f; b.w -= (b.w - B.w) * f; const e = b.a - B.a, n = Math.round(e / 1.5708) * 1.5708; b.w -= clamp(e - n, -0.4, 0.4) * 26 * dt; b.vx += clamp(B.x - b.x, -40, 40) * 5 * dt; } q.hugT = (q.hugT || 0) + dt; if (q.hugT > 0.42) { q.hugT = 0; Sfx.play('pfCreak'); } },

  // ---------- presents on parachutes
  drop(st) { const type = ['gold', 'sock', 'whale', 'bomb'][st.dn++ % 4], d = 150 + Math.random() * 240; for (const k of [0, 1]) st.gift.push({ k, type, x: this.CX + this.side(k) * d, y: 60, t: 0, land: 0 }); Sfx.play('pfGift'); },
  gifts(st, dt) {
    for (const g of st.gift) { g.t += dt; const lava = st.R.k === 'lava', G0 = this.ground(st, { k: g.k, x: g.x }), gy = (lava ? this.FY - 44 : Math.min(G0, this.FY)) - 26; if (!g.land) { g.x += Math.sin(g.t * 2.1) * 26 * dt; g.y += 175 * dt * (st.R.k === 'moon' ? 0.7 : 1); if (g.y > gy) { g.land = 0.001; Sfx.play('pfSoft'); } } else { g.land += dt; g.y = gy; } const q = st.q[g.k]; if (Math.abs(q.x - g.x) < 46 && q.y - 86 < g.y + 26 && q.y > g.y - 26 && q.stun <= 0) { g.land = 99; q.load = g.type; q.happy = 0.6; Sfx.play('pfGot'); PFORT.say({ gold: 'GOLDEN PILLOW!', whale: 'WHALE!', sock: 'SOCKS!', bomb: 'FEATHER BOMB!' }[g.type], q.x, q.y - 116, '#ecc766', 28); FX.sparks(g.x, g.y, 12, '#ecc766'); } } st.gift = st.gift.filter(g => g.land < 7);
  },
};

MODES.pillowfort = {
  softOf(q, u) { TOY.puffOf(q, u); },
  setup(st) { Object.assign(st, { rt: 0, wt: 0, w: [PFORT.world(0), PFORT.world(1)], q: [PFORT.hero(0), PFORT.hero(1)], shots: [], gift: [], fe: [], lie: [], lieN: 0, pouf: [0, 0], R: PFORT.ROUNDS[0], cur: 0, ph: 'build', crane: [], mid: { x: 0, y: 0, r: 0 }, stat: { thrown: [0, 0], hits: [0, 0], caught: [0, 0], fwump: [0, 0], hot: [0, 0] } }); this.round(st, PFORT.ROUNDS[0]); this.pose(st); this.frame(st, 0); Cam.cx = Cam.shot.x + Cam.shot.w / 2; Cam.cy = Cam.shot.y + Cam.shot.h / 2; },
  resetRound(n, info) { const st = G.mst; this.round(st, info.suddenDeath ? PFORT.LAST : PFORT.ROUNDS[(n - 1) % PFORT.ROUNDS.length]); this.pose(st); st.cur = info.first ? 1 : 0; },
  roundLines() { const R = G.mst.R; return R ? [R.name, 'Stack it up!'] : null; },
  go() { Sfx.play('pfGift'); },
  round(st, R) {
    const F = PFORT; st.R = R; st.rt = 0; st.shots = []; st.gift = []; st.fe = []; st.lie = []; st.lieN++; st.lieReset = 1; st.pouf = [0, 0]; st.saved = [0, 0]; st.ph = 'build'; st.pt = 0; st.fight = 0; st.storm = 0; st.won = -1; st.fin = null; st.gag = 0; st.dn = Math.floor(Math.random() * 4); st.dt = 3.4; st.spout = 0; st.spT = 2; st.er = 5; st.wave = 0; st.wvT = 5; st.gr = { t: 6, ph: '' }; st.midJ = 0; st.mid = { x: F.CX, y: 236, r: 52 }; st.first = -1; G.particles = G.particles.filter(q => q.kind !== 'word'); // (no shout of the last round over the next one's card)
    st.q = [F.hero(0), F.hero(1)]; st.w = [0, 1].map(k => { const W = F.world(k); W.live = R.k === 'sea' ? 1 : 0; const b = F.body('bed', F.bx(k), F.top() - 15); b.c = k; W.b.push(b); return W; });
    // the balloons: the same four things for both, in another order every time
    const L = R.last ? ['cushion'] : R.set.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } st.crane = [0, 1].map(k => ({ k, list: L.slice(), i: 0, x: F.bx(k) + F.side(k) * -60, v: 0, wait: 0.25, y: 0, king: 0, done: 0, n: L.length }));
  },
  pose(st) { st.q.forEach((q, k) => { const p = G.players[k]; p.x = q.x - p.w / 2; p.y = q.y - p.h; p.vx = p.vy = 0; p.grounded = true; }); },
  // the camera: both towers, a little closer while they are being built, and the king who falls
  frame(st, dt) {
    const F = PFORT, m = G.match; let cx = F.CX, w = 1180, bot = F.FY + 66; if (st.ph === 'build') w = 1130; if (st.R.k === 'moon') w = 1290; let ty = 9999; for (const W of st.w) for (const b of W.b) if (b.im) ty = Math.min(ty, b.y - b.hh); if (ty < 330) w = Math.max(w, (bot - ty + 90) * 16 / 9); w = Math.min(w, 1310); const hold = st.q; cx += clamp((hold[0].x + hold[1].x) / 2 - F.CX, -60, 60) * 0.35;
    if (m && m.phase === 'ready' && m.t < 0.9) { const u = 1 - m.t / 0.9; w += 130 * u * u; } let h = w * 0.5625, y = bot - h;
    if (m && (m.phase === 'end' || m.phase === 'over' || m.phase === 'bell') && st.won >= 0) { const t = st.gag; if (t < 1.5) { const K = F.king(st.w[1 - st.won]); if (K) { w = 620; h = w * 0.5625; cx = clamp(K.x + (K.x > F.CX ? -190 : 190), w / 2, F.CX * 2 - w / 2); y = clamp(K.y - h * 0.76, 0, F.FY + 80 - h); } } else { const q = st.q[st.won]; w = 760; h = w * 0.5625; cx = clamp(q.x + (st.won ? -170 : 170), w / 2, F.CX * 2 - w / 2); y = F.FY + 60 - h; } }
    const s = Cam.shot, q = { x: clamp(cx - w / 2, 0, Math.max(0, F.CX * 2 - w)), y, w, h, t: 1 }; if (s && dt) { const u = Math.min(1, dt * (st.won >= 0 ? 6 : 4)); for (const f of ['x', 'y', 'w', 'h']) q[f] = s[f] + (q[f] - s[f]) * u; } Cam.shot = q;
  },

  // everything that moves by itself; free: nobody is playing (before the start, after the end)
  world(st, dt, free) {
    const F = PFORT, R = st.R; st.rt += dt; st.wt += dt; st.cur = Math.min(1, st.cur + dt * 1.6); st.midJ = Math.max(0, st.midJ - dt * 3); for (const k of [0, 1]) st.pouf[k] = Math.max(0, st.pouf[k] - dt * 2.6);
    // ships rock; now and then a big wave goes under both
    if (R.k === 'sea') { st.wvT -= free || st.ph === 'build' ? 0 : dt; if (st.wvT <= 0 && !st.wave) { st.wave = 0.001; st.wd = Math.random() < 0.5 ? 1 : -1; PFORT.say('BIG WAVE!', F.CX, 250, '#dce6e4', 40); Sfx.play('pfWave'); } if (st.wave) { st.wave += dt; if (st.wave > 3.6) { st.wave = 0; st.wvT = 6.5; } } for (const k of [0, 1]) { const B = st.w[k].b[0], up = st.ph === 'build' ? Math.min(1, st.rt / 3) * 0.4 : clamp(0.4 + st.fight / 14, 0.4, 1), x = (F.bx(k) - F.CX) * (st.wd || 1) / 400, u = st.wave ? (st.wave - 1.7 - x * 0.4) / 1.25 : -9, big = Math.abs(u) < 1 ? Math.sin(u * 3.1416) * (1 + Math.cos(u * 3.1416)) * 0.5 * 0.085 * (st.wd || 1) * -1 : 0, a = Math.sin(st.rt * 1.35 + k * 2.2) * 0.036 * up + big, y = F.top() + 40 + Math.sin(st.rt * 1.1 + k * 1.4) * 7 * Math.min(1, st.rt / 3) - (Math.abs(u) < 1 ? (1 + Math.cos(u * 3.1416)) * 14 : 0); B.w = (a - B.a) / dt; B.vy = (y - B.y) / dt; B.a = a; B.y = y; }
      st.spT -= dt; if (st.spT <= 0) { st.spT = 5.2; st.spOn = 1.5; Sfx.play('pfSpout'); } st.spOn = Math.max(0, (st.spOn || 0) - dt); st.spout += ((st.spOn > 0 ? 1 : 0) - st.spout) * Math.min(1, dt * 9); }
    if (R.k === 'moon') { st.mid.y = 236 + Math.sin(st.rt * 0.8) * 34; st.mid.x = F.CX + Math.sin(st.rt * 0.5) * 24; }
    for (const W of st.w) { BOXES.solve(W, dt, 0, F.G * F.gk(), (k, x, y) => { Sfx.play('pfThump', 1.25 - k * 0.5); if (k > 0.4) F.fluff(x, y, 2, 60); }); for (const b of W.b) if (b.im && (b.x < 44 || b.x > F.CX * 2 - 44)) { b.vx = Math.abs(b.vx) * (b.x < 44 ? 0.3 : -0.3); b.x = clamp(b.x, 44, F.CX * 2 - 44); } } F.shots(st, dt); F.gifts(st, dt); F.feathers(st, dt);
  },
  // the balloons
  build(st, dt) {
    const F = PFORT; st.pt += dt; for (const c of st.crane) {
      const p = G.players[c.k], I = p.input, W = st.w[c.k], bx = F.bx(c.k), q = st.q[c.k]; c.wait -= dt; let top = F.top(); for (const b of W.b) if (b.im && b.kind !== 'king' && Math.abs(b.x - bx) < 130) top = Math.min(top, b.y - Math.max(b.hh, Math.abs(Math.sin(b.a)) * b.hw)); c.ty = top; c.y += (Math.max(150, top - 108) - c.y) * Math.min(1, dt * 7); if (!c.y0) { c.y0 = 1; c.y = top - 108; }
      if (c.i < c.n) {
        const d = (I.right ? 1 : 0) - (I.left ? 1 : 0); c.v += clamp(d * 300 - c.v, -2200 * dt, 2200 * dt); c.x = clamp(c.x + c.v * dt, bx - 130, bx + 130); q.x += clamp(c.x - F.side(c.k) * 10 - q.x, -300 * dt, 300 * dt); q.vx = c.v; const late = st.pt > 9.5 || (st.first >= 0 && st.pt - st.ft > 3.2);
        if (c.wait <= 0 && (TOY.pressed(p) || late)) { const b = F.body(c.list[c.i], c.x, c.y + 34); b.vx = c.v * 0.35; b.vy = 60; b.c = c.k; b.n = c.i; W.b.push(b); c.i++; c.wait = late ? 0.32 : 0.42; c.pop = 0.3; c.px = c.x; c.py = c.y; Sfx.play('pfPop', 0.9 + c.i * 0.08); p.pendingAct = false; if (c.i >= c.n) c.wait = 0.5; }
      } else { q.vx = 0; if (!c.king && c.wait <= 0) { let T = null; for (const b of W.b) if (b.im && (!T || b.y - b.hh < T.y - T.hh)) T = b; const K = F.body('king', T.x, T.y - Math.max(T.hh, Math.abs(Math.sin(T.a)) * T.hw) - 90); K.vy = 60; K.c = c.k; W.b.push(K); c.king = 1; Sfx.play('pfTada', c.k ? 0.9 : 1); if (st.first < 0) { st.first = c.k; st.ft = st.pt; q.load = 'gold'; PFORT.say('FIRST! A GOLDEN PILLOW!', q.x, q.y - 120, '#ecc766', 26); } } }
      c.pop = Math.max(0, (c.pop || 0) - dt); if (Math.abs(q.vx) > 40) q.face = Math.sign(q.vx); else q.face = c.k ? -1 : 1; q.gr = 1; const gy = F.ground(st, q); q.y = gy > 9000 ? F.FY - 12 : gy;
    }
    for (const c of st.crane) if (c.king && F.sits(st.w[c.k]) < 6) { F.rescue(c.k); st.kt = 0; }
    if (st.crane.every(c => c.king)) { const busy = st.w.some(W => W.b.some(b => b.im && Math.hypot(b.vx - W.b[0].vx, b.vy - W.b[0].vy) + Math.abs(b.w - W.b[0].w) * 60 > 26)); st.wk = (st.wk || 0) + dt; st.kt = busy && st.wk < 4 ? 0 : (st.kt || 0) + dt; if (st.kt > 0.6) { st.kt = st.wk = 0; st.ph = 'fight'; st.dn0 = [0, 0]; st.fight = 0; PFORT.say('PILLOW FIGHT!', F.CX, 260, '#e6b84a', 60); Sfx.play('pfHorn'); fxShake(0.1); for (const q of st.q) { q.cd = 0.15; q.block = 1; } } } else st.kt = 0;
  },
  // the special trouble of a round
  trouble(st, dt) {
    const F = PFORT, k = st.R.k; st.dt -= dt; if (st.dt <= 0) { st.dt = 6.4; F.drop(st); }
    if (st.fight > 20 && !st.storm) { st.storm = 1; PFORT.say('PILLOW STORM!', F.CX, 250, '#f4ecd8', 60); Sfx.play('pfHorn', 1.2); st.stT = 0; } if (st.storm) { st.stT -= dt; if (st.stT <= 0) { st.stT = 0.3; st.sg = (st.sg || 0) + 1; const x = 60 + ((st.sg * 0.618) % 1) * 480; for (const s of [-1, 1]) this.rain(st, F.CX + s * x, 20, 0, 260, 'laundry'); } }
    if (k === 'lava') { st.er -= dt; if (st.er < 1 && !st.erW) { st.erW = 1; Sfx.play('pfRumble'); } if (st.er <= 0) { st.er = 6.2; st.erW = 0; Sfx.play('pfErupt'); fxShake(0.24); PFORT.say('RUMBLE!', F.CX, 330, '#d98640', 44); FX.boom(F.CX, F.FY - 214, 1.3); for (let i = 0; i < 4; i++) { const v = 250 + i * 70 + Math.random() * 40; for (const s of [-1, 1]) this.rain(st, F.CX + s * 8, F.FY - 236, s * v, -760 - Math.random() * 160, 'laundry'); } } }
    if (k === 'dark') this.grownup(st, dt);
  },
  rain(st, x, y, vx, vy, type) { const [r, j, n] = PFORT.AMMO[type]; st.shots.push({ type, k: -1, x, y, vx, vy, r, j, n, t: 0, a: Math.random() * 6, hits: [], c: Math.floor(Math.random() * 6) }); },
  // somebody comes up the stairs: hide under the blanket until the door shuts again
  grownup(st, dt) {
    const g = st.gr; g.t -= dt; if (g.ph === 'steps') { g.st -= dt; if (g.st <= 0) { g.st = 0.4; g.n++; Sfx.play('pfStep', 0.7 + g.n * 0.08); fxShake(0.02 + g.n * 0.01); } } if (g.t > 0) { if (g.ph === 'open') for (const q of st.q) if (!q.hide && !q.told && q.stun <= 0 && g.t < 1.5) { q.told = 1; q.stun = 1.7; q.safe = 1.9; q.sad = 1.7; q.aim = 0; q.load = 'pillow'; q.gr = 1; q.y = PFORT.FY; q.vx = 0; Sfx.play('pfTold'); PFORT.say('BACK TO BED!', q.x, q.y - 116, '#f0dba4', 32); } return; }
    if (!g.ph) { g.ph = 'steps'; g.t = 2.4; g.st = 0; g.n = 0; PFORT.say('SOMEBODY IS COMING!', PFORT.CX, 270, '#f0dba4', 36); } else if (g.ph === 'steps') { g.ph = 'open'; g.t = 1.75; Sfx.play('pfDoor'); for (const q of st.q) q.told = 0; } else { g.ph = ''; g.t = 7.5; Sfx.play('pfDoor', 0.7); }
  },
  step(dt) {
    const st = G.mst, F = PFORT; this.world(st, dt, false); if (st.ph === 'build') this.build(st, dt); else { st.fight += dt; this.trouble(st, dt); for (const q of st.q) F.move(st, q, dt, false);
      if (st.fight < 5) for (const k of [0, 1]) if (F.sits(st.w[k]) < 6 && !st.saved[k]) { st.saved[k] = 1; F.rescue(k); PFORT.say('PHEW!', F.bx(k), F.top() - 150, '#f4ecd8', 30); } const S = st.w.map(W => F.sits(W)), down = S.map((v, k) => v < 3 && (st.dn0 = st.dn0 || [0, 0], st.dn0[k] += dt, st.dn0[k] > 0.05)); [0, 1].forEach(k => { if (S[k] >= 3 && st.dn0) st.dn0[k] = 0; }); if (down[0] || down[1]) { const w = down[0] && down[1] ? -1 : down[0] ? 1 : 0; this.end(st, w); } }
    this.pose(st); this.frame(st, dt);
  },
  end(st, w) {
    st.won = w; st.gag = 0; hitStop(0.12); fxShake(0.26); const F = PFORT; for (const k of [0, 1]) if (w !== k) { const K = F.king(st.w[k]); PFORT.say('DETHRONED!', K.x, K.y - 74, '#e6b84a', 44); F.fluff(K.x, K.y, 40, 300); Sfx.play('pfFall'); } if (w >= 0) st.q[w].happy = 9; const q = w >= 0 ? st.q[1 - w] : null; if (q) { q.stun = 0; q.sad = 9; }
    const why = w < 0 ? 'Both kings fell off!' : st.fight < 9 ? 'One, two, THUD!' : st.fight > 28 ? 'The storm got him!' : st.R.k === 'sea' ? 'King overboard!' : st.R.k === 'lava' ? 'His Majesty has hot feet!' : st.R.k === 'moon' ? 'One small push for a pillow!' : st.R.k === 'dark' ? 'Good night, Your Majesty!' : 'The king is off his throne!'; const m = G.match; st.fin = { winner: w, reason: why }; m.hold = 1.45; m.phase = 'bell'; m.t = 0; m.goT = 0; // (first everybody sees him fall, then the card comes)
  },
  timeUp() { const st = G.mst; if (st.fin) return st.fin; const h = st.w.map(W => PFORT.sits(W)), d = h[0] - h[1]; st.gag = 1.5; st.won = Math.abs(d) < 6 ? -1 : d > 0 ? 0 : 1; if (st.won >= 0) { st.q[st.won].happy = 9; st.q[1 - st.won].sad = 9; } return st.won < 0 ? -1 : { winner: st.won, reason: `Time! ${NAMES[st.won]}'s king sits higher.` }; },
  tiebreak() { const h = G.mst.stat.hits; return h[0] > h[1] ? 0 : h[1] > h[0] ? 1 : -1; },
  // before the start and after the end: the king falls slowly, then the rest of his tower goes up in feathers
  idle(dt) {
    const st = G.mst, m = G.match, F = PFORT; if (!st.w) return; const end = m && (m.phase === 'end' || m.phase === 'over' || m.phase === 'bell' && st.fin), rt = st.rt; if (end && st.won >= 0) { const g0 = st.gag; st.gag += dt; const slow = st.gag < 0.9 ? 0.4 : 1; this.world(st, dt * slow, true); if (g0 < 1.05 && st.gag >= 1.05) { const W = st.w[1 - st.won], x = F.bx(1 - st.won); F.blast(W, x, F.top() + 30, F.J * 1.9, 330, true); for (const b of W.b) if (b.im) F.fluff(b.x, b.y, 12, 320); Sfx.play('pfBoom'); fxShake(0.24); FX.boom(x, F.top() - 60, 1.6); } for (const q of st.q) { F.move(st, q, dt, true); if (q.k === st.won && q.gr && st.gag > 0.5) { q.vy = -420 * Math.sqrt(F.gk()); q.gr = 0; } } } else { this.world(st, dt, true); for (const q of st.q) if (end) F.move(st, q, dt, true); else { const gy = F.ground(st, q); q.y = gy > 9000 ? F.FY - 12 : gy; } if (!end) st.rt = rt + dt * (st.R.k === 'sea' ? 1 : 0); }
    this.pose(st); this.frame(st, dt);
  },
  stats() { const s = G.mst.stat; return [{ label: 'Pillows thrown', values: s.thrown }, { label: 'Hits on the tower', values: s.hits }, { label: 'Caught', values: s.caught }, { label: 'Fwumps', values: s.fwump }]; },
  // what comes later (js/painters.js): all five stages with everything that is stacked and thrown there
  pictures() {
    const F = PFORT, D = FORTDraw, types = Object.keys(F.AMMO), at = f => [F.CX, 420, 0.7, f];
    TOY.later({ draw() { Quill.bare(() => { for (const k of [0, 1]) { for (const m of [0, 1, 2]) D.kingPic(k, m); D.lumpPic(k, 0, 0, 1); for (const q of types) D.shot(q, 0, 0, 0, k, 0); } for (let c = 0; c < 12; c++) D.shot('laundry', 0, 0, 0, -1, 0, c); for (const q of ['gold', 'whale', 'sock', 'bomb']) D.paraPic(q); for (const col of [0, 1, 2]) D.feather({ col, x: 0, y: 0, a: 0, s: 1 }, 1); D.crown(0, 0, 0); D.quiltPic(); }); } }, [at()]);
    TOY.later(this, F.ROUNDS.concat(F.LAST).flatMap(R => [0, 1, 2, 3].map(i => at(st => {
      this.round(st, R); st.wt = 1; for (const k of [0, 1]) R.set.forEach((kind, j) => { const b = F.body(kind, F.bx(k), 300); b.c = k; b.n = (j + i) % 4; st.w[k].b.push(b); }); if (i % 2) { st.ph = 'fight'; st.gr = { ph: 'open', t: 1, n: 6 }; st.spout = 1; st.er = 5.8; st.q[0].stun = 1; st.q[1].hide = 1; }
    }))));
  },
  backdrop() { return typeof FORTDraw !== 'undefined' && FORTDraw.back(G.mst); },
  draw() { FORTDraw.draw(G.mst); },
  drawTop() { FORTDraw.top(G.mst); },
  hud() { FORTDraw.hud(G.mst); },
};

Object.assign(Sfx.extra, {
  pfThump(p) { const q = p || 1; this.noise(0.09, { f: 340 * q, to: 140, vol: 0.13 }); this.tone(110 * q, 0.1, 'sine', 0.1, 60); }, pfSoft(p) { this.noise(0.1, { f: 420 * (p || 1), to: 180, vol: 0.1 }); }, pfLand() { this.noise(0.06, { f: 300, vol: 0.08 }); },
  pfHit(p) { const q = p || 1; this.noise(0.14, { f: 900 * q, to: 220, vol: 0.2 }); this.tone(160 * q, 0.12, 'sine', 0.14, 70); }, pfBig(p) { const q = p || 1; this.noise(0.24, { f: 1200 * q, to: 160, vol: 0.28 }); this.tone(130 * q, 0.22, 'sine', 0.2, 48); }, pfKing(p) { const q = p || 1; this.noise(0.14, { f: 900 * q, to: 220, vol: 0.18 }); this.tone(520 * q, 0.16, 'square', 0.06, 340 * q, 0.02); this.tone(1400, 0.2, 'triangle', 0.05, 1100, 0.03); },
  pfThrow(p) { const q = p || 1; this.noise(0.16, { f: 600 * q, to: 1900 * q, vol: 0.09 }); this.tone(240 * q, 0.1, 'sine', 0.05, 420 * q); }, pfFull() { this.tone(880, 0.07, 'triangle', 0.05, 1180); }, pfCatch() { this.noise(0.08, { f: 1400, to: 500, vol: 0.2 }); this.tone(660, 0.1, 'triangle', 0.12, 0, 0.02); this.tone(990, 0.2, 'triangle', 0.12, 0, 0.1); },
  pfFwump(p) { const q = p || 1; this.noise(0.22, { f: 700 * q, to: 140, vol: 0.26 }); this.tone(300 * q, 0.24, 'sine', 0.12, 110 * q); }, pfSpring(p) { const q = p || 1; this.tone(170 * q, 0.3, 'sine', 0.16, 620 * q); this.tone(340 * q, 0.2, 'triangle', 0.05, 900 * q, 0.04); }, pfCreak() { this.tone(150, 0.12, 'sawtooth', 0.025, 120); },
  pfPop(p) { const q = p || 1; this.noise(0.05, { f: 2600, vol: 0.2 }); this.tone(700 * q, 0.08, 'square', 0.05, 200 * q); }, pfTada(p) { const q = p || 1; [523, 659, 784].forEach((f, i) => this.tone(f * q, 0.18, 'triangle', 0.09, 0, i * 0.08)); this.tone(1046 * q, 0.36, 'triangle', 0.1, 0, 0.26); }, pfHorn(p) { const q = p || 1; for (const f of [196, 294, 392]) { this.tone(f * q, 0.16, 'sawtooth', 0.05); this.tone(f * q * 1.33, 0.46, 'sawtooth', 0.055, 0, 0.18); } },
  pfBoom() { this.noise(0.6, { f: 1800, to: 120, vol: 0.34 }); this.tone(90, 0.5, 'sine', 0.24, 34); this.noise(0.9, { f: 3200, to: 900, vol: 0.06, delay: 0.1 }); }, pfFall() { this.tone(900, 0.7, 'sine', 0.12, 160); this.noise(0.3, { f: 500, to: 120, vol: 0.24, delay: 0.1 }); this.tone(120, 0.3, 'sine', 0.2, 50, 0.12); }, pfGift() { [880, 1109, 1319].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.05, 0, i * 0.07)); }, pfGot() { this.tone(740, 0.08, 'triangle', 0.1); this.tone(1109, 0.18, 'triangle', 0.1, 0, 0.07); },
  pfWave() { this.noise(1.7, { f: 300, to: 1400, vol: 0.2 }); this.noise(1.2, { f: 1600, to: 300, vol: 0.12, delay: 1 }); }, pfSpout() { this.noise(1.3, { f: 900, to: 2400, vol: 0.12 }); this.tone(130, 0.5, 'sine', 0.1, 260); }, pfHot() { this.noise(0.4, { f: 2600, to: 700, vol: 0.18 }); this.tone(420, 0.3, 'square', 0.05, 900); }, pfRumble() { this.noise(1.1, { f: 110, to: 260, vol: 0.3 }); }, pfErupt() { this.noise(0.9, { f: 700, to: 90, vol: 0.36 }); this.tone(70, 0.8, 'sawtooth', 0.09, 32); },
  pfStep(p) { this.tone(74 * (p || 1), 0.16, 'sine', 0.24, 40); this.noise(0.07, { f: 190, vol: 0.14 }); }, pfDoor(p) { const q = p || 1; this.tone(260 * q, 0.5, 'sawtooth', 0.03, 420 * q); this.noise(0.08, { f: 700, vol: 0.12 }); }, pfTold() { this.tone(330, 0.2, 'triangle', 0.1); this.tone(262, 0.3, 'triangle', 0.1, 0, 0.2); this.tone(196, 0.5, 'triangle', 0.1, 0, 0.45); },
});

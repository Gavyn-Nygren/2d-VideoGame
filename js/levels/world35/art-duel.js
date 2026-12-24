/* Pip & Bo - World 35-1 Moonwick Academy, class 12 "Graduation Duel": its pictures, and graduation night after it, drawn with the
   pen (December 2026). The rules are in wiz-duel.js. The whole school leans on the balustrade round the courtyard, Pip's friends
   on the left with rust scarves, Bo's on the right with blue ones, the teachers in the middle; behind them the lit front of the
   great hall. Round 1 is at dusk, round 2 at night with the fountain running, round 3 under a big moon with the thunderpuff.
     WZDUEL.backdrop / back / things / hide / top / hud    the hooks of WIZ_PHASES.duel
     WZA.endScene(st)                                      graduation night (js/levels/world35/wiz-school.js)
   The painters are in ink-court.js (WZK.court). The two fight on flagstones lifted out of the paving, as in their first class. */
'use strict';

const WZDUEL = (() => {
  const { TAU, B, A, lin, rad, star, put, glow } = WZA, K = WIZDUEL, F = K.floor, TOP = F - 150, Z = WZK, X = Z.court, { INK, sp, lt, dk } = Z, bare = fn => Quill.bare(fn), GOLD = '#e6bd62', WARN = '#d8583c';
  const ALL = [], pic = (key, w, h, ox, oy, fn, k = 1.6) => { const f = () => sp('du' + key, w, h, ox, oy, fn, k); ALL.push([key, f]); return f; }, pics = (n, key, w, h, ox, oy, fn, k) => { const L = Array.from({ length: n }, (_, i) => pic(key + i, w, h, ox, oy, c => fn(c, i), k)); return i => L[i](); };

  /* ---------- the sky and the great hall ---------- */
  const SKY = [300, 210, 360, 250], court = (id, S, seed, stars, cloud, moon) => {
    const art = pics(4, 'cloud' + id, 430, 300, 215, 240, (c, i) => B.cloud(c, 0, 0, SKY[i], cloud, i * 5 + seed), 1.4);
    Backdrop.scene('mwCourt' + id, {
      sky(c, w, h) { WZMORPH.nightSky(c, w, h, S, seed, stars); if (moon) WZMORPH.moon(c, ...moon); },
      clouds: { n: 0, y: [0, 1], w: [1, 2], pal: {} },
      layers: [
        { par: 0.05, w: 1.35, paint(c, w, h, R, p) { const far = qMix(S[2], '#1c2a30', 0.52); for (let i = 0; i < 20; i++) { const x = (i + R(0.1, 0.9)) * w / 20, q = R(80, 170), z = R.int(1, 90); p(x, q * 0.6, x0 => B.tree(c, x0, 402, q, { leaf: qMix(far, '#3a5240', 0.3), trunk: '#2f2a2c' }, z, z % 3 ? 'pine' : 'oak')); } c.fillStyle = qMix(far, '#1a2226', 0.3); c.fillRect(0, 392, w, h); WZMORPH.veil(c, w, 300, 420, h, S[3], 0.34); } },
        { par: 0.1, w: 1.2, paint(c, w) { X.front(c, w / 2, 402); } },
      ],
      live(t, k, at) {
        if (k === 0) for (let i = 0; i < 4; i++) { const x = ((i * 330 + 60 + t * (5 + i % 3 * 2)) % 1400 + 1400) % 1400 - 220; put(art(i), x, 120 + (i * 53) % 90, 1); }
        else { const p = at(W * 0.6, 156); if (p.on) glow(p.x, p.y, 110, '#ffd890', 0.14 + 0.03 * Math.sin(t * 2)); }
      },
    });
  };
  court('A', ['#24385c', '#5f7a8c', '#c99a80', '#f0c48c'], 5, 60, { lite: '#f2cfa4', mid: '#b98a7c', dark: '#5c5a70' });
  court('B', ['#0c1a34', '#1f4460', '#43748a', '#9ab8a8'], 8, 210, { lite: '#9fb8bc', mid: '#4d6e80', dark: '#1f384c' });
  court('C', ['#081226', '#17324e', '#33607a', '#8fb0a8'], 11, 300, { lite: '#b4c4bc', mid: '#456478', dark: '#152c40' }, [322, 92, 52]);
  const LOOK = [
    { day: 0.98, dayCol: '#ffeedd', sun: [480, 300], sunCol: '#ffb880', rays: 0.12, haze: 0.04, shadowTint: '#241f2c', lightTint: '#ffe8cc', bloom: 0.2, vignette: 0.28 },
    { day: 0.96, dayCol: '#d6e6f8', sun: [480, 160], sunCol: '#ffe0a0', rays: 0.1, haze: 0.04, shadowTint: '#141e2c', lightTint: '#fff0d8', bloom: 0.22, vignette: 0.32 },
    { day: 0.94, dayCol: '#c8dcf6', sun: [322, 92], sunCol: '#eef4ee', rays: 0.16, haze: 0.05, shadowTint: '#0e1826', lightTint: '#f4f4ea', bloom: 0.24, vignette: 0.34 }];
  function backdrop(st, r = st.ph.round) { r = clamp(r || 0, 0, 2); const s = st.cut && st.cut.kind === 'end' ? 2 : r; if (st._look !== s) { st._look = s; Lumen.look(LOOK[s]); } WZA.back(['mwCourtA', 'mwCourtB', 'mwCourtC'][s], 1200 + (Cam.on && Cam.x ? Cam.x * 0.3 : 0)); return true; }

  /* ---------- the court, and the school round it ---------- */
  const galleryArt = pics(2, 'gal', 522, 172, 1, 16, (c, i) => X.gallery(c, i), 1.4), yardArt = pics(2, 'yard', 522, 142, 1, 16, (c, i) => X.yard(c, i), 1.4), rowArt = pics(2, 'row', 540, 74, 10, 66, (c, i) => X.row(c, 520, i * 3 + 3), 1.4), postArt = pic('post', 60, 92, 30, 86, c => Z.lampPost(c, 0, 0, 72, 1));
  const pupilArt = (v, up, side) => sp('dupup' + v + '_' + up + side, 78, 82, 30, 72, c => X.pupil(c, v, up, side), 1.6);
  // who stands where: friends of the one who fights on that side, the two old teachers in the middle
  const STAND = Array.from({ length: 25 }, (_, i) => { const h = hash(i, 71), x = 20 + i * 38.4 + h % 9, side = Math.abs(x - 480) < 58 ? 2 : x < 480 ? 0 : 1; return { x, side, v: side === 2 ? 10 + (x > 480 ? 1 : 0) : (h >>> 3) % 10, h }; }).filter(q => Math.abs(q.x - 480) > 24);
  // joy: how glad each side is, 0..1 (its fighter has just hit the other one, or won)
  function crowd(t, joy) {
    for (let i = 0; i < 2; i++) blitSprite(rowArt(i), -40 + i * 520 + Math.sin(t * 0.9 + i) * 1.5, TOP + 1 - Math.abs(Math.sin(t * 6 + i)) * 5 * joy[i]);
    for (let i = 0; i < STAND.length; i++) { const { x, side, v, h } = STAND[i], j = side === 2 ? Math.min(joy[0], joy[1]) : joy[side], hop = Math.max(0, Math.sin(t * (5 + h % 3) + i * 1.9)) * (1.4 + 9 * j), up = j > 0.3 ? (Math.sin(t * 3.4 + h) > -0.5 ? 1 : 0) : (Math.sin(t * 0.7 + h) > 0.8 ? 1 : 0); ctx.save(); ctx.translate(x, TOP + 4 - hop); ctx.rotate(Math.sin(t * 1.6 + i) * 0.03); if (x > 480) ctx.scale(-1, 1); blitSprite(pupilArt(v, up, side), 0, 0); ctx.restore(); }
  }
  function yard(st, t, joy) {
    crowd(t, joy); for (let i = 0; i < 2; i++) blitSprite(galleryArt(i), -40 + i * 520, TOP); for (const x of [90, 870]) { blitSprite(postArt(), x, TOP - 2); Lumen.lamp(x, TOP - 62, 130, '#ffd08a', 0.5); } for (let i = 0; i < 8; i++) Lumen.lamp(-40 + (i + 0.5) * 130, TOP + 78, 120, '#ffc27a', 0.42);
    Lumen.mark(); for (let i = 0; i < 2; i++) blitSprite(yardArt(i), -40 + i * 520, F);
  }
  function back(st) { const ph = st.ph, J = ph._joy = ph._joy || [0, 0], over = ph.mode === 'over' || ph.mode === 'done', dt = 1 / 60; for (const s of [0, 1]) J[s] = over && ph.winner !== 1 - s ? 1 : ph.p[1 - s].hit > 0.4 ? 1 : Math.max(0, J[s] - dt * 0.9); yard(st, G.clock, J); }

  /* ---------- the fight ---------- */
  const slabArt = w => sp('duslab' + w, w + 24, 82, w / 2 + 12, 10, c => X.slab(c, w), 1.7), fountArt = pic('fount', 130, 110, 65, 102, X.fount), spoutArt = pics(4, 'spout', 110, 130, 55, 122, X.spout), rimeArt = pic('rime', 90, 30, 45, 20, X.rime, 1.8), tokenArt = k => sp('dutok' + k, 36, 36, 18, 18, c => X.token(c, k), 2.4), GLOW = k => X.RIM[k];
  // a trick as a medal
  function orb(x, y, k, r, t) { glow(x, y, r * 2.2, GLOW(k), 0.34); put(tokenArt(k), x, y, r / 14, Math.sin(t * 2.4 + x) * 0.12); bare(() => { for (let i = 0; i < 5; i++) { const a = t * 1.3 + i * TAU / 5, q = 0.5 + 0.5 * Math.sin(t * 5 + i * 2.3), R = r * (1.5 + 0.12 * Math.sin(t * 3 + i)); ctx.fillStyle = A(i % 2 ? '#fff6dc' : GLOW(k), 0.3 + 0.6 * q); star(ctx, x + Math.cos(a) * R, y + Math.sin(a) * R, r * (0.12 + 0.16 * q), 0.34, 4, a); ctx.fill(); } }); }
  // a first-year as a frog, hat and all
  const frog = (id, x, y, face, air, k = 1, vy = 0) => WZMORPH.animal('frog', x, y, face, id ? '#5aa8ff' : '#ff9a3c', G.clock, { k, air, vy });
  function fountain(ph, t) {
    blitSprite(fountArt(), K.mid, F); const by = F - K.wallH - 27, H0 = ph.fount ? by - (K.fountain.y0 - 40) : ph.round === 1 ? 17 : 9; ph._f = ph._f == null ? H0 : ph._f + (H0 - ph._f) * 0.16; const hh = ph._f * (1 + Math.sin(t * 9) * 0.03), k = clamp((hh - 10) / 70, 0, 1);
    ctx.save(); ctx.translate(K.mid, by); ctx.scale(0.42 + 0.58 * k, hh / 98); blitSprite(spoutArt(Math.floor(t * 9) & 3), 0, 0); ctx.restore();
    bare(() => { ctx.lineWidth = 1; for (let i = 0; i < 5; i++) { const u = (t * 1.6 + i / 5) % 1, x = K.mid + (i - 2) * 13 + Math.sin(i * 7) * 5; ctx.strokeStyle = `rgba(244,252,248,${0.8 * (1 - u)})`; ctx.beginPath(); ctx.ellipse(x, F - K.wallH - 18, 2 + u * 7 * (0.5 + k * 0.5), 0.6 + u * 1.5, 0, 0, TAU); ctx.stroke(); } }); if (ph.round >= 1) Lumen.lamp(K.mid, by - hh * 0.5, 130, '#bfe0dc', 0.25 + k * 0.35);
  }
  // a stone in the air: the light the spell leaves under it, and grit that falls out of its bed
  function stone(s, t) { const x = (s.x0 + s.x1) / 2, w = s.x1 - s.x0; bare(() => { const g = ctx.createLinearGradient(0, s.y0 + 30, 0, s.y0 + 84); g.addColorStop(0, 'rgba(238,220,160,0.2)'); g.addColorStop(1, 'rgba(238,220,160,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 40, s.y0 + 30); ctx.lineTo(x + 40, s.y0 + 30); ctx.lineTo(x + 20, s.y0 + 84); ctx.lineTo(x - 20, s.y0 + 84); ctx.fill(); for (let i = 0; i < 6; i++) { const h = hash(i + w, x | 0), u = (t * 0.45 + (h % 97) / 97) % 1; ctx.fillStyle = i % 2 ? `rgba(246,230,178,${0.75 * (1 - u)})` : `rgba(120,108,92,${0.9 * (1 - u)})`; const X0 = x - 48 + h % 96, Y0 = s.y0 + 34 + (i % 2 ? 40 * (1 - u) : u * u * 46); circle(X0, Y0, i % 2 ? 1.5 : 1.8); ctx.fill(); } }); put(slabArt(w), x, s.y0, 1, 0); }
  // the thunderpuff of round 3 and what it sneezes across the court
  function weather(ph, t) {
    const V = K.sneeze.y, x = 480 + Math.sin(ph.t * 0.4) * 300, y = 132 + Math.sin(t * 2) * 5, z = ph.sneeze; wizBeastDrawPuff(x, y, 0.62, Math.cos(ph.t * 0.4) > 0 ? 1 : -1, { run: true, air: true, stat: z ? 1 : 0.2 }); if (!z) return;
    if (z.t > 0) { WZBEAST.arcs(x, y - 6, 40, 3, t, 1.4); bare(() => { const k = 0.5 + 0.5 * Math.sin(t * 18); ctx.lineCap = 'round'; for (const [w, col] of [[5, A(INK, 0.35)], [2.4, A('#f6d278', 0.55 + 0.45 * k)]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash([13, 12]); ctx.lineDashOffset = -t * 70; ctx.beginPath(); ctx.moveTo(-60, V); ctx.lineTo(W + 60, V); ctx.stroke(); } ctx.setLineDash([]); ctx.fillStyle = A('#fff3c8', 0.9); for (let i = 0; i < 9; i++) { star(ctx, (i * 131 + Math.floor(t * 9) * 47) % (W + 80) - 40, V + ((i * 7 + Math.floor(t * 9)) % 5 - 2) * 4, 3.4, 0.3, 4, i); ctx.fill(); } }); }
    else { const n = Math.floor(t * 26); WZBEAST.bolt(x, y + 14, x, V, n + 5, 2.4, 12, 0); WZBEAST.bolt(x, V, -70, V, n, 3, 16, 1); WZBEAST.bolt(x, V, W + 70, V, n + 9, 3, 16, 1); Lumen.lamp(480, V, 640, '#fff0c4', 0.9); }
  }
  function things(st) {
    const ph = st.ph, t = G.clock; WZA.shade(K.mid, F, K.wallW + 40, 0.34); fountain(ph, t); for (const s of ph.stones) { WZA.shade((s.x0 + s.x1) / 2, F + 1, 110, 0.12); stone(s, t); }
    for (const q of ph.tokens) { ctx.save(); ctx.globalAlpha = q.life < 2 ? 0.5 + 0.5 * Math.sin(t * 14) : 1; orb(q.x, q.y + Math.sin(t * 4 + q.x) * 4, q.kind, 15, t); ctx.restore(); Lumen.lamp(q.x, q.y, 80, GLOW(q.kind), 0.4); }
    if (ph.round >= 2) weather(ph, t);
    // wands out: at the rival while a spell is being held or has just gone
    for (const p of G.players) {
      const q = ph.p[p.id], d = p.id ? -1 : 1; if (q.icy > 0) { const k = clamp(q.icy * 3, 0, 1); ctx.save(); ctx.globalAlpha = k; put(rimeArt(), p.x + p.w / 2, p.y + p.h + 1, 0.8); ctx.restore(); for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; WZFROSTFLAME.flakes(p.x + p.w / 2 + Math.sin(i * 2.1 + t) * 22, p.y + p.h - 4 - u * 30, 4.6, i, t + i, k * (1 - u)); } }
      if (q.frog > 0) { frog(p.id, p.x + p.w / 2, p.y + p.h, p.face || d, !p.grounded, q.tiny > 0 ? 0.6 : 0.95, p.vy); continue; }
      p.mood = ph.mode === 'over' || ph.mode === 'done' ? (ph.winner === p.id ? 'happy' : 'sad') : q.hit > 0.3 ? 'scared' : q.hold > 0.1 ? 'fierce' : '';
      if (q.hold > 0 || q.rest > 0.15) { const k = clamp(q.hold / K.big.hold, 0, 1), a = q.hold > 0.3 ? (d > 0 ? -0.8 : -Math.PI + 0.8) : d > 0 ? 0 : Math.PI, tip = WZA.cast(p, a, q.trick ? q.trick : p.id ? 'zoom' : 'flame', 0.7 + k); if (q.hold > 0.15) { glow(tip.x, tip.y, 14 + k * 20, '#f8d684', 0.3 + k * 0.25); shape(tip.x, tip.y, 4 + k * 8, k >= 1 ? '#fff6d2' : GOLD, t * 8); Lumen.lamp(tip.x, tip.y, 60 + k * 70, '#ffdc90', k * 0.7); } }
    }
  }
  const hide = st => st.ph.p ? st.ph.p.map(q => q.frog > 0) : false;
  // a small star with an inked edge
  const shape = (x, y, r, col, a = 0, n = 5) => bare(() => { ctx.lineJoin = 'round'; star(ctx, x, y, r, 0.44, n, a); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, r * 0.22); ctx.stroke(); ctx.fillStyle = col; ctx.fill(); });
  // a spark (r 9) or a big bolt (r 14): a star with a torn tail
  const HUE = [['#e88a4a', '#fbe2b4'], ['#6fb0d0', '#e2f3f4']];
  function comet(b, t) {
    const big = b.kind === 'big', r = big ? K.big.r : K.spark.r, [col, lite] = b.fizz ? ['#a09a94', '#e0dcd2'] : big ? ['#e8b84e', '#fff2c0'] : HUE[b.from], l = r * (big ? 6 : 7), wob = i => Math.sin(t * 38 + i * 2) * r * 0.2; glow(b.x, b.y, r * 2.8, col, 0.34);
    bare(() => { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy || 0, b.vx)); ctx.lineJoin = ctx.lineCap = 'round';
      for (const [k, c0, c1] of [[1, col, 0.9], [0.5, lite, 0.95]]) { ctx.fillStyle = lin(ctx, -l * (0.5 + k * 0.5), 0, 0, 0, A(c0, 0), A(c0, c1)); ctx.beginPath(); ctx.moveTo(0, -r * 0.86 * k); ctx.quadraticCurveTo(-l * 0.4, -r * 0.8 * k + wob(1), -l * 0.72 * (0.5 + k * 0.5), -r * 0.5 * k + wob(2)); ctx.quadraticCurveTo(-l * 0.5, -r * 0.1 + wob(3), -l * (0.5 + k * 0.5), wob(4)); ctx.quadraticCurveTo(-l * 0.45, r * 0.3 * k, -l * 0.6 * (0.5 + k * 0.5), r * 0.62 * k + wob(5)); ctx.quadraticCurveTo(-l * 0.3, r * 0.8 * k, 0, r * 0.86 * k); ctx.fill(); }
      ctx.strokeStyle = A(dk(col, 0.6), 0.55); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(0, -r * 0.86); ctx.quadraticCurveTo(-l * 0.4, -r * 0.8 + wob(1), -l * 0.62, -r * 0.5 + wob(2)); ctx.moveTo(0, r * 0.86); ctx.quadraticCurveTo(-l * 0.3, r * 0.8, -l * 0.52, r * 0.6 + wob(5)); ctx.stroke(); ctx.restore(); });
    shape(b.x, b.y, r * 1.5, lite, t * (big ? 7 : 12)); bare(() => { star(ctx, b.x, b.y, r * 0.8, 0.46, 5, t * (big ? 7 : 12)); ctx.fillStyle = col; ctx.fill(); }); Lumen.lamp(b.x, b.y, big ? 150 : 100, col, 0.6);
  }
  function top(st) {
    const ph = st.ph, t = G.clock;
    for (const b of ph.bolts) { if (b.door > 0) { const k = clamp((0.5 - b.door) / 0.2, 0, 1), d = Math.sign(b.vx) || 1; ctx.save(); ctx.translate(b.x - d * 10, b.y); ctx.rotate(d * TAU / 4); WZPORTAL.openDoor(b.from ? 0 : 1, 22, k, 1, t); ctx.restore(); Lumen.lamp(b.x, b.y, 110, WZPORTAL.DOOR[b.from ? 0 : 1].lite, 0.5); } else comet(b, t); }
    for (const p of G.players) {
      const q = ph.p[p.id], x = p.x + p.w / 2, y = p.y + p.h / 2; if (q.shield) { const fresh = q.up < K.shield.bounce, r = K.shield.r + 7; WZEXAM.bubble(x, y - 4, r, q.bar, p.id ? Math.PI : 0, fresh); if (fresh) bare(() => { const u = q.up / K.shield.bounce; ctx.strokeStyle = `rgba(255,250,226,${1 - u})`; ctx.lineWidth = 3.4 * (1 - u) + 1; circle(x, y - 4, r + 3 + u * 9); ctx.stroke(); }); }
      if (q.trick) orb(x, p.y - 58 + Math.sin(t * 4) * 3, q.trick, 12, t);
      if (q.spin > 0) { const k = 1 - q.spin / 0.6; for (let i = 0; i < 5; i++) { const a = t * 7 + i * TAU / 5; shape(x + Math.cos(a) * (16 + k * 12), p.y - 14 + Math.sin(a) * 6 - k * 10, 5.6 * (1 - k * 0.6), i & 1 ? GOLD : '#fff4d4', a); } }
    }
  }
  function hud(st) {
    const ph = st.ph, z = wizBig() ? 1.3 : 1; if (st.cut) return;
    for (const id of [0, 1]) {
      const n = K.stars + ph.extra[id], w = (Math.max(n, 5) * 21 + 24) * z, h = 58 * z, x = id ? W - 14 - w : 14, y = 84, dx = i => (id ? x + w - (22 + i * 21) * z : x + (22 + i * 21) * z); WZA.pill(x, y, w, h, 13); bare(() => { ctx.fillStyle = PCOL[id]; rr(id ? x + w - 4 : x, y + 10, 4, h - 20, 2); ctx.fill(); });
      for (let i = 0; i < n; i++) { const on = i < ph.stars[id], X0 = dx(i), Y = y + 38 * z; bare(() => { ctx.lineJoin = 'round'; star(ctx, X0, Y, 9 * z, 0.48); if (on) { ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fillStyle = i >= K.stars ? '#e89a3e' : '#f3d384'; ctx.fill(); } else { ctx.strokeStyle = 'rgba(255,246,226,0.34)'; ctx.lineWidth = 1.3; ctx.stroke(); } }); }
      text(NAMES[id], id ? x + w - 14 * z : x + 14 * z, y + 15 * z, 14 * z, '#fff6e2', id ? 'right' : 'left', 'body'); bare(() => { for (let i = 0; i < K.wins; i++) { const X0 = id ? x + (16 + i * 16) * z : x + w - (16 + i * 16) * z; circle(X0, y + 15 * z, 5 * z); ctx.fillStyle = i < ph.wins[id] ? GOLD : 'rgba(255,246,226,0.16)'; ctx.fill(); } });
    }
    const tm = Math.max(0, Math.ceil(ph.time)), s = ph.sd ? 'Next hit wins!' : '' + tm, w = (ph.sd ? 150 : 62) * z; WZA.pill(W / 2 - w / 2, 84, w, 32 * z, 12); text(s, W / 2, 84 + 16.5 * z, (ph.sd ? 17 : 21) * z, ph.sd || tm <= 10 ? '#f4a07c' : '#fff6e2', 'center', 'body');
  }

  /* ---------- graduation night ---------- */
  const daisArt = pic('dais', 130, 80, 65, 70, X.dais), carpetArt = pic('carpet', 460, 126, 230, 8, X.carpet, 1.4);
  // a rocket that has burst: long petals of sparks that hang and fall
  function rocket(f, t) {
    const u = f.t / 1.3, r = 16 + Math.pow(u, 0.5) * 84, a = clamp(1.2 - u * 1.2, 0, 1), col = qMix(f.col, '#ffe0a8', 0.3); glow(f.x, f.y, 80, col, 0.16 * a); Lumen.lamp(f.x, f.y, 220, col, 0.4 * a);
    bare(() => { ctx.lineCap = 'round'; for (let k = 0; k < 26; k++) { const q = k * TAU / 26 + f.x, R = r * (k % 2 ? 1 : 0.62), c = Math.cos(q), s = Math.sin(q), x = f.x + c * R, y = f.y + s * R + u * u * 38, l = 0.36; ctx.strokeStyle = A(k % 3 ? col : '#fff4d8', a * 0.85); ctx.lineWidth = 3.4 * (1 - u) + 0.8; ctx.beginPath(); ctx.moveTo(x - c * R * l, y - s * R * l - u * 9); ctx.quadraticCurveTo(x - c * R * 0.12, y - s * R * 0.12 - u * 5, x, y); ctx.stroke(); ctx.fillStyle = A('#fffbea', a); star(ctx, x, y, 3.6 * (1 - u) + 1, 0.32, 4, t * 5 + k); ctx.fill(); } });
  }
  function endScene(st) {
    const c = st.cut, t = G.clock, joy = c.t > 3.8 ? 1 : 0.35; backdrop(st, 2); for (const f of c.fw) rocket(f, t); yard(st, t, [joy, joy]);
    // the carpet, and the desk with the Blot in its jar on it, small and sorry
    blitSprite(carpetArt(), 480, F); WZA.shade(742, F, 120); blitSprite(daisArt(), 742, F + 4); ctx.save(); ctx.translate(742, F - 52); ctx.scale(0.6, 0.6); WZEXAM.pot(true, 1, t); ctx.restore();
    wizDrawHm(st.hm);
    if (c.hats) c.hats.forEach((h, id) => { h.x = G.players[id].x + 13; ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot); WZA.hat(id, 0, 0, 0.72, wizHatStars(st), wizChampOf(st) === id); ctx.restore(); if (h.vy) WZA.motes(h.x, h.y, 26, 'glow', t, 6); });
  }
  WZA.endScene = endScene;
  // (for the painters in the background: pictures that show only now and then, asked for by pictures.js)
  function all() { for (const [, f] of ALL) f(); for (const k in WIZDUEL.tricks || {}) tokenArt(k); for (let v = 0; v < 7; v++) for (const up of [0, 1]) for (const side of [0, 1]) pupilArt(v, up, side); }
  return { all, backdrop, back, things, hide, top, hud };
})();

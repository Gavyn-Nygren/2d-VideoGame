/* Pip & Bo - World 32 Superhero City: the costumes (Dec 2026, the redraw). Loads after hero-kit.js.

   K.suit(id, x, y, o) draws Pip or Bo as a comic-book hero, feet at x, y. They stand, run, jump and reach like everywhere else
   (heroDraw, js/hero.js), but every part is inked by INKER: a stitched suit with a collar, a belt and an emblem, gloves, boots,
   a mask with living eyes, and a cape with folds that streams behind them. The parts are painted once each (artSprite).
   A hero's costume follows the power: kits 'speed', 'strong', 'stretch', 'web', 'ghost', 'champ' (none: the plain hero suit).
   Pip's suits are orange and gold with green gloves, boots and mask and a crimson cape (never blue or brown: in green suits
   nobody could tell that this was Pip), Bo's ink-blue, teal and gold (never orange or red).
     o: face, rot, s, sy, sx, vx (so the legs run), vy, air (in the air; else read from vy), stun, alpha, capeV (0 still .. 1 flat out),
        capeUp (the cape blows upwards, falling), arms ('up' | 'ready' | 'grip'), hands ([[x, y], [x, y]] body units, or true with arms),
        pose, mood, gaze, tilt, glow (an aura colour), kit, vanish (the ghost's see-through look), fist ([left, right] how big a champion's gloves are), who (whose walk it is: a portrait and a
        running hero must not share one), noCape. */
'use strict';

(() => {
  const K = HEROCITY, I = INKER, INK = I.INK, TAU = Math.PI * 2, H_ = K.hash, SK = [{ hi: '#ffc07a', mid: '#ec7f2e', lo: '#b04a1c' }, { hi: '#b6d2f2', mid: '#5f93d6', lo: '#335d9f' }];
  // suit, side panel, trim, boots, glove, mask, emblem ground
  const COL = [
    { suit: '#e4582a', side: '#a5341f', trim: '#f6cb4c', boot: '#1f7d4a', glove: '#1f7d4a', mask: '#15573a', cape: '#b81a30', lining: '#6d0f22', lens: '#d8fff0' },
    { suit: '#27356e', side: '#18204a', trim: '#f4d568', boot: '#f4d568', glove: '#f4d568', mask: '#141c42', cape: '#eeb93a', lining: '#96641a', lens: '#fff3c2' },
  ];
  const KITS = {
    plain: [{}, {}], speed: [{ boot: '#f2c23a', glove: '#f7f0dc' }, { suit: '#157a80', side: '#0c4a56', mask: '#0b3440', glove: '#f7f0dc' }],
    strong: [{}, {}],
    stretch: [{ suit: '#f0b83c', side: '#d94f26', trim: '#1c6b42', boot: '#1c6b42', glove: '#1c6b42' }, { suit: '#cfe9dc', side: '#1a7c86', trim: '#125a68', boot: '#125a68', glove: '#125a68' }],
    web: [{ suit: '#ea6a28', side: '#1d7a4c' }, { suit: '#17788a', side: '#0d4656', boot: '#0d4656', glove: '#0d4656' }],
    ghost: [{ suit: '#efdcc0', side: '#c4a589', trim: '#a87f62', boot: '#8d6a58', glove: '#f6ead4', cape: '#f3e4cb', lining: '#a98a72' }, { suit: '#d4e2ee', side: '#9db6cd', trim: '#6f8fae', boot: '#5d7a98', glove: '#ecf4fa', cape: '#dfeaf4', lining: '#86a0ba' }],
    champ: [{ boot: '#f7f0dc' }, { boot: '#f7f0dc' }],
  };
  const pic = (key, w, h, ox, oy, paint) => Quill.whole(() => artSprite('w32h' + key, w, h, ox, oy, c => K.onto(Quill.raw(c), () => { ctx.lineJoin = ctx.lineCap = 'round'; paint(); }), 2.8));
  const bodyP = () => I.rec(() => { ctx.beginPath(); QHero.outline(ctx, 22, 26); });
  const sew = (list, col, w = 0.55) => I.lines(list, w, { col, a: 0.6, b: 0.6, wob: 0.05 });
  // shadow inside a clip: the side away from the light darkens in one shape, with hatching along its edge
  const shadeIn = (P, k, a, seed = 1) => {
    const b = [-16, -34, 32, 40]; ctx.fillStyle = 'rgba(28,14,48,' + a + ')'; ctx.beginPath(); ctx.rect(...b); for (const { p } of P.s) { ctx.moveTo(p[0] - k * 0.72, p[1] - k * 0.6); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i] - k * 0.72, p[i + 1] - k * 0.6); ctx.closePath(); } ctx.fill('evenodd');
    I.hatch(-12, -28, 24, 30, { ang: -0.85, gap: 1.35, len: 4.2, w: 0.5, d: (x, y) => cl(((x * 0.75 + (y + 13) * 0.42) / 9 - 0.42) * 1.5), seed, col: 'rgba(20,12,30,0.85)' });
  }, cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const tufts = (pts, len, col, seed) => { I.feather(pts, len + 0.9, { gap: 1.9, w: 2.7, flip: true, seed, bend: 0.45 }); I.feather(pts, len, { gap: 1.9, w: 1.9, flip: true, seed, bend: 0.45, col }); };
  const star = (x, y, r, r2, a = 0) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + a + i * Math.PI / 5, d = i % 2 ? r2 : r; ctx.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } ctx.closePath(); };
  const boltP = (x, y, s) => { ctx.beginPath(); ctx.moveTo(x + 2.2 * s, y - 5.2 * s); ctx.lineTo(x - 3 * s, y + 0.9 * s); ctx.lineTo(x - 0.4 * s, y + 0.7 * s); ctx.lineTo(x - 1.9 * s, y + 5 * s); ctx.lineTo(x + 3.1 * s, y - 1.3 * s); ctx.lineTo(x + 0.6 * s, y - 1 * s); ctx.closePath(); };

  function skin(id, P) { // the bare head: a root's creases and freckles, a bear's fur
    const s = SK[id], g = ctx.createLinearGradient(-9, -26, 9, -6); g.addColorStop(0, s.hi); g.addColorStop(0.5, s.mid); g.addColorStop(1, I.mix(s.mid, s.lo, 0.6)); ctx.fillStyle = g; ctx.fillRect(-14, -28, 28, 30);
    if (!id) {
      sew([[-10.6, -22, -7, -21.2, -5, -21.6], [10.6, -21, 7.4, -20.4, 6, -20.9], [-10.8, -12.6, -8, -11.9, -6.6, -12.3], [10.9, -13.4, 8.6, -12.6], [-3, -25, -0.6, -24.3, 2, -24.8]], 'rgba(74,26,14,0.8)', 0.75); sew([[-10.4, -21, -7, -20.2], [10.4, -20, 7.4, -19.4], [-3, -24, -0.4, -23.4]], 'rgba(255,214,150,0.8)', 0.55);
      I.spots(-10, -14, 20, 5, 14, 'rgba(110,40,18,0.65)', { r: 0.5, seed: 4 });
    } else for (const [col, n, w, sd] of [[s.lo, 90, 0.6, 3], [s.hi, 80, 0.55, 8]]) { const R = I.rng(sd), L = []; for (let i = 0; i < n; i++) { const x = R(-11, 11), y = R(-26, -8), lit = (-x * 0.6 - (y + 15) * 0.5) / 9 + R(-0.5, 0.5); if (col === s.lo ? lit > 0.1 : lit < 0.1) continue; L.push([x, y, x + x * 0.05 + R(-0.4, 0.4), y + R(1.4, 2.6)]); } I.lines(L, w, { col, a: 1, b: 0, wob: 0 }); }
  }
  function webLines(x, y, col, low) { // a web spun over the cloth from a point
    const L = [], n = 11; for (let k = 0; k < n; k++) { const a = k / n * TAU + 0.2; L.push([x, y, x + Math.cos(a) * 28, y + Math.sin(a) * 28]); }
    for (const r of [5, 9.4, 14.4, 20]) for (let k = 0; k < n; k++) { const a = k / n * TAU + 0.2, b = (k + 1) / n * TAU + 0.2, m = (a + b) / 2; L.push([x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(m) * r * 0.86, y + Math.sin(m) * r * 0.86, x + Math.cos(b) * r, y + Math.sin(b) * r]); } I.lines(L, low || 0.5, { col, a: 1, b: 1, wob: 0 });
  }
  const make = {};
  function artOf(id, kit) {
    kit = KITS[kit] ? kit : 'plain'; const key = kit + id; if (make[key]) return make[key];
    const c = Object.assign({}, COL[id], KITS[kit][id]), s = SK[id], full = kit === 'web', hood = kit === 'ghost', bare = kit === 'champ', face = Object.assign(Object.create(QHero), { skin: QHero.skin.map((q, i) => (i === id ? Object.assign({}, q, { edge: '#1b1016', lid: hood ? I.dk(s.mid, 0.35) : c.mask }) : q)) });
    const dizzy = Object.assign(Object.create(QHero), { skin: face.skin.map(q => Object.assign({}, q, { edge: hood ? '#1b1016' : '#f6ecd2' })) });
    const S = { skin: [s, s], kit, c, cloth: g => QHero.cloth(g), shade: w => QHero.shade(w) };
    S.body = (_, w, h, fs) => { const sp = pic('B' + key + fs, 38, 42, 19, 35, () => {
      const P = bodyP(), lk = fs * 1.6;
      if (id && !full && !hood) { const p = P.s[0].p, q = []; for (let i = 0; i < p.length; i += 2) if (p[i + 1] < -11.5) q.push(p[i], p[i + 1]); const cut = q.findIndex((v, i) => i % 2 === 0 && i > 1 && Math.hypot(q[i] - q[i - 2], q[i + 1] - q[i - 1]) > 6); const L = cut > 0 ? [q.slice(0, cut), q.slice(cut)] : [q]; L.forEach((r, i) => r.length > 3 && tufts(r, 1.7, s.mid, 3 + i)); }
      trace(P); ctx.fillStyle = s.mid; ctx.fill(); ctx.save(); trace(P); ctx.clip();
      if (!full && !hood) skin(id, P);
      const nk = -9.8, suitP = () => { ctx.beginPath(); ctx.moveTo(-13, nk - 1.6); ctx.quadraticCurveTo(-7, nk + 0.4, lk, nk + 2.2); ctx.quadraticCurveTo(7, nk + 0.4, 13, nk - 1.6); ctx.lineTo(13, 2); ctx.lineTo(-13, 2); ctx.closePath(); };
      if (full || hood) { ctx.fillStyle = c.suit; ctx.fillRect(-14, -28, 28, 30); }
      if (full) {
        ctx.fillStyle = c.side; ctx.beginPath(); ctx.moveTo(-13, -12); ctx.quadraticCurveTo(-6.6, -8, -7.2, 1); ctx.lineTo(-13, 1); ctx.moveTo(13, -12); ctx.quadraticCurveTo(6.6, -8, 7.2, 1); ctx.lineTo(13, 1); ctx.fill(); webLines(lk * 1.1, -19, 'rgba(12,16,22,0.8)', 0.5);
        // the lower half of the face is bare: a cowl, not a mask
        const jaw = () => { ctx.beginPath(); ctx.moveTo(lk * 1.4 - 7.8, -14.6); ctx.quadraticCurveTo(lk * 1.4 - 3.4, -12.8, lk * 1.4, -14.4); ctx.quadraticCurveTo(lk * 1.4 + 3.4, -12.8, lk * 1.4 + 7.8, -14.6); ctx.quadraticCurveTo(lk * 1.4 + 8, -8.2, lk * 1.4, -7); ctx.quadraticCurveTo(lk * 1.4 - 8, -8.2, lk * 1.4 - 7.8, -14.6); ctx.closePath(); }; I.fill(jaw, s.mid); ctx.save(); trace(I.rec(jaw)); ctx.clip(); skin(id, P); ctx.fillStyle = 'rgba(28,14,48,0.34)'; ctx.fillRect(-12, -15, 24, 2); ctx.restore(); I.ink(jaw, 1, { wob: 0.05 });
        ctx.fillStyle = INK; ctx.fillRect(-13, -3.4, 26, 2.6); ctx.fillStyle = c.trim; ctx.fillRect(-13, -2.9, 26, 1.6); I.shape(() => circle(lk, -2.4, 2.9), '#fff6dc', { lw: 0.8, sh: 0 }); I.lines([0, 1, 2, 3].map(k => { const a = k * Math.PI / 4; return [lk - Math.cos(a) * 2.4, -2.4 - Math.sin(a) * 2.4, lk + Math.cos(a) * 2.4, -2.4 + Math.sin(a) * 2.4]; }), 0.45, { a: 1, b: 1, wob: 0, col: c.mask }); ctx.strokeStyle = c.mask; ctx.lineWidth = 0.45; circle(lk, -2.4, 1.3); ctx.stroke();
      } else if (hood) {
        sew([[-8, -25, -9.6, -15, -8.4, -8], [-4.4, -25.6, -6.4, -21], [9, -24, 10, -15, 8, -8], [5, -25.6, 7.2, -21]], I.dk(c.side, 0.35), 0.7);
        I.fill(() => { ctx.beginPath(); ctx.ellipse(lk * 1.1, -15.4, 9.4, 8.2, 0, 0, TAU); }, I.dk(s.lo, 0.35)); ctx.save(); ctx.beginPath(); ctx.ellipse(lk * 1.1, -15.4, 9.4, 8.2, 0, 0, TAU); ctx.clip(); const g = ctx.createLinearGradient(0, -22, 0, -8); g.addColorStop(0, I.dk(s.lo, 0.7)); g.addColorStop(0.45, I.dk(s.lo, 0.15)); g.addColorStop(1, s.mid); ctx.fillStyle = g; ctx.fillRect(-14, -26, 28, 22); I.hatch(-11, -23, 24, 9, { ang: 1.2, gap: 1.3, len: 3.6, w: 0.55, d: (x, y) => cl((-13 - y) / 8) }); ctx.restore();
        I.ink(() => { ctx.beginPath(); ctx.ellipse(lk * 1.1, -15.4, 9.4, 8.2, 0, 0, TAU); }, 1.05); I.lines([[lk * 1.1 - 9.8, -16, lk * 1.1 - 8.6, -20.6, lk * 1.1 - 3, -23.4]], 0.8, { col: '#fffaf0', q: true, wob: 0 });
        sew([[-10, -5.6, -4, -4.4, 0, -4.6], [10, -5, 5, -3.8], [-3, -4, -4.4, 0], [4, -4, 5.4, 0], [0.6, -4, 0.4, 0]], I.dk(c.side, 0.45), 0.65); I.shape(() => { ctx.beginPath(); ctx.ellipse(lk, -5.6, 2.2, 1.9, 0, 0, TAU); }, c.trim, { lw: 0.8, sh: 0.8, tone: false });
      } else {
        I.fill(suitP, bare ? s.mid : c.suit); if (bare) { ctx.save(); trace(I.rec(suitP)); ctx.clip(); skin(id, P); ctx.fillStyle = I.dk(s.mid, 0.12); ctx.fillRect(-13, -9, 26, 10); I.lines([[lk - 5.4, -8, lk - 2.6, -6.6, lk, -7.8], [lk, -7.8, lk + 2.6, -6.6, lk + 5.4, -8]], 0.7, { q: true, col: I.dk(s.lo, 0.45) }); ctx.restore(); }
        if (kit === 'stretch') { ctx.save(); trace(I.rec(suitP)); ctx.clip(); for (const y of [-10.8, -7, -3.2]) { I.fill(() => { ctx.beginPath(); ctx.moveTo(-13, y - 0.6); ctx.quadraticCurveTo(lk, y + 2.6, 13, y - 0.6); ctx.lineTo(13, y + 1.3); ctx.quadraticCurveTo(lk, y + 4.5, -13, y + 1.3); ctx.closePath(); }, c.side); I.lines([[-13, y - 0.6, lk, y + 2.6, 13, y - 0.6], [-13, y + 1.3, lk, y + 4.5, 13, y + 1.3]], 0.5, { q: true, a: 1, b: 1, wob: 0 }); } ctx.restore(); }
        else if (!bare) { ctx.fillStyle = c.side; ctx.beginPath(); ctx.moveTo(-13, nk); ctx.quadraticCurveTo(-7.6, -7, -8.2, 2); ctx.lineTo(-13, 2); ctx.moveTo(13, nk); ctx.quadraticCurveTo(7.6, -7, 8.2, 2); ctx.lineTo(13, 2); ctx.fill(); sew([[-10.4, nk + 0.4, -8, -6.6, -8.2, 0], [10.4, nk + 0.4, 8, -6.6, 8.2, 0]], INK, 0.55); }
        if (kit === 'strong') { ctx.fillStyle = I.lt(c.suit, 0.22); ctx.beginPath(); ctx.ellipse(lk - 3.4, -7, 3, 1.9, 0.2, 0, TAU); ctx.ellipse(lk + 3.4, -7, 3, 1.9, -0.2, 0, TAU); ctx.fill(); sew([[lk, -8.4, lk, -5.2], [lk - 6, -6, lk - 3, -4.8, lk, -5.4], [lk, -5.4, lk + 3, -4.8, lk + 6, -6]], INK, 0.6); }
        // the collar
        if (!bare) { I.lines([[-12.4, nk - 1.4, -7, nk + 0.5, lk, nk + 2.3], [lk, nk + 2.3, 7, nk + 0.5, 12.4, nk - 1.4]], 2.5, { a: 1, b: 1, wob: 0 }); I.lines([[-12.4, nk - 1.4, -7, nk + 0.5, lk, nk + 2.3], [lk, nk + 2.3, 7, nk + 0.5, 12.4, nk - 1.4]], 1.35, { a: 1, b: 1, wob: 0, col: c.trim }); }
        // belt, or a champion's shorts and plate
        if (bare) { ctx.fillStyle = c.suit; ctx.fillRect(-13, -4.6, 26, 6); ctx.fillStyle = c.trim; ctx.fillRect(-10.4, -4.6, 1.5, 6); ctx.fillRect(8.9, -4.6, 1.5, 6); sew([[-6, -2.4, -5, 0], [4.6, -2.2, 4, 0], [-1.4, -1.8, -1, 0]], INK, 0.6); }
        const wide = kit === 'strong' || bare, by = wide ? -3.9 : -3, bh = wide ? 3.4 : 2; ctx.fillStyle = INK; ctx.fillRect(-13, by - bh / 2 - 0.5, 26, bh + 1); ctx.fillStyle = bare ? '#5a1622' : c.trim; if (bare && id) ctx.fillStyle = '#2c2a36'; ctx.fillRect(-13, by - bh / 2, 26, bh); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-13, by - bh / 2, 26, 0.6); if (!wide) sew([[lk - 6, by - 1, lk - 6, by + 1], [lk + 6, by - 1, lk + 6, by + 1]], INK, 0.6);
        if (wide) { I.shape(() => rr(lk - (bare ? 5.2 : 2.9), by - (bare ? 3 : 2.5), bare ? 10.4 : 5.8, bare ? 5.8 : 5, 1.5), bare ? '#f6cf4a' : '#fff0b0', { lw: 0.9, sh: 1.4, tone: false, sc: '#b67d1c' }); I.fill(() => star(lk, by, bare ? 2 : 1.7, 0.8), bare ? '#a01c28' : c.suit); if (bare) I.rivets(lk - 4.1, by, lk + 4.1, by, 8.2, 0.55, '#fff6c8'); }
        else I.shape(() => rr(lk - 1.9, by - 1.7, 3.8, 3.4, 0.7), '#fff0b0', { lw: 0.8, sh: 0.8, tone: false });
        if (kit === 'speed') { I.shape(() => circle(lk, -3.5, 3.1), '#fff6dc', { lw: 0.9, sh: 0 }); I.fill(() => boltP(lk, -3.5, 0.55), id ? '#0c4a56' : '#c4202e'); }
        else if (kit === 'plain' || kit === 'stretch') { I.shape(() => circle(lk, -3.5, 3.1), '#fff6dc', { lw: 0.9, sh: 0 }); I.fill(() => star(lk, -3.4, 2.6, 1.15), c.mask); }
      }
      shadeIn(P, 3.2, 0.34, 7 + id); ctx.fillStyle = 'rgba(255,250,225,0.4)'; ctx.beginPath(); ctx.ellipse(-5.8, -22.6, 2.6, 1, -0.7, 0, TAU); ctx.fill(); ctx.restore();
      I.lines([[-9.9, -8, -10.3, -16, -8.6, -21.4]], 0.8, { q: true, col: 'rgba(255,248,220,0.75)', wob: 0 }); I.ink(P, 1.75, { seed: id + 3, wob: 0.12 });
    }); ctx.save(); ctx.scale(w / 22, h / 26); blitSprite(sp, 0, 0); ctx.restore(); };
    S.ear = (_, sd) => blitSprite(pic('E' + key + sd, 20, 20, 10, 11, () => {
      const f = () => circle(0, -1.6, 5.1), col = full || hood ? c.suit : s.mid; if (!full && !hood) { const p = I.rec(f).s[0].p.filter((v, i, a) => a[i % 2 ? i : i + 1] < 1.4); tufts(p, 1.25, col, 5 + sd); } I.shape(f, col, { lw: 1.4, sh: 1.9, tone: false, sc: full || hood ? c.side : s.lo, wob: 0.1 });
      I.shape(() => { ctx.beginPath(); ctx.ellipse(sd * -0.4, -1.2, 2.8, 3, 0, 0, TAU); }, full ? c.side : hood ? I.lt(c.side, 0.3) : '#8d6f92', { lw: 0.7, sh: 1.3, tone: false, wob: 0 }); if (full) I.lines([[-5, -1.6, 5, -1.6], [0, -6.6, 0, 3.4]], 0.45, { a: 1, b: 1 });
    }), 0, 0);
    // a champion's boxing glove, four times as large as life so that giant fists stay sharp: pointing right, the wrist at the left
    const box = pic.bind(null, 'X' + key, 58, 50, 32, 25, () => {
      const g = id ? '#e6b23c' : '#2f8f58', d = I.dk(g, 0.42); I.shape(() => { ctx.beginPath(); ctx.moveTo(-27, -9.5); ctx.quadraticCurveTo(-18, -12, -9, -10); ctx.lineTo(-9, 11); ctx.quadraticCurveTo(-18, 12.5, -27, 10); ctx.closePath(); }, '#f4ead0', { lw: 2.2, sh: 5, tone: false }); I.lines([[-22, -9, -22, 10.5], [-16, -10, -13, -3], [-13, -10, -16, -3], [-16, 1, -13, 8], [-13, 1, -16, 8]], 1.4, { a: 1, b: 1, col: '#8d6f4a' });
      I.shape(() => { ctx.beginPath(); ctx.moveTo(-11, -9); ctx.bezierCurveTo(-8, -19, 10, -20, 17, -12); ctx.bezierCurveTo(24, -3, 22, 11, 11, 15); ctx.bezierCurveTo(2, 18, -9, 16, -12, 10); ctx.closePath(); }, g, { lw: 2.8, sh: 9, sc: d, cell: 3, in() { I.lines([[9, -15, 14, -6, 12, 4], [15, -9, 18, -2, 16, 5]], 1.5, { q: true, a: 0.2, b: 0.2 }); I.lines([[-4, -13, 3, -15.6, 9, -14]], 3, { q: true, a: 0, b: 0, col: 'rgba(255,252,230,0.85)' }); I.hatch(-10, 4, 30, 12, { ang: -0.8, gap: 3.6, len: 7, w: 1, d: 0.6 }); } });
      I.shape(() => { ctx.beginPath(); ctx.moveTo(-9, -3); ctx.bezierCurveTo(-4, -9, 6, -9, 9, -4); ctx.bezierCurveTo(11, 0, 6, 3, 1, 2.4); ctx.bezierCurveTo(-3, 2, -7, 2, -9, -3); ctx.closePath(); }, I.lt(g, 0.12), { lw: 2, sh: 3.4, sc: d, tone: false });
    });
    const big = kit === 'strong', gl = pic.bind(null, 'G' + key, 18, 18, 8, 9, () => {
      if (big) { // a gauntlet of plates
        I.shape(() => { ctx.beginPath(); ctx.moveTo(-6.4, -3.1); ctx.lineTo(-1.6, -2.7); ctx.lineTo(-1.6, 2.7); ctx.lineTo(-6.4, 3.3); ctx.closePath(); }, c.side, { lw: 0.9, sh: 1.2, tone: false }); I.lines([[-4.9, -2.9, -4.9, 3.1]], 1, { a: 1, b: 1, col: c.glove }); I.shape(() => { ctx.beginPath(); ctx.moveTo(-1.8, -2.9); ctx.quadraticCurveTo(0.6, -4.4, 3.2, -3.4); ctx.quadraticCurveTo(5.2, -2.4, 5, 0.3); ctx.quadraticCurveTo(4.8, 3.3, 1.8, 3.6); ctx.quadraticCurveTo(-1, 3.6, -1.9, 2.8); ctx.closePath(); }, c.glove, { lw: 1, sh: 1.8, tone: false, wob: 0.08 });
        sew([[4.9, -1.4, 2.6, -1], [5, 0.3, 2.6, 0.5], [4.6, 1.9, 2.4, 1.9], [0.2, -3.4, 0.8, 0, 0, 3.2]], INK, 0.6); I.rivets(1.6, -2.1, 1.6, -2, 4, 0.5, '#fffbe0');
      } else { I.shape(() => { ctx.beginPath(); ctx.moveTo(-4.6, -2.3); ctx.lineTo(-2, -1.9); ctx.lineTo(-2, 1.9); ctx.lineTo(-4.6, 2.3); ctx.closePath(); }, I.dk(c.glove, 0.12), { lw: 0.8, sh: 0.9, tone: false });
        I.shape(() => { ctx.beginPath(); ctx.moveTo(-0.9, -1.9); ctx.quadraticCurveTo(-0.4, -4, 0.9, -3.7); ctx.quadraticCurveTo(1.8, -3.3, 1, -1.9); ctx.closePath(); }, c.glove, { lw: 0.7 }); I.shape(() => { ctx.beginPath(); ctx.moveTo(-2.2, -1.8); ctx.quadraticCurveTo(-0.4, -3, 1.6, -2.5); ctx.quadraticCurveTo(3.5, -1.8, 3.4, 0.2); ctx.quadraticCurveTo(3.2, 2.5, 1.1, 2.8); ctx.quadraticCurveTo(-1.4, 2.9, -2.4, 1.6); ctx.closePath(); }, c.glove, { lw: 0.9, sh: 1.2, tone: false, wob: 0.08 }); sew([[3.3, -0.8, 1.6, -0.5], [3.3, 0.7, 1.6, 0.8]], INK, 0.5); }
    });
    S.limb = (x0, y0, x1, y1, _, w, end) => {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, bx = (x0 + x1) / 2 - dy / l * Math.min(2.6, l * 0.16) * Math.sign(x0 || 1), by = (y0 + y1) / 2 + Math.abs(dx) / l * Math.min(2.6, l * 0.16), sl = bare ? s : { mid: full ? c.side : c.suit, lo: c.side, hi: I.lt(c.suit, 0.4) }, W1 = w + (big ? 1.5 : 0.5); ctx.lineCap = 'round';
      for (const [col, lw, o] of [[INK, W1 + 1.9, 0], [bare ? s.lo : sl.lo, W1, 0], [sl.mid, W1 * 0.62, -0.5], [sl.hi, W1 * 0.2, -1]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0, y0 + o * 0.9); ctx.quadraticCurveTo(bx, by + o * 0.9, x1, y1 + o * 0.6); ctx.stroke(); }
      ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y1 - by, x1 - bx)); if (dx < 0) ctx.scale(1, -1); const z = end / 2.7 * (bare ? 0.42 * (S.fist ? S.fist[x0 > 0 ? 1 : 0] : 1) : 1); ctx.scale(z, z); blitSprite(bare ? box() : gl(), 0, 0); ctx.restore();
    };
    S.foot = (x, y, rot, _, f) => {
      const sp = pic('F' + key, 22, 18, 9, 12, () => {
        const P = I.shape(() => { ctx.beginPath(); ctx.moveTo(-3.9, 0); ctx.quadraticCurveTo(-4.4, -2.6, -3.7, -5); ctx.lineTo(1, -5); ctx.quadraticCurveTo(1.2, -4, 2.6, -3.7); ctx.quadraticCurveTo(6.8, -2.9, 6.4, -0.7); ctx.quadraticCurveTo(6.3, 0.1, 5.2, 0.1); ctx.closePath(); }, c.boot, { lw: 0, sh: 1.6, tone: false, sc: I.dk(c.boot, 0.38, '#3a1c30') });
        ctx.save(); trace(P); ctx.clip(); ctx.fillStyle = I.dk(c.boot, 0.75); ctx.fillRect(-6, -1, 14, 2); if (bare) sew([[-0.6, -4.4, 2.6, -3.2], [0.8, -4.6, 0.2, -3], [2, -4, 1.4, -2.4], [3.2, -3.6, 2.6, -2]], '#a01c28', 0.5); ctx.restore();
        I.shape(() => rr(-4.4, -5.9, 5.9, 1.7, 0.6), I.dk(c.boot, 0.1), { lw: 0.8, sh: 0.7, tone: false }); I.ink(P, 1.15, { wob: 0.08 }); sew([[3.4, -3.4, 2.6, -2.2]], INK, 0.5); I.lines([[-3.1, -4, -3.3, -1.6]], 0.7, { col: 'rgba(255,255,255,0.7)', wob: 0 });
      }); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(f < 0 ? -1 : 1, 1); blitSprite(sp, 0, 0); ctx.restore();
    };
    S.behind = p => { if (p.cape) cape(id, c, p.cape); };
    S.sprout = (a, t, still) => QHero.sprout(a, t, still);
    S.face = (p, a, w, h, fs, st) => {
      const mood = heroMood(p, a, st), lx = p.face * 2.6, ey = -h * 0.672 + cl(p.vy / 300, -1.4, 1.4), kx = w / 22, wide = mood === 'scared' || mood === 'wow', t = G.clock;
      if (full && !st.stun) { // a mask with white eyes: the shape says it all
        for (const sd of [-1, 1]) { const ex = sd * 4.9 * kx + lx * 0.9, r = wide ? 1.16 : mood === 'fierce' || st.run ? 0.86 : 1, bl = p.blink > 0 ? 0.16 : 1, tl = mood === 'happy' ? -0.3 : mood === 'fierce' ? 1.5 : mood === 'sad' ? -1.2 : 0.7; ctx.save(); ctx.translate(ex, ey + 0.2); ctx.scale(sd * r, r * bl); ctx.beginPath(); ctx.moveTo(-3.4, 0.6 + tl * 0.7); ctx.quadraticCurveTo(-1, -2.6 + tl * 0.6, 3.6, -4.6 + (tl < 0 ? 1.4 : 0)); ctx.quadraticCurveTo(4.6, 1.2, 1.6, 3.2); ctx.quadraticCurveTo(-1.8, 3.6, -3.4, 0.6 + tl * 0.7); ctx.closePath(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2.3; ctx.stroke(); ctx.fillStyle = c.lens; ctx.fill(); ctx.fillStyle = 'rgba(40,60,70,0.28)'; ctx.beginPath(); ctx.moveTo(-3.4, 0.6 + tl * 0.7); ctx.quadraticCurveTo(-1, -2.6 + tl * 0.6, 3.6, -4.6 + (tl < 0 ? 1.4 : 0)); ctx.lineTo(3.8, -2.4); ctx.quadraticCurveTo(0, -1, -3.2, 1.4); ctx.fill(); ctx.restore(); }
        const mx = lx * 1.05, my = ey + 6.8; ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.lineCap = 'round'; ctx.beginPath();
        if (mood === 'happy') { ctx.moveTo(mx - 3, my - 0.7); ctx.quadraticCurveTo(mx, my + 0.2, mx + 3.1, my - 0.9); ctx.quadraticCurveTo(mx + 1.4, my + 2.6, mx - 0.4, my + 2.1); ctx.quadraticCurveTo(mx - 2.3, my + 1.4, mx - 3, my - 0.7); ctx.fillStyle = '#4c1620'; ctx.fill(); } else if (wide) { ctx.ellipse(mx, my + 0.3, 1.5, 1.7, 0, 0, TAU); ctx.fillStyle = '#4c1620'; ctx.fill(); } else if (mood === 'fierce') { ctx.moveTo(mx - 2.5, my + 0.6); ctx.quadraticCurveTo(mx, my - 0.2, mx + 2.5, my + 0.2); } else { ctx.moveTo(mx - fs * 2.2, my); ctx.quadraticCurveTo(mx + fs * 0.4, my + 1.2, mx + fs * 2.5, my - 0.8); } ctx.stroke(); if (id) { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(mx, my - 2.9, 1.7, 1.1, 0, 0, TAU); ctx.fill(); }
        return;
      }
      if (!hood && !full) { // the mask: lobes round the eyes, a band to the back of the head, tails that flutter
        const tail = Math.sin(t * 9 + id) * 1.4, bk = -(p.face || 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const [col, lw] of [[INK, 3.3], [c.mask, 1.8]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(bk * w * 0.47, ey); ctx.quadraticCurveTo(bk * (w / 2 + 4), ey - 1 + tail, bk * (w / 2 + 8), ey + 2.5 - tail); ctx.moveTo(bk * w * 0.47, ey + 0.6); ctx.quadraticCurveTo(bk * (w / 2 + 3), ey + 3 - tail * 0.5, bk * (w / 2 + 5.4), ey + 6 + tail); ctx.stroke(); }
        const X = w / 2 - 0.15, m = () => { ctx.beginPath(); ctx.moveTo(-X, ey - 2.4); ctx.quadraticCurveTo(lx - 9 * kx, ey - 5.4, lx - 4.5 * kx, ey - 5.1); ctx.quadraticCurveTo(lx - 1, ey - 4.6, lx, ey - 3); ctx.quadraticCurveTo(lx + 1, ey - 4.6, lx + 4.5 * kx, ey - 5.1); ctx.quadraticCurveTo(lx + 9 * kx, ey - 5.4, X, ey - 2.4); ctx.lineTo(X, ey + 1.8); ctx.quadraticCurveTo(lx + 9 * kx, ey + 5.6, lx + 3.6 * kx, ey + 4.9); ctx.quadraticCurveTo(lx + 1, ey + 4, lx, ey + 2); ctx.quadraticCurveTo(lx - 1, ey + 4, lx - 3.6 * kx, ey + 4.9); ctx.quadraticCurveTo(lx - 9 * kx, ey + 5.6, -X, ey + 1.8); ctx.closePath(); };
        m(); ctx.fillStyle = c.mask; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.stroke(); ctx.strokeStyle = I.lt(c.mask, 0.35); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(lx - 8 * kx, ey - 4); ctx.quadraticCurveTo(lx - 4.5 * kx, ey - 5, lx - 1.6, ey - 3.8); ctx.stroke();
      }
      (st.stun ? dizzy : face).face(p, a, w, h * 1.12, fs, st);
      if (kit === 'speed' && !st.stun) { const gy = -h * 0.98; ctx.strokeStyle = INK; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(-w * 0.42, gy + 1.4); ctx.quadraticCurveTo(0, gy + 0.6, w * 0.42, gy + 1.4); ctx.stroke(); blitSprite(pic('Gg' + id, 22, 12, 11, 6, () => { for (const x of [-4.2, 4.2]) { I.shape(() => { ctx.beginPath(); ctx.ellipse(x, 0, 3.9, 3.1, 0, 0, TAU); }, c.trim, { lw: 0.9, sh: 0.8, tone: false }); I.shape(() => { ctx.beginPath(); ctx.ellipse(x, 0, 2.6, 2, 0, 0, TAU); }, id ? '#e8f6ff' : '#a9ecd4', { lw: 0.6, sh: 0.9, tone: false, sc: id ? '#5f93b0' : '#2f8a74' }); I.lines([[x - 1.4, 0.5, x + 0.2, -1.2]], 0.7, { col: '#ffffff', wob: 0 }); } I.lines([[-0.6, 0, 0.6, 0]], 1.3, { a: 1, b: 1 }); }), lx * 0.7, gy); }
    };
    return (make[key] = S);
  }
  const trace = P => I.trace(P);

  // the cape: cloth hung from the shoulders, turned by the wind, drawn in body units. dir = where the wind blows it (radians)
  function cape(id, c, o) {
    const t = G.clock * (reduceMotion ? 0 : 1), f = o.face || 1, v = cl(o.v), up = cl(o.up || 0, -0.3, 1), n = 7, len = 24, L = [], R = [], M = []; let x = -f * 1.5, y = -14.6;
    // each length of cloth is turned a little further into the wind than the one before, and a wave runs down it
    for (let i = 0; i <= n; i++) { const u = i / n, ay = 1 - v * 1.02 - up * 1.8, ax = -f * (0.14 + v * 1.15 + up * 0.25), w = (0.1 + v * 0.34 + up * 0.3) * Math.sin(t * (4 + v * 9 + up * 6) - u * 4.6 + id) * (0.25 + u), a = Math.atan2(ay * (0.35 + 0.65 * u) + (1 - u) * 0.55, ax * (0.4 + 0.6 * u)) + w * f; if (i) { x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; } const wd = (8.6 + u * (4.4 + v * 1.6)) * (1 - v * 0.34 * u) * 0.92, nx = -Math.sin(a), ny = Math.cos(a), k = 1 - cl(v * 0.75 + up * 0.4) * 0.45; L.push([x + nx * wd * k, y + ny * wd * k * (0.25 + 0.75 * Math.min(1, v + up + 0.02))]); R.push([x - nx * wd * k, y - ny * wd * k * (0.25 + 0.75 * Math.min(1, v + up + 0.02))]); M.push([x, y]); }
    const e = L[n], q = R[n], m = [(e[0] + q[0]) / 2, (e[1] + q[1]) / 2], ex = M[n][0] - M[n - 1][0], ey = M[n][1] - M[n - 1][1], hem = () => { for (let k = 1; k <= 4; k++) { const u = k / 4, w = Math.sin(t * 6 + k * 1.7) * 0.8, X = e[0] + (q[0] - e[0]) * (u - 0.125), Y = e[1] + (q[1] - e[1]) * (u - 0.125), z = o.rag ? 2.2 : 0.9; ctx.quadraticCurveTo(X + ex * z * (0.9 + 0.3 * w), Y + ey * z * (0.9 + 0.3 * w), e[0] + (q[0] - e[0]) * u, e[1] + (q[1] - e[1]) * u); } };
    const path = () => { ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (let i = 1; i <= n; i++) { const a = L[i - 1], b = L[i]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } ctx.lineTo(e[0], e[1]); hem(); for (let i = n; i > 0; i--) { const a = R[i], b = R[i - 1]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } ctx.lineTo(R[0][0], R[0][1]); ctx.closePath(); };
    ctx.lineJoin = 'round'; path(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = c.cape; ctx.fill(); ctx.save(); path(); ctx.clip();
    const strip = (u0, u1, u2, u3, col) => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const k = i / n, u = u0 + (u1 - u0) * k; ctx.lineTo(L[i][0] + (R[i][0] - L[i][0]) * u, L[i][1] + (R[i][1] - L[i][1]) * u); } const z = u2 + (u3 - u2); ctx.lineTo(L[n][0] + (R[n][0] - L[n][0]) * z + ex * 2, L[n][1] + (R[n][1] - L[n][1]) * z + ey * 2); for (let i = n; i >= 0; i--) { const k = i / n, u = u2 + (u3 - u2) * k; ctx.lineTo(L[i][0] + (R[i][0] - L[i][0]) * u, L[i][1] + (R[i][1] - L[i][1]) * u); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    const dk = I.dk(c.cape, 0.32, '#4a0f2e'), s = Math.sin(t * 5 + id) * 0.04; strip(0.62, 0.56 + s, 1.05, 1.05, dk); strip(0.18, 0.2 + s, 0.24, 0.36 + s, dk); strip(0.4, 0.42, 0.44, 0.5, I.lt(c.cape, 0.3)); strip(0.8, 0.8, 0.86, 0.95, c.lining); ctx.restore();
    const F = u => { const a = []; for (let i = 0; i <= n; i++) a.push(L[i][0] + (R[i][0] - L[i][0]) * (u + s * i / n), L[i][1] + (R[i][1] - L[i][1]) * (u + s * i / n)); return a; }; ctx.fillStyle = INK; I.lines([F(0.22), F(0.6), F(0.84)], [0.8, 1.1, 0.8], { a: 0.2, b: 0.1, wob: 0 });
    // the clasps on the shoulders
    for (const sx of [-6.6, 6.6]) { ctx.fillStyle = INK; circle(sx, -13.6, 2); ctx.fill(); ctx.fillStyle = c.trim; circle(sx, -13.6, 1.25); ctx.fill(); } void m;
  }

  const ANIM = {};
  K.suit = (id, x, y, o = {}) => {
    const s = o.s || 1, kit = o.kit || 'plain', art = artOf(id, kit), t = G.clock || 0, face = o.face || 1, a0 = ctx.globalAlpha, who = (o.who || 'L') + id, anim = ANIM[who] || (ANIM[who] = heroState()), vy = o.vy || 0, air = o.air === undefined ? Math.abs(vy) > 1 : o.air;
    if (o.glow) K.aura(x, y - 13 * s, 24 * s, solid(o.glow), t); art.fist = o.fist || null;
    const sy = o.sy || 1, sx = o.sx || (o.sy ? 2 - o.sy : 1), h = PH * sy, w = PW * sx; let hands = Array.isArray(o.hands) ? o.hands : null;
    if (o.arms === 'up') hands = [[-w / 2 - 1.5, -h - 9.5], [w / 2 + 1.5, -h - 9.5]]; else if (o.arms === 'ready') { const b = Math.sin(t * 7 + id) * 1.4; hands = [[-w / 2 - 6, -h - 2 + b], [w / 2 + 6, -h - 2 - b]]; }
    const p = { id, x: -PW / 2, y: -PH, w: PW, h: PH, vx: o.vx || 0, vy, face: o.face === 0 ? 0 : face, grounded: !air, sx, sy, stun: o.stun ? 1 : 0, blink: G.players[id] ? G.players[id].blink : 0, rot: o.rot || 0, pose: o.pose, hands, mood: o.mood, gaze: o.gaze, tilt: o.tilt, noShade: !o.shade, anim, art, stompSafe: 0,
      outfit: null, cape: o.noCape ? null : { face, v: o.capeV || 0, up: o.capeUp === undefined ? (air ? cl(vy / 620, -0.25, 0.9) : 0) : o.capeUp, rag: kit === 'ghost' } };
    ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = a0 * o.alpha; ctx.translate(x, y); ctx.scale(s, s); try { heroDraw(p); } finally { ctx.restore(); }
    if (o.vanish) { // vanished: a broken outline, a few dots of light
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(0, -PH / 2); ctx.rotate(o.rot || 0); ctx.translate(0, PH / 2 - 4); ctx.globalAlpha = a0 * (0.8 + 0.2 * Math.sin(t * 9 + id)); ctx.setLineDash([3.4, 2.6]); ctx.lineDashOffset = -t * 9; ctx.lineCap = 'round';
      for (const [col, lw] of [[INK, 2.6], ['#f4fbff', 1.2]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); QHero.outline(ctx, w, h); if (id) for (const sd of [-1, 1]) { ctx.moveTo(sd * (w / 2 - 4) + 5, -h); ctx.arc(sd * (w / 2 - 4), -h, 5, 0, Math.PI, true); } ctx.stroke(); } ctx.setLineDash([]);
      ctx.fillStyle = '#f4fbff'; for (let k = 0; k < 7; k++) { const u = (t * 0.8 + k * 0.31) % 1; circle(Math.sin(k * 2.4) * w * 0.62, -u * h * 1.25, 1.5 * (1 - u)); ctx.fill(); } ctx.restore();
    }
    ctx.globalAlpha = a0;
  };
  const solid = c => (typeof c === 'string' && c.startsWith('rgba') ? c.replace(/,\s*[\d.]+\)$/, ',1)') : c);
  // a power that crackles: jagged light with a cloud of black dots eating into it, as printed comics draw energy
  // power made visible: strokes of light that burst off the hero, inked, and a few black dots of crackle. The hero stays clear to see
  K.aura = (x, y, r, col, t) => { const j = Math.floor(t * 12), n = 15, ray = (i, q, w) => { const a = Math.PI * (0.86 + 1.28 * (i + K.hash(i + j * 3) * 0.6) / n), c = Math.cos(a), s = Math.sin(a), r0 = r * (0.98 + K.hash(i * 3 + j) * 0.12) - q, r1 = r * (1.3 + (i % 2) * 0.24 + K.hash(i + j) * 0.24) + q * 1.6; ctx.moveTo(c * r0 - s * w, s * r0 + c * w); ctx.lineTo(c * r1, s * r1); ctx.lineTo(c * r0 + s * w, s * r0 - c * w); ctx.closePath(); };
    ctx.save(); ctx.translate(x, y); for (const [q, w, c] of [[1.7, 3.9, INK], [0, 2.1, col], [-2.5, 0.7, I.lt(col, 0.65)]]) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < n; i++) ray(i, q, w); ctx.fill(); } ctx.fillStyle = INK; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.8 + 1.4 * K.hash(i * 5 + j * 2)), d = r * (1.1 + K.hash(i + j * 7) * 0.4), q = 1.3 + K.hash(i * 2 + j) * 2; ctx.moveTo(Math.cos(a) * d + q, Math.sin(a) * d); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, q, 0, TAU); } ctx.fill(); ctx.restore(); };
  K.SUITCOL = COL; K.heroArt = artOf; // (js/loading.js runs in these costumes too)
})();

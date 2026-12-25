/* Pip & Bo - World page previews: World 40 Colossus March (40-1 The Iron Colossus). See js/previews/preview-core.js. */
'use strict';

/* 40-1 The Iron Colossus, three pages of its picture book: the giant's boot comes down behind them in the desert, one of its
   fists breaks one of its own locks over the city at night, and they carry a glowing core out of its belly. A page turns between
   two of them. Everything is the level's own (js/levels/world40/ink-*.js), posed here by the clock, so it is a pure function of t. */
definePreview('The Iron Colossus', {
  blurb: 'Outrun a walking iron giant, climb it, trick its fists, and pull out its three power cores.',
  loop: 7.6, still: 1.62, PAGES: [0, 2.7, 5.2, 7.6],
  // the level's painters at their own size (960 x 540), three game px to one of the card
  own(v, fn) { const c = v.ctx, was = IS.V; c.save(); c.scale(1 / 3, 1 / 3); IS.V = { x: 0, y: 0, w: W, h: H }; try { v.game(() => Quill.bare(fn)); } finally { IS.V = was; c.restore(); } },
  draw(v, t) {
    const P = this.PAGES, k = t < P[1] ? 0 : t < P[2] ? 1 : 2, c = v.ctx; this.wear = ['ironchase', 'ironrig', 'ironcrew'][k]; c.save();
    [this.desert, this.city, this.belly][k].call(this, v, t - P[k]); c.restore();
    // the page that turns: paper sweeps over from the right and off to the left
    for (const at of [P[1], P[2], P[3], 0]) { const u = (t - at) / 0.26; if (u > -1 && u < 1) this.page(v, u); }
    this.own(v, () => IW.put(IC.frame(), 0, 0));
  },
  page(v, u) {
    const c = v.ctx, x0 = u < 0 ? -u * v.W : -20, x1 = u < 0 ? v.W + 20 : (1 - u) * v.W, bow = 14 * (1 - Math.abs(u)); c.save(); c.fillStyle = IW.PAPER; c.strokeStyle = IW.INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, -4); c.quadraticCurveTo(x0 - (u < 0 ? bow : 0), v.H / 2, x0, v.H + 4); c.lineTo(x1, v.H + 4); c.quadraticCurveTo(x1 - (u < 0 ? 0 : bow), v.H / 2, x1, -4); c.closePath(); c.fill(); c.stroke(); c.restore();
  },
  shake(v, u, k) { if (u > 0 && u < 0.35 && !reduceMotion) v.ctx.translate(0, Math.sin(u * 70) * k * (1 - u / 0.35)); },
  hero(v, id, x, y, o) { v.hero(id, x / 3, y / 3, Object.assign({ s: 0.62, outfit: this.wear }, o)); },

  // under the feet: the sole's shadow grows round them, they run, and it lands
  desert(v, t) {
    const land = 1.45, y0 = 452, k = v.clamp(t / land, 0, 1), up = k < 1 ? 330 * (1 - k * k * k) : 0, x = 60, run = v.clamp((t - 0.35) / 1.15, 0, 1), hx = 300 + run * run * (3 - 2 * run) * 420; this.shake(v, t - land, 3);
    this.own(v, () => {
      IL.skyIn('desert', ICH.SKY, (c, w, h) => ICH.sky(c, w, h)); IW.put(IL.cloudSp('day', 0), 690 - t * 6, 150); IW.put(IL.cloudSp('day', 1), 300 - t * 5, 110);
      IL.strip('dfar', 1440, 300, 188, (c, w, h, p) => ICH.far(c, w, h, p), { x: -t * 4 }); IL.strip('dmid', 1920, 300, 222, (c, w, h, p) => ICH.mid(c, w, h, p), { x: -t * 9 });
      for (let i = 0; i < 2; i++) IW.put(ICH.tile(i, false), i * 480, y0); IW.put(ICH.footShade(), x + 297, y0 + 9, 0, 0.5 + 0.44 * k, 0.6 + 0.4 * k, 0.35 + 0.6 * k);
      ctx.save(); ctx.translate(x + 297, y0 - up); ctx.rotate(-0.05 * (1 - k)); ctx.translate(-297, 0); IW.put(GT.shin(), 172, -212); IW.put(GT.foot(0), 0, 0); ctx.restore();
      if (k > 0.6 && k < 1) for (let i = 0; i < 6; i++) IW.put(IC.streak(), x + 50 + i * 96, y0 - up - 300 + (i * 67 % 90), 1.57, 0.8, 1.3, 0.75);
    });
    if (t > land) this.own(v, () => { const u = t - land; for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1; IC.puff('sand', x + 297 + s * (250 + u * 110 + i * 12), y0 - 6 - u * (20 + i * 8), 46 + u * 60, Math.max(0, 1 - u / 1.1), i); } });
    const hop = v.hop(v.clamp((t - land) / 0.5, 0, 1), 34); for (const id of [1, 0]) this.hero(v, id, hx - (id ? 74 : 0), y0 + hop * (id ? 0.8 : 1), { face: 1, vx: run > 0 && run < 1 ? 300 : 0, mood: t < 0.35 ? 'wow' : t < land + 0.5 ? 'scared' : 'joy', air: hop < -1, gaze: t < 0.35 ? [-0.2, -1] : undefined });
    if (t > land) this.own(v, () => { const u = t - land; IC.word('THOOM!', 480, 128, 74 * Math.min(1, 0.6 + u * 5), { rot: -0.05, a: Math.min(1, u * 12) }); });
  },

  // the fists: they stand on the lock, the lantern finds them, and the fist comes down on where they were
  city(v, t) {
    const hit = 1.25, y0 = 452, lx = 610, k = v.clamp((t - 0.95) / 0.3, 0, 1), y = y0 - 72 - 250 * (1 - k * k) - (t < 0.95 ? Math.sin(t * 3.3) * 22 : 0), j = v.clamp((t - 0.92) / 0.5, 0, 1); this.shake(v, t - hit, 3);
    this.own(v, () => {
      IL.skyIn('dusk', IFS.SKY, (c, w, h) => IFS.sky(c, w, h)); IL.strip('cfar', 1440, 290, 156, (c, w, h, p) => IFS.far(c, w, h, p), { x: -t * 3 }); IL.strip('cmid', 1440, 350, 136, (c, w, h, p) => IFS.mid(c, w, h, p), { x: -t * 7 - 200 });
      for (const s of [-1, 1]) IW.put(GT.pauldron(0), 400 + s * 300, 372, 0, s, 1); const a = v.clamp(t / 0.5, 0, 1); GT.face(400, 236, a * 0.9, 0.7, t > hit ? 0.62 : 0.3 - a * 0.16, t > 0.6 && t < hit + 0.4 ? 1 : 0, 0.03 * a);
      for (let i = 0; i < 2; i++) IW.put(IFS.deck(i), i * 480, y0); IW.put(IFS.lock(t < hit ? 1 : 3), lx, y0 + 1);
      if (t > 0.3 && t < hit) { const g = ctx.createLinearGradient(400, 236, lx, y0); g.addColorStop(0, 'rgba(255,214,130,0.62)'); g.addColorStop(1, 'rgba(255,214,130,0.3)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(386, 250); ctx.lineTo(lx - 50, y0 - 2); ctx.lineTo(lx + 50, y0 - 2); ctx.lineTo(414, 230); ctx.closePath(); ctx.fill(); }
    });
    const top = y0 - 92; for (const id of [0, 1]) { const s = id ? 1 : -1, hx = lx + s * (18 + j * 150), hy = j > 0 ? v.lerp(top, y0, j * j) + v.hop(j, 50) : top; this.hero(v, id, hx, hy, { face: j > 0 && j < 1 ? s : -s, mood: t < 0.5 ? 'happy' : t < hit + 0.3 ? 'wow' : 'joy', air: j > 0 && j < 1, pose: t < 0.6 || t > hit + 0.35 ? 'cheer' : undefined }); }
    this.own(v, () => {
      GT.arm(lx, t < hit ? y : y0 - 72, lx + 190, (t < hit ? y : y0 - 72) - 130, 800, 300, 1, 0); if (k > 0 && k < 1) for (let i = 0; i < 4; i++) IW.put(IC.streak(), lx - 45 + i * 30, y - 130 - (i % 2) * 30, 1.571, 0.9, 1.2, 0.8);
      if (t > hit) { const u = t - hit; for (let i = 0; i < 6; i++) IC.puff('night', lx + (i % 2 ? 1 : -1) * (70 + u * 90 + i * 8), y0 - 8 - u * (24 + i * 6), 34 + u * 40, Math.max(0, 1 - u), i); IC.word('KLANG!', 330, 120, 76 * Math.min(1, 0.6 + u * 5), { rot: -0.06, a: Math.min(1, u * 12) }); }
    });
  },

  // in its belly: the first core comes out, carried between the two
  belly(v, t) {
    const y0 = 440, k = v.clamp(t / 1.9, 0, 1), x = 300 + k * 360, bob = reduceMotion ? 0 : Math.abs(Math.sin(t * 8)) * 5, up = v.clamp((t - 1.7) / 0.3, 0, 1);
    this.own(v, () => {
      IL.skyIn('belly', IBO.SKY, (c, w, h) => IBO.sky(c, w, h)); IL.strip('bofar', 1440, 500, 20, (c, w, h, p) => IBO.far(c, w, h, p), { up: 20, k: 1, x: -260 - t * 12 });
      ctx.save(); ctx.translate(760, 190); ctx.rotate(t * 0.8); IW.put(IBO.gearSp(0), 0, 0); ctx.restore(); ctx.save(); ctx.translate(170, 170); ctx.rotate(-t * 0.8); IW.put(IBO.gearSp(0), 0, 0); ctx.restore();
      for (let i = 0; i < 2; i++) IW.put(IBO.floor(i), i * 480, y0);
    });
    const cy = y0 - 74 - bob - up * 26; v.glow(x / 3, cy / 3, 62, '#ffb04a', 0.55);
    for (const id of [0, 1]) { const s = id ? 1 : -1; this.hero(v, id, x + s * 62, y0, { face: up ? -s : 1, vx: k < 1 ? 190 : 0, mood: up ? 'joy' : 'happy', hands: up ? undefined : [[-s * 14, -19], [-s * 9, -9]], pose: up ? 'cheer' : undefined }); }
    this.own(v, () => { IC.core(0, x, cy, 1.5, Math.sin(t * 2) * 0.05); if (up) IC.word('Core 1 of 3!', 480, 120, 52 * Math.min(1, 0.6 + (t - 1.7) * 3), { a: up }); });
  },
});

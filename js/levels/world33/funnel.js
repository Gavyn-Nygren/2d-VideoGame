/* Pip & Bo - World 33: twisters for 33-1 and 33-4, drawn by hand (Dec 2026).
   The tube is a set of pictures drawn with the pen (GALE.funnel, js/levels/world33/storm-pen.js), each a few degrees further
   round. Drawing one copies thin slices, 3 px each, of the picture whose turn it is, each as wide and as far over as that
   height of the funnel is, so it bends, snakes and spins like one body.
     FUNNEL.draw(x, y, h, t, o)     a funnel standing on (x, y), h px tall. o: foot, top (widths in px), lean (px the top is
                                    ahead of the foot), snake (px it wriggles), pal ('pip' 'bo' 'water' 'fire' 'storm' 'night'),
                                    spin (turns per second), a (alpha), mouth (true: you look down into the open top),
                                    wide (true: the great wedge of 33-1, from pictures of its own)
     FUNNEL.at(v, x, y, h, t, o)    { x, y, r } of the tube at height v (0 the ground .. 1 the top), to hang things round it
     FUNNEL.skirt(x, y, r, t, o)    the dust boiling round its foot: o.col, o.front (true: the near half), o.n, o.k
     FUNNEL.bits(x, y, h, t, o)     small stuff going round: o.n, o.front, o.seed, o.kinds (numbers of GALE.scrap)
     FUNNEL.ready(pal, wide)        have the painters make all pictures of it (from a level's pictures() hook) */
'use strict';

const FUNNEL = {
  at(v, x, y, h, t, o) {
    const foot = o.foot || 30, top = o.top || 160, g = 0.22 * v + 0.78 * Math.pow(v, 2.1), wob = 1 + 0.04 * Math.sin(v * 11 - t * 6) + 0.024 * Math.sin(v * 23 - t * 9);
    return { x: x + (o.lean || 0) * Math.pow(v, 1.35) + (o.snake || 0) * Math.sin(v * 4.4 + t * 1.9 + (o.seed || 0)) * v * (1.15 - v) * 2.2, y: y - h * v, r: (foot + (top - foot) * g) * wob / 2 };
  },
  ready(pal, wide) { const n = wide ? GALE.WN : GALE.FN; for (let f = 0; f < n; f++) (wide ? GALE.wedge(f) : GALE.funnel(pal, f)); GALE.swirl(pal); },
  // which picture is up now; until all of them are painted, the nearest that is there
  frame(pal, wide, k) { const n = wide ? GALE.WN : GALE.FN, i = ((Math.floor(k * n) % n) + n) % n; for (let j = 0; j < n; j++) { const s = wide ? GALE.wedge((i + j) % n) : GALE.funnel(pal, (i + j) % n); if (s !== Quill.none) return s; if (!Quill.on()) break; } return null; },
  // (put together on a canvas of its own first, on whole pixels, so no seam shows between the slices)
  draw(x, y, h, t, o = {}) {
    const pal = o.pal || 'storm', wide = !!o.wide; if (Quill.scouting) this.ready(pal, wide);
    const sp = this.frame(pal, wide, t * (o.spin || 1.2) * 3 % 1); if (!sp) return;
    const q = clamp(Math.abs(ctx.getTransform().a) || 1, 0.3, 3.4) * (wide ? 0.62 : 1), top = o.top || 160, half = top * 0.72 + Math.abs(o.lean || 0) + (o.snake || 0) + 20, FW = wide ? GALE.WW : GALE.FW, FH = wide ? GALE.WH : GALE.FH, s2 = _spriteScale * sp.k, prof = wide ? GALE.profW : GALE.prof;
    const w = Math.ceil(half * 2 * q), hh = Math.ceil((h + 6) * q), cv = this._cv || (this._cv = document.createElement('canvas')); if (cv.width < w || cv.height < hh) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, hh); }
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w, hh); c.imageSmoothingEnabled = true; const n = clamp(Math.round(hh / 3), 24, 300); let y0 = hh;
    for (let i = 0; i < n; i++) { const y1 = Math.round(hh * (1 - (i + 1) / n)), v = (i + 0.5) / n, p = this.at(v, 0, 0, h, t, o), k = p.r * 2 / (FW * prof(v)) * q; if (y1 === y0) continue; const sy = Math.max(0, sp.py - (i + 1) / n * FH * s2), sh = FH / n * s2; c.drawImage(sp, 0, sy, sp.width, Math.min(sh + 0.5, sp.height - sy), (half + p.x) * q - sp.px / s2 * k, y1, sp.width / s2 * k, y0 - y1); y0 = y1; }
    // the great one is painted once in grey; the light of the place gives it its colour
    if (wide && GALE.TINT[pal]) { const [mul, low] = GALE.TINT[pal]; c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.24; c.fillStyle = low; c.fillRect(0, 0, w, hh); c.globalAlpha = 1; c.globalCompositeOperation = 'multiply'; const m = c.createLinearGradient(0, 0, 0, hh); m.addColorStop(0, mul); m.addColorStop(1, '#ffffff'); c.save(); c.globalAlpha = 0.8; c.fillStyle = mul; c.fillRect(0, 0, w, hh); c.restore(); this.mask(c, cv, sp, w, hh, half, q, n, h, t, o, FW, FH, s2, prof); }
    ctx.save(); ctx.globalAlpha *= o.a === undefined ? 0.98 : o.a; ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, w, hh, x - half, y - hh / q, w / q, hh / q); ctx.restore();
    if (o.mouth) this.mouth(x, y, h, t, o);
  },
  // (multiply also fills where nothing was: cut the tube out again)
  mask(c, cv, sp, w, hh, half, q, n, h, t, o, FW, FH, s2, prof) { const m = this._mv || (this._mv = document.createElement('canvas')); if (m.width < w || m.height < hh) { m.width = Math.max(m.width, w); m.height = Math.max(m.height, hh); } const g = m.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, hh); let y0 = hh; for (let i = 0; i < n; i++) { const y1 = Math.round(hh * (1 - (i + 1) / n)), v = (i + 0.5) / n, p = this.at(v, 0, 0, h, t, o), k = p.r * 2 / (FW * prof(v)) * q; if (y1 === y0) continue; const sy = Math.max(0, sp.py - (i + 1) / n * FH * s2), sh = FH / n * s2; g.drawImage(sp, 0, sy, sp.width, Math.min(sh + 0.5, sp.height - sy), (half + p.x) * q - sp.px / s2 * k, y1, sp.width / s2 * k, y0 - y1); y0 = y1; } c.globalCompositeOperation = 'destination-in'; c.drawImage(m, 0, 0, w, hh, 0, 0, w, hh); c.globalCompositeOperation = 'source-over'; },
  mouth(x, y, h, t, o) { const p = this.at(1, x, y, h, t, o), s = GALE.swirl(o.pal || 'storm'), r = p.r * 1.1; if (s === Quill.none) return; ctx.save(); ctx.translate(p.x, p.y + 2); ctx.scale(r / 119, r / 119 * 0.34); ctx.rotate(t * 5.2 * (o.spin || 1.2)); blitSprite(s, 0, 0); ctx.restore(); },
  // lumps of dust that roll round its foot, those in front over those behind
  skirt(x, y, r, t, o = {}) {
    const al = ctx.globalAlpha, n = o.n || 11, K = GALE.dust(o.col || '#96784e'), k = o.k || 1; if (Quill.scouting) for (let i = 0; i < 5; i++) GALE.puff(i, K);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.3 * Math.sin(i * 7.3)) / n) * 6.283 - t * (2.7 + (i % 3) * 0.4), s = Math.sin(a); if (o.front ? s < 0 : s >= 0) continue;
      const w = 0.86 + 0.22 * Math.sin(i * 5.1 + t * 3), R = r * (0.44 + 0.24 * ((i * 37 % 10) / 10)) * w * k, X = x + Math.cos(a) * r * 1.02 * w, Y = y + s * r * 0.34 - R * 0.34;
      ctx.globalAlpha = al * 0.94; GALE.put(GALE.puff(i % 5, K), X, Y + R * 0.5, R / 36, 0.1 * Math.sin(t * 3 + i), R / 36 * (o.front ? -1 : 1) * (0.94 + 0.1 * Math.sin(t * 5 + i * 2)));
    } ctx.globalAlpha = al;
  },
  bits(x, y, h, t, o = {}) {
    const n = o.n || 20, kinds = o.kinds || [0, 1, 2, 3, 4, 5]; if (Quill.scouting) kinds.forEach(k => GALE.scrap(k));
    for (let i = 0; i < n; i++) {
      const h1 = Math.abs(Math.sin(i * 12.99 + (o.sd || 0))) % 1, h2 = Math.abs(Math.sin(i * 78.2 + 1.3)) % 1, v = (h1 + t * (0.05 + h2 * 0.09)) % 1, p = this.at(v, x, y, h, t, o), a = i * 2.4 - t * (5.2 - v * 2.6) * (0.8 + h2 * 0.4), s = Math.sin(a);
      if (o.front ? s < 0 : s >= 0) continue;
      const R = p.r * (1.04 + h2 * 0.5) + 5, z = (0.34 + h2 * 0.5) * (o.s || 1); ctx.save(); ctx.globalAlpha *= Math.min(1, v * 7, (1 - v) * 6); GALE.put(GALE.scrap(kinds[i % kinds.length]), p.x + Math.cos(a) * R, p.y + s * R * 0.3, z, t * (4 + h2 * 9) + i, z * Math.cos(t * 5 + i)); ctx.restore();
    }
  },
};

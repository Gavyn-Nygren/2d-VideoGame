/* Pip & Bo - World 40 Colossus March: firelight and colour for the parts inside the Colossus (Parts 4 to 6). */
'use strict';

/* The inside is chalk on charcoal paper; this gives it the painter's coloured light on top of the walls and under
   everything that is played with, so the walls are never just dark and Pip and Bo stay the clearest things on screen.
     IRON_LIGHT.plate(set, i)              the wash colour of wall plate i: 'boiler' (a patchwork of copper, verdigris,
                                           brass and blue steel), 'heart' (cool at the bottom, red gold at the top),
                                           'lamp' (night blue and bronze)
     IRON_LIGHT.pools(key, x, y, w, h, list, a)  soft pools of light [px, py, r, 'r,g,b', a], painted once at a quarter size
                                           and laid over the page (screen); (x, y) is the top left, a the strength now
     IRON_LIGHT.shaft(g, pts, rgb, a)      a slanting beam from a window: [top left, top right, bottom right, bottom left]
     IRON_LIGHT.port(x, y, t)              a round fire door in the wall with the fire moving behind its bars
     IRON_LIGHT.coals(x0, x1, y, h, t)     the fire bed under the catwalk: slow waves of heat, and sparks coming up
     IRON_LIGHT.sparks(x0, x1, y0, y1, t, n, rgb)  sparks drifting up between two heights
   Sheets go with IRON_LIGHT.forget(). */
const IRON_LIGHT = {
  sets: {
    boiler: ['#7a4430', '#2f5a56', '#7d5a30', '#394a5c', '#5e302a', '#4a5638'],
    heart: ['#28505a', '#2c4a58', '#2f5348', '#3f5238', '#5e4a2c', '#6a4028', '#723228', '#7c3426'],
    lamp: ['#25394a', '#3a3040', '#4e3a28', '#2a4446'],
  },
  sheets: {},
};
IRON_LIGHT.plate = (set, i) => { const S = IRON_LIGHT.sets[set], n = S.length; return S[((Math.round(i) % n) + n) % n]; };
IRON_LIGHT.forget = () => { for (const k in IRON_LIGHT.sheets) { const c = IRON_LIGHT.sheets[k]; c.width = c.height = 0; delete IRON_LIGHT.sheets[k]; } };
KEPT.push(IRON_LIGHT.forget);
IRON_LIGHT.pools = (key, x, y, w, h, list, a = 1) => {
  let c = IRON_LIGHT.sheets[key];
  if (!c) {
    c = IRON_LIGHT.sheets[key] = document.createElement('canvas'); c.width = Math.ceil(w / 4); c.height = Math.ceil(h / 4);
    const g = c.getContext('2d'); g.scale(c.width / w, c.height / h); g.globalCompositeOperation = 'lighter';
    for (const [px, py, r, rgb, al, sy = 1] of list) {
      g.save(); g.translate(px, py); g.scale(1, sy);
      const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
      q.addColorStop(0, `rgba(${rgb},${al})`); q.addColorStop(0.4, `rgba(${rgb},${al * 0.5})`); q.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
    }
  }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.drawImage(c, x, y, w, h); ctx.restore();
};
IRON_LIGHT.shaft = (g, pts, rgb, a) => {
  const [p0, p1, p2, p3] = pts, y0 = (p0[1] + p1[1]) / 2, y1 = (p2[1] + p3[1]) / 2;
  g.save(); g.globalCompositeOperation = 'screen';
  // three nested beams, so the edge falls off like dusty light
  for (let k = 0; k < 3; k++) {
    const m = k * 0.16, mix = (u, v, q) => u + (v - u) * q;
    const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, `rgba(${rgb},${a * 0.5})`); q.addColorStop(0.6, `rgba(${rgb},${a * 0.22})`); q.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = q; g.beginPath(); g.moveTo(mix(p0[0], p1[0], m), p0[1]); g.lineTo(mix(p1[0], p0[0], m), p1[1]); g.lineTo(mix(p2[0], p3[0], m), p2[1]); g.lineTo(mix(p3[0], p2[0], m), p3[1]); g.fill();
  }
  g.restore();
};
IRON_ART.firePort = () => {
  const key = 'iron:boiler:port';
  if (!SKETCH.has(key)) SKETCH.sheet(key, 130, 130, d => {
    const P = IRON_P, c = 65, r = 36, rim = SKETCH.ring(c, c, r + 14, r, 36);
    d.solid(rim, { kind: 'dark' });
    d.wash(rim, '#8a4a2c', { alpha: 0.85, off: 0.8 });
    d.hatch(rim, { a: 50, gap: 2.2, w: 0.55, alpha: 0.5, tone: (x, y) => 1 - ((x - c) * 0.6 + (y - c) * 0.8) / r });
    d.stroke(SKETCH.ell(c, c, r + 14, r + 14, 40, 0, 0, 6.2), { w: 2.4, curve: true, c: [c, c] });
    d.stroke(SKETCH.ell(c, c, r, r, 40, 0, 0.3, 6.4), { w: 1.8, curve: true, c: [c, c] });
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; IRON_ART.helpers.ironBolt(d, c + Math.cos(a) * (r + 7), c + Math.sin(a) * (r + 7), 2.6, { col: P.ochre }); }
    // the bars across the fire
    for (let i = -1; i <= 1; i++) { const h = Math.sqrt(r * r - (i * 18) ** 2); d.stroke([[c + i * 18, c - h], [c + i * 18 + 0.6, c], [c + i * 18, c + h]], { w: 5, col: '#1c1512', sh: 0 }); d.stroke([[c + i * 18 - 2.4, c - h], [c + i * 18 - 2, c + h]], { w: 1, col: '#ffb469', sh: 0, alpha: 0.8 }); }
    d.stroke([[c - r, c + 6], [c, c + 7], [c + r, c + 6]], { w: 4, col: '#1c1512', sh: 0 });
  }, { ox: 65, oy: 65, paper: 'dark', seed: 7520 });
  return key;
};
IRON_LIGHT.port = (x, y, t) => {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, 37, 0, 7); ctx.clip();
  const q = ctx.createLinearGradient(0, y - 38, 0, y + 38); q.addColorStop(0, '#6e1f0a'); q.addColorStop(0.6, '#c4501a'); q.addColorStop(1, '#ffb347');
  ctx.fillStyle = q; ctx.fillRect(x - 40, y - 40, 80, 80);
  IRON_ART.flames(ctx, x, y + 6, 54, t);
  ctx.restore();
  SKETCH.blit(ctx, IRON_ART.firePort(), x, y);
  SKETCH.glow(ctx, x, y, 190, '255,132,52', 0.3 + 0.05 * Math.sin(t * 7.1) + 0.03 * Math.sin(t * 13.7));
};
IRON_LIGHT.sparks = (x0, x1, y0, y1, t, n, rgb = '255,186,96') => {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const k = (t * (0.1 + (i * 37 % 10) * 0.012) + i * 0.618) % 1, x = x0 + ((i * 0.7548776) % 1) * (x1 - x0) + Math.sin(t * 1.3 + i * 2.1) * 16, y = y0 + (y1 - y0) * k, r = 1 + (i * 13 % 5) * 0.35;
    const a = Math.min(1, k * 6) * (1 - k);
    ctx.fillStyle = `rgba(${rgb},${(a * 0.95).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.7, 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = `rgba(${rgb},${(a * 0.16).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r * 4.5, 0, 7); ctx.fill();
  }
  ctx.restore();
};
IRON_LIGHT.coals = (x0, x1, y, h, t) => {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(190,56,18,0.12)'); g.addColorStop(0.55, 'rgba(232,92,30,0.42)'); g.addColorStop(1, 'rgba(255,164,70,0.62)');
  ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, h);
  // the heat wanders along the bed
  for (let k = Math.floor(x0 / 150) - 1; k * 150 < x1 + 150; k++) {
    const x = k * 150 + 40 * Math.sin(k * 2.7) + 26 * Math.sin(t * 0.5 + k), a = 0.32 + 0.16 * Math.sin(t * 1.4 + k * 1.9) + 0.06 * Math.sin(t * 5.3 + k * 3.1);
    const q = ctx.createRadialGradient(x, y + h, 0, x, y + h, 105); q.addColorStop(0, `rgba(255,196,104,${a})`); q.addColorStop(0.5, `rgba(240,104,36,${a * 0.5})`); q.addColorStop(1, 'rgba(220,70,20,0)');
    ctx.fillStyle = q; ctx.fillRect(x - 105, y, 210, h);
  }
  ctx.restore();
};

/* Pip & Bo - 6-3 Train Tracks: the cat of the shed, drawn by hand (Dec 2026). While the trains cross the table she lies on top of
   the painted sky and lets her tail hang down in front of it. In the last part she looks over the back edge, watches the train
   with her head beside the clock, and puts a paw on the rails; in the end she sleeps on the workbench.

     RAILCAT.tail(V, t)       her tail, behind everything that stands on the table
     RAILCAT.draw(st, V, t)   her shadow, face and paw, over everything
   What she does and when is rlyCat in train-tracks.js. */
'use strict';

const RAILCAT = {
  x: 6900, low: 0, COAT: ['#1d1d22', '#3b3b41', '#5f5f65', '#86858a', '#adaba8', '#d2cec4'], DARK: ['#141317', '#232228', '#38363d', '#504e55', '#6d6a70'], PALE: ['#77706c', '#a59c93', '#cbc2b5', '#e6decf', '#f8f2e4'],
  TAILS: [[1480, 0], [2900, 1], [4700, 0], [5480, 1]],
  reset() { this.x = 6900; this.low = 0; },
  // a length of tail or arm: fur that lies from 0, 0 down to 0, l; w0 wide at the top, w1 at the end; dark rings, a pale tip
  limb(key, l, w0, w1, o = {}) {
    const m = Math.max(w0, w1) / 2 + 9; return YP.sp('cat' + key, [-m, -8, m, l + 12], c => { const n = Math.ceil(l / (Math.min(w0, w1) * 0.32)), B = []; for (let i = 0; i <= n; i++) { const u = i / n; B.push([0, u * l, (w0 + (w1 - w0) * u) / 2, u * 6]); }
      YP.pelt(c, B, [-m, -8, m * 2, l + 18], this.COAT, { l: o.l || 9, step: 0.5, seed: o.seed || 4, w: 1.6, flat: 0.3, ramp2: o.tip ? this.PALE : this.DARK, where: (x, y) => (o.tip && y > l * 0.7 ? 1 : o.tip ? 0 : ((y + Math.sin(x * 0.12) * 5) % o.ring) / o.ring < 0.4 ? 0.92 : 0.03), dir: (x, y) => 1.57 + x * 0.018 }); });
  },
  tail(V, t) {
    for (const [x, k] of this.TAILS) {
      if (x < V.x - 120 || x > V.x + V.w + 120 || V.y > 150) continue; const S = [], sw = Math.sin(t * 1.1 + k * 2), n = 5; let a = sw * 0.1, X = x, Y = -14; for (let i = 0; i < n; i++) { S.push([X, Y, a]); const l = 25; X += -Math.sin(a) * l; Y += Math.cos(a) * l; a += (sw * 0.16 + Math.sin(t * 1.1 + k * 2 - i * 0.7) * 0.2 + (i > 2 ? 0.34 : 0.05)) * (k ? 1 : -1); }
      ctx.save(); ctx.globalAlpha = 0.3; ctx.strokeStyle = '#2a2430'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); S.forEach((q, i) => (i ? ctx.lineTo(q[0] - 7, q[1] + 6) : ctx.moveTo(q[0] - 7, q[1] - 4))); ctx.lineTo(X - 7, Y + 4); ctx.stroke(); ctx.restore();
      for (let i = n - 1; i >= 0; i--) { const q = S[i], w = 25 - i * 1.4, tip = i === n - 1; YP.put(tip ? this.limb('tip', 27, 20, 13, { tip: 1, l: 9, seed: 7 }) : this.limb('tl' + i, 28, w, w - 1.4, { ring: 27, l: 9, seed: 3 + i }), q[0], q[1], q[2]); }
    }
  },
  face() {
    return YP.sp('catface', [-134, -104, 134, 134], c => {
      const ear = s => { YP.pelt(c, [[s * 74, -8, 26, 0], [s * 78, -32, 19, 1], [s * 82, -52, 12, 2], [s * 85, -68, 6, 3]], [s * 74 - 36, -84, 76, 106], this.COAT, { l: 11, seed: 5 + s, w: 1.8, dir: () => 1.57 - s * 0.5 + 3.14 }); const P = YP.path([[s * 60, 0], [s * 70, -34, s * 83, -62], [s * 92, -30, s * 90, 2]]); Quill.fill(c, P, '#6b4a48'); c.save(); P.on(c); c.clip(); Quill.dabs(c, [s * 75 - 24, -64, 48, 66], ['#8d6460', '#b08077', '#4d3436'], 26, { size: [8, 26], ang: 1.57 + s * 0.2, a: 0.5 }); c.restore(); const T = []; for (let i = 0; i < 9; i++) T.push([s * (62 + i * 1.4), 2 - i * 3, s * (72 + i), -14 - i * 4, s * (78 + i * 0.6), -26 - i * 3.6]); Quill.lines(c, T, 2.2, '#d9d2c4', { smooth: true, a: 0.1, b: 0.6 }); Quill.lines(c, T, 0.7, 'rgba(36,27,31,0.6)', { smooth: true, a: 0.2, b: 0.4 }); };
      ear(-1); ear(1);
      const M = (x, y) => { const X = Math.abs(x), b = [[X < 5 + (y + 60) * 0.03, y < -22], [Math.abs(X - 19 - (y + 40) * 0.16) < 5, y < -18 && y > -66], [Math.abs(X - 36 - (y + 30) * 0.3) < 5, y < -20], [Math.abs(y - 26 + (X - 70) * 0.35) < 5.5, X > 66], [Math.abs(y - 46 + (X - 70) * 0.2) < 5.5, X > 70], [Math.abs(y - 6 + (X - 74) * 0.5) < 5, X > 72]]; return b.some(q => q[0] && q[1]) ? 0.95 : 0.03; };
      YP.pelt(c, [[0, 4, 72, 0], [-48, 10, 52, 1], [48, 10, 52, 1], [-52, 44, 48, 3], [52, 44, 48, 3], [0, 60, 50, 2], [0, -26, 50, 4]], [-122, -84, 244, 212], this.COAT, { l: 14, seed: 8, w: 2.2, ramp2: this.DARK, where: M, dir: (x, y) => (y < -4 ? -1.57 + x * 0.012 : Math.atan2(y - 10, x * 1.1)) + (Math.abs(x) < 26 && y > -20 && y < 36 ? 1.2 : 0) });
      YP.pelt(c, [[0, 86, 30, 0], [-21, 62, 27, 2], [21, 62, 27, 2]], [-54, 30, 108, 92], this.PALE, { l: 9, seed: 3, w: 1.7, dir: (x, y) => Math.atan2(y - 40, x * 1.3) });
      Quill.lines(c, [[-15, 42, -10, 14, -13, -14], [15, 42, 10, 14, 13, -14]], 1.4, 'rgba(36,27,31,0.45)', { smooth: true, a: 0.3, b: 0.5 }); YP.form(c, [[-13, 38], [0, 32, 13, 38], [12, 46, 0, 54], [-12, 46, -13, 38]], '#a5625c', { w: 1.9, size: [3, 9] }); for (const s of [-1, 1]) YP.e(c, s * 6.6, 45, 3, 1.9, '#3a1d20', s * 0.5); YP.e(c, 4, 38.6, 3.6, 1.5, 'rgba(255,226,210,0.7)');
      Quill.lines(c, [[0, 54, 0, 63], [0, 63, -6, 70, -16, 70, -23, 67], [0, 63, 6, 70, 16, 70, 23, 67]], 2.4, YP.ink, { smooth: true, a: 0.05, b: 0.25 }); const D = []; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) D.push([s * (17 + (i % 4) * 6), 57 + (i >> 2) * 7]); for (const [x, y] of D) YP.e(c, x, y, 1.4, 1.4, '#4a3f3c');
      for (const s of [-1, 1]) Quill.lines(c, [[s * 26, 58, s * 74, 46, s * 126, 52], [s * 28, 62, s * 76, 60, s * 128, 74], [s * 26, 67, s * 68, 76, s * 114, 98], [s * 30, -34, s * 44, -64, s * 66, -84]], 1.5, '#f2ecdf', { smooth: true, a: 0.02, b: 0.8, wob: 0.1 });
    });
  },
  paw() { return YP.sp('catpaw', [-72, -80, 72, 42], c => { YP.pelt(c, [[0, -46, 36, 0], [0, -14, 48, 2], [-28, -4, 26, 3], [28, -4, 26, 3]], [-70, -84, 140, 118], this.COAT, { l: 11, seed: 6, w: 1.9, dir: () => 1.57, ramp2: this.PALE, where: (x, y) => clamp((y + 34) / 22, 0, 1) }); YP.pelt(c, [[-38, 12, 15, 0], [38, 12, 15, 0], [-13, 17, 16, 2], [13, 17, 16, 2]], [-58, -8, 116, 46], this.PALE, { l: 8, seed: 9, w: 1.8, dir: () => 1.57 }); for (const x of [-38, -13, 13, 38]) YP.claw(c, x, Math.abs(x) > 20 ? 24 : 30, 8, 1.57, 5); }); },
  draw(st, V, t) {
    const e = rlyAt(st.trains[0].seg, st.trains[0].s); if (st.phase === 'end') { this.nap(t); return; } if (st.phase !== 'desk') return;
    // she sits beside the clock, never behind it, and leans over to what she is after
    const c = st.cat, aim = c.s === 'aim', down = c.s === 'down', want = clamp(V.x + V.w * 0.765 + (aim || down ? clamp((c.x - V.x - V.w * 0.765) * 0.12, -40, 24) : 0), 6560, 7900); this.x += (want - this.x) * 0.05; if (Math.abs(this.x - want) > 700) this.x = want;
    // she never hides the line or a hero: her chin stays above them
    let low = V.y + 170; for (const p of RLYS.a8.xy) if (Math.abs(p[0] - this.x) < 120) low = Math.min(low, p[1] - 24); for (const p of G.players) if (Math.abs(rlyHX(p) - this.x) < 150) low = Math.min(low, rlyHY(p) - 112); this.low += (clamp(low - 120, V.y - 60, V.y + 50) - V.y - this.low) * 0.08;
    const up = clamp((st.deskT - 2.2) / 1.1, 0, 1), ease = up * up * (3 - 2 * up), hx = this.x + (aim ? Math.sin(t * 26) * 2.4 : 0), hy = V.y + this.low - (1 - ease) * 230 + Math.sin(t * 1.6) * 2, at = c.s === 'watch' ? [e.x, e.y] : [c.x, c.y], d = Math.hypot(at[0] - hx, at[1] - hy) || 1, look = [(at[0] - hx) / d, clamp((at[1] - hy) / d, 0, 1) * 0.9];
    if (aim || down) { const k = aim ? clamp(c.t / RLY.cat.warn, 0, 1) : 1, r = RLY.cat.r, q = 0.5 + 0.5 * k; ctx.save(); ctx.translate(c.x, c.y); ctx.fillStyle = `rgba(28,16,30,${0.12 + 0.2 * k})`; for (const z of [1, 0.8, 0.6]) { ctx.beginPath(); ctx.ellipse(0, 0, r * q * z, r * 0.62 * q * z, 0, 0, 7); ctx.fill(); } if (aim) { ctx.strokeStyle = `rgba(${235 + 20 * k | 0},${196 - 110 * k | 0},84,${0.65 + 0.35 * Math.sin(t * 18)})`; ctx.lineWidth = 3; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.62, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); } ctx.restore(); }
    YP.live(() => {
      ctx.save(); ctx.globalAlpha = 0.26 * ease; YP.e(ctx, hx - 14, hy + 60, 112, 78, '#1c1420'); ctx.restore(); ctx.save(); ctx.translate(hx, hy); blitSprite(this.face(), 0, 0); const wink = (t * 0.23) % 1 > 0.97 ? 1 : aim ? 0.02 : 0.24; for (const s of [-1, 1]) YP.eye(s * 40, 10, 20, look, wink, aim ? 0.9 : 0.15, -s, { iris: '#a9b23c', skin: '#55545a', pupil: aim ? 'round' : 'slit', size: 0.86, bare: true }); ctx.restore();
      if (!(aim || down)) return; // the arm comes over the edge from her shoulder and ends in the paw
      const k = aim ? clamp((c.t - RLY.cat.warn + 0.16) / 0.16, 0, 1) : 1 - clamp((c.t - RLY.cat.down + 0.25) / 0.25, 0, 1), z = aim ? 150 - 150 * k * k + Math.sin(t * 12) * 5 : 150 * (1 - k), px = c.x, py = c.y - z, sx = hx + (c.x > hx ? 104 : -104), sy = Math.min(V.y - 40, py - 190), l = Math.hypot(px - sx, py - 50 - sy), a = Math.atan2(px - sx, py - 50 - sy), L = 118, n = Math.ceil(l / L); if (py < V.y - 60) return;
      ctx.save(); ctx.translate(px, py - 50); ctx.rotate(Math.PI - a); for (let i = n; i >= 0; i--) { ctx.save(); ctx.translate(0, i * L - 14); blitSprite(this.limb('arm' + Math.min(i, 2), L + 14, 66 + Math.min(i, 2) * 7, 73 + Math.min(i, 2) * 7, { ring: 40, l: 13, seed: 5 + i % 3 }), 0, 0); ctx.restore(); } ctx.restore(); blitSprite(this.paw(), px, py);
    });
  },
  // asleep on the planks, rolled up
  nap(t) {
    YP.live(() => { const b = 1 + Math.sin(t * 1.6) * 0.016; YP.shadow(7868, 552, 132, 0.4); ctx.save(); ctx.translate(7892, 552); ctx.scale(1, b); YP.pic('catnap', [-164, -132, 118, 22], c => {
      const M = (x, y) => (x > -70 && Math.abs(((x + (y + 60) * 0.35 + 400) % 34) - 17) < 6.5 && y < -16 ? 0.92 : 0.03);
      YP.pelt(c, [[30, -52, 52, 0], [-16, -58, 54, 1], [66, -34, 34, 2], [-60, -46, 42, 2]], [-112, -122, 222, 126], this.COAT, { l: 13, seed: 6, w: 2.2, ramp2: this.DARK, where: M, dir: (x, y) => 0.4 + Math.atan2(y + 20, x) * 0.2 });
      for (const s of [-1, 1]) YP.pelt(c, [[-104 + s * 26, -52, 13, 0], [-104 + s * 30, -66, 8, 1], [-104 + s * 32, -76, 4, 2]], [-104 + s * 28 - 20, -86, 40, 50], this.COAT, { l: 8, seed: 4, w: 1.6, dir: () => -1.57 });
      YP.pelt(c, [[-104, -30, 34, 0], [-122, -22, 24, 1], [-86, -22, 24, 1]], [-152, -72, 98, 76], this.COAT, { l: 9, seed: 9, w: 1.9, ramp2: this.DARK, where: (x, y) => (y < -40 && Math.abs(Math.abs(x + 104) - 8) < 3.4 ? 0.95 : 0.03), dir: (x, y) => Math.atan2(y + 32, x + 104) }); YP.pelt(c, [[-112, -14, 11, 0], [-96, -14, 11, 0]], [-128, -30, 48, 32], this.PALE, { l: 6, seed: 2, w: 1.3 });
      YP.form(c, [[-109, -25], [-99, -25], [-104, -18]], '#a5625c', { w: 1.3, size: [1, 4] }); Quill.lines(c, [[-104, -18, -104, -14, -112, -10], [-104, -14, -96, -10], [-129, -31, -122, -27, -114, -30], [-94, -30, -86, -27, -79, -31]], 1.9, YP.ink, { smooth: true, a: 0.1, b: 0.15 }); for (const s of [-1, 1]) Quill.lines(c, [[-104 + s * 12, -15, -104 + s * 34, -18, -104 + s * 54, -14], [-104 + s * 12, -12, -104 + s * 34, -9, -104 + s * 50, -2]], 1, '#f2ecdf', { smooth: true, a: 0.02, b: 0.8 });
      const T = []; for (let i = 0; i <= 26; i++) { const u = i / 26, v = 1 - u; T.push([v * v * 92 + 2 * v * u * 60 - u * u * 74, v * v * -14 + 2 * v * u * 26 + u * u * -2, 12.5 - u * 2.4, 4 + u]); } YP.pelt(c, T, [-94, -30, 206, 50], this.COAT, { l: 9, seed: 3, w: 1.8, ramp2: this.DARK, where: (x, y) => ((x + 200) % 30 < 11 ? 0.92 : 0.03), dir: () => 2.9 });
    }); ctx.restore(); }); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; ctx.globalAlpha = Math.sin(u * 3.14); bigText('z', 7806 - u * 24, 470 - u * 60, 14 + u * 14, '#efe6d2'); ctx.globalAlpha = 1; }
  },
};

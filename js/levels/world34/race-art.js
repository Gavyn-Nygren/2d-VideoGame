/* Pip & Bo - World 34: what the Longship Race (34-4) needs on top of the sea of sea-art.js and sea-places.js (all of it
   part of NORSE).
     NORSE.put('drum' | 'chest' | 'herring' | 'fish' | 'horn' | 'goose0' | 'goose1' | 'gooseSit' | 'floe' | 'slab0..2' |
               'whale' | 'post', x, y, o)
     NORSE.banner(x0, y0, x1, y1, t)          bunting with a sag between two posts
     NORSE.bowl                               the maelstrom: deep(r) how far down its water is at r from the middle, SQ how flat
                                              it lies, at(cx, cy, r, a) a spot on it
     NORSE.maelstrom(cx, cy, t, o)            the whole whirlpool, seen from above and in front: top, view (default: the camera's) */
'use strict';

(() => {
  const N = NORSE, TAU = Math.PI * 2, add = N.add, rgba = (c, a) => rgbaOf(hexOf(c), a);

  // the drum they row to: its foot on (0, 0)
  add('drum', [-26, -34, 26, 6], (c, G2) => {
    const { P, E, lg, pt } = G2, e = '#2c1408'; for (const s of [-1, 1]) P(c, [s * 11, -8, s * 17, 2, s * 12, 2, s * 6, -8], '#8a5228', e, 1.6);
    pt(c, 'M-19 -25 Q-23 -13 -17 -4 Q0 4 17 -4 Q23 -13 19 -25Z', lg(c, -20, 0, 20, 0, '#7a1f1c', '#d8473a', '#f07a4a', '#a83028'), e, 2); c.strokeStyle = '#ffe2a0'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(-18 + i * 4.5, i & 1 ? -3 - Math.abs(i - 4) * 0.3 : -22); c.stroke();
    E(c, 0, -25, 20, 6.4, '#e8c890', e, 2); E(c, 0, -25.6, 16, 4.6, '#fff2d4'); E(c, -3, -26, 7, 2, '#ffffff');
  });
  // a chest somebody lost, still tied up with a ribbon, afloat
  add('chest', [-40, -52, 40, 18], (c, G2) => {
    const { P, E, lg, pt, L } = G2, e = '#3a1c0c'; pt(c, 'M-27 -20 L27 -20 L24 10 Q0 15 -24 10Z', lg(c, -27, 0, 27, 0, '#7a4420', '#c07c3c', '#e0a458'), e, 2.4); pt(c, 'M-29 -20 Q-28 -40 0 -41 Q28 -40 29 -20Z', lg(c, 0, -41, 0, -20, '#f0c070', '#b8743a', '#8a4e24'), e, 2.4); L(c, [-28, -20, 28, -20], e, 3.4); for (const x of [-17, 17]) { L(c, [x, -38, x, 11], '#ffd24a', 5); L(c, [x - 1.4, -37, x - 1.4, 10], '#fff2b0', 1.4); }
    P(c, [-6, -26, 6, -26, 6, -13, -6, -13], '#ffd24a', e, 1.8); E(c, 0, -20, 2, 2.6, e); pt(c, 'M0 -41 Q-20 -56 -18 -42 Q-14 -36 0 -41 Q20 -56 18 -42 Q14 -36 0 -41Z', lg(c, 0, -52, 0, -38, '#ff8a7a', '#d8372c'), '#6a1010', 1.8);
  });
  const herring = (c, G2, x, y, r, s, q = '#a8d4e8') => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); G2.pt(c, 'M18 0 Q6 -9 -10 -1 L-20 -8 L-16 0 L-20 8 L-10 1 Q6 9 18 0Z', G2.lg(c, 0, -7, 0, 7, '#4a7a9c', q, '#f4fbff'), '#1f3a50', 1.8); G2.E(c, 11, -1.4, 2, 2, '#ffffff', '#1f3a50', 0.8); G2.E(c, 11.4, -1.4, 0.9, 0.9, '#101820'); G2.L(c, [4, -4, 2, 0, 4, 4], 'rgba(31,58,80,0.7)', 1.2); c.restore(); };
  add('fish', [-24, -12, 24, 12], (c, G2) => herring(c, G2, 0, 0, 0, 1));
  add('herring', [-28, -46, 28, 20], (c, G2) => {
    const { E, lg, pt, L } = G2, e = '#3a1c0c'; herring(c, G2, -7, -28, -1.9, 0.9); herring(c, G2, 8, -29, -1.2, 0.9, '#c8dcf0'); herring(c, G2, 1, -30, -1.6, 0.8); pt(c, 'M-17 -24 Q-23 -5 -17 14 Q0 20 17 14 Q23 -5 17 -24Z', lg(c, -20, 0, 20, 0, '#6a3a1a', '#b8743a', '#e0a860', '#8a5226'), e, 2.4); for (const y of [-15, 5]) { L(c, [-20, y, 20, y], e, 6); L(c, [-20, y, 20, y], '#aab4c0', 3.4); } for (const x of [-8, 2, 11]) L(c, [x, -22, x * 1.1, 14], 'rgba(58,28,12,0.5)', 1.3); E(c, 0, -24, 17, 4, null, e, 2);
  });
  add('horn', [-40, -34, 40, 26], (c, G2) => {
    const { E, lg, pt, L } = G2, e = '#3a1c0c'; pt(c, 'M-34 -14 Q-20 20 14 14 Q30 8 32 -16 L18 -20 Q16 -4 4 0 Q-16 2 -30 -18Z', lg(c, -34, 0, 32, 0, '#5a3a22', '#e8d4a8', '#fff6dc', '#c8a46a'), e, 2.4); E(c, 25, -18, 9, 4.4, '#4a2a14', '#ffd24a', 3); for (const [x, y, r] of [[-14, 6, 0.9], [8, 8, -0.4]]) { c.save(); c.translate(x, y); c.rotate(r - 1); L(c, [0, -11, 0, 10], e, 7); L(c, [0, -11, 0, 10], '#ffd24a', 4.4); c.restore(); } E(c, -33, -17, 4, 3.4, '#ffd24a', e, 1.8); pt(c, 'M-13 2 Q-4 -28 9 4', null, '#d8372c', 3);
  });
  const goose = (c, G2, wing, open) => {
    const { E, lg, pt, P } = G2, e = '#2c3440'; if (wing === 1) pt(c, 'M-2 -12 Q-22 -42 -46 -46 Q-38 -26 -20 -8Z', '#c4d0dc', e, 2); pt(c, 'M-34 -6 Q-22 -22 4 -18 Q18 -16 20 -4 Q14 12 -6 12 Q-24 10 -34 -6Z', lg(c, 0, -20, 0, 12, '#ffffff', '#f0f4f8', '#b8c6d4'), e, 2.4); pt(c, 'M12 -8 Q24 -16 22 -32 Q22 -44 32 -44 Q42 -43 40 -34 Q36 -28 32 -28 Q34 -10 18 4Z', lg(c, 12, 0, 40, 0, '#dfe8f0', '#ffffff'), e, 2.4);
    if (open) { P(c, [39, -41, 55, -44, 41, -36], '#ffa030', e, 1.6); P(c, [39, -35, 53, -28, 38, -31], '#e8801c', e, 1.6); } else P(c, [39, -41, 55, -35, 39, -32], '#ffa030', e, 1.6); E(c, 34, -38, 2.4, 2.8, '#101820'); G2.L(c, [29, -44, 38, -41], e, 2.4);
    if (wing === 1) { pt(c, 'M-10 -8 Q-24 -40 -10 -58 Q2 -44 8 -50 Q10 -34 16 -34 Q16 -18 8 -8Z', lg(c, 0, -58, 0, -8, '#ffffff', '#c4d0dc'), e, 2.2); } else if (wing === 2) pt(c, 'M-10 -8 Q-20 14 -8 34 Q4 24 8 28 Q14 14 16 12 Q16 -2 8 -10Z', lg(c, 0, -8, 0, 34, '#ffffff', '#b8c6d4'), e, 2.2); else { pt(c, 'M-26 -4 Q-8 -20 10 -8 Q4 6 -14 6Z', lg(c, 0, -14, 0, 6, '#ffffff', '#c0ccd8'), e, 2); for (const x of [-4, 5]) { G2.L(c, [x, 11, x, 18], '#ffa030', 2.6); G2.L(c, [x - 1, 18, x + 7, 18], '#ffa030', 2.6); } }
  };
  add('goose0', [-52, -64, 60, 40], (c, G2) => goose(c, G2, 1, false)); add('goose1', [-52, -64, 60, 40], (c, G2) => goose(c, G2, 2, true)); add('gooseSit', [-40, -52, 60, 22], (c, G2) => goose(c, G2, 0, true));

  // ice: a floe to break through or to run into, and slabs of the broken field
  const icy = (c, G2, pts, h) => { const { lg, P } = G2, dn = []; for (let i = 0; i < pts.length; i += 2) dn.push(pts[i], pts[i + 1] + h); P(c, dn, lg(c, 0, 0, 0, h + 10, '#8fdcec', '#3f94bc'), '#2a6a90', 2.4); P(c, pts, lg(c, 0, -14, 0, 10, '#ffffff', '#e4f8fc'), '#5aa8c8', 2); };
  add('floe', [-120, -30, 120, 40], (c, G2) => { icy(c, G2, [-110, -2, -84, -14, -30, -17, 24, -13, 76, -16, 110, -4, 88, 8, 34, 12, -24, 9, -78, 11], 13); for (const p of [[-60, -8, -30, -2, -38, 6], [20, -10, 34, 0, 60, 4], [34, 0, 24, 8]]) G2.L(c, p, 'rgba(90,168,200,0.75)', 1.8); G2.pt(c, 'M-20 -14 Q-6 -24 12 -15 Q2 -10 -20 -14Z', '#ffffff', '#a4d8e8', 1.4); });
  for (let i = 0; i < 3; i++) add('slab' + i, [-60, -24, 60, 30], (c, G2) => { const R = Brush.rng(i * 7 + 3), out = [], n = 7; for (let k = 0; k < n; k++) { const a = k / n * TAU + 0.2; out.push(Math.cos(a) * R(40, 54), Math.sin(a) * R(8, 13) - 4); } icy(c, G2, out, 10); G2.L(c, [-20, -6, 0, -2, 16, -8], 'rgba(90,168,200,0.6)', 1.6); });

  // a whale comes up under anybody who is fast enough to enjoy it
  add('whale', [-170, -96, 190, 60], (c, G2) => {
    const { E, lg, pt, L } = G2, e = '#14283c'; pt(c, 'M-160 40 Q-120 -34 -20 -66 Q70 -84 130 -40 Q170 -6 168 40 Q0 66 -160 40Z', lg(c, 0, -76, 0, 50, '#6a9cbc', '#3f6f96', '#274a6c'), e, 4); pt(c, 'M40 40 Q100 34 166 14 Q168 30 166 42 Q100 56 40 40Z', lg(c, 0, 10, 0, 50, '#eaf6fa', '#a8c8d8'), e, 2.6); for (let i = 0; i < 6; i++) L(c, [70 + i * 15, 38 - i * 2, 100 + i * 12, 26 - i * 2], 'rgba(20,40,60,0.5)', 1.8);
    E(c, 108, -4, 7, 8, '#ffffff', e, 2); E(c, 110, -4, 3.6, 4.6, '#0c1620'); L(c, [96, -16, 116, -15], e, 4); pt(c, 'M168 14 Q130 20 112 12', null, e, 3.4); pt(c, 'M-60 -48 Q-54 -74 -30 -66 Q-34 -58 -34 -60Z', '#3f6f96', e, 3); c.strokeStyle = 'rgba(220,244,255,0.55)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-50, -48); c.quadraticCurveTo(40, -82, 104, -48); c.stroke(); for (const [x, y, r] of [[-90, 6, 6], [-70, 16, 4], [-20, -30, 5], [10, -20, 3.4], [-100, 24, 4]]) E(c, x, y, r, r * 0.8, 'rgba(220,240,248,0.5)');
  });

  // a post of the finish: carved, a dragon on top
  add('post', [-40, -330, 60, 60], (c, G2) => {
    const { E, lg, pt, P, L } = G2, e = '#2c1408'; P(c, [-13, 50, -9, -250, 9, -250, 13, 50], lg(c, -13, 0, 13, 0, '#5a2e14', '#b8743a', '#d8a05a', '#7a4420'), e, 3); for (let i = 0; i < 8; i++) { const y = 20 - i * 34; pt(c, `M-10 ${y} Q0 ${y - 22} 10 ${y - 2} Q0 ${y + 6} -10 ${y}Z`, i & 1 ? '#e8583c' : '#ffd24a', e, 1.6); } pt(c, 'M-10 -246 Q-26 -282 0 -300 Q22 -314 46 -296 Q34 -288 24 -286 Q34 -280 44 -282 Q30 -262 10 -262 L10 -246Z', lg(c, -20, -310, 40, -246, '#e8b060', '#a8622c'), e, 3); E(c, 14, -293, 3, 3.4, '#ffd24a', e, 1.4); P(c, [-8, -292, -30, -308, -4, -302], '#e8583c', e, 2); L(c, [30, -290, 34, -285], '#ffffff', 2);
  });
  N.banner = (x0, y0, x1, y1, t) => {
    const n = 15, at = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 34 + Math.sin(t * 3 + u * 9) * 2.4]; ctx.strokeStyle = '#3c1f10'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(...at(i / n)); ctx.stroke();
    for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n), w = Math.max(6, Math.abs(x1 - x0) / n * 0.42), s = Math.sin(t * 5 + i) * 3; ctx.fillStyle = ['#e8583c', '#fff2d4', '#ffd24a', '#fff2d4', '#4fb8a0', '#fff2d4'][i % 6]; ctx.strokeStyle = '#3c1f10'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.lineTo(x + s, y + 27); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  };

  /* ---------- the maelstrom ---------- */
  N.bowl = { SQ: 0.42, R: 470, deep: r => 168 * Math.exp(-((r / 128) ** 1.15)), at(cx, cy, r, a) { return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * this.SQ + this.deep(r)]; } };
  let swirl = null, eye = null; KEPT.push(() => { swirl = eye = null; });
  const paintSwirl = () => {
    const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'), R = Brush.rng(77); c.translate(S / 2, S / 2); const g = c.createRadialGradient(0, 0, 20, 0, 0, S / 2); for (const [k, q] of [[0, '#0a1c34'], [0.25, '#123c5c'], [0.55, '#23708a'], [0.85, '#3f9aa4'], [1, '#4aa4a8']]) g.addColorStop(k, q); c.fillStyle = g; c.fillRect(-S / 2, -S / 2, S, S);
    const arm = (a0, r0, len, w, col) => { c.strokeStyle = col; c.lineCap = 'round'; let r = r0, a = a0; c.beginPath(); for (let i = 0; i < 26; i++) { c.lineTo(Math.cos(a) * r, Math.sin(a) * r); a += len / 26; r *= 1 - 0.011 * (len / 1.4); } c.lineWidth = w; c.stroke(); };
    for (let i = 0; i < 420; i++) { const r = 30 + (S * 0.7 - 30) * Math.sqrt(R()), k = r / (S / 2); arm(R(0, TAU), r, R(0.3, 1.5), R(1.5, 9) * (0.5 + k * 0.6), R() < 0.5 ? `rgba(170,236,232,${R(0.06, 0.26)})` : `rgba(8,30,56,${R(0.08, 0.26)})`); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; arm(a, S * 0.62, 3.6, 15, 'rgba(240,255,252,0.2)'); arm(a + 0.05, S * 0.62, 3.6, 5, 'rgba(255,255,255,0.62)'); arm(a + 0.12, S * 0.6, 3.2, 2.4, 'rgba(255,255,255,0.5)'); } for (let i = 0; i < 340; i++) { const r = 40 + S * 0.62 * Math.sqrt(R()), a = R(0, TAU); c.strokeStyle = `rgba(255,255,255,${R(0.12, 0.5)})`; c.lineWidth = R(1, 3); c.save(); c.rotate(a); c.translate(r, 0); c.beginPath(); c.ellipse(0, 0, R(3, 8), R(8, 26), 0, 0, TAU); c.stroke(); c.restore(); }
    return cv;
  };
  // o.r: how far out its water turns; the sea round it turns too, only slower. The sky ends on the line o.top
  N.maelstrom = (cx, cy, t, o = {}) => {
    swirl = swirl || paintSwirl(); const B = N.bowl, V = o.view || Cam.view(), top = o.top === undefined ? cy - 214 : o.top; ctx.save(); ctx.beginPath(); ctx.rect(V.x - 40, top, V.w + 80, V.y + V.h - top + 60); ctx.clip(); ctx.fillStyle = '#4aa4a8'; ctx.fillRect(V.x - 40, top, V.w + 80, V.h + 100);
    const disc = (r, y, a, tr = r) => { ctx.save(); ctx.translate(cx, y); ctx.scale(1, B.SQ); ctx.rotate(a); ctx.drawImage(swirl, -tr, -tr, tr * 2, tr * 2); ctx.restore(); };
    disc(1500, cy, -t * 0.12); const n = 17; let py = cy, pr = 0;
    for (let i = 0; i < n; i++) {
      const r = B.R * 1.12 * (1 - i / n) ** 1.05 + 8, y = cy + B.deep(r); ctx.save(); if (pr) { ctx.beginPath(); ctx.ellipse(cx, py, pr, pr * B.SQ, 0, 0, TAU); ctx.clip(); } ctx.beginPath(); ctx.ellipse(cx, y, r, r * B.SQ, 0, 0, TAU); ctx.save(); ctx.clip(); disc(r, y, -t * (0.3 + 62 / (r + 40)) - i * 0.16, 512 * (0.7 + r / 900)); const k = 1 - i / n; ctx.fillStyle = `rgba(6,20,44,${0.04 + (1 - k) ** 2 * 0.62})`; ctx.fillRect(cx - r, y - r, r * 2, r * 2); ctx.restore();
      // the lip of every step catches the light on the far side
      ctx.strokeStyle = `rgba(214,250,246,${0.1 + 0.3 * k})`; ctx.lineWidth = 1.6 + k * 2; ctx.beginPath(); ctx.ellipse(cx, y, r, r * B.SQ, 0, Math.PI * 1.04 + Math.sin(t + i) * 0.1, Math.PI * 1.96); ctx.stroke(); ctx.strokeStyle = `rgba(4,18,40,${0.24 - 0.12 * k})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(cx, y + 2, r, r * B.SQ, 0, 0.1, Math.PI - 0.1); ctx.stroke(); ctx.restore(); py = y; pr = r;
    }
    // the hole, and what comes up out of it
    const y = cy + B.deep(34); ctx.fillStyle = '#030a18'; ctx.beginPath(); ctx.ellipse(cx, y, 27, 10.5, 0, 0, TAU); ctx.fill(); eye = eye || softPuff('rgba(226,250,250,0.6)'); for (let i = 0; i < 12; i++) { const u = (t * 0.5 + i / 12) % 1, r = 20 + u * 74; ctx.globalAlpha = 0.4 * Math.sin(u * Math.PI); ctx.drawImage(eye, cx - r + Math.sin(i * 2.4 + t) * 14, y - 16 - u * 210 - r * 0.6, r * 2, r * 1.2); } ctx.globalAlpha = 1; ctx.restore();
  };
})();

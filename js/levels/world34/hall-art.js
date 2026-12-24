/* Pip & Bo - 34-3 Mead Hall Feast Brawl: its pictures, drawn with the pen of nord-pen.js (Dec 2026). The level is
   mead-hall-feast-brawl.js, how it is put on the screen feast-draw.js, the rooms hall-rooms.js, the troll hall-troll.js.
     HALL.put(key, x, y, o)   a still picture (s, rot, a, flip, sy, sx); 0, 0 = the floor under its middle unless it says otherwise
       vikings   v<0..7>-<pose>, facing right, about 120 tall: r0 r1 (raging about), st (stamping), am (about to charge), th (throws),
                 dz (on his bottom), nm (mouth full), s0 s1 (singing with a mug), ow (frightened); bk0..3 (from behind, seated)
       food      fd0..7 (0, 0 = its middle); boar, kettle, cake (the big dishes); mug, plate, tray, tray's load is fd
       cloud     puff0..2, boot, fist, helm
       to hold   pan, ladle (the handle at 0, 0, pointing right)
     HALL.fire(x, y, s, t)    flames, drawn live; HALL.flame(x, y, s, t) the little one of a candle
     HALL.back(k, out)        paints one of the guests from behind (hall-rooms.js seats them)
   HALL.pen(key, box, paint, k) adds a picture: the other files do. */
'use strict';

const HALL = (() => {
  const D = NordPen, INK = D.INK, A = { P: {}, OAK: '#7b5439', TAR: '#4a3226', LITE: '#b58452', BRONZE: '#b98a45', IRON: '#5d6166' }, P0 = A.P, rgba = (c, a) => rgbaOf(hexOf(c), a), line = (c, q, w, col = INK, o = {}) => Quill.line(c, q, w, col, Object.assign({ smooth: true, wob: 0.12 }, o)), lines = (c, L, w, col = INK, o = {}) => Quill.lines(c, L, w, col, Object.assign({ smooth: true, wob: 0.12 }, o));
  const pen = A.pen = (key, box, paint, k = 1.25) => { P0[key] = { box, paint: FORT.bare(paint), k }; return key; };
  A.sprite = key => { const q = P0[key], [l, u, r, b] = q.box; return artSprite('ha-' + key, r - l, b - u, -l, -u, q.paint, q.k); };
  A.put = (key, x, y, o = {}) => { const sp = A.sprite(key); ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); const s = o.s || 1; ctx.scale((o.flip ? -s : s) * (o.sx || 1), s * (o.sy || 1)); blitSprite(sp, 0, 0); ctx.restore(); };
  // a soft shadow under something that stands (in the picture itself: the big dishes on their boards)
  const under = A.under = (c, x, y, w, h, a = 0.34) => { c.fillStyle = `rgba(26,14,16,${a})`; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 6.3); c.fill(); };
  const at = (c, x, y, r, s, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1) c.scale(s, s); f(c); c.restore(); };
  // green things: a leaf from x, y along a, l long
  const leaf = A.leaf = (c, x, y, a, l, w, col = '#6f8a3e', sd = 1) => at(c, x, y, a, 1, () => { D.form(c, D.d(`M0 0 C${l * 0.3} ${-w} ${l * 0.7} ${-w * 0.9} ${l} 0 C${l * 0.7} ${w * 0.9} ${l * 0.3} ${w} 0 0 Z`), col, { w: 0.9, seed: sd, shade: 0.4 }); line(c, [l * 0.06, 0, l * 0.9, 0], 0.7, 'rgba(30,40,20,0.7)'); });

  /* ---------- food ---------- */
  const FOOD = A.FOOD = {
    // a leg of mutton, roasted: the bone, a crust with thyme on it, the cut end
    fd0(c) {
      D.form(c, D.tube([5, 5, 24, 19], 3.4), '#e9dcc0', { w: 1.2, seed: 3 }); for (const [x, y] of [[26, 16], [21, 22]]) D.form(c, D.ell(x, y, 4.7, 4.3), '#efe4ca', { w: 1.2, seed: x });
      const M = D.d('M-27 -5 C-28 -18 -16 -27 -2 -25 C10 -24 17 -14 17 -4 C18 5 15 11 9 14 C0 19 -14 17 -21 10 C-25 6 -27 1 -27 -5 Z'); D.form(c, M, '#a4552a', { w: 1.8, seed: 4, ang: 0.5, shade: 0.7, mark: () => { Quill.dabs(c, [-26, -24, 44, 40], ['#d98a45', '#6d2f1a', '#c26c34'], 26, { size: [9, 20], ang: 0.5, turn: 0.6, a: 0.5, seed: 6 }); lines(c, [[-20, -12, -8, -18, 4, -17], [-22, -3, -8, -9, 8, -9], [-20, 6, -8, 1, 6, 0]], 1.1, 'rgba(64,24,14,0.6)'); for (const [x, y] of [[-14, -14], [-4, -8], [4, -16], [-12, 0], [0, 4], [-18, 4], [8, -4]]) line(c, [x, y, x + 3.6, y - 1.6], 1.3, '#4d5a2a'); } }); D.gleam(c, [-17, -15, -9, -20, 0, -20.6], 2.6, 0.62); D.gleam(c, [6, -17, 10, -12], 1.7, 0.45);
    },
    // a smoked trout
    fd1(c) {
      D.form(c, D.d('M17 0 C24 -4 28 -11 34 -14 C32 -6 32 5 35 13 C28 11 23 4 17 0 Z'), '#7d7f72', { w: 1.3, seed: 3 }); D.form(c, D.d('M-6 -11 C-2 -19 8 -18 12 -8 Z'), '#77705a', { w: 1.1, seed: 4 });
      const B = D.d('M-31 1 C-24 -10 -10 -15 4 -11 C12 -9 18 -4 22 0 C16 6 8 11 -4 12 C-16 13 -26 8 -31 1 Z'); D.form(c, B, '#a9a489', { w: 1.6, seed: 5, ang: 0.1, mark: () => { Quill.fill(c, D.d('M-34 1 C-24 -14 0 -18 26 0 C10 -6 -14 -7 -34 1 Z'), 'rgba(74,84,72,0.85)'); Quill.fill(c, D.d('M-20 3 C-8 0 8 0 20 1 C8 4 -8 6 -20 3 Z'), 'rgba(196,122,92,0.55)'); for (let i = 0; i < 17; i++) { c.fillStyle = 'rgba(38,34,30,0.75)'; c.beginPath(); c.arc(-15 + (i * 7.3) % 33, -8 + (i * 5.1) % 8, 0.9 + (i % 3) * 0.3, 0, 6.3); c.fill(); } const L = []; for (let i = 0; i < 6; i++) L.push([-12 + i * 5.4, 3, -9.6 + i * 5.4, 6, -12 + i * 5.4, 9]); lines(c, L, 0.7, 'rgba(60,54,46,0.6)'); } });
      line(c, [-19, -8, -15.4, 0, -19, 8], 1.4); D.form(c, D.d('M-10 4 C-5 5 -3 10 -6 14 C-11 12 -12 8 -10 4 Z'), '#8b7f62', { w: 1, seed: 6 }); const E = D.ell(-23.6, -2, 2.9, 2.9); Quill.fill(c, E, '#e8dfb8'); c.fillStyle = '#1c1512'; c.beginPath(); c.arc(-23.8, -2, 1.5, 0, 6.3); c.fill(); Quill.ink(c, E, 1, INK, { even: true }); line(c, [-31, 1.4, -27, 3], 1.1); D.gleam(c, [-12, -10, 0, -11.6, 10, -8], 2, 0.5);
    },
    // a loaf of rye: a floured crust, cut before it went into the oven
    fd2(c) {
      const B = D.d('M-29 5 C-30 -8 -18 -16 0 -16.6 C18 -17 30 -8 29 5 C28 13 16 15.6 0 15.6 C-16 15.6 -28 13 -29 5 Z'); D.form(c, B, '#b1743c', { w: 1.8, seed: 3, ang: 0, shade: 0.72, mark: () => { Quill.dabs(c, [-28, -16, 56, 22], ['#dba868', '#efe0be', '#8a4c26'], 26, { size: [8, 22], ang: 0, turn: 0.4, a: 0.44, seed: 5 }); } });
      for (const x of [-15, 0, 14]) { const S = D.d(`M${x - 7} 3 C${x - 6} -6 ${x - 1} -12 ${x + 6} -14 C${x + 7} -8 ${x + 2} 0 ${x - 7} 3 Z`); Quill.fill(c, S, '#ecd3a0'); Quill.ink(c, S, 1.1, '#5c3018', { seed: x + 20 }); } D.gleam(c, [16, -11, 24, -4], 1.8, 0.3); lines(c, [[-24, 9, -10, 12, 8, 12.4]], 1, 'rgba(70,34,16,0.6)');
    },
    // a quarter of a wheel of cheese with its rind
    fd3(c) {
      const T1 = D.d('M-27 -1 L17 -18 C25 -14 29 -7 29 -1 Z'), F = D.d('M-27 -1 L29 -1 L29 12 L-27 12 Z'); D.form(c, F, '#dba544', { w: 1.6, seed: 4, ang: 0, shade: 0.4 }); D.form(c, T1, '#efcd7c', { w: 1.6, seed: 5, ang: -0.3, shade: 0.24 }); D.form(c, D.d('M17 -18 C25 -14 29 -7 29 -1 L29 12 L25.6 12 L25.6 -1 C25.6 -6 21 -13 14.6 -17 Z'), '#8f4f2c', { w: 1.2, seed: 6 });
      for (const [x, y, r] of [[-13, 5.4, 3], [2, 4, 4.2], [15, 7, 2.7], [-4, 9.4, 1.6], [4, -8.4, 2.6], [14, -5, 1.9]]) { const E = D.ell(x, y, r, r * 0.8); Quill.fill(c, E, '#a86d24'); Quill.ink(c, E, 0.9, '#5a3413', { even: true }); line(c, [x - r * 0.5, y + r * 0.7, x + r * 0.7, y + r * 0.4], 0.9, 'rgba(255,238,190,0.8)'); }
    },
    // a wooden bowl of skyr with lingonberries
    fd4(c) {
      D.form(c, D.d('M-29 -2 C-27 9 -17 16 0 16 C17 16 27 9 29 -2 Z'), '#8f6038', { w: 1.8, seed: 3, ang: 0, shade: 0.7 }); lines(c, [[-26, 4, 0, 8, 26, 4]], 0.9, 'rgba(50,28,16,0.6)'); const S = D.blob([-26, -3, -22, -11, -11, -11, -5, -20, 4, -17, 9, -13, 20, -11, 26, -3, 14, 2, 0, 3, -14, 2]); D.form(c, S, '#f1e9d8', { w: 1.4, ink: '#6d5a4a', seed: 5, shade: 0.4 }); line(c, [-4, -14, 4, -11, 13, -7], 1, 'rgba(110,90,74,0.6)');
      line(c, [-29, -2, -14, 1.6, 0, 2.6, 14, 1.6, 29, -2], 2.6, '#b98350', { a: 0, b: 0 }); line(c, [-29, -3.2, -14, 0.4, 0, 1.2, 14, 0.4, 29, -3.2], 1.2); for (const [x, y] of [[-9, -9], [-1, -17.4], [6, -9.4], [14, -7.6], [-16, -6], [0, -5.4]]) { const E = D.ell(x, y, 3.3, 3.2); D.form(c, E, '#a32a30', { w: 1, seed: x + 30 }); D.gleam(c, [x, y - 1.6, x + 1.4, y - 1], 1, 0.8); } leaf(c, 3, -18, -0.7, 9, 2.6, '#68803e', 3);
    },
    // sausages on a string
    fd5(c) {
      line(c, [-26, -7, -31, -11], 1.4, '#cdb68a'); for (const [x, y, r, s] of [[-17, 4, -0.46, 3], [1, -4, 0.16, 4], [18, 5, 0.66, 5]]) at(c, x, y, r, 1, () => { D.form(c, D.tube([-9, 1, 0, -1.4, 9, 1], 6.2), '#9c4530', { w: 1.6, seed: s, ang: 0, shade: 0.6, mark: () => Quill.dabs(c, [-14, -7, 28, 14], ['#cf7f55', '#5e211a', '#e2b48a'], 14, { size: [3, 8], turn: 1.5, a: 0.55, seed: s }) }); D.gleam(c, [-7, -3.6, 0, -5, 7, -3.6], 1.8, 0.55); }); for (const [x, y] of [[-8.6, -1], [10, -1.4]]) D.form(c, D.ell(x, y, 2.4, 2.8), '#cdb68a', { w: 1, seed: 3 }); line(c, [26, 11, 31, 15], 1.4, '#cdb68a');
    },
    // a cabbage
    fd6(c) {
      D.form(c, D.blob([-22, 2, -19, -13, -7, -18, 5, -19, 17, -14, 22, 1, 18, 13, 6, 19, -7, 19, -18, 13]), '#7f9a55', { w: 1.8, seed: 3, shade: 0.6 }); D.form(c, D.blob([-12, 6, -13, -7, -5, -15, 5, -15, 13, -8, 13, 5, 6, 14, -5, 14]), '#b3c47c', { w: 1.3, seed: 4, shade: 0.4 }); D.form(c, D.d('M-3 14 C-14 10 -15 -4 -8 -12 C2 -8 4 4 -3 14 Z'), '#c6d38f', { w: 1.2, seed: 5, shade: 0.3 });
      lines(c, [[-4, 13, -6, 2, -8, -10], [-6, 3, -11, 0], [-6, -2, -2, -6], [18, 9, 16, 0, 8, -14], [16, 1, 20, -3], [-19, 8, -20, -2, -14, -12], [2, 13, 9, 4, 8, -10], [8, 4, 11, 0]], 1, '#4f6a34'); lines(c, [[-5, 12, -6.6, 2, -8.4, -9]], 0.7, 'rgba(244,248,214,0.8)');
    },
    // an apple, red where the sun was
    fd7(c) {
      const B = D.d('M0 19 C-6 21 -19 14 -19 -1 C-19 -12 -9 -16 0 -11 C9 -16 19 -12 19 -1 C19 14 6 21 0 19 Z'); D.form(c, B, '#b23a2a', { w: 1.8, seed: 3, ang: 1.5, turn: 0.2, shade: 0.6, mark: () => { Quill.dabs(c, [-19, -14, 38, 34], ['#e0a13f', '#d5562f', '#7c1f1f'], 24, { size: [9, 20], ang: 1.5, turn: 0.2, a: 0.5, seed: 4 }); Quill.fill(c, D.ell(0, -13, 9, 5), 'rgba(196,168,72,0.8)'); } }); line(c, [0, -11, 1, -16, 5, -21], 2.6, '#4d3020', { a: 0 }); leaf(c, 3, -17, -0.35, 14, 4.4, '#73903f', 3); D.gleam(c, [8, -8, 12, -4, 13, 1], 2.6, 0.62);
    },
  };
  for (const k in FOOD) pen(k, [-36, -30, 38, 30], FOOD[k], 1.4);
  pen('mug', [-20, -34, 28, 20], c => D.tankard(c, 1.02), 1.4);
  // a trencher of maple with what is left on it
  pen('plate', [-26, -12, 26, 12], c => { under(c, 0, 3, 24, 8, 0.4); D.form(c, D.ell(0, 0, 23.4, 9.2), '#b98a57', { w: 1.5, seed: 3, ang: 0 }); Quill.ink(c, D.ell(0, -0.6, 16, 5.6), 1, 'rgba(60,34,20,0.75)', { even: true }); lines(c, [[-9, -2, -2, -0.6], [2, 1.6, 9, 0.4]], 0.7, 'rgba(60,34,20,0.6)'); D.form(c, D.tube([-6, 1.6, 5, -1.6], 1.5), '#e9dcc0', { w: 0.9 }); for (const [x, y] of [[-7, 0.6], [-6.6, 3], [6, -3], [6.6, -0.6]]) D.form(c, D.ell(x, y, 1.7, 1.5), '#efe4ca', { w: 0.8 }); for (const [x, y] of [[9, 2.6], [-12, -1], [1, 3.4]]) { c.fillStyle = '#e8c98c'; c.fillRect(x, y, 1.8, 1.2); } }, 1.3);

  /* ---------- the vikings ---------- */
  for (let i = 0; i < 8; i++) for (const m of ['r0', 'r1', 'st', 'am', 'th', 'dz', 'nm', 's0', 's1', 'ow']) pen(`v${i}-${m}`, [-84, -166, 84, 12], c => D.viking(c, i, m), 1.2);
  // from behind, seated: shoulders, fur, hair and what they wear on it
  A.back = (c, k) => {
    const v = D.PEOPLE[[0, 1, 4, 3][k]], w = 30 * v.b, girl = v.bd === 'girl', dk = D.mix(v.hair, '#1c1418', 0.55), lt = D.mix(v.hair, '#fff0cc', 0.45), T1 = D.d(`M${-w * 1.02} 42 C${-w * 1.24} 6 ${-w * 1.12} -24 ${-w * 0.46} -38 L${w * 0.46} -38 C${w * 1.12} -24 ${w * 1.24} 6 ${w * 1.02} 42 Z`);
    D.form(c, T1, v.tn, { w: 1.9, seed: k + 3, ang: 1.5, shade: 0.6, mark: () => lines(c, [[-w * 0.6, -22, -w * 0.7, 10, -w * 0.62, 40], [w * 0.6, -22, w * 0.72, 10, w * 0.62, 40], [-w * 0.2, -10, -w * 0.12, 40], [w * 0.24, -8, w * 0.18, 40]], 1.1, 'rgba(30,20,22,0.55)') });
    if (!girl && v.hat !== 'hood') { const F = D.d(`M${-w * 1.04} -14 C${-w * 0.9} -36 ${-w * 0.4} -46 0 -46 C${w * 0.4} -46 ${w * 0.9} -36 ${w * 1.04} -14 C${w * 0.6} 0 ${w * 0.3} -4 0 4 C${-w * 0.3} -4 ${-w * 0.6} 0 ${-w * 1.04} -14 Z`), fc = ['#8c7355', '', '#6d6660', ''][k]; D.form(c, Quill.shaggy(F, 5.4, 4, 6, 0.4, (x, y) => (y > -22 ? 1 : 0.4)), fc, { w: 1.4, seed: 5, mark: b => Quill.fur(c, b, [D.mix(fc, '#1c1418', 0.55), D.mix(fc, '#fff0d0', 0.5)], 90, x => 1.57 - x * 0.016, { l0: 6, l1: 13, w: 1.1 }) }); }
    if (v.hat === 'hood') { const H1 = D.d('M-23 -26 C-28 -56 -16 -80 2 -80 C20 -80 28 -56 23 -26 C12 -16 -12 -16 -23 -26 Z'); D.form(c, H1, v.tn, { w: 1.8, seed: 6, shade: 0.6, ang: 1.5 }); lines(c, [[-9, -74, -12, -50, -8, -28], [10, -74, 13, -52, 9, -28], [0, -78, 1, -58]], 1.1, 'rgba(30,20,22,0.6)'); line(c, [-22, -26, 0, -18, 22, -26], 3.4, v.tr, { a: 0, b: 0 }); return; }
    const H2 = Quill.shaggy(D.d(girl ? 'M-19 -56 C-20 -72 -10 -78 0 -78 C10 -78 20 -72 19 -56 C18 -42 10 -34 0 -34 C-10 -34 -18 -42 -19 -56 Z' : 'M-19 -58 C-20 -74 -10 -78 0 -78 C10 -78 20 -74 19 -58 C20 -40 16 -24 12 -18 L-12 -18 C-16 -24 -20 -40 -19 -58 Z'), 5, 2.4, 4, 0.5, (x, y) => (y > -40 ? 1.6 : 0.3)); D.form(c, H2, v.hair, { w: 1.7, seed: 4, ang: 1.5, ink: dk, mark: b => Quill.fur(c, b, [dk, lt], 90, x => 1.57 - x * 0.02, { l0: 8, l1: 18, w: 1.1, a: 0.7 }) });
    if (girl) { for (const s of [-1, 1]) { const q = [s * 12, -44, s * 18, -30, s * 15, -10, s * 19, 8], P = D.tube(q, u => 5.4 * (0.72 + 0.28 * Math.abs(Math.sin(u * 14))) * (1 - u * 0.2)); D.form(c, P, v.hair, { w: 1.5, seed: s + 5, ink: dk }); const L = [], e = Quill.dense(Quill.curve(q), 5); for (let i = 2; i < e.length - 2; i += 2) L.push([e[i] - 4.4, e[i + 1] - 3, e[i], e[i + 1] + 2, e[i] + 4.4, e[i + 1] - 3]); lines(c, L, 1, dk); D.form(c, D.ell(s * 18.6, 4, 5, 2.8), v.tr, { w: 1.1 }); } line(c, [-19, -58, 0, -50, 19, -58], 5.4, INK, { a: 0, b: 0 }); line(c, [-19, -58, 0, -50, 19, -58], 3.4, '#8a3b36', { a: 0, b: 0 }); lines(c, [[-14, -56, -11, -53], [-6, -53, -3, -50.6], [3, -51, 6, -53], [11, -53, 14, -56]], 1.1, '#e0c98e', { a: 0, b: 0 }); lines(c, [[0, -78, 1, -66, 0, -54]], 1.2, dk); } else at(c, 0, -56, 0, 1.16, () => D.helm(c, v.hat, { back: 1 }));
  };
  for (let k = 0; k < 4; k++) pen('bk' + k, [-50, -100, 50, 40], c => A.back(c, k), 1.2);

  /* ---------- the brawling cloud ---------- */
  // dust, whirled up: lumps over each other, dark underneath, light where the lamps are
  for (let k = 0; k < 3; k++) pen('puff' + k, [-60, -56, 60, 56], c => {
    const R = Brush.rng(k + 3), L = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + k; L.push([Math.cos(a) * R(22, 29), Math.sin(a) * R(18, 24), R(17, 25)]); } L.push([0, 0, 26]); const all = d => { c.beginPath(); for (const [x, y, r] of L) { c.moveTo(x + r + d, y); c.arc(x, y, r + d, 0, 6.3); } }; c.fillStyle = '#4a3528'; all(1.5); c.fill(); const g = c.createLinearGradient(-20, 46, 24, -44); g.addColorStop(0, '#8d6f52'); g.addColorStop(0.45, '#c3a57d'); g.addColorStop(1, '#ecdcb8'); c.fillStyle = g; all(0); c.fill();
    c.save(); all(0); c.clip(); Quill.dabs(c, [-52, -48, 104, 96], ['#f4e9cb', '#9c7d5b', '#d3b88d'], 34, { size: [16, 40], ang: (x, y) => Math.atan2(y, x) + 1.57, turn: 0.5, a: 0.4, seed: k + 2 }); Quill.hatch(c, [-52, -4, 104, 56], { ang: -0.8, gap: 4, len: 13, w: 0.9, col: '#5a4030', a: 0.4, dens: (x, y) => clamp((y - x * 0.5) / 60, 0, 0.8), seed: k }); c.restore(); const S = []; for (let i = 0; i < 7; i++) { const [x, y, r] = L[i], a = R(0, 6), d = i & 1 ? 1 : -1; S.push(D.coil(x * 0.86, y * 0.86, r * 0.62, 0.86, a, d)); } lines(c, S, 1.3, 'rgba(74,50,36,0.7)', { a: 0.4, b: 0.6 });
  }, 1);
  pen('boot', [-20, -40, 30, 10], c => { D.form(c, D.tube([-2, -36, 0, -16], 7), '#6b5747', { w: 1.5, seed: 3 }); lines(c, [[-9, -32, 7, -27], [-9, -25, 8, -20], [-9, -18, 8, -13]], 3, '#a08c6c', { a: 0, b: 0 }); D.form(c, D.d('M-9 2 C-10 -6 -9 -13 -6 -17 L7 -16 C8 -10 12 -8 19 -7 C24 -6 25 2 21 2 Z'), '#7b563c', { w: 1.6, seed: 4 }); line(c, [-9, -1, 22, -1], 1.3); lines(c, [[5, -13, 11, -10], [8, -10, 14, -7.4]], 1.1, '#d2b584'); }, 1.2);
  pen('fist', [-16, -40, 20, 16], c => { D.form(c, D.tube([-4, -40, -1, -20], 8), '#4a6b68', { w: 1.5, seed: 3 }); D.form(c, D.tube([-2, -20, 0, -7], 6), D.SKIN, { w: 1.4, ink: '#33201a', seed: 4 }); D.form(c, D.tube([-3, -19, -2.4, -15], 7.4, 0), '#c8b07a', { w: 1.2, seed: 5 }); D.hand(c, 1, 3, 1.4, D.SKIN, 1.42); }, 1.2);
  pen('helm', [-38, -44, 38, 8], c => at(c, 0, 2, 0, 1.16, () => D.helm(c, 'horn')), 1.2);

  /* ---------- to cook with ---------- */
  pen('pan', [-14, -20, 66, 20], c => { D.form(c, D.d('M-9 -3 L24 -2.4 L24 2.4 L-9 3 C-12 1.6 -12 -1.6 -9 -3 Z'), '#8a5a38', { w: 1.4, seed: 3, ang: 0 }); lines(c, [[-3, -3, -3, 3], [2, -3, 2, 3]], 1.2, INK, { a: 0, b: 0 }); const P = D.ell(42, 0, 19.4, 16.4); D.form(c, P, '#50545a', { w: 1.9, ink: '#1d2023', seed: 4, shade: 0.6 }); D.form(c, D.ell(42, 0, 14, 11.4), '#393c41', { w: 1.1, ink: '#1a1c1f', seed: 5, shade: 0.5 }); D.gleam(c, [48, -13, 55, -8, 59, -1], 2.2, 0.55); Quill.dabs(c, [32, -8, 20, 16], ['#7d5a3c', '#22252a'], 7, { size: [6, 12], a: 0.4 }); }, 1.6);
  pen('ladle', [-14, -22, 66, 22], c => { D.form(c, D.tube([-8, 0, 14, -1.4, 36, 0], u => 2.6 - u * 0.6), '#9aa0a2', { w: 1.3, ink: '#262a2d', seed: 3, ang: 0 }); D.form(c, D.d('M-13 0 C-14 -5 -7 -5 -7 0 C-7 5 -14 5 -13 0 Z'), '#9aa0a2', { w: 1.2, ink: '#262a2d' }); D.form(c, D.d('M33 -14 C52 -17 63 -8 62 2 C60 14 48 18 34 14 C39 5 39 -5 33 -14 Z'), '#a9b0b2', { w: 1.8, ink: '#262a2d', seed: 4, shade: 0.6 }); D.form(c, D.ell(34.6, 0, 4.4, 13.4), '#5b6064', { w: 1.2, ink: '#262a2d', seed: 5 }); D.gleam(c, [47, -10, 55, -5, 57, 2], 2.4, 0.75); }, 1.6);

  /* ---------- the big dishes, on boards with two handles ---------- */
  // a board to carry a dish on: w to each side
  const board = A.board = (c, w, y, sd = 2) => { under(c, 0, y + 7, w + 4, 11, 0.4); for (const s of [-1, 1]) line(c, [s * (w - 6), y - 2, s * (w + 10), y - 6, s * (w + 8), y + 6, s * (w - 6), y + 4], 5.4, INK, {}); for (const s of [-1, 1]) line(c, [s * (w - 6), y - 2, s * (w + 10), y - 6, s * (w + 8), y + 6, s * (w - 6), y + 4], 3, '#c59a62', {}); const P = D.d(`M${-w} ${y - 6} Q0 ${y - 13} ${w} ${y - 6} L${w - 3} ${y + 5} Q0 ${y + 13} ${-w + 3} ${y + 5} Z`); D.form(c, P, '#9a6b41', { w: 1.9, seed: sd, ang: 0, shade: 0.6 }); lines(c, [[-w + 6, y + 0.6, 0, y + 6, w - 6, y + 0.6]], 1, 'rgba(48,28,18,0.6)'); };
  pen('boar', [-130, -110, 140, 20], c => {
    board(c, 112, 4); for (let i = 0; i < 13; i++) leaf(c, -96 + i * 16.4, 3, -1.57 + (i - 6) * 0.13 + (i & 1 ? 0.3 : -0.3), 22, 6, ['#5f7a37', '#7e9a49', '#4c6631'][i % 3], i + 2);
    // hind leg, body, ham, fore leg
    D.form(c, D.d('M-78 -16 C-92 -14 -104 -20 -110 -30 L-104 -36 C-94 -28 -86 -30 -76 -30 Z'), '#8d4524', { w: 1.8, seed: 3 }); const B = D.d('M-86 -14 C-98 -50 -82 -78 -44 -86 C-8 -94 38 -90 62 -72 C80 -58 82 -28 68 -12 C40 -4 -50 -2 -86 -14 Z'); D.form(c, B, '#a4552a', { w: 2.4, seed: 5, ang: 0.1, shade: 0.75, mark: () => { Quill.dabs(c, [-90, -90, 170, 90], ['#d98a45', '#6b2d18', '#c06a32', '#e6a863'], 90, { size: [18, 50], ang: (x, y) => 0.1 + (y + 50) * 0.006, turn: 0.4, a: 0.46, seed: 6 }); const L = []; for (let i = 0; i < 9; i++) { L.push([-66 + i * 15, -84, -52 + i * 15, -54, -50 + i * 15, -26]); L.push([-40 + i * 13, -86, -58 + i * 13, -56, -74 + i * 13, -30]); } lines(c, L, 1.2, 'rgba(62,22,12,0.5)'); } });
    D.form(c, D.d('M-88 -20 C-94 -48 -74 -62 -54 -56 C-36 -50 -34 -24 -46 -10 C-62 -4 -82 -8 -88 -20 Z'), '#b2622f', { w: 2, seed: 7, shade: 0.6, mark: () => lines(c, [[-80, -40, -64, -48, -50, -42], [-82, -30, -66, -36, -46, -30]], 1.2, 'rgba(62,22,12,0.5)') }); D.gleam(c, [-34, -78, -8, -84, 20, -82], 5, 0.4); D.gleam(c, [-72, -48, -60, -52], 4, 0.4);
    // the head: bristles burnt short, an ear, tusks, an apple in its mouth
    D.form(c, D.d('M48 -74 C66 -84 88 -76 98 -58 C110 -54 120 -46 122 -36 C122 -26 110 -22 98 -20 C84 -10 60 -10 52 -22 C42 -38 40 -60 48 -74 Z'), '#9a4d28', { w: 2.2, seed: 8, shade: 0.7, mark: () => Quill.dabs(c, [44, -78, 78, 66], ['#cf8244', '#64291a'], 30, { size: [10, 26], ang: 0.5, a: 0.44, seed: 4 }) }); D.form(c, D.d('M54 -66 C46 -84 50 -98 62 -100 C74 -94 80 -80 76 -66 Z'), '#8a4122', { w: 1.8, seed: 9 }); line(c, [60, -70, 60, -84, 64, -92], 1.4, 'rgba(40,16,10,0.7)'); line(c, [80, -52, 86, -55, 93, -52], 2.2); lines(c, [[66, -40, 72, -34, 80, -32]], 1.3); D.form(c, D.ell(117, -36, 6, 9, 0.2), '#b8694a', { w: 1.7, seed: 3 }); for (const y of [-39, -33]) { c.fillStyle = INK; c.beginPath(); c.arc(118, y, 1.7, 0, 6.3); c.fill(); }
    D.form(c, D.tube([90, -20, 98, -32, 95, -44], u => 4 * (1 - u * 0.85)), '#efe4ca', { w: 1.4, seed: 4 }); at(c, 110, -14, 0.2, 0.86, () => FOOD.fd7(c)); for (const [x, y, s] of [[-22, -92, 0.6], [6, -95, 0.7], [32, -91, 0.6]]) { D.form(c, D.ell(x, y + 3, 9 * s, 7 * s), '#a32a30', { w: 1.2, seed: x + 40 }); leaf(c, x, y - 1, -0.8, 13 * s, 4 * s, '#5f7a37', 4); }
  }, 1.1);
  pen('kettle', [-120, -190, 120, 16], c => {
    under(c, 0, 6, 74, 10, 0.44); for (const x of [-52, 52]) D.form(c, D.tube([x, -16, x * 1.16, 5], 6), '#33373b', { w: 1.6, ink: '#17191b', seed: x + 60 }); line(c, [-86, -118, -52, -168, 0, -180, 52, -168, 86, -118], 9, '#1d2023', { a: 0, b: 0 }); line(c, [-86, -118, -52, -168, 0, -180, 52, -168, 86, -118], 5.4, '#7b8186', { a: 0, b: 0 });
    const P = D.d('M-88 -120 C-112 -60 -94 -12 -48 -4 C-20 1 20 1 48 -4 C94 -12 112 -60 88 -120 Z'); D.form(c, P, '#494d52', { w: 2.6, ink: '#17191b', seed: 5, ang: 1.5, shade: 0.75, mark: () => { Quill.dabs(c, [-104, -120, 208, 120], ['#73797d', '#24272b', '#7a4f36'], 60, { size: [16, 44], turn: 1.2, a: 0.4, seed: 3 }); const g = c.createLinearGradient(-10, 0, 100, 0); g.addColorStop(0, 'rgba(214,120,48,0)'); g.addColorStop(1, 'rgba(214,120,48,0.34)'); c.fillStyle = g; c.fillRect(-10, -120, 120, 120); } }); D.knot(c, -92, 92, -72, 9, 4.6, '#a97e45', { n: 9, ink: '#17191b' }); for (const y of [-90, -54]) line(c, [-98, y, 0, y + 13, 98, y], 2, '#a97e45', { a: 0, b: 0 }); D.gleam(c, [70, -96, 82, -70, 80, -44], 5, 0.42);
    for (const s of [-1, 1]) { Quill.ink(c, D.ell(s * 87, -116, 7, 7), 5, '#17191b', { even: true }); Quill.ink(c, D.ell(s * 87, -116, 7, 7), 2.6, '#8b9296', { even: true }); } D.form(c, D.ell(0, -120, 92, 20), '#6b7075', { w: 2.2, ink: '#17191b', seed: 6, ang: 0 }); const S = D.ell(0, -118, 78, 14.6); D.form(c, S, '#b26a2e', { w: 1.6, seed: 7, ang: 0, mark: () => Quill.dabs(c, [-78, -132, 156, 28], ['#e3a457', '#7c3f1c'], 22, { size: [16, 40], a: 0.5 }) });
    for (const [x, y, f, r, s] of [[-40, -124, 'fd6', 0.4, 0.44], [-10, -121, 'fd0', -0.6, 0.62], [28, -122, 'fd5', 0.2, 0.56], [54, -119, 'fd3', 0.3, 0.42]]) { c.save(); c.beginPath(); c.rect(-90, -160, 180, 160 - 117); c.clip(); at(c, x, y, r, s, () => FOOD[f](c)); c.restore(); } lines(c, [[-66, -116, -50, -113, -34, -115], [-24, -111, 0, -108, 18, -111], [40, -112, 56, -113, 66, -117]], 1.6, 'rgba(250,214,150,0.8)');
  }, 1.1);
  // a tower of almond rings, iced in zigzags, with little flags in it
  pen('cake', [-130, -220, 130, 16], c => {
    board(c, 112, 4); D.form(c, D.d('M-100 -4 Q0 -15 100 -4 L94 3 Q0 11 -94 3 Z'), '#efe6d2', { w: 1.4, seed: 4, ang: 0 }); const n = 13; let y = -5; for (let i = 0; i < n; i++) { const u = i / (n - 1), r = 92 - u * 74, h = 14.6 - u * 1.4, P = D.d(`M${-r} ${y - h * 0.5} C${-r} ${y - h * 1.05} ${-r * 0.7} ${y - h * 0.94} 0 ${y - h * 0.8} C${r * 0.7} ${y - h * 0.94} ${r} ${y - h * 1.05} ${r} ${y - h * 0.5} C${r} ${y + h * 0.36} ${r * 0.6} ${y + h * 0.5} 0 ${y + h * 0.58} C${-r * 0.6} ${y + h * 0.5} ${-r} ${y + h * 0.36} ${-r} ${y - h * 0.5} Z`);
      D.form(c, P, i & 1 ? '#c98f4c' : '#d6a15d', { w: 1.5, seed: i + 2, ang: 0, shade: 0.62 }); const Z1 = [], m = Math.max(3, Math.round(r / 5)); for (let j = 0; j <= m; j++) { const v = -1 + j / m * 2; Z1.push(v * r * 0.94, y + (j & 1 ? h * 0.38 : -h * 0.44) * (1 - v * v * 0.24) + (1 - v * v) * h * 0.06); } line(c, Z1, 3, '#7a5a3c', { smooth: false, a: 0, b: 0 }); line(c, Z1, 2, '#fbf5e6', { smooth: false, a: 0, b: 0 }); y -= h * 0.98; }
    const flag = (x, Y, r, a, b) => at(c, x, Y, r, 1, () => { line(c, [0, 0, 0, -26], 2, '#e6d3a4', { a: 0, b: 0 }); const F = D.d('M0 -26 L20 -24 L15 -18.6 L20 -13 L0 -14 Z'); D.form(c, F, a, { w: 1.1, seed: 3, shade: 0.3 }); lines(c, [[6, -25.4, 6, -14], [0, -20, 17, -19]], 2, b, { a: 0, b: 0 }); }); for (const [x, Y, r, k] of [[-74, -28, -0.6, 0], [-54, -72, -0.45, 1], [-36, -118, -0.35, 0], [72, -32, 0.55, 1], [54, -78, 0.4, 0], [36, -124, 0.3, 1]]) { if (x < 0) { c.save(); c.scale(-1, 1); flag(-x, Y, -r, k ? '#9c3b2e' : '#3f6b78', '#efe4ca'); c.restore(); } else flag(x, Y, r, k ? '#9c3b2e' : '#3f6b78', '#efe4ca'); }
    // on top a longship of sugar
    at(c, 0, y - 1, 0, 1, () => { D.form(c, D.d('M-19 -6 C-22 -12 -24 -14 -20 -17 C-17 -14 -15 -9 -11 -8 L11 -8 C15 -9 17 -14 20 -17 C24 -14 22 -12 19 -6 C12 4 -12 4 -19 -6 Z'), '#a4572e', { w: 1.4, seed: 3 }); line(c, [0, -8, 0, -29], 1.8, '#7b4a2a', { a: 0, b: 0 }); const S = D.d('M-11 -27 Q0 -29.6 11 -27 Q14 -20 11 -13 Q0 -15.6 -11 -13 Q-8 -20 -11 -27 Z'); D.form(c, S, '#f3e9d2', { w: 1.2, seed: 4, mark: () => lines(c, [[-6, -30, -6, -10], [0, -30, 0, -10], [6, -30, 6, -10]], 2.4, '#a43c30', { a: 0, b: 0 }) }); });
  }, 1.1);

  /* ---------- fire ---------- */
  // s = 1: 120 wide and 160 high. A candle's: its foot at x, y
  A.fire = (x, y, s, t, k = 0) => SeaPen.bare(() => SeaPen.blaze(x, y, 104 * s, 150 * s, t + k, x * 0.013));
  A.flame = (x, y, s, t) => Quill.bare(() => { const c = ctx, f = 0.86 + 0.1 * Math.sin(t * 11 + x) + 0.06 * Math.sin(t * 23 + x * 3), b = Math.sin(t * 5 + x) * 1.6 * s, tip = (w, h) => { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - w * 1.3, y - h * 0.1, x - w, y - h * 0.5, x + b, y - h); c.bezierCurveTo(x + w, y - h * 0.5, x + w * 1.3, y - h * 0.1, x, y); }; c.fillStyle = '#c8632a'; tip(5.2 * s, 21 * s * f); c.fill(); c.fillStyle = '#f2b04a'; tip(4 * s, 17 * s * f); c.fill(); c.fillStyle = '#fdf0c0'; tip(2.3 * s, 10.5 * s * f); c.fill(); });
  Object.assign(A, { line, lines, at, rgba, hot: () => 0 });
  return A;
})();

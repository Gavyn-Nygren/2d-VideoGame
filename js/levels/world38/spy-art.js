/* Pip & Bo - World 38 Operation Midnight: SPY.art, what the four levels share when they paint (Dec 2026, drawn by hand). Loads
   after noir.js (the pen kit). spy-rooms.js adds the rooms of Zero Tower to it, spy-people.js the guards and the duct robot.

     A.word(st, x, y, txt, col, size)  A.fx(st, x, y, fn)    effects at a spot of the level's world, through the lens
     A.prompt(st, id, x, y, what, str)                       a prompt over an agent
     A.noise(k, icon, flash, o)                              the slim alert meter under the clock
     A.pic(key, x, y, box, paint, k)                         Lens.pic for a painter that uses the kit: bare pen, own colours
     A.bare(paint)                                           the same painter, bare and in its own colours (for Lens._get)
     A.strips(key, h, len, w, paint, o)                      asks for all pieces of a strip ahead (for pictures() hooks)
     A.pics(list)                                            asks for pictures ahead: [[key, box, paint, k], ...] */
'use strict';

SPY.art = (() => {
  const A = {};
  // (Quill.pure: the colours of World 38 are mixed for this look already and are not toned once more)
  const pure = fn => c => { const was = Quill.pure; Quill.pure = true; c.lineCap = 'round'; try { fn(c); } finally { Quill.pure = was; } };
  A.bare = pure;
  A.pic = (key, x, y, box, paint, k = 1.6) => Lens.pic(key, x, y, box, pure(paint), k);
  A.strip = (key, x0, y0, h, len, w, paint, o) => Lens.strip(key, x0, y0, h, len, w, (c, a, b) => pure(g => paint(g, a, b))(c), o);
  // (every piece of a strip at once, as Lens.strip would ask for them)
  A.strips = (key, h, len, w, paint, o = {}) => { for (let i = 0; i * w < len; i++) Lens._get(key + '|' + i, [i * w, o.top || 0, i * w + w + 0.7, h], pure(c => paint(c, i * w, i * w + w)), o.k || 1.6); };
  A.pics = L => { for (const [key, box, paint, k] of L) A.pic(key, 0, 0, box, paint, k); };
  A.fx = (st, x, y, fn) => Lens.fx(x - (st.camX || 0), y - (st.camY || 0), fn);
  A.word = (st, x, y, txt, col = '#ffffff', size = 18) => A.fx(st, x, y, (X, Y) => FX.word(txt, X, Y, col, size));
  A.prompt = (st, id, x, y, what, str) => HUD.prompt(id, what, str, { at: [Lens.sx(x - (st.camX || 0)), Lens.sy(y - (st.camY || 0))] });
  A.noise = (k, icon, flash, o = {}) => {
    const big = hudBig() ? 1.3 : 1, w = 128 * big, h = 24 * big, y = o.y || 12, x = pill(W - HUD.right - 74 * big, y + 2, w, h, 'right'), a = x + 27 * big, b = w - 38 * big, col = k > 0.7 ? '#ff5a4a' : k > 0.4 ? '#ffb347' : '#8fe3b0', jx = flash && !reduceMotion ? Math.sin(G.clock * 60) * 1.4 : 0;
    ctx.save(); ctx.translate(x + 15 * big + jx, y + 2 + h / 2); ctx.scale(big, big); ctx.strokeStyle = ctx.fillStyle = flash ? '#ffffff' : col; ctx.lineWidth = 2; ctx.lineCap = 'round';
    if (icon === 'eye') { ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(0, -8, 8, 0); ctx.quadraticCurveTo(0, 8, -8, 0); ctx.stroke(); circle(0, 0, 2.6); ctx.fill(); } else if (icon === 'bell') { ctx.beginPath(); ctx.moveTo(-6, 4); ctx.quadraticCurveTo(-4, -8, 0, -8); ctx.quadraticCurveTo(4, -8, 6, 4); ctx.closePath(); ctx.fill(); circle(0, 6.4, 1.8); ctx.fill(); } else { ctx.beginPath(); ctx.moveTo(-6, -2.6); ctx.lineTo(-3, -2.6); ctx.lineTo(1, -6); ctx.lineTo(1, 6); ctx.lineTo(-3, 2.6); ctx.lineTo(-6, 2.6); ctx.closePath(); ctx.fill(); for (const q of [4, 7.4]) if (k > (q - 4) / 7) { ctx.beginPath(); ctx.arc(0, 0, q, -0.8, 0.8); ctx.stroke(); } } ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(a, y + 2 + h / 2 - 4 * big, b, 8 * big, 4 * big); ctx.fill(); if (k > 0.02) { ctx.fillStyle = col; rr(a, y + 2 + h / 2 - 4 * big, Math.max(8 * big, b * clamp(k, 0, 1)), 8 * big, 4 * big); ctx.fill(); }
  };
  return A;
})();

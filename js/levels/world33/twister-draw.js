/* Pip & Bo - 33-4 Twister Tag: how a round is drawn, by hand (Dec 2026). The rules are in twister-tag.js. What it puts together:
   twister-land.js (skies, land, crops, torn-up earth, the wall of the storm), twister-art.js with the pens of storm-things.js and
   storm-town.js (what can be picked up), funnel.js (the twisters), twister-places.js (each place's own trouble).
     TAG.ride(id, t, o)      Pip on the barn door, Bo in the bathtub, at (0, 0) of ctx. o: face, mood, tilt, stun, cheer, hero (a
                             preview's way to draw one)
     TAG.bolt(x, y, k)       lightning out of the clouds down to (x, y); k fades it
     TAG.extras()            all small pictures of this file, for the painters */
'use strict';

(() => {
  const M = MODES.twistertag, KIND = TAG.K, { TT, plan, bounds, wallK, opt, seat, falling, newRound } = TAG.R, TAU = Math.PI * 2, W0 = 1920, INK = GALE.INK, mix = GALE.mix;
  const rnd = (a, b) => a + Math.random() * (b - a), lin = (c, L, w, col, o) => Quill.lines(c, L, w, col, Object.assign({ a: 0, b: 0, wob: 0.15 }, o)), F = (c, P, col, o) => GALE.F(c, P, col, o), d = GALE.d, ell = GALE.ell, rect = GALE.rect, poly = GALE.poly;

  /* ---------- small pictures ---------- */
  const pic = {
    // the door of a barn, as a board to ride on: its cross, its hinges, seen from the edge that points at us
    door: () => GALE.sp('ttdoor', [38, 14, 38, 16], c => {
      const T = poly([-29, 0, 21, -6, 31, 3, -20, 10]); F(c, T, '#9c3a2c', { w: 1.7, ang: -0.1, seed: 4, shade: 0.3 }); lin(c, [[-22, 1.4, -13.5, 8.6], [-14, 0.4, -5, 7.8], [-6, -0.6, 4, 6.8], [2, -1.6, 13, 5.8], [11, -2.8, 22, 4.6]], 0.8, 'rgba(48,14,12,0.7)');
      const bar = q => { lin(c, [q], 3.4, INK); lin(c, [q], 2, '#eadfc4'); }; bar([-24.6, 2, 23.4, -3.8]); bar([-19.6, 7.6, 27.4, 1.2]); bar([-21, 3, 22, 0.4]); F(c, poly([-20, 10, 31, 3, 31.4, 6.4, -19.6, 13.6]), '#6e2a22', { w: 1.3, ang: -0.1 }); for (const x of [-15, 22]) { F(c, rect(x - 3, x < 0 ? 8.6 : 3.8, 7, 3), '#4c4a50', { w: 0.8 }); }
    }, 2),
    foam: () => GALE.sp('ttfoam', [28, 12, 28, 10], c => { for (const [x, y, r] of [[-19, 1, 3.6], [-14, -1.6, 4.4], [-8, 0, 3.8], [-3, -2.2, 3.2], [3, 0.4, 3.6], [8, -1.8, 4.4], [14, 0, 4], [19, 1, 3.2], [-11, 2, 3], [11, 2, 3]]) { const P = ell(x, y, r); Quill.fill(c, P, '#f4f1e6'); const H = Quill.cut(c, P); H.fillStyle = 'rgba(110,140,160,0.4)'; H.beginPath(); H.ellipse(x - r * 0.4, y + r * 0.7, r * 1.1, r * 0.6, 0.3, 0, 6.3); H.fill(); Quill.glue(H); Quill.ink(c, P, 0.8, rgbaOf('#4a5a6a', 0.75), { seed: Math.round(x) & 15 }); } }, 2),
    brolly: id => GALE.sp('ttbrolly' + id, [30, 72, 42, 6], c => {
      const col = ['#e2a83c', '#4f9a88'][id], cr = '#efe4cc'; lin(c, [[6, 0, 6, -52]], 3, INK); lin(c, [[6, 0, 6, -52]], 1.7, '#7a5232'); lin(c, [[6, 0, 6, 2, 9, 4, 11.4, 1]], 2.6, INK, { smooth: true }); lin(c, [[6, 0, 6, 2, 9, 4, 11.4, 1]], 1.4, '#a8743e', { smooth: true });
      const X = i => 6 + (i / 6 * 2 - 1) * 28, D = d(`M${X(0)} -42 Q-20 -64 6 -66 Q32 -64 ${X(6)} -42 ` + [5, 4, 3, 2, 1, 0].map(i => `Q${X(i + 0.5)} -47 ${X(i)} -42`).join(' ') + ' Z'); Quill.fill(c, D, col); for (const i of [1, 3, 5]) { const a = X(i), b = X(i + 1) > 6 && i === 5 ? X(6) : X(i + 1); Quill.fill(c, d(`M6 -66 Q${6 + (a - 6) * 0.86} -62 ${a} -42 Q${(a + b) / 2} -47 ${b} -42 Q${6 + (b - 6) * 0.86} -62 6 -66 Z`), cr); }
      const H = Quill.cut(c, D); H.fillStyle = 'rgba(48,26,44,0.3)'; H.beginPath(); H.ellipse(-16, -46, 19, 16, 0.5, 0, 6.3); H.fill(); H.fillStyle = 'rgba(255,248,224,0.4)'; H.beginPath(); H.ellipse(20, -59, 9, 4, 0.5, 0, 6.3); H.fill(); Quill.glue(H); lin(c, [1, 2, 3, 4, 5].map(i => [6, -66, 6 + (X(i) - 6) * 0.84, -58, X(i), -42]), 0.9, 'rgba(48,26,30,0.7)', { smooth: true }); Quill.ink(c, D, 1.6, INK, { seed: 3 }); lin(c, [[6, -66, 6, -71]], 2.4, INK);
    }, 2),
    // a gust along the ground: three strokes that run together
    ripple: k => GALE.sp('ttrip' + k, [46, 12, 46, 12], c => { const L = [[-40, 2, -14, -4, 12, -3, 38, 3], [-24, 7, -4, 3, 20, 6], [-8, -8, 10, -9, 26, -5]].slice(0, 3 - (k & 1)); lin(c, L.map(q => q.map((v, i) => v + (i & 1 ? 1.6 : 0))), 2.2, 'rgba(24,62,66,0.5)', { smooth: true, a: 0.6, b: 0.6 }); lin(c, L, 2, k === 2 ? '#cfe6cc' : '#e4f0da', { smooth: true, a: 0.7, b: 0.7 }); }, 1),
    // old Whiskers under the water, from above
    shade: () => GALE.sp('ttwhisk', [140, 60, 126, 60], c => { const P = d('M100 0 Q92 -30 44 -32 Q0 -34 -74 -8 L-124 -40 Q-108 -2 -126 36 L-74 8 Q0 34 44 32 Q92 30 100 0 Z'); c.save(); c.globalAlpha = 0.5; Quill.fill(c, P, '#10292e'); c.restore(); for (const s of [-1, 1]) { c.save(); c.globalAlpha = 0.42; Quill.fill(c, d(`M46 ${s * 28} Q30 ${s * 54} 4 ${s * 54} Q10 ${s * 38} 14 ${s * 28} Z`), '#10292e'); c.restore(); lin(c, [[94, s * 10, 112, s * 24, 106, s * 42], [88, s * 18, 98, s * 34, 88, s * 48]], 2.6, 'rgba(16,41,46,0.55)', { smooth: true, b: 0.6 }); } Quill.lines(c, [[60, -24, 0, -22, -66, -5]], 2, 'rgba(150,190,170,0.35)', { smooth: true, a: 0.5, b: 0.5 }); }, 1),
    flash: k => GALE.sp('ttbolt' + k, [160, 640, 190, 14], c => { GALE.bolt(c, [40, -60, 10][k], -636, 0, 4, k * 7 + 3, 5); }, 1),
    // the ground splits where it goes in
    pole: () => GALE.sp('ttpole', [14, 112, 14, 6], c => { GALE.foot(c, 0, 0, 10, 0.3); QB.beam(c, 0, 1, 0, -104, 6, '#7a5a3c', 5); F(c, rect(-7, -103, 14, 4), '#6a4a30', { w: 1 }); for (const s of [-1, 1]) F(c, ell(s * 5, -106, 2.4, 3), '#cfd8d0', { w: 0.8 }); }, 1.4),
    bulb: k => GALE.sp('ttbulb' + k, [8, 6, 8, 12], c => { lin(c, [[0, -4, 0, 0]], 2.4, INK); const P = d('M0 -1 Q5.6 1 4.4 5.6 Q3 9.4 0 9.6 Q-3 9.4 -4.4 5.6 Q-5.6 1 0 -1 Z'); Quill.fill(c, P, ['#ffe39a', '#f0a07a', '#b4dfc4', '#f2bcc8'][k]); c.fillStyle = '#fffbe6'; c.beginPath(); c.ellipse(1, 4.4, 1.8, 2.4, 0, 0, 6.3); c.fill(); Quill.ink(c, P, 0.9, INK, { seed: k }); }, 1.6),
    // the lamps of the crossing: k = 0 dark, 1 the left one, 2 the right one
    signal: k => GALE.sp('ttsignal' + k, [40, 98, 40, 6], c => {
      GALE.foot(c, -1, 0, 9, 0.3); QB.beam(c, 0, 1, 0, -74, 5, '#c9c2b4', 4); for (const y of [-10, -24]) lin(c, [[-2.6, y, 2.6, y]], 4, '#3a343a');
      for (const r of [-0.72, 0.72]) { c.save(); c.translate(0, -62); c.rotate(r); F(c, rect(-26, -5, 52, 10, 1), '#efe8d6', { w: 1.4, ang: 0 }); GALE.words(c, r < 0 ? 'RAIL' : 'ROAD', r < 0 ? -14 : 15, 0.6, 7.4, '#2a2024'); c.restore(); }
      F(c, rect(-19, -39, 38, 9, 3), '#2c2830', { w: 1.2, ang: 0 }); for (const s of [-1, 1]) { const lit = k === (s < 0 ? 1 : 2); F(c, ell(s * 12, -34.6, 8), '#26222a', { w: 1.2 }); const P = ell(s * 12, -34.6, 5.4); Quill.fill(c, P, lit ? '#ff6a44' : '#5c211c'); if (lit) { c.fillStyle = '#ffe3b4'; c.beginPath(); c.ellipse(s * 12 + 1, -35.6, 2.4, 2.4, 0, 0, 6.3); c.fill(); } Quill.ink(c, P, 1, INK, { seed: 2 }); lin(c, [[s * 12 - 7, -40, s * 12, -44, s * 12 + 7, -40]], 2, INK, { smooth: true }); }
    }, 1.4),
    rim: () => GALE.sp('ttrim', [122, 122, 122, 122], c => TAG.ferrisRim(c), 1.2), stand: () => GALE.sp('ttstand', [92, 18, 92, 136], c => TAG.ferrisStand(c), 1.2),
  };
  TAG.pic = pic;
  // the big wheel, whole or loose: its middle at (x, y), turned by rot; the cars hang straight down
  TAG.wheelAt = (x, y, rot, still) => {
    if (still) blitSprite(pic.stand(), x, y); GALE.put(pic.rim(), x, y, 1, rot); for (let i = 0; i < 10; i++) { const a = rot + i / 10 * TAU; TAG.draw('gondola', x + Math.cos(a) * 112, y + Math.sin(a) * 112 + 30, { v: i % 4, s: 0.86, air: true }); }
  };
  TAG.bolt = (x, y, k) => {
    const f = clamp(k * 3, 0, 1), top = Cam.y - 40, s = Math.max(0.4, (y - top) / 636), n = Math.floor(Math.abs(x) + Math.abs(y)) % 3; ctx.save(); ctx.globalAlpha *= f * (0.75 + 0.25 * Math.sin(k * 90)); GALE.put(pic.flash(n), x, y, s, 0, Math.min(1.5, s)); ctx.restore(); Lumen.lamp(x, y - 20, 380, '#cfe6ff', 1.4 * f);
  };

  /* ---------- the land ---------- */
  // Torn-up earth: painted into a picture of its own over the land, a piece for every step a twister takes
  const softEdge = () => softPuff('rgba(18,20,44,1)');
  function scars(st) {
    const k = Math.min(1.7, canvas.width / W), cv = st.scar || (st.scar = document.createElement('canvas')); if (st.scarOf !== st.round || cv.width !== Math.round(W0 * k)) { if (st.scarOf !== st.round) st.ploughed = []; st.scarOf = st.round; cv.width = Math.round(W0 * k); cv.height = Math.round(800 * k); st.marks.unshift(...st.ploughed); st.ploughed = []; st.scarLost = lostN; }
    if (st.scarLost !== lostN) { st.scarLost = lostN; st.marks.unshift(...st.ploughed); st.ploughed = []; } // (js/core.js: wiped, so the round's marks go on again)
    if (st.marks.length && !Quill.scouting) {
      const g = cv.getContext('2d'); while (st.marks.length) {
        const q = st.marks[0], [x, y, r, hot, a, len] = q, n = hash(Math.round(x), Math.round(y)) % 4, kind = hot ? 'burnt' : typeof st.place.earth === 'function' ? st.place.earth(x, y) : st.place.earth || 'earth', sp = TAG.gouge(kind, n); if (sp === Quill.none) break; st.marks.shift(); st.ploughed.push(q);
        const w = r * 1.5 * TAG.sc(y) / 54; g.setTransform(k, 0, 0, k, x * k, (y - 290) * k); g.scale(1, 0.62); g.rotate(a); g.scale(Math.max(0.5, len / 58), n & 1 ? w : -w); g.imageSmoothingEnabled = true; const s2 = _spriteScale * sp.k; g.drawImage(sp, -sp.px / s2, -sp.py / s2, sp.width / s2, sp.height / s2);
      }
    }
    if (st.ploughed && st.ploughed.length) ctx.drawImage(cv, 0, 290, W0, 800);
  }
  function backLand(st) {
    const i = TAG.places.indexOf(st.place), t = st.clock; TAG.sky(st.place, t); TAG.ground(i); scars(st);
    // cloud shadows sliding over
    ctx.save(); const sp = softEdge(); for (let j = 0; j < 5; j++) { const x = ((j * 520 + t * 34) % (W0 + 900)) - 450, y = 420 + (j * 173) % 560; ctx.globalAlpha = 0.16; ctx.drawImage(sp, x - 330, y - 100, 660, 200); } ctx.restore();
    if (st.place.under) st.place.under(st);
  }

  /* ---------- things ---------- */
  const visible = (x, y, m) => Cam.see(x, y - 40, m * Cam.z + 40);
  function drawItem(st, o) {
    const q = KIND[o.k], s = TAG.sc(o.y); if (!visible(o.x, o.y, q.w)) return; let rot = o.rot, y = o.y - o.z, dx = 0; const air = o.z > 4 || o.st === 'shot';
    if (air) { ctx.fillStyle = 'rgba(18,14,34,0.28)'; ctx.beginPath(); ctx.ellipse(o.x, o.y, q.w * 0.36 * s, q.w * 0.1 * s, 0, 0, TAU); ctx.fill(); }
    if (o.st === 'stand') { if (o.wob > 0) { dx = Math.sin(st.clock * 44 + o.wt * 9) * 2.6 * o.wob; rot += Math.sin(st.clock * 31 + o.wt) * 0.035 * o.wob; } if (o.run || o.hop === 1) { const g = Math.abs(Math.sin(st.clock * 13 + o.wt * 3)); y -= g * 7; rot += Math.sin(st.clock * 13 + o.wt * 3) * 0.09; } else if (q.wet) { y += Math.sin(st.clock * 2 + o.wt * 3) * 2; rot += Math.sin(st.clock * 1.6 + o.wt * 2) * 0.05; } }
    TAG.draw(o.k, o.x + dx, y, { v: o.v, s, rot, flip: o.flip, air });
    if (q.lamp && o.st === 'stand' && st.place.look.day < 0.9) Lumen.lamp(o.x, y + (q.lampY || -40) * s, 60 + q.w * 0.75, q.lamp, st.place.look.day < 0.7 ? 0.9 : 0.45);
  }
  // standing crops, a row at a time; the ones near a twister thrash about, and where one went there is stubble
  function pushCrops(st, push) {
    const V = Cam.view(), C2 = TAG.CELL; for (const c of st.crops) { if (c.x0 > V.x + V.w + 40 || c.x0 + c.cols * C2 < V.x - 40) continue; const hh = TAG.cropH(c.k); for (let j = 0; j < c.rows; j++) { const y = c.y0 + j * TAG.ROW; push(y, () => {
      const up = TAG.cropStrip(c.k, j % 3), low = TAG.cropStrip(c.k, j % 3, true), near = st.tw.filter(T => !T.eaten && Math.abs(T.y - y) < T.pull + 60), sway = Math.sin(st.clock * 1.7 + j * 0.6 + c.x0) * 2.5; let i = 0;
      const put = (sp, i, n, sk) => { if (sp === Quill.none) return; const k = _spriteScale * sp.k; ctx.save(); ctx.transform(1, 0, -sk, 1, c.x0 + i * C2, y); ctx.drawImage(sp, sp.px + (i % 8 * C2 - 3) * k, 0, (n * C2 + 6) * k, sp.height, -3, -sp.py / k, n * C2 + 6, sp.height / k); ctx.restore(); };
      while (i < c.cols) {
        const cut = c.cut[j * c.cols + i], x = c.x0 + i * C2, T = !cut && near.find(q => Math.abs(q.x - x - 15) < q.pull + 80);
        if (T) { const dx = T.x - x - 15, d = Math.hypot(dx, (T.y - y) * 1.3), f = clamp(1 - d / (T.pull + 90), 0, 1); put(up, i, 1, clamp(dx / 90, -1, 1) * f * 0.7 + Math.sin(st.clock * 26 + i * 1.7 + j) * 0.16 * f); i++; continue; }
        let n = 1; while (i % 8 + n < 8 && i + n < c.cols && c.cut[j * c.cols + i + n] === cut && (cut || !near.some(q => Math.abs(q.x - c.x0 - (i + n) * C2 - 15) < q.pull + 80))) n++;
        put(cut ? low : up, i, n, cut ? 0 : sway / hh); i += n;
      } }); } }
  }

  /* ---------- the twisters ---------- */
  const heldAt = (T, h, o) => { const e = h.lift * h.lift * (3 - 2 * h.lift), p = FUNNEL.at(h.hv * e, T.x, T.y, o.H, T.spin, o), q = KIND[h.k], R = Math.max(p.r + 10 + q.w * 0.16, 0) * e + h.rr * (1 - e); return { x: p.x + Math.cos(h.a) * R, y: p.y + Math.sin(h.a) * R * 0.32, front: Math.sin(h.a) > 0, s: (q.need >= 3 ? 0.56 : q.need === 2 ? 0.72 : 0.92) * o.s * (0.94 + 0.1 * Math.sin(h.a)) }; };
  // the wind over the ground, as far as it pulls: strokes that wind inwards. Red and thick while it can swallow the other one
  function gusts(T, hot, t) {
    const n = 13, L = [], dir = -1; for (let i = 0; i < n; i++) { const a = i / n * TAU + dir * t * (hot ? 2.4 : 1.3), r = T.pull * (0.97 + 0.05 * Math.sin(i * 5.3)), len = 0.3 + 0.08 * Math.sin(i * 3.7), q = []; for (let k = 0; k < 5; k++) { const u = k / 4, b = a + dir * len * u, R = r * (1.02 - u * 0.09); q.push(T.x + Math.cos(b) * R, T.y + Math.sin(b) * R * 0.62); } L.push(q); }
    const col = hot ? '#e2492e' : PCOL[T.id], al = hot ? 0.75 + 0.25 * Math.sin(t * 12) : 0.8, w = hot ? 5.4 : 3.8, o = { smooth: true, a: 0.5, b: 0.9, wob: 0 }; ctx.save(); ctx.globalAlpha *= al * 0.5; FLOOD.lines(L, w + 2.4, INK, o); ctx.globalAlpha = al; FLOOD.lines(L, w, col, o); ctx.restore();
  }
  // the ring round its foot fills as the dash gets ready
  function ring(T) {
    const k = clamp(1 - T.cd / TT.dashCd, 0, 1), arc = (u, n) => { const q = []; for (let i = 0; i <= n; i++) { const a = -1.57 + TAU * u * i / n; q.push(T.x + Math.cos(a) * T.r * 1.5, T.y + Math.sin(a) * T.r * 0.78); } return q; }, o = { smooth: true, a: 0, b: 0, wob: 0 };
    ctx.save(); ctx.globalAlpha *= 0.5; FLOOD.line(arc(1, 26), 7, INK, o); ctx.globalAlpha = 1; if (k > 0.04) FLOOD.line(arc(k, Math.max(4, Math.round(26 * k))), 4, T.cd <= 0 ? '#fff4d8' : PCOL[T.id], o); ctx.restore();
  }
  // flames that wind up a twister that has caught fire
  function flames(T, o, front, t) {
    for (let i = 0; i < 20; i++) { const v = (i * 0.137 + t * 0.3) % 1, a = i * 2.4 - t * 5.4, s = Math.sin(a); if (front !== s > 0) continue; const p = FUNNEL.at(v, T.x, T.y, o.H, T.spin, o), k = clamp(p.r / 34, 0.8, 2.1) * (0.75 + 0.35 * Math.sin(i * 3.1)) * Math.min(1, v * 6 + 0.4, (1 - v) * 5); if (k > 0.1) BLIZ.put('flame' + ((Math.floor(t * 10) + i) & 3), p.x + Math.cos(a) * (p.r + 5), p.y + s * p.r * 0.32 + 14 * k, { s: k, rot: Math.cos(a) * -0.24 }); }
  }
  function drawTwister(st, T) {
    const t = st.clock, o = opt(st, T), hotT = T.fire > 0, dust = T.wet ? 'rgba(206,226,226,0.95)' : hotT ? 'rgba(128,78,56,0.95)' : st.place.dust, A = plan(st, T.id), up = 1 - T.born, hot = A.prey && !st.end, show = !T.fade && T.born >= 1;
    if (T.eaten || T.fade >= 1) return;
    ctx.save(); ctx.fillStyle = 'rgba(14,12,30,0.34)'; ctx.beginPath(); ctx.ellipse(T.x, T.y + 4, T.r * 1.9 * o.s, T.r * 0.72 * o.s, 0, 0, TAU); ctx.fill();
    if (show) { gusts(T, hot, t); ring(T); }
    const y = T.y - up * 260, held = front => { for (const h of T.held) { const p = heldAt(T, h, o); if (p.front !== front) continue; TAG.draw(h.k, p.x, p.y + KIND[h.k].h * 0.5 * p.s, { v: h.v, s: p.s, rot: h.rot || 0.001, air: true }); } };
    const bits = { n: 14 + T.g * 6, kinds: hotT ? [3, 4, 2] : st.place.scraps, s: 1.1 + T.g * 0.1 }, B = Object.assign({}, o, bits), skirt = { col: dust, n: 11 + T.g };
    if (T.born >= 1) FUNNEL.skirt(T.x, T.y, T.r * 1.7 * o.s, t, skirt); FUNNEL.bits(T.x, y, o.H, T.spin, Object.assign({ front: false }, B)); held(false); if (hotT) flames(T, o, false, t);
    FUNNEL.draw(T.x, y, o.H, T.spin, Object.assign({}, o, { a: (0.97 - T.fade * 0.6) * (T.hurtT > 0 && Math.sin(t * 60) > 0 ? 0.7 : 1), mouth: true }));
    if (hotT) flames(T, o, true, t); if (T.born >= 1) FUNNEL.skirt(T.x, T.y, T.r * 1.7 * o.s, t, Object.assign({ front: true }, skirt)); FUNNEL.bits(T.x, y, o.H, T.spin, Object.assign({}, B, { front: true })); held(true);
    if (hotT) { if (!Quill.scouting && Math.random() < 0.3) FX.sparks(T.x + rnd(-1, 1) * T.r * 2, T.y - o.H * Math.random(), 1, '#ffb04a'); Lumen.lamp(T.x, T.y - o.H * 0.35, 330, '#ff8a3a', 0.95); }
    const dk = 1 - st.place.look.day; if (dk > 0.05 && !hotT) { Lumen.lamp(T.x + o.lean * 0.4, y - o.H * 0.55, o.H * 0.8, T.id ? '#a8c8ff' : '#ffc898', 0.12 + dk * 1.15); Lumen.lamp(o.lean + T.x, y - o.H - 20, 120, '#fff0d8', dk * 1.6); }
    if (T.fade < 0.2) rider(st, T, seat(st, T), y - T.y);
    ctx.restore();
    // its grade, on the ground in front of it
    if (show) { const yy = T.y + T.r * 0.75 + 17, z = 21 + T.g * 1.6 + 9 * Math.sin(T.pop * Math.PI); bigText('F' + T.g, T.x, yy, z, hot ? '#ffd24a' : PCOL[T.id], 1); }
  }

  /* ---------- who rides on them ---------- */
  function rider(st, T, q, dy = 0) {
    const end = st.end, won = end && end.w === T.id, A = plan(st, T.id), face = T.fx < -0.2 ? -1 : T.fx > 0.2 ? 1 : (T.id ? -1 : 1), s = 1.75 * q.s, tilt = clamp(T.vx / 900, -0.4, 0.4);
    const mood = won ? 'happy' : T.stun > 0 ? undefined : A.drag > 0 || A.threat && A.dist < 420 ? 'scared' : A.prey ? 'fierce' : T.hurtT > 0 ? 'wow' : T.pop > 0 ? 'wow' : T.dash > 0 ? 'fierce' : 'happy';
    ctx.save(); ctx.translate(q.x, q.y + dy); ctx.scale(s, s); ctx.rotate(tilt * 0.6 + Math.sin(st.clock * 3.4 + T.id) * 0.05);
    ride(T.id, st.clock, { face, mood, tilt: -tilt * 0.5, stun: T.stun > 0 ? 1 : 0, vx: T.vx * 0.5, cheer: won, point: T.dash > 0 });
    ctx.restore();
  }
  const NOIN = { left: false, right: false, jump: false, down: false, up: false, act: false };
  function ride(id, t, o = {}) {
    const h = o.hero || ((x, y, e) => heroDraw(Object.assign({ id, x: x - PW / 2, y: y - PH, w: PW, h: PH, vx: 0, vy: 0, face: o.face || 1, grounded: true, alive: true, sx: 1, sy: 1, stun: o.stun || 0, noShade: true, mood: o.mood, tilt: o.tilt || 0, stompSafe: 0, input: NOIN }, e)));
    if (id === 0) { GALE.put(pic.door(), 0, 0, 1, 0.04 * Math.sin(t * 5)); h(0, 3, { hands: o.cheer ? null : [[-17, -13 + Math.sin(t * 6) * 3], [17, -15 - Math.sin(t * 6) * 3]], pose: o.cheer ? 'cheer' : undefined }); }
    else {
      h(0, 0, { pose: o.cheer ? 'cheer' : 'sit', hands: o.cheer ? null : [[-17, -8], [17, -8]] }); ctx.save(); ctx.translate(0, 7); ctx.scale(0.94, 0.8); TAG.draw('bath', 0, 0, { air: true }); ctx.restore(); GALE.put(pic.foam(), 0, -12.6 + Math.sin(t * 4) * 0.5, 0.92);
      if (!o.cheer) for (const s of [-1, 1]) { const q = FLOOD.line, S = HERO_SKIN[1]; for (let i = 0; i < 3; i++) q([s * 17 + (i - 1) * 2.3, -13.6, s * 17 + (i - 1) * 2.5, -9.4], 3.2, INK, { a: 0, b: 0, wob: 0 }); for (let i = 0; i < 3; i++) q([s * 17 + (i - 1) * 2.3, -13.6, s * 17 + (i - 1) * 2.5, -9.6], 2, S.mid, { a: 0, b: 0, wob: 0 }); }
    }
  }
  TAG.ride = ride;
  function loser(st) {
    const e = st.end; if (!e || e.w < 0) return; const u = e.t, s = 1.6; if (e.why === 'time') { st.tw[1 - e.w].fade = clamp(u / 0.9, 0, 1); if (u < 0.18) return; } const { x, y, rot, brolly, L } = falling(st);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (rot) { ctx.translate(0, -13); ctx.rotate(rot); ctx.translate(0, 13); }
    if (brolly) { ctx.rotate(Math.sin(u * 5) * 0.14); GALE.put(pic.brolly(L.id), 1, -11); }
    heroDraw({ id: L.id, x: -PW / 2, y: -PH, w: PW, h: PH, vx: 0, vy: brolly ? 60 : 500, face: 1, grounded: !brolly && !rot, alive: true, sx: 1, sy: 1, stun: rot ? 1 : 0, noShade: true, mood: brolly ? 'sad' : undefined, hands: brolly ? [null, [7, -18]] : null, stompSafe: 0, input: NOIN }); ctx.restore();
  }

  /* ---------- in front of it all ---------- */
  // the storm's wall: churning cloud that closes in from every side
  function storm(st, V) {
    const t = st.clock, k = wallK(st); if (k <= 0) return; const i = TAG.places.indexOf(st.place), [, dark, mid] = TAG.skyPal(i), B = bounds(st), D = hexOf(mix(dark, mid, 0.4)), fade = Math.min(1, k * 8), e = 60;
    const g = (x0, y0, x1, y1, x, y, w, h) => { if (w <= 0 || h <= 0) return; const q = ctx.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, D); q.addColorStop(0.62, rgbaOf(D, 0.9)); q.addColorStop(1, rgbaOf(D, 0)); ctx.fillStyle = q; ctx.fillRect(x, y, w, h); };
    ctx.save(); ctx.globalAlpha = fade; g(B.x0 - 260, 0, B.x0 + e, 0, 0, -270, B.x0 + e, 1350); g(B.x1 + 260, 0, B.x1 - e, 0, B.x1 - e, -270, W0 - B.x1 + e, 1350); g(0, B.y1 + 170, 0, B.y1 + 10, B.x0 - 50, B.y1 + 10, B.x1 - B.x0 + 100, 1070 - B.y1);
    if (!reduceMotion) for (const s2 of [0, 1]) { const q = Math.sin(t * 2.3 + s2 * 4) * Math.sin(t * 7.1 + s2); if (q > 0.72) Lumen.lamp(s2 ? B.x1 + 120 : B.x0 - 120, 420 + 420 * (0.5 + 0.5 * Math.sin(t * 0.9 + s2 * 2)), 330, '#cfe0ff', (q - 0.72) * 5); }
    const lump = (x, y, r, n) => { if (x < V.x - 230 || x > V.x + V.w + 230 || y > V.y + V.h + 160) return; GALE.put(TAG.wall(i, n % 4), x, y, r / 112, 0.12 * Math.sin(t * 1.3 + n * 2.1), r / 112 * (n & 1 ? -1 : 1)); };
    for (const deep of [1, 0]) for (const s of [0, 1]) for (let j = 0; j < 8; j++) { const n = j + deep * 8 + s * 16, y = -160 + (((j + deep * 0.5) * 160 + t * (deep ? 60 : 96) * (s ? 1 : -1)) % 1280 + 1280) % 1280, r = 112 + 30 * Math.sin(n * 3.1 + t * 0.6); lump((s ? B.x1 + 96 : B.x0 - 96) + (s ? 1 : -1) * (deep * 118 + (n * 53) % 54) + Math.sin(t * 2 + n) * 12, y, r * (1 + deep * 0.24), n); }
    { const w = B.x1 - B.x0 + 240, m = Math.ceil(w / 170); for (let j = 0; j < m; j++) lump(B.x0 - 120 + (j * 170 + t * 90) % w, B.y1 + 104 + (j * 31) % 34, 108 + 16 * Math.sin(j * 2.3 + t), j + 3); } ctx.restore();
  }
  function rain(st, V) {
    const n = Math.round(150 * st.place.rain), t = st.clock; if (!n) return; const c = Quill.raw(ctx); c.save(); c.lineCap = 'round'; for (const [near, w, col] of [[0, 1.2, 'rgba(206,222,226,0.3)'], [1, 2, 'rgba(228,238,236,0.42)']]) { c.strokeStyle = col; c.lineWidth = w / Cam.z; c.beginPath(); for (let i = near; i < n; i += near ? 3 : 1) { const v = (near ? 1.3 : 0.8) + (i * 0.618 % 1) * 0.5, x = V.x + (((i * 0.7549 % 1 * V.w - t * 420 * v) % V.w) + V.w) % V.w, y = V.y + ((i * 0.5698 % 1 * V.h + t * 1250 * v) % V.h), l = near ? 38 : 26; c.moveTo(x, y); c.lineTo(x - l * 0.33 * v, y + l * v); } c.stroke(); } c.restore();
  }
  // straw, leaves and paper carried across on the wind
  function straw(st, V) { const t = st.clock, K = st.place.scraps; for (let i = 0; i < 20; i++) { const v = 0.7 + (i % 6) * 0.13, x = V.x + ((i * 211 + t * 360 * v) % (V.w + 120)) - 60, y = V.y + ((i * 149 + Math.sin(t * 1.4 + i) * 40) % V.h + V.h) % V.h, z = (0.36 + (i % 4) * 0.12) / Math.max(0.7, Cam.z); GALE.put(GALE.scrap(K[i % K.length]), x, y, z, t * 5 * v + i, z * Math.cos(t * 4 * v + i * 2)); } }

  // everything a place shows in the course of a round
  TAG.extras = i => {
    const pl = TAG.places[i], kinds = new Set(); const add = (k, v = 0) => { if (kinds.has(k + v)) return; kinds.add(k + v); for (const air of [false, true]) TAG.sprite(k, v % KIND[k].v, air); (KIND[k].into || []).forEach((q, n) => add(q, n)); };
    for (const [k, , , v] of pl.stuff.concat(pl.mid, pl.late || [])) add(k, v || 0); add('plank'); add('tin'); add('bath'); for (const [k] of pl.crops) for (let v = 0; v < 3; v++) for (const c of [false, true]) TAG.cropStrip(k, v, c);
    FUNNEL.ready('pip'); FUNNEL.ready('bo'); for (const c of [pl.dust, 'rgba(206,226,226,0.95)', 'rgba(128,78,56,0.95)']) { if (c !== pl.dust && !(c[5] === '2' ? pl.water : pl.fuel)) continue; for (let n = 0; n < 5; n++) GALE.puff(n, GALE.dust(c)); }
    for (const k of pl.scraps.concat(pl.fuel ? [2, 3, 4] : [])) GALE.scrap(k); for (let v = 0; v < 4; v++) { TAG.wall(i, v); for (const g of pl.earths || ['earth']) TAG.gouge(g, v); if (pl.fuel) { TAG.gouge('burnt', v); BLIZ.sprite('flame' + v); } }
    pic.door(); pic.foam(); pic.brolly(0); pic.brolly(1); GALE.softs([pl.dust, 'rgba(240,234,220,0.5)', 'rgba(90,80,96,0.75)', 'rgba(208,160,112,0.9)']); if (pl.pics) pl.pics();
  };

  Object.assign(M, {
    backdrop() { const i = Math.max(0, TAG.places.indexOf(G.mst.place)); ctx.fillStyle = TAG.skyPal(i)[2]; ctx.fillRect(0, 0, W, H); return true; },
    softOf(q, u) { GALE.soft(q, u); },
    back() { if (G.mst.tw) backLand(G.mst); },
    draw() {
      const st = G.mst; if (!st.tw) return; const list = [], push = (y, f) => list.push([y, f]);
      for (const o of st.items) push(o.st === 'fly' ? o.y + 2 : o.y, () => drawItem(st, o)); for (const o of st.shots) push(o.y, () => drawItem(st, o)); pushCrops(st, push); if (st.place.things) st.place.things(st, push); for (const T of st.tw) push(T.y, () => drawTwister(st, T));
      list.sort((a, b) => a[0] - b[0]); for (const q of list) q[1](); if (st.place.over) st.place.over(st); loser(st);
    },
    drawTop() {
      const st = G.mst; if (!st.tw) return; const V = Cam.view(); storm(st, V); rain(st, V); straw(st, V); if (Quill.scouting) return;
      if (!(st.bz > 0) && Math.random() < 0.004) { st.bz = 0.3; Lumen.flash('#dce8ff', 0.16); Sfx.play('ttFar'); } else if (st.bz > 0) st.bz -= 0.016;
    },
    // for the background painters: every round is another place. They paint a round's place while the one before it is played, and what no
    // later round shows is let go (js/painters.js)
    pictureRoom() { const st = G.mst; return st && st.round ? Math.min(st.round, TAG.places.length) - 1 : 0; },
    pictures() {
      if (!Painters.on) return; const st = G.mst, cam = [Cam.x, Cam.y, Cam.z], zz = Cam.cfg.min;
      for (let n = 1; n <= TAG.places.length; n++) { newRound(st, n, { wins: [0, 0] }); const i = n - 1; TAG.backs(i); TAG.extras(i); Cam.z = zz; for (const x of [0, 960]) { Cam.x = x; Cam.y = -170; for (const h of ['back', 'draw', 'drawTop']) { ctx.save(); try { this[h](); } catch (e) { console.warn('painter: 33-4 ' + h + ': ' + e.message); } ctx.restore(); } } }
      newRound(st, 1, { wins: [0, 0] }); [Cam.x, Cam.y, Cam.z] = cam;
    },
    hud() {
      const st = G.mst; if (!st.tw || !G.match) return; const z = hudBig() ? 1.25 : 1, on = G.match.phase === 'live';
      for (const T of st.tw) {
        const w = 176 * z, h = 40 * z, x = T.id ? W - 14 - w : 14, y = H - 12 - h, a = TT.GR[T.g], b = TT.GR[T.g + 1], k = T.g > 4 ? 1 : clamp((T.sm - a) / (b - a), 0, 1);
        ctx.fillStyle = 'rgba(20,22,28,0.72)'; rr(x, y, w, h, h / 2); ctx.fill(); ctx.strokeStyle = PCOL[T.id]; ctx.lineWidth = 2; rr(x, y, w, h, h / 2); ctx.stroke();
        text('F' + T.g, x + 28 * z, y + h / 2 + 1, (22 + 8 * Math.sin(T.pop * Math.PI)) * z, PCOL[T.id], 'center'); ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(x + 52 * z, y + 12 * z, 108 * z, 9 * z, 4.5 * z); ctx.fill(); ctx.fillStyle = T.g > 4 ? C.gold : PCOL[T.id]; if (k > 0.04) { rr(x + 52 * z, y + 12 * z, 108 * z * k, 9 * z, 4.5 * z); ctx.fill(); }
        const c = clamp(1 - T.cd / TT.dashCd, 0, 1); ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(x + 52 * z, y + 26 * z, 108 * z, 4 * z, 2 * z); ctx.fill(); ctx.fillStyle = c >= 1 ? '#ffffff' : 'rgba(255,255,255,0.5)'; rr(x + 52 * z, y + 26 * z, Math.max(4, 108 * z * c), 4 * z, 2 * z); ctx.fill();
        if (!on || STORMCHASE.quiet(T.id) || T.eaten || st.end) continue; const A = plan(st, T.id), q = seat(st, T), at = [q.x, q.y - 60 * q.s];
        if (A.drag > 0 && A.ready) HUD.prompt(T.id, 'act', 'Get out!', { at, flip: 96 * q.s }); else if (A.aimed && A.ready && (st.round <= 2 || T.held.some(o => o.m > 6))) HUD.prompt(T.id, 'act', 'Throw', { at, flip: 96 * q.s }); else if (st.round === 1 && st.t < 6 && st.t > 1.5) HUD.prompt(T.id, ['left', 'right'], 'Go', { at, flip: 96 * q.s });
        if (A.prey && A.dist < 700) { const B = st.tw[1 - T.id], q = seat(st, B), y = q.y - 66 * q.s; HUD.point(B.x, Cam.sy(y) < 132 * z ? B.y - (B.y - q.y) * 0.42 : y, { id: T.id, text: 'Swallow!' }); } // (near the top of the picture it hangs in front of the funnel, clear of the clock)
      }
    },
  });
})();

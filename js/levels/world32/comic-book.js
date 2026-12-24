/* Pip & Bo - World 32 Superhero City: the levels are pages of a comic (Dec 2026).

   A level's parts are the panels of one comic page. The level opens on the empty page and the view dives into the first panel.
   When a part is done the view pulls back out of the panel, with the last moment you played printed in it, slides over to the
   next one while that is being inked, and dives in. After the last part the whole page shows, THE END, behind the results.
   (Pictures only: the rules wait on a clock of their own, so the bot tests play the same with nothing drawn.)

     K.book.open(st)       in setup: a new page, dive into panel 1 (call it last: it shortens the intro)
     K.book.turning(st, dt)  first thing of every tick: runs the turn; true while it lasts (the rules wait)
     K.book.next(st)       a part is over: takes the picture, then loads the next room (nextRoom) and dives into its panel
     K.book.grab()         in printPage, after K.page(): takes the pictures it needs
     K.book.draw(st)       in the hud hook, last of all
     K.book.end(st)        with levelClear(): the whole page behind the results
   The panels' captions are the rooms' `narr`; the page's title is the level's name. K.book is for levels with 2 to 6 rooms. */
'use strict';

(() => {
  const K = HEROCITY, INK = K.INK, Q = 0.44, PNW = W * Q, PNH = H * Q, GAP = 26, MX = (W - PNW * 2 - GAP) / 2, TOP = 84;
  const TURN = 2.3, OPEN = 1.5;
  let B = null; // the page: { lv, n, shots, k (panel we are in), from, t, dur, want, hold, end }
  const spot = k => ({ x: MX + (k % 2) * (PNW + GAP), y: TOP + Math.floor(k / 2) * (PNH + GAP) });
  const pageH = n => TOP + Math.ceil(n / 2) * (PNH + GAP) + 12;
  const rooms = () => LEVELS[G.levelIndex].rooms || [LEVELS[G.levelIndex]];
  const inPanel = k => { const p = spot(k); return { x: p.x + PNW / 2, y: p.y + PNH / 2, z: 1 / Q }; };
  const whole = n => ({ x: W / 2, y: pageH(n) / 2, z: Math.min(0.94, 526 / pageH(n)) });
  const mix = (a, b, u) => { const e = u * u * (3 - 2 * u), z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * e), w = Math.abs(1 / b.z - 1 / a.z) < 1e-6 ? e : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z); return { x: a.x + (b.x - a.x) * w, y: a.y + (b.y - a.y) * w, z }; };
  function shoot(k) {
    const c = B.shots[k] || (B.shots[k] = document.createElement('canvas')); c.width = 800; c.height = 450;
    c.getContext('2d').drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, 800, 450);
  }
  // (the photos of the panels are gone too: the one we are in is taken again, the others stay unprinted)
  LOST.push(() => { if (B) { B.shots = []; if (B.want < 0) B.want = B.k; } });
  K.book = {
    open() {
      B = { lv: G.levelIndex, n: rooms().length, shots: [], k: 0, from: -1, t: 0, dur: OPEN, want: 0, hold: 0, end: 0 };
      G.introQuick = true; if (G.introT > 0) G.introT = Math.max(G.introT, OPEN);
      G.mst.arriveT = 1; // (no name tags over the page)
    },
    turning(st, dt) {
      if (!B || B.lv !== G.levelIndex) return false;
      if (B.hold > 0) { if ((B.hold -= dt) <= 0) { const k = B.k; nextRoom(); B.from = k; B.k = k + 1; B.t = 0; B.dur = TURN; B.want = B.k; G.introT = TURN; G.introQuick = true; G.mst.arriveT = 1; Sfx.play('cityWhoosh', 0.7); } return true; }
      if (G.introT > 0 && !G.introQuick) { G.introQuick = true; if (B.from < 0) G.introT = Math.min(G.introT, OPEN); }
      if (B.t < B.dur) { B.t += dt; if (B.from >= 0 && B.t >= 0.95 && B.t - dt < 0.95) Sfx.play('cityPop', 0.7); if (B.t >= B.dur) { G.mst.arriveT = 0; return false; } return true; }
      return false;
    },
    busy() { return !!B && B.lv === G.levelIndex && (B.t < B.dur || B.hold > 0); },
    next() { if (B && B.hold <= 0) { B.want = B.k; B.hold = 0.06; } },
    grab() { if (B && B.want >= 0) { shoot(B.want); B.want = -1; } },
    end() { if (B) { B.want = B.k; B.end = G.clock; } },
    draw() {
      if (!B || B.lv !== G.levelIndex) return;
      if (B.end) { if (G.mode === 'play' || !B.shots[B.k]) return; const u = clamp((G.clock - B.end) / 0.9, 0, 1); page(mix(inPanel(B.k), whole(B.n), u), 1, u); return; }
      if (B.t >= B.dur || G.mode === 'ready' && B.from < 0 && !B.t) { if (G.mode !== 'ready') return; }
      const a = B.from < 0 ? whole(B.n) : inPanel(B.from), b = inPanel(B.k), m = whole(B.n), t = B.t;
      if (B.from < 0) { page(mix(m, b, clamp((t - 0.45) / (OPEN - 0.5), 0, 1)), clamp((t - 0.1) / 0.5, 0, 1), 0); }
      else page(t < 1.1 ? mix(a, m, clamp(t / 0.8, 0, 1)) : mix(m, b, clamp((t - 1.3) / (TURN - 1.35), 0, 1)), clamp((t - 0.75) / 0.5, 0, 1), 0);
    },
  };
  // the page through the camera v; ink 0..1: how far the panel we go to is coloured in; fin 0..1: THE END
  function page(v, ink, fin) {
    const n = B.n, ph = pageH(n), def = LEVELS[G.levelIndex], rs = rooms(), t = G.clock;
    ctx.save();
    // the desk under the page: a comic sunburst
    ctx.fillStyle = '#1c3fa8'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.05); ctx.fillStyle = '#2e5fd8'; ctx.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.1) * 700, Math.sin(a - 0.1) * 700); ctx.lineTo(Math.cos(a + 0.1) * 700, Math.sin(a + 0.1) * 700); } ctx.fill(); ctx.restore();
    ctx.translate(W / 2, H / 2); ctx.scale(v.z, v.z); ctx.translate(-v.x, -v.y);
    ctx.fillStyle = 'rgba(10,10,30,0.55)'; ctx.fillRect(12, 12, W, ph); ctx.fillStyle = '#efe3c4'; ctx.fillRect(5, 5, W, ph); ctx.fillStyle = K.PAPER; ctx.fillRect(0, 0, W, ph);
    // the masthead
    K.inkRect(MX, 16, W - MX * 2, 52, '#e8222e', 3); K.dotFadeX(16, 68, W * 0.45, W - MX, '#ff8a2a', 9, 0.7);
    K.word(def.name + '!', MX + 18, 44, 38, '#ffe14a', { align: 'left', lw: 6, shadow: 3 });
    K.box(W - MX - 172, 25, 158, 34, '#ffe14a', { sh: 3 }); K.word('Superhero City ' + levelCode(G.levelIndex), W - MX - 93, 43, 17, INK, { lw: 0 });
    for (let k = 0; k < n; k++) {
      const p = spot(k), done = B.shots[k] && (k !== B.k || ink > 0), cur = k === B.k;
      ctx.fillStyle = INK; ctx.fillRect(p.x - 4, p.y - 4, PNW + 8, PNH + 8); ctx.fillStyle = '#fffdf4'; ctx.fillRect(p.x, p.y, PNW, PNH);
      if (!done || (cur && ink < 1)) sketch(p.x, p.y, k);
      if (done) { ctx.save(); ctx.beginPath(); if (cur && ink < 1) { const w = (PNW + 60) * ink; ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + w, p.y); ctx.lineTo(p.x + w - 60, p.y + PNH); ctx.lineTo(p.x, p.y + PNH); } else ctx.rect(p.x, p.y, PNW, PNH); ctx.clip(); ctx.drawImage(B.shots[k], p.x, p.y, PNW, PNH); ctx.restore(); }
      // the caption: hidden while the view is right inside the panel (the level has its own there)
      const a = clamp((1.75 - v.z) / 0.4, 0, 1); if (a > 0) {
        ctx.globalAlpha = a; const s = String(rs[k].narr || rs[k].title || def.name).toUpperCase(); ctx.font = K.body(12, true); const w = ctx.measureText(s).width + 20;
        if (k <= B.k || done) { K.box(p.x + 8, p.y + PNH - 30, Math.min(w, PNW - 16), 22, '#fff3a8', { sh: 2, lw: 2 }); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(s, p.x + 18, p.y + PNH - 18, PNW - 36); }
        K.box(p.x + 8, p.y + 8, 28, 26, '#ffe14a', { sh: 2, lw: 2 }); K.word(String(k + 1), p.x + 22, p.y + 22, 19, INK, { lw: 0 }); ctx.globalAlpha = 1;
      }
    }
    if (fin > 0) { const s = clamp((fin - 0.6) / 0.3, 0, 1); if (s > 0) { ctx.save(); ctx.translate(W / 2, TOP + PNH + GAP / 2); ctx.scale(s * (1 + 0.03 * Math.sin(t * 5)), s); K.burst(0, 0, 'The end!', 2.1, -0.07); ctx.restore(); } }
    ctx.restore();
  }
  // a panel not drawn yet: blue pencil lines
  function sketch(x, y, k) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, PNW, PNH); ctx.clip(); ctx.translate(x, y); ctx.strokeStyle = 'rgba(70,130,230,0.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
    const r = i => K.hash(k * 31 + i), hx = PNW * (0.3 + r(1) * 0.4), hy = PNH * (0.34 + r(2) * 0.2);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + r(3); ctx.moveTo(hx + Math.cos(a) * 30, hy + Math.sin(a) * 30); ctx.lineTo(hx + Math.cos(a) * 460, hy + Math.sin(a) * 460); }
    for (let i = 0; i < 6; i++) { const bx = i * 76 + r(i + 5) * 20 - 10, bh = 40 + r(i + 9) * 90; ctx.rect(bx, PNH * 0.8 - bh, 52, bh); }
    ctx.moveTo(0, PNH * 0.8); ctx.lineTo(PNW, PNH * 0.8);
    for (const [px, s] of [[PNW * 0.38, 1], [PNW * 0.56, 1.05]]) { ctx.rect(px, PNH * 0.8 - 44 * s, 34 * s, 44 * s); ctx.moveTo(px + 14 * s, PNH * 0.8 - 28 * s); ctx.arc(px + 11 * s, PNH * 0.8 - 28 * s, 4, 0, 7); ctx.moveTo(px + 28 * s, PNH * 0.8 - 28 * s); ctx.arc(px + 24 * s, PNH * 0.8 - 28 * s, 4, 0, 7); }
    ctx.stroke(); K.word('?', PNW * 0.84, PNH * 0.32, 74, 'rgba(70,130,230,0.5)', { lw: 0, rot: 0.1 }); ctx.restore();
  }
})();

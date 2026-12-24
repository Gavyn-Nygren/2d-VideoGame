/* Pip & Bo - World 32, 32-4 Power Punch Showdown: the scoreboard and the cards between the rounds, printed like the rest of
   the page (Dec 2026, the redraw). They stand in for the engine's dark pills (def.ownMatchHUD, the matchCard hook in render.js).

     HEROCITY.punchArt.board(m)       the scoreboard, top centre: a plate with the rounds won for each hero, the clock between them
     HEROCITY.punchArt.card(m, st)    the fight bill before a round, 3-2-1, GO! and the picture that ends a round */
'use strict';

(() => {
  const K = HEROCITY, R = K.punchArt, I = INKER, TAU = Math.PI * 2, INK = K.INK, cl = (v, a = 0, b = 1) => clamp(v, a, b), GOLD = '#f3c64c';
  const back = t => { const c = 1.7; t = cl(t) - 1; return 1 + (c + 1) * t * t * t + c * t * t; }, out = t => 1 - Math.pow(1 - cl(t), 3);
  const poly = pts => () => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };

  // a star for a round won: a bright one, or its empty place on the plate
  function star(x, y, r, on, pop) {
    if (!on) { K.star(x, y, r * 0.86, r * 0.4, -0.31); ctx.fillStyle = 'rgba(21,17,27,0.42)'; ctx.fill(); return; }
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + 0.6 * pop, 1 + 0.6 * pop); ctx.rotate(pop * 0.5);
    K.star(1.2, 1.6, r * 1.12, r * 0.5, -0.31); ctx.fillStyle = INK; ctx.fill(); K.star(0, 0, r, r * 0.45, -0.31); K.inkFill(GOLD, 1.5); ctx.restore();
  }

  R.board = m => {
    const big = hudBig(), z = big ? 1.25 : 1, pw = 138, ph = 30, cw = 39, y0 = 11, cy = y0 + ph / 2;
    ctx.save(); ctx.translate(W / 2, 0); ctx.scale(z, z);
    const pop = k => (m.end && m.end.winner === k && (m.phase === 'end' || m.phase === 'over') ? Math.max(0, Math.sin(Math.min(1, m.t / 0.6) * Math.PI)) : 0);
    for (const k of [0, 1]) {
      const d = k ? 1 : -1, x = v => d * v, plate = o => poly([[x(cw - 8), y0 + o], [x(cw + pw + 8), y0 + o], [x(cw + pw - 6), y0 + ph + o], [x(cw - 8), y0 + ph + o]]);
      ctx.save(); ctx.translate(3, 4); plate(0)(); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
      plate(0)(); K.inkFill(K.PLATE[k], 2.6); ctx.save(); plate(0)(); ctx.clip(); ctx.fillStyle = 'rgba(255,248,230,0.2)'; ctx.fillRect(-W, y0, W * 2, 4); K.dotFade(-cw - pw - 10, cw + pw + 10, y0 + 10, y0 + ph + 4, 'rgba(21,17,27,0.34)', 4.5, 0.62); ctx.restore();
      plate(0)(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
      K.word(NAMES[k], x(cw + pw - 18), cy + 1, 21, '#fff8e6', { align: k ? 'right' : 'left', lw: 4 });
      for (let i = 0; i < m.need; i++) star(x(cw + 14 + i * 20), cy, 9, i < m.wins[k], i === m.wins[k] - 1 ? pop(k) : 0);
    }
    // the clock on a cream card, and the round on a strip of yellow under it
    const s = Math.ceil(m.timeLeft), warn = m.phase === 'live' && s <= 10, beat = warn ? Math.max(0, 1 - (m.timeLeft % 1 > 0 ? 1 - (m.timeLeft % 1) : 0) * 4) : 0;
    K.box(-60, 47, 120, 19, '#f5cc4a', { sh: 2.5, lw: 2.2 }); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.font = K.body(12); ctx.fillText('Round ' + m.round + ' · best of ' + m.bestOf, 0, 58.5);
    K.box(-cw, 6, cw * 2, 41, warn ? '#fff3a8' : K.PAPER, { sh: 3.5, r: 3, lw: 3 });
    K.word(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), 0, 28.5, 31 * (1 + 0.14 * beat), warn ? '#c8322e' : INK, { lw: 0 });
    ctx.restore();
    const hw = (cw + pw + 10) * z; G.matchHudBox = { x0: W / 2 - hw, x1: W / 2 + hw, y1: (y0 + ph + 4) * z, clock: { x0: W / 2 - 64 * z, x1: W / 2 + 64 * z, y0: 0, y1: 70 * z } };
  };

  /* ---------- the fight bill ----------
     A slanted strip across the picture: Pip's half and Bo's half behind them, a white gutter between, the heroes looking at each
     other from its ends. who: 0 or 1 = the strip is all the winner's. */
  const BW = 690, BH = 128, SL = 26;
  const strip = () => poly([[-BW / 2 + SL, -BH / 2], [BW / 2, -BH / 2], [BW / 2 - SL, BH / 2], [-BW / 2, BH / 2]])();
  function half(k, a, b) { // one half's back: rays from behind the hero, darker towards the middle
    const x = k ? BW / 2 - 92 : -BW / 2 + 92, col = K.PLATE[k];
    ctx.save(); ctx.beginPath(); ctx.moveTo(a + (a > -BW / 2 ? 13 : 0), -BH / 2 - 4); ctx.lineTo(b + (b < BW / 2 ? 13 : 0), -BH / 2 - 4); ctx.lineTo(b - (b < BW / 2 ? 13 : 0), BH / 2 + 4); ctx.lineTo(a - (a > -BW / 2 ? 13 : 0), BH / 2 + 4); ctx.closePath(); ctx.clip();
    ctx.fillStyle = col; ctx.fillRect(-BW, -BH, BW * 2, BH * 2);
    ctx.fillStyle = I.lt(col, 0.3); ctx.beginPath(); for (let i = 0; i < 26; i++) { const q = i / 26 * TAU, w = 0.04 + 0.03 * I.hs(i + k * 9); ctx.moveTo(x, 12); ctx.lineTo(x + Math.cos(q - w) * 700, 12 + Math.sin(q - w) * 700); ctx.lineTo(x + Math.cos(q + w) * 700, 12 + Math.sin(q + w) * 700); } ctx.fill();
    I.spots(a, -BH / 2, b - a, BH, 40, 'rgba(255,248,230,0.4)', { r: 1.3 });
    I.tone(a - 14, -BH / 2, b + 14, BH / 2, 'rgba(21,17,27,0.5)', (px, py) => cl(Math.abs(px - x) / 330 - 0.3 + (py + BH / 2) / BH * 0.3, 0, 0.8), { cell: 5 });
    I.lines(Array.from({ length: 20 }, (_, i) => { const y = -BH / 2 + 3 + i * BH / 20 + I.hs(i + k) * 4, l = 40 + I.hs(i * 3 + k) * 110, e = k ? b : a; return [e, y, e + (k ? -l : l), y]; }), 2.2, { a: 1, b: 0, wob: 0 });
    ctx.restore();
  }
  const bill = who => K.put('fbill' + who, 0, 0, [-BW / 2 - 12, -BH / 2 - 12, BW / 2 + 20, BH / 2 + 22], () => {
    ctx.save(); ctx.translate(7, 9); strip(); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
    strip(); ctx.fillStyle = K.PAPER; ctx.fill(); ctx.save(); strip(); ctx.clip();
    if (who === 2) { half(0, -BW / 2, -5); half(1, 5, BW / 2); } else half(who, -BW / 2, BW / 2);
    ctx.restore(); I.ink(() => strip(), 4.4, { wob: 0.5, seed: 4 }); strip(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
  }, 1.6);
  // a hero's bust standing in the strip, over its top edge
  function bust(k, x, s, o = {}) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(-BW / 2 + SL - 30, -BH / 2 - 90); ctx.lineTo(BW / 2 + 30, -BH / 2 - 90); ctx.lineTo(BW / 2 + 3, -BH / 2); ctx.lineTo(BW / 2 - SL, BH / 2 - 2); ctx.lineTo(-BW / 2 + 2, BH / 2 - 2); ctx.lineTo(-BW / 2 + SL - 3, -BH / 2); ctx.closePath(); ctx.clip();
    K.suit(k, x, BH / 2 + 8.5 * s, Object.assign({ s, face: k ? -1 : 1, capeV: 0.5, kit: 'champ', who: 'bill' + k }, o)); ctx.restore();
  }
  function tag(str, y, fs, fill, col = INK, it = true) { ctx.font = K.body(fs, it); const w = Math.min(W - 60, ctx.measureText(str).width + 34); K.box(-w / 2, y, w, fs * 1.95, fill, { sh: 3.5, lw: 2.5 }); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(str, 0, y + fs * 0.98 + 1); }

  // the names over the heroes until the bell, on small printed plates
  function names(st) {
    for (const F of st.f) {
      const s = (NAMES[F.id] + (K.quiet(F.id) ? ' (computer)' : '')).toUpperCase(), x = Lens.sx(F.x), y = Lens.sy(F.y - 78), fs = 16 * (hudBig() ? 1.25 : 1); ctx.font = K.disp(fs); const w = ctx.measureText(s).width + 20, h = fs * 1.4;
      const shape = () => { ctx.beginPath(); ctx.moveTo(x - w / 2 + 4, y - h); ctx.lineTo(x + w / 2 + 4, y - h); ctx.lineTo(x + w / 2 - 4, y); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 6, y); ctx.lineTo(x - w / 2 - 4, y); ctx.closePath(); };
      ctx.save(); ctx.translate(2.5, 3); shape(); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); shape(); K.inkFill(K.PLATE[F.id], 2.2); K.word(s, x, y - h / 2 + 1, fs, '#fff8e6', { lw: 3.2 });
    }
  }

  R.card = (m, st) => {
    if (Quill.scouting) { for (const k of [0, 1, 2]) bill(k); for (const k of [0, 1, 2, 3]) flash(k); flash(0, 1.35); } // (for the painters in the background)
    if (m.phase === 'ready' || m.phase === 'count') names(st);
    const z = hudBig() ? 1.12 : 1, subs = matchSubtitles(null), narr = st.ar ? st.ar.narr : '';
    if (m.phase === 'ready') {
      const u = out(m.t / 0.28), t = G.clock;
      ctx.save(); ctx.translate(W / 2, 206); ctx.rotate(-0.025); ctx.scale(z * (0.9 + 0.1 * u), z * (0.9 + 0.1 * u)); ctx.globalAlpha = cl(m.t / 0.08); bill(2); ctx.globalAlpha = 1;
      bust(0, -BW / 2 + 100 - (1 - u) * 220, 4.1, { hands: [[-10, -9], [17, -13 + Math.sin(t * 7) * 0.7]], mood: 'fierce' }); bust(1, BW / 2 - 100 + (1 - u) * 220, 4.1, { hands: [[-17, -13 + Math.cos(t * 7) * 0.7], [10, -9]], mood: 'fierce' });
      const p = back((m.t - 0.1) / 0.3); if (m.t > 0.1) { ctx.save(); ctx.scale(p, p); K.word('Round ' + m.round, 0, -6, 70, GOLD, { lw: 13, shadow: 5 }); ctx.restore(); }
      if (m.t > 0.22) { tag(narr, BH / 2 - 20, 17, '#fff3a8'); subs.forEach(([s, c], i) => tag(s, BH / 2 + 20 + i * 32, 14, c[0] === '#' && PCOL.includes(c) ? K.PLATE[PCOL.indexOf(c)] : K.PAPER, PCOL.includes(c) ? '#ffffff' : INK, false)); }
      ctx.restore();
    } else if (m.phase === 'count') {
      const n = Math.max(1, 3 - Math.floor(m.t / MATCH.beat)), f = (m.t % MATCH.beat) / MATCH.beat, s = 1 + 0.55 * Math.pow(1 - Math.min(1, f * 3.2), 2), q = f > 0.86 ? 1 - (f - 0.86) * 2 : 1;
      ctx.save(); ctx.translate(W / 2, 236); ctx.scale(s * q * z, s * q * z); ctx.rotate([0, 0.07, -0.08, 0.05][n]); flash(n); K.word(String(n), 0, 4, 92, '#fff8e6', { lw: 16, shadow: 5 }); ctx.restore();
      ctx.save(); ctx.translate(W / 2, 106); tag('Round ' + m.round + ' · ' + narr, 0, 15 * z, '#fff3a8'); ctx.restore(); // (over the points of the burst)
    } else if (m.phase === 'live' && m.goT > 0) {
      const f = 1 - m.goT / MATCH.go; ctx.save(); ctx.globalAlpha = cl(m.goT / 0.22); ctx.translate(W / 2, 236); const s = (0.7 + 0.42 * out(f * 3) + 0.1 * f) * z; ctx.scale(s, s); ctx.rotate(-0.07); flash(0, 1.35); K.word('GO!', 0, 4, 96, GOLD, { lw: 17, shadow: 6 }); ctx.restore();
    } else if ((m.phase === 'end' || m.phase === 'over') && m.end) {
      const e = m.end, who = e.final ? e.matchWinner : e.winner, w = who >= 0, u = out(m.t / 0.26), t = G.clock;
      ctx.save(); ctx.translate(W / 2, 206); ctx.rotate(-0.025); ctx.scale(z * (0.88 + 0.12 * u), z * (0.88 + 0.12 * u)); ctx.globalAlpha = cl(m.t / 0.08); bill(w ? who : 2); ctx.globalAlpha = 1;
      const L = -BW / 2 + 100;
      if (w) { const x = L - (1 - u) * 220; bust(who, x, 4.1, { face: 1, hands: [[-13, -9], [17, -27 + Math.sin(t * 9)]], mood: 'happy' }); }
      else { bust(0, L - (1 - u) * 200, 3.9, { stun: true }); bust(1, -L + (1 - u) * 200, 3.9, { stun: true }); }
      const title = w ? NAMES[who] + (e.final ? ' wins the match!' : ' wins the round!') : e.final ? 'It’s a draw!' : 'A tie!', cx = w ? 78 : 0, wide = w ? 440 : 330;
      ctx.save(); ctx.translate(cx, -16); const p = back((m.t - 0.08) / 0.3); ctx.scale(Math.max(0, p), Math.max(0, p)); let fs = 58; ctx.font = K.disp(fs); fs = Math.min(fs, fs * wide / ctx.measureText(title.toUpperCase()).width); K.word(title, 0, 0, fs, GOLD, { lw: fs * 0.19, shadow: 4.5 }); ctx.restore();
      if (m.t > 0.2) { // the score in stars, then why
        const n = m.need, gap = 25, half2 = n * gap + 34; ctx.save(); ctx.translate(cx, 32);
        for (const k of [0, 1]) for (let i = 0; i < n; i++) star((k ? 1 : -1) * (30 + i * gap), 0, 11, i < m.wins[k], e.winner === k && i === m.wins[k] - 1 ? Math.max(0, Math.sin(cl((m.t - 0.3) / 0.45) * Math.PI)) : 0);
        K.word('–', 0, 0, 24, '#fff8e6', { lw: 4 }); K.word(NAMES[0], -half2, 1, 21, '#fff8e6', { align: 'right', lw: 4.5 }); K.word(NAMES[1], half2, 1, 21, '#fff8e6', { align: 'left', lw: 4.5 }); ctx.restore();
        const why = [e.reason, !w && !e.final ? 'The round is played again' : '', e.final && e.winner < 0 ? 'Too many ties in a row: the match is called' : ''].filter(Boolean); why.forEach((s, i) => { ctx.save(); ctx.translate(cx, 0); tag(s, BH / 2 - 8 + i * 36, 16, '#fff3a8'); ctx.restore(); });
      }
      ctx.restore();
    }
  };
  // the jagged flash behind a number
  function flash(n, s = 1) {
    K.put('fnum' + n, 0, 0, [-112, -84, 118, 92], () => {
      const P = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU, r = i % 2 ? 46 : 66 + I.hs(i + n * 31) * 14; return [Math.cos(a) * r * 1.3, Math.sin(a) * r]; });
      ctx.save(); ctx.translate(5, 7); poly(P)(); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); poly(P)(); ctx.fillStyle = '#c4402f'; ctx.fill();
      ctx.save(); poly(P)(); ctx.clip(); I.tone(-112, -84, 112, 84, '#e8a03a', (x, y) => cl(1 - Math.hypot(x / 1.3, y) / 62, 0, 0.85), { cell: 5 }); I.tone(-112, 0, 112, 84, 'rgba(60,10,30,0.55)', (x, y) => cl(y / 90, 0, 0.7), { cell: 5 }); ctx.restore();
      poly(P)(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
    }, 1.7, s);
  }
})();

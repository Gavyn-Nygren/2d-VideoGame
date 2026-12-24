/* Pip & Bo - Level 38-1 Skyscraper Window Climb: the picture (World 38 Operation Midnight, drawn by hand Dec 2026). The rules are in
   window-climb.js, the painters in tower-art.js, tower-town.js and tower-live.js (SPY.tower), Zero and the envelopes in spy-things.js.
     SPY.climbView(g)   g = what the rules know of the level (numbers, tables, helpers). Gives { backdrop, draw, pictures }
   Every kept picture has one line in PICS: put('name', x, y) shows it, pictures() asks for all of them, from the street up.
   On the way up the town sinks: near rows of houses, then the plain of lights, then clouds from above and a big moon. */
'use strict';

SPY.climbView = g => {
  const { S, PART, RB, RL, ROOF, DOME, DR, SOL, LIGHTS, GUARDS, CLOCK, PIV, SIGN, RIDE, INTEL, partOf, partner, lightAt, inside, guardAt, plan } = g;
  const K = SPY, A = K.art, T = K.tower, N = NOIR, TAU = Math.PI * 2, L01 = v => clamp(v, 0, 1), INK = '#10121b', CORD = '#e6cf97', AMBER = '#ffd45e', RED = '#ff6a4a', MARKS = [AMBER, RED, '#f4f0dc', ...PCOL];
  const bare = fn => (...a) => Quill.bare(() => fn(...a)), at = (x, y, a, fn, sx = 1, sy = sx) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); fn(); ctx.restore(); }, LY = (h, q) => (-h - 270) * q + 270;
  const seen = (v, h0, h1) => -h1 < v.y + v.h && -h0 > v.y, wire = (pts, w, col, edge = INK) => { ctx.lineCap = 'round'; for (const [q, c] of [[w + 2.6, edge], [w, col]]) { ctx.strokeStyle = c; ctx.lineWidth = q; ctx.beginPath(); for (const [x0, y0, x1, y1] of pts) { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); } ctx.stroke(); } };

  /* ---------- the kept pictures ---------- */
  const PICS = new Map(), pic = (key, box, paint, k = 1.12) => PICS.set(key, [box, paint, k]), put = (key, x = 0, y = 0) => { const q = PICS.get(key); A.pic('tw|' + key, x, y, ...q); };
  pic('street', [-900, -262, 900, 262], c => T.street(c), 1);
  pic('heaven', [0, -620, 1280, 162], c => T.heaven(c), 1); pic('plain', [0, 146, 1280, 620], c => T.plain(c), 1);
  for (const k of [2, 1, 0]) pic('row' + k, [-1, -730, 961, 42], c => T.row(c, k), 1);
  const HW = [352, 320, 256], CH = [['O', 2676], ['R', 2916], ['E', 3156], ['Z', 3396]], bandKey = s => 'band' + s.k + s.x0 + s.h0;
  const floor = (hw, kind, s) => { for (let V = 0; V < 7; V++) { pic('floor' + hw + V, [-hw, -144, hw, 0], c => T.floor(c, hw, kind, V + s)); pic('glass' + hw + V, [-hw, -146, hw, 2], c => T.glass(c, hw, V + 1)); } };
  floor(352, 'office', 1); pic('edge', [-2, -145, 50, 1], c => T.edge(c, 144)); pic('edge2', [-50, -145, 2, 1], c => { c.scale(-1, 1); T.edge(c, 144); });
  for (const s of SOL) if (s.band || s.k === 'louvre') pic(bandKey(s), [-6, -6, s.x1 - s.x0 + 8, s.h1 - s.h0 + 14], c => T.band(c, s.x1 - s.x0, s.h1 - s.h0, s.k));
  for (let p = 1; p < 5; p++) pic('ledge' + p, [-PART[p].hw - 108, -72, PART[p].hw + 108, 62], c => T.ledge(c, PART[p].hw, p));
  for (let i = 0; i < 4; i++) pic('tank' + i, [-320, -288, 320, 0], c => T.tank(c, 320, 288, i)); pic('pane', [-326, -288, 326, 1], c => T.pane(c, 320, 288));
  floor(320, 'x', 11); pic('mast', [-24, -400, 24, 1], c => T.mast(c, 400)); pic('feed', [-90, -146, 96, 8], c => T.feed(c)); for (const [ch] of CH) for (const on of [1, 0]) pic('letter' + ch + on, [-110, -146, 114, 152], c => T.letter(c, ch, SIGN.w, SIGN.H, !!on));
  floor(256, 'x', 21); pic('dial', [-256, -250, 256, 250], c => T.dial(c, 256, 500, CLOCK.r)); pic('clock', [-360, -360, 360, 360], c => T.clock(c, CLOCK.r)); pic('hand0', [-22, -124, 22, 44], c => T.hand(c, CLOCK.r * 0.52, 9)); pic('hand1', [-20, -200, 20, 60], c => T.hand(c, CLOCK.r * 0.86, 6));
  for (const i of [0, 1]) pic('bank' + i, [-84, -262, 784, 162], c => T.bank(c, 700, 3 + i), 0.9); pic('sea', [0, 126, 1280, 620], c => T.sea(c), 1); pic('moon', [-330, -330, 330, 330], c => N.moon(c, 0, 0, 64), 1.2); pic('airship', [-170, -80, 180, 90], c => T.airship(c), 1.2); for (const i of [0, 1]) pic('goose' + i, [-34, -30, 34, 30], c => T.goose(c, !i), 1);
  pic('cradle', [-134, -126, 134, 20], c => T.cradle(c), 1.5); pic('weight', [-34, -52, 34, 52], c => T.weight(c), 1.3); pic('crown', [-434, -640, 434, 8], c => T.crown(c, 256), 1.5);
  // small things that only this level needs
  pic('spout', [-76, -34, 82, 30], c => { N.pipe(c, [[-74, -16], [60, -16]], 13, '#6f7f7c', { ends: false }); for (const x of [-66, -18, 38]) N.slab(c, x, -31, 13, 30, '#8a6a3c', { shade: 0.3 }); N.slab(c, 54, -28, 14, 24, '#7d8c88', { shade: 0.4 }); for (let i = 0; i < 9; i++) Quill.fill(c, N.el(-52 + i * 12.4, -4 + (i % 3) * 1.5, 5.4, 3.2), '#0d1c28'); Quill.ink(c, N.poly(-60, -5, -40, -9, -20, -3, 0, -8, 20, -2, 50, -6, 48, 2, -60, 2), 1.4, INK); });
  pic('foot', [-90, -26, 90, 16], c => { const R = Brush.rng(4); for (let i = 0; i < 26; i++) { const x = R(-70, 70), r = R(5, 12) * (1 - Math.abs(x) / 130); Quill.form(c, N.el(x, 4 - r * 0.5, r * 1.2, r), i & 1 ? '#e2f0ea' : '#b4d6d8', { shade: 0.2, w: 0.7 }); } });
  pic('sheave', [-30, -30, 30, 30], c => { N.gear(c, 0, 0, 20, 10, '#a37a3a'); Quill.form(c, N.el(0, 0, 7), '#5c5a5a', { shade: 0.3 }); }); pic('shoe', [-10, -16, 10, 16], c => { N.slab(c, -6, -12, 12, 24, '#6d6a66', { shade: 0.3 }); N.rivets(c, [[0, -7], [0, 7]], 2, '#b0aca0'); }, 1.5);
  pic('gantry', [-150, -40, 150, 14], c => { for (const x of [-128, 0, 128]) { N.slab(c, x - 6, -14, 12, 26, '#5c5a5a', { shade: 0.3 }); N.rivets(c, [[x, 6]], 2, '#a8a498'); } N.slab(c, -144, -22, 288, 9, '#a37a3a', { shade: 0.2, w: 1.4 }); N.rivets(c, [-110, -80, -50, 50, 80, 110].map(x => [x, -17.5]), 1.6, '#e2c27a'); }); // (the rail on the edge of the roof that the cradle hangs from)
  pic('trolley', [-20, -46, 20, 10], c => { N.slab(c, -13, -40, 26, 20, '#c79a34', { r: 3, shade: 0.4, w: 1.4 }); N.gear(c, 0, -14, 11, 9, '#7d8c88'); Quill.form(c, N.el(0, -14, 4), '#3a3c44', { shade: 0 }); }, 1.4);
  for (const [k, txt, col] of [['ask', '?', AMBER], ['bang', '!', RED]]) pic(k, [-20, -26, 20, 26], c => { N.words(c, txt, 1.6, 2, 42, INK); N.words(c, txt, 0, 0, 42, col); }, 1.6);
  for (const [k, col] of [['eyes0', AMBER], ['eyes1', RED]]) pic(k, [-112, -72, 112, 72], c => { const L = []; for (const sx of [-1, 1]) for (const sy of [-1, 1]) L.push([sx * 66, sy * 63, sx * 101, sy * 64, sx * 103, sy * 61, sx * 104, sy * 28]); Quill.lines(c, L, 7, INK, { smooth: true }); Quill.lines(c, L, 4, col, { smooth: true, seed: 3 }); });
  pic('lamp', [-9, -9, 9, 9], c => { Quill.form(c, N.el(0, 0, 6.4), '#e4512f', { shade: 0.3, w: 1.2 }); Quill.fill(c, N.el(-1.8, -2, 1.8), '#ffe2c4'); }, 1.6);
  pic('disc', [-50, -50, 50, 50], c => { const P = N.el(0, 0, 44); Quill.fill(c, P, 'rgba(206,236,234,0.6)'); Quill.lines(c, [[-26, 10, 4, -30], [-14, 22, 22, -24]], 3, 'rgba(250,255,250,0.7)', {}); Quill.ink(c, P, 3, '#eafaf4', { even: true }); Quill.ink(c, P, 1, INK, { even: true }); });
  pic('dark', [-40, -44, 40, 44], c => { const q = c.createRadialGradient(0, 0, 4, 0, 0, 38); q.addColorStop(0, 'rgba(6,8,18,0.6)'); q.addColorStop(0.6, 'rgba(6,8,18,0.34)'); q.addColorStop(1, 'rgba(6,8,18,0)'); c.fillStyle = q; c.fillRect(-40, -44, 80, 88); }, 1);
  const pictures = () => { for (const k of ['heaven', 'plain', 'row2', 'row1', 'row0', 'street']) put(k); A.people(); A.things(MARKS); T.beasts(); for (const k of PICS.keys()) put(k); };

  /* ---------- behind the tower ---------- */
  const BANKS = [[3560, 0], [3900, 1], [4260, 0], [5900, 1], [7300, 0], [8700, 1], [10300, 0], [11900, 1], [13500, 0]];
  const backdrop = bare(st => {
    const t = st.clock, hh = -st.cy, top = L01((hh - 3500) / 700), low = -(st.camY + 270) < 5600;
    Lens.layer(0.03, st.camX, st.camY, () => {
      put('heaven', -160); put('moon', 800, -100); if (hh > 900) { const u = (t * 13 + 300) % 2600 - 500; for (let i = 0; i < 9; i++) { const k = Math.ceil(i / 2) * (i & 1 ? 1 : -1); at(u - Math.abs(k) * 19, -128 + k * 11 + Math.sin(t + i) * 2, 0, () => put('goose' + (Math.sin(t * 7 + i * 1.3) > 0 ? 0 : 1)), 0.42); } } // (a flight of geese crosses the moon)
      if (top < 1) put('plain', -160); if (top > 0) { ctx.save(); ctx.globalAlpha = top; put('sea', -160 + Math.sin(t * 0.02) * 20); ctx.restore(); }
    });
    if (low) for (const [k, q] of [[2, 0.13], [1, 0.3], [0, 0.5]]) Lens.layer(q, st.camX, st.camY, v => { const y = 540 * (1 - q); if (y - 740 > v.y + v.h) return; for (let i = Math.floor(v.x / 960); i * 960 < v.x + v.w; i++) if (i & 1) at(i * 960 + 960, y, 0, () => put('row' + k), -1, 1); else put('row' + k, i * 960, y); if (y + 42 < v.y + v.h) { ctx.fillStyle = '#121c2c'; ctx.fillRect(v.x, y + 40, v.w, v.y + v.h - y - 40); } });
    if (hh > 5200) Lens.layer(0.1, st.camX, st.camY, () => put('airship', (t * 15) % 1900 - 420, LY(9400, 0.1) + Math.sin(t * 0.5) * 6));
    if (hh > 2600) for (const [q, m] of [[0.3, 1], [0.55, 0]]) Lens.layer(q, st.camX, st.camY, v => { BANKS.forEach(([h, k], i) => { if (i % 2 !== m) return; const y = LY(h, q); if (y > v.y + v.h + 270 || y < v.y - 170) return; for (let j = -2; j < 3; j++) put('bank' + ((j + k) & 1), j * 640 + ((t * 9 * (1 + m) + i * 230) % 640), y + (j & 1) * 46); }); });
    return true;
  });

  /* ---------- the tower ---------- */
  const guardMarks = (st, f, y, t, hw) => { for (const e of GUARDS) if (e.f === f) { const q = guardAt(st, e); if (q.ph === 'walk') continue; const look = q.ph === 'look', k = look ? 1 : q.u; ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * k; const x0 = Math.max(q.x - 104, 6 - hw), x1 = Math.min(q.x + 104, hw - 6), z = 1 + (look ? 0.02 * Math.sin(t * 16) : (1 - k) * 0.14); at((x0 + x1) / 2, y - 68, 0, () => put(look ? 'eyes1' : 'eyes0'), z * (x1 - x0) / 208, z); ctx.restore(); at(q.x + 4, y - 116, look ? Math.sin(t * 20) * 0.07 : 0, () => put(look ? 'bang' : 'ask'), look ? 1.05 : 0.6 + k * 0.4); Lumen.lamp(q.x, y - 70, 170, '#ffe08a', 0.7 * k); } };
  const tower = bare((st, v, t) => {
    const lo = -(v.y + v.h), hi = -v.y; if (lo < 150) put('street');
    for (let f = Math.max(1, Math.floor(lo / 144)); f * 144 < Math.min(hi, ROOF - 30); f++) {
      const h = f * 144, p = partOf(h + 10), hw = PART[Math.min(4, p)].hw, y = -h, V = f % 7; if (p === 1 || h > CLOCK.h0 && h + 144 < CLOCK.h1) continue; put('floor' + hw + V, 0, y);
      for (const e of GUARDS) if (e.f === f) { const q = guardAt(st, e), look = q.ph !== 'walk'; ctx.save(); ctx.beginPath(); ctx.rect(-hw, y - 132, hw * 2, 130); ctx.clip(); if (look) { ctx.fillStyle = `rgba(255,232,164,${(q.ph === 'look' ? 0.34 : 0.1 + 0.16 * q.u).toFixed(2)})`; ctx.fillRect(q.x - 104, y - 132, 208, 130); } A.goon(q.x, y - 7, { s: 1.55, face: q.dir, t: st.clock, pose: look ? 'look' : 'walk', torch: look ? 0 : true, v: f }); ctx.restore(); }
      put('glass' + hw + V, 0, y); guardMarks(st, f, y, t, hw); if ((f * 7) % 3 === 0) Lumen.lamp(((f * 97) % (hw * 1.4)) - hw * 0.7, y - 90, 150, '#ffd79a', 0.4);
    }
    if (seen(v, 1296, 2448)) tank(st, v, t); if (seen(v, CLOCK.h0, CLOCK.h1)) put('dial', 0, -CLOCK.h);
    for (let f = Math.max(1, Math.floor(lo / 144)); f * 144 < Math.min(hi, ROOF); f++) { const p = partOf(f * 144 + 10); if (p < 5) { put('edge', PART[p].hw, -f * 144); put('edge2', -PART[p].hw, -f * 144); } }
    // the moon slides over the glass as one climbs
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let p = 0; p < 5; p++) { const h0 = p ? PART[p].h : 150, h1 = p < 4 ? PART[p + 1].h : ROOF, hw = PART[p].hw; if (!seen(v, h0, h1)) continue; ctx.save(); ctx.beginPath(); ctx.rect(-hw, -h1, hw * 2, h1 - h0); ctx.clip(); for (const [i, w, a] of [[0, 90, 0.085], [1, 34, 0.11], [2, 60, 0.07]]) { const x = ((i * 390 - st.cy * 0.42) % 1300 + 1300) % 1300 - 700, l = ctx.createLinearGradient(x, v.y, x + w * 0.9, v.y + w * 0.44); l.addColorStop(0, 'rgba(170,206,224,0)'); l.addColorStop(0.5, `rgba(170,206,224,${a})`); l.addColorStop(1, 'rgba(170,206,224,0)'); void l; ctx.fillStyle = `rgba(150,196,220,${a})`; ctx.beginPath(); ctx.moveTo(x, v.y + v.h); ctx.lineTo(x + w, v.y + v.h); ctx.lineTo(x + w + v.h * 0.5, v.y); ctx.lineTo(x + v.h * 0.5, v.y); ctx.fill(); } ctx.restore(); } ctx.restore();
    for (const s of SOL) { if (!seen(v, s.h0 - 30, s.h1 + 40)) continue; if (s.band || s.k === 'louvre') put(bandKey(s), s.x0, -s.h1); else if (s.k === 'wet') { T.wet(s.x0, -s.h1, s.x1 - s.x0, s.h1 - s.h0, t); const x = (s.x0 + s.x1) / 2; put('spout', x, -s.h1); for (const i of [0, 1, 2]) at(x + Math.sin(t * 9 + i * 2) * 4 + (i - 1) * 26, -s.h0 + 2, 0, () => put('foot'), 0.6 + 0.08 * Math.sin(t * 13 + i * 3)); } }
    if (seen(v, 2440, 3900)) letters(st, t); if (seen(v, 4130, 4680)) clock(st, t);
    for (let p = 1; p < 5; p++) if (seen(v, PART[p].h - 60, PART[p].h + 80)) { put('ledge' + p, 0, -PART[p].h); const on = st.cp >= p; for (const s of [-1, 1]) A.shine(s * (PART[p].hw + 69), -PART[p].h - 12, on ? 40 : 16, on ? 0.95 : 0.3, on ? '#ffce7a' : '#ff8a5a'); if (on) Lumen.lamp(0, -PART[p].h - 10, 240, '#ffdca0', 0.6); } // (the eagles' eyes light up: from here on one starts again here)
    if (hi > ROOF - 200) crown(st, t);
  });
  function tank(st, v, t) {
    for (let i = 0; i < 4; i++) if (seen(v, 1296 + i * 288, 1584 + i * 288)) put('tank' + i, 0, -1296 - i * 288);
    // after the burst the water stands as high as the lower rim of the hole
    const drop = st.leak ? L01((st.bu ? st.bu.t - S.burstTell : 9) / 2.2) : 0, topH = 2448 - drop * 158; if (drop > 0) { ctx.fillStyle = 'rgba(8,16,28,0.72)'; ctx.fillRect(-320, -2448, 640, 2448 - topH); ctx.fillStyle = 'rgba(206,240,236,0.8)'; ctx.beginPath(); ctx.moveTo(-320, -topH); for (let x = -320; x <= 320; x += 20) ctx.lineTo(x, -topH + Math.sin(x * 0.05 + t * 4) * 3 * (1.4 - drop)); for (let x = 320; x >= -320; x -= 20) ctx.lineTo(x, -topH + 3 + Math.sin(x * 0.05 + t * 4 + 0.4) * 3 * (1.4 - drop)); ctx.fill(); }
    ctx.save(); ctx.beginPath(); ctx.rect(-320, -topH, 640, topH - 1300); ctx.clip();
    for (let i = 0; i < 28; i++) { const h = 1350 + (i * 173) % 1040, sp = 26 + (i % 5) * 13, d = i % 2 ? 1 : -1, x = ((i * 137 + t * sp * d) % 760 + 760) % 760 - 380, y = -h + Math.sin(t * 1.2 + i) * 16; if (y > v.y - 30 && y < v.y + v.h + 30) T.fish(x, y, 0.85 + (i % 4) * 0.24, i % 5, t + i, d); }
    for (let i = 0; i < 6; i++) { const h = 1500 + i * 140 + Math.sin(t * 0.7 + i) * 40; if (seen(v, h - 60, h + 60)) T.jelly(Math.sin(i * 2.4) * 240, -h, 0.9 + (i % 3) * 0.2, t + i); }
    ctx.lineWidth = 1.1; for (let i = 0; i < 34; i++) { const h = 1310 + ((i * 97 + t * (50 + (i % 5) * 18)) % 1120), x = ((i * 71) % 620) - 310 + Math.sin(t * 3 + i) * 5, r = 1.6 + (i % 4); if (!seen(v, h - 9, h + 9)) continue; ctx.fillStyle = 'rgba(220,246,244,0.3)'; ctx.strokeStyle = 'rgba(232,252,248,0.8)'; circle(x, -h, r); ctx.fill(); ctx.stroke(); }
    if (!st.leak) { const s = st.shk, aim = s.st === 'aim' ? 1 - s.t / S.sharkT : 0; if (s.st === 'aim' && s.tx !== undefined && s.t < 2) at(s.tx, -s.th, 0, () => put('dark'), 1.6 + aim * 2, 1.2 + aim * 1.5); T.shark(s.x, -s.h, (s.st === 'ram' ? 1.5 : 1.1 + Math.max(0, aim) * 0.35), s.f, t * (s.st === 'aim' ? 2.4 : 1), s.st === 'aim' ? L01(aim) : s.st === 'ram' ? 1 : 0); } ctx.restore();
    for (let i = 0; i < 4; i++) if (seen(v, 1296 + i * 288, 1584 + i * 288)) put('pane', 0, -1296 - i * 288); if (!st.leak) for (const y of [1500, 1900, 2250]) Lumen.lamp(0, -y, 330, '#6ae0f0', 0.5);
    st.cracks.forEach((c, i) => T.crack(c.x, -c.h, c.r, c.a, i)); const b = st.bu; if (!st.leak) return; const k = b ? Math.min(1, (b.t - S.burstTell) * 4) * L01((S.burstTell + S.burstT - b.t) / 0.8) : 0;
    if (k > 0) T.gush(-190, -2350, 380, Math.min(1200, (b.t - S.burstTell) * 1500), t, k); else T.wet(-64, -2312, 128, 30, t, 0.9); T.hole(0, -2350);
  }
  function letters(st, t) {
    const e = st.sg; for (const h of [2448, 2848, 3248]) put('mast', 0, -h); put('feed', 0, -2448); put('sheave', 0, -PIV);
    const loose = CH.findIndex(q => q[0] === 'E'), order = CH.map((q, i) => i); if (e && e.broke) order.push(...order.splice(loose, 1)); // (once it is off, it swings in front of the others)
    order.forEach(i => {
      const [ch, h] = CH[i];
      let x = 0, y = -h, a = 0, off = Math.sin(t * 2.6 + i * 1.7) < -0.82 || Math.sin(t * 31 + i) < -0.96;
      if (ch === 'E' && e) { a = -e.th; x = e.x + (e.broke ? 0 : e.sh || 0); y = -e.h; if (e.broke) { wire([-1, 1].map(s => [s * 14, -PIV, x + Math.cos(a) * s * 58 + Math.sin(a) * 110, y + Math.sin(a) * s * 58 - Math.cos(a) * 110]), 3.4, '#a8a498'); at(0, -PIV, e.th * 6 + e.L * 0.05, () => put('sheave')); } off = e.broke && Math.sin(t * 40) > 0.5; }
      if (ch === 'E' && !e) { const k = st.ag.some(q => q.h > 2960) ? 0.5 + 0.5 * Math.sin(t * 6) : 0; A.shine(0, y, 200, 0.22 * k); } at(x, y, a, () => put('letter' + ch + (off ? 0 : 1))); if (!off) { A.shine(x, y, 260, 0.24, '#ff5a70'); Lumen.lamp(x, y, 300, '#ff5a70', 0.75); } if (ch === 'E' && !(e && e.broke)) for (const s of [-1, 1]) at(x + s * 60, y - 122, s * 0.3 + (e ? Math.sin(t * 50) * 0.2 : 0), () => put('shoe'));
    });
  }
  function clock(st, t) {
    const b = st.bg, n = b ? b.n : 0, k = b ? b.k : 0, y = -CLOCK.h, r = CLOCK.r, m = b ? 0 : -0.16 - 0.02 * Math.sin(t * 2);
    at(0, y, 0, () => { put('clock'); for (let i = 0; i < n; i++) { const a = i * TAU / 12 - Math.PI / 2, x = Math.cos(a) * r * 0.62, q = Math.sin(a) * r * 0.62; A.shine(x, q, 24, 0.7, '#ff8a5a'); put('lamp', x, q); } at(0, 0, m * 0.12, () => put('hand0')); at(0, 0, m + Math.sin(t * 40) * k * 0.02, () => put('hand1')); }, 1 + k * 0.012);
    if (b && n < 12) { const u = L01(b.t / S.bongT), q = r + 26 + u * 70; A.ring(0, y, q, q, u < 0.26 ? RED : '#f4f0dc', { a: 1 - u * 0.5, rot: n }); } Lumen.lamp(0, y, 460, '#ffd890', 0.5); if (k > 0) A.shine(0, y, r * 1.3, 0.34 * k, '#ffe6b0');
  }
  const cutArc = (D, k) => { ctx.lineCap = 'round'; for (const [w, col] of [[8, 'rgba(255,240,190,0.35)'], [3.2, '#fffdf2']]) { ctx.strokeStyle = col; ctx.lineWidth = w; for (const s of [0, Math.PI]) { ctx.beginPath(); ctx.arc(0, D, 46, s - Math.PI / 2, s - Math.PI / 2 + k * Math.PI); ctx.stroke(); } } };
  function crown(st, t) {
    const y = -ROOF, D = -DOME; T.flagpole(214, y + 4, t, !(st.heli && st.heli.wrap) && st.state !== 'in' && st.state !== 'cut'); put('crown', 0, y); Lumen.lamp(0, D + 90, 330, '#ffdf9a', 0.9); if (st.state !== 'cut' && st.state !== 'in') return;
    const k = st.state === 'in' ? 1 : st.cut || 0; if (st.state === 'in') { ctx.fillStyle = 'rgba(20,14,22,0.5)'; circle(0, D, 45); ctx.fill(); const u = L01(st.endT / 0.5); if (u < 1) at(0, D + u * u * 60, u * 2, () => put('disc'), 1, 1 - u * 0.7); }
    if (k > 0) cutArc(D, k); if (st.state === 'cut') { A.ring(0, D, 46, 46, '#f4f0dc', { a: 0.5 }); for (const a of st.ag) if (!a.clamp) { const q = 23 + Math.sin(t * 5) * 2; A.ring(a.id ? 62 : -62, D, q, q, PCOL[a.id], { rot: t }); } }
  }
  function line(st, a) { // the rope from the rim of the hole down to the hands; let go, it swings back and hangs straight
    const x = a.id ? 7 : -7, y = -DOME - 40; if (!a.down) { cord(x, y, a.x, -a.h - 34, 5); return; } const dx = a.x - x, dy = -a.h - 34 - y, t = st.endT - 1.85 - a.id * 0.45, th = Math.atan2(dx, dy) * Math.cos(t * 5.2) * Math.exp(-t * 1.9), l = Math.hypot(dx, dy); cord(x, y, x + Math.sin(th) * l, y + Math.cos(th) * l, 3);
  }
  function inDome(st) { // down the ropes, seen through the glass
    if (st.state !== 'in') return; ctx.save(); circle(0, -DOME, DR - 6); ctx.clip(); for (const a of st.ag) if (a.st === 'drop') { Quill.bare(() => line(st, a)); Lens.hero(a.id, a.x, -a.h + 32, a.down ? { s: 1.5, face: a.id ? -1 : 1, pose: 'crouch', mood: 'wow' } : { s: 1.5, face: a.id ? -1 : 1, pose: 'hang', air: true, hands: [[-4, -46], [5, -44]], mood: 'happy' }); } ctx.restore();
  }

  /* ---------- the light from the street, the rope, the two of them ---------- */
  const beams = bare((st, v) => {
    for (const q of LIGHTS) {
      const e = lightAt(q, st.T), y = -e.h; if (y < v.y - 200 || y > v.y + v.h + 200) continue; const hot = st.ag.some(a => inside(e, a) && a.moved), x0 = q.from, y0 = y + 900, dx = e.x - x0, dy = y - y0, l = Math.hypot(dx, dy), nx = -dy / l * e.rx * 0.9, ny = dx / l * e.ry * 0.9;
      ctx.save(); ctx.beginPath(); ctx.rect(v.x - 40, v.y - 40, v.w + 80, v.h + 80); ctx.ellipse(e.x, y, e.rx, e.ry, 0, 0, TAU); ctx.clip('evenodd'); ctx.globalCompositeOperation = 'lighter'; for (const [k, a] of [[1, 0.1], [0.62, 0.08]]) { const f = ctx.createLinearGradient(x0, y0, e.x, y); f.addColorStop(0, 'rgba(210,232,240,0.01)'); f.addColorStop(1, `rgba(226,240,240,${a})`); ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(x0 - 12 * k, y0); ctx.lineTo(e.x - nx * k, y - ny * k); ctx.lineTo(e.x + nx * k, y + ny * k); ctx.lineTo(x0 + 12 * k, y0); ctx.fill(); } ctx.restore(); T.spot(e.x, y, e.rx, e.ry, hot); Lumen.lamp(e.x, y, 130, '#dcecff', 0.4);
    }
  });
  const cord = (x0, y0, x1, y1, sag) => { // a twisted rope
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag; ctx.lineCap = 'round'; for (const [w, col] of [[6.4, INK], [3.9, CORD]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); }
    const n = Math.max(6, Math.round((Math.hypot(x1 - x0, y1 - y0) + sag) / 6.4)); ctx.strokeStyle = 'rgba(96,62,34,0.85)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < n; i++) { const u = i / n, w = 1 - u, x = w * w * x0 + 2 * w * u * mx + u * u * x1, y = w * w * y0 + 2 * w * u * my + u * u * y1, dx = 2 * w * (mx - x0) + 2 * u * (x1 - mx), dy = 2 * w * (my - y0) + 2 * u * (y1 - my), l = Math.hypot(dx, dy) || 1, a = dx / l, b = dy / l; ctx.moveTo(x - a * 1.7 - b * 1.7, y - b * 1.7 + a * 1.7); ctx.lineTo(x + a * 1.7 + b * 1.7, y + b * 1.7 - a * 1.7); } ctx.stroke();
  };
  const rope = bare(st => { const [a, b] = st.ag; if (st.state === 'fly' || st.state === 'in') return; const d = Math.hypot(b.x - a.x, b.h - a.h), taut = a.st === 'hang' || b.st === 'hang'; cord(a.x, -a.h + 6, b.x, -b.h + 6, taut ? 0 : (Math.max(0, S.rope * 0.62 - d * 0.55) * 0.55 + 4) * 1.6); });
  const dangers = bare((st, a, t) => { put('dark', a.x + 9, -a.h + 14); if (st.lit[a.id] && a.moved) A.shine(a.x, -a.h, 64, 0.7); void t; }), cups = bare((list, x, y, rot, dy = 0) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (dy) ctx.translate(0, dy); for (const q of list) T.cup(...q); ctx.restore(); });
  function agent(st, a, t) {
    if (a.st === 'drop') return; const o = partner(st, a), x = a.x, y = -a.h, lit = st.lit[a.id] && a.moved;
    if (st.state === 'ride') return Lens.hero(a.id, x, y + 32, { s: 1.6, face: a.face, vx: a.vo * 0.9, vy: -a.vh, air: a.oh > 2, mood: st.cr.hurt > 0 ? 'dizzy' : 'wow', hands: a.oh > 2 ? [[13, -34], [-13, -34]] : null });
    if (a.st === 'fly') return Lens.hero(a.id, x, y + 26, { s: 1.6, face: a.id ? -1 : 1, air: true, rot: a.rot, mood: 'joy', hands: [[15, -30], [-15, -30]] });
    if (a.st === 'hang') return Lens.hero(a.id, x, y + 32, { s: 1.6, face: a.face, air: true, rot: clamp(Math.atan2(o.x - x, o.h - a.h), -1.5, 1.5) * 0.8, pose: 'hang', mood: 'joy', hands: [[4, -42], [-3, -46]], vx: a.vx * 0.3 });
    const u = a.moved ? Math.sin(a.ph) : 0, hold = a.clamp ? 1 : 0, sl = a.st === 'slide', hands = sl ? [[14, -42 + Math.sin(t * 40) * 2], [-14, -42 - Math.sin(t * 40) * 2]] : hold ? [[17, -25], [-17, -25]] : [[13, -31 - Math.max(0, u) * 9], [-13, -31 - Math.max(0, -u) * 9]], rot = (st.sg && st.sg.on && a.on ? -st.sg.th : 0) + (hold || sl ? 0 : u * 0.07 + clamp(a.vx / 900, -0.2, 0.2));
    dangers(st, a, t); cups([[-1, u], [1, -u]].map(([q, s]) => [q * 13, 31 + (hold ? 2 : Math.max(0, s) * -9), hold ? 9.4 : 7.4, hold]), x, y, rot);
    Lens.hero(a.id, x, y + 32, { s: 1.6, sy: hold ? 0.94 : 1, sx: hold ? 1.08 : 1, face: a.face, pose: 'climb', rot, mood: sl || lit ? 'scared' : hold ? 'fierce' : a.crooked > 0 ? 'dizzy' : '', hands, air: true });
    cups(hands.map(([hx, hy]) => [hx * 1.6, hy * 1.6, hold ? 11 : 8.6, hold]), x, y + 6, rot, 26); if (hold) Quill.bare(() => { const r = 41 + Math.sin(t * 6) * 1.4; A.ring(x, y, r, r, AMBER, { a: 0.8, rot: a.id * 2 }); });
  }

  /* ---------- the express ---------- */
  const express = bare((st, v, t) => {
    const c = st.cr, h = RB + (c ? c.d : 0), x = c ? c.x : 0, a = c ? c.tilt * 0.16 + (c.hurt > 0 ? Math.sin(t * 40) * 0.05 * c.hurt : 0) : 0, y = -h + 2; if (!seen(v, h - 200, h + 900)) return;
    if (c) for (const o of RIDE) { const oy = -(RB + o.d); if (!seen(v, -oy - 200, -oy + 200)) continue; if (o.k === 'pole') at(o.side * 26, oy - 6, 0, () => T.banner(0, 0, o.side, o.n % 3 ? 0 : 1, t + o.n), 0.82); else if (o.k === 'win') window1(o, oy, t, c); }
    const gone = c && c.gone, wy = gone ? -(h + 900 - (c.t - 1.1) * 900) : -h - 330 + Math.sin(t * 2) * 2; if (wy < v.y + v.h + 100) { wire([[212, gone ? wy - 260 : v.y - 20, 212, wy - 44]], 2.6, '#a8a498'); put('weight', 212, wy); } // (its counterweight: cut, and it goes down past them)
    const roof = -ROOF - 4, end = Math.max(v.y - 20, roof); if (roof > v.y - 60) { put('gantry', 0, roof + 4); for (const s of [-1, 1]) put('trolley', x * 0.3 + s * 60, roof); } wire([-1, 1].map(s => [x + s * 114 * Math.cos(a) + 98 * Math.sin(a), y - 98 * Math.cos(a) + s * 114 * Math.sin(a), x * 0.3 + s * 60, end]), 2.6, '#a8a498'); { const l = Math.max(-280, x - 108), r = Math.min(280, x + 122); ctx.fillStyle = 'rgba(4,8,20,0.3)'; ctx.fillRect(l, y + 18, r - l, 20); }
    if (c && c.v > 60) for (const s of [-90, 90]) { const f = ctx.createLinearGradient(0, y + 10, 0, y + 150); f.addColorStop(0, 'rgba(255,206,130,0.5)'); f.addColorStop(1, 'rgba(255,160,80,0)'); ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(x + s - 7, y + 12); ctx.lineTo(x + s + 7, y + 12); ctx.lineTo(x + s + 2 + Math.sin(t * 40 + s) * 4, y + 130 + Math.sin(t * 60) * 14); ctx.fill(); } at(x, y, a, () => put('cradle')); Lumen.lamp(x, y - 60, 230, '#ffe2b0', 0.7);
    if (c && c.hp < S.hp && !Quill.scouting) for (let i = 0; i < S.hp - c.hp; i++) if (Math.random() < 0.2) Lens.fx(x - 80 + i * 44 - st.camX, -h - st.camY, (X, Y) => FX.smoke(X, Y, 1, 'rgba(80,80,90,0.5)'));
  });
  function window1(o, y, t, c) { const k = L01((520 - (o.d - c.d)) / 170), x = o.x; if (k <= 0) return; T.casement(x, y, k, 'in'); ctx.save(); ctx.beginPath(); ctx.rect(x - 46, y - 110, 92, 172); ctx.clip(); A.goon(x, y + 72, { s: 1.6, face: c.x > x ? 1 : -1, t, pose: k > 0.8 ? 'fist' : 'startle', broom: true, v: o.n }); ctx.restore(); T.casement(x, y, k, 'out'); Lumen.lamp(x, y, 170, '#ffd27a', 0.9 * k); if (o.d - c.d < 480 && o.d > c.d) { const r = 84 + Math.sin(t * 14) * 3; A.ring(x, y, r, r, RED, { a: 0.6 + 0.4 * Math.sin(t * 14) }); } }
  const nets = bare((st, t) => {
    const c = st.cr, H = st.heli; for (const n of st.nets) {
      const y = -RB - c.d - 34; if (n.t < 1.3) { const u = L01(n.t / 1.3); A.ring(n.x, y, 92, 57, RED); A.ring(n.x, y, 92 * (2 - u), 57 * (2 - u), RED, { a: u }); at(n.x, y, 0, () => put('dark'), 2, 1.2); }
      if (n.t > 1.05) { const u = L01((n.t - 1.05) / 0.25), f = H.x > c.x ? -1 : 1; T.net(n.done ? n.x : K.lerp(H.x + f * 60, n.x, u), n.done ? y + (n.t - 1.3) * 500 : K.lerp(-H.h + 6, y, u), 26 + u * 62); }
    } void t;
  });
  const heli = bare((st, t) => {
    const H = st.heli; if (!H) return; const ride = st.state === 'ride', f = ride ? (H.x > (st.cr ? st.cr.x : 0) ? -1 : 1) : -1; if (ride && !H.wrap) { const c = st.cr, x0 = H.x + f * 108, y0 = -H.h + 20, x1 = c.x, y1 = -(RB + c.d) - 40, q = ctx.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(255,246,210,0.42)'); q.addColorStop(1, 'rgba(255,246,210,0.05)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x0, y0 - 6); ctx.lineTo(x1, y1 - 110); ctx.lineTo(x1, y1 + 100); ctx.lineTo(x0, y0 + 6); ctx.fill(); ctx.restore(); }
    T.heli(H.x, -H.h, { face: f, s: 1.12, t, tilt: H.tilt || 0.06, gun: H.gun, wrap: H.wrap }); Lumen.lamp(H.x, -H.h, 200, '#ffe6c0', 0.5);
  });
  const falling = bare((st, t) => { for (const f of st.fall) at(f.x, -f.h, f.k === 'goon' ? Math.sin(t * 2) * 0.1 : f.a, () => { if (f.k === 'fish') T.fish(0, 0, 1.6, f.n, t * 3, 1); else if (f.k === 'shark') T.shark(0, 0, 1.5, 1, t * 3, 1); else { if (f.t > 0.4) T.chute(0, 0); if (f.zero) K.zero(0, 42, { s: 0.9, t, pose: 'fist' }); else A.goon(0, 34, { s: 0.95, t, pose: 'startle', v: 1 }); } }); });
  const letters2 = bare((st, v, t) => INTEL.forEach((e, i) => { if (!st.got[i] && seen(v, e.h - 40, e.h + 40)) K.intel('envelope', e.x, -e.h, 1.5, t, { tape: true, glow: 0.8 }); })); // (taped to the panes: somebody inside is on our side)
  const marks = bare((st, pl, t) => { // where to hold on, in the colour of the one who should
    for (const q of pl) { const a = st.ag[q.id]; if (st.state !== 'go' || q.why !== 'spot' && !(q.why === 'anchor' && !a.clamp)) continue; const r = 33 + Math.sin(t * 5) * 3; A.ring(q.x, -q.h, r, r, PCOL[q.id], { rot: t * 0.8 }); }
    const s = st.shk; if (st.state === 'go' && s.st === 'aim' && s.tx && s.t < 2 && !st.bu) { const u = L01(1 - s.t / S.sharkT), r = S.sharkR; A.ring(s.tx, -s.th, r, r, RED); A.ring(s.tx, -s.th, r * (2.1 - u * 1.1), r * (2.1 - u * 1.1), RED, { a: 0.7 }); }
  });
  const caught = bare((st, t) => { if (st.crash) return; const u = L01(st.endT / 0.3); for (const a of st.ag) T.shutter(a.x, -a.h - 66, u); A.beacon((st.ag[0].x + st.ag[1].x) / 2, -Math.max(st.ag[0].h, st.ag[1].h) - 120, t, 1); });

  const draw = st => {
    const t = st.clock, s = st.state, end = s === 'fly' || s === 'cut' || s === 'in'; Lens.flow(st.camX, st.camY); st.pl = plan(st);
    Lens.layer(1, st.camX, st.camY, v => { if (end) heli(st, t); tower(st, v, t); inDome(st); beams(st, v); letters2(st, v, t); marks(st, st.pl, t); if (s !== 'cut' && s !== 'in' || st.cy > -ROOF) express(st, v, t); if (s === 'ride' || s === 'spotted' && st.cr) heli(st, t); if (st.sg && st.sg.on || s !== 'ride') rope(st); for (const a of st.ag) agent(st, a, t); if (st.cr && s === 'ride') nets(st, t); falling(st, t); for (const a of st.ag) Lumen.lamp(a.x, -a.h, 190, '#fff0d8', 0.4); if (s === 'spotted') caught(st, t); });
    const hh = -st.cy; Quill.bare(() => {
      if (hh > 3300 && hh < 4900 || hh > 6200 && s === 'ride') Lens.layer(1.4, st.camX, st.camY, v => { /* (close by, to the left and right of the tower: never over the two of them) */ for (const [h, x, a] of [[3800, -1290, 0.9], [4060, 260, 0.8], [6900, 300, 0.85], [9300, -1310, 0.85], [11800, 320, 0.8], [14200, -1300, 0.8]]) { const y = LY(h, 1.4); if (y > v.y + v.h + 270 || y < v.y - 170) continue; ctx.save(); ctx.globalAlpha = a; put('bank' + (x > 0 ? 1 : 0), x + Math.sin(t * 0.2 + x) * 40, y); ctx.restore(); } });
      if (s === 'ride' && st.cr.v > 80) { ctx.strokeStyle = 'rgba(226,240,240,0.2)'; ctx.lineCap = 'round'; for (let i = 0; i < 22; i++) { const x = (i * 97) % 960, y = ((i * 131 + t * 1500) % 760) - 120; if (Math.abs(x - 480) < 200) continue; ctx.lineWidth = 1 + i % 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60 + (i % 4) * 26); ctx.stroke(); } }
    });
  };
  return { backdrop, draw, pictures };
};

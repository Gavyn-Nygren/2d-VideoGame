/* Pip & Bo - Level preview for 4-4 Paint the Floor (see js/previews/preview-core.js for how to write one): three of its real
   places, painted by the level's own wet paint: the attic with a tube, the white elephant that washes, the museum in the dark.
   Every top-level name starts with pw4p. */
'use strict';

if (typeof definePreview === 'function') {
  // a corner of a place (x, y, w, h in the level's px) with its own paint, that replays a list of [time, what] up to time t
  const pw4pAll = wipeable({});
  function pw4pPlace(i, fi, X, Y, W2, H2) {
    if (pw4pAll[i]) return pw4pAll[i]; const f = PTF_PLACES[fi], P = f.paint, m = f.map, w = m[0].length * T, h = m.length * T, on = ch => ch === '%' || ch === '=', cells = [];
    m.forEach((r, ty) => { for (let tx = 1; ty && tx < r.length - 1; tx++) if (on(r[tx]) && !on(m[ty - 1][tx]) && !'JOQUV'.includes(m[ty - 1][tx])) for (let q = 0; q < 3; q++) { const k = hash(tx * 3 + q, ty); cells.push({ tx, ty, i: q, x0: tx * T + q * 10, top: ty * T, plank: r[tx] === '=', h: k, drip: k % 3 ? 3 + (k >>> 4) % 4 : 7 + (k >>> 6) % 11 }); } });
    const st = { floor: f, floorI: 100 + i, cols: m[0].length, rows: m.length, W3: m[0].length * 3, cells, n: cells.length, K: PAINT, X, Y, w: W2, h: H2, t: 9e9, night: 0, sweep: -1, drips: [], marks: [], S: [P.wall, P.solid].map(fn => { const S = ptfPicture(W2, H2, c => fn(c, w, h), X, Y); if (f.dark) { S.glow = document.createElement('canvas'); S.glow.width = S.pic.width; S.glow.height = S.pic.height; S.g = S.glow.getContext('2d'); } return S; }) };
    st.topsOf = cells; st.topList = cells.map((c, q) => q).filter(q => { for (let y = cells[q].ty - 1; y >= 0; y--) if (m[y][cells[q].tx] === '%') return false; return true; }); return (pw4pAll[i] = st);
  }
  const pw4pKit = st => ({ // what a scene's list can do, in the level's px
    run(k, x0, x1, y, wide) { const a = Math.min(x0, x1), b = Math.max(x0, x1); for (let i = 0; i < st.n; i++) { const c = st.cells[i]; if (c.top === y && c.x0 + 9 > a - 11 && c.x0 < b + 11 && st.own[i] !== k) { st.own[i] = k; st.wet[i] = st.now; if (c.h % 4 === 0) { ptfMark(st, 0, c.x0 - st.X, y - st.Y - 6 - c.h % 23, 5 + c.h % 6 + (wide || 0), k); ptfDrip(st, 1, c.x0 - st.X, y - st.Y + 5, 8 + c.h % 40, 2.6 + c.h % 3, k); } } } },
    splat(k, x, y, r, big) { const R = v => (((hash(Math.round(x) + v * 7, Math.round(y)) % 1000) + 1000) % 1000) / 1000 - 0.5; this.run(k, x - r, x + r, y); ptfMark(st, 0, x - st.X, y - st.Y - 18, r * 1.05, k); ptfMark(st, 1, x - st.X, y - st.Y + 10, r * 0.8, k); for (let i = 0; i < (big ? 6 : 3); i++) ptfMark(st, i % 3 === 2 ? 1 : 0, x - st.X + R(i) * r * 3.6, y - st.Y - 10 + (R(i + 20) - 0.5) * r * 1.6, 8 + (R(i + 40) + 0.5) * r * 0.42, k); for (let i = 0; i < 4; i++) ptfDrip(st, 1, x - st.X + R(i + 60) * r * 1.6, y - st.Y + 5, 20 + i * 12, 4 + i % 3, k); },
    wash(x, half) { for (const i of st.topList) if (Math.abs(st.cells[i].x0 + 5 - x) < half) st.own[i] = -1; for (const s of [0, 1]) st.marks.push({ s, x: x - st.X, r: half, kind: 'wash' }); },
  });
  function pw4pTo(st, t, step) { // bring its paint to time t
    if (t < st.t - 0.001 || t > st.t + 6) { st.t = 0; st.now = 0; st.own = new Int8Array(st.n).fill(-1); st.thick = new Uint8Array(st.n); st.wet = new Float32Array(st.n).fill(-9); st.drips.length = 0; st.marks.length = 0; for (const S of st.S) { S.c.setTransform(1, 0, 0, 1, 0, 0); S.c.clearRect(0, 0, S.pic.width, S.pic.height); S.c.drawImage(S.art, 0, 0); if (S.g) S.g.clearRect(0, 0, S.glow.width, S.glow.height); } }
    const K = pw4pKit(st); for (let n = 0; st.t < t - 1e-6 && n < 400; n++) { const a = st.t, b = Math.min(t, a + 1 / 30); st.t = st.now = b; step(K, a, b); ptfWork(st, b - a); }
  }
  // draw it: the camera is its corner; things in level px come from over(), before the heroes
  function pw4pShow(v, st, over) {
    const c = v.ctx, z = v.W / st.w, P = st.floor.paint; c.save(); c.scale(z, z);
    v.game(() => {
      const t = G.clock, near = { x: 0, y: 0, w: st.w, h: st.h }, world = { x: st.X, y: st.Y, w: st.w, h: st.h }, S = st.S, lamp = Lumen.lamp, glint = FX.glint; Lumen.lamp = FX.glint = () => {}; // (no light or sparks of the game in here)
      const at = fn => { ctx.save(); ctx.translate(-st.X, -st.Y); st.view = world; fn(); ctx.restore(); st.view = near; };
      try { st.view = near; if (P.far) at(() => P.far(st, t)); ctx.drawImage(S[0].pic, 0, 0, st.w, st.h); if (P.behind) at(() => P.behind(st, t)); if (st.night > 0.01) ptfNight(st, 0); ctx.drawImage(S[1].pic, 0, 0, st.w, st.h); if (st.night > 0.01) ptfNight(st, 1); at(() => { ptfCells(st); if (over) over(t); }); } finally { Lumen.lamp = lamp; FX.glint = glint; }
    }); c.restore();
  }
  const pw4pBack = (v, name, x, y) => v.scene(name, x, { y });
  definePreview('Paint the Floor', {
    blurb: 'Everything is white! Run, splat and squirt your colour all over it. Most paint at the bell wins.',
    loop: 9, still: 7.75,
    draw(v, t) {
      const E = v.ease, s = v.seg, L = v.lerp, part = t < 3.2 ? 0 : t < 6.2 ? 1 : 2, u = t - [0, 3.2, 6.2][part], hero = (st, k, x, y, o = {}) => { const z = v.W / st.w; v.hero(k, (x - st.X) * z, (y - st.Y) * z, Object.assign({ s: z / 0.9 * 1.22, shadow: false }, o)); }, now = (a, b, q) => a < q && q <= b;
      if (part === 0) { // the attic: Pip squirts a tube over the floor Bo just painted, Bo splats back
        const st = pw4pPlace(0, 0, 30, 352, 460, 259), bx = a => (a < 1.5 ? L(395, 60, s(a, 0, 1.5)) : 60 + 0 * a), px = a => L(110, 335, s(a, 0, 1.05)), jet = a => L(360, 45, s(a, 1.62, 2.02));
        pw4pTo(st, u, (K, a, b) => { if (a < 1.5) K.run(1, bx(a), bx(b), 570); if (a < 1.05) K.run(0, px(a), px(b), 480); if (b > 1.62 && a < 2.02) K.run(0, jet(a), jet(b), 570, 5); if (now(a, b, 2.62)) K.splat(1, 200, 480, 58, true); });
        pw4pBack(v, 'ptfRoofs', 0, 0); const hop = s(u, 1.05, 1.6), sq = u > 1.6 && u < 2 ? 0.4 : 0;
        pw4pShow(v, st, tt => { ptfTube({ x: 375, y: 570, dir: -1, cool: u > 1.6 ? 7 : 0, sq: Math.max(0, 0.5 - Math.max(0, u - 1.6)) }, tt); if (u > 1.6 && u < 2.25) ptfJet({ ty: 19, x: jet(u), x0: 361, dir: -1, k: 0, done: u > 2.02 ? 2.27 - u : 0 }, tt); });
        const fl = s(u, 1.66, 2.2), up = s(u, 2.12, 2.62); hero(st, 0, hop < 1 ? L(px(u), 378, hop) : 378, hop > 0 && hop < 1 ? L(480, 545, hop) - Math.sin(hop * 3.14) * 62 : hop >= 1 ? 545 : 480, { face: hop >= 1 ? -1 : 1, mood: u > 1.6 ? 'joy' : 'happy', sq, air: hop > 0 && hop < 1 });
        const bX = up > 0 ? L(78, 200, E.out(up)) : bx(u), bY = up > 0 ? (up < 0.72 ? 570 - Math.sin(up / 0.72 * 1.571) * 168 : L(402, 480, (up - 0.72) / 0.28)) : 570; void fl; hero(st, 1, bX, bY, { face: up > 0 ? 1 : -1, mood: u > 1.7 && up <= 0 ? 'wow' : up > 0 ? 'fierce' : 'happy', air: up > 0 && up < 1, sq: u > 2.62 && u < 2.8 ? 0.5 : 0 });
        if (u > 1.62 && u < 2.3) v.label('Squirt!', 150, 116, 17 * E.back(s(u, 1.62, 1.8)), '#ffb199'); if (u > 2.62) v.label('SPLAT!', 118, 34, 19 * E.back(s(u, 2.62, 2.8)), '#b4d2ff');
      } else if (part === 1) { // the elephant washes the leader's paint off its own back
        const st = pw4pPlace(1, 2, 590, 188, 560, 315), px = a => L(610, 800, s(a, 0, 1.1)), wx = a => L(620, 800, s(a, 1.35, 2.6)), bx = a => L(1000, 860, s(a, 0, 0.9));
        pw4pTo(st, u, (K, a, b) => { if (a < 1.1) K.run(0, px(a), px(b), 360); if (a < 0.9) K.run(1, bx(a), bx(b), 480); if (b > 1.35 && a < 2.6) K.wash(wx(b), 46); if (b > 2.2) K.run(1, L(860, 1010, s(a, 2.2, 2.9)), L(860, 1010, s(b, 2.2, 2.9)), 480); });
        pw4pBack(v, 'ptfDusk', 0, 0); st.wash = { phase: u < 0.35 ? 'wait' : u < 1.35 ? 'warn' : u < 2.6 ? 'spray' : 'wait', t: u < 1.35 ? (1.35 - u) * 1.7 : 2.6 - u, xa: 640, x: wx(u), dir: 1 }; pw4pShow(v, st, tt => st.floor.paint.wash(st, tt));
        const fly = s(u, 2.05, 2.75); hero(st, 0, fly > 0 ? 800 + fly * 60 : px(u), 360 - Math.sin(fly * 3.14) * 46, { face: fly > 0 ? -1 : 1, mood: fly > 0 ? 'dizzy' : u > 0.7 ? 'scared' : 'happy', air: fly > 0 && fly < 1 }); hero(st, 1, u < 2.2 ? bx(u) : L(860, 1010, s(u, 2.2, 2.9)), 480, { face: u < 2.2 ? -1 : 1, mood: u > 1.4 ? 'joy' : 'happy', pose: '' });
        if (u > 1.35 && u < 2.5) v.label('Pffffft!', 226, 22, 17 * E.back(s(u, 1.35, 1.55)), '#d4f6ff');
      } else { // the museum: the lights go out and the paint glows
        const st = pw4pPlace(2, 4, 330, 262, 540, 304), px = a => L(470, 610, s(a, 0, 0.8)), bx = a => L(800, 690, s(a, 0, 0.8)); st.night = s(u, 0.55, 0.8);
        pw4pTo(st, u, (K, a, b) => { if (a < 0.8) { K.run(0, px(a), px(b), 480); K.run(1, bx(a) + 90, bx(b) + 90, 390); } if (now(a, b, 0.02)) { K.splat(0, 400, 390, 40); K.splat(1, 790, 390, 44); } if (now(a, b, 1.3)) K.splat(0, 610, 480, 74, true); if (now(a, b, 1.75)) K.splat(1, 710, 480, 60, true); });
        pw4pBack(v, 'ptfNightCity', 0, 0); pw4pShow(v, st); const j = s(u, 0.8, 1.3), q = s(u, 1.2, 1.75), jy = k => (k < 0.7 ? Math.sin(k / 0.7 * 1.571) * 120 : 120 * (1 - (k - 0.7) / 0.3));
        for (const [k, x, y] of [[0, u < 0.8 ? px(u) : 610, 480 - (j > 0 && j < 1 ? jy(j) : 0)], [1, q > 0 ? L(780, 710, q) : bx(u) + 90, q > 0 ? L(390, 480, q * q) - Math.sin(q * 3.14) * 70 : 390]]) { v.glow((x - st.X) * v.W / st.w, (y - 14 - st.Y) * v.W / st.w, 26, PTF_LITE[k], 0.5 * st.night); hero(st, k, x, y, { face: k ? -1 : 1, mood: (k ? q : j) >= 1 ? 'joy' : 'fierce', air: k ? q > 0 && q < 1 : j > 0 && j < 1, sq: (k ? u - 1.75 : u - 1.3) > 0 && (k ? u - 1.75 : u - 1.3) < 0.18 ? 0.5 : 0 }); }
        if (u > 1.3 && u < 2.7) v.label('SPLAT!', 162, 26, 20 * E.back(s(u, 1.3, 1.48)), '#ffb199');
      }
      const cut = Math.max(1 - Math.abs(t - 3.2) / 0.13, 1 - Math.abs(t - 6.2) / 0.13, 1 - t / 0.13, (t - 8.87) / 0.13); if (cut > 0) { v.ctx.fillStyle = `rgba(255,255,255,${Math.min(1, cut).toFixed(3)})`; v.ctx.fillRect(0, 0, v.W, v.H); }
    },
  });
}

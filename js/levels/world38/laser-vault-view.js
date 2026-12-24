/* Pip & Bo - Level 38-2 Laser Vault Heist: the picture (World 38 Operation Midnight, drawn by hand Dec 2026). The rules are in
   laser-vault.js, the halls in vault-art.js (SPY.halls), what stands in them in vault-things.js (SPY.vault).
     SPY.vaultView(g)   g = what the rules know of the level (numbers, helpers). Gives { backdrop, draw, pictures, hero }
   World x grows to the right, world y is the height over the floor (screen y = FY - y). It is night in the halls: darkness() lays a
   shade over them with holes where there is light, beams() draws the lasers on top of it, and they light what they pass. */
'use strict';

SPY.vaultView = g => {
  const { S, CH, FY, TILT, build, plan, emOn, humOf, emAng, gridX, lifting } = g;
  const K = SPY, A = K.art, N = NOIR, Hs = K.halls, V = K.vault, TAU = Math.PI * 2, TOP = FY - CH, HALLS = ['gallery', 'coins', 'mirrors', 'diamond'], RED = '#ff4238', GOLD = '#ffc24a', GREEN = '#5dff9a', FLOWER = [1600, 300], SLATS = 230;
  const bare = fn => (...a) => Quill.bare(() => fn(...a)), at = (x, y, rot, fn) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); fn(); ctx.restore(); }, cut = (x, y, w, h, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); };
  const ease = u => u * u * (3 - 2 * u), colOf = (ln, i) => ln.turn && i >= ln.turn ? (ln.won ? GREEN : GOLD) : RED, seen = (v, x, m = 60) => x > v.x - m && x < v.x + v.w + m;

  /* ---------- the kept pictures ---------- */
  const LEN = [], hall = k => [`38h${k}`, 560, LEN[k] || (LEN[k] = build(k).len + 20), 400, (c, a, b) => Hs[HALLS[k]](c, a, b, LEN[k] - 20), { top: -40, k: 1.6 }], ROUND = 1200;
  const strip = ([key, h, len, w, paint, o], x) => A.strip(key, x, 0, h, len, w, paint, o), town = x => A.pic('38town', x, 0, [0, 150, ROUND, 424], Hs.town, 1.4), opposite = x => A.pic('38opposite', x, 0, [0, 150, ROUND, 420], Hs.opposite, 1.2);
  const pictures = bare(() => { const was = G.room; try { for (let k = 0; k < 4; k++) { G.room = k; if (!k) town(0); if (k === 2) opposite(0); A.strips(...hall(k)); if (!k) { V.pieces(); A.things(['#ffd36b', GREEN]); A.people(); } } } finally { G.room = was; } });

  /* ---------- behind the halls ---------- */
  const backdrop = bare(st => {
    const ox = st.camX, v = Lens.view(), t = st.clock; ctx.save(); Lens.apply(); ctx.fillStyle = '#0d1420'; ctx.fillRect(v.x - 2, v.y - 2, v.w + 4, v.h + 4); const round = (draw, k) => { for (let x = -(ox * k) % ROUND; x < v.x + v.w; x += ROUND) if (x + ROUND > v.x) draw(x); };
    if (st.k === 0) { // the city outside the tall windows, with two searchlights looking for them
      round(town, 0.16); const px = ox * 0.16; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [q, s] of [[260, 0.5], [820, 0.37]]) { const a = -1.57 + Math.sin(t * s + q) * 0.6, x = q - px, l = ctx.createLinearGradient(x, 400, x + Math.cos(a) * 280, 400 + Math.sin(a) * 280); l.addColorStop(0, 'rgba(214,232,226,0.34)'); l.addColorStop(1, 'rgba(214,232,226,0)'); ctx.fillStyle = l; for (const w of [0.07, 0.045]) { ctx.beginPath(); ctx.moveTo(x - 3, 400); ctx.lineTo(x + Math.cos(a - w) * 280, 400 + Math.sin(a - w) * 280); ctx.lineTo(x + Math.cos(a + w) * 280, 400 + Math.sin(a + w) * 280); ctx.lineTo(x + 3, 400); ctx.fill(); } } ctx.restore();
    } else if (st.k === 2) glasses(st, ox, v, t, round);
    strip(hall(st.k), -ox); ctx.restore(); return true;
  });
  // the looking-glasses: the other side of the hall, a little darker, and the two of them walking along it
  function glasses(st, ox, v, t, round) {
    round(opposite, 0.9); const lit = 1 - st.dark; if (lit > 0.05) round(x => { for (let i = 0; i < 4; i++) for (const s of [-9, 9]) { ctx.globalAlpha = lit; V.flame(i, x + i * 300 + s, 270); ctx.globalAlpha = 1; A.shine(x + i * 300 + s, 264, 34, 0.5 * lit, '#ffd48a'); } }, 0.9);
    const Y = y => FY - 52 - y * 0.8; ctx.save(); ctx.translate(-ox, 0); for (const a of st.ag) hero(st, a, a.x + 12, Y(a.y), 0.94); ctx.globalAlpha = 0.55; ctx.lineCap = 'round'; for (const ln of st.tr.lines) for (let i = 0; i < ln.pts.length - 1; i++) { const [x0, y0] = ln.pts[i], [x1, y1] = ln.pts[i + 1]; for (const [w, c] of [[5, colOf(ln, i)], [1.6, '#fff0e4']]) { ctx.strokeStyle = c; ctx.globalAlpha = w > 2 ? 0.3 : 0.7; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0 + 12, Y(y0)); ctx.lineTo(x1 + 12, Y(y1)); ctx.stroke(); } } ctx.restore();
    ctx.fillStyle = 'rgba(16,28,54,0.26)'; ctx.fillRect(v.x, 150, v.w, 262);
  }

  /* ---------- the halls ---------- */
  function draw(st) {
    const t = G.clock, ox = st.camX, v0 = Lens.view(), v = { x: v0.x + ox, y: v0.y, w: v0.w, h: v0.h }; ctx.save(); Lens.apply();
    ctx.save(); ctx.translate(-ox, 0);
    Quill.bare(() => { if (st.k === 2) candles(st, v, t); if (st.dia) { cables(st, t); flower(st, t); } fittings(st, v, t); });
    // what stands on the floor stands in the polish too, and so do the two of them
    ctx.save(); ctx.beginPath(); ctx.rect(v.x, FY + 1, v.w, H); ctx.clip(); ctx.globalAlpha = 0.24; ctx.translate(0, FY * 2); ctx.scale(1, -1); Quill.bare(() => standing(st, v, t, true)); for (const a of st.ag) if (!a.gone) hero(st, a, a.x, FY - a.y, 1.22); ctx.restore(); ctx.globalAlpha = 1;
    Quill.bare(() => { standing(st, v, t); marks(st, v, t); });
    for (const a of st.ag) if (!a.gone) agent(st, a, t);
    Quill.bare(() => { if (st.shut) shutter(st.shut.x, v, t); if (st.eye && st.eye.on) eye(st, t); for (const s of st.slams || []) { const u = clamp(s.t, 0, 1), y = TOP - 296 + 281 * u * u; cut(s.x - W / 10 - 1, TOP, W / 5 + 2, CH + 2, () => { V.wall(s.x - 115, y); V.wallfoot(s.x - 115, y + 280); }); } });
    ctx.restore();
    Quill.bare(() => {
      darkness(st, v0); ctx.save(); ctx.translate(-ox, 0); beams(st, t, v); ctx.restore();
      const al = st.alarm / 100, red = st.state === 'cat' && st.dia.button || st.state === 'run' || st.state === 'leap' ? 0.6 : al > 0.5 ? al - 0.4 : 0; if (red > 0) { ctx.fillStyle = `rgba(214,44,34,${red * (reduceMotion ? 0.12 : 0.1 + 0.08 * Math.sin(t * 7))})`; ctx.fillRect(v0.x - 4, v0.y - 4, v0.w + 8, v0.h + 8); }
    });
    ctx.restore();
  }
  // the flames of the hall of mirrors; the draught of an open window lays them flat and puts them out
  function candles(st, v, t) { const lit = 1 - st.dark; if (lit < 0.04) return; Hs.CANDLES.forEach((q, i) => { if (!seen(v, q[0], 90)) return; Hs.flames(q).forEach(([x, y], j) => at(x, y + 3, Math.sin(t * 7 + i * 3 + j) * 0.08 + st.dark * 1.1, () => { ctx.globalAlpha = Math.min(1, lit * 1.6); ctx.scale(0.8 + 0.2 * lit, lit * (0.92 + 0.12 * Math.sin(t * 11 + j * 2 + i))); V.flame(i + j + Math.floor(t * 7 + j * 0.4), 0, 0); })); A.shine(q[0], q[1] - 6, 70, 0.5 * lit, '#ffd08a'); }); }
  // what hangs on the walls and from the cornice
  function fittings(st, v, t) {
    const L = st.L;
    if (st.k < 3) { const x = L.len - 44; if (seen(v, x, 120)) { V.doorway(st.k, x, FY); Lumen.lamp(x, FY - 70, 150, '#ffe6b0', 0.7); } }
    L.tiles.forEach((q, i) => { if (!seen(v, q.x0)) return; const sunk = st.sunk[i] > 0, near = st.ag.some(a => a.onTile === i); V.tile(sunk ? 2 : near ? 1 : 0, q.x0, FY); if (sunk || near) Lumen.lamp(q.x0 + 20, FY - 4, 50, '#ff4a3a', 0.8); });
    for (const c of L.curt) if (seen(v, c.x0, 100)) V.rail(78, c.x0 - 9, TOP + 1);
    for (const q of L.grids) if (seen(v, q.xa, 400)) { V.rail(340, q.xa - q.w / 2, TOP + 2); V.crane(gridX(q, st.T), TOP + 7); }
    for (const e of L.em) if (e.kind !== 'eye' && !e.post && seen(v, e.x)) {
      const a = emAng(e, st.T), hot = emOn(st, e, st.T) || humOf(st, e, st.T) > 0, y = e.wall ? FY - e.y : TOP + 14, turn = Math.atan2(-Math.cos(a), -Math.sin(a)); if (e.wall && st.k === 1) V.plate(e.x - 12, y); at(e.x, y, e.wall ? turn : 0, () => V.bracket()); at(e.x, y, turn, () => V.head(!hot ? 'cold' : e.kind === 'blink' ? 'amber' : 'red'));
    }
    for (const r of L.rcv) if (!r.eye && seen(v, r.x)) lens(st, r, t);
    for (const w of L.wm) if (seen(v, w.x)) { const y = FY - w.y, A1 = w.notch[w.n], inn = w.fixed && w.id === 1 ? Math.PI : w.id === 0 && w.fixed ? -Math.PI / 4 : Math.PI, n = (A1 + inn) / 2 + (Math.abs(A1 - inn) > Math.PI ? Math.PI : 0); w.turn = w.turn === undefined ? n : w.turn + (n - w.turn) * 0.16; V.plate(w.x, y); V.fork(w.x, y); at(w.x, y, Math.PI / 2 - w.turn, () => V.glass(1)); }
    for (const d of L.doors) if (seen(v, d.x)) { d.anim = K.lerp(d.anim || 0, d.open ? 1 : 0, 0.16); cut(d.x - 34, TOP, 68, CH + 2, () => V.gate(d.x, FY - d.anim * (CH - 14))); V.doorhead(d.x, TOP + 4); d.rcv.forEach((q, i) => { const on = st.tr.lit.has(q) || d.latched, x = d.x + (i - (d.rcv.length - 1) / 2) * 15; V.lampcap(on, x, TOP + 3); if (on) Lumen.lamp(x, TOP + 4, 44, GREEN, 0.7); }); }
    if (st.k === 1) for (const [x, y] of Hs.tubes(L.len)) if (seen(v, x)) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i * 0.37 + x * 0.013) % 1.6; if (u < 1) at(x + Math.sin(i * 5 + x) * 12, 182 + (y - 182) * u * u, u * 9 + i, () => { ctx.fillStyle = '#3a200c'; ctx.beginPath(); ctx.ellipse(0, 0, 5, 3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#f0c45c'; ctx.beginPath(); ctx.ellipse(0, -0.3, 4, 2.2, 0, 0, TAU); ctx.fill(); }); } // (the last of today's takings)
    if (st.dia) { st.gateL = K.lerp(st.gateL || 0, st.eye.on ? 1 : 0, 0.2); if (st.gateL > 0.01) cut(1166, TOP, 64, CH + 2, () => V.gate(1198, FY - (1 - st.gateL) * 282)); V.doorhead(1198, TOP + 2); st.gateR = K.lerp(st.gateR || 0, st.dia.button ? 1 : 0, 0.12); cut(1868, TOP, 68, CH + 2, () => V.gate(1902, FY - st.gateR * 268)); V.doorhead(1902, TOP + 2); }
  }
  function lens(st, r, t) {
    const E = st.eye, y = FY - r.y + (r.big ? 0 : 6), on = st.tr.lit.has(r.id), done = r.big && E && r.id < E.n, now = r.big && E && E.on && !E.dead && E.n === r.id; if (r.big && y > TOP + 30) V.drop(r.x, y - 45); V.lens(r.big, on || done, r.x, y); if (on || done) { A.shine(r.x, y, r.big ? 60 : 38, on ? 0.7 : 0.35, '#7dffb0'); if (on) Lumen.lamp(r.x, y, 120, GREEN, 0.7); }
    if (!r.big) return; const o = 1 - r.lid; if (!done) for (const s of [1, -1]) { ctx.save(); ctx.translate(r.x, y - s * o * 23); ctx.scale(1, s * (1 - o * 0.72)); V.lid(); ctx.restore(); }
    if (now) { A.ring(r.x, y, 32 + Math.sin(t * 6) * 2, 32 + Math.sin(t * 6) * 2, GREEN, { a: 0.75 }); if (E.hold > 0) { ctx.strokeStyle = GREEN; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(r.x, y, 39, -1.57, -1.57 + TAU * Math.min(1, E.hold / S.lensT)); ctx.stroke(); } }
  }
  // what stands on the floor. `flip`: only its picture in the polish is wanted
  function standing(st, v, t, flip) {
    const L = st.L;
    for (const e of L.em) if (e.post) for (const x of e.post) if (seen(v, x)) V.post(e.y, x, FY);
    for (const e of L.em) if (e.feeds && seen(v, e.x)) { V.socket(e.x, FY); if (!flip && L.curt[e.feeds.curt].on) Lumen.lamp(e.x, FY - 10, 50, RED, 0.8); }
    for (const b of L.btns) if (seen(v, b.x)) { const turn = b.does.turn != null; V.button(b.done ? 'green' : turn ? 'amber' : 'red', b.x, FY); if (!b.done && !flip) Lumen.lamp(b.x, FY - 10, 46, turn ? '#ffc24a' : '#ff5a4a', 0.6); }
    L.cases.forEach((c, i) => { if (!seen(v, c.x)) return; if (!st.got[i]) { K.intel(c.kind, c.x, FY - 57, 0.95, t); if (!flip) Lumen.lamp(c.x, FY - 55, 56, '#ffe9a0', 0.6); } V.case(c.x, FY); });
    if (st.dia) treasure(st, t, flip); if (/run|leap|lock2|cat/.test(st.state)) run(st, t, v, flip);
    if (st.coin) { const c = st.coin; if (!flip) { ctx.fillStyle = 'rgba(9,10,20,0.42)'; ctx.beginPath(); ctx.ellipse(c.x - 4, FY + 1, 74, 7, 0, 0, TAU); ctx.fill(); Lumen.lamp(c.x, FY - 120, 200, '#ffd36b', 0.7); } at(c.x, FY - S.coinR + 1, c.rot + (c.jam > 0 ? Math.sin(c.jam * 26) * 0.05 * Math.exp(-c.jam * 3) : 0), () => V.coin()); }
  }
  // where the mirror has to stand, and where the runner has: a ring of light on the floor
  function marks(st, v, t) {
    if (st.state !== 'go') return; const pl = plan(st), q = pl.ag[0], b = pl.ag[1], mark = (z, i, col) => { if (!seen(v, z.spot)) return; const k = Math.abs(st.ag[i].x - z.spot) < 14 ? 0.5 : 1, u = (t * 0.9) % 1; for (const [r, a] of [[17, 0.95], [17 + u * 16, (1 - u) * 0.7]]) A.ring(z.spot, FY + 3, r, r * 0.27, col, { a: a * k }); };
    if (q.spot != null && (q.why === 'hold' || q.why === 'aim')) mark(q, 0, '#ffd36b'); if (b.spot != null && (b.why === 'lever' || b.why === 'dodge')) mark(b, 1, GREEN);
  }
  // the steel wall that rumbles along behind them
  function shutter(x, v, t) { for (let q = x - 15 - SLATS; q > v.x - SLATS; q -= SLATS) V.wall(q, TOP); V.walledge(x, TOP); A.beacon(x - 7, TOP + 10, t, 0.8); Lumen.lamp(x + 10, TOP + 60, 170, '#ff4a3a', 1); }

  // steam or smoke that rises from a spot: n puffs, h px high
  function puffs(x, y, n, h, t, a) { ctx.save(); ctx.globalAlpha *= a; for (let i = 0; i < n; i++) { const u = (t * 0.8 + i / n) % 1; A.steam(x + Math.sin(i * 4 + u * 3) * (4 + u * 12), y - u * h, u, true, i); } ctx.restore(); }

  /* ---------- light ---------- */
  // night in the halls: the lamps, the two of them and above all the lasers make the light
  const shade = {}; LOST.push(() => { shade.g = null; });
  const SHADE = ['rgba(14,8,26,', 'rgba(5,12,22,', 'rgba(5,8,26,', 'rgba(4,12,24,'];
  function darkness(st, v) {
    const k = 0.5, d = shade.g || (shade.g = Object.assign(document.createElement('canvas'), { width: W * k, height: H * k }).getContext('2d')), ox = st.camX, run = /run|leap|lock2/.test(st.state), base = run ? 0.46 : [0.36, 0.34, 0.32 + 0.5 * st.dark, 0.38][st.k];
    d.setTransform(k, 0, 0, k, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = SHADE[st.k] + base + ')'; d.fillRect(0, 0, W, H); d.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => { x -= ox; if (x < v.x - r || x > v.x + v.w + r) return; const q = d.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(0.5, `rgba(0,0,0,${a * 0.55})`); q.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = q; d.fillRect(x - r, y - r, r * 2, r * 2); }, lamp = (x, y, r, a, col, s) => { hole(x, y, r, a); if (seen({ x: ox + v.x, w: v.w }, x, r)) Lumen.lamp(x - ox, y, r, col, s); }, every = (per, fn) => { for (let x = Math.floor((ox - 300) / per) * per; x < ox + W + 200; x += per) fn(x); };
    for (const a of st.ag) if (!a.gone) hole(a.x, FY - 30 - a.y, 120, 0.85);
    if (st.k === 0) every(780, x => { lamp(x + 147, 300, 170, 0.8, '#a9cfd8', 0.36); lamp(x + 364, 250, 130, 0.8, '#ffdca0', 0.42); lamp(x + 617, 240, 90, 0.75, '#ffdca0', 0.4); lamp(x + 692, 256, 80, 0.65, '#ffdca0', 0.3); });
    else if (st.k === 1) every(320, x => { if (x < st.L.len - 110) lamp(x + 30, 290, 135, 0.75, '#ffcf80', 0.38); hole(x + 260, 390, 150, 0.5); });
    else if (st.k === 2) { if (st.dark < 1) for (const [x, y] of Hs.CANDLES) lamp(x, y - 4, 135, 0.8 * (1 - st.dark), '#ffcf80', 0.6 * (1 - st.dark)); }
    else if (!run) { for (const x of Hs.WALL.diamond) lamp(x, 246, 105, 0.8, '#ffd894', 0.42); hole(...FLOWER, 200 + 150 * st.dia.open, 0.35 + 0.6 * st.dia.open); }
    if (st.eye && st.eye.on && !st.eye.dead) hole(st.eye.x, FY - st.eye.y, 100, 0.8);
    if (run) every(460, q => { const x = q + 80; if (x > 1900) { hole(x, 200, 150, 0.6); Lumen.lamp(x - ox, 175, 200, '#ff4a3a', 0.8 + 0.35 * Math.sin(st.clock * 4.8 + x)); } });
    if (st.k < 3) hole(st.L.len - 44, FY - 80, 150, 0.8);
    d.lineCap = 'round'; d.lineJoin = 'round'; for (const ln of st.tr.lines) { if (ln.hum || run) continue; const f = st.L.em[ln.e].kind === 'eye' ? 1.8 : 1; for (const [w, a] of [[170, 0.13], [110, 0.16], [60, 0.24], [24, 0.3]]) { d.strokeStyle = `rgba(0,0,0,${a})`; d.lineWidth = w * f; d.beginPath(); ln.pts.forEach(([x, y], i) => (i ? d.lineTo(x - ox, FY - y) : d.moveTo(x - ox, FY - y))); d.stroke(); } }
    if (st.coin) hole(st.coin.x, 330, 170, 0.8); ctx.drawImage(d.canvas, 0, 0, W, H);
  }
  let lampN = 0;
  function ray(x0, y0, x1, y1, col, w, a, o = {}) {
    const t = G.clock, l = Math.hypot(x1 - x0, y1 - y0); if (l < 1) return; const f = 0.93 + 0.07 * Math.sin(t * 47 + x0), line = (q, c, al) => { ctx.strokeStyle = c; ctx.globalAlpha = al * a * f; ctx.lineWidth = q * w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
    ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter'; const gl = w > 2 ? 0.55 : 0.85; line(18, col, 0.05 * gl); line(10, col, 0.1 * gl); line(5.6, col, 0.25 * gl); ctx.globalCompositeOperation = 'source-over'; line(3, col, 1); line(1.2, '#fff2e6', 0.95);
    // dust that hangs in the beam
    ctx.fillStyle = '#fff6ea'; for (let i = 0; i < l / 46; i++) { const u = (i * 0.618 + t * 0.05) % 1, q = Math.sin(i * 7.3 + t * 1.4) * 5 * w / l; ctx.globalAlpha = (0.35 + 0.35 * Math.sin(t * 3 + i * 2)) * a; circle(x0 + (x1 - x0) * u - (y1 - y0) * q, y0 + (y1 - y0) * u + (x1 - x0) * q, 0.9); ctx.fill(); } ctx.globalAlpha = 1;
    // and its picture in the floor
    ctx.beginPath(); ctx.rect(Math.min(x0, x1) - 30, FY + 1, Math.abs(x1 - x0) + 60, 118); ctx.clip(); y0 = FY * 2 - y0; y1 = FY * 2 - y1; ctx.globalCompositeOperation = 'lighter'; line(9, col, 0.1); line(2.4, col, 0.32); ctx.restore(); ctx.globalAlpha = 1;
    if (o.lamp !== false && a > 0.6) for (let i = 0, n = Math.min(3, Math.ceil(l / 170)); i < n && lampN < 13; i++) { lampN++; const u = (i + 0.5) / n; Lumen.lamp(x0 + (x1 - x0) * u, FY * 2 - y0 + (y0 - y1) * u, 120, col, 0.4 * Math.min(1.5, w)); }
  }
  // where a beam strikes: a white-hot spot and four short strokes that jump about
  function spark(x, y, col, w = 1) {
    const t = G.clock; A.shine(x, y, 26 * w, 0.8, col); ctx.save(); ctx.fillStyle = '#fffaf0'; circle(x, y, 2.6 * w); ctx.fill(); ctx.strokeStyle = '#fff2d4'; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = i * 1.26 + t * 9 + Math.sin(t * 31 + i) * 0.8, r = (8 + 6 * Math.sin(t * 43 + i * 2)) * w; ctx.lineWidth = i & 1 ? 0.9 : 1.6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); } ctx.restore(); if (lampN < 16) { lampN++; Lumen.lamp(x, y, 100, col, 0.7); }
  }
  function beams(st, t, v) {
    const L = st.L, run = /run|leap|lock2/.test(st.state); lampN = 0;
    if (!run) for (const ln of st.tr.lines) {
      const e = L.em[ln.e], n = ln.pts.length, big = e.kind === 'eye' ? 2.7 : 1, xs = ln.pts.map(p => p[0]); if (Math.max(...xs) < v.x - 40 || Math.min(...xs) > v.x + v.w + 40) continue;
      for (let i = 0; i < n - 1; i++) {
        let [x0, y0] = ln.pts[i]; const [x1, y1] = ln.pts[i + 1]; if (!i && big === 1) { const l = Math.hypot(x1 - x0, y1 - y0) || 1, d = Math.min(l, e.post ? 5 : e.wall ? 11 : 24); x0 += (x1 - x0) / l * d; y0 += (y1 - y0) / l * d; } // (it begins at the glass of its lamp)
        if (ln.hum) { ctx.save(); ctx.setLineDash([3, 9]); ctx.lineDashOffset = -t * 60; ctx.globalAlpha = 0.3 + 0.6 * ln.hum; ctx.strokeStyle = '#ffb23c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, FY - y0); ctx.lineTo(x1, FY - y1); ctx.stroke(); ctx.restore(); } else { ray(x0, FY - y0, x1, FY - y1, colOf(ln, i), big, 1); if (i < n - 2) spark(x1, FY - y1, GOLD, big > 1 ? 0.95 : 0.8); }
      }
      if (!ln.hum) { const [x, y] = ln.pts[n - 1]; if (y < CH - 3 || ln.won) spark(x, FY - y, ln.won ? GREEN : colOf(ln, n - 2), (ln.won ? 1.1 : 0.8) * (big > 1 ? 1.2 : 1)); if (big > 1 && Math.random() < 0.6) A.fx(st, x, FY - y, (X, Y) => FX.sparks(X, Y, 2, '#ffb08a')); }
    }
    for (const c of L.curt) if (seen(v, c.x0, 90)) for (let x = c.x0; x <= c.x1; x += 15) c.on ? ray(x, TOP + 8, x, FY - 2, RED, 1, 1, { lamp: x === c.x0 }) : ray(x, TOP + 8, x, FY - 2, RED, 0.5, 0.12);
    for (const q of L.grids) { const x = gridX(q, st.T); if (!seen(v, x, 120)) continue; const a = q.off ? 0.12 : 1; for (const u of [-0.5, 0, 0.5]) ray(x + u * q.w, TOP + 22, x + u * q.w, FY, RED, 0.9, a, { lamp: !u }); for (const y of [32, 74, 120, 176, 232]) ray(x - q.w / 2, FY - y, x + q.w / 2, FY - y, RED, 0.7, a, { lamp: false }); }
    if (run) for (const z of st.run2.haz) { if (!seen(v, z.x)) continue; if (z.w === 'low') ray(z.x - 12, FY - 10, z.x + 12, FY - 10, RED, 1.1, 1); else if (z.w === 'mid') for (const y of [32, 50, 68]) ray(z.x - 17, FY - y, z.x + 17, FY - y, RED, 1, 1, { lamp: y === 50 }); }
    if (st.eye && st.eye.on && !st.eye.dead) aim(st, t);
  }

  /* ---------- the diamond room ---------- */
  function flower(st, t) {
    const D = st.dia, o = D.open, [x, y] = FLOWER; if (x < st.camX - 300 || x > st.camX + W + 300) return;
    if (o > 0.01) { // the light inside gets out
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.12, r = 112 + o * 160, q = ctx.createRadialGradient(x, y, 10, x, y, r); q.addColorStop(0, `rgba(255,218,140,${0.24 * o})`); q.addColorStop(1, 'rgba(255,196,104,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - 0.13) * r, y + Math.sin(a - 0.13) * r); ctx.lineTo(x + Math.cos(a + 0.13) * r, y + Math.sin(a + 0.13) * r); ctx.fill(); } ctx.restore(); Lumen.lamp(x, y, 160 + 130 * o, '#ffce7a', 0.5 * o);
      if (D.up <= 0) held(st, x, y, 1);
    }
    for (let i = 0; i < 8; i++) { const e = ease(clamp(o * 1.25 - (i % 2) * 0.25, 0, 1)); ctx.save(); ctx.translate(x, y); ctx.rotate(i * TAU / 8 + e * 0.35); ctx.translate(e * 100, 0); ctx.scale(1 - e * 0.64, 1 - e * 0.2); V.petal(); ctx.restore(); }
    if (o < 0.5) { ctx.save(); ctx.translate(x, y); ctx.scale(1 - o * 2, 1 - o * 2); ctx.rotate(o * 9); V.hub(); ctx.restore(); }
  }
  // the diamond in the claw of its rod, which comes down out of the top of the niche
  function held(st, x, y, k, gem = true) { cut(x - 60, 192, 120, 260, () => { V.rod(x, y - 158); V.rod(x, y - 260); }); if (gem) V.diamond(x, y); cut(x - 60, 192, 120, 260, () => { ctx.save(); ctx.translate(x, y); ctx.scale(k, 1); V.claw(); ctx.restore(); }); }
  // a cable from each lever to the lid it lifts; the one that counts now is lit
  function cables(st, t) {
    const q = st.L.eye, E = st.eye, held1 = st.ag[1].lever, line = (P, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); }; ctx.lineJoin = ctx.lineCap = 'round';
    q.lever.forEach((lx, n) => { const now = E.on && !E.dead && n === Math.min(E.n, 3), x = lx + (n === 3 ? 7 : 0), y = TOP + 13 + n * 5, tx = n < 3 ? q.lens[n][0] + 6 : 1240, ty = n < 3 ? FY - q.lens[n][1] - 24 : TOP + 6, P = [[x, FY - 10], [x, y], [tx, y], [tx, Math.max(y + 1, ty)]]; line(P, 5, '#14181f'); line(P, 2.8, now ? (held1 ? GREEN : '#4f8f6c') : '#6a5a40'); line(P.map(([a, b]) => [a + 0.8, b - 0.7]), 0.8, now ? 'rgba(236,255,244,0.8)' : 'rgba(255,232,184,0.4)');
      if (now && held1) { const l1 = FY - 10 - y, l2 = Math.abs(tx - x); ctx.fillStyle = '#f2fff6'; for (let i = 0; i < 6; i++) { const d = (t * 420 + i * 90) % (l1 + l2); circle(d < l1 ? x : x + Math.sign(tx - x) * (d - l1), d < l1 ? FY - 10 - d : y, 3.2); ctx.fill(); } } });
  }
  function treasure(st, t, flip) {
    const D = st.dia, dd = st.L.dia, E = st.eye, x = dd.ped, e = ease(D.up), CAT = FY - 26, live = E.on && !E.dead ? st.L.eye.lever[Math.min(E.n, 3)] : null;
    for (const lx of new Set(st.L.eye.lever)) { const now = lx === live; V.lever(lx, FY); at(lx, FY - 10, now && st.ag[1].lever ? 0.75 : -0.6, () => V.arm(now)); if (now && !flip) Lumen.lamp(lx, FY - 40, 70, GREEN, 0.9); }
    // the pillar comes up through the floor, the claw lays the diamond on it and goes back up, and the glass is over it
    if (D.up > 0) {
      cut(x - 60, 100, 120, FY - 100 + (flip ? 0 : 4), () => V.pillar(x, FY + (1 - e) * 62)); const gy = FY - 64, u = D.swapped ? 1 : clamp(D.swap / S.swapT, 0, 1), dy = FLOWER[1] + (gy - 4 - FLOWER[1]) * e, off = D.up >= 1 ? st.clawT = Math.min(1, (st.clawT || 0) + (flip ? 0 : 0.03)) : st.clawT = 0;
      if (!D.swapped) { if (off < 1 && !flip) { if (off) { held(st, x, dy - ease(off) * 130, 1 + 0.25 * Math.sin(off * Math.PI), false); V.diamond(x, dy); } else held(st, x, dy, 1); } else at(x + u * 22, dy - Math.sin(u * Math.PI) * 12, u * 0.3, () => V.diamond()); if (!flip) { Lumen.lamp(x, dy, 120, '#ffd07a', 0.45); for (let i = 0; i < 3; i++) { const a = t * 1.7 + i * 2.1, X = x + Math.cos(a) * 27, Y = dy + Math.sin(a * 1.3) * 18, r = 2.6 + 2 * Math.sin(t * 6 + i * 2); if (r > 1) { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const q = j * TAU / 8, s = j & 1 ? r * 0.4 : r * 1.8; ctx.lineTo(X + Math.cos(q) * s, Y + Math.sin(q) * s); } ctx.fill(); } } } }
      if (u > 0.02) V.globe(x - (1 - u) * 26, gy - 9 - Math.sin(u * Math.PI) * 10); if (!flip) st.domeUp = D.swapped ? Math.max(0, (st.domeUp || 0) - 0.05) : D.lift; if (e > 0.6) { ctx.globalAlpha *= clamp((e - 0.6) * 4, 0, 1); V.dome(x, FY - 50 - (st.domeUp || 0) * 44); if (!flip) ctx.globalAlpha = 1; } if (D.swap > 0 && !D.swapped && !flip) HUD.meter(x, FY - 180, 66, u, C.gold);
    }
    // the cat, who has slept through it all
    const c = st.state === 'cat' ? D.cat : D.button ? 9 : 0, pose = c < 0.3 ? 0 : c < 1.05 ? 1 : c < 1.6 ? 2 : c < 1.95 || c > 2.7 ? 3 : 4, step = pose < 2 ? 0 : pose === 2 ? 2 : 8; V.cushion(dd.cat, FY); ctx.save(); ctx.translate(dd.cat + step, CAT); ctx.scale(1, pose ? 1 : 1 + Math.sin(t * 1.8) * 0.03); V.cat(pose); ctx.restore(); V.alarm(!!D.button, dd.btn, FY);
    if (!pose && !flip) for (let i = 0; i < 2; i++) { const q = (t * 0.45 + i * 0.5) % 1; ctx.globalAlpha = Math.sin(q * 3.1); text('z', dd.cat + 30 + q * 12, FY - 54 - q * 24, 11 + q * 6, '#f6efe0', 'center'); ctx.globalAlpha = 1; }
  }
  function eye(st, t) {
    const E = st.eye, x = E.x, y = FY - E.y; V.rail(652, 1230, TOP - 5);
    if (E.dead > 0) { V.trolley(x, TOP + 4); if (E.dead < 3) { ctx.strokeStyle = '#1c2126'; ctx.lineCap = 'round'; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 9, TOP + 12); ctx.quadraticCurveTo(x + s * 20, TOP + 36, x + s * 9 + Math.sin(t * 5 + s) * 6, TOP + 58); ctx.stroke(); } if (Math.random() < 0.3) A.fx(st, x + 9, TOP + 58, (X, Y) => FX.sparks(X, Y, 3, '#ffd08a')); } return; }
    for (let q = y - 56; q > TOP - 8; q -= 13) V.link(x, q); V.trolley(x, TOP + 4); // the chain it hangs on
    const a = Math.atan2(FY - E.ty - y, E.tx - x), tg = st.ag[E.tgt], wind = E.ph === 'wind' ? clamp(E.t / S.eyeWind, 0, 1) : E.ph === 'fire' ? 1 : 0, sh = (wind * 2 + E.hurt * 7) * (reduceMotion ? 0.2 : 1), la = E.ph === 'rest' ? Math.atan2(FY - 34 - y, tg.x - x) : a;
    if (wind > 0) A.shine(x, y, 70 + 50 * wind, 0.6 * wind, '#ff6a48'); Lumen.lamp(x + Math.cos(la) * 30, y + Math.sin(la) * 30, 120 + 70 * wind, '#ff4a34', 0.7 + 0.4 * wind);
    ctx.save(); ctx.translate(x + Math.sin(t * 71) * sh, y + Math.cos(t * 57) * sh); V.eye(E.n, 0, 0); ctx.save(); circle(0, 0, 24.5); ctx.clip(); V.iris(Math.cos(la) * 7, Math.sin(la) * 7); ctx.restore();
    const r = st.L.rcv[3], c = Math.max(E.n >= 3 ? 0.2 + 0.52 * r.lid : 0.16 + 0.12 * wind, E.blink > 0 ? Math.sin(E.blink * Math.PI) : 0, E.hurt > 0.3 ? 0.9 : 0); ctx.save(); circle(0, 0, 25.4); ctx.clip(); for (const s of [-1, 1]) { ctx.save(); ctx.scale(1, s); V.eyelid(0, -26 + 27 * c); ctx.restore(); } ctx.restore();
    ctx.save(); ctx.rotate((la - 1.57) * 0.2); ctx.translate(0, wind * 6); for (const s of [1, -1]) { ctx.save(); ctx.scale(s, 1); V.brow(); ctx.restore(); } ctx.restore();
    if (E.n >= 3) { const o = 1 - r.lid, q = 54 + Math.sin(t * 7) * 2; A.ring(0, 0, q, q, GREEN, { a: 0.5 + 0.4 * o }); if (E.hold > 0) { ctx.strokeStyle = GREEN; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 60, -1.57, -1.57 + TAU * Math.min(1, E.hold / (S.lensT * 1.7))); ctx.stroke(); } for (let i = 0; i < 4; i++) { const q = (t * 0.55 + i / 4) % 1; A.smoke(i, 28 + q * 16, -20 - q * 62, 0.3 + q * 0.5, 0.75 * (1 - q)); } if (Math.random() < 0.12) A.fx(st, x + 30, y - 20, (X, Y) => FX.sparks(X, Y, 3, '#ffd08a')); } ctx.restore();
  }
  // the thin line that follows somebody, then stands still: get out of it, or get the mirror up
  function aim(st, t) {
    const E = st.eye; if (E.ph !== 'wind') return; const x = E.tx, y = FY - E.ty, u = clamp(E.t / S.eyeWind, 0, 1), lock = E.locked, col = lock ? '#fff6ee' : '#ff9a86', r = lock ? 16 : 46 - 28 * u;
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = lock ? 2.4 : 1.3; ctx.globalAlpha = lock ? 0.95 : 0.4 + 0.5 * u; if (!lock) { ctx.setLineDash([5, 7]); ctx.lineDashOffset = -t * 90; } ctx.beginPath(); ctx.moveTo(E.x, FY - E.y); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.translate(x, y); ctx.rotate(lock ? 0 : t * 2.4); ctx.lineWidth = 3; circle(0, 0, r); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(r - 7, 0); ctx.lineTo(r + 7, 0); ctx.stroke(); } ctx.restore();
  }

  /* ---------- the run ---------- */
  function run(st, t, v, flip) {
    const L = st.L, R = st.run2, end = L.run.end; if (!flip && (st.state !== 'cat' || st.dia.button)) for (let x = Math.floor((v.x - 100) / 460) * 460 + 80; x < v.x + v.w + 200; x += 460) if (x > 1900) A.beacon(x, TOP + 6, t + x, 0.9);
    if (seen(v, end, 320)) {
      if (!flip) { V.vent(st.state === 'leap', end + 18, TOP + 8); Lumen.lamp(end + 18, TOP + 24, 120, '#a9d0d0', 1); } V.ramp(end - 150, FY);
      if (st.state === 'run' && !flip) { const u = (t * 1.6) % 1; ctx.lineCap = ctx.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const X = end - 96 + i * 34, Y = 296 - i * 27, a = clamp(1.4 - Math.abs(u * 3 - i), 0.2, 1); for (const [w, c] of [[8, '#1c1210'], [4.6, '#ffd36b']]) { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(X - 9, Y + 8); ctx.lineTo(X + 6, Y - 6); ctx.moveTo(X - 6, Y - 7); ctx.lineTo(X + 7, Y - 7); ctx.lineTo(X + 7, Y + 6); ctx.stroke(); } } ctx.globalAlpha = 1; }
    }
    if (!R) return;
    for (const z of R.haz) {
      if (!seen(v, z.x, 320)) continue; const x = z.x;
      if (z.w === 'low' || z.w === 'mid') { const h = z.w === 'low' ? 10 : 68, q = z.w === 'low' ? 15 : 20; for (const s of [-1, 1]) V.post(h, x + s * q, FY); }
      else if (z.w === 'crate') { if (!z.hit) V.crate(x, FY); else if (z.hit < 0.5 && !flip) { ctx.globalAlpha = 1 - z.hit * 2; for (let i = 0; i < 5; i++) at(x + (i - 2) * 14 + z.hit * 90 * (i - 1), FY - 8 - Math.sin(z.hit * 6) * 26, z.hit * 9 + i, () => V.bit()); ctx.globalAlpha = 1; } }
      else if (z.w === 'pipe') { V.fallen(x, FY); if (!flip) puffs(x, FY - 46, 7, 74, t, 1); }
      else if (z.w === 'net') { const d = x - st.ag[1].x, out = z.by[0] || z.by[1] || d < -30; A.goon(x + 44, FY, { s: 1.3, face: -1, t, pose: d < 260 && !out ? 'stand' : out ? 'startle' : 'walk', net: !out }); }
      else { const u = clamp((z.go || 0) / 0.5, 0, 1), e = ease(u); at(x + 40 - e * 26, FY - e * 3 - Math.sin(e * Math.PI) * 24, -e * 1.42, () => A.goon(0, 0, { s: 1.15, face: -1, t, pose: u > 0 && u < 1 ? 'startle' : u >= 1 ? 'fist' : 'run' })); if (u >= 1 && !z.boom && !flip) { z.boom = 1; Sfx.play('spyvaultTrip'); A.fx(st, x - 10, FY, (X, Y) => FX.dust(X, Y, -1, 7)); } }
    }
    const gate = (x, u) => cut(x - 34, TOP, 68, CH + 2, () => V.gate(x, FY - (1 - u) * CH)); for (const q of R.gates) if (seen(v, q.x, 40)) { const u = Math.min(1, q.t * 5); gate(q.x, u * u); } if (st.lastSlam) { if (!flip) st.lsT = Math.min(1, (st.lsT || 0) + 0.09); gate(end - 200, st.lsT || 0); }
  }

  /* ---------- Pip and Bo ---------- */
  function hero(st, a, x, y, s) {
    const f = a.face, o = { s, face: f, vx: a.vx, vy: a.vy, air: !a.ground || a.air, mood: a.frizz > 1 ? 'dizzy' : st.coin || st.state === 'run' && a.trip <= 0 && a.x - st.wave < 230 ? 'scared' : a.mirror ? 'fierce' : '' }, D = st.dia, lift = D && D.up >= 1 && !D.swapped && lifting(st, a);
    if (a.flat > 0 && st.coin) { o.sy = 0.16; o.sx = 1.9; o.mood = 'dizzy'; o.vx = 0; }
    else if (a.slideT > 0) { o.sy = 0.72; o.sx = 1.2; o.rot = -0.95 * f; o.air = true; o.hands = [[-f * 12, -14], [-f * 13, -6]]; y += 3; }
    else if (a.duck) { o.pose = 'crouch'; o.sy = 0.66; o.sx = 1.16; o.vx = 0; }
    else if (lift) { o.vx = 0; o.face = Math.sign(D && st.L.dia.ped - a.x) || f; o.hands = a.id === 0 ? [[o.face * 13, -20 - D.lift * 14], [o.face * 8, -18 - D.lift * 15]] : [[o.face * 16, -24], [o.face * 13, -20]]; }
    else if (a.mirror) { o.pose = 'carry'; o.gaze = [0.2 * f, -0.9]; }
    else if (a.lever) { o.hands = [[f * 12, -17], [f * 9, -14]]; o.rot = -0.14 * f; o.mood = 'fierce'; o.vx = 0; }
    if (a.air) { o.pose = 'hang'; o.rot = 0.2; } if (a.trip > 0) { o.rot = 0.55 * f * Math.min(1, a.trip * 3); o.mood = 'dizzy'; }
    Lens.hero(a.id, x, y, o); return lift;
  }
  function agent(st, a, t) {
    const x = a.x, y = FY - a.y, f = a.face, D = st.dia, i = st.gold ? 2 : 1; Quill.bare(() => { ctx.fillStyle = 'rgba(9,10,20,0.42)'; ctx.beginPath(); ctx.ellipse(x - 2, FY + 1.5, 17 - Math.min(9, a.y * 0.08), 3.4, 0, 0, TAU); ctx.fill(); if (a.id === 0 && !a.mirror && !(D && D.up >= 1)) at(x - f * 11, y - 19, f * 1.1, () => V.glass(0)); }); // (on the back while it isn't used)
    if (D && D.swapped && a.id === 1) K.briefcase(x - f * 13, y - 14 - Math.abs(Math.sin(t * 14)) * (Math.abs(a.vx) > 40 ? 3 : 0), 0.72, { rot: -f * 0.2 });
    if (a.inv > 0 && Math.floor(t * 16) % 2) ctx.globalAlpha = 0.55; const lift = hero(st, a, x, y, 1.22); ctx.globalAlpha = 1; if (a.frizz > 0) puffs(x, y - 48, 3, 40, t, Math.min(1, a.frizz) * 0.6);
    if (a.mirror && !lift) Quill.bare(() => {
      const an = f > 0 ? TILT[a.tilt] : Math.PI - TILT[a.tilt], caught = st.tr.flash && st.tr.flash.includes(a.id), n = (an + Math.PI / 2) / 2, my = y - S.mirH + 4; a.look = a.look === undefined ? n : a.look + (n - a.look) * 0.3; at(x, my + 34, f * 0.04, () => V.stick()); at(x, my, Math.PI / 2 - a.look, () => V.glass(i)); if (caught) { A.shine(x, my, 30, 0.7, '#fff0c0'); Lumen.lamp(x, my, 80, '#fff0c0', 0.55); return; }
      for (let j = 0; j < 6; j++) { const u = (t * 0.9 + j / 6) % 1; ctx.globalAlpha = Math.sin(u * 3.14) * 0.85; ctx.fillStyle = '#ffe9a0'; circle(x + Math.cos(an) * (18 + u * 92), my - Math.sin(an) * (18 + u * 92), 2.4 - u); ctx.fill(); } ctx.globalAlpha = 1; // where a beam would go
    });
  }
  return { backdrop, draw, pictures };
};

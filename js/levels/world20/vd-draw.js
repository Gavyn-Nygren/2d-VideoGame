/* Pip & Bo - 20-1 Volcano Dragon: how it is drawn (Dec 2026). The rules are in volcano-dragon.js and vd-parts.js, the ground in
   vd-land.js, the lava in vd-lava.js, the views in vd-views.js, the painters in vd-village.js and vd-props.js. Everything here only looks at G.mst; nothing changes the game. */
'use strict';

const VD_NOOK = [[9180, 2110, 0], [9330, 2360, 1], [9640, 2030, 2], [5466, 2702, 2, 0.84]]; // hollows in the rock: [x, floor, what is in it, how big]
const VDS = 1.68; // how big the two are drawn

// what stands along the way: [x, kind, option, dy]. Behind the ground (its foot is hidden a little)
function vdDeco() {
  const Q = VDW(), X = VDX, L = [], at = (x, k, o = 0, dy = 0) => L.push({ x, k, o, y: Q.f(x) + 5 + dy }), F = (a, b, s, fn) => { let i = 0; for (let x = a; x < b; x += s) fn(x, i++); };
  for (const [x, k, w, h, n] of [[-560, 3, 200, 150, ''], [-300, 1, 180, 176, ''], [-60, 0, 210, 150, 'BAKERY'], [205, 7, 190, 178, ''], [452, 2, 216, 146, 'TOYS'], [860, 4, 200, 170, 'INN'], [1090, 1, 176, 140, '']]) at(x, 'house', { k, w, h, n });
  at(325, 'well'); at(700, 'stall', 0); at(980, 'stall', 1); at(1200, 'stall', 2); for (const x of [70, 330 + 250, 1000, 1290]) at(x, 'lamp'); at(1480, 'board', 'TO THE DRAGON'); F(-160, 1300, 122, (x, i) => { if (Math.abs(x - 860) > 60) at(x + (i * 37) % 40, 'folk', i); }); at(1360, 'goat', 1);
  for (const [x, k, o] of [[1580, 'goat', 0], [1690, 'cairn', 1], [1890, 'knight', 0], [2070, 'goat', 3], [2230, 'dead', 1], [2330, 'cairn', 2], [2460, 'vent', 0], [2640, 'knight', 1], [2790, 'dead', 2], [2930, 'vent', 1], [3080, 'dead', 3], [3180, 'board', 'GO HOME'], [3380, 'knight', 2], [4520, 'knight', 1], [4600, 'cairn', 1], [4690, 'lamp', 0], [5060, 'goat', 2], [5140, 'cairn', 3], [5230, 'board', 'HOT TUB'], [5390, 'knight', 0], [5500, 'lamp', 0], [5660, 'vent', 0], [5770, 'duck', 0], [6300, 'vent', 1], [6420, 'lamp', 0], [6910, 'lamp', 0], [7000, 'vent', 2], [7470, 'knight', 1], [7540, 'lamp', 0], [8858, 'lamp', 0], [9350, 'goat', 3], [9440, 'lamp', 0], [9610, 'knight', 1], [10286, 'board', 'PLEASE KNOCK']]) at(x, k, o);
  for (const [x, k, o] of [[10620, 'gold', 150], [10740, 'gift', 1], [10790, 'gift', 2], [11400, 'gold', 240], [11130, 'chair', 0], [11640, 'gold', 190], [11330, 'gift', 0], [11600, 'gift', 3]]) at(x, k, o);
  // the banks of the river on the way home
  F(11980, 19600, 210, (x, i) => { const k = ['dead', 'bone', 'dead', 'crag', 'dead', 'knight', 'crag'][i % 7]; at(x + (i * 53) % 70, k, i, -14); }); F(19880, 27200, 180, (x, i) => at(x + (i * 47) % 60, 'glass', i, -8)); F(27440, 34800, 150, (x, i) => { const k = ['pine', 'crag', 'pine', 'pine', 'goat', 'pine', 'lamp'][i % 7]; at(x + (i * 53) % 60, k, i, k === 'goat' ? -44 : -14); });
  for (let i = L.length - 1; i >= 0; i--) if (L[i].x > 11700 && Q.ramps.some(([a, b]) => L[i].x > a - 40 && L[i].x < b + 60)) L.splice(i, 1); // nothing stands in the air over a jump
  for (const [i, g] of Q.gates.entries()) L.push({ x: g, k: 'gate', o: i, y: Q.f(g) });
  for (const [x, k, w, h, n] of [[36060, 2, 200, 160, ''], [36270, 5, 180, 180, 'BAKERY'], [36860, 0, 216, 150, 'INN'], [37080, 3, 190, 178, ''], [37300, 6, 200, 150, ''], [37540, 1, 200, 170, '']]) at(x, 'house', { k, w, h, n }); at(36170, 'stall', 0); at(36990, 'stall', 1); for (const x of [36000, 36380, 36740, 37180]) at(x, 'lamp'); at(36420, 'well'); F(36020, 37300, 74, (x, i) => { at(x + (i * 31) % 30, i % 6 === 5 ? 'goat' : 'folk', i + 2); });
  return L.sort((a, b) => (a.k === 'house' ? 0 : a.k === 'stall' || a.k === 'well' ? 1 : 2) - (b.k === 'house' ? 0 : b.k === 'stall' || b.k === 'well' ? 1 : 2) || a.x - b.x);
}

Object.assign(MODES.dragon, {
  /* ----- what lies behind ----- */
  at(x) { let i = 0; while (i < VD_SKY.length - 2 && x >= VD_SKY[i + 1][0]) i++; const [a, set, k0, l0] = VD_SKY[i], [b, , k1, l1] = VD_SKY[i + 1], u = Math.round(clamp((x - a) / (b - a), 0, 1) * 80) / 80, w0 = k0.wash, w1 = k1.wash; return { i, u, l0, l1, set, K: { dusk: (k0.dusk || 0) + ((k1.dusk || 0) - (k0.dusk || 0)) * u, wash: w0 && w1 && [tMix(w0[0], w1[0], u), w0[1] + (w1[1] - w0[1]) * u] } }; },
  backdrop() {
    const st = G.mst, V = Cam.view(), cx = V.x + V.w / 2, cy = V.y + V.h / 2, q = this.at(cx), key = q.i + '|' + q.u;
    if (st.look !== key) { st.look = key; const o = {}; for (const n in q.l1) { const a = q.l0[n], b = q.l1[n]; o[n] = typeof b === 'number' ? a + (b - a) * q.u : Array.isArray(b) ? b.map((v, j) => a[j] + (v - a[j]) * q.u) : tMix(a, b, q.u); } Lumen.look(o); C.life = cx < 3200 ? 'birds' : ''; }
    const up = x => { const y = x < 3260 ? 4470 : x < 5250 ? 3790 : x < 7566 ? 2480 : x < 10492 ? 2440 : null; return y === null ? 0 : clamp((y - cy) * 0.5, 0, 640); }, e = VD_EDGE.findIndex(b => b[0] > V.x - 260 && b[0] < V.x + V.w + 260), E = VD_EDGE[e], draw = (x, a, b) => { const p = this.at(x); ctx.save(); if (a > -30 || b < W + 30) { ctx.beginPath(); ctx.rect(a, -30, b - a, H + 60); ctx.clip(); } VDV.draw(p.set, cx - W / 2, up(x), p.K); ctx.restore(); };
    if (E && E[0] > V.x && E[0] < V.x + V.w) { const X = Cam.sx(E[0]); draw(Math.min(cx, E[0] - 6), -40, X); draw(Math.max(cx, E[0] + 6), X, W + 40); } else draw(cx, -40, W + 40);
    if (E) { ctx.save(); ctx.translate(Cam.sx(E[0]), Cam.sy(VDW().f(E[0]) + E[2])); ctx.scale(Cam.z, Cam.z); blitSprite(VDV.pier(e), 0, 0); ctx.restore(); } this.next0(cx); this.back1(st, V); return true;
  },
  // the next view and its pier: the painters in the background get to them as soon as the game is on its way (they may need ten
  // seconds for one), the page itself only when they are near
  next0(cx) { const n = VD_EDGE.findIndex(b => b[0] > cx); if (n < 0) return; const x = VD_EDGE[n][0], near = x < cx + 2600; if (near || Painters.on && !Loading.on) VDV.ahead(this.at(x + 2).set); if (near) VDV.pier(n); },
  // light in the back: the glass that glints, sparks that rise
  back1(st, V) { const cx = V.x + V.w / 2, t = reduceMotion ? 0 : G.clock;
    if (cx > 19700 && cx < 27300) for (let k = 0; k < 14; k++) { const h = hash(k, 88), x = ((h % 1300 - cx * 0.16) % 1200 + 1200) % 1200 - 100, y = 60 + (h >>> 11) % 380, a = Math.max(0, Math.sin(t * 1.6 + k * 1.7)); ctx.fillStyle = `rgba(255,255,255,${0.75 * a})`; ctx.beginPath(); const r = 9 * a; ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); }
    if (cx > 11900 && cx < 19700 || cx > 5130 && cx < 7490) for (let k = 0; k < 26; k++) { const h = hash(k, 19), x = ((h % 1100 - cx * 0.3 + t * (20 + h % 30)) % 1060 + 1060) % 1060 - 50, y = H - ((t * (26 + (h >>> 7) % 40) + (h >>> 13) % 560) % 580); ctx.fillStyle = `rgba(255,${150 + h % 80},80,${0.5 + 0.4 * Math.sin(t * 5 + k)})`; circle(x + Math.sin(t + k) * 14, y, 1.2 + (h % 3) * 0.7); ctx.fill(); }
  },

  /* ----- things along the way ----- */
  deco(d, t, st) {
    const { x, y, o } = d, at = (key, w, h, ox, oy, paint, k = 1.2) => blitSprite(artSprite(key, w, h, ox, oy, paint, k), x, y), night = x > 27000, party = night && st.part === 'party', lamp = (dx, dy, r, k, col = '#ffc470') => Lumen.lamp(x + dx, y + dy, r, col, k);
    if (d.k === 'house') { const lit = night || x > 1500; at('vdHs' + o.k + '|' + o.w + o.n + lit, o.w + 110, o.h + o.w * 0.42 + 90, o.w / 2 + 55, o.h + o.w * 0.42 + 60, c => VDP.chalet(c, o.w, o.h, o.k, o.n, lit)); if (lit) { for (const s of [-0.31, 0.31]) lamp(s * o.w, -o.h * 0.76, 120, 0.62); lamp(o.w * 0.17, -40, 90, 0.4); } return; }
    if (d.k === 'folk') { const S = st.home, near = Math.abs(st.h[0].x - x) < 300, scare = !night && S.s >= 1 && S.s < 5; ctx.save(); ctx.translate(x, y - 5); VDP.folk(t + o * 0.7, { k: o, scared: scare, up: party ? 1 : scare ? 0.75 : S.s === 0 && !night ? (o % 3 === 1 ? 0.8 : 0) : near ? 0.6 : 0, look: clamp((st.c.x - x) / 260, -1, 1) }); ctx.restore(); return; }
    if (d.k === 'goat') { if (night && x < 35500) at('vdLedge' + (o & 1), 190, 110, 95, 22, c => VDP.ledge(c, o & 1)); ctx.save(); ctx.translate(x, y); const f = st.h[0].x < x ? -1 : 1; ctx.scale(1.1 * f, 1.1); VDP.goat(t + o, { k: o, eat: Math.abs(st.h[0].x - x) > 260 && !party, up: party || (st.part === 'surf' && Math.abs(st.h[0].x - x) < 300) }); ctx.restore(); return; }
    if (d.k === 'lamp') { at('vdLamp', 60, 130, 20, 120, c => VDP.lamp(c), 1.4); lamp(20, -90, 170, 0.85); return; } if (d.k === 'board') { at('vdBd' + o, 260, 80, 130, 66, c => VDP.board(c, o), 1.4); return; } if (d.k === 'well') { at('vdWell', 134, 156, 67, 142, c => VDP.wishwell(c)); return; } if (d.k === 'stall') { at('vdSt' + o, 170, 150, 85, 136, c => VDP.stall(c, o)); return; }
    if (d.k === 'cairn') { at('vdCn' + o, 70, 90, 35, 80, c => VDP.cairn(c, o)); return; } if (d.k === 'knight') { at('vdKn' + o % 3, 100, 176, 50, 160, c => VDP.knight(c, o % 3)); return; } if (d.k === 'gift') { at('vdGf' + o, 90, 90, 45, 80, c => VDP.gift(c, o)); return; } if (d.k === 'chair') { at('vdCh', 74, 116, 37, 106, c => VDP.chair(c)); return; }
    if (d.k === 'gold') { at('vdGd' + o, o * 1.6, o * 0.74, o * 0.8, o * 0.66, c => VDP.gold(c, 0, 0, o, o)); if (Math.random() < 0.04) FX.glint(x + _fxR(-0.4, 0.4) * o, y - _fxR(0.05, 0.4) * o); lamp(0, -o * 0.3, o * 0.9, 0.4, '#ffd060'); return; }
    if (d.k === 'dead') { if (x > 11000) { at('vdBt' + o % 5, 200, 210, 100, 190, c => VDV.burnt(Quill.raw(c), 0, 6, 120 + o % 5 * 14, o % 5 + 3, 0.8)); if (o % 2) lamp(0, -70, 80, 0.45, '#ff8a3c'); } else at('vdDt' + o % 5, 180, 200, 90, 184, c => Brush.tree(c, 0, 6, 110 + o % 5 * 16, { trunk: '#6d594b' }, o % 5 + 2, 'dead')); return; }
    if (d.k === 'pine') { at('vdPn' + o % 5, 150, 200, 75, 186, c => Brush.tree(c, 0, 6, 120 + o % 5 * 14, { leaf: ['#3f6650', '#4a7358', '#365a4c', '#587a58', '#446a52'][o % 5], trunk: '#4f4038' }, o % 5 + 3, 'pine')); return; }
    if (d.k === 'crag') { const col = x < 20000 ? '#6f5750' : '#687078'; at('vdCg' + col + o % 4, 200, 130, 100, 112, c => { Brush.rock(c, -20, 10, 120, { mid: col }, o % 4 + 1); Brush.rock(c, 46, 12, 76, { mid: tMix(col, '#e0d0b8', 0.14) }, o % 4 + 7); }); return; } if (d.k === 'bone') { at('vdBn' + o % 2, 200, 130, 95, 116, c => VDP.bones(c, o % 2)); return; }
    if (d.k === 'glass') { at('vdGl' + o % 6, 220, 200, 110, 176, c => VDP.glass(c, o % 6)); if (o % 2) lamp(0, -50, 130, 0.5, ['#7fc4d8', '#a898d0', '#8fd0b8'][o % 3]); return; }
    if (d.k === 'vent') { at('vdMound', 110, 50, 55, 34, c => VDP.mound(c)); lamp(0, -20, 90, 0.7, '#ff9a4a'); if (Math.random() < 0.1) FX.smoke(x + _fxR(-6, 6), y - 24, 1, 'rgba(216,204,196,0.5)', 12); if (Math.random() < 0.05) FX.sparks(x, y - 20, 1, '#ffb04a', -1.57, 0.5, 150); return; }
    if (d.k === 'duck') { ctx.save(); ctx.translate(x, y - 1); ctx.scale(1.25, 1.25); blitSprite(artSprite('vdDuck', 72, 60, 32, 52, c => VDP.duck(c), 1.6), 0, 0); ctx.restore(); return; }
    if (d.k === 'gate') { at('vdGate' + o, 250, 300, 125, 250, c => VDP.gate(c, o), 1.1); for (const s of [-92, 92]) lamp(s, -236, 130, 0.7, '#ff9a4a'); const w = st.race.leg > o; if (w && st.t - (st.race.pop || 0) < 1.6 && st.race.leg === o + 1) lamp(0, -180, 260, 0.8); }
  },
  sky1(st, t) { // ropes of flags over the village
    if (st.look && Cam.see(500, 4500, 1100)) for (const [a, b] of [[-150, 105], [105, 330], [330, 560], [760, 980], [980, 1166]]) VDP.flags(a, 4596 - 158, b, 4596 - 150 - (b % 3) * 8, t, 30); if (Cam.see(36560, 8200, 1200)) { const y = VDW().f(VDX.cake); for (const [a, b] of [[36080, 36270], [36270, 36560], [36560, 36860], [36860, 37080], [37080, 37300]]) { VDP.flags(a, y - 172, b, y - 178, t, 34); for (let i = 1; i < 4; i++) { const u = i / 4, x = a + (b - a) * u, yy = y - 174 + Math.sin(u * 3.14) * 34; ctx.save(); ctx.translate(x, yy); ctx.rotate(Math.sin(t * 1.4 + i + a) * 0.1); ctx.scale(0.8, 0.8); this.lan(); ctx.restore(); } Lumen.lamp((a + b) / 2, y - 130, 190, '#ffc470', 0.7); } }
  },

  /* ----- the machines ----- */
  // a rope: dark, then its own colour, then the twist in it
  rope(q, w = 3) { ctx.beginPath(); for (let i = 0; i < q.length; i += 2) ctx.lineTo(q[i], q[i + 1]); ctx.strokeStyle = VDI; ctx.lineWidth = w + 1.8; ctx.stroke(); ctx.strokeStyle = '#b59c70'; ctx.lineWidth = w; ctx.stroke(); ctx.setLineDash([1.2, w * 1.1]); ctx.strokeStyle = 'rgba(70,46,30,0.6)'; ctx.stroke(); ctx.setLineDash([]); },
  lan() { blitSprite(artSprite('vdLan', 30, 40, 15, 3, c => VDP.lantern(c), 1.6), 0, 0); },
  bridge0(st, t) {
    const X = VDX, B = st.bridge, [a, b] = X.bridge, f = x => 3888 + Math.sin(clamp((x - a) / (b - a), 0, 1) * Math.PI) * 44, w = x => { let d = 0; for (const h of st.h) if (h.plat && h.plat.k === 'bridge') d += 3 * Math.max(0, 1 - Math.abs(h.x - x) / 90); return d + Math.sin(t * 2.2 + x * 0.02) * 1.4 * Math.sin(clamp((x - a) / (b - a), 0, 1) * 3.14); }, x0 = B.lit ? Math.max(a, B.front) : a; if (x0 >= b) { this.posts(a, b); return; }
    const along = (dy, sag) => { const q = []; for (let x = x0; x <= b; x += 16) q.push(x, f(x) + dy + w(x) + (sag ? 8 * Math.abs(Math.sin((x - a) / 86 * 3.14)) : 0)); q.push(b, f(b) + dy); return q; }; this.rope(along(-52, 1), 3.2); for (let x = Math.ceil(x0 / 43) * 43; x < b; x += 43) this.rope([x, f(x) - 50 + w(x) + 8 * Math.abs(Math.sin((x - a) / 86 * 3.14)), x, f(x) + w(x)], 1.7); this.rope(along(9, 0), 2.6);
    for (let x = Math.ceil((x0 - 6) / 21) * 21; x < b; x += 21) { const q = Math.round(x / 21) % 4, hot = B.lit && x < B.front + 130, y = f(x) + w(x); ctx.save(); ctx.translate(x, y + 5); ctx.rotate((f(x + 6) - f(x - 6)) / 12 + ((q * 7) % 3 - 1) * 0.03); blitSprite(artSprite('vdPlk' + q + (hot ? 'h' : ''), 26, 18, 13, 8, c => VDP.plank(c, q, hot), 1.6), 0, 0); ctx.restore(); }
    if (B.lit && B.front < b) for (let i = 0; i < 9; i++) { const x = x0 + i * 13, y = f(x) + w(x) + 4, s = (2.6 - i * 0.24) * (0.8 + 0.3 * Math.sin(t * 12 + i * 2)); VDP.flame(x, y, s, t * 0.8 + i); if (i < 4) VDP.flame(x + 5, y - 46, s * 0.7, t + i); } if (B.lit && B.front < b) Lumen.lamp(x0 + 30, 3860, 260, '#ff9a4a', 1); this.posts(a, b);
  },
  posts(a, b) { for (const x of [a - 8, b + 10]) blitSprite(artSprite('vdPost', 40, 140, 20, 116, c => VDP.post(c), 1.3), x, VDW().f(x < 4000 ? a - 14 : b + 20)); },
  lift0(st, t) { // the tower, the ropes and the platform
    const X = VDX, L = st.lift, cx = X.lift + X.liftW / 2, top = 2372, V = Cam.view(), see = (y0, y1) => y0 < V.y + V.h && y1 > V.y; for (let y = 3870 - 200; y > top - 60; y -= 200) if (see(y, y + 210)) blitSprite(artSprite('vdRig', 230, 216, 115, 10, c => VDP.rig(c), 1.1), cx, Math.max(top, y)); if (see(top - 120, top + 60)) blitSprite(artSprite('vdRigTop', 290, 124, 145, 100, c => VDP.rigTop(c), 1.1), cx, top);
    const wy = clamp(top + 60 + (3870 - L.y), top + 40, 3800); this.rope([cx, Math.max(top, V.y - 20), cx, Math.min(wy + 4, V.y + V.h + 20)], 2.4); if (see(wy - 10, wy + 64)) blitSprite(artSprite('vdWt', 64, 74, 32, 8, c => VDP.weight(c), 1.2), cx, wy);
    for (const s of [-1, 1]) { this.rope([cx + s * 78, Math.max(top, V.y - 20), cx + s * 78, Math.min(L.y, V.y + V.h + 20)], 2.8); if (see(top - 30, top + 40)) { ctx.save(); ctx.translate(cx + s * 78, top + 8); ctx.rotate(-L.y * 0.05 * s); blitSprite(artSprite('vdWh', 56, 56, 28, 28, c => VDP.wheel(c, 24), 1.4), 0, 0); ctx.restore(); } }
    blitSprite(artSprite('vdDeck', 214, 50, 107, 10, c => VDP.deck(c), 1.4), cx, L.y); if (!L.done) { const q = L.hitT > 0 ? L.hitT / 0.3 : 0; ctx.save(); ctx.translate(X.lift + 100, L.y); ctx.scale(1 + q * 0.12, 1 - q * 0.3); blitSprite(artSprite('vdPlate', 70, 46, 35, 40, c => VDP.plate(c), 1.5), 0, 0); ctx.restore(); if (L.both && L.still > 0.5) Lumen.lamp(X.lift + 100, L.y - 20, 80, '#ff8a6a', 0.5 + 0.3 * Math.sin(t * 7)); }
    // lanterns on iron arms, one to every second piece
    for (let y = 3870 - 160; y > top + 40; y -= 400) if (see(y - 10, y + 60)) for (const s of [-1, 1]) { const x = cx + s * 107; ctx.save(); ctx.translate(x, y); ctx.scale(s, 1); blitSprite(artSprite('vdArm', 34, 24, 4, 8, c => VDP.arm(c), 1.6), 0, 0); ctx.translate(21, 2); ctx.rotate(Math.sin(t * 1.3 + y + s) * 0.08); this.lan(); ctx.restore(); Lumen.lamp(x + s * 21, y + 22, 170, '#ffc470', 0.75); }
  },
  // the two caves in the cliff, where he puts his head out
  cave(st, w) { const X = VDX, c = st.c, on = c.clip === w, x = X.cliff, k = VD_WIN.indexOf(w); ctx.save(); ctx.translate(x, w); blitSprite(artSprite('vdCave' + k, 400, 450, 20, 206, q => VDP.cave(q, k), 1.1), 0, 0); if (on) { ctx.save(); const P = VDP.caveShape(k ? 10 : 0); ctx.beginPath(); P.on(ctx); ctx.rect(-420, -420, 414, 700); ctx.rect(-8, k ? -100 : -110, 10, 336); ctx.clip(); ctx.translate(-x, -w); Cinder.draw(c); ctx.restore(); blitSprite(artSprite('vdCaveL' + k, 400, 450, 20, 206, q => VDP.caveLip(q, k), 1.1), 0, 0); } ctx.restore(); Lumen.lamp(x + 200, w + 70, 280, '#ff9a5a', on ? 1 : 0.6); Lumen.lamp(x + 330, w + 40, 120, '#ffc470', 0.6); },
  pillars(st, t) {
    const U = st.tub; for (let k = 0; k < 3; k++) { const x = VD_PIL[k] + 41, u = U.pil[k]; if (!Cam.see(x + 150, 2500, 420)) continue; const cr = u > 0 ? 1 : 1 - U.hp[k] / [4, 5, 3][k], dmg = Math.round(cr * 4) / 4, wob = k === U.k && U.wob > 0 && !u ? Math.sin(t * 50) * U.wob * 0.02 : 0; ctx.save(); ctx.translate(x, 2664 + 80 * (1 - u) ** 3 + (k === 2 ? 76 : 70) * u * u); ctx.rotate(u * u * (k === 2 ? 1.295 : 1.5708) + wob); blitSprite(this.pilPic(dmg), 0, 0); ctx.restore(); if (!u) { if (k < 2) { const d = (1 - U.hp[k] / [4, 5][k]) * 26; blitSprite(artSprite('vdWedge', 112, 70, 60, 60, c => VDP.wedge(c), 1.4), VD_PIL[k] - VD_WEDGE + d + 4, 2668); } Lumen.lamp(x - 42, 2664 - 200, 150, '#ffb870', 0.5); } } if (U.wob > 0) U.wob = Math.max(0, U.wob - 0.06);
    const B = U.barrel; if (B) { ctx.save(); ctx.translate(B.x, B.y); ctx.rotate(B.rot); blitSprite(this.pepPic(), 0, 0); ctx.restore(); if (B.s === 'sit' && U.s === 'suck') Lumen.lamp(B.x, B.y, 90, '#ffd060', 0.6 + 0.3 * Math.sin(t * 9)); }
  },
  golf0(st, t) {
    const X = VDX, Q = VDW(), E = st.tee; Q.tees.forEach((q, i) => { if (Cam.see(q.x, Q.f(q.x), 80)) { blitSprite(artSprite('vdTee', 90, 34, 45, 16, c => VDP.tee(c), 1.5), q.x, Q.f(q.x) + 1); if (E.k === i) Lumen.lamp(q.x, Q.f(q.x) - 10, 110, '#ffe08a', 0.7 + 0.2 * Math.sin(t * 5)); } });
    this.wire0(); Q.rings.forEach((r, i) => this.ring0(st, t, r, i));
    // the bridge that rolls out, and its pull
    if (Cam.see(8140, 2500, 700)) { const u = E.bridge, x1 = 8566, x0 = x1 - (x1 - 7710) * u, f = x => 2550 - 110 * clamp((x - 7716) / 844, 0, 1), a = Math.atan2(-110, 844); if (u > 0) for (let x = x1 - 9; x > x0; x -= 18.4) { const q = Math.round(x / 18.4) % 4; ctx.save(); ctx.translate(x, f(x) + 6); ctx.rotate(a); blitSprite(artSprite('vdPlk' + q, 26, 18, 13, 8, c => VDP.plank(c, q), 1.6), 0, 0); ctx.restore(); } if (u < 1) { const r = 34 - 24 * u; ctx.save(); const on = Math.max(0, 1 - u * 9); ctx.translate(x0 + 28 * on, f(x0) + 6 - r - 5 * on); ctx.rotate(-u * 22); ctx.scale(r / 33, r / 33); blitSprite(artSprite('vdRoll', 72, 72, 36, 36, c => VDP.roll(c), 1.5), 0, 0); ctx.restore(); } }
    for (const [x, on] of [[X.chain, E.bridge > 0], [X.winch, E.lift]]) if (Cam.see(x, Q.f(x), 120)) { const y = Q.f(x) + 2, dy = (on ? 22 : 8) + Math.sin(t * 3) * 2; blitSprite(artSprite('vdPull', 80, 124, 30, 110, c => VDP.puller(c), 1.5), x - 28, y); this.rope([x + 2, y - 88, x + 2, y - 80 + dy], 2); ctx.save(); ctx.translate(x + 2, y - 78 + dy); ctx.rotate(Math.sin(t * 2.1) * 0.08); blitSprite(artSprite('vdPullR', 34, 34, 17, 6, c => VDP.pull(c), 1.8), 0, 0); ctx.restore(); }
    // the winch and its platform
    if (Cam.see(8930, 2100, 500)) { const y = E.liftY === undefined ? Q.f(8900) - 1 : E.liftY; blitSprite(artSprite('vdJib', 300, 220, 230, 200, c => VDP.jib(c), 1.2), 8986, 1834); for (const dx of [-34, 34]) this.rope([8926, 1716, 8926 + dx, y - 4], 2.4); ctx.save(); ctx.translate(8926, 1712); ctx.rotate(-y * 0.05); blitSprite(artSprite('vdWh', 56, 56, 28, 28, c => VDP.wheel(c, 24), 1.4), 0, 0); ctx.restore(); blitSprite(artSprite('vdSeat', 110, 40, 55, 12, c => VDP.seat(c), 1.4), 8926, y); }
  },
  // a ring of fire: the first hangs from the wire over the gorge, the second from the winch's long arm, the third from a mast of its own
  ring0(st, t, r, i) {
    if (!Cam.see(r.x, r.y, 420)) return; const s = Math.sin(r.a), co = Math.cos(r.a), m = Math.hypot(30 * s, 48 * co), hx = r.x + 1404 * s * co / m, hy = r.y - m;
    if (i === 2) blitSprite(artSprite('vdGal', 300, 470, 36, 440, c => VDP.gallows(c, 196, 398), 1.2), hx, VDW().f(hx + 196) + 6);
    if (i === 1) { const y = r.y - 104; VDP.chain(r.x, 1711, r.x, y); for (const q of [-1, 1]) VDP.chain(r.x, y, r.x + q * 44, r.y + q * 44 * Math.tan(r.a + 1.571) - 4); } else VDP.chain(hx, i ? VDW().f(hx + 196) + 6 - 398 + 30 : this.wire(hx), hx, hy + 3);
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.a); VDP.hoop(t + i, { pop: r.pop ? st.t - r.pop : 9 }); ctx.restore(); Lumen.lamp(r.x, r.y, 170, '#ff9a4a', 0.9);
  },
  // the wire over the gorge, from the mast on the near bank to the winch's: how high it is at x
  wire(x) { const u = clamp((x - 7484) / 1536, 0, 1); return 2132 - 486 * u + Math.sin(u * Math.PI) * 74; },
  wire0() { if (!Cam.see(8250, 2050, 1000)) return; blitSprite(artSprite('vdMast', 110, 450, 60, 430, c => VDP.mast(c), 1.2), 7484, VDW().f(7484) + 6); const q = []; for (let x = 7484; x <= 9020; x += 32) q.push(x, this.wire(x)); this.rope(q, 2.6); },
  gong0(st, t) {
    const [x, y] = VDX.gong, E = st.tee, g = E.gong || 0, k = g > 0 && g < 5 ? Math.sin(g * 26) * 14 * Math.exp(-g * 1.1) : Math.sin(t * 0.9) * 1.2, fy = VDW().f(x) + 8; if (!Cam.see(x, y + 100, 420)) return; blitSprite(artSprite('vdArch', 600, 620, 300, 600, c => { c.scale(1.24, 1.24); VDP.arch(c); }, 1), x, fy); for (const s of [-1, 1]) VDP.chain(x + s * 50, fy - 436, x + s * 41 + k * 0.6, y - 58); ctx.save(); ctx.translate(x + k, y); ctx.rotate(k * 0.006); blitSprite(artSprite('vdGong', 170, 170, 85, 85, c => VDP.gong(c), 1.6), 0, 0); ctx.restore(); Lumen.lamp(x, y, 230, '#ffd070', 0.8 + (g > 0 && g < 2 ? 0.6 : 0));
    for (const s of [-1, 1]) { VDP.chain(x + s * 100, fy - 452, x + s * 100, fy - 420); ctx.save(); ctx.translate(x + s * 100, fy - 422); ctx.rotate(Math.sin(t * 1.2 + s) * 0.08); ctx.scale(1.3, 1.3); this.lan(); ctx.restore(); Lumen.lamp(x + s * 100, fy - 396, 150, '#ffc470', 0.7); }
  },
  door0(st) { const o = st.den.open; if (!Cam.see(10500, 1700, 300)) return; ctx.save(); ctx.translate(10512, 1826 - o * 250); blitSprite(artSprite('vdSlab', 90, 270, 45, 256, c => VDP.portal(c), 1.2), 0, 0); ctx.restore(); },
  den0(st, t) {
    const X = VDX, Q = VDW(); if (!Cam.see(11200, 1700, 900)) return; const y = Q.f(X.table);
    // his banner, garlands, balloons
    const n = 5, bx = 10874, by = 1512; for (const s of [-1, 1]) this.rope([bx + s * 140, by - 34, bx + s * 156, 1400], 2.4); ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.02 + Math.sin(t * 0.9) * 0.008); blitSprite(artSprite('vdBanner', 320, 150, 160, 46, c => VDP.banner(c), 1.5), 0, 0); ctx.restore();
    VDP.flags(11268, 1392, 11582, 1398, t, 74); for (let i = 0; i < n; i++) { const x = [10850, 10880, 11180, 11330, 11360][i], yy = [1640, 1612, 1618, 1640, 1604][i] + Math.sin(t * 1.3 + i) * 5; ctx.strokeStyle = '#d8c69c'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x, yy + 24); ctx.quadraticCurveTo(x + 8, yy + 70, x - 4, 1822); ctx.stroke(); blitSprite(artSprite('vdBal' + i, 44, 56, 22, 26, c => VDP.balloon(c, i), 1.5), x, yy); }
    if (st.part !== 'surf') { blitSprite(artSprite('vdTable', 300, 130, 150, 112, c => VDP.table(c), 1.3), X.table, y + 3); if (st.cake.at === 'den') { st.cake.px = st.cake.px === undefined ? 0 : st.cake.px + ((st.cake.push ? -96 : 0) - st.cake.px) * 0.04; VDP.whole(6, 1, t, X.table + 66 + st.cake.px, y - 58, 0.7); } }
    for (const x of [10700, 10990, 11270, 11560]) { Lumen.lamp(x, 1640, 260, '#ffc878', 0.75); }
  },
  tail0(st) { const D = st.den, u = D.drop || 0; if (!u || D.hp <= 0 || st.part !== 'den') return; const x = VDX.tail, y = VDW().f(x) + 4 - (1 - u * u) * 560, d = Math.ceil((9 - D.hp) / 2) / 5; ctx.save(); ctx.translate(x + (D.hp < 9 && st.h[1].sw > 0 ? Math.sin(G.clock * 60) * 1.6 : 0), y); blitSprite(this.slabPic(d), 0, 0); ctx.restore(); },
  flood(st, t) { if (st.den.flood && Cam.view().x < 11720) VDF.sheet(10420, st.part === 'den' ? 10440 + st.den.flood * 1190 : 1e6, t); },

  /* ----- the race ----- */
  // the far bank: low shelves of the rock that the river has cut into
  race0(st, t, V) {
    const Q = VDW(), a = Math.max(11700, V.x - 170), b = Math.min(VDX.lip - 40, V.x + V.w + 170); for (let i = Math.floor(a / 196); i * 196 < b; i++) {
      const h = hash(i, 203), x = i * 196 + h % 50, k = VDL.PLACES.indexOf(VDL.place(x)); if (x < 11700 || Q.ramps.some(([c, d]) => x > c - 130 && x < d + 110)) continue; const n = (h >>> 7) % 3;
      ctx.save(); ctx.translate(x, Q.f(x) + 7); ctx.transform(1, Math.tan(Q.slope(x)), 0, 1, 0, 0); if (h & 64) ctx.scale(-1, 1); blitSprite(artSprite('vdShelf' + k + n, 300, 84, 150, 64, c => VDP.shelf(c, k, n), 1.2), 0, 0); ctx.restore();
    }
  },
  race1(st, t, V) {
    const Q = VDW(); for (const it of Q.items) { if (it.x < V.x - 120 || it.x > V.x + V.w + 120) continue; const y = Q.f(it.x);
      if (it.k === 'rock') { const k = Math.round(it.x) % 3; blitSprite(artSprite('vdBld' + k, 90, 64, 45, 44, c => VDP.boulder(c, k), 1.5), it.x, y + 2 + Math.sin(t * 4 + it.x) * 1.2); if (Math.random() < 0.3) FX.sparks(it.x - 22, y, 1, '#ffd060', -2.3, 0.6, 160); }
      if (it.k === 'spike') { const l = 250; blitSprite(artSprite('vdTooth', 200, 310, 100, 300, c => VDP.tooth(c, l), 1.2), it.x, y - 29); Lumen.lamp(it.x, y - 60, 100, '#a8ecff', 0.7); }
      if (it.k === 'geyser') { blitSprite(artSprite('vdMound', 110, 50, 55, 34, c => VDP.mound(c)), it.x, y + 4); const u = it.pop ? st.t - it.pop : 9, h = u < 1.4 ? 330 * Math.sin(Math.min(1, u / 0.3) * 1.57) * (1 - Math.max(0, u - 0.7) / 0.7) : 34 + 16 * Math.sin(t * 7); Quill.bare(() => VDF.fountain(it.x, y - 12, h, t)); Lumen.lamp(it.x, y - 40, 170, '#ffa04a', 0.8); if (Math.random() < 0.3) FX.sparks(it.x, y - 20 - h, 1, '#ffd060', -1.57, 1, 220); }
    }
  },
  // the big one that comes after them
  wave0(st, t) { if (st.race.leg < 2 || !st.wave || st.part !== 'surf') return; const Q = VDW(), w = Math.min(st.wave, VDX.lip - 150), V = Cam.view(); if (w < V.x - 260) return; const F = x => Q.f(Math.min(x, VDX.lip - 10)); VDF.wave(w, x => Math.min(F(x), VDF.top(Math.min(x, VDX.lip - 10))), 336, t, V); if (Math.random() < 0.7) FX.sparks(w + 110, F(w) - 290, 1, '#ffd060', 0.4, 1.2, 260); Lumen.lamp(w, F(w) - 170, 420, '#ff9a4a', 1); Lumen.lamp(w + 90, F(w) - 60, 260, '#ffb050', 0.8); },
  // the lava ends in the village pond, in a cloud of steam
  water(st, t, V) { const x = VDX.lip + 22, y = VDW().home + 14; if (x < V.x - 260 || x > V.x + V.w + 260) return; QWater.splash(x, y, 74, t, VDF.WATER); if (Math.random() < 0.5) FX.smoke(x + _fxR(-30, 60), y - 8, 1, 'rgba(226,232,238,0.42)', 26); Lumen.lamp(x, y - 20, 240, '#ff9a4a', 0.6); },

  /* ----- fire ----- */
  aim(st, t) { // before he blows: where it will go
    const b = st.br; if (!b || b.s !== 'aim') return; const m = Cinder.mouth(st.c), u = clamp(b.t / b.aim, 0, 1), dx = b.x - m.x, dy = b.y - m.y, D = Math.hypot(dx, dy) || 1, n = [-dy / D, dx / D], w = 24 + D * 0.11 + b.wide, ex = b.x + dx / D * 60, ey = b.y + dy / D * 60;
    Quill.bare(() => {
      const g = ctx.createLinearGradient(m.x, m.y, ex, ey), a = 0.16 + 0.22 * u + 0.05 * Math.sin(t * 20); g.addColorStop(0, `rgba(255,190,96,${a})`); g.addColorStop(0.8, `rgba(232,104,48,${a * 0.75})`); g.addColorStop(1, 'rgba(232,104,48,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(m.x + n[0] * 14, m.y + n[1] * 14); ctx.lineTo(ex + n[0] * w, ey + n[1] * w); ctx.lineTo(ex - n[0] * w, ey - n[1] * w); ctx.lineTo(m.x - n[0] * 14, m.y - n[1] * 14); ctx.fill();
      // strokes of the pen that run out along both its sides, and the glow that gathers in his throat
      const L = [], k = Math.ceil(D / 46), at = (s, v) => [m.x + (ex - m.x) * v + n[0] * (14 + (w - 14) * v) * s, m.y + (ey - m.y) * v + n[1] * (14 + (w - 14) * v) * s]; for (const s of [-1, 1]) for (let i = 0; i < k; i++) { const v = (i + t * 1.6 % 1) / k; if (v + 0.55 / k < 1) L.push([...at(s, v), ...at(s, v + 0.55 / k)]); } Quill.lines(ctx, L, 4, rgbaOf(VDI, 0.35 + 0.4 * u), { wob: 0, seed: 1, a: 0.3, b: 0.3 }); Quill.lines(ctx, L, 2.2, `rgba(255,214,136,${0.55 + 0.4 * u})`, { wob: 0, seed: 1, a: 0.3, b: 0.3 });
    });
    Lumen.lamp(m.x, m.y, 60 + 90 * u, '#ffb050', 0.5 + 0.5 * u);
  },
  fire(st, t) {
    const b = st.br; if (!b || b.s !== 'blow' || b.a === undefined) return; const m = Cinder.mouth(st.c), L = b.len, n = Math.max(4, Math.ceil(L / 17)), fade = Math.min(1, (b.blow - b.t) * 6 + 0.1), W0 = al => (13 + al * 0.105 + b.wide * Math.min(1, al / 160)) * fade;
    Quill.bare(() => {
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(b.a); ctx.lineCap = ctx.lineJoin = 'round';
      const tongue = (al, k, ph, s) => W0(al) * k * (0.86 + 0.26 * Math.sin(al * 0.05 - t * 34 + ph * 2 + s) + 0.12 * Math.sin(al * 0.13 - t * 51 + s * 2)), shape = (k, ph) => { // round tongues that lick outwards, drawn through the middles between the points
        const q = [[-30, 0]], e = tongue(L, k, ph, 0) * 0.9 + 6; for (let i = 0; i <= n; i++) q.push([L * i / n, -tongue(L * i / n, k, ph, 0)]); if (b.block) q.push([L + 6, 0]); else q.push([L + e * 0.7, -e * 0.5], [L + e * 1.3, 0], [L + e * 0.7, e * 0.5]); for (let i = n; i >= 0; i--) q.push([L * i / n, tongue(L * i / n, k, ph, 2)]);
        ctx.beginPath(); ctx.moveTo(-30, 0); for (let i = 1; i < q.length; i++) { const w = q[(i + 1) % q.length]; ctx.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + w[0]) / 2, (q[i][1] + w[1]) / 2); } ctx.closePath(); };
      for (const [k, col, ph] of [[1.24, 'rgba(86,30,20,0.5)', 0], [1.06, '#b8421e', 0.3], [0.88, '#dd6a28', 0.9], [0.64, '#f09c3a', 1.9], [0.4, '#ffd068', 3.1]]) { ctx.fillStyle = col; shape(k, ph); ctx.fill(); }
      // the brush in it: strokes that race out of his mouth, dark at the rim and white in the middle
      const N = Math.round(clamp(L / 13, 8, 44)); for (let i = 0; i < N; i++) { const h = hash(i, 71), u = (t * (2.1 + (h % 9) * 0.1) + (h >>> 7) % 100 / 100) % 1, al = u * L, d = ((h >>> 14) % 200 / 100 - 1), l = 34 + (h >>> 5) % 40 + al * 0.05, q = Math.abs(d); if (al + l * 0.4 > L + (b.block ? 0 : 20)) continue; ctx.globalAlpha = Math.min(1, u * 6) * 0.85; const sp = Quill.stamp(q > 0.78 ? '#8f3018' : q > 0.55 ? '#c9521f' : q > 0.32 ? '#f7b04a' : '#fff0c4', 1 + i % 4), w = l * 0.24 * (0.6 + W0(al) / 70); ctx.save(); ctx.translate(al, d * W0(al) * 0.86); ctx.rotate(d * 0.11); ctx.drawImage(sp, -l / 2, -w / 2, l, w); ctx.restore(); } ctx.globalAlpha = 1;
      const T1 = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const v0 = (i / 4 + t * 1.3) % 1, q = []; for (let j = 0; j <= 5; j++) { const al = Math.min(1, v0 + j * 0.035) * L; q.push(al, s * tongue(al, 1.08, 0.3, s < 0 ? 0 : 2)); } T1.push(q); } Quill.lines(ctx, T1, 2, rgbaOf('#3a140e', 0.75 * fade), { smooth: true, wob: 0, seed: 4, a: 0.4, b: 0.5 });
      // off the shield: it splits and curls back over the top
      if (b.block) { const w = W0(L); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, u = (t * 3.4 + i * 0.19) % 1, r = w * (0.5 + 1.6 * u), l = 46 * (1 - u * 0.35), sp = Quill.stamp(['#c9521f', '#f09c3a', '#ffd068', '#8f3018'][i % 4], 1 + i % 4); ctx.save(); ctx.translate(L - 2 - u * u * 52, s * r); ctx.rotate(s * (1.2 + u * 0.8)); ctx.globalAlpha = 1 - u * u; ctx.drawImage(sp, -l / 2, -l * 0.17, l, l * 0.34); ctx.restore(); } ctx.globalAlpha = 1; const A = []; for (let i = 0; i <= 8; i++) { const a = 2.2 + 1.88 * i / 8; A.push(L + 34 + Math.cos(a) * 41, Math.sin(a) * 41); } Quill.line(ctx, A, 6.5, '#fff3cf', { smooth: true, wob: 0, a: 0.4, b: 0.4 }); }
      ctx.restore();
    });
    const c = Math.cos(b.a), s = Math.sin(b.a); for (const u of [0.3, 0.65, 1]) Lumen.lamp(m.x + c * L * u, m.y + s * L * u, 190 + 60 * u, '#ff9a4a', 1); Lumen.warp(Math.min(m.x, m.x + c * L) - 30, Math.min(m.y, m.y + s * L) - 60, Math.abs(c * L) + 60, Math.abs(s * L) + 100, 0.7, 'heat');
  },
  // a hit: short strokes that fly apart round a torn star of paper. A bang: lumps of fire that swell and go dark. A splat: lava that heaps up and sinks back
  PUFF: { smoke: { dark: '#4a3d40', mid: '#786660', lite: '#a8948a', ink: '#2a2026' }, steam: { dark: '#a09ca6', mid: '#cbc5c6', lite: '#f1ebe4', ink: '#6a6672' }, pepper: { dark: '#7c3c24', mid: '#b8653a', lite: '#e2a068', ink: '#43201a' } },
  puffPic(key, i) { return QThings.pic('vdPuff' + key + i % 4, 100, 92, 50, 48, c => QB.billow(c, [[-13, 8, 20], [13, 6, 21], [i % 4 - 2, -11, 21]], this.PUFF[key], i % 4 * 5 + 3), 1.4); },
  // these come up all at once when something is hit, so they are painted while the level opens
  stock() { for (const k in this.PUFF) for (let i = 0; i < 4; i++) this.puffPic(k, i); for (let i = 0; i < 6; i++) QWater.lump(i, VDF.FALL); for (let i = 0; i < 3; i++) VDF.clot(i); },
  puff(x, y, r, i, key, a, turn) { const s = r / 26, sp = this.puffPic(key, i); ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.globalAlpha = a; ctx.drawImage(sp, -50 * s, -48 * s, 100 * s, 92 * s); ctx.restore(); },
  pops(st) {
    for (const q of st.pops) {
      const u = q.t / this.POP[q.kind], R = Brush.rng(q.s + 2), k = q.k; if (q.kind === 'hit') {
        const L = [], H = [], n = 9; for (let i = 0; i < n; i++) { const a = (i + R(0.1, 0.9)) / n * 6.283, e = 1 - (1 - u) * (1 - u), r0 = k * (15 + 26 * e), r1 = r0 + k * R(16, 30) * (1 - u * 0.8), c = Math.cos(a), s = Math.sin(a), l = [q.x + c * r0, q.y + s * r0, q.x + c * r1, q.y + s * r1]; (i % 3 ? L : H).push(l); }
        const w = (3 + 3.4 * k) * (1 - 0.6 * u), o = { a: 0.35, b: 0.65, wob: 0.4, seed: q.s, each: true }; Quill.lines(ctx, L.concat(H), w * 1.7, rgbaOf(VDI, 0.85), o); Quill.lines(ctx, L, w, q.col, o); Quill.lines(ctx, H, w, '#fffaf0', o);
        if (u < 0.45) { const z = k * 19 * (1 - u * 0.9), a0 = R(0, 6); for (const [m, col] of [[1.24, VDI], [1, '#fff8e4'], [0.55, q.col]]) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = a0 + i / 16 * 6.283, r = z * m * (i & 1 ? 0.52 : 0.86 + (hash(i, q.s) % 100) / 260); ctx.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); } }
      } else if (q.kind !== 'splat') {
        const puff = q.kind === 'puff'; for (const late of puff ? [1] : [1, 0]) for (let i = 0; i < 9; i++) { const a = (i + R()) / 9 * 6.283, d = R(12, 58) * k, v = late ? clamp((u - (puff ? 0 : 0.12)) / 0.88, 0, 1) : clamp(u / 0.55, 0, 1), e = 1 - (1 - v) * (1 - v), r = k * R(15, 27) * (late ? 0.6 + 0.9 * e : Math.sin(Math.min(1, v * 1.15 + 0.12) * 3.1416) * 1.15); if (v <= 0 || v >= 1) continue; const X = q.x + Math.cos(a) * d * e, Y = q.y + Math.sin(a) * d * 0.8 * e - (late ? 46 : 14) * k * v; if (late) this.puff(X, Y, r, i + q.s, puff ? q.col : 'smoke', Math.min(1, (1 - v) * 1.7) * 0.9, (hash(i, q.s) % 100 / 100 - 0.5) * 0.8 + v * (i & 1 ? 0.35 : -0.35)); else QWater.foam(X, Y, r, i + q.s, VDF.FALL, 1, a + v * (i & 1 ? 0.8 : -0.8)); }
      } else for (let i = 0; i < 5; i++) { const d = (i - 2) * 13 * k, h = Math.sin(Math.min(1, u * 1.2) * 3.1416), r = k * R(9, 15) * (1.1 - Math.abs(i - 2) * 0.18) * h; QWater.foam(q.x + d * (0.6 + 0.7 * u), q.y - r * 0.7 - (2 - Math.abs(i - 2)) * 7 * k * h, r, i + q.s, q.col === 'water' ? VDF.WATER : VDF.FALL, 1, 0); }
    }
  },
  bits(st, t) {
    // where the ground burns
    for (const f of st.burns) { const u = f.t / f.T, k = Math.min(1, f.t * 5) * Math.min(1, (1 - u) * 3) * f.k; ctx.globalAlpha = Math.min(1, (1 - u) * 3); blitSprite(artSprite('vdScorch', 60, 20, 30, 9, c => VDP.scorch(c), 1.5), f.x, f.y + 1); ctx.globalAlpha = 1; if (k > 0.05) { VDP.flame(f.x + 10, f.y + 3, k * 0.8, t * 0.9 + f.x); VDP.flame(f.x - 6, f.y + 3, k * 1.1, t + f.x); VDP.flame(f.x + 3, f.y + 4, k * 1.6, t * 1.1 + f.x); } } if (st.burns.length) { const f = st.burns[st.burns.length - 1]; Lumen.lamp(f.x, f.y - 14, 130, '#ff9a4a', 0.7); }
    for (const r of st.rocks) { ctx.globalAlpha = 1 - Math.min(1, r.fade || 0); ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot); const k = r.s % 3, R0 = 30; ctx.scale(r.r / R0, r.r / R0); blitSprite(this.rckPic(k), 0, 0); ctx.restore(); ctx.globalAlpha = 1; if (r.back) Lumen.lamp(r.x, r.y, 90, '#ffe0a0', 0.6); }
    // its shadow where something will come down, drawn in tighter the nearer it is; then the thing
    for (const b of st.balls) {
      const u = clamp(b.T ? b.t / b.T : 1 - (b.y1 - b.y) / 640, 0, 1), k = b.t < 0 ? 0.4 : 0.55 + 0.45 * u, z = 1.5 - 0.6 * u; Quill.bare(() => { ctx.fillStyle = `rgba(34,20,18,${0.5 * k})`; ctx.beginPath(); ctx.ellipse(b.x1, b.y1, 28 * k, 6 * k, 0, 0, 6.3); ctx.fill(); const L = []; for (let i = 0; i < 4; i++) { const q = []; for (let j = 0; j <= 6; j++) { const a = i * 1.571 + t * 2.4 + j * 0.19; q.push(b.x1 + Math.cos(a) * 35 * z, b.y1 - 1 + Math.sin(a) * 8 * z); } L.push(q); } const a = 0.6 + 0.4 * Math.sin(t * 18); Quill.lines(ctx, L, 5, rgbaOf(VDI, 0.55), { smooth: true, wob: 0, seed: 2, a: 0.3, b: 0.3 }); Quill.lines(ctx, L, 3, `rgba(236,104,60,${a})`, { smooth: true, wob: 0, seed: 2, a: 0.3, b: 0.3 }); });
      if (b.t < 0) { if (b.k === 'rock' && Math.random() < 0.3) FX.dust(b.x1 + _fxR(-14, 14), Math.max(b.y, Cam.view().y + 8), 0, 1); continue; } ctx.save(); ctx.translate(b.x, b.k === 'rock' ? b.y - 14 : b.y);
      if (b.k === 'rock') { ctx.rotate(b.rot || 0); ctx.scale(b.r / 30, b.r / 30); const kk = (b.s || 0) % 3; blitSprite(this.rckPic(kk), 0, 0); } else { const s = b.r / 9; VDP.flame(-4, 0, s * 1.5, t * 1.4); VDP.flame(5, 0, s * 1.4, t * 1.2 + 2); VDP.flame(0, 2, s * 2.3, t * 1.5 + 4); ctx.rotate(t * 5 + b.x1); const d = b.r * 1.42; Quill.bare(() => ctx.drawImage(VDF.clot(Math.round(b.x1) % 3), -d, -d, d * 2, d * 2)); Lumen.lamp(b.x, b.y, 130, '#ff9a4a', 0.9); } ctx.restore();
    }
    for (const d of st.bits) { ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot); ctx.globalAlpha = Math.min(1, (d.T - d.t) * 3); const k = Math.abs(Math.round(d.vx)) % 4; if (d.k === 'plank') blitSprite(artSprite('vdPlk' + k + 'h', 26, 18, 13, 8, c => VDP.plank(c, k, true), 1.6), 0, 0); else if (d.k === 'lava') Quill.bare(() => ctx.drawImage(VDF.clot(k % 3), -13, -13, 26, 26)); else blitSprite(artSprite('vdChip' + k % 3, 26, 24, 13, 12, c => VDP.chip(c, k % 3), 1.6), 0, 0); ctx.restore(); } ctx.globalAlpha = 1;
  },

  /* ----- the two of them ----- */
  shieldAt(x, y, r, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); blitSprite(artSprite('vdShield', 52, 80, 26, 40, c => VDP.shield(c), 2), 0, 0); ctx.restore(); },
  hammerAt(x, y, r, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); blitSprite(artSprite('vdHammer', 56, 80, 28, 62, c => VDP.hammer(c), 2), 0, 0); ctx.restore(); },
  hero(st, h, t) {
    const s = VDS, f = h.face, k = h.k, o = { s, face: f, vx: h.vx, vy: h.vy, air: !h.on, mood: h.mood, stun: h.stun > 0.15, rot: h.rot, sx: 1 + h.sq * 0.6, sy: 1 - h.sq }, put = L => { o.hands = L.map(q => [q[0] / s, q[1] / s]); Lens.hero(k, h.x, h.y, o); }; if (h.mode !== 'surf' && Math.abs(h.vx) < 12) o.vx = 0; if (h.safeT > 0 && h.safeT < 1.2 && !h.stun && Math.sin(t * 26) > 0.4 && st.part !== 'party') ctx.globalAlpha = 0.72;
    const danger = st.br || st.balls.length || st.tub.s === 'ah';
    if (h.mode === 'ball' || h.mode === 'tee') { const r = h.mode === 'ball' ? h.rot : 0; ctx.save(); ctx.translate(h.x, h.mode === 'ball' ? h.y : h.y - 17); ctx.rotate(r); const j = h.mode === 'tee' ? Math.sin(t * 22) * (st.tee.ch ? 1.6 : 0.3) : 0; Lens.hero(k, 0 + j, 15, { s: 1.18, face: 1, mood: h.mode === 'ball' ? h.mood || 'wow' : st.tee.ch ? 'scared' : 'focus', hands: [[8, -10], [6, -16]], sy: 0.84, sx: 1.12, air: false }); this.shieldAt(5, -1, 0.35, 0.9); ctx.restore(); if (h.mode === 'ball') Lumen.lamp(h.x, h.y, 130, h.fire > 0 ? '#ffa04a' : '#fff0d8', h.fire > 0 ? 1 : 0.6); ctx.globalAlpha = 1; return; }
    if (h.mode === 'hot') { o.air = true; put([[-9, -40], [9, -40]]); if (k === 0) this.shieldAt(h.x - f * 12, h.y - 22, -0.3, 0.8); else this.hammerAt(h.x - f * 10, h.y - 20, -0.6, 0.8); ctx.globalAlpha = 1; return; }
    if (h.mode === 'surf' || h.mode === 'ride') { const board = h.mode === 'surf', r = h.rot, tr = h.trick > 0 ? (1 - h.trick / 0.44) * 6.283 : 0; ctx.save(); ctx.translate(h.x, h.y - (board ? 6 : 0)); ctx.rotate(r + tr); if (board) blitSprite(artSprite('vdBoard' + k, 100, 34, 48, 18, c => (k ? VDP.tray(c) : VDP.sledge(c)), 1.7), 0, 2); const w = Math.sin(t * 7 + k * 2) * 3, up = h.air || h.spill > 0 ? 1 : 0, T0 = h.tuck; Object.assign(o, { face: 1, vx: 0, vy: h.air ? h.vy : 0, air: h.mode === 'ride' || h.spill > 0, rot: h.spill > 0 ? Math.sin(t * 26) * 0.2 : -0.06 + T0 * 0.12, sy: (1 - 0.42 * T0) * (1 - h.sq), sx: 1 + 0.16 * T0 + h.sq * 0.5, mood: h.mood || (h.air ? 'joy' : 'focus'), stun: h.spill > 0.1 }); o.hands = (h.mode === 'ride' ? [[-4, -42], [8, -42]] : T0 > 0.4 ? [[-15, -10], [17, -12]] : [[-19 - up * 2, -24 - up * 12 + w], [19 + up * 2, -22 - up * 14 - w]]).map(q => [q[0] / s, q[1] / s]); if (k) this.hammerAt(-11, -16 + T0 * 8, -0.7 - T0 * 0.5, 0.74); Lens.hero(k, 2, board ? -3 : 0, o); ctx.restore(); Lumen.lamp(h.x, h.y - 24, 120, '#fff0d8', 0.55); ctx.globalAlpha = 1; return; }
    if (h.mode === 'auto') { const c = h.cheer || st.end.blown; put(c || h.y < VDW().home - 40 ? [[-10, -44], [10, -44]] : [[-9, -14], [9, -14]]); ctx.globalAlpha = 1; Lumen.lamp(h.x, h.y - 24, 120, '#fff0d8', 0.4); return; }
    if (k === 0) { // the shield: on his arm, up in front, or over the head
      const u = h.sh, over = st.balls.some(b => b.t > -0.7 && Math.abs(b.x1 - h.x) < 100) && !(st.br && st.br.s === 'blow'), hi = over ? u : 0, m = st.br ? Cinder.mouth(st.c) : null, tilt = m && st.br && !hi ? clamp(Math.atan2(h.y - 26 - m.y, Math.abs(m.x - h.x)), -0.2, 1.1) * u : 0, x = f * (17 + 7 * u - 24 * hi - 8 * Math.sin(tilt)), y = -14 - 10 * u - 32 * hi - 14 * Math.sin(tilt), r = f * (0.16 * (1 - u) - tilt) - hi * 1.5708 * f, cheer = h.cheer > 0;
      if (cheer) h.cheer -= 1 / 60; if (danger && u < 0.4 && !o.mood) o.mood = 'scared'; if (u > 0.6 && !o.mood) o.mood = 'fierce'; put(cheer ? [[-9, -44], [10, -46]] : [[x - f * 5, y + 2], [x - f * 3, y + 8]]); this.shieldAt(h.x + x, h.y + y, r, 0.62 + 0.46 * u); if (st.br && st.br.block) { ctx.strokeStyle = `rgba(255,240,190,${0.6 + 0.3 * Math.sin(t * 40)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(h.x + x - f * 6, h.y + y, 40, f > 0 ? -1.1 : 2.04, f > 0 ? 1.1 : 4.24); ctx.stroke(); }
    } else { // the hammer: over his shoulder, back, and down in front
      const E = st.tee, putt = h.mode === 'putt', u = h.sw > 0 ? 1 - h.sw / VD.swing : 0, back = u < 0.36 ? u / 0.36 : 1, dn = u < 0.36 ? 0 : Math.min(1, (u - 0.36) / 0.22); let a, hx, hy; if (putt) { const c = E.ch ? E.p : 0, z = h.sw > 0 ? dn : 0; a = h.sw > 0 ? 3.9 - 5.4 * z - (u > 0.6 ? (u - 0.6) * 1.6 : 0) : 2.75 + c * 1.1; hx = -2 - c * 9 + z * 20; hy = -18 - c * 4 - z * 4; } else if (h.sw > 0) { a = -0.5 - 1.2 * back + 3.3 * dn - (u > 0.72 ? (u - 0.72) * 6.4 : 0); hx = -4 - 8 * back + 26 * dn; hy = -26 - 14 * back + 22 * dn; } else { a = -0.72 + Math.sin(h.x * 0.05) * 0.06; hx = -5; hy = -20; }
      if (h.sw > 0 && !o.mood) o.mood = 'fierce'; if (putt && !o.mood) o.mood = 'focus'; if (st.br && !o.mood) o.mood = 'scared'; const front = h.sw > 0 || putt; if (!front) this.hammerAt(h.x + hx * f, h.y + hy, a * f, 0.92); put([[hx * f, hy], [(hx + (front ? 4 : 14)) * f, hy + (front ? 5 : 4)]]); if (front) { this.hammerAt(h.x + hx * f, h.y + hy, a * f, 1.02); if (dn > 0 && u < 0.75) { const cx = h.x + hx * f * (putt ? 1 : 0.6), cy = h.y + hy, a0 = putt ? 2.7 : f > 0 ? -2.1 : -1.04, a1 = putt ? 0.7 + (1 - dn) : a0 + f * 2.2 * dn, L = [34, 43, 51, 57].map((r, j) => { const q = []; for (let i = 0; i <= 9; i++) { const v = a1 + (a0 - a1) * (i / 9) * (0.55 + 0.15 * (j * 3 % 4)); q.push(cx + Math.cos(v) * r, cy + Math.sin(v) * r); } return q; }); Quill.bare(() => { Quill.lines(ctx, L, i => [3, 5, 6, 3][i], `rgba(255,246,222,${0.85 * (1 - Math.max(0, u - 0.5) * 3)})`, { smooth: true, wob: 0, seed: 3, a: 0.05, b: 0.9 }); }); } }
    }
    if (h.soot > 0) { if (Math.random() < 0.12) FX.smoke(h.x, h.y - 40, 1, 'rgba(60,50,60,0.5)', 6); } Lumen.lamp(h.x, h.y - 24, 125, '#fff0d8', h.x < 1400 ? 0.2 : 0.52); ctx.globalAlpha = 1;
  },
  dragon0(st, t) { // Cinder, and the cake if he has it
    const c = st.c; if (c.clip !== null || !Cam.see(c.x, c.y - 120, 420)) return; const n = st.cake.at === 'back' && st.part !== 'party' ? Math.round(6 + st.got / VDW().max * 15) : st.cake.at === 'arms' ? 8 : 0; c.load = n ? () => VDP.whole(n, n === 8 ? 0 : 0.8, t, 0, 0, 0.62) : null; Cinder.draw(c);
    if (c.y > 0 && c.fly && Math.random() < 0.08) FX.sparks(c.x + 60 * -c.face, c.y - 40, 1, '#ffb04a', 1.57, 1, 60); Lumen.lamp(c.x - 40 * -c.face * -1, c.y - 150, 230, '#ffd8b0', 0.42); if (c.cry && Math.random() < 0.3) { const p = Cinder.head(c); fxAdd({ kind: 'drop', x: p.x + _fxR(-14, 14), y: p.y + 6, vx: _fxR(-50, 50), vy: _fxR(-110, -30), life: _fxR(0.5, 0.8), col: Math.random() < 0.5 ? '#d6e8ec' : '#9fc3cf', size: _fxR(2, 3.4), grav: 900 }); }
  },
  // the village's fireworks: a rocket climbs from behind the roofs on a line of sparks, then opens in strokes of the brush that
  // reach out, bend down and go out from the inside (three kinds: a full flower, a ring round a small heart, a palm)
  sky(st) {
    const mid = (a, b, u) => a + (b - a) * u, TWO = [['#e2583c', '#ffb48c'], ['#3f9fd0', '#c4ecff'], ['#e0a62c', '#fff0b4'], ['#6fb84a', '#dcf5a8'], ['#d8709c', '#ffd4e4']];
    for (const q of st.end.sky || []) {
      const [col, lite] = TWO[q.s % 5], rnd = Brush.rng(q.s * 7 + 3), kind = q.s % 3;
      if (q.t < 0.5) { const u = q.t / 0.5, at = v => { const e = 1 - (1 - v) * (1 - v); return [mid(q.x0, q.x, e) + Math.sin(v * 9 + q.s) * 5, mid(q.y0, q.y, e)]; }, P = []; for (let i = 0; i <= 8; i++) P.push(...at(Math.max(0, u - 0.42 * (1 - i / 8)))); Quill.line(ctx, P, 4.4, '#c8743a', { smooth: true, a: 0.9, b: 0.05, wob: 0.8, seed: q.s }); Quill.line(ctx, P.slice(6), 2.2, '#ffe6ac', { smooth: true, a: 0.8, b: 0.05, wob: 0.4, seed: q.s + 1 }); Lumen.lamp(...at(u), 70, '#ffc880', 0.7); continue; }
      const u = (q.t - 0.5) / 2; if (u >= 1) continue;
      const n = [22, 18, 9][kind], R = [104, 88, 124][kind], out = 1 - Math.pow(1 - Math.min(1, u * 1.9), 3), gone = clamp((u - 0.3) / 0.7, 0, 1), fall = [46, 30, 92][kind], rays = [], hot = [], tips = [], heart = [];
      for (let i = 0; i < n; i++) {
        const a = (i + rnd() * 0.5) / n * 6.283, r = R * (0.82 + rnd() * 0.3), pt = v => { const w = v * out; return [q.x + Math.cos(a) * r * w, q.y + Math.sin(a) * r * w * 0.94 + fall * w * w * u]; }, v0 = kind === 1 ? Math.max(0.62, gone) : 0.1 + 0.9 * gone; if (v0 > 0.97) continue;
        const L = []; for (let j = 0; j <= 5; j++) L.push(...pt(mid(v0, 1, j / 5))); rays.push(L); hot.push(L.slice(4)); tips.push(pt(1.05), 1.5 + rnd() * 1.7);
        if (kind === 1 && i % 2 && gone < 0.7) heart.push([...pt(0.12 + 0.3 * gone), ...pt(0.36)]);
      }
      const w = [5, 5.6, 8.4][kind] * (1 - 0.55 * u), o = { smooth: true, a: 0.75, b: 0.12, wob: 0.7, seed: q.s, each: true }; ctx.globalAlpha = Math.min(1, (1 - u) * 3.2);
      Quill.lines(ctx, rays, w, col, o); Quill.lines(ctx, hot, w * 0.42, lite, o); if (heart.length) Quill.lines(ctx, heart, 4, lite, { a: 0.5, b: 0.5, wob: 0.4, seed: q.s + 5, each: true });
      ctx.fillStyle = lite; ctx.beginPath(); for (let i = 0; i < tips.length; i += 2) { const [x, y] = tips[i], s = tips[i + 1] * (1 - 0.6 * u); ctx.moveTo(x + s, y); ctx.lineTo(x + s * 0.2, y + s * 1.2); ctx.lineTo(x - s, y + s * 0.2); ctx.lineTo(x - s * 0.1, y - s); } ctx.fill(); ctx.globalAlpha = 1;
      Lumen.lamp(q.x, q.y + fall * 0.3 * u, 200, lite, 0.7 * (1 - u));
    }
  },
  // the candles of the cake: each is carried by the paper lantern that its own flame keeps up
  pick(st, t, V) { const Q = VDW(); let n = 0; Q.candles.forEach(([x, y], i) => { if (st.cs[i] || x < V.x - 40 || x > V.x + V.w + 40 || y < V.y - 40 || y > V.y + V.h + 80) return; const b = Math.sin(t * 2 + i) * 3; ctx.save(); ctx.translate(x, y + 13 + b); ctx.rotate(Math.sin(t * 1.5 + i) * 0.07); blitSprite(artSprite('vdSkyL' + i % 5, 40, 60, 20, 87, c => VDP.skylamp(c, i % 5), 1.8), 0, 0); blitSprite(artSprite('vdStick' + i % 5, 14, 34, 7, 30, c => VDP.stick(c, i), 1.8), 0, 0); VDP.flame(0.6, -25, 0.78, t + i); ctx.restore(); if (n++ < 9) Lumen.lamp(x, y - 34 + b, 84, '#ffd890', 0.7); }); },
  // the line the ball will fly along, and Bo's swing
  line(st, t) { const E = st.tee, b = st.h[1]; if (!E.on || b.mode !== 'putt' || b.sw > 0) return; const q = VDW().tees[E.k], p = E.ch ? E.p : 0.9, v = 520 + 640 * p, o = { x: q.x, y: VDW().f(q.x) - 18, vx: Math.cos(E.a) * v, vy: -Math.sin(E.a) * v, rings: {} }, n = E.ch ? 150 : 110, P = []; for (let i = 0; i < n; i++) { this.fly1(o, 1 / 90); if (o.y > VDW().f(o.x) - 12) break; P.push(o.x, o.y); } const D = [], m = P.length / 2, o0 = Math.floor(t * 18) % 7; for (let i = o0; i < m - 4; i += 7) D.push(P.slice(i * 2, i * 2 + 8)); Quill.bare(() => { const w = i => 1 - (i * 7 + o0) / n * 0.6; Quill.lines(ctx, D, i => 7.6 * w(i), VDI, { wob: 0, seed: 2, a: 0.35, b: 0.35 }); Quill.lines(ctx, D, i => 4.6 * w(i), E.ch ? '#ffd56a' : '#fff6e2', { wob: 0, seed: 2, a: 0.35, b: 0.35 }); }); if (E.ch) HUD.meter(b.x, b.y - 74, 62, E.p, tMix('#8fe06a', '#ff5a3c', Math.round(E.p * 10) / 10)); },

  // the painters in the background (js/painters.js) look through the level with this hook to learn what it will need, the start
  // first. They are told here of the views and the piers, which backdrop() draws, and of what is only there once the game has come
  // to it: [from x, to x, its pictures]. Whatever they don't know the page has to paint in the middle of the game, and it halts
  pilPic: dmg => artSprite('vdPil' + dmg, 124, 390, 102, 374, c => VDP.pillar(c, dmg), 1.2),
  pepPic: () => artSprite('vdPep', 70, 76, 35, 44, c => VDP.pepper(c), 1.6),
  slabPic: d => artSprite('vdRock' + d, 170, 130, 85, 112, c => VDP.slab(c, d), 1.5),
  rckPic: k => artSprite('vdRck' + k, 80, 80, 40, 40, c => VDP.roller(c, k), 1.5),
  LATER: [
    [-1e9, 1300, M => { M.stock(); for (const n in CinArt.has) CinArt.sp(n); }], [1300, 3260, M => { for (let k = 0; k < 3; k++) M.rckPic(k); }],
    [5900, 7500, M => { M.pepPic(); for (let k = 0; k < 5; k++) M.pilPic(k / 4); }], [10480, 11900, M => { for (let k = 0; k < 5; k++) M.slabPic(k / 5); }], [27310, 36020, () => { VDF.crest(); VDF.hill(); for (let i = 0; i < 6; i++) QWater.lump(i, VDF.WATER); }],
  ],
  scout(st) { this.backdrop(); const V = Cam.view(); VD_EDGE.forEach((b, i) => { if (b[0] > V.x - 260 && b[0] < V.x + V.w + 260) VDV.pier(i); }); const told = st.told || (st.told = {}); this.LATER.forEach(([a, b, fn], i) => { if (told[i] || b < V.x || a > V.x + V.w) return; told[i] = true; Quill.bare(() => fn(this)); }); },
  draw() {
    if (Quill.scouting && Painters.on) this.scout(G.mst); const st = G.mst, V = Cam.view(), t = reduceMotion ? 0 : G.clock, Q = VDW(); if (!Q.land) { Q.land = VDK.land(Q); Q.deco = vdDeco(); } const cx = V.x + V.w / 2, on = (a, b) => b > V.x - 60 && a < V.x + V.w + 60;
    if (on(11650, VDX.lip)) this.race0(st, t, V); if (on(4700, 5000)) this.lift0(st, t);
    if (st.end.sky) Quill.bare(() => this.sky(st)); if (st.part === 'home') Quill.bare(() => this.stock());
    // the wall of the den and the tubes behind the play space is the view itself; what stands there comes first
    for (const d of Q.deco) if (d.x > V.x - 210 && d.x < V.x + V.w + 210 && d.y > V.y - 60 && d.y < V.y + V.h + 420) this.deco(d, t, st); this.sky1(st, t); if (on(10480, 11900)) this.den0(st, t);
    if (on(5900, 7500)) this.pillars(st, t); this.dragonBack = st.c.lava !== null || st.part === 'surf'; if (this.dragonBack) this.dragon0(st, t); if (on(10470, 10560)) this.door0(st);
    Pools.draw(); if (on(11650, VDX.lip)) Quill.bare(() => VDF.pits(V, t)); Q.land.draw();
    for (const [x, y, k, z = 1] of VD_NOOK) if (on(x - 150, x + 150) && y > V.y - 20 && y < V.y + V.h + 180) { ctx.save(); ctx.translate(x, y); ctx.scale(z, z); blitSprite(artSprite('vdNook' + k, 310, 200, 155, 178, c => VDP.nook(c, k), 1.4), 0, 0); ctx.restore(); Lumen.lamp(x, y - 70, 200, '#ffb060', 0.8); }
    if (on(4960, 5340)) VD_WIN.forEach(w => { if (w > V.y - 260 && w < V.y + V.h + 260) this.cave(st, w); });
    if (on(3540, 4440)) this.bridge0(st, t); if (on(7400, 9800)) this.golf0(st, t); if (on(10000, 10700)) this.gong0(st, t); if (st.part === 'home' && st.cake.at === 'cart' || on(400, 800)) { blitSprite(artSprite('vdCart', 270, 90, 110, 74, c => VDP.cart(c), 1.4), VDX.cart, Q.f(VDX.cart) + 4); if (st.cake.at === 'cart') VDP.whole(21, 0.7, t, VDX.cart, Q.f(VDX.cart) - 54, 1.02); }
    if (cx > 35300) { const y = Q.f(VDX.cake); blitSprite(artSprite('vdTable', 300, 130, 150, 112, c => VDP.table(c), 1.3), VDX.cake, y + 3); if (st.part === 'party') VDP.whole(Math.max(8, Math.round(st.got / Q.max * 21)), st.end.blown ? 0 : 1, t, VDX.cake, y - 58, 1); }
    Quill.bare(() => { this.wave0(st, t); if (on(11650, VDX.lip + 200)) { VDF.river(11652, VDX.lip + 2, V, t); this.water(st, t, V); } }); if (on(11650, VDX.lip)) this.race1(st, t, V); if (!this.dragonBack) this.dragon0(st, t); this.tail0(st); this.aim(st, t); this.line(st, t); this.pick(st, t, V);
    for (const k of st.h[0].x > st.h[1].x ? [1, 0] : [0, 1]) this.hero(st, st.h[k], t); this.fire(st, t); this.bits(st, t); if (st.pops.length) Quill.bare(() => this.pops(st)); Quill.bare(() => this.flood(st, t));
    for (const q of Pools.list) if (q.kind === 'lava' && on(q.x, q.x + q.w)) for (let x = q.x + 60; x < q.x + q.w; x += 230) if (x > V.x - 100 && x < V.x + V.w + 100) Lumen.lamp(x, q.y - 30, 260, '#ff8a3c', 0.75);
  },
  // close to the lens: leaves in the valley, rock and glass further on
  drawTop() {
    const V = Cam.view(), cx = V.x + V.w / 2, st = G.mst, k = cx < 3000 ? 'v' : cx < 5000 ? 'c' : cx < 7400 ? 'h' : cx < 10400 ? 'g' : cx < 11900 ? '' : cx < 19600 ? 'h' : cx < 27200 ? 't' : cx < 34200 ? 'n' : '', P = 1.5; if (!k || st.c.clip !== null || st.lift.y < 3860 && cx < 5000) return;
    for (let i = Math.floor((cx * P - V.w) / 780); i < (cx * P + V.w) / 780; i++) { const h = hash(i, 57), x = cx + (i * 780 + h % 360 - cx * P), q = h % 3; if (x > V.x - 240 && x < V.x + V.w + 240) blitSprite(artSprite('vdNear' + k + q, 360, 170, 180, 160, c => VDP.near(c, k, q), 1), x, V.y + V.h + 22 + (h >>> 8) % 24); }
  },

  hud() {
    const st = G.mst, Q = VDW(); Lens.time(false); HUD.count(0, a => { a.save(); a.translate(0, 9); a.scale(0.74, 0.74); VDP.stick(a, 2); a.fillStyle = '#ffb63c'; a.beginPath(); a.ellipse(0.5, -30, 3.6, 6, 0, 0, 6.3); a.fill(); a.restore(); }, st.got, Q.max); if (G.mode !== 'play') return;
    if (st.part === 'slope' && st.sl.s === 1 && !st.goal) for (let i = 0; i < 3; i++) { const x = Cam.sx(st.c.x), p = [x + (i - 1) * 30, Math.max(x > W - 210 ? 98 : 26, Cam.sy(st.c.y - 356))]; ctx.fillStyle = 'rgba(16,18,24,0.72)'; circle(p[0], p[1], 12); ctx.fill(); ctx.fillStyle = i < st.ret ? '#ffc43d' : 'rgba(255,255,255,0.22)'; circle(p[0], p[1], 8); ctx.fill(); if (i < st.ret) { ctx.strokeStyle = VDI; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(p[0] - 4, p[1]); ctx.lineTo(p[0] - 1, p[1] + 3.4); ctx.lineTo(p[0] + 4.4, p[1] - 3.6); ctx.stroke(); } }
    if (st.part === 'surf') { for (let i = 0; i < 3; i++) { const x = W / 2 + (i - 1) * 40, y = 28, w = st.race.won && st.race.won[i], z = st.race.leg === i + 1 && st.t - (st.race.pop || 0) < 0.5 ? 1.4 : 1; ctx.fillStyle = 'rgba(16,18,24,0.72)'; circle(x, y, 16 * z); ctx.fill(); ctx.fillStyle = w === undefined ? 'rgba(255,255,255,0.2)' : PCOL[w]; circle(x, y, 11.5 * z); ctx.fill(); text(w === undefined ? String(i + 1) : w ? 'B' : 'P', x, y + 0.5, 13, w === undefined ? C.paper : '#ffffff', 'center'); } }
    // where to go
    const E = st.tee, p = st.h[0], b = st.h[1]; if (st.part === 'golf' && !st.hush && (E.k === 0 && E.bridge > 0 || E.k === 1 && E.lift)) { for (const h of st.h) if (E.k ? h.y > 1900 && Math.abs(h.x - 8928) > 40 : h.x < 8560) HUD.point(E.k ? 8928 : 8620, E.k ? (E.liftY || 2436) - 30 : 2410, { id: h.k }); }
    else if (st.part === 'golf' && E.k < 3 && !st.hush) { const q = Q.tees[E.k], far = E.k === 1 ? p.y < 1900 && !E.lift : E.k === 0 && p.x > 8560; if (p.mode === 'walk' && !far && Math.abs(p.x - q.x) > 60) HUD.point(q.x, Q.f(q.x) - 26, { id: 0 }); if (p.mode === 'walk' && far) { const x = E.k ? VDX.winch : VDX.chain; if (Math.abs(p.x - x) > 60) HUD.point(x, Q.f(x) - 100, { id: 0 }); } if (p.mode === 'tee' && b.mode === 'walk') HUD.point(q.x - 46, Q.f(q.x) - 60, { id: 1 }); }
    if (st.part === 'tub' && st.tub.k < 2 && st.tub.s === 'sit' && Math.abs(b.x - VD_PIL[st.tub.k] + VD_WEDGE + 44) > 60) HUD.point(VD_PIL[st.tub.k] - VD_WEDGE - 8, 2612, { id: 1 }); if (st.part === 'den' && st.den.s === 'trap' && Math.abs(b.x - VDX.tail) > 110) HUD.point(VDX.tail, 1730, { id: 1 });
    for (const [id, what, s] of this.tips(st)) { const h = st.h[id]; HUD.prompt(id, what, s, { at: [h.x, h.y - 58] }); }
  },
});

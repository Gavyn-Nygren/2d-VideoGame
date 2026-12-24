/* Pip & Bo - Level 38-4 Speedboat Getaway: what it looks like. Drawn by hand Dec 2026 with SPY.sea (its painter's 3D: sea-art.js, the
   skies and walls: sea-land.js, what stands on the water: sea-things.js, boats and people: sea-boats.js). Loads before speedboat.js,
   which keeps the rules and hands over what the view must know: K.boatView({ C, WID, waterAt, wave, scr, boatAt, SHIP, OUT, GATE, R })
     backdrop(st)  the sky      draw(st)  everything else      pictures()  asks for all of them in the order they come up */
'use strict';

SPY.boatView = g => {
  const K = SPY, S = K.sea, A = K.art, BX = S.BX, TAU = Math.PI * 2, { C, WID, waterAt, wave, scr, boatAt, SHIP, OUT, GATE, R } = g, L01 = v => clamp(v, 0, 1), ease = v => v * v * (3 - 2 * v), lerp = K.lerp, sm = (d, a, b) => ease(L01((d - a) / (b - a))), AMBER = '#ffd25a';

  /* ---------- where they are: the sky, the water, the walls ---------- */
  function place(st) { // [place, next place, 0..1]
    if (st.dawn) return ['storm', 'dawn', L01(st.dT / 1.2)]; const d = st.cd; return d < 48000 ? ['town', 'docks', sm(d, 29600, 32600)] : d < 80000 ? ['docks', 'river', sm(d, 63500, 65500)] : ['river', 'storm', sm(d, 96800, 102500)];
  }
  const TEX = {}, tex = (k, n, paint) => { TEX[k] = Array.from({ length: n }, (q, i) => ({ key: k + i, paint: c => paint(c, i) })); }; tex('house', 9, S.house); tex('dock', 6, S.dock); tex('bank', 5, S.bank); tex('tower', 6, S.tower); tex('shed', 3, S.shed); tex('hold', 3, S.hold);
  // never the same one twice in a row, nor opposite itself
  const row = (k, a, b) => (i, side) => { const l = TEX[k], d = i * S.SEG; return d + S.SEG > a && d < b ? l[(((i * 2 + (side > 0 ? 1 + (l.length >> 1) : 0) + Math.floor(i / 5)) % l.length) + l.length) % l.length] : null; };
  const wall = (k, h, a, b, o) => Object.assign({ h, from: a, to: b, tex: row(k, a, b), kind: k }, o), WALLS = [wall('tower', 890, 67200, 98200, { off: 280, res: 0.62, mirror: false }), wall('house', 432, 1505, GATE, { land: { y: 222, w: 1500, col: '#1b2636', lines: '#26364a' } }), wall('dock', 376, 30800, SHIP, { land: { y: 80, w: 1600, col: '#27343a', lines: '#33444a' } }), wall('bank', 242, OUT, 98400, { land: { y: 60, w: 1500, col: '#2c3a4e' } }), wall('shed', 330, -1200, 1505, { half: () => 330 }), wall('hold', 330, SHIP + 12, OUT, { half: () => 300 })];
  const lean = () => clamp(-S.V.yaw * S.V.D * 0.9, -240, 240), roll = (st, fn) => { ctx.save(); Lens.apply(); ctx.translate(480, 300); ctx.rotate(st.cr || 0); ctx.translate(-480, -300); fn(); ctx.restore(); };
  function backdrop(st) { const t = place(st); roll(st, () => Quill.bare(() => { const k = t[2]; if (k < 1) S.sky(t[0], 1, lean()); S.sky(t[1], k, lean()); if (st.boltT > 0) bolt(st); })); return true; }
  function bolt(st) { // lightning: the clouds light up, one crooked stroke down to the sea
    const k = st.boltT / 0.5, y0 = S.V.hor, on = k > 0.8 || k < 0.62 && k > 0.4; ctx.fillStyle = 'rgba(214,236,240,' + ((reduceMotion ? 0.4 : 1) * (on ? 0.2 * k : 0.05 * k)).toFixed(3) + ')'; ctx.fillRect(-90, -120, 1140, y0 + 121); if (!on) return; let x = st.boltX, y = -40; const P = [[x, y]], n = Math.floor(st.boltX); for (let i = 0; i < 11; i++) { x += (S.hash(i, n) - 0.5) * 66; y += (y0 + 40) / 11; P.push([x, y]); }
    const branch = (L, w) => { for (const [d, c] of [[w * 5, 'rgba(170,214,226,0.25)'], [w * 1.9, 'rgba(24,46,58,0.7)'], [w, '#fbfff4']]) { ctx.strokeStyle = c; ctx.lineJoin = 'miter'; ctx.lineWidth = d; ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); } }; branch(P, 3.6); for (const [i, s] of [[4, 1], [7, -1]]) branch([P[i], [P[i][0] + s * 34, P[i][1] + 26], [P[i][0] + s * 46, P[i][1] + 54]], 1.6);
  }

  /* ---------- the pictures: [key, box, painter, px per px] ---------- */
  const P = {
    pole: n => ['pole' + n % 3, BX.pole, c => S.pole(c, n % 3)], gondola: n => ['gon' + n % 3, BX.gondola, c => S.gondola(c, n % 3), 1.5], crate: () => ['crate', BX.crate, S.afloat, 1.5], barrel: () => ['barrel', BX.barrel, S.barrel, 1.5], mine: () => ['mine', BX.mine, S.mine, 1.5], logs: () => ['logs', BX.logs, S.logs, 1.3], buoy: on => ['buoy' + (on ? 1 : 0), BX.buoy, c => S.buoy(c, on), 1.5], rock: n => ['rock' + n % 5, BX.rock, c => S.rock(c, n % 5)], can: () => ['can', BX.can, S.can, 1.8], bottle: up => (up ? ['bottleup', BX.bottleUp, S.bottleUp, 1.8] : ['bottle', BX.bottle, S.bottle, 1.8]),
    box: n => ['box' + n % 3, BX.box, c => S.box40(c, n % 3)], crane: () => ['crane', BX.crane, S.crane, 0.9], arch: n => ['arch' + n % 2, BX.arch, c => S.arch(c, 360, n % 2)], low: () => ['low', BX.low, c => S.lowBridge(c, 360)], gate: () => ['gate', BX.gate, c => S.waterGate(c, 360)], port: () => ['port', BX.port, S.portcullis], plank: () => ['plank', BX.plank, S.plankDoor], ship: () => ['ship', BX.ship, S.ship, 0.9], sdoor: () => ['sdoor', BX.sdoor, S.shipDoor], shed: () => ['shedframe', BX.shed, c => S.shedFrame(c, 330, 330), 1], hold: () => ['holdframe', BX.hold, c => S.holdFrame(c, 300, 330), 1],
    pier: () => ['pier', BX.pier, c => S.pier(c, 760), 0.8], leaf: () => ['leaf', BX.leaf, S.leaf], flood: () => ['flood', BX.flood, S.flood], mole: s => ['mole' + s, BX.mole, c => S.mole(c, s)], light: () => ['light', BX.light, S.light, 1], lock: () => ['lock', BX.lock, S.lock, 1.8], sub: dead => ['sub' + (dead ? 1 : 0), BX.sub, c => S.sub(c, dead), 1.1], eye: k => ['eye' + k, BX.eye, c => S.eye(c, k), 1.3], plane: () => ['plane', BX.plane, S.plane, 1.3],
  }, ROOF = { shed: ['shedroof', [0, 0, 660, 420], S.shedRoof], hold: ['holdroof', [0, 0, 600, 420], S.holdRoof] }, DECK = k => ['deck' + k, [0, 0, 300, 480], c => S.deck(c, k)];
  const put = (p, d, X, y, o = {}) => S.put(p[0], p[1], p[2], d, X, y, p[3] ? Object.assign({ res: p[3] }, o) : o), pic = (p, x = 0, y = 0) => A.pic('sea' + p[0], x, y, p[1], p[2], p[3] || 1.2), ask = p => S.ask(p[0], p[1], p[2], p[3] || 1.2), askWall = (k, n = 99) => { const w = WALLS.find(q => q.kind === k); TEX[k].slice(0, n).forEach(t => S.ask(t.key, [0, -w.h, S.SEG, 16], t.paint, w.res || 1)); };
  function pictures() {
    Quill.bare(() => { ctx.save(); ctx.globalAlpha = 0.004;
      S.skies(['town']); S.waters(['town']); askWall('shed'); ask(ROOF.shed); ask(P.shed()); ask(P.plank()); S.fleet(); A.things(['#ffd25a']); askWall('house'); [P.pole(0), P.pole(1), P.pole(2), P.bottle(), P.gondola(0), P.gondola(1), P.gondola(2), P.arch(0), P.arch(1), P.barrel(), P.can(), P.crate(), P.lock(), DECK('wood'), P.low(), P.bottle(1), P.gate(), P.port()].forEach(ask); A.people();
      S.waters(['docks']); S.skies(['docks']); askWall('dock'); [P.buoy(0), P.buoy(1), P.crane(), P.box(0), P.box(1), P.box(2), P.logs(), P.ship(), P.sdoor(), P.hold(), ROOF.hold, DECK('iron')].forEach(ask); askWall('hold');
      S.waters(['river']); S.skies(['river']); askWall('bank'); askWall('tower'); [P.mine(), P.pier(), P.leaf(), P.flood(), P.mole(-1), P.mole(1)].forEach(ask); K.tower.beasts();
      S.waters(['storm']); S.skies(['storm']); [0, 1, 2, 3, 4].forEach(n => ask(P.rock(n))); ask(P.light()); ask(P.sub(false)); [1, 2, 3, 0].forEach(k => ask(P.eye(k))); S.maw(1); ask(P.sub(true)); S.waters(['dawn']); S.skies(['dawn']); ask(DECK('plane')); ask(P.plane()); ctx.restore(); });
  }

  /* ---------- what lies on the course ---------- */
  const LATER = new Set(['ramp', 'arch', 'gate', 'ship', 'ring', 'bridge', 'flood', 'light', 'low', 'chain', 'box']); // (these stay in the picture when they are behind)
  function items(st, t) {
    for (const it of st.items) {
      const z = it.d - st.cd; if (z > 6300 || z < -400) continue; const X = C(it.d) + it.u, d = it.d, bob = Math.sin(t * 2.1 + it.id * 1.7) * 4 + waterAt(st, d, it.u), n = it.id, up = it.y > 0; if (it.done && !LATER.has(it.k)) continue;
      switch (it.k) {
        case 'pole': put(P.pole(n), d, X, 0); break; case 'gondola': put(P.gondola(n), d, X, bob * 0.5, { flip: it.u > 0, k: 1.25 }); break; case 'crate': put(P.crate(), d, X, bob - 6, { k: 1.06, rot: Math.sin(t * 1.7 + n) * 0.05 }); break; case 'barrel': put(P.barrel(), d, X, (it.y || 0) + (up ? 0 : bob - 6), { k: 1.1, rot: up ? t * 7 : Math.sin(t * 2 + n) * 0.1 }); break;
        case 'mine': put(P.mine(), d, X, (it.y || 0) + (up ? 0 : bob - 8), { k: 1.15 }); S.add(d - 1, q => { if (q < 2600 && Math.sin(t * 9 + n) > 0) S.at(q, X, (it.y || 0) + bob + 78, () => A.shine(0, 0, 40, 0.9, '#ff6a4a')); }); break; case 'logs': put(P.logs(), d, X, bob - 14); break;
        case 'buoy': put(P.buoy(Math.sin(t * 5 + n) > 0), d, X, bob, { rot: Math.sin(t * 1.9 + n) * 0.12, k: 1.15 }); break; case 'rock': { const a = L01(1.1 + (z + 30) / 160); if (a > 0) put(P.rock(n), d, X, waterAt(st, d, it.u) * 0.5 - 16, { k: 1.1, a }); } break; case 'spout': S.add(d, q => S.at(q, C(d) + (it.uu === undefined ? it.u : it.uu), waterAt(st, d, it.u) - 10, () => S.spout(t + n))); break;
        case 'can': put(P.can(), d, X, 34 + bob * 1.4, { k: 1.5, rot: Math.sin(t * 2.4) * 0.08 }); break; case 'bottle': put(P.bottle(up), d, X, up ? it.y + 18 + Math.sin(t * 2.2 + d * 0.004) * 8 : 32 + bob * 1.3, { k: 1.45, rot: Math.sin(t * 2.1 + d) * (up ? 0.1 : 0.07) }); break;
        case 'box': crateOnHook(st, it, d, t); break; case 'arch': if (it.man && !it.man.gone) man(st, it, t); put(P.arch(n), d, C(d), 0); break; case 'low': if (!it.smash) put(P.low(), d, C(d), 0, { k: 1.02 }); break; case 'chain': S.add(d, q => chain(it, q, d, t)); break;
        case 'gate': put(P.port(), d + 10, C(d), 246 * ease(it.open || 0)); put(P.gate(), d, C(d), 0); locks(it, t); break; case 'ship': { const o = 196 * ease(it.open || 0); put(P.ship(), d + 8, C(d), 0); if (!it.smash) for (const s of [-1, 1]) put(P.sdoor(), d, C(d) + s * o, 0, { flip: s < 0 }); locks(it, t); break; }
        case 'ring': put(P.hold(), d, C(d), 0); if (d - 434 > SHIP - 400) roof('hold', Math.max(SHIP + 12, d - 434), d, 300); break; case 'ramp': ramp(it); break; case 'light': lighthouse(d, X, t); break;
        case 'flood': { const y = -170 * (1 - L01((3000 - z) / 2000)); for (let i = -4; i <= 4; i++) if (!it.smash || Math.abs(i) > 1) put(P.flood(), d, C(d) + i * 262, y, { k: 1.3 }); break; }
        case 'bridge': { const th = lerp(1.2, 0.16, ease(L01((5000 - z) / 4700))); put(P.pier(), d + 4, C(d), 0); for (const s of [-1, 1]) { put(P.leaf(), d, C(d) + s * 778, 262, { k: 1.36, flip: s > 0, rot: s * th }); S.add(d - 1, q => S.at(q, C(d) + s * (778 - Math.cos(th) * 750), 262 + Math.sin(th) * 750, () => { if (Math.sin(t * 9 + s) > 0) A.shine(0, 0, 120, 1, '#ff6a4a'); })); } break; }
      }
    }
    // the river ends between two round mole heads with harbour lights, red to the left and green to the right
    for (const s of [-1, 1]) { const d = 98420; if (d - st.cd < 6300) put(P.mole(s), d, C(d) + s * 830, 0, { k: 1.25 }); }
    if (st.cd < 2300) { for (let d = -240; d <= 1500; d += 290) put(P.shed(), d, 0, 0); for (let i = 1; i <= 6; i++) roof('shed', 1505 - i * 420, 1505 - (i - 1) * 420, 330); if (!st.seen.door) put(P.plank(), 1503, 0, 0, { k: 1.27 }); }
  }
  const roof = (k, a, b, w) => S.lay(...ROOF[k], { a, b, X: C, y: () => 330, w: () => w });
  function locks(it, t) { for (const l of it.locks) if (l.hp > 0) put(P.lock(), it.d - 6, C(it.d) + l.u, l.y, { k: 1.2 + Math.sin(t * 6) * 0.05 }); }
  function lighthouse(d, X, t) { put(P.light(), d, X, -8, { k: 2.1 }); S.add(d + 1, q => S.at(q, X, 1012, () => { const a = t * 0.9; ctx.globalCompositeOperation = 'lighter'; for (const s of [0, Math.PI]) { const l = 2600 * Math.cos(a + s), h = ctx.createLinearGradient(0, 0, l, 0); h.addColorStop(0, 'rgba(255,240,196,0.34)'); h.addColorStop(1, 'rgba(255,240,196,0)'); ctx.fillStyle = h; for (const w of [200, 130]) { ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(l, -w); ctx.lineTo(l, w); ctx.lineTo(0, 14); ctx.fill(); } } })); }
  function crateOnHook(st, it, d, t) { // swings from the arm of the crane beside it; the rope, shot through, whips up to the arm
    const s = it.side, u = it.cut ? it.cu : it.uu === undefined ? it.u : it.uu, y = it.cut ? it.fy : 10; put(P.crane(), d + 60, C(d) + s * 830, 60, { k: 1.4, flip: s > 0 }); S.add(d, z => S.at(z, C(d) + u, y + 206, () => { const up = it.cut ? 90 + 900 * Math.pow(Math.max(0, st.T - it.cutT), 1.5) : 0; if (up > 640) return; for (const [w, c] of [[8, '#10121b'], [4, '#c8b88e']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(it.cut ? (it.u - u) * up / 1300 + Math.sin(st.T * 26) * 14 : 0, -up); ctx.quadraticCurveTo((it.u - u) * (it.cut ? 0.5 + up / 2600 : 0.4), Math.min(-330, -up - 60), it.u - u, -650); ctx.stroke(); } })); if (it.done) return;
    put(P.box(it.id), d - 1, C(d) + u, y, { rot: it.cut ? (10 - it.fy) * 0.003 : -(it.lean || 0) }); if (!it.cut) S.add(d - 2, z => S.at(z, C(d) + u, y + 206, () => { const r = 40 + 5 * Math.sin(t * 7); A.shine(0, 0, 70, 0.5, AMBER); A.ring(0, 0, r, r, AMBER, { rot: t }); }));
  }
  function man(st, it, t) { const m = it.man; S.add(it.d + 3, z => S.at(z, C(it.d) + m.u, 326, () => { A.goon(0, 0, { s: 1.75, t, face: (m.vx || (st.u - m.u)) > 0 ? 1 : -1, pose: m.st === 'run' && Math.abs(m.vx || 0) > 30 ? 'run' : m.st === 'done' ? 'fist' : 'startle' }); if (m.st !== 'done') pic(P.barrel(), 0, -100 + (m.st === 'hold' ? -8 + Math.sin(t * 30) * 2 : 8)); })); }
  function chain(it, z, d) { // from a winch on each wall to the padlock in the middle
    const L = 352, o = it.open || 0, x = u => S.x(C(d) + u, z), y = h => S.y(h, z), s = S.s(z); for (const q of [-1, 1]) { const a = [q * L, 150], c = o ? [q * (L - 30), 60] : [q * 190, 56], b = o ? [q * (L - 60 - 200 * (1 - o)), 66 - 150 * o] : [0, 76], N1 = 9, pts = []; for (let i = 0; i <= N1; i++) { const v = i / N1, w = 1 - v; pts.push([x(w * w * a[0] + 2 * w * v * c[0] + v * v * b[0]), y(w * w * a[1] + 2 * w * v * c[1] + v * v * b[1]), s]); } S.chain(pts); S.at(z, C(d) + q * L, 150, () => S.winch(), 0.95); }
    if (it.locks[0].hp > 0) S.at(z, C(d), 66, () => { ctx.scale(1.35, 1.35); pic(P.lock()); });
  }
  function ramp(r) { // planks laid from the water up, on trestles
    const h = d => (r.last ? -30 : 0) + (r.H + (r.last ? 30 : 0)) * L01((d - r.d) / r.len), X = d => C(d) + r.u, w = r.hw, k = r.iron || r.last ? 'iron' : 'wood', b = r.d + r.len, col = k === 'iron' ? ['#38444c', '#46545c'] : ['#5a3e2c', '#6b4a34'], n = Math.ceil(r.len / 70); for (let i = 0; i < n; i++) { const p = r.d + i * r.len / n, q = r.d + (i + 1) * r.len / n; S.add(q + 1, () => { for (const s of [-1, 1]) { S.quad([[X(p) + s * w, h(p), p], [X(q) + s * w, h(q), q], [X(q) + s * w, -8, q], [X(p) + s * w, -8, p]], col[s < 0 ? 0 : 1], '#10121b', 3); S.quad([[X(p) + s * w, h(p) * 0.52, p], [X(q) + s * w, h(q) * 0.52, q], [X(q) + s * w, h(q) * 0.44, q], [X(p) + s * w, h(p) * 0.44, p]], 'rgba(16,18,27,0.55)'); } }); }
    S.add(b + 2, () => S.quad([[X(b) - w, h(b), b], [X(b) + w, h(b), b], [X(b) + w, -8, b], [X(b) - w, -8, b]], 'rgba(16,18,27,0.6)')); S.lay(...DECK(k), { a: r.d, b, X, y: h, w: () => w });
  }

  /* ---------- who is out there ---------- */
  function foes(st, t) {
    for (const f of st.foes) if (f.t >= 0) { const d = st.d + f.z, y = waterAt(st, d, f.u); S.add(d, z => S.at(z, C(d) + f.u, y, () => (f.k === 'ski' ? S.ski({ t, roll: f.roll, hot: f.st === 'tell' && Math.sin(t * 40) > 0 || f.st === 'ram' }) : S.foeBoat({ t, roll: f.roll * 0.7 + (f.flinch > 0 ? Math.sin(t * 40) * 0.1 : 0), throw: f.throw, hp: f.hp })), f.k === 'ski' ? 1.25 : 1.35)); if (f.st === 'tell') S.add(d - 2, z => S.at(z, C(d) + f.u, 172 + Math.abs(Math.sin(t * 12)) * 10, () => S.bang(), 1.1)); }
    for (const q of st.tors) { S.add(q.d, z => S.at(z, C(q.d) + q.u, waterAt(st, q.d, q.u) - 6, () => S.torpedo(t + q.u), 1.25)); if (q.d > st.d - 200) S.lane({ d: q.d + 420, len: 390, at: d => { const v = (d - q.d) / 420; return [C(q.d) + q.u - q.vu * 0.5 * v, waterAt(st, d, q.u) + 1, 0.6 * (1 - v)]; }, w: d => 24 + (d - q.d) * 0.11 }); }
    const H = st.heli; if (!H) return; const d = st.d + H.z; S.add(d, z => S.at(z, C(d) + H.u, H.y, () => { if (H.spin) ctx.rotate(Math.sin(H.spin) * 0.6); if (H.flinch > 0 || H.hp < 4) for (let i = 0; i < 4; i++) A.smoke(i, -H.face * (20 + i * 40) + Math.sin(t * 9 + i) * 8, -90 - i * 30, 1.2 + i * 0.6, 0.7 - i * 0.14); K.tower.heli(0, 0, { face: H.face, s: 1.7, t, tilt: H.tilt || 0, gun: H.gun }); }));
    if (H.hp > 0 && H.y < 700) S.add(d + 3, () => { const h = ctx.createLinearGradient(0, S.y(H.y, H.z), 0, S.y(0, H.z)); h.addColorStop(0, 'rgba(255,246,206,0.36)'); h.addColorStop(1, 'rgba(255,246,206,0.04)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const w of [190, 120]) S.quad([[C(d) + H.u - 14, H.y - 50, d], [C(d) + H.u + 14, H.y - 50, d], [C(d) + H.u + w, 0, d - 260], [C(d) + H.u - w, 0, d - 260]], h); ctx.restore(); }); Lumen.lamp(S.x(C(d) + H.u, H.z), S.y(H.y, H.z), 90, '#ffe6c0', 0.5);
  }
  function sub(st, t) { // Count Zero's submarine: it looms ahead of them, he stands on the tower and shakes his fist
    const s = st.sub; if (!s || s.y < -540) return; const d = st.d + s.z, sh = s.shake > 0 ? Math.sin(t * 60) * 12 * s.shake : 0, dead = s.st === 'dead', wl = s.y / s.k; S.add(d, z => S.at(z, C(d) + s.u, s.y, () => {
      ctx.save(); ctx.beginPath(); ctx.rect(-900, -1200, 1800, 1200 + wl + 6); ctx.clip(); ctx.translate(sh, -130); ctx.rotate(Math.sin(t * 0.9) * 0.025 + (s.wd ? 0.07 : 0)); if (!dead || s.t < 5) K.zero(-8, -298, { s: 1.75, face: Math.sin(t * 0.7) > 0 ? 1 : -1, pose: dead || s.shake > 0 ? 'startle' : 'fist', t }); pic(P.sub(dead)); if (dead) for (let i = 0; i < 6; i++) { const u = (t * 0.5 + i / 6) % 1; A.smoke(i, -180 + i * 74 + u * 50, -190 - u * 260, 2.2 + u * 4, 0.8 * (1 - u)); }
      for (let i = 0; i < 3; i++) { const hp = s.eye[i], hot = i === s.hot && s.st === 'fight' && s.shut <= 0 && hp > 0, k = hot ? 1.08 + Math.sin(t * 8) * 0.05 : 1; ctx.save(); ctx.translate((i - 1) * 250, -60); ctx.scale(k, k); pic(P.eye(hp <= 0 ? 0 : hot ? 2 : 3)); if (hot) A.shine(0, 0, 140, 0.5, '#ff8a4a'); else if (hp <= 0 && Math.sin(t * 13 + i * 2) > 0.7) A.shine(0, 0, 60, 0.8, '#ffb060'); ctx.restore(); }
      ctx.translate(0, 34); S.maw(dead ? 0.9 : s.st === 'mouth' ? s.open : s.warn ? 0.18 : 0); ctx.restore(); if (s.y > -480) for (let i = 0; i < 7; i++) S.churn(-480 + i * 160, wl + 4 + Math.sin(t * 5 + i) * 4, 104, t, i * 1.3);
    }, s.k)); if (!dead) Lumen.lamp(S.x(C(d) + s.u, s.z), S.y(s.y + 200, s.z), 200, '#ff9a5a', s.st === 'mouth' ? 0.8 : 0.4);
    if (s.st === 'mouth' && s.open > 0.3) S.add(d - 4, () => { ctx.save(); ctx.globalAlpha = 0.55 * s.open; for (let i = 0; i < 12; i++) { const u = (t * 0.9 + i / 12) % 1, a = d - 760 * (1 - u), w = Math.sin(i * 2.4), X = C(d) + s.u + w * 420 * (1 - u); S.quad([[X - 5, 4, a], [X + 5, 4, a], [X + 1 - w * 60, 6, a + 110], [X - 1 - w * 60, 6, a + 110]], '#e6f2ee'); } ctx.restore(); }); // (the water runs into it)
  }
  const BOARD = { '#8a5a3a': 1, '#8a5a3c': 1, '#d83a3a': 1, '#2a3048': 3, '#6a7a84': 3, '#5a6c84': 3, '#e0ac48': 0 };
  function bits(st, t) {
    for (const b of st.bits) {
      if (b.k === 'splash') { S.add(b.d, z => { const k = L01((z + 150) / 170); if (k > 0) S.at(z, C(b.d) + b.u, waterAt(st, b.d, b.u), () => { ctx.globalAlpha *= k; A.splash(0, 4, b.t / b.T, b.r / 30, b.seed | 0); }); }); continue; }
      S.add(b.d, z => S.at(z, C(b.d) + b.u, b.y, s => { const u = b.t / b.T; if (b.k === 'burst') { S.burst(u, b.r, b.cols, b.seed); if (b.t < 0.2 && b.r > 100) Lumen.lamp(S.x(C(b.d) + b.u, z), S.y(b.y, z), Math.min(420, b.r * 3.4 * s), b.cols[1], 0.7 * (1 - b.t / 0.2)); } else if (b.k === 'plank') { ctx.rotate(b.rot); ctx.globalAlpha *= L01((b.T - b.t) * 4); S.bits.board(BOARD[b.col] || 0, b.w); } else if (b.k === 'goon') { ctx.rotate(b.rot); A.goon(0, 40, { s: 1.6, t, pose: 'startle' }); } else if (b.k === 'hat') { ctx.rotate(b.rot); S.bits.hat(); } else if (b.k === 'smoke') A.smoke(b.seed | 0, 0, 0, b.r / 16 * (0.6 + u * 1.3), 0.7 * (1 - u)); }));
    }
  }

  /* ---------- the two of them ---------- */
  function wake(st) {
    const T = st.trail; if (T.length < 3) return; const near = d => { let i = T.length - 1; while (i > 0 && T[i].d > d) i--; const a = T[i], b = T[Math.min(T.length - 1, i + 1)]; return [lerp(a.u, b.u, b.d > a.d ? L01((d - a.d) / (b.d - a.d)) : 0), a.a]; }; S.lane({ d: st.d + 2, len: 420, at: d => { const [u, on] = near(d); return [C(d) + u, waterAt(st, d, u) + 1, on ? 0.92 * (1 - (st.d - d) / 900) : 0]; }, w: d => 104 + (st.d - d) * 0.34 });
  }
  function boat(st, t) {
    const z = st.d - st.cd, X = C(st.d) + st.u, Pl = st.plane; if (st.state === 'end' && st.inP) return; const y = st.y, wy = waterAt(st, st.d, st.u); if (y - wy > 14 && !st.ramp) S.add(st.d + 1, q => S.at(q, X, wy, () => { ctx.fillStyle = 'rgba(4,10,24,0.42)'; ctx.beginPath(); ctx.ellipse(0, 0, 120 * Math.max(0.4, 1 - (y - wy) / 700), 20, 0, 0, TAU); ctx.fill(); }));
    S.add(Pl && z > Pl.d - st.cd - 400 && st.state === 'end' ? Pl.d - 6 : st.d - 1, () => S.at(z, X, y, () => {
      if (st.state === 'sunk') { const u = L01(st.sT / 1.2); ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, 800, 410 - st.sT * 60); ctx.clip(); ctx.translate(0, u * 90); ctx.rotate(Math.sin(st.spin) * 0.5); crew(st, t); ctx.restore(); return; }
      const k = L01((st.v - 300) / 900) * (st.jet > 0 ? 1.4 : 1), wet = !st.air && !st.ramp && k > 0; ctx.save(); if (st.safe > 0 && st.hurt <= 0 && Math.sin(t * 34) > 0.5) ctx.globalAlpha *= 0.55; ctx.translate(0, wet ? Math.sin(t * 23) * 1.6 : 0); if (wet) Quill.bare(() => { for (const s of [-1, 1]) S.spray(s, k * (1 + clamp(st.steer * s, -0.5, 1) * 0.6), t); }); crew(st, t); if (wet) Quill.bare(() => S.churn(0, 20, 96, t, 1)); ctx.restore();
    }), true); const [bx, by] = boatAt(st); Lumen.lamp(bx, by - 70, 240, '#ffe8c8', 0.5); if (st.jet > 0) Lumen.lamp(bx, by, 190, '#8ae0f0', 0.7);
  }
  function crew(st, t) {
    const a = st.aim, [bx, by] = boatAt(st), hurt = st.hurt > 0, joy = st.cheer > 0 && !hurt && st.air, jet = st.jet > 0 ? 1 : 0.34 + Math.sin(t * 30) * 0.05, ang = Math.atan2(a.x - (bx + 78), (by - 128) - a.y), s = S.s(st.d - st.cd); st.gx = bx + 84 * s; st.gy = by - 150 * s;
    S.boat({ t, jet: st.v > 60 ? jet : 0, steer: st.steer, roll: st.roll, wear: 1 - st.hull / R.hull, paint() {
      const b = Math.abs(Math.sin(t * 11)) * 1.2, turn = st.steer * 0.5; if (hurt || joy) { for (const k of [0, 1]) { const x = k ? 46 : -46, f = k ? -1 : 1; Lens.hero(k, x, -60, hurt ? { s: 2.1, face: f, mood: 'dizzy', air: true, stun: true, rot: Math.sin(t * 20) * 0.14 * f } : { s: 2.15, face: f, mood: 'joy', air: true, hands: [[-15, -37], [15, -37]] }); } if (hurt) Quill.bare(() => S.wheel(-46, -98, Math.sin(t * 9) * 0.4)); return; }
      Quill.bare(() => S.wheel(-46 - st.steer * 6, -98, turn)); S.hero(0, -46, -62, { s: 2.25, look: Math.abs(st.steer) > 0.3 ? st.steer : 0, hands: [[-12.5, -20 - st.steer * 5], [12.5, -20 + st.steer * 5]], bounce: b, rot: st.steer * 0.1, t });
      const la = clamp(ang, -1.2, 1.2); Quill.bare(() => S.launcher(76, -120, la, st.kick, 1.06)); S.hero(1, 47, -58, { s: 2.25, look: clamp((a.x - 480) / 260, -1, 1), hands: [[4, -24], [14, -27 - st.kick * 2]], bounce: -b, rot: la * 0.12 - st.kick * 0.05, t });
    } });
  }
  function shots(st) { // a firework rocket: a tail of sparks behind a small star
    for (const s of st.shots) { const [x1, y1, q] = scr(st, s.d, s.u, s.y), k = s.t / s.T, e = 1 - Math.pow(1 - k, 1.7), at = u => { const v = 1 - Math.pow(1 - u, 1.7); return [lerp(s.x0, x1, v), lerp(s.y0, y1, v) - Math.sin(v * Math.PI) * 26]; }, [x, y] = at(k), z = lerp(1, Math.max(0.22, q), e); ctx.save(); ctx.lineCap = 'round'; for (const [w, a, c] of [[15, 0.4, '#7a3a24'], [11, 0.85, '#e2823a'], [5, 1, '#fff0b8']]) for (let i = 7; i > 0; i--) { const [ax, ay] = at(Math.max(0, k - i * 0.05)), [bx, by] = at(Math.max(0, k - (i - 1) * 0.05)); ctx.globalAlpha = a * (1 - i * 0.12); ctx.strokeStyle = c; ctx.lineWidth = w * z * (1 - i * 0.11); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); } ctx.globalAlpha = 1; ctx.fillStyle = '#fffbe6'; ctx.beginPath(); for (let j = 0; j < 10; j++) { const b = j * TAU / 10 + s.t * 20, r = z * (j & 1 ? 7 : 16) + 1; ctx.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); } ctx.fill(); A.shine(x, y, 46 * z + 8, 0.6, '#ffd28a'); ctx.restore(); Lumen.lamp(x, y, 70 * z + 20, '#ffd28a', 0.7); }
  }
  function plane(st, t) { // the seaplane with its tail ramp in the water; they drive straight up into it
    const Pl = st.plane; if (!Pl) return; const d = Pl.d + Pl.z, k = 1.6, X = C(Pl.d); if (d - st.cd > 6300) return; S.add(d, z => S.at(z, X, Pl.y, () => { if (Pl.y > 4) ctx.rotate(Math.sin(t * 1.4) * 0.02); Quill.bare(() => { pic(P.plane()); for (const s of [-1, 1]) S.prop(s * 270, -228, t * 38 * s); });
      if (st.inP) { ctx.save(); ctx.translate(0, -62); ctx.scale(0.72, 0.72); S.boat({ t: 0, jet: 0, steer: 0, roll: 0, wear: 1 - st.hull / R.hull }); ctx.restore(); for (const q of [0, 1]) Lens.hero(q, q ? 52 : -52, -50, { s: 2.6, face: q ? -1 : 1, mood: 'joy', air: true, hands: [[-15, -36 + Math.sin(t * 12 + q * 3) * 4], [13, -15]] }); K.briefcase(0, -50, 1.6, { gold: 1 }); } }, k), true);
    if (Pl.y >= 30) return; S.add(d - 2, z => S.at(z, X, 0, () => { for (const s of [-1, 1]) S.churn(s * 480, 4, 70, t, s); }, k)); if (st.inP) return; const a = Pl.d - 860, h = q => 72 * L01((q - a) / 760); for (let i = 0; i < 9; i++) { const p = a + i * 95, q = p + 95; S.add(q + 1, () => { for (const s of [-1, 1]) S.quad([[X + s * 172, h(p), p], [X + s * 172, h(q), q], [X + s * 172, -6, q], [X + s * 172, -6, p]], '#8f8468', '#10121b', 3); }); } S.lay(...DECK('plane'), { a, b: Pl.d, X: () => X, y: h, w: () => 172 });
  }
  function weather(st, t) { // speed, rain
    const V = S.V, k = st.fov || 0; ctx.lineCap = 'round'; if (k > 0.05) { ctx.strokeStyle = '#e6f2ee'; for (let i = 0; i < 34; i++) { const a = S.hash(i, 1) * TAU, u = (t * (1.7 + S.hash(i, 4)) + S.hash(i, 2)) % 1, r = 250 + u * u * 620, c = Math.cos(a), s = Math.sin(a); ctx.globalAlpha = k * 0.4 * u; ctx.lineWidth = 1 + u * 3; ctx.beginPath(); ctx.moveTo(480 + c * r * 1.3, V.hor + 40 + s * r); ctx.lineTo(480 + c * (r + 70 * u + 20) * 1.3, V.hor + 40 + s * (r + 70 * u + 20)); ctx.stroke(); } ctx.globalAlpha = 1; }
    if (st.amp > 0.1 && !st.dawn) for (let q = 0; q < 2; q++) { ctx.strokeStyle = q ? 'rgba(220,238,236,0.4)' : 'rgba(180,212,214,0.24)'; ctx.lineWidth = q ? 2 : 1; ctx.beginPath(); for (let i = 0; i < 62; i++) { const n = i + q * 90, c = t * (q ? 2.5 : 1.7) + S.hash(n, 7) * 5, u = c % 1, x0 = S.hash(n, Math.floor(c)) * 1240 - 140, y = u * 640 - 60, dx = (x0 - 480) * 0.0011 - 0.1, l = q ? 38 : 24; ctx.moveTo(x0 + dx * y, y); ctx.lineTo(x0 + dx * (y + l), y + l); } ctx.stroke(); }
  }
  function draw(st) {
    const t = st.clock, p = place(st); Lens.flow(0, 0); roll(st, () => {
      S.begin(); items(st, t); foes(st, t); sub(st, t); wake(st); bits(st, t); boat(st, t); plane(st, t); const M = S.SKY[p[2] > 0.5 ? p[1] : p[0]]; S.scene({ w: WID, c: C, walls: WALLS, sea: p[2] > 0 && p[2] < 1 ? [[p[0], 1], [p[1], p[2]]] : [[p[2] >= 1 ? p[1] : p[0], 1]], wave: st.amp > 0.01 ? (X, d) => wave(st, X, d) : null, foam: 60 * (st.amp || 0), moon: M && [480 + lean() + M[0], M[1], M[2]] }); Quill.bare(() => { shots(st); weather(st, t); });
    });
  }
  return { backdrop, draw, pictures };
};

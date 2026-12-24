/* Pip & Bo - World 22: what only shows later in each level, acted out once for the painters in the background (js/painters.js),
   so that it is painted long before anybody gets there. Check with `node tools/speed/known.js 22-1`: what it lists as not known
   belongs in here. Nothing of this runs on the page itself (SeaPen.later). */
'use strict';

// the camera looks at (x, y)
const deepLook = (x, y, z = 1) => Object.assign(Cam, { x: x - W / 2 / z, y: y - H / 2 / z, cx: x, cy: y, z });

// foam in these palettes, and far shoals dyed by the water of these scenes
const deepFoam = (...list) => { for (const K of list) for (let i = 0; i < 6; i++) SeaPen.foam(0, 0, 9, i, K); };
const deepFar = (col, a, ...kinds) => { for (const k of kinds) DEEP.farFish(k, 0, 0, 1, 0, 1, col, a); };
const deepWhale = () => DEEP.farPic('whale', [-550, -122, 410, 188], c => SeaPen.whale(c), '#6fb8c4', 0.62, 0.42);

MODES.subduo.pictures = () => SeaPen.later((show, soon) => {
  const S = SUBD, st = Object.assign(S.fresh(), { part: 1, phase: 'dive' }), s = st.sub, q = st.sq, at = (x, y, o = {}, z = 1) => { Object.assign(s, { x, y, air: false, face: 1, turn: 1 }); Object.assign(st.claw, { x: x + 80, y: y + 70, ox: 80, oy: 70 }); Object.assign(st, o); show(st, () => deepLook(x + 60, y, z)); };
  soon(() => { deepFoam(SeaPen.P.day, SeaPen.P.gold); deepWhale(); deepFar('#5aa9bb', 0.44, 'silver', 'blue', 'tang'); deepFar('#6aac8c', 0.44, 'green', 'silver', 'coral'); deepFar('#4f8c9c', 0.46, 'dusk', 'silver'); for (const c of ['#8fc4d8', '#a898cc']) DEEP.jelly(0, 0, 14, 0, c); for (let i = 0; i < 4; i++) SUBart.pelican(0, 0, i * 0.4); SUBDraw.dizzy(0, 0, 10, 0); DEEP.coin(0, 0, 0.7, 9); SUBart.ring(0, 0, true); SUBart.ring(0, 0, false); });
  soon(() => { for (const o of [0, 1]) SUBart.clam(0, 0, o, !!o, 0); SEA.ray(0, 0, 1, 0); SEA.ray(0, 0, 2, 0); DEEP.whale(0, 0, 1, 1, 0, 1); DEEP.pic('ship1', [-204, -230, 196, 46], c => SUBart.ship(c, true), 1.5); DEEP.pic('sqbigeye', [-100, -100, 100, 100], c => SUBart.eyePic(c, 86, ''), 1.2); for (const t of [0, 0.1, 0.2, 0.3]) { s.prop = t * 30; show(st, () => deepLook(900, 700)); } });
  for (const e of st.eels) { e.out = 1; e.st = 'out'; } for (const a of st.anglers) a.scare = 1;
  for (const [x, y] of [[1500, 600], [2500, 640], [3158, 650], [3890, 700], [4660, 780], [5290, 760], [5800, 1200], [5880, 1700], [5880, 2340], [5880, 2900], [6500, 3190]]) at(x, y); for (const a of st.anglers) a.scare = 0; at(5880, 1960);
  q.mode = 'chase'; for (let x = 6700; x < 10500; x += 620) { const c = S.cave(x).c; Object.assign(q, { x: x - 330, y: c, stun: x % 3 ? 0 : 1, t: x }); st.rocks = [0, 1, 2].map(i => ({ x: x + i * 60, y: c, r: 24 + i * 3, i, a: 0, wait: 0 })); at(x, c, {}, 0.88); } st.rocks = [];
  soon(() => { for (const mood of ['mad', 'hurt', 'sad', 'happy', 'sleep']) for (const k of [0.92, 1.06]) SUBart.squid(0, 0, { t: 1, s: k, mood, look: [0, 0], reach: 0.4 }); });
  Object.assign(q, { mode: 'stuck', x: 10900, y: 3190, stun: 0, t: 1 }); at(11300, 3150); Object.assign(q, { mode: 'glad', t: 2 }); for (const b of st.bags) b.fill = 1; at(11900, 3000); at(12500, 2800); at(12930, 3000);
  const w = st.wreck; w.lift = 3; for (const y of [2200, 1300, 700]) { w.y = y + 160; at(w.x, y, {}, 0.82); }
});

MODES.diverope.pictures = () => SeaPen.later((show, soon) => {
  const D = ROPD, st = Object.assign(D.fresh(), { phase: 'dive', wet: true }), b = st.bell, p = st.pip, e = st.eel, at = (x, y, z = 1) => { Object.assign(b, { x, y: y - 90 }); Object.assign(p, { x: x + 40, y: y + 90 }); show(st, () => deepLook(x, y, z)); };
  soon(() => { deepFoam(SeaPen.P.day); deepFar('#6fb8bc', 0.44, 'tang', 'blue', 'silver'); deepFar('#5f9f9c', 0.46, 'dusk', 'silver', 'green'); for (const c of ['#dc9cb4', '#a8c8d0', '#e0b888']) DEEP.jelly(0, 0, 14, 0, c); for (let i = 0; i < 5; i++) ROPDraw.sp('shard', [-30, -30, 30, 30], 1.5, i); for (const l of [0, 1]) SUBart.ring(0, 0, !!l); SUBDraw.dizzy(0, 0, 10, 0); ROPDraw.sp('lair', [-60, -66, 66, 68], 1.6); ROPDraw.sp('alarm', [-33, -33, 33, 26], 1.6); ROPDraw.sp('chest', [-52, -92, 52, 10], 1.6, 1); ROPart.baby(0, 0, 0); });
  soon(() => { for (const m of ['mad', 'dizzy', 'sad', 'glad', 'peek']) for (const l of [[1, -1], [1, 0], [1, 1], [0, -1], [0, 0], [0, 1], [-1, 0], [-1, -1], [-1, 1]]) ROPart.head(0, 0, 0, 1, m === 'peek' ? 0 : 1, m, 0, l); });
  for (let y = 560; y < 4200; y += 520) at(D.cl(Math.min(y, 3500)), y); e.mode = 'lunge'; for (let y = 4000; y > 700; y -= 520) at(D.cr(Math.min(y, 3500)), y);
  st.phase = 'home'; Object.assign(e, { mode: 'knot', x: 1500, y: 700, t: 1 }); st.baby = { st: 'out', t: 1, x: 1400, y: 600 }; at(1500, 560); e.mode = 'mum'; at(1500, 560);
});

MODES.shipwreck.pictures = () => SeaPen.later((show, soon) => {
  const S = WRECK, st = S.fresh(), sn = st.sn, at = (stage, x, y, z = 1.1) => { st.stage = stage; st.h.forEach((h, k) => Object.assign(h, { x: x + k * 90 - 40, y })); Object.assign(st.light, { x: x + 40, y }); Object.assign(st.claw, { x: x + 110, y }); show(st, () => deepLook(x, y, z)); };
  soon(() => { for (const k in WRECKdraw.LOOSE) WRECKdraw.loosePic(k); for (const c of ['#ffc050', '#ffc060', '#ffb85c', '#3f7fa8', '#ff9a5c', '#d0e060', '#e8b040', '#a8dcff', '#e07848', '#6fb0d0', ...WRECKdraw.JELLY]) WRECKdraw.haloPic(c); for (let i = 0; i < 6; i++) WRECKdraw.at('glowfish', 0, 0, 0, 1, 1, i % 3); SUBDraw.dizzy(0, 0, 6, 0); for (const l of [7, 8, 9]) DEEP.chain([[0, 0], [0, 60]], l); });
  soon(() => { for (const m of ['mad', 'dazzled', 'sad', 'happy']) WRECKdraw.head(m, [0, 0], 1); for (const s of [0, 1, 2, 3]) SUBart.puffer(0, 0, 40, s); DEEP.bubble(0, 0, 30, 1); SUBart.puffer(0, 0, 18, 0); WRECKdraw.at('glim', 0, 0, 0, 1, 1, 1); for (const c of WRECKdraw.JELLY) SEA.jelly(0, 0, 26, 0, c); });
  // the great view at the end
  soon(() => { deepFar('#4f8c9c', 0.46, 'dusk', 'silver'); for (const k of ['tang', 'pink', 'stripe', 'blue']) SEA.fish(k, 0, 0, { s: 2.6 }); for (const c of ['#d98ab8', '#8fb4d8', '#a890d0']) SEA.jelly(0, 0, 62, 0, c); SEA.turtle(0, 0, 4.2, 0); SEA.ray(0, 0, 3.4, 0); });
  for (const f of st.fish) f.st = 'follow'; for (const m of st.lamps) { m.on = true; m.k = 1; } for (const a of st.arms) Object.assign(a, { st: 'grab', t: 1, hx: a.x + 80, hy: a.y + 60 });
  for (const x of [900, 1500, 2050]) at('hold', x, 2270); for (const x of [2500, 3150]) at('galley', x, 2270); for (const x of [3200, 2700, 2150]) at('gun', x, 1780); st.gun.done = true; for (const [x, y] of [[1700, 1750], [1100, 1750], [1280, 1300]]) at('ball', x, y);
  Object.assign(st.chand, { k: 1, lit: 3, glow: 1 }); at('lift', 1280, 1400); sn.st = 'loom'; st.stT = 3; at('theft', 1280, 1450, 0.9); Object.assign(sn, { st: 'flee', x: 2300, y: 1230, b: [{ glim: true }, {}, {}] }); st.glim = false; st.dot = 1; st.puffs = [{ x: 2350, y: 1230, t: 0.3, r: 60 }]; for (const x of [2300, 3000, 3600]) { sn.x = x; at('chase', x, 1230); }
  Object.assign(sn, { st: 'stuck', x: 3880, b: [] }); at('tug', 3700, 1280); Object.assign(sn, { st: 'afraid', x: 4290, y: 286 }); st.glim = true; for (const y of [1200, 760, 420]) at('tower', 4120, y); st.lens.k = 1; at('lamp', 4120, 240);
});

MODES.dolphinrace.pictures = () => SeaPen.later((show, soon) => {
  const F = DOLF, one = k => ({ k, x: 0, y: 0, vx: 400, vy: 0, a: 0, sp: 420, air: false, airT: 0, spin: 0, star: 3 * k, zoomT: 0, hot: 0, stun: 0, dizzy: 0, zapT: 0, beat: k, bend: 0, happy: 0, gulp: 0, inS: 0, trail: [] });
  soon(() => { for (const k of [0, 1, 2]) for (const o of [{}, { happy: 1 }, { dizzy: 1 }]) DOLart.flipper(k, DOLart.dolphin(k, 0, 0, 0, 1, 0, 0, o), 1, 0); for (const i of [0, 0.2, 0.4, 0.6]) SUBart.pelican(0, 0, i * 3); for (const o of [0, 0.5, 1]) SUBart.clam(0, 0, o, false, 0); DOLDraw.big(); deepWhale(); DEEP.whale(0, 0, 1, 1, 0, 1); DEEP.whale(0, 0, 1.3, 1, 0, 1); deepFar('#5aa9bb', 0.44, 'silver', 'blue', 'tang'); deepFar('#6fb8bc', 0.44, 'silver', 'blue', 'tang'); deepFar('#4f8c9c', 0.46, 'dusk', 'silver'); for (const c of ['#8fc4d8', '#a898cc']) DEEP.jelly(0, 0, 14, 0, c); const V = Cam.view(); for (const k of ['mist', 'dim', 'night']) DEEP.kelp(V.x + 60, V.y + 90, 60, 1, k); for (let i = 0; i < 4; i++) SeaPen.gullAt(0, 0, 46, 0.18 + i * 0.224); });
  soon(() => { for (let i = 0; i < 5; i++) { for (const half of [0, 1]) for (const who of [-1, 0, 1]) { DOLart.pic('hoop', [-34, -62, 34, 62], 1.5, i, half, who); DOLart.pic('bubbles', [-30, -58, 30, 58], 1.4, half, who, i === 3); } for (const k of [0, 1]) DOLDraw.waves(i, k); deepFoam(DOLDraw.K(i)); } SeaPen.lumps(SeaPen.SMOKE); for (const c of [0, 1, 2]) for (const u of [0, 1]) DOLart.pic('otter', [-26, -66, 26, 6], 1.5, c, u); for (let i = 0; i < 4; i++) DOLart.pic('pennant', [-14, -3, 14, 31], 1.4, i); });
  soon(() => { const was = G.match; G.match = { phase: 'play' }; DOLDraw.starAt(0, 0, 1, 0.5); DOLDraw.hud({ pl: [one(0), one(1)], C: { len: 9000 } }); G.match = was; });
  for (let i = 0; i < 5; i++) { const C = F.course(i), st = { i, C, amp: C.Q.amp, wt: 1, rt: 9, live: true, swell: [], big: null, got: C.rings.map(() => [0, 0]), ate: new Uint8Array(C.snacks.length), dk: 0, flashT: 0, pod: [], pl: [one(0), one(1)], ev: [] }; for (let x = 700; x < C.len + 500; x += 900) { st.pl.forEach((D, k) => { D.x = x - 120 * k; D.y = F.SEA + 90; }); show(st, () => deepLook(x, F.SEA - 40, 0.8)); } }
});

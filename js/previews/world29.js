/* Pip & Bo - Level previews for World 29 Ninja Dojo. Helpers are prefixed pw29. Each level's preview sits between its
   own BEGIN/END lines. All four show the levels' own paintings: 29-2, 29-3 and 29-4 put a state of the level together by
   hand, move it by the clock and let the level's own painters draw it, small. */
'use strict';

// The level in the preview's window: x, y is the corner of what is seen, w its width, in the level's own pixels. While fn
// draws, the game's camera, heroes and level are the preview's, and its lamps and its ripples stay off.
const pw29Two = [null, null];
function pw29Stage(v, x, y, w, fn) {
  const cam = Object.assign({}, Cam), g = { level: G.level, players: G.players, match: G.match, particles: G.particles, slow: G.slow }, L = { lamp: Lumen.lamp, warp: Lumen.warp, mark: Lumen.mark }, none = () => {}, i = LEVELS.indexOf(v.level), of = OUTFITS[outfitNameFor(v.level)] || null;
  v.ctx.save(); v.ctx.scale(v.W / w, v.W / w); v.ctx.translate(-x, -y);
  try {
    Object.assign(G, { level: { cols: 400, rows: 60, def: LEVELS[i], grid: [] }, match: { phase: 'over' }, particles: [] }); Object.assign(Lumen, { lamp: none, warp: none, mark: none });
    G.players = [0, 1].map(k => (pw29Two[k] = pw29Two[k] || Object.assign(makePlayer(k), { anim: heroState() }))); for (const p of G.players) { p.outfit = of; p.blink = (v.t + p.id * 1.3) % 3.1 < 0.11 ? 1 : 0; }
    Object.assign(Cam, { on: true, x, y, z: W / w, roll: 0, shot: null }); return v.game(fn);
  } finally { Object.assign(Cam, cam); Object.assign(G, g); Object.assign(Lumen, L); v.ctx.restore(); }
}
// On the menus the pictures are painted a few at a time (Quill.later): until all of this moment's are there, its scenery stands in
function pw29Whole(v, scene, fn) { const was = PV.busy; PV.busy = false; fn(); if (PV.busy) { v.scene(...scene); return; } PV.busy = was; }
// A card on the world's page: while something of a moment is still missing it stands still and shows its last whole picture
// (first of all the scenery, with a turning star), never a sky without heroes. One waiting card paints in each frame, by
// turns: the time a frame may take (PV.until) was used up by the first card, and the others never came to it.
const pw29Q = { n: 0, frame: -1, who: 0, want: [] };
function pw29Card(name, spec) {
  const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop, me = pw29Q.n++; pw29Q.want[me] = true;
  definePreview(name, Object.assign(spec, { draw(v, t) {
    const c = v.ctx, cv = c.canvas, now = performance.now(), Q = pw29Q;
    if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
    const h = v.pw29 && v.pw29.name === name ? v.pw29 : (v.pw29 = { name, lag: 0, at: 0.25, last: null, from: now }), until = PV.until, was = PV.busy;
    if (Q.frame !== PV.last) { Q.frame = PV.last; for (let k = 1; k <= Q.n; k++) if (Q.want[(Q.who + k) % Q.n]) { Q.who = (Q.who + k) % Q.n; break; } }
    if (h.at >= 0) h.lag = mod(t - h.at); // (the clock stood still at h.at; it starts just after the dark moment, and no dark picture is kept)
    PV.until = Q.who === me ? now + (h.ms = Math.min(60, (h.ms || 6) * 1.15)) : 0; // (longer with each try: on a slow computer the drawing alone takes the first milliseconds)
    PV.busy = false; const u = v.t = mod(t - h.lag); let missing; try { draw(v, u); } finally { missing = Q.want[me] = PV.busy; PV.busy = was || missing; PV.until = until; }
    if (!missing) {
      h.at = -1; h.ms = 0; if (now - h.from > loop * 1000) { h.last = null; return; } // (once round without a gap: no copies any more)
      if (h.last && v.pw29f > 0.04) return; if (!h.last) h.last = document.createElement('canvas'); if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
      const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
    }
    h.at = u; h.from = now; c.save(); c.globalAlpha = 1;
    if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
    else { c.translate(v.W / 2, v.H / 2); c.rotate(now / 260); c.beginPath(); for (let i = 0; i < 8; i++) { const r = i & 1 ? 4.6 : 15, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.lineJoin = 'round'; c.fillStyle = '#dfe5e6'; c.strokeStyle = '#1d2430'; c.lineWidth = 2.4; c.stroke(); c.fill(); c.beginPath(); c.arc(0, 0, 2.2, 0, 6.3); c.fillStyle = '#1d2430'; c.fill(); }
    c.restore();
  } }));
}
// it grows dark for a moment between two scenes, and where the loop starts again
function pw29Dark(v, t, cuts, loop, col = '20,24,38') { const f = Math.max(...cuts.map(q => 1 - Math.abs(t - q) / 0.15), 1 - t / 0.2, 1 - (loop - t) / 0.2); v.pw29f = f; if (f > 0) { v.ctx.fillStyle = `rgba(${col},${Math.min(1, f).toFixed(3)})`; v.ctx.fillRect(0, 0, v.W, v.H); } }

// ----- BEGIN 29-1 Rooftop Moonlight Run -----
// Three shots of the level's own art: hook to hook over the lantern street, lighting the town; the firework works go up
// behind them; and the moon pagoda tips over with both of them on the spire.
{
  const put = (v, sp, x, y, k, r = 0) => { const c = v.ctx; c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); v.game(() => blitSprite(sp, 0, 0)); c.restore(); }, man = (v, id, x, y, o) => v.game(() => NJA.hero(id, x, y, Object.assign({ s: 0.62, face: 1 }, o))), ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const rope = (v, id, x0, y0, x1, y1) => v.game(() => NJA.cord(x0, y0, x1, y1, 0, 1.2, id ? '#a9c4dc' : '#ecc9a0'));
  const D = 176, HY = 28, L = 66, at = u => { const i = Math.floor(u), f = u - i; if (f < 0.58) { const a = -0.95 + 1.9 * ease(f / 0.58); return { x: i * D + Math.sin(a) * L, y: HY + Math.cos(a) * L, a, i }; } const k = (f - 0.58) / 0.42, X = Math.sin(0.95) * L; return { x: i * D + X + (D - 2 * X) * k, y: HY + Math.cos(0.95) * L - Math.sin(k * Math.PI) * 20, spin: k * 6.283 }; };
  pw29Card('Rooftop Moonlight Run', {
    blurb: 'Hook from roof to roof, light the whole town, and jump off the falling pagoda!',
    loop: 9, still: 1.05,
    draw(v, t) { pw29Whole(v, t < 3.2 ? ['rfTown', 60 + t * 40, { y: 4 }] : t < 6 ? ['rfWorks', 200 + (t - 3.2) * 120, { y: 4 }] : ['rfMoon', 700 + (t - 6) * 6, { y: 0 }], () => {
      const c = v.ctx;
      if (t < 3.2) { // over the lantern street
        const u = 0.12 + t * 0.78, off = at(u).x * 0.25 + u * D * 0.75 - 150; v.scene('rfTown', off * 0.7, { y: 4 }); c.save(); c.translate(-off, 0);
        for (let i = -1; i < 5; i++) { put(v, ROOF.house({ k: 'ridge', w: 480, h: 14, part: 0, v: (i + 6) % 3 }), i * 260 - 40, 150, 0.42); }
        for (let i = 0; i < 5; i++) { put(v, ROOF.mast(i), i * D, HY - 2, 0.42); const on = u > i + 0.04; put(v, ROOF.big(on, ['#d9713e', '#e0a04a', '#c9573c'][i % 3]), i * D, HY, 0.42); if (on) v.glow(i * D, HY + 22, 36, '#e0984e', 0.28); }
        for (let i = 0; i < 34; i++) { const q = i / 7, p = at(q), lit = u - q, up = lit > 0 ? lit * lit * 26 + lit * 16 : 0; if (lit > 3) continue; put(v, ROOF.lamp(lit > 0, i), p.x, p.y - 4 - up, 0.5, Math.sin(t * 2 + i) * 0.1); if (lit > 0) v.glow(p.x, p.y - 6 - up, 13, '#e8ae5e', 0.24); }
        for (const id of [1, 0]) { const p = at(u - id * 0.17); if (p.a !== undefined) { const hx = p.x - Math.sin(p.a) * 13, hy = p.y - Math.cos(p.a) * 13; rope(v, id, hx, hy, p.i * D, HY); man(v, id, p.x, p.y + 8, { pose: 'hang', grounded: false, rot: -p.a, mood: 'wow', tails: 0.8 }); } else man(v, id, p.x, p.y + 8, { grounded: false, rot: p.spin, mood: 'joy', tails: 1, vx: 300 }); } c.restore();
      } else if (t < 6) { // the firework works
        const q = t - 3.2, off = q * 172, gy = 134, jit = Math.sin(t * 60) * Math.max(0, 0.5 - (q % 0.9)) * 5; c.save(); c.translate(0, jit); v.scene('rfWorks', 200 + off * 0.7, { y: 4 });
        v.game(() => { for (let i = 0; i < 7; i++) { const f = (q * 0.7 + i / 7) % 1; NJA.firework(f, 24 + ((i * 53) % 150), 24 + (i * 37) % 60, 34, ['#d9713e', '#e6b84e', '#8fb4c4', '#c9707a', '#a8b878'][i % 5], i); } });
        for (let i = 0; i < 4; i++) put(v, ROOF.house({ k: 'ridge', w: 480, h: 14, part: 3, v: i % 3 }), i * 246 - off - 20, gy, 0.46);
        for (let i = 0; i < 26; i++) { const f = (t * 1.3 + i * 0.173) % 1, x = 34 - (i % 6) * 16 + f * 16, y = 170 - (i * 29) % 150 - f * 34; c.globalAlpha = 0.6 * Math.sin(f * Math.PI); v.glow(x, y, 24 + (i % 4) * 7, ['#d9713e', '#e0a04a', '#c9573c'][i % 3], 0.42); } c.globalAlpha = 1;
        for (const id of [0, 1]) { const f = (q * 1.35 + id * 0.24) % 1.5, j = f < 0.62 ? Math.sin(f / 0.62 * Math.PI) * 30 : 0; man(v, id, 196 - id * 40 + Math.sin(q * 2 + id) * 6, gy + 1 - j, { vx: 330, vy: j ? (f < 0.3 ? -200 : 200) : 0, grounded: !j, mood: id ? 'scared' : 'grit', tails: 1 }); } c.restore();
        if (q < 1.5) v.label('RUN!', 214, 46, 26, '#f2cf7c');
      } else { // the moon pagoda
        const q = t - 6, u = clamp((q - 0.5) / 1.5, 0, 1), a = 0.03 + Math.sin(q * 9) * 0.012 * (1 - u) + 1.4 * Math.pow(u, 2.4), k = 0.27, px = 96, py = 164, go = clamp((q - 1.42) / 0.95, 0, 1); v.scene('rfMoon', 700 + q * 6, { y: 0 });
        c.save(); c.translate(px + 34, py + 12); c.rotate(a); c.translate(-34, 0); for (let i = 2; i >= 0; i--) { if (i === 2) put(v, ROOF.spire(), 0, -(i * 150 + 112) * k, k); put(v, ROOF.tier(4 + i, 448 - i * 48), 0, -i * 150 * k, k); } const S = [0, -(2 * 150 + 152) * k]; if (!go) for (const id of [1, 0]) man(v, id, S[0] + (id ? 9 : -9), S[1] + 4 - (id ? 0 : 20), { pose: 'hang', grounded: false, mood: 'scared', rot: a * 0.2, tails: 0.6 }); c.restore();
        put(v, ROOF.house({ k: 'ridge', w: 480, h: 14, part: 4, v: 1 }), 262, 146, 0.42); if (go) for (const id of [1, 0]) { const g = clamp(go * 1.12 - id * 0.12, 0, 1), x = v.lerp(172, 284 + (id ? -8 : 12), g), y = v.lerp(84, 146, g * g) - Math.sin(g * Math.PI) * 46; man(v, id, x, y, g < 1 ? { grounded: false, rot: g * 6.283, mood: 'wow', tails: 1 } : { pose: 'cheer', mood: 'joy' }); }
        if (u > 0.45 && q < 2.1) v.label('JUMP!', 60, 40, 24, '#f2cf7c'); if (q > 2.35) v.game(() => { for (let i = 0; i < 3; i++) NJA.firework(clamp((q - 2.35) * 1.4 - i * 0.12, 0, 1), 70 + i * 74, 44 + (i & 1) * 22, 36, ['#e6b84e', '#8fb4c4', '#c9707a'][i], i); });
      }
      }); pw29Dark(v, t, [3.2, 6], 9);
    },
  });
}
// ----- END 29-1 Rooftop Moonlight Run -----

// ----- BEGIN 29-2 Shadow Sneak -----
// Two pairs of eyes, in the hay and in the bamboo. Pip's pebble goes "Tik!", the guard looks the wrong way, and Bo pops a
// basket on his head. Then everybody is after them on the red bridge, and they sail off over the castle under the kite.
{
  const fresh = fn => { let st = null; return () => { if (!st) { st = {}; MODES.shadowsneak.show.start(st); fn(st); } return st; }; }, S = () => MODES.shadowsneak.show;
  const place = (h, x, y, o) => Object.assign(h, { x, y, hid: null, hidX: 0, duck: false, vx: 0, vy: 0, air: false, face: 1 }, o);
  const HAY = 2070, BAM = 2250, GX = 2430, TIK = 2562, sneak = fresh(st => { st.guards = [st.guards[1]]; st.coins = []; st.strings = []; st.boats = []; });
  const garden = (v, t) => {
    const x = v.lerp(1985, 2085, v.ease.inOut(v.seg(t, 0.9, 2.4))); v.scene('njaGarden', x * 0.36, { y: -4 });
    pw29Stage(v, x, 688, 560, () => {
      const st = sneak(), y = S().floorAt, g = st.guards[0], [p, b] = st.h, thr = 0.72, tik = 1.36, pop = 2.5, on = t >= pop, go = v.seg(t, 1.62, 2.42), hop = u => Math.abs(Math.sin(u * 7)) * 16; st.clock = t; st.fly = null;
      const px = on ? HAY + 60 * v.seg(t, 2.8, 3.2) : HAY; place(p, px, y(px) - (t > 3.2 ? hop(t) : 0), { hid: on || Math.abs(t - thr) < 0.28 ? null : 'hay', hidX: HAY, duck: t < thr - 0.28, air: t > 3.2, vx: on && t < 3.2 && t > 2.8 ? 150 : 0 }); p.throwT = t > thr ? thr : -9;
      const bx = v.lerp(BAM, GX - 46, go) + (on ? 0 : 0); place(b, bx, y(bx) - (t > 3 ? hop(t + 0.2) : 0), { hid: go > 0 ? null : 'bamboo', hidX: BAM, duck: go <= 0, vx: go > 0 && go < 1 ? 150 : 0, air: t > 3 }); b.bopT = on ? pop : -9;
      st.peb = t > thr && t < tik ? [{ x0: HAY + 10, y0: y(HAY) - 34, x1: TIK, y1: y(TIK) - 6, t: t - thr, T: tik - thr }] : []; st.ring = t > tik && t < tik + 0.8 ? [{ x: TIK, y: y(TIK) - 6, t: t - tik, r: 120 }] : [];
      const gx = on ? GX + 24 + Math.sin((t - pop) * 2.6) * 20 : GX + 26 * v.seg(t, 1.75, 2.1); Object.assign(g, { x: gx, face: on ? (Math.cos((t - pop) * 2.6) > 0 ? 1 : -1) : t > tik + 0.12 ? 1 : -1, basket: on, state: on ? 'basket' : t > 2.1 || t < tik ? (t < tik ? 'stand' : 'look') : t > 1.75 ? 'go' : 'hear', w: t * 9, sus: 0 });
      S().draw(st);
    });
    const at = (X, Y) => [(X - x) * v.W / 560, (Y - 688) * v.W / 560]; if (t > 1.36 && t < 2.1) v.label('Tik!', ...at(TIK - 6, 868 - (t - 1.36) * 22), 13, '#f4ecd6'); if (t > 1.55 && t < 2.3) v.label('Hm?', ...at(GX + 14, 792), 13, '#f2cf7c'); if (t > 2.5 && t < 3.5) v.label('BASKET!', ...at(GX + 20, 780 - (t - 2.5) * 14), 18, '#f2cf7c');
  };
  const run = fresh(st => { st.state = 'run'; st.alarm = 1; st.gate = 1; st.zone = 'moat'; for (const g of st.guards) g.x = -900; st.coins = st.coins.filter(q => q.back); st.boats = []; st.back = st.back.filter(q => q.k !== 'M'); for (const q of st.back) if (q.k === 'G') q.fall = 0; });
  const bridge = (v, t) => {
    const lead = 4640 - t * 330, x = lead - 250; v.scene('njaMoat', x * 0.36, { y: 6 });
    pw29Stage(v, x, 486 + Math.sin(t * 40) * 1.2 * Math.max(0, 0.5 - t), 620, () => {
      const st = run(), y = X => S().floorAt(X, true); st.clock = t + 1; st.alarm = t + 1; const gap = st.back.find(q => q.k === 'G' && q.x === 4300); gap.fall = 1.25; st.pack = { x: lead + 300 - Math.sin(t * 1.6) * 20, v: 300 };
      for (const h of st.h) { const X = lead + (h.id ? 74 : 0), u = (4460 - X) / 215, a = u > 0 && u < 1; place(h, X, y(X) - (a ? Math.sin(u * Math.PI) * 78 : 0), { vx: -330, face: -1, air: a, vy: a ? (u < 0.5 ? -200 : 200) : 0 }); }
      for (const q of st.coins) q.got = q.x > lead - 20 ? 1 : 0; S().draw(st);
    });
    if (t > 0.15 && t < 1.7) v.label('MY SCROLL!', 238, 40 + Math.sin(t * 24) * 1.2, 18, '#eba184');
  };
  const sky = fresh(st => { st.state = 'fly'; st.zone = 'garden'; st.guards = []; st.coins = []; st.boats = []; });
  const kite = (v, t) => {
    const c = v.ctx, u = v.ease.out(v.seg(t, 0, 1.5)), rise = 0.45 + 0.55 * v.ease.inOut(v.seg(t, 0, 2)), k = v.W / W; v.scene('njaMoat', 60 + t * 8, { y: 16 + rise * 40 }); c.save(); c.scale(k, k); v.game(() => S().moon(rise)); c.restore(); v.scene('njaMoat', 60 + t * 8, { y: 16 + rise * 40, sky: false });
    pw29Stage(v, 0, 0, 700, () => {
      const st = sky(), x = v.lerp(120, 382, u) + Math.sin(t * 2) * 8, y = v.lerp(330, 104, u) + Math.sin(t * 3) * 5; for (const [i, [a, dx, dy, r, col]] of [[0.5, 96, 90, 74, '#d9713e'], [0.95, 610, 70, 84, '#e6b84e'], [1.5, 130, 210, 70, '#8fb4c4'], [1.9, 600, 230, 66, '#c9707a']].entries()) NJA.firework((t - a) / 1.3, dx, dy, r, col, i + 3);
      st.fly = { t: 2 + t, x, y, rot: Math.sin(t * 2) * 0.08 - 0.05 }; st.clock = 2 + t; for (const h of st.h) place(h, x + (h.id ? 22 : -22), y + 134, {}); S().flight(st, 2 + t);
    });
  };
  pw29Card('Shadow Sneak', {
    blurb: 'Throw a pebble, pop a basket on his head, grab the golden scroll, then RUN!',
    loop: 8.8, still: 2.6,
    draw(v, t) {
      if (t < 4) pw29Whole(v, ['njaGarden', 720, { y: -4 }], () => garden(v, t)); else if (t < 6.2) pw29Whole(v, ['njaMoat', 1560, { y: 6 }], () => bridge(v, t - 4)); else pw29Whole(v, ['njaMoat', 60, { y: 56 }], () => kite(v, t - 6.2));
      pw29Dark(v, t, [4, 6.2], 8.8);
    },
  });
}
// ----- END 29-2 Shadow Sneak -----

// ----- BEGIN 29-3 Runaway Rickshaw -----
// The level itself, small (MODES.rickshaw.demo): down Market Hill past a stall and a melon cart, Bo cuts a crow's star
// back, and a hop over the crates.
{
  pw29Card('Runaway Rickshaw', {
    blurb: 'No brakes! One steers a cart of dumplings down the hill, the other cuts throwing stars from its roof.',
    loop: 6.9, still: 4.05,
    draw(v, t) {
      pw29Whole(v, ['rkEve', 60], () => {
        const c = v.ctx, k = v.W / W; let q; c.save(); c.scale(k, k); v.game(() => { q = MODES.rickshaw.demo(t); }); c.restore(); const u = 0.03 - q.c;
        if (u > 0 && u < 0.8) v.label('Perfect!', q.spot.X * k, q.spot.Y * k - 14 - u * 12, 14, '#f2cf7c'); if (q.hop > 0 && q.hop < 1.6) v.label('Hop!', v.W / 2 + 62, 74 - q.hop * 8, 14, '#e4ecc8');
      });
      pw29Dark(v, t, [-9], 6.9, '250,224,186');
    },
  });
}
// ----- END 29-3 Runaway Rickshaw -----

// ----- BEGIN 29-4 Throwing Star Duel -----
// Three of the five places. In the bamboo Pip's star cuts a stalk and Bo bats it back; over the festival roofs the dragon
// eats one and sneezes three; on the castle top a Perfect sends the star back burning: one beat in ink, and Bo sees stars.
{
  const FL = 710, MID = 660, WW = 800, rounds = [], S = () => MODES.starduel.show, y0 = 710 - 32;
  const round = (k, fn) => { if (!rounds[k]) { const st = rounds[k] = { stat: { bonks: [0, 0] }, forceRound: k, noHelp: true }; S().newRound(st, k + 1, { wins: [0, 0] }); if (fn) fn(st); } return rounds[k]; };
  const star = (x0, x1, a, b, t, owner, o) => { const u = (t - a) / (b - a); if (u < 0 || u >= 1) return null; const dir = x1 > x0 ? 1 : -1, x = x0 + (x1 - x0) * u, lane = o && o.lane ? 1 : 0; return Object.assign({ x, lane, dir, owner, v: 500, bounces: 0, passed: true, spin: dir * t * 22, blaze: false, trail: [0, 1, 2, 3].map(i => x - dir * Math.min(90, Math.abs(x - x0)) * (1 - i / 4)) }, o); };
  const swing = (P, t, at) => { P.swing = t > at - 0.05 && t < at + 0.17 ? { t: t - at + 0.05, ok: true, low: false } : null; }, toss = (P, t, at) => { P.throwT = t > at - 0.07 && t < at + 0.13 ? at + 0.13 - t : 0; };
  const show = (v, st, scene, t) => {
    v.scene(scene, 60 + t * 3, { y: 0 }); pw29Stage(v, MID - WW / 2, FL - 345, WW, () => { st.t = v.t; st.rt = t; S().back(st); S().ground(st); Quill.bare(() => { ctx.fillStyle = 'rgba(16,14,24,0.34)'; for (const P of st.pl) { ctx.beginPath(); ctx.ellipse(P.x, FL + 6, 30, 5.5, 0, 0, 6.3); ctx.fill(); } }); for (const P of st.pl) S().hero(st, P); for (const q of st.stars) S().star(st, q); });
  }, sx = x => (x - MID + WW / 2) * 320 / WW, sy = y => (y - FL + 345) * 320 / WW;
  const grove = (v, t) => {
    const st = round(0), [p, b] = st.pl, A = 0.55, B = 1.5, cut = A + (B - A) * 0.3; p.x = 372; b.x = 948; toss(p, t, A); swing(b, t, B); b.duckA = 0; st.stars = [star(414, 900, A, B, t, 0, { lane: 1 }), star(900, 414, B, 2.3, t, 1, { lane: 1 })].filter(Boolean); swing(p, t, 2.3); if (t > 2.3) st.stars.push(star(414, 900, 2.3, 3.2, t, 0, { lane: 1, bounces: 2 }));
    const q = st.culms[0]; q.cut = t > cut ? 2 : 0; st.bits = t > cut ? [{ x: q.x, y: FL - 10.7, h: 600, dir: 1, t: t - cut, stump: false, seed: q.i }] : []; show(v, st, 'njaGrove', t);
    if (t > B && t < B + 0.7) v.label('Clang!', sx(948), sy(FL - 118) - (t - B) * 8, 15, '#f4ecd6');
  };
  const fest = (v, t) => {
    const st = round(3), [p, b] = st.pl, T0 = MODES.starduel.test.SD.dragonStay, eat = 1.15, sn = 2; p.x = 330; b.x = 990; toss(p, t, 0.7); const D = { t: t < sn ? Math.min(T0 - 1.15 + Math.max(0, t - 0.9) * 1.05, T0 - 0.02) : T0 + (t - sn), ate: t > eat ? 1 : 0, n: 0, spat: 0 }; if (t < 0.6) D.t = t; else if (t < 0.9) D.t = 1;
    st.dragon = D; st.gulp = t > eat ? Math.max(0, 1 - (t - eat) * 3) : 0; st.stars = [star(372, 636, 0.7, eat, t, 0), star(MID - 40, 372, sn, sn + 0.62, t, 2), star(MID + 40, 948, sn, sn + 0.62, t, 2)].filter(Boolean); swing(p, t, sn + 0.62); swing(b, t, sn + 0.62); show(v, st, 'njaFest', t);
    if (t > sn && t < sn + 0.75) v.label('ACHOO!', 160, 32, 22, '#f2cf7c');
  };
  // the two as black shadows, for the page in ink
  const shadows = wipeable({}), shadow = id => { let q = shadows[id]; if (!q) { q = shadows[id] = document.createElement('canvas'); q.width = 330; q.height = 300; const c = q.getContext('2d'), g = ctx; c.scale(1.5, 1.5); ctx = c; try { NJA.hero(id, 110, 170, id ? { s: 2, face: -1, mood: 'sad', tails: 0.6 } : { s: 2, face: 1, mood: 'fierce', tails: 0.9, sword: -0.2, len: 31, hands: [[17, -14], [-7, -10]] }); } finally { ctx = g; } c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#17121c'; c.fillRect(0, 0, 330, 300); } return q; };
  const page = (v, u) => {
    const c = v.ctx, k = v.W / W; c.save(); c.scale(k, k); c.translate(W / 2, H / 2); c.scale(1 + u * 0.07, 1 + u * 0.07); c.translate(-W / 2, -H / 2); v.game(() => blitSprite(DUA.ink(), 0, 0)); c.drawImage(shadow(0), 270 - 165 - u * 16, 424 - 255); c.save(); c.translate(690 + u * 64, 424 - Math.sin(u * 3.1) * 46); c.rotate(u * 0.9); c.drawImage(shadow(1), -165, -255); c.restore();
    const e = W * v.seg(u, 0.05, 0.2); c.globalAlpha = v.clamp((1 - u) / 0.3, 0, 1); for (let i = 0; i < 9; i++) { const y = 316 + i * 4; c.fillStyle = i % 5 === 3 ? '#ddcca8' : '#fbf5e4'; c.beginPath(); c.moveTo(0, y - 2); c.quadraticCurveTo(e / 2, y - 4, e * (1 - (i * 3 % 4) * 0.03), 331 + (i - 4)); c.quadraticCurveTo(e / 2, y + 4, 0, y + 3); c.fill(); } c.restore();
  };
  const summit = (v, t) => {
    const st = round(4), [p, b] = st.pl, C = 0.95, D = 1.5, E = D + 0.75, hurt = t > D; p.x = 400; b.x = 920; if (t > D && t < E) { page(v, (t - D) / (E - D)); return; }
    p.gold = 0; p.glint = 0; swing(p, t, C); toss(b, t, 0.18); b.dizzy = hurt && t < 3.6 ? 1 : 0; st.res = t > E ? { winner: 0 } : null; st.stars = [star(872, 446, 0.18, C, t, 1), star(446, 900, C, D, t, 0, { blaze: true, bounces: 3 })].filter(Boolean); show(v, st, 'njaSummit', t);
    if (t > C && t < D) v.label('Perfect!', sx(410), sy(FL - 122), 16, '#f2cf7c'); if (t > E) for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; v.star(sx(920) + Math.cos(a) * 17, sy(FL - 118) + Math.sin(a) * 4, 3.4, '#e6b84e'); }
  };
  pw29Card('Throwing Star Duel', {
    blurb: 'Duck it, hop it or bat it back! Throwing stars through bamboo, paper walls and a dragon.',
    loop: 9.7, still: 7.35,
    draw(v, t) {
      if (t < 3.1) pw29Whole(v, ['njaGrove', 60], () => grove(v, t)); else if (t < 6.2) pw29Whole(v, ['njaFest', 60], () => fest(v, t - 3.1)); else pw29Whole(v, ['njaSummit', 60], () => summit(v, t - 6.2));
      pw29Dark(v, t, [3.1, 6.2], 9.7);
    },
  });
}
// ----- END 29-4 Throwing Star Duel -----

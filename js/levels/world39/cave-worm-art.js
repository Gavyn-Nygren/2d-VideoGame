/* Pip & Bo - Level 39-3 Cave Worm Chase: the picture (CAVE.wormArt). The rules are in cave-worm.js.
   World coordinates; the Lens is the camera (Lens.free, Lens.x / y in the world). From back to front: the painted cave of the
   place (js/levels/world39/cave-art.js), sheets of rock between two caves, the worm where it is behind the land, the land
   (a Crag), rails, things on the way, the worm in chase, Pip and Bo, stones in the air, things close to the glass. */
'use strict';

(() => {
  const K = CAVE, A = K.art, TAU = Math.PI * 2, B = Brush, G_ = A.GEM, HS = 1.42;
  const SCN = ['c39mine', 'c39crystal', 'c39grove', 'c39crystal', 'c39deep', 'c39deep'], ROCKS = ['mine', 'crystal', 'grove', 'crystal', 'deep', 'deep'], TOPS = [['#94795a', '#6b543f'], ['#4fb0a4', '#2a7a7c'], ['#4cc08a', '#26805f'], ['#4a8f94', '#26606c'], ['#8a5048', '#572c34'], ['#8a5048', '#572c34']];
  const M = () => MODES.caveworm, at = (x, y, fn, rot, k = 1) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (k !== 1) ctx.scale(k, k); fn(); ctx.restore(); };
  const pic = (key, box, paint, k = 1.3) => Lens.pic('cw' + key, 0, 0, box, paint, k);
  const mixP = (a, b, t) => { const o = {}; for (const k in a) o[k] = typeof a[k] === 'string' ? tMix(a[k], b[k], t) : a[k]; return o; };

  /* ---------- the land ---------- */
  function land(c, areaAt) {
    const P = ROCKS.map((n, i) => { const r = A.ROCK[n]; return { col: r.mid, deep: r.dark, stone: r.lit, rim: r.rim, top: TOPS[i][0], top2: TOPS[i][1], cover: 8 }; });
    const area = x => { let k = 0; for (let i = 1; i < c.area.length - 1; i++) if (x >= c.area[i].x) k = i; return k; };
    const is = (...k) => q => k.includes(area(q.x)), only = (f, paint) => (cc, s, R, q) => { if (f(q)) paint(cc, s, R, q); };
    return {
      zoom: 1.2, pal(x) { const k = area(x), a = c.area[k], n = c.area[k + 1], d = n && k < 4 ? n.x - x : 1e9; return d < 260 ? mixP(P[k], P[k + 1], 0.5 * (1 - d / 260)) : k > 0 && x - a.x < 260 ? mixP(P[k], P[k - 1], 0.5 * (1 - (x - a.x) / 260)) : P[k]; },
      grow: [
        { every: 74, up: -0.5, box: 150, s: [30, 120], paint: (cc, s, R, q) => A.stalactite(cc, 0, 12, -s - 14, s * R(0.22, 0.34), A.ROCK[ROCKS[area(q.x)]], R.int(1, 999)) },
        { every: 330, up: -0.5, box: 150, s: [46, 96], paint: only(is(1, 2, 3, 4), (cc, s, R, q) => A.bunch(cc, 0, 8, s, R.pick(area(q.x) === 4 ? [G_.amber, G_.rose] : [G_.teal, G_.ice, G_.gold]), R.int(1, 999), { n: 5, halo: 0.7 })) },
        { every: 210, up: 0.7, box: 110, s: [16, 44], paint: (cc, s, R, q) => A.bunch(cc, 0, 6, s, R.pick(area(q.x) === 0 ? [G_.gold, G_.teal] : area(q.x) > 3 ? [G_.amber, G_.gold, G_.rose] : [G_.teal, G_.rose, G_.gold, G_.green, G_.ice]), R.int(1, 999), { n: 5, halo: 0.6 }) },
        { every: 300, up: 0.8, box: 130, s: [30, 46], paint: only(is(0), (cc, s, R) => { const k = R.int(0, 4); if (k === 0) { B.barrel(cc, -s * 0.5, 7, s, { wood: '#8a5a36' }); B.barrel(cc, s * 0.45, 8, s * 0.86, { wood: '#7a4f30' }); } else if (k === 1) { B.crate(cc, -s * 0.5, 8, s, {}); B.crate(cc, s * 0.5, 8, s * 0.8, {}); B.crate(cc, -s * 0.3, 8 - s, s * 0.7, {}); } else if (k === 2) { B.beam(cc, 0, 10, 0, -s * 2.1, 9, '#7d583c', 3); B.beam(cc, 0, -s * 2, s * 0.8, -s * 2, 7, '#7d583c', 4); A.lantern(cc, s * 0.7, -s * 1.95, s * 0.5); B.rock(cc, 4, 9, s * 0.5, { mid: '#8a7462' }, 4); } else if (k === 3) { A.cart(cc, 0, 6, s * 2, { load: [G_.gold, G_.teal] }); } else { for (let i = 0; i < 7; i++) B.rock(cc, R(-s, s), 9 - R(0, s * 0.5), s * R(0.4, 0.8), { mid: R.pick(['#8a7462', '#75624f']) }, i); cc.save(); cc.translate(s * 0.3, -s * 0.3); cc.rotate(0.6); B.beam(cc, 0, 8, 0, -s, 5, '#a8733f', 2); cc.restore(); } }) },
        { every: 520, up: 0.8, box: 230, s: [120, 200], paint: only(is(1, 2, 3), (cc, s, R, q) => { if (R() < 0.55) A.bunch(cc, 0, 10, s * 0.8, R.pick([G_.teal, G_.ice, G_.green, G_.rose]), R.int(1, 999), { n: 7, halo: 0.6 }); else { A.shroom(cc, 0, 8, s, { cap: R.pick(['#17a394', '#d9567a', '#e39a30', '#46a85c']) }, R.int(1, 999)); A.shroom(cc, s * 0.42, 9, s * 0.5, { cap: R.pick(['#17a394', '#d9567a', '#e39a30']) }, R.int(1, 999)); } }) },
        { every: 460, up: 0.8, box: 200, s: [90, 160], paint: only(is(4), (cc, s, R) => { if (R() < 0.5) A.bunch(cc, 0, 10, s * 0.8, R.pick([G_.amber, G_.rose, G_.gold]), R.int(1, 999), { n: 7, halo: 0.6 }); else for (let i = 0; i < 6; i++) { const x = (i - 2.5) * s * 0.17, hh = s * R(0.4, 1); const g = cc.createLinearGradient(x - s * 0.1, 0, x + s * 0.1, 0); g.addColorStop(0, '#a4604f'); g.addColorStop(0.4, '#6d3b3a'); g.addColorStop(1, '#371b24'); cc.fillStyle = g; cc.beginPath(); cc.moveTo(x - s * 0.1, 10); cc.lineTo(x - s * 0.09, -hh); cc.lineTo(x, -hh - s * 0.05); cc.lineTo(x + s * 0.09, -hh); cc.lineTo(x + s * 0.1, 10); cc.closePath(); cc.fill(); cc.fillStyle = '#c0705a'; cc.beginPath(); cc.moveTo(x - s * 0.09, -hh); cc.lineTo(x, -hh - s * 0.05); cc.lineTo(x + s * 0.09, -hh); cc.lineTo(x, -hh + s * 0.035); cc.closePath(); cc.fill(); } }) },
        { every: 90, up: 0.6, box: 60, s: [12, 30], paint: (cc, s, R) => B.rock(cc, 0, 5, s, { mid: '#75818a' }, R.int(1, 999)) },
        { every: 120, up: 0.6, box: 90, s: [16, 52], paint: only(is(1, 2, 3), (cc, s, R) => A.shroom(cc, 0, 5, s, { cap: R.pick(['#17a394', '#d9567a', '#e39a30', '#46a85c']) }, R.int(1, 999))) },
        { every: 100, up: 0.6, box: 60, s: [14, 30], paint: only(is(2, 1), (cc, s, R) => B.fern(cc, 0, 5, s, { leaf: '#2f8a68' }, R.int(1, 999))) },
      ],
    };
  }
  let _land = null; const theLand = () => _land || (_land = M().land());

  /* ---------- the caves behind ---------- */
  function caves(st) {
    const c = st.c, z = Math.max(1, Lens.zz), up = clamp(M().way(Lens.x) - Lens.y - 80, -40, 90), cx = Lens.x - W / 2; let k = 0; for (let i = 1; i < 5; i++) if (Lens.x >= c.area[i].x) k = i;
    const near = [k, k + 1].filter(i => i > 0 && i < 5).map(i => [i, Lens.sx(c.area[i].x)]).filter(v => v[1] > 0 && v[1] < W)[0];
    if (!near) A.scene(SCN[k], cx, up, z);
    else for (const [i, a, b] of [[near[0] - 1, 0, near[1]], [near[0], near[1], W]]) { ctx.save(); ctx.beginPath(); ctx.rect(a, 0, b - a, H); ctx.clip(); A.scene(SCN[i], cx, up, z); ctx.restore(); }
    return k;
  }
  const curtains = st => { for (let i = 1; i < 5; i++) { const x = st.c.area[i].x; if (Lens.see(x, 460)) at(x - 330, M().way(x) - 640, () => pic('wall' + i, [0, 0, 660, 1100], c => A.wall(c, 660, 1100, A.ROCK[ROCKS[i]], i * 7), 1)); } const e = st.c.marks; if (Lens.see(e.end + 200, 700)) at(e.end - 240, M().way(e.end) - 760, () => pic('wallend', [0, 0, 1100, 1000], c => A.wall(c, 1100, 1000, A.ROCK.hall, 77), 1)); };

  /* ---------- things on the way ---------- */
  function rails(st) {
    st.c.track.forEach((T, i) => { const x0 = T[0][0], x1 = T[T.length - 1][0], f = x => CragLand.at(T, clamp(x + x0, x0, x1)); let lo = 1e9, hi = -1e9; for (const p of T) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
      Lens.strip('cwtrack' + i, x0, 0, hi + 460, x1 - x0, 420, (c, a, b) => {
        for (let x = Math.floor((a - 90) / 130) * 130 + 30; x < b + 90; x += 130) { if (x < 0 || x > x1 - x0) continue; const y = f(x) + 12; c.save(); B.beam(c, x - 6, y, x - 40, y + 520, 13, '#5f4532', x); B.beam(c, x + 6, y, x + 40, y + 520, 13, '#7a583c', x + 1); for (const d of [70, 190, 320]) B.beam(c, x - 14 - d * 0.075, y + d, x + 14 + d * 0.075, y + d, 9, '#6b4c36', x + d); c.restore(); B.beam(c, x, y + 74, x + 124, f(Math.min(x + 124, x1 - x0)) + 22, 8, '#57402f', x + 3); B.beam(c, x - 22, y, x + 22, y, 14, '#8a6443', x + 2); }
        const L = Math.max(0, a - 12), R = Math.min(x1 - x0, b + 12); c.strokeStyle = '#4b3527'; c.lineWidth = 11; c.beginPath(); for (let x = L; x <= R; x += 10) c.lineTo(x, f(x) + 13); c.stroke(); A.rails(c, L, R, f, 1.1);
        const g = c.createLinearGradient(0, lo, 0, hi + 460); g.addColorStop(0, 'rgba(10,40,44,0)'); g.addColorStop(0.5, 'rgba(10,40,44,0.1)'); g.addColorStop(1, 'rgba(8,34,40,1)'); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(a - 2, lo - 40, b - a + 4, hi - lo + 520); c.globalCompositeOperation = 'destination-out'; const e = c.createLinearGradient(0, hi + 200, 0, hi + 460); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = e; c.fillRect(a - 2, hi + 200, b - a + 4, 270); c.restore();
      }, { k: 1.15, top: lo - 40 });
    });
  }
  const shroomPic = (key, s, pal, seed, squash, k) => { let q = shroomPic.m.get(key); if (!q) { const cv = document.createElement('canvas'); cv.width = cv.height = 4; q = A.shroom(cv.getContext('2d'), 0, 0, s, pal, seed); shroomPic.m.set(key, q); } ctx.save(); ctx.translate(-q.x, 0); ctx.scale(1 + squash * 0.12, 1 - squash * 0.3); ctx.translate(0, -q.top); pic(key, [q.x - q.w * 0.6 - 20, q.top - 20, q.x + q.w * 0.6 + 20, 20], c => A.shroom(c, 0, 0, s, pal, seed), k); ctx.restore(); return q; };
  shroomPic.m = new Map();
  const spring = (t0, now) => { const u = now - (t0 || -9); return u > 0 && u < 1.2 ? Math.exp(-u * 4.5) * Math.cos(u * 22) : 0; };
  function pits(st) { for (const p of st.c.pits) { if (!Lens.see((p.x0 + p.x1) / 2, 500)) continue; const w = p.x1 - p.x0, n = Math.max(1, Math.round(w / 130)), sq = spring(p.boing, st.clock); for (let i = 0; i < n; i++) { const x = p.x0 + (i + 0.5) / n * w; at(x, p.bed - 20 + (i & 1) * 16, () => shroomPic('bed' + (i % 3), 150, { cap: ['#17a394', '#d9567a', '#e39a30'][i % 3], kind: 1 }, 12 + i % 3, sq, 1.3)); Lumen.lamp(x, p.bed - 30, 190, '#8affda', 0.8); } } }
  // a low beam between two posts, a hanging stone, or a fallen crystal
  function low(q, area) {
    if (q.look === 'stone' || area > 0) { const pal = A.ROCK[ROCKS[area]]; pic('lowr' + area, [-90, -330, 90, 20], c => { A.stalactite(c, -26, -330, 268, 74, pal, 3); A.stalactite(c, 22, -330, 288, 88, pal, 4); A.stalactite(c, 52, -330, 210, 50, pal, 5); A.bunch(c, 20, -250, 40, area > 3 ? G_.amber : G_.teal, 6, { n: 4, halo: 0.5 }); }); }
    else pic('lowt', [-110, -300, 110, 24], c => { A.trestle(c, 0, 6, 150, 268, 3, { wood: '#7d583c', t: 15 }); B.beam(c, -86, -74, 84, -52, 21, '#a06a3e', 9); B.beam(c, -60, -70, -72, -262, 7, '#6b4a34', 5); for (let i = 0; i < 5; i++) { c.save(); c.translate(-62 + i * 30, -70 + i * 3.8); c.rotate(0.13); c.fillStyle = i & 1 ? '#e9b43c' : '#33292c'; c.beginPath(); c.moveTo(-9, 10); c.lineTo(1, -10); c.lineTo(14, -10); c.lineTo(4, 10); c.closePath(); c.fill(); c.restore(); } A.lantern(c, 46, -52, 22); });
  }
  function things(st) {
    const v = Lens.view(), T = st.clock;
    for (const q of st.it) {
      const X = q.kind === 'mound' && q.on ? q.mx : q.x; if (X < v.x - 520 || X > v.x + v.w + 520) continue; const area = M().areaAt(q.x);
      if (q.kind === 'beam' || q.kind === 'low2') { if (!q.done) { at(q.x, q.y, () => low(q, area)); if (area === 0) Lumen.lamp(q.x + 46, q.y - 40, 190, '#ffc060', 0.9); } }
      else if (q.kind === 'low') at(q.x, q.y - 28, () => { pic('lowc', [-120, -330, 120, 40], c => { A.trestle(c, 0, 26, 170, 180, 5, { wood: '#7d583c', t: 16 }); B.beam(c, -96, -40, 96, -40, 24, '#a06a3e', 7); for (let i = 0; i < 6; i++) { c.fillStyle = i & 1 ? '#e9b43c' : '#33292c'; c.beginPath(); c.moveTo(-78 + i * 28, -29); c.lineTo(-68 + i * 28, -51); c.lineTo(-54 + i * 28, -51); c.lineTo(-64 + i * 28, -29); c.closePath(); c.fill(); } A.lantern(c, 0, -28, 20); }); Lumen.lamp(0, -14, 170, '#ffc060', 0.8); });
      else if (q.kind === 'rock' && !q.done) at(q.x, q.y, () => (q.look === 'gem' ? pic('rockg', [-60, -70, 60, 20], c => A.bunch(c, 0, 8, 46, G_.amber, 5, { n: 7, spread: 1.6 })) : area === 0 ? pic('rockm', [-50, -60, 50, 14], c => { c.save(); c.rotate(0.05); B.crate(c, -14, 4, 34, {}); B.crate(c, 17, 5, 27, {}); c.restore(); }) : pic('rockc', [-60, -60, 60, 20], c => { B.rock(c, -6, 8, 50, { mid: '#5f8a96', moss: '#4fb0a4' }, 5); B.rock(c, 20, 9, 30, { mid: '#527a88' }, 7); })));
      else if (q.kind === 'wall' && !q.done) at(q.x + (T - (q.hit || -9) < 0.2 ? Math.sin(T * 90) * 3 : 0), q.y, () => { const col = area > 3 ? G_.amber : area === 3 ? G_.ice : G_.teal; pic('wall' + area, [-120, -330, 120, 30], c => { for (let i = 0; i < 5; i++) { c.save(); c.translate(0, -300); c.scale(1, -1); A.crystal(c, -44 + i * 22, 0, 150 + (i * 53 % 60), (i - 2) * -0.13, col, i + 20, { w: 0.3 }); c.restore(); } for (let i = 0; i < 6; i++) A.crystal(c, -52 + i * 21, 14, 130 + (i * 47 % 90), (i - 2.5) * 0.14, i === 2 ? A.GEM.gold : col, i + 3, { w: 0.3 }); }); if (q.hp < 2) { ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.4; ctx.beginPath(); for (const [a, l] of [[-2.2, 60], [-1.2, 84], [0.3, 40], [2.6, 50], [-1.7, 44]]) { ctx.moveTo(-14, -46); ctx.lineTo(-14 + Math.cos(a) * l * 0.5 + 6, -46 + Math.sin(a) * l * 0.5); ctx.lineTo(-14 + Math.cos(a) * l, -46 + Math.sin(a) * l); } ctx.stroke(); } Lumen.lamp(0, -90, 230, col, 0.85); });
      else if (q.kind === 'pod' && !q.done) { const s = Math.sin(T * 2 + q.x) * 2; at(q.x, q.y, () => { pic('pod', [-50, -92, 50, 14], c => { for (const [x, h, l] of [[-20, 46, -0.2], [18, 40, 0.24], [0, 66, 0.02]]) { c.strokeStyle = '#2f7a5c'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x * 0.4, 6); c.quadraticCurveTo(x * 0.5, -h * 0.5, x, -h); c.stroke(); c.strokeStyle = '#7fd6a0'; c.lineWidth = 1.6; c.stroke(); } for (let i = 0; i < 6; i++) B.leaf(c, 0, 4, 30, -2.7 + i * 0.44, i & 1 ? '#3f9a6a' : '#2f7a5c'); }); for (const [x, y] of [[-20, -46], [18, -40], [0, -66]]) A.gem(x, y + s, 9, T + x, G_.gold); }); Lumen.lamp(q.x, q.y - 50, 150, '#ffd060', 1); }
      else if (q.kind === 'prop') { at(q.x, q.y, () => { const f = q.down ? clamp((T - q.down) * 3, 0, 1) : 0; ctx.save(); if (q.done && !q.down) ctx.rotate(Math.sin(T * 50) * 0.02); if (f) { ctx.translate(-6, -4); ctx.rotate(-1.35 * f * f); } if (f < 1) pic('prop', [-70, -300, 70, 20], c => { B.beam(c, -4, -276, 0, 8, 26, '#94683f', 4); B.beam(c, -58, -262, 58, -268, 22, '#7d583c', 5); c.lineCap = 'round'; for (const [w, col] of [[9, '#5a1c14'], [5.5, '#ff5a3c']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-15, -58); c.lineTo(11, -30); c.moveTo(11, -58); c.lineTo(-15, -30); c.stroke(); } }); ctx.restore(); if (f >= 1) pic('heap', [-190, -150, 150, 24], c => { const R = B.rng(8); for (let i = 0; i < 26; i++) { const x = R(-160, 120), h = 110 * (1 - Math.abs(x + 20) / 160); B.rock(c, x, 10 - R(0, h), R(34, 70), { mid: R.pick(['#7a6657', '#8d7766', '#62504a']) }, i); } B.beam(c, -120, -40, 60, -96, 18, '#94683f', 3); }); }); }
      else if (q.kind === 'root') { const b = st.it.find(a => a.kind === 'bridge' && a.x >= q.x); at(q.x, q.y, () => { if (!q.done) { pic('root', [-60, -120, 70, 20], c => { A.bunch(c, 0, 8, 86, G_.gold, 31, { n: 5, halo: 0.8 }); }); Lumen.lamp(0, -40, 170, '#ffd060', 0.9); } }); if (b) { // (the great crystal it holds up, on a chain of small ones)
        const u = b.done ? clamp(b.t / 0.5, 0, 1) : 0, L = b.x1 - b.x0 + 70, cx = (b.x0 + b.x1) / 2, y1 = M().bridgeY(b, cx) + 34, e = u * u, hangY = b.y - 300 + Math.sin(T * 1.3) * 4, y = K.lerp(hangY, y1, e); if (u < 1) { ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.setLineDash([9, 5]); if (!q.done) { ctx.beginPath(); ctx.moveTo(q.x + 6, q.y - 70); ctx.quadraticCurveTo(cx - 150, b.y - 420, cx - 120, hangY - 20); ctx.stroke(); } ctx.setLineDash([]); }
        at(cx, y, () => { pic('span', [-300, -60, 300, 60], c => { c.save(); c.translate(-L / 2, 0); c.rotate(Math.PI / 2); A.crystal(c, 0, 0, L, 0, G_.teal, 44, { w: 0.15 }); c.restore(); A.bunch(c, -110, 26, 40, G_.ice, 5, { n: 4, halo: 0.4, lean: 0.1 }); A.bunch(c, 150, 24, 34, G_.rose, 6, { n: 4, halo: 0.4 }); }); Lumen.lamp(0, 0, 260, '#7ff0e0', 0.9); }, (1 - e) * 0.16); } }
      else if (q.kind === 'arch' && q.on) for (const s of [-1, 1]) at(q.x + s * q.w / 2, M().way(q.x + s * q.w / 2), () => pic('hole', [-150, -60, 150, 40], c => { const R = B.rng(4); for (let i = 0; i < 22; i++) { const x = R(-120, 120); B.rock(c, x, 20 - 26 * (1 - Math.abs(x) / 130), R(26, 52), { mid: R.pick(['#4f7a88', '#41687a', '#5f93a0']) }, i); } }));
      else if (q.kind === 'mound' && q.on && !q.done) at(q.mx, M().way(q.mx) + 6, () => { ctx.scale(1, 1 + Math.sin(T * 24) * 0.06); pic('mound', [-90, -70, 90, 24], c => { const R = B.rng(14); for (let i = 0; i < 26; i++) { const x = R(-66, 66), h = 44 * Math.cos(x / 66 * 1.4); B.rock(c, x, 14 - R(0.2, 1) * h, R(22, 44), { mid: R.pick(['#4f7a88', '#5f93a0', '#7ab0b4']) }, i); } }); A.glow(0, -8, 60, '#ff9a4a', 0.4 + Math.sin(T * 20) * 0.1); Lumen.lamp(0, -10, 150, '#ff9a4a', 0.8); });
      else if (q.kind === 'rail' && !q.done) at(q.x, q.y, () => { pic('railc', [-70, -130, 70, 20], c => A.bunch(c, 0, 8, 96, G_.rose, 9, { n: 7, spread: 1.2 })); Lumen.lamp(0, -40, 180, '#ff8fb0', 0.9); });
      else if (q.kind === 'hop' || q.kind === 'coil') at(q.x - 60, q.y, () => pic('hopsign', [-40, -120, 40, 10], c => { B.beam(c, 0, -80, 0, 6, 8, '#7d583c', 3); c.fillStyle = '#33292c'; c.beginPath(); c.moveTo(0, -122); c.lineTo(36, -86); c.lineTo(0, -50); c.lineTo(-36, -86); c.closePath(); c.fill(); c.fillStyle = '#ffce4a'; c.beginPath(); c.moveTo(0, -115); c.lineTo(29, -86); c.lineTo(0, -57); c.lineTo(-29, -86); c.closePath(); c.fill(); c.strokeStyle = '#33292c'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-13, -80); c.lineTo(0, -97); c.lineTo(13, -80); c.stroke(); }));
      else if (q.kind === 'cast' && !q.done && st.dark > 0.5) { const x = q.x + 1010, y = M().way(x); ring(x, y - 30, T); }
    }
    for (const g of st.gems) if (!g.got && g.x > v.x - 40 && g.x < v.x + v.w + 40) A.gem(g.x, g.y, 9.5, T + g.x * 0.01, A.GEMS[g.col]);
  }
  // a ring to throw at
  function ring(x, y, T) { ctx.save(); ctx.translate(x, y); ctx.rotate(T); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd76a'; ctx.setLineDash([18, 11]); circle(0, 0, 34 + Math.sin(T * 5) * 4); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); A.glow(x, y, 70, '#ffd76a', 0.55); Lumen.lamp(x, y, 170, '#ffd76a', 1); }

  /* ---------- the worm in its places ---------- */
  const line = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const f = d => { if (d <= 0) return [pts[0][0], pts[0][1] - d]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const u = (d - L[i - 1]) / Math.max(0.01, L[i] - L[i - 1]); return [K.lerp(pts[i - 1][0], pts[i][0], u), K.lerp(pts[i - 1][1], pts[i][1], u)]; }; f.len = L[L.length - 1]; return f; };
  // in the last cave: from the head back to the hole it came in by, in one easy bend
  function lair(st) { const w = st.w, X = st.c.marks.arena - 330, Y = M().way(st.c.marks.arena + 300) - 130, c = Math.cos(w.ang), s = Math.sin(w.ang), k = 190, P = []; for (let i = 0; i <= 26; i++) { const u = i / 26, v = 1 - u, q = (a, b, d, e) => v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * d + u * u * u * e; P.push([q(w.x, w.x - c * k, X + 230, X), q(w.y, w.y - s * k, Y + 20, Y)]); } P.push([X - 500, Y + 30]); return P; }
  // the way its head came, as a line to lay the body along
  function body(st, n = 13, r) { const w = st.w; if (w.tr.length < 6) return; const pts = st.fin && st.fin.ph !== 'in' && !st.fin.flung ? lair(st) : [[w.x, w.y], ...w.tr], f = line(pts), R = r || w.r, out = []; for (let i = 0; i < n; i++) { const d = 26 + (i + 0.55) * A.SEG * R; if (d > f.len - 4) break; const a = f(d - 10), b = f(d + 10), p = f(d); out.push([p[0], p[1], Math.atan2(a[1] - b[1], a[0] - b[0])]); } A.wormBody(out, R, st.clock, { view: Lens.view() }); }
  function wormBehind(st) { // before the land: what comes out of the floor
    const T = st.clock;
    for (const q of st.it) {
      if (q.kind === 'arch' && q.on && q.t < 6.5) { const r = 82, rx = q.w / 2, yb = M().way(q.x) + 60, pts = [[q.x - rx, yb + 400]]; for (let i = 0; i <= 20; i++) { const a = Math.PI - i / 20 * Math.PI; pts.push([q.x + Math.cos(a) * rx, yb - Math.sin(a) * (rx * 0.62 + 130)]); } pts.push([q.x + rx, yb + 400]); const f = line(pts), D = q.t * 520, out = []; for (let i = 0; i < 48; i++) { const d = D - 40 - i * A.SEG * r; if (d < 60 || d > f.len - 20) continue; const a = f(d + 8), b = f(d - 8), p = f(d); out.push([p[0], p[1], Math.atan2(a[1] - b[1], a[0] - b[0])]); } if (out.length > 1) A.wormBody(out, r, T); if (D < f.len - 30) { const p = f(D), a = f(D + 10), b = f(D - 10); A.wormHead(p[0], p[1], r, T, { ang: Math.atan2(a[1] - b[1], a[0] - b[0]), open: 0.5 }); Lumen.lamp(p[0], p[1], 260, '#ff8a3a', 1); } }
      if (q.kind === 'burst' && q.on && !q.end) { if (q.t < 0.7 && !q.up) continue; const r = 112, rise = q.done ? 1 - K.smooth(clamp((q.t - 0.7) / 0.8, 0, 1)) : K.smooth(clamp((q.t - 0.7) / 0.35, 0, 1)), sw = Math.sin(q.t * 3.4), snap = q.done ? 0 : Math.max(0, sw - 0.6) * 120, up = q.done ? K.smooth(clamp(q.t / 0.25, 0, 1)) : 0, hx = q.x + 26 - snap + up * 10, hy = q.y - 150 - up * 80 + (1 - rise) * 420; ctx.save(); ctx.translate(hx, 0); ctx.scale(-1, 1); ctx.translate(-hx, 0); const pts = [[hx, hy], [hx - 60, hy + 20], [hx - 110, hy + 90], [hx - 120, hy + 220], [hx - 110, hy + 420]], f = line(pts), out = []; for (let i = 0; i < 7; i++) { const d = 30 + i * A.SEG * r, a = f(d - 10), b = f(d + 10), p = f(d); out.push([p[0], p[1], Math.atan2(a[1] - b[1], a[0] - b[0])]); } A.wormBody(out, r, T); A.wormHead(hx, hy, r, T, { ang: 0.12 - up * 0.7 + sw * 0.08, open: q.done ? 0.2 : 0.55 + 0.45 * Math.max(0, sw), mood: q.done ? 'glad' : 'roar', look: [1, 0.5 - up * 1.4], spin: 1.6 }); ctx.restore(); Lumen.lamp(hx - 30, hy, 330, '#ff8a3a', 1.2); }
    }
    const b = st.it.find(q => q.kind === 'back');
    if (b.on && !b.gone && Lens.see((b.x0 + b.x1) / 2, 900)) { const r = 92, D = K.smooth(clamp(b.t / 1.5, 0, 1)), n = 26, out = [], xE = b.x1 + 120; for (let i = 0; i < n; i++) { const x = K.lerp(b.x0 - 1500, xE, D) - i * A.SEG * r; if (x < b.x0 - 200) break; const top = x > b.x0 - 10 && x < b.x1 + 10 && M().backAt(st, x) !== null ? M().backAt(st, x) : M().way(b.x0 - 4) + 14 + (x > b.x1 ? (x - b.x1) * 0.9 : 0) + (x < b.x0 ? (b.x0 - x) * 0.7 : 0); out.push([x, top + r * 1.12, x > b.x1 ? 0.6 : x < b.x0 ? -0.5 : Math.cos(x * 0.017 - st.clock * 1.6) * 0.1]); } A.wormBody(out, r, T); for (let i = 1; i < out.length; i += 2) Lumen.lamp(out[i][0], out[i][1] - 10, 200, '#ffb347', 0.75); }
    if (st.sweep && !b.on && st.dark > 0.2) { const s = st.sweep, w = st.w, dir = w.lx === undefined ? 1 : Math.sign(w.x - w.lx) || w.ldir || 1; w.lx = w.x; w.ldir = dir; ctx.save(); ctx.globalAlpha = st.dark; const hx = w.x, hy = w.y + Math.sin(T * 2) * 8; ctx.translate(hx, 0); ctx.scale(dir, 1); ctx.translate(-hx, 0); const out = []; for (let i = 0; i < 16; i++) out.push([hx - 30 - (i + 0.5) * A.SEG * 100, hy + Math.sin(i * 0.5 - T * 2) * (6 + i * 4) - i * 7, 0.05]); A.wormBody(out, 100, T); A.wormHead(hx, hy, 100, T, { ang: 0.22, open: 0.22 + (s.seen > 1 ? 0.7 : 0), mood: s.seen > 1 ? 'roar' : 'hungry', look: [0.4, 1], feel: 1 }); ctx.restore(); }
  }
  // the light its feelers throw on the floor in the dark
  function pool(st) { const s = st.sweep, b = st.it.find(q => q.kind === 'back'); if (!s || b.on || st.dark < 0.3) return; const y = M().way(s.x); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hot = s.seen > 0 ? '255,120,70' : '255,206,110'; for (const o of [-46, 46]) { const g = ctx.createLinearGradient(0, y - 270, 0, y); g.addColorStop(0, `rgba(${hot},0.34)`); g.addColorStop(1, `rgba(${hot},0.12)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(st.w.x + 60 + o * 0.4, y - 262); ctx.lineTo(s.x + o - 62, y); ctx.lineTo(s.x + o + 62, y); ctx.closePath(); ctx.fill(); } ctx.fillStyle = `rgba(${hot},0.4)`; ctx.beginPath(); ctx.ellipse(s.x, y - 2, 106, 13, Slope.slope(M().way, s.x, 40), 0, TAU); ctx.fill(); ctx.restore(); Lumen.lamp(s.x, y - 40, 230, s.seen > 0 ? '#ff7a4a' : '#ffce6e', 1.7); }
  function wormFront(st) {
    const w = st.w; if (['wall', 'gone', 'sneak'].includes(w.st)) return; const h = st.h.reduce((a, b) => (Math.abs(b.x - w.x) < Math.abs(a.x - w.x) ? b : a)), look = [clamp((h.x - w.x) / 200, -1, 1), clamp((h.y - w.y) / 200, -1, 1)]; body(st, st.fin ? 9 : 13);
    A.wormHead(w.x, w.y, w.r, st.clock, { ang: w.ang, open: w.open, mood: w.mood, look, spin: w.mood === 'roar' ? 2 : 1, feel: 0.6 }); Lumen.lamp(w.x + 30, w.y, 420, '#ff8436', 1.35); Lumen.lamp(w.x - 10, w.y, 150, '#ffd08a', 0.9);
  }

  /* ---------- Pip, Bo, the cart ---------- */
  function hero(st, h) {
    if (h.st === 'gulp') return; const T = st.clock, air = !h.g && h.st !== 'cart', sw = h.sw < 0.26 ? h.sw / 0.26 : -1, f = h.face, duck = h.duck && (h.g || h.st === 'cart'), o = { s: HS, face: f, vx: h.st === 'cart' || h.st === 'held' ? 0 : h.vx, vy: h.vy, air, rot: h.st === 'cart' ? h.rot : h.st === 'run' && h.g && !duck ? Slope.slope(M().way, h.x, 12) * 0.35 : h.rot, stun: h.stun > 0.05, mood: h.mood || (st.w.st === 'chase' && h.x - st.w.x < 260 ? 'scared' : ''), pose: h.st === 'held' && st.fin && st.fin.t > 5.8 ? 'cheer' : '' };
    if (duck && h.st !== 'cart') { const fast = Math.abs(h.vx) > 90; o.sy = 0.72; o.sx = 1.16; if (fast) { o.rot = -0.42 * f + Slope.slope(M().way, h.x, 12); o.vx = 0; o.air = true; } else { o.pose = 'crouch'; o.gaze = [0, -0.4]; } }
    if (h.st === 'cart') { o.sy = h.duck ? 0.8 : 1; o.mood = o.mood || (st.cart.air ? 'wow' : 'happy'); if (st.cart.air && !h.duck) o.pose = 'cheer'; }
    if (h.sq > 0) { o.sy = (o.sy || 1) * (1 - h.sq * 0.18); o.sx = (o.sx || 1) * (1 + h.sq * 0.14); }
    if (h.id === 0 && o.pose !== 'cheer') { // the pickaxe, over the shoulder or coming down
      const rest = sw < 0, a = rest ? -0.95 + Math.sin(h.t * 9) * 0.03 : sw < 0.35 ? K.lerp(-0.95, -1.7, sw / 0.35) : K.lerp(-1.7, 1.15, K.smooth((sw - 0.35) / 0.65)); o.hands = [[f * 3, -11], [f * 11, -12]];
      const draw = () => { ctx.save(); ctx.translate(h.x, h.y); if (o.rot) ctx.rotate(o.rot); ctx.scale(HS * f, HS * (duck ? 0.8 : 1)); ctx.translate(rest ? 5 : 9, rest ? -11 : -14); ctx.rotate(a); pic('pick', [-26, -46, 26, 22], c => { B.beam(c, 0, 13, 0, -33, 3.8, '#a8733f', 4); c.strokeStyle = '#171c26'; c.lineWidth = 7.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -28); c.quadraticCurveTo(0, -38, 17, -26); c.stroke(); const g = c.createLinearGradient(0, -38, 0, -25); g.addColorStop(0, '#e8f2f6'); g.addColorStop(1, '#7b8c9a'); c.strokeStyle = g; c.lineWidth = 4.8; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-13, -29.5); c.quadraticCurveTo(0, -39.5, 16, -27.5); c.stroke(); }, 3); if (sw > 0.35) { ctx.strokeStyle = `rgba(220,255,250,${0.7 * (1 - sw)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 32, -2.4, -1.35); ctx.stroke(); } ctx.restore(); };
      if (rest) draw(); Lens.hero(h.id, h.x, h.y, o); if (!rest) draw();
    } else { if (h.id === 1 && sw >= 0) { const u = Math.sin(sw * Math.PI); o.hands = [null, [f * (8 + u * 10), -20 - u * 12]]; } Lens.hero(h.id, h.x, h.y, o); if (h.id === 1 && st.ammo > 0 && h.st !== 'held' && !duck && sw < 0) A.gem(h.x + f * 17, h.y - 25, 6.5, T, G_.gold, {}); }
    if (h.stun > 0.1) for (let i = 0; i < 3; i++) { const q = T * 6 + i * 2.1; K.star(h.x + Math.cos(q) * 20, h.y - 48 + Math.sin(q) * 5, 5, '#ffe16a'); }
    if (st.dark > 0.2) Lumen.lamp(h.x, h.y - 26, 130, h.id ? '#8fb8ff' : '#ffb98a', 0.55 * st.dark);
  }
  function cartDraw(st) {
    const c = st.cart, m = st.c.marks; if (!c) { at(m.cart, M().way(m.cart), () => { pic('cart', [-70, -90, 70, 10], q => A.cart(q, 0, 0, 104, {}), 1.5); }); return; }
    if (c.stop) { at(c.x + 20, M().way(m.crash) + 6, () => pic('cartw', [-90, -100, 100, 30], q => { q.save(); q.rotate(0.5); A.cart(q, 0, -6, 104, { load: [G_.teal, G_.gold] }); q.restore(); }, 1.5), 0); return; }
    at(c.x, c.y, () => { ctx.rotate(c.a); ctx.scale(1 + c.sq * 0.06, 1 - c.sq * 0.08); if (c.hurt > 0) ctx.rotate(Math.sin(c.t * 40) * 0.05 * c.hurt); pic('cartb', [-70, -90, 70, 10], q => A.cart(q, 0, 0, 104, { noWheels: true }), 1.5); for (const u of [-28, 28]) { ctx.save(); ctx.translate(u, -13); ctx.rotate(c.x / 13); pic('wheel', [-15, -15, 15, 15], q => A.cartWheel(q, 0, 0, 13.5, 0), 2.5); ctx.restore(); } A.lantern(ctx, 50, -58, 16); }); Lumen.lamp(c.x + 60, c.y - 50, 270, '#ffcf80', 1.1);
  }

  /* ---------- the golem's door ---------- */
  function door(st) {
    const m = st.c.marks, F = st.fin; if (!Lens.see(m.end, 900)) return; const Y = M().way(m.arena + 300), n = F ? F.n : 0, wake = F && F.ph === 'wake' ? clamp(F.t / 1.1, 0, 1) : 0, T = st.clock;
    at(m.end + 40, Y - 250 + (F && F.ph === 'wake' && F.t < 2 ? Math.sin(T * 50) * 3 : 0), () => { A.golemHead(0, 0, 2.05, T, { calm: 1, sleep: 1 - wake, blink: (1 - wake) * (1 - n * 0.03), open: wake ? wake * (F.t > 3.4 && F.t < 4.3 ? 0.7 : 0.12) : 0, look: F && F.t > 4.4 ? [-0.5, 0.7] : [-0.9, 0.3], mood: F && F.t > 4.6 ? 'kind' : wake ? 'cross' : 'kind' }); });
    if (wake > 0) { Lumen.lamp(m.end - 60, Y - 280, 620, '#5ff0dc', 1.3 * wake); } else if (F && F.hum > 0) Lumen.lamp(m.end - 40, Y - 280, 420, '#5ff0dc', F.hum * 0.7);
    // the echo crystal
    const hum = F ? F.hum : 0, sh = hum > 0 ? Math.sin(T * 60) * hum * 3 : 0; at(m.bell + sh, Y, () => { pic('bell', [-150, -260, 150, 30], c => { A.bunch(c, 0, 12, 200, G_.ice, 71, { n: 7, spread: 0.7 }); A.crystal(c, 0, 14, 224, 0.02, G_.teal, 72, { w: 0.34 }); }); if (hum > 0) for (let i = 0; i < 3; i++) { const u = (1.35 - hum) * 1.1 - i * 0.2; if (u > 0 && u < 1) { ctx.strokeStyle = `rgba(160,255,238,${0.8 * (1 - u)})`; ctx.lineWidth = 7 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(0, -110, 60 + u * 240, 70 + u * 200, 0, 0, TAU); ctx.stroke(); } } }); Lumen.lamp(m.bell, Y - 110, 300 + hum * 160, '#8ff5e8', 1 + hum * 0.6);
    // how far awake it is: four signs over the crystal light up
    if (F && F.ph !== 'wake') for (let i = 0; i < 4; i++) { const x = m.bell - 66 + i * 44, y = Y - 268, on = i < n; if (on) A.glow(x, y, 34, '#7ff5e4', 0.8); A.rune(ctx, x, y, 12, i, on ? '#e6fffa' : 'rgba(150,200,200,0.45)', 0.16); }
  }
  function hands(st) {
    const F = st.fin; if (!F || F.ph !== 'wake') return; const w = st.w, m = st.c.marks, Y = M().way(m.arena + 300), T = st.clock, u = F.t;
    if (u > 1.1 && u < 4.6) { const k = K.smooth(clamp((u - 1.1) / 1, 0, 1)), k2 = u > 3.6 ? K.smooth(clamp((u - 3.6) / 0.3, 0, 1)) : 0, out = u > 4.1 ? K.smooth(clamp((u - 4.1) / 0.5, 0, 1)) : 0, hx = u > 3.6 ? F.fx - k2 * 220 : w.x, hy = u > 3.6 ? F.fy - k2 * 60 : w.y; const px = K.lerp(m.end + 330, hx + 150, k) + out * 760; A.golemHand(px, hy - 118, 1.15, T, { ang: -1.75, open: u < 2.1 ? 1 : k2 ? 1 : 0.42 }); A.golemHand(px + 20, hy + 104, 1.15, T, { ang: -1.4, flip: true, open: u < 2.1 ? 1 : k2 ? 1 : 0.42 }); }
    if (st.party) { const k = F.palm || 0; A.golemHand(m.end - 420, K.lerp(Y + 330, Y - 26, k), 1.35, T, { ang: -1.5708, open: 1 }); }
  }

  /* ---------- the picture ---------- */
  function draw(st) {
    const T = st.clock, z = Lens.zz; Lens.flow(0, 0); const dark = st.dark, k = st.areaK || 0; Lumen.look({ day: K.lerp([0.86, 0.8, 0.84, 0.8, 0.84][Math.min(k, 4)], 0.42, dark), dayCol: dark > 0.3 ? '#8fb0e8' : ['#ffe6cc', '#e0f6ff', '#e4fff2', '#cfe4ff', '#ffdcc8'][Math.min(k, 4)], rays: 0, bloom: 0.4, vignette: 0.34 + dark * 0.14, shadowTint: ['#2a1c20', '#0a2436', '#08282a', '#081428', '#2a0f18'][Math.min(k, 4)] });
    ctx.save(); caves(st); ctx.restore();
    if (dark > 0) { ctx.fillStyle = `rgba(4,10,24,${dark * (Lumen.on() ? 0.3 : 0.66)})`; ctx.fillRect(0, 0, W, H); }
    ctx.save(); Lens.apply(); curtains(st); ctx.restore(); Lumen.mark();
    ctx.save(); Lens.apply(); door(st); pits(st); wormBehind(st); rails(st); for (const m of st.c.shrooms) if (Lens.see(m.x, 400)) { const i = st.c.shrooms.indexOf(m); at(m.x, m.y, () => shroomPic('big' + i, 620, { cap: ['#17a394', '#d9567a', '#e39a30'][i], kind: 1 }, 31 + i, spring(m.s, T), 1.15)); Lumen.lamp(m.x, m.y + 90, 330, '#a8ffe0', 1); }
    theLand().draw({ view: Lens.view() });
    things(st); if (!st.cart || st.cart.stop) cartDraw(st);
    // cave light: a few big crystals really shine
    for (let x = Math.floor((Lens.x - 700) / 360) * 360; x < Lens.x + 700; x += 360) { const h = hash(x, 39), y = M().way(x); Lumen.lamp(x + h % 200, y - 60 - h % 150, 260, k === 0 ? '#ffc070' : k === 4 ? '#ff9a50' : ['#6ff0de', '#ffd98a', '#9fe0ff'][h % 3], 0.55 * (1 - dark * 0.25)); }
    pool(st); if (st.phase !== 'cart') wormFront(st); else if (st.w.st !== 'gone') wormFront(st);
    hands(st); for (const h of [st.h[1], st.h[0]]) hero(st, h); if (st.cart && !st.cart.stop) cartDraw(st);
    if (st.cart && st.cart.jump) coil(st);
    for (const f of st.fly) if (!f.done) { A.gem(f.x, f.y, 10, T * 3, G_.gold); Lumen.lamp(f.x, f.y, 230, '#ffd66a', 1.3); for (let i = 1; i < 6; i++) { const u = clamp((f.t - i * 0.03) / f.d, 0, 1); A.glow(K.lerp(f.x0, f.to.x, u), K.lerp(f.y0, f.to.y, u) - Math.sin(u * Math.PI) * 90, 16 - i * 2, '#ffd66a', 0.5 - i * 0.07); } }
    { const t = MODES.caveworm.target(st, st.h[1]); if (t && !st.fly.length && !(st.fin && st.fin.next > 1.3)) ring(t.x, t.y, T); }
    for (const r of st.rubble) at(r.x, r.y, () => { ctx.globalAlpha = clamp((2.6 - r.t) * 2, 0, 1); if (r.col === 9) pic('chunk', [-30, -30, 30, 30], c => B.rock(c, 0, 18, 44, { mid: '#7a6657' }, 5)); else pic('shard' + r.col, [-20, -26, 20, 26], c => A.crystal(c, 0, 20, 42, 0, [G_.teal, G_.ice, G_.gold, G_.rose][r.col], r.col + 5, { w: 0.5 })); }, r.a, r.s / 24);
    // the wall it comes through at the start
    if (Lens.see(330, 700)) { const y = M().way(300), w = st.w; if (w.st === 'wall') at(-60, y - 330, () => { pic('plug', [0, 0, 420, 420], c => { A.wall(c, 420, 420, A.ROCK.mine, 5); for (let i = 0; i < 3; i++) B.beam(c, 236, 120 + i * 74, 424, 104 + i * 78, 20, '#8a5e3a', i + 2); }); const u = clamp(w.t / 1.5, 0, 1); if (u > 0) { ctx.strokeStyle = `rgba(255,170,80,${u})`; ctx.lineWidth = 2 + u * 5; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3; ctx.moveTo(300, 200); ctx.lineTo(300 + Math.cos(a) * 60 * u + 8, 200 + Math.sin(a) * 60 * u); ctx.lineTo(300 + Math.cos(a + 0.2) * 130 * u, 200 + Math.sin(a + 0.2) * 130 * u); } ctx.stroke(); Lumen.lamp(300, 200, 260 * u, '#ff9a4a', u); } }); }
    ctx.restore();
    if (!st.fin) A.front(SCN[Math.min(k, 4)], Lens.x - W / 2, 0, Math.max(1, z)); if (k >= 4 && !st.fin) Lumen.warp(0, H * 0.45, W, H * 0.55, 1.4, 'heat');
    if (dark > 0.05 && !Lumen.on()) for (const h of st.h) A.glow(Lens.sx(h.x), Lens.sy(h.y - 26), 120, '#ffe0b0', 0.35 * dark);
  }
  // its coils, looping over the last gap: the cart flies through
  function coil(st) { const q = st.cart.jump, r = 88, cx = q.x + 330, cy = q.y - 60, R0 = 235, T = st.clock, out = []; for (let i = 0; i < 27; i++) { const a = 1.35 - i * A.SEG * r / R0 + T * 0.35, front = Math.cos(a) > 0; out.push([cx + Math.cos(a) * R0 * 0.62, cy + Math.sin(a) * R0, Math.atan2(-Math.cos(a) * R0, Math.sin(a) * R0 * 0.62), front]); } A.wormBody(out.filter(p => p[3] && st.cart.x < cx + 60), r, T); }

  /* ---------- words and buttons ---------- */
  const WHY = { still: ['down', 'Lie still!'], slide: ['down', 'Slide!'], jump: ['jump', 'Jump!'], strike: ['act', 'Break it!'], throw: ['act', 'Throw!'], cast: ['act', 'Throw it far!'], duck: ['down', 'Duck!'], hopsoon: ['jump', 'Hop!'], ring: ['act', 'Ring it!'], lure: ['act', 'Lure it!'] };
  function hud(st) {
    Lens.time(st.waiting); HUD.count(0, () => A.gem(0, 0, 8, G.clock, G_.teal, { glow: 0 }), st.nGem, st.gems.length); HUD.count(1, () => A.gem(0, 0, 8, G.clock + 1, G_.gold, { glow: 0 }), st.ammo, S().gemMax);
    if (G.introT <= 0 && !st.waiting && st.phase !== 'end') for (const id of [0, 1]) { const p = M().plan(st, id), w = p.why && WHY[p.why], h = st.h[id]; if (w && !((p.why === 'jump' || p.why === 'slide') && h.x > 5600 && st.stats.slips < 4 && h.x < st.c.marks.slide)) HUD.prompt(id, w[0], w[1]); else if (h.x < 900 && Math.abs(h.vx) < 40 && st.w.st !== 'wall') HUD.prompt(id, 'right', 'RUN!'); }
    if (st.waiting) HUD.say('Taking a break. Press any key to run on.', 0.4); if (st.msg) K.drawMsg(st, st.msg); K.prompter(st);
    for (const id of [0, 1]) if (st.hints[id]) { const h = st.hints[id]; HUD.prompt(id, [], h.text); }
  }
  const S = () => M().S;
  K.wormArt = { land, draw, hud };
})();

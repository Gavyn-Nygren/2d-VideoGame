/* Pip & Bo - 43-1 Coin Drop: the world round stretch 2, THE GEAR WORKS. Loaded on demand with the 3D kit. Display only.

   The machine's mechanical heart, at hero size, lit amber. The coins fall out of the coin chute into it and ride a
   trough of oily brass through turning gears, round a spiral and out over the drop onto the circuit board.
   THREE LAYERS in every shot:
     NEAR   walls of gears turning beside the trough (each its own speed, each with teeth, spokes, a hub and a nut),
            girders overhead with rivets, creatures in hard hats on walkways, oil cans, lamps in cages, tags and notes
     MIDDLE the big gears either side, axles on bearing blocks, belts and chains running, pistons pumping, the ticket
            reel unspooling, relays clicking, the joystick's underside rocking overhead
     FAR    THE MASTER GEAR (the stretch's landmark, as big as a cathedral window, seen from the fall and passed close
            round the spiral), the spindle inside the spiral, the cabinet's back wall and its boards, deep gears in the
            amber haze below, and under everything the green glow of Circuit City waiting
   THE STORIES (each its own little scene):
     1  the ticket reel by the landing: a drum of tickets unspooling in a long loop into the dark, a creature riding
        the ribbon down like a slide, another tearing tickets off at the top
     2  the oil-puddle fisher: a creature fishing in a puddle of oil on a deck by the trough, a bucket, a lamp
     3  the lost screw: two creatures arguing over a giant screw on a girder, a third eating while it watches
     4  the treadmill: three creatures running inside a hollow wheel that drives a little gear train
     5  the piston rider: one creature riding a pumping piston up and down, waving every time it reaches the top
     6  the wedding on a gear: a horizontal gear turning slowly inside the spiral, a bride and groom under an arch,
        guests throwing confetti; the riders circle round it
     7  the oiling crew: up the spindle on a cage ladder, a creature with a long oil can, a drip glinting below
     8  the joystick swingers: the underside of the joystick rocking overhead as if someone is playing, creatures
        hanging on its springs and swinging
     9  the tea break: workers sitting along a girder over the trough, legs dangling, mugs steaming
     10 asleep in the coin-return cup: a creature curled up in a big chrome cup, Zs rising
     11 the gear-tooth painters: two creatures on a cradle painting a big gear's teeth yellow, one tooth at a time
     and NIB, hiding behind a gear by the trough, peeking as the coins come (the Sweeper's bay is in arcadecoin-sweeper.js)
   ARCADECOIN_GEARS.build(K, sc) -> GW;  ARCADECOIN_GEARS.update(K, GW, st, dt). All names made up. */
'use strict';

const ARCADECOIN_GEARS = (function () {
  const T = K3D.T, PR = ARCADECOIN_ROUTE, R = PR.R, L = PR.lists, A = PR.at, LIFE = ARCADECOIN_LIFE;
  const INK = '#120d14';
  const hot = (c, k) => new T.Color(c).multiplyScalar(k);
  const vv = a => new T.Vector3(a[0], a[1], a[2]);
  const W = PR.w;
  let rnd = ARCADE.rnd;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const toon = (col, o) => ARCADE.toonM(col, o);
  const mk = (geo, mat, inkW = 0.6) => K3D.mesh(geo, mat, { ink: INK, inkW });
  const on = (g, x, y, z) => { g.updateMatrixWorld(true); return g.localToWorld(new T.Vector3(x, y, z)); };
  // a level place beside the trough (not banked): s along, x right of the middle, y up from its floor
  const at = (s, x, y = 0) => vv(R.local(s, x, y));
  const right = s => { const f = R.at(s); return new T.Vector3(f.r[0], 0, f.r[2]).normalize(); };
  const ahead = s => { const f = R.at(s); return new T.Vector3(f.t[0], 0, f.t[2]).normalize(); };
  // which side of the trough at s a world point lies on (+1 right, -1 left)
  const sideTo = (s, x, z) => { const f = R.at(s); return Math.sign((x - f.p[0]) * f.r[0] + (z - f.p[2]) * f.r[2]) || 1; };
  const BRASS = ['#c8963e', '#b8863a', '#d0a048', '#a87a34', '#c08a40', '#b08040'];
  let CUR = null; // (the gear works being built, for the parts that add to its shared families)

  /* ---------- keeping clear of the ride ---------- */
  // points down the middle of the ride (raised to the riders' heads), the fall included: nothing big may stand in them
  let RS = [];
  function samples() { RS = []; for (let s = A.wire2; s < A.bus1 + 30; s += 1.5) { const f = R.at(s); RS.push({ s, p: new T.Vector3(f.p[0], f.p[1] + 1.4, f.p[2]), w: W(s) + 1.2 }); } }
  // a disc (centre c, unit normal n, radius r, thickness th) keeps m clear of the ride
  function discClear(c, n, r, th, m = 2) { for (const q of RS) { const d = q.p.clone().sub(c), dn = d.dot(n); if (Math.abs(dn) > th / 2 + q.w + m) continue; const dp = Math.sqrt(Math.max(0, d.lengthSq() - dn * dn)); if (dp < r + q.w + m) return false; } return true; }
  const ballClear = (c, r, m = 1.5) => RS.every(q => q.p.distanceTo(c) > r + q.w + m);

  /* ---------- parts ---------- */
  // a gear that turns (rim speed about the same for every gear, so neighbours look meshed); yaw for an upright gear,
  // flat: true for one lying down
  function gear(GW, root, c, o) {
    const r = o.r, th = o.th || Math.max(0.3, r * 0.16);
    const g = ARCADE.gear(GW.K, { r, teeth: o.teeth || Math.max(10, Math.round(r * 5.5)), th, spokes: o.spokes != null ? o.spokes : (r > 2 ? 4 + Math.floor(rnd() * 4) : 0), col: o.col || pick(BRASS), dark: o.dark });
    g.position.copy(c);
    if (o.flat) g.rotation.x = -Math.PI / 2; else g.rotation.y = o.yaw || 0;
    g.rotation.z = rnd() * 6.28; g.userData.live = true; root.add(g);
    GW.gears.push({ g, sp: o.sp != null ? o.sp : (o.dir || (rnd() < 0.5 ? -1 : 1)) * (o.rim || 0.9) / r, s: o.s != null ? o.s : null });
    return g;
  }
  // an upright gear whose face looks across the trough at s (its disc runs along the trough beside it)
  const yawAlong = s => { const r = right(s); return Math.atan2(r.x, r.z); };
  // a girder: an I-beam with rivets along it, between two points
  function girder(root, a, b, o = {}) {
    const len = a.distanceTo(b), h = o.h || 0.9, w = o.w || 0.5;
    const g = new T.Group(); g.position.copy(a).lerp(b, 0.5); g.lookAt(b); root.add(g);
    const m = toon(o.col || '#8a6e4a', { map: ARCADE.grimeTex() });
    for (const sy of [-1, 1]) { const fl = mk(new T.BoxGeometry(w, 0.12, len), m, 0.4); fl.position.y = sy * h / 2; g.add(fl); }
    const web = new T.Mesh(new T.BoxGeometry(0.1, h, len), m); g.add(web);
    // rivets along the flanges, one instanced family for all girders
    for (let z = -len / 2 + 0.4; z < len / 2; z += 0.7) for (const sx of [-1, 1]) CUR.rivets.push(on(g, sx * w * 0.32, h / 2 + 0.07, z));
    return g;
  }
  // a truss: two chords and zigzag braces (a walkway on top when o.walk)
  function truss(root, a, b, o = {}) {
    const h = o.h || 2.2, n = Math.max(2, Math.round(a.distanceTo(b) / (h * 1.1)));
    const up = new T.Vector3(0, h, 0), m = toon(o.col || '#8a6a4a', { map: ARCADE.grimeTex() });
    const bar = (p, q, r2 = 0.12) => { const len = p.distanceTo(q); if (len < 0.01) return; const bm = mk(K3D.geo('gw-bar', () => new T.BoxGeometry(1, 1, 1)), m, 0.3); bm.scale.set(r2 * 2, r2 * 2, len); bm.position.copy(p).lerp(q, 0.5); bm.lookAt(q); root.add(bm); };
    bar(a, b, 0.2); bar(a.clone().add(up), b.clone().add(up), 0.2);
    for (let i = 0; i < n; i++) { const p = a.clone().lerp(b, i / n), q = a.clone().lerp(b, (i + 1) / n); bar(i % 2 ? p.clone().add(up) : p, i % 2 ? q : q.clone().add(up)); bar(p, p.clone().add(up)); }
    bar(b, b.clone().add(up));
    if (o.walk) {
      const len = a.distanceTo(b), d = b.clone().sub(a).normalize(), side = new T.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(0.9);
      const deck = mk(new T.BoxGeometry(1.8, 0.1, len), GRATE_M(), 0.3); deck.position.copy(a).lerp(b, 0.5).add(up).add(new T.Vector3(0, 0.08, 0)); deck.lookAt(b.clone().add(up).add(new T.Vector3(0, 0.08, 0))); root.add(deck);
      for (const sd of [-1, 1]) { const ra = a.clone().add(up).addScaledVector(side, sd).add(new T.Vector3(0, 0.9, 0)), rb = b.clone().add(up).addScaledVector(side, sd).add(new T.Vector3(0, 0.9, 0)); bar(ra, rb, 0.04); for (let i = 0; i <= n; i++) { const p = ra.clone().lerp(rb, i / n); bar(p, p.clone().add(new T.Vector3(0, -0.9, 0)), 0.04); } }
    }
  }
  const GRATE_M = () => toon('#ffffff', { map: GRATE(), emissive: '#2a2418', emissiveIntensity: 0.6 });
  const GRATE = () => K3D.paint('gw-grate', 64, 64, (c, w, h) => { c.fillStyle = '#7a6c58'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3026'; for (let y = 2; y < h; y += 8) for (let x = 2; x < w; x += 8) c.fillRect(x, y, 5, 5); c.fillStyle = 'rgba(255,230,180,0.12)'; for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 1); }, { repeat: true });
  // a piston: a cylinder on a base, a rod that pumps (returns the moving rod group)
  function piston(GW, root, p, h, o = {}) {
    const g = new T.Group(); g.position.copy(p); if (o.yaw) g.rotation.y = o.yaw; root.add(g);
    const cyl = mk(new T.CylinderGeometry(o.r || 0.9, o.r || 0.9, h, 18).translate(0, h / 2, 0), toon('#5a5e68', { map: ARCADE.brassTex('#5a5e68', { dark: true }) }), 0.6); g.add(cyl);
    for (const y of [0.3, h * 0.5, h - 0.3]) { const band = mk(new T.CylinderGeometry((o.r || 0.9) + 0.12, (o.r || 0.9) + 0.12, 0.3, 18), toon('#b8863a', { map: ARCADE.brassTex('#b8863a') }), 0.4); band.position.y = y; g.add(band); }
    // a pressure gauge and a steam pipe on its side
    const gg = mk(K3D.geo('gw-gauge', () => new T.CylinderGeometry(0.32, 0.32, 0.14, 14).rotateX(Math.PI / 2)), toon('#e8e4d8'), 0.4); gg.position.set(0, h * 0.72, (o.r || 0.9) + 0.1); g.add(gg);
    const nd = new T.Mesh(K3D.geo('gw-needle', () => new T.BoxGeometry(0.04, 0.24, 0.02).translate(0, 0.1, 0)), toon('#c83a2a')); nd.position.set(0, h * 0.72, (o.r || 0.9) + 0.18); nd.rotation.z = -0.6; g.add(nd);
    const pp = mk(K3D.geo('gw-ppipe', () => new T.CylinderGeometry(0.12, 0.12, 1, 8).translate(0, 0.5, 0)), toon('#c86a30'), 0.3); pp.position.set((o.r || 0.9) + 0.15, 0, 0); pp.scale.y = h * 0.8; g.add(pp);
    const rod = new T.Group(); rod.position.y = h; rod.userData.live = true; g.add(rod);
    const shaft = mk(new T.CylinderGeometry((o.r || 0.9) * 0.35, (o.r || 0.9) * 0.35, h * 0.9, 12).translate(0, h * 0.45 - h * 0.3, 0), toon('#e0e4ec'), 0.4); rod.add(shaft);
    const cap = mk(new T.CylinderGeometry((o.r || 0.9) * 0.9, (o.r || 0.9) * 0.9, 0.4, 16), toon('#c89a48', { map: ARCADE.brassTex('#c89a48') }), 0.5); cap.position.y = h * 0.6; rod.add(cap);
    const pi = { g, rod, h, ph: o.ph || 0, per: o.per || 1.6, top: h * 0.6 + 0.2, nd };
    GW.pistons.push(pi);
    return pi;
  }
  // a belt round two pulleys (centres a, b in a plane with normal n): a strip with ribs that runs
  function belt(GW, root, a, b, ra, rb, n, wid = 1.2) {
    const d = b.clone().sub(a), len0 = d.length(); d.normalize();
    const u = new T.Vector3().crossVectors(n, d).normalize(); // perpendicular in the plane
    const pts = [];
    // round the belt: a's far half, the straight, b's far half, the straight back
    const arc = (c, r, a0, a1) => { for (let k = 0; k <= 16; k++) { const t = a0 + (a1 - a0) * k / 16; pts.push(c.clone().addScaledVector(d, Math.cos(t) * r).addScaledVector(u, Math.sin(t) * r)); } };
    arc(a, ra, Math.PI / 2, Math.PI * 1.5); arc(b, rb, -Math.PI / 2, Math.PI / 2);
    pts.push(pts[0].clone());
    const pos = [], uv = [], idx = []; let acc = 0;
    for (let i = 0; i < pts.length; i++) { if (i) acc += pts[i].distanceTo(pts[i - 1]); for (const sd of [-1, 1]) { const p = pts[i].clone().addScaledVector(n, sd * wid / 2); pos.push(p.x, p.y, p.z); uv.push(sd < 0 ? 0 : 1, acc / 1.2); } if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new T.Mesh(geo, GW.beltM); m.userData.live = true; root.add(m);
    return m;
  }
  // a cage lamp hanging on a chain: a bulb, a little real light where it matters
  function lamp(GW, root, sc, p, o = {}) {
    const g = new T.Group(); g.position.copy(p); root.add(g);
    const chain = new T.Mesh(K3D.geo('gw-chain', () => new T.CylinderGeometry(0.04, 0.04, 1, 4).translate(0, 0.5, 0)), toon('#3a3430')); chain.scale.y = o.drop || 6; g.add(chain);
    const shade = mk(K3D.geo('gw-shade', () => new T.ConeGeometry(0.9, 0.7, 14, 1, true).translate(0, 0.1, 0)), toon('#4a3a2a', { side: T.DoubleSide }), 0.5); g.add(shade);
    sc.B.add(p.x, p.y - 0.25, p.z, '#ffc070', { size: 0.22, speed: 0 });
    sc.G.add(p.x, p.y - 0.4, p.z, 1.6, '#ffb860', 0.3, o.flick ? 0.6 : 0);
    if (o.light !== false) sc.lamps.add(new T.Vector3(p.x, p.y - 1, p.z), '#ffc890', o.k || 2.2, o.dist || 16, { flick: o.flick || 0 });
  }
  // creatures standing about (instanced)
  const crowd = (sc, list) => { for (const [p, o] of list) sc.crit.add(p.x, p.y, p.z, o); };

  /* ---------- the near layer: gears turning beside the trough ---------- */
  function gearWalls(GW, root, sc) {
    // runs of the trough with a wall of gears down each side (the gaps are where the stories stand)
    const runs = [[A.gears + 6, A.gface1 - 6, [1, -1]], [A.gface1 + 30, A.teeth1 - 3, [1, -1]], [A.lever1 + 9, A.gate1 - 4, [1, -1]], [A.gate1 + 8, A.spiral0, [1, -1]],
      [A.spiral0 + 4, A.spiral1 - 2, [1]], [A.ck3 + 3, A.split2b + 2, [1, -1]], [A.lever2 + 7, A.squeeze1 + 3, [1, -1]], [A.ck4 + 4, A.brink2 + 4, [1, -1]]];
    for (const [s0, s1, sides] of runs) for (const sd of sides) {
      let s = s0 + rnd() * 3, prev = 0, plane = 0;
      while (s < s1) {
        const r = 1.6 + rnd() * rnd() * 6.5;
        s += prev ? prev + r - 0.35 : r; if (s > s1) break;
        const th = Math.max(0.3, r * 0.16), lat = sd * (W(s) + 1.9 + th / 2 + plane * (th + 0.15)), yc = -r * (0.15 + rnd() * 0.7);
        const c = at(s, lat, yc), n = right(s);
        const bay = sd > 0 && s > L.sweeper.wake - 22 && s < L.sweeper.wake + 12; // (the Sweeper's bay stands here)
        if (!bay && discClear(c, n, r, th, 0.6)) { gear(GW, root, c, { r, th, yaw: yawAlong(s), dir: plane ? 1 : -1, s, dark: rnd() < 0.3 }); prev = r; plane = 1 - plane; }
        else { prev = 0; s += 2; }
        // now and then a hard-hat creature stands on a gear's top or by its hub, or an oil can waits on the rim
        if (rnd() < 0.18) { const p = at(s, sd * (W(s) + 1.0), 0.9); sc.crit.add(p.x, p.y - 0.9, p.z, { kind: 4, act: pick(['work', 'idle', 'wave', 'work']), yaw: yawAlong(s) + (sd > 0 ? -Math.PI / 2 : Math.PI / 2), s: 1.0 }); }
      }
    }
  }

  /* ---------- the middle layer: big gears, axles, belts, girders, pistons ---------- */
  function middle(GW, root, sc) {
    // big gears either side, now upright along the trough, now turned to show their faces to the riders
    for (let s = A.gears + 8; s < A.brink2; s += 14 + rnd() * 10) {
      if (s > A.spiral0 - 6 && s < A.spiral1 + 4) continue; // (the spiral has its own)
      for (const sd of [1, -1]) {
        if (rnd() < 0.25) continue;
        const r = 7 + rnd() * 14, th = 0.8 + r * 0.06, lat = sd * (W(s) + 14 + rnd() * 24 + r * 0.3), yc = -6 + (rnd() - 0.6) * 24;
        const yaw = yawAlong(s) + (rnd() - 0.5) * 1.0, c = at(s, lat, yc), n = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
        if (!discClear(c, n, r, th, 3)) continue;
        if (sd > 0 && Math.abs(s - L.sweeper.wake) < 24 + r) continue; // (the Sweeper's bay)
        const g = gear(GW, root, c, { r, th, yaw, rim: 1.4, dark: rnd() < 0.4, spokes: 5 + Math.floor(rnd() * 4) });
        // its axle and bearing block on a girder post down into the dark
        const ax = c.clone().addScaledVector(n, th * 0.5 + 1.2);
        const shaft = mk(new T.CylinderGeometry(r * 0.08, r * 0.08, th + 3, 12).rotateX(Math.PI / 2), toon('#7a7a84', { map: ARCADE.brassTex('#7a7a84') }), 0.5); shaft.position.copy(c); shaft.rotation.y = yaw; root.add(shaft);
        const blk = mk(new T.BoxGeometry(r * 0.35, r * 0.3, 1.2), toon('#3a3640', { map: ARCADE.grimeTex() }), 0.5); blk.position.copy(ax); blk.rotation.y = yaw; root.add(blk);
        if (yc > -r) { const post = mk(new T.BoxGeometry(0.8, 1, 0.8).translate(0, -0.5, 0), toon('#4a3e34', { map: ARCADE.grimeTex() }), 0.4); post.position.copy(ax).add(new T.Vector3(0, -r * 0.15, 0)); post.scale.y = 60; root.add(post); }
        // a pinion meshing at its rim, turning the other way, faster
        if (rnd() < 0.6) { const pr = 2 + rnd() * 3, a2 = rnd() * 6.28, pc = c.clone().add(new T.Vector3(Math.cos(a2) * (r + pr - 0.5), Math.sin(a2) * (r + pr - 0.5), 0).applyAxisAngle(new T.Vector3(0, 1, 0), yaw)).addScaledVector(n, th * 0.9); if (discClear(pc, n, pr, 0.6, 2)) gear(GW, root, pc, { r: pr, yaw, rim: 1.4, dir: -Math.sign(GW.gears[GW.gears.length - 1].sp) }); }
        // amber lamps on the bearing blocks
        sc.B.add(ax.x, ax.y + r * 0.2, ax.z, '#ffb050', { size: 0.18, speed: 0 });
        if (rnd() < 0.5) sc.crit.add(ax.x, ax.y + r * 0.15, ax.z, { kind: 4, act: pick(['work', 'idle', 'sit']), yaw: yaw, s: 1.2 });
        g.userData.big = true;
      }
    }
    // gears lying flat overhead, their undersides turning above the riders
    const swRun = s => s > L.sweeper.wake - 6 && s < A.city + 10; // (the Sweeper's rail runs over the middle here)
    for (let s = A.gears + 20; s < A.brink2; s += 30 + rnd() * 20) {
      if (s > A.spiral0 - 4 && s < A.spiral1 + 4) continue;
      if (swRun(s)) continue;
      const r = 4 + rnd() * 7, c = at(s, (rnd() - 0.5) * 10, 9 + rnd() * 6);
      if (!discClear(c, new T.Vector3(0, 1, 0), r, 0.8, 2)) continue;
      gear(GW, root, c, { r, th: 0.7, flat: true, rim: 1.2 });
      const ax = mk(new T.CylinderGeometry(0.4, 0.4, 30, 10).translate(0, 15, 0), toon('#7a7a84'), 0.4); ax.position.copy(c); root.add(ax);
    }
    // girders across the trough with walkways, creatures in hard hats on them
    for (let s = A.gears + 14; s < A.brink2 - 4; s += 26 + rnd() * 12) {
      if (s > A.spiral0 - 2 && s < A.spiral1 + 2) continue;
      if (swRun(s)) continue;
      const h = 8 + rnd() * 3, lw = W(s) + 9;
      const a = at(s, -lw, h), b = at(s, lw, h);
      if (!ballClear(a.clone().lerp(b, 0.5), 0.5, 3)) continue;
      truss(root, a, b, { h: 1.6, walk: true });
      // its legs down into the dark
      for (const p of [a, b]) { const leg = mk(new T.BoxGeometry(0.7, 1, 0.7).translate(0, -0.5, 0), toon('#4a3e34', { map: ARCADE.grimeTex() }), 0.4); leg.position.copy(p); leg.scale.y = 50; root.add(leg); }
      const top = a.clone().lerp(b, 0.5).add(new T.Vector3(0, 1.75, 0)), d = b.clone().sub(a).normalize();
      for (let k = 0; k < 2 + rnd() * 3; k++) { const p = a.clone().lerp(b, 0.15 + rnd() * 0.7).add(new T.Vector3(0, 1.75, 0)); sc.crit.add(p.x, p.y, p.z, { kind: pick([4, 4, 0, 1]), act: pick(['work', 'walk', 'wave', 'cheer', 'idle']), yaw: Math.atan2(d.x, d.z) + (rnd() < 0.5 ? Math.PI / 2 : -Math.PI / 2), s: 1.1 }); }
      lamp(GW, root, sc, top.clone().add(new T.Vector3(0, -1.9, 0)).addScaledVector(d, (rnd() - 0.5) * 6), { drop: 0.1, light: rnd() < 0.5, flick: rnd() < 0.15 ? 1 : 0 });
    }
    // pistons in rows by the trough (the piston hall), each a beat apart
    {
      const s0 = A.gate1 + 10;
      for (let k = 0; k < 7; k++) { const s = s0 + k * 3.2, sd = sideTo(s, -28, -266) * -1; const p = at(s, sd * (W(s) + 5.2), -8.5); piston(GW, root, p, 6 + (k % 3), { ph: k * 0.45, per: 1.8 }); }
      for (let k = 0; k < 5; k++) { const s = A.ck4 + 4 + k * 3.4, sd = 1; const p = at(s, sd * (W(s) + 5), -7.5); piston(GW, root, p, 5.5, { ph: k * 0.5, per: 1.5 }); const p2 = at(s, -sd * (W(s) + 5), -7.5); piston(GW, root, p2, 5.5, { ph: k * 0.5 + 0.75, per: 1.5 }); }
    }
    // belts: pulleys either side and a wide rubber belt running between them, over the trough
    {
      const tex = K3D.paint('gw-belt', 32, 64, (c, w, h) => { c.fillStyle = '#2a2624'; c.fillRect(0, 0, w, h); c.fillStyle = '#3e3834'; for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 3); c.fillStyle = '#c8b070'; c.fillRect(0, 0, 2, h); c.fillRect(w - 2, 0, 2, h); }, { repeat: true });
      GW.beltTex = tex.clone(); GW.beltTex.needsUpdate = true; GW.beltTex.wrapS = GW.beltTex.wrapT = T.RepeatWrapping;
      GW.beltM = K3D.toon('#ffffff', { map: GW.beltTex, side: T.DoubleSide });
      for (const s of [A.gface1 + 20, A.split2a + 8, A.bugs1 + 6]) {
        const lw = W(s) + 6, a = at(s, -lw, 6.5), b = at(s, lw, 14), n = ahead(s);
        const ra = 2.6, rb = 1.6;
        const ga = gear(GW, root, a, { r: ra, th: 1.4, yaw: Math.atan2(n.x, n.z), spokes: 6, sp: -0.9 }), gb = gear(GW, root, b, { r: rb, th: 1.4, yaw: Math.atan2(n.x, n.z), spokes: 4, sp: -0.9 * ra / rb });
        ga.userData.pulley = gb.userData.pulley = true;
        belt(GW, root, a, b, ra + 0.1, rb + 0.1, n, 1.2);
        // (it crosses over the trough no lower than 8 m above the floor: above the camera, like the girders)
      }
    }
    // relay banks on panels: armatures that click, a red LED each
    for (const s of [A.gears + 12, A.ck2 + 6, A.ck3 + 8, A.squeeze1 - 6]) {
      const sd = -sideTo(s, -28, -266), p = at(s, sd * (W(s) + 6.5), 0.2), g = new T.Group(); g.position.copy(p); g.rotation.y = yawAlong(s) + (sd > 0 ? Math.PI : 0); g.scale.setScalar(0.75); root.add(g);
      const panel = mk(new T.BoxGeometry(5, 3.2, 0.3), toon('#2a3a2c', { map: ARCADE.pcbTex({ col: '#1f4a2c', seed: 3 }) }), 0.6); panel.position.y = 1.6; g.add(panel);
      for (let k = 0; k < 4; k++) {
        const box = mk(K3D.geo('gw-relay', () => new T.BoxGeometry(0.9, 1.1, 0.8)), toon('#d8d0b8', { transparent: false }), 0.4); box.position.set(-1.8 + k * 1.2, 1.7, 0.55); g.add(box);
        const arm = new T.Group(); arm.position.set(-1.8 + k * 1.2, 2.3, 0.55); arm.userData.live = true; g.add(arm);
        const blade = new T.Mesh(K3D.geo('gw-blade', () => new T.BoxGeometry(0.7, 0.08, 0.5).translate(0.3, 0, 0)), toon('#c87a3a')); arm.add(blade);
        GW.relays.push({ arm, next: rnd() * 3, up: false });
        const led = on(g, -1.8 + k * 1.2, 0.8, 0.2); sc.B.add(led.x, led.y, led.z, '#ff4a3a', { size: 0.08, speed: 1 + rnd() * 3, phase: rnd() * 9, blink: true });
      }
      const tag = ARCADE.decal(GW.K, 'note', 1.4, 1.0, { seed: Math.floor(s) }); tag.position.set(2.0, 0.6, 0.17); g.add(tag);
    }
  }

  /* ---------- the far layer: the master gear, the spindle, deep gears, the joystick from below ---------- */
  function landmarks(GW, root, sc) {
    // THE MASTER GEAR: upright beside the spiral, its face looking across at the riders as they circle; seen first
    // from the fall. Nine spokes, a hub of bolts, a brass nameplate, a pinion turning on its top
    {
      const c = new T.Vector3(16, -150, -236), r = 42, th = 5, n = new T.Vector3(1, 0, 0);
      if (!discClear(c, n, r, th, 1)) GW.warn.push('master gear in the way');
      const mg = gear(GW, root, c, { r, th, teeth: 132, spokes: 9, yaw: Math.PI / 2, sp: 0.045, col: '#c08a3a' });
      GW.master = mg;
      // the hub: a ring of big bolts and a nameplate, on the gear so they turn with it
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, b = mk(K3D.geo('gw-bolt', () => new T.CylinderGeometry(0.9, 0.9, 1.2, 6).rotateX(Math.PI / 2)), toon('#5a5560'), 0.5); b.position.set(Math.cos(a) * 11, Math.sin(a) * 11, th / 2 + 0.5); mg.add(b); }
      const plate = new T.Mesh(new T.PlaneGeometry(14, 3.6), toon('#ffffff', { map: K3D.paint('gw-masterplate', 512, 128, (cv, w, h) => { cv.fillStyle = '#b88a3a'; cv.fillRect(0, 0, w, h); cv.strokeStyle = '#5a3a1a'; cv.lineWidth = 6; cv.strokeRect(8, 8, w - 16, h - 16); cv.fillStyle = '#3a2410'; cv.font = 'bold 54px monospace'; cv.textAlign = 'center'; cv.textBaseline = 'middle'; cv.fillText('MASTER DRIVE  43', w / 2, h / 2 - 6); cv.font = '22px monospace'; cv.fillText('ARCADEMADE WORKS  ·  OIL WEEKLY', w / 2, h / 2 + 34); }) }));
      plate.position.set(0, -17, th / 2 + 0.05); mg.add(plate);
      const plate2 = plate.clone(); plate2.rotation.y = Math.PI; plate2.position.z = -th / 2 - 0.05; mg.add(plate2);
      // its axle on a great bearing, a girder tower holding it, and the pinion on top
      const shaft = mk(new T.CylinderGeometry(4, 4, 30, 24).rotateZ(Math.PI / 2), toon('#7a7a84', { map: ARCADE.brassTex('#7a7a84') }), 0.8); shaft.position.copy(c).add(new T.Vector3(14, 0, 0)); root.add(shaft);
      const brg = mk(new T.BoxGeometry(6, 14, 14), toon('#3a3640', { map: ARCADE.grimeTex() }), 0.8); brg.position.copy(c).add(new T.Vector3(26, 0, 0)); root.add(brg);
      const tower = mk(new T.BoxGeometry(5, 1, 10).translate(0, -0.5, 0), toon('#4a3e34', { map: ARCADE.grimeTex() }), 0.6); tower.position.copy(brg.position).add(new T.Vector3(0, -7, 0)); tower.scale.y = 70; root.add(tower);
      for (const sz of [-1, 1]) truss(root, brg.position.clone().add(new T.Vector3(0, 7, sz * 6)), brg.position.clone().add(new T.Vector3(40, 30, sz * 26)), { h: 2 });
      const pin = gear(GW, root, c.clone().add(new T.Vector3(-th - 0.4, r + 9 - 1.2, 0)), { r: 9, th: 2.4, teeth: 30, spokes: 5, yaw: Math.PI / 2, sp: -0.045 * r / 9 });
      // warm lamps round the hub (still: the hub's boss turns under them) and a soft amber light on its face
      sc.B.ring([c.x - th / 2 - 0.8, c.y, c.z], 6, 18, '#ffc070', { size: 0.2, speed: 1.2, step: 0.3 }, 'x');
      sc.G.add(c.x - 6, c.y, c.z, 40, '#ffb050', 0.05, 0);
      sc.lamps.add(new T.Vector3(c.x - 14, c.y + 8, c.z), '#ffc080', 2.6, 40);
      // a ladder up its tower and creatures on the gear's top edge, riding the teeth round
      for (let k = 0; k < 4; k++) { const a = LIFE.actor({ kind: pick(['worker', 'blip', 'worker']), col: pick(['#ffb050', '#5aff8a', '#4ae8ff']), col2: '#ffffff', hat: 'hard', s: 1.6 }); const an = 1.2 + k * 0.5; a.position.set(Math.cos(an) * (r - 1.5), Math.sin(an) * (r - 1.5), -th / 2 - 0.2); a.rotation.y = Math.PI; a.rotation.z = an - Math.PI / 2; mg.add(a); GW.actors.push([a, 'hang', k]); }
    }
    // THE SPINDLE inside the spiral: a vertical shaft, a crown gear, the wedding gear (story 6), the oiling crew (7)
    {
      const cx = -28.5, cz = -266.5;
      const shaft = mk(new T.CylinderGeometry(2.0, 2.0, 120, 24).translate(0, -60, 0), toon('#8a8e98', { map: ARCADE.brassTex('#8a8e98') }), 0.8); shaft.position.set(cx, -96, cz); shaft.userData.live = true; root.add(shaft); GW.spindle = shaft;
      for (const y of [-112, -150, -176]) { const col = mk(new T.CylinderGeometry(3.2, 3.2, 1.6, 20), toon('#5a5560'), 0.6); col.position.set(cx, y, cz); root.add(col); }
      const crown = gear(GW, root, new T.Vector3(cx, -163, cz), { r: 12, th: 1.6, teeth: 60, flat: true, spokes: 6, sp: 0.12, col: '#b8863a' });
      // 6 THE WEDDING ON A GEAR: a slow gear lying flat at the riders' height; an arch of flowers, a bride and groom,
      // guests round the edge throwing confetti; it turns, so they come round to face the riders now and then
      const wg = gear(GW, root, new T.Vector3(cx, -140.5, cz), { r: 9, th: 0.9, teeth: 46, flat: true, spokes: 0, sp: 0.1, col: '#d0a048' });
      // (the gear's local frame: x and y across its face, +z up out of it)
      const deck = new T.Mesh(new T.CircleGeometry(7.6, 40), toon('#c8a8c8', { map: K3D.paint('gw-carpet', 128, 128, (cv, w, h) => { cv.fillStyle = '#8a3a5a'; cv.fillRect(0, 0, w, h); cv.fillStyle = '#c85a7a'; for (let i = 0; i < 6; i++) { cv.beginPath(); cv.arc(64, 64, 60 - i * 10, 0, 7); cv.strokeStyle = i % 2 ? '#e8b8c8' : '#a84a6a'; cv.lineWidth = 3; cv.stroke(); } cv.fillStyle = '#f0d8e0'; cv.fillRect(58, 0, 12, 128); }) }));
      deck.position.z = 0.5; wg.add(deck);
      const archM = toon('#f0e8f0'), flM = [toon('#ff8ab8'), toon('#ffe24a'), toon('#ffffff'), toon('#8affb8')];
      const arch = mk(new T.TorusGeometry(2.4, 0.16, 8, 24, Math.PI), archM, 0.5); arch.rotation.x = Math.PI / 2; arch.position.set(0, -3, 0.5); wg.add(arch);
      for (let k = 0; k < 14; k++) { const a = k / 13 * Math.PI, fl = new T.Mesh(K3D.geo('gw-flower', () => new T.IcosahedronGeometry(0.28, 0)), flM[k % 4]); fl.position.set(Math.cos(a) * 2.4, -3, 0.5 + Math.sin(a) * 2.4); wg.add(fl); }
      const bride = LIFE.actor({ kind: 'blip', col: '#ffffff', col2: '#ffe0f0', s: 1.5 }), groom = LIFE.actor({ kind: 'stack', col: '#4a4a5a', col2: '#ffffff', s: 1.5 });
      // a veil and a top hat (boxes on their bodies)
      { const vb = bride.userData.body, veil = new T.Mesh(K3D.geo('al-box', () => new T.BoxGeometry(1, 1, 1)), K3D.flat(hot('#ffffff', 0.9), { transparent: true, opacity: 0.7 })); veil.scale.set(0.9, 0.9, 0.08); veil.position.set(0, 0.8, -0.38); vb.add(veil);
        const gb = groom.userData.body, hat = mk(K3D.geo('al-box', () => new T.BoxGeometry(1, 1, 1)), toon('#1a1a22'), 0.4); hat.scale.set(0.5, 0.5, 0.5); hat.position.set(0, 1.45, 0); gb.add(hat); const brim = new T.Mesh(K3D.geo('al-box', () => new T.BoxGeometry(1, 1, 1)), toon('#1a1a22')); brim.scale.set(0.8, 0.06, 0.8); brim.position.set(0, 1.2, 0); gb.add(brim); }
      for (const [a, x] of [[bride, -0.7], [groom, 0.7]]) { a.position.set(x, -3, 0.55); a.rotation.x = Math.PI / 2; wg.add(a); }
      GW.actors.push([bride, 'idle', 0], [groom, 'idle', 1]);
      const guests = [];
      for (let k = 0; k < 10; k++) { const an = -0.3 + k / 9 * (Math.PI + 0.6), g2 = LIFE.actor({ kind: pick(['blip', 'stack', 'floaty', 'blip']), col: pick(ARCADE.NEON), col2: pick(ARCADE.NEON), hat: pick([null, 'bow', 'cap', 'antenna']), s: 1.2 }); g2.position.set(Math.cos(an + Math.PI) * 5.6, Math.sin(an + Math.PI) * 5.6 + 1, 0.55); g2.rotation.x = Math.PI / 2; g2.rotation.y = -(an + Math.PI) + Math.PI / 2; wg.add(g2); guests.push(g2); GW.actors.push([g2, k % 3 ? 'cheer' : 'wave', k]); }
      // confetti: little flakes rising and falling over the gear, in the gear's frame
      const cf = new T.InstancedMesh(K3D.geo('gw-conf', () => new T.PlaneGeometry(0.18, 0.12)), K3D.flat(hot('#ffffff', 1), { side: T.DoubleSide }), 90);
      const cc = new T.Color(); for (let i = 0; i < 90; i++) cf.setColorAt(i, cc.set(pick(['#ff8ab8', '#ffe24a', '#8ae8ff', '#ffffff', '#b8ff8a'])));
      cf.userData.live = true; cf.frustumCulled = false; wg.add(cf); GW.confetti = { m: cf, seeds: Array.from({ length: 90 }, () => [rnd() * 6 - 3, rnd() * 6 - 5, rnd() * 3, rnd() * 6]) };
      sc.lamps.add(new T.Vector3(cx, -134, cz), '#ffd0e0', 2.0, 16);
      sc.B.ring([cx, -139.3, cz], 8.8, 40, ['#ffe0f0', '#ffd27a'], { size: 0.1, speed: 2.4, step: 0.5 });
      // 7 THE OILING CREW: a cage ladder up the spindle, a platform, a creature with a long-spouted oil can, a drip
      const plat = mk(new T.CylinderGeometry(4.4, 4.4, 0.3, 24, 1, false), GRATE_M(), 0.4); plat.position.set(cx, -120, cz); root.add(plat);
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, post = new T.Mesh(K3D.geo('gw-rail', () => new T.CylinderGeometry(0.05, 0.05, 1, 4).translate(0, 0.5, 0)), toon('#c8b070')); post.position.set(cx + Math.cos(a) * 4.2, -120, cz + Math.sin(a) * 4.2); root.add(post); }
      const rail = mk(new T.TorusGeometry(4.2, 0.06, 4, 32).rotateX(Math.PI / 2), toon('#c8b070'), 0.2); rail.position.set(cx, -119, cz); root.add(rail);
      const lad = ladderG(18); lad.position.set(cx + 2.4, -138, cz); lad.rotation.y = Math.PI / 2; root.add(lad);
      const oiler = LIFE.actor({ kind: 'worker', col: '#ffb050', col2: '#ffffff', hat: 'hard', s: 1.3 }); oiler.position.set(cx + 2.6, -119.85, cz + 1.4); oiler.rotation.y = -2.2; root.add(oiler); GW.actors.push([oiler, 'work', 0]);
      const can = mk(new T.CylinderGeometry(0.35, 0.45, 0.7, 12), toon('#c83a2a'), 0.4); can.position.set(cx + 2.0, -119.2, cz + 1.0); can.rotation.z = 0.9; root.add(can);
      const spout = new T.Mesh(new T.CylinderGeometry(0.04, 0.06, 1.4, 6), toon('#c8ccd4')); spout.position.set(cx + 1.5, -119.0, cz + 0.7); spout.rotation.z = 1.6; root.add(spout);
      const helper = LIFE.actor({ kind: 'worker', col: '#5aff8a', col2: '#ffffff', hat: 'hard', s: 1.3 }); helper.position.set(cx - 2.8, -119.85, cz - 1.8); helper.rotation.y = 0.8; root.add(helper); GW.actors.push([helper, 'idle', 3]);
      GW.drip = { m: new T.Mesh(K3D.geo('gw-drip', () => new T.SphereGeometry(0.14, 8, 6)), K3D.flat(hot('#ffd890', 1.3))), x: cx + 1.0, z: cz + 0.3, y0: -119.6 }; GW.drip.m.userData.live = true; root.add(GW.drip.m);
      lamp(GW, root, sc, new T.Vector3(cx, -114, cz + 3), { drop: 2, k: 1.8, dist: 12 });
      sc.G.add(cx, -165, cz, 24, '#ffb050', 0.05, 0);
    }
    // deep gears far down in the amber haze, and far off toward the back wall: the works go on and on
    for (let k = 0; k < 26; k++) {
      const c = new T.Vector3(-110 + rnd() * 290, -150 - rnd() * 60, -420 + rnd() * 330), r = 8 + rnd() * 26, yaw = rnd() * 3.14;
      if (c.z > -100 && c.x < 60) continue;
      if (!discClear(c, new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), r, 2, 6)) continue;
      gear(GW, root, c, { r, th: 1.2 + r * 0.05, yaw, rim: 1.6, dark: true, spokes: 5 + Math.floor(rnd() * 4) });
      sc.G.add(c.x, c.y, c.z, r * 1.2, pick(['#ff9a40', '#ffb050', '#ffc070']), 0.03, 0);
    }
    // THE JOYSTICK from below (story 8): the control panel's underside overhead, the joystick's shaft hanging out of
    // it, rocking as if someone is playing; its four microswitches click; three buttons' plungers press now and then
    {
      const s = A.split2a + 18, base = at(s, sideTo(s, 16, -236) * 13, 13);
      const panel = mk(new T.BoxGeometry(34, 1.6, 26), toon('#ffffff', { map: ARCADE.pcbTex({ col: '#2a3a30', seed: 11 }) }), 1); panel.position.copy(base).add(new T.Vector3(0, 12, 0)); root.add(panel);
      for (const [dx, dz] of [[-16, -12], [16, -12], [-16, 12], [16, 12]]) { const st2 = mk(K3D.geo('gw-stand', () => new T.CylinderGeometry(0.3, 0.3, 1, 8).translate(0, 0.5, 0)), toon('#8a8e98'), 0.3); st2.position.copy(panel.position).add(new T.Vector3(dx, 0.8, dz)); st2.scale.y = 40; root.add(st2); }
      for (let k = 0; k < 10; k++) { const p = panel.position.clone().add(new T.Vector3(-15 + k * 3.3, -1.0, (rnd() - 0.5) * 20)); sc.B.add(p.x, p.y, p.z, '#ffb050', { size: 0.12, speed: 0 }); }
      const joy = new T.Group(); joy.position.copy(base).add(new T.Vector3(0, 11, 0)); joy.userData.live = true; root.add(joy);
      const ball = mk(new T.SphereGeometry(2.4, 20, 14), toon('#3a3a44'), 0.8); joy.add(ball);
      const rod = mk(new T.CylinderGeometry(0.8, 0.8, 16, 14).translate(0, -8, 0), toon('#c8ccd4', { map: ARCADE.brassTex('#c8ccd4') }), 0.7); joy.add(rod);
      const act = mk(new T.BoxGeometry(4.2, 0.8, 4.2), toon('#e8e0c8'), 0.6); act.position.y = -12; joy.add(act);
      const springs = [];
      for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + 0.785, sp = mk(new T.TorusGeometry(0.6, 0.12, 6, 14), toon('#c8ccd4'), 0.3); const coil = new T.Group(); for (let i = 0; i < 6; i++) { const ring = sp.clone(); ring.position.y = -i * 0.5; ring.rotation.x = Math.PI / 2; coil.add(ring); } coil.position.set(Math.cos(a) * 3.2, -3, Math.sin(a) * 3.2); joy.add(coil); springs.push(coil); }
      // the microswitches round it on the panel (fixed) with their little levers
      const sw = [];
      for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283, p = base.clone().add(new T.Vector3(Math.cos(a) * 6.5, 6.5, Math.sin(a) * 6.5)); const box = mk(new T.BoxGeometry(2.2, 2.6, 1.4), toon('#1a1a22'), 0.5); box.position.copy(p); box.rotation.y = -a; root.add(box); const led = p.clone().add(new T.Vector3(0, -1.4, 0)); sw.push({ a, led: sc.G.add(led.x, led.y, led.z, 1.0, '#ff4a3a', 0.01, 0), p: led }); }
      // three buttons' undersides: a housing, a spring, a plunger that presses down; a lamp in each
      const btns = [];
      for (let k = 0; k < 3; k++) { const p = base.clone().add(new T.Vector3(16 + k * 7, 10.5, -6 + k * 3)); const hs = mk(new T.CylinderGeometry(2.2, 2.2, 3, 20).translate(0, -1.5, 0), toon(pick(['#d83a2a', '#2a8ad8', '#e8c83a'])), 0.6); hs.position.copy(p); root.add(hs); const pl = new T.Group(); pl.position.copy(p).add(new T.Vector3(0, -3, 0)); pl.userData.live = true; root.add(pl); const plg = mk(new T.CylinderGeometry(0.6, 0.6, 2, 12).translate(0, -1, 0), toon('#e8e4d8'), 0.4); pl.add(plg); btns.push({ pl, y0: pl.position.y, ph: k * 1.7 }); }
      // creatures hanging on its springs, swinging as it rocks
      const swingers = [];
      for (let k = 0; k < 3; k++) { const a2 = LIFE.actor({ kind: pick(['blip', 'floaty', 'stack']), col: pick(ARCADE.NEON), col2: '#ffffff', s: 1.4 }); a2.position.set(Math.cos(k * 2.1) * 3.2, -7.2, Math.sin(k * 2.1) * 3.2); joy.add(a2); swingers.push(a2); GW.actors.push([a2, 'hang', k]); }
      const tag = ARCADE.decal(GW.K, 'sticker', 3, 1.8, { seed: 43, text: 'P1 STICK' }); tag.position.copy(base).add(new T.Vector3(-8, 10.9, 4)); tag.rotation.x = Math.PI / 2; root.add(tag);
      GW.joy = { joy, sw, btns };
      sc.lamps.add(base.clone().add(new T.Vector3(0, 2, 0)), '#ffd8a8', 2.0, 24);
      if (!ballClear(base.clone().add(new T.Vector3(0, -2, 0)), 3, 1)) GW.warn.push('joystick low over the trough');
    }
  }
  function ladderG(h) {
    const g = new T.Group(), m = toon('#c8a060');
    for (const sx of [-1, 1]) { const r = mk(K3D.geo('gw-lrail|' + h, () => new T.BoxGeometry(0.1, h, 0.1).translate(0, h / 2, 0)), m, 0.4); r.position.x = sx * 0.4; g.add(r); }
    for (let y = 0.4; y < h; y += 0.5) { const r = new T.Mesh(K3D.geo('gw-rung', () => new T.BoxGeometry(0.8, 0.07, 0.07)), m); r.position.y = y; g.add(r); }
    for (let y = 1.5; y < h; y += 1.6) { const hoop = new T.Mesh(K3D.geo('gw-hoop', () => new T.TorusGeometry(0.7, 0.04, 4, 16, Math.PI).rotateZ(Math.PI)), m); hoop.position.set(0, y, 0.0); hoop.rotation.x = Math.PI / 2; g.add(hoop); }
    return g;
  }

  /* ---------- the stories by the trough ---------- */
  function stories(GW, root, sc) {
    const U = GW.ups;
    const deck = (s, sd, w, d, y = 0.9) => { const p = at(s, sd * (W(s) + 1.4 + w / 2), y), g = new T.Group(); g.position.copy(p); g.rotation.y = yawAlong(s); root.add(g); const pl = mk(new T.BoxGeometry(w, 0.3, d), GRATE_M(), 0.4); g.add(pl); const leg = mk(new T.BoxGeometry(0.6, 1, 0.6).translate(0, -0.5, 0), toon('#4a3e34'), 0.3); leg.scale.y = 40; leg.position.y = -0.15; g.add(leg); return g; };
    const outSide = s => -sideTo(s, -28, -266);

    // 1 THE TICKET REEL by the landing: a drum of tickets unspooling in a long loop down into the dark
    {
      const s = A.gears + 24, sd = outSide(s), p = at(s, sd * (W(s) + 16), 4);
      const g = new T.Group(); g.position.copy(p); g.rotation.y = yawAlong(s); root.add(g);
      const drum = new T.Group(); drum.userData.live = true; g.add(drum);
      const core = mk(new T.CylinderGeometry(3.6, 3.6, 3.2, 40).rotateX(Math.PI / 2), toon('#ffffff', { map: K3D.paint('gw-roll', 256, 32, (cv, w, h) => { cv.fillStyle = '#f0a8c0'; cv.fillRect(0, 0, w, h); cv.fillStyle = '#c87898'; for (let x = 0; x < w; x += 16) cv.fillRect(x, 0, 1, h); }) }), 0.8); drum.add(core);
      for (const sz of [-1, 1]) { const fl = mk(new T.CylinderGeometry(5.0, 5.0, 0.3, 40).rotateX(Math.PI / 2), toon('#d8a850', { map: ARCADE.brassTex('#d8a850') }), 0.6); fl.position.z = sz * 1.75; drum.add(fl);
        for (let k = 0; k < 6; k++) { const sp = mk(K3D.geo('gw-rspk', () => new T.BoxGeometry(0.35, 4.6, 0.2)), toon('#8a6a2a'), 0.3); sp.position.z = sz * 1.95; sp.rotation.z = k / 6 * Math.PI; drum.add(sp); }
        const hb = mk(K3D.geo('gw-rhub', () => new T.CylinderGeometry(0.9, 0.9, 0.5, 16).rotateX(Math.PI / 2)), toon('#5a5560'), 0.4); hb.position.z = sz * 2.0; drum.add(hb); }
      const rl = new T.Mesh(new T.PlaneGeometry(3.4, 1.0), toon('#ffffff', { map: K3D.paint('gw-reellab', 256, 76, (cv, w, h) => { cv.fillStyle = '#f0e0b0'; cv.fillRect(0, 0, w, h); cv.fillStyle = '#7a2a4a'; cv.font = 'bold 40px monospace'; cv.textAlign = 'center'; cv.textBaseline = 'middle'; cv.fillText('PRIZE TICKETS', w / 2, h / 2); }) })); rl.position.set(0, -5.6, 1.9); g.add(rl);
      const stand = mk(new T.BoxGeometry(1, 12, 5).translate(0, -6, 0), toon('#b8863a', { map: ARCADE.brassTex('#b8863a'), emissive: '#3a2810', emissiveIntensity: 0.5 }), 0.5); stand.position.z = -2.2; g.add(stand);
      // the ribbon: tickets in a long loop from the drum's top down into the dark and back up out of sight
      const pts = [new T.Vector3(0, 5, 0), new T.Vector3(-4, 4, 0.2), new T.Vector3(-7, -2, 0.4), new T.Vector3(-6, -12, 0.6), new T.Vector3(-1, -22, 0.4), new T.Vector3(5, -26, 0), new T.Vector3(10, -20, -0.4), new T.Vector3(12, -10, -0.6), new T.Vector3(14, 2, -0.6)];
      const cv = new T.CatmullRomCurve3(pts), N = 120, pos = [], uv = [], idx = [];
      let acc = 0; for (let i = 0; i <= N; i++) { const q = cv.getPointAt(i / N); if (i) acc += q.distanceTo(cv.getPointAt((i - 1) / N)); for (const sz of [-1, 1]) { pos.push(q.x, q.y, q.z + sz * 1.4); uv.push(sz < 0 ? 0 : 1, acc / 2.6); } if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const tt = K3D.paint('gw-tickets', 128, 128, (c2, w, h) => { c2.fillStyle = '#f4b0c8'; c2.fillRect(0, 0, w, h); c2.fillStyle = '#c86a90'; c2.fillRect(0, h - 4, w, 4); for (let x = 6; x < w; x += 12) c2.fillRect(x, h - 8, 4, 4); c2.fillStyle = '#7a2a4a'; c2.font = 'bold 30px monospace'; c2.textAlign = 'center'; c2.fillText('TICKET', w / 2, 52); c2.font = 'bold 22px monospace'; c2.fillText('ADMIT ONE', w / 2, 86); }, { repeat: true }).clone();
      tt.needsUpdate = true; tt.wrapS = tt.wrapT = T.RepeatWrapping; GW.ticketTex = tt;
      const rib = new T.Mesh(geo, K3D.toon('#ffffff', { map: tt, side: T.DoubleSide })); rib.userData.live = true; g.add(rib);
      // a creature riding the ribbon down like a slide, one tearing tickets at the top
      const rider = LIFE.actor({ kind: 'blip', col: '#5aff8a', col2: '#ffe24a', s: 1.4 }); g.add(rider);
      const tearer = LIFE.actor({ kind: 'worker', col: '#ffb050', col2: '#ffffff', hat: 'hard', s: 1.4 }); tearer.position.set(1.6, 5.6, 0); tearer.rotation.y = -Math.PI / 2; g.add(tearer);
      lamp(GW, root, sc, on(g, 0, 10, 0), { drop: 3, k: 2.2, dist: 16 });
      U.push((t, st, dt) => { drum.rotation.z -= dt * 0.6; tt.offset.y = (tt.offset.y + dt * 0.35) % 1; const u = (t * 0.07) % 1, q = cv.getPointAt(Math.min(0.62, u)); rider.position.set(q.x, q.y + 0.1, 0); rider.rotation.y = Math.PI / 2; LIFE.pose(rider, u < 0.62 ? 'slide' : 'cheer', t); LIFE.pose(tearer, 'work', t); });
    }
    // 2 THE OIL-PUDDLE FISHER on a deck by the trough
    {
      const s = A.ck2 + 6, sd = outSide(s), g = deck(s, sd, 6, 5);
      const puddle = new T.Mesh(new T.CircleGeometry(1.6, 24).rotateX(-Math.PI / 2), K3D.toon('#1a140e', { emissive: '#3a2a10', emissiveIntensity: 0.4 })); puddle.position.set(0.4, 0.17, 0.6); g.add(puddle);
      const sheen = new T.Mesh(new T.RingGeometry(0.6, 0.9, 24).rotateX(-Math.PI / 2), K3D.flat(hot('#8a6aff', 0.25), { transparent: true, opacity: 0.5 })); sheen.position.set(0.6, 0.18, 0.4); g.add(sheen);
      const fisher = LIFE.actor({ kind: 'stack', col: '#4ae8ff', col2: '#ffffff', hat: 'cap', s: 1.3 }); fisher.position.set(-1.6, 0.15, -0.4); fisher.rotation.y = 0.9; g.add(fisher);
      const rod = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 3, 5), toon('#8a6a3a')); rod.position.set(-0.6, 1.4, 0.1); rod.rotation.set(0.2, 0, -0.9); g.add(rod);
      const line = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 1.8, 3), toon('#e8e4d8')); line.position.set(0.5, 1.2, 0.6); g.add(line);
      const bucket = mk(new T.CylinderGeometry(0.4, 0.32, 0.6, 12), toon('#8a8e98'), 0.4); bucket.position.set(-2.3, 0.45, 1.2); g.add(bucket);
      const bob = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), toon('#ff4a3a')); bob.position.set(0.5, 0.3, 0.6); bob.userData.live = true; g.add(bob);
      lamp(GW, root, sc, on(g, 0, 5, 0), { drop: 2, k: 1.6, dist: 10 });
      crowd(sc, [[on(g, 2.2, 0.15, -1.6), { kind: 4, act: 'idle', yaw: g.rotation.y - 0.5, s: 1.1 }]]);
      U.push(t => { LIFE.pose(fisher, 'sit', t); bob.position.y = 0.3 + Math.sin(t * 2.4) * 0.05 + (Math.sin(t * 0.4) > 0.95 ? -0.12 : 0); });
    }
    // 3 THE LOST SCREW: two creatures arguing over a giant screw on a girder, a third eating while it watches
    {
      const s = A.teeth1 - 8, sd = outSide(s), g = deck(s, sd, 4.5, 9);
      lamp(GW, root, sc, on(g, 0, 6.5, 0), { drop: 2, k: 1.6, dist: 10 });
      const scr = new T.Group(); scr.position.set(0, 0.6, 0); scr.rotation.x = Math.PI / 2; g.add(scr);
      const head = mk(new T.CylinderGeometry(0.9, 0.9, 0.5, 20), toon('#c8ccd4', { map: ARCADE.brassTex('#c8ccd4') }), 0.5); head.position.y = 1.6; scr.add(head);
      const slot = new T.Mesh(new T.BoxGeometry(1.5, 0.2, 0.18), toon('#2a2a30')); slot.position.y = 1.86; scr.add(slot);
      const shank = mk(new T.CylinderGeometry(0.36, 0.2, 3, 12), toon('#b8bcc8', { map: ARCADE.brassTex('#b8bcc8') }), 0.4); scr.add(shank);
      for (let y = -1.2; y < 1.3; y += 0.3) { const th = new T.Mesh(K3D.geo('gw-thread', () => new T.TorusGeometry(0.34, 0.05, 4, 14)), toon('#9aa0ae')); th.position.y = y; th.rotation.x = Math.PI / 2; scr.add(th); }
      const a1 = LIFE.actor({ kind: 'blip', col: '#ff5ad6', col2: '#ffffff', s: 1.3 }), a2 = LIFE.actor({ kind: 'crab', col: '#ffe24a', col2: '#ffffff', s: 1.3 }), a3 = LIFE.actor({ kind: 'floaty', col: '#5aff8a', col2: '#ffffff', s: 1.2 });
      a1.position.set(0, 0.15, -2.4); a2.position.set(0, 0.15, 2.4); a2.rotation.y = Math.PI; a3.position.set(0.3, 0.15, 4.0); a3.rotation.y = Math.PI + 0.4; for (const a of [a1, a2, a3]) g.add(a);
      U.push(t => { const k = Math.floor(t / 1.4) % 2; LIFE.pose(a1, k ? 'wave' : 'push', t); LIFE.pose(a2, k ? 'push' : 'wave', t + 0.4); LIFE.pose(a3, 'idle', t); a1.rotation.y = Math.sin(t * 3) * 0.2; a2.rotation.y = Math.PI + Math.sin(t * 3 + 1) * 0.2; });
    }
    // 4 THE TREADMILL: three creatures running inside a hollow wheel that drives a little gear train
    {
      const s = A.lever1 - 6, sd = outSide(s), p = at(s, sd * (W(s) + 7), 1.0), g = new T.Group(); g.position.copy(p); g.rotation.y = yawAlong(s); root.add(g);
      const wheel = new T.Group(); wheel.position.y = 3.2; wheel.userData.live = true; g.add(wheel);
      const rim = mk(new T.CylinderGeometry(3, 3, 2.4, 36, 1, true).rotateX(Math.PI / 2), toon('#c89a48', { map: ARCADE.brassTex('#c89a48'), side: T.DoubleSide }), 0.8); wheel.add(rim);
      for (let k = 0; k < 18; k++) { const sl = new T.Mesh(K3D.geo('gw-slat', () => new T.BoxGeometry(0.2, 0.08, 2.4)), toon('#8a6a3a')); const a = k / 18 * 6.283; sl.position.set(Math.cos(a) * 2.9, Math.sin(a) * 2.9, 0); sl.rotation.z = a; wheel.add(sl); }
      for (let k = 0; k < 6; k++) { const sp = new T.Mesh(K3D.geo('gw-spk', () => new T.BoxGeometry(0.12, 6, 0.12)), toon('#a07a34')); sp.rotation.z = k / 6 * Math.PI; sp.position.z = 1.2; wheel.add(sp); }
      const stand = mk(new T.BoxGeometry(0.5, 3.4, 3.0).translate(0, 1.7, 0), toon('#4a3e34'), 0.4); stand.position.z = 1.6; g.add(stand);
      const base = mk(new T.BoxGeometry(8, 0.4, 4), GRATE_M(), 0.4); g.add(base);
      const runners = []; for (let k = 0; k < 3; k++) { const a = LIFE.actor({ kind: pick(['blip', 'stack', 'crab']), col: pick(ARCADE.NEON), col2: '#ffffff', s: 1.1 }); a.position.set(-0.6 + k * 0.6, 0.3, -0.7 + k * 0.7); a.rotation.y = Math.PI / 2; g.add(a); runners.push(a); }
      runners.forEach(a => { a.position.y = 0.3 + 0.2; });
      const g1 = gear(GW, root, on(g, 4.2, 3.2, 0), { r: 1.4, th: 0.4, yaw: g.rotation.y, sp: -1.2 }), g2 = gear(GW, root, on(g, 5.9, 4.4, 0), { r: 0.8, th: 0.4, yaw: g.rotation.y, sp: 2.1 });
      lamp(GW, root, sc, on(g, 0, 8, 0), { drop: 1.5, k: 1.6, dist: 10 });
      U.push(t => { wheel.rotation.z = t * 1.1; runners.forEach((a, k) => { LIFE.pose(a, 'run', t + k * 0.3); a.position.y = 0.4 + Math.abs(Math.sin(t * 9 + k)) * 0.05; }); });
    }
    // 5 THE PISTON RIDER: one of the piston hall's pistons carries a creature up and down
    {
      const pi = GW.pistons[3];
      if (pi) { const a = LIFE.actor({ kind: 'blip', col: '#ffe24a', col2: '#ff5ad6', hat: 'cap', s: 1.2 }); a.position.y = pi.top; pi.rod.add(a); pi.rider = a; }
    }
    // 9 THE TEA BREAK: workers sitting along a girder over the trough, legs dangling, mugs
    {
      const s = A.split2a + 4, lw = W(s) + 6, a = at(s, -lw, 7.5), b = at(s, lw, 7.5);
      girder(root, a, b, { h: 1.0, w: 1.0, col: '#a07a48' });
      for (let k = 0; k < 5; k++) { const p = a.clone().lerp(b, 0.22 + k * 0.14); const w = LIFE.actor({ kind: 'worker', col: pick(['#ffb050', '#5aff8a', '#4ae8ff', '#ff5ad6']), col2: '#ffffff', hat: 'hard', s: 1.1 }); w.position.copy(p).add(new T.Vector3(0, 0.52, 0)); const d = b.clone().sub(a).normalize(); w.rotation.y = Math.atan2(d.x, d.z) - Math.PI / 2; root.add(w); GW.actors.push([w, k === 2 ? 'wave' : 'sit', k]);
        const mug = mk(K3D.geo('gw-mug', () => new T.CylinderGeometry(0.16, 0.14, 0.3, 10)), toon(pick(['#ffffff', '#d84a3a', '#3a8ad8'])), 0.3); mug.position.copy(p).add(new T.Vector3(0.35, 0.67, 0)); root.add(mug); }
      lamp(GW, root, sc, a.clone().lerp(b, 0.5).add(new T.Vector3(0, -0.5, 0)), { drop: 0.1, k: 1.8, dist: 14 });
    }
    // 10 ASLEEP IN THE COIN-RETURN CUP: a big chrome cup on a bracket by the trough, a creature curled up in it, Zs
    {
      const s = A.lever2 - 4, sd = outSide(s), p = at(s, sd * (W(s) + 3.2), 0.6), g = new T.Group(); g.position.copy(p); g.rotation.y = yawAlong(s) + (sd > 0 ? Math.PI : 0); root.add(g); GW.spots = GW.spots || {}; GW.spots.cup = g; // (for the look shots)
      const cup = mk(new T.CylinderGeometry(1.8, 1.4, 1.6, 28, 1, true), toon('#d8dce8', { map: ARCADE.brassTex('#d8dce8'), side: T.DoubleSide }), 0.7); cup.position.y = 0.8; g.add(cup);
      const bot = new T.Mesh(new T.CircleGeometry(1.4, 28).rotateX(-Math.PI / 2), toon('#9aa0ae')); bot.position.y = 0.02; g.add(bot);
      const lab = ARCADE.decal(GW.K, 'tag', 1.6, 0.5, { text: 'COIN RETURN', seed: 5 }); lab.position.set(0, 1.0, 1.66); g.add(lab);
      const sleeper = LIFE.actor({ kind: 'blip', col: '#9a8aff', col2: '#ffffff', s: 1.3 }); sleeper.position.y = 0.1; g.add(sleeper); GW.actors.push([sleeper, 'sleep', 0]);
      const zs = []; for (let k = 0; k < 3; k++) { const z = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), K3D.flat(hot('#e8e4ff', 1.1), { map: K3D.paint('gw-z', 64, 64, (c2, w, h) => { c2.clearRect(0, 0, w, h); c2.fillStyle = '#fff'; c2.font = 'bold 54px monospace'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText('Z', w / 2, h / 2); }), transparent: true, depthWrite: false })); z.userData.live = true; g.add(z); zs.push(z); }
      const brk = mk(new T.BoxGeometry(0.4, 0.4, 2.4), toon('#4a3e34'), 0.3); brk.position.set(0, 0.2, -2.2); g.add(brk);
      U.push((t, st) => { zs.forEach((z, k) => { const u = (t * 0.4 + k / 3) % 1; z.position.set(0.4 + u * 0.8, 1.6 + u * 2.4, 0); z.scale.setScalar(0.5 + u); z.material.opacity = 1 - u; z.lookAt(K3D.K ? K3D.K.camera.position : new T.Vector3()); }); });
    }
    // 11 THE GEAR-TOOTH PAINTERS: two creatures on a cradle painting a big gear's teeth yellow, one tooth at a time
    {
      const s = A.ck4 - 10, sd = outSide(s), c = at(s, sd * (W(s) + 9), 2), r = 8, n = right(s);
      if (discClear(c, n, r, 1.4, 1)) {
        const g = gear(GW, root, c, { r, th: 1.4, yaw: yawAlong(s), sp: 0.05, spokes: 6 });
        // painted teeth: little yellow caps on part of the rim (they turn with it)
        for (let k = 0; k < 12; k++) { const a = k / 44 * 6.283, cap = new T.Mesh(K3D.geo('gw-paint', () => new T.BoxGeometry(0.5, 0.4, 1.5)), toon('#ffd23a')); cap.position.set(Math.cos(a) * (r - 0.05), Math.sin(a) * (r - 0.05), 0); cap.rotation.z = a; g.add(cap); }
        const cr = new T.Group(); cr.position.copy(c).add(new T.Vector3(0, r + 1.6, 0)); root.add(cr); GW.spots = GW.spots || {}; GW.spots.painters = cr;
        const plank = mk(new T.BoxGeometry(3.4, 0.2, 1), toon('#8a6a3a'), 0.3); cr.add(plank);
        for (const sx of [-1, 1]) { const rope = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 20, 4).translate(0, 10, 0), toon('#d8d0b8')); rope.position.x = sx * 1.6; cr.add(rope); }
        const p1 = LIFE.actor({ kind: 'worker', col: '#ffd23a', col2: '#ffffff', hat: 'hard', s: 1.2 }), p2 = LIFE.actor({ kind: 'worker', col: '#4ae8ff', col2: '#ffffff', hat: 'hard', s: 1.2 });
        p1.position.set(-0.8, 0.1, 0); p2.position.set(0.8, 0.1, 0); cr.add(p1); cr.add(p2); cr.rotation.y = yawAlong(s) + Math.PI / 2;
        const tin = mk(new T.CylinderGeometry(0.25, 0.25, 0.4, 10), toon('#ffd23a'), 0.3); tin.position.set(0, 0.3, 0.2); cr.add(tin);
        U.push(t => { LIFE.pose(p1, 'spray', t); LIFE.pose(p2, 'work', t + 0.6); });
      }
    }
    // NIB in the gear works: behind a gear by the trough, peeking as the coins come, ducking back as they pass
    {
      const s = A.bugs1 - 2, sd = outSide(s), n = LIFE.nib(); n.scale.setScalar(1.2);
      const p = at(s, sd * (W(s) + 1.3), 0); n.position.copy(p); n.rotation.y = yawAlong(s) + (sd > 0 ? -Math.PI / 2 : Math.PI / 2) - 0.6 * sd; n.userData.live = true; root.add(n);
      U.push((t, st) => { const d = st.s - s; LIFE.nibPose(n, d < -30 ? 'hide' : d < -4 ? 'peek' : d < 16 ? 'wave' : 'relief', t, 0); });
    }
  }

  /* ---------- the near details: oil cans, tags, lamps along the trough, the drop to the board ---------- */
  function near(GW, root, sc) {
    // hanging lamps every 22 m, alternating sides a little
    let k = 0;
    for (let s = A.gears + 10; s < A.brink2; s += 22) { const p = at(s, (k++ % 2 ? 1 : -1) * (W(s) - 0.8), 8.6); if (L.sweeper && s > L.sweeper.wake - 4 && s < A.city) continue; if (ballClear(p, 0.3, -2)) lamp(GW, root, sc, p, { drop: 12, light: k % 2 === 0, flick: k % 7 === 3 ? 1 : 0 }); }
    // oil cans, rags, tags and the engineer's notes on the lips and the decks
    for (let s = A.gears + 6; s < A.brink2; s += 9 + rnd() * 9) {
      const sd = rnd() < 0.5 ? -1 : 1, p = at(s, sd * (W(s) + 0.9), 1.45), r0 = rnd();
      if (r0 < 0.35) { const can = mk(K3D.geo('gw-can', () => new T.CylinderGeometry(0.22, 0.26, 0.5, 10)), toon(pick(['#c83a2a', '#3a8a4a', '#d8b03a'])), 0.3); can.position.copy(p).add(new T.Vector3(0, 0.25, 0)); root.add(can); }
      else if (r0 < 0.6) { const tag = ARCADE.decal(GW.K, pick(['note', 'sticker', 'tag']), 0.8, 0.5, { seed: Math.floor(s) }); tag.position.copy(p).add(new T.Vector3(0, 0.3, 0)); tag.rotation.y = yawAlong(s) + (sd > 0 ? -Math.PI / 2 : Math.PI / 2); root.add(tag); }
      else if (r0 < 0.8) sc.crit.add(p.x, p.y, p.z, { kind: pick([4, 4, 0, 5]), act: pick(['sit', 'wave', 'cheer', 'work', 'idle']), yaw: yawAlong(s) + (sd > 0 ? -Math.PI / 2 : Math.PI / 2), s: 0.9 });
      else { const rag = mk(K3D.geo('gw-rag', () => new T.BoxGeometry(0.6, 0.1, 0.4)), toon('#c8402a'), 0.2); rag.position.copy(p).add(new T.Vector3(0, 0.05, 0)); rag.rotation.y = rnd() * 3; root.add(rag); }
    }
    // the edge of the works over the drop to the board: a railing, a sign, a crowd waving the riders off
    {
      const s = A.brink2 - 2;
      for (const sd of [-1, 1]) { const p = at(s, sd * (W(s) + 3), 0), sign = ARCADE.neon(GW.K, sd > 0 ? 'TO LOGIC BOARD' : 'MIND THE DROP', { w: 5.4, h: 1.0, col: sd > 0 ? '#5aff8a' : '#ffd23a', col2: '#ffffff' }); sign.position.copy(p).add(new T.Vector3(0, 3.2, 0)); sign.rotation.y = yawAlong(s) + Math.PI + (sd > 0 ? 0.35 : -0.35); root.add(sign); }
      for (let k = 0; k < 10; k++) { const sd = k % 2 ? 1 : -1, p = at(s - 4 + k * 0.8, sd * (W(s) + 1.1 + rnd()), 1.45); sc.crit.add(p.x, p.y, p.z, { kind: pick([4, 0, 1, 5]), act: pick(['wave', 'cheer', 'cheer']), yaw: yawAlong(s) + Math.PI, s: 1.0 }); }
    }
    // warm haze: a few faint amber glows down among the gears (light from below, never fog)
    for (let s = A.gears; s < A.brink2; s += 48) for (const sd of [-1, 1]) { const p = at(s, sd * (W(s) + 22), -18); sc.G.add(p.x, p.y, p.z, 22, pick(['#ff9a40', '#ffb050']), 0.025, 0); }
  }

  /* ---------- build and update ---------- */
  function build(K, sc) {
    rnd = ARCADE.rnd;
    samples();
    const GW = { K, t: 0, gears: [], pistons: [], relays: [], actors: [], ups: [], rivets: [], warn: [] };
    const root = new T.Group(); K.add(root); GW.root = root; CUR = GW;
    GW.beltM = K3D.toon('#2a2624');
    landmarks(GW, root, sc);
    middle(GW, root, sc);
    gearWalls(GW, root, sc);
    stories(GW, root, sc);
    near(GW, root, sc);
    // the rivets on every girder, one family
    if (GW.rivets.length) { const im = new T.InstancedMesh(K3D.geo('gw-rivet', () => new T.SphereGeometry(0.09, 6, 4)), toon('#8a7a5a'), GW.rivets.length), m4 = new T.Matrix4(); GW.rivets.forEach((p, i) => { m4.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m4); }); root.add(im); }
    // the still parts bake into few meshes of their own (so the works can be left out of the picture when out of sight)
    K3D.bake(root); root.userData.live = true;
    if (GW.warn.length) console.warn('gear works:', GW.warn.join('; '));
    return GW;
  }
  function update(K, GW, st, dt) {
    GW.t += dt; const t = GW.t;
    const on2 = st.phase === 'intro' ? st.phaseT > 9 : (st.s > A.brink - 40 && st.s < A.city + 140);
    if (!on2 && !ARCADECOIN_SCENE.camOverride) return;
    for (const g of GW.gears) g.g.rotation.z += g.sp * dt;
    if (GW.spindle) GW.spindle.rotation.y += dt * 0.12;
    if (GW.beltTex) GW.beltTex.offset.y = (GW.beltTex.offset.y - dt * 0.8) % 1;
    for (const p of GW.pistons) { const u = 0.5 + 0.5 * Math.sin((t / p.per) * 6.283 + p.ph); p.rod.position.y = p.h - 0.4 + u * p.h * 0.45; if (p.nd) p.nd.rotation.z = -0.7 + u * 1.3; if (p.rider) LIFE.pose(p.rider, u > 0.92 ? 'wave' : 'idle', t); }
    for (const r of GW.relays) { r.next -= dt; if (r.next < 0) { r.up = !r.up; r.next = 0.2 + rnd2() * 2.2; r.arm.rotation.z = r.up ? 0.35 : 0; } }
    for (const [a, act, k] of GW.actors) LIFE.pose(a, act, t + k * 0.7);
    if (GW.confetti) { const { m, seeds } = GW.confetti, m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s1 = new T.Vector3(1, 1, 1); seeds.forEach(([x, y, z, ph], i) => { const u = ((t * 0.25 + ph) % 1); e.set(t * 3 + ph, t * 2 + ph, 0); q.setFromEuler(e); m4.compose(new T.Vector3(x + Math.sin(t + ph) * 0.4, y, 0.6 + 4.5 * Math.sin(u * Math.PI)), q, s1); m.setMatrixAt(i, m4); }); m.instanceMatrix.needsUpdate = true; }
    if (GW.drip) { const u = (t * 0.5) % 1; GW.drip.m.position.set(GW.drip.x, GW.drip.y0 - u * u * 18, GW.drip.z); GW.drip.m.visible = u < 0.95; }
    if (GW.joy) {
      // the stick rocks as if someone is playing: a lazy pattern of pushes, held, let go
      const j = GW.joy, ph = Math.floor(t / 0.9), dirs = [[0, 0], [1, 0], [1, 0], [0, 0], [-1, 0], [0, 1], [0, 0], [0, -1], [1, 1], [0, 0], [-1, -1], [-1, 0]], d = dirs[ph % dirs.length];
      j.joy.rotation.z += ((d[0] * 0.22) - j.joy.rotation.z) * Math.min(1, dt * 10); j.joy.rotation.x += ((d[1] * 0.22) - j.joy.rotation.x) * Math.min(1, dt * 10);
      j.sw.forEach((w, k) => { const dx = Math.cos(w.a), dz = Math.sin(w.a), hit = d[0] * dx + d[1] * -dz > 0.5; GW.K.arcSc.G.set(w.led, w.p.x, w.p.y, w.p.z, hit ? 1.0 : 0.01); });
      j.btns.forEach(b => { const press = Math.sin(t * 1.3 + b.ph) > 0.8; b.pl.position.y = b.y0 - (press ? 0.8 : 0); });
    }
    for (const fn of GW.ups) fn(t, st, dt);
  }
  // (dice for the relays' clicking: display only, never the scenery's seeded dice)
  let rs2 = 77; const rnd2 = () => { rs2 = (rs2 * 16807) % 2147483647; return rs2 / 2147483647; };

  return { build, update };
})();

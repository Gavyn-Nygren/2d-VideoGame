/* Pip & Bo - 44-4 Hydra Marsh: the life of the marsh. Loaded on demand with the 3D kit, after the scenery. Display
   only: it reads the rules' state (G.mst) and never changes it.

   The reed folk: small frog-like marsh people in reed hats. They hide (in pots, behind curtains, down in the reeds,
   low in their boats) when a head is near or the marsh groans, peek out again, wave at the heroes as they pass and
   cheer every sealed stump. Little stories in the village: a grandmother stirring her pot who shakes her ladle at the
   hydra (and at the heron), two children daring each other to the edge of the deck, a fisherman whose boat tips when
   something big bites, the sign painter adding more teeth, a school where the teacher points at a chalk hydra, and a
   villager who peeps out of a big jar in the opening and points the way.
   The owl: lands on the broken milestone in the opening, then flies ahead from perch to perch along the way; circles
   the temple when the heads rise there.
   Wildlife: herons (one keeps stealing fish from a drying rack), kingfishers diving from posts, ducks with ducklings,
   frogs on lily pads, turtles basking on logs and fallen columns, dragonflies, fish jumping, flocks of birds that go up
   when the marsh groans, a skein of cranes far across the sky.
   OLYHYDRA_LIFE.build(K, st, SC) -> L   once, from the scenery's build (before it bakes)
   OLYHYDRA_LIFE.update(L, st, dt, t)    every drawn frame
   OLYHYDRA_LIFE.event(L, st, e)         each new rules event (e.k: strike, seal, groan, rise, templeRise, roar...) */
'use strict';

const OLYHYDRA_LIFE = (function () {
  const T = K3D.T, O = OLYMPUS, HM = HYDRA_MARSH;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const rnd = () => O.rnd(), rr = (a, b) => a + rnd() * (b - a);
  const INK = '#2b2418', WY = -0.08, PL = HM.PLANK, CL = HM.CLEAR, TP = HM.TEMPLE;
  const tm = (c, o) => K3D.mat('ohl|' + c + (o ? JSON.stringify(o) : ''), () => K3D.toon(c, o));
  const vcM = () => K3D.mat('ohl|vc', () => { const m = K3D.toon('#ffffff'); m.vertexColors = true; return m; });
  const mk = (geo, mat, o) => K3D.mesh(geo, mat, o || { ink: INK, inkW: 0.55 });
  const tmp = V(), tmp2 = V(), m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), s4 = V();
  const ang = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
  const turn = (cur, want, k) => cur + ang(want - cur) * Math.min(1, k);
  const sm = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

  /* ---------- merging little shapes into one vertex-coloured mesh ---------- */
  const pt = (geo, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => ({ geo, color, m4: new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), V(...s)) });
  function merge(parts) {
    const list = parts.map(p => [p.geo.index ? p.geo.toNonIndexed() : p.geo, p]);
    let n = 0; for (const [g] of list) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const v = V(), c = new T.Color(), nm = new T.Matrix3(); let k = 0;
    for (const [g, p] of list) {
      nm.getNormalMatrix(p.m4); c.set(p.color);
      const A = g.attributes;
      for (let i = 0; i < A.position.count; i++, k++) {
        v.fromBufferAttribute(A.position, i).applyMatrix4(p.m4); pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z;
        v.fromBufferAttribute(A.normal, i).applyMatrix3(nm).normalize(); nor[k * 3] = v.x; nor[k * 3 + 1] = v.y; nor[k * 3 + 2] = v.z;
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    g.computeBoundingSphere();
    return g;
  }
  const SPH = (r, w = 12, h = 8) => new T.SphereGeometry(r, w, h);
  const CYL = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);
  const dark = c => '#' + new T.Color(c).multiplyScalar(0.68).getHexString();

  /* ======================= the reed folk ======================= */
  const SKINS = ['#7fae5a', '#6a9e5e', '#8db45e', '#5e9670', '#94b06a', '#77a35a'];
  const CLOTHS = ['#c8553d', '#e0b84a', '#3f6fa0', '#ece4cc', '#b8664a', '#4f8a7a', '#d88a3a'];
  function folkGeo(o) {
    return K3D.geo('ohl-folk|' + o.skin + '|' + o.cloth + '|' + o.hat, () => {
      const P = [], sk = o.skin, cl = o.cloth;
      P.push(pt(SPH(0.2, 16, 12), sk, [0, 0.24, 0], [0, 0, 0], [1, 0.9, 0.86]));
      P.push(pt(SPH(0.15, 14, 10), '#e4e0a6', [0, 0.22, 0.095], [0, 0, 0], [1, 1.05, 0.55]));
      P.push(pt(CYL(0.206, 0.228, 0.15, 16), cl, [0, 0.12, 0]));
      P.push(pt(CYL(0.232, 0.236, 0.03, 16), dark(cl), [0, 0.05, 0]));
      P.push(pt(CYL(0.208, 0.208, 0.025, 16), dark(cl), [0, 0.19, 0]));
      for (const sx of [-1, 1]) {
        P.push(pt(SPH(0.075, 12, 8), sk, [sx * 0.085, 0.4, 0.035]));
        P.push(pt(SPH(0.052, 12, 8), '#f6f2e6', [sx * 0.09, 0.415, 0.08]));
        P.push(pt(SPH(0.027, 8, 6), '#1c1a16', [sx * 0.093, 0.42, 0.124]));
        P.push(pt(SPH(0.03, 8, 6), '#e2988a', [sx * 0.115, 0.3, 0.125], [0, 0, 0], [1, 0.6, 0.45]));
        P.push(pt(SPH(0.07, 10, 6), dark(sk), [sx * 0.095, 0.02, 0.07], [0, sx * 0.25, 0], [1.25, 0.35, 1.7]));
      }
      P.push(pt(new T.TorusGeometry(0.075, 0.011, 4, 14, Math.PI * 0.75), '#3a2a20', [0, 0.335, 0.152], [-0.25, 0, Math.PI * 1.125]));
      if (o.hat === 'cone' || o.hat === 'wide') {
        const r = o.hat === 'wide' ? 0.29 : 0.21;
        P.push(pt(new T.ConeGeometry(r, o.hat === 'wide' ? 0.1 : 0.14, 18), '#d8bf7a', [0, 0.5, -0.07], [-0.35, 0, 0]));
        P.push(pt(CYL(0.1, 0.106, 0.035, 14), o.band || '#8a5a2a', [0, 0.462, -0.06], [-0.35, 0, 0]));
      } else if (o.hat === 'scarf') {
        P.push(pt(new T.SphereGeometry(0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), cl, [0, 0.42, -0.07], [-0.3, 0, 0], [1.2, 0.95, 1.15]));
        P.push(pt(SPH(0.045, 8, 6), cl, [0, 0.33, -0.19]));
        P.push(pt(SPH(0.05, 8, 6), '#e8e4d8', [0, 0.47, -0.15]));
      } else if (o.hat === 'sprig') {
        P.push(pt(CYL(0.012, 0.012, 0.2, 5), '#6a9a3a', [0.03, 0.53, -0.04], [0, 0, -0.25]));
        P.push(pt(SPH(0.035, 8, 6), '#7aaa44', [0.07, 0.62, -0.04], [0, 0, -0.5], [0.5, 1.5, 0.22]));
      } else if (o.hat === 'band') {
        P.push(pt(new T.TorusGeometry(0.15, 0.025, 6, 16), '#5f9a4a', [0, 0.43, -0.03], [Math.PI / 2 - 0.3, 0, 0]));
      }
      return merge(P);
    });
  }
  const armGeo = sk => K3D.geo('ohl-arm|' + sk, () => merge([pt(new T.CapsuleGeometry(0.034, 0.1, 3, 8), sk, [0, -0.08, 0]), pt(SPH(0.046, 10, 8), sk, [0, -0.165, 0], [0, 0, 0], [1, 0.9, 1.1])]));
  function prop(kind) {
    const g = new T.Group();
    if (kind === 'ladle') { g.add(mk(CYL(0.012, 0.014, 0.42, 5), tm('#8a6a44'))); const b = mk(new T.SphereGeometry(0.055, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), tm('#7a5a3a', { side: T.DoubleSide })); b.position.y = -0.22; g.add(b); g.position.y = -0.17; g.rotation.x = 0.4; }
    else if (kind === 'brush') { g.add(mk(CYL(0.01, 0.01, 0.26, 4), tm('#8a6a44'))); const b = mk(CYL(0.025, 0.018, 0.07, 6), tm('#efe6d0')); b.position.y = 0.16; g.add(b); g.position.y = -0.17; g.rotation.x = -0.6; }
    else if (kind === 'stick') { const s = mk(CYL(0.01, 0.012, 0.55, 4), tm('#8a6a44')); s.position.y = -0.27; g.add(s); g.position.y = -0.17; g.rotation.x = 0.2; }
    else if (kind === 'fish') { const f = mk(fishGeo(), vcM()); f.rotation.x = Math.PI / 2; f.position.y = -0.1; f.scale.setScalar(0.8); g.add(f); g.position.y = -0.17; }
    return g;
  }
  // a villager: { g (moves), body (bobs), arms [{p, sx}], ... }; o: { skin, cloth, hat, size, prop }
  function folk(o = {}) {
    o.skin = o.skin || SKINS[Math.floor(rnd() * SKINS.length)];
    o.cloth = o.cloth || CLOTHS[Math.floor(rnd() * CLOTHS.length)];
    o.hat = o.hat || (rnd() < 0.7 ? 'cone' : 'band');
    const g = new T.Group(), body = new T.Group(); g.add(body); g.userData.live = true;
    body.add(mk(folkGeo(o), vcM(), { ink: INK, inkW: 0.5 }));
    const arms = [];
    for (const sx of [-1, 1]) {
      const p = new T.Group(); p.position.set(sx * 0.175, 0.29, 0.02); body.add(p);
      const a = mk(armGeo(o.skin), vcM(), { ink: false }); p.add(a);
      arms.push({ p, sx });
    }
    if (o.prop) { const pr = prop(o.prop); arms[1].p.add(pr); }
    g.scale.setScalar(o.size || 1);
    const f = { g, body, arms, o, ph: rnd() * 6, fearS: 0, fearT: 0, cheerT: 0, waveT: 0, yaw: 0, wantYaw: 0, peek: rnd() * 4, heroIn: false, act: o.act || null };
    return f;
  }
  // pose: f.fearS 0..1 hides along f.hide ({dy, dz} in the folk's own frame), cheering, waving, pointing, an act
  function poseFolk(f, dt, t, L) {
    const b = f.body, ph = f.ph, A = f.arms;
    f.yaw = turn(f.yaw, f.wantYaw, dt * 5);
    f.g.rotation.y = f.yaw + (f.yawBase || 0);
    const h = f.hide || { dy: -0.4, dz: 0 }, k = f.fearS;
    b.position.set(0, h.dy * k, (h.dz || 0) * k);
    const breathe = Math.sin(t * 2.2 + ph) * 0.025;
    b.scale.set(1 + breathe, 1 - breathe, 1 + breathe);
    let hop = 0;
    for (const a of A) { a.p.rotation.set(0, 0, a.sx * (0.32 + Math.sin(t * 1.6 + ph + a.sx) * 0.05)); }
    const R = A[1].p, Lf = A[0].p;
    if (f.cheerT > 0 && k < 0.5) {
      hop = Math.abs(Math.sin(t * 9 + ph)) * 0.14;
      for (const a of A) a.p.rotation.set(0, 0, a.sx * (2.5 + Math.sin(t * 15 + ph + a.sx) * 0.3));
    } else if (f.point && k < 0.5) {
      R.rotation.set(-1.45 + Math.sin(t * 3) * 0.06, 0, 0.15);
      hop = Math.max(0, Math.sin(t * 7 + ph)) * 0.04;
    } else if (f.waveT > 0 && k < 0.5) {
      R.rotation.set(0, 0, 2.6 + Math.sin(t * 11 + ph) * 0.45);
    } else if (f.act === 'stir' && k < 0.5) {
      R.rotation.set(-0.9 + Math.sin(t * 3) * 0.15, Math.cos(t * 3) * 0.3, 0.3);
      Lf.rotation.set(-0.3, 0, -0.5);
    } else if (f.act === 'shake') {
      R.rotation.set(-0.6, 0, 2.3 + Math.sin(t * 16) * 0.35);
      Lf.rotation.set(0, 0, -0.9 + Math.sin(t * 8) * 0.1);
      hop = Math.abs(Math.sin(t * 8)) * 0.05;
    } else if (f.act === 'paint' && k < 0.5) {
      R.rotation.set(-2.3 + Math.sin(t * 2.4) * 0.25, 0, 0.2 + Math.sin(t * 4.8) * 0.12);
    } else if (f.act === 'teach' && k < 0.5) {
      const u = (t * 0.25 + ph) % 2;
      if (u < 1) R.rotation.set(-1.9, 0, 0.6 + Math.sin(t * 4) * 0.08); else R.rotation.set(0, 0, 0.8 + Math.sin(t * 6) * 0.3);
    } else if (f.act === 'raise' && k < 0.5) {
      if (Math.sin(t * 0.7 + ph) > 0.6) R.rotation.set(0, 0, 2.8 + Math.sin(t * 9) * 0.1);
    } else if (f.act === 'fish') {
      R.rotation.set(f.rodLift || -0.9, 0, 0.25); Lf.rotation.set(-0.9, 0, -0.25);
    } else if (f.act === 'hold') {
      R.rotation.set(0, 0, 2.7); hop = Math.abs(Math.sin(t * 6)) * 0.06;
    } else if (f.act === 'windmill') {
      for (const a of A) a.p.rotation.set(t * 14 * a.sx + a.sx, 0, a.sx * 1.4);
    }
    if (f.act === 'sit') { /* seated children: no hop */ }
    b.position.y += hop;
  }

  /* ======================= the animals ======================= */
  const fishGeo = () => K3D.geo('ohl-fish', () => merge([
    pt(SPH(0.1, 12, 8), '#a8b4a4', [0, 0, 0], [0, 0, 0], [0.38, 0.75, 1.6]),
    pt(SPH(0.07, 10, 6), '#5a6e52', [0, 0.035, 0], [0, 0, 0], [0.4, 0.6, 2.0]),
    pt(new T.ConeGeometry(0.07, 0.12, 4), '#7a8a72', [0, 0, -0.19], [-Math.PI / 2, 0, 0], [0.3, 1, 1]),
    pt(SPH(0.012, 6, 4), '#141210', [0.034, 0.02, 0.1]), pt(SPH(0.012, 6, 4), '#141210', [-0.034, 0.02, 0.1]),
  ]));
  function heron() {
    const g = new T.Group(); g.userData.live = true;
    const grey = '#8d99a6', pale = '#ecebe2', darkG = '#4d5560', leg = '#c9a95a';
    const body = new T.Group(); body.position.y = 0.92; g.add(body);
    body.add(mk(K3D.geo('ohl-hBody', () => merge([
      pt(SPH(0.2, 14, 10), grey, [0, 0, 0], [0.25, 0, 0], [0.78, 0.72, 1.55]),
      pt(SPH(0.15, 12, 8), pale, [0, -0.05, 0.12], [0.25, 0, 0], [0.7, 0.6, 1.1]),
      pt(new T.ConeGeometry(0.1, 0.32, 6), darkG, [0, -0.02, -0.34], [-Math.PI / 2 - 0.35, 0, 0], [1, 1, 0.5]),
      pt(SPH(0.16, 10, 6), darkG, [0, 0.07, -0.08], [0.25, 0, 0], [0.82, 0.4, 1.4]),
      // the long pale plumes hanging off the breast, the grey plumes trailing down the back
      pt(new T.ConeGeometry(0.07, 0.3, 7), pale, [0, -0.12, 0.2], [Math.PI - 0.45, 0, 0], [1, 1, 0.55]),
      pt(new T.ConeGeometry(0.05, 0.24, 6), '#dcdcd2', [0.03, -0.1, 0.17], [Math.PI - 0.3, 0, 0.2], [1, 1, 0.5]),
      pt(new T.ConeGeometry(0.09, 0.42, 7), '#a9b3bd', [0, 0.04, -0.3], [-Math.PI / 2 - 0.3, 0, 0], [1, 1, 0.35]),
    ])), vcM(), { ink: INK, inkW: 0.55 }));
    // the neck: two links and the head (S-curve standing; out and down to strike; tucked in flight)
    const n1 = new T.Group(); n1.position.set(0, 0.1, 0.22); body.add(n1);
    // a smooth link: round joints at both ends (no elbow), grey down the back, a line of dark streaks down the front
    // (the two links taper into each other: each joint ball is exactly as wide as the necks meeting there, so the bend has no bulge)
    const neckG = (r0, r1) => K3D.geo('ohl-hNeck3|' + r0 + '|' + r1, () => merge([pt(CYL(r1, r0, 0.3, 14), '#e4e4dc', [0, 0.15, 0]),
      pt(SPH(r0, 14, 10), '#e4e4dc', [0, 0, 0]), pt(SPH(r1, 14, 10), '#e4e4dc', [0, 0.3, 0]),
      ...[0.06, 0.12, 0.18, 0.24].map(y => pt(SPH(0.011, 6, 4), '#2e3440', [0, y, r0 + (r1 - r0) * y / 0.3 - 0.002], [0, 0, 0], [0.7, 2.2, 0.5]))]));
    n1.add(mk(neckG(0.046, 0.036), vcM(), { ink: false }));
    const n2 = new T.Group(); n2.position.y = 0.3; n1.add(n2);
    n2.add(mk(neckG(0.036, 0.028), vcM(), { ink: false }));
    const hd = new T.Group(); hd.position.y = 0.3; n2.add(hd);
    hd.add(mk(K3D.geo('ohl-hHead', () => merge([
      pt(SPH(0.065, 12, 8), pale, [0, 0, 0], [0, 0, 0], [0.8, 0.85, 1.3]),
      pt(new T.ConeGeometry(0.026, 0.34, 6), '#e0b040', [0, -0.01, 0.23], [Math.PI / 2, 0, 0]),
      pt(SPH(0.016, 6, 4), '#ffd23a', [0.04, 0.02, 0.04]), pt(SPH(0.016, 6, 4), '#ffd23a', [-0.04, 0.02, 0.04]),
      pt(SPH(0.008, 6, 4), '#141210', [0.052, 0.022, 0.048]), pt(SPH(0.008, 6, 4), '#141210', [-0.052, 0.022, 0.048]),
      pt(SPH(0.035, 8, 6), '#1e2228', [0, 0.04, -0.02], [0, 0, 0], [0.7, 0.5, 1.4]),
      pt(new T.ConeGeometry(0.012, 0.22, 4), '#1e2228', [0, 0.04, -0.14], [-Math.PI / 2 - 0.25, 0, 0]),
    ])), vcM(), { ink: INK, inkW: 0.5 }));
    const fish = prop('fish'); fish.position.set(0, -0.02, 0.36); fish.rotation.set(0, Math.PI / 2, 0); fish.visible = false; hd.add(fish);
    const legs = [];
    for (const sx of [-1, 1]) {
      const p = new T.Group(); p.position.set(sx * 0.06, -0.04, 0.02); body.add(p);
      const l = mk(K3D.geo('ohl-hLeg', () => merge([pt(CYL(0.016, 0.014, 0.95, 5), leg, [0, -0.47, 0]), pt(SPH(0.024, 6, 4), leg, [0, -0.45, 0])])), vcM(), { ink: false }); p.add(l);
      legs.push(p);
    }
    const wings = [];
    const wg = K3D.geo('ohl-hWing', () => {
      const s = new T.Shape(); s.moveTo(0, 0.12); s.quadraticCurveTo(0.35, 0.18, 0.78, 0.02); s.lineTo(0.72, -0.05); s.lineTo(0.62, -0.02); s.lineTo(0.55, -0.12); s.lineTo(0.44, -0.08); s.lineTo(0.34, -0.18); s.quadraticCurveTo(0.12, -0.18, 0, -0.14); s.closePath();
      return new T.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }).rotateX(Math.PI / 2);
    });
    for (const sx of [-1, 1]) {
      const p = new T.Group(); p.position.set(sx * 0.1, 0.06, 0.02); body.add(p);
      const w = mk(wg, tm('#7f8b98'), { ink: INK, inkW: 0.5 }); if (sx < 0) { w.rotation.y = Math.PI; } p.add(w);
      p.visible = false; wings.push({ p, sx });
    }
    return { g, body, n1, n2, hd, legs, wings, fish, ph: rnd() * 6 };
  }
  // pose a heron: mode 'stand' | 'walk' | 'strike' | 'reach' | 'gulp' | 'fly'; k (0..1) for strike/reach/gulp
  function poseHeron(H, mode, k, t, dt) {
    const { n1, n2, hd, legs, wings, body } = H;
    let a1 = 0.3, a2 = -0.95, ah = 0;
    if (mode === 'strike') { const s = Math.sin(Math.min(1, k) * Math.PI); a1 = 0.3 + s * 1.0; a2 = -0.95 + s * 1.15; }
    else if (mode === 'reach') { a1 = 0.1 - k * 0.2; a2 = -0.3 + k * 0.3; }
    else if (mode === 'gulp') { a1 = -0.1; a2 = -0.3; ah = -1.3 * Math.sin(Math.min(1, k) * Math.PI); }
    else if (mode === 'fly') { a1 = -0.9; a2 = 2.1; }
    else { a1 = 0.2 + Math.sin(t * 0.6 + H.ph) * 0.05; a2 = -0.72 + Math.sin(t * 0.6 + H.ph) * 0.04; }
    n1.rotation.x = a1; n2.rotation.x = a2;
    hd.rotation.x = -(a1 + a2) + (mode === 'strike' ? Math.sin(Math.min(1, k) * Math.PI) * 0.7 : 0) + ah;
    hd.rotation.y = mode === 'stand' ? Math.sin(t * 0.4 + H.ph) * 0.5 : 0;
    n2.scale.set(mode === 'gulp' && k > 0.4 ? 1.35 : 1, 1, mode === 'gulp' && k > 0.4 ? 1.35 : 1);
    const walk = mode === 'walk';
    legs.forEach((l, i) => { l.rotation.x = walk ? Math.sin(t * 5 + i * Math.PI) * 0.35 : mode === 'fly' ? -1.3 : 0; });
    body.position.y = 0.92 + (walk ? Math.abs(Math.sin(t * 5)) * 0.02 : 0);
    body.rotation.x = mode === 'fly' ? -0.2 : 0;
    for (const w of wings) {
      w.p.visible = mode === 'fly';
      if (mode === 'fly') w.p.rotation.set(0, 0, w.sx * Math.sin(t * 7 + H.ph) * 0.8);
    }
  }
  const duckGeo = (baby) => K3D.geo('ohl-duck|' + (baby ? 1 : 0), () => baby ? merge([
    pt(SPH(0.065, 10, 8), '#d6b65a', [0, 0.045, 0], [0, 0, 0], [0.9, 0.75, 1.2]),
    pt(SPH(0.042, 10, 8), '#e4c868', [0, 0.1, 0.06]),
    pt(new T.ConeGeometry(0.014, 0.035, 5), '#c8882a', [0, 0.095, 0.105], [Math.PI / 2, 0, 0]),
    pt(SPH(0.008, 6, 4), '#141210', [0.03, 0.11, 0.08]), pt(SPH(0.008, 6, 4), '#141210', [-0.03, 0.11, 0.08]),
  ]) : merge([
    pt(SPH(0.15, 14, 10), '#8a6a4a', [0, 0.07, 0], [0, 0, 0], [0.85, 0.62, 1.45]),
    pt(SPH(0.11, 12, 8), '#c8b8a0', [0, 0.05, 0.08], [0, 0, 0], [0.85, 0.6, 1.1]),
    pt(SPH(0.07, 10, 8), '#4a3a2a', [0, 0.11, -0.2], [0.5, 0, 0], [0.7, 0.5, 1.2]),
    pt(SPH(0.06, 12, 8), '#2a6a44', [0, 0.25, 0.17]),
    pt(new T.TorusGeometry(0.045, 0.012, 4, 12), '#f0ece0', [0, 0.19, 0.15], [Math.PI / 2 - 0.4, 0, 0]),
    pt(SPH(0.03, 8, 6), '#e8b040', [0, 0.23, 0.25], [0, 0, 0], [0.9, 0.45, 1.6]),
    pt(SPH(0.04, 8, 6), '#3a5aa8', [0.1, 0.11, -0.05], [0, 0, 0], [0.3, 0.5, 1.2]), pt(SPH(0.04, 8, 6), '#3a5aa8', [-0.1, 0.11, -0.05], [0, 0, 0], [0.3, 0.5, 1.2]),
    pt(SPH(0.01, 6, 4), '#141210', [0.045, 0.265, 0.21]), pt(SPH(0.01, 6, 4), '#141210', [-0.045, 0.265, 0.21]),
  ]));
  const frogGeo = () => K3D.geo('ohl-frog', () => merge([
    pt(SPH(0.07, 12, 8), '#5f9a3a', [0, 0.04, 0], [-0.3, 0, 0], [1, 0.7, 1.3]),
    pt(SPH(0.05, 10, 6), '#d8d8a0', [0, 0.02, 0.03], [-0.3, 0, 0], [0.9, 0.5, 1.1]),
    pt(SPH(0.026, 8, 6), '#5f9a3a', [0.035, 0.085, 0.05]), pt(SPH(0.026, 8, 6), '#5f9a3a', [-0.035, 0.085, 0.05]),
    pt(SPH(0.016, 8, 6), '#e8c040', [0.04, 0.092, 0.064]), pt(SPH(0.016, 8, 6), '#e8c040', [-0.04, 0.092, 0.064]),
    pt(SPH(0.009, 6, 4), '#141210', [0.043, 0.094, 0.077]), pt(SPH(0.009, 6, 4), '#141210', [-0.043, 0.094, 0.077]),
    pt(SPH(0.035, 8, 6), '#4a8030', [0.07, 0.02, -0.04], [0, 0, 0], [0.7, 0.6, 1.5]), pt(SPH(0.035, 8, 6), '#4a8030', [-0.07, 0.02, -0.04], [0, 0, 0], [0.7, 0.6, 1.5]),
    pt(SPH(0.012, 6, 4), '#2e5a20', [0.02, 0.07, -0.03]), pt(SPH(0.014, 6, 4), '#2e5a20', [-0.025, 0.066, -0.06]),
  ]));
  const turtleGeo = () => K3D.geo('ohl-turtle', () => merge([
    pt(new T.SphereGeometry(0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#5a6a3a', [0, 0, 0], [0, 0, 0], [0.85, 0.55, 1.1]),
    pt(CYL(0.112, 0.112, 0.02, 14), '#c8b070', [0, 0.005, 0], [0, 0, 0], [0.85, 1, 1.1]),
    pt(SPH(0.035, 8, 6), '#7a8a5a', [0, 0.02, 0.16], [0, 0, 0], [0.9, 0.8, 1.3]),
    pt(SPH(0.007, 6, 4), '#141210', [0.022, 0.032, 0.18]), pt(SPH(0.007, 6, 4), '#141210', [-0.022, 0.032, 0.18]),
    ...[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => pt(SPH(0.03, 6, 4), '#6a7a4a', [x * 0.1, 0.005, z * 0.09], [0, 0, 0], [1.4, 0.4, 0.9])),
  ]));
  const kingGeo = () => K3D.geo('ohl-king', () => merge([
    pt(SPH(0.05, 10, 8), '#2a8ac8', [0, 0.06, 0], [0.3, 0, 0], [0.9, 0.9, 1.4]),
    pt(SPH(0.042, 10, 8), '#e8803a', [0, 0.045, 0.02], [0.3, 0, 0], [0.85, 0.8, 1.2]),
    pt(SPH(0.038, 10, 8), '#2a7ab8', [0, 0.12, 0.04]),
    pt(SPH(0.018, 6, 4), '#f2f0e8', [0.03, 0.105, 0.065]), pt(SPH(0.018, 6, 4), '#f2f0e8', [-0.03, 0.105, 0.065]),
    pt(new T.ConeGeometry(0.012, 0.09, 5), '#1a1a1a', [0, 0.115, 0.115], [Math.PI / 2, 0, 0]),
    pt(new T.ConeGeometry(0.02, 0.07, 4), '#1f6aa8', [0, 0.03, -0.08], [-Math.PI / 2 - 0.4, 0, 0], [1, 1, 0.5]),
    pt(SPH(0.006, 6, 4), '#141210', [0.024, 0.13, 0.07]), pt(SPH(0.006, 6, 4), '#141210', [-0.024, 0.13, 0.07]),
  ]));
  function reedBoat(L, x, z, rot) {
    const b = new T.Group(); b.position.set(x, WY + 0.02, z); b.rotation.y = rot; b.userData.live = true; L.root.add(b);
    const hull = mk(K3D.geo('ohl-boat', () => { const s = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); s.scale(0.45, 0.32, 1.5); return s; }), K3D.mat('ohl|boatM', () => K3D.toon('#b09a62', { side: T.DoubleSide })), { ink: '#4a3a1e', inkW: 0.7 });
    hull.position.y = 0.22; b.add(hull);
    for (const zz of [-1.1, 0, 1.1]) { const band = mk(K3D.geo('ohl-boatBand', () => new T.TorusGeometry(0.4, 0.03, 4, 12, Math.PI).rotateZ(Math.PI)), tm('#6a5232'), { ink: false }); const k = Math.sqrt(1 - (zz / 1.5) * (zz / 1.5)); band.position.set(0, 0.22, zz); band.scale.set(k * 1.14, k * 0.82, 1); b.add(band); } // ties hugging the hull
    for (const e of [-1, 1]) { const tip = mk(K3D.geo('ohl-boatTip', () => new T.ConeGeometry(0.1, 0.5, 6)), tm('#a08a52')); tip.position.set(0, 0.3, e * 1.45); tip.rotation.x = e * -1.1; b.add(tip); }
    b.userData.bob = rnd() * 6;
    return b;
  }

  /* ======================= where things can go ======================= */
  const dens = (x, z) => 0.5 + 0.3 * Math.sin(x * 0.21 + z * 0.13) * Math.cos(z * 0.17 - x * 0.07) + 0.2 * Math.sin(x * 0.53 + 1.3) * Math.sin(z * 0.41);
  function clearOf(x, z, SC, m = 0) {
    if (HM.roadNear(x, z).d < 3.2 + m) return false;
    if (Math.hypot(x - CL.x, z - CL.z) < CL.r + 1.5 + m || Math.hypot(x - TP.x, z - TP.z) < TP.r + 2 + m) return false;
    if (Math.hypot(x - HM.arenas.clear.body.x, z - HM.arenas.clear.body.z) < 6) return false;
    if (x > -9 && x < 9 && z > -1.5 && z < 7.5) return false;
    if (SC.huts.some(h => Math.hypot(h.position.x - x, h.position.z - z) < 3.0)) return false;
    if (HM.rise.some(([rx, rz]) => Math.hypot(rx - x, rz - z) < 2.2)) return false;
    return true;
  }
  const openWater = (x, z, SC) => dens(x, z) < 0.33 && clearOf(x, z, SC);
  function findSpot(SC, cx, cz, r0, r1, pred, tries = 80) {
    for (let i = 0; i < tries; i++) { const a = rnd() * Math.PI * 2, r = rr(r0, r1), x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (pred(x, z)) return [x, z]; }
    return null;
  }

  /* ======================= build ======================= */
  function build(K, st, SC) {
    const L = { SC, K, folk: [], herons: [], kings: [], ducks: [], frogs: [], turtles: [], fishes: [], t: 0 };
    L.root = new T.Group(); L.root.userData.live = true; K.add(L.root);
    const add = (o) => { L.root.add(o); return o; };
    const hutPt = (h, lx, ly, lz) => { h.updateMatrixWorld(true); return h.localToWorld(V(lx, ly, lz)); };

    /* ---------- the village ---------- */
    const placeFolk = (f, p, yaw, extra) => { f.g.position.copy(p); f.home = p.clone(); f.yawBase = 0; f.yaw = f.wantYaw = f.homeYaw = yaw; Object.assign(f, extra || {}); add(f.g); L.folk.push(f); return f; };
    // the grandmother at her pot on the west deck (stirs; shakes her ladle at the hydra and at the heron)
    {
      const p = V(-4.95, PL, 3.35);
      const f = placeFolk(folk({ hat: 'scarf', cloth: '#b8664a', prop: 'ladle', size: 1.0, act: 'stir' }), p, Math.PI - 0.15, { role: 'granny', hide: { dy: 0, dz: 0 }, brave: true });
      L.granny = f;
      const pot = new T.Group(); pot.position.set(-5.05, PL, 2.82); pot.userData.live = true; add(pot);
      for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, s = mk(K3D.geo('ohl-potStone', () => { const g = SPH(0.09, 7, 5); g.scale(1, 0.7, 1); return g; }), tm('#8a8478')); s.position.set(Math.sin(a) * 0.2, 0.05, Math.cos(a) * 0.2); pot.add(s); }
      const bowl = mk(K3D.geo('ohl-cauldron', () => new T.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65)), tm('#4a3a2c', { side: T.DoubleSide })); bowl.position.y = 0.3; pot.add(bowl);
      const soup = new T.Mesh(K3D.geo('ohl-soup', () => new T.CircleGeometry(0.17, 14).rotateX(-Math.PI / 2)), tm('#9a7a3a')); soup.position.y = 0.39; pot.add(soup);
      const fl = O.flame(0.28); fl.position.y = 0.04; pot.add(fl); L.potFlame = fl; L.potAt = V(-5.05, PL + 0.45, 2.82);
    }
    // the jar peeper (opening: peeps out and points to the marsh)
    {
      const jar = new T.Group(); jar.position.set(3.4, PL, 0.95); jar.userData.live = true; add(jar);
      const pts = [[0.0, 0], [0.2, 0.02], [0.33, 0.2], [0.36, 0.42], [0.3, 0.68], [0.2, 0.8], [0.22, 0.86], [0.24, 0.88]].map(([r, y]) => new T.Vector2(r, y));
      const jm = mk(K3D.geo('ohl-pithos', () => new T.LatheGeometry(pts, 22)), K3D.mat('ohl|pithos', () => K3D.toon('#ffffff', { side: T.DoubleSide, map: K3D.paint('ohl-pithosTex', 256, 128, (c, w, h) => {
        c.fillStyle = '#c0703e'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#2a1e16'; c.fillRect(0, h * 0.28, w, 5); c.fillRect(0, h * 0.62, w, 3);
        for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, h * 0.36); c.lineTo(x + 8, h * 0.5); c.lineTo(x + 16, h * 0.36); c.strokeStyle = '#2a1e16'; c.lineWidth = 3; c.stroke(); }
        c.fillStyle = 'rgba(80,90,50,0.45)'; c.fillRect(0, h * 0.86, w, h * 0.14);
      }) })), { ink: INK, inkW: 0.6 });
      jar.add(jm);
      const lid = mk(K3D.geo('ohl-jarLid', () => CYL(0.25, 0.25, 0.04, 16)), tm('#a85e34')); lid.position.set(0.42, 0.06, 0.18); lid.rotation.set(1.3, 0, 0.3); jar.add(lid);
      const f = placeFolk(folk({ hat: 'cone', cloth: '#3f6fa0', size: 0.9 }), V(3.4, PL + 0.5, 0.95), 0, { role: 'peeper', hide: { dy: -0.66, dz: 0 } });
      L.peeper = f; f.fearS = 1;
    }
    // two children daring each other to the edge of the east deck
    L.kids = [
      placeFolk(folk({ hat: 'sprig', cloth: '#e0b84a', size: 0.72 }), V(6.8, PL, 0.7), Math.PI, { role: 'kidA', hide: { dy: -0.2, dz: 0 } }),
      placeFolk(folk({ hat: 'sprig', cloth: '#c8553d', size: 0.68 }), V(6.3, PL, 1.3), Math.PI - 0.4, { role: 'kidB', hide: { dy: -0.2, dz: 0 } }),
    ];
    // the sign painter on a reed raft and a crate, adding more teeth
    {
      const raft = mk(K3D.geo('ohl-raft', () => CYL(0.5, 0.52, 0.12, 14)), tm('#b39a5c')); raft.position.set(2.8, PL - 0.06, -1.3); raft.userData.live = true; add(raft);
      const crate = mk(K3D.geo('ohl-crate', () => new T.BoxGeometry(0.42, 0.44, 0.38)), tm('#8a6a44')); crate.position.set(2.62, PL + 0.22, -1.12); crate.rotation.y = -0.2; crate.userData.live = true; add(crate);
      const f = placeFolk(folk({ hat: 'cone', cloth: '#ece4cc', prop: 'brush', band: '#c84a3a' }), V(2.62, PL + 0.44, -1.12), Math.PI - 0.2, { role: 'painter', act: 'paint', hide: { dy: -0.3, dz: 0 } });
      L.painter = f;
    }
    // the school: the teacher at the chalk board, two pupils on the benches
    {
      const h = SC.huts[4], fy = h.userData.fy, ry = h.rotation.y;
      placeFolk(folk({ hat: 'band', cloth: '#4f8a7a', prop: 'stick' }), hutPt(h, 0.85, fy + 0.06, -0.7), ry + 0.3, { role: 'teacher', act: 'teach', hide: { dy: -0.25, dz: 0 } });
      placeFolk(folk({ hat: 'sprig', size: 0.66 }), hutPt(h, -0.45, fy + 0.335, 0.08), ry + Math.PI, { role: 'pupil', act: 'raise', hide: { dy: -0.18, dz: 0 } });
      placeFolk(folk({ hat: 'sprig', size: 0.64 }), hutPt(h, 0.35, fy + 0.335, 0.63), ry + Math.PI, { role: 'pupil', act: 'sit', hide: { dy: -0.18, dz: 0 } });
    }
    // villagers in their doorways (slip behind the curtain to hide)
    for (const [i, lx] of [[0, 0], [2, 0.1], [6, -0.1], [7, 0], [1, 0.1]]) {
      const h = SC.huts[i]; if (!h) continue;
      const fy = h.userData.fy, D = h.userData.D;
      placeFolk(folk({}), hutPt(h, lx, fy + 0.06, D / 2 + 0.14), h.rotation.y, { role: 'door', hide: { dy: 0, dz: -0.5 } });
    }
    // reed boats moored by the village, with someone in some
    L.boats = [];
    for (const [x, z, r, who] of [[-9.5, -5.5, 0.6, 1], [11.5, -5.0, -0.4, 0], [-14.0, 2.8, 1.4, 1], [7.0, -14.5, 0.2, 1]]) {
      if (!clearOf(x, z, SC, -3)) { /* the village rings are close: moored boats may sit by the huts */ }
      const b = reedBoat(L, x, z, r); L.boats.push(b);
      if (who) { const f = folk({ hat: rnd() < 0.5 ? 'wide' : 'cone' }); f.g.position.set(0, 0.12, 0.35); f.home = null; f.yaw = f.wantYaw = f.homeYaw = 0; f.inBoat = b; f.role = 'boat'; f.hide = { dy: -0.34, dz: 0 }; b.add(f.g); L.folk.push(f); }
    }
    // the fisherman: his boat tips when something big bites
    {
      const b = reedBoat(L, -5.6, -7.6, -0.3); L.fisher = { b };
      const f = folk({ hat: 'wide', cloth: '#d88a3a' }); f.g.position.set(0, 0.12, -0.5); f.yaw = f.wantYaw = f.homeYaw = Math.PI / 2; f.role = 'fisher'; f.act = 'fish'; f.hide = { dy: -0.3, dz: 0 }; f.inBoat = b; b.add(f.g); L.folk.push(f); L.fisher.f = f;
      const rod = new T.Group(); rod.position.set(0.15, 0.4, -0.5); b.add(rod);
      const rm = mk(K3D.geo('ohl-rod', () => CYL(0.008, 0.016, 2.2, 5).translate(0, 1.1, 0)), tm('#8a6a44'), { ink: false }); rod.add(rm); rod.rotation.set(0, 0, -1.0);
      const line = new T.Mesh(K3D.geo('ohl-line', () => CYL(0.004, 0.004, 1, 3).translate(0, -0.5, 0)), tm('#e8e4d8')); b.add(line);
      const flt = mk(K3D.geo('ohl-float', () => merge([pt(SPH(0.04, 8, 6), '#e83a2a', [0, 0.02, 0]), pt(SPH(0.04, 8, 6), '#f2eee4', [0, -0.02, 0], [0, 0, 0], [1, 0.6, 1])])), vcM(), { ink: false }); add(flt);
      const fish = mk(fishGeo(), vcM(), { ink: INK, inkW: 0.4 }); fish.scale.setScalar(1.6); fish.visible = false; add(fish);
      Object.assign(L.fisher, { rod, line, flt, fish, n: 0 });
    }

    /* ---------- reed folk along the way and round the arenas ---------- */
    for (const [s, o] of [[5.5, -3.6], [13.5, 3.4], [23.5, -3.3], [36.5, 3.6], [45.5, -3.4], [54.5, 3.3], [68.5, -3.5]]) {
      const [x, z] = HM.beside(s, o), r = HM.roadAt(s);
      const yaw = Math.atan2(-o * -r.dz, -o * r.dx); // face the road
      placeFolk(folk({}), V(x, WY - 0.16, z), yaw, { role: 'reed', hide: { dy: -0.36, dz: 0 }, shy: 3.2 });
    }
    // spectators in boats round the clearing and the temple, and two on the clearing's old slab
    for (const [c, r, angs] of [[CL, CL.r + 2.2, [-0.95, -1.75, 1.45]], [TP, TP.r + 2.6, [-1.25, -0.75, 0.8, 1.3]]]) {
      for (const a of angs) {
        const x = c.x + Math.sin(a) * r, z = c.z - Math.cos(a) * r;
        if (!clearOf(x, z, SC, -1.5)) continue;
        const b = reedBoat(L, x, z, a + Math.PI / 2); L.boats.push(b);
        const n = rnd() < 0.5 ? 2 : 1;
        const face = Math.atan2(c.x - x, c.z - z) - b.rotation.y; // toward the fight, in the boat's own frame
        for (let i = 0; i < n; i++) { const f = folk({}); f.g.position.set(0, 0.12, n === 2 ? (i ? -0.45 : 0.45) : 0); f.home = null; f.yaw = f.wantYaw = f.homeYaw = face; f.inBoat = b; f.role = 'boat'; f.hide = { dy: -0.36, dz: 0 }; f.arena = c === CL ? 'clear' : 'temple'; b.add(f.g); L.folk.push(f); }
      }
    }

    /* ---------- the owl ---------- */
    {
      const g = O.owl(); g.scale.setScalar(1.15); add(g);
      const perches = [{ x: SC.milestoneTop.x, y: SC.milestoneTop.y + 0.04, z: SC.milestoneTop.z, s: -2 }];
      for (const want of [12, 25, 39, 52, 66]) {
        let best = null; for (const p of SC.posts) if (p.top > 0.5 && Math.abs(p.s - want) < 4 && (!best || Math.abs(p.s - want) < Math.abs(best.s - want))) best = p;
        if (best) perches.push({ x: best.x, y: best.top + 0.02, z: best.z, s: best.s });
      }
      perches.push({ x: 7.5, y: 1.78, z: -79.5, s: 78, arena: 'clear' });
      const bc = HM.columns.filter(c => c.vis && c.vis.broken).sort((a, b) => b.z - a.z)[0];
      perches.push(bc ? { x: bc.x, y: bc.vis.h + 0.02, z: bc.z, s: 120, arena: 'temple' } : { x: TP.x + 9, y: 4, z: TP.z + 6, s: 120, arena: 'temple' });
      L.owl = { g, perches, at: 0, mode: 'perch', pos: V(perches[0].x, perches[0].y, perches[0].z), yaw: -0.6, fl: null, circleT: 0 };
      g.position.copy(L.owl.pos);
    }

    /* ---------- herons ---------- */
    {
      // the thief by the drying rack in the village
      const h = heron(); add(h.g);
      const rack = { x: -5.6, z: -3.2, r: 0.3 };
      const toW = (lx, lz) => V(rack.x + lx * Math.cos(rack.r) + lz * Math.sin(rack.r), WY - 0.26, rack.z - lx * Math.sin(rack.r) + lz * Math.cos(rack.r));
      h.home = toW(1.7, -1.4); h.rackAt = toW(0.25, -0.62); h.role = 'thief'; h.g.position.copy(h.home); h.yaw = -2.4; h.state = 'stand'; h.ph = 0; L.herons.push(h);
      L.rack = rack;
      for (const [cx, cz] of [[-6, -24], [7, -46], [-9, -70], [16, -98], [26, -122]]) {
        const sp = findSpot(SC, cx, cz, 0, 7, (x, z) => clearOf(x, z, SC) && dens(x, z) < 0.42);
        if (!sp) continue;
        const hh = heron(); add(hh.g); hh.home = V(sp[0], WY - 0.26, sp[1]); hh.g.position.copy(hh.home); hh.yaw = rr(-3, 3); hh.state = 'stand'; hh.next = rr(3, 8); L.herons.push(hh);
      }
    }
    /* ---------- kingfishers on tall posts ---------- */
    {
      const used = new Set(L.owl.perches.map(p => p.s));
      const tall = SC.posts.filter(p => p.top > 0.5 && !used.has(p.s));
      for (const want of [7, 31, 47, 61]) {
        const p = tall.filter(q => Math.abs(q.s - want) < 5)[0]; if (!p) continue;
        const g = mk(kingGeo(), vcM(), { ink: INK, inkW: 0.4 }); g.userData.live = true; add(g); g.scale.setScalar(1.2);
        const [dx, dz] = HM.beside(p.s, p.o * (HM.ROAD_W / 2 + 1.4));
        L.kings.push({ g, post: p, dv: V(dx, WY, dz), state: 'perch', t: rr(2, 8), yaw: Math.atan2(dx - p.x, dz - p.z) });
      }
    }
    /* ---------- ducks with ducklings ---------- */
    for (const [cx, cz, n] of [[-12, -22, 5], [11, -56, 4], [-14, -96, 3]]) {
      const sp = findSpot(SC, cx, cz, 0, 9, (x, z) => [0, 1.6, 3.2, 4.8].every(a => openWater(x + Math.sin(a) * 2.6, z + Math.cos(a) * 1.8, SC)));
      if (!sp) continue;
      const fam = { cx: sp[0], cz: sp[1], rx: 2.6, rz: 1.8, a: rnd() * 6, sp: 0.18, hurry: 0, ring: 0, birds: [] };
      for (let i = 0; i <= n; i++) { const m = mk(duckGeo(i > 0), vcM(), { ink: INK, inkW: i ? 0.35 : 0.45 }); m.userData.live = true; add(m); fam.birds.push(m); }
      L.ducks.push(fam);
    }
    /* ---------- frogs on lily pads by the road and the arenas ---------- */
    {
      const pads = [];
      const spots = [];
      for (let s = 3; s < HM.roadLen - 2; s += rr(5, 9)) { const o = (rnd() < 0.5 ? -1 : 1) * rr(2.0, 2.6); spots.push(HM.beside(s, o)); }
      for (let i = 0; i < 4; i++) { const a = rr(-1.4, 1.4); spots.push([CL.x + Math.sin(a) * (CL.r + 0.9), CL.z + Math.cos(a) * (CL.r + 0.9)]); }
      for (let i = 0; i < 4; i++) { const a = rr(-2, 2) + Math.PI; spots.push([TP.x + Math.sin(a) * (TP.r + 1.0), TP.z + Math.cos(a) * (TP.r + 1.0)]); }
      for (const [x, z] of spots) {
        if (HM.roadNear(x, z).d < 1.75) continue;
        const g = mk(frogGeo(), vcM(), { ink: INK, inkW: 0.35 }); g.userData.live = true; add(g); g.scale.setScalar(1.3);
        const yaw = rr(0, 6.28);
        L.frogs.push({ g, home: V(x, WY + 0.02, z), pos: V(x, WY + 0.02, z), yaw, state: 'sit', t: 0, ph: rnd() * 6 });
        pads.push([x, z, rnd() * 6.28, rr(0.85, 1.15)]);
      }
      const padG = K3D.geo('ohl-pad', () => new T.CircleGeometry(0.24, 18, 0.35, Math.PI * 2 - 0.35).rotateX(-Math.PI / 2));
      const im = new T.InstancedMesh(padG, K3D.mat('ohl|pad', () => K3D.toon('#4f8a3a', { side: T.DoubleSide })), pads.length);
      pads.forEach(([x, z, r, s], i) => { m4.compose(V(x, WY + 0.012, z), q4.setFromAxisAngle(V(0, 1, 0), r), V(s, 1, s)); im.setMatrixAt(i, m4); });
      im.receiveShadow = true; im.castShadow = false; im.computeBoundingSphere(); im.userData.live = true; add(im);
    }
    /* ---------- turtles basking (on the mossy log, on fallen columns) ---------- */
    {
      const spots = [];
      for (const f of HM.feat.roots) for (const lx of [-1.42, 1.48]) { const sg = Math.sign(lx); spots.push([f.x + lx * Math.cos(f.rot), PL + 0.38, f.z - lx * Math.sin(f.rot), Math.atan2(sg * Math.cos(f.rot), -sg * Math.sin(f.rot))]); }
      for (const c of HM.columns) if (c.fallen) { const u = c.flen / 2 - 0.5; const ends = [[c.fx + Math.sin(c.frot) * u, c.fz + Math.cos(c.frot) * u], [c.fx - Math.sin(c.frot) * u, c.fz - Math.cos(c.frot) * u]].sort((a, b) => Math.hypot(b[0] - TP.x, b[1] - TP.z) - Math.hypot(a[0] - TP.x, a[1] - TP.z)); spots.push([ends[0][0], 0.9, ends[0][1], c.frot]); }
      for (const [x, y, z, r] of spots) { const g = mk(turtleGeo(), vcM(), { ink: INK, inkW: 0.4 }); g.userData.live = true; g.position.set(x, y, z); g.rotation.y = r; add(g); L.turtles.push({ g, home: V(x, y, z), yaw: r, state: 'bask', t: 0 }); }
    }
    /* ---------- dragonflies (instanced), fish that jump, flocks of birds ---------- */
    {
      const N = 30;
      const bodyG = K3D.geo('ohl-dfBody', () => merge([pt(CYL(0.008, 0.013, 0.24, 6), '#ffffff', [0, 0, -0.04], [Math.PI / 2, 0, 0]), pt(SPH(0.022, 8, 6), '#ffffff', [0, 0, 0.09]), pt(SPH(0.016, 6, 4), '#ffffff', [0, 0, 0.05])]));
      const bm = new T.InstancedMesh(bodyG, K3D.mat('ohl|df', () => K3D.toon('#ffffff')), N);
      const wingG = K3D.geo('ohl-dfWing', () => { const parts = []; for (const [z, l] of [[0.045, 0.17], [0.0, 0.15]]) for (const sx of [-1, 1]) parts.push(pt(SPH(1, 8, 4), '#ffffff', [sx * l / 2, 0.012, z], [0, sx * -0.12, 0], [l / 2, 0.002, 0.024])); return merge(parts); });
      const wm = new T.InstancedMesh(wingG, K3D.mat('ohl|dfWing', () => { const m = K3D.toon('#e8f2f8', { transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide }); return m; }), N);
      bm.frustumCulled = wm.frustumCulled = false; bm.castShadow = wm.castShadow = false; bm.userData.live = wm.userData.live = true;
      const cols = ['#2a7ad8', '#d84a2a', '#3aa860', '#e8b030', '#2ab0c8'];
      L.df = { bm, wm, list: [] };
      for (let i = 0; i < N; i++) { bm.setColorAt(i, new T.Color(cols[i % cols.length])); L.df.list.push({ p: V(0, -50, 0), tgt: V(), anc: null, t: rnd(), yaw: 0, ph: rnd() * 6 }); }
      add(bm); add(wm);
      for (let i = 0; i < 3; i++) { const m = mk(fishGeo(), vcM(), { ink: INK, inkW: 0.4 }); m.scale.setScalar(1.8); m.visible = false; m.userData.live = true; add(m); L.fishes.push({ m, t: -1 }); }
      L.fishNext = 1.5;
      // birds: dark silhouettes against the sky (flat so they fade into the haze), flapping by scaling their wing tips
      const birdG = K3D.geo('ohl-bird', () => {
        const p = [0, 0, 0.1, 0.03, 0, 0, 0, 0, -0.12, 0, 0, 0.1, 0, 0, -0.12, -0.03, 0, 0, 0, 0, 0.05, -0.24, 0.06, -0.05, 0, 0, -0.05, 0, 0, 0.05, 0, 0, -0.05, 0.24, 0.06, -0.05];
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
      });
      const NB = 70;
      const bim = new T.InstancedMesh(birdG, K3D.mat('ohl|bird', () => K3D.flat('#3a3632', { side: T.DoubleSide })), NB);
      bim.frustumCulled = false; bim.castShadow = false; bim.userData.live = true; add(bim);
      L.birds = { im: bim, list: Array.from({ length: NB }, () => ({ on: false, p: V(), v: V(), ph: rnd() * 6, life: 0, s: 1 })), next: 25 };
    }
    // smoke from two hut roofs (someone's still cooking)
    L.chims = [SC.huts[0], SC.huts[6]].filter(Boolean).map(h => V(h.position.x, h.userData.fy + 1.55 + 1.25, h.position.z));
    L.lastPart = st.part;
    return L;
  }

  /* ======================= update ======================= */
  function heroesB() { return G.players.map(p => p.b3); }
  function update(L, st, dt, t) {
    const SC = L.SC, H = heroesB(), at = SC.cam.at;
    const live = st.heads.filter(h => h.state !== 'dead' && h.state !== 'under');
    const heroD = (x, z) => Math.min(...H.map(b => Math.hypot(b.x - x, b.z - z)));
    const nearHero = (x, z) => { let best = null, d = 1e9; for (const b of H) { const e = Math.hypot(b.x - x, b.z - z); if (e < d) { d = e; best = b; } } return { b: best, d }; };
    const open = st.phase === 'open', u = st.phaseT || 0;

    /* ---------- folk ---------- */
    for (const f of L.folk) {
      const w = f.inBoat ? f.inBoat.localToWorld(tmp.set(0, 0, 0)) : f.g.position;
      if (Math.hypot(w.x - at.x, w.z - at.z) > 60) { f.g.visible = false; continue; }
      f.g.visible = true;
      f.fearT = Math.max(0, f.fearT - dt); f.cheerT = Math.max(0, f.cheerT - dt); f.waveT = Math.max(0, f.waveT - dt);
      let fear = f.fearT > 0 ? 1 : 0;
      let headNear = null;
      for (const hd of live) { const d = Math.hypot(hd.hx - w.x, hd.hz - w.z); if (d < 13) { fear = Math.max(fear, d < 9 ? 1 : 0.8); headNear = hd; } }
      if (f.arena && st.arena === f.arena) fear = Math.max(fear, 0.75);
      const nh = nearHero(w.x, w.z);
      if (f.shy && nh.d < f.shy) fear = Math.max(fear, 0.7);
      // peeks: a frightened villager comes up for a look now and then
      f.peek -= dt; if (f.peek < 0) f.peek = 2.5 + rnd() * 3;
      if (fear > 0 && fear < 1.01 && f.peek < 0.9 && !f.brave) fear = Math.min(fear, 0.42);
      // waving at the heroes as they come by
      const inR = nh.d < 7 && nh.d > 1.2;
      if (inR && !f.heroIn && !open) f.waveT = 3.2;
      f.heroIn = inR;
      // the face: a head if near, else the nearest hero if close, else home
      let yawW = f.homeYaw;
      const yb = f.inBoat ? f.inBoat.rotation.y : 0;
      if (headNear) yawW = Math.atan2(headNear.hx - w.x, headNear.hz - w.z) - yb;
      else if (nh.d < 12 && f.role !== 'teacher' && f.role !== 'pupil' && f.role !== 'painter' && f.role !== 'granny' && f.role !== 'fisher') yawW = Math.atan2(nh.b.x - w.x, nh.b.z - w.z) - yb;
      f.wantYaw = f.role === 'door' ? f.homeYaw + Math.max(-0.6, Math.min(0.6, ang(yawW - f.homeYaw))) : yawW;
      // roles
      f.point = false;
      if (f.role === 'peeper') {
        if (open) {
          fear = u < 5.2 ? 1 : u < 5.9 ? 1 - (u - 5.2) / 0.7 : u < 8.4 ? 0 : 1;
          if (u > 6.0 && u < 8.4) { f.point = true; f.wantYaw = Math.atan2(-8 - w.x, -58 - w.z); }
          else f.wantYaw = Math.atan2(-w.x, 3.6 - w.z);
        } else fear = nh.d < 2.2 ? 1 : nh.d < 9 ? (f.peek < 1.6 ? 0.1 : 0.9) : 1;
      } else if (f.role === 'granny') {
        const heronThief = L.herons[0] && L.herons[0].snatchT > 0;
        f.act = (f.fearT > 0 || headNear || heronThief) ? 'shake' : 'stir';
        f.wantYaw = heronThief ? Math.atan2(L.herons[0].g.position.x - w.x, L.herons[0].g.position.z - w.z) : f.fearT > 0 ? Math.atan2(-w.x, -30 - w.z) : f.homeYaw;
        fear = 0;
      } else if (f.role === 'painter') {
        if (nh.d < 4 && !open) { f.act = null; f.waveT = Math.max(f.waveT, 0.2); f.wantYaw = Math.atan2(nh.b.x - w.x, nh.b.z - w.z); } else { f.act = 'paint'; f.wantYaw = f.homeYaw; }
      } else if (f.role === 'kidA' || f.role === 'kidB') {
        kids(L, f, t, dt);
      }
      // a head sealed or the beast beaten: they forget to be afraid and come up cheering (unless a head is right there)
      if (f.cheerT > 0 && !headNear && f.role !== 'peeper') fear = 0;
      f.fearS += (fear - f.fearS) * Math.min(1, dt * (fear > f.fearS ? 9 : 2.2));
      poseFolk(f, dt, t, L);
    }
    fisher(L, st, dt, t);
    if (L.potFlame) { L.potFlame.set(true, t, 0.8); if (Math.random() < dt * 2) SC.pfx.emit('steam', L.potAt.x + rr(-0.1, 0.1), L.potAt.y, L.potAt.z, 0, 0.5, 0, 2.2, 0.5); }
    for (const c of L.chims) if (Math.hypot(c.x - at.x, c.z - at.z) < 45 && Math.random() < dt * 1.6) SC.pfx.emit('smoke', c.x + rr(-0.15, 0.15), c.y, c.z, 0.25, 0.55, 0.05, 4.5, 0.9);
    for (const b of L.boats) { b.position.y = WY + 0.02 + Math.sin(t * 1.1 + b.userData.bob) * 0.03; b.rotation.z = Math.sin(t * 0.9 + b.userData.bob) * 0.04; }

    owl(L, st, dt, t, H);
    herons(L, st, dt, t, H);
    kings(L, st, dt, t, H);
    ducks(L, st, dt, t);
    frogs(L, st, dt, t, H);
    turtles(L, st, dt, t, H);
    dragonflies(L, st, dt, t);
    fishJumps(L, st, dt, t);
    birds(L, st, dt, t);
  }

  function kids(L, f, t, dt) {
    // twelve-second loop: A creeps to the edge and peers over, something splashes, A runs back, both jump
    const u = (L.SC.t + 2) % 12, A = L.kids[0], B = L.kids[1];
    const p0 = V(6.8, PL, 0.7), p1 = V(7.45, PL, -0.05);
    if (f === A) {
      let k = 0;
      if (u < 3) k = sm(u / 3); else if (u < 5.2) k = 1; else if (u < 5.9) k = 1 - sm((u - 5.2) / 0.7); else k = 0;
      f.g.position.lerpVectors(p0, p1, k);
      f.body.rotation.x = u > 3 && u < 5.2 ? 0.45 : 0;
      f.wantYaw = u < 5.2 ? Math.atan2(p1.x - p0.x, p1.z - p0.z) + (u > 3 ? 0.3 : 0) : Math.atan2(B.g.position.x - f.g.position.x, B.g.position.z - f.g.position.z);
      if (u > 5.2 && !f.splashed) { f.splashed = true; L.SC.ring(7.9, -0.7, 0.8); L.SC.pfx.burst('drop', 7.9, WY, -0.7, 10, 1.5, 2.6, 0.8, 0.8, { r: 0.2 }); }
      if (u < 1) f.splashed = false;
      f.cheerT = u > 6 && u < 7.6 ? 0.1 : f.cheerT;
    } else {
      f.wantYaw = Math.atan2(A.g.position.x - f.g.position.x, A.g.position.z - f.g.position.z);
      f.body.rotation.z = u > 1 && u < 5 ? Math.sin(L.SC.t * 3) * 0.08 : 0;
      f.cheerT = u > 5.4 && u < 7.6 ? 0.1 : f.cheerT;
      f.act = u > 1 && u < 5.2 ? 'raise' : null;
    }
  }

  function fisher(L, st, dt, t) {
    const F = L.fisher; if (!F) return;
    const b = F.b, f = F.f, u = L.SC.t % 11;
    if (u < 0.1 && !F.counted) { F.n++; F.counted = true; } if (u > 1) F.counted = false;
    const big = F.n % 3 === 2;
    let tip = 0, lift = -0.9, rodZ = -1.0, fishK = -1;
    if (u > 5 && u < 5.6) { lift = -0.9 + Math.sin(u * 30) * 0.05; }
    else if (u >= 5.6 && u < 6.4) { const k = (u - 5.6) / 0.8; lift = -0.9 - 0.9 * sm(k); rodZ = -1.0 + 0.6 * sm(k); tip = (big ? 0.42 : 0.22) * Math.sin(k * Math.PI * 0.5); }
    else if (u >= 6.4 && u < 8.5) { const k = (u - 6.4) / 2.1; lift = -1.8 + k * 0.4; rodZ = -0.4; tip = (big ? 0.42 : 0.22) * Math.exp(-k * 3) * Math.cos(k * 14); fishK = big ? -1 : Math.min(1, k * 2.5); }
    else if (u >= 8.5 && u < 9.5) { const k = (u - 8.5); rodZ = -0.4 - 0.6 * sm(k); lift = -1.4 + 0.5 * sm(k); }
    b.rotation.z = tip + Math.sin(t * 0.9 + b.userData.bob) * 0.04;
    b.position.y = WY + 0.02 + Math.sin(t * 1.1 + b.userData.bob) * 0.03 - Math.abs(tip) * 0.1;
    F.rod.rotation.z = rodZ;
    f.rodLift = lift;
    f.act = big && u > 5.7 && u < 7.4 ? 'windmill' : u >= 7.0 && u < 8.5 && !big ? 'hold' : 'fish';
    // the rod tip, the line down to the float
    b.updateMatrixWorld(true); F.rod.updateMatrixWorld(true);
    const tipW = F.rod.localToWorld(tmp.set(0, 2.2, 0)).clone();
    const fp = tmp2.set(0, 0, 0);
    if (u < 5.6 || u > 9.6) { b.localToWorld(fp.set(2.05, 0, -0.6)); fp.y = WY + 0.02 + Math.sin(t * 2) * 0.01 - (u > 5 && u < 5.6 ? Math.abs(Math.sin(u * 30)) * 0.06 : 0); F.flt.visible = true; }
    else { fp.copy(tipW).add(V(0, -0.7, 0)); F.flt.visible = u > 8.5; }
    if (u > 5.05 && u < 5.12) L.SC.ring(fp.x, fp.z, 0.4);
    if (u > 5.62 && u < 5.69) { L.SC.ring(fp.x, fp.z, big ? 1.4 : 0.7); L.SC.pfx.burst('drop', fp.x, WY, fp.z, big ? 18 : 8, big ? 2.5 : 1.5, 2.8, 0.8, 0.9, { r: 0.2 }); }
    F.flt.position.copy(fp);
    const ln = F.line; b.worldToLocal(tmp.copy(tipW)); ln.position.copy(tmp);
    const dl = b.worldToLocal(fp.clone()).sub(tmp); ln.scale.set(1, dl.length(), 1); ln.quaternion.setFromUnitVectors(V(0, -1, 0), dl.normalize());
    // the catch: a fish swings up on the line into the boat (a big one gets away)
    if (fishK >= 0) { F.fish.visible = true; F.fish.position.lerpVectors(fp, tipW, fishK).add(V(0, -0.2, 0)); F.fish.rotation.set(Math.sin(t * 20) * 0.6, 0, Math.PI / 2); }
    else F.fish.visible = false;
  }

  function owl(L, st, dt, t, H) {
    const W = L.owl, g = W.g, P = W.perches;
    const open = st.phase === 'open', u = st.phaseT || 0;
    let want = W.at;
    if (open) {
      // fly in from the road from Olympus and land on the milestone; look at the heroes, then out to the marsh
      const p1 = V(P[0].x, P[0].y, P[0].z), p0 = V(26, 7.5, 13);
      if (u < 3.3) {
        const k = sm(u / 3.3); g.position.lerpVectors(p0, p1, k); g.position.y += Math.sin(k * Math.PI) * 1.2;
        g.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z);
        g.pose(k < 0.6 ? 'fly' : k < 0.88 ? 'glide' : 'drop', t, dt);
        W.pos.copy(p1); W.at = 0; W.mode = 'perch';
        return;
      }
      g.position.copy(p1);
      const toHero = Math.atan2(-g.position.x, 3.6 - g.position.z);
      g.rotation.y = turn(g.rotation.y, u < 5.6 ? toHero : Math.atan2(-8 - p1.x, -58 - p1.z), dt * 4);
      g.pose(u > 6.4 && u < 8.4 ? 'point' : 'perch', t, dt, { lookAt: u < 4.6 ? 0.5 : 0 });
      return;
    }
    // where it wants to be: a perch ahead of the heroes
    const hs = Math.max(...H.map(b => HM.roadNear(b.x, b.z).s));
    const zMin = Math.min(...H.map(b => b.z));
    if (st.part >= 1 || zMin < -97 || st.fired.templeRise) want = P.length - 1;
    else if (st.arena === 'clear' || zMin < -78) want = P.length - 2;
    else { want = P.length - 2; for (let i = 1; i < P.length - 2; i++) if (P[i].s > hs + 6) { want = i; break; } if (hs < 4) want = 0; }
    if (W.mode === 'circle') {
      W.circleT -= dt;
      const c = P[P.length - 1].arena === 'temple' ? TP : CL;
      const a = t * 0.55; g.position.set(c.x + Math.sin(a) * 9, 10 + Math.sin(t * 0.7) * 0.8, c.z + Math.cos(a) * 9);
      g.rotation.y = a + Math.PI / 2; g.rotation.z = -0.25;
      g.pose(Math.sin(t * 1.3) > 0.6 ? 'fly' : 'glide', t, dt);
      if (W.circleT <= 0 && !(st.arena === 'temple' && st.part >= 1 && W.circleForever)) { W.mode = 'fly'; W.fl = { p0: g.position.clone(), p1: V(P[want].x, P[want].y, P[want].z), t: 0, dur: 2.6 }; W.at = want; g.rotation.z = 0; }
      return;
    }
    if (W.mode === 'perch' && want !== W.at) {
      const p1 = V(P[want].x, P[want].y, P[want].z), d = p1.distanceTo(W.pos);
      W.fl = { p0: W.pos.clone(), p1, t: 0, dur: Math.max(1.2, Math.min(6, d / 6.5)), h: 1.4 + d * 0.06 }; W.mode = 'fly'; W.at = want;
    }
    if (W.mode === 'fly') {
      const F = W.fl; F.t += dt; const k = Math.min(1, F.t / F.dur), e = sm(k);
      g.position.lerpVectors(F.p0, F.p1, e); g.position.y += Math.sin(k * Math.PI) * (F.h || 1.5);
      g.rotation.y = turn(g.rotation.y, Math.atan2(F.p1.x - F.p0.x, F.p1.z - F.p0.z), dt * 6);
      g.pose(k < 0.12 ? 'takeoff' : k < 0.72 ? 'fly' : k < 0.9 ? 'glide' : 'drop', t, dt);
      if (k >= 1) { W.mode = 'perch'; W.pos.copy(F.p1); }
      return;
    }
    g.position.copy(W.pos);
    // perched: face the heroes (or the live heads), look about
    const nh = H.reduce((a, b) => (Math.hypot(b.x - W.pos.x, b.z - W.pos.z) < Math.hypot(a.x - W.pos.x, a.z - W.pos.z) ? b : a));
    const hd = st.heads.find(h => h.state !== 'dead' && h.state !== 'under' && Math.hypot(h.hx - W.pos.x, h.hz - W.pos.z) < 18);
    const face = hd ? Math.atan2(hd.hx - W.pos.x, hd.hz - W.pos.z) : Math.atan2(nh.x - W.pos.x, nh.z - W.pos.z);
    g.rotation.y = turn(g.rotation.y, face, dt * 3);
    g.pose('perch', t, dt);
  }

  function herons(L, st, dt, t, H) {
    for (const h of L.herons) {
      const g = h.g, near = Math.min(...H.map(b => Math.hypot(b.x - g.position.x, b.z - g.position.z)));
      h.snatchT = Math.max(0, (h.snatchT || 0) - dt);
      if (h.state === 'away') { h.t -= dt; if (h.t < 0 && Math.hypot(h.home.x - L.SC.cam.at.x, h.home.z - L.SC.cam.at.z) > 34) { h.state = 'stand'; g.visible = true; g.position.copy(h.home); } continue; }
      if (h.state !== 'flee' && (near < 3.6 || h.scare)) { h.state = 'flee'; h.t = 0; const a = Math.atan2(g.position.x - (h.scareX != null ? h.scareX : H[0].x), g.position.z - (h.scareZ != null ? h.scareZ : H[0].z)); h.dir = V(Math.sin(a), 0, Math.cos(a)); h.fish.visible = false; }
      h.scare = false;
      if (h.state === 'flee') {
        h.t += dt; const k = h.t;
        g.position.addScaledVector(h.dir, dt * Math.min(6, 1 + k * 3)); g.position.y += dt * (k < 1.5 ? 2.4 : 0.8);
        h.yaw = turn(h.yaw, Math.atan2(h.dir.x, h.dir.z), dt * 4);
        g.rotation.y = h.yaw; poseHeron(h, 'fly', 0, t, dt);
        if (k > 9) { h.state = 'away'; h.t = 25; g.visible = false; }
        continue;
      }
      if (h.role === 'thief') {
        // eighteen-second loop: wait, wade to the rack, snatch a fish, wade back, gulp it down
        const u = (L.SC.t + 4) % 18, p0 = h.home, p1 = h.rackAt;
        if (u < 6) { g.position.copy(p0); h.yaw = turn(h.yaw, -2.4, dt * 2); poseHeron(h, 'stand', 0, t, dt); h.fish.visible = false; }
        else if (u < 8.5) { const k = sm((u - 6) / 2.5); g.position.lerpVectors(p0, p1, k); h.yaw = turn(h.yaw, Math.atan2(p1.x - p0.x, p1.z - p0.z), dt * 5); poseHeron(h, 'walk', 0, t, dt); }
        else if (u < 9.3) { g.position.copy(p1); h.yaw = turn(h.yaw, L.rack.r, dt * 6); const k = (u - 8.5) / 0.8; poseHeron(h, 'reach', Math.sin(k * Math.PI), t, dt); if (k > 0.5) { h.fish.visible = true; h.snatchT = 2.5; } }
        else if (u < 11.6) { const k = sm((u - 9.3) / 2.3); g.position.lerpVectors(p1, p0, k); h.yaw = turn(h.yaw, Math.atan2(p0.x - p1.x, p0.z - p1.z), dt * 5); poseHeron(h, 'walk', 0, t, dt); }
        else if (u < 12.8) { const k = (u - 11.6) / 1.2; poseHeron(h, 'gulp', k, t, dt); if (k > 0.5) h.fish.visible = false; }
        else poseHeron(h, 'stand', 0, t, dt);
        g.rotation.y = h.yaw;
        continue;
      }
      // a wader: stands, steps, stabs at the water now and then
      h.next -= dt;
      if (h.state === 'stand') { poseHeron(h, 'stand', 0, t, dt); if (h.next < 0) { h.state = 'strike'; h.t = 0; } }
      else if (h.state === 'strike') {
        h.t += dt; poseHeron(h, 'strike', h.t / 0.7, t, dt);
        if (h.t > 0.32 && !h.hit) { h.hit = true; const bp = h.hd.getWorldPosition(tmp); L.SC.ring(bp.x, bp.z, 0.5); L.SC.pfx.burst('drop', bp.x, WY, bp.z, 6, 1, 1.8, 0.6, 0.6, { r: 0.1 }); h.fish.visible = rnd() < 0.4; }
        if (h.t > 0.7) { h.state = 'stand'; h.hit = false; h.next = rr(4, 9); h.yaw += rr(-0.8, 0.8); h.fishT = 1.6; }
      }
      if (h.fishT > 0) { h.fishT -= dt; if (h.fishT <= 0) h.fish.visible = false; }
      g.rotation.y = h.yaw;
    }
  }

  function kings(L, st, dt, t, H) {
    for (const k of L.kings) {
      const g = k.g;
      if (k.state === 'gone') { g.visible = false; continue; }
      const near = Math.min(...H.map(b => Math.hypot(b.x - k.post.x, b.z - k.post.z)));
      if (k.state !== 'dart' && near < 3.2) { k.state = 'dart'; k.t = 0; k.p0 = g.position.clone(); const [ax, az] = HM.beside(k.post.s + 22, k.post.o * 5); k.p1 = V(ax, 2.2, az); }
      if (k.state === 'perch') {
        g.position.set(k.post.x, k.post.top, k.post.z); g.rotation.set(Math.sin(t * 6 + k.t) * 0.04, k.yaw + Math.sin(t * 0.7) * 0.4, 0);
        k.t -= dt; if (k.t < 0 && near > 5) { k.state = 'dive'; k.t = 0; }
      } else if (k.state === 'dive') {
        k.t += dt; const u = k.t; const top = V(k.post.x, k.post.top, k.post.z);
        if (u < 0.3) { g.position.lerpVectors(top, k.dv, u / 0.3); g.rotation.x = 1.2; }
        else if (u < 0.8) { if (!k.sp) { k.sp = true; L.SC.ring(k.dv.x, k.dv.z, 0.5); L.SC.pfx.burst('drop', k.dv.x, WY, k.dv.z, 8, 1.2, 2.2, 0.6, 0.6, { r: 0.1 }); } g.position.lerpVectors(k.dv, top, (u - 0.3) / 0.5); g.rotation.x = -0.6; }
        else { k.state = 'perch'; k.t = rr(5, 12); k.sp = false; g.rotation.x = 0; }
      } else if (k.state === 'dart') {
        k.t += dt; const u = Math.min(1, k.t / 1.6); g.position.lerpVectors(k.p0, k.p1, u); g.position.y += Math.sin(u * Math.PI) * 0.5;
        g.rotation.set(0, Math.atan2(k.p1.x - k.p0.x, k.p1.z - k.p0.z), Math.sin(t * 40) * 0.2);
        if (u >= 1) k.state = 'gone';
      }
    }
  }

  function ducks(L, st, dt, t) {
    for (const F of L.ducks) {
      F.hurry = Math.max(0, F.hurry - dt);
      const sp = F.sp * (F.hurry > 0 ? 3.5 : 1);
      F.a += dt * sp;
      const R = (F.rx + F.rz) / 2;
      F.birds.forEach((m, i) => {
        const a = F.a - (i ? (0.5 + i * 0.32) / R : 0) + (i ? Math.sin(t * 2 + i) * 0.03 : 0);
        const x = F.cx + Math.sin(a) * F.rx, z = F.cz + Math.cos(a) * F.rz;
        const tx = Math.cos(a) * F.rx, tz = -Math.sin(a) * F.rz;
        m.position.set(x, WY - 0.01 + Math.sin(t * 3 + i) * 0.008, z); m.rotation.y = Math.atan2(tx, tz); m.rotation.z = Math.sin(t * 2.5 + i) * 0.05;
      });
      F.ring -= dt; if (F.ring < 0) { F.ring = F.hurry > 0 ? 0.3 : 1.1; const m = F.birds[0]; L.SC.ring(m.position.x, m.position.z, F.hurry > 0 ? 0.5 : 0.25); }
    }
  }

  function frogs(L, st, dt, t, H) {
    for (const f of L.frogs) {
      const g = f.g, near = Math.min(...H.map(b => Math.hypot(b.x - f.home.x, b.z - f.home.z)));
      if (f.state === 'sit') {
        g.visible = true; g.position.copy(f.home); g.rotation.y = f.yaw;
        const throat = 1 + Math.max(0, Math.sin(t * 5 + f.ph)) * 0.08; g.scale.set(1.3 * throat, 1.3, 1.3);
        if (near < 2.4 || f.scare) { f.state = 'jump'; f.t = 0; const a = Math.atan2(f.home.x - H[0].x, f.home.z - H[0].z) + rr(-0.5, 0.5); f.to = V(f.home.x + Math.sin(a) * 1.1, WY - 0.1, f.home.z + Math.cos(a) * 1.1); f.yaw = a; }
      } else if (f.state === 'jump') {
        f.t += dt; const k = Math.min(1, f.t / 0.42);
        g.position.lerpVectors(f.home, f.to, k); g.position.y += Math.sin(k * Math.PI) * 0.4; g.rotation.set(-0.5 + k, f.yaw, 0); g.scale.set(1.3, 1.3 * (1 + Math.sin(k * Math.PI) * 0.3), 1.3);
        if (k >= 1) { f.state = 'under'; f.t = rr(6, 11); g.visible = false; L.SC.ring(f.to.x, f.to.z, 0.35); L.SC.pfx.burst('drop', f.to.x, WY, f.to.z, 5, 0.8, 1.4, 0.5, 0.5, { r: 0.08 }); }
      } else if (f.state === 'under') {
        f.t -= dt; if (f.t < 0 && near > 4.5) { f.state = 'sit'; L.SC.ring(f.home.x, f.home.z, 0.2); g.rotation.x = 0; }
      }
      f.scare = false;
    }
  }

  function turtles(L, st, dt, t, H) {
    for (const u of L.turtles) {
      const g = u.g, near = Math.min(...H.map(b => Math.hypot(b.x - u.home.x, b.z - u.home.z)));
      if (u.state === 'bask') { g.visible = true; g.position.copy(u.home); g.rotation.set(0, u.yaw + Math.sin(t * 0.3 + u.home.x) * 0.1, 0); if (near < 3 || u.scare) { u.state = 'slide'; u.t = 0; } }
      else if (u.state === 'slide') { u.t += dt; const k = Math.min(1, u.t / 0.6); g.position.set(u.home.x + Math.sin(u.yaw) * k * 0.5, u.home.y - k * (u.home.y - WY + 0.2), u.home.z + Math.cos(u.yaw) * k * 0.5); g.rotation.x = k * 0.9; if (k >= 1) { u.state = 'under'; u.t = rr(10, 16); g.visible = false; L.SC.ring(g.position.x, g.position.z, 0.4); } }
      else if (u.state === 'under') { u.t -= dt; if (u.t < 0 && near > 7) u.state = 'bask'; }
      u.scare = false;
    }
  }

  function dragonflies(L, st, dt, t) {
    const D = L.df, at = L.SC.cam.at;
    D.list.forEach((d, i) => {
      if (!d.anc || Math.hypot(d.anc.x - at.x, d.anc.z - at.z) > 28) {
        const sp = findSpot(L.SC, at.x, at.z - 4, 3, 16, (x, z) => HM.roadNear(x, z).d > 1.8 && Math.hypot(x - CL.x, z - CL.z) > (st.arena === 'clear' ? CL.r : 0) && Math.hypot(x - TP.x, z - TP.z) > (st.arena === 'temple' ? TP.r : 0), 12);
        if (sp) { d.anc = V(sp[0], rr(0.4, 1.3), sp[1]); d.p.copy(d.anc); d.tgt.copy(d.anc); }
      }
      d.t -= dt;
      if (d.t < 0 && d.anc) { d.t = rr(0.3, 1.6); d.tgt.set(d.anc.x + rr(-2, 2), Math.max(WY + 0.3, d.anc.y + rr(-0.4, 0.4)), d.anc.z + rr(-2, 2)); }
      const k = 1 - Math.exp(-dt * 7);
      const vx = (d.tgt.x - d.p.x) * k, vz = (d.tgt.z - d.p.z) * k;
      d.p.x += vx; d.p.y += (d.tgt.y - d.p.y) * k; d.p.z += vz;
      if (Math.hypot(vx, vz) > 0.002) d.yaw = turn(d.yaw, Math.atan2(vx, vz), dt * 12);
      const hov = Math.sin(t * 9 + d.ph) * 0.015;
      m4.compose(tmp.set(d.p.x, d.p.y + hov, d.p.z), q4.setFromEuler(e4.set(0, d.yaw, 0)), s4.set(1, 1, 1)); D.bm.setMatrixAt(i, m4);
      const fl = 0.55 + 0.45 * Math.abs(Math.sin(t * 47 + d.ph));
      m4.compose(tmp, q4, s4.set(fl, 1, 1)); D.wm.setMatrixAt(i, m4);
    });
    D.bm.instanceMatrix.needsUpdate = true; D.wm.instanceMatrix.needsUpdate = true;
  }

  function fishJumps(L, st, dt, t) {
    const at = L.SC.cam.at;
    L.fishNext -= dt;
    if (L.fishNext < 0) {
      L.fishNext = rr(1.8, 4.5);
      const f = L.fishes.find(q => q.t < 0);
      const sp = f && findSpot(L.SC, at.x, at.z - 8, 6, 20, (x, z) => clearOf(x, z, L.SC, -0.5), 10);
      if (sp) { const a = rnd() * 6.28; f.t = 0; f.p0 = V(sp[0], WY - 0.1, sp[1]); f.p1 = V(sp[0] + Math.sin(a) * 1.1, WY - 0.1, sp[1] + Math.cos(a) * 1.1); f.yaw = a; L.SC.ring(sp[0], sp[1], 0.5); L.SC.pfx.burst('drop', sp[0], WY, sp[1], 7, 1, 2.2, 0.6, 0.6, { r: 0.1 }); }
    }
    for (const f of L.fishes) {
      if (f.t < 0) { f.m.visible = false; continue; }
      f.t += dt; const k = f.t / 0.75;
      if (k >= 1) { f.t = -1; f.m.visible = false; L.SC.ring(f.p1.x, f.p1.z, 0.6); L.SC.pfx.burst('drop', f.p1.x, WY, f.p1.z, 9, 1.2, 2.4, 0.6, 0.7, { r: 0.1 }); continue; }
      f.m.visible = true; f.m.position.lerpVectors(f.p0, f.p1, k); f.m.position.y += Math.sin(k * Math.PI) * 0.65;
      f.m.rotation.set(-Math.cos(k * Math.PI) * 1.1, f.yaw, Math.sin(t * 25) * 0.3);
    }
  }

  function birds(L, st, dt, t) {
    const B = L.birds;
    // a skein of cranes far across the sky now and then
    B.next -= dt;
    if (B.next < 0) { B.next = rr(35, 55); const at = L.SC.cam.at, dir = rnd() < 0.5 ? 1 : -1; const y = rr(28, 40), z = at.z - rr(110, 160), x0 = at.x - dir * 150; for (let i = 0; i < 9; i++) { const side = i % 2 ? 1 : -1, r = Math.ceil(i / 2); spawnBird(B, V(x0 - dir * r * 3.5, y + rr(-0.3, 0.3), z + side * r * 3), V(dir * 7, 0, 0), 40, 5.5, 3.2); } }
    let i = 0;
    for (const b of B.list) {
      if (b.on) {
        b.life -= dt; if (b.life < 0) b.on = false;
        b.v.y += dt * (b.climb || 0); b.p.addScaledVector(b.v, dt);
        b.ph += dt * (b.flap || 14);
        const yaw = Math.atan2(b.v.x, b.v.z), pitch = -Math.atan2(b.v.y, Math.hypot(b.v.x, b.v.z)) * 0.6;
        m4.compose(b.p, q4.setFromEuler(e4.set(pitch, yaw, 0, 'YXZ')), s4.set(b.s, b.s * Math.sin(b.ph) * 1.6, b.s));
      } else m4.makeScale(0, 0, 0);
      B.im.setMatrixAt(i++, m4);
    }
    B.im.instanceMatrix.needsUpdate = true;
  }
  function spawnBird(B, p, v, life, s, flap, climb) { const b = B.list.find(q => !q.on); if (!b) return; b.on = true; b.p.copy(p); b.v.copy(v); b.life = life; b.s = s || 1; b.flap = flap || 14; b.climb = climb || 0; }
  function burstBirds(L, x, z, n) {
    const at = L.SC.cam.pos;
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28, r = rr(2, 9), px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
      const away = Math.atan2(px - at.x, pz - at.z) + rr(-0.7, 0.7), sp = rr(5, 8);
      spawnBird(L.birds, V(px, rr(0.5, 1.5), pz), V(Math.sin(away) * sp, rr(2.5, 4.5), Math.cos(away) * sp), rr(5, 8), rr(1.1, 1.5), rr(16, 22), 0.6);
    }
  }

  /* ======================= events ======================= */
  function event(L, st, e) {
    const SC = L.SC;
    let x = e.x, z = e.z;
    if (x == null && e.id != null) { const hd = st.heads.find(h => h.id === e.id); if (hd) { x = hd.hx; z = hd.hz; } }
    if (x == null) { if (e.k === 'groan') { x = CL.x; z = CL.z - 6; } else if (e.k === 'templeRise' || e.k === 'roar') { x = TP.x; z = TP.z; } else { x = SC.cam.at.x; z = SC.cam.at.z; } }
    const within = (o, r) => Math.hypot(o.x - x, o.z - z) < r;
    const fw = f => (f.inBoat ? f.inBoat.position : f.g.position);
    const scareAll = (r) => {
      for (const h of L.herons) if (h.state !== 'away' && within(h.g.position, r)) { h.scare = true; h.scareX = x; h.scareZ = z; }
      for (const f of L.frogs) if (within(f.home, r * 0.7)) f.scare = true;
      for (const u of L.turtles) if (within(u.home, r * 0.7)) u.scare = true;
      for (const d of L.ducks) if (Math.hypot(d.cx - x, d.cz - z) < r * 1.3) d.hurry = 4;
    };
    switch (e.k) {
      case 'strike': case 'bounce': scareAll(12); if (rnd() < 0.4) burstBirds(L, x, z, 3); break;
      case 'splash': scareAll(6); break;
      case 'rise': scareAll(26); burstBirds(L, x, z, 10); for (const f of L.folk) if (within(fw(f), 34)) f.fearT = 5; break;
      case 'groan': scareAll(40); burstBirds(L, x, z, 16); burstBirds(L, x - 14, z + 10, 8); for (const f of L.folk) if (within(fw(f), 50)) f.fearT = 4; break;
      case 'templeRise':
        scareAll(30); burstBirds(L, x, z, 18);
        for (const f of L.folk) if (within(fw(f), 40)) f.fearT = 6;
        if (L.owl) { L.owl.mode = 'circle'; L.owl.circleT = 7; g0(L); }
        break;
      case 'roar': burstBirds(L, x, z, 20); for (const f of L.folk) { f.fearT = 0; if (within(fw(f), 60)) f.cheerT = 6; } if (L.owl) { L.owl.mode = 'circle'; L.owl.circleT = 6; } break;
      case 'seal': for (const f of L.folk) if (within(fw(f), 40)) { f.cheerT = 3; f.fearT = 0; } break;
      case 'split': for (const f of L.folk) if (within(fw(f), 30)) f.fearT = 2.5; break;
      case 'burn': case 'cut': case 'brazier': { for (const f of L.folk) if (Math.hypot(fw(f).x - SC.cam.at.x, fw(f).z - SC.cam.at.z) < 16) f.cheerT = Math.max(f.cheerT, 1.6); break; }
      case 'finish': for (const f of L.folk) f.cheerT = 10; break;
    }
  }
  function g0(L) { const W = L.owl; W.g.rotation.z = 0; }

  return { build, update, event };
})();

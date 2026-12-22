/* Pip & Bo - 43-1 Coin Drop: THE SWEEPER, the machine's cleaning robot, and its rail. Loaded on demand with the 3D kit.
   Display only: the rules (coin-drop.js) decide when it is awake and where its brush comes down; this file shows it.

   It sleeps in its bay late in the gear works (a lit alcove beside the trough, the robot docked on its charger, a
   mechanic polishing it, a tally board of foreign objects removed). As the heroes pass, its red eye snaps on, its
   beacon turns, and it rolls out of the bay onto its rail behind them. The rail runs above the middle of the chute on
   hangers through the end of the gear works, then on pylons standing on the trace's edge right across Circuit City,
   and ends in a buffer stop over the wide springboard.

   How it moves: it lurks behind the heroes, out of sight, its red scanning beam sweeping the chute ahead; every few
   seconds it looms up over them and drops back. When a brush strike is coming it surges forward over their heads,
   stops above the place, and its boom swings the long rotating brush down across the lit strip (with gold help on it
   slams down beside the chute instead). Once the heroes are past it lifts the brush and gives chase again. At the end
   of its rail it stops at the buffer, eye blinking, arms flailing, while the heroes fly away from it.

   A big boxy maintenance machine doing its job, not a monster: yellow paint and hazard stripes, dents, a stencilled
   number, a vacuum mouth with a ribbed hose, a duster and a dustpan in its side hands, an amber beacon, one red eye
   that slides along a dark visor. All names made up.

   ARCADECOIN_SWEEPER.build(K, sc) -> SW;  ARCADECOIN_SWEEPER.update(K, SW, st, dt);  SW.flee -> [x, y, z, r] or null */
'use strict';

const ARCADECOIN_SWEEPER = (function () {
  const T = K3D.T, PR = ARCADECOIN_ROUTE, R = PR.R, L = PR.lists, A = PR.at, LIFE = ARCADECOIN_LIFE;
  const INK = '#120d14';
  const hot = (c, k) => new T.Color(c).multiplyScalar(k);
  const vv = a => new T.Vector3(a[0], a[1], a[2]);
  const W = PR.w;
  let rnd = ARCADE.rnd;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const toon = (col, o) => ARCADE.toonM(col, o);
  const mk = (geo, mat, inkW = 0.6) => K3D.mesh(geo, mat, { ink: INK, inkW });
  const sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const at = (s, x, y = 0) => vv(R.local(s, x, y));
  const yawAt = s => { const f = R.at(s); return Math.atan2(f.t[0], f.t[2]); };

  const H = 13;                                   // the rail's height above the middle of the chute (above the camera)
  const BAY_S = () => L.sweeper.wake - 4;         // the bay, beside the trough on the right
  const BAY_X = 13;
  const J = () => L.sweeper.wake + 12;            // where the siding out of the bay joins the main rail
  const END = () => L.sweeper.lost - 2.6;         // the buffer stop, over the wide springboard's pad
  const OUT_T = 1.7;                              // seconds to roll out of the bay
  const PIVOT = 2.3;                              // the boom's pivot, below the middle of the body
  const DROP = 3.4;                               // how far its neck lets the body down to strike

  /* ---------- the rail: where it runs ---------- */
  // the siding (u 0..1 from the bay to the join) and the main rail (s from the join to the buffer)
  const sidingAt = u => { const s = BAY_S() + (J() - BAY_S()) * u; return at(s, BAX(u), H); };
  const BAX = u => BAY_X * (1 - sm(0, 1, u));
  const railAt = s => at(s, 0, H);

  /* ---------- textures ---------- */
  const hazardTex = () => K3D.paint('sw-hazard', 128, 32, (c, w, h) => { c.fillStyle = '#e8c030'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1e'; for (let x = -h; x < w; x += 24) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 12, h); c.lineTo(x + 12 + h, 0); c.lineTo(x + h, 0); c.fill(); } }, { repeat: true });
  const bodyTex = () => K3D.paint('sw-body', 256, 256, (c, w, h) => {
    c.fillStyle = '#e0b638'; c.fillRect(0, 0, w, h);
    // panel lines, rivets, scuffs and a dent's shading
    c.strokeStyle = '#9a7a20'; c.lineWidth = 2; c.strokeRect(10, 10, w - 20, h - 20); c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w / 2, h - 10); c.stroke();
    c.fillStyle = '#8a6a1a'; for (let k = 0; k < 14; k++) { c.beginPath(); c.arc(18 + k * 16.5, 18, 2.5, 0, 7); c.fill(); c.beginPath(); c.arc(18 + k * 16.5, h - 18, 2.5, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(60,40,10,0.18)'; for (let k = 0; k < 40; k++) c.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 20, 1 + Math.random() * 2);
    const g = c.createRadialGradient(180, 150, 2, 180, 150, 26); g.addColorStop(0, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(150, 120, 60, 60);
  });
  const bristleTex = () => K3D.paint('sw-bristle', 64, 64, (c, w, h) => { c.fillStyle = '#3a3a44'; c.fillRect(0, 0, w, h); for (let k = 0; k < 220; k++) { c.fillStyle = Math.random() < 0.5 ? '#6a6a78' : '#24242c'; c.fillRect(Math.random() * w, 0, 1, h); } }, { repeat: true });
  const signTex = (name, lines, bg = '#e8c030', fg = '#1a1a1e', wpx = 512, hpx = 160) => K3D.paint('sw-sign|' + name, wpx, hpx, (c, w, h) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach(([txt, px], i) => { c.font = 'bold ' + px + 'px monospace'; c.fillText(txt, w / 2, h * (lines.length === 1 ? 0.5 : 0.32 + i * 0.4)); });
  });

  /* ---------- the robot ---------- */
  function robot(SW) {
    const g = new T.Group(); g.userData.live = true;
    const yel = toon('#ffffff', { map: bodyTex() }), dark = toon('#2a2a32'), steel = toon('#8a8e98', { map: ARCADE.brassTex('#8a8e98') });
    // the trolley on the rail: a box, four wheels gripping the beam, a pickup shoe with a spark
    const trol = mk(new T.BoxGeometry(1.6, 0.8, 3.2), dark, 0.5); trol.position.y = 0.75; g.add(trol);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wh = mk(K3D.geo('sw-wheel', () => new T.CylinderGeometry(0.42, 0.42, 0.3, 16).rotateZ(Math.PI / 2)), steel, 0.4); wh.position.set(sx * 0.48, 0.55, sz * 1.1); g.add(wh); SW.wheels.push(wh); }
    // the neck: a swivel and two struts down to the body
    const neck = mk(new T.CylinderGeometry(0.45, 0.6, 1.3, 14), steel, 0.5); neck.position.y = -0.3; g.add(neck);
    const tube = mk(new T.CylinderGeometry(0.3, 0.3, 1, 12).translate(0, -0.5, 0), toon('#c8ccd4'), 0.4); tube.position.y = -0.8; g.add(tube); SW.tube = tube;
    const body = new T.Group(); body.position.y = -2.6; g.add(body); SW.body = body;
    // the body: a big rounded box in yellow, a hazard band round its middle, a darker skirt
    const shell = mk(K3D.roundBox(4.6, 3.0, 3.8, 0.45, 20), yel, 1.0); shell.position.y = -0.2; body.add(shell);
    const band = new T.Mesh(new T.BoxGeometry(4.66, 0.5, 3.86), toon('#ffffff', { map: hazardTex() })); band.position.y = -0.95; body.add(band);
    const skirt = mk(new T.BoxGeometry(4.2, 0.6, 3.4), dark, 0.5); skirt.position.y = -1.85; body.add(skirt);
    // the face (forward is +z): a dark visor band, the red eye that slides along it, a stencilled number
    const visor = mk(new T.BoxGeometry(3.4, 0.8, 0.2), toon('#120e14', { emissive: '#3a0a0a', emissiveIntensity: 0.4 }), 0.4); visor.position.set(0, 0.35, 1.95); body.add(visor);
    const eye = new T.Mesh(new T.SphereGeometry(0.34, 16, 10), K3D.flat(hot('#ff2a1a', 1.15))); eye.position.set(0, 0.35, 2.05); eye.scale.z = 0.5; body.add(eye); SW.eye = eye;
    const lid = new T.Mesh(new T.BoxGeometry(0.9, 0.5, 0.1), toon('#120e14')); lid.position.set(0, 0.35, 2.12); body.add(lid); SW.lid = lid; // (closed over the eye while it sleeps)
    const num = new T.Mesh(new T.PlaneGeometry(1.6, 0.5), toon('#ffffff', { map: signTex('num', [['SW-43', 72]], '#e0b638', '#2a2010', 256, 80), transparent: true })); num.position.set(-1.0, -0.4, 1.92); body.add(num);
    const warn = new T.Mesh(new T.PlaneGeometry(1.4, 0.45), toon('#ffffff', { map: signTex('hands', [['KEEP HANDS CLEAR', 40]], '#ffffff', '#c83a2a', 384, 120) })); warn.position.set(1.4, 1.05, 0.2); warn.rotation.y = Math.PI / 2; warn.position.x = 2.32; body.add(warn);
    // vents on its sides, a dent, two little headlamps
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const v = new T.Mesh(K3D.geo('sw-vent', () => new T.BoxGeometry(0.06, 0.12, 1.4)), dark); v.position.set(sx * 2.32, 0.2 - k * 0.28, -0.6); body.add(v); }
    for (const sx of [-1, 1]) { const hl = new T.Mesh(K3D.geo('sw-hl', () => new T.CylinderGeometry(0.2, 0.2, 0.15, 12).rotateX(Math.PI / 2)), K3D.flat(hot('#fff4dc', 1.2))); hl.position.set(sx * 1.55, -0.45, 1.95); body.add(hl); }
    // the vacuum mouth under its chin: a wide flat nozzle and a ribbed hose looping round to its back
    const mouth = mk(new T.CylinderGeometry(0.9, 1.6, 0.9, 20, 1, true), toon('#3a3a44', { side: T.DoubleSide }), 0.5); mouth.scale.set(1.5, 1, 0.5); mouth.position.set(0, -2.45, 1.2); body.add(mouth);
    const lip = new T.Mesh(new T.TorusGeometry(1.6, 0.1, 6, 24), toon('#1a1a1e')); lip.scale.set(1.5, 0.5, 1); lip.rotation.x = Math.PI / 2; lip.position.set(0, -2.9, 1.2); body.add(lip);
    const hoseC = new T.CatmullRomCurve3([new T.Vector3(1.6, -2.2, 1.2), new T.Vector3(3.0, -2.4, 0.4), new T.Vector3(3.0, -1.0, -1.6), new T.Vector3(1.6, 0.6, -2.0)]);
    const hose = mk(new T.TubeGeometry(hoseC, 30, 0.32, 10, false), toon('#4a4a54', { map: K3D.paint('sw-hose', 32, 32, (c, w, h) => { c.fillStyle = '#4a4a54'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a32'; for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 3, h); }, { repeat: true }) }), 0.5);
    body.add(hose);
    // a bin on its back with a bag poking out (everything it has swept up today)
    const bin = mk(new T.CylinderGeometry(0.9, 0.8, 1.6, 16), toon('#5a6a5a'), 0.5); bin.position.set(-1.2, 0.2, -2.3); body.add(bin);
    const bag = mk(new T.IcosahedronGeometry(0.7, 1), toon('#2a2a30'), 0.4); bag.scale.set(1, 0.7, 1); bag.position.set(-1.2, 1.1, -2.3); body.add(bag);
    // the amber beacon on its top (it turns while it is awake)
    const bd = mk(new T.CylinderGeometry(0.42, 0.5, 0.6, 16), toon('#ffb030', { emissive: '#ff8a20', emissiveIntensity: 0.25, transparent: true, opacity: 0.85 }), 0.4); bd.position.set(1.4, 1.6, 0.8); body.add(bd);
    const bb = new T.Group(); bb.position.copy(bd.position); body.add(bb); SW.beacon = bb;
    const vane = new T.Mesh(new T.BoxGeometry(0.7, 0.3, 0.08), K3D.flat(hot('#ffd27a', 1.1))); bb.add(vane);
    // an antenna with a red tip
    const ant = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 1.6, 5).translate(0, 0.8, 0), dark); ant.position.set(-1.6, 1.2, 1.0); body.add(ant);
    const tip = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), K3D.flat(hot('#ff4a3a', 1.2))); tip.position.set(-1.6, 2.85, 1.0); body.add(tip);
    // its side hands: a feather duster on the left, a dustpan on the right (they twitch, then flail at the end)
    for (const sx of [-1, 1]) {
      const sh = new T.Group(); sh.position.set(sx * 2.4, -0.3, 0.6); body.add(sh);
      const up = mk(K3D.geo('sw-arm', () => new T.CylinderGeometry(0.18, 0.18, 1.6, 10).translate(0, -0.8, 0)), steel, 0.4); sh.add(up);
      const el = new T.Group(); el.position.y = -1.6; sh.add(el);
      const lo = mk(K3D.geo('sw-arm', () => new T.CylinderGeometry(0.18, 0.18, 1.6, 10).translate(0, -0.8, 0)), steel, 0.4); el.add(lo);
      const jt = new T.Mesh(K3D.geo('sw-joint', () => new T.SphereGeometry(0.26, 10, 8)), dark); el.add(jt);
      if (sx < 0) {
        const stick = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.2, 6).translate(0, -0.6, 0), toon('#8a5a2a')); stick.position.y = -1.6; el.add(stick);
        const fl = new T.Group(); fl.position.y = -2.9; el.add(fl);
        for (let k = 0; k < 9; k++) { const f = new T.Mesh(K3D.geo('sw-feather', () => new T.ConeGeometry(0.16, 0.9, 5)), toon(['#ff8ab8', '#ffd27a', '#8ae8ff'][k % 3])); f.position.set(Math.cos(k * 0.7) * 0.2, 0, Math.sin(k * 0.7) * 0.2); f.rotation.set(Math.cos(k) * 0.5, 0, Math.sin(k) * 0.5 + Math.PI); fl.add(f); }
      } else {
        const pan = mk(new T.BoxGeometry(1.3, 0.08, 1.0), toon('#c83a2a'), 0.4); pan.position.set(0, -1.8, 0.35); el.add(pan);
        const lipP = new T.Mesh(new T.BoxGeometry(1.3, 0.4, 0.08), toon('#c83a2a')); lipP.position.set(0, -1.62, -0.12); el.add(lipP);
      }
      SW.hands.push({ sh, el, sx });
    }
    // THE BOOM: a telescoping arm under its belly that swings the long brush down across the chute
    const boom = new T.Group(); boom.userData.live = true; SW.boom = boom;
    const b1 = mk(new T.BoxGeometry(0.7, 1, 0.7).translate(0, -0.5, 0), steel, 0.5); boom.add(b1); SW.b1 = b1;
    const b2 = mk(new T.BoxGeometry(0.5, 1, 0.5).translate(0, -0.5, 0), toon('#c8ccd4'), 0.4); boom.add(b2); SW.b2 = b2;
    const hub = mk(new T.CylinderGeometry(0.7, 0.7, 0.9, 16).rotateZ(Math.PI / 2), dark, 0.5); boom.add(hub); SW.hub = hub;
    // the brush: a long roller of dark bristles with yellow end caps, lying across the chute when it comes down
    const brush = new T.Group(); brush.userData.live = true; SW.brush = brush;
    const btex = bristleTex().clone(); btex.needsUpdate = true; btex.wrapS = btex.wrapT = T.RepeatWrapping; btex.repeat.set(1, 6);
    const roll = mk(new T.CylinderGeometry(0.62, 0.62, 1, 22, 1, true).rotateZ(Math.PI / 2), toon('#ffffff', { map: btex, side: T.DoubleSide }), 0.6); brush.add(roll); SW.roll = roll;
    const core = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 1.02, 12).rotateZ(Math.PI / 2), toon('#e0b638')); roll.add(core);
    for (const sx of [-1, 1]) { const cap = mk(K3D.geo('sw-cap', () => new T.CylinderGeometry(0.72, 0.72, 0.18, 18).rotateZ(Math.PI / 2)), toon('#e0b638'), 0.5); cap.userData.sx = sx; brush.add(cap); SW.caps.push(cap); }
    const frame = mk(new T.BoxGeometry(1, 0.22, 0.3), toon('#2a2a32'), 0.4); frame.position.y = 0.85; brush.add(frame); SW.frame = frame;
    return g;
  }

  /* ---------- the rail, its hangers and pylons, the bay, the buffer stop ---------- */
  function rail(SW, root, sc) {
    const beamM = toon('#9a9eaa', { map: ARCADE.grimeTex(), emissive: '#2a2c34', emissiveIntensity: 0.6 }), sideM = toon('#ffffff', { map: hazardTex(), emissive: '#3a3010', emissiveIntensity: 0.4 }), postM = toon('#a8a294', { map: ARCADE.grimeTex(), emissive: '#3a362e', emissiveIntensity: 0.55 });
    const seg = (p, q, m, w = 0.55, h = 0.75) => { const len = p.distanceTo(q); const b = mk(K3D.geo('sw-beam', () => new T.BoxGeometry(1, 1, 1)), m, 0.5); b.scale.set(w, h, len + 0.08); b.position.copy(p).lerp(q, 0.5); b.lookAt(q); root.add(b); return b; };
    // the beam itself (with a hazard-striped strip along each side) and a copper power strip under it
    const run = pts => { for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i]; seg(p, q, beamM); const s1 = seg(p.clone().add(new T.Vector3(0, 0.05, 0)), q.clone().add(new T.Vector3(0, 0.05, 0)), sideM, 0.62, 0.3); s1.userData.k = 1; const cu = seg(p.clone().add(new T.Vector3(0, -0.48, 0)), q.clone().add(new T.Vector3(0, -0.48, 0)), toon('#c86a30', { map: ARCADE.copperTex ? ARCADE.copperTex() : null }), 0.16, 0.1); } };
    const main = []; for (let s = J(); s < END(); s += 2) main.push(railAt(s)); main.push(railAt(END()));
    const sid = []; for (let k = 0; k <= 12; k++) sid.push(sidingAt(k / 12));
    run(main); run(sid);
    // hangers up into the dark over the gear works; pylons on the trace's edge across the city
    let side = 1, n = 0;
    for (let s = J() + 4; s < END() - 2; s += (s < A.city ? 10 : 12)) {
      const p = railAt(s), f = R.at(s);
      if (s < A.city - 2) {
        const rod = mk(K3D.geo('sw-rod', () => new T.CylinderGeometry(0.12, 0.12, 1, 6).translate(0, 0.5, 0)), postM, 0.3); rod.position.copy(p).add(new T.Vector3(0, 0.3, 0)); rod.scale.y = 34; root.add(rod);
        const clamp = mk(K3D.geo('sw-clamp', () => new T.BoxGeometry(1.1, 0.5, 0.9)), postM, 0.4); clamp.position.copy(p).add(new T.Vector3(0, 0.55, 0)); root.add(clamp);
        if (n % 2 === 0) sc.B.add(p.x, p.y - 0.55, p.z, '#ffb050', { size: 0.12, speed: 0.6, blink: true, phase: s });
      } else {
        // (in a split the trace is wide: the pylon stands on its outer edge all the same)
        const lat = side * (W(s) + 1.0), base = at(s, lat, -0.2), top = at(s, lat, H + 1.2);
        const post = mk(K3D.geo('sw-post', () => new T.BoxGeometry(0.55, 1, 0.55).translate(0, 0.5, 0)), postM, 0.5); post.position.copy(base); post.scale.y = top.y - base.y; root.add(post);
        const foot = mk(K3D.geo('sw-foot', () => new T.BoxGeometry(1.2, 0.4, 1.2)), postM, 0.4); foot.position.copy(base).add(new T.Vector3(0, 0.2, 0)); root.add(foot);
        seg(top, at(s, -side * 0.6, H + 1.2), postM, 0.4, 0.45);
        // a diagonal brace, a little warning lamp on top
        seg(at(s, lat, H - 2.5), at(s, lat * 0.55, H + 1.1), postM, 0.22, 0.22);
        sc.B.add(top.x, top.y + 0.35, top.z, '#ffb050', { size: 0.12, speed: 0.7, blink: true, phase: s * 0.3 });
        // now and then a line sign, or a creature at work up the pylon
        if (n % 4 === 1) { const sg = new T.Mesh(K3D.geo('sw-linesign', () => new T.PlaneGeometry(1.8, 0.6)), toon('#ffffff', { map: signTex('line', [['SWEEPER LINE', 44]], '#e8c030', '#1a1a1e', 384, 128), side: T.DoubleSide })); sg.position.copy(at(s, lat, H - 1.5)); sg.rotation.y = yawAt(s) + Math.PI / 2; root.add(sg); }
        if (n % 5 === 2) { const q = at(s, lat * 1.08, 4 + (n % 3) * 2); sc.crit.add(q.x, q.y, q.z, { kind: 4, act: 'work', yaw: yawAt(s) - side * Math.PI / 2, s: 0.9 }); }
        side = -side;
      }
      n++;
    }
    // THE BUFFER STOP at the end of the line: a striped block on two springs, a red lamp, END OF LINE
    {
      const e = railAt(END()), yaw = yawAt(END()), g = new T.Group(); g.position.copy(e); g.rotation.y = yaw; root.add(g);
      const blk = mk(new T.BoxGeometry(2.0, 1.6, 1.0), toon('#ffffff', { map: signTex('buffer', [['', 10]], '#e8e4d8', '#c83a2a', 128, 64) }), 0.6); blk.position.set(0, 0, 2.4); g.add(blk);
      const stripes = new T.Mesh(new T.PlaneGeometry(2.0, 1.6), toon('#ffffff', { map: K3D.paint('sw-buffer', 128, 128, (c, w, h) => { c.fillStyle = '#f0ece0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c83a2a'; for (let x = -h; x < w; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 16 + h, 0); c.lineTo(x + h, 0); c.fill(); } }) })); stripes.position.set(0, 0, 1.89); stripes.rotation.y = Math.PI; g.add(stripes);
      for (const sx of [-0.55, 0.55]) { const sp = new T.Group(); for (let i = 0; i < 6; i++) { const r = new T.Mesh(K3D.geo('sw-coil', () => new T.TorusGeometry(0.28, 0.06, 6, 14)), toon('#c8ccd4')); r.position.z = 1.0 + i * 0.22; sp.add(r); } sp.position.x = sx; g.add(sp); }
      const sign = new T.Mesh(new T.PlaneGeometry(3.2, 1.0), toon('#ffffff', { map: signTex('end', [['END OF LINE', 64]], '#c83a2a', '#ffffff', 512, 160), side: T.DoubleSide })); sign.position.set(0, 1.7, 2.6); sign.rotation.y = Math.PI; g.add(sign);
      const lp = g.localToWorld(new T.Vector3(0, 1.0, 2.9)); g.updateMatrixWorld(true); const lp2 = g.localToWorld(new T.Vector3(0, 1.0, 2.9));
      sc.B.add(lp2.x, lp2.y, lp2.z, '#ff3a2a', { size: 0.22, speed: 1.6, blink: true });
      SW.endGlow = sc.G.add(lp2.x, lp2.y, lp2.z, 2.4, '#ff3a2a', 0.25, 0.5);
    }
    // THE SWEEPER BAY: a lit alcove beside the trough, the robot docked on its charger inside
    {
      const s = BAY_S(), yaw = yawAt(s), g = new T.Group(); g.position.copy(at(s, BAY_X, 0)); g.rotation.y = yaw + Math.PI; root.add(g); SW.bayG = g;
      // (the bay's frame: +x away from the trough, -z down the route)
      const deckM = toon('#4a4238', { map: K3D.paint('sw-deck', 64, 64, (c, w, h) => { c.fillStyle = '#4a4440'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a3430'; c.lineWidth = 2; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, { repeat: true }) });
      const floor = mk(new T.BoxGeometry(12, 0.5, 16), deckM, 0.6); floor.position.set(0, -0.85, 0); g.add(floor);
      const edge = new T.Mesh(new T.BoxGeometry(0.6, 0.06, 16), toon('#ffffff', { map: hazardTex() })); edge.position.set(-5.7, -0.57, 0); g.add(edge);
      const wallM = toon('#8a8276', { map: ARCADE.grimeTex(), emissive: '#3a3024', emissiveIntensity: 0.5 });
      const back = mk(new T.BoxGeometry(0.6, 15, 16), wallM, 0.8); back.position.set(6.2, 6.5, 0); g.add(back);
      // the back wall: a pegboard of tools and spare parts, lit by the bay's tubes
      const peg = new T.Mesh(new T.PlaneGeometry(9, 4.4), toon('#ffffff', { map: K3D.paint('sw-peg', 384, 188, (c, w, h) => { c.fillStyle = '#c8b890'; c.fillRect(0, 0, w, h); c.fillStyle = '#a89870'; for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 12) c.fillRect(x, y, 3, 3); const tool = (x, y, col, ww, hh) => { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 3, y + 3, ww, hh); c.fillStyle = col; c.fillRect(x, y, ww, hh); }; tool(20, 20, '#8a8e98', 10, 110); tool(16, 18, '#c83a2a', 18, 22); tool(60, 30, '#8a8e98', 60, 12); tool(60, 60, '#3a6ad8', 16, 70); tool(100, 70, '#e8c030', 50, 50); tool(170, 20, '#8a8e98', 12, 140); tool(200, 40, '#5a5560', 70, 30); tool(210, 90, '#3aa860', 40, 60); tool(290, 20, '#8a8e98', 8, 80); tool(310, 30, '#c83a2a', 50, 14); tool(300, 110, '#e8e0d0', 64, 50); c.fillStyle = '#2a2010'; c.font = 'bold 16px monospace'; c.fillText('PUT IT BACK!', 300, 176); }), emissive: '#2a2416', emissiveIntensity: 0.6 })); peg.position.set(5.88, 6.4, 0.4); peg.rotation.y = -Math.PI / 2; g.add(peg);
      // tube lights under the roof (small, crisp), a warm wash on the floor
      for (const z of [-5, 0, 5]) { const tl = new T.Mesh(K3D.geo('sw-tube', () => new T.BoxGeometry(0.25, 0.18, 3.4)), K3D.flat(hot('#fff4dc', 1.0))); tl.position.set(0.5, 13.7, z); g.add(tl); }
      { g.updateMatrixWorld(true); const wp = g.localToWorld(new T.Vector3(1, 3, 0)); sc.G.add(wp.x, wp.y, wp.z, 12, '#ffd8a8', 0.06, 0); }
      const roof = mk(new T.BoxGeometry(12.6, 0.6, 16.6), wallM, 0.8); roof.position.set(0, 14.2, 0); g.add(roof);
      // (open at both ends and to the trough, so the heroes see into it as they come; a rolled-up door over the exit)
      const door = mk(new T.CylinderGeometry(0.9, 0.9, 12, 16).rotateZ(Math.PI / 2), toon('#9a9eaa', { map: K3D.paint('sw-door', 64, 64, (c, w, h) => { c.fillStyle = '#9a9eaa'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a6e7a'; for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 2); }, { repeat: true }) }), 0.6); door.position.set(0, 13.2, -8.0); g.add(door);
      for (const [x, z] of [[6.2, -8], [6.2, 8]]) { const pc = new T.Mesh(new T.BoxGeometry(0.6, 15, 0.6), toon('#ffffff', { map: hazardTex() })); pc.position.set(x, 6.5, z); g.add(pc); }
      // hazard stripes framing the open front, the bay sign over it
      for (const z of [-8, 8]) { const st = new T.Mesh(new T.BoxGeometry(0.5, 15, 0.5), toon('#ffffff', { map: hazardTex() })); st.position.set(-6.2, 6.5, z); g.add(st); }
      const lintel = new T.Mesh(new T.BoxGeometry(0.5, 0.6, 16.5), toon('#ffffff', { map: hazardTex() })); lintel.position.set(-6.2, 13.6, 0); g.add(lintel);
      const bs = new T.Mesh(new T.PlaneGeometry(8, 1.6), toon('#ffffff', { map: signTex('bay', [['SWEEPER BAY', 76], ['KEEP CLEAR', 52]], '#e8c030', '#1a1a1e', 512, 200) })); bs.position.set(-6.5, 15.4, 0); bs.rotation.y = -Math.PI / 2; g.add(bs);
      // the tally board: foreign objects removed (one more to come)
      const tb = new T.Mesh(new T.PlaneGeometry(3.6, 2.4), toon('#ffffff', { map: K3D.paint('sw-tally', 256, 170, (c, w, h) => { c.fillStyle = '#2a3a2c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a6a3a'; c.lineWidth = 10; c.strokeRect(0, 0, w, h); c.fillStyle = '#e8e4d8'; c.textAlign = 'center'; c.font = 'bold 22px monospace'; c.fillText('FOREIGN OBJECTS', w / 2, 40); c.fillText('REMOVED', w / 2, 66); c.font = 'bold 50px monospace'; c.fillStyle = '#ffe24a'; c.fillText('9,998', w / 2, 124); c.font = '16px monospace'; c.fillStyle = '#c8c4b8'; c.fillText('BEST SWEEPER 12 YRS', w / 2, 154); }) })); tb.position.set(5.85, 4.2, -3.6); tb.rotation.y = -Math.PI / 2; g.add(tb);
      // the charger: a cabinet on the back wall, a fat cable up to the docked robot, a green charge bar
      const chg = mk(new T.BoxGeometry(1.4, 3.2, 2.2), toon('#2a2a32'), 0.6); chg.position.set(5.2, 1.0, 3.6); g.add(chg);
      const bar = new T.Mesh(new T.PlaneGeometry(0.2, 2.2), K3D.flat(hot('#5aff8a', 0.9))); bar.position.set(4.48, 1.1, 3.6); bar.rotation.y = -Math.PI / 2; g.add(bar); SW.chargeBar = bar;
      g.updateMatrixWorld(true);
      const c0 = g.localToWorld(new T.Vector3(5.0, 2.6, 3.6)), c1 = g.localToWorld(new T.Vector3(3.0, 6, 2.6)), c2 = sidingAt(0).add(new T.Vector3(0, -3.6, 0));
      SW.plug = ARCADE.cable(SW.K, [c0.toArray(), c1.toArray(), c2.toArray()], { r: 0.22, col: '#2a2a30', clips: 2 }); SW.plug.userData.live = true; root.add(SW.plug);
      // racks of spare brushes, an oil drum, a toolbox, a mop and bucket
      for (let k = 0; k < 4; k++) { const sp = mk(K3D.geo('sw-spare', () => new T.CylinderGeometry(0.45, 0.45, 3.6, 14)), toon('#ffffff', { map: bristleTex() }), 0.4); sp.position.set(5.4, 1.2 + (k % 2) * 0.1, -6.6 + k * 1.0); g.add(sp); }
      const rack = mk(new T.BoxGeometry(0.8, 0.2, 4.6), toon('#8a6a3a'), 0.4); rack.position.set(5.4, 3.1, -5.1); g.add(rack);
      const drum = mk(new T.CylinderGeometry(0.8, 0.8, 1.9, 18), toon('#3a7a4a'), 0.5); drum.position.set(4.6, 0.35, 6.4); g.add(drum);
      const tool = mk(new T.BoxGeometry(1.4, 0.7, 0.7), toon('#c83a2a'), 0.4); tool.position.set(2.6, -0.25, 6.6); g.add(tool);
      const bucket = mk(new T.CylinderGeometry(0.45, 0.38, 0.7, 14), toon('#4a8ad8'), 0.4); bucket.position.set(1.2, -0.25, -6.8); g.add(bucket);
      const mop = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 3.2, 6), toon('#a07a4a')); mop.position.set(1.4, 1.1, -6.6); mop.rotation.z = 0.25; g.add(mop);
      // the mechanic polishing it (on a stepladder), another asleep on a crate with a mug
      const mech = LIFE.actor({ kind: 'worker', col: '#4ae8ff', col2: '#ffffff', hat: 'hard', s: 1.4 }); mech.position.set(-1.0, 4.4, -2.6); mech.rotation.y = 0.2; g.add(mech); SW.mech = mech;
      const lad = new T.Group(); for (const sz of [-0.5, 0.5]) { const l1 = new T.Mesh(new T.BoxGeometry(0.1, 5, 0.1), toon('#c8a060')); l1.position.set(0, 1.9, sz); l1.rotation.x = sz * 0.2; lad.add(l1); } for (let y = 0; y < 4.4; y += 0.7) { const r = new T.Mesh(new T.BoxGeometry(0.1, 0.06, 1), toon('#c8a060')); r.position.y = y; lad.add(r); } lad.position.set(-1.0, -0.6, -2.6); g.add(lad);
      const crate = mk(new T.BoxGeometry(1.4, 1.0, 1.4), toon('#8a6a3a'), 0.4); crate.position.set(3.4, -0.1, -4.6); g.add(crate);
      const nap = LIFE.actor({ kind: 'stack', col: '#ffb050', col2: '#ffffff', hat: 'cap', s: 1.2 }); nap.position.set(3.4, 0.4, -4.6); nap.rotation.y = -1.2; g.add(nap); SW.nap = nap;
      // the bay's own work lights (warm; they flash red when it wakes)
      for (const z of [-5, 0, 5]) { const p = g.localToWorld(new T.Vector3(0, 13.5, z)); sc.B.add(p.x, p.y, p.z, '#ffd8a8', { size: 0.2, speed: 0 }); }
      SW.bayLamp = sc.G.add(...g.localToWorld(new T.Vector3(-4, 12.6, 0)).toArray(), 6, '#ff3a2a', 0.0001, 0);
      sc.lamps.add(g.localToWorld(new T.Vector3(-2, 10, 0)), '#ffd8a8', 2.4, 22);
      // creatures watching from the trough's edge outside the bay (they run when it wakes)
      for (let k = 0; k < 5; k++) { const p = at(s - 8 + k * 3.2, W(s - 8 + k * 3.2) + 1.0, 0.95); sc.crit.add(p.x, p.y, p.z, { kind: pick([0, 1, 4, 5]), act: pick(['idle', 'wave', 'sit', 'idle']), yaw: yawAt(s) - Math.PI / 2, s: 0.9 }); }
    }
  }

  /* ---------- the eye beam and the dust of a strike ---------- */
  function beam(SW, root) {
    // a thin cone of red light from the eye to the chute, and a short scan line where it lands
    const m = K3D.flat(hot('#ff2a1a', 0.32), { transparent: true, opacity: 0.55, depthWrite: false, add: true, side: T.DoubleSide });
    SW.beam = new T.Mesh(new T.ConeGeometry(1, 1, 16, 1, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2), m); SW.beam.userData.live = true; SW.beam.frustumCulled = false; root.add(SW.beam);
    SW.scan = new T.Mesh(new T.PlaneGeometry(1, 0.22).rotateX(-Math.PI / 2), K3D.flat(hot('#ff3a2a', 0.9), { transparent: true, opacity: 0.8, depthWrite: false, add: true })); SW.scan.userData.live = true; SW.scan.renderOrder = 3; root.add(SW.scan);
    // the dust of a strike: little grey and fluff-coloured bits thrown up when the brush hits
    const n = 40; SW.dust = new T.InstancedMesh(K3D.geo('sw-dust', () => new T.BoxGeometry(0.16, 0.16, 0.16)), toon('#c8c4b8'), n); SW.dust.userData.live = true; SW.dust.frustumCulled = false; SW.dust.count = 0; root.add(SW.dust);
    SW.dustSeeds = Array.from({ length: n }, () => [rnd() * 2 - 1, rnd(), rnd() * 2 - 1, 0.6 + rnd()]);
    const c = new T.Color(); for (let i = 0; i < n; i++) SW.dust.setColorAt(i, c.set(pick(['#c8c4b8', '#8a867c', '#e8e0d0', '#ffd27a', '#a8a4b8'])));
  }

  /* ---------- build ---------- */
  function build(K, sc) {
    rnd = ARCADE.rnd;
    const SW = { K, t: 0, wheels: [], hands: [], caps: [], s: 0, mode: 'dock', outT: 0, armA: 0, drop: 0, strike: null, flee: null, dustT: 99, dustAt: null };
    const root = new T.Group(); K.add(root); SW.root = root;
    rail(SW, root, sc);
    SW.bot = robot(SW); root.add(SW.bot); root.add(SW.boom); root.add(SW.brush);
    beam(SW, root);
    SW.eyeGlow = sc.G.add(0, 0, 0, 1.6, '#ff2a1a', 0.32, 0);
    SW.beaconGlow = sc.G.add(0, 0, 0, 2.2, '#ffb030', 0.3, 0);
    K3D.bake(root); root.userData.live = true;
    place(SW, sidingAt(0), yawAt(BAY_S()));
    return SW;
  }

  // the robot hanging at rail point p (the trolley on the beam), facing yaw
  function place(SW, p, yaw) { SW.bot.position.copy(p).add(new T.Vector3(0, -0.4, 0)); SW.bot.rotation.set(0, yaw, 0); SW.bot.updateMatrixWorld(true); }

  /* ---------- every frame ---------- */
  function update(K, SW, st, dt) {
    SW.t += dt; const t = SW.t, sc = K.arcSc, wake = L.sweeper.wake;
    const ride = st.phase === 'ride' || st.phase === 'restart', sR = st.phase === 'intro' ? -99 : st.s;
    const near = sR > wake - 120 && sR < L.sweeper.lost + 80;
    SW.root.visible = near || !!ARCADECOIN_SCENE.camOverride || st.phase === 'intro';
    if (!SW.root.visible) { SW.flee = null; return; }
    const gold = typeof ARCADECOIN !== 'undefined' && ARCADECOIN.gold && ARCADECOIN.gold(st);
    // where it is: asleep in its bay, rolling out, chasing, or stuck at the end of its line
    let mode = sR < wake ? 'dock' : (sR >= L.sweeper.lost || st.lost) ? 'end' : SW.mode === 'dock' && SW.prevS != null && SW.prevS < wake ? 'out' : SW.mode;
    if (mode === 'dock' || SW.prevS == null) SW.outT = 0;
    // (a jump, a look shot or a restart: put it straight where it should be)
    const jump = SW.prevS == null || Math.abs(sR - SW.prevS) > 25;
    if (jump && sR >= wake && sR < L.sweeper.lost) { mode = sR - wake < 14 ? 'out' : 'chase'; SW.outT = mode === 'out' ? (sR - wake) / 10 : OUT_T; SW.s = Math.max(J(), Math.min(END(), sR - 13)); }
    if (jump && sR >= L.sweeper.lost) { mode = 'end'; SW.s = END(); }
    SW.prevS = sR;
    SW.fast = jump ? 4 : Math.max(0, (SW.fast || 0) - dt); const kF = SW.fast > 0 ? 8 : 1; // (after a jump it settles at once)
    const v = Math.max(4, R.at(Math.max(0.5, sR)).v || 10);
    let p, yaw, strikeB = null;
    if (mode === 'dock') { p = sidingAt(0); yaw = yawAt(BAY_S()); }
    else if (mode === 'out') {
      SW.outT += dt; const u = Math.min(1, SW.outT / OUT_T);
      p = sidingAt(sm(0, 1, u)); const q = sidingAt(Math.min(1, sm(0, 1, u) + 0.04)); yaw = Math.atan2(q.x - p.x, q.z - p.z);
      if (u >= 1) { mode = 'chase'; SW.s = J(); }
    } else {
      if (mode === 'chase') {
        // the next strike not yet passed: swoop forward over the heroes and stop above it
        const nb = L.brush.find(b => PR.eta(sR, b.s) > -0.35);
        const eta = nb ? PR.eta(sR, nb.s) : 99;
        let target;
        if (nb && eta < 3.0) { target = nb.s; strikeB = nb; }
        else { const ph = (t % 7.5) / 7.5, peek = sm(0.5, 0.66, ph) * (1 - sm(0.84, 1, ph)); target = sR - 13 + peek * 25; }
        const want = (target - SW.s) * 2.6 + v;
        const sp = Math.max(0, Math.min(v + 30, want));
        SW.s = Math.min(END(), kF > 1 ? SW.s + (target - SW.s) * Math.min(1, dt * 8) : SW.s + sp * dt);
        if (strikeB && Math.abs(SW.s - strikeB.s) > 4) strikeB = null;
      } else SW.s += (END() - SW.s) * Math.min(1, dt * 3);
      SW.s = Math.max(J(), Math.min(END(), SW.s));
      p = railAt(SW.s); yaw = yawAt(SW.s);
    }
    SW.mode = mode;
    place(SW, p, yaw);
    // its neck lets the body down when it is out ahead of the heroes (to strike, or just to look at them), never
    // over a checkpoint arch, never while it is over the camera
    {
      const ahead = SW.s - sR, archNear = L.checks.some(c => Math.abs(c - SW.s) < 5);
      const want = mode === 'end' ? 0.6 : mode !== 'chase' || archNear ? 0 : sm(5, 10, ahead) * (strikeB ? 1 : 0.5);
      SW.drop += (want - SW.drop) * Math.min(1, dt * 4 * kF);
      SW.body.position.y = -2.6 - SW.drop * DROP; SW.tube.scale.y = 1 + SW.drop * DROP;
      // (and swivels round to face them, its eye on them)
      const face = mode === 'chase' ? sm(3, 8, ahead) : 0;
      SW.turn = (SW.turn || 0) + (face - (SW.turn || 0)) * Math.min(1, dt * 3 * kF); SW.body.rotation.y = SW.turn * Math.PI;
      SW.bot.updateMatrixWorld(true);
    }
    const awake = mode !== 'dock';
    // the eye: shut while it sleeps; awake it slides along the visor (scanning), blinks hard at the end of the line
    SW.lid.visible = !awake;
    const blinkEnd = mode === 'end' && Math.sin(t * 14) > 0;
    SW.eye.visible = awake && !blinkEnd;
    SW.eye.position.x = awake ? Math.sin(t * (mode === 'end' ? 9 : 2.6)) * 1.25 : 0;
    SW.beacon.rotation.y = awake ? t * 7 : 0;
    // the boom and the brush: down across the strip while a strike is on, tucked up under its belly otherwise
    let aim = 0, xc = 0, span = 3.4, bs = SW.s;
    if (strikeB) {
      const eta = PR.eta(sR, strikeB.s);
      if (eta < 0.95 && eta > -0.35) aim = 1;
      const lo = Math.max(strikeB.x0, -W(strikeB.s)), hi = Math.min(strikeB.x1, W(strikeB.s));
      xc = (lo + hi) / 2; span = Math.max(2.2, hi - lo); bs = strikeB.s;
      // (gold help: it slams down beside the chute instead)
      if (gold) { xc = Math.sign(xc || 1) * (W(strikeB.s) + 1.6); span = 2.4; }
      if (SW.strike !== strikeB) { SW.strike = strikeB; SW.hit = false; }
    }
    const was = SW.armA;
    SW.armA += ((aim ? 1 : 0) - SW.armA) * Math.min(1, dt * (aim ? 9 : 3.5) * kF);
    if (aim && was < 0.85 && SW.armA >= 0.85 && !SW.hit) { SW.hit = true; SW.dustT = 0; SW.dustAt = vv(R.bankLocal(bs, xc, 0.3)); SW.dustSpan = span; }
    {
      const a = SW.armA, pv = SW.body.localToWorld(new T.Vector3(0, -PIVOT, 0));
      const tuck = SW.body.localToWorld(new T.Vector3(0, -PIVOT - 1.6, 0.6));
      const down = vv(R.bankLocal(bs, xc, 0.66));
      const bp = tuck.clone().lerp(down, a);
      const len = Math.max(0.6, pv.distanceTo(bp));
      SW.boom.position.copy(pv); SW.boom.lookAt(bp); SW.boom.rotateX(-Math.PI / 2);
      SW.b1.scale.y = len * 0.55; SW.b2.scale.y = len; SW.hub.position.y = -len;
      const f = R.at(bs);
      SW.brush.position.copy(bp); SW.brush.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vv(f.br), vv(f.bu), new T.Vector3().crossVectors(vv(f.br), vv(f.bu))));
      if (a < 0.5) { SW.brush.quaternion.slerp(SW.bot.quaternion, 1 - a * 2); }
      const sp2 = span * (0.55 + 0.45 * a);
      SW.roll.scale.set(sp2, 1, 1); SW.caps.forEach(c => { c.position.x = c.userData.sx * (sp2 / 2 + 0.05); }); SW.frame.scale.x = sp2;
      SW.roll.rotation.x -= dt * (awake ? 4 + a * 14 : 0);
    }
    // its side hands: a little twitch while it hunts, flailing at the end of the line
    SW.hands.forEach(({ sh, el, sx }, k) => {
      const fl = mode === 'end' ? 1 : 0, tw = awake ? 0.25 : 0.05;
      sh.rotation.z = sx * (0.35 + fl * (0.8 + Math.sin(t * 11 + k) * 0.7) + Math.sin(t * 3 + k) * tw);
      sh.rotation.x = -0.3 + fl * Math.sin(t * 9 + k * 2) * 0.8;
      el.rotation.x = -0.6 + Math.sin(t * 4 + k) * tw - fl * 0.6;
    });
    for (const wh of SW.wheels) wh.rotation.x += dt * (mode === 'chase' ? 6 : 0);
    // glows: the eye, the beacon, the bay's warning lamp, the buffer's lamp
    const ep = SW.eye.getWorldPosition(new T.Vector3());
    sc.G.set(SW.eyeGlow, ep.x, ep.y, ep.z, SW.eye.visible ? 1.6 : 0.001);
    const bpw = SW.beacon.getWorldPosition(new T.Vector3());
    sc.G.set(SW.beaconGlow, bpw.x, bpw.y, bpw.z, awake ? 1.6 + Math.max(0, Math.sin(t * 7)) * 1.2 : 0.001);
    { const bp = SW.bayG.localToWorld(new T.Vector3(-4, 12.6, 0)); sc.G.set(SW.bayLamp, bp.x, bp.y, bp.z, sR > wake - 2 && sR < wake + 60 && Math.sin(t * 8) > 0 ? 6 : 0.001); }
    // the eye beam: a scanning sweep across the chute ahead; locked on the strip when a strike comes
    {
      // (only while it is out ahead where the camera sees it: from behind, the beam would fill the picture)
      const show = mode === 'chase' && SW.s > sR - 4;
      SW.beam.visible = SW.scan.visible = show && ride;
      if (show) {
        const sAim = strikeB ? strikeB.s : Math.min(PR.len - 2, SW.s + 9), xAim = strikeB ? xc : Math.sin(t * 2.2) * W(sAim) * 0.85;
        const tp = vv(R.bankLocal(sAim, xAim, 0.06));
        const len = ep.distanceTo(tp), rad = Math.max(0.5, len * 0.06);
        SW.beam.position.copy(ep); SW.beam.lookAt(tp); SW.beam.scale.set(rad, rad, len);
        SW.beam.material.opacity = strikeB ? 0.75 : 0.45;
        const f = R.at(sAim); SW.scan.position.copy(tp); SW.scan.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vv(f.br), vv(f.bu), new T.Vector3().crossVectors(vv(f.br), vv(f.bu))));
        SW.scan.scale.set(strikeB ? span : 2.4, 1, 1);
      }
    }
    // the dust thrown up by a strike
    SW.dustT += dt;
    if (SW.dustAt && SW.dustT < 1.2) {
      const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), u = SW.dustT, f = R.at(bs);
      SW.dust.count = SW.dustSeeds.length;
      SW.dustSeeds.forEach(([a, b, c, k], i) => {
        const x = a * SW.dustSpan * 0.55, up = (2.4 * k * u - 4.5 * u * u) + 0.2, out = c * 2.2 * u * k;
        const pos = SW.dustAt.clone().addScaledVector(vv(f.br), x).addScaledVector(vv(f.t), out).addScaledVector(vv(f.bu), Math.max(0, up));
        e.set(u * 9 * k, u * 7, 0); q.setFromEuler(e); const s = Math.max(0.01, 1 - u / 1.2); m4.compose(pos, q, new T.Vector3(s, s, s)); SW.dust.setMatrixAt(i, m4);
      });
      SW.dust.instanceMatrix.needsUpdate = true;
    } else SW.dust.count = 0;
    // the bay: the charge bar while it sleeps; the mechanic polishes, then ducks; the napper sleeps through it all
    SW.chargeBar.scale.y = awake ? 0.05 : 0.7 + Math.sin(t * 0.8) * 0.3;
    SW.plug.visible = !awake;
    LIFE.pose(SW.mech, awake ? 'tremble' : 'work', t);
    LIFE.pose(SW.nap, 'sleep', t);
    // the creatures near it run (the instanced crowds read this)
    SW.flee = awake && mode !== 'end' ? [SW.bot.position.x, SW.bot.position.y - 8, SW.bot.position.z, 16] : null;
  }

  return { build, update };
})();

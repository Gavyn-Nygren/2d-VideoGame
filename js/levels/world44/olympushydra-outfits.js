/* Pip & Bo - 44-4 Hydra Marsh: the 3D outfit 'olympushydra' and the two heroes' tools. Loaded on demand with the 3D kit.
   The matching 2D outfit (previews, world page, title run) is defineOutfit('olympushydra') in hydra-marsh.js.
   Bronze-age heroes, a little too small for their kit.
     Pip (torch): a bronze breastplate with a sun embossed on it over a short white tunic with a green Greek key hem, a
     laurel wreath round the sprout (the sprout stands up through it), leather wrist guards, sandals laced up, and a
     short olive-green cloak pinned at one shoulder that flaps as Pip runs.
     Bo (sword): a bronze helmet with a tall teal horsehair crest and cut-outs so both ears stand free, a round bronze
     shield slung on the back with an owl painted on it, a teal tunic with a white wave hem and a bronze belt, bronze
     shin guards.
   Both: mud splashes that build up over the level (st.hero[k].mud; ohMud's material opacity, set by the scenery).
   Pip wears no blue, Bo no orange or red; eyes, sprout and ears stay clear.
   OLYHYDRA_GEAR.torch()  a tall olive-wood staff bound in bronze, an iron basket of real flame at the top
                          (.set(on, t, k), .tip: the flame's spot)
   OLYHYDRA_GEAR.sword()  a short leaf-bladed bronze sword with a teal-wrapped grip (grip at the origin, blade up +Y) */
'use strict';

const OLYHYDRA_GEAR = (function () {
  const T = K3D.T, O = OLYMPUS;
  const BW = K3D.HERO.w, BH = K3D.HERO.h, BD = K3D.HERO.d;
  const INK = '#2a1e12';
  const mk = (geo, mat, o) => K3D.mesh(geo, mat, o || { ink: INK, inkW: 0.7 });
  const def3 = (n, fn, o) => K3D.definePart3(n, Object.assign({ build: fn }, o || {}));
  const BRZ = '#c9913e', BRZ_D = '#8a5a22', BRZ_L = '#f0c878';
  const bronze = () => K3D.mat('oh|bronze', () => K3D.toon(BRZ));
  const bronzeD = () => K3D.mat('oh|bronzeD', () => K3D.toon(BRZ_D));
  // a shell round the body (the same rounded box a touch bigger), painted only where the clothes are (u 0.25 is the
  // front, 0.75 the back; v 0 the feet, 1 the top). The body's own outline draws round it.
  const shell = (key, k, painter) => {
    const tex = K3D.paint('oh-shell|' + key, 512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); painter(c, w, h); });
    const m = K3D.mesh(K3D.geo('oh-shell|' + k, () => {
      // (v runs straight up the height, so the painted bands land where they are drawn)
      const H = BH * (1 + (k - 1) * 0.5), g = K3D.roundBox(BW * k, H, BD * k, 0.6, 40), p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setY(i, p.getY(i) / H);
      return g;
    }), K3D.mat('oh-shellM|' + key, () => K3D.toon('#ffffff', { map: tex, alphaTest: 0.5 })), { ink: false });
    m.position.y = -BH * 0.17 - BH * (k - 1) * 0.25;
    return m;
  };
  // v (0 feet .. 1 top) to the texture's y
  const vy = (h, v) => h * (1 - v);

  /* ---------------- Pip ---------------- */
  def3('ohPipKit', () => {
    const g = new T.Group();
    // the tunic and the breastplate: white skirt with the green key hem (v 0.05..0.25), bronze plate (0.24..0.5)
    g.add(shell('pip', 1.04, (c, w, h) => {
      const y0 = vy(h, 0.25), y1 = vy(h, 0.04);
      c.fillStyle = '#f6f1e4'; c.fillRect(0, y0, w, y1 - y0);
      for (let x = 0; x < w; x += 14) { c.fillStyle = 'rgba(160,150,130,0.25)'; c.fillRect(x, y0, 3, y1 - y0); } // pleats
      const hy = y1 - 18; c.fillStyle = '#3f8a4a'; c.fillRect(0, hy, w, 13);
      c.strokeStyle = '#f6f1e4'; c.lineWidth = 2;
      for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x + 2, hy + 11); c.lineTo(x + 2, hy + 3); c.lineTo(x + 12, hy + 3); c.lineTo(x + 12, hy + 8); c.lineTo(x + 7, hy + 8); c.stroke(); }
      c.fillStyle = '#2a2a22'; c.fillRect(0, y1 - 2, w, 2);
      // the breastplate: bronze with a darker rim, a highlight
      const p0 = vy(h, 0.52), p1 = vy(h, 0.24);
      c.fillStyle = BRZ; c.fillRect(0, p0, w, p1 - p0);
      c.fillStyle = BRZ_D; c.fillRect(0, p0, w, 4); c.fillRect(0, p1 - 5, w, 5);
      c.fillStyle = 'rgba(255,240,200,0.35)'; c.fillRect(0, p0 + 8, w, 5);
      for (let x = 0; x < w; x += 6) { c.fillStyle = 'rgba(90,50,20,0.5)'; c.fillRect(x, p1 - 4, 2, 2); } // rivets
      // shoulder straps (leather) at the sides
      for (const u of [0.0, 0.5]) { c.fillStyle = '#6a4a2a'; c.fillRect(u * w - 9, vy(h, 0.62), 18, p0 - vy(h, 0.62)); }
      // the laces of the sandals round the bottom
      c.strokeStyle = '#6a4a2a'; c.lineWidth = 2;
      for (let x = 0; x < w; x += 18) { c.beginPath(); c.moveTo(x, vy(h, 0.0)); c.lineTo(x + 9, vy(h, 0.04)); c.lineTo(x + 18, vy(h, 0.0)); c.stroke(); }
    }));
    // the sun embossed on the front of the plate (real relief)
    const sun = new T.Group(); sun.position.set(0, BH * 0.38 - BH * 0.17, K3D.roundBoxFront(BW, BH, BD, 0.6, 0, BH * 0.38) * 1.04 + 0.006); g.add(sun);
    const disc = mk(K3D.geo('oh-sun', () => new T.CylinderGeometry(0.06, 0.065, 0.025, 18).rotateX(Math.PI / 2)), K3D.mat('oh|bronzeL', () => K3D.toon(BRZ_L)), { ink: BRZ_D, inkW: 0.5 }); sun.add(disc);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, ray = mk(K3D.geo('oh-ray', () => new T.ConeGeometry(0.018, 0.06, 4)), bronze(), { ink: BRZ_D, inkW: 0.4 }); ray.position.set(Math.sin(a) * 0.095, Math.cos(a) * 0.095, -0.004); ray.rotation.z = -a; sun.add(ray); }
    // the cloak pin at the left shoulder
    const pin = mk(K3D.geo('oh-pin', () => new T.SphereGeometry(0.035, 10, 8)), K3D.mat('oh|bronzeL', () => K3D.toon(BRZ_L))); pin.position.set(-BW * 0.38, BH * 0.52 - BH * 0.17, BD * 0.3); g.add(pin);
    // sandals: two soles peeking out in front, laced
    for (const sx of [-1, 1]) { const so = mk(K3D.geo('oh-sole', () => { const s = new T.SphereGeometry(0.1, 12, 6); s.scale(0.7, 0.18, 1.1); return s; }), K3D.mat('oh|leather', () => K3D.toon('#7a5532'))); so.position.set(sx * 0.13, -BH * 0.17 + 0.012, BD * 0.32); g.add(so); }
    return g;
  }, { at: 'body' });
  def3('ohPipCloak', (o, x) => {
    // a short olive cloak hanging from the shoulders down the back, pinned at the left; it flaps (userData.flap)
    const g = new T.Group();
    const geo = K3D.geo('oh-cloak', () => {
      const c = new T.CylinderGeometry(BW * 0.53, BW * 0.62, BH * 0.5, 16, 6, true, Math.PI * 0.6, Math.PI * 0.8);
      c.translate(0, -BH * 0.25, 0); c.scale(1, 1, BD / BW * 1.12); return c;
    });
    const tex = K3D.paint('oh-cloakTex', 128, 128, (c, w, h) => { c.fillStyle = '#6f7d3a'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { c.fillStyle = 'rgba(40,50,20,0.25)'; c.fillRect(x, 0, 3, h); } c.fillStyle = '#c9a54a'; c.fillRect(0, h - 10, w, 5); });
    const cl = mk(geo, K3D.mat('oh|cloak', () => K3D.toon('#ffffff', { map: tex, side: T.DoubleSide })), { ink: '#3a4020', inkW: 0.6 });
    const piv = new T.Group(); piv.position.set(0, BH * 0.36, -0.02); piv.add(cl); g.add(piv);
    g.userData.flap = piv; g.userData.cloak = cl;
    return g;
  }, { at: 'body' });
  def3('ohWreath', () => {
    const g = new T.Group();
    const leaf = K3D.geo('oh-laurel', () => { const s = new T.SphereGeometry(0.045, 8, 5); s.scale(0.5, 1, 0.22); return s; });
    const lm = K3D.mat('oh|laurel', () => K3D.toon('#4f9a3e')), lm2 = K3D.mat('oh|laurel2', () => K3D.toon('#6db552'));
    const band = mk(K3D.geo('oh-wreathBand', () => new T.TorusGeometry(BW * 0.43, 0.016, 5, 32).rotateX(Math.PI / 2)), K3D.mat('oh|stem', () => K3D.toon('#3d6e2e')), { ink: false });
    band.scale.set(1, 1, BD / BW * 1.06); band.position.y = -0.1; g.add(band);
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * Math.PI * 2; if (Math.abs(Math.sin(a / 2)) < 0.12) continue; // a gap at the front
      for (const s of [-1, 1]) {
        const l = mk(leaf, (i + (s > 0 ? 1 : 0)) % 2 ? lm : lm2, { ink: '#234a1c', inkW: 0.45 });
        l.position.set(Math.sin(a) * BW * 0.43, -0.08 + s * 0.012, Math.cos(a) * BD * 0.46); l.rotation.set(0, a + Math.PI / 2, s * 0.6 + 0.2);
        g.add(l);
      }
    }
    return g;
  }, { at: 'head' });
  def3('ohWrists', (o, x) => {
    // leather wrist guards on both little arms (hung on the arms so they swing with them)
    const g = new T.Group();
    for (const arm of x.hero.userData.arms) {
      const w = mk(K3D.geo('oh-wrist', () => new T.CylinderGeometry(0.075, 0.08, 0.09, 12)), K3D.mat('oh|leather', () => K3D.toon('#7a5532')), { ink: INK, inkW: 0.5 });
      w.position.y = -0.21; arm.arm.add(w); x.hero.userData.worn.push(w);
    }
    return g;
  }, { at: 'body' });

  /* ---------------- Bo ---------------- */
  def3('ohBoKit', () => {
    const g = new T.Group();
    // the teal tunic with the white wave hem and a bronze belt (v 0.04..0.34)
    g.add(shell('bo', 1.04, (c, w, h) => {
      const y0 = vy(h, 0.36), y1 = vy(h, 0.04);
      c.fillStyle = '#2f8f86'; c.fillRect(0, y0, w, y1 - y0);
      for (let x = 0; x < w; x += 14) { c.fillStyle = 'rgba(10,50,48,0.25)'; c.fillRect(x, y0, 3, y1 - y0); }
      const hy = y1 - 16; c.fillStyle = '#f2f6f4';
      for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, hy + 12); c.quadraticCurveTo(x + 2, hy, x + 9, hy + 2); c.quadraticCurveTo(x + 15, hy + 4, x + 12, hy + 8); c.quadraticCurveTo(x + 9, hy + 10, x + 8, hy + 7); c.lineTo(x + 6, hy + 12); c.closePath(); c.fill(); }
      c.fillRect(0, hy + 11, w, 3);
      // the belt with a buckle at the front
      c.fillStyle = BRZ; c.fillRect(0, y0, w, 9); c.fillStyle = BRZ_D; c.fillRect(0, y0 + 7, w, 2);
      c.fillStyle = BRZ_L; c.fillRect(w * 0.25 - 8, y0 - 1, 16, 11);
      // the shield strap across the chest (leather), from the right shoulder to the left hip
      c.strokeStyle = '#5a3a20'; c.lineWidth = 7; c.beginPath(); c.moveTo(w * 0.15, vy(h, 0.72)); c.lineTo(w * 0.34, y0); c.stroke();
      c.strokeStyle = '#5a3a20'; c.beginPath(); c.moveTo(w * 0.85, vy(h, 0.72)); c.lineTo(w * 0.66, y0); c.stroke();
    }));
    // bronze shin guards: two curved plates low on the front
    for (const sx of [-1, 1]) {
      const gr = mk(K3D.geo('oh-greave', () => new T.CylinderGeometry(0.075, 0.07, 0.17, 10, 1, true, -0.9, 1.8)), K3D.mat('oh|bronzeS', () => K3D.toon(BRZ, { side: T.DoubleSide })), { ink: BRZ_D, inkW: 0.5 });
      gr.position.set(sx * 0.13, -BH * 0.17 + 0.1, BD * 0.27); g.add(gr);
    }
    return g;
  }, { at: 'body' });
  def3('ohHelmet', (o, x) => {
    const g = new T.Group();
    // the bowl: a dome over the top of the head with a brim and cheek pieces, cut away round the ears
    const bowl = mk(K3D.geo('oh-helm', () => {
      const s = new T.SphereGeometry(BW * 0.5, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.42);
      s.scale(1, 0.95, BD / BW * 1.12); return s;
    }), bronze(), { ink: BRZ_D, inkW: 0.8 });
    bowl.position.y = -0.17; g.add(bowl);
    const brim = mk(K3D.geo('oh-brim', () => new T.TorusGeometry(BW * 0.47, 0.022, 6, 32).rotateX(Math.PI / 2)), bronzeD(), { ink: false }); brim.scale.set(1, 1, BD / BW * 1.12); brim.position.y = -0.1; g.add(brim);
    for (const sx of [-1, 1]) { const ck = mk(K3D.geo('oh-cheek', () => new T.BoxGeometry(0.05, 0.13, 0.14)), bronze(), { ink: BRZ_D, inkW: 0.6 }); ck.position.set(sx * BW * 0.4, -0.18, BD * 0.24); ck.rotation.y = sx * 0.5; g.add(ck); }
    const shine = new T.Mesh(K3D.geo('oh-hshine', () => new T.SphereGeometry(1, 10, 6)), K3D.mat('oh|shine', () => K3D.flat('#fff3cf', { transparent: true, opacity: 0.45, depthWrite: false }))); shine.scale.set(0.07, 0.03, 0.02); shine.position.set(-0.1, 0.0, 0.18); shine.rotation.set(-0.6, -0.4, 0.4); shine.userData.noSee = true; g.add(shine);
    // the crest holder and the tall teal horsehair crest, front to back, with strands
    const hold = mk(K3D.geo('oh-hold', () => new T.BoxGeometry(0.05, 0.08, 0.16)), bronzeD()); hold.position.y = 0.06; g.add(hold);
    const crest = K3D.geo('oh-crest', () => {
      const s = new T.Shape(); s.moveTo(-0.24, 0.0); s.quadraticCurveTo(-0.2, 0.28, 0.08, 0.3); s.quadraticCurveTo(0.34, 0.28, 0.4, 0.06); s.quadraticCurveTo(0.34, 0.1, 0.28, 0.02); s.quadraticCurveTo(0.1, 0.12, -0.24, 0.0);
      return new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 12 }).translate(0, 0, -0.025).rotateY(Math.PI / 2);
    });
    const cr = mk(crest, K3D.mat('oh|crest', () => K3D.toon('#2aa59a')), { ink: '#124a44', inkW: 0.8 }); cr.position.y = 0.08; g.add(cr);
    const strandM = K3D.mat('oh|strand', () => K3D.toon('#53c2b5'));
    for (let i = 0; i < 9; i++) { const st = new T.Mesh(K3D.geo('oh-strand', () => new T.CylinderGeometry(0.006, 0.006, 0.14, 3)), strandM); const u = i / 8; st.position.set(0.03 * ((i % 2) * 2 - 1), 0.25 - Math.abs(u - 0.45) * 0.2, -0.2 + u * 0.55); st.rotation.x = -0.4 + u * 0.8; g.add(st); }
    g.userData.crest = cr;
    return g;
  }, { at: 'head' });
  // the owl on Bo's shield (painted)
  const shieldTex = () => K3D.paint('oh-shieldFace', 256, 256, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    c.fillStyle = BRZ; c.fillRect(0, 0, w, h);
    c.fillStyle = '#efe6d0'; c.beginPath(); c.arc(cx, cy, w * 0.4, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#2a2220'; c.lineWidth = 5; c.stroke();
    // wave trim inside the rim
    c.fillStyle = '#2f8f86'; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; c.beginPath(); c.arc(cx + Math.cos(a) * w * 0.36, cy + Math.sin(a) * w * 0.36, 6, 0, Math.PI * 2); c.fill(); }
    // the owl, black-figure style with pale eyes
    c.fillStyle = '#2a2220'; c.beginPath(); c.ellipse(cx, cy + 12, 34, 46, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(cx - 30, cy - 22); c.lineTo(cx - 24, cy - 48); c.lineTo(cx - 10, cy - 30); c.lineTo(cx + 10, cy - 30); c.lineTo(cx + 24, cy - 48); c.lineTo(cx + 30, cy - 22); c.fill();
    c.fillStyle = '#efe6d0'; c.beginPath(); c.arc(cx - 13, cy - 14, 11, 0, Math.PI * 2); c.arc(cx + 13, cy - 14, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#c76a3c'; c.beginPath(); c.arc(cx - 13, cy - 14, 5, 0, Math.PI * 2); c.arc(cx + 13, cy - 14, 5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e0b25a'; c.beginPath(); c.moveTo(cx - 4, cy - 4); c.lineTo(cx + 4, cy - 4); c.lineTo(cx, cy + 6); c.fill();
    c.strokeStyle = '#efe6d0'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(cx, cy + 22 + i * 8, 14 - i * 2, 0.3, Math.PI - 0.3); c.stroke(); }
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(70,40,10,${O.rnd() * 0.15})`; c.fillRect(O.rnd() * w, O.rnd() * h, 3, 2); }
  });
  def3('ohShield', () => {
    const g = new T.Group();
    const r = BW * 0.5;
    const back = mk(K3D.geo('oh-shieldBody', () => new T.CylinderGeometry(r, r * 0.98, 0.05, 32).rotateX(Math.PI / 2)), bronze(), { ink: BRZ_D, inkW: 0.8 });
    g.add(back);
    const face = new T.Mesh(K3D.geo('oh-shieldFaceG', () => new T.CircleGeometry(r * 0.97, 32)), K3D.mat('oh|shieldFace', () => K3D.toon('#ffffff', { map: shieldTex() })));
    face.rotation.y = Math.PI; face.position.z = -0.027; g.add(face);
    const rim = mk(K3D.geo('oh-shieldRim', () => new T.TorusGeometry(r, 0.022, 6, 32)), bronzeD(), { ink: false }); g.add(rim);
    g.position.set(0, 0.02, -0.08); g.rotation.set(0.12, 0, 0.18);
    return g;
  }, { at: 'back' });

  /* ---------------- mud splashes (both): a shell painted with splashes, faded in as st.hero[k].mud grows ---------------- */
  def3('ohMud', (o, x) => {
    const tex = K3D.paint('oh-mud|' + x.id, 512, 256, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      let s = 91 + x.id * 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let i = 0; i < 70; i++) {
        const y = h * (1 - r() * r() * 0.5), xx = r() * w, rad = 3 + r() * 10;
        c.fillStyle = `rgba(${84 + r() * 20},${62 + r() * 14},${40},${0.7 + r() * 0.3})`; c.beginPath(); c.arc(xx, y, rad, 0, Math.PI * 2); c.fill();
        for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(xx + (r() - 0.5) * rad * 3, y + (r() - 0.5) * rad * 3, rad * 0.3, 0, Math.PI * 2); c.fill(); }
      }
    });
    const m = K3D.toon('#ffffff', { map: tex, transparent: true, opacity: 0, depthWrite: false });
    const sh = K3D.mesh(K3D.geo('oh-shell|1.06', () => K3D.roundBox(BW * 1.06, BH * 1.03, BD * 1.06, 0.6, 40)), m, { ink: false, cast: false });
    sh.position.y = -BH * 0.17 - BH * 0.015; sh.renderOrder = 11; sh.userData.noSee = true;
    const g = new T.Group(); g.add(sh); g.userData.mud = m;
    return g;
  }, { at: 'body' });

  K3D.defineOutfit3('olympushydra', {
    pip: [['ohPipKit'], ['ohPipCloak'], ['ohWreath'], ['ohWrists'], ['ohMud']],
    bo: [['ohBoKit'], ['ohShield'], ['ohHelmet'], ['ohMud']],
  });

  /* ---------------- the tools ---------------- */
  const G = {};
  G.torch = function () {
    const g = new T.Group();
    const wood = K3D.mat('oh|olivewood', () => K3D.toon('#8a6a42'));
    const staff = mk(K3D.geo('oh-staff', () => { const c = new T.CylinderGeometry(0.03, 0.036, 1.15, 8); c.translate(0, 0.575, 0); const a = c.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + Math.sin(a.getY(i) * 7) * 0.008); c.computeVertexNormals(); return c; }), wood, { ink: INK, inkW: 0.7 });
    g.add(staff);
    // bronze bindings
    for (const y of [0.2, 0.55, 0.86]) { const b = mk(K3D.geo('oh-bind', () => new T.CylinderGeometry(0.042, 0.042, 0.05, 10)), bronze(), { ink: BRZ_D, inkW: 0.5 }); b.position.y = y; g.add(b); }
    // the iron basket: a cup of bent straps round the burning pitch
    const iron = K3D.mat('oh|iron', () => K3D.toon('#3e3a38'));
    const cup = new T.Group(); cup.position.y = 1.15; g.add(cup);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, s = mk(K3D.geo('oh-strap', () => new T.TorusGeometry(0.1, 0.01, 4, 8, Math.PI * 0.55)), iron, { ink: '#151210', inkW: 0.5 }); s.rotation.set(0, a, Math.PI * 0.72); s.position.set(Math.sin(a) * 0.02, 0.06, Math.cos(a) * 0.02); cup.add(s); }
    const ring = mk(K3D.geo('oh-iring', () => new T.TorusGeometry(0.1, 0.012, 5, 16).rotateX(Math.PI / 2)), iron, { ink: '#151210', inkW: 0.5 }); ring.position.y = 0.15; cup.add(ring);
    const pitch = mk(K3D.geo('oh-pitch', () => new T.SphereGeometry(0.075, 10, 8)), K3D.mat('oh|pitch', () => K3D.toon('#2a1e16')), { ink: false }); pitch.position.y = 0.08; cup.add(pitch);
    const flame = O.flame(0.62); flame.position.y = 0.12; cup.add(flame);
    // smoke when out: a few grey puffs rising
    const smokeM = K3D.mat('oh|smoke', () => K3D.flat('#cfcac2', { transparent: true, opacity: 0.5, depthWrite: false }));
    const smoke = [];
    for (let i = 0; i < 4; i++) { const p = new T.Mesh(K3D.geo('oh-puff', () => new T.SphereGeometry(0.06, 8, 6)), smokeM); p.userData.noSee = true; cup.add(p); smoke.push(p); }
    g.userData.tip = cup;
    g.set = function (on, t, k = 1) {
      flame.set(on, t, k);
      pitch.material = on ? K3D.mat('oh|pitchHot', () => K3D.toon('#5a2a10', { emissive: '#ff6a1a', emissiveIntensity: 0.6 })) : K3D.mat('oh|pitch', () => K3D.toon('#2a1e16'));
      for (let i = 0; i < smoke.length; i++) { const p = smoke[i], u = ((t * 0.5 + i / smoke.length) % 1); p.visible = !on; p.position.set(Math.sin(t + i) * 0.05 * u, 0.15 + u * 0.7, 0); p.scale.setScalar(0.5 + u * 1.6); }
    };
    return g;
  };
  G.sword = function () {
    const g = new T.Group();
    // a leaf-shaped bronze blade (wider toward the tip), a ridge down the middle
    const blade = mk(K3D.geo('oh-blade', () => {
      const s = new T.Shape(); s.moveTo(-0.035, 0); s.quadraticCurveTo(-0.075, 0.3, -0.055, 0.44); s.quadraticCurveTo(-0.03, 0.52, 0, 0.58); s.quadraticCurveTo(0.03, 0.52, 0.055, 0.44); s.quadraticCurveTo(0.075, 0.3, 0.035, 0); s.closePath();
      return new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 1, curveSegments: 10 }).translate(0, 0.09, -0.006);
    }), K3D.mat('oh|blade', () => K3D.toon('#e0b25a')), { ink: '#5a3a14', inkW: 0.8 });
    g.add(blade);
    const ridge = new T.Mesh(K3D.geo('oh-ridge', () => new T.BoxGeometry(0.008, 0.46, 0.03).translate(0, 0.33, 0)), K3D.mat('oh|ridge', () => K3D.toon('#fff0c0'))); g.add(ridge);
    const guard = mk(K3D.geo('oh-guard', () => new T.BoxGeometry(0.17, 0.035, 0.05)), bronzeD(), { ink: INK, inkW: 0.6 }); guard.position.y = 0.08; g.add(guard);
    const grip = mk(K3D.geo('oh-grip', () => new T.CylinderGeometry(0.022, 0.024, 0.13, 8)), K3D.mat('oh|grip', () => K3D.toon('#2f8f86')), { ink: INK, inkW: 0.6 }); grip.position.y = 0.0; g.add(grip);
    for (let i = 0; i < 3; i++) { const w = new T.Mesh(K3D.geo('oh-wrap', () => new T.TorusGeometry(0.024, 0.005, 3, 10).rotateX(Math.PI / 2)), K3D.mat('oh|wrap', () => K3D.toon('#1f6a62'))); w.position.y = -0.04 + i * 0.04; g.add(w); }
    const pommel = mk(K3D.geo('oh-pommel', () => new T.SphereGeometry(0.03, 10, 8)), bronze(), { ink: INK, inkW: 0.5 }); pommel.position.y = -0.08; g.add(pommel);
    // the swing's trail (a pale arc, shown for a moment)
    const trail = new T.Mesh(K3D.geo('oh-trail', () => new T.RingGeometry(0.35, 0.68, 20, 1, 0, Math.PI * 0.9)), K3D.mat('oh|trail', () => K3D.flat('#eef8ff', { transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide })));
    trail.userData.noSee = true; trail.visible = false; g.userData.trail = trail;
    return g;
  };
  return G;
})();

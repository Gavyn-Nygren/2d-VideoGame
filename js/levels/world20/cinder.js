/* Pip & Bo - 20-1 Volcano Dragon: Cinder himself (Dec 2026). A big, heavy, goofy dragon: tail, neck, wings, legs, jaw and
   eyes all move by themselves, so he can sniff a cake, breathe fire, lose his balance, sulk in the lava and cry with joy.

     const c = Cinder.make({ x, y, s })       x, y = between his feet; he looks left with face -1 and right with face 1
     Cinder.step(c, dt)                       the body follows: head to (c.tx, c.ty), wings, blinking, breathing
     Cinder.draw(c)                           in the level's coordinates
     Cinder.mouth(c)                          { x, y, a }: where the fire comes out and which way he looks
   What to set (all of it eases there):
     tx, ty      where the head wants to be, from his feet, as if he looked left (default -95, -232)      hr  its tilt
     wing        0 folded .. 1 spread          flap  beats a second (0 = still)          fly  true: legs dangle
     jaw  0..1   glow 0..1 (fire in the belly)      puff 0..1 (cheeks)      eye  '' | 'angry' | 'wide' | 'happy' | 'sad' | 'dizzy' |
     'sleep' | 'shut'      gx, gy  where he looks (-1..1)      arms  '' | 'up' | 'hold' | 'cling' | 'shy'      rot  the whole body
     lava        a height: everything under it is out of sight (he sits in the lava)      foam  a beard and a crown of bubbles
     load        draws what he holds in his arms, at 0, 0 (null = nothing)
     hat         a paper crown      sq  squash after a landing      tail  0 lazy .. 1 lashing */
'use strict';

const CIN = { out: '#34102c', main: '#e2492c', lite: '#ff8b45', dark: '#a3243c', deep: '#661636', belly: '#ffdca6', belly2: '#e79a5c', spike: '#ffc24c', spike2: '#c87a24', horn: '#fff0d0', horn2: '#c79a74', skin: '#ffb35c', skin2: '#d63e3c' };

const Cinder = {
  make(o) { return Object.assign({ x: 0, y: 0, s: 1, face: -1, rot: 0, hx: -95, hy: -232, tx: -95, ty: -232, hr: 0, hr0: 0, jaw: 0, jaw0: 0, wing: 0, wing0: 0, flap: 0, fp: 0, fly: false, fl: 0, glow: 0, glow0: 0, puff: 0, puff0: 0, eye: '', gx: -0.5, gy: 0.2, gx0: 0, gy0: 0, arms: '', ar: 0, lava: null, foam: 0, hat: 0, sq: 0, load: null, tail: 0.3, tp: 0, t: 0, blink: 2, f: -1, cry: 0, up: 0 }, o); },
  step(c, dt) {
    const e = (k, r) => (k) * Math.min(1, dt * r); c.t += dt; c.fp += dt * c.flap * 6.283; c.tp += dt * (1.4 + c.tail * 5);
    c.hx += e(c.tx - c.hx, 7); c.hy += e(c.ty - c.hy, 7); c.hr0 += e(c.hr - c.hr0, 9); c.jaw0 += e(c.jaw - c.jaw0, 16); c.wing0 += e(c.wing - c.wing0, 7); c.glow0 += e(c.glow - c.glow0, 7); c.puff0 += e(c.puff - c.puff0, 9); c.gx0 += e(c.gx - c.gx0, 12); c.gy0 += e(c.gy - c.gy0, 12); c.fl += e((c.fly ? 1 : 0) - c.fl, 7); c.f += e(c.face - c.f, 13); c.up += e((c.arms === 'up' ? 1 : 0) - c.up, 12);
    c.sq *= Math.exp(-dt * 7); c.blink -= dt; if (c.blink < -0.13) c.blink = 1.6 + (Math.sin(c.t * 91.7) + 1) * 1.6; c.dy = -Math.sin(c.fp) * 13 * Math.min(1, c.flap);
  },
  // a point of the body's own space (looking left) -> the level
  at(c, x, y) { const f = -c.face * c.s, q = Math.cos(c.rot * -c.face), w = Math.sin(c.rot * -c.face); void f; const X = x * -c.face, Y = y; return { x: c.x + (X * q - Y * w) * c.s, y: c.y + (c.dy || 0) + (X * w + Y * q) * c.s }; },
  mouth(c) { const h = c.hr0, a = this.at(c, c.hx - 96 * Math.cos(h) - 10 * Math.sin(h), c.hy - 96 * Math.sin(h) + 10 * Math.cos(h)); a.a = (c.face < 0 ? Math.PI + h : -h) + c.rot; return a; },
  head(c) { return this.at(c, c.hx - 34, c.hy - 14); },
  belly(c) { return this.at(c, -50, -90); },

  // a tube through a few points with a width at each: its outline
  tube(P, n = 18) {
    const L = [], R = [], at = (i, k) => P[clamp(i, 0, P.length - 1)][k], N = (P.length - 1) * Math.max(3, Math.round(n / P.length)), C = [];
    for (let j = 0; j <= N; j++) { const q = j / N * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), u = q - i, v = [0, 1, 2].map(k => { const a = at(i - 1, k), b = at(i, k), d = at(i + 1, k), e = at(i + 2, k); return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); }); C.push(v); }
    for (let j = 0; j <= N; j++) { const a = C[Math.max(0, j - 1)], b = C[Math.min(N, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = Math.max(0.6, C[j][2] / 2); L.push([C[j][0] + nx * w, C[j][1] + ny * w]); R.push([C[j][0] - nx * w, C[j][1] - ny * w]); C[j].push(nx, ny); }
    const p = new Path2D(); L.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); for (let i = R.length - 1; i >= 0; i--) p.lineTo(R[i][0], R[i][1]); p.closePath(); const e = C[N], s = C[0]; for (const q of [e, s]) { p.moveTo(q[0] + q[2] / 2, q[1]); p.arc(q[0], q[1], q[2] / 2, 0, 6.283); } return { p, L, R, C };
  },
  /* ----- drawing: the parts are in cinder-art.js ----- */
  // rings on a curve C (tube().C), one at each of the places L. way: 1 = the curve runs to the head, -1 = to the tip of the tail.
  // root(i): one that grows out of the body, without lines at its sides. spine(i): how long the thorn there is (0 = none)
  rings(C, L, way, name, root, spine) {
    const at = (x, y, a, kx, ky, n) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(kx, ky); blitSprite(CinArt.sp(n), 0, 0); ctx.restore(); };
    L.forEach((i, k) => {
      const q = C[i], z = C[L[k + 1] === undefined ? L[k - 1] : L[k + 1]], a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], w = q[2] / 100, l = Math.hypot(z[0] - q[0], z[1] - q[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]) + way * 1.5708, r = spine(i) / 30;
      if (r) at(q[0] + Math.cos(an) * (q[2] / 2 - 2), q[1] + Math.sin(an) * (q[2] / 2 - 2), an, r, r, 'spine'); at(q[0], q[1], an, w, Math.max(w * 0.7, l / 25), (root(i) ? 'root' : 'ring') + name);
    });
  },
  // a wing, k = c.wing0: how far spread. far: the one behind
  wing(c, far) {
    const A = CinArt, k = c.wing0, f = far ? 1 : 0, b = Math.sin(c.fp + (far ? 0.25 : 0)) * Math.min(1, c.flap); ctx.save(); ctx.translate(far ? -14 : 14, far ? -158 : -150);
    if (k < 0.3) { A.put('fold' + f, 0, 6, k * -0.7 + Math.sin(c.t * 1.9 + f) * 0.012, 1); ctx.restore(); return; }
    const up = 0.35 + b * 0.75, u = (k - 0.3) / 0.7, mix = (p, q) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], el = mix([34, -4], [46 + b * 6, -62 - 38 * (0.5 - up)]), wr = mix([58, -46], [92, -118 + up * 92]), T = [mix([128, 24], [58, -198 + up * 170]), mix([136, 52], [172, -178 + up * 196]), mix([128, 74], [212, -84 + up * 160]), mix([106, 84], [168, 6 + up * 70])], root = mix([52, 50], [66, 52]);
    // a panel of skin: the triangle a, b, d
    const skin = (n, a, p, d) => { ctx.save(); ctx.transform((p[0] - a[0]) / 120, (p[1] - a[1]) / 120, (d[0] - a[0]) / 120, (d[1] - a[1]) / 120, a[0], a[1]); blitSprite(A.sp(n + f), 0, 0); ctx.restore(); }, bone = (n, p, q, w) => { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); ctx.scale(Math.hypot(q[0] - p[0], q[1] - p[1]) / 100, w); blitSprite(A.sp(n + f), 0, 0); ctx.restore(); };
    skin('sheet', el, root, [0, 12]); skin('sheet', wr, root, el); skin('web', wr, T[3], root); skin('web', wr, T[2], T[3]); skin('web', wr, T[1], T[2]); skin('web', wr, T[0], T[1]);
    if (c.glow0 > 0.05 && !far) { ctx.globalAlpha = 0.26 * c.glow0; ctx.globalCompositeOperation = 'lighter'; skin('web', wr, T[3], root); skin('web', wr, T[2], T[3]); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    bone('fin', wr, root, 0.7); for (let i = 3; i >= 0; i--) bone('fin', wr, T[i], 1.15); bone('armb', el, wr, 1); bone('arma', [0, 4], el, 1); const wa = Math.atan2(wr[1] - el[1], wr[0] - el[0]); A.put('claw', wr[0], wr[1], wa + 1.2, 1); ctx.restore();
  },
  leg(c, far) { const k = c.fl; CinArt.put('leg' + (far ? 1 : 0), (far ? -22 : 34) + k * 14, -k * 8, k * (far ? -0.5 : -0.34) + (c.fly ? Math.sin(c.fp + (far ? 1 : 0)) * 0.06 : 0)); },
  arm(c, far) { const m = c.arms; let r = Math.sin(c.t * 2 + (far ? 1 : 0)) * 0.05; if (m === 'hold') r += 0.35; if (m === 'cling') r += 0.8 + Math.sin(c.t * 24) * 0.1; if (m === 'shy') r += far ? 0.5 : 0.66; r += c.up * (1.6 + Math.sin(c.t * 19 + (far ? 2 : 0)) * 0.42); CinArt.put('arm' + (far ? 1 : 0), far ? -84 : -30, far ? -134 : -116, r); },
  eye(c, x, y, s, far) {
    const A = CinArt, m = c.eye, t = c.t, shut = m === 'happy' ? 'happy' : m === 'shut' || m === 'sleep' || (c.blink < 0 && m !== 'wide' && m !== 'dizzy') ? 'shut' : ''; ctx.save(); ctx.translate(x, y); ctx.scale(s * (m === 'wide' ? 1.14 : 1), s * (m === 'wide' ? 1.14 : 1));
    if (!shut) { blitSprite(A.sp('ball'), 0, 0); if (m === 'dizzy') A.put('spiral', 0, 0, t * 9 * (far ? -1 : 1), 0.92); else A.put('iris' + (m === 'wide' || m === 'sad' ? m : ''), c.gx0 * 5.4, c.gy0 * (m === 'angry' ? 2.4 : 4.4) + (m === 'angry' ? 1.5 : 0.6)); }
    blitSprite(A.sp('lids' + (shut || (m === 'dizzy' ? 'wide' : m === 'angry' || m === 'sad' || m === 'wide' ? m : ''))), 0, 0); const [by, br] = m === 'angry' ? [-9, -0.3] : m === 'sad' ? [-14, 0.36] : m === 'wide' ? [-20, 0.04] : m === 'happy' ? [-15, 0.08] : m === 'dizzy' ? [-17, Math.sin(t * 7) * 0.16] : [-12, -0.04]; A.put('brow', -1, by, br, far ? 0.92 : 1); ctx.restore();
  },
  skull(c) {
    const A = CinArt, j = c.jaw0, t = c.t; ctx.save(); ctx.translate(c.hx, c.hy); ctx.rotate(c.hr0 + j * 0.12);
    A.put('horn1', -4, -44, 0.06); A.put('horn0', 12, -36); A.put('ear', 22, -8, 0.16 + Math.sin(t * 1.7) * 0.06 + (c.eye === 'sad' ? 0.6 : 0) - (c.eye === 'angry' ? 0.25 : 0));
    const ja = -j * 0.62; ctx.save(); ctx.translate(-8, 14 - 8 * (1 - Math.min(1, j * 4))); if (j > 0.04) A.throat(ja, c.glow0); ctx.rotate(ja); if (j > 0.1) A.put('tongue', -2, 2 - j * 3, 0.04 + Math.sin(t * 9) * 0.03 * j); blitSprite(A.sp('jaw'), 0, 0); ctx.restore();
    blitSprite(A.sp('farBrow'), -52, -40); this.eye(c, -54, -44, 0.64, 1); blitSprite(A.sp('skull'), 0, 0);
    if (c.puff0 > 0.05) A.put('cheek', -30, 5, 0, c.puff0); this.eye(c, -31, -30, 1.04, 0);
    if (c.eye === 'happy') Quill.line(ctx, [-36, 16, -20, 18, -9, 10, -7, 2], 2.4, A.ink, { smooth: true, a: 0.3, b: 0.2, wob: 0 });
    if (c.glow0 > 0.25) { ctx.fillStyle = `rgba(255,170,60,${c.glow0 * 0.9})`; ctx.beginPath(); ctx.ellipse(-98, -24, 4.6, 3, -0.5, 0, 6.3); ctx.fill(); }
    if (c.hat > 0) A.put('crown', -12, -50, 0.12, c.hat); if (c.foam > 0.02) { const q = Math.min(1, c.foam * 1.6); A.put('beard', -48 + 48 * q, 34 - 34 * q, 0, q); A.put('froth', 12 - 12 * q, -58 + 58 * q, 0, q); }
    ctx.restore();
  },
  draw(c) { Quill.bare(() => this.paint(c)); },
  paint(c) {
    const A = CinArt, f = c.f, br = Math.sin(c.t * 2.1) * 0.014, X = c.x, Y = c.y + (c.dy || 0); ctx.save();
    if (c.lava !== null) { ctx.beginPath(); ctx.rect(X - 900, Y - 1400, 1800, c.lava - (Y - 1400)); ctx.clip(); }
    ctx.translate(X, Y); ctx.rotate(c.rot); const w = Math.abs(f) < 0.12 ? 0.12 * (f < 0 ? -1 : 1) : f; ctx.scale(-w * c.s * (1 + c.sq * 0.5), c.s * (1 - c.sq + br));
    // the tail: lazy waves, a blade at its end
    const k = c.tail, u = q => Math.sin(c.tp - q * 0.8) * (8 + 26 * k) * q / 5, fl = c.fl, tl = this.tube([[40, -66, 112], [96, -48, 80], [152, -30 + u(1.4) * 0.5 + fl * 8, 58], [208, -26 + u(2.4) + fl * 24, 42], [256, -44 + u(3.4) + fl * 44, 30], [280, -86 + u(4.4) + fl * 66, 20], [268, -126 + u(5) + fl * 84, 12]], 48).C, N = tl.length - 1, e = tl[N], e0 = tl[N - 3];
    const hx = c.hx, hy = c.hy, nk = this.tube([[16, -132, 112], [-24, -174, 90], [(-24 + hx) / 2 + 13, (-174 + hy) / 2 + 4, 66], [hx + 10, hy + 3, 54]], 28).C;
    this.wing(c, true); this.leg(c, true); this.arm(c, true);
    A.put('tip', e[0], e[1], Math.atan2(e[1] - e0[1], e[0] - e0[0]) + 1.5708, 1); const L = []; for (let i = N; i >= 0; i -= 2) L.push(i); this.rings(tl, L, -1, '1', i => i < 9, i => (i > 10 && i < N - 4 && i % 4 === 0 ? 27 - 18 * i / N : 0));
    blitSprite(A.sp('body'), 0, 0);
    if (c.glow0 > 0.03) { ctx.globalAlpha = Math.min(1, c.glow0 * 1.1); blitSprite(A.sp('glow'), 0, 0); ctx.globalAlpha = 1; }
    const M = []; for (let i = 0; i < nk.length; i += 2) M.push(i); this.rings(nk, M, 1, '0', i => { const q = nk[i], fx = q[0] + q[3] * -q[2] / 2, fy = q[1] + q[4] * -q[2] / 2; return i < 5 || fx > -74 && fy > -174; }, i => (i > 6 && i % 4 === 0 && i < nk.length - 3 ? 25 - 7 * i / nk.length : 0));
    this.leg(c, false); this.wing(c, false); this.skull(c); if (c.load) { ctx.save(); ctx.translate(-74, -86); c.load(); ctx.restore(); } this.arm(c, false); ctx.restore();
    if (c.glow0 > 0.05) { const b = this.belly(c), m = this.mouth(c); Lumen.lamp(b.x, b.y, 210 * c.s, '#ff9a3c', 0.6 * c.glow0); Lumen.lamp(m.x, m.y, 150 * c.s, '#ffb050', 0.7 * c.glow0); }
  },
};

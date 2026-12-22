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
     hat         a paper crown      sq  squash after a landing      tail  0 lazy .. 1 lashing */
'use strict';

const CIN = { out: '#34102c', main: '#e2492c', lite: '#ff8b45', dark: '#a3243c', deep: '#661636', belly: '#ffdca6', belly2: '#e79a5c', spike: '#ffc24c', spike2: '#c87a24', horn: '#fff0d0', horn2: '#c79a74', skin: '#ffb35c', skin2: '#d63e3c' };

const Cinder = {
  make(o) { return Object.assign({ x: 0, y: 0, s: 1, face: -1, rot: 0, hx: -95, hy: -232, tx: -95, ty: -232, hr: 0, hr0: 0, jaw: 0, jaw0: 0, wing: 0, wing0: 0, flap: 0, fp: 0, fly: false, fl: 0, glow: 0, glow0: 0, puff: 0, puff0: 0, eye: '', gx: -0.5, gy: 0.2, gx0: 0, gy0: 0, arms: '', ar: 0, lava: null, foam: 0, hat: 0, sq: 0, tail: 0.3, tp: 0, t: 0, blink: 2, f: -1, cry: 0, up: 0 }, o); },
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
  paths: null,
  shapes() {
    if (this.paths) return this.paths; const S = {}, mk = d => new Path2D(d);
    S.body = mk('M-34,-176 C-66,-172 -98,-138 -101,-96 C-103,-56 -82,-20 -36,-9 C0,-1 52,-2 82,-24 C108,-44 106,-86 86,-116 C66,-146 40,-172 8,-181 C-8,-185 -22,-182 -34,-176 Z');
    S.bell = mk('M-52,-172 C-82,-160 -104,-128 -103,-92 C-101,-54 -80,-22 -40,-10 C-22,-6 -14,-14 -26,-30 C-50,-58 -54,-104 -40,-142 C-34,-160 -36,-176 -52,-172 Z');
    S.head = mk('M24,12 C34,-10 28,-36 8,-47 C-8,-56 -30,-56 -44,-46 C-54,-38 -60,-33 -72,-34 C-84,-38 -99,-36 -106,-26 C-115,-14 -114,2 -104,7 C-82,14 -50,16 -22,20 C-6,26 14,26 24,12 Z');
    S.jaw = mk('M8,2 C-14,2 -52,2 -88,-4 C-98,-4 -101,6 -95,12 C-82,26 -48,34 -14,30 C6,28 16,14 8,2 Z');
    S.mouth = mk('M4,0 C-20,2 -60,2 -92,-3 L-86,-30 L0,-26 Z');
    S.horn = mk('M-6,0 C2,-16 18,-34 46,-40 C40,-26 28,-8 15,5 C8,10 -8,8 -6,0 Z');
    S.ear = mk('M0,6 C16,-6 34,-10 50,-4 C40,0 38,6 44,14 C32,12 28,18 30,28 C18,22 4,20 0,6 Z');
    S.thigh = mk('M-34,-46 C-30,-74 16,-82 36,-58 C52,-36 40,-8 14,-4 C-10,0 -38,-14 -34,-46 Z');
    S.foot = mk('M18,-20 C24,-4 22,0 16,0 L-46,0 C-56,0 -58,-10 -48,-15 C-34,-22 -22,-26 -10,-30 Z');
    S.arm = mk('M12,-12 C16,6 8,22 -6,30 C-20,38 -40,40 -46,32 C-50,24 -40,18 -30,14 C-20,8 -18,-8 -12,-16 C-6,-24 10,-24 12,-12 Z');
    return (this.paths = S);
  },
  grad(x0, y0, x1, y1, ...st) { const g = ctx.createLinearGradient(x0, y0, x1, y1); st.forEach((q, i) => g.addColorStop(i / (st.length - 1), q)); return g; },

  // one wing. k: how far spread, a: the beat (-1 up .. 1 down), far: the one behind
  wing(c, far) {
    const k = c.wing0, b = Math.sin(c.fp + (far ? 0.25 : 0)) * Math.min(1, c.flap), G = c.wing0 > 0.02 ? 1 : 0; void G;
    const up = 0.35 + b * 0.75, fx = far ? -14 : 14, fy = far ? -158 : -150; ctx.save(); ctx.translate(fx, fy);
    // the arm: shoulder, elbow, wrist, and three fingers from the wrist
    const mixA = (p, q) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], el = mixA([34, -8], [46 + b * 6, -62 - 38 * (0.5 - up)]), wr = mixA([54, 22], [92, -118 + up * 92]), tips = [mixA([98, 60], [58, -198 + up * 170]), mixA([92, 78], [172, -178 + up * 196]), mixA([78, 88], [212, -84 + up * 160]), mixA([58, 84], [168, 6 + up * 70])], rootB = mixA([44, 52], [66, 52]);
    const p = new Path2D(); p.moveTo(0, 0); p.quadraticCurveTo(el[0] * 0.5 - 10 * k, el[1] * 0.6, el[0], el[1]); p.lineTo(wr[0], wr[1]); p.lineTo(tips[0][0], tips[0][1]); let q = tips[0]; for (const z of [...tips.slice(1), rootB]) { const mx = (q[0] + z[0]) / 2, my = (q[1] + z[1]) / 2; p.quadraticCurveTo(mx + (wr[0] - mx) * 0.42, my + (wr[1] - my) * 0.42, z[0], z[1]); q = z; } p.quadraticCurveTo(20, 40, 0, 16); p.closePath();
    ctx.lineJoin = 'round'; ctx.strokeStyle = CIN.out; ctx.lineWidth = 9; ctx.stroke(p); ctx.fillStyle = far ? this.grad(0, -150, 0, 90, '#c8603e', '#7c2038') : this.grad(wr[0], wr[1], 120, 90, CIN.skin, '#f0743e', CIN.skin2); ctx.fill(p); ctx.save(); ctx.clip(p); ctx.lineCap = 'round';
    for (const z of [...tips, rootB]) { ctx.strokeStyle = far ? 'rgba(80,16,44,0.5)' : 'rgba(150,34,48,0.55)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(wr[0], wr[1]); ctx.quadraticCurveTo((wr[0] + z[0]) / 2 + 8, (wr[1] + z[1]) / 2 - 6, z[0], z[1]); ctx.stroke(); ctx.strokeStyle = far ? 'rgba(230,130,90,0.4)' : 'rgba(255,214,140,0.65)'; ctx.lineWidth = 2; ctx.stroke(); }
    if (c.glow0 > 0.05) { ctx.fillStyle = `rgba(255,190,80,${0.3 * c.glow0})`; ctx.fill(p); } ctx.restore();
    ctx.strokeStyle = CIN.out; ctx.lineWidth = 21; ctx.lineCap = 'round'; const bone = () => { ctx.beginPath(); ctx.moveTo(2, 4); ctx.quadraticCurveTo(el[0] * 0.5 - 6 * k, el[1] * 0.6, el[0], el[1]); ctx.lineTo(wr[0], wr[1]); }; bone(); ctx.stroke(); ctx.strokeStyle = far ? CIN.dark : CIN.main; ctx.lineWidth = 13; bone(); ctx.stroke(); if (!far) { ctx.save(); ctx.translate(-1.5, -3); ctx.strokeStyle = CIN.lite; ctx.lineWidth = 4; bone(); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = CIN.spike; ctx.strokeStyle = CIN.out; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(wr[0] - 6, wr[1] - 3); ctx.lineTo(wr[0] - 12, wr[1] - 24); ctx.lineTo(wr[0] + 7, wr[1] - 5); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  },
  leg(c, far) {
    const S = this.shapes(), k = c.fl; ctx.save(); ctx.translate((far ? -22 : 34) + k * 14, -k * 8); ctx.rotate(k * (far ? -0.5 : -0.34) + (c.fly ? Math.sin(c.fp + (far ? 1 : 0)) * 0.06 : 0)); const a = far ? CIN.dark : CIN.main, b = far ? '#7a1c38' : CIN.dark;
    for (const p of [S.foot, S.thigh]) { ctx.strokeStyle = CIN.out; ctx.lineWidth = 8; ctx.stroke(p); } ctx.fillStyle = this.grad(0, -30, 0, 0, a, b); ctx.fill(S.foot); ctx.fillStyle = this.grad(-20, -76, 26, -6, far ? CIN.main : CIN.lite, a, b); ctx.fill(S.thigh);
    ctx.fillStyle = CIN.horn; ctx.strokeStyle = CIN.out; ctx.lineWidth = 2.4; for (const x of [-50, -36, -22]) { ctx.beginPath(); ctx.moveTo(x - 6, -8); ctx.quadraticCurveTo(x - 13, 0, x - 11, 2); ctx.lineTo(x + 6, 1); ctx.quadraticCurveTo(x + 5, -9, x - 6, -8); ctx.closePath(); ctx.stroke(); ctx.fill(); }
    if (!far) this.scales([[2, -56], [16, -44], [-8, -38], [6, -26]], 'rgba(150,30,52,0.4)'); ctx.restore();
  },
  scales(L, col, r = 7) { ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; for (const [x, y] of L) { ctx.beginPath(); ctx.arc(x, y, r, 0.3, 2.6); ctx.stroke(); } },
  arm(c, far) {
    const S = this.shapes(), u = c.up, m = c.arms; ctx.save(); ctx.translate(far ? -66 : -30, far ? -128 : -116); let r = Math.sin(c.t * 2 + (far ? 1 : 0)) * 0.05; if (m === 'hold') r += 0.35; if (m === 'cling') r += 0.8 + Math.sin(c.t * 24) * 0.1; if (m === 'shy') r += far ? 0.5 : 0.66; r += u * (1.6 + Math.sin(c.t * 19 + (far ? 2 : 0)) * 0.42); ctx.rotate(r);
    ctx.strokeStyle = CIN.out; ctx.lineWidth = 8; ctx.stroke(S.arm); ctx.fillStyle = far ? this.grad(0, -20, 0, 36, CIN.dark, CIN.deep) : this.grad(0, -20, -10, 36, CIN.lite, CIN.main, CIN.dark); ctx.fill(S.arm); ctx.fillStyle = CIN.horn; ctx.strokeStyle = CIN.out; ctx.lineWidth = 2.2; for (const [x, y] of [[-46, 24], [-46, 33], [-37, 38]]) { ctx.beginPath(); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 9, y + 3); ctx.lineTo(x + 5, y + 4); ctx.closePath(); ctx.stroke(); ctx.fill(); } ctx.restore();
  },
  eyes(c) {
    const m = c.eye, shut = m === 'shut' || m === 'sleep' || m === 'happy' || (c.blink < 0 && m !== 'wide' && m !== 'dizzy'), t = c.t;
    for (const [x, y, r, far] of [[-58, -48, 13.5, 1], [-34, -50, 17, 0]]) {
      ctx.save(); ctx.translate(x, y); const R = m === 'wide' ? r * 1.2 : r, ry = R * 1.14; ctx.fillStyle = CIN.out; ctx.beginPath(); ctx.ellipse(0, 0, R + 4, ry + 4, 0, 0, 6.3); ctx.fill();
      if (shut) { ctx.fillStyle = far ? CIN.dark : CIN.main; ctx.beginPath(); ctx.ellipse(0, 0, R + 0.5, ry + 0.5, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = CIN.out; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.beginPath(); if (m === 'happy') ctx.arc(0, 6, R * 0.7, 3.5, 5.92); else ctx.arc(0, -3, R * 0.7, 0.35, 2.8); ctx.stroke(); ctx.restore(); continue; }
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, R, ry, 0, 0, 6.3); ctx.fillStyle = this.grad(0, -ry, 0, ry, '#e8e0f0', '#ffffff', '#ffffff'); ctx.fill(); ctx.clip();
      if (m === 'dizzy') { ctx.strokeStyle = CIN.out; ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.42 + t * 9 * (far ? -1 : 1), q = i * 0.36; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.stroke(); }
      else { const px = c.gx0 * R * 0.42, py = c.gy0 * ry * 0.42, pr = R * (m === 'wide' ? 0.3 : m === 'sad' ? 0.66 : 0.54); ctx.fillStyle = '#f0962a'; circle(px, py, pr + 3); ctx.fill(); ctx.fillStyle = '#241020'; ctx.beginPath(); ctx.ellipse(px, py, pr * (m === 'angry' ? 0.6 : 0.86), pr, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(px - pr * 0.3, py - pr * 0.45, pr * 0.34); ctx.fill(); if (m === 'sad') { circle(px + pr * 0.4, py + pr * 0.3, pr * 0.22); ctx.fill(); } }
      // lids
      if (m === 'angry' || m === '' || m === 'sad') { const q = m === 'angry' ? 0.52 : m === 'sad' ? 0.2 : 0.26; ctx.fillStyle = far ? CIN.dark : CIN.main; ctx.beginPath(); ctx.moveTo(-R - 4, -ry - 4); ctx.lineTo(R + 4, -ry - 4); const l = m === 'angry' ? (-ry + q * ry * 2) : -ry + q * ry * 2, sl = m === 'angry' ? 9 : m === 'sad' ? -8 : 0; ctx.lineTo(R + 4, l - sl); ctx.lineTo(-R - 4, l + sl); ctx.closePath(); ctx.fill(); ctx.strokeStyle = CIN.out; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(R + 4, l - sl); ctx.lineTo(-R - 4, l + sl); ctx.stroke(); }
      ctx.restore(); ctx.restore();
    }
  },
  skull(c) {
    const S = this.shapes(), j = c.jaw0, t = c.t; ctx.save(); ctx.translate(c.hx, c.hy); ctx.rotate(c.hr0 + j * 0.12); ctx.lineJoin = 'round';
    // the far horn and the ears
    const horn = (x, y, far) => { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = CIN.out; ctx.lineWidth = 8; ctx.stroke(S.horn); ctx.fillStyle = far ? this.grad(0, 0, 46, -40, '#a87a62', '#d8b08c') : this.grad(0, 0, 46, -40, CIN.horn2, CIN.horn); ctx.fill(S.horn); ctx.save(); ctx.clip(S.horn); ctx.strokeStyle = 'rgba(140,90,70,0.5)'; ctx.lineWidth = 2.6; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-2 + i * 9, -18 - i * 4); ctx.lineTo(12 + i * 8, 4 - i * 7); ctx.stroke(); } ctx.restore(); ctx.restore(); };
    horn(-14, -48, true); ctx.save(); ctx.translate(18, -16); ctx.rotate(0.1 + Math.sin(t * 1.7) * 0.08 + (c.eye === 'sad' ? 0.6 : 0) - (c.eye === 'angry' ? 0.25 : 0)); ctx.strokeStyle = CIN.out; ctx.lineWidth = 8; ctx.stroke(S.ear); ctx.fillStyle = this.grad(0, 0, 50, 10, CIN.main, CIN.skin); ctx.fill(S.ear); ctx.strokeStyle = 'rgba(150,34,48,0.6)'; ctx.lineWidth = 2.6; for (const [x, y] of [[44, -2], [36, 12], [26, 22]]) { ctx.beginPath(); ctx.moveTo(4, 7); ctx.lineTo(x, y); ctx.stroke(); } ctx.restore();
    // jaw
    const ja = -j * 0.62; if (j > 0.04) { ctx.save(); ctx.translate(-8, 14); ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(-90, -10); ctx.lineTo(-90 * Math.cos(ja), -90 * Math.sin(ja) + 6); ctx.closePath(); ctx.fillStyle = CIN.out; ctx.lineWidth = 6; ctx.strokeStyle = CIN.out; ctx.stroke(); ctx.fill(); ctx.fillStyle = this.grad(-90, 0, 0, 0, c.glow0 > 0.3 ? '#ffb43c' : '#8a1c3c', c.glow0 > 0.3 ? '#ff6a2c' : '#4a0f2a'); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(-8, 14); ctx.rotate(ja); if (j > 0.1) { ctx.fillStyle = '#ff8a94'; ctx.strokeStyle = CIN.out; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, 4); ctx.quadraticCurveTo(-40, -14 - j * 6, -76, 0); ctx.quadraticCurveTo(-50, 8, -6, 8); ctx.closePath(); ctx.stroke(); ctx.fill(); }
    ctx.strokeStyle = CIN.out; ctx.lineWidth = 8; ctx.stroke(S.jaw); ctx.fillStyle = this.grad(0, 0, 0, 32, CIN.main, CIN.dark); ctx.fill(S.jaw); ctx.save(); ctx.clip(S.jaw); ctx.fillStyle = CIN.belly; ctx.beginPath(); ctx.ellipse(-44, 33, 62, 15, 0.06, 0, 6.3); ctx.fill(); ctx.strokeStyle = CIN.belly2; ctx.lineWidth = 2.4; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-88 + i * 17, 14); ctx.lineTo(-86 + i * 17, 34); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = CIN.out; ctx.lineWidth = 2.2; for (const x of j > 0.08 ? [-86, -72, -56, -40] : [-84]) { ctx.beginPath(); ctx.moveTo(x - 5, 0); ctx.lineTo(x, -13); ctx.lineTo(x + 5, 1); ctx.closePath(); ctx.stroke(); ctx.fill(); } ctx.restore();
    // skull
    ctx.strokeStyle = CIN.out; ctx.lineWidth = 8; ctx.stroke(S.head); ctx.fillStyle = this.grad(-20, -56, -30, 24, CIN.lite, CIN.main, CIN.dark); ctx.fill(S.head); ctx.save(); ctx.clip(S.head); ctx.fillStyle = 'rgba(255,214,140,0.4)'; ctx.beginPath(); ctx.ellipse(-84, -32, 26, 7, 0.1, 0, 6.3); ctx.fill(); this.scales([[4, -26], [12, -8], [-4, -10], [-16, 2], [2, 8]], 'rgba(150,30,52,0.42)', 6); ctx.fillStyle = 'rgba(255,120,110,0.5)'; circle(-26, 2, 11); ctx.fill(); ctx.restore();
    // teeth over the lip, nostril, lip line
    ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = CIN.out; ctx.lineWidth = 2.2; for (const [x, y, l] of j > 0.08 ? [[-94, 8, 14], [-78, 11, 10], [-62, 13, 10], [-46, 15, 9]] : [[-94, 7, 11]]) { ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 0.5, y + l); ctx.lineTo(x + 5.5, y + 1); ctx.closePath(); ctx.stroke(); ctx.fill(); }
    ctx.strokeStyle = CIN.out; ctx.lineWidth = 3; ctx.beginPath(); if (c.eye === 'happy') { ctx.moveTo(-60, 14); ctx.quadraticCurveTo(-24, 24, -14, 4); } else { ctx.moveTo(-104, 6); ctx.quadraticCurveTo(-60, 15, -16, 19); } ctx.stroke(); ctx.fillStyle = CIN.out; ctx.beginPath(); ctx.ellipse(-98, -21, 5.4, 3.6, -0.5, 0, 6.3); ctx.fill(); if (c.glow0 > 0.25) { ctx.fillStyle = `rgba(255,170,60,${c.glow0})`; ctx.beginPath(); ctx.ellipse(-98, -21, 3.6, 2.2, -0.5, 0, 6.3); ctx.fill(); }
    if (c.puff0 > 0.05) { const q = c.puff0; ctx.fillStyle = CIN.out; circle(-34, 8, 24 * q + 4); ctx.fill(); ctx.fillStyle = this.grad(-34, -16, -34, 30, '#ffb060', CIN.main); circle(-34, 8, 24 * q); ctx.fill(); }
    this.eyes(c); horn(4, -44, false);
    if (c.hat > 0) { ctx.save(); ctx.translate(-20, -64); ctx.rotate(0.16); ctx.scale(c.hat, c.hat); ctx.beginPath(); ctx.moveTo(-25, 2); ctx.lineTo(-30, -30); ctx.lineTo(-14, -14); ctx.lineTo(0, -38); ctx.lineTo(14, -14); ctx.lineTo(30, -30); ctx.lineTo(25, 2); ctx.closePath(); ctx.strokeStyle = CIN.out; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = this.grad(-26, 0, 26, 0, '#ffd84a', '#fff0a0', '#f0a830'); ctx.fill(); for (const [x, y, q] of [[-30, -31, '#e8483a'], [0, -39, '#4aa8f0'], [30, -31, '#5cc86a']]) { ctx.fillStyle = CIN.out; circle(x, y, 5.6); ctx.fill(); ctx.fillStyle = q; circle(x, y, 3.8); ctx.fill(); } ctx.restore(); }
    if (c.foam > 0.02) { ctx.fillStyle = '#fff3e2'; ctx.strokeStyle = '#e8a878'; ctx.lineWidth = 1.6; for (let i = 0; i < 15; i++) { const u = i / 14, r = (7 + (i * 5 % 7)) * Math.min(1, c.foam * 1.6), x = -98 + u * 96, y = 30 + Math.sin(u * 3.14) * 13 + (i % 2) * 7; circle(x, y, r); ctx.fill(); ctx.stroke(); } for (let i = 0; i < 6; i++) { circle(-34 + i * 12, -62 - (i % 3) * 7, (8 + i % 3 * 3) * Math.min(1, c.foam * 1.6)); ctx.fill(); ctx.stroke(); } }
    ctx.restore();
  },
  draw(c) {
    const S = this.shapes(), f = c.f, t = c.t, br = Math.sin(t * 2.1) * 0.014, X = c.x, Y = c.y + (c.dy || 0); ctx.save();
    if (c.lava !== null) { ctx.beginPath(); ctx.rect(X - 900, Y - 1400, 1800, c.lava - (Y - 1400)); ctx.clip(); }
    ctx.translate(X, Y); ctx.rotate(c.rot); const w = Math.abs(f) < 0.12 ? 0.12 * (f < 0 ? -1 : 1) : f; ctx.scale(-w * c.s * (1 + c.sq * 0.5), c.s * (1 - c.sq + br)); ctx.lineJoin = 'round';
    // the tail: lazy waves, a flame-shaped tip
    const k = c.tail, u = q => Math.sin(c.tp - q * 0.8) * (8 + 26 * k) * q / 5, fl = c.fl, T0 = [[52, -62, 92], [108, -44, 66], [160, -26 + u(1.4) * 0.5 + fl * 8, 50], [212, -26 + u(2.4) + fl * 24, 37], [256, -48 + u(3.4) + fl * 44, 26], [276, -92 + u(4.4) + fl * 66, 17], [260, -130 + u(5) + fl * 84, 11]], tl = this.tube(T0), e = tl.C[tl.C.length - 1];
    // the neck
    const hx = c.hx, hy = c.hy, nk = this.tube([[8, -128, 96], [-30, -166, 76], [(-30 + hx) / 2 + 20, (-166 + hy) / 2 + 6, 58], [hx + 6, hy + 4, 50]]);
    this.wing(c, true); this.leg(c, true); this.arm(c, true);
    // outline first, so that all of it is one body
    ctx.strokeStyle = CIN.out; ctx.lineWidth = 9; ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(Math.atan2(e[1] - tl.C[tl.C.length - 3][1], e[0] - tl.C[tl.C.length - 3][0]) + 1.57); const tuft = new Path2D('M-6,4 C-26,-8 -20,-30 -2,-52 C0,-40 8,-40 10,-46 C24,-28 24,-8 6,4 Z'); ctx.stroke(tuft); ctx.fillStyle = this.grad(0, -50, 0, 4, '#fff0a0', '#ffb43c', '#f0562c'); ctx.fill(tuft); ctx.restore();
    const spikes = (C, i0, i1, d, r0, r1) => { for (let i = i0; i < i1; i += d) { const q = C[i], z = (i - i0) / (i1 - i0), r = r0 + (r1 - r0) * z, s = -1, bx = q[0] + s * -q[3] * (q[2] / 2 - 3), by = q[1] + s * -q[4] * (q[2] / 2 - 3), tx = -q[4], ty = q[3]; ctx.beginPath(); ctx.moveTo(bx + tx * r * 0.62, by + ty * r * 0.62); ctx.quadraticCurveTo(bx + q[3] * r * 0.9 + tx * r * 0.2, by + q[4] * r * 0.9 + ty * r * 0.2, bx + q[3] * r * 1.2 - tx * r * 0.7, by + q[4] * r * 1.2 - ty * r * 0.7); ctx.lineTo(bx - tx * r * 0.6, by - ty * r * 0.6); ctx.closePath(); ctx.lineWidth = 7; ctx.strokeStyle = CIN.out; ctx.stroke(); ctx.fillStyle = i % 2 ? CIN.spike : '#ffb23a'; ctx.fill(); } };
    spikes(tl.C.map(q => [q[0], q[1], q[2], q[4] > 0 ? -q[3] : q[3], q[4] > 0 ? -q[4] : q[4]]), 2, tl.C.length - 3, 3, 25, 11);
    spikes(nk.C, 5, nk.C.length - 1, 4, 22, 17); for (const [x, y, r, a] of [[14, -180, 25, 0.1], [46, -160, 27, 0.55], [74, -128, 27, 0.85]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-r * 0.6, 7); ctx.quadraticCurveTo(-r * 0.2, -r * 0.7, r * 0.6, -r * 1.15); ctx.lineTo(r * 0.66, 7); ctx.closePath(); ctx.lineWidth = 7; ctx.strokeStyle = CIN.out; ctx.stroke(); ctx.fillStyle = CIN.spike; ctx.fill(); ctx.restore(); }
    ctx.lineWidth = 9; ctx.strokeStyle = CIN.out; for (const p of [tl.p, nk.p, S.body]) ctx.stroke(p);
    ctx.fillStyle = this.grad(60, -90, 120, 10, CIN.main, '#c4383a', CIN.dark); ctx.fill(tl.p); ctx.save(); ctx.clip(tl.p); ctx.strokeStyle = 'rgba(255,170,96,0.55)'; ctx.lineWidth = 9; ctx.beginPath(); tl.C.forEach((q, i) => { const s = q[4] > 0 ? -1 : 1; const x = q[0] + q[3] * s * q[2] * 0.3, y = q[1] + q[4] * s * q[2] * 0.3; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore();
    // body
    ctx.fillStyle = this.grad(30, -186, -10, -6, CIN.lite, CIN.main, CIN.dark); ctx.fill(S.body); ctx.fillStyle = this.grad(hx, hy, 10, -124, CIN.main, CIN.main, '#ea5a32', 'rgba(240,100,54,0)'); ctx.fill(nk.p);
    ctx.save(); const nc = new Path2D(); nc.rect(-400, -700, 800, 700 - 148); ctx.clip(nc); ctx.clip(nk.p); const strip = (d, col, w0) => { ctx.strokeStyle = col; ctx.lineWidth = w0; ctx.lineCap = 'butt'; ctx.beginPath(); nk.C.forEach((q, i) => { const x = q[0] + q[3] * q[2] * d, y = q[1] + q[4] * q[2] * d; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); }; strip(0.34, 'rgba(255,170,96,0.6)', 11); strip(-0.44, CIN.belly, 25); ctx.strokeStyle = CIN.belly2; ctx.lineWidth = 2.6; for (let i = 2; i < nk.C.length; i += 2) { const q = nk.C[i]; ctx.beginPath(); ctx.moveTo(q[0] - q[3] * q[2] * 0.62, q[1] - q[4] * q[2] * 0.62); ctx.lineTo(q[0] - q[3] * q[2] * 0.22, q[1] - q[4] * q[2] * 0.22); ctx.stroke(); } ctx.restore();
    ctx.save(); ctx.clip(S.body); ctx.fillStyle = this.grad(-100, -170, -30, -10, '#fff0c4', CIN.belly, CIN.belly2); ctx.fill(S.bell); ctx.strokeStyle = 'rgba(190,110,70,0.75)'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { const y = -150 + i * 22; ctx.beginPath(); ctx.moveTo(-112, y + 6); ctx.quadraticCurveTo(-74, y + 16, -30, y - 2); ctx.stroke(); }
    this.scales([[14, -140], [34, -124], [52, -104], [2, -116], [22, -96], [44, -76], [66, -74], [8, -70], [72, -48]], 'rgba(160,32,52,0.4)', 8); if (c.glow0 > 0.03) { const g = ctx.createRadialGradient(-62, -96, 6, -62, -96, 92); g.addColorStop(0, `rgba(255,246,180,${0.95 * c.glow0})`); g.addColorStop(0.45, `rgba(255,170,50,${0.75 * c.glow0})`); g.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = g; ctx.fillRect(-170, -200, 230, 210); } ctx.restore();
    this.leg(c, false); this.wing(c, false); this.skull(c); this.arm(c, false); ctx.restore();
    if (c.glow0 > 0.05) { const b = this.belly(c), m = this.mouth(c); Lumen.lamp(b.x, b.y, 210 * c.s, '#ff9a3c', 0.8 * c.glow0); Lumen.lamp(m.x, m.y, 150 * c.s, '#ffb050', 0.9 * c.glow0); }
  },
};

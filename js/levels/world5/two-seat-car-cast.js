/* Pip & Bo - 5-1 Two-Seat Car: everyone on the road. Cars are built from many thin slices laid one over another, each a
   hair higher (tripStack), so they are solid from every side and turn smoothly; every heading is painted once.
   tripVehicle(kind, x, y, a, z, col) copies one. The animals, the whale, the gulls and the small props are here too. */
'use strict';

const TRIP_UP = 0.86, TRIP_DIRS = 72;   // how tall a px of height looks from up here; headings painted per turn
const TRIP_PAINT = ['#e4574c', '#3fa7a0', '#f2efe6', '#8f6fc4', '#5f8fd6', '#7dbb57', '#d98a3c', '#c9ced8'];
const TRIP_CAR = {
  sedan: { L: 58, W: 30, body: 11, cab: [-20, 11], top: 19.5 }, hatch: { L: 48, W: 29, body: 11, cab: [-21, 9], top: 20 }, taxi: { L: 58, W: 30, body: 11, cab: [-20, 11], top: 19.5, col: '#ffc93c', sign: 1 },
  van: { L: 64, W: 32, body: 12, cab: [-30, 22], top: 28, panel: 1 }, bus: { L: 122, W: 37, body: 13, cab: [-59, 59], top: 35, bus: 1, col: '#d9483f' }, truck: { L: 118, W: 37, body: 9, cab: [30, 56], top: 28, box: [-58, 26, 40], col: '#4a8fc2' },
  tractor: { L: 112, W: 34, body: 12, cab: [4, 26], top: 33, tractor: 1, col: '#3f9a4d' }, trip: { L: 56, W: 32, body: 12.5, cab: [0, 0], top: 12.5, open: 1, col: '#ffcf4a' },
};
// one box of a slice: its colour, its four sides a little lighter or darker by which way they face (light: upper right)
function tripBox(c, x0, x1, hw, r, col, a) {
  c.fillStyle = col; rrOn(c, x0, -hw, x1 - x0, hw * 2, r); c.fill();
  const side = (x, y, w, h, n) => { const k = Math.cos(n + a + 0.8); c.fillStyle = k > 0 ? 'rgba(255,255,255,' + (k * 0.28) + ')' : 'rgba(30,18,60,' + (-k * 0.34) + ')'; c.fillRect(x, y, w, h); };
  side(x1 - 2, -hw + r, 2, hw * 2 - 2 * r, 0); side(x0, -hw + r, 2, hw * 2 - 2 * r, Math.PI); side(x0 + r, hw - 2, x1 - x0 - 2 * r, 2, Math.PI / 2); side(x0 + r, -hw, x1 - x0 - 2 * r, 2, -Math.PI / 2);
}
function tripSlice(c, z, V, col, a) {
  const L = V.L / 2, hw = V.W / 2, B = Brush, dk = B.dark(col, 0.3), top = Math.abs(z - V.body) < 0.3;
  const wheel = (x, y, w = 11, h = 6) => { c.fillStyle = z > 6.5 && z < 7.4 ? '#4a4658' : '#1f1c2b'; rrOn(c, x - w / 2, y - h / 2, w, h, 2); c.fill(); };
  if (V.tractor) { // a tractor and its hay cart in one
    if (z < 17) for (const s of [-1, 1]) { const w = 22 - Math.abs(z - 9) * 1.5; if (w > 3) { wheel(6, s * 14, w, 7); if (Math.abs(z - 9) < 3) { c.fillStyle = '#ffd447'; c.fillRect(3, s * 17.2 - 0.6, 6, 1.2); } } if (z < 10) wheel(44, s * 11, 13 - Math.abs(z - 5) * 1.6, 6); }
    if (z >= 7 && z < 17) { tripBox(c, 18, 54, 8, 3, z > 16 ? B.lite(col, 0.25) : z < 9 ? dk : col, a); if (z > 9 && z < 14) { c.fillStyle = '#2a2a33'; c.fillRect(52.5, -5, 1.6, 10); c.fillStyle = '#fff6c8'; c.fillRect(53, -7, 1.4, 2); c.fillRect(53, 5, 1.4, 2); } } if (z >= 7 && z < 13) tripBox(c, 0, 20, 11, 3, dk, a);
    if (z >= 13 && z < 31) { c.fillStyle = 'rgba(120,170,200,0.10)'; c.fillRect(2, -11, 22, 22); c.fillStyle = col; for (const [x, y] of [[2, -11], [22, -11], [2, 9], [22, 9]]) c.fillRect(x, y, 2, 2); if (z < 25) { c.fillStyle = z < 20 ? '#a8683a' : z < 23.5 ? '#f0c9a0' : '#e8c65a'; circleOn(c, 9, 0, z < 20 ? 5 : z < 23.5 ? 4.4 : 7.5); c.fill(); } }
    if (z >= 31 && z < 33.6) tripBox(c, 0, 26, 12.5, 3, z > 33 ? B.lite(col, 0.3) : col, a); if (z >= 17 && z < 31) { c.fillStyle = '#4a4658'; circleOn(c, 38, 5, 1.7); c.fill(); }
    if (z > 6 && z < 9) { c.fillStyle = '#5a5262'; c.fillRect(-12, -1.5, 14, 3); }
    for (const x of [-46, -22]) if (z < 11) for (const s of [-1, 1]) wheel(x, s * 14, 13 - Math.abs(z - 5.5) * 1.5, 5);
    if (z >= 8 && z < 14) { tripBox(c, -57, -12, 15.5, 1, z > 13 ? '#c98f55' : '#9a6438', a); c.fillStyle = 'rgba(40,20,10,0.35)'; for (let x = -54; x < -12; x += 7) c.fillRect(x, -15.5, 1, 31); }
    if (z >= 14 && z < 34) { const s = z > 24 ? 5 : 0; tripBox(c, -55 + s, -14 - s, 14 - s * 0.8, 3, z > 33 || (z > 23 && z < 24.4) ? '#f6d873' : z % 4 < 1 ? '#c99a3a' : '#e3b94f', a); if (z > 33) { c.strokeStyle = '#c99a3a'; c.lineWidth = 0.8; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-48 + i * 2.6, -8 + (i * 5) % 14); c.lineTo(-44 + i * 2.6, -6 + (i * 7) % 13); c.stroke(); } } } return;
  }
  if (z < 8) for (const x of V.box || V.bus ? [-L + 16, -L + 30, L - 17] : [-L + 12, L - 12]) for (const s of [-1, 1]) wheel(x, s * (hw - 2.5), 12.5 - Math.abs(z - 4) * 1.5, 7);
  if (z < 2.6) { return; }
  if (z <= V.body + 0.01) {
    const low = z < 5; let q = low ? B.dark(col, 0.45) : z < 7 ? dk : col; if (V.bus && z > 9) q = '#f6ead2';
    if (V.open && z > 7) { // the seats: a hole in the shell
      c.fillStyle = q; c.beginPath(); c.roundRect(-L, -hw, V.L, V.W, 9); c.roundRect(-17, -hw + 3.4, 27, V.W - 6.8, 4); c.fill('evenodd'); const s = (x, y, w, h, n) => { const k = Math.cos(n + a + 0.8); c.fillStyle = k > 0 ? 'rgba(255,255,255,' + k * 0.28 + ')' : 'rgba(90,40,30,' + -k * 0.4 + ')'; c.fillRect(x, y, w, h); }; s(L - 2, -7, 2, 14, 0); s(-L, -7, 2, 14, Math.PI); s(-L + 9, hw - 2, V.L - 18, 2, Math.PI / 2); s(-L + 9, -hw, V.L - 18, 2, -Math.PI / 2);
    } else tripBox(c, -L, L, hw, V.bus || V.box ? 4 : 9, q, a);
    if (V.open && z > 6.6 && z < 7.2) { c.fillStyle = '#6b3a34'; rrOn(c, -17, -hw + 3.4, 27, V.W - 6.8, 4); c.fill(); c.fillStyle = '#c9614c'; rrOn(c, -16, -11.5, 9, 10.8, 3); c.fill(); rrOn(c, -16, 0.7, 9, 10.8, 3); c.fill(); }
    if (z > 5.6 && z < 9.6) for (const s of [-1, 1]) { c.fillStyle = '#fffbe2'; c.fillRect(L - 2.4, s * (hw - 6.5) - 2.6, 2.6, 5.2); c.fillStyle = '#c62f3a'; c.fillRect(-L - 0.2, s * (hw - 6) - 2.8, 2.4, 5.6); }
    if (z > 3.4 && z < 5) { c.fillStyle = '#c9ced8'; rrOn(c, L - 2, -hw + 4, 3.4, V.W - 8, 1.4); c.fill(); rrOn(c, -L - 1.4, -hw + 4, 3.4, V.W - 8, 1.4); c.fill(); } if (z > 5.6 && z < 8.4 && !V.bus) { c.fillStyle = '#2f2b3c'; c.fillRect(L - 1.2, -5, 1.6, 10); }
    if (top) { // looking down on the bonnet and the boot
      const g = c.createLinearGradient(-L, 0, L, 0); g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(0.7, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0.1)'); if (!V.open) { c.fillStyle = g; rrOn(c, -L + 1, -hw + 1, V.L - 2, V.W - 2, 8); c.fill(); }
      c.strokeStyle = B.a(B.dark(col, 0.5), 0.6); c.lineWidth = 0.8; c.beginPath(); c.moveTo(13, -hw + 4); c.lineTo(L - 3, -hw + 6); c.moveTo(13, hw - 4); c.lineTo(L - 3, hw - 6); c.stroke();
      if (V.open) { c.fillStyle = '#ffffff'; c.fillRect(11.5, -4.5, L - 13, 3); c.fillRect(11.5, 1.5, L - 13, 3); c.fillStyle = 'rgba(255,255,255,0.45)'; rrOn(c, 13, -hw + 2, 13, 3, 1.5); c.fill(); rrOn(c, -L + 2, -hw + 2, 44, 1.6, 0.8); c.fill(); }
    }
    return;
  }
  const [x0, x1] = V.cab;
  if (V.box) { const [b0, b1, bt] = V.box; if (z <= bt) { tripBox(c, b0, b1, hw + 0.5, 1.5, z < 12 ? '#8b8f9c' : z > bt - 0.6 ? '#ffffff' : '#eceaf0', a); if (z > 17 && z < 27) for (const s of [-1, 1]) { c.fillStyle = z < 20 ? '#f0a83c' : z < 24 ? '#e4574c' : '#f0a83c'; c.fillRect(b0 + 8, s * (hw + 0.5) - 1, b1 - b0 - 16, 2); } if (z > bt - 0.6) { c.strokeStyle = 'rgba(60,60,90,0.2)'; c.lineWidth = 1; for (let x = b0 + 9; x < b1; x += 10) { c.beginPath(); c.moveTo(x, -hw); c.lineTo(x, hw); c.stroke(); } } } }
  if (z > V.top) return;
  const glass0 = V.body + 0.6, u = (z - V.body) / (V.top - V.body), tp = V.bus || V.panel ? 1.2 * u : 5 * u, tf = V.bus ? 0 : V.panel || V.box ? 4 * u : 8 * u, h2 = hw - 1.6 - 2.2 * u;
  const roof = z > V.top - 2, X0 = x0 + tp * 0.7, X1 = x1 - tf; if (roof) { tripBox(c, X0, X1, h2, 5, z > V.top - 0.6 ? B.lite(col, 0.16) : col, a); if (z > V.top - 0.6) { c.fillStyle = 'rgba(255,255,255,0.28)'; rrOn(c, X0 + 3, -h2 + 2, X1 - X0 - 6, 4, 2); c.fill(); if (V.sign) { c.fillStyle = '#ffffff'; rrOn(c, -8, -6, 5, 12, 2); c.fill(); c.fillStyle = '#2a2a33'; for (let i = 0; i < 6; i++) if (i & 1) c.fillRect(-7, -5.5 + i * 2, 3, 1.6); } if (V.bus) { c.fillStyle = 'rgba(40,40,60,0.25)'; for (const x of [-38, -4, 30]) { rrOn(c, x, -7, 13, 14, 2); c.fill(); } } } return; }
  if (z < glass0) { tripBox(c, X0, X1, h2, 5, dk, a); return; }
  tripBox(c, X0, X1, h2, 5, V.panel && z < 20 ? '#33475f' : V.bus ? (z < 19 ? '#2f4560' : '#3b536e') : z % 3 < 0.6 ? '#6f8fae' : '#35506b', a);
  c.fillStyle = col; const post = V.bus ? [-59, -40, -20, 0, 20, 40, 57] : V.panel ? [x0, -8, 8] : [x0, (x0 + x1) / 2 - 2]; for (const x of post) for (const s of [-1, 1]) c.fillRect(Math.max(X0, x), s * h2 - (s > 0 ? 2 : 0), 2.6, 2); if (V.panel) { for (const s of [-1, 1]) c.fillRect(X0, s * h2 - (s > 0 ? 2 : 0), 34, 2); c.fillRect(X0, -h2, 2, h2 * 2); } for (const s of [-1, 1]) { c.fillRect(X1 - 2, s * (h2 - 1) - 1, 2, 2); c.fillRect(X0, s * (h2 - 1) - 1, 2, 2); }
}
const tripDir = a => ((Math.round(a / 6.283185 * TRIP_DIRS) % TRIP_DIRS) + TRIP_DIRS) % TRIP_DIRS;
// a stack of slices from z0 to z1 at heading a, on canvas c with its foot at 0,0
function tripLayers(c, a, z0, z1, fn, step = 0.5) { for (let z = z0; z <= z1 + 0.001; z += step) { c.save(); c.translate(0, -z * TRIP_UP); c.rotate(a); fn(c, z); c.restore(); } }
// where the pen follows a car: the edge of the body, the foot of the windows, the roof. Each line is drawn with its own slice, so
// whatever stands in front of it covers it
function tripEdge(c, z, V, col) {
  const at = v => z >= v && z - 0.5 < v, r = Quill.raw(c), L = V.L / 2, hw = V.W / 2, ink = Quill.inkOf(Quill.tone(col)), box = (x, y, w, h, rad, wd, a = 1) => Quill.ink(r, Quill.path(g => g.roundRect(x, y, w, h, rad)), wd, Brush.a(hexOf(ink), a), { even: true, wob: 0.12, seed: 3 });
  if (V.tractor) { if (at(16.5)) box(18, -8, 36, 16, 3, 0.9); if (at(33)) box(0, -12.5, 26, 25, 3, 1); if (at(13.5)) box(-57, -15.5, 45, 31, 1, 0.9); if (at(23.5)) box(-55, -14, 41, 28, 3, 0.7, 0.8); if (at(33.5)) box(-50, -10, 31, 20, 3, 0.9); return; }
  if (at(V.body)) { box(-L, -hw, V.L, V.W, V.bus || V.box ? 4 : 9, 1); if (V.open) box(-17, -hw + 3.4, 27, V.W - 6.8, 4, 1); else if (!V.bus && !V.box) Quill.lines(r, [[13, -hw + 3, L - 4, -hw + 6], [13, hw - 3, L - 4, hw - 6], [L - 9, -hw + 5, L - 9, hw - 5]], 0.7, Brush.a(hexOf(ink), 0.7), { wob: 0.1 }); }
  if (V.box && at(V.box[2])) box(V.box[0], -hw - 0.5, V.box[1] - V.box[0], V.W + 1, 1.5, 1.1); if (V.open) return;
  const u = (z - V.body) / (V.top - V.body), tp = V.bus || V.panel ? 1.2 * u : 5 * u, tf = V.bus ? 0 : V.panel || V.box ? 4 * u : 8 * u, h2 = hw - 1.6 - 2.2 * u, X0 = V.cab[0] + tp * 0.7, X1 = V.cab[1] - tf; if (at(V.body + 1)) box(X0, -h2, X1 - X0, h2 * 2, 5, 0.8, 0.8); if (at(V.top - 2)) box(X0, -h2, X1 - X0, h2 * 2, 5, 0.6, 0.7); if (at(V.top)) box(X0, -h2, X1 - X0, h2 * 2, 5, 1.05);
}
// the pen round a finished picture, heavier on the side away from the light
function tripOutline(c, w = 1.2, ink = '#241a18') {
  const r = Quill.raw(c), cv = r.canvas, m = document.createElement('canvas'), k = r.getTransform().a; m.width = cv.width; m.height = cv.height; const q = m.getContext('2d'); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = ink; q.fillRect(0, 0, m.width, m.height);
  r.save(); r.setTransform(1, 0, 0, 1, 0, 0); r.globalAlpha = 1; r.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 16; i++) { const a = i * 0.3927, d = w * k * (0.62 + 0.5 * Math.max(0, -(Math.cos(a) * 0.53 - Math.sin(a) * 0.85))); r.drawImage(m, Math.cos(a) * d, Math.sin(a) * d); } r.restore();
}
function tripCarSprite(kind, d, col) {
  const V = TRIP_CAR[kind], a = d / TRIP_DIRS * 6.283185, r = V.L / 2 + 8; return artSprite('trip' + kind + d + col, r * 2, r * 2 + 44, r, r + 42, c => { c.pen = 0; tripLayers(c, a, 0, V.box ? V.box[2] : V.top, (q, z) => { tripSlice(q, z, V, col, a); tripEdge(q, z, V, col); }); tripGleam(c, r, a, col); tripOutline(c); }, 1.35);
}
// all headings of a car, for the painters in the background, so that none has to be painted while it turns
function tripCarsAhead() { for (let d = 0; d < TRIP_DIRS; d++) { tripCarSprite('trip', d, TRIP_CAR.trip.col); tripRim(d); tripGlass(d); } }
// the marks of the brush on it, hatching to the lower left, a touch of light to the upper right
function tripGleam(c0, r, a, col) {
  const c = Quill.raw(c0); c.save(); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(-r * 0.6, r * 0.3, r * 0.6, -r * 0.8); g.addColorStop(0, 'rgba(52,28,34,0.2)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,244,212,0.2)'); c.fillStyle = g; c.fillRect(-r, -r - 44, r * 2, r * 2 + 60);
  const t = Quill.tone(hexOf(col)); Quill.dabs(c, [-r, -r - 10, r * 2, r * 2], [qMix(t, '#fff0d2', 0.5), qMix(t, '#2a1c28', 0.5)], Math.round(r * 0.9), { size: [12, 30], ang: a, turn: 0.2, a: 0.2, seed: 5 });
  Quill.hatch(c, [-r, -r - 20, r * 2, r * 2 + 20], { ang: -0.95, gap: 2.6, len: 8, w: 0.75, col: '#2a1c1c', a: 0.4, dens: (x, y) => clamp((y * 0.85 - x * 0.35 + 4) / r - 0.12, 0, 0.8), seed: 4 }); c.restore();
}
// the windscreen, and the near side of the shell that the two sit behind
const tripGlass = d => artSprite('tripGlass' + d, 60, 60, 30, 44, q => { q.pen = 0; tripLayers(q, d / TRIP_DIRS * 6.283185, 12, 21.5, (w, z) => { const x = 12 - (z - 12) * 0.42; w.fillStyle = 'rgba(214,236,240,0.12)'; w.fillRect(x, -12.6, 1.4, 25.2); w.fillStyle = '#efe0bc'; w.fillRect(x - 0.4, -13.8, 2, 2); w.fillRect(x - 0.4, 11.8, 2, 2); if (z > 20.6) w.fillRect(x - 0.4, -13.8, 2, 27.6); }); tripOutline(q, 0.8); }, 1.35);
const tripRim = d => { const a = d / TRIP_DIRS * 6.283185, V = TRIP_CAR.trip; return artSprite('tripRim' + d, 72, 76, 36, 50, q => { q.pen = 0; tripLayers(q, a, 8, V.body, (w, z) => { w.beginPath(); w.save(); w.rotate(-a); w.rect(-40, 2, 80, 40); w.restore(); w.clip(); tripSlice(w, z, V, V.col, a); }); const sp = tripCarSprite('trip', d, V.col), r = Quill.raw(q), k = r.getTransform().a; r.globalCompositeOperation = 'source-in'; r.drawImage(sp, -sp.px / k, -sp.py / k, sp.width / k, sp.height / k); }, 1.35); };
function tripShade(x, y, a, L, W, k = 1) { ctx.save(); ctx.translate(x - 3, y + 4); ctx.rotate(a); ctx.fillStyle = 'rgba(34,24,28,' + 0.36 * k + ')'; rr(-L / 2 - 2, -W / 2 - 2, L + 4, W + 4, 9); ctx.fill(); ctx.restore(); }
function tripVehicle(kind, x, y, a, col) { const V = TRIP_CAR[kind]; blitSprite(tripCarSprite(kind, tripDir(a), V.col || TRIP_PAINT[((col % 8) + 8) % 8]), x, y); }

/* ---------- the car with the two of them in it ---------- */
function tripDrawCar(st) {
  const c = st.car, d = tripDir(c.a), a = d / TRIP_DIRS * 6.283185, V = TRIP_CAR.trip, s = Math.sin(a), k = Math.cos(a), sq = Math.sin(c.squash * Math.PI) * 0.16, sink = c.sink > 0 ? Math.min(1, c.sink * 1.6) : 0; if (sink >= 1) return;
  const rumbleY = Math.abs(c.v) > 40 && c.air <= 0 ? Math.sin(st.t * 38) * 0.5 : 0, F = st.ferry.state === 'sail' ? st.ferry : null;
  ctx.save(); ctx.translate(c.x, c.y - c.z * TRIP_UP + rumbleY + sink * 16); if (sink) { ctx.globalAlpha = 1 - sink * 0.7; ctx.rotate(0.3 * sink); } ctx.rotate((c.slip || 0) * 0.06 + (F ? F.roll * 0.0006 : 0)); ctx.scale(1 + sq, 1 - sq);
  // the turbo: a flame out of the exhaust; behind the car, or over it where the boot is the near end
  const jet = () => { if (c.boost <= 0 || sink) return; const a = clamp(c.boost * 4, 0, 1), t = reduceMotion ? 0.4 : st.t, x = -27, y = 5; ctx.save(); ctx.translate(x * k - y * s, x * s + y * k - 5 * TRIP_UP); ctx.rotate(Math.atan2(s, k)); ctx.scale(0.5, 0.5); LAVA_FIRE.breath(0, 0, -1, (96 + 14 * Math.sin(t * 31)) * a, t * 1.5, 1); ctx.restore(); };
  if (s > -0.3) jet(); if (Quill.scouting) tripCarsAhead(); const pic = tripCarSprite('trip', d, V.col); if (pic !== Quill.none) TA.car = pic; blitSprite(TA.car || pic, 0, 0);
  // the picnic basket on the boot fills up as they go
  const at = (x, y, z) => [x * k - y * s, x * s + y * k - z * TRIP_UP];
  const basket = () => { const [bx, by] = at(-23, 0, 13); blitSprite(artSprite('tripBasket', 26, 22, 13, 18, q => { q.fillStyle = Brush.dark('#b9824a', 0.4); rrOn(q, -10, -11, 20, 12, 3); q.fill(); q.fillStyle = '#c9915a'; rrOn(q, -9, -11, 18, 10.5, 2.5); q.fill(); q.strokeStyle = 'rgba(90,50,20,0.55)'; q.lineWidth = 0.9; for (let i = -7; i < 9; i += 3) { q.beginPath(); q.moveTo(i, -11); q.lineTo(i, -1); q.stroke(); } for (const y of [-8, -4.6]) { q.beginPath(); q.moveTo(-9, y); q.lineTo(9, y); q.stroke(); } }, 1.4), bx, by + 3);
    const n = Math.min(9, Math.ceil(st.basket / 5)); for (let i = 0; i < n; i++) { const X = bx + (i % 4 - 1.5) * 4.3 + (i > 3 ? 1.6 : 0), Y = by - 9 - Math.floor(i / 4) * 4; ctx.fillStyle = ['#e4574c', '#ffcf4a', '#7dbb57', '#f29ac0', '#e8a05a'][i % 5]; circle(X, Y, 3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; circle(X + 0.8, Y - 0.9, 0.9); ctx.fill(); } if (st.shakes) for (const sx of [-6, 5]) { ctx.fillStyle = sx < 0 ? '#ffd0e0' : '#cfeaff'; rr(bx + sx - 2.4, by - 17, 5, 8, 1.5); ctx.fill(); ctx.strokeStyle = '#e4574c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bx + sx, by - 16); ctx.lineTo(bx + sx + 2, by - 23); ctx.stroke(); } };
  const shield = () => blitSprite(tripGlass(d), 0, 0), near = () => blitSprite(tripRim(d), 0, 0);
  const wheelAt = () => { const [x, y] = at(5.5, -7.2, 15); ctx.strokeStyle = '#2f2b3c'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(x, y, 4.6, 3.4, 0, 0, 6.3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 4 * Math.cos(c.wheel * 2), y - 3 * Math.sin(c.wheel * 2)); ctx.lineTo(x + 4 * Math.cos(c.wheel * 2), y + 3 * Math.sin(c.wheel * 2)); ctx.stroke(); };
  if (s > -0.15) { basket(); } if (s < 0.05) { shield(); wheelAt(); }
  const seats = [[-3.4, -7.4, 0], [-8, 7.4, 1]].map(([x, y, id]) => ({ id, p: at(x, y, 8.5) })).sort((p, q) => p.p[1] - q.p[1]), sp = Math.abs(c.v);
  for (const { id, p } of seats) {
    const scared = st.brk === 'gone' || c.spin > 0 || c.sink > 0, wow = c.air > 0 || c.boost > 0 || st.ferry.whale > 1 && st.ferry.whale < 4, h = G.players[id], up = c.air > 0 || st.parked ? 1 : 0;
    ctx.save(); ctx.translate(p[0] - Math.sin(c.slip || 0) * 5 * Math.abs(s) + (id ? 0 : 0), p[1] + 3 - Math.max(0, Math.sin(st.t * (id ? 7 : 6.3) + id)) * (sp > 60 ? 1 : 0.4)); ctx.rotate(clamp((c.slip || 0) * -0.35 + c.lean * -0.05 * k, -0.3, 0.3)); ctx.scale(0.72, 0.72);
    drawPlayer(Object.assign({}, h, { alive: true, x: -PW / 2, y: -PH, sx: 1, sy: 1, vx: 0, vy: 0, grounded: true, tileGround: false, stun: 0, face: k >= -0.05 ? 1 : -1, pose: up ? 'cheer' : 'sit', hands: up ? undefined : id ? undefined : [[k * 9 - 4, -9], [k * 9 + 4, -9]], mood: c.bump > 0 ? 'sad' : wow ? 'wow' : scared ? 'scared' : 'happy', gaze: [k, s * 0.8], respawnT: 0 }));
    ctx.restore();
  }
  if (s >= 0.05) { wheelAt(); } near(); if (s >= 0.05) shield(); if (s <= -0.15) basket(); if (s <= -0.3) jet();
  if (st.strawT > 0) { ctx.globalAlpha = Math.min(1, st.strawT); ctx.strokeStyle = '#f1cf6b'; ctx.lineWidth = 1.4; for (let i = 0; i < 12; i++) { const x = (i * 17) % 40 - 20, y = -12 - (i * 11) % 18; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 5 - (i % 3) * 4, y - 5); ctx.stroke(); } ctx.globalAlpha = 1; }
  // brake lights
  if (st.brake && st.brk === 'ok') for (const y of [-10, 10]) { const [x, yy] = at(-28, y, 8); ctx.fillStyle = 'rgba(255,60,50,0.85)'; circle(x, yy, 2.6); ctx.fill(); Lumen.lamp(x, yy, 34, '#ff4030', 0.5); }
  ctx.restore();
}

/* ---------- animals ---------- */
// view: 0 towards us, 1 away, 2 sideways (to the right)
function tripAnimal(kind, view, leg) {
  return artSprite('tripA' + kind + view + leg, 52, 54, 26, 44, c => {
    const B = Brush, L = leg ? 1 : -1, ell = (x, y, a, b, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 6.3); c.fill(); };
    if (kind === 'sheep' || kind === 'goat') {
      const go = kind === 'goat', wool = go ? '#d9c2a2' : '#fbf4e6', dk = go ? '#a88a68' : '#cfc3b4', skin = go ? '#8a6a4c' : '#4b4250'; c.lineCap = 'round'; c.strokeStyle = skin; c.lineWidth = 3.4;
      for (const [x, d] of view === 2 ? [[-9, 1], [-5, -1], [6, 1], [10, -1]] : [[-6, 1], [6, -1]]) { c.beginPath(); c.moveTo(x, -9); c.lineTo(x + (view === 2 ? d * L * 2 : 0), view === 2 ? 0 : -1 + (d * L > 0 ? -2 : 1)); c.stroke(); }
      const bx = view === 2 ? 0 : 0, bw = view === 2 ? 16 : 12.5, bh = go ? 9.5 : 12; for (const [col, k, dy] of [[B.dark(dk, 0.18), 1.08, 1.4], [dk, 1, 0.4], [wool, 0.9, -1.4]]) { c.fillStyle = col; if (go) { c.beginPath(); c.ellipse(bx, -16 + dy, bw * k, bh * k, 0, 0, 6.3); c.fill(); } else { c.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; c.moveTo(bx + Math.cos(a) * bw * 0.72 * k + 5.6 * k, -16 + dy + Math.sin(a) * bh * 0.62 * k); c.arc(bx + Math.cos(a) * bw * 0.72 * k, -16 + dy + Math.sin(a) * bh * 0.62 * k, 5.6 * k, 0, 6.3); } c.ellipse(bx, -16 + dy, bw * 0.8 * k, bh * 0.8 * k, 0, 0, 6.3); c.fill(); } }
      if (!go) { c.strokeStyle = 'rgba(160,140,130,0.45)'; c.lineWidth = 1; for (const [x, y] of [[-8, -18], [2, -21], [-2, -12], [8, -16]]) { c.beginPath(); c.arc(bx + x * bw / 16, y, 2.6, 0.3, 3.4); c.stroke(); } }
      if (view === 1) { ell(0, -26, 6, 5, wool); ell(-7, -24, 4, 2, skin, 0.4); ell(7, -24, 4, 2, skin, -0.4); ell(0, -11, 3.4, 3, wool); return; }
      const hx = view === 2 ? 16 : 0, hy = view === 2 ? -21 : -15; ell(hx - 7, hy - 3, 4.2, 2, skin, 0.5); ell(hx + (view === 2 ? -5 : 7), hy - 4, 4.2, 2, view === 2 ? B.dark(skin, 0.2) : skin, -0.5); ell(hx, hy + 1, 5.8, 7.4, skin); ell(hx + 1.4, hy, 3.6, 5.4, B.lite(skin, 0.16)); if (go) { c.strokeStyle = '#efe2c4'; c.lineWidth = 2.4; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(hx + s * 2.6, hy - 6); c.quadraticCurveTo(hx + s * 5, hy - 13, hx + s * 9 - 2, hy - 12); c.stroke(); } ell(hx, hy + 9, 2, 3.4, '#efe2c4'); } else ell(hx, hy - 6.4, 5, 3.4, wool);
      for (const s of [-1, 1]) { ell(hx + s * 2.5, hy - 0.6, 1.5, 1.8, '#ffffff'); ell(hx + s * 2.3 + (view === 2 ? 0.6 : 0), hy - 0.2, 0.9, 1.2, '#15131f'); } ell(hx - 0.9, hy + 5, 0.6, 0.8, '#1f1a26'); ell(hx + 0.9, hy + 5, 0.6, 0.8, '#1f1a26');
    } else if (kind === 'duck') {
      const w = '#ffffff', o = '#ff9a3c'; c.strokeStyle = o; c.lineWidth = 2; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 3, -5); c.lineTo(s * 3 + (view === 2 ? s * L : 0), view === 2 ? 0 : s * L > 0 ? -2 : 0); c.stroke(); }
      ell(0, -9, view === 2 ? 10 : 7.6, 6.6, '#d5d8e4'); ell(0, -10, view === 2 ? 9.4 : 7, 6, w); if (view === 2) { ell(-9, -13, 4, 2.4, w, 0.7); ell(-1, -9.6, 6, 3.6, '#e3e6f0', -0.1); ell(8, -19, 4.8, 4.8, w); ell(6, -14, 3, 5, w); ell(13.4, -18.4, 3.6, 1.8, o); ell(9.4, -20, 1, 1.4, '#1c1a28'); } else { ell(0, -18, 5, 5, w); if (view === 0) { ell(0, -16, 3.6, 1.8, o); ell(-2.2, -19.4, 0.9, 1.3, '#1c1a28'); ell(2.2, -19.4, 0.9, 1.3, '#1c1a28'); } else ell(0, -7, 3, 2.6, w); ell(-6.6, -10, 2.4, 4.4, '#e3e6f0', 0.2); ell(6.6, -10, 2.4, 4.4, '#e3e6f0', -0.2); }
    } else { // a crab
      const r = '#f0603f', d = '#b83a2c'; c.strokeStyle = d; c.lineWidth = 2; c.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(s * 6, -6); c.lineTo(s * (11 + i * 1.4), -7 + i * 2 + (i % 2 ? L : -L)); c.lineTo(s * (13 + i), -1 + (i % 2 ? L : -L) * 0.8); c.stroke(); }
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 7, -9); c.lineTo(s * 12, -14); c.stroke(); ell(s * 13, -17, 4.4, 3.8, r, s * 0.5); c.fillStyle = '#7a2018'; c.beginPath(); c.moveTo(s * 13, -16); c.lineTo(s * 11, -22); c.lineTo(s * 15, -21); c.fill(); } ell(0, -7, 10, 6.6, d); ell(0, -8, 9.4, 5.8, r); ell(2, -10, 5, 2.4, 'rgba(255,220,180,0.45)'); for (const s of [-1, 1]) { c.strokeStyle = r; c.beginPath(); c.moveTo(s * 3, -12); c.lineTo(s * 3.4, -16); c.stroke(); ell(s * 3.4, -17, 2.4, 2.6, '#ffffff'); ell(s * 3.4, -16.6, 1.1, 1.4, '#1c1a28'); }
    }
  }, 1.4);
}
function tripMobDraw(m, a) {
  const q = tripAt(m.s), dx = -Math.sin(q.a) * a.f, dy = Math.cos(q.a) * a.f, view = m.kind === 'crab' ? 0 : Math.abs(dx) > 0.75 ? 2 : dy > 0 ? 0 : 1, hop = Math.max(0, Math.sin(a.hop / 0.55 * Math.PI)) * 16 + (a.moving ? Math.abs(Math.sin(G.clock * (m.run > 0 ? 16 : 7) + a.ph)) * 2.4 : 0), leg = a.moving && Math.sin(G.clock * (m.run > 0 ? 20 : 9) + a.ph) > 0 ? 1 : 0;
  ctx.fillStyle = 'rgba(24,18,48,0.25)'; ctx.beginPath(); ctx.ellipse(a.x - 2, a.y, m.kind === 'duck' ? 8 : 14, m.kind === 'duck' ? 3 : 5, 0, 0, 6.3); ctx.fill();
  const small = m.kind === 'duck' && a !== m.list[0]; ctx.save(); ctx.translate(a.x, a.y - hop); if (view === 2 && dx < 0) ctx.scale(-1, 1); if (small) ctx.scale(0.72, 0.72); blitSprite(tripAnimal(m.kind, view, leg), 0, 0); ctx.restore();
}
function tripGullDraw(x, y, k, flip, loot) {
  const f = Math.sin(k * 12), sp = artSprite('tripGull' + Math.round(f * 3), 64, 44, 32, 26, c => { const w = Math.round(f * 3) / 3; c.lineCap = 'round'; c.fillStyle = '#e8ecf4'; c.strokeStyle = '#aab4c6'; c.lineWidth = 1; for (const s of [-1, 1]) { c.fillStyle = s < 0 ? '#d5dce8' : '#f7f9fc'; c.beginPath(); c.moveTo(s * 3, -4); c.quadraticCurveTo(s * 14, -10 - 10 * w, s * 27, -4 - 12 * w); c.quadraticCurveTo(s * 15, -2 - 4 * w, s * 3, 3); c.closePath(); c.fill(); c.fillStyle = '#4a5064'; c.beginPath(); c.moveTo(s * 20, -7 - 11 * w); c.lineTo(s * 28, -4 - 12 * w); c.lineTo(s * 20, -3 - 7 * w); c.fill(); } c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 0, 10, 5.6, 0.1, 0, 6.3); c.fill(); circleOn(c, 9, -4, 4.6); c.fill(); c.fillStyle = '#ffb03c'; c.beginPath(); c.moveTo(12, -5); c.lineTo(19, -2.4); c.lineTo(12, -1.6); c.fill(); c.fillStyle = '#1c1a28'; circleOn(c, 10.4, -5, 1.1); c.fill(); }, 1.4);
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); blitSprite(sp, 0, 0); if (loot) { ctx.fillStyle = '#e4574c'; circle(17, 2, 4); ctx.fill(); } ctx.restore();
}
function tripWhalePaint(c) { // 420 long, nose to the right
  const B = Brush, g = c.createLinearGradient(0, -80, 0, 80); g.addColorStop(0, '#5f8fc0'); g.addColorStop(0.5, '#3d6595'); g.addColorStop(1, '#24406b');
  c.fillStyle = '#2c4d7c'; c.beginPath(); c.moveTo(-150, 0); c.quadraticCurveTo(-200, -20, -218, -66); c.quadraticCurveTo(-186, -44, -168, -34); c.quadraticCurveTo(-176, -66, -160, -92); c.quadraticCurveTo(-140, -50, -120, -26); c.closePath(); c.fill();
  c.fillStyle = g; c.beginPath(); c.moveTo(-160, -22); c.bezierCurveTo(-90, -78, 60, -104, 160, -52); c.bezierCurveTo(206, -28, 208, 14, 178, 32); c.bezierCurveTo(120, 74, -20, 84, -96, 34); c.quadraticCurveTo(-140, 8, -160, -22); c.fill(); c.save(); c.clip();
  c.fillStyle = '#dfe9f2'; c.beginPath(); c.moveTo(214, 10); c.bezierCurveTo(150, 22, 60, 36, -60, 44); c.lineTo(-60, 110); c.lineTo(214, 110); c.closePath(); c.fill(); c.strokeStyle = 'rgba(70,100,140,0.5)'; c.lineWidth = 2.4; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(206 - i * 4, 20 + i * 7); c.quadraticCurveTo(90, 38 + i * 8, -40 + i * 12, 50 + i * 6); c.stroke(); }
  c.fillStyle = 'rgba(200,230,255,0.4)'; c.beginPath(); c.ellipse(40, -72, 110, 13, -0.04, 0, 6.3); c.fill(); const R = B.rng(8); c.fillStyle = 'rgba(210,232,250,0.45)'; for (let i = 0; i < 40; i++) { circleOn(c, R(-110, 170), R(-80, 0), R(1, 4)); c.fill(); } c.restore();
  c.fillStyle = '#2c4d7c'; c.beginPath(); c.moveTo(56, 34); c.quadraticCurveTo(26, 92, -30, 112); c.quadraticCurveTo(-24, 66, 10, 30); c.closePath(); c.fill(); c.fillStyle = 'rgba(200,230,255,0.25)'; c.beginPath(); c.moveTo(50, 40); c.quadraticCurveTo(24, 82, -20, 104); c.quadraticCurveTo(4, 74, 26, 38); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(142, -4, 9, 10, 0, 0, 6.3); c.fill(); c.fillStyle = '#16203a'; c.beginPath(); c.ellipse(145, -3, 5.4, 6.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#ffffff'; circleOn(c, 147, -6, 2); c.fill(); c.strokeStyle = '#1d355c'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(204, 8); c.quadraticCurveTo(178, 22, 150, 16); c.stroke();
}
// small things to knock over
function tripKnockDraw(k) {
  if (k.gone) return; const sp = artSprite('tripK' + k.kind, 40, 48, 20, 42, c => { const B = Brush, box = (x, y, w, h, col, r = 2) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, B.dark(col, 0.32)); g.addColorStop(0.6, col); g.addColorStop(1, B.lite(col, 0.25)); c.fillStyle = g; rrOn(c, x, y, w, h, r); c.fill(); };
    if (k.kind === 'cone') { box(-9, -4, 18, 4, '#d9571f'); c.fillStyle = '#ff7a2f'; c.beginPath(); c.moveTo(-6.5, -3); c.lineTo(-1.6, -24); c.lineTo(1.6, -24); c.lineTo(6.5, -3); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-4.6, -10); c.lineTo(-3.2, -16); c.lineTo(3.2, -16); c.lineTo(4.6, -10); c.fill(); c.fillStyle = 'rgba(80,20,0,0.25)'; c.beginPath(); c.moveTo(-6.5, -3); c.lineTo(-1.6, -24); c.lineTo(0, -24); c.lineTo(-1, -3); c.fill(); }
    else if (k.kind === 'bin') { box(-9, -24, 18, 24, '#7f8fa0', 3); c.strokeStyle = 'rgba(30,30,50,0.35)'; c.lineWidth = 1.2; for (const x of [-5, -1, 3, 7]) { c.beginPath(); c.moveTo(x, -21); c.lineTo(x, -2); c.stroke(); } box(-10.5, -28, 21, 5, '#9fb0c0', 2.5); box(-3, -31, 6, 3, '#6a7a8c', 1); }
    else if (k.kind === 'box') { B.crate(c, 0, 0, 22, {}); }
    else { c.fillStyle = '#e8c98a'; for (const [x, h, w] of [[-10, 14, 10], [10, 14, 10], [0, 22, 13]]) { box(x - w / 2, -h, w, h, '#efd092', 1); for (let i = 0; i < 3; i++) c.fillRect(x - w / 2 + i * w / 2.6, -h - 3, w / 4.4, 4); } c.fillStyle = '#8a6236'; rrOn(c, -3, -8, 6, 8, 3); c.fill(); c.strokeStyle = '#8a6236'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -25); c.lineTo(0, -34); c.stroke(); c.fillStyle = '#e4574c'; c.beginPath(); c.moveTo(0, -34); c.lineTo(9, -31); c.lineTo(0, -28); c.fill(); }
  }, 1.4);
  if (k.z < 60) { ctx.fillStyle = 'rgba(24,18,48,0.24)'; ctx.beginPath(); ctx.ellipse(k.x - 2, k.y, 10, 4, 0, 0, 6.3); ctx.fill(); } ctx.save(); ctx.translate(k.x, k.y - k.z - (k.hit ? 8 : 0)); ctx.rotate(k.rot); ctx.translate(0, k.hit ? 8 : 0); blitSprite(sp, 0, 0); ctx.restore();
}
/* ---------- snacks ---------- */
function tripSnackPaint(c, k) {
  const B = Brush, ell = (x, y, a, b, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 6.3); c.fill(); };
  if (k === 0) { ell(0, 6, 10, 4.4, '#c9813a'); ell(0, 3, 10.6, 2.8, '#6fb94f'); ell(0, 1, 10, 3, '#7a3d22'); ell(0, -1.6, 10.6, 2.4, '#ffd23f'); c.fillStyle = '#e8a04c'; c.beginPath(); c.ellipse(0, -2.6, 10.6, 8.6, 0, Math.PI, 0); c.fill(); ell(3, -8, 4, 1.8, 'rgba(255,240,200,0.6)', 0.3); for (const [x, y] of [[-5, -6], [0, -9], [5, -5], [-1, -5]]) ell(x, y, 1.1, 0.7, '#fff4d0', 0.5); }
  else if (k === 1) { c.fillStyle = '#d99a4e'; c.beginPath(); c.moveTo(-5.6, -1); c.lineTo(5.6, -1); c.lineTo(0, 13); c.fill(); c.strokeStyle = 'rgba(120,70,20,0.6)'; c.lineWidth = 0.8; for (const d of [-3, 0, 3]) { c.beginPath(); c.moveTo(d - 2, -1); c.lineTo(d * 0.3 + 1, 8); c.moveTo(d + 2, -1); c.lineTo(d * 0.3 - 1, 8); c.stroke(); } ell(-3.4, -4, 5.4, 5, '#ff9fc2'); ell(3.4, -4, 5.4, 5, '#fff0d0'); ell(0, -9.4, 5.2, 5, '#8fd3b0'); ell(1.6, -11, 1.8, 1.4, 'rgba(255,255,255,0.8)'); ell(0, -14.6, 2.2, 2.2, '#e4344c'); }
  else if (k === 2) { ell(0, 0, 11, 10.4, '#d9913f'); ell(0, -1.4, 10.8, 9.2, '#ff86b3'); ell(3, -5, 4, 1.8, 'rgba(255,255,255,0.55)', 0.4); ell(0, -0.6, 3.6, 3, '#a85f22'); ell(0, 0, 2.8, 2.2, '#5a3a2a'); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2; c.strokeStyle = ['#ffffff', '#ffe04a', '#6fd0ff'][i % 3]; c.lineWidth = 1.5; c.beginPath(); c.moveTo(Math.cos(a) * 6.5, -1 + Math.sin(a) * 5.6); c.lineTo(Math.cos(a) * 6.5 + Math.cos(a * 3) * 2, -1 + Math.sin(a) * 5.6 + Math.sin(a * 3) * 2); c.stroke(); } }
  else if (k === 3) { ell(0, 1, 9.6, 9.6, '#c9303c'); ell(1.6, -0.6, 7.6, 7.4, '#ef5350'); ell(4, -4, 2.6, 1.6, 'rgba(255,255,255,0.75)', 0.7); c.strokeStyle = '#6b4226'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(0, -11, 2, -13); c.stroke(); ell(5, -11.6, 4.4, 2.2, '#6dbb4f', -0.5); }
  else if (k === 4) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-7, -5); c.lineTo(7, -5); c.lineTo(5, 11); c.lineTo(-5, 11); c.fill(); c.fillStyle = '#e4574c'; for (const x of [-5, -0.8, 3.4]) { c.beginPath(); c.moveTo(x - 0.8, -5); c.lineTo(x + 1.8, -5); c.lineTo(x + 1.3, 11); c.lineTo(x - 0.2, 11); c.fill(); } for (const [x, y] of [[-5, -7], [0, -8.4], [5, -7], [-2.6, -11], [2.8, -11.4]]) { ell(x, y, 3.6, 3.2, '#ffe9a8'); ell(x + 0.8, y - 0.8, 1.6, 1.3, '#fffbe6'); } }
  else { c.fillStyle = '#b8332a'; rrOn(c, -9, -10, 18, 22, 3); c.fill(); const g = c.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, '#c8392e'); g.addColorStop(0.7, '#ff6a4d'); g.addColorStop(1, '#ff9a7a'); c.fillStyle = g; rrOn(c, -8, -9, 16, 20, 2.5); c.fill(); c.strokeStyle = '#8a1f1a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-5, -10); c.lineTo(-5, -14); c.lineTo(3, -14); c.lineTo(3, -10); c.stroke(); c.fillStyle = '#fff3c0'; c.beginPath(); c.moveTo(2, -6); c.lineTo(-5, 2); c.lineTo(-0.6, 2); c.lineTo(-2, 9); c.lineTo(5, 0); c.lineTo(0.8, 0); c.closePath(); c.fill(); }
}
function tripSnackDraw(st, q, i) {
  const p = q.p || (q.p = tripPos(q.s, q.l)), b = Math.sin(st.t * 3.4 + i) * 2.6, y = p.y - 13 - q.z * TRIP_UP + b; ctx.fillStyle = 'rgba(24,18,48,0.26)'; ctx.beginPath(); ctx.ellipse(p.x - 1, p.y + 3, 9 - b * 0.5, 3.4, 0, 0, 6.3); ctx.fill();
  if (q.z > 0) { const by = y - 52; Quill.lines(ctx, [[p.x, y - 10, p.x + 1.4 * b, y - 24, p.x + b, by + 14]], 1, '#3a2c22', { smooth: true, wob: 0 }); blitSprite(artSprite('tripBalloon' + i % 3, 34, 44, 17, 22, c0 => { const c = Quill.raw(c0), P = Quill.path(g => { g.moveTo(0, 16); g.bezierCurveTo(-19, 4, -15, -19, 0, -19); g.bezierCurveTo(15, -19, 19, 4, 0, 16); g.closePath(); }); Quill.form(c, P, ['#b5493c', '#d9a944', '#5f8a86'][i % 3], { seed: 4 }); Quill.fill(c, Quill.path(g => g.ellipse(6, -10, 2.6, 5, 0.5, 0, 6.3)), 'rgba(255,248,226,0.6)'); }, 1.4), p.x + b, by); }   // over the open bridge they hang from balloons
  const w = q.kind === 9 ? 1.15 : 1.1; ctx.save(); ctx.translate(p.x, y); ctx.scale(w, w); blitSprite(artSprite('tripS' + q.kind, 34, 38, 17, 19, c => { c.save(); c.translate(-0, 0); c.shadowColor = 'rgba(255,255,255,0.9)'; c.shadowBlur = 3; tripSnackPaint(c, q.kind); c.restore(); tripSnackPaint(c, q.kind); }, 1.5), 0, 0); ctx.restore();
  if ((st.t * 0.5 + i * 0.37) % 1 < 0.08) { ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.6; const r = 5; ctx.beginPath(); ctx.moveTo(p.x + 7 - r, y - 8); ctx.lineTo(p.x + 7 + r, y - 8); ctx.moveTo(p.x + 7, y - 8 - r); ctx.lineTo(p.x + 7, y - 8 + r); ctx.stroke(); }
}

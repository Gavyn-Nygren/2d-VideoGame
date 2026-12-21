/* Pip & Bo - 41-4 Paper Alien Invasion: the watercolour under everything. Drawing only, painted once.

   The page was bare cream paper with doodles on it. Now someone has coloured the picture book in: a wash of watercolour
   lies under the print, the pencil notes and the doodles, so every stretch has its own place and its own colours.

     PAWASH.meadow(c, X, Z, u)   the Margin Fields: a golden summer field with drifts of lavender and poppies, a sandy
                                 path winding up the middle, stones along its edges, puddles of sky
     PAWASH.city(c, X, Z, u)     Letter City: lilac paved streets, a road with a dashed line between every two lines of
                                 print, peach pavements at the letters' feet, small parks, drains and chalk drawings

   (The aliens are green, so neither place is: they must stand out from the ground at a glance.)
   X, Z turn world units into canvas pixels, u is pixels per unit. */
'use strict';

const PAWASH = (function () {
  const W = {}, TAU = Math.PI * 2;
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };

  // one brushful: a wobbly shape laid down three times (so its rim is uneven), darker where the wet edge dried
  function brush(c, r, pts, col, a, o = {}) {
    const shape = j => { c.beginPath(); const n = pts.length; for (let i = 0; i <= n; i++) { const p = pts[i % n], q = pts[(i + 1) % n], jx = (r() - 0.5) * j, jy = (r() - 0.5) * j; if (!i) c.moveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); else c.quadraticCurveTo(p[0] + jx, p[1] + jy, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath(); };
    for (let k = 0; k < 3; k++) { shape(o.j != null ? o.j : 12); c.fillStyle = rgba(col, a / 2.2); c.fill(); }
    if (o.rim !== 0) { shape(3); c.strokeStyle = rgba(o.rimCol || col, (o.rim || 0.5) * a); c.lineWidth = 2.5; c.stroke(); }
  }
  const blob = (r, x, y, rx, ry, n = 14) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = 0.75 + r() * 0.4; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
  // pigment settling in the paper: soft pale blooms and darker pools, then specks
  function settle(c, r, x0, y0, w, h, n, cols) {
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * w, y = y0 + r() * h, R = 30 + r() * 110, g = c.createRadialGradient(x, y, R * 0.2, x, y, R), col = cols[Math.floor(r() * cols.length)], a = 0.1 + r() * 0.16;
      g.addColorStop(0, rgba(col, a)); g.addColorStop(0.86, rgba(col, a * 1.25)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
    }
    for (let i = 0; i < n * 22; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(90,60,70,0.10)'; const s = 1 + r() * 2.4; c.fillRect(x0 + r() * w, y0 + r() * h, s, s); }
  }
  const flower = (c, x, y, s, col) => { c.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + x; c.beginPath(); c.arc(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.78, 0, TAU); c.fill(); } c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(x, y, s * 0.6, 0, TAU); c.fill(); };

  /* ---------- the Margin Fields ---------- */
  // (the middle of the path is where the little footprints go)
  const pathX = z => { const i = (14 - z) / 2.6; return Math.sin(i * 0.17) * 6 + Math.sin(i * 0.05) * 4; };
  W.meadow = function (c, X, Z, u) {
    const r = POPUP.rng(6011), x0 = X(-15.8), x1 = X(30), y0 = Z(-170), y1 = Z(20), w = x1 - x0, h = y1 - y0;
    c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
    // the field: gold near the start, warming to apricot at the far end, streaked across like brushstrokes
    const g = c.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, 'rgba(240,204,104,0.86)'); g.addColorStop(0.35, 'rgba(246,190,104,0.86)'); g.addColorStop(0.7, 'rgba(240,164,116,0.84)'); g.addColorStop(1, 'rgba(214,160,176,0.8)');
    c.fillStyle = g; c.fillRect(x0, y0, w, h);
    for (let i = 0; i < 210; i++) { const y = y0 + r() * h, x = x0 + r() * w, l = (4 + r() * 12) * u, t = (0.4 + r() * 1.3) * u; brush(c, r, [[x, y], [x + l * 0.5, y - t * (0.4 + r())], [x + l, y - t * 0.2], [x + l * 1.02, y + t * 0.5], [x + l * 0.5, y + t], [x, y + t * 0.6]], ['#e2a23c', '#ffe08a', '#d98a4a', '#ffd0a0', '#c98a5a'][i % 5], 0.2 + r() * 0.16, { rim: 0.5 }); }
    settle(c, r, x0, y0, w, h, 70, ['#fff0b8', '#d8863a', '#ffd9b0', '#c9708a']);
    // drifts of lavender and poppies on both sides
    for (let i = 0; i < 46; i++) {
      const z = 16 - r() * 184, side = r() < 0.5 ? -1 : 1, x = pathX(z) + side * (6.5 + r() * 14); if (x < -15 || x > 29) continue;
      const rx = (1.6 + r() * 3.2) * u, ry = rx * (0.4 + r() * 0.3), lav = i % 3 !== 0, cx = X(x), cy = Z(z);
      brush(c, r, blob(r, cx, cy, rx, ry), lav ? '#9a86d8' : '#ee7a5a', 0.5, { rim: 0.6, rimCol: lav ? '#6a55b0' : '#b8443a' });
      for (let k = 0; k < rx * ry / 95; k++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.95, fx = cx + Math.cos(a) * rx * d, fy = cy + Math.sin(a) * ry * d; if (lav) { c.fillStyle = ['#7a62c4', '#b6a4f0', '#8f78d6'][k % 3]; c.beginPath(); c.ellipse(fx, fy, 2, 6, (r() - 0.5) * 0.6, 0, TAU); c.fill(); } else flower(c, fx, fy, 2.6, ['#e2483c', '#ff7a5a', '#f8a070'][k % 3]); }
    }
    // puddles of sky, with a cloud in each
    for (const [px, pz, prx] of [[12, 2, 3], [-11.5, -28, 2.6], [15, -52, 3.4], [-12, -74, 2.8], [14, -112, 3.6], [-9, -132, 2.6], [22, -140, 4]]) {
      const cx = X(px), cy = Z(pz), rx = prx * u, ry = rx * 0.55;
      brush(c, r, blob(r, cx, cy, rx * 1.16, ry * 1.2), '#b87a44', 0.55); brush(c, r, blob(r, cx, cy, rx, ry), '#7ec6ea', 0.95, { rim: 0.9, rimCol: '#3a7ab0' });
      c.fillStyle = 'rgba(255,255,255,0.75)'; for (const [dx, dy, s] of [[-0.3, 0, 0.18], [-0.08, -0.08, 0.24], [0.16, 0, 0.17]]) { c.beginPath(); c.ellipse(cx + dx * rx, cy + dy * ry, s * rx, s * rx * 0.55, 0, 0, TAU); c.fill(); }
    }
    // the path: pale sand with worn edges, ruts, and stones along both sides
    const edge = (hw, j) => { const p = []; for (let z = 22; z >= -172; z -= 2) p.push([X(pathX(z) - hw - (r() - 0.5) * j), Z(z)]); for (let z = -172; z <= 22; z += 2) p.push([X(pathX(z) + hw + (r() - 0.5) * j), Z(z)]); return p; };
    brush(c, r, edge(4.5, 0.9), '#b9773f', 0.5, { rim: 0.8, rimCol: '#8a4f2c' });
    brush(c, r, edge(4, 0.7), '#fbe9c4', 1.7, { rim: 0.3, rimCol: '#c99a5c' });
    for (let i = 0; i < 900; i++) { const z = 20 - r() * 190, d = (r() - 0.5) * 7.6; c.fillStyle = ['rgba(190,140,86,0.4)', 'rgba(255,250,232,0.7)', 'rgba(150,104,70,0.28)'][i % 3]; c.beginPath(); c.ellipse(X(pathX(z) + d), Z(z), 1.5 + r() * 4.5, 1 + r() * 2.5, r() * 3, 0, TAU); c.fill(); }
    for (let i = 0; i < 260; i++) {
      const z = 20 - i * 0.73, side = i % 2 ? 1 : -1, x = X(pathX(z) + side * (4.15 + r() * 0.5)), y = Z(z), s = (0.24 + r() * 0.3) * u; if (r() < 0.22) continue;
      c.fillStyle = 'rgba(110,64,44,0.35)'; c.beginPath(); c.ellipse(x + 2, y + 3, s * 1.25, s, 0, 0, TAU); c.fill();
      brush(c, r, blob(r, x, y, s * 1.2, s * 0.95, 8), ['#d8cfc8', '#c4b4c0', '#eadfca', '#b8a8a4'][i % 4], 2, { j: 1.5, rim: 0.22, rimCol: '#6a5058' });
      c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(x - s * 0.3, y - s * 0.3, s * 0.45, s * 0.25, -0.4, 0, TAU); c.fill();
    }
    // long grass in brush flicks, thick at the path's edges
    for (let i = 0; i < 2600; i++) {
      const z = 20 - r() * 190, near = r() < 0.45, x = near ? pathX(z) + (r() < 0.5 ? -1 : 1) * (4.4 + r() * 2) : -15.5 + r() * 45; if (Math.abs(x - pathX(z)) < 4.3) continue;
      const l = (0.35 + r() * 0.8) * u, cx = X(x), cy = Z(z); c.strokeStyle = ['rgba(176,112,44,0.55)', 'rgba(255,232,150,0.75)', 'rgba(206,140,60,0.6)', 'rgba(148,96,60,0.45)'][i % 4]; c.lineWidth = 1.4 + r() * 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(cx + (r() - 0.5) * 6, cy - l * 0.6, cx + (r() - 0.4) * 16, cy - l); c.stroke();
    }
    c.restore();
    // the first street of Letter City comes in over the end of the field, along a row of kerb stones
    const kerb = x => -152 + Math.sin(x * 0.4) * 0.5 + Math.sin(x * 1.3) * 0.2;
    c.save(); c.beginPath(); c.moveTo(X(-49), Z(-168)); for (let x = -49; x <= 30; x += 1) c.lineTo(X(x), Z(kerb(x))); c.lineTo(X(30), Z(-168)); c.closePath(); c.clip(); W.city(c, X, Z, u, -150, -168); c.restore();
    for (let x = -48; x < 30; x += 1.15) { const s = 0.5 * u; c.fillStyle = 'rgba(90,60,80,0.35)'; c.fillRect(X(x) - s + 2, Z(kerb(x)) - s * 0.5 + 4, s * 2.05, s); brush(c, r, [[X(x) - s, Z(kerb(x)) - s * 0.55], [X(x) + s, Z(kerb(x + 1)) - s * 0.55], [X(x) + s, Z(kerb(x + 1)) + s * 0.55], [X(x) - s, Z(kerb(x)) + s * 0.55]], x % 2 < 1 ? '#f4e2d6' : '#e2cede', 2, { j: 1.5, rim: 0.3, rimCol: '#6a5078' }); }
    // the wash runs a little over the margin rule, as it would
    for (let i = 0; i < 26; i++) brush(c, r, blob(r, X(-16), y0 + r() * h, (0.4 + r() * 0.9) * u, (0.8 + r() * 2.4) * u), ['#e8a85a', '#f2c46a', '#d98a70'][i % 3], 0.35);
  };

  /* ---------- Letter City ---------- */
  // (the whole city is worked out every time, in world units, and cut to the stretch asked for: zNear to zFar. So the
  // two sheets of canvas it falls on meet without a seam)
  W.city = function (c, X, Z, u, zNear = -168, zFar = -320) {
    const r = POPUP.rng(6047), R = PA_ROUTE, x0 = X(-49), x1 = X(30), y0 = Z(-320), y1 = Z(-150), w = x1 - x0, h = y1 - y0;
    c.save(); c.beginPath(); c.rect(x0, Z(zFar), w, Z(zNear) - Z(zFar)); c.clip();
    const g = c.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, 'rgba(214,190,226,0.92)'); g.addColorStop(0.5, 'rgba(190,196,236,0.92)'); g.addColorStop(1, 'rgba(206,178,214,0.92)');
    c.fillStyle = g; c.fillRect(x0, y0, w, h);
    // paving: rows of slabs, every one its own brushful
    const sw = 1.9 * u, sh = 1.25 * u; let row = 0;
    for (let y = y0; y < y1; y += sh, row++) for (let x = x0 - (row % 2 ? sw / 2 : 0); x < x1; x += sw) {
      const k = r(); c.fillStyle = k < 0.3 ? 'rgba(160,150,214,0.26)' : k < 0.55 ? 'rgba(255,236,240,0.34)' : k < 0.75 ? 'rgba(176,196,240,0.3)' : k < 0.82 ? 'rgba(240,180,190,0.36)' : 'rgba(255,255,255,0.1)';
      const j = () => (r() - 0.5) * 2.4; c.beginPath(); c.moveTo(x + 2 + j(), y + 2 + j()); c.lineTo(x + sw - 2 + j(), y + 2 + j()); c.lineTo(x + sw - 2 + j(), y + sh - 2 + j()); c.lineTo(x + 2 + j(), y + sh - 2 + j()); c.closePath(); c.fill(); c.strokeStyle = 'rgba(96,80,140,0.2)'; c.lineWidth = 1.4; c.stroke();
    }
    settle(c, r, x0, y0, w, h, 60, ['#ffffff', '#8f86c8', '#f2c8d8', '#9ab8e8']);
    const print = R.lines.filter(l => l.kind === 'print').map(l => ({ z: l.z, hd: l.hd })).sort((a, b) => b.z - a.z);
    // peach pavements at the feet of every line of print
    for (const l of print) { const p = []; for (let x = -50; x <= 31; x += 3) p.push([X(x), Z(l.z + l.hd + 2.6 + (r() - 0.5) * 0.5)]); for (let x = 31; x >= -50; x -= 3) p.push([X(x), Z(l.z - l.hd - 2.6 + (r() - 0.5) * 0.5)]); brush(c, r, p, '#f6c3a2', 1.1, { j: 5, rim: 0.7, rimCol: '#b8705a' }); for (let x = -49; x < 30; x += 1.4) { c.strokeStyle = 'rgba(168,96,80,0.22)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(x), Z(l.z + l.hd + 2.5)); c.lineTo(X(x + 0.1), Z(l.z - l.hd - 2.5)); c.stroke(); } }
    // a road down every street wide enough, with a dashed line, tyre marks and drains
    for (let i = 0; i + 1 < print.length; i++) {
      const a = print[i].z - print[i].hd - 2.6, b = print[i + 1].z + print[i + 1].hd + 2.6; if (a - b < 7) continue;
      const mid = (a + b) / 2, hw = Math.min(3.6, (a - b) / 2 - 1.4), p = [];
      for (let x = -50; x <= 31; x += 3) p.push([X(x), Z(mid + hw + (r() - 0.5) * 0.35)]); for (let x = 31; x >= -50; x -= 3) p.push([X(x), Z(mid - hw + (r() - 0.5) * 0.35)]);
      brush(c, r, p, '#7f7cb8', 1.15, { j: 5, rim: 0.8, rimCol: '#4a4688' });
      for (let k = 0; k < 40; k++) { const x = -50 + r() * 78, l = 3 + r() * 9; c.strokeStyle = k % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(50,40,100,0.12)'; c.lineWidth = 2 + r() * 7; c.beginPath(); c.moveTo(X(x), Z(mid + (r() - 0.5) * hw * 1.8)); c.lineTo(X(x + l), Z(mid + (r() - 0.5) * hw * 1.8)); c.stroke(); }
      c.fillStyle = 'rgba(255,248,222,0.92)'; for (let x = -49; x < 30; x += 3.2) c.fillRect(X(x) + (r() - 0.5) * 3, Z(mid) - 0.12 * u, 1.7 * u, 0.24 * u);
      for (const s of [-1, 1]) for (let x = -44 + r() * 8; x < 28; x += 11 + r() * 9) { const cx = X(x), cy = Z(mid + s * (hw - 0.45)); c.fillStyle = 'rgba(40,34,80,0.7)'; c.beginPath(); c.roundRect(cx - 0.55 * u, cy - 0.26 * u, 1.1 * u, 0.52 * u, 4); c.fill(); c.strokeStyle = 'rgba(190,184,230,0.8)'; c.lineWidth = 2; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(cx + k * 2.4, cy - 3); c.lineTo(cx + k * 2.4, cy + 3); c.stroke(); } }
    }
    // small round parks where the page breaks into a new paragraph: flower beds in a ring of path
    for (const [px, pz, pr] of [[-24, -245, 5.4], [21, -244, 5], [-26, -276, 5.6], [22, -278, 5.2], [3, -276, 4.2]]) {
      const cx = X(px), cy = Z(pz), R1 = pr * u; brush(c, r, blob(r, cx, cy, R1, R1 * 0.8, 20), '#fbe6c6', 1.8, { rimCol: '#a8705a' }); brush(c, r, blob(r, cx, cy, R1 * 0.74, R1 * 0.58, 18), '#f2b45a', 1.1, { rimCol: '#a8642c' }); brush(c, r, blob(r, cx, cy, R1 * 0.3, R1 * 0.24, 12), '#7ec6ea', 1.8, { rimCol: '#3a7ab0' });
      for (let k = 0; k < 90; k++) { const a = r() * TAU, d = 0.36 + r() * 0.34; flower(c, cx + Math.cos(a) * R1 * d, cy + Math.sin(a) * R1 * d * 0.78, 3 + r() * 1.6, ['#e2587a', '#ffffff', '#9a78e0', '#ff8a4a'][k % 4]); }
    }
    // chalk drawings on the paving, by whoever lives here
    c.lineCap = 'round'; c.lineJoin = 'round';
    const chalk = (pts, col, wd = 0.16) => { c.strokeStyle = col; c.lineWidth = wd * u; c.beginPath(); pts.forEach(([x, z], i) => i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z))); c.stroke(); };
    const ring = (x, z, q, n = 20) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * TAU) * q, z + Math.sin(i / n * TAU) * q]);
    for (const [x, z] of [[-8, -171], [9, -241], [-7, -306]]) { chalk(ring(x, z, 1.1), '#fff6a8'); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; chalk([[x + Math.cos(a) * 1.5, z + Math.sin(a) * 1.5], [x + Math.cos(a) * 2.1, z + Math.sin(a) * 2.1]], '#fff6a8'); } }
    for (const [x, z] of [[12, -171], [-11, -252]]) for (let k = 0; k < 6; k++) { const q = [[0, 0], [0, 1.1], [-0.55, 2.2], [0.55, 2.2], [0, 3.3], [0, 4.4]][k]; chalk([[x + q[0] - 0.5, z - q[1] - 0.5], [x + q[0] + 0.5, z - q[1] - 0.5], [x + q[0] + 0.5, z - q[1] + 0.5], [x + q[0] - 0.5, z - q[1] + 0.5], [x + q[0] - 0.5, z - q[1] - 0.5]], ['#ffffff', '#ffd0e0', '#bfe8ff'][k % 3], 0.12); }
    c.restore();
  };
  return W;
})();

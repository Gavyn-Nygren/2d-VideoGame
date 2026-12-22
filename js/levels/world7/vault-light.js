/* Pip & Bo - 7-3 Laser Vault: light that really travels. Rays go through the open tiles until a wall stops them, and a mirror
   sends them on.

   BEAMS.tile(x, y)                       is there something solid here (tiles '#' and '%')
   BEAMS.ray(x, y, dx, dy, max)           how far a ray gets before a wall (dx, dy of length 1)
   BEAMS.trace(x, y, dx, dy, max, mir)    { pts: [[x, y], ...], hit } with up to two bounces off mir; hit: it met the mirror's face
   BEAMS.fan(x, y, a, half, n, max, far, mir)  a lamp's cone: { o, a, half, max, d: [...], ref: [[x0, y0, x1, y1, x2, y2, x3, y3], ...] }
                                          ref are the pieces that a mirror throws on (corner order: mirror, mirror, far, far)
   BEAMS.lit(fan, x, y, k)                how brightly a fan lights the spot (0 .. 1); k = 'ref': only by way of the mirror
   A mirror: { on, x, y, nx, ny, half }: middle, which way its face looks, half its length. Its back stops light. */
'use strict';

const BEAMS = {
  tile(x, y) { const g = G.level.grid, r = g[Math.floor(y / T)], ch = r ? r[Math.floor(x / T)] : '#'; return ch === '#' || ch === '%' || ch === undefined; },
  ray(x, y, dx, dy, max) {
    let cx = Math.floor(x / T), cy = Math.floor(y / T); const g = G.level.grid, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, tx = dx ? T / Math.abs(dx) : 1e9, ty = dy ? T / Math.abs(dy) : 1e9; let nx = dx ? ((dx > 0 ? (cx + 1) * T : cx * T) - x) / dx : 1e9, ny = dy ? ((dy > 0 ? (cy + 1) * T : cy * T) - y) / dy : 1e9, d = 0;
    for (let i = 0; i < 90; i++) { const r = g[cy], ch = r ? r[cx] : '#'; if (ch === '#' || ch === '%' || ch === undefined) return Math.min(d, max); if (nx < ny) { d = nx; nx += tx; cx += sx; } else { d = ny; ny += ty; cy += sy; } if (d >= max) return max; } return max;
  },
  // where the ray meets the mirror: its distance, or -1. face: it comes from the front
  meet(x, y, dx, dy, m) { const dn = dx * m.nx + dy * m.ny; if (Math.abs(dn) < 0.02) return null; const d = ((m.x - x) * m.nx + (m.y - y) * m.ny) / dn; if (d <= 1) return null; const px = x + dx * d - m.x, py = y + dy * d - m.y; return Math.abs(-m.ny * px + m.nx * py) <= m.half ? { d, face: dn < 0 } : null; },
  trace(x, y, dx, dy, max, mir, bounces = 2) {
    const pts = [[x, y]]; let hit = false; for (let b = 0; b <= bounces; b++) { const w = this.ray(x, y, dx, dy, max), q = mir && mir.on && b < bounces ? this.meet(x, y, dx, dy, mir) : null; if (q && q.d < w) { x += dx * q.d; y += dy * q.d; pts.push([x, y]); if (!q.face) break; hit = true; const k = 2 * (dx * mir.nx + dy * mir.ny); dx -= k * mir.nx; dy -= k * mir.ny; max = Math.max(max - q.d, 620); mir = null; continue; } pts.push([x + dx * w, y + dy * w]); break; } return { pts, hit };
  },
  fan(x, y, a, half, n, max, far, mir) {
    const F = { x, y, a, half, max, far, d: [], ref: [] }; let was = null; for (let i = 0; i < n; i++) {
      const b = a - half + 2 * half * i / (n - 1), dx = Math.cos(b), dy = Math.sin(b), w = this.ray(x, y, dx, dy, max), q = mir && mir.on ? this.meet(x, y, dx, dy, mir) : null; if (q && q.d < w) { F.d.push(q.d); if (q.face) { const hx = x + dx * q.d, hy = y + dy * q.d, k = 2 * (dx * mir.nx + dy * mir.ny), rx = dx - k * mir.nx, ry = dy - k * mir.ny, f = this.ray(hx, hy, rx, ry, far), now = [hx, hy, hx + rx * f, hy + ry * f, f]; if (was) F.ref.push([was[0], was[1], now[0], now[1], now[2], now[3], was[2], was[3]]); was = now; F.dir = [rx, ry]; F.hx = hx; F.hy = hy; continue; } } else F.d.push(w); was = null; } return F;
  },
  inQuad(q, x, y) { let s = 0; for (let i = 0; i < 4; i++) { const x0 = q[i * 2], y0 = q[i * 2 + 1], x1 = q[(i * 2 + 2) % 8], y1 = q[(i * 2 + 3) % 8], c = (x1 - x0) * (y - y0) - (y1 - y0) * (x - x0); if (Math.abs(c) < 1e-6) continue; if (s && c > 0 !== s > 0) return false; s = c; } return true; },
  lit(F, x, y, only) {
    if (!F) return 0; if (only !== 'ref') { const dx = x - F.x, dy = y - F.y, l = Math.hypot(dx, dy); if (l < F.max + 8) { const da = Math.atan2(Math.sin(Math.atan2(dy, dx) - F.a), Math.cos(Math.atan2(dy, dx) - F.a)); if (Math.abs(da) <= F.half + 6 / (l + 6)) { const u = clamp((da + F.half) / (2 * F.half), 0, 1) * (F.d.length - 1), i = Math.floor(u); if (l < Math.max(F.d[i], F.d[Math.min(F.d.length - 1, i + 1)]) + 8) return clamp(1.25 - l / F.max, 0.25, 1); } } }
    for (const q of F.ref) if (this.inQuad(q, x, y)) return 1; return 0;
  },
  seg(px, py, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, u = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - x0 - dx * u, py - y0 - dy * u); },
  // does the stretch (x0, y0) - (x1, y1) cross the box
  box(x0, y0, x1, y1, r) { let a = 0, b = 1; const dx = x1 - x0, dy = y1 - y0; for (const [p, q] of [[-dx, x0 - r.x], [dx, r.x + r.w - x0], [-dy, y0 - r.y], [dy, r.y + r.h - y0]]) { if (Math.abs(p) < 1e-9) { if (q < 0) return false; } else { const t = q / p; if (p < 0) { if (t > b) return false; if (t > a) a = t; } else { if (t < a) return false; if (t < b) b = t; } } } return true; },
};

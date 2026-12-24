/* Pip & Bo - World 29: a street you race down, seen from just behind (Dec 2026, for 29-3 Runaway Rickshaw).

   STREET draws a paved street with bends, crests and house fronts on both sides, in real perspective: the ground is a
   painted picture laid down row by row, the fronts are painted pictures stood up column by column, and everything else
   (stalls, lanterns, gates, people) is a picture at its own distance. Paint only: the rules live in the level.

   Units: z runs along the street, x across it (0 = the middle, right is +), y up from the ground. About 1.2 px per unit
   where the rider is (V.back in front of the camera).

     road = { n, cv: [bend per piece], hy: [height per piece] }     one entry every STREET.SEG units
     STREET.view(road, z, x, o)      once a frame: where the camera is. z, x = the rider. o { back, camH, f, hor, roll }
         roll: the camera leans (radians). Every row moves sideways a little; never turn ctx for it: hundreds of strips
         that aren't level take a computer without a graphics chip three times as long
     STREET.at(z, x, y)              { X, Y, s, d } on the screen (s = px per unit there), or null when it is behind the lens
     STREET.draw({ place(z), sky(), items, each(item, q), rider: { z, draw() }, wet(), gap(z), thick })
         place(z)   { road, wall: [left, right], side, fog, veil } for that spot: pictures { w, h, mip }, colours of the verge and air
         items      sorted by z; each(item, q) paints one at q = STREET.at(item.z, item.x, 0), with q.clip = the crest that
                    hides its foot
     STREET.mips(cv, way)            a painted picture and its smaller copies: { w, h (its size in units), mip: these }
     STREET.put(sp, X, Y, s, clip, alpha)    an artSprite at scale s, cut off below the line `clip`
     STREET.rough = 2                broader strips, for a small picture (the menus) */
'use strict';

const STREET = {
  SEG: 40, N: 108, HALF: 560, WX: 470, rough: 1, V: { d: [], X: [], Y: [], s: [], z: [], clip: [], hd: 0 },
  num(a, z) { const f = clamp(z / this.SEG, 0, a.length - 1.001), i = Math.floor(f); return a[i] + (a[i + 1] - a[i]) * (f - i); },
  view(road, z, x, o = {}) {
    const V = this.V, S = this.SEG, back = o.back || 440, F = o.f || 520, cz = z - back, h = q => this.num(road.hy, q), h0 = (h(z - 90) + h(z) * 2 + h(z + 90)) / 4;
    const sl = (h(z + 260) - h(z - 60)) / 320, shift = sl * F * 0.72; Object.assign(V, { road, cz, x, F, back, cy: h0 + (o.camH || 330), hor: (o.hor || 128) + shift, n: 0, roll: o.roll || 0 });
    let q = 0, dir = 0, at = cz; const raw = V.raw || (V.raw = []); let i = 0, xb = null;
    for (let nz = Math.floor(cz / S) * S + S; i < this.N; nz += S, i++) { const len = nz - at; dir += this.num(road.cv, at) * len; const was = q; q += dir * len; if (xb === null && nz >= z) xb = was + (q - was) * (z - at) / len; at = nz; raw[i] = q; V.z[i] = nz; V.d[i] = nz - cz; }
    const lean = (xb || 0) / back; V.lean = lean; V.dir = dir; let low = 1e9;
    for (i = 0; i < this.N; i++) { const d = V.d[i], s = F / Math.max(8, d); V.s[i] = s; V.Y[i] = V.hor + (V.cy - h(V.z[i])) * s; V.X[i] = W / 2 + (raw[i] - lean * d - x) * s - V.roll * (V.Y[i] - H * 0.6); V.clip[i] = low; if (d > 60 && V.Y[i] < low) low = V.Y[i]; }
    return V;
  },
  at(z, x, y = 0) {
    const V = this.V, d = z - V.cz; if (d < 24) return null; const f = (z - V.z[0]) / this.SEG, i = clamp(Math.floor(f), 0, this.N - 2), u = f - i, s = V.F / d, raw = V.raw[i] + (V.raw[i + 1] - V.raw[i]) * u;
    const Y = V.hor + (V.cy - this.num(V.road.hy, z) - y) * s; return { X: W / 2 + (raw - V.lean * d + x - V.x) * s - V.roll * (Y - H * 0.6), Y, s, d, clip: i > 0 ? V.clip[i] : 1e9 };
  },

  /* ---------- pictures ---------- */
  // a picture and its smaller copies. Along the street a far piece is squeezed much more than across it, so the copies get
  // smaller along it (`way`: 'x' a wall, 'y' the ground) before they do the other way: that keeps far houses and stones sharp
  mips(cv, way) { const L = [cv]; [0, 0, 1, 0, 1, 0].forEach(both => { const a = L[L.length - 1], o = document.createElement('canvas'), hx = way === 'x' || both, hy = way === 'y' || both; o.width = Math.max(1, hx ? a.width >> 1 : a.width); o.height = Math.max(1, hy ? a.height >> 1 : a.height); const c = o.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, o.width, o.height); L.push(o); }); L.forEach(m => Pictures.still(m)); return L; },
  put(sp, X, Y, s, clip = 1e9, alpha = 1) {
    const q = _spriteScale * (sp.k || 1) / s, w = sp.width / q, h = sp.height / q, x = X - sp.px / q, y = Y - sp.py / q; if (x > W || x + w < 0 || y > H || y + h < 0 || w < 0.7) return; let sh = sp.height, dh = h;
    if (y + h > clip) { dh = clip - y; if (dh <= 0) return; sh = sp.height * dh / h; } const a = ctx.globalAlpha; if (alpha < 1) ctx.globalAlpha = a * alpha; ctx.drawImage(sp, 0, 0, sp.width, sh, x, y, w, dh); ctx.globalAlpha = a;
  },

  /* ---------- the picture ---------- */
  ground(o) {
    const V = this.V, HF = this.HALF;
    for (let i = this.N - 2; i >= 0; i--) {
      const y1 = V.Y[i], y2 = V.Y[i + 1]; if (V.d[i + 1] < 60 || y2 >= y1 - 0.05 || y2 > H) continue; const p = o.place(V.z[i]); if (!p.road) continue;
      if (p.side) { ctx.fillStyle = p.side; ctx.fillRect(0, y2, W, Math.min(H, y1) - y2 + 1); }
      const step = this.rough * (Loading.on ? 9 : 1), T0 = p.road, s1 = V.s[i], s2 = V.s[i + 1], x1 = V.X[i], x2 = V.X[i + 1];
      for (let y = y2; y < Math.min(y1, H); y += step) {
        const u = clamp((y + step / 2 - y2) / (y1 - y2), 0, 1), s = s2 + (s1 - s2) * u, X = x2 + (x1 - x2) * u, z = V.cz + V.F / s, dz = this.SEG / (y1 - y2) * step; const gap = o.gap && o.gap(z); const T1 = gap || T0;
        let m = 0, k = dz * T1.mip[0].height / T1.h; while (k > 1.6 && m < T1.mip.length - 1) { m++; k /= 2; } const cv = T1.mip[m], hh = cv.height, v = hh - (z % T1.h + T1.h) % T1.h / T1.h * hh; ctx.drawImage(cv, 0, clamp(v - k / 2, 0, hh - Math.max(0.4, k)), cv.width, Math.max(0.4, k), X - HF * s, y, HF * 2 * s, step + 0.6);
      }
    }
  },
  front(T0, side, i) {
    const V = this.V; if (V.d[i] < 62) return; const WX = this.WX * side, s1 = V.s[i], s2 = V.s[i + 1], a = V.X[i] + WX * s1, b = V.X[i + 1] + WX * s2, y1 = V.Y[i], y2 = V.Y[i + 1], clip = V.clip[i], w = a - b; if (Math.abs(w) < 0.4 || (w > 0) !== (side > 0)) return;
    const x0 = Math.max(0, Math.min(a, b)), x1 = Math.min(W, Math.max(a, b)); if (x1 <= x0) return; const step = 2 * this.rough * (Loading.on ? 9 : 1);
    for (let x = x0; x < x1; x += step) {
      const u = clamp((Math.min(x + step / 2, x1) - b) / w, 0, 1), s = s2 + (s1 - s2) * u, y = y2 + (y1 - y2) * u, d = V.F / s, z = V.cz + d, dz = d * d / V.F / this.WX * step; let m = 0, k = dz * T0.mip[0].width / T0.w; while (k > 1.7 && m < T0.mip.length - 1) { m++; k /= 2; }
      const cv = T0.mip[m], ww = cv.width; let tu = (z % T0.w + T0.w) % T0.w / T0.w * ww; if (side > 0) tu = ww - tu; const h = T0.h * s, top = y - h, dh = Math.min(h, clip - top); if (dh > 0) ctx.drawImage(cv, clamp(tu - k / 2, 0, ww - Math.max(0.4, k)), 0, Math.max(0.4, k), cv.height * dh / h, x, top, step + 0.6, dh);
    }
  },
  draw(o) { const fine = ctx.imageSmoothingQuality; ctx.imageSmoothingQuality = 'low'; try { this.all(o); } finally { ctx.imageSmoothingQuality = fine; } },   // (the strips come from copies of the right size already)
  all(o) {
    const V = this.V, items = o.items, thick = o.thick || 3300, fogAt = d => 1 - Math.exp(-Math.pow(d / thick, 2)); let was = fogAt(V.d[this.N - 2] * 1.25); o.sky(); Quill.bare(() => this.ground(o)); if (o.wet) o.wet();   // (hundreds of flat strips: the pen would hatch every one)
   
    let lo = 0, hi = items.length; const far = V.z[this.N - 2]; while (lo < hi) { const m = (lo + hi) >> 1; if (items[m].z <= far) lo = m + 1; else hi = m; } let k = lo - 1, rode = false;
    for (let i = this.N - 2; i >= 0; i--) {
      const z = V.z[i], p = o.place(z); if (i % 9 === 0 && p.fog) { const f = fogAt(V.d[i]), a = (was - f) / (1 - f); was = f; if (a > 0.008) Quill.bare(() => this.haze(p.fog, a, Math.min(V.Y[i], V.clip[i]), p.veil)); }
      if (p.wall) for (const s of [0, 1]) if (p.wall[s]) this.front(p.wall[s], s ? 1 : -1, i);
      if (!rode && o.rider.z >= z) { rode = true; while (k >= 0 && items[k].z >= o.rider.z) this.one(o, items[k--]); o.rider.draw(); }
      while (k >= 0 && items[k].z >= z) this.one(o, items[k--]);
    }
  },
  // air: what is further off than here fades a little; the sky above it hardly
  // (veil: how much of it there is in the sky over an open place, 0 to 1)
  haze(col, a, y, veil = 1) { const V = this.V, top = V.hor - 190, g = ctx.createLinearGradient(0, top, 0, V.hor + 10); g.addColorStop(0, Brush.a(col, 0)); g.addColorStop(0.9, Brush.a(col, a * veil)); g.addColorStop(1, Brush.a(col, a)); ctx.fillStyle = g; ctx.fillRect(0, top, W, y - top); },
  one(o, q) { const p = this.at(q.z, q.x || 0); if (p && p.d > 40) o.each(q, p); },
};

/* Pip & Bo - 20-1 Volcano Dragon: the ground the journey goes over (Dec 2026).

     VDK.land(Q)   the ground (Crag, js/crag.js) for vdCourse(): its outline and what grows on it. vd-land.js paints the rock
     VDK.pal(x)    the colours of the rock at x, for props that stand there or are hewn from it
   What lies behind is in vd-views.js, the lava in vd-lava.js, the things along the way in vd-props.js; vd-draw.js puts it all
   together. */
'use strict';

const VDK = {
  /* ---------- the ground ---------- */
  pal(x) { const t = VDL.place(x).t; return { col: t.col, deep: t.deep, stone: t.stone, rim: hexOf(qMix(t.stone, '#ffe9c4', 0.6)) }; },
  land(Q) {
    const X = VDX, F = Q.f, fl = (a, b, d = 0, s = 26) => { const L = []; let y = F(a); L.push([a, y + d]); for (let x = a; x < b;) { let n = Math.min(b, x + s); if (Math.abs(F(n) - F(x)) > s * 1.6) n = Math.min(b, x + 6); x = n; L.push([x, F(x) + d]); } return L; };
    const t = q => VDL.place(q.x).t, grass = cols => (c, z, R) => Brush.grass(c, -z, z, () => 2, z * 0.8, cols, R.int(1, 99)), stone = (c, z, R, q) => Brush.rock(c, 0, 4, z, { col: t(q).stone }, R.int(1, 30)), bloom = cols => (c, z, R) => Brush.flowers(c, -26, 26, () => 2, cols, R.int(1, 99), 11), fern = (c, z, R) => Brush.fern(c, 0, 3, z, { leaf: '#5f7f52' }, R.int(1, 60)), bush = leaf => (c, z, R) => Brush.bush(c, 0, 5, z, { leaf }, R.int(1, 60)), shard = (c, z, R) => { const col = R.pick(['#8fc4d8', '#a596cc', '#8fd0bd']); for (let i = R.int(1, 3); i >= 0; i--) VDL.crystal(c, R(-0.24, 0.24) * z, 5, z * (i ? R(0.45, 0.75) : 1), R(-0.45, 0.45), col, R.int(1, 99)); }, drip = (c, z, R, q) => VDL.drip(c, z, R, t(q));
    // the bed of the river: deeper where it runs in over a pool
    const bank = (a, b) => fl(a, b, 54, 40).map(([x, y]) => { const r = Q.ramps.find(q => x > q[1] - 110 && x < q[1] + 150); if (!r) return [x, y]; const e = r[1] + 8, u = clamp((x - e + 118) / 118, 0, 1), z = u * u * (3 - 2 * u); return [x, x < e ? y + (F(e) + 94 - y) * z : y + 40 * (1 - clamp((x - r[1] - 40) / 110, 0, 1))]; }), roof = [[10430, 560], [10446, 900], [10462, 1180], [10470, 1420]]; for (let x = 10476; x <= 11930; x += 60) roof.push([x, x < 10560 ? 1594 : 1412 - 36 * Math.sin((x - 10560) / 1370 * 3.14) + 20 * Math.sin(x * 0.019) + 150 * Math.pow(clamp((10740 - x) / 180, 0, 1), 1.4) + (x > 11640 ? (x - 11640) * 0.5 : 0)]); roof.push([11962, 1490], [11996, 1400], [12016, 1250], [12050, 1090], [12074, 860], [12110, 600]);
    const T0 = X.g1 + 190, mouth = F(X.g1 + 100) - 300, tube = [[X.g1 + 34, mouth - 760], [X.g1 + 52, mouth - 520], [X.g1 + 74, mouth - 330], [X.g1 + 98, mouth - 170], [X.g1 + 134, mouth - 56]]; for (let x = T0; x <= X.g2 + 40; x += 90) { const sm = (F(x - 170) + F(x) + F(x + 170)) / 3; tube.push([x, sm - 262 + 24 * Math.sin(x * 0.006) - (Math.abs(x - X.g2) < 100 ? 30 : 0)]); }
    return VDL.dress(Crag.make({
      key: 'vdLand', floors: [fl(-800, 11656), [...bank(11650, X.lip), ...fl(X.lip + 1, 38150)]], roofs: [roof, tube], seed: 4, wob: 2.4, zoom: 1.05, step: 20,
      grow: [
        { every: 90, up: 0.7, box: 2, s: [9, 17], to: 1600, paint: grass(['#4c6b32', '#86a04c', '#b9c47c']) }, { every: 170, up: 0.6, box: 4, s: [10, 18], from: -700, to: 1500, paint: bloom(['#f0e6cc', '#d8a83e', '#c8705c', '#8d86b8']) },
        { every: 170, up: 0.6, box: 1.6, s: [12, 30], from: 1500, to: 5500, paint: stone }, { every: 320, up: 0.6, box: 1.8, s: [22, 38], from: 1660, to: 2700, paint: bush('#8a7c48') }, { every: 150, up: 0.6, box: 1.6, s: [10, 24], from: 5620, to: 7420, paint: stone },
        { every: 120, up: 0.7, box: 2, s: [9, 17], from: 7430, to: 10450, paint: grass(['#41603f', '#7f9a58', '#b4c08a']) }, { every: 230, up: 0.7, box: 1.6, s: [24, 46], from: 7430, to: 10300, paint: fern }, { every: 340, up: 0.7, box: 1.8, s: [20, 34], from: 7430, to: 10300, paint: bush('#5f7f52') },
        { every: 74, up: -0.6, box: 1.4, s: [26, 82], from: 10520, to: 11900, paint: drip }, { every: 78, up: -0.7, box: 1.4, s: [22, 74], from: 19730, to: 27270, paint: (c, z, R, q) => (R() < 0.75 ? shard(c, z, R) : drip(c, z, R, q)) },
        { every: 100, up: 0.7, box: 2, s: [9, 17], from: 35960, paint: grass(['#3f6040', '#76935a', '#a9b67e']) }, { every: 180, up: 0.7, box: 4, s: [10, 18], from: 35960, paint: bloom(['#f0e6cc', '#d8a83e', '#c8705c']) },
      ],
    }), F);
  },
};

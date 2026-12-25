/* Pip & Bo - Level previews for World 37 Medieval Tournament. Each level's preview sits between its own
   BEGIN/END lines and is painted with that level's own art (TOURNEY.realm, joust, siege, lists). Pip and Bo wear each
   level's outfit. */
'use strict';

// On the menu a card's pictures are painted a few in each frame. Until all pictures of a moment are there, the card stands still
// and shows its last whole picture (first of all a turning horseshoe on dark oak), never two riders without a horse.
// (The same as pw27Whole of World 27.)
const pw37Whole = (name, spec) => {
  const draw = spec.draw, loop = spec.loop, mod = t => ((t % loop) + loop) % loop;
  definePreview(name, Object.assign(spec, { draw(v, t) {
    const c = v.ctx, cv = c.canvas, now = performance.now();
    if (!PV.paced || !cv.dataset || !/^level:/.test(cv.dataset.pv || '')) return draw(v, t);
    const h = v.pw37 && v.pw37.name === name ? v.pw37 : (v.pw37 = { name, lag: 0, at: -1, last: null, from: now, tries: 0 });
    if (h.at >= 0) h.lag = mod(t - h.at); // (the clock stood still at h.at)
    // (every waiting card has its turn in each frame, a longer one each time: where drawing alone takes these 5 ms, nothing would ever be painted)
    if (h.at >= 0 || !h.last) PV.until = Math.max(PV.until, now + 5 + Math.min(40, h.tries));
    const u = v.t = mod(t - h.lag), was = PV.busy; PV.busy = false; draw(v, u); const missing = PV.busy; PV.busy = was || missing;
    if (!missing) {
      h.at = -1; h.tries = 0; if (now - h.from > loop * 1000) { h.last = null; return; } // (once round without a gap: no copies any more)
      if (!h.last) h.last = document.createElement('canvas');
      if (h.last.width !== cv.width || h.last.height !== cv.height) { h.last.width = cv.width; h.last.height = cv.height; }
      const q = h.last.getContext('2d'); q.clearRect(0, 0, cv.width, cv.height); q.drawImage(cv, 0, 0); return;
    }
    h.at = u; h.from = now; h.tries++; c.save(); c.globalAlpha = 1;
    if (h.last) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(h.last, 0, 0, cv.width, cv.height); }
    else {
      const g = c.createLinearGradient(0, 0, 0, v.H); g.addColorStop(0, '#5a4636'); g.addColorStop(1, '#33271f'); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
      PV.paced = false; v.pic('tjshoe', [-20, -20, 20, 20], q => TOURNEY.joust.props.shoe(q), v.W / 2, v.H / 2, 1.3, { rot: now / 900 }); PV.paced = true;
    }
    c.restore();
  } }));
};

// ----- BEGIN 37-1 Runaway Royal Carriage -----
// Sunset over the gorge: the golden coach gallops along the bridge, Bo's pillow sends a bandit flying, the bridge ends, and the whole train sails across.
{
  const kept = wipeable({}), pic = (v, key, x, y, w, h, paint) => { let q = kept[key]; if (!q && PV.paced && performance.now() > PV.until) { PV.busy = true; return; } if (!q) { q = kept[key] = document.createElement('canvas'); const s = Math.min(2.4, 1400 / w); q.width = Math.ceil(w * s); q.height = Math.ceil(h * s); const g = q.getContext('2d'); g.scale(s, s); paint(g); } v.ctx.drawImage(q, x, y, w, h); };
  pw37Whole('Runaway Royal Carriage', {
    blurb: 'The King\'s golden coach has bolted! One drives the wild horses, one fights bandits on the roof, from the market to a bridge that falls apart.',
    loop: 4.6, still: 2.75,
    draw(v, t) {
      const c = v.ctx, M = TOURNEY.realm, Q = TOURNEY.ride, k = 0.41, u = v.phase(t, 4.6) * 4.6, put = (key, x, y, b, fn, rot = 0, s = k) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); pic(v, key, b[0], b[1], b[2] - b[0], b[3] - b[1], q => { q.translate(-b[0], -b[1]); fn(q); }); c.restore(); };
      const d = u * 330, A0 = 1010, B0 = 1330, by = 138, S = M.scenes[3]; // world px: d = how far the coach has come
      pic(v, 'sky', 0, 0, v.W, v.H, q => { q.scale(0.34, 0.34); q.translate(40, -10); S.sky(q); }); for (let n = 0; n < 2; n++) put('far', n * 1600 * 0.3 - d * 0.02 - 60, -22, [0, 100, 1600, 700], q => S.far.paint(q, 0, 1600), 0, 0.3); put('mid', -d * 0.1 - 20, -48, [0, 60, 1560, 800], q => S.mid.paint(q, 0, 1560), 0, 0.36);
      const sx = x => (x - d + 120) * k; // world to picture
      for (let i = 0; i < 7; i++) { const x = i * 170 - 180 + 1; if (x + 170 > A0 + 10) break; const fell = Math.max(0, (d - 250 - x - 170) / 330), y = by + 200 * fell * fell; if (y > 230) continue; if (i % 2 === 0) put('pier', sx(x), by + 8, [-90, 10, 90, 430], q => M.props.pier(q)); put('span' + (i === 6 ? 'e' : ''), sx(x), y, [-26, -60, 196, 60], q => { for (const z of [0, 85]) { q.save(); q.translate(z, 0); M.props.rail(q); q.restore(); } M.road(q, 0, 170, () => 0, 3); }, fell * 0.6 * (i % 2 ? 1 : -1)); }
      put('end', sx(A0), by, [-40, -30, 60, 40], q => M.props.end(q, 1)); put('bank', sx(B0), by, [0, -210, 1300, 330], q => { M.back(q, 0, 1300, () => 0, 4, 20); M.road(q, 0, 1300, () => 0, 4); });
      const lift = x => { const q = (x - A0 + 30) / (B0 - A0 + 60); return q > 0 && q < 1 ? 4 * q * (1 - q) * 150 : 0; }, y = r => by - lift(d + r) * k, gal = t * 14, ang = (a, b) => Math.atan2(y(b) - y(a), (b - a) * k), px = r => sx(d + r);
      // the bandit: he lands, the pillow lands on him
      const hit = 1.25, nick = u < hit ? [Math.min(56, 56 + (0.5 - u) * 200), 146 + Math.max(0, 0.5 - u) * 420] : [56 + (u - hit) * 330, 146 + (u - hit) * 420 - (u - hit) * (u - hit) * 640], cy = (y(-66) + y(70)) / 2;
      for (const [r, ph] of [[215, 2.1], [335, 0]]) for (const far of [1, 0]) Q.horse(px(r + far * 20), y(r + far * 20) - far * 3 + 1, { ph: gal + ph + far * 0.7, pose: lift(d + r) > 5 ? 'jump' : 'gallop', air: Math.min(1, lift(d + r) / 60), rot: ang(r - 14, r + 14) * 0.75, s: k, coat: [['#f0e8dc', '#8a4f2c'], ['#b8763e', '#3c2c2c']][r < 300 ? 1 : 0][far], mane: [['#c9b8a0', '#2a1712'], ['#f0e2c0', '#141014']][r < 300 ? 1 : 0][far], tack: '#a8262e', plume: '#e2a838', t }, c);
      c.save(); c.translate(px(0), cy); c.rotate(ang(-66, 70)); c.scale(k, k); c.fillStyle = '#3a1830'; c.fillRect(-24, -134, 48, 52); Q.king(0, -84, { pose: 'window', mood: 'scared', t, s: 1.12 }, c); pic(v, 'shell', -112, -156, 258, 164, q => { q.translate(112, 156); Q.coach.shell(q); }); for (const [x, r] of [[-66, 34], [70, 28]]) { c.save(); c.translate(x, -r + 2); c.rotate(d / r); pic(v, 'w' + r, -r - 3, -r - 3, r * 2 + 6, r * 2 + 6, q => { q.translate(r + 3, r + 3); Q.coach.wheel(q, r); }); c.restore(); }
      if (u < 2.5) Q.rogue(nick[0], -nick[1], { kind: 'nick', pose: u < 0.5 ? 'fly' : u < hit ? 'run' : 'fly', face: -1, t, s: 1.25, rot: u > hit ? (u - hit) * 8 : 0 }, c);
      const sw = u > 1.05 && u < 1.5 ? v.seg(u, 1.05, 1.32) : -1, up = lift(d) > 20; v.hero(0, 114, -84, { s: 1.32, face: 1, mood: up ? 'wow' : 'grit', arms: up ? 'up' : 'fwd', shadow: false }); v.hero(1, 6, -146, { s: 1.32, face: 1, mood: up ? 'wow' : 'grit', arms: up ? 'up' : 'fwd', shadow: false, rot: sw >= 0 ? sw * 0.3 : 0 });
      c.save(); const a = sw >= 0 ? -1.6 + sw * 2.6 : 0.3; c.translate(6 + (sw >= 0 ? Math.sin(a + 0.6) * 36 + 10 : 26), -146 - (sw >= 0 ? 32 + Math.cos(a + 0.6) * 28 : 24)); c.rotate(a); if (!up) pic(v, 'pil', -26, -20, 52, 40, q => { q.translate(26, 20); M.props.pillow(q); }); c.restore(); if (u > hit && u < hit + 0.5) { const q = (u - hit) / 0.5; for (let i = 0; i < 12; i++) { const w = i * 0.52; c.fillStyle = 'rgba(255,255,255,' + (1 - q).toFixed(2) + ')'; c.beginPath(); c.ellipse(60 + Math.cos(w) * q * 70, -176 + Math.sin(w) * q * 50, 6, 2.6, w, 0, 7); c.fill(); } } c.restore();
      c.strokeStyle = '#5a2020'; c.lineWidth = 0.9; for (const r of [215, 335]) { c.beginPath(); c.moveTo(px(132), y(120) - 104 * k); c.quadraticCurveTo((px(132) + px(r + 74)) / 2, (y(120) + y(r)) / 2 - 86 * k, px(r + 74), y(r + 60) - 88 * k); c.stroke(); }
      if (u > hit && u < hit + 0.6) v.label('POOF!', px(70), by - 190 * k - (u - hit) * 14, 12, '#ffffff'); if (u > 2.3 && u < 3.2) v.label('FLY!', 160, 30, 17, '#ffe9a0');
      const m = v.seg(u, 4.38, 4.6) + (1 - v.seg(u, 0, 0.2)); if (m > 0) { c.fillStyle = 'rgba(40,14,36,' + Math.min(1, m).toFixed(2) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 37-1 Runaway Royal Carriage -----

// ----- BEGIN 37-2 Tandem Joust Run -----
// The night lists: two horses at full gallop, the long lance finds the black shield, and out of the armour fly two small bandits.
{
  pw37Whole('Tandem Joust Run', {
    blurb: 'The knight overslept, so two squires ride for him! One drives the horse, one aims the lance, all the way to a joust with the Black Knight.',
    loop: 4.6, still: 1.5,
    draw(v, t) {
      const c = v.ctx, J = TOURNEY.joust, Q = TOURNEY.ride, k = 0.4, u = v.phase(t, 4.6) * 4.6, hit = 1.72, gy = 146, after = Math.max(0, u - hit), d = (u < hit ? u : hit + v.ease.out(Math.min(1, after / 1.4)) * 0.8) * 300, S = J.scenes[4], flat = () => 0;
      v.pic('tj4sky', [0, 0, 960, 540], q => S.sky(q), 0, -20, 0.36); for (const n of [0, 1]) { v.pic('tj4far', [0, 0, S.far.len, 760], q => S.far.paint(q, 0, S.far.len), n * S.far.len * 0.36 - d * 0.03 - 90, -34, 0.36); }
      for (let i = -1; i < 4; i++) { const x = i * 300 * 0.38 - (d * 0.14) % (300 * 0.38); v.pic('tj4mid' + (((i + Math.floor(d * 0.14 / 114)) % 2) + 2) % 2, [0, 0, 300, 700], q => S.mid.paint(q, 0, 300), x, -44, 0.38); }
      const e = Math.sin(t * (after > 0 ? 12 : 6)) > 0 ? 1 : 0; for (let i = 0; i < 3; i++) v.pic('tj4cr' + e, [0, -170, 304, 24], q => J.crowd(q, 304, 4, 3, e), i * 121 - (d * 0.14) % 121, gy - 14 - e * 1.6 - (after > 0 ? Math.abs(Math.sin(t * 12 + i)) * 4 : 0), k);
      for (let i = 0; i < 4; i++) { const x = i * 320 * k - (d * k) % (320 * k); v.pic('tj4back', [0, -150, 321, 60], q => J.back(q, 0, 320, flat, 4), x, gy, k); v.pic('tj4road', [0, -60, 321, 300], q => J.road(q, 0, 320, flat, 4), x, gy, k); }
      const run = t * 15, mx = 92 + Math.min(u, hit) * 8, rel = u < hit ? 260 - u * 88 : 260 - hit * 88 - after * 170, rear = after > 1.1, horse = (x, o) => v.game(() => Q.horse(x, 0, o, c));
      const bx = mx + rel; if (bx > -80) { c.save(); c.translate(bx, gy + 1); c.scale(0.5, 0.5); v.game(() => J.black(0, 0, { s: 1, face: -1, ph: run + 1, t, arm: after > 0 ? 'none' : 'lance', aim: 0.04, sh: after > 0 ? null : 0, helm: after > 0 ? 0 : 1 }, c)); c.restore(); }
      c.save(); c.translate(mx, gy + 1); c.scale(0.5, 0.5); horse(0, { s: 1, ph: run, pose: rear ? 'rear' : 'gallop', t, coat: '#a9764a', mane: '#dccba6', sock: '#e6dcc4', blaze: '#e6dcc4', cloth: ['#b5593c', '#3f5f86'], rein: '#5c3626', mood: 'wild' }); c.restore();
      const bob = Math.sin(run) * 1.2, up = rear ? -14 : 0, back = rear ? -8 : 0;
      c.save(); c.translate(mx - 2 + back, gy - 40 + bob + up); c.scale(0.5, 0.5); v.game(() => J.lance(0, 0, rear ? 0.6 : after > 0 ? 0.14 : 0.1 - u * 0.03, after > 0 ? 130 : 178, { back: 40, bend: Math.sin(run) * 3, rings: 7, t }, c)); c.restore();
      v.hero(1, mx - 9 + back, gy - 31 + bob + up * 0.6, { s: 0.6, face: 1, pose: 'sit', mood: after > 0 ? 'joy' : 'grit', shadow: false, rot: rear ? -0.4 : 0 }); v.hero(0, mx + 7 + back, gy - 31 + bob + up, { s: 0.6, face: 1, pose: 'sit', mood: after > 0 ? 'joy' : 'grit', shadow: false, rot: rear ? -0.4 : 0 });
      for (let i = 0; i < 4; i++) { const x = i * 320 * k - (d * k) % (320 * k); v.pic('tj4tilt', [0, -62, 321, 6], q => J.props.tilt(q), x, gy + 6, k); }
      if (after > 0) { // the armour comes apart, and look who was in it
        const X = mx + 104, Y = gy - 62; for (let i = 0; i < 22; i++) { const a = i * 2.4, s = 60 + (i * 37) % 90, x = X + Math.cos(a) * s * after, y = Y + Math.sin(a) * s * after - 40 * after + 130 * after * after; if (y > gy + 4) continue; c.save(); c.translate(x, y); c.rotate(after * 9 + i); v.pic('tjsplint' + i % 2, [-24, -9, 24, 9], q => J.props.splint(q, i % 2), 0, 0, 0.3); c.restore(); }
        for (const q of [0, 1]) { const x = X + 6 + after * (34 + q * 26), y = Y + 14 - after * (108 + q * 34) + after * after * 92; if (y < gy - 2 || after < 0.4) { c.save(); c.translate(x, y); c.rotate(after * (q ? 7 : -6)); c.scale(0.56, 0.56); v.game(() => Q.rogue(0, 22, { kind: q ? 'nick' : 'slim', pose: 'fly', t }, c)); c.restore(); } else { c.save(); c.translate(X + 72 + q * 30, gy + 2); c.scale(0.56, 0.56); v.game(() => Q.rogue(0, 0, { kind: q ? 'nick' : 'slim', pose: 'stun', t, face: -1 }, c)); c.restore(); } }
        if (after < 0.35) { v.glow(X, Y, 60 * (1 - after * 2), '#fff0b0', 0.9 * (1 - after / 0.35)); } if (after < 1.3) v.label('CRAAACK!', X - 6, 40 - after * 6, 20, '#ffe9a0');
      }
      const m = v.seg(u, 4.38, 4.6) + (1 - v.seg(u, 0, 0.2)); if (m > 0) { c.fillStyle = 'rgba(16,8,30,' + Math.min(1, m).toFixed(2) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 37-2 Tandem Joust Run -----

// ----- BEGIN 37-3 Siege Tower Push -----
// The runaway tower takes the broken bridge at full speed, sails over the moat in the moonlight, and thumps down in the mud.
{
  const kept = wipeable({}), pic = (v, key, x, y, w, h, paint) => { let q = kept[key]; if (!q && PV.paced && performance.now() > PV.until) { PV.busy = true; return; } if (!q) { q = kept[key] = document.createElement('canvas'); const s = Math.min(2.4, 1400 / w); q.width = Math.ceil(w * s); q.height = Math.ceil(h * s); const g = q.getContext('2d'); g.scale(s, s); paint(g); } v.ctx.drawImage(q, x, y, w, h); };
  pw37Whole('Siege Tower Push', {
    blurb: 'Roll a siege tower to the castle through one wild night. One fights on its decks, one pushes, and downhill it goes by itself!',
    loop: 4.4, still: 1.75,
    draw(v, t) {
      const c = v.ctx, V = TOURNEY.siege, A = TOURNEY.art, D = [0, 86, 168, 250], k = 0.36, u = v.phase(t, 4.4) * 4.4, fly = v.seg(u, 1.1, 2.7), land = v.seg(u, 2.7, 3), roll = v.seg(u, 0, 1.1), out = v.seg(u, 3.2, 4.4);
      const cam = v.ease.inOut(v.seg(u, 0.6, 3)) * 74 + out * 60, put = (key, x, y, b, fn, s = k, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); pic(v, key, b[0], b[1], b[2] - b[0], b[3] - b[1], q => { q.translate(-b[0], -b[1]); fn(q); }); c.restore(); };
      pic(v, 'sky', 0, 0, v.W, v.H, q => { q.scale(0.36, 0.36); q.translate(-60, -40); V.sky(q, 2); }); put('keep', 232 - cam * 0.12, 132, [-210, -300, 210, 12], q => A.keep(q, 0, 0, 1, { col: '#3a4468', seed: 9 }), 0.4);
      put('mid', -cam * 0.4 - 1010, -36, [2700, 250, 4100, 640], q => V.mid(q, 2700, 4100), k);
      // the moat, the broken bridge, the mud
      c.save(); c.translate(-cam, 0); const lip = 112, by = 142; put('pool', lip - 30, 160 + Math.sin(t * 2) * 0.6, [0, -4, 620, 60], q => V.pool(q, 620));
      put('bankl', lip, 120, [-300, -80, 60, 330], q => { V.road(q, -300, 0, x => 0.334 * Math.max(0, -x) * 0.9, () => [2, 2, 0]); V.bank(q, 1); V.ramp(q); });
      put('bankr', 236, by, [-60, -60, 620, 330], q => { q.save(); q.beginPath(); q.rect(0, -60, 620, 400); q.clip(); V.road(q, 0, 620, () => 0, () => [2, 2, 0]); V.mud(q, 0, 620, () => 0, -60, 760); q.restore(); V.bank(q, -1); });
      // the tower
      const x = u < 1.1 ? -40 + roll * 128 : 88 + fly * 192 + out * 26, ground = 120 + Math.max(0, lip - x) * 0.3, y = u < 1.1 ? ground - 2 : fly < 1 ? 118 + (by - 118) * fly - Math.sin(fly * Math.PI) * 24 : by, rot = u < 1.1 ? 0.2 - roll * 0.42 : fly < 1 ? -0.22 + fly * 0.4 : 0.18 * (1 - land) - 0.02;
      // the stone that chases them
      const gx = -130 + u * 78, gy = gx < lip ? 100 + Math.max(0, lip - gx) * 0.3 : 100 + Math.pow((gx - lip) * 0.13, 2) * 1.2; if (gy < 230) put('giant', gx, gy, [-88, -88, 88, 88], q => V.things.stone(q, 80, 11), 0.32, u * 3.4);
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(0.82, 0.82); const T = V.tower, P = (key, X, Y, b, fn, r = 0) => put(key, X * k, Y * k, b, fn, k, r);
      P('back', 0, 0, [-90, -312, 90, 4], q => { T.back(q, D); for (const z of [1, 2, 3]) { q.save(); q.translate(0, -D[z]); T.deck(q, 66); q.restore(); } for (const [X, h, Y] of [[-46, 52, 30], [46, 82, 86], [-46, 82, 86], [46, 82, 168], [-46, 82, 168]]) { q.save(); q.translate(X, -Y); T.ladder(q, h); q.restore(); } A.glow(q, -20, -130, 70, '#ffb45c', 0.8); A.glow(q, 26, -212, 60, '#ffb45c', 0.7); });
      P('ram', 34, -106, [-62, -14, 74, 16], q => T.ram(q));
      v.hero(0, 0, -D[3] * k, { s: 0.52, face: 1, mood: 'wow', arms: 'up', air: fly > 0 && fly < 1 }); P('front', 0, 0, [-90, -316, 90, 4], q => { T.front(q, D); for (let i = 0; i < 6; i++) { q.save(); q.translate(74, -62 - i * 44); T.hide(q, i); q.restore(); } }); for (const X of [-46, 46]) P('wheel', X, -22, [-26, -26, 26, 26], q => V.wheelPic(q, 0, 0, 23, '#7a5034'), u * 9);
      P('bar', -84, 0, [-18, -66, 42, 2], q => T.bar(q)); P('roof', -64, -304, [-10, -46, 186, 40], q => T.roof(q), -1.72 + Math.sin(t * 6) * 0.03); c.save(); c.scale(k, k); A.flagCloth(-62, -360, 66, 40, '#a5443c', '#ddcfae', t * 2, c, 'star'); c.fillStyle = '#5a3a26'; c.fillRect(-66, -366, 4, 62); c.restore();
      v.hero(1, -116 * k, fly > 0 && fly < 1 ? -9 : 0, { s: 0.52, face: 1, mood: 'grit', rot: fly > 0 && fly < 1 ? -1 : 0.2 }); c.restore();
      if (land > 0 && u < 3.7) { const q = v.seg(u, 2.7, 3.7); c.fillStyle = 'rgba(122,96,78,' + (1 - q).toFixed(2) + ')'; for (let i = 0; i < 16; i++) { const a = -0.3 - i * 0.17; v.circle(x + Math.cos(a) * q * 62, by - 2 + Math.sin(a) * q * 44 + q * q * 40, 3.4 * (1 - q * 0.6)); c.fill(); } }
      if (fly > 0.02 && fly < 0.8) v.label('FLY!', x - 34, y - 84, 14, '#ffe9a0'); c.restore();
      const m = v.seg(u, 4.2, 4.4) + (1 - v.seg(u, 0, 0.2)); if (m > 0) { c.fillStyle = 'rgba(8,12,28,' + Math.min(1, m).toFixed(2) + ')'; c.fillRect(0, 0, v.W, v.H); }
    },
  });
}
// ----- END 37-3 Siege Tower Push -----

// ----- BEGIN 37-4 Grand Joust -----
// The final in the summer yard: the picture is split, the halves become one, the lances splinter, and Bo flies into the hay.
{
  pw37Whole('Grand Joust', {
    blurb: 'The final: Pip against Bo! Aim your lance where the shield is not, and send the other one flying. Every round is in a new place.',
    loop: 5, still: 1.86,
    draw(v, t) {
      const c = v.ctx, T = TOURNEY.lists, J = TOURNEY.joust, Q = TOURNEY.ride, A = TOURNEY.art, P = T.places[0], k = 0.4, u = v.phase(t, 5) * 5, hit = 1.8, after = Math.max(0, u - hit), gy = 158, fy = gy - 13, near = v.seg(u, 0.5, 1.25), slow = u < 1.3 ? u : 1.3 + (Math.min(u, hit) - 1.3) * 0.55, run = t * 15, wild = after > 0 ? 1 : 0;
      const box = { back: [0, -190, 321, 440], ground: [0, 418, 321, 640], rail: [0, 360, 321, 470] }, loop = (n, cam) => { for (let i = Math.floor(cam / 320); i * 320 * k < cam * k + v.W; i++) { const j = ((i % 6) + 6) % 6, b = box[n]; v.pic('tl' + n + j, b, q => { q.save(); q.beginPath(); q.rect(0, b[1], 321, b[3] - b[1]); q.clip(); q.translate(-j * 320, 0); P[n](q, j * 320, j * 320 + 320); q.restore(); }, (i * 320 - cam) * k, gy - T.NEAR * k, k); } };
      const COAT = [{ coat: '#a8693c', mane: '#43261c', sock: '#efe2c8', blaze: '#efe2c8', cloth: ['#c8622e', '#ecc878'], plume: '#c8622e', rein: '#6d3a24' }, { coat: '#dfdeda', mane: '#76809a', sock: '#bcc2cc', cloth: ['#3d659f', '#dbe3ea'], plume: '#3d659f', rein: '#2c3c5c' }];
      const rider = (id, x, o) => { const y = id ? fy : gy, dir = id ? -1 : 1, rear = o.rear, bob = Math.sin(run + id) * 1.1; c.save(); c.fillStyle = 'rgba(10,8,24,0.3)'; c.beginPath(); c.ellipse(x, y + 1.5, 30, 3.6, 0, 0, 7); c.fill(); c.translate(x, y); c.scale(dir * k, k); v.game(() => Q.horse(0, 0, Object.assign({ s: 1.3, ph: run + id, pose: rear ? 'rear' : 'gallop', t, mood: 'wild' }, COAT[id]), c)); if (!o.gone) v.game(() => J.lance(rear ? -18 : 16, rear ? -162 : -128, o.aim, o.broke ? 96 : 250, { back: 62, t, cols: [T.COL[id].a, T.COL[id].b, id ? '#eaf2ff' : '#fff4dc'], bend: Math.sin(run) * 2 }, c)); c.restore();
        if (o.gone) return; v.hero(id, x + dir * (rear ? -14 : 0), y - (rear ? 58 : 41.6) + bob, { s: 0.8, face: dir, pose: 'sit', mood: o.mood, shadow: false, rot: rear ? -0.5 : 0 }); c.save(); c.translate(x + dir * (rear ? 0 : 13), y - (rear ? 74 : 0) - (o.up ? 68 : 46) + (rear ? 46 : 0) + bob); c.scale(dir, 1); v.pic('tlsh' + id, [-38, -40, 38, 46], q => T.shield(q, id, 0), 0, 0, 0.34); c.restore(); };
      const scene = (cam, x0, x1) => {
        v.pic('tlsky', [-90, -60, 1050, 620], q => P.sky(q), 0, -20, 0.36); for (const n of ['far', 'mid']) { const L = P[n], w = L.len * 0.38, X = (cam * L.p * 0.38) % w; for (let i = -1; i < 3; i++) if (i * w - X < v.W && (i + 1) * w - X > 0) { v.pic('tl' + n, [0, -160, L.len, 600], q => L.paint(q, 0, L.len), i * w - X, gy - T.NEAR * 0.38, 0.38); } }
        const e = Math.sin(t * (wild ? 12 : 6)) > 0 ? 1 : 0; for (let i = Math.floor(cam * P.mid.p / 320); (i * 320 - cam * P.mid.p) * 0.38 < v.W; i++) v.pic('tlcr' + e, [0, -170, 322, 24], q => J.crowd(q, 320, 4, 3, e), (i * 320 - cam * P.mid.p) * 0.38, gy - 6 - (wild ? Math.abs(Math.sin(t * 11 + i)) * 4 : 1), 0.38);
        loop('back', cam); loop('ground', cam); if (after > 0) wagon(cam, 0); if (x1 !== null) rider(1, x1, { aim: after > 0 ? 0.5 : 0.1, mood: after > 0 ? 'happy' : 'grit', gone: after > 0 }); loop('rail', cam); if (after > 0) wagon(cam, 1); if (x0 !== null) rider(0, x0, { aim: after > 0 ? (rears ? 0.9 : 0.4) : 0.16, mood: after > 0 ? 'joy' : 'grit', broke: after > 0, rear: rears });
      };
      const rears = after > 1.5, sep = v.lerp(238, 112, near) - (slow > 1.25 ? (slow - 1.25) * 24 : 0), d = after > 0 ? v.ease.out(Math.min(1, after / 1.5)) * 70 : 0, camB = 700 + u * 60, off = v.lerp(900, 0, near), wx = v.W / 2 + 92, flyT = v.seg(after, 0, 1.15), fx = v.lerp(v.W / 2 + 44, wx, flyT), fly = [fx, v.lerp(gy - 62, gy - 34, flyT) - Math.sin(flyT * Math.PI) * 62];
      function wagon(cam, front) { const come = v.ease.out(flyT), X = wx + (1 - come) * 170, cart = part => { v.pic('tlcart' + part, [-134, -122, 134, 6], q => T.props.cart(q, part), X, gy - 1, k); for (const q of [-50, 50]) { c.save(); c.translate(X + q * k, gy - 1 - 22 * k); c.rotate(-X * 0.1); v.pic('tlwheel', [-30, -30, 30, 30], z => T.props.wheel(z), 0, 0, k); c.restore(); } }; if (!front) { v.game(() => A.guard(X + 62, gy - 2 - (come < 1 ? Math.abs(Math.sin(t * 13)) * 3 : 0), { t, seed: 41, s: 0.56, face: -1, pose: come < 1 ? 'run' : 'cheer', spear: 0, mood: 'happy', hat: 'cap', hatCol: '#456f74', a: '#a5583e', b: '#e2d6b6' }, c)); cart(0); return; } if (flyT < 1) return; v.hero(1, wx, gy - 32, { s: 0.8, face: -1, pose: 'sit', mood: 'dizzy', shadow: false }); cart(1); }
      if (near < 1) for (const id of [0, 1]) { c.save(); c.beginPath(); const m = v.W / 2; if (id) { c.moveTo(m + 18, 0); c.lineTo(v.W, 0); c.lineTo(v.W, v.H); c.lineTo(m - 18, v.H); } else { c.moveTo(0, 0); c.lineTo(m + 18, 0); c.lineTo(m - 18, v.H); c.lineTo(0, v.H); } c.closePath(); c.clip(); scene(camB + (id ? off : -off), id ? null : m - sep / 2, id ? m + sep / 2 : null); c.restore(); }
      else scene(camB, v.W / 2 - sep / 2 + (after > 0 ? d : 0), v.W / 2 + sep / 2 - (after > 0 ? after * 150 : 0));
      if (near < 1) { c.globalAlpha = 1 - near * near; c.save(); c.translate(v.W / 2, v.H / 2); c.rotate(Math.atan2(36, v.H + 8)); v.pic('tlpart', [-14, -386, 14, 386], q => T.props.parting(q), 0, 0, 0.36); c.restore(); c.globalAlpha = 1; }
      if (after > 0) {
        const X = v.W / 2 + 26, Y = gy - 66; for (let i = 0; i < 26; i++) { const a = i * 2.4, s = 50 + (i * 37) % 90, x = X + Math.cos(a) * s * after, y = Y + Math.sin(a) * s * after - 50 * after + 130 * after * after; if (y > gy + 8) continue; c.save(); c.translate(x, y); c.rotate(after * 9 + i); v.pic('tlsplint' + i % 2, [-26, -10, 26, 10], q => T.props.splint(q, i % 2), 0, 0, 0.36); c.restore(); }
        if (flyT < 1) v.hero(1, fly[0], fly[1], { s: 0.8, face: -1, mood: 'scared', shadow: false, air: true, rot: after * 6 }); else for (let i = 0; i < 14; i++) { const q = after - 1.15, a = -0.3 - i * 0.19, x = wx + Math.cos(a) * q * 74, y = gy - 40 + Math.sin(a) * q * 90 + q * q * 90; if (y > gy) continue; c.strokeStyle = i % 2 ? '#e8cc84' : '#c9a050'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5, y + (i % 3) * 2 - 2); c.stroke(); }
        if (after < 0.35) v.glow(X, Y, 60 * (1 - after * 2), '#fff0b0', 0.9 * (1 - after / 0.35)); if (after < 1.2) v.label('CLONK!', X, 34 - after * 6, 20, '#ffe9a0');
      }
      const m = v.seg(u, 4.78, 5) + (1 - v.seg(u, 0, 0.2)); if (m > 0) { c.fillStyle = 'rgba(16,18,30,' + Math.min(1, m).toFixed(2) + ')'; c.fillRect(0, 0, v.W, v.H); } void A;
    },
  });
}
// ----- END 37-4 Grand Joust -----

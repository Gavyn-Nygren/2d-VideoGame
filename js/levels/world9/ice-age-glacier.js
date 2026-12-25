/* Pip & Bo - 9-3 Ice Age Glacier (rebuilt Dec 2026, team): a whole evening down a breaking glacier, tied together with one rope.
     1 The long slide   from the camp on the top down the ice: jump the cracks, belly slide under the icicles
     2 The herd         the plain breaks up behind a running mammoth herd: along their backs, before the last one tires
     3 The blue cave    through the inside of the glacier, two roads and a rope between them, falling icicles
     4 The ice fall     over the edge and down, a long way, side by side between the towers of ice
     5 The whale        something big comes up under them: jump together and it jumps too, all the way to the fire on the beach
   The rope is the level: whatever it touches is theirs (one high and one low sweeps up a whole column of crystals), and who
   drops into a crack hangs on it until the other one holds the action and pulls. Medals: crystals, and falls (nobody pulled).
   Own step on js/levels/world11/games-kit.js. The ice is one height line, ICE.y(x), built from ICE.track; st.part picks the
   rules: 'slide' (parts 1 and 3), 'herd', 'fall', 'whale'. */
'use strict';

const ICE = {
  S: 1.2, G: 1500, jump: 590, rope: 300, lean: 85, belly: 26, tall: 50,
  parts: [['The long slide', 'Tied together, all the way down'], ['The herd!', 'Along their backs'], ['The blue cave', 'One high, one low'], ['The ice fall', 'Hold on to your hats'], ['The whale', 'Jump together']],
};
// the way down: d(length, drop) a slope, gap(width) a crack, and what stands on it. Each call goes on where the last one ended
ICE.track = (() => {
  const K = [[-500, 500]], gaps = [], rocks = [], ici = [], drops = [], high = [], cr = []; let x = 420, y = 500; K.push([x, y]);
  const Y = X => { let i = K.length - 2; while (i > 0 && K[i][0] > X) i--; const [a, b] = [K[i], K[i + 1]], m = j => (j <= 0 || j >= K.length - 1 ? 0 : (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0])), w = b[0] - a[0], u = clamp((X - a[0]) / w, 0, 1), u2 = u * u, u3 = u2 * u; return a[1] * (2 * u3 - 3 * u2 + 1) + m(i) * w * (u3 - 2 * u2 + u) + b[1] * (3 * u2 - 2 * u3) + m(i + 1) * w * (u3 - u2); }, late = [], B = {
    d(l, h) { x += l; y += h; K.push([x, y]); return B; }, gap(w, h = w * 0.16) { gaps.push([x, x + w]); x += w; y += h; K.push([x, y]); return B; },
    rock(dx = 0, k = 0) { rocks.push({ x: x + dx, k }); return B; }, ici(dx = 0, w = 120) { ici.push([x + dx, x + dx + w]); return B; }, drop(dx = 0) { drops.push({ x: x + dx }); return B; },
    row(dx, n, h = 30, st = 44) { const a = x + dx; late.push(() => { for (let i = 0; i < n; i++) cr.push([a + i * st, Y(a + i * st) - h]); }); return B; }, // along the ice
    col(dx, n = 5, h = 26) { const a = x + dx; late.push(() => { for (let i = 0; i < n; i++) cr.push([a, Y(a) - h - i * 34]); }); return B; },           // straight up: for the rope
    arc(dx, w, n, h) { const a = x + dx; late.push(() => { const y0 = Y(a), y1 = Y(a + w); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; cr.push([a + u * w, y0 + (y1 - y0) * u - 34 - Math.sin(u * 3.1416) * h]); } }); return B; },
    high(dx, l, h) { const a = x + dx; late.push(() => { high.push({ x0: a, x1: a + l, h, y: X => { const u = clamp((X - a) / l, 0, 1); return Y(a) + (Y(a + l) - Y(a)) * u - h * (0.62 + 0.38 * Math.min(1, u * 4)); } }); }); return B; },
    at: n => { B[n] = x; return B; },
  };
  // 1
  B.d(260, 26).d(420, 130).row(-330, 6).d(330, 70).d(300, 20).gap(130).arc(-150, 170, 5, 60).d(420, 150).row(-300, 5).d(280, 60).rock(-40).arc(-150, 220, 5, 70).d(360, 130).col(-60).d(330, 40).gap(170).arc(-190, 210, 5, 70)
    .d(380, 160).ici(-200, 150).row(-190, 4, 16).d(300, 80).d(300, 60).col(-270).rock(70, 1).d(360, 110).d(240, -26).gap(230, 90).arc(-270, 310, 8, 90).d(420, 170).row(-260, 5).d(260, 50).ici(-90, 130).d(330, 90).rock(-60).col(80).d(420, 150).gap(180).arc(-200, 220, 5, 76).d(460, 120).col(-160).d(420, 60).at('bowl').d(560, 0).at('herd');
  // 2: the plain
  B.d(7000, 0).at('mouth').d(300, 0);
  // 3
  B.d(420, 120).row(-300, 6).d(330, 60).drop(-60).d(300, 70).ici(-160, 150).row(-150, 4, 16).d(320, 40).gap(170).arc(-190, 210, 5, 70).d(360, 130).high(-60, 900, 138).d(500, 60).col(-420, 4, 30).col(-240, 4, 30).col(-60, 4, 30).d(420, 90).col(-300, 4, 30).col(-120, 4, 30).drop(60).d(380, 120).rock(-90, 2).d(330, 40).gap(210, 60).arc(-240, 280, 7, 84)
    .d(360, 140).ici(-140, 140).drop(120).d(420, 70).col(-120).rock(60, 2).d(360, 100).gap(180).arc(-200, 220, 5, 70).d(400, 120).high(-40, 860, 142).col(80, 4, 30).col(260, 4, 30).d(480, 70).col(-40, 4, 30).col(140, 4, 30).drop(300).d(480, 100).ici(-60, 150).d(420, 120).row(-330, 7).d(380, -46).at('edge').d(60, 6);
  const end = [x, y]; for (const f of late) f(); return { K, Y, gaps, rocks, ici, drops, high, cr, bowl: B.bowl, herd: B.herd, mouth: B.mouth, edge: B.edge, end };
})();
ICE.y = ICE.track.Y;
Object.assign(ICE, {
  // the fall: places in it are measured from its middle and from the edge. Towers [x, y, half width, height], crystals in rows
  fall: { x: ICE.track.edge + 620, y: ICE.track.end[1] - 60, d: 6900, w: 470, iced: [[-330, 900, 150, 220], [330, 1300, 170, 240], [0, 1900, 90, 170], [-380, 2450, 190, 260], [180, 2950, 80, 150], [400, 3350, 150, 230], [-120, 3750, 100, 190], [-400, 4350, 130, 240], [380, 4550, 160, 240], [0, 5150, 110, 190], [-300, 5750, 110, 180], [310, 5800, 110, 180]],
    rows: [[620, -140, 140], [1050, 40, 330], [1420, -300, 40], [1760, -330, -130], [1860, 130, 330], [2260, -120, 240], [2660, 60, 330], [3150, -300, 40], [3560, -20, 240], [4040, 60, 320], [4180, -330, -60], [4620, -140, 140], [4980, -320, -140], [5000, 140, 320], [5480, -160, 160], [6050, -150, 150]] },
  sea: ICE.track.end[1] - 60 + 7300, whale: { v: 330, bergs: [1500, 2750, 4000], end: 5600 }, herd: { n: 7, gap: 262, h: 150, w: 176, v: 340, tire: [4.4, 7.2, 10, 12.8, 15.6] },
});
ICE.shore = ICE.fall.x + ICE.whale.end + 236; ICE.camp = ICE.shore + 270; // where the ice of the beach begins, and the fire on it
(() => {
  const LV = LEVELS.find(l => l.name === 'Ice Age Glacier'); for (const k of ['rooms', 'legend', 'ownHUD', 'roomWord', 'switches', 'noFalls', 'jobs', 'jobOf', 'jobSwap']) delete LV[k];
  Object.assign(LV, {
    big: true, noTiles: true, ownStep: true, switches: {}, signs: [], cam: { zoom: 1, min: 0.5, leash: false }, map: GAMES.field(900, 60), recordName: 'Ice Age Glacier 2', act: { label: 'hold to pull' },
    legend: { jump: 'jump', down: 'belly slide', pip: '', bo: '' },
    theme: { look: { day: 1, dayCol: '#fff0ea', rays: 0.16, bloom: 0.34, vignette: 0.26, soft: 0.1, deep: 0, mist: 0, haze: 0 }, motes: '', life: '' },
    tip: 'One rope, two friends and a glacier that is breaking up. Bring the little mammoth home!',
    howTo: ['The rope picks up every crystal it touches: one jumps, one stays low.', 'Who drops into a crack hangs on the rope. Hold to pull them out.'],
  });
})();
Object.assign(Sfx.extra, {
  iceCrack() { this.noise(0.5, { f: 3200, to: 300, vol: 0.2 }); this.tone(90, 0.7, 'sawtooth', 0.1, 34); this.tone(1900, 0.12, 'triangle', 0.05, 700, 0.03); }, iceBoom() { this.noise(1.6, { f: 700, to: 50, vol: 0.32 }); this.tone(60, 1.3, 'sawtooth', 0.12, 26); }, iceGem(n) { const k = Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, n || 0)] / 12); this.tone(880 * k, 0.16, 'sine', 0.07, 890 * k); this.tone(1760 * k, 0.1, 'triangle', 0.025, 1770 * k, 0.02); },
  iceSlide() { this.noise(0.16, { f: 2600, to: 1500, vol: 0.025 }); }, iceTug() { this.tone(210, 0.18, 'triangle', 0.09, 120); this.noise(0.1, { f: 700, to: 300, vol: 0.08 }); }, icePop() { this.tone(240, 0.26, 'triangle', 0.12, 720); this.noise(0.16, { f: 900, to: 2600, vol: 0.07 }); }, iceTrumpet() { this.tone(330, 0.5, 'sawtooth', 0.07, 520); this.tone(335, 0.6, 'square', 0.03, 540, 0.02); this.tone(500, 0.4, 'sawtooth', 0.05, 300, 0.42); }, iceStomp() { this.tone(74, 0.14, 'sine', 0.12, 40); this.noise(0.08, { f: 300, to: 90, vol: 0.06 }); },
  iceWhale() { this.tone(150, 1.6, 'sine', 0.12, 330); this.tone(302, 1.4, 'triangle', 0.05, 180, 0.3); }, iceSplash() { this.noise(1.1, { f: 1500, to: 200, vol: 0.28 }); this.tone(110, 0.5, 'sine', 0.12, 46); }, iceSpout() { this.noise(0.8, { f: 1200, to: 4200, vol: 0.1 }); },
});
MODES.glacier = {
  medals: { bronze: 'Everyone home by the fire', goals: [{ key: 'gems', gold: 160, silver: 100, more: true, word: 'crystal' }, { key: 'falls', gold: 3, silver: 7, word: 'fall' }] },
  medalValues() { return { gems: G.mst.got }; }, stats() { return [['Crystals', G.mst.got + ' of ' + G.mst.gems.length], ['Pulled out', String(G.mst.saves)]]; },
  setup(st) {
    GAMES.hide(); const K = ICE.track, F = ICE.fall, H = ICE.herd, W0 = ICE.whale;
    Object.assign(st, { T: 0, part: 'slide', ch: -1, crack: 0, got: 0, falls: 0, saves: 0, row: 0, rowT: 0, back: -700, gems: [], rocks: K.rocks.map(r => ({ x: r.x, k: r.k, hit: 0 })), drops: K.drops.map(d => ({ x: d.x, t: -1, y: 0 })), end: 0, rope: 0, taut: 0, cave: 0, look: 0 });
    for (const [x, y] of K.cr) st.gems.push({ x, y, t: 0 }); // on the plain: columns between the backs. They run with the herd
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) st.gems.push({ x: 0, y: -H.h - 44 - j * 32, t: 0, m: i, dx: i < 5 ? -H.gap / 2 + 6 : -H.gap / 2 });
    for (const [y, a, b] of F.rows) for (let i = 0, n = Math.max(3, Math.round((b - a) / 50)); i <= n; i++) st.gems.push({ x: F.x + a + (b - a) * i / n, y: F.y + y, t: 0 });
    for (const b of W0.bergs) for (let i = 0; i < 7; i++) st.gems.push({ x: F.x + b - 150 + i * 50, y: ICE.sea - 130 - Math.sin(i / 6 * 3.1416) * 165, t: 0, big: 1 });
    // the herd waits on its knees in the bowl; the last one goes first
    st.ms = Array.from({ length: H.n }, (_, i) => ({ i, x: K.herd + 60 + i * H.gap, y: ICE.y(K.herd), top: 74, v: 0, ph: i * 1.9, tired: 0, x0: 0, x1: 0 })); st.run = 0;
    st.whale = { x: F.x - 700, y: ICE.sea + 420, a: 0, up: 0, vy: 0, go: 0, k: 0, ask: 0, press: [9, 9], leap: 0 };
    st.h = [0, 1].map(i => ({ id: i, x: 200 + i * -70, y: 500, vx: 0, vy: 0, g: 'ice', run: 0, face: 1, co: 0, buf: 0, belly: 0, tum: 0, hang: 0, pull: 0, stun: 0, rot: 0, ph: 0, hot: 0, s: 0, m: null, safe: 200, up: false })); st.kid = { x: 330, y: 500, vy: 0, air: 0, rot: 0 }; this.cam(st, Infinity);
  },

  // ----- the ground: ice (none over a crack), the high roads, the backs of the herd, the whale
  gapAt: x => ICE.track.gaps.find(g => x > g[0] && x < g[1]),
  top(st, h, x, y0) { // the highest thing at x that is not above y0 (a hero's feet a moment ago): [y, what]
    let best = [1e9, null]; const K = ICE.track, add = (y, k, m) => { if (y >= y0 - 9 && y < best[0]) best = [y, k, m]; }; if (st.part === 'whale') { const w = st.whale; if (Math.abs(x - w.x) < 215) add(this.whaleTop(w, x), 'whale'); return best; }
    if (st.part === 'herd') { for (const m of st.ms) if (!m.gone && Math.abs(x - m.x) < ICE.herd.w / 2) add(m.y - m.top, 'back', m); } if (!this.gapAt(x) && !(st.part === 'herd' && st.run && !st.home)) add(ICE.y(x), 'ice'); if (st.part === 'slide') for (const q of K.high) if (x > q.x0 && x < q.x1 && h.dropT <= 0) add(q.y(x), 'high'); return best;
  },
  whaleTop: (w, x) => { const u = Math.abs(x - w.x) / 215; return w.y - 74 + 17 * u * u * u + Math.sin(w.a) * (x - w.x); },
  hurt(st, h, word) { if (h.hang || h.hot > 0) return; h.tum = 0.75; h.hot = 1.4; h.belly = 0; FX.word(word, h.x, h.y - 60, '#ffffff', 24); FX.smoke(h.x, h.y - 16, 8, 'rgba(255,255,255,0.9)', 14); Sfx.play('bonk'); rumble(h.id, 0.6, 0.5, 160); fxShake(0.08); st.row = 0; },
  // into a crack or off a back: on the rope if the other one still stands, else both start again a little way back
  drop(st, h) { const o = st.h[1 - h.id]; if (h.hang) return; h.hang = 0.001; h.pull = 0; h.g = null; h.tum = 0; h.belly = 0; if (o.hang) return this.lost(st); Sfx.play('iceTug'); rumble(1 - h.id, 0.7, 0.3, 160); FX.word('Whoa!', h.x, h.y - 40, PCOL[h.id], 26); },
  lost(st) { st.falls++; G.falls++; Sfx.play('die'); const x = Math.min(...st.h.map(h => h.safe)); st.h.forEach((h, i) => { Object.assign(h, { hang: 0, x: x - i * 60, run: 200, vx: 200, vy: -100, tum: 0, stun: 0, hot: 1.2, g: null, m: null }); if (st.part === 'herd') { const m = this.firm(st); Object.assign(h, { x: m.x + (i ? -30 : 30), y: m.y - m.top - 60, vx: m.v }); } else h.y = ICE.y(h.x) - 40; FX.glint(h.x, h.y - 20); burst(h.x, h.y - 16, 'rgba(255,255,255,0.9)', 10); }); },
  firm(st) { const L = st.ms.filter(m => !m.tired && m.x > Cam.cx - 400); return L[Math.min(1, L.length - 1)] || st.ms[st.ms.length - 1]; },

  hero(st, h, dt) {
    const p = G.players[h.id], n = p.input, o = st.h[1 - h.id]; h.hot = Math.max(0, h.hot - dt); h.tum = Math.max(0, h.tum - dt); h.dropT = (h.dropT || 0) - dt; if (p.pendingJump) { h.buf = 0.14; p.pendingJump = false; } else h.buf -= dt; if (h.hang) return this.hang(st, h, o, n, dt);
    const lean = h.tum ? 0 : (n.right ? 1 : 0) - (n.left ? 1 : 0), walk = st.part === 'herd' || st.part === 'whale' || !st.crack; h.co = h.g ? 0.1 : h.co - dt; if (walk && lean) h.face = lean; else if (!walk) h.face = 1;
    const base = h.m ? h.m.v : h.g === 'whale' ? st.whale.vx || 0 : 0; h.belly += ((n.down && h.g && !walk && !h.tum ? 1 : 0) - h.belly) * Math.min(1, dt * 16);
    if (h.g) {
      let want; if (walk) want = lean * 235; else { const sl = (ICE.y(h.x + 10) - ICE.y(h.x - 10)) / 20; want = 318 + sl * 330 + lean * ICE.lean + h.belly * 55; if (h.tum) want *= 0.62; if (o.hang) want = 0; } h.run += clamp(want - h.run, -(o.hang ? 2600 : walk ? 1700 : 620) * dt, (walk ? 1700 : 420) * dt); h.vx = base + h.run; h.x += h.vx * dt; h.ph += Math.abs(h.run) * dt;
      const [y, k, m] = this.top(st, h, h.x, h.y - 26), vy = (k ? y - h.y : 0) / dt, free = h.y + h.gv * dt + 0.5 * ICE.G * dt * dt; if (k && (y <= free + 2.5 || k !== 'ice' && k !== 'high')) { h.gv = (k === 'back' || k === 'whale') ? 0 : clamp(vy, -400, 900); h.y = y; h.g = k; h.m = m || null; if (k === 'ice' && !this.gapAt(h.x + 60)) h.safe = h.x; } else { h.vy = clamp(h.gv || 0, -420, 700); h.g = null; h.m = null; }
    }
    if (h.buf > 0 && h.co > 0 && !h.tum && !o.hang && !(h.g === 'whale' && st.whale.leap)) { h.buf = 0; h.co = 0; h.vy = Math.min(0, (h.gv || 0) * 0.35) - ICE.jump * (walk ? 0.98 : 1); h.g = null; h.m = null; h.up = true; h.belly = 0; h.spin = 0; Sfx.play('jump'); FX.dust(h.x, h.y, -1, 4, '#ffffff'); if (st.part === 'whale') st.whale.press[h.id] = 0; }
    if (!h.g) {
      if (h.up && !n.jump && h.vy < -160) h.vy *= 0.9; if (h.vy >= 0) h.up = false; h.vy = Math.min(980, h.vy + ICE.G * (n.down && !h.tum ? 1.9 : 1) * dt); if (walk) { const v = this.wind(st, h) + lean * 235; h.vx += clamp(v - h.vx, -1500 * dt, 1500 * dt); } else h.vx = clamp(h.vx + lean * 190 * dt, 120, 640); const y0 = h.y; h.x += h.vx * dt; h.y += h.vy * dt; const [y, k, m] = this.top(st, h, h.x, y0);
      if (k && h.y >= y && h.vy >= -20) { h.y = y; h.g = k; h.m = m || null; const v = h.vy; h.gv = 0; h.run = walk ? clamp(h.vx - (m ? m.v : k === 'whale' ? st.whale.vx || 0 : 0), -260, 260) : h.vx; if (m) { m.dip = 1; } if (v > 240) { Sfx.play('land'); for (let i = 0; i < 3; i++) FX.dust(h.x - 8 + i * 8, h.y, i - 1, 4, '#ffffff'); } }
      const g = this.gapAt(h.x); if (g && st.part === 'slide') { const Y1 = ICE.y(g[1]); if (h.x > g[1] - 16 && h.y > Y1 && h.y < Y1 + 42) { h.x = g[1] + 6; h.y = Y1; h.g = 'ice'; h.run = 240; h.gv = 0; FX.word('Phew!', h.x, h.y - 50, '#dff4ff', 20); } else if (h.x > g[1] - 14 && h.y >= Y1 + 42) { h.x = g[1] - 14; h.vx = 0; } else if (h.x < g[0] + 14 && h.y > ICE.y(g[0]) + 20) h.x = g[0] + 14; if (h.y > Y1 + 120) this.drop(st, h); }
      if (st.part === 'herd' && h.y > ICE.y(h.x) + 4 && st.run) this.drop(st, h); if (st.part === 'whale' && h.y > ICE.sea + 20) { h.y = this.whaleTop(st.whale, st.whale.x) - 80; h.x = st.whale.x; h.vy = -200; FX.splash(h.x, ICE.sea, 2); Sfx.play('iceSpout'); }
    }
    if (st.part !== 'slide') return; // what stands on the ice, and what hangs from the roof
    const tall = h.belly > 0.5 ? ICE.belly : ICE.tall; for (const r of st.rocks) if (Math.abs(r.x - h.x) < 30 && !r.hit) { const top = ICE.y(r.x) - (r.k === 1 ? 44 : 36); if (h.y > top + 9) { r.hit = 0.001; this.hurt(st, h, ['Poff!', 'Boing!', 'Crack!'][r.k]); FX.shards(r.x, top + 10, 14, r.k === 2 ? ['#8fe0f0', '#ffffff'] : ['#ffffff', '#dfeefb'], 300); } }
    for (const [a, b] of ICE.track.ici) if (h.x > a - 6 && h.x < b + 6 && h.g && tall > 36) this.hurt(st, h, 'Bonk!'); if (h.g && h.belly > 0.5 && Math.random() < dt * 26) FX.dust(h.x - 16, h.y, -1, 2, '#ffffff');
  },
  // in the air over the herd or the whale you are carried along with it
  wind(st, h) { return st.part === 'whale' ? st.whale.vx || 0 : st.run ? ICE.herd.v : 0; },
  // hanging on the rope: the other one digs in, holds the action, and up you come
  hang(st, h, o, n, dt) {
    h.hang += dt; const pulling = G.players[o.id].input.act && !o.hang; if (o.hang) return this.lost(st); h.pull = Math.max(0, h.pull + (pulling ? dt / 0.55 : -dt * 0.6)); if (pulling && G.time % 0.18 < dt) Sfx.play('iceTug');
    const g = st.part === 'slide' && ICE.track.gaps.find(q => Math.abs((q[0] + q[1]) / 2 - h.x) < 260), side = g ? (o.x < (g[0] + g[1]) / 2 ? 0 : 1) : 0, sw = Math.sin(h.hang * 5) * 16 * Math.max(0.2, 1 - h.hang * 0.3), X = g ? (side ? g[1] - 22 - Math.abs(sw) : g[0] + 22 + Math.abs(sw)) : o.x - 130, Y = g ? ICE.y(g[side]) + 96 - h.pull * 60 : ICE.y(X) + 2; const k = 1 - Math.exp(-dt * 12); h.x += (X - h.x) * k; h.y += (Y - h.y) * k; h.vx = 0; if (st.part === 'herd' && Math.random() < dt * 30) FX.dust(h.x, h.y, -1, 3, '#ffffff');
    if (h.pull >= 1) { st.saves++; h.hang = 0; h.hot = 1; Sfx.play('icePop'); FX.word('Got you!', h.x, h.y - 60, '#ffe08a', 26); FX.sparks(h.x, h.y - 10, 10, '#dff4ff', null, 0, 260); if (g) { for (const q of [h, o]) { q.run = 330; q.vx = 330; q.gv = 0; } h.x = side ? g[1] + 30 : g[0] - 250; if (!side) { o.x = Math.min(o.x, g[0] - 210); o.y = ICE.y(o.x); o.g = 'ice'; } h.y = ICE.y(h.x) - 30; h.vy = -260; } else { h.x = o.x - 26; h.y = o.y - 40; h.vy = -260; h.vx = this.wind(st, h); } h.g = null; return; }
    if (h.hang > 4.2) { st.falls++; G.falls++; h.hang = 0; h.hot = 1.2; if (g) { h.x = side ? g[1] + 40 : g[0] - 260; o.x = side ? o.x : Math.min(o.x, g[0] - 200); o.y = side || !o.g ? o.y : ICE.y(o.x); h.y = ICE.y(h.x) - 40; } else { h.x = o.x; h.y = o.y - 50; } h.vy = -120; h.run = h.vx = this.wind(st, h) + 200 * !!g; o.run = Math.max(o.run, 200 * !!g); burst(h.x, h.y - 16, 'rgba(255,255,255,0.9)', 10); }
  },
  // the rope: it keeps them together, and what it touches is theirs
  ropeStep(st, dt) {
    const [a, b] = st.h, d = Math.hypot(a.x - b.x, a.y - b.y), over = d - ICE.rope; st.taut += (clamp((d - 200) / 100, 0, 1) - st.taut) * Math.min(1, dt * 10); if (over > 0 && !a.hang && !b.hang) { const s = Math.sign(b.x - a.x) || 1, f = Math.min(over * 14, 900) * dt; if (st.part === 'fall') { const q = Math.min(1, over / d); for (const [h, k] of [[a, 1], [b, -1]]) { h.x += (b.x - a.x) * q * 0.5 * k; h.y += (b.y - a.y) * q * 0.5 * k; } } else for (const [h, k] of [[a, s], [b, -s]]) { h.run += k * f; h.vx += k * f; if (over > 60) h.x += k * (over - 60) * 0.5 * Math.min(1, dt * 20); } }
    for (const q of st.gems) { if (q.t) { q.t += dt; continue; } if (q.m !== undefined) { const m = st.ms[q.m]; if (!m || !st.run || st.part !== 'herd') continue; q.X = m.x + q.dx; q.Y = ICE.y(q.X) + q.y; if (m.tired) continue; } else { q.X = q.x; q.Y = q.y; } if (Math.abs(q.X - a.x) > 400 || Math.abs(q.Y - a.y) > 420) continue; const r = q.big ? 34 : 18; let hit = false; for (const h of st.h) if (!h.hang && Math.abs(q.X - h.x) < r + 8 && q.Y > h.y - 50 - r * 0.6 && q.Y < h.y + r * 0.6) hit = true; if (!hit && !a.hang && !b.hang) { const ux = b.x - a.x, uy = b.y - a.y, l2 = ux * ux + uy * uy || 1, u = clamp(((q.X - a.x) * ux + (q.Y + 18 - a.y) * uy) / l2, 0, 1); hit = Math.hypot(a.x + ux * u - q.X, a.y - 18 + uy * u - q.Y) < r - 2; } if (hit) { q.t = 0.001; st.got++; st.row = st.T - st.rowT < 0.7 ? st.row + 1 : 0; st.rowT = st.T; Sfx.play('iceGem', st.row); FX.glint(q.X, q.Y); if (st.row === 7) FX.word('Sweet!', q.X, q.Y - 30, '#bff4ff', 24); } }
  },

  step(dt) {
    const st = G.mst, K = ICE.track, sky = st.part === 'whale' ? 4 : st.part === 'fall' ? 3 : st.cave ? (st.h[0].x > K.mouth + 900 ? 3 : 1) : st.part === 'herd' ? 1 : 0; st.T += dt; st.look += clamp(sky - st.look, -dt / 1.7, dt / 1.7); const [a, b] = st.h, mx = (a.x + b.x) / 2;
    if (!st.crack && (Math.max(a.x, b.x) > 400 || st.T > 5)) { st.crack = 0.001; Sfx.play('iceCrack'); Sfx.play('iceBoom'); fxShake(0.7); Lumen.flash('#ffffff', 0.3); this.chap(st, 0); for (const h of st.h) { h.run = 260; h.gv = 0; } st.kid.go = 1; } if (st.crack) st.crack += dt;
    if (st.part === 'slide' && st.crack) { const v = mx - st.back > 1000 ? 520 : 300; st.back = Math.min(st.back + v * dt, Math.min(a.x, b.x) - 130); if (!st.cave && Math.min(a.x, b.x) > K.bowl + 40) { st.part = 'herd'; st.board = 0; this.chap(st, 1); for (const h of st.h) h.run *= 0.3; } if (st.cave && Math.max(a.x, b.x) > K.edge + 36) this.jumpOff(st); }
    if (st.part === 'herd') this.herdStep(st, dt); if (st.part === 'fall') this.fallStep(st, dt); else if (!st.dive) { for (const h of st.h) this.hero(st, h, dt); } if (st.part === 'whale') this.whaleStep(st, dt);
    for (const r of st.rocks) if (r.hit) r.hit += dt; for (const d of st.drops) this.icicle(st, d, dt); this.ropeStep(st, dt); this.kidStep(st, dt);
    st.h.forEach((h, i) => { const p = G.players[i]; GAMES.at(i, h.x, h.y); p.vx = h.vx; p.vy = h.vy; p.grounded = !!h.g; p.alive = true; }); this.cam(st, 5);
  },
  chap(st, i) { if (st.ch >= i) return; st.ch = i; HUD.chapter(...ICE.parts[i]); },
  // an icicle lets go when they come near: it rattles, then drops
  icicle(st, d, dt) { const x = d.x, near = Math.max(st.h[0].x, st.h[1].x); if (d.t < 0) { if (st.part === 'slide' && near > x - 420) { d.t = 0; Sfx.play('iceCrack'); } return; } if (d.t > 3) return; d.t += dt; if (d.t > 0.75 && !d.done) { d.vy = (d.vy || 0) + 1500 * dt; d.y += d.vy * dt; const gy = ICE.y(x) - this.roof(x) - 70; for (const h of st.h) if (Math.abs(h.x - x) < 24 && this.roof(x) + 70 + d.y > h.y - 46 && this.roof(x) + d.y < h.y) { this.hurt(st, h, 'Bonk!'); d.done = 1; } if (d.y > gy) d.done = 1; if (d.done) { FX.shards(x, this.roof(x) + 70 + d.y, 16, ['#8fe0f0', '#ffffff', '#5fb8e0'], 340); Sfx.play('iceCrack'); fxShake(0.12); } } },
  // the cave's roof over x
  roof: x => ICE.y(x) - 330 - Math.sin(x * 0.004) * 40 - Math.sin(x * 0.011) * 16,

  // the herd: they kneel, both climb on, they run. The last one tires and falls back, every few seconds
  herdStep(st, dt) {
    const H = ICE.herd, K = ICE.track, L = st.ms; if (!st.run) { const on = st.h.every(h => h.g === 'back'); st.board = on ? st.board + dt : 0; if (st.h.some(h => h.x > L[H.n - 1].x + 160)) for (const h of st.h) h.x = Math.min(h.x, L[H.n - 1].x + 160); if (st.board > 0.3) { st.run = 0.001; st.x0 = L[0].x; Sfx.play('iceTrumpet'); fxShake(0.3); FX.word('Here we go!', L[1].x, L[1].y - 190, '#ffe08a', 28); } for (const m of L) { m.v = 0; m.top += (74 - m.top) * dt * 4; } return; }
    st.run += dt; const end = K.mouth + 60, lead = L[H.n - 1]; if (!st.home && lead.x > end - 60) { st.home = 0.001; Sfx.play('iceTrumpet'); } if (st.home) st.home += dt;
    for (const m of L) { const old = m.x; m.top += (H.h - m.top) * dt * 2.4; if (!m.tired && m.i < H.tire.length && st.run > H.tire[m.i]) { m.tired = 0.001; Sfx.play('iceTrumpet'); FX.word('Phew...', m.x, m.y - 190, '#dfe8ff', 20); } if (m.tired) m.tired += dt; if (m.gone || m.tired > 1 && !st.h.some(h => h.m === m || Math.abs(h.x - m.x) < 140 && !h.hang && h.y < m.y - 30)) m.gone = (m.gone || 0) + dt; const goal = end - 60 - (H.n - 1 - m.i) * 185; let v = H.v * Math.min(1, st.run * 0.9) + Math.cos(st.run * (0.9 + m.i * 0.13) + m.ph) * 34; if (m.tired) v = Math.max(120, H.v - 230 * Math.min(1, m.tired / 1.6)); if (st.home && !m.tired) v = clamp((goal - m.x) * 1.6, 0, H.v); m.v += (v - m.v) * Math.min(1, dt * 5); m.x += m.v * dt; m.gait = (m.gait || 0) + m.v * dt * 0.022; m.dip = Math.max(0, (m.dip || 0) - dt * 4); m.y = ICE.y(m.x) + Math.abs(Math.sin(m.gait)) * -9 + Math.sin(m.dip * 3.14) * 7; if (Math.floor(m.gait / 3.1416) !== Math.floor((m.gait - m.v * dt * 0.022) / 3.1416) && Math.abs(m.x - Cam.cx) < 420) Sfx.play('iceStomp'); m.v2 = (m.x - old) / dt; }
    st.back = Math.max(st.back, L[0].x - 1100, Math.min(...st.h.map(h => h.x)) - 340); // the plain goes down behind them
    if (st.home > 0.5) { for (const h of st.h) if (!h.hang && h.x > end - 280 && h.g === 'back' && !st.toss) h.near = 1; if (st.h.every(h => h.g === 'back' && h.m && h.m.i >= 5) || st.home > 9 && st.h.every(h => !h.hang)) { st.part = 'slide'; st.cave = 1; this.chap(st, 2); Sfx.play('iceTrumpet'); FX.word('Off you go!', end, ICE.y(end) - 230, '#ffe08a', 28); st.h.forEach((h, i) => { h.x = end - 40 - i * 80; h.vx = 420; h.vy = -430; h.g = null; h.m = null; h.up = false; h.hang = 0; h.safe = K.mouth + 120; }); st.back = K.mouth - 600; } }
  },

  // ----- down the ice fall
  // the towers of ice fall too, slower than the two: each is at its place in ICE.fall.iced when they reach it
  towerY(st, q) { const y = ICE.fall.y + q[1]; return y + ((st.h[0].y + st.h[1].y) / 2 - y) * 0.35; },
  jumpOff(st) { st.part = 'fall'; st.off = 0; this.chap(st, 3); Sfx.play('iceBoom'); fxShake(0.4); st.h.forEach((h, i) => { h.g = null; h.m = null; h.hang = 0; h.tum = 0; h.belly = 0; h.vx = 380; h.vy = -520; }); },
  fallStep(st, dt) {
    const F = ICE.fall; st.off += dt; for (const h of st.h) {
      const p = G.players[h.id], n = p.input, ax = (n.right ? 1 : 0) - (n.left ? 1 : 0), dy = (n.down ? 1 : 0) - (n.jump || n.up ? 1 : 0); p.pendingJump = false; h.stun = Math.max(0, h.stun - dt); h.hot = Math.max(0, h.hot - dt); if (ax) h.face = ax; if (st.off < 0.9) { h.vy += ICE.G * 0.8 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.vx *= Math.exp(-dt * 0.5); continue; }
      const vy = 640 + dy * 150; h.vy += (vy - h.vy) * Math.min(1, dt * 3.4); h.vx += clamp((h.stun ? 0 : ax * 330) - h.vx, -1500 * dt, 1500 * dt); h.x += h.vx * dt; h.y += h.vy * dt; const X = clamp(h.x, F.x - F.w, F.x + F.w); if (X !== h.x) { h.x = X; h.vx *= -0.3; } h.rot += ((h.vx / 900) - h.rot) * Math.min(1, dt * 6);
      for (const q of F.iced) { const cx = F.x + q[0], cy = this.towerY(st, q), w = q[2] * clamp((h.y - cy + 12) / q[3] * 0.8 + 0.2, 0.2, 1); if (h.y > cy - 6 && h.y < cy + q[3] && Math.abs(h.x - cx) < w + 14) { const s = Math.sign(h.x - cx) || 1; if (!h.hot) { this.hurt(st, h, 'Bonk!'); h.tum = 0; h.stun = 0.35; h.vy = 160; } h.x = cx + s * (w + 15); h.vx = s * 260; } }
    }
    const [a, b] = st.h, d = b.y - a.y; if (Math.abs(d) > 170) { const s = Math.sign(d); a.y += s * (Math.abs(d) - 170) * 0.5 * Math.min(1, dt * 14); b.y -= s * (Math.abs(d) - 170) * 0.5 * Math.min(1, dt * 14); }
    if (st.off % 2.4 < dt) Sfx.play('iceSlide'); if (Math.max(a.y, b.y) > ICE.sea + 8) { st.part = 'whale'; st.dive = 0.001; Sfx.play('iceSplash'); fxShake(0.5); Lumen.flash('#bfe8ff', 0.4); for (const h of st.h) { this.burst(st, h.x, 0.8); h.vy = 420; h.g = null; h.stun = 0; h.rot = 0; } st.whale.x = (a.x + b.x) / 2; st.whale.y = ICE.sea + 560; }
  },

  // something big goes into the water or comes out of it
  burst(st, x, k) { FX.splash(x, ICE.sea, 1.5); (st.spl = (st.spl || []).filter(s => st.T - s.t < 1.5)).push({ x, k, t: st.T }); },
  // ----- the whale: up from below, along the sea; when both jump together, it jumps
  whaleStep(st, dt) {
    const w = st.whale, S = ICE.sea, F = ICE.fall, W0 = ICE.whale; w.press[0] += dt; w.press[1] += dt;
    if (st.dive) { st.dive += dt; if (st.dive < 1.5) { for (const h of st.h) { h.g = null; h.vy = 0; h.y = Math.min(S + 330, h.y) + Math.sin(st.dive * 5 + h.id) * 0.3; h.y += (S + 230 - h.y) * dt * 2.2; h.x += (w.x + (h.id ? -56 : 56) - h.x) * dt * 6; } w.y += (S + 330 - w.y) * dt * 2; if (st.dive > 0.7 && !st.sang) { st.sang = 1; Sfx.play('iceWhale'); } } else { w.y += (S + 34 - w.y) * dt * 4.5; st.h.forEach(h => { h.g = 'whale'; h.y = this.whaleTop(w, h.x); h.run = 0; }); if (w.y < S + 60) { st.dive = 0; w.go = 0.001; this.chap(st, 4); Sfx.play('iceSplash'); Sfx.play('iceSpout'); this.burst(st, w.x - 170, 1.2); this.burst(st, w.x + 190, 1.2); st.h.forEach(h => { h.g = null; h.vy = -420; h.vx = 0; }); } } return; }
    w.go += dt; const X = w.x - F.x, end = X > W0.end - 700; w.vx = (w.vx || 0) + ((end ? Math.max(0, (W0.end - X) * 0.9) : W0.v) - (w.vx || 0)) * Math.min(1, dt * 1.6); w.x += w.vx * dt; const next = W0.bergs.find(b => b > X + 60), d = next ? next - X : 9999; st.next = d < 620 && !w.leap ? next : 0;
    if (w.leap) { w.leap += dt; w.vy += 900 * dt; w.y += w.vy * dt; w.a = clamp(w.vy / 900, -0.5, 0.55); if (w.y > S + 34 && w.vy > 0) { w.leap = 0; w.y = S + 70; w.vy = 0; Sfx.play('iceSplash'); fxShake(0.4); this.burst(st, w.x - 170, 1.2); this.burst(st, w.x + 180, 1.5); FX.word('SPLASH!', w.x, S - 170, '#dff4ff', 34); } }
    else { w.a += (Math.sin(w.go * 1.3) * 0.035 - w.a) * dt * 4; w.y += (S + 34 + Math.sin(w.go * 1.7) * 9 - w.y) * dt * 4; if (st.next && !w.arm && d < 600 && d > 120 && w.press[0] < 0.4 && w.press[1] < 0.4) { w.arm = next; Sfx.play('iceWhale'); FX.word('TOGETHER!', w.x, S - 210, '#ffe08a', 34); Cam.punch(0.04); } if (w.arm && d < 238) { w.leap = 0.001; w.vy = -640; w.did = next; w.arm = 0; Sfx.play('iceSplash'); this.burst(st, w.x + 60, 1.3); fxShake(0.25); st.leaps = (st.leaps || 0) + 1; for (const h of st.h) { h.g = 'whale'; h.run *= 0.3; h.y = this.whaleTop(w, h.x); } } else if (next && d < 190 && w.did !== next) { w.did = next; w.bump = 1; Sfx.play('iceCrack'); fxShake(0.35); FX.shards(F.x + next - 60, S - 60, 26, ['#ffffff', '#bfe8ff', '#7fc4e8'], 420); FX.word('Crunch!', F.x + next - 60, S - 120, '#ffffff', 28); (st.broke = st.broke || {})[next] = 1; for (const h of st.h) if (h.g) { h.vy = -260; h.g = null; } w.vx *= 0.35; } }
    if (end && w.vx < 40 && !st.end) { st.end = 0.001; Sfx.play('iceTrumpet'); Sfx.play('iceWhale'); for (let i = 0; i < 4; i++) confetti(w.x + i * 120, S - 300); } if (st.end) { st.end += dt; if (st.end % 0.9 < dt) confetti(w.x + 100 + Math.random() * 400, S - 320); st.h.forEach((h, i) => { const u = clamp((st.end - 0.5 - i * 0.18) / 0.95, 0, 1), X1 = ICE.camp + (i ? -72 : 78), Y1 = S - 41; if (u > 0 && !h.x0) { h.x0 = h.x; h.y0 = h.y; Sfx.play('jump'); } if (h.x0) { h.x = h.x0 + (X1 - h.x0) * u; h.y = h.y0 + (Y1 - h.y0) * u - Math.sin(u * 3.1416) * 130; h.g = u < 1 ? null : 'camp'; h.vx = h.run = 0; h.vy = 0; h.face = i ? 1 : -1; if (u >= 1 && !h.home) { h.home = 1; Sfx.play('land'); FX.smoke(h.x, h.y, 6, 'rgba(255,255,255,0.9)', 12); } } }); if (st.end > 4.6 && G.mode === 'play') levelClear(); }
  },
  // the little mammoth: in front of them on its tummy, with its own people on the plain, and at the fire
  kidStep(st, dt) { const k = st.kid, lead = Math.max(st.h[0].x, st.h[1].x); if (!k.go) return; if (st.part === 'slide' && !st.cave) { const x0 = k.x; k.x += (lead + 215 + Math.max(st.h[0].vx, st.h[1].vx) * 0.4 - k.x) * Math.min(1, dt * 2.5); if (k.x < x0) k.x = x0; k.x = Math.min(k.x, ICE.track.herd + 20); const g = this.gapAt(k.x + 50); if (g && !k.air) { k.air = 1; k.vy = -470; } } else if (st.part === 'herd') k.x = st.run ? st.ms[ICE.herd.n - 1].x + 190 : k.x + (ICE.track.herd + 60 + ICE.herd.n * ICE.herd.gap - k.x) * dt; const y = ICE.y(k.x); if (k.air) { k.vy += 1400 * dt; k.y += k.vy * dt; if (k.y >= y && !this.gapAt(k.x)) { k.y = y; k.air = 0; FX.dust(k.x, y, 0, 5, '#ffffff'); } } else k.y = y; },

  opening(st) { this.cam(st, Infinity); },
  cam(st, k) {
    const [a, b] = st.h, x = (a.x + b.x) / 2, K = ICE.track, F = ICE.fall, gy = h => (h.g || h.hang || k === Infinity ? h.y : Math.min(h.y + 60, h.cy === undefined ? h.y : h.cy)); for (const h of st.h) if (h.g && !h.hang) h.cy = h.y; else if (h.hang) h.cy = ICE.y(h.x); const y = (Math.min(a.y, gy(a)) + Math.min(b.y, gy(b))) / 2, d = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y) * 1.5); Cam.box = { x: 0, y: -400, w: ICE.shore + 1400, h: ICE.sea + 1400 };
    if (st.part === 'whale') { if (st.dive) return GAMES.look(st.whale.x, ICE.sea + (st.dive < 1.5 ? 210 : 0), 1, 3); const w = st.whale; return GAMES.look(st.end ? ICE.camp - 60 : w.x + 150, Math.min(ICE.sea - 110, w.y - 190), st.end ? 1 : 0.8, st.end ? 2 : 4); }
    if (st.part === 'fall') return GAMES.look(F.x + (x - F.x) * 0.35, (a.y + b.y) / 2 + (st.off < 0.9 ? 60 : 190), 0.86, st.off < 1.2 ? 3 : 9); if (st.part === 'herd') { const m = st.run ? 90 : 160; return GAMES.look(x + m, ICE.y(x) - 128, st.run ? 0.86 : 0.9, 3.5); }
    const v = Math.max(a.vx, b.vx, 0); GAMES.look(x + 90 + v * 0.28, y + (st.crack ? 34 : -70), clamp(W / (d + 780), 0.72, st.cave ? 1.08 : st.crack ? 1.02 : 1.25), 6);
  },
  idle(dt) { const st = G.mst; if (!st.h) return; st.T += dt; if (st.end) { st.end += dt; } this.cam(st, 4); },
};
// How it is drawn: glacier-art.js

Object.assign(MODES.glacier, {
  hud() {
    const st = G.mst; if (!st.h) return; HUD.count(0, c => { c.save(); c.scale(0.86, 0.86); ICEPart.gem(c, '#5fdcf6'); c.restore(); }, st.got, st.gems.length); if (G.mode !== 'play') return; const w = st.whale;
    st.h.forEach((h, i) => { const o = st.h[1 - i]; if (o.hang && !h.hang) { HUD.prompt(i, 'act', 'Hold: pull!'); HUD.meter(o.x, o.y - 66, 54, o.pull, '#ffe08a'); } if (st.part === 'slide' && st.crack && h.g && !o.hang) { const K = ICE.track, g = K.gaps.findIndex(q => q[0] > h.x && q[0] - h.x < 170), q = K.ici.findIndex(q => q[0] > h.x && q[0] - h.x < 250 || h.x > q[0] - 1 && h.x < q[1]); if (g >= 0 && g < 3) HUD.prompt(i, 'jump', 'Jump'); if (q >= 0 && q < 3) HUD.prompt(i, 'down', 'Lie down'); } if (st.part === 'herd' && !st.run && h.g !== 'back') HUD.prompt(i, 'jump', 'Climb on'); if (st.part === 'whale' && st.next && !w.arm && w.press[i] > 0.4 && st.next - (w.x - ICE.fall.x) < 600) HUD.prompt(i, 'jump', 'Together!'); });
    if (st.part === 'herd' && !st.run) { const on = st.h.filter(h => h.g === 'back').length, m = st.ms[2]; if (on < 2) HUD.point(m.x, m.y - m.top - (on ? 70 : 30), { text: on ? 'Both on!' : 'Climb on!' }); }
  },
});

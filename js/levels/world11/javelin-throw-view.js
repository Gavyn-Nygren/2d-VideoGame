/* Pip & Bo - 11-4 Javelin Throw: what is drawn when (Dec 2026). The rules are in javelin-throw.js, the paintings in
   javelin-throw-art.js (JVpen), the stand and the track of the stadium in hurdle-dash-art.js (HDpen). Drawn with the pen of
   js/quill.js. Five places: scene() paints what is far away, land() the ground, what stands behind it and where they start,
   solid() what is in the way. The ground is seen from a little above: its far edge is JV.back0 px above the line JV.G on
   which the javelins come down. */
'use strict';

const JV_FAR = 92;                                              // how far behind the line JV.G the ground reaches
const JV_CLOUD = {
  stadium: { id: 'jva', lite: '#f6f0de', mid: '#ccd4d0', dark: '#8c9ca8' }, roofs: { id: 'jvb', lite: '#f8d4a8', mid: '#d08c78', dark: '#84586c' }, harbour: { id: 'jvc', lite: '#f8f4e6', mid: '#cfdcdc', dark: '#86a0ae' },
  storm: { id: 'jvd', lite: '#8c94a0', mid: '#5a6272', dark: '#303848' }, canyon: { id: 'jve', lite: '#f8dcae', mid: '#dc9c78', dark: '#94606c' } };
const JV_LOOKS = {
  stadium: { day: 1, dayCol: '#fff6e4', sun: [760, 40], sunCol: '#f6dca8', rays: 0.16, mist: 0, shadowTint: '#3a3048' }, roofs: { day: 1, dayCol: '#ffeeda', sun: [720, 200], sunCol: '#f2b070', rays: 0.18, mist: 0, shadowTint: '#4a2c44' },
  harbour: { day: 1, dayCol: '#fffaec', sun: [800, 20], sunCol: '#f6e4b8', rays: 0.14, mist: 0, shadowTint: '#28384c' }, storm: { day: 0.9, dayCol: '#d6dce2', sun: [500, -60], sunCol: '#c8d0dc', rays: 0, mist: 0.1, mistCol: '#8a949c', shadowTint: '#1c2438' },
  canyon: { day: 1, dayCol: '#fff0dc', sun: [740, 120], sunCol: '#f4c084', rays: 0.16, mist: 0, shadowTint: '#4a2838' } };
// the paintings of what is in the way that are wider than what one can touch: [px more on the left, on the right, over the top]
const JV_WIDE = { house: [18, 18, 40], score: [14, 14, 14], limes: [26, 26, 20], palmhouse: [30, 20, 30], marquee: [44, 44, 44], tug: [24, 34, 26], cargo: [96, 104, 104], light: [60, 60, 20], mill: [40, 40, 10], barn: [20, 20, 64], mesa: [66, 66, 26], gate: [60, 60, 26] };
const JV_NAME = { cargo: 'freighter' }, JV_BIRD = { stadium: 0, roofs: 1, storm: 2, canyon: 3 };

Object.assign(MODES.javelin, {
  // ---------- the pictures of all five rounds, asked for while the first one opens
  pictures() {
    const st = G.mst, was = Object.assign({}, st), cam = [Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy], spot = (x, y, z) => { Cam.z = z; Cam.cx = x; Cam.cy = y; Cam.x = x - W / 2 / z; Cam.y = y - H / 2 / z; this.backdrop(); this.draw(); this.drawTop(); };
    try { for (const id of st.order) { const P = JV_PLACES[id], items = jvBuild(P); Object.assign(st, { id, P, items, T: 9 }); st.zones = items.filter(q => q.k === 'therm' || q.k === 'jet' || q.k === 'twist'); st.solids = items.filter(q => 'solid gate line'.includes(q.k)); for (let x = 500; x < JV.X0 + JV.goal + 900; x += 1300) spot(x, JV.G - 260, 0.6); for (let i = 0; i < 8; i++) this.bird(id, 0, 0, i); for (let i = 0; i < 4 && id === 'storm'; i++) this.pic('funnel', 260, 900, [i], { res: 1.1 }); for (let i = 0; i < 3; i++) { this.put('wisp', 0, 0, 90, 130, 45, 126, [i]); this.put('gust', 0, 0, 304, 74, 0, 0, [i]); } for (let i = 0; i < 2; i++) { this.smoke(PCOL[i], 0, 0, 0, 40); this.smoke(PCOL[i], 1, 0, 0, 40); this.put('flare', 0, 0, 30, 90, 15, 80, [PCOL[i]]); } for (let i = 0; i < 4; i++) { this.put('flame', 0, 0, 70, 80, 35, 74, [i]); if (i < 3) this.put('fork', 0, 0, 160, 330, 80, 0, [i], { K: HDpen }); for (const r of [0, 1]) this.put('flag', 0, 0, 60, 44, 5, 8, [r, i], { K: HDpen }); } if (id === 'storm') this.put('thunder', 0, 0, 300, 180, 150, 118, [1], { own: 1 }); } }
    finally { Object.assign(st, was); [Cam.x, Cam.y, Cam.z, Cam.cx, Cam.cy] = cam; }
  },
  see(x, m = 220) { return x > Cam.x - m && x < Cam.x + W / Cam.z + m; },
  // a small painting of JVpen (or the kit o.K) with its own spot (ox, oy) on (x, y)
  put(name, x, y, w, h, ox, oy, args = [], o = {}) { const K = o.K || JVpen, cv = GAMES.art('jv_' + (K === JVpen ? '' : K === HDpen ? 'hd' : 'x') + name + args.join('_'), w, h, c => { c = Quill.raw(c); if (!o.own) c.translate(ox, oy); K[name](c, ...args); }, o.k || 1.6), s = o.s || 1; ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (s !== 1 || o.sx || o.sy) ctx.scale(s * (o.sx || 1), s * (o.sy || 1)); ctx.drawImage(cv, -ox, -oy, w, h); ctx.restore(); },
  pic(name, w, h, args = [], o = {}) { const K = o.K || JVpen; return GAMES.pic('jv_' + (K === HDpen ? 'hd' : '') + name + args.join('_'), w, h, o.res || 1.1, c => { c = Quill.raw(c); c.translate(o.l || 0, o.t || 0); K[name](c, ...(o.own ? [w, h] : []), ...args); }); },
  paste(cv, x, y) { if (!cv.wait) ctx.drawImage(cv, x, y, cv.W, cv.H); },
  // a painting that repeats every cv.W px, between a and b
  tile(cv, y, a, b, from = 0) { if (cv.wait) return; const w = cv.W, p = Math.max(a, Cam.x - 4), q = Math.min(b, Cam.x + W / Cam.z + 4), k = cv.width / w; for (let x = from + Math.floor((p - from) / w) * w; x < q; x += w) { const l = Math.max(p, x), r = Math.min(q, x + w); if (r > l) ctx.drawImage(cv, (l - x) * k, 0, (r - l) * k, cv.height, l, y, r - l + (r === x + w ? 0.7 : 0), cv.H); } },
  // what one would come down on at x: a roof, the deck of a ship, the floor of a gallery, or the ground
  foot(st, x) { for (const q of st.solids) if (q.k !== 'line' && x > q.x + 6 && x < q.x + q.w - 6) return q.k === 'gate' ? q.b : q.y; return JV.G; },

  // ---------- behind everything
  backdrop() { const st = G.mst, t = reduceMotion ? 0 : G.clock; if (!st.P) return true; if (st.look !== st.id && !Quill.scouting) { st.look = st.id; Lumen.look(JV_LOOKS[st.id]); } if (G.mode !== 'play' && !st.T && !Quill.scouting) this.cam(st, Infinity); this.scene(st, st.id, t); return true; },
  scene(st, id, t) {
    const cy = JV.G - 150, S = (key, o, paint) => GAMES.strip('jv' + key, Object.assign({ cy, w: 1800, h: 640, seed: 5 }, o), paint), land = (key, name, o, ...a) => S(key, o, (c, w, h) => JVpen[name](Quill.raw(c), w, h, ...a)), pal = JV_CLOUD[id];
    if (id === 'stadium') { // a morning in spring, the hills behind the town
      GAMES.sky('jv1', [[0, '#7fa3b8'], [0.45, '#b4c8c4'], [0.8, '#ece2c4'], [1, '#f4e6c8']], { sun: [760, 60, 32, '#fff0c4'], seed: 12 }); GAMES.clouds(pal, 6, 20, 190, 0.05, 430, 0.95, t, { cy, seed: 9 });
      S('Range', { par: 0.03, y: -120, vy: 0.07, h: 460, below: GAMES.haze('#d8dcc4') }, (c, w, h) => GAMES.range(c, w, h, { base: 420, amp: 170, n: 7, col: '#93a4a8', haze: '#d8dcc4', lite: '#c8ccbc', dark: '#74868c', snow: '#f0ead8', seed: 6 }));
      S('City', { par: 0.08, y: -60, vy: 0.12, h: 460, x: 300 }, (c, w, h, R, p) => GAMES.city(c, w, 420, R, p, { col: '#b4a48c', n: 17, min: 60, max: 160, k: 0.05, haze: '#d4d0b4', air: 0.5 })); land('Country', 'country', { par: 0.2, y: 270, vy: 0.26, below: '#8c9e5c' }, 0);
    } else if (id === 'roofs') { // the sun goes down behind the old town
      GAMES.sky('jv2', [[0, '#4f6488'], [0.3, '#93859a'], [0.56, '#dc9c7c'], [0.8, '#f2c084'], [1, '#f4dcae']], { sun: [720, 216, 40, '#ffd290'], seed: 6 }); GAMES.clouds(pal, 7, 20, 230, 0.05, 460, 0.95, t, { cy, seed: 21 });
      S('Roofs0', { par: 0.05, y: -80, vy: 0.08, h: 460 }, (c, w, h, R, p) => GAMES.city(c, w, 430, R, p, { col: '#b08078', n: 30, min: 80, max: 230, k: 0.2, haze: '#ecb48c', air: 0.5 })); S('Roofs1', { par: 0.12, y: -30, vy: 0.14, h: 460, x: 300 }, (c, w, h, R, p) => GAMES.city(c, w, 450, R, p, { col: '#8c625e', n: 25, min: 90, max: 240, k: 0.26, haze: '#cc8c74', air: 0.26 })); land('Town', 'town', { par: 0.26, y: 262, vy: 0.3, below: '#7a4c50' });
    } else if (id === 'harbour') { // a fresh wind, sails and islands
      GAMES.sky('jv3', [[0, '#6f9cb8'], [0.45, '#a8c8cc'], [0.8, '#e2e6d0'], [1, '#f0ead0']], { sun: [800, 50, 30, '#fff4d0'], seed: 9 }); GAMES.clouds(pal, 7, 20, 220, 0.05, 460, 0.95, t * 2, { cy, seed: 12 });
      S('Coast', { par: 0.03, y: -150, vy: 0.07, h: 460, below: GAMES.haze('#d4deca') }, (c, w, h) => GAMES.range(c, w, h, { base: 420, amp: 120, n: 8, col: '#8fa8ac', haze: '#d4deca', lite: '#c0ccc0', dark: '#728c94', seed: 12 })); land('Bay', 'bay', { par: 0.18, y: 250, vy: 0.24, below: '#1e4a60' });
    } else if (id === 'storm') { // black clouds, far lightning, wheat
      GAMES.sky('jv4', [[0, '#2c3646'], [0.4, '#4c5862'], [0.74, '#7c867c'], [1, '#aca880']], { seed: 9 }); const n = Math.floor(t / 2.7), u = (t % 2.7), h = hash(n, 5); if (u < 0.3 && h % 3 && !reduceMotion) { ctx.globalAlpha = u < 0.1 || u > 0.16 ? 1 - u * 2.6 : 0.3; ctx.fillStyle = 'rgba(214,222,232,0.24)'; ctx.fillRect(0, 0, W, H); this.put('fork', 130 + h % 700, 90, 160, 330, 80, 0, [h % 3], { K: HDpen, s: 0.8 }); ctx.globalAlpha = 1; }
      GAMES.clouds(pal, 9, -20, 170, 0.06, 600, 0.95, t * 3, { cy, seed: 14, v: 9 }); S('Hills', { par: 0.03, y: -140, vy: 0.07, h: 460, below: GAMES.haze('#8c9488') }, (c, w, h2) => GAMES.range(c, w, h2, { base: 420, amp: 120, n: 8, col: '#5c6872', haze: '#8c9488', lite: '#7c8684', dark: '#464f5c', seed: 15 })); land('Wheat', 'country', { par: 0.2, y: 266, vy: 0.26, below: '#6c6c44' }, 1);
    } else { // late in the day, red stone as far as one can see
      GAMES.sky('jv5', [[0, '#5f7c98'], [0.4, '#b0a0a0'], [0.66, '#e8b088'], [1, '#f6dcaa']], { sun: [740, 140, 36, '#ffe4a4'], seed: 8 }); GAMES.clouds(pal, 6, 20, 200, 0.05, 460, 0.9, t, { cy, seed: 17 });
      for (const [i, par, y, vy, col, air, o] of [[0, 0.03, -110, 0.07, '#c08c84', 0.62, { n: 7, min: 110, max: 250, seed: 4, k: 1.2 }], [1, 0.09, -60, 0.13, '#bc7460', 0.4, { n: 6, min: 120, max: 270, seed: 21, k: 1.3 }]]) S('Mesa' + i, { par, y, vy, h: 460, x: i * 420, below: '#cc8c68' }, (c, w) => { const a = Quill.air; Quill.air = air; JVpen.mesas(Quill.raw(c), w, 440, Object.assign({ col }, o)); Quill.air = a; }); land('Gorge', 'gorge', { par: 0.22, y: 226, vy: 0.27, below: '#b06c4c' });
    }
  },

  // ---------- the ground, what stands along it, and where they start
  land(st, t, X0, X1) {
    const id = st.id, G0 = JV.G, y = G0 - JV_FAR, L = JV.X0, up = st.P.up || 0, band = { stadium: 'park', roofs: 'yard', storm: 'fields', canyon: 'brush' }[id];
    if (band) this.tile(this.pic(band, 1600, 300, [], { own: 1, res: 1.2 }), y - 256, id === 'stadium' ? L + 960 : X0 - 10, X1 + 10, 1576); if (id === 'stadium' && X0 < L + 1100) this.stand(st, t, X0, X1);
    if (id === 'harbour') { const m = t * 14 % 1600; this.tile(this.pic('tide', 1600, 340, [], { own: 1, res: 1.15 }), y - 30 + Math.sin(t * 0.9) * 2, X0 - 10, X1 + 10, m); }
    else this.tile(id === 'roofs' ? this.pic('street', 1200, 370, [], { own: 1, res: 1.2, K: HDpen }) : this.pic(id === 'canyon' ? 'sand' : 'meadow', 1600, 300, id === 'canyon' ? [] : [id === 'storm' ? 1 : 0], { own: 1, res: 1.2 }), y - 4, X0 - 10, X1 + 10);
    if (id === 'stadium' || id === 'canyon') { const c = Quill.raw(ctx); c.strokeStyle = 'rgba(248,240,218,0.62)'; c.lineWidth = 3; c.beginPath(); for (let m = Math.max(1, Math.ceil((X0 - L - 40) / 400)); m <= 26 && L + m * 400 < X1 + 40; m++) { c.moveTo(L + m * 400 - 18, y + 4); c.lineTo(L + m * 400 + 34, y + 260); } c.stroke(); }
    if (X0 > L + 40) return;
    if (id === 'stadium') { ctx.save(); ctx.beginPath(); ctx.moveTo(L - 1300, y - 8); ctx.lineTo(L - 26, y - 8); ctx.lineTo(L + 53, G0 + 280); ctx.lineTo(L - 1300, G0 + 280); ctx.clip(); this.tile(this.pic('cinder', 1200, 370, [0], { own: 1, res: 1.2, K: HDpen }), y - 6, X0 - 10, L + 60, L - 1200); ctx.restore(); } else if (id === 'storm') this.paste(this.pic('track', 1140, 160, [1100], { t: 8, res: 1.2 }), L - 1100, y + 4);
    else { const name = { roofs: 'terrace', harbour: 'jetty', canyon: 'cliff' }[id], t0 = 110; this.paste(this.pic(name, 1160, up + 160 + t0, [1100, up], { t: t0, res: 1.15 }), L - 1100, G0 - up - 90 - t0); if (id === 'harbour') for (let x = L - 1070; x < L; x += 118) if (this.see(x, 60)) this.wetAt(x - 20, x + 20, G0 + 38, t); }
    this.put('gold', L - 141, G0 - up - 76, 148, 106, 4, 1, [Math.sin(t * 7) > 0 && !(G.match && G.match.phase === 'end') ? 1 : 0]);
  },
  // the stand behind the run-up
  stand(st, t, X0, X1) {
    const y = JV.G - JV_FAR, cw = 59; for (const [i, lawn] of [[0, 1], [-1, 0], [1, 0]]) {
      const X = JV.X0 - 944 + i * 944, l = lawn ? 110 : 6, w = lawn ? 1164 : 956, h = lawn ? 376 : 318, name = lawn ? 'lawn' : 'tribune', T0 = y - h; if (X - l > X1 || X - l + w < X0) continue; const A = this.pic(name, w, h, [0, 0, 0], { l, t: lawn ? 54 : 6, res: 1.15, K: HDpen }), B = this.pic(name, w, h, [0, 0, 1], { l, t: lawn ? 54 : 6, res: 1.15, K: HDpen });
      this.paste(A, X - l, T0); if (B.wait || reduceMotion) continue; const k = B.width / w; for (let j = 0; j < 16; j++) { const q = i * 16 + j; if (Math.sin(t * 2.1 - q * 0.22) > 0.86 || Math.sin(t * 8 + q * 2.4 + (q * q) % 7) > (st.cheer > 0.2 ? 0 : 0.94)) ctx.drawImage(B, (l + j * cw) * k, 0, cw * k, B.height, X + j * cw, T0, cw, h); }
      if (lawn) for (const r of [0, 1]) this.put('flag', X + 432 + (r ? 46 : -46) + 2, T0 + 74, 60, 44, 5, 8, [r, reduceMotion ? 0 : Math.floor(t * 7 + r) & 3], { K: HDpen });
    }
  },
  // foam where something stands in the water
  wet(x0, x1, d, t) { const y = JV.G + 14; for (let x = x0 + 8, i = 0; x < x1; x += d * 0.8, i++) QWater.foam(x + Math.sin(t * 1.3 + i * 2) * 4, y + (i % 3) * 2.4 + Math.sin(t * 2 + i) * 1.6, 9 + (i * 7) % 6, i, QWater.FALL, 0.9); },

  // ---------- what is in the way
  solid(st, q, i, t) {
    const G0 = JV.G, c = Quill.raw(ctx), h = G0 - q.y, k = q.art && q.art.replace(/\d+$/, '');
    if (q.k === 'line') { // the washing over the alley: a hook in the wall, a post where the next roof is lower
      const n = st.solids[i + 1], x1 = q.x + q.w, u = st.T - (q.sq || -9), s = u < 0.6 ? Math.sin(u * 26) * 20 * (0.6 - u) : 0, m = u < 0.6 && q.sx || q.x + q.w / 2; if (n && n.y > q.y - 2) this.put('post', x1 + 6, n.y - 4, 30, n.y - q.y + 40, 15, n.y - q.y + 26, [n.y - q.y - 4]); const X2 = n && n.y > q.y - 2 ? x1 + 6 : x1, sag = 13 + s;
      GAMES.cord(ctx, q.x, q.y, X2, q.y, sag, 2.4, '#d8c8a4'); for (let j = 0; j < 7; j++) { const v = (j + 0.7) / 7.4, X = q.x + q.w * v, Y = q.y + 4 * v * (1 - v) * sag; if (u < 0.6 && Math.abs(X - m) < 16) continue; this.put('wash', X, Y, 60, 74, 30, 6, [(j * 3 + i) % 5], { rot: Math.sin(t * 2.4 + j * 1.3) * 0.09 }); } return;
    }
    const [l, r, o] = JV_WIDE[k] || [30, 30, 40], base = k === 'cargo' || k === 'tug' ? 34 : 26, w = q.pw || q.w, dx = q.dx || 0, x = q.x + dx; c.fillStyle = 'rgba(30,20,28,0.26)'; if (st.id !== 'harbour') { c.beginPath(); c.ellipse(x + w / 2 - 16, G0 + 6, w * 0.54, 13, 0, 0, 6.3); c.fill(); }
    if (k === 'mill') this.put('vanes', x + w / 2, q.y + 66, 330, 330, 165, 165, [], { rot: t * 1.1 });
    this.paste(this.pic(JV_NAME[k] || k, w + l + r, h + o + base, k === 'gate' ? [w, q.a - q.y, q.b - q.y, h, i] : [w, h, i], { l, t: o, res: 1.15 }), x - l, q.y - o);
    if (st.id === 'harbour') { this.wet(x - (k === 'light' ? 70 : 6), x + w + (k === 'light' ? 70 : 10), 26, t); if (k === 'light') Lumen.lamp(x + w / 2, q.y + 48, 200, '#ffe6a8', 0.8); }
  },
  // where warm air comes from: a fire, a chimney, a whale, a hot spring
  source(st, q, t) {
    const x = q.x + q.w / 2, G0 = JV.G, id = st.id; if (id === 'stadium') { this.put('flame', x, G0 - 46, 70, 80, 35, 74, [reduceMotion ? 0 : Math.floor(t * 9) % 4]); this.put('brazier', x, G0 + 4, 80, 76, 40, 70); Lumen.lamp(x, G0 - 60, 170, '#ffc070', 0.7); }
    else if (id === 'roofs') { const y = this.foot(st, x); this.put('stack', x, y - 8, 100, 130, 50, 124); if (!reduceMotion) for (let i = 0; i < 9; i++) { const u = (t * 0.17 + i / 9) % 1; ctx.globalAlpha = 0.6 * (1 - u) * Math.min(1, u * 8); GAMES.puff(JV_CLOUD.roofs, i % 3, x + u * 50 + Math.sin(i * 2.6) * 9 * u, y - 122 - u * 150, 34 + u * 84); ctx.globalAlpha = 1; } }
    else if (id === 'harbour') { const b = Math.sin(t * 1.4) * 4; if (!reduceMotion) for (let i = 0; i < 18; i++) { const u = (t * 0.9 + i / 18) % 1, s = (i % 3 - 1); QWater.foam(x + s * u * 38, G0 - 34 + b - Math.sin(u * 2.4) * 92, 7 + u * 9, i, QWater.FALL, 1 - u * 0.6); } this.put('whaleback', x, G0 + 8 + b, 230, 80, 115, 54); this.wet(x - 116, x + 112, 24, t); }
    else { this.put('spring', x, G0 + 2, 190, 70, 95, 42); if (!reduceMotion) for (let i = 0; i < 14; i++) { const u = (t * 0.42 + i / 14) % 1; ctx.globalAlpha = 0.8 * (1 - u) * Math.min(1, u * 6); GAMES.puff(JV_CLOUD.stadium, i % 3, x + Math.sin(i * 2) * 20 * u, G0 - 16 - u * 230, 36 + u * 90); ctx.globalAlpha = 1; } }
  },
  warm(q, t) { const y1 = JV.G - (q.h0 || 90), h = y1 - q.y, n = Math.max(6, Math.round(h / 72)); for (let i = 0; i < n; i++) { const u = (t * 0.2 + i / n) % 1, a = Math.sin(u * 3.14), x = q.x + q.w * (0.5 + 0.34 * Math.sin(i * 2.4)); ctx.globalAlpha = 0.7 * a; this.put('wisp', x + Math.sin(t * 1.6 + i) * 7, y1 - u * (h - 90), 90, 130, 45, 126, [i % 3], { s: 0.9, sx: i & 1 ? -1 : 1 }); } ctx.globalAlpha = 1; Lumen.warp(q.x, q.y, q.w, h, 1.2, 'heat'); },
  stream(st, q, t) {
    const h = q.y1 - q.y0, n = Math.round(q.w * h / 9500), c = Quill.raw(ctx); for (let i = 0; i < n; i++) { const k = hash(i, 8), u = ((k % 100) / 100 + t * 0.62) % 1, x = q.x - 60 + u * (q.w - 200), y = q.y0 + 16 + (i + 0.5) * (h - 32) / n; ctx.globalAlpha = Math.min(1, Math.sin(u * 3.14) * 1.3) * 0.85; this.put('gust', x, y - 30, 304, 74, 0, 0, [i % 3], { s: 0.8 }); }
    if (!reduceMotion) for (let i = 0; i < 6; i++) { const k = hash(i, 19), u = ((k % 100) / 100 + t * 0.7) % 1, x = q.x + u * q.w, y = q.y0 + 14 + (k >>> 7) % Math.max(1, h - 28) + Math.sin(t * 5 + i) * 9; ctx.globalAlpha = Math.sin(u * 3.14); if (st.id === 'storm') this.put('straw', x, y, 36, 20, 18, 10, [i % 3], { rot: t * 4 + i }); else { c.save(); c.translate(x, y); c.rotate(t * 5 + i); QB.leaf(c, -5, 0, 11, 0, ['#7f8f4a', '#c08a3a', '#a8603a'][i % 3]); c.restore(); } } ctx.globalAlpha = 1;
  },
  twister(q, t) {
    const T = reduceMotion ? 0 : G.mst.T, X = q.x0 + Math.sin(T * 0.8 + q.x0) * 90, y1 = JV.G + 6, h = 900, at = u => X + Math.sin(u * 5 - t * 2.2) * 26 * (0.15 + u), wide = u => (0.13 + Math.pow(u, 1.7) * 0.8) * q.w, cv = this.pic('funnel', 260, h, [Math.floor(t * 11) % 4], { res: 1.1 }), P = { id: 'jvdust', lite: '#d8c896', mid: '#b0a07c', dark: '#7c7058' };
    const dust = f => { for (let i = 0; i < 8; i++) { const a = t * 3.4 + i * 0.785, d = Math.sin(a); if (d > 0 === f) GAMES.puff(P, i % 3, X + Math.cos(a) * q.w * 0.42, y1 + 8 + d * 9, 84 + (i & 1) * 22); } }, bits = f => { for (let i = 0; i < 12; i++) { const a = t * 5 + i * 1.9, u = 0.04 + (i % 6) * 0.13; if (Math.sin(a) > 0 === f) this.put('straw', at(u) + Math.cos(a) * (wide(u) + 16), y1 - 14 - u * h + Math.sin(a) * 14, 36, 20, 18, 10, [i % 4], { rot: a * 2, s: f ? 1.35 : 1 }); } }; dust(false); bits(false);
    // cut into slices that sway one after the other
    if (!cv.wait) { const n = 60, k = cv.height / h, d = h / n, sx = q.w / 150; for (let i = 0; i < n; i++) { const v = i * d; ctx.drawImage(cv, 0, v * k, cv.width, (d + 0.8) * k, at(1 - (v + d / 2) / h) - 130 * sx, y1 - h + v, 260 * sx, d + 0.8); } } dust(true); bits(true);
  },
  // what holds a ring: a pole, a rope from the rock over it, or two gas balloons on a line
  holder(st, q, t) {
    const y1 = q.y + q.r + 9, y0 = q.y - q.r - 9, c = Quill.raw(ctx), gate = st.solids.find(s => s.k === 'gate' && q.x > s.x && q.x < s.x + s.w); if (gate) { GAMES.cord(ctx, q.x, gate.a - 6, q.x, y0 + 3, 0, 3.4, '#c0a272'); return; }
    const f = this.foot(st, q.x), F = f + (f < JV.G ? -4 : 6), l = F - y1; if (l < 262) { this.put('pole', q.x, F + (st.id === 'harbour' ? 6 : 0), 30, l + 24, 15, l + 14, [Math.round(l)]); if (st.id === 'harbour' && f === JV.G) this.wet(q.x - 16, q.x + 26, 20, t); return; }
    const sw = Math.sin(t * 1.1 + q.x) * 3; for (const [d, h, col] of [[-19, 40, 0], [18, 54, 1]]) { GAMES.cord(ctx, q.x, y0 + 3, q.x + d + sw, y0 - h, 0, 1.4, '#c8b48a'); this.put('gasBag', q.x + d + sw, y0 - h, 60, 80, 30, 74, [(Math.floor(q.x / 70) + col) % 3, 25], { K: DVpen }); }
    c.strokeStyle = 'rgba(42,31,26,0.75)'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(q.x, y1 - 2); c.quadraticCurveTo(q.x + 14 + sw * 3, (y1 + F) / 2, q.x + 6, F - 14); c.stroke(); c.strokeStyle = 'rgba(214,194,150,0.7)'; c.lineWidth = 0.8; c.stroke(); if (st.id === 'harbour' && f === JV.G) { const b = Math.sin(t * 2 + q.x) * 3; GAMES.put(GAMES.art('jv_cask', 44, 44, c => QB.barrel(Quill.raw(c), 22, 40, 34, {})), q.x - 16, F - 24 + b, 44, 44); this.wet(q.x - 14, q.x + 26, 20, t); } else this.put('sandbag', q.x + 6, F + 2, 36, 28, 18, 23);
  },
  bird(id, x, y, f, o) { if (id === 'harbour') this.put('gull', x, y, 90, 74, 45, 38, [f / 8], Object.assign({ K: DVpen, s: 1.15 }, o)); else this.put('bird', x, y, 110, 92, 55, 48, [JV_BIRD[id], f / 8], o); },
  smoke(col, k, x, y, s) { this.put('smoke', x, y, 120, 110, 60, 64, [col, k], { s: s / 60 }); },

  draw() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock, L = JV.X0, G0 = JV.G, X0 = Cam.x, X1 = Cam.x + W / Cam.z, water = st.id === 'harbour'; if (!st.P) return;
    this.land(st, t, X0, X1); for (const q of st.items) if (q.k === 'kite' && this.see(q.x0 - 160, 220)) { const b = Math.sin(t * 1.8 + q.x0) * 3, x = q.x0 - 160; this.put('dinghy', x, G0 - 20 + b, 170, 110, 90, 86, [Math.floor(q.x0) % 3], { rot: Math.sin(t * 1.3 + q.x0) * 0.04 }); this.wetAt(x - 58, x + 60, G0 - 10, t); }
    for (const q of st.items) if (q.k === 'therm' && st.id !== 'roofs' && this.see(q.x + q.w / 2, 260)) this.source(st, q, t);
    st.solids.forEach((q, i) => { if (this.see(q.x + q.w / 2, q.w / 2 + 170)) this.solid(st, q, i, t); }); for (const q of st.items) if (q.k === 'therm' && st.id === 'roofs' && this.see(q.x + q.w / 2, 200)) this.source(st, q, t);
    for (let m = 10; m < 260; m += 10) { const x = L + m * JV.M, big = m % 50 === 0; if (!this.see(x, 60) || !big && m % 20) continue; const s = st.solids.find(q => q.k !== 'line' && x > q.x - 44 && x < q.x + q.w + 44); let y = G0 - 34; if (s) { if (s.k === 'gate' || !/house|mesa/.test(s.art) || x < s.x + 40 || x > s.x + s.w - 40) continue; if (st.items.some(q => q.k === 'therm' && Math.abs(q.x + q.w / 2 - x) < 90)) continue; y = s.y - 10; } const float = water ? 1 : 0; this.put('mark', x, y + (float ? 16 + Math.sin(t * 2 + m) * 3 : 0), 90, 84, 45, 70, [m, big ? 1 : 0, float]); if (float) this.wetAt(x - 14, x + 18, y + 24, t); }
    const gx = L + JV.goal; if (this.see(gx, 420)) { if (!water) { const c = Quill.raw(ctx); c.fillStyle = 'rgba(30,20,28,0.26)'; c.beginPath(); c.ellipse(gx + 170, G0 + 8, 130, 12, 0, 0, 6.3); c.fill(); } this.paste(this.pic('tower', 300, 1100, [980], { l: 60, t: 1075, res: 1.1 }), gx + 52 - 60, G0 + 4 - 1075); if (water) this.wet(gx + 100, gx + 260, 26, t); }
    for (const q of st.items) if (q.k === 'ring' && this.see(q.x, 120)) this.holder(st, q, t); else if (q.k === 'bolt' && this.see(q.x, 60)) this.put('rod', q.x, G0 + 4, 60, 170, 30, 158, [120]);
    for (const q of st.items) if (q.k === 'therm' && this.see(q.x + q.w / 2, 200)) this.warm(q, t); else if (q.k === 'jet' && this.see(q.x + q.w / 2, q.w / 2 + 60)) this.stream(st, q, t); else if (q.k === 'twist' && this.see(q.x, 330)) this.twister(q, t);
    for (const q of st.items) if (this.see(q.x, 220)) this.item(st, q, t, -1);
    for (const f of st.f) if (f.ph === 'stuck' && !f.goal) this.signal(st, f, t); for (const f of [...st.f].sort((a, b) => a.y - b.y)) this.rider(st, f, t);
  },
  wetAt(x0, x1, y, t) { for (let x = x0 + 8, i = 0; x < x1; x += 22, i++) QWater.foam(x + Math.sin(t * 1.3 + i * 2) * 3, y + Math.sin(t * 2 + i) * 1.2, 11 + (i * 5) % 7, i, QWater.FALL, 0.95); },
  // the mark to beat: a signal light where that javelin came down, its smoke in the colour of its rider
  signal(st, f, t) { const u = Math.min(1, (st.T - (f.at || 0)) / 1.6), x = f.top ? f.top[0] : f.x + 26, y = f.top ? f.top[1] : f.y + 6, col = PCOL[f.id]; if (!st.P.water || y < JV.G - 20) this.put('flare', x, y, 30, 90, 15, 80, [col]); for (let i = 0; i < 16; i++) { const k = reduceMotion ? (i + 0.5) / 16 : (t * 0.13 + i / 16) % 1; if (k > u) continue; ctx.globalAlpha = Math.min(1, k * 9) * (1 - k) * 0.95; this.smoke(col, i & 1, x + Math.sin(k * 7 + t * 0.6) * 24 * k + k * 40, y - 78 - k * 640, 26 + k * 78); } ctx.globalAlpha = 1; },
  item(st, q, t, half) {
    const T = st.T, c = Quill.raw(ctx);
    if (q.k === 'ring') { const pop = Math.min(...q.got.map(g => (g > 0 ? T - g : 9))), all = q.got[0] && q.got[1], s = pop < 0.4 ? 1 + pop * 0.7 : 1; GAMES.hoop(q.x, q.y, (q.r + 8) * s, '#ffcb3d', half, t, { tall: true, a: all ? 0.4 : 1 }); }
    else if (half > 0) return;
    else if (q.k === 'gem') { if (q.got[0] && q.got[1]) return; ctx.globalAlpha = q.got[0] || q.got[1] ? 0.55 : 1; const y = q.y + Math.sin(t * 2.2 + q.x) * 7, x = q.x + Math.sin(t * 1.1 + q.x) * 6; ctx.drawImage(softPuff('#f4f0da'), x - 36, y - 36, 72, 72); this.put('feather', x, y, 70, 80, 35, 40, [], { rot: Math.sin(t * 1.6 + q.x) * 0.4, s: 1.15 }); ctx.globalAlpha = 1; }
    else if (q.k === 'bal') { if (!q.pop) GAMES.put(GAMES.art('dvBalloons', 80, 110, g => { g.translate(40, 42); DVpen.balloons(Quill.raw(g)); }), q.x - 48, q.y - 50 + Math.sin(t * 2 + q.x) * 4, 96, 132); }
    else if (q.k === 'gull') this.bird(st.id, q.x, q.y, reduceMotion ? 2 : Math.floor(t * 13 + q.x) % 8, { rot: clamp(Math.cos(T * q.w + q.x) * 0.3, -0.3, 0.3) });
    else if (q.k === 'kite') { const a = Math.cos(T * 1.1 + q.y0) * 0.4, i = Math.floor(q.x0) & 3, hx = q.x0 - 146, hy = JV.G - 72 + Math.sin(t * 1.8 + q.x0) * 3; c.strokeStyle = 'rgba(42,31,26,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q.x, q.y); c.quadraticCurveTo((q.x + hx) / 2 + 40, (q.y + hy) / 2 + 60, hx, hy); c.stroke(); c.strokeStyle = 'rgba(246,238,214,0.8)'; c.lineWidth = 0.8; c.stroke(); ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(a); let px = 0, py = 38; for (let k = 1; k < 7; k++) { const x = Math.sin(t * 5 - k * 0.9) * k * 3.4, y = 38 + k * 14; c.strokeStyle = '#3a281f'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); this.put('bow', x, y, 26, 18, 13, 9, [k + i], { rot: Math.sin(t * 5 - k) * 0.4 }); px = x; py = y; } this.put('kite', 0, 0, 70, 100, 35, 50, [i], { s: 1.15 }); ctx.restore(); }
    else if (q.k === 'globe') { const u = T - (q.sq || -9), s = u < 0.5 ? Math.sin(u * 22) * 0.16 * (0.5 - u) * 2 : 0, cv = this.pic('globe', 200, 260, [Math.floor(q.x / 100) % 3], { l: 100, t: 104, res: 1.3 }); if (cv.wait) return; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(1 + s, 1 - s); ctx.drawImage(cv, -100, -104, 200, 260); ctx.restore(); }
    else if (q.k === 'bolt') {
      const u = jvBolt(q, T), y = q.y, y1 = JV.G - 134, dx = Math.sin(t * 0.9 + q.x) * 4, jag = (n, a, sd) => { const L = [q.x + dx * 0.5, y + 8]; for (let i = 1; i <= n; i++) L.push(q.x + (i === n ? 0 : hash(i + (q.x | 0), sd) % (a * 2) - a), y + 8 + (y1 - y - 8) * i / n); return L; }, n = Math.max(4, Math.round((y1 - y) / 44));
      if (u > 0 && u <= 1 && !reduceMotion) { const sd = Math.floor(T * 11); if (sd % 3) { const L = jag(n, 16, sd), a = Math.floor(u * n) * 2 + 2; Quill.line(c, L.slice(0, Math.max(4, a)), 2, `rgba(232,240,248,${0.35 + u * 0.5})`, { a: 0, b: 0.6, wob: 0 }); } const S = []; for (let i = 0; i < 6; i++) { const a = (hash(i, sd) % 63) / 10, r = 9 + u * 20; S.push([q.x + Math.cos(a) * 6, y1 + 6 + Math.sin(a) * 6, q.x + Math.cos(a) * r, y1 + 6 + Math.sin(a) * r]); } Quill.lines(c, S, 2.2, '#fbeeb4', { a: 0, b: 0.6, wob: 0 }); }
      if (u > 0) Lumen.lamp(q.x, y1, 60 + u * 60, '#ffeab0', 0.5 + u * 0.4);
      if (u === 2) { const sd = Math.floor(T * 16), L = jag(n, 22, sd); for (const [w, cl] of [[18, 'rgba(176,200,236,0.4)'], [9, '#38415c'], [6.4, '#f6f4e2'], [2.6, '#ffffff']]) Quill.line(c, L, w, cl, { a: 0, b: 0.1, wob: 0 }); for (const i of [1, 2]) { const k = i * 4, x = L[k], Y = L[k + 1]; if (Y) Quill.line(c, [x, Y, x + (i & 1 ? 26 : -24), Y + 30, x + (i & 1 ? 34 : -44), Y + 66], 3.4, '#f6f4e2', { a: 0, b: 0.8, wob: 0 }); } for (let i = 0; i < 3; i++) Lumen.lamp(q.x, y + 100 + i * 200, 300, '#dfe8f4', 1.3); }
      this.put('thunder', q.x + dx, y, 300, 180, 150, 118, [0], { own: 1 }); if (u > 0) { ctx.globalAlpha = u === 2 ? 1 : (0.2 + u * 0.5) * (0.6 + 0.4 * Math.sin(T * 24)); this.put('thunder', q.x + dx, y, 300, 180, 150, 118, [1], { own: 1 }); ctx.globalAlpha = 1; }
    }
  },
  rider(st, f, t) {
    const S = 1.18, c = Quill.raw(ctx), own = DV_COL[f.id], jav = o => this.put('javelin', 0, 0, 170, 44, 85, 22, [f.id], Object.assign({ k: 2 }, o)), up = st.P.up || 0; if (st.id === 'storm') Lumen.lamp(f.x, f.y - 10, 150, '#fff0d8', 0.4);
    // its shadow on whatever is under it: how high am I?
    if (f.ph === 'fly') { const F = this.foot(st, f.x), h = F - f.y; if (h > 0 && h < 520 && !(st.P.water && F === JV.G)) { const u = h / 520; c.fillStyle = `rgba(28,18,26,${0.36 * (1 - u)})`; c.beginPath(); c.ellipse(f.x, F + 1, 64 * (1 - u * 0.5), 6 * (1 - u * 0.4), 0, 0, 6.3); c.fill(); } }
    const n = f.tail.length; if (n > 3) { const hot = f.gust > 0 || f.v > 620, L = []; for (let j = 0; j < 3; j++) { const q = []; for (let k = j * 4; k < n; k += 2) q.push(f.tail[k][0], f.tail[k][1] + (j - 1) * (hot ? 8 : 5) * (k / n) + Math.sin(k * 0.7 + j) * 1.4); if (q.length > 5) L.push(q); } Quill.lines(c, L, hot ? 7 : 4.4, rgbaOf(hexOf(hot ? own[0] : own[1]), hot ? 0.8 : 0.6), { smooth: true, a: 0.8, b: 0.1, wob: 0 }); if (hot) Quill.lines(c, L.slice(0, 2), 2.2, 'rgba(255,244,210,0.95)', { smooth: true, a: 0.7, b: 0.1, wob: 0 }); }
    if (f.ph === 'run') { const m = (G.match && G.match.phase === 'live') ? f.v : 0; c.fillStyle = 'rgba(28,18,26,0.36)'; c.beginPath(); c.ellipse(f.x - 3, f.y + 1, 20, 5, 0, 0, 6.3); c.fill(); ctx.save(); ctx.translate(f.x + 4, f.y - 38 * S); ctx.rotate(-0.2 + Math.sin(f.x * 0.05) * 0.03); jav(); ctx.restore(); GAMES.hero(f.id, f.x, f.y, { s: S, vx: m, face: 1, mood: m ? 'fierce' : 'happy', hands: [[-8, -34], [11, -17 + Math.sin(f.x * 0.05) * 3]] }); return; }
    const spin = f.spin > 0 ? Math.sin(f.spin * 28) * 0.5 * f.spin : 0, wob = f.ph === 'stuck' && !f.goal ? Math.sin(f.wob * 26) * 0.16 * Math.min(1, f.wob) : 0, a = -f.a + spin + wob, sea = f.ph === 'stuck' && !f.goal && st.P.water && f.y > JV.G - 20, X = f.x, Y = f.y + (sea ? Math.sin(t * 2 + f.id) * 5 + 14 : 0);
    ctx.save(); ctx.translate(X, Y); ctx.rotate(a); if (f.ph === 'stuck') ctx.translate(-64, 0);
    // the feathers they still have are stuck in the binding behind the rider
    if (f.ph === 'fly') for (let i = f.gems; i-- > 0;) this.put('feather', -36 - i * 11, -17, 70, 80, 35, 40, [], { s: 0.62, rot: -1.15 - i * 0.16 + Math.sin(t * 17 + i * 2) * 0.05 });
    jav(); ctx.restore(); if (sea) this.wetAt(X - 24, X + 26, JV.G + 2, t);
    // the rider: lying flat in a dive, sitting up in a climb, swinging from the shaft once it stuck
    const C = Math.cos(a), s = Math.sin(a); if (f.ph === 'stuck') { const bx = X - 92 * C, by = Y - 92 * s, lose = G.match && G.match.phase === 'end' && G.match.end.winner !== f.id; GAMES.hero(f.id, bx, by + 36 * S, { s: S, rot: Math.sin(st.T * 3 + f.id) * 0.22, face: 1, pose: 'hang', air: true, vy: 0, mood: lose ? 'sad' : 'happy' }); return; }
    const k = -10, bx = X + k * C + 3 * s, by = Y + k * s - 3 * C + 3; GAMES.hero(f.id, bx, by, { s: S, rot: a * 0.86, face: 1, pose: 'sit', air: true, vx: 260, vy: 0, stun: f.bonk > 0.2, mood: f.bonk ? 'scared' : f.zap && st.T - f.zap < 0.6 ? 'wow' : f.a < -0.35 ? 'fierce' : f.v > 600 ? 'happy' : f.v < 290 ? 'scared' : null, hands: f.a > 0.5 && f.v > 420 ? [[15, -4], [-6, -30]] : [[15, -4], [12, -3]] });
    if (f.dr > 0.3) { const L = []; for (let i = 0; i < 4; i++) { const u = (t * 3 + i / 4) % 1, y = Y - 28 + i * 18; L.push([X + 60 + u * 60, y, X + 78 + u * 60, y - 1, X + 100 + u * 60, y]); } Quill.lines(c, L, 2.4, `rgba(255,250,228,${0.75 * f.dr})`, { smooth: true, a: 0.6, b: 0.4, wob: 0 }); } void up;
  },
  drawTop() {
    const st = G.mst, t = reduceMotion ? 0 : G.clock, c = Quill.raw(ctx); if (!st.P) return; for (const q of st.items) if (q.k === 'ring' && this.see(q.x, 120)) this.item(st, q, t, 1);
    // right in front of us, as long as we are near the ground
    const low = JV.G + this.low(Cam.z) - (Cam.y + H / Cam.z), v = Math.max(...st.f.map(f => (f.ph === 'fly' ? f.v : 0))); GAMES.front(); const P = 1600, cv = this.pic('near', P, 120, [['stadium', 'roofs', 'harbour', 'storm', 'canyon'].indexOf(st.id)], { own: 1, res: 1.05 }), y = H - 84 + low * Cam.z * 1.3 + (G.match && G.match.phase === 'end' ? 60 : 0); if (!cv.wait && y < H) for (let x = ((-Cam.cx * 1.35 * Cam.z) % P + P) % P - P; x < W; x += P) if (x + P > 0) ctx.drawImage(cv, x, y, P + 1, 120);
    if (reduceMotion) return; if (v > 380) { const L = [], a = clamp((v - 380) / 500, 0, 0.55); for (let i = 0; i < 16; i++) { const h = hash(i, 71), sp = W + 340, x = ((((h >>> 8) % 1500) - Cam.cx * Cam.z * (1.4 + (h % 5) * 0.12)) % sp + sp) % sp - 170, Y = (h % 1000) / 1000 * H, l = 60 + v * 0.13; L.push([x, Y, x + l / 2, Y - 1, x + l, Y]); } Quill.lines(c, L, 1.8, `rgba(255,250,232,${a})`, { a: 0.6, b: 0.6, wob: 0 }); }
    if (st.id === 'storm') for (const [f, a, w] of [[0, 0.3, 1.1], [1, 0.42, 1.8]]) { c.strokeStyle = `rgba(214,226,236,${a})`; c.lineWidth = w; c.beginPath(); for (let i = f; i < 100; i += 2) { const h = hash(i, 9), y2 = (t * (1000 + h % 500) + (h >>> 5) % 700) % 700 - 80, x = (h >>> 11) % 1200 - Cam.cx * (0.3 + f * 0.3) - y2 * 0.3, X = ((x % 1200) + 1200) % 1200 - 60, l = 24 + f * 16; c.moveTo(X, y2); c.lineTo(X - l * 0.3, y2 + l); } c.stroke(); }
  },
  hud() {
    const st = G.mst, L = JV.X0; if (!st.f || G.mode !== 'play') return; const c = Quill.raw(ctx), w = 460, x0 = W / 2 - w / 2, y = H - 24, top = JV.goal / JV.M;
    // the whole field: both marks on their way to the tower
    if (st.f.some(f => { const X = (f.x - Cam.x) * Cam.z, Y = (f.y - Cam.y) * Cam.z; return f.ph === 'fly' && Y > H - 74 && Math.abs(X - W / 2) < w / 2 + 130; })) ctx.globalAlpha = 0.3;   // (somebody is flying behind it)
    Quill.tag(x0 - 92, y - 15, w + 184, 30); c.fillStyle = 'rgba(240,226,190,0.4)'; c.fillRect(x0, y - 1, w, 2); for (let m = 50; m < top; m += 50) c.fillRect(x0 + w * m / top - 1, y - 6, 2, 12); for (const [r, col] of [[8, '#efe2c2'], [6, '#46688c'], [4.2, '#b04a36'], [2.2, '#d8a83e']]) { c.fillStyle = col; c.beginPath(); c.arc(x0 + w, y, r, 0, 6.3); c.fill(); }
    st.f.forEach((f, i) => { const d = f.d || this.dist(f), X = x0 + w * clamp(d / top, 0, 1), col = hexOf(PCOL[i]); c.fillStyle = col; c.strokeStyle = '#1e1614'; c.lineWidth = 1.6; c.beginPath(); c.arc(X, y + (i ? 4 : -4), 6.4, 0, 6.3); c.fill(); c.stroke(); text(d.toFixed(0) + ' m', i ? x0 + w + 80 : x0 - 80, y + 1, 18, PCOL[i], i ? 'right' : 'left'); }); ctx.globalAlpha = 1;
    if (G.match && G.match.phase === 'live') st.f.forEach((f, i) => { if (f.ph === 'run') { const left = L - f.x, at = { at: [f.x - (i ? 96 : 0), f.y - (i ? 0 : 40)] }; if (left > 150) { if (left < JV.back - 100) HUD.prompt(i, 'right', 'Run!', at); } else HUD.prompt(i, 'jump', 'Throw!', at); } else if (f.ph === 'fly') { const far = f.x - L; if (f.slow > 0.25) HUD.prompt(i, 'down', 'Too slow! Dive'); else if (far < 1500) { if (far > 420) HUD.prompt(i, ['jump', 'down'], 'Nose'); } else if (f.gems && !st.stat.gusts[i] && far < 3600) HUD.prompt(i, 'act', 'Gust!'); } });
  },
});

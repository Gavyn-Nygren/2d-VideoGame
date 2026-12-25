/* Pip & Bo - Backdrop: painted, layered scenery behind a level (Dec 2026).

   A scene is a sky, drifting clouds and a few painted strips that slide at their own speeds as the camera moves (and sink
   as it climbs), made with the painters in js/brush.js. Each strip repeats sideways and is painted once into a picture.
   Backdrop.scene(name, def):
     sky(c, w, h, R)        the still sky, w x h = the screen (960 x 540)
     clouds: { n, y: [top, bottom], w: [narrow, wide], pal, speed, par, paint: a painter of your own instead of Brush.cloud }
     layers: [ { par: 0.1,             how fast it slides (0 = never, 1 = with the ground)
                 w: 1.6,               its width in screens before it repeats
                 tall: 0,              px it goes on above the picture (y down to -tall), for tree tops and cliffs that must
                                       not end when the camera climbs
                 blur: 0,              out of focus by this many px (far layers and very near ones)
                 paint(c, w, h, R, p)  paint it; ground goes all the way down; p(x, half, fn) paints a prop so that it
                                       wraps round the strip's ends (= Brush.wrap)
               }, ... ]                from far to near
     live(t, at)            moving things over the layers: at(k, x, y) -> { x, y, s, on } where that spot of layer k is now
     front: [ layer, ... ]  things close to the lens, drawn over the level (par > 1). Only with the moving camera; keep
                            them along the very bottom and top so they never hide play
   Which scene a level gets: def.theme.scene, else SCENE_OF[world], else 'hills', which paints the world's own colours
   (skyTop, skyBot, hillFar, hillNear) as rolling, wooded land. theme.scene: 'old' keeps the backdrop from before.
   A level whose mode has a backdrop() hook paints its own: it may call Backdrop.draw('name') inside it.
   A level that goes from scene to scene lists them in order in def.scenes: ['a', 'b', 'c'], and the next one is then
   painted ahead of time. With def.scenesInTurn: true (5-3, 5-4: six or seven of them) the painters in the background leave the
   later scenes until then too, so that they don't all lie ready at once. */
'use strict';

const SCENES = {};
const SCENE_OF = { 0: 'meadow' };
const Backdrop = {
  cache: new Map(), open: new Map() /* scenes the painters are still at */, keepN: 4, last: null /* the scene drawn last */, job: null, _t: 0, _warmed: {}, _up: new Set(),
  scene(name, def) { SCENES[name] = def; },
  pick() { const n = C.scene || SCENE_OF[THEME_W] || 'hills'; return n === 'old' || artPlain() ? null : SCENES[n] ? n : 'hills'; },
  // a hand-drawn level (def.drawn, js/quill.js) gets the scene 'name*' where there is one: the same place as a pen would draw it
  def(name) { return Quill.on() && SCENES[name + '*'] || SCENES[name]; },
  key(name) { return name + '|' + (Quill.on() ? 'Q' : '') + canvas.width + '|' + (name === 'hills' ? [C.skyTop, C.skyBot, C.hillFar, C.hillNear, C.sun, sceneKit()].join() : C.sceneKey || ''); },
  pic(w, h, res, paint) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * res); cv.height = Math.ceil(h * res); const c = cv.getContext('2d'); c.scale(res, res); Quill.whole(() => paint(c)); return cv; },
  // the painted scene, ready to draw (the ones used last are kept: four, or ten on a PC with memory for them)
  get(name) {
    const k = this.key(name), b = this.cache.get(k), J = this.job; this._up.add(name); this.last = name;
    if (b) { this.cache.delete(k); this.cache.set(k, b); return b; }
    const n = J && J.k === k ? J : this.begin(name, k);
    if (Painters.on && Quill.helped() && this.sent(n)) return n.b;
    if (Quill.opens) { this.job = n; let done = false; do done = n.steps.next().done; while (!done && !Quill.over()); if (done) return this.finish(n); Quill.waits(); return n.b; } // (a drawn level that opens: a layer or two a frame)
    while (!n.steps.next().done);
    return this.finish(n);
  },
  begin(name, k) {
    // (two scenes at a time, one fading into the other: what the painters have handed over of either is not thrown away)
    const had = this.open.get(k); if (had && Painters.on && had.parts && had.parts.some(p => p.there)) return had;
    const S = this.def(name), b = { S, sc: Math.max(1, Math.min(2.5, canvas.width / W)), sky: null, layers: [], front: [], clouds: [] }, n = { k, name, b, parts: null, steps: this.build(b, S, b.sc) };
    this.open.delete(k); this.open.set(k, n); if (this.open.size > 6) this.open.delete(this.open.keys().next().value); return n;
  },
  finish(n) {
    if (this.job === n) this.job = null; this.open.delete(n.k);
    if (!Pictures.more(this.cache.size, this.keepN)) this.cache.delete(this.cache.keys().next().value);
    this.cache.set(n.k, n.b); return n.b;
  },
  *build(b, S, sc) { Object.assign(b, { clouds: [], layers: [], front: [] }); /* (the painters may have begun it: every cloud once) */ for (const p of this.parts(b, S, sc)) { p.set(p.make()); if (p.rest) yield; } },
  // the pictures a scene is made of, from far to near: make() paints one, set(cv) puts it in its place. b gets all its places at once
  parts(b, S, sc) {
    const parts = [{ id: 'sky', make: () => this.pic(W, H, sc, c => S.sky(c, W, H, Brush.rng(11))), set: cv => { b.sky = cv; }, rest: true }], none = b.sky = Quill.none;
    if (S.clouds) { const q = S.clouds, R = Brush.rng(q.seed || 21), n = q.n || 6; for (let i = 0; i < n; i++) { const w = R(q.w[0], q.w[1]), pw = w * 1.3, ph = w * 0.62, o = { x: (i + R(0.1, 0.9)) / q.n * (W + 400), y: R(q.y[0], q.y[1]), v: (q.speed || 5) * R(0.6, 1.4) * (w / q.w[1]), par: (q.par === undefined ? 0.05 : q.par) * (0.5 + w / q.w[1]), w: pw, h: ph, cv: none }; b.clouds.push(o); parts.push({ id: 'cloud' + i, make: () => this.pic(pw, ph, Math.min(2, sc), c => (q.paint || Brush.cloud).call(Brush, c, pw / 2, ph * 0.94, w, q.pal || {}, i * 7 + 3)), set: cv => { o.cv = cv; }, rest: i === n - 1 }); } }
    // (a copy past the strip's end is the same drawing moved over: clouds and leaves get their ragged shape from where they are)
    const mk = (L, i, w) => {
      const up = L.tall || 0, res = L.blur > 1.5 ? sc * 0.5 : sc;
      let cv = this.pic(w, H + up, res, c => { if (up) c.translate(0, up); const R = Brush.rng(101 + i * 37); L.paint(c, w, H, R, (x, half, fn) => Brush.wrap(w, x, half, X => { if (X === x) return fn(x); c.save(); c.translate(X - x, 0); fn(x); c.restore(); }, R)); });
      if (L.blur) cv = Brush.blur(cv, L.blur * res);
      return cv;
    };
    for (const [list, out, n] of [[S.layers || [], b.layers, 0], [S.front || [], b.front, 40]]) for (let i = 0; i < list.length; i++) { const L = list[i], o = { L, w: Math.round(W * (L.w || 1.5)), cv: none }; out.push(o); parts.push({ id: (n ? 'front' : 'layer') + i, make: () => mk(L, i + n, o.w), set: cv => { o.cv = Pictures.still(cv); }, rest: true }); }
    return parts;
  },
  // A hand-drawn level: the painters in the background (js/painters.js) paint its scenes. True while they are at it (what is
  // there already shows), false if the page has to do it. On the loading screen the scenery comes first (size -1)
  sent(n, later) {
    if (!n.parts) { n.parts = this.parts(n.b = Object.assign(n.b, { clouds: [], layers: [], front: [] }), n.b.S, n.b.sc); }
    for (const p of n.parts) if (!p.there) { const cv = Painters.ask('B|' + n.k + '|' + p.id, p.make, null, later, Loading.on ? -1 : undefined); if (cv === false) { this.job = null; return false; } if (cv !== true) { p.set(cv); p.there = true; } }
    if (n.parts.every(p => p.there)) this.finish(n); else this.job = n; return true;
  },
  // A level that goes from scene to scene lists them in the order they come (def.scenes: ['reef', 'kelp', 'trench']): while
  // one is up, the one after it and the one before it are painted, a layer every few frames, so walking into it never hitches
  warm() {
    const L = G.level && G.level.def.scenes, up = [...this._up]; this._up.clear(); if (!L || G.mode === 'title' || Painters.on && Loading.on) return; // (the loading screen doesn't wait for the second scene)
    if (this.job && !L.includes(this.job.name) && !up.includes(this.job.name)) this.job = null; // (left over from another level)
    if (this.job) { const J = this.job; if ((J.warm || J.parts) && Painters.on) { if (this.sent(J, true)) return; this.job = this.begin(J.name, J.k); } if (!this.job.parts && ++this._t % 4 === 0 && this.job.steps.next().done) this.finish(this.job); return; }
    for (const d of [1, -1]) for (const name of up) {
      const n = L[L.indexOf(name) + d], k = L.includes(name) && SCENES[n] && this.key(n);
      if (!k || this.cache.has(k) || performance.now() - (this._warmed[k] || -1e9) < 20000) continue; // (never round and round)
      this._warmed[k] = performance.now(); this.job = Object.assign(this.begin(n, k), { warm: n }); return;   // (by the painters in the background, or here if they don't know it)
    }
  },
  // where a layer sits: it slides with the camera, sinks as the camera climbs, and grows a little when it comes close
  spot(par, wide) {
    const z = Cam.on ? Cam.z : 1, s = 1 + (z - 1) * Math.min(1, par) * 0.7, cam = (G.camX || 0) + (Cam.on ? (W / z - W) / 2 : 0);
    const up = Cam.on ? Cam.mapH() - H / z - Cam.y : 0;
    return { s, ox: -(((cam * par) % wide) + wide) % wide, oy: Math.min(H * 0.62, up * par * 0.75) * s };
  },
  strip(q) {
    const { s, ox, oy } = this.spot(q.L.par, q.w), y = H - H * s + oy, x0 = W / 2 + (ox - W / 2) * s, up = q.L.tall || 0;
    const m = ctx.imageSmoothingEnabled, was = ctx.imageSmoothingQuality; ctx.imageSmoothingEnabled = true; if (q.L.blur) ctx.imageSmoothingQuality = 'low'; // (nothing to sharpen in a blurred one)
    for (let x = x0; x < W; x += q.w * s) if (x + q.w * s > 0) ctx.drawImage(q.cv, x, y - up * s, q.w * s + 0.6, (H + up) * s);
    if (oy < 0 && q.L.below) { ctx.fillStyle = q.L.below; ctx.fillRect(0, y + H * s - 1, W, -oy + 2); }
    ctx.imageSmoothingEnabled = m; ctx.imageSmoothingQuality = was;
  },
  draw(name) {
    const b = this.get(name), t = reduceMotion ? 0 : G.clock, S = b.S;
    if (b.sky === Quill.none) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.skyTop); g.addColorStop(1, C.skyBot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } // (still being painted)
    ctx.drawImage(b.sky, 0, 0, W, H);
    for (const q of b.clouds) { if (q.cv === Quill.none) continue; const span = W + 400, x = ((q.x + t * q.v - (G.camX || 0) * q.par) % span + span) % span - 200, up = this.spot(q.par, 1e6).oy; ctx.drawImage(q.cv, x - q.w / 2, q.y - q.h * 0.94 + up, q.w, q.h); }
    if (S.liveSky) { ctx.save(); S.liveSky(t); ctx.restore(); }
    const at = k => (x, y) => { const q = b.layers[k], { s, ox, oy } = this.spot(q.L.par, q.w); let X = W / 2 + (((x + ox) % q.w + q.w) % q.w - W / 2) * s; if (X > W + 160) X -= q.w * s; return { x: X, y: H + (y - H) * s + oy, s, on: X > -160 && X < W + 160 }; };
    b.layers.forEach((q, k) => { if (q.cv === Quill.none) return; this.strip(q); if (S.live) { ctx.save(); S.live(t, k, at(k)); ctx.restore(); } });
  },
  // what a drawn scene paints only later in the level, such as the sky of another hour (Quill.ahead asks for it early). For a level
  // with a sky of its own the painters do the scene of its loading screen
  soon() { const n = this.pick(), S = n && this.def(n); if (G.lmode && G.lmode.backdrop) { if (Painters.on) this.get(Loading.scenery(G.level.def)); return; } if (!S) return; if (S.liveSky) S.liveSky(0); if (S.live) (S.layers || []).forEach((L, k) => S.live(0, k, (x, y) => ({ x, y, s: 1, on: true }))); },
  // (render() calls this once a frame, over the level)
  drawFront() {
    this.warm();
    const n = this.pick(); if (!n || !Cam.on || G.mode === 'title' || (G.lmode && G.lmode.backdrop)) return;
    const b = this.get(n); for (const q of b.front) if (q.cv !== Quill.none) this.strip(q);
  },
};
KEPT.push(() => { Backdrop.cache.clear(); Backdrop.job = Backdrop.last = null; });
LOST.push(() => { Backdrop._warmed = {}; });
Pictures.stores.push(() => { let n = 0; for (const b of Backdrop.cache.values()) for (const p of [{ cv: b.sky }, ...b.layers, ...b.front, ...b.clouds]) if (p.cv) n += p.cv.width * p.cv.height; return n; });

/* ---------- little moving things for live() ---------- */
const BackLife = {
  birds(t, n, y, sp, col = 'rgba(40,44,80,0.55)', size = 1) { ctx.strokeStyle = col; ctx.lineWidth = 1.5 * size; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = ((i * 23 + (i % 3) * 14 + t * sp - (G.camX || 0) * 0.08) % (W + 300) + W + 300) % (W + 300) - 150, yy = y + (i % 4) * 9 + Math.sin(t * 0.6 + i) * 5, f = Math.sin(t * 6 + i * 1.7) * 2.8 * size, s = 5.5 * size; ctx.beginPath(); ctx.moveTo(x - s, yy - f); ctx.quadraticCurveTo(x - s * 0.45, yy - 2.6 * size, x, yy); ctx.quadraticCurveTo(x + s * 0.45, yy - 2.6 * size, x + s, yy - f); ctx.stroke(); } },
  smoke(t, x, y, s, col = '255,255,255') { for (let i = 0; i < 6; i++) { const u = ((t * 0.16 + i / 6) % 1); ctx.fillStyle = `rgba(${col},${0.34 * (1 - u)})`; circle(x + Math.sin(t * 0.7 + u * 5) * 5 * u * s + u * 16 * s, y - u * 46 * s, (2 + u * 8) * s); ctx.fill(); } },
  sheep(t, x, y, s, k) { const hop = Math.max(0, Math.sin(t * 0.8 + k * 2.3)) > 0.96 ? 3 : 0, g = Math.sin(t * 0.5 + k) > 0 ? 1.4 : 0; ctx.save(); ctx.translate(x, y - hop * s); ctx.scale(k & 1 ? -s : s, s); ctx.strokeStyle = '#4a4250'; ctx.lineWidth = 1.4; ctx.beginPath(); for (const d of [-4, -2, 3, 5]) { ctx.moveTo(d, -4); ctx.lineTo(d, 0); } ctx.stroke(); ctx.fillStyle = '#d9d6e2'; for (const [a, b, r] of [[-4, -6, 3.4], [0, -5.6, 4], [4, -6, 3.4]]) { circle(a, b, r); ctx.fill(); } ctx.fillStyle = '#ffffff'; for (const [a, b, r] of [[-3, -7.4, 3], [1, -7.8, 3.4], [4.4, -7, 2.6]]) { circle(a, b, r); ctx.fill(); } ctx.fillStyle = '#4a4250'; ctx.beginPath(); ctx.ellipse(8.4, -6.4 + g, 2.4, 1.9, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.restore(); },
};

/* ---------- 'meadow': World 1. A bright morning: snowy peaks, pine ridges, farmland with a windmill, big old oaks ---------- */
Backdrop.scene('meadow', {
  sky(c, w, h) { Brush.sky(c, w, h, [[0, '#2f86d8'], [0.34, '#6db7ec'], [0.62, '#b9e2f4'], [0.82, '#fdf0cf'], [1, '#ffe3b0']], { sun: [812, 96, 34, '#ffe08a'], seed: 4 }); },
  clouds: { n: 7, y: [70, 235], w: [110, 330], pal: { lite: '#ffffff', mid: '#e6eefb', dark: '#a9bfe2' }, speed: 5, par: 0.04 },
  layers: [
    { par: 0.05, w: 1.5, blur: 0.8, paint(c, w, h) { Brush.range(c, w, h, { base: 372, amp: 178, n: 8, col: '#86a8d6', lite: '#b4cdee', dark: '#6b8cc0', haze: '#bcd9ea', snow: '#ffffff', seed: 5 }); } },
    { par: 0.12, w: 1.6, blur: 0.6, paint(c, w, h, R, p) {
      const f = Brush.ridge(16, w, 350, 26, 4); for (let i = 0; i < 95; i++) { const x = R(0, w); p(x, 30, X => Brush.tree(c, X, f(x) + 9, R(28, 52), { leaf: '#6fa9a3', trunk: '#5d7f86' }, i, 'pine')); }
      Brush.hill(c, w, h, f, { top: '#86bfa6', bot: '#7fbf98', rim: '#c9ecc9', seed: 3 });
      const g = Brush.ridge(26, w, 388, 14, 3); for (let i = 0; i < 60; i++) { const x = R(0, w); p(x, 30, X => Brush.tree(c, X, g(x) + 9, R(26, 44), { leaf: '#62a588', trunk: '#4f7a70' }, i + 200, i % 4 ? 'pine' : 'oak')); }
      Brush.hill(c, w, h, g, { top: '#86c79a', bot: '#79c08e', rim: '#d3f2c0', seed: 4 });
    } },
    { par: 0.24, w: 1.8, paint(c, w, h, R, p) {
      const f = Brush.ridge(36, w, 412, 24, 3);
      Brush.hill(c, w, h, f, { top: '#93d06a', bot: '#5fb05c', rim: '#e6f9a8', tex: 'field', seed: 7 });
      // patchwork fields, a lane, hedges
      for (let i = 0; i < 7; i++) { const x = i / 7 * w + R(10, 60), y = f(x) + R(16, 34); p(x, 100, X => { c.save(); c.translate(X, y); c.transform(1, (f(x + 30) - f(x - 30)) / 60, 0, 1, 0, 0); c.fillStyle = R.pick(['#e9cf6b', '#b7d957', '#d9b75a', '#7cc05c']); c.globalAlpha = 0.8; c.beginPath(); c.ellipse(0, 0, 62, 13, 0, 0, 6.3); c.fill(); c.clip(); c.strokeStyle = 'rgba(90,110,40,0.35)'; c.lineWidth = 2; for (let k = -8; k < 9; k++) { c.beginPath(); c.moveTo(k * 9 - 12, 16); c.lineTo(k * 6 + 6, -16); c.stroke(); } c.restore(); }); }
      p(w * 0.18, 60, X => Brush.house(c, X, f(w * 0.18) + 4, 46, { roof: '#c4573f' }, 3)); p(w * 0.235, 40, X => Brush.house(c, X, f(w * 0.235) + 4, 34, { roof: '#8a5fa8', wall: '#efe6d2' }, 5));
      p(w * 0.62, 60, X => Brush.windmill(c, X, f(w * 0.62) + 4, 104, {}, null)); p(w * 0.69, 40, X => Brush.house(c, X, f(w * 0.69) + 4, 40, { roof: '#4f86b8' }, 7));
      for (let i = 0; i < 26; i++) { const x = R(0, w); if (Math.abs(x - w * 0.62) < 46 || Math.abs(x - w * 0.2) < 70) continue; p(x, 40, X => (i % 3 ? Brush.tree(c, X, f(x) + 5, R(34, 62), { leaf: R.pick(['#5fb050', '#74bd55', '#4c9f56']) }, i + 60, R.pick(['oak', 'poplar', 'birch', 'oak'])) : Brush.bush(c, X, f(x) + 6, R(22, 36), { leaf: '#58ab4f' }, i))); }
      for (const [a, b] of [[0.28, 0.42], [0.74, 0.86]]) Brush.fence(c, a * w, b * w, x => f(x) + 14, 13, '#e9dcc2', 2);
    } },
    { par: 0.42, w: 2, paint(c, w, h, R, p) {
      const f = Brush.ridge(46, w, 462, 26, 3);
      for (let i = 0; i < 13; i++) { const x = (i + R(0.1, 0.8)) / 13 * w; p(x, 90, X => Brush.tree(c, X, f(x) + 8, R(118, 190), { leaf: R.pick(['#4fa348', '#5fae46', '#3f9650']), fruit: i % 5 === 0 ? '#e8513f' : null }, i + 20, R.pick(['oak', 'oak', 'birch', 'poplar', 'blossom'].slice(0, i % 4 === 1 ? 5 : 4)))); }
      for (let i = 0; i < 18; i++) { const x = R(0, w); p(x, 40, X => Brush.bush(c, X, f(x) + 7, R(38, 64), { leaf: R.pick(['#4a9d47', '#5aac49']), berry: i % 3 ? null : '#ff8fb0' }, i + 9)); }
      Brush.hill(c, w, h, f, { top: '#6dbb4a', bot: '#3f8f46', rim: '#d5f58c', tex: 'grass', seed: 8 });
      Brush.grass(c, 0, w, x => f(x) + 3, 10, ['#4b9b45', '#69b84c', '#93d564'], 4); Brush.flowers(c, 0, w, x => f(x) + 6 + (x * 7 % 23), ['#fff6cf', '#ffd447', '#ff9fb8', '#b8a2ff', '#ffffff'], 6, 30);
      for (let i = 0; i < 5; i++) { const x = R(0, w); p(x, 30, X => Brush.rock(c, X, f(x) + 10, R(18, 34), { mid: '#a7a3b5', moss: '#86bf62' }, i + 3)); }
    } },
  ],
  live(t, k, at) {
    if (k === 1) BackLife.birds(t, 7, 150, 13);
    if (k === 2) { const w = W * 1.8, f = Brush.ridge(36, w, 412, 24, 3); let q = at(w * 0.62, f(w * 0.62) + 4 - 104 * 0.62); if (q.on) Brush.sails(ctx, q.x, q.y, 48 * q.s, '#fff7e6', t * 0.5); q = at(w * 0.18 + 12, f(w * 0.18) - 38); if (q.on) BackLife.smoke(t, q.x, q.y, 0.7 * q.s); for (let i = 0; i < 5; i++) { const x = w * (0.31 + i * 0.022 + (i % 2) * 0.01); q = at(x, f(x) + 24 + (i % 3) * 8); if (q.on) BackLife.sheep(t, q.x, q.y, 0.85 * q.s, i); } }
  },
  front: [{ par: 1.5, w: 2.6, blur: 2.4, paint(c, w, h, R, p) {
    for (let i = 0; i < 6; i++) { const x = (i + R(0.2, 0.8)) / 6 * w; p(x, 120, X => { for (let k = 0; k < 7; k++) Brush.leaf(c, X + (k - 3) * 9, h + 16, R(40, 74), -1.57 + (k - 3) * 0.27, R.pick(['#1d5a34', '#25693a', '#174d31'])); }); }
  } }],
});

/* ---------- 'hills': every world without a scene of its own, in that world's colours ---------- */
// woods in the colour of the land they stand on: darker and stronger, never grey
function hillLeaf(col, k) {
  const c = hexRgb(hexOf(col)), l = (c[0] + c[1] + c[2]) / 3, s = c.map(v => clamp(Math.round((l + (v - l) * (1.35 + k)) * (1 - k * 0.72) + [2, 0, 14][c.indexOf(v)] * k), 0, 255));
  return '#' + s.map(v => v.toString(16).padStart(2, '0')).join('');
}
Backdrop.scene('hills', {
  sky(c, w, h) {
    const sunOn = !/,\s*0\)\s*$/.test(C.sun), lum = colLum(C.skyTop), sunHex = (() => { const m = /rgba?\((\d+)\D+(\d+)\D+(\d+)/.exec(C.sun || ''); return m ? hexOf('rgb(' + m[1] + ',' + m[2] + ',' + m[3] + ')') : '#ffe7a8'; })();
    const o = { seed: 6, stars: lum < 0.28 ? 170 : 0 };
    if (sunOn) o[lum < 0.22 ? 'moon' : 'sun'] = [812, 100, 36, sunHex];
    Brush.sky(c, w, h, [[0, tMix(C.skyTop, '#1b3fa8', lum > 0.45 ? 0.16 : 0)], [0.4, tMix(C.skyTop, C.skyBot, 0.38)], [0.72, C.skyBot], [1, tTint(C.skyBot, 0.2)]], o);
  },
  get clouds() { const dark = colLum(C.skyTop) < 0.28; return { n: 6, y: [70, 225], w: [100, 290], speed: 5, par: 0.04, pal: { lite: tMix('#ffffff', C.skyBot, dark ? 0.62 : 0.12), mid: tMix(C.skyBot, dark ? C.skyTop : '#ffffff', dark ? 0.35 : 0.5), dark: tMix(C.skyTop, C.skyBot, dark ? 0.3 : 0.45) } }; },
  layers: [
    { par: 0.05, w: 1.5, blur: 0.8, paint(c, w, h) { const a = tMix(C.hillFar, C.skyBot, 0.38), dk = colLum(C.skyTop) < 0.28; Brush.range(c, w, h, { base: 376, amp: 165, n: 8, col: a, lite: tTint(a, 0.24), dark: tMix(a, C.skyTop, 0.35), haze: tMix(a, C.skyBot, 0.45), snow: dk ? null : tTint(C.skyBot, 0.55), seed: 7 }); } },
    { par: 0.13, w: 1.6, blur: 0.5, paint(c, w, h, R, p) {
      const a = tMix(C.hillFar, C.skyBot, 0.12), leaf = hillLeaf(a, 0.2), f = Brush.ridge(18, w, 354, 26, 4);
      for (let i = 0; i < 80; i++) { const x = R(0, w); p(x, 30, X => Brush.tree(c, X, f(x) + 9, R(26, 50), { leaf, trunk: tMix(leaf, '#4a3340', 0.4) }, i, i % 3 ? 'pine' : 'oak')); }
      Brush.hill(c, w, h, f, { top: a, bot: tMix(a, C.hillNear, 0.6), rim: tTint(a, 0.45), seed: 3 });
    } },
    { par: 0.26, w: 1.8, paint(c, w, h, R, p) {
      const a = tMix(C.hillFar, C.hillNear, 0.5), leaf = hillLeaf(a, 0.3), f = Brush.ridge(38, w, 408, 24, 3), kit = sceneKit(), wall = tMix('#f3e2c4', a, 0.25);
      for (let i = 0; i < 24; i++) { const x = R(0, w); p(x, 40, X => (i % 3 ? Brush.tree(c, X, f(x) + 6, R(36, 70), { leaf, trunk: tMix(leaf, '#4a3340', 0.6) }, i + 60, R.pick(['oak', 'poplar', 'birch', 'pine'])) : Brush.bush(c, X, f(x) + 6, R(24, 38), { leaf }, i))); }
      const spots = [0.08, 0.2, 0.27, 0.45, 0.58, 0.66, 0.8, 0.93];
      if (kit === 'town') spots.forEach((u, i) => p(u * w, 60, X => (i % 3 === 1 ? Brush.tower(c, X, f(u * w) + 5, 118, { wall: tMix('#cbb7c4', a, 0.3), roof: tMix('#8a4f8f', a, 0.2) }, i) : Brush.house(c, X, f(u * w) + 5, 44 + (i % 3) * 9, { wall, roof: tMix(i & 1 ? '#b5523f' : '#7a5aa8', a, 0.2) }, i))));
      if (kit === 'fair') spots.forEach((u, i) => p(u * w, 70, X => (i % 4 === 3 ? Brush.windmill(c, X, f(u * w) + 5, 100, { wall }, 0.5) : Brush.tent(c, X, f(u * w) + 6, 62 + (i % 3) * 12, { a: tMix(['#e2574c', '#4f86d8', '#e8a53d'][i % 3], a, 0.15), b: tMix('#fff3dc', a, 0.1) }))));
      if (kit === 'links' || kit === 'meadow') spots.slice(0, 4).forEach((u, i) => p(u * w, 60, X => (i === 1 ? Brush.windmill(c, X, f(u * w) + 5, 92, { wall }, 0.5) : Brush.house(c, X, f(u * w) + 5, 42, { wall, roof: tMix('#c4573f', a, 0.2) }, i))));
      Brush.hill(c, w, h, f, { top: tMix(a, '#ffffff', 0.05), bot: C.hillNear, rim: tTint(a, 0.5), tex: 'field', seed: 7 });
    } },
    { par: 0.44, w: 2, paint(c, w, h, R, p) {
      const a = C.hillNear, leaf = hillLeaf(a, 0.42), f = Brush.ridge(48, w, 460, 26, 3);
      for (let i = 0; i < 12; i++) { const x = (i + R(0.1, 0.8)) / 12 * w; p(x, 90, X => Brush.tree(c, X, f(x) + 8, R(105, 175), { leaf, trunk: tMix('#6b4a36', a, 0.25) }, i + 20, R.pick(['oak', 'oak', 'birch', 'poplar', 'pine']))); }
      for (let i = 0; i < 16; i++) { const x = R(0, w); p(x, 40, X => Brush.bush(c, X, f(x) + 7, R(36, 60), { leaf }, i + 9)); }
      Brush.hill(c, w, h, f, { top: tMix(a, '#1b2350', 0.06), bot: tShade(a, 0.3), rim: tTint(a, 0.5), tex: 'grass', seed: 8 });
      Brush.grass(c, 0, w, x => f(x) + 3, 9, [tShade(a, 0.25), a, tTint(a, 0.3)], 4);
    } },
  ],
  live(t, k) { if (k === 1 && colLum(C.skyTop) >= 0.28) BackLife.birds(t, 6, 145, 12); },
});
KEPT.push(Backdrop.open);

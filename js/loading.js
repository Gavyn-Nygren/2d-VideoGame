/* Pip & Bo - Loading: the few seconds between two levels (Gavyn, Dec 2026: "the loading is the biggest issue ... a few second load
   animation between levels would be better").

   A level paints its pictures the first time they are needed: a freeze when it opens, and more of them whenever a new place comes up.
   Now the menus open a level with Loading.open(i) instead of startLevel(i):
     1. the loading screen comes up: Pip and Bo, dressed for the level, run through its own scenery. All of that moves by CSS
        animations (transform and opacity only), so it keeps running while the game is busy
     2. behind it the level is loaded and played UNSEEN by the computer, much faster than life, and drawn into a canvas of one
        pixel: so every picture on the way gets painted and stays in its store (KEPT, js/core.js)
     3. the level is loaded afresh, as R does it, and waits on its ready card
   A store that is full (Terra, Slope, Crag, Lens) keeps the first pictures of the level and leaves the later ones out.
   The unseen run makes no sound, shakes no controller, saves nothing (store.deaf, js/saving.js) and ends before a result.
   A level that is still in the stores (picked again) opens at once. startLevel(i) and loadLevel(i) still work at once, too (tools).

   Loading.on        the screen is up (frame(), js/main.js hands its time to Loading.tick)
   Loading.unseen    a piece of the unseen run is going on right now
   Loading.hold(fn)  somebody who paints in the background: the screen stays while fn() is true (not longer than MAX)
   Loading.off       true: never show it
   A hand-drawn level (drawn: true) is not played unseen: painters in the background do its pictures (js/painters.js), its scenery
   first, and the screen stays until the opening view is there and the scenery has been up for a second (SEEN). After MAX it only
   waits for what is in the picture itself, not for what is just outside it, and never longer than LONG. */
'use strict';

const Loading = {
  on: false, unseen: false, off: false, MIN: 1700, MAX: 5200, LONG: 14000, SEEN: 1100, _holds: [], _for: '',
  hold(fn) { this._holds.push(fn); },
  key(i) { return i + '|' + canvas.width; },

  open(i) {
    if (this.on) return;
    if (this.off || G.manual || (this._for === this.key(i) && _keptFor === i)) { startLevel(i); return; }
    Object.assign(this, { on: true, i, step: 0, n: 0, t0: performance.now(), made: 0, newAt: 0, runT: 0, bar: 0, note: '', scene: '', sceneAt: 0 }); Backdrop.last = null;
    G.mode = 'loading';
    try { this.show(i); } catch (e) { console.warn('The loading screen:', e); }
  },
  // one frame of the game's loop while the screen is up
  tick(dt) {
    const now = performance.now(), age = now - this.t0;
    try { Music.tick(); } catch (e) { /* music must never stop the game */ }
    try { this['step' + this.step](age, dt); } catch (e) { console.error('Loading "' + LEVELS[this.i].name + '" ahead of time failed (it opens anyway):', e); this.open3(); }
    if (this.on) this.progress(age);
  },
  next(s) { this.step = s; this.n = 0; },
  // 0: the screen fades in over the menu
  step0(age) {
    if (++this.n < 3 || age < 240) return;
    hideOverlay();
    if (LEVELS[this.i].view3d) { this.open3(); return; }   // (a 3D level loads its own kit: it waits for that in step 3)
    this.next(1);
  },
  // 1: the level, and its first picture
  step1() {
    this.hide(() => { if (this.painters()) { G.manual = false; loadLevel(this.i, 'ready'); } else loadLevel(this.i); G.introT = 0; this.draw(1 / 60); });
    this.next(2);
  },
  // 2: the unseen run, a slice of it between two pictures of the animation
  step2(age) {
    if (++this.n === 1) { this.hide(() => this.dress()); return; }
    if (this.painters()) {   // (a hand-drawn level is painted by workers in the background, js/painters.js: only keep asking for its pictures)
      this.hide(() => { G.manual = false; G.mode = 'ready'; if (this.scene) this.hang(); this.draw(1 / 60); });
      if (this.n > 6 && !this.held() || age > this.MAX) this.open3(); return;
    }
    const end = performance.now() + 60; let go = true;
    while (go && performance.now() < end) go = this.hide(() => this.run()) && age < this.MAX - 700;
    if (!go) this.open3();
  },
  painters() { return Painters.can && !Painters.broken && !!(LEVELS[this.i].drawn || LEVELS[this.i].painted); },
  held() { return !!this.scene || Painters.busy(true) || this._holds.some(f => { try { return f(); } catch (e) { return false; } }); },
  // an eighth of a second of the level, and a look at it. False: nothing more to find
  run() {
    for (let k = 0; k < 15 && G.mode === 'play'; k++) { G.freeze = Math.max(0, G.freeze - DT); step(DT); G.clock += DT; this.runT += DT; }
    if (G.mode !== 'play') { this.note = 'the end'; return false; }
    const m = this.made; updateParticles(0.125); this.draw(0.125); if (this.made > m) this.newAt = this.runT;
    if (this.runT - this.newAt > 40) { this.note = 'nothing new'; return false; }
    return true;
  },
  // 3: the real level, on its ready card. Its first pictures are drawn under the screen before that goes away
  open3() {
    this.next(3); this._for = this.key(this.i); startLevel(this.i);
    if (G.level.def.view3d) try { this.dress(); } catch (e) { /* the plain sky will do */ }
  },
  step3(age, dt) {
    render(dt);
    const def = G.level.def, wait3d = def.view3d && K3D.state !== 'ready' && K3D.state !== 'failed';
    if (wait3d) { this.n = 0; if (age > 20000) this.close(); return; }
    if (++this.n < (def.view3d ? 8 : 4)) return;
    if (age < this.MIN || (age < this.MAX && (Quill.opens || this.held() || performance.now() - this.sceneAt < this.SEEN))) return;
    if (age < this.LONG && this.painters() && Painters.busy()) return;   // (a slow computer: rather a longer run than a hill that isn't there yet)
    this.close();
  },
  close() {
    this.on = false; Ready.armAt = performance.now() + 350;
    const el = this.el; if (!el) return; this.el = null;
    this.fill.style.transform = 'scaleX(1)'; el.classList.add('gone'); setTimeout(() => el.remove(), 480);
  },

  // ----- the unseen part: fn runs with nobody watching, listening or keeping score
  hide(fn) {
    const c = ctx, was = { manual: G.manual, cpuOn: G.cpuOn, results: G.results }, mute = Sfx.muted, make = document.createElement;
    ctx = this.pen(); this.unseen = Lumen.dry = store.deaf = Sfx.muted = true; G.manual = true; G.cpuOn = [true, true]; G.results = G.results.slice(); G.mode = 'play';
    document.createElement = function (t, o) { if (t === 'canvas') Loading.made++; return make.call(document, t, o); };
    try { return fn(); } finally { delete document.createElement; ctx = c; this.unseen = Lumen.dry = store.deaf = false; Sfx.muted = mute; Object.assign(G, was); G.mode = 'loading'; }
  },
  draw(dt) { Lumen._flash = 0; render(dt); },
  // a canvas of one pixel that says it is the game's (some painters ask for its size)
  pen() {
    if (!this._pen) { const cv = document.createElement('canvas'); cv.width = cv.height = 1; this._pen = Pictures.tend(cv.getContext('2d')); Object.defineProperty(this._pen, 'canvas', { value: canvas }); }
    return this._pen;
  },

  // ----- the screen. Its stage is 960 x 540 like the game's, and covers the window
  // the scenery for a world whose levels paint a sky of their own (any other world: hills in its colours)
  SCENE: { 2: 'blocktown', 5: 'pizza1', 6: 'feedgarden', 7: 'siegenoon', 8: 'slotalley', 13: 'spooktown', 17: 'w17jungle', 28: 'w28dusk', 29: 'njaGrove', 32: 'w32dusk', 33: 'w33farm', 37: 'castledusk', 38: 'ptfNightCity', 42: 'fair-night' },
  RUN: 266, LAP: 2.6, S: 2.15,   // stage px a second, seconds from one log to the next, how big the two are
  show(i) {
    const l = LEVELS[i], T1 = Object.assign({}, BASE_C, WORLDS[l.world].theme, l.theme), z = Math.max(innerWidth / W, innerHeight / H), res = z * Math.min(2, window.devicePixelRatio || 1);
    const el = this.el = document.createElement('div'); el.className = 'ld'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="ld-stage" style="transform:translate(-50%,-50%) scale(${z})"><div class="ld-sky" style="background:linear-gradient(${T1.skyTop},${T1.skyBot} 72%)"></div><div class="ld-far"></div>
      <div class="ld-near"></div>${[1, 0].map(k => `<div class="ld-who ld-who${k}"><i class="ld-shade"></i><div class="ld-hop"><div class="ld-legs"></div><div class="ld-air"></div></div><i class="ld-puff"></i><i class="ld-puff p2"></i></div>`).join('')}</div>
      <div class="ld-words"><p class="eyebrow">World ${l.world + 1}: ${esc(WORLDS[l.world].name)} · Level ${levelCode(i)}</p><h2>${esc(l.name)}</h2><div class="ld-bar"><i></i></div></div>`;
    this.fill = el.querySelector('.ld-bar i'); this.res = res;
    const ink = tMix(tMix(T1.hillNear, T1.skyTop, 0.4), '#14161b', 0.78), rim = tMix(T1.skyBot, T1.hillNear, 0.35);
    // (loadLand, runner: a world with a style of its own, World 32's comic, brings the ground and the costumes)
    const near = el.querySelector('.ld-near'), Wd = WORLDS[l.world], g = Wd.loadLand ? Wd.loadLand(l, res, this.RUN * this.LAP, Math.ceil(W + this.RUN * this.LAP)) : this.land(ink, rim, res); near.append(g); near.style.setProperty('--lap', -this.RUN * this.LAP + 'px');
    (l.drawn ? f => Quill.with(f) : f => Quill.without(f))(() => { for (const k of [0, 1]) { const w = el.querySelector('.ld-who' + k); w.querySelector('.ld-legs').append(this.hero(k, l, res, 8)); w.querySelector('.ld-air').append(this.hero(k, l, res, 0)); } });
    if (reduceMotion) el.classList.add('still');
    document.body.append(el);
  },
  // eight pictures of a stride, side by side (0: one of a leap)
  hero(id, l, res, n) {
    const k = this.S * res, cw = 80, ch = 84, cv = document.createElement('canvas'); cv.width = Math.ceil(cw * k) * (n || 1); cv.height = Math.ceil(ch * k);
    const was = ctx, name = outfitNameFor(roomDef(l, 0), 0), outfit = name && OUTFITS[name] || null; ctx = cv.getContext('2d');
    try {
      for (let f = 0; f < (n || 1); f++) {
        const a = heroState(), u = f / (n || 1) * Math.PI * 2; a.t = G.clock; a.ph = u; a.lean = 0.13; a.sway = -0.3 + Math.sin(u * 2) * 0.1; a.wasGround = !!n;
        ctx.setTransform(k, 0, 0, k, (f + 0.5) * Math.ceil(cw * k), (ch - 12) * k);
        heroDraw({ id, x: -PW / 2, y: -PH, w: PW, h: PH, sx: n ? 1 : 0.95, sy: n ? 1 : 1.06, vx: 230, vy: n ? 0 : -210, face: 1, grounded: !!n, stun: 0, blink: 0, pose: '', hands: null, alive: true, noShade: true, anim: a, outfit, mood: 'happy', gaze: [0.8, n ? 0.05 : -0.4], ...(WORLDS[l.world].runner ? WORLDS[l.world].runner(id, l) : null) });
      }
    } finally { ctx = was; }
    cv.style.width = cw * (n || 1) * this.S + 'px'; cv.style.height = ch * this.S + 'px';
    return cv;
  },
  // the dark land they run on: a rim of light, tufts, pebbles, and a log to leap over once a lap
  land(ink, rim, res) {
    const lap = this.RUN * this.LAP, w = Math.ceil(W + lap), h = 180, cv = document.createElement('canvas'); cv.width = Math.ceil(w * res); cv.height = Math.ceil(h * res);
    const c = cv.getContext('2d'), R = Brush.rng(5), f = x => 26 + Math.sin(x / lap * Math.PI * 2) * 1.6 + Math.sin(x / lap * Math.PI * 10) * 1.1, items = []; c.scale(res, res); c.lineCap = c.lineJoin = 'round';
    for (let i = 0; i < 150; i++) items.push([R(0, lap), R(), R(0.5, 1.2), R(-0.3, 0.3)]);
    const each = fn => { for (let o = -lap; o < w; o += lap) fn(o); };
    const g = c.createLinearGradient(0, 20, 0, h); g.addColorStop(0, tMix(ink, rim, 0.2)); g.addColorStop(0.3, ink); g.addColorStop(1, tMix(ink, '#0b0c0f', 0.7));
    each(o => { for (const [x, q, s, b] of items) if (q < 0.62) { c.strokeStyle = tMix(ink, rim, 0.18 + 0.5 * q); c.lineWidth = 1.5 * s; for (const d of [-1, 0, 1]) { c.beginPath(); c.moveTo(o + x + d * 1.6, f(x) + 2); c.quadraticCurveTo(o + x + d * 2 + b * 8, f(x) - 5 * s, o + x + d * 5 * s + b * 16, f(x) - 10 * s + Math.abs(d) * 2); c.stroke(); } } });
    each(o => {   // the log
      const x = o + lap * 0.5, y = f(lap * 0.5); c.fillStyle = tMix(ink, '#7a4d2c', 0.5); c.beginPath(); c.roundRect(x - 21, y - 14, 42, 17, 8); c.fill(); c.strokeStyle = tMix(rim, '#c98b55', 0.4); c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - 14, y - 13.4); c.lineTo(x + 11, y - 13.4); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 1.2; for (const [a, b, e] of [[-13, 9, -8.5], [-9, 5, -4.5]]) { c.beginPath(); c.moveTo(x + a, y + e); c.quadraticCurveTo(x, y + e - 1.6, x + b, y + e); c.stroke(); }
      c.fillStyle = tMix(ink, '#d9a86e', 0.6); c.beginPath(); c.ellipse(x + 15, y - 5.5, 5, 8, 0, 0, 7); c.fill(); c.strokeStyle = tMix(ink, '#7a4d2c', 0.6); for (const r of [0.65, 0.32]) { c.beginPath(); c.ellipse(x + 15, y - 5.5, 5 * r, 8 * r, 0, 0, 7); c.stroke(); }
      c.fillStyle = tMix(ink, '#6fae4e', 0.5); c.beginPath(); c.moveTo(x - 20, y - 9); c.quadraticCurveTo(x - 14, y - 18, x - 5, y - 14); c.quadraticCurveTo(x - 11, y - 11, x - 13, y - 5); c.quadraticCurveTo(x - 17, y - 4, x - 20, y - 9); c.fill();
    });
    c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, f(x)); c.lineTo(w, h); c.closePath(); c.fillStyle = g; c.fill();
    c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, f(x) + 0.8); c.strokeStyle = tMix(rim, '#ffffff', 0.25); c.globalAlpha = 0.75; c.lineWidth = 2.2; c.stroke(); c.globalAlpha = 1;
    each(o => { for (const [x, q, s, b] of items) if (q >= 0.62) { const y = f(x) + 14 + (q - 0.62) * 190; c.fillStyle = tMix(ink, rim, 0.17 - (q - 0.62) * 0.3); c.beginPath(); c.ellipse(o + x, y, 5.5 * s, 3 * s, b, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.06)'; c.beginPath(); c.ellipse(o + x - s, y - s, 3.4 * s, 1.2 * s, b, 0, 7); c.fill(); } });
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; return cv;
  },
  // the level's own scenery goes up behind them: what its definition says (loadScene: 'name'), or the scene it has just drawn, or the one
  // of its world (SCENE), or hills in its colours
  scenery(l) {
    const set = this.SCENE[l.world + 1]; if (set === 'w33farm') ALLEY.scenes();
    return [l.loadScene, Backdrop.last, set].find(n => n && SCENES[n]) || 'hills';
  },
  dress() {
    if (this.el) { this.scene = this.scenery(LEVELS[this.i]); this.hung = new Set(); this.hang(); }
  },
  // every part of it goes up as soon as it is painted (in a hand-drawn level they come from the painters, one by one)
  hang() {
    const far = this.el.querySelector('.ld-far'), b = Backdrop.get(this.scene); let left = 0, n = 0;
    const put = (at, cv, x, y, w, h, move, secs) => {
      if (this.hung.has(at)) return; if (cv === Quill.none) { left++; return; }
      const d = document.createElement('div'), o = document.createElement('canvas'), k = Math.min(1, this.res * w / cv.width); o.width = Math.ceil(cv.width * k); o.height = Math.ceil(cv.height * k); o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height);
      d.className = 'ld-lay'; d.dataset.at = at; d.style.cssText = `left:${x}px;top:${y}px;--go:${-move}px;animation-duration:${secs}s;transition-delay:${n++ * 70}ms`; o.style.cssText = `width:${w}px;height:${h}px`;
      d.append(o); far.insertBefore(d, [...far.children].find(e => +e.dataset.at > at) || null); this.hung.add(at); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('up')));
    };
    put(0, b.sky, 0, 0, W, H, 0, 20);
    b.clouds.slice(0, 5).forEach((q, i) => put(1 + i, q.cv, q.x % W - q.w / 2, q.y - q.h * 0.94, q.w, q.h, 60 + q.w * 0.4, 20));
    b.layers.forEach((q, i) => { const up = q.L.tall || 0, room = Math.max(0, q.w - W), v = this.RUN * Math.min(1, q.L.par); put(10 + i, q.cv, 0, -up, q.w, H + up, Math.min(room, v * 12), 12); });
    if (!left) { this.scene = ''; this.sceneAt = performance.now(); }
  },
  progress(age) {
    if (!this.fill) return;
    const want = this.step === 3 ? 0.9 + 0.1 * Math.min(1, age / this.MIN) : Math.min(0.9, Math.max(age / this.MAX, this.runT / 110));
    if (want > this.bar + 0.01) { this.bar = want; this.fill.style.transform = `scaleX(${want.toFixed(3)})`; }
  },
};
if (typeof document !== 'undefined') addEventListener('resize', () => { const s = Loading.el && Loading.el.querySelector('.ld-stage'); if (s) s.style.transform = `translate(-50%,-50%) scale(${Math.max(innerWidth / W, innerHeight / H)})`; });

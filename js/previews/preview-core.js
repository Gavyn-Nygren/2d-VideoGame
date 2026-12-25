/* Pip & Bo - Level previews: the small looping scenes on the world-select screens (js/home.js draws the screens).
   Every level can have one. A preview is a few seconds of cartoon that hints at what happens in the level; it is not
   the level itself, so it never touches G, C or the game canvas.

   Add one in js/previews/worldN.js (one file per world, loaded after this one):
     definePreview('Hold the Door', {        // the level's name, exactly as in LEVELS (names never change)
       blurb: 'One holds the button, the other runs through the gate.',   // one short line for the level card
       loop: 4,                               // seconds before the scene repeats (optional, default 4)
       still: 2.1,                            // the moment shown when nothing moves (reduced motion, world tiles)
       draw(v, t) { ... },                    // draw the scene at time t (seconds, already wrapped into 0..loop)
     });
   draw() paints a 320x180 scene with v, a small kit (below) whose colours already follow the level's world theme.
   A level with no preview gets a plain one made from its world's colours (team: a hop to the door, versus: a face-off),
   so a new level shows up fine before its preview is written. A preview that throws falls back to that too.

   The kit (v): v.W = 320, v.H = 180, v.ctx (a 2D context, scaled), v.c (palette: C plus the world's theme),
   v.world, v.level (the LEVELS entry), v.t.
   Timing: v.phase(t, period), v.seg(k, a, b) (0..1 inside a..b), v.ease.inOut/out/in/back, v.hop(k, h) (a jump arc,
   negative y), v.lerp, v.clamp, v.rand(n) (steady 0..1 per n), v.pingpong(k).
   Scenery: v.backdrop(groundY), v.sky(), v.sun(), v.clouds(t), v.hills(y, scroll), v.ground(y), v.block(x, y, w, h),
   v.plank(x, y, w), v.spikes(x, y, w), v.water(x, y, w, h, t), v.door(x, y, open), v.flag(x, y, col),
   v.button(x, y, col, down), v.key(x, y).
   v.scene(name, x, o) shows a level's own backdrop (Backdrop.scene, js/backdrop.js) with the camera at x (in preview px);
   o.y moves it down, o.sky false leaves its sky out.
   Characters: v.hero(id, x, y, o) draws Pip (0) or Bo (1) with their feet at (x, y), as the game draws them (js/hero.js),
   in the level's outfit. They run, jump and fall by themselves from how x and y change. o: s (scale), face (1 right,
   -1 left), sq (squash: + wide, - tall), rot, mood ('happy' 'blink' 'joy' 'dizzy' 'wow' 'grit' or the game's 'scared' 'sad'
   'fierce' 'sleepy'), pose ('sit' in a seat, 'hang', 'carry', 'push', 'cheer', 'none' ...), hands, vx (runs on the spot, in
   game px a second), air (true, false), gaze, alpha, shadow false.
   In a hand-drawn level (drawn: true) all of these paint with the pen of js/quill.js, and v.scene shows the drawn scene.
   v.game(fn) runs fn with the game's own drawing (Brush, Props' painters, anything that uses ctx) on the preview.
   Effects and text: v.text(str, x, y, size, col, align), v.label(str, x, y, size, col) (outlined), v.pill(str, x, y, o),
   (v.pill's o: size, bg, col, align 'left'|'right'|'center', body false for the display font)
   v.star(x, y, r, col), v.heart(x, y, r, col), v.sparkle(x, y, k), v.confetti(x, y, k), v.puff(x, y, k),
   v.pic(key, [l, t, r, b], paint, x, y, k, { a, flip, rot }) shows a painting of the level itself, small (k = 0.4): paint(c)
   draws it once in the game's own pixels around its origin, which lands on (x, y). v.glow(x, y, r, col, a) a soft light.
   v.bubble(str, x, y, o), v.arrow(x1, y1, x2, y2, col), v.shadow(x, y, w), v.rr(x, y, w, h, r), v.circle(x, y, r).
*/
'use strict';

const PREVIEWS = {};
const PV_W = 320, PV_H = 180;
function definePreview(name, spec) { PREVIEWS[name] = spec; }
const previewFor = i => (LEVELS[i] && PREVIEWS[LEVELS[i].name]) || null;
// the short line under a level's name: the preview's blurb, else the level's own tip
const levelBlurb = i => { const p = previewFor(i); return (p && p.blurb) || LEVELS[i].blurb || LEVELS[i].tip || ''; };

/* ---------- the drawing kit ---------- */
const pvPics = wipeable(new Map()); // v.pic's paintings
// the game's drawing functions use ctx, the clock and the world's colours: lend them the preview's for a moment
function pvGame(v, fn, theme) {
  const g = ctx, t = G.clock, w = THEME_W, c = theme && Object.assign({}, C);
  ctx = v.ctx; G.clock = v.t; if (theme) applyTheme(v.world, v.level && v.level.theme);
  try { return fn(); } finally { ctx = g; G.clock = t; if (theme) { for (const k in C) delete C[k]; Object.assign(C, c); THEME_W = w; } }
}
// a level's backdrop, painted small and kept (the sixteen used last: a world's page may show four in each of its four cards). On the menus it is painted a step at a time (PV.busy:
// not all there yet), everywhere else at once
const pvBacks = wipeable(new Map());
function pvBack(v, name) {
  const k = (Quill.on() ? 'Q|' : '') + name + (name === 'hills' ? '|' + [v.c.skyTop, v.c.skyBot, v.c.hillFar, v.c.hillNear, v.world].join() : '');
  let q = pvBacks.get(k); if (q) pvBacks.delete(k);
  else { while (pvBacks.size >= 16) pvBacks.delete(pvBacks.keys().next().value); q = { sky: null, clouds: [], layers: [], front: [], done: false }; }
  pvBacks.set(k, q);
  if (!q.done) pvGame(v, () => {
    if (!q.steps) q.steps = Backdrop.build(q, Backdrop.def(name), 0.62);
    do q.done = q.steps.next().done; while (!q.done && !(PV.paced && performance.now() > PV.until));
    if (!q.done) PV.busy = true;
  }, true);
  return q;
}
function pvKit(ctx, w = PV_W, h = PV_H) {
  Quill.letters(ctx);
  const TAU = Math.PI * 2;
  const v = { ctx, W: w, H: h, t: 0, c: { ...BASE_C }, world: 0, level: null };
  v.setWorld = wi => { v.world = wi; v.c = Object.assign({}, BASE_C, (WORLDS[wi] || WORLDS[0]).theme); };

  /* timing helpers */
  v.clamp = clamp;
  v.lerp = (a, b, k) => a + (b - a) * k;
  v.phase = (t, period, off = 0) => ((((t + off) % period) + period) % period) / period;
  v.seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
  v.pingpong = k => (k < 0.5 ? k * 2 : 2 - k * 2);
  v.ease = {
    inOut: k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2),
    out: k => 1 - (1 - k) * (1 - k),
    in: k => k * k,
    back: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
  };
  v.hop = (k, hgt) => (k <= 0 || k >= 1 ? 0 : -4 * hgt * k * (1 - k));
  v.rand = n => (hash(n | 0, 977) % 10000) / 10000;

  /* the level's own paintings, kept per level and shown small */
  v.pic = (key, box, paint, x, y, k, o = {}) => {
    const id = (Quill.on() ? 'Q|' : '') + (v.level ? v.level.name : '') + ':' + key; let q = pvPics.get(id);
    if (!q && PV.paced && performance.now() > PV.until) { PV.busy = true; return; } // (on the menus a few paintings a frame, like the backdrops)
    if (!q) { q = document.createElement('canvas'); const s = Math.min(2, k * 4), c = q.getContext('2d'); q.width = Math.ceil((box[2] - box[0]) * s); q.height = Math.ceil((box[3] - box[1]) * s); c.scale(s, s); c.translate(-box[0], -box[1]); paint(Quill.on() ? Quill.wrap(c) : c); pvPics.set(id, q); }
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.scale(k * (o.flip ? -1 : 1), k); ctx.drawImage(q, box[0], box[1], box[2] - box[0], box[3] - box[1]); ctx.restore();
  };
  v.glow = (x, y, r, col, a = 1) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgbaOf(col, a)); g.addColorStop(1, rgbaOf(col, 0)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); };

  /* shapes */
  v.rr = (x, y, ww, hh, r) => {
    r = Math.max(0, Math.min(r, ww / 2, hh / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + ww, y, x + ww, y + hh, r); ctx.arcTo(x + ww, y + hh, x, y + hh, r);
    ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + ww, y, r); ctx.closePath();
  };
  v.circle = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); };
  v.fillCircle = (x, y, r, col) => { ctx.fillStyle = col; v.circle(x, y, r); ctx.fill(); };
  v.line = (x1, y1, x2, y2, col, lw = 2) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };

  /* scenery, in the world's colours, painted with the game's own brushes (js/brush.js) */
  v.game = fn => pvGame(v, fn);
  const art = (key, box, paint, x, y, k, o) => { const l = v.level; v.level = null; v.pic(key, box, paint, x, y, k, o); v.level = l; }; // (shared by the levels)
  v.sky = () => {
    const dark = colLum(v.c.skyTop) < 0.28;
    art('sky' + v.c.skyTop + v.c.skyBot + v.H, [0, 0, 960, v.H * 3], c => Brush.sky(c, 960, v.H * 3, [[0, tMix(v.c.skyTop, '#1b3fa8', dark ? 0 : 0.1)], [0.4, tMix(v.c.skyTop, v.c.skyBot, 0.38)], [0.75, v.c.skyBot], [1, tTint(v.c.skyBot, 0.16)]], { seed: 6, stars: dark ? 90 : 0 }), 0, 0, 1 / 3);
  };
  v.sun = (x = v.W - 50, y = 34, r = 16) => {
    v.fillCircle(x, y, r * 1.7, v.c.sunGlow); v.glow(x, y, r * 3.4, hexOf(v.c.sun).slice(0, 7), 0.28); v.fillCircle(x, y, r, v.c.sun);
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; v.circle(x, y, r); ctx.fill();
  };
  v.cloud = (x, y, s = 1) => {
    const dark = colLum(v.c.skyTop) < 0.28, n = Math.abs(Math.round(y)) % 4;
    art('cloud' + n + v.c.skyTop + v.c.skyBot, [-80, -90, 80, 20], c => Brush.cloud(c, 0, 0, 130, { lite: tMix('#ffffff', v.c.skyBot, dark ? 0.6 : 0.08), mid: tMix(v.c.skyBot, '#ffffff', dark ? 0.1 : 0.55), dark: tMix(v.c.skyTop, v.c.skyBot, dark ? 0.35 : 0.5) }, n * 7 + 3), x + 10 * s, y + 8 * s, 0.36 * s, { a: 0.95 });
  };
  v.clouds = (t = v.t) => {
    const span = v.W + 80;
    v.cloud(((t * 6) % span) - 40, 30, 0.9);
    v.cloud(((t * 4 + span * 0.55) % span) - 40, 52, 0.7);
  };
  v.scene = (name, x = 0, o = {}) => {
    const q = pvBack(v, name), k = v.W / W, dy = o.y || 0;
    if (q.sky && o.sky !== false) ctx.drawImage(q.sky, 0, 0, v.W, H * k);
    if (o.sky !== false) for (const d of q.clouds) { const span = W + 400, u = ((d.x + v.t * d.v * 2 - x / k * d.par) % span + span) % span - 200; ctx.drawImage(d.cv, (u - d.w / 2) * k, (d.y - d.h * 0.94) * k + dy * 0.5, d.w * k, d.h * k); }
    for (const l of q.layers) { const w = l.w * k, up = (l.L.tall || 0) * k; for (let u = -(((x * l.L.par) % w) + w) % w; u < v.W; u += w) if (u + w > 0) ctx.drawImage(l.cv, u, dy - up, w + 0.4, H * k + up); }
    const l = q.layers[q.layers.length - 1]; if (l && dy < 0) ctx.drawImage(l.cv, 0, l.cv.height - 2, l.cv.width, 2, 0, v.H + dy - 0.6, v.W, 0.6 - dy); // (raised: its lowest line goes on down)
  };
  // the world's land (its own scene, else wooded hills in its colours), the nearest crest round y; off scrolls it sideways
  v.hills = (y = v.H - 60, off = 0) => {
    const dy = y - v.H + 32; v.scene(SCENES[SCENE_OF[v.world]] ? SCENE_OF[v.world] : 'hills', off * 2, { y: dy, sky: false });
  };
  // a solid strip of the world's stone with a grass top, from y down to the bottom (x, w optional)
  v.ground = (y = v.H - 30, x = 0, ww = v.W, grass = true) => v.block(x, y, ww, v.H - y + 2, grass);
  v.block = (x, y, ww, hh, grass = true) => {
    if (ww <= 0 || hh <= 0) return;
    // the ground of this world in the game (js/terrain.js), cut open, with its grass; without grass: a wall of its stone.
    // Painted once, 320 x 120, and pinned to the block's corner (1 preview px = 2 game px)
    const w0 = 320, h0 = 120, pen = Quill.on(), lk = v.level && v.level.theme && v.level.theme.terrain, id = (pen ? 'Q|' + v.level.name : '') + ':ground' + grass + v.world + v.c.stone + v.c.grass + (typeof lk === 'string' ? lk : ''); let q = pvPics.get(id);
    if (!q) {
      q = document.createElement('canvas'); q.width = w0 * 3; q.height = h0 * 3; const c = q.getContext('2d'); c.scale(1.5, 1.5);
      pvGame(v, () => {
        const t = Terra.look(typeof lk === 'string' || pen ? lk : undefined); q.deep = t.deep;
        if (grass) Slope.paint(c, { f: () => 16, x0: -99, x1: w0 * 2 + 99, from: -99, to: w0 * 2 + 99, depth: 420, t, id: 'pv' }, 0, w0 * 2, 0, h0 * 2);
        else Brush.stones(c, 0, 0, w0 * 2, h0 * 2, t.body === 'earth' ? '#a2958f' : v.c.stone, 5, { moss: 0.3, row: 18 });
      }, true);
      pvPics.set(id, q);
    }
    const top = grass ? 8 : 0; ctx.save(); ctx.beginPath(); ctx.rect(x, y - top, ww, hh + top); ctx.clip();
    if (hh + top > h0 && grass) { ctx.fillStyle = q.deep; ctx.fillRect(x, y + h0 - top - 1, ww, hh - h0 + top + 2); }
    for (let u = 0; u < ww; u += w0) for (let z = 0; z < (grass ? 1 : hh); z += h0) ctx.drawImage(q, x + u, y - top + z, w0 + 0.3, h0 + 0.3);
    if (!grass) { const g = ctx.createLinearGradient(0, y, 0, y + Math.max(hh, 30)); g.addColorStop(0, 'rgba(20,14,40,0)'); g.addColorStop(1, 'rgba(20,14,40,0.34)'); ctx.fillStyle = g; ctx.fillRect(x, y, ww, hh); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x, y, ww, 1.2); }
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y + 3, 1, hh); ctx.fillStyle = 'rgba(20,14,40,0.32)'; ctx.fillRect(x + ww - 1.4, y + 3, 1.4, hh); ctx.fillRect(x, y + hh - 1.4, ww, 1.4); ctx.restore();
  };
  v.plank = (x, y, ww) => {
    ctx.fillStyle = v.c.plankDark; v.rr(x, y, ww, 6, 2); ctx.fill(); ctx.fillStyle = v.c.plank; v.rr(x, y, ww, 4.4, 1.6); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,210,0.35)'; ctx.fillRect(x + 1.5, y + 0.5, ww - 3, 0.9); ctx.fillStyle = 'rgba(40,20,30,0.35)'; for (let u = 14; u < ww - 6; u += 15) ctx.fillRect(x + u, y + 0.6, 0.8, 4.4);
  };
  v.spikes = (x, y, ww, col) => {
    const n = Math.max(1, Math.round(ww / 8)), sw = ww / n;
    for (let k = 0; k < n; k++) {
      ctx.fillStyle = col || v.c.spike; ctx.beginPath();
      ctx.moveTo(x + k * sw, y); ctx.lineTo(x + k * sw + sw / 2, y - 9); ctx.lineTo(x + (k + 1) * sw, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = v.c.spikeHi; ctx.beginPath();
      ctx.moveTo(x + k * sw + sw / 2, y - 9); ctx.lineTo(x + k * sw + sw / 2 + 1.5, y - 4); ctx.lineTo(x + k * sw + sw / 2 - 0.5, y - 4); ctx.closePath(); ctx.fill();
    }
  };
  v.water = (x, y, ww, hh, t = v.t) => {
    const g = ctx.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, 'rgba(96,190,240,0.88)'); g.addColorStop(0.3, 'rgba(52,136,214,0.9)'); g.addColorStop(1, 'rgba(24,62,140,0.95)'); ctx.fillStyle = g; ctx.fillRect(x, y, ww, hh);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y - 3, ww, hh + 3); ctx.clip();
    for (const [dy, a, f] of [[0, 0.8, 1], [5, 0.28, 0.7], [11, 0.16, -0.8]]) { ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = dy ? 1 : 1.7; ctx.beginPath(); for (let xx = 0; xx <= ww; xx += 4) ctx.lineTo(x + xx, y + dy + Math.sin(xx / 6 + dy + t * 4 * f) * 1.2); ctx.stroke(); }
    ctx.restore();
  };
  // a door with its feet at (x, y); open 0..1 glows it up
  v.door = (x, y, open = 0) => {
    ctx.fillStyle = v.c.plankDark; v.rr(x - 13, y - 34, 26, 34, 10); ctx.fill();
    ctx.fillStyle = open > 0 ? v.c.glow : v.c.doorIn; v.rr(x - 9, y - 30, 18, 30, 8); ctx.fill();
    if (open > 0) { ctx.globalAlpha = open * 0.45; v.fillCircle(x, y - 16, 22, v.c.glow); ctx.globalAlpha = 1; }
  };
  v.flag = (x, y, col = v.c.gold, wave = v.t) => {
    v.line(x, y, x, y - 30, v.c.ink, 2);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + 1, y - 30);
    ctx.quadraticCurveTo(x + 9, y - 27 + Math.sin(wave * 6) * 2, x + 16, y - 24); ctx.lineTo(x + 1, y - 19); ctx.closePath(); ctx.fill();
  };
  v.button = (x, y, col = v.c.gold, down = 0) => {
    if (Quill.on()) { ctx.save(); ctx.translate(x, y); ctx.scale(0.8, 0.8); v.game(() => QThings.plate({ x: -0.5, y: -1, letter: '', down: down > 0.5 })); ctx.restore(); return; }
    ctx.fillStyle = v.c.ink; v.rr(x - 11, y - 3, 22, 3, 1.5); ctx.fill();
    ctx.fillStyle = col; v.rr(x - 8, y - 7 + down * 3, 16, 5 - down * 3 + 1, 2); ctx.fill();
  };
  v.key = (x, y, col = v.c.gold) => {
    ctx.strokeStyle = col; ctx.lineWidth = 2.5; v.circle(x - 4, y, 4); ctx.stroke();
    ctx.fillStyle = col; ctx.fillRect(x, y - 1.2, 9, 2.6); ctx.fillRect(x + 6, y, 2, 4); ctx.fillRect(x + 3, y, 2, 3);
  };

  /* Pip and Bo as the game draws them (js/hero.js), feet at (x, y). How they move comes from where they were a moment ago */
  const cast = new Map();
  v.hero = (id, x, y, o = {}) => {
    const s = o.s || 1, K = 0.9 * s, mood = o.mood || '', n = (cast.t === v.t ? cast.n : (cast.t = v.t, cast.n = [0, 0]))[id]++, key = id + '|' + n + '|' + (v.level ? v.level.name : v.world);
    let q = cast.get(key); if (!q) cast.set(key, q = { a: heroState(), x, y, t: -9, vx: 0, vy: 0 });
    const dt = v.t - q.t, live = dt > 0 && dt < 0.2 && Math.abs(x - q.x) < 60; // (a jump in time or place: a fresh start, standing still)
    if (live) { q.vx = (x - q.x) / dt; q.vy = (y - q.y) / dt; } else if (dt !== 0) { q.vx = q.vy = 0; q.a = heroState(); }
    q.t = v.t; q.x = x; q.y = y;
    const vx = o.vx !== undefined ? o.vx : clamp(q.vx / K * 0.9, -330, 330), air = o.air !== undefined ? o.air : Math.abs(q.vy) > 34 && Math.abs(q.vy) > Math.abs(q.vx) * 0.7;
    // the previewed level's outfit (js/outfits.js); o.outfit: a name to force one, 'now' for the level being played, or false for none
    const of = o.outfit === false ? null : o.outfit || (v.level ? outfitNameFor(v.level) : outfitNameFor({ world: v.world }));
    const pose = o.pose !== undefined ? o.pose : mood === 'joy' && !air && Math.abs(vx) < 60 ? 'cheer' : '';
    const p = {
      id, x: -PW / 2, y: -PH, w: PW, h: PH, vx: pose === 'sit' ? 0 : vx, vy: air ? (o.vy !== undefined ? o.vy : q.vy * 2.4) : 0, face: o.face == null ? (id === 0 ? 1 : -1) : o.face, grounded: !air, sx: 1 + (o.sq || 0) * 0.35, sy: 1 - (o.sq || 0) * 0.3,
      stun: mood === 'dizzy' ? 1 : 0, blink: mood === 'blink' || (v.t + id * 1.3) % 3.1 < 0.11 ? 1 : 0, pose, hands: o.hands || null, tilt: o.tilt || 0, rot: o.rot || 0, noShade: o.shadow === false, alive: true, anim: q.a, outfit: of === 'now' ? undefined : of && OUTFITS[of] ? OUTFITS[of] : null,
      mood: { joy: 'happy', grit: 'fierce', dizzy: '', blink: '' }[mood] !== undefined ? { joy: 'happy', grit: 'fierce', dizzy: '', blink: '' }[mood] : mood, gaze: o.gaze || [(o.face == null ? (id === 0 ? 1 : -1) : o.face) * 0.9, 0.1],
    };
    ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha; ctx.translate(x, y); ctx.scale(K, K);
    pvGame(v, () => heroDraw(p)); ctx.restore();
  };
  v.shadow = (x, y, ww = 18) => { ctx.fillStyle = 'rgba(28,26,54,0.2)'; ctx.beginPath(); ctx.ellipse(x, y, ww / 2, 2.5, 0, 0, TAU); ctx.fill(); };

  /* text and effects */
  const FONT_D = '"Lilita One", "Arial Rounded MT Bold", sans-serif', FONT_B = '"Atkinson Hyperlegible", system-ui, sans-serif';
  v.text = (str, x, y, size = 14, col = v.c.ink, align = 'center', body = false) => {
    ctx.font = (body ? '700 ' : '') + size + 'px ' + (body ? FONT_B : FONT_D);
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(str, x, y);
  };
  v.label = (str, x, y, size = 16, col = '#fff', align = 'center') => {
    ctx.font = size + 'px ' + FONT_D; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.strokeStyle = v.c.ink; ctx.lineWidth = Math.max(3, size * 0.28); ctx.strokeText(str, x, y);
    ctx.fillStyle = col; ctx.fillText(str, x, y);
  };
  v.pill = (str, x, y, o = {}) => {
    const size = o.size || 11;
    ctx.font = (o.body === false ? '' : '700 ') + size + 'px ' + (o.body === false ? FONT_D : FONT_B);
    const tw = ctx.measureText(str).width, ww = tw + size * 1.3, hh = size * 1.75;
    const cx = o.align === 'right' ? x - ww / 2 : o.align === 'left' ? x + ww / 2 : x;
    ctx.fillStyle = o.bg || 'rgba(23,25,29,0.78)'; v.rr(cx - ww / 2, y - hh / 2, ww, hh, hh / 2); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = o.col || '#fff'; ctx.fillText(str, cx, y + 0.5);
  };
  v.star = (x, y, r = 6, col = v.c.gold, rot = 0) => {
    ctx.fillStyle = col; ctx.beginPath();
    for (let k = 0; k < 10; k++) { const a = rot - Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
    ctx.closePath(); ctx.fill();
  };
  v.heart = (x, y, r = 6, col = '#ff6b8a') => {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); ctx.fill();
  };
  // a twinkle that grows and fades over k = 0..1
  v.sparkle = (x, y, k, col = '#fff', r = 7) => {
    if (k <= 0 || k >= 1) return;
    const a = 1 - k, rr2 = r * (0.4 + k);
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - rr2, y); ctx.lineTo(x + rr2, y); ctx.moveTo(x, y - rr2); ctx.lineTo(x, y + rr2); ctx.stroke(); ctx.restore();
  };
  // a burst of confetti from (x, y), k = 0..1 over its life
  v.confetti = (x, y, k, n = 16) => {
    if (k <= 0 || k >= 1) return;
    const cols = [v.c.pip, v.c.bo, v.c.gold, v.c.grass, '#ff8fc7'];
    ctx.save(); ctx.globalAlpha *= 1 - v.ease.in(k);
    for (let q = 0; q < n; q++) {
      const a = -Math.PI / 2 + (v.rand(q * 7 + 1) - 0.5) * 2.4, sp = 40 + v.rand(q * 13 + 2) * 50;
      const px = x + Math.cos(a) * sp * k, py = y + Math.sin(a) * sp * k + 70 * k * k;
      ctx.fillStyle = cols[q % cols.length];
      ctx.save(); ctx.translate(px, py); ctx.rotate(k * 9 + q); ctx.fillRect(-2.5, -1.2, 5, 2.4); ctx.restore();
    }
    ctx.restore();
  };
  // a dust puff at (x, y), k = 0..1
  v.puff = (x, y, k, col = 'rgba(255,255,255,0.85)') => {
    if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha *= 1 - k; ctx.fillStyle = col;
    for (let q = 0; q < 5; q++) { const a = Math.PI + q * Math.PI / 4; v.circle(x + Math.cos(a) * 10 * k, y + Math.sin(a) * 4 * k - 2, 3 + 3 * k); ctx.fill(); }
    ctx.restore();
  };
  // a speech bubble with its tail at (x, y)
  v.bubble = (str, x, y, o = {}) => {
    const size = o.size || 10;
    ctx.font = '700 ' + size + 'px ' + FONT_B;
    const tw = ctx.measureText(str).width, ww = tw + 12, hh = size + 9, bx = clamp(x - ww / 2, 2, v.W - ww - 2), by = y - hh - 6;
    ctx.fillStyle = o.bg || '#fff'; v.rr(bx, by, ww, hh, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 4, by + hh - 1); ctx.lineTo(x, y); ctx.lineTo(x + 4, by + hh - 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.col || v.c.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, bx + ww / 2, by + hh / 2 + 0.5);
  };
  v.arrow = (x1, y1, x2, y2, col = '#fff', lw = 3) => {
    v.line(x1, y1, x2, y2, col, lw);
    const a = Math.atan2(y2 - y1, x2 - x1), hl = 4 + lw * 1.4;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x2 + Math.cos(a) * 2, y2 + Math.sin(a) * 2);
    ctx.lineTo(x2 - Math.cos(a - 0.5) * hl, y2 - Math.sin(a - 0.5) * hl); ctx.lineTo(x2 - Math.cos(a + 0.5) * hl, y2 - Math.sin(a + 0.5) * hl);
    ctx.closePath(); ctx.fill();
  };
  // sky, sun, clouds, hills and a grassy floor at groundY
  v.backdrop = (groundY = v.H - 28) => { v.sky(); v.sun(); v.clouds(); v.hills(groundY - 30); v.ground(groundY); };
  return v;
}

/* ---------- the plain preview for a level that has none yet ---------- */
function pvGeneric(v, t, l) {
  const gy = v.H - 30;
  v.backdrop(gy);
  if (l && l.kind === 'versus') {
    const k = v.phase(t, 4), win = Math.floor(t / 4) % 2;
    for (const id of [0, 1]) {
      const bounce = v.hop(v.phase(t, 0.7, id * 0.35), 8);
      const lunge = Math.sin(k * Math.PI * 4) * 6 * (id ? -1 : 1);
      v.hero(id, v.W / 2 + (id ? 46 : -46) + lunge, gy + bounce, { face: id ? -1 : 1, mood: k > 0.75 ? (id === win ? 'joy' : 'dizzy') : 'grit' });
    }
    v.label('VS', v.W / 2, gy - 34, 22, v.c.gold);
    if (k > 0.75) { v.star(v.W / 2 + (win ? 46 : -46), gy - 46, 7); v.confetti(v.W / 2 + (win ? 46 : -46), gy - 30, v.seg(k, 0.75, 1)); }
  } else {
    const k = v.phase(t, 4.5), door = v.W - 48;
    v.door(door, gy, k > 0.72 ? 1 : 0);
    for (const id of [0, 1]) {
      const run = v.ease.inOut(v.seg(k, 0.05 + id * 0.08, 0.7));
      const x = v.lerp(36 + id * 28, door - 52 + id * 26, run), hopk = v.phase(t, 0.45, id * 0.22);
      v.hero(id, x, gy + (run > 0 && run < 1 ? v.hop(hopk, 6) : 0), { face: 1, mood: k > 0.72 ? 'joy' : 'happy' });
    }
    v.heart(door, gy - 44 - v.seg(k, 0.75, 1) * 8, 6 * v.seg(k, 0.72, 0.8));
    v.confetti(door, gy - 30, v.seg(k, 0.74, 1));
  }
}

/* ---------- drawing one preview frame ---------- */
const pvWarned = new Set();
function pvDrawLevel(v, i, t) {
  const l = LEVELS[i], spec = previewFor(i), ctx = v.ctx;
  if (!Quill._force) return Quill[l.drawn ? 'with' : 'without'](() => pvDrawLevel(v, i, t)); // (a hand-drawn level: its preview comes from the same pen, js/quill.js. Any other never does, whatever level is loaded)
  v.setWorld(l.world); v.level = l;
  const loop = (spec && spec.loop) || 4.5, tt = ((t % loop) + loop) % loop;
  v.t = tt;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, v.W, v.H); ctx.clip();
  try {
    if (spec && spec.draw) spec.draw(v, tt); else pvGeneric(v, tt, l);
  } catch (e) {
    if (!pvWarned.has(l.name)) { pvWarned.add(l.name); console.warn('Preview for "' + l.name + '" failed:', e); }
    ctx.restore(); ctx.save(); ctx.globalAlpha = 1;
    pvGeneric(v, tt, l);
  }
  ctx.restore();
}
const pvStill = i => { const s = previewFor(i); return s && s.still != null ? s.still : 2; };

/* ---------- live previews in the menu: every canvas[data-pv] in the overlay ---------- */
// data-pv = "level:<i>" | "world:<w>" | "cast:<0|1>" | "hero". "cast" is Pip or Bo beside a card (js/cast.js). "hero" is the title: a copy of the view over the worlds for boxes of
// another shape than the game's (js/title-scene.js). Level previews always move; a world tile plays its levels'
// previews in turn only while it is focused or under the mouse, and otherwise shows its first level's still frame.
const PV = { list: [], raf: 0, last: 0 };
LOST.push(() => { for (const p of PV.list) p.still = ''; });
function mountPreviews(root) {
  PV.list = Array.from(root.querySelectorAll('canvas[data-pv]')).map(cv => {
    const [kind, n] = cv.dataset.pv.split(':');
    const ctx = cv.getContext('2d');
    return { cv, ctx, kind, n: +n, v: kind === 'cast' ? pvKit(ctx, CAST_W, CAST_H) : pvKit(ctx, PV_W, PV_H), size: '', still: '', t0: performance.now() / 1000, on: 0 };
  });
  if (PV.list.length) { pvFrame(performance.now(), true); }
}
function pvFrame(now, force) {
  if (!force) PV.raf = 0;
  PV.list = PV.list.filter(p => p.cv.isConnected);
  if (!PV.list.length) return;
  if (!PV.raf) PV.raf = requestAnimationFrame(pvFrame);
  if (!force && now - PV.last < 32) return; // about 30 frames a second is plenty for these
  PV.last = now; PV.paced = true; PV.until = performance.now() + 7; // (backdrops are painted in steps, so that opening a world never hitches)
  const box = overlay.getBoundingClientRect();
  for (const p of PV.list) {
    const cw = p.cv.clientWidth;
    if (!cw) continue;
    const r = p.cv.getBoundingClientRect();
    if (r.bottom < box.top || r.top > box.bottom) continue; // scrolled out of sight
    if (p.kind === 'hero') { TitleScene.mirror(p.cv); continue; }
    const dpr = Math.min(2, window.devicePixelRatio || 1), W2 = Math.round(cw * dpr), H2 = Math.round(cw * dpr * p.v.H / p.v.W);
    const size = W2 + 'x' + H2;
    if (p.size !== size) { p.cv.width = W2; p.cv.height = H2; p.size = size; p.still = ''; }
    const btn = p.cv.closest('button');
    const live = !reduceMotion && (p.kind !== 'world' || (btn && (btn === document.activeElement || btn.matches(':hover'))));
    const t = live ? now / 1000 - p.t0 : -1;
    if (!live && (p.still === size || performance.now() > PV.until)) continue; // the still frame is already drawn, or its turn comes a frame later
    PV.busy = false;
    p.ctx.setTransform(W2 / p.v.W, 0, 0, H2 / p.v.H, 0, 0);
    p.ctx.clearRect(0, 0, p.v.W, p.v.H);
    if (p.kind === 'cast') Cast.draw(p, live ? t : 0.9);
    else if (p.kind === 'level') pvDrawLevel(p.v, p.n, live ? t : pvStill(p.n));
    else if (p.kind === 'world') pvDrawWorldTile(p, live, t);
    p.still = live || PV.busy ? '' : size;
  }
  PV.paced = false;
}
// a world tile: its levels' previews one after another (3 s each, quick fade), or the first one standing still
function pvDrawWorldTile(p, live, t) {
  const ls = worldLevels(p.n);
  if (!ls.length) return;
  if (!live) { pvDrawLevel(p.v, ls[0], pvStill(ls[0])); p.on = 0; return; }
  if (!p.on) { p.on = 1; p.t0 = performance.now() / 1000; t = 0; }
  const per = 3, idx = Math.floor(t / per) % ls.length, k = t % per;
  pvDrawLevel(p.v, ls[idx], pvStill(ls[idx]) - 0.6 + k);
  if (ls.length > 1 && k > per - 0.3) {
    const nx = ls[(idx + 1) % ls.length];
    p.ctx.save(); p.ctx.globalAlpha = (k - (per - 0.3)) / 0.3; pvDrawLevel(p.v, nx, pvStill(nx) - 0.6); p.ctx.restore();
  }
}

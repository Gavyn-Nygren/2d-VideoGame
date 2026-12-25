/* Pip & Bo - Lumen: the light, depth and colour pass every 2D level is finished with (Dec 2026).

   The levels still draw flat pictures on canvas#game. Before the HUD goes on, render() hands that picture to a WebGL2
   shader (Lumen.finish()), which lights it and puts it back:
     depth     what stands in front (tiles, props, heroes) is told apart from the backdrop, gets a soft shadow on
               whatever is behind it, a lit edge towards the sun, a shaded far side, and big masses darken inside
     light     lamps, torches, lava, lasers (Lumen.lamp) really light the ground and heroes near them; a dark level
               can turn the daylight down (look.day) and let its lamps do the work
     air       sun shafts that things block as they pass, drifting mist, heat shimmer, water ripple and caustics
     lens      a soft backdrop, restrained bloom, a colour grade per world, darker corners, a fine grain
   It is paint only: nothing in the game reads it, and with no WebGL (or Settings > Lighting off) the flat picture shows.
   Worlds 32 (comic print) and 40 (ink and paper) have their own finish and skip it; 3D levels never get here.

   For a level (all in the level's own coordinates, the current ctx transform is applied):
     Lumen.mark()                      everything drawn so far is backdrop. Call it once in draw(), after the sky / wall /
                                       far scenery and before the ground, props and heroes. Tile levels without their own
                                       backdrop are marked for you. No mark = no depth effects (the rest still works).
     Lumen.lamp(x, y, r, col, k)       a light this frame: centre, reach in px, '#rrggbb', strength (1 = a good torch).
                                       Up to 28 a frame; the ones off the screen cost nothing.
     Lumen.warp(x, y, w, h, amp, kind) a shimmering box this frame: 'heat' (rising air) or 'water' (slow ripple). 4 boxes
     Lumen.flash(col, k)               one bright beat over the scene (an explosion, lightning), fades by itself
     look   how the world is lit: LUMEN_LOOKS below by world, then theme.look on a world, level or room, then
            Lumen.look({...}) at run time (lasts until the next loadLevel). Fields in LUMEN_BASE.
   Lumen.on() says if it is running (a level may skip its own painted glow then, to keep from glowing twice).

   Speed: about a dozen small passes, well under 2 ms on any PC with a graphics chip. A browser without one draws WebGL
   on the processor, slower than the whole game, so there "Auto" leaves it off (tools: ?lumen=1 forces it on, ?lumen=0
   off). */
'use strict';

const LUMEN_BASE = {
  day: 1,            // how much of the scene's own light stays (0.25 = night: lamps matter)
  dayCol: '#ffffff', // tint of that light
  sun: [810, 105],   // where the sun (or moon) hangs, on the screen
  sunCol: '#fff0c4',
  rays: 0.32,        // sun shafts
  shadow: 0.42,      // the soft shadow things cast on the backdrop
  rim: 0.5,          // the lit edge
  bevel: 0.5,        // the rounded shading of everything in front
  deep: 0.45,        // how much big masses darken inside
  soft: 0.55,        // how far the backdrop goes out of focus
  haze: 0.06, hazeCol: '', // air between the backdrop and the play space ('' = the sky's low colour)
  mist: 0, mistCol: '#ffffff', mistY: 380,  // drifting mist from this height down
  caustics: 0,       // dancing light under water
  netDark: 1,        // how much of it shows on black ground in front (0: none, for big rocks that are dark inside)
  bloom: 0.34, bloomAt: 0.82,
  sat: 1.16, contrast: 1.08, lift: '#000000', shadowTint: '#2b2350', lightTint: '#fff2d8', split: 0.16,
  vignette: 0.26, grain: 0.022,
};
// each world's own light (index = world number - 1); a level's def.theme.look goes on top
const LUMEN_LOOKS = {
  1: { lightTint: '#ffeedd' }, 2: { rays: 0.4, sat: 1.2 }, 6: { shadow: 0.5, bloom: 0.4, vignette: 0.32 }, 7: { rays: 0.1, bloom: 0.42, vignette: 0.36 }, 8: { haze: 0.1, contrast: 1.12 },
  9: { day: 0.92, dayCol: '#e6ebff', rays: 0.1, vignette: 0.36 }, 10: { rays: 0.42, bloom: 0.36, sat: 1.2 },
  11: { dayCol: '#f4f8ff', sunCol: '#ffe9d0', shadowTint: '#22386a', mist: 0.14, mistCol: '#ffffff' },
  12: { day: 0.9, dayCol: '#dcd8ff', sunCol: '#cfd8ff', rays: 0.16, mist: 0.34, mistCol: '#8f96cf', bloom: 0.44, vignette: 0.4 },
  13: { haze: 0.1, rays: 0.4, shadowTint: '#2c2a3c' }, 14: { rays: 0, haze: 0, shadow: 0.3, vignette: 0.38, shadowTint: '#141a40', bloom: 0.4 },
  15: { sat: 1.2, bloom: 0.36, lightTint: '#ffeaf4', shadowTint: '#4a1f52' }, 16: { rays: 0.5, sunCol: '#f6ffc0', mist: 0.14, mistCol: '#d8f0c0', shadowTint: '#12382f' },
  17: { rays: 0.4, shadowTint: '#123a5a' }, 18: { sunCol: '#ffd9a0', lightTint: '#ffe6c0', shadowTint: '#4a2030', haze: 0.1, contrast: 1.12 },
  19: { dayCol: '#ffe2d6', sunCol: '#ff9a5c', rays: 0.16, bloom: 0.42, shadowTint: '#3a1028', vignette: 0.38 }, 20: { haze: 0.09, rays: 0.42, mist: 0.16 },
  21: { dayCol: '#c8ecff', sun: [480, -40], sunCol: '#bff4ff', rays: 0.5, caustics: 0.2, netDark: 0, haze: 0.12, hazeCol: '#2a7fb8', shadowTint: '#08304a' }, 22: { lightTint: '#fff0cc' },
  23: { sat: 1.18, shadow: 0.5, rays: 0.2 }, 24: { dayCol: '#d0e0e4', rays: 0.08, mist: 0.36, mistCol: '#7f9c90', bloom: 0.4, vignette: 0.42, shadowTint: '#102030' },
  25: { dayCol: '#ffeadc', bloom: 0.4, vignette: 0.36 }, 26: { dayCol: '#e6eeff', rays: 0.1, bloom: 0.4, shadowTint: '#101c38' }, 27: { sunCol: '#ffd89a', lightTint: '#ffe8bc', shadowTint: '#4a2428', haze: 0.1 },
  28: { dayCol: '#dce2ff', sunCol: '#dfe6ff', rays: 0.14, mist: 0.2, mistCol: '#8a9ad0', bloom: 0.42, vignette: 0.36 }, 29: { bloom: 0.4 }, 30: { rays: 0.5, soft: 0.7, shadowTint: '#17351f' },
  32: { dayCol: '#dde8ec', rays: 0.04, mist: 0.26, mistCol: '#9db0b8', shadowTint: '#1a2834', sat: 1.08 }, 33: { dayCol: '#eaf2ff', mist: 0.16, shadowTint: '#16304e' }, 34: { dayCol: '#e8deff', bloom: 0.42, rays: 0.18 },
  36: { rays: 0.36 }, 37: { dayCol: '#d4def6', rays: 0.06, bloom: 0.42, vignette: 0.42, shadowTint: '#0e1834' }, 38: { dayCol: '#dcd6ff', rays: 0, bloom: 0.44, mist: 0.16, mistCol: '#6a5ec0', vignette: 0.42 },
};

// a level drawn by hand (def.drawn, js/quill.js) stays a drawing: the backdrop keeps its lines, nothing gets a round plastic
// shine, colours stay as they were mixed, and there is some paper in it. Over the world's look, under the level's own
const LUMEN_DRAWN = { soft: 0.1, bloom: 0.2, sat: 1.02, contrast: 1.05, bevel: 0.08, rim: 0.2, deep: 0.24, shadow: 0.24, haze: 0.03, rays: 0.28, split: 0.1, vignette: 0.24, grain: 0.034, shadowTint: '#2c2430', lightTint: '#fff0d4' };

const Lumen = {
  want: (() => { try { return store.get('light') || 'auto'; } catch (e) { return 'auto'; } })(),      // Settings > Lighting: auto | on | off
  gl: null, cv: null, dead: false, soft: false,
  marked: false, lamps: [], warps: [], _flash: 0, _flashT: 0, _flashCol: [1, 1, 1], _run: null, _runFor: null,
  force: (() => { try { const m = /[?&]lumen=([01])/.exec(location.search); return m ? +m[1] : null; } catch (e) { return null; } })(),

  // is the light pass switched on and able to run here (whatever level is up)?
  lit() { return !this.dead && this.want !== 'off' && (!!this.gl || this.start()) && (this.want === 'on' || !this.soft); },
  on() {
    if (this.dead || artPlain() || K3D.on() || K3D.noRender) return false;
    if (this.force === 0 || (this.force == null && this.want === 'off')) return false;
    if (!this.gl && !this.start()) return false;
    return this.force === 1 || this.want === 'on' || !this.soft;
  },
  tell(k, why) { const n = (G.level ? G.level.def.name : '') + ' ' + k; if (this.told.has(n)) return; this.told.add(n); console.warn('Light of ' + n + ': ' + why); },
  told: new Set(),
  look(o) { this._run = Object.assign(this._runFor === G.level && this._run || {}, o); this._runFor = G.level; },
  now() {
    const def = G.level && G.level.def, w = def ? def.world : 0;
    const L = Object.assign({}, LUMEN_BASE, LUMEN_LOOKS[THEME_W], Quill.on() ? LUMEN_DRAWN : null, C.look, G.mode === 'title' ? TitleScene.light : this._runFor === G.level ? this._run : null);
    if (!L.hazeCol) L.hazeCol = C.skyBot;
    // a field of the wrong kind (sun: 0.5) would turn the whole picture black: take the usual one, and say so once
    for (const k in LUMEN_BASE) {
      const b = LUMEN_BASE[k], v = L[k], good = Array.isArray(b) ? Array.isArray(v) && v.length === b.length && v.every(Number.isFinite) : typeof b === 'number' ? Number.isFinite(v) : typeof v === 'string';
      if (!good) { L[k] = b || C.skyBot; this.tell(k, 'cannot be ' + JSON.stringify(v)); }
    }
    for (const k in L) if (!(k in LUMEN_BASE) && k !== 'sunOff') this.tell(k, 'is no field of LUMEN_BASE');
    // no sun in the sky (a room, a cave): no shafts, light from above
    if (L.sunOff === undefined && /,\s*0\)\s*$/.test(C.sun || '')) L.sunOff = true;
    return L;
  },

  // ----- the level's calls
  // The picture so far is put aside and the canvas wiped clean, so what is drawn next knows exactly where it covers the
  // backdrop (its alpha); finish() puts the two together again. Marking twice is fine: the first backdrop joins the second.
  // (auto: render()'s own mark after the shared sky and hills. A level that then paints a whole backdrop of its own and
  // never marks it would count as "all in front": the first frames check, and then its auto mark is dropped)
  mark(auto) {
    if (!this._live || (auto && this._ownBack === G.level)) return;
    this._auto = !!auto; if (this.dry) { this.marked = true; return; }
    const b = this.bcv, w = canvas.width, h = canvas.height;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
    // (the first backdrop comes back from the graphics chip, where it was sent; a copy of it on this side is only kept until
    // the shaders have proved that they run here: it would cost another whole picture every frame)
    if (this.marked) { ctx.globalCompositeOperation = 'destination-over'; if (this.proved) { this.size(); this.run('copy', null, { S: this.tB }, {}); } ctx.drawImage(this.proved ? this.cv : b, 0, 0); }
    if (!this.proved) { if (b.width !== w || b.height !== h) { b.width = w; b.height = h; } this.bctx.globalCompositeOperation = 'copy'; this.bctx.drawImage(canvas, 0, 0); }
    this.send(this.tB);
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h);
    ctx.restore();
    this.marked = true;
  },
  lamp(x, y, r, col, k = 1) {
    if (!this._live || this.lamps.length >= 28) return;
    const m = ctx.getTransform(), s = canvas.width / W, X = (m.a * x + m.c * y + m.e) / s, Y = (m.b * x + m.d * y + m.f) / s, R = r * Math.hypot(m.a, m.b) / s;
    if (X < -R || X > W + R || Y < -R || Y > H + R || k <= 0) return;
    const c = hexRgb(col);
    this.lamps.push([X, Y, R, c[0] / 255 * k, c[1] / 255 * k, c[2] / 255 * k]);
  },
  warp(x, y, w, h, amp = 1, kind = 'heat') {
    if (!this._live || this.warps.length >= 4) return;
    const m = ctx.getTransform(), s = canvas.width / W;
    this.warps.push([(m.a * x + m.e) / s, (m.d * y + m.f) / s, w * m.a / s, h * m.d / s, amp, kind === 'water' ? 1 : 0]);
  },
  flash(col, k = 0.5) { if (reduceMotion) k *= 0.35; const c = hexRgb(col); this._flashCol = c.map(v => v / 255); this._flash = Math.min(0.85, Math.max(this._flash, k)); if (this._flash === Math.min(0.85, k)) this._flashT = G.clock; },

  // ----- the frame (render() calls these)
  begin() { this._live = this.on(); this.marked = false; this.lamps.length = 0; this.warps.length = 0; },
  finish(dt) {
    if (!this._live) return false;
    this._live = false; if (this.dry) return true; // (a level played unseen on the loading screen: its painters see a lit level, but nothing is lit)
    // (by the game's clock when more of it went by than one picture: a run in the tools draws only now and then)
    const gone = G.clock - this._flashT, f = Math.max(0, this._flash - (gone > (dt || 0) * 1.5 ? (gone - (dt || 0)) * 3.2 : 0)); this._flash = Math.max(0, f - (dt || 0) * 3.2); this._flashT = G.clock;
    let ok = true;
    try { this.pass(this.now(), f); if (!this.proved) { this.proved = true; this.bcv.width = this.bcv.height = 1; } } catch (e) { this.dead = true; ok = false; console.warn('Lighting is off:', e); }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    if (!ok) { if (this.marked && !this.proved) { ctx.globalCompositeOperation = 'destination-over'; ctx.drawImage(this.bcv, 0, 0); } ctx.restore(); return false; }
    ctx.globalCompositeOperation = 'copy';
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.cv, 0, 0); ctx.imageSmoothingEnabled = sm; ctx.restore();
    return true;
  },

  // ----- WebGL
  start() {
    if (this.dead) return false;
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 9;
    let gl = null;
    try { gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { /* none */ }
    if (!gl) { this.dead = true; return false; }
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    this.soft = /swiftshader|llvmpipe|software|basic render/i.test(name);
    this.hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (this.cv !== cv) return; this.gl = null; this.cv = null; this.P = null; this._live = false; });
    this.gl = gl; this.cv = cv; this.P = {}; this.T = {}; this.proved = false; this.up = new Map();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.bcv = document.createElement('canvas'); this.bctx = this.bcv.getContext('2d');
    gl.bindVertexArray(gl.createVertexArray());
    const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); this.par(); return t; };
    this.tS = tex(); this.tB = tex();
    return true;
  },
  // the game's picture -> a texture (its memory is asked for once, not every frame)
  send(t) {
    const gl = this.gl, k = canvas.width + 'x' + canvas.height; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    if (this.up.get(t) === k) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); this.up.set(t, k); }
  },
  size() { const cv = this.cv; if (cv.width !== canvas.width || cv.height !== canvas.height) { cv.width = canvas.width; cv.height = canvas.height; } },
  par() { const gl = this.gl; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); },
  target(name, div) {
    const gl = this.gl, w = Math.max(2, Math.round(this.cv.width / div)), h = Math.max(2, Math.round(this.cv.height / div));
    let t = this.T[name];
    if (!t || t.w !== w || t.h !== h) {
      if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
      const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, tx); this.par();
      // (cover, thickness and sun shafts are one number per spot: a quarter of the memory to write and read)
      if (this.hdr && /^(mask|near|mid|far|rays2?)x?$/.test(name)) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w, h, 0, gl.RED, gl.HALF_FLOAT, null);
      else if (this.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
      t = this.T[name] = { tex: tx, fb, w, h };
    }
    return t;
  },
  prog(name) {
    if (this.P[name]) return this.P[name];
    const gl = this.gl, sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(name + ': ' + gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, LUMEN_VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, LUMEN_HEAD + LUMEN_FRAG[name].replace('SCN', LUMEN_SCN.replace(/B/g, name === 'final' ? 'B0' : 'B')))); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ': ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, a.name); }
    return (this.P[name] = { p, u });
  },
  // run a shader into a target (null = the canvas): textures by uniform name, then plain uniforms
  run(name, out, texs, un) {
    const gl = this.gl, P = this.prog(name); gl.useProgram(P.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fb : null);
    const w = out ? out.w : this.cv.width, h = out ? out.h : this.cv.height; gl.viewport(0, 0, w, h);
    let i = 0;
    for (const k in texs) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texs[k].tex || texs[k]); if (P.u[k]) gl.uniform1i(P.u[k], i); i++; }
    for (const k in un) {
      const l = P.u[k], v = un[k]; if (!l) continue;
      if (typeof v === 'number') gl.uniform1f(l, v);
      else if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else gl.uniform4fv(l, v);
    }
    if (P.u.px) gl.uniform2f(P.u.px, 1 / w, 1 / h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  },
  // the first three frames of a level: did it paint over nearly all of the shared backdrop? Then it has one of its own
  covered(mask) {
    const gl = this.gl, t = this.target('few', canvas.width / 48), w = t.w, h = t.h;
    this.run('few', t, { M: mask }, {});
    if (this._seenFor !== G.level) { this._seenFor = G.level; this._seen = 0; }
    this._seen++;
    let sum = 0;
    if (this.hdr) { const a = new Float32Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, a); for (let i = 0; i < a.length; i += 4) sum += a[i]; }
    else { const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); for (let i = 0; i < a.length; i += 4) sum += a[i] / 255; }
    if (sum / (w * h) < 0.94) return true;
    this._ownBack = G.level; this.marked = false;
    return false;
  },
  blur(from, name, div, r) {
    const a = this.target(name + 'x', div), b = this.target(name, div);
    this.run('blur', a, { t: from }, { dir: [r / a.w, 0] }); this.run('blur', b, { t: a }, { dir: [0, r / b.h] });
    return b;
  },
  pass(L, flash, again) {
    const gl = this.gl;
    if (!again) { this.size(); gl.disable(gl.BLEND); this.send(this.tS); }
    const S = this.tS, B = this.marked ? this.tB : this.tS, rgb = c => hexRgb(c).map(v => v / 255), on = this.marked ? 1 : 0;
    const sun = [L.sun[0] / W, 1 - L.sun[1] / H], lit = L.sunOff ? 0 : 1;
    // what stands in front, and how thick it is
    const mask = this.target('mask', canvas.width > 2600 ? 2 : 1);
    this.run('mask', mask, { S }, { on });
    const near = this.blur(mask, 'near', 4, 1.6), far = this.blur(this.blur(near, 'mid', 8, 2.2), 'far', 16, 2.6);
    if (on && this._auto && (this._seenFor !== G.level || this._seen < 3) && !this.covered(mask)) return this.pass(L, flash, true);
    // the backdrop, a little out of focus
    const back = on ? this.blur(B, 'back', 2, 1.1) : B;
    // light that spills
    const br = this.target('br', 4);
    this.run('bright', br, { S, B }, { at: L.bloomAt });
    const b1 = this.blur(br, 'b1', 4, 1.4), b2 = this.blur(b1, 'b2', 8, 1.8), b3 = this.blur(b2, 'b3', 16, 2.2), glow = this.target('glow', 4);
    this.run('glow', glow, { b1, b2, b3 }, {});
    // sun shafts
    const rays = this.target('rays', 4);
    this.run('rays', rays, { S, B, M: mask }, { sun, on, k: L.rays * lit });
    const rays2 = this.blur(rays, 'rays2', 4, 1.2);
    // lamps
    const lampT = this.target('lamps', 4), dirT = this.target('dirs', 4), n = this.lamps.length;
    const pos = new Float32Array(84), col = new Float32Array(84);
    this.lamps.forEach((l, i) => { pos.set([l[0], H - l[1], l[2]], i * 3); col.set([l[3], l[4], l[5]], i * 3); });
    for (const [nm, out] of [['lamps', lampT], ['dirs', dirT]]) {
      const P = this.prog(nm); gl.useProgram(P.p);
      if (P.u.pos) gl.uniform3fv(P.u.pos, pos); if (P.u.col) gl.uniform3fv(P.u.col, col); if (P.u.n) gl.uniform1i(P.u.n, n);
      this.run(nm, out, { M: near }, { on });
    }
    // all of it together
    const wr = new Float32Array(16), wk = new Float32Array(16);
    this.warps.forEach((w, i) => { wr.set([w[0] / W, 1 - (w[1] + w[3]) / H, (w[0] + w[2]) / W, 1 - w[1] / H], i * 4); wk.set([w[4], w[5], 1, 0], i * 4); });
    const P = this.prog('final'); gl.useProgram(P.p); gl.uniform4fv(P.u.wr, wr); gl.uniform4fv(P.u.wk, wk);
    this.run('final', null, { S, B0: B, B: back, M: mask, N: near, F: far, R: rays2, L: lampT, D: dirT, G: glow }, {
      on, sun, lit, clock: reduceMotion ? 0 : G.clock % 1000, cam: (G.camX || 0) / W,
      day: rgb(L.dayCol).map(v => v * L.day), sunCol: rgb(L.sunCol), k1: [L.shadow, L.rim, L.bevel, L.deep], k2: [L.soft, L.haze, L.mist, L.caustics],
      k3: [L.bloom, L.sat, L.contrast, L.split], k4: [L.vignette, L.grain, 1 - L.mistY / H, L.rays * lit],
      netDark: L.netDark, hazeCol: rgb(L.hazeCol), mistCol: rgb(L.mistCol), lift: rgb(L.lift), sTint: rgb(L.shadowTint), lTint: rgb(L.lightTint),
      flash: [...this._flashCol, flash],
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  },
};

// (a lost context can fail half way through a picture, which switches the light off: it gets a new start)
LOST.push(() => { Object.assign(Lumen, { gl: null, cv: null, P: null, dead: false, marked: false, _live: false }); });

const LUMEN_VERT = `#version 300 es
out vec2 v; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); v=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const LUMEN_HEAD = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec2 px;
float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
`;
const LUMEN_SCN = `vec3 scn(vec2 p){ vec4 s=textureLod(S,p,0.); return s.rgb+textureLod(B,p,0.).rgb*(1.-s.a); }`;
const LUMEN_FRAG = {
  copy: `uniform sampler2D S;
void main(){ o=texture(S,v); }`,
  blur: `uniform sampler2D t; uniform vec2 dir;
void main(){ vec4 c=texture(t,v)*.227; c+=(texture(t,v+dir*1.385)+texture(t,v-dir*1.385))*.316; c+=(texture(t,v+dir*3.231)+texture(t,v-dir*3.231))*.0703; o=c; }`,
  // r: how much of the backdrop is covered (1 = in front). S is premultiplied; SCN is the two together
  mask: `uniform sampler2D S; uniform float on;
void main(){ float m=(texture(S,v+px*.25).a+texture(S,v-px*.25).a)*.5; o=vec4(m*on,0.,0.,1.); }`,
  few: `uniform sampler2D M;
void main(){ float n=0.; for(int i=0;i<16;i++) n+=texture(M,v+px*(vec2(float(i%4),float(i/4))-1.5)*.25).r; o=vec4(n/16.,0.,0.,1.); }`,
  bright: `uniform sampler2D S,B; uniform float at;
SCN
void main(){ vec3 c=(scn(v+px*.5)+scn(v-px*.5)+scn(v+vec2(px.x,-px.y)*.5)+scn(v+vec2(-px.x,px.y)*.5))*.25;
 float m=max(c.r,max(c.g,c.b)), s=m-min(c.r,min(c.g,c.b)); float k=smoothstep(at,1.02,m*(.82+.26*s)); o=vec4(c*k,1.); }`,
  // the three sizes of spilled light in one picture
  glow: `uniform sampler2D b1,b2,b3;
void main(){ o=vec4(texture(b1,v).rgb*.42+texture(b2,v).rgb*.36+texture(b3,v).rgb*.34,1.); }`,
  // light marches from each spot towards the sun; anything in front blocks it
  rays: `uniform sampler2D S,B,M; uniform vec2 sun; uniform float on,k;
SCN
void main(){ if(k<=0.){ o=vec4(0.); return; } vec2 d=(sun-v)/28.; float a=0.,w=1.; vec2 p=v; vec2 asp=vec2(1.778,1.);
 float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); p+=d*j;
 for(int i=0;i<28;i++){ float open=on>.5?1.-textureLod(M,p,0.).r:smoothstep(.72,.98,lum(scn(p))); float near=exp(-dot((p-sun)*asp,(p-sun)*asp)*5.); a+=open*w*near; w*=.968; p+=d; }
 o=vec4(vec3(a/17.),1.); }`,
  lamps: `uniform vec3 pos[28]; uniform vec3 col[28]; uniform int n;
void main(){ vec2 p=v*vec2(960.,540.); vec3 c=vec3(0.); for(int i=0;i<28;i++){ if(i>=n) break; vec2 d=pos[i].xy-p; float f=clamp(1.-length(d)/pos[i].z,0.,1.); f=f*f*(.45+.55*f); c+=col[i]*f; } o=vec4(c,1.); }`,
  dirs: `uniform vec3 pos[28]; uniform vec3 col[28]; uniform int n;
void main(){ vec2 p=v*vec2(960.,540.); vec2 a=vec2(0.); float t=.0001; for(int i=0;i<28;i++){ if(i>=n) break; vec2 d=pos[i].xy-p; float l=length(d); float f=clamp(1.-l/pos[i].z,0.,1.); f=f*f*dot(col[i],vec3(.33)); a+=d/(l+18.)*f; t+=f; } o=vec4(a/t*.5+.5,t,1.); }`,
  final: `uniform sampler2D S,B0,B,M,N,F,R,L,D,G; uniform vec2 sun; uniform float on,lit,clock,cam,netDark;
uniform vec3 day,sunCol,hazeCol,mistCol,lift,sTint,lTint; uniform vec4 k1,k2,k3,k4,flash; uniform vec4 wr[4]; uniform vec4 wk[4];
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
SCN
// which way the thickness of what stands in front falls off
vec2 slope(vec2 p){ vec2 e=vec2(3./960.,3./540.); return vec2(textureLod(N,p+vec2(e.x,0.),0.).r-textureLod(N,p-vec2(e.x,0.),0.).r,textureLod(N,p+vec2(0.,e.y),0.).r-textureLod(N,p-vec2(0.,e.y),0.).r); }
float fbm(vec2 p){ return ns(p)*.55+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.17; }
void main(){
 vec2 uv=v;
 for(int i=0;i<4;i++) if(wk[i].z>.5){ vec4 r=wr[i]; vec2 e=smoothstep(vec2(0.),vec2(.03),uv-r.xy)*smoothstep(vec2(0.),vec2(.03),r.zw-uv); float k=e.x*e.y*wk[i].x;
   if(wk[i].y<.5) uv+=vec2(sin(uv.y*95.-clock*7.)+sin(uv.y*41.-clock*4.3+uv.x*30.),0.)*.0011*k; else uv+=vec2(sin(uv.y*34.+clock*1.7)+sin(uv.y*61.-clock*2.3),sin(uv.x*28.+clock*1.3)*1.2)*.0012*k; }
 // (T: plain reads, so that they may stand behind an if: where nothing stands in front, what it would look like is not worked
 // out, and the backdrop is not where it is covered. That is half of the work, and the same picture)
 #define T(t,p) textureLod(t,p,0.)
 vec4 S0=T(S,uv); float m=on>.5?S0.a:1.; vec3 s=S0.rgb/max(S0.a,.004);
 vec2 e=vec2(1./960.,1./540.);
 vec2 toSun=mix(vec2(-.25,1.),normalize((sun-uv)*vec2(1.778,1.)+vec2(0.,.35)),lit);
 vec3 c=s, bg=vec3(0.);
 // the backdrop: softer, hazier, with the shadow of what stands in front of it
 if(on>.5&&m<1.){ bg=mix(T(B0,uv).rgb,T(B,uv).rgb,k2.x);
  float sh=T(N,uv+toSun*e*vec2(9.,9.)).r*.62+T(N,uv+toSun*e*4.).r*.38, wide=T(F,uv+toSun*e*14.).r;
  bg=mix(bg,hazeCol,k2.y*(1.-.5*uv.y));
  bg*=1.-k1.x*(sh*.78+wide*.34)*vec3(.92,.96,.84); c=bg; }
 // what stands in front: rounded, lit from the sun's side, darker deep inside
 if(on>.5&&m>0.){ float side=dot(-slope(uv),normalize(toSun));
  float edge=clamp(m-T(M,uv+toSun*e*1.7).r*.5-T(M,uv+toSun*e*2.9).r*.5,0.,1.);
  float deep=smoothstep(.55,1.,T(F,uv).r)*smoothstep(.9,1.,T(N,uv).r);
  vec3 fg=s; fg*=1.+k1.z*clamp(side*2.2,-.62,.55); fg*=1.-k1.w*deep; fg+=sunCol*edge*k1.y*(.35+.65*lum(s))*(.5+.5*lit);
  c=mix(bg,fg,m); }
 // daylight and lamps (a lamp catches the edges and the grain of whatever it falls on)
 vec3 la=T(L,uv).rgb, mul=day, add=vec3(0.);
 if(la.r+la.g+la.b>0.){ vec2 ld=T(D,uv).xy*2.-1., n=-slope(uv);   // (only where lamplight falls: this is the dearest part of the picture)
 vec2 gl=vec2(lum(scn(uv+vec2(e.x,0.)))-lum(scn(uv-vec2(e.x,0.))),lum(scn(uv+vec2(0.,e.y)))-lum(scn(uv-vec2(0.,e.y))));
 float relief=1.+clamp(dot(n*2.4-gl*.9,ld),-.55,.9);
 float shade=mix(1.,.72,(1.-m)*on);
 mul+=la*1.35*relief*shade; add=la*.05*relief; }
 c=c*mul+add;
 // caustics under water
 if(k2.w>0.){ vec2 q=uv*vec2(15.,8.5)+vec2(cam*15.,0.); float t=clock*.55; float a=ns(q+vec2(t,t*.7)),b=ns(q*1.31-vec2(t*.8,t*.5)+4.); float w=pow(1.-abs(a-b),14.); c+=w*k2.w*sunCol*(.35+.65*uv.y)*(.5+.5*m)*mix(1.,mix(smoothstep(.04,.2,lum(s)),1.,netDark),m*on); }
 // sun shafts, mist, spilled light
 float ry=T(R,uv).r; c+=sunCol*ry*k4.w*mix(.62,.34,m*on)*(1.-min(c,vec3(1.))*.86);
 if(k2.z>0.){ float f=fbm(vec2(uv.x*3.4+cam*2.2+clock*.022,uv.y*5.-clock*.01)); float y=smoothstep(k4.z+.22,k4.z-.3,uv.y); c=mix(c,mistCol,clamp(f*1.3-.22,0.,1.)*y*k2.z*mix(1.,.38,m*on)); }
 c+=T(G,uv).rgb*k3.x;
 c=mix(c,flash.rgb,flash.a*(.35+.65*lum(c)));
 // the grade
 float l=lum(c); c=mix(vec3(l),c,k3.y); c=(c-.5)*k3.z+.5+lift*.25;
 c=mix(c,c*mix(sTint*1.9,vec3(1.),smoothstep(0.,.55,l)),k3.w); c=mix(c,c*lTint*1.04,k3.w*smoothstep(.45,1.,l));
 c=mix(c,1.-exp(-c*1.55),smoothstep(.82,1.35,max(c.r,max(c.g,c.b)))*.75);
 vec2 q=(v-.5)*vec2(1.,.92); c*=1.-k4.x*smoothstep(.16,.62,dot(q,q)*1.75);
 c+=(h2(gl_FragCoord.xy+fract(clock)*61.)-.5)*k4.y;
 o=vec4(clamp(c,0.,1.),1.);
}`,
};

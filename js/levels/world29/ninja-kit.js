/* Pip & Bo - World 29 Ninja Dojo: shared helpers for the four ninja levels (loads before them). */
'use strict';

/* The only global here is NINJA: small jobs all four levels need, never the rules of one, and no state between levels
   (state lives in G.mst). What is drawn is in ninja-art.js, ninja-pen.js, ninja-folk.js and each level's own art file.
   Usual start of a level file:   (() => { const K = NINJA; ... NINJA.defs.<mode> = {...}; })();

   THE MANUAL. "st" is always the level's G.mst.
   Registering
     NINJA.defs                      {} : each level file ends with NINJA.defs.<mode> = { name, world: 28, ... }.
     K.stubMap()                     an 18-row map with nothing but the two spawn points.
   Small maths
     K.FONT(n)                       the body font string at n px.      K.lerp(a, b, u)      K.smooth(u) smoothstep 0..1
     K.hash(n)                       a steady 0..1 number from n (scenery that must not flicker; never Math.random in draw).
   Players and keys
     K.quiet(id)                     true when the computer plays that character in 1-player mode (no key prompts for it).
     K.track(st)                     every tick: notes who pressed something (needs st.inT = [0, 0], st.personT = 0).
     K.idle(st, dt, wait = 12)       no person pressed anything for `wait` s: returns true and stops the clock ("Taking a break").
     K.hide(st) / K.unhide(st)       hide the engine bodies while the level draws Pip and Bo itself (draw: hide, drawTop: unhide).
     K.place(id, sx, sy)             screen px of the feet: keeps the engine player there for name tags and speech bubbles.
   Effects (K.fx(st) in setup makes st.parts, st.pops, st.hints, st.msg, st.hinted; K.tickFx(st, dt) every tick)
     K.pop(st, x, y, word, col, size)         a floating word ("Bonk!").
     K.part(st, x, y, vx, vy, life, col, size, grav, kind)   kind: 'dot' | 'star' | 'conf' | 'note' | 'smoke' | 'dust' | 'leaf'
     K.confetti(st, x, y, n)   K.poof(st, x, y, n = 10) ninja smoke
     K.drawParts(st, camX = 0)                inside the camera transform.
     K.star(x, y, ro, ri, rot)                a 5-point star PATH (then fill).
   Messages
     K.BREAK                                  the "Taking a break..." text.
     K.goldHelp(st, text, life = 4.4)         THE gold-help banner: gold message with a star, the ninjaHelp sound, and
                                              st.stats.helps++ (when st.stats exists). Catch-up help must go through it.
     K.drawMsg(st, m, rightX = W - 14)        draws a message (st.msg, or { text, col, t, life }) in the HUD, screen px.
     K.hint(st, id, text, life = 2.8)         a bubble over a player.   K.hintOnce(st, name, id, text, life)
     K.helpLine(n)                            the results-card line for n gold helps ('' when 0).
   Sounds (Sfx.play('ninjaWhoosh', pitch)): ninjaWhoosh (throw / swing), ninjaBonk (foam star bonk), ninjaTik (pebble),
     ninjaGong, ninjaShing (sword deflect), ninjaCheer, ninjaHelp (played by K.goldHelp), ninjaAlert ("!"), ninjaDizzy,
     ninjaPoof (smoke), ninjaClink (hook bites). Levels add their own as Sfx.extra.<mode>Name. Gold (C.gold) is kept for
     help and "press now". */
const NINJA = (() => {
  const K = { defs: {} };
  const FONT = n => '700 ' + n + 'px "Atkinson Hyperlegible", system-ui, sans-serif';
  const TAU = Math.PI * 2;
  K.FONT = FONT;
  K.lerp = (a, b, u) => a + (b - a) * u;
  K.smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  K.hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
  K.stubMap = () => [...Array(15).fill('.'.repeat(32)), '..1.2' + '.'.repeat(27), '.'.repeat(32), '.'.repeat(32)];
  K.BREAK = 'Taking a break... press anything to go on';

  /* ---------- players and keys ---------- */
  // 1-player mode: the computer plays this character (no key reminders for it)
  K.quiet = id => typeof cpuSolo === 'function' && cpuSolo() && cpuOn(id);
  // who pressed anything this tick (st.inT per seat; st.personT for a person)
  K.track = st => {
    for (const q of [0, 1]) {
      const p = G.players[q], i = p.input;
      const any = i.left || i.right || i.jump || i.down || i.up || i.act || p.pendingJump || p.pendingAct;
      if (any) st.inT[q] = G.time;
      if (any && !cpuOn(q)) st.personT = G.time;
    }
  };
  // nobody (no person) has pressed anything for `wait` s: the level takes a break and the clock stops
  K.idle = (st, dt, wait = 12) => {
    const people = [0, 1].filter(q => !cpuOn(q));
    const w = G.introT <= 0 && people.length > 0 && G.time - st.personT > wait;
    if (w) G.time -= dt;
    return w;
  };
  // the engine bodies stay hidden while a level draws Pip and Bo itself; their x / y follow for name tags and bubbles
  K.hide = st => { st.hid = G.players.map(p => p.alive); for (const p of G.players) p.alive = false; };
  K.unhide = st => { if (st.hid) { G.players.forEach((p, i) => { p.alive = st.hid[i]; }); st.hid = null; } };
  K.place = (id, sx, sy) => { const p = G.players[id]; p.x = sx - PW / 2; p.y = sy - PH; p.alive = true; p.grounded = true; p.vy = 0; p.stun = 0; };

  /* ---------- effects ---------- */
  K.fx = st => { st.parts = []; st.pops = []; st.hints = [null, null]; st.msg = null; st.hinted = {}; };
  // the floating words, each whole in the picture however near the edge it began
  // (box { x, y, w }: somebody's prompt, its tip and half its width. Words step aside from it)
  K.words = (st, box) => { const m = ctx.getTransform(), top = -m.f / m.d, L = -m.e / m.a, R = L + ctx.canvas.width / m.a; for (const q of st.pops) { const h = Math.min((R - L) / 2, q.s.length * q.size * 0.3 + 12); if (q.x < L - h * 0.5 || q.x > R + h * 0.5) continue; const x = q.x, y = q.y; q.y = Math.max(y, top + q.size * 0.8 + q.t * 30); if (box && Math.abs(q.y - q.t * 30 - box.y + 45) < 24 + q.size * 0.6 && Math.abs(x - box.x) < box.w + h) q.x = box.x + (x < box.x ? -1 : 1) * (box.w + h); q.x = clamp(q.x, L + h, R - h); wordPop(q); q.x = x; q.y = y; } };
  K.pop = (st, x, y, s, col, size) => { y = wordRoom(st.pops.map(q => ({ s: q.s, x: q.x, y: q.y - q.t * 30, size: q.size, t: q.t })), s, x, y, size || 18); st.pops.push({ x, y, s, col: col || '#ffffff', size: size || 18, t: 0 }); if (st.pops.length > 10) st.pops.shift(); };
  K.part = (st, x, y, vx, vy, life, col, size, grav, kind) => {
    if (st.parts.length > 300) st.parts.shift();
    st.parts.push({ x, y, vx, vy, life, max: life, col, size, grav: grav || 0, kind: kind || 'dot', r: Math.random() * 6 });
  };
  K.confetti = (st, x, y, n) => {
    const cols = ['#e6b84e', '#efe4c8', '#c9707a', '#8fb4c4', '#a8b878', '#d9713e'];
    for (let i = 0; i < n; i++) { const a = -Math.PI * (0.1 + 0.8 * Math.random()), sp = 140 + Math.random() * 220; K.part(st, x, y, Math.cos(a) * sp, Math.sin(a) * sp, 1.6, cols[i % cols.length], 4, 260, 'conf'); }
  };
  // a ninja smoke puff (a job swap, a vanish, a dizzy guard popping back up)
  K.poof = (st, x, y, n = 10) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, sp = 20 + Math.random() * 70; K.part(st, x + Math.cos(a) * 8, y + Math.sin(a) * 8, Math.cos(a) * sp, Math.sin(a) * sp - 20, 0.7 + Math.random() * 0.3, i % 3 ? 'rgba(214,208,240,0.85)' : 'rgba(255,255,255,0.9)', 7 + Math.random() * 5, -20, 'smoke'); } };
  K.hint = (st, id, text, life) => { if (K.quiet(id)) return; st.hints[id] = { text, t: 0, life: life || 2.8 }; };
  K.hintOnce = (st, name, id, text, life) => { if (st.hinted[name]) return; st.hinted[name] = true; K.hint(st, id, text, life); };
  // catch-up help is gold and announced, never hidden, and counted for the results card
  K.goldHelp = (st, text, life) => {
    st.msg = { text, col: C.gold, t: 0, life: life || 4.4, gold: true };
    if (st.stats) st.stats.helps = (st.stats.helps || 0) + 1;
    Sfx.play('ninjaHelp');
  };
  // ages the pops, particles, hints and the message line
  K.tickFx = (st, dt) => {
    for (let i = st.parts.length - 1; i >= 0; i--) {
      const q = st.parts[i];
      if ((q.life -= dt) <= 0) { st.parts.splice(i, 1); continue; }
      q.vy += q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += dt * 5;
      if (q.kind === 'dust' || q.kind === 'smoke' || q.kind === 'leaf') q.vx *= 1 - dt * 2;
      if (q.kind === 'smoke') q.size += dt * 6;
    }
    for (const q of st.pops) q.t += dt;
    st.pops = st.pops.filter(q => q.t < 1.3);
    for (const k of [0, 1]) { const h = st.hints[k]; if (h && (h.t += dt) >= h.life) st.hints[k] = null; }
    if (st.msg && (st.msg.t += dt) >= st.msg.life) st.msg = null;
  };
  K.star = (x, y, ro, ri, rot) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    ctx.closePath();
  };
  // particles in world px (call inside the camera transform); cx culls off-screen ones
  K.drawParts = (st, cx = 0) => Quill.bare(() => {   // (small and bright: without an ink line)
    for (const q of st.parts) {
      if (q.x < cx - 40 || q.x > cx + W + 40) continue;
      const a = clamp(q.life / q.max, 0, 1);
      ctx.globalAlpha = a; ctx.fillStyle = q.col;
      if (q.kind === 'star') { K.star(q.x, q.y, q.size * 1.8, q.size * 0.7, q.r); ctx.fill(); }
      else if (q.kind === 'conf') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.fillRect(-q.size, -q.size / 2, q.size * 2, q.size); ctx.restore(); }
      else if (q.kind === 'leaf') { ctx.beginPath(); ctx.ellipse(q.x, q.y, q.size * 1.6, q.size * 0.6, q.r, 0, TAU); ctx.fill(); }
      else if (q.kind === 'note') text('♪', q.x, q.y, 14 + q.size, q.col, 'center', 'body');
      else if (q.kind === 'smoke') { ctx.globalAlpha = a * 0.7; circle(q.x, q.y, q.size); ctx.fill(); }
      else { circle(q.x, q.y, q.size * (0.5 + 0.5 * a)); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  });

  /* ---------- HUD ---------- */
  K.helpLine = n => (n ? 'Gold help: ' + n + (n === 1 ? ' time' : ' times') + '. Next time, try it without!' : '');
  // the message line (gold help, taking a break): top middle when it fits, else under the level pill
  K.drawMsg = (st, m, rightX = W - 14) => {
    if (!m) return;
    const big = hudBig();
    let fs = big ? 20 : 14;
    const h = big ? 32 : 26, str = m.gold ? '★ ' + m.text : m.text;
    ctx.font = FONT(14);
    const left = 14 + ctx.measureText(levelCode(G.levelIndex) + ' · ' + G.level.def.name).width + 28 + 10, right = rightX - 10;
    ctx.font = FONT(fs);
    let w = ctx.measureText(str).width + 30, cx = W / 2 + 40, y = 12;
    if (w <= right - left) cx = clamp(cx, left + w / 2, right - w / 2);
    else {
      cx = W / 2; y = big ? 96 : 80;
      while (w > W - 40 && fs > 11) { fs--; ctx.font = FONT(fs); w = ctx.measureText(str).width + 30; }
    }
    ctx.globalAlpha = clamp((m.life - m.t) / 0.3, 0, 1);
    const px = pill(cx, y, w, h, 'center');
    if (m.gold) { ctx.strokeStyle = C.gold; ctx.lineWidth = 2; rr(px, y, w, h, h / 2); ctx.stroke(); }
    text(str, cx, y + h / 2 + 0.5, fs, m.col, 'center', 'body'); ctx.globalAlpha = 1;
  };

  /* ---------- shared sounds ---------- */
  Sfx.extra.ninjaWhoosh = function (p) { p = p || 1; this.tone(320 * p, 0.12, 'sawtooth', 0.018, 900 * p); this.tone(1200 * p, 0.1, 'sine', 0.02, 500 * p, 0.02); };
  Sfx.extra.ninjaBonk = function (p) { p = p || 1; this.tone(190 * p, 0.14, 'sine', 0.09, 95 * p); this.tone(540 * p, 0.06, 'triangle', 0.03, 380 * p, 0.01); };
  Sfx.extra.ninjaTik = function (p) { p = p || 1; this.tone(1500 * p, 0.03, 'square', 0.03, 900 * p); this.tone(700 * p, 0.04, 'triangle', 0.03, 500 * p, 0.03); };
  Sfx.extra.ninjaGong = function () { this.tone(196, 0.9, 'sine', 0.08, 190); this.tone(294, 0.7, 'triangle', 0.04, 288); this.tone(588, 0.4, 'sine', 0.02, 580, 0.01); };
  Sfx.extra.ninjaShing = function (p) { p = p || 1; this.tone(1800 * p, 0.1, 'triangle', 0.04, 2600 * p); this.tone(2600 * p, 0.18, 'sine', 0.025, 3200 * p, 0.04); };
  Sfx.extra.ninjaCheer = function () { [587, 659, 784, 988, 1175, 988, 1175].forEach((f, i) => this.tone(f, 0.11, 'triangle', 0.05, null, i * 0.08)); };
  Sfx.extra.ninjaHelp = function () { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.05, null, i * 0.07)); };
  Sfx.extra.ninjaAlert = function () { this.tone(660, 0.08, 'square', 0.04); this.tone(990, 0.16, 'square', 0.04, null, 0.09); };
  Sfx.extra.ninjaDizzy = function () { [700, 560, 620, 480].forEach((f, i) => this.tone(f, 0.1, 'sine', 0.04, f * 0.85, i * 0.09)); };
  Sfx.extra.ninjaPoof = function () { this.tone(220, 0.22, 'sawtooth', 0.02, 70); this.tone(900, 0.1, 'sine', 0.015, 300, 0.02); };
  Sfx.extra.ninjaClink = function () { this.tone(1300, 0.05, 'square', 0.03); this.tone(1950, 0.09, 'triangle', 0.03, null, 0.03); };
  return K;
})();

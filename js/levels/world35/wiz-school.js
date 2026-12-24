/* Pip & Bo - Level 35-1 Moonwick Academy (World 35 Wizard Academy, one long team level): the core. */
'use strict';

/* ===== 35-1 Moonwick Academy (mode 'wizschool', team) ===================================================
   Gavyn's idea (Nov 2026): "one long level of learning to become a wizard". Pip and Bo arrive at MOONWICK ACADEMY, a
   crooked old wizard school on a floating island, as first-years, take ten classes (one spell each), sit the final
   exam (a spell goes wrong and wakes the Blot, a huge ink monster) and graduate with a friendly duel for Top of the
   Class. ONE level, 12 rooms ("classes"), each about 2 minutes for a good pair (the exam and the duel about 3): the
   core keeps a CHECKPOINT at the start of every class (in the browser too) and every class keeps mid-class safe spots.
   Built like 30-1 The Time Thief (read its header): the same phase contract, renamed tth -> wiz.
   Everything is original (Gavyn's hard rule): no names, creatures, spell words, houses, sports or looks from any
   existing wizard story. Spells have plain names (Zoom, Lift, Brew, Glow...).
   Thrills are welcome (not a game for toddlers: the cellars are dark, the Blot is creepy), but nobody is ever hurt:
   every fail is a soft fail, a counted "Oops!" (a fizzle) with a short pop-back.

   HEADMISTRESS THIMBLEWICK (st.hm) plays the part the Time Thief plays in 30-1: a tiny, very old wizard who never leaves
   her floating patchwork armchair, with a hat taller than she is and a teacup that refills itself. She flies ahead,
   talks in a speech bubble, announces each class, jokes when you fail and hands out the stars. Kind but dry.
   Pip and Bo wear first-year robes (Pip's trimmed orange, Bo's blue), floppy pointed hats and carry stubby wands. Every
   class won adds a star in that class's spell colour to both hats (the outfit 'moonwick', wiz-art.js).

   CLASSES, in order (phase key: title, spell, scrolls):
     broom       Broom Flying                Zoom (sky blue)             right
     lift        Levitation                  Lift (violet)               up
     cauldron    Runaway Cauldron            Brew (green)                right, downhill
     glow        Light Spell                 Glow (yellow)               right, dark
     morph       Shape Shifting              Morph (pink)                right
     size        Shrink and Grow             Shrink / Grow (teal)        right
     frostflame  Frost and Flame             Frost / Flame (ice, orange) right
     shield      Shield Charm                Shield (gold)               right
     portal      Portal Class                Door (indigo)               up
     beast       Beast Taming                Tame (cloud grey)           right
     exam        Final Exam: The Big Mistake all of them (the Blot)      right, then an arena
     duel        Graduation Duel             versus, best of 3           a fixed arena

   FILES. This file is the CORE: the world and level entries, MODES.wizschool, the WIZ_PHASES registry (with a working
   stub per class), Thimblewick's drawing and poses, the spell kit (colours, icons, rings, sounds), the hats, soft fails,
   badges, news / hint / speech bubbles, per-role act labels, gold help, the idle wait, class changes (the
   school-bell cutscene), checkpoints, the HUD, the ending, stats and the test hook. Each class lives in its own file and
   REPLACES its stub by assigning WIZ_PHASES.<phase> = { ... }:
     js/levels/world35/wiz-broom.js  wiz-lift.js  wiz-cauldron.js  wiz-glow.js  wiz-morph.js  wiz-size.js
                       wiz-frostflame.js  wiz-shield.js  wiz-portal.js  wiz-beast.js  wiz-exam.js  wiz-duel.js
     js/cpu/levels/world35/wiz-school.js (core brain, WIZ_BRAINS, stub brains)   then one brain file per class
   If a class file is missing or throws before its assignment, the stub keeps the level playable. Every top-level name
   starts with wiz / WIZ (a class file uses wiz<Class> / WIZ<CLASS>, e.g. wizBroom* / WIZBROOM*); every Sfx.extra
   sound with 'wiz'.

   =================================================== PHASE CONTRACT ===================================================
   As in 30-1 (time-thief.js), with these names: wizRoom(phase, fields), st.ph, st.phase, st.phaseNo (0..11), st.phT,
   st.cls (WIZ_CLASSES[st.phase]: { title, spell, spellName, col, where }), st.hm (Thimblewick), st.cam, st.stars (12
   booleans: the 10 spells, the exam seal, the duel trophy), st.idle, st.cut, st.celebT, st.stats ({ oops: [pip, bo],
   team, kinds, help, phaseT, <phase>: {} }), st.safe, st.warn.
   HOOKS of WIZ_PHASES.<phase>: setup step wait coast drawBack draw drawTop hide hud hudText progress labels legend roles jobKeys
   busy present headLift onBonk onKill onRespawn bubblePos stat statLine, and one more:
     plan(st)          -> [pip, bo]: per player { x, y (world coords, optional), hold: 'act'|'up'|..., tap, why }: what
                       that player should be doing right now. The hint bubbles, the HUD and the brain all read it, so
                       the computer partner and the prompts never disagree (Moonwick rule 5).
     backdrop(st)      -> true: paints the scenery in screen coords behind everything (WZA.back). The room's `cam`
                       (js/camera.js) may zoom in on the pair; the HUD and the bubbles follow it (Cam.sx / Cam.sy).
   Nobody changes jobs inside a class (Gavyn, Nov 2026): the first job goes to Pip in one class and to Bo in the next.
   PICTURES: wiz-art.js (WZA: the school, Thimblewick, robes, spells) and art-<class>.js; the class files hold the rules.
   ROOM FIELDS as in 30-1 (title, phase, tip, act, legend, jobs, map, theme, look, first); the jobKeys(st) hook says
   who has which job (see time-thief.js).

   HELPERS (inside the tick unless noted) — the 30-1 ones renamed, plus:
     Phase flow  wizPhaseDone(st, { say, got })  the class is won: the spell's star flies from Thimblewick's wand to
                 both hats and its strip slot ("Spell learned: Zoom!"), the school bell rings, the corridor doors close,
                 the next class starts after WIZ.leaveT s. got (default true) false skips the star.
     Talk        wizSay(st, text, life)  her bubble.  wizNews  wizHint  wizKey  wizPop  wizWarn  (as in 30-1)
     Jobs        wizShowBadges(st, s)  wizActLabels(st)
     Soft fails  wizOops(st, p, o) = wizBonk with "Oops!" (a fizzle sound): o as tthBonk's ({ kind, word, fromX, to,
                 safe, still, at }).   wizTeamOops(st, o) a team soft fail (= tthBump).
     Gold help   wizHelp(st, text, o)  gold news + chime.   wizMiss(st, part) -> the Oops count of that part of the
                 section so far (+1); wizGoldOnce(st, key, text, o) -> true the first time (gives the help). The rule:
                 after WIZ.goldAfter (3) Oops inside one part of a section, an announced gold helper.
     Flags       wizDrawFlag(x, groundY, lit, col)  a mid-class safe-spot banner (world coords).
     Players     wizPlatform  wizControl  wizCoast  wizGroundY  wizScreen  wizHumanIds  wizUp (as in 30-1)
                 wizDrawHero(id, x, y, o)  Pip or Bo WITH robe, hat and wand (o.noHat, o.noRobe, o.wand: false).
     Spell kit   WIZ_SPELLS[key] = { name, col, dark, glow }   wizSpellRing(x, y, r, key, t, a)  a spell-coloured
                 ring of sparks.   wizSparks(x, y, key, n)  a puff of sparks.   wizWandTip(p) -> { x, y } (screen when
                 between ticks, world inside).   wizDrawStar(x, y, r, col, o)   wizDrawSpellIcon(key, x, y, r)
                 wizCastSound(key)  the spell's chime (the same in the class and in the exam).
     Random      wizRand() (all gameplay randomness; tests seed it). No Math.random in gameplay.
   STATS. Results card: Time, Record (framework), Oops; then "Spells learned 10/10", the duel line and the closing
   line. Medal (MODES.wizschool.medals from WIZ.medal, js/medals.js) by play time (G.time; it stops while she waits
   for an away person) and Oops.
   CHECKPOINTS as in 30-1 (store key 'wiz:cp'; World 30's 'tth:cp' is never touched).
   TEST HOOK. window.__pipbo.MODES.wizschool.test: jump(k, { seed, intro }), st(), ph(), phase(), calm(), done(o),
   ending(), bonk(id, o), seed(n), index(), stub(phase), cp(on), cpGet(), cpClear().
     node tools/w35/play.js <phase|all> [--who=pair|noisy|idle|kid] [--seeds=1,2,3] [--max=600] [--trace=5]
     node tools/w35/shot.js <phase> <seconds> out.png [--who=pair|idle] [--phone] [--solo=0|1]
     node tools/w35/stuck.js <phase|all> [--human=lag,eager,slow]
     node tools/cpu-test.js 35-1 --who=pair   (the computer plays both; the whole level must clear)
   ====================================================================================================================== */

/* ===== RICH: prop painters shared by Worlds 35-39 (art pass, Nov 2026) ===============================================
   Gavyn (2026-11-17): "the brown things on the ground ... I want to have way more detail". Everything players stand on,
   jump over, push, collect or dodge gets a base colour, a darker lower/right side, a thin lit top/left edge, an outline
   in a dark shade of its own colour, a soft ground shadow and small themed details (grain, knots, nails, mortar,
   rivets, pebbles, cracks, moss...). Drawing only: every painter fills exactly the box it is given, so the silhouette
   still matches the hitbox (a lip of grass or moss, or a shadow, may hang over by a few px).
   This file loads first of Worlds 35-39, so their kits (WIZ, STUDIO, TOURNEY, SPY, CAVE) can all use RICH.
   Painters take the context to draw on (c) first, so they paint the same into a cached picture or onto the screen:
     RICH.wood(c, x, y, w, h, o)     boards: o.col, o.boards (rows, 1), o.seam (plank length, 0 = none), o.nails, o.r,
                                     o.vert (boards run up and down), o.knots (1), o.seed, o.edge (false: no outline)
     RICH.stone(c, x, y, w, h, o)    coursed blocks: o.col, o.mortar, o.course (block height, 22), o.len (block length,
                                     46), o.moss, o.cracks (1), o.seed, o.r, o.edge
     RICH.metal(c, x, y, w, h, o)    a plate: o.col, o.rivets (spacing, 0 = none), o.seams (panel length), o.scratch,
                                     o.hazard (a diagonal stripe band at the top), o.seed, o.r, o.edge
     RICH.bricks(c, x, y, w, h, o)   o.col, o.mortar, o.bh (brick height, 12), o.bw (26), o.seed, o.edge
     RICH.dirt(c, x, y, w, h, o)     layered earth with shaded pebbles and roots: o.col, o.gx (world x of the left edge,
                                     so strata line up across chunks), o.seed, o.grass (a grass lip colour), o.roots
     RICH.road(c, x, y, w, h, o)     asphalt or packed sand: o.col, o.gx, o.seed, o.cracks, o.patches
     RICH.rock(c, x, y, w, h, o)     cave rock with strata, cracks and specks: o.col, o.gx, o.seed, o.wet
     RICH.pebble(c, x, y, r, col, seed)  one shaded pebble.      RICH.shadow(c, cx, cy, rw, rh, a) a soft ground shadow.
   Caching (still art is painted once and copied, like SHRUNK.pic):
     RICH.pic(key, w, h, paint, x, y, pad)   paint(c, w, h) once into a picture w x h (plus pad px all round) and copy
                                     it with its top-left at x, y. The key must change whenever the picture would.
     RICH.strip(key, x0, x1, y, h, cw, paint)  a long ground band from world x0 to x1 in chunks cw wide: each chunk
                                     is a picture painted by paint(c, gx, cw, h) (gx = the chunk's world x), only the
                                     chunks between x0 and x1 are copied; the caller clips it to the visible span.
   Colour helpers ('#rrggbb' in, '#rrggbb' out, so they chain): RICH.lit(c, f), RICH.dk(c, f), RICH.mix(a, b, t),
     RICH.rgba(c, a), RICH.r(seed, k) (0..1 from the shared hash). */
const RICH = (() => {
  const R = {}, TAU = Math.PI * 2;
  const rgb = c => { const n = parseInt(String(c).slice(1, 7), 16) || 0; return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hex = (r, g, b) => '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const memo = new Map();
  R.mix = (a, b, t) => { const k = a + b + t; let v = memo.get(k); if (v) return v; const A = rgb(a), B = rgb(b); v = hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); memo.set(k, v); return v; };
  R.lit = (c, f) => R.mix(c, '#ffffff', f);
  // darker towards a deep ink of the same hue (not pure black)
  R.dk = (c, f) => { const A = rgb(c); return R.mix(c, hex(A[0] * 0.18 + 6, A[1] * 0.18 + 6, A[2] * 0.2 + 12), f); };
  R.rgba = (c, a) => { const A = rgb(c); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; };
  R.r = (seed, k) => hash((seed | 0) + 7919, (k | 0) + 104729) / 4294967296;
  const rnd = R.r;

  /* ---------- the picture cache ---------- */
  const pics = wipeable(new Map()); let picScale = 0, picPx = 0;
  const scaleNow = () => Pictures.scale();
  R.pic = (key, w, h, paint, x, y, pad = 0) => {
    w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
    const sc = scaleNow();
    if (sc !== picScale) { pics.clear(); picScale = sc; picPx = 0; }
    const k = key + '|' + w + 'x' + h + '|' + pad;
    let sp = pics.get(k);
    if (sp) { pics.delete(k); pics.set(k, sp); }
    else {
      sp = document.createElement('canvas');
      sp.width = Math.ceil((w + pad * 2) * sc); sp.height = Math.ceil((h + pad * 2) * sc);
      // the art is stretched a hair to fill the whole-pixel picture, so its edges are never half see-through: chunks and
      // tiles laid side by side then never show a thin seam where the screen scale is not a whole number
      const c = sp.getContext('2d'); c.scale(sp.width / (w + pad * 2), sp.height / (h + pad * 2)); c.translate(pad, pad); c.lineJoin = 'round'; c.lineCap = 'round';
      paint(c, w, h);
      sp.pad = pad; pics.set(k, sp); picPx += sp.width * sp.height;
      // keep the cache to about 60 megapixels or 600 pictures; the least recently used go first
      while ((picPx > 6e7 || pics.size > 600) && pics.size > 1) { const [ok, ov] = pics.entries().next().value; pics.delete(ok); picPx -= ov.width * ov.height; }
    }
    const m = ctx.getTransform(), X0 = x - sp.pad, Y0 = y - sp.pad;
    if (m.b === 0 && m.c === 0 && Math.abs(m.a - sc) < 1e-6 && Math.abs(m.d - sc) < 1e-6) {
      const sm = ctx.imageSmoothingEnabled;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sp, Math.round(m.a * X0 + m.e), Math.round(m.d * Y0 + m.f));
      ctx.setTransform(m); ctx.imageSmoothingEnabled = sm;
    } else ctx.drawImage(sp, X0, Y0, sp.width / sc, sp.height / sc);
  };
  R.strip = (key, x0, x1, y, h, cw, paint, pad = 0) => {
    const i0 = Math.floor(x0 / cw), i1 = Math.floor((x1 - 0.001) / cw);
    for (let i = i0; i <= i1; i++) R.pic(key + '#' + i, cw, h, (c, w, hh) => paint(c, i * cw, w, hh), i * cw, y, pad);
  };

  /* ---------- small parts ---------- */
  const rrp = (c, x, y, w, h, r) => {
    r = Math.max(0, Math.min(r || 0, w / 2, h / 2));
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };
  R.rr = rrp;
  R.shadow = (c, cx, cy, rw, rh, a = 0.18) => { c.fillStyle = 'rgba(20,16,30,' + a + ')'; c.beginPath(); c.ellipse(cx, cy, rw, rh, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(20,16,30,' + a * 0.6 + ')'; c.beginPath(); c.ellipse(cx, cy, rw * 0.62, rh * 0.62, 0, 0, TAU); c.fill(); };
  R.pebble = (c, x, y, r, col, seed = 0) => {
    const sq = 0.62 + rnd(seed, 1) * 0.25, rot = (rnd(seed, 2) - 0.5) * 0.8;
    c.fillStyle = 'rgba(20,14,10,0.28)'; c.beginPath(); c.ellipse(x + r * 0.25, y + r * sq * 0.55, r * 1.05, r * sq * 0.7, rot, 0, TAU); c.fill();
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * sq, rot, 0, TAU); c.fill();
    c.fillStyle = R.dk(col, 0.28); c.beginPath(); c.ellipse(x + r * 0.18, y + r * sq * 0.22, r * 0.78, r * sq * 0.7, rot, 0, Math.PI); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(x - r * 0.32, y - r * sq * 0.38, r * 0.34, r * sq * 0.22, rot, 0, TAU); c.fill();
    if (r > 2.5) { c.strokeStyle = R.dk(col, 0.5); c.lineWidth = 0.9; c.beginPath(); c.ellipse(x, y, r, r * sq, rot, 0, TAU); c.stroke(); }
  };
  R.nail = (c, x, y, r = 1.6) => { c.fillStyle = 'rgba(30,24,20,0.55)'; c.beginPath(); c.arc(x + 0.5, y + 0.6, r + 0.4, 0, TAU); c.fill(); c.fillStyle = '#8f949c'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.45, 0, TAU); c.fill(); };
  R.rivet = (c, x, y, r, col) => { c.fillStyle = R.dk(col, 0.45); c.beginPath(); c.arc(x + 0.6, y + 0.7, r, 0, TAU); c.fill(); c.fillStyle = R.lit(col, 0.18); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.4, 0, TAU); c.fill(); };
  // the shared finish: lit top / left edge, dark bottom / right, outline in a dark shade of its own colour
  R.finish = (c, x, y, w, h, col, o = {}) => {
    const r = o.r || 0;
    c.save(); rrp(c, x, y, w, h, r); c.clip();
    c.fillStyle = 'rgba(255,255,255,' + (o.hi != null ? o.hi : 0.28) + ')'; c.fillRect(x, y, w, Math.min(2.5, h * 0.2)); c.fillRect(x, y, Math.min(2, w * 0.2), h);
    c.fillStyle = R.rgba(R.dk(col, 0.7), o.lo != null ? o.lo : 0.35); c.fillRect(x, y + h - Math.min(4, h * 0.22), w, Math.min(4, h * 0.22)); c.fillRect(x + w - Math.min(3, w * 0.2), y, Math.min(3, w * 0.2), h);
    c.restore();
    if (o.edge !== false) { c.strokeStyle = R.dk(col, 0.62); c.lineWidth = o.lw || 2; rrp(c, x + 1, y + 1, w - 2, h - 2, Math.max(0, r - 1)); c.stroke(); }
  };

  /* ---------- wood ---------- */
  R.wood = (c, x, y, w, h, o = {}) => {
    const col = o.col || '#a8743e', seed = o.seed || 0, rows = Math.max(1, o.boards || 1), bh = h / rows, vert = !!o.vert;
    c.save(); rrp(c, x, y, w, h, o.r || 0); c.clip();
    c.fillStyle = col; c.fillRect(x, y, w, h);
    const L = vert ? h : w, B = vert ? w : h, n = vert ? Math.max(1, Math.round(w / (o.bw || 18))) : rows, bb = B / n;
    for (let i = 0; i < n; i++) {
      // each board a slightly different tone, its own grain, a darker underside
      const tone = (rnd(seed, i) - 0.5) * 0.14, bc = tone > 0 ? R.lit(col, tone) : R.dk(col, -tone);
      const p0 = i * bb;
      const box = (a, b, len, th) => vert ? c.fillRect(x + b, y + a, th, len) : c.fillRect(x + a, y + b, len, th);
      c.fillStyle = bc; box(0, p0, L, bb);
      c.fillStyle = R.rgba(R.dk(col, 0.6), 0.22); box(0, p0 + bb * 0.72, L, bb * 0.28);
      c.fillStyle = 'rgba(255,255,255,0.14)'; box(0, p0, L, Math.min(2, bb * 0.15));
      // grain: long wavy lines
      c.strokeStyle = R.rgba(R.dk(col, 0.55), 0.35); c.lineWidth = 0.9;
      const lines = Math.max(2, Math.round(bb / 4.5));
      c.beginPath();
      for (let g = 1; g < lines; g++) {
        const q = p0 + bb * g / lines, ph = rnd(seed + i * 13, g) * 40, amp = 0.6 + rnd(seed + i, g + 9) * 1.1;
        for (let s = 0; s <= L; s += 8) { const v = q + Math.sin((s + ph) / (11 + g * 3)) * amp; if (vert) (s ? c.lineTo(x + v, y + s) : c.moveTo(x + v, y + s)); else (s ? c.lineTo(x + s, y + v) : c.moveTo(x + s, y + v)); }
      }
      c.stroke();
      // knots with rings
      const kn = Math.round(L / 90 * (o.knots != null ? o.knots : 1));
      for (let k = 0; k < kn; k++) {
        if (rnd(seed + i * 7, k + 30) < 0.35) continue;
        const a = 12 + rnd(seed + i * 5, k) * (L - 24), b = p0 + bb * (0.3 + rnd(seed + i * 3, k + 2) * 0.4), kr = Math.min(bb * 0.28, 2.5 + rnd(seed, k + i) * 3);
        const kx = vert ? x + b : x + a, ky = vert ? y + a : y + b;
        c.fillStyle = R.dk(col, 0.42); c.beginPath(); c.ellipse(kx, ky, vert ? kr * 0.7 : kr * 1.5, vert ? kr * 1.5 : kr * 0.7, 0, 0, TAU); c.fill();
        c.strokeStyle = R.rgba(R.dk(col, 0.5), 0.5); c.lineWidth = 0.8; c.beginPath(); c.ellipse(kx, ky, vert ? kr * 1.2 : kr * 2.4, vert ? kr * 2.4 : kr * 1.2, 0, 0, TAU); c.stroke();
        c.fillStyle = 'rgba(255,240,210,0.25)'; c.beginPath(); c.arc(kx - 0.6, ky - 0.6, kr * 0.35, 0, TAU); c.fill();
      }
      // seams between planks along the board, with nails either side
      if (o.seam) {
        const off = (i % 2) * o.seam * 0.5 + rnd(seed, i + 50) * 10;
        for (let s = off; s < L; s += o.seam) {
          if (s < 6) continue;
          c.fillStyle = R.rgba(R.dk(col, 0.75), 0.75); box(s, p0, 1.5, bb);
          c.fillStyle = 'rgba(255,255,255,0.18)'; box(s + 1.5, p0, 1, bb);
          if (o.nails !== false && bb > 7) { for (const d of [-4, 5]) { const a = s + d, b = p0 + bb * 0.5; R.nail(c, vert ? x + b : x + a, vert ? y + a : y + b, Math.min(1.6, bb * 0.12)); } }
        }
      }
      if (i > 0) { c.fillStyle = R.rgba(R.dk(col, 0.8), 0.8); box(0, p0 - 0.75, L, 1.5); }
    }
    // end-grain nicks and a scuffed top edge
    c.fillStyle = R.rgba(R.dk(col, 0.6), 0.4);
    for (let k = 0; k < w / 30; k++) { const nx = x + rnd(seed + 99, k) * w; c.fillRect(nx, y + 1, 2 + rnd(seed, k + 70) * 4, 1); }
    c.restore();
    R.finish(c, x, y, w, h, col, o);
  };

  /* ---------- coursed stone ---------- */
  R.stone = (c, x, y, w, h, o = {}) => {
    const col = o.col || '#8a8a96', mortar = o.mortar || R.dk(col, 0.35), seed = o.seed || 0, ch = o.course || 22, bl = o.len || 46;
    c.save(); rrp(c, x, y, w, h, o.r || 0); c.clip();
    c.fillStyle = mortar; c.fillRect(x, y, w, h);
    const rows = Math.max(1, Math.round(h / ch)), rh = h / rows;
    for (let j = 0; j < rows; j++) {
      const off = (j % 2) * bl * 0.5 + rnd(seed, j) * 8;
      for (let s = -off, k = 0; s < w; k++) {
        const len = bl * (0.7 + rnd(seed + j * 31, k) * 0.6), bx = x + s + 1, by = y + j * rh + 1, bw = Math.min(len - 2, x + w - bx), bh = rh - 2;
        s += len;
        if (bw <= 1) continue;
        const tone = (rnd(seed + j * 17, k + 3) - 0.5) * 0.18, bc = tone > 0 ? R.lit(col, tone) : R.dk(col, -tone);
        c.fillStyle = bc; rrp(c, bx, by, bw, bh, 2); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(bx + 1, by, bw - 2, 1.5); c.fillRect(bx, by + 1, 1.5, bh - 2);
        c.fillStyle = R.rgba(R.dk(col, 0.7), 0.4); c.fillRect(bx + 1, by + bh - 2, bw - 2, 2); c.fillRect(bx + bw - 1.5, by + 1, 1.5, bh - 2);
        // specks and the odd chip
        c.fillStyle = R.rgba(R.dk(col, 0.5), 0.45);
        for (let q = 0; q < bw * bh / 140; q++) c.fillRect(bx + 2 + rnd(seed + k * 3 + j, q) * (bw - 4), by + 2 + rnd(seed + j * 5 + k, q + 40) * (bh - 4), 1.2, 1.2);
        c.fillStyle = 'rgba(255,255,255,0.18)';
        for (let q = 0; q < bw * bh / 300; q++) c.fillRect(bx + 2 + rnd(seed + k * 7 + j, q + 80) * (bw - 4), by + 2 + rnd(seed + j * 9 + k, q + 90) * (bh - 4), 1, 1);
        if (rnd(seed + j, k + 200) < 0.18 && bw > 10) { c.fillStyle = mortar; c.beginPath(); const cx0 = bx + bw - 1, cy0 = by + bh - 1; c.moveTo(cx0, cy0 - 5); c.lineTo(cx0 - 5, cy0); c.lineTo(cx0, cy0); c.closePath(); c.fill(); }
        if ((o.cracks != null ? o.cracks : 1) && rnd(seed + j * 3, k + 300) < 0.22 && bw > 16) {
          c.strokeStyle = R.rgba(R.dk(col, 0.75), 0.7); c.lineWidth = 1; c.beginPath();
          let px = bx + bw * (0.2 + rnd(seed, k + j + 400) * 0.5), py = by + 1; c.moveTo(px, py);
          for (let q = 0; q < 3; q++) { px += (rnd(seed + q, k + 500) - 0.4) * 8; py += bh / 3; c.lineTo(px, Math.min(py, by + bh - 1)); }
          c.stroke();
        }
      }
    }
    if (o.moss) {
      for (let s = 0; s < w; s += 5) {
        const mh = 2 + rnd(seed + 600, s) * 5 * (0.5 + 0.5 * Math.sin((x + s) / 37));
        c.fillStyle = o.moss; c.beginPath(); c.ellipse(x + s, y + 1, 4, mh, 0, 0, TAU); c.fill();
        if (rnd(seed + 700, s) < 0.18) { c.fillStyle = R.dk(o.moss, 0.2); c.beginPath(); c.ellipse(x + s + 1, y + 2 + mh, 1.5, 3 + rnd(seed, s) * 4, 0, 0, TAU); c.fill(); }
      }
      c.fillStyle = R.rgba(R.lit(o.moss, 0.4), 0.7); for (let s = 2; s < w; s += 9) c.fillRect(x + s, y, 3, 1.2);
    }
    c.restore();
    R.finish(c, x, y, w, h, col, o);
  };

  /* ---------- bricks ---------- */
  R.bricks = (c, x, y, w, h, o = {}) => R.stone(c, x, y, w, h, Object.assign({ course: o.bh || 12, len: o.bw || 26, mortar: o.mortar || '#d8c6ae', cracks: 0.5 }, o));

  /* ---------- metal ---------- */
  R.metal = (c, x, y, w, h, o = {}) => {
    const col = o.col || '#7a8490', seed = o.seed || 0;
    c.save(); rrp(c, x, y, w, h, o.r || 0); c.clip();
    const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, R.lit(col, 0.22)); g.addColorStop(0.45, col); g.addColorStop(1, R.dk(col, 0.25));
    c.fillStyle = g; c.fillRect(x, y, w, h);
    // brushed streaks
    c.fillStyle = 'rgba(255,255,255,0.07)';
    for (let k = 0; k < h / 3; k++) c.fillRect(x, y + rnd(seed, k) * h, w * (0.3 + rnd(seed, k + 9) * 0.7), 0.8);
    // a diagonal sheen
    c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(x + w * 0.15, y); c.lineTo(x + w * 0.15 + h * 0.6 + 10, y); c.lineTo(x + w * 0.15 + 10, y + h); c.lineTo(x + w * 0.15 - h * 0.6, y + h); c.closePath(); c.fill();
    if (o.hazard) {
      const hh = Math.min(o.hazard, h);
      c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip();
      c.fillStyle = '#f2c230'; c.fillRect(x, y, w, hh); c.fillStyle = '#2a2a30';
      for (let s = -hh; s < w; s += 14) { c.beginPath(); c.moveTo(x + s, y + hh); c.lineTo(x + s + 7, y + hh); c.lineTo(x + s + 7 + hh, y); c.lineTo(x + s + hh, y); c.closePath(); c.fill(); }
      c.restore();
    }
    if (o.seams) for (let s = o.seams; s < w - 4; s += o.seams) { c.fillStyle = R.rgba(R.dk(col, 0.7), 0.7); c.fillRect(x + s, y, 1.5, h); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(x + s + 1.5, y, 1, h); }
    if (o.scratch !== false) {
      c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 0.8; c.beginPath();
      for (let k = 0; k < w * h / 900; k++) { const sx = x + rnd(seed + 3, k) * w, sy = y + rnd(seed + 4, k) * h, l = 4 + rnd(seed + 5, k) * 10; c.moveTo(sx, sy); c.lineTo(sx + l, sy + (rnd(seed + 6, k) - 0.5) * 4); }
      c.stroke();
    }
    if (o.rivets) {
      const rr0 = Math.min(2.2, h * 0.16);
      for (let s = o.rivets * 0.5; s < w; s += o.rivets) { R.rivet(c, x + s, y + Math.min(5, h * 0.25), rr0, col); if (h > 16) R.rivet(c, x + s, y + h - Math.min(5, h * 0.25), rr0, col); }
    }
    if (o.rust) { c.fillStyle = 'rgba(160,80,30,0.35)'; for (let k = 0; k < w / 18; k++) { c.beginPath(); c.ellipse(x + rnd(seed + 8, k) * w, y + h - 2 - rnd(seed + 9, k) * h * 0.4, 2 + rnd(seed, k) * 4, 1 + rnd(seed, k + 1) * 3, 0, 0, TAU); c.fill(); } }
    c.restore();
    R.finish(c, x, y, w, h, col, Object.assign({ hi: 0.35 }, o));
  };

  /* ---------- ground: dirt, road, rock ---------- */
  R.dirt = (c, x, y, w, h, o = {}) => {
    const col = o.col || '#8a6440', gx = o.gx || 0, seed = (o.seed || 0) + Math.round(gx / 7) * 131;
    c.fillStyle = col; c.fillRect(x, y, w, h);
    // strata: wavy darker bands lower down (continuous across chunks: they follow the world x)
    const bands = [[0.32, 0.1], [0.55, 0.18], [0.78, 0.28]];
    for (const [f, d] of bands) {
      if (h < 24) break;
      c.fillStyle = R.dk(col, d); c.beginPath(); c.moveTo(x, y + h);
      for (let s = 0; s <= w; s += 8) { const X = gx + s; c.lineTo(x + s, y + h * f + Math.sin(X / 41 + f * 9) * 3 + Math.sin(X / 13 + f) * 1.2); }
      c.lineTo(x + w, y + h); c.closePath(); c.fill();
    }
    // speckle grains
    c.fillStyle = R.rgba(R.dk(col, 0.5), 0.5);
    for (let k = 0; k < w * h / 60; k++) c.fillRect(x + rnd(seed + 11, k) * w, y + 4 + rnd(seed + 12, k) * (h - 4), 1.3, 1.3);
    c.fillStyle = R.rgba(R.lit(col, 0.35), 0.6);
    for (let k = 0; k < w * h / 110; k++) c.fillRect(x + rnd(seed + 13, k) * w, y + 3 + rnd(seed + 14, k) * (h - 3), 1, 1);
    // roots
    if (o.roots !== false && h > 30) {
      c.strokeStyle = R.rgba(R.dk(col, 0.45), 0.65); c.lineWidth = 1.4; c.beginPath();
      for (let k = 0; k < w / 70; k++) { let rx = x + 8 + rnd(seed + 15, k) * (w - 16), ry = y + 6; c.moveTo(rx, ry); for (let q = 0; q < 4; q++) { rx += (rnd(seed + 16 + q, k) - 0.5) * 10; ry += 4 + rnd(seed + 17, k + q) * 6; c.lineTo(rx, ry); } }
      c.stroke();
    }
    // pebbles, kept inside the chunk so nothing is cut at a chunk edge
    const pc = o.pebble || R.mix(col, '#c8c0b0', 0.55);
    for (let k = 0; k < w / 16; k++) {
      const r = 1.8 + rnd(seed + 18, k) * 3.6, px = x + r + 2 + rnd(seed + 19, k) * (w - r * 2 - 4), py = y + 7 + rnd(seed + 20, k) * Math.max(1, h - 14);
      R.pebble(c, px, py, r, rnd(seed + 21, k) < 0.5 ? pc : R.mix(pc, col, 0.35), seed + k * 3);
    }
    // a lit lip, then grass if asked
    c.fillStyle = R.rgba(R.lit(col, 0.3), 0.8); c.fillRect(x, y, w, 2);
    c.fillStyle = R.rgba(R.dk(col, 0.5), 0.35); c.fillRect(x, y + 2, w, 2);
    if (o.grass) {
      c.fillStyle = o.grass; c.fillRect(x, y - 1, w, 4);
      for (let s = 2; s < w - 2; s += 3) { const bh = 2 + rnd(seed + 22, gx + s) * 5; c.fillStyle = rnd(seed + 23, gx + s) < 0.5 ? o.grass : R.lit(o.grass, 0.25); c.beginPath(); c.moveTo(x + s - 1.5, y + 2); c.lineTo(x + s + (rnd(seed, s) - 0.5) * 2, y - bh); c.lineTo(x + s + 1.5, y + 2); c.closePath(); c.fill(); }
    }
  };
  R.road = (c, x, y, w, h, o = {}) => {
    const col = o.col || '#4a4c56', gx = o.gx || 0, seed = (o.seed || 0) + Math.round(gx / 7) * 131;
    c.fillStyle = col; c.fillRect(x, y, w, h);
    // aggregate: dark and light grains
    c.fillStyle = R.rgba(R.dk(col, 0.45), 0.55);
    for (let k = 0; k < w * h / 40; k++) c.fillRect(x + rnd(seed + 31, k) * w, y + rnd(seed + 32, k) * h, 1.4, 1.4);
    c.fillStyle = R.rgba(R.lit(col, 0.4), 0.45);
    for (let k = 0; k < w * h / 70; k++) c.fillRect(x + rnd(seed + 33, k) * w, y + rnd(seed + 34, k) * h, 1, 1);
    // tar patches and repaired squares
    if (o.patches !== false) for (let k = 0; k < w / 140; k++) {
      if (rnd(seed + 35, k) < 0.4) continue;
      const pw = 30 + rnd(seed + 36, k) * 60, ph = 12 + rnd(seed + 37, k) * 26, px = x + 4 + rnd(seed + 38, k) * Math.max(1, w - pw - 8), py = y + 6 + rnd(seed + 39, k) * Math.max(1, h - ph - 12);
      c.fillStyle = R.dk(col, 0.16); rrp(c, px, py, pw, ph, 3); c.fill();
      c.strokeStyle = R.rgba(R.dk(col, 0.5), 0.6); c.lineWidth = 1.2; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(px + 2, py + 1, pw - 4, 1.5);
    }
    // cracks
    if (o.cracks !== false) {
      c.strokeStyle = R.rgba(R.dk(col, 0.65), 0.75); c.lineWidth = 1.1; c.beginPath();
      for (let k = 0; k < w / 90; k++) {
        if (rnd(seed + 40, k) < 0.35) continue;
        let px = x + 6 + rnd(seed + 41, k) * (w - 12), py = y + 4 + rnd(seed + 42, k) * (h - 8); c.moveTo(px, py);
        for (let q = 0; q < 4; q++) { px = Math.max(x + 2, Math.min(x + w - 2, px + (rnd(seed + 43 + q, k) - 0.5) * 18)); py += (rnd(seed + 44 + q, k) - 0.3) * 8; c.lineTo(px, py); if (q === 1) { c.moveTo(px, py); c.lineTo(px + 6, py + 4); c.moveTo(px, py); } }
      }
      c.stroke();
    }
    // oil stains
    for (let k = 0; k < w / 200; k++) { if (rnd(seed + 45, k) < 0.5) continue; c.fillStyle = 'rgba(10,10,20,0.14)'; c.beginPath(); c.ellipse(x + 20 + rnd(seed + 46, k) * (w - 40), y + 10 + rnd(seed + 47, k) * (h - 20), 10 + rnd(seed, k) * 12, 3 + rnd(seed, k + 1) * 3, 0, 0, TAU); c.fill(); }
  };
  R.rock = (c, x, y, w, h, o = {}) => {
    const col = o.col || '#5a6472', gx = o.gx || 0, gy = o.gy || 0, seed = (o.seed || 0) + Math.round(gx / 7) * 131 + Math.round(gy / 7) * 977;
    c.fillStyle = col; c.fillRect(x, y, w, h);
    // slanted strata bands
    for (let b = 0; b < 5; b++) {
      const f = (b + 1) / 6, d = b % 2 ? 0.1 : -0.06;
      c.fillStyle = d > 0 ? R.dk(col, d) : R.lit(col, -d);
      c.beginPath(); c.moveTo(x, y + h);
      for (let s = 0; s <= w; s += 10) { const X = gx + s; c.lineTo(x + s, y + h * f + Math.sin(X / 57 + b * 2.1) * 5 + (X % 240) * 0.02); }
      c.lineTo(x + w, y + h); c.closePath(); c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1;
    }
    // fracture lines with a lit lower lip
    for (let k = 0; k < w * h / 5000; k++) {
      let px = x + rnd(seed + 51, k) * w, py = y + rnd(seed + 52, k) * h;
      const pts = [[px, py]];
      for (let q = 0; q < 4; q++) { px += (rnd(seed + 53 + q, k) - 0.5) * 22; py += 6 + rnd(seed + 54 + q, k) * 10; pts.push([px, py]); }
      c.lineWidth = 1.3; c.strokeStyle = R.rgba(R.dk(col, 0.7), 0.75); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
      c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] + 1.2, p[1] + 1) : c.moveTo(p[0] + 1.2, p[1] + 1)); c.stroke();
    }
    // specks
    c.fillStyle = R.rgba(R.dk(col, 0.5), 0.5); for (let k = 0; k < w * h / 70; k++) c.fillRect(x + rnd(seed + 55, k) * w, y + rnd(seed + 56, k) * h, 1.4, 1.4);
    c.fillStyle = R.rgba(R.lit(col, 0.45), 0.5); for (let k = 0; k < w * h / 150; k++) c.fillRect(x + rnd(seed + 57, k) * w, y + rnd(seed + 58, k) * h, 1, 1);
    // flat lit facets
    for (let k = 0; k < w * h / 4000; k++) {
      const fx = x + rnd(seed + 59, k) * w, fy = y + rnd(seed + 60, k) * h, fs = 6 + rnd(seed + 61, k) * 12;
      c.fillStyle = 'rgba(255,255,255,0.07)'; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + fs, fy - fs * 0.3); c.lineTo(fx + fs * 1.2, fy + fs * 0.5); c.lineTo(fx + fs * 0.2, fy + fs * 0.7); c.closePath(); c.fill();
    }
    if (o.wet) { c.fillStyle = 'rgba(170,220,250,0.22)'; for (let k = 0; k < w / 24; k++) c.fillRect(x + rnd(seed + 62, k) * w, y + rnd(seed + 63, k) * h * 0.5, 1.5, 8 + rnd(seed + 64, k) * 20); }
  };
  return R;
})();
/* (art pass) world-pinned boards and flagstones for long chunked strips (RICH.strip): every plank, joint, knot and block
   is placed from its world position (o.gx = the world x of x; o.row0 = the world row of the first course), so the
   chunks join without a seam and nothing repeats from chunk to chunk.
     RICH.boards(c, x, y, w, h, o)  o.col, o.bh (board height, 16), o.len (plank length, 120), o.seed, o.nails, o.gx
     RICH.flags(c, x, y, w, h, o)   o.col, o.mortar, o.course (24), o.len (60), o.seed, o.gx, o.row0, o.fade (darker
                                    with depth, 0..1), o.moss (a moss colour along the top) */
RICH.boards = (c, x, y, w, h, o = {}) => {
  const R = RICH, TAU = Math.PI * 2, col = o.col || '#8a6440', gx = o.gx || 0, L = o.len || 120, sd = o.seed || 0;
  const rows = Math.max(1, Math.round(h / (o.bh || 16))), rh = h / rows, grainC = R.rgba(R.dk(col, 0.55), 0.32), lo = R.rgba(R.dk(col, 0.6), 0.26), kn = R.dk(col, 0.42), knR = R.rgba(R.dk(col, 0.5), 0.5);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = R.dk(col, 0.62); c.fillRect(x, y, w, h);
  for (let j = 0; j < rows; j++) {
    const by = y + j * rh, off = R.r(sd + 3, j) * L, k0 = Math.floor((gx - off) / L) - 1, k1 = Math.floor((gx + w - off) / L) + 1, lines = Math.max(2, Math.round(rh / 4.5));
    for (let k = k0; k <= k1; k++) {
      const a = x + off + k * L - gx, tone = (R.r(sd + j * 31, k) - 0.5) * 0.16;
      c.fillStyle = tone > 0 ? R.lit(col, tone) : R.dk(col, -tone); c.fillRect(a + 0.75, by + 0.75, L - 1.5, rh - 1.5);
      c.fillStyle = lo; c.fillRect(a + 0.75, by + rh * 0.7, L - 1.5, rh * 0.3 - 0.75);
      c.strokeStyle = grainC; c.lineWidth = 0.9; c.beginPath();
      for (let g = 1; g < lines; g++) { const q = by + rh * g / lines, ph = R.r(sd + j * 7 + k, g) * 40, amp = 0.5 + R.r(sd + k, g + j) * 1.1; for (let s = 0; s <= L; s += 8) { const v = q + Math.sin((s + ph) / (12 + g * 3)) * amp; if (s) c.lineTo(a + s, v); else c.moveTo(a + s, v); } }
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(a + 0.75, by + 0.75, L - 1.5, 1.4); c.fillRect(a + 0.75, by + 0.75, 1, rh - 1.5);
      if (R.r(sd + j * 5, k + 77) < 0.55) {
        const kx = a + 14 + R.r(sd + j, k + 5) * (L - 28), ky = by + rh * (0.35 + R.r(sd + k, j + 9) * 0.3), kr = Math.min(rh * 0.26, 2.2 + R.r(sd, k + j) * 2.5);
        c.fillStyle = kn; c.beginPath(); c.ellipse(kx, ky, kr * 1.5, kr * 0.7, 0, 0, TAU); c.fill();
        c.strokeStyle = knR; c.lineWidth = 0.8; c.beginPath(); c.ellipse(kx, ky, kr * 2.5, kr * 1.2, 0, 0, TAU); c.stroke();
      }
      if (o.nails !== false && rh > 9) { R.nail(c, a + 5, by + rh / 2, 1.2); R.nail(c, a + L - 6, by + rh / 2, 1.2); }
    }
  }
  c.restore();
};
RICH.flags = (c, x, y, w, h, o = {}) => {
  const R = RICH, TAU = Math.PI * 2, col = o.col || '#8a8a96', mortar = o.mortar || R.dk(col, 0.4), gx = o.gx || 0, L = o.len || 60, sd = o.seed || 0, row0 = o.row0 || 0;
  const rows = Math.max(1, Math.round(h / (o.course || 24))), rh = h / rows;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = mortar; c.fillRect(x, y, w, h);
  for (let j = 0; j < rows; j++) {
    const J = j + row0, by = y + j * rh + 1, bh = rh - 2, off = (J % 2) * L * 0.5 + R.r(sd + 5, J) * 10, fade = (o.fade || 0) * j / rows;
    const jt = k => off + k * L + (R.r(sd + J * 13, k) - 0.5) * L * 0.3;
    const k0 = Math.floor((gx - off) / L) - 1, k1 = Math.floor((gx + w - off) / L) + 1;
    for (let k = k0; k <= k1; k++) {
      const bx = x + jt(k) - gx + 1, bw = jt(k + 1) - jt(k) - 2, s = sd + J * 101 + k * 7, tone = (R.r(s, 3) - 0.5) * 0.2 - fade;
      if (bw < 2) continue;
      c.fillStyle = tone > 0 ? R.lit(col, tone) : R.dk(col, -tone); R.rr(c, bx, by, bw, bh, 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(bx + 1, by, bw - 2, 1.5); c.fillRect(bx, by + 1, 1.5, bh - 2);
      c.fillStyle = R.rgba(R.dk(col, 0.7), 0.4); c.fillRect(bx + 1, by + bh - 2, bw - 2, 2); c.fillRect(bx + bw - 1.5, by + 1, 1.5, bh - 2);
      c.fillStyle = R.rgba(R.dk(col, 0.5), 0.45); for (let q = 0; q < bw * bh / 120; q++) c.fillRect(bx + 2 + R.r(s, q + 10) * (bw - 4), by + 2 + R.r(s + 1, q) * (bh - 4), 1.2, 1.2);
      c.fillStyle = 'rgba(255,255,255,0.16)'; for (let q = 0; q < bw * bh / 260; q++) c.fillRect(bx + 2 + R.r(s + 2, q) * (bw - 4), by + 2 + R.r(s + 3, q) * (bh - 4), 1, 1);
      if (R.r(s, 4) < 0.2 && bw > 10 && bh > 8) { c.fillStyle = mortar; c.beginPath(); c.moveTo(bx + bw, by + bh - 6); c.lineTo(bx + bw - 6, by + bh); c.lineTo(bx + bw, by + bh); c.closePath(); c.fill(); }
      if (R.r(s, 5) < 0.22 && bw > 18 && bh > 10) { c.strokeStyle = R.rgba(R.dk(col, 0.75), 0.7); c.lineWidth = 1; c.beginPath(); let px = bx + bw * (0.2 + R.r(s, 6) * 0.5), py = by + 1; c.moveTo(px, py); for (let q = 0; q < 3; q++) { px += (R.r(s, q + 7) - 0.4) * 8; py += bh / 3; c.lineTo(px, Math.min(py, by + bh - 1)); } c.stroke(); }
    }
  }
  if (o.moss) {
    for (let X = Math.ceil(gx / 5) * 5; X < gx + w; X += 5) {
      const mh = 1.5 + R.r(sd + 600, X) * 4 * (0.5 + 0.5 * Math.sin(X / 37));
      c.fillStyle = o.moss; c.beginPath(); c.ellipse(x + X - gx, y + 1, 3.5, mh, 0, 0, TAU); c.fill();
    }
  }
  c.restore();
};

const WIZ = {
  introHold: 0.6,              // phase.step waits while G.introT is above this (the room card)
  idleAfter: 12,               // s with no input from any person: Thimblewick sips her tea (no hazards, the clock stops)
  celebT: 1.6, leaveT: 4.6,    // calm after a big moment; the school-bell cutscene between classes
  badgeT: 5, hintLife: 3, newsLife: 3.2, sayLife: 2.6, arriveT: 1.1,
  bonk: { vx: 230, vy: 300, stun: 0.7, slide: 0.3, safe: 1.4, popV: 320 },
  goldAfter: 3,                // Oops inside one part of a section before its gold helper
  // the trophy: play time (s, idle waits not counted) and Oops (players' and the team's; duel hits are no Oops).
  // Tuned from bot runs (see GAME_NOTES): Gold about 1.25x the computer pair's time, Silver about 1.9x.
  medal: { gold: { t: 1500, oops: 20 }, silver: { t: 2200, oops: 60 } },   // (computer pair about 1240 s, a few Oops; noisy pair about 1730 s)
  hm: { s: 0.9 },
  endT: 9.2,                   // the ending, then levelClear()
  endGround: 456,
  cpKey: 'wiz:cp', cpV: 1,     // the checkpoint's store key and its version (another version is dropped)
  cpEvery: 2,                  // s of play between two saves of the clock and the Oops into the checkpoint
  cpNoteLife: 6,               // s of play the "Checkpoint: Class N" line stays after a resume
  askOverMs: 700,              // "Start over from Class 1" asks first; a second press sooner than this is a double tap
};
const WIZ_ORDER = ['broom', 'lift', 'cauldron', 'glow', 'morph', 'size', 'frostflame', 'shield', 'portal', 'beast', 'exam', 'duel'];
// the spells: one colour, icon and chime each, the same in the class, on the hats, on the strip and in the exam
const WIZ_SPELLS = {
  zoom:   { name: 'Zoom',   col: '#7fd0ff', dark: '#2f86c0', glow: 'rgba(127,208,255,0.45)' },
  lift:   { name: 'Lift',   col: '#b58cff', dark: '#6b45c2', glow: 'rgba(181,140,255,0.45)' },
  brew:   { name: 'Brew',   col: '#7ee07a', dark: '#2f9a3c', glow: 'rgba(126,224,122,0.45)' },
  glow:   { name: 'Glow',   col: '#ffe066', dark: '#c79a12', glow: 'rgba(255,224,102,0.5)' },
  morph:  { name: 'Morph',  col: '#ff8fd0', dark: '#c2408c', glow: 'rgba(255,143,208,0.45)' },
  size:   { name: 'Shrink and Grow', col: '#4fd1c5', dark: '#1e8a80', glow: 'rgba(79,209,197,0.45)' },
  frost:  { name: 'Frost',  col: '#e6f6ff', dark: '#8fc2e0', glow: 'rgba(200,236,255,0.5)' },
  flame:  { name: 'Flame',  col: '#ff9a3c', dark: '#c2501e', glow: 'rgba(255,154,60,0.5)' },
  shield: { name: 'Shield', col: '#ffc93c', dark: '#b8860b', glow: 'rgba(255,201,60,0.45)' },
  door:   { name: 'Door',   col: '#6f6cff', dark: '#3a36b8', glow: 'rgba(111,108,255,0.45)' },
  tame:   { name: 'Tame',   col: '#c8ccd8', dark: '#7a8094', glow: 'rgba(200,204,216,0.45)' },
};
const WIZ_CLASSES = {
  broom:      { title: 'Broom Flying',     spell: 'zoom',   where: 'The Lawns' },
  lift:       { title: 'Levitation',       spell: 'lift',   where: 'The Library Tower' },
  cauldron:   { title: 'Runaway Cauldron', spell: 'brew',   where: 'The Potion Cellars' },
  glow:       { title: 'Light Spell',      spell: 'glow',   where: 'The Midnight Cellars' },
  morph:      { title: 'Shape Shifting',   spell: 'morph',  where: 'The Obstacle Garden' },
  size:       { title: 'Shrink and Grow',  spell: 'size',   where: 'The Great Storeroom' },
  frostflame: { title: 'Frost and Flame',  spell: 'frostflame', where: 'The Moat, the Greenhouse and the Snow' },
  shield:     { title: 'Shield Charm',     spell: 'shield', where: 'The Armour Gallery' },
  portal:     { title: 'Portal Class',     spell: 'door',   where: 'The Clock Tower' },
  beast:      { title: 'Beast Taming',     spell: 'tame',   where: 'The Cloud Paddock' },
  exam:       { title: 'The Big Mistake',  spell: null,     where: 'Final Exam' },
  duel:       { title: 'Graduation Duel',  spell: null,     where: 'Graduation' },
};
for (const k of WIZ_ORDER) {
  const c = WIZ_CLASSES[k], s = c.spell === 'frostflame' ? null : WIZ_SPELLS[c.spell];
  c.spellName = c.spell === 'frostflame' ? 'Frost and Flame' : s ? s.name : '';
  c.col = c.spell === 'frostflame' ? WIZ_SPELLS.flame.col : s ? s.col : k === 'exam' ? '#d9485a' : '#ffd23f';
}
const WIZ_STARN = WIZ_ORDER.length;   // strip slots: 10 spell stars, the exam seal, the duel trophy
const WIZ_PHASES = {};
const WIZ_NONE = { setup() {} };
const wizRand = () => MODES.wizschool.rand();
const wizPh = st => (st && WIZ_PHASES[st.phase]) || WIZ_NONE;
function wizCall(ph, name, ...args) { const f = ph && ph[name]; return typeof f === 'function' ? f.apply(ph, args) : undefined; }
const wizBusy = (st, p) => !!wizCall(wizPh(st), 'busy', st, p);
const wizCalm = st => G.mode !== 'play' || G.introT > 0 || !!st.cut || st.celebT > 0 || !!st.idle;
// the bigger HUD text (news, hints, bubbles, the strip): on phones too (a landscape phone, 844x390, is about 0.67)
const wizBig = () => hudBig() || (typeof stageScale === 'number' && stageScale < 0.75);
const wizFont = px => '700 ' + px + 'px "Atkinson Hyperlegible", system-ui, sans-serif';
const wizLilita = px => '400 ' + px + 'px "Lilita One", "Arial Rounded MT Bold", sans-serif';
const wizStats = st => st.stats[st.phase] || (st.stats[st.phase] = {});
function wizSeeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const wizLevelIndex = () => LEVELS.findIndex(l => l.mode === 'wizschool');
// how many spell stars the hats carry now
const wizHatStars = st => (st && st.stars ? st.stars.slice(0, 10).filter(Boolean).length : 0);

/* --- World 35 and its one level (added from here, like Worlds 24-32, so it never conflicts with other worlds) --- */
// World index 34: it loads after World 34 (Viking Voyage). A dusk-blue sky, a big pale moon, old stone and candlelight.
WORLDS[34] = { name: 'Wizard Academy', blurb: 'One long school day at Moonwick Academy: learn ten spells, then prove it!',
  theme: { skyTop: '#1d2c4c', skyBot: '#a07a72', hillFar: '#44526e', hillNear: '#2f3b54', sun: 'rgba(250, 244, 220, 0.98)', sunGlow: 'rgba(255, 236, 200, 0.35)',
    stone: '#74747c', stoneLight: '#9a9a9e', stoneEdge: '#3c3e48', grass: '#5fae6a', grassDark: '#3f7f4a', plank: '#9a6a3e', plankDark: '#62401f', rope: '#e8d8b0', ropeDark: '#9a8458' } };
const WIZ_EMPTY_MAP = [...Array(15).fill('.'.repeat(32)), '..1.2' + '.'.repeat(27), '.'.repeat(32), '.'.repeat(32)];
const WIZ_FLOOR_MAP = [...Array(15).fill('.'.repeat(32)), '..1.2' + '.'.repeat(27), '#'.repeat(32), '#'.repeat(32)];
LEVELS.push(
  // ----- BEGIN 35-1 Moonwick Academy (mode 'wizschool', js/levels/world35/wiz-school.js + wiz-<class>.js) -----
  { name: 'Moonwick Academy', recordName: 'Moonwick Academy 2', world: 34, kind: 'team', mode: 'wizschool', ownHUD: true, noFalls: true, outfit: 'moonwick', roomWord: 'Class', jobParts: true, drawn: true,
    tip: 'One long school day: ten classes, ten spells, then the final exam. Every class has two jobs!',
    act: { label: 'cast' },
    map: WIZ_FLOOR_MAP,
    // the backdrops in the order of the day (js/backdrop.js paints the next one ahead of time)
    scenes: ['mwLawns', 'mwRoofs', 'mwMoat', 'mwPantry', 'mwWine', 'mwBoiler', 'mwDeep', 'mwPotions', 'mwGarden', 'mwHedge', 'mwValley', 'mwStore', 'mwMaze', 'mwAttic', 'mwAurora', 'mwGlass', 'mwIce', 'mwPeaks', 'mwArms', 'mwHearth', 'mwAlley', 'mwThrone', 'mwMidnight', 'mwDawn', 'mwRidge', 'mwThunder', 'mwInk', 'mwCourtA', 'mwCourtB', 'mwCourtC'],
    rooms: WIZ_ORDER.map((phase, k) => ({ phase, title: WIZ_CLASSES[phase].title, ownStep: true, first: k % 2, cam: { zoom: 1, min: 1, look: 0, pad: [0, 0], leash: false, y: 0.5 }, act: { label: 'cast' }, map: WIZ_FLOOR_MAP,
      tip: phase === 'duel' ? 'The graduation duel: best of three!' : 'Walk to the classroom door together!' })),
  },
  // ----- END 35-1 Moonwick Academy -----
);

// Class files call this at load time to fill in their own room: Object.assign(room, fields). Returns the room.
function wizRoom(phase, fields) {
  const def = LEVELS[wizLevelIndex()];
  const room = def && def.rooms && def.rooms.find(r => r.phase === phase);
  if (!room) { console.warn('Moonwick Academy: no room with phase ' + phase); return null; }
  return Object.assign(room, fields || {});
}

/* --- talk, news, hints, badges, gold help --- */
function wizSay(st, text, life = WIZ.sayLife) { st.say = { text, t: 0, life }; Sfx.play('wizTalk'); }
function wizNews(st, text, gold = false, life = WIZ.newsLife) { st.news = { text, gold, t: 0, life }; }
// an Oops for one player (the fizzle): as wizBonk, with "Oops!" (o: a word or the wizBonk options)
const wizOops = (st, p, o = {}) => wizBonk(st, p, typeof o === 'string' ? { word: o } : o);
// the Oops count in one part of the section so far, +1 (call it when the Oops happens): the gold-help rule reads it
function wizMiss(st, part) { st.miss[part] = (st.miss[part] || 0) + 1; return st.miss[part]; }
const wizMissN = (st, part) => st.miss[part] || 0;
// the section's gold helper, announced once (-> true the first time). Kept in st.goldGot[key] for the class.
function wizGoldOnce(st, key, text, o = {}) {
  if (st.goldGot[key]) return false;
  st.goldGot[key] = true; wizHelp(st, text, o); return true;
}
const wizHasGold = (st, key) => !!st.goldGot[key];
function wizHelp(st, text, o = {}) {
  wizNews(st, text, true, o.life || 4); Sfx.play('wizGold'); st.stats.help.push(text);
  if (o.id != null && o.hint) wizHint(st, o.id, o.hint, { gold: true, life: o.life || 4 });
}
// a bubble over player id; in 1-player mode the computer's own bubble shows o.cpu (or nothing)
function wizHint(st, id, text, o = {}) {
  if (typeof cpuSolo === 'function' && cpuSolo() && cpuOn(id)) text = o.cpu || null;
  if (!text) return;
  // (asked for again while it is still up: it stays, it does not start to come up anew in every step)
  const h = st.hints[id], life = o.life || WIZ.hintLife; if (h && h.text === text) { h.life = Math.max(h.life, h.t + Math.min(life, 0.6)); return; }
  st.hints[id] = { text, t: 0, life, gold: !!o.gold };
}
// a reminder for somebody who has had one thing to do for T seconds and has not done it (call it in every step; on: it is still to do)
function wizNudge(st, id, on, T, text, o) {
  const N = st.nudge || (st.nudge = [0, 0]);
  N[id] = on ? N[id] + DT : 0; if (N[id] < T || st.hints[id]) return;
  N[id] = 0; wizHint(st, id, text, o);
}
function wizPop(st, x, y, text, col = C.paper, size = 22) { const q = { x, y, text, col, size, vx: 0, t: 0 }; st.pops.push(q); return q; }   // (vx: it travels along with somebody fast)
function wizWarn(st, id, s = 0.8) { st.warn[id] = Math.max(st.warn[id], s); }
function wizShowBadges(st, t = WIZ.badgeT) { st.badgeT = t; }
function wizCelebrate(st, s = WIZ.celebT) { st.celebT = Math.max(st.celebT, s); }
// the ids people play (both, when the computer plays both: bot tests)
function wizHumanIds() {
  const ids = [0, 1].filter(k => !(typeof cpuOn === 'function' && cpuOn(k)));
  return ids.length ? ids : [0, 1];
}
// each player's own keys, for hint texts (keyboard, controller or touch)
function wizDev(id) { try { return actKey(id); } catch (e) { return 'kb'; } }
function wizKey(id, what) {
  const d = wizDev(id);
  if (d === 'pad') return { act: glyph('act'), jump: glyph('a'), up: 'stick up', down: 'stick down', left: 'stick ◀', right: 'stick ▶', move: 'the stick' }[what] || '';
  if (d === 'touch') return { act: 'the round button', jump: '▲', up: '▲', down: '▼', left: '◀', right: '▶', move: '◀ ▶' }[what] || '';
  return btnLabel(id, what);   // (their own keys: Settings can change them)
}

/* --- Thimblewick: state --- */
// x, y: the bottom centre of her armchair (it floats: nothing under it); s: scale (1 = the chair about 3 tiles tall);
// face 1 looks right; pose: 'idle' 'talk' 'point' 'sip' 'cheer' 'shock' 'laugh' 'wave' 'cast' 'doze' 'wobble'
// (inside the Blot); mood: 'calm' 'happy' 'shocked' 'cross'; hidden, alpha, sayAt { x, y } (screen) when hidden.
function wizNewHm() {
  return { x: 760, y: 220, s: WIZ.hm.s, face: -1, pose: 'idle', mood: 'calm', baseMood: 'calm', moodT: 0, t: 0, hidden: false, alpha: 1,
    look: null, sayAt: null, hitT: 0, blink: 0, blinkT: 2.2, bob: 1, tilt: 0 };
}
function wizHmTick(st, dt) {
  const c = st.hm;
  c.t += dt;
  if (c.hitT > 0) c.hitT = Math.max(0, c.hitT - dt);
  if (c.moodT > 0 && (c.moodT -= dt) <= 0) c.mood = c.baseMood || 'calm';
  c.blink -= dt; c.blinkT -= dt;
  if (c.blinkT <= 0) { c.blink = 0.14; c.blinkT = 2 + ((c.t * 7.3) % 2.6); }
}
function wizReact(st, mood, line, s = 2.2) {
  const c = st.hm;
  c.mood = mood; c.moodT = s;
  if (line) wizSay(st, line, Math.max(1.6, s));
}

/* --- players --- */
// A soft fail for one player: "Oops!" (counted), a knock-back, a pop-back to o.to, or (still) just the count.
function wizBonk(st, p, o = {}) {
  if (!p || st.safe[p.id] > 0 || st.cut || wizBusy(st, p)) return false;
  if (!o.still && !p.alive) return false;
  const B = WIZ.bonk, kind = o.kind || 'oops', word = o.word || 'Oops!';
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  if (o.still) { /* the phase moves its own riders */ }
  else if (o.to) {
    puff(cx, cy, 8, 'rgba(120,110,150,0.85)');
    p.x = o.to.x - p.w / 2; p.y = o.to.y - p.h;
    p.vx = 0; p.vy = -B.popV; p.grounded = false; p.jumping = false; p.offT = 0.05; p.carryVx = 0;
    p.stun = Math.max(p.stun, B.stun * 0.7); p.knockT = 0; p.sx = 0.7; p.sy = 1.3;
  } else {
    const fx = o.fromX != null ? o.fromX : cx - p.face;
    knock(p, (cx >= fx ? 1 : -1) * B.vx, -B.vy, B.stun, B.slide);
  }
  st.safe[p.id] = o.safe != null ? o.safe : B.safe;
  st.stats.oops[p.id]++; st.stats.kinds[kind] = (st.stats.kinds[kind] || 0) + 1;
  st.cpT = 0;   // (an Oops goes into the checkpoint at once: no restart takes it back)
  const ax = o.at ? o.at.x : p.x + p.w / 2, ay = o.at ? o.at.y : p.y - 14;
  wizPop(st, ax, ay, word, '#ffffff', 22);
  Sfx.play('wizBonk', p.id); rumble(p.id, 0.6, 0.4, 160);
  burst(ax, ay + 20, '#ffffff', 8);
  wizCall(wizPh(st), 'onBonk', st, p, kind);
  return true;
}
// A soft fail for the team (the shared vehicle crashed...): counted once; the phase does the consequence.
function wizTeamOops(st, o = {}) {
  if (st.cut || st.teamSafe > 0) return false;
  st.teamSafe = o.safe != null ? o.safe : WIZ.bonk.safe;
  const kind = o.kind || 'oops';
  st.stats.team++; st.stats.kinds[kind] = (st.stats.kinds[kind] || 0) + 1;
  st.cpT = 0;
  const x = o.x != null ? o.x : st.cam.x + W / 2, y = o.y != null ? o.y : st.cam.y + 200;
  wizPop(st, x, y, o.word || 'Oops!', '#ffffff', 24);
  Sfx.play('wizBonk', 0); rumble(0, 0.6, 0.4, 160); rumble(1, 0.6, 0.4, 160);
  burst(x, y + 10, '#ffffff', 8);
  if (!reduceMotion) G.shake = Math.max(G.shake, 0.18);
  return true;
}
const wizControl = (st, p, dt) => control(p, dt);
// the "up" wish: W / ↑ / ▲ / A (jump) or a controller's stick-up
const wizUp = p => !!(p.input.jump || p.input.up);
// grid platforming for both players, as the framework does it (partners are solid, riders are carried)
function wizPlatform(st, dt) {
  const ps = G.players;
  for (const p of ps) control(p, dt);
  separate();
  for (const p of ps) if (p.alive) { const pr = probe(p); p.tileGround = pr.tile; p.onPartner = pr.partner; }
  let rider = null, carrier = null;
  if (ps[0].alive && ps[1].alive) {
    if (ps[0].onPartner && !ps[0].tileGround) { rider = ps[0]; carrier = ps[1]; }
    else if (ps[1].onPartner && !ps[1].tileGround) { rider = ps[1]; carrier = ps[0]; }
  }
  if (rider) {
    const dxc = moveX(carrier, carrier.vx * dt);
    if (dxc) moveX(rider, dxc, true);
    let own = rider.vx * dt;
    if (dxc && Math.sign(own) === Math.sign(dxc)) own = Math.sign(own) * Math.min(Math.abs(own), Math.max(0, PHYS.maxRun * dt - Math.abs(dxc)));
    moveX(rider, own);
    const onHead = Math.abs(rider.y + rider.h - carrier.y) < 0.01;
    if (!rider.jumping && rider.offT <= 0 && (rider.vy >= carrier.vy - 1 || onHead)) {
      moveY(carrier, carrier.vy * dt, true);
      const wantY = carrier.y - rider.h, ry0 = rider.y;
      moveY(rider, wantY - rider.y, true);
      if (Math.abs(rider.y - wantY) > 0.01) {
        if (wantY < ry0) { carrier.y = rider.y + rider.h; carrier.vy = Math.max(0, carrier.vy); carrier.jumping = false; rider.vy = carrier.vy; }
      } else rider.vy = carrier.vy;
    } else { moveY(rider, rider.vy * dt); moveY(carrier, carrier.vy * dt); }
  } else {
    moveX(ps[0], ps[0].vx * dt); moveX(ps[1], ps[1].vx * dt);
    const [up, lo] = ps[1].y < ps[0].y ? [ps[1], ps[0]] : [ps[0], ps[1]];
    moveY(up, up.vy * dt); moveY(lo, lo.vy * dt);
  }
  for (const p of ps) postStep(p);
}
// A body on a list of rectangles (world coords) instead of the tile grid, for the scrolling classes:
//   solids: [{ x0, y0, x1, y1, one (a one-way top: jump up through it, ▼ drops through), dx, dy (how far it moved
//   this tick: riders go with it), off (ignored) }]. o.still: no input (cards); o.ctl(p): runs instead of control().
// Moves p (world coords), sets p.grounded / p.onOneWay / p.ground (the rect under its feet or null). Partners do not
// collide with each other (each class decides if one rides the other). Returns p.ground.
function wizBody(p, dt, solids, o = {}) {
  if (!p.alive) return null;
  const real = p.input;
  if (o.still) { p.input = NO_INPUT; p.pendingJump = false; }
  try { if (o.ctl) o.ctl(p, dt); else control(p, dt); } finally { p.input = real; }
  const was = p.grounded, g0 = p.ground;
  // ride whatever we stand on
  // (a mover's rect can carry src: the live mover, so the ride uses this tick's motion, not last tick's)
  if (was && g0 && !g0.off) { const m = g0.src || g0; p.x += m.dx || 0; p.y += m.dy || 0; }
  // x
  p.x += p.vx * dt;
  for (const r of solids) {
    if (r.one || r.off || p.y + p.h <= r.y0 + 4 || p.y >= r.y1 - 0.5) continue;   // feet just under a top: the y pass steps up
    if (p.x + p.w > r.x0 && p.x < r.x1) {
      if (p.x + p.w / 2 < (r.x0 + r.x1) / 2) { p.x = r.x0 - p.w; p.vx = Math.min(0, p.vx); } else { p.x = r.x1; p.vx = Math.max(0, p.vx); }
    }
  }
  // y
  const feet0 = p.y + p.h, top0 = p.y;
  p.y += p.vy * dt;
  let ground = null;
  for (const r of solids) {
    if (r.off || p.x + p.w <= r.x0 + 0.5 || p.x >= r.x1 - 0.5) continue;
    if (p.vy >= 0 && p.y + p.h >= r.y0 && feet0 <= r.y0 + 2 + Math.max(0, r.dy || 0) && !(r.one && p.dropT > 0)) { p.y = r.y0 - p.h; p.vy = 0; ground = r; }
    else if (!r.one && p.vy < 0 && p.y < r.y1 && top0 >= r.y1 - 2) { p.y = r.y1; p.vy = 0; p.jumping = false; }
    else if (!r.one && p.y + p.h > r.y0 + 0.5 && p.y < r.y1 - 0.5 && p.x + p.w > r.x0 + 0.5 && p.x < r.x1 - 0.5) {   // inside (a mover pushed in): out the short way
      const up = p.y + p.h - r.y0, dn = r.y1 - p.y;
      // (never down into the floor: an ink wave that freezes round somebody lifts them, it does not press them through the ground)
      const below = up >= dn && solids.some(q => q !== r && !q.off && !q.one && p.x + p.w > q.x0 + 0.5 && p.x < q.x1 - 0.5 && r.y1 + p.h > q.y0 + 0.5 && r.y1 < q.y1 - 0.5);
      if (up < dn || below) { p.y = r.y0 - p.h; p.vy = Math.min(0, p.vy); ground = r; } else { p.y = r.y1; p.vy = Math.max(0, p.vy); }
    }
  }
  // still standing (snap down onto a ground that sank a little)
  if (!ground && was && p.vy >= 0) for (const r of solids) if (!r.off && p.x + p.w > r.x0 + 0.5 && p.x < r.x1 - 0.5 && Math.abs(p.y + p.h - r.y0) < 3) { p.y = r.y0 - p.h; ground = r; p.vy = 0; break; }
  p.ground = ground; p.grounded = !!ground; p.tileGround = !!ground; p.onPartner = false; p.onOneWay = !!(ground && ground.one);
  if (p.grounded && !was && p.lastVy > 260) { p.sx = 1.25; p.sy = 0.78; puff(p.x + p.w / 2, p.y + p.h, 5, 'rgba(255,255,255,0.75)'); Sfx.play('land'); }
  p.lastVy = p.grounded ? 0 : p.vy;
  // a net under every class: nobody falls for ever
  if (p.grounded) { p.firm = [p.x, p.y]; p.fell = 0; } else if ((p.fell = (p.fell || 0) + Math.max(0, p.vy * dt)) > 1600 && p.firm) { [p.x, p.y] = p.firm; p.y -= 4; p.vx = p.vy = p.fell = 0; }
  return ground;
}
// players stand and land with no input (cards, cutscenes)
function wizCoast(dt) {
  for (const p of G.players) {
    p.pendingJump = false; p.pendingAct = false;
    const real = p.input;
    p.input = NO_INPUT;
    try { control(p, dt); if (p.alive) { moveX(p, p.vx * dt); moveY(p, p.vy * dt); postStep(p); } } finally { p.input = real; }
  }
}
function wizGroundY(x, y) {
  const tx = clamp(Math.floor(x / T), 0, COLS - 1), [a, b] = G.players;
  for (let ty = Math.max(0, Math.floor(y / T)); ty < ROWS; ty++) {
    const ch = tile(tx, ty);
    if (ch === '=' || solidFor(ch, a) || solidFor(ch, b)) return ty * T;
  }
  return H;
}
// the tick runs in world coords: players (and particles made meanwhile) shift by the camera and back
function wizInWorld(st, fn) {
  const ps = G.players, c0 = st.cam, x0 = c0.x, y0 = c0.y;
  for (const p of ps) { p.x += c0.x; p.y += c0.y; }
  const n0 = G.particles.length;
  try { fn(); } finally {
    const c = st.cam;   // (fn may move the camera, or start a new phase)
    for (const p of ps) { p.x -= c.x; p.y -= c.y; }
    if (c.x || c.y) for (let i = n0; i < G.particles.length; i++) { G.particles[i].x -= c.x; G.particles[i].y -= c.y; }
    // the older sparks, snow and dust stay where they are in the class while the picture scrolls (a new class: a jump, leave them)
    const mx = c.x - x0, my = c.y - y0;
    if ((mx || my) && Math.abs(mx) < 90 && Math.abs(my) < 90) for (let i = 0; i < n0 && i < G.particles.length; i++) { G.particles[i].x -= mx; G.particles[i].y -= my; }
  }
}
// draw in screen coords from inside a world-coords draw hook
function wizScreen(st, fn) { ctx.save(); ctx.translate(st.cam.x, st.cam.y); try { fn(); } finally { ctx.restore(); } }
// Pip (0) or Bo (1) with feet centre at (x, y) in the current transform (vehicles, split screens, cutscenes)
// (their robe, hat and wand are the outfit 'moonwick', wiz-art.js). o: s, face, rot, vx, vy, sx, sy, stun, alpha, pose, hands, mood,
// gaze, tilt, noHat, plain (no clothes)
function wizDrawHero(id, x, y, o = {}) {
  const p = G.players[id], s = o.s || 1;
  const q = { id, w: p.w, h: p.h, x: -p.w / 2, y: -p.h, sx: o.sx || 1, sy: o.sy || 1, face: o.face || 1, vx: o.vx || 0, vy: o.vy || 0, stun: o.stun ? 1 : 0, grounded: !o.air, anim: p._wizAnim || (p._wizAnim = heroState()),
    blink: o.blink != null ? (o.blink ? 1 : 0) : p.blink, stompSafe: 0, alive: true, pose: o.pose, hands: o.hands, mood: o.mood, gaze: o.gaze, tilt: o.tilt, noShade: o.shade !== true };
  if (o.plain) q.outfit = null; else if (o.noHat) q.outfit = OUTFITS.moonwickBare;
  ctx.save(); ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  if (s !== 1) ctx.scale(s, s);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  drawPlayer(q);
  ctx.restore();
}

/* --- the idle wait: no person pressed anything for WIZ.idleAfter s --- */
function wizIdleTick(st, dt) {
  // (a person doing a job that needs no key right now, e.g. the lookout up the mast, is not away: the phase's present())
  const ph = wizPh(st);
  const any = wizHumanIds().some(k => { const i = G.players[k].input; return i.left || i.right || i.jump || i.down || i.up || i.act || !!wizCall(ph, 'present', st, G.players[k]); });
  if (any) {
    if (st.idle) { st.idle = false; if (st.hm.pose === 'sip' && st.idlePose) st.hm.pose = st.idlePose; st.idlePose = null; wizSay(st, 'Ah, there you are. Carry on!', 1.6); }
    st.idleT = 0; return;
  }
  st.idleT += dt;
  if (!st.idle && st.idleT >= WIZ.idleAfter && !st.cut && G.introT <= 0) { st.idle = true; st.idleSayT = 0; }
  if (st.idle) { const c = st.hm; if (c.pose === 'idle' || c.pose === 'talk') { st.idlePose = c.pose; c.pose = 'sip'; } }
  if (st.idle && (st.idleSayT -= dt) <= 0) { st.idleSayT = 7; wizSay(st, (st.idleN++) % 2 ? 'I\'ll just have another cup, then.' : 'Take your time, dears. Tea never runs out here.', 2.8); }
}

/* --- per-role action words on the touch buttons, the top-bar legend and the cards --- */
let wizLabelEls = null;
function wizActLabels(st) {
  const def = G.level && G.level.def;
  if (!def || !def.act) return;
  // who has which of the class's jobs (def.jobs: the cards and the top bar show each player their own job's buttons)
  const jk = wizCall(wizPh(st), 'jobKeys', st);
  if (jk && typeof setJobs === 'function') setJobs(jk);
  let want = wizCall(wizPh(st), 'labels', st);
  if (!want) want = def.act.labels || [def.act.label, def.act.label];
  const key = want[0] + '|' + want[1];
  if (st.labKey === key) return;
  st.labKey = key;
  def.act = Object.assign({}, def.act, { labels: [want[0], want[1]] });   // (a copy: the room's own def stays as written)
  try {
    const lg = wizCall(wizPh(st), 'legend', st);
    if (lg && G.mode === 'play') setLegend(lg);
    if (!wizLabelEls || !wizLabelEls.every(o => document.contains(o.el))) wizLabelEls = Array.from(document.querySelectorAll('[data-actlabel]')).map(el => {
      const box = el.closest('[data-p]') || el.closest('[data-legp]') || el.closest('.kb-only') || el.closest('.pad-only');
      const id = box && box.dataset.p !== undefined ? +box.dataset.p : box && box.dataset.legp !== undefined ? +box.dataset.legp : -1;
      return { el, id };
    });
    for (const o of wizLabelEls) {
      const w = o.id < 0 ? (want[0] === want[1] ? want[0] : want[0] + '/' + want[1]) : want[o.id];
      if (o.el.textContent !== w) o.el.textContent = w;
    }
    if (typeof fitActLabels === 'function') fitActLabels();
  } catch (e) { /* no page (tests): the cards still read def.act */ }
}

/* --- checkpoints: the start of every class after the first, kept in the browser --- */
const wizCpOn = () => !!MODES.wizschool.cpOn || (!G.manual && G.mode === 'play');
const wizPlain = o => !!o && typeof o === 'object' && !Array.isArray(o);
const wizNum0 = n => typeof n === 'number' && isFinite(n) && n >= 0;
// a well-formed checkpoint of this version? (anything else in the store is dropped: the level starts at Class 1)
function wizCpOk(cp) {
  if (!wizPlain(cp) || cp.v !== WIZ.cpV || !Number.isInteger(cp.era) || cp.era < 1 || cp.era >= WIZ_ORDER.length) return false;
  if (!wizNum0(cp.time) || cp.time > 1e6 || !Array.isArray(cp.loot) || cp.loot.length !== WIZ_STARN || !cp.loot.every(x => typeof x === 'boolean')) return false;
  const s = cp.stats;
  if (!wizPlain(s) || !Array.isArray(s.oops) || s.oops.length !== 2 || !s.oops.every(wizNum0) || !wizNum0(s.team)) return false;
  if (!wizPlain(s.kinds) || !Array.isArray(s.help) || !Array.isArray(s.phaseT) || (s.idleT !== undefined && !wizNum0(s.idleT))) return false;
  return WIZ_ORDER.every(k => s[k] === undefined || wizPlain(s[k]));
}
function wizCpGet() {
  const cp = store.get(WIZ.cpKey);
  if (wizCpOk(cp)) return cp;
  if (cp != null) wizCpClear();
  return null;
}
// the checkpoint for class `era` (1-11) with the clock at `time`: the stats and the stars as they are now
function wizCpWrite(st, era, time) {
  st.cp = null;
  if (!wizCpOn() || era < 1 || era >= WIZ_ORDER.length) return;
  let stats; try { stats = JSON.parse(JSON.stringify(st.stats)); } catch (e) { return; }
  st.cp = { v: WIZ.cpV, era, time: Math.round(Math.max(0, time) * 10) / 10, stats, loot: st.stars.slice() };
  st.cpT = WIZ.cpEvery;
  store.set(WIZ.cpKey, st.cp);
}
function wizCpSave(st) { wizCpWrite(st, st.phaseNo, G.time); }
// the clock and the Oops so far go into this class's checkpoint, so a restart never rolls them back
function wizCpLive(st) {
  if (!st.cp || st.cp.era !== st.phaseNo || st.cut) return;   // (st.cp is only ever set while checkpoints are on)
  st.cp.live = { time: Math.round(Math.max(0, G.time) * 10) / 10, oops: st.stats.oops.slice(), team: st.stats.team };
  st.cpT = WIZ.cpEvery;
  store.set(WIZ.cpKey, st.cp);
}
function wizCpClear() { store.set(WIZ.cpKey, null); if (G.mst) G.mst.cp = null; }

/* --- the mode: classes, the school-bell cutscene, the ending --- */
function wizInit(st) {
  st.stats = { oops: [0, 0], team: 0, kinds: {}, help: [], phaseT: [], idleT: 0 };
  for (const k of WIZ_ORDER) st.stats[k] = {};
  st.stars = WIZ_ORDER.map(() => false);
  st.idleN = 0; st.ended = false; st.resumed = 0; st.cp = null; st.cpT = 0; st.cpNote = null; st.askOver = 0;
}
function wizStartPhase(st, L) {
  const def = L.def;
  st.phase = def.phase; st.phaseNo = def.roomIndex || 0; st.cls = WIZ_CLASSES[st.phase] || WIZ_CLASSES.broom;
  st.ph = {}; st.phT = 0; st.cam = { x: 0, y: 0 }; st.miss = {}; st.goldGot = {};
  st.cut = null; st.celebT = 0; st.say = null; st.news = null; st.hints = [null, null]; st.pops = []; st.fly = null;
  st.badgeT = 0; st.badgeArm = true; st.safe = [0, 0]; st.teamSafe = 0; st.warn = [0, 0]; st.idleT = 0; st.idle = false; st.labKey = '';
  st.arriveT = st.phaseNo > 0 ? WIZ.arriveT : 0;
  st.hm = wizNewHm();
  for (const p of G.players) { p.firm = p.ground = null; p.fell = 0; }   // (nothing of the class before)
  if (!st.stats[st.phase]) st.stats[st.phase] = {};
  if (typeof def.look === 'number') applyTheme(def.look, def.theme);
  if (G.mode === 'play') setLegend(def.legend || LEVELS[G.levelIndex].legend || null);
  if (!WIZ_PHASES[def.phase]) console.warn('Moonwick Academy: no WIZ_PHASES.' + def.phase);
  wizCpSave(st);
  wizCall(wizPh(st), 'setup', st, L);
  wizActLabels(st);
  st.cpNote = null;
  if (st.resumed === 1) { st.resumed = 2; st.cpNote = { text: 'Checkpoint: Class ' + (st.phaseNo + 1) + '. Pause to start over from Class 1.', t: 0, life: WIZ.cpNoteLife }; }
}
function wizCoastPhase(st, dt) { const ph = wizPh(st); if (ph.coast) wizCall(ph, 'coast', st, dt); else wizCoast(dt); }
function wizTick(st, dt) {
  const ph = wizPh(st);
  if (G.introT <= 0) st.phT += dt;
  wizIdleTick(st, dt);
  if (st.celebT > 0) st.celebT = Math.max(0, st.celebT - dt);
  if (st.arriveT > 0) st.arriveT = Math.max(0, st.arriveT - dt);
  if (st.say && (st.say.t += dt) >= st.say.life) st.say = null;
  if (st.news && (st.news.t += dt) >= st.news.life) st.news = null;
  if (st.cpNote && G.introT <= 0 && !st.cut && (st.cpNote.t += dt) >= st.cpNote.life) st.cpNote = null;
  for (let k = 0; k < 2; k++) {
    const h = st.hints[k];
    if (h && (h.t += dt) >= h.life) st.hints[k] = null;
    st.safe[k] = Math.max(0, st.safe[k] - dt); st.warn[k] = Math.max(0, st.warn[k] - dt);
  }
  st.teamSafe = Math.max(0, st.teamSafe - dt);
  for (const q of st.pops) { q.t += dt; q.x += q.vx * dt; }
  if (st.pops.length && st.pops[0].t > 1.1) st.pops = st.pops.filter(q => q.t <= 1.1);
  if (st.fly && (st.fly.t += dt) >= st.fly.life) st.fly = null;
  if (st.badgeT > 0 && G.introT <= 0) st.badgeT = Math.max(0, st.badgeT - dt);
  wizHmTick(st, dt);
  if (st.cut) { wizCutStep(st, dt); if (G.mst === st && st.cut && st.cut.kind === 'leave') wizCoastPhase(st, dt); return; }
  if (G.introT > WIZ.introHold) {
    for (const p of G.players) { p.pendingAct = false; p.pendingJump = false; }
    if (ph.wait) wizCall(ph, 'wait', st, dt); else wizCoastPhase(st, dt);
    wizActLabels(st);
    return;
  }
  if (st.badgeArm) { st.badgeArm = false; st.badgeT = WIZ.badgeT; }
  wizCall(ph, 'step', st, dt);
  wizActLabels(st);
}
function wizStep(st, dt) {
  if (!st.hm) return;
  if (st.cut && st.cut.kind === 'end') { wizEndStep(st, dt); return; }
  wizInWorld(st, () => wizTick(st, dt));
}
// The class is won. o.say: her line; o.got (default true in the 10 spell classes): the spell's star flies from her wand
// to both hats and its strip slot. The next room starts after WIZ.leaveT s (the last room plays the ending). False if
// a cutscene is already running.
function wizPhaseDone(st, o = {}) {
  if (st.cut) return false;
  st.stats.phaseT[st.phaseNo] = Math.round(st.phT * 10) / 10;
  const def = G.level.def, cls = st.cls, i = st.phaseNo;
  const got = o.got !== false && i < WIZ_STARN;
  if (got) {
    st.stars[i] = true;
    const P = wizHmPts(st.hm);
    st.fly = { i, t: 0, life: 2.2, x0: P.wand.x - st.cam.x, y0: P.wand.y - st.cam.y };
    wizNews(st, i < 10 ? 'Spell learned: ' + cls.spellName + '!' : i === 10 ? 'Exam passed!' : 'Graduated!', true, 3.4);
    Sfx.play('wizGot');
  }
  if (def.roomIndex >= def.roomCount - 1) return wizEnding(st, o);
  // the next class's checkpoint at once (not only when it starts): quitting during the cutscene keeps this win
  wizCpWrite(st, st.phaseNo + 1, G.time + WIZ.leaveT);
  const lines = ['Well done, dears. Off to the next class!', 'Splendid. Mostly. Next class!', 'A star each! Don\'t let it go to your heads.'];
  st.cut = { kind: 'leave', t: 0, said: false, say: o.say || lines[st.phaseNo % lines.length] };
  return true;
}
function wizCutStep(st, dt) {
  const c = st.cut, b = st.hm;
  if (c.kind !== 'leave') return;
  c.t += dt;
  if (!c.said) { c.said = true; b.pose = 'cast'; b.mood = 'happy'; wizSay(st, c.say, 2.4); }
  if (c.t > 1.2 && !c.bell) { c.bell = true; Sfx.play('wizBell'); b.pose = 'sip'; }
  if (c.t > 2.6 && !c.shut) { c.shut = true; Sfx.play('wizDoor'); for (const p of G.players) rumble(p.id, 0.25, 0.4, 250); }
  if (c.t >= WIZ.leaveT) nextRoom();
}
// The ending (after the duel): the core owns the screen. The moonlit courtyard: hats in the air, the school cheers (and
// the Blot waves from its jar), the winner wears a gold tassel; then levelClear().
function wizEnding(st, o = {}) {
  if (st.cut && st.cut.kind === 'end') return false;
  st.cut = { kind: 'end', t: 0, step: 0, fw: [], fwT: 0, line: o.say || null, hats: null };
  st.cam = { x: 0, y: 0 }; st.pops = []; st.hints = [null, null]; st.news = null; st.badgeT = 0; st.warn = [0, 0]; st.fly = null;
  const c = st.hm, gy = WIZ.endGround;
  Object.assign(c, { x: W / 2, y: gy - 150, s: 1, face: 1, pose: 'cheer', mood: 'happy', baseMood: 'happy', moodT: 0, hidden: false, alpha: 1, sayAt: null, look: null });
  G.players.forEach((p, k) => Object.assign(p, { alive: true, respawnT: 0, x: W / 2 + (k ? 170 : -170) - p.w / 2, y: gy - p.h, vx: 0, vy: 0, stun: 0, knockT: 0, grounded: true, face: k ? -1 : 1, sx: 1, sy: 1 }));
  Sfx.play('wizPhase');
  return true;
}
function wizEndStep(st, dt) {
  const c = st.cut, b = st.hm, gy = WIZ.endGround;
  c.t += dt;
  wizHmTick(st, dt);
  if (st.say && (st.say.t += dt) >= st.say.life) st.say = null;
  for (let k = 0; k < 2; k++) { const h = st.hints[k]; if (h && (h.t += dt) >= h.life) st.hints[k] = null; }
  for (const q of st.pops) { q.t += dt; q.x += q.vx * dt; }
  for (const p of G.players) {
    p.pendingJump = false; p.pendingAct = false; p.sx += (1 - p.sx) * Math.min(1, dt * 9); p.sy += (1 - p.sy) * Math.min(1, dt * 9);
    p.vy += PHYS.g * dt; p.y += p.vy * dt;
    if (p.y + p.h >= gy) { if (!p.grounded && p.vy > 200) { p.sx = 1.2; p.sy = 0.8; } p.y = gy - p.h; p.vy = 0; p.grounded = true; }
    const want = W / 2 + (p.id ? 120 : -120) - p.w / 2;
    if (c.t > 1.6 && Math.abs(p.x - want) > 2) p.x += Math.sign(want - p.x) * Math.min(Math.abs(want - p.x), 140 * dt);
    p.face = b.x > p.x + p.w / 2 ? 1 : -1;
  }
  b.y = gy - 150 + Math.sin(c.t * 1.6) * 6;
  const hop = (s = 0.6) => { for (const p of G.players) if (p.grounded) { p.vy = -PHYS.jumpV * s; p.grounded = false; p.sx = 0.8; p.sy = 1.25; } };
  const at = (n, time) => c.step === n && c.t >= time && ++c.step;
  if (at(0, 0)) { wizSay(st, c.line || 'Moonwick graduates, every one of you!', 2.4); hop(0.5); }
  if (at(1, 2.2)) { b.pose = 'sip'; wizSay(st, 'Ten spells, one exam, one rather large ink spill.', 2.4); }
  // hats in the air!
  if (at(2, 4.2)) {
    c.hats = G.players.map(p => ({ x: p.x + p.w / 2, y: p.y - 4, vx: 0, vy: -640, rot: 0 }));
    st.hints[0] = { text: 'Hats off!', t: 0, life: 2.4, gold: true }; st.hints[1] = { text: 'Hooray!', t: 0, life: 2.4, gold: true };
    hop(0.75); Sfx.play('wizCheer');
  }
  if (at(3, 6)) { b.pose = 'wave'; wizSay(st, 'Now off you pop. Class starts again on Monday!', 2.8); hop(0.55); Sfx.play('wizGot'); }
  if (c.hats) for (const h of c.hats) { h.vy += 700 * dt; h.y += h.vy * dt; h.rot += dt * 6.9; }
  // up they go, and down again onto the right heads
  if (c.hats && c.hats[0].vy > 0 && c.hats[0].y > gy - 34) { c.hats = null; hop(0.4); Sfx.play('wizPop'); for (const p of G.players) burst(p.x + p.w / 2, p.y - 20, '#ffe14a', 12); }
  // spell-coloured sparks pop over the courtyard
  if (c.t > 3.6 && (c.fwT -= dt) <= 0) {
    c.fwT = 0.34 + wizRand() * 0.3;
    const ks = Object.keys(WIZ_SPELLS);
    c.fw.push({ x: 90 + wizRand() * (W - 180), y: 70 + wizRand() * 150, t: 0, col: WIZ_SPELLS[ks[Math.floor(wizRand() * ks.length)]].col });
    Sfx.play('wizPop');
  }
  for (const f of c.fw) f.t += dt;
  if (c.fw.length > 4) c.fw = c.fw.filter(f => f.t < 1.3);
  if ((G.tickN % 9) === 0 && c.t > 4.2) confetti(80 + wizRand() * (W - 160), 40 + wizRand() * 60);
  if (at(4, WIZ.endT)) { st.ended = true; wizCpClear(); levelClear(); }
}

MODES.wizschool = {
  rand: Math.random,   // gameplay randomness (wizRand); tests may swap in a seeded one (MODES.wizschool.test.seed)
  allRooms: true,      // pictures() in pictures.js names those of all twelve classes (js/painters.js)
  cpOn: false,         // tests: true makes checkpoints work under G.manual too
  medals: { bronze: 'Graduate from Moonwick Academy', goals: [
    { key: 'time', gold: WIZ.medal.gold.t, silver: WIZ.medal.silver.t },
    { key: 'oops', gold: WIZ.medal.gold.oops, silver: WIZ.medal.silver.oops, word: 'Oops', text: n => n + ' or fewer Oops', gap: (v, n) => Math.max(1, Math.ceil(v - n)) + ' fewer Oops' },
  ] },
  medalValues() { return G.mst && G.mst.stats ? { oops: wizOopsN(G.mst) } : {}; },
  setup(st, L) {
    wizInit(st);
    const cp = wizCpOn() ? wizCpGet() : null;
    if (!cp) { wizStartPhase(st, L); return; }
    // back at the checkpoint: the class, the clock, the stats and the stars so far
    // (the clock and the Oops go on from the last play, cp.live: restarting a class never takes them back)
    Object.assign(st.stats, cp.stats);
    for (let k = 0; k < st.stars.length; k++) st.stars[k] = !!cp.loot[k];
    st.resumed = 1;
    G.time = cp.time;
    const lv = wizPlain(cp.live) ? cp.live : {};
    if (wizNum0(lv.time)) G.time = Math.max(G.time, lv.time);
    if (Array.isArray(lv.oops)) for (let k = 0; k < 2; k++) if (wizNum0(lv.oops[k])) st.stats.oops[k] = Math.max(st.stats.oops[k], lv.oops[k]);
    if (wizNum0(lv.team)) st.stats.team = Math.max(st.stats.team, lv.team);
    G.room = cp.era - 1;
    nextRoom();   // (it calls room() below, which starts the phase)
  },
  room(k, L) { wizStartPhase(G.mst, L); },
  step(dt) {
    const st = G.mst;
    wizStep(st, dt);
    // the clock stops while Thimblewick waits for an away person: the trophy and the record count play time only
    if (st.hm && st.idle && !st.cut && G.mode === 'play') { G.time = Math.max(0, G.time - dt); st.stats.idleT += dt; }
    st.askOver = 0;   // (playing again: "Start over from Class 1" asks anew)
    if (st.cp && (st.cpT -= dt) <= 0) wizCpLive(st);
  },
  onKill(p) { const st = G.mst; if (st.hm && !(st.cut && st.cut.kind === 'end')) wizCall(wizPh(st), 'onKill', st, p); },
  onRespawn(p) { const st = G.mst; if (st.hm && !(st.cut && st.cut.kind === 'end')) wizCall(wizPh(st), 'onRespawn', st, p); },
  // a class that paints its scenery in layers has a backdrop(st) hook: screen coords, behind everything (WZA.back)
  backdrop() { const st = G.mst; if (!st.hm) return false; if (st.cut && st.cut.kind === 'end') return true; return wizCall(wizPh(st), 'backdrop', st) === true; },
  draw() { const st = G.mst; if (st.hm) { wizDraw(st); this.warmLand(st.cam.x); } },
  drawTop() { const st = G.mst; if (st.hm) wizDrawTop(st); },
  softOf(q, u) { WZA.softOf(q, u); },   // smoke and dust of js/fx.js, drawn with the pen
  hud() { const st = G.mst; if (st.hm) wizHud(st); },
  stats() { return wizStatsOut(G.mst); },
  // the pause card (js/ui.js): "Restart this class" and "Start over from Class 1" while a later class is being played.
  // Starting over throws away up to 25 minutes, so it takes two presses: the first one only asks.
  pauseExtra() {
    const st = G.mst;
    if (!st || !st.hm || !(st.phaseNo > 0)) return null;
    wizCpLive(st);   // ("Restart this class" goes on from this clock)
    return { replay: 'Restart this class', more: [{ label: st.askOver ? 'Really start over? Press again' : 'Start over from Class 1', arg: 'startover' }] };
  },
  pauseAct(arg) {
    if (arg !== 'startover') return;
    const st = G.mst, now = Date.now();
    if (!st.askOver) { st.askOver = now; if (typeof showPauseCard === 'function') showPauseCard(); return; }
    if (now - st.askOver < WIZ.askOverMs) return;   // (a double tap is not a yes)
    wizCpClear(); loadLevel(G.levelIndex);
  },
};

// The results card: the framework's Time and Record tiles, then Oops (the medal is js/medals.js's), and two lines.
const wizOopsN = st => st.stats.oops[0] + st.stats.oops[1] + st.stats.team;
function wizStatsOut(st) {
  const n = wizOopsN(st), learned = wizHatStars(st);
  const out = [{ label: 'Oops', value: n }];
  const bits = ['Spells learned ' + learned + '/10'];
  for (const ph of WIZ_ORDER.slice().reverse()) {   // (the duel first: it is the last thing they did)
    const P = WIZ_PHASES[ph];
    if (!P) continue;
    const tile = wizCall(P, 'stat', st), line = wizCall(P, 'statLine', st);
    if (tile && tile.label) bits.push(tile.label + ': ' + (tile.values ? tile.values.join(' - ') : tile.value));
    if (line) bits.push(line);
  }
  out.push(bits.map(l => l + '.').join(' '));
  out.push((n === 0 ? 'Not one Oops! ' : '') + 'Pip and Bo are wizards of Moonwick Academy!');
  return out;
}

/* --- drawing: Headmistress Thimblewick in her floating patchwork armchair --- */
const WIZC = { chair: '#8a4a6a', chairDk: '#5e2e48', patch: ['#c96a5a', '#6a8ac9', '#d9b45a', '#6aa86a', '#a86ac9'], leg: '#5a3a22', skin: '#f6dcc4', skinDk: '#e0b89a',
  hair: '#f4f1ea', robe: '#3e7a6a', robeDk: '#285446', hat: '#4a3a8a', hatDk: '#2e2460', band: '#e0a43c', cup: '#ffffff', tea: '#a8643a', wand: '#7a5230',
  stone: '#5a5478', stoneDk: '#3a3552', stoneLt: '#7e78a0', wood: '#8a5a32', woodDk: '#5a3a1e', candle: '#ffd77a', ink: '#120e1f', inkLt: '#2c2444' };
// pose geometry: bob (+ is down), arm angles (0 = down, PI/2 = forward, PI = up), mouth, hat wobble, eyes
function wizHmGeo(c) {
  const t = c.t, p = c.pose;
  const g = { bob: Math.sin(t * 1.8) * 4 * (c.bob == null ? 1 : c.bob), lean: (c.tilt || 0) + Math.sin(t * 1.1) * 0.03, armW: 0.9 + Math.sin(t * 1.4) * 0.08, armC: 0.6, cupUp: 0,
    mouth: 'smile', hat: Math.sin(t * 1.3) * 0.06, eyes: 'open' };
  switch (p) {
    case 'talk': g.mouth = Math.sin(t * 14) > 0 ? 'o' : 'smile'; g.armW = 1.2 + Math.sin(t * 5) * 0.2; break;
    case 'point': g.armW = 1.65; g.mouth = 'flat'; break;
    case 'sip': g.armC = 1.9; g.cupUp = 1; g.eyes = 'shut'; g.mouth = 'none'; break;
    case 'doze': g.armC = 0.5; g.eyes = 'shut'; g.mouth = 'o'; g.hat = 0.25 + Math.sin(t * 0.8) * 0.05; g.bob *= 0.5; break;
    case 'cheer': g.armW = 2.7 + Math.sin(t * 8) * 0.2; g.armC = 2.4; g.mouth = 'open'; g.bob = Math.abs(Math.sin(t * 6)) * -6; break;
    case 'shock': g.armW = 2.5; g.armC = 2.2; g.mouth = 'o'; g.eyes = 'wide'; g.hat = Math.sin(t * 22) * 0.12; break;
    case 'laugh': g.mouth = 'open'; g.eyes = 'shut'; g.bob = Math.abs(Math.sin(t * 10)) * -3; g.armC = 0.9; break;
    case 'wave': g.armW = 2.6 + Math.sin(t * 9) * 0.35; break;
    case 'cast': g.armW = 2.1 + Math.sin(t * 7) * 0.15; g.mouth = 'o'; break;
    case 'wobble': g.lean = Math.sin(t * 3) * 0.25; g.mouth = 'o'; g.eyes = 'wide'; g.armW = 1.8 + Math.sin(t * 4) * 0.5; g.armC = 1.4; break;
  }
  if (c.mood === 'shocked' && g.mouth === 'smile') g.mouth = 'o';
  if (c.mood === 'cross' && g.mouth === 'smile') g.mouth = 'flat';
  if (c.mood === 'happy' && g.mouth === 'smile') g.mouth = 'open';
  if (c.blink > 0 && g.eyes === 'open') g.eyes = 'shut';
  if (c.hitT > 0) g.lean += Math.sin(c.hitT * 40) * 0.12;
  // her hat keeps clear of the bar at the top of the screen
  const st = G.mst; if (st && st.hm === c && st.cam && Cam.on && !st.cut) { const y = Cam.sy(c.y - st.cam.y + (g.bob - 124) * c.s); if (y < 62) g.bob += (62 - y) / Cam.z / c.s; }
  return g;
}
// a local point (units; x toward where she looks, y up is negative, origin under the chair) -> world
function wizHmP(c, lx, ly) { return { x: c.x + lx * c.s * (c.face || 1), y: c.y + ly * c.s }; }
function wizHmPts(c) {
  const g = wizHmGeo(c), hy = -78 + g.bob;
  const head = wizHmP(c, 4, hy), mouth = wizHmP(c, 10, hy + 6), top = wizHmP(c, 0, hy - 74);
  const wa = g.armW, wand = wizHmP(c, 14 + Math.sin(wa) * 30, hy + 26 - Math.cos(wa) * -30 - 6);
  return { head: { x: head.x, y: head.y, r: 13 * c.s }, mouth, top, wand, body: { x0: c.x - 46 * c.s, x1: c.x + 46 * c.s, y0: top.y, y1: c.y } };
}
// (the painting itself: wiz-art.js, WZA.hm)
function wizDrawHm(c) { if (c && !c.hidden && !(c.alpha <= 0)) WZA.hm(c, wizHmGeo(c)); }

/* --- the spell kit: stars, spell icons, rings, sparks --- */
function wizDrawStar(x, y, r, col, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  ctx.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  if (o.col2) { ctx.save(); ctx.clip(); ctx.fillStyle = o.col2; ctx.fillRect(0, -r, r, r * 2); ctx.restore(); }
  if (o.line !== false) { ctx.strokeStyle = o.ink || C.ink; ctx.lineWidth = o.lw || Math.max(1, r * 0.16); ctx.stroke(); }
  ctx.restore();
}
// the strip and hat icon of a class's spell: a star in its colour (Frost and Flame: half ice, half orange); the exam's
// is a red wax seal, the duel's a little trophy
function wizDrawSpellIcon(phase, x, y, r) {
  const cls = WIZ_CLASSES[phase];
  if (cls && cls.spell === 'frostflame') { wizDrawStar(x, y, r, WIZ_SPELLS.frost.col, { col2: WIZ_SPELLS.flame.col }); return; }
  if (cls && cls.spell) { wizDrawStar(x, y, r, WIZ_SPELLS[cls.spell].col); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(r / 10, r / 10); ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4;
  if (phase === 'exam') {
    ctx.fillStyle = '#d9485a'; ctx.beginPath(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, rad = k % 2 ? 8 : 9.5; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffd0d6'; ctx.lineWidth = 1.2; circle(0, 0, 5); ctx.stroke(); wizDrawStar(0, 0, 3, '#ffd0d6', { line: false });
  } else {
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-7, -8); ctx.lineTo(7, -8); ctx.quadraticCurveTo(7, 3, 0, 4); ctx.quadraticCurveTo(-7, 3, -7, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-7, -4, 3, Math.PI * 0.5, Math.PI * 1.5); ctx.moveTo(7, -7); ctx.arc(7, -4, 3, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillRect(-1.5, 4, 3, 3); ctx.fillRect(-5, 7, 10, 2.5); ctx.strokeRect(-5, 7, 10, 2.5);
  }
  ctx.restore();
}
// a ring of spell-coloured sparks (centre x, y; a: alpha) — the same look in the class and in the exam
function wizSpellRing(x, y, r, key, t, a = 1) {
  const s = WIZ_SPELLS[key] || WIZ_SPELLS.zoom;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = s.glow; ctx.lineWidth = 6; circle(x, y, r); ctx.stroke();
  ctx.strokeStyle = s.col; ctx.lineWidth = 2; circle(x, y, r); ctx.stroke();
  for (let k = 0; k < 8; k++) { const ang = t * 2.4 + k * Math.PI / 4; wizDrawStar(x + Math.cos(ang) * r, y + Math.sin(ang) * r, 3.4, s.col, { line: false }); }
  ctx.restore();
}
function wizSparks(x, y, key, n = 8) { const s = WIZ_SPELLS[key] || WIZ_SPELLS.zoom; burst(x, y, s.col, n); }
function wizCastSound(key) { Sfx.play('wizSpell_' + key); }
// a mid-class safe spot: a little banner on a post (lit: reached); world coords, feet at groundY
function wizDoorArt(cx, gy, w, h, col = '#5a3a2a', o = {}) { WZA.door(cx, gy, w, h, col, o); }
function wizDrawFlag(x, gy, lit, col = '#ffd23f') { WZA.flag(x, gy, lit, col); }
/* --- drawing: the layers --- */
function wizHideMask(st) { const h = wizCall(wizPh(st), 'hide', st); return Array.isArray(h) ? [!!h[0], !!h[1]] : [!!h, !!h]; }
function wizUnhide(st) { if (st.hid) { for (const p of G.players) if (st.hid[p.id]) p.alive = true; st.hid = null; } }
function wizDraw(st) {
  const ph = wizPh(st);
  wizUnhide(st);
  if (st.cut && st.cut.kind === 'end') { wizDrawEndScene(st); return; }
  ctx.save(); ctx.translate(-st.cam.x, -st.cam.y);
  wizCall(ph, 'drawBack', st);
  wizDrawHm(st.hm);
  wizCall(ph, 'draw', st);
  ctx.restore();
  // a phase that draws Pip and Bo itself: the engine skips them (it draws the players right after this hook)
  const m = wizHideMask(st);
  if (m[0] || m[1]) { st.hid = [false, false]; for (const p of G.players) if (m[p.id] && p.alive) { st.hid[p.id] = true; p.alive = false; } }
}
function wizDrawTop(st) {
  const ph = wizPh(st), z = wizBig() ? 1.4 : 1, end = st.cut && st.cut.kind === 'end', V = Cam.view();
  wizUnhide(st);
  ctx.save(); ctx.translate(-st.cam.x, -st.cam.y);
  if (!end) wizCall(ph, 'drawTop', st);
  // pop words
  // (each whole inside the picture, clear of the strip, the class pill, the bubbles over the heroes and the other words)
  const V2 = { x: st.cam.x + V.x, y: st.cam.y + V.y, w: V.w, h: V.h };
  if (st.headBoxes && !end) HUD.tags.push(...st.headBoxes);
  for (const q of st.pops) {
    if (q.t < 0) continue;
    const k = q.t / 1.1, s2 = 0.7 + 0.5 * Math.min(1, q.t / 0.12), size = q.size * z;
    const [x, y] = wordAt(q, q.text, q.x, wizPopTop(q, q.y - k * 30, size * 1.2, V2), size * 1.2, V2);
    ctx.save(); ctx.globalAlpha = clamp((1.1 - q.t) / 0.4, 0, 1);
    bigText(q.text, x, y, size, q.col, s2);
    ctx.restore();
  }
  ctx.restore();
}
// a pop word's y, kept under the class strip (top centre) and the level's and class's pills (top left)
function wizPopTop(q, y, size, V) {
  if (y < V.y - 60) return y;
  const k = V.w / W, B = wizStripBox(), x = (q.x - V.x) / k, half = q.text.length * size * 0.26 / k;
  const low = x + half > B.x0 && x - half < B.x0 + B.w ? B.y0 + B.h : x - half < 210 ? 76 : 0;
  return low ? Math.max(y, V.y + (low + 4) * k + size * 0.62) : y;
}
// on the HUD: the "!" warnings and Thimblewick's speech bubble
function wizDrawTalk(st) {
  const z = wizBig() ? 1.4 : 1, end = st.cut && st.cut.kind === 'end';
  // screen coords: the "!" warnings
  for (const p of G.players) {
    if (!p.alive || end) continue;
    if (st.warn[p.id] > 0) { const bob = Math.abs(Math.sin(G.clock * 12)) * 5; bigText('!', Cam.sx(p.x + p.w / 2), Cam.sy(p.y - wizHeadLift(st, p)) - 24 - bob, 30 * z, '#ff5f6d', 1); }
  }
  // his speech bubble
  const sb = wizSayBox(st);
  if (sb) {
    const { fs, tw, th, side, bx, by, mx, my } = sb, a = clamp(Math.min(st.say.t / 0.12, (st.say.life - st.say.t) / 0.25), 0, 1);
    ctx.font = wizLilita(fs);
    ctx.save(); ctx.globalAlpha = a;
    // (a slip of cream paper with a pen line round it, its tail in one piece with it)
    const ex = bx - side * (tw / 2 - 1), x0 = bx - tw / 2, x1 = bx + tw / 2, y0 = by - th / 2, y1 = by + th / 2, q = Math.min(11, th * 0.36), P = Quill.path(g => {
      g.moveTo(x0 + q, y0); g.quadraticCurveTo(bx, y0 - 2, x1 - q, y0); g.quadraticCurveTo(x1, y0, x1, y0 + q); if (side < 0) { g.lineTo(x1, by - 6); g.quadraticCurveTo((ex + mx) / 2, by - 3, mx, my); g.quadraticCurveTo((ex + mx) / 2, by + 5, x1, by + 7); } g.lineTo(x1, y1 - q); g.quadraticCurveTo(x1, y1, x1 - q, y1);
      g.quadraticCurveTo(bx, y1 + 2, x0 + q, y1); g.quadraticCurveTo(x0, y1, x0, y1 - q); if (side > 0) { g.lineTo(x0, by + 7); g.quadraticCurveTo((ex + mx) / 2, by + 5, mx, my); g.quadraticCurveTo((ex + mx) / 2, by - 3, x0, by - 6); } g.lineTo(x0, y0 + q); g.quadraticCurveTo(x0, y0, x0 + q, y0); g.closePath(); });
    ctx.save(); ctx.translate(1.5, 3); Quill.fill(ctx, P, 'rgba(24,14,16,0.3)'); ctx.restore(); Quill.fill(ctx, P, '#f3ead2'); Quill.ink(ctx, P, 2, '#2a1f1a', { seed: 4, wob: 0.1 });
    text(st.say.text, bx, by + 1, fs, '#33241c', 'center');
    ctx.restore();
  }
}
const wizHeadLift = (st, p) => (st.cut && st.cut.kind === 'end' ? 0 : wizCall(wizPh(st), 'headLift', st, p) || 0);
// his speech bubble: beside his head (screen coords), under the strip and the news line. Null when he says nothing.
function wizSayBox(st) {
  const c = st.hm;
  if (!st.say || ((c.hidden || c.alpha <= 0) && !c.sayAt)) return null;
  const z = wizBig() ? 1.4 : 1;
  let fs = Math.round(16 * z);
  let hx, hy, hr, mx, my;
  if (c.sayAt) { hx = Cam.sx(c.sayAt.x); hy = Cam.sy(c.sayAt.y); hr = c.sayAt.r || 30; mx = hx; my = hy; }
  else { const P = wizHmPts(c); hx = Cam.sx(P.head.x - st.cam.x); hy = Cam.sy(P.head.y - st.cam.y); hr = P.head.r * Cam.z; mx = Cam.sx(P.mouth.x - st.cam.x); my = Cam.sy(P.mouth.y - st.cam.y); }
  ctx.font = wizLilita(fs);
  while (fs > 11 && ctx.measureText(st.say.text).width + 26 * z > W - 24) ctx.font = wizLilita(--fs);
  const tw = ctx.measureText(st.say.text).width + 26 * z, th = fs + 16 * z, B = wizStripBox();
  let side = c.face || 1;
  const gap = hr + 18 * z;
  if ((side < 0 && hx - gap - tw < 6) || (side > 0 && hx + gap + tw > W - 6)) side = -side;
  const bx = clamp(hx + side * (gap + tw / 2), tw / 2 + 6, W - tw / 2 - 6);
  let by = clamp(hy - hr * 0.6, B.y0 + B.h + th / 2 + 10, H - th / 2 - 10);
  const nb = wizTopBox(st);
  // (under the news line, and under a part's big title)
  for (const b of [nb, HUD.title && HUD.title.box]) if (b && bx + tw / 2 > b.x0 - 4 && bx - tw / 2 < b.x1 + 4 && by - th / 2 < b.y1 + 6 && by + th / 2 > b.y0 - 6) by = Math.min(H - th / 2 - 10, b.y1 + th / 2 + 8);
  if (G.introT > 0.3 && !(st.cut && st.cut.kind === 'end')) by = Math.min(by, B.y0 + B.h + 8 + th / 2);   // over the spell's name on the class card
  return { fs, tw, th, side, bx, by, mx: clamp(mx, 4, W - 4), my: clamp(my, by - th, by + th * 1.5) };
}
function wizNewsBox(st) {
  const n = st.news;
  if (!n || G.introT > 0) return null;
  const big = wizBig(), B = wizStripBox(), h = big ? 36 : 28;
  let y = B.y0 + B.h + 6;
  let fs = big ? 19 : 14;
  ctx.font = wizFont(fs);
  while (fs > 11 && ctx.measureText(n.text).width + 34 > W - 40) ctx.font = wizFont(--fs);
  const w = Math.min(ctx.measureText(n.text).width + 34, W - 40);
  // a long line would run under the engine's class pill (top left, y 46-72): drop it below that pill
  const d = G.level && G.level.def;
  if (d && d.rooms) {
    ctx.font = '700 13px "Atkinson Hyperlegible", system-ui, sans-serif';
    const pr = 14 + ctx.measureText(`${d.roomWord || 'Room'} ${d.roomIndex + 1} of ${d.roomCount}: ${d.title}`).width + 44;
    if (W / 2 - w / 2 < pr + 6 && y < 78) y = 78;
  }
  return { x0: W / 2 - w / 2, x1: W / 2 + w / 2, y0: y, y1: y + h, fs, h };
}
// the "Checkpoint: Class N" line after a resume: a gold pill of its own, under the room card while that is up, then under
// the news line (or in its place) for WIZ.cpNoteLife s of play. Null when there is none.
function wizCpNoteBox(st) {
  const n = st.cpNote;
  if (!n || (st.cut && st.cut.kind === 'end')) return null;
  const big = wizBig(), B = wizStripBox(), h = big ? 36 : 28, d = G.level && G.level.def, card = G.introT > 0;
  if (card && G.mode !== 'play') return null;
  let fs = big ? 19 : 14;
  ctx.font = wizFont(fs);
  while (fs > 11 && ctx.measureText(n.text).width + 34 > W - 40) ctx.font = wizFont(--fs);
  const w = Math.min(ctx.measureText(n.text).width + 34, W - 40), nb = card ? null : wizNewsBox(st);
  // (under the room card: render.js introCardBottom)
  let y = card ? introCardBottom() + 8 : nb ? nb.y1 + 4 : B.y0 + B.h + 6;
  if (!card && !nb && d && d.rooms && y < 78) {   // (like the news line: never under the engine's class pill, top left)
    ctx.font = '700 13px "Atkinson Hyperlegible", system-ui, sans-serif';
    if (W / 2 - w / 2 < 14 + ctx.measureText(`${d.roomWord || 'Room'} ${d.roomIndex + 1} of ${d.roomCount}: ${d.title}`).width + 44 + 6) y = 78;
  }
  return { x0: W / 2 - w / 2, x1: W / 2 + w / 2, y0: y, y1: y + h, fs, h, a: card ? clamp(G.introT / 0.5, 0, 1) : clamp(Math.min(1, (n.life - n.t) / 0.3), 0, 1) };
}
// what the top-centre lines cover during play (the news line and the checkpoint line): bubbles keep clear of it
function wizTopBox(st) {
  const nb = wizNewsBox(st), cb = G.introT > 0 ? null : wizCpNoteBox(st);
  return nb && cb ? { x0: Math.min(nb.x0, cb.x0), x1: Math.max(nb.x1, cb.x1), y0: nb.y0, y1: cb.y1 } : nb || cb;
}
// 1-player: where cpu-core's cpuDraw() will put the computer's own speech bubble over p (it draws after this HUD and
// knows nothing of the badges and hints here, so they make room for it): [x, y, w, h] or null. Same sums as cpuDraw.
function wizCpuSayBox(p) {
  try {
    if (typeof cpuSolo !== 'function' || !cpuSolo() || G.mode === 'title') return null;
    const b = CPU.bubbles[p.id];
    if (!b || b.t <= 0) return null;
    const br = cpuBrainFor(G.level.def);
    if (!p.alive && !(br && br.bubbleHidden)) return null;
    const at = br && br.bubblePos ? br.bubblePos(p) : { x: Cam.sx(p.x + p.w / 2), y: Cam.sy(p.y) };
    if (!at) return null;
    const big = hudBig();
    ctx.font = `700 ${big ? 19 : 13}px "Atkinson Hyperlegible", sans-serif`;
    const w = ctx.measureText(b.text).width + (big ? 22 : 16), h = big ? 30 : 22;
    return [clamp(at.x - w / 2, 4, W - w - 4), clamp(at.y - 22 - h, 4, H - h - 4), w, h + 6];
  } catch (e) { return null; }
}
const wizUnder = (x0, y0, x1, y1) => G.players.some(p => p.alive && Cam.sx(p.x + p.w) > x0 - 4 && Cam.sx(p.x) < x1 + 4 && Cam.sy(p.y + p.h) > y0 - 4 && Cam.sy(p.y) - 8 < y1 + 4);

/* --- drawing: the ending scene (the core owns the screen): graduation night in the moonlit courtyard --- */
function wizDrawEndScene(st) { WZA.endScene(st); }

/* --- drawing: robes, hats and wands --- */
const wizChampOf = st => { const s = st && st.stats && st.stats.duel; return s && s.champ != null ? s.champ : -1; };
// a floppy first-year hat, brim centre at (x, y), s = 1 for a player; n stars, one for each spell learned; tassel: the
// duel winner's gold tassel
function wizDrawHat(id, x, y, s, n, tassel) { WZA.hat(id, x, y, s, n, tassel); }
// the player's wand tip (where spells come out): p's own coords (screen between ticks, world inside the tick)
const wizWandTip = p => ({ x: p.x + p.w / 2 + (p.face || 1) * (p.w / 2 + 10), y: p.y + p.h * 0.65 - 6 });

/* --- drawing: the HUD --- */
// the class strip, top centre: the class's place name and 12 slots (stars, the seal, the trophy; the current one lit)
function wizStripBox() {
  const big = wizBig(), n = WIZ_ORDER.length, sw = big ? 32 : 26, gap = big ? 4 : 3, w = n * sw + (n - 1) * gap + 24, h = big ? 62 : 52;
  return { x0: W / 2 - w / 2, y0: 6, w, h, sw, gap, big, labY: 6 + (big ? 13 : 11), slotY: 6 + (big ? 24 : 20) };
}
function wizSlotPos(i) { const B = wizStripBox(); return { x: B.x0 + 12 + i * (B.sw + B.gap) + B.sw / 2, y: B.slotY + B.sw / 2, r: B.sw / 2 }; }
function wizDrawStrip(st) {
  const B = wizStripBox(), cur = st.phaseNo, end = st.cut && st.cut.kind === 'end';
  ctx.save(); if (wizUnder(B.x0, B.y0, B.x0 + B.w, B.y0 + B.h)) ctx.globalAlpha = 0.45;
  Quill.tag(B.x0, B.y0, B.w, B.h);
  text(end ? 'Graduation night' : st.cls.where + (st.cls.spellName ? ' · ' + st.cls.spellName : ''), W / 2, B.labY, B.big ? 15 : 11, '#f6d37a', 'center', 'body');
  const prog = end ? null : wizCall(wizPh(st), 'progress', st);
  for (let i = 0; i < WIZ_ORDER.length; i++) {
    const sp = wizSlotPos(i), x = sp.x - B.sw / 2, y = sp.y - B.sw / 2, done = end || i < cur, now = !end && i === cur;
    const won = st.stars[i] || (end && i === WIZ_STARN - 1), flying = st.fly && st.fly.i === i && st.fly.t < 1.9;
    ctx.fillStyle = now ? 'rgba(246,211,122,0.24)' : done ? 'rgba(255,240,206,0.12)' : 'rgba(18,10,8,0.28)'; rr(x + 1, y + 1, B.sw - 2, B.sw - 2, 4); ctx.fill();
    if (now) { ctx.strokeStyle = '#d9b05a'; ctx.lineWidth = 1.8; rr(x + 1, y + 1, B.sw - 2, B.sw - 2, 4); ctx.stroke(); }
    ctx.save(); if (!won && !now) ctx.globalAlpha *= 0.28; if (flying) ctx.globalAlpha *= 0.25;
    wizDrawSpellIcon(WIZ_ORDER[i], sp.x, sp.y - (now && prog ? 2 : 0), B.sw * 0.36);
    ctx.restore();
    if (now && prog && prog.of > 0) {
      const n = Math.min(prog.of, 8), r = B.big ? 2.4 : 1.8, gap = r * 2.7, x0 = sp.x - (n - 1) * gap / 2, py = y + B.sw - r - 1;
      const filled = prog.of > 8 ? Math.round(prog.n / prog.of * 8) : prog.n;
      for (let k = 0; k < n; k++) { ctx.fillStyle = k < filled ? C.gold : 'rgba(255,255,255,0.3)'; circle(x0 + k * gap, py, r); ctx.fill(); }
    }
  }
  ctx.restore();
  // a spell just learned: the star leaps from her wand, splits to both hats, and one flies up to its slot
  if (st.fly) {
    const f = st.fly, sp = wizSlotPos(f.i), ph = WIZ_ORDER[f.i];
    const k1 = clamp(f.t / 0.9, 0, 1), e1 = k1 * k1 * (3 - 2 * k1);
    if (f.t < 1.0 && f.i < 10) for (const p of G.players) {
      if (!p.alive) continue;
      const tx = Cam.sx(p.x + p.w / 2), ty = Cam.sy(p.y) - 14, x = f.x0 + (tx - f.x0) * e1, y = f.y0 + (ty - f.y0) * e1 - Math.sin(k1 * Math.PI) * 60;
      wizDrawSpellIcon(ph, x, y, 9 + 4 * Math.sin(k1 * Math.PI));
      if (f.t > 0.85 && !f.sparked) { f.sparked = true; for (const q of G.players) if (q.alive) { burst(q.x + q.w / 2, q.y - 10, WIZ_CLASSES[ph].col, 10); FX.ring(q.x + q.w / 2, q.y - 10, 46, WIZ_CLASSES[ph].col, 4, 0.5); } }
    }
    const k = clamp((f.t - 0.8) / 0.9, 0, 1), e = k * k * (3 - 2 * k), pop = Math.min(1, f.t / 0.25);
    const x = f.x0 + (sp.x - f.x0) * e, y = f.y0 + (sp.y - f.y0) * e - Math.sin(k * Math.PI) * 30, s = (26 - 12 * e) * (0.4 + 0.6 * pop) * (B.sw / 26);
    if (k < 1) { ctx.save(); ctx.globalAlpha = 0.35 * (1 - e); ctx.fillStyle = '#fff3c4'; circle(x, y, s * 1.4 + Math.sin(G.clock * 9) * 3); ctx.fill(); ctx.restore(); wizDrawSpellIcon(ph, x, y, s * 0.6); }
  }
}
// what draws over (or under) each player's head: role badges, then hint bubbles (from 20-1)
function wizDrawHeads(st, rightBox, newsBox) {
  st.headBoxes = null;
  if (G.introT > 0) return;
  const big = wizBig(), B = wizStripBox();
  const clearTop = (x0, x1) => {
    let y = 4;
    if (x0 < 290) y = 80;
    if (x1 > B.x0 - 4 && x0 < B.x0 + B.w + 4) y = Math.max(y, B.y0 + B.h + 6);
    if (newsBox && x1 > newsBox.x0 - 4 && x0 < newsBox.x1 + 4) y = Math.max(y, newsBox.y1 + 6);
    if (rightBox && x1 > rightBox[0] - 4) y = Math.max(y, rightBox[1] + 6);
    return y;
  };
  const placed = [], sb = wizSayBox(st);
  if (sb) placed.push([sb.bx - sb.tw / 2, sb.by - sb.th / 2, sb.tw, sb.th]);
  const hit = (x0, y0, w, h) => placed.find(r => x0 < r[0] + r[2] + 3 && x0 + w > r[0] - 3 && y0 < r[1] + r[3] + 3 && y0 + h > r[1] - 3);
  const place = (x0, w, h, k) => {
    let y = k.top - h, under = false;
    for (let n = 0; n < 4; n++) { const r = hit(x0, y, w, h); if (!r) break; y = r[1] - h - 4; }
    if (y < clearTop(x0, x0 + w)) {
      under = true; y = Math.min(k.below, H - h - 4);
      for (let n = 0; n < 4; n++) { const r = hit(x0, y, w, h); if (!r) break; y = r[1] + r[3] + 4; }
      k.below = y + h + 4;
    } else k.top = y - 4;
    placed.push([x0, y, w, h]);
    return { y, under };
  };
  // the computer's own bubble (1-player) takes its place first: badges go above it, and its head shows no core hint
  // meanwhile (the bubble is the computer talking; the hint would say the same thing twice)
  const cpuBox = G.players.map(p => wizCpuSayBox(p));
  for (const r of cpuBox) if (r) placed.push(r);
  const heads = G.players.filter(p => p.alive).map(p => ({ p, px: Cam.sx(p.x + p.w / 2), top: Cam.sy(p.y - wizHeadLift(st, p)) - 8, below: Cam.sy(p.y + p.h) + 10 }));
  const roles = st.badgeT > 0 && !st.cut ? wizCall(wizPh(st), 'roles', st) : null;
  if (roles) for (const k of heads) {
    const word = roles[k.p.id];
    if (!word) continue;
    const fs = big ? 20 : 12, bh = fs + (big ? 10 : 8), a = clamp(st.badgeT / 0.4, 0, 1);
    ctx.font = wizFont(fs);
    const bw = ctx.measureText(word).width + 16, bx = clamp(k.px, bw / 2 + 4, W - bw / 2 - 4), was = [k.top, k.below];
    const pl = place(bx - bw / 2, bw, bh, k), y0 = pl.y;
    if (pl.under && st.hints[k.p.id] && !cpuBox[k.p.id]) { placed.pop(); [k.top, k.below] = was; continue; }
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = Quill.tone(PCOL[k.p.id]); ctx.beginPath(); ctx.moveTo(bx - bw / 2 + 3, y0 + 0.6); ctx.lineTo(bx + bw / 2 - 2, y0); ctx.lineTo(bx + bw / 2 + 0.6, y0 + bh * 0.5); ctx.lineTo(bx + bw / 2 - 3, y0 + bh); ctx.lineTo(bx - bw / 2 + 2, y0 + bh - 0.6); ctx.lineTo(bx - bw / 2, y0 + bh * 0.46); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#241916'; ctx.lineWidth = 1.7; ctx.lineJoin = 'round'; ctx.stroke();
    text(word, bx, y0 + bh / 2 + 0.5, fs, '#fff8e6', 'center', 'body');
    ctx.restore();
  }
  for (const k of heads) {
    const h = st.hints[k.p.id];
    if (!h || cpuBox[k.p.id]) continue;
    // dark glass like HUD.prompt, with the key names in the sentence as buttons
    const a = clamp(Math.min(h.t, h.life - h.t) / 0.2, 0, 1), fs = big ? 22 : 14, line = btnLine(k.p.id, h.text, fs);
    const tw = line.w + (big ? 26 : 20), th = fs + (big ? 16 : 13), cx = clamp(k.px, tw / 2 + 4, W - tw / 2 - 4);
    const pl = place(cx - tw / 2, tw, th + 6, k), top = pl.under ? pl.y + 6 : pl.y, my = top + th / 2;
    ctx.save(); ctx.globalAlpha = a;
    const hc = h.gold ? '#d9b05a' : Quill.tone(PCOL[k.p.id]);
    Quill.tag(cx - tw / 2, top, tw, th); ctx.strokeStyle = hc; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - tw / 2 + 7, top + (pl.under ? 1.4 : th - 1.4)); ctx.lineTo(cx + tw / 2 - 7, top + (pl.under ? 1.4 : th - 1.4)); ctx.stroke();
    ctx.fillStyle = hc; ctx.beginPath();
    if (pl.under) { ctx.moveTo(k.px - 5, top); ctx.lineTo(k.px + 5, top); ctx.lineTo(k.px, top - 6); }
    else { ctx.moveTo(k.px - 5, top + th); ctx.lineTo(k.px + 5, top + th); ctx.lineTo(k.px, top + th + 6); }
    ctx.closePath(); ctx.fill();
    line.draw(cx - tw / 2 + (big ? 13 : 10), my + 0.5, h.gold ? '#ffe9a8' : '#ffffff');
    ctx.restore();
  }
  st.headBoxes = placed.map(([x, y, w, h]) => ({ x0: x, x1: x + w, y0: y, y1: y + h }));   // (the pop words step over these)
}
// the class change: two tall classroom doors swing shut over the screen (k = 0 open .. 1 shut), with a brass ring each
function wizDrawWipe(k) { WZA.doors(k); }
const wizHud = st => Quill.bare(() => wizHudOn(st));   // (words, keys and signs: no ink laid over them)
function wizHudOn(st) {
  const ph = wizPh(st), big = wizBig(), end = st.cut && st.cut.kind === 'end', cut = st.cut && st.cut.kind === 'leave' ? st.cut : null;
  // the classroom doors swing shut at the end of a class, and open on the next one (under the HUD)
  if (cut && cut.shut) wizDrawWipe(clamp((cut.t - 2.6) / 1.1, 0, 1));
  else if (st.arriveT > 0) wizDrawWipe(st.arriveT / WIZ.arriveT);
  if (cut && cut.bell && !cut.shut) { ctx.save(); ctx.globalAlpha = clamp((cut.t - 1.2) / 0.3, 0, 1); bigText('Ding-dong! Class over!', W / 2, 150, big ? 40 : 30, C.gold, 1); ctx.restore(); }
  if (cut && cut.shut && cut.t > 3.6) { const nx = WIZ_CLASSES[WIZ_ORDER[Math.min(WIZ_ORDER.length - 1, st.phaseNo + 1)]]; bigText('Next: ' + nx.title, W / 2, H / 2 - 30, big ? 44 : 36, '#fff3c4', 1); }
  if (G.introT > 0.3 && G.mode === 'play' && !end) { ctx.save(); ctx.globalAlpha = clamp((G.introT - 0.3) / 0.4, 0, 1); bigText(st.cls.spellName ? 'Spell: ' + st.cls.spellName : st.cls.where, W / 2, 128, big ? 44 : 38, '#f6d37a', 1); ctx.restore(); }
  wizDrawStrip(st);
  const h = big ? 40 : 28, extra = end ? '' : wizCall(ph, 'hudText', st);
  const s = fmtTime(G.time) + (extra ? '   ' + extra : ''), SB = wizStripBox();
  let fs = big ? 20 : 14;
  ctx.font = wizFont(fs);
  while (fs > 11 && W - HUD.right - (ctx.measureText(s).width + 28) < SB.x0 + SB.w + 8) ctx.font = wizFont(--fs);
  const rw = ctx.measureText(s).width + 28, rx = pill(W - HUD.right, 12, rw, h, 'right');
  text(s, W - HUD.right - 14, 12 + h / 2 + 0.5, fs, C.paper, 'right', 'body');
  const rightBox = [rx, 12 + h];
  const n = st.news, newsBox = wizNewsBox(st);
  if (newsBox) {
    const { x0, x1, y0, h: nh, fs: nfs } = newsBox, w = x1 - x0;
    ctx.save(); ctx.globalAlpha = clamp(Math.min(n.t / 0.15, (n.life - n.t) / 0.3), 0, 1) * (wizUnder(x0, y0, x1, newsBox.y1) ? 0.35 : 1);
    Quill.tag(x0, y0, w, nh);
    text(n.text, W / 2, y0 + nh / 2 + 0.5, nfs, n.gold ? C.gold : C.paper, 'center', 'body');
    ctx.restore();
  }
  // back at a checkpoint: the gold "Checkpoint: Class N" line (its own pill: the classes' news lines never replace it)
  const noteBox = wizCpNoteBox(st);
  if (noteBox) {
    const { x0, x1, y0, h: nh, fs: nfs } = noteBox, w = x1 - x0;
    ctx.save(); ctx.globalAlpha = noteBox.a * (G.introT <= 0 && wizUnder(x0, y0, x1, noteBox.y1) ? 0.35 : 1);
    Quill.tag(x0, y0, w, nh);
    text(st.cpNote.text, W / 2, y0 + nh / 2 + 0.5, nfs, C.gold, 'center', 'body');
    ctx.restore();
  }
  if (!end) wizCall(ph, 'hud', st);
  // a player up under the level / room pills or the time pill: draw them again, a little see-through, on top
  for (const p of G.players) {
    if (!p.alive || Cam.sy(p.y) - 8 > 80 || (st.hid && st.hid[p.id])) continue;
    if (Cam.sx(p.x) < 294 || Cam.sx(p.x + p.w) > rightBox[0] - 4 && Cam.sy(p.y) - 8 < rightBox[1] + 4) { ctx.save(); Cam.apply(); ctx.globalAlpha = 0.75; drawPlayer(p); ctx.restore(); }
  }
  wizDrawTalk(st);
  wizDrawHeads(st, rightBox, wizTopBox(st));
  if (st.idle && !st.cut) { ctx.save(); ctx.globalAlpha = 0.85; bigText('Thimblewick sips her tea...', W / 2, H - 40, big ? 26 : 18, '#f6d37a', 1); ctx.restore(); }
}

/* --- sounds --- */
Sfx.extra.wizTalk = function () { for (let k = 0; k < 3; k++) this.tone(520 + Math.random() * 260, 0.05, 'triangle', 0.014, null, k * 0.07); };
Sfx.extra.wizGold = function () { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.05, null, i * 0.06)); };
// an Oops: a sad little fizzle (a wand spluttering)
Sfx.extra.wizBonk = function (p) { this.tone(700 * p, 0.18, 'sawtooth', 0.025, 160 * p); this.tone(220, 0.12, 'square', 0.02, 110, 0.12); };
Sfx.extra.wizPhase = function () { [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.05, null, i * 0.09)); };
Sfx.extra.wizGot = function () { [659, 784, 988, 1319, 1568].forEach((f, i) => this.tone(f, 0.15, 'sine', 0.05, null, i * 0.08)); };
Sfx.extra.wizCheer = function () { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.05, null, i * 0.1)); };
Sfx.extra.wizPop = function () { this.tone(300 + Math.random() * 300, 0.16, 'sine', 0.03, 1000); };
// the school bell: two big bronze clangs
Sfx.extra.wizBell = function () { for (let k = 0; k < 2; k++) { this.tone(660, 0.6, 'sine', 0.05, 640, k * 0.42); this.tone(1320, 0.4, 'triangle', 0.02, 1300, k * 0.42); this.tone(990, 0.5, 'sine', 0.02, null, k * 0.42 + 0.02); } };
Sfx.extra.wizDoor = function () { this.tone(110, 0.3, 'square', 0.04, 70); this.tone(80, 0.25, 'triangle', 0.05, 50, 0.12); };
Sfx.extra.wizWhoosh = function () { this.tone(900, 0.3, 'sawtooth', 0.02, 200); };
Sfx.extra.wizTick = function () { this.tone(1200, 0.03, 'square', 0.03); };
Sfx.extra.wizDing = function () { this.tone(1046, 0.08, 'square', 0.04); this.tone(1568, 0.18, 'triangle', 0.05, null, 0.06); };
// one chime per spell (the same in its class and in the exam)
for (const [k, f] of [['zoom', 880], ['lift', 660], ['brew', 392], ['glow', 1047], ['morph', 740], ['size', 523], ['frost', 1175], ['flame', 330], ['shield', 587], ['door', 494], ['tame', 440]]) {
  Sfx.extra['wizSpell_' + k] = function () { this.tone(f, 0.12, 'triangle', 0.045, f * 1.5); this.tone(f * 2, 0.16, 'sine', 0.025, f * 2.5, 0.06); };
}

/* ===== STUB PHASES =====
   Tiny, trivially winnable stand-ins so the level runs end to end before (or without) the real class files. Each needs
   both players (an idle partner never clears). The real files replace them: WIZ_PHASES.<phase> = { ... }. */
const WIZ_STUBS = {};
// every class's stub: walk right together to the classroom door she floats by; the duel stub: first one there wins
function wizMakeStub(phase) {
  const duel = phase === 'duel';
  return {
    stub: true,
    setup(st) {
      const c = st.hm, ph = st.ph;
      ph.goal = 26 * T; ph.inT = 0; ph.won = -1; ph.t = 0;
      Object.assign(c, { x: 700, y: 260, s: 0.8, face: -1, pose: 'talk' });
    },
    step(st, dt) {
      const ph = st.ph, c = st.hm, ps = G.players;
      if (st.idle) { wizCoast(dt); return; }
      wizPlatform(st, dt);
      c.y = 260 + Math.sin(st.phT * 1.3) * 10;
      if (duel) {
        if (ph.won < 0) {
          const done = ps.filter(p => p.alive && p.x + p.w / 2 >= ph.goal + 60);
          if (done.length) {
            ph.won = done.length === 2 ? (done[0].x >= done[1].x ? done[0].id : done[1].id) : done[0].id;
            const s = wizStats(st); s.wins = [ph.won === 0 ? 1 : 0, ph.won === 1 ? 1 : 0]; s.champ = ph.won;
            wizNews(st, NAMES[ph.won] + ' is Top of the Class!', false, 2.5); wizCelebrate(st, 1.2); Sfx.play('wizCheer');
          }
        } else if ((ph.t += dt) > 1.4) wizPhaseDone(st, { say: NAMES[ph.won] + ' is Top of the Class!' });
        return;
      }
      const inGoal = ps.every(p => p.alive && p.x + p.w / 2 > ph.goal);
      ph.inT = inGoal ? ph.inT + dt : 0;
      if (ph.inT > 0.5) wizPhaseDone(st, {});
    },
    drawBack(st) {
      wizScreen(st, () => WZA.back('mwLawns', 0));
      const x = st.ph.goal + 60, y = wizGroundY(x, 300);
      ctx.fillStyle = WIZC.wood; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; rr(x - 30, y - 90, 60, 90, 26); ctx.fill(); ctx.stroke();
      wizScreen(st, () => text(st.cls.title + ' (coming soon)', W / 2, 110, 20, 'rgba(255,255,255,0.7)', 'center'));
    },
    roles: () => (duel ? ['Race!', 'Race!'] : ['Go!', 'Go!']),
    labels: () => ['cast', 'cast'],
    hudText: () => 'Stub',
    progress(st) { return duel ? null : { n: G.players.filter(p => p.x + p.w / 2 > st.ph.goal).length, of: 2 }; },
    statLine(st) { if (!duel) return ''; const s = st.stats.duel; return s && s.champ != null && s.champ >= 0 ? 'Top of the Class: ' + NAMES[s.champ] : ''; },
  };
}
for (const k of WIZ_ORDER) WIZ_STUBS[k] = wizMakeStub(k);
Object.assign(WIZ_PHASES, WIZ_STUBS);

/* ===== WIZ TEST HOOK (bots: window.__pipbo.MODES.wizschool.test) ===== */
MODES.wizschool.test = {
  WIZ, WIZ_PHASES, WIZ_STUBS, WIZ_ORDER, WIZ_CLASSES,
  index: wizLevelIndex,
  seed(n) { MODES.wizschool.rand = n == null ? Math.random : wizSeeded(n); },
  // start the level at class k (0-11, or a phase key) with fresh state; o: { seed, intro (true keeps the room card up) }.
  // Returns G.mst. (No checkpoint is read here: the level loads at class 1 and skips ahead.)
  jump(k = 0, o = {}) {
    const i = wizLevelIndex();
    if (typeof k === 'string') k = Math.max(0, WIZ_ORDER.indexOf(k));
    if (o.seed != null) this.seed(o.seed);
    const was = MODES.wizschool.cpOn, man = G.manual;
    MODES.wizschool.cpOn = false; G.manual = true;
    try { loadLevel(i); if (k > 0) { G.room = k - 1; nextRoom(); } } finally { MODES.wizschool.cpOn = was; G.manual = man; }
    if (!o.intro) { G.introT = 0; G.mst.arriveT = 0; }
    return G.mst;
  },
  stub: ph => !!(WIZ_PHASES[ph] && WIZ_PHASES[ph].stub),
  st: () => G.mst, ph: () => G.mst.ph, phase: () => G.mst.phase, calm: () => wizCalm(G.mst), pts: () => wizHmPts(G.mst.hm),
  done: o => wizPhaseDone(G.mst, o), ending: () => wizEnding(G.mst),
  bonk: (id, o) => wizBonk(G.mst, G.players[id], o), bump: o => wizTeamOops(G.mst, o),
  cp(on) { MODES.wizschool.cpOn = !!on; }, cpGet: wizCpGet, cpClear: wizCpClear,
};

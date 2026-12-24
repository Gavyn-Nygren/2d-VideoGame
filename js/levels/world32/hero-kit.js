/* Pip & Bo - World 32 Superhero City: shared helpers for the four superhero levels (loads before them). */
'use strict';

/* The only global here is HEROCITY. Pip and Bo are superheroes for a day in a big city: in every level each of them has
   a different power, and the two powers only work together (a speedster pulls the brakes while a strong hero holds up
   the falling beams, a stretchy hero becomes a bridge while a strong hero carries a bus over it...). Each player keeps one power
   for the whole level (Gavyn, Nov 2026: no swaps half way). Every level is a comic page of four panels (comic-book.js, K.book),
   and its pictures sit in a file of their own (subway-art.js, bridge-art.js, rooftop-art.js, punch-art.js).
   THE LOOK (Nov 2026, Gavyn: "straight out of a comic book"): everything in World 32 is drawn like a printed comic: black
   ink outlines, flat colours with inked shade, colour fades printed as dots, yellow
   caption boxes, white speech balloons, hand-lettered sound words, a white paper gutter and a printed finish. The ink,
   dot and lettering helpers are COMIC's (js/levels/world32/comic-kit.js, loads first; copied in here as K.ink, K.box...).
   The players-and-keys and effects helpers are World 31's SHRUNK kit (same names, same arguments: its header is the
   manual for those), so this file loads after js/levels/world31/shrunk-kit.js. World 32 has its own versions of the HUD
   ones (meter, prompter, drawMsg, pop, drawPops): same arguments, comic look. SHRUNK itself and the engine's
   pill / text / bigText / drawPlayer are never changed.
   Nothing here touches the rules of a level and nothing keeps state between levels (state lives in G.mst).
   Usual start of a level file:   (() => { const K = HEROCITY; ... HEROCITY.defs.<mode> = {...}; })();
   and its MODES entry adds   printPage() { K.page(); }   (the printed finish, run by the engine between the scene and the HUD).

   From SHRUNK (see js/levels/world31/shrunk-kit.js): K.FONT, K.lerp, K.smooth, K.hash, K.mmss, K.stubMap, K.BREAK,
     K.quiet, K.key, K.track, K.both, K.idle, K.actLabels, K.hide, K.unhide, K.place, K.part, K.spark, K.confetti, K.dust,
     K.poof, K.hint, K.hintOnce, K.msg, K.star, K.drawParts, K.helpLine, K.hero.
   From COMIC: K.INK, K.PAPER, K.P, K.disp, K.body, K.ink, K.inkRect, K.edge, K.hard, K.dotFade, K.dotFadeX, K.dotScreen,
     K.box, K.word, K.balloon, K.burst, K.sfx, K.focus, K.spikes.
   K.goldHelp(st, text, life)       the gold-help banner (plays cityHelp, counts st.stats.helps).
   Effects (comic versions)
     K.fx(st), K.tickFx(st, dt)      as SHRUNK's, plus the sound words and focus lines below
     K.pop(st, x, y, s, col, size, o) a comic pop word (Bangers capitals, thick ink, hard shadow, tilted). o.from: an object
                                     with x, y (the thief): the words are its speech balloon and follow it.
     K.drawPops(st, cx, cy)          the pops, in screen px
     K.sound(st, x, y, word, o)      a big hand-lettered sound word at world x, y for about 0.8 s (o: c1, c2 colours, size,
                                     rot, life). Placed beside the event, clamped to the screen, kept off the heroes; at
                                     most two on screen; the same word again within 0.4 s is skipped, and so is one for
                                     something off screen (st.cam.x).
     K.focusAt(st, x, y)             focus lines pointing at world x, y for 0.25 s
     K.drawWords(st, cx, cy, heroes) draws the focus lines and the sound words (screen px; heroes: [{x, y}] world feet).
                                     They look for a free place: beside heroes, hints, pops and st.keepOff = [{x, y, w, h}] (middles)
   Superheroes
     K.suit(id, x, y, o)             Pip or Bo in costume, feet at x, y (drawn by hero-suits.js, over the game's own heroes).
                                     o: face, rot, s, sy, sx, vy, stun, alpha (see-through), capeV (how hard the cape
                                     flies: 0 still .. 1 flat out), arms ('up' holding something overhead, 'ready'
                                     braced to catch: elbows out, hands up), hands (gloves on the arm ends), glow (a colour
                                     for a comic power aura), kit (the costume for the power: 'speed' lightning emblem and
                                     goggles, 'strong' gauntlets and a wide belt, 'stretch' a striped rubbery suit, 'web' a
                                     web pattern over the mask and shoulders, 'ghost' a pale hood, 'champ' a champion
                                     belt), vanish (the ghost's vanished look: a dashed ink outline with dots).
     K.JOBKIT[job]                   the kit for a job name ('speedster', 'strong hero', 'stretchy', 'web-slinger', 'ghost')
     K.speedLines(x, y, dir, t, o)   ink streaks (every third one white) behind a fast hero. o: n, len.
     K.comic(x, y, str, s, rot, col) a comic-book burst ("POW!") centred at x, y (COMIC.burst).
   City scenery: HEROCITY.city (city-art.js), inked with INKER (ink-kit.js); every picture is painted once with
     K.put(key, x, y, box, paint, k, sx, sy, rot)   a kept picture of a thing at x, y (box = its reach in px; everything the picture
                                     depends on goes into the key), K.still (a whole sky) and K.tiles (land that repeats).
   HUD (comic: ink on light boxes, no purple)
     K.pills(st)                     the level caption box ("32-3  ROOFTOP CHASE") and the narration caption ("PART 1 OF 4:
                                     AFTER THAT THIEF!", from the stretch's `narr`) top left (the defs set ownPills)
     K.counter(st, tm, n)            the timer / collectable caption box top right; returns its left x
     K.card(x, y, w, h)              a cream paper box with an ink outline and a hard shadow (dials, meters, cards)
     K.follow(st, want)              the camera's x, so that the person beside the computer stays in the picture
     K.lost(st, key, secs)           true when key (how far the pair are) has stayed the same for secs: time to show the hints again
     K.talk(st, at)                  the computer partner's lines as comic balloons, after the prompts
     K.meter, K.drawMsg, K.prompter   as SHRUNK's, comic look: the player card has a header strip in the
                                     player's colour and a tilted portrait panel of the hero; prompts are speech balloons.
     K.portrait(id, x, y, q, kit, tilt)   that portrait panel on its own (a q px yellow box, sunburst, the costumed hero)
     K.page()                        the printed finish and the panel border (from a mode's finish hook)
   Sounds (Sfx.play('cityPop')): cityPop (a collectable), cityHelp, cityCheer, cityWhoosh, cityThud, cityBoing, cityAlarm,
     cityZap, cityPow, cityClang. Levels add their own as Sfx.extra.<mode>Name. */
const HEROCITY = (() => {
  const S = SHRUNK, CK = COMIC, K = { defs: {} };
  for (const k of ['FONT', 'lerp', 'smooth', 'hash', 'mmss', 'stubMap', 'BREAK', 'quiet', 'key', 'track', 'both', 'idle', 'actLabels',
    'hide', 'unhide', 'place', 'part', 'spark', 'confetti', 'dust', 'poof', 'hint', 'hintOnce', 'msg', 'star',
    'drawParts', 'helpLine', 'hero']) K[k] = S[k];
  for (const k of ['INK', 'PAPER', 'P', 'disp', 'body', 'ink', 'inkRect', 'edge', 'hard', 'dotFade', 'dotFadeX', 'dotScreen', 'box', 'word',
    'balloon', 'burst', 'sfx', 'focus', 'spikes']) K[k] = CK[k];
  const TAU = Math.PI * 2, H_ = K.hash, INK = CK.INK, PAPER = CK.PAPER, DISPLAY = CK.DISPLAY;
  // the comic fonts load with the page (index.html); ask for them now so the first World 32 frame has them
  try { document.fonts.load('20px Bangers'); document.fonts.load('700 14px "Comic Neue"'); document.fonts.load('italic 700 14px "Comic Neue"'); } catch (e) { /* the stacks fall back */ }
  // a path already built: ink it (stroke at 2*lw), then fill
  const inkFill = (col, lw = 2.5) => { ctx.strokeStyle = INK; ctx.lineWidth = lw * 2; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.lineJoin = 'miter'; };
  K.inkFill = inkFill;
  // catch-up help is gold and announced, never hidden, and counted for the results card
  K.goldHelp = (st, text, life) => {
    st.msg = { text, col: C.gold, t: 0, life: life || 4.4, gold: true };
    if (st.stats) st.stats.helps = (st.stats.helps || 0) + 1;
    Sfx.play('cityHelp');
  };

  /* ---------- effects: pops, sound words, focus lines ---------- */
  // One printed bit: nothing here is see-through, it gets smaller instead (u: 1 to 0). A puff is a small inked cloud, a spark a
  // stroke of the brush, a ring breaks up as it grows, paper is paper with a dark side.
  const flats = new Map(), flat = c => { let v = flats.get(c); if (!v) { const m = /rgba?\(([^)]+)\)/.exec(c), p = m && m[1].split(',').map(Number); v = p ? '#' + p.slice(0, 3).map(n => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')).join('') : c; flats.set(c, v); } return v; };
  function bit(kind, x, y, r, u, c, rot, vx, vy, i) {
    const col = flat(c);
    if (kind === 'soft' || kind === 'smoke' || kind === 'dust') {
      const s = r * Math.min(1, u * 2.4) / 10; if (s < 0.12) return;
      K.put('bit' + col + i % 3, x, y, [-15, -15, 15, 15], () => {
        // one small cloud: all its lobes in ink, then in shade, then in light (an ink line round every single lobe looks like a pom-pom)
        const L = [[0, 0, 7.2]]; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + i, d = 5.6 + H_(k + i % 3 * 7) * 1.6; L.push([Math.cos(a) * d, Math.sin(a) * d, 4.3 + H_(k * 3 + i % 3) * 1.1]); }
        const blob = (c, g, dx, dy) => { ctx.fillStyle = c; ctx.beginPath(); for (const [a, b, q] of L) { ctx.moveTo(a + dx + q + g, b + dy); ctx.arc(a + dx, b + dy, q + g, 0, TAU); } ctx.fill(); };
        blob(INK, 1.5, 0, 0); blob(INKER.dk(col, 0.3), 0, 0, 0); ctx.save(); ctx.beginPath(); for (const [a, b, q] of L) { ctx.moveTo(a + q, b); ctx.arc(a, b, q, 0, TAU); } ctx.clip(); blob(col, -0.4, -1.7, -2.2); ctx.restore();
        INKER.lines([[2.2, 7.6, 6.6, 6.2, 6.8, 1.6], [-8.2, -2.6, -7.8, -5.8, -4.8, -6.4]], 1.1, { q: true, a: 0, b: 0, wob: 0, col: INKER.dk(col, 0.62) });
      }, 2, s);
      return;
    }
    if (kind === 'flash') { const z = r * 0.9 * Math.min(1, u * 2); ctx.beginPath(); for (let k = 0; k < 18; k++) { const a = k / 18 * TAU + i, d = k % 2 ? z * 0.5 : z * (0.9 + 0.5 * H_(k + i)); ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); inkFill('#fff6dc', 2); return; }
    if (kind === 'ring') { const e = 1 - u * u * u, n = 11; ctx.lineCap = 'round'; for (const [q, w] of [[INK, 5.4 * u + 1], [col, 3 * u]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * TAU + i, l = 0.4 * u; ctx.moveTo(x + Math.cos(a) * r * e, y + Math.sin(a) * r * e); ctx.arc(x, y, r * e, a, a + l); } ctx.stroke(); } ctx.lineCap = 'butt'; return; }
    if (kind === 'spark' || kind === 'drop') { const v = Math.hypot(vx, vy) || 1, l = Math.min(20, 6 + v * 0.04) * Math.min(1, u * 1.8), X = vx / v, Y = vy / v, w = Math.max(0.8, r * 0.75) * Math.min(1, u * 2); for (const [q, k] of [[INK, w + 1.3], [col, w]]) { ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x + X * (k === w ? 0 : 2), y + Y * (k === w ? 0 : 2)); ctx.lineTo(x - X * l * 0.35 - Y * k, y - Y * l * 0.35 + X * k); ctx.lineTo(x - X * l, y - Y * l); ctx.lineTo(x - X * l * 0.35 + Y * k, y - Y * l * 0.35 - X * k); ctx.closePath(); ctx.fill(); } return; }
    const z = Math.min(1, u * 3);
    if (kind === 'conf') { const f = Math.cos(rot * 2.3 + i), w = r * z, hh = r * 0.62 * z * Math.max(0.16, Math.abs(f)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot * 0.6); ctx.fillStyle = INK; ctx.fillRect(-w - 0.9, -hh - 0.9, w * 2 + 1.8, hh * 2 + 1.8); ctx.fillStyle = f < 0 ? INKER.dk(col, 0.35) : col; ctx.fillRect(-w, -hh, w * 2, hh * 2); ctx.restore(); return; }
    if (kind === 'star') { K.star(x, y, r * 1.9 * z, r * 0.8 * z, rot); inkFill(col, 1.2); return; }
    if (kind === 'leaf' || kind === 'shard') { ctx.beginPath(); ctx.ellipse(x, y, r * 1.5 * z, r * 0.6 * z, rot, 0, TAU); inkFill(col, 1); return; }
    if (kind === 'word' || kind === 'note') return;
    circle(x, y, Math.max(0.6, r * 0.8 * z)); inkFill(col, 1);
  }
  // the bits of a level (inside its camera), and the engine's own ones (G.particles: a hero's landing dust, a match's paper)
  K.drawParts = (st, cx = 0) => { const V = Lens.view(); st.parts.forEach((q, i) => { if (q.x > V.x - 40 && q.x < V.x + V.w + 40) bit(q.kind, q.x, q.y, q.size, clamp(q.life / q.max, 0, 1), q.col, q.r, q.vx, q.vy, q.i === undefined ? (q.i = i % 24) : q.i); }); };
  K.motes = () => { G.particles.forEach((q, i) => bit(q.kind || 'dot', q.x, q.y, q.size, clamp(q.life / q.max, 0, 1), q.col || '#ffffff', q.rot || 0, q.vx, q.vy, q.i === undefined ? (q.i = i % 24) : q.i)); };
  K.fx = st => { S.fx(st); st.words = []; st.foc = null; };
  K.tickFx = (st, dt) => {
    S.tickFx(st, dt);
    if (st.words) { for (const w of st.words) w.t += dt; st.words = st.words.filter(w => w.t < w.life); }
    if (st.foc && (st.foc.t += dt) > 0.3) st.foc = null;
  };
  K.pop = (st, x, y, s, col, size, o) => {
    if (o && o.from) st.pops = st.pops.filter(q => q.from !== o.from); // one balloon per speaker
    st.pops.push({ x, y, s, col: col || '#ffffff', size: size || 18, t: 0, from: o && o.from, rot: (H_(st.pops.length + x * 0.01) - 0.5) * 0.14 - 0.03 });
    if (st.pops.length > 10) st.pops.shift();
  };
  const saidNow = st => (st.said && Math.abs(G.clock - st.saidAt) < 0.12 ? st.said : []).map(q => ({ x: q.x + q.w / 2, y: q.y + q.h / 2, w: q.w, h: q.h + 14 })); // where the hints were a moment ago
  K.drawPops = (st, cx = 0, cy = 0) => {
    const big = hudBig(), box = [];
    // a new word on the spot of an older one: the older one goes at once (they used to print on top of each other)
    for (let i = st.pops.length - 1; i >= 0; i--) {
      const q = st.pops[i]; if (q.from || q.t > 1.24) continue;
      const size = q.size * (big ? 1.3 : 1) * 1.35, w = size * 0.5 * String(q.s).length + 14, h = size * 1.3, x = clamp(Lens.sx(q.x - cx), Math.max(120, w / 2 + 18), W - Math.max(120, w / 2 + 18)), y = clamp(Lens.sy(q.y - cy) - q.t * 30, 96, H - 110);
      if (box.some(b => Math.abs(b.x - x) < (b.w + w) / 2 && Math.abs(b.y - y) < (b.h + h) / 2)) q.t = Math.max(q.t, 1.27); else { box.push({ x, y, w, h }); if (q.t > 0.3 && saidNow(st).some(b => Math.abs(b.x - x) < (b.w + w) / 2 - 8 && Math.abs(b.y - y) < (b.h + h) / 2 - 8)) q.t = Math.max(q.t, 1.05); } // (and one that a hint has come to lie on fades away)
    }
    st.popBox = box;
    for (const q of st.pops) {
      const a = clamp((1.3 - q.t) / 0.3, 0, 1), pop = 1 + 0.25 * Math.max(0, 1 - q.t / 0.15);
      if (q.from) {
        // a speech balloon from someone in the scene (the thief), following them
        const fs = big ? 17 : 13, str = String(q.s).toUpperCase();
        ctx.font = CK.body(fs);
        const w = ctx.measureText(str).width + 22, h = fs + 14, hx = Lens.sx(q.from.x - cx), hy = Lens.sy(q.from.y - cy) - (q.from.tall || 108) * Lens.zz;
        const x = clamp(hx - w / 2, 16, W - w - 16), y0 = clamp(hy - h, 90, H - 120); let up = 0;
        for (let k = 0; k < 2; k++) for (const b of saidNow(st)) if (Math.abs(b.x - x - w / 2) < (b.w + w) / 2 + 4 && Math.abs(b.y - 7 - y0 + up - h / 2) < (b.h - 14 + h) / 2 + 4) up = Math.min(y0 - 72, y0 + h - (b.y - b.h / 2) + 6); // (it makes room for the heroes' hints)
        q.up = q.up === undefined ? up : q.up + (up - q.up) * 0.25; const y = y0 - q.up;
        ctx.globalAlpha = a; ctx.save(); ctx.translate(hx, hy); ctx.scale(pop, pop); ctx.translate(-hx, -hy);
        K.balloon(x, y, w, h, hx, { sh: 3 });
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(str, x + w / 2, y + h / 2 + 1);
        ctx.restore(); ctx.globalAlpha = 1;
        continue;
      }
      const size = q.size * (big ? 1.3 : 1) * 1.35, hw = Math.max(120, size * 0.25 * String(q.s).length + 25), x = clamp(Lens.sx(q.x - cx), hw, W - hw), y = clamp(Lens.sy(q.y - cy) - q.t * 30, 96, H - 110);
      ctx.globalAlpha = a;
      ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
      K.word(q.s, 0, 0, size, q.col, { rot: q.rot, lw: size * 0.22, shadow: Math.max(2, size * 0.09) });
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  };
  K.sound = (st, x, y, word, o = {}) => {
    if (!st.words) st.words = [];
    const cx = st.cam ? (st.cam.x !== undefined ? st.cam.x : st.cam) : 0; // skip a word for something off screen
    if (typeof cx === 'number' && (x < cx - 60 || x > cx + W + 60)) return;
    if (st.words.some(w => w.word === word && w.t < 0.4)) return;
    st.words.push({ x, y, word, t: 0, life: o.life || 0.8, size: o.size || 26, rot: o.rot === undefined ? (H_(x * 0.13 + word.length) - 0.5) * 0.3 : o.rot, c1: o.c1 || '#f5cc4a', c2: o.c2 || '#d8362e' });
    while (st.words.length > 2) st.words.shift();
  };
  K.focusAt = (st, x, y) => { st.foc = { x, y, t: 0, seed: Math.floor(x * 7 + y) % 97 }; };
  K.drawWords = (st, cx = 0, cy = 0, heroes = []) => {
    if (st.foc) {
      const u = st.foc.t / 0.25;
      if (u < 1) K.focus(Lens.sx(st.foc.x - cx), Lens.sy(st.foc.y - cy), 220 + u * 60, 40, 0.6 * (1 - u * u), st.foc.seed);
    }
    if (!st.words) return;
    const big = hudBig(), placed = (st.popBox || []).concat(saidNow(st), st.keepOff || []); // (sound words keep clear of the other words, of the hints and of st.keepOff)
    heroes = heroes.map(h => ({ x: Lens.sx(h.x - cx) + cx, y: Lens.sy(h.y - cy) + cy }));
    for (const w of st.words) {
      const size = w.size * (big ? 1.2 : 1), wd = size * 0.62 * w.word.length * 1.25 + 20, ht = size * 1.6;
      const x0 = clamp(Lens.sx(w.x - cx), 24 + wd / 2, W - 24 - wd / 2), y0 = clamp(Lens.sy(w.y - cy), 70 + ht / 2, H - 100 - ht / 2);
      // how much of the heroes and of the words already there it would cover at xx, yy
      const over = (xx, yy) => { let a = 0; const on = (x1, y1, w1, h1, k) => { const p = Math.min(xx + wd / 2, x1 + w1 / 2) - Math.max(xx - wd / 2, x1 - w1 / 2), q = Math.min(yy + ht / 2, y1 + h1 / 2) - Math.max(yy - ht / 2, y1 - h1 / 2); if (p > 0 && q > 0) a += p * q * k; }; for (const h of heroes) on(h.x - cx, h.y - cy - 26, 40, 66, 3); for (const p of placed) on(p.x, p.y, p.w, p.h, 1); return a; };
      // beside the event if there is room, else at the free place nearest to it (and there it stays, unless something comes in its way)
      let x = x0, y = y0;
      if (w.at) { x = clamp(x0 + w.at[0], 24 + wd / 2, W - 24 - wd / 2); y = clamp(y0 + w.at[1], 70 + ht / 2, H - 100 - ht / 2); }
      if (over(x, y) > 0) {
        let best = 1e9;
        for (const dy of [0, -0.6, 0.6, -1.2, 1.2, -1.8, -2.4, 1.8, -3]) for (const dx of [0, 0.5, -0.5, 1, -1]) {
          const X = clamp(x0 + dx * wd, 24 + wd / 2, W - 24 - wd / 2), Y = clamp(y0 + dy * ht, 70 + ht / 2, H - 100 - ht / 2), c = over(X, Y) * 4 + Math.hypot(X - x0, (Y - y0) * 1.6);
          if (c < best) { best = c; x = X; y = Y; }
        }
        w.at = [x - x0, y - y0];
      }
      if (w.now) { w.now[0] += (x - w.now[0]) * 0.3; w.now[1] += (y - w.now[1]) * 0.3; x = w.now[0]; y = w.now[1]; } else w.now = [x, y]; // (it glides there, it doesn't jump)
      placed.push({ x, y, w: wd, h: ht });
      const pin = Math.min(1, w.t / 0.08), sc = pin < 1 ? 0.4 + 0.75 * pin : 1 + 0.15 * Math.max(0, 1 - (w.t - 0.08) / 0.12);
      ctx.globalAlpha = clamp((w.life - w.t) / 0.18, 0, 1);
      K.sfx(x, y, w.word, size, w.rot, w.c1, w.c2, sc);
      ctx.globalAlpha = 1;
    }
  };

  /* ---------- superheroes ---------- */
  // costume colours: Pip wears no blue, Bo no orange or red (the outfit rule); capes stay the family look
  K.JOBKIT = { speedster: 'speed', 'strong hero': 'strong', stretchy: 'stretch', 'web-slinger': 'web', ghost: 'ghost' };
  K.speedLines = (x, y, dir, t, o = {}) => {
    const n = (o.n || 6) + 2, len = (o.len || 60) * 1.3; ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) {
      const u = ((t * 6 + k * 0.37) % 1), yy = y + 2 - k * 4, l = len * (0.5 + 0.5 * H_(k + 3)) * (1 - u * 0.4), x0 = x - dir * (12 + u * 26);
      ctx.strokeStyle = k % 3 === 1 ? '#ffffff' : INK; ctx.lineWidth = k % 3 === 1 ? 3 : 2.2;
      ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 - dir * l, yy); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  };
  K.comic = (x, y, str, s = 1, rot = 0, col = '#f3c64c') => CK.burst(x, y, str, s, rot, col);

  /* ---------- the sky ---------- */
  // (32-4 keeps a still copy of its sky and skyline and draws these moving bits over it)

  /* ---------- the skyline ---------- */
  // one layer of buildings: no transform. par = how fast it scrolls, base = bottom y, pal = [[col, shade, hi]...]
  /* Painted once (Dec 2026): the comic painters draw on the game's `ctx`, so K.onto(c, fn) lends them another canvas.
     K.still(key, paint, k)    a full-screen picture (sky, far town), painted the first time it is seen
     K.tiles(key, scroll, y0, y1, w, n, paint, k)   a strip of land that repeats: n pieces of w px, `scroll` px along. paint(m, x0)
                               draws piece m in its own coordinates (0..w); K.cityLayer(m * w, 0, 1, ..., { loop: n * w / step })
                               repeats without a seam. Under Lens.apply; the next piece is painted ahead in a quiet frame */
  K.onto = (c, fn) => { const keep = ctx; ctx = c; try { fn(); } finally { ctx = keep; } };
  K.still = (key, paint, k = 1.15) => Lens.pic('w32' + key, 0, 0, [0, 0, W, H], c => K.onto(c, paint), k);
  K.tiles = (key, scroll, y0, y1, w, n, paint, k = 1.3) => {
    const V = Lens.view(), i0 = Math.floor((V.x + scroll) / w), i1 = Math.floor((V.x + V.w + scroll) / w), box = [0, y0, w + 0.7, y1], md = i => ((i % n) + n) % n;
    const fn = m => c => K.onto(c, () => paint(m, m * w));
    for (let i = i0; i <= i1; i++) Lens.pic('w32' + key + '|' + md(i), i * w - scroll, 0, box, fn(md(i)), k);
    const nx = 'w32' + key + '|' + md(i1 + 1); if (!Lens._pics.has(nx) && Lens._did !== G.clock) { Lens._did = G.clock; Lens._get(nx, box, fn(md(i1 + 1)), k); }
  };
  // Pip or Bo in costume, bigger than life: K.suit drawn s times as large, feet at x, y (the rules keep the small body)
  K.big = (id, x, y, s, o) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); K.suit(id, 0, 0, o); ctx.restore(); };

  /* ---------- a near building and rooftop props (inside the camera transform) ---------- */

  /* ---------- HUD: caption boxes, balloons, comic buttons (ink on light boxes; no purple) ---------- */
  const capsKeys = () => {
    const out = new Set();
    for (const id of [0, 1]) for (const w of ['act', 'right', 'left', 'up', 'down', 'lr']) { const k = K.key(id, w); if (k && k.toUpperCase() !== k) out.add(k); }
    return [...out];
  };
  // comic lettering is capitals, but the key names stay exactly as K.key gives them
  K.caps = str => {
    str = String(str);
    const keys = capsKeys();
    if (!keys.length) return str.toUpperCase();
    let out = '', i = 0;
    while (i < str.length) {
      const k = keys.find(q => str.startsWith(q, i));
      if (k) { out += k; i += k.length; } else { out += str[i].toUpperCase(); i++; }
    }
    return out;
  };
  const NARR = {};
  K.pillW = () => {
    const big = hudBig(), fs = big ? 22 : 18;
    ctx.font = K.disp(fs);
    return ctx.measureText(levelCode(G.levelIndex) + '  ' + G.level.def.name.toUpperCase()).width + 28;
  };
  K.pills = st => {
    const L = G.level, big = hudBig(), fs = big ? 22 : 18, h = big ? 36 : 30, w = K.pillW();
    K.box(14, 10, w, h, '#f5cc4a', { sh: 4 });
    K.word(levelCode(G.levelIndex) + '  ' + L.def.name, 28, 10 + h / 2 + 1.5, fs, INK, { align: 'left', lw: 0 });
    if (L.def.rooms && L.def.roomCount && !(st && st.narrT > 5)) {
      const nf = big ? 17 : 13, nh = big ? 30 : 26, y = 10 + h + 8;
      const line = 'PART ' + (L.def.roomIndex + 1) + ' OF ' + L.def.roomCount + ':  ' + (L.def.narr || NARR[L.def.title] || String(L.def.title).toUpperCase() + '!');
      ctx.font = CK.body(nf, true);
      const nw = Math.max(ctx.measureText(line).width + 34, w + 40);
      K.box(14, y, nw, nh, '#fbeab0', { sh: 4 });
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(line, 28, y + nh / 2 + 1);
      return y + nh;
    }
    return 10 + h;
  };
  // o.icon(x, y, s): a small picture before the count
  K.counter = (st, tm, n, o = {}) => {
    const big = hudBig(), fs = big ? 20 : 15, h = big ? 38 : 30, ic = o.icon ? fs * 1.75 : 0;
    ctx.font = CK.body(fs);
    const w = ctx.measureText(tm).width + ctx.measureText(n).width + fs + 34 + ic, x0 = W - Math.max(14, HUD.right) - w, cy = 10 + h / 2 + 1;
    K.box(x0, 10, w, h, '#f5cc4a', { sh: 4 });
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left'; ctx.fillStyle = st.waiting ? '#6a6070' : INK; ctx.fillText(tm, x0 + 15, cy);
    ctx.textAlign = 'right'; ctx.fillStyle = INK; ctx.fillText(n, x0 + w - 15, cy);
    if (ic) o.icon(x0 + w - 15 - ctx.measureText(n).width - ic * 0.6, cy - 1, fs / 24);
    return x0;
  };
  K.card = (x, y, w, h, fill = PAPER) => K.box(x, y, w, h, fill, { sh: 4, r: 3 });
  K.PCOL = ['#e07a4a', '#6a9cc8']; K.PLATE = ['#c4583a', '#40658f']; // Pip's and Bo's colours as this world prints them: for words, for name plates
  K.portrait = (id, x, y, q, kit, tilt) => {
    ctx.save(); ctx.translate(x + q / 2, y + q / 2); ctx.rotate(tilt);
    ctx.fillStyle = INK; ctx.fillRect(-q / 2 + 4, -q / 2 + 4, q, q);
    ctx.fillStyle = '#f5cc4a'; ctx.fillRect(-q / 2, -q / 2, q, q);
    ctx.save(); ctx.beginPath(); ctx.rect(-q / 2, -q / 2, q, q); ctx.clip();
    ctx.fillStyle = id === 0 ? '#e8913c' : '#7fb8cf'; ctx.beginPath();
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + 0.2; ctx.moveTo(0, 6); ctx.lineTo(Math.cos(a - 0.1) * 80, 6 + Math.sin(a - 0.1) * 80); ctx.lineTo(Math.cos(a + 0.1) * 80, 6 + Math.sin(a + 0.1) * 80); }
    ctx.fill();
    K.suit(id, 0, q * 0.62, { s: q / 33, face: id === 0 ? 1 : -1, capeV: 0.4, kit, who: 'P', pose: kit === 'champ' ? 'none' : undefined });
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-q / 2, -q / 2, q, q);
    ctx.restore();
  };
  // a small name plate in the hero's corner: portrait, name and power (Dec 2026: the buttons show over the heroes when they matter)
  K.badge = (id, job, o = {}) => {
    const z = hudBig() ? 1.35 : 1, q = 44 * z, h = 26 * z, s = (NAMES[id] + ' · ' + job).toUpperCase(); let fs = 14 * z; ctx.font = K.disp(fs);
    const w = ctx.measureText(s).width + q + 24 * z, y = H - h - 18, x = id ? W - 18 - w : 18;
    K.box(x, y, w, h, K.PLATE[id], { r: 3, sh: 4 }); K.word(s, id ? x + 12 * z : x + q + 10 * z, y + h / 2 + 1, fs, '#ffffff', { align: 'left', lw: 3.5 });
    if (o.meter !== undefined) { K.box(x + (id ? 0 : q * 0.6), y - 13 * z, w - q * 0.6, 11 * z, PAPER, { r: 3, sh: 2, lw: 2 }); K.meter(x + (id ? 3 : q * 0.6 + 3) + 1, y - 11 * z, w - q * 0.6 - 8, 7 * z, o.meter, o.col || '#2f8a80'); }
    K.portrait(id, id ? x + w - q + 4 : x - 4, y + h - q + 4, q, o.kit || K.JOBKIT[job] || null, id ? 0.06 : -0.06);
    return { x, y, w, h };
  };
  // something is coming from outside the picture: a small burst at the edge, in the colour of the hero it concerns
  K.callout = (x, y, str, id, t) => { const r = 1 + 0.16 * Math.sin(t * 16); K.put('call' + str + id, x, y, [-26, -24, 26, 24], () => { ctx.beginPath(); for (let k = 0; k < 18; k++) { const a = k / 18 * TAU, q = k % 2 ? 13 : 18 + K.hash(k + id) * 4; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke(); ctx.lineJoin = 'miter'; ctx.fillStyle = K.PCOL[id]; ctx.fill(); K.word(str, 0, 1, 21, '#fff8e4', { lw: 4 }); }, 1.6, r); };
  K.meter = (x, y, w, h, frac, col, mark) => {
    ctx.fillStyle = '#ffffff'; rr(x, y, w, h, 3); ctx.fill();
    const fw = Math.max(h, w * clamp(frac, 0, 1));
    if (frac > 0) { ctx.fillStyle = col && col !== '#ffffff' ? col : '#3d86e8'; rr(x, y, fw, h, 3); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; rr(x, y, w, h, 3); ctx.stroke();
    if (mark !== undefined) { ctx.fillStyle = '#c8322e'; ctx.fillRect(x + w * clamp(mark, 0, 1) - 1.5, y - 3, 3, h + 6); }
  };
  // the message line (gold help, taking a break): a caption box top middle when it fits, else under the captions
  K.drawMsg = (st, m, rightX = W - 14) => {
    if (!m) return;
    const big = hudBig();
    let fs = big ? 19 : 14;
    const h = big ? 34 : 28, str = K.caps(m.gold ? '★ ' + m.text : m.text);
    const left = 14 + K.pillW() + 10, right = rightX - 10;
    ctx.font = CK.body(fs);
    let w = ctx.measureText(str).width + 30, cx = W / 2 + 40, y = 10;
    if (isVersus()) { cx = W / 2; y = big ? 122 : 88; while (w > 420 * (big ? 1.4 : 1) && fs > 12) { fs--; ctx.font = CK.body(fs); w = ctx.measureText(str).width + 30; } } // (under the score and the clock)
    else if (w <= right - left) cx = clamp(cx, left + w / 2, right - w / 2);
    else {
      cx = W / 2; y = G.level.def.rooms ? (big ? 104 : 86) : (big ? 56 : 48);
      while (w > W - 40 && fs > 11) { fs--; ctx.font = CK.body(fs); w = ctx.measureText(str).width + 30; }
    }
    const fold = clamp((m.life - m.t) / 0.22, 0, 1); if (fold <= 0) return; ctx.save(); ctx.translate(0, y); ctx.scale(1, fold); ctx.translate(0, -y); // (it folds shut: a see-through box would show the ink behind it)
    K.box(cx - w / 2, y, w, h, m.gold ? '#f5cc4a' : '#fbeab0', { sh: 4 });
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(str, cx, y + h / 2 + 1);
    ctx.restore();
  };
  // nobody has got any further for a while (key = how far they are): the hints a player no longer needs come back
  // somebody who plays with the computer always sees their own hero, however far the two are apart
  K.follow = (st, want) => { const on = st.run.filter(r => !K.quiet(r.id)); return on.length === 1 ? clamp(want, on[0].x - W + 170, on[0].x - 110) : want; };
  K.lost = (st, key, secs = 6) => { const l = st.lost || (st.lost = { key, t: G.time }); if (l.key !== key || G.time < l.t) { l.key = key; l.t = G.time; } return G.time - l.t > secs; };
  // prompts over the players: say(id, str, x, y, col, pulse, tx) with screen px; white speech balloons with a tail pointing at
  // the hero (a hint balloon has a thin inner line in the player's colour). The placement is SHRUNK's: no overlaps, on screen.
  let lastBalloon = null; // (K.talk draws with it)
  K.prompter = st => {
    const big = hudBig(), z = big ? 1.35 : 1, fs = 13.5 * z, yMin = big ? 100 : 84, yMax = H - Math.round(58 * z) - 26;
    const placed = st.said = []; st.saidAt = G.clock;
    const place = (w, h, x0, y0) => {
      const x = clamp(x0 - w / 2, 16, W - w - 16), up = y0 - h - 10 < yMin - 14;   // (no room over a hero who is at the top of the picture: under them, with the tail upwards)
      let y = clamp(up ? y0 + 62 * Lens.zz + 18 : y0 - h - 10, yMin, yMax - h);
      for (const q of placed) if (Math.abs(q.y - y) < h + 14 && x < q.x + q.w && x + w > q.x) y = clamp(up ? q.y + h + 16 : q.y - h - 16, yMin, yMax - h);
      placed.push({ x, y, w, h });
      return { x, y, up };
    };
    // a printed key: white, inked, with a hard shadow
    const btn = (lab, x, y, w, S) => {
      ctx.save(); ctx.translate(x + 1, y - S / 2); w -= 2;
      ctx.fillStyle = INK; rr(1.6, 2.4, w, S, S * 0.24); ctx.fill();
      ctx.fillStyle = '#f5cc4a'; rr(0, 0, w, S, S * 0.24); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = `700 ${Math.round(S * 0.66)}px "Atkinson Hyperlegible", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(lab, w / 2, S / 2 + 1);
      ctx.restore();
    };
    const balloon = (id, str, x, y, edge, sc, tx = x) => {
      const l = btnLine(id, str, fs, { font: CK.body(fs), caps: true, cap: 1.42, btn }), w = l.w + 26 * z, h = fs + 16 * z, o = place(w, h, x, y);
      ctx.save(); ctx.translate(o.x + w / 2, o.y + h / 2); ctx.scale(sc, sc); ctx.translate(-(o.x + w / 2), -(o.y + h / 2));
      K.balloon(o.x, o.y, w, h, tx, { edge, lw: 4.5, up: o.up });
      l.draw(o.x + 13 * z, o.y + h / 2 + 1, INK);
      ctx.restore();
    };
    lastBalloon = balloon;
    return {
      // (tx: where the hero is, when the balloon stands beside them)
      say(id, str, x, y, col, pulse, tx) {
        const hn = st.hints[id];
        if (hn) { ctx.globalAlpha = clamp((hn.life - hn.t) / 0.3, 0, 1); balloon(id, hn.text, x, y, K.PCOL[id], 1, tx); ctx.globalAlpha = 1; return; }
        if (K.quiet(id) || !str) return;
        balloon(id, str, x, y, null, pulse ? 1 + 0.06 * Math.sin(G.clock * 14) : 1, tx);
      },
    };
  };
  // what the computer partner says (cpuSay), in a balloon like the prompts and clear of them; at(r) = [x, y] on the screen over that hero.
  // Called after the prompts (the brains hide the engine's own bubble: it had another look, slid under the frame and lay across the person's hint)
  K.talk = (st, at) => {
    for (const id of [0, 1]) { const b = CPU.bubbles[id]; if (!K.quiet(id) || !b || b.t <= 0 || !lastBalloon || Math.abs(G.clock - st.saidAt) > 0.001) continue; const [x, y] = at(st.run[id]); ctx.globalAlpha = clamp(Math.min(b.t / 0.3, (b.max - b.t) / 0.15), 0, 1); lastBalloon(id, b.text, clamp(x, 70, W - 70), y, K.PCOL[id], 1, x); ctx.globalAlpha = 1; }
  };
  // the printed finish and the panel border: lighter on phones (no off-register copy)
  // (always light: the off-register copy of the whole canvas cost about 50x the rest of the frame on a slow CPU)
  K.page = () => CK.finish({ light: true });

  /* ---------- shared sounds ---------- */
  Sfx.extra.cityPop = function (p) { p = p || 1; this.tone(990 * p, 0.05, 'triangle', 0.035, 1480 * p); this.tone(1480 * p, 0.08, 'sine', 0.025, null, 0.04); };
  Sfx.extra.cityHelp = function () { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.05, null, i * 0.07)); };
  Sfx.extra.cityCheer = function () { [392, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'square', 0.03, null, i * 0.08)); };
  Sfx.extra.cityWhoosh = function (p) { p = p || 1; this.tone(260 * p, 0.18, 'sawtooth', 0.016, 1000 * p); };
  Sfx.extra.cityThud = function () { this.tone(110, 0.14, 'sine', 0.07, 55); this.tone(240, 0.05, 'triangle', 0.02, 160, 0.01); };
  Sfx.extra.cityBoing = function (p) { p = p || 1; this.tone(150 * p, 0.3, 'sine', 0.06, 480 * p); };
  Sfx.extra.cityAlarm = function () { [880, 660, 880, 660].forEach((f, i) => this.tone(f, 0.1, 'square', 0.03, null, i * 0.11)); };
  Sfx.extra.cityZap = function () { this.tone(1600, 0.08, 'sawtooth', 0.02, 400); };
  Sfx.extra.cityPow = function (p) { p = p || 1; this.tone(180 * p, 0.1, 'square', 0.05, 70 * p); this.tone(900 * p, 0.05, 'triangle', 0.03, 300 * p); };
  Sfx.extra.cityClang = function () { this.tone(620, 0.25, 'square', 0.03, 560); this.tone(930, 0.3, 'triangle', 0.03, 880, 0.01); this.tone(90, 0.2, 'sine', 0.05, 50); };
  return K;
})();

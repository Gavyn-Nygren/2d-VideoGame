/* Pip & Bo - World 39 Crystal Caverns: shared helpers for the four cave levels (loads before them). */
'use strict';

/* The only global here is CAVE. One trip underground in four parts (Gavyn's order): down the old mine lift of Glimmer
   Gulch, up the angry crystal golem that guards the Crystal Cavern, away from the cave worm that bit it, and a gem dig
   that the grateful golem sets up as a thank-you. The look changes with depth so the four levels do not look alike:
   timber and rusty iron at the top of the mine, then wet grey limestone, then the Crystal Cavern itself, full of big
   angled crystals that glow from inside (teal, gold, rose, ice white and green). Dark, but always lit by the crystals.
   Purple is only a rare amethyst accent, never the main crystal colour and never in the HUD.
   Not a toddler world (Gavyn): the lift really drops, the golem is huge and angry, the worm has rings of crystal teeth.
   Nobody gets hurt on screen: a failure is a lurch, a tumble into the glow-mushrooms, a gulp-and-spit-out, a restart.
   The players-and-keys, effects and HUD helpers are World 31's SHRUNK kit (same names, same arguments: its header is
   the manual), so this file loads after js/levels/world31/shrunk-kit.js. K.prompter is redrawn here in
   the charcoal of the menus (no indigo). Nothing here keeps state between levels (state lives in G.mst).
   Usual start of a level file:   (() => { const K = CAVE; ... CAVE.defs.<mode> = {...}; })();

   From SHRUNK: K.FONT, K.lerp, K.smooth, K.hash, K.mmss, K.stubMap, K.BREAK, K.quiet, K.key, K.track, K.both, K.idle,
     K.actLabels, K.hide, K.unhide, K.place, K.fx, K.pop, K.part, K.spark, K.confetti, K.dust, K.poof, K.hint,
     K.hintOnce, K.msg, K.tickFx, K.star, K.drawParts, K.drawPops, K.chip, K.meter, K.medal, K.helpLine, K.drawMsg,
     K.hero.
   Own helpers
     K.goldHelp(st, text, life)          the gold-help banner (plays caveHelp, counts st.stats.helps).
     K.bubble(p)                         where the computer's speech bubble goes: never across the person's button tag.
     K.prompter(st)                      prompts over the players: P.say(id, str, x, y, col, pulse) (charcoal pills).
     K.ofx(st, id)                       the per-player outfit state the cave outfits read: { soot, crook, dust, slime,
                                         dirt, sack, hatDown, crown, glow } (all 0..1 or seconds). Levels write it.
   What is drawn (rock, crystals, mushrooms, the golem, the worm) is CAVE.art: cave-art.js and cave-giants.js.
   Sounds (Sfx.play('caveGem')): caveGem (pitch p), caveHelp (K.goldHelp),
     caveCrystalRing, caveSting (stretch clear), caveGolemGroan, caveGolemSigh, caveWormRoarFar, caveWormRoarNear,
     caveThud, caveBoing, caveCheer. Levels add their own as Sfx.extra.<mode>Name.
   Music and ambience: this file adds its songs to SONGS (cavedeep, the 39-2 arrangements cavegolem0-3, cavechase and
     its key steps cavechase1-3 and cavechaseLow, cavedig and cavedigFast), its ambience to AMBIENCE (caveShaft,
     caveCavern, caveRumble, caveChamber) and MUSIC_BY_WORLD[38] = 'cavedeep', so js/music-tracks.js is left alone.
   Outfits: this file defines the four outfits (cavelift, cavegolem, caveworm, gemrush) and their parts (cv*).
   Colours: K.COL = { rock, rockDark, rockHi, wet, timber, timberDark, iron, soil, soilDark, soilHi, moss, ink, brass },
     K.GLOW = { teal, gold, rose, ice, green, amber, amethyst }. Gold (C.gold) is kept for help and "press now". */
const CAVE = (() => {
  const S = SHRUNK, K = { defs: {} };
  for (const k of ['FONT', 'lerp', 'smooth', 'hash', 'mmss', 'stubMap', 'BREAK', 'quiet', 'key', 'track', 'both', 'idle', 'actLabels',
    'hide', 'unhide', 'place', 'fx', 'pop', 'part', 'spark', 'confetti', 'dust', 'poof', 'hint', 'hintOnce', 'msg', 'tickFx', 'star',
    'drawParts', 'drawPops', 'chip', 'meter', 'medal', 'helpLine', 'drawMsg', 'hero']) K[k] = S[k];
  const FONT = K.FONT;
  const COL = K.COL = {
    rock: '#5a6472', rockDark: '#363d48', rockHi: '#7d8896', wet: '#4a5a66', timber: '#8a5e36', timberDark: '#553818', iron: '#6a5a50',
    soil: '#7a5638', soilDark: '#523824', soilHi: '#9a7250', moss: '#4f9a5a', ink: '#1c1a36', brass: '#d8a84a',
  };
  const GLOW = K.GLOW = { teal: '#4fe8d6', gold: '#ffd25a', rose: '#ff8fb4', ice: '#dff6ff', green: '#86ec7a', amber: '#ffb35a', amethyst: '#c49cff' };
  const CHAR = 'rgba(23,25,29,';
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
  K.rgba = rgba;

  K.goldHelp = (st, text, life) => {
    st.msg = { text, col: C.gold, t: 0, life: life || 4.4, gold: true };
    if (st.stats) st.stats.helps = (st.stats.helps || 0) + 1;
    Sfx.play('caveHelp');
  };

  // where the computer's speech bubble goes (bubblePos of the brains): over its head, but above the button tag of a person who
  // stands beside it, never across it. Under its feet where there is no room above. (These levels keep the heroes in screen px.)
  const rise = [0, 0]; K.bubble = p => {
    const b = CPU.bubbles[p.id], big = hudBig(), h = big ? 30 : 22, x = p.x + p.w / 2, w = ((b && b.text.length) || 0) * (big ? 9.6 : 6.6) + 24, X = clamp(x, w / 2 + 4, W - w / 2 - 4); let up = 0;
    for (const t of HUD.tags) if (t.id !== p.id && Math.abs(t.x - X) < (t.w + w) / 2 + 4 && t.y1 + 9 > p.y - 24 - h - up && t.y0 < p.y - 14) up = Math.max(up, p.y - 14 - t.y0);
    rise[p.id] = up > rise[p.id] || !b || b.up < 0.05 ? up : Math.max(up, rise[p.id] - 2.5); const y = p.y - rise[p.id]; K.said = { id: p.id, x0: X - w / 2, x1: X + w / 2, y0: y - 22 - h, y1: y - 22, at: G.clock };
    return y - 22 - h < 6 ? { x, y: p.y, under: true } : { x, y };
  };

  /* ---------- HUD in charcoal ---------- */
  K.prompter = st => {
    const big = hudBig(), z = big ? 1.35 : 1, fs = 14 * z, yMin = big ? 100 : 84, yMax = H - Math.round(58 * z) - 18;
    const placed = [];
    const place = (w, h, x0, y0) => {
      const x = clamp(x0 - w / 2, 4, W - w - 4);
      let y = clamp(y0 - h, yMin, yMax - h);
      for (const q of placed) if (Math.abs(q.y - y) < h + 4 && x < q.x + q.w && x + w > q.x) y = clamp(q.y - h - 6, yMin, yMax - h);
      placed.push({ x, y, w });
      return { x, y };
    };
    return {
      say(id, str, x, y, col, pulse) {
        const hn = st.hints[id];
        if (hn) {
          ctx.font = FONT(fs);
          const w = ctx.measureText(hn.text).width + 22 * z, h = fs + 14 * z, o = place(w, h, x, y);
          ctx.globalAlpha = clamp((hn.life - hn.t) / 0.3, 0, 1);
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = PCOL[id]; ctx.lineWidth = 2.5;
          rr(o.x, o.y, w, h, h / 2); ctx.fill(); ctx.stroke();
          text(hn.text, o.x + w / 2, o.y + h / 2 + 0.5, fs, C.ink, 'center', 'body');
          ctx.globalAlpha = 1;
          return;
        }
        if (K.quiet(id) || !str) return;
        col = col || C.gold;
        ctx.font = FONT(fs);
        const w = ctx.measureText(str).width + 20 * z, h = fs + 12 * z, o = place(w, h, x, y);
        const sc = pulse ? 1 + 0.06 * Math.sin(G.clock * 14) : 1;
        ctx.save(); ctx.translate(o.x + w / 2, o.y + h / 2); ctx.scale(sc, sc);
        ctx.fillStyle = CHAR + '0.9)'; rr(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2; rr(-w / 2, -h / 2, w, h, h / 2); ctx.stroke();
        text(str, 0, 0.5, fs, col, 'center', 'body');
        ctx.restore();
      },
    };
  };

  /* ---------- per-player outfit state (soot, a crooked hat, slime...) ---------- */
  const OFX0 = { soot: 0, crook: 0, dust: 0, slime: 0, dirt: 0, sack: 0, hatDown: 0, crown: 0, glow: 1 };
  // the action key: a press counts at once, and whoever keeps it held down goes on hitting (or pulling) about twice a second
  K.press = (st, id) => { const p = G.players[id], a = st.ah || (st.ah = [-9, -9]); if (!p.pendingAct && !(p.input.act && st.clock - a[id] > 0.45)) return false; a[id] = st.clock; return true; };
  K.ofx = (st, id) => { if (!st.ofx) st.ofx = [Object.assign({}, OFX0), Object.assign({}, OFX0)]; return st.ofx[id]; };
  K.tickOfx = (st, dt) => { if (!st.ofx) return; for (const o of st.ofx) { o.crook = Math.max(0, o.crook - dt); o.dust = Math.max(0, o.dust - dt); o.slime = Math.max(0, o.slime - dt); o.hatDown = Math.max(0, o.hatDown - dt); } };
  // what an outfit part reads (null in the menus and previews: clean outfits)
  const ofxNow = id => {
    if (typeof G === 'undefined' || !G.mst || !G.mst.ofx || !G.level || !G.level.def || !/^(cavelift|cavegolem|caveworm|gemrush)$/.test(G.level.def.mode || '')) return OFX0;
    return G.mst.ofx[id] || OFX0;
  };

  /* ---------- outfit parts and the four outfits ----------
     Pip still reads as orange and Bo as blue: no blue or navy on Pip, no orange or red on Bo. Pip's sprout and Bo's
     ears stay visible, and they never wear the same hat. Each part reads ofxNow(c.id) for its messy state. */
  const INK = OF_INK;
  // soot (39-1) and dirt (39-4) smudges on the body: a few dark blotches that grow with the amount
  const smudge = (c, amt, col) => {
    if (amt <= 0.02) return;
    const g = c.g; g.save(); ofBodyClip(g);
    g.fillStyle = col;
    const spots = [[-6, -10, 3.4], [5, -6, 3], [-2, -3, 2.6], [7, -13, 2.2], [-8, -4, 2.4], [2, -11, 2]];
    const n = Math.ceil(clamp(amt, 0, 1) * spots.length);
    for (let k = 0; k < n; k++) { const [x, y, r] = spots[k]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0.4, 0, Math.PI * 2); g.fill(); }
    g.restore();
  };
  // a hat drawn tilted a little when crooked (seconds left in fx.crook) and pushed down over the eyes (fx.hatDown)
  const hatTilt = (c, fx, fn) => {
    const g = c.g, cr = fx.crook > 0 ? Math.min(1, fx.crook) * 0.32 * (c.id ? -1 : 1) : 0, dn = fx.hatDown > 0 ? 5 : 0;
    g.save(); g.translate(0, -24 + dn); g.rotate(cr); g.translate(0, 24); fn(); g.restore();
  };
  defineOutfitPart('cvSoot', { layer: 'body', draw(c) { const fx = ofxNow(c.id); smudge(c, fx.soot, 'rgba(40,34,30,0.42)'); } });
  defineOutfitPart('cvDirt', { layer: 'body', draw(c) { const fx = ofxNow(c.id); smudge(c, fx.dirt, 'rgba(96,64,36,0.5)'); } });
  defineOutfitPart('cvMinerHat', { layer: 'head', lift: 7, draw(c) {
    // Pip: a dented yellow miner's hard hat with a round brass lamp at the front (lit), the sprout through a hole
    const g = c.g, fx = ofxNow(c.id), f = c.face >= 0 ? 1 : -1;
    hatTilt(c, fx, () => {
      ofRR(g, -13, -25.8, 26, 3.4, 1.7); ofFillStroke(g, '#ffcf3a', INK, 1.3);
      g.beginPath(); g.moveTo(-9.6, -24.6); g.bezierCurveTo(-10, -35.5, 9.8, -35.5, 9.6, -24.6); g.closePath(); ofFillStroke(g, '#ffcf3a', INK, 1.4);
      // the dent and the hole for the sprout
      g.strokeStyle = 'rgba(120,80,10,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -31); g.quadraticCurveTo(-4, -29, -6.5, -27.5); g.stroke();
      g.fillStyle = '#3a2a10'; g.beginPath(); g.ellipse(0, -33, 1.8, 0.8, 0, 0, Math.PI * 2); g.fill();
      // the brass lamp and its warm light
      const lx = f * 6.5;
      const lg = g.createRadialGradient(lx + f * 4, -28.5, 0.5, lx + f * 4, -28.5, 9); lg.addColorStop(0, 'rgba(255,230,150,0.7)'); lg.addColorStop(1, 'rgba(255,230,150,0)');
      g.fillStyle = lg; g.fillRect(lx + f * 4 - 9, -37.5, 18, 18);
      ofCircle(g, lx, -28.6, 3.2); ofFillStroke(g, COL.brass, INK, 1.1);
      ofCircle(g, lx + f * 0.6, -28.6, 2); g.fillStyle = '#fff2b8'; g.fill();
    });
  } });
  defineOutfitPart('cvBraces', { layer: 'body', draw(c) {
    const g = c.g; g.save(); ofBodyClip(g);
    g.fillStyle = '#7a4a22'; g.fillRect(-7, -11, 2.6, 11); g.fillRect(4.4, -11, 2.6, 11);
    g.fillStyle = '#d8a84a'; ofCircle(g, -5.7, -10, 0.9); g.fill(); ofCircle(g, 5.7, -10, 0.9); g.fill();
    g.restore();
  } });
  defineOutfitPart('cvTinyCap', { layer: 'head', lift: 0, draw(c) {
    // Bo: a grey flat cap worn between the ears
    const g = c.g, fx = ofxNow(c.id), f = c.face >= 0 ? 1 : -1;
    hatTilt(c, fx, () => {
      g.beginPath(); g.moveTo(-f * 5.6, -24.2); g.quadraticCurveTo(-f * 6.4, -30.4, f * 1, -30.2); g.quadraticCurveTo(f * 7, -29.6, f * 9.4, -25); g.quadraticCurveTo(f * 4, -23.4, -f * 5.6, -24.2); g.closePath(); ofFillStroke(g, '#8f969e', INK, 1.3);
      g.strokeStyle = 'rgba(28,26,54,0.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-f * 4, -24.8); g.quadraticCurveTo(f * 2, -27.4, f * 7.6, -25.4); g.stroke();
      g.fillStyle = INK; ofCircle(g, -f * 0.6, -29.8, 0.8); g.fill();
    });
  } });
  defineOutfitPart('cvLantern', { layer: 'body', draw(c) {
    // a small candle lantern clipped to the belt, on the side away from the way Bo faces
    const g = c.g, b = c.face >= 0 ? -1 : 1, sw = Math.sin(c.t * 6) * 0.15;
    g.save(); g.translate(b * 8.5, -6); g.rotate(sw);
    g.strokeStyle = INK; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -2); g.lineTo(0, 0); g.stroke();
    const lg = g.createRadialGradient(0, 3.5, 0.5, 0, 3.5, 7); lg.addColorStop(0, 'rgba(255,220,140,0.6)'); lg.addColorStop(1, 'rgba(255,220,140,0)');
    g.fillStyle = lg; g.fillRect(-7, -3, 14, 14);
    ofRR(g, -2.6, 0, 5.2, 7, 1.2); ofFillStroke(g, 'rgba(255,236,170,0.85)', '#3a3a3a', 1);
    g.fillStyle = '#ffb84a'; ofCircle(g, 0, 3.6, 1.1); g.fill();
    g.restore();
  } });
  defineOutfitPart('cvGloves', { layer: 'front', draw(c, o) {
    // thick work gloves (or one glove): small mitts at the body's sides
    const g = c.g, col = o.col || '#f2e6c8';
    for (const sd of o.one ? [c.face >= 0 ? 1 : -1] : [-1, 1]) { g.beginPath(); g.ellipse(sd * 11.4, -7.6, 3, 3.6, 0, 0, Math.PI * 2); ofFillStroke(g, col, INK, 1); }
  } });
  // 39-2: the climbers
  defineOutfitPart('cvClimbHelmet', { layer: 'head', lift: 6, draw(c) {
    const g = c.g, fx = ofxNow(c.id);
    hatTilt(c, fx, () => {
      g.beginPath(); g.moveTo(-11.5, -22); g.bezierCurveTo(-12.5, -35, 12.5, -35, 11.5, -22); g.lineTo(8.6, -22); g.bezierCurveTo(8.6, -25, -8.6, -25, -8.6, -22); g.closePath(); ofFillStroke(g, '#3faa55', INK, 1.4);
      g.fillStyle = 'rgba(0,0,0,0.28)'; for (const vx of [-5, 5]) { ofRR(g, vx - 1.1, -31, 2.2, 4, 1.1); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-5, -29.5, 2.6, 1.4, -0.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-9, -22); g.lineTo(-10, -14); g.moveTo(9, -22); g.lineTo(10, -14); g.stroke();
    });
  } });
  defineOutfitPart('cvRopeCoil', { layer: 'body', draw(c) {
    // a coil of yellow rope slung over one shoulder, across the body
    const g = c.g; g.save(); ofBodyClip(g);
    g.strokeStyle = '#e8c23a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-11, -15); g.lineTo(11, -2); g.stroke();
    g.strokeStyle = '#a8861a'; g.lineWidth = 0.7; for (let k = 0; k < 6; k++) { const u = k / 5; g.beginPath(); g.moveTo(-11 + 22 * u - 1, -15 + 13 * u - 1); g.lineTo(-11 + 22 * u + 1, -15 + 13 * u + 1); g.stroke(); }
    g.restore();
    const b = c.face >= 0 ? -1 : 1;
    g.strokeStyle = '#e8c23a'; g.lineWidth = 2; g.beginPath(); g.ellipse(b * 10, -8, 3.4, 4.4, 0, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#a8861a'; g.lineWidth = 0.8; g.stroke();
  } });
  defineOutfitPart('cvChalk', { layer: 'front', draw(c) {
    const g = c.g;
    for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 11.2, -7.4, 2.8, 3.2, 0, 0, Math.PI * 2); ofFillStroke(g, '#fbfbf4', 'rgba(28,26,54,0.6)', 0.9); g.fillStyle = 'rgba(255,255,255,0.7)'; ofCircle(g, sd * 12.6, -4, 1.1); g.fill(); }
  } });
  defineOutfitPart('cvBandCrystal', { layer: 'head', lift: 0, draw(c) {
    // Bo: a white headband with a glow crystal tied on at the front, between the ears (teal light)
    const g = c.g; g.save(); ofBodyClip(g); g.fillStyle = '#f6f6f0'; g.fillRect(-12, -24.4, 24, 3.4); g.restore();
    g.strokeStyle = 'rgba(28,26,54,0.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-10.6, -21); g.lineTo(10.6, -21); g.stroke();
    const lx = c.look * 0.5, lg = g.createRadialGradient(lx, -27, 0.5, lx, -27, 8); lg.addColorStop(0, 'rgba(79,232,214,0.7)'); lg.addColorStop(1, 'rgba(79,232,214,0)');
    g.fillStyle = lg; g.fillRect(lx - 8, -35, 16, 16);
    ofPoly(g, [lx, -32.5, lx + 2.6, -27.6, lx, -23.4, lx - 2.6, -27.6]); ofFillStroke(g, '#7ff0e0', '#1a6a64', 1);
    g.fillStyle = 'rgba(255,255,255,0.8)'; ofPoly(g, [lx - 0.6, -31, lx + 0.6, -28, lx - 1.4, -27.4]); g.fill();
  } });
  defineOutfitPart('cvHookBelt', { layer: 'body', draw(c) {
    const g = c.g; g.save(); ofBodyClip(g); g.fillStyle = '#c4ccd6'; g.fillRect(-12, -5.6, 24, 2.6); g.restore();
    g.strokeStyle = '#8a929c'; g.lineWidth = 0.9;
    for (const x of [-7, -3, 3, 7]) { g.beginPath(); g.moveTo(x, -3); g.lineTo(x, -1.2); g.arc(x + 0.9, -1.2, 0.9, Math.PI, 0, true); g.stroke(); }
  } });
  defineOutfitPart('cvKneePads', { layer: 'body', draw(c) {
    const g = c.g; for (const x of [-5.4, 5.4]) { ofRR(g, x - 2.8, -3.2, 5.6, 3, 1.2); ofFillStroke(g, '#8c929a', INK, 0.8); }
  } });
  defineOutfitPart('cvDust', { layer: 'front', draw(c) {
    // crystal dust sparkling on them for a few seconds after a stomp (fx.dust)
    const fx = ofxNow(c.id); if (fx.dust <= 0) return;
    const g = c.g, a = clamp(fx.dust / 2, 0, 1);
    for (let k = 0; k < 7; k++) { const x = -9 + (k * 37 % 19), y = -24 + (k * 13 % 22), s = 0.6 + 0.6 * Math.abs(Math.sin(c.t * 6 + k)); g.fillStyle = 'rgba(' + (k % 2 ? '200,255,245' : '255,240,170') + ',' + a + ')'; ofStar(g, x, y, 1.6 * s); g.fill(); }
  } });
  // 39-3: on the run (the climbing gear half lost)
  defineOutfitPart('cvTornScarf', { layer: 'body', draw(c) {
    // a torn green scarf streaming out behind
    const g = c.g, b = c.face >= 0 ? -1 : 1, w = Math.sin(c.t * 12) * 1.6, s = Math.min(1, Math.abs(c.vx) / 200) * 7;
    g.fillStyle = '#3faa55'; g.strokeStyle = INK; g.lineWidth = 1;
    g.beginPath(); g.moveTo(b * 8, -7); g.quadraticCurveTo(b * (14 + s), -7 + w, b * (19 + s), -6 - w); g.lineTo(b * (17 + s), -4.4 - w); g.lineTo(b * (19.5 + s), -2.6 - w); g.quadraticCurveTo(b * (13 + s), -2.6 + w, b * 8, -3.6); g.closePath(); g.fill(); g.stroke();
    g.save(); ofBodyClip(g); g.fillStyle = '#3faa55'; g.fillRect(-12, -7.4, 24, 3.6); g.restore();
    ofHem(c, -7.4, 'rgba(28,26,54,0.35)'); ofHem(c, -3.8, 'rgba(28,26,54,0.35)');
  } });
  defineOutfitPart('cvSatchel', { layer: 'body', draw(c) {
    const g = c.g, b = c.face >= 0 ? -1 : 1, bob = Math.abs(Math.sin(c.t * 14)) * Math.min(1, Math.abs(c.vx) / 150) * 1.6;
    g.save(); ofBodyClip(g); g.fillStyle = '#7a5230'; ofPoly(g, [-12, -15, -9, -15, 12, -3, 12, 0]); g.fill(); g.restore();
    ofRR(g, b * 9 - 3.6, -6.4 - bob, 7.2, 6, 1.6); ofFillStroke(g, '#9a6a3a', INK, 1);
    g.fillStyle = '#c89a5a'; g.fillRect(b * 9 - 3.6, -6.4 - bob, 7.2, 2);
  } });
  defineOutfitPart('cvSlime', { layer: 'front', draw(c) {
    // harmless glittery worm slime for 3 s after a gulp (fx.slime)
    const fx = ofxNow(c.id); if (fx.slime <= 0) return;
    const g = c.g, a = clamp(fx.slime / 1.2, 0, 1);
    g.save(); ofBodyClip(g);
    g.fillStyle = 'rgba(150,240,170,' + 0.35 * a + ')'; g.fillRect(-12, -27, 24, 28);
    g.fillStyle = 'rgba(170,255,190,' + 0.7 * a + ')';
    for (let k = 0; k < 5; k++) { const x = -9 + k * 4.4, l = 3 + (k * 7 % 5) + Math.sin(c.t * 3 + k) * 1.4; g.beginPath(); g.ellipse(x, -24 + l, 1.4, l, 0, 0, Math.PI * 2); g.fill(); }
    g.restore();
    for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(255,255,255,' + a + ')'; ofStar(g, -7 + k * 5, -20 + (k % 2) * 8, 1.2 + Math.abs(Math.sin(c.t * 7 + k))); g.fill(); }
  } });
  // 39-4: prize diggers, each in their own colours so they are easy to tell apart in the dirt
  defineOutfitPart('cvRushHatPip', { layer: 'head', lift: 7, draw(c) {
    const g = c.g, fx = ofxNow(c.id), f = c.face >= 0 ? 1 : -1;
    hatTilt(c, fx, () => {
      ofRR(g, -12.6, -25.8, 25.2, 3.4, 1.7); ofFillStroke(g, '#e8b02a', INK, 1.3);
      g.beginPath(); g.moveTo(-9.6, -24.6); g.bezierCurveTo(-10, -35.5, 9.8, -35.5, 9.6, -24.6); g.closePath(); ofFillStroke(g, '#ffd23a', INK, 1.4);
      g.save(); g.clip(); g.fillStyle = '#ff7a2a'; g.fillRect(-1.8, -36, 3.6, 12); g.restore();
      g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(-5, -30.4, 2.4, 1.3, -0.5, 0, Math.PI * 2); g.fill();
      const lx = f * 6.6;
      const lg = g.createRadialGradient(lx + f * 5, -28.6, 0.5, lx + f * 5, -28.6, 12); lg.addColorStop(0, 'rgba(255,240,180,0.75)'); lg.addColorStop(1, 'rgba(255,240,180,0)');
      g.fillStyle = lg; g.fillRect(lx + f * 5 - 12, -40.6, 24, 24);
      ofCircle(g, lx, -28.6, 3.6); ofFillStroke(g, '#5a5a62', INK, 1.1); ofCircle(g, lx + f * 0.7, -28.6, 2.4); g.fillStyle = '#fff6c8'; g.fill();
    });
    if (fx.crown > 0) crown(g, -40);
  } });
  defineOutfitPart('cvRushHatBo', { layer: 'head', lift: 0, draw(c) {
    // Bo: a silver hard hat of another shape, a wide brim with the ears out through it, a blue stripe
    const g = c.g, fx = ofxNow(c.id), f = c.face >= 0 ? 1 : -1;
    hatTilt(c, fx, () => {
      g.beginPath(); g.ellipse(0, -24.6, 15.4, 2.6, 0, 0, Math.PI * 2); ofFillStroke(g, '#b8c2cc', INK, 1.3);
      g.beginPath(); g.moveTo(-5.4, -25); g.bezierCurveTo(-6, -34, 6, -34, 5.4, -25); g.closePath(); ofFillStroke(g, '#dfe6ec', INK, 1.4);
      g.save(); g.clip(); g.fillStyle = '#3a6ee8'; g.fillRect(-6, -29.2, 12, 2.2); g.restore();
      const lx = f * 3.4, lg = g.createRadialGradient(lx + f * 5, -29, 0.5, lx + f * 5, -29, 11); lg.addColorStop(0, 'rgba(230,250,255,0.75)'); lg.addColorStop(1, 'rgba(230,250,255,0)');
      g.fillStyle = lg; g.fillRect(lx + f * 5 - 11, -40, 22, 22);
      ofCircle(g, lx, -29.4, 2.4); ofFillStroke(g, '#5a5a62', INK, 1); ofCircle(g, lx + f * 0.5, -29.4, 1.5); g.fillStyle = '#f4fbff'; g.fill();
    });
    if (fx.crown > 0) crown(g, -36);
  } });
  // the match winner's crown of crystals, set on by the golem
  function crown(g, y) {
    const cols = ['#4fe8d6', '#ffd25a', '#ff8fb4', '#86ec7a', '#dff6ff'];
    g.fillStyle = '#ffd25a'; ofRR(g, -8, y + 2, 16, 3, 1.2); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.8; g.stroke();
    for (let k = 0; k < 5; k++) { const x = -6.4 + k * 3.2, h = k === 2 ? 7 : k % 2 ? 4.6 : 5.6; ofPoly(g, [x - 1.4, y + 2, x, y + 2 - h, x + 1.4, y + 2]); ofFillStroke(g, cols[k], INK, 0.7); }
  }
  defineOutfitPart('cvGemSack', { layer: 'back', draw(c) {
    // a gem sack on the back that visibly fills (fx.sack 0..1), a few gems peeping out
    const g = c.g, fx = ofxNow(c.id), b = c.face >= 0 ? -1 : 1, f = clamp(fx.sack, 0, 1), r = 4 + f * 3.4;
    g.beginPath(); g.ellipse(b * 9.6, -9 - f * 1.5, r, r * 1.15, 0, 0, Math.PI * 2); ofFillStroke(g, '#c8a878', INK, 1.1);
    g.strokeStyle = '#7a5a30'; g.lineWidth = 1; g.beginPath(); g.moveTo(b * 9.6 - 2, -9 - f * 1.5 - r * 1.05); g.lineTo(b * 9.6 + 2, -9 - f * 1.5 - r * 1.05); g.stroke();
    if (f > 0.15) { const cols = ['#4fe8d6', '#ffd25a', '#ff8fb4']; for (let k = 0; k < Math.ceil(f * 3); k++) { ofPoly(g, [b * 9.6 - 2 + k * 2, -10 - f * 1.5 - r * 1.1, b * 9.6 - 1 + k * 2, -12 - f * 1.5 - r * 1.1, b * 9.6 + k * 2, -10 - f * 1.5 - r * 1.1]); ofFillStroke(g, cols[k], INK, 0.6); } }
  } });

  defineOutfit('cavelift', {
    pip: [['cvMinerHat', {}], ['cvBraces', {}], ['neckerchief', { col: '#3faa55' }], ['cvSoot', {}]],
    bo: [['cvTinyCap', {}], ['vest', { col: '#2fb3a8' }], ['cvLantern', {}], ['cvGloves', {}], ['cvSoot', {}]],
  });
  defineOutfit('cavegolem', {
    pip: [['cvClimbHelmet', {}], ['cvRopeCoil', {}], ['cvChalk', {}], ['cvDust', {}]],
    bo: [['cvBandCrystal', {}], ['cvHookBelt', {}], ['cvKneePads', {}], ['cvDust', {}]],
  });
  defineOutfit('caveworm', {
    pip: [['goggles', { up: true, frame: '#5a4a3a', lens: 'rgba(200,240,220,0.55)' }], ['cvTornScarf', {}], ['cvGloves', { one: true, col: '#d8c8a8' }], ['cvSlime', {}]],
    bo: [['neckerchief', { col: '#2fb3a8' }], ['cvSatchel', {}], ['cvSlime', {}]],
  });
  defineOutfit('gemrush', {
    pip: [['cvRushHatPip', {}], ['cvGemSack', {}], ['cvDirt', {}]],
    bo: [['cvRushHatBo', {}], ['cvGemSack', {}], ['cvDirt', {}]],
  });

  /* ---------- shared sounds ---------- */
  Sfx.extra.caveGem = function (p) { p = p || 1; this.tone(1568 * p, 0.09, 'triangle', 0.035, null); this.tone(2349 * p, 0.16, 'sine', 0.025, null, 0.05); this.tone(3136 * p, 0.12, 'sine', 0.01, null, 0.1); };
  Sfx.extra.caveHelp = function () { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.045, null, i * 0.07)); this.tone(2637, 0.5, 'sine', 0.012, null, 0.35); };
  Sfx.extra.caveCrystalRing = function (p) { p = p || 1; this.tone(1318 * p, 0.7, 'sine', 0.035, null); this.tone(1976 * p, 0.55, 'sine', 0.018, null, 0.01); this.tone(2637 * p, 0.4, 'sine', 0.008, null, 0.02); };
  Sfx.extra.caveSting = function () { [659, 784, 988, 1319].forEach((f, i) => { this.tone(f, 0.5 - i * 0.05, 'sine', 0.03, null, i * 0.12); this.tone(f * 2, 0.3, 'sine', 0.008, null, i * 0.12 + 0.02); }); };
  Sfx.extra.caveGolemGroan = function () { this.tone(70, 1.1, 'sawtooth', 0.04, 55); this.tone(105, 0.9, 'triangle', 0.03, 80, 0.1); this.noise(0.9, { type: 'lowpass', f: 220, vol: 0.05, a: 0.2 }); };
  Sfx.extra.caveGolemSigh = function () { this.tone(220, 1.6, 'sine', 0.03, 180); [880, 1109, 1319, 1760].forEach((f, i) => this.tone(f, 1.2, 'sine', 0.012, null, 0.3 + i * 0.18)); };
  Sfx.extra.caveWormRoarFar = function () { this.tone(60, 1.2, 'sawtooth', 0.025, 45); this.noise(1.1, { type: 'lowpass', f: 300, to: 120, vol: 0.04, a: 0.3 }); };
  Sfx.extra.caveWormRoarNear = function () { this.tone(80, 1.0, 'sawtooth', 0.05, 50); this.tone(120, 0.8, 'square', 0.02, 70, 0.05); this.noise(1.0, { type: 'bandpass', f: 500, to: 160, q: 0.8, vol: 0.08, a: 0.1 }); };
  Sfx.extra.caveThud = function () { this.tone(70, 0.35, 'sine', 0.1, 38); this.noise(0.3, { type: 'lowpass', f: 400, to: 80, vol: 0.08 }); };
  Sfx.extra.caveBoing = function () { this.tone(220, 0.3, 'sine', 0.06, 560); this.tone(160, 0.18, 'triangle', 0.03, 100, 0.14); };
  Sfx.extra.caveCheer = function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.13, 'triangle', 0.035, null, i * 0.08)); };

  /* ---------- music: three new songs (and their arrangements), loudness set with tools/audio/check.js ---------- */
  // cavedeep (39-1): wonder with a little unease. Glassy bells with long echoes, a slow plucked bass, dripping mallets,
  // a low hum, and a creaking wooden tick in time like the crank ratchet. The hook: 4 - 7 - 6 4 2 -
  SONGS.cavedeep = {
    bpm: 84, vol: 0.42, root: 57, scale: 'minor', form: ['A', 'A2', 'B', 'A2'],
    inst: { lead: 'bell', bass: 'upright', arp: 'musicbox', pad: 'softpad' }, oct: { lead: 1 },
    bass: '0 . . . 2 . . .', arp: '. . 2 . . 4 . .',
    drums: { w: 'o.o.o.o.o.o.o.o.', D: 'x.......o.......', e: '......o.......o.' },
    sec: {
      A: { ch: [0, 5, 3, 4], lead: ['4 - 7 - 6 4 2 -', '2 - 4 - 0 - - .', '3 - 5 - 4 2 0 -', '1 - - - -1 - . .'] },
      A2: { ch: [0, 5, 3, 6], lead: ['4 - 7 - 9 7 6 -', '7 - 4 - 2 - - .', '5 - 7 - 8 7 5 -', '6 - 4 - 1 - . .'] },
      B: { ch: [5, 6, 0, 4], lead: ['9 - - 8 7 - 5 -', '6 - - 5 4 - 2 -', '4 - 7 - 11 - 9 -', '8 - - - 7 - . .'] },
    },
  };
  // cavegolem (39-2): the same hook slower and heavier, a deep slow drum like the golem's footfalls (one bar = its
  // 4 s step), and a low choir-like pad that turns from minor to major as the shards come out (cavegolem1 after
  // shard 4, cavegolem2 after shard 8, cavegolem3 the calm ending)
  const golem = (scale, vol) => ({
    bpm: 60, vol, root: 50, scale, form: ['A', 'B'],
    inst: { lead: 'bell', bass: 'bass', pad: 'strings', arp: 'vibes' }, oct: { lead: 1 },
    bass: '0 . . . . . . . 2 . . . . . . .', arp: '. . . . 2 . . . . . . . 4 . . .',
    drums: { m: 'X...............', t: '........o.......', e: '....o.......o...' },
    sec: {
      A: { ch: [0, 5, 3, 4], lead: ['4 - 7 - 6 4 2 -', '2 - 4 - 0 - - .', '3 - 5 - 4 2 0 -', '1 - - - - - . .'] },
      B: { ch: [5, 3, 0, 4], lead: ['9 - - 8 7 - 5 -', '6 - - 5 4 - 2 -', '4 - 7 - 9 - 7 -', '4 - - - - - . .'] },
    },
  });
  SONGS.cavegolem0 = golem('minor', 0.47); SONGS.cavegolem1 = golem('dorian', 0.47); SONGS.cavegolem2 = golem('mixo', 0.47); SONGS.cavegolem3 = golem('major', 0.47);
  // cavechase (39-3, and the rope snap in 39-1, a tantrum warning in 39-2): fast, pounding, a little frightening.
  // Driving low drums, a growling bass ostinato, the bell hook played fast, brass-like stabs; a key step up each
  // stretch (cavechase1-3) and bass and drums alone during the inhale (cavechaseLow)
  const chase = (root, low) => ({
    bpm: 150, vol: low ? 0.38 : 0.32, root, scale: 'minor', form: ['A', 'B'],
    inst: low ? { bass: 'sawbass' } : { lead: 'bell', bass: 'sawbass', comp: 'brass', pad: 'strings' }, oct: { lead: 1 },
    bass: '0 0 3 0 0 0 3 0 0 0 3 0 1 1 2 1',
    comp: '. . . . . . X . . . . . . . . .',
    drums: { t: 'x...x...x...x.x.', k: 'x.....x...x.....', s: '....x.......x...', h: low ? '' : 'x.x.x.x.x.x.x.x.' },
    sec: {
      A: { ch: [0, 0, 5, 4], lead: ['4 7 6 4 2 . 4 .', '4 7 6 4 2 . 0 .', '3 5 4 2 0 . 3 .', '1 . 4 . 6 . 7 .'] },
      B: { ch: [5, 3, 0, 4], lead: ['9 . 8 7 . 5 7 .', '6 . 5 4 . 2 4 .', '4 7 9 11 9 7 4 .', '8 - - - 7 - 6 -'] },
    },
  });
  SONGS.cavechase = chase(57); SONGS.cavechase1 = chase(59); SONGS.cavechase2 = chase(60); SONGS.cavechase3 = chase(62); SONGS.cavechaseLow = chase(57, true);
  // cavedig (39-4): bright, bouncy and competitive: a skipping pickaxe-clink rhythm, a jaunty marimba and bell tune on
  // the same hook in a major key, a tuba oompah; cavedigFast for the last 10 s of a round
  const dig = (bpm, vol) => ({
    bpm, vol, root: 60, scale: 'major', swing: 0.16, form: ['A', 'A2', 'B', 'A2'],
    inst: { lead: 'marimba', lead2: 'bell', bass: 'tuba', comp: 'pizz' }, oct: { lead2: 1 },
    bass: '0 . 2 . 0 . 2 .', comp: '. x . x . x . x',
    drums: { w: 'x.x..x.xx.x..x.x', k: 'x.......x.......', s: '....o.......o...' },
    sec: {
      A: { ch: [0, 4, 5, 3], lead: ['4 . 7 . 6 4 2 .', '2 . 4 . 1 . 4 .', '5 . 7 . 9 7 5 .', '3 . 2 . 0 . . .'] },
      A2: { ch: [0, 4, 5, [3, 4]], lead: ['4 . 7 . 9 7 6 .', '6 . 4 . 2 . 4 .', '5 . 7 . 8 7 5 .', '4 . 2 . 0 . . .'], lead2: ['. . . . 7 . . .', '. . . . 6 . . .', '. . . . 9 . . .', '. . . . 7 . . .'] },
      B: { ch: [3, 0, 3, 4], lead: ['5 . 7 . 10 . 9 7', '9 . 7 . 4 . . .', '5 . 7 . 10 . 9 7', '8 . 6 . 8 . 11 .'] },
    },
  });
  SONGS.cavedig = dig(132, 0.51); SONGS.cavedigFast = dig(156, 0.48);
  MUSIC_BY_WORLD[38] = 'cavedeep';
  const DRIP = (A, t) => { A.chirp(t, 1500 + Math.random() * 600, 800, 0.05, 0.018); A.chirp(t + 0.18, 1300, 700, 0.04, 0.006); };
  Object.assign(AMBIENCE, {
    // 39-1: hollow wind up the shaft, rope creak, dripping, far rumbles from below, bat squeaks
    caveShaft: { beds: [{ noise: 'bandpass', f: 380, q: 1.2, vol: 0.02, lfo: [0.11, 0.6], sweep: [0.06, 160] }, { hum: 'sine', f: 49, vol: 0.012 }],
      events: [{ every: [2, 5], fn: DRIP }, { every: [5, 11], fn(A, t) { A.chirp(t, 150, 120, 0.4, 0.008, 'sawtooth'); } },
        { every: [9, 18], fn(A, t) { A.puff(t, 'lowpass', 120, 0.7, 0.06, 1.4, 0.3); } },
        { every: [8, 16], fn(A, t) { for (let i = 0; i < 3; i++) A.chirp(t + i * 0.08, 5200, 6400, 0.03, 0.004); } }] },
    // 39-2: a wide soft crystal hum, glitter tinkles, slow drips into pools, the golem's breathing
    caveCavern: { beds: [{ hum: 'sine', f: 110, vol: 0.008, lfo: [0.07, 0.5] }, { hum: 'sine', f: 165.5, vol: 0.005, lfo: [0.05, 0.6] }, { noise: 'lowpass', f: 240, vol: 0.016, lfo: [0.25, 0.5] }],
      events: [{ every: [1.5, 4], fn(A, t) { const f = 2600 + Math.random() * 1800; A.chirp(t, f, f, 0.12, 0.005); A.chirp(t + 0.1, f * 1.5, f * 1.5, 0.1, 0.003); } },
        { every: [3, 7], fn: DRIP }] },
    // 39-3: a constant deep rumble and falling grit, distant roars, cracking rock
    caveRumble: { beds: [{ noise: 'lowpass', f: 140, vol: 0.06, lfo: [0.3, 0.4] }, { noise: 'highpass', f: 4000, vol: 0.004, lfo: [2, 0.8] }],
      events: [{ every: [6, 12], fn(A, t) { A.chirp(t, 70, 50, 1.0, 0.02, 'sawtooth'); } }, { every: [2, 5], fn(A, t) { A.puff(t, 'highpass', 2400, 0.7, 0.02, 0.05); A.puff(t + 0.05, 'bandpass', 1200, 2, 0.015, 0.08); } }] },
    // 39-4: muffled earth, small trickles of dirt, the golem's breathing above, the odd happy chime
    caveChamber: { beds: [{ noise: 'lowpass', f: 300, vol: 0.016, lfo: [0.2, 0.5] }],
      events: [{ every: [2, 5], fn(A, t) { A.puff(t, 'bandpass', 2200, 1.5, 0.012, 0.25, 0.05); } }, { every: [5, 10], fn(A, t) { A.puff(t, 'lowpass', 160, 0.7, 0.04, 1.6, 0.6); } },
        { every: [9, 18], fn(A, t) { A.chirp(t, 1568, 1568, 0.25, 0.005); A.chirp(t + 0.14, 2093, 2093, 0.3, 0.004); } }] },
  });
  return K;
})();

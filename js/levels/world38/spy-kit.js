/* Pip & Bo - World 38 Operation Midnight: shared helpers for the four secret-agent levels (loads before them). */
'use strict';

/* The only global here is SPY. One mission in four acts, one continuous night (Gavyn's order tells the story):
   Count Zero has stolen the Sunrise Diamond and locked it at the top of Zero Tower. 38-1 Agents Pip and Bo climb the
   glass tower and cut in through a window; 38-2 they cross the laser vault and swap the diamond for a snow globe (the
   alarm goes off anyway); 38-3 they slip down through the air vents in the dark with the diamond in a briefcase;
   38-4 they take Count Zero's own speedboat across the harbour to the agency's seaplane.
   The look is a page from an old spy novel (drawn by hand since Dec 2026, noir.js): deep blue night, warm lamps, red
   beams, brass, oak. No purple in the HUD or cards (Gavyn's menu rule): panels here are charcoal. Not a toddler world (Gavyn): the climb is very high,
   the alarm is loud, the vent robot has red eyes in the dark, the boats really chase. Nobody gets hurt on screen: a
   failure is a dangle on the rope, a comic zap with frizzed hair, a broom banging the vent, a splash, or a restart.
   The players-and-keys, effects and message helpers are World 31's SHRUNK kit (same names and arguments: its header is
   the manual), so this file loads after js/levels/world31/shrunk-kit.js. Pip and Bo are drawn with K.hero (the engine's
   drawPlayer), so they wear the shared outfits defined below (`outfit: 'spyclimb'` etc. on each def) for free, also in
   the previews, the ready card and the title run.
   Nothing here touches the rules of a level and nothing keeps state between levels (state lives in G.mst).
   Usual start of a level file:   (() => { const K = SPY; ... SPY.defs.<mode> = {...}; })();

   From SHRUNK: K.FONT, K.lerp, K.smooth, K.hash, K.mmss, K.stubMap, K.BREAK, K.quiet, K.track, K.both, K.idle, K.actLabels,
     K.hide, K.unhide, K.place, K.fx, K.pop, K.part, K.spark, K.confetti, K.dust, K.poof, K.hint, K.hintOnce, K.msg,
     K.tickFx, K.star, K.drawParts, K.drawPops, K.chip, K.meter, K.medal, K.helpLine, K.drawMsg, K.hero.
   Charcoal versions (same arguments as SHRUNK's): K.panel(id, job, w, h, z), K.prompter(st).
   K.key(id, what)                      a player's own button name (btnLabel; 'up' is the jump button, 'lr' both arrows).
   K.goldHelp(st, text, life)           the gold-help banner (plays spyHelp, counts st.stats.helps).
   Mission story
     K.control(st, text)                Control (the agency) says one line on the radio: a typed bubble, top left.
     K.drawControl(st, top)             draws it (call from the HUD; top: how far down); it types in, holds and fades by itself.
     K.STORY                            the four mission lines and the world's last line.
   Shared alert meter (every level has one under its own name: Spotted, Alarm, Noise, Chase)
     K.alertBar(x, y, w, frac, o)       a HUD bar with an icon (o.icon 'eye' | 'bell' | 'ear' | 'hat'), o.label, o.flash.
   Props and people (draw in whatever space the canvas is in)
     K.zero, K.briefcase, K.laser, K.intel, A.ring: in spy-things.js (drawn by hand)
     K.radioIcon(x, y, s, t)            Control's little radio waves.
     K.strobe(a)                        the red alarm wash over the whole screen (a 0..1).
   Sounds (Sfx.play('spyRadio')): spyRadio (Control's blip), spyIntel (a collectable), spyHelp (K.goldHelp), spyAlarm,
     spyHey (a Zero's "Hey!"), spyGrumble, spySting (the stretch-clear four-note hook), spyCheer, spyThud. Levels add their
     own as Sfx.extra.<mode>Name, named for what they are so the texture layers apply.
   Music: SONGS.spysneak (38-1, 38-2), SONGS.spysneakLow (38-3: the same song slower and darker, no hook), SONGS.spychase
     (38-4, the alarm at the end of 38-2 and a Sniffer close behind in 38-3), SONGS.spychaseUp (38-4's last stretch, a
     key change up). Ambience per level: spyHeights, spyVaultHum, spyDucts, spyHarbour. They are registered from here
     (MUSIC_BY_WORLD[37], AMB_BY_LEVEL) so World 38 never touches the lines of js/music-tracks.js.
   Colours: K.COL = { night, nightHi, teal, glass, glassHi, mullion, warm, warmHi, brass, brassDark, laser, laserGlow,
     green, steel, steelDark, ink, cream, zeroSuit }. Gold (C.gold) is kept for help and "press now". */
const SPY = (() => {
  const S = SHRUNK, K = { defs: {} };
  for (const k of ['FONT', 'lerp', 'smooth', 'hash', 'mmss', 'stubMap', 'BREAK', 'quiet', 'track', 'both', 'idle', 'actLabels',
    'hide', 'unhide', 'place', 'fx', 'pop', 'part', 'spark', 'confetti', 'dust', 'poof', 'hint', 'hintOnce', 'msg', 'tickFx', 'star',
    'drawParts', 'drawPops', 'chip', 'meter', 'medal', 'helpLine', 'drawMsg', 'hero']) K[k] = S[k];
  const TAU = Math.PI * 2, FONT = K.FONT;
  const COL = K.COL = {
    night: '#0b2430', nightHi: '#164454', teal: '#1f6a78', glass: '#1d4b5c', glassHi: '#3f8396', mullion: '#9fb6be', warm: '#ffcf6a',
    warmHi: '#fff1c0', brass: '#d8a640', brassDark: '#8a6420', laser: '#ff2a3a', laserGlow: 'rgba(255,60,70,0.35)', green: '#5dff9a',
    steel: '#8c98a0', steelDark: '#4e5960', ink: '#15181c', cream: '#f4ecd8', zeroSuit: '#23272e',
  };
  const PANEL = 'rgba(23,25,29,0.88)';
  K.key = (id, what) => {
    if (what === 'up') return btnLabel(id, 'jump');
    if (what === 'lr') return btnLabel(id, 'move');
    return btnLabel(id, what);
  };
  K.goldHelp = (st, text, life) => {
    st.msg = { text, col: C.gold, t: 0, life: life || 4.4, gold: true };
    if (st.stats) st.stats.helps = (st.stats.helps || 0) + 1;
    Sfx.play('spyHelp');
  };
  // a player's panel at the bottom corner (charcoal, with the player's colour as the edge)
  K.panel = (id, job, w, h, z) => {
    z = z || 1;
    const pw = Math.round(w * z), ph = Math.round(h * z), py = H - ph - 10, px = id === 0 ? 12 : W - 12 - pw;
    ctx.fillStyle = PANEL; rr(px, py, pw, ph, 14 * z); ctx.fill();
    ctx.strokeStyle = PCOL[id]; ctx.lineWidth = 2.5; rr(px, py, pw, ph, 14 * z); ctx.stroke();
    text(NAMES[id] + ' · ' + job + (K.quiet(id) ? ' (computer)' : ''), px + 12 * z, py + 14 * z, 13 * z, PCOL[id], 'left');
    return { x: px, y: py, w: pw, h: ph };
  };
  // prompts over the players (SHRUNK's prompter, charcoal): P.say(id, str, x, y, col, pulse) in screen px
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
          text(hn.text, o.x + w / 2, o.y + h / 2 + 0.5, fs, COL.ink, 'center', 'body');
          ctx.globalAlpha = 1;
          return;
        }
        if (K.quiet(id) || !str) return;
        col = col || C.gold;
        ctx.font = FONT(fs);
        const w = ctx.measureText(str).width + 20 * z, h = fs + 12 * z, o = place(w, h, x, y);
        const sc = pulse ? 1 + 0.06 * Math.sin(G.clock * 14) : 1;
        ctx.save(); ctx.translate(o.x + w / 2, o.y + h / 2); ctx.scale(sc, sc);
        ctx.fillStyle = PANEL; rr(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 2; rr(-w / 2, -h / 2, w, h, h / 2); ctx.stroke();
        text(str, 0, 0.5, fs, col, 'center', 'body');
        ctx.restore();
      },
    };
  };

  /* ---------- the mission story ---------- */
  K.STORY = {
    spyclimb: 'Agents, the diamond is in the vault, right under the roof. The front door is not an option.',
    spyvault: 'You\'re in. Nobody has ever crossed that vault. Until tonight.',
    spyvents: 'That was the alarm. New plan: go down. Quietly.',
    spyboat: 'Boathouse, now. The seaplane is waiting past the breakwater.',
    last: 'Mission complete. The Sunrise Diamond is going home.',
  };
  K.control = (st, txt, life) => { st.radio = { text: txt, t: 0, life: life || Math.max(4.5, txt.length * 0.045 + 2.6) }; };
  // (the name of a new part comes up in the same place: a call waits until it has gone, one that is on already makes room below it)
  K.tickControl = (st, dt) => {
    const r = st.radio; if (!r) return; const name = !!(HUD.title && HUD.title.box);
    r.low = (r.low || 0) + ((name ? 1 : 0) - (r.low || 0)) * Math.min(1, dt * 9); if (HUD.title && !r.t) return; if (!r.t) Sfx.play('spyRadio');
    if ((r.t += dt) > r.life) st.radio = null;
  };
  K.radioIcon = (x, y, s, t) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = COL.brass; rr(-5, -3, 10, 12, 2); ctx.fill();
    ctx.fillStyle = COL.ink; ctx.fillRect(-3, 0, 6, 1.5); ctx.fillRect(-3, 3, 6, 1.5);
    ctx.strokeStyle = COL.brass; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(3, -3); ctx.lineTo(5, -10); ctx.stroke();
    ctx.strokeStyle = COL.green; ctx.lineWidth = 1.6;
    for (let k = 0; k < 3; k++) {
      const a = 0.35 + 0.65 * ((Math.sin(t * 6 - k * 1.2) + 1) / 2);
      ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(5, -10, 4 + k * 4, -1.1, 0.2); ctx.stroke();
    }
    ctx.restore();
  };
  K.drawControl = (st, top) => {
    const r = st.radio;
    if (!r) return;
    const big = hudBig(), z = big ? 1.25 : 1, fs = 14 * z;
    const n = Math.min(r.text.length, Math.floor(r.t * 34)), shown = r.text.slice(0, n);
    ctx.font = FONT(fs);
    const w = Math.min(W - 40, ctx.measureText(r.text).width + 74 * z), h = 40 * z, x = W / 2 - w / 2, y = (top || (big ? 98 : 84)) + 104 * (r.low || 0);
    ctx.globalAlpha = clamp((r.life - r.t) / 0.4, 0, 1) * clamp(r.t / 0.2, 0, 1);
    ctx.fillStyle = PANEL; rr(x, y, w, h, 12 * z); ctx.fill();
    ctx.strokeStyle = COL.green; ctx.lineWidth = 2; rr(x, y, w, h, 12 * z); ctx.stroke();
    K.radioIcon(x + 22 * z, y + h / 2 + 2, 1.3 * z, G.clock);
    text('CONTROL', x + 46 * z, y + 11 * z, 10 * z, COL.green, 'left', 'body');
    text(shown + (n < r.text.length && Math.floor(G.clock * 6) % 2 ? '▌' : ''), x + 46 * z, y + 27 * z, fs, '#ffffff', 'left', 'body');
    ctx.globalAlpha = 1;
  };

  /* ---------- the alert meter (Spotted, Alarm, Noise, Chase) ---------- */
  const icon = (kind, x, y, s, col) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 2;
    if (kind === 'eye') { ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(0, -9, 9, 0); ctx.quadraticCurveTo(0, 9, -9, 0); ctx.stroke(); circle(0, 0, 3.2); ctx.fill(); }
    else if (kind === 'bell') { ctx.beginPath(); ctx.moveTo(-7, 5); ctx.quadraticCurveTo(-7, -8, 0, -8); ctx.quadraticCurveTo(7, -8, 7, 5); ctx.closePath(); ctx.fill(); circle(0, 7, 2.2); ctx.fill(); }
    else if (kind === 'ear') { ctx.beginPath(); ctx.arc(0, -1, 7, Math.PI * 0.9, Math.PI * 2.3); ctx.quadraticCurveTo(3, 8, -1, 8); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -1, 3, Math.PI, Math.PI * 2.2); ctx.stroke(); }
    else { ctx.beginPath(); ctx.ellipse(0, 4, 10, 2.6, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -1, 6, 6, 0, Math.PI, TAU); ctx.fill(); ctx.fillRect(-6, -1, 12, 4); }
    ctx.restore();
  };
  K.alertBar = (x, y, w, frac, o = {}) => {
    const big = hudBig(), z = big ? 1.25 : 1, h = 24 * z, hot = frac > 0.7;
    ctx.fillStyle = PANEL; rr(x, y, w * z, h, h / 2); ctx.fill();
    if (o.flash || (hot && Math.sin(G.clock * 14) > 0)) { ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 2; rr(x, y, w * z, h, h / 2); ctx.stroke(); }
    icon(o.icon || 'eye', x + 16 * z, y + h / 2, 0.85 * z, hot ? '#ff8a7a' : '#ffffff');
    text(o.label || '', x + 30 * z, y + h / 2 + 0.5, 12 * z, '#ffffff', 'left', 'body');
    ctx.font = FONT(12 * z); const lw = ctx.measureText(o.label || '').width;
    const bx = x + 38 * z + lw, bw = w * z - (bx - x) - 12 * z;
    K.meter(bx, y + h / 2 - 5 * z, bw, 10 * z, frac, frac > 0.7 ? '#ff5a5a' : frac > 0.4 ? '#ffb347' : '#8fe3b0');
  };

  K.strobe = a => { if (a <= 0) return; ctx.fillStyle = 'rgba(255,30,40,' + 0.28 * a + ')'; ctx.fillRect(0, 0, W, H); };

  /* ---------- outfits (Gavyn's rule: one per level; Pip stays orange and Bo blue) ---------- */
  // st.spyLook[id] (if a level sets it) carries the messy states: { crooked, frizz, dust, drip, web }
  const look = id => (typeof G !== 'undefined' && G.mst && G.mst.spyLook && G.mst.spyLook[id]) || {};
  K.look = look;
  defineOutfitPart('spyHarness', { draw(c, o, k) {
    const g = c.g, col = k(o.col || '#2a2e34', c), bk = k(o.buckle || '#d8a640', c);
    g.save(); ofBodyClip(g); g.fillStyle = col;
    g.fillRect(-12, -6.5, 24, 3.2); ofPoly(g, [-8, -13, -5, -13, 2, -3.3, -1, -3.3]); g.fill(); ofPoly(g, [8, -13, 5, -13, -2, -3.3, 1, -3.3]); g.fill();
    g.fillRect(-7, -3.4, 3, 4); g.fillRect(4, -3.4, 3, 4);
    g.fillStyle = bk; g.fillRect(-2, -7, 4, 4.2); g.fillStyle = col; g.fillRect(-1, -6, 2, 2.2);
    g.restore();
    // the rope clip at the belt
    g.strokeStyle = bk; g.lineWidth = 1.2; g.beginPath(); g.arc(c.face >= 0 ? -9 : 9, -4.5, 1.8, 0, Math.PI * 2); g.stroke();
  } });
  defineOutfitPart('spyChalk', { draw(c, o, k) {
    const g = c.g, b = c.face >= 0 ? -1 : 1;
    ofRR(g, b * 9 - 3, -6, 6, 6.5, 2); ofFillStroke(g, k(o.col || '#ffd23f', c), OF_INK, 0.9);
    g.fillStyle = '#ffffff'; g.fillRect(b * 9 - 2.2, -6.2, 4.4, 1.2);
  } });
  defineOutfitPart('spyPads', { draw(c, o, k) {
    const g = c.g, col = k(o.col || '#2a9a9a', c);
    g.save(); ofBodyClip(g); g.fillStyle = col; ofRR(g, -9, -3.4, 6, 3.6, 1.4); g.fill(); ofRR(g, 3, -3.4, 6, 3.6, 1.4); g.fill();
    if (o.elbows) { ofRR(g, -12, -10, 3.4, 4, 1.2); g.fill(); ofRR(g, 8.6, -10, 3.4, 4, 1.2); g.fill(); }
    g.restore();
  } });
  defineOutfitPart('spyKnit', { layer: 'head', lift: 5, draw(c, o, k) {
    // a rolled-up knit cap (the sprout comes out of the top); crooked for a few seconds after a slip
    const g = c.g, col = k(o.col || '#33373e', c), cr = look(c.id).crooked ? 0.32 : 0;
    g.save(); g.translate(0, -24); g.rotate(cr * (c.face >= 0 ? 1 : -1)); g.translate(0, 24);
    g.beginPath(); g.moveTo(-10, -24.5); g.bezierCurveTo(-10, -31.5, 10, -31.5, 10, -24.5); g.closePath(); ofFillStroke(g, col, OF_INK, 1.3);
    ofRR(g, -11, -26.6, 22, 4.4, 2); ofFillStroke(g, k(o.band || '#454a52', c), OF_INK, 1.2);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 0.8; for (let x = -7; x <= 7; x += 3.5) { g.beginPath(); g.moveTo(x, -26); g.lineTo(x, -22.8); g.stroke(); }
    g.restore();
  } });
  defineOutfitPart('spyHeadlamp', { layer: 'body', hat: true, draw(c, o, k) {
    // a slim headband between the ears with a small headlamp (switched off) at the front
    const g = c.g, cr = look(c.id).crooked ? 1.6 : 0;
    g.save(); ofBodyClip(g); g.fillStyle = k(o.col || '#2a2e34', c); g.fillRect(-12, -24.4 + cr * 0.5, 24, 2.6); g.restore();
    const lx = c.look * 0.8;
    ofRR(g, lx - 3.2, -26.4 + cr, 6.4, 4.4, 1.4); ofFillStroke(g, '#c8ccd2', OF_INK, 0.9);
    g.fillStyle = '#6a7680'; ofCircle(g, lx, -24.2 + cr, 1.4); g.fill();
  } });
  defineOutfitPart('spyCups', { layer: 'front', draw(c, o, k) {
    // big round suction cups on the hands, flattened when clamped
    const g = c.g, fl = look(c.id).clamp ? 0.55 : 1;
    for (const x of [-12.5, 12.5]) { g.beginPath(); g.ellipse(x, -9, 3.6 * fl + 1, 3.6, 0, 0, Math.PI * 2); ofFillStroke(g, '#f4f4f0', OF_INK, 0.9); g.fillStyle = 'rgba(0,0,0,0.12)'; ofCircle(g, x, -9, 1.6); g.fill(); }
  } });
  defineOutfitPart('spyMask', { layer: 'body', draw(c, o, k) {
    // a burglar's eye mask: rounded for Pip, with pointed corners for Bo (the eyes draw on top, clear inside it)
    const g = c.g, lx = c.look, col = k(o.col || '#16181c', c);
    g.fillStyle = col; g.beginPath();
    if (o.pointed) { g.moveTo(-12 + lx, -20.5); g.lineTo(-5 + lx, -20); g.lineTo(0 + lx, -18.6); g.lineTo(5 + lx, -20); g.lineTo(12 + lx, -20.5); g.lineTo(9.4 + lx, -13.2); g.lineTo(0 + lx, -14.6); g.lineTo(-9.4 + lx, -13.2); }
    else { g.moveTo(-10.6 + lx, -18); g.quadraticCurveTo(-5 + lx, -21.6, 0 + lx, -18.6); g.quadraticCurveTo(5 + lx, -21.6, 10.6 + lx, -18); g.quadraticCurveTo(9.6 + lx, -12.4, 5 + lx, -12.8); g.quadraticCurveTo(1.6 + lx, -13.2, 0 + lx, -15); g.quadraticCurveTo(-1.6 + lx, -13.2, -5 + lx, -12.8); g.quadraticCurveTo(-9.6 + lx, -12.4, -10.6 + lx, -18); }
    g.closePath(); g.fill();
  } });
  defineOutfitPart('spyCollar', { draw(c, o, k) {
    // a black turtleneck: a high collar band and the cuffs at the sides
    const g = c.g, col = k(o.col || '#16181c', c);
    g.save(); ofBodyClip(g); g.fillStyle = col; g.fillRect(-12, -9.2, 24, 3.6); g.fillRect(-12, -6, 3.4, 6.5); g.fillRect(8.6, -6, 3.4, 6.5);
    g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(-12, -8.4, 24, 0.8); g.restore();
  } });
  defineOutfitPart('spySlippers', { draw(c, o, k) {
    const g = c.g; g.fillStyle = k(o.col || '#a8acb4', c);
    ofRR(g, -10, -1.6, 8, 2.6, 1.2); g.fill(); ofRR(g, 2, -1.6, 8, 2.6, 1.2); g.fill();
  } });
  defineOutfitPart('spyGloves', { layer: 'front', draw(c, o, k) {
    const g = c.g, col = k(o.col || '#ffffff', c);
    for (const x of [-12, 12]) { ofCircle(g, x, -7.5, 2.8); ofFillStroke(g, col, OF_INK, 0.9); }
  } });
  defineOutfitPart('spyFrizz', { layer: 'head', draw(c, o, k) {
    // after a zap: frizzed hair or sprout and a little smoke
    const f = look(c.id).frizz || 0;
    if (f <= 0) return;
    const g = c.g; g.globalAlpha = Math.min(1, f);
    g.strokeStyle = c.id === 0 ? '#3a8a2a' : '#2a3a7a'; g.lineWidth = 1.1;
    for (let i = 0; i < 7; i++) { const x = -9 + i * 3; g.beginPath(); g.moveTo(x, -25); g.lineTo(x + Math.sin(c.t * 30 + i) * 2, -31 - (i % 2) * 2); g.stroke(); }
    g.fillStyle = 'rgba(200,200,200,0.6)'; ofCircle(g, Math.sin(c.t * 2) * 3, -35 - (c.t * 8) % 6, 2.4); g.fill();
  } });
  defineOutfitPart('spyNV', { layer: 'front', draw(c, o, k) {
    // night-vision goggles pushed up on the forehead (never over the eyes)
    const g = c.g, b = c.face >= 0 ? 1 : -1;
    g.fillStyle = '#2a2e34'; g.fillRect(-11.6, -27.2, 23.2, 2.2);
    for (const ex of [-4.6, 4.6]) { ofRR(g, ex - 3.2 + b, -30.2, 6.4, 5.6, 1.6); ofFillStroke(g, '#3a4048', OF_INK, 0.9); g.fillStyle = '#5dff9a'; ofCircle(g, ex + b, -27.4, 1.6); g.fill(); }
  } });
  defineOutfitPart('spyEarpiece', { layer: 'front', draw(c, o, k) {
    const g = c.g, b = c.face >= 0 ? -1 : 1;
    g.fillStyle = '#f4f4f4'; ofCircle(g, b * 10.4, -16, 1.8); g.fill(); g.strokeStyle = OF_INK; g.lineWidth = 0.6; g.stroke();
    g.strokeStyle = '#d8dce0'; g.lineWidth = 1; g.beginPath(); g.moveTo(b * 10.4, -17.6); g.lineTo(b * 12.6, -24); g.stroke(); g.fillStyle = '#7df0a0'; ofCircle(g, b * 12.6, -24.4, 0.8); g.fill();
  } });
  defineOutfitPart('spyVest', { draw(c, o, k) {
    const g = c.g, col = k(o.col || '#2a8a8a', c);
    g.save(); ofBodyClip(g); g.fillStyle = col;
    ofPoly(g, [-12, -12, -3.6, -9.5, -3, 1, -12, 1]); g.fill(); ofPoly(g, [12, -12, 3.6, -9.5, 3, 1, 12, 1]); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(-10, -6, 5, 3.4); g.fillRect(5, -6, 5, 3.4); g.fillRect(-10, -2, 5, 2.4); g.fillRect(5, -2, 5, 2.4);
    g.restore();
  } });
  defineOutfitPart('spyDust', { layer: 'front', draw(c, o, k) {
    // dust smudges that build up through 38-3, and cobwebs on whoever went first through a webbed duct
    const L = look(c.id), d = L.dust || 0, g = c.g;
    if (d > 0) { g.fillStyle = 'rgba(70,64,56,' + Math.min(0.5, d * 0.5) + ')'; for (let i = 0; i < Math.ceil(d * 6); i++) { g.beginPath(); g.ellipse(-8 + K.hash(i) * 16, -22 + K.hash(i + 4) * 20, 2.2, 1.2, i, 0, Math.PI * 2); g.fill(); } }
    if (L.web > 0) { g.strokeStyle = 'rgba(240,240,240,' + Math.min(0.8, L.web) + ')'; g.lineWidth = 0.6; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-11 + i * 1.5, -26); g.lineTo(-4 + i * 2, -18 + i); g.stroke(); } g.beginPath(); g.arc(-8, -24, 4, 0, Math.PI * 2); g.stroke(); }
  } });
  defineOutfitPart('spyTux', { draw(c, o, k) {
    // a dinner-jacket front over the body: lapels and a shirt front (white jacket for Pip, black for Bo)
    const g = c.g, jk = k(o.jacket || '#f4f2ea', c), sh = k(o.shirt || '#ffffff', c), fl = Math.sin(c.t * 18) * Math.min(1, Math.abs(c.vx) / 200 + (o.flutter || 0)) * 1.2;
    g.save(); ofBodyClip(g);
    g.fillStyle = jk; ofPoly(g, [-12, -11, -3, -10, -2.2, 1, -12, 1]); g.fill(); ofPoly(g, [12, -11, 3, -10, 2.2, 1, 12, 1]); g.fill();
    g.fillStyle = sh; ofPoly(g, [-3, -10, 3, -10, 2.2, 1, -2.2, 1]); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.25)'; ofPoly(g, [-3, -10, -6.5, -10, -2.6, -2]); g.fill(); ofPoly(g, [3, -10, 6.5, -10, 2.6, -2]); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.35)'; ofCircle(g, 0, -4, 0.6); g.fill(); ofCircle(g, 0, -1.6, 0.6); g.fill();
    g.restore();
    // the jacket's tail flutters behind at speed
    if (fl) { const b = c.face >= 0 ? -1 : 1; g.fillStyle = jk; ofPoly(g, [b * 11, -6, b * (14 + Math.abs(fl) * 2), -3 + fl, b * 11, -1]); g.fill(); }
    if (look(c.id).drip > 0) { g.fillStyle = 'rgba(150,210,255,0.8)'; for (let i = 0; i < 4; i++) { const y = -24 + ((c.t * 30 + i * 7) % 24); ofCircle(g, -8 + i * 5, y, 0.9); g.fill(); } }
  } });
  defineOutfitPart('spyBow', { draw(c, o, k) {
    // a bow tie that flaps with speed
    const g = c.g, col = k(o.col || '#16181c', c), fl = 1 + 0.25 * Math.sin(c.t * 22) * Math.min(1, Math.abs(c.vx) / 150 + (o.flutter || 0));
    g.save(); g.translate(0, -9.6); g.scale(1, fl); g.translate(0, 9.6);
    ofPoly(g, [0, -9.6, -4.4, -12, -4.4, -7.2]); ofFillStroke(g, col, OF_INK, 0.8);
    ofPoly(g, [0, -9.6, 4.4, -12, 4.4, -7.2]); ofFillStroke(g, col, OF_INK, 0.8);
    g.restore(); ofCircle(g, 0, -9.6, 1.1); ofFillStroke(g, col, OF_INK, 0.6);
  } });
  defineOutfitPart('spyVestOpen', { draw(c, o, k) {
    // a life vest worn open over the jacket
    const g = c.g, col = k(o.col || '#ffd23f', c);
    g.save(); ofBodyClip(g); g.fillStyle = col;
    ofRR(g, -12.4, -11, 6, 11.6, 2); g.fill(); ofRR(g, 6.4, -11, 6, 11.6, 2); g.fill();
    g.strokeStyle = OF_INK; g.lineWidth = 0.8; ofRR(g, -12.4, -11, 6, 11.6, 2); g.stroke(); ofRR(g, 6.4, -11, 6, 11.6, 2); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(-12, -5, 5.4, 1.2); g.fillRect(6.8, -5, 5.4, 1.2);
    g.restore();
  } });
  defineOutfitPart('spyAviators', { layer: 'head', hat: true, draw(c, o, k) {
    // aviator sunglasses pushed up between the ears (it is night: they never come down)
    const g = c.g;
    for (const ex of [-3.6, 3.6]) { g.beginPath(); g.ellipse(ex, -26.6, 3.4, 2.6, 0, 0, Math.PI * 2); ofFillStroke(g, '#2a3a40', '#c8ccd2', 0.9); }
    g.strokeStyle = '#c8ccd2'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-0.6, -27.4); g.lineTo(0.6, -27.4); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-5.6, -28, 1.6, 0.8); g.fillRect(1.6, -28, 1.6, 0.8);
  } });
  defineOutfitPart('spyQuiff', { layer: 'head', lift: 2, draw(c, o, k) {
    // Pip's slicked-back tuxedo hair band (a thin dark band, so Pip's head isn't bare next to Bo's aviators)
    const g = c.g; g.save(); ofBodyClip(g); g.fillStyle = 'rgba(28,24,20,0.55)'; g.fillRect(-12, -26, 24, 2.4); g.restore();
  } });
  // 38-1 night climbers, 38-2 cat burglars, 38-3 gadget crawlers, 38-4 the tuxedo getaway
  defineOutfit('spyclimb', {
    pip: [['spyHarness', { buckle: '#d8a640' }], ['spyChalk', { col: '#ffd23f' }], ['spyKnit', {}], ['spyCups', {}]],
    bo: [['spyHarness', { buckle: '#d8dce0' }], ['spyPads', { col: '#2a9a9a' }], ['spyHeadlamp', {}], ['spyCups', {}]],
  });
  defineOutfit('spyvault', {
    pip: [['spyCollar', {}], ['spySlippers', {}], ['spyMask', {}], ['spyFrizz', {}]],
    bo: [['spyCollar', {}], ['spyMask', { pointed: true }], ['beret', { col: '#16181c' }], ['spyGloves', {}], ['spyFrizz', {}]],
  });
  defineOutfit('spyvents', {
    pip: [['spyPads', { col: '#3a3f46', elbows: true }], ['spyNV', {}], ['spyDust', {}]],
    bo: [['spyVest', { col: '#2a8a8a' }], ['spyPads', { col: '#8a9096', elbows: true }], ['spyEarpiece', {}], ['spyDust', {}]],
  });
  defineOutfit('spyboat', {
    pip: [['spyTux', { jacket: '#f4f2ea' }], ['spyVestOpen', { col: '#ffd23f' }], ['spyBow', { col: '#16181c' }], ['spyQuiff', {}]],
    bo: [['spyTux', { jacket: '#1c1e22', shirt: '#f4f4f4' }], ['spyVestOpen', { col: '#c8ccd2' }], ['spyBow', { col: '#ffffff' }], ['spyAviators', {}]],
  });
  OUTFIT_BY_WORLD[37] = 'spyclimb';

  /* ---------- music and ambience (registered here so World 38 never touches the lines of music-tracks.js) ---------- */
  // a tiptoe spy theme: walking upright bass, finger snaps on 2 and 4, a four-note vibes hook that answers itself,
  // a soft brushed hat and now and then one sly muted-brass "wah". Sparse, with rests, so the level sounds come through.
  SONGS.spysneak = {
    bpm: 104, vol: 0.54, root: 52, scale: 'minor', swing: 0.22, form: ['A', 'A', 'B', 'A'],
    inst: { lead: 'vibes', lead2: 'brass', bass: 'upright' }, oct: { lead: 1 },
    bass: '0 2 3 2',
    drums: { c: '..x...x.', h: 'o.oo.oo.' },
    sec: {
      A: { ch: [0, 0, 5, 4],
        lead: ['. . 0 1 2 . 1 .', '. . . . . . . .', '. . 0 1 2 . 4 .', '2 - 1 - . . . .'],
        lead2: ['. . . .', '. . . .', '. . . .', '. . . -1'] },
      B: { ch: [3, 3, 5, 4],
        lead: ['. . 3 4 5 . 4 .', '. . . . 3 - . .', '. . 5 4 3 . 1 .', '4 - - - . . . .'],
        lead2: ['. . . .', '. . . .', '. . . .', '. . 4 -'] },
    },
  };
  // 38-3: the same song, slower and darker: bass, snaps and a low drone, no hook
  SONGS.spysneakLow = {
    bpm: 88, vol: 0.47, root: 48, scale: 'minor', swing: 0.22, form: ['A', 'A', 'B', 'A'],
    inst: { pad: 'softpad', bass: 'upright', lead: 'vibes' }, oct: { lead: 0 },
    bass: '0 . 2 . 3 . 2 .',
    drums: { c: '..x...x.', z: 'o...o...' },
    sec: {
      A: { ch: [0, 0, 5, 4], lead: ['. . . .', '. . . .', '. . . .', '. . 0 -'] },
      B: { ch: [3, 3, 5, 4], lead: ['. . . .', '. . . .', '. . . .', '. . -1 -'] },
    },
  };
  // the chase: the same four-note hook fast and loud on brass stabs over a driving surf bass, bongos and a full kit
  SONGS.spychase = {
    bpm: 164, vol: 0.39, root: 52, scale: 'minor', form: ['A', 'A', 'B', 'A'],
    inst: { lead: 'brass', lead2: 'pluck', bass: 'sawbass', comp: 'pluck' }, oct: { lead: 1, lead2: 1 },
    bass: '0 0 2 0 3 0 2 0', comp: '. x . x',
    drums: { k: 'x...x...', s: '..x...x.', h: 'xxxxxxxx', D: 'x..x..x.', e: '..x..x.x' },
    sec: {
      A: { ch: [0, 0, 5, 4],
        lead: ['0 . 1 . 2 . 1 .', '0 - - - . . 4 .', '0 . 1 . 2 . 4 .', '2 - 1 - 0 - . .'],
        lead2: ['. . . . . . . .', '7 6 5 4 . . . .', '. . . . . . . .', '. . . . 7 . 7 .'] },
      B: { ch: [3, 3, 5, 4],
        lead: ['3 . 4 . 5 . 4 .', '3 - - - . . 5 .', '5 . 4 . 3 . 1 .', '4 - - - 4 . 4 .'] },
    },
  };
  SONGS.spychaseUp = Object.assign({}, SONGS.spychase, { root: 54, vol: 0.38 });
  MUSIC_BY_WORLD[37] = 'spysneak';
  const SIREN = (A, t, v) => { for (let i = 0; i < 2; i++) { A.chirp(t + i * 0.7, 620, 900, 0.35, v, 'triangle'); A.chirp(t + i * 0.7 + 0.35, 900, 620, 0.35, v, 'triangle'); } };
  Object.assign(AMBIENCE, {
    // 38-1: high thin wind, the city hum far below, a distant siren, flag ropes tapping
    spyHeights: { beds: [{ noise: 'bandpass', f: 1400, q: 1.6, vol: 0.012, lfo: [0.11, 0.7], sweep: [0.06, 500] }, { noise: 'lowpass', f: 240, vol: 0.016, lfo: [0.07, 0.3] }],
      events: [{ every: [12, 24], fn(A, t) { SIREN(A, t, 0.0035); } },
        { every: [2, 5], fn(A, t) { A.chirp(t, 1100, 900, 0.03, 0.006, 'square'); A.chirp(t + 0.12, 1000, 850, 0.03, 0.004, 'square'); } }] },
    // 38-2: a low electric hum, the faint buzz of beams, a ticking clock, the air conditioning
    spyVaultHum: { beds: [{ hum: 'sawtooth', f: 60, lp: 160, vol: 0.016 }, { noise: 'bandpass', f: 3200, q: 3, vol: 0.003, lfo: [0.4, 0.5] }, { noise: 'lowpass', f: 400, vol: 0.01 }],
      events: [{ every: [1, 1], fn(A, t) { A.chirp(t, 2400, 2400, 0.012, 0.006, 'square'); } }] },
    // 38-3: hollow metal rumble, drips, the muffled alarm siren, footsteps and voices below
    spyDucts: { beds: [{ noise: 'lowpass', f: 150, vol: 0.03, lfo: [0.15, 0.4] }, { hum: 'sine', f: 52, vol: 0.012 }],
      events: [{ every: [2, 6], fn(A, t) { A.chirp(t, 1500, 900, 0.05, 0.016); A.chirp(t + 0.16, 1300, 800, 0.04, 0.006); } },
        { every: [6, 12], fn(A, t) { SIREN(A, t, 0.0022); } },
        { every: [3, 7], fn(A, t) { for (let i = 0; i < 4; i++) A.puff(t + i * 0.32, 'lowpass', 300, 0.8, 0.01, 0.06); } }] },
    // 38-4: waves and spray, the engine's drone, gulls, a ship's horn far off
    spyHarbour: { beds: [{ noise: 'lowpass', f: 600, vol: 0.03, lfo: [0.3, 0.6] }, { noise: 'highpass', f: 3600, vol: 0.006, lfo: [0.25, 0.8] }, { hum: 'sawtooth', f: 74, lp: 260, vol: 0.012, lfo: [7, 0.2] }],
      events: [{ every: [6, 14], fn(A, t) { A.chirp(t, 1500, 1000, 0.22, 0.01); A.chirp(t + 0.3, 1450, 950, 0.25, 0.01); } },
        { every: [14, 26], fn(A, t) { A.chirp(t, 110, 108, 1.4, 0.012, 'sawtooth'); A.chirp(t, 138, 136, 1.4, 0.008, 'sawtooth'); } }] },
  });
  Object.assign(AMB_BY_LEVEL, { 'Skyscraper Window Climb': 'spyHeights', 'Laser Vault Heist': 'spyVaultHum', 'Air Vent Crawl': 'spyDucts', 'Speedboat Getaway': 'spyHarbour' });

  /* ---------- shared sounds ---------- */
  Sfx.extra.spyRadio = function () { this.noise(0.08, { type: 'highpass', f: 3000, vol: 0.02 }); this.tone(1320, 0.05, 'square', 0.02); this.tone(1760, 0.07, 'square', 0.018, null, 0.07); };
  Sfx.extra.spyIntel = function () { [1568, 2093, 2637].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.035, null, i * 0.05)); };
  Sfx.extra.spyHelp = function () { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.04, null, i * 0.08)); };
  Sfx.extra.spyAlarm = function () { for (let i = 0; i < 3; i++) { this.tone(700, 0.25, 'sawtooth', 0.03, 1000, i * 0.5); this.tone(1000, 0.25, 'sawtooth', 0.03, 700, i * 0.5 + 0.25); } };
  Sfx.extra.spyHey = function () { this.tone(330, 0.1, 'sawtooth', 0.04, 420); this.tone(420, 0.16, 'sawtooth', 0.035, 300, 0.1); };
  Sfx.extra.spyGrumble = function () { this.tone(140, 0.3, 'sawtooth', 0.03, 110); this.tone(120, 0.25, 'sawtooth', 0.025, 90, 0.2); };
  Sfx.extra.spySting = function () { [0, 2, 3, 2].forEach((s, i) => { const f = 330 * Math.pow(2, [0, 2, 3, 2][i] / 12); this.tone(f, 0.16, 'sine', 0.05, null, i * 0.13); this.tone(f * 2, 0.16, 'triangle', 0.02, null, i * 0.13); }); this.tone(247, 0.5, 'sawtooth', 0.02, null, 0.52); };
  Sfx.extra.spyCheer = function () { this.fanfare([523, 659, 784, 1047], 0.1, 0.5); };
  Sfx.extra.spyThud = function () { this.tone(90, 0.2, 'sine', 0.06, 50); };
  return K;
})();

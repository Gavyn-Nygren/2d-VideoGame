/* Pip & Bo - Level 5-4 Rising Lava (team): the rules. */
'use strict';

/* ===== MODES.lava — 5-4 Rising Lava (World 5 "Road Trip", teamwork) =====
   One long climb through a temple inside a volcano, with the lava behind you all the way (rebuilt Dec 2026; the towers and
   their buttons are from the Nov 2026 version, which Gavyn liked). Every button builds steps in your PARTNER's colour
   (orange blocks hold only Pip, blue blocks only Bo), so you leapfrog up: I press, you climb. The parts (LAVA_PARTS in
   rising-lava-map.js, made by tools/w5/lava-towers.js) are stacked into one tall map (lavaStack):
     1 The Old Stairs     learn the buttons                      join 'lift': both on the round stone, and a geyser under
     2 The Hall of Masks  press together; masks breathe fire                   it throws it up a shaft into the next part
     3 The Old Machine    chain plates (hold), the lava surges   join 'open': the walkway is the next part's floor
     4 Run!               loose slabs, fast lava, no buttons     join 'ride': the sun stone, chained down until both
     5 The Crater         rocks fall from the sky                              star buttons are pressed
     then the volcano throws the sun stone into the sky with both of you on it (rising-lava-ride.js).
   Touching the lava: a short "Hot toes!" beat, then BOTH go back to the last team checkpoint (a ledge both have stood on),
   everything above it is as new (buttons, steps, ice pops, slabs, the chains) and the lava sinks below it and waits. Right under
   somebody's feet it creeps slower. Each ouch also makes the lava a little slower for that part, and two ouches close together give a breather. Holding a chain
   plate keeps you safe from the lava (it sinks to holdShield under you). The lava never lags more than about half a screen
   behind the lower player. Fire and rocks only make you dizzy: they never send anybody back. Standing where your own step
   should pop in? The rest pops in, and after a moment the step lifts you up onto it ("boing"), or, with no room above, a
   hint and an arrow say "scoot over". No standing on heads (def.passPartners).
   Map letters (32 columns a part, put at column LAVA.off of the big map):
     # rock, = plank (one-way), % a loose slab, . air, 1 2 the starts;
     a-n = Pip's buttons, each builds the BLUE group of the same capital letter (A-N, steps for Bo);
     o-z = Bo's buttons, each builds the ORANGE group of its capital (O-Z, steps for Pip);
     part.holds lists the buttons that are chain plates (steps only while the owner stands there);
     < > = Pip's / Bo's star buttons, @ = the chained cage round the sun stone, + = ice pop (freezes the lava),
     { } = a pad that is always there in Pip's / Bo's colour, ( ) = a team checkpoint: Pip's and Bo's spots.
   Drawing: rising-lava-sky.js (far away), rising-lava-view.js (the temple), rising-lava-cast.js (what moves).
   All state lives in G.mst. */
const LAVA = {
  off: 4, cols: 40, foot: 4, lift: 10, sky: 44,   // the big map: columns beside a part, its width, rock rows under the first floor, rows between two parts, rows of sky
  // rules (a part's `lava` overrides any of them)
  startGap: 150, delay: 6, speed: 10, catchGap: 230, catchMul: 3, catchMax: 330, capGap: 50, chase: 0,
  sinkGap: 190, pauseAfterOuch: 2.5, assistStep: 0.75, assistMin: 0.35, nearGap: 130, nearMul: 0.45, killDepth: 4, hotBeat: 0.8,
  breatherN: 2, breatherWindow: 20, breatherWait: 4, breatherGap: 300, freeze: 5, holdGrace: 0.5, twinHold: 0.25,
  returnHold: 1.0, returnShow: 0.15, afkPause: 10, waitStill: 3, waitBack: 30, autoReturn: 8, autoRows: 3, buildStep: 0.06, holdShield: 90, shieldMin: 30, shieldSink: 60,
  surge: null, surgeStart: 10, surgeAfterOuch: 2,
  maxSep: 13.6, maxSepHold: 17, waitCD: 3.5,
  hookAfter: 2, hookLets: 3, hookTime: 1,                     // after this many trips back to one checkpoint, or after its owner left it this often, a chain plate hooks itself in once it was held this long
  sealHold: 0.3, sealShake: 0.55, sealTime: 2.5,              // the round stones: both on it this long; it shakes; it flies up
  maskBeat: 4.8, maskGlow: 1.2, maskFire: 1.1,                // a stone mask: one round, eyes glow, fire
  rocks: 0, rockWarn: 1.15, rockV: 640, rockR: 24,            // falling rocks: seconds between two (0: none), the mark before one, how fast, how near is a hit
  slabGap: 50, slabShake: 0.4,                                // a loose slab goes when the lava is this near under it
  // feedback only (s / px)
  heatGap: 45, hintLife: 2.5, lowHint: 3, nopeHint: 0.4, startMsg: 1.5, breatherMsg: 3, blockHint: 0.6,
};
// button char -> [owner, block group]; Pip's buttons (a-n) build blue (Bo's) groups A-N, Bo's (o-z) build orange (Pip's) O-Z
const LAVA_BTN = {};
for (const ch of 'abcdefghijklmn') LAVA_BTN[ch] = [0, ch.toUpperCase()];
for (const ch of 'opqrstuvwxyz') LAVA_BTN[ch] = [1, ch.toUpperCase()];
const LAVA_BLUE = 'ABCDEFGHIJKLMN', LAVA_ORANGE = 'OPQRSTUVWXYZ';
// the player's own "down" key for hint bubbles: "S" / "↓" (keyboard), "stick ↓" (controller), "▼" (touch)
function lavaKey(id) {
  const how = actKey(id), touch = how === 'touch', pad = how === 'pad'; // (each player's own device: js/controls.js)
  return pad ? 'stick ↓' : touch ? '▼' : id === 0 ? 'S' : '↓';
}

/* ---------- the parts, stacked ---------- */
// { N rows, secs: [{ part, i, floorR, topR }] }: floorR = the row of the part's floor, topR = the row of its top walkway
function lavaStack(parts) {
  let base = LAVA.foot; const at = parts.map(P => { const b = base; base += P.top + (P.join === 'lift' ? LAVA.lift : 0); return b; });
  const N = base + 1 + LAVA.sky, secs = parts.map((part, i) => ({ part, i, floorR: N - 1 - at[i], topR: N - 1 - at[i] - part.top }));
  return { N, secs };
}
// the map the engine loads: empty but for the two starts (setup() puts the parts in)
function lavaBlank(parts) {
  const { N, secs } = lavaStack(parts), rows = Array.from({ length: N }, () => '.'.repeat(LAVA.cols)), P = parts[0].map, k = P.findIndex(r => r.includes('1'));
  const r = secs[0].floorR - (P.length - 1 - k), l = rows[r].split(''); for (const ch of '12') l[P[k].indexOf(ch) + LAVA.off] = ch; rows[r] = l.join('');
  return rows;
}

MODES.lava = {
  // medal (js/medals.js): one ouch = one team trip back to the checkpoint (see GAME_NOTES for the bot times)
  medals: { bronze: 'Escape from the volcano', goals: [{ key: 'time', gold: 285, silver: 420 }, { key: 'gems', gold: 80, silver: 55, more: true, word: 'gem' }, { key: 'ouches', gold: 2, silver: 6, text: n => n === 1 ? 'At most 1 lava ouch' : `${n} or fewer lava ouches`, gap: (v, n) => `${v - n} fewer ouch${v - n === 1 ? '' : 'es'}` }] },
  medalValues() { const st = G.mst; return st && st.ouch ? { ouches: st.ouches, gems: st.gems[0] + st.gems[1] } : {}; },
  rand: Math.random,   // chance (where a rock falls, bubbles, embers); tests swap in a seeded one
  setup(st, L) {
    st.ouch = [0, 0]; st.ouches = 0; st.presses = [0, 0]; st.ices = 0; st.gems = [0, 0]; st.singes = [0, 0]; st.closest = [999, 999]; st.near = [999, 999]; st.returns = [0, 0];
    st.partT = []; st.breathers = 0; st.cpHits = 0; st.popN = 0; st.lifts = 0; st.leashes = 0; st.resets = 0; st.resetN = 0; st.tosses = [0, 0];
    st.tall = L.grid; st.N = L.rows; st.secs = lavaStack(LAVA_PARTS).secs; st.phase = 'climb'; st.lift = null; st.cfg = LAVA;
    st.buttons = []; st.groups = {}; st.icePops = []; st.hatch = []; st.twins = []; st.hatchOpen = false; st.twinT = 0; st.pads = []; st.ledges = [];
    st.cps = []; st.slabs = []; st.bits = []; st.masks = []; st.seals = []; st.signs = []; st.rocks = []; st.rockT = 5; st.rockN = 0; st.clock = 0;
    for (const S of st.secs) MODES.lava.build(st, S);
    const sp = L.spawns, start = { r: Math.round((sp[0].y + PH) / T) - 1, at: sp.map(s => [Math.floor((s.x + PW / 2) / T), Math.round((s.y + PH) / T) - 1]), seen: [true, true], lit: true, start: true, sec: 0 };
    st.cps = [start].concat(st.cps.sort((a, b) => b.r - a.r));
    st.cpIdx = 0; st.cp = start.at.map(([c, r]) => ({ c, r })); st.spawn = sp.map(s => ({ x: s.x, y: s.y }));
    L.crack = null; L.door = null;
    // build order: nearest to its button first (ties keep map order)
    for (const b of st.buttons) { const gr = st.groups[b.group]; if (gr) { gr.btn = b; gr.cells.sort((p, q) => Math.hypot(p.c - b.c, p.r - b.r) - Math.hypot(q.c - b.c, q.r - b.r)); } }
    // feedback state
    st.bubbles = []; st.embers = []; st.bubT = 0; st.embT = 0; st.bubSnd = 0; st.zips = [];
    st.hints = [null, null]; st.hinted = {}; st.nopeT = [0, 0]; st.heat = [false, false]; st.hotCD = [0, 0]; st.soot = [0, 0]; st.ouchHint = [false, false]; st.breatherT = 0; st.startT = 0;
    st.afk = [0, 0]; st.downT = [0, 0]; st.lowT = [0, 0]; st.paused = false; st.waitingFor = -1; st.ouchTimes = []; st.waitT = [0, 0]; st.prevDown = [true, true]; st.downOk = [false, false];
    st.best = sp.map(s => s.y + PH); st.sinceUp = [0, 0]; st.beatT = 0; st.flashT = 0; st.sealT = 0; st.lavaY = (st.secs[0].floorR) * T + LAVA.startGap;
    MODES.lava.enterPart(st, 0, true);
  },
  // put one part into the big map: rock, planks, pads; and lists of everything that does something
  build(st, S) {
    const P = S.part, g = st.tall, M = P.map, n = M.length, o = LAVA.off, cpRows = {}, slabAt = {}, last = S.i === st.secs.length - 1;
    const onPlank = (r, c) => M[r + 1] && M[r + 1][c] === '=', put = (r, c, ch) => { g[r][c] = ch; };
    S.r0 = S.floorR - (n - 1);                                   // the top row of its drawing
    const upTo = last ? 0 : S.topR - (P.join === 'lift' ? LAVA.lift : 0);
    for (let r = upTo; r <= (S.i ? S.floorR : st.N - 1); r++) for (let c = 0; c < LAVA.cols; c++) if (c <= o || c >= o + 31 || r > S.floorR) put(r, c, '#');
    for (let k = 0; k < n; k++) for (let c0 = 0; c0 < 32; c0++) {
      const ch = M[k][c0], c = c0 + o, r = S.r0 + k;
      if (LAVA_BTN[ch]) {
        const [owner, G0] = LAVA_BTN[ch];
        st.buttons.push({ c, r, ch, owner, sec: S.i, group: S.i + G0, hold: P.holds.includes(ch), down: false, latched: false, odown: false, wig: 0, heldT: 0, hook: false, plank: onPlank(k, c0) });
      } else if (ch === '<' || ch === '>') st.twins.push({ c, r, sec: S.i, owner: ch === '<' ? 0 : 1, down: false, odown: false, wig: 0, plank: onPlank(k, c0) });
      else if (LAVA_BLUE.includes(ch) || LAVA_ORANGE.includes(ch)) {
        const blue = LAVA_BLUE.includes(ch), key = S.i + ch;
        (st.groups[key] = st.groups[key] || { g: key, sec: S.i, cells: [], state: 'hidden', fadeT: 0, buildT: 0, tile: blue ? 'u' : 'o', holder: blue ? 1 : 0,
          popN: 0, fresh: 0, waitK: -1, blockT: 0, blkDir: 0, btn: null, invite: false }).cells.push({ c, r, on: false, flash: 0, t: 0 });
      } else if (ch === '@') { st.hatch.push({ c, r }); put(r, c, '%'); }
      else if (ch === '{' || ch === '}') { put(r, c, ch === '{' ? 'o' : 'u'); const q = st.pads[st.pads.length - 1]; if (q && q.r === r && q.c1 === c - 1 && q.ch === ch) q.c1 = c; else st.pads.push({ c0: c, c1: c, r, ch, owner: ch === '{' ? 0 : 1 }); }
      else if (ch === '+') st.icePops.push({ x: c * T + T / 2, y: r * T + T / 2, got: false, ph: ((c * 7 + r * 3) % 10) / 10 });
      else if (ch === '(' || ch === ')') { const cp = cpRows[r] = cpRows[r] || { r, at: [null, null], seen: [false, false], lit: false, sec: S.i, enter: r === S.floorR - 1 }; cp.at[ch === '(' ? 0 : 1] = [c, r]; }
      else if (ch === '%') { put(r, c, '%'); let q = st.slabs[st.slabs.length - 1]; if (q && q.r === r && q.c1 === c - 1) q.c1 = c; else st.slabs.push({ c0: c, c1: c, r, sec: S.i, on: true, t: 0, seed: st.slabs.length }); }
      else if (ch === '#' || ch === '=') put(r, c, ch);
    }
    st.cps.push(...Object.values(cpRows).filter(cp => cp.at[0] && cp.at[1]));
    const y = S.topR * T, w = P.join === 'ride' ? 8 : 4, c = o + 16 - w / 2, c4 = o + 14;
    if (P.join !== 'open') {   // the round stone in the walkway, and the shaft over it
      const D = { sec: S.i, c, x0: c * T, x1: (c + w) * T, w, r: S.topR, y, v: 0, state: 'rest', ride: P.join === 'ride', spin: 0 };
      S.seal = D; st.seals.push(D);
      for (let k = 0; k < w; k++) put(S.topR, c + k, '#');
      if (!D.ride) for (let r = S.topR - 4; r >= S.topR - LAVA.lift; r--) for (let q = o; q < o + 32; q++) put(r, q, q >= c && q < c + 4 ? '.' : '#');
    }
    if (S.i && st.secs[S.i - 1].part.join === 'lift') for (let k = 0; k < 4; k++) put(S.floorR, c4 + k, '.');
    for (const [side, h, reach, t0] of P.masks || []) st.masks.push({ side, r: S.floorR - h, reach, t0, sec: S.i, heat: 0, fire: 0 });
    for (const [x, h, text] of P.signs || []) st.signs.push({ x: x + o * T, y: (S.floorR - h) * T + 15, text });
    for (const [x, h] of P.gems) Pickups.add('lavagem', (x + o) * T + T / 2, (S.floorR - h) * T + T / 2, { r: 17 });
  },
  // a new part begins (both have come up into it)
  enterPart(st, i, first) {
    const S = st.secs[i], cfg = st.cfg = Object.assign({}, LAVA, S.part.lava), M = MODES.lava;
    if (!first) { st.partT.push(G.time - st.partStart); HUD.chapter(S.part.name, S.part.sub); }
    st.partStart = G.time; st.sec = i; st.towerT = 0; st.wait = cfg.delay; st.freezeT = 0; st.assist = 1; st.started = false; st.warned = false; st.surging = 0; st.surgeT = cfg.surge ? Math.max(cfg.surge.every, cfg.surgeStart) : 0;
    st.startY = S.floorR * T + cfg.startGap; st.capY = S.topR * T + cfg.capGap; st.lavaY = first ? st.startY : Math.max(st.lavaY, st.startY); st.beatT = 0; st.ouchTimes = []; st.rockT = 5; st.rocks = [];
    st.near = [999, 999]; for (const p of G.players) { st.best[p.id] = p.y + p.h; st.sinceUp[p.id] = 0; }
    if (cfg.chase && !first) { Sfx.play('lavaRumble'); rumble(0, 0.6, 0.6, 600); rumble(1, 0.6, 0.6, 600); if (!reduceMotion) G.shake = Math.max(G.shake, 0.5); }
    const f = Cam.cfg; if (f) { f.zoom = cfg.chase ? 1.06 : 1.22; f.y = cfg.chase ? 0.5 : 0.54; }
    void M;
  },

  /* ---------- rules ---------- */
  // a button needs weight: its owner standing on the floor of the button's cell (not jumping through it).
  // vy >= 0: the engine counts a player as grounded for a tick while their feet pass UP through a plank line
  standingOn(p, c, r) {
    return p.alive && p.grounded && p.tileGround && p.vy >= 0 && Math.abs(p.y + p.h - (r + 1) * T) < 1.5 && p.x < c * T + T - 4 && p.x + p.w > c * T + 4;
  },
  // standing on any button, hold plate or star (anyone's): the ▼-hold hop-back is off there
  onAnyButton(p) {
    const st = G.mst, M = MODES.lava;
    return st.buttons.some(b => M.standingOn(p, b.c, b.r)) || st.twins.some(tw => M.standingOn(p, tw.c, tw.r));
  },
  // the holder of a hold plate is safe: the lava stays below them
  shielded(p) { return G.mst.buttons.some(b => b.hold && b.down && b.owner === p.id); },
  // q stands on one of the group's built cells
  onGroup(q, gr) {
    return q.alive && q.grounded && gr.cells.some(cl => cl.on && Math.abs(q.y + q.h - cl.r * T) < 1.5 && q.x < cl.c * T + T && q.x + q.w > cl.c * T);
  },
  cellBlockedFor(cell, tileCh) {
    return G.players.some(p => p.alive && solidFor(tileCh, p) && rectHit(p, cell.c * T, cell.r * T, T, T));
  },
  // the holder stands where one of their steps should pop in: which way to scoot (nearest spot left or right that
  // overlaps none of the group's missing cells and that they can walk to; 0 = none within 4 cells)
  blockDir(gr, p) {
    const miss = gr.cells.filter(cl => !cl.on);
    const inMiss = x => miss.some(cl => x < cl.c * T + T && x + p.w > cl.c * T && p.y < cl.r * T + T && p.y + p.h > cl.r * T);
    const solidAt = x => {
      const c1 = Math.floor(x / T), c2 = Math.floor((x + p.w - 0.01) / T), r1 = Math.floor(p.y / T), r2 = Math.floor((p.y + p.h - 0.01) / T);
      for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) if (solidFor(tile(c, r), p)) return true;
      return false;
    };
    const open = { '-1': true, '1': true };
    for (let d = 2; d <= 4 * T; d += 2) for (const s of [-1, 1]) {
      if (!open[s]) continue;
      const x = p.x + s * d;
      if (solidAt(x)) { open[s] = false; continue; }
      if (!inMiss(x)) return s;
    }
    return 0;
  },
  buildCell(gr, cl) {
    const st = G.mst;
    cl.on = true; cl.t = 0; st.tall[cl.r][cl.c] = gr.tile; cl.flash = 0.15; gr.popN++; gr.fresh++;
    st.popN = gr.popN; Sfx.play('lavaBlock');
    FX.dust(cl.c * T + T / 2, cl.r * T + T - 2, 0, 3, 'rgba(214,190,170,0.6)'); FX.shards(cl.c * T + T / 2, cl.r * T + T / 2, 2, [PCOL[gr.holder], '#ffffff'], 120);
  },
  hideGroup(gr) {
    const st = G.mst;
    gr.state = 'hidden'; gr.popN = 0; gr.fresh = 0; gr.waitK = -1; gr.blockT = 0; gr.fadeT = 0;
    for (const cl of gr.cells) { cl.on = false; cl.flash = 0; st.tall[cl.r][cl.c] = '.'; }
  },
  // the holder has stood in their own missing step(s) for blockHint s: lift them on top of that step (or of the
  // pillar it is the foot of, at most 3 cells), if there is room above (no solid tile, no other missing cell of the
  // group, not the partner). Returns true if lifted.
  liftHolder(gr, p) {
    if (!p.alive || !p.grounded) return false;
    const mine = gr.cells.filter(cl => !cl.on && rectHit(p, cl.c * T, cl.r * T, T, T));
    if (!mine.length) return false;
    const inGroup = (c, r) => gr.cells.some(cl => cl.c === c && cl.r === r);
    let top = 1e9;
    for (const cl of mine) { let r = cl.r; while (r > cl.r - 2 && inGroup(cl.c, r - 1)) r--; top = Math.min(top, r); }
    const y = top * T - p.h, x = p.x;
    if (y < 0) return false;
    const c1 = Math.floor(x / T), c2 = Math.floor((x + p.w - 0.01) / T), r1 = Math.floor(y / T), r2 = Math.floor((y + p.h - 0.01) / T);
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) if (solidFor(tile(c, r), p)) return false;
    const hit = (ax, ay, aw, ah) => x < ax + aw && x + p.w > ax && y < ay + ah && y + p.h > ay;
    if (gr.cells.some(cl => !cl.on && !mine.includes(cl) && hit(cl.c * T, cl.r * T, T, T))) return false;
    p.y = y; p.vy = 0; p.grounded = false;
    puff(x + p.w / 2, y + p.h, 8, PCOL[p.id]);
    return true;
  },
  // standing on one of your own buttons, plates or stars (doing your job, even when standing still)
  onOwnButton(p) {
    const st = G.mst, M = MODES.lava;
    return st.buttons.some(b => b.owner === p.id && M.standingOn(p, b.c, b.r)) || st.twins.some(tw => tw.owner === p.id && M.standingOn(p, tw.c, tw.r));
  },
  setGroup(gr, on) {
    if (on) {
      if (gr.state === 'hidden' || gr.state === 'fading') { if (gr.state === 'hidden') { gr.buildT = 0; gr.popN = 0; } gr.fresh = 0; gr.state = 'building'; }
    } else if (gr.state === 'building' || gr.state === 'on') {
      gr.state = 'fading'; gr.fadeT = G.mst.cfg.holdGrace;
      if (gr.cells.some(cl => cl.on)) { Sfx.play('lavaBlink'); rumble(gr.holder, 0.2, 0.4, 150); }
    }
  },
  hint(k, text, opt = {}) {
    if (cpuSolo() && cpuOn(k) && !opt.always) return; // (1-player mode: no how-to hints over the computer's head)
    G.mst.hints[k] = { text, t: 0, life: opt.life || G.mst.cfg.hintLife, group: opt.group || null };
  },
  hintOnce(key, k, text) { const st = G.mst; if (st.hinted[key]) return; st.hinted[key] = true; MODES.lava.hint(k, text); },
  // pop back to the team checkpoint (▼ hold, stranded, far below): no ouch, nothing resets
  hopBack(p) {
    const st = G.mst, k = p.id;
    st.returns[k]++; st.downT[k] = 0; st.lowT[k] = 0;
    respawn(p);
    Sfx.play('lavaPopBack', k); rumble(k, 0, 0.3, 80);
  },
  openHatch() {
    const st = G.mst, D = st.seals[st.seals.length - 1];
    st.hatchOpen = true;
    for (const h of st.hatch) { st.tall[h.r][h.c] = '.'; FX.shards(h.c * T + T / 2, h.r * T + T / 2, 4, ['#8a6a3a', '#ffcf6b', '#5a4a4a'], 300); }
    FX.hit((D.x0 + D.x1) / 2, D.y - 60, { k: 1.2, col: '#ffcf6b' });
    Sfx.play('lavaHatch'); rumble(0, 0.6, 0.6, 300); rumble(1, 0.6, 0.6, 300);
  },
  // the feet height of a checkpoint (px)
  cpFeet(cp) { return (cp.r + 1) * T; },
  // the lava has reached the team checkpoint (or is about to): hopping back there would be a burn
  cpHot(st) { return st.lavaY < MODES.lava.cpFeet(st.cps[st.cpIdx]) + st.cfg.heatGap; },
  // a player stands on the lava: both go back to the last team checkpoint, everything above it is as new
  touch(p) {
    const st = G.mst, cfg = st.cfg, k = p.id;
    if (st.beatT > 0 || !p.alive) return;
    st.near[0] = 999; st.near[1] = 999;
    st.ouch[k]++; st.ouches++; G.falls++;
    const x = p.x + p.w / 2, ly = st.lavaY;
    Sfx.play('die'); Sfx.play('lavaSizzle');
    rumble(0, 0.6, 0.5, 220); rumble(1, 0.6, 0.5, 220);
    lavaPlop(x, ly, 1.3); burst(x, p.y + p.h / 2, PCOL[k], 14);
    p.alive = false; p.respawnT = 99;
    st.beatT = cfg.hotBeat; st.flashT = 0.35; st.beatWho = k;
    if (!reduceMotion) G.shake = Math.max(G.shake, 0.2);
    // two ouches close together: the volcano takes a breather; every ouch makes this part's lava a bit slower
    const ts = st.ouchTimes; ts.push(G.time); while (ts.length && G.time - ts[0] > cfg.breatherWindow) ts.shift();
    st.breatherNow = ts.length >= cfg.breatherN; if (st.breatherNow) ts.length = 0;
    st.assist = Math.max(cfg.assistMin, st.assist * cfg.assistStep);
  },
  // after the "Hot toes!" beat: both to the checkpoint, everything above it as new, the lava below it, waiting
  resetTo(st) {
    const cfg = st.cfg, cp = st.cps[st.cpIdx], feet = MODES.lava.cpFeet(cp), M = MODES.lava;
    st.resets++; st.resetN++;
    st.tries = st.triesAt === st.cpIdx ? st.tries + 1 : 1; st.triesAt = st.cpIdx;
    for (const b of st.buttons) {
      if (b.sec !== st.sec) continue;
      const gr = st.groups[b.group];
      b.down = false; b.odown = false;
      b.hook = false; b.heldT = 0;
      if (b.hold) { if (gr) M.hideGroup(gr); continue; }
      if (b.r < cp.r) { b.latched = false; if (gr) M.hideGroup(gr); }
    }
    for (const ic of st.icePops) if (ic.y < feet) ic.got = false;
    for (const q of st.slabs) if (!q.on || q.t > 0) { q.on = true; q.t = 0; for (let c = q.c0; c <= q.c1; c++) st.tall[q.r][c] = '%'; }
    if (st.hatchOpen && cp.sec === st.secs.length - 1) { st.hatchOpen = false; for (const h of st.hatch) st.tall[h.r][h.c] = '%'; }
    for (const tw of st.twins) { tw.down = false; tw.odown = false; }
    st.twinT = 0; st.sealT = 0; st.rocks = []; st.rockT = 3;
    for (const cpx of st.cps) if (!cpx.lit) cpx.seen = [false, false];
    st.zips = []; st.freezeT = 0;
    for (const p of G.players) {
      respawn(p);
      p.downLatch = true; st.best[p.id] = p.y + p.h; st.sinceUp[p.id] = 0; st.downT[p.id] = 0; st.downOk[p.id] = false; st.lowT[p.id] = 0; st.afk[p.id] = Math.min(st.afk[p.id], 1);
    }
    M.hint(st.beatWho, 'Ouch! Hot toes!', { life: 1.6, always: true });
    st.lavaY = Math.max(feet + (st.breatherNow ? cfg.breatherGap : cfg.sinkGap), st.lavaY); st.lavaY = Math.min(st.lavaY, Math.max(st.startY, feet + cfg.sinkGap));
    st.wait = Math.max(st.wait, st.breatherNow ? cfg.breatherWait : cfg.pauseAfterOuch);
    if (st.breatherNow) { st.breathers++; st.breatherT = cfg.breatherMsg; Sfx.play('lavaBreather'); }
    st.breatherNow = false;
    if (cfg.surge) { st.surgeT = Math.max(st.surgeT, cfg.surgeAfterOuch + cfg.surge.warn); st.warned = false; st.surging = 0; }
  },
  // "Wait for me!": nobody climbs more than maxSep tiles (maxSepHold above a holder) above the partner (yb: the players' y before they moved)
  leash(st, yb, dt) {
    const [a, b] = G.players;
    if (!a.alive || !b.alive) return;
    const up = a.y + a.h < b.y + b.h ? a : b, lo = up === a ? b : a;
    // (somebody who holds a chain plate down there does their job: the walkway above must stay in reach of the climber)
    const c = st.cfg, held = st.buttons.some(q => q.hold && q.down && q.owner === lo.id);
    st.sep = held ? c.maxSepHold : Math.max(c.maxSep, (st.sep || 0) - dt * 2);   // (let go bit by bit: a jump under way isn't cut short)
    if ((lo.y + lo.h) - (up.y + up.h) <= st.sep * T || up.y >= yb[up.id]) return;
    up.y = yb[up.id]; if (up.vy < 0) up.vy = 0; up.jumping = false;
    st.leashes++;
    if (st.waitT[up.id] <= 0) {
      st.waitT[up.id] = st.cfg.waitCD;
      MODES.lava.hint(up.id, 'Wait for ' + NAMES[lo.id] + '!', { always: true, life: 1.6 });
      if (cpuOn(lo.id) && typeof cpuSay === 'function') cpuSay(lo, 'Wait for me!');
    }
  },
  // the engine's movement (control, moveX, moveY, landing); under the picture there is lava, so nobody falls out of it
  move(dt) {
    const ps = G.players;
    for (const p of ps) control(p, dt);
    for (const p of ps) if (p.alive) { const pr = probe(p); p.tileGround = pr.tile; p.onPartner = pr.partner; }
    for (const p of ps) moveX(p, p.vx * dt);
    const [up, lo] = ps[1].y < ps[0].y ? [ps[1], ps[0]] : [ps[0], ps[1]];
    moveY(up, up.vy * dt); moveY(lo, lo.vy * dt);
    for (const p of ps) {
      if (!p.alive) continue;
      const was = p.grounded, pr = probe(p);
      p.tileGround = pr.tile; p.onPartner = pr.partner; p.onOneWay = pr.oneway;
      p.grounded = pr.tile || pr.partner;
      if (p.grounded && !was && p.lastVy > 260) { p.sx = 1.25; p.sy = 0.78; FX.dust(p.x + p.w / 2, p.y + p.h, 0, 5, 'rgba(224,200,180,0.7)'); Sfx.play('land'); }
      p.lastVy = p.grounded ? 0 : p.vy;
    }
  },
  step(dt) {
    const st = G.mst, M = MODES.lava;
    if (!st.tall) return;
    st.clock += dt;
    if (st.phase === 'climb') M.tick(st, dt); else if (st.phase === 'lift') M.liftTick(st, dt); else M.rideTick(st, dt);
    for (const q of Pickups.step()) { st.gems[q.by.id]++; Sfx.play('lavaGem', q.by.id); FX.glint(q.x, q.y, '#fff2b0', 12); FX.sparks(q.x, q.y, 5, '#ffd76a', null, 3, 160); }
    M.bitsTick(st, dt); M.fx(dt);
  },
  /* ---------- the round stones: a geyser throws them up the shaft ---------- */
  onSeal(p, D) { return p.alive && p.grounded && Math.abs(p.y + p.h - D.y) < 2 && p.x + p.w / 2 > D.x0 && p.x + p.w / 2 < D.x1; },
  liftStart(st, D) {
    const next = st.secs[st.sec + 1];
    st.phase = 'lift'; st.lift = { D, t: 0, y0: D.y, y1: next.floorR * T }; D.state = 'up';
    for (let k = 0; k < 4; k++) st.tall[D.r][D.c + k] = '.';
    for (const p of G.players) { p.jumpBuf = 0; MODES.lava.nearDone(st, p.id); }
    Sfx.play('lavaGeyser'); rumble(0, 0.5, 0.5, 500); rumble(1, 0.5, 0.5, 500);
  },
  // stand on the stone while it moves (its top at D.y, D.v px/s): the engine's walking, with the stone as the ground
  carry(st, dt, D, x0, x1) {
    const ps = G.players, was = ps.map(p => p.grounded);
    for (const p of ps) { if (!p.alive) continue; const v0 = p.vy; control(p, dt); if (was[p.id] && p.vy < v0 - 300) p.vy += Math.min(0, D.v) * 0.7; moveX(p, p.vx * dt); moveY(p, p.vy * dt); }
    for (const p of ps) {
      if (!p.alive) continue;
      if (p.x < x0) { p.x = x0; p.vx = Math.max(0, p.vx); } if (p.x + p.w > x1) { p.x = x1 - p.w; p.vx = Math.min(0, p.vx); }
      const on = p.y + p.h >= D.y - 0.5 && p.vy >= Math.min(0, D.v) - 40;
      if (on) { if (!was[p.id] && p.lastVy > 200) { p.sx = 1.2; p.sy = 0.82; Sfx.play('land'); } p.y = D.y - p.h; p.vy = 0; p.jumping = false; }
      p.grounded = p.tileGround = on; p.onOneWay = false; p.onPartner = false; p.lastVy = on ? 0 : p.vy;
    }
  },
  liftTick(st, dt) {
    const cfg = st.cfg, L = st.lift, D = L.D, M = MODES.lava; L.t += dt;
    const u = clamp((L.t - cfg.sealShake) / cfg.sealTime, 0, 1), e = u * u * (3 - 2 * u), y = L.y0 + (L.y1 - L.y0) * e;
    D.v = (y - D.y) / dt; D.y = y; D.spin += -D.v * dt * 0.012;
    if (L.t < cfg.sealShake && !reduceMotion) G.shake = Math.max(G.shake, 0.1); if (L.t >= cfg.sealShake && L.t - dt < cfg.sealShake) { Sfx.play('lavaSurge'); Cam.kick(0, 14); }
    M.carry(st, dt, D, D.x0 + 3, D.x1 - 3);
    st.lavaY = Math.min(st.lavaY + 60 * dt, Math.max(st.lavaY - 420 * dt, D.y + 100));
    if (u >= 1) {
      const next = st.secs[st.sec + 1]; D.state = 'set'; D.v = 0;
      for (let k = 0; k < 4; k++) st.tall[next.floorR][D.c + k] = '#';
      const cp = { r: next.floorR - 1, at: [[D.c + 1, next.floorR - 1], [D.c + 2, next.floorR - 1]], seen: [true, true], lit: true, start: true, sec: st.sec + 1 };
      st.cps.splice(st.cpIdx + 1, 0, cp); M.setCp(st, st.cpIdx + 1);
      st.phase = 'climb'; st.lift = null; Sfx.play('lavaClunk'); FX.dust((D.x0 + D.x1) / 2, D.y, 0, 16, 'rgba(224,200,180,0.8)'); rumble(0, 0.5, 0.3, 160); rumble(1, 0.5, 0.3, 160);
      M.enterPart(st, st.sec + 1);
    }
  },
  setCp(st, z) {
    const cp = st.cps[z]; cp.lit = true; st.cpIdx = z;
    st.cp = cp.at.map(([c, r]) => ({ c, r }));
    G.spawnPts = cp.at.map(([c, r]) => ({ x: c * T + (T - PW) / 2, y: (r + 1) * T - PH }));
  },
  /* ---------- masks, rocks, loose slabs ---------- */
  // dizzy for a moment and knocked away (dir: which way), never more than that
  knock(p, dir, soot) {
    const st = G.mst; if (p.stun > 0 || st.soot[p.id] > 5.2) return;
    p.stun = 0.5; p.knockT = 0.4; p.vx = dir * 210; p.vy = -230; p.grounded = false; st.singes[p.id]++; if (soot) st.soot[p.id] = 6;
    Sfx.play(soot ? 'lavaSizzle' : 'bonk'); rumble(p.id, 0.5, 0.5, 180); FX.smoke(p.x + p.w / 2, p.y + 6, 6, 'rgba(60,50,58,0.7)', 8);
  },
  // 0 resting, 1 eyes glow (and how far along, 0..1), 2 fire
  maskAt(st, m, t = st.clock) { const c = LAVA, u = ((t + m.t0) % c.maskBeat + c.maskBeat) % c.maskBeat, a = c.maskBeat - c.maskGlow - c.maskFire; return u < a ? [0, u / a] : u < a + c.maskGlow ? [1, (u - a) / c.maskGlow] : [2, (u - a - c.maskGlow) / c.maskFire]; },
  masksTick(st) {
    for (const m of st.masks) {
      if (m.sec !== st.sec) { m.now = 0; continue; }
      const [k, u] = MODES.lava.maskAt(st, m), near = Cam.see(m.side ? (LAVA.off + 30) * T : (LAVA.off + 1) * T, m.r * T, 60); if (k !== m.now && near) Sfx.play(k === 1 ? 'lavaMask' : k === 2 ? 'lavaFire' : 'lavaThaw'); m.now = k; m.u = u;
      if (k !== 2 || u > 0.9) continue;
      const x0 = m.side ? (LAVA.off + 31 - m.reach) * T : (LAVA.off + 1) * T, x1 = x0 + m.reach * T, len = Math.min(1, u * 5) * m.reach * T, a = m.side ? x1 - len : x0, b = m.side ? x1 : x0 + len;
      for (const p of G.players) if (p.alive && p.x + p.w > a && p.x < b && p.y + p.h > m.r * T + 5 && p.y < m.r * T + T - 5) MODES.lava.knock(p, m.side ? -1 : 1, true);
    }
  },
  // where a thing falling at x comes down: the first rock, plank or step under the top of the picture
  landing(x) { const st = G.mst, c = Math.floor(x / T); for (let r = Math.max(1, Math.floor((Cam.y + 40) / T)); r < st.N; r++) { const ch = st.tall[r][c]; if (ch !== '.') return r * T; if (r * T > st.lavaY) return st.lavaY; } return st.lavaY; },
  rocksTick(st, dt) {
    const cfg = st.cfg, ps = G.players, M = MODES.lava; if (!cfg.rocks) return;
    st.rockT -= dt;
    if (st.rockT <= 0 && G.introT <= 0) {
      const live = ps.filter(p => p.alive); st.rockT = cfg.rocks * (0.75 + 0.5 * M.rand());
      if (live.length) { const p = live[st.rockN++ % live.length], x = clamp(p.x + p.w / 2 + p.vx * 0.5 + (M.rand() - 0.5) * 50, (LAVA.off + 1.6) * T, (LAVA.off + 30.4) * T); st.rocks.push({ x, y: null, t: 0, r: 11 + M.rand() * 5, seed: st.rockN, land: M.landing(x) }); Sfx.play('lavaWhistle'); }
    }
    for (const q of st.rocks) {
      q.t += dt;
      if (q.y === null) { q.land = M.landing(q.x); if (q.t >= cfg.rockWarn - (q.land - Cam.y) / cfg.rockV) q.y = Cam.y - 40; continue; }
      q.y += cfg.rockV * dt;
      for (const p of ps) if (p.alive && Math.abs(p.x + p.w / 2 - q.x) < cfg.rockR && Math.abs(p.y + p.h / 2 - q.y) < cfg.rockR + 6) { M.knock(p, Math.sign(p.x + p.w / 2 - q.x) || 1, false); q.hit = true; }
      const ch = tile(Math.floor(q.x / T), Math.floor((q.y + q.r * 0.6) / T));
      if (q.hit || ch !== '.' || q.y > st.lavaY) {
        q.done = true; if (q.y > st.lavaY) lavaPlop(q.x, st.lavaY, 0.8); else { FX.shards(q.x, q.y, 10, ['#4a3a44', '#6a5460', '#ff8a3d'], 260); FX.dust(q.x, q.y + 6, 0, 8, 'rgba(120,100,104,0.7)'); FX.sparks(q.x, q.y, 6, '#ff9a4a'); }
        Sfx.play('crumble'); if (!reduceMotion) G.shake = Math.max(G.shake, 0.08);
      }
    }
    st.rocks = st.rocks.filter(q => !q.done);
  },
  slabsTick(st, dt) {
    const cfg = st.cfg;
    for (const q of st.slabs) {
      if (!q.on || q.sec !== st.sec) continue;
      const y = q.r * T;
      if (q.t <= 0 && st.lavaY < y + cfg.slabGap) { q.t = 0.001; Sfx.play('crumble'); }
      if (q.t > 0 && (q.t += dt) > cfg.slabShake) {
        q.on = false; q.t = 0; for (let c = q.c0; c <= q.c1; c++) st.tall[q.r][c] = '.';
        st.bits.push({ q, x: q.c0 * T, y, w: (q.c1 - q.c0 + 1) * T, vy: 20, a: 0, va: (hash(q.seed, 5) % 100 / 100 - 0.5) * 1.6 });
      }
    }
  },
  // things that only fall and splash
  bitsTick(st, dt) {
    for (const b of st.bits) { b.vy += 1300 * dt; b.y += b.vy * dt; b.a += b.va * dt; if (b.y > st.lavaY + 10) { b.done = true; lavaPlop(b.x + b.w / 2, st.lavaY, 1.4); Sfx.play('lavaSizzle'); } }
    st.bits = st.bits.filter(b => !b.done);
  },
  tick(st, dt) {
    const cfg = st.cfg, ps = G.players, M = MODES.lava, sec = st.sec;
    if (st.flashT > 0) st.flashT -= dt;
    for (const k of [0, 1]) if (st.waitT[k] > 0) st.waitT[k] -= dt;
    // the "Hot toes!" beat: everything holds still, then both go back to the checkpoint
    if (st.beatT > 0) {
      for (const p of ps) { p.pendingJump = false; p.jumpBuf = 0; }
      st.beatT -= dt;
      if (st.beatT <= 0) { st.beatT = 0; M.resetTo(st); }
      return;
    }
    // kids hold ▼ to "press harder", so ▼ never drops you through a plank while you stand on a button or star
    for (const p of ps) {
      if (!p.alive || !p.grounded || !p.onOneWay) continue;
      if (st.buttons.some(b => b.plank && M.standingOn(p, b.c, b.r)) || st.twins.some(tw => tw.plank && M.standingOn(p, tw.c, tw.r))) p.downLatch = true;
    }
    const yb = ps.map(p => p.y);
    M.move(dt);
    M.leash(st, yb, dt);
    if (G.introT <= 0) st.towerT += dt;
    // --- buttons (owner only) ---
    for (const b of st.buttons) {
      if (b.sec !== sec) continue;
      const p = ps[b.owner], q = ps[1 - b.owner], gr = st.groups[b.group];
      const on = M.standingOn(p, b.c, b.r);
      if (on && !b.down) {
        FX.dust(b.c * T + T / 2, b.r * T + 26, 0, 5, 'rgba(224,200,180,0.7)');
        if (b.hold || !b.latched) {   // a press that does something (a latch's first, every plate press) counts and chimes
          st.presses[b.owner]++; Sfx.play('lavaPress', b.owner); rumble(b.owner, 0.1, 0.35, 80);
          if (gr && gr.state === 'hidden') { const c0 = gr.cells[0]; st.zips.push({ x0: b.c * T + T / 2, y0: b.r * T + 20, x1: c0.c * T + T / 2, y1: c0.r * T + T / 2, t: 0, col: PCOL[gr.holder] }); }
        }
      }
      // stepping off a chain plate while the partner stands on its blocks
      if (b.hold && b.down && !on && !b.hook && gr && M.onGroup(q, gr)) M.hintOnce('stay' + b.group, b.owner, 'Stay on it!');
      if (b.hold && b.down && !on && b.heldT > 0.5) b.lets = (b.lets || 0) + 1;
      b.down = on;
      // the partner on your button: nothing happens (a wiggle and a "nope")
      const qOn = M.standingOn(q, b.c, b.r);
      if (qOn && !b.odown) { b.wig = 0.3; Sfx.play('lavaNope', q.id); }
      b.odown = qOn;
      if (!gr) continue;
      // it went wrong here a few times already (burnt toes, or the owner wandered off and the steps went): the plate hooks itself in once it was held for a moment, so nobody has to
      // start again and again because the partner can't keep still
      if (b.hold) {
        b.heldT = on ? b.heldT + dt : 0;
        if (!b.hook && b.heldT > cfg.hookTime && (b.lets >= cfg.hookLets || (st.triesAt === st.cpIdx && st.tries >= cfg.hookAfter))) {
          b.hook = true; b.wig = 0.3; st.hooked = (st.hooked || 0) + 1; Sfx.play('lavaHook'); rumble(b.owner, 0.3, 0.5, 120); FX.dust(b.c * T + T / 2, b.r * T + 24, 0, 6, 'rgba(255,214,150,0.8)');
          M.hintOnce('hook', b.owner, 'It holds by itself now!');
        }
        M.setGroup(gr, on || b.hook);
      }
      else if (on && !b.latched) { b.latched = true; M.setGroup(gr, true); }
    }
    // standing on the partner's button for a moment: tell them whose it is (once)
    for (const q of ps) {
      const theirs = st.buttons.some(b => b.owner !== q.id && !b.latched && M.standingOn(q, b.c, b.r)) || st.twins.some(tw => tw.owner !== q.id && M.standingOn(q, tw.c, tw.r));
      st.nopeT[q.id] = theirs ? st.nopeT[q.id] + dt : 0;
      if (st.nopeT[q.id] >= cfg.nopeHint) M.hintOnce('nope' + q.id, q.id, 'That’s ' + NAMES[1 - q.id] + '’s button!');
    }
    // --- groups: build one cell per buildStep, in order; a cell the player it holds is standing in is skipped and pops in
    //     as soon as they move (after blockHint s: a "scoot over" hint, an arrow and a soft bloop); fade ---
    for (const gr of Object.values(st.groups)) {
      if (gr.sec !== sec) continue;
      for (const cl of gr.cells) { if (cl.flash > 0) cl.flash -= dt; if (cl.on) cl.t += dt; }
      if (gr.state === 'building') {
        gr.buildT += dt;
        const want = Math.min(gr.cells.length, 1 + Math.floor(gr.buildT / cfg.buildStep));
        gr.waitK = -1;
        for (let k = 0; k < Math.min(want, gr.cells.length); k++) {
          const cl = gr.cells[k];
          if (cl.on) continue;
          if (M.cellBlockedFor(cl, gr.tile)) { if (gr.waitK < 0) gr.waitK = k; continue; }
          M.buildCell(gr, cl);
        }
        if (gr.waitK >= 0) {
          const was = gr.blockT;
          gr.blockT += dt;
          if (gr.blockT >= cfg.blockHint && M.liftHolder(gr, ps[gr.holder])) {
            // standing in it for a moment: the step pops in under your feet and lifts you up ("boing")
            for (let k = gr.waitK; k < Math.min(want, gr.cells.length); k++) { const cl = gr.cells[k]; if (!cl.on && !M.cellBlockedFor(cl, gr.tile)) M.buildCell(gr, cl); }
            gr.waitK = gr.cells.findIndex((cl, k) => k < want && !cl.on);
            st.lifts++; Sfx.play('lavaBoing', gr.holder); rumble(gr.holder, 0.15, 0.3, 90);
            if (gr.waitK < 0) gr.blockT = 0;
          } else {
            if (was < cfg.blockHint && gr.blockT >= cfg.blockHint) {   // nowhere to be lifted to: say "scoot over" (+ an arrow)
              M.hintOnce('blk' + gr.g, gr.holder, 'Scoot over! Your step pops in here');
              Sfx.play('lavaBloop', gr.holder); rumble(gr.holder, 0, 0.2, 60);
            }
            if (gr.blockT >= cfg.blockHint) gr.blkDir = M.blockDir(gr, ps[gr.holder]);
          }
        } else gr.blockT = 0;
        if (gr.cells.every(cl => cl.on)) {
          gr.state = 'on';
          if (gr.fresh > 0) { Sfx.play('lavaReady', gr.holder); rumble(gr.holder, 0, 0.3, 90); if (sec === 0) M.hint(gr.holder, 'Your steps!', { group: gr }); }
        }
      } else if (gr.state === 'fading') {
        gr.fadeT -= dt; gr.waitK = -1; gr.blockT = 0;
        if (gr.fadeT <= 0) { M.hideGroup(gr); Sfx.play('lavaFade'); }
      }
    }
    // --- star buttons -> the chains (both owners on their own star together for twinHold) ---
    for (const tw of st.twins) {
      if (tw.sec !== sec) continue;
      const p = ps[tw.owner], q = ps[1 - tw.owner];
      const on = M.standingOn(p, tw.c, tw.r);
      if (on && !tw.down && !st.hatchOpen) { st.presses[tw.owner]++; Sfx.play('lavaStar', tw.owner); rumble(tw.owner, 0.1, 0.35, 80); FX.glint(tw.c * T + T / 2, tw.r * T + 18, C.gold); }
      tw.down = on;
      const qOn = M.standingOn(q, tw.c, tw.r);
      if (qOn && !tw.odown) { tw.wig = 0.3; Sfx.play('lavaNope', q.id); }
      tw.odown = qOn;
    }
    if (st.twins.length && !st.hatchOpen && st.twins[0].sec === sec) { if (st.twins.every(tw => tw.down)) { st.twinT += dt; if (st.twinT >= cfg.twinHold) M.openHatch(); } else st.twinT = 0; }
    // --- ice pops: freeze the lava (resets to `freeze` s, doesn't stack) ---
    for (const ic of st.icePops) {
      if (ic.got || !ps.some(p => p.alive && rectHit(p, ic.x - 12, ic.y - 12, 24, 24))) continue;
      ic.got = true; st.ices++; st.freezeT = cfg.freeze;
      Sfx.play('lavaFreeze'); rumble(0, 0.1, 0.25, 120); rumble(1, 0.1, 0.25, 120); FX.shards(ic.x, ic.y, 10, ['#bff0ff', '#ffffff', '#7fd4f2'], 220); FX.ring(ic.x, ic.y, 60, '#d8f6ff', 4, 0.4);
    }
    // --- team checkpoints (forward only, lit once both have stood on it) ---
    for (const p of ps) {
      if (!p.alive || !p.grounded || !p.tileGround) continue;
      const fr = Math.round((p.y + p.h) / T);
      if (Math.abs(p.y + p.h - fr * T) > 1.5) continue;
      const r = fr - 1, k = p.id;
      for (let z = st.cpIdx + 1; z < st.cps.length; z++) {
        const cp = st.cps[z];
        if (r !== cp.r || cp.seen[k]) continue;
        cp.seen[k] = true;
        if (cp.seen[0] && cp.seen[1]) {
          st.cpHits++; M.setCp(st, z);
          Sfx.play('lavaCheck', 1); rumble(0, 0, 0.3, 90); rumble(1, 0, 0.3, 90);
          for (const [cc, rr0] of cp.at) FX.sparks(cc * T + T / 2, rr0 * T - 8, 9, '#ffd76a', -1.57, 0.9, 190);
          if (cp.sec > st.sec) { M.enterPart(st, cp.sec); return; }
        } else Sfx.play('lavaCheck', 0.75);
        break;
      }
    }
    // --- the round stone at the top: both on it, and up it goes ---
    const D = st.secs[st.sec].seal;
    if (D && D.state === 'rest') {
      const on = ps.map(p => M.onSeal(p, D)); D.on = on;
      if (on[0] && on[1] && (!D.ride || st.hatchOpen)) { st.sealT += dt; if (st.sealT >= cfg.sealHold) { st.sealT = 0; if (D.ride) M.rideStart(st, D); else M.liftStart(st, D); return; } } else st.sealT = 0;
    }
    M.masksTick(st); M.rocksTick(st, dt); M.slabsTick(st, dt);
    // --- AFK, hold ▼ to hop back (a press that started where it may count; never on a button/plate/star), auto-return ---
    for (const p of ps) {
      const i = p.input, k = p.id;
      st.afk[k] = (i.left || i.right || i.jump || i.down || i.up) ? 0 : st.afk[k] + dt;
      // (no hopping back into the lava: once it has reached the checkpoint the only way is up)
      const still = p.alive && p.grounded && !i.left && !i.right && !p.onOneWay && !M.onAnyButton(p), canHold = still && !M.cpHot(st);
      if (i.down && !st.prevDown[k]) { st.downOk[k] = canHold; if (still && !canHold) { M.hint(k, 'Too hot down there! Climb!', { life: 1.6 }); Sfx.play('lavaNope', k); } }
      if (!i.down || !canHold) st.downOk[k] = false;
      st.prevDown[k] = i.down;
      if (st.downOk[k]) {
        st.downT[k] += dt;
        if (st.downT[k] >= cfg.returnHold) { st.downOk[k] = false; M.hopBack(p); }
      } else st.downT[k] = 0;
      if (p.alive && Math.floor((p.y + p.h - 1) / T) > st.cp[k].r + cfg.autoRows) {
        st.lowT[k] += dt;
        if (st.lowT[k] >= cfg.lowHint) M.hintOnce('low' + k, k, 'Hold ' + lavaKey(k) + ' to hop back up');
        if (st.lowT[k] >= cfg.autoReturn) M.hopBack(p);
      } else st.lowT[k] = 0;
    }
    st.paused = Math.min(st.afk[0], st.afk[1]) > cfg.afkPause;
    // one player gone for a while (no input for afkPause s, and not standing on their own button/plate/star) while the other
    // one stands where they got to (their highest point) and has not climbed for waitStill s: the lava waits (and backs off
    // to a fair gap), so the partner waiting for them isn't burned for it
    for (const p of ps) {
      const feet = p.y + p.h;
      if (p.alive && p.grounded && feet < st.best[p.id] - T / 2) { st.best[p.id] = feet; st.sinceUp[p.id] = 0; }
      else st.sinceUp[p.id] += dt;
    }
    st.waitingFor = -1;
    if (!st.paused) for (const p of ps) {
      const o = ps[1 - p.id], atBest = o.alive && o.y + o.h <= st.best[o.id] + T;   // the other one is up where they got to, not fumbling below it
      if (st.afk[p.id] > cfg.afkPause && !(p.alive && M.onOwnButton(p)) && atBest && st.sinceUp[o.id] >= cfg.waitStill) st.waitingFor = p.id;
    }
    // --- the lava: waits for the card and its delay, then freeze / AFK pause / surges / assist / catch-up, capped ---
    const feet = ps.map(p => (p.alive ? p.y + p.h : (st.cp[p.id].r + 1) * T)), lowFeet = Math.max(...feet);
    if (G.introT <= 0) {
      if (st.wait > 0) st.wait -= dt;
      else if (st.freezeT > 0) { st.freezeT -= dt; if (st.freezeT <= 0) { st.freezeT = 0; Sfx.play('lavaThaw'); } }
      else if (!st.paused) {
        if (!st.started) { st.started = true; st.startT = cfg.startMsg; Sfx.play('lavaStart'); }
        let v = cfg.speed;
        if (cfg.surge && st.waitingFor < 0 && st.towerT >= cfg.surgeStart) {
          st.surgeT -= dt;
          if (st.surgeT <= cfg.surge.warn && !st.warned) { st.warned = true; Sfx.play('lavaRumble'); rumble(0, 0.15, 0.45, 400); rumble(1, 0.15, 0.45, 400); }
          if (st.surgeT <= 0 && st.lavaY - lowFeet < cfg.nearGap) { st.surgeT = 2; st.warned = false; }   // not when it is at their heels already
          else if (st.surgeT <= 0) {
            st.surging = cfg.surge.time; st.surgeT = cfg.surge.every; st.warned = false;
            Sfx.play('lavaSurge'); rumble(0, 0.5, 0.6, 400); rumble(1, 0.5, 0.6, 400);
            if (!reduceMotion) G.shake = Math.max(G.shake, 0.12);
          }
          if (st.surging > 0) { st.surging -= dt; v = cfg.surge.speed; }
        } else if (cfg.surge && st.surging > 0) { st.surging -= dt; v = cfg.surge.speed; }
        v *= st.assist;
        // the closer it is to the lower player's feet, the slower it creeps: a close shave is scary, but there is time to jump
        { const gap = st.lavaY - lowFeet; if (gap < cfg.nearGap) v *= cfg.nearMul + (1 - cfg.nearMul) * clamp(gap / cfg.nearGap, 0, 1); }
        // catch-up: never more than about half a screen below the lower player
        if (st.lavaY - lowFeet > cfg.catchGap) v *= cfg.catchMul;
        if (st.waitingFor >= 0) {   // waiting for the gone player: hold still and ease back to a fair gap below the lowest player
          v = 0; st.surging = 0; const back = Math.min(st.startY, lowFeet + cfg.sinkGap);
          if (st.lavaY < back) st.lavaY = Math.min(back, st.lavaY + cfg.waitBack * dt);
        } else st.lavaY = Math.min(st.lavaY, lowFeet + cfg.catchMax);
        st.lavaY = Math.max(st.capY, st.lavaY - v * dt);
      }
      // plate shield: whoever holds a chain plate is never punished for it
      // (and the lava sinks to holdShield under them, so stepping off the plate later leaves time to get away)
      for (const b of st.buttons) if (b.hold && b.down) {
        const q = ps[b.owner], f = q.y + q.h;
        if (st.lavaY < f + cfg.holdShield) st.lavaY = Math.min(f + cfg.holdShield, Math.max(st.lavaY + cfg.shieldSink * dt, f + cfg.shieldMin));
      }
    }
    // --- ouch + closest call ---
    for (const p of ps) {
      if (!p.alive) continue;
      const gap = st.lavaY - (p.y + p.h);
      // a close call only counts once it is over and the player got away (an ouch is not a close call)
      if (gap > -cfg.killDepth && st.started && !M.shielded(p)) st.near[p.id] = Math.min(st.near[p.id], Math.max(0, gap));
      if (gap >= cfg.heatGap) M.nearDone(st, p.id);
      if (gap <= -cfg.killDepth && !M.shielded(p)) { M.touch(p); break; }
    }
  },
  // feedback that moves with the game clock: timers, heat warnings, bubbles, embers (cosmetic)
  fx(dt) {
    const st = G.mst, cfg = st.cfg, R = MODES.lava.rand, frozen = st.freezeT > 0, v = Cam.view(), seen = st.lavaY < v.y + v.h + 10;
    if (st.startT > 0) st.startT -= dt;
    if (st.breatherT > 0) st.breatherT -= dt;
    for (const b of st.buttons) if (b.wig > 0) b.wig -= dt;
    for (const tw of st.twins) if (tw.wig > 0) tw.wig -= dt;
    for (let i = st.zips.length - 1; i >= 0; i--) if ((st.zips[i].t += dt) >= 0.2) st.zips.splice(i, 1);
    for (const p of G.players) {
      const k = p.id, h = st.hints[k];
      if (st.soot[k] > 0) st.soot[k] -= dt;
      if (h && (h.t += dt) >= h.life) st.hints[k] = null;
      if (st.hotCD[k] > 0) st.hotCD[k] -= dt;
      const hot = p.alive && !frozen && st.phase === 'climb' && G.introT <= 0 && st.lavaY - (p.y + p.h) < cfg.heatGap && !MODES.lava.shielded(p);
      if (hot && !st.heat[k] && st.hotCD[k] <= 0) { Sfx.play('lavaHot', k); rumble(k, 0, 0.25, 80); st.hotCD[k] = 1.2; }
      st.heat[k] = hot;
    }
    if (st.bubSnd > 0) st.bubSnd -= dt;
    if (frozen || !seen) st.bubbles.length = 0;
    else {
      st.bubT -= dt;
      const every = st.warned ? 0.05 : 0.14;
      while (st.bubT <= 0) { st.bubT += every; if (st.bubbles.length < 60) st.bubbles.push({ x: v.x + R() * v.w, d: 6 + R() * 26, r: 2.5 + R() * R() * 8 }); }
    }
    for (let i = st.bubbles.length - 1; i >= 0; i--) {
      const b = st.bubbles[i];
      b.d -= 30 * dt;
      if (b.d > -b.r * 0.5) continue;
      st.bubbles.splice(i, 1);
      for (const s of [-1, 1]) st.embers.push({ x: b.x + s * 2, y: st.lavaY - 4, vx: s * (20 + R() * 25), vy: -60 - R() * 60, life: 0.45, max: 0.45, size: 2.2, col: '#ffcf6b', grav: 340 });
      if (st.bubSnd <= 0) { Sfx.play('lavaBubble'); st.bubSnd = 0.5; }
    }
    if (!frozen && !reduceMotion) {
      st.embT -= dt;
      while (st.embT <= 0) { st.embT += cfg.chase ? 0.05 : 0.12; const life = 1.8 + R() * 2; st.embers.push({ x: v.x + R() * v.w, y: Math.min(st.lavaY - 2, v.y + v.h + 10), vx: (R() * 2 - 1) * 24, vy: -50 - R() * 90, life, max: life, size: 1.2 + R() * 1.6, col: R() < 0.4 ? '#ffd98a' : '#ff9a3d', grav: 0, sway: R() * 6 }); }
    }
    for (let i = st.embers.length - 1; i >= 0; i--) {
      const e = st.embers[i];
      if ((e.life -= dt) <= 0) { st.embers.splice(i, 1); continue; }
      e.vy += e.grav * dt; e.x += (e.vx + (e.sway ? Math.sin(st.clock * 2.4 + e.sway) * 22 : 0)) * dt; e.y += e.vy * dt;
    }
    if (st.embers.length > 150) st.embers.splice(0, st.embers.length - 150);
  },
  nearDone(st, k) { st.closest[k] = Math.min(st.closest[k], st.near[k]); st.near[k] = 999; },
  onRespawn(p) {
    const st = G.mst;
    MODES.lava.fixSpawn(p);
    if (st.ouchHint[p.id]) { st.ouchHint[p.id] = false; MODES.lava.hint(p.id, 'Ouch! Hot toes!', { life: 1.6, always: true }); }
  },
  // a block may have appeared on the checkpoint: slide to the nearest free spot on that row (right first), then rows above
  fixSpawn(p) {
    const free = (x, y) => {
      const c1 = Math.floor(x / T), c2 = Math.floor((x + PW - 0.01) / T), r1 = Math.floor(y / T), r2 = Math.floor((y + PH - 0.01) / T);
      for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) if (solidFor(tile(c, r), p)) return false;
      return true;
    };
    if (free(p.x, p.y)) return;
    for (let dr = 0; dr <= 3; dr++) for (let k = 1; k <= 8; k++) for (const s of [1, -1]) {
      const x = p.x + s * k * T, y = p.y - dr * T;
      if (free(x, y)) { p.x = x; p.y = y; return; }
    }
  },
};
Sfx.extra.lavaPress = function (pitch) { this.tone(520 * pitch, 0.05, 'square', 0.04); this.tone(780 * pitch, 0.09, 'triangle', 0.04, null, 0.04); };
Sfx.extra.lavaBlock = function () { const n = Math.min(12, (G.mst && G.mst.popN) || 0); this.tone(392 * Math.pow(2, n / 12), 0.07, 'triangle', 0.045); };
Sfx.extra.lavaReady = function (pitch) { [784, 988, 1175].forEach((f, i) => this.tone(f * pitch, 0.09, 'triangle', 0.05, null, i * 0.06)); };
Sfx.extra.lavaBlink = function () { this.tone(700, 0.03, 'square', 0.02); this.tone(700, 0.03, 'square', 0.02, null, 0.12); };
Sfx.extra.lavaHook = function () { this.tone(190, 0.16, 'square', 0.03, 120); this.tone(760, 0.1, 'triangle', 0.05, 520); };
Sfx.extra.lavaFade = function () { this.tone(520, 0.12, 'triangle', 0.035, 260); };
Sfx.extra.lavaSizzle = function () { this.tone(1400, 0.3, 'sawtooth', 0.018, 300); this.tone(90, 0.35, 'square', 0.03, 50, 0.03); };
Sfx.extra.lavaHot = function () { this.tone(990, 0.04, 'square', 0.02); this.tone(990, 0.04, 'square', 0.02, null, 0.09); };
Sfx.extra.lavaStart = function () { this.tone(110, 0.45, 'sawtooth', 0.035, 165); this.tone(70, 0.5, 'triangle', 0.06, 55, 0.05); };
Sfx.extra.lavaRumble = function () { [0, 0.07, 0.14, 0.21, 0.28].forEach((d, i) => this.tone(75 - i * 5, 0.09, 'square', 0.04, 50, d)); };
Sfx.extra.lavaSurge = function () { this.tone(120, 0.6, 'sawtooth', 0.04, 260); this.tone(60, 0.6, 'triangle', 0.07, 90); };
Sfx.extra.lavaFreeze = function () { [1319, 1568, 2093].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.05, null, i * 0.05)); this.tone(2637, 0.35, 'sine', 0.02, 1319, 0.15); };
Sfx.extra.lavaThaw = function () { this.tone(330, 0.3, 'sine', 0.04, 660); };
Sfx.extra.lavaStar = function (pitch) { this.tone(880 * pitch, 0.08, 'triangle', 0.05); this.tone(1320 * pitch, 0.1, 'triangle', 0.04, null, 0.06); };
Sfx.extra.lavaHatch = function () { this.play('crumble'); [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.05, null, 0.15 + i * 0.07)); };
Sfx.extra.lavaCheck = function (pitch) { this.tone(660 * pitch, 0.07, 'triangle', 0.045); this.tone(990 * pitch, 0.1, 'triangle', 0.045, null, 0.06); };
Sfx.extra.lavaPopBack = function (pitch) { this.tone(500 * pitch, 0.14, 'sine', 0.05, 1100 * pitch); };
Sfx.extra.lavaBreather = function () { [784, 659, 523, 392].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.045, null, i * 0.11)); };
Sfx.extra.lavaBubble = function () { this.tone(170 + MODES.lava.rand() * 90, 0.05, 'sine', 0.012, 330); };
Sfx.extra.lavaNope = function (pitch) { this.tone(240 * pitch, 0.07, 'square', 0.03, 180 * pitch); };
Sfx.extra.lavaBoing = function (pitch) { this.tone(260 * pitch, 0.16, 'triangle', 0.05, 780 * pitch); this.tone(520 * pitch, 0.08, 'sine', 0.03, 1040 * pitch, 0.1); };
Sfx.extra.lavaBloop = function (pitch) { this.tone(330 * pitch, 0.12, 'sine', 0.045, 520 * pitch); this.tone(390 * pitch, 0.1, 'sine', 0.03, 620 * pitch, 0.13); };
Sfx.extra.lavaGem = function (pitch) { this.tone(1175 * pitch, 0.06, 'triangle', 0.04); this.tone(1760 * pitch, 0.14, 'sine', 0.035, null, 0.05); };
Sfx.extra.lavaGeyser = function () { this.tone(55, 0.7, 'sawtooth', 0.05, 90); this.tone(240, 0.6, 'sawtooth', 0.016, 900, 0.1); };
Sfx.extra.lavaClunk = function () { this.tone(110, 0.16, 'square', 0.06, 55); this.tone(70, 0.3, 'triangle', 0.08, 40, 0.03); };
Sfx.extra.lavaMask = function () { this.tone(140, 0.5, 'triangle', 0.045, 230); this.tone(210, 0.4, 'sine', 0.03, 350, 0.1); };
Sfx.extra.lavaFire = function () { this.tone(320, 0.55, 'sawtooth', 0.03, 120); this.tone(900, 0.4, 'sawtooth', 0.012, 260); };
Sfx.extra.lavaWhistle = function () { this.tone(1500, 0.7, 'sine', 0.022, 700); };
Sfx.extra.lavaErupt = function () { this.tone(48, 1.4, 'sawtooth', 0.07, 34); this.tone(130, 1, 'square', 0.03, 50, 0.05); this.tone(700, 0.9, 'sawtooth', 0.014, 200, 0.05); };
/* ===== end of the rules of MODES.lava ===== */

/* Pip & Bo - Level 37-3 Siege Tower Push (team, World 37 Medieval Tournament). Rebuilt December 2026: one night, one road. */
'use strict';

/* ===== 37-3 Siege Tower Push (mode 'siegetower', team, a long road from left to right) =====
   The baron stole the tournament trophy and shut himself in his castle. The squires bring a siege tower. Side view, one
   continuous road (world x to the right; GY - h(x) is the ground), painted by js/levels/world37/siege-art.js. The rooms
   are only stretches of that road: the tower rolls from one into the next.
   FIXED JOBS for the whole level:
   PIP, THE TOWER HERO: walks the decks and climbs the ladders (▲ ▼). The action does what is at hand: beats a fire out (3
     taps), bonks a boarder, swings the ram on deck 1 (hay wheels, barrels), shoots the ballista at the front of the top deck
     (tap as the sight crosses the mark), and HELD on the top deck swings the wet-hide roof over the tower (arrows, porridge).
     Shields hang at deck height: be on that deck as the tower passes.
   BO, THE PUSHER: ▶ push, ◀ brake (holds it on a hill), action = HEAVE (a lunge: smashes barricades, gains speed; every 1.5 s),
     ▼ duck behind the shield board (arrows, barrels) and scoop up shields from the road.
   THE ROAD
     1 The Camp        fire arrows, a barricade, the first volley, a watchtower that bars the road until the ballista fells it
     2 The Burning Hill  uphill: let go and it rolls back. Burning hay wheels (ram), barrels (duck), a second watchtower,
                       a trebuchet on the crest (stop short of the shadows)
     3 Runaway!        over the crest it goes by itself, a giant stone behind it. Bo's heels are the brake (◀ before a log), Pip runs
                       from side to side to keep it upright and ducks under the low oak boughs; at the broken bridge both press
                       at the lip: it FLIES over the moat (G.slow). Then out of the mud: heave in turns while the oil fire creeps up
     4 Under the Wall  porridge spouts, boarders from the wall, a turret that comes down, the gate: Pip lets the bridge fall while Bo
                       holds the tower; a rope hoists Bo up; both chase the baron along the battlements
   THE TOWER takes 6 hits (the hides on its front; two are nailed back at every checkpoint). None left: it falls apart and starts
     again from the last checkpoint (1.2 s, a round shutter). After two times in one part: gold wheels (it takes 10 hits, tilts less).
   MEDAL: time, hits, shields. IDLE: 12 s without a person pressing anything = a break.
   MODES.siegetower.plan(st) says what each job should do now; the prompts and the computer's brain read it. */
(() => {
  const K = TOURNEY, TAU = Math.PI * 2, A = () => TOURNEY.art, V = () => TOURNEY.siege, GY = 436;
  const S = {
    push: 108, heaveV: 214, heaveT: 0.55, heaveCd: 1.5, walk: 172, climbT: 0.34, tell: 1, rain: 1.1, knockT: 1.0, burnT: 9, taps: 3, raise: 0.14,
    hits: 6, boulderT: 1.7, boulderR: 48, barrelV: 170, hayV: 140, spoutOn: 1.3, spoutOff: 2.1, idleWait: 12, shields: 24, goldT: 190, silverT: 320,
    roll: 300, drag: 165, giant: 236, tilt: 0.5, reload: 0.75, sight: 2.5,
  };
  // the tower in its own frame: x from its middle, y up from the road
  const T = { half: 72, deck: [0, 86, 168, 250], lad: [-46, 46], bar: -106, wheel: [-46, 46], ball: 30, ram: 38, chock: -34, top: 308, rope: 118 };
  const PART = [140, 2150, 4760, 9760], LIP = 8840, BANK = 9200, MUD = 9330, OUT = 9750, WALL = 9930, GATE = 12100, STOP = GATE - 74 - T.half, END = 13120, HOLES = [[12440, 12530], [12800, 12904]], WALK = 250;
  const CP = [{ x: 140, k: 0 }, { x: 1200, k: 0 }, { x: 2150, k: 1 }, { x: 3420, k: 1 }, { x: 4790, k: 2, s: 'roll' }, { x: 6900, k: 2, s: 'roll' }, { x: MUD, k: 2, s: 'ditch' }, { x: 9800, k: 3 }, { x: 10860, k: 3 }, { x: 11420, k: 3 }];
  const rnd = (a, b) => a + Math.random() * (b - a), L01 = u => clamp(u, 0, 1), ease = u => u * u * (3 - 2 * u);

  /* ---------- the road ---------- */
  const KN = [[-1200, 0], [2060, 0], [2340, 26], [4250, 326], [4560, 350], [4830, 350], [5060, 326], [8480, -400], [8690, -412], [8840, -362], [8841, -470], [9760, -470], [9960, -430], [15000, -430]];
  const raw = x => { let i = 1; while (i < KN.length - 1 && x > KN[i][0]) i++; const [a, b] = [KN[i - 1], KN[i]]; return a[1] + (b[1] - a[1]) * L01((x - a[0]) / (b[0] - a[0])); };
  const HT = []; for (let x = -1000; x <= 14600; x += 10) { let s = 0, n = 0; const w = x > 8560 && x < 9560 ? 0 : 90; for (let q = -w; q <= w; q += 30) { s += raw(x + q); n++; } HT.push(s / n); }
  const h = x => { const q = clamp((x + 1000) / 10, 0, HT.length - 2), i = Math.floor(q); return HT[i] + (HT[i + 1] - HT[i]) * (q - i); };
  const slope = x => (h(x + 24) - h(x - 24)) / 48, gyAt = x => GY - h(x);

  /* ---------- what is on it ---------- */
  function script() {
    const L = [], add = (x, kind, o) => L.push(Object.assign({ x, kind, done: false }, o || {})), sh = (x, lvl) => add(x, 'shield', { lvl });
    // 1 the camp
    sh(430, 3); add(440, 'arrow', { lvl: 2, side: 1 }); add(700, 'barricade'); sh(900, 0); add(1000, 'volley'); sh(1130, 2); add(1210, 'barrel'); sh(1330, 1); add(1370, 'arrow', { lvl: 1, side: -1 });
    add(1480, 'barricade', { v: 1 }); sh(1690, 3); add(1990, 'target', { t: 'watch', hp: 2, y: 214, from: 520, gap: 3.6, n: 1 }); add(1900, 'boom', { of: 1990 });
    // 2 the hill
    sh(2360, 2); add(2470, 'barrel'); add(2620, 'hay'); sh(2760, 0); add(2900, 'volley'); sh(3060, 1); add(3420, 'target', { t: 'watch', hp: 2, y: 214, from: 520, gap: 3, n: 2 }); add(3330, 'boom', { of: 3420 });
    add(3580, 'hay'); add(3690, 'barrel'); sh(3790, 3); add(3900, 'arrow', { lvl: 2, side: -1 }); sh(4200, 2); add(4590, 'target', { t: 'treb', hp: 3, y: 120, from: 640, gap: 4.4, n: 0 }); sh(4680, 0);
    // 3 the runaway
    [5230, 5560, 5880, 6220, 6560, 6960, 7300, 7650, 7980, 8290].forEach((x, i) => add(x, 'log', { dir: i % 3 === 1 ? 1 : -1 })); [5400, 6050, 6730, 7470, 8130].forEach(x => add(x, 'arch'));
    ['fence', 'rick', 'privy', 'fence', 'stall', 'rick', 'privy', 'stall', 'fence', 'rick', 'stall'].forEach((w, i) => add(5110 + i * 306, 'smash', { w })); sh(5480, 3); sh(6500, 3); sh(7860, 3); for (const [x, y] of [[8960, 176], [9060, 206], [9160, 190]]) add(x, 'shield', { lvl: 9, y });
    // 4 under the wall
    sh(9950, 1); add(10080, 'volley'); add(10200, 'barricade'); add(10250, 'boarder', { side: 1 }); add(10400, 'spout'); sh(10500, 0); add(10560, 'boarder', { side: -1 }); add(10640, 'spout', { ph: 1.2 }); sh(10730, 2); add(10800, 'barrel');
    add(11310, 'target', { t: 'turret', hp: 3, y: 330, from: 520, gap: 3.2, n: 1 }); add(11190, 'boom', { of: 11310 }); add(11480, 'boarder', { side: 1 }); sh(11560, 1); add(11640, 'spout'); add(11700, 'volley'); sh(11760, 3); add(11800, 'boarder', { side: -1 });
    sh(12485, 8); sh(12852, 8);
    return L.sort((a, b) => a.x - b.x);
  }

  /* ---------- a stretch begins ---------- */
  function room(st, def, k) {
    const on = st.items && Math.abs(st.tx - PART[k]) < 260 && k > 0; st.k = k; st.rc = { bad: 0 }; st.gold = false; st.goldUsed = false; K.fx(st); words(st);
    if (!on) { st.sh = new Set(); st.shields = st.shields || 0; fresh(st, PART[k]); st.cp = CP.findIndex(c => c.k === k); place(st); frame(st, 0, true); if (k === 0) Lens.cut(1.8, 400, 330); }
    st.irisIn = 0;
  }
  function fresh(st, from) { // the road ahead as it was; behind us it stays as we left it
    st.items = script(); for (const it of st.items) { if (it.x < from - 30 || it.kind === 'shield' && st.sh.has(it.x)) it.done = it.gone = true; if (it.kind === 'target' && it.x < from + 30) { it.hp = 0; it.fall = 9; } if (it.kind === 'boom' && it.x < from) it.gone = true; }
  }
  function place(st) { // at the last checkpoint, whole again
    const c = CP[st.cp]; Object.assign(st, { tx: c.x, v: 0, tilt: 0, tv: 0, hits: S.hits + (st.gold ? 4 : 0), heave: 0, heaveCd: 0, roof: 0, stuck: [], fires: [], stones: [], rollers: [], arrows: [], bolts: [], bits: [], boards: [], volley: null, reload: 0, wheelA: st.wheelA || 0, state: 'go', sT: 0, fly: null, ditch: null, giant: null, hop: {}, bridge: { hold: 0, open: 0, pushT: -9 }, dash: null, strain: 0, ramT: 0, slowT: 0, wall: 0 });
    st.pu = { off: 0, duck: false, knock: 0, up: null }; st.he = { lvl: 3, x: 0, climb: null, face: 1, act: 0, knock: 0, duck: false, vx: 0 }; G.slow = 1; st.prevIn = [{}, {}];
    if (c.s === 'roll') startRoll(st); if (c.s === 'ditch') startDitch(st);
  }
  const WORD = { fire: 'douse', bonk: 'bonk', ram: 'ram', shoot: 'shoot', pull: 'pull', roof: 'roof' };
  function words(st) { const w = [st.he ? WORD[here(st)] || 'roof' : 'roof', st.state === 'ditch' || st.state === 'go' || !st.state ? 'heave' : 'jump']; if (st.state === 'dash') w[0] = w[1] = 'jump'; if (w.join() === st.lastW) return; st.lastW = w.join(); K.actLabels(w, w[0]); setActWords(w); }
  // what Pip's action does where they stand now
  function here(st) {
    const c = st.he; if (st.state === 'ditch') return 'pull'; if (fireAt(st, c)) return 'fire'; if (c.lvl === 3 && st.boards.some(b => b.on && Math.abs(b.x - c.x) < 40)) return 'bonk'; if (c.lvl === 1 && c.x > 0) return 'ram';
    return c.lvl === 3 && c.x > 6 && !st.volley && target(st) ? 'shoot' : 'roof';
  }
  const fireAt = (st, c) => st.fires.find(f => !f.out && f.lvl === c.lvl && Math.abs(f.x - c.x) < 44);
  const target = st => st.items.find(it => it.kind === 'target' && !it.done && it.hp > 0 && it.x - (st.tx + T.half) < it.from && it.x > st.tx);

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.items) return;
    K.track(st); st.waiting = ['go', 'roll', 'ditch', 'bridge', 'dash'].includes(st.state) && K.idle(st, dt, S.idleWait); st.clock += dt; st.sT += dt; st.irisIn = Math.max(0, st.irisIn - dt * 1.9);
    const P = G.players, edge = (id, k) => { const i = P[id].input, on = k === 'jump' ? (i.jump || i.up || P[id].pendingJump) : i[k], was = st.prevIn[id][k]; st.prevIn[id][k] = !!on; return on && !was; };
    st.edges = [0, 1].map(id => ({ jump: edge(id, 'jump'), down: edge(id, 'down'), act: P[id].pendingAct || edge(id, 'act') }));
    if (G.introT <= 0 && !st.waiting) {
      if (st.state === 'go' || st.state === 'roll' || st.state === 'ditch' || st.state === 'bridge') { st.T += dt; pip(st, dt); bo(st, dt); }
      if (st.state === 'go') { rollOn(st, dt); castle(st, dt); } else if (st.state === 'roll') runaway(st, dt); else if (st.state === 'fly') flyStep(st, dt); else if (st.state === 'ditch') { ditchStep(st, dt); fires(st, dt); }
      else if (st.state === 'bridge') { bridgeStep(st, dt); fires(st, dt); } else if (st.state === 'drop') dropStep(st, dt); else if (st.state === 'dash') dashStep(st, dt); else if (st.state === 'end') endStep(st, dt); else if (st.state === 'smash') smashStep(st, dt);
    }
    for (const p of P) { p.pendingJump = false; p.pendingAct = false; }
    for (const it of st.items) if (it.kind === 'target' && it.hp <= 0) it.fall += dt; words(st); K.tickFx(st, dt); bits(st, dt); frame(st, dt); mirror(st);
    if (st.state === 'go' && st.k < 3 && st.tx >= PART[st.k + 1] - 4) nextRoom();
  }

  /* ---------- Pip in the tower ---------- */
  function pip(st, dt) {
    const c = st.he, i = G.players[0].input, e = st.edges[0], roll = st.state === 'roll'; c.vx = 0; if (st.reload > 0) st.reload -= dt; if (st.ramT > 0) st.ramT -= dt; if (c.act > 0) c.act -= dt; let hold = false;
    if (c.knock > 0) { c.knock -= dt; c.duck = false; }
    else if (c.climb) { c.climb.t += dt; c.x = approach(c.x, c.climb.x, 190 * dt); if (c.climb.t >= S.climbT) { c.lvl = c.climb.to; c.climb = null; Sfx.play('siegetowerStep'); } }
    else {
      const job = here(st), dir = (i.right ? 1 : 0) - (i.left ? 1 : 0); c.duck = roll && !!i.down; if (dir) c.face = dir;
      hold = !!i.act && c.lvl === 3 && job === 'roof' && !roll && st.state === 'go'; const lo = -T.half + 14, hi = c.lvl === 0 ? T.rope : T.half - 14;
      if (!hold && !c.duck) { c.x = clamp(c.x + dir * S.walk * (roll ? 1.25 : 1) * dt, lo, hi); c.vx = dir * S.walk; }
      if (!hold && !roll) { const s = Math.abs(c.x - T.lad[0]) < 24 ? 0 : Math.abs(c.x - T.lad[1]) < 24 ? 1 : -1; // (a wide grip: nobody stops within a hand's breadth)
        const to = e.jump && c.lvl < 3 ? c.lvl + 1 : e.down && c.lvl > (st.state === 'ditch' ? 0 : 1) ? c.lvl - 1 : -1; if (to >= 0 && s >= 0) { c.climb = { from: c.lvl, to, t: 0, x: T.lad[s] }; Sfx.play('siegetowerClimb'); } }
      if (e.act && !roll) act(st, c, here(st)); // (asked again: the step just taken may have led away from the fire)
    }
    const was = st.roof; st.roof = clamp(st.roof + (hold ? dt : -dt) / S.raise, 0, 1); if (was < 1 && st.roof >= 1) { Sfx.play('siegetowerClunk'); Lens.kick(0, 3); }
    const wx = st.tx + c.x; if (c.lvl > 0 && !c.climb && c.knock <= 0 && !c.duck) for (const it of st.items) if (it.kind === 'shield' && !it.done && it.lvl === c.lvl && Math.abs(it.x - wx) < 30) got(st, it, it.x, gyAt(it.x) - T.deck[it.lvl] - 34);
  }
  function got(st, it, x, y) { it.done = it.gone = true; st.sh.add(it.x); st.shields++; Sfx.play('tourneyPop', 1 + st.shields * 0.02); A().fx(st, x, y, (X, Y) => { FX.glint(X, Y, '#ffe9a0', 16); FX.sparks(X, Y, 9, '#ffd76a'); }); }
  function act(st, c, job) {
    c.act = 0.24; const x = st.tx + c.x, y = gyAt(st.tx) - T.deck[c.lvl];
    if (job === 'fire') { const f = fireAt(st, c); f.taps++; f.hit = 0.16; Sfx.play('siegetowerSlap'); A().fx(st, st.tx + f.x, y - 12, (X, Y) => { FX.smoke(X, Y, 4, 'rgba(190,195,205,0.7)', 9); FX.sparks(X, Y, 5, '#ffb04a'); }); if (f.taps >= S.taps) { f.out = true; st.stats.fires++; Sfx.play('siegetowerHiss'); A().fx(st, st.tx + f.x, y - 14, (X, Y) => { FX.smoke(X, Y, 12, 'rgba(205,210,220,0.8)', 14); FX.word('Out!', X, Y - 26, '#d9ffd0', 17); }); } return; }
    if (job === 'bonk') { const b = st.boards.find(b => b.on && Math.abs(b.x - c.x) < 40); b.on = false; b.st = 'off'; b.t = 0; b.vx = (b.x < 0 ? -1 : 1) * 210 || 210; b.vy = -330; c.face = Math.sign(b.x - c.x) || 1; st.stats.bonks++; Sfx.play('siegetowerBonk'); hitStop(0.06); rumble(0, 0.5, 90); A().fx(st, st.tx + b.x, y - 34, (X, Y) => { FX.hit(X, Y, { k: 0.7, dir: b.x < 0 ? -2.4 : -0.7 }); FX.word('BONK!', X, Y - 24, '#ffe9a0', 22); }); return; }
    if (job === 'ram') { if (st.ramT > 0) return; st.ramT = 0.42; Sfx.play('siegetowerSwing'); const r = st.rollers.find(r => !r.out && r.x - (st.tx + T.half) < 144 && r.x > st.tx + 20); if (r) burstRoller(st, r, true); return; }
    if (job === 'shoot') { shoot(st); return; }
  }
  const aim = st => Math.sin(st.T * S.sight), wide = g => 0.44 + 0.14 * ((g && g.miss) || 0), onMark = st => Math.abs(aim(st)) < wide(target(st)); // (every miss makes the next shot a little easier)
  function shoot(st) {
    if (st.reload > 0) return; const g = target(st); if (!g) return; const a = aim(st), hit = Math.abs(a) < wide(g), x0 = st.tx + T.ball + 24, y0 = gyAt(st.tx) - T.deck[3] - 30, x1 = g.x, y1 = gyAt(g.x) - g.y + a * 74 * (hit ? 0.4 : 1); st.reload = S.reload; st.recoil = 1;
    st.bolts.push({ t: 0, T: Math.hypot(x1 - x0, y1 - y0) / 1250, x0, y0, x1, y1, g, hit }); st.stats.shots++; if (!hit) g.miss = (g.miss || 0) + 1; Sfx.play('siegetowerTwang'); Lens.kick(-6, 0); rumble(0, 0.4, 70); A().fx(st, x0, y0, (X, Y) => FX.dust(X, Y, -1, 4, 'rgba(230,220,200,0.6)'));
  }

  /* ---------- Bo at the bar ---------- */
  function bo(st, dt) {
    const u = st.pu, i = G.players[1].input, e = st.edges[1]; if (st.heaveCd > 0) st.heaveCd -= dt; if (st.heave > 0) st.heave -= dt;
    if (u.knock > 0) { u.knock -= dt; u.duck = false; return; }
    if (u.off < 0) { u.off = Math.min(0, u.off + 190 * dt); u.duck = false; if (u.off === 0) Sfx.play('siegetowerGrip'); return; }
    u.duck = !!i.down && st.state === 'go';
    if (st.state === 'go' && e.act && !u.duck) { if (st.heaveCd <= 0) { st.heave = S.heaveT; st.heaveCd = S.heaveCd; st.stats.heaves++; Sfx.play('siegetowerHeave'); rumble(1, 0.35, 90); A().fx(st, st.tx + T.bar - 8, gyAt(st.tx + T.bar), (X, Y) => FX.dust(X, Y, -1, 7, 'rgba(190,160,130,0.7)')); } }
    if (u.duck) for (const it of st.items) if (it.kind === 'shield' && !it.done && it.lvl === 0 && Math.abs(it.x - (st.tx + T.bar)) < 34) got(st, it, it.x, gyAt(it.x) - 16);
  }
  const atBar = st => st.pu.knock <= 0 && st.pu.off === 0;

  /* ---------- the tower rolls ---------- */
  function rollOn(st, dt) {
    const i = G.players[1].input, up = slope(st.tx), can = atBar(st) && !st.pu.duck, push = can && i.right, brake = can && i.left, front = st.tx + T.half, k = 1 - Math.max(0, up) * 2.1 + Math.max(0, -up) * 0.8;
    let goal = can && st.heave > 0 ? S.heaveV * Math.max(0.7, k) : push ? S.push * k : 0, stop = null;
    for (const it of st.items) {
      if (it.gone || it.x < st.tx) continue; if (it.x - front > 140) break;
      if (it.kind === 'barricade' && it.x - 44 - front < 5) { if (st.heave > 0) smashIt(st, it); else stop = it; }
      if (it.kind === 'boom' && it.x - 10 - front < 4) stop = it;
      if (it.kind === 'target' && it.t === 'treb' && it.hp > 0 && it.x - 128 - front < 4) stop = it;
    }
    if (stop) { goal = Math.min(goal, 0); if (st.v > 30) { Lens.kick(5, 0); Sfx.play('tourneyThump'); A().fx(st, front, gyAt(front) - 30, (X, Y) => FX.dust(X, Y, 0, 5)); } st.v = Math.min(st.v, 0); }
    if (goal > 0) st.v = approach(st.v, goal, (st.heave > 0 ? 620 : 260) * dt); else if (brake || stop && can && i.right) st.v = approach(st.v, 0, 320 * dt); else if (up > 0.03) st.v = Math.max(-74, st.v - up * 330 * dt); else st.v = approach(st.v, 0, 80 * dt);
    st.strain = push ? L01(up * 3 + (stop ? 1 : 0)) : 0; st.tx += st.v * dt; const lo = CP[st.cp].x; if (st.tx < lo) { st.tx = lo; if (st.v < -30) { Sfx.play('siegetowerClunk'); Lens.kick(-4, 2); } st.v = 0; }
    turn(st, dt); st.tilt += (Math.sin(st.tx * 0.05) * 0.008 * Math.min(1, Math.abs(st.v) / 60) - st.tilt) * Math.min(1, dt * 8);
    const c = CP[st.cp + 1]; if (c && c.k === st.k && !c.s && st.tx >= c.x) checkpoint(st);
    if (st.state === 'go' && st.k === 2 && st.tx < 5000) { st.cp = 4; startRoll(st, true); }
    if (st.k === 3 && st.tx >= STOP) { st.tx = STOP; st.v = 0; st.state = 'bridge'; st.sT = 0; st.fires.forEach(f => { f.out = true; }); Sfx.play('tourneyThump'); Lens.kick(8, 0); }
  }
  function turn(st, dt) { st.wheelA += st.v * dt / 23; if (Math.abs(st.v) > 20 && Math.random() < dt * Math.abs(st.v) / 34) Sfx.play('siegetowerSqueak'); if (Math.abs(st.v) > 60 && Math.random() < dt * Math.abs(st.v) / 16) A().fx(st, st.tx - 60, gyAt(st.tx - 60), (X, Y) => FX.dust(X, Y, -Math.sign(st.v), 2, 'rgba(170,145,125,0.55)')); }
  function checkpoint(st) { st.cp++; const max = S.hits + (st.gold ? 4 : 0); st.hits = Math.min(max, st.hits + 2); st.mend = 1; st.rc.bad = 0; Sfx.play('siegetowerCheck'); A().fx(st, st.tx + 72, gyAt(st.tx) - 160, (X, Y) => { FX.glint(X, Y, '#d9ffd0', 18); FX.word('Mended!', X, Y - 20, '#d9ffd0', 18); }); }
  function smashIt(st, it) {
    it.done = it.gone = true; const y = gyAt(it.x); st.stats.smashed++; hitStop(0.07); Lens.kick(9, 0); Lens.punch(0.05); rumble(1, 0.8, 160); Sfx.play('siegetowerSmash'); A().fx(st, it.x - 20, y - 34, (X, Y) => { FX.hit(X, Y, { k: 1.1, dir: -0.3 }); FX.shards(X, Y, 18, ['#8a5a32', '#c99c66', '#5e3a22'], 420); FX.dust(X, Y + 30, 0, 12); });
    for (let i = 0; i < 9; i++) bit(st, 'beam', it.x + rnd(-40, 30), y - rnd(10, 70), rnd(60, 360), rnd(-420, -140), rnd(20, 44));
  }

  /* ---------- the castle answers ---------- */
  const ahead = (st, it, d) => st.tx + T.half >= it.x - d;
  function castle(st, dt) {
    for (const it of st.items) {
      if (it.done || it.x > st.tx + 1200) continue;
      if (it.kind === 'volley' && !st.volley && ahead(st, it, 170)) { it.done = true; volley(st, 2, it.x + 300); }
      else if (it.kind === 'arrow' && ahead(st, it, 60)) { it.done = true; fireArrow(st, it.lvl, it.side * 30, st.tx + 640, gyAt(st.tx) - 330); }
      else if (it.kind === 'barrel' && ahead(st, it, 330)) { it.done = true; st.rollers.push({ k: 'barrel', x: st.tx + 560, r: 17, a: 0, t: 0 }); Sfx.play('tourneyRattle'); }
      else if (it.kind === 'hay' && ahead(st, it, 330)) { it.done = true; st.rollers.push({ k: 'hay', x: st.tx + 620, r: 36, a: 0, t: 0 }); Sfx.play('siegetowerFoom'); Sfx.play('siegetowerHorn'); }
      else if (it.kind === 'boarder' && ahead(st, it, 60)) { it.done = true; st.boards.push({ side: it.side, x: it.side * 40, st: 'in', t: 0, on: false, sx: st.tx + it.side * 170 }); Sfx.play('siegetowerYell'); }
    }
    // a watchtower's archers, the trebuchet, the turret: they shoot for as long as they stand
    const g = target(st); if (g) {
      // (they tire: whoever takes long to hit them is shot at less and less)
      const T0 = st.tired = st.tired || {}, old = T0[g.x] = (T0[g.x] || 0) + dt, gap = g.gap * (1 + clamp((old - 16) / 12, 0, 3)), n = old > 26 ? Math.min(1, g.n) : g.n;
      g.t2 = (g.t2 === undefined ? 1.6 : g.t2) + dt; g.wind = 0; if (g.t === 'treb') { const far = g.x - st.tx > 330, W0 = gap - 1.1; g.wind = far ? L01((g.t2 - W0) / 1.1) : 0; if (g.t2 >= gap) { g.t2 = 0; g.throwT = 0.7; if (far) { g.n++; st.stones.push({ x: st.tx + (g.n % 3 === 0 ? -10 : T.half + 62), t: 0, x0: g.x, y0: gyAt(g.x) - 260 }); Sfx.play('siegetowerThrow'); Sfx.play('tourneyCreak'); } } }
      else { g.wind = L01((g.t2 - gap + 1) / 1); if (g.wind > 0 && !g.told) { g.told = true; Sfx.play('siegetowerDraw'); } if (g.t2 >= gap) { g.t2 = 0; g.told = false; const y0 = gyAt(g.x) - g.y - 20; for (let i = 0; i < n; i++) { g.q = (g.q || 0) + 1; fireArrow(st, 1 + (g.q * 2) % 3, (g.q % 2 ? 1 : -1) * 30, g.x - 30 + i * 30, y0); } } }
      if (g.throwT > 0) g.throwT -= dt;
    }
    if (st.volley) { const q = st.volley; q.t += dt; if (q.t >= S.tell && !q.rain) { q.rain = true; Sfx.play('siegetowerVolley'); } if (q.rain) { while (q.n < 22 && q.t > S.tell + q.n * 0.045) { q.n++; const tx = st.tx + rnd(-190, 190), up = Math.abs(tx - st.tx) < 96; st.arrows.push({ x0: tx + 560, y0: gyAt(st.tx) - 620, x1: tx, y1: up ? gyAt(st.tx) - T.top - 4 : gyAt(tx), t: 0, T: 0.42, up, lit: q.n % 3 === 0 }); } if (!q.done && q.t > S.tell + 0.42) { q.done = true; rainHits(st); } if (q.t > S.tell + S.rain + 0.4) { st.volley = null; st.stats.volleys++; } } }
    flights(st, dt); fires(st, dt); rollers(st, dt); boarders(st, dt); spouts(st, dt);
  }
  function volley(st, n, x) { st.volley = { t: 0, n: 0, x }; Sfx.play('siegetowerHorn'); }
  function rainHits(st) {
    if (st.roof >= 1) { st.stats.blocked++; for (let i = 0; i < 7; i++) stick(st); Lens.kick(0, 5); A().fx(st, st.tx, gyAt(st.tx) - T.top - 20, (X, Y) => FX.word('Blocked!', X, Y, '#ffffff', 20)); return; }
    if (st.he.lvl === 3 && !st.he.climb) knock(st, 0); light(st, 3, -30); light(st, 2, 32); if (!st.pu.duck && atBar(st)) knock(st, 1);
  }
  const stick = st => { st.stuck.push([rnd(8, 168), rnd(-0.5, 0.2)]); if (st.stuck.length > 26) st.stuck.shift(); Sfx.play('tourneyThunk'); };
  function fireArrow(st, lvl, x, x0, y0) { st.arrows.push({ x0, y0, x1: null, fx: x, lvl, t: 0, T: 0.8, lit: true, fire: true }); Sfx.play('siegetowerWhistle'); }
  function light(st, lvl, x) { if (st.fires.filter(f => !f.out).length >= 4) return; st.fires.push({ lvl, x, t: 0, taps: 0 }); Sfx.play('siegetowerFoom'); A().fx(st, st.tx + x, gyAt(st.tx) - T.deck[lvl], (X, Y) => { FX.flash(X, Y - 10, 40, '#ffb04a'); FX.sparks(X, Y - 8, 10, '#ffb04a', -1.57, 0.9, 220); }); }
  function flights(st, dt) {
    for (const a of st.arrows) { a.t += dt; if (a.t >= a.T && !a.in) { a.in = true; a.end = 0.5; if (a.fire) { if (st.roof >= 1) { stick(st); a.end = 0; A().fx(st, st.tx + a.fx, gyAt(st.tx) - T.top - 14, (X, Y) => { FX.sparks(X, Y, 8, '#ffb04a'); FX.word('Blocked!', X + 34, Y - 46, '#ffffff', 17); }); } else { light(st, a.lvl, a.fx); a.end = 0; if (st.he.lvl === a.lvl && !st.he.climb && Math.abs(st.he.x - a.fx) < 14) st.he.x += a.fx > 0 ? -18 : 18; } } else if (a.up) { a.end = 0; if (st.roof >= 0.8 && Math.random() < 0.5) stick(st); } } if (a.in) a.end -= dt; }
    st.arrows = st.arrows.filter(a => !a.in || a.end > 0);
    for (const b of st.bolts) { b.t += dt; if (b.t >= b.T && !b.in) { b.in = true; const g = b.g; if (b.hit && g.hp > 0) { g.hp--; g.jolt = 1; st.stats.marks++; Sfx.play('siegetowerSmash'); hitStop(0.05); Lens.kick(5, -2); A().fx(st, b.x1, b.y1, (X, Y) => { FX.hit(X, Y, { k: 1, dir: -0.2 }); FX.shards(X, Y, 14, g.t === 'turret' ? ['#8a92a8', '#5b627c'] : ['#8a5a32', '#c99c66'], 360); }); if (g.hp <= 0) fell(st, g); } else { A().fx(st, b.x1 + 40, b.y1, (X, Y) => FX.word('Miss', X, Y, '#cdd6e4', 16)); } } }
    st.bolts = st.bolts.filter(b => !b.in);
    for (const q of st.stones) { q.t += dt; if (q.t >= S.boulderT && !q.in) { q.in = true; q.end = 0.05; const y = gyAt(q.x); Sfx.play('siegetowerBoom'); Lens.kick(0, 10); rumble(0, 0.6, 160); rumble(1, 0.6, 160); A().fx(st, q.x, y, (X, Y) => { FX.hit(X, Y - 8, { k: 1.3, dir: -1.57 }); FX.dust(X, Y, 0, 16); FX.shards(X, Y - 6, 12, ['#7c869c', '#4a5166', '#5e4838'], 340); }); for (let i = 0; i < 5; i++) bit(st, 'stone', q.x, y - 10, rnd(-220, 220), rnd(-380, -160), rnd(5, 11)); if (st.tx + T.half > q.x - S.boulderR && st.tx - T.half < q.x + S.boulderR) hurt(st, 1, q.x, y - 60); } }
    st.stones = st.stones.filter(q => !q.in);
  }
  function fell(st, g) { // a watchtower, the trebuchet or the turret comes down
    g.fall = 0; st.stats.felled++; const y = gyAt(g.x), b = st.items.find(it => it.kind === 'boom' && it.of === g.x); if (b) { b.done = b.gone = true; } Sfx.play('siegetowerFell'); hitStop(0.1); Lens.punch(0.07); rumble(0, 0.8, 300); rumble(1, 0.8, 300); if (!G.manual) st.slowT = 0.5;
    const n = g.t === 'turret' ? 26 : 16; for (let i = 0; i < n; i++) bit(st, g.t === 'turret' ? 'stone' : 'beam', g.x + rnd(-46, 46), y - g.y + rnd(-60, 120), rnd(-150, 170), rnd(-300, 40), g.t === 'turret' ? rnd(7, 19) : rnd(22, 58)); for (let i = 0; i < 2; i++) bit(st, 'guard', g.x - 20 + i * 40, y - g.y - 10, rnd(90, 230), rnd(-460, -300), 1);
    A().fx(st, g.x, y - g.y, (X, Y) => { FX.boom(X, Y, 0.9); FX.word('Timber!', X, Y - 60, '#ffe9a0', 26); }); A().fx(st, g.x, y, (X, Y) => { FX.dust(X, Y, 0, 22); FX.smoke(X, Y - 20, 14, 'rgba(120,110,120,0.6)', 24); });
  }
  function fires(st, dt) { for (const f of st.fires) { f.t += dt; if (f.hit > 0) f.hit -= dt; if (f.t >= S.burnT && !f.out) { f.out = true; hurt(st, 1, st.tx + f.x, gyAt(st.tx) - T.deck[f.lvl] - 20); } } st.fires = st.fires.filter(f => !f.out); }
  function rollers(st, dt) {
    for (const r of st.rollers) { r.t += dt; const v = r.k === 'hay' ? S.hayV : S.barrelV; r.x -= v * dt; r.a -= v * dt / r.r; if (r.out) continue;
      if (r.k === 'hay' && r.x - 30 < st.tx + T.half) { burstRoller(st, r, false); hurt(st, 1, st.tx + T.half, gyAt(st.tx) - 60); light(st, 1, 28); }
      if (r.k === 'barrel' && Math.abs(r.x - (st.tx + T.bar + 14)) < 20 && !r.hit) { r.hit = true; if (st.pu.duck) { burstRoller(st, r, false); st.stats.ducks++; A().fx(st, r.x, gyAt(r.x) - 40, (X, Y) => FX.word('Clonk!', X, Y, '#ffffff', 18)); } else if (atBar(st)) { knock(st, 1); burstRoller(st, r, false); } } if (r.x < st.tx - 700) r.out = true; }
    st.rollers = st.rollers.filter(r => !r.out);
  }
  function burstRoller(st, r, ram) { r.out = true; const y = gyAt(r.x) - r.r, hay = r.k === 'hay'; if (ram) { st.stats.rams++; hitStop(0.07); Lens.kick(8, 0); rumble(0, 0.7, 120); } Sfx.play(hay ? 'siegetowerFoom' : 'siegetowerCrack'); Sfx.play('siegetowerSmash'); A().fx(st, r.x, y, (X, Y) => { if (hay) { FX.boom(X, Y, 0.55); FX.leaves(X, Y, 16, ['#ffcf6a', '#e09a3a', '#8a5a1e']); FX.sparks(X, Y, 20, '#ffb04a'); } else { FX.hit(X, Y, { k: 0.8 }); FX.shards(X, Y, 14, ['#8a5a32', '#5b616e', '#c99c66'], 320); } if (ram) FX.word('Smash!', X, Y - 44, '#ffe9a0', 22); }); }
  function boarders(st, dt) {
    for (const b of st.boards) { b.t += dt; if (b.st === 'in' && b.t >= 0.62) { b.st = 'work'; b.t = 0; b.on = true; Lens.kick(0, 4); Sfx.play('siegetowerStep'); }
      else if (b.st === 'work') { if (Math.random() < dt * 4) A().fx(st, st.tx + b.x + 16, gyAt(st.tx) - 262, (X, Y) => FX.shards(X, Y, 3, ['#c99c66'], 160)); if (b.t > 5) { b.on = false; b.st = 'off'; b.t = 0; b.vx = b.side * 150; b.vy = -260; b.laugh = true; hurt(st, 1, st.tx + b.x, gyAt(st.tx) - 260); } }
      else if (b.st === 'off') { b.vy += 900 * dt; b.x += b.vx * dt; b.y = (b.y || 0) + b.vy * dt; } }
    st.boards = st.boards.filter(b => !(b.st === 'off' && b.t > 2));
  }
  function spouts(st, dt) {
    for (const it of st.items) { if (it.kind !== 'spout' || Math.abs(it.x - st.tx) > 700) continue; const ph = (st.T + (it.ph || 0)) % (S.spoutOn + S.spoutOff), was = it.on; it.on = ph < S.spoutOn; it.p = ph; if (it.on && !was) Sfx.play('siegetowerPour'); if (!it.on) continue;
      const over = Math.abs(it.x - st.tx) < T.half + 10; if (over && st.roof < 0.9 && st.he.lvl === 3 && !st.he.climb && st.he.knock <= 0 && Math.abs(st.tx + st.he.x - it.x) < 30) knock(st, 0, '#f0dfae'); if (atBar(st) && Math.abs(st.tx + T.bar - it.x) < 19 && !st.pu.duck) knock(st, 1, '#f0dfae'); }
  }
  function knock(st, id, col) { const c = id ? st.pu : st.he; if (c.knock > 0) return; c.knock = S.knockT; if (id) { c.off = -64; } else c.climb = null; st.stats.knocks++; Sfx.play('siegetowerOof'); rumble(id, 0.7, 200); const x = st.tx + (id ? T.bar : c.x), y = gyAt(x) - (id ? 0 : T.deck[c.lvl]) - 24; A().fx(st, x, y, (X, Y) => { FX.hit(X, Y, { k: 0.8, col: col || '#ffe9b0' }); if (col) FX.splash(X, Y, 1, col); }); }
  function hurt(st, n, x, y) {
    if (st.state === 'smash') return; for (let i = 0; i < n; i++) { if (st.hits > 0) { st.hits--; bit(st, 'hide', st.tx + 78, gyAt(st.tx) - 62 - (st.hits % 6) * 44, rnd(80, 200), rnd(-240, -80), st.hits); } } st.stats.hurt += n; st.hurtT = 0.5; Sfx.play('siegetowerCrack'); Lens.kick(rnd(-8, 8), 6); Lens.punch(0.04); rumble(0, 0.6, 180); rumble(1, 0.6, 180);
    A().fx(st, x, y, (X, Y) => { FX.hit(X, Y, { k: 1 }); FX.shards(X, Y, 16, ['#8a5a32', '#c99c66', '#a8794e'], 330); }); if (st.hits <= 0) smashed(st);
  }
  function smashed(st) { // it falls to pieces: again from the last checkpoint
    st.state = 'smash'; st.sT = 0; st.stats.smashes++; G.slow = 1; const y = gyAt(st.tx); Sfx.play('siegetowerFell'); Sfx.play('siegetowerOof'); hitStop(0.12); for (let i = 0; i < 26; i++) bit(st, i % 4 ? 'beam' : 'hide', st.tx + rnd(-70, 70), y - rnd(10, 300), rnd(-240, 240), rnd(-420, -40), rnd(24, 64)); A().fx(st, st.tx, y - 130, (X, Y) => { FX.boom(X, Y, 1); FX.dust(X, Y + 120, 0, 26); });
    if (++st.rc.bad >= 2 && !st.gold) { st.gold = true; K.goldHelp(st, 'Gold wheels! The tower takes more hits and tips less'); }
  }
  function smashStep(st, dt) { if (st.sT > 1.15) { fresh(st, CP[st.cp].x); place(st); st.irisIn = 1; frame(st, 0, true); } }

  /* ---------- the runaway ---------- */
  function startRoll(st, live) { st.state = 'roll'; st.sT = 0; st.v = Math.max(st.v, live ? 90 : 150); st.giant = { x: st.tx - (live ? 560 : 400), a: 0 }; st.fires = []; st.boards = []; st.volley = null; st.hop = {}; if (live) { Sfx.play('siegetowerFell'); Sfx.play('tourneyGasp'); } }
  function runaway(st, dt) {
    const c = st.he, i = G.players[1].input, brake = atBar(st) && i.left, bad = st.rc.bad, gold = Math.max(-0.9, (st.gold ? 0.55 : 1) - 0.16 * bad), goal = brake ? S.drag : S.roll; st.v = approach(st.v, goal, (st.v > goal ? 330 : 170) * dt); st.tx += st.v * dt; turn(st, dt); st.brake = brake && st.v > 100;
    if (st.brake && Math.random() < dt * 26) A().fx(st, st.tx + T.bar - 6, gyAt(st.tx + T.bar), (X, Y) => { FX.dust(X, Y, -1, 2, 'rgba(190,170,150,0.7)'); FX.sparks(X, Y, 2, '#ffcf8a', 3.4, 0.4, 200); });
    // the stone behind
    const g = st.giant, d = st.tx + T.bar - 70 - g.x; g.x += (S.giant + clamp((d - 260) * 0.9, -30, 150) + (st.sT < 1.6 ? 60 : 0)) * dt; g.a += S.giant * dt / 78; if (Math.random() < dt * 5) { Sfx.play('siegetowerRumble'); Lens.kick(rnd(-2, 2), rnd(-3, 3)); } if (d < 26) { g.x -= 170; st.v += 150; st.tv += 0.9 * Math.max(0.2, gold); hurt(st, 1, st.tx - 60, gyAt(st.tx) - 60); if (st.state !== 'roll') return; }
    // it tips: Pip's weight holds it (every tower they lose makes the next one steadier, in the end it rights itself)
    st.tv += (2.5 * st.tilt * gold + (c.knock > 0 ? 0 : c.x / 58 * 2.5 * Math.max(0.35, 1 - 0.1 * bad)) - 1.5 * st.tv) * dt; st.tilt += st.tv * dt; if (Math.abs(st.tilt) > S.tilt) { smashed(st); return; }
    if (Math.abs(st.tilt) > 0.3 && Math.random() < dt * 8) Sfx.play('siegetowerCreak');
    for (const it of st.items) {
      if (it.gone || it.x > st.tx + 200) continue;
      if (it.kind === 'log' && st.tx + 46 >= it.x) { it.done = it.gone = true; const k = L01((st.v - 175) / 115); st.tv += it.dir * (0.34 + 1.02 * k) * Math.max(0.2, gold); Lens.kick(0, 5 + 9 * k); rumble(0, 0.3 + k * 0.5, 120); rumble(1, 0.3 + k * 0.5, 120); Sfx.play('siegetowerBump'); if (k > 0.6) st.stats.bumps++; const y = gyAt(it.x); bit(st, 'log', it.x, y - 10, rnd(-60, 60), rnd(-240, -120), 1); A().fx(st, it.x, y - 6, (X, Y) => { FX.dust(X, Y, 0, 8 + 10 * k); if (k > 0.4) FX.sparks(X, Y, 10, '#ffcf8a'); }); }
      if (it.kind === 'smash' && st.tx + T.half >= it.x - 30) { it.done = it.gone = true; const y = gyAt(it.x); st.stats.smashed++; Sfx.play('siegetowerSmash'); Lens.kick(6, 0); for (let i = 0; i < 6; i++) bit(st, 'beam', it.x + rnd(-30, 30), y - rnd(10, 60), rnd(120, 420), rnd(-420, -140), rnd(16, 38)); A().fx(st, it.x, y - 30, (X, Y) => { FX.hit(X, Y, { k: 0.8, dir: -0.4 }); if (it.w === 'rick') FX.leaves(X, Y, 26, ['#e8bf64', '#b98434', '#ffe09a']); else FX.shards(X, Y, 16, it.w === 'stall' ? ['#d1602c', '#7a9a3c', '#c23a34', '#dccfae'] : ['#8a6a4a', '#5f4c44'], 420); }); if (it.w === 'privy') bit(st, 'guard', it.x, y - 30, rnd(120, 220), -520, 1); }
      if (it.kind === 'arch' && !it.done && st.tx + c.x >= it.x - 14) { it.done = true; if (c.duck || c.lvl < 3 || c.knock > 0) { st.stats.ducks++; Sfx.play('siegetowerSwing'); } else { knock(st, 0); st.tv += 0.35; } }
    }
    for (const id of [0, 1]) if (st.edges[id].act && st.tx > LIP - T.half - 250 && !st.hop[id]) { st.hop[id] = true; Sfx.play('siegetowerGrip'); A().fx(st, st.tx + (id ? T.bar : c.x), gyAt(st.tx) - (id ? 40 : 290), (X, Y) => FX.glint(X, Y, PCOL[id], 16)); }
    const cp = CP[st.cp + 1]; if (cp.s === 'roll' && st.tx >= cp.x) { checkpoint(st); }
    if (st.tx >= LIP - T.half) { st.state = 'fly'; st.sT = 0; const both = st.hop[0] && st.hop[1]; st.fly = { x0: st.tx, y0: h(st.tx), both, up: both ? 250 : 170, t: 0, T: 1.5 }; st.tilt = -0.16; Sfx.play('siegetowerFlight'); if (!G.manual) G.slow = 0.55; A().fx(st, st.tx, gyAt(st.tx), (X, Y) => { FX.dust(X, Y, 1, 20); if (both) FX.word('FLY!', X, Y - 330, '#ffe9a0', 34); }); }
  }
  function flyStep(st, dt) {
    const F = st.fly; F.t += dt; const u = L01(F.t / F.T); st.tx = F.x0 + (MUD - F.x0) * u; st.fh = F.y0 + (h(MUD) - F.y0) * u + Math.sin(u * Math.PI) * F.up * 0.62 + (1 - u) * u * 60; st.tilt = -0.16 + u * 0.34; st.wheelA += dt * 9;
    for (const it of st.items) if (it.lvl === 9 && !it.done && st.tx + 20 > it.x) { if (F.both) got(st, it, it.x, GY - h(MUD) - it.y - 60); else it.done = it.gone = true; }
    const g = st.giant; if (g) { g.x += 300 * dt; g.a += dt * 3; if (g.x > LIP + 10) { g.vy = (g.vy || 0) + 900 * dt; g.y = (g.y || 0) + g.vy * dt; } if (g.y > 150 && !g.wet) { g.wet = true; Sfx.play('siegetowerSplashBig'); Lens.kick(0, 12); A().fx(st, g.x, GY + 486, (X, Y) => { for (let i = 0; i < 4; i++) FX.splash(X + (i - 1.5) * 34, Y, 2.4, '#9fd0ea'); FX.ring(X, Y, 150, '#cfeaff', 6, 0.7); }); } }
    if (!G.manual) G.slow = u < 0.12 ? 0.8 : u < 0.8 ? 0.5 : 1;
    if (u >= 1) { G.slow = 1; st.fh = null; if (st.cp < 6) st.cp = 6; startDitch(st); Lens.kick(0, 22); Lens.punch(0.1); hitStop(0.1); rumble(0, 1, 400); rumble(1, 1, 400); Sfx.play('siegetowerBoom'); Sfx.play('siegetowerSplashBig'); const y = gyAt(st.tx); A().fx(st, st.tx, y, (X, Y) => { for (let i = 0; i < 6; i++) FX.splash(X + (i - 2.5) * 44, Y, 1.8, '#7c6a5a'); FX.smoke(X, Y, 16, 'rgba(120,105,95,0.6)', 24); }); for (let i = 0; i < 8; i++) bit(st, 'beam', st.tx + rnd(-60, 60), y - rnd(20, 200), rnd(-240, 240), rnd(-360, -120), rnd(16, 34)); if (!F.both) hurt(st, 1, st.tx, y - 80); }
  }

  /* ---------- the ditch: out of the mud, turn by turn ---------- */
  function startDitch(st) { st.state = 'ditch'; st.sT = 0; st.v = 0; st.tilt = 0.05; st.tv = 0; st.giant = null; st.ditch = { goal: st.tx, oil: BANK - 80, last: -1, lt: -9, cd: [0, 0], n: 0 }; }
  function ditchStep(st, dt) {
    const D = st.ditch, c = st.he, ready = [c.lvl === 0 && !c.climb && c.x > T.half + 14 && c.knock <= 0, atBar(st)];
    for (const id of [0, 1]) { if (D.cd[id] > 0) D.cd[id] -= dt; if (!st.edges[id].act || !ready[id] || D.cd[id] > 0) continue; const turnOk = D.last !== id && st.T - D.lt < 1.2 || D.last === -1; D.goal = Math.min(OUT + 6, D.goal + (turnOk ? 46 : 12)); D.n = turnOk ? D.n + 1 : 0; D.last = id; D.lt = st.T; D.cd[id] = 0.42; st['pull' + id] = 0.34; rumble(id, 0.4, 80); Sfx.play('siegetowerHeave', 1 + D.n * 0.04); const x = st.tx + (id ? T.bar : T.rope); A().fx(st, x, gyAt(x) - 6, (X, Y) => { FX.splash(X, Y, 0.7, '#6a5a4e'); if (turnOk && D.n > 1) FX.word(id ? 'Ho!' : 'Heave!', X, Y - 50, PCOL[id], 17 + Math.min(8, D.n)); }); }
    for (const id of [0, 1]) st['pull' + id] = Math.max(0, (st['pull' + id] || 0) - dt); const was = st.tx; st.tx += (D.goal - st.tx) * Math.min(1, dt * 6); st.v = (st.tx - was) / Math.max(dt, 0.001); st.wheelA += (st.tx - was) / 23; if (st.T - D.lt > 0.9) D.goal = Math.max(MUD - 20, D.goal - 9 * dt); st.tilt = 0.05 * (1 - L01((st.tx - MUD) / 380)) + Math.sin(st.T * 5) * 0.004;
    const back = st.tx - 130; D.oil += (D.oil < back - 150 ? 30 : 13) * dt; if (D.oil > back) { D.oil -= 120; hurt(st, 1, st.tx - 60, gyAt(st.tx) - 40); if (st.state !== 'ditch') return; light(st, 1, -30); }
    if (st.tx >= OUT - 6) { st.state = 'go'; st.v = 60; st.tilt = 0; st.ditch = null; Sfx.play('tourneyCheer'); if (c.lvl === 0) { c.x = T.lad[1]; c.climb = { from: 0, to: 1, t: 0, x: T.lad[1] }; } A().fx(st, st.tx, gyAt(st.tx) - 200, (X, Y) => FX.word('Out!', X, Y, '#ffe9a0', 26)); }
  }

  /* ---------- the bridge falls, the chase along the wall ---------- */
  function bridgeStep(st, dt) {
    const B = st.bridge, c = st.he; if (atBar(st) && G.players[1].input.right) B.pushT = st.T; const push = st.T - B.pushT < 0.4, hold = c.lvl === 3 && !c.climb && c.knock <= 0 && c.x > 0 && G.players[0].input.act; st.shove = push ? 0 : Math.min(1, (st.shove || 0) + dt * 2);
    if (hold && push) { B.hold += dt; if (Math.random() < dt * 6) Sfx.play('siegetowerCreak'); } else B.hold = Math.max(0, B.hold - dt * 0.7); B.open = L01(B.hold / 1.5) * 0.2;
    if (B.hold >= 1.5) { st.state = 'drop'; st.sT = 0; Sfx.play('siegetowerCreak'); Sfx.play('siegetowerFlight'); if (!G.manual) G.slow = 0.6; }
  }
  function dropStep(st, dt) {
    const B = st.bridge, u = L01(st.sT / 0.62); B.open = 0.2 + 0.8 * u * u * u;
    if (u >= 1 && !B.down) { B.down = true; G.slow = 1; hitStop(0.12); Lens.kick(0, 18); Lens.punch(0.09); rumble(0, 1, 300); rumble(1, 1, 300); Sfx.play('siegetowerBoom'); Sfx.play('tourneyRoar'); const y = gyAt(GATE) - WALK; A().fx(st, GATE + 10, y, (X, Y) => { FX.hit(X, Y, { k: 1.8, dir: -1 }); FX.dust(X, Y, 0, 24); FX.shards(X, Y, 20, ['#8a92a8', '#c99c66'], 420); }); for (let i = 0; i < 3; i++) bit(st, 'guard', GATE + 30 + i * 34, y - 20, rnd(120, 320), rnd(-560, -380), 1); for (let i = 0; i < 9; i++) bit(st, 'stone', GATE + rnd(0, 60), y - 6, rnd(-200, 260), rnd(-420, -180), rnd(5, 12)); }
    // a sandbag drops, a rope whips Bo up to the top deck
    st.pu.up = L01((st.sT - 1.0) / 0.75); if (st.pu.up > 0 && !st.upS) { st.upS = true; Sfx.play('siegetowerFlight'); }
    if (st.sT > 1.95) { const y = 0; st.state = 'dash'; st.sT = 0; st.dash = { r: [mk(st.tx + st.he.x), mk(st.tx - 26)], b: { x: GATE + 230, y: 0, jump: 0, vy: 0 }, rol: [], next: 0.9, y }; HUD.chapter('Get that trophy!', ''); }
  }
  const mk = x => ({ x, y: 0, vx: 0, vy: 0, g: true, face: 1, trip: 0, safe: x, inv: 0 });
  const pit = x => HOLES.find(q => x > q[0] && x < q[1]), hole = x => { const q = pit(x), L = G.mst.planks; return q && !(L && L[HOLES.indexOf(q)]) ? q : undefined; }; // (whoever falls three times at one breach gets a plank laid across it)
  // whoever jumps a little early at a breach leaps a little farther (1: a plain jump, less: lighter)
  const nextHole = a => HOLES.find((z, n) => z[0] > a.x - 4 && !(G.mst.planks && G.mst.planks[n])), leapNeeds = (a, o) => 2 * 452 / ((o[1] + 10 - a.x) / 232) / 1240, LIGHT = 0.68;
  function leapOver(a) { const o = nextHole(a), k = o ? leapNeeds(a, o) : 1; return k < LIGHT || k > 1 ? 1 : k; }
  function dashStep(st, dt) {
    const D = st.dash, lead = Math.max(D.r[0].x, D.r[1].x), b = D.b;
    D.r.forEach((a, id) => {
      const i = G.players[id].input, e = st.edges[id], dir = (i.right ? 1 : 0) - (i.left ? 1 : 0); if (a.inv > 0) a.inv -= dt;
      if (a.back > 0) { a.back -= dt; if (a.back <= 0) { a.x = a.safe; a.y = 60; a.vy = 0; a.vx = 0; a.g = false; a.inv = 1.2; } return; }
      if (a.trip > 0) { a.trip -= dt; a.vx = approach(a.vx, 0, 500 * dt); } else { a.vx = approach(a.vx, dir * 232, (a.g ? 1500 : 900) * dt); if (dir) a.face = dir; }
      if ((e.jump || e.act) && a.g && a.trip <= 0) { a.vy = 452; a.g = false; a.light = leapOver(a); Sfx.play('jump'); A().fx(st, a.x, gyAt(GATE) - WALK, (X, Y) => FX.dust(X, Y, 0, 4)); }
      a.x = clamp(a.x + a.vx * dt, STOP - 40, END - 46); if (!a.g) { a.vy -= 1240 * (a.light || 1) * dt; a.y += a.vy * dt; }
      const o = hole(a.x); if (a.g && o) a.g = false; if (a.y <= 0 && a.vy <= 0 && !o && a.y > -26) { if (!a.g) { a.g = true; if (a.vy < -200) A().fx(st, a.x, gyAt(GATE) - WALK, (X, Y) => FX.dust(X, Y, 0, 5)); } a.y = 0; a.vy = 0; if (!hole(a.x - 30) && !hole(a.x + 30)) a.safe = a.x; }
      if (a.y < -150) { a.back = 0.55; st.stats.falls++; const q = HOLES.find(q => a.safe < q[0] + 5) || HOLES[0], n = HOLES.indexOf(q); a.safe = Math.min(a.safe, q[0] - 112); D.falls = D.falls || [0, 0]; if (++D.falls[n] === 3) plank(st, n); Sfx.play('tourneyBoing'); A().fx(st, a.x, gyAt(GATE) - 90, (X, Y) => { FX.leaves(X, Y, 14, ['#e8bf64', '#b98434']); }); }
      for (const it of st.items) if (it.lvl === 8 && !it.done && Math.abs(it.x - a.x) < 28 && Math.abs(a.y - 62) < 44) got(st, it, it.x, gyAt(GATE) - WALK - 78);
      for (const r of D.rol) if (!r.out && Math.abs(r.x - a.x) < 22 && a.y < 22 && a.inv <= 0) { a.trip = 0.7; a.inv = 1.4; a.vx = -120; st.stats.knocks++; r.out = true; rumble(id, 0.6, 140); Sfx.play('siegetowerOof'); A().fx(st, a.x, gyAt(GATE) - WALK - 20, (X, Y) => { FX.hit(X, Y, { k: 0.7 }); FX.shards(X, Y, 12, ['#7ab04a', '#a8d070', '#4e7d32'], 300); }); }
    });
    // the baron keeps his distance and has cabbages thrown
    const gap = b.x - lead, bv = b.x >= END ? 0 : gap < 170 ? 236 : gap > 380 ? 120 : 190; b.x = Math.min(END, b.x + bv * dt); b.v = bv; const o = hole(b.x + 26); if (o && b.y <= 0) b.vy = 400; if (b.vy || b.y > 0) { b.vy -= 1100 * dt; b.y = Math.max(0, b.y + b.vy * dt); if (b.y === 0) b.vy = 0; }
    D.next -= dt; if (D.next <= 0 && b.x < END - 60 && b.x > GATE + 200) { D.next = 1.15; D.rol.push({ x: b.x - 10, y: 0, a: 0 }); Sfx.play('siegetowerYell'); } for (const r of D.rol) { r.x -= 128 * dt; r.a -= dt * 9; const q = hole(r.x); if (q || r.y < 0) { r.vy = (r.vy || 0) - 1100 * dt; r.y += r.vy * dt; } if (r.x < STOP || r.y < -300) r.out = true; } D.rol = D.rol.filter(r => !r.out);
    if (b.x >= END && D.r.every(a => a.x > END - 130 && !(a.back > 0))) { st.state = 'end'; st.sT = 0; st.fin = { x: END - 22, y: 40 }; Sfx.play('tourneyFanfare'); Sfx.play('tourneyRoar'); hitStop(0.08); }
  }
  function plank(st, n) { (st.planks = st.planks || [0, 0])[n] = st.clock || 0.01; const X = (HOLES[n][0] + HOLES[n][1]) / 2; Sfx.play('tourneyThump'); A().fx(st, X, gyAt(GATE) - WALK - 70, (x, y) => FX.word('Take this plank!', x, y, '#ffe9a0', 20)); A().fx(st, X, gyAt(GATE) - WALK, (x, y) => FX.dust(x, y, 0, 14)); }
  function endStep(st, dt) {
    const D = st.dash, t = st.sT, mid = END - 100; for (const [id, a] of D.r.entries()) { a.x += (mid + (id ? 26 : -26) - a.x) * Math.min(1, dt * 7); a.y = Math.max(0, a.y - 500 * dt); a.g = true; a.vx = 0; a.trip = 0; a.back = 0; a.face = id ? -1 : 1; }
    const u = L01(t / 0.7); st.fin = { x: END - 22 + (mid - END + 22) * u, y: 46 + Math.sin(u * 3.14) * 90 + u * 16, u }; if (t > 0.35 && !st.off) { st.off = true; Sfx.play('siegetowerYell'); D.b.vy = 330; }
    if (st.off) { D.b.vy -= 900 * dt; if (D.b.vy < 0 && D.b.y < -34) { D.b.y = -34; D.b.vy = 0; D.b.hang = true; } else D.b.y += D.b.vy * dt; D.b.x = Math.min(END + 58, D.b.x + 90 * dt); }
    if (t > 0.7 && !st.party) { st.party = true; Sfx.play('tourneyCheer'); A().fx(st, mid, gyAt(GATE) - WALK - 80, (X, Y) => { FX.ring(X, Y, 110, '#ffe08a', 7, 0.6); FX.sparks(X, Y, 34, '#ffd76a'); }); for (let i = 0; i < 40; i++) A().fx(st, mid + rnd(-200, 200), gyAt(GATE) - WALK - 190, (X, Y) => confetti(X, Y)); }
    if (t > 0.9 && Math.random() < dt * 5) A().fx(st, mid + rnd(-330, 330), gyAt(GATE) - WALK - rnd(150, 290), (X, Y) => { const c = ['#ffd76a', '#ff8a5a', '#8fd0ff', '#b8f0a0'][Math.random() * 4 | 0]; FX.ring(X, Y, 40, c, 3, 0.5); FX.sparks(X, Y, 20, c, null, 0, 260); Sfx.play('siegetowerPopFar'); });
    if (t > 3.9 && !st.cleared) { st.cleared = true; G.level.goal = { x: W / 2, y: 300 }; levelClear(); }
  }

  /* ---------- pieces that fly about (paint only) ---------- */
  function bit(st, k, x, y, vx, vy, s) { st.bits.push({ k, x, y, vx, vy, s, a: rnd(0, 6), va: rnd(-7, 7), t: 0, seed: (Math.random() * 6) | 0 }); if (st.bits.length > 110) st.bits.shift(); }
  function bits(st, dt) { for (const b of st.bits) { b.t += dt; if (b.rest) continue; b.vy += 980 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; const g = (b.x > LIP && b.x < BANK ? GY + 520 : b.x > GATE && b.y < gyAt(GATE) - WALK + 30 && b.k !== 'guard' ? gyAt(GATE) - WALK : gyAt(b.x)) + 6 + b.seed * 3; if (b.k !== 'guard' && b.y > g && b.vy > 0) { b.y = g; if (b.vy > 160) { b.vy *= -0.32; b.vx *= 0.55; b.va *= 0.5; } else { b.rest = true; if (b.k === 'beam') b.a = Math.round(b.a / Math.PI) * Math.PI + slope(b.x) * -1 + (b.seed - 2.5) * 0.09; } } } st.bits = st.bits.filter(b => b.t < (b.k === 'guard' ? 2.6 : 5) && b.x > st.tx - 900); }

  /* ---------- the camera ---------- */
  function frame(st, dt, cut) {
    if (st.slowT > 0) { st.slowT -= dt; G.slow = st.slowT > 0 ? 0.45 : 1; }
    Lens.free = true; const dash = st.state === 'dash' || st.state === 'end' || st.state === 'drop' && st.sT > 1; let X, Y; if (dash) { const D = st.dash; X = D ? (D.r[0].x + D.r[1].x) / 2 + 60 : st.tx + 60; Y = h(GATE) + WALK - 86; } else { X = st.tx; Y = st.fh != null ? st.fh : h(st.tx); }
    if (cut || st.camX === undefined) { st.camX = X - 430; st.camY = -Y; } else if (dash) { const k = Math.min(1, dt * 4.5); st.camX += (X - 430 - st.camX) * k; st.camY += (-Y - st.camY) * k; } else { st.camX = X - 430; st.camY += (-Y - st.camY) * Math.min(1, dt * 9); if (Math.abs(-Y - st.camY) < 0.3) st.camY = -Y; }
    let z = 1.08, x = 494, y = 262, r = 2.2; const g = st.state === 'go' && target(st);
    if (st.state === 'go') { if (g) { z = clamp(880 / (g.x - st.tx + 330), 0.92, 1.05); x = 430 + (g.x - st.tx) / 2 - 20; y = 250; } if (st.k === 0 && st.tx < 230 && st.sT < 3) { z = 1.22; x = 440; y = 288; r = 1.1; } if (st.k === 3 && !g) { y = 254; z = 1.04; } }
    else if (st.state === 'roll') { z = 0.86; x = 520; y = 262; r = 1.9; if (st.sT < 1.7 && st.cp === 4) { z = 0.98; x = 330; y = 300; r = 4; } if (st.tx > LIP - 620) { z = 0.8; x = 600; y = 290; } } else if (st.state === 'fly') { z = 0.76; x = 500; y = 300; r = 3; } else if (st.state === 'ditch') { z = 1.14; x = 440; y = 300; }
    else if (st.state === 'bridge') { z = 1.12; x = 520; y = 246; } else if (st.state === 'drop') { z = 1.24; x = 560; y = 232; if (st.sT > 1) { z = 1.3; x = 440; y = 330; } } else if (st.state === 'dash') { z = 1.26; x = 500; y = 340; } else if (st.state === 'end') { z = 1.6; x = 400; y = 340; r = 1.4; } else if (st.state === 'smash') { z = 1.16; x = 440; y = 290; }
    if (cut) Lens.cut(z, x, y); else Lens.to(dt, z, x, y, r);
  }
  const towerY = st => GY - (st.fh != null ? st.fh : h(st.tx)), towerA = st => -Math.atan(slope(st.tx)) * (st.state === 'fly' ? 0 : 0.8) + st.tilt;
  // a spot of the tower's own frame in the land
  function spot(st, x, y) { const a = towerA(st), c = Math.cos(a), s = Math.sin(a); return [st.tx + x * c + y * s, towerY(st) + x * s - y * c]; }
  function heroAt(st, id) {
    if (st.dash && (st.state === 'dash' || st.state === 'end')) { const a = st.dash.r[id]; return [a.x, gyAt(GATE) - WALK - a.y]; }
    if (id === 0) { const c = st.he, y = c.climb ? K.lerp(T.deck[c.climb.from], T.deck[c.climb.to], L01(c.climb.t / S.climbT)) : T.deck[c.lvl]; if (c.lvl === 0 && !c.climb) return [st.tx + c.x, gyAt(st.tx + c.x)]; return spot(st, c.x, y); }
    const u = st.pu; if (u.up > 0) { const k = ease(u.up); return [st.tx + T.bar + (T.bar * -1 - 26) * k, gyAt(st.tx) - k * (T.deck[3] + Math.sin(k * 3.14) * 60)]; } if (st.state === 'fly') return spot(st, T.bar - 14, 18); const x = st.tx + T.bar + u.off; return [x, gyAt(x)];
  }
  function mirror(st) { for (const id of [0, 1]) { const [x, y] = heroAt(st, id); K.place(id, Lens.sx(x - st.camX), Lens.sy(y - st.camY)); } st.run = [0, 1].map(id => { const [x, y] = heroAt(st, id); return { x, y }; }); }

  /* ---------- what to do next ---------- */
  function plan(st) { if (st.memo && st.memo.n === G.tickN && st.memo.k === st.k && st.memo.s === st.state) return st.memo.p; const p = planNow(st); st.memo = { n: G.tickN, k: st.k, s: st.state, p }; return p; }
  function nav(st, c, lvl, x) {
    if (c.climb || c.knock > 0) return {}; if (c.lvl === lvl) { const dx = x - c.x; return Math.abs(dx) > 7 ? { dir: Math.sign(dx) } : { at: true }; }
    const s = Math.abs(T.lad[0] - c.x) + Math.abs(T.lad[0] - x) * 0.5 < Math.abs(T.lad[1] - c.x) + Math.abs(T.lad[1] - x) * 0.5 ? 0 : 1, dx = T.lad[s] - c.x; if (Math.abs(dx) > 17) return { dir: Math.sign(dx) }; return lvl > c.lvl ? { up: true } : { down: true };
  }
  function planNow(st) {
    const c = st.he, u = st.pu, front = st.tx + T.half, he = { lvl: 3, x: 0, why: 'ready' }, pu = { why: 'push', push: true, brake: false, duck: false, heave: false }, out = { he, pu };
    if (st.state === 'roll') {
      const w = st.tilt + 0.5 * st.tv, ar = st.items.find(it => it.kind === 'arch' && !it.done && it.x > st.tx + c.x - 20); he.why = 'balance'; he.dir = Math.abs(w) < 0.035 ? (Math.abs(c.x) > 12 ? -Math.sign(c.x) : 0) : -Math.sign(w); he.lean = Math.abs(w) > 0.09 || Math.abs(c.x) > 26 && !!he.dir; const d = ar ? ar.x - (st.tx + c.x) : 1e9; he.duck = c.lvl === 3 && d < st.v * 0.26 + 16; he.soon = d < st.v * 0.95 + 14;
      const lg = st.items.find(it => it.kind === 'log' && !it.gone && it.x > st.tx + 40), dl = lg ? lg.x - (st.tx + 46) : 1e9, gap = st.tx + T.bar - 70 - st.giant.x; pu.brake = dl < Math.max(30, (st.v - S.drag) * 0.9 + 60) && gap > 60; pu.why = pu.brake ? 'drag' : 'run'; pu.push = false; if (st.tx > LIP - T.half - 215) { he.hop = !st.hop[0]; pu.hop = !st.hop[1]; pu.brake = false; pu.why = 'hop'; } return out;
    }
    if (st.state === 'ditch') { he.lvl = 0; he.x = T.rope - 4; he.why = 'pull'; he.nav = nav(st, c, 0, he.x); const D = st.ditch, ok = id => D.cd[id] <= 0 && (D.last !== id || st.T - D.lt > 1.25); he.act = !!he.nav.at && ok(0); pu.push = false; pu.why = 'pull'; pu.heave = ok(1) && (c.lvl === 0 && !c.climb && he.nav.at || st.T - D.lt > 1.25); return out; }
    if (st.state === 'bridge') { he.x = 30; he.why = 'bridge'; he.nav = nav(st, c, 3, 30); he.hold = !!he.nav.at || c.lvl === 3 && c.x > 8; pu.why = 'hold'; return out; }
    if (st.state === 'dash') { const D = st.dash; [he, pu].forEach((q, id) => { const a = D.r[id]; q.why = 'dash'; q.right = a.x < END - 60; const o = nextHole(a), r = D.rol.find(r => r.x > a.x - 8 && r.x - a.x < 200); q.jump = a.g && (o && o[0] - a.x < 26 || r && r.x - a.x < 62); q.soon = o && leapNeeds(a, o) > LIGHT + 0.03 || !!r; }); return out; }
    // ---- Pip: the soonest thing first
    const g = target(st), on3 = c.lvl === 3 && !c.climb, inFlight = st.arrows.some(a => a.fire && !a.in), wind = g && g.t !== 'treb' && g.wind > 0.35, sp = st.items.find(it => it.kind === 'spout' && Math.abs(it.x - st.tx) < T.half + 26 && (it.on || it.p > S.spoutOn + S.spoutOff - 0.9)), fs = st.fires.filter(f => !f.out).sort((a, b) => b.t - a.t), bd = st.boards.find(b => b.on || b.st === 'in'), ro = st.rollers.find(r => !r.out && r.k === 'hay' && r.x > front - 20) || st.items.find(it => it.kind === 'hay' && !it.done && it.x - front < 520), rx = ro ? ro.x : 0;
    const nextV = st.items.find(it => it.kind === 'volley' && !it.done && it.x - 170 - front < 150); let job;
    if (st.volley && !st.volley.done && (on3 || st.volley.t < 0.9)) job = { lvl: 3, x: on3 ? c.x : 0, hold: true, why: 'roof' };
    else if (ro && (!st.rollers.includes(ro) || rx - front < 480)) job = { lvl: 1, x: T.ram, why: 'ram', tap: st.rollers.includes(ro) && rx - front < 112 && st.ramT <= 0 };
    else if (on3 && (wind || inFlight || sp) && !(bd && bd.on)) job = { lvl: 3, x: g && c.x > 6 ? 0 : c.x, hold: true, why: 'roof' };
    else if (bd) job = { lvl: 3, x: clamp(bd.x - Math.sign(bd.x) * 24, -50, 50), why: 'bonk', tap: bd.on };
    else if (fs.length && (fs[0].t > 1.2 || !g)) job = { lvl: fs[0].lvl, x: fs[0].x - Math.sign(fs[0].x) * 12, tap: true, why: 'fire', f: fs[0] };
    else if (g) job = { lvl: 3, x: T.ball, why: 'shoot', tap: st.reload <= 0 && Math.abs(aim(st)) < 0.36 };
    else if (fs.length) job = { lvl: fs[0].lvl, x: fs[0].x - Math.sign(fs[0].x) * 12, tap: true, why: 'fire', f: fs[0] };
    else { const s = st.items.find(it => it.kind === 'shield' && !it.done && it.lvl > 0 && it.lvl < 4 && it.x - st.tx < 210 && it.x - st.tx > -66); job = s ? { lvl: s.lvl, x: clamp(s.x - st.tx, -56, 56), why: 'shield' } : { lvl: 3, x: 0, why: nextV ? 'ready' : 'ready' }; }
    Object.assign(he, job); he.nav = nav(st, c, he.lvl, he.x); he.act = !!(he.tap && (he.nav.at || he.why === 'fire' && c.lvl === he.lvl && Math.abs(he.f.x - c.x) < 24 || he.why === 'bonk' && on3 && Math.abs(st.boards.find(b => b.on).x - c.x) < 36 || he.why === 'ram' && c.lvl === 1 && !c.climb && c.x > 8 || he.why === 'shoot' && on3 && c.x > 10)); if (he.hold && on3 && he.why === 'roof' && here(st) === 'roof') he.nav = { at: true };
    // ---- Bo
    const bx = st.tx + T.bar, ba = st.rollers.find(r => r.k === 'barrel' && !r.out && r.x > bx - 6 && r.x - bx < 78), vol = st.volley, roofed = st.roof >= 1 || vol && !vol.rain && on3 && c.knock <= 0;
    if (u.knock > 0 || u.off < 0) { pu.push = false; pu.why = 'knocked'; return out; }
    const gs = st.items.find(it => it.kind === 'shield' && !it.done && it.lvl === 0 && Math.abs(it.x - bx) < 34);
    pu.low = !!(vol && vol.t > S.tell - 0.7 && !vol.done && !roofed || st.rollers.some(r => r.k === 'barrel' && !r.out && !r.hit && r.x > bx - 6 && r.x - bx < 90 + (S.barrelV + Math.max(0, st.v)) * 0.5)); // (what a person is told: half a second sooner)
    if (ba || vol && vol.t > S.tell - 0.25 && !vol.done && !roofed || gs) { pu.duck = true; pu.push = false; pu.why = gs && !ba ? 'scoop' : 'duck'; return out; }
    const stop = st.stones.find(q => q.x - S.boulderR - front < 46 && q.x - S.boulderR > front - 8) || st.items.find(it => it.kind === 'spout' && it.x - bx > 14 && it.x - bx < 58 && (it.on || it.p > S.spoutOn + S.spoutOff - 0.55)); if (stop) { pu.push = false; pu.brake = true; pu.why = 'stop'; return out; }
    const wall = st.items.find(it => !it.gone && it.x > st.tx && (it.kind === 'boom' || it.kind === 'target' && it.t === 'treb' && it.hp > 0) && it.x - (it.kind === 'boom' ? 10 : 128) - front < 14); if (wall) { pu.why = 'wait'; return out; }
    const bar = st.items.find(it => it.kind === 'barricade' && !it.gone && it.x - 44 - front < 60 && it.x > st.tx); pu.heave = st.heaveCd <= 0 && (!bar || bar.x - 44 - front < 30) && !st.stones.length && (!!bar || st.v > 20); pu.bar = !!bar; return out;
  }

  /* ---------- drawing: the land ---------- */
  const zone = x => { const q = [[2000, 2800], [4560, 5250], [9300, 9950]]; for (let i = 2; i >= 0; i--) if (x > q[i][0]) return [i, i + 1, L01((x - q[i][0]) / (q[i][1] - q[i][0]))]; return [0, 1, 0]; };
  const NP = 0.68, nearY = X => V().nearLine(X) - h((X - 430) / NP + 430), J = () => TOURNEY.joust;
  const shine = (x, y, r, k = 0.5) => { ctx.save(); ctx.globalAlpha *= k * 0.62; TPen.put('shine', [-48, -48, 48, 48], c => TPen.glow(c, 0, 0, 48, '#ffb060', 0.9), x, y, 0, r / 48, r / 48, 1); ctx.restore(); };
  const put = (key, x, y, box, paint, k) => TOURNEY.pic('sg' + key, x, y, box, paint, k || 1.3), thing = (key, x, y, box, k) => put('t_' + key, x, y, box, c => V().things[key](c), k);
  // the next three pieces of a long band are asked for before they come into the picture (they were still blank there on a slow computer)
  function comes(key, i, end, piece) { for (let j = i + 1; j < Math.min(end, i + 4); j++) if (!Lens._pics.has('sg' + key + j) && (Painters.on || Lens._did !== G.clock)) { if (!Painters.on) Lens._did = G.clock; Lens._soon = true; ctx.save(); ctx.globalAlpha = 0; piece(j); ctx.restore(); Lens._soon = false; } }
  const turned = (x, y, a, fn, s = 1) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (s !== 1) ctx.scale(s, s); fn(); ctx.restore(); };
  function backdropAll(st) {
    const [a, b, m] = zone(st.tx), t = st.clock, art = V(), box = [-60, -60, 1020, 600]; ctx.save(); ctx.translate(Lens.kx * 0.05, Lens.ky * 0.05);
    if (m < 1) put('sky' + a, 0, 0, box, c => art.sky(c, a), 1); if (!m && a < 3 && zone(st.tx + 1400)[2]) comes('sky', a, b + 1, () => put('sky' + b, 0, 0, box, c => art.sky(c, b), 1)); if (m > 0) { ctx.globalAlpha = m; put('sky' + b, 0, 0, box, c => art.sky(c, b), 1); ctx.globalAlpha = 1; } ctx.restore();
    if (st.state === 'end') { const u = L01(st.sT / 3); ctx.save(); ctx.globalAlpha = u * 0.5; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(236,178,140,0.1)'); g.addColorStop(1, '#f0bc8c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    const p = L01(st.tx / 11600), far = p => 0.34 + 0.85 * p * p;
    Lens.layer(0.1, st.camX, st.camY, () => TOURNEY.strip('sgfar', 0, 0, 640, 2400, 480, (c, xa, xb) => art.far(c, xa, xb), { top: 170, k: 1 }), 0.05);
    { const s = far(p) * (st.k === 3 ? 1.35 : 1), x = K.lerp(770, 640, p), y = 398 - st.camY * 0.05 - (st.k === 3 ? 24 : 0); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (st.k === 3) TOURNEY.pic('sgmound', 0, 0, [-470, -30, 470, 260], c => art.mound(c), 1.4); TOURNEY.pic('sgkeep', 0, 0, [-210, -300, 210, 12], c => A().keep(c, 0, 0, 1, { col: '#6c7488', roof: '#4f5a72', seed: 9 }), Math.max(1, s) * 1.1); if (st.k === 3) TOURNEY.pic('sgskirt', 0, 0, [-260, -40, 270, 110], c => art.skirt(c), 1.4); ctx.restore(); }
    if (st.tx < 10600) Lens.layer(0.34, st.camX, st.camY, v => {
      TOURNEY.strip('sgmid', 0, 0, 800, 4620, 420, (c, xa, xb) => art.mid(c, xa, xb), { top: 170, k: 1 });
      for (const [x, dy, s] of art.lights.mid) if (x > v.x - 60 && x < v.x + v.w + 60) { const y = art.midLine(x) + dy; shine(x, y - 12 * s, 58 * s + 16, 0.5 + Math.sin(t * 9 + x) * 0.07); A().flame(x, y, s * 0.56, t, x); }
      if (st.k < 2) { const x = 2330, y = art.midLine(x) - 122; if (x > v.x - 100 && x < v.x + v.w + 100) { for (let i = 0; i < 4; i++) turned(x, y, t * 0.5 + i * TAU / 4, () => put('msail', 0, 0, [-20, -20, 78, 340], c => J().sail(c), 0.5), 0.24); A().flame(x + 6, y + 26, 0.9, t, 5); } } // the mill burns
    }, 0.16);
    if (st.tx < 10500) Lens.layer(NP, st.camX, st.camY, v => {
      const w = 300, i0 = Math.max(0, Math.floor(v.x / w)), i1 = Math.floor((v.x + v.w) / w); for (let i = i0; i <= i1; i++) nearPiece(i, w); comes('near', i1, 26, i => nearPiece(i, w));
      for (const [x, s] of art.lights.near) if (x > v.x - 60 && x < v.x + v.w + 60) { const y = nearY(x) + 4; shine(x, y - 20, 90 * s, 0.55); A().flame(x, y, s * 0.8, t, x); }
      // the camp cheers them on
      for (const [i, x] of [210, 262, 690, 742, 1100, 1160, 1300].entries()) if (x > v.x - 40 && x < v.x + v.w + 40) { const y = nearY(x) + 8; A().guard(x, y, { t, seed: i, s: 0.92, face: i % 2 ? 1 : -1, pose: 'cheer', hat: i % 3 ? 'cap' : 'kettle', a: ['#8f3438', '#3f5a74', '#b98544'][i % 3], b: '#ddcfae', hatCol: ['#7f3432', '#3f5a74', '#a5744a'][i % 3] }); }
    }, 1);
    const em = (a === 1 ? 1 - m : 0) + (b === 1 ? m : 0); if (em > 0.05) for (let i = 0; i < 46; i++) { // embers on the wind
      const q = (i * 0.618) % 1, u = (t * (0.05 + q * 0.07) + q) % 1, x = (((i * 97 + t * (26 + q * 40) - st.camX * (0.3 + q * 0.7)) % 1040) + 1040) % 1040 - 40, y = 520 - u * 560 + Math.sin(t * 2 + i) * 9, k = em * Math.sin(u * Math.PI) * (0.6 + 0.4 * Math.sin(t * 9 + i)); ctx.fillStyle = q < 0.4 ? 'rgba(255,214,130,' + k.toFixed(2) + ')' : 'rgba(255,140,64,' + k.toFixed(2) + ')'; circle(x, y, 0.9 + q * 1.5); ctx.fill(); }
    if (st.camX + 1400 > WALL) wallBack(st, t);
    return true;
  }
  const backdrop = st => Quill.bare(() => backdropAll(st)); // (what moves is drawn as it is; all that has ink on it is a kept picture)
  function nearPiece(i, w) { const xa = i * w, m = nearY(xa + w / 2); put('near' + i, 0, 0, [xa, Math.floor(m - 330), xa + w + 0.7, Math.floor(m + 440)], c => V().near(c, xa, xa + w, nearY), 1); }
  function wallBack(st, t) {
    const art = V(), top = art.FL - 262; Lens.layer(1, st.camX, st.camY, v => {
      TOURNEY.strip('sgwall', 0, 0, art.FL + 40, GATE + 20, 360, (c, xa, xb) => { art.wall(c, xa, xb, WALL); }, { top: top - 40, k: 1.15 }); put('corner', WALL - 6, art.FL, [-64, -404, 66, 44], c => art.corner(c));
      // guards on the wall, each busy with his own thing
      const boo = st.volley, n = Math.floor((GATE - WALL) / 126); for (let i = 0; i < n; i++) { const x = WALL + 110 + i * 126; if (x < v.x - 40 || x > v.x + v.w + 40 || Math.abs(x - 11310) < 60) continue; const near = Math.abs(x - st.tx) < 260, fallen = st.items.some(q => q.t === 'turret' && q.hp <= 0 && q.fall < 3), pose = fallen ? 'panic' : boo ? 'bow' : near ? ['wave', 'panic', 'wave', 'throw'][i % 4] : ['stand', 'wave', 'stand'][i % 3]; A().guard(x, top + 6 - (near && i % 2 ? Math.abs(Math.sin(t * 7 + i)) * 5 : 0), { t, seed: i, s: 0.95, face: x > st.tx ? -1 : 1, pose, lit: true, draw: boo ? L01(boo.t) : 0.5, aim: -0.7, hat: i % 4 === 2 ? 'hood' : 'kettle', beard: i % 5 === 1 ? '#8a5a2c' : i % 5 === 3 ? '#d8d2c8' : null }); if (pose === 'throw') turned(x, top - 50, t * 3, () => thing('cabbage', 0, 0, [-20, -20, 20, 20], 1.4), 0.5); }
      TOURNEY.strip('sgmer', 0, 0, art.FL, GATE + 20, 360, (c, xa, xb) => art.merlons(c, xa, xb, WALL + 50, GATE), { top: top - 46, k: 1.15 });
      for (let x = WALL + 150; x < GATE - 40; x += 210) if (x > v.x - 60 && x < v.x + v.w + 60) { shine(x, top + 66, 74, 0.45); A().torch(x, top + 70, 1, t, x); Lumen.lamp(x, top + 62, 130, '#ffa650', 0.55 + 0.06 * Math.sin(t * 11 + x)); }
      for (const g of st.items) if (g.t === 'turret') drawTurret(st, g, t, top);
      for (const it of st.items) if (it.kind === 'spout' && it.x > v.x - 60 && it.x < v.x + v.w + 60) put('gallows', it.x + POT, top - HOOK, [-20, -24, 100, HOOK + 10], c => V().things.gallows(c, HOOK), 1.4);
    });
  }
  function drawTurret(st, g, t, top) {
    if (g.hp <= 0) { put('turrub', g.x, top + 8, [-86, -64, 86, 22], c => { V().things.rubble(c, 130, 7); }); if (g.fall < 5) { shine(g.x, top - 20, 60, 0.3); A().flame(g.x - 14, top + 2, 0.6, t, 3); } return; }
    const j = g.jolt > 0 ? Math.sin(t * 60) * 4 * g.jolt : 0, hit = g.hp0 - g.hp; ctx.save(); ctx.translate(g.x + j, top); ctx.rotate(hit * 0.03); put('tur0', 0, 0, [-62, -100, 62, 8], c => V().things.turret(c, 0)); if (hit) put('crk' + hit, 0, -56, [-60, -52, 60, 60], c => cracks(c, 44, hit)); for (const [i, x] of [-24, 22].entries()) A().guard(x, -92, { t, seed: i + 7, s: 0.95, face: -1, pose: g.wind > 0.05 ? 'bow' : 'wave', draw: g.wind, aim: -0.25, lit: true }); put('tur1', 0, -96, [-66, -42, 66, 6], c => V().things.turret(c, 1)); ctx.restore(); Lumen.lamp(g.x, top - 50, 110, '#ffa650', 0.6);
  }
  function cracks(C, r, n) { const c = Quill.raw(C), L = []; for (let i = 0; i < n * 3; i++) { let a = i * 2.3 + 0.4, px = 0, py = 0; const q = [0, 0]; for (let k = 0; k < 4; k++) { a += Math.sin(i * 7 + k * 3) * 0.7; px += Math.cos(a) * r * 0.3; py += Math.sin(a) * r * 0.3; q.push(px, py); } L.push(q); } Quill.lines(c, L, 2.6, 'rgba(30,24,34,0.9)', { a: 0.6, b: 0.1 }); }

  /* ---------- drawing: the road and what is on it ---------- */
  function road(st, v) {
    const w = 320, i1 = Math.floor((v.x + v.w) / w), piece = i => {
      const xa = i * w, xb = xa + w, f = x => gyAt(x), lo = Math.min(f(xa), f(xb), f(xa + w / 2)) - 40, hi = Math.max(f(xa), f(xb), f(xa + w / 2)) + 340; if (xa >= LIP && xb <= BANK) return;
      put('road' + i, 0, 0, [xa, Math.floor(Math.min(lo, hi - 700)), xb + 0.7, Math.ceil(hi)], c => {
        const torn = (x, y, d) => [[-60, 21], [-17, 20], [-13, 12], [-9, 15], [-5, 6], [-1, 8], [4, 2], [9, 4], [15, 0], [2000, 0]].map(([v, u]) => [x + u * d, y + v]); // where the moat took the road: its edge is broken stone
        const cut = (x0, x1) => {
          const L = x0 === BANK ? torn(BANK, f(BANK), 1) : [[x0 === xa ? xa - 9 : x0, lo - 400], [x0 === xa ? xa - 9 : x0, lo + 2000]], R = x1 === LIP - 4 ? torn(x1, f(x1), -1) : [[x1 === xb ? xb + 9 : x1, lo - 400], [x1 === xb ? xb + 9 : x1, lo + 2000]];
          c.save(); c.beginPath(); for (const q of L) c.lineTo(q[0], q[1]); for (const q of R.slice().reverse()) c.lineTo(q[0], q[1]); c.closePath(); c.clip(); V().road(c, x0, x1, f, zone); if (x1 > BANK + 20 && x0 < OUT) V().mud(c, x0 - 6, x1 + 6, f, BANK + 4, OUT + 60); c.restore();
          for (const [E, y] of [[L, f(BANK)], [R, f(LIP - 4)]]) if (E.length > 2) Quill.lines(c, [E.filter(q => q[1] > y - 14 && q[1] < y + 20).flat()], 1.8, '#231d22', { a: 0.4, b: 0.6 });
        }; if (xa < LIP && xb > LIP) { cut(xa, LIP - 4); if (xb > BANK) cut(BANK, xb); } else if (xa < BANK && xb > BANK) cut(BANK, xb); else cut(xa, xb); }, 1.2);
    }; for (let i = Math.floor(v.x / w); i <= i1; i++) piece(i); comes('road', i1, 36, piece);
  }
  const WY = GY + 486;
  function moat(st, v, t) {
    if (v.x > BANK + 200 || v.x + v.w < LIP - 400) return; const w = BANK - LIP + 90; put('pool', LIP - 45, WY, [0, 0, w, 420], c => V().pool(c, w), 1.1);
    ctx.lineCap = 'round'; ctx.lineWidth = 1.6; for (let i = 0; i < 22; i++) { const x = LIP - 10 + (i * 53 % (BANK - LIP - 20)) + Math.sin(t * 1.3 + i) * 7, y = WY + 4 + (i * 37 % 70), q = 7 + (i * 13 % 13); ctx.strokeStyle = i % 3 ? 'rgba(226,236,232,' + (0.3 + 0.2 * Math.sin(t * 2 + i)).toFixed(2) + ')' : 'rgba(246,196,130,0.5)'; ctx.beginPath(); ctx.moveTo(x - q, y); ctx.quadraticCurveTo(x, y - 1.6, x + q, y); ctx.stroke(); }
    if (st.tx < LIP - 1500) return; put('ramp', LIP, gyAt(LIP - 4), [-344, -64, 60, 330], c => V().ramp(c), 1.2); put('stub', BANK + 4, gyAt(BANK), [-40, -60, 110, 60], c => V().stub(c));
  }
  function quays(st, v) { if (st.tx < LIP - 1500 || v.x > BANK + 200 || v.x + v.w < LIP - 400) return; put('bankL', LIP - 4, gyAt(LIP - 5), [-28, -4, 64, 336], c => V().bank(c, 1), 1.2); put('bankR', BANK, gyAt(BANK), [-64, -4, 28, 336], c => V().bank(c, -1), 1.2); } // (over the road's cut ends: their stones reach into the earth)
  function oilFire(st, v, t) { const D = st.ditch; if (!D) return; const x1 = D.oil; for (let x = LIP + 30; x < x1; x += 24) { if (x < v.x - 30 || x > v.x + v.w + 30) continue; const y = x < BANK + 6 ? WY + 6 : gyAt(x) + 8, s = 0.62 + 0.3 * Math.sin(x * 1.7) + (x > x1 - 60 ? 0.3 : 0); A().flame(x, y, s, t, x); } shine(x1 - 40, gyAt(x1) - 20, 150, 0.7); Lumen.lamp(x1 - 20, gyAt(x1) - 24, 220, '#ff9a48', 0.9); }
  function shieldAt(st, it, t) { // on the ground, on a post's arm, over the wall on a rope, in an owl's claws, on the masons' hoist
    const y = gyAt(it.x), n = (it.x / 10 | 0) % 4, k = ['star', 'moon', 'cross', 'sun'][n], col = ['#a5443c', '#4c6a84', '#5c7a56', '#b98544'][n], pic = (X, Y, r) => { turned(X, Y, r, () => put('shield' + k, 0, 0, [-18, -18, 18, 23], c => A().crestShield(c, 0, 0, 14, col, '#ead9ae', k), 1.8)); if (Math.sin(t * 2.2 + it.x) > 0.94) FXglint(X + 6, Y - 7); };
    const hang = (x0, y0, l) => { const r = Math.sin(t * 2 + it.x) * 0.1, X = x0 - Math.sin(r) * l, Y = y0 + Math.cos(r) * l; J().line(x0, y0, X, Y, 0); pic(X - Math.sin(r) * 13, Y + 13, r); };
    if (it.lvl === 0) pic(it.x, y - 12, -0.32 + Math.sin(t * 3 + it.x) * 0.04);
    else if (it.lvl < 4) { const sy = y - T.deck[it.lvl] - 34; if (st.k === 3) { const top = Math.min(V().FL - (it.lvl === 3 ? 298 : 256), sy - 24); hang(it.x, top, sy - 13 - top); } else { const H1 = Math.round(y - sy + 38); put('gib' + (st.k === 2 ? 1 : 0) + it.lvl, it.x, sy - 36, [-16, -26, 70, H1 + 16], c => J().props.gibbet(c, H1, st.k === 2 ? 1 : 0), 1.4); hang(it.x, sy - 34, 21); } }
    else if (it.lvl === 9) { const Y = GY - h(MUD) - it.y - 66 + Math.sin(t * 1.7 + it.x) * 5, f = [0, 1, 2, 1][Math.floor(t * 6 + it.x * 0.01) & 3]; J().line(it.x, Y, it.x, Y + 8, 0); pic(it.x, Y + 20, Math.sin(t * 2) * 0.08); put('owl' + f, it.x, Y, [-46, -54, 46, 16], c => V().things.owl(c, f), 1.7); }
    else { const top = gyAt(GATE) - WALK; put('hoist', it.x, top - 96, [-20, -36, 98, 106], c => V().things.hoist(c, 98), 1.4); hang(it.x, top - 104, 28); }
  }
  function FXglint(x, y) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fff6dc'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 1.4 : 7, a = i * Math.PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); }
  function watch(st, g, t) {
    const y = gyAt(g.x) + 2, LEG = [-54, -188, 52, 14], HUT = [-56, -44, 56, 10], ROOF = [-72, -62, 72, 8];
    if (g.hp <= 0) { const f = g.fall; put('wreckw', g.x + 20, y + 10, [-120, -80, 120, 24], c => V().things.wreck(c, 150, 5)); if (f < 0.75) { const u = f / 0.75; ctx.save(); ctx.translate(g.x, y); ctx.rotate(u * u * 1.35); ctx.globalAlpha = 1 - Math.max(0, u - 0.7) / 0.3; thing('wtLegs', 0, 0, LEG); ctx.translate(0, -176 + u * 20); ctx.rotate(-u * 0.6); thing('wtDark', 0, 0, [-42, -78, 42, 0]); thing('wtHut', 0, 0, HUT); ctx.translate(u * 30, -76 - u * 24); ctx.rotate(u * 1.2); thing('wtRoof', 0, 0, ROOF); ctx.restore(); } if (f < 12) { shine(g.x + 20, y - 26, 80, 0.4); A().flame(g.x - 10, y - 4, 0.9, t, 2); A().flame(g.x + 44, y - 2, 0.7, t, 6); Lumen.lamp(g.x + 10, y - 26, 150, '#ff9a40', 0.7); } return; }
    const j = (g.jolt || 0) * Math.sin(t * 55) * 0.02 + (g.hp0 - g.hp) * 0.045 + Math.sin(t * 1.4) * 0.004; ctx.save(); ctx.translate(g.x, y); ctx.rotate(j); thing('wtLegs', 0, 0, LEG); ctx.translate(0, -176); thing('wtDark', 0, 0, [-42, -78, 42, 0]);
    for (const [i, x] of [-20, 18].entries()) A().guard(x, -8, { t, seed: i + 3, s: 0.95, face: -1, pose: g.wind > 0.05 ? 'bow' : i ? 'stand' : 'wave', draw: g.wind, aim: -0.35, lit: true, hat: i ? 'hood' : 'kettle' });
    thing('wtHut', 0, 0, HUT); thing('wtPosts', 0, 0, [-50, -82, 50, -24]); ctx.translate(0, -76); thing('wtRoof', 0, 0, ROOF); ctx.restore(); Lumen.lamp(g.x, y - 215, 120, '#ffa650', 0.75); shine(g.x, y - 215, 60, 0.3);
  }
  function treb(st, g, t) {
    const y = gyAt(g.x) + 2, FR = [-112, -182, 112, 12]; if (g.hp <= 0) { put('wreckt', g.x + 10, y + 12, [-140, -90, 140, 26], c => { V().things.wreck(c, 200, 9); const w = V().wheelPic; w(c, -70, -14, 19, '#7b583d', 0.4); w(c, 60, -10, 19, '#7b583d', 1); }); if (g.fall < 0.8) { const u = g.fall / 0.8; ctx.save(); ctx.globalAlpha = 1 - u; ctx.translate(g.x, y - u * 10); ctx.rotate(u * 0.7); thing('trebFrame', 0, 0, FR); ctx.restore(); } if (g.fall < 14) { A().flame(g.x + 20, y - 8, 1, t, 4); shine(g.x + 20, y - 30, 90, 0.4); Lumen.lamp(g.x + 20, y - 30, 160, '#ff9a40', 0.7); } return; }
    const an = g.throwT > 0 ? K.lerp(0.75, 3.72, ease(g.throwT / 0.7)) : g.t2 < g.gap - 1.1 ? K.lerp(0.75, 3.72, ease(L01((g.t2 - 0.7) / Math.max(0.4, g.gap - 2)))) : 3.72 + g.wind * 0.14 + Math.sin(t * 30) * 0.01 * g.wind; const X = g.x + (g.jolt || 0) * Math.sin(t * 60) * 5; ctx.save(); ctx.translate(X, y); ctx.rotate((g.hp0 - g.hp) * -0.03);
    ctx.save(); ctx.translate(0, -162); ctx.rotate(an); thing('trebArm', 0, 0, [-140, -14, 90, 54]); if (!(g.throwT > 0) && g.t2 > 1.6) { ctx.translate(-134, 0); ctx.rotate(-an); J().line(-4, 0, -14, 26, 0); J().line(4, 0, 20, 26, 0); put('stoneS', 4, 34, [-26, -26, 26, 26], c => V().things.stone(c, 22, 5)); } ctx.restore(); thing('trebFrame', 0, 0, FR); ctx.restore();
    A().guard(g.x + 104, y + 2, { t, seed: 2, face: -1, pose: g.wind > 0 ? 'wave' : 'hammer', beard: '#b0803a' }); A().guard(g.x - 86, y + 6, { t, seed: 5, face: -1, pose: g.hp < g.hp0 ? 'panic' : g.throwT > 0 ? 'cheer' : 'wave', hat: 'hood' }); Lumen.lamp(g.x - 120, y - 40, 120, '#ffa650', 0.7); A().flame(g.x - 124, y + 2, 0.7, t, 9);
  }
  const chain = (x0, y0, x1, y1, sag) => { const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 12)), a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i <= n; i++) { const q = i / n; turned(K.lerp(x0, x1, q), K.lerp(y0, y1, q) + Math.sin(q * Math.PI) * sag, a, () => put('link' + (i & 1), 0, 0, [-10, -8, 10, 8], c => J().props.link(c, i & 1), 1.8)); } };
  const SM = { fence: [-58, -56, 62, 12], stall: [-62, -106, 62, 12], privy: [-34, -92, 34, 12], rick: [-58, -118, 58, 16] };
  function behind(st, v, t) {
    for (const it of st.items) {
      if (it.x < v.x - 260 || it.x > v.x + v.w + 200) continue; const y = gyAt(it.x);
      if (it.kind === 'arch') { const X = it.x + 150; thing('oak', X, gyAt(X) + 2, [-160, -720, 170, 20], 1.1); }
      else if (it.kind === 'target') { if (it.t === 'watch') watch(st, it, t); else if (it.t === 'treb') treb(st, it, t); }
      else if (it.kind === 'shield' && !it.done && !(it.lvl === 8)) shieldAt(st, it, t);
      else if (it.gone) continue;
      else if (it.kind === 'barricade') put('barr' + (it.v || 0), it.x, y + 6, [-72, -96, 72, 16], c => V().things.barricade(c, it.v || 0));
      else if (it.kind === 'boom') { const g = st.items.find(q => q.kind === 'target' && q.x === it.of), ty = g.t === 'turret' ? V().FL - 300 : gyAt(g.x) - 176; chain(it.x + 4, y - 104, g.x - 20, ty, 20); turned(it.x + 24, y + 6, 0, () => put('barr5', 0, 0, [-72, -96, 72, 16], c => V().things.barricade(c, 5)), 1.32); }
      else if (it.kind === 'smash') thing(it.w, it.x, y + 6, SM[it.w]);
      else if (it.kind === 'log') thing('log', it.x, y + 8, [-16, -28, 16, 6]);
    }
  }
  function boughs(st, v, t) { for (const it of st.items) if (it.kind === 'arch' && it.x > v.x - 260 && it.x < v.x + v.w + 240) turned(it.x, gyAt(it.x) - 276, Math.sin(t * 1.3 + it.x) * 0.008, () => thing('bough', 0, 0, [-160, -190, 224, 44], 1.2)); }

  /* ---------- drawing: the tower and the heroes ---------- */
  const HIDE = [-14, -34, 20, 34], hide = (k, x, y, a) => turned(x, y, a, () => put('hide' + k, 0, 0, HIDE, c => V().tower.hide(c, k), 1.6)), piece = (key, x, y, box, k) => put('w_' + key, x, y, box, c => V().tower[key](c), k);
  function tower(st, t, part) {
    const TW = V().tower, D = T.deck, y = towerY(st); ctx.save(); ctx.translate(st.tx, y); ctx.rotate(towerA(st));
    if (part === 0) {
      ctx.save(); ctx.rotate(-towerA(st) * 0.3); ctx.fillStyle = 'rgba(20,14,22,0.42)'; if (st.fh == null) { ctx.beginPath(); ctx.ellipse(6, 5, 116, 10, 0, 0, TAU); ctx.fill(); } ctx.restore();
      put('twb', 0, 0, [-90, -312, 90, 4], c => TW.back(c, D)); for (const [x, hh, yy] of [[-46, 52, 30], [46, 82, 86], [-46, 82, 86], [46, 82, 168], [-46, 82, 168], [46, 52, 30]]) put('lad' + hh, x, -yy, [-14, -hh - 2, 14, 2], c => TW.ladder(c, hh)); for (const k of [1, 2, 3]) put('deck', 0, -D[k], [-70, -4, 70, 14], c => TW.deck(c, 66));
      for (const [x, yy, i] of [[-26, D[2] - 14, 0], [22, D[3] - 14, 1]]) lantern(x, -yy, t, i); const ram = st.ramT > 0 ? Math.sin((0.42 - st.ramT) / 0.42 * Math.PI) * 58 : Math.sin(t * 1.6) * 1.5; for (const q of [14, 52]) J().line(q, -D[2] + 12, q + ram, -D[1] - 26, 0); piece('ram', 34 + ram, -D[1] - 20, [-62, -24, 78, 16]);
    } else {
      put('twf', 0, 0, [-90, -316, 90, 4], c => TW.front(c, D));
      for (let i = 0; i < 6; i++) if (st.hits > i) hide(i, 74, -62 - i * 44, Math.sin(t * 3 + i) * 0.02 + (st.hurtT > 0 ? Math.sin(t * 50 + i) * 0.05 : 0)); if (st.hits > 6) { ctx.strokeStyle = '#e2b858'; ctx.lineWidth = 3; ctx.strokeRect(62, -306, 27, 270); }
      for (const x of T.wheel) turned(x, -22, st.wheelA, () => put('whl' + (st.gold ? 'g' : ''), 0, 0, [-26, -26, 26, 26], c => V().wheelPic(c, 0, 0, 23, st.gold ? '#c99a40' : '#7f5d42'), 1.6));
      piece('bar', T.bar + 20, 0, [-18, -66, 42, 2], 1.5);
      // the banner on its mast, the ballista, the roof
      put('mast', -64, -300, [-8, -76, 8, 6], c => { A().wood(c, -2.6, -66, 5.2, 68, '#6b4e3a', 4, true); QB.ball(Quill.raw(c), 0, -69, 4.4, '#c39a48', 2); }); A().flagCloth(-62, -360, 66, 40, '#a5443c', '#ddcfae', t * (1 + Math.min(1.5, Math.abs(st.v) / 160)), ctx, 'star');
      const g = target(st), rec = st.recoil || 0; { const gx = g ? g.x - (st.tx + 54) : 400, gy = g ? (gyAt(g.x) - g.y) - (y - D[3] - 30) + aim(st) * 74 : -40, an = g ? Math.atan2(gy, gx) : -0.12; ctx.save(); ctx.translate(40, -D[3] - 2); put('bstand', 0, 0, [-20, -30, 22, 4], c => { A().wood(c, -4, -24, 8, 26, '#7b583d', 2, true); A().wood(c, -14, -4, 28, 6, '#7b583d', 3); }); ctx.translate(0, -26); ctx.rotate(an - towerA(st)); ctx.translate(-rec * 8, 0); piece('ballista', 0, 0, [-32, -12, 40, 12], 1.6); piece('ballistaBow', 16, 0, [-14, -40, 28, 40], 1.6); const pull = st.reload > 0 ? 0 : 1; J().line(14, -31, 14 - 28 * pull, 0, 0, '#e2d6b8', 1.3); J().line(14 - 28 * pull, 0, 14, 31, 0, '#e2d6b8', 1.3); if (pull) piece('bolt', 10, -6, [-32, -10, 36, 10], 1.6); ctx.restore(); }
      const B0 = st.bridge; if (st.k === 3) turned(66, -D[3] + 4, -Math.PI / 2 * (1 - B0.open) + (B0.down ? 0.06 : 0), () => piece('bridge', 0, 0, [-6, -14, 136, 16]));
      const an = K.lerp(-1.72, -0.03, ease(st.roof)); ctx.save(); ctx.translate(-64, -304); ctx.rotate(an + Math.sin(t * 2.4) * 0.008); piece('roof', 0, 0, [-24, -46, 190, 40]); for (const [x, a] of st.stuck) turned(x, -14, a + Math.PI / 2 - 0.6, () => put('arrow0', 0, 0, [-32, -7, 12, 7], c => V().things.arrow(c, 0), 1.6)); ctx.restore();
      for (const f of st.fires) { const late = f.t > S.burnT - 3, s = 0.62 + Math.min(1, f.t / 6) * 0.75 - (f.hit > 0 ? 0.25 : 0) + (late ? 0.12 * Math.sin(t * 12) : 0), X = f.x, Y = -D[f.lvl] + 1; shine(X, Y - 20, 66 * s, 0.6); A().flame(X, Y, s, t, f.x + f.lvl); if (late) A().flame(X + 13, Y, s * 0.6, t, f.x + 5); Lumen.lamp(X, Y - 18, 130, '#ff9a48', 0.85 + 0.1 * Math.sin(t * 13 + X)); }
      if (st.mend > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = st.mend * 0.7; for (let i = 0; i < Math.min(6, st.hits); i++) hide(i, 74, -62 - i * 44, 0); ctx.restore(); }
    }
    ctx.restore();
  }
  const lantern = (x, y, t, i) => turned(x, y, Math.sin(t * 2.2 + i * 2) * 0.16, () => { put('lan', 0, 24, [-14, -28, 14, 12], c => TPen.lantern(Quill.raw(c), 0, 0, 1.1, '#ffc870'), 1.8); shine(0, 20, 36, 0.5); Lumen.lamp(0, 18, 116, '#ffb45c', 0.8 + 0.05 * Math.sin(t * 9 + i)); });
  function pipDraw(st, t) {
    const c = st.he, [x, y] = heroAt(st, 0), roll = st.state === 'roll' || st.state === 'fly', o = { s: 1.2, face: c.face, vx: c.vx * 0.9, rot: c.lvl > 0 ? towerA(st) : 0, mood: roll ? 'scared' : st.fires.length ? 'fierce' : '' };
    if (c.knock > 0) { o.rot += Math.sin(c.knock * 9) * 0.3; o.mood = 'dizzy'; o.vx = 0; o.pose = 'crouch'; } else if (c.climb) { o.pose = 'climb'; o.vy = -80; o.air = true; } else if (c.duck) { o.pose = 'crouch'; o.sy = 0.66; o.sx = 1.18; o.vx = 0; } else if (st.roof > 0.2 && st.state === 'go') { o.pose = 'carry'; o.gaze = [0, -1]; o.vx = 0; o.mood = 'fierce'; } else if (st.state === 'fly') { o.pose = 'cheer'; o.air = true; o.mood = 'wow'; } else if (st.state === 'bridge' && G.players[0].input.act && c.lvl === 3) { o.pose = 'push'; o.face = 1; o.vx = 0; } else if (c.lvl === 0 && c.x > T.half) { const k = st.pull0 || 0; o.pose = 'pull'; o.face = -1; o.rot = 0.25 + k * 1.2; o.mood = 'fierce'; o.vx = 0; } else if (roll && Math.abs(c.vx) < 1) o.hands = [[-14, -26], [14, -26]];
    else if (c.act > 0) o.hands = [[c.face * 15, -20 + Math.sin(c.act * 26) * 8], [c.face * 12, -14 + Math.sin(c.act * 26) * 8]];
    Lens.hero(0, x, y, o); if (c.act > 0 && fireAt(st, c)) turned(x + c.face * 18, y - 24, c.face * (0.4 + Math.sin(c.act * 26) * 1.1), () => put('hide2', 0, 8, HIDE, q => V().tower.hide(q, 2), 1.6), 0.9);
    if (c.act > 0 && st.boards.length) turned(x + c.face * 14, y - 22, c.face * (-0.9 + (0.24 - c.act) * 9), () => thing('mallet', 0, 0, [-14, -48, 14, 8], 1.6));
  }
  function boDraw(st, t) {
    const u = st.pu, [x, y] = heroAt(st, 1), o = { s: 1.2, face: 1, vx: st.v }; let X = x + 3;
    if (u.up > 0) { o.pose = 'hang'; o.air = true; o.mood = 'wow'; o.vx = 0; J().line(x, y - 40, st.tx - 30, towerY(st) - 330, 0, '#c2a468', 2.4); }
    else if (u.knock > 0) { o.rot = -1.2; o.mood = 'dizzy'; o.air = true; o.vx = 0; X -= 6; } else if (u.off < 0) { o.vx = 190; o.mood = 'fierce'; } else if (u.duck) { o.pose = 'crouch'; o.sy = 0.68; o.sx = 1.16; o.vx = 0; X += 6; }
    else if (st.state === 'fly') { o.pose = 'hang'; o.rot = -1.1; o.air = true; o.mood = 'wow'; X += 8; } else if (st.state === 'roll') { o.hands = [[15, -26], [16, -20]]; o.rot = st.brake ? -0.72 : -0.38 + Math.sin(t * 16) * 0.08; o.mood = st.brake ? 'fierce' : 'scared'; o.vx = st.brake ? 0 : st.v; o.air = st.brake; }
    else if (st.state === 'ditch') { const k = st.pull1 || 0; o.pose = 'push'; o.rot = 0.18 + k * 1.1; o.mood = 'fierce'; o.vx = k > 0 ? 160 : 0; X += k * 14; } else if (st.heave > 0) { o.pose = 'push'; o.rot = 0.42; o.mood = 'fierce'; X += 5; } else { const i = G.players[1].input; if (i.right) { o.pose = 'push'; o.rot = 0.14 + (st.strain || 0) * 0.14; if (st.strain > 0.6) o.mood = 'fierce'; if (Math.abs(st.v) < 12) o.vx = 90; } else if (i.left && st.state === 'go') { o.pose = 'pull'; o.rot = -0.24; o.vx = 0; o.mood = 'fierce'; } else o.hands = [[13, -22], [12, -17]]; }
    ctx.fillStyle = 'rgba(20,14,22,0.35)'; if (!u.up && st.fh == null) { ctx.beginPath(); ctx.ellipse(X, y + 2, 17, 3.6, 0, 0, TAU); ctx.fill(); } Lens.hero(1, X, y, o);
  }
  function movers(st, v, t) {
    for (const r of st.rollers) { const y = gyAt(r.x) - r.r + 4; turned(r.x, y, r.a, () => thing(r.k, 0, 0, r.k === 'hay' ? [-42, -42, 42, 42] : [-21, -21, 21, 21], 1.5)); if (r.k === 'hay') { for (let i = 0; i < 5; i++) { const a = r.a + i * 1.257; A().flame(r.x + Math.cos(a) * 24, y + Math.sin(a) * 24 + 6, 0.62, t, i); } shine(r.x, y, 110, 0.7); Lumen.lamp(r.x, y - 10, 210, '#ff9444', 1); if (Math.random() < 0.4) A().fx(st, r.x + rnd(-10, 26), y - 20, (X, Y) => FX.smoke(X, Y, 1, 'rgba(76,62,62,0.55)', 12)); } }
    for (const q of st.stones) { const u = L01(q.t / S.boulderT), y1 = gyAt(q.x) - 20, x = K.lerp(q.x0, q.x, u), y = K.lerp(q.y0, y1, u) - Math.sin(u * Math.PI) * 190, gy = gyAt(q.x) + 6; ctx.fillStyle = 'rgba(20,12,18,' + (0.2 + 0.4 * u) + ')'; ctx.beginPath(); ctx.ellipse(q.x, gy, S.boulderR * (1.15 - 0.4 * u), 9, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(226,' + (128 - 40 * u | 0) + ',84,' + (0.55 + 0.4 * Math.sin(t * 20)) + ')'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.setLineDash([8, 10]); ctx.lineDashOffset = -t * 40; ctx.beginPath(); ctx.ellipse(q.x, gy, S.boulderR, 10, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); turned(x, y, -t * 5, () => put('stoneS', 0, 0, [-26, -26, 26, 26], c => V().things.stone(c, 22, 5))); }
    for (const a of st.arrows) { const x1 = a.fire ? st.tx + a.fx : a.x1, y1 = a.fire ? gyAt(st.tx) - T.deck[a.lvl] - (st.roof >= 1 ? 60 + T.top - T.deck[a.lvl] - 60 : 16) : a.y1, u = L01(a.t / a.T), at = q => [K.lerp(a.x0, x1, q), K.lerp(a.y0, y1, q) - (a.fire ? Math.sin(q * Math.PI) * 90 : 0)], [x, y] = at(u), [px, py] = at(Math.max(0, u - 0.09)), an = Math.atan2(y - py, x - px); if (a.lit && !a.in) { const g = ctx.createLinearGradient(px, py, x, y), [bx, by] = at(Math.max(0, u - 0.22)); g.addColorStop(0, 'rgba(255,150,64,0)'); g.addColorStop(1, 'rgba(255,206,130,0.8)'); ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(px, py); ctx.lineTo(x, y); ctx.stroke(); shine(x, y, 26, 0.8); Lumen.lamp(x, y, 90, '#ffa040', 0.8); } turned(x, y, an, () => put('arrow' + (a.lit ? 1 : 0), 0, 0, [-32, -7, 12, 7], c => V().things.arrow(c, a.lit), 1.6)); }
    for (const b of st.bolts) { const u = L01(b.t / b.T), x = K.lerp(b.x0, b.x1, u), y = K.lerp(b.y0, b.y1, u) - Math.sin(u * 3.14) * 16, an = Math.atan2(b.y1 - b.y0, b.x1 - b.x0) - 0.1 + u * 0.2; ctx.strokeStyle = 'rgba(250,236,206,0.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * 70, y - Math.sin(an) * 70); ctx.lineTo(x, y); ctx.stroke(); turned(x, y, an, () => piece('bolt', 0, 0, [-32, -10, 36, 10], 1.6)); }
    if (st.giant) { const g = st.giant, y = (g.x > LIP ? gyAt(LIP - 6) - 74 + (g.y || 0) : gyAt(g.x) - 74); if (!g.wet || g.y < 190) { ctx.fillStyle = 'rgba(20,14,22,0.4)'; if (!(g.x > LIP)) { ctx.beginPath(); ctx.ellipse(g.x, y + 78, 76, 10, 0, 0, TAU); ctx.fill(); } turned(g.x, y, g.a, () => put('giant', 0, 0, [-88, -88, 88, 88], c => V().things.stone(c, 80, 11), 1.3)); if (!(g.x > LIP) && Math.random() < 0.7) A().fx(st, g.x - 30, y + 76, (X, Y) => FX.dust(X, Y, -1, 3, 'rgba(150,140,140,0.6)')); } }
  }
  /* The porridge: a cauldron on a gallows above the wall. It leans a little as a warning, then tips right over; the stream falls from
     its lip at it.x onto the tower's roof, its top deck, or the road. */
  const POT = 24, HOOK = 124;
  function spoutsDraw(st, v, t) {
    for (const it of st.items) {
      if (it.kind !== 'spout' || it.x < v.x - 60 || it.x > v.x + v.w + 60) continue; const p = it.p === undefined ? S.spoutOn + 1 : it.p, cyc = S.spoutOn + S.spoutOff, cy = V().FL - 262 - HOOK + 32, over = Math.abs(it.x - st.tx) < T.half + 34, y1 = over ? gyAt(st.tx) - (st.roof > 0.8 ? T.top + 16 : T.deck[3]) : gyAt(it.x) + 6;
      const lean = p < S.spoutOn ? 0.62 + 0.63 * ease(L01(p / 0.2)) : p < S.spoutOn + 0.6 ? 1.25 * (1 - ease(L01((p - S.spoutOn) / 0.6))) : 0.62 * ease(L01((p - cyc + 0.8) / 0.7)), a = -lean + (lean < 0.05 ? Math.sin(t * 1.3 + it.x) * 0.03 : Math.sin(t * 22) * 0.012), y0 = cy + 9;
      if (it.on) pour(st, it.x, y0, y1, p, t);
      turned(it.x + POT, cy - 32, Math.sin(t * 1.3 + it.x) * 0.02, () => { thing('bail', 0, 0, [-30, -8, 30, 42], 1.7); }); turned(it.x + POT, cy, a, () => thing('cauldron', 0, 0, [-32, -24, 32, 38], 1.8));
      if (lean > 0.3 && Math.random() < 0.25) A().fx(st, it.x + 6, cy - 6, (X, Y) => FX.smoke(X, Y, 1, 'rgba(250,242,224,0.4)', 11));
    }
  }
  function pour(st, x, y0, y1, p, t) {
    const u = L01(p / 0.16), end = K.lerp(y0, y1, u), off = L01((p - S.spoutOn + 0.24) / 0.24), top = K.lerp(y0, end, off * off), n = 12, wide = q => (4 + 7.5 * Math.min(1, q * 2.4)) * (1 + 0.16 * Math.sin(q * 9 - t * 21) + 0.1 * Math.sin(q * 21 - t * 31)), mid = q => x + Math.sin(q * 5 - t * 8) * 1.8, Y = q => K.lerp(top, end, q), side = s => Array.from({ length: n + 1 }, (_, i) => [mid(i / n) + s * wide(i / n), Y(i / n)]);
    const L = side(-1), R = side(1).reverse(), curve = P => { for (let i = 0; i < P.length - 1; i++) ctx.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); };
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(off > 0 ? x : x + 9, off > 0 ? top : y0 - 9); curve(L); const tip = u < 1 ? 13 : 3; ctx.bezierCurveTo(x - 11, end + tip, x + 11, end + tip, R[0][0], R[0][1]); curve(R); ctx.closePath(); ctx.fillStyle = '#dcc48e'; ctx.fill(); ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 2.2; ctx.stroke(); ctx.clip();
    ctx.strokeStyle = 'rgba(150,112,62,0.55)'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(mid(i / n) + wide(i / n) * 0.8, Y(i / n)); ctx.stroke();
    for (let i = 0; i < 9; i++) { const q = (t * 1.9 + i * 0.137) % 1, X = mid(q) + Math.sin(i * 2.4) * wide(q) * 0.6, l = 9 + (i * 7) % 13; ctx.strokeStyle = i % 3 === 2 ? 'rgba(134,98,54,0.5)' : 'rgba(253,246,224,0.85)'; ctx.lineWidth = 1.4 + (i % 3) * 0.7; ctx.beginPath(); ctx.moveTo(X, Y(q)); ctx.lineTo(X + Math.sin(i) * 1.5, Y(q) + l); ctx.stroke(); } ctx.restore();
    if (u >= 1) { // it spreads where it lands, and runs over the edge
      const r = 15 + 8 * L01(p / 0.6); ctx.fillStyle = '#e4d09e'; ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - r, y1 + 1); for (let i = 0; i <= 8; i++) { const q = i / 8; ctx.lineTo(x - r + 2 * r * q, y1 - 2 - Math.sin(q * Math.PI) * (5 + 2.5 * Math.sin(t * 24 + i * 2.1))); } ctx.quadraticCurveTo(x + r * 1.05, y1 + 3, x + r * 0.7, y1 + 3); ctx.lineTo(x - r * 0.7, y1 + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (Math.random() < 0.8) A().fx(st, x, y1, (X, Y2) => { FX.splash(X, Y2, 0.35, '#e6d6ac'); FX.smoke(X, Y2 - 6, 1, 'rgba(250,242,224,0.4)', 14); });
    }
  }
  function boardersDraw(st, t) { for (const b of st.boards) { let x, y, o = { t, seed: 4, face: b.x < 0 ? 1 : -1, hat: 'kettle', beard: b.side > 0 ? '#8a5a2c' : null }; if (b.st === 'in') { const u = L01(b.t / 0.62), [x1, y1] = spot(st, b.x, T.deck[3]), x0 = b.sx, y0 = V().FL - 262; x = K.lerp(x0, x1, u); y = K.lerp(y0, y1, u) - Math.sin(u * 3.14) * 90; o.pose = 'cheer'; o.mood = 'grim'; o.face = Math.sign(x1 - x0) || 1; } else if (b.st === 'work') { [x, y] = spot(st, b.x, T.deck[3]); o.pose = 'hammer'; o.face = b.x < 0 ? -1 : 1; } else { [x, y] = spot(st, b.x, T.deck[3]); y += b.y || 0; o.pose = b.laugh ? 'cheer' : 'panic'; o.mood = b.laugh ? 'happy' : 'dizzy'; o.rot = b.laugh ? 0 : b.t * 9 * Math.sign(b.vx); } A().guard(x, y, o); } }
  function bitsDraw(st, t) {
    for (const b of st.bits) { const al = Math.min(1, (b.k === 'guard' ? 2.6 : 5) - b.t); if (al <= 0) continue; ctx.save(); ctx.globalAlpha = al; if (b.k === 'guard') { ctx.globalAlpha = 1; A().guard(b.x, b.y, { t, seed: b.seed, pose: 'panic', mood: 'dizzy', rot: b.a, hat: b.seed % 2 ? 'kettle' : 'hood' }); ctx.restore(); continue; }
      ctx.translate(b.x, b.y); ctx.rotate(b.a); if (b.k === 'beam') put('bb' + b.seed, 0, 0, [-34, -7, 34, 7], c => A().wood(c, -30, -4.4, 60, 8.8, ['#96704e', '#7b583d', '#a27a50'][b.seed % 3], b.seed), 1.3); else if (b.k === 'stone') { ctx.scale(b.s / 14, b.s / 14); put('bs' + b.seed, 0, 0, [-22, -22, 22, 16], c => QB.rock(Quill.raw(c), 0, 11, 30, { mid: ['#7b808a', '#8d8f94', '#6b707b'][b.seed % 3] }, b.seed), 1.3); } else if (b.k === 'hide') put('hide' + b.seed % 6, 0, 0, HIDE, c => V().tower.hide(c, b.seed % 6), 1.6); else if (b.k === 'log') thing('log', 0, 10, [-16, -28, 16, 6]); ctx.restore(); }
  }
  function sight(st, t) { // where the ballista points: a dotted line, bright on the mark
    const g = target(st); if (!g || st.he.lvl !== 3 || st.he.climb || st.state !== 'go' || st.volley) return; const [x0, y0] = spot(st, T.ball + 40, T.deck[3] + 32), a = aim(st), on = onMark(st) && st.reload <= 0, x1 = g.x, ym = gyAt(g.x) - g.y, y1 = ym + a * 74, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 24, n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 15), sh = (t * 3) % 1;
    for (let i = 0; i < n; i++) { const u = (i + sh) / n, w = 1 - u, X = w * w * x0 + 2 * w * u * mx + u * u * x1, Y = w * w * y0 + 2 * w * u * my + u * u * y1; for (const [r, c] of [[on ? 3.4 : 2.8, 'rgba(40,24,24,0.6)'], [on ? 2.4 : 1.8, on ? '#ffe9b4' : 'rgba(244,236,214,0.85)']]) { ctx.fillStyle = c; circle(X, Y, r); ctx.fill(); } }
    turned(x1, ym, t * 0.8, () => put('mark' + (on ? 1 : 0), 0, 0, [-34, -34, 34, 34], c => J().props.mark(c, on ? 1 : 0), 1.7), 1.05 + Math.sin(t * 5) * 0.05); for (const [r, c] of [[on ? 9 : 7.4, '#2c1e20'], [on ? 7 : 5.4, on ? '#ffe9b4' : '#d9603f']]) { ctx.fillStyle = c; circle(x1, y1, r); ctx.fill(); }
  }
  function gate(st, v, t) {
    if (v.x + v.w < GATE - 60) return; const art = V(), top = art.FL - WALK, i0 = Math.floor((Math.max(v.x, GATE - 40)) / 320), i1 = Math.floor(Math.min(v.x + v.w, END + 60) / 320);
    // behind the walk: its parapet, torches on posts
    for (let i = i0; i <= i1; i++) put('gmer' + i, 0, 0, [i * 320, top - 46, i * 320 + 320.7, top + 6], c => art.parapet(c, i * 320, i * 320 + 320, GATE + 30, END + 24, HOLES));
    for (let x0 = GATE + 120; x0 < END; x0 += 230) { if (pit(x0)) continue; const x = x0 + (st.items.some(q => q.lvl === 8 && x0 > q.x - 30 && x0 < q.x + 100) ? 66 : 0); // (never behind a hoist)
      put('tpost', x, top, [-14, -94, 14, 4], c => { A().wood(c, -3, -80, 6, 82, '#6b4e3a', 4, true); TPen.iron(Quill.raw(c), TPen.poly(-9, -90, 9, -90, 5, -74, -5, -74), '#5d5c62'); TPen.strap(Quill.raw(c), -5, -60, 10, 4); }); shine(x, top - 96, 66, 0.45); A().flame(x, top - 86, 0.62, t, x); Lumen.lamp(x, top - 96, 170, '#ffa650', 0.75); }
    for (let i = i0; i <= i1; i++) put('gate' + i, 0, 0, [i * 320, top - 12, i * 320 + 320.7, top + 430], c => art.gate(c, i * 320, i * 320 + 320, GATE, END + 30, HOLES), 1.15);
    HOLES.forEach(([a, b], n) => { thing('scaffold', (a + b) / 2, top + 176, [-80, -84, 80, 82]); const T = st.planks && st.planks[n]; if (T) { const u = L01((t - T) / 0.3), w = b - a + 44; turned((a + b) / 2, top - 120 * (1 - u) * (1 - u), (1 - u) * 0.3, () => put('plank' + n, 0, 0, [-w / 2 - 6, -8, w / 2 + 6, 14], c => { A().wood(c, -w / 2, -3, w, 8, '#8a6442', 7); for (const q of [-1, 1]) TPen.strap(Quill.raw(c), q * (w / 2 - 14) - 3, -4, 6, 10); })); } });
    // the flagpole at the end, and the spar where the baron's cloak will catch
    turned(END + 24, top + 34, -0.42, () => put('spar', 0, 0, [-4, -8, 76, 8], c => { A().wood(c, 0, -3.4, 66, 6.8, '#6b4e3a', 3); QB.ball(Quill.raw(c), 68, 0, 5, '#c39a48', 2); })); put('pole', END - 3.5, top, [-10, -204, 10, 4], c => { A().wood(c, -3, -190, 6, 192, '#6b4e3a', 5, true); QB.ball(Quill.raw(c), 0, -194, 5.4, '#c39a48', 2); }); const fall = st.state === 'end' && st.sT > 1; A().flagCloth(END - 1, top - 188, 96, 60, ...(fall ? ['#a5443c', '#ddcfae'] : ['#3a3742', '#b98f44']), t, ctx, fall ? 'star' : 'boar');
    if (st.state !== 'dash' && st.state !== 'end' && st.state !== 'drop' || st.state === 'drop' && !st.bridge.down) for (let i = 0; i < 4; i++) A().guard(GATE + 34 + i * 38, top, { t, seed: i, face: -1, pose: st.state === 'bridge' ? (i % 2 ? 'panic' : 'wave') : 'stand', beard: i === 2 ? '#8a5a2c' : null });
    const D = st.dash; if (D) {
      for (const it of st.items) if (it.lvl === 8 && !it.done) shieldAt(st, it, t); else if (it.lvl === 8) put('hoist', it.x, top - 96, [-20, -36, 98, 106], c => V().things.hoist(c, 98), 1.4);
      for (const r of D.rol) turned(r.x, top - 14 - r.y, r.a, () => thing('cabbage', 0, 0, [-20, -20, 20, 20], 1.8));
      const b = D.b, run = b.v > 0 && st.state === 'dash'; A().baron(b.x, top - b.y - (b.hang ? -60 : 0), { t, s: 1.05, face: st.state === 'end' && !st.off ? -1 : 1, pose: b.hang ? 'hang' : run ? 'run' : st.off ? 'hang' : 'fist', trophy: st.state === 'dash', mood: b.hang || run ? 'scared' : 'grim', rot: b.hang ? Math.sin(t * 3) * 0.12 : 0 });
      D.r.forEach((a, id) => { if (a.back > 0) return; const end = st.state === 'end', o = { s: 1.24, face: a.face, vx: a.vx, vy: -a.vy, air: !a.g, mood: a.trip > 0 ? 'dizzy' : end ? 'happy' : 'fierce', rot: a.trip > 0 ? 1.1 * a.face : 0 }; if (end) { o.pose = 'cheer'; o.hands = st.fin && st.fin.u >= 1 ? (id ? [[-15, -38], [-10, -42]] : [[15, -38], [10, -42]]) : null; if (!o.hands) delete o.hands; } ctx.fillStyle = 'rgba(20,14,22,0.35)'; if (a.y > -5 && !hole(a.x)) { ctx.beginPath(); ctx.ellipse(a.x, top + 1, 16, 3.4, 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = a.inv > 0 && Math.floor(t * 16) % 2 ? 0.5 : 1; Lens.hero(id, a.x, top - Math.max(a.y, -200), o); ctx.globalAlpha = 1; });
      if (st.fin) { const F = st.fin; shine(F.x, top - F.y - 26, 70, 0.4); put('trophy', F.x, top - F.y, [-34, -60, 34, 6], c => A().trophy(c, 0, 0, 1.1), 2); Lumen.lamp(F.x, top - F.y - 30, 170, '#ffe0a0', 0.9); }
    }
  }
  function frontLayer(st) { Lens.layer(1.4, st.camX, st.camY, v => { const w = 980; for (let i = Math.floor((v.x - 330) / w); i * w < v.x + v.w; i++) { const x = i * w + 380 + (i * 137) % 260, wx = (x - 330) / 1.4 + 330; if (i < 0 || wx > LIP - 500 && wx < BANK + 300 || wx > GATE - 260) continue; const [a, b, m] = zone(wx), k = m < 0.5 ? a : b; put('fr' + k + (i % 2), x, 700 - h(wx), [-60, -240, 380, 60], c => V().front(c, k, i % 2), 0.7); } }, 1); }

  function drawAll(st) {
    const t = st.clock; Lens.flow(st.camX, st.camY); Lens.layer(1, st.camX, st.camY, v => {
      moat(st, v, t); road(st, v); quays(st, v); behind(st, v, t); if (st.state !== 'smash') { tower(st, t, 0); if (!st.dash) { if (st.he.lvl > 0 || st.he.climb) pipDraw(st, t); } boardersDraw(st, t); tower(st, t, 1); if (!st.dash) { if (st.he.lvl === 0 && !st.he.climb) { const [px, py] = heroAt(st, 0); J().line(px - 10, py - 22, st.tx + 74, gyAt(st.tx) - 34, 0, '#c2a468', 2.4); pipDraw(st, t); } boDraw(st, t); } }
      else for (const id of [0, 1]) Lens.hero(id, st.tx - 70 + id * 130, gyAt(st.tx - 70 + id * 130), { s: 1.2, mood: 'dizzy', pose: 'sit', face: id ? -1 : 1 });
      boughs(st, v, t); spoutsDraw(st, v, t); oilFire(st, v, t); movers(st, v, t); gate(st, v, t); bitsDraw(st, t); sight(st, t); Lumen.lamp(st.tx + 20, gyAt(st.tx) - 140, 300, '#ffcf9a', 0.24);
    }); frontLayer(st);
    if (st.state === 'roll' && st.v > 200) { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 13; i++) { const q = (i * 0.618) % 1, x = 1100 - ((t * (1100 + q * 700) + i * 233) % 1500), y = 40 + ((i * 71) % 420), k = L01((st.v - 200) / 90) * (0.1 + q * 0.12); ctx.strokeStyle = 'rgba(222,234,236,' + k.toFixed(3) + ')'; ctx.lineWidth = 1 + q * 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90 + q * 130, y - (90 + q * 130) * 0.3); ctx.stroke(); } ctx.restore(); } for (const g of st.items) if (g.kind === 'target' && g.jolt > 0) g.jolt = Math.max(0, g.jolt - 0.05); st.recoil = Math.max(0, (st.recoil || 0) - 0.08); if (st.hurtT > 0) st.hurtT -= 1 / 60; if (st.mend > 0) st.mend = Math.max(0, st.mend - 0.02);
  }
  const draw = st => Quill.bare(() => drawAll(st));

  /* ---------- HUD ---------- */
  const icShield = c => A().crestShield(c, 0, -1, 7.4, '#c23a34', '#f7e3a8', 'star'), icHide = c => { c.scale(0.4, 0.4); c.translate(-2, 0); V().tower.hide(c, 0); };
  function hud(st) {
    Lens.time(st.waiting); HUD.count(0, icShield, st.shields, S.shields); if (!st.dash) HUD.count(1, icHide, st.hits, S.hits + (st.gold ? 4 : 0)); if (st.waiting) HUD.say(K.BREAK, 0.4); if (st.msg && st.msg.gold) K.drawMsg(st, st.msg, W); K.drawControl && K.drawControl(st);
    const X = x => Lens.sx(x - st.camX), Y = y => Lens.sy(y - st.camY), out = st.state === 'smash' ? L01((st.sT - 0.75) / 0.36) : 0, k = Math.max(ease(st.irisIn), ease(out)); if (k > 0) Lens.iris(k, X(st.tx), Y(towerY(st) - 130));
    if (st.state === 'bridge' && st.bridge.hold > 0) { const [x, y] = heroAt(st, 0); HUD.meter(X(x), Y(y - 62), 74, st.bridge.hold / 1.5); } if (st.volley && st.state === 'go' && !st.volley.rain) { const u = st.volley.t / S.tell; ctx.save(); for (let i = 0; i < 9; i++) { const x = W - 26 - i * 13, y = 226 - u * 60 + Math.sin(i * 2) * 8; shine(x, y, 15, u); ctx.fillStyle = '#ffd08a'; circle(x, y, 2.6 * u + 0.6); ctx.fill(); } ctx.restore(); }
    if (st.waiting || k > 0.3 || G.introT > 0) return; const P = plan(st), he = P.he, pu = P.pu, c = st.he, say = (id, w, s, up = 46) => { const [x, y] = heroAt(st, id); A().prompt(st, id, x, y - up, w, s); };
    if (st.state === 'roll') { if (he.hop) say(0, 'act', 'Jump!'); else if (he.soon) say(0, 'down', 'Duck'); else if (he.lean) say(0, he.dir < 0 ? 'left' : 'right', ''); if (pu.hop) say(1, 'act', 'Jump!'); else if (pu.why === 'drag' && st.v > 190) say(1, 'left', 'Brake'); return; }
    if (st.state === 'ditch') { const n = he.nav || {}; if (he.act) say(0, 'act', 'Pull'); else if (n.dir) say(0, n.dir < 0 ? 'left' : 'right', ''); else if (n.down) say(0, 'down', 'Down'); if (pu.heave && st.ditch.last !== 1) say(1, 'act', 'Push'); return; }
    if (st.state === 'bridge') { if (he.hold) { if (!G.players[0].input.act) say(0, 'act', 'Hold'); } else if (he.nav.dir) say(0, he.nav.dir < 0 ? 'left' : 'right', ''); else if (he.nav.up) say(0, 'jump', 'Climb'); if (!G.players[1].input.right) say(1, 'right', 'Hold it there'); return; }
    if (st.state === 'dash') { for (const [id, q] of [[0, he], [1, pu]]) { const a = st.dash.r[id]; if (a.back > 0 || a.trip > 0) continue; if (q.right && a.g && !G.players[id].input.right && (a.vx < 60 || st.sT < 1.4)) say(id, 'right', 'Run!'); else if (q.soon && a.g) say(id, 'jump', ''); } return; }
    if (st.state !== 'go') return;
    if (c.knock <= 0 && he.why !== 'ready') {
      const n = he.nav || {}, w = { fire: 'Beat it', bonk: 'Bonk', ram: 'Ram', shoot: 'Shoot', roof: 'Hold: roof' }[he.why]; if (he.why === 'roof' && c.lvl === 3 && !c.climb && here(st) === 'roof') { if (!G.players[0].input.act) say(0, 'act', w); }
      else if (w && !c.climb && { fire: c.lvl === he.lvl && he.f && Math.abs(he.f.x - c.x) < 40, bonk: here(st) === 'bonk', shoot: here(st) === 'shoot' && st.reload <= 0 }[he.why]) say(0, 'act', w); // (from here it works: no fussing about the last step)
      else if (he.why === 'shoot' && here(st) === 'shoot') void 0;
      else if (n.up) say(0, 'jump', w ? { fire: 'Fire!', bonk: 'Boarder!', shoot: 'Ballista', roof: 'Arrows!' }[he.why] || '' : ''); else if (n.down) say(0, 'down', { fire: 'Fire!', ram: 'Ram' }[he.why] || ''); else if (n.dir && he.why !== 'shield') say(0, n.dir < 0 ? 'left' : 'right', ''); else if (w && he.why !== 'roof' && !c.climb && (he.why !== 'shoot' || st.reload <= 0) && (he.why !== 'ram' || st.rollers.some(r => r.k === 'hay' && r.x - st.tx - T.half < 165))) say(0, 'act', w);
    }
    if (pu.duck || pu.low) say(1, 'down', pu.why === 'scoop' && !pu.low ? 'Scoop' : 'Duck'); else if (pu.brake && st.v > 6) say(1, 'left', 'Stop'); else if (pu.heave && (pu.bar || st.stats.heaves < 3)) say(1, 'act', 'Heave'); else if (pu.push && !G.players[1].input.right && st.v < 30) say(1, 'right', st.v < -8 ? 'Hold it!' : 'Push');
  }

  MODES.siegetower = {
    S, T, plan, nav, heroAt, aim, CP, PART,
    medals: { bronze: 'Win the trophy back', goals: [{ key: 'time', gold: S.goldT, silver: S.silverT }, { key: 'hits', gold: 2, silver: 6, text: n => 'The tower is hit ' + n + ' times at most', gap: (v, n) => Math.ceil(v - n) + ' fewer hits' }, { key: 'shields', gold: 18, silver: 10, more: true, text: n => 'At least ' + n + ' of the ' + S.shields + ' shields', gap: (v, n) => Math.ceil(n - v) + ' more shields' }] },
    medalValues() { const st = G.mst; return { hits: st.stats.hurt, shields: st.shields }; },
    music() { const st = G.mst; if (!st || !st.items) return null; return { song: ['roll', 'fly', 'ditch', 'dash'].includes(st.state) || st.state === 'smash' && CP[st.cp].s ? 'siegerun' : st.state === 'end' ? 'medieval' : 'siegenight' }; },
    setup(st, L) {
      st.stats = { knocks: 0, fires: 0, bonks: 0, shots: 0, marks: 0, felled: 0, rams: 0, ducks: 0, heaves: 0, smashed: 0, hurt: 0, smashes: 0, blocked: 0, volleys: 0, bumps: 0, falls: 0, helps: 0, roomT: [] };
      st.shields = 0; st.inT = [G.time, G.time]; st.personT = G.time; st.clock = 0; st.T = 0; st.stuck = []; for (const row of L.grid) row.fill('.'); room(st, L.def, 0);
    },
    room(k, L) { const st = G.mst; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); room(st, L.def, k); },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; return st.items ? backdrop(st) : false; },
    draw() { const st = G.mst; if (!st.items) return; draw(st); K.hide(st); },
    // for the painters in the background: the whole way to the gate once, a part of the list for every 1500 px, with all that can burn,
    // break or be shot at
    pictureRoom() { const st = G.mst; return st && st.tx > 0 ? Math.floor((st.tx + 400) / 1500) : 0; },
    pictures() {
      const st = G.mst; if (!st.items) return;
      K.scout(st, () => { const X = st.dash ? st.dash.r[0].x : st.tx; st.camX = X - 430; st.camY = -(st.dash ? h(GATE) + WALK - 86 : h(X)); backdrop(st); draw(st); }, see => {
        const kOf = x => PART.reduce((k, p, i) => (x >= p ? i : k), 0), go = { state: 'go', sT: 0, clock: 1 }, at = (x, o, z = 0.75) => see(Object.assign({}, go, { tx: x, k: kOf(x), clock: x * 0.0013, bits: [], fires: [], arrows: [], stones: [], rollers: [], boards: [], bolts: [] }, o), z), some = (n, f) => Array.from({ length: n }, (_, i) => f(i));
        const man = (state, i) => ({ side: i & 1 ? 1 : -1, x: 40, st: state, t: 0.3, on: true, sx: 1000, laugh: i > 1, vx: 90, y: 0 });
        for (const k of [0, 1]) put('mark' + k, 0, 0, [-34, -34, 34, 34], c => J().props.mark(c, k), 1.7); A().guard(0, 0, { t: 1, seed: 3, pose: 'bow', draw: 0.5, aim: -0.2 }); for (const mood of ['scared', '']) A().baron(0, 0, { t: 1, mood }); for (const hat of ['kettle', 'hood']) for (const mood of ['happy', 'grim', 'scared', 'dizzy']) for (let seed = 0; seed < 8; seed++) A().guard(0, 0, { t: 1, seed, hat, mood, beard: seed === 2 ? '#b0803a' : null });
        for (const st1 of ['in', 'on', 'work', 'out', 'off']) for (const i of [0, 1, 2, 3]) at(1000 + i * 3, { boards: [man(st1, i)], he: Object.assign({}, st.he, { act: 0.1, face: i & 1 ? 1 : -1 }), bits: some(40, n => ({ k: ['beam', 'stone', 'iron', 'hide', 'guard'][n >> 3], seed: n % 8, x: 1100, y: gyAt(1100) - 90, a: 0, s: 12, t: 0 })), fires: [{ lvl: 1, x: 0, t: 1, taps: 1 }], stones: [{ x: 1040, t: 0.4, x0: 1300, y0: gyAt(1300) - 260 }], volley: { t: 0.6, n: 2, x: 1000 },
          arrows: [0, 1].flatMap(u => [0, 1].map(l => ({ x0: 1300, y0: gyAt(1000) - 400, x1: 1000, y1: gyAt(1000), t: 0.1, T: 0.42, up: u, lit: l, fire: l, lvl: 1, fx: 0 }))), rollers: [{ k: 'barrel', x: 1300, r: 17, a: 0, t: 0 }, { k: 'hay', x: 1360, r: 36, a: 0, t: 0 }] });
        at(10490, {}); for (let x = 200; x < GATE + 200; x += 400) for (const z of x > 6400 ? [0.6, 0.75, 1] : [0.75, 1]) at(x, {}, z);
        for (const it of st.items) if (it.kind === 'target') for (const fall of [0.2, 3]) at(it.x - 420, { items: st.items.map(q => (q.kind === 'target' || q.kind === 'boom' ? Object.assign({}, q, { hp: 0, fall, wind: 1, on: true, done: true }) : q)) });
        for (const it of st.items) if (it.kind === 'target') for (const d of [560, 420, 300]) at(it.x - d, { he: Object.assign({}, st.he, { lvl: 3, x: 0, climb: null }), items: st.items.map(q => (q.kind === 'target' ? Object.assign({}, q, { wind: 0.6, on: true, seen: true }) : q)) });
        for (const T of [0.2, 1]) at(LIP - 600, { state: 'roll', sT: T, giant: { x: LIP - 1000, a: 0 } }); at(LIP + 60, { state: 'fly', fly: { x0: LIP - 80, y0: h(LIP - 80), both: 1, up: 250, t: 0.7, T: 1.5 } }); at(BANK + 200, { state: 'ditch', ditch: { goal: BANK + 220, oil: BANK + 20, last: -1, lt: -9, cd: [0, 0], n: 0 } });
        for (const s of ['drop', 'dash', 'end']) for (let x = GATE - 60; x < GATE + 1500; x += 300) for (const win of [0, 1]) for (const T of [1.2, 3, 5]) at(GATE - T.half, { state: s, sT: T, planks: win ? [0.01, 0.01] : null, dash: { r: [{ x, y: 0, g: true, vx: 0, inv: 0 }, { x: x - 40, y: 0, g: true, vx: 0, inv: 0 }], b: { x: x + 230, y: 0, jump: 0, vy: 0 }, rol: [{ x: x + 200, r: 17, a: 0, k: 'barrel' }], next: 0.9, y: 0 }, fin: win });
      }, 'tx');
    },
    drawTop() { K.unhide(G.mst); },
    hud() { const st = G.mst; if (st.items) hud(st); },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return [];
      const out = [{ label: 'Shields', value: st.shields + ' of ' + S.shields }, { label: 'Hits on the tower', value: String(s.hurt) }, { label: 'Fires beaten out', value: String(s.fires) }];
      out.push('Towers felled: ' + s.felled + '. Boarders bonked: ' + s.bonks + '. Things smashed: ' + s.smashed + '. The trophy is going home!'); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  TOURNEY.defs.siegetower = {
    drawn: true, loadScene: 'w37siege', name: 'Siege Tower Push', world: 36, kind: 'team', mode: 'siegetower', outfit: 'siege', ownStep: true, ownHUD: true, noFalls: true, roomWord: 'Stretch', flowRooms: true, noTiles: true, recordName: 'Siege Tower Push 2',
    theme: { look: { day: 0.94, dayCol: '#ffeede', rays: 0, haze: 0, soft: 0.14, shadow: 0.45, rim: 0.3, bevel: 0.2, deep: 0.1, bloom: 0.36, vignette: 0.36, shadowTint: '#161634', lightTint: '#ffe6c8', sat: 1.12, contrast: 1.07 } },
    jobs: {
      tower: { title: 'Tower hero', act: 'fight', legend: '<kbd>A</kbd><kbd>D</kbd> walk <kbd>W</kbd><kbd>S</kbd> climb the ladders <kbd>F</kbd> hold up the roof on top',
        howTo: ['Hold the roof up when the arrows come.', 'Beat out fires, bonk boarders, shoot the ballista.'] },
      pusher: { title: 'Pusher', act: 'heave', legend: '<kbd>D</kbd> push <kbd>A</kbd> brake <kbd>S</kbd> duck, scoop up shields',
        howTo: ['Heave through the barricades.', 'Never let go on a hill.'] },
    },
    job: ['tower', 'pusher'],
    tip: 'Roll the tower to the castle and win the trophy back.',
    howTo: ['Six hits and the tower falls apart. Checkpoints mend it.'],
    act: { label: 'roof' },
    map: K.stubMap(),
    rooms: [
      { title: 'The Camp', sub: 'Roll out at dusk' },
      { title: 'The Burning Hill', sub: 'Don\'t let go' },
      { title: 'Runaway!', sub: 'Hold on' },
      { title: 'Under the Wall', sub: 'Drop the bridge' },
    ],
  };

  /* ---------- what they wear: a kettle hat and leather, an archer's hood and mail ---------- */
  defineOutfitPart('siegeKettle', { layer: 'head', lift: 5, draw(c, o, k) {
    const g = c.g, col = k(o.col || '#9aa4b4', c); g.beginPath(); g.moveTo(-9.6, -24); g.bezierCurveTo(-9.6, -36, 9.6, -36, 9.6, -24); g.closePath(); ofFillStroke(g, col, OF_INK, 1.2); g.beginPath(); g.ellipse(0, -23.6, 15, 3.5, 0, 0, TAU); ofFillStroke(g, col, OF_INK, 1.2);
    g.fillStyle = 'rgba(20,24,44,0.35)'; g.beginPath(); g.ellipse(0, -22.8, 13, 1.8, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-3.8, -29.6, 1.5, 3.4, 0.35, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -33); g.lineTo(0, -25); g.stroke(); g.fillStyle = '#e8c05a'; for (const x of [-11, -6, 6, 11]) { ofCircle(g, x, -23.8, 0.8); g.fill(); }
  } });
  defineOutfitPart('siegeJerkin', { draw(c, o, k) {
    const g = c.g; g.save(); ofBodyClip(g); g.fillStyle = k(o.col || '#d2c39a', c); g.fillRect(-12, -11, 24, 13); g.fillStyle = 'rgba(60,44,30,0.22)'; g.fillRect(-12, -3, 24, 4); g.strokeStyle = 'rgba(92,72,46,0.6)'; g.lineWidth = 0.7; g.beginPath(); for (let i = -8; i < 9; i++) { g.moveTo(i * 3.2 - 6, -11); g.lineTo(i * 3.2 + 7, 2); g.moveTo(i * 3.2 + 6, -11); g.lineTo(i * 3.2 - 7, 2); } g.stroke(); g.strokeStyle = 'rgba(40,20,10,0.7)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -11); g.lineTo(0, 1); g.stroke(); g.strokeStyle = '#7a2f28'; g.lineWidth = 0.9; for (let y = -9.4; y < -4; y += 2.2) { g.beginPath(); g.moveTo(-1.8, y); g.lineTo(1.8, y + 1.4); g.moveTo(1.8, y); g.lineTo(-1.8, y + 1.4); g.stroke(); }
    g.fillStyle = '#8a6a34'; for (const x of [-9, -6, 6, 9]) for (const y of [-9, -6]) { ofCircle(g, x, y, 0.55); g.fill(); } g.restore();
  } });
  defineOutfitPart('siegeMail', { draw(c, o, k) {
    const g = c.g; g.save(); ofBodyClip(g); g.fillStyle = k(o.col || '#8792a6', c); g.fillRect(-12, -10, 24, 12); g.strokeStyle = 'rgba(30,36,56,0.55)'; g.lineWidth = 0.6; for (let y = -9; y < 2; y += 1.9) for (let x = -12; x < 12; x += 2.4) { g.beginPath(); g.arc(x + (Math.round(y / 1.9) % 2) * 1.2, y, 1.2, 0, Math.PI); g.stroke(); } g.fillStyle = k(o.tabard || '#33586b', c); g.fillRect(-5, -10, 10, 12); g.fillStyle = '#f7e3a8'; A().charge(g, 0, -5, 2.9, 'star', '#f7e3a8'); g.restore();
  } });
  defineOutfitPart('siegeRope', { layer: 'front', draw(c) { const g = c.g; g.strokeStyle = OF_INK; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-10.5, -13); g.quadraticCurveTo(0, -4, 10.8, -4.4); g.stroke(); g.strokeStyle = '#d3ac6a'; g.lineWidth = 2.1; g.stroke(); g.strokeStyle = 'rgba(90,60,30,0.7)'; g.lineWidth = 0.6; for (let i = 0; i < 8; i++) { const u = i / 8, x = -10 + u * 20, y = -12.6 + u * 8 + Math.sin(u * 3.1) * 1.6; g.beginPath(); g.moveTo(x - 0.6, y - 1); g.lineTo(x + 0.8, y + 1); g.stroke(); } } });
  defineOutfit('siege', { pip: [['siegeJerkin', {}], ['belt', { col: '#3a2416', buckle: '#e8c05a' }], ['siegeKettle', {}]], bo: [['siegeMail', {}], ['belt', { col: '#4a2c18', buckle: '#e8c05a' }], ['hood', { col: '#2f5f4a' }], ['siegeRope', {}]] });

  /* ---------- music: a night march with a low drum, and the same tune at a gallop ---------- */
  SONGS.siegenight = {
    bpm: 96, vol: 0.27, root: 50, scale: 'minor', form: ['A', 'A', 'B', 'A'], inst: { lead: 'brass', lead2: 'flute', bass: 'bass', arp: 'pluck' }, oct: { lead: 1, lead2: 1 },
    bass: '0 . 0 . 2 . 0 .', arp: '0 . 2 1 . 2 0 .', drums: { t: 'x...x.x.x...x.xx', k: 'x.......x.......', j: '....x.......x...' },
    sec: { A: { ch: [0, 5, 6, 0], lead: ['0 - - 2 4 - 2 -', '5 - 4 2 0 - - .', '1 - - 3 6 - 4 3', '4 - 2 - 0 - - .'], lead2: ['. . . . . . . .', '. . . . 7 6 4 .', '. . . . . . . .', '. . . . 4 6 7 .'] }, B: { ch: [3, 0, 5, 4], lead: ['3 - 5 - 7 - 5 -', '4 - 2 - 0 - 2 4', '5 - 7 - 9 - 7 5', '6 - - 4 6 - - .'] } },
  };
  SONGS.siegerun = {
    bpm: 168, vol: 0.27, root: 50, scale: 'minor', form: ['A', 'A', 'B', 'A'], inst: { lead: 'brass', lead2: 'flute', bass: 'sawbass', comp: 'pluck' }, oct: { lead: 1, lead2: 1 },
    bass: '0 0 2 0 0 0 2 0', comp: 'x . x x . x x .', drums: { k: 'x..xx..x', t: 'x.xxx.xx', s: '..x...x.', j: 'x.x.x.x.' },
    sec: { A: { ch: [0, 5, 6, 0], lead: ['0 . 0 2 4 - 2 .', '5 . 4 2 0 - . .', '1 . 1 3 6 - 4 3', '4 . 2 . 0 - . .'], lead2: ['. . . .', '7 6 4 5', '. . . .', '4 6 7 9'] }, B: { ch: [3, 0, 5, 4], lead: ['3 . 5 . 7 . 5 .', '4 . 2 . 0 . 2 4', '5 . 7 . 9 . 7 5', '6 - 4 - 6 - 8 -'] } },
  };

  /* ---------- sounds ---------- */
  const X = Sfx.extra, N = (s, d, type, f, vol, o) => s.noise(d, Object.assign({ type, f, vol }, o || {}));
  X.siegetowerHeave = function (p) { p = p || 1; this.tone(170 * p, 0.22, 'sawtooth', 0.04, 96 * p); this.tone(340 * p, 0.12, 'triangle', 0.03, 220 * p, 0.03); N(this, 0.18, 'bandpass', 500, 0.05, { q: 1 }); };
  X.siegetowerGrip = function () { this.tone(210, 0.06, 'triangle', 0.05, 150); N(this, 0.05, 'highpass', 1800, 0.03); };
  X.siegetowerStep = function () { this.tone(150, 0.06, 'triangle', 0.05, 90); };
  X.siegetowerClimb = function () { [0, 0.1, 0.2].forEach(d => { this.tone(230 + d * 300, 0.05, 'triangle', 0.035, 160, d); N(this, 0.03, 'bandpass', 900, 0.03, { q: 2, delay: d }); }); };
  X.siegetowerCreak = function () { this.tone(150 + Math.random() * 40, 0.3, 'sawtooth', 0.014, 220); };
  X.siegetowerSqueak = function () { this.tone(820 + Math.random() * 260, 0.13, 'sine', 0.008, 660); };
  X.siegetowerHiss = function () { N(this, 0.5, 'highpass', 2600, 0.07); };
  X.siegetowerSlap = function () { N(this, 0.09, 'lowpass', 900, 0.16); this.tone(200, 0.07, 'triangle', 0.05, 90); };
  X.siegetowerCrack = function () { N(this, 0.16, 'bandpass', 1500, 0.16, { q: 0.8 }); this.tone(150, 0.2, 'sawtooth', 0.045, 60, 0.02); };
  X.siegetowerSwing = function () { N(this, 0.22, 'bandpass', 600, 0.07, { q: 1.4 }); };
  X.siegetowerClunk = function () { this.tone(120, 0.12, 'square', 0.045, 78); N(this, 0.07, 'lowpass', 700, 0.12); };
  X.siegetowerHorn = function () { this.tone(196, 0.6, 'sawtooth', 0.032, 206); this.tone(294, 0.55, 'sawtooth', 0.018, 300, 0.04); this.tone(98, 0.6, 'square', 0.016, 100); };
  X.siegetowerVolley = function () { for (let k = 0; k < 7; k++) N(this, 0.12, 'bandpass', 3200 - k * 260, 0.04, { q: 3, delay: k * 0.05 }); };
  X.siegetowerFoom = function () { N(this, 0.4, 'lowpass', 800, 0.13); this.tone(80, 0.35, 'sawtooth', 0.03, 170); };
  X.siegetowerOof = function () { this.tone(300, 0.13, 'triangle', 0.06, 130); N(this, 0.08, 'lowpass', 900, 0.1); };
  X.siegetowerBonk = function () { this.tone(520, 0.1, 'triangle', 0.09, 190); this.tone(1040, 0.16, 'sine', 0.03, 760, 0.02); N(this, 0.05, 'highpass', 2000, 0.06); };
  X.siegetowerTwang = function () { this.tone(190, 0.26, 'sawtooth', 0.04, 120); this.tone(95, 0.2, 'square', 0.03, 70); N(this, 0.14, 'bandpass', 2400, 0.09, { q: 1.2 }); };
  X.siegetowerCheck = function () { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.045, null, i * 0.07)); N(this, 0.05, 'bandpass', 1500, 0.09, { q: 2 }); N(this, 0.05, 'bandpass', 1500, 0.09, { q: 2, delay: 0.14 }); };
  X.siegetowerSmash = function () { N(this, 0.3, 'lowpass', 2200, 0.22); N(this, 0.12, 'bandpass', 900, 0.16, { q: 1, delay: 0.05 }); this.tone(110, 0.25, 'triangle', 0.09, 45); };
  X.siegetowerYell = function () { this.tone(330, 0.16, 'sawtooth', 0.022, 440); this.tone(440, 0.2, 'sawtooth', 0.018, 300, 0.14); };
  X.siegetowerThrow = function () { N(this, 0.5, 'bandpass', 420, 0.13, { q: 1.2 }); this.tone(70, 0.4, 'triangle', 0.07, 130); };
  X.siegetowerDraw = function () { this.tone(260, 0.5, 'sawtooth', 0.008, 420); };
  X.siegetowerWhistle = function () { N(this, 0.6, 'bandpass', 2600, 0.05, { q: 5 }); this.tone(1500, 0.6, 'sine', 0.008, 900); };
  X.siegetowerBoom = function () { this.tone(74, 0.5, 'sine', 0.16, 34); N(this, 0.5, 'lowpass', 500, 0.24); N(this, 0.12, 'bandpass', 1400, 0.09, { q: 1 }); };
  X.siegetowerFell = function () { this.tone(180, 0.7, 'sawtooth', 0.02, 60); N(this, 0.9, 'lowpass', 700, 0.18); for (let k = 0; k < 5; k++) N(this, 0.09, 'bandpass', 700 + k * 260, 0.12, { q: 1.4, delay: 0.12 + k * 0.12 }); this.tone(60, 0.5, 'sine', 0.12, 32, 0.6); };
  X.siegetowerPour = function () { N(this, 1.0, 'lowpass', 1100, 0.07); for (let k = 0; k < 4; k++) this.tone(240 + Math.random() * 200, 0.12, 'sine', 0.025, 130, k * 0.2); };
  X.siegetowerRumble = function () { N(this, 0.5, 'lowpass', 140, 0.2); };
  X.siegetowerBump = function () { this.tone(96, 0.2, 'sine', 0.14, 44); N(this, 0.1, 'lowpass', 1100, 0.16); };
  X.siegetowerFlight = function () { N(this, 1.0, 'bandpass', 700, 0.13, { q: 0.8 }); [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.035, null, i * 0.08)); };
  X.siegetowerSplashBig = function () { N(this, 0.9, 'lowpass', 1500, 0.24); N(this, 0.5, 'highpass', 2200, 0.08, { delay: 0.1 }); this.tone(90, 0.4, 'sine', 0.1, 40); };
  X.siegetowerPopFar = function () { N(this, 0.25, 'lowpass', 600, 0.09); for (let k = 0; k < 4; k++) N(this, 0.03, 'highpass', 3000, 0.04, { delay: 0.12 + k * 0.05 }); };
})();

/* Pip & Bo - World 35-1 Moonwick Academy: every picture that its twelve classes will need, for the painters in the background
   (js/painters.js). They ask for this list once, while the first class is on its card. It goes through the school class by class
   (nextRoom()), so the pictures of a class are painted while the class before it is played, and what no later class shows is
   let go. Nothing is really drawn here: each class's own drawing hooks run along the whole course (`walk`), and then once more
   for each moment that a walk alone doesn't show (`see`: a broken gate, a giant, the next round).
   What is still missing: node tools/w35/known.js [class]. A new kept picture that shows late belongs in SHOW below. */
'use strict';

(() => {
  let st, ph, M, late = 0;
  const tryIt = f => { try { f(); } catch (e) { if (late++ < 12) console.warn('painter: 35-1 ' + (st && st.phase) + ': ' + e.message); } };
  const look = () => { ctx.save(); try { M.backdrop(); } finally { ctx.restore(); } ctx.save(); try { M.draw(); } finally { ctx.restore(); } ctx.save(); try { M.drawTop(); } finally { ctx.restore(); } };
  // one look with these fields of the class (and of its things: 'snap.mode') set
  const put = o => { for (const k in o) { const q = k.split('.'), n = q.pop(); let t = ph; for (const s of q) t = t[s]; t[n] = o[k]; } };
  const see = (...list) => { for (const o of list) tryIt(() => { put(o); look(); }); };
  // the camera goes from x0 to x1 (at(x) may set more: where the heroes are)
  const walk = (x0, x1, at, step = 820) => { for (let x = x0; x < x1 + step; x += step) tryIt(() => { st.cam.x = Math.min(x, x1); if (at) at(st.cam.x); hero(st.cam.x + 420); look(); }); };
  const hero = (x, y = 430) => { for (const p of G.players) Object.assign(p, { x: x - st.cam.x + p.id * 60, y: y - st.cam.y - p.h, grounded: true, vx: 0, vy: 0 }); };

  const zap = (key, ...o) => tryIt(() => { if (key.all) key.all(...o); });
  const TOP = { broom: () => WZBROOM, lift: () => WZLIFT, cauldron: () => WZCAULDRON, glow: () => WZGLOW, morph: () => WZMORPH, size: () => WZSIZE, frostflame: () => WZFROSTFLAME, shield: () => WZSHIELD, portal: () => WZPORTAL, beast: () => WZBEAST, exam: () => WZEXAM, duel: () => WZDUEL };

  const SHOW = {
    broom() { walk(0, Math.max(...ph.items.map(q => q.x)) - 200, x => { ph.x = x + 300; }); },
    lift() { for (let f = 0; f < 6; f++) for (const y of [0, -330]) tryIt(() => { ph.floor = f; st.cam.y = -400 * f + y * (f < 5 ? 1 : 0.6); hero(420, st.cam.y + 440); look(); }); see({ got: ph.got.map(() => 3) }, { chand: { px: 400, py: st.cam.y, x: 400, y: st.cam.y + 200, a: 0.1 } }); },
    cauldron() {
      for (let x = 300; x < 18400; x += 700) tryIt(() => { ph.cx = x; ph.camY = st.cam.y = wizCaulFloor(x + 200) - 430; st.cam.x = x - 300; ph.slope = x < 5060 ? 0 : x < 10000 ? 1 : 2; if (x > wizCaulD0()) { ph.mode = 'drop'; ph.slope = 2; } look(); });
      // the great cask lets go (rafts float down), fireballs, the last door open, and the happy end
      const at = (x, k, o) => tryIt(() => { ph.cx = x; ph.slope = k; ph.mode = 'roll'; st.cam.x = x - 300; ph.camY = st.cam.y = wizCaulFloor(x + 200) - 430; put(o); look(); }), a = wizCaulA(1) + WIZCAUL.places[1].flood[0], b = wizCaulA(2) + WIZCAUL.places[2].fire[0] + 300;
      for (const q of [0, 500, 1000]) at(a + q, 1, { flood: 1, rafts: [{ x: a + q + 200, v: 120, dx: 0, dy: 0, n: 0 }] }); at(a + 300, 1, { flood: 0.5, rafts: [] });
      at(b, 2, { flood: 0, rafts: [], balls: [{ x: b + 200, y: wizCaulFloor(b + 200) - 40, t: 0.2 }] }); at(wizCaulDoorX(2) - 200, 2, { balls: [], 'doors.2.open': 1 });
      tryIt(() => { ph.mode = 'done'; ph.slope = 2; ph.salted = true; ph.last = true; ph.cx = wizCaulD0() + WIZCAUL.stove - 200; st.cam.x = ph.cx - 300; ph.camY = st.cam.y = WIZCAUL.y0 + 3 * WIZCAUL.drop + 760 - 430; look(); });
    },
    glow() { walk(0, Math.max(...ph.solids.map(q => q.x1).filter(x => x < 2e4)) - W); },
    morph() { walk(0, 6660 - 300); tryIt(() => WZMORPH.crooks([294, 184, 364, 274, 164, 234, 334, 224])); },
    size() {
      walk(0, WIZSIZE.roomW - W);
      for (const s of ['tiny', 'giant']) tryIt(() => { ph.size = s; ph.sizeT = 1; walk(0, WIZSIZE.roomW - W, null, 1700); });
      for (const pc of ph.pieces) for (const k of ['plank', 'web', 'gate']) if (pc[k]) pc[k].off = !pc[k].off; for (const pc of ph.pieces) if (pc.lever) pc.lever.pulled = true; walk(0, WIZSIZE.roomW - W, null, 1700);
    },
    frostflame() {
      walk(0, ph.end - 700);
      const at = (kind, f) => tryIt(() => { if (wizFFAt(st, kind)) { const pc = ph.pieces[ph.pc]; f(pc); look(); } }), s = ph.snap;
      at('plant', q => { q.plant.frozen = 2; }); at('snap', () => { Object.assign(s, { hp: 1, mode: 'ice', ice: 2, iceN: 3 }); }); at('snap', () => { Object.assign(s, { hp: 0, off: true, bloom: 1, mode: 'rest' }); });
      at('geyser', q => { q.geyser.ice = 3; }); for (const h of [60, 300]) at('lift', q => { Object.assign(q.lift, { h, tgt: h, top: false, puff: 1, ice: false }); st.cam.y = -h * 0.6; });
      // the sled run down the mountain (its own pictures)
      const r = ph.run; tryIt(() => { ph.lift.top = true; ph.lift.h = ph.lift.tgt = WIZFF.lift.h; for (let q = -200; q <= 10 * r.H.length; q += 760) { r.on = true; r.x = r.x0 + Math.max(0, q); r.y = wizFFRunY(r, r.x); st.cam.x = r.x - 300; st.cam.y = r.y - 380; hero(r.x, r.y); look(); } });
    },
    shield() { walk(0, ph.end - 700); for (let g = 0; g < 4; g++) tryIt(() => { wizShAt(st, g); ph.on = true; for (let x = Math.max(0, G.players[0].x + st.cam.x - 500), n = 0; n < 2; n++, x += 700) { st.cam.x = Math.min(x, ph.end - 700); look(); } }); },
    portal() {
      for (let k = 0; k < WIZPO_PLACES.length; k++) tryIt(() => { ph.mode = 'play'; ph.t = 0; ph.go = null; ph.camY = null; ph.woke = k * 3; wizPoEnter(st, k); G.players.forEach((p, i) => { p.x = WIZPO_PLACES[k].x + 160 + i * 90; p.y = WIZPO_PLACES[k].y - p.h; }); wizPoCam(st, 9); look(); for (const c of ph.chimes) c.got = 1; ph.exitOn = true; look(); ph.seen[k] = true; look(); if (k < 4) wizPoLeave(st); look(); if (k === 4) { ph.go = null; for (const n of [1, 2]) { ph.strikes = n; ph.pigeons = [{ x: ph.frames[0].x, y: WIZPO_PLACES[4].y - 200, vx: 100, k: 0 }]; look(); } ph.mode = 'done'; ph.doneT = 3; look(); } });
      const c0 = G.clock; tryIt(() => { ph.mode = 'play'; ph.go = null; ph.camY = null; wizPoEnter(st, 0); wizPoCam(st, 9); for (const c of [0.4, 1.6, 3.4]) { G.clock = c; look(); } wizPoEnter(st, 2); ph.camY = null; wizPoCam(st, 9); for (let c = 0; c < WIZPO.gust.every; c += 0.6) { ph.placeT = c; look(); } }); G.clock = c0;
    },
    beast() { walk(0, ph.end, x => { ph.x = x + 300; }); },
    exam() {
      walk(0, 12400);
      for (let n = 0; n < 9; n++) tryIt(() => { ph.mode = 'run'; wizExSkipTo(st, 'g' + n); look(); const g = ph.gates[n]; if (g && g.slab) { g.lever.pulled = true; g.slab.y -= 60; look(); } });
      for (const n of [0, 1, 2]) tryIt(() => { wizExSkipTo(st, 'r' + n); ph.mode = 'attack'; ph.round = n; look(); const a = ph.hx + 420; ph.attacks = [{ kind: 'wave', x: a, t: 5 }, { kind: 'bolt', x: a, y: WIZEXAM.floor - 60, vx: -1, t: 5 }, { kind: 'arm', x: a, t: 0.5 }, { kind: 'candle', x: a, t: 0.5 }]; ph.steps.forEach((q, i) => { q.ice = i; }); look(); ph.steps.forEach(q => { q.ice = 9; }); wizExEyeStart(st); look(); ph.eyeOpen = true; look(); });
      tryIt(() => { wizExSkipTo(st, 'r3'); look(); });
    },
    duel() {
      for (const r of [0, 1, 2]) tryIt(() => { ph.round = r; wizDuRound(st); ph.mode = 'fight'; look(); ph.tokens = WIZDUEL_TRICKS.map((kind, i) => ({ side: i % 2, x: 150 + i * 220, y: 200, kind, life: 5 })); ph.bolts = [{ kind: 'spark', x: 300, y: 250, vx: 300, from: 0 }, { kind: 'big', x: 600, y: 250, vx: -300, vy: 0, from: 1 }]; look(); });
      tryIt(() => { ph.mode = 'over'; look(); ph.mode = 'done'; ph.champ = 0; look(); });
    },
  };
  // what the Final Exam and the duel borrow from the classes before them
  const GUEST = {
    exam() { for (let i = 0; i < 8; i++) { WZFROSTFLAME.gust(i); WZFROSTFLAME.jetArt(i); if (i < 4) WZGLOW.shade4(i); } WZFROSTFLAME.crackArt(); WZLIFT.lever(1); WZSIZE.leverArm(1); WZMORPH.frogArt('leap', 2); WZMORPH.frogArt('sit', 2); WZSHIELD.patchArt(); for (const k of [0, 1]) WZPORTAL.leafArt(k); WZBEAST.pick(/^(eye|pepper|berry|bun)/); },
    duel() { for (const v of [0, 1]) for (const p of ['sit', 'leap']) WZMORPH.frogArt(p, v); WZSHIELD.patchArt(); for (const k of [0, 1]) WZPORTAL.leafArt(k); for (const i of [0, 1, 2]) WZFROSTFLAME.flake(i); WZBEAST.pick(/^eye/); WZEXAM.pick(/^(jam|eball|eiris|esock|cloth)/); },
  };
  // what every class may use now and then: leaves, wax seals, every class's sign, flames, dust, a lamp post
  function common() {
    tryIt(() => { WZK.leafArt(); WZK.sealArt(); }); for (let v = 0; v < 12; v++) tryIt(() => WZK.flameArt(v)); tryIt(() => WZA.flag(0, 0, true, '#ffb43a'));
    for (const c of Object.keys(WIZ_SPELLS)) tryIt(() => WZA.sigil(100, 100, 30, c, 0)); for (const { m } of WZA.PUFF) for (let pk = 0; pk < 3; pk++) tryIt(() => WZA.softOf({ x: 0, y: 0, size: 10, col: '#' + m.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), pk }, 1));
  }

  MODES.wizschool.pictures = function () {
    st = G.mst; M = this; late = 0; if (!Painters.on || !st || !st.hm) return;   // (no painters: a game opened from a file paints what it needs when it needs it)
    const go = () => { common(); st = G.mst; ph = st.ph; st.say = st.news = null; st.pops = []; st.arriveT = 0; tryIt(SHOW[st.phase]); zap(TOP[st.phase]()); if (GUEST[st.phase]) tryIt(GUEST[st.phase]); };
    go(); for (let k = (st.phaseNo || 0) + 1; k < WIZ_ORDER.length; k++) { nextRoom(); go(); }
  };

  // Land (js/slope.js) is painted piece by piece near the picture, so the first yards of a new stretch of it (the slopes of the
  // cauldron's run, the pantry at its end, the meadow of the beast) would come seconds late. Three times a second the painters
  // are asked for what lies a little way ahead, and for the opening of the next class. The pieces wait in Painters.ready.
  let turn = 0, ahead = [];
  MODES.wizschool.warmLand = x => {
    if (!Painters.on || !Painters.listed) return;
    if (turn++ % 20) { for (const t of ahead) if (t.state === 'new') Painters.soon.push(t); return; }   // (that wish list is made anew in every frame)
    const room = Painters.room(); ahead = [];
    for (const [k, t] of Painters.tasks) {
      if (t.state !== 'new' || !k.startsWith('L|')) continue;
      const q = k.split('|'), X = +q[q.length - 2] * Slope.CW; if (t.part <= room && t.last >= room ? X > x - Slope.CW && X < x + 2300 : t.part === room + 1 && X > -800 && X < 1500) { ahead.push(t); Painters.soon.push(t); }
    }
  };
})();

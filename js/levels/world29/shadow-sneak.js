/* Pip & Bo - Level 29-2 Shadow Sneak (team, World 29 Ninja Dojo). Rebuilt for the December 2026 upgrade. */
'use strict';

/* ===== 29-2 Shadow Sneak (mode 'shadowsneak', team, one long adventure on a big map with the moving camera) =====
   Gavyn's pick: "creep through a guarded fortress; one throws pebbles as distractions while the other slips past; getting
   spotted starts a chase." It is still that. Now it is one night: in through four places on tiptoe, and out again through
   the same four at a run, with everything you did on the way in still lying about.
   BOTH ◀ ▶ walk (quiet), ▲ hop, ▼ duck. Step into bamboo, hay or behind barrels and you are hidden, by yourself.
   PIP's action: a PEBBLE. Hold it to throw farther. "Tik!": guards who hear it turn and go to look.
   BO's action: right behind a guard, a BASKET over his head: he is out of it for the night. Anywhere else: "Meow!", and
     whoever was getting suspicious thinks it was a cat.
   GUARDS see as far as their lantern shines. In the light the "?" fills; full, and he runs after that one (chase): get into
     a hiding place with him well behind, or let the other one bonk him with a pebble or a basket. Caught = a basket over
     YOUR head, back to the last lantern flag in a second. When a cloud covers the moon everybody sees half as far.
   THE WAY IN (x px)
     garden 1050..3190   patrols and sentries among the bamboo; the last pair watch each other's back; a heavy gate for two
     moat   3260..5120   breathe through a reed; ▼ dive under the light of the boats; the old koi takes both over the grille
     hall   5240..7650   paper walls: you are shadows. When the tea guards lift the lamp, freeze ("Nice vase."). Boards
                         creak. At the floor lamp both jump at once: your shadow is a monster and the door guards leave
     tower  7650..8800   strings with bells (hop, duck), the golden scroll that takes two, and a cat next to a gong
   THE WAY OUT (st.state 'run'): the ALARM. ◀ all the way back: through the paper walls, over the bridge while it falls
     apart, under the closing gate, past the guards who still wear your baskets (the ones behind trip over them), up the
     hill to the kite. Hit something: a stumble. The pack catches up: it boots you forward (counted). It never ends a run.
   GOLD HELP (announced, counted): caught twice since the last flag = a gold cloud, lanterns reach less far for a while.
   plan(st, id) says what each should do now, by running the guards' own rules ahead; prompts and the computer read it.
   Rules use st.clock and K.hash only. Art: sneak-art.js (SNK), ninja-pen.js and ninja-folk.js (NJA). Tools: tools/w29/sneak.js. */
(() => {
  const K = NINJA, TAU = Math.PI * 2, COLS = 300, ROWS = 46, SC = 1.7, GS = 1.16;
  const S = {
    walk: 168, sprint: 238, duckV: 82, jump: 470, g: 1250, see: 232, near: 84, susNear: 0.28, susFar: 0.62, cone: 0.62, coneDark: 0.55, chase: 214, reach: 50, basketR: 56,
    pMin: 130, pMax: 480, aimT: 0.75, flyT: 0.62, hear: 300, pouch: 3, refill: 2.4, meowCd: 5, react: 0.32, look: 2, go: 96, patrol: 62, turn: 0.9, chaseT: 7,
    swim: 158, kick: 330, kickT: 0.3, kickCd: 1, air: 5.2, depth: 190, beamHalf: 86, beamDeep: 122, run: 322, runMin: 190, leash: 640, gotchaT: 1.25, idleWait: 25, goldT: 200, silverT: 320,
  };
  const MA = 3260, MB = 5120, WY = 944, BED = 1180, HX = 5240, VX = 7650, END = 8860, HY = 880, GATE = 3190, GRILLE = 5010, KOI = 4740, P0 = 5420, P1 = 7470, LAMP = 7320, PED = 8580, GONG = 8716, KITE = 560;
  const FL = [[0, 830], [260, 838], [420, 850], [640, 868], [980, 912], [1300, 912], [1760, 894], [2300, 916], [2800, 900], [3150, 900], [MA, 900]];
  const curve = P => x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const u = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u * u * (3 - 2 * u); } return P[P.length - 1][1]; };
  const G0 = curve(FL), BR = x => 900 - 20 * clamp((x - MA) / (HX - MA), 0, 1) - 188 * Math.sin(clamp((x - MA + 30) / (HX - MA + 30), 0, 1) * Math.PI);
  const floorAt = (x, run) => (x <= MA ? G0(x) : x < HX ? (run ? BR(x) : x < MB ? BED : 990 - 110 * clamp((x - MB) / (HX - MB), 0, 1)) : HY);
  const SPOTS = [[1240, 'bamboo'], [1480, 'barrel'], [1770, 'bamboo'], [2070, 'hay'], [2250, 'bamboo'], [2560, 'bamboo'], [2770, 'barrel'], [3480, 'pad'], [3800, 'pad'], [4120, 'pad'], [4470, 'pad']], SPOT_W = { bamboo: 104, barrel: 82, hay: 116, pad: 116 };
  const PARTIES = [[5790, 5, 1], [6410, 4.6, 3.1], [6980, 4.2, 0.4]], PR = 252, BOARDS = [5930, 6540, 7090];
  const FLAGS = [900, 2070, 2560, 3150, 4120, 5320, 6100, 6700, 7230, 7720];
  const STRINGS = [[7850, 'low'], [7985, 'high'], [8115, 'move', 0], [8250, 'high'], [8385, 'move', 1.7]];
  // the way back, from right to left: C chest / T tea table / L fallen bamboo / R stone (hop), B banners / A leaning bamboo / D the gate (duck), G gap in the bridge (hop), M a guard with his arms out, W a paper wall
  const BACK = [['C', 8290], ['B', 8010], ['W', VX], ['W', P1], ['M', 7270], ['T', 6980], ['B', 6800], ['W', 6700], ['T', 6410], ['B', 6240], ['W', 6100], ['M', 5930], ['T', 5790], ['B', 5590], ['W', P0], ['G', 4800, 4905], ['M', 4590], ['G', 4300, 4410], ['B', 4080], ['G', 3790, 3900], ['D', GATE], ['L', 2920], ['A', 2660], ['M', 2400], ['R', 2140], ['A', 1920], ['L', 1660], ['R', 1410], ['A', 1210]];
  const zoneOf = x => (x < MA ? 'garden' : x < HX ? 'moat' : x < VX ? 'hall' : 'tower');
  const PLACES = { garden: { title: 'The Moonlit Garden', sub: 'Quiet as a shadow', scene: 'njaGarden' }, moat: { title: 'The Moat', sub: 'Breathe through a reed', scene: 'njaMoat' }, hall: { title: 'The Paper Hall', sub: 'You are only shadows', scene: 'njaCorridor' }, tower: { title: 'The Treasure Tower', sub: 'Do not ring the bells', scene: 'njaVault' } };

  function start(st) {
    st.clock = 0; st.state = 'go'; st.endT = 0; st.cp = FLAGS[0]; st.since = 0; st.gold = 0; st.zone = ''; st.view = null; st.alarm = 0; st.gate = 0; st.koi = null; st.mon = null; st.lift = 0; st.cat = null; st.pack = null; st.fly = null; st.peb = []; st.pouch = S.pouch; st.refill = 0; st.aim = -1; st.meow = 0; st.ring = []; st.guards = []; st.slow = 0; st.farX = 0; st.farT = 0;
    st.h = [0, 1].map(id => ({ id, x: id ? 930 : 985, y: G0(id ? 930 : 985), vx: 0, vy: 0, air: false, face: 1, hid: null, sus: 0, bask: 0, duck: false, breath: S.air, kick: 0, kickCd: 0, trip: 0, inv: 0, jumpT: -9, bopT: -9, throwT: -9, meowT: -9, swim: false, safe: 0, hits: {} }));
    const gd = (kind, x, o) => st.guards.push(Object.assign({ kind, x, home: x, a: x, b: x, face: -1, face0: -1, state: 'stand', t: 0, sus: 0, tx: x, w: 0, fool: 0, basket: false, n: st.guards.length }, o));
    gd('patrol', 1700, { a: 1570, b: 1960, state: 'patrol', face: 1 }); gd('sentry', 2430); gd('patrol', 2800, { a: 2690, b: 2900, state: 'patrol', face: 1 }); gd('sentry', 3040);
    st.boats = [{ a: 3560, b: 3990, v: 80, x: 3900, face: -1, sus: 0, t: 0 }, { a: 4060, b: 4500, v: 92, x: 4100, face: 1, sus: 0, t: 0 }];
    st.party = PARTIES.map(([x, per, ph], i) => ({ x, per, ph, i, sus: 0, away: 0, force: 0, fool: 0, nap: 0, said: false }));
    st.strings = STRINGS.map(([x, kind, ph], i) => ({ x, kind, ph, i, ring: -9 })); st.back = BACK.map(([k, x, x1], i) => ({ k, x, x1: x1 || x, i, off: 0, dizzy: 0 }));
    st.doors = [{ x: 7530, t: 0 }, { x: 7590, t: 0 }];
    st.coins = []; const c = (x, y, back) => st.coins.push({ x, y, back: !!back, got: 0 }), fl = (x, up = 26) => c(x, G0(x) - up);
    for (const x of [1080, 1120, 1160, 1240, 1600, 1650, 1770, 1880, 2070, 2250, 2330, 2560, 2640, 2770, 2960, 3100]) fl(x); for (const [x, d] of [[3400, 60], [3560, 150], [3610, 165], [3660, 170], [3710, 165], [3800, 40], [3900, 150], [3950, 165], [4000, 170], [4200, 150], [4250, 165], [4300, 170], [4350, 165], [4470, 40], [4600, 110], [4660, 130]]) c(x, WY + d);
    for (const x of [5300, 5350, 5560, 5620, 6060, 6100, 6140, 6250, 6660, 6700, 6740, 7180, 7230, 7280]) c(x, HY - 26); for (const x of [7850, 8115, 8385]) for (const d of [-26, 0, 26]) c(x + d, HY - (d ? 84 : 98)); for (const x of [7985, 8250]) for (const d of [-22, 22]) c(x + d, HY - 14); for (const x of [8480, 8520, 8640, 8680]) c(x, HY - 26);
    for (const q of BACK) { if ('CTLRG'.includes(q[0])) { const m = q[0] === 'G' ? (q[1] + q[2]) / 2 : q[1]; for (const d of [-60, 0, 60]) c(m + d, floorAt(m + d, true) - (d ? 74 : 98), true); } else if ('BAD'.includes(q[0])) for (const d of [-30, 0, 30]) c(q[1] + d, floorAt(q[1] + d, true) - 14, true); }
    st.total = st.coins.length; st.got = 0; K.fx(st); mirror(st);
  }
  const mirror = st => { for (const id of [0, 1]) { const p = G.players[id], h = st.h[id]; p.x = h.x - PW / 2; p.y = h.y - PH; p.vx = h.vx; p.vy = 0; p.alive = true; p.grounded = !h.air || h.swim || !!st.fly; p.stun = 0; p.face = h.face; } };

  /* ---------- the guards' rules (also run ahead by plan) ---------- */
  function stepGuard(g, dt) {
    switch (g.state) {
      case 'patrol': g.x += g.face * S.patrol * dt; g.w += dt * 8; if (g.face > 0 ? g.x >= g.b : g.x <= g.a) { g.x = g.face > 0 ? g.b : g.a; g.state = 'turn'; g.t = S.turn; } break;
      case 'turn': if ((g.t -= dt) <= 0) { g.face = -g.face; g.state = 'patrol'; } break;
      case 'hear': if ((g.t -= dt) <= 0) g.state = 'go'; break;
      case 'go': { const d = g.tx - g.x; g.face = d > 0 ? 1 : -1; g.w += dt * 11; if (Math.abs(d) < S.go * dt + 2) { g.state = 'look'; g.t = S.look; } else g.x += g.face * S.go * dt; break; }
      case 'look': if ((g.t -= dt) <= 0) g.state = 'back'; break;
      case 'back': { const hx = g.kind === 'patrol' ? clamp(g.x, g.a, g.b) : g.home, d = hx - g.x; g.w += dt * 8; if (Math.abs(d) < S.patrol * dt + 1) { g.x = hx; g.state = g.kind === 'patrol' ? 'patrol' : 'stand'; if (g.kind !== 'patrol') g.face = g.face0; } else { g.face = d > 0 ? 1 : -1; g.x += g.face * S.patrol * 1.2 * dt; } break; }
      case 'dizzy': if ((g.t -= dt) <= 0) { g.state = 'back'; g.sus = 0; g.nap = false; } break;
    }
  }
  const awake = g => !g.basket && g.state !== 'dizzy' && g.fool <= 0;
  const reachOf = st => S.see * softer(st) * (1 - (1 - S.coneDark) * dark(st));
  // the clouds: every 17 s one covers the moon for 4 s
  function dark(st, t = 0) { const u = (st.clock + t + 9) % 17; return st.alarm ? 0 : u < 0.8 ? u / 0.8 : u < 3.8 ? 1 : u < 4.6 ? (4.6 - u) / 0.8 : 0; }
  const sees = (g, x, R, pad = 0) => { const d = (x - g.x) * g.face; return awake(g) && d > -12 - pad * 0.4 && d < R + pad; };
  const hearAt = (g, x) => { g.tx = Math.min(clamp(x, g.home - 330, g.home + 330), GATE - 56); g.face = x > g.x ? 1 : -1; g.state = 'hear'; g.t = S.react; };

  /* ---------- the tick ---------- */
  function tick(st, dt) {
    if (!st.h) return; K.track(st); st.waiting = st.state === 'go' && K.idle(st, dt, S.idleWait); const live = G.introT <= 0 && !st.waiting;
    if (!st.waiting) st.clock += dt; const t = st.clock, z = zoneOf((st.h[0].x + st.h[1].x) / 2);
    if (z !== st.zone) { st.zone = z; if (st.state === 'go') { HUD.chapter(PLACES[z].title, PLACES[z].sub); Music.cue({ amb: z === 'moat' ? 'river' : z === 'garden' ? 'night' : 'cave' }); } } turn(st, dt);
    if (st.gold > 0) st.gold -= dt; st.meow = Math.max(0, st.meow - dt); if (st.alarm) st.alarm += dt; if (st.pouch < S.pouch && (st.refill += dt) >= S.refill) { st.refill = 0; st.pouch++; } for (const r of st.ring) r.t += dt; st.ring = st.ring.filter(r => r.t < 0.8);
    if (st.fly) flying(st, dt); else for (const h of st.h) hero(st, h, dt, live);
    for (const p of G.players) { p.pendingJump = false; p.pendingAct = false; }
    if (!st.waiting) { pebbles(st, dt); if (st.state === 'go') { watch(st, dt, live); boats(st, dt, live); parties(st, dt, live); if (live) longNight(st, dt); story(st, dt, live); } else if (st.state === 'cat') theCat(st, dt); else if (st.state === 'run') { chase(st, dt, live); basketeers(st, dt); } }
    if (live) take(st);
    if (st.state === 'go') { for (const h of st.h) if (h.bask <= 0) for (const x of FLAGS) if (h.x > x + 20 && x > (h.cp || 0)) h.cp = x; const lo = Math.min(st.h[0].x, st.h[1].x); for (const x of FLAGS) if (lo > x && x > st.cp) { st.cp = x; st.since = 0; Sfx.play('sneakFlag'); FX.ring(x, floorAt(x) - 60, 34, '#ffe08a', 3, 0.35); } }
    Cam.lead = st.fly ? null : st.state === 'run' && st.pack ? { x: Math.max(20, Math.min(st.h[0].x, st.h[1].x) - 330), y: st.h[0].y } : st.state === 'cat' ? { x: GONG + 40, y: HY - 90 } : st.koi && !st.koi.off && st.koi.t > 0 ? { x: st.koi.x, y: st.koi.y } : null;
    { const y = z === 'moat' && st.state === 'go' ? 0.5 : st.fly ? 0.6 : 0.75; Cam.cfg.y += (y - Cam.cfg.y) * Math.min(1, dt * 1.4); }
    K.tickFx(st, dt); mirror(st);
  }
  const chasedBy = (st, id) => st.guards.find(g => g.state === 'chase' && g.tgt === id);
  function hero(st, h, dt, live) {
    const p = G.players[h.id], o = st.h[1 - h.id], run = st.state === 'run', can = live && h.bask <= 0 && h.trip <= 0 && st.state !== 'cat' && !(st.koi && st.koi.t > 0 && !st.koi.off), i = can ? p.input : NO_INPUT;
    h.inv = Math.max(0, h.inv - dt); h.kickCd = Math.max(0, h.kickCd - dt); h.trip = Math.max(0, h.trip - dt);
    if (h.bask > 0) { h.bask -= dt; h.x += Math.sin(st.clock * 7 + h.id) * 26 * dt; if (h.bask <= 0) { K.poof(st, h.x, h.y - 20, 12); FX.smoke(h.x, h.y - 20, 8, 'rgba(210,220,240,0.8)', 12); h.x = Math.max(st.cp, h.cp || 0, h.home) + (h.id ? -26 : 22); h.y = h.x > MA && h.x < MB ? WY + 26 : floorAt(h.x); h.vx = h.vy = 0; h.swim = h.air = false; h.sus = 0; h.breath = S.air; h.inv = 1; FX.smoke(h.x, h.y - 20, 8, 'rgba(210,220,240,0.8)', 12); Sfx.play('ninjaPoof'); } return; }
    if (st.koi && st.koi.t > 0 && !st.koi.off) return;
    const press = can && p.pendingJump, act = can && p.pendingAct, dir = (i.right ? 1 : 0) - (i.left ? 1 : 0);
    if (!run && h.x > MA + 4 && h.x < MB - 6) { swim(st, h, i, dir, act, dt); return; } if (h.swim) { h.swim = false; h.air = false; FX.splash(h.x, WY, 0.8); }
    const gy = floorAt(h.x, run), hunted = chasedBy(st, h.id); h.duck = !!i.down && !h.air;
    let want = run ? -(i.left ? S.run : i.right ? 150 : S.runMin) * (h.duck ? 0.96 : 1) : dir * (h.duck ? S.duckV : hunted ? S.sprint : S.walk); if (run && !can) want = h.trip > 0 ? -90 : 0;
    if (run && h.x > o.x + 170) want *= 1.13; if (run && can) want = Math.max(want, want + (Math.max(want, -S.runMin) - want) * clamp((o.x - h.x - 360) / 220, 0, 1));   // (both stay in the picture: far ahead one runs no faster than somebody who has let go)
    h.vx = approach(h.vx, want, dt * (h.air ? 900 : 1500)); if (dir && !run) h.face = dir; if (run) h.face = -1;
    if (press && !h.air && !h.duck) { h.air = true; h.vy = -S.jump; h.jumpT = st.clock; st.stats.hops++; Sfx.play('sneakHop', h.id); FX.dust(h.x, h.y, 0, 3); }
    let nx = h.x + h.vx * dt;
    // what stops them
    if (!run && st.state === 'go') { nx = clamp(nx, 700, o.bask > 0 && h.x < MA ? 1e9 : Math.max(h.x, o.x + S.leash)); nx = Math.max(nx, Math.min(h.x, o.x - S.leash)); if (st.gate < 1 && nx > GATE - 40 && h.x < GATE) { nx = GATE - 40; h.push = st.clock; } if (h.x > HX - 30 && nx < HX) nx = HX; if (!(st.mon && st.mon.t > 1.9) && nx > 7480 && h.x < VX) nx = 7480; nx = Math.min(nx, END - 70); if (h.x > VX && nx < VX + 30 && st.mon) nx = VX + 30; }
    h.x = nx; const ny = floorAt(h.x, run), gap = run && st.back.some(q => q.k === 'G' && h.x > q.x + 14 && h.x < q.x1 - 14);
    if (h.air || gap) { if (!h.air) { h.air = true; h.vy = 0; } h.vy += S.g * dt; h.y += h.vy * dt; if (!gap && h.y >= ny && h.vy > 0) { if (h.y > ny + 60) { h.y = ny; } h.y = ny; h.air = false; h.vy = 0; h.land = st.clock; FX.dust(h.x, ny, 0, 3); Sfx.play('sneakLand'); creak(st, h); } if (gap && h.y > WY) { h.y = WY; h.air = true; h.vy = -720; h.vx = -430; h.wet = st.clock; st.stats.bumps++; FX.splash(h.x, WY, 2.4); Sfx.play('sneakSplash'); K.pop(st, h.x, WY - 90, 'Thanks, koi!', '#c4f0ff', 24); st.koiUp = { x: h.x, t: st.clock }; } }
    else { h.y = ny; if (Math.abs(h.vx) > 30) creak(st, h); }
    if (!h.air && Math.abs(h.vx) > 120) { h.stepT = (h.stepT || 0) - dt; if (h.stepT <= 0) { h.stepT = run ? 0.13 : 0.24; if (run) FX.dust(h.x + 10, h.y, 1, 2); } }
    // hidden?
    h.hid = null; if (!run && !h.air && st.state === 'go') for (const [sx, k] of SPOTS) if (k !== 'pad' && Math.abs(h.x - sx) < SPOT_W[k] / 2 && !(hunted && Math.abs(hunted.x - h.x) < 78)) { h.hid = k; h.hidX = sx; } h.safe = h.hid ? h.safe + dt : 0;
    // hands
    if (!run && h.x > PED - 130) st.aim = -1; else if (h.id === 0) pip(st, h, i, act, dt, run); else if (act) bo(st, h, run);
  }
  function swim(st, h, i, dir, act, dt) {
    if (!h.swim) { h.swim = true; h.air = false; h.vy = 160; h.y = Math.max(h.y, WY + 10); FX.splash(h.x, WY, 1.6); Sfx.play('sneakSplash'); h.breath = S.air; } h.duck = false; h.hid = null;
    if (act && h.kickCd <= 0) { h.kick = S.kickT; h.kickCd = S.kickCd; Sfx.play('sneakKick'); FX.bubbles(h.x - h.face * 16, h.y - 20, 6); } h.kick = Math.max(0, h.kick - dt); if (dir) h.face = dir;
    h.vx = approach(h.vx, h.kick > 0 ? h.face * S.kick : dir * S.swim, dt * 700); const top = WY + 26, d = h.y - top, under = d > 16;
    const down = i.down && h.breath > 0; h.vy = approach(h.vy, down ? 210 : h.breath <= 0 ? -260 : -150, dt * 720); h.y += h.vy * dt; if (h.y <= top) { h.y = top; if (h.vy < 0) h.vy = 0; } if (h.y > WY + S.depth) { h.y = WY + S.depth; if (h.vy > 0) h.vy = 0; }
    { const o = st.h[1 - h.id]; let nx = Math.min(h.x + h.vx * dt, Math.max(h.x, o.x + S.leash)); nx = Math.max(nx, Math.min(h.x, o.x - S.leash)); h.x = clamp(nx, MA + 30, GRILLE - 60); }   // (both stay in the picture)
    if (under) { if (h.breath > 0 && (h.breath -= dt) <= 0) { h.breath = 0; Sfx.play('sneakGulp'); K.pop(st, h.x, h.y - 60, 'Air!', '#c4f0ff', 22); } if (Math.random() < dt * 4) FX.bubbles(h.x + h.face * 12, h.y - 30, 1); } else h.breath = Math.min(S.air, h.breath + dt * 6);
    if (!under) for (const [sx, k] of SPOTS) if (k === 'pad' && Math.abs(h.x - sx) < SPOT_W[k] / 2) { h.hid = k; h.hidX = sx; } h.under = under;
  }
  function creak(st, h) { if (st.state !== 'go' || h.x < HX) return; for (const b of BOARDS) if (Math.abs(h.x - b) < 26 && st.clock - (st.creakT || -9) > 2.2) { st.creakT = st.clock; st.creakX = b; st.stats.creaks++; Sfx.play('sneakCreak'); K.pop(st, b, HY - 90, 'Creeeak!', '#ffcf8a', 24); st.ring.push({ x: b, y: HY, t: 0, r: 250 }); const p = st.party.reduce((a, q) => (Math.abs(q.x - b) < Math.abs(a.x - b) ? q : a)); if (p.away <= 0) p.force = 1.75; } }
  // Pip's pebbles
  const throwAt = (st, h, x1, T, o) => { st.peb.push(Object.assign({ x0: h.x + h.face * 10, y0: h.y - 34, x1, y1: floorAt(x1, st.state === 'run') - 6, t: 0, T }, o)); h.throwT = st.clock; Sfx.play('ninjaWhoosh', 1.3); };
  const aimX = (st, h) => h.x + h.face * (S.pMin + (S.pMax - S.pMin) * clamp(st.aim / S.aimT, 0, 1));
  function pip(st, h, i, act, dt, run) {
    if (run) { if (act && st.clock - h.throwT > 0.3) { const m = st.back.find(q => q.k === 'M' && !q.dizzy && !q.off && h.x - q.x > 20 && h.x - q.x < 470); if (m) throwAt(st, h, m.x + 8, clamp((h.x - m.x) / 620, 0.16, 0.6), { hit: m, y1: floorAt(m.x, true) - 60 }); else throwAt(st, h, h.x - 260, 0.4, {}); } return; }
    if (st.aim >= 0) { if (i.act) st.aim += dt; else { if (st.pouch > 0) { st.pouch--; const g = st.guards.find(q => q.state === 'chase' && (q.x - h.x) * h.face > 0 && Math.abs(q.x - h.x) < 420); if (g) throwAt(st, h, g.x, 0.3, { hit: g, y1: floorAt(g.x) - 60 }); else throwAt(st, h, st.gate < 1 && h.x < GATE ? Math.min(aimX(st, h), GATE - 24) : aimX(st, h), S.flyT, { lure: true }); st.stats.pebbles++; } st.aim = -1; } }
    else if (act && st.clock - h.throwT > 0.35) { if (st.pouch > 0) { const pl = plan(st, 0); st.aimD = pl.act === 'throw' ? pl.dist : 0; st.aim = 0; } else { K.pop(st, h.x, h.y - 80, 'Empty!', '#dfe4f5', 18); Sfx.play('sneakEmpty'); } }
  }
  const basketTarget = (st, h) => st.guards.find(g => !g.basket && Math.abs(g.x - h.x) < S.basketR && (g.state === 'dizzy' || (g.x - h.x) * g.face > -8));
  function bo(st, h, run) {
    if (run) { h.bopT = st.clock; Sfx.play('ninjaWhoosh', 0.9); const m = st.back.find(q => q.k === 'M' && !q.dizzy && !q.off && h.x - q.x > -10 && h.x - q.x < 150); if (m) { m.dizzy = 0.001; m.basket = true; bonked(st, m.x, 'BASKET!'); } return; }
    if (st.clock - h.bopT < 0.35) return; const g = basketTarget(st, h);
    if (g) { h.bopT = st.clock; g.basket = true; g.nap = false; g.state = 'basket'; g.sus = 0; g.home = g.x; g.tgt = null; st.stats.baskets++; bonked(st, g.x, ['BASKET!', 'Lights out!', 'Good night!'][st.stats.baskets % 3]); return; }
    if (st.meow <= 0) { st.meow = S.meowCd; h.meowT = st.clock; st.stats.meows++; Sfx.play('sneakMeow'); K.pop(st, h.x, h.y - 92, 'Meow!', '#ffe0f0', 24); st.ring.push({ x: h.x, y: h.y - 20, t: 0, r: 300 }); let n = 0; for (const q of st.guards) if (Math.abs(q.x - h.x) < 340 && awake(q) && q.state !== 'chase' && (q.sus > 0.04 || q.state === 'look')) { q.fool = 1.7; q.sus = 0; n = q.x; } for (const q of st.party) if (Math.abs(q.x - h.x) < 380) { q.fool = 2.2; q.sus = 0; q.force = 0; n = q.x; } if (n) K.pop(st, n, floorAt(n) - 130, 'Only a cat...', '#d9ffd0', 18); }
  }
  function bonked(st, x, word) { const y = floorAt(x, st.state === 'run') - (st.clock - (st.bonkT || -9) < 1 ? 36 : 0); st.bonkT = st.clock; Sfx.play('sneakBasket'); FX.hit(x, floorAt(x, st.state === 'run') - 70, { k: 0.7, col: '#ffd98a' }); K.pop(st, x, y - 130, word, '#ffe07a', 28); rumble(1, 0.4, 0.4, 120); }
  function pebbles(st, dt) {
    for (const q of st.peb) { q.t += dt; if (q.hit && q.hit.x !== undefined && !q.hit.k) q.x1 = q.hit.x; if (q.t < q.T) continue; q.dead = true;
      if (q.hit) { const m = q.hit; if (m.k) { if (!m.dizzy) { m.dizzy = 0.001; st.stats.bonks++; FX.hit(m.x, q.y1, { k: 0.6 }); Sfx.play('ninjaBonk'); K.pop(st, m.x, q.y1 - 60, 'BONK!', '#ffe07a', 26); } } else if (!m.basket) { m.state = 'dizzy'; m.nap = false; m.t = 2.2; m.sus = 0; st.stats.bonks++; FX.hit(m.x, q.y1, { k: 0.6 }); Sfx.play('ninjaBonk'); K.pop(st, m.x, q.y1 - 60, 'BONK!', '#ffe07a', 26); } continue; }
      Sfx.play('ninjaTik'); K.pop(st, q.x1, q.y1 - 26, 'Tik!', '#ffffff', 20); st.ring.push({ x: q.x1, y: q.y1, t: 0, r: S.hear }); FX.dust(q.x1, q.y1 + 6, 0, 4);
      if (st.state === 'go') { for (const g of st.guards) if (awake(g) && g.state !== 'chase' && Math.abs(g.x - q.x1) < S.hear) hearAt(g, q.x1); for (const p of st.party) if (Math.abs(p.x - q.x1) < 330) { p.away = 2.6; p.force = 0; p.sus = 0; K.pop(st, p.x, HY - 150, 'What was that?', '#ffe0a0', 18); } } }
    st.peb = st.peb.filter(q => !q.dead);
  }

  /* ---------- being seen, being caught ---------- */
  function watch(st, dt, live) {
    const R = reachOf(st);
    for (const g of st.guards) {
      g.fool = Math.max(0, g.fool - dt); if (g.basket) { g.w += dt * 5; g.x = g.home + Math.sin(st.clock * 0.5 + g.n * 2) * 34; g.face = Math.cos(st.clock * 0.5 + g.n * 2) > 0 ? 1 : -1; continue; }
      if (g.state === 'chase') { hunt(st, g, dt); continue; } if (g.sus < 0.3 || g.state === 'dizzy') stepGuard(g, dt);
      let on = null, k = 0; if (live) for (const h of st.h) if (h.bask <= 0 && h.inv <= 0 && !h.hid && !h.swim && sees(g, h.x, R) && Math.abs(h.y - G0(g.x)) < 130) { const d = Math.abs(h.x - g.x); on = h; k = Math.max(k, 1 / (d < S.near ? S.susNear : S.susFar) * (h.duck ? 0.6 : 1)); }
      if (on) { if (g.sus < 0.06) Sfx.play('sneakHm'); g.sus += dt * k; if (g.sus >= 1) { g.sus = 0; g.state = 'chase'; g.tgt = on.id; g.t = S.chaseT; g.lost = 0; st.stats.spotted++; Sfx.play('ninjaAlert'); K.pop(st, g.x, G0(g.x) - 130, 'INTRUDER!', '#ff9a80', 28); Lumen.flash('#ffb080', 0.3); fxShake(0.15); rumble(on.id, 0.5, 0.5, 200); } } else g.sus = Math.max(0, g.sus - dt * 0.8);
    }
  }
  function hunt(st, g, dt) {
    const h = st.h[g.tgt], d = h.x - g.x; g.t -= dt; g.w += dt * 16; const give = why => { g.state = 'look'; g.t = 1.6; g.tgt = null; st.stats.escapes++; K.pop(st, g.x, G0(g.x) - 130, why, '#d9ffd0', 22); Sfx.play('sneakHm'); };
    if (h.bask > 0) { g.state = 'back'; return; } if ((h.hid && Math.abs(d) > 74) || h.swim) { g.lost += dt; if (g.lost > 0.25) { give('Where did they go?'); return; } } else g.lost = 0; if (g.t <= 0 || g.x > GATE - 60 && h.x > GATE - 20 || Math.abs(d) > 560) { give('Bah!'); return; }
    if (g.lost <= 0) { g.face = d > 0 ? 1 : -1; g.x = clamp(g.x + g.face * S.chase * dt, 1000, GATE - 56); } if (Math.abs(d) < 30 && Math.abs(h.y - G0(g.x)) < 54) { g.state = 'back'; const n = st.stats.caught; gotcha(st, h, 'GOTCHA!', g); if (st.stats.caught > n) tire(st, g); }
  }
  // all that running makes a guard sleepy: after the fourth catch he nods off for a while, so nobody can be stuck at him for ever
  function tire(st, g) { g.got = (g.got || 0) + 1; if (g.got < 4) return; g.got = 2; nod(st, g, 'So... much... running...'); }
  function nod(st, g, word) { g.state = 'dizzy'; g.nap = true; g.t = 9; g.sus = 0; K.pop(st, g.x, G0(g.x) - 150, word, '#d9ffd0', 22); Sfx.play('sneakSnore'); }
  // it is a long night for guards, too: when the hero at the back gets no further for half a minute, the next one ahead nods off
  function longNight(st, dt) {
    const x = Math.min(st.h[0].x, st.h[1].x); if (x > st.farX + 90) { st.farX = x; st.farT = 0; return; } st.farT += dt; if (st.farT < 28) return;
    const near = (L, R) => L.filter(q => q.x > x - R && q.x < x + 640).sort((a, b) => a.x - b.x)[0];
    if (x < GATE) { const g = near(st.guards.filter(q => awake(q) && q.state !== 'chase'), 0); if (g) { st.farT = 12; nod(st, g, 'Yaaawn...'); } }
    else if (x > HX && !st.mon) { const p = near(st.party.filter(q => q.nap <= 0), PR); if (p) { st.farT = 12; sleepy(st, p); } }
  }
  // whoever is caught comes back close by, or the other one is out of the picture: in the garden in the last hiding place before
  // that guard, in the moat under the last lily pad, in the hall a few steps back
  const homeOf = (h, g) => { const x = g ? Math.min(h.x, g.home) : h.x; return h.x > HX ? Math.min(h.x, Math.max(HX + 80, h.x - 260)) : Math.max(0, ...SPOTS.filter(q => (q[1] === 'pad') === h.x > MA && q[0] < x - 40).map(q => q[0])); };
  function gotcha(st, h, word, g) {
    if (h.bask > 0 || h.inv > 0) return; h.bask = S.gotchaT; h.home = homeOf(h, g); h.vx = 0; h.sus = 0; h.air = false; if (!h.swim) h.y = floorAt(h.x); st.stats.caught++; st.since++; if (h.id === 0) st.aim = -1; Sfx.play('sneakGotcha'); K.pop(st, h.x, h.y - 110, word, '#ff9a80', 30); FX.hit(h.x, h.y - 40, { k: 0.8 }); rumble(h.id, 0.6, 0.6, 260);
    if (st.since >= 2 && st.gold <= 0) { st.gold = 40; K.goldHelp(st, h.x > HX && h.x < VX ? 'Gold tea: they look up slower now!' : 'A gold cloud: their lanterns reach less far!'); }
  }
  const softer = st => (st.gold > 0 ? Math.max(0.4, S.cone - 0.12 * Math.max(0, st.since - 2)) : 1);   // (whoever is caught again and again is helped more each time)
  const beamHit = (b, x, y, R = 1) => Math.abs(x - b.x) < S.beamHalf * R && y - 20 < WY + S.beamDeep;
  function boats(st, dt, live) {
    for (const b of st.boats) { b.t += dt; b.fool = Math.max(0, (b.fool || 0) - dt); if (b.pause > 0) { b.pause -= dt; if (b.pause <= 0) b.face = -b.face; } else if (b.sus < 0.2) { b.x += b.face * b.v * dt; if (b.face > 0 ? b.x >= b.b : b.x <= b.a) b.pause = 0.8; }
      let on = null; if (live) for (const h of st.h) if (h.swim && h.bask <= 0 && h.inv <= 0 && !(h.hid === 'pad') && beamHit(b, h.x, h.y, softer(st))) on = h; if (on) { if (b.sus < 0.06) Sfx.play('sneakHm'); b.sus += dt / 0.55; if (b.sus >= 1) { b.sus = 0; gotcha(st, on, 'That is no fish!'); } } else b.sus = Math.max(0, b.sus - dt); }
  }
  // the tea guards: 0 talking, 1 "Hm?", 2 the lamp is up
  function lookOf(st, p, ahead = 0) { if (p.fool > ahead || p.away > ahead || p.nap > ahead) return 0; if (p.force > ahead) return p.force - ahead > 1.4 ? 1 : 2; const u = (st.clock + ahead + p.ph) % p.per; return u > p.per - 1.5 ? 2 : u > p.per - (st.gold > ahead ? 2.7 : 2.25) ? 1 : 0; }
  // after the third catch at one table the tea has made its two guards sleepy: they nod off, and look up again only a whole round later
  function drowsy(st, p) { p.got = (p.got || 0) + 1; if (p.got < 3) return; p.got = 1; sleepy(st, p); }
  function sleepy(st, p) { p.nap = 15; p.ph = p.per - (st.clock + p.nap) % p.per; K.pop(st, p.x, HY - 172, 'This tea... so... cosy...', '#d9ffd0', 22); Sfx.play('sneakSnore'); }
  function parties(st, dt, live) {
    for (const p of st.party) { p.away = Math.max(0, p.away - dt); p.fool = Math.max(0, p.fool - dt); p.nap = Math.max(0, p.nap - dt); p.force = Math.max(0, p.force - dt); const l = lookOf(st, p), near = st.h.filter(h => h.x > P0 && h.x < P1 + 20 && Math.abs(h.x - p.x) < PR && h.bask <= 0 && h.inv <= 0);
      if (l === 1 && p.was !== 1 && near.length) { Sfx.play('sneakHm'); K.pop(st, p.x + 30, HY - 140, 'Hm?', '#ffe0a0', 24); } if (p.was === 2 && l !== 2 && p.held && near.length) { p.n = (p.n || 0) + 1; st.stats.posed++; K.pop(st, p.x, HY - 146, ['Nice vase.', 'Funny statue.', 'Just the plants.', 'Hm. New lamp?'][(p.n + p.i) % 4], '#d9ffd0', 20); } if (l !== 2) p.held = false; p.was = l; let on = null;
      if (l === 2 && live) for (const h of near) { p.held = true; if (Math.abs(h.vx) > 22 || h.air) on = h; } if (on) { p.sus += dt / (st.gold > 0 ? 0.8 + 0.25 * Math.max(0, st.since - 2) : 0.42); if (p.sus >= 1) { p.sus = 0; p.away = 1; p.held = false; const n = st.stats.caught; gotcha(st, on, 'VASES DON\'T WALK!'); if (st.stats.caught > n) drowsy(st, p); } } else p.sus = Math.max(0, p.sus - dt * 1.3); }
  }
  /* ---------- what happens on the way ---------- */
  function story(st, dt, live) {
    const [a, b] = st.h, both = f => f(a) && f(b) && a.bask <= 0 && b.bask <= 0;
    if (st.gate < 1 && both(h => h.x > GATE - 125 && h.x < GATE)) { if (!st.gate) Sfx.play('sneakGate'); st.gate = Math.min(1, st.gate + dt / 0.9); if (st.gate === 1) { for (const h of st.h) h.cp = Math.max(h.cp || 0, 3150); fxShake(0.12); K.pop(st, GATE, G0(GATE) - 170, 'It opens!', '#fff0b0', 24); } } else if (st.gate < 1) st.gate = Math.max(0, st.gate - dt);
    if (!st.koi && both(h => h.swim && Math.abs(h.x - KOI) < 190)) { st.koi = { t: 0, x: KOI, y: WY + 150, from: st.h.map(h => [h.x, h.y]) }; Sfx.play('sneakKoi'); K.pop(st, KOI, WY - 40, 'Hold on!', '#ffe0a0', 30); }
    if (st.koi) koi(st, dt);
    if (!st.mon && both(h => Math.abs(h.x - LAMP) < 118 && st.clock - h.jumpT < 1)) { st.mon = { t: 0 }; Sfx.play('sneakRoar'); fxShake(0.5); Cam.punch(0.08); K.pop(st, LAMP - 40, HY - 300, 'RAAAWR!', '#ffcf5a', 46); for (const h of st.h) rumble(h.id, 0.8, 0.8, 400); }
    if (st.mon) { const m = st.mon, was = m.t; m.t += dt; for (const p of st.party) { p.away = 9; p.scared = m.t > 0.5; }   // (after that nobody at the tea tables lifts a lamp again)
      if (was < 0.8 && m.t >= 0.8) { Sfx.play('sneakScream'); K.pop(st, 7560, HY - 130, 'A MONSTER!', '#ffffff', 30); } for (const [i, d] of st.doors.entries()) if (m.t > 0.9 + i * 0.12) d.x += 330 * dt; if (!m.wall && st.doors[1].x > VX) { m.wall = st.clock; Sfx.play('sneakRip'); fxShake(0.25); paper(VX, 26); } }
    if (a.x > VX) strings(st, dt, live);
    if (both(h => Math.abs(h.x - PED) < 96 && !h.air)) { const n = st.h.filter(h => live && G.players[h.id].input.act).length; st.lifters = n; if (n === 2) { if (!st.lift) Sfx.play('sneakLift'); st.lift += dt / 1.1; } else st.lift = Math.max(0, st.lift - dt * 1.5); if (st.lift >= 1) { st.state = 'cat'; st.cat = { t: 0 }; Sfx.play('sneakScroll'); FX.sparks(PED, HY - 110, 26, '#ffe88a'); FX.ring(PED, HY - 110, 90, '#ffe88a', 6, 0.5); Lumen.flash('#fff0b0', 0.5); K.pop(st, PED, HY - 190, 'The golden scroll!', '#ffe07a', 34); for (const h of st.h) { h.vx = 0; h.sus = 0; } } } else { st.lift = Math.max(0, st.lift - dt * 1.5); st.lifters = 0; }
  }
  const paper = (x, n) => { for (let i = 0; i < 5; i++) FX.shards(x, HY - 30 - i * 46, Math.round(n / 5), ['#fff0cc', '#ffe0a0', '#e8c890', '#6a3a2a'], 340); FX.smoke(x, HY - 80, 7, 'rgba(255,240,210,0.7)', 14); };
  function koi(st, dt) {
    const k = st.koi, t0 = k.t; k.t += dt; const t = k.t, hit = q => t0 < q && t >= q;
    if (t < 0.7) { const u = K.smooth(t / 0.7); k.x = KOI + 20 * u; k.y = WY + 150 - 20 * u; k.rot = -0.1 * u; st.h.forEach((h, i) => { h.x = k.from[i][0] + (k.x + (i ? 24 : -26) - k.from[i][0]) * u; h.y = k.from[i][1] + (k.y - 24 - k.from[i][1]) * u; h.face = 1; h.under = true; }); }
    else if (t < 1.45) { const u = (t - 0.7) / 0.75, e = u * u; k.x = KOI + 20 + 150 * e; k.y = WY + 130 + 60 * Math.sin(u * 2.4) - 150 * e; k.rot = 0.3 - u * 1.3; if (Math.random() < 0.5) FX.bubbles(k.x - 50, k.y, 2); }
    else if (t < 2.75) { const u = (t - 1.45) / 1.3; k.x = KOI + 170 + 220 * u; k.y = WY - 6 - 240 * Math.sin(u * Math.PI) + 20 * u; k.rot = -1 + 2.2 * u; }
    else { k.y += 260 * dt; k.x += 30 * dt; k.rot = 1.1; }
    if (hit(1.45)) { FX.splash(k.x, WY, 4); Sfx.play('sneakLeap'); fxShake(0.3); Cam.punch(0.06); K.pop(st, k.x + 40, WY - 200, 'WHEEE!', '#ffffff', 38); st.stats.rides = 1; } if (hit(2.75)) { FX.splash(k.x, WY, 3); Sfx.play('sneakSplash'); }
    if (t >= 0.7 && t < 2.1) st.h.forEach((h, i) => { const d = i ? 24 : -26; h.x = k.x + d * Math.cos(k.rot) + 20 * Math.sin(k.rot); h.y = k.y + d * Math.sin(k.rot) - 24 * Math.cos(k.rot); h.vx = 200; });
    if (hit(2.1)) k.jump = st.h.map(h => [h.x, h.y]); if (t >= 2.1 && !k.off) { const u = Math.min(1, (t - 2.1) / 0.75); st.h.forEach((h, i) => { const X = i ? 5345 : 5290; h.x = k.jump[i][0] + (X - k.jump[i][0]) * u; h.y = k.jump[i][1] + (HY - k.jump[i][1]) * u - Math.sin(u * Math.PI) * 70; }); if (u >= 1) { k.off = true; for (const h of st.h) { h.y = HY; h.swim = h.air = false; h.vx = 0; h.vy = 0; h.breath = S.air; FX.dust(h.x, HY, 0, 6); FX.splash(h.x, HY, 0.7); } Sfx.play('sneakLand'); st.wetT = st.clock; } }
  }
  const stringH = (s, t) => (s.kind === 'low' ? 24 : s.kind === 'high' ? 40 : 33 + 24 * Math.sin(t * 1.7 + s.ph));
  function strings(st, dt, live) {
    if (live) for (const s of st.strings) for (const h of st.h) if (Math.abs(h.x - s.x) < 13 && h.trip <= 0 && st.clock - s.ring > 0.8) { const sh = stringH(s, st.clock), lo = HY - h.y, hi = lo + (h.duck ? 26 : 48); if (sh > lo + 2 && sh < hi) { s.ring = st.clock; h.trip = 0.4; h.vx = -170 * (h.x < s.x ? 1 : -1); h.x = s.x + (h.x < s.x ? -15 : 15); st.stats.bells++; Sfx.play('sneakBells'); K.pop(st, s.x, HY - 130, 'Ting-a-ling!', '#ffe0a0', 22); FX.sparks(s.x, HY - sh, 8, '#ffe88a'); rumble(h.id, 0.3, 0.3, 120); } }
  }
  function theCat(st, dt) {
    const c = st.cat, t0 = c.t; c.t += dt; const hit = q => t0 < q && c.t >= q;
    if (hit(0.9)) { Sfx.play('sneakMeow'); K.pop(st, GONG - 30, HY - 210, 'Meow?', '#ffe0f0', 24); } if (hit(1.7)) K.pop(st, PED, HY - 120, 'No... no, no, no!', '#ffffff', 26);
    if (hit(2.4)) { Sfx.play('ninjaGong'); Sfx.play('sneakAlarm'); st.gongT = st.clock; st.alarm = 0.001; fxShake(0.8); Cam.punch(0.12); Lumen.flash('#ff8a5a', 0.7); K.pop(st, GONG - 60, HY - 260, 'GOOONG!', '#ffcf5a', 60); FX.ring(GONG, HY - 90, 260, '#ffe08a', 10, 0.7); for (const h of st.h) rumble(h.id, 1, 1, 600); }
    if (hit(3.5)) { st.state = 'run'; st.pack = { x: END + 60, v: 260, n: 7 }; st.zone = 'tower'; HUD.chapter('ALARM!', 'Back the way you came, fast!'); Music.cue({ song: 'timechase' }); K.pop(st, END - 40, HY - 200, 'STOP, THIEVES!', '#ff9a80', 36); for (const h of st.h) h.face = -1; }
  }

  /* ---------- the way out ---------- */
  function chase(st, dt, live) {
    const pk = st.pack, xs = st.h.map(h => h.x), rear = Math.max(...xs), front = Math.min(...xs), d = pk.x - rear;
    if (live) { const want = clamp(S.run + (d - 196) * 1.5, 190, 430); pk.v += (want - pk.v) * Math.min(1, dt * 4); pk.x -= pk.v * dt; }
    for (const g of st.guards) if (g.basket && !g.trip && pk.x < g.x + 20 && pk.x > g.x - 200) { g.trip = st.clock; pk.x += 150; st.stats.trips++; Sfx.play('sneakPile'); K.pop(st, g.x, G0(g.x) - 130, ['Oof!', 'Who put him there?', 'Aaargh!', 'My foot!'][g.n % 4], '#ffe07a', 28); FX.dust(g.x, G0(g.x), 0, 16); fxShake(0.2); }
    if (live && d < 44) { const h = st.h[xs[0] >= xs[1] ? 0 : 1]; pk.x += 170; h.vx = -560; h.vy = -330; h.air = true; h.trip = 0.35; st.stats.boots++; Sfx.play('sneakBoot'); K.pop(st, h.x, h.y - 100, 'OUT!', '#ff9a80', 32); FX.hit(h.x + 14, h.y - 20, { k: 0.9 }); rumble(h.id, 0.6, 0.7, 220); }
    for (const q of st.back) {
      if (q.k === 'W') { if (!q.off && front < q.x + 6) { q.off = st.clock; q.ys = st.h.map(h => h.y); q.first = xs[0] < xs[1] ? 0 : 1; Sfx.play('sneakRip'); paper(q.x, 30); fxShake(0.18); Cam.punch(0.03); st.stats.walls++; } if (q.off && !q.two && st.h[1 - q.first].x < q.x) { q.two = st.clock; q.ys[1 - q.first] = st.h[1 - q.first].y; paper(q.x, 14); Sfx.play('sneakRip'); } continue; }
      if (q.dizzy) q.dizzy += dt; if (q.k === 'D') { if (front < 3760) { if (!q.drop) { q.drop = 0.001; Sfx.play('sneakGate'); K.pop(st, GATE, G0(GATE) - 210, 'Shut the gate!', '#ff9a80', 28); } q.drop = Math.min(1, q.drop + dt / 1.3); } }
      if (q.k === 'G' || !live) continue; const y = floorAt(q.x, true);
      for (const h of st.h) { if (h.hits[q.i] || h.trip > 0 || h.bask > 0) continue; const dx = Math.abs(h.x - q.x), up = y - h.y; let bad = false;
        if ('CTLR'.includes(q.k)) bad = dx < 20 && up < 32; else if ('BA'.includes(q.k)) bad = dx < 15 && !h.duck && up < 60; else if (q.k === 'D') bad = dx < 16 && !h.duck; else if (q.k === 'M') bad = dx < 24 && !q.dizzy && up < 60;
        if (bad) { h.hits[q.i] = 1; h.trip = q.k === 'M' ? 0.75 : 0.5; h.vy = -230; h.air = true; h.vx = q.k === 'M' ? 60 : -140; st.stats.bumps++; q.shake = st.clock; FX.hit(h.x - 12, h.y - (('BAD'.includes(q.k)) ? 50 : 16), { k: 0.7 }); Sfx.play('ninjaBonk'); K.pop(st, h.x, h.y - 100, q.k === 'M' ? 'Got you... oh.' : ['Oof!', 'Bonk!', 'Ow!'][q.i % 3], '#ffffff', 24); rumble(h.id, 0.4, 0.5, 160); if (q.k === 'M') { q.dizzy = 0.001; } } }
    }
    if (st.h.every(h => h.x < KITE + 170) && live) { st.fly = { t: 0, from: st.h.map(h => [h.x, h.y]), x: KITE, y: G0(KITE) - 150 }; st.state = 'fly'; st.stats.time = G.time; Sfx.play('sneakKite'); K.pop(st, KITE + 40, G0(KITE) - 260, 'Hold tight!', '#fff0b0', 32); }
  }
  const basketeers = (st, dt) => { for (const g of st.guards) if (g.basket) { g.w += dt * 5; if (!g.trip) { g.x = g.home + Math.sin(st.clock * 0.5 + g.n * 2) * 34; g.face = Math.cos(st.clock * 0.5 + g.n * 2) > 0 ? 1 : -1; } } };
  const MOON = [1560, 330];
  function flying(st, dt) {
    const f = st.fly, t0 = f.t; f.t += dt; const t = f.t, hit = q => t0 < q && t >= q; if (st.pack) st.pack.x = Math.max(KITE + 330, st.pack.x - 300 * dt);
    if (t < 0.7) { const u = K.smooth(t / 0.7); st.h.forEach((h, i) => { h.x = f.from[i][0] + (f.x + (i ? 24 : -24) - f.from[i][0]) * u; h.y = f.from[i][1] + (f.y + 118 - f.from[i][1]) * u; }); }
    else { const u = clamp((t - 0.7) / 4.6, 0, 1), e = u * u * (3 - 2 * u); f.x = KITE - 60 * Math.sin(Math.min(1, u * 5) * Math.PI) + (MOON[0] + 60 - KITE) * e; f.y = G0(KITE) - 150 + (MOON[1] - 60 - G0(KITE) + 150) * Math.pow(e, 0.8); f.rot = -0.1 + 0.16 * Math.sin(t * 1.7); st.h.forEach((h, i) => { h.x = f.x + (i ? 24 : -24); h.y = f.y + 118; h.face = 1; h.vx = 0; }); }
    if (hit(0.7)) { Sfx.play('sneakLeap'); FX.leaves(KITE, G0(KITE) - 20, 20); fxShake(0.2); } if (hit(1.5)) { K.pop(st, KITE + 330, G0(KITE + 330) - 170, 'MY SCROLL!', '#ff9a80', 40); Sfx.play('sneakBoot'); } if (hit(2.6)) Sfx.play('sneakFanfare'); for (const q of [2.6, 3.1, 3.7, 4.2, 4.8]) if (hit(q)) Sfx.play('sneakBang');
    if (t > 6 && !st.cleared) { st.cleared = true; G.level.goal = { x: f.x, y: f.y + 60 }; levelClear(); }
  }
  function take(st) { for (const q of st.coins) { if (q.got || (q.back && st.state !== 'run')) continue; for (const h of st.h) if (Math.abs(q.x - h.x) < 27 && q.y > h.y - 74 && q.y < h.y + 14) { q.got = st.clock; st.got++; st.run = st.clock - (st.lastC || -9) < 0.6 ? Math.min(10, (st.run || 0) + 1) : 0; st.lastC = st.clock; G.sneakCombo = st.run; Sfx.play('sneakCoin'); FX.glint(q.x, q.y, '#fff2b0'); FX.sparks(q.x, q.y, 4, '#ffd24a', -1.57, 2, 120); break; } } }

  /* ---------- what to do now (prompts and the computer) ---------- */
  const spotAt = (x, m = 0) => { for (const [sx, k] of SPOTS) if (k !== 'pad' && Math.abs(x - sx) < SPOT_W[k] / 2 - m) return sx; return 0; };
  // walk from x0 to x1 (or to guard `tg`, to stand behind him) with the guards' own rules running; lure = a pebble landing
  function ahead(st, x0, x1, tg, lure, wait = 0) {
    const gs = st.guards.filter(g => !g.basket && Math.abs(g.x - x0) < 900).map(g => Object.assign({}, g)), me = tg && gs.find(g => g.n === tg.n), dt = 0.05; let x = x0, thrown = false;
    for (let t = 0; t < 6; t += dt) {
      const R = S.see * softer(st) * (1 - (1 - S.coneDark) * dark(st, t)); if (lure && !thrown && t >= lure.t) { thrown = true; for (const g of gs) if (awake(g) && Math.abs(g.x - lure.x) < S.hear) hearAt(g, lure.x); }
      for (const g of gs) { g.fool = Math.max(0, g.fool - dt); if (g.state !== 'chase') stepGuard(g, dt); }
      if (t >= wait) { const to = me ? me.x - me.face * 34 : x1, v = S.walk * 0.97 * dt; if (Math.abs(to - x) <= v) x = to; else x += Math.sign(to - x) * v; } if (!spotAt(x, 6)) for (const g of gs) if (sees(g, x, R, 16)) return false;
      if (me) { if (Math.abs(me.x - x) < S.basketR - 12 && (me.x - x) * me.face > 0) return true; } else if (x === x1 && t > wait) return true;
    }
    return false;
  }
  function garden(st, id) {
    const h = st.h[id], o = st.h[1 - id], hunter = chasedBy(st, id), out = { act: 'wait', x: h.x }, inReach = q => o.bask > 0 || q[0] > o.x - S.leash + 14;   // (nobody can go farther back than that: a hiding place there is no hiding place)
    if (!id && st.aim >= 0 && st.aimD) return { act: 'throw', x: h.x, dist: st.aimD };
    if (hunter) { const s = SPOTS.filter(q => q[1] !== 'pad' && inReach(q) && Math.abs(q[0] - hunter.x) > 60 && (q[0] - h.x) * (h.x - hunter.x) > -30).sort((a, b) => Math.abs(a[0] - h.x) - Math.abs(b[0] - h.x)); return { act: 'hide', x: s.length ? s[0][0] : h.x + (h.x > hunter.x ? 200 : -200) }; }
    const oh = chasedBy(st, 1 - id); if (oh && Math.abs(oh.x - h.x) < 420) return id ? { act: 'save', x: oh.x, bop: basketTarget(st, h) === oh } : { act: 'save', x: h.x, hit: oh };
    const rear = Math.min(h.x, o.x) - 50, left = st.guards.filter(g => !g.basket && g.state !== 'chase' && Math.max(g.x, g.home) > rear)   /* (one they slipped past is left alone) */.sort((a, b) => a.home - b.home); let g = left[0]; if (!g) return { act: st.gate < 1 ? (h.x > GATE - 125 ? 'push' : 'go') : 'go', x: st.gate < 1 ? GATE - (id ? 44 : 78) : MA + 60 };
    if (id && basketTarget(st, h)) return { act: 'bop', x: h.x, bop: true, g };
    if (id && h.x > o.x) g = left.filter(q => q.x < h.x - 8 && q.x > o.x).pop() || g;   // (Bo is past somebody Pip still has in front: back, to the nearest one first, from behind)
    // the other one is past him already: Bo lets him look, meows and walks by; Pip slips by while he sleeps (Bo comes back with a basket)
    if (o.bask <= 0 && o.x > g.x + 8 && h.x < g.x) { const d = g.x - h.x, naps = g.state === 'dizzy' && g.nap; if (id ? g.fool > (d + 24) / S.walk : naps && g.t > (d + 60) / S.walk && ahead(st, h.x, g.x + 60)) return { act: 'go', x: g.x + 60, g }; if (id && !naps && st.meow <= 0 && awake(g) && d < 320) return d < S.see && (g.sus > 0.1 || g.state === 'look') ? { act: 'meow', x: h.x, g } : { act: 'go', x: g.x, g, bold: true }; }
    if (id) { if (ahead(st, h.x, 0, g)) return { act: 'sneak', x: g.x, g }; }
    const inSpot = spotAt(h.x, 8), reach = inSpot && g.home + 110 - inSpot <= S.pMax - 10;   // (from the middle of a hiding place: a step to the side changes nothing)
    if (!id && st.aim < 0 && !st.peb.some(q => q.lure) && reach && Math.abs(o.x - g.x) < 390 && o.x < g.x && 'stand patrol turn'.includes(g.state) && st.pouch > 0) { for (const d of [90, 130, 170, 210]) { const X = g.x + d, D = X - h.x; if (D < S.pMin || D > S.pMax) continue; const tA = (D - S.pMin) / (S.pMax - S.pMin) * S.aimT; const L = { x: X, t: tA + S.flyT + 0.05 }; /* let go a bit late it must work too: else the next guard hears it as well, and both come */ const far = { x: X + 65, t: L.t + 0.14 }; if ([0.25, 0.8].every(w => ahead(st, o.x, 0, g, L, tA + S.flyT + w) && ahead(st, o.x, 0, g, far, tA + S.flyT + 0.14 + w))) return { act: 'throw', x: h.x, dist: D, g }; } }
    // on to the next hiding place this side of him, when nobody would see it (and not farther ahead of the other one than they can get)
    const next = SPOTS.filter(q => q[1] !== 'pad' && q[0] > (inSpot || h.x - 60) + 30 && q[0] < g.x - 40 && (q[0] < o.x + S.leash - 12 || o.bask > 0) && (id || !reach || q[0] <= o.x + 10))[0]; if (next && ahead(st, h.x, next[0])) return { act: 'go', x: next[0], g };
    if (!inSpot) { const near = SPOTS.filter(q => q[1] !== 'pad' && inReach(q) && Math.abs(q[0] - h.x) < 260).sort((a, b) => Math.abs(a[0] - h.x) - Math.abs(b[0] - h.x))[0], R = reachOf(st); if (near && st.guards.some(q => awake(q) && Math.abs(q.x - h.x) < R + 150)) return { act: 'hide', x: near[0], g }; }
    return Object.assign(out, { g, x: inSpot || h.x, needPebble: id === 1 && inSpot && g.kind === 'sentry' });
  }
  function moat(st, id) {
    const h = st.h[id]; if (st.koi) return { act: 'ride', x: h.x }; const go = { act: 'swim', x: KOI + (id ? 40 : -40) }, o = st.h[1 - id]; if (!h.swim) return go;
    if (o.bask <= 0 && go.x > o.x + S.leash - 60) { go.x = Math.max(h.x, ...SPOTS.filter(q => q[1] === 'pad' && q[0] < o.x + S.leash - 60).map(q => q[0])); go.wait = true; }   // (not farther ahead than the picture reaches: it waits under a lily pad)
    const v = Math.abs(go.x - h.x) > 20 ? S.swim : 0, soon = (T, R) => st.boats.some(b => { if (b.fool > 0) return false; for (let t = 0; t <= T; t += 0.15) { const bx = clamp(b.x + (b.pause > 0 ? 0 : b.face * b.v * t), b.a, b.b); if (Math.abs(h.x + v * t - bx) < S.beamHalf * R) return true; } return false; });
    if (soon(h.under ? 0.5 : 0.75, 1.2)) { go.duck = true; if (h.breath < 0.3) go.duck = false; } if (!h.under && !go.duck && h.breath < S.air - 0.4 && soon(2, 1)) go.x = h.x; return go;
  }
  function hall(st, id) {
    const h = st.h[id], out = { act: 'go', x: LAMP + (id ? 34 : -34) }; if (st.mon) { out.x = VX + 90 + (id ? 40 : 0); if (st.mon.t < 2) out.x = 7450 - (id ? 0 : 40); return out; }
    const v = Math.sign(out.x - h.x) * (Math.abs(out.x - h.x) > 14 ? 1 : 0), soon = T => st.party.some(p => { for (let t = 0; t <= T; t += 0.1) if (Math.abs(h.x + v * S.walk * t - p.x) < PR + 8 && lookOf(st, p, t) === 2) return true; return false; });
    if (soon(0.32)) return { act: 'pose', x: h.x }; for (const b of BOARDS) { const d = (b - h.x) * v; if (d > 20 && d < 66) { if (soon(1.15)) return { act: 'pose', x: h.x, why: 'board' }; if (d < 50) out.hop = true; out.board = true; } }
    const o = st.h[1 - id]; if (Math.abs(h.x - LAMP) < 60) { out.act = 'lamp'; if (Math.abs(o.x - LAMP) < 116) { out.act = 'monster'; out.hop = true; } } return out;
  }
  function tower(st, id) {
    const h = st.h[id], out = { act: 'go', x: PED + (id ? 52 : -52) }; for (const s of st.strings) { const d = s.x - h.x; if (d < -30 || d > 84) continue; const k = stringH(s, st.clock + Math.max(0, d) / S.walk), up = s.kind === 'high' || (s.kind === 'move' && k > 41); if (s.kind === 'move' && k > 27 && k <= 41 && d > 40) { out.x = Math.min(h.x, s.x - 46); return out; } if (up) { if (d < 52) out.duck = true; } else if (d > 24 && d < 58) out.hop = true; out.s = s; break; }
    if (Math.abs(h.x - out.x) < 40) out.act = 'lift'; return out;
  }
  function back(st, id) {
    const h = st.h[id], out = { act: 'run', x: 0 }; if (h.x < KITE + 170) return { act: 'wait', x: KITE + (id ? 34 : -34) };
    for (const q of st.back) { if (q.k === 'W') continue; const d = h.x - (q.k === 'G' ? q.x1 : q.x); if (d < -40) continue; if (d > 520) break; if (q.k === 'M') { if (q.dizzy || h.hits[q.i]) continue; if (!out.m) { out.m = q; out.md = d; } if (d > 58 && d < 100) { out.hop = true; } continue; } if (h.hits[q.i]) continue; if ('BAD'.includes(q.k)) { if (d < 86) { out.duck = true; } if (d < 200 && !out.next) out.next = q; } else { const lead = q.k === 'G' ? 12 : 34; if (d > (q.k === 'G' ? -14 : 24) && d < lead + 34) out.hop = true; if (d < 220 && !out.next) out.next = q; } }
    return out;
  }
  function plan(st, id) {
    if (id.id >= 0) id = id.id;                                       // (the test tools hand over the player)
    const h = st.h[id]; if (h.bask > 0 || st.state === 'cat' || st.fly) return { act: 'none', x: h.x }; if (st.state === 'run') return back(st, id);
    const z = zoneOf(h.x + 4); return z === 'garden' ? garden(st, id) : z === 'moat' ? moat(st, id) : z === 'hall' ? hall(st, id) : tower(st, id);
  }
  /* ---------- live drawing (the pictures are SNK's, sneak-art.js) ---------- */
  const bare = fn => Quill.bare(fn);   // (light, water and thin cords are painted as they are, without an ink line round them)
  const gb = (st, g) => ({ s: GS, face: g.face, walk: 'patrol go back chase basket'.includes(g.state) ? g.w : 0, lamp: g.nap ? 'off' : !g.basket && g.state !== 'dizzy', basket: g.basket, mood: g.nap ? 'sleep' : g.state === 'dizzy' ? 'dizzy' : g.state === 'chase' || g.sus > 0.5 ? 'angry' : g.sus > 0.05 || 'hear go look'.includes(g.state) ? 'hmm' : 'calm' });
  // a lantern's light along the ground: what they see is what you see
  function cone(st, g, y) { bare(() => {
    const R = reachOf(st), f = g.face, lx = g.x + f * 42, ly = y - 54, x1 = g.x + f * R, tone = g.sus > 0.5 || g.state === 'chase' ? 2 : g.sus > 0.05 ? 1 : 0, k = SNK.LIGHT[tone], fl = reduceMotion ? 1 : 0.95 + 0.05 * Math.sin(st.clock * 12 + g.n);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.globalAlpha *= fl; ctx.translate(lx, ly); ctx.scale(f * (R - 42) / 190, 1); blitSprite(SNK.ray(tone), 0, 0); ctx.restore();
    const lg = ctx.createLinearGradient(g.x, 0, x1, 0); lg.addColorStop(0, `rgba(${k},0)`); lg.addColorStop(0.24, `rgba(${k},0.42)`); lg.addColorStop(0.8, `rgba(${k},0.32)`); lg.addColorStop(1, `rgba(${k},0.1)`); ctx.fillStyle = lg; ctx.beginPath(); for (let q = 0; q <= 8; q++) { const x = g.x + (x1 - g.x) * q / 8; ctx.lineTo(x, G0(x) - 7); } for (let q = 8; q >= 0; q--) { const x = g.x + (x1 - g.x) * q / 8; ctx.lineTo(x, G0(x) + 20); } ctx.fill(); ctx.restore();
    ctx.strokeStyle = `rgba(${k},0.85)`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x1 - f * 4, G0(x1) - 8); ctx.quadraticCurveTo(x1 + f * 8, G0(x1) + 6, x1 - f * 4, G0(x1) + 21); ctx.stroke(); Lumen.lamp(g.x + f * R * 0.45, y - 40, R * 0.8, g.sus > 0.5 ? '#ff7a50' : '#ffdf9a', 0.55); Lumen.lamp(lx, ly, 80, '#ffd080', 0.6);
  }); }
  function mark(x, y, sus) { if (sus < 0.03) return; bare(() => { const r = 17; ctx.fillStyle = 'rgba(22,24,32,0.88)'; circle(x, y, r + 3); ctx.fill(); ctx.strokeStyle = sus > 0.6 ? '#ff5a4a' : '#ffc53d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r - 1, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, sus)); ctx.stroke(); }); text(sus > 0.6 ? '!' : '?', x, y + 1, 21, '#fff6e2', 'center'); }
  const eyes = (st, h, y) => bare(() => { const b = (st.clock * 0.6 + h.id * 0.7) % 2.6 < 0.12 ? 0.12 : 1, x = h.x + h.face * 4; for (const d of [-8, 8]) { ctx.fillStyle = '#241a20'; ctx.beginPath(); ctx.ellipse(x + d, y, 7.6, 8.6 * b, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#f4ecd6'; ctx.beginPath(); ctx.ellipse(x + d, y, 6.4, 7.4 * b, 0, 0, 6.3); ctx.fill(); if (b === 1) { ctx.fillStyle = '#14101f'; circle(x + d + h.face * 2, y + 0.6, 3.4); ctx.fill(); ctx.fillStyle = '#fff'; circle(x + d + h.face * 2 + 1, y - 1, 1.1); ctx.fill(); } } ctx.fillStyle = PCOL[h.id]; ctx.globalAlpha = 0.9; rr(x - 15, y - 14, 30, 4, 2); ctx.fill(); ctx.globalAlpha = 1; });
  // how a hero stands right now
  function look(st, h) {
    const t = st.clock, run = st.state === 'run', v = Math.abs(h.vx), thr = t - h.throwT, bop = t - h.bopT, id = h.id, f = h.face, o = { s: SC, face: f, vx: h.vx * (run ? 1 : 0.9), vy: h.air ? h.vy : 0, grounded: !h.air, tails: clamp(v / 320, 0.1, 1) };
    if (h.trip > 0) Object.assign(o, { mood: 'dizzy', rot: -f * Math.sin(clamp(h.trip * 2, 0, 1) * 3.1) * 0.9, dizzy: 0.5 }); else if (h.duck) Object.assign(o, { pose: 'crouch', squash: 0.72, mood: run ? 'fierce' : null }); else if (h.x > PED - 100 && st.state === 'go' && h.x > VX && G.players[id].input.act) Object.assign(o, { hands: [[f * 8, -20 - st.lift * 8], [f * 18, -20 - st.lift * 8]], mood: 'fierce', vx: 0, face: h.x < PED ? 1 : -1 }); else if (id === 0 && st.aim >= 0) Object.assign(o, { hands: [[f * 12, -20], [-f * 13, -26 - st.aim * 6]], mood: 'fierce' }); else if (thr < 0.25) Object.assign(o, { hands: [[-f * 8, -12], [f * 19, -26 + thr * 40]], mood: 'fierce' }); else if (bop < 0.3) Object.assign(o, { hands: [[f * 18, -30 + bop * 50], [f * 22, -28 + bop * 50]], mood: 'fierce' }); else if (run) o.mood = h.x < st.pack.x - 420 ? 'fierce' : 'scared'; else if (h.push && t - h.push < 0.15 && st.gate < 1) Object.assign(o, { pose: 'push', mood: 'fierce' }); else if (v > 20 && !h.air && !h.swim) o.pose = null;
    if (h.swim) Object.assign(o, { pose: 'swim', grounded: false, rot: h.under ? clamp(h.vy / 500, -0.4, 0.5) * f : 0, tails: 0.5, vx: h.vx }); return o;
  }
  // on the way back Bo has the golden scroll on their back
  function sling(st, h, y, o) { if (st.state !== 'run' && !(st.fly && st.fly.t <= 1)) return; const f = h.face, q = h.air ? 0 : Math.sin(st.clock * 15) * 0.05; ctx.save(); ctx.translate(h.x - f * 21, y - 44 * (o.squash || 1)); ctx.rotate(-f * (0.86 + q)); ctx.scale(0.8, 0.8); blitSprite(SNK.scroll(), 0, 0); ctx.restore(); Lumen.lamp(h.x - f * 21, y - 44, 70, '#ecc478', 0.5); }
  function person(st, h) {
    const y = h.y + 5; if (h.bask > 0) { const o = { s: SC, face: h.face, vx: 40, mood: 'dizzy', rot: Math.sin(st.clock * 9) * 0.1, bare: true }; if (!h.swim) shade(h.x, y); NJA.hero(h.id, h.x, y, o); ctx.save(); ctx.translate(h.x, y - 14); ctx.scale(1.2, 1.2); blitSprite(NJA.basketPic(), 0, 0); ctx.restore(); return; }
    if (!h.swim && !st.fly) shade(h.x, floorAt(h.x, st.state === 'run') + 6, h.air ? 0.6 : 1); const o = look(st, h); if (h.inv > 0 && st.state === 'go' && Math.floor(st.clock * 12) % 2) o.alpha = 0.5; if (h.hid && !h.swim) o.alpha = 0.3; if (h.id === 1) sling(st, h, y, o); NJA.hero(h.id, h.x, y, o); if (h.id === 1 && st.state === 'go' && !h.swim && st.clock - h.bopT > 0.3 && basketTarget(st, h)) blitSprite(NJA.basketPic(), h.x + h.face * 20, y - 58);
    Lumen.lamp(h.x, y - 26, 80, '#bfe0ff', 0.28);
  }
  const shade = (x, y, k = 1) => bare(() => { ctx.fillStyle = 'rgba(6,10,24,' + 0.36 * k + ')'; ctx.beginPath(); ctx.ellipse(x, y, 24 * k, 5 * k, 0, 0, 6.3); ctx.fill(); });
  // little z's over somebody who nods
  function snooze(x, y, f, t, col = '#d9ffd0') { for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3 + 3) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); text('z', x + f * 14 + 22 * u + Math.sin(t * 2 + i * 2) * 4, y - 100 - 46 * u, 15 + 10 * u, col, 'center'); ctx.globalAlpha = 1; } }
  // the hall's paper walls with everybody's shadows on them
  function sils(st) { if (st.zone !== 'hall' || st.state !== 'go' || st.fly) return; for (const h of st.h) if (h.x > P0 - 60 && h.x < P1 + 60 && h.bask <= 0) { const lit = st.party.some(p => lookOf(st, p) === 2 && Math.abs(h.x - p.x) < PR), still = Math.abs(h.vx) < 22 && !h.air, o = look(st, h), t = st.clock; delete o.alpha; if (lit && still) Object.assign(o, h.id ? { hands: [[-h.face * 14, -10], [h.face * 12, -44]], pose: null, rot: -0.06, tails: 0 } : { hands: [[-15, -24], [15, -24]], pose: 'crouch', squash: 0.86, tails: 0, face: 1 }); h.sil = NJA.sil('snk' + h.id, '#3d261c', (x, y) => NJA.hero(h.id, x, y, o)); } else h.sil = null; }
  function walls(st) {
    const n = 7, w = (P1 - P0) / n, y = HY + 8, t = st.clock, on = [0, 1, 2, 3, 4, 5, 6]; for (const i of on) { const x = P0 + i * w; if (!Cam.see(x + w / 2, HY - 100, 520)) continue; blitSprite(SNK.shoji(i), x, y); }
    bare(() => shadows(st, y, w, on, t));
    // the tea parties in front of them
    for (const p of st.party) if (Cam.see(p.x, HY, 300)) { const l = lookOf(st, p), nap = p.nap > 0 && !p.scared, away = p.away > 0 && !nap, y1 = HY + 18; NJA.guard(p.x - 56, y1 - 2, { s: GS, face: away ? -1 : 1, arms: l || p.scared ? null : 'cup', mood: nap ? 'sleep' : p.scared ? 'scared' : p.sus > 0.4 ? 'angry' : l || away ? 'hmm' : 'happy' }); NJA.guard(p.x + 58, y1 - 2, { s: GS, face: away ? 1 : -1, arms: l === 2 ? 'none' : p.scared ? null : 'cup', lamp: l === 2 ? 'up' : l === 1 ? true : false, mood: nap ? 'sleep' : p.scared ? 'scared' : p.sus > 0.4 ? 'angry' : l || away ? 'hmm' : 'happy' }); blitSprite(SNK.party(), p.x, y1 + 12); if (nap) for (const e of [-1, 1]) snooze(p.x + e * 57, y1 - 2, -e, t + e, '#4a2a1c'); if (!l && !away && !reduceMotion) bare(() => { for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3 + p.i * 0.2) % 1, X = p.x - 6 + i * 3, Y = HY - 46 - u * 40; ctx.strokeStyle = 'rgba(246,240,220,' + 0.55 * Math.sin(u * Math.PI) + ')'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X, Y + 12); ctx.bezierCurveTo(X + 6, Y + 6, X - 6, Y, X + Math.sin(t * 2 + i) * 4, Y - 8); ctx.stroke(); } }); mark(p.x, HY - 98, p.sus); Lumen.lamp(p.x, HY - 50, l === 2 ? 300 : 160, '#ffdf9a', l === 2 ? 0.8 : 0.4); }
    for (const x of [P0, P1]) Brush.beam(ctx, x, HY + 12, x, HY - 372, 18, '#5a3c2e', 3); Lumen.lamp(LAMP, HY - 40, 240, '#ffe2a0', 0.6);
  }
  // whoever stands behind the paper, and the light the tea guards throw on it
  function shadows(st, y, w, on, t) {
    ctx.save(); ctx.beginPath(); for (const i of on) ctx.rect(P0 + i * w + 6, y - 350, w - 12, 344); ctx.clip();
    for (const p of st.party) { const l = lookOf(st, p); p.glow = clamp((p.glow || 0) + (l === 2 ? 0.14 : l === 1 ? 0.03 : -0.08), 0, 1); if (p.glow > 0.02) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(p.x, HY - 70, 30, p.x, HY - 70, PR * 1.1); const c = p.sus > 0.3 ? '255,120,70' : '255,236,170'; g.addColorStop(0, `rgba(${c},${0.6 * p.glow})`); g.addColorStop(0.7, `rgba(${c},${0.32 * p.glow})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(p.x - PR * 1.1, y - 350, PR * 2.2, 350); ctx.globalCompositeOperation = 'source-over'; } }
    const m = st.mon, near = x => 1 + 0.42 * Math.max(0, 1 - Math.abs(x - LAMP) / 260);
    if (m && m.t < 2.6) { const u = K.smooth(m.t / 0.5) * K.smooth((2.6 - m.t) / 0.4), s = 3.1 * u, x = LAMP - 50, yy = y + 4; ctx.fillStyle = 'rgba(61,38,28,0.9)'; ctx.save(); ctx.translate(x, yy); ctx.scale(s, s); for (const [id, py] of [[1, 0], [0, -34]]) { const q = st.h[id].sil; if (q) ctx.drawImage(q, 0, 0, q.width, q.height, -110, py - 170, 220, 200); } const w2 = Math.sin(t * 9) * 3; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 12, -34); ctx.quadraticCurveTo(k * 40, -52 + w2, k * 42, -70 + w2); for (let i = 0; i < 4; i++) { ctx.lineTo(k * (38 + i * 5), -84 + w2 + i * 3); ctx.lineTo(k * (40 + i * 5), -70 + w2 + i * 3); } ctx.quadraticCurveTo(k * 44, -40, k * 12, -22); ctx.fill(); ctx.beginPath(); ctx.moveTo(k * 5, -76); ctx.quadraticCurveTo(k * 18, -86, k * 16, -100); ctx.quadraticCurveTo(k * 8, -90, k * 1, -82); ctx.fill(); } ctx.fillStyle = '#ffe9a8'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 3, -62); ctx.lineTo(k * 11, -66); ctx.lineTo(k * 9, -58); ctx.fill(); } ctx.beginPath(); for (let i = 0; i < 7; i++) { ctx.lineTo(-10 + i * 3.3, -51 + (i & 1 ? 5 : 0)); } for (let i = 6; i >= 0; i--) ctx.lineTo(-10 + i * 3.3, -42 + (i & 1 ? -4 : 0)); ctx.fill(); ctx.restore(); }
    else for (const h of st.h) if (h.sil) { const k = near(h.x), q = h.sil; ctx.globalAlpha = 0.86; ctx.drawImage(q, 0, 0, q.width, q.height, h.x - 110 * k, h.y + 6 - 170 * k, 220 * k, 200 * k); ctx.globalAlpha = 1; }
    for (const q of st.peb) { ctx.fillStyle = '#3d261c'; circle(q.x || q.x0, q.y || q.y0, 7); ctx.fill(); } ctx.restore();
  }
  // at the end the kite flies into the moon: it swells and comes down to meet them, the castle sinks away
  // (it always hides the moon of the sky picture)
  const moonPic = () => artSprite('snmoon', 460, 460, 230, 230, NJA.own(c => { c.save(); c.beginPath(); c.arc(0, 0, 150, 0, TAU); c.clip(); QB.orb(c, 0, 0, 150, '#ece6c8', true); c.restore(); }), 1.4);
  function bigMoon(u) { const r = 52 + 186 * u, k = r / 150; ctx.save(); ctx.globalAlpha = Math.min(1, u * 8); ctx.translate(SNK.MOONAT[0] - 160 * u, SNK.MOONAT[1] + 92 * u); { const g = ctx.createRadialGradient(0, 0, r * 0.96, 0, 0, r * 1.7); g.addColorStop(0, 'rgba(222,226,200,0.34)'); g.addColorStop(1, 'rgba(222,226,200,0)'); Quill.bare(() => { ctx.fillStyle = g; ctx.fillRect(-r * 1.7, -r * 1.7, r * 3.4, r * 3.4); }); } ctx.scale(k, k); blitSprite(moonPic(), 0, 0); ctx.restore(); }
  const whole = b => b.sky !== Quill.none && b.layers.every(q => q.cv !== Quill.none);
  // which place lies behind. The rooms stand where they stand: the hall begins at its corner post (HX), the tower at the paper wall
  // (VX), so there the pictures meet. Out of doors one country sinks and the other rises (st.view: now, next, how far the change
  // has come), never before the next one is painted
  function turn(st, dt) {
    const name = PLACES[st.zone === 'garden' ? 'garden' : 'moat'].scene, w = st.view || (st.view = { now: name, next: null, u: 0, ok: false });
    if (name !== (w.next || w.now)) { if (w.next && w.u > 0.5) w.now = w.next; w.next = name === w.now ? null : name; w.u = 0; w.ok = false; }
    if (w.next && (w.ok || !Painters.on)) { w.u += dt * 0.9; if (w.u >= 1) { w.now = w.next; w.next = null; w.u = 0; } }
  }
  function backdrop(st) {
    const V = Cam.view(), w = st.view || (turn(st, 0), st.view), k = W / V.w, a = clamp((HX + 6 - V.x) * k, 0, W), b = clamp((VX + 4 - V.x) * k, 0, W), half = w.next ? K.smooth(w.u < 0.5 ? w.u * 2 : 2 - w.u * 2) : 0; G.camX = V.x; if (w.next && !w.ok) w.ok = whole(Backdrop.get(w.next));
    for (const [name, x0, x1] of [[w.next && w.u >= 0.5 ? w.next : w.now, 0, a], [PLACES.hall.scene, a, b], [PLACES.tower.scene, b, W]]) { if (x1 - x0 < 0.5) continue; const part = x1 - x0 < W; if (part) { ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, x1 - x0, H); ctx.clip(); } country(st, name, V, half); if (part) ctx.restore(); }
  }
  // one place, all over the picture
  const OUT = { njaGarden: 1, njaMoat: 1 };
  function country(st, name, V, half) {
    const t = reduceMotion ? 0 : G.clock, b = Backdrop.get(name), out = OUT[name], rise = st.fly ? K.smooth((st.fly.t - 0.9) / 3.2) : 0, mx = dark(st);
    if (!whole(b)) bare(() => { ctx.fillStyle = out ? '#1c2a3a' : '#2a1e1a'; ctx.fillRect(0, 0, W, H); });
    ctx.drawImage(b.sky, 0, 0, W, H); if (rise > 0) bigMoon(rise);
    for (const q of b.clouds) ctx.drawImage(q.cv, ((q.x - V.x * q.par - t * (q.v || 4)) % 1300 + 1300) % 1300 - 200, q.y - q.h * 0.9 + rise * 200, q.w, q.h);
    if (mx > 0.01 && !rise && out && b.clouds[0]) { const q = b.clouds[0]; ctx.globalAlpha = Math.min(1, mx * 1.3); ctx.drawImage(q.cv, SNK.MOONAT[0] - 190 + (1 - mx) * 240, 58, 380, 150); ctx.globalAlpha = 1; }   // (a cloud over the moon: everybody sees half as far)
    const fy = clamp((HY - 20 - V.y) * (H / V.h) - 340, -60, 170);
    b.layers.forEach((q, k) => {
      const lw = q.w, s = 1.1 + q.L.par * 0.3, Y = H - H * s + fy * q.L.par * 1.3 + rise * (160 + q.L.par * 1500) + 16 + (out ? half * 480 : 0), X0 = -(((V.x * q.L.par) % lw) + lw) % lw * s; if (Y > H) return;
      for (let x = X0; x < W; x += lw * s) if (x + lw * s > 0) ctx.drawImage(q.cv, x, Y, lw * s + 0.6, H * s);
      if (b.S.live) { ctx.save(); b.S.live(t, k, (x, y) => { let X = X0 + (((x % lw) + lw) % lw) * s; if (X > W + 160) X -= lw * s; return { x: X, y: Y + y * s, s, on: X > -160 && X < W + 160 }; }); ctx.restore(); }
    });
    if (st.alarm && !st.fly) bare(() => { // the castle wakes: lamps sweep the sky from the walls, and the sky glows, never behind the two
      const p = 0.5 + 0.5 * Math.sin(st.alarm * 6); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { if (!out) break; const x = 120 + i * 250, a = -1.57 + Math.sin(st.alarm * 1.4 + i * 1.7) * 0.5, g = ctx.createLinearGradient(x, 470, x + Math.cos(a) * 560, 470 + Math.sin(a) * 560); g.addColorStop(0, 'rgba(240,206,138,0.3)'); g.addColorStop(1, 'rgba(240,206,138,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x + Math.cos(a - 0.09) * 620, 470 + Math.sin(a - 0.09) * 620); ctx.lineTo(x + Math.cos(a + 0.09) * 620, 470 + Math.sin(a + 0.09) * 620); ctx.fill(); }
      const g = ctx.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, 'rgba(214,74,40,' + (out ? 0.2 + 0.12 * p : 0.08 + 0.06 * p) + ')'); g.addColorStop(1, 'rgba(214,74,40,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 260); ctx.restore();
    });
  }
  function draw(st) {
    const V = Cam.view(), t = st.clock, see = (x, m = 160) => x > V.x - m && x < V.x + V.w + m, run = st.state === 'run' || st.state === 'fly', talk = [];
    for (let n = Math.max(0, Math.floor((V.x - 1) / SNK.PW)); n * SNK.PW - 1 < V.x + V.w; n++) blitSprite(SNK.piece(n), n * SNK.PW, SNK.TOP);
    if (see(4200, 1100)) bridge(st, V, t);
    // lantern flags: the places you come back to (beside the hay or the bamboo, not behind it)
    for (const at of FLAGS) if (at > 950 && see(at, 300) && (at < MA || at > HX)) { const x = at - (SPOTS.some(q => q[0] === at) ? 116 : 0), y = floorAt(x), on = st.cp >= at; blitSprite(SNK.flag(), x, y); NJA.lamp(x + 8, y - 99, 26, on ? '#e9b765' : '#8d9a98', on ? 1 : 0, Math.sin(t * 2 + x) * 0.08); }
    if (see(KITE, 260) && !st.fly) { const y = G0(KITE); blitSprite(SNK.trestle(), KITE, y); NJA.kite(KITE, y - 150, 150, Math.sin(t * 1.3) * 0.05, t); kiteBar(KITE, y - 150, 0); }
    if (see(GATE, 260)) gate(st, t); if (see(VX, 300)) door(st, t);
    if (st.alarm) for (const x of [1500, 2000, 2500, 3000]) if (see(x)) { blitSprite(SNK.pole(), x, G0(x)); NJA.lamp(x + 22, G0(x) - 243, 40, '#d9553a', 1, Math.sin(t * 5 + x) * 0.2); }
    for (const [x, k] of SPOTS) if (k === 'bamboo' && see(x)) blitSprite(SNK.bambooB(x % 3), x, G0(x) + 4);
    if (see(PED, 460)) treasure(st, t);
    if (run) for (const q of st.back) if (see(q.x, 420)) thing(st, q, t);
    if (!run) for (const s of st.strings) if (see(s.x)) string(st, s, t);
    for (const q of st.coins) { if (q.got || (q.back && !run) || !see(q.x, 20)) continue; const y = q.y + (reduceMotion ? 0 : Math.sin(t * 3 + q.x * 0.03) * 3); NJA.koban(q.x, y, 11, t * 2.4 + q.x * 0.01); }
    for (const g of st.guards) if (see(g.x, 300)) { const y = G0(g.x) + 5; if (g.trip) { const u = clamp((t - g.trip) / 0.5, 0, 1); NJA.guard(g.x, y - Math.sin(u * 3.1) * 30, { s: GS, basket: true, rot: u * 1.4, face: g.face }); continue; } if (!g.basket && g.state !== 'dizzy') { ctx.globalAlpha = g.fool > 0 ? 0.35 : 1; cone(st, g, y - 5); ctx.globalAlpha = 1; } NJA.guard(g.x, y, gb(st, g)); mark(g.x, y - 112, g.sus); if (g.nap) snooze(g.x, y, g.face, t); if (g.fool > 0) text('la la la', g.x, y - 112 + Math.sin(t * 5) * 3, 16, '#d9ffd0', 'center'); if (g.basket && !run) { const u = (t * 0.6 + g.n * 0.3) % 5; if (u < 1.4 && !talk.some(q => Math.abs(q[1] - g.x) < 190)) { talk.push([['Who put out the moon?', 'Hello?', 'Is it bedtime?', 'So dark...'][(Math.floor((t * 0.6 + g.n * 0.3) / 5) + g.n) % 4], g.x, y - 118, Math.min(1, u * 4, (1.4 - u) * 4)]); } } }
    if (run) for (const [x, k] of SPOTS) if (see(x) && k !== 'pad') { if (k === 'bamboo') blitSprite(SNK.bambooF(x % 3), x, G0(x) + 9); else blitSprite(k === 'hay' ? SNK.hay() : SNK.barrel(), x, G0(x) + 2); }
    if (see(LAMP)) blitSprite(SNK.lampF(), LAMP, HY - 2);
    const hallN = st.zone === 'hall' && st.state === 'go'; if (st.koi) koiDraw(st); if (st.pack) pack(st, t);
    if (st.fly) flight(st, t); else for (const h of [...st.h].sort((a, b) => (a.id === 1 ? -1 : 1))) if (!(hallN && h.x > P0 && h.x < P1 && h.bask <= 0)) person(st, h);
    if (!run) for (const [x, k] of SPOTS) if (see(x) && k !== 'pad') { const y = G0(x) + 9, inn = st.h.filter(h => h.hid && h.hidX === x); if (inn.length) { ctx.globalAlpha = 0.93; } if (k === 'bamboo') blitSprite(SNK.bambooF(x % 3), x, y); else blitSprite(k === 'hay' ? SNK.hay() : SNK.barrel(), x, y); ctx.globalAlpha = 1; for (const h of inn) eyes(st, h, h.y - (h.duck ? 20 : 34)); }
    for (const [w, x, y, a] of talk) { ctx.globalAlpha = a; text(w, x, y, 17, '#ffe9b8', 'center'); ctx.globalAlpha = 1; }
    if (st.state === 'go' && see((P0 + P1) / 2, 1100)) walls(st);
    water(st, V, t);
    if (st.aim >= 0 && st.state === 'go') { const h = st.h[0], x1 = aimX(st, h), y1 = floorAt(x1) - 4, x0 = h.x + h.face * 10, y0 = h.y - 34; bare(() => { for (const [d, q] of [[1.6, 'rgba(18,20,28,0.7)'], [0, '#f4ecd6']]) { ctx.fillStyle = q; for (let i = 1; i < 14; i++) { const u = i / 14; circle(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 110, 3.4 - u + d); ctx.fill(); } } for (const [w, q] of [[6, 'rgba(18,20,28,0.6)'], [3, '#e6b84e']]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x1, y1 + 4, 22, 7, 0, 0, 6.3); ctx.stroke(); } }); }
    for (const q of st.peb) { const u = clamp(q.t / q.T, 0, 1); q.x = q.x0 + (q.x1 - q.x0) * u; q.y = q.y0 + (q.y1 - q.y0) * u - Math.sin(u * Math.PI) * (q.hit ? 26 : 110); bare(() => { ctx.fillStyle = '#23252b'; circle(q.x, q.y, 6.6); ctx.fill(); ctx.fillStyle = '#a7a89c'; circle(q.x + 0.4, q.y - 0.4, 4.8); ctx.fill(); ctx.fillStyle = '#dedcc8'; circle(q.x + 1.6, q.y - 1.8, 1.8); ctx.fill(); }); }
    bare(() => { for (const r of st.ring) { ctx.strokeStyle = 'rgba(246,232,190,' + (1 - r.t / 0.8) * 0.75 + ')'; ctx.lineWidth = 3.4; for (const k of [0, 0.25]) { const q = 16 + (r.t + k * 0.3) * r.r; ctx.beginPath(); ctx.ellipse(r.x, r.y, q, q * 0.42, 0, Math.PI, TAU); ctx.stroke(); } } });
    if (st.fly) for (const [i, [a, dx, dy, r, col]] of [[2.4, -330, 40, 120, '#d9713e'], [2.9, 300, -30, 140, '#e6b84e'], [3.5, -180, -100, 120, '#8fb4c4'], [4, 390, 80, 130, '#c9707a'], [4.6, -400, -60, 140, '#a8b878'], [5, 120, -130, 120, '#e6b84e']].entries()) NJA.firework((st.fly.t - a) / 1.7, MOON[0] + dx, MOON[1] + dy, r, col, i + 3);
  }
  const kiteBar = (x, y) => { for (const k of [-1, 1]) NJA.cord(x + k * 60, y + 30, x + k * 40, y + 74, 0, 1.6); Brush.beam(ctx, x - 50, y + 74, x + 50, y + 74, 5, '#a98250', 2); };
  function flight(st, t) { const f = st.fly; NJA.kite(f.x, f.y, 150, (f.rot || 0) * (f.t > 0.7 ? 1 : 0), t); kiteBar(f.x, f.y, 0); for (const h of st.h) { if (f.t > 0.6) NJA.hero(h.id, h.x, h.y, { s: SC, face: 1, pose: 'hang', grounded: false, mood: 'happy', tails: 1, vx: 0, hands: [[-7, -29], [7, -29]], rot: Math.sin(t * 2.6 + h.id) * 0.14 }); else person(st, h); } if (f.t > 1) { ctx.save(); ctx.translate(f.x + Math.sin(t * 2.2) * 6, f.y + 164); for (const k of [-1, 1]) NJA.cord(k * 26, 0, 0, -88, 0, 1.6); ctx.rotate(Math.sin(t * 2.2) * 0.12); blitSprite(SNK.scroll(), 0, 0); ctx.restore(); Lumen.lamp(f.x, f.y + 164, 130, '#ffe08a', 0.8); } }
  function pack(st, t) { const pk = st.pack, n = 7; for (let i = n - 1; i >= 0; i--) { const cap = i === 1, x = pk.x + i * 44 + Math.sin(t * 3 + i * 2) * 8, y = floorAt(x, true), gapAt = st.back.find(q => q.k === 'G' && x > q.x - 50 && x < q.x1 + 50), up = gapAt ? Math.sin(clamp((gapAt.x1 + 50 - x) / (gapAt.x1 - gapAt.x + 100), 0, 1) * Math.PI) * 74 : 0; if (x > END + 90) continue; NJA.guard(x, y + 5 - up, { s: cap ? GS * 1.25 : GS, captain: cap, face: st.fly ? -1 : -1, walk: st.fly ? 0 : t * 17 + i * 1.3, mood: 'angry', lamp: i % 2 === 0, arms: st.fly ? 'up' : i % 2 ? 'wide' : null }); } if (st.state === 'run' && Math.random() < 0.3) FX.dust(pk.x, floorAt(pk.x, true), 1, 1); Lumen.lamp(pk.x + 60, floorAt(pk.x, true) - 60, 260, '#ff9a5a', 0.9); }
  function gate(st, t) {
    const q = st.back.find(q => q.k === 'D'), x = GATE, y = G0(x), up = st.state === 'go' || st.state === 'cat' ? K.smooth(st.gate) : 1 - K.smooth(q.drop || 0) * 0.7, h = 176;
    ctx.save(); ctx.beginPath(); ctx.rect(x - 60, y - h - 6, 120, h + 16); ctx.clip(); blitSprite(SNK.grate(), x, y - 2 - up * 150); ctx.restore(); blitSprite(SNK.gateF(), x, y);
  }
  function door(st, t) {
    const x = VX, m = st.mon, y = HY + 6, hole = m && m.wall; blitSprite(SNK.part(!!hole || st.alarm && st.back.find(q => q.k === 'W' && q.x === VX).off), x, y);
    if (st.state === 'go' && (!m || m.t < 3.4)) for (const d of st.doors) if (d.x < VX + 420) NJA.guard(d.x, HY + 5, { s: GS, face: m ? 1 : -1, mood: !m ? 'calm' : m.t < 0.9 ? 'scared' : 'scared', arms: m ? 'up' : null, walk: m && m.t > 0.9 ? t * 20 : 0 });
  }
  function treasure(st, t) {
    blitSprite(SNK.shelf(), GONG + 14, HY + 2); const hit = clamp(1 - (t - (st.gongT || -9)) / 1.6, 0, 1), sh = hit * Math.sin(t * 60) * 4; for (const d of [-30, 30]) NJA.cord(GONG + 14 + d, HY - 164, GONG + 14 + d * 0.8 + sh, HY - 146, 0, 3.4); ctx.save(); ctx.translate(GONG + 14 + sh, HY - 102); ctx.scale(1 + hit * 0.04 * Math.sin(t * 50), 1); blitSprite(SNK.gong(), 0, 0); ctx.restore();
    const c = st.cat, ct = c ? c.t : 0, cx = GONG + 100 - K.smooth((ct - 0.7) / 1) * 62; NJA.cat(cx, HY - 208, 1.5, { face: -1, sit: ct < 0.7 || ct > 1.75, walk: t * 9, paw: ct > 1.9 ? K.smooth((ct - 1.9) / 0.4) : 0 }); if (ct > 2.1 && ct < 3.2) { const a = K.smooth((ct - 2.1) / 0.3) * 1.3, X = GONG - 44 + Math.sin(a) * 60, Y = HY - 190 + Math.cos(a) * 60; Brush.beam(ctx, GONG - 44, HY - 190, X, Y, 6, '#7a5a3e', 2); bare(() => { for (const [r, q] of [[12, '#241a20'], [10, '#a8432f'], [4, '#c96a4a']]) { ctx.fillStyle = q; circle(X + (r === 4 ? 3 : 0), Y - (r === 4 ? 3 : 0), r); ctx.fill(); } }); }
    blitSprite(SNK.ped(), PED, HY + 4); if (st.state === 'go' || st.state === 'cat') { const up = st.cat ? Math.min(1, st.cat.t * 2) : 0, y = HY - 82 - st.lift * 22 - up * 26; Lumen.lamp(PED, y, 210, '#ffe08a', 0.7); bare(() => { NJA.glow(ctx, PED, y, 76, '#e9c46f', 0.5); ctx.lineCap = 'round'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = t * 0.25 + i * TAU / 12, r = i & 1 ? 62 : 74; ctx.strokeStyle = 'rgba(244,220,150,' + (0.34 + 0.16 * Math.sin(t * 2 + i * 2)) + ')'; ctx.beginPath(); ctx.moveTo(PED + Math.cos(a) * 52, y + Math.sin(a) * 36); ctx.lineTo(PED + Math.cos(a) * r, y + Math.sin(a) * r * 0.72); ctx.stroke(); } }); ctx.save(); ctx.translate(PED, y); ctx.rotate(st.lifters === 1 ? Math.sin(t * 20) * 0.1 : 0); blitSprite(SNK.scroll(), 0, 0); ctx.restore(); if (st.lift > 0 && st.state === 'go') bare(() => { ctx.strokeStyle = 'rgba(20,20,28,0.8)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(PED, y - 50, 17, 0, 6.3); ctx.stroke(); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(PED, y - 50, 17, -1.57, -1.57 + TAU * st.lift); ctx.stroke(); }); }
  }
  // a red cord between two short posts, with three little bells
  const bells = () => artSprite('snbell', 18, 22, 9, 4, NJA.own(c => { const S = Quill.path(g => { g.moveTo(-6.4, 11); g.quadraticCurveTo(-5, 9, -5, 5); g.quadraticCurveTo(-4.6, -1, 0, -1); g.quadraticCurveTo(4.6, -1, 5, 5); g.quadraticCurveTo(5, 9, 6.4, 11); g.closePath(); }); Quill.form(c, S, '#c9a050', { w: 1.1 }); QB.ball(c, 0, 12.6, 2, '#7a5a24', 2); }), 3), stake = () => artSprite('snstake', 24, 92, 12, 82, NJA.own(c => { QB.beam(c, 0, 3, 0, -74, 8, '#7d2f27', 3); Quill.form(c, Quill.path(g => g.rect(-5.4, -78, 10.8, 6)), '#b98d42', { w: 1 }); }), 2);
  function string(st, s, t) {
    const y = HY - stringH(s, t), q = clamp(1 - (t - s.ring) / 0.7, 0, 1), dy = q * Math.sin(t * 50) * 5; for (const d of [-34, 34]) blitSprite(stake(), s.x + d, HY - 2 + d * 0.1);
    NJA.cord(s.x - 34, y - 3, s.x + 34, y + 3, dy * 2 + 6, 2.8, q ? '#f0dcae' : '#c4482f'); for (const d of [-20, 0, 20]) { ctx.save(); ctx.translate(s.x + d, y + 3 + (d ? 0 : 1) + dy * 0.6); ctx.rotate(dy * 0.08); blitSprite(bells(), 0, 0); ctx.restore(); } Lumen.lamp(s.x, y, 60, '#ff9a6a', 0.3);
  }
  function thing(st, q, t) {
    const y = floorAt(q.x, true), sh = t - (q.shake || -9) < 0.4 ? Math.sin(t * 60) * 4 : 0; ctx.save(); ctx.translate(q.x + sh, y + 5);
    if (q.k === 'C') blitSprite(SNK.chest(), 0, 0); else if (q.k === 'T') { ctx.translate(0, 0); ctx.scale(0.86, 0.86); blitSprite(SNK.party(), 0, 0); } else if (q.k === 'R') blitSprite(SNK.stone(), 0, 0);
    else if (q.k === 'L') { const u = clamp((st.h[0].x < q.x + 620 || st.h[1].x < q.x + 620 ? (q.fall = (q.fall || t)) && (t - q.fall) / 0.55 : 0), 0, 1); if (u < 1) { ctx.save(); ctx.translate(74, 0); ctx.rotate(-1.5 * u * u); blitSprite(SNK.stalk(), 0, 0); ctx.restore(); } else { if (!q.down) { q.down = true; FX.dust(q.x, y, 0, 12); FX.leaves(q.x, y - 30, 14); fxShake(0.12); Sfx.play('sneakBamboo'); } blitSprite(SNK.log(), 0, 0); } }
    else if (q.k === 'B') blitSprite(SNK.banner(q.x < HX), 0, -152);
    else if (q.k === 'A') blitSprite(SNK.lean(), -118, 0);
    else if (q.k === 'M') { const d = q.dizzy ? Math.min(1, q.dizzy / 0.4) : 0; if (q.basket) NJA.guard(0, 0, { s: GS, face: 1, basket: true, walk: t * 5 }); else NJA.guard(d * -30, -Math.sin(d * 3.1) * 26, { s: GS, face: 1, arms: q.dizzy ? null : 'wide', mood: q.dizzy ? 'dizzy' : 'angry', rot: -d * 1.35 }); }
    ctx.restore();
    if (q.k === 'W' && q.x !== VX) { const key = q.off ? (q.two ? 2 : 1) : 0; blitSprite(SNK.paper(key), q.x, HY + 6); }
  }
  function bridge(st, V, t) {
    const run = st.state === 'run' || st.state === 'fly', gaps = st.back.filter(q => q.k === 'G'), x0 = Math.max(MA - 10, V.x - 30), x1 = Math.min(HX + 6, V.x + V.w + 30), far = x => BR(x) - 6;
    bare(() => { ctx.lineCap = 'round'; const rail = (dy, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let x = x0; x <= x1 + 14; x += 14) { const y = far(x) + dy; if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }; for (const d of [-46, -24]) { rail(d, d < -30 ? 8 : 5.6, '#2c1a1a'); rail(d, d < -30 ? 5 : 3, '#8f3d2e'); rail(d - 1.4, 1.1, 'rgba(240,190,150,0.6)'); } });
    for (let i = Math.floor(x0 / 34); i * 34 < x1; i++) { const x = i * 34, y = BR(x + 17), g = gaps.find(q => x + 17 > q.x && x + 17 < q.x1), a = Math.atan2(BR(x + 34) - BR(x), 34); if (g) { const front = Math.min(st.h[0].x, st.h[1].x); if (run) { if (!g.fall && front < g.x1 + 520) { g.fall = t; Sfx.play('sneakPlank'); fxShake(0.15); } if (g.fall) { const u = t - g.fall - (g.x1 - x) / 260; if (u > 0) { if (u < 1) { ctx.save(); ctx.translate(x + 17, y + 700 * u * u); ctx.rotate(a + u * 3); blitSprite(SNK.plank((i % 3 + 3) % 3), 0, 0); ctx.restore(); if (y + 700 * u * u > WY && !g['s' + i]) { g['s' + i] = 1; FX.splash(x + 17, WY, 0.8); } } continue; } } } } ctx.save(); ctx.translate(x + 17, y); ctx.rotate(a); blitSprite(SNK.plank((i % 3 + 3) % 3), 0, 0); ctx.restore(); }
    for (let i = Math.floor(x0 / 124); i * 124 < x1; i++) { const x = i * 124 + 20; if (x < MA || x > HX) continue; const y = BR(x); blitSprite(SNK.bollard(), x, y); if (i % 2 === 0) NJA.lamp(x + 26, y - 50, 24, st.alarm ? '#d9553a' : '#e0a04a', 1, Math.sin(t * 2 + i) * 0.1); }
    if (st.koiUp && t - st.koiUp.t < 0.8) { const u = (t - st.koiUp.t) / 0.8; ctx.save(); ctx.translate(st.koiUp.x - 20, WY + 40 - Math.sin(u * 3.14) * 110); ctx.rotate(-1.4 + u * 2.4); ctx.scale(-0.8, 0.8); blitSprite(SNK.koi(), 0, 0); ctx.restore(); }
  }
  const koiDraw = st => { const k = st.koi; if (k.y > BED + 60) return; ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.rot || 0); blitSprite(SNK.koi(), 0, 0); ctx.restore(); };
  function water(st, V, t) {
    const a = MA + 4, b = MB + 8; if (V.x + V.w < a || V.x > b || V.y + V.h < WY - 30) return; const x0 = Math.max(a, V.x - 20), x1 = Math.min(b, V.x + V.w + 20), s = x => WY + Math.sin(x * 0.022 + t * 1.8) * 3 + Math.sin(x * 0.053 - t * 1.3) * 1.8, run = st.state !== 'go';
    if (!st.koi && KOI > V.x - 200 && KOI < V.x + V.w + 200) { ctx.save(); ctx.translate(KOI, WY + 150 + Math.sin(t * 1.4) * 5); ctx.rotate(Math.sin(t * 1.1) * 0.04); blitSprite(SNK.koi(), 0, 0); ctx.restore(); text('z', KOI + 74 + Math.sin(t) * 5, WY + 96 - (t * 12) % 22, 20, '#dff4ff', 'center'); }
    // the light under the boats
    if (!run) for (const q of st.boats) if (q.x > V.x - 260 && q.x < V.x + V.w + 260) { const R = S.beamHalf * softer(st), k = q.sus > 0.4 ? '255,120,80' : '255,240,180', g = ctx.createLinearGradient(0, WY, 0, WY + S.beamDeep + 24); g.addColorStop(0, `rgba(${k},0.62)`); g.addColorStop(0.8, `rgba(${k},0.26)`); g.addColorStop(1, `rgba(${k},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(q.x - R * 0.7, WY); ctx.lineTo(q.x + R * 0.7, WY); ctx.lineTo(q.x + R, WY + S.beamDeep); ctx.quadraticCurveTo(q.x, WY + S.beamDeep + 30, q.x - R, WY + S.beamDeep); ctx.fill(); ctx.restore(); ctx.strokeStyle = `rgba(${k},0.75)`; ctx.lineWidth = 2.4; ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.moveTo(q.x - R, WY + S.beamDeep); ctx.quadraticCurveTo(q.x, WY + S.beamDeep + 14, q.x + R, WY + S.beamDeep); ctx.stroke(); ctx.setLineDash([]); Lumen.lamp(q.x, WY + 60, 190, q.sus > 0.4 ? '#ff7a50' : '#ffe6a0', 0.9); }
    ctx.beginPath(); ctx.moveTo(x0, 1400); for (let x = x0; x <= x1 + 12; x += 12) ctx.lineTo(Math.min(x, x1), s(x)); ctx.lineTo(x1, 1400); ctx.closePath(); const g = ctx.createLinearGradient(0, WY, 0, BED); g.addColorStop(0, 'rgba(90,190,200,0.24)'); g.addColorStop(0.4, 'rgba(24,96,134,0.14)'); g.addColorStop(1, 'rgba(8,40,80,0.26)'); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(a, WY, b - a, 400); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; for (let i = Math.floor(x0 / 150); i * 150 < x1; i++) { const x = i * 150 + Math.sin(t * 0.4 + i) * 24, q = 0.1 + 0.05 * Math.sin(t * 0.9 + i * 2); const lg = ctx.createLinearGradient(0, WY, 0, BED); lg.addColorStop(0, 'rgba(190,240,230,' + q * 2 + ')'); lg.addColorStop(1, 'rgba(190,240,230,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x, WY); ctx.lineTo(x + 44, WY); ctx.lineTo(x - 40, BED); ctx.lineTo(x - 120, BED); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = 'rgba(224,250,244,0.85)'; ctx.lineWidth = 2.6; ctx.beginPath(); for (let x = x0; x <= x1 + 12; x += 12) ctx.lineTo(Math.min(x, x1), s(x)); ctx.stroke(); Lumen.warp(x0, WY + 6, x1 - x0, 230, 0.7, 'water');
    for (let i = 0; i < 9; i++) { const u = (t * 0.03 * (1 + i % 3) + i * 0.137) % 1, x = MA + 60 + u * (GRILLE - MA - 120), y = WY + 60 + (i * 47) % 150, f = Math.sin(t * 6 + i); if (x < V.x - 40 || x > V.x + V.w + 40) continue; ctx.fillStyle = i % 3 ? '#ff9a5a' : '#ffe8d0'; ctx.beginPath(); ctx.ellipse(x, y, 12, 5, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x - 20, y - 6 + f * 2); ctx.lineTo(x - 18, y + 6 + f * 2); ctx.fill(); }
    for (const [x, k] of SPOTS) if (k === 'pad' && x > V.x - 120 && x < V.x + V.w + 120) { blitSprite(SNK.pad(), x, s(x) + 2); for (const h of st.h) if (h.hid === 'pad' && h.hidX === x) eyes(st, h, h.y - 32); }
    if (!run) for (const h of st.h) if (h.swim && h.bask <= 0 && !(st.koi && st.koi.t > 0)) { if (!h.under) { ctx.strokeStyle = '#5a7a34'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(h.x + h.face * 10, h.y - 22); ctx.lineTo(h.x + h.face * 16, WY - 20); ctx.stroke(); ctx.strokeStyle = '#a8d06a'; ctx.lineWidth = 2.6; ctx.stroke(); } else bare(() => { // the breath that is left: five bubbles over the head
      const u = h.breath / S.air * 5, low = u < 1.6; for (let i = 0; i < 5; i++) { const x = h.x + (i - 2) * 9, y = h.y - 72 - (i & 1) * 3, r = clamp(u - i, 0, 1), a = low && !reduceMotion ? 0.7 + 0.3 * Math.sin(st.clock * 14) : 1; ctx.strokeStyle = 'rgba(12,30,42,0.7)'; ctx.lineWidth = 1.4; circle(x, y, 4.2); ctx.stroke(); if (r <= 0) continue; ctx.fillStyle = low ? 'rgba(236,120,92,' + a + ')' : 'rgba(196,232,232,0.92)'; circle(x, y, 1.4 + 2.4 * r); ctx.fill(); ctx.fillStyle = '#ffffff'; circle(x - 1.2, y - 1.3, 0.9); ctx.fill(); }
    }); }
    if (!run) for (const q of st.boats) { const y = s(q.x) - 4; NJA.guard(q.x + q.face * 6, y - 6, { s: GS, face: q.face, lamp: true, mood: q.sus > 0.4 ? 'angry' : q.sus > 0.05 ? 'hmm' : 'calm' }); blitSprite(SNK.boat(), q.x, y); mark(q.x, y - 128, q.sus); }
  }

  /* ---------- HUD ---------- */
  function hud(st) {
    { const big = hudBig(), fs = big ? 20 : 14, s = fmtTime(G.time); ctx.font = K.FONT(fs); const w = ctx.measureText(s).width + 28, h = big ? 40 : 28; pill(W - HUD.right, 12, w, h, 'right'); text(s, W - HUD.right - 14, 12 + h / 2 + 0.5, fs, st.waiting ? '#aab' : C.paper, 'right', 'body'); }
    HUD.count(0, (c, x, y) => { NJA.koban(x, y, 8, 0.2); }, st.got, st.total);
    if (st.state === 'go') { // the pouch and the meow
      const z = hudBig() ? 1.35 : 1, y = 12 + 34 * z; pill(12, y, 92 * z, 26 * z, 'left'); for (let i = 0; i < S.pouch; i++) { const x = 12 + (18 + i * 19) * z; ctx.fillStyle = i < st.pouch ? '#c8d8e8' : 'rgba(255,255,255,0.18)'; circle(x, y + 13 * z, 6 * z); ctx.fill(); if (i === st.pouch) { ctx.strokeStyle = PCOL[0]; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, y + 13 * z, 6 * z, -1.57, -1.57 + TAU * st.refill / S.refill); ctx.stroke(); } } ctx.fillStyle = PCOL[0]; circle(12 + 78 * z, y + 13 * z, 4 * z); ctx.fill();
      pill(12 + 98 * z, y, 84 * z, 26 * z, 'left'); text('Meow', 12 + 110 * z, y + 13.5 * z, 13 * z, st.meow > 0 ? '#8a8f9c' : C.paper, 'left', 'body'); ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(12 + 168 * z, y + 13 * z, 6 * z, 0, 6.3); ctx.stroke(); ctx.strokeStyle = PCOL[1]; ctx.beginPath(); ctx.arc(12 + 168 * z, y + 13 * z, 6 * z, -1.57, -1.57 + TAU * (1 - st.meow / S.meowCd)); ctx.stroke();
    }
    if (st.waiting) K.drawMsg(st, { text: K.BREAK, col: '#ffffff', t: 1, life: 2 }, W - 150); else K.drawMsg(st, st.msg, W - 150);
    if (G.introT > 0 || st.waiting) return;
    for (const id of [0, 1]) {
      const h = st.h[id], pl = plan(st, id), still = Math.abs(h.vx) < 20, ask = (what, str, dy = 0) => HUD.prompt(id, what, str, { at: [h.x, h.y - 88 - dy] }), far = Math.abs(st.h[1 - id].x - h.x) > S.leash - 30; if (h.bask > 0 || pl.act === 'none') continue;
      if (st.state === 'run') { if (pl.m && !pl.m.dizzy && pl.md < (id ? 150 : 440) && pl.md > 20) ask('act', id ? 'Basket!' : 'Pebble!'); else if (pl.hop) ask('jump', 'Hop!'); else if (pl.duck && !h.duck) ask('down', 'Duck!'); else if (st.alarm < 9 && !G.players[id].input.left && pl.act === 'run') ask('left', 'RUN!'); continue; }
      if (st.state !== 'go') continue;
      if (pl.act === 'bop') ask('act', 'Basket!'); else if (pl.act === 'meow') ask('act', 'Meow!'); else if (pl.act === 'sneak' && h.x > pl.g.x + 50) ask('left', 'A basket for him!'); else if (pl.act === 'save') { if (id && pl.bop) ask('act', 'Basket!'); else if (!id) ask('act', 'Bonk him!'); } else if (pl.act === 'throw') ask('act', st.aim < 0 ? 'Hold: throw past him' : aimX(st, h) - h.x > pl.dist - 40 ? 'Let go!' : 'Farther...');
      else if (pl.act === 'hide' && !h.hid) ask([pl.x > h.x ? 'right' : 'left'], 'Hide!'); else if (pl.act === 'push' && Math.min(st.h[0].x, st.h[1].x) < GATE - 125) ask('right', 'It takes two to push', 6); else if (pl.act === 'swim' && pl.duck) ask('down', G.players[id].input.down ? 'Stay under...' : 'Dive!');
      else if (pl.act === 'pose') { if (!still) ask('down', 'Freeze!'); } else if (pl.act === 'lamp') ask([], 'Stay in the light, both', 8); else if (pl.act === 'go' && Math.abs(pl.x - LAMP) < 40 && Math.abs(h.x - LAMP) < 280) ask(h.x > LAMP ? 'left' : 'right', h.x > LAMP ? 'Back into the light' : 'Into the light, both', 8); else if (pl.act === 'swim' && h.x > KOI + 90) ask('left', 'Back to the big koi'); else if (pl.act === 'monster') ask('jump', 'Jump together!', 10); else if (pl.act === 'lift' || Math.abs(h.x - PED) < 94) ask('act', G.players[id].input.act ? 'Hold on...' : 'Hold: lift it together'); else if (h.x > PED && pl.act === 'go') ask('left', 'Back to the scroll'); else if (pl.board && pl.hop) ask('jump', 'Hop the board'); else if (pl.s && pl.duck && !h.duck) ask('down', 'Duck!'); else if (pl.s && pl.hop) ask('jump', 'Hop!');
      else if (far && h.x > st.h[1 - id].x) K.hintOnce(st, 'far' + id, id, 'Wait for ' + NAMES[1 - id] + '!'); else if ((pl.act === 'go' || pl.act === 'sneak') && still && h.x < 1300 && st.clock > 2) ask('right', id ? 'Sneak after ' + NAMES[0] : 'Sneak'); else if (pl.needPebble && st.clock % 9 < 3) K.hintOnce(st, 'peb' + pl.g.n, 1, 'Pip, a pebble behind him!');
    }
    if (st.state === 'run' && st.pack) { const d = st.pack.x - Math.max(st.h[0].x, st.h[1].x); if (d < 210) { const u = 1 - d / 210, g = ctx.createLinearGradient(W, 0, W - 130, 0); g.addColorStop(0, 'rgba(255,90,50,' + 0.5 * u + ')'); g.addColorStop(1, 'rgba(255,90,50,0)'); ctx.fillStyle = g; ctx.fillRect(W - 130, 0, 130, H); } }
  }

  MODES.shadowsneak = {
    softOf: q => NJA.soft(q), geo: { MA, MB, WY, BED, HX, VX, HY, GATE, GRILLE, KITE, G0, BR, BOARDS },
    pictures() { NJA.puffs(); NJA.guards(); NJA.guards([0], ['sleep']); NJA.lamps([['#e0a04a', 22], ['#e0a04a', 22, true], ['#e0a04a', 24], ['#8d9a98', 26, true], ['#e9b765', 26], ['#d9553a', 24], ['#d9553a', 40]]); SNK.album(); NJA.ahead(...G.level.def.scenes.slice(1)); moonPic(); bells(); stake(); },
    S, plan, spotAt, basketTarget: (st, id) => basketTarget(st, st.h[id]), chasedBy, aimX, lookOf, test: { FLAGS, start, floorAt }, show: { start, draw, flight, moon: bigMoon, floorAt },   // (show: for the menus, js/previews/world29.js)
    medals: { bronze: 'Bring the golden scroll out of the castle', goals: [
      { key: 'time', gold: S.goldT, silver: S.silverT },
      { key: 'caught', gold: 1, silver: 5, text: n => (!n ? 'Never caught' : n === 1 ? 'Caught at most once' : `Caught at most ${n} times`), gap: (v, n) => { const d = Math.max(1, Math.ceil(v - n)); return `caught ${d} fewer time${d === 1 ? '' : 's'}`; } },
      { key: 'coins', gold: 0.75, more: true, pct: true, word: 'the gold coins' },
    ] },
    medalValues() { const st = G.mst, s = st.stats; return s ? { caught: s.caught, coins: st.got / (st.total || 1) } : {}; },
    setup(st, L) {
      st.stats = { caught: 0, spotted: 0, escapes: 0, baskets: 0, pebbles: 0, bonks: 0, meows: 0, posed: 0, creaks: 0, bells: 0, hops: 0, bumps: 0, boots: 0, trips: 0, walls: 0, helps: 0 }; st.inT = [G.time, G.time]; st.personT = G.time; for (const row of L.grid) row.fill('.'); start(st);
      const X = this.testX; if (X) { if (X < 0) { st.state = 'run'; st.alarm = 1; st.gate = 1; st.koi = { t: 9, off: true, y: 9999 }; st.mon = { t: 9, wall: 1 }; st.pack = { x: -X + 360, v: 300 }; for (const g of st.guards) { g.basket = true; g.state = 'basket'; g.w = 1; } } else { if (X > GATE) { st.gate = 1; for (const g of st.guards) { g.basket = true; g.state = 'basket'; } } if (X > HX) st.koi = { t: 9, off: true, y: 9999 }; if (X > VX) st.mon = { t: 9, wall: 1 }; for (const x of FLAGS) if (x <= X) st.cp = x; } st.h.forEach((h, i) => { h.x = Math.abs(X) + (i ? -36 : 20); h.y = h.x > MA && h.x < MB && X > 0 ? WY + 26 : floorAt(h.x, X < 0); if (X < 0) h.face = -1; }); mirror(st); }
    },
    step(dt) { tick(G.mst, dt); },
    backdrop() { const st = G.mst; if (!st.h) return false; sils(st); ctx.clearRect(0, 0, W, H); backdrop(st); return true; },
    draw() { const st = G.mst; if (!st.h) return; const dk = dark(st), al = st.alarm && !st.fly, z = st.zone; Lumen.look({ day: (z === 'hall' ? 0.86 : z === 'tower' ? 0.72 : 0.84) + (al ? 0.08 : 0) - (z === 'garden' || z === 'moat' ? dk * 0.26 : 0) + (st.fly ? 0.1 : 0), dayCol: al ? (z === 'garden' || z === 'moat' ? '#f2eae2' : '#ffeade') : z === 'garden' || z === 'moat' ? '#d8e8ee' : '#ffe6d0', sun: SNK.MOONAT, sunCol: '#ece6c8', rays: z === 'garden' || z === 'moat' ? 0.22 : 0, mist: z === 'garden' ? 0.16 : 0, mistCol: '#a8dcd0', shadowTint: '#141826' }); draw(st); K.hide(st); },
    drawTop() { const st = G.mst; K.unhide(st); if (!st.h) return; K.drawParts(st, 0); K.words(st); },
    hud() { const st = G.mst; if (st.h) hud(st); },
    stats() {
      const st = G.mst, s = st.stats; if (!s) return []; const out = [{ label: 'Gold coins', value: st.got + ' of ' + st.total }, { label: 'Caught', value: String(s.caught) }, { label: 'Baskets on heads', value: String(s.baskets) }];
      out.push(!s.spotted ? '★ Nobody ever knew who it was. Perfect shadows!' : 'Spotted ' + s.spotted + (s.spotted === 1 ? ' time' : ' times') + ', got away ' + s.escapes + (s.escapes === 1 ? ' time' : ' times')); if (s.trips) out.push('Guards who fell over their own basket friends: ' + s.trips); if (s.boots) out.push('Booted along by the guards: ' + s.boots); const hl = K.helpLine(s.helps); if (hl) out.push(hl); return out;
    },
  };

  /* ---------- the level ---------- */
  NINJA.defs.shadowsneak = { drawn: true,
    name: 'Shadow Sneak', recordName: 'Shadow Sneak 2', world: 28, kind: 'team', mode: 'shadowsneak', ownStep: true, ownHUD: true, noFalls: true, big: true, act: { labels: ['pebble', 'basket'] },
    cam: { zoom: 1.3, min: 0.84, look: 70, pad: [210, 150], y: 0.66, leash: false },
    legend: {
      pip: '<kbd>A</kbd><kbd>D</kbd> sneak <kbd>W</kbd> hop <kbd>S</kbd> duck, dive <kbd>F</kbd> pebble, hold to go far',
      bo: '<kbd>←</kbd><kbd>→</kbd> sneak <kbd>↑</kbd> hop <kbd>↓</kbd> duck, dive <kbd>/</kbd> basket, meow',
      pad: 'stick sneaks, ducks and dives, <span data-glyph="a"></span> hops,',
    },
    tip: 'Pip throws a pebble past a guard, Bo slips up behind and pops a basket on his head. Hide where you can!',
    theme: { life: '', motes: '' }, loadScene: 'njaGarden', scenesInTurn: true, scenes: ['njaGarden', 'njaMoat', 'njaCorridor', 'njaVault'], switches: {}, signs: [],
    map: (() => { const r = '.'.repeat(COLS), m = Array(ROWS).fill(r); m[29] = '.'.repeat(30) + '1.2' + r.slice(33); return m; })(),
  };

  /* ---------- sounds ---------- */
  Object.assign(Sfx.extra, {
    sneakHop(p) { this.tone(p ? 300 : 360, 0.09, 'sine', 0.035, p ? 460 : 560); }, sneakLand() { this.noise(0.07, { f: 500, to: 200, vol: 0.04 }); },
    sneakFlag() { this.tone(660, 0.08, 'triangle', 0.03); this.tone(990, 0.14, 'triangle', 0.03, null, 0.07); },
    sneakMeow() { this.tone(620, 0.12, 'sawtooth', 0.03, 980); this.tone(980, 0.28, 'sawtooth', 0.032, 480, 0.12); this.tone(1240, 0.2, 'sine', 0.02, 700, 0.12); },
    sneakBasket() { this.noise(0.12, { f: 1400, to: 300, vol: 0.1 }); this.tone(240, 0.14, 'square', 0.045, 110); this.tone(720, 0.1, 'triangle', 0.04, 960, 0.1); },
    sneakHm() { this.tone(210, 0.1, 'triangle', 0.045, 190); this.tone(200, 0.2, 'triangle', 0.045, 290, 0.12); }, sneakSnore() { for (let i = 0; i < 3; i++) { this.tone(74, 0.5, 'sawtooth', 0.022, 96, i * 1.3); this.tone(150, 0.45, 'sine', 0.03, 110, i * 1.3 + 0.6); } }, sneakEmpty() { this.tone(300, 0.06, 'square', 0.02, 220); },
    sneakGotcha() { this.tone(400, 0.1, 'square', 0.045, 200); this.tone(180, 0.3, 'sawtooth', 0.045, 90, 0.08); this.noise(0.16, { f: 900, to: 200, vol: 0.08 }); },
    sneakCreak() { this.tone(190, 0.32, 'sawtooth', 0.035, 330); this.tone(330, 0.24, 'sawtooth', 0.03, 240, 0.28); },
    sneakGate() { this.tone(70, 0.7, 'sawtooth', 0.06, 95); this.noise(0.8, { f: 300, to: 600, vol: 0.07 }); },
    sneakSplash() { this.noise(0.4, { f: 1500, to: 300, vol: 0.12 }); this.tone(420, 0.18, 'sine', 0.035, 150); }, sneakKick() { this.noise(0.22, { f: 700, to: 300, vol: 0.05 }); }, sneakGulp() { this.tone(300, 0.1, 'sine', 0.05, 620); this.tone(260, 0.1, 'sine', 0.05, 700, 0.12); },
    sneakKoi() { [262, 330, 392, 523].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.045, null, i * 0.09)); this.noise(0.8, { f: 300, to: 900, vol: 0.06 }); }, sneakLeap() { this.noise(0.6, { f: 700, to: 2000, vol: 0.13 }); this.tone(330, 0.5, 'triangle', 0.05, 990); },
    sneakRoar() { this.tone(120, 0.9, 'sawtooth', 0.11, 58); this.tone(178, 0.8, 'square', 0.05, 80, 0.03); this.noise(0.9, { f: 500, to: 130, vol: 0.14 }); }, sneakScream() { this.tone(700, 0.5, 'sawtooth', 0.04, 1300); this.tone(900, 0.5, 'square', 0.025, 1500, 0.08); },
    sneakRip() { this.noise(0.26, { f: 3200, to: 700, vol: 0.13 }); this.tone(180, 0.1, 'square', 0.04, 80); }, sneakBells() { [1760, 2093, 2637, 2093, 1760].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.03, null, i * 0.06)); },
    sneakLift() { this.tone(260, 0.8, 'triangle', 0.045, 520); }, sneakScroll() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.05, null, i * 0.08)); },
    sneakAlarm() { for (let i = 0; i < 5; i++) { this.tone(880, 0.14, 'square', 0.04, 660, 0.3 + i * 0.3); this.tone(660, 0.12, 'square', 0.035, 880, 0.45 + i * 0.3); } },
    sneakPile() { this.noise(0.3, { f: 700, to: 150, vol: 0.13 }); [220, 180, 140].forEach((f, i) => this.tone(f, 0.12, 'square', 0.04, f * 0.6, i * 0.08)); }, sneakBoot() { this.tone(160, 0.16, 'square', 0.07, 60); this.noise(0.14, { f: 800, to: 150, vol: 0.12 }); },
    sneakPlank() { this.noise(0.5, { f: 500, to: 160, vol: 0.11 }); [140, 120, 95].forEach((f, i) => this.tone(f, 0.12, 'square', 0.045, f * 0.6, i * 0.13)); }, sneakBamboo() { this.tone(520, 0.08, 'triangle', 0.05, 380); this.tone(400, 0.1, 'triangle', 0.05, 280, 0.07); this.noise(0.2, { f: 900, to: 260, vol: 0.08 }); },
    sneakKite() { this.noise(0.9, { f: 300, to: 1500, vol: 0.1 }); this.tone(330, 0.6, 'triangle', 0.05, 660); }, sneakFanfare() { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.055, null, i * 0.12)); }, sneakBang() { this.noise(0.7, { f: 900, to: 120, vol: 0.12 }); this.tone(90, 0.3, 'sine', 0.08, 40); },
    sneakCoin() { const k = Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][G.sneakCombo || 0] / 12); this.tone(740 * k, 0.05, 'square', 0.022, 780 * k); this.tone(1480 * k, 0.14, 'sine', 0.03, null, 0.04); },
  });
})();

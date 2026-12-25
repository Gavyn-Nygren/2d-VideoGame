// The simulated person of tools/w1/people.js (runs in the page). They know what the level wants, as a person does after
// reading the hints, but have a person's hands and head: keys go down late, jumps come late or too short, and now and then
// they stop, wander, run ahead, jump about, or get in the computer's way. The computer partner knows nothing about it: it
// plays exactly as in 1-player mode.
//
// Person.start({ code, seed, kind, human }) after the level is loaded; Person.keys(dt) before every step presses the
// person's keys; Person.after(dt) after every step looks for trouble; Person.report() tells how it went.
'use strict';

window.Person = (() => {
  // lag     seconds until they start to move (1 to 4 times it) sloppy  chance that a jump goes wrong (late, or too short)
  // read    seconds they stop to look at a new place          rest    pauses per second (each 1 to 3 s)
  // odd     per second: walks about for nothing               back    per second: goes back to look at something
  // ahead   per second: runs on without looking at anybody    push    per second: goes where the computer stands, hops on it
  // mash    per second: hammers on the keys                   away    seconds they leave the keyboard, once
  // temper  seconds without getting on until they try the other job
  const KINDS = {
    good: { lag: 0.03, sloppy: 0.05, read: [0, 0.6], rest: 0.02, temper: 9 },
    slow: { lag: 0.06, sloppy: 0.1, read: [1, 3.5], rest: 0.1, odd: 0.01, temper: 14, away: [12, 40] },
    kid: { lag: 0.06, sloppy: 0.22, read: [0, 1], rest: 0.04, odd: 0.12, back: 0.02, push: 0.03, mash: 0.08, temper: 8 },
    rush: { lag: 0.03, sloppy: 0.1, read: [0, 0], ahead: 0.14, mash: 0.02, temper: 5 },
    pushy: { lag: 0.04, sloppy: 0.1, read: [0, 0.4], rest: 0.02, odd: 0.03, ahead: 0.04, push: 0.12, temper: 6 },
  };
  let S = null;
  const cx = q => q.x + q.w / 2,
    feet = q => q.y + q.h,
    N = q => cx(q) / T,
    row = q => feet(q) / T;

  // far: how far somebody is on the way through the level; extra: what else counts as getting on; parts: names of the places
  const WAY = {
    '1-1': {
      far: N,
      extra: () => 0,
      parts: [[41, 'first door'], [64.4, 'fish bridge'], [121, 'balloon'], [186, 'hay chase'], [199, 'pond'], [999, 'mill']],
    },
    '1-2': {
      far: q => (row(q) > 103 || N(q) < 70 ? N(q) : 100 + (103 - row(q)) * 2),
      extra: () => 0,
      parts: [[22.4, 'apple wall'], [63, 'Bramble Lane'], [71, 'roots'], [116, 'springy bough'], [214, 'tree with the cat'], [999, 'flight home']],
    },
    '1-3': {
      far: q => (row(q) > 24 && N(q) < 90 ? N(q) + Math.max(0, 66 - row(q)) : 60 + N(q)),
      extra: () => (G.mst.g ? (G.mst.g.lit[0] + G.mst.g.lit[1]) * 3 : 0),
      parts: [[61, 'lake'], [144, 'rainbow river'], [170, 'bell hall'], [194, 'great bell'], [234, 'giant'], [999, 'rainbow slide']],
    },
    '1-4': {
      far: N,
      extra: () => (G.mst.chick && G.mst.chick.st !== 'lost' ? 5 : 0) + (G.mst.bell && G.mst.bell.done ? 5 : 0),
      parts: [[80, 'rope'], [146, 'chain'], [215, 'bungee'], [9999, 'summit']],
    },
  };

  // the job this person wants: true = go first, climb, ride, drop in; false = hold, carry, stay
  const JOB = {
    '1-1': (st, first) => {
      if (first) st.crossT = st.rideT = 2;
      if (G.mst.chase === 'wait') st.up = S.high;
    },
    '1-2': (st, first) => {
      st.iRide = first;
    },
    '1-3': (st, first) => {
      st.meet = first ? 'cross' : 'ring';
    },
    '1-4': (st, first) => {
      if (G.mst.part === 2) st.hang = first;
      st._for_theyhold = st._for_edgeMan = first ? 5 : 0;
    },
  };

  function start(o) {
    let sd = (o.seed * 7919) % 2147483647 || 1;
    const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5; i++) R();
    const K = Object.assign({ odd: 0, back: 0, ahead: 0, push: 0, mash: 0, rest: 0 }, KINDS[o.kind]);
    S = Object.assign({ R, K, st: {}, held: {} }, o, {
      late: 0,
      hint: '',
      hintT: 0,
      deaf: false,
      quiet: 0,
      t: 0,
      first: R() < 0.5,
      high: R() < 0.5,
      ep: null, // what they are doing instead of playing
      read: 0,
      awayAt: K.away ? 15 + R() * 60 : Infinity,
      part: '',
      parts: {},
      best: -1e9,
      calm: 0, // seconds without getting on
      anger: 0,
      stalls: [],
      deaths: [0, 0],
      alive: [true, true],
      notes: [],
      said: [],
      walk: 0,
      walkX: 0,
      flips: [],
      dir: 0,
      still: 0,
      stone: 0,
    });
  }

  const partName = v => WAY[S.code].parts.find(([a]) => v < a)[1];
  const between = ([a, b]) => a + S.R() * (b - a);

  // something other than playing: a pause, a walk, a run ahead...
  function episode(p, dt) {
    const K = S.K;
    if (S.ep) {
      S.ep.t -= dt;
      if (S.ep.t <= 0) S.ep = null;
      return;
    }
    if (S.t > S.awayAt && p.grounded) {
      S.awayAt = Infinity;
      S.ep = { k: 'away', t: between(K.away) };
      return;
    }
    // (after a while without getting on, everybody stops fooling about and does what the hints say)
    const listens = S.calm % 40 > 15;
    const maybe = (k, rate, secs) => {
      if (listens && k !== 'rest') return;
      if (!S.ep && S.R() < rate * dt) S.ep = { k, t: between(secs), d: S.R() < 0.5 ? -1 : 1, hop: S.R() < 0.4 };
    };
    if (p.grounded) maybe('rest', K.rest, [1, 3]);
    maybe('odd', K.odd, [0.4, 2]);
    maybe('back', K.back, [2, 6]);
    maybe('ahead', K.ahead, [1.5, 7]);
    maybe('push', K.push, [1.5, 5]);
    maybe('mash', K.mash, [0.5, 2]);
  }

  // run on, hop at what is in the way and at gaps
  function run(p, d) {
    const out = d > 0 ? { right: true } : { left: true },
      col = Math.floor((cx(p) + d * 24) / T),
      r = Math.floor((feet(p) - 4) / T),
      hard = y => '#%='.includes(tile(col, y));
    if (!p.grounded) out.jump = p.vy < 0;
    else if (hard(r) || (!hard(r + 1) && !hard(r + 2)) || Math.abs(p.vx) < 8) out.jump = !S.held.jump;
    return out;
  }

  // what the computer asks for: [words, job, side of the hay chase]
  const HINTS = [
    [/^(Go! I|Hop |Jump in a basket|Come on through|Drop in, I|Drop off|Jump when I ring|Your turn|You first|Swing )/, true],
    [/^(Stand on the button|Stand on the brake|Bounce on the bellows|Ring the bell|Drop in and bounce|Stand at the edge|Jump off my head)/, false],
    [/low road/, null, false],
    [/high road/, null, true],
  ];
  function listen(o, dt) {
    const b = CPU.bubbles[o.id];
    if (!b || !(b.t > 0)) return;
    if (S.hint !== b.text) {
      S.hint = b.text;
      S.hintT = 0.5 + S.R() * 2;
      S.deaf = S.R() < (S.kind === 'rush' ? 0.5 : 0.2);
    }
    if (S.hintT > 0 && (S.hintT -= dt) <= 0 && !S.deaf) {
      const h = HINTS.find(([re]) => re.test(b.text));
      if (!h) return;
      if (h[1] !== null) S.first = h[1];
      else S.high = h[2];
      S.anger = 0;
    }
  }

  function plan(p, o, dt) {
    listen(o, dt);
    const info = Object.assign(cpuInfo(p), { partnerCpu: false, partnerIdle: 0 }),
      M = G.mst;
    JOB[S.code](S.st, S.first);
    // 1-4: somebody has to start the jumps together
    if (S.code === '1-4' && M.part !== 2 && M.part !== 3) info.partnerCpu = S.first;
    // 1-2: whoever wants to ride leaves the boots to the other
    if (S.code === '1-2' && S.first && M.boots === null && N(p) > 22.4 && N(p) < 33 && N(o) > 22.4 && row(p) > 110)
      return cpuNav(S.st, p, 26.8 * T, 112 * T, { tol: 8 });
    return Object.assign({}, cpuBrainFor(G.level.def).think(S.st, p, o, dt, info));
  }

  function wish(p, o, dt) {
    if (!p.alive) return {};
    episode(p, dt);
    if (S.read > 0 && p.grounded && !p.onMover) {
      S.read -= dt;
      return {};
    }
    const e = S.ep;
    if (e && (e.k === 'rest' || e.k === 'away')) return {};
    if (e && e.k === 'back') return run(p, -1);
    if (e && e.k === 'ahead') return run(p, 1);
    if (e && e.k === 'odd') {
      const out = { left: e.d < 0, right: e.d > 0 };
      if (e.hop) out.jump = p.grounded ? !S.held.jump && S.R() < 0.05 : p.vy < 0;
      return out;
    }
    if (e && e.k === 'push') {
      const out = {},
        d = cx(o) - cx(p);
      if (Math.abs(d) > 3) out[d > 0 ? 'right' : 'left'] = true;
      out.jump = p.grounded ? Math.abs(d) < 60 && !S.held.jump : p.vy < 0;
      return out;
    }
    const out = plan(p, o, dt);
    if (e && e.k === 'mash') {
      if (S.R() < 0.1) out.jump = !S.held.jump;
      if (S.R() < 0.02) out.down = true;
    }
    return out;
  }

  // the person's fingers: they start to move a little after the thought (whoever is moving steers without a delay, as people
  // look ahead), and some jumps go wrong
  function hands(want, p, dt) {
    const { K, R, held } = S,
      moving = held.left || held.right,
      go = !!(want.left || want.right);
    S.quiet = moving ? 0 : S.quiet + dt;
    if (!go || moving) S.late = K.lag * (1 + R() * 3);
    else if (S.quiet > 0.25) S.late -= dt;
    else S.late = 0;
    for (const k of ['left', 'right']) held[k] = !!want[k] && (moving || S.late <= 0);
    held.down = !!want.down;
    held.up = !!want.up;
    let jump = want.jump === 'tap' ? !held.jump : !!want.jump;
    if (S.slip > 0) {
      S.slip -= dt;
      jump = false;
    } else if (S.short > 0) {
      S.short -= dt;
      jump = S.short > 0;
      if (!jump) S.slip = 0.25;
    } else if (jump && !held.jump && p.grounded && R() < K.sloppy) {
      if (R() < 0.6) {
        S.slip = 0.05 + R() * 0.2;
        jump = false;
      } else S.short = 0.04 + R() * 0.1;
    }
    return { left: held.left && !held.right, right: held.right && !held.left, down: held.down, up: held.up, jump };
  }

  function keys(dt) {
    if (!S || G.mode !== 'play') return;
    const p = G.players[S.human],
      i = p.input,
      out = G.introT > 0 ? {} : hands(wish(p, G.players[1 - S.human], dt), p, dt);
    for (const k of ['left', 'right', 'down', 'up', 'jump']) i[k] = !!out[k];
    if (i.jump && !S.held.jump) p.pendingJump = true;
    S.held.jump = p.prevJump = i.jump;
    CPU.last[S.human] = { left: i.left, right: i.right, jump: i.jump, down: i.down, up: i.up, act: false };
  }

  const where = q => `${N(q).toFixed(1)},${row(q).toFixed(1)}${q.grounded ? '' : ' in the air'}${q.alive ? '' : ' (out)'}`;
  const note = s => {
    if (S.notes.length < 40) S.notes.push(`${S.t.toFixed(1)} s ${S.part}: ${s}`);
  };

  // how far the two are, and how long they haven't got any further
  function watchWay(p, o, dt) {
    const way = WAY[S.code],
      pair = Math.min(way.far(p), way.far(o)),
      name = partName(pair);
    if (name !== S.part) {
      if (!(name in S.parts)) {
        S.parts[name] = Math.round(S.t);
        S.read = between(S.K.read);
        S.first = S.R() < 0.5;
      }
      S.part = name;
    }
    if (p.alive && o.alive && pair + way.extra() > S.best + 0.7) {
      if (S.calm > 20) S.stalls.push({ secs: Math.round(S.calm), at: Math.round(S.t), part: S.part });
      S.best = pair + way.extra();
      S.calm = S.anger = 0;
      return;
    }
    // (not the time the person spends on something of their own, and a little less for every time they miss a jump)
    if (S.wasUp && !p.alive) S.calm = Math.max(0, S.calm - 3);
    S.wasUp = p.alive;
    if ((S.ep && ['rest', 'away', 'odd', 'back'].includes(S.ep.k)) || S.read > 0) return;
    S.calm += dt;
    S.anger += dt;
    if (S.anger > S.K.temper) {
      S.anger = 0;
      S.first = !S.first;
      S.high = !S.high;
      S.hint = '';
    }
  }

  // the computer walks against something, or cannot make up its mind; somebody is inside the ground
  function watchTrouble(p, o, dt) {
    const d = o.input.left ? -1 : o.input.right ? 1 : 0;
    if (S.walk < 0) S.walk = Math.min(0, S.walk + dt);
    else if (d && o.grounded && !o.onMover && Math.abs(cx(o) - S.walkX) < 3 && !(G.mst && G.mst.lift && G.mst.lift.pull)) { // (in 1-4 they haul on a rope)
      S.walk += dt;
      if (S.walk > 3) {
        note(`the computer walks against something at ${where(o)}, person at ${where(p)}`);
        S.walk = -15;
      }
    } else {
      S.walk = 0;
      S.walkX = cx(o);
    }
    S.still -= dt;
    if (d && S.dir && d !== S.dir && !(S.still > 0)) S.flips.push(S.t);
    if (d) S.dir = d;
    while (S.flips.length && S.flips[0] < S.t - 2) S.flips.shift();
    if (S.flips.length > 12) {
      note(`the computer trembles at ${where(o)}, person at ${where(p)}`);
      S.flips = [];
      S.still = 10;
    }
    const bad = G.players.find(q => q.alive && (!isFinite(q.x + q.y) || '#%'.includes(tile(Math.floor(N(q)), Math.floor((q.y + q.h / 2) / T)))));
    S.stone = bad ? S.stone + dt : 0;
    if (S.stone > 0.3) {
      note(`${['Pip', 'Bo'][bad.id]} is inside the ground at ${where(bad)}`);
      S.stone = -10;
    }
  }

  function after(dt) {
    if (!S || G.mode !== 'play') return;
    S.t += dt;
    const p = G.players[S.human],
      o = G.players[1 - S.human],
      b = CPU.bubbles[o.id];
    watchWay(p, o, dt);
    watchTrouble(p, o, dt);
    for (const q of G.players) {
      if (S.alive[q.id] && !q.alive) S.deaths[q.id]++;
      S.alive[q.id] = q.alive;
    }
    if (b && b.t > 0 && S.said[S.said.length - 1] !== b.text) S.said.push(b.text);
  }

  function report() {
    return {
      done: G.mode === 'clear' || G.mode === 'result',
      secs: Math.round(S.t),
      deaths: S.deaths,
      parts: S.parts,
      stalls: S.calm > 20 ? [...S.stalls, { secs: Math.round(S.calm), at: Math.round(S.t), part: S.part }] : S.stalls,
      notes: S.notes,
      said: S.said,
      part: S.part,
      at: G.players.map(where),
      errs: [...CPU.errs],
    };
  }

  // one line of a --trace
  function now() {
    const pressed = l => Object.keys(l).filter(k => l[k]).join('+') || '-',
      b = CPU.bubbles[1 - S.human];
    return {
      t: S.t,
      line:
        `${S.t.toFixed(1)} ${S.part} | person ${where(G.players[S.human])} ${pressed(S.held)} ${S.ep ? S.ep.k : S.read > 0 ? 'reads' : ''} wants ${S.first ? 'first' : 'second'}` +
        ` | computer ${where(G.players[1 - S.human])} ${pressed(CPU.last[1 - S.human])} ${b && b.t > 0 ? '"' + b.text + '"' : ''}`,
    };
  }
  return { start, keys, after, report, now };
})();

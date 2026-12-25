#!/usr/bin/env node
// 30-1 The Time Thief with a person-like player beside the computer partner (1-player mode), one era at a time or the whole chase.
// The person knows what to do (it thinks with the era's own brain), but presses the keys the way people do:
//   good    0.2 s late                                      slow    0.55 s late, stops to look round for 1 to 3 s
//   kid     0.35 s late, wanders off, hops, presses for fun wait    does nothing for 4 to 9 s again and again
//   rush    runs on to the right whenever it has nothing else to do (7 s of every 11), presses all the time
//   mash    hammers jump and the action, 6 s of every 11        holder  holds one key down for 8 s at a time
//   chaos   3 s of any keys at all, then 4 s of sense        lost    40 s of walking about at the start of the era, and again later
//   away    puts the keys down for 20 s, twice an era       lazy    plays for 3 s, rests for 4 to 8 s, and so on
//   tip     presses down and the action only when a prompt over its head has just named that key (told three times, it remembers; tries a jump now and then)
//   right, hammer   only hold the key to the right, the second also hammers the action (made for the race: who wins that way?)
//   none    presses nothing but one short key every 9 s: the era must not go on by itself (and nothing may break)
// The person plays Pip or Bo (--as=pip,bo). What a player would call a bug is looked for in every step:
//   error / nan      the page threw, or a hero has no place        no way   nothing goes on for 60 s of play (120 s beside the lazy one, or in the clock tower when somebody holds the wrong keys)
//   sleeps           the partner presses and says nothing for 12 s while the person plays and nothing goes on
//   jitter           the partner turns round and round on the spot  apart    one of the two is out of the picture for 2.5 s
//   nobody there?    the Thief waits for a person who is playing
//   same spot        a hero is bumped 5 times in one place (9: who holds keys down, or at the smash; not while resting)         NOT DONE  the era is not over after --max seconds
// Two people without the computer: join two kinds with a plus, such as good+lost (the first one plays --as).
// Usage: node tools/w30/people.js <era[,era]|all> [kinds|all] [--as=pip,bo] [--seeds=1,2] [--max=480] [--skill=normal] [--log] [--jobs=4]
//        node tools/w30/people.js run [kinds] ...   the whole chase from the first era to the results card, with everything between;
//        TRACE='(S, M) => { if (M.t > 33) console.log("T " + M.t) }' looks into it at every step (lines that begin with "T " are printed)
//        --toss=12 puts one of the two back about every 12 s to a place where they stood 3 to 20 s before (dinosaurs, Stonehenge, clock tower)
//        --tail=jitter prints the last 90 steps before the first fault of that kind (MORE='S => ...' adds to each line)
//        --words=dir reads along twice a second and names words that nobody can read (see tools/words-check.js); nothing is
//        painted for it, which is far quicker: --pics paints and keeps a picture of each find in dir
//        --events=dir a picture (light on) shortly after everything that happens for the first time: each word that pops up, news line,
//        line of the Thief, hint, computer's bubble, stage; events.txt in dir says what each one shows (tools/w30/events.py lays them out)
//        --draw=2 also paints a picture every 2 s (light on) and reports what goes wrong there; --shots=dir keeps them (--every=30)
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const ORDER = ['dino', 'henge', 'troy', 'olympics', 'vikings', 'davinci', 'wright', 'moon', 'finale', 'race'], KINDS = ['good', 'slow', 'kid', 'wait', 'rush', 'mash', 'holder', 'chaos', 'lost', 'away', 'lazy', 'tip'];
const pos = args.filter(a => !a.startsWith('--')), what = pos[0] || 'all', whole = what === 'run', eras = whole ? ['run'] : what === 'all' ? ORDER : what.split(','), kinds = !pos[1] || pos[1] === 'all' ? KINDS : pos[1].split(',');
const seats = opt('as', 'pip,bo').split(','), seeds = opt('seeds', '1').split(',').map(Number), max = +opt('max', whole ? 3600 : 480), draw = +opt('draw', 0), shots = opt('shots', ''), words = opt('words', ''), events = opt('events', ''), every = +opt('every', 30), skill = opt('skill', 'normal');

function people({ era, kind: kinds, seat, seed, skill }) {
  window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
  const dice = s => { s = (s >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }, game = dice(seed * 7919 + 1), other = dice(seed + 77), R = dice(seed * 104729 + kinds.split('+')[0].length * 31 + (seat === 'bo' ? 5 : 0));
  let inStep = false; Math.random = () => (inStep ? game() : other());   // (drawing never moves the game's own dice)
  const P = window.__pipbo, G = P.G, T = P.MODES.timethief.test, CPU = P.CPU, me = seat === 'bo' ? 1 : 0, DT = P.DT, KEYS = ['left', 'right', 'jump', 'down', 'act'];
  const log = window.__log = { bugs: [], eras: {}, bumps: [0, 0], team: 0, still: 0, stillAt: '', spots: {}, medal: null };
  const tail = [], bug = (k, s = '') => { if (window.__tail && k === window.__tail && !log.tail) log.tail = tail.slice(); if (log.bugs.filter(b => b.startsWith(k)).length < 3) log.bugs.push(`${k} ${G.mst && G.mst.phase} ${(M.t || 0).toFixed(1)}s${s ? ' (' + s + ')' : ''}`); };
  const W = { key: '', at: 0, far: 0, turns: [], face: 0, apart: 0, still: 0, work: 0 };

  const person = (kind, me, R) => {
  const K = Object.assign({ lag: 0.2, rest: 0, restT: [1, 3], silly: 0, miss: 0 }, { good: {}, slow: { lag: 0.55, rest: 0.13 }, kid: { lag: 0.35, rest: 0.06, silly: 0.35, miss: 0.1 }, wait: { rest: 0.12, restT: [4, 9] }, rush: { lag: 0.15 }, mash: { lag: 0.25 }, holder: { lag: 0.25 }, chaos: { lag: 0.3 }, lost: { lag: 0.35, silly: 0.05 }, away: { lag: 0.25 }, lazy: { lag: 0.3 }, tip: { lag: 0.3 } }[kind]);
  const M = { t: 0, q: [], brain: {}, rest: 0, odd: 0, said: {}, phase: '', hold: 0, wild: 0 };
  // what the era's own brain would do in the person's place, seen a little late
  const sense = () => {
    const p = G.players[me], o = G.players[1 - me], S = G.mst, B = CPU.brains.timethief; let out = {};
    if (M.room !== G.room) { M.room = G.room; M.brain = {}; M.q = []; M.t0 = M.t; M.gone = [12 + R() * 20, 60 + R() * 30]; M.said = {}; M.lostT = 25 + R() * 15; }
    const racing = S.phase === 'race'; if (racing && M.brain.sub) M.brain.sub.sk = TTHRACE_SK[{ good: 'normal', rush: 'normal', tip: 'normal', kid: 'kid', holder: 'kid', away: 'kid' }[kind] || 'easy'];   // (what is seen coming is not pressed late, only a little wrong: the race has its own people)
    try { out = B.think(M.brain, p, o, DT, Object.assign(cpuInfo(p), { partnerCpu: true, partnerIdle: 0 })) || {}; } catch (e) { bug('error', 'the person thinks: ' + e.message); }
    M.q.push([M.t + (racing ? 0 : K.lag) * (0.8 + 0.4 * Math.sin(M.t * 0.7) ** 2), Object.assign({}, out)]); let got = M.now || {}; while (M.q.length && M.q[0][0] <= M.t) got = M.q.shift()[1]; M.now = got; return Object.assign({}, got);
  };
  const press = () => {
    const S = G.mst, p = G.players[me], calm = !S || !S.thief || G.introT > 0 || S.cut; if (kind === 'none') { M.beat = (M.beat || 0) + DT; if (M.beat > 9) M.beat = 0; return M.beat < 0.12 ? { [['jump', 'left', 'act'][Math.floor(M.t / 9) % 3]]: true } : {}; }
    if (calm) { M.now = null; M.q = []; return {}; } let out = sense(); const t = M.t - M.t0, race = S.phase === 'race';
    if (kind === 'right' || kind === 'hammer') return { right: true, act: kind === 'hammer' && M.t % 0.2 < 0.08 };
    if (kind === 'away') for (const g of M.gone) if (t > g && t < g + 20) return {};
    if (S.idle) return { [KEYS[Math.floor(M.t) % 5]]: M.t % 1 < 0.15 };   // (back again: any key says so)
    if (kind === 'lost' && (t < M.lostT || t > 70 && t < 82)) { if ((M.odd -= DT) <= 0) { M.odd = 0.5 + R() * 2.4; M.do = {}; const d = R(); if (d < 0.35) M.do.left = true; else if (d < 0.7) M.do.right = true; if (R() < 0.25) M.do.jump = true; if (R() < 0.25) M.do.act = true; if (R() < 0.12) M.do.down = true; } return Object.assign({}, M.do); }
    if (kind === 'chaos') { if ((M.wild -= DT) < -4) M.wild = 3; if (M.wild > 0) { if ((M.odd -= DT) <= 0) { M.odd = 0.08 + R() * 0.5; M.do = {}; for (const k of KEYS) if (R() < 0.35) M.do[k] = true; } return Object.assign({}, M.do); } }
    if (kind === 'holder') { if ((M.hold -= DT) <= 0) { M.hold = 8; M.key = R() < 0.35 ? '' : KEYS[Math.floor(R() * 5)]; } if (M.key) { out[M.key] = true; if (M.key === 'left') out.right = false; if (M.key === 'right') out.left = false; } return out; }
    if (kind === 'mash') { if (M.t % 11 > 6.5) return out; out.jump = out.jump || Math.floor(M.t * 5) % 2 === 0; out.act = Math.floor(M.t * 5.7) % 2 === 0; return out; }
    if (kind === 'rush') { if (M.t % 11 < 7 && !out.left && !out.right && !out.down) out.right = true; if (!out.act && Math.floor(M.t * 3) % 3 === 0) out.act = true; return out; }
    if (kind === 'lazy' && !race) { if ((M.nap = (M.nap == null ? 6 : M.nap) - DT) < -3) M.nap = 4 + R() * 4; if (M.nap > 0) return {}; }   // (never quite the same rest twice: a great wheel turns round in 9 s)
    if (kind === 'tip') { const h = S.hints && S.hints[me], s = h && h.text ? h.text : ''; for (const k of ['jump', 'down', 'act']) if (s && s.includes(tthKey(me, k))) { if (!(M.said[k] > M.t - 1)) (M.told = M.told || {})[k] = (M.told[k] || 0) + 1; M.said[k] = M.told[k] > 2 ? 1e9 : M.t; } for (const k of ['jump', 'down', 'act']) if (out[k] && !(M.said[k] > M.t - 25) && !(k === 'jump' && (M.tried = (M.tried || 0) + DT) > 2 && M.tried % 6 < 3)) { out[k] = false; (M.want = M.want || {})[k] = (M.want[k] || 0) + DT; } }
    if (M.rest > 0) { M.rest -= DT; return {}; } if (K.rest && !(race && kind !== 'wait') && R() < K.rest * DT) M.rest = K.restT[0] + R() * (K.restT[1] - K.restT[0]);
    if (M.odd > 0) { M.odd -= DT; return Object.assign({}, M.do); } if (K.silly && !race && R() < K.silly * DT) { M.odd = 0.3 + R() * 1.1; M.do = { [R() < 0.5 ? 'left' : 'right']: R() < 0.8 }; if (R() < 0.4) M.do.jump = true; if (R() < 0.3) M.do.act = true; }
    if (K.miss && (out.act || out.jump) && R() < K.miss) { out.act = false; } return out;
  };

  return { M, press }; };
  const [kind, second] = kinds.split('+'), One = person(kind, me, R), M = One.M, press = One.press, Two = second ? person(second, 1 - me, dice(seed * 15485863 + second.length * 17 + me)) : null;

  // how far the era has come: anything that only moves when the pair gets something done
  const far = S => { const ph = S.ph, D = T.TTH_PHASES[S.phase], g = D.progress ? D.progress(S) : null, h = D.hudText ? String(D.hudText(S)).replace(/\d+:\d\d(\.\d)?|\d+(\.\d+)? ?s\b/g, '') : ''; return [S.phase, g ? g.n : '', h, Math.round(S.cam.x / 40), Math.round(S.cam.y / 40), ph.stage || '', ph.mode || '', ph.brook ? ph.brook.n : '', S.stats.help.length].join('|'); };   // (brook: logs in the stream at Stonehenge)
  const watch = () => {
    const S = G.mst; if (!S || !S.thief) return; const p = G.players[me], o = G.players[1 - me], at = q => Math.round(q.x + q.w / 2 + S.cam.x) + ',' + Math.round(q.y + q.h + S.cam.y);
    for (const q of G.players) if (!isFinite(q.x + q.y + q.vx + q.vy)) { bug('nan', q.id ? 'Bo' : 'Pip'); G.mode = 'broken'; return; }
    const calm = G.introT > 0 || S.cut || S.idle || S.celebT > 0, i = o.input, key = far(S); if (key !== W.key || calm) { W.key = key; W.at = M.t; }
    if (S.idle && !W.idle && !['away', 'none', 'wait', 'lazy'].includes(kind) && !['away', 'none', 'wait', 'lazy'].includes(second)) bug('nobody there?', `the game thinks the person is gone, ${key}`); W.idle = S.idle;
    if (kind !== 'none' && second !== 'none' && M.t - W.at > (S.phase === 'race' ? 110 : kind === 'lazy' || second === 'lazy' || S.phase === 'finale' && /rush|holder|chaos/.test(kinds) ? 120 : 60)) { bug('no way', `person ${at(p)}, partner ${at(o)}, ${key}`); W.at = M.t; }
    // the partner: asleep, or turning round and round
    { const q = p.input; if (q.left || q.right || q.jump || q.act || q.down) W.press = M.t; } if (calm || M.t - (W.press || 0) > 3 || i.left || i.right || i.jump || i.act || i.down || (b => b && b.t > 0)(CPU.bubbles[o.id])) W.still = 0; else { W.still += DT; if (W.still > log.still) { log.still = W.still; log.stillAt = S.phase + ' ' + M.t.toFixed(0) + 's ' + at(o); } if (!Two && W.still > 12 && W.still - DT <= 12 && M.t - W.at > 11 && kind !== 'none') bug('sleeps', `partner ${at(o)}, person ${at(p)}, ${key}`); }
    if (window.__tail) { const k = q => (i => (i.left ? 'L' : '') + (i.right ? 'R' : '') + (i.jump ? 'J' : '') + (i.act ? 'A' : '') + (i.down ? 'D' : ''))(q.input) + (q.face < 0 ? '<' : '>'); tail.push(`${M.t.toFixed(3)} partner ${at(o)} ${k(o)} v${Math.round(o.vx)} person ${at(p)} ${k(p)} v${Math.round(p.vx)} ${window.__more ? window.__more(S) : ''}`); if (tail.length > 90) tail.shift(); }
    const d = o.face; if (d && d !== W.face) { W.face = d; W.turns.push([M.t, o.x + S.cam.x]); } while (W.turns.length && M.t - W.turns[0][0] > 3) W.turns.shift();
    if (!Two && W.turns.length > 9 && !calm) { const x = W.turns.map(q => q[1]); if (Math.max(...x) - Math.min(...x) < 90) { bug('jitter', `partner ${at(o)}, person ${at(p)}, ${W.turns.length} turns in 3 s, ${key}`); W.turns = []; } }
    for (const q of [p, o]) { const V = q.alive !== false && !calm && S.phase !== 'race' && (q.x + q.w < 4 || q.x > 956 || q.y + q.h < 4 || q.y > 536), k = q === p ? 'gone' : 'apart'; W[k] = V ? (W[k] || 0) + DT : 0; log.out = Math.max(log.out || 0, W[k]); if (W[k] > 2.5) { bug('apart', `${q === p ? 'the person' : 'the partner'} is out of the picture: partner ${at(o)}, person ${at(p)}`); W[k] = 0; } }
  };
  const seen = { bumps: [0, 0], team: 0 }, count = () => { const S = G.mst, s = S && S.stats; if (!s) return; for (const k of [0, 1]) if (s.bumps[k] > seen.bumps[k] && !(k === me && M.nap > 0)) { const q = G.players[k], id = `${k === me ? 'person' : 'partner'} ${S.phase} ${Math.round((q.x + S.cam.x) / 90) * 90} ${S.ph && S.ph.k != null ? S.ph.k : ''}`; log.spots[id] = (log.spots[id] || 0) + 1; if (log.spots[id] === (/holder/.test(kinds) || S.ph && S.ph.stage === 'top' ? 9 : 5) && kind !== 'none' && kind !== 'wait') bug('same spot', id); } seen.bumps = s.bumps.slice(); log.bumps = s.bumps.slice(); log.team = s.team; if (S.phase === 'race' && S.ph.wins && Math.max(...S.ph.wins) > 1) log.race = S.ph.wins[me] + '-' + S.ph.wins[1 - me]; };

  G.manual = true; G.clock = 0; G.tickN = 0; CPU.clock = 0; CPU.cfg.skill = skill; CPU.cfg.human = me; CPU.cfg.players = Two ? 2 : 1; G.cpuOn = Two ? [false, false] : [me !== 0, me !== 1];
  T.seed(seed * 1000 + kind.length * 10 + me); if (era === 'run') { P.loadLevel(T.index()); if (G.mode === 'ready') readyGo(); } else T.jump(T.TTH_ORDER.indexOf(era), { intro: false });
  // (--toss) where the two stood, once a second, and now and then one of them is back there
  const back = { old: [[], []], note: 0, next: 12, n: 0 }, putBack = S => {
    if (!['dino', 'henge', 'finale'].includes(S.phase) || S.ph.stage === 'top' || G.introT > 0 || S.cut || S.idle || S.celebT > 0) { back.next = Math.max(back.next, M.t + 3); if (S.cut) back.old = [[], []]; return; }
    if (M.t > back.note) { back.note = M.t + 1; for (const p of G.players) if (p.grounded) back.old[p.id].push([M.t, p.x + S.cam.x, p.y + S.cam.y]); }
    if (M.t < back.next) return; const id = R() < 0.5 ? 0 : 1, L = back.old[id].filter(q => M.t - q[0] > 3 && M.t - q[0] < 20), p = G.players[id], q = L[Math.floor(R() * L.length)]; back.next = M.t + window.__toss * (0.6 + R() * 0.8);
    if (!q || !p.grounded || p.hide || !p.alive || S.phase === 'finale' && (q[2] - S.cam.y > 480 || q[2] < S.cam.y)) return; p.x = q[1] - S.cam.x; p.y = q[2] - S.cam.y - 2; p.vx = p.vy = 0; p.grounded = false; back.n++;
  };
  // (--events) what is new on the screen; the picture follows 0.45 s later, with the light on and the words come to rest
  const EV = { seen: new Set(), due: 0, list: [], pics: [], last: '' }; window.__pull = () => EV.pics.splice(0);
  const events = () => {
    const S = G.mst; if (!S || !S.pops || G.mode !== 'play') return; const plain = s => String(s).replace(/<[^>]+>/g, '').replace(/[0-9]+/g, '#'), now = [];
    for (const q of S.pops) if (!(q.t < 0)) now.push('pop ' + plain(q.text)); if (S.news) now.push('news ' + plain(S.news.text)); if (S.say) now.push('thief ' + plain(S.say.text));
    S.hints.forEach((h, i) => { if (h && h.text) now.push('hint ' + (i === me ? 'person ' : 'other ') + plain(h.text)); }); CPU.bubbles.forEach(b => { if (b && b.text) now.push('bubble ' + plain(b.text)); });
    now.push('stage ' + [S.phase, S.ph && S.ph.stage || '', S.ph && S.ph.mode || '', S.ph && S.ph.state || '', S.cut ? 'cut ' + (S.cut.stage || S.cut.step || '') : '', S.idle ? 'idle' : '', S.celebT > 0 ? 'cheer' : ''].join(' '));
    for (const k of now) { const id = S.phase + k; if (EV.seen.has(id)) continue; EV.seen.add(id); EV.list.push(k); if (!EV.due) EV.due = M.t + 0.45; }
    if (EV.due && M.t > EV.due - 0.4 && G.tickN % 4 === 0) P.render(DT * 4);
    if (EV.due && M.t >= EV.due) { P.render(DT); EV.pics.push([S.phase, M.t, EV.list.splice(0).join(' | '), canvas.toDataURL('image/jpeg', 0.86)]); EV.due = 0; }
  };
  window.__go = until => {
    const n0 = G.room;
    for (; M.t < until;) {
      if (G.mode === 'ready') readyGo(); if (G.mode !== 'play') break; const S0 = G.mst;
      inStep = true; cpuApply(G.players[me], press()); if (Two) cpuApply(G.players[1 - me], Two.press()); P.step(DT); inStep = false; G.clock += DT; M.t += DT; if (Two) Two.M.t = M.t;
      if (window.__trace) window.__trace(S0, M);
      if (window.__toss && G.mode === 'play' && G.mst && G.mst.thief) putBack(G.mst);
      if (window.__pics) { for (const h of G.players) if (h.alive) P.heroAnim(h); P.updateParticles(DT); } if (window.__events) events();
      if (G.mode === 'play' && G.mst === S0) { count(); watch(); } const S = G.mst; if (S && S.phase) log.eras[S.phase] = (log.eras[S.phase] || 0) + DT;
      if (era !== 'run' && (S.cut && !window.__events || S.phase !== era || G.room !== n0)) return { over: true, t: M.t, mode: G.mode };
    }
    return { over: G.mode !== 'play', t: M.t, mode: G.mode, want: M.want };
  };
  window.__look = pic => { const S = G.mst; P.updateParticles(DT); P.render(DT); if (pic) { /* (words take their place at once: the last picture before this one may be 2 s old) */ if (S && S.pops) for (const q of S.pops) q.off = null; if (S && S.say) S.say.dy = null; P.render(DT); return canvas.toDataURL('image/jpeg', 0.88); } return S ? S.phase : ''; };
}

// reads along twice a second: words that nobody can read (on top of each other, cut off) for 1 s are a fault, with a picture
async function reading(page, era, kind, seat, seed, t, seen) {
  const found = await page.evaluate(() => { const g = __pipbo.G; if (g.mode !== 'play') return []; __pipbo.render(0.25); for (const q of (g.mst && g.mst.pops) || []) if (q.offT != null) q.offT -= 0.3; __words.length = 0; __pipbo.render(0.25); return __faults(); });
  for (const f of new Set(found)) {
    const k = f.replace(/\d+/g, '#'), q = seen[k] || (seen[k] = { n: 0, last: -9 }); if (q.bad) continue;
    if (t - q.last > 0.8) q.n = 0; q.last = t; if (++q.n < 2) continue;
    q.bad = true; fs.mkdirSync(words, { recursive: true }); const file = `${era}-${kind}-${seat}-s${seed}-${Math.round(t)}.jpg`;
    if (args.includes('--pics')) fs.writeFileSync(path.join(words, file), Buffer.from((await page.evaluate(() => document.getElementById('game').toDataURL('image/jpeg', 0.85))).split(',')[1], 'base64')); console.log(`WORDS ${f}  (${file})`);
  }
}
(async () => {
  const browser = await chromium.launch(), all = [], wins = {};
  const run = async (page0, era, kind, seat, seed) => {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errs = []; if (words) { await page.addInitScript(require('../words-check.js').listen); if (!args.includes('--pics')) await page.addInitScript(() => { const c = CanvasRenderingContext2D.prototype; for (const k of ['drawImage', 'fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'putImageData', 'clip']) c[k] = () => {}; }); } page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); page.on('console', m => { const t = m.text(); if (t.startsWith('T ')) console.log(t); else if (m.type() === 'error' || /Lighting is off|not defined|threw|failed/i.test(t)) errs.push(t.slice(0, 260)); });
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + (draw || shots || events ? '' : '?lumen=0'), { timeout: 180000 }); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded'); await page.evaluate(people, { era, kind, seat, seed, skill }); if (draw || shots || events) await page.evaluate(e => { window.__pics = true; window.__events = e; }, !!events); if (+opt('toss', 0)) await page.evaluate(t => { window.__toss = t; }, +opt('toss', 0)); if (opt('tail', '')) await page.evaluate(([k, js]) => { window.__tail = k; window.__more = js && (0, eval)(js); }, [opt('tail', ''), process.env.MORE || '']); if (process.env.TRACE) await page.evaluate(js => { window.__trace = (0, eval)(js); }, process.env.TRACE);
    let r = { t: 0 }, next = every; const step = words ? 0.5 : draw || (shots ? every : events ? 20 : 60), seen = {}, t0 = Date.now(); for (const d of [shots, events]) if (d) fs.mkdirSync(d, { recursive: true });
    for (let s = step; s <= max + step; s += step) { r = await page.evaluate(t => window.__go(t), Math.min(s, max));
      if (events) for (const [ph, t, text, pic] of await page.evaluate(() => window.__pull())) { const name = `${era === 'run' ? 'run-' : ''}${ph}-${kind}-${seat}-s${seed}-${t.toFixed(1).padStart(6, '0')}.jpg`; fs.writeFileSync(path.join(events, name), Buffer.from(pic.split(',')[1], 'base64')); fs.appendFileSync(path.join(events, 'events.txt'), name + '\t' + text + '\n'); }
      if (words) await reading(page, era, kind, seat, seed, r.t, seen); if (draw || shots) { const pic = shots && r.t >= next - 0.01; if (pic) next += every; const d = await page.evaluate(q => window.__look(q), !!pic); if (pic) fs.writeFileSync(path.join(shots, `${kind}-${seat}-s${seed}-${String(Math.round(r.t)).padStart(4, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); } if (r.over || r.t >= max) break; }
    const log = await page.evaluate(() => window.__log), bugs = [...errs.slice(0, 3).map(e => 'error ' + e), ...log.bugs]; if (!r.over && kind !== 'none') bugs.unshift('NOT DONE' + (r.want ? ' (would have pressed ' + JSON.stringify(r.want) + ')' : '')); if (r.over && kind === 'none' && era !== 'race') bugs.unshift('went on by itself');
    all.push({ era, kind, bugs, t: r.t }); if (log.race) (wins[`${skill} ${kind}`] = wins[`${skill} ${kind}`] || []).push(log.race); const times = whole ? ' | ' + Object.entries(log.eras).map(([k, v]) => k + ' ' + Math.round(v)).join(', ') : '';
    if (bugs.length || args.includes('--log') || whole) console.log(`${bugs.length ? 'FAULT' : 'ok   '} ${era.padEnd(8)} ${kind.padEnd(6)} as ${seat.padEnd(3)} s${String(seed).padEnd(3)} ${r.over ? 'over' : 'not over'} ${r.t.toFixed(0)} s, bumps person ${log.bumps[seat === 'bo' ? 1 : 0]} partner ${log.bumps[seat === 'bo' ? 0 : 1]} team ${log.team}, partner still ${log.still.toFixed(0)} s (${log.stillAt})${times}${bugs.map(b => '\n      ! ' + b).join('')}${whole ? ` [${Math.round((Date.now() - t0) / 1000)} s]` : ''}`);
    if (log.tail) console.log('      ' + log.tail.join('\n      ')); await page.close();
  };
  const jobs = eras.flatMap(e => kinds.flatMap(k => seats.flatMap(a => seeds.map(s => [e, k, a, s])))), work = async () => { while (jobs.length) await run(null, ...jobs.shift()); }; await Promise.all(Array.from({ length: +opt('jobs', 4) }, work)); await browser.close();
  for (const e of eras) { const q = all.filter(a => a.era === e), ts = q.filter(a => a.t < max).map(a => a.t).sort((a, b) => a - b); console.log(`--- ${e}: ${q.filter(a => !a.bugs.length).length} of ${q.length} without a fault, ${ts.length ? `${Math.round(ts[0])} to ${Math.round(ts[ts.length - 1])} s, half under ${Math.round(ts[ts.length >> 1])}` : 'none over'}`); }
  if (Object.keys(wins).length) console.log('races, person to computer: ' + Object.entries(wins).map(([k, v]) => k + ' ' + v.sort().join(' ')).join(' | '));
  process.exitCode = all.some(a => a.bugs.length) ? 1 : 0;
})();

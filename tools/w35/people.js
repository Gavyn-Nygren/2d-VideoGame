#!/usr/bin/env node
// 35-1 Moonwick Academy with a person-like player and the computer partner (1-player mode): one class at a time, or the whole
// level from the first class to graduation night. The person is told what a good player would press and changes it in his own way:
//   good    sees 0.2 s late that it is time to go       lag     0.35 to 1 s late (once under way both go on without a break)
//   slow    walks slowly, looks away for 2 to 5 s now and then            stand   stands about for 6 to 16 s, tapping a key now and then
//   ahead   runs on to the right without waiting; only after 3 s without getting anywhere does it look what there is to do
//   crowd   walks over to where the computer stands, again and again       back   turns round and walks back now and then
//   away    puts the controller down for 14 to 30 s, twice in every class  mash   presses random buttons a third of the time
//   tail    stays at the computer's heels for 8 to 20 s, then plays        lost   runs about, here and there, a third of the time
//   holder  holds one key down for 8 to 20 s, then plays for a while       chaos  nothing but random keys for 6 to 14 s, then plays
//   far     turns round and goes back a long way, 4 to 14 s, over whatever is there
//   hints   goes where a player would, but presses the wand key only while a hint on the screen names it
//   tap     waits for a hint, then does once and shortly what it says (0.3 to 0.6 s after it comes up; again after 2 s if it is still there)
//   hammer  as react, but hammers the action key six times a second for 8 to 20 s at a time
//   react   does everything 0.2 s late, all the time (but knows it: lets go of a key a little before the place it runs to; as the FINDER in glow it can't land on the narrow steps, that is the stand-in)
//   mix     another one of these every 8 to 20 s
//   idle    presses nothing at all: the class must NOT end, and nobody may be hurt (needs no --max: 60 s are enough)
// Usage: node tools/w35/people.js [class,class | all (each class by itself) | level (from start to finish)] [--styles=lag,slow] [--as=pip,bo]
//        [--seeds=1,2] [--max=400 (s for each class)] [--jobs=3] [--draw=5 (draws every 5 s, to find faults in the pictures)]
//        [--log=T0:T1:EVERY --expr="ph.mode" (st, ph; players in world px)] [--quiet (only the faults)] [--said]
//        [--keyboard (up and jump are the same key)] [--toss=25 (about every 25 s one of the two is set down somewhere in the picture where he stood before)]
//        [--leaps (who was somewhere else from one step to the next, and what the picture said)]
//        [--two (two people of this kind, no computer)]
//        [--words=0.25 (reads the picture every 0.25 s: words that can't be read, plain keys in hints, words over faces; js in tools/w35/words.js) --finds=<folder> (a picture of each)]
//        [--shots=<folder> --every=8 (pictures with the light on; needs --jobs=1 or 2)] [--at=g3 (exam)] [--root=<another copy>]
// Every step is checked. FAULT: an error, a hero without a place, a class that does not end, a hero out of the picture for more than 4 s,
// 60 s without getting on (180 s for people who don't try all the time), a computer that trembles. Notes: where the computer stood still for more than 12 s, how often who was hurt.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, flag = k => args.includes('--' + k);
const ORDER = ['broom', 'lift', 'cauldron', 'glow', 'morph', 'size', 'frostflame', 'shield', 'portal', 'beast', 'exam', 'duel'], ALL = ['good', 'lag', 'slow', 'stand', 'ahead', 'crowd', 'back', 'away', 'mash', 'tail', 'lost', 'holder', 'chaos', 'far', 'hints', 'tap', 'hammer', 'react', 'mix'];
const first = args.find(a => !a.startsWith('--')) || 'all', what = first === 'all' ? ORDER : first.split(','), styles = opt('styles', ALL.join(',')).split(','), seats = opt('as', 'pip,bo').split(','), seeds = opt('seeds', '1').split(',').map(Number), max = +opt('max', 400), draw = +opt('draw', 0), shots = opt('shots', ''), every = +opt('every', 8);
const root = path.resolve(opt('root', path.join(__dirname, '..', '..'))), log = opt('log', '-1:-1:1').split(':').map(Number), expr = opt('expr', '0');

// (runs in the page)
function people({ what, style: name, seat, seed, max, draw, log, expr, at, leaps, toss, keyboard, two, words }) {
  window.requestAnimationFrame = () => 0; for (const k of ['overlay', 'toast']) { const e = document.getElementById(k); if (e) e.style.display = 'none'; }
  const dice = s => { s = (s >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }, game = dice(seed * 7919 + 3), R = dice(seed * 104729 + seat * 77 + name.length * 13 + name.charCodeAt(0) + (two ? 5 : 0));
  Math.random = game; const P = window.__pipbo, G = P.G, DT = P.DT, T = P.MODES.wizschool.test, KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'], whole = what === 'level';
  const STY = ['good', 'lag', 'slow', 'stand', 'ahead', 'crowd', 'back', 'mash', 'tail', 'lost', 'holder', 'chaos', 'far', 'hammer', 'react'], cx = p => p.x + p.w / 2;
  let me = seat, style = name === 'mix' ? STY[Math.floor(R() * STY.length)] : name, H; const lag = name === 'good' ? 0.2 : 0.35 + R() * 0.45, patience = 2 + R() * 3;
  const fresh = () => ({ t: 0, look: R() * 2.5, change: 8 + R() * 12, spell: 2 + R() * 3, free: true, pause: 0, next: 3 + R() * 3, wild: null, q: [], best: -1e9, bestT: 0, comply: 0, off: [8 + R() * 16, 45 + R() * 30].map(a => [a, a + 14 + R() * 16]) }); H = fresh();
  // (--two: the other one is a person of this kind too, with a memory of its own)
  let other = { style: name === 'mix' ? STY[Math.floor(R() * STY.length)] : name, H: fresh() }; const swap = () => { const was = { style, H }; style = other.style; H = other.H; other = was; me = 1 - me; };
  const rnd = () => ({ left: R() < 0.3, right: R() < 0.35, jump: R() < 0.35, up: R() < 0.2, down: R() < 0.2, act: R() < 0.35 });
  const person = (p, o, dt) => {
    const st = G.mst, q = G.players[1 - me]; H.t += dt; if (name === 'idle' || H.t < H.look) return {};
    if (st.idle && !(style === 'away' && H.off.some(([a, b]) => H.t > a && H.t < b))) { H.wake = (H.wake || 0) + dt; return H.wake > 1.5 ? (H.wake = 0, { up: true }) : {}; }   // (Thimblewick sips her tea: a person who only waited presses something)
    if (name === 'mix' && (H.change -= dt) <= 0) { style = STY[Math.floor(R() * STY.length)]; H.change = 8 + R() * 12; H.wild = null; H.next = 1; }
    if (style === 'good' || style === 'lag') {   // (the start of every action comes late; a short tap is not lost, only late)
      const keys = o.left || o.right || o.jump || o.up || o.down || o.act, tap = o.act === 'tap' || o.jump === 'tap'; if (keys && H.idle > 0.3 && !(H.pause > 0) && !H.keep) H.pause = style === 'good' ? 0.15 + R() * 0.15 : lag * (0.7 + R() * 0.8); H.idle = keys ? 0 : (H.idle || 0) + dt;
      if (H.pause > 0) { H.pause -= dt; if (keys && (tap || !H.keep || !H.keep[2])) H.keep = [o, tap ? 1.5 * dt : o.jump ? 0.28 : 0.08, tap]; return {}; } if (H.keep && (H.keep[2] || !keys) && (H.keep[1] -= dt) > 0) return H.keep[0]; H.keep = null; return o;
    }
    if (style === 'react' || style === 'hammer') { const Q = H.q; Q.push(o); const l = Q.length > 24 ? Q.shift() : {}, d = p.grounded || o.left || o.right ? o : H.way || l; if (p.grounded) H.way = l;
      o = p.grounded ? l : Object.assign({}, l, { left: d.left, right: d.right }); if (style === 'react') return o; }   // (24 steps: 0.2 s; where a jump of their own goes they know before they jump)
    if (style === 'hammer') { H.spell -= dt; if (H.spell <= 0) { H.free = !H.free; H.spell = H.free ? 6 + R() * 8 : 8 + R() * 12; } return H.free ? o : Object.assign({}, o, { act: Math.floor(H.t * 12) % 2 === 0 }); }
    if (style === 'tap') {
      const h = st.hints[me], out = Object.assign({}, o, { act: false }); if (!h || !h.text.includes(window.wizKey(me, 'act'))) { H.see = null; return out; } if (H.see !== h.text) { H.see = h.text; H.wait = 0.3 + R() * 0.3; H.press = 0; }
      if (/hold/i.test(h.text)) { out.act = (H.wait -= dt) <= 0; return out; } if (H.press > 0) { H.press -= dt; out.act = true; } else if ((H.wait -= dt) <= 0) { H.press = 0.1; H.wait = 2; } return out;
    }
    if (style === 'far') { H.spell -= dt; if (H.spell <= 0) { H.free = !H.free; H.spell = H.free ? 8 + R() * 14 : 4 + R() * 10; } return H.free ? o : { left: true, jump: (Math.abs(p.vx) < 20 || R() < 0.02) && Math.floor(H.t * 4) % 2 === 0, act: R() < 0.01 }; }
    if (style === 'hints') {
      const h = st.hints[me], out = Object.assign({}, o, { act: false }); if (!h || h.t < 0.35 || !h.text.includes(window.wizKey(me, 'act'))) { H.beat = 0; return out; }
      H.beat = (H.beat || 0) + dt; out.act = /hold|then| and /i.test(h.text) ? o.act : H.beat % 0.45 < 0.1; return out;   // (more than one key, or a long press: as a look at the picture says)
    }
    if (style === 'away') return H.off.some(([a, b]) => H.t > a && H.t < b) ? {} : o;
    if (style === 'slow') { if (H.pause > 0) { H.pause -= dt; return {}; } H.next -= dt; if (H.next <= 0) { H.pause = 2 + R() * 3; H.next = 6 + R() * 7; } return !o.act && !o.down && Math.floor(H.t * 10) % 3 === 2 ? Object.assign({}, o, { left: false, right: false }) : o; }
    if (style === 'ahead') {
      const X = cx(p) + st.cam.x, Y = -(p.y + st.cam.y), far = Math.max(X, Y * 1.5); if (far > H.best + 20) { H.best = far; H.bestT = H.t; H.dull = 0; } if (H.comply > 0) { H.comply -= dt; if (H.comply <= 0) { H.best = far; H.bestT = H.t; } return o; } if (H.t - H.bestT > patience) H.comply = 4 + R() * 6 + 3 * (H.dull = (H.dull || 0) + 1);
      return { right: true, jump: Math.abs(p.vx) < 20 && Math.floor(H.t * 4) % 2 === 0, act: R() < 0.02 || !!(H.a && R() < 0.9) };
    }
    if (['stand', 'tail', 'lost', 'holder', 'chaos'].includes(style)) {
      H.spell -= dt; if (H.spell <= 0) { H.free = !H.free; H.spell = H.free ? 5 + R() * 8 : style === 'lost' ? 3 + R() * 5 : style === 'chaos' ? 6 + R() * 8 : style === 'stand' ? 6 + R() * 10 : 8 + R() * 12; H.key = KEYS[Math.floor(R() * 6)]; H.next = 0; } if (H.free) return o;
      if (style === 'holder') return { [H.key]: true }; H.next -= dt;
      if (style === 'stand') { if (H.next <= 0) { H.next = 1 + R() * 3; H.wild = { [KEYS[Math.floor(R() * 6)]]: true }; } return H.next > 0.9 && H.wild ? (H.next < 1.05 ? H.wild : {}) : {}; }
      if (style === 'lost' || style === 'chaos') { if (H.next <= 0) { H.next = style === 'lost' ? 0.4 + R() * 1.6 : 0.1 + R() * 0.8; H.wild = rnd(); if (style === 'lost') { const d = R(); H.wild.left = d < 0.45; H.wild.right = d > 0.55; } } return H.wild || {}; }
      const dx = cx(q) - cx(p); return { left: dx < -8, right: dx > 8, jump: q.y < p.y - 20 && Math.floor(H.t * 3) % 2 === 0 };
    }
    H.next -= dt; if (H.next <= 0) { H.next = 0.3 + R() * 0.9; const k = R(); H.wild = style === 'mash' ? (k < 0.33 ? rnd() : null) : k < 0.24 ? (style === 'crowd' ? { to: 1 } : { left: true, jump: R() < 0.2 }) : null; }
    if (H.wild && H.wild.to) return { left: cx(q) < cx(p) - 6, right: cx(q) > cx(p) + 6, jump: q.y < p.y - 20 && Math.floor(H.t * 3) % 2 === 0 }; return H.wild || o;
  };
  // (--keyboard: up and jump are one key there, so whoever turns a dial or climbs presses jump; without it they have a controller's stick)
  const kb = o => (keyboard && o.up ? Object.assign({}, o, { up: false, jump: o.up === 'tap' && !o.jump ? 'tap' : o.jump || true }) : o);
  P.CPU.filter = (p, o, dt) => { if (p.id === me) return kb(person(p, o, dt)); if (!two) return o; swap(); const r = kb(person(p, o, dt)); swap(); return r; }; P.CPU.skillOf = ['normal', 'normal']; P.CPU.errs.clear(); G.manual = true; G.cpuOn = [true, true];
  // the computer must take the other one for a person; the school counts as in 1-player mode (Thimblewick waits when this person is away)
  const B = P.CPU.brains.wizschool, O = window.__orig || (window.__orig = { think: B.think, say: window.cpuSay }), think = O.think; B.think = function (s, p, o, dt, info) {
    if (two && p.id !== me) { swap(); try { return B.think.call(this, s, p, o, dt, info); } finally { swap(); } }
    if (p.id === me && H.pause > 0 && s.sub) s.sub._hopT = 0; const run = () => think.call(this, s, p, o, dt, p.id === me && !two ? info : Object.assign({}, info, { partnerCpu: false })); if (p.id !== me || style !== 'react' && style !== 'hammer') return run();
    H.stop = Math.abs(p.vx) > 20 ? 0 : (H.stop || 0) + dt; if (s.sub && H.stop < 0.4) s.sub._hopT = 0; const x = p.x; if (p.grounded) p.x += p.vx * 0.2; try { return run(); } finally { p.x = x; }
  }; window.wizHumanIds = () => (two ? [0, 1] : [me]);
  if (window.wizDuEase) { const ease = O.ease || (O.ease = window.wizDuEase); window.wizDuEase = (sk, ph, id) => (id === me || two ? Object.assign({ pause: 0 }, sk) : ease(sk, ph, id)); }   // (a person doesn't ease off when he leads)
  const said = new Set(), say = O.say, asReal = f => { const on = G.cpuOn; G.cpuOn = two ? [false, false] : [me !== 0, me !== 1]; try { return f(); } finally { G.cpuOn = on; } }; window.cpuSay = (p, text, ...a) => asReal(() => { if (p && p.id !== me && !two) say(p, text, ...a); });
  // (the hints of a real game: the computer gets none of its own; and the picture of one, --words)
  const asks = window.__asks = {}, hint = O.hint || (O.hint = window.wizHint); window.wizHint = (st, id, text, o) => asReal(() => { if (text && (two || id === me)) asks[id + text] = [id, text]; return hint(st, id, text, o); });
  if (words && !O.boards) { O.boards = true; __boards(); }
  // (three pictures close together, the last one counts: in a game 60 a second the words have long moved out of each other's way)
  const read = last => { __seen.length = 0; if (P.updateParticles && last) P.updateParticles(words); if (G.mst.words) G.mst.words.at = G.clock - 1; asReal(() => P.render(DT * 2)); if (!last) return; const st = G.mst, at = `${st.phase} ${(now() - W.t0).toFixed(1)} s`; for (const f of new Set(__unread())) { const k = f.replace(/\d+/g, '#'), q = L.words[k] || (L.words[k] = { n: 0, at, f }); q.n++; if (q.n === 2) L.find = L.find || at.replace(/ /g, '-') + '-' + f.replace(/[^A-Za-z]+/g, '-').slice(0, 60); } };
  T.jump(whole ? 0 : what, { seed, intro: whole }); if (at && what === 'exam') T.examAt(at); G.cpuOn = [true, true];
  const L = window.__log = { bugs: [], notes: [], out: [], cls: [], leaps: [], words: {}, said }, C = () => G.players[1 - me]; let was = null, W, n = 0; const now = () => n * DT;
  const bug = (k, s) => { const c = G.mst.phase; if (L.bugs.filter(b => b.startsWith(k)).length < 5) L.bugs.push(`${k} [${c} ${(now() - W.t0).toFixed(1)} s] ${s}`); };
  const place = p => `${Math.round(p.x + G.mst.cam.x)},${Math.round(p.y + p.h + G.mst.cam.y)}`, pre = () => { try { const ph = G.mst.ph, v = T.WIZ_PHASES[G.mst.phase].progress; return v ? JSON.stringify(v(G.mst)) : ''; } catch (e) { return ''; } };
  const ks = i => { const k = P.CPU.last[i] || {}; return (k.left ? '<' : '') + (k.right ? '>' : '') + (k.jump || k.up ? '^' : '') + (k.down ? 'v' : '') + (k.act ? 'A' : '') || '-'; };
  const watch = () => {
    const st = G.mst, key = st.phase + (st.phaseNo || 0); if (!W || was !== key) { was = key; H = fresh(); other.H = fresh(); W = { t0: now(), key: '', keyT: now(), off: [0, 0], ax: 0, ay: 0, still: 0, turns: [], dir: 0, dirT: -9, jit: 0, oops: st.stats.oops.slice(), team: st.stats.team, ph: st.phase }; }
    const calm = st.cut || st.celebT > 0 || G.introT > 0 || (st.arriveT || 0) > 0; if (st.cut && !W.done) { W.done = true; const s = st.stats; L.cls.push(`${W.ph} ${(now() - W.t0).toFixed(0)} s, hurt ${s.oops[me] - W.oops[me]}+${s.oops[1 - me] - W.oops[1 - me]}+${s.team - W.team}${st.phase === 'duel' && s.duel ? ', ' + (s.duel.champ === me ? 'person won' : 'computer won') : ''}`); }
    for (const p of G.players) if (!isFinite(p.x + p.y + p.vx + p.vy)) { bug('no place', JSON.stringify([p.id, p.x, p.y, p.vx, p.vy])); G.mode = 'broken'; return; } if (calm) return;
    if (st.idle) { if (!W.tea) L.notes.push(`${st.phase} ${(now() - W.t0).toFixed(0)} s: tea time, person ${place(G.players[me])}, computer ${place(C())} (${style}) ${pre()}`); W.tea = true; W.keyT = now(); W.still = 0; return; } W.tea = false;
    if (leaps) G.players.forEach((p, i) => { const X = p.x + st.cam.x, Y = p.y + st.cam.y, q = W.at && W.at[i]; if (q && Math.hypot(X - q[0], Y - q[1]) > 40 && L.leaps.length < 40) L.leaps.push(`${st.phase}: ${i === me ? 'person' : 'computer'} ${Math.round(q[0])},${Math.round(q[1])} -> ${Math.round(X)},${Math.round(Y)} at ${(now() - W.t0).toFixed(1)} s, words: ${(st.pops || []).filter(w => w.t < 0.1).map(w => w.text).join(' / ')}`); (W.at || (W.at = []))[i] = [X, Y]; });
    const V = Cam.view(), hid = st.hid || [0, 0]; G.players.forEach((p, i) => { const off = !hid[i] && (p.x + p.w < V.x - 4 || p.x > V.x + V.w + 4 || p.y + p.h < V.y - 30 || p.y > V.y + V.h + 20); W.off[i] = off ? W.off[i] + DT : 0; if (W.off[i] > 4) { bug('out of sight', `${i === me ? 'person' : 'computer'} at ${place(p)}, picture ${Math.round(V.x + st.cam.x)}..${Math.round(V.x + V.w + st.cam.x)}, ${Math.round(V.y + st.cam.y)}..${Math.round(V.y + V.h + st.cam.y)}`); W.off[i] = -20; } });
    if (n % 30 === 0) { const f = pre() + (T.WIZ_PHASES[st.phase].hudText ? T.WIZ_PHASES[st.phase].hudText(st) : ''), x = Math.round(Math.max(st.cam.x, -st.cam.y) / 150); if (f !== W.key || x > (W.cam || 0)) { W.key = f; W.cam = Math.max(x, W.cam || 0); W.keyT = now(); } else if (now() - W.keyT > (['good', 'lag', 'slow'].includes(name) ? 60 : 180) && name !== 'idle' && st.phase !== 'duel') { bug('not getting on', `${f}, person ${place(G.players[me])}, computer ${place(C())}, ${style}`); W.keyT = now(); } }
    const c = C(), k = P.CPU.last[c.id] || {}, d = two ? 0 : k.left ? -1 : k.right ? 1 : 0; if (d && c.grounded) { if (W.dir && d !== W.dir && now() - W.dirT < 0.25) { W.turns.push([now(), c.x]); while (W.turns[0][0] < now() - 3) W.turns.shift(); if (W.turns.length > 8 && Math.max(...W.turns.map(q => q[1])) - Math.min(...W.turns.map(q => q[1])) < 60) { bug('trembles', `computer at ${place(c)}, person ${place(G.players[me])}`); W.turns = []; } } W.dir = d; W.dirT = now(); }
    const x = c.x + st.cam.x, y = c.y + st.cam.y; if (Math.hypot(x - W.ax, y - W.ay) > 26) { if (W.still > 12) L.notes.push(`${st.phase} ${(now() - W.t0 - W.still).toFixed(0)}-${(now() - W.t0).toFixed(0)} s: computer stood at ${Math.round(W.ax)},${Math.round(W.ay + c.h)}, person ${place(G.players[me])} (${style}) ${pre()}`); W.ax = x; W.ay = y; W.still = 0; } else W.still += DT;
  };
  // (--toss: set down on a spot of this picture where the same hero stood before)
  let tossT = 4; const throwOne = () => {
    const st = G.mst, cam = st.cam; if (!W || st.cut || st.celebT > 0 || G.introT > 0) return; const S = W.spots || (W.spots = []);
    if (n % 30 === 0) for (const p of G.players) if (p.grounded) { S.push([p.x + cam.x, p.y + cam.y, p.id]); if (S.length > 400) S.shift(); }
    if ((tossT -= DT) > 0) return; tossT = toss * (0.5 + R()); const p = G.players[R() < 0.5 ? 0 : 1], l = S.filter(q => q[2] === p.id && q[0] > cam.x + 10 && q[0] < cam.x + 900 && q[1] > cam.y && q[1] < cam.y + 500), q = l[Math.floor(R() * l.length)];
    if (q) { Object.assign(p, { x: q[0] - cam.x, y: q[1] - cam.y - 2, vx: 0, vy: 0, grounded: false }); W.at = null; }
  };
  window.__go = secs => {
    const until = now() + secs; for (; now() < until && G.mode === 'play' && !(W && W.done && !whole) && now() - (W ? W.t0 : 0) < max; n++) {
      P.step(DT); G.clock += DT; if (toss) throwOne(); if (window.__pics) { for (const p of G.players) if (p.alive) P.heroAnim(p); if (n % 2) P.updateParticles(DT * 2); } watch(); if (words && (n % Math.round(words / DT) + 4) % Math.round(words / DT) <= 4 && n % 2 === 0) { read(n % Math.round(words / DT) === 0); if (L.find) break; } if (draw && n % Math.round(draw / DT) === 0) P.render(1 / 60);
      const t = now() - W.t0; if (t >= log[0] && t <= log[1] && n % Math.round(log[2] / DT) === 0) { const st = G.mst, ph = st.ph; for (const p of G.players) { p.x += st.cam.x; p.y += st.cam.y; } let v; try { v = JSON.stringify(eval(expr)); } catch (e) { v = e.message; } for (const p of G.players) { p.x -= st.cam.x; p.y -= st.cam.y; } L.out.push(`${t.toFixed(1)} person ${place(G.players[me])} computer ${place(C())} ${ks(me)} ${ks(1 - me)} ${v}`); }
    }
    const find = L.find; L.find = null; if (find) return { find };
    const end = G.mode !== 'play' || W.done && !whole, late = !end && now() - W.t0 >= max; return { t: now(), end, late, mode: G.mode, where: `${G.mst.phase} ${W.key}, person ${place(G.players[me])}, computer ${place(C())}`, sum: Math.round(G.players[0].x * 31 + G.players[1].x * 7 + G.players[0].y), bugs: L.bugs, notes: L.notes, leaps: L.leaps, out: L.out, cls: L.cls, words: Object.values(L.words), keys: words ? Object.values(asks).map(([i, t]) => [__plainKeys(i, t), t]).filter(q => q[0]).map(q => `the key ${q[0]} is not a key cap: ${q[1]}`) : [], said: [...said], errs: [...P.CPU.errs], oops: G.mst.stats.oops.concat(G.mst.stats.team) };
  };
}

(async () => {
  const browser = await chromium.launch(shots ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}), all = [], Finds = [];
  const run = async (W, cls, style, as, seed) => {   // (W: this worker's page, used again as long as nothing goes wrong)
    let page = W.page; const errs = W.errs || (W.errs = []); if (!page) { page = W.page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); page.on('console', m => (m.type() === 'error' || /Lighting is off|is not defined/.test(m.text())) && errs.push(m.text().slice(0, 300)));
    if (opt('words', '')) await page.addInitScript(require('./words.js').listen);
    await page.goto('file://' + path.join(root, 'index.html') + (shots ? '?lumen=1' : '?lumen=0')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); if (shots) await page.waitForFunction(() => document.fonts.status === 'loaded'); } errs.length = 0;
    await page.evaluate(people, { what: cls, style, seat: as === 'bo' ? 1 : 0, seed, max: style === 'idle' ? 60 : ['good', 'lag', 'slow'].includes(style) ? max : max * 1.6, draw, log, expr, at: opt('at', ''), leaps: flag('leaps'), toss: +opt('toss', 0), keyboard: flag('keyboard'), two: flag('two'), words: +opt('words', 0) }); if (shots) await page.evaluate(() => { window.__pics = true; });
    let r, i = 0; for (;;) { r = await page.evaluate(s => window.__go(s), shots ? every : 20); if (r.find) { if (opt('finds', '')) { fs.mkdirSync(opt('finds', ''), { recursive: true }); await page.screenshot({ path: path.join(opt('finds', ''), `${style}-${as}-${r.find}.jpg`), type: 'jpeg', quality: 82 }); } continue; } if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.evaluate(() => { for (let k = 0; k < 3; k++) window.__pipbo.render(1 / 30); }); await page.screenshot({ path: path.join(shots, `${cls}-${style}-${as}-s${seed}-${String(++i).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 82 }); } if (r.end || r.late) break; }
    const bugs = [...errs.slice(0, 3).map(e => 'error ' + e), ...r.errs.map(e => 'error in the computer ' + e), ...r.bugs]; if (style === 'idle') { if (r.end) bugs.push('ended all by itself'); if (r.oops.some(q => q)) bugs.push('hurt while nobody plays ' + r.oops); } else if (r.late) bugs.unshift('NOT DONE ' + r.where);
    for (const w of r.words) if (w.n > 1) Finds.push([cls, w]); for (const k of r.keys) if (!Finds.some(q => q[1].f === k)) Finds.push([cls, { n: 1, at: '', f: k }]);
    all.push({ cls, bugs, key: r.sum + '|' + r.t }); if (bugs.length || shots || cls === 'level') { await page.close(); W.page = null; } for (const l of r.leaps) console.log(`leap ${style} ${as} s${seed} ` + l); if (flag('quiet') && !bugs.length) return;
    console.log(`${bugs.length ? 'FAULT' : 'ok   '} ${cls.padEnd(10)} ${style.padEnd(6)} as ${as.padEnd(3)} s${String(seed).padEnd(3)} ${r.t.toFixed(0)} s | ${r.cls.join('; ')}`); for (const b of bugs) console.log('      ! ' + b); if (!flag('quiet')) for (const b of r.notes.slice(0, 6)) console.log('      . ' + b); for (const b of r.out) console.log('      ' + b); if (flag('said')) console.log('      says: ' + r.said.join(' / '));
  };
  const jobs = seeds.flatMap(s => styles.flatMap(k => seats.flatMap(a => what.map(w => [w, k, a, s])))), work = async () => { const W = {}; while (jobs.length) await run(W, ...jobs.shift()); };
  await Promise.all(Array.from({ length: +opt('jobs', 3) }, work)); await browser.close(); const ok = all.filter(a => !a.bugs.length).length;
  if (opt('words', '')) { const M = {}; for (const [c, w] of Finds) { const k = c + w.f.replace(/\d+/g, '#'), q = M[k] || (M[k] = { c, f: w.f, at: w.at, n: 0, runs: 0 }); q.n += w.n; q.runs++; } for (const q of Object.values(M).sort((a, b) => (a.c === b.c ? b.n - a.n : ORDER.indexOf(a.c) - ORDER.indexOf(b.c)))) console.log(`${q.c.padEnd(10)} ${String(q.n).padStart(4)}x in ${q.runs} runs, first ${q.at}: ${q.f}`); }
  console.log(`--- ${ok} of ${all.length} runs without a fault, ${new Set(all.map(a => a.cls + a.key)).size} different ones`); process.exitCode = ok < all.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(2); });

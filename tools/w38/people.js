#!/usr/bin/env node
// World 38 as a person plays it beside the computer: whole levels, from the first step to the results card.
// The person is simulated: it knows what a good player would press (the level's own plan, which also feeds the prompts), and
// each style spoils that in its own way. The computer only knows that a person sits there.
//   good    a little late, now and then a wrong key        lag     takes 0.4 to 1 s to notice that there is something to do
//   slow    looks away for 2 to 5 s now and then            ahead   goes on without looking back; only after 4 s without getting anywhere
//   crowd   goes to where the computer is, again and again          does it look what there is to do
//   back    turns round now and then                        away    puts the controller down for 14 to 34 s, twice
//   mash    presses random keys a third of the time         lost    wanders about, here and there, a third of the time
//   hold    keeps one key down for 5 to 14 s, then plays    tail    stays at the computer's heels, then plays for a while
//   fickle  lets go of a held key too early                 noact   uses its action only when it was asked to for 3 s
//   early   hammers the action button all the way, whether it is any use or not
//   signs   doesn't know the level: goes on (up the wall, to the right, along the duct) and otherwise only does what the prompts say;
//           after 8 s without getting anywhere it tries things for 2 s.
//   delay   does everything a quarter of a second after the computer would, so it keeps overshooting (not part of the usual lot)
//   mix     another one of these every 8 to 20 s
//
//   node tools/w38/people.js 38-1,38-2 [--styles=good,lag] [--who=0,1] [--seeds=1,2] [--max=700] [--skill=normal]
//     --from="js"      run first (G, P, st), to start further on: --from="MODES.spyvault.at(st,2,0)"
//     --until="js"     the run is over as soon as this is true
//     --stuck=90       secs without getting on after which a run is given up; its last moments are printed
//     --two=lag        two people and no computer: the other one is of this kind
//     --sharp          jumps and ducks on the very spot in 38-2 (else 0.18 to 0.42 s after the hint)
//     --where          38-2: at the end, where people and the computer were zapped or tripped, the worst places first
//     --slow=30        stops of at least this many secs are listed           --trace=1 --show="js"  a line every so many secs
//     --shots=<dir> --every=8   a picture every so many secs of play         --quiet   only the runs with something to say
//     --live=6         the game's own loop over http with the painters, as on the web page (6 steps for every one it asks for / 3);
//                      it stands still while they paint what is on the screen or just outside it
// One line per run: how it ended, slips and the like, how often the computer's keys trembled (flicks a minute, the worst second), stops.
'use strict';
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const root = path.resolve(opt('root', path.join(__dirname, '../..'))), codes = (args.find(a => !a.startsWith('--')) || '38-1,38-2,38-3,38-4').split(',');
const styles = opt('styles', 'good,lag,slow,ahead,crowd,back,away,mash,lost,hold,tail,fickle,noact,early,signs,mix').split(','), who = opt('who', '0,1').split(',').map(Number), seeds = opt('seeds', '1').split(',').map(Number);
const sharp = args.includes('--sharp'), shots = opt('shots', ''), every = +opt('every', 8), live = +opt('live', 0), quiet = args.includes('--quiet');
const cfg = { max: +opt('max', 700), skill: opt('skill', 'normal'), from: opt('from', ''), until: opt('until', ''), two: opt('two', ''), stuck: +opt('stuck', 90), slow: +opt('slow', 30), trace: +opt('trace', 0), show: opt('show', ''), live };

// ---------- everything below runs in the page
function setUp() {
  const KEYS = ['left', 'right', 'jump', 'down', 'act'], ALL = ['good', 'lag', 'slow', 'ahead', 'crowd', 'back', 'mash', 'lost', 'hold', 'tail', 'fickle', 'noact', 'early'], R = Math.random, rnd = (a, b) => a + (b - a) * R();
  // where the two are, on one plane for every level (y grows down)
  const spot = (st, id) => {
    if (st.mode === 'spyboat') return id ? st.aim : { x: st.u, y: 0 }; const a = st.ag && st.ag[id]; if (!a) return { x: 0, y: 0 };
    if (st.mode === 'spyclimb') return st.state === 'ride' ? { x: a.o, y: 0 } : { x: a.x, y: -a.h }; if (st.mode === 'spyvault') return { x: a.x, y: -a.y }; return st.pl && st.pl.a ? { x: st.pl.a[id].x, y: st.pl.a[id].up } : { x: a.x, y: a.y };
  };
  // how far the pair has come, in one number
  const prog = st => {
    if (st.mode === 'spyclimb') return st.state === 'ride' ? 2e4 + st.cr.d : st.state === 'fly' ? 4e4 + st.ft * 100 : st.state === 'cut' ? 5e4 + st.cut * 1000 : st.state === 'in' ? 6e4 + st.endT * 100 : Math.min(st.ag[0].h, st.ag[1].h) + (st.sg ? 200 + (st.sg.t || 0) * 30 : 0) + (st.bg ? st.bg.n * 20 : 0);
    if (st.mode === 'spyvault') return st.state === 'run' ? 9e5 + Math.min(st.ag[0].x, st.ag[1].x) : st.state === 'leap' ? 1e6 + st.endT * 100 : st.k * 1e5 + (st.ag[0].step + st.ag[1].step) * 1000 + (st.eye ? st.eye.n * 300 + st.eye.dead * 100 : 0) + Math.min(st.ag[0].x, st.ag[1].x) / 10;
    if (st.mode === 'spyvents') return st.pl ? 9e5 + st.pl.y : st.state === 'splash' ? 1e6 + st.endT * 100 : st.k * 1e5 + (st.ag[0].step + st.ag[1].step) * 1000 + (st.hack ? st.hack.i * 60 : 0);
    const s = st.sub, eyes = s ? (s.st === 'dead' ? 5000 : s.ph * 1000 + (3 - (s.eye[s.hot] || 0)) * 200 + (s.st === 'mouth' ? 3200 + (5 - s.mhp) * 200 : 0)) : 0; return (st.dawn ? 2e5 : 0) + (s ? 11e4 : st.d) + eyes + (st.dawn ? st.d : 0) + (st.plane && st.plane.t ? st.plane.t * 100 : 0);
  };
  // the counters that say something went wrong for the players
  const fails = st => { const s = st.stats || {}; return Object.entries({ slips: s.slips, spotted: s.spotted, bumps: s.bumps, zaps: s.zaps, trips: s.trips, flat: s.flat, locks: s.locks, heard: s.heard, caught: s.caught, burnt: s.burnt, wrong: s.wrong, hits: s.hits, sunk: s.sunk }).filter(q => q[1]).map(q => q.join(' ')).join(', '); };

  class Person {
    constructor(id, style, mode) {
      this.id = id; this.name = style; this.mode = mode; this.S = {}; this.t = 0; this.look = rnd(0, 2.5); this.off = [rnd(10, 45), rnd(60, 110)].map(a => [a, a + rnd(14, 34)]); this.patience = rnd(3, 6);
      this.style = style === 'mix' ? ALL[Math.floor(R() * ALL.length)] : style; this.change = rnd(8, 20); this.next = rnd(1, 4); this.pause = 0; this.idle = 1; this.free = true; this.spell = rnd(2, 7); this.best = -1e9; this.bestT = 0; this.comply = 0; this.asked = 0; this.heldT = 0; this.q = []; this.lagT = rnd(0.12, 0.28); this.hist = [];
    }
    keys(st, dt) {
      const p = G.players[this.id], o = G.players[1 - this.id], brain = CPU.brains[this.mode], info = Object.assign(cpuInfo(p), { partnerCpu: false }); this.t += dt; if (G.introT > 0) return {}; if (!this.on || this.room !== G.room) { this.on = true; this.room = G.room; if (brain.reset) brain.reset(this.S, p, info); }
      if (st.waiting) { this.brk = (this.brk || 0) + dt; return this.brk > 2 && this.name !== 'away' || this.brk > 9 ? { act: true } : {}; } this.brk = 0; // ("take a break": it presses something and goes on)
      const want = brain.think(this.S, p, o, dt, info) || {}; if (this.t < this.look) return {};
      if (this.name === 'mix' && (this.change -= dt) <= 0) { this.style = ALL[Math.floor(R() * ALL.length)]; this.change = rnd(8, 20); this.wild = null; this.next = 1; this.free = true; this.spell = 3; }
      const k = this[this.style] ? this[this.style](want, st, dt) : this.good(want, st, dt); return this.mode === 'spyvault' && this.name !== 'signs' && !window.__sharp ? this.hands(k, st) : k;
    }
    // jumps and ducks in 38-2: nobody does them on the very spot the brain picks. They see the hint (or, later on, the thing itself
    // from as far away) and press 0.18 to 0.42 s after that. --sharp switches that off
    hands(k, st) {
      const M = MODES.spyvault, a = st.ag[this.id], q = M.plan(st).ag[this.id], run = st.state === 'run'; if (!run && st.state !== 'go') return k;
      // (the mirror goes up when the hint says so, well before the beam)
      if (!run && this.id === 0 && M.S.cue && (q.why === 'hold' && a.x > q.spot - 95 && a.x < q.spot || q.why === 'shield' && a.x > q.to - 200 && a.x < q.to - 6)) { if (!a.mirror) { const n = 'm' + q.step; if (this.up !== n) { this.up = n; this.upT = this.t + rnd(0.18, 0.42); } return this.t > this.upT ? Object.assign({}, k, { act: true, jump: false, down: false }) : Object.assign({}, k, { act: false }); } return Object.assign({}, k, { act: true }); }
      if (a.mirror || q.mirror) return k;
      let z = null, key = ''; if (run ? q.next && q.nextD > -30 && q.nextD < (M.S.cue || 190) : false) { z = q.next === 'jump' ? 'jump' : 'down'; key = 'r' + Math.round(a.x + q.nextD); }
      else if (!run && q.why === 'jump' && a.x > q.jumpAt - (M.S.cue ? 48 : 90) && a.x < q.jumpAt + (M.S.cue ? 30 : 50)) { z = 'jump'; key = 'j' + q.step; } else if (!run && q.why === 'duck' && a.x > q.to - 190 && a.x < q.to - 6) { z = 'down'; key = 'd' + q.step; }
      if (!run && q.why !== 'jump' && q.why !== 'duck') return k; const o = Object.assign({}, k, { jump: false, down: false }); if (!z) { this.cue = null; return o; }
      if (!this.cue || Math.abs(parseInt(this.cue.key.slice(1), 10) - parseInt(key.slice(1), 10)) > 3 || this.cue.key[0] !== key[0]) this.cue = { key, t: this.t + rnd(0.18, 0.42) }; const u = this.t - this.cue.t; if (u >= 0 && (z === 'down' ? !run || u < 0.3 : u < 0.12)) o[z] = true; else if (z === 'jump' && u > 0.9) this.cue = null;
      return o;
    }
    any(k) { return !!k.up || KEYS.some(z => k[z]); }
    // (a new wish takes a moment to reach the hands; what goes on goes on without a break)
    late(k, dt, a, b) {
      const on = this.any(k);
      if (on && this.idle > 0.3) this.pause = rnd(a, b);
      if (on) { this.idle = 0; this.tap = this.pause > 0 ? k : null; } else this.idle += dt;
      if (this.pause > 0) { this.pause -= dt; if (this.pause <= 0 && this.tap && !on) this.tapT = 0.08; return {}; }
      if (this.tapT > 0 && this.tap) { this.tapT -= dt; return this.tap; } // (a short press asked for while the hands were still slow comes a little later)
      return on ? k : {};
    }
    good(k, st, dt) { if ((this.next -= dt) <= 0) { this.next = rnd(2, 7); this.wrong = rnd(0.06, 0.25); this.wrongK = KEYS[Math.floor(R() * 5)]; } if (this.wrong > 0) { this.wrong -= dt; return { [this.wrongK]: true }; } return this.late(k, dt, 0.1, 0.3); }
    delay(k) { this.line = this.line || []; this.line.push([this.t, k]); while (this.line.length > 1 && this.line[1][0] <= this.t - 0.25) this.line.shift(); return this.line[0][0] <= this.t - 0.25 ? this.line[0][1] : {}; }
    lag(k, st, dt) { return this.late(k, dt, 0.4, 1); }
    slow(k, st, dt) { if (this.pause2 > 0) { this.pause2 -= dt; return {}; } if ((this.next -= dt) <= 0) { this.pause2 = rnd(2, 5); this.next = rnd(6, 13); } return this.late(k, dt, 0.2, 0.6); }
    away(k, st, dt) { return this.off.some(([a, b]) => this.t > a && this.t < b) ? {} : this.late(k, dt, 0.1, 0.4); }
    mash(k, st, dt) { if ((this.next -= dt) <= 0) { this.next = rnd(0.2, 0.9); this.wild = R() < 0.33 ? Object.fromEntries(KEYS.map(z => [z, R() < 0.35])) : null; } return this.wild || this.late(k, dt, 0.1, 0.4); }
    lost(k, st, dt) { if ((this.spell -= dt) <= 0) { this.free = !this.free; this.spell = this.free ? rnd(6, 13) : rnd(3, 8); } if (this.free) return this.late(k, dt, 0.2, 0.5); if ((this.next -= dt) <= 0) { this.next = rnd(0.4, 2); const d = R(), e = R(); this.wild = { left: d < 0.35, right: d > 0.65, jump: e < 0.3, down: e > 0.75, act: R() < 0.2 }; } return this.wild || {}; }
    hold(k, st, dt) { if ((this.spell -= dt) <= 0) { this.free = !this.free; this.spell = this.free ? rnd(6, 14) : rnd(5, 14); this.key = KEYS[Math.floor(R() * 5)]; } return this.free ? this.late(k, dt, 0.1, 0.4) : { [this.key]: true }; }
    back(k, st, dt) { if ((this.next -= dt) <= 0) { this.next = rnd(0.5, 1.6); this.wild = R() < 0.2 ? { spyclimb: { down: true }, spyvault: { left: true, jump: R() < 0.2 }, spyvents: { left: k.right, right: k.left, jump: k.down, down: k.jump }, spyboat: this.id ? { left: k.right, right: k.left, jump: k.down, down: k.jump } : { left: true } }[this.mode] : null; } return this.wild || this.late(k, dt, 0.1, 0.4); }
    fickle(k, st, dt) { this.heldT = k.act ? this.heldT + dt : 0; if (k.act && this.heldT > (this.hN || 1.5)) { this.heldT = -rnd(0.3, 1.2); this.hN = rnd(0.5, 3); } if (this.heldT < 0) { this.heldT += dt * 2; return Object.assign({}, k, { act: false }); } return this.late(k, dt, 0.1, 0.4); }
    noact(k, st, dt) { this.asked = k.act ? this.asked + dt : Math.max(0, this.asked - dt * 0.5); const r = this.late(k, dt, 0.1, 0.4); return k.act && this.asked < 3 ? Object.assign({}, r, { act: false }) : r; }
    early(k, st, dt) { const r = this.late(k, dt, 0.05, 0.2); return st.hack && st.hack.who === this.id || this.t % 0.4 > 0.15 ? r : Object.assign({}, r, { act: true }); }
    signs(k, st, dt) {
      const m = this.mode, stats = JSON.stringify(st.stats || {}).length + fails(st), now = prog(st);
      if ((this.lookT = (this.lookT || 0) - dt) <= 0) { this.lookT = 0.1; const was = this.sign; this.sign = null; const pr = HUD.prompt, g = ctx, me = this; HUD.prompt = (id, what, str) => { if (id === me.id) me.sign = [[].concat(what)[0], str, str === 'This way' ? what[1] : null]; }; if (m === 'spyclimb' || m === 'spyboat') st.pl = MODES[m].plan(st); ctx = Quill.none.getContext('2d'); try { drawHook('hud'); } finally { ctx = g; HUD.prompt = pr; } if (this.sign && !(was && was[0] === this.sign[0] && was[1] === this.sign[1])) this.seenT = -rnd(0.2, 0.5); if (this.sign) shown[this.sign.join(' ')] = (shown[this.sign.join(' ')] || 0) + 1; }
      this.seenT = (this.seenT || 0) + dt; if (now > this.best + 15 || now < this.best - 500) { this.best = now; this.bestT = this.t; } if (stats !== this.was) { if (this.was && this.fl !== fails(st)) this.shy = rnd(0.5, 2); this.was = stats; this.fl = fails(st); } this.shy = (this.shy || 0) - dt;
      if (m === 'spyvents' && st.hack && st.hack.who === this.id || m === 'spyvault' && st.state !== 'go' && st.state !== 'run') return this.late(k, dt, 0.1, 0.4);
      const idle = this.t - this.bestT; if (idle > 8 && idle % 10 > 8) { if ((this.next -= dt) <= 0) { this.next = rnd(0.3, 0.8); this.wild = { [KEYS[Math.floor(R() * 5)]]: true }; } return this.wild || {}; }
      // ("Hold", "Hold mirror", "Clamp": it keeps the button down for 5 s or until it is told something else, and walks on under the mirror)
      if (m === 'spyvault' && st.state === 'run') return this.hands({ right: true }, st); // (by the chase it knows how to jump and slide)
      if (this.sign && this.seenT > 0 && this.sign[0] === 'act' && /hold|clamp|cover/i.test(this.sign[1])) { // ("Hold: swap" too)
         this.gripT = 5; this.gripM = /mirror/.test(this.sign[1]); } else if (this.sign && this.seenT > 0 && this.sign[1] !== 'Tilt') this.gripT = 0;
      if (this.sign && this.sign[1] === 'Let go') { this.gripT = 0; return { right: true }; }
      if (m === 'spyvault' && this.gripM && this.gripT > 0) { const w = MODES[m].plan(st).ag[this.id].why; if (this.sign && this.sign[1] === 'Walk on') return { act: true, right: true }; if (!['hold', 'aim', 'shield', 'through', 'swap'].includes(w)) this.gripT = 0; }
      if (this.gripT > 0 && !(this.sign && this.seenT > 0 && this.sign[1] === 'Tilt')) { this.gripT -= dt; const q = m === 'spyvault' && this.gripM ? MODES[m].plan(st).ag[this.id] : null, d = q ? (q.spot != null ? q.spot - st.ag[this.id].x : 99) : 0; return { act: true, right: d > 8, left: d < -8 }; }
      if (this.sign && this.seenT > 0) { const go = m === 'spyvault' && this.sign[0] !== 'left' && this.sign[0] !== 'act', hold = this.sign[0] !== 'act' && !/tap|jump|tilt/i.test(this.sign[1]), tilt = this.sign[1] === 'Tilt'; if (tilt) { this.gripT = 5; this.gripM = true; } if (tilt) return { act: true, [this.sign[0]]: this.seenT % 0.5 < 0.25 }; return hold || (this.sign[1] === 'Tap!' ? this.seenT % 0.32 < 0.11 : this.seenT % 0.5 < 0.25) ? { [this.sign[0]]: true, ...(this.sign[2] ? { [this.sign[2]]: true } : {}), ...(go ? { right: true } : {}) } : go ? { right: true } : {}; }
      if (this.sign && !/jump|slide|run/i.test(this.sign[1])) return {}; // (a new hint: it stops and reads)
      if (m === 'spyvault' && !st.ag[this.id].ground) return { right: true }; // (nobody lets go in the middle of a jump)
      if (this.shy > 0) return {};
      if (m === 'spyclimb') { const a = st.ag[this.id], q = st.pl[this.id]; if (st.state !== 'go') return {}; this.upT = a.h > (this.upH || -1e9) + 4 ? 0 : (this.upT || 0) + dt; if (!this.upT) this.upH = a.h; if (a.h < this.upH - 90) this.upH = a.h; return this.upT > 0.6 && !q.why ? Object.assign({}, k, { act: false }) : { jump: true }; } // (stone overhead: it sees the way round)
      if (m === 'spyvault') { const q = MODES[m].plan(st).ag[this.id], d = q && q.spot != null && ['hold', 'aim', 'lever', 'dodge'].includes(q.why) ? q.spot - st.ag[this.id].x : 99; return Math.abs(d) < 8 ? {} : d < 0 ? { left: true } : { right: true }; } // (the ring on the floor is a sign too)
      return Object.assign({}, k, { act: false });
    }
    toward(st) { const a = spot(st, this.id), b = spot(st, 1 - this.id), n = 14; return { left: b.x < a.x - n, right: b.x > a.x + n, jump: b.y < a.y - n && (this.mode !== 'spyvault' || Math.floor(this.t * 2) % 2 === 0), down: b.y > a.y + n && this.mode !== 'spyvault' }; }
    crowd(k, st, dt) { if ((this.next -= dt) <= 0) { this.next = rnd(0.6, 2.2); this.wild = R() < 0.35; } return this.wild ? (this.mode === 'spyboat' ? this.wildBoat(k, st) : this.toward(st)) : this.late(k, dt, 0.1, 0.4); }
    tail(k, st, dt) { if ((this.spell -= dt) <= 0) { this.free = !this.free; this.spell = this.free ? rnd(8, 14) : rnd(12, 24); } return this.free ? this.late(k, dt, 0.1, 0.4) : this.mode === 'spyboat' ? this.wildBoat(k, st) : this.toward(st); }
    wildBoat(k) { return this.id ? { act: true, left: Math.sin(this.t * 1.7) < -0.3, right: Math.sin(this.t * 1.7) > 0.3, jump: Math.sin(this.t * 1.1) < -0.5, down: Math.sin(this.t * 1.1) > 0.5 } : { left: k.right && R() < 0.8, right: k.left && R() < 0.8 }; }
    ahead(k, st, dt) { // goes its own way; looks what there is to do when it gets nowhere, or after two mishaps
      const a = spot(st, this.id), m = this.mode, now = m === 'spyclimb' ? -a.y : m === 'spyvault' ? st.k * 1e4 + a.x : m === 'spyvents' ? st.k * 1e4 + st.ag[this.id].step * 300 + (this.moved = (this.moved || 0) + (Math.hypot(a.x - (this.ax || 0), a.y - (this.ay || 0)) > 0.1 ? dt * 20 : 0)) * 0 : st.d; this.ax = a.x; this.ay = a.y; if (now > this.best + 24) { this.best = now; this.bestT = this.t; }
      if (this.comply > 0) { this.comply -= dt; if (this.comply <= 0) { this.best = now; this.bestT = this.t; } return this.late(k, dt, 0.1, 0.4); } if (this.t - this.bestT > this.patience) { this.comply = rnd(5, 11); return {}; }
      if (m === 'spyclimb') { if (st.state !== 'go') return this.late(k, dt, 0.1, 0.4); return { jump: true, left: k.left, right: k.right }; }
      if (m === 'spyvault') { const z = Math.floor(this.t * 3) % 3; return { right: true, jump: k.jump || !this.id && z === 0, down: this.id && z === 1 }; }
      if (m === 'spyvents') { if (st.state !== 'go' || !st.ag) return k; const P = MODES.spyvents.plan(st).ag[this.id], c = MODES.spyvents.cellOf(a.x, a.y); if (!P || !P.to || st.hack || P.act || P.hack != null && c.c === P.to[0] && c.r === P.to[1]) return this.late(k, dt, 0.1, 0.4); const D = MODES.spyvents.bfs(st, P.to[0], P.to[1], st.ag[this.id]), C = st.L.cols, at = D[c.c + c.r * C]; for (const [z, x, y] of [['right', 1, 0], ['left', -1, 0], ['down', 0, 1], ['jump', 0, -1]]) { const d = D[c.c + x + (c.r + y) * C]; if (d >= 0 && d < at) return { [z]: true }; } return k; }
      return this.id ? { act: true, left: k.left, right: k.right, up: k.up, jump: k.jump, down: k.down } : { act: true };
    }
  }
  const shown = window.__shown = {}; // (what the prompts said to a person who goes by them)
  window.__people = { Person, prog, fails, spot };
}

async function play([code, human, style, seed, c, chunk]) {
  const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), wait = ms => new Promise(r => setTimeout(r, ms)), Q = window.__people, name = ['Pip', 'Bo'][1 - human]; void name;
  let W = window.__run;
  if (!W) {
    window.__seed(seed, human, style); window.__inStep = true; P.CPU.errs.clear(); P.CPU.skillOf = [c.skill, c.skill]; P.CPU.filter = null; G.cpuOn = c.two ? [false, false] : human ? [true, false] : [false, true]; delete G.results[i]; const mode = P.LEVELS[i].mode;
    if (c.live) { document.getElementById('overlay').style.display = 'none'; P.Loading.open(i); for (let k = 0; k < 1200 && (P.Loading.on || k < 4); k++) await wait(50); document.getElementById('stage').classList.remove('dim'); G.mode = 'play'; } else { G.manual = true; P.loadLevel(i); G.introT = 0; }
    const F = s => s && new Function('G', 'P', 'st', 'MODES', s); if (c.from) F(c.from)(G, P, G.mst, MODES);
    W = window.__run = { t: 0, n: 0, mode, p: new Q.Person(human, style, mode), p2: c.two ? new Q.Person(1 - human, c.two, mode) : null, best: -1e9, bestT: 0, stops: [], log: [], said: [], flicks: [], turns: [], last: {}, down: {}, dir: 0, until: F(c.until && 'return ' + c.until), show: F(c.show && 'return ' + c.show), waited: 0, halts: [], sum: 0 }; window.__inStep = false;
  }
  const Hu = G.players[human], A = G.players[1 - human], end = Math.min(c.max, W.t + chunk), on = () => W.t < end && G.mode === 'play' && !W.there && W.t - W.bestT < c.stuck, f = v => (typeof v === 'number' ? Math.round(v * 100) / 100 : v), KEYS = ['left', 'right', 'jump', 'down', 'act'];
  const one = step => {
    window.__inStep = true; const st = G.mst, b = P.CPU.bubbles[A.id]; if (b && b.t > 0 && !W.said.includes(b.text)) W.said.push(b.text);
    st.mode = W.mode; cpuApply(Hu, W.p.keys(st, P.DT)); if (W.p2) cpuApply(A, W.p2.keys(st, P.DT)); step(P.DT); W.t += P.DT; W.n++; if (st.waiting) W.waited += P.DT;
    // the computer's hands: a key down for less than 0.07 s, or let go for less than 0.07 s; and left-right-left on the spot
    const L = P.CPU.last[A.id] || {}; for (const k of KEYS.concat('up')) { const now = !!L[k]; if (now !== !!W.last[k]) { if (W.t - (W.down[k] || -9) < 0.07) W.flicks.push(W.t); W.down[k] = W.t; W.last[k] = now; } }
    const d = (L.right ? 1 : 0) - (L.left ? 1 : 0); if (d && d !== W.dir) { if (W.dir && W.t - W.dirT < 0.25) W.turns.push(W.t); W.dir = d; } if (d) W.dirT = W.t;
    // where they get zapped or trip in 38-2: room, place, and whose slip it was
    if (W.mode === 'spyvault' && G.mst.ag) for (const a of G.mst.ag) { const v = a.inv > 0 ? 1 : a.trip > 0 ? 2 : 0, w = W.hurt = W.hurt || [0, 0]; if (v && !w[a.id]) { const q = (v === 2 ? 'run ' : 'room ' + G.mst.k + ' ') + Math.round(a.x / 50) * 50 + (a.id === human ? ' person' : ' computer'); W.at = W.at || {}; W.at[q] = (W.at[q] || 0) + 1; } w[a.id] = v; }
    if (W.until && W.until(G, P, G.mst, MODES)) W.there = W.t;
    if (W.n % 12 === 0 && G.mode === 'play' && G.mst.mode) { const st = G.mst, v = Q.prog(st); W.sum = (W.sum * 31 + Math.round(v * 7 + Q.spot(st, human).x * 3)) % 1000000007; if (!(v < 1e9)) P.CPU.errs.add('progress is ' + v); for (const q of [0, 1]) { const s = Q.spot(st, q); if (!Number.isFinite(s.x + s.y)) P.CPU.errs.add('position is ' + s.x + ',' + s.y); } if (v > W.best + 15 || v < W.best - 3000 && W.mode === 'spyboat') { const d = W.t - W.bestT; if (d >= c.slow) W.stops.push([Math.round(W.bestT), Math.round(d), Math.round(W.best)]); W.best = v; W.bestT = W.t; } }
    if (W.n % Math.round((c.trace || 0.5) / P.DT) === 0) { if (!c.trace && W.log.length > 16) W.log.shift(); const st = G.mst, s = q => { const e = Q.spot(st, q); return Math.round(e.x) + ',' + Math.round(e.y); }, kk = q => KEYS.map((k, j) => (G.players[q].input[k] ? 'LRUDA'[j] : '-')).join(''); W.log.push(W.t.toFixed(1) + ' ' + (st.state || '') + (st.k || 0) + ' Pip ' + s(0) + ' ' + kk(0) + ' Bo ' + s(1) + ' ' + kk(1) + ' ' + Math.round(Q.prog(st)) + (st.waiting ? ' WAITING' : '') + (W.show ? ' ' + JSON.stringify(W.show(G, P, st, MODES), (k, v) => f(v)) : '')); }
    window.__inStep = false;
  };
  if (c.live) { // the game's own loop draws and steps; its clock goes 50 ms a picture however long that took
    if (!W.open) {
      W.open = true; const real = window.requestAnimationFrame.bind(window), V = window.__live = window.__live || { now: performance.now(), step: window.step, on: null, patched: false };
      if (!V.patched) { V.patched = true; window.requestAnimationFrame = cb => real(() => { V.now += 50; cb(V.now); const n = performance.now(); if (V.on && V.last && n - V.last > 250) window.__run.halts.push(window.__run.t.toFixed(1) + ':' + Math.round(n - V.last)); V.last = V.on ? n : 0; }); window.step = () => { // (faster than life the painters can't keep up: it waits for what they are at. tools/speed/online.js plays in real time and says what comes late)
          if (V.on && Painters.on && Painters.busy(true) && (V.held = (V.held || performance.now())) > performance.now() - 20000) { V.last = 0; return; } V.held = 0;
          for (let k = 0; V.on && k < Math.max(1, Math.round(c.live / 3)); k++) V.on(); }; }
    }
    const V = window.__live; V.on = () => { if (on()) one(V.step); else V.on = null; }; while (V.on) { await wait(20); if (!on()) V.on = null; }
  } else { let busy = performance.now(); while (on()) { one(P.step); if (performance.now() - busy > 40) { await wait(0); busy = performance.now(); } } }
  const d = W.t - W.bestT, r = G.results[i], done = !!W.there || G.mode !== 'play' || W.t >= c.max || d >= c.stuck; if (done && d >= c.slow) W.stops.push([Math.round(W.bestT), Math.round(d), Math.round(W.best)]);
  if (!c.live && chunk < 1e4) { P.render(0.07); P.render(1 / 60); } else if (done && c.live) await wait(1500);
  const worst = L => { let b = 0, j = 0, at = 0; L.forEach((t, k) => { while (t - L[j] > 1) j++; if (k - j + 1 > b) { b = k - j + 1; at = L[j]; } }); return [b, +at.toFixed(1)]; };
  return { done, there: W.there, t: W.t, mode: G.mode, time: r ? Math.round(r.time) : 0, medal: r && r.medal ? ['none', 'Bronze', 'Silver', 'Gold'][r.medal.tier] || '' : '', fails: Q.fails(G.mst), flicks: W.flicks.length / (W.t / 60), worst: worst(W.flicks), turns: W.turns.length / (W.t / 60), turnsAt: worst(W.turns), stops: W.stops, waited: Math.round(W.waited), errs: [...P.CPU.errs], at: W.at, said: W.said, log: done && (c.trace || !r && !W.there) ? W.log : [], halts: W.halts, sum: W.sum, painters: !c.live || Painters.on };
}

(async () => {
  let url = 'file://' + root + '/index.html';
  if (live || args.includes('--http')) { const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png' }, srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root)) { s.writeHead(404); s.end(); return; } fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); }).listen(0, '127.0.0.1'); await new Promise(r => srv.once('listening', r)); url = `http://127.0.0.1:${srv.address().port}/index.html`; }
  const browser = await chromium.launch(live ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {}), page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = []; let n = 0, bad = 0; const hurt = {}; const ways = new Set(), t0 = Date.now();
  page.on('pageerror', e => errors.push(String(e.stack || e).split('\n').slice(0, 3).join(' ').slice(0, 300))); page.on('console', m => { if (m.type() === 'error' || /Lighting is off|^Light of|is not defined|Painters:/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  await page.addInitScript(isLive => {
    const gen = a => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let seeded = gen(1); const other = gen(12345); window.__inStep = false;
    window.__seed = (n, h, s) => { let v = Math.imul(n, 0x9e3779b1) ^ Math.imul(h + 1, 0x85ebca6b); for (const ch of s) v = Math.imul(v ^ ch.charCodeAt(0), 0x01000193); seeded = gen(v); }; Math.random = () => (window.__inStep ? seeded() : other()); if (!isLive) window.requestAnimationFrame = () => 0;
  }, !!live);
  await page.goto(url); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); await page.evaluate(setUp); await page.evaluate(v => { window.__sharp = v; }, sharp); if (shots) fs.mkdirSync(shots, { recursive: true });
  for (const code of codes) for (const seed of seeds) for (const style of styles) for (const human of who) {
    errors.length = 0; await page.evaluate(() => { window.__run = null; }); let r, k = 0;
    do { r = await page.evaluate(play, [code, human, style, seed, cfg, shots ? every : 1e9]); if (shots) await page.screenshot({ path: path.join(shots, `${code}-${style}${human}-${seed}-${String(k++).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 82 }); } while (!r.done);
    if (args.includes('--where')) for (const [q, m] of Object.entries(r.at || {})) hurt[q] = (hurt[q] || 0) + m;
    const ok = (r.time || r.there) && !errors.length && !r.errs.length && r.painters; n++; if (!ok) bad++; ways.add(code + human + r.sum);
    if (!quiet || !ok || r.stops.length || r.worst[0] >= 12 || r.turnsAt[0] >= 5 || r.halts.length) {
      console.log(`${code} ${['Pip', 'Bo '][human]} ${style.padEnd(6)} s${seed} ${ok ? 'OK ' : 'BAD'} ${r.time ? r.time + 's ' + r.medal : r.there ? 'there at ' + r.there.toFixed(1) : (r.t >= cfg.max ? 'NOT FINISHED' : 'STUCK') + ' at ' + Math.round(r.t) + 's'}  ${r.fails || 'no mishap'}  flicks ${r.flicks.toFixed(0)}/min (worst ${r.worst.join(' at ')}) turns ${r.turns.toFixed(0)}/min (worst ${r.turnsAt.join(' at ')})${r.waited ? '  break ' + r.waited + 's' : ''}${r.stops.length ? '  stops ' + r.stops.map(s => s[1] + 's from ' + s[0] + ' at ' + s[2]).join(', ') : ''}${r.halts.length ? '  halts ' + r.halts.join(' ') : ''}${errors.length || r.errs.length ? '  ERR ' + [...errors, ...r.errs].slice(0, 3).join(' | ') : ''}`);
      if (args.includes('--said') && r.said.length) console.log('   says: ' + r.said.join(' / ')); for (const l of r.log) console.log('   ' + l);
    }
  }
  if (args.includes('--where')) for (const [q, m] of Object.entries(hurt).sort((a, b) => b[1] - a[1]).slice(0, 24)) console.log(String(m).padStart(5) + '  ' + q);
  console.log(`${n - bad} of ${n} runs finished without an error, ${ways.size} different ones, ${Math.round((Date.now() - t0) / 1000)} s`); await browser.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });

#!/usr/bin/env node
// World 15 as a person plays it beside the computer: whole levels, from the first step to the results card.
// The person is simulated, but does not play like the computer: it sees things late, looks away, wanders off, rushes ahead,
// or waits until somebody tells it what to do. It knows only what the screen shows and never what the computer is about to do.
//
//   node tools/w15/people.js 15-1 [--styles=good,slow,waits,wanders,rush,mash] [--who=0,1] [--seeds=1,2] [--max=900]
//                                 [--skill=normal] [--trace=2] [--from="js"] [--shots=<folder>] [--every=12]
//   good     quick and sensible                    slow      sees everything late, often looks away
//   waits    does nothing until it is asked to     wanders   goes the wrong way now and then
//   rush     never waits for its friend            mash      presses things for no reason
//   naps     plays well, but puts the keys down for half a minute now and then (after 30 s the computer stops as well)
//   chaos    three wrong presses a second, and a wrong key held for some secs (these two only when they are asked for)
// With an odd seed the person sits at a keyboard, with an even one it holds a controller.
//   --trace   a line every so many secs, --show="st.b.a" adds the value of any expression to it (G, P, st)
//   --stuck   secs without getting on after which a run is given up and its last moments are printed (100)
//   --who     which hero the person is (0 Pip, 1 Bo)      --from    a line of code run first (G, P, st), to start further on
//   --until   an expression (G, P, st): the run is over as soon as it is true, to time one place many times over
//   --shots   a picture every --every seconds of play     --http    play over http
//   --fast    nothing is drawn in between: five to ten times as many runs in the same time (faults of the drawing stay hidden)
//   --live=6  the game's own loop runs over http and draws every frame, with the painters in the background, as on the web page (6:
//             twice as many steps between two pictures as a computer needs that draws 20 a second). Frames over 150 ms are listed
// One line per run: how it ended, how long, the longest time nothing moved on and where, what the computer said, any error.
'use strict';
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const args = process.argv.slice(2), code = args.find(a => !a.startsWith('--')) || '15-1';
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const root = path.resolve(__dirname, '../..'), styles = opt('styles', 'good,slow,waits,wanders,rush,mash').split(','), who = opt('who', '0,1').split(',').map(Number), seeds = opt('seeds', '1').split(',').map(Number);
const max = +opt('max', 900), trace = +opt('trace', 0), from = opt('from', ''), shots = opt('shots', ''), every = +opt('every', 12), stuck = +opt('stuck', 100), show = opt('show', ''), until = opt('until', ''), live = +opt('live', 0), skill = opt('skill', 'normal');

// ---------- everything below runs in the page
function people() {
  const at = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), R = Math.random, rnd = (a, b) => a + (b - a) * R();
  // how each sort of person is: lag (secs until a key follows what is seen), away (looks away: how often, how long), lost
  // (goes the wrong way: how often, how long), mash (random presses a second), patience (secs before it acts when both could)
  const KIND = {
    good: { lag: 0.18, away: [99, 0], lost: [99, 0], mash: 0, patience: [0.3, 1], help: 0.9, miss: 0.05 },
    slow: { lag: 0.45, away: [7, 2.4], lost: [40, 0.6], mash: 0.02, patience: [1.2, 3.5], help: 0.5, miss: 0.2 },
    waits: { lag: 0.3, away: [30, 2], lost: [99, 0], mash: 0, patience: [6, 12], help: 0.35, miss: 0.1, asked: true },
    wanders: { lag: 0.28, away: [16, 1.5], lost: [6, 1.6], mash: 0.05, patience: [0.5, 2.5], help: 0.5, miss: 0.2 },
    rush: { lag: 0.2, away: [99, 0], lost: [99, 0], mash: 0, patience: [0, 0.2], help: 0.15, miss: 0.15, rush: true },
    mash: { lag: 0.25, away: [25, 1], lost: [15, 0.8], mash: 0.9, patience: [0.2, 1.5], help: 0.4, miss: 0.25 },
    naps: { lag: 0.2, away: [18, 34], lost: [99, 0], mash: 0, patience: [0.3, 1], help: 0.8, miss: 0.08 },
    chaos: { lag: 0.2, away: [40, 3], lost: [13, 4], mash: 3, patience: [0.1, 1], help: 0.4, miss: 0.3 },
  };
  class Person {
    constructor(id, style, code) { this.id = id; this.s = KIND[style]; this.code = code; this.q = []; this.t = 0; this.away = 0; this.nextAway = rnd(2, this.s.away[0] * 1.6); this.lost = 0; this.nextLost = rnd(2, this.s.lost[0] * 1.6); this.m = {}; this.last = {}; this.think = 0; this.out = {}; this.mash = 0; }
    pat() { return rnd(...this.s.patience); }
    keys(st, said, dt) {
      // (nobody has the same hands: a run with another seed starts at another moment and reacts a little faster or slower)
      if (!this.own) { this.own = true; this.s = { ...this.s, lag: this.s.lag * rnd(0.7, 1.4) }; this.wait = rnd(0, 1.6); } if ((this.wait -= dt) > 0) return {};
      this.t += dt; const s = this.s; if (!(this.away > 0) && (this.nextAway -= dt) <= 0) { this.away = rnd(0.5, 1.4) * s.away[1]; this.nextAway = rnd(0.5, 1.5) * s.away[0]; } if ((this.nextLost -= dt) <= 0) { this.lost = rnd(0.5, 1.4) * s.lost[1]; this.lostK = ['left', 'left', 'right', 'up', 'down'][Math.floor(R() * 5)]; this.nextLost = rnd(0.5, 1.5) * s.lost[0]; }
      // eyes and head: thinks 12 times a second, the hands follow `lag` later
      if ((this.think -= dt) <= 0) { this.think = 0.08; this.out = this[this.code](st, said) || {}; } let o = { ...this.out };
      if (this.away > 0) { this.away -= dt; o = { act: this.holdAct && this.last.act, away: 1 }; } else if (this.lost > 0) { this.lost -= dt; o = { [this.lostK]: true, act: o.act }; }
      if (R() < s.mash * dt) { this.mash = rnd(0.06, 0.3); this.mashK = ['act', 'act', 'up', 'left', 'right', 'down'][Math.floor(R() * 6)]; } if (this.mash > 0) { this.mash -= dt; o[this.mashK] = !o[this.mashK]; }
      this.q.push([this.t, o]); while (this.q.length > 1 && this.q[1][0] <= this.t - s.lag) this.q.shift(); this.last = this.t < s.lag ? {} : this.q[0][1]; return this.last;
    }

    // ----- 15-1: the tether. Knows: hold on to handles, the further ones are to the right, plug in where it says Live and Dead
    walk(st, said) {
      const h = st.H[this.id], q = st.H[1 - this.id], m = this.m, o = {}; this.holdAct = !!h.g; if (st.phase === 'dawn') return o;
      if (st.phase === 'shoot') return { act: true };
      if (st.phase === 'comet') { // sweeps up and down after the crystals it sees, ducks when a rock is close
        const c = st.comet; let want = m.cy === undefined ? 0 : m.cy; if ((m.ct = (m.ct || 0) - 0.08) <= 0) { m.ct = rnd(0.3, 0.9); const k = st.course.find(z => !z.dead && z.k === 'c' && z.x > c.x + 40 && z.x < c.x + 500); want = k ? k.y - SPWALK.path(k.x) + (this.id ? 60 : -60) : (this.id ? 70 : -70); if (R() < this.s.miss * 2) want = rnd(-180, 180); } m.cy = want;
        const r = st.course.find(z => !z.dead && z.k !== 'c' && z.x > h.x - 20 && z.x < h.x + 260 && Math.abs(z.y - h.y) < z.r + 24); if (r) { o[r.y > h.y ? 'up' : 'down'] = true; return o; } if (want - h.ry > 24) o.down = true; else if (want - h.ry < -24) o.up = true; return o;
      }
      const c = st.circ.find(z => !z.done), S = (a, b) => MODES.spacewalk.same(a, b), near = c && Math.abs(c.a.x - h.x) < 620, pairOK = c && h.g && q.g && c.a.live && MODES.spacewalk.closed(c, h.g, q.g);
      // the handle it means to reach
      const goal = () => { if (h.mark && h.mark.k > 0.5 && h.mark.g && !this.s.rush) return h.mark.g; const L = st.grips.filter(g => !g.off && g !== q.g && g !== h.g && (!q.g || at(g, q.g) < SPWALK.TL + 14)); if (c && near && c.a.live) { const mine = S(q.g, c.a) ? c.b : S(q.g, c.b) ? c.a : null; if (mine) { const g = L.filter(z => S(z, mine)).sort((a, b) => at(a, h) - at(b, h))[0]; if (g) return g; } } const far = L.filter(z => !(c && near && z.x > Math.max(c.a.x, c.b.x) + 40)); return (far.length ? far : L).sort((a, b) => b.x - a.x)[0]; };
      if (h.g) {
        o.act = !h.auto; if (pairOK) { m.w = undefined; return o; } const mates = h.g.host && q.g && h.g.host === q.g.host && (h.g.host === 'crane' || h.g.host === 'sat' && h.g.s === q.g.s); if (mates && (st.crane.dir || st.crane.u < 1 && h.g.host === 'crane' || st.tug && st.tug.t < 1 && h.g.s === st.sats[2])) return o;
        if (!q.g) { m.w = undefined; if (m.help === undefined || R() < 0.02) m.help = R() < this.s.help; if (m.help) { const dx = 1; o.right = true; if (q.y > h.y + 60) o.up = true; else if (q.y < h.y - 90) o.down = true; } return o; }
        m.help = undefined; const asked = /let go|swing you/i.test(said) || h.mark && h.mark.g && h.mark.g !== h.g && h.mark.k > 0.7 && !this.s.rush, behind = h.x < q.x - 12, plugged = c && c.a.live && (S(h.g, c.a) || S(h.g, c.b)); if (m.w === undefined) { m.w = this.pat(); m.push = R() < 0.8; } m.w -= 0.08; const ready = m.w <= 0;
        if (plugged && !asked && !this.s.rush) return o; const me = this.s.rush ? true : this.s.asked ? asked || behind && ready : behind && ready || asked; const hail = st.hail > (this.s.asked ? 3 : 4.2) && h.x > 4880 && h.x < 6420; if (!me || (this.s.rush && !ready) || (hail && !this.s.rush)) return o;
        const g = goal(); o.act = h.auto ? !this.last.act : false; if (g && Math.abs(g.x - h.x) > 20) o[g.x > h.x ? 'right' : 'left'] = true; m.w = undefined; return o;
      }
      // floating: flies to it, holds on when it is there (or a little early)
      const g = goal(); if (!g) return { act: R() < 0.3 }; const dx = g.x - h.x, dy = g.y - h.y, brake = 0.35; if (dx - h.vx * brake > 14) o.right = true; else if (dx - h.vx * brake < -14) o.left = true; if (dy - h.vy * brake > 14) o.down = true; else if (dy - h.vy * brake < -14) o.up = true;
      const any = MODES.spacewalk.near(st, h); m.miss = any ? (m.miss === undefined ? R() < this.s.miss : m.miss) : undefined; o.act = at(g, h) < 58 && !m.miss || !!any && (at(any, h) < 30 && (h.cd <= 0 || any !== h.last)); return o;
    }

    // ----- 15-2: runs on, looks a good second ahead for both of them. Its flips come late, some never come
    flip(st, said) {
      const M = MODES.gravflip, h = st.H[this.id], q = st.H[1 - this.id], m = this.m, o = {}, s = this.s; if (st.phase !== 'run' || st.wipe || h.out) return o; const T = st.tram, C = st.C, lead = M.prog(st, h) - M.prog(st, q);
      // the friend: does it look bad for them, and would a flip help?
      m.fw = (m.fw || 0) - 0.08; if (h.cool <= 0 && !q.out && !q.seat && m.fw <= 0) {
        const d = Math.abs(q.vx - q.fx) > 40 ? Math.sign(q.vx - q.fx) : 1, call = q.call > 0 || /flip me/i.test(said), beg = m.beg = call ? (m.beg || 0) + 0.3 : 0, a = M.sim(st, q, d, 0.9), b0 = M.sim(st, q, d, 0.9, [0.05]), b1 = M.sim(st, q, d, 0.9, [0.05, 0.5]), b = beg > 4 ? { dead: 0, stuck: 0 } : b0.dead && !b1.dead ? b1 : b0, bad = o2 => (o2.dead ? 2 : 0) + (o2.stuck > 0.35 ? 1 : 0); const D = C.D.find(z => !z.done && Math.abs(z.x - q.x) < 420), P = D ? D.pl : q.x > C.core.x0 + 100 && q.x < C.core.x1 && !st.melt ? C.core.pairs[st.core.pair] : null;
        let yes = bad(a) > bad(b) || call && !b.dead; if (P) { const mine = P.find(p => M.onPlate(h, p)), his = P.find(p => p !== mine && Math.abs(p.x - q.x) < 60); yes = !!(mine && his && his.s !== q.g) || call && !b.dead; }
        if (yes) { if (R() < (s.asked && !call ? 0.8 : s.miss)) m.fw = rnd(0.3, 0.9); else { o.act = !this.last.act; m.fw = 0.45; } } else if (s.mash && R() < 0.02 * s.mash) { o.act = true; m.fw = 0.5; }
      }
      // itself. A door: to the nearer plate that is free. The train: on it, to the middle
      const D = C.D.find(z => !z.done && z.x > h.x - 60 && z.x - h.x < 420), P = D ? D.pl : h.x > C.core.x0 + 60 && h.x < C.core.x1 && !st.melt ? C.core.pairs[st.core.pair] : null; let dir = 1;
      if (P) { const free = P.filter(p => !M.onPlate(q, p)), p = free.sort((a, b) => Math.abs(a.x - h.x) + (a.s === h.g ? 0 : 160) - Math.abs(b.x - h.x) - (b.s === h.g ? 0 : 160))[0]; const px = p ? p.x - h.x - (h.vx - h.fx) * (s.lag + 0.1) : 0; dir = Math.abs(px) < 20 ? 0 : Math.sign(px); if (p && dir === 0 && p.s !== h.g && (m.ask = (m.ask || 0) + 0.08) > 0.8) { o.down = true; if (m.ask > 1.1) m.ask = -0.6; } }
      else if (h.x > C.tube.x0 - 60 && h.x < C.tube.x1 && !T.done) { const d = T.x + (this.id ? 50 : -60) - h.x - (h.vx - h.fx) * s.lag; dir = Math.abs(d) < 26 ? 0 : Math.sign(d); }
      else if (h.x > C.shaft.x0 && h.x < C.shaft.x1) { const X = h.x - C.shaft.x0, y = h.y, want = y > 2440 ? 380 : y > 2085 ? (X > 272 ? (y < 2235 ? 200 : 380) : 80) : y < 1000 && y > 780 ? (X > 298 ? 250 : 150) : y <= 780 ? 560 : y > 1720 ? 330 : y > 1480 ? 130 : y > 1200 ? (X < 230 ? 70 : 390) : 385; if (/Go right/.test(said)) return { right: true }; if (/Go left/.test(said)) return { left: true }; const e = want - X - h.vx * s.lag; dir = Math.abs(e) < 18 ? 0 : Math.sign(e); if (h.gr && Math.abs(h.vx) < 20 && (m.sh = (m.sh || 0) + 0.08) > 1) { o.down = true; if (m.sh > 1.3) m.sh = 0; } }
      const a = M.sim(st, h, dir, 0.7); let stop = false; if (dir && !P) { if (a.dead && !s.rush && R() > s.miss) stop = true; if (a.dead || a.stuck > 0.3) { const j = M.sim(st, h, dir, 0.8, [], 0); if (!j.dead && j.stuck < 0.3 && j.gain > 60) { o.up = true; stop = false; } } if (!s.rush && lead > 460 && !(st.fire && st.fire.on)) stop = true; } if (m.jump > 0) { m.jump -= 0.08; o.up = true; stop = false; } if (o.up && !(m.jump > 0) && h.gr) m.jump = 0.3;
      if (dir > 0 && !stop) o.right = true; if (dir < 0) o.left = true; if ((stop || a.stuck > 0.3) && Math.abs(h.vx - h.fx) < 40) { m.stop = (m.stop || 0) + 0.08; if (m.stop > 0.7) { o.down = true; if (m.stop > 1) m.stop = -1; } } else m.stop = 0; return o;
    }

    // ----- 15-3 at the wheel: foot down, hops at edges and stones, backs up when somebody says so
    drive(st, said) {
      const b = st.b, k = st.k, C = st.C, H = k.hold && MODES.buggy.fixed(k.hold) ? k.hold : null, m = this.m, o = {}, s = this.s; if (st.phase !== 'run') return o;
      if (H && H.k === 'plug') { m.pw = (m.pw === undefined ? this.pat() * 0.4 : m.pw) - 0.08; if (m.pw <= 0) o.left = true; return o; } m.pw = undefined;
      if (!st.plug.done && b.x > st.plug.x - 200) { if (b.x > st.plug.x + 10) o.left = R() < 0.5; else if (b.x < st.plug.x - 40) o.right = true; return o; }
      if (H && H.k === 'hook') { const v = b.vx - H.vx; o[v > -12 ? 'right' : 'left'] = true; if (s.rush) { o.right = true; o.left = false; } return o; }
      const zip = b.x > C.zip.x0 - 300 && b.x < C.zip.x0 + 20 && !H; if (zip) { const d = C.zip.x0 - 34 - b.x; if (Math.abs(d) > 24) o[d > 0 ? 'right' : 'left'] = true; return o; }
      if (b.x > C.sea.x0 - 520 && b.x < C.sea.x0 && !(st.ride && st.ride.up >= 1)) { const d = C.sea.x0 - 200 - b.x; if (Math.abs(d) > 40 || Math.abs(b.vx) > 60) o[d - b.vx * 0.5 > 0 ? 'right' : 'left'] = true; return o; }
      if (st.ride && b.x > C.sea.x0 - 520 && b.x < C.sea.x1 && st.ride.end !== 2) { const d = st.ride.x - 420 - b.x; if (Math.abs(d) > 60) o[d > 0 ? 'right' : 'left'] = true; return o; }
      if (Math.abs(b.x - C.gey.x) < 240 && b.y > C.gey.top + 60) { const d = C.gey.x - b.x; if (Math.abs(d) > 24) o[d - b.vx * 0.4 > 0 ? 'right' : 'left'] = true; return o; }
      // over the caps: steers for the next one
      const caps = st.mush.concat([{ x: C.at.mush.x + 1760, y: C.at.mush.y }]); if (!b.on && b.x > C.at.mush.x - 20 && b.x < C.at.mush.x + 1640 && !s.rush) { const t = caps.find(q => q.x > b.x - 70), dy = t.y - 30 - b.y, T = (-b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 1120 * dy))) / 560, d = t.x - (b.x + b.vx * T); if (Math.abs(d) > 45) o[d > 0 ? 'right' : 'left'] = true; return o; }
      if (m.oops !== st.oops) { m.oops = st.oops; m.hop = rnd(50, 150); } if (said === 'Boost!' && b.tank >= 1 && b.burn <= 0 && R() > s.miss) o.act = !this.last.act;
      o.right = true; const on = b.x + b.vx * s.lag, y0 = C.wy(on + 30), y1 = C.wy(on + m.hop), edge = y1 - y0 > 90, stone = st.near.rock.find(q => q.x > b.x + 30 && q.x - b.x < 150), wall = st.near.solid.find(w => w.k === 'wall' && w.on && w.x > b.x && w.x - b.x < 240); if ((edge || stone) && b.on && R() > s.miss) o.up = !this.last.up; if (b.vy < 0) o.up = true; if (wall && R() > s.miss) o.act = !this.last.act; if (b.x > C.at.ramp.x + 400 && b.x < C.at.lip.x && R() > s.miss) { o.act = !this.last.act; if (C.at.lip.x - b.x < 90) o.up = !this.last.up; }
      if (Math.abs(b.vx) < 20 && b.on && (m.st = (m.st || 0) + 0.08) > 1.2) { o.up = !this.last.up; if (m.st > 1.8) { o.act = !this.last.act; m.st = m.st > 4 ? -2 : m.st; } if (m.st < 0) { o.right = false; o.left = true; } } else if (Math.abs(b.vx) > 60) m.st = 0; if (Math.cos(b.a) < 0.3 && !b.on) { o.right = false; o.left = true; } return o;
    }
    // ----- 15-3 at the claw: goes for the nearest thing worth having, holds, throws
    claw(st, said) {
      const M = MODES.buggy, b = st.b, k = st.k, C = st.C, P = M.pivot(b), H = k.hold, m = this.m, o = {}, s = this.s, W = st.worm; if (st.phase !== 'run' || st.b.boot > 0) return o; this.holdAct = !!H;
      const go = (x, y, near = 22) => { const f = s.lag * 0.8, dx = x - k.x - k.vx * f, dy = y - k.y - k.vy * f; if (dx > near) o.right = true; else if (dx < -near) o.left = true; if (dy > near) o.down = true; else if (dy < -near) o.up = true; return Math.hypot(x - k.x, y - k.y); };
      if (H && M.fixed(H)) {
        m.pr = 0; if (m.rel > 0) { m.rel -= 0.08; return o; } o.act = true; if (H.k === 'zip') { const z = st.zip, n = C.teeth.find(([x]) => x > z.x - 110); if (n && n[0] - z.x < 380) o[n[1] > 0 ? 'down' : 'up'] = true; if (z.x > C.zip.x1 - 40) o.act = false; }
        else if (H.k === 'hook') { if (m.hk === undefined) m.hk = rnd(0.2, 1.4) + s.lag; m.hk -= 0.08; if (k.L > 140) o.up = true; const late = b.x > H.x + 40 && b.vx > 120 && b.vy < 40; if (m.hk <= 0 && late || s.rush && b.vx > 160 && b.x > H.x) { o.act = false; m.rel = 0.4; m.hk = undefined; m.no = H; m.noT = 1.4; } } return o;
      } m.hk = undefined; if ((m.noT = (m.noT || 0) - 0.08) <= 0) m.no = null;
      if (H) { m.th = (m.th || 0) + 0.08; if (H.k === 'cheese') { o.act = true; const d = Math.sign(W.x - b.x) || -1; o[d > 0 ? 'right' : 'left'] = true; o.up = k.y > P.y - 90; if (m.th > 0.35 + s.lag && (W.m === 'chase' || W.m === 'pier')) o.act = false; } else { o.act = m.th < 0.5; o.left = true; } if (m.th > 4) { o.act = false; m.th = 0; } return o; } m.th = 0;
      const near = (q, d) => q && Math.abs(q.x - b.x) < d, L = []; if (!st.plug.done && near(st.plug, 380)) L.push(st.plug); if (near(st.zip, 380) && b.x < C.zip.x1 - 200) L.push(st.zip); for (const h of st.near.hook) if (h !== m.no && h.x > b.x - 40 && h.x - b.x < 520) L.push(h); if (st.rocket && st.rocket.ring && near(st.rocket.ring, 700)) L.push(st.rocket.ring); let t = L.sort((a, c) => a.x - c.x)[0]; if (!t && W.m !== 'sleep' && W.fed < MBUG.FULL) t = st.cheese.concat(st.stock).filter(q => q.on && !q.fly && q.x > b.x - 80 && q.x - b.x < 420).sort((a, c) => a.x - c.x)[0]; if (!t) t = st.moons.find(q => q.on && Math.abs(q.x - b.x) < 300); if (!t) t = st.near.rock.find(q => q.x > b.x + 20 && q.x - b.x < 280); const fix = t && M.fixed(t);
      if (t) { const d = go(t.x, t.y, 14); if ((m.gap = (m.gap || 0) - 0.08) <= 0 && !(m.pr > 0) && d < (fix ? 110 : 60) + Math.abs(b.vx) * s.lag * 0.8 && R() > s.miss) m.pr = t.k === 'ring' ? 1.2 : 0.5; if (m.pr > 0) { m.pr -= 0.08; o.act = true; if (m.pr <= 0) m.gap = 0.2 + s.lag; } return o; } const g = st.near.gem.filter(q => !q.by && q.x > P.x - 60 && q.x < P.x + 300).sort((a, c) => at(a, k) - at(c, k))[0]; if (g) go(g.x, g.y); else go(P.x + 90, P.y - 70, 40); return o;
    }
    buggy(st, said) { return this.id ? this.claw(st, said) : this.drive(st, said); }

    // ----- 15-4: runs to the side the next world is on and jumps when it looks right
    race(st, said) {
      const c = st.c, r = st.R[this.id], m = this.m, o = {}, s = this.s; if (!c || !r) return o; const q = c.pl[r.pi]; if (r.mode === 'hole') { m.h = m.h === undefined ? rnd(0.4, 1.1) : m.h; if (r.hole.t / PHOP.hole.T > m.h) o.up = !this.last.up; return o; } m.h = undefined;
      // in the air it leans towards the next world, and uses a jet when it is not getting any nearer
      if (r.mode === 'air') { m.air = 1; const nx = c.byCi[Math.min(c.n, Math.max(r.reach, c.pl[r.from].ci) + 1)]; if (nx && r.air > 0.45) { const dx = nx.cx - r.x, dy = nx.cy - r.y, d = Math.hypot(dx, dy) || 1, v = (r.vx * dx + r.vy * dy) / d; if (d > nx.r + 90 && Math.abs(dx) > 50) o[dx > 0 ? 'right' : 'left'] = true; if (r.jets > 0 && v < 70 && R() > s.miss && !this.last.act) { o.act = true; o.right = dx > 40; o.left = dx < -40; o.up = dy < -40; o.down = dy > 40; } } return o; }
      if (r.mode !== 'ground') return o; if (q.path) return R() < 0.01 ? { up: true } : {}; if (q.ci >= c.n) { const d = phopWrap(c.rocketA - r.a); return { right: d > 0, left: d < 0 }; }
      // on the ground: round to the side the next world is on; a jump goes on in the way it runs. After a miss it tries another angle
      const nx = c.byCi[Math.min(c.n, q.ci + 1)], D = Math.hypot(nx.cx - q.cx, nx.cy - q.cy), a = Math.atan2(nx.cy - q.cy, nx.cx - q.cx), d = phopWrap(a - r.a); if (m.pi !== q.i || m.air) { m.off = (m.pi === q.i ? rnd(-0.4, 0.4) : rnd(-0.12, 0.12)) * (1 + s.miss * 2); m.pi = q.i; m.gt = m.air = 0; m.dir = Math.sign(d) || 1; } m.gt = (m.gt || 0) + 0.08;
      if (Math.abs(d) > 1.2) m.dir = Math.sign(d); o[m.dir > 0 ? 'right' : 'left'] = true; const lead = r.s / (q.r + 15) * s.lag, e = phopWrap(a - r.a - lead - Math.atan2(r.s, PHOP.jump) + m.off); if (Math.abs(e) < Math.asin(Math.min(1, (nx.r + 50) / D)) * 0.7) o.up = !this.last.up; else if (e * m.dir < -0.5 && Math.abs(d) < 1.2) m.dir = -m.dir; if (m.gt > 7) { o.up = !this.last.up; m.gt = 4; }
      const by = q.goo.some(g => { const z = phopWrap(g.a - r.a - lead) * m.dir * (q.r + 15); return g.hot && z > 0 && z < g.w * q.r + 45; }); if (by && Math.abs(r.s) > 100 && R() > s.miss) o.up = !this.last.up; return o; // (over the lava)
    }
  }
  window.__Person = Person;
}

async function play([code, human, style, seed, max, trace, skill, from, chunk, stuck, show, live, until]) {
  const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), wait = ms => new Promise(r => setTimeout(r, ms));
  let W = window.__run; if (!W) {
    window.__seed(seed * 7919 + human * 31 + style.length * 101 + style.charCodeAt(0)); window.__inStep = true; G.manual = !live; P.CPU.errs.clear(); P.CPU.skillOf = [skill, skill]; P.CPU.filter = null; G.cpuOn = human ? [true, false] : [false, true]; delete G.results[i]; P.loadLevel(i); G.introT = 0; if (!live) document.getElementById('overlay').style.display = 'none'; if (from) new Function('G', 'P', 'st', from)(G, P, G.mst);
    const JOB = { '15-1': 'walk', '15-2': 'flip', '15-3': 'buggy', '15-4': 'race' }; W = window.__run = { t: 0, n: 0, p: new window.__Person(human, style, JOB[code]), said: [], best: -1e9, bestT: 0, stall: 0, where: '', log: [], hist: [], i, until: until && new Function('G', 'P', 'st', 'return ' + until) };
    W.prog = { '15-1': st => (st.phase === 'comet' || st.phase === 'shoot' ? 1e5 + st.comet?.x || 1e5 : (st.home ? 2e5 : 0) + st.circ.filter(c => c.done).length * 3000 + Math.min(st.H[0].x, st.H[1].x)), '15-2': st => Math.min(MODES.gravflip.prog(st, st.H[0]), MODES.gravflip.prog(st, st.H[1])) + (st.core.pair || 0) * 300 + C15doors(st) * 40, '15-3': st => st.b.x + (st.worm.fed || 0) * 60, '15-4': st => (G.match ? G.match.round * 1e5 : 0) + (st.R ? Math.max(st.R[0].prog, st.R[1].prog) : 0) }[code];
    window.C15doors = st => st.C.D.filter(d => d.done).length;
  }
  // (at a keyboard up and jump are one key and input.up stays off, only a controller's stick sets it: nobody at a keyboard could lift the claw of 15-3, and no run showed it)
  const stick = seed % 2 === 0, H = G.players[human], A = G.players[1 - human], inp = H.input, end = Math.min(max, W.t + chunk); let busy = performance.now(); const on = () => W.t < end && G.mode === 'play' && !W.there && W.t - W.bestT < stuck;
  const one = step => {
    window.__inStep = true; const b = P.CPU.bubbles[A.id], said = b && b.t > 0 ? b.text : ''; if (said && W.said[W.said.length - 1] !== said) W.said.push(said);
    const k = G.introT > 0 || (G.match && ['intro', 'ready', 'end', 'over'].includes(G.match.phase)) ? {} : W.p.keys(G.mst, said, P.DT); for (const z in inp) inp[z] = false;
    inp.left = !!k.left && !k.right; inp.right = !!k.right && !k.left; inp.down = !!k.down; inp.jump = !!k.up; inp.up = !!k.up && stick; inp.act = !!k.act; if (inp.jump && !H.prevJump) H.pendingJump = true; H.prevJump = inp.jump; if (inp.act && !H.prevAct) H.pendingAct = true; H.prevAct = inp.act; if (Object.keys(k).some(z => z !== 'away' && k[z])) P.CPU.idle[human] = 0;
    step(P.DT); window.__inStep = false; { const q = P.CPU.last[A.id] || {}, d = (q.right ? 1 : 0) - (q.left ? 1 : 0); if (d && d !== W.dir) { if (W.dir && W.t - W.dirT < 0.2) W.shiver = (W.shiver || 0) + 1; W.dir = d; W.dirT = W.t; } } W.t += P.DT; W.n++; if (!live && chunk < 60 && end - W.t < 2 && W.n % 8 === 0) P.render(end - W.t > 1.94 ? Math.max(0.07, chunk - 2) : 8 * P.DT); // (words and titles age as pictures are drawn, so the last secs before a picture are really drawn)
    if (W.until && !W.there && W.until(G, P, G.mst)) W.there = W.t; if (W.n % 12 === 0) { const st = G.mst, v = W.prog(st); if (v > W.best + 25) { const d = W.t - W.bestT; if (d > W.stall) { W.stall = d; W.where = Math.round(W.best); W.stallT = W.bestT; } W.best = v; W.bestT = W.t; } }
    if (W.n % Math.round((trace || 0.5) / P.DT) === 0) { if (!trace && W.log.length > 14) W.log.shift(); const st = G.mst, f = q => Math.round(q.x) + ',' + Math.round(q.y); W.log.push(W.t.toFixed(1) + ' ' + (code === '15-3' ? 'b ' + f(st.b) + ' v ' + Math.round(st.b.vx) + ' on ' + st.b.on + ' hold ' + (st.k.hold ? st.k.hold.k : '-') + (st.k.held ? '*' : '') + ' claw ' + f(st.k) + ' worm ' + st.worm.m + st.worm.fed + ' oops ' + st.oops : code === '15-4' ? st.R.map(r => r.mode + ' ' + r.pi + ' ' + Math.round(r.prog)).join(' | ') : st.H.map(h => f(h) + (h.g && h.g.x ? '#' + h.g.n : h.g !== undefined && code === '15-2' ? (h.g > 0 ? 'v' : '^') : '')).join('  ') + (code === '15-1' ? ' ' + st.phase + ' hail ' + st.hail.toFixed(1) : ' zaps ' + st.zaps + (st.H.some(h => h.out) ? ' out' : ''))) + ' keys ' + Object.keys(k).filter(z => k[z]).join('') + (said ? ' "' + said + '"' : '') + (show ? '  ' + JSON.stringify(new Function('G', 'P', 'st', 'return ' + show)(G, P, st)) : '')); }
  };
  // --live: the game's own loop runs, with its own way of drawing and stepping. Its clock goes 50 ms a picture however long that took, and
  // its step() is this one, which moves the person's hands first
  if (live) {
    if (!W.open) {
      const real = window.requestAnimationFrame.bind(window), L = window.__live = window.__live || { now: performance.now(), step: window.step, on: null }; W.slow = []; W.open = true; W.last = 0;
      window.requestAnimationFrame = cb => setTimeout(() => real(() => { L.now += 50; cb(L.now); if (L.on) { W.pics = (W.pics || 0) + 1; if (Painters.wait > 0) W.miss = (W.miss || 0) + 1; } const now = performance.now(); if (L.on && W.last && now - W.last > 150) W.slow.push([+W.t.toFixed(1), Math.round(now - W.last)]); W.last = L.on ? now : 0; if (L.on && !Painters.on) W.off = W.off || [W.t, G.mode, Painters.broken]; }), 12);   // (12 ms for the painters: here the drawing itself takes all the cores, with a graphics chip it does not)
      window.step = dt => { for (let k = 0; L.on && k < Math.max(1, Math.round(live / 3)); k++) L.on(); }; G.manual = false; for (let k = 0; k < 400 && (k < 10 || Painters.busy(true)); k++) await wait(50);   // (what the loading screen waits for)
    }
    const L = window.__live; L.on = () => { if (on()) one(L.step); else L.on = null; }; while (L.on) { await wait(20); if (!on()) L.on = null; }
  } else while (on()) { one(P.step); if (performance.now() - busy > 40) { await wait(0); busy = performance.now(); } }
  const d = W.t - W.bestT; if (d > W.stall) { W.stall = d; W.where = Math.round(W.best); W.stallT = W.bestT; }
  const r = G.results[i], done = W.there || G.mode !== 'play' || W.t >= max || W.t - W.bestT >= stuck; if (!live) P.render(1 / 30); else if (done) { await wait(2500); if (r && !document.querySelector('#overlay')?.textContent) W.off = W.off || ['no results card']; }
  return { done, there: W.there, t: W.t, mode: G.mode, res: r ? { time: r.time, kind: r.kind, winner: r.winner, rounds: r.rounds, medal: r.medal && ['none', 'Bronze', 'Silver', 'Gold'][r.medal.tier], stats: r.stats } : null, stall: W.stall, where: W.where, stallT: W.stallT, said: [...new Set(W.said)], errs: [...P.CPU.errs], slow: W.slow || [], shiver: W.shiver || 0, miss: W.miss ? Math.ceil(100 * W.miss / W.pics) : 0, painters: W.off ? W.off.join() : true, log: done && (trace || !r && !W.there) ? W.log : [] };
}

(async () => {
  let url = 'file://' + root + '/index.html'; if (live || args.includes('--http')) { const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.woff2': 'font/woff2' }; const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); }).listen(0); srv.unref(); url = 'http://127.0.0.1:' + srv.address().port + '/index.html'; }
  const b = await chromium.launch(), errors = []; let bad = 0, n = 0;
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => errors.push(String(e.stack || e).split('\n').slice(0, 3).join(' ').slice(0, 260))); p.on('console', m => { if (m.type() === 'error' || /Lighting is off|^Light of|painter:|Painters:/.test(m.text())) errors.push(m.text().slice(0, 260)); });
  await p.addInitScript(() => { const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let seeded = gen(1); const other = gen(12345); window.__inStep = false; window.__seed = n => { seeded = gen((n >>> 0) || 1); }; Math.random = () => (window.__inStep ? seeded() : other()); });
  await p.goto(url); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G); await p.evaluate(people); if (args.includes('--fast')) await p.evaluate(() => { window.requestAnimationFrame = () => 0; }); if (shots) fs.mkdirSync(shots, { recursive: true });
  for (const seed of seeds) for (const style of styles) for (const human of who) {
    errors.length = 0; await p.evaluate(() => { window.__run = null; }); let r, k = 0; do { r = await p.evaluate(play, [code, human, style, seed, max, trace, skill, from, shots ? every : 60, stuck, show, live, until]); if (shots) await p.screenshot({ path: path.join(shots, `${code}-${style}${human}-${seed}-${String(k++).padStart(3, '0')}.jpg`), type: 'jpeg', quality: 80 }); } while (!r.done);
    if (r.painters !== true) errors.push('the painters are off, or no card: ' + r.painters); const ok = (r.res || r.there) && !errors.length && !r.errs.length; n++; if (!ok) bad++; if (r.log.length) console.log(r.log.join('\n'));
    console.log(`${code} ${['Pip', 'Bo '][human]} ${style.padEnd(8)} s${seed} ${ok ? 'OK ' : 'BAD'} ${r.res ? (r.res.kind === 'versus' ? 'winner ' + ['Pip', 'Bo'][r.res.winner] + ' ' + (r.res.rounds || []).join('-') : (r.res.medal || '') + ' ' + Math.round(r.res.time) + 's') : r.there ? 'there after ' + r.there.toFixed(1) + 's' : (r.t < max ? 'STUCK' : 'NOT FINISHED') + ' at ' + Math.round(r.t) + 's'}  longest stop ${r.stall.toFixed(0)}s at ${r.where} (t ${Math.round(r.stallT)})  ${r.res && r.res.stats ? JSON.stringify(r.res.stats) : ''}${r.said.length ? '  says: ' + r.said.join(' | ') : ''}${errors.length ? '  ERRORS ' + [...new Set(errors)].slice(0, 3).join(' || ') : ''}${r.errs.length ? '  CPU ' + r.errs.join(',') : ''}${r.shiver > 100 ? '  the computer turns round at once ' + r.shiver + ' times' : ''}${r.miss ? '  something not painted yet in ' + r.miss + ' of 100 pictures' : ''}${r.slow.length ? '  SLOW ' + r.slow.slice(0, 6).map(q => q[1] + ' ms at ' + q[0]).join(', ') : ''}`);
  }
  console.log(`${code}: ${n - bad} of ${n} runs finished without an error`); await b.close(); process.exit(0);
})();

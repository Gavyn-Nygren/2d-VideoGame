/* Pip & Bo - Computer partner brain for 19-1 Train Heist Hop. */
'use strict';

(() => {
  /* How the computer plays Train Heist Hop (MODES.heist). It reads the level's own helpers: top() the floor under a spot,
     wide() the next wide gap, beamIn() the next low beam, aim() a throw that reaches the friend, potIn() the boiling pots.
       always    duck under a beam, hop a tumbleweed, never start a jump a beam would catch
       carrying  walk on; at a wide gap wait at the edge until the friend stands across, then toss. A raccoon close by: toss it
                 to the friend if they are free, or hop over
       free      jump on raccoons near by, fetch a lying sack, jump the wide gap first and wait just past it, press the button
                 that only free hands reach
       Rex       the carrier keeps away and tosses when he is in the middle; the free one stays on his far side and jumps on
                 him when he lies on his face
     With a person it stays within reach of them and lets them take the lead. */
  const M = () => MODES.heist, SOLID = '%';
  const leap = (S, out, x) => { out.jump = 'tap'; S.hold = 0.36; S.aim = x; };
  const feet = p => p.y + p.h;
  // how far ahead the floor ends (px from the middle), or null
  function edge(x, fy, d, far = 150) { for (let k = 0; k <= far; k += 6) if (M().top(x + d * k, fy - 44) > 700) return k; return null; }
  function across(x, fy, d, from) { for (let k = from; k < from + 260; k += 6) if (M().top(x + d * k, fy - 100) < 700) return x + d * (k + 26); return x + d * 200; }
  // walk or hop to tx over crates, steps and small gaps. Stops short of wide gaps it may not take
  function go(S, p, tx, out, carry, dead = 6) {
    const x = cpuCx(p), fy = feet(p), dx = tx - x, d = Math.sign(dx) || 1, b = M().beamIn(x), beam = b !== null && b > -0.1 && b < 0.85;
    if (Math.abs(dx) <= dead) { cpuSeek(out, p, tx, dead); return true; }
    const c = Math.floor((x + d * 27) / T), r = Math.floor((fy - 4) / T); let wall = 0; while (wall < 5 && (SOLID.includes(tile(c, r - wall)) || (tile(c, r - wall) === 'Z' && !G.level.sw.Z.on))) wall++;
    if (wall) { if (wall > (carry ? 1 : 3) || beam) { cpuSeek(out, p, x, 4); return false; } out[d > 0 ? 'right' : 'left'] = true; if (!SOLID.includes(tile(Math.floor(x / T), r - 1 - wall))) leap(S, out, x + d * 44); return false; }
    const e = edge(x, fy, d), v = Math.abs(p.vx);
    if (e !== null && e < Math.abs(dx) + 30) {
      const land = across(x, fy, d, e + 6), gap = Math.abs(land - x) - e - 26; if ((carry && gap > 92) || (!carry && gap > 158)) { cpuSeek(out, p, x + d * (e - 26), 6); return false; }
      if (beam && e < 90) { cpuSeek(out, p, x + d * (e - 74), 8); return false; }
      if (gap > 92 && e < 80 && weedAt(x, land)) { cpuSeek(out, p, x + d * (e - 40), 6); return false; }
      if (gap > 92 && e < 40 && v < 120) S.back = 0.3; if (S.back > 0 && !beam) { out[d > 0 ? 'left' : 'right'] = true; return false; }
      S.ride = true; out[d > 0 ? 'right' : 'left'] = true; if (e <= 5 + v * 0.02) leap(S, out, land + d * 8); return false;
    }
    cpuSeek(out, p, tx, dead); return false;
  }

  // to a spot that moves: off only when it is well away, or the feet would never stand still
  function settle(S, out, p, t) { const d = Math.abs(t - cpuCx(p)); S.off = d > (S.off ? 14 : 52); if (S.off) cpuSeek(out, p, t, 14); }

  // never walk off the end of a car by mistake (after a sack in the air, away from a raccoon): stop at the edge
  function careful(S, p, out) {
    if (!p.grounded || out.jump || S.ride || p.onMover && p.onMover.kind !== 'flat' || out.down) return out; const v = Math.abs(p.vx), d = v > 30 ? Math.sign(p.vx) : out.right ? 1 : out.left ? -1 : 0; if (!d) return out;
    const x = cpuCx(p), e = edge(x, feet(p), d, 80); if (e === null || (e < 6 && M().top(x + d * 14, feet(p) - 44) < 700) || e > v * v / (2 * PHYS.fricG) + 8) return out; out.left = d > 0 && v > 30; out.right = d < 0 && v > 30; return out;
  }
  // a tumbleweed that would be there when the jump comes down
  const weedAt = (x, land) => G.mst.weeds.some(w => w.x > x - 10 && w.x < land + 190);

  cpuBrain('heist', {
    reset(S) { S.hold = 0; S.back = 0; S.aim = null; S.brave = 0; S.off = false; },
    think(S, p, o, dt, info) { S.ride = false; return careful(S, p, this.plan(S, p, o, dt, info)); },
    plan(S, p, o, dt, info) {
      const st = info.mst, out = {}; if (!st || !p.alive || info.intro) return out; const m = M(), x = cpuCx(p), ox = cpuCx(o), carry = m.held() === p.id, theirs = m.held() === o.id, s = st.sack, solo = cpuSolo(), up = o.alive && !st.down[o.id];
      if (p.grounded && CPU.last[p.id].left !== CPU.last[p.id].right) S.dir = CPU.last[p.id].left ? -1 : 1;
      S.back = Math.max(0, (S.back || 0) - dt); if (S.hold > 0) { S.hold -= dt; if (p.vy < 0) out.jump = true; }
      // off Rex's head: away from the end of the car
      if (!p.grounded && st.rex && ['walk', 'dash', 'wind'].includes(st.rex.st) && Math.abs(st.rex.x + st.rex.w / 2 - x) < 60 && p.y + p.h < st.rex.y + 12 && !(S.hold > 0)) { const r = st.rex, rx = r.x + r.w / 2; S.aim = rx < r.x0 + 120 ? rx + 130 : rx > r.x1 - 120 ? rx - 130 : rx + (Math.sign(x - rx) || 1) * 110; }
      if (!p.grounded) { if (p.vy < -470 && !(st.rex && st.rex.st !== 'gone') && !(S.hold > 0)) { const c = m.car(x), d = S.dir || 1; S.aim = c ? clamp(x + 70 * d, c.x0 + 40, c.x1 - 40) : null; } /* (thrown up by hay or a cow: on the way it was going) */ const a = S.aim; if (a !== null && a !== undefined) { const d = a - x - p.vx * 0.1; out.left = d < -5; out.right = d > 5; } else out.right = true; return out; }
      if (!(S.hold > 0.26)) S.aim = null;
      if (st.brake) return out;
      // the horses
      if (p.onMover && p.onMover.kind === 'horse') { if (st.t < 1.6 + p.id * 0.5) return out; if (p.onMover.x > 19.9 * T) leap(S, out, 23 * T); else out.right = true; return out; }
      const b = m.beamIn(x), q = m.beamIn(x + 14); if ((b !== null && b < 0.26 && b > -0.1) || (q !== null && q < 0.2 && q > -0.1)) { out.down = true; return out; }
      const w = st.weeds.find(w => w.x > x - 6 && w.x - x < 62 + Math.max(0, p.vx) * 0.22 && Math.abs(w.y - p.y) < 60); if (w && !(b !== null && b < 0.8)) { const e = edge(x, feet(p), 1, 130); leap(S, out, e !== null ? x + Math.min(0, e - 60) : x + 40); return out; }
      const pot = x < 206 * T && m.potIn(x + 34); if (pot && pot.x > x + 12 && !(st.gang.length && st.gang.some(e => e.sack))) { const clear = !pot.on && pot.left > 0.55; if (!clear) { cpuSeek(out, p, pot.x - 48, 6); return out; } out.right = true; return out; }

      // ---------- Ringtail Rex
      const R = st.rex; if (R && R.st !== 'gone') {
        const rx = R.x + R.w / 2, d = Math.abs(rx - x), od = Math.abs(rx - ox), lo = R.x0 + 26, hi = R.x1 - 26, mean = st.gang.find(e => e.st === 'run' && Math.abs(e.x - x) < 120);
        const on = R.st === 'dizzy' || R.sack; if (s.s === 'fly' && s.from >= 0 && s.from !== p.id) { cpuSeek(out, p, clamp(s.x + s.vx * 0.3, x - 30, x + 30), 6); return out; } if (on && !carry) { if (d < 74 && Math.abs(p.vx) < 400) leap(S, out, rx); else cpuSeek(out, p, rx + Math.sign(x - rx) * 58, 8); return out; }
        if (carry) {
          const a = m.aim(p), danger = R.st === 'wind' || R.st === 'dash' || d < 150; if (a && up && od > 78 && d + od > 210 && d / (d + od) > (danger ? 0.24 : 0.33) && d / (d + od) < 0.68 && (danger || d < 215) && (rx - x) * (rx - ox) < 0 && ['walk', 'wind', 'dash'].includes(R.st) && o.stun <= 0) { if (cpuFor(S, 'thr', true, dt) > 0.1) out.act = 'tap'; return out; } cpuFor(S, 'thr', false, dt);
          if (mean && a && od > 100 && Math.abs(mean.x - x) < 60) { out.act = 'tap'; return out; }
          if (['roar', 'drop', 'hurt', 'dizzy'].includes(R.st)) { cpuSeek(out, p, clamp((x < rx ? rx > lo + 150 : rx > hi - 150) ? rx - 230 : rx + 230, lo, hi), 26); return out; }
          const away = Math.sign(x - rx) || -1; cpuSeek(out, p, clamp(x + away * 80, lo, hi), 10); if (x < lo + 20 && d < 60 || x > hi - 20 && d < 60) out.jump = 'tap'; return out;
        }
        if (s.s === 'lie' || s.s === 'fly') { if (s.s === 'lie' ? (Math.abs(s.x - x) < Math.abs(s.x - ox) || !up) : s.from !== p.id) { cpuSeek(out, p, s.s === 'lie' ? s.x : x, 4); return out; } }
        if (mean && Math.abs(mean.x - x) < 70 && !carry) { leap(S, out, mean.x + 10); return out; }
        // one of the gang has it: after them, whoever is nearer
        const thief = st.gang.find(e => e.sack && e.st === 'run'); if (thief && (Math.abs(thief.x + 10 - x) < Math.abs(thief.x + 10 - ox) + 40 || !up || cpuFor(S, 'thief', true, dt) > 2)) { const fx = thief.x + 10 + thief.vx * 0.2; if (Math.abs(fx - x) < 62) leap(S, out, fx); else cpuSeek(out, p, clamp(fx, lo, hi), 6); return out; } if (!thief) cpuFor(S, 'thief', false, dt);
        // on his far side, a throw away from the friend
        const side = ox < rx ? 1 : -1; let t = clamp(rx + side * 165, lo, hi); if (Math.abs(t - ox) > 410) t = ox + side * 400; if ((x - rx) * side < 0 && d < 90) { leap(S, out, rx + side * 70); return out; } settle(S, out, p, clamp(t, lo, hi)); return out;
      }
      if (st.part >= 6) { // on to the brake
        // (he comes once both are here: wait for the friend, standing still)
        if (!st.rex && (x > 334.8 * T || (x > 331.6 * T && !st.gang.some(e => ['run', 'climb'].includes(e.st) && Math.abs(e.x + 10 - x) < 240)))) { settle(S, out, p, 333 * T); return out; }
        if (st.rex && st.rex.st === 'gone') { const lane = 360 * T + (p.id ? 20 : -20); if (m.inCab(p)) { cpuSeek(out, p, lane, 8); if (Math.abs(x - lane) < 26) out.act = true; if (solo && cpuFor(S, 'wait', !up || !m.inCab(o), dt) > 3) cpuSay(p, 'Help me pull!'); return out; } if (s.s === 'lie' && !carry && !theirs && Math.abs(s.x - x) < Math.abs(s.x - ox)) { go(S, p, s.x, out, false); return out; } go(S, p, lane, out, carry); return out; }
      }

      // ---------- raccoons
      const foes = st.gang.filter(e => ['run', 'climb'].includes(e.st) && Math.abs(e.x + 10 - x) < (e.sack ? 700 : e.x > x ? 240 : 90) && Math.abs(e.y - p.y) < 90 && !(e.sack === false && e.x > x + 200)), thief = foes.find(e => e.sack), foe = thief || foes.sort((a, c) => Math.abs(a.x - x) - Math.abs(c.x - x))[0];
      S.brave = foe && carry && Math.abs(foe.x + 10 - x) < 150 ? (S.brave || 0) + dt : Math.max(0, (S.brave || 0) - dt * 0.5);
      if (foe && !(b !== null && b < 0.8)) {
        const fx = foe.x + 10 + foe.vx * 0.22, d = fx - x;
        if (carry && Math.abs(d) < 92) { const a = m.aim(p); if (a && up && Math.abs(ox - fx) > 40 && Math.abs(ox - x) > 60) { out.act = 'tap'; return out; } if (Math.abs(d) < 52) { leap(S, out, fx); return out; } cpuSeek(out, p, S.brave > 0.9 || edge(x, feet(p), -Math.sign(d), 60) !== null ? fx : x - Math.sign(d) * 40, 6); return out; } // (one step back, but not for ever, nor off the car: then at them)
        const same = m.car(x) && m.car(foe.x + 10) === m.car(x); if (!carry && (same || foe.sack)) { if (Math.abs(d) < 66) { leap(S, out, fx); return out; } go(S, p, fx, out, false); return out; }
      }
      // ---------- a sack that nobody has
      const high = s.s === 'lie' && s.y < 15 * T && x < 157 * T && s.x > 156 * T; // (up on the stacked cars: only the giraffe gets one there, and she has to be let go all the way up)
      if ((s.s === 'hang' || s.s === 'lie') && !high) { const mine = s.s === 'hang' ? p.id === (solo ? cpuHuman() === 0 ? 1 : 0 : 0) || cpuFor(S, 'hang', true, dt) > 5 : Math.abs(s.x - x) <= Math.abs(s.x - ox) || !up || cpuFor(S, 'lie', true, dt) > 2.5; if (mine) { if (s.s === 'lie' && s.y < feet(p) - 40 && Math.abs(s.x - x) < 26) leap(S, out, s.x); else go(S, p, s.x, out, false, 5); return out; } if (s.s === 'hang') { go(S, p, 27.4 * T, out, false, 8); return out; } } else { cpuFor(S, 'lie', false, dt); }
      if (s.s === 'fly' && s.from >= 0 && s.from !== p.id) { const F = 0.3; cpuSeek(out, p, clamp(s.x + s.vx * F, x - 30, x + 30), 6); return out; }

      // ---------- the button only free hands reach
      if (x > 200 * T && x < 219 * T && !G.level.sw.Z.on) { if (carry) { go(S, p, 210.5 * T, out, true, 8); return out; } if (feet(p) < 20 * T + 4) { cpuSeek(out, p, (TH.button + 0.5) * T, 5); return out; } if (x > 212.4 * T && x < 213.8 * T && Math.abs(p.vx) < 60) { leap(S, out, 215.2 * T); return out; } if (x >= 213.8 * T) { cpuSeek(out, p, 213 * T, 6); return out; } go(S, p, 213 * T, out, false, 6); return out; }
      // ---------- the giraffe: step on her head, ride up, off at the top
      if (p.onMover && p.onMover.kind === 'neck') { const h = st.head, mid = h.x + h.w / 2 + (p.id ? 15 : -15); if (h.y < 13 * T - 4) { out.right = true; if (x > h.x + h.w - 12) leap(S, out, 158.4 * T); } else cpuSeek(out, p, mid, 6); return out; }
      if (x > 148.6 * T && x < 157 * T && feet(p) > 15 * T && !(b !== null && b < 0.8)) { const h = st.head; if (h.y < st.top - 40) { cpuSeek(out, p, h.x - 34, 6); return out; } if (x < h.x + 4) { if (x > h.x - 40) leap(S, out, h.x + 40); else out.right = true; } else if (x > h.x + h.w - 4) { if (x < h.x + h.w + 40) leap(S, out, h.x + 40); else out.left = true; } else leap(S, out, x); return out; }
      // ---------- all aboard the flat car
      if (x > 238 * T && x < 250.4 * T && (!st.cut.s || st.cut.s === 'wait')) { cpuSeek(out, p, (carry ? 246 : 248) * T, 8); return out; }

      // ---------- the run
      const g = m.wide(x), chase = st.front > 0;
      if (g && x < g.x1) {
        if (carry) { const over = up && ox > g.x1 - 6 && o.grounded; if (g.x0 - x < 330) { if (over && x > g.x0 - 250 && m.aim(p) && !(st.beams.length && b !== null && b < 0.35)) { if (cpuFor(S, 'thr', true, dt) > 0.12) out.act = 'tap'; return out; } cpuFor(S, 'thr', false, dt); go(S, p, g.x0 - 34, out, true, 8); const lost = cpuFor(S, 'gone', over && !m.aim(p) && x > g.x0 - 60, dt); if (lost > 0.6) cpuSay(p, 'Wait for me!'); if (lost > 1.8) { S.ride = true; out.left = false; out.right = true; return out; } // (they ran on, too far for a throw: off the end, and the horse brings it up to them)
          // (they don't jump: after a while the friend gets the gold and the computer goes first)
          const yours = cpuFor(S, 'yours', !over && x > g.x0 - 60, dt); if (solo && yours > 8 && up && o.grounded && o.stun <= 0 && m.car(ox) === m.car(x) && Math.abs(ox - x) > 46 && !foe && m.aim(p)) { cpuSay(p, 'Hold it, I go first!'); cpuFor(S, 'yours', false, dt); out.act = 'tap'; return out; } if (solo && yours > 2.4) cpuSay(p, 'You jump first!'); return out; } }
        else if (s.s !== 'ret' && !theirs && g.x0 - x < 200 && s.s === 'fly' && s.from === p.id) { cpuSeek(out, p, x, 5); return out; }
      }
      // (far enough ahead: let go of the keys. Braking by hand would turn the hero round at every step)
      if (!carry && theirs) { // free: ahead of the friend, but in reach. Past a wide gap: wait for the sack there
        const h = m.wide(ox); if (h && x > h.x1 - 4 && ox < h.x1) { go(S, p, h.x1 + 50, out, false, 8); if (solo && cpuFor(S, 'toss', ox > h.x0 - 130, dt) > 2.6) cpuSay(p, 'Toss it here!'); return out; }
        const ahead = x - ox, lim = h && h.x0 - ox < 260 ? 900 : 190; if (ahead > lim && !chase) { out.left = out.right = false; return out; }
      } else if (carry && x - ox > 210 && !chase && up) { out.left = out.right = false; return out; } else if (carry && !up && !chase) { out.left = out.right = false; return out; }
      go(S, p, x + 160, out, carry); return out;
    },
  });
})();

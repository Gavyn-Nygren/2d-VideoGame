#!/usr/bin/env node
// 1-4 Rope, Chain & Bungee: the chain over the mill race, the computer next to a simulated person who plays their own way.
// The person looks and decides 5 to 8 times a second, not every step. Styles:
//   slow    waits 1 to 2.5 s before every move          same    jumps onto the computer's post instead of past it
//   misser  often falls short and climbs up again       wander  walks about on the post, never quite still
//   hang    stays at the edge, the computer swings out  runner  jumps on at once, also while the computer is in the air
//           for the crank                                       (that pulls both down: many falls are normal here)
// Prints how long both need to the far side, falls, what the computer said, and every time it stepped off its post backwards.
// Usage: node tools/w1/chain-people.js [--styles=slow,same] [--secs=90] [--seed=1] [--trace=0.5]
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const opt = (k, d) => {
  const a = process.argv.find(x => x.startsWith('--' + k + '='));
  return a ? a.split('=')[1] : d;
};
const root = path.resolve(__dirname, '../..');
const styles = opt('styles', 'slow,same,misser,wander,hang,runner'),
  secs = opt('secs', 90),
  seed = opt('seed', 1),
  trace = opt('trace', 0);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', e => console.log('E', e.message.slice(0, 200)));
  await p.goto('file://' + root + '/index.html');
  await p.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  for (const mode of styles.split(','))
    for (const human of [0, 1])
      console.log(
        mode.padEnd(7),
        'person is',
        ['Pip', 'Bo '][human],
        await p.evaluate(
          ([mode, human, secs, trace, seed]) => {
            const P = window.__pipbo,
              i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === '1-4');
            let sd = seed * 7919 + human * 31 + mode.length;
            const R = () => {
              sd = (sd * 16807) % 2147483647;
              return sd / 2147483647;
            };
            G.manual = true;
            P.CPU.errs.clear();
            G.cpuOn = human ? [true, false] : [false, true];
            P.CPU.filter = null;
            P.loadLevel(i);
            const H = G.players[human],
              A = G.players[1 - human],
              st = G.mst,
              put = (q, x, row) => {
                q.x = x * T - q.w / 2;
                q.y = row * T - q.h;
                q.vx = q.vy = 0;
              };
            put(H, 85, 39);
            put(A, 84, 39);
            G.introT = 0;
            st.part = 2;
            MODES.bigclimb.tie('chain');
            st.goat.st = 'watch';
            st.goat.lane = 2;
            st.lift.ph = 9;
            const E = BC.mill.edge,
              inp = H.input,
              cx = q => q.x + q.w / 2,
              feet = q => q.y + q.h,
              K = x => Math.round((x - 2640) / 140),
              S = k => 2640 + 140 * k;
            let goal = 2,
              t = 0,
              wait = 0,
              ph = 0,
              said = [],
              log = [],
              back = [],
              best = 0,
              far = null,
              wasA = null,
              done = 0,
              keys = {},
              tk = 0,
              target = null,
              stuck = 0,
              bestT = 0;
            for (let n = 0; n < secs / P.DT; n++) {
              t += P.DT;
              const x = cx(H),
                ax = cx(A),
                hold = G.held,
                mine = hold && hold.hanger === human,
                th = mine ? Math.atan2(Math.sin(hold.th), Math.cos(hold.th)) : 0,
                bub = P.CPU.bubbles[A.id],
                say = bub && bub.t > 0 ? bub.text : '';
              if (say && said[said.length - 1] !== say) said.push(say);
              // a person looks and decides now and then, not every step
              if (--tk <= 0) {
                tk = Math.round(((mode === 'slow' ? 0.22 : 0.12) / P.DT) * (0.7 + R() * 0.6));
                keys = {};
                const ck = st.crank.st,
                  up = st.posts.every(q => q.up >= 1);
                if (ck === 'hook' || ck === 'fly' || !up) {
                  // the edge: drop off, swing out; or stay there and let the computer do it
                  if (mode === 'hang' || mode === 'same') {
                    if (H.grounded) {
                      if (ck === 'hook') {
                        if (x < E - 4) keys.right = 1;
                        else if (x > E + 6) keys.left = 1;
                      } else if (x < E - 4) keys.right = 1;
                    } else if (mine) keys.jump = 1;
                  } else if (H.grounded) {
                    if (ck === 'hook') keys.right = Math.abs(ax - E) < 16 || x < E - 60 ? 1 : 0;
                    else if (x < E - 100) keys.right = 1;
                  } else if (mine) {
                    if (ck === 'hook') {
                      keys.right = 1;
                      if (th < 0.5) keys.jump = 1;
                    } else if (!up) keys.jump = th > 0 ? 1 : 0;
                    else keys.right = 1;
                  }
                } else if (x > 124 * T - 10 && x < 128.6 * T && H.grounded) {
                  if (ax > 123.5 * T) {
                    const q = st.pads.find(q => q.m.x < 3910 && q.m.y > 1176 && q.m.y < 1206);
                    keys.right = x < 3856 || q ? 1 : 0;
                  }
                } else if (H.onMover && H.onMover.kind === 'pad') {
                  const m = H.onMover,
                    mx = m.x + m.w / 2;
                  if (m.y < 945 && mx > 4060) {
                    keys.right = 1;
                    if (mx > 4140) keys.jump = 1;
                  } else {
                    if (x < mx - 8) keys.right = 1;
                    if (x > mx + 8) keys.left = 1;
                  }
                } else if (x > 138 * T) {
                  if (H.grounded) keys.right = x < 151 * T ? 1 : 0;
                  else keys.right = 1;
                } else if (H.grounded) {
                  const kh = K(x),
                    ka = K(ax);
                  wait -= tk * P.DT;
                  if (wait > 0) {
                    if (mode === 'wander') {
                      if (x > S(kh) + 14 && kh > 0) keys.left = 1;
                      else if (x < S(kh) - 14) keys.right = 1;
                      else keys[R() < 0.5 ? 'left' : 'right'] = R() < 0.5 ? 1 : 0;
                    }
                  } else if (!A.grounded && mode !== 'runner') {
                  } else if (
                    ka > kh ||
                    (ka === kh && ax < x && /You first/.test(say)) ||
                    (mode === 'runner' && ka >= kh) ||
                    (mode === 'same' && ka === kh)
                  ) {
                    // my turn
                    if (x < S(kh) + (mode === 'same' ? 14 : 4)) keys.right = 1;
                    else {
                      keys.right = 1;
                      keys.jump = 1;
                      wait = 0;
                      ph = R();
                      goal = ka > kh ? ka : kh + 1;
                    }
                  } else if (kh > ka) {
                    if (x > S(kh) + 8) keys.left = 1;
                    else if (x < S(kh) - 8) keys.right = 1;
                    stuck = 0;
                  }
                } else if (mine) {
                  const under = K(ax) === 3 || K(ax) === 4;
                  stuck += tk * P.DT;
                  if (mode === 'misser' && ph < 0.5 && th > 0) {
                    if (stuck < 1.2) keys = {};
                    else keys.jump = 1;
                  } else if (under) {
                    if (th > 1.2 || th < -2) {
                      keys.right = 1;
                      if (th > 1.75 || th < -2) keys.down = th < -1.7 || th > 2.4 ? 1 : 0;
                    } else if (th > -0.2) {
                      keys.jump = 1;
                    } else keys.right = 1;
                  } else if (th < -0.2) ((keys.right = 1), (keys.jump = th < -2 ? 1 : 0));
                  else if (th > 1.5) {
                    keys.jump = 1;
                    keys.left = th > 1.6 && th < 2.6 ? 1 : 0;
                  } else if (th > 0.4) keys.jump = 1;
                  else keys.right = 0;
                } else {
                  keys.right = 1;
                  keys.jump = H.vy < 0 ? 1 : 0;
                  if (mode === 'same') {
                    if (x > S(goal) - 22) keys.right = 0;
                  }
                }
                if (!H.grounded) wait = { slow: 1.6, wander: 1.4, misser: 0.8, hang: 0.5, same: 0.5, runner: 0.15 }[mode] * (0.6 + R());
              }
              for (const k of ['left', 'right', 'down', 'up', 'jump']) inp[k] = !!keys[k];
              const j = inp.jump;
              if (j && !H.prevJump) H.pendingJump = true;
              H.prevJump = j;
              P.CPU.idle[human] = 0;
              const ag = A.grounded,
                ak = K(ax),
                px = ax,
                ho = `${H.grounded ? 'stands' : mine ? 'swings ' + th.toFixed(1) : 'jumps'} at ${((x - 2640) / 140).toFixed(2)}`;
              P.step(P.DT);
              if (A.grounded) {
                if (far === null || !A.alive) far = ak;
                if (wasA && !ag && ak < wasA.k && A.alive) back.push(`${t.toFixed(1)} s: from ${wasA.k} back to ${ak} (then: ${wasA.ho})`);
                wasA = null;
              } else if (ag && A.alive) wasA = { k: ak, ho, t, l: A.input.left || A.vx < -20 };
              if (!A.alive || !H.alive) wasA = null;
              if (ag && !A.grounded && (A.input.left || A.vx < -30) && ak >= 1 && ax < 138 * T)
                back.push(`${t.toFixed(1)} s: steps off ${((ax - 2640) / 140).toFixed(2)} to the left (person ${ho})`);
              const m = Math.min(cx(H), cx(A));
              if (m > best + 60) {
                best = m;
                bestT = t;
              }
              if (trace && n % Math.round(trace / P.DT) === 0)
                log.push(
                  `${t.toFixed(1)} H ${((cx(H) - 2640) / 140).toFixed(2)},${(feet(H) / T).toFixed(1)}${H.grounded ? 'g' : mine ? 'h' + th.toFixed(1) : ''}${H.alive ? '' : 'X'} ${Object.keys(keys).filter(k => keys[k])} | A ${((cx(A) - 2640) / 140).toFixed(2)},${(feet(A) / T).toFixed(1)}${A.grounded ? 'g' : hold && !mine ? 'h' : ''} ${Object.keys(P.CPU.last[A.id]).filter(k => P.CPU.last[A.id][k])} ${say} ${st.crank.st}`,
                );
              if (cx(A) > 146 * T && cx(H) > 146 * T) {
                done = t;
                break;
              }
            }
            return (
              (done
                ? 'ACROSS in ' + done.toFixed(0) + ' s'
                : `NOT ACROSS (furthest ${((best - 2640) / 140).toFixed(1)} at ${bestT.toFixed(0)} s; person ${((cx(H) - 2640) / 140).toFixed(1)}, computer ${((cx(A) - 2640) / 140).toFixed(1)})`) +
              `, falls ${G.falls}, says: ${[...new Set(said)].join(' | ')}` +
              (back.length ? `\n   back ${back.length}x: ` + back.slice(0, 6).join('\n     ') : '') +
              ([...P.CPU.errs].length ? '\n ERR ' + [...P.CPU.errs] : '') +
              (log.length ? '\n  ' + log.join('\n  ') : '')
            );
          },
          [mode, human, +secs, +trace, +seed],
        ),
      );
  await b.close();
})();

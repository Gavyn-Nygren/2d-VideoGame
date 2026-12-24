#!/usr/bin/env node
// 1-2 Boost Me Up: Bramble Lane, the computer next to a simulated person who does not wait for it. Styles:
//   rush     puts the boots on, takes the computer on their head and walks on without a stop (rushoff: from a run-up)
//   early    walks off with the boots before the computer is on their head       back   the same, but comes back when asked
//   rider    the computer wears the boots, the person rides and hops over the boughs
// Usage: node tools/w1/bramble-people.js [--styles=rush,early] [--secs=40] [--trace=0.5]
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const opt = (k, d) => {
  const a = process.argv.find(x => x.startsWith('--' + k + '='));
  return a ? a.split('=')[1] : d;
};
const root = path.resolve(__dirname, '../..');
const modes = opt('styles', 'rush,rushoff,early,back,rider'),
  secs = opt('secs', 40),
  trace = opt('trace', 0);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', e => console.log('E', e.message.slice(0, 200)));
  await p.goto('file://' + root + '/index.html');
  await p.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  for (const mode of modes.split(','))
    for (const human of [0, 1])
      console.log(
        mode.padEnd(8),
        'person is',
        ['Pip', 'Bo '][human],
        await p.evaluate(
          ([mode, human, secs, trace]) => {
            const P = window.__pipbo,
              i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === '1-2');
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
            put(H, 29, 112);
            put(A, 27, 112);
            G.introT = 0;
            st.apple.on = 'set';
            let boots = mode === 'rider' ? A : H;
            st.boots = boots.id;
            st.bootsT = 0;
            let t = 0,
              said = [],
              stuck = 0,
              last = 0,
              log = [],
              done = 0;
            const cx = q => (q.x + q.w / 2) / T,
              inp = H.input;
            const on = (r, c) => r.onPartner && r.grounded && Math.abs(r.y + r.h - c.y) < 3;
            let ph = 0,
              wait = 0;
            const key = (k, v) => {
              inp[k] = v;
            };
            for (let n = 0; n < secs / P.DT; n++) {
              t += P.DT;
              for (const k in inp) inp[k] = false;
              const x = cx(H),
                bub = P.CPU.bubbles[A.id],
                said1 = bub && bub.t > 0 ? bub.text : '';
              if (said1 && said[said.length - 1] !== said1) said.push(said1);
              let right = false,
                jump = false;
              if (mode === 'early')
                right = x < 70; // never waits for the partner
              else if (mode === 'rush' || mode === 'rushoff' || mode === 'back') {
                if (!ph) {
                  inp.right = x < 32.2;
                  if (Math.abs(x - 32.2) < 0.4) inp.right = false;
                  if (on(A, H)) ph = 1;
                } else if (ph === 1) {
                  right = x < 70;
                  if (mode === 'back' && /back/i.test(said1) && cx(A) < x - 1.5) {
                    wait += P.DT;
                    if (wait > 1.2) ph = 2;
                  }
                } else {
                  inp.left = x > cx(A) + 1.6;
                  if (Math.abs(x - cx(A) - 1.6) < 0.35 || on(A, H)) {
                    inp.left = false;
                    if (on(A, H) && cx(A) > 33) {
                      ph = 1;
                      wait = 0;
                    }
                  }
                }
              } else if (mode === 'rider') {
                const c = A;
                if (on(H, c)) {
                  const q = BMU.low.find(b => b[0] * T - (H.x + H.w) > -4 && b[0] * T - (H.x + H.w) < 26);
                  if (q) jump = right = true;
                } else if (H.grounded && H.y + H.h <= 110 * T + 3) {
                  right = n % 200 > 60;
                  if (x > 49.4 && x < 50) right = n % 900 > 700;
                } else if (H.grounded) {
                  if (x < 31) right = true;
                  else if (Math.abs(x - cx(c)) < 1.6) {
                    jump = true;
                    right = x < cx(c);
                    inp.left = x > cx(c);
                  } else {
                    right = x < cx(c);
                    inp.left = !right;
                  }
                } else {
                  right = x < cx(c) || x < 40;
                }
              }
              if (right) {
                inp.right = true;
                const e = BMU.stone[0] * T - (H.x + H.w);
                if (H.grounded && e > -2 && e < 22) jump = true;
                if (Math.abs(H.vx) < 5 && H.grounded && x > 33 && x < 69) jump = jump || n % 30 < 3;
              }
              if (!H.grounded && H.vy < 0) jump = true;
              if (jump && !H.prevJump) H.pendingJump = true;
              H.prevJump = jump;
              inp.jump = jump;
              P.CPU.idle[human] = 0;
              P.step(P.DT);
              if (trace && n % Math.round(trace / P.DT) === 0)
                log.push(
                  `${t.toFixed(1)} H ${cx(H).toFixed(1)},${((H.y + H.h) / T).toFixed(1)}${H.alive ? '' : 'X'} A ${cx(A).toFixed(1)},${((A.y + A.h) / T).toFixed(1)}${A.alive ? '' : 'X'} ${said1}`,
                );
              if (cx(A) > 62.6 && cx(H) > 62.6 && A.grounded) {
                done = t;
                break;
              }
            }
            return (
              (done ? 'BOTH THROUGH in ' + done.toFixed(1) + ' s' : 'NOT THROUGH') +
              `, person at ${cx(H).toFixed(1)}, computer at ${cx(A).toFixed(1)},${((A.y + A.h) / T).toFixed(1)}, falls ${G.falls}, says: ${[...new Set(said)].join(' | ')}` +
              (log.length ? '\n  ' + log.join('\n  ') : '')
            );
          },
          [mode, human, +secs, +trace],
        ),
      );
  await b.close();
})();

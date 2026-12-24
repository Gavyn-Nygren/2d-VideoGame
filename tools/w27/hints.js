#!/usr/bin/env node
// World 27: do the hints on screen work for somebody who does exactly what they say?
//
//   node tools/w27/hints.js            27-1: BRUTE's fight, played by two people who only follow the hints, 0.1 to 0.55 s late
//   node tools/w27/hints.js buttons    27-2: every button, bell and stack of crates, from 190 px before to 60 px past it: the hint shows, the key
//                                      goes down at once; it must work. (What stays: spots inside something, and the bells for a hero set down in a fence.)
//   --game=<folder>  another copy of the game
'use strict';
const path = require('path'), { chromium } = require('playwright');
const args = process.argv.slice(2), game = path.resolve((args.find(a => a.startsWith('--game=')) || '').slice(7) || path.join(__dirname, '../..'));

// both people let go of everything while a level starts
const setup = () => {
  const P = window.__pipbo, G = P.G; window.requestAnimationFrame = () => 0; G.manual = true; const seen = [], was = HUD.prompt;
  HUD.prompt = function (k, key, text) { seen.push([k, [].concat(key).pop(), text]); return was.apply(this, arguments); };
  window.__w27 = {
    load(code) { G.cpuOn = [false, false]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); for (let k = 0; k < 200; k++) this.step({}, {}); return G.mst; },
    step(a, b) { cpuApply(G.players[0], a); cpuApply(G.players[1], b); P.step(P.DT); },
    hints() { seen.length = 0; G.lmode.hud(); return seen.slice(); },
  };
};

async function fight() {
  const P = window.__pipbo, G = P.G, T = window.__w27, out = [];
  for (const lag of [0.1, 0.25, 0.4, 0.55]) {
    const S = T.load('27-1'), M = G.lmode, hits = {}, late = [[], []], down = [{}, {}], hurt = M.hurt; let k = 0;
    Object.assign(S, { sun: true, duel: 2, s1: 99 }); Object.assign(S.M, { x: S.c.arena.x0 + 90, y: MECH.A - 20, vx: 0, vy: 10, on: null, m: 'go' });
    M.hurt = function (st) { const x = hurt.apply(this, arguments); if (x !== false && st.B && st.B.atk) hits[st.B.atk] = (hits[st.B.atk] || 0) + 1; return x; };
    for (; k < 120 * 150 && !(S.B && S.B.m === 'shove') && G.mode === 'play'; k++) {
      const seen = T.hints(), press = [0, 1].map(id => {
        const o = {}; late[id].push(Object.fromEntries(seen.filter(h => h[0] === id).map(h => [h[1], 1]))); const w = late[id].length > lag / P.DT ? late[id].shift() : {};
        for (const n of ['left', 'right', 'down']) o[n] = !!w[n]; for (const n of ['jump', 'act']) { down[id][n] = w[n] ? (down[id][n] || 0) + P.DT : 0; o[n] = down[id][n] > 0 && down[id][n] % 0.5 < 0.15; } return o;
      });
      T.step(press[0], press[1]); if (k % 600 === 0) await new Promise(r => setTimeout(r, 0));
    }
    M.hurt = hurt; out.push(`${lag} s late: ${S.B && S.B.m === 'shove' ? 'BRUTE beaten' : 'NOT BEATEN'} after ${Math.round(k * P.DT)} s, hit by ${JSON.stringify(hits)}`);
  }
  return out;
}

function buttons() {
  const G = window.__pipbo.G, T = window.__w27, SAYS = { btn: 'Hit it!', crates: 'Smash!' }, out = []; let n = 0;
  T.load('27-2').c.T.forEach((t, at) => {
    if (!SAYS[t.kind]) return; const id = t.who === 1 ? 1 : 0, bad = [];
    for (const run of [false, true]) for (let d = -190; d <= 60; d += 10) {
      const S = T.load('27-2'), H = S.H[id], q = S.c.T[at]; let told = -1, ok = false; Object.assign(H, { x: q.x + d, y: q.y - 20, vx: run ? 300 : 0, vy: 50, on: null });
      for (let k = 0; k < 100 && !ok; k++) { if (told < 0 && T.hints().some(h => h[0] === id && h[2] === SAYS[t.kind])) told = k; const o = [{}, {}]; o[id] = { right: run, act: told >= 0 && k - told < 6 }; T.step(o[0], o[1]); ok = !!q.st; }
      if (told >= 0) { n++; if (!ok) bad.push((run ? 'running ' : 'standing ') + d); }
    }
    if (bad.length) out.push(`${t.kind}${t.skin === 'bell' ? ' (bell)' : ''} at ${Math.round(t.x)}: ${bad.join(', ')}`);
  });
  out.push(`${n} presses`); return out;
}

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.on('pageerror', e => console.log('page error:', e.message));
  await page.goto('file://' + path.join(game, 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G && document.fonts.status === 'loaded');
  await page.evaluate(setup); console.log((await page.evaluate(args.includes('buttons') ? buttons : fight)).join('\n')); await browser.close();
})();

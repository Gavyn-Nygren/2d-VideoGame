#!/usr/bin/env node
// World 12 the way it is really played: one person, the computer beside them (12-4: against them). Full runs from the
// first second to the result card. The person looks and decides 4 to 8 times a second, presses a little late, misses
// some of it, and has a style of their own:
//   steady  plays along                              slow     late, and stops for 1 to 3 s every few seconds
//   wander  goes the wrong way for a moment, often   rush     always ahead, jumps and presses too early
//   masher  hits jump and the action all the time    contrary leans, sweeps and steers against the computer for a while
//   away    puts the pad down for 8 to 14 s, twice   clumsy   a bit of everything
//   novice  has just read the card: does the plain thing for what is right in front of them, nothing clever
//   lazy    a novice who lets the computer do nearly half of the work
// (All but the last two look at the level with the computer's own eyes and then spoil what they see. The last two don't.)
// And with --wild the useless ones, who find traps that people of good will never see:
//   lost     runs about, any direction, any button   tail     always goes where the computer is and does what it does
//   mix      another style every 8 to 20 s           idle     never touches the pad
// A run is good when it ends with a result and nothing went wrong on the way: an error on the page or in a brain, a number
// that is none, no way made for 25 s (a soft lock), the computer pushing against something for 6 s without getting anywhere,
// the light switched off, a result card with a hole in it, one word that comes up again and again without a stop, the
// computer trembling left and right (more than 14 turns in 3 s). (idle: the level need not end, but nothing may break.) The picture is drawn now and then, so that art that breaks shows.
//
// Usage: node tools/w12/people.js 12-1 [--runs=10] [--from=1] [--style=slow] [--human=0|1] [--max=700] [--trace=5] [--draw=2]
//        [--film=dir --every=2 --span=30,60] (pictures, to see how the two move) [--wide=1600] (how big)
//        [--words] (how often each word came up: how many crashes, how many great jumps)
//        [--wild] (lost, tail, mix and idle in turn)
//        [--skill=easy|normal|hard] (12-4: how good the computer is; by default the runs go through all three)
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const opt = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const code = process.argv.slice(2).find(a => !a.startsWith('--')) || '12-1', runs = +opt('runs', 10), from = +opt('from', 1), max = +opt('max', 700), trace = +opt('trace', 0), draw = +opt('draw', 2), film = opt('film', ''), words = process.argv.includes('--words'), every = +opt('every', 2), span = opt('span', '0,9999').split(',').map(Number);
const STYLES = ['steady', 'slow', 'wander', 'rush', 'masher', 'contrary', 'away', 'novice', 'lazy', 'clumsy'], WILD = ['lost', 'tail', 'mix', 'idle'], wild = process.argv.includes('--wild');

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: +opt('wide', 960), height: +opt('wide', 960) * 9 / 16 } }), errors = [];
  page.on('pageerror', e => errors.push('page: ' + String(e.stack || e).split('\n').slice(0, 3).join(' ').replace(/file:\S*\/js\//g, '')));
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' || /Lighting is off|painter:|threw|failed/.test(t)) errors.push(m.type() + ': ' + t.slice(0, 240)); });
  await page.addInitScript(() => {
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; let seeded = gen(1); const other = gen(12345);
    window.__in = false; window.__seed = n => { seeded = gen((n >>> 0) || 1); }; Math.random = () => (window.__in ? seeded() : other());
  });
  await page.goto('file://' + path.resolve(__dirname, '../..') + '/index.html');
  await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  if (film) { require('fs').mkdirSync(film, { recursive: true }); await page.exposeFunction('__snap', async name => { await page.screenshot({ path: path.join(film, name + '.jpg'), type: 'jpeg', quality: 80 }); }); }
  let good = 0, row = 0;
  for (let n = from; n < from + runs; n++) {
    errors.length = 0; const style = opt('style', wild ? WILD[(n - 1) % 4] : STYLES[(n - 1) % STYLES.length]), human = +opt('human', n + Math.floor((n - 1) / (wild ? 4 : STYLES.length)) & 1), skill = opt('skill', ['normal', 'easy', 'hard'][n % 3]), t0 = Date.now();
    const r = await page.evaluate(async ({ code, n, style: styled, human, max, trace, skill, draw, film, every, span, STYLES }) => {
      let style = styled === 'mix' ? 'clumsy' : styled, change = 0;
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), versus = P.LEVELS[i].kind === 'versus', comp = 1 - human;
      window.requestAnimationFrame = () => 0; window.__seed(n * 7919 + human * 31); window.__in = true; const R = (a, b) => a + (b - a) * Math.random(); G.manual = true; CPU.errs.clear(); CPU.filter = null; CPU.skillOf = [null, null]; if (versus) { CPU.skillOf[comp] = skill; CPU.skillOf[human] = 'hard'; } G.cpuOn = human ? [true, false] : [false, true]; delete G.results[i];
      document.getElementById('overlay').style.display = 'none'; P.loadLevel(i); const said = {}, when = {}, word = FX.word; FX.word = function (w) { said[w] = (said[w] || 0) + 1; const L = when[w] = (when[w] || []).filter(q => q > t - 1); L.push(t); if (L.length > 6 && !/^\+\d/.test(w)) say('word ' + w, 'the word ' + w + ' comes up ' + L.length + ' times in a second'); return word.apply(this, arguments); }; const H = G.players[human], C = G.players[comp], mem = { own: { lag: 0.3, margin: 5, poke: 0.5, slap: 0.35, hesitate: 0.15, lead: 0.8, chase: 0.8, seeBot: 0.6, range: 360, back: 0.7 } }; // (12-4: how good the person is, whatever the computer is set to)
     
      // ----- somebody who has only read the card
      const keysTo = (out, dx, dy, dead) => { if (dx > dead) out.right = true; else if (dx < -dead) out.left = true; if (dy > dead) out.down = true; else if (dy < -dead) out.up = true; return out; }, first = (L, f) => { let b = null; for (const q of L) if (f(q) && (!b || (q.x || q.z) < (b.x || b.z))) b = q; return b; };
      const novice = { think(b, me) {
        const st = G.mst, out = {}, id = me.id;
        if (code === '12-1') { const s = st.s, h = st.h[id]; if (st.ph === 'push') return { act: true }; if (st.ph === 'party' || s.gone) return out; const q = first(st.items, q => q.k === 'pen' && !q.dead && q.x > s.x + 30), y = q ? q.y : cuMid(s.x + 200); if (st.ph === 'ride') { if (y > s.y + 18) out.down = true; else if (y < s.y - 18) out.up = true; return out; } const side = y > s.y + 14 ? 1 : y < s.y - 14 ? -1 : 0; keysTo(out, s.x + 78 - h.x, s.y + side * 46 - h.y, 16); if (Math.abs(s.x + 78 - h.x) < 70 && Math.abs(s.y + side * 46 - h.y) < 40) out.act = true; return out; }
        if (code === '12-2') { const s = st.b; if (st.ph === 'push') { const u = (st.T / SLD.beat) % 1; if (u < 0.12 && b.u > 0.5) out.act = 'tap'; b.u = u; if (s.z > 58 && !s.in[id]) out.jump = 'tap'; return out; } if (st.ph === 'end') return { down: true }; const q = first(st.items, q => (q.k === 'gem' || q.k === 'pad') && !q.hit && q.z > s.z + 4), g = first(st.items, q => (q.k === 'log' || q.k === 'gap' || q.k === 'beam') && !q.hit && q.z > s.z + 0.5); if (q && q.a > s.a + 0.12) out.right = true; else if (q && q.a < s.a - 0.12) out.left = true; if (g) { const T = (g.z - s.z) / Math.max(12, s.v); if (g.k === 'beam') out.down = T < 0.8; else if (T < 0.3 + (b.err || 0) && s.hop[id] > 0.8) { out.jump = 'tap'; b.err = (Math.random() - 0.5) * 0.16; } } out.act = id ? !!sldBend(st.tr, s.z) : (st.T % 0.8 < 0.2 ? 'tap' : false); return out; }
        if (code === '12-3') { const p = st.p, c = st.b; if (st.end) return out; if (!id) { out.right = true; if (p.ph === 'ski') { const r = sjRamp(p.x), lip = r ? r[0][1] : p.x > 28600 ? SJ.lip : 0; if (lip && lip - p.x < 60 && lip > p.x) out.jump = true; } else { const q = first(st.items, q => (q.k === 'ring' || q.k === 'star') && !q.got && q.id !== 1 && q.x > p.x + 20); if (q && p.y < q.y - 70) out.down = true; } return out; } if (c.x < p.x + 30) out.right = true; else if (c.x > p.x + 90) out.left = true; if (p.ph === 'fly' && sjG(p.x) - p.y < 240) out.act = true; const q = first(st.items, q => (q.k === 'log' || q.k === 'bear' || q.k === 'gap') && !(q.down > 0) && q.x - (q.w || 0) > c.x); if (q && q.x - q.w - c.x < 60) out.jump = 'tap'; if (c.big && st.items.some(q => q.id === 1 && !q.got && q.x > c.x && q.x < c.x + 330 && q.y < c.y - 10)) out.act = true; return out; }
        const m = st.sk && st.sk[id]; if (!m) return out; let k = st.pucks.find(q => q.carrier === id), R = HOCKEY_RINK; if (k) { const gx = R.gl[1 - id], d = Math.abs(gx - m.x); keysTo(out, gx - m.x, (d < 300 ? R.cy + (b.o || 30) : R.cy + 60) - m.y, 14); if (d < 330 && Math.random() < 0.3) { out.act = 'tap'; b.o = -(b.o || 30); } return out; } let bd = 1e9; for (const q of st.pucks) { const d = Math.hypot(q.x - m.x, q.y - m.y); if (d < bd) { bd = d; k = q; } } if (k) { keysTo(out, k.x - m.x, k.y - m.y, 8); if (k.carrier === 1 - id && bd < 60) out.act = 'tap'; } return out;
      } };
      const brain = style === 'novice' || style === 'lazy' ? novice : cpuBrainFor(G.level.def); if (brain.reset) brain.reset(mem, H, cpuInfo(H));
      // ----- the person
      const has = (...s) => s.includes(style) || style === 'clumsy', late = styled === 'slow' ? 0.3 : 0.17, lost = { t: 0, k: {} }, me = { look: 0, keys: {}, queue: [], pause: 0, nextPause: R(3, 7), wrong: 0, nextWrong: R(3, 7), dir: 'left', anti: 0, nextAnti: R(5, 9), away: 0, nextAway: R(12, 40), aways: 0, tap: {} };
      const person = dt => {
        if (styled === 'mix' && (change -= dt) <= 0) { change = R(8, 20); style = STYLES.concat('lost', 'tail').filter(q => q !== 'novice' && q !== 'lazy')[Math.floor(R(0, STYLES.length))]; }
        if (style === 'idle') return {};
        if (style === 'lost') { if ((lost.t -= dt) <= 0) { lost.t = R(0.2, 1.6); lost.k = {}; for (const [a, z, p] of [['left', 'right', 0.42], ['up', 'down', 0.42]]) { const u = Math.random(); if (u < p) lost.k[a] = true; else if (u < 2 * p) lost.k[z] = true; } if (Math.random() < 0.3) lost.k.act = true; if (Math.random() < 0.3) me.tap.jump = [R(0, 0.5), 0.1]; if (Math.random() < 0.3) me.tap.act = [R(0, 0.5), 0.1]; } const out = Object.assign({}, lost.k); for (const k in me.tap) { const q = me.tap[k]; if (q[0] > 0) q[0] -= dt; else if (q[1] > 0) { q[1] -= dt; out[k] = true; } else delete me.tap[k]; } return out; }
        if (style === 'tail') { const st = G.mst, a = at(st, human), c = at(st, comp), o = CPU.last[comp], out = {}; if (a && c) keysTo(out, c[0] - a[0], c[1] - a[1], 6); else for (const k of ['left', 'right', 'up', 'down']) if (o[k]) out[k] = true; for (const k of ['jump', 'act']) if (o[k] && Math.random() < 0.8) out[k] = true; return out; }
        // away from the pad, or a rest
        if (style === 'away') { if (me.away > 0) { me.away -= dt; return {}; } me.nextAway -= dt; if (me.nextAway <= 0 && me.aways < 2) { me.aways++; me.away = R(8, 14); me.nextAway = R(25, 60); } }
        if (has('slow') || style === 'lazy') { if (me.pause > 0) { me.pause -= dt; me.queue.length = 0; me.keys = {}; return {}; } me.nextPause -= dt; if (me.nextPause <= 0) { me.pause = style === 'lazy' ? R(2, 4) : R(1, 3); me.nextPause = R(4, 9); } }
        if ((me.look -= dt) <= 0) {
          me.look = R(0.12, 0.24); let out = {}; try { out = Object.assign({}, brain.think(mem, H, C, dt, cpuInfo(H)) || {}); } catch (e) { errs.push('the test person: ' + e.message); }
          for (const k of ['jump', 'act']) if (out[k] === 'tap') { delete out[k]; if (Math.random() > (style === 'steady' ? 0.05 : 0.15)) me.tap[k] = [R(0, 0.11), 0.09]; }
          me.queue.push([late * R(0.6, 1.3), out]);
        } else if (brain.think) { // what has to be pressed at one moment is seen between two looks as well
          const T = CPU.last[human]; let out = {}; try { out = brain.think(mem, H, C, dt, cpuInfo(H)) || {}; } catch (e) { /* told above */ } for (const k of ['jump', 'act']) if (out[k] === 'tap' && !me.tap[k] && !T[k]) { if (Math.random() > (style === 'steady' ? 0.05 : 0.15)) me.tap[k] = [R(0, 0.11), 0.09]; else me.tap[k] = [0.3, 0]; }
        }
        for (const q of me.queue) q[0] -= dt; while (me.queue.length && me.queue[0][0] <= 0) me.keys = me.queue.shift()[1]; let out = Object.assign({}, me.keys);
        for (const k in me.tap) { const q = me.tap[k]; if (q[0] > 0) q[0] -= dt; else if (q[1] > 0) { q[1] -= dt; out[k] = true; } else delete me.tap[k]; }
        if (has('wander')) { me.nextWrong -= dt; if (me.nextWrong <= 0) { me.wrong = R(0.5, 1.6); me.nextWrong = me.wrong + R(3, 7); me.dir = ['left', 'right', 'up', 'down'][Math.floor(R(0, 4))]; } if (me.wrong > 0) { me.wrong -= dt; out = { [me.dir]: true, act: out.act && Math.random() < 0.5 }; } }
        if (style === 'rush') { if (code !== '12-2') { out.right = true; delete out.left; } if (Math.random() < dt * 0.7) me.tap.jump = [0, 0.1]; if (Math.random() < dt * 0.8) me.tap.act = [0, 0.3]; }
        if (has('masher')) { if (Math.random() < dt * (style === 'masher' ? 3 : 0.6)) me.tap.jump = [0, 0.1]; if (Math.random() < dt * (style === 'masher' ? 3 : 0.6)) me.tap.act = [0, 0.12]; }
        if (has('contrary')) { me.nextAnti -= dt; if (me.nextAnti <= 0) { me.anti = R(1, 3); me.nextAnti = me.anti + R(4, 8); } if (me.anti > 0) { me.anti -= dt; const o = CPU.last[comp]; for (const [a, z] of [['left', 'right'], ['up', 'down']]) if (o[a] || o[z]) { out[a] = !!o[z]; out[z] = !!o[a]; } } }
        return out;
      };
      // ----- what to look at
      const errs = []; let rest = null, still = 0; const way = { '12-1': st => (st.ph === 'party' ? 1e6 + st.T : st.s.x + (st.part === 7 ? st.T * 6 : 0) + (st.ph === 'push' ? 0 : 0)), '12-2': st => (st.ph === 'end' ? 1e6 + st.T : st.b.z), '12-3': st => (st.end ? 1e6 + st.T : Math.min(st.p.x, st.b.x) + (st.part === 4 ? Math.max(st.p.y, st.b.y) : 0)), '12-4': st => { const k = (st.pucks || []).find(q => q.carrier < 0 && q.inNet < 0); if (!k || st.phase !== 'play' || st.pucks.some(q => q.carrier >= 0) || G.match.phase !== 'live') { rest = null; return (still = 0, t * 9); } if (!rest || Math.hypot(k.x - rest[0], k.y - rest[1]) > 12) { rest = [k.x, k.y]; still = 0; } else still += P.DT; if (still > 14) say('puck', 'the puck lies untouched for 14 s at ' + rest.map(Math.round)); return t * 9; } }[code];
      const at = { '12-1': (st, k) => [st.h[k].x, st.h[k].y], '12-2': () => null, '12-3': (st, k) => { const o = k ? st.b : st.p; return [o.x, o.y]; }, '12-4': (st, k) => [st.sk[k].x, st.sk[k].y] }[code];
      const bad = o => { for (const k in o) if (typeof o[k] === 'number' && !(o[k] === o[k])) return k; return null; }; let best = -1e9, bestT = 0, t = 0, push = 0, spot = null, says = new Set(), log = [], comBusy = 0, playT = 0, k = 0, reported = {}, side = 0, turns = [], most = 0;
      const say = (k2, s) => { if (!reported[k2]) { reported[k2] = 1; errs.push(t.toFixed(1) + ' s: ' + s); } };
      while (t < max && G.mode === 'play') {
        for (let q = 0; q < (film ? Math.round(every / P.DT) : 300) && t < max && G.mode === 'play'; q++, k++) {
          window.__in = true; const st = G.mst; for (const key in H.input) H.input[key] = typeof H.input[key] === 'number' ? 0 : false; const play = G.match ? G.match.phase === 'live' : !(G.introT > 0); cpuApply(H, play || code === '12-1' ? person(P.DT) : {}); P.step(P.DT); window.__in = false; if (film) P.updateParticles(P.DT); t += P.DT; G.clock += P.DT; if (G.mode !== 'play') break;
          const s = G.mst, w = way(s); if (!(w === w)) { say('nan', 'the way is not a number'); t = 1e9; break; } if (w > best + 8) { best = w; bestT = t; } if (t - bestT > 25 && styled !== 'idle') { say('lock', 'no way made for 25 s, at ' + Math.round(w) + ' ' + JSON.stringify({ ph: s.ph, part: s.part, phase: G.match && G.match.phase })); t = 1e9; break; }
          const L = CPU.last[comp]; playT += P.DT; if (L.left || L.right || L.up || L.down || L.act || L.jump) comBusy += P.DT; const a = at(s, comp);
          if (a) { if (!spot || Math.hypot(a[0] - spot[0], a[1] - spot[1]) > 14 || !(L.left || L.right || L.up || L.down) || (code === '12-3' && !comp && L.left && s.p.x > s.b.x + 150)) { // (12-3: Pip holds the brake to wait for a cart that hangs back)
            spot = a; push = 0; } else if (play && (push += P.DT) > 6) say('push', 'the computer pushes on without getting anywhere at ' + a.map(Math.round) + ' ' + JSON.stringify(L)); }
          const me = s.sk && s.sk[comp], c = me ? Math.cos(me.a) : 0, sd = me ? (c > 0.3 ? 1 : c < -0.3 ? -1 : 0) : L.left ? -1 : L.right ? 1 : 0; /* (a skater glides: what one sees is where it faces, not its keys) */ if (sd && sd !== side) { if (side) { turns.push(t); while (turns[0] < t - 3) turns.shift(); most = Math.max(most, turns.length); if (turns.length > 14) say('tremble', 'the computer trembles left and right, ' + turns.length + ' turns in 3 s'); } side = sd; }
          const B = CPU.bubbles[comp]; if (B && B.t > 0) says.add(B.text); for (const o of [s.s, s.b, s.p, ...(s.h || []), ...(s.sk || []), ...(s.pucks || [])]) if (o) { const z = bad(o); if (z) say('nan2', 'not a number: ' + z); }
          if (trace && k % Math.round(trace / P.DT) === 0) log.push(t.toFixed(1) + ' ' + Math.round(w) + ' ' + JSON.stringify([a && a.map(Math.round), at(s, human) && at(s, human).map(Math.round), G.match ? G.match.phase + ' ' + (G.match.round || 0) + ' ' + (s.goals || []).join(':') + (s.pucks ? ' ' + s.phase + ' puck ' + s.pucks.map(q => [Math.round(q.x), Math.round(q.y), q.carrier, q.last].join()).join(' ') : '') : s.ph || s.part, Object.keys(L).filter(z => L[z]).join('+'), Object.keys(H.input).filter(z => H.input[z] === true).join('+')]));
        }
        if (film && t >= span[0] && t <= span[1]) { P.render(every); P.render(1 / 60); await window.__snap(code + '-' + String(n) + '-' + t.toFixed(1).padStart(5, '0')); } else if (draw && Math.floor(t / draw) !== Math.floor((t - 300 * P.DT) / draw)) { try { P.render(1 / 30); } catch (e) { say('draw', 'drawing: ' + e.message + String(e.stack).split('\n')[1]); } } await new Promise(r => setTimeout(r, 0));
      }
      FX.word = word; const res = G.results[i] || null, out = { said, most, style: styled, human, t: Math.min(t, max), done: !!res, errs: errs.concat([...CPU.errs].map(e => 'brain ' + e)), says: [...says], busy: Math.round(comBusy / Math.max(1, playT) * 100), log };
      if (res) { out.res = versus ? { winner: res.winner, rounds: res.rounds, history: res.history && res.history.map(h => h.winner + ':' + h.reason) } : { time: Math.round(res.time), medal: res.medal && ['none', 'Bronze', 'Silver', 'Gold'][res.medal.tier] }; out.stats = JSON.stringify(res.stats || ''); const card = document.getElementById('overlay').textContent; if (/undefined|NaN|null|\[object/.test(card + out.stats)) out.errs.push('the result card: ' + card.slice(0, 200)); } else if (G.mode === 'play' && styled !== 'idle') out.errs.push('not finished in ' + Math.round(out.t) + ' s');
      return out;
    }, { code, n, style, human, max, trace, skill, draw, film, every, span, STYLES });
    r.errs.push(...errors); const ok = (r.done || style === 'idle') && !r.errs.length; good += ok; row = ok ? row + 1 : 0;
    console.log(`${code} run ${String(n).padStart(2)}  ${r.style.padEnd(8)} person is ${['Pip', 'Bo '][r.human]}${code === '12-4' ? ' computer ' + skill.padEnd(6) : ''}  ${ok ? 'good' : 'BAD '}  ${Math.round(r.t)} s  ${JSON.stringify(r.res || {})} ${(r.stats || '').slice(0, 260)}  computer busy ${r.busy}%, ${r.most} turns${r.says.length ? '  says: ' + r.says.join(' | ') : ''}  [${Math.round((Date.now() - t0) / 1000)} s]` + (words ? '\n      ' + Object.entries(r.said).map(q => q.join(' ')).join(', ') : '') + r.errs.map(e => '\n      ' + e).join('') + (r.log.length ? '\n   ' + r.log.join('\n   ') : ''));
  }
  console.log(`${code}: ${good} of ${runs} runs good, the last ${row} in a row`); await b.close();
})();

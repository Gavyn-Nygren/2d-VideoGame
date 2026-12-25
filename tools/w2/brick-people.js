#!/usr/bin/env node
// 2-1 Brick by Brick with a person-like Pip and the computer in the crane (1-player mode).
//   good    sees after 0.25 s, hops up 3 bricks when it has to, jumps gaps of up to 3 tiles
//   slow    sees after 0.5 s, stops to look for 1 to 3 s now and then, only easy hops (2 up, gaps of 2)
//   kid     sees after 0.35 s, wanders, jumps for nothing, now and then runs on at the wrong moment
//   push    never waits: always walks right up against whatever is in the way and hops at it (steps back one time in three when asked)
// and a person-like Bo in the crane with the computer as the builder:
//   mate    looks for 0.6 s, aims well, now and then a column off
//   dreamer looks for 1.5 s, often a column off, stops for 2 to 6 s now and then
//   monkey  drops bricks fast and anywhere near the builder, turned any way, also on their head and far too high
// Prints the seconds and the accidents of every part, and for the wrecking balls and the big wall what the crane built:
//   blocked  seconds that Pip stood in front of bricks too high to hop over (4 or more)
//   steps    the highest step up on the way to the top of the big wall when Pip got there
// Usage: node tools/w2/brick-people.js [good,slow,kid,push,mate,dreamer,monkey] [--seeds=1,2,3] [--max=600] [--log] [--part=2|3]
//        --part=2|3 starts at the big wall or at the wrecking balls and stops after it; --log lists every time the ball hit Pip
//        (seconds, ball and Pip from the middle of the swing, the wall) and every fall at the big wall
//        --stall=180 calls it stuck after so many seconds without getting any further
//        [--shots=dir --at=20,31.5] (pictures at those seconds, one kind and one seed)
//        TRACE='(() => st => console.log("T " + st.part))()' runs that function after every step and prints its lines
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const kinds = (args.find(a => !a.startsWith('--')) || 'good,slow,kid,push').split(','), seeds = opt('seeds', '1,2,3').split(',').map(Number), max = +opt('max', 600), part = +opt('part', 0), stall = +opt('stall', 180), shots = opt('shots', ''), at = opt('at', '').split(',').filter(Boolean).map(Number);
(async () => {
  const browser = await chromium.launch(), all = [];
  const run = async (kind, seed) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300))); page.on('console', m => m.type() === 'error' ? errs.push(m.text().slice(0, 300)) : m.text().startsWith('T ') && console.log(m.text()));
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + '?lumen=0'); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    await page.evaluate(({ kind, seed, part }) => {
      window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
      let s0 = (seed * 7919) >>> 0 || 1; Math.random = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
      const P = window.__pipbo, G = P.G, B = MODES.brickyard, R = Math.random;
      const K = { good: { lag: 0.25, up: 3, gap: 3, idle: 0, silly: 0 }, slow: { lag: 0.5, up: 2, gap: 2, idle: 0.12, silly: 0 }, kid: { lag: 0.35, up: 3, gap: 3, idle: 0.08, silly: 0.25 }, push: { lag: 0.25, up: 3, gap: 3, idle: 0, silly: 0, push: true }, mate: { look: 0.6, off: 0.12, idle: 0, wild: 0 }, dreamer: { look: 1.5, off: 0.35, idle: 0.05, wild: 0.03 }, monkey: { look: 0.35, off: 0.5, idle: 0.08, wild: 0.3 } }[kind], crane = !!K.look;
      const M = window.__M = { look: 0, rest: 0, odd: 0, oddD: 0, seen: [], go: 0 }, pit = x => BY.pits.some(([a, b]) => x >= a && x <= b);
      const top = x => { let y = 2; while (y < 27 && !B.solid(x, y)) y++; return pit(x) && y >= BY.g + 2 || y >= 27 ? 99 : y; };
      // the way on: the furthest column this person dares to go to, and the first hop on the way there
      const way = s => {
        const from = { [s]: null }, q = [s]; let best = s, bv = -1e9;
        while (q.length) { const i = q.shift(), h = top(i), v = i < 80 && i > 61 ? 61 + (19 - h) * 2 + (i < 72 ? 0.01 * i : 1 - 0.01 * i) : i; if (v > bv) { bv = v; best = i; }
          for (const d of [1, -1]) for (let n = 1; n <= K.gap + 1; n++) { const j = i + d * n, t = top(j); if (j in from) { if (t !== 99 && h - t >= 0) break; continue; } if (t === 99) continue; if (h - t > K.up || n > 1 && h - t > (n > 2 ? 1 : 2)) break; if (Math.abs(j - s) > 16) break; from[j] = i; q.push(j); if (h - t >= 0) break; } }
        let j = best; while (from[j] !== null && from[j] !== s) j = from[j]; return { best, next: j };
      };
      const log = window.__log = { t: {}, falls: {}, blocked: 0, steps: null, words: {} };
      const hop = (o, p, up) => { o.jump = p.grounded ? !M.wasJ : p.vy < 0 || up; };
      const person = (p, out, dt) => {
        if (p.id) return out; const st = G.mst, cx = p.x + p.w / 2, x = cx / T, o = {}, feet = p.y + p.h, was = M.wasJ; M.wasJ = false;
        M.seen.push(st.balls.map(b => ({ x: b.x, y: b.y, hot: b.hot, v: b.x - (b.lx || b.x) }))); st.balls.forEach(b => { b.lx = b.x; }); while (M.seen.length > K.lag * 120) M.seen.shift(); const balls = M.seen[0];
        if (!p.alive || p.stun > 0) { M.next = null; M.air = 0; return o; } M.wasJ = was;
        const done = q => { M.wasJ = !!q.jump; return q; };
        // stops to look, or does something silly
        if (p.grounded && M.rest <= 0 && R() < K.idle * dt) M.rest = 1 + R() * 2; if (M.rest > 0 && p.grounded && st.part !== 5) { M.rest -= dt; return done(o); }
        if (p.grounded && M.odd <= 0 && R() < K.silly * dt) { M.odd = 0.3 + R() * 0.6; M.oddD = R() < 0.5 ? -1 : 1; M.oddJ = R() < 0.5; } if (M.odd > 0) { M.odd -= dt; o.left = M.oddD < 0; o.right = M.oddD > 0; o.jump = M.oddJ; return done(o); }
        const go = (tx, tol = 5) => { const d = tx - cx; if (Math.abs(d) > tol) o[d > 0 ? 'right' : 'left'] = true; return Math.abs(d) <= tol; };
        // the bucket and the roof: the easy part of the computer's own way is good enough here
        if (st.zone !== 'blocks') return done(out);
        if (!p.grounded) { o.jump = p.vy < 0; if (M.back > 0) { M.back -= dt; o.left = cx > M.backX; } else if (M.tx !== undefined) go(M.tx, 4); else o.right = true; return done(o); }
        // does what the crane driver asks
        const bub = P.CPU.bubbles[1], ask = bub && bub.t > 0 && bub.up > K.lag + 0.3 ? bub.text : ''; if (/Step back/.test(ask) && M.askT !== bub) { M.askT = bub; M.back = R() < (K.push ? 0.35 : K.silly ? 0.5 : 0.9) ? 4 : 0; M.backX = cx - 3.2 * T; M.dr = st.dropped; }
        if (M.back > 0) { M.back -= dt; if (st.dropped !== M.dr) { M.dr = st.dropped; M.back = Math.min(M.back, 0.7); } if (cx > M.backX && !pit(Math.floor(x - 1))) o.left = true; const q = Math.floor(x - 0.8); if (o.left && B.solid(q, Math.floor(feet / T) - 1)) o.jump = !was; return done(o); } // (and waits for the brick)
        if (/hammer/.test(ask) && !K.push) { o.left = p.face > 0 || !B.solid(Math.floor((cx - 17) / T), Math.floor(feet / T) - 1); o.down = !o.left && G.time % 0.4 < 0.2; return done(o); }
        // ----- the wrecking balls: hide behind the bricks; when the ball has bounced off, over them and run
        const k = st.balls.findIndex(b => cx < b.x0 + 6 * T);
        if (st.part === 3 && k >= 0 && !K.push) {
          const b = st.balls[k], s = balls[k] || b, c0 = Math.floor(b.x0 / T), h = c => { let n = 0; for (let y = BY.g - 1; y > 6 && st.cell[B.key(c, y)]; y--) n++; return n; };
          let L = 0, hi = 0; for (let c = Math.max(c0 - 6, Math.floor(x + 0.2)); c <= c0 + 7; c++) { const n = h(c); if (n && !L) L = c; hi = Math.max(hi, n); }
          const tall = hi > 3; if (tall && Math.abs(cx - L * T) < 3 * T) log.blocked += dt;
          if (M.run && M.k !== k) M.run = false; M.k = k; if (M.run) { if (cx > b.x0 + 5.8 * T) M.run = false; else { M.tx = undefined; o.right = true; const q = Math.floor((cx + 24) / T), row = Math.floor(feet / T) - 1; if (B.solid(q, row)) { o.jump = !was; if (!o.jump) o.right = true; } return done(o); } }
          const on = feet < BY.gy - 8, spot = L ? L * T - 20 : 0;
          if (L && !tall) { const there = go(spot, 7); if ((there || on) && s.hot > 0.05 && s.x > b.x0 - 20) M.run = true; return done(o); }
          if (L && tall) { go(spot, 7); return done(o); }
          go(b.x0 - 7 * T, 10); return done(o);
        }
        if (st.part === 3 && K.push) { const c0 = Math.floor((cx + 22) / T); let n = 0; while (st.cell[B.key(c0, Math.floor(feet / T) - 1 - n)]) n++; if (n > 3) log.blocked += dt; }
        // ----- everywhere else: look for the way every now and then
        M.look -= dt; const s = Math.floor(x); if (M.look <= 0 || M.s !== s) { M.look = K.lag; M.s = s; let c = s; if (top(s) === 99 || Math.abs(top(s) * T - feet) > 8) for (const e of [-9, 9]) { const q = Math.floor((cx + e) / T); if (Math.abs(top(q) * T - feet) < 8) c = q; } M.c = c; M.w = K.push ? { best: s + 3, next: s + 1 } : way(c); }
        // (get out from under a brick that comes down)
        const f = st.fall.find(f => f.cells.some(([a]) => Math.abs((f.x + a + 0.5) * T - cx) < 28)); if (f && !K.push && R() < 0.9) { const d = cx < (f.x + 1.5) * T ? -1 : 1; if (!pit(Math.floor(x + d * 1.3)) || top(Math.floor(x + d * 1.3)) !== 99) { o[d > 0 ? 'right' : 'left'] = true; return done(o); } }
        const { best, next } = M.w, h0 = top(M.c), h1 = top(next); M.tx = undefined;
        if (next === M.c) { // nowhere to go: waits at the front, a little back from an edge
          let q = M.c; while (q < M.c + 3 && top(q + 1) === h0) q++; go(Math.min(q + 0.35, x + 3) * T, 8); const n = top(q + 1) === 99 ? 0 : h0 - top(q + 1); if (n > 3) log.blocked += dt * (st.part !== 2); return done(o); }
        const d = Math.sign(next - M.c), far = Math.abs(next - M.c); M.tx = (next + 0.5) * T; o[d > 0 ? 'right' : 'left'] = true;
        if (far === 1 && h1 >= h0) { M.tx = (next + 0.5) * T; return done(o); }
        const edge = (M.c + (d > 0 ? 1 : 0)) * T, room = (edge - cx) * d; if (room < (h1 < h0 ? 24 : 6 + R() * 8)) o.jump = !was; return done(o);
      };
      // ----- a person in the crane: thinks where the brick should go, drives there, turns it, drops it; aims a column off now and then
      const D = window.__D = { rest: 0, plan: null, wasJ: false, wasD: false };
      const driver = (p, auto, dt) => {
        const st = G.mst, c = st.cab, r = G.players[0], o = {}, tap = k => { const w = k === 'jump' ? 'wasJ' : 'wasD'; if (!D[w]) { o[k] = true; D[w] = true; } }; D.wasJ = D.wasJ && D.hj-- > 0; D.wasD = D.wasD && D.hd-- > 0;
        if (D.rest <= 0 && R() < K.idle * dt) D.rest = 2 + R() * 4; if (D.rest > 0) { D.rest -= dt; return o; }
        if (!c.in || c.up < 1 || st.zone !== 'blocks') return auto; // (getting in, the bucket and the roof: the computer's own way, with stops)
        const q = st.piece; if (!q || q.a < 1) { D.plan = null; return o; } const rx = B.mid(r) / T, h = x => { const t = top(x); return t === 99 ? -1 : 19 - t; }, xs = () => { const v = q.cells.map(a => a[0]); return [Math.min(...v), Math.max(...v)]; };
        if (!D.plan) {
          const P0 = D.plan = { t: K.look * (0.6 + R() * 0.8), turns: 0, x: 0 }; let x = null; const dig = st.dig;
          if (R() < K.wild) { P0.x = Math.floor(rx + 1 + R() * 9 - 2); P0.turns = Math.floor(R() * 4); }
          else {
            if (st.part === 5 && dig.mode === 'chase' && dig.stun <= 0 && rx * T - dig.x < 330) { x = null; P0.dig = true; }
            else if (st.part === 3) { const b = st.balls.find(b => rx * T < b.x0 + 5.6 * T); if (b) { const c0 = Math.floor(b.x0 / T); let hi = 0; for (let k = c0 - 1; k <= c0 + 7; k++) hi = Math.max(hi, h(k)); if (hi < 2) x = c0 + 3; } if (x === null) { D.plan = null; D.rest = 0.6; return o; } }
            else if (rx > 60.5 && rx < 81) { const high = Math.max(9, h(80), h(81)); let best = 1e9; for (let k = 70; k <= 79; k++) { const want = Math.max(0, high - 1 - (79 - k) * 1.2), d = h(k) - want; if (d < best) { best = d; x = k; } } if (best > -0.8) { x = null; let at = Math.max(0, h(64)); for (let k = 64; k < 80 && x === null; k++) { const n = h(k + 1); if (n - at > 3) x = k - xs()[1] + xs()[0]; at = n; } if (x === null) { D.plan = null; D.rest = 1; return o; } } }
            else { // walks the road in the mind: a hole gets a brick, a step that is too high a lower one in front of it
              let k = Math.floor(rx), at = h(k); for (; k < rx + 14 && x === null; k++) { const n = h(k + 1); if (n < 0) x = k + 1; else if (at >= 0 && n - at > 3) x = k - xs()[1] + xs()[0]; at = n; } if (x === null || x > 281) { D.plan = null; D.rest = 0.4; return o; } if (q.kind === 'I' || q.kind === 'O') P0.turns = 0; }
            if (x !== null) P0.x = x + (R() < K.off ? (R() < 0.5 ? -1 : 1) : 0);
          }
        }
        const W = D.plan; W.t -= dt; if (W.turns > 0) { if (!D.wasJ) { tap('jump'); D.hj = 14; W.turns--; } } const [a, b] = xs(), tx = W.dig ? st.dig.x + 60 + st.dig.v * 0.7 : (W.x + (b - a + 1) / 2) * T, d = tx - c.x, stop = c.v * Math.abs(c.v) / 2600;
        if (Math.abs(d) > 9 || Math.abs(c.v) > 60) { if (d - stop > 5) o.right = true; else if (d - stop < -5) o.left = true; W.far = (W.far || 0) + dt; if (W.far > 5) D.plan = null; return o; }
        if (!K.wild || K.wild < 0.2) if (r.alive && !W.dig && rx + 0.5 > W.x && rx - 0.5 < W.x + b - a + 1 && (W.hold = (W.hold || 0) + dt) < 6) return o; // (waits till nobody stands there)
        if (q.no && !W.no) { W.no = 1; W.x += R() < 0.5 ? -4 : 4; return o; } // (it doesn't fit there: somewhere else)
        if (W.t <= 0 && W.turns <= 0 && !D.wasD) { tap('down'); D.hd = 14; D.plan = null; } return o;
      };
      G.manual = true; G.cpuOn = [crane, !crane]; const own = {}; // (Pip is no computer: the crane driver talks to them and plays as in 1-player mode)
      const press = () => { if (crane) { const p = G.players[1], i = p.input, st = G.mst, o = driver(p, st.zone !== 'blocks' || !st.cab.in ? P.CPU.brains.brickyard.think(own, p, G.players[0], P.DT, {}) || {} : {}, P.DT); for (const k of ['left', 'right', 'down', 'jump']) i[k] = !!o[k]; if (i.jump && !p.prevJump) p.pendingJump = true; p.prevJump = i.jump; return; } const p = G.players[0], i = p.input, auto = G.mst.zone !== 'blocks' ? P.CPU.brains.brickyard.think(own, p, G.players[1], P.DT, {}) || {} : {}, o = person(p, auto, P.DT); for (const k of ['left', 'right', 'down', 'jump']) i[k] = !!o[k]; if (i.left) i.right = false; if (i.jump && !p.prevJump) p.pendingJump = true; p.prevJump = i.jump; };
      P.loadLevel(P.LEVELS.findIndex(l => l.name === 'Brick by Brick')); G.introT = 0; G.interstitial && (G.interstitial = null);
      window.__solo = () => {}; let falls = 0, lastPart = 0;
      if (part === 3 || part === 2) { const x = (part === 3 ? 98 : 62.5) * T; for (let i = 0; i < 700; i++) { press(); P.step(P.DT); } const r = G.players[0]; r.x = x; r.y = BY.gy - r.h; r.vx = r.vy = 0; G.mst.part = part - 1; G.mst.cab.x = x; }
      window.__go = until => { for (; G.time < until && G.mode === 'play';) { press(); P.step(P.DT); G.clock += P.DT; const st = G.mst, q = st.part; if (st.dropped !== window.__dn) { window.__dn = st.dropped; const f = st.fall[st.fall.length - 1], p = G.players[0]; if (f) window.__dr = 'dropped ' + G.time.toFixed(1) + ' at ' + f.cells.map(c => f.x + c[0]) + ' pip x' + (B.mid(p) / T).toFixed(1) + ' h' + (19 - B.feet(p) / T).toFixed(1) + ' v' + Math.round(p.vx) + (p.input.left ? 'L' : '') + (p.input.right ? 'R' : '') + (p.grounded ? 'g' : 'a') + (M.back > 0 ? ' BACK' : ''); } if (window.__trace) window.__trace(st); log.t[q] = (log.t[q] || 0) + P.DT; if (G.falls > falls) { if (q === 2) (log.pow = log.pow || []).push(G.time.toFixed(1) + ' x' + (B.mid(G.players[0]) / T).toFixed(1) + ' h' + (19 - B.feet(G.players[0]) / T).toFixed(1) + ' ' + (window.__dr || '') + (M.back > 0 ? ' BACK' : '')); if (q === 3) { const c = G.players[0].x + 13, b = st.balls.find(b => c < b.x0 + 300) || st.balls[1], c0 = b.x0 / T; (log.pow = log.pow || []).push(G.time.toFixed(1) + ' ball' + Math.round(b.x - b.x0) + ' pip' + Math.round(c - b.x0) + ',' + Math.round(BY.gy - B.feet(G.players[0])) + (M.run ? 'R' : '') + ' [' + [2, 3, 4, 5].map(k => 19 - top(c0 + k)).join('') + ']'); } log.falls[q] = (log.falls[q] || 0) + G.falls - falls; falls = G.falls; }
        if (lastPart === 2 && q === 3 || q === 2 && !log.steps && B.feet(G.players[0]) <= BY.wall.row * T + 2) { if (!log.steps) { log.steps = []; for (let x = 62; x <= 80; x++) log.steps.push(19 - (top(x) === 99 ? 19 : top(x))); } } lastPart = q; } return { mode: G.mode, t: G.time, part: G.mst.part, x: G.players[0].x / T }; };
      window.__draw = () => { for (let i = 0; i < 2; i++) render(P.DT); return canvas.toDataURL('image/jpeg', 0.9); };
    }, { kind, seed, part });
    if (process.env.TRACE) await page.evaluate(js => { window.__trace = (0, eval)(js); }, process.env.TRACE);
    if (shots) { fs.mkdirSync(shots, { recursive: true }); for (const s of at) { const i = await page.evaluate(s => { const r = window.__go(s); return { r, d: window.__draw() }; }, s); fs.writeFileSync(path.join(shots, `${kind}-s${seed}-${s}.jpg`), Buffer.from(i.d.split(',')[1], 'base64')); console.log(s, JSON.stringify(i.r)); } }
    let r, far = 0, lp = 0, ft = 0; for (let s = Math.min(20, max); s <= max; s += 20) { r = await page.evaluate(([s, p]) => { const r = window.__go(s); return p && r.part > p ? Object.assign(r, { mode: 'part done' }) : r; }, [s, part]); if (r.mode !== 'play') break; if (r.x > far + 1 || r.part !== lp) { far = Math.max(r.x, r.part !== lp ? 0 : far); lp = r.part; ft = r.t; } if (r.t - ft > stall) { r.mode = 'STUCK at x ' + r.x.toFixed(0) + ', part ' + r.part; break; } }
    if (/STUCK/.test(r.mode)) r.map = await page.evaluate(() => { const p = G.lmode.run, X = Math.floor((p.x + p.w / 2) / 30), Y = Math.floor((p.y + p.h / 2) / 30), L = []; for (let y = 2; y < 21; y++) { let s = ''; for (let x = X - 26; x < X + 28; x++) s += x === X && y === Y ? 'P' : (G.level.grid[y] || [])[x] || ' '; L.push('      ' + s); } return L.join('\n'); });   // (what it looks like there)
    const log = await page.evaluate(() => window.__log), f = o => Object.entries(o).map(([k, v]) => k + ':' + Math.round(v)).join(' ');
    all.push({ kind, seed, r, log }); console.log(`${kind.padEnd(5)} s${String(seed).padEnd(3)} ${r.mode === 'play' ? 'NOT DONE at x ' + r.x.toFixed(0) + ', part ' + r.part : r.mode} ${r.t.toFixed(0)} s | parts ${f(log.t)} | falls ${f(log.falls)} | blocked ${log.blocked.toFixed(0)} s | wall ${log.steps ? log.steps.join(' ') : '-'}${errs.length ? ' ERR ' + errs[0] : ''}${r.map ? '\n' + r.map : ''}`); if (args.includes('--log')) console.log('   ' + (log.pow || []).join(' | ')); await page.close();
  };
  const jobs = kinds.flatMap(k => seeds.map(s => [k, s])), work = async () => { while (jobs.length) await run(...jobs.shift()); }; await Promise.all([work(), work(), work()]); await browser.close();
  for (const k of kinds) { const q = all.filter(a => a.kind === k), n = q.length, avg = f => (q.reduce((s, a) => s + f(a), 0) / n).toFixed(1); console.log(`--- ${k.padEnd(5)} done ${q.filter(a => a.r.mode !== 'play' && !/STUCK/.test(a.r.mode)).length}/${n}, big wall ${avg(a => a.log.t[2] || 0)} s, balls ${avg(a => a.log.t[3] || 0)} s, blocked ${avg(a => a.log.blocked)} s, falls at the balls ${avg(a => a.log.falls[3] || 0)}`); }
})();

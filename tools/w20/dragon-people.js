#!/usr/bin/env node
// 20-1 Volcano Dragon with a person-like player and the computer partner (1-player mode), from the start to the end.
//   good    sees after 0.25 s, does what the prompts say, waits for the partner
//   slow    sees after 0.55 s, stops to look around for 1 to 3 s now and then, aims slowly
//   kid     wanders back and forth, jumps for nothing, hits or shields at the wrong moment, forgets the prompts half the time
//   push    never waits: always as far to the right as it goes, and presses the button all the time
//   away    puts the controls down for 14 s once in every part
//   lost    does nothing useful until a prompt has been up for 4 s; stands wherever it happens to be, also on the partner's place
// The person plays Pip or Bo (--as=pip,bo). Every tick is checked for what a player would call a bug:
//   error     the page threw or printed an error                     nan / inside   a hero has no place, or is in the rock
//   apart     the partner is out of the picture for 6 s              jitter         the partner turns round and round on the spot
//   no way    nothing moves on for 60 s while the person plays       burnt behind   burnt although right behind the partner's shield
// Usage: node tools/w20/dragon-people.js [kinds] [--as=pip,bo] [--seeds=1,2,3] [--max=700] [--log] [--draw=1.5 (looks at a picture
//        every so many seconds, and reports what goes wrong in drawing)] [--shots=dir --at=20,31.5] [--part=tub (starts there)]
// Prints one line a run: time, seconds in each part, bonks (person + partner), candles, medal numbers, and every fault.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const kinds = (args.find(a => !a.startsWith('--')) || 'good,slow,kid,push,away,lost').split(','), seats = opt('as', 'pip,bo').split(','), seeds = opt('seeds', '1').split(',').map(Number), max = +opt('max', 700), draw = +opt('draw', 0), shots = opt('shots', ''), at = opt('at', '').split(',').filter(Boolean).map(Number), part = opt('part', '');

function people({ kind, seat, seed, part }) {
  window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none';
  let s0 = (seed * 7919) >>> 0 || 1; Math.random = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
  const P = window.__pipbo, G = P.G, D = MODES.dragon, me = seat === 'bo' ? 1 : 0, X = VDX, DT = P.DT;
  let r0 = (seed * 104729) >>> 0 || 7; const R = () => { r0 ^= r0 << 13; r0 >>>= 0; r0 ^= r0 >> 17; r0 ^= r0 << 5; r0 >>>= 0; return r0 / 4294967296; }; // (the person's own dice)
  const K = Object.assign({ lag: 0.25, idle: 0, silly: 0, obey: 1, wait: 1, spam: 0, away: 0, err: 0.05, turn: 0.95 }, { good: {}, slow: { lag: 0.55, idle: 0.14, err: 0.08, turn: 0.5 }, kid: { lag: 0.35, idle: 0.05, silly: 0.3, obey: 0.55, wait: 0.4, spam: 0.25, err: 0.14 }, push: { lag: 0.25, wait: 0, spam: 1, err: 0.1, obey: 0.8 }, away: { away: 14 }, lost: { lag: 0.4, late: 4, idle: 0.1, wait: 0.5, err: 0.1 } }[kind]);
  const log = window.__log = { t: {}, bonk: [{}, {}], bugs: [], why: [] }, M = { hist: [], rest: 0, odd: 0, up: {}, part: '', tries: 0, was: {} };
  const bug = (k, s = '') => { if (log.bugs.filter(b => b.startsWith(k)).length < 4) log.bugs.push(k + ' ' + G.mst.part + ' ' + G.time.toFixed(1) + 's' + (s ? ' (' + s + ')' : '')); };
  // who got hurt, by what
  for (const f of ['bonk', 'hot', 'wipe']) { const g = D[f]; D[f] = function (st, h, w) { const n = st.bonks, r = g.apply(this, arguments); if (st.bonks > n) { const k = st.part + (f === 'hot' ? ' lava' : ' ' + String(w).toLowerCase()); log.bonk[h.k][k] = (log.bonk[h.k][k] || 0) + 1; log.why.push(G.time.toFixed(1) + ' ' + (h.k === me ? 'person' : 'partner') + ' ' + k); if (st.br && st.br.s === 'blow' && f === 'bonk' && h.k === me && me === 1) { const p = st.h[0], d = Math.sign(Cinder.mouth(st.c).x - p.x) || 1, q = (p.x - h.x) * d; if (q > 2 && q < 58 && Math.abs(p.y - h.y) < 30) bug('burnt behind', 'Bo ' + q.toFixed(0) + ' behind, shield ' + p.sh.toFixed(1) + ', on for ' + p.shT.toFixed(2)); } } return r; }; }

  const person = () => {
    const st = G.mst, h = st.h[me], o = st.h[1 - me], c = st.c, Q = VDW(), out = {};
    M.hist.push({ tips: D.tips(st).filter(t => t[0] === me), br: st.br && { s: st.br.s, x: Cinder.mouth(c).x }, balls: st.balls.map(b => b.x1), rocks: st.rocks.filter(r => !r.back).map(r => ({ x: r.x - r.v * K.lag + (Math.sin(r.s * 7.1 + seed) * 50 * K.lag / 0.5), v: r.v })), o: o.x }); while (M.hist.length > K.lag / DT) M.hist.shift(); const S = M.hist[0];
    if (M.part !== st.part) { M.part = st.part; M.away = K.away ? 2 + R() * 8 : 0; M.gone = 0; M.tries = 0; M.spot = R(); } M.away -= DT; if (K.away && M.away < 0 && M.gone < K.away) { M.gone += DT; return out; }
    if (h.mode === 'surf') { out.right = R() < 0.9; for (const t of S.tips) { const id = Math.round(h.x / 500) + t[1]; if (M.seenT !== id) { M.seenT = id; M.do = R() < K.obey * 0.9 ? t[1] : ''; } if (M.do === 'jump' || M.do === 'down' || M.do === 'act') out[M.do] = true; } const n = st.race.leg > 1 && Q.items.find(i => i.k === 'rock' && i.x > h.x + 10 && i.x < h.x + h.vx * (0.5 - K.lag * 0.4)); if (n && M.rk !== n.x) { M.rk = n.x; M.hop = R() < 0.5 + 0.4 * K.obey; } if (n && M.hop) out.jump = true; if (R() < K.silly * DT * 3) out.jump = true; return out; }
    if (h.mode === 'auto' || h.mode === 'ride' || h.mode === 'hot') return out; if (h.mode === 'ball') { if (R() < K.silly) out[R() < 0.5 ? 'left' : 'right'] = true; return out; }
    if (h.mode === 'tee') { if (R() < K.silly * DT * 0.3 || kind === 'push' && h.t > 9 && R() < DT * 0.2) out.right = true; return out; } // (gets impatient)
    if (h.mode === 'putt') { // aims by the dotted line: nearer with every try
      const E = st.tee, k = E.k; if (M.tk !== k + '|' + E.shots) { M.tk = k + '|' + E.shots; const b = P.CPU.brains.dragon.aim(k) || [[0.52, 0.86], [1.18, 0.92], [0.62, 0.9]][k], e = K.err * Math.max(0.12, 1 - M.tries++ * 0.22) * 2; M.aim = [b[0] + (R() - 0.5) * e * 2, Math.min(1, b[1] + (R() - 0.5) * e)]; M.th = 0.6 + R() * 1.6; }
      M.th -= DT * (kind === 'slow' ? 0.5 : 1); if (Math.abs(E.a - M.aim[0]) > 0.025 && !E.ch) { out[E.a < M.aim[0] ? 'up' : 'down'] = true; return out; } if (M.th > 0) return out; if (!E.ch && k === 2 && kind !== 'push' && !E.up && R() < 0.98) return out; out.act = !E.ch || E.p < M.aim[1] - K.lag * 0.3 * (R() * 0.4 + 0.8) * 0 || E.dir < 0; return out; }
    // looks round for a moment, or does something silly
    if (M.rest <= 0 && R() < K.idle * DT) M.rest = 1 + R() * 2; if (M.rest > 0) { M.rest -= DT; return out; }
    if (M.odd <= 0 && R() < K.silly * DT) { M.odd = 0.3 + R() * 0.9; M.oddD = R() < 0.6 ? 'left' : 'right'; M.oddJ = R() < 0.5; M.oddA = R() < 0.5; } if (M.odd > 0) { M.odd -= DT; out[M.oddD] = true; out.jump = M.oddJ; out.act = M.oddA; return out; }
    const go = (x, d = 14) => { if (Math.abs(h.x - x) < d) return true; out[h.x < x ? 'right' : 'left'] = true; return false; };
    // a way to put a foot down there? (stops at the edge of a hole, hops up a step)
    const feet = () => { const d = out.right ? 1 : out.left ? -1 : 0; if (!d || !h.on) { if (!h.on) out.jump = h.vy < 0 && M.was.jump; return; } const x = h.x + d * 30, L = Q.lavas.find(q => x > q[0] - 4 && x < q[1] + 4), pl = st.plats.some(p => x > p.x0 && x < p.x1 && (p.f ? p.f(x) : p.y) > h.y - 60); if (L && !pl && R() < (kind === 'push' ? 0.985 : 0.9995)) { out.left = out.right = false; return; } if (Q.f(h.x + d * 26) < h.y - 24 && !pl) out.jump = !M.was.jump; };
    // the prompt over the head
    const tip = S.tips[0], key = tip && tip[2]; if (key !== M.key || M.kt > 5) { M.key = key; M.kt = 0; M.obeys = R() < K.obey; } M.kt += DT; if (key) M.up[key] = (M.up[key] || 0) + DT; const told = tip && M.up[key] > (K.late || 0) && M.obeys; // (late: has to see it for a while, all in all)
    const br = S.br, danger = br && Math.abs(br.x - h.x) < 900;
    if (me === 0 && told && /Shield/.test(key)) M.sh = 0.9; M.sh = (M.sh || 0) - DT; if (M.sh > 0 && (S.br || st.part === 'lift' && S.balls.length)) M.sh = Math.max(M.sh, 0.3); // (holds it till the fire is out, or the last stone is down)
    if (me === 0 && danger && (M.sh > 0 || told)) { const d = br.x > h.x ? 1 : -1; if (h.face !== d && Math.abs(br.x - h.x) > 30) out[d > 0 ? 'right' : 'left'] = true; out.act = true; if (st.part !== 'lift' && K.wait < 1 && kind === 'push') out.right = true; feet(); return out; }
    if (me === 0 && M.sh > 0) { out.act = true; return out; }
    if (me === 1 && danger && K.obey > R() * 0.4 + 0.3 && M.obeys !== false) { const d = br.x > o.x ? 1 : -1; go(o.x - d * 34, 12); feet(); return out; }
    M.tp = (M.tp || 0) - DT; const tap = every => { if (M.tpAt === G.time) return; if (M.tp <= 0) { M.tpAt = G.time; M.tp = every * (0.8 + R() * 0.5); out.act = true; } else if (M.tp > every * 0.6 && me === 1) out.act = M.was.act; };
    if (K.spam && R() < K.spam) { if (me) tap(0.45); else if (kind === 'push') out.act = Math.floor(G.time * 1.3) % 3 === 0; }
    // the way on
    const ahead = h.x - S.o, wait = K.wait && ahead > 330 && R() < K.wait + 0.2; let to = h.x + 200;
    if (st.part === 'home') to = st.home.s < 4 ? 440 + M.spot * 100 : to;
    if (st.part === 'slope' && st.sl.s === 1 && st.ret < 3 && !(kind === 'push')) { const r = S.rocks.find(r => r.x > h.x - 20 && r.x - h.x < 90 + r.v * 0.45); if (r) { if (me) { if (M.obeys !== false || R() < 0.5) { if (h.face < 0) out.right = true; else if (r.x - h.x < 95 + r.v * 0.22) tap(0.4); } return out; } if (R() < 0.5 || M.was.act) { out.act = true; return out; } } }
    if (st.part === 'lift' && !st.lift.done) { to = X.lift + 30 + M.spot * 130; if (h.plat && h.plat.k === 'lift' && Math.abs(h.x - to) < 30) { if (me === 1 && (told || kind === 'push' || M.hm)) { M.hm = true; tap(0.5 + K.lag * 0.3); } return out; } }
    if (st.part === 'tub' && st.tub.s !== 'gone') { const U = st.tub, k = U.k, px = VD_PIL[k]; if (me === 0) to = k < 2 ? px - 60 - M.spot * 120 : 6930 + M.spot * 60; else { to = k < 2 ? px - VD_WEDGE - 44 : 6914; if (Math.abs(h.x - to) < 26) { if (h.face < 0) out.right = true; else if (k < 2 ? (told || M.wd) && U.s === 'sit' : U.barrel && U.barrel.s === 'sit' && (U.s === 'suck' && told || R() < 0.02)) { M.wd = true; tap(0.46 + K.lag * 0.3); } return out; } } if (U.s === 'fall' || U.s === 'soak' || U.s === 'come') to = U.pil[Math.max(0, U.s === 'come' ? k - 1 : k)] >= 1 && !(U.s === 'come' && k === 0) ? to + (U.s === 'come' ? 0 : 400) : Math.min(h.x, px - 80); }
    if (st.part === 'golf') {
      const E = st.tee, t = Q.tees[Math.min(2, E.k)]; if (E.k > 2) to = st.den.open >= 1 ? h.x + 200 : h.x; else if (me === 0) {
        to = E.k === 0 && E.bridge ? 8700 : E.k === 0 && h.x > 8560 ? X.chain : E.k === 1 && h.y < 1900 ? (E.lift ? 9200 : X.winch) : E.k === 1 && E.lift ? 8928 : t.x;
        if (told && /Curl|Pull/.test(key)) { if (!M.was.act) out.act = true; } if (kind === 'push') { if (!out.act && Math.abs(h.x - to) < 40 && !M.was.act) out.act = true; } } else to = E.k === 0 && E.bridge ? (E.bridge >= 1 ? 8720 : h.x) : E.k === 1 && E.lift ? (h.y > 1900 ? 8928 : 9100) : t.x - 40 - M.spot * 60; go(to); feet(); return out; }
    if (st.part === 'den' && st.den.s === 'trap') { if (me === 1) { to = X.tail - 50; if (Math.abs(h.x - to) < 26) { if (h.face < 0) out.right = true; else tap(0.5 + K.lag * 0.3); return out; } } else { to = S.o + (M.spot - 0.5) * 60; if (Math.abs(h.x - to) < 40) { out.act = M.was.act ? R() < 0.995 : told; return out; } } }
    if (wait && !out.act) return out; go(to); if (R() < K.silly * DT * 2) out.jump = true; feet(); return out;
  };

  G.manual = true; G.cpuOn = [me !== 0, me !== 1]; if (part) D.testPart = part; P.loadLevel(P.LEVELS.findIndex(l => l.name === 'Volcano Dragon')); G.introT = 0; if (G.interstitial) G.interstitial = null;
  const press = () => { const p = G.players[me], i = p.input, o = person(); for (const k of ['left', 'right', 'up', 'down', 'jump', 'act']) i[k] = !!o[k]; if (i.left && i.right) i.right = false; if (i.jump && !M.was.jump) p.pendingJump = true; if (i.act && !M.was.act) p.pendingAct = true; M.was = Object.assign({}, i); };
  // what is worth telling: the furthest anybody has come, and what has been done on the way
  const W = { far: 0, at: 0, apart: 0, turns: [], face: 1 }, done = st => Math.max(st.h[0].x, st.h[1].x) + 1e5 * (VD.parts.indexOf(st.part) + 0.1 * st.ret + 0.1 * (st.tub.k * 9 + 12 - st.tub.hp.reduce((a, b) => a + b, 0)) + 0.3 * st.tee.k + (st.tee.bridge ? 0.1 : 0) + (st.tee.lift ? 0.1 : 0) + 0.02 * Math.min(20, st.tee.shots) + 0.1 * (9 - st.den.hp)) - st.lift.y;
  const watch = () => {
    const st = G.mst, Q = VDW(), a = st.h[me], b = st.h[1 - me]; for (const h of st.h) { if (!isFinite(h.x + h.y + h.vx + h.vy)) { bug('nan', JSON.stringify([h.k, h.x, h.y])); G.mode = 'broken'; return; } if (h.mode === 'walk' && !h.plat && h.y > Q.f(h.x) + 40 && !Q.lavas.some(q => h.x > q[0] - 20 && h.x < q[1] + 20)) bug('inside', (h.k ? 'Bo' : 'Pip') + ' x ' + Math.round(h.x) + ' ' + Math.round(h.y - Q.f(h.x)) + ' deep'); }
    const f = done(st); if (f > W.far + 6) { W.far = f; W.at = G.time; } if (M.gone > 0 && M.gone < K.away) W.at = G.time; if (G.time - W.at > 60) { bug('no way', 'person x ' + Math.round(a.x) + ' ' + a.mode + ', partner x ' + Math.round(b.x) + ' ' + b.mode + ', tips ' + JSON.stringify(D.tips(st))); W.at = G.time; }
    const V = Cam.view(), off = b.x < V.x - 10 || b.x > V.x + V.w + 10 || b.y < V.y - 60 || b.y - 40 > V.y + V.h; W.apart = off && b.mode !== 'ride' ? W.apart + DT : 0; if (W.apart > 6) { bug('apart', 'partner x ' + Math.round(b.x) + ',' + Math.round(b.y) + ' ' + b.mode + ', person x ' + Math.round(a.x) + ',' + Math.round(a.y)); W.apart = 0; }
    if (b.face !== W.face) { W.face = b.face; W.turns.push([G.time, b.x]); } while (W.turns.length && G.time - W.turns[0][0] > 3) W.turns.shift(); if (W.turns.length > 9 && Math.max(...W.turns.map(q => q[1])) - Math.min(...W.turns.map(q => q[1])) < 90) { bug('jitter', 'partner x ' + Math.round(b.x) + ', person x ' + Math.round(a.x) + ', ' + W.turns.length + ' turns in 3 s'); W.turns = []; }
  };
  window.__go = until => { for (; G.time < until && G.mode === 'play';) { press(); P.step(DT); G.clock += DT; if (window.__pics) { for (const h of G.players) if (h.alive) P.heroAnim(h); P.updateParticles(DT); } const st = G.mst; log.t[st.part] = (log.t[st.part] || 0) + DT; if (window.__trace) window.__trace(st, M); if (G.mode === 'play') watch(); } const st = G.mst; return { mode: G.mode, t: G.time, part: st.part, x: st.h.map(h => Math.round(h.x)), bonks: st.bonks, got: st.got }; };
  window.__draw = () => { P.updateParticles(DT); for (let i = 0; i < 2; i++) P.render(DT); return canvas.toDataURL('image/jpeg', 0.9); }; window.__look = () => { P.updateParticles(DT); P.render(DT); };
}

(async () => {
  const browser = await chromium.launch(), all = [];
  const run = async (kind, seat, seed) => {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errs = []; page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 400))); page.on('console', m => { const t = m.text(); if (t.startsWith('T ')) console.log(t); else if (m.type() === 'error' || /Lighting is off|not defined|failed/i.test(t)) errs.push(t.slice(0, 300)); });
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + (draw || shots ? '' : '?lumen=0')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); await page.evaluate(people, { kind, seat, seed, part }); if (draw || shots) await page.evaluate(() => { window.__pics = true; });
    if (process.env.TRACE) await page.evaluate(js => { window.__trace = (0, eval)(js); }, process.env.TRACE);
    let r; const until = async t => { r = await page.evaluate(t => window.__go(t), t); };
    if (shots) { fs.mkdirSync(shots, { recursive: true }); for (const s of at) { await until(s); fs.writeFileSync(path.join(shots, `${kind}-${seat}-s${seed}-${s}.jpg`), Buffer.from((await page.evaluate(() => window.__draw())).split(',')[1], 'base64')); if (r.mode !== 'play') break; } }
    else for (let s = draw || 20; s <= max; s += draw || 20) { await until(s); if (draw) await page.evaluate(() => window.__look()); if (r.mode !== 'play') break; }
    const log = await page.evaluate(() => window.__log), f = o => Object.entries(o).map(([k, v]) => k + ' ' + Math.round(v)).join(', '), bugs = [...errs.slice(0, 3).map(e => 'error ' + e), ...log.bugs]; if (r.mode === 'play' && !shots) bugs.unshift('NOT DONE');
    all.push({ kind, seat, seed, r, bugs }); console.log(`${bugs.length ? 'FAULT' : 'ok   '} ${kind.padEnd(5)} as ${seat.padEnd(3)} s${String(seed).padEnd(3)} ${r.mode} ${r.t.toFixed(0)} s, bonks ${r.bonks}, candles ${r.got} | ${f(log.t)} | person: ${f(log.bonk[seat === 'bo' ? 1 : 0]) || 'no bonks'} | partner: ${f(log.bonk[seat === 'bo' ? 0 : 1]) || 'no bonks'}${bugs.map(b => '\n      ! ' + b).join('')}`); if (args.includes('--log')) console.log('   ' + log.why.join(' | ')); await page.close();
  };
  const jobs = kinds.flatMap(k => seats.flatMap(a => seeds.map(s => [k, a, s]))), work = async () => { while (jobs.length) await run(...jobs.shift()); }; await Promise.all([work(), work(), work()]); await browser.close();
  console.log(`--- ${all.filter(a => !a.bugs.length).length} of ${all.length} runs without a fault`); process.exitCode = all.some(a => a.bugs.length) ? 1 : 0;
})();

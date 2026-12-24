#!/usr/bin/env node
// Worlds 39-1 to 39-3 with a person-like player beside the computer partner (1-player mode), from the start to the finish.
//   good    does what the level's plan (the prompts) says, 0.22 s late            slow    0.5 s late, stops for 1 to 3 s now and then
//   kid     wanders, jumps and swings for nothing, forgets a third of the prompts    rush    never waits, presses the action all the time
//   away    puts the controls down for 16 s now and then                             holder  holds one key much too long, again and again
//   chaos   any keys at all, a third of the time what it should                      reader  acts only on what a prompt has said for 0.7 s
//   lost    does nothing before a prompt has been up for 4 s                          tail    only ever follows the partner, well behind
//   noact   never presses the action                                                  nohold  never presses down or up
//   back    keeps running back to look at things                                      stand   stands about on the partner's place
// The person plays Pip or Bo (--as=pip,bo). Every tick is checked for what a player would call a bug:
//   error  the page threw or printed one      nan     a hero has no place             apart   the partner is out of the picture for 6 s
//   jitter the partner turns round and round  no way  nothing moves on for 45 s       statue  the partner stands still for 12 s with nothing to wait for
// Usage: node tools/w39/people.js [39-1,39-2,39-3] [kinds] [--as=pip,bo] [--seeds=1,2,3 or 1-20] [--max=600] [--log]
//        [--trace=20-25 (both heroes, their keys and plans, 20 times a second)] [--words (what is written on screen, times per run)] [--where (the places where the partner falls or is caught)]
//        [--draw=1.5 (looks at a picture every so many seconds and reports what goes wrong in drawing)] [--shots=dir --at=20,31.5 or --every=5]
// Without --draw nothing is painted: some 300 runs in a minute or two. Prints every run with --log, else the faults and a table.
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, free = args.filter(a => !a.startsWith('--'));
const ALL = 'good,slow,kid,rush,away,holder,chaos,reader,lost,tail,noact,nohold,back,stand', codes = (free[0] || '39-1,39-2,39-3').split(','), kinds = (free[1] || ALL).split(',');
const range = s => s.split(',').flatMap(q => { const [a, b] = q.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });
const seats = opt('as', 'pip,bo').split(','), seeds = range(opt('seeds', '1')), max = +opt('max', 600), draw = +opt('draw', 0), shots = opt('shots', ''), every = +opt('every', 5), at = opt('at', '').split(',').filter(Boolean).map(Number), log = args.includes('--log'), trace = opt('trace', '') ? opt('trace', '').split('-').map(Number) : null, hands = +opt('hands', 4);

function people() {
  window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; const P = window.__pipbo, G = P.G, DT = P.DT; let s0 = 1; Math.random = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
  const KIND = { good: {}, slow: { lag: 0.5, idle: 0.14, beat: 0.25 }, kid: { lag: 0.32, beat: 0.35, silly: 0.35, obey: 0.65 }, rush: { lag: 0.18, rush: 1 }, away: { away: 16 }, holder: { lag: 0.3, holds: 0.45 }, chaos: { mash: 0.66 }, reader: { lag: 0.3, late: 0.7 }, lost: { lag: 0.3, late: 4, still: 1 }, tail: { lag: 0.3, tail: 210 }, noact: { noact: 1 }, nohold: { nohold: 1 }, back: { back: 0.12 }, stand: { stand: 1 } };
  const NO = { left: false, right: false, up: false, down: false, jump: false, act: false }, KEYS = Object.keys(NO);
  const w0 = FX.word; FX.word = (s, ...a) => { if (window.__words) __words[s] = (__words[s] || 0) + 1; return w0(s, ...a); }; for (const k of ['say', 'chapter', 'big']) if (HUD[k]) { const f = HUD[k]; HUD[k] = (s, ...a) => { if (window.__words) __words['HUD ' + s] = (__words['HUD ' + s] || 0) + 1; return f.call(HUD, s, ...a); }; }
  window.__run = ({ code, kind, seat, seed }) => {
    s0 = (seed * 7919 + 13) >>> 0 || 1; let r0 = (seed * 104729 + kind.length * 31 + (seat === 'bo' ? 7 : 0)) >>> 0 || 7; const R = () => { r0 ^= r0 << 13; r0 >>>= 0; r0 ^= r0 >> 17; r0 ^= r0 << 5; r0 >>>= 0; return r0 / 4294967296; };
    const me = seat === 'bo' ? 1 : 0, K = Object.assign({ lag: 0.22, obey: 1 }, KIND[kind]), M = { hist: [], was: Object.assign({}, NO), rest: 0, odd: 0, up: {}, away: 6 + R() * 12, gone: 0, hold: 0, mash: 0, bk: 0 }, bugs = [], notes = {};
    const bug = (k, s = '') => { if (bugs.filter(b => b.startsWith(k)).length < 3) bugs.push(k + ' ' + (G.mst.phase || '') + ' ' + G.time.toFixed(1) + 's ' + s); };
    G.manual = true; G.cpuOn = [me !== 0, me !== 1]; P.loadLevel(P.LEVELS.findIndex((l, k) => P.levelCode(k) === code)); G.introT = 0; if (G.interstitial) G.interstitial = null; const D = G.lmode, st0 = G.mst; window.__errs = []; window.__words = {};
    const person = () => {
      const st = G.mst, h = st.h[me], o = st.h[1 - me], out = Object.assign({}, NO); M.hist.push(Object.assign({}, D.plan(st, me))); while (M.hist.length > 1 + K.lag / DT) M.hist.shift(); let p = Object.assign({}, M.hist[0]); if (p.hold) p.down = true;
      if (K.away) { M.away -= DT; if (M.away < 0) { M.gone += DT; if (M.gone > K.away) { M.gone = 0; M.away = 14 + R() * 26; } return out; } }
      if (st.waiting) { M.wt = (M.wt || 0) + DT; if (M.wt > 1.2) out[KEYS[Math.floor(M.wt) % 4]] = true; return out; } M.wt = 0; // ("press any key to go on")
      // a prompt is something one has to notice first
      if (p.why !== M.key) { M.key = p.why; M.kt = 0; M.obeys = R() < K.obey; } M.kt = (M.kt || 0) + DT; if (K.late && M.kt < K.late) { if (p.jump) p.left = p.right = false; p.act = p.jump = p.down = false; /* (stops to read) */ if (K.still && p.why) p.left = p.right = p.up = false; } if (K.still && !p.why && R() < 0.5) p.left = p.right = false; if (p.why && !M.obeys) { p.act = p.down = p.up = p.jump = false; }
      if (M.rest <= 0 && K.idle && R() < K.idle * DT) M.rest = 1 + R() * 2; if (M.rest > 0) { M.rest -= DT; return out; }
      if (M.odd <= 0 && K.silly && R() < K.silly * DT) { M.odd = 0.3 + R(); M.oddK = { [R() < 0.5 ? 'left' : 'right']: true, jump: R() < 0.5, act: R() < 0.5, down: R() < 0.25, up: R() < 0.2 }; } if (M.odd > 0) { M.odd -= DT; return Object.assign(out, M.oddK); }
      if (K.holds) { if (M.hold <= 0 && R() < K.holds * DT) { M.hold = 1 + R() * 4; M.holdK = KEYS[Math.floor(R() * 6)]; } if (M.hold > 0) { M.hold -= DT; out[M.holdK] = true; return out; } }
      if (K.mash) { M.mash -= DT; if (M.mash <= 0) { M.mash = 0.15 + R() * 0.7; M.mk = R() < K.mash ? { [KEYS[Math.floor(R() * 6)]]: true, [KEYS[Math.floor(R() * 6)]]: true } : null; } if (M.mk) return Object.assign(out, M.mk); }
      if (K.back) { if (M.bk <= 0 && R() < K.back * DT) M.bk = 1 + R() * 2.5; if (M.bk > 0) { M.bk -= DT; out.left = true; out.jump = R() < 0.02 || M.was.jump && R() < 0.9; return out; } }
      // the beat of the heart: one jumps with it, not after it, a little early or late
      if (p.why === 'beat') { const per = D.S.beat * (st.gold ? 1.15 : 1), u = st.beatT / per; if (M.bn !== st.beatN) { M.bn = st.beatN; M.be = (R() - 0.5) * 2 * (K.beat || 0.16); M.bj = false; } const due = per - st.beatT; if (!M.bj && due < 0.06 - M.be) { M.bj = true; M.jt = 0.3; } void u; M.jt = (M.jt || 0) - DT; p.jump = M.jt > 0; }
      // things that come at one: people see them in time and jump or duck when they are there, a little early or late
      if (code === '39-3') {
        const now = D.plan(st, me), J = /^(jump|hopsoon)/.test(now.why || ''), L = /^slide|^duck/.test(now.why || '') && now.d !== undefined, V = st.phase === 'cart' ? st.cart.v : Math.max(120, h.vx);
        if (J || L) { if (!(M.sn > 0)) { M.sn = 0; M.er = (R() - 0.2) * 0.3 * (K.lag / 0.22); M.see = M.obeys || R() < K.obey; } M.sn += DT; } else M.sn = 0;
        if (M.jt2 > 0) { M.jt2 -= DT; p.jump = true; } else if (J) { p.jump = false; if (M.see && M.sn > K.lag * 0.9 && (K.late || now.d < 26 + V * (0.05 + Math.max(0, M.er)) - V * Math.max(0, -M.er))) { M.jt2 = 0.4; p.jump = true; } } else if (h.g) p.jump = false;
        if (L) p.down = M.see && M.sn > K.lag && now.d < V * (0.34 + M.er);
      }
      for (const k of KEYS) out[k] = !!p[k]; const X = o.x - h.x;
      if (K.tail) { if (Math.hypot(o.x - (M.ox || 0), o.y - (M.oy || 0)) > 40) { M.ox = o.x; M.oy = o.y; M.sit = 0; } } if (K.tail && o.st === 'run' && h.st === 'run' && !p.act) { out.left = out.right = false; if (Math.hypot(X, o.y - h.y) > K.tail || p.jump || (M.sit = (M.sit || 0) + DT) > 4) { out.right = p.right; out.left = p.left; } }
      if (K.stand && o.st === 'run' && h.st === 'run' && !p.jump && Math.abs(o.y - h.y) < 40 && Math.abs(X) < 260) { out.left = X < -5; out.right = X > 5; }
      if (K.rush) { if (code !== '39-1') { if (h.st === 'run' && !p.left && !p.down) out.right = p.right || !p.why; } if (Math.floor(G.time * 4) % 2) out.act = true; }
      // presses: one press, not a held key
      if (p.act && !K.rush) { M.tap = (M.tap || 0) - DT; if (M.tap <= 0) { M.tap = 0.3 + R() * 0.2; } out.act = M.tap > 0.2; } if (K.noact) out.act = false; if (K.nohold) out.down = out.up = false; return out;
    };
    const press = () => { const p = G.players[me], i = p.input, o = person(); if (o.jump && !M.was.jump) M.jh = 0.1 + Math.random() * 0.15; M.jh = (M.jh || 0) - DT; if (M.jh > 0 && M.was.jump) o.jump = true; M.any = KEYS.some(k => o[k]); for (const k of KEYS) i[k] = !!o[k]; if (i.jump && !M.was.jump) p.pendingJump = true; if (i.act && !M.was.act) p.pendingAct = true; M.was = Object.assign({}, i); };
    const PH = ['climb', 'wake', 'ride', 'carry', 'heart', 'blast', 'crown', 'calm'], done = st => (code === '39-1' ? (st.phase === 'lift' || st.phase === 'start' ? st.L.y : 1e6 + ['hang', 'fall', 'swing', 'bounce', 'end'].indexOf(st.phase) * 1e5 + Math.max(0, st.L.y - 9e4) + st.t * 100) : code === '39-2' ? PH.indexOf(st.phase) * 1e5 + st.th.reduce((a, q) => a + q.got, 0) * 2e4 + (st.phase === 'climb' || st.phase === 'heart' ? -Math.min(st.h[0].y, st.h[1].y) - Math.max(st.h[0].y, st.h[1].y) : st.phase === 'ride' ? -Math.max(st.h[0].x, st.h[1].x) - Math.min(st.h[0].x, st.h[1].x) : ['wake', 'carry', 'calm', 'blast'].includes(st.phase) ? st.t * 100 : 0) : Math.max(st.h[0].x, st.h[1].x) + Math.min(st.h[0].x, st.h[1].x) + (st.fin ? 1e5 + st.fin.n * 3e4 + (st.fin.ph !== 'fight' ? st.fin.t * 1000 : 0) : 0) + st.it.filter(q => q.done).length * 50);
    const W = { sl: [{}, {}], was: [{}, {}], far: -1e9, at: 0, apart: 0, turns: [], dir: 0, x: 0, y: 0, sat: 0, t: {} };
    const watch = () => {
      const st = G.mst, a = st.h[me], b = st.h[1 - me]; W.t[st.phase] = (W.t[st.phase] || 0) + DT; for (const h of st.h) if (!isFinite(h.x + h.y + h.vx + h.vy)) { bug('nan', JSON.stringify([h.id, h.x, h.y])); return false; }
      for (const h of st.h) { const w = W.was[h.id], n = W.sl[h.id], c = k => { n[k] = (n[k] || 0) + 1; }; if (h.st !== w.st && ['bounce', 'gulp', 'spore'].includes(h.st)) { c(h.st); if (window.where && h.id !== me) { const k = `${h.st} at ${Math.round(h.x / 500) * 500}`; notes[k] = (notes[k] || 0) + 1; } } if (h.stun > (w.stun || 0) + 0.05 && h.st !== 'gulp') c('hit'); w.st = h.st; w.stun = h.stun; }
      const f = done(st); if (f > W.far + 6) { W.far = f; W.at = G.time; } if (!M.any && K.away) W.at = Math.max(W.at, G.time - 30); if (G.time - W.at > 45) { bug('no way', `person ${Math.round(a.x)},${Math.round(a.y)} ${a.s || a.st}, partner ${Math.round(b.x)},${Math.round(b.y)} ${b.s || b.st} plan ${JSON.stringify(D.plan(st, me))} / ${JSON.stringify(D.plan(st, 1 - me))}`); return false; }
      const V = Lens.view(), off = b.x < V.x - 12 || b.x > V.x + V.w + 12 || b.y < V.y - 50 || b.y - 50 > V.y + V.h; W.apart = off && !st.waiting ? W.apart + DT : 0; if (W.apart > 6) { bug('apart', `partner ${Math.round(b.x)},${Math.round(b.y)} person ${Math.round(a.x)},${Math.round(a.y)}`); W.apart = -20; }
      const q = G.players[1 - me].input, d = q.left ? -1 : q.right ? 1 : 0; if (d && d !== W.dir) { W.dir = d; W.turns.push([G.time, b.x]); } while (W.turns.length && G.time - W.turns[0][0] > 3) W.turns.shift(); if (W.turns.length > 9 && Math.max(...W.turns.map(q => q[1])) - Math.min(...W.turns.map(q => q[1])) < 90) { bug('jitter', `partner ${Math.round(b.x)},${Math.round(b.y)} ${b.s || b.st} plan ${JSON.stringify(D.plan(st, 1 - me))}`); W.turns = []; }
      if (Math.hypot(b.x - W.x, b.y - W.y) > 24 || st.waiting || !M.any) { W.x = b.x; W.y = b.y; W.sat = G.time; } if (G.time - W.sat > 12 && code !== '39-1' && !(st.phase === 'crown' || st.phase === 'heart' && b.s === 'htop' || st.fin)) { const pl = D.plan(st, 1 - me), k = `statue ${st.phase} ${b.s || b.st} ${pl.why || '-'}`; notes[k] = (notes[k] || 0) + 1; if (log) bug('statue', k); W.sat = G.time; } return true;
    };
    const clock0 = G.clock; const go = until => { for (; G.time < until && G.mode === 'play' && G.clock - clock0 < until * 2 + 120;) { press(); P.step(DT); G.clock += DT; if (window.fxOn) P.updateParticles(DT); if (window.trace && G.time >= trace[0] && G.time < trace[1] && G.mst.h && Math.floor(G.time / 0.05) !== window.__tr) { window.__tr = Math.floor(G.time / 0.05); const st = G.mst; console.log('TR ' + G.time.toFixed(2) + ' ' + st.h.map(h => { const i = G.players[h.id].input, p = D.plan(st, h.id); return `${h.id === me ? 'PERSON ' : 'partner '}${Math.round(h.x)},${Math.round(h.y)} ${h.s || h.st}${h.lx !== undefined ? ':' + Math.round(h.lx) : ''} keys ${KEYS.filter(k => i[k]).join('+') || '-'} plan ${KEYS.filter(k => p[k]).join('+')}${p.hold ? ' hold' : ''} ${p.why || ''}`; }).join(' | ') + (st.w && st.w.x !== undefined ? ` worm ${Math.round(st.w.x)} ${st.w.st} ammo ${st.ammo}` : '') + (st.rocks && st.rocks.length ? ' rocks ' + st.rocks.map(z => `${z.on}:${Math.round(z.lx)}@${z.t.toFixed(2)}`).join(' ') : '')); } if (G.mst !== st0 && !G.mst.h) break; if (!watch()) break; if (window.__errs.length > 2) break; } return { words: window.__words, t: G.time, mode: G.mode, bugs, notes, who: { person: W.sl[me], partner: W.sl[1 - me] }, phases: W.t, stats: G.mst.stats, clock: G.clock - clock0 }; };
    window.__go = until => go(until); window.__res = () => ({ words: __words, t: G.time, mode: G.mode, bugs, notes, who: { person: W.sl[me], partner: W.sl[1 - me] }, phases: W.t, stats: G.mst.stats });
  };
  window.__look = () => { P.updateParticles(DT); P.render(DT); }; window.__shot = () => { for (let i = 0; i < 3; i++) P.render(1 / 60); return document.querySelector('canvas').toDataURL('image/jpeg', 0.9); };
}

(async () => {
  const browser = await chromium.launch(), all = [], jobs = codes.flatMap(c => seeds.flatMap(s => kinds.flatMap(k => seats.map(a => ({ code: c, kind: k, seat: a, seed: s }))))), t0 = Date.now();
  const work = async () => {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); let errs = []; page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 400))); page.on('console', m => { if (m.text().startsWith('TR ')) return console.log(m.text().slice(3)); if (m.type() === 'error' || /^Light|painter|fell back/i.test(m.text())) errs.push(m.text().slice(0, 300)); });
    await page.goto('file://' + path.resolve(__dirname, '..', '..', 'index.html') + (draw || shots ? '?lumen=1' : '?lumen=0')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); await page.evaluate(people);
    while (jobs.length) {
      const j = jobs.shift(); errs = []; await page.evaluate(q => { window.log = q.log; window.trace = q.trace; window.where = q.where; window.fxOn = q.fx; if (q.fx) Pictures.more = () => true; /* (every picture is kept for the next run: painting the land anew took a minute a run) */ window.__run(q); }, Object.assign({ fx: !!(draw || shots), log, trace, where: args.includes('--where') }, j)); let r; const until = t => page.evaluate(t => window.__go(t), t);
      if (shots) { fs.mkdirSync(shots, { recursive: true }); for (const s of at.length ? at : Array.from({ length: Math.ceil(max / every) }, (_, i) => (i + 1) * every)) { r = await until(s); fs.writeFileSync(path.join(shots, `${j.code}-${j.kind}-${j.seat}-s${j.seed}-${String(s).padStart(5, '0')}.jpg`), Buffer.from((await page.evaluate(() => window.__shot())).split(',')[1], 'base64')); if (r.mode !== 'play') break; } }
      else for (let s = draw || 60; s <= max; s += draw || 60) { r = await until(s); if (draw) await page.evaluate(() => window.__look()); if (r.mode !== 'play' || r.bugs.some(b => /^(no way|nan)/.test(b)) || errs.length > 3) break; }
      const bugs = [...errs.slice(0, 3).map(e => 'error ' + e), ...r.bugs]; if (r.mode === 'play' && !shots && !bugs.length) bugs.push('NOT DONE in ' + max + ' s'); all.push(Object.assign({ r, bugs }, j));
      if (bugs.length || log || draw) console.log(`${bugs.length ? 'FAULT' : 'ok   '} ${j.code} ${j.kind.padEnd(6)} as ${j.seat.padEnd(3)} s${String(j.seed).padEnd(3)} ${r.mode} ${r.t.toFixed(0)} s | ${Object.entries(r.phases).map(([k, v]) => k + ' ' + Math.round(v)).join(', ')} | ${JSON.stringify(r.stats)}${bugs.length ? '\n        ' + bugs.join('\n        ') : ''}`);
    }
    await page.close();
  };
  await Promise.all(Array.from({ length: hands }, work)); await browser.close();
  for (const c of codes) for (const k of kinds) { const q = all.filter(a => a.code === c && a.kind === k); if (!q.length) continue; const T = q.map(a => a.r.t).sort((a, b) => a - b), n = {}; q.forEach(a => Object.entries(a.r.notes).forEach(([s, v]) => { n[s] = (n[s] || 0) + v; })); console.log(`${c} ${k.padEnd(6)} ${q.filter(a => !a.bugs.length).length} of ${q.length} clean, ${T[0].toFixed(0)} to ${T[T.length - 1].toFixed(0)} s, middle ${T[T.length >> 1].toFixed(0)} s ${JSON.stringify(n)}`); if (codes[0] !== '39-1') { const W = { person: {}, partner: {} }; for (const a of q) for (const w in W) for (const [k, v] of Object.entries(a.r.who[w])) W[w][k] = (W[w][k] || 0) + v / q.length; console.log('        ' + Object.entries(W).map(([w, o]) => w + ': ' + (Object.entries(o).map(([k, v]) => k + ' ' + v.toFixed(1)).join(', ') || 'nothing')).join(' | ')); } if (args.includes('--words')) { const w = {}; q.forEach(a => Object.entries(a.r.words).forEach(([s, v]) => { w[s] = (w[s] || 0) + v / q.length; })); console.log('        ' + Object.entries(w).sort((a, b) => b[1] - a[1]).map(([s, v]) => s + ' ' + v.toFixed(1)).join(', ')); } }
  console.log(`--- ${all.filter(a => !a.bugs.length).length} of ${all.length} runs without a fault, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exitCode = all.some(a => a.bugs.length) ? 1 : 0;
})();

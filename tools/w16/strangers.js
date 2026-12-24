#!/usr/bin/env node
// World 16 beside the computer, played by somebody who does not know the level. people.js has the level's own brain play late
// and sloppily, so its person always knows the way; these here don't:
//   signs   only does what the game shows: button prompts, arrows on the screen; otherwise drifts on to the right and hops
//   chaos   presses anything       mash   hammers the action and jump        hold   leans on "right" and the action
//   back    walks the wrong way    hog    goes to wherever the computer is   still  hardly touches the keys
//   mix     all of these in turn
// Except for signs, each of them does it in fits of 5 to 14 s; in between the person plays well for 8 to 16 s, so a run
// has to end, and whatever they broke must be mendable. Prints the parts with their seconds, the longest time without getting on,
// how long the computer stood still at most while the person played well, and how often it turned round (dithering).
// Usage: node tools/w16/strangers.js <16-1,16-2,16-3,16-4> [kinds] [--sides=0,1] [--seeds=1,2] [--max=600] [--stall=45] [--jobs=4]
//        [--trace=1] a line every second     [--draw=2] also draws a frame every 2 seconds, with the light on
//        [--from=600] with --trace: start tracing at that second   [--shots=dir --at=20,31.5] pictures
'use strict';
const path = require('path'), fs = require('fs'), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const plain = args.filter(a => !a.startsWith('--')), codes = (plain[0] || '16-1,16-2,16-3,16-4').split(','), KINDS = ['signs', 'chaos', 'mash', 'hold', 'back', 'hog', 'still', 'mix'], kinds = plain[1] ? plain[1].split(',') : KINDS, max = +opt('max', 600), stall = +opt('stall', 45), trace = +opt('trace', 0), draw = +opt('draw', 0), root = path.resolve(__dirname, '../..');
const jobs = codes.flatMap(code => kinds.flatMap(kind => opt('sides', '0,1').split(',').flatMap(side => opt('seeds', '1').split(',').map(seed => ({ code, kind, side: +side, seed: +seed })))));

function setup({ code, kind, side, seed, trace, from, opp }) {
  window.requestAnimationFrame = () => 0; document.getElementById('overlay').style.display = 'none'; let s0 = (seed * 7919 + side * 131 + kind.length * 17 + kind.charCodeAt(0)) >>> 0 || 1; Math.random = () => { s0 ^= s0 << 13; s0 >>>= 0; s0 ^= s0 >> 17; s0 ^= s0 << 5; s0 >>>= 0; return s0 / 4294967296; };
  const P = window.__pipbo, G = P.G, R = Math.random, i = P.LEVELS.findIndex((l, n) => P.levelCode(n) === code), KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'], brain = P.CPU.brains[P.LEVELS[i].mode]; G.manual = true; P.CPU.skillOf = side ? [opp, null] : [null, opp]; G.cpuOn = [side !== 0, side !== 1];
  const own = {}, M = { fit: kind !== 'signs', t: 4 + R() * 6, k: {}, kt: 0, q: [], what: kind === 'mix' ? 'chaos' : kind }, KINDS = ['chaos', 'mash', 'hold', 'back', 'hog', 'still']; let was = {}, seen = [], points = [];
  // what the game shows this person: prompts for them and arrows without a name or with theirs
  const pr = HUD.prompt, pt = HUD.point; HUD.prompt = function (id, what, str, o) { if (id === side) seen.push([what, str]); return pr.call(this, id, what, str, o); }; HUD.point = function (x, y, o = {}) { if (o.id === undefined || o.id === side) points.push([x, y, o]); return pt.call(this, x, y, o); };
  const pos = k => { const st = G.mst, q = st && st.q && st.q[k], p = G.players[k]; return code === '16-1' && q ? [q.x, q.y - 14] : [p.x + 11, p.y + 13]; };
  const look = () => { seen = []; points = []; const g = ctx; ctx = Quill.none.getContext('2d'); try { drawHook('hud'); } catch (e) { window.__log.hud = String(e); } ctx = g; HUD.pts.length = 0; };
  const tap = (on, k) => on && !was[k];
  const wild = { // the fits
    chaos() { return Object.fromEntries(KEYS.map(k => [k, R() < 0.35])); }, mash() { return { right: R() < 0.55, left: R() < 0.3, jump: R() < 0.5, act: R() < 0.7 }; }, hold() { return { right: true, act: true }; }, back() { return { left: true, jump: R() < 0.3 }; },
    hog() { const d = pos(1 - side)[0] - pos(side)[0]; return { left: d < -8, right: d > 8, jump: pos(1 - side)[1] < pos(side)[1] - 40 && R() < 0.7, act: R() < 0.2 }; }, still() { return {}; },
    signs() { // one look at the screen: a prompt first, then an arrow, then on to the right
      look(); const o = {}, [x, y] = pos(side); for (const [w] of seen) for (const k of Array.isArray(w) ? [w[Math.floor(R() * w.length)]] : [w]) { if (k === 'act') o.act = true; else if (k === 'jump' || k === 'hop') o.jump = true; else if (KEYS.includes(k)) o[k] = true; } if (o.left || o.right) return o;
      const a = points.sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y))[0]; if (a) { const d = a[0] - x; if (Math.abs(d) > 16) o[d > 0 ? 'right' : 'left'] = true; else if (!o.act && R() < 0.3) o.act = true; if (a[1] < y - 70 && Math.abs(d) < 160 && R() < 0.5) o.jump = true; if (a[1] > y + 90 && Math.abs(d) < 60 && R() < 0.4) o.down = true; return o; }
      if (o.act) return o; const u = R(); if (u < 0.62) o.right = true; else if (u < 0.8) o.left = true; o.jump = R() < 0.35; o.act = R() < 0.2; return o; } };
  const person = dt => {
    const p = G.players[side], o = G.players[1 - side], info = { L: G.level, def: G.level.def, mst: G.mst, room: G.room || 0, skill: code === '16-4' ? 1 : 0.7, partnerCpu: false, partnerIdle: 0, frozen: matchFrozen(), intro: G.introT > 0, time: G.time };
    if (kind !== 'signs' && (M.t -= dt) <= 0) { M.fit = !M.fit; M.t = M.fit ? 5 + R() * 9 : 8 + R() * 8; if (kind === 'mix') M.what = KINDS[Math.floor(R() * KINDS.length)]; }
    const w = brain.think(own, p, o, dt, info) || {}, good = {}; for (const k of KEYS) good[k] = w[k] === 'tap' ? !was[k] : !!w[k]; M.q.push(good); const late = M.q.length > 0.2 / dt ? M.q.shift() : {};
    if (M.fit || kind === 'signs') { if ((M.kt -= dt) <= 0) { M.k = wild[M.what](); M.kt = M.what === 'mash' ? 0.06 + R() * 0.1 : M.what === 'signs' ? 0.25 + R() * 0.2 : 0.12 + R() * 0.7; if (M.what === 'signs' && M.kt > 0) M.up = M.kt - 0.08; } const a = Object.assign({}, M.k); if (M.what === 'signs' && M.kt < 0.06 && !/Hold/.test(JSON.stringify(seen))) a.act = false; if (M.what === 'mash' && M.kt < 0.03) a.act = a.jump = false; return a; }
    return late;
  };
  const press = () => { const p = G.players[side], q = p.input, o = person(P.DT), def = G.level.def; for (const k of KEYS) q[k] = !!o[k]; if (q.left && q.right) q.right = false; if (q.jump && !p.prevJump) p.pendingJump = true; p.prevJump = q.jump; if (q.act && !p.prevAct && def.act) p.pendingAct = true; p.prevAct = q.act; was = P.CPU.last[side] = Object.assign({}, o); };
  const far = { '16-1': st => [st.b.s === 'ride' || st.b.s === 'leap' ? 'roofs' : 'layer' + st.b.layer, Math.floor(st.b.x / 60) + st.b.layer * 1000 + (st.b.n ? st.b.n[0] + st.b.n[1] : 0) * 3], '16-2': st => { const o = q => (q.y < 1300 && q.x < 2300 ? 0 : q.x < 2060 ? (q.y < 1800 && q.x > 236 ? 1 : 2) : q.x < 3440 ? 3 : q.x < 6360 ? 4 : q.x < 7200 && q.y > 1900 ? 5 : 6), n = Math.min(o(st.q[0]), o(st.q[1])); return [['globe', 'seesaw', 'sorter', 'cogs+lift', 'marble run', 'vat', 'crank'][n], n * 1000 + st.sort.n * 20 + Math.floor((2262 - st.lift.y) / 100) + Math.floor(st.vat.n) * 3 + Math.floor((3560 - (st.vat.y0 || 3560)) / 100) + Math.floor(st.crank.a) + (st.saw.btn || 0) + Math.floor((st.jaw.u || 0) / 100)]; },
    '16-3': st => [st.won ? 'town' : st.b.fall ? 'falls' : st.zone ? st.zone.name : 'dock', Math.floor(st.b.x / 60) + (st.shark ? st.shark.n : 0) * 3 + (st.shark && st.shark.s === 'tow' ? 30 : 0) + (st.b.fall || st.won ? 40 : 0) + (st.off ? 1 : 0)],
    '16-4': st => { const c = st.stat; return [G.match.phase === 'live' ? st.twist : 'cards', G.match.phase === 'live' ? c.caught[0] + c.caught[1] + c.scoops[0] + c.scoops[1] + c.plops + (st.round || 0) * 100 : -1]; } }[code];
  const log = window.__log = { parts: {}, best: -1e9, since: 0, worst: 0, where: '', lines: [], nan: 0, stood: 0, stoodAt: '', turns: 0, turnsAt: '' }; let cx = 0, ct = 0, dir = 0, flips = []; P.loadLevel(i); G.introT = 0;
  window.__step = () => {
    press(); P.step(P.DT); G.clock += P.DT; const st = G.mst; if (!st || G.mode !== 'play') return; const [part, n] = far(st), on = !M.fit && kind !== 'signs', at = () => part + ' at ' + G.time.toFixed(0) + ' s (' + [0, 1].map(k => pos(k).map(Math.round).join(',')).join(' ') + ')';
    log.parts[part] = (log.parts[part] || 0) + P.DT; if (n > log.best || code === '16-4' && n !== log.best) { log.best = n; log.since = 0; } else if (on || kind === 'signs') log.since += P.DT; if (log.since > log.worst) { log.worst = log.since; log.where = at(); }
    for (const p of G.players) if (!Number.isFinite(p.x + p.y)) log.nan++; const c = G.players[1 - side], ci = c.input, d = (ci.right ? 1 : 0) - (ci.left ? 1 : 0); if (Math.abs(pos(1 - side)[0] - cx) > 14 || M.fit || matchFrozen() || G.match && G.match.phase !== 'live') { cx = pos(1 - side)[0]; ct = 0; } else if ((ct += P.DT) > log.stood) { log.stood = ct; log.stoodAt = at(); }
    if (d && d !== dir) { if (dir) flips.push(G.time); dir = d; } flips = flips.filter(t => t > G.time - 3); if (flips.length > log.turns) { log.turns = flips.length; log.turnsAt = at(); }
    if (trace && G.time >= from && Math.floor(G.time / trace) !== Math.floor((G.time - P.DT) / trace)) log.lines.push(G.time.toFixed(1) + ' ' + part + ' ' + n + (M.fit ? ' FIT ' + M.what : '') + ' | ' + G.players.map((p, k) => { const q = st.q && st.q[k] || p; return pos(k).map(Math.round).join(',') + ' ' + (q.s || '') + ' ' + KEYS.filter(k => p.input[k]).join('+'); }).join(' | ') + (kind === 'signs' ? ' | ' + seen.map(q => q.join(':')).join(' ') + ' > ' + points.map(q => Math.round(q[0]) + ',' + Math.round(q[1]) + (q[2].text ? ' ' + q[2].text : '')).join(' ') : ''));
  };
  window.__draw = () => { for (let i = 0; i < 2; i++) render(P.DT); };
}

(async () => {
  const browser = await chromium.launch(), all = [], shots = opt('shots', ''), at = opt('at', '').split(',').filter(Boolean).map(Number);
  const run = async job => {
    const page = await browser.newPage({ viewport: { width: shots ? 1280 : 960, height: shots ? 720 : 540 } }), errs = []; page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 260))); page.on('console', m => (m.type() === 'error' || /Lighting is off|is not defined|threw/.test(m.text())) && errs.push(m.text().slice(0, 260)));
    await page.goto('file://' + path.join(root, 'index.html') + (draw || shots ? '' : '?lumen=0')); await page.waitForFunction(() => window.__pipbo && window.__pipbo.G); await page.evaluate(setup, Object.assign({ trace, from: +opt('from', 0), opp: opt('opp', 'normal') }, job));
    const go = (until, every) => page.evaluate(([until, every]) => { const P = window.__pipbo, G = P.G; let next = G.time + (every || 1e9); let n = 0; while (G.time < until && G.mode === 'play') { window.__step(); if (++n % 6 === 0) { updateParticles(P.DT * 6); for (const q of [HUD.title, HUD.line]) if (q) q.t += P.DT * 6; } if (G.time >= next) { window.__draw(); next += every; } } return { mode: G.mode, t: G.time }; }, [until, every]);
    if (shots) { fs.mkdirSync(shots, { recursive: true }); for (const s of at) { await go(s - 0.8, 0); await page.evaluate(until => { const P = window.__pipbo, G = P.G; let n = 0; while (G.time < until && G.mode === 'play') { window.__step(); if (++n % 4 === 0) render(P.DT * 4); } render(P.DT); }, s); fs.writeFileSync(path.join(shots, `${job.code}-${job.kind}${job.side}-${String(s).padStart(5, '0')}.jpg`), await page.screenshot({ type: 'jpeg', quality: 86 })); } }
    let r; for (let s = 20; s <= max; s += 20) { r = await go(s, draw); if (r.mode !== 'play' || errs.length > 5) break; } const log = await page.evaluate(() => { const G = window.__pipbo.G, r = Object.values(G.results)[0]; return Object.assign(window.__log, { res: r && (r.medal ? ['none', 'Bronze', 'Silver', 'Gold'][r.medal.tier] : 'winner ' + r.winner + ' ' + r.rounds), cpu: [...window.__pipbo.CPU.errs] }); });
    const bad = [r.mode === 'play' && 'NOT DONE', log.worst > stall && 'STALLED', log.nan && 'NaN', log.hud && 'HUD ' + log.hud, log.cpu.length && 'CPU ERR ' + log.cpu, errs.length && 'ERR ' + errs[0]].filter(Boolean); all.push(Object.assign({ bad }, job));
    console.log(`${job.code} ${job.kind.padEnd(5)} ${['Pip', 'Bo '][job.side]} s${job.seed} ${r.t.toFixed(0).padStart(4)} s | ${Object.entries(log.parts).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', ')} | still ${log.worst.toFixed(0)} s${log.worst > 15 ? ' ' + log.where : ''} | cpu stood ${log.stood.toFixed(0)} s${log.stood > 5 ? ' ' + log.stoodAt : ''}, ${log.turns} turns${log.turns > 9 ? ' ' + log.turnsAt : ''} | ${log.res || '-'} ${bad.length ? '| ' + bad.join(' | ') : ''}`); if (trace) console.log(log.lines.join('\n')); await page.close();
  };
  const work = async () => { while (jobs.length) await run(jobs.shift()); }; await Promise.all(Array.from({ length: +opt('jobs', 4) }, work)); await browser.close(); const n = all.filter(a => a.bad.length).length; console.log(`--- ${all.length - n} of ${all.length} fine`); process.exitCode = n ? 1 : 0;
})();

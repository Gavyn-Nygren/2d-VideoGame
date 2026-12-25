#!/usr/bin/env node
// Halts in the middle of play. A drawn level's pictures are painted by the painters in the background (js/painters.js), which
// find out what is needed by looking through the level once. What they do not meet there (a picture that is only shown late, a sky
// painted in backdrop()) is painted by the page while people play, and the game stands still for that long.
//   node tools/w15/halts.js 15-1,15-2 [--fast=3] [--max=260] [--from="js"] [--width=1920] [--skills=normal,normal]
// Plays the level over http in the real game loop, the computer in both seats, --fast times as fast. Lists every picture that the
// page had to paint itself after the start and how long that took, and every frame over 90 ms.
'use strict';
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright');
const args = process.argv.slice(2), codes = (args.find(a => !a.startsWith('--')) || '15-1').split(','), opt = (k, d) => { const a = args.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const root = path.resolve(__dirname, '../..'), MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.png': 'image/png', '.woff2': 'font/woff2' };

async function play([code, fast, max, from, skills]) {
  const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === code), wait = ms => new Promise(r => setTimeout(r, ms)), out = { halts: [], own: [], secs: 0 };
  G.cpuOn = [true, true]; P.CPU.skill = skills; const L = P.Loading; if (L) { L.open(i); await wait(300); for (let n = 0; L.on && n < 600; n++) await wait(50); } else P.loadLevel(i);
  if (G.mode !== 'play') P.loadLevel(i); G.introT = 0; G.manual = false; if (from) new Function('G', 'P', 'st', from)(G, P, G.mst); await wait(400);
  const D = Painters, ask = D.ask; let open = null;
  D.ask = function (key, make, a, later, size) { const t = this.tasks.get(key), known = t && t.state !== 'no'; const r = ask.call(this, key, make, a, later, size); if (r === false && this.on) { open = [key, performance.now(), Math.round((size || 0) / 1000), known]; out.own.push(open); } return r; };
  // (a picture the page paints is finished when the next one is asked for or the frame ends: near enough)
  const real = window.requestAnimationFrame.bind(window); let last = performance.now(), stop = false; const loop = () => {
    const now = performance.now(), d = now - last; last = now; for (const o of out.own) if (o[4] === undefined) { o[4] = Math.round(d); o[5] = +G.time.toFixed(1); }
    if (d > 90) out.halts.push([+G.time.toFixed(1), Math.round(d)]); for (let k = 0; k < (fast - 1) * 2 && G.mode === 'play' && !(G.freeze > 0); k++) P.step(P.DT); if (!stop) real(loop); };
  const span = [...D.list], undone = () => span.filter(t => t.state === 'new' || t.state === 'sent').length; let ready = 0; real(loop); const began = performance.now(); while (G.mode === 'play' && G.time < max && performance.now() - began < 170000) { await wait(100); if (!ready && D.listed) { if (!span.length) span.push(...D.list); if (span.length && !undone()) ready = (performance.now() - began) / 1000; } } out.ready = ready ? 'the painters had all ' + span.length + ' pictures after ' + Math.round(ready) + ' s' : 'the painters still had ' + undone() + ' of ' + span.length + ' pictures to do'; stop = true; out.secs = Math.round(G.time); out.mode = G.mode; out.on = D.on; out.listed = D.listed; return out;
}
// --why=90: what the page was doing in every stretch without a pause that took longer than that (ms): the functions and the time in each
function why(P, min) {
  const by = new Map(P.nodes.map(n => [n.id, n])), up = new Map(); for (const n of P.nodes) for (const c of n.children || []) up.set(c, n.id); const own = f => !['(idle)', '(program)', '(root)'].includes(f); let t = P.startTime, run = null, lazy = 0; const runs = [];
  P.samples.forEach((id, i) => { t += P.timeDeltas[i]; const n = by.get(id), f = n.callFrame.functionName, d = P.timeDeltas[i] / 1000; if (f === '(idle)') { if (run && run.ms > min) runs.push(run); run = null; return; } if (!run) run = { at: t, ms: 0, m: new Map() }; run.ms += d; const seen = new Set(); for (let k = id; k !== undefined; k = up.get(k)) { const c = by.get(k).callFrame, q = (c.functionName || '(anonymous)') + ' ' + c.url.split('/').pop() + ':' + (c.lineNumber + 1); if (own(c.functionName) && !seen.has(q)) { seen.add(q); run.m.set(q, (run.m.get(q) || 0) + d); } } });
  for (const r of runs) console.log(`   ${Math.round(r.ms)} ms at ${((r.at - P.startTime) / 1e6).toFixed(1)} s: ` + [...r.m].sort((a, b) => b[1] - a[1]).slice(0, 16).map(([k, v]) => k + ' ' + Math.round(v)).join(', '));
}
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const w = +opt('width', 960), b = await chromium.launch();
  for (const code of codes) {
    const p = await b.newPage({ viewport: { width: w, height: Math.round(w * 9 / 16) } }), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter:/.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html'); await p.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    const cdp = opt('why', '') && await p.context().newCDPSession(p); if (cdp) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 1000 }); await p.evaluate(() => { performance.mark('w0'); }); await cdp.send('Profiler.start'); }
    const r = await p.evaluate(play, [code, +opt('fast', 3), +opt('max', 260), opt('from', ''), opt('skills', 'normal,normal').split(',')]);
    if (cdp) why((await cdp.send('Profiler.stop')).profile, +opt('why', 90));
    const big = r.own.filter(o => o[2] > 12), m = new Map(); for (const o of big) { const q = m.get(o[0]) || [0, 0, o[5], o[2], o[3]]; q[0]++; q[1] = Math.max(q[1], o[4] || 0); m.set(o[0], q); }
    console.log(`${code} ${r.mode} at ${r.secs} s, painters ${r.on ? 'on' : 'OFF'}${r.listed ? '' : ', still looking'}, ${r.ready}; ${r.halts.length} frames over 90 ms: ${r.halts.sort((a, c) => c[1] - a[1]).slice(0, 14).map(h => h[1] + ' ms at ' + h[0]).join(', ')}`);
    for (const [k, q] of m) console.log(`   the page painted ${q[4] ? '(small, the painters were not there yet)' : 'WHAT THE PAINTERS DO NOT KNOW:'} ${k.slice(0, 90)}  x${q[0]}, ${q[3]}k px, at ${q[2]} s, frame ${q[1]} ms`); for (const e of errs) console.log('   ' + e); await p.close();
  }
  await b.close(); srv.close();
})();

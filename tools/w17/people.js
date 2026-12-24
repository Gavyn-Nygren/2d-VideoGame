#!/usr/bin/env node
// The computer partner beside person-like players, in World 17's team levels (any other team level works too). Both
// are told that the other one is a person, so nobody goes first by rule. Each style changes what a good player would press:
//   lag     takes 0.4 to 1 s to notice that it is time to go     slow   walks slowly, looks away for 2 to 5 s now and then
//   idle    never presses a key; hold: one key all the time (by the seed: right, left, action, jump)
//   ahead   runs on to the right without waiting; only after 3 s without getting anywhere does it look what there is to do
//   crowd   walks over to where the computer stands, again and again       back   turns round and walks back now and then
//   away    puts the controller down for 12 to 28 s, twice     mash   presses random buttons a third of the time
//   tail    stays at the computer's heels for 14 to 24 s, then plays for a while     lost   runs about, here and there, a third of the time
//   mix     another one of these every 8 to 20 s
// Everybody looks at the picture for up to 3 s first, and every length of time depends on the seed, so no two runs are the same (the last
// line says how many different ones there were: runs that repeat each other prove nothing).
// (17-3 Waterfall Climb: ahead climbs on without holding tight, crowd climbs to the computer, back climbs down)
// Usage: node tools/w17/people.js [mode,mode] [--styles=lag,slow] [--human-is=0,1] [--seeds=1] [--max=420] [--log=T0:T1:EVERY] [--expr="st.k"] [--draw=5: also draws the level every 5 s]
//        [--shots=<folder> --every=10: with the light on, a picture of the screen every 10 s of play]
// Prints how it ended, the falls and where they were ({ column: times }), how often the computer turned round on its feet within a quarter of a second (jitter, per
// minute) and every spot where it stood in the same place for more than 12 s while the person was playing. --turns: where it turned round like that.
// --still='st.k > 3 && st.k < 9': a person who stands still as long as this holds (st: the level's state), such as through one whole part.
// --unseen: when a hero was out of the picture for more than 0.8 s, or came to another spot in one step.
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => {
  const a = args.find(x => x.startsWith('--' + k + '='));
  return a ? a.slice(k.length + 3) : d;
};
const modes = (args.find(a => !a.startsWith('--')) || 'temple,canoe,waterfall').split(',');
const styles = opt('styles', 'lag,slow,ahead,crowd,back,away,mash,tail,lost,mix').split(',');
const who = opt('human-is', '0,1').split(',').map(Number), seeds = opt('seeds', '1').split(',').map(Number);
const maxT = +opt('max', 420), log = opt('log', '-1:-1:1').split(':').map(Number), expr = opt('expr', '0'), draw = +opt('draw', 0), still = opt('still', '');

(async () => {
  const shots = opt('shots', ''), every = shots ? +opt('every', 10) : 0; if (shots) require('fs').mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(shots ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {});
  const page = await browser.newPage({ viewport: { width: 1100, height: 640 } });
  if (shots) await page.exposeFunction('__shoot', name => page.screenshot({ path: path.join(shots, name + '.jpg'), type: 'jpeg', quality: 80 }).then(() => 1));
  const errs = [], ways = new Set(); let runs = 0, cleared = 0;
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => (m.type() === 'error' || /Lighting is off|is not defined/.test(m.text())) && errs.push(m.text()));
  await page.addInitScript(() => {
    const gen = s => () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    let r = gen(1);
    window.__seed = n => { r = gen(n >>> 0 || 1); };
    Math.random = () => r();
    window.requestAnimationFrame = () => 0;
  });
  await page.goto('file://' + path.resolve(__dirname, '../../index.html') + (shots ? '?lumen=1' : ''));
  await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
  if (shots) await page.evaluate(() => { document.getElementById('overlay').style.display = 'none'; const b = document.getElementById('boot'); if (b) b.remove(); });
  for (const mode of modes) for (const style of styles) for (const hid of who) for (const seed of seeds) {
    errs.length = 0;
    const r = await page.evaluate(async ({ mode, style: name, hid, seed, maxT, log, expr, draw, every, rest }) => {
      const P = window.__pipbo, G = P.G, i = P.LEVELS.findIndex(l => l.mode === mode), R = Math.random, DT = P.DT, KEYS = ['left', 'right', 'up', 'down', 'jump', 'act'];
      window.__seed(seed * 104729 + hid * 77);
      G.manual = true; G.cpuOn = [true, true]; P.CPU.skillOf = ['normal', 'normal']; P.CPU.errs.clear();
      const ALL = ['lag', 'slow', 'ahead', 'crowd', 'back', 'mash', 'tail', 'lost', 'good']; let style = name === 'mix' ? ALL[Math.floor(R() * ALL.length)] : name, change = 8 + R() * 12, spell = 3, free = true;
      let t = 0, pause = 0, next = 4, wild = null, idle = 1, deaths = 0, up1 = true, best = -1e9, bestT = 0, comply = 0;
      const look = R() * 3, off = [12 + R() * 22, 58 + R() * 40].map(a => [a, a + 12 + R() * 16]), patience = 2 + R() * 3, tries = 3 + R() * 5;   // (this person's own ways)
      const out = [], cx = p => p.x + p.w / 2, at = () => G.players.map(p => (cx(p) / T).toFixed(1) + ',' + ((p.y + p.h) / T).toFixed(1) + (p.alive ? '' : ' out')).join(' | ');
      const resting = rest && new Function('st', 'return ' + rest);
      P.CPU.filter = (p, o, dt) => {
        if (p.id !== hid) return o; if (resting && resting(G.mst)) return {};
        t += dt; const q = G.players[1 - hid]; if (t < look) return {};
        if (name === 'mix' && (change -= dt) <= 0) { style = ALL[Math.floor(R() * ALL.length)]; change = 8 + R() * 12; wild = null; next = 1; }
        const keys = o.left || o.right || o.jump || o.up || o.down || o.act, w = mode === 'waterfall' && G.mst.q[hid], held = w ? w.s === 'grip' || w.s === 'stand' : p.grounded;
        if (style === 'lag') {   // (once under way it goes on without a break: people see an edge coming)
          idle = keys ? idle : idle + dt; if (keys && idle > 0.3) { pause = 0.4 + R() * 0.6; idle = 0; } else if (keys) idle = 0;
          if (pause > 0 && held) { pause -= dt; return {}; }
          return o;
        }
        if (style === 'good') return o; if (style === 'idle') return {}; if (style === 'hold') return { [['right', 'left', 'act', 'jump'][seed % 4]]: true };
        if (style === 'tail' || style === 'lost') {
          spell -= dt; if (spell <= 0) { free = !free; spell = style === 'tail' ? (free ? 8 + R() * 6 : 14 + R() * 10) : free ? 6 + R() * 7 : 3 + R() * 5; } if (free) return o;
          if (style === 'lost') { next -= dt; if (next <= 0) { next = 0.4 + R() * 1.6; const d = R(); wild = { left: d < 0.45, right: d > 0.55, jump: R() < 0.3, up: R() < 0.3, down: R() < 0.15, act: R() < 0.2 }; } return wild || {}; }
          if (mode === 'canoe') { const l = P.CPU.last[1 - hid] || {}; return { left: l.left, right: l.right, up: l.up }; }
          const dx = cx(q) - cx(p); return { left: dx < -6, right: dx > 6, up: !!w && q.y < p.y - 20, down: !!w && q.y > p.y + 20, jump: !w && q.y < p.y - 20 && Math.floor(t * 3) % 2 === 0 };
        }
        if (style === 'away') return off.some(([a, b]) => t > a && t < b) ? {} : o;
        if (style === 'slow') {
          if (pause > 0) { pause -= dt; return {}; }
          next -= dt; if (next <= 0) { pause = 2 + R() * 3; next = 6 + R() * 7; }
          if (w) return held && Math.floor(t * 12) % 4 === 3 ? { act: o.act } : o;
          return p.grounded && !o.jump && Math.floor(t * 12) % 4 === 3 ? Object.assign({}, o, { left: false, right: false }) : o;
        }
        if (mode === 'canoe' && (style === 'ahead' || style === 'crowd')) {   // on the river: flat out, never ducks or scoops; or pulls against the computer now and then
          if (style === 'ahead') return { up: true, act: o.act, left: o.left && R() < 0.7, right: o.right && R() < 0.7 };
          next -= dt; if (next <= 0) { next = 0.5 + R(); wild = R() < 0.3 ? 1 : null; } return wild ? { left: o.right || !o.left, right: o.left } : o;
        }
        if (w && style === 'ahead') {   // up the falls: always up and on to the next creeper, never holds on, never looks back; after two falls, or when it gets no higher, it does look for a while
          if (-w.y > best + 60) { best = -w.y; bestT = t; }
          if (G.mst.falls > deaths + 1 || t - bestT > patience + 7) { deaths = G.mst.falls; comply = 8 + tries; bestT = t + comply; } if (comply > 0) { comply -= dt; return o; }
          const C = G.mst.C, k = w.p ? C.route.indexOf(w.p.k === 'log' ? 'logs' : w.p.k === 'pad' ? 'wheel' : w.p) : -1, n = C.route[k + 1], x = n && n.x0 !== undefined ? (n.x0 + n.x1) / 2 : null;
          if (G.mst.blast || k < 0 || x === null) return Object.assign({}, o, { act: false });
          return { up: true, jump: true, left: x < w.x - 10, right: x > w.x + 10 };
        }
        if (style === 'ahead') {
          if (cx(p) > best + 20) { best = cx(p); bestT = t; }
          if (!p.alive && up1) deaths++; up1 = p.alive;
          if (deaths > 1) { deaths = 0; comply = 7 + tries; }   // (twice in a row: now it looks how to do it)
          if (comply > 0) { comply -= dt; if (comply <= 0) { best = cx(p); bestT = t; } return o; }
          if (t - bestT > patience) comply = tries;
          const wall = p.grounded && Math.abs(p.vx) < 20;
          return { right: true, jump: p.vy < 0 || (wall && Math.floor(t * 4) % 2 === 0) || (p.grounded && p.onMover && p.x + p.w > p.onMover.x + p.onMover.w - 8) || (p.grounded && !window.__noTiles && '. ^'.includes(tile(Math.floor((p.x + p.w + 6) / T), Math.floor((p.y + p.h + 4) / T))) && !p.onMover) };
        }
        next -= dt;
        if (next <= 0) { next = 0.3 + R() * 0.8; const k = R(); wild = style === 'mash' ? (k < 0.33 ? Object.fromEntries(KEYS.map(z => [z, R() < 0.35])) : null) : k < 0.22 ? (style === 'crowd' ? { to: 1 } : { left: true, jump: R() < 0.2 }) : null; }
        if (w && wild && wild.to) return { left: q.x < p.x - 6, right: q.x > p.x + 6, up: q.y < p.y - 20, down: q.y > p.y + 20 };
        if (w && wild && wild.left && style === 'back') return { down: true };
        if (wild && wild.to) return { left: cx(q) < cx(p) - 6, right: cx(q) > cx(p) + 6, jump: q.y < p.y - 20 && Math.floor(t * 3) % 2 === 0 };
        return wild && (keys || style === 'mash') ? wild : o;
      };
      const B = P.CPU.brains[mode], think = B.think;
      B.think = function (s, p, o, dt, info) { return think.call(this, s, p, o, dt, Object.assign({}, info, { partnerCpu: false })); };
      // the computer talks, as it does beside a person
      const say = window.__say || (window.__say = window.cpuSay); window.cpuSay = (...a) => { const on = G.cpuOn; G.cpuOn = [hid !== 0, hid !== 1]; say(...a); G.cpuOn = on; };
      delete G.results[i]; P.loadLevel(i); G.introT = 0; window.__noTiles = ['haytractor', 'pigherd', 'hotdog'].includes(mode);   // (levels whose ground is a curve have no tiles to look at)
      const where = {}; let turns = 0, sum = 0, dir = 0, dirT = -9, ax = 0, ay = 0, still = 0, n = 0; const drops = [{}, {}], up = [true, true], spots = [], away = [{ t: 0 }, { t: 0 }], unseen = [], NAMES = ['Pip', 'Bo'], said = new Set(), steps = Math.round(maxT / DT), C = G.players[1 - hid];
      while (n < steps && G.mode === 'play') {
        for (let k = 0; k < 480 && G.mode === 'play'; k++, n++) {
          P.step(DT); G.clock += DT; if (every && P.updateParticles) P.updateParticles(DT); if (draw && n % Math.round(draw / DT) === 0) P.render(every ? draw : undefined); const now = n * DT, last = P.CPU.last[C.id] || {}, d = last.left ? -1 : last.right ? 1 : 0, b = P.CPU.bubbles[C.id];
          if (b && b.t > 0) said.add(b.text);
          G.players.forEach((p, k) => { if (up[k] && !p.alive) { const x = Math.round(cx(p) / T / 5) * 5; drops[k][x] = (drops[k][x] || 0) + 1; } up[k] = p.alive; });
          { const V = Cam.view(); G.players.forEach((p, k) => { const gone = p.alive && !p.hide && (cx(p) < V.x || cx(p) > V.x + V.w || p.y + p.h < V.y || p.y > V.y + V.h), q = away[k]; if (gone) { if (!q.t) q.from = now; q.t += DT; } else { if (q.x !== undefined && p.alive && q.up && Math.hypot(p.x - q.x, p.y - q.y) > 60) unseen.push(`${NAMES[k]} jumped ${Math.round(Math.hypot(p.x - q.x, p.y - q.y))} px in one step at ${now.toFixed(1)} s, to ${Math.round(cx(p) / T)},${Math.round(p.y / T)}`); if (q.t > 0.8) unseen.push(`${NAMES[k]} out of the picture for ${q.t.toFixed(1)} s from ${q.from.toFixed(0)} s on, at ${Math.round(cx(p) / T)},${Math.round(p.y / T)}`); q.t = 0; } q.x = p.x; q.y = p.y; q.up = p.alive; }); }
          if (d && C.grounded) { if (dir && d !== dir && now - dirT < 0.25) { turns++; const w = Math.round(cx(C) / T) + ',' + Math.round((C.y + C.h) / T); where[w] = (where[w] || 0) + 1; } dir = d; dirT = now; }
          if (n % 60 === 0) sum = (sum * 31 + Math.round(G.players[hid].x * 7 + G.players[hid].y * 3 + (G.mst.c ? G.mst.c.x * 900 : 0))) % 1000000007;
          if (Math.hypot(C.x - ax, C.y - ay) > 26) { if (still > 12) spots.push(`${(now - still).toFixed(0)}-${now.toFixed(0)} s at ${(ax / T).toFixed(1)},${(ay / T).toFixed(1)}, person at ${at().split(' | ')[hid]}`); ax = C.x; ay = C.y; still = 0; } else still += DT;
          if (now >= log[0] && now <= log[1] && n % Math.round(log[2] / DT) === 0) { const st = G.mst; void st; out.push(now.toFixed(2) + ' ' + at() + ' ' + JSON.stringify(eval(expr))); }
        }
        if (every && Math.floor(n * DT / every) > Math.floor((n - 480) * DT / every)) { for (let k = 0; k < 4; k++) P.render(1 / 20); await window.__shoot(`${mode}-${name}-${hid ? 'Bo' : 'Pip'}-s${seed}-${String(Math.round(n * DT)).padStart(4, '0')}`); }
        await new Promise(q => setTimeout(q, 0));
      }
      if (still > 12) spots.push(`from ${(n * DT - still).toFixed(0)} s on at ${(ax / T).toFixed(1)},${(ay / T).toFixed(1)}`);
      P.CPU.filter = null; B.think = think; const res = G.results[i];
      return { time: res ? Math.round(res.time) : 0, falls: G.falls || (G.mst && G.mst.falls) || 0, out, at: at(), spots, drops, jitter: turns / (n * DT / 60), where, sum, unseen, said: [...said] };
    }, { mode, style, hid, seed, maxT, log, expr, draw, every, rest: still });
    console.log(`${mode.padEnd(10)}${style.padEnd(6)} person ${['Pip', 'Bo '][hid]} s${seed} ` + (r.time ? `CLEARED ${r.time} s` : `NOT DONE, at the end ${r.at}`) + `, falls ${r.falls} (person ${JSON.stringify(r.drops[hid]).replace(/"/g, '')}, computer ${JSON.stringify(r.drops[1 - hid]).replace(/"/g, '')}), jitter ${r.jitter.toFixed(1)}` + (errs.length ? '  ERR ' + errs[0].slice(0, 200) : ''));
    runs++; if (r.time && !errs.length) cleared++; ways.add(mode + style + hid + r.sum);
    if (args.includes('--turns')) console.log('   turns: ' + Object.entries(r.where).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => v + ' at ' + k).join(', '));
    for (const l of [...r.spots.map(q => 'stood still ' + q), ...(args.includes('--unseen') ? r.unseen : []), ...r.out]) console.log('   ' + l);
    if (args.includes('--said')) console.log('   says: ' + r.said.join(' / '));
  }
  console.log(`${cleared} of ${runs} runs cleared without an error, ${ways.size} different ones`);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });

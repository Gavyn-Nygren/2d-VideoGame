#!/usr/bin/env node
// World 1 from start to end with a person-like player and the computer partner, as in 1-player mode (Gavyn, Dec 2026: at
// least 10 bug-free runs in a row for each level before a world goes live).
// The person (tools/w1/person.js) is one of five kinds, first as Pip (runs 1 to 5), then as Bo (6 to 10), and so on:
//   good    plays well, with small mistakes                    slow   reads and rests a lot, leaves the keyboard once
//   kid     wanders, hammers on the keys, misses jumps         rush   runs ahead and looks at nobody
//   pushy   wants to stand where the computer stands, hops on it
// Prints for every run: the seconds, the falls of the two, the longest times without getting on (over 20 s; pauses of the
// person don't count) and everything odd: the computer walking against something or trembling, somebody in the ground, errors.
// Usage: node tools/w1/people.js [1-1,1-2,1-3,1-4] [--runs=10] [--seed=1] [--from=1] [--kind=slow] [--human=0|1] [--max=900]
//        [--trace=0.5 [--t0=60 --t1=90] [--show="st.boots"]] [--root=<another copy of the game>] [--v]
//        --look=<dir> plays the real thing instead: over http, through the loading screen and the ready card, with the background
//        painters and the light, a frame every 1/20 s, and a picture every --every=4 seconds in sheets of 12
'use strict';
const path = require('path'),
  fs = require('fs'),
  http = require('http');
const { chromium } = require('playwright');
const opt = (k, d) => {
  const a = process.argv.find(x => x.startsWith('--' + k + '='));
  return a ? a.slice(k.length + 3) : d;
};
const flag = k => process.argv.includes('--' + k);
const root = path.resolve(opt('root', path.resolve(__dirname, '../..'))),
  codes = (process.argv.slice(2).find(a => !a.startsWith('--')) || '1-1,1-2,1-3,1-4').split(','),
  runs = +opt('runs', 10),
  from = +opt('from', 1),
  seed = +opt('seed', 1),
  max = +opt('max', 900),
  trace = +opt('trace', 0),
  t0 = +opt('t0', 0),
  t1 = +opt('t1', 1e9),
  show = opt('show', ''),
  look = opt('look', ''),
  every = +opt('every', 4),
  pace = +opt('pace', 1); // --look: how many times faster than a person's clock
const KINDS = ['good', 'slow', 'kid', 'rush', 'pushy'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

function serve() {
  return new Promise(done => {
    const s = http.createServer((q, r) => {
      const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
      if (!f.startsWith(root)) return r.writeHead(403).end();
      fs.readFile(f, (e, d) => {
        if (e) return r.writeHead(404).end();
        r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }).end(d);
      });
    });
    s.listen(0, () => done(s));
  });
}

(async () => {
  const server = look ? await serve() : null,
    url = look ? `http://localhost:${server.address().port}/index.html` : 'file://' + root + '/index.html',
    browser = await chromium.launch(),
    count = {};
  if (look) fs.mkdirSync(look, { recursive: true });
  const open = async msgs => {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    page.on('pageerror', e => msgs.push('page error: ' + String(e.stack || e).split('\n').slice(0, 3).join(' ').slice(0, 300)));
    page.on('console', m => {
      if (m.type() === 'error' || m.type() === 'warning') msgs.push(m.text().slice(0, 300));
    });
    // a repeatable Math.random for the steps of the game; drawing gets numbers of its own
    await page.addInitScript(() => {
      const gen = s => () => {
        s ^= s << 13;
        s >>>= 0;
        s ^= s >> 17;
        s ^= s << 5;
        s >>>= 0;
        return s / 4294967296;
      };
      let seeded = gen(1);
      const other = gen(12345);
      window.__inStep = false;
      window.__seed = n => (seeded = gen(n >>> 0 || 1));
      Math.random = () => (window.__inStep ? seeded() : other());
    });
    await page.goto(url);
    await page.waitForFunction(() => window.__pipbo && window.__pipbo.G);
    await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'person.js'), 'utf8') });
    return page;
  };

  // quick: only the steps of the game, no pictures
  const quick = (page, o) =>
    page.evaluate(
      async ({ o, max, trace, t0, t1, show }) => {
        const P = window.__pipbo;
        window.requestAnimationFrame = () => 0;
        window.__seed(o.seed * 7919);
        window.__inStep = true;
        G.manual = true;
        CPU.errs.clear();
        CPU.filter = null;
        CPU.skillOf = [null, null];
        G.cpuOn = [o.human !== 0, o.human !== 1];
        delete G.results[o.i];
        P.loadLevel(o.i);
        Person.start(o);
        const lines = [],
          more = show ? new Function('st', 'pip', 'bo', 'return ' + show) : null;
        let tick = 0;
        for (let n = 0; n < max / P.DT && G.mode === 'play'; n++) {
          window.__inStep = true;
          Person.keys(P.DT);
          P.step(P.DT);
          Person.after(P.DT);
          window.__inStep = false;
          if (trace && (tick -= P.DT) <= 0) {
            tick = trace;
            const l = Person.now();
            if (l.t >= t0 && l.t <= t1) lines.push(l.line + (more ? '  ' + JSON.stringify(more(G.mst, G.players[0], G.players[1])) : ''));
          }
          if (n % 6000 === 0) await new Promise(r => setTimeout(r, 0));
        }
        return Object.assign(Person.report(), { lines });
      },
      { o, max: Math.min(max, trace ? t1 : max), trace, t0, t1, show },
    );

  // the real thing: opened from the menu, played by the game's own loop, one frame every 1/20 s
  const real = async (page, o, name) => {
    await page.evaluate(({ o }) => {
      window.__seed(o.seed * 7919);
      G.cpuOn = [o.human !== 0, o.human !== 1];
      CPU.cfg.players = 1;
      CPU.cfg.human = o.human;
      Loading.open(o.i);
    }, { o });
    await page.waitForFunction(() => G.mode === 'ready' && !Loading.on, null, { timeout: 180000 });
    await page.waitForTimeout(o.kind === 'rush' ? 600 : 2500); // (the card with the controls)
    await page.evaluate(({ o }) => {
      const step0 = step;
      Person.start(o);
      cpuTick = (tick => dt => { Person.keys(dt); tick(dt); })(cpuTick); // eslint-disable-line no-global-assign
      step = dt => { // eslint-disable-line no-global-assign
        window.__inStep = true;
        step0(dt);
        window.__inStep = false;
        Person.after(dt);
      };
      window.__frames = [];
      window.requestAnimationFrame = f => window.__frames.push(f);
      readyPress(o.human);
      window.__now = window.__t0 = performance.now();
      window.__real = window.__now;
      window.__shots = [];
      window.__shotAt = 0;
      window.__waits = 0;
    }, { o });
    await page.waitForFunction(() => window.__frames.length > 0, null, { polling: 50 });
    let sheet = 0;
    for (;;) {
      const r = await page.evaluate(
        async ({ every, max, pace }) => {
          const end = performance.now() + 5000;
          let over = 0;
          while (performance.now() < end) {
            window.__now = Math.max(window.__now + 50, 0);
            for (const f of window.__frames.splice(0)) f(window.__now);
            // never faster than the clock on the wall: the painters work beside the game
            while (performance.now() - window.__real < (window.__now - window.__t0) / pace) await new Promise(q => setTimeout(q, 4));
            if (Painters.busy(false)) window.__waits++;
            // (a picture a painter still works on is counted above: the sheets are for looking at finished ones)
            if (G.clock >= window.__shotAt && (!Painters.busy(false) || G.clock > window.__shotAt + 1.5)) {
              window.__shotAt = G.clock + every;
              const c = document.createElement('canvas');
              c.width = 480;
              c.height = 270;
              c.getContext('2d').drawImage(canvas, 0, 0, 480, 270);
              window.__shots.push(c);
            }
            await new Promise(q => setTimeout(q, 0));
            if (G.mode !== 'play' && G.mode !== 'ready' && ++over > 50) break;
          }
          const rep = Person.report(),
            stop = over > 50 || rep.secs > max;
          let pic = null;
          if (window.__shots.length >= 12 || (stop && window.__shots.length)) {
            const c = document.createElement('canvas'),
              list = window.__shots.splice(0, 12);
            c.width = 1920;
            c.height = 270 * Math.ceil(list.length / 4);
            list.forEach((s, i) => c.getContext('2d').drawImage(s, (i % 4) * 480, Math.floor(i / 4) * 270));
            pic = c.toDataURL('image/jpeg', 0.85);
          }
          return { rep, stop, pic, waits: window.__waits, light: !Lumen.dead, painted: Painters.on && !Painters.fails };
        },
        { every, max, pace },
      );
      if (flag('v')) console.log(`   ${r.rep.secs.toFixed(0)} s played, ${r.waits} frames waited for a painter`);
      if (r.pic) fs.writeFileSync(path.join(look, `${name}-${++sheet}.jpg`), Buffer.from(r.pic.split(',')[1], 'base64'));
      if (r.stop) return Object.assign(r.rep, { waits: r.waits, light: r.light, painted: r.painted });
    }
  };

  for (const code of codes) {
    let row = 0;
    count[code] = 0;
    for (let r = from; r < from + runs; r++) {
      const kind = opt('kind', KINDS[(r - 1) % 5]),
        human = +opt('human', Math.floor((r - 1) / 5) % 2),
        msgs = [],
        page = await open(msgs),
        i = await page.evaluate(c => window.__pipbo.LEVELS.findIndex((l, k) => window.__pipbo.levelCode(k) === c), code),
        o = { code, i, seed: seed * 100 + r, kind, human },
        began = Date.now(),
        res = look ? await real(page, o, `${code}-run${r}-${kind}`) : await quick(page, o);
      await page.close();
      const ok = res.done && !res.errs.length && !msgs.length && !res.notes.length && !res.stalls.some(s => s.secs > 45);
      row = ok ? row + 1 : 0;
      count[code] = row;
      console.log(
        `${code} run ${String(r).padStart(2)} ${kind.padEnd(5)} as ${['Pip', 'Bo '][human]} ${res.done ? 'finished' : 'NOT FINISHED (' + res.part + ', ' + res.at.join(' / ') + ')'} in ${res.secs} s, falls ${res.deaths.join('+')}` +
          (res.stalls.length ? `, long: ${res.stalls.map(s => s.secs + ' s ' + s.part + ' (until ' + s.at + ')').join(', ')}` : '') +
          (look ? `, frames with pictures to come ${res.waits}, painters ${res.painted}, light ${res.light}` : '') +
          `  [${Math.round((Date.now() - began) / 1000)} s] ${ok ? 'ok' : 'LOOK'}` +
          (flag('v') ? `\n     parts ${JSON.stringify(res.parts)}\n     says ${[...new Set(res.said)].join(' | ')}` : '') +
          res.notes.map(n => '\n     ' + n).join('') +
          [...res.errs, ...msgs].slice(0, 6).map(n => '\n     ERROR ' + n).join(''),
      );
      if (res.lines && res.lines.length) console.log('  ' + res.lines.join('\n  '));
    }
  }
  console.log('in a row without anything to look at: ' + codes.map(c => `${c}: ${count[c]}`).join(', '));
  await browser.close();
  if (server) server.close();
})().catch(e => {
  console.error(e);
  process.exit(1);
});

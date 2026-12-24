// World 5: the watch over a simulated game. It draws the level twice a second while somebody plays it and notes everything a
// person would call a bug: errors, a picture that is empty or left the pen in a wrong state, a hero that is nowhere or stays off
// the screen, a long time without any progress. The *-people.js tools use it with --watch
// (--watch --fast: without the drawing, for many games).
//   const watch = require('./watch'); await watch.on(page);          once, after the page is loaded
//   const bugs = await watch.take(page);                             after every game: [] or a list of what went wrong
'use strict';
const said = new Map();

// runs in the page: wraps the game's own step
function install({ every, gap }) {
  const P = window.__pipbo, G = P.G, step = P.step, W = window.__watch = { bugs: [], long: 0, longAt: '' };
  const see = document.createElement('canvas'); see.width = 48; see.height = 27; const sc = see.getContext('2d', { willReadFrequently: true });
  const bug = s => { const at = `${s} at ${G.time.toFixed(1)} s`; if (W.bugs.length < 12 && !W.bugs.some(b => b.startsWith(s.slice(0, 30)))) W.bugs.push(at); };
  // how far they are, as one number that grows
  const far = {
    car: st => st.car.s, pizza: st => st.X + (st.lift && st.lift.on ? st.R.lift.y0 - st.lift.y : 0),
    ice: st => st.k * 1e5 + (st.mode === 'ride' ? 5e4 + Math.min(...G.players.map(p => p.x)) / 10 : 0),
    lava: st => st.sec * 1e5 - Math.max(...G.players.map(p => p.y)) + (st.phase === 'ride' ? 9e6 + G.time * 20 : 0),
  };
  // (whoever falls into the lava climbs the same piece again: 15 s more for each time)
  const trips = () => (G.mst && G.mst.resetN) || 0; let bestN = 0;
  let level = null, t = 0, next = 0, best = -1e9, bestT = 0, off = [0, 0];
  P.step = dt => {
    if (G.mst !== level) { level = G.mst; t = next = bestT = bestN = 0; best = -1e9; off = [0, 0]; }
    step(dt); G.clock += dt; t += dt; if (!level) return;
    const mode = G.level.def.mode, d = G.mode === 'play' && far[mode](level);
    if (G.mode === 'play') {
      if (!(d <= 1e12)) bug('no place on the way'); if (d > best + 12) { best = d; bestT = t; bestN = trips(); } else if (t - bestT > W.long) { W.long = t - bestT; W.longAt = `${Math.round(best)}`; if (W.long > gap[mode] + 15 * (trips() - bestN)) bug(`no progress for ${gap[mode]} s`); }
      for (const p of G.players) if (!Number.isFinite(p.x + p.y)) bug(p.name + ' is nowhere');
    }
    if (t < next) return; next = t + every;
    try { P.render(1 / 60); } catch (e) { bug('drawing: ' + (e.stack || e).toString().slice(0, 160)); }
    if (ctx.globalAlpha !== 1 || ctx.globalCompositeOperation !== 'source-over' || (ctx.filter && ctx.filter !== 'none')) bug(`the pen is left in a wrong state (${ctx.globalAlpha}, ${ctx.globalCompositeOperation}, ${ctx.filter})`);
    sc.drawImage(canvas, 0, 0, 48, 27); const px = sc.getImageData(0, 0, 48, 27).data, n = {}; let most = 0;
    for (let i = 0; i < px.length; i += 4) { const k = px[i] >> 3 << 10 | px[i + 1] >> 3 << 5 | px[i + 2] >> 3; most = Math.max(most, n[k] = (n[k] || 0) + 1); }
    if (most > 48 * 27 * 0.9) bug('an empty picture');
    if (G.mode === 'play' && mode !== 'car') G.players.forEach((p, i) => {
      const z = Cam.z || 1, x = (p.x + p.w / 2 - Cam.x) * z, y = (p.y + p.h / 2 - Cam.y) * z;
      off[i] = p.alive && (x < -20 || x > 980 || y < -40 || y > 560) ? off[i] + every : 0; if (off[i] > 3) bug(`${p.name} is off the screen for 3 s`);
    });
  };
}

exports.on = async (page, o = {}) => {
  const list = []; said.set(page, list);
  page.on('pageerror', e => list.push('ERROR ' + e.message.slice(0, 160)));
  page.on('console', m => { if (m.type() === 'error' || /Lighting is off|painter:/i.test(m.text())) list.push('CONSOLE ' + m.text().slice(0, 160)); });
  await page.evaluate(install, { every: process.argv.includes('--fast') ? 1e9 : 0.5, gap: Object.assign({ car: 45, pizza: 45, ice: 150, lava: 60 }, o.gap) });
};
exports.take = async page => {
  const w = await page.evaluate(() => { const q = window.__watch, r = { bugs: q.bugs, long: q.long, at: q.longAt, cpu: [...window.__pipbo.CPU.errs] }; q.bugs = []; q.long = 0; return r; });
  const bugs = [...w.bugs, ...said.get(page).splice(0), ...w.cpu.map(e => 'COMPUTER ' + e)]; bugs.long = `longest without progress ${Math.round(w.long)} s`; return bugs;
};

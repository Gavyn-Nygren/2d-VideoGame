// World 30: do the pop-up words ("Bump!", "+3 s") keep still and keep off the speech bubbles, hints and badges?
//   node tools/w30/pops.js <era> [kind] [--as=pip] [--seeds=1]      (the arguments of people.js; one person, one seed a time)
// people.js looks at a picture every now and then, and a word that darts up and down for half a second never shows there. This plays
// the same game, but draws every single picture (60 a second) while a word or the Thief's bubble is up. It says which word lay over
// a box in more than 5 pictures, which bubble of the Thief wandered more than 150 px, what changed sides over a hero's head, and in
// all how far the words were moved aside (some 40 to 70 px for each word is good; 200 px was a word that jumped to and fro).
const { spawnSync } = require('child_process'), path = require('path');
const look = (S, M) => {
  const P = window.__pipbo, G = P.G, W0 = window.__pops = window.__pops || { k: 0, n: 0, way: 0, far: 0, flips: 0, heads: {} };
  if (++W0.k % 2 || G.introT > 0 || !S.pops || !S.pops.length && !S.say) return;
  P.render(1 / 60);
  const say = s => console.log('T ' + M.t.toFixed(2) + ' ' + s), z = tthBig() ? 1.4 : 1, cz = Cam.on ? Cam.z : 1, V = Cam.view(), T = S.taken || [];
  for (const q of S.pops) {
    if (q.off == null) continue;
    if (q.last != null) q.way = (q.way || 0) + Math.abs(q.off - q.last);
    q.last = q.off;
    if (q.t > 0.95 && !q.told) {
      q.told = true; W0.n++; W0.way += q.way || 0; if (q.way > 80) W0.far++;
      if (q.over > 5) say('"' + q.text + '" lay over a box in ' + q.over + ' pictures');
    }
    if (q.t < 0.03 || q.t > 0.95) continue;
    const m = Math.min(V.w / 2, q.w * z * 0.6 + 10), x = clamp(q.x, S.cam.x + V.x + m, S.cam.x + V.x + V.w - m), y = Math.max(q.y - q.t / 1.1 * 30, S.cam.y + V.y + q.size * z * 0.6 + 4);
    const w = q.w * z * cz, h = q.size * z * 0.8 * cz, x0 = Cam.sx(x - S.cam.x) - w / 2, y0 = Cam.sy(y - S.cam.y) + q.off - h / 2;
    if (T.some(r => Math.min(x0 + w, r[0] + r[2]) - Math.max(x0, r[0]) > 6 && Math.min(y0 + h, r[1] + r[3]) - Math.max(y0, r[1]) > 3)) q.over = (q.over || 0) + 1;
  }
  const heads = {};
  for (const r of T) if (r[4]) {
    const under = r[1] > Cam.sy(G.players[+r[4].slice(-1)].y);
    if (W0.heads[r[4]] != null && W0.heads[r[4]] !== under) W0.flips++;
    heads[r[4]] = under;
  }
  W0.heads = heads;
  const s = S.say;
  if (s && s.dy != null) { if (s.last != null) s.way = (s.way || 0) + Math.abs(s.dy - s.last); s.last = s.dy; if (s.way > 150 && !s.told) { s.told = true; say('the Thief\'s bubble wanders: ' + s.text); } }
  if (W0.k - (W0.at || 0) > 2400) { W0.at = W0.k; say(`so far ${W0.n} words, moved ${Math.round(W0.way / Math.max(1, W0.n))} px each, ${W0.far} of them more than 80 px; changed sides over a head: ${W0.flips}`); }
};
const args = process.argv.slice(2); if (!args.some(a => a.startsWith('--as'))) args.push('--as=pip');
process.exit(spawnSync('node', [path.join(__dirname, 'people.js'), ...args], { stdio: 'inherit', env: Object.assign({}, process.env, { TRACE: String(look) }) }).status);

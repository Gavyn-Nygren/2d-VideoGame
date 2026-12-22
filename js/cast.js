/* Pip & Bo - Cast: Pip and Bo stand big beside the cards (ready, pause, results, world complete), in the level's outfit
   (Dec 2026). On the ready card each of them hops when their player is ready, on pause they wait and doze off, and at the
   end they jump for joy: both after a team level, the winner after a match, while the other one claps.

   showOverlay(html, true) (js/ui.js) adds the two canvases; the previews' loop (js/previews/preview-core.js) draws them.
   Only where there is room beside the card (css/style.css .side-hero).

   A world whose levels paint their own costumes (no js/outfits.js look) draws them here too: WORLDS[w].cast(id, o), with ctx
   at the hero's feet in game px. o: what v.hero gets (face, sq, rot, pose, mood, hands, air, vy) and state (see below). */
'use strict';

const CAST_W = 230, CAST_H = 330;
const Cast = {
  html: () => [0, 1].map(id => `<canvas class="side-hero ${id ? 'r' : 'l'}" data-pv="cast:${id}" aria-hidden="true"></canvas>`).join(''),
  // what they are doing now: 'wait' 'go' 'rest' 'win' 'clap' 'sad'
  state(id) {
    if (G.mode === 'ready') return Ready.ok[id] || isCpuPlayer(id) ? 'go' : 'wait';
    if (G.mode === 'paused') return 'rest';
    const r = G.mode === 'result' && G.results[G.levelIndex]; if (!r) return 'win';
    if (r.pong) return r.pong.won ? 'win' : 'sad';
    if (r.kind === 'versus') return r.winner < 0 ? 'wait' : r.winner === id ? 'win' : 'clap';
    return 'win';
  },
  gold() { const r = G.mode === 'result' && G.results[G.levelIndex]; return !r || r.kind === 'versus' || !!(r.medal && r.medal.tier === 3); },
  draw(p, t) {
    const v = p.v, id = p.n, st = this.state(id), c = v.ctx, f = id ? -1 : 1, floor = v.H - 26, x = v.W / 2;
    v.level = LEVELS[G.levelIndex] || null; v.setWorld(v.level ? v.level.world : 0); v.t = t;
    if (p.st !== st) { p.st = st; p.t1 = t; } const u = t - p.t1;
    // a pool of light in their own colour
    const col = id ? '#639cff' : '#ff7f48', g = c.createRadialGradient(x, floor - 70, 10, x, floor - 70, 120); g.addColorStop(0, rgbaOf(col, 0.34)); g.addColorStop(1, rgbaOf(col, 0)); c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
    c.save(); c.translate(x, floor + 3); c.scale(1, 0.17); const q = c.createRadialGradient(0, 0, 8, 0, 0, 92); q.addColorStop(0, 'rgba(255,240,205,0.5)'); q.addColorStop(0.7, 'rgba(255,225,170,0.2)'); q.addColorStop(1, 'rgba(255,225,170,0)'); c.fillStyle = q; v.circle(0, 0, 92); c.fill(); c.restore();
    // hop(per, hgt): off the ground for 60% of the time, a squash before and after
    const hop = (per, hgt, off = 0) => { const k = v.phase(u + off, per); return k < 0.6 ? { y: v.hop(k / 0.6, hgt), sq: k < 0.08 ? 0.3 : -0.12 } : { y: 0, sq: Math.max(0, 1 - Math.abs(k - 0.68) / 0.09) * 0.55 }; };
    const o = { outfit: 'now', s: 5.2, face: f, vx: 0, air: false, mood: '' }; let y = 0;
    if (st === 'go') { const h = u < 1.5 ? hop(0.75, 62) : { y: 0, sq: 0 }; y = h.y; o.sq = h.sq; o.air = y < -3; o.vy = v.phase(u, 0.75) < 0.3 ? -240 : 240; o.mood = 'happy'; if (!o.air) o.pose = u < 1.5 ? 'cheer' : ''; if (u >= 1.5) o.gaze = [f * 0.9, 0]; }
    else if (st === 'win') { const h = hop(1.15, this.gold() ? 92 : 62, id * 0.4); y = h.y; o.sq = h.sq; o.mood = 'happy'; o.pose = 'cheer'; o.rot = y < 0 && this.gold() && Math.floor((u + id * 0.4) / 1.15) % 3 === 2 ? f * Math.PI * 2 * v.ease.inOut(v.phase(u + id * 0.4, 1.15) / 0.6) : 0; o.shadow = y > -3; }
    else if (st === 'clap') { const k = Math.abs(Math.sin(t * 9)); o.mood = 'happy'; o.hands = [[f * 13 - k * 4 * f, -13 - k], [f * 13 + 2 * f + k * 3 * f, -12 - k]]; o.sq = Math.sin(t * 9) * 0.03; }
    else if (st === 'sad') { o.mood = 'sad'; o.pose = 'crouch'; o.gaze = [f * 0.4, 0.9]; }
    else if (st === 'rest') { const doze = u > 7; o.mood = doze ? 'sleepy' : ''; o.sq = doze ? 0.06 + Math.sin(t * 1.7) * 0.05 : 0; o.gaze = doze ? [0, 1] : [Math.sin(t * 0.8 + id) * 0.9, Math.sin(t * 0.5) * 0.4]; if (doze) for (let i = 0; i < 3; i++) { const k = v.phase(t, 2.7, i * 0.9 + id * 0.5); c.save(); c.globalAlpha = Math.sin(k * Math.PI) * 0.9; v.label('z', x + f * (34 + k * 34 + Math.sin(k * 7) * 5), floor - 165 - k * 74, 15 + k * 17, '#dfe9ff'); c.restore(); } }
    else { // waiting: look at the card, at the friend, a wave to the player now and then
      const k = v.phase(t, 6, id * 2.6); o.gaze = k < 0.4 ? [f, 0] : k < 0.6 ? [f * 0.4, 0.5] : [0, 0]; if (k > 0.62 && k < 0.86) { o.mood = 'happy'; const w = Math.sin(t * 13) * 3; o.hands = id ? [[-15 - w * 0.6, -25 + Math.abs(w) * 0.3], null] : [null, [15 + w * 0.6, -25 + Math.abs(w) * 0.3]]; }
    }
    const own = v.level && !outfitNow() && WORLDS[v.level.world].cast;
    if (own) { o.state = st; c.save(); c.translate(x, floor + y); c.scale(o.s * 0.9, o.s * 0.9); if (o.rot) { c.translate(0, -PH / 2); c.rotate(o.rot); c.translate(0, PH / 2); o.rot = 0; } v.game(() => own(id, o)); c.restore(); }
    else v.hero(id, x, floor + y, o);
    if (st === 'win') { const k = v.phase(u, 2.3, id * 0.7); if (k > 0.05) v.game(() => { c.save(); c.translate(x, floor - 205); c.scale(2.3, 2.3); v.confetti(0, 0, k * 1.05, this.gold() ? 20 : 9); c.restore(); }); }
    if (st === 'go' && u < 0.6) v.sparkle(x + f * 56, floor - 170, u / 0.6);
  },
};

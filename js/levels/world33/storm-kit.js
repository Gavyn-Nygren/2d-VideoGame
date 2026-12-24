/* Pip & Bo - World 33 Storm Chasers: what the four levels share.
   STORMCHASE.defs.<mode>   the level definitions (each at the bottom of its own level file; world.js puts them in order)
   STORMCHASE.heads()       counts a hero on the other one's head as on the lift (call it before the lifts move)
   STORMCHASE.bubble(p)     where the computer's speech bubble goes: never across the person's button tag
   STORMCHASE.quiet(id)     true for the computer's half of a one-player game (no prompts over that hero)
   the storm* sounds (Sfx.play('stormThunder') ...) and two outfit parts: w33rope, w33mitts.
   In every level the weather is the villain: it chases, rises or blinds, and never stops. Nobody gets hurt on screen: a
   failure is a rescue, a spin-out or a checkpoint. The pictures: alley-art.js, alley-places.js (ALLEY), flood-art.js (FLOOD),
   blizzard-art.js (BLIZ), twister-art.js, twister-places.js (TAG), funnel.js (FUNNEL). */
'use strict';

const STORMCHASE = {
  defs: {}, quiet: id => SHRUNK.quiet(id),
  // whoever stands on the other one's head rides along: a lift that waits for both counts them too
  heads() { for (const p of G.players) if (p.alive && p.onPartner && !p.onMover && !p.tileGround) for (const m of Movers.list) if (m.on[1 - p.id]) m.on[p.id] = true; },
  // where the computer's speech bubble goes (bubblePos of the brains): over its head, but above the button tag of a person who
  // stands beside it, never across it. Under its feet where there is no room above. (After CAVE.bubble of World 39.)
  rise: [0, 0], said: null,
  bubble(p) {
    const b = CPU.bubbles[p.id], V = Cam.view(), z = W / V.w, big = hudBig(), h = big ? 30 : 22, x = p.x + p.w / 2, y0 = Cam.sy(p.y); ctx.save(); ctx.font = `700 ${big ? 19 : 13}px "Atkinson Hyperlegible", sans-serif`; const w = (ctx.measureText(b ? b.text : '').width + (big ? 22 : 16)) * z; ctx.restore();
    const X = clamp(Cam.sx(x), w / 2 + 4 * z, W - w / 2 - 4 * z), hit = u => HUD.tags.find(t => t.id !== p.id && Math.abs(t.x - X) < (t.w + w) / 2 + 4 && t.y1 + 11 > y0 - u - (22 + h) * z && t.y0 < y0 - u - 15 * z);
    let up = 0; for (let i = 0; i < 3; i++) { const t = hit(up); if (t) up = y0 - 15 * z - t.y0; } let r = this.rise[p.id] - 2.5; if (r < up || !b || b.up < 0.05 || hit(r)) r = up;   // (it comes down again softly)
    this.rise[p.id] = r; const top = y0 - r - (22 + h) * z, und = top < 6; this.said = { id: p.id, x0: X - w / 2, x1: X + w / 2, y0: und ? y0 + (p.h + 12) * z : top, y1: und ? y0 + (p.h + 12 + h) * z : top + h * z, at: G.clock };
    return und ? { x, y: p.y, under: true } : { x, y: p.y - r / z };
  },
};

Sfx.extra.stormPop = function (p) { p = p || 1; this.tone(880 * p, 0.05, 'triangle', 0.035, 1320 * p); this.tone(1320 * p, 0.08, 'sine', 0.025, null, 0.04); };
Sfx.extra.stormHelp = function () { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.05, null, i * 0.07)); };
Sfx.extra.stormCheer = function () { [392, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'square', 0.03, null, i * 0.08)); };
Sfx.extra.stormThunder = function () { this.tone(70, 0.9, 'sawtooth', 0.04, 40); this.tone(110, 0.5, 'square', 0.02, 50, 0.05); this.tone(55, 1.2, 'sine', 0.06, 35, 0.15); };
Sfx.extra.stormWind = function (p) { p = clamp(p || 0.5, 0.1, 1.5); this.tone(180 + 200 * p, 0.5, 'sawtooth', 0.006 + 0.01 * p, 260 + 300 * p); };
Sfx.extra.stormSiren = function () { [0, 0.45].forEach(d => { this.tone(520, 0.4, 'square', 0.025, 880, d); }); };
Sfx.extra.stormThud = function () { this.tone(110, 0.14, 'sine', 0.07, 55); this.tone(240, 0.05, 'triangle', 0.02, 160, 0.01); };
Sfx.extra.stormWhoosh = function (p) { p = p || 1; this.tone(260 * p, 0.18, 'sawtooth', 0.016, 1000 * p); };
Sfx.extra.stormBoing = function (p) { p = p || 1; this.tone(150 * p, 0.3, 'sine', 0.06, 480 * p); };
Sfx.extra.stormMoo = function () { this.tone(150, 0.55, 'sawtooth', 0.03, 120); this.tone(160, 0.45, 'triangle', 0.03, 110, 0.05); };
Sfx.extra.stormSplash = function () { this.tone(500, 0.2, 'sawtooth', 0.015, 120); this.tone(300, 0.25, 'triangle', 0.02, 90, 0.04); };
Sfx.extra.stormCrack = function () { this.tone(1800, 0.04, 'square', 0.02, 900); this.tone(600, 0.1, 'triangle', 0.02, 200, 0.03); };

// a coil of rope over the shoulder and warm mitts (33-2 and 33-3)
defineOutfitPart('w33rope', { draw(c, o) { const g = c.g; g.save(); ofBodyClip(g); g.lineWidth = 2.6; g.strokeStyle = '#5b3a24'; g.beginPath(); g.moveTo(-12, -13); g.quadraticCurveTo(0, -4, 12, -3); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = o.col || '#ffd873'; g.setLineDash([2.2, 1]); g.stroke(); g.setLineDash([]); g.restore(); ofCircle(g, -c.face * 9, -5, 3.6); g.lineWidth = 2.2; g.strokeStyle = '#5b3a24'; g.stroke(); g.lineWidth = 1.3; g.strokeStyle = o.col || '#ffd873'; g.stroke(); } });
defineOutfitPart('w33mitts', { layer: 'body', draw(c, o, k) { const g = c.g; g.save(); ofBodyClip(g); g.fillStyle = k(o.col, c); g.fillRect(-12, -4.4, 24, 5); g.fillStyle = 'rgba(255,255,255,0.85)'; for (let x = -11; x < 12; x += 3) { ofCircle(g, x, -4.6, 1.7); g.fill(); } g.restore(); } });

/* Pip & Bo - Level previews for World 36 Movie Studio. Helpers are prefixed pw36. Each level's preview sits between
   its own BEGIN/END lines. */
'use strict';

// shared: the backlot sky, a clapperboard, Director Bellow, and each level's outfit (small: helmet, cap, suit, cape)
const pw36TAU = Math.PI * 2;
const pw36Sky = (v, o = {}) => {
  const c = v.ctx, g = c.createLinearGradient(0, 0, 0, v.H);
  if (o.night) { g.addColorStop(0, '#141838'); g.addColorStop(1, '#3a3a6a'); }
  else if (o.dusk) { g.addColorStop(0, '#ff9a6a'); g.addColorStop(1, '#ffd8a8'); }
  else { g.addColorStop(0, '#7ab8ff'); g.addColorStop(1, '#d8eeff'); }
  c.fillStyle = g; c.fillRect(0, 0, v.W, v.H);
  if (o.night) { for (let k = 0; k < 24; k++) { c.fillStyle = 'rgba(255,255,240,' + (0.3 + 0.4 * Math.abs(Math.sin(v.t + k))) + ')'; c.fillRect(v.rand(k) * v.W, v.rand(k + 30) * 70, 1.2, 1.2); } }
  else if (!o.plain) { // a soft cloud or two
    for (let k = 0; k < 2; k++) { const cx = ((k * 180 + 60 - v.t * 3) % 400 + 400) % 400 - 40, cy = 18 + k * 14;
      c.fillStyle = o.dusk ? 'rgba(255,236,210,0.7)' : 'rgba(255,255,255,0.8)'; v.circle(cx, cy, 7); c.fill(); v.circle(cx + 9, cy - 3, 9); c.fill(); v.circle(cx + 19, cy, 7); c.fill(); c.fillRect(cx, cy, 19, 5); }
  }
};
// the soundstages far behind (big numbered sheds with a lit side, ribs, a door and a roof lamp)
const pw36Stages = (v, base, scroll) => {
  const c = v.ctx;
  for (let k = -1; k < 6; k++) {
    const x = k * 70 - (scroll * 0.2) % 70;
    c.fillStyle = '#c8c0b0'; c.fillRect(x, base - 46, 62, 46);
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x, base - 46, 3, 46);
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + 56, base - 46, 6, 46);
    c.fillStyle = 'rgba(120,100,80,0.18)'; for (let r = 10; r < 62; r += 10) c.fillRect(x + r, base - 46, 1, 46);
    c.fillStyle = '#8a7a6a'; c.fillRect(x + 8, base - 16, 14, 16); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(x + 8, base - 16, 14, 2);
    c.fillStyle = '#a89a8a'; c.beginPath(); c.moveTo(x - 2, base - 46); c.quadraticCurveTo(x + 31, base - 62, x + 64, base - 46); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.moveTo(x - 2, base - 46); c.quadraticCurveTo(x + 31, base - 62, x + 64, base - 46); c.quadraticCurveTo(x + 31, base - 58, x - 2, base - 46); c.fill();
    c.fillStyle = '#f6efdf'; v.circle(x + 31, base - 30, 7); c.fill(); c.strokeStyle = '#8a7a6a'; c.lineWidth = 1; c.stroke();
    v.text(String(3 + ((k + Math.floor(scroll * 0.2 / 70)) % 9 + 9) % 9), x + 31, base - 29.5, 9, '#7a6a5a', 'center');
    c.fillStyle = '#ffe9a8'; c.fillRect(x + 28, base - 18, 6, 2);
  }
};
const pw36Clapper = (v, x, y, s, open) => {
  const c = v.ctx;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#2a2a34'; c.fillRect(-14, -6, 28, 18);
  c.fillStyle = '#ffffff'; c.fillRect(-12, -2, 24, 2); c.fillRect(-12, 4, 24, 2);
  c.save(); c.translate(-14, -6); c.rotate(-open * 0.5);
  c.fillStyle = '#2a2a34'; c.fillRect(0, -6, 28, 6);
  c.fillStyle = '#ffffff'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(3 + k * 7, -6); c.lineTo(7 + k * 7, -6); c.lineTo(4 + k * 7, 0); c.lineTo(0 + k * 7, 0); c.fill(); }
  c.restore(); c.restore();
};
const pw36Bellow = (v, x, y, s, shout) => {
  const c = v.ctx;
  c.fillStyle = '#e8c0a0'; v.circle(x, y - 10 * s, 8 * s); c.fill();
  c.fillStyle = '#3a3a5a'; c.beginPath(); c.ellipse(x, y - 4 * s, 9 * s, 7 * s, 0, 0, pw36TAU); c.fill();
  c.fillStyle = '#c8323a'; c.beginPath(); c.ellipse(x - 1 * s, y - 17 * s, 9 * s, 3 * s, -0.2, 0, pw36TAU); c.fill();
  c.fillStyle = '#ffd23a'; c.beginPath(); c.moveTo(x + 6 * s, y - 11 * s); c.lineTo(x + 18 * s, y - 17 * s); c.lineTo(x + 18 * s, y - 3 * s); c.closePath(); c.fill();
  if (shout) v.label(shout, x - 22 * s, y - 24 * s, 9, '#ffffff');
};
// Pip or Bo in the level's outfit: 'stunt' (helmet + goggles), 'crew' (peaked cap), 'agent' (sunglasses + tie), 'show' (cape + visor)
const pw36Hero = (v, id, x, y, look, o = {}) => {
  const c = v.ctx, s = o.s || 0.6, face = o.face || 1, rot = o.rot || 0;
  if (look === 'show') {
    c.save(); c.translate(x, y - 13 * s); c.rotate(rot);
    c.fillStyle = id === 0 ? '#7a1a8a' : '#1a7a6a';
    c.beginPath(); c.moveTo(-6 * s, -10 * s); c.lineTo(6 * s, -10 * s); c.lineTo(-face * 20 * s, 10 * s + Math.sin(v.t * 9) * 2); c.closePath(); c.fill();
    c.restore();
  }
  v.hero(id, x, y, o);
  c.save(); c.translate(x, y - 13 * s); c.rotate(rot);
  const top = -15 * s;
  if (look === 'stunt' || look === 'show') {
    c.fillStyle = id === 0 ? '#d8dce4' : '#ffd23a'; c.beginPath(); c.arc(0, top + 6 * s, 12 * s, Math.PI, pw36TAU); c.fill();
    c.fillStyle = id === 0 ? '#e8322a' : '#2a6ae8'; c.fillRect(-1.5 * s, top - 6 * s, 3 * s, 12 * s);
    if (look === 'stunt') { c.fillStyle = id === 0 ? '#ffd68c' : '#9fd8ff'; v.circle(-4 * s + face * 2 * s, top + 2 * s, 2.5 * s); c.fill(); v.circle(4 * s + face * 2 * s, top + 2 * s, 2.5 * s); c.fill(); }
    else { c.fillStyle = id === 0 ? 'rgba(255,200,120,0.35)' : 'rgba(150,230,255,0.35)'; c.fillRect(-9 * s, top + 4 * s, 18 * s, 5 * s); }
  } else if (look === 'crew') {
    c.fillStyle = id === 0 ? '#5a1a1a' : '#1a2a5a'; c.beginPath(); c.arc(0, top + 6 * s, 11 * s, Math.PI, pw36TAU); c.fill();
    c.fillRect(face > 0 ? 0 : -16 * s, top + 4 * s, 16 * s, 3 * s);
    c.fillStyle = '#ffd23a'; c.fillRect(-2 * s, top - 2 * s, 4 * s, 3 * s);
  }
  // Pip's sprout and Bo's ears poke out through the helmet or cap
  if (look !== 'agent') {
    if (id === 0) { c.strokeStyle = '#3f8f5c'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(0, top - 5 * s); c.lineTo(1 * s, top - 10 * s); c.stroke(); c.fillStyle = '#5cc27f'; c.beginPath(); c.ellipse(4 * s, top - 12 * s, 5 * s, 2.5 * s, -0.5, 0, pw36TAU); c.fill(); }
    else if (look !== 'crew') { c.fillStyle = '#5b95ff'; c.strokeStyle = '#2f5fc4'; c.lineWidth = 1.2 * s; v.circle(-10 * s, top - 1 * s, 4 * s); c.fill(); c.stroke(); v.circle(10 * s, top - 1 * s, 4 * s); c.fill(); c.stroke(); }
  }
  if (look === 'agent') {
    c.fillStyle = '#0a0a10'; c.fillRect(-9 * s + face * s, top + 8 * s, 18 * s, 4 * s);
    c.fillStyle = id === 0 ? '#e8322a' : '#2a6ae8'; c.fillRect(-1.5 * s, top + 22 * s, 3 * s, 6 * s);
  }
  c.restore();
};
const pw36Prop = (v, x, y) => { const c = v.ctx; c.fillStyle = '#ffd23a'; c.fillRect(x - 9, y - 4, 18, 8); v.text('PROP', x, y + 0.5, 5, '#2a2a34', 'center'); };
const pw36Real = (v, x, y, w) => { const c = v.ctx; for (let k = 0; k < w; k += 6) { c.fillStyle = (k / 6) % 2 ? '#ffffff' : '#e8322a'; c.fillRect(x + k, y, 6, 4); } };

// ----- BEGIN 36-1 Car Chase, Take One -----
// The car speeds through a painted city. A paper flat of a DESERT scene swings up ahead: Bo claps (the clapper snaps)
// and the backdrop rolls to desert, the flat turns to paper and the car bursts through it in a shower of scraps.
{
  definePreview('Car Chase, Take One', {
    blurb: 'Film a car chase! One drives and hops, the other dials the scene and claps so the paper flats match it.',
    loop: 6, still: 3.3,
    draw(v, t) {
      const c = v.ctx, scroll = t * 120, desert = t > 2.2 && t < 5.4, roll = v.seg(t, 2.0, 2.4);
      pw36Sky(v, { dusk: desert });
      // the painted backdrop: city, then desert (it rolls down like a blind)
      c.fillStyle = '#6a7a9a'; for (let k = -1; k < 8; k++) { const x = k * 48 - (scroll * 0.4) % 48; c.fillRect(x, 60 - v.rand(k + Math.floor(scroll * 0.4 / 48)) * 30, 40, 70); }
      if (roll > 0 && t < 5.4) { c.fillStyle = '#e8b878'; c.fillRect(0, 0, v.W, 130 * (desert ? 1 : roll)); c.fillStyle = 'rgba(255,240,200,0.5)'; v.circle(250, 34, 14); c.fill(); c.fillStyle = '#fff4d0'; v.circle(250, 34, 8); c.fill();
        c.fillStyle = '#d8a060'; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(k * 80 - 50, 130); c.lineTo(k * 80 - 10, 104); c.lineTo(k * 80 + 30, 130); c.fill(); }
        c.fillStyle = '#c88a4a'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(k * 90 - 20, 130); c.lineTo(k * 90 + 30, 90); c.lineTo(k * 90 + 80, 130); c.fill(); }
        c.fillStyle = '#a86a36'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(k * 90 + 30, 90); c.lineTo(k * 90 + 80, 130); c.lineTo(k * 90 + 40, 130); c.fill(); } }
      // the road
      c.fillStyle = '#3a3a44'; c.fillRect(0, 130, v.W, 50);
      c.fillStyle = '#8a8a96'; c.fillRect(0, 130, v.W, 3); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 133, v.W, 2); c.fillRect(0, 172, v.W, 8);
      c.fillStyle = 'rgba(255,255,255,0.06)'; for (let k = 0; k < 14; k++) c.fillRect(((k * 41 - scroll) % 340 + 340) % 340 - 10, 140 + v.rand(k + 5) * 28, 6, 1);
      c.fillStyle = '#ffd23a'; for (let k = 0; k < 8; k++) c.fillRect(k * 50 - (scroll % 50), 154, 24, 3);
      // the flat: a desert scene on paper, swings up 1.2, burst at 3.2
      const fx = 260 - v.seg(t, 1.2, 3.2) * 150, up = v.ease.out(v.seg(t, 1.2, 1.6)), burst = t > 3.2;
      if (!burst && t > 1.2) {
        c.save(); c.translate(fx, 150); c.rotate((1 - up) * -1.4);
        c.fillStyle = '#e8b878'; c.fillRect(-2, -54, 30, 54); c.fillStyle = '#c88a4a'; c.beginPath(); c.moveTo(-2, 0); c.lineTo(13, -24); c.lineTo(28, 0); c.fill();
        pw36Prop(v, 13, -46);
        c.restore();
      }
      if (burst && t < 4.4) for (let k = 0; k < 10; k++) { const u = v.seg(t, 3.2, 4.4); c.fillStyle = k % 2 ? '#f6eedc' : '#e8b878'; c.fillRect(110 + k * 7 - u * 30, 120 - v.rand(k) * 40 + u * 50, 5, 4); }
      // the car (stunt car, red stripe) with Pip driving
      const cy = 150 + Math.sin(t * 20) * 0.6;
      c.fillStyle = '#2a6ae8'; v.rr(70, cy - 16, 56, 16, 5); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(70, cy - 10, 56, 3);
      c.fillStyle = '#9fd8ff'; c.fillRect(92, cy - 26, 20, 10);
      c.fillStyle = '#2a2a34'; v.circle(82, cy, 7); c.fill(); v.circle(116, cy, 7); c.fill();
      pw36Hero(v, 0, 98, cy - 12, 'stunt', { s: 0.42, face: 1, mood: burst && t < 4 ? 'joy' : 'grit' });
      // Bo on the camera truck behind, with the clapper
      c.fillStyle = '#5a5a6a'; c.fillRect(6, cy - 8, 44, 10);
      pw36Hero(v, 1, 30, cy - 8, 'stunt', { s: 0.42, face: 1, mood: t > 2 && t < 2.6 ? 'wow' : 'happy' });
      pw36Clapper(v, 44, cy - 30, 0.6, t > 1.7 && t < 2.0 ? 1 : 0);
      if (t > 1.6 && t < 2.6) v.label('CLAP! Desert!', 40, cy - 46, 9, '#ffe7a8');
      pw36Bellow(v, 290, 128, 0.7, t > 0.4 && t < 1.4 ? 'ACTION!' : null);
    },
  });
}
// ----- END 36-1 Car Chase, Take One -----

// ----- BEGIN 36-2 Backlot Tram Runaway -----
// The tour tram rolls through a western set. Bo hauls the brake on the front car (sparks), while Pip, ahead on foot,
// pushes a foam cactus off the rails just in time and jumps back aboard as the front car arrives.
{
  definePreview('Backlot Tram Runaway', {
    blurb: 'The studio tram has no brakes! One brakes in short pulls; the other runs ahead and clears the props off the line.',
    loop: 6, still: 2.6,
    draw(v, t) {
      const c = v.ctx, scroll = t * 40;
      pw36Sky(v);
      pw36Stages(v, 110, scroll);
      // saloon fronts
      for (let k = -1; k < 5; k++) { const x = k * 90 - (scroll * 0.6) % 90; c.fillStyle = ['#c8844a', '#a8643a'][((k % 2) + 2) % 2]; c.fillRect(x, 66, 76, 66); c.fillStyle = '#5a3418'; c.fillRect(x + 28, 104, 20, 28); }
      // rails
      c.fillStyle = '#7a6a5a'; c.fillRect(0, 150, v.W, 30);
      c.fillStyle = '#5a4a3a'; for (let k = 0; k < 14; k++) c.fillRect(k * 26 - (scroll % 26), 148, 14, 5);
      c.fillStyle = '#c8ccd6'; c.fillRect(0, 146, v.W, 3);
      // the tram: front at x tx
      const tx = 150 + v.seg(t, 0, 4.4) * 60, brake = t > 0.6 && t < 2.6;
      for (let k = 0; k < 3; k++) {
        const x0 = tx - 52 - k * 56;
        c.fillStyle = '#e8d8b8'; c.fillRect(x0, 124, 50, 20);
        c.fillStyle = k % 2 ? '#e8322a' : '#ffffff'; for (let q = 0; q < 5; q++) { c.fillStyle = q % 2 ? '#e8322a' : '#ffffff'; c.fillRect(x0 + q * 10, 106, 10, 6); }
        c.fillStyle = '#5a5a6a'; c.fillRect(x0 + 2, 112, 3, 12); c.fillRect(x0 + 45, 112, 3, 12);
        c.fillStyle = '#2a2a34'; v.circle(x0 + 10, 146, 4); c.fill(); v.circle(x0 + 40, 146, 4); c.fill();
      }
      if (brake) for (let k = 0; k < 4; k++) v.sparkle(tx - 40 + v.rand(k + Math.floor(t * 10)) * 20, 146, k);
      pw36Hero(v, 1, tx - 20, 124, 'crew', { s: 0.42, face: 1, mood: brake ? 'grit' : 'happy' });
      if (brake) v.label('BRAKE!', tx - 20, 92, 9, '#ffe7a8');
      // the cactus on the line, pushed off 1.6-2.4
      const push = v.seg(t, 1.6, 2.4), cxp = 262, off = v.ease.in(push) * 40;
      if (t < 3.4) {
        c.save(); c.translate(cxp + off * 0.3, 146 + off); c.rotate(push * 1.2);
        c.fillStyle = '#5fb84a'; v.rr(-6, -36, 12, 36, 5); c.fill(); v.rr(-16, -26, 8, 14, 4); c.fill(); v.rr(8, -22, 8, 12, 4); c.fill();
        pw36Prop(v, 0, -42);
        c.restore();
      }
      // Pip: pushing 1.0-2.4, then jumps aboard at 3.6
      const board = v.seg(t, 3.4, 3.9);
      const px = t < 2.4 ? 244 : t < 3.4 ? 244 : v.lerp(244, tx - 34, board), py = t < 3.4 ? 146 : 146 - 22 * board + v.hop(board, 18);
      pw36Hero(v, 0, t > 3.9 ? tx - 34 : px, t > 3.9 ? 124 : py, 'crew', { s: 0.42, face: 1, mood: push > 0 && push < 1 ? 'grit' : 'joy' });
      if (push > 0 && push < 1) v.label('PUSH!', 244, 100, 9, '#d9ffd0');
    },
  });
}
// ----- END 36-2 Backlot Tram Runaway -----

// ----- BEGIN 36-3 Stunt Double Fall -----
// Pip and Bo, in agent suits and sunglasses, fall hand in hand past a building face, smash a sheet of sugar glass in a
// burst of shards, a camera drone alongside, and a steel beam with a gap coming up below.
{
  definePreview('Stunt Double Fall', {
    blurb: 'Fall off a skyscraper! Hold hands to smash the sugar glass, let go to slip through the gaps in the real steel.',
    loop: 5, still: 2.1,
    draw(v, t) {
      const c = v.ctx, scroll = t * 70;
      pw36Sky(v);
      // the building face scrolls up
      c.fillStyle = '#8a7a9a'; c.fillRect(40, 0, 240, v.H);
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(40, 0, 4, v.H); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(272, 0, 8, v.H);
      c.fillStyle = 'rgba(60,40,80,0.18)'; for (let y = -(scroll % 10); y < v.H; y += 10) c.fillRect(40, y, 240, 1);
      for (let r = -1; r < 5; r++) for (let k = 0; k < 4; k++) { const y = r * 50 - (scroll % 50), wx = 56 + k * 58;
        const wg = c.createLinearGradient(wx, y + 10, wx + 34, y + 44); wg.addColorStop(0, '#4a5e86'); wg.addColorStop(1, '#2e3a58');
        c.fillStyle = wg; c.fillRect(wx, y + 10, 34, 34);
        c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(wx + 4, y + 40); c.lineTo(wx + 16, y + 14); c.lineTo(wx + 22, y + 14); c.lineTo(wx + 10, y + 40); c.fill();
        c.strokeStyle = '#ece4f4'; c.lineWidth = 2; c.strokeRect(wx, y + 10, 34, 34);
        c.fillStyle = '#b8aac8'; c.fillRect(wx - 3, y + 45, 40, 3); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(wx - 3, y + 48, 40, 2); }
      c.fillStyle = '#5a3a1a'; c.fillRect(36, 0, 4, v.H); c.fillRect(280, 0, 4, v.H);
      // the glass at y 100 - scroll, smashed at 1.8
      const gy = 160 - v.seg(t, 0, 1.8) * 60, smash = t > 1.8;
      if (!smash) { c.fillStyle = 'rgba(200,232,255,0.7)'; c.fillRect(40, gy - 3, 240, 6); c.fillStyle = '#f6eedc'; c.fillRect(40, gy + 3, 240, 2); pw36Prop(v, 110, gy - 10); pw36Prop(v, 220, gy - 10); }
      else if (t < 3.2) for (let k = 0; k < 18; k++) { const u = v.seg(t, 1.8, 3.2); c.fillStyle = k % 3 ? 'rgba(210,240,255,0.9)' : '#ffffff'; c.fillRect(60 + k * 12 + (v.rand(k) - 0.5) * 40 * u, 96 - u * 60 + v.rand(k + 9) * 20, 4, 3); }
      // the beam with a gap below
      const by = 200 - v.seg(t, 2.6, 5) * 70;
      if (t > 2.6) { c.fillStyle = '#7a828e'; c.fillRect(40, by, 110, 10); c.fillRect(176, by, 104, 10); pw36Real(v, 60, by + 10, 40); pw36Real(v, 220, by + 10, 40); }
      // the heroes, hand in hand
      const hx = 160, hy = 92 + Math.sin(t * 3) * 3;
      v.line(hx - 14, hy - 8, hx + 14, hy - 8, '#ffd23a', 3);
      pw36Hero(v, 0, hx - 18, hy, 'agent', { s: 0.5, face: 1, mood: smash && t < 2.6 ? 'joy' : 'wow' });
      pw36Hero(v, 1, hx + 18, hy, 'agent', { s: 0.5, face: -1, mood: smash && t < 2.6 ? 'joy' : 'wow' });
      if (smash && t < 2.8) v.label('SMASH!', hx, hy - 34, 12, '#e8f6ff');
      // the drone's frame
      const dx = 160 + Math.sin(t * 1.3) * 20;
      c.strokeStyle = 'rgba(255,90,90,0.9)'; c.lineWidth = 2;
      for (const [x, y, sx, sy] of [[dx - 60, 50, 1, 1], [dx + 60, 50, -1, 1], [dx - 60, 130, 1, -1], [dx + 60, 130, -1, -1]]) { c.beginPath(); c.moveTo(x + sx * 10, y); c.lineTo(x, y); c.lineTo(x, y + sy * 10); c.stroke(); }
      c.fillStyle = '#2a2a34'; c.fillRect(dx - 8, 38, 16, 6); v.fillCircle(dx + 5, 41, 1.5, Math.sin(t * 8) > 0 ? '#ff3a3a' : '#5a1a1a');
    },
  });
}
// ----- END 36-3 Stunt Double Fall -----

// ----- BEGIN 36-4 Stunt Show Showdown -----
// Over the buses side by side, Pip through the hoop with a somersault; Bo off the high board, turning, into the bay;
// then the two of them out of a street that blows up behind them, and the judge's card.
{
  const Z = 0.4, TAU = Math.PI * 2;
  const rider = (v, id, x, y, s, o = {}) => { const c = v.ctx; c.save(); c.translate(x, y - 24 * s); c.rotate(o.rot || 0); c.scale(s, s); c.translate(0, 24); v.hero(id, -13, -33, { s: 1.75, face: 1, hands: [[12, -13], [15, -11]], mood: o.mood || 'fierce', air: !!o.air, shadow: false }); for (const w of [-27, 28]) FILM.put('wheel', w, -13, { rot: v.t * 30 % TAU, s: 1.04 }); FILM.put('bike' + id, 0, 0); if (o.turbo) for (const [w, l, q] of [[8, 46, 'rgba(255,110,40,0.85)'], [4.6, 30, '#fff0b0']]) { c.fillStyle = q; c.beginPath(); c.moveTo(-48, -12 - w); c.quadraticCurveTo(-60, -12 - w, -48 - l * (0.8 + 0.3 * Math.sin(v.t * 50)), -12); c.quadraticCurveTo(-60, -12 + w, -48, -12 + w); c.fill(); } c.restore(); };
  // a ramp: x0..x1, going up or down
  const ramp = (c, x0, x1, h, up) => { const f = x => 400 - h * (up ? ((x - x0) / (x1 - x0)) ** 1.6 : ((x1 - x) / (x1 - x0)) ** 1.3), n = 14; for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; c.fillStyle = i & 1 ? '#d8a468' : '#c89058'; c.beginPath(); c.moveTo(a, f(a) - 84); c.lineTo(b + 1, f(b) - 84); c.lineTo(b + 1, f(b) + 22); c.lineTo(a, f(a) + 22); c.fill(); } c.strokeStyle = '#fff0d8'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; c.lineTo(x, f(x) - 84); } c.stroke(); FILM.ramp(x0, 0, x1, 0, 426, { f: x => f(x) + 22 }); return f; };
  const boom = (v, x, y, r, q) => { if (q <= 0 || q >= 1) return; const c = v.ctx, g = c.createRadialGradient(x, y, 0, x, y, r * (0.5 + q)); g.addColorStop(0, `rgba(255,244,190,${1 - q})`); g.addColorStop(0.4, `rgba(255,160,50,${0.95 * (1 - q)})`); g.addColorStop(0.8, `rgba(180,50,30,${0.7 * (1 - q)})`); g.addColorStop(1, 'rgba(60,20,24,0)'); c.fillStyle = g; v.circle(x, y, r * (0.5 + q)); c.fill(); for (let i = 0; i < 9; i++) { const a = i * 0.7 + x, w = r * 2.2 * q; c.fillStyle = ['#ffd447', '#3a2a34', '#e0523a'][i % 3]; c.save(); c.translate(x + Math.cos(a) * w, y + Math.sin(a) * w + 160 * q * q); c.rotate(q * 9 + i); c.fillRect(-7, -4, 14, 8); c.restore(); } };
  definePreview('Stunt Show Showdown', {
    blurb: 'Five acts, three judges: bikes over buses, a high dive, an air show, a giant trampoline and a finale that blows up.',
    loop: 8.4, still: 1.5,
    draw(v, t) {
      const c = v.ctx, view = { x: 0, y: 0, w: 800, h: 450 }; FILM.scenes();
      if (t < 3) { // the bus jump
        v.scene('w36day', t * 60, { y: 6 }); v.game(() => {
          c.save(); c.scale(Z, Z); const X = t * 470, s = x => x - X; FILM.stand(-20, 820, 286, t, { rows: 4, joy: 1, view }); const g = c.createLinearGradient(0, 300, 0, 450); g.addColorStop(0, '#e0b078'); g.addColorStop(1, '#8a5a34'); c.fillStyle = g; c.fillRect(0, 302, 800, 150);
          for (const x of [660, 868, 1076]) FILM.put('bus', s(x), 382); ramp(c, s(210), s(510), 120, true); ramp(c, s(1230), s(1500), 96, false); if (t > 0.5 && t < 1.7) for (const [x, y] of [[526, 318], [1214, 318]]) FILM.jet(s(x), y, 170 * Math.sin(v.seg(t, 0.5, 1.7) * Math.PI), t + x, '#ffa03a');
          const at = (d, turn) => { const x = 250 + d + t * 470, u = (x - 510) / 740; if (u < 0) { const q = Math.max(0, (x - 210) / 300); return { x: s(x), y: 400 - 120 * q ** 1.6, rot: -Math.atan(0.64 * q ** 0.6), turbo: true }; } if (u < 1) return { x: s(x), y: 280 - 660 * u * (1 - u) + 24 * u, rot: -0.55 + u * 0.95 - turn * TAU * v.ease.inOut(v.seg(u, 0.12, 0.88)), air: true, mood: 'joy' }; const q = Math.max(0, 1 - (x - 1250) / 250); return { x: s(x), y: 400 - 96 * q ** 1.3, rot: q > 0 ? 0.42 * q ** 0.3 : 0, mood: 'joy' }; };
          const b = at(56, 1), p = at(-10, 2); FILM.ring(s(880), 122, 1.34, t, 0); rider(v, 1, b.x, b.y - 70, 1.1, b); rider(v, 0, p.x, p.y + 8, 1.28, p); FILM.ring(s(880), 122, 1.34, t, 1); FILM.put('op', s(980), 470); FILM.put('boss', s(300), 474); c.restore();
        }); if (t > 2.15) v.label('Double flip! +3', 150, 70 - v.ease.out(v.seg(t, 2.15, 2.5)) * 12, 13, '#ffe27a');
      } else if (t < 5.2) { // the high dive
        const q = t - 3, u = v.seg(q, 0.5, 1.7), fall = u * u, up = Math.sin(Math.min(1, u * 2.4) * Math.PI) * 30, cam = v.ease.inOut(v.seg(q, 0.5, 1.6)); v.scene('w36bay', 40, { y: 30 - cam * 34 }); v.game(() => {
          c.save(); c.scale(Z, Z); c.translate(0, -cam * 560); const wy = 900; FILM.stand(-20, 820, wy - 40, t, { rows: 4, joy: 1, view: { x: 0, y: 300, w: 800, h: 700 } }); const w = c.createLinearGradient(0, wy, 0, wy + 130); w.addColorStop(0, '#6fe0dc'); w.addColorStop(1, '#1a6a98'); c.fillStyle = w; c.fillRect(0, wy - 16, 800, 160); for (const [r, k] of [[110, '#ffffff'], [84, '#4a8af0'], [56, '#ffffff'], [28, '#ffd447']]) { c.fillStyle = k; c.beginPath(); c.ellipse(400, wy + 24, r, r * 0.17, 0, 0, TAU); c.fill(); }
          for (const X of [610, 726]) { c.lineWidth = 14; c.strokeStyle = '#3a2418'; c.beginPath(); c.moveTo(X, wy + 20); c.lineTo(X, 180); c.stroke(); c.lineWidth = 9; c.strokeStyle = '#c89a5a'; c.stroke(); } for (let y = wy; y > 200; y -= 96) for (const [a, b] of [[610, 726], [726, 610]]) { c.lineWidth = 9; c.strokeStyle = '#3a2418'; c.beginPath(); c.moveTo(a, y); c.lineTo(b, y - 90); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#a87a44'; c.stroke(); } const bend = q < 0.5 ? v.ease.inOut(q * 2) * 26 : Math.sin(q * 40) * 8 * Math.exp(-(q - 0.5) * 4); c.lineCap = 'round'; for (const [k, lw] of [['#2c1620', 15], ['#6aa8ff', 10]]) { c.strokeStyle = k; c.lineWidth = lw; c.beginPath(); c.moveTo(700, 184); c.quadraticCurveTo(600, 184, 500, 184 + bend); c.stroke(); }
          FILM.put('sparky', 690, 178, { flip: true }); const x = v.lerp(530, 400, u), y = 180 + bend * (q < 0.5 ? 1 : 0) + fall * (wy - 176) - up; for (const [sx, sy] of [[470, 420], [424, 640]]) if (y < sy) { c.save(); c.translate(sx, sy); FILM.star(c, '#ffd447', '#7a4410', 26); c.restore(); } if (u < 1) v.hero(1, x, y, { s: 2, face: -1, air: u > 0, rot: -TAU * 2 * v.seg(u, 0.05, 0.8), hands: u > 0.82 ? [[-9, -36], [9, -36]] : u > 0 ? [[-8, -5], [8, -5]] : [[-14, -12], [14, -12]], mood: u > 0.8 ? 'scared' : 'fierce', shadow: false });
          else { const k = v.seg(q, 1.7, 2.2); for (let i = 0; i < 16; i++) { const a = -2.6 + i * 0.14; c.fillStyle = i & 1 ? '#ffffff' : '#a8f0f4'; v.circle(400 + Math.cos(a) * 170 * k, wy + 6 + Math.sin(a) * 230 * k + 260 * k * k, 9 * (1 - k * 0.5)); c.fill(); } } c.restore();
        }); if (q > 1.75) v.label('Like a needle! +3', 160, 74, 13, '#ffe27a');
      } else { // the grand finale
        const q = t - 5.2; v.scene('w36blaze', 60 + q * 60, { y: 4 }); v.game(() => {
          c.save(); c.scale(Z, Z); const X = q * 520, fx = 150 + Math.sin(q * 2) * 24; for (let k = 0; k < 11; k++) { const x = k * 236 - 100 - X; if (x < -300 || x > 1000) continue; const f = v.clamp((fx - x + 60) / 320, 0, 1); c.save(); c.translate(x, 318); if (f) c.transform(1, 0, -f * 0.5, 1 - f * 0.7, 0, 0); FILM.put('front' + k % 6, 0, 0, { s: 1.02 }); c.restore(); } c.fillStyle = '#4a3048'; c.fillRect(0, 306, 800, 150); c.fillStyle = 'rgba(255,220,160,0.7)'; for (let k = 0; k < 20; k++) c.fillRect(k * 130 - X, 380, 66, 5);
          const g = c.createLinearGradient(0, 0, fx + 90, 0); g.addColorStop(0, 'rgba(240,100,40,0.95)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(0, 0, fx + 90, 450); for (let i = 0; i < 6; i++) FILM.fire(fx - 170 + i * 46, 460 - (i % 3) * 110, 2.7, t + i, 0.7); for (let i = 0; i < 7; i++) boom(v, 40 + (i * 97) % 240, 120 + (i * 71) % 220, 110, q * 1.6 - i * 0.62); const hop = Math.abs(Math.sin(q * 2.1)) * 20;
          { const tx = 1150 - X; if (tx > -200 && tx < 900) { const f = v.seg(tx, 420, 100); FILM.put('taxi', tx, 384 - Math.sin(f * Math.PI) * 170, { rot: f * 3 }); boom(v, tx, 370, 130, f * 1.3); } }
          rider(v, 1, 520 + Math.sin(q * 1.7) * 40, 330 - (q > 1.1 && q < 2.1 ? Math.sin((q - 1.1) * Math.PI) * 120 : 0), 1.1, { turbo: true, mood: 'scared', air: q > 1.1 && q < 2.1, rot: -Math.cos(v.seg(q, 1.1, 2.1) * Math.PI) * (q > 1.1 && q < 2.1 ? 0.4 : 0) }); rider(v, 0, 440 + q * 34, 412 - hop * 0.3, 1.28, { turbo: true, mood: 'fierce' });
          const j = v.ease.back(v.seg(q, 2.1, 2.5)); if (q > 2.1) { c.translate(664, 620 - j * 210); FILM.put('judge2', 0, 60, { s: 1.2 }); c.fillStyle = '#8a5a34'; c.fillRect(-5, -110, 10, 60); c.fillStyle = '#fffaf0'; c.strokeStyle = '#2c1620'; c.lineWidth = 5; c.fillRect(-46, -186, 92, 86); c.strokeRect(-46, -186, 92, 86); c.fillStyle = '#e0523a'; c.font = '700 66px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillText('10', 0, -120); } c.restore();
        });
      }
    },
  });
}
// ----- END 36-4 Stunt Show Showdown -----

/* Pip & Bo - 25-1 Defend the Heart: the zombies and the four bosses, painted (ZFC).
   A zombie on foot is a puppet: head, jaw, chest, two-part arms and legs, each a kept picture, posed every frame from what
   it is doing (z.act, see zf-zombies.js). Feet are planted: a leg stands still on the ground while the body goes over it.
   Six walkers (farmer, office man, granny, trucker, bride, the old grave digger's skeleton) and one look per special kind.
   ghost(): the same puppet, limp, flying off and falling apart. Bosses: Old Tusk, the Grave Worm, the Behemoth, the Queen. */
'use strict';

const ZFC = (() => {
  const INK = '#17111d', TAU = 6.283, easeOut = u => 1 - (1 - u) * (1 - u);
  /* ---------- how a part is painted ---------- */
  const star = (x, y, r, col = '#ffe08a') => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.571, q = i % 2 ? r * 0.44 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); };
  const mid2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  function trace(c, P, sharp) { c.beginPath(); if (sharp) { P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); } else { const n = P.length, s = mid2(P[n - 1], P[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const m = mid2(P[i], P[(i + 1) % n]); c.quadraticCurveTo(P[i][0], P[i][1], m[0], m[1]); } } c.closePath(); }
  // a solid shape: an ink edge, the colour, shade low on the back side, light high on the front; inner(c) paints on it
  function solid(c, P, col, o = {}) {
    const sh = o.sharp; c.lineJoin = c.lineCap = 'round'; trace(c, P, sh); c.strokeStyle = o.ink || INK; c.lineWidth = o.lw || 2.2; c.stroke(); c.fillStyle = col; c.fill();
    c.save(); trace(c, P, sh); c.clip(); if (o.inner) o.inner(c);
    const d = o.d || 1.5, inv = (dx, dy, f) => { c.save(); c.translate(dx, dy); trace(c, P, sh); c.rect(300, -300, -600, 600); c.fillStyle = f; c.fill('evenodd'); c.restore(); };
    inv(d, -d, `rgba(16,8,34,${o.shade || 0.34})`); inv(-d * 0.7, d * 0.7, `rgba(255,250,224,${o.light === undefined ? 0.3 : o.light})`); c.restore();
  }
  const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const dot = (c, x, y, r, col) => { c.fillStyle = col; circleOn(c, x, y, r); c.fill(); };
  const oval = (c, x, y, a, b, rot, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); c.fill(); };
  function stitch(c, x0, y0, x1, y1, n) { line(c, '#3a1c26', 1, x0, y0, x1, y1); const a = Math.atan2(y1 - y0, x1 - x0) + 1.57; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; line(c, '#3a1c26', 0.8, x - Math.cos(a) * 1.5, y - Math.sin(a) * 1.5, x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5); } }
  const eye = (c, x, y, r, glow) => { oval(c, x, y, r * 1.5, r * 1.35, 0, '#1c1020'); const g = c.createRadialGradient(x, y, 0, x, y, r * 1.1); g.addColorStop(0, '#fffde8'); g.addColorStop(0.5, glow); g.addColorStop(1, Brush.a(glow, 0)); c.fillStyle = g; circleOn(c, x + 0.3, y, r * 1.1); c.fill(); dot(c, x + 0.6, y, r * 0.3, '#3a1420'); };
  const teeth = (c, x0, x1, y, h, n, up) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / n, w = (x1 - x0) / n * 0.78, k = h * (0.7 + ((i * 7) % 4) * 0.16); if ((i * 5 + n) % 6 === 4) continue; c.fillStyle = (i * 3) % 5 ? '#e6dcb8' : '#c3b184'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w * 0.8, y + (up ? k : -k)); c.lineTo(x + w * 0.15, y + (up ? k : -k)); c.closePath(); c.fill(); } };

  /* ---------- the people they were ---------- */
  const LOOK = [
    { id: 'farm', skin: '#93a878', top: '#b04a3e', pat: 'plaid', bib: '#43618f', leg: '#3f5b88', shoe: '#5e4030', hat: 'straw', eye: '#ffd76a' },
    { id: 'suit', skin: '#8fa79c', top: '#454c66', pat: 'tie', leg: '#3a4058', shoe: '#26222c', hair: 'comb', eye: '#ffe08a' },
    { id: 'gran', skin: '#a9ab90', top: '#93607f', pat: 'knit', leg: '#6a5472', skirt: 1, shoe: '#6e5a50', hair: 'bun', eye: '#ffd76a' },
    { id: 'truck', skin: '#87a284', top: '#5f8054', pat: 'zip', leg: '#4d5060', shoe: '#7a5a3c', hat: 'cap', hair: 'shag', eye: '#ffcf5a' },
    { id: 'bride', skin: '#a3b0b2', top: '#e0d8cc', pat: 'lace', leg: '#cfc6ba', skirt: 1, shoe: '#d8d0c4', hair: 'long', hat: 'veil', eye: '#bfe8ff' },
    { id: 'old', skin: '#c9c0a0', top: '#54423e', pat: 'coat', leg: '#3e3434', shoe: '#2c2428', hat: 'top', skull: 1, eye: '#ff9a5a' },
  ];
  const KIND = {
    digger: { id: 'mine', skin: '#8d9a88', top: '#cf8f38', pat: 'vest', leg: '#54504c', shoe: '#3e302c', hat: 'miner', eye: '#ffe9a0', claw: 1 },
    leaper: { id: 'leap', skin: '#b3a896', top: '#8e3c40', pat: 'rib', leg: '#4a5f80', shoe: '#b3a896', hair: 'spike', eye: '#ff8a5a', thin: 1, claw: 1, jaw: 1 },
    bomber: { id: 'bomb', skin: '#9aa07c', top: '#7a6a44', pat: 'plaid', leg: '#5a4c3c', shoe: '#4a3428', hat: 'sack', eye: '#ffb03a' },
    spitter: { id: 'spit', skin: '#a6b45c', top: '#6f7488', pat: 'belly', leg: '#4c5064', shoe: '#38303a', hair: 'wisp', eye: '#e8ff7a', fat: 1, jaw: 1 },
    brute: { id: 'brut', skin: '#8e9e7a', top: '#d8ccb8', pat: 'apron', leg: '#5a4a58', shoe: '#3a2c30', hair: 'mohawk', eye: '#ff6a4a', big: 1 },
    behemoth: { id: 'behe', skin: '#829478', top: '#7d6a5a', pat: 'chain', leg: '#4e4450', shoe: '#6e6a66', eye: '#ff4a3a', big: 1, huge: 1 },
  };
  const lookOf = z => KIND[z.kind] || LOOK[(z.look || 0) % 6];
  const clothes = {
    plaid(c, L) { for (let i = -10; i < 12; i += 3.4) { line(c, 'rgba(40,10,20,0.35)', 1.3, i, -20, i, 2); line(c, 'rgba(255,235,200,0.3)', 0.7, i + 1.4, -20, i + 1.4, 2); } for (let y = -18; y < 2; y += 3.4) line(c, 'rgba(40,10,20,0.35)', 1.2, -12, y, 12, y); if (L.bib) { c.fillStyle = L.bib; c.fillRect(-1.6, -10.4, 10, 13); c.fillRect(-10, -4.6, 20, 7); line(c, Brush.dark(L.bib, 0.35), 2, -2, -16, 1, -10); line(c, L.bib, 1.2, -2, -16, 1, -10); dot(c, 1, -9.4, 1, '#e8c860'); c.strokeStyle = 'rgba(20,20,50,0.5)'; c.lineWidth = 0.7; c.strokeRect(1.4, -7.4, 4.4, 4); } },
    tie(c) { solidTri(c, [[1.6, -15.4], [6.6, -14.6], [4.4, -3]], '#e4e0d4'); solidTri(c, [[3.6, -14.4], [5.6, -14], [5.2, -6], [3.8, -4.4], [3, -6.4]], '#b8303c'); line(c, 'rgba(10,8,24,0.55)', 0.9, 1.4, -15, 3.6, -4, 3.2, 1); dot(c, 1.8, -1.8, 0.7, '#c8b070'); },
    knit(c) { for (let y = -15; y < 2; y += 2) for (let x = -8; x < 9; x += 2.2) line(c, 'rgba(255,225,240,0.26)', 0.6, x, y, x + 1.1, y + 1, x + 2.2, y); line(c, 'rgba(50,20,40,0.5)', 1, 4.2, -14, 5, 1); for (let y = -12; y < 0; y += 3.4) dot(c, 5.8, y, 0.8, '#f0d890'); for (let i = 0; i < 6; i++) dot(c, 0.2 + i * 1.3, -13.6 + Math.sin(i / 5 * 3.14) * 2.4, 0.8, '#fff6e4'); },
    zip(c) { line(c, 'rgba(16,28,18,0.6)', 1, 4.6, -15, 5, 2); line(c, '#e8e4d8', 0.7, 2.4, -14.6, 2.8, -8.6); line(c, '#e8e4d8', 0.7, 5.8, -14.4, 6.2, -9); c.fillStyle = 'rgba(16,28,18,0.35)'; c.fillRect(-3, -5.4, 7, 4); },
    lace(c) { for (let y = -13; y < 1; y += 3) for (let x = -7; x < 9; x += 3) { c.strokeStyle = 'rgba(130,120,140,0.5)'; c.lineWidth = 0.6; c.beginPath(); c.arc(x + (y % 2), y, 1.5, 0, 3.2); c.stroke(); } c.fillStyle = 'rgba(110,70,60,0.35)'; oval(c, 2, -3, 5, 3, 0.4, 'rgba(110,80,60,0.3)'); },
    coat(c) { ribs(c, 1, '#d8cfae'); solidTri(c, [[-9, -18], [0.6, -15], [-1.4, 3], [-9, 3]], '#54423e'); line(c, 'rgba(10,6,16,0.6)', 0.9, 0.6, -15, -1.4, 2); for (let y = -11; y < 0; y += 3.6) dot(c, -2, y, 0.8, '#c9a45a'); },
    vest(c) { c.fillStyle = '#5e6a72'; c.fillRect(-1, -18, 3, 20); c.fillRect(-10, -6.4, 20, 2.6); c.fillStyle = '#ffe9a0'; c.fillRect(-0.2, -18, 1.4, 20); c.fillRect(-10, -5.7, 20, 1.2); for (let i = 0; i < 7; i++) oval(c, -5 + (i * 7) % 12, -14 + (i * 5) % 14, 1.4, 0.9, i, 'rgba(60,34,20,0.4)'); },
    rib(c) { ribs(c, 0, '#d8cfae'); c.fillStyle = '#8e3c40'; c.beginPath(); c.moveTo(-9, -18); c.lineTo(4, -17); c.lineTo(2, -10); c.lineTo(4, -7); c.lineTo(0, -4); c.lineTo(2, 0); c.lineTo(-9, 3); c.fill(); c.fillStyle = '#f0e8d8'; c.fillRect(-5, -11.6, 4.4, 1.2); c.fillRect(-3.4, -11.6, 1.4, 6); },
    belly(c) { const g = c.createRadialGradient(3, -5, 1, 3, -5, 9); g.addColorStop(0, '#f2ff9a'); g.addColorStop(0.5, '#b6d84a'); g.addColorStop(1, '#7d9a3a'); c.fillStyle = g; c.beginPath(); c.ellipse(3, -5, 8.6, 9, 0, 0, TAU); c.fill(); for (const [x, y, r] of [[1, -8, 1.6], [5, -4, 2.2], [0, -2, 1.2], [6, -9, 1.1]]) { dot(c, x, y, r, 'rgba(255,255,210,0.65)'); } solidTri(c, [[-12, -18], [0, -17], [-4, -8], [-3, 3], [-12, 3]], '#6f7488'); line(c, 'rgba(60,80,20,0.6)', 0.8, 4, -12, 6, -8, 4, -5, 7, -1); },
    apron(c) { c.fillStyle = '#6a5a70'; c.fillRect(-14, -22, 9, 26); c.fillRect(-14, -22, 28, 6); for (const [x, y, r] of [[3, -7, 3], [6, -4, 2], [0, -3, 1.5], [7, -11, 1.4]]) { oval(c, x, y, r, r * 0.8, x, 'rgba(120,40,36,0.55)'); } line(c, 'rgba(70,56,60,0.7)', 1, -5, -5, 12, -4.4); line(c, '#c8bca8', 1.6, -5, -20, -1, -15); },
    chain(c) { ribs(c, 2, '#d8cfae'); solidTri(c, [[-14, -24], [2, -22], [-1, -12], [1, -7], [-3, 4], [-14, 4]], '#7d6a5a'); stitch(c, 3, -5, 9, -9, 4); for (let i = 0; i < 9; i++) { const x = -10 + i * 2.6, y = -14 + i * 1.5; c.strokeStyle = '#20202c'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(x, y, 1.7, 1.1, 0.5 + (i % 2) * 1.2, 0, TAU); c.stroke(); c.strokeStyle = '#a8b0c0'; c.lineWidth = 1.3; c.stroke(); } },
  };
  function solidTri(c, P, col) { trace(c, P, true); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(16,8,24,0.45)'; c.lineWidth = 0.7; c.stroke(); }
  function ribs(c, k, bone) { oval(c, 4, -8, 6, 7.4, 0, '#4a2430'); oval(c, 4.6, -8, 4.6, 6.2, 0, '#2c1420'); for (let i = 0; i < 4; i++) { const y = -13 + i * 3; line(c, bone, 1.5, -2, y - 0.8, 4, y + 0.7, 9, y - 0.6); } line(c, bone, 1.2, 3.8, -14, 4.2, -2.6); }

  /* parts. Every one hangs from its joint at (0, 0): limbs point down, the chest and the head point up; all look right */
  const thick = L => (L.big ? 1.55 : L.thin ? 0.72 : L.fat ? 1.05 : 1);
  const PART = {
    head(c, L) {
      const S = L.skin, hs = L.big ? 0.94 : 1; c.save(); c.scale(hs, hs);
      if (L.hair === 'long') solid(c, [[-3, -15], [-9, -12], [-10, -2], [-9, 6], [-5, 8], [-1, 4], [1, -6]], '#c9b06c', { d: 1 });
      if (L.hair === 'shag') solid(c, [[-2, -14], [-8, -10], [-8, -1], [-3, 1], [0, -8]], '#7a5030', { d: 1 });
      solid(c, [[-3, 1], [-7.4, -4], [-7.6, -11.4], [-2, -16.4], [4.6, -15.6], [8, -11], [7.6, -7.6], [9.2, -5.6], [7.8, -2.4], [3, -1.4], [2.4, 1.4]], S, { inner: q => {
        oval(q, 5, -3.4, 3.6, 2, 0.1, 'rgba(24,12,30,0.4)'); oval(q, -3.6, -13, 4, 2.4, -0.5, 'rgba(60,34,40,0.2)'); for (const [x, y] of [[-2, -6], [0.6, -13.4], [-5, -8]]) oval(q, x, y, 1.5, 1.1, 0.4, 'rgba(70,40,46,0.3)');
        if (L.skull) { solidTri(q, [[-8, -17], [2, -17], [0, -12], [-3, -10], [-4, -6], [-9, -5]], '#6d7460'); }
        else if (L.hair !== 'long' && L.hat !== 'sack') { solidTri(q, [[-4, -17], [1.6, -17], [1, -13.4], [-1.4, -12], [-3.4, -13.6]], '#e0d8b8'); line(q, '#5a4a4a', 0.7, -1.6, -16.4, -0.8, -14, -1.8, -12.8); }
      } });
      oval(c, -2.6, -7, 1.9, 2.5, 0.1, Brush.dark(S, 0.25)); oval(c, -2.4, -7, 1, 1.6, 0.1, Brush.dark(S, 0.55));
      eye(c, 3.7, -9, 2, L.eye); eye(c, 7.4, -9, 1.35, L.eye); line(c, Brush.dark(S, 0.5), 1.4, 1, -11.8, 5, -11); line(c, Brush.dark(S, 0.5), 1.2, 6.4, -11, 8.6, -11.6);
      line(c, '#2a1622', 1.3, 7.2, -6.4, 8, -5.2); teeth(c, 2, 8, -2.6, 2, 5, true); stitch(c, -1.2, -4.6, 2, -6.2, 3);
      if (L.hair === 'comb') { for (let i = 0; i < 6; i++) line(c, '#2c2830', 1.1, -5 + i * 0.4, -14.4 + i * 0.3, 1 + i, -16.4 + i * 0.5, 5 + i * 0.4, -14.6 + i * 0.3); solid(c, [[-6, -14], [-8.6, -8], [-6, -4], [-4.6, -9]], '#2c2830', { d: 0.7 }); }
      if (L.hair === 'bun') { solid(c, [[-7, -7], [-9, -13], [-3, -18], [4, -17], [6, -13.6], [0, -13.4], [-4, -9]], '#c9c4bc', { d: 1 }); solid(c, [[-9, -13], [-13, -15], [-13, -19.4], [-8, -19.6], [-6, -16]], '#d6d2ca', { d: 1 }); line(c, '#8a5a3a', 1.2, -14, -20, -6, -14); c.strokeStyle = '#e0c878'; c.lineWidth = 0.9; for (const [x, r] of [[3.8, 2.6], [8, 2]]) { circleOn(c, x, -9, r); c.stroke(); } }
      if (L.hair === 'spike') for (let i = 0; i < 6; i++) solidTri(c, [[-7 + i * 2, -12 - i * 0.7], [-11 + i * 2.4, -20 - (i % 2) * 3], [-3.4 + i * 2, -13.6 - i * 0.5]], '#3a2c34');
      if (L.hair === 'wisp') for (let i = 0; i < 6; i++) line(c, '#5a5a3a', 0.8, -4 + i * 1.4, -15.4, -8 + i * 2.4, -20 - (i % 3) * 1.6);
      if (L.hair === 'mohawk') solid(c, [[-7, -12], [-8, -19], [-2, -23], [4, -20], [5, -15], [-1, -15]], '#a8433a', { d: 1.2 });
      if (L.hat === 'straw') { solid(c, [[-13, -11.4], [-6, -14.6], [6, -15.6], [14, -13.4], [6, -12], [-4, -11]], '#dcb35c', { d: 1, sharp: 0 }); solid(c, [[-6.4, -13.6], [-5.4, -21], [1, -22.6], [6, -20.6], [6.4, -14.6]], '#e6c06a', { d: 1.2, inner: q => { q.fillStyle = '#a03c34'; q.fillRect(-10, -16.8, 20, 2.4); for (let y = -22; y < -16; y += 1.8) line(q, 'rgba(120,80,30,0.4)', 0.6, -8, y, 8, y - 0.8); } }); solidTri(c, [[9, -14.4], [13, -13.6], [10.6, -11.6]], '#7a5a2a'); }
      if (L.hat === 'cap') { solid(c, [[-7.6, -11.6], [-7, -17.6], [0, -19.4], [6, -17], [7, -12.8]], '#c5533e', { d: 1.2, inner: q => { q.fillStyle = '#f0e6d4'; q.fillRect(1.6, -22, 8, 12); dot(q, 5, -15.4, 1.5, '#43618f'); } }); solid(c, [[4, -13.6], [13, -12.4], [13, -11], [4, -11.6]], '#a03c34', { d: 0.6 }); }
      if (L.hat === 'veil') { solid(c, [[-7, -12], [-6, -18], [0, -19], [5, -16.4], [2, -14.4]], '#e4d49a', { d: 0.8 }); c.save(); c.globalAlpha = 0.72; solid(c, [[-4, -18], [-10, -14], [-14, 0], [-13, 9], [-8, 7], [-5, -4]], '#f4f0ea', { d: 1, lw: 1.2 }); c.restore(); for (let i = 0; i < 4; i++) dot(c, -5 + i * 2.8, -17.4 - (i % 2), 1.6, ['#e88a9a', '#f4e4a8', '#d8708a', '#f0b0b8'][i]); }
      if (L.hat === 'top') { solid(c, [[-10, -12.8], [9, -14.4], [9.6, -12.6], [-9.6, -10.8]], '#2e2832', { sharp: 1, d: 0.6 }); solid(c, [[-6.6, -13], [-7.6, -25], [5.4, -26.6], [6.4, -14.4]], '#3a323e', { sharp: 1, d: 1.4, inner: q => { q.fillStyle = '#8a3c4a'; q.fillRect(-10, -17.4, 20, 2.8); } }); solidTri(c, [[-7.4, -24.6], [-2, -25.4], [-5.8, -20]], INK); }
      if (L.hat === 'miner') { solid(c, [[-9, -11.4], [-7.6, -17.6], [0, -20], [7, -17.4], [9.6, -12.4]], '#e2a83a', { d: 1.4 }); solid(c, [[-10, -12.4], [11.4, -13.8], [11.6, -11.8], [-10, -10.4]], '#c98f2c', { sharp: 1, d: 0.6 }); solid(c, [[4.6, -18.6], [9.6, -18], [9.6, -13.8], [4.6, -14.4]], '#d8dce4', { sharp: 1, d: 0.8 }); dot(c, 8.6, -16, 2, '#fff9d8'); }
      if (L.hat === 'sack') { solid(c, [[-7.6, 1.6], [-8.6, -7], [-7.6, -15], [-2, -18.6], [5, -17], [9.4, -11], [9.4, -3.6], [6.6, 1.8]], '#b8965c', { d: 1.6, inner: q => { for (let i = -10; i < 12; i += 2.2) { line(q, 'rgba(90,60,30,0.3)', 0.6, i, -20, i + 1, 4); line(q, 'rgba(90,60,30,0.3)', 0.6, -12, i - 9, 12, i - 8.4); } } }); solidTri(c, [[-7, -15], [-11, -22], [-3, -19], [0, -24], [2, -17.6]], '#a5844e'); line(c, '#8a3a2a', 1.8, -7, -15.4, 3, -17.8); solidTri(c, [[2, -10.6], [6, -9.4], [2.4, -6.8]], INK); solidTri(c, [[9, -9.8], [7, -8.8], [9.2, -7]], INK); dot(c, 3.4, -8.9, 1.1, '#ffd05a'); line(c, INK, 1.2, 1, -2.8, 3, -1.6, 5, -3, 7, -1.8, 9, -3); for (const x of [2, 4, 6, 8]) line(c, INK, 0.8, x, -3.8, x, -1); }
      c.restore();
    },
    jaw(c, L) { if (L.hat === 'sack') return; const k = (L.jaw ? 1.25 : 1) * (L.big ? 1.1 : 1); c.scale(k, k); solid(c, [[-1.6, -1.4], [6.4, -1], [7.6, 0.6], [5.8, 3.6], [1, 3.2], [-1.4, 1]], L.skull ? '#cfc6a4' : Brush.dark(L.skin, 0.12), { d: 0.9 }); teeth(c, 1.4, 6.8, -0.4, 1.9, 5, false); },
    chest(c, L) {
      const w = L.big ? 1.62 : L.thin ? 0.8 : L.fat ? 1.24 : 1, h = L.big ? 1.18 : 1;
      if (L.skirt) solid(c, [[-6, -3], [-8.6, 6], [-9.4, 10.4], [-6.4, 9], [-4, 11.4], [-0.6, 9], [2, 11.6], [4.6, 8.6], [8, 10.6], [7, 3], [6, -3]], L.leg, { sharp: 1, inner: q => { for (let x = -7; x < 8; x += 3) line(q, 'rgba(20,10,30,0.28)', 0.9, x * 0.7, -3, x, 11); } });
      const P = [[-5.4, 2], [-6.8, -5], [-7.4, -13], [-3, -16.6], [3.4, -16.4], [7.6, -12.6], [6.8, -5], [6, 2.2]].map(([x, y]) => [x * w, y * h]);
      solid(c, P, L.top, { d: 1.8, inner: q => { q.save(); q.scale(L.big ? 1.25 : w > 1 ? 1.08 : 1, h); clothes[L.pat](q, L); q.restore(); } });
      // torn: a ragged hem and holes with skin in them
      if (!L.skirt) for (let i = 0; i < 5; i++) solidTri(c, [[(-5 + i * 2.4) * w, 1], [(-3.6 + i * 2.4) * w, 4.4 + (i % 2) * 2], [(-2.4 + i * 2.4) * w, 1]], L.pat === 'plaid' && L.bib ? L.bib : L.top);
      if (L.pat !== 'rib' && L.pat !== 'chain' && L.pat !== 'coat' && L.pat !== 'belly') { trace(c, [[-4.6 * w, -10], [-1.4 * w, -11.4], [-1 * w, -7.4], [-3.8 * w, -6.4]], true); c.fillStyle = Brush.dark(L.skin, 0.3); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.7; c.stroke(); line(c, 'rgba(230,216,180,0.7)', 0.8, -4 * w, -9, -1.4 * w, -9.6); line(c, 'rgba(230,216,180,0.7)', 0.8, -3.8 * w, -7.4, -1.2 * w, -8); }
      if (L.huge) { solid(c, [[-15, -11], [-15.4, -23], [-10, -27], [-4.6, -23.4], [-3.6, -12]], '#9a9eac', { sharp: 0, d: 1.6 }); c.fillStyle = '#4a4c5c'; c.font = '700 5px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.fillText('RIP', -9.6, -18); c.textAlign = 'left'; }
    },
    upper(c, L) { const k = thick(L), sl = L.pat === 'rib' || L.pat === 'apron' || L.pat === 'chain' ? L.skin : L.pat === 'vest' ? '#7a5a6a' : L.top; solid(c, [[-2.8 * k, -1.6], [2.6 * k, -1.8], [2.7 * k, 5], [2.2 * k, 8.8], [-2.2 * k, 8.8], [-2.8 * k, 5]], sl, { d: 1 }); if (L.huge) { c.fillStyle = '#3a3a48'; c.fillRect(-2.8 * k, 5.4, 5.6 * k, 2.4); } },
    fore(c, L) {
      const k = thick(L) * (L.big ? 1.25 : 1), S = L.skin, sl = L.pat === 'rib' || L.pat === 'apron' || L.pat === 'chain' || L.pat === 'vest' ? null : L.top;
      solid(c, [[-2.3 * k, -1], [2.2 * k, -1], [1.9 * k, 5], [1.6 * k, 8.4], [-1.6 * k, 8.4], [-2.1 * k, 4]], S, { d: 0.9 }); if (sl) for (let i = 0; i < 1; i++) solid(c, [[-2.7 * k, -1.6], [2.6 * k, -1.6], [2.8 * k, 2.4], [1.2 * k, 4.8], [0, 2.8], [-1.4 * k, 4.8], [-2.8 * k, 2]], sl, { sharp: 1, d: 0.8, lw: 1.8 }); else line(c, '#e0d8b8', 1.2, -0.6, 2.6, -0.2, 5.8);
      solid(c, [[-2.4 * k, 7.4], [2.4 * k, 7.4], [2.8 * k, 10.6], [0, 12.6], [-2.6 * k, 10.6]], S, { d: 0.8 }); for (let i = 0; i < 3; i++) { const x = (-1.8 + i * 1.8) * k, l = L.claw ? 5.4 : 3.4; line(c, INK, 2.5 * Math.sqrt(k), x, 10.4, x * 1.25 + 0.6, 10.4 + l); line(c, L.claw ? '#e8e0c4' : S, 1.4 * Math.sqrt(k), x, 10.4, x * 1.25 + 0.6, 10.4 + l); }
      if (L.huge) { c.strokeStyle = '#20202c'; for (let i = 0; i < 3; i++) { c.lineWidth = 2; c.beginPath(); c.ellipse(-3 * k, 8 + i * 3, 1.2, 1.8, i % 2, 0, TAU); c.stroke(); } c.fillStyle = '#5a5a6c'; c.fillRect(-2.6 * k, 5.4, 5.2 * k, 2.6); }
    },
    thigh(c, L) { const k = thick(L); solid(c, [[-3.1 * k, -1.6], [3 * k, -1.6], [2.8 * k, 4], [2.4 * k, 8.4], [-2.3 * k, 8.4], [-2.9 * k, 4]], L.skirt ? Brush.dark(L.skin, 0.1) : L.leg, { d: 1 }); },
    shin(c, L) {
      const k = thick(L), bare = L.skirt || L.id === 'leap'; solid(c, [[-2.3 * k, -1.2], [2.3 * k, -1.2], [2 * k, 7.6], [-1.9 * k, 7.6]], bare ? L.skin : L.leg, { d: 0.9 });
      if (!bare) { solidTri(c, [[-0.8 * k, 0], [1.6 * k, 0.6], [0.6 * k, 3]], Brush.dark(L.skin, 0.2)); } else line(c, 'rgba(70,40,46,0.4)', 0.8, 0.4, 1, 0, 4);
    },
    shoe(c, L) { const k = thick(L); if (L.id === 'leap') { solid(c, [[-2.4, -2.6], [3, -2.6], [8, 0.4], [7.6, 1.8], [-2.6, 1.8]], L.skin, { d: 0.7 }); for (const x of [4, 6, 8]) line(c, '#e8e0c4', 1.1, x, 0.8, x + 1.4, 1.8); } else { solid(c, [[-3 * k, -2.8], [2.6 * k, -3], [4.4 * k, -1], [6.4 * k, -0.4], [6.6 * k, 1.8], [-3.2 * k, 1.8]], L.shoe, { sharp: 0, d: 0.9 }); line(c, 'rgba(12,6,18,0.7)', 1.2, -2.6 * k, 1.5, 5.8 * k, 1.5); if (L.shoe !== '#d8d0c4') { solidTri(c, [[4.6 * k, -0.8], [6.8 * k, -0.2], [6 * k, 0.8]], L.skin); } }
    },
  };
  const BOX = { head: [44, 50, 20, 34], jaw: [22, 14, 6, 5], chest: [52, 54, 26, 36], upper: [20, 20, 10, 6], fore: [24, 28, 12, 6], thigh: [20, 18, 10, 5], shin: [20, 18, 10, 5], shoe: [30, 14, 10, 8] };
  // v: '' as painted, 'd' the far side (darker), 'w' a white hit
  const tint = (fn, v) => c => { fn(c); if (!v) return; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = v === 'w' ? 'rgba(255,250,236,0.82)' : 'rgba(20,14,44,0.36)'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.globalCompositeOperation = 'source-over'; };
  const partOf = (name, L, v) => artSprite('zfp' + name + L.id + v, ...BOX[name], tint(c => PART[name](c, L), v), L.huge ? 2.6 : 1.7);
  const put = (name, L, x, y, rot, v) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); blitSprite(partOf(name, L, v), 0, 0); ctx.restore(); };
  // two bones to a point: [angle of the first, angle of the second], measured from straight down; bend +1 or -1
  function ik(dx, dy, a, b, bend) { const d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 0.1, a + b - 0.05), base = Math.atan2(-dx, dy), A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), B = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)); return [base - bend * A, base - bend * A + bend * (Math.PI - B)]; }
  function limb(n1, n2, L, x, y, tx, ty, a, b, bend, v) { const [p, q] = ik(tx - x, ty - y, a, b, bend); put(n2, L, x - Math.sin(p) * a, y + Math.cos(p) * a, q, v); put(n1, L, x, y, p, v); }

  /* ---------- a zombie on two legs, posed ---------- */
  // o: { x, y (feet), f (face), s (size), L (look), walk (phase), lean, bob, hands: [[x, y] x 2], head (nod), jaw, feet: [[x, y] x 2] | null, rot, flash, hat }
  function puppet(o) {
    const L = o.L, w = o.flash > 0 ? 'w' : '', dk = w || 'd', hip = -15.4 + (o.bob || 0), hx = o.hx || 0, hh = L.big ? 19 : 16, sw = L.big ? 5.4 : L.thin ? 3 : 4;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.f * o.s, o.s); if (o.rot) { ctx.translate(0, -18); ctx.rotate(o.rot * o.f); ctx.translate(0, 18); }
    const foot = k => { if (o.feet) return o.feet[k]; const u = (((o.walk + k * 0.5) % 1) + 1) % 1, st = o.step || 7; return u < 0.5 ? [st - u * 4 * st, 0] : [-st + (u - 0.5) * 4 * st, -Math.sin((u - 0.5) * TAU) * (k ? 2 : 4.4)]; };
    const F = [foot(0), foot(1)], c = Math.cos(o.lean || 0), s = Math.sin(o.lean || 0), at = (x, y) => [hx + x * c - y * s, hip + x * s + y * c], sh0 = at(-sw * 0.3 + 1, -hh + 3.4), sh1 = at(sw * 0.4 - 1.6, -hh + 3.4), nk = at(L.big ? 5 : 1.8, -hh - (L.big ? -1 : 0.4));
    const arm = (sh, H, v) => limb('upper', 'fore', L, sh[0], sh[1], H[0], H[1], 8.4, 11, 1, v);
    leg(L, hx - 1.6, hip, F[1], dk); arm(sh1, o.hands[1], dk); if (o.behind) o.behind();
    leg(L, hx + 1, hip, F[0], w); put('chest', L, hx, hip + 1, o.lean || 0, w);
    ctx.save(); ctx.translate(nk[0], nk[1]); ctx.rotate((o.lean || 0) * 0.45 + (o.head || 0)); if (!L.hat || L.hat !== 'sack') { ctx.fillStyle = '#2a0f1c'; ctx.beginPath(); ctx.ellipse(4, -1.4, 4.4, 2.6 + (o.jaw || 0) * 4, 0, 0, TAU); ctx.fill(); } put('jaw', L, 0.6, 0.2, 0.05 + (o.jaw || 0) * 0.75, w); blitSprite(partOf('head', L, w), 0, 0); if (o.onHead) o.onHead(w); ctx.restore();
    if (o.front) o.front(); arm(sh0, o.hands[0], w); if (o.over) o.over();
    ctx.restore();
  }
  function leg(L, x, y, F, v) { const [p, q] = ik(F[0] - x, F[1] - 1.8 - y, 7.8, 7, 1), ax = x - Math.sin(p) * 7.8 - Math.sin(q) * 7, ay = y + Math.cos(p) * 7.8 + Math.cos(q) * 7; put('shoe', L, ax, ay, F[1] < -0.6 ? clamp(q * 0.6, -0.3, 0.7) : 0, v); put('shin', L, x - Math.sin(p) * 7.8, y + Math.cos(p) * 7.8, q, v); put('thigh', L, x, y, p, v); }

  const glowEye = (x, y, r, col, a) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; circle(x, y, r); ctx.fill(); ctx.restore(); };
  const lantern = c => { ZFS.pumpkin(c, 0, 11, 11); const lit = P => { trace(c, P, true); c.strokeStyle = '#5a240c'; c.lineWidth = 1.6; c.stroke(); const g = c.createRadialGradient(1, 2, 1, 1, 2, 11); g.addColorStop(0, '#fffbd0'); g.addColorStop(1, '#ffae2e'); c.fillStyle = g; c.fill(); }; lit([[-5, -1], [-1.4, -2.4], [-1, 1.4]]); lit([[7.4, -1], [4, -2.6], [3.4, 1.4]]); lit([[-6, 3.6], [-3.4, 4.6], [-2, 3.8], [0, 5.4], [2, 4], [4.4, 5.2], [8, 3], [6, 8.4], [1, 9.6], [-4, 8]]); };
  function pumpkin(x, y, r, hot, t) { ctx.save(); ctx.translate(x, y); ctx.scale(r / 11, r / 11); blitSprite(artSprite('zfpump', 36, 36, 18, 20, lantern, 2), 0, 0); if (hot > 0) { ctx.globalAlpha = Math.min(1, hot); blitSprite(artSprite('zfpumpw', 36, 36, 18, 20, tint(lantern, 'w'), 2), 0, 0); ctx.globalAlpha = 1; } ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(3, -17, 7, -16); ctx.stroke(); ctx.restore(); if (Math.random() < 0.3) FX.sparks(x + r * 0.62, y - r * 1.45, 1, '#ffe08a'); glowEye(x + r * 0.62, y - r * 1.45, r * 0.7, '#ffcf6a', 0.7 + 0.3 * Math.sin(t * 40)); }
  const bucket = c => { solid(c, [[-9.4, -1.6], [-7.8, -17], [7.6, -18.4], [9.8, -3]], '#a7b4c2', { sharp: 1, d: 2, inner: q => { line(q, 'rgba(40,50,70,0.5)', 1, -10, -13, 10, -14.4); line(q, 'rgba(40,50,70,0.5)', 1, -10, -6, 10, -7.2); oval(q, -3, -9, 3, 2.2, 0.3, 'rgba(40,50,70,0.3)'); for (const [x, y, r] of [[-6, -4, 2], [6, -15, 1.6], [1, -4, 1.3]]) oval(q, x, y, r, r * 0.8, 0, 'rgba(160,84,44,0.6)'); } }); line(c, INK, 3.4, -10, -1.8, 10.4, -3.2); line(c, '#d8e2ec', 1.7, -10, -1.8, 10.4, -3.2); c.strokeStyle = '#8a96a6'; c.lineWidth = 1.2; c.beginPath(); c.arc(-0.4, -18, 7, 3.6, 5.8); c.stroke(); for (const x of [2.8, 7.4]) { oval(c, x, -9, x > 5 ? 1.3 : 2.1, 1.6, 0, INK); dot(c, x + 0.3, -9, 0.9, '#ffe08a'); } };

  // the pose from what it is doing
  function walker(z, t) {
    const L = lookOf(z), a = z.act, f = z.face, k = z.kind, s = k === 'brute' ? 1.16 : k === 'behemoth' ? 1.92 : k === 'spitter' ? 1.04 : 1.02 + (z.id % 5) * 0.025;
    const o = { x: z.px, y: z.py, f, s, L, flash: z.flash, walk: z.px * f / (28 * s), lean: 0.13 + Math.sin(z.t * 2.1 + z.id) * 0.05, bob: 0, head: Math.sin(z.t * 1.7 + z.id) * 0.13, jaw: 0.25 + 0.25 * Math.max(0, Math.sin(z.t * 1.3 + z.id * 2)), hands: [[18.6 + Math.sin(z.t * 2.6 + z.id) * 1.6, -25 + Math.sin(z.t * 1.9) * 2.6], [17 + Math.cos(z.t * 2.2 + z.id) * 2, -19 + Math.cos(z.t * 1.6 + z.id) * 3]] };
    o.bob = -Math.abs(Math.sin(o.walk * TAU)) * 1.3 + 0.8; const still = [[4.4, 0], [-4.4, 0]];
    if (L.thin) { o.lean = 0.62; o.bob += 4.4; o.hx = -2; o.head = -0.5; o.hands = [[15 + Math.sin(z.t * 6) * 3, -9 + Math.cos(z.t * 6) * 3], [13 - Math.sin(z.t * 6) * 3, -7 - Math.cos(z.t * 6) * 3]]; o.step = 9; }
    if (L.big) { o.lean = 0.2; o.hands = [[13 + Math.sin(o.walk * TAU) * 4, -10], [12 - Math.sin(o.walk * TAU) * 4, -9]]; }
    const ty = a && a.type;
    if (ty === 'move' && a.kind === 'jump') { const u = a.t / a.dur; o.feet = u < 0.18 ? still : [[-3 - u * 4, -3 - u * 3], [5, -6]]; o.lean = L.thin ? 0.3 : 0.05; o.hands = [[9, -38], [13, -33]]; if (u < 0.18) o.bob += 4; }
    else if (ty === 'move' && a.kind === 'climb') { const q = Math.sin(z.t * 9); o.feet = [[5, -3 - q * 3], [4, -3 + q * 3]]; o.lean = 0.05; o.hands = [[9, -31 + q * 5], [9, -31 - q * 5]]; }
    else if (ty === 'move' && a.kind === 'fall') { o.feet = [[5, -4], [-5, -2]]; o.hands = [[12, -40], [-8, -38]]; o.jaw = 0.9; }
    else if (ty === 'air') { o.rot = z.spin; o.feet = [[7, -3], [-7, -2]]; o.hands = [[14, -30], [-12, -28]]; o.jaw = 1; o.y -= 0; }
    else if (ty === 'dig' || ty === 'chew') {
      const down = ty === 'dig' && a.ty > z.cy, up = ty === 'dig' && a.ty < z.cy, r = z.kind === 'digger' ? 15 : 9 + (z.id % 3), q = Math.sin(z.t * r), q2 = Math.sin(z.t * r + 2.6), y = down ? -3 : up ? -44 : -22;
      o.feet = still; o.lean = down ? 0.75 : up ? -0.1 : 0.22 + q * 0.05; o.hands = [[14 + q * 6, y + q * 6], [14 + q2 * 6, y + 2 + q2 * 6]]; o.head = down ? 0.2 : Math.sin(z.t * r * 0.5) * 0.16; o.jaw = 0.35 + 0.5 * Math.max(0, q2);
      if (L.big) { const h = Math.max(0, q); o.hands = [[14 + h * 5, -12 - h * 26], [12 + h * 5, -10 - h * 26]]; o.lean = 0.1 + (1 - h) * 0.24; }
    } else if (ty === 'wait') o.feet = still;
    if (k === 'bomber') { o.hands = [[9, -45], [3, -45]]; o.lean = 0.02; const q = (z.fuse || 0) / 1.1; o.over = () => { ctx.scale(1, 1); pumpkin(6, -57 - q * 1, 12.4 + q * 2, q > 0 ? 0.5 + 0.5 * Math.sin(z.t * (18 + q * 30)) : 0, t); }; }
    if (k === 'spitter') { const q = ty === 'spit' ? a.t : 0; o.lean = -0.04; o.hands = [[10, -14], [8, -12]]; if (ty !== 'move') o.feet = still; if (q) { const u = clamp(q / 0.75, 0, 1); o.lean = q < 0.75 ? -0.28 * u : 0.3; o.head = q < 0.75 ? -0.5 * u : 0.24; o.jaw = q < 0.75 ? 0.4 * u : 1.3; o.s *= 1 + (q < 0.75 ? u * 0.07 : 0); o.hands = [[4, -11], [3, -9]]; } if (Math.random() < 0.03) FX.splash(z.px + f * 8, z.py - 26, 0.12, '#b8e04a'); }
    if (k === 'behemoth') {
      if (ty === 'dig') { const q = a.t < 0.85 ? easeOut(Math.min(1, a.t / 0.6)) : 1 - Math.min(1, (a.t - 0.85) / 0.08); o.feet = still; o.hands = [[14 - q * 10, -9 - q * 36], [13 - q * 12, -8 - q * 37]]; o.lean = 0.42 - q * 0.6; o.jaw = q; o.head = -0.1; }
      if (ty === 'throw') { const q = a.t; o.feet = still; const u = clamp(q / 0.6, 0, 1); o.hands = q < 0.9 ? [[-2, -10 - u * 35], [4, -10 - u * 35]] : [[17, -30], [16, -26]]; o.lean = q < 0.9 ? -0.2 * u : 0.36; o.jaw = q > 0.8 ? 1 : 0.3; if (q < 0.9 && q > 0.12) o.behind = () => { ctx.save(); ctx.translate(2, -48 - u * 3 + 30 * (1 - u)); ctx.scale(0.55, 0.55); ctx.rotate(1.5 + Math.sin(z.t * 12) * 0.2); ctx.translate(0, 18); const L2 = LOOK[(z.id + Math.floor(z.t / 9)) % 6]; puppetAt({ L: L2, walk: z.t * 2, lean: 0, head: 0.2, jaw: 0.8, hands: [[12, -30], [-9, -28]], flash: 0 }); ctx.restore(); }; }
    }
    if (z.stagger > 0 && ty !== 'air') { o.lean -= 0.34; o.head = -0.4; o.jaw = 0.9; o.hands = [[8, -30 + Math.sin(z.t * 30) * 2], [-8, -26]]; if (z.stagger > 0.4) { ctx.save(); for (let i = 0; i < 3; i++) { const q = t * 5 + i * 2.1; star(z.px + Math.cos(q) * 12, z.py - 46 * s + Math.sin(q) * 4, 3.4); } ctx.restore(); } }
    if (k === 'bucket' && z.arm > 0) o.onHead = w => { blitSprite(artSprite('zfbuck' + w, 34, 34, 17, 27, tint(bucket, w), 1.9), 0.6, 0.6); if (z.arm < z.max * 0.6) line(ctx, '#2a3040', 1, -4, -14, 0, -9, -2, -4); };
    if (k === 'digger') { const lx = z.px + f * 12, ly = z.py - 38; o.over = null; if (Lumen.lamp) Lumen.lamp(lx + f * 26, ly + 4, 70, '#ffeab0', 0.7); glowEye(lx, ly - 2, 13, '#fff0b8', 0.7); }
    o.x -= f * (z.rec || 0) * 0; o.lean += (z.rec || 0) * f * 0.6; o.x += (z.rec || 0) * 7;
    puppet(o);
  }
  function puppetAt(o) { const L = o.L; ctx.save(); const save = o; save.x = 0; save.y = 0; save.f = 1; save.s = 1; puppet(save); ctx.restore(); }

  /* ---------- crows ---------- */
  const crowBody = (c, q) => { const K = '#2f2c40', H = '#4a4660'; solid(c, [[-10, -2], [-19, -4], [-22, 1], [-17, 1], [-20, 4], [-12, 4]], K, { sharp: 1, d: 1 }); solid(c, [[-12, 0], [-7, -7], [3, -8], [9, -3], [6, 5], [-4, 7], [-11, 4]], K, { d: 1.6, inner: w => { ribsBird(w); for (let i = 0; i < 7; i++) line(w, H, 1, -9 + i * 2, -5 + (i % 3) * 2, -6 + i * 2, -2 + (i % 3) * 2); } }); };
  const ribsBird = w => { oval(w, 1, 2.4, 5, 3.4, 0, '#46202c'); for (let i = 0; i < 3; i++) line(w, '#d8cfae', 1, -2 + i * 2.6, 0, -1 + i * 2.6, 4.8); };
  const crowHead = c => { solid(c, [[4, -1.6], [15, 1], [14, 3], [4, 3.4]], '#c9a45a', { sharp: 1, d: 0.8 }); solid(c, [[-5, 4], [-5.6, -3], [0, -7], [6, -4.6], [6.4, 2], [1, 5]], '#35314a', { d: 1.2 }); for (const [x, y, a] of [[-3, -6, -2.3], [-1, -7, -1.9], [1.6, -7, -1.5]]) line(c, INK, 1.7, x, y, x + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4); eye(c, 2.2, -1.6, 1.9, '#ff5a4a'); };
  const crowWing = c => { solid(c, [[-3, 0], [3, 2], [9, -8], [12, -20], [7, -17], [6, -24], [1, -19], [-2, -25], [-4, -17], [-9, -20], [-7, -10]], '#3a3650', { sharp: 1, d: 1.6, inner: q => { for (const [a, b] of [[7, -17], [1, -19], [-4, -17]]) line(q, 'rgba(150,146,190,0.5)', 0.9, 0, -2, a, b); } }); };
  function bird(x, y, f, s, flap, flash, rot, open) {
    const w = flash > 0 ? 'w' : '', S = (n, bx, fn, v) => artSprite('zf' + n + v, ...bx, tint(fn, v), 1.8); ctx.save(); ctx.translate(x, y); ctx.scale(f * s, s); if (rot) ctx.rotate(rot * f);
    ctx.save(); ctx.translate(-3, -4); ctx.rotate(-0.2 + flap * 0.9); ctx.scale(1, 0.55 + 0.45 * Math.abs(flap)); blitSprite(S('cwing', [30, 36, 15, 30], crowWing, w || 'd'), 0, 0); ctx.restore();
    blitSprite(S('cbody', [40, 26, 26, 13], crowBody, w), 0, 0); ctx.save(); ctx.translate(9, -5); ctx.rotate(open ? 0.5 : 0.05); blitSprite(S('chead', [32, 28, 11, 15], crowHead, w), 0, 0); ctx.restore();
    ctx.save(); ctx.translate(1, -3); ctx.rotate(flap > 0 ? flap * 0.5 : 3.14 + flap * 0.5); ctx.scale(1, 0.5 + 0.5 * Math.abs(flap)); blitSprite(S('cwing', [30, 36, 15, 30], crowWing, w), 0, 0); ctx.restore(); ctx.restore();
  }

  /* ---------- Old Tusk ---------- */
  const TUSK = {
    body: [[128, 84, 66, 54], c => {
      solid(c, [[-50, -6], [-60, -18], [-56, -8], [-62, -6], [-50, 2]], '#4e3a34', { d: 0.8 });
      solid(c, [[-46, -28], [-20, -42], [14, -42], [38, -30], [44, -12], [34, 8], [0, 14], [-34, 10], [-50, -8]], '#7b5a4a', { d: 3.4, lw: 3, inner: q => {
        for (let i = 0; i < 90; i++) { const x = -48 + (i * 37) % 92, y = -38 + (i * 23) % 48; line(q, i % 3 ? 'rgba(48,28,26,0.4)' : 'rgba(214,170,130,0.35)', 1.1, x, y, x - 5, y + 3); }
        oval(q, -12, -6, 15, 12, 0.1, '#4c222e'); oval(q, -11, -6, 12, 9.4, 0.1, '#2a121e'); for (let i = 0; i < 5; i++) { c.lineCap = 'round'; q.strokeStyle = '#ddd2b0'; q.lineWidth = 3; q.beginPath(); q.moveTo(-22 + i * 5.4, -17); q.quadraticCurveTo(-17 + i * 5.4, -6, -23 + i * 5.4, 5); q.stroke(); }
        solidTri(q, [[14, -30], [30, -28], [32, -12], [20, -8], [12, -16]], '#6d7f62'); stitch(q, 13, -28, 12, -15, 5); stitch(q, 14, -30, 30, -28, 6); stitch(q, 31, -26, 32, -12, 5);
      } });
      for (let i = 0; i < 15; i++) { const x = -36 + i * 5, y = -33 - Math.sin((i + 2) / 17 * 3.14) * 9; solidTri(c, [[x - 3, y + 4], [x - 8, y - 9 - (i * 5) % 7], [x + 4, y + 3]], i % 2 ? '#3a2a2e' : '#4c383a'); }
      line(c, INK, 5, -6, -38, -24, -72); line(c, '#a8784a', 3, -6, -38, -24, -72); for (const [x, y] of [[-31, -78], [-25, -82], [-19, -80]]) { line(c, INK, 3.4, -24, -70, x, y); line(c, '#b8c2ce', 1.8, -24, -70, x, y); }
    }],
    head: [[82, 66, 26, 36], c => {
      solid(c, [[-6, -20], [-14, -32], [-2, -27], [4, -18]], '#6a4a40', { d: 1.4 }); solid(c, [[-14, -14], [2, -22], [20, -14], [40, -2], [44, 8], [36, 13], [18, 12], [2, 16], [-14, 8]], '#85624f', { d: 3, lw: 3, inner: q => { for (let i = 0; i < 30; i++) { const x = -12 + (i * 17) % 44, y = -16 + (i * 11) % 28; line(q, 'rgba(48,28,26,0.35)', 1, x, y, x - 4, y + 2); } solidTri(q, [[-4, -20], [10, -20], [8, -10], [-2, -8]], '#dfd4b2'); line(q, '#6a5a4a', 1, 2, -19, 4, -14, 1, -9); } });
      solid(c, [[36, -6], [47, -4], [49, 8], [38, 12], [33, 4]], '#c58a80', { d: 1.6 }); oval(c, 41, 0, 2, 3, 0.2, '#3a1420'); oval(c, 45.4, 2, 1.4, 2.6, 0.2, '#3a1420'); eye(c, 13, -5, 3.6, '#ff5a3a'); line(c, INK, 3, 6, -12, 18, -8);
      solid(c, [[24, 10], [30, -4], [40, -16], [38, -4], [33, 11]], '#efe4c4', { d: 1.4 }); solid(c, [[14, 12], [18, 0], [22, -6], [23, 4], [21, 13]], '#d8caa0', { d: 1.2 }); c.strokeStyle = '#d8b04a'; c.lineWidth = 2.2; c.beginPath(); c.arc(43, 11, 4.4, 0.4, 4.4); c.stroke();
    }],
    leg: [[30, 34, 13, 6], c => { solid(c, [[-7, -4], [7, -4], [6, 8], [3, 18], [-4, 18], [-6, 8]], '#6d4e42', { d: 1.6 }); solid(c, [[-5, 17], [4, 17], [7, 25], [-6, 25]], '#2c2228', { sharp: 1, d: 1 }); }],
  };
  function tusk(z, t) {
    const w = z.flash > 0 ? 'w' : '', S = (n, v) => artSprite('zftk' + n + v, ...TUSK[n][0], tint(TUSK[n][1], v), 1.6), run = z.st === 'charge', going = run || z.st === 'in' || z.st === 'back', daz = z.st === 'dazed', aim = z.st === 'aim', ph = z.px * 0.045 * z.face, bob = going ? Math.abs(Math.sin(ph * (run ? 1 : 1.6))) * (run ? 5 : 2) : 0;
    ctx.save(); ctx.translate(z.px, z.py); ctx.scale(z.face * 0.94, 0.94); const pitch = run ? Math.sin(ph * 2) * 0.07 : z.st === 'leap' ? -0.35 + z.s : daz ? 0.05 : aim ? 0.08 : 0; ctx.translate(0, -26 - bob); ctx.rotate(pitch); if (aim) ctx.translate(-4 - Math.sin(z.s * 20) * 0.8, 0);
    const lg = (x, k, v) => { const q = going ? Math.sin(ph * (run ? 2 : 3) + k * 1.7) * (run ? 0.85 : 0.45) : daz ? (k % 2 ? 0.3 : -0.3) : aim && k === 1 ? Math.sin(z.s * 14) * 0.6 - 0.2 : z.st === 'leap' ? (x > 0 ? -0.7 : 0.8) : 0; ctx.save(); ctx.translate(x, 3); ctx.rotate(q); blitSprite(S('leg', v), 0, 0); ctx.restore(); };
    lg(22, 0, w || 'd'); lg(-28, 2, w || 'd'); ctx.save(); ctx.scale(1, 1 + Math.sin(z.t * 3) * 0.012); blitSprite(S('body', w), 0, 0); ctx.restore(); lg(30, 1, w); lg(-36, 3, w);
    ctx.save(); ctx.translate(34, -14); ctx.rotate(run ? 0.34 : aim ? 0.42 : daz ? 0.5 + Math.sin(z.t * 4) * 0.12 : Math.sin(z.t * 2) * 0.05); blitSprite(S('head', w), 0, 0); if (aim && Math.random() < 0.3) FX.smoke(z.px + z.face * 74, z.py - 26, 1, 'rgba(240,240,255,0.5)', 5); ctx.restore();
    if (daz) { ctx.fillStyle = '#ffe08a'; for (let i = 0; i < 5; i++) { const q = t * 4 + i * 1.257; star(46 + Math.cos(q) * 24, -48 + Math.sin(q) * 7, 6); } }
    ctx.restore(); glowEye(z.px + z.face * 46, z.py - 40 - bob, 16, '#ff6a4a', run ? 0.8 : 0.45);
  }

  /* ---------- the Grave Worm ---------- */
  const seg = (c, k) => { solid(c, [[-22, 8], [-25, -2], [-18, -12], [0, -15], [18, -12], [25, -2], [22, 8], [0, 14]], ['#a8697a', '#9c5f74', '#b0717e'][k], { d: 3.4, lw: 3, inner: q => { q.fillStyle = 'rgba(255,214,206,0.22)'; q.fillRect(-10, -20, 14, 40); for (let i = 0; i < 9; i++) oval(q, -20 + (i * 13 + k * 7) % 40, -9 + (i * 7) % 18, 2.6, 1.8, i, 'rgba(76,30,56,0.36)'); line(q, 'rgba(70,26,50,0.55)', 1.8, -25, 3, 0, 9, 25, 3); } }); if (k === 1) { solid(c, [[13, -2], [14, -16], [20, -20], [27, -16], [26, -1]], '#989cac', { d: 1.4 }); line(c, '#4a4c5c', 1.3, 17, -11, 24, -11); line(c, '#4a4c5c', 1.3, 20.4, -15, 20.4, -5); } else for (const s of [-1, 1]) solidTri(c, [[s * 21, 0], [s * 33, -7 + k * 2], [s * 22, 7]], '#ded2b2'); };
  const maw = c => { // looking at you: rings of teeth
    solid(c, [[-27, 8], [-31, -8], [-22, -26], [0, -34], [22, -26], [31, -8], [27, 8], [12, 18], [-12, 18]], '#b87482', { d: 4, lw: 3.2, inner: q => { for (let i = 0; i < 16; i++) oval(q, -26 + (i * 17) % 54, -30 + (i * 11) % 44, 3, 2, i, 'rgba(76,30,56,0.32)'); } });
    oval(c, 0, -7, 21, 19, 0, INK); oval(c, 0, -7, 19, 17, 0, '#7a2440'); oval(c, 0, -6, 13, 11.4, 0, '#4a1230'); oval(c, 0, -5, 7, 6, 0, '#1c0614');
    for (const [r, n, l, o] of [[19, 14, 9, 0], [12.6, 10, 6, 0.3]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + o, x = Math.cos(a) * r, y = -7 + Math.sin(a) * r * 0.9, u = Math.cos(a), v = Math.sin(a) * 0.9; solidTri(c, [[x - v * 2.6, y + u * 2.6], [x + v * 2.6, y - u * 2.6], [x - u * l, y - v * l]], i % 4 === 2 ? '#c9b88a' : '#f0e6c4'); }
    for (const [x, y, r] of [[-19, -25, 2.6], [-11, -30, 3.2], [11, -30, 3.2], [19, -25, 2.6]]) eye(c, x, y, r, '#ffd05a');
  };
  function worm(z, t) {
    const gy = ZFZ.groundY(z.px), x = z.px, w = z.flash > 0 ? 'w' : '';
    if (z.hid) { const s = z.st === 'warn' ? 1 + z.s * 0.5 : 0.9 + Math.sin(t * 9) * 0.05; ctx.save(); ctx.translate(x + (z.st === 'warn' ? Math.sin(t * 60) * 2 : 0), gy); ctx.scale(s, s); blitSprite(artSprite('zfmound', 110, 44, 55, 36, c => { solid(c, [[-46, 5], [-30, -8], [-10, -22], [12, -22], [30, -9], [46, 5]], '#7d5236', { d: 3, inner: q => { for (let i = 0; i < 16; i++) oval(q, -40 + (i * 23) % 80, -16 + (i * 7) % 20, 5, 3.4, i, i % 2 ? '#94643f' : '#5e3c28'); } }); for (const [a, b, r] of [[-34, -4, 5], [-4, -20, 6], [20, -13, 5], [36, 0, 4]]) solid(c, [[a - r, b], [a, b - r], [a + r, b], [a, b + r * 0.7]], '#94643f', { d: 1 }); }, 1.4), 0, 0); ctx.restore(); return; }
    const u = z.st === 'out' ? easeOut(clamp(z.s / 0.34, 0, 1)) : z.st === 'sink' ? 1 - clamp(z.s / 0.55, 0, 1) : 1, H = 146 * u, bite = z.st === 'out' ? Math.max(0, 1 - Math.abs(z.s - 0.42) / 0.16) : 0; ctx.save(); ctx.beginPath(); ctx.rect(x - 130, gy - 300, 260, 302); ctx.clip();
    const at = q => { const k = q * q; return [x + Math.sin(t * 2.1 + q * 2.4) * 20 * k + bite * k * z.face * 34, gy + 18 - H * q * (1 - bite * 0.18 * q) - 0]; };
    for (let i = 0; i < 9; i++) { const q = i / 9.4, [a, b] = at(q), [a2, b2] = at(q + 0.05), k = 1.04 - q * 0.16 + Math.sin(t * 5 - i) * 0.03; ctx.save(); ctx.translate(a, b); ctx.rotate(Math.atan2(a2 - a, b - b2)); ctx.scale(k, k); blitSprite(artSprite('zfseg' + (i % 3) + w, 78, 44, 39, 26, tint(c => seg(c, i % 3), w), 1.5), 0, 0); ctx.restore(); }
    const [a, b] = at(1); ctx.save(); ctx.translate(a, b); ctx.rotate(Math.sin(t * 2.1) * 0.16 + bite * z.face * 0.5); const m = 1 + bite * 0.2 + Math.sin(t * 6) * 0.03; ctx.scale(m, m); blitSprite(artSprite('zfmaw' + w, 76, 68, 38, 42, tint(maw, w), 1.7), 0, 0); ctx.restore(); ctx.restore();
    ctx.fillStyle = '#7d5236'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const q = -38 + i * 9.4, r = 5 + (i * 7) % 5; ctx.beginPath(); ctx.moveTo(x + q - r, gy + 2); ctx.lineTo(x + q - r * 0.3, gy - r); ctx.lineTo(x + q + r * 0.7, gy - r * 0.6); ctx.lineTo(x + q + r, gy + 2); ctx.closePath(); ctx.stroke(); ctx.fillStyle = i % 2 ? '#94643f' : '#6d4530'; ctx.fill(); }
    glowEye(a, b - 8, 46, '#ff5a7a', 0.3);
  }

  /* ---------- the Crow Queen ---------- */
  const QUEEN = {
    body: [[120, 74, 66, 36], c => { solid(c, [[-30, -6], [-58, -14], [-50, -4], [-62, 2], [-50, 6], [-58, 16], [-30, 12]], '#26223a', { sharp: 1, d: 1.6 }); solid(c, [[-36, 2], [-22, -18], [8, -24], [30, -14], [30, 6], [14, 20], [-14, 22], [-32, 14]], '#35304c', { d: 4, lw: 3, inner: q => { for (let i = 0; i < 34; i++) { const x = -32 + (i * 19) % 62, y = -20 + (i * 13) % 38; q.strokeStyle = i % 3 ? 'rgba(120,112,170,0.4)' : 'rgba(16,12,30,0.5)'; q.lineWidth = 1.5; q.beginPath(); q.arc(x, y, 4.4, 0.4, 2.6); q.stroke(); } oval(q, 2, 8, 13, 9, 0, '#4a2030'); for (let i = 0; i < 4; i++) line(q, '#ded2b2', 2.4, -7 + i * 6, 1, -5 + i * 6, 15); } });
      for (let i = 0; i < 7; i++) solidTri(c, [[18 - i * 1.4, -22 + i * 5], [32 + (i % 2) * 3, -26 + i * 6.4], [24, -14 + i * 5]], i % 2 ? '#e8e0cc' : '#cfc6b4'); }],
    head: [[70, 66, 26, 44], c => { solid(c, [[12, -8], [40, -2], [42, 4], [30, 6], [12, 8]], '#d8a84a', { sharp: 0, d: 1.8 }); line(c, '#7a5020', 1.4, 14, 1, 38, 2); solid(c, [[-14, 10], [-16, -8], [-4, -20], [12, -16], [18, -4], [14, 9], [0, 14]], '#3a3454', { d: 2.8, lw: 3 }); eye(c, 7, -5, 4.2, '#ff4a4a'); line(c, INK, 2.6, 0, -13, 13, -9);
      for (let i = 0; i < 5; i++) { const x = -11 + i * 5.4, y = -15 - Math.sin((i + 1) / 6 * 3.14) * 5, h = i === 2 ? 20 : 13 + (i % 2) * 3; solid(c, [[x - 2.4, y + 2], [x - 1.6, y - h * 0.6], [x + 0.6, y - h], [x + 2, y - h * 0.5], [x + 2.6, y + 1]], '#efe6c8', { d: 0.9 }); } solid(c, [[-15, -13], [0, -21], [14, -17], [13, -13], [0, -16.6], [-14, -9]], '#e0b040', { d: 1 }); dot(c, 0, -18.6, 2.4, '#e8405a'); }],
    jaw: [[36, 20, 6, 8], c => solid(c, [[0, -3], [24, -1], [22, 3], [0, 5]], '#b8863a', { d: 1.2 })],
    wing: [[100, 118, 50, 104], c => { const F = [[34, -62], [24, -58], [27, -84], [15, -72], [13, -98], [3, -78], [-4, -98], [-9, -74], [-20, -86], [-20, -62], [-32, -66], [-28, -44]]; solid(c, [[-12, 4], [10, 6], [22, -14], [32, -36], ...F, [-24, -22]], '#2f2a46', { sharp: 1, d: 4, lw: 3, inner: q => { for (const [x, y] of [[27, -84], [13, -98], [-4, -98], [-20, -86], [-32, -66], [34, -62]]) { line(q, 'rgba(140,130,190,0.55)', 1.8, 0, -8, x, y); } q.fillStyle = 'rgba(12,8,26,0.35)'; for (const [x, y, r] of [[8, -46, 4], [-12, -40, 3], [18, -30, 3]]) { circleOn(q, x, y, r); q.fill(); } solidTri(q, [[-20, -24], [20, -30], [24, -14], [10, 8], [-14, 8]], '#454062'); for (let i = 0; i < 16; i++) { q.strokeStyle = 'rgba(150,140,196,0.4)'; q.lineWidth = 1.4; q.beginPath(); q.arc(-14 + (i * 11) % 34, -22 + (i * 7) % 26, 4, 0.4, 2.7); q.stroke(); } } }); }],
  };
  function queen(z, t) {
    const w = z.flash > 0 ? 'w' : '', S = (n, v) => artSprite('zfqn' + n + v, ...QUEEN[n][0], tint(QUEEN[n][1], v), 1.6), sit = z.st === 'perch', fl = sit ? -0.15 + Math.sin(z.t * 2) * 0.04 : Math.sin(z.t * 6.5), y = z.py - 24 - (sit ? 6 : fl * 5), open = sit ? Math.max(0, Math.sin(z.s * 7)) : z.egg !== undefined && z.egg < 0.25 ? 0.8 : 0.1;
    ctx.save(); ctx.translate(z.px, y); ctx.scale(z.face, 1); ctx.rotate(sit ? -0.3 : 0.06);
    const wing = (x, yy, v, far) => { ctx.save(); ctx.translate(x, yy); if (sit) { ctx.rotate(-2.0 + (far ? 0.14 : 0)); ctx.scale(0.72, 0.72); } else { ctx.rotate((fl > 0 ? 0 : 3.14) + (far ? 0.4 : -0.35) + fl * 0.35 * (fl > 0 ? 1 : -1)); ctx.scale(fl > 0 ? 1 : -1, 0.35 + 0.65 * Math.abs(fl)); } blitSprite(S('wing', v), 0, 0); ctx.restore(); };
    wing(-2, -10, w || 'd', true); for (const x of [-6, 6]) { line(ctx, INK, 5, x, 16, x + 3, 29); line(ctx, '#d8a84a', 2.6, x, 16, x + 3, 29); for (const q of [-5, 0, 5]) { line(ctx, INK, 3.4, x + 3, 29, x + 3 + q, 33); line(ctx, '#d8a84a', 1.6, x + 3, 29, x + 3 + q, 33); } } blitSprite(S('body', w), 0, 0);
    ctx.save(); ctx.translate(28, -14); ctx.rotate((sit ? 0.36 : 0) + Math.sin(z.t * 2.4) * 0.07); ctx.save(); ctx.translate(14, 5); ctx.rotate(open * 0.55); blitSprite(S('jaw', w), 0, 0); ctx.restore(); blitSprite(S('head', w), 0, 0); ctx.restore(); wing(-4, -6, w, false); ctx.restore();
    glowEye(z.px + z.face * 36, y - 20, 18, '#ff5a5a', 0.55); if (!sit && Math.random() < 0.05) FX.leaves(z.px, y, 1, ['#35304c', '#26223a']);
  }

  /* ---------- all of them ---------- */
  function draw(z, t) {
    if (z.kind === 'tusk') return tusk(z, t); if (z.kind === 'worm') return worm(z, t); if (z.kind === 'queen') return queen(z, t);
    if (z.kind === 'crow') { const dig = z.act && z.act.type; return bird(z.px, z.py - 8 + (z.rec || 0) * 0, z.face, 1.12, dig ? Math.sin(z.t * 26) * 0.7 : Math.sin(z.t * 13), z.flash, (z.rec || 0) * 0.6, dig && Math.sin(z.t * 14) > 0); }
    walker(z, t);
  }
  // those that fell: thrown back, loose, then dust
  function ghost(g, dt) {
    g.t += dt; const life = g.boss ? 2.6 : 1.9, half = 9;
    if (!g.rest) { g.vy += 1050 * dt; const nx = g.x + g.vx * dt; if (!ZFK.cellAt(Math.floor((nx + Math.sign(g.vx) * half) / T), Math.floor((g.y - 8) / T))) g.x = nx; else g.vx *= -0.3; g.y += g.vy * dt; g.rot += g.vr * dt; const r = Math.floor(g.y / T); if (g.vy > 0 && g.y < ZF.H && ZFK.cellAt(Math.floor(g.x / T), r)) { g.y = r * T; if (g.vy > 220) { FX.dust(g.x, g.y, 0, 5); g.vy *= -0.32; g.vx *= 0.5; g.vr *= 0.4; } else { g.rest = true; g.goal = (Math.round((g.rot - 1.57) / 3.1416) * 3.1416 + 1.57); } } }
    else { g.vx *= Math.exp(-dt * 8); g.rot += (g.goal - g.rot) * Math.min(1, dt * 12); }
    const u = clamp((g.t - life + 0.6) / 0.6, 0, 1); if (u > 0 && Math.random() < 0.5) FX.smoke(g.x + (Math.random() - 0.5) * 24, g.y - 8, 1, g.boss ? 'rgba(150,120,130,0.6)' : 'rgba(150,160,140,0.5)', 7);
    ctx.save(); ctx.globalAlpha = 1 - u; const L = KIND[g.kind] || LOOK[(g.look || 0) % 6], w = Math.sin(g.t * 14) * (g.rest ? 0.1 : 1), z = { kind: g.kind, px: g.x, py: g.y, face: g.face, t: g.t, id: g.id, look: g.look, flash: g.t < 0.07 ? 1 : 0, rec: 0 };
    if (g.kind === 'crow') bird(g.x, g.y - 6, g.face, 1.1, Math.sin(g.t * 20) * (g.rest ? 0.1 : 1), z.flash, g.rot * g.face, true);
    else if (g.kind === 'tusk' || g.kind === 'queen') { ctx.translate(g.x, g.y - 20); ctx.rotate(g.rest ? g.goal > 0 ? 3.14 : -3.14 : g.rot * 0.5); ctx.translate(-g.x, -g.y + 20); if (g.kind === 'tusk') tusk(Object.assign(z, { st: 'dazed', s: 0 }), g.t); else queen(Object.assign(z, { st: 'glide', s: 0 }), g.t); }
    else if (g.kind === 'worm') { worm(Object.assign(z, { st: 'sink', s: Math.min(0.54, g.t * 0.3), hid: false, px: g.x }), g.t * 4); }
    else { const s = g.kind === 'brute' ? 1.16 : g.kind === 'behemoth' ? 1.92 : 1.04, lift = g.rest ? 6 * s : 0; puppet({ x: g.x, y: g.y + lift + (g.rest ? (L.big ? 5 : 3) : 0) * s, f: g.face, s, L, rot: g.rot * g.face, flash: z.flash, walk: 0, lean: -0.1, head: g.rest ? 0.3 : w * 0.4, jaw: 0.8, hands: [[10 + w * 5, -30 - w * 6], [-10 - w * 4, -26 + w * 6]], feet: [[6 + w * 4, -2 + w * 2], [-6 - w * 3, -3]] }); }
    ctx.restore(); return g.t < life;
  }
  return { draw, ghost, puppet, LOOK, KIND, bird, pumpkin, bucket, solid, solidTri, line, dot, oval, tint, glowEye, INK, trace };
})();

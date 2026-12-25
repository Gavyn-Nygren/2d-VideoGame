/* Pip & Bo - World 18: the cove's song, and a string of pennants that World 16 hangs up too. The painters of the four
   Pirate Cove levels are in pirate-pen.js and pirate-things.js (SeaPen), their skies in pirate-scenes.js. */
'use strict';

// pennants on a line from (x0, y0) to (x1, y1): sag px deep, in the colours cols, s = half the width of one
const _gzBunting = (c, x0, y0, x1, y1, sag, cols, s = 7, line = '#5a4038') => { const f = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)], n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (s * 1.7)); c.strokeStyle = line; c.lineWidth = Math.max(0.8, s * 0.13); c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(...f(i / 24)); c.stroke(); if (cols) for (let i = 1; i < n; i++) { const [X, Y] = f(i / n); c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(X - s * 0.6, Y); c.lineTo(X + s * 0.6, Y); c.lineTo(X, Y + s * 1.25); c.fill(); } };

SONGS.shanty = {
  bpm: 126, vol: 0.19, root: 50, scale: 'dorian', swing: 0.12, form: ['A', 'A2', 'B', 'A2', 'C', 'B'],
  inst: { lead: 'flute', bass: 'bass', arp: 'marimba', comp: 'pizz' }, oct: { lead: 1 },
  bass: '0 . 4 . 0 . 4 3', comp: '. x x . x x . x', arp: '0 2 1 . 2 1 3 .',
  drums: { k: 'x.....x.x.....x.', s: '....x.......x..x', z: 'x.xxx.x.x.xxx.x.' },
  sec: {
    A: { ch: [0, 0, 6, 0], lead: ['4 4 2 4 7 - 4 -', '5 4 2 0 2 - - .', '3 3 1 3 6 - 3 -', '4 - 2 1 0 - - .'] },
    A2: { ch: [0, 3, 6, 0], lead: ['7 7 4 7 9 - 7 -', '10 9 7 5 7 - - .', '8 6 5 3 5 - 6 -', '4 2 1 2 0 - - .'] },
    B: { ch: [3, 0, 3, 6], lead: ['10 - 7 5 7 - 10 -', '9 - 7 4 7 - - .', '10 - 12 10 7 - 5 -', '6 5 3 1 3 - - .'], drums: { k: 'x...x...x...x...', s: '....x..x....x.xx', z: 'xxxxxxxxxxxxxxxx' } },
    C: { ch: [5, 6, 0, 0], lead: ['9 . 7 . 5 . 7 .', '8 . 6 . 5 . 3 .', '4 - 7 - 9 - 11 -', '11 - 9 7 4 - - .'], drums: { k: 'x.......x.......', D: 'x..x..x...x..x..' } },
  },
};

#!/usr/bin/env node
// 5-4 Rising Lava: builds the five parts of the climb and writes js/levels/world5/rising-lava-map.js (the level def).
// The parts are laid out here with a few drawing calls in "height" coordinates (h = rows above the part's floor, the
// floor is h 0), so a flight of steps is one line instead of a dozen hand-typed map rows. The game stacks the parts on
// top of each other into one tall map (lavaStack in rising-lava.js). Edit this file, then run
//   node tools/w5/lava-towers.js          (writes the map file and prints the towers)
//   node tools/w5/lava-check.js           (checks every flight can be climbed and no one can skip a partner's press)
// Map chars: see the header of js/levels/world5/rising-lava.js.
'use strict';
const fs = require('fs'), path = require('path');

// a part whose top walkway is a plank row at height `top`. How it goes on from there (`join`):
//   'lift'  a round stone lies in the walkway (columns 14-17): with both on it, it shoots up a shaft into the next part
//   'open'  the walkway is the floor of the next part
//   'ride'  as 'lift', but the stone is wider (columns 12-19) and chained down until both star buttons are pressed
function tower(top, join = 'lift') {
  const N = top + (join === 'open' ? 1 : 5), g = [];
  for (let r = 0; r < N; r++) g.push(Array.from({ length: 32 }, (_, c) => (c === 0 || c === 31 || (r === 0 && join === 'lift') ? '#' : '.')));
  const row = h => N - 1 - h;
  const T = {
    N, top,
    set(c, h, ch) {
      if (c < 0 || c > 31 || h < 0 || h >= N) throw new Error('off the map: ' + c + ',' + h);
      const cur = g[row(h)][c];
      if (cur !== '.' && cur !== ch && !(ch === '#' && cur === '#')) throw new Error(`cell ${c},${h} already '${cur}', wanted '${ch}'`);
      g[row(h)][c] = ch;
    },
    fill(c0, c1, h, ch) { for (let c = c0; c <= c1; c++) T.set(c, h, ch); },
    rock(c0, c1, h) { T.fill(c0, c1, h, '#'); },
    plank(c0, c1, h) { T.fill(c0, c1, h, '='); },
    wall(c, h0, h1, w = 1) { for (let h = h0; h <= h1; h++) for (let k = 0; k < w; k++) T.set(c + k, h, '#'); },
    // 2-wide steps of group G: [[c, h], ...] (each step covers columns c and c+1); w: width
    steps(G, list, w = 2) { for (const [c, h, ww] of list) for (let k = 0; k < (ww || w); k++) T.set(c + k, h, G); },
    // a permanent colour pad (solid for its owner only): '{' Pip's orange, '}' Bo's blue
    pad(owner, c0, c1, h) { T.fill(c0, c1, h, owner ? '}' : '{'); },
    btn(ch, c, h) { T.set(c, h + 1, ch); },           // a button standing on the surface at height h
    spawn(k, c, h) { T.set(c, h + 1, String(k + 1)); },
    star(k, c, h) { T.set(c, h + 1, k ? '>' : '<'); },
    ice(c, h) { T.set(c, h, '+'); },                  // an ice pop in the cell at height h
    gem(...list) { T.gem2.push(...list); },           // gems, each in the cell at height h
    // gems on every step of a flight (or on some of them: idx)
    gems(list, w = 2, dc = 0) { for (const [c, h, ww] of list) T.gem2.push([c + ((ww || w) - 1) / 2 + dc, h + 1]); }, gem2: [],
    slab(c0, c1, h) { T.fill(c0, c1, h, '%'); },      // a loose slab: it falls into the lava behind you
    // a team checkpoint on the surface at height h (the whole row counts); Pip's and Bo's spots
    cp(h, pipC, boC) { T.set(pipC, h + 1, '('); T.set(boC, h + 1, ')'); },
    rows() { return g.map(r => r.join('')); },
    row,
  };
  return T;
}

/* ===================== 1: The Old Stairs (29 rows) ===================== */
function oldStairs() {
  const t = tower(29);
  t.rock(1, 30, 0);
  // --- rows 0-13: two shafts with a wall between (Pip left, Bo right). Pip's button builds Bo's first steps ---
  t.wall(15, 1, 12, 2);
  t.spawn(0, 3, 0); t.spawn(1, 28, 0);
  t.btn('a', 7, 0);                                   // Pip's: blue steps up Bo's shaft
  t.steps('A', [[18, 2], [21, 4]]); t.gems([[18, 2], [21, 4]]);
  t.rock(25, 30, 6); t.btn('o', 29, 6);               // Bo's: orange steps up Pip's shaft
  t.steps('O', [[12, 2], [9, 4]]); t.gems([[12, 2], [9, 4]]);
  t.rock(1, 6, 6); t.btn('b', 2, 6);
  t.steps('B', [[28, 8], [25, 10]]); t.gems([[28, 8], [25, 10]]);   // Bo up to the checkpoint planks
  t.plank(1, 30, 13); t.btn('p', 20, 13);
  t.steps('P', [[2, 8], [5, 10]]); t.gems([[2, 8], [5, 10]]);       // Pip up to the checkpoint
  t.cp(13, 8, 24);
  // --- rows 13-29: the wall ends and the routes swap sides, right through each other's steps ---
  t.btn('c', 5, 13); t.btn('q', 26, 13);
  t.steps('C', [[18, 15], [14, 17], [11, 19], [8, 21]]);   // Bo goes up to the left
  t.steps('Q', [[12, 15], [16, 17], [19, 19], [22, 21]]);  // Pip goes up to the right
  t.gem([15, 20], [16, 20], [12, 21], [19, 21]);
  t.rock(1, 6, 23); t.btn('r', 2, 23);
  t.rock(25, 30, 23); t.btn('d', 29, 23);
  t.steps('D', [[4, 25], [7, 27]]); t.gems([[4, 25], [7, 27]]);
  t.steps('R', [[26, 25], [23, 27]]); t.gems([[26, 25], [23, 27]]);
  t.plank(1, 30, 29);
  return t;
}

/* ===================== 2: The Hall of Masks (38 rows) ===================== */
function hallOfMasks() {
  const t = tower(38);
  t.rock(1, 30, 0);
  // --- rows 0-12: both press at once, then two long stairs that cross in the middle ---
  t.btn('a', 4, 0); t.btn('o', 27, 0);
  t.steps('A', [[23, 2], [20, 4], [17, 6], [14, 8], [11, 10]]);   // Bo: up to the left
  t.steps('O', [[7, 2], [10, 4], [13, 6], [16, 8], [19, 10]]);    // Pip: up to the right
  t.gem([24, 3], [21, 5], [7, 3], [10, 5], [15, 9], [16, 9], [11, 11], [20, 11]);
  t.rock(1, 8, 12); t.rock(23, 30, 12);
  t.cp(12, 28, 3);
  // --- rows 12-25: the zipper. Each press makes the next flight for the other one, so you take turns ---
  t.btn('b', 30, 12);
  t.steps('B', [[9, 15], [12, 17]]); t.pad(1, 14, 15, 19); t.btn('q', 14, 19);
  t.steps('Q', [[21, 15], [18, 17]]); t.pad(0, 16, 17, 19); t.btn('c', 17, 19);
  t.steps('C', [[17, 21], [20, 23]]);
  t.steps('R', [[13, 21], [10, 23]]);
  t.ice(2, 15); t.gem([29, 15], [1, 15]);              // a jump up the side wall
  t.gem([9, 16], [22, 16], [21, 24], [10, 24]);
  t.plank(1, 30, 25); t.btn('r', 23, 25);
  t.btn('f', 29, 25); t.btn('u', 2, 25);
  t.cp(25, 26, 5);
  // --- rows 25-38: the double helix, past two stone masks that breathe fire across the upper steps ---
  t.steps('F', [[10, 28], [13, 30], [16, 32], [19, 34], [22, 36]]);   // Bo: up to the right
  t.steps('U', [[18, 28], [15, 30], [12, 32], [9, 34], [6, 36]]);     // Pip: up to the left
  t.gem([10, 29], [19, 29], [14, 33], [17, 33], [6, 37], [23, 37]);
  t.ice(15, 34);
  t.plank(1, 30, 38);
  return t;
}

/* ===================== 3: The Old Machine (48 rows) ===================== */
// hold plates: o b p c q r f (the steps are there only while the owner stands on the plate)
function oldMachine() {
  const t = tower(48);
  t.rock(1, 30, 0);
  // --- rows 0-14: Bo holds a plate, Pip climbs across to a button that builds Bo's way up ---
  t.btn('o', 27, 0);                                                  // Bo's plate: Pip's steps
  t.steps('O', [[5, 2], [8, 4], [11, 6], [14, 8], [17, 10]]);
  t.gem([5, 3], [8, 5], [11, 7], [14, 9], [18, 11]);
  t.rock(20, 25, 12); t.btn('a', 24, 12);                             // Pip's button: Bo's steps
  t.steps('A', [[24, 3], [21, 5], [18, 7], [15, 9], [12, 11]]);
  t.gem([25, 4], [22, 6], [12, 12]);
  t.plank(1, 30, 14);
  t.cp(14, 22, 13);
  // --- rows 14-33: the relay. Hold, cross, hold, cross; every plate sits on a ledge ---
  t.btn('b', 29, 14);                                                 // Pip holds: Bo goes up to the left
  t.steps('B', [[9, 16], [6, 18]]); t.rock(1, 5, 20); t.btn('p', 2, 20);
  t.steps('P', [[26, 16], [23, 18], [20, 20], [17, 22]]); t.rock(11, 16, 24); t.btn('c', 13, 24);
  t.steps('C', [[6, 23], [9, 25], [12, 27], [15, 29]]); t.rock(18, 22, 31); t.btn('q', 20, 31);
  t.steps('Q', [[9, 26], [6, 28], [3, 30]]);
  t.gem([9, 17], [6, 19], [27, 17], [24, 19], [18, 23], [12, 28], [16, 30], [6, 29], [3, 31]);
  t.plank(1, 30, 33);
  t.cp(33, 6, 22);
  // --- rows 33-48: hold and dash. Long bridges; the button in the middle builds the holder's way on ---
  t.btn('r', 28, 33);                                                 // Bo holds: Pip's step and bridge
  t.steps('R', [[4, 35], [7, 37, 7]]); t.btn('e', 10, 37);            // Pip's button on the bridge: Bo's way up
  t.steps('E', [[26, 35], [23, 37]]);
  t.rock(16, 21, 39); t.btn('f', 17, 39);                             // Pip holds: Bo's step and bridge
  t.steps('F', [[13, 41], [4, 43, 7]]); t.btn('s', 7, 43);            // Bo's button on the bridge: Pip's way up
  t.rock(1, 2, 45);
  t.steps('S', [[22, 42], [25, 44], [28, 46]]);
  t.gem([4, 36], [8, 38], [12, 38], [26, 36], [24, 38], [13, 42], [9, 44], [5, 44], [22, 43], [26, 45]);
  t.ice(8, 46);
  t.plank(1, 30, 48);
  return t;
}

/* ===================== 4: Run! (26 rows) ===================== */
// no buttons: loose slabs, room for both on each, and the lava right behind
function runForIt() {
  const t = tower(26, 'open');
  t.rock(1, 13, 0); t.rock(18, 30, 0); t.fill(14, 17, 0, '#');
  t.slab(6, 10, 2); t.slab(21, 25, 2);
  t.slab(1, 5, 4); t.slab(26, 30, 4);
  t.slab(7, 10, 6); t.slab(21, 24, 6);
  t.slab(12, 19, 8);
  t.slab(21, 25, 10); t.rock(25, 30, 12); t.cp(12, 27, 29); t.slab(18, 22, 14);
  t.slab(12, 17, 15); t.slab(6, 10, 17); t.slab(1, 4, 19); t.slab(6, 10, 21); t.slab(12, 17, 22); t.slab(19, 23, 24);
  t.gem([3, 5], [28, 5], [8, 7], [22, 7], [15, 10], [16, 10], [23, 11], [28, 13], [21, 15], [14, 17], [8, 18], [2, 20], [8, 22], [15, 24], [21, 25]);
  t.plank(1, 30, 26);
  return t;
}

/* ===================== 5: The Crater (34 rows) ===================== */
function crater() {
  const t = tower(34, 'ride');
  // --- rows 0-15: quick leapfrog, a button every flight, while the volcano throws rocks ---
  t.cp(0, 9, 19);
  t.btn('a', 13, 0);
  t.steps('A', [[17, 2]]);
  t.rock(20, 25, 4); t.btn('o', 24, 4);
  t.steps('O', [[10, 2], [7, 4], [4, 6]]);
  t.rock(1, 3, 8); t.btn('b', 1, 8);
  t.steps('B', [[27, 6], [24, 8], [21, 10]]);
  t.rock(14, 18, 12); t.btn('p', 15, 12);
  t.steps('P', [[6, 10], [9, 12]]);
  t.gem([17, 3], [10, 3], [4, 7], [28, 7], [21, 11], [6, 11], [10, 13]);
  t.plank(1, 30, 15); t.btn('d', 2, 15); t.btn('s', 29, 15);
  t.cp(15, 9, 22);
  // --- rows 15-27: up to two pads, press together, cross over ---
  t.steps('D', [[26, 17], [23, 19]]); t.pad(1, 18, 20, 21); t.btn('t', 20, 21);
  t.steps('S', [[4, 17], [7, 19]]); t.pad(0, 10, 12, 21); t.btn('e', 10, 21);
  t.steps('E', [[16, 23], [12, 25]]);
  t.steps('T', [[14, 23], [17, 25]]);
  t.gem([27, 18], [4, 18], [23, 20], [8, 20], [15, 24], [12, 26], [18, 26], [15, 25]);
  t.plank(1, 30, 27); t.btn('g', 3, 27);
  t.cp(27, 8, 24);
  // --- rows 27-34: the rim. One last leapfrog, then both star buttons break the chains of the sun stone ---
  t.steps('G', [[25, 29], [22, 31]]);
  t.steps('V', [[4, 29], [7, 31]]);
  t.gem([25, 30], [23, 32], [4, 30], [8, 32]);
  t.plank(1, 30, 34); t.btn('v', 29, 34);
  t.star(0, 4, 34); t.star(1, 27, 34);
  for (const h of [35, 36, 37]) { t.set(11, h, '@'); t.set(20, h, '@'); }
  for (let c = 11; c <= 20; c++) t.set(c, 38, '@');
  return t;
}

// per part: name and line for its title card, lava rules, hold plates, stone masks [side, height of the fire, reach in
// tiles, start of its beat], signs [x px, height h of the surface they hang above, text]
const PARTS = [
  { key: 'stairs', build: oldStairs, name: 'The Old Stairs', sub: '', lava: { delay: 7, speed: 14 },
    signs: [[150, 2.2, 'Pip: step on your button!'], [810, 2.2, 'Bo: climb, then press yours']] },
  { key: 'masks', build: hallOfMasks, name: 'The Hall of Masks', sub: 'Press together, then climb', lava: { delay: 5, speed: 18 },
    masks: [[0, 35, 12, 0], [1, 35, 12, 2.4]] },
  { key: 'machine', build: oldMachine, name: 'The Old Machine', sub: 'Chain plates only work while you stand on them', holds: 'obpcqrf',
    lava: { delay: 5, speed: 17, surge: { every: 8, warn: 1.5, time: 0.7, speed: 70 } } },
  { key: 'run', build: runForIt, join: 'open', name: 'Run!', sub: '', lava: { delay: 1.6, speed: 42, catchGap: 200, catchMul: 1.8, catchMax: 270, startGap: 130, chase: 1 } },
  { key: 'crater', build: crater, join: 'ride', name: 'The Crater', sub: 'Look out, falling rocks!', lava: { delay: 4, speed: 20, rocks: 4.2 } },
];

// a small JS literal: { key: 'text', n: 1, sub: { ... } }
const q = v => "'" + String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const lit = v => (Array.isArray(v) ? '[' + v.map(lit).join(', ') + ']' : v && typeof v === 'object' ? '{ ' + Object.entries(v).map(([k, x]) => k + ': ' + lit(x)).join(', ') + ' }' : typeof v === 'string' ? q(v) : String(v));
// the level def file the game loads (after js/levels/world5/rising-lava.js)
function writeMapFile() {
  const out = [];
  out.push('/* Pip & Bo - Level 5-4 Rising Lava: the five parts of the climb (rules: js/levels/world5/rising-lava.js). */');
  out.push("'use strict';");
  out.push('');
  out.push('/* Made by tools/w5/lava-towers.js: edit the parts there and run it again (then node tools/w5/lava-check.js).');
  out.push('   Rows are top first; the comment after each row is its height above the floor of its part. `gems` are');
  out.push('   [column, height]. The map letters are explained in rising-lava.js. */');
  out.push('const LAVA_PARTS = [');
  PARTS.forEach((tw, i) => {
    const t = tw.build(), rows = t.rows(), gems = t.gem2;
    for (const [c, h] of gems) for (const x of [Math.floor(c), Math.ceil(c)]) if (rows[t.N - 1 - h][x] !== '.') console.log(`   ${tw.key}: the gem at ${c},${h} is in '${rows[t.N - 1 - h][x]}'`);
    out.push(`  { // ---------- ${i + 1}: ${tw.name} (${t.top} rows to climb) ----------`);
    out.push(`    key: ${q(tw.key)}, name: ${q(tw.name)}, sub: ${q(tw.sub)}, top: ${t.top}, join: ${q(tw.join || 'lift')}, holds: ${q(tw.holds || '')},`);
    out.push(`    lava: ${lit(tw.lava)},`);
    out.push(`    masks: ${lit(tw.masks || [])}, signs: ${lit(tw.signs || [])},`);
    out.push(`    gems: ${lit(gems)},`);
    out.push('    map: [');
    rows.forEach((r, k) => out.push(`      '${r}', // ${t.N - 1 - k}`));
    out.push('    ] },');
  });
  out.push('];');
  out.push('');
  out.push("Object.assign(LEVELS.find(l => l.name === 'Rising Lava'), {");
  out.push("  ownStep: true, big: true, noTiles: true, ownArt: '=ou', cam: { zoom: 0.96, min: 0.8, look: 0, pad: [40, 100], leash: false, y: 0.54 }, passPartners: true, recordName: 'Rising Lava 2',");
  out.push("  theme: { scene: 'lava1', terrain: 'castle', grass: '#c9a274', grassDark: '#8a6548', stone: '#5b4148', stoneLight: '#7a5a58', stoneEdge: '#2b1d28' },");
  out.push("  scenes: ['lava1', 'lava2', 'lava3', 'lava4', 'lava5', 'lava6', 'lava7'],");
  out.push("  legend: { down: 'drop · hold: hop back', padDown: 'down drops, hold: back' },");
  out.push("  tip: 'Each button makes steps for your partner. Climb out before the lava gets you! Stuck? Hold down for a second to hop back.',");
  out.push('  switches: {}, signs: [], map: lavaBlank(LAVA_PARTS),');
  out.push('});');
  const file = path.resolve(__dirname, '..', '..', 'js', 'levels', 'world5', 'rising-lava-map.js');
  fs.writeFileSync(file, out.join('\n') + '\n');
  return file;
}

if (require.main === module) {
  for (const tw of PARTS) {
    const t = tw.build();
    console.log('--- ' + tw.key + ' (' + t.N + ' rows, ' + t.gem2.length + ' gems)');
    if (process.argv.includes('--show')) t.rows().forEach((r, i) => console.log(r + '  h' + String(t.N - 1 - i).padStart(2)));
  }
  console.log('wrote ' + writeMapFile());
}
module.exports = { PARTS, tower };

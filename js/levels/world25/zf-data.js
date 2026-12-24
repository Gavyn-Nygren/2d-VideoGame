/* Pip & Bo - 25-1 Defend the Heart: the numbers, the farm's ground and the list of waves (mode 'zombiefort').
   The rules are in the header of defend-the-heart.js. Everything here can be tuned without touching the code. */
'use strict';

const ZF = {
  cols: 48, rows: 26,             // the whole farm, in cells of T px (the camera shows a part of it)
  ground: 14, bedRow: 24, ceilRow: 3,
  heart: { c0: 23, c1: 24, r0: 12, r1: 13 }, pads: { guns: 21, turret: 26, row: 13 }, footing: [20, 27], // (footing: the first and last column of the old stones under the heart and the stalls, and of the spur of bedrock that carries them)
  lanes: [0, 1, 46, 47],
  // the first solid row of every column: a graveyard hill on the left, the road's bank on the right, flat in between
  surf: [12, 12, 12, 13, 13, 13].concat(new Array(36).fill(14), [13, 13, 13, 12, 12, 12]),
  // where dirt turns to stone
  stone: [16, 16, 15, 15, 16, 17, 17, 17, 16, 16, 16, 16, 16, 17, 17, 16, 16, 16, 16, 17, 17, 17, 17, 16, 16, 17, 17, 17, 17, 16, 16, 16, 17, 17, 16, 16, 16, 16, 16, 17, 17, 16, 16, 15, 15, 15, 16, 16],
  // hollows with a chest each: [first col, first row, last col, last row]
  caves: [[5, 20, 9, 21], [38, 19, 41, 21], [16, 22, 18, 22]],
  chests: [{ x: 8, y: 21, coins: 30, iron: 4, gem: 1 }, { x: 39, y: 21, turret: 1, iron: 6 }],
  // [col, row, what]: gold is worth coins, iron makes metal, a gem charges the heart
  ores: [[11, 17, 'gold'], [12, 18, 'gold'], [10, 19, 'iron'], [11, 19, 'iron'], [4, 18, 'iron'], [3, 19, 'gold'], [13, 21, 'gem'], [14, 20, 'iron'], [15, 19, 'gold'],
    [18, 20, 'iron'], [19, 20, 'iron'], [19, 22, 'gem'], [19, 18, 'gold'], [12, 23, 'gold'], [7, 23, 'gem'], [3, 22, 'iron'],
    [36, 17, 'gold'], [35, 18, 'gold'], [37, 19, 'iron'], [36, 19, 'iron'], [43, 18, 'iron'], [44, 19, 'gold'], [34, 21, 'gem'], [33, 20, 'iron'], [32, 19, 'gold'],
    [29, 20, 'iron'], [28, 20, 'iron'], [28, 22, 'gem'], [28, 18, 'gold'], [35, 23, 'gold'], [41, 23, 'gem'], [44, 22, 'iron'], [30, 23, 'iron'], [17, 23, 'iron']],
  oreGives: { gold: { coins: 5 }, iron: { iron: 1 }, gem: { gem: 1 } },
  trees: [9, 12, 15, 18, 29, 32, 35, 38], treeWood: 5, regrow: 60, chopRep: 0.32,
  grace: 300, breakT: 30, readyHold: 1.6,
  holdBuild: 0.26, buildRep: 0.2, holdBuy: 0.45, stoneHits: 3,
  start: { dirt: 10, wood: 10, stone: 0, iron: 0, coins: 10 },
  kinds: {
    dirt: { hp: 2, next: 'wood', name: 'Sandbag' }, wood: { hp: 5, next: 'stone', name: 'Wood' },
    stone: { hp: 10, next: 'metal', name: 'Stone' }, metal: { hp: 20, next: 'crystal', name: 'Metal', coins: 6 },
    crystal: { hp: 40, name: 'Crystal', coins: 14 },
    turret: { hp: 10, name: 'Turret' }, bed: { hp: Infinity, name: 'Bedrock' },
  },
  heartMax: 100, toughHeart: { waves: 8, hp: 10, more: 2 }, // (up to that wave zombies take at most hp + more * wave HP a second, all of them together)
  playerHp: 100, invuln: 0.9, regen: 5, regenAfter: 4, respawn: 4, knockV: 340, climbV: 185,
  // arm: extra HP of a bucket that has to go first. air: it flies
  zombies: {
    walker: { hp: 3,  speed: 1.45, dig: 1.0, jump: 2, dps: 4,  hit: 12, coins: 2,  field: 'w', name: 'zombie' },
    bucket: { hp: 3,  speed: 1.3,  dig: 1.1, jump: 2, dps: 4,  hit: 12, coins: 3,  field: 'w', arm: 4, name: 'bucket head' },
    digger: { hp: 3,  speed: 1.2,  dig: 2.6, jump: 2, dps: 4,  hit: 10, coins: 3,  field: 'd', name: 'digger' },
    leaper: { hp: 2,  speed: 1.9,  dig: 0.8, jump: 4, dps: 3,  hit: 10, coins: 3,  field: 'h', name: 'leaper' },
    crow:   { hp: 1.5, speed: 3.4, dig: 1.6, jump: 0, dps: 2.5, hit: 8, coins: 3,  air: true, name: 'crow' },
    bomber: { hp: 2,  speed: 1.35, dig: 1.0, jump: 2, dps: 3,  hit: 10, coins: 4,  field: 'w', name: 'pumpkin bomber' },
    brute:  { hp: 13, speed: 0.95, dig: 2.4, jump: 2, dps: 8,  hit: 25, coins: 8,  field: 'w', name: 'brute' },
    spitter: { hp: 5, speed: 1.1,  dig: 0.9, jump: 2, dps: 3,  hit: 10, coins: 5,  field: 'w', name: 'spitter' },
    tusk:   { hp: 34, speed: 1, dig: 1, jump: 0, dps: 9, hit: 28, coins: 45, boss: 'Old Tusk', name: 'Old Tusk' },
    worm:   { hp: 44, speed: 1, dig: 1, jump: 0, dps: 9, hit: 24, coins: 60, boss: 'The Grave Worm', name: 'the Grave Worm' },
    behemoth: { hp: 74, speed: 0.72, dig: 1, jump: 2, dps: 14, hit: 35, coins: 80, field: 'w', boss: 'The Behemoth', name: 'the Behemoth' },
    queen:  { hp: 60, speed: 1, dig: 1, jump: 0, dps: 8, hit: 20, coins: 90, air: true, boss: 'The Crow Queen', name: 'the Crow Queen' },
  },
  bosses: ['tusk', 'worm', 'behemoth', 'queen'], bossEvery: 4,
  // the first wave each kind comes in, and what its card says
  first: { walker: 1, bucket: 2, digger: 3, leaper: 5, crow: 6, bomber: 7, brute: 9, spitter: 10 },
  card: {
    bucket: ['Bucket heads', 'Shoot the bucket off first'], digger: ['Diggers', 'They tunnel under your wall'], leaper: ['Leapers', 'They jump 4 blocks. Build higher!'],
    crow: ['Crows', 'They fly over. A roof stops them'], bomber: ['Pumpkin bombers', 'Pop them far from your wall'], brute: ['Brutes', 'Big, slow and very strong'], spitter: ['Spitters', 'They lob slime over walls'],
    tusk: ['Old Tusk', 'Dazed when he hits a wall. Shoot!'], worm: ['The Grave Worm', 'Watch the ground move'], behemoth: ['The Behemoth', 'He throws zombies over walls'], queen: ['The Crow Queen', 'She rests on your tallest tower'],
  },
  // downPen: extra planning cost to dig DOWN, so most zombies go over or through a wall, not under it
  fields: { w: { jump: 2, digW: 3, downPen: 10 }, h: { jump: 4, digW: 3, downPen: 10 }, d: { jump: 2, digW: 0.6, downPen: 1 } },
  // aim: how far (radians) a shot turns by itself toward a zombie in front
  guns: [
    { name: 'Pistol', cd: 0.36, dmg: 1, kind: 'bullet', v: 780, life: 0.9, kick: 3 },
    { name: 'SMG', cd: 0.5, burst: 4, gap: 0.06, dmg: 0.9, kind: 'bullet', v: 820, life: 0.8, jitter: 0.07, kick: 2 },
    { name: 'Shotgun', cd: 0.62, dmg: 1, kind: 'pellet', v: 740, life: 0.4, pellets: 7, spread: 0.36, kick: 9 },
    { name: 'Laser rifle', cd: 0.45, dmg: 4, kind: 'laser', v: 1400, life: 0.75, pierce: true, kick: 5 },
    { name: 'Rocket launcher', cd: 0.85, dmg: 6, kind: 'rocket', v: 520, life: 1.6, splash: 70, kick: 12 },
    { name: 'Storm gun', cd: 0.6, dmg: 5, kind: 'storm', v: 0, life: 0, chain: 5, reach: 330, hop: 130, kick: 6 },
    { name: 'Chicken cannon', cd: 1.0, dmg: 14, kind: 'chicken', v: 380, life: 5, splash: 96, kick: 14 },
  ],
  aim: 0.6, aimLow: 0.42,
  gunCost: [0, 12, 25, 45, 70, 110, 160], turretCost: 15, turretMax: 6, turretRange: 300,
  // turret levels: seconds between shots, damage; the price of the next level
  turrets: [{ cd: 1.05, dmg: 1 }, { cd: 0.66, dmg: 1, cost: 25 }, { cd: 0.6, dmg: 1.7, cost: 55 }],
  repairCost: 8, repairHp: 20, upCoins: { wood: 2, stone: 3 }, // an upgrade paid in coins when the team has no wood or stone
  // the heart blast: sparks of beaten zombies fill it; then hold down + action by the heart
  blast: { need: 24, more: 6, r: 420, dmg: 9, stun: 2.4 },
  // supply plane: in the first build time at these seconds left, then in every second break
  drops: [212, 96], loot: ['turret', 'iron', 'coins', 'medkit', 'stone', 'turret', 'coins', 'iron'],
  medal: { gold: 12, silver: 8 },
  idleAfter: 15, newsLife: 3.6, overT: 6.2,
};
ZF.W = ZF.cols * 30; ZF.H = ZF.rows * 30;

// one wave of the endless list: how many of each kind, how much tougher they are (wave n, from 1), and its weather
function zfWaveSpec(n) {
  const boss = n % ZF.bossEvery === 0, count = Math.round((4 + 3 * n + 0.14 * n * n) * (boss ? 0.6 : 1)), mix = {}, on = k => n >= ZF.first[k];
  const w = { walker: 1, bucket: on('bucket') ? 0.35 : 0, digger: on('digger') ? 0.3 : 0, leaper: on('leaper') ? 0.28 : 0, crow: on('crow') ? 0.22 : 0, bomber: on('bomber') ? 0.16 : 0,
    brute: on('brute') ? Math.min(0.35, 0.02 + 0.016 * n) : 0, spitter: on('spitter') ? 0.14 : 0 };
  const fresh = Object.keys(ZF.first).find(k => ZF.first[k] === n && n > 1);
  if (fresh) w[fresh] = Math.max(0.75, w[fresh]); // the wave a kind is new, there are plenty of them
  const sum = Object.values(w).reduce((a, b) => a + b, 0);
  let left = count;
  for (const k in w) if (k !== 'walker') { mix[k] = Math.round(count * w[k] / sum); left -= mix[k]; }
  mix.walker = Math.max(1, left);
  let bosses = [];
  if (boss) { const b = n / ZF.bossEvery - 1; bosses = b < 4 ? [ZF.bosses[b]] : [ZF.bosses[b % 4], ZF.bosses[(b + 2) % 4]]; }
  const up = Math.pow(1.06, Math.max(0, n - 9)); // (after the first evenings it grows faster and faster: nobody holds out for ever)
  return {
    mix, bosses, fresh, count: Object.values(mix).reduce((a, b) => a + b, 0) + bosses.length,
    hpK: (1 + 0.16 * (n - 1)) * up, bossK: (1 + 0.09 * Math.max(0, n - 4)) * up, digK: (1 + 0.14 * (n - 1)) * up, spdK: Math.min(1.6, 1 + 0.03 * (n - 1)), dpsK: 1 + 0.05 * (n - 1),
    gap: Math.max(0.3, 2.2 - 0.15 * n),
    sky: boss ? 'blood' : n % 4 === 3 ? 'storm' : 'night',
  };
}

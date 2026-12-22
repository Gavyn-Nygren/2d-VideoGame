/* Pip & Bo - 25-1 Defend the Heart: its sounds. Guns are a crack of noise over a low thump, dead things are low and wet,
   the farm's own things are wood, earth and iron. */
'use strict';
{
  const E = Sfx.extra, add = (n, fn) => { E['zombiefort' + n] = fn; };
  // guns
  add('Shoot', function (p) { this.noise(0.09, { f: 2600, to: 500, vol: 0.07 }); this.tone(210 * p, 0.09, 'triangle', 0.07, 70); });
  add('Shotgun', function () { this.noise(0.24, { f: 1900, to: 200, vol: 0.13 }); this.tone(130, 0.18, 'triangle', 0.11, 42); this.noise(0.05, { f: 1500, to: 900, vol: 0.03, delay: 0.3 }); this.noise(0.05, { f: 1100, to: 700, vol: 0.03, delay: 0.38 }); });
  add('Laser', function (p) { this.tone(1500 * p, 0.17, 'sawtooth', 0.026, 260); this.tone(2200 * p, 0.1, 'sine', 0.028, 700); });
  add('Rocket', function () { this.noise(0.5, { f: 400, to: 1800, vol: 0.08 }); this.tone(90, 0.3, 'sawtooth', 0.04, 160); });
  add('Zap', function () { for (let i = 0; i < 4; i++) this.noise(0.05, { f: 4200 - i * 500, to: 1500, vol: 0.05, delay: i * 0.045 }); this.tone(120, 0.24, 'sawtooth', 0.045, 60); this.tone(1900, 0.12, 'square', 0.012, 500); });
  add('Cluck', function (p) { this.noise(0.12, { f: 700, to: 200, vol: 0.09 }); [520, 640, 860].forEach((f, i) => this.tone(f * p, 0.07, 'sawtooth', 0.026, f * (i === 2 ? 0.6 : 1.25), 0.05 + i * 0.09)); });
  add('Turret', function () { this.noise(0.05, { f: 3000, to: 900, vol: 0.028 }); this.tone(320, 0.05, 'triangle', 0.028, 130); });
  add('Boom', function () { this.noise(0.55, { f: 900, to: 60, vol: 0.17 }); this.tone(80, 0.5, 'triangle', 0.13, 28); });
  // the dead
  add('Hit', function (p) { this.noise(0.05, { f: 700, to: 240, vol: 0.045 }); this.tone(170 * p, 0.05, 'triangle', 0.035, 90); });
  add('Tonk', function (p) { this.tone(840 * p, 0.12, 'triangle', 0.05, 790 * p); this.tone(1270 * p, 0.08, 'sine', 0.03); });
  add('Down', function (p) { this.tone(150 * p, 0.32, 'sawtooth', 0.03, 52); this.noise(0.16, { f: 500, to: 120, vol: 0.05, delay: 0.05 }); });
  add('Groan', function (p) { const f = 78 + Math.random() * 30; this.tone(f * p, 0.7, 'sawtooth', 0.017, f * 0.72); this.tone(f * 1.51 * p, 0.55, 'triangle', 0.014, f, 0.08); });
  add('Chomp', function (p) { this.noise(0.045, { f: 900 * p, to: 300, vol: 0.026 }); });
  add('Spit', function () { this.noise(0.14, { f: 500, to: 1600, vol: 0.04 }); this.tone(190, 0.12, 'triangle', 0.04, 360); });
  add('Splat', function () { this.noise(0.13, { f: 1200, to: 220, vol: 0.05 }); this.tone(140, 0.09, 'triangle', 0.04, 60); });
  add('Caw', function (p) { for (const d of [0, 0.2]) { this.tone(640 * p, 0.14, 'sawtooth', 0.022, 430 * p, d); this.noise(0.13, { f: 1800, to: 1000, vol: 0.014, delay: d }); } });
  add('Thud', function () { this.tone(82, 0.22, 'triangle', 0.13, 34); this.noise(0.13, { f: 380, to: 90, vol: 0.09 }); });
  add('Step', function () { this.tone(58, 0.16, 'triangle', 0.075, 32); });
  add('Boar', function () { this.tone(170, 0.42, 'sawtooth', 0.045, 88); this.noise(0.34, { f: 800, to: 260, vol: 0.06 }); this.tone(230, 0.2, 'square', 0.014, 120, 0.1); });
  add('Rumble', function () { this.noise(1.1, { f: 130, to: 70, vol: 0.13 }); this.tone(42, 1.0, 'triangle', 0.09, 54); });
  add('Worm', function () { this.noise(0.5, { f: 300, to: 1100, vol: 0.09 }); this.tone(66, 0.6, 'sawtooth', 0.05, 190); this.tone(410, 0.4, 'sawtooth', 0.014, 230, 0.12); });
  add('Egg', function () { this.tone(720, 0.26, 'sine', 0.03, 260); });
  add('Throw', function () { this.noise(0.28, { f: 400, to: 1500, vol: 0.05 }); this.tone(110, 0.3, 'sawtooth', 0.03, 210); });
  add('BossIn', function () { [98, 98, 92].forEach((f, i) => { this.tone(f, 0.5, 'sawtooth', 0.05, f * 0.94, i * 0.34); this.tone(f / 2, 0.5, 'triangle', 0.09, f * 0.47, i * 0.34); }); this.noise(1.2, { f: 220, to: 90, vol: 0.06 }); });
  add('BossDown', function () { this.noise(0.9, { f: 1200, to: 60, vol: 0.13 }); this.tone(150, 0.9, 'sawtooth', 0.05, 30); [392, 523, 659].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.05, null, 0.6 + i * 0.1)); });
  // work
  add('Chop', function (p) { this.noise(0.05, { f: 1500 * p, to: 400, vol: 0.075 }); this.tone(210 * p, 0.07, 'triangle', 0.06, 130); });
  add('Timber', function () { for (let i = 0; i < 5; i++) this.noise(0.05, { f: 1400 - i * 160, to: 300, vol: 0.04, delay: i * 0.1 * (1 - i * 0.08) }); this.noise(0.4, { f: 600, to: 120, vol: 0.1, delay: 0.72 }); this.tone(70, 0.3, 'triangle', 0.1, 36, 0.74); });
  add('Mine', function (p) { this.tone(1320 * p, 0.07, 'triangle', 0.045, 1180 * p); this.noise(0.05, { f: 2600, to: 900, vol: 0.045 }); });
  add('Dig', function (p) { this.noise(0.11, { f: 620 * p, to: 180, vol: 0.075 }); });
  add('Ore', function (p) { [880, 1175, 1568].forEach((f, i) => this.tone(f * p, 0.14, 'triangle', 0.04, null, i * 0.05)); this.noise(0.05, { f: 2600, to: 900, vol: 0.04 }); });
  add('Clank', function (p) { this.tone(520 * p, 0.14, 'triangle', 0.05, 500 * p); this.tone(1240 * p, 0.09, 'sine', 0.024); this.noise(0.04, { f: 1800, to: 700, vol: 0.04 }); });
  add('Place', function (p) { this.tone(180 * p, 0.08, 'triangle', 0.07, 110); this.noise(0.04, { f: 900, to: 400, vol: 0.04 }); });
  add('Hammer', function (p) { for (const d of [0, 0.09]) { this.tone(420 * p, 0.05, 'triangle', 0.05, 330, d); this.noise(0.03, { f: 1900, to: 800, vol: 0.035, delay: d }); } });
  add('Up', function (p) { [440, 587, 880].forEach((f, i) => this.tone(f * p, 0.09, 'triangle', 0.045, null, i * 0.045)); this.noise(0.04, { f: 1900, to: 800, vol: 0.03 }); });
  add('Buy', function (p) { [660, 880, 1100].forEach((f, i) => this.tone(f * p, 0.09, 'triangle', 0.045, null, i * 0.06)); });
  add('No', function (p) { this.tone(200 * p, 0.09, 'triangle', 0.045, 150 * p); });
  add('Loot', function (p) { [523, 659, 784, 1047].forEach((f, i) => this.tone(f * p, 0.11, 'triangle', 0.045, null, i * 0.05)); });
  // the heart, the heroes, the night
  add('Blast', function () { this.tone(220, 0.7, 'sine', 0.1, 880); this.noise(0.9, { f: 300, to: 2400, vol: 0.09 }); this.tone(62, 0.6, 'triangle', 0.14, 34); [523, 784, 1047].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.03, null, 0.08 + i * 0.05)); });
  add('Heart', function () { this.tone(300, 0.14, 'sine', 0.06, 180); this.tone(96, 0.12, 'triangle', 0.06, 70); });
  add('Ouch', function (p) { this.tone(430 * p, 0.12, 'square', 0.03, 220 * p); this.noise(0.05, { f: 900, to: 300, vol: 0.05 }); });
  add('KO', function (p) { this.tone(500 * p, 0.42, 'triangle', 0.05, 120 * p); });
  add('Plane', function () { for (let i = 0; i < 3; i++) this.tone(92 + i * 3, 1.5, 'sawtooth', 0.02, 108 - i * 6, i * 0.5); });
  add('Bell', function () { for (const d of [0, 0.7]) { this.tone(523, 1.1, 'sine', 0.05, 520, d); this.tone(1318, 0.5, 'sine', 0.016, null, d); } });
  add('Wave', function () { [147, 147, 175, 131].forEach((f, i) => { this.tone(f, 0.26, 'sawtooth', 0.034, null, i * 0.2); this.tone(f / 2, 0.26, 'triangle', 0.05, null, i * 0.2); }); });
  add('Clear', function () { [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.05, null, i * 0.09)); this.tone(1047, 0.3, 'triangle', 0.04, null, 0.38); });
  add('Lose', function () { [330, 262, 220, 165].forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.05, null, i * 0.2)); this.tone(55, 1.4, 'triangle', 0.09, 34, 0.5); });
  add('Thunder', function () { this.noise(0.12, { f: 2600, to: 700, vol: 0.05 }); this.noise(1.7, { f: 260, to: 60, vol: 0.13, delay: 0.08 }); this.tone(46, 1.2, 'triangle', 0.07, 30, 0.1); });
}

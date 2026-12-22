/* Pip & Bo - World 34 Viking Voyage: what the four levels share.
   VIKING.defs.<mode>   the level definitions (each at the bottom of its own level file; world.js puts them in order)
   VIKING.quiet(id)     true for the computer's half of a one-player game (no prompts over that hero)
   and the viking* sounds: Sfx.play('vikingCheer') ... Levels add their own as Sfx.extra.<name>.
   Pip and Bo are Vikings on a voyage north. Not a toddler world (Gavyn): the serpent is huge and has teeth, the fortress rains
   arrows, the hall is a riot. Nobody gets hurt on screen: a failure is a dunking, a knock-back, a mess or a restart of the
   stretch. The pictures: sea-art.js, sea-places.js, race-art.js (NORSE), fortress-art.js (FORT), hall-art.js (HALL). */
'use strict';

const VIKING = { defs: {}, quiet: id => SHRUNK.quiet(id) };

Sfx.extra.vikingHorn = function () { this.tone(147, 0.7, 'sawtooth', 0.03, 165); this.tone(220, 0.6, 'triangle', 0.03, 247, 0.05); };
Sfx.extra.vikingDrum = function (p) { p = p || 1; this.tone(90 * p, 0.12, 'sine', 0.09, 50); this.tone(180 * p, 0.03, 'square', 0.015, 120); };
Sfx.extra.vikingOar = function (p) { p = p || 1; this.tone(160 * p, 0.12, 'triangle', 0.03, 110 * p); this.tone(600 * p, 0.06, 'sawtooth', 0.006, 300 * p, 0.03); };
Sfx.extra.vikingWave = function () { this.tone(300, 0.5, 'sawtooth', 0.01, 80); this.tone(1400, 0.4, 'square', 0.004, 600, 0.05); };
Sfx.extra.vikingHiss = function () { this.tone(2200, 0.6, 'sawtooth', 0.008, 3000); this.tone(1800, 0.5, 'square', 0.005, 2600, 0.1); };
Sfx.extra.vikingRoar = function () { this.tone(110, 0.8, 'sawtooth', 0.05, 60); this.tone(160, 0.6, 'square', 0.025, 80, 0.05); };
Sfx.extra.vikingChop = function (p) { p = p || 1; this.tone(900 * p, 0.04, 'square', 0.03, 400 * p); this.tone(220 * p, 0.06, 'triangle', 0.04, 140); };
Sfx.extra.vikingThunk = function () { this.tone(420, 0.05, 'square', 0.03, 200); this.tone(130, 0.08, 'triangle', 0.04, 90, 0.01); };
Sfx.extra.vikingCheer = function () { [392, 494, 587, 784, 587, 784, 988].forEach((f, i) => this.tone(f, 0.13, 'square', 0.03, null, i * 0.08)); };
Sfx.extra.vikingHelp = function () { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.05, null, i * 0.07)); };
Sfx.extra.vikingPop = function (p) { p = p || 1; this.tone(880 * p, 0.05, 'triangle', 0.035, 1320 * p); this.tone(1320 * p, 0.08, 'sine', 0.025, null, 0.04); };
Sfx.extra.vikingSplash = function () { this.tone(500, 0.25, 'sawtooth', 0.012, 120); this.tone(1600, 0.2, 'square', 0.004, 500, 0.02); };
Sfx.extra.vikingClang = function () { this.tone(1200, 0.08, 'square', 0.025, 900); this.tone(600, 0.2, 'triangle', 0.03, 560, 0.02); };

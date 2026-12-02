/* Pip & Bo - World 44 Mount Olympus: the world song and the marsh's music and ambience (registered here so
   js/music-tracks.js is left alone). */
'use strict';

/* THE OLYMPUS SONG: the world's own theme, bright and stately, in D mixolydian (a major key with a lowered seventh,
   which sounds old and open). A plucked lyre carries the tune, pan pipes answer it, hand drums keep a walking beat
   and a soft choir pad holds the chords. Every World 44 level plays it (MUSIC_BY_WORLD[43]); a level can cue its own
   versions of the same tune.
     olympus          the world song (menus of the world, and the levels that do not cue their own)
   44-4 Hydra Marsh cues these (MODES.olympushydra.music, from the level's state, never the clock):
     olympusMarsh     the reed path: the same tune low, slow and reedy, a lone reed lead over a drone, no drums
     olympusHydra1    a hydra is up: hand drums and low brass enter under the tune, in D dorian (darker)
     olympusHydra2    the same with a second drum and the pipes answering (after the first sealed heads)
     olympusHydra3    full: strings, the lyre in octaves, the toms (most heads sealed)
     olympusStump     while a stump's seconds run: a heartbeat and one held note, nothing else
     olympusGold      the ending: full, golden, the lyre and pipes together over the choir
   AMBIENCE.olympusMarsh: frogs, crickets, reed wind, lapping water, far birds (quiet while a head is up: the level
   switches to olympusMarshHush), AMBIENCE.olympusRain for the causeway, AMBIENCE.olympusStorm for the heart.
   Loudness set with node tools/audio/check.js. */
(() => {
  const TUNE = {
    A: { ch: [0, 4, 6, 0, 3, 0, 6, 4], lead: ['4 . 2 . 4 . 7 .', '6 . 4 . . . 2 .', '3 . 4 . 6 . 4 .', '2 . . . . . . .', '0 . 2 . 3 . 5 .', '4 . 2 . 0 . . .', '1 . 2 . 3 . 1 .', '-1 . . . 4 . . .'] },
    B: { ch: [3, 0, 6, 4, 3, 0, 6, 0], lead: ['5 . 6 . 7 . . .', '7 . 6 . 4 . . .', '3 . 4 . 6 . 3 .', '4 . . . . . . .', '5 . 6 . 7 . 9 .', '8 . 7 . 6 . 4 .', '3 . 4 . 1 . 2 .', '0 . . . . . . .'] },
  };
  const echo = { A: ['. . . . . . . .', '. . . . 4 . 6 .', '. . . . . . . .', '. . 4 . 2 . 0 .', '. . . . . . . .', '. . . . 4 . 2 .', '. . . . . . . .', '. . 0 . 2 . 4 .'],
    B: ['. . . . . . 9 .', '. . . . . . 6 .', '. . . . . . . .', '. . 2 . 4 . 7 .', '. . . . . . . .', '. . . . . . . .', '. . . . . . . .', '. . 4 . 2 . 0 .'] };
  const sec = (lead2, extra) => ({ A: Object.assign({ ch: TUNE.A.ch, lead: TUNE.A.lead }, lead2 ? { lead2: echo.A } : {}, extra || {}), B: Object.assign({ ch: TUNE.B.ch, lead: TUNE.B.lead }, lead2 ? { lead2: echo.B } : {}, extra || {}) });
  SONGS.olympus = {
    bpm: 100, beats: 4, vol: 0.36, root: 62, scale: 'mixo', form: ['A', 'B', 'A', 'B'],
    inst: { lead: 'pluck', lead2: 'flute', bass: 'upright', pad: 'softpad', arp: 'koto' },
    bass: '0 . . . 2 . . .', arp: '0 . 2 . 3 . 2 .',
    drums: { D: 'x . . . x . . .', e: '. . x . . . x x', z: '. o . o . o . o' },
    sec: sec(true),
  };
  SONGS.olympusMarsh = {
    bpm: 70, beats: 4, vol: 0.97, root: 50, scale: 'dorian', form: ['A', 'B'],
    inst: { lead: 'reed', bass: 'upright', pad: 'strings' },
    bass: '0 . . . . . . .',
    sec: sec(false),
  };
  SONGS.olympusHydra1 = {
    bpm: 84, beats: 4, vol: 0.63, root: 50, scale: 'dorian', form: ['A', 'B'],
    inst: { lead: 'reed', bass: 'tuba', pad: 'strings', comp: 'brass' },
    bass: '0 . 0 . . . 0 .', comp: 'x . . . . . . .',
    drums: { t: 'x . . . x . . .', D: '. . . . . . x .' },
    sec: sec(false),
  };
  SONGS.olympusHydra2 = {
    bpm: 88, beats: 4, vol: 0.46, root: 50, scale: 'dorian', form: ['A', 'B'],
    inst: { lead: 'reed', lead2: 'flute', bass: 'tuba', pad: 'strings', comp: 'brass' },
    bass: '0 . 0 . 2 . 0 .', comp: 'x . . . x . . .',
    drums: { t: 'x . . . x . . .', D: '. . x . . . x .', e: '. x . x . x . x' },
    sec: sec(true),
  };
  SONGS.olympusHydra3 = {
    bpm: 92, beats: 4, vol: 0.40, root: 50, scale: 'dorian', form: ['A', 'B'],
    inst: { lead: 'pluck', lead2: 'flute', bass: 'tuba', pad: 'strings', comp: 'brass', arp: 'koto' },
    oct: { lead: 1 },
    bass: '0 . 0 . 2 . 0 2', comp: 'x . . x . . x .', arp: '0 2 3 2 0 2 3 2',
    drums: { t: 'x . . . x . . .', T: '. . . x . . . .', D: '. . x . . . x .', e: 'x x . x x x . x' },
    sec: sec(true),
  };
  SONGS.olympusStump = {
    bpm: 72, beats: 4, vol: 1.31, root: 50, scale: 'dorian', form: ['A'],
    inst: { lead: 'strings', bass: 'upright' },
    bass: '0 . . . . . . .',
    drums: { k: 'x . X . . . . .' },
    sec: { A: { ch: [0, 0], lead: ['4 - - - - - - -', '4 - - - - - - -'] } },
  };
  SONGS.olympusGold = {
    bpm: 96, beats: 4, vol: 0.45, root: 62, scale: 'major', form: ['A', 'B'],
    inst: { lead: 'pluck', lead2: 'flute', bass: 'upright', pad: 'strings', arp: 'harpsi' },
    bass: '0 . 2 . 0 . 2 .', arp: '0 1 2 3 2 1 0 1',
    drums: { D: 'x . . . x . . .', e: '. . x . . . x .', j: '. . . . x . . .' },
    sec: sec(true),
  };
  MUSIC_BY_WORLD[43] = 'olympus';

  const FROG = (A, t) => { const f = 180 + Math.random() * 120; for (let i = 0; i < 3; i++) A.chirp(t + i * 0.16, f, f * 0.7, 0.1, 0.006, 'square'); };
  const PEEP = (A, t) => { const f = 2300 + Math.random() * 600; for (let i = 0; i < 4; i++) A.chirp(t + i * 0.09, f, f * 1.08, 0.04, 0.0025, 'sine'); };
  const CRICKET = (A, t) => { for (let i = 0; i < 6; i++) A.chirp(t + i * 0.07, 4400, 4300, 0.03, 0.0015, 'sine'); };
  const BIRD = (A, t) => { const f = 1700 + Math.random() * 800; A.chirp(t, f, f * 1.3, 0.12, 0.004, 'sine'); A.chirp(t + 0.16, f * 1.2, f * 0.9, 0.14, 0.003, 'sine'); };
  const LAP = (A, t) => { A.chirp(t, 300, 180, 0.25, 0.004, 'sine'); };
  const PLOP = (A, t) => { A.chirp(t, 900, 240, 0.08, 0.006, 'sine'); };
  const THUNDER = (A, t) => { A.chirp(t, 60, 38, 2.4, 0.01, 'sine'); A.chirp(t + 0.3, 48, 30, 2.2, 0.008, 'sine'); };
  Object.assign(AMBIENCE, {
    olympusMarsh: { beds: [{ noise: 'bandpass', f: 900, q: 0.6, vol: 0.012, lfo: [0.09, 0.7] }, { noise: 'lowpass', f: 260, vol: 0.012, lfo: [0.05, 0.6] }],
      events: [{ every: [2, 5], fn: FROG }, { every: [3, 7], fn: PEEP }, { every: [4, 9], fn: CRICKET }, { every: [5, 11], fn: BIRD }, { every: [3, 6], fn: LAP }, { every: [6, 13], fn: PLOP }] },
    olympusMarshHush: { beds: [{ noise: 'bandpass', f: 700, q: 0.6, vol: 0.012, lfo: [0.06, 0.8] }, { noise: 'lowpass', f: 220, vol: 0.014, lfo: [0.04, 0.6] }],
      events: [{ every: [3, 6], fn: LAP }, { every: [9, 16], fn: PLOP }] },
    olympusRain: { beds: [{ noise: 'highpass', f: 2600, vol: 0.02, lfo: [0.11, 0.3] }, { noise: 'lowpass', f: 500, vol: 0.016, lfo: [0.07, 0.5] }],
      events: [{ every: [2, 5], fn: LAP }, { every: [6, 12], fn: FROG }] },
    olympusStorm: { beds: [{ noise: 'lowpass', f: 300, vol: 0.018, lfo: [0.05, 0.8] }, { noise: 'bandpass', f: 1200, q: 0.5, vol: 0.006, lfo: [0.13, 0.6] }],
      events: [{ every: [14, 26], fn: THUNDER }, { every: [3, 7], fn: LAP }] },
  });
})();

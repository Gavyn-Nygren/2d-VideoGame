/* Pip & Bo - World 34 Viking Voyage: the songs of 34-1, 34-2 and 34-4 (original, written like the ones in
   js/music-tracks.js) and which moment plays which. 34-3's feast song, which the Vikings sing along to, is in its own file. */
'use strict';
(() => {
  const as = (name, o) => Object.assign({}, SONGS[name], o); // the same tune, but ...

  // 34-1: a shanty in jig time. Bold with the serpent behind them, alone in the fog, wild in the storm, silly in the belly
  SONGS.seasail = {
    bpm: 150, vol: 0.61, beats: 3, root: 62, scale: 'dorian', form: ['A', 'A', 'B'],
    inst: { lead: 'accordion', bass: 'tuba', comp: 'pizz' }, oct: { lead: 0 },
    bass: '0 . . 2 . .', comp: '. x x . x x', drums: { t: 'x.....', z: '..x..x', j: '...x..' },
    sec: {
      A: { ch: [0, 0, 6, 0, 0, 3, 4, 0], lead: ['0 2 4 4 - 5', '4 2 0 2 - 0', '1 3 6 6 - 5', '4 - 2 0 - .', '0 2 4 7 - 6', '5 7 5 3 - 5', '4 6 4 1 - 4', '0 - - 0 - .'] },
      B: { ch: [0, 6, 0, 4, 5, 6, 0, 0], lead: ['7 - 9 11 - 9', '10 - 8 6 - 8', '7 9 7 4 - 2', '4 - 6 8 - 6', '9 7 5 9 - 7', '8 6 8 10 - 8', '7 4 2 4 2 0', '0 - - - . .'] },
    },
  };
  SONGS.seachase = as('seasail', { bpm: 164, vol: 0.39, root: 64, inst: { lead: 'brass', bass: 'sawbass', arp: 'pizz', pad: 'strings' }, arp: '0 2 3 2 1 2', drums: { t: 'x..x.x', T: '..x...', m: 'x.....', h: 'xxxxxx' } });
  SONGS.seafog = as('seasail', { bpm: 92, vol: 0.34, root: 60, scale: 'minor', form: ['A', 'B'], inst: { lead: 'whistle', bass: 'bass', arp: 'bell', pad: 'strings' }, bass: '0 . . . . .', arp: '. . 2 . . 3', drums: { m: 'o.....', z: '...o..' } });
  SONGS.seastorm = as('seasail', { bpm: 176, vol: 0.32, root: 62, scale: 'harmonic', form: ['A', 'B'], inst: { lead: 'brass', bass: 'sawbass', arp: 'pizz', pad: 'strings' }, bass: '0 0 0 2 0 0', arp: '0 1 2 3 2 1', drums: { m: 'x..x..', t: 'x.xx.x', s: '...x.o', h: 'xxxxxx' } });
  SONGS.seabelly = as('seasail', { bpm: 116, vol: 0.60, root: 57, scale: 'phrygdom', form: ['A', 'B'], inst: { lead: 'reed', bass: 'tuba', comp: 'marimba' }, comp: '. . x . x .', drums: { D: 'x..x..', e: '..x.xx', w: '.....x' } });
  SONGS.seahome = as('seasail', { bpm: 132, vol: 0.20, root: 65, scale: 'major', form: ['B', 'A'], inst: { lead: 'flute', bass: 'bass', arp: 'pluck', comp: 'accordion', pad: 'softpad' }, arp: '0 1 2 3 2 1', comp: '. . x . . x', drums: { j: 'x..x..', z: '.xx.xx' } });

  // 34-2: a march in step with the axe. On the wall it goes on tiptoe, on the ram it runs, and Hrim gets a waltz he can hardly dance
  SONGS.fortmarch = {
    bpm: 116, vol: 0.44, root: 57, scale: 'minor', form: ['A', 'A2', 'A', 'B'],
    inst: { lead: 'brass', bass: 'tuba', arp: 'pizz', pad: 'strings' },
    bass: '0 . 0 . 2 . 0 .', arp: '. 2 . 3 . 2 . 1', drums: { t: 'x...x...x...x.xx', w: '....x.......x...', j: 'x.x.x.x.x.x.x.x.' },
    sec: {
      A: { ch: [0, 0, 5, 6], lead: ['0 . 0 2 4 - 2 .', '4 . 4 5 7 - 4 .', '5 . 5 7 9 - 7 5', '6 - 8 - 6 - - .'] },
      A2: { ch: [0, 6, 5, 4], lead: ['7 . 7 9 11 - 9 7', '6 . 6 8 10 - 8 6', '5 . 7 9 7 - 5 .', '4 - 6 - 8 - - .'] },
      B: { ch: [3, 0, 3, 4], lead: ['3 5 7 - 10 - 7 .', '2 4 7 - 11 - 7 .', '10 9 7 5 7 - 5 .', '8 - 6 - 4 - - .'] },
    },
  };
  SONGS.fortwall = as('fortmarch', { bpm: 108, vol: 0.61, form: ['A', 'B', 'A2'], inst: { lead: 'pizz', bass: 'upright', arp: 'musicbox', pad: 'strings' }, oct: { lead: 1 }, bass: '0 . . . 2 . . .', drums: { w: 'x.....x...x.....', z: 'o.o.o.o.o.o.o.o.' } });
  SONGS.fortram = as('fortmarch', { bpm: 152, vol: 0.30, root: 59, inst: { lead: 'brass', bass: 'sawbass', arp: 'pizz', pad: 'strings' }, bass: '0 0 0 0 2 0 0 0', arp: '0 2 1 2 3 2 1 2', drums: { m: 'x.......x.......', t: 'X..xx..xX..xx.xx', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' } });
  SONGS.forthrim = {
    bpm: 112, vol: 0.53, beats: 3, root: 50, scale: 'harmonic', form: ['A', 'B'],
    inst: { lead: 'brass', lead2: 'pizz', bass: 'tuba', pad: 'strings' }, oct: { lead2: 1 }, bass: '0 . .', drums: { m: 'x..', T: '.xx', r: '..o' },
    sec: {
      A: { ch: [0, 0, 5, 4, 0, 3, 4, 0], lead: ['0 - 0', '2 - 4', '5 - 2', '4 - 1', '7 - 4', '5 - 3', '4 6 8', '7 - -'], lead2: ['. 4 7', '. 4 7', '. 7 9', '. 6 8', '. 9 7', '. 7 5', '. . .', '. 4 0'] },
      B: { ch: [5, 5, 3, 3, 0, 0, 4, 4], lead: ['9 - 7', '5 - 7', '10 - 7', '5 - 3', '4 - 7', '11 - 7', '8 - 6', '4 - -'], lead2: ['. 7 5', '. 5 9', '. 5 3', '. 3 7', '. 2 4', '. 9 7', '. 6 4', '. 6 8'] },
    },
  };

  // 34-4: rowing songs without a big drum: the drum is what the players are beating, and each ship has its own pace
  SONGS.raceday = {
    bpm: 112, vol: 0.54, root: 60, scale: 'mixo', form: ['A', 'A2', 'A', 'B'],
    inst: { lead: 'fiddle', bass: 'upright', arp: 'pluck', comp: 'accordion' }, oct: { lead: 1 },
    bass: '0 . . 2 0 . . .', arp: '0 2 1 2 3 2 1 2', comp: '. . x . . . x .', drums: { z: 'o.o.o.o.o.o.o.o.', j: '....o.......o...' },
    sec: {
      A: { ch: [0, 6, 3, 0], lead: ['0 - 4 5 4 - 2 .', '6 - 3 1 3 - 1 .', '5 - 7 5 3 - 5 .', '4 - 2 1 0 - - .'] },
      A2: { ch: [0, 6, 3, 4], lead: ['7 - 9 7 4 - 7 .', '6 - 8 6 3 - 6 .', '5 - 7 9 10 - 7 .', '8 - 6 - 4 - - .'] },
      B: { ch: [5, 3, 0, 4], lead: ['9 - 7 5 9 - 7 .', '10 - 7 5 10 - 9 .', '11 - 9 7 11 - 9 7', '8 - 6 4 8 - - .'] },
    },
  };
  SONGS.raceice = as('raceday', { bpm: 104, vol: 0.22, root: 62, scale: 'lydian', inst: { lead: 'flute', bass: 'bass', arp: 'musicbox', pad: 'softpad' }, oct: { lead: 0 }, drums: { j: 'o.o.o.o.o.o.o.o.', r: 'o...............' } });
  SONGS.racewhirl = as('raceday', { bpm: 128, vol: 0.58, root: 62, scale: 'harmonic', form: ['A', 'B'], inst: { lead: 'reed', bass: 'sawbass', arp: 'pizz', pad: 'strings' }, oct: { lead: 0 }, arp: '0 1 2 3 2 1 0 1 2 3 2 1 0 1 2 1', drums: { h: 'x.xxx.xxx.xxx.xx', r: 'x.......x.......' } });
  SONGS.racestorm = as('raceday', { bpm: 136, vol: 0.46, root: 57, scale: 'minor', inst: { lead: 'brass', bass: 'sawbass', arp: 'pizz', pad: 'strings' }, oct: { lead: 0 }, bass: '0 0 0 2 0 0 0 2', drums: { h: 'xxxxxxxxxxxxxxxx', s: '....o.......o.oo', r: 'x...............' } });
  SONGS.racenight = as('raceday', { bpm: 100, vol: 0.27, root: 57, scale: 'dorian', inst: { lead: 'whistle', bass: 'bass', arp: 'vibes', pad: 'strings' }, bass: '0 . . . 2 . . .', drums: { z: 'o...o...o...o...', w: '......o.......o.' } });

  const st = () => G.mst || {};
  MODES.serpentchase.music = () => { const s = st(); return { song: s.flow === 'gulp' || s.flow === 'haul' || s.part === 4 ? 'seabelly' : ['seasail', 'seachase', 'seafog', 'seastorm', 'seabelly', 'seahome'][Math.max(0, s.part | 0)] }; };
  MODES.icefort.music = () => { const s = st(); return { song: s.win ? 'feast' : s.ram && s.ram.on ? 'fortram' : s.part >= 6 ? 'forthrim' : s.part === 2 ? 'fortwall' : 'fortmarch' }; }; // (they fly home to the feast of 34-3)
  MODES.longshiprace.music = () => ({ song: { 'The Pack Ice': 'raceice', 'The Maelstrom': 'racewhirl', 'The Storm': 'racestorm', 'The Serpent’s Night': 'racenight' }[(st().sea || {}).name] || 'raceday' });
})();

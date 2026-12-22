/* Pip & Bo - World 33 Storm Chasers: the songs (original, written like the ones in js/music-tracks.js) and which moment of
   which level plays which. Every level has its own tune; the moments of a level are that tune in other clothes. */
'use strict';
(() => {
  const as = (name, o) => Object.assign({}, SONGS[name], o); // the same tune, but ...

  // 33-1: a bluegrass tune that runs for its life. On the trestle it becomes the train, in the eye a slow waltz, at home a party
  SONGS.alleyrun = {
    bpm: 152, vol: 0.36, root: 55, scale: 'mixo', swing: 0.1, form: ['A', 'A2', 'B', 'A', 'C'],
    inst: { lead: 'fiddle', lead2: 'harmonica', bass: 'upright', arp: 'banjo' }, oct: { lead: 1, lead2: 1 },
    bass: '0 . 2 . 0 . 2 .', arp: '0 2 3 2 1 2 3 2 0 2 3 2 1 2 3 2', drums: { k: 'x...x...x...x...', s: 'o.oxo.oxo.oxo.ox' },
    sec: {
      A: { ch: [0, 0, 6, 0], lead: ['0 2 4 2 7 - 4 2', '4 5 4 2 0 - 2 4', '6 5 3 1 3 - 6 8', '7 - 4 2 0 - . .'] },
      A2: { ch: [0, 3, 4, 0], lead: ['7 9 7 4 7 - 9 11', '10 9 7 5 3 - 5 7', '8 6 4 6 8 - 11 8', '7 4 2 4 7 - . .'], lead2: ['4 - - - 2 - - -', '5 - - - 7 - - -', '6 - - - 4 - - -', '4 - 2 - 0 - . .'] },
      B: { ch: [3, 0, 3, 4], lead: ['7 - 5 7 10 - 7 5', '4 - 2 4 7 - 4 2', '3 5 7 5 3 5 7 10', '11 - 8 6 4 - . .'], lead2: ['. . 3 5 . . 5 3', '. . 0 2 . . 2 0', '3 - - - 5 - - -', '4 - - - 1 - . .'] },
      C: { ch: [5, 6, 0, 4], lead: ['9 9 7 5 9 - 7 .', '8 8 6 3 8 - 10 .', '7 9 11 9 7 4 7 9', '8 - 6 - 4 - . .'], lead2: ['5 - - - 7 - - -', '6 - - - 3 - - -', '4 - - - 2 - - -', '1 - - - 4 - . .'] },
    },
  };
  SONGS.alleytrain = as('alleyrun', { bpm: 170, vol: 0.33, root: 57, scale: 'dorian', swing: 0, inst: { lead: 'harmonica', lead2: 'brass', bass: 'sawbass', arp: 'banjo', pad: 'strings' }, bass: '0 0 2 0 0 0 2 0', drums: { k: 'x...x...x...x...', s: 'xoxoxoxoxoxoxoxo', b: '....x.......x...', m: 'x...............' } });
  SONGS.alleychase = as('alleyrun', { bpm: 160, vol: 0.35, root: 57, inst: { lead: 'fiddle', lead2: 'brass', bass: 'sawbass', arp: 'banjo', pad: 'strings' }, bass: '0 0 2 0 0 0 2 1', drums: { k: 'x..x..x.x..x..x.', s: '....x..o....x.xx', h: 'x.xxx.xxx.xxx.xx', c: '....x.......x...' } });
  SONGS.alleyhome = as('alleyrun', { bpm: 148, vol: 0.41, root: 60, scale: 'major', form: ['A2', 'B', 'C', 'A2'], inst: { lead: 'fiddle', lead2: 'accordion', bass: 'tuba', arp: 'banjo', comp: 'accordion' }, oct: { lead: 1 }, comp: '. x . x . x . x', drums: { k: 'x...x...x...x...', s: '....x.......x..x', j: 'x.x.x.x.x.x.x.x.', c: '....x.......x...' } });
  SONGS.alleyeye = {
    bpm: 96, vol: 0.30, beats: 3, root: 62, scale: 'lydian', form: ['A', 'B'],
    inst: { lead: 'whistle', bass: 'upright', arp: 'musicbox', pad: 'softpad' }, bass: '0 . .', arp: '0 2 3 4 3 2', drums: { z: 'o..o.o', r: 'o.....' },
    sec: {
      A: { ch: [0, 1, 0, 1, 4, 5, 1, 0], lead: ['4 - 7', '8 - 5', '4 - 2', '3 - 1', '4 6 8', '9 - 7', '8 5 3', '7 - -'] },
      B: { ch: [5, 1, 0, 0, 5, 1, 4, 4], lead: ['9 - 12', '10 - 8', '7 - 9', '11 - -', '9 - 7', '5 - 8', '6 - 4', '4 - .'] },
    },
  };

  // 33-2: always climbing: every line ends higher than it began. Wide and bright while the water carries them, higher and harder from the trestle on
  SONGS.floodrun = {
    bpm: 140, vol: 0.35, root: 62, scale: 'dorian', form: ['A', 'A2', 'A', 'B'],
    inst: { lead: 'harmonica', bass: 'sawbass', arp: 'pluck', pad: 'strings' },
    bass: '0 . 0 0 . 0 2 .', arp: '0 1 2 3 2 1 2 3', drums: { t: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    sec: {
      A: { ch: [0, 0, 3, 4], lead: ['0 - 2 4 - 2 4 5', '4 - 2 4 7 - 4 7', '5 - 7 10 - 7 5 7', '8 - 6 8 11 - . .'] },
      A2: { ch: [0, 6, 3, 4], lead: ['7 - 9 11 - 9 7 4', '6 - 8 10 - 8 6 3', '5 7 10 7 5 - 3 5', '4 6 8 11 - - . .'] },
      B: { ch: [5, 6, 0, 0], lead: ['9 - 7 5 9 - 7 9', '10 - 8 6 10 - 8 10', '11 - 9 7 11 - 9 7', '7 4 2 4 7 - . .'] },
    },
  };
  SONGS.floodhigh = as('floodrun', { bpm: 158, vol: 0.28, root: 65, inst: { lead: 'brass', bass: 'sawbass', arp: 'pluck', pad: 'strings' }, bass: '0 0 0 0 0 0 2 0', arp: '0 1 2 3 2 1 2 3 0 1 2 3 2 1 2 3', drums: { m: 'x.......x.......', t: 'x..x..x.x..x..xx', s: '....x..o....x.oo', h: 'xxxxxxxxxxxxxxxx' } });
  SONGS.floodride = as('floodrun', { bpm: 126, vol: 0.19, root: 65, scale: 'major', form: ['A2', 'B'], inst: { lead: 'flute', bass: 'bass', arp: 'pluck', pad: 'softpad' }, bass: '0 . . 0 2 . 0 .', drums: { k: 'x.......x.x.....', w: '....x.......x...', z: 'o.o.o.o.o.o.o.o.' } });
  SONGS.floodwin = as('floodride', { bpm: 138, vol: 0.27, inst: { lead: 'brass', bass: 'bass', arp: 'pluck', pad: 'strings' }, drums: { k: 'x...x...x...x...', s: '....x.......x...', j: 'x.x.x.x.x.x.x.x.' } });

  // 33-3: a lonely tune in the snow. It wakes up under the ice, and when the beacon is lit it is the same tune in the sun
  SONGS.snowfield = {
    bpm: 84, vol: 0.31, root: 62, scale: 'minor', form: ['A', 'A2', 'B'],
    inst: { lead: 'whistle', bass: 'bass', arp: 'musicbox', pad: 'strings' },
    bass: '0 . . . . . 2 .', arp: '0 . 2 . 3 . 2 .', drums: { z: 'o...o.o.o...o.o.', j: '....o.......o...' },
    sec: {
      A: { ch: [0, 5, 2, 6], lead: ['0 - - 2 4 - - .', '5 - - 4 2 - 0 .', '2 - - 4 6 - 4 .', '3 - 1 - 6 - - .'] },
      A2: { ch: [0, 5, 3, 4], lead: ['7 - - 6 4 - 2 .', '5 - 7 - 9 - - .', '7 - 5 - 3 - 5 .', '4 - 6 - 4 - - .'] },
      B: { ch: [5, 6, 0, 0], lead: ['9 - 7 - 5 - 7 .', '8 - 6 - 3 - 6 .', '7 - 4 - 2 - 4 .', '0 - - - . . . .'] },
    },
  };
  SONGS.snowlake = as('snowfield', { bpm: 96, vol: 0.54, root: 60, inst: { lead: 'reed', bass: 'sawbass', arp: 'musicbox', pad: 'strings' }, bass: '0 . . 0 . . 0 .', drums: { m: 'x.....o.........', t: '......o.x.....o.', j: 'x.......x.......' } });
  SONGS.snowdawn = as('snowfield', { bpm: 104, vol: 0.29, root: 65, scale: 'major', form: ['A2', 'B', 'A'], inst: { lead: 'brass', bass: 'bass', arp: 'bell', pad: 'strings' }, bass: '0 . 0 . 2 . 0 .', drums: { k: 'x.......x.......', s: '....x.......x...', j: 'x.x.x.x.x.x.x.x.', m: 'x...............' } });
  SONGS.yeticave = {
    bpm: 104, vol: 0.44, root: 50, scale: 'phrygian', form: ['A', 'A', 'B'],
    inst: { lead: 'brass', lead2: 'pizz', bass: 'tuba', pad: 'strings' }, oct: { lead2: 1 },
    bass: '0 . 0 . 0 . 0 .', drums: { t: 'x...x...x..xx...', m: 'x.......x.......', h: '....x.......x...' },
    sec: {
      A: { ch: [0, 0, 1, 0], lead: ['0 . 0 1 0 . -3 .', '0 . 2 3 2 1 0 .', '1 . 1 3 5 . 3 .', '0 . -3 -2 0 - . .'], lead2: ['. . . . . . 4 2', '. . . . . . 4 2', '. . . . . . 5 3', '. . . . 7 4 2 0'] },
      B: { ch: [5, 6, 0, 1], lead: ['5 - 7 5 9 - 7 .', '6 - 8 6 10 - 8 .', '7 . 4 . 2 . 4 .', '1 3 5 3 1 - . .'], lead2: ['. . . . . . 9 7', '. . . . . . 10 8', '. 7 . 4 . 2 . 4', '. . . . 5 3 1 .'] },
    },
  };
  SONGS.sledrun = {
    bpm: 166, vol: 0.45, root: 62, scale: 'minor', form: ['A', 'B', 'A', 'B2'],
    inst: { lead: 'fiddle', bass: 'sawbass', arp: 'pizz', pad: 'strings' }, oct: { lead: 0 },
    bass: '0 . 2 . 0 . 2 .', arp: '0 2 3 2 0 2 3 2', drums: { k: 'x...x...x...x...', s: '..x...x...x...xx', j: 'x.x.x.x.x.x.x.x.' },
    sec: {
      A: { ch: [0, 0, 5, 6], lead: ['0 2 4 2 0 2 4 7', '7 6 4 2 4 - 2 .', '5 7 9 7 5 7 9 12', '10 8 6 8 10 - 13 .'] },
      B: { ch: [3, 0, 5, 4], lead: ['10 - 7 5 10 - 7 5', '11 - 7 4 11 - 9 7', '9 - 7 5 9 - 12 9', '8 6 4 6 8 - 11 .'] },
      B2: { ch: [3, 0, 6, 0], lead: ['10 - 7 5 10 - 7 5', '11 - 7 4 11 - 9 7', '10 8 6 8 6 3 6 8', '7 - 4 - 0 - . .'] },
    },
  };

  // 33-4: one hoedown for the farm, and what the fair, the lake, the railroad and the night make of it
  SONGS.tagfarm = {
    bpm: 144, vol: 0.43, root: 57, scale: 'major', swing: 0.14, form: ['A', 'B', 'A', 'C'],
    inst: { lead: 'fiddle', bass: 'upright', arp: 'banjo' }, oct: { lead: 1 },
    bass: '0 . 2 . 0 . 2 .', arp: '0 2 1 2 3 2 1 2', drums: { k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.' },
    sec: {
      A: { ch: [0, 0, 4, 0], lead: ['4 4 2 4 7 - 4 2', '0 2 4 2 0 - -3 .', '1 1 -1 1 4 - 1 -1', '0 2 4 7 4 - . .'] },
      B: { ch: [3, 0, 3, 4], lead: ['5 5 7 5 10 - 7 5', '4 4 7 4 9 7 4 2', '5 7 5 3 5 7 10 7', '8 6 4 6 8 - . .'] },
      C: { ch: [0, 3, 4, 0], lead: ['7 . 7 9 11 - 9 7', '10 . 10 9 7 - 5 .', '8 . 8 9 11 - 8 6', '7 4 2 4 0 - . .'] },
    },
  };
  SONGS.tagfair = as('tagfarm', { bpm: 138, vol: 0.37, root: 60, swing: 0, inst: { lead: 'organ', bass: 'tuba', comp: 'accordion', arp: 'bell' }, oct: { arp: 1 }, comp: '. x . x . x . x', arp: '. . . . 3 . 2 .', drums: { k: 'x...x...x...x...', j: '..x...x...x...x.', r: 'x.......x.......' } });
  SONGS.taglake = as('tagfarm', { bpm: 122, vol: 0.36, root: 55, scale: 'mixo', swing: 0.3, inst: { lead: 'harmonica', bass: 'upright', arp: 'banjo', pad: 'softpad' }, bass: '0 . . 0 2 . 0 .', arp: '. 2 . 1 . 2 . 3', drums: { D: 'x.....x...x.....', e: '....x..o....x..o', z: 'x.x.x.x.x.x.x.x.' } });
  SONGS.tagrail = as('tagfarm', { bpm: 168, vol: 0.36, root: 57, scale: 'dorian', swing: 0, inst: { lead: 'harmonica', bass: 'sawbass', arp: 'banjo', pad: 'strings' }, bass: '0 0 2 0 0 0 2 0', drums: { k: 'x...x...x...x...', s: 'xoxoxoxoxoxoxoxo', b: '....x.......x...' } });
  SONGS.tagnight = as('tagfarm', { bpm: 152, vol: 0.33, root: 55, scale: 'harmonic', swing: 0, inst: { lead: 'brass', bass: 'sawbass', arp: 'pizz', pad: 'strings' }, bass: '0 0 0 2 0 0 0 2', drums: { m: 'x.......x.......', k: 'x..x..x.x..x..x.', s: '....x.......x.xx', h: 'x.xxx.xxx.xxx.xx' } });

  const st = () => G.mst || {};
  MODES.tornadorun.music = () => { const s = st(); return { song: s.flow === 'eye' || s.flow === 'sky' ? 'alleyeye' : s.part >= 4 ? 'alleyhome' : s.part === 3 || s.flow === 'up' ? 'alleychase' : s.part === 2 ? 'alleytrain' : 'alleyrun' }; };
  MODES.floodclimb.music = () => { const s = st(); return { song: s.win ? 'floodwin' : s.part >= 5 ? 'floodhigh' : s.part >= 3 ? 'floodride' : 'floodrun' }; };
  MODES.whiteout.music = () => { const s = st(); return { song: s.lit ? 'snowdawn' : s.part >= 6 ? 'snowlake' : (s.sled && s.sled.on) || (s.av && s.av.on) ? 'sledrun' : s.part >= 4 ? 'yeticave' : s.part === 3 ? 'snowlake' : 'snowfield' }; };
  MODES.twistertag.music = () => ({ song: { 'County Fair': 'tagfair', 'Catfish Lake': 'taglake', 'Railroad Crossing': 'tagrail', 'Night of the Supercell': 'tagnight' }[(st().place || {}).name] || 'tagfarm' });
})();

/* Pip & Bo - World 36 Movie Studio: the songs (original, written like the ones in js/music-tracks.js) and which moment of which
   level plays which. Every level has one tune, and every film set, floor or act plays it as its own kind of film music. */
'use strict';
(() => {
  const as = (name, o) => Object.assign({}, SONGS[name], o); // the same tune, but ...

  // 36-1: a sneaky car-chase tune. The bridge drives it on, the department store plays it as lift music, the roofs whisper it
  SONGS.chasetune = {
    bpm: 164, vol: 0.33, root: 52, scale: 'harmonic', swing: 0.18, form: ['A', 'A', 'B', 'A', 'C'],
    inst: { lead: 'brass', bass: 'upright', arp: 'pluck', comp: 'organ' }, oct: { lead: 1 },
    bass: '0 1 2 1 0 1 2 3', arp: '. . 2 . . . 3 .', comp: '. . x . . x . .', drums: { k: 'x.......x.x.....', s: '....x.......x..o', r: 'x..xx..xx..xx..x' },
    sec: {
      A: { ch: [0, 0, 3, 0], lead: ['0 . 0 2 . 3 4 .', '7 . 6 4 . 2 0 .', '3 . 3 5 . 6 7 .', '4 . 3 2 . 1 0 .'] },
      B: { ch: [5, 4, 5, 4], lead: ['9 - 7 5 - 4 5 .', '8 - 6 4 - 3 4 .', '9 - 10 12 - 10 9 .', '11 - 8 6 - 4 . .'] },
      C: { ch: [3, 0, 5, 4], lead: ['10 . 10 7 . 5 7 .', '11 . 11 9 . 7 9 .', '12 . 9 7 . 5 7 .', '8 6 4 6 8 - . .'] },
    },
  };
  SONGS.chasebridge = as('chasetune', { bpm: 176, vol: 0.35, root: 54, swing: 0.08, form: ['A', 'C', 'A', 'B'], inst: { lead: 'brass', bass: 'sawbass', arp: 'chiparp', pad: 'strings' }, bass: '0 0 2 0 0 0 2 0', arp: '0 1 2 1 0 1 2 1', drums: { m: 'x...............', k: 'x..x..x.x..x..x.', s: '....x..o....x.xx', h: 'x.x.x.x.x.x.x.x.' } });
  SONGS.chasestore = as('chasetune', { bpm: 116, vol: 0.36, root: 60, scale: 'major', swing: 0, form: ['A', 'B'], inst: { lead: 'vibes', bass: 'upright', comp: 'pizz', pad: 'softpad' }, oct: { lead: 0 }, bass: '0 . . 2 2 . . 0', comp: 'x . . x . . x .', drums: { w: 'x..x..x...x..x..', z: 'x.x.x.x.x.x.x.x.', k: 'o.....o.o.....o.' } });
  SONGS.chaseroofs = as('chasetune', { bpm: 148, vol: 0.42, root: 50, swing: 0.24, form: ['A', 'B', 'A', 'C'], inst: { lead: 'pizz', bass: 'upright', comp: 'vibes' }, comp: '. . . x . . . .', drums: { r: 'x..xx..xx..xx..x', h: '....x.......x...', s: '..............o.' } });
  SONGS.chaseshow = as('chasetune', { bpm: 152, vol: 0.37, root: 57, scale: 'major', form: ['C', 'B', 'A'], inst: { lead: 'brass', bass: 'tuba', arp: 'bell', comp: 'accordion' }, drums: { k: 'x...x...x...x...', s: '....x.......x.xx', j: 'x.x.x.x.x.x.x.x.', c: '....x.......x...' } });

  // 36-2: the tram crashes from film into film, and the band has to change its costume every time
  SONGS.tramwest = {
    bpm: 156, vol: 0.36, root: 57, scale: 'mixo', swing: 0.1, form: ['A', 'A2', 'B', 'A'],
    inst: { lead: 'harmonica', bass: 'upright', arp: 'banjo' }, oct: { lead: 1 },
    bass: '0 . 2 . 0 . 2 .', arp: '0 2 3 2 1 2 3 2', drums: { k: 'x...x...x...x...', s: 'o.oxo.oxo.oxo.ox', w: '..x...x...x...x.' },
    sec: {
      A: { ch: [0, 3, 4, 0], lead: ['4 2 0 2 4 - 4 .', '5 3 5 7 5 - 3 .', '4 6 8 6 4 - 6 .', '7 - 4 2 0 - . .'] },
      A2: { ch: [5, 3, 4, 4], lead: ['9 7 5 7 9 - 9 .', '10 9 7 5 7 - 5 .', '8 6 4 6 8 - 8 .', '11 - 8 6 4 - . .'] },
      B: { ch: [3, 0, 4, 0], lead: ['7 - 5 7 10 - 7 5', '7 - 4 7 11 - 9 7', '8 - 6 8 11 - 8 6', '7 9 7 4 7 - . .'] },
    },
  };
  SONGS.trammoon = as('tramwest', { bpm: 126, vol: 0.27, root: 62, scale: 'lydian', swing: 0, inst: { lead: 'whistle', bass: 'bass', arp: 'bell', pad: 'softpad' }, oct: { lead: 0, arp: 1 }, bass: '0 . . . 2 . . .', arp: '0 . 2 . 3 . 2 .', drums: { r: 'o.....o...o.....', z: 'o.o.o.o.o.o.o.o.' } });
  SONGS.tramjungle = as('tramwest', { bpm: 150, vol: 0.35, root: 60, scale: 'dorian', swing: 0, inst: { lead: 'marimba', bass: 'upright', arp: 'pizz', pad: 'strings' }, bass: '0 . 0 2 . 0 2 .', drums: { D: 'x..x..x.x..x..x.', e: '..x..x.x..x..x.x', t: 'x.......x.....x.', z: 'xxxxxxxxxxxxxxxx' } });
  SONGS.tramcity = as('tramwest', { bpm: 144, vol: 0.36, root: 50, scale: 'phrygian', swing: 0, form: ['A', 'B', 'A', 'A2'], inst: { lead: 'brass', bass: 'tuba', arp: 'sawbass', pad: 'strings' }, oct: { lead: 0, arp: -1 }, bass: '0 . . . 0 . . .', arp: '0 0 . 0 0 . 0 .', drums: { m: 'x.......x.......', t: 'x..x....x..xx...', s: '....x.......x...' } });
  SONGS.tramlagoon = as('tramwest', { bpm: 148, vol: 0.39, root: 60, scale: 'major', swing: 0.16, inst: { lead: 'accordion', bass: 'tuba', arp: 'pluck', comp: 'pizz' }, oct: { lead: 0 }, comp: '. x . x . x . x', drums: { k: 'x...x...x...x...', j: '..x...x...x...x.', s: '....x.......x...' } });
  SONGS.tramhome = as('tramwest', { bpm: 164, vol: 0.26, root: 62, scale: 'major', swing: 0, form: ['B', 'A', 'A2'], inst: { lead: 'brass', bass: 'bass', arp: 'pluck', pad: 'strings' }, oct: { lead: 0 }, drums: { k: 'x...x...x...x...', s: '....x.......x.xx', j: 'x.x.x.x.x.x.x.x.', m: 'x...............' } });

  // 36-3: a wide tune for the open sky, a rag that tumbles down the stairs with them, and the big fanfare at the bottom
  SONGS.fallsky = {
    bpm: 124, vol: 0.27, root: 60, scale: 'lydian', form: ['A', 'B', 'A', 'B2'],
    inst: { lead: 'brass', bass: 'bass', arp: 'pluck', pad: 'strings' },
    bass: '0 . 0 . 2 . 0 .', arp: '0 1 2 3 2 1 2 3 0 1 2 3 2 1 2 3', drums: { m: 'x.......x.....x.', h: 'x.x.x.x.x.x.x.x.', s: '....x.......x...' },
    sec: {
      A: { ch: [0, 4, 5, 1], lead: ['4 - - 2 7 - 4 .', '8 - - 6 4 - 6 .', '9 - - 7 5 - 7 .', '8 - 5 3 5 - 8 .'] },
      B: { ch: [1, 4, 0, 5], lead: ['10 - 8 5 8 - 10 .', '11 - 8 6 8 - 11 .', '11 - 9 7 11 - 14 .', '12 - 9 7 9 - - .'] },
      B2: { ch: [1, 4, 0, 0], lead: ['10 8 5 8 10 - 8 .', '8 6 4 6 8 - 11 .', '7 - 9 - 11 - - .', '7 - - - . . . .'] },
    },
  };
  SONGS.fallhouse = {
    bpm: 148, vol: 0.50, root: 60, scale: 'major', swing: 0.18, form: ['A', 'A2', 'B', 'A2'],
    inst: { lead: 'harpsi', bass: 'tuba', comp: 'banjo' },
    bass: '0 . 2 . 0 . 2 .', comp: '. x . x . x . x', drums: { k: 'x...x...x...x...', w: '..x...x...x...x.', s: '....o.......o.oo' },
    sec: {
      A: { ch: [0, 0, 4, 4], lead: ['11 9 7 9 4 - 2 .', '7 4 2 4 0 - -3 .', '8 6 4 6 1 - 4 .', '6 4 1 4 -1 - . .'] },
      A2: { ch: [0, 0, 4, 0], lead: ['11 9 7 9 4 - 2 .', '7 4 2 4 0 - -3 .', '4 6 8 6 4 6 8 .', '7 - 4 - 0 - . .'] },
      B: { ch: [5, 1, 4, 0], lead: ['9 7 5 7 2 - 5 .', '8 5 3 5 1 - 3 .', '4 6 8 6 4 2 1 .', '0 - 2 - 4 - . .'] },
    },
  };
  SONGS.fallshaft = as('fallhouse', { bpm: 166, vol: 0.39, root: 57, scale: 'harmonic', swing: 0, inst: { lead: 'fiddle', bass: 'sawbass', arp: 'pizz', pad: 'strings' }, bass: '0 0 2 0 0 0 2 0', arp: '3 2 1 0 3 2 1 0', drums: { k: 'x...x...x...x...', h: 'xxxxxxxxxxxxxxxx', s: '....x.......x..x', b: 'x...............' } });
  SONGS.fallslide = as('fallhouse', { bpm: 178, vol: 0.33, root: 59, scale: 'minor', swing: 0, form: ['A', 'B', 'A2', 'B'], inst: { lead: 'brass', bass: 'sawbass', arp: 'chiparp', pad: 'strings' }, bass: '0 0 0 0 0 0 2 0', arp: '3 2 1 0 3 2 1 0', drums: { m: 'x.......x.......', k: 'x..x..x.x..x..x.', s: '....x.......x.xx', h: 'x.xxx.xxx.xxx.xx' } });
  SONGS.fallbow = as('fallhouse', { bpm: 140, vol: 0.41, root: 62, form: ['A2', 'B'], inst: { lead: 'brass', bass: 'tuba', arp: 'bell', comp: 'accordion' }, oct: { arp: 1 }, arp: '. . . 3 . . 2 .', drums: { k: 'x...x...x...x...', s: '....x.......x.xx', j: 'x.x.x.x.x.x.x.x.', c: '....x.......x...' } });

  // 36-4: the ringmaster's march, played by five very different bands
  SONGS.showbikes = {
    bpm: 164, vol: 0.33, root: 57, scale: 'major', form: ['A', 'A2', 'B', 'A2'],
    inst: { lead: 'organ', bass: 'sawbass', arp: 'chiparp', comp: 'brass' }, oct: { lead: 0 },
    bass: '0 0 0 0 2 0 0 0', arp: '0 2 1 2 0 2 1 2', comp: 'x . . x . . . .', drums: { k: 'x..x..x.x..x..x.', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
    sec: {
      A: { ch: [0, 0, 4, 4], lead: ['4 3# 4 5 4 - 2 .', '0 - 2 4 7 - - .', '6 5# 6 8 6 - 4 .', '4 - 6 - 8 - - .'] },
      A2: { ch: [0, 3, 4, 0], lead: ['4 3# 4 7 9 - 7 .', '10 9 7 5 7 - 5 .', '8 9 8 6 4 - 6 .', '7 4 2 4 0 - . .'] },
      B: { ch: [5, 2, 3, 4], lead: ['9 - 7 5 9 - 7 .', '6 - 4 2 6 - 4 .', '7 5 3 5 7 - 10 .', '8 - 6 - 4 - - .'] },
    },
  };
  SONGS.showdive = as('showbikes', { bpm: 104, vol: 0.74, root: 58, inst: { lead: 'pizz', bass: 'tuba', comp: 'vibes' }, oct: { lead: 1 }, bass: '0 . . . 2 . . .', comp: '. . x . . . x .', drums: { s: 'oooooooooooooooo', r: 'x...............', w: '....x.......x...' } });
  SONGS.showair = as('showbikes', { bpm: 138, vol: 0.21, root: 60, scale: 'lydian', inst: { lead: 'flute', bass: 'bass', arp: 'pluck', pad: 'strings' }, oct: { lead: 0 }, bass: '0 . . 0 2 . 0 .', arp: '0 1 2 3 2 1 2 3 0 1 2 3 2 1 2 3', drums: { h: 'x.x.x.x.x.x.x.x.', s: 'o.oxo.o.o.oxo.oo', m: 'x...............' } });
  SONGS.showbounce = as('showbikes', { bpm: 152, vol: 0.46, root: 55, inst: { lead: 'accordion', bass: 'tuba', comp: 'pizz' }, oct: { lead: 1 }, bass: '0 . 2 . 0 . 2 .', comp: '. x . x . x . x', drums: { k: 'x...x...x...x...', w: '..x...x...x...x.', j: '....x.......x...' } });
  SONGS.showfinale = as('showbikes', { bpm: 172, vol: 0.35, root: 60, form: ['A2', 'B', 'A', 'A2'], inst: { lead: 'brass', bass: 'sawbass', arp: 'chiparp', pad: 'strings' }, oct: { lead: 0 }, drums: { m: 'x.......x.......', k: 'x..x..x.x..x..x.', s: '....x..o....x.xx', h: 'xxxxxxxxxxxxxxxx', j: '..x...x...x...x.' } });

  const st = () => G.mst || {};
  MODES.takeone.music = () => { const s = st(); return { song: ['chasetune', 'chasetune', 'chasebridge', 'chasestore', 'chaseroofs', 'chaseshow'][Math.max(0, s.part | 0)] }; };
  MODES.tramrun.music = () => { const s = st(), x = s.Q && s.flow !== 'surf' ? MODES.tramrun.at(s, s.S)[0] : s.flow === 'surf' ? 9e8 : 0; return { song: ['tramwest', 'trammoon', 'tramjungle', 'tramcity', 'tramlagoon', 'tramhome'][Math.max(0, TR.set(x))] }; };
  MODES.stuntfall.music = () => { const s = st(); return { song: ['fallsky', 'fallhouse', 'fallshaft', 'fallsky', 'fallslide', 'fallbow'][Math.max(0, s.part | 0)] }; };
  MODES.stuntshow.music = () => { const a = st().act || {}; return { song: a.name === 'The Grand Finale' ? 'showfinale' : { dive: 'showdive', plane: 'showair', bounce: 'showbounce' }[a.key] || 'showbikes' }; };
})();

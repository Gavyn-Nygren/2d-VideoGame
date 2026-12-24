/* Pip & Bo - World 28 Pyramid Sands: the world entry and its four level defs. */
'use strict';

/* World 28 is added from here (not in the WORLDS literal and LEVELS list of level-list.js), like Worlds 24 and 25, so
   it never conflicts with Worlds 26 and 27, which are built at the same time. World index 27. This file loads after the
   four World 28 level files and after Worlds 25-27, so its levels land in LEVELS after theirs (level codes come from
   the world number, so 28-1 is 28-1 whatever the load order).
   Pyramid Sands: an adventure in an old desert pyramid. Rolling boulders, dark tombs, sliding stone puzzles and a camel
   race across the dunes. An original look: no characters or likenesses from any film. Gavyn picked the theme and these
   four levels from ten ideas (Nov 2026); he skipped Sand Sled Dunes, Mummy Wake-Up Chase, Quicksand Rescue, Sandstorm
   Caravan, Scarab Elevator and Treasure Grab.
   Each level's def sits between its own BEGIN/END lines. */
// a hot desert day: deep blue sky to warm sand, golden dunes, sandstone blocks
WORLDS[27] = { name: 'Pyramid Sands', kits: ['world31/shrunk-kit.js'],   // (kits: the background painters load it too, js/painters.js)
  blurb: 'Outrun the rolling boulder, light up the dark tomb, slide the stone puzzles and race camels over the dunes!',
  theme: { skyTop: '#4f9be0', skyBot: '#ffe2a8', hillFar: '#f0c77a', hillNear: '#e0a85a', sun: 'rgba(255, 244, 200, 0.98)', sunGlow: 'rgba(255, 220, 140, 0.45)',
    stone: '#c49a5e', stoneLight: '#d9b47a', stoneEdge: '#8f6436', grass: '#f0cf86', grassDark: '#c99a5c', plank: '#a8783e', plankDark: '#6e4a26', rope: '#e8d2a0', ropeDark: '#8a6a3a' } };

const W28_SPAWN_MAP = [...Array(15).fill('.'.repeat(32)), '..1.2' + '.'.repeat(27), '.'.repeat(32), '.'.repeat(32)];
LEVELS.push(
  // ----- BEGIN 28-1 Rolling Boulder Run (mode 'boulderrun', js/levels/world28/rolling-boulder-run.js) -----
  // 28-1 Rolling Boulder Run (mode 'boulderrun', team, Gavyn's pick: "a giant boulder chases you down a tomb corridor").
  // Rebuilt in Dec 2026 as one long escape; its def (BR_DEF) and course are in its level file.
  BR_DEF,
  // ----- END 28-1 Rolling Boulder Run -----
  //
  //
  //
  // ----- BEGIN 28-2 Tomb Torch Explorers (mode 'tombtorch', js/levels/world28/tomb-torch-explorers.js) -----
  // 28-2 Tomb Torch Explorers (mode 'tombtorch', team, Gavyn's pick: "a dark tomb. One holds the torch to light the way,
  // the other finds hidden switches and traps"). One night in the tomb of a king who loved to sleep, fixed jobs: the map is
  // only the two spawns, the mode holds the way from the great door to the river Nile.
  { name: 'Tomb Torch Explorers', world: 27, drawn: true, kind: 'team', mode: 'tombtorch', ownStep: true, ownHUD: true, noFalls: true, noTiles: true, flowRooms: true, recordName: 'Tomb Torch Explorers 2',
    jobs: {
      torch: { title: 'Torch bearer', act: 'throw fire', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump',
        howTo: ['Your torch shows what is hidden. Stay close, beetles love the dark.', 'Throw fire at bowls, webs, ropes and wood.'] },
      finder: { title: 'Trap finder', act: 'swing pick', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump',
        howTo: ['Hit beetle seals and jam traps, but only in the light.', 'Torch out? Swing next to Pip and strike sparks.'] },
    },
    job: ['torch', 'finder'],
    tip: 'A king has been asleep in here for three thousand years. Whatever you do, do not wake him.',
    act: { label: 'throw fire', labels: ['throw fire', 'swing pick'] },
    loadScene: 'ttnight',
    theme: { skyTop: '#121d33', skyBot: '#4d5a70', look: { day: 1, dayCol: '#ffffff', rays: 0, haze: 0, mist: 0, soft: 0.1, shadow: 0.3, rim: 0.25, bevel: 0.18, deep: 0.04, bloom: 0.26, vignette: 0.24, shadowTint: '#241812', lightTint: '#fff0d8', sat: 1.1, contrast: 1.04 } },
    map: W28_SPAWN_MAP,
    rooms: [{ title: 'The Valley of Kings', sub: 'Somebody sleeps in there' }],
  },
  // ----- END 28-2 Tomb Torch Explorers -----
  //
  //
  //
  // ----- BEGIN 28-3 Sliding Stone Puzzle (mode 'stonepuzzle', js/levels/world28/sliding-stone-puzzle.js) -----
  // its def, map and rules are all in the level file (rebuilt Dec 2026 as one big scrolling map)
  SSP_DEF,
  // ----- END 28-3 Sliding Stone Puzzle -----
  //
  //
  //
  // ----- BEGIN 28-4 Camel Race (mode 'camelrace', js/levels/world28/camel-race.js) -----
  CM_DEF,
  // ----- END 28-4 Camel Race -----
);

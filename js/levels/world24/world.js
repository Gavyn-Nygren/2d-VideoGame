/* Pip & Bo - World 24 Toy Box Town: the world entry and its four level defs. */
'use strict';

/* World 24 is added from here (not in the WORLDS literal and LEVELS list of level-list.js), like World 25, so it never
   conflicts with World 23 Barnyard Fair, which is built at the same time. World index 23. This file loads after the
   four World 24 level files and before World 25's, so the levels land in LEVELS before 25-1.
   Toy Box Town: Pip and Bo are toy-sized in a kid's bedroom (a cosy carpeted floor, a bed, a tall bookshelf, a toy box,
   a night light). Nothing scary, nobody gets hurt. Gavyn picked the theme and these four levels from ten ideas
   (Nov 2026); he skipped RC Car Chase, Teddy Zipline, Lights Out Tidy-Up, Marble Run Maker, Toy Soldier March and
   Slot Car Grand Prix.
   Each level's def sits between its own BEGIN/END lines. */
// an old nursery by day: faded wallpaper, warm wood, a worn carpet
WORLDS[23] = { name: 'Toy Box Town', blurb: 'Ride a wind-up train, pop out of a jack-in-the-box, flop down the slinky stairs and win the pillow fort battle!',
  theme: { skyTop: '#a9b8bb', skyBot: '#efe0c4', hillFar: '#cbb59c', hillNear: '#b59c82', sun: 'rgba(255, 240, 204, 0.95)', sunGlow: 'rgba(244, 212, 156, 0.4)',
    stone: '#a9784a', stoneLight: '#c29462', stoneEdge: '#6f4a2c', grass: '#7f9a90', grassDark: '#56706a', plank: '#a8503c', plankDark: '#6f2f26', rope: '#cfae62', ropeDark: '#866a2c' } };

const W24_STUB_MAP = [...Array(15).fill('.'.repeat(32)), '..1.2' + '.'.repeat(27), '#'.repeat(32), '#'.repeat(32)];
LEVELS.push(
  // ----- BEGIN 24-1 Wind-Up Train Ride (mode 'windtrain', js/levels/world24/wind-up-train-ride.js) -----
  // Gavyn's pick: "one cranks the key, the other switches the tracks across the floor". One ride through the whole room:
  // Pip winds the engine, Bo lays the track in front of it. RAIL has the room; the map is only its size and two spawns.
  Object.assign({ name: 'Wind-Up Train Ride', world: 23, kind: 'team', mode: 'windtrain', recordName: 'Wind-Up Train Ride 2',
    drawn: true, big: true, noTiles: true, ownStep: true, ownHUD: true, noFalls: true, scenesInTurn: true, scenes: ['rail-rug', 'rail-block', 'rail-book', 'rail-sofa', 'rail-night', 'rail-quilt', 'rail-dawn'],
    cam: { zoom: 1, min: 0.4, look: 0, pad: [100, 100], y: 0.55, leash: false },
    jobs: {
      winder: { title: 'Driver', act: 'wind', legend: '<kbd>A</kbd><kbd>D</kbd> run along the roofs <kbd>W</kbd> jump <kbd>S</kbd> duck',
        howTo: ['Hold wind beside the key. A full spring is fast!'] },
      layer: { title: 'Track layer', act: 'loop', legend: '<kbd>W</kbd><kbd>S</kbd> bend the track',
        howTo: ['The railway goes wherever you go. Fly it along the marbles.'] },
    },
    act: { label: 'wind', labels: ['wind', 'loop'] },
    tip: 'Bo builds the track right in front of the train, Pip winds the key. Do not run out of railway!',
  }, Land.make(RAIL.COLS, RAIL.ROWS, m => { m.put(16, 83, '1'); m.put(28, 83, '2'); })),
  // ----- END 24-1 Wind-Up Train Ride -----
  //
  //
  //
  // ----- BEGIN 24-2 Jack-in-the-Box Launch (mode 'jackbox', js/levels/world24/jack-in-the-box-launch.js) -----
  // One trip along the toy shelves: Bo drives the box and works its spring, Pip flies off it and punches. The mode builds
  // everything (JACK.fresh); the map is only its size and the two spawns.
  Object.assign({ name: 'Jack-in-the-Box Launch', world: 23, kind: 'team', mode: 'jackbox', recordName: 'Jack-in-the-Box Launch 2',
    drawn: true, big: true, noTiles: true, ownStep: true, ownHUD: true, noFalls: true, scenesInTurn: true, scenes: ['toy-day', 'toy-desk', 'toy-night', 'toy-ceil'],
    cam: { zoom: 1.14, min: 0.6, look: 120, pad: [150, 100], y: 0.6, leash: false },
    jobs: {
      jack: { title: 'Jack', act: 'punch', legend: '<kbd>A</kbd><kbd>D</kbd> steer in the air <kbd>W</kbd> jump off',
        howTo: ['The boxing glove knocks down blocks, books and dominoes.'] },
      driver: { title: 'Driver', act: 'pop', legend: '<kbd>A</kbd><kbd>D</kbd> drive the box <kbd>W</kbd> hop',
        howTo: ['Hold to wind the spring, let go to pop. More winding, more height.'] },
    },
    act: { label: 'pop', labels: ['punch', 'pop'] },
    tip: 'Bo drives and pops the spring, Pip flies and punches. There is a lost teddy on top of the wardrobe!',
  }, Land.make(JACK.COLS, JACK.ROWS, m => { m.put(8, 106, '1'); m.put(7, 108, '2'); })),
  // ----- END 24-2 Jack-in-the-Box Launch -----
  //
  //
  //
  // ----- BEGIN 24-3 Slinky Stairs (mode 'slinky', js/levels/world24/slinky-stairs.js) -----
  // Pip and Bo are the two ends of one slinky, walking down a whole house. The mode builds it all (SLK.course).
  Object.assign({ name: 'Slinky Stairs', world: 23, kind: 'team', mode: 'slinky', recordName: 'Slinky Stairs 2',
    drawn: true, big: true, noTiles: true, ownStep: true, ownHUD: true, noFalls: true, scenesInTurn: true, scenes: ['house-attic', 'house-landing', 'house-hall', 'house-kitchen', 'house-garden'],
    cam: { zoom: 1.3, min: 0.6, look: 110, pad: [150, 120], y: 0.56, leash: false },
    act: { label: 'flip' },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> steer in the air', bo: '<kbd>←</kbd><kbd>→</kbd> steer in the air', pad: 'stick ◀ ▶ steer in the air,' },
    tip: 'You are the two ends of one slinky! Whoever is behind flips over. Flip just as your partner lands for a perfect one.',
  }, Land.make(SLK.COLS, SLK.ROWS, m => { m.put(11, 22, '1'); m.put(8, 22, '2'); })),
  // ----- END 24-3 Slinky Stairs -----
  //
  //
  //
  // ----- BEGIN 24-4 Pillow Fort Battle (mode 'pillowfort', js/levels/world24/pillow-fort-battle.js) -----
  // 24-4 Pillow Fort Battle (mode 'pillowfort', versus, best of 5, Gavyn's pick: "build up your fort and toss plushies to
  // knock the other one down"; rebuilt December 2026): stack your own fort from a balloon, a teddy king sits down on top,
  // then the pillow fight. The towers are real (a small physics engine). Five rounds in five make-believes: castles, ships
  // on a blanket sea, lights out, the floor is lava, the moon. The map is only the two starts.
  Object.assign({ name: 'Pillow Fort Battle', world: 23, kind: 'versus', mode: 'pillowfort',
    drawn: true, big: true, noTiles: true, ownStep: true, ownHUD: true, noFalls: true, scenesInTurn: true, scenes: ['fort-castle', 'fort-sea', 'fort-dark', 'fort-lava', 'fort-moon'],
    match: { bestOf: 5, roundTime: 60 },
    cam: { zoom: 0.8, min: 0.55, look: 0, pad: [100, 80], y: 0.6, leash: false },
    act: { label: 'throw' },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> run, <kbd>W</kbd> jump, <kbd>S</kbd> hold the fort steady', bo: '<kbd>←</kbd><kbd>→</kbd> run, <kbd>↑</kbd> jump, <kbd>↓</kbd> hold the fort steady', pad: 'stick ◀ ▶ run, A jump, ▼ hold the fort steady,' },
    tip: 'Stack your fort, then knock the other king off his! Hold to throw far. Press just as a pillow comes to catch it.' },
    Land.make(PFORT.COLS, PFORT.ROWS, m => { m.put(13, 22, '1'); m.put(30, 22, '2'); })),
  // ----- END 24-4 Pillow Fort Battle -----
);

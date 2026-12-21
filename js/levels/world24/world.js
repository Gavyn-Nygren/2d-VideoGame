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
// a kid's bedroom by day: soft blue wallpaper fading to a warm lamp glow; a cosy carpet floor, wooden shelves, toy-block colours
WORLDS[23] = { name: 'Toy Box Town', blurb: 'Ride a wind-up train, pop out of a jack-in-the-box, flop down the slinky stairs and win the pillow fort battle!',
  theme: { skyTop: '#9fc4f0', skyBot: '#fff0d8', hillFar: '#e8c6e0', hillNear: '#d6a9cf', sun: 'rgba(255, 240, 200, 0.95)', sunGlow: 'rgba(255, 220, 160, 0.4)',
    stone: '#c98a52', stoneLight: '#dca06a', stoneEdge: '#8e5a2e', grass: '#7cc4e8', grassDark: '#4f93c0', plank: '#e8574a', plankDark: '#a33328', rope: '#f6d65a', ropeDark: '#a8862a' } };

const W24_STUB_MAP = [...Array(15).fill('.'.repeat(32)), '..1.2' + '.'.repeat(27), '#'.repeat(32), '#'.repeat(32)];
LEVELS.push(
  // ----- BEGIN 24-1 Wind-Up Train Ride (mode 'windtrain', js/levels/world24/wind-up-train-ride.js) -----
  // 24-1 Wind-Up Train Ride (mode 'windtrain', team, Gavyn's pick: "one cranks the key, the other switches the tracks
  // across the floor"). The winder rides the engine and winds its key with the action on the beat (▼ brakes); the
  // switcher runs ahead and flips levers, kicks blocks off the rails, lowers the drawbridge book, helps toy passengers on
  // and rings the bell at the end of each stretch, then they swap. The map is only the two spawns; the mode builds each
  // stretch from its course (tokens: see the top of the level file).
  { name: 'Wind-Up Train Ride', world: 23, kind: 'team', mode: 'windtrain', ownStep: true, ownHUD: true, noFalls: true, roomWord: 'Stretch',
    jobs: {
      winder: { title: 'Winder', act: 'wind', legend: '<kbd>F</kbd> wind on the gold ring <kbd>S</kbd> hold to brake',
        howTo: ['Wind with steady presses, not mashing.'] },
      switcher: { title: 'Switcher', act: 'switch', legend: '<kbd>A</kbd><kbd>D</kbd> run <kbd>W</kbd> jump <kbd>S</kbd> drop down',
        howTo: ['Switch flips levers and kicks blocks off the track.'] },
    },
    jobOf: 'wind', jobSwap: 'You swap jobs every stretch.',
    tip: 'The winder winds the train, the switcher runs ahead to flip levers and kick blocks!',
    act: { label: 'switch', labels: ['wind', 'switch'] },
    map: [...Array(15).fill('.'.repeat(32)), '..1.2' + '.'.repeat(27), '.'.repeat(32), '.'.repeat(32)],
    rooms: [
      {
        title: 'Rug Run', wind: 0, look: 'rug', act: { label: 'switch', labels: ['wind', 'switch'] },
        tip: 'Pip winds the key on the beat, Bo runs ahead: flip the lever away from the dead end, kick the block off!',
        course: ['f450', 'S:{W}: wind the key on the gold ring!', 'f100', '*:40:5:60', 'f400', 'S:{R}: run ahead and do the track jobs!', 'f250',
          '*:150:3:60', 'f300', 'b', 'f350', '*:40:4:60', 'f250', 'S:Flip the lever away from the dead end', 'f200', 'W:780:up', 'f250',
          '*:150:2:70', 'f200', 'P:Teddy', 'f300', '*:40:4:60', 'f250', 'O:ball', 'f300', 'd', 'f300', '*:150:3:60', 'f200',
          'S:Bonus stars up top!', 'f100', 'W:780:both:up', 'f300', '*:40:4:60', 'f250', 'E'],
      },
      {
        title: 'Under the Bed', wind: 1, look: 'bed', act: { label: 'switch', labels: ['switch', 'wind'] },
        tip: 'Swap! Bo winds, Pip switches. Shoo the dust bunnies, mind the yo-yo, and pick up Duck!',
        course: ['f400', 'S:Swap! {W} winds, {R} switches', 'f100', '*:40:4:60', 'f250', 'Z:700', 'S:Dust bunnies! Jump over them', 'f400', 'u',
          'f400', '*:150:3:60', 'f250', 'K', 'f300', 'O:yoyo', 'f300', '*:40:4:60', 'f200', 'W:780:low', 'f300', 'P:Duck', 'f300',
          'Z:500', 'f250', '*:150:3:60', 'f300', 'u', 'f300', 'd', 'f300', '*:40:4:60', 'f250', 'E'],
      },
      {
        title: 'Bookshelf Bridge', wind: 0, look: 'shelf', act: { label: 'switch', labels: ['wind', 'switch'] },
        tip: 'Pip winds again! Bo jumps the gap and pulls the bookmark to lower the drawbridge book. Wait for the metronome!',
        course: ['f400', 'S:Up on the bookshelf!', 'f52', 'r220:70', '*:40:4:60', 'f300', 'r220:0', 'f250', '*:150:3:60', 'f200', 'b', 'f300',
          'S:Jump the gap, pull the bookmark', 'f200', 'D:130', 'f300', '*:40:4:60', 'f200', 'O:metro', 'f300', 'W:780:both:low', 'f300',
          'P:Robot', 'f300', 'r200:60', '*:40:3:60', 'f240', 'r200:0', 'f200', 'd', 'f300', '*:40:4:60', 'f250', 'E'],
      },
      {
        title: 'Toy Box Station', wind: 1, look: 'box', finale: true, act: { label: 'switch', labels: ['switch', 'wind'] },
        tip: 'Bo winds, Pip switches, all the way to the toy box! Stop at the station and ring the bell.',
        course: ['f400', 'S:Last stretch to the toy box!', 'f100', '*:40:4:60', 'f250', 'b', 'f300', 'W:760:low', 'f250', '*:150:3:60', 'f200',
          'O:ball', 'f300', 'Z:500', 'f250', 'd', 'f300', '*:40:4:60', 'f200', 'P:Bunny', 'f300', 'W:760:up', 'f300', '*:40:4:60', 'f250',
          'b', 'f300', '*:150:3:60', 'f250', 'E'],
      },
    ],
  },
  // ----- END 24-1 Wind-Up Train Ride -----
  //
  //
  //
  // ----- BEGIN 24-2 Jack-in-the-Box Launch (mode 'jackbox', js/levels/world24/jack-in-the-box-launch.js) -----
  // One trip along the toy shelves: Bo drives the box and works its spring, Pip flies off it and punches. The mode builds
  // everything (JACK.fresh); the map is only its size and the two spawns.
  Object.assign({ name: 'Jack-in-the-Box Launch', world: 23, kind: 'team', mode: 'jackbox', recordName: 'Jack-in-the-Box Launch 2',
    big: true, noTiles: true, ownStep: true, ownHUD: true, noFalls: true, scenes: ['toy-day', 'toy-desk', 'toy-night', 'toy-ceil'],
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
    big: true, noTiles: true, ownStep: true, ownHUD: true, noFalls: true, scenes: ['house-attic', 'house-landing', 'house-hall', 'house-kitchen', 'house-garden'],
    cam: { zoom: 1.2, min: 0.6, look: 110, pad: [150, 120], y: 0.56, leash: false },
    act: { label: 'flip' },
    legend: { pip: '<kbd>A</kbd><kbd>D</kbd> steer in the air', bo: '<kbd>←</kbd><kbd>→</kbd> steer in the air', pad: 'stick ◀ ▶ steer in the air,' },
    tip: 'You are the two ends of one slinky! Whoever is behind flips over. Flip just as your partner lands for a perfect one.',
  }, Land.make(SLK.COLS, SLK.ROWS, m => { m.put(11, 22, '1'); m.put(8, 22, '2'); })),
  // ----- END 24-3 Slinky Stairs -----
  //
  //
  //
  // ----- BEGIN 24-4 Pillow Fort Battle (mode 'pillowfort', js/levels/world24/pillow-fort-battle.js) -----
  // 24-4 Pillow Fort Battle (mode 'pillowfort', versus, best of 5, Gavyn's pick: "build up your fort and toss plushies
  // to knock the other one down"). Pip's pillow fort is on the left, Bo's on the right, a teddy bear flag on each. The
  // toy box in the middle pops out the same toy to both sides: hold the action to aim a plushie (let go to toss),
  // press it at your fort to build with a pillow, ▼ drops. 5 wobbles or no blocks under him and your teddy topples:
  // you lose the round; at the bell the bigger fort wins. The map is the room's walls, floor and spawns; the mode puts
  // the fort blocks in as 'P' tiles every round (MODES.pillowfort).
  { name: 'Pillow Fort Battle', world: 23, kind: 'versus', mode: 'pillowfort', match: { bestOf: 5, roundTime: 75 },
    act: { label: 'toss' }, stomp: false,
    legend: { down: 'drop', padDown: 'down drops' },
    tip: 'Hold the action to aim a plushie, let go to toss! Press it at your fort to build with a pillow. Topple their teddy!',
    switches: {}, signs: [],
    map: [
      ...Array(15).fill('#' + '.'.repeat(30) + '#'),
      '#........1............2........#',
      '#'.repeat(32),
      '#'.repeat(32),
    ],
  },
  // ----- END 24-4 Pillow Fort Battle -----
);

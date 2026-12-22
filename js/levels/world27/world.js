/* Pip & Bo - World 27 Robot Factory: the world entry and its four level defs. */
'use strict';

/* World 27 is added from here (not in the WORLDS literal and LEVELS list of level-list.js), like Worlds 24 and 25, so
   it never conflicts with World 26 Circus Big Top, built at the same time. World index 26. This file loads after the
   World 27 level files (and after World 25 and 26), so its levels land in LEVELS after 26-4.
   Robot Factory: a bright, busy robot factory (steel halls, conveyor belts, cranes, warning stripes, friendly helper
   robots). Nothing scary, nobody gets hurt: bumps are "Boing!"s, "Clonk!"s and "Bonk!"s. Gavyn picked the theme and these
   four levels from ten ideas (Nov 2026); he skipped Battery Relay, Rocket Boot Test, Circuit Board Maze, Scrap Chute
   Sort, Drone Race and Spare Parts Grab.
   Each level's def sits between its own BEGIN/END lines. */
WORLDS[26] = { name: 'Robot Factory', blurb: 'Pilot a giant mech, ride the runaway assembly line, build paths with a magnet crane and win the Robot Rumble!',
  theme: { skyTop: '#4b5d86', skyBot: '#c4d0ea', hillFar: '#6f86b6', hillNear: '#56607e', sun: 'rgba(255, 220, 140, 0.9)', sunGlow: 'rgba(255, 200, 120, 0.35)',
    stone: '#6a7296', stoneLight: '#8a96b4', stoneEdge: '#3c4468', grass: '#ffc53d', grassDark: '#b9850f', plank: '#9aa8c8', plankDark: '#5d6a8e', rope: '#c4cee6', ropeDark: '#4a5270' } };

const W27_MAP = [...Array(15).fill('.'.repeat(32)), '..1.2' + '.'.repeat(27), '.'.repeat(32), '.'.repeat(32)];
LEVELS.push(
  // ----- BEGIN 27-1 Mech Suit Duo (mode 'mechduo', js/levels/world27/mech-suit-duo.js) -----
  // One huge robot suit with two pilots: Pip is the legs (stride, jump, crouch, kick), Bo is the arms (punch, aim, rocket fist).
  // They chase the red suit BRUTE through a hangar, a yard, up a shaft and over the rooftops, and beat it at the reactor.
  MECH_DEF,
  // ----- END 27-1 Mech Suit Duo -----
  //
  //
  //
  // 27-2 Runaway Assembly Line (rebuilt Dec 2026, js/levels/world27/runaway-assembly-line.js)
  ALINE_DEF,
  //
  //
  //
  // ----- BEGIN 27-3 Magnet Crane Crew (mode 'magcrane', js/levels/world27/magnet-crane-crew.js) -----
  MC_DEF,
  // ----- END 27-3 Magnet Crane Crew -----
  //
  //
  //
  // ----- BEGIN 27-4 Robot Rumble (mode 'robotrumble', js/levels/world27/robot-rumble.js) -----
  // 27-4 Robot Rumble (versus, best of 5, Gavyn's pick: "grab parts off a belt to build your own robot fast, then the
  // robots wrestle to push each other off the platform"). Each round: a build (walk into parts, carry them to your own
  // pad; legs, body, arms, head) then a rumble on a platform over a foam pit (hold the action to charge a shove, ▼
  // braces). The map is the build floor and the belt ('=' row 12, cols 10-21); the mode draws everything else.
  { name: 'Robot Rumble', world: 26, kind: 'versus', mode: 'robotrumble', ownStep: true, ownHUD: true, match: { bestOf: 5 },
    act: { label: 'shove' }, stomp: false,
    legend: { down: 'drop a part, brace', padDown: 'down drops a part or braces' },
    howTo: ['Build: press down to put a part down. Rumble: hold down to brace.'],
    tip: 'Build: grab parts off the belt, carry them to your pad. Rumble: hold the action to charge, let go to shove them off!',
    switches: {}, signs: [],
    map: [
      ...Array(12).fill('.'.repeat(32)),
      '..........' + '='.repeat(12) + '..........',
      '.'.repeat(32),
      '...1........................2...',
      '#'.repeat(32),
      '#'.repeat(32),
      '#'.repeat(32),
    ],
  },
  // ----- END 27-4 Robot Rumble -----
);

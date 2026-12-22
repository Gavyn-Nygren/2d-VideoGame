/* Pip & Bo - World 26 Circus Big Top: the world entry and its four level defs. */
'use strict';

/* World 26 is added from here (not in the WORLDS literal and LEVELS list of level-list.js), like Worlds 24 and 25, so it
   never conflicts with other worlds being built at the same time. World index 25. This file loads after the four
   World 26 level files (and after World 25), so its levels land in LEVELS after 25-1.
   Circus Big Top: a red-and-white striped big top with spotlights, a sawdust ring, a safety net and a cheering crowd,
   and outside it the midway and fairground. Nothing scary, nobody gets hurt (misses are "Boing!"s into the net,
   "Honk!"s and "Whoa!"s). Gavyn picked the theme and these four levels from ten ideas (Nov 2026); he skipped Tightrope
   Shoulder Ride, Trampoline Tower, Unicycle Juggle Parade, Lion Tamer Hoops, Juggling Pass and Balloon Animal Battle.
   Each level's def sits between its own BEGIN/END lines. */
// under the big top: deep plum night inside the tent, striped red canvas, warm spotlight gold
WORLDS[25] = { name: 'Circus Big Top', blurb: 'Fly on the trapeze, drive the clown car, ride the cannon and race on wobbly stilts!',
  theme: { skyTop: '#3a1c48', skyBot: '#ffd9a8', hillFar: '#e8443a', hillNear: '#c9302c', sun: 'rgba(255, 240, 190, 0.95)', sunGlow: 'rgba(255, 220, 150, 0.4)',
    stone: '#b5462e', stoneLight: '#d0603e', stoneEdge: '#7a2a1c', grass: '#ffd36b', grassDark: '#c99a2e', plank: '#e8443a', plankDark: '#9a2a22', rope: '#f6e2b0', ropeDark: '#a8864a' } };

const W26_STUB_MAP = [...Array(15).fill('.'.repeat(32)), '..1.2' + '.'.repeat(27), '.'.repeat(32), '.'.repeat(32)];
LEVELS.push(
  // ----- BEGIN 26-1 Trapeze Catch (mode 'trapeze', js/levels/world26/trapeze-catch.js) -----
  TZ_DEF,
  // ----- END 26-1 Trapeze Catch -----
  //
  //
  //
  // ----- BEGIN 26-2 Clown Car Getaway (js/levels/world26/clown-car-getaway.js) -----
  CC_DEF,
  // ----- END 26-2 Clown Car Getaway -----
  //
  //
  //
  // ----- BEGIN 26-3 Human Cannonball Tour (js/levels/world26/human-cannonball-tour.js) -----
  HC_DEF,
  // ----- END 26-3 Human Cannonball Tour -----
  //
  //
  //
  // ----- BEGIN 26-4 Stilt Race (mode 'stiltrace', js/levels/world26/stilt-race.js) -----
  // 26-4 Stilt Race (mode 'stiltrace', versus, best of 5, scrolls right, Gavyn's pick): race on wobbly stilts down the
  // midway. ◀ ▶ steer your lean (lean forward to go faster, too far and you topple), ▲ hops boxes and ducks, ▼ ducks the
  // bunting, the action windmills your arms to steady. First under the finish banner wins the round.
  { name: 'Stilt Race', world: 25, kind: 'versus', mode: 'stiltrace', ownStep: true,
    match: { bestOf: 5, roundTime: 60 },
    act: { label: 'steady' },
    legend: {
      pip: '<kbd>A</kbd><kbd>D</kbd> lean <kbd>W</kbd> hop <kbd>S</kbd> duck',
      bo: '<kbd>←</kbd><kbd>→</kbd> lean <kbd>↑</kbd> hop <kbd>↓</kbd> duck',
      pad: 'stick leans, <span data-glyph="a"></span> hops, down ducks,',
    },
    tip: 'Lean ▶ to stride faster, but not too far or you topple! ▲ hop the popcorn, ▼ duck the bunting, the action steadies.',
    switches: {}, signs: [],
    map: W26_STUB_MAP,
  },
  // ----- END 26-4 Stilt Race -----
);

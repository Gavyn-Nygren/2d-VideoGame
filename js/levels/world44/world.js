/* Pip & Bo - World 44 Mount Olympus: the world entry (3D, like Worlds 41 to 43). */
'use strict';

/* World 44 is added from here (not in level-list.js), so it never conflicts with other worlds. World index 43.
   Gavyn (2026-12-02): World 44 is Mount Olympus, Greek myths, in 3D. Its LAST level, 44-4 Hydra Marsh, was built first
   ("I really like the Hydra Marsh but it seems better as a final level"), so it sets `slot: 4` on its def and 44-1 to
   44-3 slot in before it later, each pushing its own def from its own file (worldLevels() in level-list.js orders a
   world by slot). This file only sets the world; its levels push themselves.
   Every World 44 level shares the Olympus kit (js/levels/world44/olympus-kit.js, OLYMPUS), loaded on demand with the 3D
   kit, and calls OLYMPUS.seed() first thing in its scene build. The world song is `olympus` (olympus-music.js). */
WORLDS[43] = { name: 'Mount Olympus', blurb: 'Myths come alive at the foot of the gods\' mountain. Be heroes together!',
  theme: { skyTop: '#6fb2e8', skyBot: '#fff1d0', hillFar: '#c9d6e6', hillNear: '#7fa36a', sun: 'rgba(255,246,210,0.96)', sunGlow: 'rgba(255,222,150,0.38)',
    stone: '#d8cdb4', stoneLight: '#f2ead8', stoneEdge: '#9c8f74', grass: '#6f9a4e', grassDark: '#47693a', plank: '#a87a4a', plankDark: '#6a4a2a', rope: '#e2c27a', ropeDark: '#8a6a32' } };

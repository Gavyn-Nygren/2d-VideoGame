/* Pip & Bo - World 29 Ninja Dojo: the world entry. */
'use strict';

/* World 29 is added from here (not in the WORLDS literal and LEVELS list of level-list.js), like Worlds 24 to 28, so it
   never conflicts with other worlds being built at the same time. World index 28. This file loads after the four
   World 29 level files, so its levels land in LEVELS after the earlier worlds' (level codes come from the world number).
   Unlike Worlds 24 to 28, each level's def lives at the bottom of its own level file as NINJA.defs.<mode>; this file
   only sets the order.
   Ninja Dojo: a moonlit old town of tiled rooftops, paper lanterns, a guarded fortress, a downhill market street and a
   training dojo. Cartoon ninjas: foam-soft throwing stars that go "bonk", guards who get dizzy, nobody gets hurt.
   Gavyn picked the theme and these four levels from ten ideas (Nov 2026); he skipped Bamboo Forest Dash, Castle Wall
   Climb, Kite Glider Escape, Dojo Trap Hall, Smoke Bomb Heist and Rooftop Race. */
// a moonlit night: deep blue sky, a pale moon, weathered blue-grey tiles, moss, dark timber
WORLDS[28] = { name: 'Ninja Dojo', blurb: 'Swing over moonlit rooftops, sneak past the guards, ride a runaway rickshaw and duel with throwing stars!',
  theme: { skyTop: '#16223c', skyBot: '#6a7a8a', hillFar: '#3d4e64', hillNear: '#28374a', sun: 'rgba(243, 236, 208, 0.98)', sunGlow: 'rgba(214, 220, 214, 0.32)',
    stone: '#56606c', stoneLight: '#7b8690', stoneEdge: '#272f3a', grass: '#6f7f50', grassDark: '#46563a', plank: '#8a5f42', plankDark: '#573b2a', rope: '#e2d0a6', ropeDark: '#937c52' } };

// 29-1 Rooftop Moonlight Run, 29-2 Shadow Sneak, 29-3 Runaway Rickshaw, 29-4 Throwing Star Duel (Gavyn's order)
LEVELS.push(...['roofrun', 'shadowsneak', 'rickshaw', 'starduel'].map(k => NINJA.defs[k]).filter(Boolean));

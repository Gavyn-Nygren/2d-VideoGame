/* Pip & Bo - World 36 Movie Studio: the one name the four levels share.
   STUDIO.defs.<mode>   the level definitions (each at the bottom of its own level file; world.js puts them in order)
   STUDIO.quiet(id)     true for the computer's half of a one-player game (no prompts over that hero)
   Pip and Bo are stunt performers at Gigantic Pictures, a big, chaotic film studio where nothing goes to plan. In every level
   what has a yellow PROP tag is fake (paper, foam, sugar glass: smash it) and what has red and white stripes is real (steel,
   stone: keep off). Nobody gets hurt on screen: a failure is a "CUT!" and a retake. The pictures are in film-art.js (FILM:
   crew, crowd, lamps, cameras), film-places.js (backdrops), fall-art.js, chase-art.js and tram-art.js. */
'use strict';

const STUDIO = { defs: {}, quiet: id => SHRUNK.quiet(id) };

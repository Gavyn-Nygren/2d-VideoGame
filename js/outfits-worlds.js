/* Pip & Bo - Outfits for Worlds 1-31: what Pip and Bo wear in each world and level (the system is js/outfits.js). */
'use strict';

/* Gavyn (Nov 2026): Pip and Bo get outfits unique to each level where it fits. New worlds declare their own
   (WORLDS[n].outfit or def.outfit, see js/outfits.js); this file only covers the worlds built before outfits, by
   level name, so level-list.js stays as it was.
   The rule of thumb: Pip keeps orange showing, Bo keeps blue, and the two never wear the same hat. A level whose own
   code already puts a hat on someone for their job (Runaway Ship's captain, Train Tracks' builder, Krakatoa's leader,
   Snowball Fight's bobble hats) gets the outfit without hats (`noHats`). */

/* ---------- World 1 Sunny Meadow: their everyday look (no outfit, so new players meet the real Pip and Bo) ---------- */

/* ---------- World 2 Block Party: builders ---------- */
defineOutfit('builders', {
  pip: [['hardhat', { col: '#ffc53d' }], ['overalls', { col: '#8a5a32', pocket: true }]],
  bo: [['hardhat', { col: '#f4f6fa', lamp: true }], ['vest', { col: '#d6ff3a' }], ['belt', { col: '#8a5a32', pouch: '#8a5a32' }]],
});
defineOutfit('steeplejacks', { // Sky Tower: ropes and warm caps for the high storeys
  pip: [['flatcap', { col: '#e8c98a' }], ['shirt', { col: '#fff', top: -8, stripes: '#3fbf6a' }], ['belt', { col: '#5a3418', pouch: '#8a5a32' }], ['lasso', {}]],
  bo: [['beanie', { col: '#ffd23f', trim: '#fff', pom: false }], ['overalls', { col: '#dfe6f0', patch: '#ffd23f' }], ['neckerchief', { col: '#3fbf6a', dots: '#fff' }]],
});
defineOutfit('royals', { // Crown Keep: capes to fight over the crown in (no hats: the crown is the prize)
  pip: [['cape', { col: '#c8202a', lining: '#ffc53d' }], ['belt', { col: '#ffc53d', buckle: '#e8483a' }]],
  bo: [['cape', { col: '#6a3fc8', lining: '#ffc53d' }], ['belt', { col: '#ffc53d', buckle: '#5bd0ff' }]],
});

/* ---------- World 3 Fairway Fun: golfers ---------- */
defineOutfit('golf', {
  pip: [['visor', { col: '#fff', band: '#fff' }], ['shirt', { col: '#fff', top: -8, collar: 'own' }], ['belt', { col: '#2b2840', buckle: '#c9d0da' }]],
  bo: [['flatcap', { col: '#c8a46a' }], ['vest', { col: '#3fbf6a', buttons: '#fff' }], ['bowtie', { col: '#2b2840' }]],
});

// wooden shoes, turned the way they face
defineOutfitPart('clogs', { draw(c, o, k) {
  const g = c.g, col = k(o.col || '#ffcf3f', c), ink = o.ink || '#7a4c12', f = c.face >= 0 ? 1 : -1;
  for (const x of [-5.6, 5.6]) { g.beginPath(); g.moveTo(x - f * 5, 0.4); g.quadraticCurveTo(x - f * 5.8, -5, x - f * 2, -5); g.lineTo(x + f * 1.6, -4.4); g.quadraticCurveTo(x + f * 5.6, -5.4, x + f * 6.8, -2.6); g.quadraticCurveTo(x + f * 6.6, 0.4, x + f * 4, 0.4); g.closePath(); ofFillStroke(g, col, ink, 1); g.fillStyle = 'rgba(255,255,255,0.45)'; ofCircle(g, x + f * 3.4, -3, 0.9); g.fill(); }
} });
// a low, hard straw hat with a ribbon that flutters behind (the cheese carriers')
defineOutfitPart('strawhat', { layer: 'head', lift: 6, draw(c, o, k) {
  const g = c.g, col = k(o.col || '#e9c66a', c), band = k(o.band || '#2b2840', c), ink = o.ink || OF_INK, f = c.face >= 0 ? 1 : -1, w = Math.sin(c.t * 5) * 1.4 - c.vx * 0.006;
  g.strokeStyle = band; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-f * 8, -26); g.quadraticCurveTo(-f * 14, -24 + w, -f * 17, -20 + w); g.stroke();
  g.beginPath(); g.ellipse(0, -25.4, 14.5, 2.9, 0, 0, 6.3); ofFillStroke(g, col, ink, 1.2); g.beginPath(); g.moveTo(-8.4, -26); g.lineTo(-7.6, -32); g.quadraticCurveTo(0, -33.6, 7.6, -32); g.lineTo(8.4, -26); g.quadraticCurveTo(0, -24.6, -8.4, -26); g.closePath(); ofFillStroke(g, col, ink, 1.2);
  g.fillStyle = band; g.beginPath(); g.moveTo(-8.2, -27.6); g.lineTo(-8.4, -25.8); g.quadraticCurveTo(0, -24.4, 8.4, -25.8); g.lineTo(8.2, -27.6); g.quadraticCurveTo(0, -26.2, -8.2, -27.6); g.fill(); g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(2.4, -31.4, 3.4, 0.7, 0, 0, 6.3); g.fill();
} });
defineOutfit('millers', { // Windmill Way: the miller, and a carrier from the cheese market
  pip: [['flatcap', { col: '#3a3440' }], ['vest', { col: '#3a3440', buttons: '#ffcf3f' }], ['neckerchief', { col: '#d8402f' }], ['clogs', { col: '#ffcf3f' }]],
  bo: [['strawhat', { col: '#8fd07a', band: '#2f7a58' }], ['shirt', { col: '#ffffff', top: -9, collar: '#ffffff' }], ['neckerchief', { col: '#2f8a63' }], ['clogs', { col: '#f4e2b4', ink: '#7a5a2c' }]],
});
defineOutfit('airfair', { // Bounce House: a trampoline acrobat, and the showman with the pump
  pip: [['headband', { col: '#ffcf3f' }], ['shirt', { col: '#ffcf3f', top: -9, emblem: '#ffffff', side: '#e8483a' }], ['belt', { col: '#ffffff', buckle: '#ffcf3f' }]],
  bo: [['tophat', { col: '#2f8a5a', band: '#ffe14a' }], ['vest', { col: '#2f8a5a', buttons: '#ffe14a' }], ['bowtie', { col: '#ffe14a' }]],
});

// a doorman's round cap with a gold band and a chin strap
defineOutfitPart('pillbox', { layer: 'head', lift: 5, draw(c, o, k) {
  const g = c.g, col = k(o.col || '#2f8a72', c), band = k(o.band || '#ffcf3f', c), ink = o.ink || OF_INK, f = c.face >= 0 ? 1 : -1;
  g.beginPath(); g.moveTo(-8.6, -25); g.lineTo(-7.8, -32.4); g.quadraticCurveTo(0, -34.6, 7.8, -32.4); g.lineTo(8.6, -25); g.quadraticCurveTo(0, -22.8, -8.6, -25); ofFillStroke(g, col, ink, 1.2);
  g.fillStyle = band; g.beginPath(); g.moveTo(-8.5, -27.4); g.lineTo(-8.6, -25); g.quadraticCurveTo(0, -22.8, 8.6, -25); g.lineTo(8.5, -27.4); g.quadraticCurveTo(0, -25.2, -8.5, -27.4); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(-f * 2, -31.8, 4.4, 1.1, 0, 0, 6.3); g.fill();
  g.fillStyle = band; ofStar(g, f * 2.4, -29, 2.2); g.fill();
} });
defineOutfit('doormen', { // Portal Park: the doorman of all the doors, and a traveller made of glass
  pip: [['goggles', { col: '#8a5a32', glass: '#ffe9a0' }], ['scarf', { col: '#ffd23f', stripe: '#ffffff' }]],
  bo: [['pillbox', { col: '#2f8a72', band: '#ffcf3f' }], ['shirt', { col: '#2f8a72', top: -9, collar: '#ffcf3f' }], ['buttons', { col: '#ffcf3f' }]],
});

/* ---------- World 4 Rumble Park ---------- */
defineOutfit('wrestlers', { // King of the Hill
  pip: [['headband', { col: '#ffd23f', tails: true }], ['shirt', { col: '#c8202a', top: -7, belt: '#ffd23f' }]],
  bo: [['headband', { col: '#fff', tails: true, stripe: '#2f5fc4' }], ['shirt', { col: '#2b2840', top: -7, belt: '#5bd0ff' }]],
});
defineOutfit('snowday', { // Snowball Fight: its own bobble hats soak hits, so scarves only
  pip: [['scarf', { col: '#3fbf6a', stripe: '#fff' }]],
  bo: [['scarf', { col: '#6a3fc8', stripe: '#fff' }]],
});
defineOutfit('beach', { // Hot Potato Volleyball
  pip: [['visor', { col: '#ff8fc7', band: '#ff8fc7' }], ['lei', { cols: ['#ffd23f', '#fff', '#ff8fc7'] }], ['shades', { frame: '#ff8fc7' }]],
  bo: [['sunhat', { col: '#f2d07a', band: '#5bd0ff', flower: '#ff8fc7' }], ['lei', { cols: ['#ff8fc7', '#b28dff', '#fff'] }]],
});
defineOutfit('painters', { // Paint the Floor
  pip: [['cap', { col: '#fff', peak: '#fff' }], ['overalls', { col: '#f6efdf' }], ['dots', { col: 'ownDark', at: [[-6, -3, 1.2], [5, -7, 1], [7, -2, 1.4]] }]],
  bo: [['beret', { col: '#6a3fc8' }], ['apron', { col: '#f6efdf', stain: 'own' }]],
});

/* ---------- World 5 Road Trip ---------- */
defineOutfit('roadtrip', {
  pip: [['cap', { col: '#e8483a', peak: '#fff', letter: '★', letterCol: '#ffd23f' }], ['shades', {}]],
  bo: [['sunhat', { col: '#f2d07a', band: '#3fbf6a' }], ['backpack', { col: '#3fbf6a', roll: '#ffd23f' }]],
});
defineOutfit('pizza', { // Pizza Delivery
  pip: [['cap', { col: '#e8483a', peak: '#e8483a', trim: '#fff', letter: 'P', letterCol: '#fff' }], ['apron', { col: '#fff', trim: '#e8483a' }]],
  bo: [['chef', { band: '#3fbf6a' }], ['apron', { col: '#fff', trim: '#3fbf6a', stain: '#ffc53d' }]],
});
defineOutfit('icetrip', { // Ice Slide
  pip: [['beanie', { col: '#3fbf6a', trim: '#fff', pom: '#fff', stripe: '#fff' }], ['scarf', { col: '#ffd23f', stripe: '#e8483a' }]],
  bo: [['earmuffs', { col: '#ff8fc7', band: '#2b2840' }], ['scarf', { col: '#3fc8b0', stripe: '#fff' }]],
});
defineOutfit('firefighters', { // Rising Lava
  pip: [['helmet', { col: '#e8202a', stripe: '#ffd23f', visor: '#ffd23f' }], ['shirt', { col: '#3a3a4a', top: -7, stripes: null, belt: '#ffd23f' }]],
  bo: [['helmet', { col: '#ffd23f', stripe: '#2b2840', visor: '#2b2840' }], ['shirt', { col: '#3a3a4a', top: -7, belt: '#ffd23f' }]],
});

/* ---------- World 6 Backyard Bash ---------- */
defineOutfit('chefs', { // Monster Feeding
  pip: [['chef', { band: 'own' }], ['apron', { col: '#fff', trim: 'own', stain: '#8a5a32' }]],
  bo: [['chef', { band: 'own' }], ['scarf', { col: '#3fbf6a', stripe: '#fff' }], ['apron', { col: '#fff', trim: 'own' }]],
});
defineOutfit('tugteam', { // Tug of War
  pip: [['headband', { col: '#fff', badge: '#e8483a' }], ['shirt', { col: '#fff', top: -8, number: 1, numCol: 'own', side: 'own' }]],
  bo: [['headband', { col: '#fff', badge: '#2f5fc4' }], ['shirt', { col: '#fff', top: -8, number: 2, numCol: 'own', side: 'own' }]],
});
defineOutfit('railway', { // Train Tracks: the driver and the track layer
  pip: [['captain', { col: '#4a4a5a', band: '#e8483a', peak: '#23222e' }], ['overalls', { col: '#4a4a5a', button: '#f2c14e' }], ['neckerchief', { col: '#e8483a', dots: '#fff' }]],
  bo: [['hardhat', { col: '#ffd23f' }], ['overalls', { col: '#6a4a2a', button: '#f2c14e' }], ['neckerchief', { col: '#ffd23f', dots: '#fff' }]],
});

/* ---------- World 7 Castle Quest ---------- */
defineOutfit('knights', {
  pip: [['knight', { plume: '#ffd23f' }], ['armor', { emblem: 'own', mail: true }]],
  bo: [['knight', { plume: '#5bd0ff', col: '#e0c070' }], ['armor', { col: '#e0c070', emblem: 'own' }]],
});
defineOutfit('cannoneers', { // Cannon Crew: goggles for the smoke, a cloth against the soot
  pip: [['goggles', { up: true, frame: '#c8902e', strap: '#5a3418', lens: '#bff0ea' }], ['neckerchief', { col: '#ffd23f', dots: '#8a2430' }]],
  bo: [['bandana', { col: '#ffd23f', dots: '#1f5f52' }], ['belt', { col: '#5a3418', buckle: '#ffd23f' }]],
});
defineOutfit('crashdrivers', { // Bumper Cars: racing helmets and chequered shirts
  pip: [['helmet', { col: '#ffd23f', stripe: '#e8483a', visor: '#2b2840' }], ['diamonds', { cols: ['own', '#fff'] }]],
  bo: [['helmet', { col: '#7dffb0', stripe: '#fff', visor: '#2b2840' }], ['diamonds', { cols: ['own', '#fff'] }]],
});
defineOutfit('burglars', { // Laser Vault: cartoon cat burglars sneaking through the vault
  pip: [['beanie', { col: '#2b2840', trim: '#2b2840', pom: false }], ['domino', {}], ['shirt', { col: '#fff', top: -9, stripes: '#2b2840' }]],
  bo: [['flatcap', { col: '#2b2840' }], ['domino', {}], ['shirt', { col: '#fff', top: -9, stripes: '#2b2840' }], ['backpack', { col: '#5a3418' }]],
});

/* ---------- World 8 Lucky Casino ---------- */
defineOutfit('casino', {
  pip: [['visor', { col: '#3fbf6a', band: '#3fbf6a', glass: true }], ['vest', { col: '#c8202a', buttons: '#ffd23f' }], ['bowtie', { col: '#2b2840' }]],
  bo: [['tophat', { col: '#2b2840', band: '#ffd23f', tall: 10 }], ['bowtie', { col: '#3fbf6a', dots: '#fff' }], ['vest', { col: '#2b2840', buttons: '#ffd23f' }]],
});

defineOutfit('luckycharms', { // Slot Machine Run: a lucky green hat and a die
  pip: [['tophat', { col: '#2f9f56', band: '#ffd23f', tall: 9, flower: true, lift: 9 }], ['vest', { col: '#2f9f56', buttons: '#ffd23f' }], ['bowtie', { col: '#ffd23f' }]],
  bo: [['dicehat', {}], ['shirt', { col: '#fff', top: -7, side: 'own', vstripe: '#2b2840' }], ['bowtie', { col: '#ffd23f' }]],
});
defineOutfit('moneybags', { // Coin Pusher: a stack of coins against a piggy bank
  pip: [['coinhat', {}], ['sash', { col: '#ffd23f' }], ['belt', { col: '#8a5a32', buckle: '#ffd23f', pouch: '#c8862a' }]],
  bo: [['piggyhat', {}], ['neckerchief', { col: '#ff9fb8', dots: '#fff' }], ['belt', { col: '#ffd23f', buckle: '#ff9fb8' }]],
});

/* ---------- World 9 Great Escapes ---------- */
defineOutfit('romans', { // Pompeii Escape
  pip: [['flowers', { laurel: true, col: '#7ac25c' }], ['tunic', { col: '#f6efdf', belt: '#c8202a' }]],
  bo: [['flowers', { laurel: true, col: '#ffc53d' }], ['tunic', { col: '#f6efdf', belt: '#6a3fc8' }]],
});
defineOutfit('frisco', { // San Francisco 1906 Quake
  pip: [['flatcap', { col: '#8a7a66' }], ['overalls', { col: '#6a5a4a' }], ['neckerchief', { col: '#e8483a' }]],
  bo: [['bowler', { col: '#3a3030' }], ['vest', { col: '#4a4a5a', buttons: '#ffd23f' }], ['bowtie', { col: '#ffd23f' }]],
});
defineOutfit('iceage', { // Ice Age Glacier
  pip: [['headband', { col: '#c8a070', stripe: '#f4ead0' }], ['cavefur', { col: '#c8a070', spots: '#7a4a1a' }]],
  bo: [['hood', { col: '#9a7a5a', fur: '#f4ead0' }], ['cavefur', { col: '#e8d8b0', spots: '#9a7a5a' }]],
});
defineOutfit('explorers1883', { // Krakatoa Ash Run
  pip: [['pith', {}], ['vest', { col: '#c8b080' }], ['neckerchief', { col: '#e8483a' }]],
  bo: [['bandana', { col: '#2fbf9f' }], ['vest', { col: '#a89060' }], ['neckerchief', { col: '#2fbf9f' }], ['backpack', { col: '#7a5a3a' }]],
});

/* ---------- World 10 Collector's Vault (boss): the heroes' capes ---------- */
defineOutfit('vaultheroes', {
  pip: [['cape', { col: '#c8202a', lining: '#ffd23f' }], ['domino', { col: '#c8202a' }], ['belt', { col: '#ffd23f', buckle: '#fff' }]],
  bo: [['cape', { col: '#ffd23f', lining: '#6a3fc8' }], ['domino', { col: '#2b2840' }], ['belt', { col: '#ffd23f', buckle: '#fff' }]],
});

/* ---------- World 11 Summer Games ---------- */
defineOutfit('divers', { // Synchro Diving
  pip: [['swimcap', { col: '#fff', stripe: 'own' }], ['goggles', { frame: '#2b2840', lens: 'rgba(255,200,120,0.5)' }]],
  bo: [['swimcap', { col: '#fff', stripe: 'own' }], ['goggles', { frame: '#2b2840', lens: 'rgba(150,230,255,0.5)' }]],
});
defineOutfit('cyclists', { // Tandem Velodrome
  pip: [['helmet', { col: '#fff', stripe: 'own', vents: true }], ['shirt', { col: 'own', top: -8, side: '#ffd23f' }]],
  bo: [['helmet', { col: '#fff', stripe: 'own', vents: true }], ['shirt', { col: 'own', top: -8, side: '#ffd23f' }]],
});
defineOutfit('runners', { // Hurdle Dash, Javelin Throw
  pip: [['headband', { col: '#fff', stripe: 'own' }], ['shirt', { col: '#fff', top: -8, number: 1, numCol: '#2b2840', side: 'own' }]],
  bo: [['headband', { col: '#fff', stripe: 'own' }], ['shirt', { col: '#fff', top: -8, number: 2, numCol: '#2b2840', side: 'own' }]],
});

defineOutfit('javelinriders', { // Javelin Throw: goggles and scarves, for they fly on it
  pip: [['goggles', { up: true, frame: '#2b2840', lens: '#ffd88a' }], ['shirt', { col: '#fff', top: -8, vstripe: 'own', side: 'own' }], ['scarf', { col: '#ffd23f', stripe: '#fff' }]],
  bo: [['goggles', { up: true, frame: '#2b2840', lens: '#9ff0ff' }], ['shirt', { col: '#fff', top: -8, vstripe: 'own', side: 'own' }], ['scarf', { col: '#7dffb0', stripe: '#fff' }]],
});

/* ---------- World 12 Winter Games ---------- */
defineOutfit('curlers', { // Curling
  pip: [['beanie', { col: '#c8202a', trim: '#fff', stripe: '#fff', pom: '#fff' }], ['shirt', { col: '#c8202a', top: -8, stripes: '#fff' }]],
  bo: [['beanie', { col: '#2b3a8a', trim: '#fff', stripe: '#fff', pom: '#fff' }], ['shirt', { col: '#2b3a8a', top: -8, stripes: '#fff' }]],
});
defineOutfit('sledders', { // Bobsled, Ski Jump
  pip: [['helmet', { col: '#c8202a', stripe: '#fff' }], ['goggles', { ski: true, frame: '#2b2840', lens: 'rgba(255,190,80,0.6)' }]],
  bo: [['helmet', { col: '#2b3a8a', stripe: '#fff' }], ['goggles', { ski: true, frame: '#2b2840', lens: 'rgba(140,220,255,0.6)' }]],
});
defineOutfit('skijumpers', { // Ski Jump: Pip on skis, Bo at the fan
  pip: [['beanie', { col: '#c8202a', trim: '#fff', pom: true }], ['goggles', { ski: true, frame: '#2b2840', lens: 'rgba(255,190,80,0.6)' }], ['shirt', { col: '#fff', top: -7, stripes: '#c8202a' }]],
  bo: [['earmuffs', { col: '#ffd23f', band: '#fff' }], ['goggles', { up: true, ski: true, frame: '#2b2840', lens: 'rgba(140,220,255,0.8)' }], ['scarf', { col: '#7dffb0', stripe: '#fff' }]],
});
defineOutfit('hockey', { // Ice Hockey
  pip: [['helmet', { col: '#fff', stripe: 'own' }], ['cage', {}], ['shirt', { col: 'own', top: -9, number: 9, numCol: '#fff' }]],
  bo: [['helmet', { col: '#2b2840', stripe: 'own' }], ['cage', {}], ['shirt', { col: 'own', top: -9, number: 4, numCol: '#fff' }]],
});

/* ---------- World 13 Spooky Hollow: Halloween costumes ---------- */
defineOutfit('halloween', {
  pip: [['pumpkinhat', { leaf: false }], ['cape', { col: '#1c1a36', lining: '#ff8a1e' }], ['bowtie', { col: '#3fbf6a' }]], // (the sprout is the pumpkin's leaf)
  bo: [['wizard', { witch: true, col: '#3a2a5a', band: '#7dffb0', buckle: true, stars: false }], ['cape', { col: '#3a2a5a', lining: '#7dffb0', len: 0.9 }]],
});
defineOutfit('ghosthunters', { // Haunted Mansion
  pip: [['goggles', { up: true, frame: '#2b2840', lens: 'rgba(125,255,176,0.6)' }], ['shirt', { col: '#c8b080', top: -8, belt: '#5a3418' }], ['tank', { col: '#c9d0da' }]],
  bo: [['cap', { col: '#3fbf6a', peak: '#2b2840' }], ['shirt', { col: '#c8b080', top: -8, belt: '#5a3418' }], ['tank', { col: '#c9d0da' }]],
});

/* ---------- World 14 Dino Valley: an explorer and a kid in a dino suit ---------- */
defineOutfit('dinos', {
  pip: [['pith', {}], ['backpack', { col: '#8a5a32', roll: '#3fbf6a' }], ['neckerchief', { col: '#3fbf6a' }]],
  bo: [['dinohood', { col: '#5cc27f' }], ['tail', { col: '#5cc27f', spikes: '#ffc53d' }]],
});

defineOutfit('pterocrew', { // Pterodactyl Express: an eggshell helmet, and a hood like Petra's
  pip: [['eggshell', {}], ['neckerchief', { col: '#4fc0b0' }], ['belt', { col: '#8a5a32', pouch: '#c8a060' }]],
  bo: [['pterohood', {}], ['wings', { col: '#8fe0d8' }]],
});
defineOutfit('tarpullers', { // Tar Pit Pull: a hat like Little Horn's, and rain gear against the tar
  pip: [['tricera', {}], ['belt', { col: '#5a3418', pouch: '#8a5a32' }], ['lasso', { col: '#8fc060' }]],
  bo: [['rainhat', { col: '#ffd23f' }], ['apron', { col: '#ffd23f', trim: '#c8902a', stain: '#2b2230' }]],
});

/* ---------- World 15 Orbit Outpost: space suits ---------- */
defineOutfit('space', {
  pip: [['spacesuit', { stripe: 'own' }], ['spacehelmet', { ring: '#e8eef8', light: '#ff5a5a' }], ['tank', { col: '#e8eef8', jet: true, flame: false }]],
  bo: [['spacesuit', { stripe: 'own' }], ['spacehelmet', { ring: '#e8eef8', light: '#5bd0ff' }], ['tank', { col: '#e8eef8', jet: true, flame: false }]],
});

defineOutfit('stationcrew', { // Gravity Flip Station: indoors, so a cap and a headset with the suits
  pip: [['cap', { col: '#fff', peak: '#ffc53d', trim: '#ffc53d' }], ['spacesuit', { stripe: 'own' }]],
  bo: [['headset', { col: '#e8eef8', cup: '#7dffb0', mic: '#ffd23f' }], ['spacesuit', { stripe: 'own' }]],
});
defineOutfit('space-nohat', { from: 'space', noHats: true }); // Moon Buggy Crew draws its own bubble helmets

/* ---------- World 16 Sugar Rush Factory ---------- */
defineOutfit('candy', {
  pip: [['chef', { band: '#ff8fc7' }], ['apron', { col: '#fff', trim: '#ff8fc7', pocket: '#ff8fc7' }]],
  bo: [['cap', { col: '#fff', peak: '#ff8fc7', trim: '#ff8fc7' }], ['apron', { col: '#ffe0f0', trim: '#b28dff', stain: '#8a5a32' }]],
});
defineOutfitPart('paperhat', { layer: 'head', lift: 6, draw(c, o, k) { // a sweet maker's folded paper hat: flat, so sweets can ride on it
  const g = c.g, ink = o.ink || OF_INK; g.beginPath(); g.moveTo(-12.4, -22.6); g.lineTo(-10.2, -31.4); g.quadraticCurveTo(0, -29, 10.2, -31.4); g.lineTo(12.4, -22.6); g.quadraticCurveTo(0, -20.4, -12.4, -22.6); g.closePath(); ofFillStroke(g, k(o.col || '#fff8ee', c), ink, 1.4);
  g.save(); g.clip(); g.fillStyle = k(o.stripe || '#ff8fc7', c); for (let x = -13; x < 13; x += 5.2) g.fillRect(x, -33, 2.4, 13); g.fillStyle = 'rgba(40,10,40,0.16)'; g.fillRect(-13, -24.4, 26, 5); g.restore();
} });
defineOutfit('sweetworks', { // Conveyor Belt Chaos
  pip: [['paperhat', { stripe: '#ff8fc7' }], ['overalls', { col: '#ffe6a0', button: '#d8405f', pocket: true }], ['bowtie', { col: '#d8405f' }]],
  bo: [['paperhat', { stripe: '#8a5ad0' }], ['overalls', { col: '#fff1dc', button: '#8a5ad0' }], ['bowtie', { col: '#8a5ad0' }]],
});
defineOutfit('candyraft', { // Chocolate River Raft
  from: 'candy', pip: [['chef', { band: '#ff8fc7' }], ['lifevest', { col: '#ff8fc7' }]],
  bo: [['cap', { col: '#fff', peak: '#ff8fc7', trim: '#ff8fc7' }], ['lifevest', { col: '#ffd23f' }]],
});
defineOutfit('sprinkles', { // Sprinkle Catch (versus): the level puts a catching basket on each head, so shop aprons and bow ties only
  pip: [['apron', { col: '#fff1dc', trim: '#3fae5a', pocket: '#3fae5a' }], ['bowtie', { col: '#3fae5a' }]],
  bo: [['apron', { col: '#fff1dc', trim: '#c9428a', pocket: '#c9428a' }], ['bowtie', { col: '#c9428a' }]],
});

/* ---------- World 17 Jungle Jamboree ---------- */
defineOutfit('jungle', {
  pip: [['pith', { col: '#d6c290', band: '#3fbf6a' }], ['vest', { col: '#a88a50' }], ['backpack', { col: '#6a8a3a' }]],
  bo: [['feather', { cols: ['#b28dff', '#ffd23f', '#3fbf6a'] }], ['vest', { col: '#8a6a3a' }], ['belt', { col: '#5a3418', pouch: '#8a5a32' }]],
});
defineOutfit('canoe', { // River Rapids Canoe
  pip: [['pith', { col: '#d6c290', band: '#3fbf6a' }], ['lifevest', { col: '#ff7a1e' }]],
  bo: [['feather', { cols: ['#b28dff', '#ffd23f', '#3fbf6a'] }], ['lifevest', { col: '#ffd23f' }]],
});

defineOutfit('waterclimbers', { // Waterfall Climb: a helmet and a rain hat for all that water
  pip: [['helmet', { col: '#3fbf6a', stripe: '#fff', vents: true }], ['ropecoil', { ring: '#ffd23f' }], ['belt', { col: '#5a3418', pouch: '#8a5a32' }]],
  bo: [['rainhat', { col: '#ffd23f' }], ['backpack', { col: '#6a8a3a', roll: '#ffd23f' }], ['lifevest', { col: '#ffd23f' }]],
});
defineOutfit('treetoppers', { // Vine Swing: furs and leaves, wild swingers both
  pip: [['flowers', { laurel: true }], ['cavefur', { col: '#ffc23a', spots: '#7a3a12' }]],
  bo: [['feather', { cols: ['#fff', '#7dd89f', '#fff'], band: '#3fbf6a' }], ['cavefur', { col: '#eef3fb', spots: '#5a6a86' }]],
});

/* ---------- World 18 Pirate Cove ---------- */
defineOutfit('pirates', {
  pip: [['tricorn', { col: '#2b2840', trim: '#ffc53d', feather: '#e8483a' }], ['sash', { col: '#c8202a', knot: true }], ['belt', { col: '#5a3418' }]],
  bo: [['bandana', { col: '#1f9f8f', dots: '#fff' }], ['shirt', { col: '#fff', top: -9, stripes: '#2f5fc4' }]],
});
defineOutfit('pirates-nohat', { from: 'pirates', noHats: true }); // Runaway Ship draws captain and deckhand hats itself
// Grapple & Zip: riggers, a coil of rope over the shoulder for the hook
defineOutfit('riggers', {
  pip: [['headband', { col: '#3fbf6a', tails: true, stripe: '#fff' }], ['shirt', { col: '#fff', top: -8, stripes: '#3fbf6a' }], ['ropecoil', { ring: '#ffd23f' }]],
  bo: [['bandana', { col: '#ffd23f', dots: '#fff' }], ['shirt', { col: '#fff', top: -8, stripes: '#2f5fc4' }], ['ropecoil', {}]],
});

defineOutfit('beachpirates', { // Tide Pool Dig: pirates with their sleeves rolled up
  pip: [['sunhat', { col: '#f2d07a', band: '#2b2840' }], ['eyepatch', {}], ['vest', { col: '#1f9f8f' }], ['belt', { col: '#5a3418', buckle: '#ffd23f' }]],
  bo: [['beanie', { col: '#3fd0b0', trim: '#fff', pom: false }], ['shirt', { col: '#fff', top: -8, stripes: '#1f9f8f' }], ['belt', { col: '#5a3418', pouch: '#8a5a32' }]],
});

/* ---------- World 19 Tumbleweed Gulch ---------- */
defineOutfit('cowboys', { // Train Heist Hop: a white hat and a black hat
  pip: [['cowboy', { col: '#e6d6b2', band: '#a8362c' }], ['neckerchief', { col: '#c8402f', dots: '#fff' }], ['vest', { col: '#35685f', star: true }]],
  bo: [['cowboy', { col: '#4a3a3a', band: '#c8a050' }], ['neckerchief', { col: '#ffd23f' }], ['belt', { col: '#5a3418', buckle: '#ffd23f' }]],
});
defineOutfit('railroaders', { // Handcar Hustle
  pip: [['captain', { col: '#2f4f55', band: '#c8402f', peak: '#1c2a30', badge: '#ffd23f' }], ['overalls', { col: '#3f7a78' }], ['neckerchief', { col: '#f0e2c0' }]],
  bo: [['flatcap', { col: '#dfe6f0' }], ['overalls', { col: '#dfe6f0' }], ['neckerchief', { col: '#ffd23f' }]],
});

/* ---------- World 20 Dragon Peak (boss): knights ---------- */
defineOutfit('dragonknights', {
  pip: [['knight', { plume: '#ffd23f' }], ['armor', { emblem: 'own', mail: true }], ['cape', { col: '#c8202a', len: 0.8 }]],
  bo: [['knight', { plume: '#5bd0ff', col: '#e0c070' }], ['armor', { col: '#e0c070', emblem: 'own' }], ['cape', { col: '#2b3a8a', len: 0.8 }]],
});

/* ---------- World 21 Sky Kingdom: aviators ---------- */
defineOutfit('aviators', {
  pip: [['pilotcap', { col: '#8a5a32', lens: '#9fe0ff' }], ['scarf', { col: '#fff' }]],
  bo: [['pilotcap', { col: '#5a3a24', lens: '#ffd88a' }], ['scarf', { col: '#ffd23f' }]],
});
defineOutfit('kitefliers', { // Kite Tandem: helmets, and the tail of their kite tied on behind
  pip: [['kitetail', { cols: ['#ffd23f', '#ff8fc7', '#7dd89f', '#ffd23f'] }], ['helmet', { col: '#ffd23f', stripe: '#fff', vents: true }], ['vest', { col: '#7dd89f' }], ['belt', { col: '#fff', buckle: '#ff8fc7' }]],
  bo: [['kitetail', { cols: ['#9ff0ff', '#ffd23f', '#fff', '#b28dff'] }], ['helmet', { col: '#fff', stripe: '#9ff0ff', vents: true }], ['vest', { col: '#ffd23f' }], ['belt', { col: '#fff', buckle: '#9ff0ff' }]],
});
defineOutfit('cloudbuilders', { // Cloud Bridge Builder: winged caps and tool belts
  pip: [['wingcap', { col: '#ffd23f', trim: '#c8862a' }], ['tunic', { col: '#fff', belt: '#ffd23f' }]],
  bo: [['wingcap', { col: '#dff3ff', trim: '#ffd23f', wing: '#ffe9a8' }], ['wings', { col: '#ffffff' }], ['belt', { col: '#ffd23f', buckle: '#fff', pouch: '#8a5a32' }]],
});

/* ---------- World 22 Coral Deep: divers ---------- */
defineOutfit('scuba', {
  pip: [['divemask', { frame: '#ffc53d', snorkel: '#ff6b4a' }], ['shirt', { col: '#1c2a4a', top: -6, side: 'own' }], ['tank', { col: '#ffc53d' }]],
  bo: [['divemask', { frame: '#7dffb0', snorkel: '#ffd23f' }], ['shirt', { col: '#1c2a4a', top: -6, side: 'own' }], ['tank', { col: '#e8eef8' }]],
});

defineOutfit('scuba-nohat', { from: 'scuba', noHats: true }); // Treasure Diver Rope: the diver wears the level's brass helmet
defineOutfit('submariners', { // Submarine Duo: the captain and the deckhand
  pip: [['captain', { col: '#fff', band: '#2b2840', peak: '#1c1a36', badge: '#ffd23f' }], ['shirt', { col: '#fff', top: -8, stripes: '#e8483a' }], ['mustache', { col: '#6a3a20' }]],
  bo: [['sailorhat', { ribbon: '#2f5fc4' }], ['shirt', { col: '#fff', top: -8, stripes: '#2f5fc4' }], ['neckerchief', { col: '#ffd23f' }]],
});

/* ---------- World 23 Barnyard Fair ---------- */
defineOutfit('farmers', {
  pip: [['sunhat', { col: '#f2d07a', band: '#e8483a' }], ['overalls', { col: '#3f8a56', patch: '#ffd23f' }]],
  bo: [['cap', { col: '#3fbf6a', peak: '#3fbf6a', trim: '#fff' }], ['overalls', { col: '#c9a066', button: '#fff', patch: '#e8483a' }], ['neckerchief', { col: '#ffd23f' }]],
});
defineOutfit('pigherds', { // Runaway Pigs: herders with a lasso
  pip: [['cowboy', { col: '#e8c98a', band: '#e8483a' }], ['vest', { col: '#8a5a32' }], ['neckerchief', { col: '#e8483a', dots: '#fff' }], ['lasso', {}]],
  bo: [['flatcap', { col: '#7a9a4a' }], ['vest', { col: '#6a4a2a' }], ['neckerchief', { col: '#ffd23f', dots: '#fff' }], ['belt', { col: '#5a3418', pouch: '#8a5a32' }]],
});
defineOutfit('hotdogs', { // Hot Dog Stand Rush
  pip: [['cap', { col: '#e8483a', peak: '#ffd23f', letter: '★', letterCol: '#ffd23f' }], ['apron', { col: '#fff', trim: '#e8483a', stain: '#e8483a' }]],
  bo: [['visor', { col: '#ffd23f', band: '#fff' }], ['apron', { col: '#fff', trim: '#ffd23f', stain: '#ffc53d' }]], // ketchup for Pip, mustard for Bo
});
defineOutfit('pieeaters', { // Pie-Eating Contest: the level ties its own paper bibs on, so just hats
  pip: [['sunhat', { col: '#f2d07a', band: '#e8483a' }]],
  bo: [['cap', { col: '#3fbf6a', peak: '#3fbf6a', trim: '#fff' }]],
});

/* ---------- World 24 Toy Box Town ---------- */
defineOutfit('toys', {
  pip: [['propeller', { cols: ['#e8483a', '#ffd23f', '#3fbf6a', '#b28dff'] }], ['overalls', { col: '#ffd23f', button: '#e8483a' }]],
  bo: [['tophat', { col: '#2b2840', band: '#ffd23f', tall: 9 }], ['shirt', { col: '#2b3a8a', top: -9, belt: '#fff' }], ['buttons', { col: '#ffd23f' }]],
});
defineOutfit('slinky', { // Slinky Stairs: the coil sits on their heads, so no hats: rainbow jumpers and scarves
  pip: [['shirt', { col: '#fff6e2', top: -9, stripes: '#ff8a2c' }], ['neckerchief', { col: '#ffd23f' }]],
  bo: [['shirt', { col: '#fff6e2', top: -9, stripes: '#7a4fe0' }], ['neckerchief', { col: '#3fd0b0' }]],
});
defineOutfit('pyjamas', { // Pillow Fort Battle
  pip: [['nightcap', { col: '#ffc53d', stripe: '#fff', pom: '#fff' }], ['shirt', { col: '#ffc53d', top: -9, stripes: '#fff' }]],
  bo: [['nightcap', { col: '#7dd89f', stripe: '#fff', pom: '#fff' }], ['shirt', { col: '#7dd89f', top: -9, stripes: '#fff' }]],
});
defineOutfit('trainride', { // Wind-Up Train Ride
  pip: [['captain', { col: '#c8202a', band: '#2b2840', peak: '#1c1a36' }], ['overalls', { col: '#c8202a', button: '#ffd23f' }]],
  bo: [['propeller', { cols: ['#ff8fc7', '#7dd89f', '#ffd23f', '#b28dff'], blade: '#b28dff' }], ['overalls', { col: '#ffd23f', button: '#e8483a' }]],
});

/* ---------- World 25 Zombie Acres: home-made armour ---------- */
defineOutfit('zombiefort', {
  pip: [['helmet', { col: '#3fbf6a', stripe: '#fff', visor: '#2b2840' }], ['shirt', { col: '#6a8a3a', top: -8, belt: '#5a3418' }], ['belt', { col: '#5a3418', pouch: '#8a5a32' }]],
  bo: [['saucepan', {}], ['overalls', { col: '#6a5a4a' }], ['neckerchief', { col: '#ffd23f' }]],
});

/* ---------- World 26 Circus Big Top ---------- */
defineOutfit('acrobats', { // Trapeze Catch: spangled leotards in their own colours
  pip: [['headband', { col: '#ffd23f' }], ['shirt', { col: 'own', top: -9, emblem: '#ffd23f', side: '#ffd23f' }]],
  bo: [['headband', { col: '#ffd23f' }], ['shirt', { col: 'own', top: -9, emblem: '#ffd23f', side: '#ffd23f' }]],
});
defineOutfit('clowns', { // Clown Car Getaway
  pip: [['clownwig', { col: '#7dd89f', hat: '#2b2840' }], ['clownnose', {}], ['ruff', { cols: ['#ffd23f', '#7dd89f'] }]],
  bo: [['clownwig', { col: '#ff8fc7', hat: false }], ['clownnose', {}], ['ruff', { cols: ['#ffd23f', '#ff8fc7'] }]],
});
defineOutfit('harlequins', { // Stilt Race: fools with bells
  pip: [['jester', { cols: ['#e8483a', '#ffd23f'] }], ['diamonds', { cols: ['own', '#ffe9a8'] }], ['ruff', { cols: ['#fff', '#ffd23f'] }]],
  bo: [['jester', { cols: ['#3fbf9f', '#b28dff'], two: true }], ['diamonds', { cols: ['own', '#dff3ff'] }], ['ruff', { cols: ['#fff', '#3fbf9f'] }]],
});
defineOutfit('cannonball', { // Human Cannonball Tour: the level gives the flier a helmet, so capes and belts
  pip: [['cape', { col: '#c8202a', lining: '#ffd23f' }], ['belt', { col: '#ffd23f', buckle: '#c8202a' }]],
  bo: [['cape', { col: '#2b3a8a', lining: '#ffd23f' }], ['belt', { col: '#ffd23f', buckle: '#2b3a8a' }]],
});

/* ---------- World 27 Robot Factory ---------- */
defineOutfit('factory', {
  pip: [['hardhat', { col: '#ffc53d' }], ['goggles', { up: false, frame: '#2b2840', lens: 'rgba(125,255,176,0.35)' }], ['overalls', { col: '#5a6a7a', button: '#ffc53d' }]],
  bo: [['antenna', { col: '#7dffb0' }], ['vest', { col: '#d6ff3a' }], ['belt', { col: '#5a6a7a', buckle: '#c9d0da', pouch: '#5a6a7a' }]],
});

defineOutfit('mechpilots', { // Mech Suit Duo
  pip: [['helmet', { col: '#f4f7fb', stripe: 'own', visor: '#ffc53d' }], ['shirt', { col: '#3a4152', top: -8, side: 'own', belt: '#ffc53d', emblem: '#ffc53d' }]],
  bo: [['headset', { col: '#39405a', cup: '#ffd23f' }], ['shirt', { col: '#3a4152', top: -8, side: 'own', belt: '#7dffb0', emblem: '#7dffb0' }]],
});
defineOutfit('scrappers', { // Magnet Crane Crew: the crane driver and the loader
  pip: [['cap', { col: '#ffc53d', peak: '#2b2840', letter: '★', letterCol: '#2b2840' }], ['vest', { col: '#d6ff3a' }], ['belt', { col: '#5a4a3a', buckle: '#c9d0da', pouch: '#8a5a32' }], ['neckerchief', { col: '#e8483a', dots: '#fff' }]],
  bo: [['hardhat', { col: '#fff', lamp: true }], ['goggles', { up: true, frame: '#2b2840', lens: '#7dffb0' }], ['apron', { col: '#8a6a4a', pocket: '#5a3a24', trim: '#5a3a24' }]],
});
defineOutfit('boxrobots', { // Robot Rumble: home-made robot suits
  pip: [['botbox', { col: '#f0b070', bolt: '#b8763c' }], ['botpanel', { col: '#f0b070' }]],
  bo: [['botbox', { col: '#c9d6e6', bolt: '#8a94a4' }], ['botpanel', { col: '#c9d6e6' }]],
});

/* ---------- World 28 Pyramid Sands ---------- */
defineOutfit('pyramid', {
  pip: [['pith', {}], ['vest', { col: '#c8b080' }], ['backpack', { col: '#8a5a32', roll: '#e8483a' }]],
  bo: [['sunhat', { col: '#e8d6a8', band: '#2fbf9f' }], ['neckerchief', { col: '#fff4dc' }], ['belt', { col: '#8a5a32', buckle: '#2fbf9f', pouch: '#c8b080' }]],
});
defineOutfit('tombexplorers', { // Tomb Torch Explorers: felt hat and lamp helmet
  pip: [['fedora', { col: '#9a6a3a' }], ['scarf', { col: '#ffe9c0', stripe: '#e8483a' }], ['belt', { col: '#5a3418', buckle: '#ffd23f', pouch: '#8a5a32' }]],
  bo: [['pith', { col: '#f4ead0', band: '#2fbf9f' }], ['neckerchief', { col: '#2fbf9f' }], ['backpack', { col: '#7a6a4a', roll: '#ffd23f' }]],
});
defineOutfit('pharaohs', { // Sliding Stone Puzzle: the double crown and the striped headcloth
  pip: [['pschent', {}], ['collar', { cols: ['#ffd23f', '#2fbf9f', '#ffd23f', '#e8483a'] }]],
  bo: [['nemes', { col: '#ffc53d', stripe: '#1f8f8a', gem: '#e8483a' }], ['collar', { cols: ['#ffd23f', '#fff4dc', '#2fbf9f', '#ffd23f'] }]],
});
defineOutfit('camelriders', { // Camel Race
  pip: [['turban', { col: '#fff', gem: '#e8483a' }], ['sash', { col: '#e8483a' }]],
  bo: [['turban', { col: '#f2d07a', gem: '#2fbf9f' }], ['sash', { col: '#2fbf9f' }]],
});

/* ---------- World 29 Ninja Dojo ---------- */
defineOutfit('ninjas', {
  pip: [['ninjahood', { col: '#2b2840' }], ['headband', { col: '#c8202a', tails: true, layer: 'head' }], ['quiver', { sword: true, grip: '#c8202a' }], ['belt', { col: '#c8202a', buckle: '#c8202a', y: -4 }]],
  bo: [['ninjahood', { col: '#2b2840' }], ['headband', { col: '#ffd23f', tails: true, layer: 'head' }], ['quiver', { sword: true, grip: '#ffd23f' }], ['belt', { col: '#ffd23f', buckle: '#ffd23f', y: -4 }]],
});

defineOutfit('ninjas-nohat', { from: 'ninjas', noHats: true }); // World 29's levels tie their own headbands on
defineOutfit('shadowninjas', { // Shadow Sneak: wrapped up to the eyes
  pip: [['ninjahood', { col: '#4a2c3c' }], ['belt', { col: '#c8202a', buckle: '#c8202a', y: -4 }]],
  bo: [['ninjahood', { col: '#24304e' }], ['belt', { col: '#ffd23f', buckle: '#ffd23f', y: -4 }]],
});
defineOutfit('dumplingcrew', { // Runaway Rickshaw: the runner's festival coat, the guard's laced armour
  pip: [['happi', { col: '#c8202a', trim: '#fff4e2', belt: '#2b2840' }]],
  bo: [['lamellar', { col: '#2a3350', cord: '#ffd23f' }]],
});
defineOutfit('duellists', { // Throwing Star Duel: fencing jackets and wide trousers
  pip: [['kimono', { col: '#fff6e8', trim: '#e8483a', legs: '#7a2c30' }]],
  bo: [['kimono', { col: '#eef4ff', trim: '#2f5fc4', legs: '#2a3a78' }]],
});

/* ---------- World 30 Time Chase (boss): a lab-coat look, and clothes for each era (time-thief.js calls setOutfit) ---------- */
defineOutfit('timetravellers', {
  pip: [['goggles', { up: true, frame: '#8a5a32', lens: 'rgba(255,200,120,0.6)' }], ['labcoat', { pen: '#e8483a' }]],
  bo: [['goggles', { up: true, frame: '#8a5a32', lens: 'rgba(150,230,255,0.6)' }], ['labcoat', { pen: '#3fbf6a' }], ['tank', { col: '#c9d0da' }]],
});
defineOutfit('stoneage', { // Stonehenge
  pip: [['flowers', { cols: ['#fff', '#ffd23f', '#b28dff'] }], ['cavefur', { col: '#c8a070', spots: '#7a4a1a' }]],
  bo: [['headband', { col: '#9a7a5a', stripe: '#f4ead0' }], ['cavefur', { col: '#e8d8b0', spots: '#9a7a5a' }]],
});
defineOutfit('greeks', { // The Fall of Troy
  pip: [['greek', { col: '#d6a845', crest: '#e8483a' }], ['tunic', { col: '#f6efdf', belt: '#8a5a32' }]],
  bo: [['greek', { col: '#c9d0da', crest: '#ffd23f' }], ['tunic', { col: '#f6efdf', belt: '#8a5a32' }]],
});
defineOutfit('renaissance', { // Leonardo's Flying Machine
  pip: [['beret', { col: '#8a2a5a' }], ['tunic', { col: '#c8a46a', belt: '#5a3418' }]],
  bo: [['beret', { col: '#2b3a8a' }], ['scarf', { col: '#c8a46a' }]],
});
const TTH_OUTFITS = { dino: 'iceage', henge: 'stoneage', troy: 'greeks', olympics: 'romans', vikings: 'vikings', davinci: 'renaissance',
  wright: 'aviators', moon: 'space', finale: 'timetravellers', race: 'timetravellers' };

/* ---------- World 31 Shrunk in the Backyard ---------- */
defineOutfit('shrunk', {
  pip: [['acorn', {}], ['backpack', { col: '#7a9a3a' }]],
  bo: [['thimble', {}], ['belt', { col: '#5a3418', pouch: '#8a5a32' }]],
});
defineOutfit('antscouts', { // Ant Hill Heist: a leaf hat, a lemonade cap and a match
  pip: [['leafhat', {}], ['sash', { col: '#8a5a32', knot: true }], ['matchstick', {}]],
  bo: [['bottlecap', { col: '#ffd23f', star: '#fff' }], ['belt', { col: '#5a3418', pouch: '#8a5a32' }], ['backpack', { col: '#7a9a3a', roll: '#fff4dc' }]],
});
defineOutfit('flowerheads', { // Bird Attack Dash: hiding under flowers
  pip: [['daisyhat', {}], ['cape', { col: '#6fbf4a', lining: '#a8dc7a', clasp: '#ffd23f' }]],
  bo: [['bellflower', {}], ['cape', { col: '#4f9a4a', lining: '#8fd07a', clasp: '#fff' }]],
});
defineOutfit('jockeys', { // Snail Race
  pip: [['helmet', { col: '#fff', stripe: 'own', visor: 'own' }], ['shirt', { col: '#ffd23f', top: -9, stripes: 'own' }]],
  bo: [['helmet', { col: '#fff', stripe: 'own', visor: 'own' }], ['shirt', { col: '#fff', top: -9, stripes: 'own' }]],
});

/* ---------- Worlds 32-35: their levels already dress Pip and Bo (32 superhero suits, 33 storm-chaser raincoats and
   hoods, 34 Viking helmets, 35 wizard robes), so they declare no outfit. ---------- */

/* ---------- Viking clothes (the Time Thief's Viking era; World 34's levels draw their own) ---------- */
defineOutfit('vikings', {
  pip: [['viking', { col: '#9aa3ad', horn: '#f4ead0' }], ['furtrim', { col: '#d8c4a0', under: '#8a5a32', belt: '#5a3418' }]],
  bo: [['viking', { col: '#b07a44', horn: '#f4ead0', braids: '#ffd23f', trim: '#9aa3ad' }], ['furtrim', { col: '#f4ead0', under: '#6a4a2a', belt: '#5a3418' }]],
});


/* ---------- which level wears what ---------- */
Object.assign(OUTFIT_BY_LEVEL, {
  'Brick by Brick': 'builders', 'Sky Tower': 'steeplejacks', 'Crown Keep': 'royals',
  'Tee for Two': 'golf', 'Bounce House': 'airfair', 'Windmill Way': 'millers', 'Portal Park': 'doormen',
  'King of the Hill': 'wrestlers', 'Snowball Fight': 'snowday', 'Hot Potato Volleyball': 'beach', 'Paint the Floor': 'painters',
  'Two-Seat Car': 'roadtrip', 'Pizza Delivery': 'pizza', 'Ice Slide': 'icetrip', 'Rising Lava': 'firefighters',
  'Monster Feeding': 'chefs', 'Tug of War': 'tugteam', 'Train Tracks': 'railway',
  'Cannon Crew': 'cannoneers', 'Seesaw Climb': 'knights', 'Laser Vault': 'burglars',
  'Roulette Wheel': 'casino', 'Slot Machine Run': 'luckycharms', 'Coin Pusher': 'moneybags',
  'Pompeii Escape': 'romans', 'San Francisco 1906 Quake': 'frisco', 'Ice Age Glacier': 'iceage', 'Krakatoa Ash Run': 'explorers1883',
  'The Grand Collector': 'vaultheroes',
  'Synchro Diving': 'divers', 'Tandem Velodrome': 'cyclists', 'Hurdle Dash': 'runners', 'Javelin Throw': 'javelinriders',
  'Curling': 'curlers', 'Bobsled': 'sledders', 'Ski Jump': 'skijumpers', 'Ice Hockey': 'hockey',
  'Pumpkin Patch Roll': 'halloween', 'Haunted Mansion': 'ghosthunters',
  'Egg Rescue': 'dinos', 'Pterodactyl Express': 'pterocrew', 'Tar Pit Pull': 'tarpullers',
  'Tethered Spacewalk': 'space', 'Gravity Flip Station': 'stationcrew', 'Moon Buggy Crew': 'space-nohat',
  'Conveyor Belt Chaos': 'sweetworks', 'Gumball Machine Puzzle': 'candy', 'Chocolate River Raft': 'candyraft', 'Sprinkle Catch': 'sprinkles',
  'Temple Doors': 'jungle', 'River Rapids Canoe': 'canoe', 'Waterfall Climb': 'waterclimbers', 'Vine Swing': 'treetoppers',
  'Runaway Ship': 'pirates-nohat', 'Grapple & Zip': 'riggers', 'Tide Pool Dig': 'beachpirates', 'Plank Duel': 'pirates',
  'Train Heist Hop': 'cowboys', 'Handcar Hustle': 'railroaders', 'Gold Mine Cart': 'goldminers',
  'Volcano Dragon': 'dragonknights',
  'Hot Air Balloon Climb': 'aviators', 'Kite Tandem': 'kitefliers', 'Cloud Bridge Builder': 'cloudbuilders',
  'Submarine Duo': 'submariners', 'Treasure Diver Rope': 'scuba-nohat', 'Shipwreck Lights': 'scuba',
  'Tractor & Trailer': 'farmers', 'Runaway Pigs': 'pigherds', 'Hot Dog Stand Rush': 'hotdogs', 'Pie-Eating Contest': 'pieeaters',
  'Wind-Up Train Ride': 'trainride', 'Jack-in-the-Box Launch': 'toys', 'Slinky Stairs': 'slinky', 'Pillow Fort Battle': 'pyjamas',
  'Defend the Heart': 'zombiefort',
  'Trapeze Catch': 'acrobats', 'Clown Car Getaway': 'clowns', 'Human Cannonball Tour': 'cannonball', 'Stilt Race': 'harlequins',
  'Mech Suit Duo': 'mechpilots', 'Runaway Assembly Line': 'factory', 'Magnet Crane Crew': 'scrappers', 'Robot Rumble': 'boxrobots',
  'Rolling Boulder Run': 'pyramid', 'Tomb Torch Explorers': 'tombexplorers', 'Sliding Stone Puzzle': 'pharaohs', 'Camel Race': 'camelriders',
  'Rooftop Moonlight Run': 'ninjas-nohat', 'Shadow Sneak': 'shadowninjas', 'Runaway Rickshaw': 'dumplingcrew', 'Throwing Star Duel': 'duellists',
  'The Time Thief': 'iceage', // (its first era; in the level each era sets its own, TTH_OUTFITS)
  'Lawnmower Escape': 'shrunk', 'Ant Hill Heist': 'antscouts', 'Bird Attack Dash': 'flowerheads', 'Snail Race': 'jockeys',
  // levels that draw Pip and Bo their own way, already dressed for the job (or as a ball, a chip, a paddle, a car): none
  'Robo Pong': 'none', 'Sumo Bounce': 'none', 'Bumper Cars': 'crashdrivers', 'Plinko Drop': 'none', 'Broomstick Race': 'none',
  'Raptor Race': 'none', 'Planet Hop Race': 'none', 'Quick-Draw Showdown': 'none',
  'Paper Plane Race': 'none', 'Dolphin Race': 'none',
});

/* ---------- each world's look (the title screen's run through the worlds, and any level not named above) ---------- */
Object.assign(OUTFIT_BY_WORLD, {
  1: 'builders', 2: 'golf', 3: 'wrestlers', 4: 'roadtrip', 5: 'chefs', 6: 'knights', 7: 'casino', 8: 'romans', 9: 'vaultheroes',
  10: 'runners', 11: 'curlers', 12: 'halloween', 13: 'dinos', 14: 'space', 15: 'candy', 16: 'jungle', 17: 'pirates', 18: 'cowboys',
  19: 'dragonknights', 20: 'aviators', 21: 'scuba', 22: 'farmers', 23: 'toys', 24: 'zombiefort', 25: 'clowns', 26: 'factory',
  27: 'pyramid', 28: 'ninjas', 29: 'timetravellers', 30: 'shrunk',
});

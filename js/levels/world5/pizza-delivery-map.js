/* Pip & Bo - Level 5-2 Pizza Delivery: the round through the town, piece by piece (what the pieces mean: pizBuild in
   js/levels/world5/pizza-delivery.js). Change a line here and everything follows: the land, the houses, the tips. */
'use strict';

const PIZ_ROUND = {
  parts: {
    harbour: { name: 'The Harbour', sub: '' },
    steps: { name: 'A Hundred Steps', sub: 'Dogs: raise. Footballs: lower' },
    tram: { name: 'The Last Tram', sub: 'Hold on, and keep it level' },
    festival: { name: 'The Lantern Festival', sub: 'Over the hats, under the lanterns' },
    roofs: { name: 'Over the Roofs', sub: '' },
    tower: { name: 'The Clock Tower', sub: 'The lift leans to where you stand' },
  },
  course: [
    'P:harbour', 'K:harbour', 'f200', 'load4', 'f110', 'c4:260:low', 'f150', 'b', 'f150', 'S:Uphill: back end up, front end down', 'f120', 'u420:60', 'c3:180:high', 'f230', 'u400:-52', 'c3:160:low', 'f170', 'a220:73:sail', 'f330', 'stop2:fisher', 'load5',
    'P:steps', 'K:steps', 'f150', 's7:11:26', 'c3:170:high', 'f220', 's6:12:26', 'f170', 'dog', 'f330', 'ball3', 'f60', 'c4:200:low', 's7:11:26', 'f140', 'dog', 'f190', 'c3:160:high', 'f200', 'stop3:nonna', 'load5',
    'P:tram', 'K:tram', 'f130', 'tram', 'u520:90', 'c4:260:high', 'f240', 'u420:-70', 'f200', 'a110:94:arch', 'f260', 'c4:300:high', 'bridge540:64', 'f300', 'brake', 'f330', 'u620:150', 'c4:240:high', 'f220', 'r320:-60', 'f120', 'a110:94:arch', 'f340',
    'u540:140', 'f280', 'c4:300:high', 'v420:52', 'f240', 'brake', 'f340', 'u500:-90', 'f90', 'u640:190', 'f160', 'a110:94:arch', 'c4:260:high', 'f330', 'u420:60', 'f260', 'tramend',
    'P:festival', 'K:market', 'f110', 'stop2:driver', 'load6', 'f150', 'a240:92:lanterns', 'c3:200:low', 'f300', 'crowd7:44', 'f170', 'c3:170:high', 'f170', 'a220:92:lanterns', 'f240', 'u300:46', 'f80', 'crowd9:44', 'f90', 'a200:94:lanterns', 'f220', 'c4:160:low', 'f160', 'stop4:lantern', 'load6',
    'P:roofs', 'K:roofs', 'f120', 's6:12:24', 'f120', 'c4:240:high', 'roof260:50', 'f90', 'roof240:48', 'f110', 'c3:260:low', 'rope260:24', 'f130', 'tip240:42', 'f150', 'pigeon', 'f60', 'roof300:62', 'f120', 'c3:200:high', 'f90', 'tip240:46', 'f110', 'c4:240:high', 'roof240:52', 'f60', 'rope300:30', 'f110', 'pigeon', 'f110', 'tip260:50', 'c3:150:low', 'f190', 'stop4:stars', 'r260:-70',
    'P:tower', 'K:tower', 'load8', 'f170', 'lift1150', 'f130', 'stop8:party', 'f260',
  ],
  // on the lift, by height over the square: wind [px, from which side it pushes to], water spouts [px, side]
  gusts: [[110, 1], [300, -1], [470, 1], [650, -1], [830, 1]],
  spouts: [[390, 1], [580, -1], [760, 1]],
};
PIZ_ROUND.R = pizBuild(PIZ_ROUND.course);

{
  const R = PIZ_ROUND.R, cols = Math.ceil(R.len / T), rows = Math.ceil(R.h / T), r = Math.floor(R.g[190] / T) - 1, at = ch => Math.floor((190 + (ch === '1' ? -1 : 1) * PIZ.span / 2) / T);
  Object.assign(LEVELS.find(l => l.name === 'Pizza Delivery'), {
    ownStep: true, big: true, noTiles: true, ownHUD: false, recordName: 'Pizza Delivery 2', scenes: ['pizza1', 'pizza2', 'pizza3', 'pizza4', 'pizza5'], tagLift: 30,
    cam: { zoom: 1.22, min: 0.9, look: 0, pad: [60, 60], leash: false, y: 0.64 },
    howTo: [
      'The tray only moves when you both walk the same way.',
      'Hold up to raise your end, down to lower it. It stays where you leave it.',
      'A tilted tray lets the pizzas slide to the low end. Stop at a customer with the gold ring.',
    ],
    tip: 'One tray, two pairs of hands. Uphill the back end goes up, downhill the front end. Keep it level!',
    signs: [], switches: {}, rooms: undefined, roomCount: undefined,
    map: Array.from({ length: rows }, (_, y) => { const l = new Array(cols).fill('.'); if (y === r) { l[at('1')] = '1'; l[at('2')] = '2'; } return l.join(''); }),
  });
}

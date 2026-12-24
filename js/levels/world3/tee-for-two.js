/* Pip & Bo - Level 3-1 Tee for Two: six holes along Gull Bay, from the clubhouse in the morning to the lighthouse at
   sunset. Pip swings, Bo is the ball. Pip's machine is the course's sprinklers (hold: every head spouts and carries the
   ball up), Bo's own move is a parasol that catches the sea wind. The golf itself is js/levels/world3/links.js. */
'use strict';

const TEE = { sea: 1420, w: 10950, h: 1640, dx: 1800 };   // dx: how far the cave (hole 3) pushes the holes after it along
const teeSea = (x, t) => TEE.sea + Math.sin(x / 70 + t * 1.6) * 2.4 + Math.sin(x / 31 - t * 2.1) * 1.4;
// two fishing boats in the harbour: a hull to bump on and a sail that throws the ball back
const TEE_BOATS = [[2210, 58, 0.34, 0], [2660, 70, 0.27, 2]];
const teeBoat = (k, t) => { const [x, a, w, p] = TEE_BOATS[k]; return { x: x + Math.sin(t * w + p) * a, y: TEE.sea + Math.sin(t * 1.5 + p) * 3, vx: Math.cos(t * w + p) * a * w, rot: Math.sin(t * 1.2 + p) * 0.03 }; };
const teeGust = t => 0.5 + 0.5 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1);
linksCourse('Tee for Two', {
  golfer: 0, w: TEE.w, h: TEE.h, sea: teeSea, cart: 'cart', spinFrom: 1,
  mach: { word: 'water', tank: 2.8, fill: 2, col: '#6fd0ff', icon(c, on) { c.fillStyle = on ? '#8fe0ff' : '#5fb8ea'; c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(8, 1, 0, 8); c.quadraticCurveTo(-8, 1, 0, -9); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(-2, 2, 1.5, 2.6, 0.4, 0, 6.3); c.fill(); } },
  trick: { word: 'parasol' },
  mats: {
    land: { lite: '#f3dcb2', mid: '#dcae7c', dark: '#a56e58', deep: '#6b4152', seam: '#9a6450', blocks: 0.9, soil: '#8d5f40', lip: 17, turf: { lite: '#a9dd62', mid: '#83c94c', dark: '#4f9a3f', green: '#6fd06a', greenLite: '#a4ec8b', sand: '#efd591', sandLite: '#fbeab8', flowers: ['#ffffff', '#ffe25a', '#ff9fc2', '#c9a6ff'] },
      pen: { kind: 'earth', col: '#98714a', col2: '#7a573d', deep: '#3a2a2d', stone: '#bda686', layers: [[0.42, 0.36], [1.3, 1], [2, 1.6], [2.6, 2.1]], hang: 'roots', tops: { rough: { flowers: ['#efe7d2', '#d9b04a', '#c98a9c', '#9a86b8'] } } } },
    quay: { lite: '#c9c3bb', mid: '#a49c9b', dark: '#6f6877', deep: '#3f3a54', seam: '#6a6272', blocks: 1, bw: 54, bh: 30, soil: null, lip: 17, turf: { lite: '#d9b27a', mid: '#c0925c', dark: '#8a6040', green: '#d9b27a', greenLite: '#ecca94', sand: '#efd591', sandLite: '#fbeab8' },
      pen: { kind: 'masonry', col: '#8d887c', col2: '#6f6b66', deep: '#2f2c36', stone: '#aaa496', cut: { row: 27, plain: true, weeds: 0.2 }, tops: { wood: { w: 24 } } } },
    cave: { lite: '#8d86b4', mid: '#5f5a8e', dark: '#38345f', deep: '#1f1c40', seam: '#4b4678', blocks: 0.9, bw: 62, bh: 36, soil: null, edge: 0.12, lip: 17, turf: { lite: '#a79fca', mid: '#7f78ab', dark: '#4f4a7c', green: '#5fc49a', greenLite: '#93e6bd', sand: '#d9c79a', sandLite: '#f0e2b8' },
      pen: { kind: 'cliff', col: '#5f6272', col2: '#4a4b5c', deep: '#1f1e2b', stone: '#868a98', cut: { B: 60, W: 42, tufts: 0.15, lichen: true }, sink: 0.6, tops: { stone: { col: '#757887', dark: '#33344a', w: 46, thick: 9, moss: '#6f8a62' }, green: { leaf: '#6f9470', dark: '#3c5c50', h: 2.8, stripe: 0.2 }, sand: { col: '#b3a88f', lite: '#d3c8ac', dark: '#6f665f' } } } },
    beach: { lite: '#f3dfa8', mid: '#e2bf82', dark: '#b98a62', deep: '#80564c', seam: '#b88c5e', blocks: 0.35, soil: '#e6c88c', lip: 17, turf: { lite: '#c6dd7c', mid: '#a4c95c', dark: '#74a046', green: '#6fd06a', greenLite: '#a4ec8b', sand: '#efd591', sandLite: '#fbeab8', flowers: ['#ffffff', '#ff9fc2'] },
      pen: { kind: 'earth', col: '#c4a272', col2: '#a98459', deep: '#5a4238', stone: '#c9b698', layers: [[0.3, 0.3], [2.2, 1.8], [3.4, 2.8], [4.4, 3.6]], sink: 0.7, tops: { fair: { leaf: '#a3a05a', dark: '#66683a', h: 5 }, rough: { leaf: '#a8a262', dark: '#696a3e', h: 14, flowers: ['#efe7d2', '#c98a9c'] } } } },
  },
  build(C) {
    C.land({ mat: 'land', pts: [[0, 985], [90, 1052], [180, 1060], [350, 1060], [500, 1098], [690, 1128], [860, 1090], [960, 1094], [1040, 1110], [1130, 1094], [1210, 1100], [1450, 1100], [1540, 1150], [1640, 1250], [1700, 1296]],
      surf: [[195, 330, 'tee'], [600, 760, 'rough'], [975, 1110, 'sand'], [1190, 1470, 'green']] });
    C.land({ mat: 'quay', base: 'wood', pts: [[1700, 1300], [1995, 1300]], side: 'stone', rough: 1 });
    C.land({ mat: 'beach', pts: [[2395, 1452], [2425, 1404], [2470, 1390], [2520, 1396], [2560, 1452]], base: 'sand' });
    C.land({ mat: 'beach', pts: [[2900, 1520], [2985, 1430], [3080, 1378], [3180, 1352], [3420, 1350], [3480, 1338], [3640, 1334], [3760, 1336]], surf: [[2900, 3150, 'sand'], [3150, 3440, 'green'], [3510, 3610, 'tee'], [3690, 3760, 'sand']] });
    // the glow-worm cave: a floor with two pools, and the whole headland for a roof
    C.land({ mat: 'cave', base: 'stone', pts: [[3760, 1338], [3900, 1330], [4040, 1346], [4150, 1366]], surf: [[3760, 3830, 'sand']] });
    C.land({ mat: 'cave', base: 'stone', pts: [[4360, 1366], [4460, 1322], [4590, 1288], [4720, 1290], [4790, 1306]] });
    C.land({ mat: 'cave', base: 'stone', pts: [[4980, 1370], [5060, 1350], [5330, 1350], [5420, 1340]], surf: [[5060, 5340, 'green'], [5380, 5420, 'sand']] });
    C.land({ mat: 'land', roof: true, pts: [[3800, 930], [3900, 850], [4080, 820], [4300, 836], [4600, 800], [4900, 822], [5150, 846], [5300, 890], [5400, 960]], under: [[3800, 1090], [3880, 1120], [4010, 1064], [4130, 1086], [4220, 1040], [4390, 1050], [4470, 1010], [4640, 990], [4760, 1046], [4860, 1020], [5000, 1090], [5130, 1062], [5260, 1096], [5340, 1150], [5400, 1130]] });
    C.stars(3870, 1240, 4080, 1230, 4, 30); C.stars(4170, 1398, 4350, 1398, 3); C.stars(4560, 1210, 4720, 1200, 3, 20); C.stars(4800, 1240, 5000, 1260, 4, 40); C.jet(4590, 200); C.jet(3990, 210);
    C.dx = TEE.dx; C.land({ mat: 'beach', pts: [[3620, 1340], [3700, 1334], [3895, 1330]], surf: [[3620, 3700, 'tee'], [3700, 3895, 'rough']] });
    C.land({ mat: 'land', pts: [[3895, 1132], [4060, 1130], [4235, 1124]], surf: [[3895, 3960, 'rough'], [4120, 4235, 'rough']] });
    C.land({ mat: 'land', pts: [[4235, 902], [4400, 898], [4565, 894]], surf: [[4235, 4290, 'rough'], [4300, 4420, 'sand']] });
    C.land({ mat: 'land', pts: [[4565, 690], [4700, 684], [4800, 700], [4890, 704], [5140, 704], [5260, 684], [5460, 684], [5600, 690]], surf: [[4565, 4640, 'rough'], [4740, 4850, 'sand'], [4880, 5150, 'green'], [5330, 5460, 'tee']] });
    C.land({ mat: 'land', pts: [[6120, 800], [6200, 792], [6330, 792], [6400, 802]], surf: [[6120, 6170, 'rough']] });
    C.land({ mat: 'land', pts: [[6840, 672], [6930, 664], [7010, 670], [7270, 670], [7360, 652], [7480, 652], [7560, 660]], surf: [[6840, 6900, 'rough'], [6980, 7290, 'green'], [7350, 7470, 'tee']] });
    C.land({ mat: 'beach', pts: [[7900, 1520], [7980, 1420], [8060, 1370], [8150, 1330], [8230, 1336], [8296, 1328], [8326, 1246], [8346, 1190], [8370, 1160], [8440, 1157], [8560, 1156], [8860, 1156], [8980, 1130], [9080, 1060], [9150, 1000]], surf: [[7900, 8140, 'sand'], [8170, 8270, 'sand'], [8270, 8400, 'rough'], [8540, 8890, 'green'], [8890, 9150, 'rough']] });
    C.dx = 0; C.hole({ name: 'Morning Meadow', par: 3, tee: 262, cup: 1330, y: 1080 });
    C.hole({ name: 'Harbour Hop', sub: 'A flat ball skips', par: 3, tee: 1800, cup: 3300, y: 1300, cy: 1350, drop: [2470, 3040] });
    C.hole({ name: 'Glow-worm Cave', sub: 'Keep it low', par: 3, tee: 3560, cup: 5210, y: 1334, cy: 1350, drop: [4500, 5070], lean: 1 });
    C.dx = TEE.dx; C.hole({ name: 'Sprinkler Steps', sub: 'Ride the water up', par: 3, tee: 3660, cup: 5020, y: 1334, cy: 704, drop: [4060, 4460] });
    C.hole({ name: 'Windy Point', sub: 'Open the parasol', par: 3, tee: 5395, cup: 7140, y: 684, cy: 670, drop: [6260] });
    C.hole({ name: 'The Lighthouse', sub: 'In at the top?', par: 3, tee: 7410, cup: 8740, y: 652, cy: 1156, drop: [8100] });
    C.dx = 0; C.stars(420, 930, 1230, 960, 9, 140); C.stars(2030, 1392, 2380, 1392, 5, 0); C.stars(2620, 1392, 2900, 1392, 4, 0); C.stars(2090, 1120, 2880, 1090, 7, 110);
    C.dx = TEE.dx; C.stars(3790, 1180, 3790, 960, 4); C.stars(4130, 1010, 4130, 780, 4); C.stars(4480, 780, 4480, 570, 4); C.stars(4640, 560, 4900, 600, 4, 40);
    C.stars(5680, 520, 6200, 560, 7, 60); C.stars(6420, 600, 6900, 520, 7, 60); C.star(6240, 730); C.star(6290, 730);
    C.stars(7560, 450, 8260, 470, 9, 170); C.stars(8060, 1260, 8300, 1200, 4, 20);
    for (const [x, h] of [[3790, 440], [4130, 430], [4480, 420], [8130, 400], [8286, 390]]) C.jet(x, h); C.dx = 0; for (const [x, h] of [[640, 300], [900, 300], [2478, 330]]) C.jet(x, h); C.dx = TEE.dx;
    C.wind({ x0: 5560, x1: 6960, y0: 120, y1: 1330, ax: 240, gust: teeGust }); C.wind({ x0: 6020, x1: 6130, y0: 560, y1: 1380, ay: -1150 }); C.wind({ x0: 6730, x1: 6850, y0: 430, y1: 1380, ay: -1250 });
    // the lighthouse: in at the top, round and round the stairs, out at the door and across the green
    C.tube({ x: 8450, y: 560, r: 58, dur: 2.3, out: [8520, 1140, 255, -20] });
    C.wall([[8386, 520], [8416, 574]], 'wood', 4); C.wall([[8514, 520], [8484, 574]], 'wood', 4);
    C.dx = 0; TEE_BOATS.forEach((q, k) => C.bodies.push({
      near: (w, b) => b.y > TEE.sea - 210 && Math.abs(b.x - q[0]) < q[1] + 90,
      touch(C, w, b, dt, ev) { const o = teeBoat(k, w.t), P = (x, y) => [o.x + x - y * o.rot, o.y + y + x * o.rot], cap = (x0, y0, x1, y1, r, s) => lkCap(b, ...P(x0, y0), ...P(x1, y1), r, LK_SURF[s], s, ev, o.vx, 0, o.vx, 0); cap(-48, -16, 50, -16, 9, 'wood'); cap(-4, -28, -4, -166, 3, 'wood'); cap(4, -158, 58, -44, 4, 'cloth'); cap(-10, -150, -50, -44, 4, 'cloth'); },
    }));
  },
  air(C, w, b, dt, c) {
    const can = c.trick && b.fuel > 0 && !b.ground && b.vy > -60; b.open += ((can ? 1 : 0) - b.open) * Math.min(1, dt * 11); if (b.open < 0.25) return 1;
    b.fuel = Math.max(0, b.fuel - dt / 1.7 * b.open); if (b.vy > 80) b.vy += (80 - b.vy) * dt * 6 * b.open; return 1 - 0.62 * b.open;
  },
  // how the computer works the sprinklers and the parasol: mode 0 the water when it helps, 1 both, 2 neither
  modes: [0, 1, 2],
  auto(c, b, w, H, mode) {
    if (mode === 2) return; for (const j of this.jets) if (Math.abs(b.x + b.vx * 0.06 - j.x) < 34 && b.y < j.y && b.y > j.y - j.h && (H.cy < b.y - 60 || b.vy > 120)) c.mach = true;
    if (mode === 1) c.trick = b.vy > 40 && Math.abs(H.cup - b.x) > 60 && b.y < H.cy + 40;
  },
  onTube(st) { st.lightT = 2.6; st.lit = true; },
  live(st, dt) { if (st.b.open > 0.4 && !st.opened) { st.opened = 1; Sfx.play('teeOpen'); } if (st.b.open < 0.2) st.opened = 0; if (st.w.on && !st.sprayed) { st.sprayed = 1; Sfx.play('teeSpray'); } if (!st.w.on) st.sprayed = 0; },
  setup(st) { teeScenery(st.C); },
  backdrop: st => teeBackdrop(st), back: st => teeBack(st), behind: st => teeBehind(st), mid: st => teeMid(st), front: st => teeFront(st),
  ballOver: (st, b) => teeParasol(b), remote: (st, d) => teeRemote(st, d),
  hud(st, at) {
    const b = st.b, C = st.C; if (st.phase !== 'fly') return; const j = C.jets.find(j => Math.abs(b.x + b.vx * 0.25 - j.x) < 60 && b.y < j.y && b.y > j.y - j.h - 40);
    if (j && !st.w.on && (st.hole < 1 || st.hole === 3) && st.w.taps < 5) HUD.prompt(0, 'act', 'Hold: water!', { at: [b.x, b.y - 62] }); if (st.hole === 4 && b.vy > 0 && !b.ground && b.open < 0.3 && b.fuel > 0.2 && b.x > 5600 + TEE.dx && b.x < 6900 + TEE.dx) HUD.prompt(1, 'act', 'Hold: parasol', at); },
});
Object.assign(Sfx.extra, {
  teeOpen() { this.noise(0.12, { f: 700, to: 2200, vol: 0.09 }); this.tone(420, 0.1, 'triangle', 0.04, 640); },
  teeSpray() { this.noise(1.1, { f: 3200, to: 4600, vol: 0.05 }); this.noise(0.3, { f: 700, to: 2400, vol: 0.07 }); },
});
{
  const LV = LEVELS.find(l => l.name === 'Tee for Two');
  Object.assign(LV, {
    mode: 'links', drawn: true, ownStep: true, big: true, switches: {}, signs: [], cam: { zoom: 1.2, min: 0.6, leash: false }, recordName: 'Tee for Two 2', map: lkMap(TEE.w, TEE.h),
    act: { label: 'swing', labels: ['swing, water', 'parasol'] }, tip: 'Pip swings the club, Bo is the ball. Six flags along the bay, all the way to the lighthouse.',
    jobs: {
      golfer: { title: 'Golfer', act: 'swing, water', legend: '<kbd>A</kbd><kbd>D</kbd> aim <kbd>F</kbd> hold, let go to swing <kbd>S</kbd> stop the swing', howTo: ['While Bo flies, hold the same button for the sprinklers.'] },
      ball: { title: 'The ball', act: 'parasol', legend: '<kbd>A</kbd><kbd>D</kbd><kbd>W</kbd><kbd>S</kbd> puff: steer in the air <kbd>F</kbd> hold: parasol', howTo: ['On the tee, lean left or right for spin.', 'Press the button just as the club hits: Perfect!'] },
    },
    job: ['golfer', 'ball'], legend: { pip: '<kbd>A</kbd><kbd>D</kbd> aim', bo: '<kbd>←</kbd><kbd>→</kbd> steer' },
    medals: { bronze: 'Reach the lighthouse flag', goals: [{ key: 'strokes', gold: 16, silver: 23, word: 'hit' }, { key: 'stars', gold: 36, silver: 20, more: true, word: 'star' }] },
    theme: { grass: '#83c94c', grassDark: '#4f9a3f', skyTop: '#4fa8e8', skyBot: '#fdeccb', life: '' },
  });
}

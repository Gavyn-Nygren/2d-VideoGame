#!/usr/bin/env node
// 43-1 Coin Drop: render the look set (the shots Gavyn checks before the rest is built) into one folder.
//   node tools/w43/looks.js <out-dir> [name ...]     (names pick some shots; none = all)
// Each shot runs tools/w43/shot.js in its own browser (one at a time). Detail cameras are worked out here from the
// route (chute terms: s along, x across, y up), so they stay right if the route moves.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..', '..');
const ctx = { console, Math }; vm.createContext(ctx);
for (const f of ['js/3d/rail.js', 'js/levels/world43/arcadecoin-route.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/^const (\w+) =/m, 'globalThis.$1 ='), ctx);
const PR = ctx.ARCADECOIN_ROUTE, R = PR.R, A = PR.at;
const L = (s, x, y) => R.local(s, x, y);
const cam = (e, a, fov = 45) => '--cam=' + [...e, ...a, fov].map(v => (+v).toFixed(2)).join(',');
// a close-up of one of the coin box's stories, from its group (its +z faces the chute): eye and target in its own metres
const spot = (name, eye, at, fov = 50, kit = 'bx') => '--eval=(async()=>{const P=window.__pipbo; while(!(P.K3D.K&&P.K3D.K.arcSc&&P.K3D.K.arcSc.' + kit + ')) await new Promise(r=>requestAnimationFrame(r)); const T=P.K3D.T, g=P.K3D.K.arcSc.' + kit + '.spots.' + name + '; g.updateMatrixWorld(true); const e=g.localToWorld(new T.Vector3(' + eye + ')), a=g.localToWorld(new T.Vector3(' + at + ')); ARCADECOIN_SCENE.camOverride={eye:e.toArray(),at:a.toArray(),fov:' + fov + '};})()';
// a close-up from a place over the chute (route metres) toward one story's group (any kit), dy above its origin
// the eye between the story and the route (where the riders see it from): dist out from the story toward the route at s, up above it
const spotToward = (name, kit, s, dist, up, dy = 1, fov = 50) => '--eval=(async()=>{const P=window.__pipbo; while(!(P.K3D.K&&P.K3D.K.arcSc&&P.K3D.K.arcSc.' + kit + ')) await new Promise(r=>requestAnimationFrame(r)); const T=P.K3D.T, g=P.K3D.K.arcSc.' + kit + '.spots.' + name + ', p=new T.Vector3(); g.updateMatrixWorld(true); g.getWorldPosition(p); const q=ARCADECOIN_ROUTE.R.at(' + s + ').p, d=new T.Vector3(q[0]-p.x,0,q[2]-p.z).normalize(); ARCADECOIN_SCENE.camOverride={eye:[p.x+d.x*' + dist + ',p.y+' + up + ',p.z+d.z*' + dist + '],at:[p.x,p.y+' + dy + ',p.z],fov:' + fov + '};})()';
const spotFrom = (name, kit, s, x, y, dy = 1, fov = 50) => '--eval=(async()=>{const P=window.__pipbo; while(!(P.K3D.K&&P.K3D.K.arcSc&&P.K3D.K.arcSc.' + kit + ')) await new Promise(r=>requestAnimationFrame(r)); const T=P.K3D.T, g=P.K3D.K.arcSc.' + kit + '.spots.' + name + ', p=new T.Vector3(); g.updateMatrixWorld(true); g.getWorldPosition(p); ARCADECOIN_SCENE.camOverride={eye:ARCADECOIN_ROUTE.R.local(' + s + ',' + x + ',' + y + '),at:[p.x,p.y+' + dy + ',p.z],fov:' + fov + '};})()';
const out = process.argv[2] || 'build/look';
fs.mkdirSync(out, { recursive: true });
const pick = process.argv.slice(3);
const shots = [
  // the riders
  ['01-riders-side', ['--s=24', '--x=-2.4,2.4', '--coincam=side']],
  ['02-riders-front', ['--s=24', '--x=-1.6,1.6', '--coincam=front']],
  ['03-riders-behind', ['--s=24', '--x=-1.6,1.6', '--coincam=behind']],
  ['04-riders-midjump', ['--s=24', '--x=-2.4,2.4', '--coincam=jump', '--hop=0.36', '--nocue']],
  ['05-spark-sweeps-row', ['--s=33.2', '--x=-3.6,3.6', '--coincam=above']],
  // the opening
  ['06-opening-arcade', ['--intro=1.6']],
  ['07-opening-insert-coin', ['--intro=4.3']],
  ['08-opening-sucked-in', ['--intro=5.6']],
  ['09-opening-the-fall', ['--intro=11.2']],
  // play shots along stretch 1
  ['10-play-landing', ['--s=3', '--x=-2.2,2.2']],
  ['11-play-first-bend', ['--s=62', '--x=-1.8,2.6']],
  ['12-play-first-split', ['--s=' + (A.split1a + 6).toFixed(1), '--x=-2.6,2.6']],
  ['13-play-twin-springboard', ['--s=' + (A.spring1 - 3).toFixed(1), '--x=-1.6,1.6']],
  ['14-play-the-drop', ['--s=' + (A.brink - 1.5).toFixed(1), '--x=-1.8,1.8']],
  // details
  ['15-detail-fin-market', [cam(L(46, -5, 3.5), L(58, -15, -0.5), 40), '--s=40', '--x=-2,2', '--nocue']],
  ['16-detail-picture-house', [cam(L(105, -11, 2.8), L(114, -15, 0.5), 50), '--s=96', '--x=-2,2', '--nocue']],
  ['17-detail-band-on-the-speaker', [cam(L(128, 5, 3), L(140, 14, -1), 40), '--s=124', '--x=-2,2', '--nocue']],
  ['18-detail-validator-and-nib', [cam(L(16, -3, 2.2), L(6, -11, 1), 42), '--s=26', '--x=-2,2', '--nocue']],
  ['19-detail-washing-day', [cam(L(20, -4, 2.5), L(30, -14, 0), 42), '--s=16', '--x=-2,2', '--nocue']],
  // Circuit City
  ['20-city-play', ['--s=1060', '--x=-2.4,2.4']],
  ['21-city-wide', ['--s=1000', '--x=-2.4,2.4', '--nocue', cam([-110, -140, 60], [10, -200, -60], 50)]],
  ['22-city-processor', ['--s=' + (A.ck5 + 6).toFixed(1), '--x=-2.4,2.4']],
  // the Gear Works (stretch 2)
  ['30-gears-play-landing', ['--s=' + (A.gears + 10).toFixed(1), '--x=-2.2,2.2']],
  ['31-gears-play-teeth', ['--s=' + (A.teeth1 - 5).toFixed(1), '--x=-2.2,2.2']],
  ['32-gears-play-piston-hall', ['--s=' + (A.gate1 + 9).toFixed(1), '--x=-2.2,2.2']],
  ['33-gears-play-spiral', ['--s=' + (A.spiralM).toFixed(1), '--x=-2.2,2.2']],
  ['34-gears-play-joystick', ['--s=' + (A.split2a + 8).toFixed(1), '--x=-2.6,2.6']],
  ['35-gears-play-the-drop', ['--s=' + (A.brink2 - 6).toFixed(1), '--x=-2,2']],
  ['36-gears-wide-master-gear', ['--s=' + (A.gears - 30).toFixed(1), '--x=-2,2', '--nocue', cam([-60, -95, -170], [16, -150, -250], 55)]],
  ['37-detail-wedding-gear', [cam(L(A.spiralM - 6, -4, 4), [-28.5, -140, -266.5], 45), '--s=' + (A.spiralM - 14).toFixed(1), '--x=-2,2', '--nocue']],
  ['38-detail-ticket-reel', [cam(L(A.gears + 14, 0, 4), L(A.gears + 26, 14, 1), 50), '--s=' + (A.gears + 4).toFixed(1), '--x=-2,2', '--nocue']],
  ['39-detail-treadmill', [cam(L(A.lever1 - 12, 0, 3), L(A.lever1 - 6, 8, 3), 45), '--s=' + (A.lever1 - 20).toFixed(1), '--x=-2,2', '--nocue']],
  ['40-detail-tea-break', [cam(L(A.split2a - 6, 0, 4), L(A.split2a + 4, 0, 8), 50), '--s=' + (A.split2a - 14).toFixed(1), '--x=-2,2', '--nocue']],
  ['41-detail-joystick-from-below', [cam(L(A.split2a + 2, 0, 3), L(A.split2a + 18, 13, 20), 55), '--s=' + (A.split2a - 6).toFixed(1), '--x=-2,2', '--nocue']],
  // the Coin Box and the finish
  ['50-box-landing', ['--s=' + (A.land3 + 6).toFixed(1), '--x=-2.2,2.2']],
  ['51-box-mountain', ['--s=' + (A.ck8 - 4).toFixed(1), '--x=-2.4,2.4']],
  ['52-box-pool-and-detector', ['--s=' + (A.rows4 + 14).toFixed(1), '--x=-2.4,2.4']],
  ['53-box-lower-slope', ['--s=' + (A.ridge2 + 4).toFixed(1), '--x=-2.4,2.4']],
  ['54-box-start-ahead', ['--s=' + (A.spring4 - 12).toFixed(1), '--x=-2,2']],
  ['55-box-wide', ['--s=' + (A.ck9).toFixed(1), '--x=-2,2', '--nocue', cam([-80, -200, 120], [70, -300, 300], 60)]],
  ['56-finish-button', ['--s=' + (A.start).toFixed(1), '--x=-1,1', '--nocue', '--eval=(()=>{const st=window.__pipbo.G.mst; st.phase="start"; st.phaseT=1.4;})()']],
  ['57-finish-screen', ['--s=' + (A.start).toFixed(1), '--x=-1,1', '--nocue', '--eval=(()=>{const st=window.__pipbo.G.mst; st.phase="start"; st.phaseT=5.6;})()']],
  ['58-detail-miners', ['--s=' + (A.box + 20).toFixed(1), '--x=-2,2', '--nocue', spot('miners', [3.5, 5, 9], [0, 1.6, 0], 55)]],
  ['59-detail-snowman', ['--s=' + (A.box + 20).toFixed(1), '--x=-2,2', '--nocue', spot('snowman', [3, 5.5, 9], [0, 3, 0], 55)]],
  ['62-detail-sledders', ['--s=' + (A.box + 20).toFixed(1), '--x=-2,2', '--nocue', spot('sledders', [13, 2.5, 10], [1, -1, 0], 55)]],
  ['63-detail-coin-pool', ['--s=' + (A.box + 20).toFixed(1), '--x=-2,2', '--nocue', spot('pool', [3, 8, 11], [0, 0, 0], 55)]],
  ['64-detail-lost-and-found', ['--s=' + (A.box + 20).toFixed(1), '--x=-2,2', '--nocue', spot('lostfound', [3, 4.5, 8], [0, 1.8, 0], 55)]],
  ['65-detail-metal-detector', ['--s=' + (A.box + 20).toFixed(1), '--x=-2,2', '--nocue', spot('detector', [3, 4.5, 8], [0, 1, 0], 55)]],
  ['66-detail-counting-house', ['--s=' + (A.box + 20).toFixed(1), '--x=-2,2', '--nocue', spot('counting', [3, 5, 9], [0, 1.8, 0], 55)]],
  ['67-detail-campfire', ['--s=' + (A.box + 20).toFixed(1), '--x=-2,2', '--nocue', spot('campfire', [3, 4.5, 8], [0, 1, 0], 55)]],
  // the Sweeper
  ['43-sweeper-bay', [cam(L(PR.lists.sweeper.wake - 20, -2, 5), L(PR.lists.sweeper.wake - 4, 12, 6), 50), '--s=' + (PR.lists.sweeper.wake - 24).toFixed(1), '--x=-2,2', '--nocue']],
  ['44-sweeper-strike', ['--s=905', '--x=-2.2,2.2']],
  ['45-sweeper-close', [cam(L(910, -9, 4), L(915, 0, 7), 50), '--s=905', '--x=-2.2,2.2', '--nocue']],
  ['46-sweeper-last-stand', ['--s=1391', '--x=-1.6,1.6', '--nocue', '--eval=(()=>{const st=window.__pipbo.G.mst; st.lost=true; st.fly={i:1,t:1.0,dur:2.47,h:5,s0:1378.2,s1:1406}; st.c.forEach(c=>{c.air=1.4;c.airT=2.47;c.airH=5;c.y=4.6;});})()']],
  ['60-gold-guide-split', ['--s=' + (A.split3a - 10).toFixed(1), '--x=-2,2', '--nocue', '--eval=(()=>{const st=window.__pipbo.G.mst; st.goldSec=st.goldSec.map(()=>true);})()']],
  ['61-gold-guide-gate', ['--s=' + (A.gate2 - 16).toFixed(1), '--x=-2,2', '--nocue', '--eval=(()=>{const st=window.__pipbo.G.mst; st.goldSec=st.goldSec.map(()=>true);})()']],
  ['23-city-play-split', ['--s=' + (A.split3a + 6).toFixed(1), '--x=-2.6,2.6']],
  ['24-city-play-fan', ['--s=' + (A.fan1 + 4).toFixed(1), '--x=-2.2,2.2']],
  ['25-city-play-pillars', ['--s=' + (A.pillars - 8).toFixed(1), '--x=-2.2,2.2']],
  ['26-city-play-wide-springboard', ['--s=' + (A.spring3 - 10).toFixed(1), '--x=-2,2']],
  ['27-detail-school-trip', ['--s=' + (A.split4a - 30).toFixed(1), '--x=-2,2', '--nocue', spot('school', [3, 'g.userData.top+6', 20], [0, 'g.userData.top+1.5', 0], 50, 'city')]],
  ['28-detail-billboard-painters', ['--s=' + (A.gate2 - 34).toFixed(1), '--x=-2,2', '--nocue', spot('billboard', [4, 'g.userData.top+2.5', 13], [0.6, 'g.userData.top+1.8', 0], 50, 'city')]],
  ['29-detail-fire-crew', ['--s=' + (A.bus2 - 30).toFixed(1), '--x=-2,2', '--nocue', spot('fire', [26, 8, 4], [0, 3, 0], 50, 'city')]],
  ['42-detail-painters', ['--s=' + (A.ck4 - 26).toFixed(1), '--x=-2,2', '--nocue', spotToward('painters', 'gw', (A.ck4 - 10).toFixed(1), 7, 2.2, 0.6, 50)]],
  ['47-detail-coin-return-cup', ['--s=' + (A.lever2 - 16).toFixed(1), '--x=-2,2', '--nocue', spotFrom('cup', 'gw', (A.lever2 - 9).toFixed(1), 0, 3, 0.8, 45)]],
];
for (const [name, args] of shots) {
  if (pick.length && !pick.some(p => name.includes(p))) continue;
  const file = path.join(out, name + '.png');
  try {
    const r = execFileSync('node', [path.join(__dirname, 'shot.js'), '0', file, '--wait=3', '--dpr=1', ...args], { cwd: root, timeout: 300000, encoding: 'utf8' });
    console.log(name, (r.split('\n')[0] || '').slice(-90));
  } catch (e) { console.log(name, 'FAILED', String(e.message).slice(0, 200)); }
}

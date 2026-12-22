'use strict';
PICKUP_ART.gbbone = c => { c.fillStyle = '#fff'; c.fillRect(-8, -2, 16, 4); };
Object.assign(MODES.bonehunt, { dress() {}, back() {}, draw() { Pickups.draw(); }, drawTop() {}, hud() {} });

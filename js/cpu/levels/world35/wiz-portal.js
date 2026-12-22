/* Pip & Bo - Computer partner: 35-1 Moonwick Academy, class 'portal' (Portal Class). */
'use strict';

/* The plan (rules: js/levels/world35/wiz-portal.js). The jobs never change (S.ph.dr draws, S.ph.jp dives); the computer
   plays its player's job, reading the class's plan(st).
   - DRAWER: flies to the frame the plan names and draws; behind the dial it waits while the clock hand is about to pass;
     in the belfry it hovers by the wall door until the tube is full.
   - JUMPER: waits beside the frame that will get a door, dives in when both doors are open, steers a little towards the
     chime in the air; in the endless fall it stays over the hole, dodges pigeons and dives near the floor for speed. */
WIZ_BRAINS.portal = {
  think(bst, p, o, dt, info, S) {
    const out = {}, ph = S.ph;
    if (!ph.frames || ph.mode !== 'play') return out;
    const P = wizPoPlan(S)[p.id], cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    if (!P) return out;
    if (p.id === ph.dr) {
      if (P.x == null) return out;
      const dx = P.x - cx, dy = P.y - cy, brake = v => Math.abs(v) / 14;   // (let go early: the chalk glides on)
      if (Math.abs(dx) > 14 + brake(ph.dv.x)) out[dx > 0 ? 'right' : 'left'] = true;
      if (Math.abs(dy) > 14 + brake(ph.dv.y)) out[dy > 0 ? 'down' : 'up'] = true;
      if (P.f && ph.pick === P.f && !P.hold && wizBrainTap(bst, 'draw', 0.35)) out.act = 'tap';
      return out;
    }
    // the JUMPER
    if (P.x != null && Math.abs(P.x - cx) > (P.why === 'fall' ? 8 : P.why === 'dive' ? 5 : 9)) out[P.x > cx ? 'right' : 'left'] = true;
    if (P.tap && wizBrainTap(bst, 'dive', 0.3)) out.act = 'tap';
    if (P.why === 'dive' && P.tap) wizBrainSay(bst, p, 'dive', 'Geronimo!', 25);
    return out;
  },
};

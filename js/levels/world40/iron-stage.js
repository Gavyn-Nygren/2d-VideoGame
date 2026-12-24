/* Pip & Bo - Level 40-1 The Iron Colossus: IS, the stage. How the picture is put together (the rules: iron-colossus.js; the
   pictures: ink-*.js). Everything is in the level's own coordinates; the shared camera (js/camera.js) looks at it.

     sky     hook backdrop   ph.sky(st)      on the screen. IS.layer(par, fn) for land that slides by more slowly
     behind  hook back       ph.back(st)     the world the heroes stand in
     things  hook draw       ph.draw(st)     in front of that, behind the heroes; then the gold rivets and Tick
     heroes  js/hero.js      ph.hero(st, p) -> { pose, rot, mood, hands, tilt, sx, sy, hide }: how a hero is drawn this frame
     front   hook drawTop    ph.top(st)      in front of them; then Clangs and lettered words
     page    hook printPage                  the paper's edge, the impact frame
     HUD     hook hud        ph.hud(st)      counters, Tick's megaphone, ph.asks(st) -> [[what, words] | null, ...]: the button each
                                             hero needs now, over their head
   THE CAMERA. st.cam is the 960 x 540 window the rules use (who may go how far). The picture is taken by IS.look(): closer to
   the heroes while they are near each other, further out when there is something big to see. A part says what it wants with
   ph.eye(st) -> { z: closest, min: furthest, pad: [x, y], keep: [[x0, y0, x1, y1], ...] boxes that must show, dx, dy, cx, cy: a fixed
   middle, foot: what lies at the lower edge, box: [x0, y0, x1, y1] it must stay inside } or { x, y, z } outright. ph.lean(st) tilts it (radians). */
'use strict';

const IS = {
  V: null, x: 480, y: 270, z: 1,
  // ----- the camera
  want(st) {
    const e = st.cut && st.cut.kind === 'end' ? { x: 480, y: 270, z: 1 } : ironCall(ironPh(st), 'eye', st) || {}; let x, y, z = e.z || 1.2;
    if (e.x !== undefined && e.y !== undefined) { x = e.x; y = e.y; } else {
      const pad = e.pad || [150, 100], ps = G.players.filter(p => p.alive); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const add = (a, b, c, d) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d); }; for (const p of ps) add(p.x, p.y, p.x + p.w, p.y + p.h); if (!ps.length) add(this.x, this.y, this.x, this.y);
      let kx0 = x0 - pad[0], kx1 = x1 + pad[0], ky0 = y0 - pad[1], ky1 = y1 + pad[1]; for (const k of e.keep || []) { kx0 = Math.min(kx0, k[0]); ky0 = Math.min(ky0, k[1]); kx1 = Math.max(kx1, k[2]); ky1 = Math.max(ky1, k[3]); }
      z = clamp(Math.min(W / (kx1 - kx0), H / (ky1 - ky0)), e.min || 0.8, z); x = (x0 + x1) / 2 + (e.dx || 0); y = (y0 + y1) / 2 + (e.dy || 0); const w = W / z / 2, h = H / z / 2;
      // (what must show does, as far as it fits)
      const p = this.star(ps); if (kx1 - kx0 <= w * 2 + 1) x = clamp(x, kx1 - w, kx0 + w); else { x = (kx0 + kx1) / 2; if (p) x = clamp(x, p.x + p.w / 2 + 110 - w, p.x + p.w / 2 - 110 + w); }
      if (ky1 - ky0 <= h * 2 + 1) y = clamp(y, ky1 - h, ky0 + h); else { y = (ky0 + ky1) / 2; if (p) y = clamp(y, p.y + p.h / 2 + 90 - h, p.y + p.h / 2 - 90 + h); } if (e.cx !== undefined) x = e.cx; if (e.cy !== undefined) y = e.cy; if (e.foot !== undefined) y = e.foot - h;
    }
    if (e.box) { const [a, b, c, d] = e.box; z = Math.max(z, W / (c - a), H / (d - b)); const w = W / z / 2, h = H / z / 2; x = clamp(x, a + w, c - w); y = clamp(y, b + h, d - h); }
    return { x, y, z, rate: e.rate };
  },
  // who stays in the picture when the two are too far apart for it: the person beside a computer, else whoever it is with now
  star(ps) { const own = ps.filter(p => p.id === cpuHuman()); return (own.length ? own : ps.slice()).sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0]; },
  look(st, dt, snap) {
    if (!Cam.on) return; const q = this.want(st); if (snap) { this.x = q.x; this.y = q.y; this.z = q.z; Cam._p = Cam.kx = Cam.ky = 0; } else { const r = q.rate || 4.4, k = v => 1 - Math.exp(-dt * v); this.z += (q.z - this.z) * k(q.z < this.z ? 2.6 : 1.3); this.x += (q.x - this.x) * k(r); this.y += (q.y - this.y) * k(r * 0.9); }
    Cam.roll = ironCall(ironPh(st), 'lean', st) || 0; if (st.cut && st.cut.kind === 'end') Cam.roll = 0; Cam.cx = this.x; Cam.cy = this.y; Cam._z = this.z; Cam.box = { x: this.x - 9000, y: this.y - 9000, w: 18000, h: 18000 }; Cam.place();
  },
  // a layer of land further off: par 1 moves with the level, 0 stands still. In its own coordinates it lies as on the screen at the start
  layer(par, fn, o = {}) {
    const z = 1 + (Cam.z - 1) * (0.3 + 0.7 * par), px = o.x === undefined ? par : o.x, py = o.y === undefined ? par : o.y, x0 = o.x0 === undefined ? 480 : o.x0, y0 = o.y0 === undefined ? 270 : o.y0, cx = Cam.x + W / Cam.z / 2, cy = Cam.y + H / Cam.z / 2, X = 480 + (cx - x0) * px, Y = 270 + (cy - y0) * py, s = canvas.width / W;
    ctx.save(); const tx = Math.round((W / 2 - X * z) * s) / s, ty = Math.round((H / 2 - Y * z) * s) / s; ctx.translate(tx, ty); ctx.scale(z, z); this.V = { x: -tx / z - 6, y: -ty / z - 6, w: W / z + 12, h: H / z + 12 }; try { fn(this.V); } finally { this.V = null; ctx.restore(); }
  },
  seen(x0, x1, m = 60) { if (Quill.scouting) return true; const V = Cam.view(); return x1 > V.x - m && x0 < V.x + V.w + m; },
  seenY(y0, y1, m = 60) { if (Quill.scouting) return true; const V = Cam.view(); return y1 > V.y - m && y0 < V.y + V.h + m; },

  // ----- drawing
  end: st => !!(st.cut && st.cut.kind === 'end'),
  backdrop(st) { if (this.end(st)) { IRON_END.sky && IRON_END.sky(st); return true; } ironCall(ironPh(st), 'sky', st); return true; },
  back(st) { if (this.end(st)) { IRON_END.back && IRON_END.back(st); return; } ironCall(ironPh(st), 'back', st); },
  draw(st) {
    if (this.end(st)) { IRON_END.draw && IRON_END.draw(st); this.heroes(st); return; } const ph = ironPh(st); ironCall(ph, 'draw', st);
    const R = st.ph.rivets; if (R) for (const r of R) { if (r.got && r.t > 0.5 || !Quill.scouting && !Cam.see(r.x, r.y, 60)) continue; IC.rivet(r.x, r.y, G.clock + r.i, r.got ? r.t / 0.5 : 0); }
    const c = st.tick; if (!c.hidden && c.ride < 0 && !c.top) this.tick(st); this.heroes(st);
  },
  tick(st) { const c = st.tick; IC.tick(c.x, c.y, { pose: c.pose, face: c.face, s: c.s, t: c.t, key: c.key, shout: c.shoutT > 0, blink: c.blink, mood: c.mood }); },
  // how each hero is drawn in this frame
  heroes(st) {
    const ph = ironPh(st), end = this.end(st); for (const p of G.players) {
      p.pose = p.crouch ? 'crouch' : null; p.rot = 0; p.mood = undefined; p.hands = undefined; p.tilt = 0; p.hide = false; p.noShade = false; p.gaze = undefined; const f = st.flat[p.id], o = (end ? IRON_END.hero && IRON_END.hero(st, p) : ironCall(ph, 'hero', st, p)) || null; if (o) Object.assign(p, o); if (!end && st.warn[p.id] > 0 && !p.mood) p.mood = 'scared';
      if (f && p.alive) { // squashed flat like paper where it happened, and peeling off the ground again
        const k = f.t / IRON.clang.flatT; ctx.save(); ctx.globalAlpha *= clamp((1 - k) * 2.4, 0, 1); heroDraw(Object.assign({}, p, { x: f.x - p.w / 2, y: f.y - p.h, sx: 1.75 - k * 0.5, sy: 0.24 + k * 0.3, mood: 'wow', grounded: true, vx: 0, vy: 0, rot: 0, pose: 'none', anim: this._flat || (this._flat = heroState()) })); ctx.restore(); if (k < 0.5) p.hide = true; }
    }
  },
  top(st) {
    const ph = ironPh(st), end = this.end(st), c = st.tick; if (end) IRON_END.top && IRON_END.top(st); else {
      if (c.ride >= 0 && !c.hidden) { const p = G.players[c.ride]; if (p.alive && !p.hide) IC.tick(p.x + p.w / 2 - p.face * 1, p.y - (p.id ? 5 : 8) + (p.crouch ? 8 : 0), { pose: 'ride', face: p.face || 1, s: 0.8, t: c.t, key: c.key, shout: c.shoutT > 0, mood: 'happy' }); }
      ironCall(ph, 'top', st); if (!c.hidden && c.ride < 0 && c.top) this.tick(st); }
    // the stars of a Clang
    for (const q of st.stars) { const k = q.t / 0.6, L = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 0.3, r0 = 9 + k * 20, r1 = r0 + 11 * (1 - k); L.push([q.x + Math.cos(a) * r0, q.y + Math.sin(a) * r0, q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1]); } Quill.lines(ctx, L, 4 * (1 - k) + 0.6, 'rgba(253,247,230,0.95)', { wob: 0 }); Quill.lines(ctx, L, 2 * (1 - k) + 0.4, IW.INK, { wob: 0 }); }
    for (const q of st.words) if (!q.screen) this.word(q); if (!end) for (const p of G.players) if (p.alive && st.warn[p.id] > 0) IC.word('!', p.x + p.w / 2, p.y - 20 - Math.abs(Math.sin(G.clock * 12)) * 6 - ironHeadLift(st, p), 26, { fill: 'red' });
  },
  // (a word near the edge of the picture moves in, clear of the counters along the top)
  word(q) {
    const k = q.t / q.life, s = (q.pop ? 0.55 + 0.45 * Math.min(1, q.t / 0.1) + 0.12 * Math.max(0, 1 - Math.abs(q.t - 0.12) / 0.08) : 1) + q.grow * Math.min(1, q.t / 0.25), a = Math.min(1, (q.life - q.t) / 0.25); if (a <= 0) return;
    let x = q.x, y = q.y - k * q.rise; const vw = W / Cam.z, vh = H / Cam.z, hw = Math.min(vw / 2 - 12, q.text.length * q.size * s * 0.44 + 14), hh = q.size * s;
    if (!q.screen && x > Cam.x - 80 && x < Cam.x + vw + 80 && y > Cam.y - 80 && y < Cam.y + vh + 80) { y = clamp(y, Cam.y + hh + 46 / Cam.z, Cam.y + vh - 24); const side = y - hh * 0.75 < Cam.y + 110 / Cam.z ? 116 / Cam.z : 12; x = clamp(x, Cam.x + hw + 12, Math.max(Cam.x + hw + 12, Cam.x + vw - hw - side)); }
    IC.word(q.text, x, y, q.size * s, { rot: q.rot - (Cam.roll && !q.screen ? Cam.roll : 0), a, fill: q.fill });
  },
  print(st) {
    if (st.impact && !reduceMotion && !this.end(st)) { ctx.save(); ctx.globalAlpha = 0.86; IW.put(IC.impact(), W / 2, H / 2, 0, 1, 1); ctx.restore(); if (st.impact.word) IC.word(st.impact.word, W / 2, H / 2 + 14, 84, { rot: -0.06, fill: 'cream' }); }
    IW.put(IC.frame(), 0, 0);
  },

  // ----- the HUD
  icon: {
    rivet(c) { c.save(); c.scale(0.62, 0.62); blitOn(c, IC.rivetSp()); c.restore(); },
    clang(c) { c.save(); c.scale(0.8, 0.8); c.lineJoin = 'round'; c.fillStyle = '#e9dcbc'; c.strokeStyle = '#2a1f1a'; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * 0.5236 - 0.3, r = i % 2 ? 6 : 11.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.restore(); },
    // the core they are after: the boiler's, the heart, the bulb
    cores: [0, 1, 2].map(k => c => { c.save(); c.scale(0.4, 0.4); blitOn(c, IC.coreSp(k)); c.restore(); }),
  },
  hud(st) {
    const ph = ironPh(st), end = this.end(st), cut = st.cut && st.cut.kind === 'leave' ? st.cut : null, k = cut ? clamp((cut.t - IRON.leaveT + 1.15) / 0.95, 0, 1) : 0, busy = k > 0.2 || st.arriveT > 0.5 || end;
    if (!busy) { Lens.time(!!st.idle || !!st.part.versus); let n = 0; const cl = ironClangN(st); if (st.phaseNo >= 3 && !st.part.versus) HUD.count(n++, this.icon.cores[Math.min(2, st.cores)], st.cores, 3); if (!st.part.versus) HUD.count(n++, this.icon.rivet, st.rivets[st.phaseNo] || 0, st.part.rivets); if (cl) HUD.count(n++, this.icon.clang, cl); }
    if (!end) { ironCall(ph, 'hud', st); if (G.introT <= 0 && !st.cut && st.arriveT <= 0.1 && !st.idle) { const A = ironCall(ph, 'asks', st); if (A) A.forEach((q, id) => { if (!q || !q[0] || !G.players[id].alive) return; const p = G.players[id]; HUD.prompt(id, q[0], q[1] || '', Object.assign({ at: this.at(p.x + p.w / 2, p.y - ironHeadLift(st, p)), flip: p.h + 6 }, q[2])); }); } }
    if (st.say && G.introT <= 0 && st.arriveT <= 0.3) this.say(st, k);
    if (st.idle && !st.cut) this.line('The Colossus is winding down. Press anything to wind it up!', W / 2, H - 46, 15, {});
    if (cut && k > 0) this.turn(k, st.phaseNo + 1, true); else if (st.arriveT > 0) this.turn(clamp((IRON.arriveT - st.arriveT - IRON.pageT) / (IRON.arriveT - IRON.pageT), 0, 1), st.phaseNo, false);
  },
  // a spot of the level, as the leaning picture shows it, in the level's coordinates again (HUD.prompt does not lean)
  at(x, y) { if (!Cam.roll) return [x, y]; const X = Cam.sx(x) - W / 2, Y = Cam.sy(y) - H / 2, c = Math.cos(Cam.roll), s = Math.sin(Cam.roll), a = W / 2 + X * c - Y * s, b = H / 2 + X * s + Y * c; return [a / Cam.z + Cam.x, b / Cam.z + Cam.y]; },
  point(x, y, o) { const [a, b] = this.at(x, y); HUD.point(a, b, o); },
  font: px => `700 ${px}px "Almendra", "Lilita One", serif`,
  line(s, x, y, px, o = {}) { ctx.save(); ctx.font = this.font(px); let tw = ctx.measureText(s).width; const room = (hudBig() ? 640 : 590) - (o.pad || 0); if (tw > room && y < 60) { px *= room / tw; ctx.font = this.font(px); tw = ctx.measureText(s).width; } const w = tw + 34 + (o.pad || 0), X = clamp(x, w / 2 + 12, W - w / 2 - 12); if (o.a !== undefined) ctx.globalAlpha *= o.a; IC.slip(X, y, w, px + 16, o); ctx.font = this.font(px); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2a1f1a'; ctx.fillText(s, X + (o.pad || 0) / 2, y + 1); ctx.restore(); return [X - w / 2, X + w / 2]; },
  // Tick through his megaphone (Part 3 on), or a line of the story
  say(st) {
    const s = st.say, big = hudBig() ? 1.25 : 1, a = clamp(Math.min(s.t / 0.12, (s.life - s.t) / 0.25), 0, 1), y = 40 + (HUD.title ? 58 : 0); if (a <= 0) return; if (s.caption) { this.line(s.text, W / 2, y, 19 * big, { a }); return; }
    ctx.save(); ctx.globalAlpha *= a; const j = reduceMotion ? 0 : Math.sin(s.t * 34) * Math.max(0, 0.5 - s.t) * 3, [x0] = this.line(s.text, W / 2 + 22, y + j, 19 * big, { pad: 20 }); IW.put(IC.T.mega(), x0 - 24, y + 1, -0.02 + j * 0.02, 1.15 * big); ctx.restore();
  },
  // a page turns from right to left. k: how far. coming: the new page is under the scene, else the scene is under the page
  turn(k, n, coming) {
    const P = IRON_PARTS[IRON_ORDER[clamp(n, 0, 7)]], sp = IC.pageSp(clamp(n, 0, 7) + 1, P.title), e = k * k * (3 - 2 * k), X = W + 130 - (W + 270) * e, slant = 70, cw = 20 + 190 * Math.sin(Math.min(1, e) * 3.1416), c = ctx, edge = (x, up) => { up ? c.lineTo(x - slant, H + 10) : c.lineTo(x, -10); c.quadraticCurveTo(x - slant * 0.35, H / 2, up ? x : x - slant, up ? -10 : H + 10); };
    if (!coming && k <= 0) { this.page(sp); return; } if (coming && k >= 1) { this.page(sp); return; } if (!coming && k >= 1) return;
    c.save(); c.beginPath(); if (coming) { c.moveTo(X, -10); c.quadraticCurveTo(X - slant * 0.35, H / 2, X - slant, H + 10); c.lineTo(W + 20, H + 10); c.lineTo(W + 20, -10); } else { c.moveTo(X, -10); c.quadraticCurveTo(X - slant * 0.35, H / 2, X - slant, H + 10); c.lineTo(-20, H + 10); c.lineTo(-20, -10); } c.closePath(); c.clip(); this.page(sp); c.restore();
    // its shadow on what lies under it, then the back of the page, curling over
    const g = c.createLinearGradient(X - 30, 0, X + 70, 0); g.addColorStop(0, 'rgba(30,18,22,0.5)'); g.addColorStop(1, 'rgba(30,18,22,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(X, -10); c.quadraticCurveTo(X - slant * 0.35, H / 2, X - slant, H + 10); c.lineTo(X + 80 - slant, H + 10); c.lineTo(X + 80, -10); c.closePath(); c.fill();
    const back = () => { c.beginPath(); c.moveTo(X, -10); c.quadraticCurveTo(X - slant * 0.35, H / 2, X - slant, H + 10); c.lineTo(X - slant - cw * 1.25, H + 10); c.quadraticCurveTo(X - slant * 0.2 - cw, H / 2, X - cw * 0.8, -10); c.closePath(); }; back(); c.save(); c.translate(-14, 5); c.fillStyle = 'rgba(30,18,22,0.22)'; back(); c.fill(); c.restore(); back(); const f = c.createLinearGradient(X - cw - slant * 0.6, 0, X, 30); f.addColorStop(0, '#fbf4e2'); f.addColorStop(0.35, '#efe2c6'); f.addColorStop(0.72, '#cdb68f'); f.addColorStop(0.9, '#e6d5b1'); f.addColorStop(1, '#a58a66'); c.fillStyle = f; c.fill(); c.strokeStyle = '#2a1f1a'; c.lineWidth = 2.2; c.stroke();
  },
  page(sp) { if (sp === Quill.none) { ctx.fillStyle = IW.PAPER; ctx.fillRect(-20, -20, W + 40, H + 40); return; } blitSprite(sp, 0, 0); },

  // what the steam lift asks of a hero (P: their entry in the part's plan)
  liftAsk(st, id, P) {
    const p = G.players[id], o = G.players[1 - id], L = P.lift, cx = p.x + p.w / 2; if (P.why === 'off') return ['right', 'Step off']; if (P.why === 'ride') { if (!ironLiftOn(L, p)) HUD.point(P.x, L.base - L.h - 44, { id, text: 'Get on' }); return null; }
    if (P.why !== 'valve') return null; if (!ironLiftAt(L, p)) { HUD.point(P.x, (P.x === L.high ? L.top : L.base) - 58, { id, text: 'Lever' }); return null; } return ironLiftOn(L, o) ? ['act', 'Hold: lift ' + NAMES[1 - id]] : null;
  },
  // ----- the painters look through the whole adventure (js/painters.js): every part, and in it what only shows later
  pictures(st) {
    const tryIt = (f, w) => { try { f(); } catch (e) { console.warn('painter: 40-1 ' + (w || '') + ': ' + e.message); } }, inWorker = typeof importScripts === 'function', page = k => IRON_PARTS[IRON_ORDER[k]] && IC.pageSp(k + 1, IRON_PARTS[IRON_ORDER[k]].title);
    // what every part shows. (Named in each: a picture that no later part names is let go when the page turns)
    const shared = () => { IC.frame(); IC.impact(); for (const k in IC.PUFF) for (let i = 0; i < 3; i++) IC.puffSp(k, i); for (let w = 160; w <= 640; w += 40) for (const h of [36, 42]) IC.slip(0, 0, w, h); IC.rivetSp(); IC.tick(0, 0, {}); IC.T.mega(); IC.streak(); };
    const all = k => {
      const s = G.mst, V = [Cam.x, Cam.y, Cam.z]; for (const f of ['backdrop', 'back', 'draw', 'top']) tryIt(() => { ctx.save(); this[f](s); ctx.restore(); }, s.phase + ' ' + f); tryIt(() => ironCall(ironPh(s), 'pictures', s), s.phase + ' pictures'); [Cam.x, Cam.y, Cam.z] = V;
      tryIt(shared, 'shared'); tryIt(() => { page(k); page(k + 1); }, 'pages');
      for (const w of (IC.WORDS[s.phase] || []).concat(IC.WORDS.all)) tryIt(() => { const i = w.indexOf(':'); IC.wordSp(w.slice(i + 1), i < 0 ? ironInkOf(w) : w.slice(0, i)); });
    };
    all(st.phaseNo); if (!inWorker) return;
    for (let k = 1; k < IRON_ORDER.length; k++) tryIt(() => { ironNextRoom(); all(k); }, 'part ' + (k + 1)); tryIt(() => { ironEnding(G.mst); for (const f of ['sky', 'back', 'draw', 'top']) IRON_END[f] && IRON_END[f](G.mst); }, 'ending');
  },
};
// copy a kept picture onto a context that is not the page's own
function blitOn(c, sp) { const g = ctx; ctx = c; try { blitSprite(sp, 0, 0); } finally { ctx = g; } }
// which ink a word is written in, if not gold
const ironInkOf = (s, ink) => (IC.INKS[ink] ? ink : IRON_INK[String(s).replace(/[^A-Za-z]/g, '').toUpperCase()] || 'gold');
const IRON_INK = { CLANG: 'cream', BONK: 'cream', OUCH: 'cream', WHOA: 'cream', KRAK: 'red', THOO: 'ochre', KRUMP: 'ochre', CREEAK: 'ochre', WAVEHOP: 'blue', UP: 'blue', HISSS: 'steam', FSSST: 'steam', '': 'gold' };

/* Pip & Bo - HUD kit: words and marks that belong to the moment instead of the sky (Dec 2026). Call these from a mode's
   draw or hud hook, every frame while they should show; each pops in and out by itself.

     HUD.prompt(id, what, text)          a button over that hero's head, in the player's own keys or pad: 'act', 'jump',
                                         'down', 'left', 'right' (or a list, ['left', 'right']), and one or two words
                                         a 4th argument { at: [x, y], flip: px }: another place than the hero's head; how far
                                         below it the feet are, and the button goes under them where there is no room above
                                         (under: true = under them now, as when the other hero stands right behind)
     HUD.point(x, y, { col, id, text })  a bouncing arrow over a spot in the level; an arrow at the screen's edge while the
                                         spot is out of the picture. Use it for "go here", one at a time. foot: how far from the
                                         bottom edge that arrow keeps, where a level has cards in its lower corners. top: the height
                                         that bars at the top reach down to there: the arrow stays below
     HUD.chapter(title, sub)             a title that sweeps across the top as a new part begins (once per call); called as
                                         a versus round starts, it is the name and rule on the round card (js/versus.js).
                                         A 3rd argument { y: px } puts it elsewhere (128) where it would lie across the heroes
     HUD.say(text, secs)                 one line at the bottom, for a rule that changed. Rare
     HUD.count(slot, draw, value, total) a small counter at the top right under the clock: draw(c, x, y) paints its icon;
                                         it jumps when the value changes. slot 0, 1, 2 from the top
     HUD.meter(x, y, w, k, col)          a small bar (0..1) in the level's own space, over a thing being cranked or charged
     HUD.right                           how far in from the right edge to keep (the Menu button may sit in that corner)
   Keep them few: a level that shows what to do with its shapes, light and signs needs hardly any. */
'use strict';

const HUD = {
  pr: new Map(), title: null, line: null, cnt: [], pts: [], right: 14, low: 0, tags: [], words: [], // (where the counters end, the button tags and this picture's pop-up words: js/fx.js)
  reset() { this.pr.clear(); this.title = null; this.line = null; this.cnt = []; this.pts = []; this.low = 0; this.tags = []; this.words = []; },
  prompt(id, what, str = '', o = {}) {
    if (cpuSolo() && cpuOn(id)) return; // (the computer doesn't need telling)
    const k = id + '|' + what + '|' + str, q = this.pr.get(k) || { id, what: [].concat(what), str, t: 0 };
    q.o = o; q.seen = G.clock; this.pr.set(k, q);
  },
  point(x, y, o = {}) { this.pts.push([x, y, o]); },
  chapter(title, sub = '', o = {}) { const m = G.match; if (m && (m.phase === 'intro' || m.phase === 'ready' || m.phase === 'count')) { m.place = [title, sub]; return; } this.title = { title, sub, t: 0, at: G.clock, y: o.y || 128 }; Sfx.play('room'); },
  say(str, secs = 3.5) { this.line = { str, t: 0, secs }; },
  count(slot, draw, v, total) { const q = this.cnt[slot] || (this.cnt[slot] = { v, pop: 0 }); if (v !== q.v) { q.pop = 1; q.v = v; } Object.assign(q, { draw, total, seen: G.clock }); },
  meter(x, y, w, k, col = C.gold) { ctx.fillStyle = 'rgba(16,18,24,0.72)'; rr(x - w / 2 - 2, y - 5, w + 4, 10, 5); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(x - w / 2, y - 3, w, 6, 3); ctx.fill(); if (k > 0.02) { ctx.fillStyle = col; rr(x - w / 2, y - 3, Math.max(6, w * clamp(k, 0, 1)), 6, 3); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(x - w / 2 + 3, y - 2, Math.max(0, w * clamp(k, 0, 1) - 6), 1.4); } },

  // render() calls this after the level's own hud
  draw(dt) {
    const big = hudBig() ? 1.3 : 1, bounce = reduceMotion ? 0 : Math.sin(G.clock * 6) * 3;
    // counters
    let low = 0; // (where their column ends: an arrow at the picture's edge stays below it)
    this.cnt.forEach((q, i) => {
      if (!q || q.seen !== G.clock) return;
      low = 74 + i * 34 * big;
      q.pop = Math.max(0, q.pop - dt * 3.4);
      const s = String(q.v) + (q.total ? ' / ' + q.total : ''); const face = Quill.on() ? 'body' : 'display'; ctx.font = face === 'body' ? `700 ${17 * big}px "Atkinson Hyperlegible", system-ui, sans-serif` : `${16 * big}px "Lilita One", "Arial Rounded MT Bold", sans-serif`;
      const w = ctx.measureText(s).width + 58 * big, y = 46 + i * 34 * big, h = 28 * big, x = pill(W - this.right, y, w, h, 'right'), z = 1 + 0.3 * Math.sin(q.pop * Math.PI);
      ctx.save(); ctx.translate(x + 20 * big, y + h / 2); ctx.scale(z * big, z * big); q.draw(ctx, 0, 0); ctx.restore();
      text(s, W - this.right - 14 * big, y + h / 2 + 0.5, (face === 'body' ? 17 : 16) * big, q.pop > 0 ? C.gold : C.paper, 'right', face);
    });
    this.low = low;
    // arrows over places
    for (const [x, y, o] of this.pts) {
      const X = Cam.sx(x), Y = Cam.sy(y), col = o.col || (o.id !== undefined ? PCOL[o.id] : C.gold), inn = X > 24 && X < W - 24 && Y > (o.top ? o.top + 40 : 60) && Y < H - (o.foot ? o.foot - 30 : 10);
      ctx.save();
      if (inn) { ctx.translate(X, Y - 12 + bounce); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-11, -14); ctx.lineTo(-4.5, -14); ctx.lineTo(-4.5, -25); ctx.lineTo(4.5, -25); ctx.lineTo(4.5, -14); ctx.lineTo(11, -14); ctx.closePath(); }
      else { const mx = clamp(X, 34, W - 34), my = clamp(Y, Math.max(o.top ? o.top + 20 : 80, mx > W - 190 ? low + 26 : 0), H - (o.foot || 40)); ctx.translate(mx, my); ctx.rotate(Math.atan2(Y - my, X - mx)); ctx.beginPath(); ctx.moveTo(17 + bounce, 0); ctx.lineTo(bounce, -12); ctx.lineTo(bounce, -5); ctx.lineTo(-13 + bounce, -5); ctx.lineTo(-13 + bounce, 5); ctx.lineTo(bounce, 5); ctx.lineTo(bounce, 12); ctx.closePath(); }
      ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,22,28,0.85)'; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
      if (o.text && inn) { ctx.save(); ctx.font = '13px "Lilita One", "Arial Rounded MT Bold", sans-serif'; const w = ctx.measureText(o.text).width + 20; pill(X, Y - 62 + bounce, w, 22, 'center'); text(o.text, X, Y - 50.5 + bounce, 13, C.paper, 'center'); ctx.restore(); }
    }
    this.pts.length = 0;
    // button prompts: a little glass tag over the hero, its tail pointing at them
    const stack = [0, 0], placed = [];
    for (const [k, q] of this.pr) {
      const on = G.clock - q.seen < 0.05; q.t = clamp(q.t + (on ? dt : -dt) * 7, 0, 1);
      if (q.t <= 0 && !on) { this.pr.delete(k); continue; }
      const p = G.players[q.id]; if (!p.alive && !q.o.at && p.respawnT !== Infinity) continue; // (levels that draw the heroes themselves keep the real ones hidden for good, and move them along)
      const S = 21 * big, at = q.o.at || [p.x + p.w / 2, p.y]; ctx.font = `${15 * big}px "Lilita One", "Arial Rounded MT Bold", sans-serif`;
      const tw = q.str ? ctx.measureText(q.str).width + 8 : 0, bw = q.what.reduce((a, wt) => a + this.btnW(q.id, wt, S) + 3, 0), w = bw + tw + 18, h = 30 * big;
      const X = clamp(Cam.sx(at[0]), w / 2 + 6, W - w / 2 - 6), e = q.t, over = b => b && X + w / 2 > b.x0 - 4 && X - w / 2 < b.x1 + 4, box = G.match && G.matchHudBox, top = q.o.top ? q.o.top : over(box) ? box.y1 + 36 * big : this.title && this.title.y < 200 && over(this.title.box) ? this.title.box.y1 - 4 : 0; const lim = top + h + 8, up = Cam.sy(at[1]) - 30 - stack[q.id]; q.low = !!q.o.flip && (!!q.o.under || up < lim + (q.low ? 14 : -12)); let Y = clamp(q.low ? Cam.sy(at[1] + q.o.flip) + h + 14 : up, lim, H - 12); // (o.flip, game px from there to the feet: where there is no room above, the tag goes under the hero and not over the face; o.top, picture px: the level's own bars up there)
      for (const b of placed) if (b.id === q.id && Math.abs(b.y - Y) < h + 3) Y = b.y + h + 5; else if (b.id !== q.id && Math.abs(b.x - X) < (b.w + w) / 2 + 3 && Math.abs(b.y - Y) < h + 3) Y = b.y - h - 5 < top + h + 8 ? b.y + h + 5 : b.y - h - 5; // (two heroes close together: one tag above the other)
      placed.push({ id: q.id, x: X, y: Y, w, x0: X - w / 2, x1: X + w / 2, y0: Y - h, y1: Y }); const z = e < 1 && on ? 0.6 + 0.52 * Math.sin(e * 2.2) : e;
      stack[q.id] += h + 5;
      ctx.save(); ctx.globalAlpha = e; ctx.translate(X, Y); ctx.scale(z, z);
      ctx.fillStyle = 'rgba(24,26,32,0.9)'; ctx.beginPath(); if (q.low) { ctx.moveTo(-6, 1 - h); ctx.lineTo(6, 1 - h); ctx.lineTo(0, -8 - h); } else { ctx.moveTo(-6, -1); ctx.lineTo(6, -1); ctx.lineTo(0, 8); } ctx.closePath(); ctx.fill();
      pill(0, -h, w, h, 'center'); ctx.strokeStyle = PCOL[q.id]; ctx.lineWidth = 2; rr(-w / 2, -h, w, h, h / 2); ctx.stroke();
      const press = reduceMotion ? 0 : Math.max(0, Math.sin(G.clock * 5)) * 1.8; let x = -w / 2 + 9;
      for (const wt of q.what) x += drawBtn(q.id, wt, x, -h / 2 + press - 0.6, { size: S, align: 'left' }) + 3;
      if (q.str) text(q.str, x + 3, -h / 2 + 0.5, 15 * big, C.paper, 'left');
      ctx.restore();
    }
    this.tags = placed; this.words = [];
    // the part's title
    const c = this.title;
    const gone = c ? G.clock - c.at : 0; if (c) c.at = G.clock; // (more than one picture's worth went by: a run in the tools)
    if (c && G.introT <= 0) {
      c.t += gone > dt * 1.5 ? gone : dt; const u = c.t, T1 = 3.1;
      if (u > T1) this.title = null;
      else {
        const a = Math.min(1, u * 3, (T1 - u) * 2.4), e = 1 - Math.pow(1 - Math.min(1, u * 2.2), 3);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, c.y); ctx.font = '700 16px "Atkinson Hyperlegible", system-ui, sans-serif'; const sw = c.sub ? ctx.measureText(c.sub).width / 2 : 0; ctx.font = '38px "Lilita One", "Arial Rounded MT Bold", sans-serif';
        const hw = Math.max(136, sw, ctx.measureText(c.title).width / 2); c.box = { x0: W / 2 - hw, x1: W / 2 + hw, y0: c.y - 28, y1: c.y + (c.sub ? 56 : 32) }; // (pop-up words keep clear of it: js/fx.js)
        ctx.save(); ctx.translate(0, c.sub ? 10 : 4); ctx.scale(1, 0.2); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 340); g.addColorStop(0, 'rgba(14,16,22,0.4)'); g.addColorStop(0.3, 'rgba(14,16,22,0.3)'); g.addColorStop(0.65, 'rgba(14,16,22,0.11)'); g.addColorStop(1, 'rgba(14,16,22,0)'); ctx.fillStyle = g; ctx.fillRect(-340, -340, 680, 680); ctx.restore();
        bigText(c.title, 0, 0, 38, '#fff6e2', 0.86 + 0.14 * e);
        // (drawn by hand: a pen flourish instead of the straight rule)
        if (Quill.on()) { const L1 = [], L2 = []; for (const s of [-1, 1]) { const w = 126 * e, P = [], Q = []; for (let i = 0; i <= 12; i++) { const v = i / 12; P.push(s * (13 + w * v), 25 + Math.sin(v * 5.6) * 2.6 * (1 - v * 0.4)); if (i < 8) Q.push(s * (19 + w * v * 0.8), 25 - Math.sin(v * 5.6) * 3.4 * (1 - v)); } const c0 = [13 + w, 25 + Math.sin(5.6) * 1.6]; for (let i = 1; i <= 7; i++) P.push(s * (c0[0] + Math.sin(i * 0.8) * 5), c0[1] - 5 + Math.cos(i * 0.8) * 5 * (1 - i * 0.07)); L1.push(P); L2.push(Q); } for (const [w, col] of [[5.4, 'rgba(36,25,22,0.85)'], [2.6, '#e3b45c']]) { Quill.lines(ctx, L1, w, col, { smooth: true, wob: 0, seed: 2, a: 0.15, b: 0.6 }); Quill.lines(ctx, L2, w * 0.66, col, { smooth: true, wob: 0, seed: 3, a: 0.2, b: 0.8 }); } ctx.fillStyle = '#241916'; ctx.beginPath(); ctx.moveTo(0, 17); ctx.lineTo(8, 25); ctx.lineTo(0, 33); ctx.lineTo(-8, 25); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e3b45c'; ctx.beginPath(); ctx.moveTo(0.4, 19.6); ctx.lineTo(5.4, 25); ctx.lineTo(-0.3, 30.2); ctx.lineTo(-5.3, 24.7); ctx.closePath(); ctx.fill(); }
        else { ctx.strokeStyle = C.gold; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 12, 24); ctx.lineTo(s * (12 + 118 * e), 24); ctx.stroke(); } ctx.fillStyle = C.gold; ctx.save(); ctx.translate(0, 24); ctx.rotate(0.785 + e * 1.57); ctx.fillRect(-3.4, -3.4, 6.8, 6.8); ctx.restore(); }
        if (c.sub) { ctx.font = '700 16px "Atkinson Hyperlegible", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(14,16,22,0.85)'; ctx.strokeText(c.sub, 0, 43); text(c.sub, 0, 43, 16, '#fff3d8', 'center', 'body'); }
        ctx.restore();
      }
    }
    const l = this.line;
    if (l) { l.t += dt; if (l.t > l.secs) this.line = null; else { ctx.save(); ctx.globalAlpha = Math.min(1, l.t * 4, (l.secs - l.t) * 3); ctx.font = `${17 * big}px "Lilita One", "Arial Rounded MT Bold", sans-serif`; const w = ctx.measureText(l.str).width + 44; pill(W / 2, H - 52 * big, w, 36 * big, 'center'); text(l.str, W / 2, H - 34 * big, 17 * big, C.paper, 'center'); ctx.restore(); } }
  },
  btnW(id, wt, s) { const d = playerDevice(id), lab = btnLabel(id, wt === 'hop' && d.kind !== 'kb' ? 'jump' : wt); ctx.save(); ctx.font = `700 ${Math.round(s * 0.6)}px "Atkinson Hyperlegible", system-ui, sans-serif`; const w = Math.max(s, Math.ceil(ctx.measureText(lab).width) + s * 0.5); ctx.restore(); return w; },
};

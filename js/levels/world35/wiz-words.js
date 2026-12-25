'use strict';
/* =====================================================================================================
   World 35, 35-1: room for words. Thimblewick's bubble, the computer's bubble, the job badges and hints over
   the heroes and the words that pop up all look for a free place here, so that no word lies under a board, on
   another word or on a hero's face.

   All boxes are { x0, x1, y0, y1 } in screen px. What is in the way, in this order of weight:
     wizFixed(st)            the class strip, the pills in the corners, the news line, a part's title, the school bell's words
     st.words.last           every board a class drew in the last picture: WZA.pill notes them, and wizBoard(x, y, w, h)
                             notes anything else that has to stay readable (the names over the cellar doors)
     st.words.tags           the button prompts (HUD.prompt) of the last picture
     Thimblewick's bubble, then the computer's, then badges and hints, then the words that pop up
   wizSpot() finds the nearest free place; what has a place keeps it as long as that stays free, and glides to a new one.
   ===================================================================================================== */
const wizWords = st => st.words || (st.words = { boards: [], last: [], tags: [], heads: [], keep: {}, cpu: [null, null], say: null, frame: -1 });
// (at the start of every picture)
function wizWordsTurn(st) { const o = wizWords(st); o.last = o.boards; o.boards = []; o.tags = HUD.tags.slice(); o.k = 1 - Math.exp(-16 * clamp(G.clock - (o.at || 0), 0, 1)); o.at = G.clock; }
// a board that has just been drawn at x, y in whatever space ctx is in: words keep clear of it
function wizBoard(x, y, w, h) {
  const st = G.mst, o = st && st.words; if (!o || ctx.canvas !== canvas) return;
  const m = ctx.getTransform(), z = canvas.width / W, X = [m.a * x + m.c * y, m.a * (x + w) + m.c * y, m.a * x + m.c * (y + h), m.a * (x + w) + m.c * (y + h)].map(v => (v + m.e) / z), Y = [m.b * x + m.d * y, m.b * (x + w) + m.d * y, m.b * x + m.d * (y + h), m.b * (x + w) + m.d * (y + h)].map(v => (v + m.f) / z);
  o.boards.push({ x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y) });
}
// how much of a lies on b (px²), with gap px of air round b
const wizOver = (a, b, gap = 0) => Math.max(0, Math.min(a.x1, b.x1 + gap) - Math.max(a.x0, b.x0 - gap)) * Math.max(0, Math.min(a.y1, b.y1 + gap) - Math.max(a.y0, b.y0 - gap));
const wizBoxAt = (cx, cy, w, h) => ({ x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 });
// the right edge of the engine's pills at the top left (the level's name and "Class 3 of 12: ..."; js/render.js drawHUD)
function wizPillsRight() {
  const d = G.level && G.level.def; if (!d) return 210;
  ctx.font = '700 14px "Atkinson Hyperlegible", system-ui, sans-serif'; const a = ctx.measureText(`${levelCode(G.levelIndex)} · ${d.name}`).width + 42; if (!d.rooms) return a;
  ctx.font = '700 13px "Atkinson Hyperlegible", system-ui, sans-serif'; return Math.max(a, 14 + ctx.measureText(`${d.roomWord || 'Room'} ${d.roomIndex + 1} of ${d.roomCount}: ${d.title}`).width + 44);
}
function wizFixed(st) {
  const o = wizWords(st); if (o.frame === Pictures.frame && o.fixed) return o.fixed;
  const B = wizStripBox(), big = wizBig(), cut = st.cut && st.cut.kind === 'leave' ? st.cut : null, top = wizTopBox(st), right = st.rightBox || [W - 170, 40];
  const out = [{ x0: B.x0, x1: B.x0 + B.w, y0: 0, y1: B.y0 + B.h }, { x0: 0, x1: wizPillsRight(), y0: 0, y1: 74 }, { x0: right[0], x1: W, y0: 0, y1: right[1] }];
  if (top) out.push(top); if (HUD.title && HUD.title.box) out.push(HUD.title.box); if (HUD.low > 0) out.push({ x0: W - 130, x1: W, y0: 40, y1: HUD.low });
  if (cut && cut.bell && !cut.shut && cut.t > 0.9) out.push(wizBoxAt(W / 2, 150, big ? 460 : 344, big ? 50 : 40));
  o.frame = Pictures.frame; return (o.fixed = out);
}
// the heroes' faces, hat to chin
const wizFaces = (st, but = -1) => G.players.filter(p => p.id !== but && (p.alive || (st.hid && st.hid[p.id]))).map(p => { const y = p.y - Math.max(0, wizHeadLift(st, p)); return { x0: Cam.sx(p.x - 3), x1: Cam.sx(p.x + p.w + 3), y0: Cam.sy(y - 6), y1: Cam.sy(p.y + p.h * 0.72) }; });
// how badly a box sits: full (what it must not touch), faces (what it had better not cover)
function wizTight(b, full, faces, max = 1e9) {
  let c = 0; for (const q of full) { const a = wizOver(b, q, 3); if (a > 0) { c += 60 + a * 0.4; if (c >= max) return c; } }
  for (const q of faces) c += wizOver(b, q) * 0.45; return c;
}
// the best of some places: tries is a list of [x, y, cost] (middles); stay: the index of the one it has now, worth keeping
function wizSpot(w, h, tries, full, faces, stay = -1) {
  let best = null, cost = 1e9;
  const look = (i, off) => { const [x, y, c0] = tries[i], cx = clamp(x, w / 2 + 4, W - w / 2 - 4), cy = clamp(y, h / 2 + 4, H - h / 2 - 4), c = c0 - off + (Math.abs(cx - x) + Math.abs(cy - y)) * 0.6; if (c >= cost) return; const t = c + wizTight(wizBoxAt(cx, cy, w, h), full, faces, cost - c); if (t < cost) { cost = t; best = { x: cx, y: cy, i, cost: t }; } };
  if (stay >= 0 && tries[stay]) look(stay, 26); for (let i = 0; i < tries.length; i++) if (i !== stay) look(i, 0); return best;
}
const wizGlide = (st, from, to) => (Math.abs(to - from) < 0.6 ? to : from + (to - from) * st.words.k);   // (k: this picture's share of the way, whatever the frame rate)

/* --- Thimblewick's bubble: beside her head. Null when she says nothing. --- */
const WIZ_SAY_TRIES = []; for (const flip of [0, 1]) for (let i = 0; i < 33; i++) WIZ_SAY_TRIES.push([flip, (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 11]);
function wizSayBox(st) {
  const c = st.hm, o = wizWords(st);
  if (!st.say || ((c.hidden || c.alpha <= 0) && !c.sayAt)) { o.say = null; return null; }
  if (o.say && o.say.frame === Pictures.frame && o.say.of === st.say) return o.say;
  const z = wizBig() ? 1.4 : 1, B = wizStripBox();
  let fs = Math.round(16 * z), hx, hy, hr, mx, my;
  if (c.sayAt) { hx = Cam.sx(c.sayAt.x); hy = Cam.sy(c.sayAt.y); hr = c.sayAt.r || 30; mx = hx; my = hy; }
  else { const P = wizHmPts(c); hx = Cam.sx(P.head.x - st.cam.x); hy = Cam.sy(P.head.y - st.cam.y); hr = P.head.r * Cam.z; mx = Cam.sx(P.mouth.x - st.cam.x); my = Cam.sy(P.mouth.y - st.cam.y); }
  ctx.font = wizLilita(fs);
  while (fs > 11 && ctx.measureText(st.say.text).width + 26 * z > W - 24) ctx.font = wizLilita(--fs);
  const tw = ctx.measureText(st.say.text).width + 26 * z, th = fs + 16 * z, gap = hr + 18 * z, face = c.face || 1, top = B.y0 + B.h + th / 2 + 8;
  const was = o.say && o.say.of === st.say ? o.say : null, tries = WIZ_SAY_TRIES.map(([flip, dy], i) => [hx + (flip ? -face : face) * (gap + tw / 2), Math.max(top, hy - hr * 0.6 + dy), Math.abs(dy) + (flip ? 16 : 0) + (was && (was.i > 32) !== (i > 32) ? 90 : 0)]);
  const head = { x0: hx - hr, x1: hx + hr, y0: hy - hr, y1: hy + hr }, card = G.introT > 0.3 && !(st.cut && st.cut.kind === 'end');
  // (while the class's card is up: right under the strip, over the spell's name)
  const at = card ? { x: clamp(tries[0][0], tw / 2 + 6, W - tw / 2 - 6), y: B.y0 + B.h + 8 + th / 2, i: 0 } : wizSpot(tw, th, tries, [...wizFixed(st), ...o.last, ...o.tags, head], wizFaces(st), was ? was.i : -1);
  // (it goes along with her head, and glides when it has to make room)
  const dx = at.x - hx, dy = at.y - hy, gx = was && !card ? wizGlide(st, was.dx, dx) : dx, gy = was && !card ? wizGlide(st, was.dy, dy) : dy, bx = clamp(hx + gx, tw / 2 + 4, W - tw / 2 - 4), by = clamp(hy + gy, th / 2 + 4, H - th / 2 - 4);
  return (o.say = { of: st.say, frame: Pictures.frame, i: at.i, dx: gx, dy: gy, fs, tw, th, side: bx >= hx ? 1 : -1, bx, by, mx: clamp(mx, 4, W - 4), my: clamp(my, by - th, by + th * 1.5), x0: bx - tw / 2, x1: bx + tw / 2, y0: by - th / 2, y1: by + th / 2 });
}

/* --- the computer's bubble (1-player). js/cpu/cpu-core.js draws it, in the level's own px, at the spot its brain names --- */
// at: { x, y } over the hero. Returns the same, moved up, or hung under the hero (under: true), where there is room.
function wizCpuBubbleAt(st, p, at) {
  const b = CPU.bubbles[p.id], o = wizWords(st); if (!b || b.t <= 0) { o.cpu[p.id] = null; return at; }
  const was = o.cpu[p.id]; if (was && was.frame === Pictures.frame && was.text === b.text) return Object.assign({}, was.at);
  const [w, h] = wizCpuBubbleSize(b.text), z = Cam.z || 1, X = Cam.sx(at.x), Y = Cam.sy(at.y), tries = []; for (let i = 0; i < 20; i++) tries.push([X, Y - (22 + h / 2) * z - i * 7, i * 7]); for (let i = 0; i < 8; i++) tries.push([X, Y + (p.h + 12 + h / 2) * z + i * 7, 40 + i * 7]);
  const say = wizSayBox(st), spot = wizSpot(w * z, h * z, tries, [...wizFixed(st), ...o.last, ...o.tags, ...(say ? [say] : [])], wizFaces(st), was && was.text === b.text ? was.i : -1);
  const under = spot.i >= 20, to = under ? spot.y / z - (Y / z + p.h + 12 + h / 2) : spot.y / z - (Y / z - 22 - h / 2), dy = was && was.text === b.text && was.at.under === under ? wizGlide(st, was.dy, to) : to;
  o.cpu[p.id] = { frame: Pictures.frame, text: b.text, i: spot.i, dy, at: { x: at.x, y: at.y + dy, under } }; return Object.assign({}, o.cpu[p.id].at);
}
const wizCpuBubbleSize = str => { const big = hudBig(); ctx.save(); ctx.font = `700 ${big ? 19 : 13}px "Atkinson Hyperlegible", sans-serif`; const w = ctx.measureText(str).width + (big ? 22 : 16); ctx.restore(); return [w, big ? 30 : 22]; };
// where it is on the screen, or null (the same sums as cpuDraw)
function wizCpuSayBox(p) {
  try {
    if (typeof cpuSolo !== 'function' || !cpuSolo() || G.mode === 'title') return null;
    const b = CPU.bubbles[p.id]; if (!b || b.t <= 0) return null;
    const br = cpuBrainFor(G.level.def); if (!p.alive && !(br && br.bubbleHidden)) return null;
    const at = br && br.bubblePos ? br.bubblePos(p) : { x: p.x + p.w / 2, y: p.y }; if (!at) return null;
    const [w, h] = wizCpuBubbleSize(b.text), V = Cam.view(), x = clamp(at.x - w / 2, V.x + 4, V.x + V.w - w - 4), y = clamp(at.under ? at.y + p.h + 12 : at.y - 22 - h, V.y + 4, V.y + V.h - h - 4);
    return { x0: Cam.sx(x), x1: Cam.sx(x + w), y0: Cam.sy(y), y1: Cam.sy(y + h) + 5 };
  } catch (e) { return null; }
}

/* --- the job badges and the hints over the heroes --- */
const WIZ_TAG_X = [0, 26, -26, 56, -56, 92, -92, 140, -140], WIZ_TAG_UP = 26;
function wizDrawHeads(st) {
  const o = wizWords(st); o.heads = []; if (G.introT > 0) return;
  const big = wizBig(), say = wizSayBox(st), cpu = G.players.map(p => wizCpuSayBox(p)), full = [...wizFixed(st), ...o.last, ...o.tags, ...(say ? [say] : []), ...cpu.filter(Boolean)], faces = wizFaces(st);
  const heads = G.players.filter(p => p.alive).map(p => ({ p, px: Cam.sx(p.x + p.w / 2), top: Cam.sy(p.y - wizHeadLift(st, p)) - 8, low: Cam.sy(p.y + p.h) + 10 }));
  // (over the head, higher up, to the side of it, or under the feet; key: what it is, so that it stays where it was)
  const place = (key, w, h, k) => {
    const tries = []; for (let i = 0; i < WIZ_TAG_UP; i++) for (const dx of WIZ_TAG_X) tries.push([k.px + dx, k.top - h / 2 - i * 6, i * 6 + Math.abs(dx) * 0.55]); for (let i = 0; i < 12; i++) for (const dx of WIZ_TAG_X) tries.push([k.px + dx, k.low + h / 2 + i * 6, 44 + i * 6 + Math.abs(dx) * 0.55]);
    const was = o.keep[key], live = was && was.frame > Pictures.frame - 4 ? was : null, s = wizSpot(w, h, tries, full, faces, live ? live.i : -1), under = s.i >= WIZ_TAG_UP * WIZ_TAG_X.length, y0 = under ? k.low : k.top, same = live && live.under === under;
    const dx = same ? wizGlide(st, live.dx, s.x - k.px) : s.x - k.px, dy = same ? wizGlide(st, live.dy, s.y - y0) : s.y - y0; o.keep[key] = { frame: Pictures.frame, i: s.i, under, dx, dy };
    const cx = clamp(k.px + dx, w / 2 + 4, W - w / 2 - 4), cy = y0 + dy, b = wizBoxAt(cx, cy, w, h); full.push(b); o.heads.push(b); return { cx, cy, under };
  };
  if (say) o.heads.push(say); for (const b of cpu) if (b) o.heads.push(b);
  const roles = st.badgeT > 0 && !st.cut ? wizCall(wizPh(st), 'roles', st) : null;
  if (roles) for (const k of heads) {
    const word = roles[k.p.id]; if (!word) continue;
    const fs = big ? 20 : 12, bh = fs + (big ? 10 : 8), a = clamp(st.badgeT / 0.4, 0, 1); ctx.font = wizFont(fs);
    const bw = ctx.measureText(word).width + 16, { cx: bx, cy } = place('badge' + k.p.id, bw, bh, k), y0 = cy - bh / 2;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = Quill.tone(PCOL[k.p.id]); ctx.beginPath(); ctx.moveTo(bx - bw / 2 + 3, y0 + 0.6); ctx.lineTo(bx + bw / 2 - 2, y0); ctx.lineTo(bx + bw / 2 + 0.6, y0 + bh * 0.5); ctx.lineTo(bx + bw / 2 - 3, y0 + bh); ctx.lineTo(bx - bw / 2 + 2, y0 + bh - 0.6); ctx.lineTo(bx - bw / 2, y0 + bh * 0.46); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#241916'; ctx.lineWidth = 1.7; ctx.lineJoin = 'round'; ctx.stroke();
    text(word, bx, y0 + bh / 2 + 0.5, fs, '#fff8e6', 'center', 'body');
    ctx.restore();
  }
  // (the computer's own bubble is the computer talking: its hint would say the same thing twice)
  for (const k of heads) {
    const h = st.hints[k.p.id]; if (!h || cpu[k.p.id]) continue;
    // dark glass like HUD.prompt, with the key names in the sentence as buttons
    const a = clamp(Math.min(h.t, h.life - h.t) / 0.2, 0, 1), fs = big ? 22 : 14, line = btnLine(k.p.id, h.text, fs), tw = line.w + (big ? 26 : 20), th = fs + (big ? 16 : 13);
    const { cx, cy, under } = place('hint' + k.p.id, tw, th + 6, k), top = cy - (th + 6) / 2 + (under ? 6 : 0), my = top + th / 2, px = clamp(k.px, cx - tw / 2 + 12, cx + tw / 2 - 12);
    ctx.save(); ctx.globalAlpha = a;
    const hc = h.gold ? '#d9b05a' : Quill.tone(PCOL[k.p.id]);
    Quill.tag(cx - tw / 2, top, tw, th); ctx.strokeStyle = hc; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx - tw / 2 + 7, top + (under ? 1.4 : th - 1.4)); ctx.lineTo(cx + tw / 2 - 7, top + (under ? 1.4 : th - 1.4)); ctx.stroke();
    ctx.fillStyle = hc; ctx.beginPath();
    if (under) { ctx.moveTo(px - 5, top); ctx.lineTo(px + 5, top); ctx.lineTo(px, top - 6); } else { ctx.moveTo(px - 5, top + th); ctx.lineTo(px + 5, top + th); ctx.lineTo(px, top + th + 6); }
    ctx.closePath(); ctx.fill();
    line.draw(cx - tw / 2 + (big ? 13 : 10), my + 0.5, h.gold ? '#ffe9a8' : '#ffffff');
    ctx.restore();
  }
}

/* --- the words that pop up (wizPop), in the level's own px --- */
const WIZ_POP_TRIES = []; for (let i = 0; i < 35; i++) for (const dx of [0, 34, -34, 70, -70, 110, -110]) WIZ_POP_TRIES.push([dx, (i & 1 ? -1 : 1) * Math.ceil(i / 2) * 9, Math.ceil(i / 2) * 9 + (i & 1 ? 0 : 2) + Math.abs(dx) * 0.6]);
function wizDrawPops(st) {
  if (!st.pops.length) return;
  const o = wizWords(st), z = wizBig() ? 1.4 : 1, full = [...wizFixed(st), ...o.last, ...o.tags, ...o.heads], faces = wizFaces(st);
  for (const q of st.pops) {
    if (q.t < 0 || q.mute) continue;
    const k = q.t / 1.1, size = q.size * z, X = Cam.sx(q.x - st.cam.x), Y = Cam.sy(q.y - k * 30 - st.cam.y); ctx.font = size + 'px "Lilita One", "Arial Rounded MT Bold", sans-serif';
    const w = (ctx.measureText(q.text).width * 1.2 + 8) * Cam.z, h = size * 1.2 * Cam.z; let x = X, y = Y;
    if (X > -40 && X < W + 40 && Y > -60 && Y < H + 60) {   // (what happens outside the picture has no word in it)
      const s = wizSpot(w, h, WIZ_POP_TRIES.map(([dx, dy, c]) => [X + dx, Y + dy, c]), full, faces, q.i === undefined ? -1 : q.i); if (q.i === undefined && s.cost > 60 + w * h * 0.12) { q.mute = true; continue; }   // (no room anywhere near: nobody could read it)
      q.i = s.i; q.dx = q.dx === undefined ? s.x - X : wizGlide(st, q.dx, s.x - X); q.dy = q.dy === undefined ? s.y - Y : wizGlide(st, q.dy, s.y - Y); x = X + q.dx; y = Y + q.dy; if (X > w / 2 && X < W - w / 2) x = clamp(x, w / 2 + 2, W - w / 2 - 2); full.push(wizBoxAt(x, y, w, h));
    }
    const V = Cam.view(); ctx.save(); ctx.globalAlpha = clamp((1.1 - q.t) / 0.4, 0, 1); bigText(q.text, V.x + x / Cam.z, V.y + y / Cam.z, size, q.col, 0.7 + 0.5 * Math.min(1, q.t / 0.12)); ctx.restore();
  }
}

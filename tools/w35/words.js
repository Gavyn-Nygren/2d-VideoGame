// Read by tools/w35/people.js --words: notes every word and every board or bubble on the picture in the order they are drawn, and
// says which words cannot be read (under a board that is drawn after them, on top of each other, cut off at the picture's edge),
// which hints show a key as a plain letter instead of a key cap, and which words hide a hero's face.
'use strict';

// (runs in the page before the game loads)
function listen() {
  const proto = CanvasRenderingContext2D.prototype, fill = proto.fillText, stroke = proto.strokeText, W = 960, H = 540, L = window.__seen = []; let lined = '';
  const box = (c, x0, y0, x1, y1) => { const m = c.getTransform(), z = c.canvas.width / W, p = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([a, b]) => [(m.a * a + m.c * b + m.e) / z, (m.b * a + m.d * b + m.f) / z]), xs = p.map(q => q[0]), ys = p.map(q => q[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), a: c.globalAlpha, tilt: Math.abs(m.b) > Math.abs(m.a) * 0.35 }; };
  proto.strokeText = function (s, ...a) { if (this.canvas.id === 'game') lined = String(s); return stroke.call(this, s, ...a); };
  proto.fillText = function (s, x, y, ...a) {
    fill.call(this, s, x, y, ...a); s = String(s); if (this.canvas.id !== 'game' || s.trim().length < 2) return;
    const size = parseFloat((/([\d.]+)px/.exec(this.font) || [0, 10])[1]), w = this.measureText(s).width, h = size * 0.7, l = this.textAlign === 'center' ? x - w / 2 : this.textAlign === 'right' || this.textAlign === 'end' ? x - w : x, t = this.textBaseline === 'middle' ? y - h / 2 : this.textBaseline === 'top' ? y : y - h;
    const b = box(this, l, t, l + w, t + h); if (!b.tilt) L.push(Object.assign(b, { s, big: lined === s, size })); lined = '';
  };
  // (boards and bubbles: what is drawn before one of them and under it is hidden)
  window.__boards = () => {
    const tag = Quill.tag; Quill.tag = function (x, y, w, h, ...a) { if (ctx.canvas.id === 'game') L.push(Object.assign(box(ctx, x, y, x + w, y + h), { board: true })); return tag.call(this, x, y, w, h, ...a); };
    const talk = window.wizDrawTalk; window.wizDrawTalk = st => { const b = wizSayBox(st); if (b) L.push(Object.assign(box(ctx, b.bx - b.tw / 2, b.by - b.th / 2, b.bx + b.tw / 2, b.by + b.th / 2), { board: true, a: Math.min(1, st.say.t / 0.12, (st.say.life - st.say.t) / 0.25) })); return talk(st); };
    const cpu = window.cpuDraw; window.cpuDraw = () => { for (const p of __pipbo.G.players) { const b = wizCpuSayBox(p); if (b) L.push({ board: true, a: 1, x0: b[0], y0: b[1], x1: b[0] + b[2], y1: b[1] + b[3] - 6 }); } return cpu(); };
  };
  window.__unread = () => {
    const out = [], area = q => Math.max(1, (q.x1 - q.x0) * (q.y1 - q.y0)), both = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)), seen = q => q.a > 0.45 && q.x1 > 0 && q.x0 < W && q.y1 > 0 && q.y0 < H;
    const m = document.getElementById('menuBtn'), g = document.getElementById('game').getBoundingClientRect(), list = L.slice(); if (m && !m.hidden) { const r = m.getBoundingClientRect(), k = W / g.width; if (r.width) list.push({ s: '[Menu button]', a: 1, x0: (r.left - g.left) * k, x1: (r.right - g.left) * k, y0: (r.top - g.top) * k, y1: (r.bottom - g.top) * k, board: true }); }
    const words = i => { const q = list[i], n = list[i + 1]; return q.s || (n && n.s && both(q, n) ? n.s : 'a board'); };
    list.forEach((a, i) => {
      if (!seen(a) || !a.s) return;
      if (a.big && ((a.x0 < -3 && a.x1 > 30) || (a.x1 > W + 3 && a.x0 < W - 30) || (a.y0 < -3 && a.y1 > 4) || (a.y1 > H + 3 && a.y0 < H - 4))) out.push('cut off: ' + a.s);
      for (let j = i + 1; j < list.length; j++) { const b = list[j]; if (!seen(b) || b.s === a.s) continue; const c = both(a, b); if (b.board ? c > area(a) * 0.08 : c > Math.min(area(a), area(b)) * 0.12) { out.push((b.board ? 'hidden: ' : 'on top of each other: ') + a.s + '  ><  ' + (b.board ? words(j) : b.s)); if (b.board) break; } }
    });
    // (the faces: the upper two thirds of a hero)
    const st = __pipbo.G.mst; if (st && !st.cut && !(__pipbo.G.introT > 0)) for (const p of __pipbo.G.players) { if (st.hid && st.hid[p.id]) continue; const f = { x0: Cam.sx(p.x), x1: Cam.sx(p.x + p.w), y0: Cam.sy(p.y), y1: Cam.sy(p.y + p.h * 0.7) }; for (let i = 0; i < list.length; i++) { const b = list[i]; if (seen(b) && (b.board ? b.a > 0.5 : b.size > 17) && both(f, b) > area(f) * 0.4) { out.push('in front of ' + ['Pip', 'Bo'][p.id] + "'s face: " + words(i)); break; } } }
    return out;
  };
  // (a key named in a hint must be drawn as a key cap: js/controls.js btnLine)
  window.__plainKeys = (id, str) => { const D = CanvasRenderingContext2D.prototype, f = D.fillText, bits = []; D.fillText = s => { bits.push(String(s)); }; const db = window.drawBtn; window.drawBtn = () => {}; try { btnLine(id, str, 14).draw(0, 0, '#fff'); } finally { D.fillText = f; window.drawBtn = db; } const names = ['up', 'down', 'left', 'right', 'act'].map(k => btnLabel(id, k)), t = bits.map(b => b.replace(/^ ?\/ ?$/, '')).join('|'); return names.find(n => new RegExp('(^|[^A-Za-z])' + n.replace(/[^\w\s]/g, '\\$&') + '($|[^A-Za-z])').test(t)) || ''; };
}
module.exports = { listen };

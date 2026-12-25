/* Pip & Bo - a painter: the web worker behind js/painters.js. It loads the game's own scripts with a pretend page round
   them, opens the level that is being played, lists the pictures it will need and paints those the page asks for. */
'use strict';
(() => {
  const S = self, sheet = (w = 1, h = 1) => { const cv = new OffscreenCanvas(w, h), g = cv.getContext('2d', { willReadFrequently: true }); cv.getContext = () => g; return cv; };
  // whatever else the scripts want of a page does nothing
  const any = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : k === 'then' ? undefined : any, set: () => true, apply: () => any, construct: () => any, has: () => true });
  const screen = sheet(1920, 1080), kept = {}, nothing = () => {};
  const page = { createElement: n => (n === 'canvas' ? sheet() : any), getElementById: id => (id === 'game' ? screen : any), fonts: S.fonts, hidden: false, scripts: [], addEventListener: nothing, removeEventListener: nothing };
  S.window = S; S.document = new Proxy(page, { get: (t, k) => (k in t ? t[k] : any), set: () => true });
  S.localStorage = { getItem: k => (k in kept ? kept[k] : null), setItem: nothing, removeItem: nothing, key: () => null, length: 0 };
  S.matchMedia = () => ({ matches: false, addEventListener: nothing, addListener: nothing }); S.requestAnimationFrame = () => 0; S.ResizeObserver = class { observe() {} };
  S.Image = function () { return any; }; S.Element = S.HTMLElement = function () {}; S.HTMLCanvasElement = OffscreenCanvas; S.CanvasRenderingContext2D = OffscreenCanvasRenderingContext2D; S.getComputedStyle = () => any;
  S.innerWidth = 960; S.innerHeight = 540; S.devicePixelRatio = 1; S.K3D = S.MOVER3 = S.cpuNav3 = any; S.PV = any; S.mountPreviews = S.pvFrame = nothing;

  const jobs = new Map(); let names = [], gen = 0, level = 0, part = {};
  const load = m => { Object.assign(kept, m.kept); for (const f of m.load) try { importScripts(f); } catch (e) { console.warn('painter: ' + f + ': ' + e.message); } S.fit = nothing; };   // (the page says how big the picture is)
  // look through the whole level, nearest to the start first, with every picture put off: Painters.ask() writes down what is wanted
  const list = go => {
    jobs.clear(); names = []; part = {}; screen.width = go.w; screen.height = go.h; forgetPictures(-2);
    loadLevel(LEVELS.findIndex(d => d.world === go.world && d.name === go.name), 'ready'); G.mode = 'ready';
    Painters.on = true;
    Painters.ask = (key, make, args) => { if (args) return true; const n = Painters.room(); if (!jobs.has(key)) { jobs.set(key, { make, force: Quill._force, pure: Quill.pure }); names.push(Painters.aside ? '~' + key : key); part[key] = [n, n]; } else part[key][1] = Math.max(part[key][1], n); return true; };   // (part: the first and the last room that shows it)
    Quill._for = G.level; Quill.opens = false; Quill.scouting = true;
    const L = G.level, own = G.lmode && G.lmode.backdrop, all = { sky: () => own && hook('backdrop'), back: () => drawHook('back'), things: () => { L.plates.forEach(drawPlate); if (!L.def.ownArt || !L.def.ownArt.includes('F')) L.flags.forEach(drawFlag); if (L.door) drawDoor(L.door); if (L.key) drawKey(L.key); }, draw: () => drawHook('draw'), top: () => drawHook('drawTop') };   // (as render() does. Boards with words on them are measured with the page's letters: the page paints those)
    const look = () => { for (const k in all) try { ctx.save(); all[k](); ctx.restore(); } catch (e) { console.warn('painter: ' + k + ': ' + e.message); } };
    const V = Cam.view(), w = W / Cam.cfg.min, h = H / Cam.cfg.min, spots = [], was = ctx, far = q => Math.hypot(q[0] + w / 2 - V.x - V.w / 2, q[1] + h / 2 - V.y - V.h / 2);
    if (!own) { const n = Backdrop.pick(); if (n) Backdrop.get(n); }
    if (Cam.on) { for (let y = 0; y < Cam.mapH(); y += h) for (let x = 0; x < Cam.mapW(); x += w) spots.push([x, y]); spots.sort((a, b) => far(a) - far(b)); spots.unshift([Cam.x, Cam.y]); } else spots.push([0, 0]);
    ctx = Quill.none.getContext('2d');
    spots.forEach(([x, y], i) => { if (Cam.on) { Cam.x = x; Cam.y = y; Cam.z = i ? Cam.cfg.min : Cam.z; } look(); if (!i) { Backdrop.soon(); delete all.sky; } });
    // (a level whose later parts have other skies and other land asks for their pictures in a hook of its own)
    try { drawHook('pictures'); } catch (e) { console.warn('painter: pictures: ' + e.message); }
    ctx = was; Quill.scouting = false;
    return names;
  };
  const paint = q => {
    let cv; if (q.args) cv = Terra.order(q.args); else {
      const j = jobs.get(q.key); if (!j) return postMessage({ gen: q.gen, key: q.key }); const f = Quill._force, p = Quill.pure; Quill._force = j.force; Quill.pure = j.pure;
      try { cv = Quill.whole(j.make); } finally { Quill._force = f; Quill.pure = p; }
    }
    if (!cv) return postMessage({ gen: q.gen, key: q.key });
    const more = {}; for (const k in cv) if (Object.prototype.hasOwnProperty.call(cv, k) && typeof cv[k] === 'number') more[k] = cv[k];
    const out = cv.transferToImageBitmap(); postMessage({ gen: q.gen, key: q.key, cv: out, more }, [out]);
  };
  // nothing is written before the page's letters are here (or do not come)
  let lettered, ready = new Promise(r => { lettered = r; });
  const letters = list => Promise.all(list.map(f => { const face = new FontFace(f.family, `url(${f.url})`, { weight: f.weight, style: f.style, unicodeRange: f.range || 'U+0-10FFFF' }); S.fonts.add(face); return face.load().catch(() => 0); }));
  const work = m => {
    if (m.load) load(m); else if (m.go) { gen = m.go.gen; postMessage({ gen, list: list(m.go), part: Painters.room() ? part : null }); }
    else if (m.paint && m.paint.gen === gen) try { paint(m.paint); } catch (x) { postMessage({ gen, key: m.paint.key, why: x.message }); }
  };
  S.onmessage = e => {
    const m = e.data; if (m.fonts) { letters(m.fonts).then(lettered, lettered); return; } if (m.load) setTimeout(lettered, 3000);
    if (m.load) work(m); else ready = ready.then(() => work(m));
  };
})();

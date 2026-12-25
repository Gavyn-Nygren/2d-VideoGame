/* Pip & Bo - Painters: the pictures of a hand-drawn level are painted by helpers in the background (Dec 2026).

   A hand-drawn level (js/quill.js) has hundreds of pictures with many thousands of pen and brush strokes. Painted on the
   page, a big one stops the game for a moment, on the graphics chip as well. So a few web workers (js/painter-worker.js)
   load the same scripts, open the same level at the same size and paint there; the page only copies the finished picture
   once. What is painted, and how, does not change: it is the same code.

   How a picture gets here
     1. A store that does not have a picture asks for it: Painters.ask(key, make, args).
          a canvas   here it is, put it in the store (it is handed over once)
          true       a painter has it or will get to it: leave the spot empty for now and ask again next frame
          false      nobody paints it: paint it here, as without painters
     2. The painters look through the whole level once, without painting, and list every picture the level's drawing hooks ask
        for, the nearest to the start first. That list is worked off while the card with the controls is up; what the
        screen is asking for right now always goes first.
     3. Ground (js/terrain.js) and slopes (js/slope.js) are only painted near the picture: they pass `args`, or ask with a
        key that starts with 'L|'.
        What a level needs only in a later round is listed with Painters.aside on (JK.scout): it is known, and waits until asked for.
     4. A level that paints its own skies and land for each of its parts (hook backdrop) asks for the later ones in a hook
        pictures(): it runs once while the list is made. One long adventure in several rooms (def.flowRooms) goes through its
        rooms there, with nextRoom(): each room's pictures are painted while the one before it is played, and what no later
        room shows is let go. (allRooms: true in the mode does the same for rooms that have a card between them, 35-1.)
        A versus level with a course of its own for each round does the same with pictureRoom(), which says 0, 1, 2 ...
   A store must ask with everything the picture depends on in its key. What a painter can't know (a door that has been
   opened, a tile that broke) has a key it does not know, and is painted on the page.

   Without web workers (the game opened straight from a file, tools that step the game by hand) ask() always says false. */
'use strict';

const Painters = {
  SMALL: 6e4, SPARE: 10, spare: 0,
  on: false, broken: false, hands: [], tasks: new Map(), list: [], ready: new Map(), box: [], now: [], soon: [], first: [], next: [], gen: 0, listed: false, wait: 0, nearby: 0, _here: 0, _near: 0, fails: 0, _sig: '', _world: -1, _at: 0, _from: 0, _idle: 0, _next: 0, _turn: 0,
  can: typeof Worker === 'function' && typeof OffscreenCanvas === 'function' && typeof document !== 'undefined' && location.protocol !== 'file:',

  // Is something of what is on the screen still being painted? busy(true): or of what is just outside it. For a loading screen
  // between levels: it only knows while the level is drawn behind that screen.
  busy(wide) { return this.on && (!this.listed || this.wait > 0 || !!wide && this.nearby > 0); },
  // later: true for what is not in the picture yet. size: in pixels of the canvas. What is small (a hero's cap, a goat's leg) is
  // painted here at once, up to SPARE ms a frame, so nobody walks about half painted; for the rest the smaller comes first (-1: before all).
  ask(key, make, args, later, size = 1e9) {
    if (!this.on) return false;
    const cv = this.ready.get(key); if (cv) { this.ready.delete(key); return cv; }
    let t = this.tasks.get(key);
    if (!t) { if (!args && this.listed) return false; this.tasks.set(key, t = { key, args, state: args ? 'new' : 'unknown', near: 0 }); }
    if (t.state === 'no') return false;
    if (t.state === 'done') t.state = 'new';   // (the store has let go of it)
    if (size >= 0 && size < this.SMALL && !later && this.spare > 0 && (t.state === 'new' || t.state === 'unknown')) { t.state = 'done'; return false; }
    if (later) this._near++; else this._here++;   // (also what a painter is at right now)
    t.size = size; if (t.state === 'new') (later ? this.soon : this.now).push(t);
    return true;
  },

  // Quill.opening() calls this at the start of every frame
  tick() {
    const now = performance.now(), want = this.can && !this.broken && !G.manual && Quill.helped();
    if (!want) { this.on = false; if (this.hands.length && now - this._idle > 20000) this.stop(); return; }
    // (the laptop slept, or the page was away: that is not the painters' fault)
    const gap = now - this._idle; if (gap > 1000 && this.hands.length) { this._from += gap; for (const h of this.hands) h.at += gap; }
    this._idle = now; const d = G.level.def, sig = [d.world, d.name, G.lmode && G.lmode.pictures && (d.flowRooms || d.painted || G.lmode.allRooms) ? 0 : d.roomIndex || 0, canvas.width, canvas.height].join('|');   // (one long adventure in several rooms, whose pictures() names those of all of them, is one job)
    if (sig !== this._sig || !this.hands.length) this.begin(d, sig);
    if (!this.listed && now - this._from > 9000 || this.hands.some(h => h.jobs.length && now - h.at > 45000)) { this.fail('no answer'); return; } // (one big picture can take a slow computer 15 seconds during play)
    const room = this.room(); if (this._room !== room) this.past(this._room = room); this.spare = this.SPARE; this.take(); this.give();
  },
  // which part of a level that comes in parts is being played. (A versus level with a course for each round: pictureRoom() in its mode)
  room() { const M = G.lmode; return M && M.pictureRoom ? M.pictureRoom() : G.room || 0; },
  // a new room: pictures that only the rooms before it showed
  past(room) { for (const [k, t] of this.tasks) if (t.last < room && t.state !== 'sent') { this.ready.delete(k); _sprites.delete(k); if (t.state !== 'no') t.state = 'done'; } },
  begin(d, sig) {
    const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 2));
    if (this._world !== d.world) { this.stop(); this._world = d.world; }
    this._sig = sig; this.gen++; this._room = 0; this.tasks.clear(); this.ready.clear(); this.list = []; this._next = 0; this.box = []; this.now = []; this.soon = []; this.first = []; this.next = []; this.listed = false; this.wait = this.nearby = 1; this._from = performance.now(); this.on = true;
    if (!this.hands.length) {
      const kept = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('pipbo:')) kept[k] = localStorage.getItem(k); } } catch (e) { /* storage unavailable */ }
      const load = this.scripts(d.world); try { for (let i = 0; i < n; i++) { const h = { w: new Worker('js/painter-worker.js'), jobs: [], at: 0 }; h.w.onmessage = e => this.hear(h, e.data); h.w.onerror = e => this.fail(e.message); h.w.postMessage({ load, kept, world: d.world }); this.letters().then(fonts => h.w.postMessage({ fonts })); this.hands.push(h); } } catch (e) { this.fail(e.message); return; }
    }
    for (const h of this.hands) { h.jobs = []; h.at = performance.now(); h.w.postMessage({ go: { gen: this.gen, world: d.world, name: d.name, w: canvas.width, h: canvas.height } }); }
  },
  // the page's lettering: a painter has no style sheets, and would write every sign with whatever letters the computer has
  letters() {
    return this._letters || (this._letters = Promise.all([...document.querySelectorAll('link[rel="stylesheet"]')].filter(l => /font/i.test(l.href)).map(l => fetch(l.href).then(r => r.text()).then(css => [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map(m => {
      const get = k => (new RegExp('(?:^|[;\\s])' + k + '\\s*:\\s*([^;]+)').exec(m[1]) || [])[1], url = /url\(["']?([^"')]+)/.exec(get('src') || ''); return url && { family: get('font-family').replace(/["']/g, '').trim(), url: new URL(url[1], l.href).href, weight: get('font-weight') || '400', style: get('font-style') || 'normal', range: get('unicode-range') };
    }).filter(f => f && (!f.range || /U\+00(00|31)/i.test(f.range)))).catch(() => []))).then(a => a.flat()));
  },
  // the game's own scripts, without what only other worlds or the menus need. A world that paints with files of another world
  // names them: WORLDS[6].kits = ['world6/backyard-kit.js'] (in a file of its own; the console says what a painter is missing). (A page whose scripts are
  // joined into few files names the single ones in data-files.)
  scripts(world) {
    const all = []; for (const s of document.scripts) { const src = s.getAttribute('src'); if (s.dataset.files) all.push(...s.dataset.files.split(' ')); else if (src) all.push(src); }
    const mine = world + 1, kits = (WORLDS[world] && WORLDS[world].kits) || [], other = f => { const m = /\/world(\d+)(?:[/.-])/.exec(f); return m && +m[1] !== mine && !kits.some(k => f.endsWith(k)) && !/world11\/games-/.test(f); };   // (the Games kit serves Worlds 9 and 12 too)
    return all.filter(f => !other(f) && !/js\/(cpu\/levels|previews|3d)\//.test(f)).map(f => new URL(f, document.baseURI).href);
  },
  stop() { for (const h of this.hands) h.w.terminate(); this.hands = []; this._sig = ''; this.tasks.clear(); this.ready.clear(); this.box = []; this.list = []; },
  fail(why) { console.warn('Painters: ' + why + '. The page paints this level itself.'); this.stop(); this.on = false; this.broken = ++this.fails > 1; },   // (one more try)

  hear(h, m) {
    if (m.gen !== this.gen) { if (m.cv) m.cv.close(); return; }
    h.at = performance.now();
    if (m.list) {   // (every painter makes the same list; the first one counts)
      if (this.listed) return; this.listed = true;
      for (const name of m.list) { const rest = name[0] === '~', k = rest ? name.slice(1) : name; let t = this.tasks.get(k); if (!t) this.tasks.set(k, t = { key: k, state: 'new' }); if (t.state === 'unknown') t.state = 'new'; if (m.part) [t.part, t.last] = m.part[k]; if (!rest && !k.startsWith('L|')) this.list.push(t); }
      for (const t of this.tasks.values()) if (t.state === 'unknown') t.state = 'no';
      if (G.level && G.level.def.scenesInTurn) this.list = this.list.filter(t => !t.key.startsWith('B|'));   // (a long level that goes from scene to scene: Backdrop.warm() asks for the next one in time, so they don't all lie ready at once)
      return;
    }
    const i = h.jobs.findIndex(t => t.key === m.key); if (i < 0) { if (m.cv) m.cv.close(); return; }
    const t = h.jobs.splice(i, 1)[0]; if (m.cv) this.box.push([t, m]); else { t.state = 'no'; if (m.why) console.warn('Painters: ' + m.key + ': ' + m.why); }
    this.give();
  },
  // copy finished pictures into canvases of the page: a few million pixels a frame
  take() {
    let left = G.mode === 'play' ? 4e6 : 12e6;
    while (this.box.length && left > 0) {
      const [t, m] = this.box.shift(), cv = document.createElement('canvas'); cv.width = m.cv.width; cv.height = m.cv.height; left -= cv.width * cv.height;
      cv.getContext('2d').drawImage(m.cv, 0, 0); m.cv.close(); Object.assign(cv, m.more); this.ready.set(t.key, cv); t.state = 'done';
    }
  },
  // hand out work: what is on the screen first, then by turns what is just outside it and the rest of the level
  give() {
    if (!this.on || !this.listed) return;
    const pick = () => {
      for (; this.first.length;) { const t = this.first.shift(); if (t.state === 'new') return t; }
      for (let k = 0; k < 2; k++) if (this._turn++ & 1) { for (; this.next.length;) { const t = this.next.shift(); if (t.state === 'new') return t; } } else for (; this._next < this.list.length && !(this.list[this._next].part > this.room() + 1);) { const t = this.list[this._next++]; if (t.state === 'new') return t; }
      return null;
    };
    for (let k = 0; k < 2; k++) for (const h of this.hands) if (h.jobs.length <= k) { const t = pick(); if (!t) return; if (!h.jobs.length) h.at = performance.now(); t.state = 'sent'; h.jobs.push(t); h.w.postMessage({ paint: { gen: this.gen, key: t.key, args: t.args } }); }
  },
  // once a frame, after everything has asked: that is what is wanted from now on, the ground first, then small before big
  end() { const n = t => (t.args ? 0 : t.size); this.first = this.now.sort((a, b) => n(a) - n(b)); this.next = this.soon; this.wait = this._here; this.nearby = this._near; this._here = this._near = 0; this.now = []; this.soon = []; this.give(); },
};
KEPT.push(Painters.ready);

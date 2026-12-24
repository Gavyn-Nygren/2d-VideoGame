/* Pip & Bo - Pictures: copying painted pictures onto the screen without waste (Dec 2026).

   Everything heavy in the game is painted once into a picture (a canvas) and copied every frame. Two things made those copies
   cost far more than they had to on a PC that plays at full screen; both are looked after here, with the same picture:

   1. Shrinking. With ctx.imageSmoothingQuality = 'high' the browser makes a whole set of smaller copies of a picture each time it
      is drawn smaller than it is, and throws them away again: 1 to 14 ms for one draw. The setting also lasts until the end of the
      frame, so one piece of ground slowed down everything after it. So on the game's own ctx
        - a picture drawn at half its size or more is copied the plain way. Down to about 0.77 of its size that is the same to the
          pixel on a real graphics chip (measured); from there to half the browser would mix in some of a half-size copy, so ours is
          a touch crisper
        - one drawn smaller than half is taken from a half-size, quarter-size ... copy that is made once and kept with it
      That needs to know that a picture is finished: say so with
        Pictures.still(cv)      cv is painted and stays as it is. Say it again after painting something new on it. (artSprite, Lens,
                                Backdrop, Terra and Crag do it for you.) A picture nobody vouches for is drawn as before.
   2. Letting go. A store that is full must never drop a picture that is on the screen, or it paints it again every frame.
        Pictures.frame          counts the frames drawn; note it when a picture is used, and let go only of old ones
        Pictures.room           how many times its usual size a store may grow on this device
        Pictures.free(cv)       give the memory back at once (only for a picture nobody else can still hold) */
'use strict';

const Pictures = {
  frame: 0, _small: new WeakMap(),
  // how much more than on a small device the stores may keep: a PC with 8 GB or more (1.8 GB of pictures made no difference to
  // the speed of a laptop's built-in graphics; painting them twice did)
  room: (() => { try { const n = navigator, touch = matchMedia('(pointer: coarse)').matches; return (n.deviceMemory || (!touch && n.hardwareConcurrency >= 8 ? 8 : 4)) >= 8 ? 2.5 : 1; } catch (e) { return 1; } })(),
  blank: Object.assign(document.createElement('canvas'), { width: 1, height: 1 }), // (stands in where a store is full: js/loading.js)
  still(cv) { this._small.set(cv, [cv]); return cv; },
  free(cv) { if (cv) cv.width = cv.height = 0; },

  // the copy of a still picture to draw at scale s (below 0.5): 1/2, 1/4 ... of its size. null = nobody said it is finished
  copy(cv, s) {
    const L = this._small.get(cv); if (!L) return null;
    const n = Math.min(6, Math.floor(-Math.log2(s) + 1e-6));
    while (L.length <= n) {
      const p = L[L.length - 1]; if (p.width < 3 || p.height < 3) break;
      const o = document.createElement('canvas'); o.width = p.width >> 1; o.height = p.height >> 1;
      o.getContext('2d').drawImage(p, 0, 0, o.width, o.height); L.push(o);
    }
    return L[Math.min(n, L.length - 1)];
  },

  // look after the shrinking on this ctx (js/ui.js does it for the game's own)
  tend(c) {
    const plain = c.drawImage;
    c.drawImage = function (im, a, b, w, h, x, y, dw, dh) {
      const n = arguments.length, put = pic => n === 9 ? plain.call(this, pic, a, b, w, h, x, y, dw, dh) : n === 5 ? plain.call(this, pic, a, b, w, h) : plain.call(this, pic, a, b);
      if (this.imageSmoothingQuality === 'low' || !this.imageSmoothingEnabled) return put(im);
      const m = this.getTransform(), kx = n === 9 ? dw / w : n === 5 ? w / im.width : 1, ky = n === 9 ? dh / h : n === 5 ? h / im.height : 1;
      const s = Math.min(Math.abs(kx) * Math.hypot(m.a, m.b), Math.abs(ky) * Math.hypot(m.c, m.d));
      if (!(s > 0 && s < 1)) return put(im);
      const q = s < 0.5 ? Pictures.copy(im, s) : im; if (!q) return put(im);
      const was = this.imageSmoothingQuality; this.imageSmoothingQuality = 'low';
      if (q === im) put(im);
      else if (n === 9) { const fx = q.width / im.width, fy = q.height / im.height; plain.call(this, q, a * fx, b * fy, w * fx, h * fy, x, y, dw, dh); }
      else plain.call(this, q, a, b, n === 5 ? w : im.width, n === 5 ? h : im.height);
      this.imageSmoothingQuality = was;
    };
    return c;
  },
};

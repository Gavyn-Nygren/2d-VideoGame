/* Pip & Bo - 25-1 Defend the Heart: the hour of the day over the old farm.
   ZFS.hour(st, dt) turns the clock: 0 late afternoon, 1 sunset, 2 dusk, 3 night, 4 dawn, 5 day, then round again. The first
   evening lasts the whole build time, a break is one quick day, and a wave is a night (a red one for a boss, a stormy one
   now and then). ZFS.look(st) mixes the sky and the light (Lumen) of two of them. ZFS.backdrop lays the country and the yard
   (js/levels/world25/acre-view.js) in that light, with the lamps that burn after dark. */
'use strict';

const ZFS = (() => {
  // sky: from the top down to the horizon. shade: laid over everything painted by day. haze, fog: the air between. stars, lit: 0..1
  const SKY = {
    gold: { sky: ['#6b99bb', '#abc5ca', '#ecdab0', '#e9c184'], haze: '#ecd3a4', fog: 0.24, shade: ['#e09a50', 0.08], stars: 0, lit: 0.1 },
    sunset: { sky: ['#454f80', '#a2697e', '#e08f60', '#efc382'], haze: '#e69a6c', fog: 0.34, shade: ['#7c3a48', 0.24], stars: 0, lit: 0.7 },
    dusk: { sky: ['#1a2348', '#384274', '#6a6286', '#bd8474'], haze: '#4a5482', fog: 0.28, shade: ['#28345f', 0.44], stars: 0.4, lit: 1 },
    night: { sky: ['#0f1a3a', '#1b315a', '#34557f', '#5b7d9d'], haze: '#40658f', fog: 0.26, shade: ['#1a2d56', 0.52], stars: 1, lit: 1 },
    blood: { sky: ['#280f1e', '#581d2b', '#99423d', '#d07c54'], haze: '#7c3438', fog: 0.26, shade: ['#3a1826', 0.48], stars: 0.45, lit: 1 },
    storm: { sky: ['#19262f', '#2e4552', '#4a6672', '#6f888c'], haze: '#435e6a', fog: 0.3, shade: ['#1c2e3c', 0.52], stars: 0, lit: 1 },
    dawn: { sky: ['#5f7da8', '#bf9fac', '#ebc2a2', '#f3deba'], haze: '#ecc4ac', fog: 0.32, shade: ['#94687a', 0.14], stars: 0, lit: 0.2 },
    day: { sky: ['#5a90b8', '#98bfd0', '#d6e0d6', '#f0e4c2'], haze: '#d3dfdc', fog: 0.22, shade: ['#f0dcb0', 0.03], stars: 0, lit: 0 },
  };
  const LIGHT = {
    gold: { day: 1, dayCol: '#fff0d6', sun: [752, 190], sunCol: '#ffdc98', rays: 0.32, haze: 0.04, hazeCol: '#ffdca8', shadowTint: '#4a2f50', vignette: 0.22, soft: 0.12, bloom: 0.28, deep: 0.3 },
    sunset: { day: 0.94, dayCol: '#ffd6ba', sun: [796, 312], sunCol: '#ff9e55', rays: 0.4, haze: 0.05, hazeCol: '#ff9f6a', shadowTint: '#4a1f48', vignette: 0.28, soft: 0.12, bloom: 0.32, deep: 0.3 },
    dusk: { day: 0.84, dayCol: '#bcc4f0', sun: [700, 420], sunCol: '#ff9a80', rays: 0.05, haze: 0.04, hazeCol: '#43508c', shadowTint: '#121a44', vignette: 0.32, soft: 0.12, bloom: 0.36, deep: 0.3 },
    night: { day: 0.87, dayCol: '#b4c8f8', sun: [232, 96], sunCol: '#cfe0ff', rays: 0.1, haze: 0.03, hazeCol: '#29508c', shadowTint: '#0c1840', vignette: 0.34, soft: 0.12, bloom: 0.38, deep: 0.28 },
    blood: { day: 0.9, dayCol: '#f4b4ac', sun: [236, 112], sunCol: '#ff9a7a', rays: 0.14, haze: 0.03, hazeCol: '#7c2c36', shadowTint: '#2a0a24', vignette: 0.36, soft: 0.12, bloom: 0.38, deep: 0.28 },
    storm: { day: 0.88, dayCol: '#a8c4d8', sun: [480, -60], sunCol: '#a8c4d8', rays: 0.02, haze: 0.04, hazeCol: '#3a5868', shadowTint: '#0c1a2c', vignette: 0.36, soft: 0.12, bloom: 0.36, deep: 0.28 },
    dawn: { day: 0.98, dayCol: '#ffe4d8', sun: [168, 318], sunCol: '#ffd2a8', rays: 0.36, haze: 0.05, hazeCol: '#ffcbb2', shadowTint: '#3a2a5c', vignette: 0.22, soft: 0.12, bloom: 0.28, deep: 0.3 },
    day: { day: 1, dayCol: '#fffaf0', sun: [300, 92], sunCol: '#fff0c8', rays: 0.24, haze: 0.03, hazeCol: '#d8ecf0', shadowTint: '#33406a', vignette: 0.18, soft: 0.12, bloom: 0.24, deep: 0.3 },
  };
  const nameAt = i => { const k = ((i % 6) + 6) % 6; return k === 3 ? zfWaveSpec(Math.floor(i / 6) + 1).sky : ['gold', 'sunset', 'dusk', '', 'dawn', 'day'][k]; };
  const curve = (pts, u) => { for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + (y - x) * (u - a) / (b - a); } return pts[pts.length - 1][1]; };
  // where the clock should stand now
  function want(st) {
    const n = st.wave;
    if (st.phase === 'over') return 3 + 6 * (st.stats.waves) + (st.burstDone ? clamp((st.overT - 1.7) / 2.6, 0, 1) * 1.3 : 0);
    if (st.phase === 'wave') return 3 + 6 * (n - 1);
    if (n === 1) return curve([[0, 0], [0.25, 0.1], [0.62, 1], [0.86, 2], [1, 2.9]], 1 - st.buildT / ZF.grace);
    return 6 * (n - 2) + 3 + curve([[0, 0], [0.1, 1], [0.24, 1.7], [0.5, 2.9], [0.72, 4], [0.88, 5], [1, 5.9]], 1 - st.buildT / ZF.breakT);
  }
  function hour(st, dt) { const w = want(st); if (st.hour === undefined) st.hour = w; const d = w - st.hour; st.hour += clamp(d, -dt * 0.2, dt * Math.max(0.9, d * 1.4)); return st.hour; }
  const mix = (a, b, t) => ({ sky: a.sky.map((c, i) => tMix(c, b.sky[i], t)), haze: tMix(a.haze, b.haze, t), fog: a.fog + (b.fog - a.fog) * t, shade: [tMix(a.shade[0], b.shade[0], t), a.shade[1] + (b.shade[1] - a.shade[1]) * t], stars: a.stars + (b.stars - a.stars) * t, lit: a.lit + (b.lit - a.lit) * t });
  const cache = { key: '', K: null };
  // the look of this moment. gy: where the farm's ground line lies on the screen
  function look(st) {
    const h = st.hour || 0, i = Math.floor(h), u = Math.round((h - i) * 48) / 48, s = u * u * (3 - 2 * u), a = nameAt(i), b = nameAt(i + 1), key = a + b + u;
    if (cache.key !== key) {
      cache.key = key; const K = cache.K = a === b ? Object.assign({}, SKY[a]) : mix(SKY[a], SKY[b], s); K.key = key; K.red = nameAt(Math.floor(h / 6) * 6 + 3) === 'blood'; K.storm = (a === 'storm' ? 1 - s : 0) + (b === 'storm' ? s : 0);
      const o = {}, A = LIGHT[a], B = LIGHT[b]; for (const n in A) o[n] = typeof A[n] === 'number' ? A[n] + (B[n] - A[n]) * s : Array.isArray(A[n]) ? A[n].map((v, j) => v + (B[n][j] - v) * s) : tMix(A[n], B[n], s); cache.L = Object.assign({ mist: 0.02 }, o);
    }
    if (cache.for !== st || cache.lit !== key) { cache.for = st; cache.lit = key; Lumen.look(cache.L); } cache.K.gy = Cam.sy(420); return cache.K;
  }
  // 0 by day .. 1 at night: how much the lanterns matter
  const dark = st => { const h = ((st.hour || 0) % 6 + 6) % 6; return h < 0.6 ? 0.1 : h < 2 ? 0.1 + 0.9 * (h - 0.6) / 1.4 : h < 3.35 ? 1 : h < 4 ? 1 - (h - 3.35) / 0.65 * 0.95 : 0.05; };
  const stormy = st => nameAt(3 + 6 * (st.wave - 1)) === 'storm' && (st.phase === 'wave');

  // what burns in the yard after dark: [x, y, reach of its light, colour, strength, size of its glow]
  const LAMPS = [[720, 350, 230, '#ffb866', 0.75, 78], [720, 236, 130, '#ffc478', 0.5, 40], [46, 338, 120, '#9affc0', 0.35, 34], [345, 408, 110, '#ffb45a', 0.4, 26], [1326, 338, 190, '#ffe2a8', 0.55, 24]];
  function backdrop(st) {
    const K = look(st), D = dark(st), t = reduceMotion ? 0 : G.clock; AV.sky(st, K); if (st.phase === 'wave') Quill.bare(() => ZFD.bolt(st)); if (K.gy > -20) AV.land(st, K);
    if (st.phase === 'wave' && G.clock - (st.boltAt || -9) < 0.12) { ctx.fillStyle = 'rgba(210,230,255,0.35)'; ctx.fillRect(-20, -20, W + 40, H + 40); }
    if (K.gy < -20) return true; AV.yard(st, K, stormy(st) ? 2.6 : 0.5);
    if (D > 0.12) { ctx.save(); Cam.apply(); ctx.globalCompositeOperation = 'lighter'; const f = 0.9 + 0.1 * Math.sin(t * 7) * Math.sin(t * 2.3); for (const [x, y, , col, k, r] of LAMPS) { ctx.globalAlpha = k * D * f; ctx.drawImage(AV.glow(col), x - r, y - r, r * 2, r * 2); }
      // the truck's one good headlight, with a loose wire
      ctx.globalAlpha = Math.sin(t * 1.1) > -0.93 ? D * 0.5 : D * 0.1; const b = ctx.createLinearGradient(1326, 0, 1130, 0); b.addColorStop(0, 'rgba(255,232,176,0.7)'); b.addColorStop(1, 'rgba(255,232,176,0)'); ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(1326, 332); ctx.lineTo(1130, 318); ctx.lineTo(1130, 412); ctx.lineTo(1326, 344); ctx.fill(); ctx.restore(); }
    return true;
  }
  function lights(st) { const D = dark(st), t = G.clock; if (D < 0.12) return; for (const [i, [x, y, r, col, k]] of LAMPS.entries()) if (Cam.see(x, y, r)) Lumen.lamp(x, y, r, col, k * D * (0.93 + 0.07 * Math.sin(t * 6 + i * 2))); }
  const groundY = x => ZF.surf[clamp(Math.floor(x / T), 0, ZF.cols - 1)] * T;
  return { hour, look, dark, stormy, backdrop, lights, groundY, FALL: AV.FALL, SKY, LIGHT, nameAt };
})();

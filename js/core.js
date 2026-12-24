/* Pip & Bo - Shared constants, colors and small helpers used everywhere. */
'use strict';


/* ---------- constants ---------- */
const T = 30, COLS = 32, ROWS = 18, W = COLS * T, H = ROWS * T;
const DT = 1 / 120;
const PW = 22, PH = 26;
const PHYS = {
  g: 2000, jumpV: 660, ropeJumpV: 600, maxRun: 220,
  accG: 2400, accA: 1600, fricG: 2600, fricA: 500,
  maxFall: 900, coyote: 0.08, buffer: 0.12, cut: 0.45,
};
const C = {
  pip: '#ff6b4a', pipDark: '#b8402a', bo: '#5b95ff', boDark: '#2f5fc4',
  gold: '#ffc53d', goldDark: '#b9850f', ink: '#1c1a36', paper: '#f6efdf',
  stone: '#414c7e', stoneLight: '#4f5b92', stoneEdge: '#2f3762', grass: '#8fe3b0', grassDark: '#55ad80',
  spike: '#2a2f4f', spikeHi: '#e9e4f5', plank: '#c98b5a', plankDark: '#8a5833',
  skyTop: '#bfe3f0', skyBot: '#f6ecd0', hillFar: '#acd8cf', hillNear: '#8fc5b6',
  rope: '#f1d7a6', ropeDark: '#6b4630', doorIn: '#2b2850', glow: '#ffd77a',
  sun: 'rgba(255, 238, 176, 0.95)', sunGlow: 'rgba(255, 238, 176, 0.35)',
};
const LETTER_COL = { a: '#ffc53d', b: '#ff8fc7', c: '#b28dff', d: '#6fd8c4', e: '#ff9a4d', f: '#8fd957', g: '#6fb4ff', h: '#ffc53d', i: '#ff8fc7', j: '#6fd8c4' };
const NAMES = ['Pip', 'Bo'];
const PCOL = [C.pip, C.bo], PDARK = [C.pipDark, C.boDark];
const BASE_C = { ...C };
// a level (or room) can override its world's colours with def.theme = { skyTop: ..., grass: ... } (same keys as WORLDS[].theme)
// THEME_W: the world whose colours are showing now (js/scenery.js picks the backdrop's scenery by it)
let THEME_W = 0;
function applyTheme(w, extra) { THEME_W = WORLDS[w] ? w : 0; for (const k in C) if (!(k in BASE_C)) delete C[k]; Object.assign(C, BASE_C, (WORLDS[w] || WORLDS[0]).theme, extra || {}); }
const reduceMotion = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();

/* ---------- small helpers ---------- */
const approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const overlap = (a, b) => a.x < b.x + b.w - 0.001 && a.x + a.w > b.x + 0.001 && a.y < b.y + b.h - 0.001 && a.y + a.h > b.y + 0.001;
const rectHit = (p, x, y, w, h) => p.x < x + w && p.x + p.w > x && p.y < y + h && p.y + p.h > y;
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return (h ^ (h >>> 16)) >>> 0; };
const fmtTime = s => { const t = Math.round(s * 10) / 10, m = Math.floor(t / 60), r = (t - m * 60).toFixed(1); return m + ':' + (+r < 10 ? '0' : '') + r; };
// The kits keep what they have painted, so it is painted once. KEPT lists those stores (a Map of pictures, or a function
// that empties one): all are emptied when another level opens, or an evening of thirty levels would hold the pictures of
// every one of them and the browser would run out of memory. A new kit with a store of its own adds it: KEPT.push(map).
const KEPT = [];
let _keptFor = -1;
const emptyPictures = () => { for (const k of KEPT) if (typeof k === 'function') k(); else k.clear(); };
function forgetPictures(level) { if (level === _keptFor) return; _keptFor = level; emptyPictures(); }
// When the graphics chip restarts (the PC wakes up, a new driver, a crash in another program), the browser hands every
// canvas back empty, also the ones kits painted once and keep. Then all of KEPT is emptied in the middle of whatever is
// on, and everything paints itself again. So a store that is not in KEPT stays blank until the page is reloaded:
// `node tools/lumen/lost.js` finds those. LOST holds what else has to start over (js/lumen.js, the menus).
// (A 3D level builds its whole scene again: js/3d/kit.js.)
const LOST = [];
// a store ({}, [] or a Map) of pictures that stays across levels, emptied only after a restart: const pics = wipeable({});
const wipeable = store => { LOST.push(() => { if (store.clear) store.clear(); else for (const k in store) delete store[k]; if (Array.isArray(store)) store.length = 0; }); return store; };
let lostN = 0; // how many restarts so far: part of the key of a picture kept in a level's own state
function repaintPictures() { lostN++; emptyPictures(); for (const f of LOST) f(); }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

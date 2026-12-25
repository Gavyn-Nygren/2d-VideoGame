// Any of the people tests (tools/w1 to w20), played as on a computer where no painters work in the background (the game opened
// from a file, or painters that gave up): the page paints ahead by itself in the middle of play (Quill.ahead). The tests step the
// game by hand (G.manual), and then the page never does that, so none of them noticed that the race of 14-4 started over for ever.
//   node -r ./tools/speed/no-painters.js tools/w14/people.js 14-4 --who=bo      (needs playwright: NODE_PATH=$(npm root -g))
'use strict';
const { chromium } = require('playwright');

// runs in the page before its own scripts
const patch = () => {
  const t = setInterval(() => {
    try { if (!Quill.ahead || !Painters.fail || !window.__pipbo) return; } catch (e) { return; }
    clearInterval(t); if (Quill._alone) return; Quill._alone = true; Painters.broken = true; const ahead = Quill.ahead;
    // (at every picture instead of every eighth: the tests draw seldom)
    Quill.ahead = function () { const m = G.manual; G.manual = false; this.opens = false; this._n = 7; window.__ahead = (window.__ahead || 0) + 1; try { return ahead.call(this); } finally { G.manual = m; } };
  }, 1);
};
const launch = chromium.launch.bind(chromium);
chromium.launch = async o => {
  const b = await launch(o);
  for (const k of ['newContext', 'newPage']) { const make = b[k].bind(b); b[k] = async q => { const p = await make(q); await p.addInitScript(patch); return p; }; }
  return b;
};

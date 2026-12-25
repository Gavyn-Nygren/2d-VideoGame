#!/usr/bin/env node
// Did a clean-up take away something that another level still uses? Worlds borrow each other's helpers now and then (4-1 King
// of the Hill paints its arches with bhArch from World 3), and a missing one only shows when that level is drawn.
// Lists every global name that the old copy of the game has and the new one hasn't, if anything in the new one still says it.
// Usage: node tools/gone-check.js <old copy, such as a worktree of main> [new copy: this one]     exit code 1 when there are any
'use strict';
const fs = require('fs'), path = require('path'), [old, now = path.join(__dirname, '..')] = process.argv.slice(2);
if (!old) { console.log('Usage: node tools/gone-check.js <old copy> [new copy]'); process.exit(2); }
const files = (d, o = []) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) files(p, o); else if (p.endsWith('.js')) o.push(p); } return o; };
const names = root => { // whatever starts at the left edge: functions, classes, and what a const or let line declares
  const m = new Map(); for (const f of files(path.join(root, 'js'))) for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    let r = /^(?:async )?function\*? ?([\w$]+)/.exec(l) || /^class ([\w$]+)/.exec(l); if (r) m.set(r[1], f);
    r = /^(?:const|let|var) (.*)/.exec(l); if (!r) continue; const first = /^([\w$]+)/.exec(r[1]); if (first) m.set(first[1], f); for (const q of r[1].matchAll(/, ([A-Za-z_$][\w$]*) = /g)) if (q[1].length > 2) m.set(q[1], f);
  } return m;
};
const a = names(old), b = names(now), gone = [...a.keys()].filter(n => !b.has(n)), text = files(path.join(now, 'js')).map(f => [path.relative(now, f), fs.readFileSync(f, 'utf8')]); let bad = 0;
for (const n of gone) {
  const re = new RegExp('(?<![\\w$.\'"])' + n.replace(/\$/g, '\\$') + '(?![\\w$])'), hits = text.filter(([, s]) => re.test(s)).map(([f]) => f);
  if (hits.length) { bad++; console.log(`${n} (it was in ${path.relative(old, a.get(n))}) is still used in ${hits.slice(0, 6).join(', ')}`); }
}
console.log(`${gone.length} names are gone, ${bad} of them still used`); process.exit(bad ? 1 : 0);

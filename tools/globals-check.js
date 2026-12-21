#!/usr/bin/env node
// Every script of the game shares one global scope, so two files that both say `const TP = ...` at the top break the
// second one outright (and `function x` twice silently replaces the first). This lists every name that is declared at
// the top level of more than one file. Run it after adding a file or merging branches. No browser needed.
//
//   node tools/globals-check.js [folder of the game]
'use strict';
const fs = require('fs'), path = require('path');
const game = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const listed = [...fs.readFileSync(path.join(game, 'index.html'), 'utf8').matchAll(/<script src="(js\/[^"]+)"/g)].map(m => m[1]);
const files = [...new Set(listed)];
// (files the 3D kit loads on demand share the scope too: they are named in K3D.files)
for (const f of [...files, 'js/3d/k3d.js']) {
  if (!fs.existsSync(path.join(game, f))) { console.log('missing file: ' + f); process.exitCode = 1; continue; }
  for (const m of fs.readFileSync(path.join(game, f), 'utf8').matchAll(/'(js\/[\w/.-]+\.js)'/g)) if (!files.includes(m[1]) && fs.existsSync(path.join(game, m[1])) && !m[1].includes('/vendor/')) files.push(m[1]);
}
const names = new Map(), add = (n, f, line, kind) => { if (!names.has(n)) names.set(n, []); names.get(n).push({ f, line, kind }); };
for (const f of files) {
  const src = fs.readFileSync(path.join(game, f), 'utf8').split('\n');
  // (a file, or a part of one, inside its own { ... } or (() => { ... })() keeps its names to itself)
  let block = '';
  src.forEach((s, i) => {
    let m;
    if (!block && /^\{\s*(\/\/.*)?$/.test(s)) block = '}'; else if (!block && /^\((function|\()/.test(s)) block = '})';
    else if (block && (block === '}' ? /^\}/ : /^\}\)/).test(s)) block = '';
    if (block) return;
    if ((m = /^(?:async )?function\*? +([\w$]+)/.exec(s))) add(m[1], f, i + 1, 'function');
    else if ((m = /^class +([\w$]+)/.exec(s))) add(m[1], f, i + 1, 'class');
    else if ((m = /^(const|let|var) +(.*)$/.exec(s))) {
      const kind = m[1], rest = m[2];
      if (/^[{[]/.test(rest)) { const inner = rest.slice(1, rest.search(/[}\]]/)); for (const p of inner.split(',')) { const n = p.split(':').pop().split('=')[0].trim(); if (n) add(n, f, i + 1, kind); } }
      else {
        // names at depth 0 of `a = 1, b = [2, 3], c`: walk the line, skipping brackets and strings (one line only)
        let depth = 0, q = '', want = true, cur = '';
        for (let k = 0; k < rest.length; k++) {
          const ch = rest[k];
          if (q) { if (ch === '\\') k++; else if (ch === q) q = ''; continue; }
          if (ch === '/' && rest[k + 1] === '/') break;
          if (ch === "'" || ch === '"' || ch === '`') { q = ch; continue; }
          if ('([{'.includes(ch)) depth++; else if (')]}'.includes(ch)) depth--;
          if (depth) continue;
          if (want && /[\w$]/.test(ch)) cur += ch;
          else if (want && cur) { add(cur, f, i + 1, kind); cur = ''; want = false; }
          if (ch === ',') { want = true; cur = ''; } else if (ch === ';') break;
        }
        if (want && cur) add(cur, f, i + 1, kind);
      }
    }
  });
}
let bad = 0;
for (const [n, at] of names) if (new Set(at.map(a => a.f)).size > 1) { bad++; console.log(n + ': ' + at.map(a => a.kind + ' in ' + a.f + ':' + a.line).join(', ')); }
console.log(bad ? bad + ' names declared in more than one file' : files.length + ' files, ' + names.size + ' global names, none declared twice');
if (bad) process.exitCode = 1;

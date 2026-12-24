#!/usr/bin/env node
// Copies the game (index.html, css/, js/) into desktop/game/, ready to go inside the Windows program.
// The one change it makes: the page's Google Fonts link becomes font files that travel with the game, so every word
// looks right without internet. desktop/game/ is generated (and ignored by git): edit the game itself, never this copy.
//
// Usage (after `npm ci` in desktop/):  node desktop/collect-game.js
'use strict';
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = path.join(__dirname, 'game');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
for (const dir of ['css', 'js']) fs.cpSync(path.join(root, dir), path.join(out, dir), { recursive: true });

// every family and weight the page asks Google for, e.g. 'Comic Neue' [700, '700-italic']
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const LINK = /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2\?([^"]+)">\n?/;
const link = page.match(LINK);
if (!link) throw new Error('index.html has no Google Fonts link any more: update desktop/collect-game.js');
const asked = [...new URLSearchParams(link[1].replace(/&amp;/g, '&')).getAll('family')].map(f => {
  const [name, spec] = f.split(':');
  if (!spec) return [name, ['400']];
  const italic = spec.startsWith('ital,'), list = spec.slice(spec.indexOf('@') + 1).split(';');
  return [name, list.map(v => { const [a, b] = v.split(','); return italic ? b + (a === '1' ? '-italic' : '') : a; })];
});
let css = '/* Made by desktop/collect-game.js: the fonts index.html asks for, from the @fontsource packages. */\n';
for (const [name, faces] of asked) {
  const pack = path.join(__dirname, 'node_modules', '@fontsource', name.toLowerCase().replace(/ /g, '-'));
  if (!fs.existsSync(pack)) throw new Error('add @fontsource/' + path.basename(pack) + ' to desktop/package.json: index.html uses the font ' + name);
  for (const face of faces) css += fs.readFileSync(path.join(pack, face + '.css'), 'utf8').replace(/src:[^;]*;/g, src => {
    const file = src.match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1];
    fs.copyFileSync(path.join(pack, 'files', file), path.join(out, 'fonts', file));
    return `src: url(${file}) format('woff2');`;
  }) + '\n';
  fs.copyFileSync(path.join(pack, 'LICENSE'), path.join(out, 'fonts', path.basename(pack) + '-LICENSE.txt'));
}
fs.writeFileSync(path.join(out, 'fonts', 'fonts.css'), css);

const html = page.replace(/<link rel="preconnect"[^>]*>\n?/g, '').replace(LINK, '<link rel="stylesheet" href="fonts/fonts.css">\n');
const web = html.match(/<(?:link|script)\b[^>]*https?:[^>]*>/);
if (web) throw new Error('this would need internet in the Windows program: ' + web[0]);
fs.writeFileSync(path.join(out, 'index.html'), '<!doctype html>\n' + html); // (index.html is only a page body, see .github/workflows/pages.yml)
console.log('Collected the game into ' + path.relative(process.cwd(), out) + ' (' + asked.length + ' fonts)');

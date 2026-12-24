/* The Windows program checking itself: "Pip and Bo.exe" --selftest=<folder> [--levels=1-1,5-2] [--secs=5]
   Opens the title and plays some levels with the computer at both seats, saves a picture of each and a report.json
   (which graphics chip, frames a second, errors) in the folder, then quits. The build runs it on the installed program;
   run it on a real PC to see how fast the game is there. Exit code 1 when something went wrong. */
'use strict';
const { app } = require('electron');
const fs = require('fs'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = async (win, dir) => {
  const arg = (k, d) => app.commandLine.getSwitchValue(k) || d;
  const codes = arg('levels', '1-1,5-2,42-1').split(','), secs = +arg('secs', 5);
  const report = { app: app.getVersion(), chrome: process.versions.chrome, levels: {}, errors: [] };
  const wc = win.webContents, js = code => wc.executeJavaScript(code, true);
  const finish = () => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'report.json'), JSON.stringify(report, null, 2)); app.exit(report.errors.length ? 1 : 0); };
  const late = setTimeout(() => { report.errors.push('took too long'); finish(); }, 60000 + codes.length * (secs + 60) * 1000);
  // (a picture for each step; a machine with no screen may not give one, which is not the game's fault)
  const shot = async name => { try { const img = await wc.capturePage(); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, name + '.png'), img.toPNG()); } catch (e) { report.noPictures = String(e); } };
  const speed = () => js(`new Promise(done => { const gaps = []; let last = performance.now(), end = last + ${secs * 1000}; const tick = () => { const t = performance.now(); gaps.push(t - last); last = t;
    if (t < end) return requestAnimationFrame(tick); gaps.sort((a, b) => a - b); done({ fps: Math.round(gaps.length / ${secs} * 10) / 10, slowest: Math.round(gaps[gaps.length - 1]) }); }; requestAnimationFrame(tick); })`);
  wc.on('console-message', e => { if (e.level === 'error') report.errors.push(e.message); });
  wc.session.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (d, go) => { report.errors.push('asked the internet for ' + d.url); go({ cancel: true }); });
  try {
    const t0 = Date.now();
    await new Promise(r => wc.once('did-finish-load', r));
    await js('new Promise(r => { const t = setInterval(() => { if (window.__pipbo && !document.getElementById("boot")) { clearInterval(t); r(); } }, 50); })');
    report.loadSeconds = (Date.now() - t0) / 1000;
    await js('window.addEventListener("error", e => console.error("page error: " + e.message)); 0');
    await sleep(2500);
    report.features = app.getGPUFeatureStatus();
    try {
      const info = await app.getGPUInfo('complete');
      report.graphics = info.gpuDevice.map(d => ({ active: d.active, vendor: d.vendorId, device: d.deviceId, name: d.deviceString }));
      report.renderer = info.auxAttributes && info.auxAttributes.glRenderer;
    } catch (e) { report.graphics = String(e); } // (no graphics chip at all)
    report.fonts = await js('document.fonts.ready.then(() => [...document.fonts].filter(f => f.status === "loaded").map(f => f.family + " " + f.weight))');
    report.screen = await js('({ canvas: [ctx.canvas.width, ctx.canvas.height], fullScreen: !!document.fullscreenElement, gamepads: typeof navigator.getGamepads, sound: typeof AudioContext, quit: !!overlay.querySelector("[data-act=quit]") })');
    if (!report.screen.quit) report.errors.push('no Quit button on the title');
    if (!report.fonts.length) report.errors.push('no fonts loaded');
    report.levels.title = await speed(); await shot('title');
    for (const code of codes) {
      const found = await js(`(() => { const P = window.__pipbo, i = P.LEVELS.findIndex((l, k) => P.levelCode(k) === '${code}'); if (i < 0) return false; hideOverlay(); G.cpuOn = [true, true]; P.loadLevel(i); G.introT = 0; return true; })()`);
      if (!found) { report.errors.push('no level ' + code); continue; }
      await js('new Promise(r => { const e = Date.now() + 40000, t = setInterval(() => { if (G.mode === "play" || Date.now() > e) { clearInterval(t); r(); } }, 50); })');
      await sleep(2500);
      const r = report.levels[code] = await speed();
      Object.assign(r, await js('({ mode: G.mode, seconds: Math.round(G.time * 100) / 100 })')); await shot(code);
      if (r.mode !== 'play' || !(r.seconds > 0)) report.errors.push(code + ' did not play');
    }
  } catch (e) { report.errors.push(String(e && e.stack || e)); }
  clearTimeout(late); finish();
};

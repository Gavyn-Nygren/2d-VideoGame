/* Pip & Bo for Windows: opens the game in its own full-screen window. The game itself is the same one as on the web;
   desktop/collect-game.js puts a copy of it in game/, next to this file. */
'use strict';
const { app, BrowserWindow, Menu, ipcMain, powerSaveBlocker, protocol, session } = require('electron');
const fs = require('fs'), path = require('path');

const GAME = path.join(__dirname, 'game');
const HOME = 'pipbo://game/'; // never change this address: Windows keeps the medals and best times under it
const selftest = app.commandLine.getSwitchValue('selftest'); // a folder: play some levels, save pictures and speeds there, quit

/* ---------- graphics ---------- */
// a laptop with two graphics chips gives a browser the slow one; a game wants the fast one
app.commandLine.appendSwitch('force_high_performance_gpu');
// use the graphics chip even where Chromium plays it safe with an older one (the 3D levels need it)
app.commandLine.appendSwitch('ignore-gpu-blocklist');
// after the graphics chip restarts a few times (sleep, a driver update) Chromium stops using it and draws everything on
// the processor, which is far too slow for this game: keep using it
app.commandLine.appendSwitch('disable-gpu-process-crash-limit');
app.disableDomainBlockingFor3DAPIs();
// the title music may start by itself
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

/* ---------- the game's files ---------- */
// (codeCache: Chromium keeps the compiled scripts, so the next start is quicker)
protocol.registerSchemesAsPrivileged([{ scheme: 'pipbo', privileges: { standard: true, secure: true, supportFetchAPI: true, codeCache: true } }]);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary' };
async function serve(request) {
  const file = path.join(GAME, decodeURIComponent(new URL(request.url).pathname).replace(/\/$/, '/index.html'));
  if (!file.startsWith(GAME + path.sep)) return new Response('', { status: 403 });
  try { return new Response(await fs.promises.readFile(file), { headers: { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' } }); }
  catch (e) { return new Response('', { status: 404 }); }
}

/* ---------- the window ---------- */
let win = null;
// (what F11 and the game's own Full screen button do. The game starts in full screen unless it was last closed in a window)
const PREFS = path.join(app.getPath('userData'), 'window.json');
const wantsFull = () => { try { return JSON.parse(fs.readFileSync(PREFS, 'utf8')).full !== false; } catch (e) { return true; } };
const page = code => win.webContents.executeJavaScript(code, true).catch(() => {}); // (true: counts as a click, which full screen needs)

function open() {
  win = new BrowserWindow({
    width: 1280, height: 760, minWidth: 640, minHeight: 400, show: false, backgroundColor: '#17181c', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
  });
  const full = wantsFull();
  win.once('ready-to-show', () => { win.maximize(); if (full) page('document.documentElement.requestFullscreen()'); });
  win.webContents.on('enter-html-full-screen', () => page("navigator.keyboard.lock(['Escape'])")); // Esc pauses the game instead of leaving full screen
  win.webContents.on('before-input-event', (e, key) => {
    if (key.type !== 'keyDown' || key.isAutoRepeat || key.key !== 'F11') return;
    e.preventDefault(); page('setFullscreen(!document.fullscreenElement)');
  });
  win.on('close', () => { if (!selftest) try { fs.writeFileSync(PREFS, JSON.stringify({ full: win.isFullScreen() })); } catch (e) { /* it opens in full screen next time */ } });
  // nothing in the game leads anywhere else
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(HOME)) e.preventDefault(); });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.loadURL(HOME);
  if (selftest) require('./selftest.js')(win, selftest);
}

if (!selftest && !app.requestSingleInstanceLock()) app.quit(); // (opened twice: the first window comes to the front)
else {
  Menu.setApplicationMenu(null);
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  ipcMain.on('quit', () => app.quit());
  app.whenReady().then(() => {
    protocol.handle('pipbo', serve);
    session.defaultSession.setSpellCheckerEnabled(false); // (it would fetch a dictionary from the internet)
    powerSaveBlocker.start('prevent-display-sleep'); // playing with controllers doesn't count as using the PC, so the screen would go dark
    open();
  });
}

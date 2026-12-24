/* What the game can ask the Windows program for. The game checks for window.pipboApp (it isn't there on the web). */
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('pipboApp', { quit: () => ipcRenderer.send('quit') });

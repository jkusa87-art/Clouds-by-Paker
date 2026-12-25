'use strict';
const { contextBridge, ipcRenderer, webUtils } = require('electron');
contextBridge.exposeInMainWorld('app', {
  call: (cmd, ...a) => ipcRenderer.invoke('ui', cmd, ...a),
  on: (f) => ipcRenderer.on('ui', (e, name, data) => f(name, data)),
  paths: (files) => [...files].map((f) => webUtils.getPathForFile(f)).filter(Boolean),
});
contextBridge.exposeInMainWorld('paker', { openUrl: (u) => { ipcRenderer.invoke('ui', 'link', String(u)); } });
contextBridge.exposeInMainWorld('pakerFolder', (a) => ipcRenderer.invoke('paker-folder', a));

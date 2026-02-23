// electron/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getVersion:     () => ipcRenderer.invoke('app-version'),
  showOpenDialog: (opts) => ipcRenderer.invoke('show-open-dialog', opts),
  platform: process.platform,
});

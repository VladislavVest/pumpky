const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pumpkyAPI', {
  quitApp: () => ipcRenderer.send('quit-app'),
  onUpdateStatus: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('pumpky-update-status', listener);
    return () => ipcRenderer.removeListener('pumpky-update-status', listener);
  },
  installUpdateNow: () => ipcRenderer.send('install-update-now'),
  checkForUpdates: () => ipcRenderer.invoke('pumpky:check-for-updates'),
  openSupportPage: () => ipcRenderer.send('pumpky:open-support-page')
});
const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');

let isInstallingUpdate = false;

function createWindow() {
  const win = new BrowserWindow({
    width: 1160,
    height: 740,
    resizable: false,
    maximizable: false,
    backgroundColor: '#0b0e17',
    show: false,
    autoHideMenuBar: true,
    title: 'Pumpky - Task Tracker',
    icon: path.join(__dirname, 'Sourses', 'img', 'halloween.png'),
    webPreferences: {
      nodeIntegration: false,
      backgroundThrottling: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));

  win.once('ready-to-show', () => {
    win.show();
  });

  return win;
}

function sendUpdateStatus(mainWindow, payload) {
  if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
    mainWindow.webContents.send('pumpky-update-status', payload);
  }
}

function setupAutoUpdater(mainWindow) {
  if (!app.isPackaged) {
    return;
  }

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available', (info) => {
    sendUpdateStatus(mainWindow, {
      state: 'available',
      version: info && info.version ? info.version : '',
      percent: 0
    });
  });

  autoUpdater.on('download-progress', (progress) => {
    const pct = progress && typeof progress.percent === 'number'
      ? Math.min(100, Math.max(0, Math.round(progress.percent)))
      : 0;
    sendUpdateStatus(mainWindow, {
      state: 'downloading',
      percent: pct
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    sendUpdateStatus(mainWindow, {
      state: 'downloaded',
      version: info && info.version ? info.version : '',
      percent: 100
    });
  });

  autoUpdater.on('error', (err) => {
    console.error('Ошибка автообновления:', err == null ? 'unknown' : err.message);
    sendUpdateStatus(mainWindow, {
      state: 'error',
      message: err == null ? 'unknown' : err.message
    });
  });

  autoUpdater.checkForUpdates();
}

ipcMain.on('install-update-now', () => {
  isInstallingUpdate = true;
  setImmediate(() => {
    app.removeAllListeners('window-all-closed');
    autoUpdater.quitAndInstall(false, true);
  });
});

ipcMain.on('quit-app', () => {
  app.quit();
});

app.whenReady().then(() => {
  const mainWindow = createWindow();
  setupAutoUpdater(mainWindow);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      const w = createWindow();
      setupAutoUpdater(w);
    }
  });
});

app.on('window-all-closed', () => {
  if (isInstallingUpdate) return;
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('pumpky:check-for-updates', async () => {
  try {
    const result = await autoUpdater.checkForUpdates();
    return { ok: true, updateInfo: result && result.updateInfo ? result.updateInfo : null };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : String(err) };
  }
});
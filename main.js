const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const fs = require('fs');

let isInstallingUpdate = false;
let updaterLogPath = null;

function writeUpdaterLog(level, msg) {
  try {
    if (!updaterLogPath) {
      updaterLogPath = path.join(app.getPath('userData'), 'updater.log');
    }
    const line = `[${new Date().toISOString()}] [${level}] ${msg}\n`;
    fs.appendFileSync(updaterLogPath, line);
  } catch (_) {}
}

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
    icon: path.join(__dirname, 'Sources', 'img', 'halloween.png'),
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

  writeUpdaterLog('INFO', 'setupAutoUpdater started');

  autoUpdater.logger = {
    info: (msg) => writeUpdaterLog('INFO', String(msg)),
    warn: (msg) => writeUpdaterLog('WARN', String(msg)),
    error: (msg) => writeUpdaterLog('ERROR', String(msg))
  };

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('update-available', (info) => {
    const ver = info && info.version ? info.version : '';
    writeUpdaterLog('INFO', `EVENT update-available: ${ver || 'unknown'}`);
    sendUpdateStatus(mainWindow, {
      state: 'available',
      version: ver,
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
    const ver = info && info.version ? info.version : 'unknown';
    writeUpdaterLog('INFO', `EVENT update-downloaded: ${ver}`);
    sendUpdateStatus(mainWindow, {
      state: 'downloaded',
      version: ver,
      percent: 100
    });
  });

  autoUpdater.on('error', (err) => {
    const errMsg = err == null ? 'unknown' : (err.message || String(err));
    console.error('Ошибка автообновления:', errMsg);
    writeUpdaterLog('ERROR', `EVENT error: ${errMsg}`);
    sendUpdateStatus(mainWindow, {
      state: 'error',
      message: errMsg
    });
  });

  autoUpdater.checkForUpdates();
}

ipcMain.on('install-update-now', () => {
  isInstallingUpdate = true;
  writeUpdaterLog('INFO', 'IPC install-update-now -> quitAndInstall');
  setImmediate(() => {
    app.removeAllListeners('window-all-closed');
    autoUpdater.quitAndInstall(false, true);
  });
});

const SUPPORT_URL = 'https://boosty.to/vestimo/donate';

ipcMain.on('pumpky:open-support-page', () => {
  shell.openExternal(SUPPORT_URL);
});

ipcMain.on('quit-app', () => {
  app.quit();
});

app.whenReady().then(() => {
  // Нужно Windows, чтобы показывать уведомления (таймер, цель, помидоро) от имени Pumpky
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.vladislavvest.pumpky');
  }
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
    const errMsg = err && err.message ? err.message : String(err);
    writeUpdaterLog('ERROR', `IPC check-for-updates error: ${errMsg}`);
    return { ok: false, error: errMsg };
  }
});
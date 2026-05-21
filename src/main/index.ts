import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'node:path';
import type { RuntimeStatus } from '../shared/runtime';

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    title: 'PaperPlot Agent',
    backgroundColor: '#f7f5ef',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  if (process.env.ELECTRON_RENDERER_URL) {
    void window.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void window.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

function getRuntimeStatus(): RuntimeStatus {
  return {
    ok: true,
    rAvailable: false,
    appVersion: app.getVersion(),
    message: 'Desktop shell is running. R runtime check is not implemented yet.'
  };
}

app.whenReady().then(() => {
  ipcMain.handle('runtime:status', () => getRuntimeStatus());
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});


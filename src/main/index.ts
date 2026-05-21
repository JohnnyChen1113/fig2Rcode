import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'node:path';
import { detectRscript } from './runtime/rscript';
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

async function getRuntimeStatus(): Promise<RuntimeStatus> {
  const rscript = await detectRscript();

  return {
    ok: true,
    rAvailable: rscript.available,
    appVersion: app.getVersion(),
    message: rscript.available
      ? 'Desktop shell is running and Rscript is available.'
      : 'Desktop shell is running. Rscript is not ready.',
    rscript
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

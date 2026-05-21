import { contextBridge, ipcRenderer } from 'electron';
import type { RuntimeStatus } from '../shared/runtime';

const paperplotApi = {
  getRuntimeStatus: (): Promise<RuntimeStatus> => ipcRenderer.invoke('runtime:status')
};

contextBridge.exposeInMainWorld('paperplot', paperplotApi);


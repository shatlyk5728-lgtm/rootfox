import { contextBridge, ipcRenderer } from "electron";

type DownloadUpdate = { filename: string; state: string; received: number; total: number; path: string };
contextBridge.exposeInMainWorld("rootfox", {
  version: "4.4.5",
  platform: process.platform,
  onDownload: (callback: (item: DownloadUpdate) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, item: DownloadUpdate) => callback(item);
    ipcRenderer.on("rootfox:download", listener);
    return () => ipcRenderer.removeListener("rootfox:download", listener);
  }
});

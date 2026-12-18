import { app, BrowserWindow, shell, session } from "electron";
import path from "node:path";

let mainWindow: BrowserWindow | null = null;
const isSafeExternalUrl = (value: string): boolean => {
  try { const parsed = new URL(value); return parsed.protocol === "https:" || parsed.protocol === "http:"; }
  catch { return false; }
};
const createWindow = () => {
  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 800, minHeight: 560,
    backgroundColor: "#080d0b", title: "RootFox 4.4.5", autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true, nodeIntegration: false, sandbox: true, webviewTag: true
    }
  });
  mainWindow = win;
  win.on("closed", () => { if (mainWindow === win) mainWindow = null; });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isSafeExternalUrl(url)) void shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-attach-webview", (_event, prefs) => {
    prefs.nodeIntegration = false; prefs.contextIsolation = true; prefs.sandbox = true; prefs.webSecurity = true;
    delete prefs.preload;
  });
  win.webContents.on("did-attach-webview", (_event, guest) => {
    guest.setWindowOpenHandler(() => ({ action: "deny" }));
    guest.on("will-navigate", (event, url) => { if (!isSafeExternalUrl(url)) event.preventDefault(); });
    guest.on("will-redirect", (event, url) => { if (!isSafeExternalUrl(url)) event.preventDefault(); });
  });
  win.loadFile(path.join(__dirname, "../../src/renderer/index.html"));
};
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  session.defaultSession.on("will-download", (_event, item) => {
    const filename = item.getFilename();
    item.setSavePath(path.join(app.getPath("downloads"), filename));
    const send = (state: string) => {
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("rootfox:download", {
        filename, state, received: item.getReceivedBytes(), total: item.getTotalBytes(),
        path: item.getSavePath()
      });
    };
    send("started");
    item.on("updated", (_event, state) => send(state === "interrupted" ? "interrupted" : "progress"));
    item.once("done", (_event, state) => send(state === "completed" ? "completed" : state === "cancelled" ? "cancelled" : "failed"));
  });
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("web-contents-created", (_event, contents) => {
  contents.on("will-navigate", (event, url) => {
    if (contents.getType() === "window" && !url.startsWith("file://")) event.preventDefault();
  });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });

import { contextBridge } from "electron";

contextBridge.exposeInMainWorld("rootfox", {
  version: "4.4.5",
  platform: process.platform
});

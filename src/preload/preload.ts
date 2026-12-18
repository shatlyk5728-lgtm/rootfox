import { contextBridge } from "electron";

contextBridge.exposeInMainWorld("rootfox", {
  version: "2.2.7",
  platform: process.platform
});

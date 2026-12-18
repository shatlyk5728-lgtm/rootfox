# RootFox 2.2.7

RootFox is a Chromium-powered desktop browser shell built with Electron.

## Windows x64 build

The GitHub Actions workflow builds a Windows NSIS installer after every push to `main`.

1. Open the **Actions** tab.
2. Select **RootFox Windows Build**.
3. Open the latest successful run.
4. Download the `RootFox-2.2.7-Windows-x64` artifact.

For a local build on Windows:

```powershell
npm install
node scripts/make-icon.cjs
npm run dist:win
```

The installer is written to `release/`.

## Current scope

This is an early browser prototype: one embedded Chromium-powered web view, address/search bar, back/forward/reload and a branded home screen. It is not yet a full-featured browser. Website accounts and passwords are handled by the websites themselves; RootFox does not provide a proprietary cloud account system.

## Security note

External pages run in an isolated webview with Node integration disabled. Review Electron security guidance before distributing builds broadly.

# RootFox 4.4.5

RootFox is a Chromium-based desktop browser shell built with Electron.

## Build and verification

The Windows x64 NSIS installer is built by GitHub Actions on pushes to `main`.

1. Open the **Actions** tab.
2. Select **RootFox Windows Build**.
3. Wait for all checks and packaging to pass.
4. Download the `RootFox-4.4.5-Windows-x64` artifact from a successful run.

Local Windows build:

```powershell
npm install
npm test
node scripts/make-icon.cjs
npm run dist:win
```

## Included

- Chromium web rendering through Electron webview
- Address bar with HTTP(S) URL validation and web search
- Back, forward, reload and home controls
- Branded dark interface
- Restricted webview navigation and isolated renderer settings
- Website permission requests denied by default

## Limitations

This is a browser shell, not a feature-complete replacement for Chrome or Firefox. It does not yet include tab management, bookmarks, synced profiles, built-in password storage, extension support, or a full download/history/settings manager. It must pass CI and be manually smoke-tested on Windows before it can honestly be described as fully verified.

## Security

Do not enter sensitive credentials until you have reviewed and tested the application. Electron security depends on runtime and website behavior; this project is not represented as security-audited.

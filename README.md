# Codex Linux Port

This workspace rebuilds the packaged macOS Codex Electron app for Linux without attempting to run any macOS-native binaries.

## One-time setup

Install the system tools the rebuild expects:

```bash
sudo dnf install -y p7zip p7zip-plugins ImageMagick desktop-file-utils
```

If you also want RPM output on current Fedora releases, install:

```bash
sudo dnf install -y libxcrypt-compat
```

Install the JavaScript dependencies once:

```bash
npm install
```

## Rebuild after an upstream update

When a new Codex macOS build is released, you do not need to edit the project.

1. Replace the DMG in the project root with the new file.
2. Keep the filename as `codex.dmg` or `Codex.dmg`.
3. Run:

```bash
npm run build:linux
```

That command re-extracts the DMG, refreshes the reusable app assets, re-vendors the Linux binaries, rebuilds the native modules for Linux, and produces fresh Linux packages.

If your DMG has a different filename or lives elsewhere, run:

```bash
CODEX_DMG_PATH=/absolute/path/to/codex.dmg npm run build:linux
```

## Outputs

After a successful rebuild, the packages are written to `dist/`:

- `dist/codex-app-26.305.950-x86_64.AppImage`
- `dist/codex-app-26.305.950-x86_64.rpm` when RPM packaging succeeds

## Install desktop integration on Fedora

After building, install or refresh the launcher and icons with:

```bash
npm run install:desktop
```

That copies the latest AppImage into `~/.local/opt/codex-app`, installs `~/.local/share/applications/codex-app.desktop`, and installs hicolor icons so the app appears in the application menu with the correct icon.

## What the rebuild reuses from the DMG

- The packaged Electron main process under `.vite/build`
- The packaged frontend under `webview`
- Static assets bundled with the web UI
- Upstream visible identity values:
  - app name: `Codex`
  - version: `26.305.950`
  - build number: `863`
  - copyright: `© OpenAI`

## What the rebuild excludes

- Mach-O executables
- macOS frameworks and helper apps
- Sparkle native updater bits
- Code signing and notarization artifacts
- macOS bundle-only metadata and launch behavior

## Linux substitutions

- `codex`: vendored from `@openai/codex@0.111.0-linux-x64`
- `rg`: vendored from the same official Linux package
- `better-sqlite3`: rebuilt locally for Electron 40 on Linux
- `node-pty`: rebuilt locally for Electron 40 on Linux

## Build pipeline summary

`npm run build:linux` performs these steps:

1. Extract `Codex.dmg` or `codex.dmg` with `7z`.
2. Extract reusable Electron app assets from `app.asar`.
3. Copy the upstream `.vite` main-process bundle and `webview` frontend assets into this Linux packaging project.
4. Vendor Linux-native `codex` and `rg` binaries from the official `@openai/codex@0.111.0-linux-x64` package.
5. Generate Linux icon sizes from the upstream application PNG asset.
6. Rebuild `better-sqlite3` and `node-pty` for Electron 40 on Linux.
7. Package the app as an AppImage and RPM with `electron-builder`.

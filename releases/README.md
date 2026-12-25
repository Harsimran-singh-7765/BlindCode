# BlindCode Desktop Releases

Keep built desktop installers organized in this folder when testing or uploading manually:

- **Windows:** `BlindCode_0.1.0_x64-setup.exe` / `BlindCode_0.1.0_x64_en-US.msi`
- **Linux:** `blindcode_0.1.0_amd64.AppImage` / `blindcode_0.1.0_amd64.deb`
- **macOS:** `BlindCode_0.1.0_universal.dmg`

## Why Installers Aren't Committed to Git
GitHub blocks/warns on large binary installers inside the repo itself. Instead, publish installers as **GitHub Releases** — the website's **Download Desktop App** button links straight to:

`https://github.com/Harsimran-singh-7765/BlindCode/releases/latest`

## Automated Release (Recommended)
1. In GitHub → **Settings → Secrets and variables → Actions**, add:
   - `VITE_TAURI_ENV` = `CLOUD`
   - `VITE_TAURI_BACKEND_URL_CLOUD` = your deployed Express API URL (e.g. `https://api.yourdomain.xyz`)
   - `VITE_TAURI_CODE_EXEC_URL` = `http://15.207.71.163:8080/api/v2/execute` (or HTTPS domain once added)
2. Tag and push:
   ```bash
   git tag v0.5.0
   git push origin main --tags
   ```
3. GitHub Actions (`.github/workflows/release.yml`) builds Windows + Linux + macOS installers automatically and saves them as a **Draft Release** under **Releases**. Review and click **Publish release**!

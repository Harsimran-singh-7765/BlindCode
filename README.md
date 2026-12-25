# BlindCode Arena

A controlled coding competition platform built for college contests, lab assessments, and interview simulations. It combines a locked-down **Tauri desktop client**, a **real-time Express + Socket.IO API**, an **admin monitoring dashboard**, and a **self-hosted Piston code execution server on AWS EC2 behind Nginx**.

Supports both **BlindCode Mode** (progressive cursor-centered code blur with penalized reveals) and **Normal Contest Mode** (standard full-visibility coding), switchable per contest from the Admin Portal.

---

## Key Features

### Contest Modes
- **BlindCode Mode (`blurEnabled: true`)** — Lines blur progressively with distance from the cursor inside the Monaco Editor. Participants can trigger a temporary 10-second reveal at a `-5` point penalty, or reveal a selected snippet with a time penalty.
- **Normal Contest Mode (`blurEnabled: false`)** — Standard coding competition experience with full code visibility and reveal penalties disabled. Toggled per contest during creation.

### Contest Hosting & Admin Portal
- **Contest Management** — Create contests with custom duration (15 to 180 minutes), editor mode toggle, and problems pulled from a shared Problem Bank (Easy / Medium / Hard).
- **Participant Onboarding** — Add teams individually or bulk-import via CSV (`papaparse`) with automatic failure reporting and downloadable `failed_teams.csv`.
- **Contest Lobby** — Unique contest join code (`BCxxxx`), live participant connection status, password reveal toggle, and one-click start.
- **Live Monitoring Dashboard** — Real-time participant tracking via Socket.IO (`coding`, `idle`, `submitted`, `online`, `offline`), current problem, reveal count, compile count, wrong submissions, and live problem-progress spheres.
- **Contest Controls** — Start, pause/resume (automatically shifts `intendedEndTime`), add or remove problems mid-contest, add teams mid-contest, and force-end contests instantaneously across all connected clients.
- **Results & Export** — Server-calculated final leaderboard with per-problem breakdowns and penalty accounting.

### Anti-Cheat & Security
- **Kiosk Window Lock** — On joining an active contest, the desktop client switches to fullscreen, sets `alwaysOnTop`, disables resizing, and intercepts window close requests.
- **Focus-Loss Detection** — Losing window focus during an active contest locks the device behind an admin unlock screen.
- **Input Restrictions** — Blocks clipboard copy/cut/paste, right-click context menu, refresh (`F5`, `Ctrl+R`), and DevTools shortcuts (`F12`, `Ctrl+Shift+I/J/C/K`).
- **Dynamic Per-Contest Unlock Code** — Every contest gets a cryptographically random 4-letter uppercase unlock code (`A-Z`) generated on the server (`crypto.randomInt`). It is displayed only in the authenticated Admin Portal (Lobby and Dashboard Controls), stripped from public contest lookup responses, and verified server-side via `POST /contests/code/:contestCode/verify-unlock`.
- **Emergency Exit** — `Ctrl + Shift + Q` closes the desktop client for organizer troubleshooting.

### Scoring Engine
Scores are recalculated server-side on every submission to keep leaderboard state consistent:

| Item | Value |
| --- | --- |
| Easy Problem | `+100` (or custom problem `points`) |
| Medium Problem | `+200` (or custom problem `points`) |
| Hard Problem | `+300` (or custom problem `points`) |
| Wrong Submission | `-15` |
| Reveal Penalty | `-5` |

Tie-breakers: total score (descending), earliest last accepted submission time, then alphabetical team name.

---

## Architecture

```mermaid
flowchart LR
    D["Desktop Client\n(Tauri + React + Monaco)"]
    A["Admin Portal\n(React + Vite)"]
    API["Backend API\n(Express 5 + Socket.IO)"]
    DB[("MongoDB")]
    NGX["Nginx Reverse Proxy\n(AWS EC2)"]
    P["Piston Engine\n(C / C++ 10.2.0)"]

    D -- "REST + WebSocket" --> API
    A -- "REST (JWT) + WebSocket" --> API
    API --> DB
    D -- "POST /api/v2/execute\n(Tauri HTTP allowlist)" --> NGX
    NGX --> P
```

### Code Execution (Piston on AWS EC2 + Nginx)
- Participant **Run** and **Submit** actions send C and C++ (`10.2.0`) payloads to a self-hosted **Piston** instance running on **AWS EC2**.
- **Nginx** sits in front of Piston as a reverse proxy to handle routing, timeouts, rate/payload control, and public exposure cleanly on the configured execution port (`VITE_TAURI_CODE_EXEC_URL`, e.g. `http://<ec2-host>:8080/api/v2/execute`).
- Requests originate through Tauri's HTTP client scoped in `apps/desktop/src-tauri/tauri.conf.json` (`allowlist.http.scope` and `security.csp`).

---

## Repository Structure

Turborepo monorepo managed with `pnpm`:

```text
BlindCode
├── apps
│   ├── desktop              # Tauri 1.8 + React 19 + Vite + Monaco Editor client
│   ├── api                  # Express 5 + Mongoose + Socket.IO backend API
│   └── admin                # React 19 + Vite admin portal
├── packages
│   ├── ui                   # Shared UI components
│   ├── eslint-config        # Shared ESLint configuration
│   └── typescript-config    # Shared TypeScript configuration
├── .github
│   └── workflows
│       ├── ci.yml           # Push/PR build checks (API, Admin, Desktop, Tauri Rust)
│       └── release.yml      # Cross-platform Tauri installer builds on tag / dispatch
├── docs
│   └── applications.md
├── pnpm-workspace.yaml
└── turbo.json
```

---

## Prerequisites

- **Node.js** `>= 18` (20 LTS recommended)
- **pnpm** `9.0.0` (`npm install -g pnpm@9.0.0`)
- **MongoDB** (local instance or MongoDB Atlas URI)
- **Rust `1.99.1`** via `rustup` (required for building `apps/desktop`)
  - Automatically selected by `apps/desktop/src-tauri/rust-toolchain.toml`.
  - Pinned to `1.99.1` to avoid Rust `1.100+` regression [rust-lang/rust#165915](https://github.com/rust-lang/rust/issues/165915), where Tauri `1.8.1`'s transitive `windows_x86_64_msvc 0.39.0` import library binds `WaitOnAddress` to `vertdll.dll` and crashes with `0xC0000005` on Windows startup.
- **Platform build dependencies for Tauri:**
  - **Windows:** Visual Studio 2022 Build Tools (`Desktop development with C++`) and Microsoft Edge WebView2 Runtime.
  - **Linux (Ubuntu/Debian):** `libgtk-3-dev libwebkit2gtk-4.0-dev libjavascriptcoregtk-4.0-dev libsoup2.4-dev libayatana-appindicator3-dev librsvg2-dev libssl-dev`.
  - **macOS:** Xcode Command Line Tools.

---

## Environment Variables

Copy each app's `.env.example` to `.env` and fill in your values.

### `apps/api/.env`
```env
PORT=4000
ENV=LOCAL
MONGODB_URI_LOCAL=mongodb://localhost:27017/blindcode
MONGODB_URI_CLOUD=<mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
```

### `apps/admin/.env`
```env
VITE_ENV=LOCAL
VITE_BACKEND_URL_LOCAL=http://localhost:4000
VITE_BACKEND_URL_CLOUD=<cloud-backend-url>
```

### `apps/desktop/.env`
```env
VITE_TAURI_ENV=LOCAL
VITE_TAURI_BACKEND_URL_LOCAL=http://localhost:4000
VITE_TAURI_BACKEND_URL_CLOUD=<cloud-backend-url>
VITE_TAURI_CODE_EXEC_URL=http://<ec2-host>:8080/api/v2/execute
```

> For production builds, make sure any new backend or Piston EC2 URL is also added to `tauri.allowlist.http.scope` and `tauri.security.csp` in `apps/desktop/src-tauri/tauri.conf.json`.

---

## Local Setup & Commands

```bash
# 1. Clone and install dependencies
git clone https://github.com/Apoorv012/BlindCode.git
cd BlindCode
pnpm install

# 2. Ensure the pinned Rust toolchain is installed (for desktop builds)
rustup toolchain install 1.99.1

# 3. Run backend API and admin portal
pnpm dev

# 4. Run the desktop client in development mode
pnpm tauri
```

### Production Builds

```bash
# Build individual web/backend apps
pnpm --filter api build
pnpm --filter admin build
pnpm --filter desktop build

# Build the Tauri desktop installer and executable
pnpm --filter desktop tauri:build
```

On Windows, release outputs are placed in:
- `apps/desktop/src-tauri/target/release/app.exe`
- `apps/desktop/src-tauri/target/release/bundle/nsis/BlindCode_0.1.0_x64-setup.exe`
- `apps/desktop/src-tauri/target/release/bundle/msi/BlindCode_0.1.0_x64_en-US.msi`

When building the desktop client from a terminal without a `.env` file, pass the `VITE_TAURI_*` variables in the shell before running `tauri:build`:

```powershell
$env:VITE_TAURI_ENV = "CLOUD"
$env:VITE_TAURI_BACKEND_URL_LOCAL = "http://localhost:4000"
$env:VITE_TAURI_BACKEND_URL_CLOUD = "<cloud-backend-url>"
$env:VITE_TAURI_CODE_EXEC_URL = "http://<ec2-host>:8080/api/v2/execute"
pnpm --filter desktop tauri:build
```

---

## Key API Endpoints

### Public (Desktop Client)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/contests/code/:contestCode` | Fetch contest info (`unlockCode` omitted) |
| `POST` | `/contests/code/:contestCode/verify-unlock` | Verify 4-letter admin unlock code |
| `POST` | `/contests/:contestCode/join` | Participant login |
| `GET` | `/contests/:contestCode/leaderboard` | Public live rankings |
| `GET` | `/problems/:problemId/public` | Fetch problem statement and test cases |
| `POST` | `/contests/:contestCode/participants/:participantId/submit` | Submit evaluation results and recalculate score |
| `POST` | `/contests/:contestCode/participants/:participantId/heartbeat` | Update participant activity status |

### Protected (Admin JWT)
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/login` | Admin login |
| `GET / POST` | `/contests` | List or create contests (generates `unlockCode`) |
| `GET` | `/contests/:contestId` | Get contest details (includes `unlockCode`) |
| `POST` | `/contests/:contestId/start` | Start contest and broadcast update |
| `POST` | `/contests/:contestId/pause` | Pause or resume contest |
| `POST` | `/contests/:contestId/end` | End contest and lock participants |
| `GET / POST` | `/contests/:contestId/participants` | List or add a team |
| `POST` | `/contests/:contestId/bulk` | Bulk import teams from CSV payload |
| `POST / DELETE` | `/contests/:contestId/problems` | Add or remove contest problems |
| `GET` | `/contests/:contestId/results` | Fetch final scored results breakdown |

---

## CI/CD & Releases

- **CI Checks (`.github/workflows/ci.yml`)** — Runs on every push and pull request to `main`:
  - `Build API, Admin & Desktop Frontend` (`ubuntu-latest`) — installs with `--frozen-lockfile` and builds `api`, `admin`, and `desktop`.
  - `Check Tauri Rust (Windows)` (`windows-latest`) — builds the desktop frontend and runs `cargo check --locked` on Rust `1.99.1`.
- **Desktop Releases (`.github/workflows/release.yml`)** — Triggered on `v*` tags or manual `workflow_dispatch`. Builds Windows (`.msi` / `.exe`), Linux (`.AppImage` / `.deb`), and macOS (universal `.dmg`) installers as a draft GitHub release using Rust `1.99.1`.

Required GitHub Actions secrets/defaults for release builds:
- `VITE_TAURI_ENV` (default: `CLOUD`)
- `VITE_TAURI_BACKEND_URL_CLOUD`
- `VITE_TAURI_CODE_EXEC_URL`

---

## Contributing

1. Fork the repository and create a feature branch: `git checkout -b feature/your-feature`
2. Ensure `api`, `admin`, `desktop`, and `cargo check` pass locally (or via CI on your PR).
3. Open a pull request against `main` with a clear description of the change.

---

## License

License information will be added soon.

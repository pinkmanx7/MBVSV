# MBVSV — Sangam Management System

**Virudhunagar Main Bazaar Viyabarigal Sangam** — a bilingual (Tamil / English) desktop + web
association management system.

The app runs as a local web server (`Node.js + Express + SQLite`) with a React (Vite) frontend.
The same code can be packaged as a single Windows `.exe` with `pkg`.

> [!IMPORTANT]
> This repository manages personal member data and **must stay private**. Never commit
> `database.sqlite`, uploaded member photos, backups, or exported reports — they contain personal
> information. These paths are ignored by `.gitignore` and were removed from the Git history.

---

## Features

- Member directory with photos, family details, Aadhaar, blood group, business details
- Fee collection, receipts, payments ledger and pending-fee reports
- Birthday / marriage anniversary reminders and greeting-card generator
- Events management with printable event reports
- Reports dashboard (member details, fee collection, occasions, blood donors, etc.)
- Association executives / designation management and ID cards
- Backup & restore of the SQLite database
- Users, roles, granular permissions and audit trail
- Tamil / English UI and light / dark theme
- Excel/CSV export

---

## Requirements

- **Node.js 20.19 or newer** (Node 22 LTS recommended) — <https://nodejs.org>
- npm 10+
- Windows, Linux or macOS for the web version (the native folder-picker / `pkg` desktop build is
  Windows-only)

---

## Quick start

```bash
# 1. Install backend dependencies
npm install

# 2. Install frontend dependencies (first time only)
npm run install:client

# 3. Build the frontend
npm run build

# 4. Start the server
npm start
```

Open <http://localhost:5050>.

On first start the server automatically creates `database.sqlite` and seeds a default admin user.

**Default login**

| Username | Password   |
| -------- | ---------- |
| `admin`  | `admin123` |

> Change the password immediately from **Settings → Permissions**.

### One-command setup

```bash
npm run setup   # install backend + frontend deps and build the client
npm start
```

### Windows launcher

Double-click `run.bat`. It installs dependencies / builds the client if needed, starts the
server and opens it in Microsoft Edge app mode.

---

## Configuration

Copy `.env.example` to `.env` and adjust as needed:

```ini
PORT=5050
JWT_SECRET=replace-with-a-long-random-secret
```

`JWT_SECRET` falls back to a built-in development value when unset — **always set it** if the app
is reachable by anyone other than you.

---

## Project structure

```
MBVSV/
├── server.js                  Express API + static frontend server
├── db.js                      Knex/SQLite schema, seed data and migrations
├── package.json               Backend dependencies and scripts
├── run.bat                    Windows launcher (node-based)
├── .env.example               Environment template
├── BACKUP-SPEC.md             RAR 5.x solid-archive snapshot & restore spec
├── fix_member_numbers.js      Utility to renumber member_no sequentially to match S.No
├── convert_tamil_to_english.js Utility to normalize Tamil-script names & clean orphans
├── client/                    React + Vite frontend
│   ├── src/pages/             Application screens
│   ├── src/components/        Layout, header and sidebar
│   ├── src/context/           Tamil/English + theme context
│   ├── src/utils/             Shared helpers (memberId, exportExcel)
│   └── dist/                  Production build served by server.js
├── uploads/                   Runtime uploads (only theme images are tracked)
└── backups/                   Runtime database backups (ignored)
```

Runtime data created at startup and **not** tracked by git:

- `database.sqlite` — main database
- `backups/` — database backups
- `uploads/` — member photos and custom templates

---

## Available scripts

| Command                | Description                                      |
| ---------------------- | ------------------------------------------------ |
| `npm start`            | Start the Express server on port 5050            |
| `npm run build`        | Build the React frontend into `client/dist`      |
| `npm run install:client` | Install frontend dependencies                  |
| `npm run setup`        | Install everything and build the frontend        |

Frontend-only commands (from `client/`): `npm run dev`, `npm run build`, `npm run lint`.

---

## Data & backup

- Every start runs safe schema migrations in `db.js`; existing data is preserved.
- Use **Backup & Restore** in the app to copy the database to a folder of your choice.
- See [BACKUP-SPEC.md](BACKUP-SPEC.md) for creating and restoring full deployable RAR 5.x solid-archive snapshots (`sangam_final_<YYYY-MM-DD>.rar`).
- Maintenance scripts (both auto-backup to `backups/` before modifying `database.sqlite`):
  - `node fix_member_numbers.js [path/to/database.sqlite]` — renumbers `member_no` (`MBVS-0001`, …) to match directory `S.No` and saves a JSON mapping.
  - `node convert_tamil_to_english.js [path/to/database.sqlite] [--dry-run]` — normalizes Tamil-script member/business names to English and deactivates orphaned executive assignments.
- Keep `database.sqlite`, `uploads/` and `backups/` private — they are intentionally ignored by
  git.

---

## Recent updates

- **Canonical Member ID & S.No sync**: `client/src/utils/memberId.js` (`formatMemberNo`, `getMemberSno`) derives `S.No` directly from `member_no` across Members, Reminders, Reports, and Special Days, while `server.js` (`getMaxMemberNumber`) ensures new and bulk-uploaded members continue sequentially from the highest existing number.
- **Focused birthday & anniversary reports**: Trimmed Birthday and Anniversary report tables/exports in `Reports.jsx` to wishes-relevant columns.
- **Theme & login UX**: Pre-paint `data-theme` initialization in `client/src/main.jsx`, CSS variable theming across `index.css`, `Header.jsx`, `Sidebar.jsx`, and `Login.jsx`, and an enforced login gate on app startup in `client/src/App.jsx`.
- **Snapshot & repair tooling**: Added `BACKUP-SPEC.md`, `fix_member_numbers.js`, and `convert_tamil_to_english.js`.

---

## Packaging a Windows executable (optional)

The app supports `pkg` (`process.pkg` branches in `server.js` / `db.js`):

```bash
npm install -g pkg
pkg server.js --targets node20-win-x64 --output SANGAM.exe
```

Place `database.sqlite`, `uploads/`, `client/dist/`, `select_file.ps1` and `select_folder.ps1`
next to the generated executable, or let the app create them on first launch.

---

## Troubleshooting

| Problem | Fix |
| ------- | --- |
| `EADDRINUSE :::5050` | Another instance is running. Close it or set a different `PORT` in `.env`. |
| Blank page at `localhost:5050` | `client/dist` is missing — run `npm run build`. |
| `Cannot find module ...` | Run `npm install` (and `npm run install:client`). |
| Login fails after restoring a backup | Restart the server after a restore. |
| PowerShell folder picker does not open | Run the server on Windows, or use the built-in folder browser in the app. |

---

## Publishing this repository safely

The history was rewritten to remove the database, backups, screenshots and uploaded photos.
Unreachable old commits can still be cached by GitHub for a while even after a force-push, so the
repository has been set to **private**. If you want to publish the source:

1. Confirm that `git log --all --name-only` contains no `database.sqlite`, `backups/`, `IMG/`
   or personal `uploads/` files.
2. Delete the existing GitHub repository and create a fresh one, then push this clean history
   (`git push -u origin main`). Alternatively, ask GitHub Support to purge unreachable objects.
3. Only then change the repository visibility back to public.

## License

Internal use by Virudhunagar Main Bazaar Viyabarigal Sangam.

---

## Downloads — v1.0.0 (system edition)

- **Windows system app:** <https://github.com/pinkmanx7/MBVSV/releases/tag/system-v1.0.0>
  - `SANGAM-v1.0.0.exe`
  - `MBVSV-System-Data-v1.0.0.zip` (database + uploads)
- **Android phone app:** <https://github.com/pinkmanx7/MBVSV/releases/tag/android-v1.0.0>
  - `MBVSV-Sangam-Android.apk`
- **Source branches:** `system-ver` (this branch) · `android-ver` (Android project)

The system app remains a local Node/Express + SQLite application. Extract the system data zip
beside `SANGAM-v1.0.0.exe` so the existing member/fee data is picked up.

### System data in this branch

`system-data/` contains the current `database.sqlite` and `uploads/` used for release
`system-v1.0.0`. Copy them beside `SANGAM-v1.0.0.exe` when installing manually.
The same data is attached to the release as `MBVSV-System-Data-v1.0.0.zip`.

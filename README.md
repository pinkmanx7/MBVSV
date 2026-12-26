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

### Android edition (v1.1.0)

Install it straight from
**[the Android 1.1.0 release](https://github.com/pinkmanx7/MBVSV/releases/tag/android-v1.1.0)**
— the same app, offline on a phone: `MBVSV-Sangam-Android.apk` (universal, all ABIs) and
`MBVSV-Sangam-Android-arm64.apk` (70 MB, modern phones) — Android 7.0+, signed with the same key
as 1.0.0 so it installs as an update. It adds a working hardware back button, the Android share
sheet for exports, printing of build-in-new-window reports, external WhatsApp/dialer/maps links,
offline-safe member photos, lazy-loaded long lists, motion throughout the UI, and a startup that
never waits on a network font. Details, rebuild steps and the verification log are in
[ANDROID.md](ANDROID.md).

---

## Requirements

- **Node.js 22 or newer** (matches `engines` and the audited dependency tree) — <https://nodejs.org>
- npm 10+
- Windows, Linux or macOS for the web version (the native folder-picker / `pkg` desktop build is
  Windows-only)

---

## Dependency security

`npm audit` reports **0 vulnerabilities** for both `npm audit` (server) and `npm --prefix client audit`.

Pins that keep it there — do not relax them without re-auditing:

| Package | Pin | Why |
| --- | --- | --- |
| `xlsx` | `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` | npm's `xlsx@0.18.5` is stale and carries CVE-2023-30533 (prototype pollution) and CVE-2024-22363 (ReDoS). Fixed builds are only published on the SheetJS CDN. |
| `sqlite3` | `^6.0.1` | 5.x pulled `node-gyp`/`tar`/`cacache` versions with a critical `node-tar` advisory. |
| `overrides.tar` | `^8.1.10` | `@yao-pkg/pkg` and `node-gyp` still resolve `tar@7`, which is inside the vulnerable range. `tar.extract` is the only API either one uses. |
| `jimp` | removed | It was never imported (only the string `cropped_jimp.jpg`); it accounted for ~30 of the advisories and its `@jimp/**` entries were listed in `pkg.assets`. |

`npm install` needs Node 22+ because of `tar@8`; the packaged executable embeds its own runtime, so end users are unaffected.

---

## Exports (Excel / CSV / PDF)

Every list export goes through `client/src/utils/exportExcel.js` so the same rules apply everywhere:

- **Real `.xlsx` workbooks**, not HTML renamed to `.xls`. The old HTML-in-`.xls` trick triggered
  Excel's *"file format does not match the extension"* warning and would not open at all on
  Android/iOS viewers, Google Sheets, WPS Office or LibreOffice. A real workbook opens everywhere:
  Excel 2007+, LibreOffice, Google Sheets, Numbers, WPS, and every mobile spreadsheet viewer.
- **Self-contained**: the workbook is assembled in the browser (ZIP + OOXML + CRC32), so exports
  work offline and add no dependency to the bundle.
- **UTF-8 / Tamil safe**: all text is written as inline strings with a UTF-8 XML declaration, and
  characters that are illegal in XML (control bytes, lone surrogates) are stripped instead of
  corrupting the file.
- **No formula execution**: cell values are stored as text, never as formulas, so a name such as
  `=HYPERLINK(...)` stays literal. CSV exports prefix spreadsheet-formula triggers (`=`, `@`, `+cmd`)
  with an apostrophe (CSV injection guard).
- **Text columns stay text**: member IDs, phone numbers and dates are written with the `@` text
  format, so `09876543210` keeps its leading zero and `+91 ...` is not turned into a number.
- **File names are sanitised** (no `\ / : * ? " < > |`, no reserved Windows names, no path
  traversal, 120-character cap) before being handed to the browser.
- **Graceful fallback**: if a workbook cannot be built, the export degrades to a UTF-8 CSV with a BOM
  and CRLF line endings, which also opens in every device.
- PDF output uses the browser print dialog, which is unchanged.
- Print/PDF windows escape every database field before interpolation, so a member name containing
  markup cannot inject script into the print view.

The server-side contracts that back these files:

- `GET /api/backups/download/:fileName` accepts only a plain file name inside the backup directory
  (path traversal is rejected) and sends `Content-Disposition: attachment` plus `nosniff`/`no-store`
  headers so browsers save the file instead of rendering it.
- `POST /api/members/bulk-upload` limits the file to 15 MB / 20 000 rows, rejects payloads that are
  not a spreadsheet or plain text, caps workbook parsing and ignores `__proto__` / `constructor` /
  `prototype` column keys.

---

## Code quality gates

```bash
npm --prefix client run lint    # 0 errors, 48 advisory warnings
npm --prefix client run build   # production bundle into client/dist
node --check server.js          # backend syntax
```

`eslint.config.js` lints only `client/src` (it ignores `dist`, `node_modules` and the stray
gitignored `node-modules/`). The remaining warnings are the React Compiler rules shipped by
`eslint-plugin-react-hooks` v7 (`set-state-in-effect`, `exhaustive-deps`, `immutability`,
`preserve-manual-memoization`). React Compiler is not part of this build, so those are kept as
warnings — they describe the existing `useEffect(..., [])` fetch pattern, not a defect.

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

**Bootstrap login (reference only)**

| Username | Password   |
| -------- | ---------- |
| `admin`  | `admin123` |

This pair is documentation, not a shortcut: the login screen starts empty, both boxes must be
typed by hand, and the password box is masked. `admin123` is used only when the database is
first created — override it with `MBVSV_ADMIN_PASSWORD` before the first run and only the
bcrypt hash is ever stored. The server prints a `[SECURITY]` warning on boot while any account
still uses a known default password.

> Change the password immediately from **Settings → Permissions**.

Run `npm run check:security` for a read-only audit of password hashes, shipped bundles, the
login form, and remote drift.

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

## One tree, one database (main / system-ver / android-ver)

There is **one code tree and one database**. The desktop app, the Windows `pkg` bundle and the
Android APK are all built from this working tree, and every flavour carries the same data.

| Piece | Where it lives | Notes |
| --- | --- | --- |
| Code (server + React UI + Android wrapper) | this tree (`main`) | `SangamMobile/`, `android-overrides/`, `build-android-assets.mjs` and the desktop code coexist |
| Database snapshot (the only `.sqlite` in git) | `data/database.sqlite` | ~20 MB, replaces the old duplicate `app-data/database.sqlite` + `system-data/database.sqlite` |
| Uploads / theme images (in git) | `uploads/` | copied to every flavour folder by the sync script |
| Per-flavour data folders | `app-data/`, `system-data/` | **generated**, gitignored, live runtime data |
| Branches `system-ver` / `android-ver` | aliases of `main` | must always point at the same commit |

### Everyday workflow

```bash
# 1. make the change once, in this tree (code and/or data via the app)
# 2. publish the data to every flavour:
npm run sync:data        # live database.sqlite -> data/ -> app-data/, system-data/
npm run sync:data -- --zips     # ...and rebuild both data-pack zips
npm run check:data       # verify every flavour matches (CI-friendly, exits 1 on drift)
npm run sync:branches     # fast-forward the system-ver worktree to main
```

`sync:data` refuses to copy a database that fails `PRAGMA integrity_check` or has foreign-key
violations, keeps a timestamped copy of the previous snapshot in `backups/`, and prints a
per-flavour hash table so a mismatch is impossible to miss. `--from-snapshot` distributes
existing `data/` without capturing, which is what a CI machine or a fresh clone should use.

### Branch rules

1. `main` is the only branch that is edited.
2. `system-ver` and `android-ver` are release aliases — never commit to them directly; fast-forward
   them to `main` (`npm run sync:branches`, or `git merge --ff-only main` in their worktree).
3. A database change is a change to `data/database.sqlite`; commit that one file.
4. Publish only after `npm run check:data` passes:

```bash
git push origin main && git push pinkmanx7 main
git push origin system-ver && git push pinkmanx7 system-ver
git push origin android-ver && git push pinkmanx7 android-ver
```

An Android clone that lives outside this repository picks up the same commit with:

```bash
git -C "<android-clone>" fetch "D:/Git/MBVSV" main:main
git -C "<android-clone>" merge --ff-only main
```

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
- **Dependency audit cleared**: `npm audit` is at 0 vulnerabilities in both packages — `xlsx` moved to the patched SheetJS CDN build, `sqlite3` upgraded to 6 (which validates against the existing `database.sqlite` and knex), `tar` overridden to 8.1.10 for the build-only `pkg`/`node-gyp` path, and the unused `jimp` dependency (plus its `pkg.assets` entries) removed.
- **Device-safe exports**: `client/src/utils/exportExcel.js` now builds real `.xlsx` workbooks in the
  browser (no dependency, works offline) with a sanitised file name, UTF-8/Tamil preservation, text
  formatting for ID/phone/date columns and no formula execution; CSV exports gained a BOM, CRLF line
  endings and a formula-injection guard. Members, Events, Reports, Reminders and the Settings sample
  export all use the shared helpers. Backup downloads and the bulk-upload import were hardened
  against path traversal and untrusted spreadsheets, and print/PDF views escape database fields.

---

## Packaging a Windows executable (optional)

```bash
npm ci
npm run setup            # client deps + production bundle into client/dist
npm run build:exe        # -> SANGAM.exe (Node 22, win-x64, ~92 MB)
```

`build:exe` runs `scripts/prepare-pkg.js` first, because `pkg` cannot embed native
addons inside its snapshot:

1. it patches `node_modules/sqlite3/lib/sqlite3-binding.js` so the packaged app loads the
   SQLite binding from the executable's own directory instead of a bundled tree;
2. it copies the compiled binding to `node_sqlite3.node` next to the executable.

Ship **`SANGAM.exe` + `node_sqlite3.node` together**. Everything else is created next to the
executable on first launch: `database.sqlite` (new DB with the bootstrap `admin` account if
absent — its `admin123` password, or `MBVSV_ADMIN_PASSWORD`, is stored only as a bcrypt hash), `backups/`, `uploads/`, `select_file.ps1`, `select_folder.ps1`.
The web UI is **not** copied beside the exe — `client/dist/**/*` is bundled into the
snapshot by the `pkg.assets` entry and served from there.

To distribute the existing production data instead of a fresh DB, place your
`database.sqlite` (and the `uploads/` folder) next to the executable before the first run —
e.g. from `MBVSV-System-Data-v1.0.0.zip`. Rename or remove `database.sqlite` to force a
fresh install.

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

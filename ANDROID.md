# MBVSV Sangam — Android Edition

> Build notes for the Android/APK flavour. The desktop/server documentation is in
> [README.md](README.md). Both flavours are built from this single tree and share
> the same database snapshot in `data/` (see [One database](#one-database)).

Offline Android app for the **Virudhunagar Main Bazaar Viyabarigal Sangam Management System**.
It is the PC application running on the phone: the same React UI, the same Express API and the
same SQLite data, with no PC or internet connection required after install.

## Installable APK

- **`MBVSV-Sangam-Android.apk`** — signed release APK, 113 MB
- Package: `com.mbvsv.sangam`
- Version: `1.0.0`
- Architectures: `arm64-v8a` (modern phones/tablets) + `x86_64` (emulator/testing)
- Minimum Android: 7.0 (API 24)
- Target Android: 12 (API 32)

Install by copying the APK to the phone and opening it, or:

```bash
adb install -r MBVSV-Sangam-Android.apk
```

The bootstrap login is the same as the PC app: **admin / admin123** — reference only. The
login screen starts empty and masks the password; change it from Settings → User & Role
Permissions on first run. Set `MBVSV_ADMIN_PASSWORD` before the first start to seed a
different password (only the bcrypt hash is stored).

## What is included

All PC modules and modes are present because the Android app runs the existing backend and UI:

- Member directory, photos, family/Aadhaar/business details, OCR form import
- Fee collection, receipts, pending fees, payments ledger
- Birthday and marriage-anniversary reminders, greeting cards
- Events and printable event reports
- Reports dashboard (member, fee, occasion, blood donor, etc.)
- Association executives, designations and ID cards
- Backup / restore (app-private backup folder)
- Users, roles, permissions and audit trail
- Tamil / English UI and light / dark theme
- Excel/CSV export, PDF/print, photo/file picker
- All existing member, fee, setting and executive data (seeded from the PC database)

## How it works

```
Android WebView (React UI)
        │  HTTP on 127.0.0.1:5050
        ▼
Express API (existing server.js, Node.js Mobile runtime)
        │
        ▼
SQLite (sql.js/WASM) ──► app-private database file
```

- The Node.js server is embedded with **Node.js for Mobile Apps**.
- `sqlite3` is replaced by a small `node_modules/sqlite3` shim that implements the
  node-sqlite3 driver API over `sql.js`. The PC `db.js`/`server.js` logic is unchanged.
- On first launch the app copies the bundled seed database and uploads into its private
  data directory. Later launches continue with the user's own data.
- On-device data path: `/data/data/com.mbvsv.sangam/files/data/`
  (`database.sqlite`, `uploads/`, `backups/`).
- The seed database comes from **`data/database.sqlite`** — the one shared snapshot tracked in git
  (see [One tree, one database](README.md#one-tree-one-database-main--system-ver--android-ver)).
  `npm run sync:data` refreshes the `app-data/` copy this build reads from.

## Mobile-specific additions

- Responsive phone layout with a slide-out navigation drawer.
- Login is always shown before the application interface.
- `window.print()` is routed to the Android print service.
- Blob exports are intercepted and saved to `Downloads/Sangam/` using MediaStore.
- Native Android file picker is used for member photos and import files.
- Cleartext localhost traffic is explicitly allowed only for the embedded server.

## Rebuilding

Prerequisites in this folder:

- `tools/jdk-17.0.21.1+2` (JDK 17)
- `tools/sdk` (Android SDK 32, build-tools 32.0.0, NDK 25.1.8937393, CMake)
- `/d/gradle-7.4.2` (Gradle 7.4.2)
- `SangamMobile/` Cordova project with `nodejs-mobile-cordova`

Commands:

```bash
export JAVA_HOME="D:/Git/MBVSV Apk/tools/jdk-17.0.21.1+2"
export ANDROID_HOME="D:/Git/MBVSV Apk/tools/sdk"
export PATH="/d/gradle-7.4.2/bin:$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH"

# regenerate the embedded Node project + seed (reads data/, falls back to app-data/)
node build-android-assets.mjs

cd SangamMobile
# Cordova CLI must run on Node 18 in this setup
/tmp/node18/node-v18.20.8-win-x64/node.exe \
  "D:/Git/MBVSV Apk/node_modules/cordova/bin/cordova" \
  build android --release -- --packageType=apk

cp platforms/android/app/build/outputs/apk/release/app-release.apk \
   "D:/Git/MBVSV Apk/MBVSV-Sangam-Android.apk"
```

### Updating the bundled data

1. From the repository root run `npm run sync:data` (captures the live PC database into
   `data/database.sqlite`, then refreshes `app-data/` and `system-data/`).
2. Run `node build-android-assets.mjs`.
3. Bump `version`/`android-versionCode` in `SangamMobile/config.xml`.
4. Rebuild the APK.

On an already-installed app, existing on-device data is preserved. To force the new seed
database to be used, clear the app's storage or uninstall/reinstall (this deletes on-device
changes).

## Signing

The release APK is signed with `sangam-release.keystore`.

- Keystore: `sangam-release.keystore`
- Alias: `sangam`
- Store/key password: `Sangam@2026`
- Signing config: `SangamMobile/platforms/android/app/release-signing.properties`

Keep this keystore safe. Every future update must be signed with the same key.

## Verified on Android 12 x86_64 emulator

- Login gate appears before the app.
- Embedded Node server starts and the seeded database loads (271 members, 19 fee records).
- Members, fees, reminders, reports and settings load from the embedded API.
- New records persist across app restarts.
- Dark mode / light mode render correctly.
- Android print dialog opens from `window.print()`.
- Blob exports save to `Downloads/Sangam/`.
- Backup create/list/restore works inside app-private storage, and the server stays up after restore.
- File picker is provided by the Cordova WebView engine.

---

## Android source branch (`android-ver`)

This branch is the source snapshot for the Android release. Layout:

| Path | Purpose |
| --- | --- |
| `SangamMobile/` | Cordova Android project (config + splash) |
| `data/` | The single shared database snapshot tracked in git |
| `app-data/` | Generated seed copy (database, uploads, backups) — refreshed by `npm run sync:data` |
| `prototype/` | Backend package + `sqlite3` WASM shim |
| `frontend-dist/` | Built React UI copied into the Android app |
| `android-mobile.css` | Phone drawer and responsive layout rules |
| `android-overrides/` | `MainActivity.java` + Gradle overrides |
| `build-android-assets.mjs` | Generates the embedded Node project |

Rebuild:

```bash
cd prototype && npm install
cd ..
node build-android-assets.mjs
cd SangamMobile
cordova platform add android@11.0.0
cordova plugin add nodejs-mobile-cordova@0.4.3
# apply android-overrides/MainActivity.java and build-extras.gradle
cordova build android --release -- --packageType=apk
```

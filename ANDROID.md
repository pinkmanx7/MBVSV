# MBVSV Sangam — Android Edition

> Build notes for the Android/APK flavour. The desktop/server documentation is in
> [README.md](README.md). Both flavours are built from this single tree and share
> the same database snapshot in `data/` (see [One database](#one-database)).

Offline Android app for the **Virudhunagar Main Bazaar Viyabarigal Sangam Management System**.
It is the PC application running on the phone: the same React UI, the same Express API and the
same SQLite data, with no PC or internet connection required after install.

## Installable APKs (version 1.1.0)

Download from the release page —
**[MBVSV — Android 1.1.0](https://github.com/pinkmanx7/MBVSV/releases/tag/android-v1.1.0)**
(`android-v1.1.0` tag). No build is needed to install it.

| File | Size | Architectures | Use it for |
| --- | --- | --- | --- |
| `MBVSV-Sangam-Android.apk` | 184 MB | `armeabi-v7a`, `arm64-v8a`, `x86`, `x86_64` | **Universal** — one file that installs on any Android 7.0+ phone or tablet |
| `MBVSV-Sangam-Android-arm64.apk` | 70 MB | `arm64-v8a` | Modern phones/tablets only — much smaller download |

- Package: `com.mbvsv.sangam`
- Version: `1.1.0` (`versionCode` 10100)
- Minimum Android: 7.0 (API 24)
- Target Android: 12 (API 32)
- Signing key: the same `sangam-release.keystore` as 1.0.0, so 1.1.0 installs **over** an
  existing installation and keeps the user's data.

Install by copying the APK to the phone and opening it (**Allow install from this source** when
Android asks), or:

```bash
adb install -r MBVSV-Sangam-Android.apk
```

SHA-256 checksums are in `MBVSV-Sangam-Android.apk.sha256` (also attached to the release):

```
4c939dff9c80a23b3bcc9663012d39539497cf76ff3dfca62a183765bc46af6a  MBVSV-Sangam-Android.apk
95d7ef3b9e2a3e44be4284da8377adee2c9f27bcbcf57a084b6ceb9690746377  MBVSV-Sangam-Android-arm64.apk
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

### What 1.1.0 adds on the phone (no module, setting or record changed)

Everything below lives in `android-mobile.css`, `android-mobile.js` and `MainActivity.java`, so
the PC build behaves exactly as before.

- **Hardware back button** — closes the drawer, returns to the dashboard, then "Press back again
  to exit". Cordova was swallowing the key, so back used to do nothing at all.
- **Share sheet** — an export is saved to `Downloads/Sangam/` and the snackbar offers *Share*, so
  the Excel/CSV file can go straight to WhatsApp, Drive or mail. `SangamAndroid.share(title, text)`
  is available for future screens.
- **Print any report** — report buttons that build their table in a separate window used to
  navigate the whole app away; that HTML is now handed to the Android print service.
- **External links open the phone's apps** — WhatsApp wishes (`api.whatsapp.com`), `tel:`,
  `mailto:` and maps links no longer load inside the app.
- **Offline-safe photos** — a member photo that is a remote URL (the old
  `via.placeholder.com/...` rows) is replaced by a local avatar instead of a broken image and a
  request that can never finish.
- **Long lists stay responsive** — photos in the member/payment tables attach only as their row
  scrolls into view, and off-screen rows skip layout/paint.
- **Motion** — page transitions, staggered cards and drawer items, press feedback on buttons and
  rows, drawer spring, modal sheet rise, snackbar slide-in. All of it is switched off
  automatically when the system animation setting is off (`prefers-reduced-motion`).
- **No network at startup** — the Google Fonts `@import` is stripped from the packaged CSS (it
  used to block the first paint while the request timed out) and the system font/Tamil face is
  used instead.
- **No font boosting, no 300 ms tap delay, notch-safe layout** — text scale pinned, `touch-action:
  manipulation`, `safe-area-inset-*` padding for the status bar, gesture bar and camera cut-outs,
  and a header action row that fits 320–480 px screens.

## How it works

```
Android WebView (React UI + android-mobile.js)
        │  HTTP on 127.0.0.1:5050
        ▼
Express API (existing server.js, Node.js Mobile runtime)
        │
        ▼
SQLite (sql.js/WASM) ──► app-private database file
```

- The Node.js server is embedded with **Node.js for Mobile Apps** (Node 12).
- `sqlite3` is replaced by a small `node_modules/sqlite3` shim that implements the
  node-sqlite3 driver API over `sql.js`. The PC `db.js`/`server.js` logic is unchanged.
- On first launch the app copies the bundled seed database and uploads into its private
  data directory. Later launches continue with the user's own data.
- On-device data path: `/data/data/com.mbvsv.sangam/files/data/`
  (`database.sqlite`, `uploads/`, `backups/`).
- The seed database comes from **`data/database.sqlite`** — the one shared snapshot tracked in git
  (see [One tree, one database](README.md#one-tree-one-database-main--system-ver--android-ver)).
  `npm run sync:data` refreshes the copy this build reads from.

### Two runtime rules the phone imposes

1. **Node 12 syntax only.** `nodejs-mobile` runs Node 12, so `??`, `?.`, `String.replaceAll`,
   `Array.at`, `Object.hasOwn` … are `SyntaxError`s that kill the app on launch with no visible
   message. `npm run check:android` (`scripts/android-compat.js`) rejects them, and
   `build-android-assets.mjs` runs the same check on the exact files it ships.
   This is why the shim's `sql.js` is pinned to `1.8.0`: `1.17.0` ships ES2020 output that Node 12
   cannot parse (`Unexpected token '='` while opening the database).
2. **No network dependency in the bundle.** Fonts are local, and assets are served from the
   embedded server only.

## Mobile-specific additions

- Responsive phone layout with a slide-out navigation drawer and tap feedback.
- Login is always shown before the application interface.
- `window.print()` and report print-windows route to the Android print service.
- Blob exports are intercepted and saved to `Downloads/Sangam/` using MediaStore (no storage
  permission needed on Android 10+).
- Native Android file picker is used for member photos and import files.
- Cleartext localhost traffic is explicitly allowed only for the embedded server.

## Rebuilding

Prerequisites (this machine):

- `tools/jdk-17.0.21.1+2` (JDK 17)
- `tools/sdk` (Android SDK 32, build-tools 32.0.0, NDK 25.1.8937393, CMake)
- `/d/gradle-7.4.2` (Gradle 7.4.2)
- Node 18 for the Cordova CLI
- A Cordova project with `nodejs-mobile-cordova` — this repo keeps the toolchain + keystore in
  `D:/Git/MBVSV Apk/`, and the build script writes the prepared assets straight into it.

Commands (from this repository):

```bash
export JAVA_HOME="D:/Git/MBVSV Apk/tools/jdk-17.0.21.1+2"
export ANDROID_HOME="D:/Git/MBVSV Apk/tools/sdk"
export PATH="/d/gradle-7.4.2/bin:$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH"

# 1. build the React UI and the embedded Node project (patched + syntax-checked)
npm run build
npm run check:android
MBVSV_ANDROID_PROJECT="D:/Git/MBVSV Apk/SangamMobile" node build-android-assets.mjs

# 2. compile the APK (Cordova CLI must run on Node 18 in this setup)
cd "D:/Git/MBVSV Apk/SangamMobile"
/tmp/node18/node-v18.20.8-win-x64/node.exe \
  "D:/Git/MBVSV Apk/node_modules/cordova/bin/cordova" \
  build android --release -- --packageType=apk

# 3. publish the artifacts
cd "D:/Git/MBVSV Apk"
cp SangamMobile/platforms/android/app/build/outputs/apk/release/app-release.apk \
   MBVSV-Sangam-Android.apk
sha256sum MBVSV-Sangam-Android.apk > MBVSV-Sangam-Android.apk.sha256
```

The smaller modern-only APK is the same build with `SANGAM_ABIS=arm64-v8a` in front of the
Cordova command (default is the universal `armeabi-v7a,arm64-v8a,x86,x86_64`).

### Updating the bundled data

1. From the repository root run `npm run sync:data` (captures the live PC database into
   `data/database.sqlite`).
2. Run `node build-android-assets.mjs` with `MBVSV_ANDROID_PROJECT` set (see above).
3. Bump `version`/`android-versionCode` in `SangamMobile/config.xml`.
4. Rebuild the APK.

On an already-installed app, existing on-device data is preserved. To force the new seed
database to be used, clear the app's storage or uninstall/reinstall (this deletes on-device
changes).

## Signing

The release APK is signed with `sangam-release.keystore` (kept outside this repository, in
`D:/Git/MBVSV Apk/`).

- Keystore: `sangam-release.keystore`
- Alias: `sangam`
- Store/key password: `Sangam@2026`
- Signing config: `SangamMobile/platforms/android/release-signing.properties`

Keep this keystore safe. Every future update must be signed with the same key — the certificate
for 1.0.0 and 1.1.0 is identical (`SHA-256 6de73d29…ef18d`).

## Verified

Static checks (every build):

- `npm run check:android` — no post-Node-12 syntax in the shipped backend.
- `build-android-assets.mjs` — every backend patch anchor must match, `sql.js` runtime files must
  exist, remote font imports must be gone, `android-mobile.js` must parse.
- `apksigner verify` — applies the expected MBVSV certificate.

Backend on the Android stack (`server.js` + `db.js` + `knex` + the `sql.js` shim, no
`node-sqlite3`): 31/31 API checks pass, including create/update/delete for members, fees and
events, backup create/download/delete, path-traversal rejection and the new 400 responses for
missing fields.

Phone UI in a 320–540 px browser viewport: 16/16 checks (login, drawer, navigation, no horizontal
overflow at 320/360/393/412/480/540 px, back navigation, theme switch) and 14/14 checks of
`android-mobile.js` (drawer, back, photo deferral, offline avatar fallback, no page errors).

Android 12 x86_64 emulator (release APK):

- Installs and launches; the embedded server starts (`Backend server is running on
  http://localhost:5050`).
- Login gate appears first, login succeeds, dashboard shows the seeded 271 members.
- Drawer opens, member list renders, hardware back returns to the dashboard.
- Excel export lands in `Downloads/Sangam/Members_List_<date>.xlsx` and the Share action appears.

## Android source branch (`android-ver`)

This branch is the source snapshot for the Android release. Layout:

| Path | Purpose |
| --- | --- |
| `SangamMobile/` | Cordova Android project (config + splash) |
| `data/` | The single shared database snapshot tracked in git |
| `prototype/` | Backend package used by the phone build + `sqlite3` WASM shim |
| `frontend-dist/` | Built React UI copied into the Android app |
| `android-mobile.css` | Phone layout, motion and touch rules |
| `android-mobile.js` | Phone behaviour (print, share, drawer, back, lazy photos) |
| `android-overrides/` | `MainActivity.java` + Gradle overrides |
| `build-android-assets.mjs` | Generates the embedded Node project and patches it |
| `scripts/android-compat.js` | Rejects syntax the Node 12 runtime cannot parse |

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

## Known limits

- The member/payment API returns member photos inline as base64 (about 15 MB for 271 members).
  Parsing that payload is the slowest step on a phone; photos are now attached to the page only as
  rows become visible, which removes the multi-second freeze, but the payload itself is unchanged.
  Moving photos to files served by `/uploads` would cut it by ~95% and is the next sensible step.
- The x86 emulator used for verification has no GPU acceleration, so animation smoothness must be
  judged on a real device.

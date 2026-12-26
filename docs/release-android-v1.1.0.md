# MBVSV Sangam — Android 1.1.0

The same Sangam Management System that runs on the PC, offline on a phone: the same React UI,
the same Express API and the same SQLite data, with no PC or internet needed after install.

## Which file do I install?

| File | Size | Architectures | Use it for |
| --- | --- | --- | --- |
| `MBVSV-Sangam-Android.apk` | 184 MB | armeabi-v7a, arm64-v8a, x86, x86_64 | **Universal** — installs on any Android 7.0+ phone or tablet |
| `MBVSV-Sangam-Android-arm64.apk` | 70 MB | arm64-v8a | Modern phones/tablets only — much smaller download |

Copy the APK to the phone and open it (allow **Install from this source** when Android asks), or
`adb install -r MBVSV-Sangam-Android.apk`.

- Package `com.mbvsv.sangam`, version `1.1.0` (versionCode `10100`)
- Minimum Android 7.0 (API 24), target Android 12 (API 32)
- Signed with the same `sangam-release.keystore` as 1.0.0
  (SHA-256 `6de73d29…ef18d`), so 1.1.0 installs **over** an existing installation and keeps the
  user's data.
- SHA-256 checksums: `MBVSV-Sangam-Android.apk.sha256`

## What 1.1.0 adds on the phone

No module, setting or record changed — everything below lives in `android-mobile.css`,
`android-mobile.js` and `MainActivity.java`, so the PC build behaves exactly as before.

- **Hardware back button** — closes the drawer, returns to the dashboard, then "Press back again
  to exit". Cordova was swallowing the key, so back did nothing at all.
- **Share sheet** — an export is saved to `Downloads/Sangam/` and the snackbar offers *Share*, so
  the Excel/CSV file goes straight to WhatsApp, Drive or mail.
- **Print any report** — report buttons that built their table in a separate window used to
  navigate the whole app away; that HTML is now handed to the Android print service.
- **External links open the phone's apps** — WhatsApp wishes (`api.whatsapp.com`), `tel:`,
  `mailto:` and maps links no longer load inside the app.
- **Offline-safe photos** — a member photo that is a remote URL is replaced by a local avatar
  instead of a broken image and a request that can never finish.
- **Long lists stay responsive** — photos attach only as their row scrolls into view, and
  off-screen rows skip layout/paint.
- **Motion** — page transitions, staggered cards and drawer items, press feedback, drawer spring,
  modal sheet rise, snackbar slide-in — all switched off automatically when the system animation
  setting is off (`prefers-reduced-motion`).
- **No network at startup** — the Google Fonts `@import` is stripped from the packaged CSS (it
  used to block first paint while the request timed out).
- **No font boosting, no 300 ms tap delay, notch-safe layout** — text scale pinned,
  `touch-action: manipulation`, `safe-area-inset-*` padding, header actions that fit 320–480 px.

## Verified on the emulator

- Clean launch → login → dashboard, no white screen and no network request.
- Hardware back: drawer → dashboard → exit, log `page consumed back: true`.
- Excel export saved as `Members_List_2026-12-26.xlsx` into `Downloads/Sangam/` with a working
  SHARE action.
- Both APKs report the 1.0.0 signing certificate digest, so the upgrade path is intact.

## Checks that ran before this build

- `npm run check:android` — no post-Node-12 syntax in the shipped files (nodejs-mobile is Node 12,
  where `??`/`?.`/`replaceAll` are fatal SyntaxErrors with no visible message).
- `npm run check:data` — every flavour's database copy matches the canonical
  `data/database.sqlite`.
- `npm run check:security` — 10 ok, 5 warn, 0 fail.
- `npm run build` (client) and `node --check` on the server.
- Desktop API smoke test: `/api/health` → `{"ok":true,"platform":"desktop"}`,
  login returns a token, unauthenticated `/api/members` returns 401.

See [ANDROID.md](../ANDROID.md) for the rebuild procedure and the signing details.

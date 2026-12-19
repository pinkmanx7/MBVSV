#!/usr/bin/env node
/**
 * One database for every flavour.
 *
 * `data/database.sqlite` is the only database file tracked in git. The desktop
 * app, the packaged system bundle and the Android APK all read their seed copy
 * from here, so a change captured once shows up everywhere.
 *
 * Usage
 *   npm run sync:data              # capture the live DB -> data/ -> every flavour
 *   npm run sync:data -- --from-snapshot   # distribute data/ without capturing
 *   npm run sync:data -- --check   # verify only, exit 1 when a copy is stale
 *   npm run sync:data -- --zips    # also rebuild the two data-pack zips
 *   npm run sync:data -- --target "D:/some/app-data"
 *
 * Extra flavour folders can also come from the MBVSV_DATA_TARGETS environment
 * variable (separated by the platform path delimiter).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const liveDb = path.join(root, 'database.sqlite');
const canonicalDb = path.join(root, 'data', 'database.sqlite');
const uploadsSource = path.join(root, 'uploads');
const backupDir = path.join(root, 'backups');

const args = process.argv.slice(2);
const has = (flag) => args.includes(flag);
const fromSnapshot = has('--from-snapshot');
const checkOnly = has('--check');
const wantZips = has('--zips');

const explicitTargets = [];
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--target' && args[i + 1]) explicitTargets.push(args[i + 1]);
}

const defaultTargets = [path.join(root, 'app-data'), path.join(root, 'system-data')];
const envTargets = (process.env.MBVSV_DATA_TARGETS || '')
  .split(path.delimiter)
  .map((value) => value.trim())
  .filter(Boolean);

const targets = [...new Set([...defaultTargets, ...envTargets, ...explicitTargets])];

const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
const short = (hash) => hash.slice(0, 12);

const log = (message) => console.log(`[sync-data] ${message}`);
const fail = (message) => {
  console.error(`[sync-data] ERROR: ${message}`);
  process.exit(1);
};

/* -------------------------------------------------------------------------- */
/* 1. Capture the live database into data/                                     */
/* -------------------------------------------------------------------------- */

const checkDatabase = (file) => {
  // eslint-disable-next-line global-require
  const sqlite3 = require('sqlite3');
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(file, sqlite3.OPEN_READONLY, (err) => {
      if (err) return reject(err);
    });
    db.get('PRAGMA integrity_check', (err, row) => {
      if (err) return reject(err);
      const integrity = row && Object.values(row)[0];
      db.all('PRAGMA foreign_key_check', (fkErr, fkRows) => {
        db.close();
        if (fkErr) return reject(fkErr);
        resolve({ integrity, fkViolations: (fkRows || []).length });
      });
    });
  });
};

const capture = async () => {
  if (!fs.existsSync(liveDb)) {
    fail(`no live database at ${liveDb} - run the app once, or pass --from-snapshot`);
    return;
  }
  const result = await checkDatabase(liveDb);
  if (result.integrity !== 'ok') fail(`live database failed integrity_check: ${result.integrity}`);
  if (result.fkViolations > 0) fail(`live database has ${result.fkViolations} foreign key violation(s)`);
  log(`live database verified (integrity ok, 0 FK violations, ${mb(fs.statSync(liveDb).size)})`);

  const liveHash = sha(liveDb);
  const currentHash = fs.existsSync(canonicalDb) ? sha(canonicalDb) : null;

  if (liveHash === currentHash) {
    log('data/database.sqlite is already identical to the live database');
    return;
  }

  if (currentHash) {
    fs.mkdirSync(backupDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const backup = path.join(backupDir, `data-snapshot-${stamp}.sqlite`);
    fs.copyFileSync(canonicalDb, backup);
    log(`previous snapshot saved to ${path.relative(root, backup)}`);
  }

  fs.mkdirSync(path.dirname(canonicalDb), { recursive: true });
  fs.copyFileSync(liveDb, canonicalDb);
  log(`captured live database into data/database.sqlite (${short(liveHash)})`);
};

/* -------------------------------------------------------------------------- */
/* 2. Distribute it to every flavour folder                                    */
/* -------------------------------------------------------------------------- */

const copyUploads = (targetDir) => {
  if (!fs.existsSync(uploadsSource)) return 0;
  const destination = path.join(targetDir, 'uploads');
  fs.mkdirSync(destination, { recursive: true });
  let copied = 0;
  for (const entry of fs.readdirSync(uploadsSource, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const from = path.join(uploadsSource, entry.name);
    const to = path.join(destination, entry.name);
    if (fs.existsSync(to) && sha(to) === sha(from)) continue;
    fs.copyFileSync(from, to);
    copied += 1;
  }
  return copied;
};

const distribute = () => {
  if (!fs.existsSync(canonicalDb)) fail('data/database.sqlite is missing - run `npm run sync:data` first');
  const canonicalHash = sha(canonicalDb);
  const canonicalSize = fs.statSync(canonicalDb).size;

  for (const target of targets) {
    const dbPath = path.join(target, 'database.sqlite');
    const exists = fs.existsSync(dbPath);
    const same = exists && sha(dbPath) === canonicalHash;

    if (checkOnly) {
      console.log(
        `  ${same ? 'OK  ' : 'STALE'}  ${path.relative(root, dbPath) || dbPath}` +
          (exists ? `  ${short(sha(dbPath))}` : '  (missing)')
      );
      continue;
    }

    if (!same) {
      fs.mkdirSync(target, { recursive: true });
      fs.copyFileSync(canonicalDb, dbPath);
      log(`copied database -> ${path.relative(root, target) || target}`);
    }
    const uploads = copyUploads(target);
    if (uploads) log(`copied ${uploads} upload file(s) -> ${path.relative(root, target) || target}`);
  }

  return { canonicalHash, canonicalSize };
};

/* -------------------------------------------------------------------------- */
/* 3. Optional: rebuild the distributable data packs                           */
/* -------------------------------------------------------------------------- */

const rebuildZip = (zipPath) => {
  if (checkOnly || !wantZips) return;
  const dir = path.dirname(zipPath);
  if (!fs.existsSync(dir)) {
    log(`skipped ${path.basename(zipPath)} (folder ${path.relative(root, dir)} does not exist)`);
    return;
  }
  if (process.platform !== 'win32') {
    log(`skipped ${path.basename(zipPath)} (zip rebuild needs Windows Compress-Archive)`);
    return;
  }
  const staging = path.join(dir, '.sync-data-staging');
  fs.rmSync(staging, { recursive: true, force: true });
  fs.mkdirSync(staging, { recursive: true });
  fs.copyFileSync(canonicalDb, path.join(staging, 'database.sqlite'));
  if (fs.existsSync(uploadsSource)) {
    fs.cpSync(uploadsSource, path.join(staging, 'uploads'), { recursive: true });
  }
  fs.rmSync(zipPath, { force: true });
  execFileSync('powershell', [
    '-NoProfile',
    '-Command',
    `Compress-Archive -Path '${path.join(staging, '*')}' -DestinationPath '${zipPath}' -CompressionLevel Optimal`
  ], { stdio: 'inherit' });
  fs.rmSync(staging, { recursive: true, force: true });
  log(`rebuilt ${path.relative(root, zipPath)} (${mb(fs.statSync(zipPath).size)})`);
};

/* -------------------------------------------------------------------------- */

(async () => {
  console.log(`[sync-data] mode: ${checkOnly ? 'check' : fromSnapshot ? 'distribute' : 'capture + distribute'}`);

  if (!checkOnly && !fromSnapshot) await capture();
  const summary = distribute();

  const ok = !checkOnly || targets.every((target) => {
    const dbPath = path.join(target, 'database.sqlite');
    return fs.existsSync(dbPath) && sha(dbPath) === summary.canonicalHash;
  });

  if (checkOnly) {
    const canonicalHash = summary.canonicalHash;
    console.log(`[sync-data] canonical data/database.sqlite ${short(canonicalHash)} (${mb(summary.canonicalSize)})`);
    if (!ok) fail('one or more flavour copies are stale - run `npm run sync:data`');
    log('all flavour copies match the canonical database');
    return;
  }

  // The system pack lives in this repository, the Android pack next to the
  // android build workspace (a sibling folder). Only the ones that exist are
  // rebuilt, so the script stays portable.
  for (const zipPath of [
    path.join(root, 'MBVSV-System-Data-v1.0.0.zip'),
    path.join(root, 'MBVSV Apk', 'MBVSV-Android-Data-v1.0.0.zip'),
    path.join(root, '..', 'MBVSV Apk', 'MBVSV-Android-Data-v1.0.0.zip'),
    path.join(root, '..', 'MBVSV-android', 'MBVSV-Android-Data-v1.0.0.zip')
  ]) {
    rebuildZip(zipPath);
  }

  const canonicalHash = summary.canonicalHash;
  console.log(`[sync-data] canonical data/database.sqlite ${short(canonicalHash)} (${mb(summary.canonicalSize)})`);
  for (const target of targets) {
    const dbPath = path.join(target, 'database.sqlite');
    const hash = fs.existsSync(dbPath) ? sha(dbPath) : 'missing';
    console.log(`  ${hash === canonicalHash ? 'OK   ' : 'STALE'}  ${path.relative(root, dbPath) || dbPath}  ${short(hash)}`);
  }
  if (!targets.every((t) => fs.existsSync(path.join(t, 'database.sqlite')) && sha(path.join(t, 'database.sqlite')) === canonicalHash)) {
    fail('a flavour copy does not match the canonical database');
  }
  log('done - every flavour now uses the same database');
})().catch((err) => fail(err.message));

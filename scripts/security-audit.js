#!/usr/bin/env node
/**
 * Read-only security audit for the Sangam Management System.
 *
 * Checks:
 *   1. Every account stores a bcrypt hash, never plaintext.
 *   2. Whether known bootstrap passwords are still in use.
 *   3. Shipped bundles do not pre-fill credentials in the login form.
 *   4. Password inputs are masked (type="password" is the default state).
 *   5. The backup remote is reachable and how far each remote has drifted.
 *
 * Usage: node scripts/security-audit.js [--json]
 * Exit code 1 when any FAIL is reported.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const BCRYPT_RE = /^\$2[aby]\$\d{2}\$/;
const KNOWN_DEFAULTS = ['admin123', 'password', '123456'];
const BUNDLE_DIRS = ['client/dist/assets', 'frontend-dist/assets'];
const PAGE_GLOBS = ['client/src/pages'];

const results = [];
const record = (level, area, message) => results.push({ level, area, message });

function git(args) {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

async function auditDatabase() {
  let sqlite3;
  let bcrypt;
  try {
    sqlite3 = require(path.join(ROOT, 'node_modules', 'sqlite3'));
    bcrypt = require(path.join(ROOT, 'node_modules', 'bcryptjs'));
  } catch (err) {
    record('WARN', 'database', `sqlite3/bcryptjs unavailable (${err.code || err.message})`);
    return;
  }

  const dbFile = path.join(ROOT, 'database.sqlite');
  if (!fs.existsSync(dbFile)) {
    record('WARN', 'database', 'database.sqlite not found - skipping credential checks');
    return;
  }

  const rows = await new Promise((resolve) => {
    const db = new sqlite3.Database(dbFile, sqlite3.OPEN_READONLY);
    db.all('select id, username, role, password_hash from users', (err, data) => {
      db.close();
      if (err) resolve(null);
      else resolve(data);
    });
  });

  if (!rows) {
    record('FAIL', 'database', 'could not read the users table');
    return;
  }
  record('PASS', 'database', `${rows.length} account(s) stored in the local database`);

  for (const user of rows) {
    const hash = user.password_hash || '';
    if (!BCRYPT_RE.test(hash)) {
      record('FAIL', 'database', `account "${user.username}" does not store a bcrypt hash`);
      continue;
    }
    const cost = Number(hash.split('$')[2]);
    if (cost < 10) {
      record('FAIL', 'database', `account "${user.username}" uses a weak bcrypt cost (${cost} < 10)`);
    }
    for (const candidate of KNOWN_DEFAULTS) {
      if (await bcrypt.compare(candidate, hash)) {
        record('WARN', 'database', `account "${user.username}" still uses the bootstrap password "${candidate}" - change it from Settings`);
        break;
      }
    }
  }
}

function auditBundles() {
  for (const dir of BUNDLE_DIRS) {
    const full = path.join(ROOT, dir);
    if (!fs.existsSync(full)) {
      record('WARN', 'bundle', `${dir} not present (nothing shipped from it)`);
      continue;
    }
    const files = fs.readdirSync(full).filter((f) => f.endsWith('.js'));
    let hits = 0;
    for (const file of files) {
      const text = fs.readFileSync(path.join(full, file), 'utf8');
      if (text.includes('admin123')) hits += 1;
    }
    if (hits > 0) {
      record('FAIL', 'bundle', `${dir}: ${hits} bundle(s) contain the bootstrap password literal - rebuild the client`);
    } else {
      record('PASS', 'bundle', `${dir}: no credential literals in ${files.length} bundle(s)`);
    }
  }
}

function auditLoginSource() {
  const loginFile = path.join(ROOT, 'client', 'src', 'pages', 'Login.jsx');
  if (!fs.existsSync(loginFile)) {
    record('WARN', 'source', 'client/src/pages/Login.jsx not found');
    return;
  }
  const source = fs.readFileSync(loginFile, 'utf8');

  const prefilled = /useState\(\s*'(admin|admin123|password)'\s*\)/.test(source);
  if (prefilled) {
    record('FAIL', 'source', 'login form pre-fills a credential in useState()');
  } else {
    record('PASS', 'source', 'login form starts empty');
  }

  const maskedByDefault = /type=\{showPassword \? 'text' : 'password'\}/.test(source);
  if (maskedByDefault) {
    record('PASS', 'source', 'password input is masked until the user reveals it');
  } else {
    record('FAIL', 'source', 'password input is not masked by default');
  }

  if (/autoComplete="current-password"/.test(source)) {
    record('PASS', 'source', 'password field opts into password-manager autofill');
  } else {
    record('WARN', 'source', 'password field is missing autoComplete="current-password"');
  }

  for (const dir of PAGE_GLOBS) {
    const full = path.join(ROOT, dir);
    if (!fs.existsSync(full)) continue;
    for (const file of fs.readdirSync(full).filter((f) => f.endsWith('.jsx'))) {
      const text = fs.readFileSync(path.join(full, file), 'utf8');
      if (/type="text"[^>]*\bvalue=\{[^}]*[Pp]assword\}/.test(text)) {
        record('FAIL', 'source', `${file} renders a password value in a plain text input`);
      }
    }
  }
}

function auditRemotes() {
  const remotes = git(['remote']);
  if (!remotes) {
    record('WARN', 'git', 'git metadata unavailable');
    return;
  }
  const names = remotes.split('\n').filter(Boolean);
  record('PASS', 'git', `remotes: ${names.join(', ')}`);

  const local = git(['rev-parse', '--short', 'HEAD']);
  for (const name of names) {
    const sha = git(['rev-parse', '--short', `${name}/main`]);
    if (!sha) {
      record('WARN', 'git', `${name}/main has never been fetched`);
      continue;
    }
    const counts = git(['rev-list', '--left-right', '--count', `HEAD...${name}/main`]);
    const [ahead, behind] = (counts || '0\t0').split(/\s+/);
    record(
      ahead === '0' && behind === '0' ? 'PASS' : 'WARN',
      'git',
      `${name}/main @ ${sha}: HEAD is ${ahead} ahead, ${behind} behind (HEAD @ ${local})`
    );
  }
}

function auditBackupRemote() {
  const url = git(['remote', 'get-url', 'mbvsv']);
  if (!url) {
    record('WARN', 'backup', 'no mbvsv backup remote configured');
    return;
  }
  record('PASS', 'backup', `mbvsv -> ${url}`);
  const reachable = git(['ls-remote', '--heads', 'mbvsv', 'main']);
  record(
    reachable === null ? 'WARN' : 'PASS',
    'backup',
    reachable === null ? 'mbvsv is unreachable right now (offline backup still valid)' : 'mbvsv is reachable'
  );
  if (reachable) {
    const remoteSha = (reachable.split(/\s+/)[0] || '').slice(0, 7);
    record('PASS', 'backup', `mbvsv/main is at ${remoteSha}`);
  }
}

async function main() {
  await auditDatabase();
  auditLoginSource();
  auditBundles();
  auditRemotes();
  auditBackupRemote();

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2));
  } else {
    const icons = { PASS: '  ok  ', WARN: ' warn ', FAIL: ' FAIL ' };
    console.log('\nSangam security audit\n--------------------');
    for (const r of results) {
      console.log(`[${icons[r.level]}] ${r.area.padEnd(8)} ${r.message}`);
    }
    const fail = results.filter((r) => r.level === 'FAIL').length;
    const warn = results.filter((r) => r.level === 'WARN').length;
    console.log(`\n${results.length - fail - warn} ok, ${warn} warn, ${fail} fail\n`);
  }

  process.exit(results.some((r) => r.level === 'FAIL') ? 1 : 0);
}

main().catch((err) => {
  console.error('audit crashed:', err);
  process.exit(1);
});

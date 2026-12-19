import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const pcRepo = process.env.MBVSV_PC_REPO || path.join(root, '..', 'MBVSV');
const proto = path.join(root, 'prototype');
const project = path.join(root, 'SangamMobile');
const nodeProject = path.join(project, 'www', 'nodejs-project');
const www = path.join(project, 'www');

const rm = (p) => fs.rmSync(p, { recursive: true, force: true });
const mkdir = (p) => fs.mkdirSync(p, { recursive: true });

console.log('Preparing node project at', nodeProject);
rm(nodeProject);
mkdir(nodeProject);

// Copy the validated prototype backend (without its test DB/logs).
for (const file of ['server.js', 'db.js', 'package.json']) {
  fs.copyFileSync(path.join(proto, file), path.join(nodeProject, file));
}
if (!fs.existsSync(path.join(proto, 'node_modules'))) {
  console.error('Run `npm install` inside prototype/ first.');
  process.exit(1);
}
fs.cpSync(path.join(proto, 'node_modules'), path.join(nodeProject, 'node_modules'), {
  recursive: true, dereference: true
});
fs.cpSync(path.join(proto, 'sqlite3-shim'), path.join(nodeProject, 'sqlite3-shim'), {
  recursive: true, dereference: true
});
// Ensure node_modules/sqlite3 is a real shim directory (not a file: symlink).
rm(path.join(nodeProject, 'node_modules', 'sqlite3'));
fs.cpSync(path.join(nodeProject, 'sqlite3-shim'), path.join(nodeProject, 'node_modules', 'sqlite3'), {
  recursive: true, dereference: true
});

// Copy the production frontend.
mkdir(path.join(nodeProject, 'client'));
const frontendDist = fs.existsSync(path.join(pcRepo, 'client', 'dist'))
  ? path.join(pcRepo, 'client', 'dist')
  : path.join(root, 'frontend-dist');
fs.cpSync(frontendDist, path.join(nodeProject, 'client', 'dist'), {
  recursive: true, dereference: true
});

// Seed data: the one shared database + uploads. `data/database.sqlite` is the
// single source of truth tracked in git and refreshed with `npm run sync:data`.
// The app copies this into its private data directory on first run; later runs
// keep the user's own data.
const seed = path.join(nodeProject, 'seed');
mkdir(seed);
const sharedData = path.join(pcRepo, 'data');
const appData = path.join(root, 'app-data');
const seedDb = [
  path.join(sharedData, 'database.sqlite'),
  path.join(appData, 'database.sqlite'),
  path.join(pcRepo, 'database.sqlite')
].find((candidate) => fs.existsSync(candidate));
if (!seedDb) {
  throw new Error('No database found. Run `npm run sync:data` in the repository root first.');
}
const seedUploads = [
  path.join(pcRepo, 'uploads'),
  path.join(appData, 'uploads')
].find((candidate) => fs.existsSync(candidate));
fs.copyFileSync(seedDb, path.join(seed, 'database.sqlite'));
if (fs.existsSync(seedUploads)) {
  fs.cpSync(seedUploads, path.join(seed, 'uploads'), {
    recursive: true, dereference: true
  });
}
mkdir(path.join(seed, 'backups'));

// ---- db.js patch: writable app data directory ----
{
  const p = path.join(nodeProject, 'db.js');
  let s = fs.readFileSync(p, 'utf8');
  s = s.replace("const knex = require('knex');\nconst path = require('path');\nconst bcrypt = require('bcryptjs');\n\nconst dbPath = process.pkg\n  ? path.join(path.dirname(process.execPath), 'database.sqlite')\n  : path.join(__dirname, 'database.sqlite');",
`const knex = require('knex');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const IS_ANDROID = process.env.SANGAM_MOBILE === '1';
const dataDir = process.env.SANGAM_DATA_DIR || (IS_ANDROID ? path.join(__dirname, '..', '..', 'data') : __dirname);
if (IS_ANDROID && !fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const dbPath = process.pkg
  ? path.join(path.dirname(process.execPath), 'database.sqlite')
  : path.join(dataDir, 'database.sqlite');`);
  fs.writeFileSync(p, s);
}

// ---- server.js patch: Android storage + backup fallbacks + health ----
{
  const p = path.join(nodeProject, 'server.js');
  let s = fs.readFileSync(p, 'utf8');
  s = s.replace("const { db, initDb, reconnectDb } = require('./db');",
                "const { db, initDb, reconnectDb, dbPath } = require('./db');");
  s = s.replace("const JWT_SECRET = process.env.JWT_SECRET || 'SANGAM_SECRET_2026_KEY_VAL';",
`const JWT_SECRET = process.env.JWT_SECRET || 'SANGAM_SECRET_2026_KEY_VAL';
const IS_ANDROID = process.env.SANGAM_MOBILE === '1';
const dataDir = process.env.SANGAM_DATA_DIR || (IS_ANDROID ? path.join(__dirname, '..', '..', 'data') : __dirname);`);
  s = s.replace("const uploadsDir = process.pkg\n  ? path.join(path.dirname(process.execPath), 'uploads')\n  : path.join(__dirname, 'uploads');",
`const uploadsDir = IS_ANDROID
  ? path.join(dataDir, 'uploads')
  : (process.pkg ? path.join(path.dirname(process.execPath), 'uploads') : path.join(__dirname, 'uploads'));`);
  s = s.replace("const backupBaseDir = process.pkg\n  ? path.join(path.dirname(process.execPath), 'backups')\n  : path.join(__dirname, 'backups');",
`const backupBaseDir = IS_ANDROID
  ? path.join(dataDir, 'backups')
  : (process.pkg ? path.join(path.dirname(process.execPath), 'backups') : path.join(__dirname, 'backups'));`);
  s = s.replace("const getBackupDir = async () => {\n  try {",
                "const getBackupDir = async () => {\n  if (IS_ANDROID) return backupBaseDir;\n  try {");
  s = s.replaceAll("const baseDir = process.pkg ? path.dirname(process.execPath) : __dirname;",
                   "const baseDir = IS_ANDROID ? dataDir : (process.pkg ? path.dirname(process.execPath) : __dirname);");
  s = s.replaceAll("const srcPath = process.pkg ? path.join(path.dirname(process.execPath), 'database.sqlite') : path.join(__dirname, 'database.sqlite');",
                   "const srcPath = dbPath;");
  s = s.replaceAll("const destPath = process.pkg ? path.join(path.dirname(process.execPath), 'database.sqlite') : path.join(__dirname, 'database.sqlite');",
                   "const destPath = dbPath;");
  s = s.replace("const getDrives = () => {\n  const drives = [];",
                "const getDrives = () => {\n  if (IS_ANDROID) return [dataDir];\n  const drives = [];");
  s = s.replace("app.post('/api/backups/native-browse', authenticateToken, (req, res) => {\n  const { exec } = require('child_process');",
                "app.post('/api/backups/native-browse', authenticateToken, (req, res) => {\n  if (IS_ANDROID) return res.json({ success: true, path: backupBaseDir });\n  const { exec } = require('child_process');");
  s = s.replace("app.post('/api/backups/browse-dirs', authenticateToken, async (req, res) => {\n  let { currentPath } = req.body;\n  try {",
                "app.post('/api/backups/browse-dirs', authenticateToken, async (req, res) => {\n  let { currentPath } = req.body;\n  try {\n    if (IS_ANDROID && !currentPath) {\n      return res.json({ currentPath: dataDir, parentPath: '', isRoot: true, directories: ['backups', 'uploads'] });\n    }");
  s = s.replace("const { exec } = require('child_process');\n\napp.get('/api/backups/choose-folder'",
                "const exec = IS_ANDROID ? null : require('child_process').exec;\n\napp.get('/api/backups/choose-folder'");
  s = s.replace("app.get('/api/backups/choose-folder', authenticateToken, (req, res) => {\n  exec(",
                "app.get('/api/backups/choose-folder', authenticateToken, (req, res) => {\n  if (IS_ANDROID) return res.json({ folderPath: backupBaseDir });\n  exec(");
  s = s.replace("app.get('/api/backups/choose-file', authenticateToken, (req, res) => {\n  exec(",
                "app.get('/api/backups/choose-file', authenticateToken, (req, res) => {\n  if (IS_ANDROID) {\n    const files = fs.existsSync(backupBaseDir) ? fs.readdirSync(backupBaseDir).filter(f => /\\.(db|sqlite)$/i.test(f)) : [];\n    return res.json({ filePath: files.length ? path.join(backupBaseDir, files[files.length - 1]) : null });\n  }\n  exec(");
  s = s.replaceAll("    setTimeout(() => {\n      process.exit(0);\n    }, 1000);",
                   "    if (!IS_ANDROID) {\n      setTimeout(() => { process.exit(0); }, 1000);\n    }");
  s = s.replace("app.post('/api/logs', (req, res) => {",
                "app.get('/api/health', (req, res) => res.json({ ok: true, platform: IS_ANDROID ? 'android' : 'desktop' }));\n\napp.post('/api/logs', (req, res) => {");
  fs.writeFileSync(p, s);
}

// ---- main.js: seed first-run data, then start the existing server ----
fs.writeFileSync(path.join(nodeProject, 'main.js'), `'use strict';
process.env.SANGAM_MOBILE = '1';
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', '..', 'data');
process.env.SANGAM_DATA_DIR = dataDir;
fs.mkdirSync(dataDir, { recursive: true });

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) copyRecursive(path.join(src, entry), path.join(dest, entry));
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

const seed = path.join(__dirname, 'seed');
if (!fs.existsSync(path.join(dataDir, 'database.sqlite')) && fs.existsSync(path.join(seed, 'database.sqlite'))) {
  fs.copyFileSync(path.join(seed, 'database.sqlite'), path.join(dataDir, 'database.sqlite'));
}
if (!fs.existsSync(path.join(dataDir, 'uploads'))) copyRecursive(path.join(seed, 'uploads'), path.join(dataDir, 'uploads'));
fs.mkdirSync(path.join(dataDir, 'backups'), { recursive: true });

console.log('Sangam Android data directory:', dataDir);
require('./server.js');
`);

// ---- Android-only mobile stylesheet + index hook ----
const distDir = path.join(nodeProject, 'client', 'dist');
fs.copyFileSync(path.join(root, 'android-mobile.css'), path.join(distDir, 'android-mobile.css'));
{
  const indexPath = path.join(distDir, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  if (!html.includes('android-mobile.css')) {
    html = html.replace('</head>', '  <link rel="stylesheet" href="/android-mobile.css">\n</head>');
    fs.writeFileSync(indexPath, html);
  }
}

// ---- Cordova splash / bootstrap ----
mkdir(www);
fs.writeFileSync(path.join(www, 'index.html'), `<!doctype html>
<html lang="ta">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <title>MBVSV Sangam</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center;
      background: radial-gradient(circle at 20% 15%, #12315f, #0b1730 55%, #070d18);
      color: #eaf0f8; font-family: system-ui, -apple-system, sans-serif; }
    .splash { width: min(86vw, 390px); text-align: center; }
    .mark { width: 78px; height: 78px; margin: 0 auto 20px; border-radius: 22px;
      display: grid; place-items: center; font-size: 2.2rem;
      background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16);
      box-shadow: 0 18px 50px rgba(0,0,0,.35); }
    h1 { margin: 0; font-size: 1.55rem; letter-spacing: 2px; }
    .sub { margin: 6px 0 28px; font-size: .7rem; letter-spacing: 2.4px; color: #9fb0c7; }
    .bar { height: 5px; border-radius: 999px; background: rgba(255,255,255,.1); overflow: hidden; }
    .bar > i { display: block; height: 100%; width: 40%; border-radius: inherit;
      background: linear-gradient(90deg, #3b82f6, #fbbf24); animation: run 1.4s ease-in-out infinite; }
    @keyframes run { 0% { transform: translateX(-110%); } 100% { transform: translateX(360%); } }
    .status { margin-top: 14px; font-size: .75rem; color: #9fb0c7; min-height: 1.2em; }
    .err { color: #fca5a5; white-space: pre-wrap; }
  </style>
</head>
<body>
  <div class="splash">
    <div class="mark">⚖️</div>
    <h1>MBVSV SANGAM</h1>
    <div class="sub">ANDROID EDITION</div>
    <div class="bar"><i></i></div>
    <div class="status" id="status">Starting local database…</div>
  </div>
  <script src="cordova.js"></script>
  <script>
    (function () {
      var started = false;
      var status = document.getElementById('status');
      function setStatus(text, isError) { status.textContent = text; if (isError) status.className = 'status err'; }
      function onReady() {
        if (started) return; started = true;
        if (!window.nodejs) { setStatus('Node.js runtime is unavailable.', true); return; }
        nodejs.start('main.js', function (err) {
          if (err) setStatus('Could not start local server: ' + err, true);
        });
        setStatus('Starting local server…');
        poll(0);
      }
      function poll(n) {
        if (n > 180) { setStatus('Local server did not start. Please restart the app.', true); return; }
        var xhr = new XMLHttpRequest();
        xhr.open('GET', 'http://127.0.0.1:5050/api/health?_=' + Date.now(), true);
        xhr.timeout = 1500;
        xhr.onload = function () {
          if (xhr.status >= 200 && xhr.status < 300) {
            setStatus('Ready. Opening Sangam…');
            window.location.replace('http://127.0.0.1:5050/');
          } else { setTimeout(function () { poll(n + 1); }, 500); }
        };
        xhr.onerror = xhr.ontimeout = function () { setTimeout(function () { poll(n + 1); }, 500); };
        xhr.send();
      }
      document.addEventListener('deviceready', onReady, false);
    })();
  </script>
</body>
</html>
`);

console.log('Android assets prepared.');

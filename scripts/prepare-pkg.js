#!/usr/bin/env node
/**
 * Prepares the tree for `pkg` (the Windows .exe build).
 *
 * pkg cannot embed native addons (.node files) inside its virtual snapshot, so
 * sqlite3 has to be loaded from a real file next to the executable. This script
 * makes that possible and keeps it reproducible after `npm ci`:
 *
 *   1. patches node_modules/sqlite3/lib/sqlite3-binding.js so that when the app
 *      runs from the packaged executable it loads `node_sqlite3.node` from the
 *      executable's own directory instead of from a bundled node_modules tree;
 *   2. copies the compiled binding to ./node_sqlite3.node, the file the app
 *      expects to find next to SANGAM.exe.
 *
 * Run automatically by `npm run build:exe`.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const shimPath = path.join(root, 'node_modules', 'sqlite3', 'lib', 'sqlite3-binding.js');
const builtBinding = path.join(root, 'node_modules', 'sqlite3', 'build', 'Release', 'node_sqlite3.node');
const targetBinding = path.join(root, 'node_sqlite3.node');

const SHIM = `const path = require('path');
if (process.pkg) {
  const bindingPath = path.join(path.dirname(process.execPath), 'node_sqlite3.node');
  module.exports = require(bindingPath);
} else {
  module.exports = require('bindings')('node_sqlite3.node');
}
`;

const fail = (message) => {
  console.error(`[prepare-pkg] ${message}`);
  process.exit(1);
};

if (!fs.existsSync(shimPath)) {
  fail('node_modules/sqlite3 is missing - run "npm ci" first.');
}

const current = fs.readFileSync(shimPath, 'utf8');
if (current !== SHIM) {
  fs.writeFileSync(shimPath, SHIM);
  console.log('[prepare-pkg] patched node_modules/sqlite3/lib/sqlite3-binding.js');
} else {
  console.log('[prepare-pkg] sqlite3 binding shim already applied');
}

if (!fs.existsSync(builtBinding)) {
  fail('compiled binding not found at node_modules/sqlite3/build/Release/node_sqlite3.node');
}

const incoming = fs.readFileSync(builtBinding);
const existing = fs.existsSync(targetBinding) ? fs.readFileSync(targetBinding) : null;

if (existing && existing.equals(incoming)) {
  console.log('[prepare-pkg] node_sqlite3.node already up to date');
} else {
  if (existing) {
    fs.writeFileSync(`${targetBinding}.bak`, existing);
    console.log('[prepare-pkg] previous node_sqlite3.node saved as node_sqlite3.node.bak');
  }
  fs.copyFileSync(builtBinding, targetBinding);
  console.log(`[prepare-pkg] copied binding (${incoming.length} bytes) to node_sqlite3.node`);
}

// Sanity check: the binding must load through the patched shim for plain node.
try {
  require(targetBinding);
  console.log('[prepare-pkg] binding loads correctly');
} catch (err) {
  fail(`the copied binding does not load: ${err.message}`);
}

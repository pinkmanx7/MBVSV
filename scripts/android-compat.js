#!/usr/bin/env node
'use strict';

/**
 * Android runtime compatibility check.
 *
 * The packaged app runs the same `server.js` / `db.js` on Node.js for Mobile
 * Apps, which is Node 12. The PC app runs them on Node 22, so syntax that Node
 * 22 accepts happily (nullish coalescing, optional chaining, replaceAll, ...)
 * is a SyntaxError on the phone — and because the server is required by
 * `main.js`, that error kills the whole app on launch with no visible message.
 *
 * This script rejects post-Node-12 syntax in the files that ship to Android.
 *
 * Usage:
 *   node scripts/android-compat.js            # check the shipped backend files
 *   node scripts/android-compat.js a.js b.js  # check specific files
 *   require('./android-compat').checkFiles([...])  # from build-android-assets
 */

const fs = require('fs');
const path = require('path');

// Syntax that only became available after Node 12 (V8 7.4).
const RULES = [
  { name: 'nullish coalescing (??)', re: /\?\?/g, since: 'Node 14' },
  { name: 'optional chaining (?.)', re: /\?\.[A-Za-z_$[(\`]/g, since: 'Node 14' },
  { name: 'logical assignment (||=, &&=, ??=)', re: /(?:\|\||&&|\?\?)=/g, since: 'Node 15' },
  { name: 'String.prototype.replaceAll', re: /\.replaceAll\s*\(/g, since: 'Node 15' },
  { name: 'Array.prototype.at', re: /\.at\s*\(\s*-?\d/g, since: 'Node 16.6' },
  { name: 'Object.hasOwn', re: /\bObject\s*\.\s*hasOwn\b/g, since: 'Node 16.9' },
  { name: 'Array.prototype.findLast', re: /\.findLast(?:Index)?\s*\(/g, since: 'Node 18' },
  { name: 'structuredClone', re: /\bstructuredClone\s*\(/g, since: 'Node 17' },
  { name: 'numeric separator (1_000)', re: /\b\d+_\d/g, since: 'Node 12.5' },
  { name: 'private class field (#x)', re: /(?:^|[^\w#])#\w+\s*[=;:(]/g, since: 'Node 12 partial' },
  { name: 'class static block', re: /\bstatic\s*\{/g, since: 'Node 16.4' },
  { name: 'Error.prototype.cause', re: /\bnew\s+\w*Error\s*\([^)]*\{\s*cause\s*:/g, since: 'Node 16.9' },
];

// Blanks out comments, strings and template literal text so that the search
// only sees real code. Line numbers and offsets are preserved.
function stripCommentsAndStrings(source) {
  const out = source.split('');
  let i = 0;
  let state = 'code'; // code | line | block | single | double | template
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];
    if (state === 'code') {
      if (ch === '/' && next === '/') { state = 'line'; out[i] = ' '; out[i + 1] = ' '; i += 2; continue; }
      if (ch === '/' && next === '*') { state = 'block'; out[i] = ' '; out[i + 1] = ' '; i += 2; continue; }
      if (ch === "'") { state = 'single'; out[i] = ' '; i += 1; continue; }
      if (ch === '"') { state = 'double'; out[i] = ' '; i += 1; continue; }
      if (ch === '`') { state = 'template'; out[i] = ' '; i += 1; continue; }
      i += 1;
      continue;
    }
    if (state === 'line') {
      if (ch === '\n') { state = 'code'; i += 1; continue; }
      out[i] = ' ';
      i += 1;
      continue;
    }
    if (state === 'block') {
      if (ch === '*' && next === '/') { state = 'code'; out[i] = ' '; out[i + 1] = ' '; i += 2; continue; }
      if (ch !== '\n') out[i] = ' ';
      i += 1;
      continue;
    }
    if (state === 'single' || state === 'double') {
      const closing = state === 'single' ? "'" : '"';
      if (ch === '\\') { out[i] = ' '; if (i + 1 < out.length) out[i + 1] = ' '; i += 2; continue; }
      if (ch === closing) { state = 'code'; out[i] = ' '; i += 1; continue; }
      if (ch !== '\n') out[i] = ' ';
      i += 1;
      continue;
    }
    // template literal text
    if (ch === '\\') { out[i] = ' '; if (i + 1 < out.length) out[i + 1] = ' '; i += 2; continue; }
    if (ch === '`') { state = 'code'; out[i] = ' '; i += 1; continue; }
    // keep ${ ... } expressions visible
    if (ch === '$' && next === '{') {
      out[i] = ' ';
      out[i + 1] = ' ';
      i += 2;
      let depth = 1;
      while (i < source.length && depth > 0) {
        const c = source[i];
        if (c === '{') depth += 1;
        else if (c === '}') { depth -= 1; if (depth === 0) { out[i] = ' '; i += 1; break; } }
        i += 1;
      }
      continue;
    }
    if (ch !== '\n') out[i] = ' ';
    i += 1;
  }
  return out.join('');
}

function lineOf(source, index) {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i += 1) {
    if (source[i] === '\n') line += 1;
  }
  return line;
}

function checkSource(source) {
  const code = stripCommentsAndStrings(source);
  const problems = [];
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let match;
    while ((match = rule.re.exec(code)) !== null) {
      const line = lineOf(source, match.index);
      const text = source.split('\n')[line - 1] || '';
      problems.push({
        line,
        rule: rule.name,
        since: rule.since,
        snippet: text.trim().slice(0, 120),
      });
      if (match.index === rule.re.lastIndex) rule.re.lastIndex += 1;
    }
  }
  return problems.sort((a, b) => a.line - b.line);
}

function checkFiles(files) {
  const report = [];
  for (const file of files) {
    const source = fs.readFileSync(file, 'utf8');
    for (const problem of checkSource(source)) {
      report.push({ file, ...problem });
    }
  }
  return report;
}

function formatReport(report) {
  return report
    .map((p) => `${p.file}:${p.line}  ${p.rule} (${p.since})\n    ${p.snippet}`)
    .join('\n');
}

module.exports = { checkSource, checkFiles, formatReport, stripCommentsAndStrings, RULES };

if (require.main === module) {
  const repoRoot = path.join(__dirname, '..');
  const defaultFiles = [
    path.join(repoRoot, 'server.js'),
    path.join(repoRoot, 'db.js'),
    path.join(repoRoot, 'prototype', 'server.js'),
    path.join(repoRoot, 'prototype', 'db.js'),
  ];
  const files = process.argv.slice(2).length ? process.argv.slice(2) : defaultFiles;
  const existing = files.filter((file) => fs.existsSync(file));
  const report = checkFiles(existing);
  if (report.length) {
    console.error('Android runtime compatibility problems (nodejs-mobile is Node 12):\n');
    console.error(formatReport(report));
    console.error(`\n${report.length} problem(s) in ${existing.length} file(s).`);
    process.exit(1);
  }
  console.log(`Android runtime compatible: ${existing.length} file(s) checked, no post-Node-12 syntax.`);
}

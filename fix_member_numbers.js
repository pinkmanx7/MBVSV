/**
 * One-off data repair script.
 *
 * Makes the member number (member_no) of every member match the S.No shown in
 * the Members Directory, i.e. the first member in the listing becomes
 * MBVS-0001, the second MBVS-0002, ... The existing order (sorted by member
 * number) is preserved, only the gaps / odd numbers are closed up.
 *
 * Usage:  node fix_member_numbers.js [path/to/database.sqlite]
 * A backup of database.sqlite is written to backups/ before any change, and a
 * mapping of old -> new member numbers is saved alongside it.
 */

const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3');

const PREFIX = 'MBVS-';
const PAD = 4;

const dbPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : (process.pkg
      ? path.join(path.dirname(process.execPath), 'database.sqlite')
      : path.join(__dirname, 'database.sqlite'));

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.join(path.dirname(dbPath), 'backups');
console.log(`Database: ${dbPath}`);
fs.mkdirSync(backupDir, { recursive: true });

function run(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function all(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });
}

const pad = (n) => String(n).padStart(PAD, '0');

function numericPart(memberNo) {
  const match = String(memberNo || '').match(/(\d+)\s*$/);
  return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
}

(async () => {
  // 1. Backup the database
  const backupFile = path.join(backupDir, `database.sqlite.before-renumber-${stamp}.bak`);
  fs.copyFileSync(dbPath, backupFile);
  console.log(`Backup written to: ${backupFile}`);

  const db = new sqlite3.Database(dbPath);
  await run(db, 'PRAGMA foreign_keys = ON');

  // 2. Read members in their current display order (member number asc, id asc)
  const members = await all(db, 'SELECT id, member_no, name_en, name_ta FROM members');
  if (members.length === 0) {
    console.log('No members found - nothing to do.');
    db.close();
    return;
  }

  members.sort((a, b) => {
    const diff = numericPart(a.member_no) - numericPart(b.member_no);
    return diff !== 0 ? diff : a.id - b.id;
  });

  const mapping = members.map((m, idx) => ({
    id: m.id,
    name: m.name_en || m.name_ta || '',
    old_no: m.member_no,
    new_no: `${PREFIX}${pad(idx + 1)}`
  }));

  const unchanged = mapping.filter((m) => m.old_no === m.new_no).length;
  console.log(`Members: ${members.length} | already correct: ${unchanged} | to update: ${members.length - unchanged}`);

  // 3. Renumber inside a transaction. Step A parks every row on a unique
  //    temporary number so the UNIQUE(member_no) constraint is never violated.
  await run(db, 'BEGIN IMMEDIATE');
  try {
    for (const m of mapping) {
      await run(db, 'UPDATE members SET member_no = ? WHERE id = ?', [`TMP-${m.id}`, m.id]);
    }
    for (const m of mapping) {
      await run(db, 'UPDATE members SET member_no = ? WHERE id = ?', [m.new_no, m.id]);
    }
    await run(db, 'COMMIT');
  } catch (err) {
    await run(db, 'ROLLBACK');
    throw err;
  }

  // 4. Persist mapping + verify
  const mappingFile = path.join(backupDir, `member_no_mapping-${stamp}.json`);
  fs.writeFileSync(mappingFile, JSON.stringify(mapping, null, 2));
  console.log(`Old -> new member number mapping saved to: ${mappingFile}`);

  const after = await all(db, 'SELECT id, member_no FROM members');
  after.sort((a, b) => numericPart(a.member_no) - numericPart(b.member_no));

  const bad = after.filter((row, idx) => numericPart(row.member_no) !== idx + 1);
  const dupes = after.length - new Set(after.map((r) => r.member_no)).size;

  console.log('\nVerification:');
  console.log(`  total members        : ${after.length}`);
  console.log(`  first member_no      : ${after[0].member_no}`);
  console.log(`  last member_no       : ${after[after.length - 1].member_no}`);
  console.log(`  S.No mismatches      : ${bad.length}`);
  console.log(`  duplicate member_no  : ${dupes}`);
  console.log(`  result               : ${bad.length === 0 && dupes === 0 ? 'OK - S.No matches member number' : 'FAILED'}`);

  console.log('\nFirst 10 rows:');
  mapping.slice(0, 10).forEach((m, i) => console.log(`  S.No ${i + 1}  ${m.new_no}  (was ${m.old_no})  ${m.name}`));
  console.log('\nLast 5 rows:');
  mapping.slice(-5).forEach((m) => console.log(`  ${m.new_no}  (was ${m.old_no})  ${m.name}`));

  db.close();
})().catch((err) => {
  console.error('Renumber failed:', err.message);
  process.exitCode = 1;
});

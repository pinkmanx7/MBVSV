/**
 * One-off data repair script.
 *
 * 1. Converts every member name that is still written in Tamil script to the
 *    English equivalent, so the stored names are plain English (name_en).
 * 2. Converts company (business_name) values written in Tamil to English.
 * 3. Deactivates executive assignments that point at a member which no longer
 *    exists (orphans left behind by earlier member deletions).
 *
 * Usage:  node convert_tamil_to_english.js [path/to/database.sqlite] [--dry-run]
 *
 * A backup of database.sqlite is written to backups/ before any change and a
 * JSON report of every value that changed is saved next to it. Running the
 * script twice is safe - already-converted data is left untouched.
 */

const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3');

const DRY_RUN = process.argv.includes('--dry-run');

const dbPath = process.argv.slice(2).find((a) => !a.startsWith('--'))
  ? path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')))
  : path.join(__dirname, 'database.sqlite');

const TAMIL = /[\u0B80-\u0BFF]/;
const hasTamil = (v) => typeof v === 'string' && TAMIL.test(v);

// English equivalents for company names that were entered in Tamil script.
const BUSINESS_NAME_MAP = {
  'மகாலட்சுமி ஸ்டோர்': 'MAHALAKSHMI STORE'
};

// Name columns and the English column they should fall back to.
const NAME_PAIRS = [
  ['name_ta', 'name_en'],
  ['spouse_name_ta', 'spouse_name_en'],
  ['father_name', null],
  ['mother_name', null],
  ['spouse_name', 'spouse_name_en'],
  ['initial', null],
  ['spouse_initial', null]
];

const clean = (v) => String(v || '').replace(/\s+/g, ' ').trim();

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

(async () => {
  console.log(`Database: ${dbPath}${DRY_RUN ? '  (DRY RUN - nothing will be written)' : ''}`);
  if (!fs.existsSync(dbPath)) throw new Error(`Database not found: ${dbPath}`);

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(path.dirname(dbPath), 'backups');
  fs.mkdirSync(backupDir, { recursive: true });

  const db = new sqlite3.Database(dbPath);

  const members = await all(db, 'SELECT * FROM members');
  const changes = [];
  const unresolved = [];

  // --- Member name fields ---------------------------------------------------
  for (const m of members) {
    for (const [field, fallbackField] of NAME_PAIRS) {
      const value = m[field];
      if (!hasTamil(value)) continue;

      let replacement = null;
      if (fallbackField && m[fallbackField] && !hasTamil(m[fallbackField])) {
        replacement = clean(m[fallbackField]);
      }

      if (!replacement) {
        unresolved.push({ id: m.id, member_no: m.member_no, field, value });
        continue;
      }

      changes.push({
        table: 'members',
        id: m.id,
        member_no: m.member_no,
        field,
        old: value,
        new: replacement
      });
    }

    // --- Company name -------------------------------------------------------
    if (hasTamil(m.business_name)) {
      const key = clean(m.business_name);
      const mapped = BUSINESS_NAME_MAP[key] || BUSINESS_NAME_MAP[key.toLowerCase()];
      if (mapped) {
        changes.push({
          table: 'members',
          id: m.id,
          member_no: m.member_no,
          field: 'business_name',
          old: m.business_name,
          new: mapped
        });
      } else {
        unresolved.push({ id: m.id, member_no: m.member_no, field: 'business_name', value: m.business_name });
      }
    }
  }

  // --- Orphaned executive assignments --------------------------------------
  const orphanExec = await all(
    db,
    `SELECT * FROM executive_assignments
      WHERE member_id NOT IN (SELECT id FROM members)`
  );
  for (const e of orphanExec) {
    if (String(e.status).toLowerCase() === 'inactive') continue;
    changes.push({
      table: 'executive_assignments',
      id: e.id,
      field: 'status',
      old: e.status,
      new: 'Inactive',
      note: `member_id ${e.member_id} no longer exists`
    });
  }

  console.log(`\nMembers scanned            : ${members.length}`);
  console.log(`Values to convert          : ${changes.filter((c) => c.table === 'members').length}`);
  console.log(`Orphan executive rows      : ${orphanExec.length}`);
  console.log(`Unresolved Tamil values    : ${unresolved.length}`);

  if (changes.length) {
    console.log('\nPlanned changes:');
    changes.forEach((c) => {
      if (c.table === 'members') {
        console.log(`  ${c.member_no} (id ${c.id}) ${c.field}: ${JSON.stringify(c.old)} -> ${JSON.stringify(c.new)}`);
      } else {
        console.log(`  executive_assignments id ${c.id} status: ${c.old} -> ${c.new}  [${c.note}]`);
      }
    });
  }

  if (unresolved.length) {
    console.log('\nCould not convert automatically (needs a human translation):');
    unresolved.forEach((u) => console.log(`  ${u.member_no} (id ${u.id}) ${u.field}: ${JSON.stringify(u.value)}`));
  }

  if (DRY_RUN || changes.length === 0) {
    console.log(`\n${DRY_RUN ? 'Dry run only - no changes written.' : 'Nothing to change.'}`);
    db.close();
    return;
  }

  // --- Backup + write -------------------------------------------------------
  const backupFile = path.join(backupDir, `database.sqlite.before-tamil-to-english-${stamp}.bak`);
  fs.copyFileSync(dbPath, backupFile);
  console.log(`\nBackup written to: ${backupFile}`);

  await run(db, 'BEGIN IMMEDIATE');
  try {
    for (const c of changes) {
      if (c.table === 'members') {
        await run(db, `UPDATE members SET ${c.field} = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [c.new, c.id]);
      } else {
        await run(db, `UPDATE executive_assignments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [c.new, c.id]);
      }
    }
    await run(db, 'COMMIT');
  } catch (err) {
    await run(db, 'ROLLBACK');
    throw err;
  }

  const reportFile = path.join(backupDir, `tamil-to-english-report-${stamp}.json`);
  fs.writeFileSync(reportFile, JSON.stringify({ changes, unresolved }, null, 2));
  console.log(`Change report saved to: ${reportFile}`);

  // --- Verify ---------------------------------------------------------------
  const after = await all(db, 'SELECT * FROM members');
  const stillTamil = [];
  for (const m of after) {
    for (const [field] of NAME_PAIRS) {
      if (hasTamil(m[field])) stillTamil.push({ member_no: m.member_no, field, value: m[field] });
    }
    if (hasTamil(m.business_name)) stillTamil.push({ member_no: m.member_no, field: 'business_name', value: m.business_name });
  }
  const remainingOrphans = await all(
    db,
    `SELECT COUNT(*) c FROM executive_assignments
      WHERE member_id NOT IN (SELECT id FROM members) AND LOWER(status) <> 'inactive'`
  );

  console.log('\nVerification:');
  console.log(`  Tamil left in name / company fields : ${stillTamil.length}`);
  console.log(`  Active orphan executive assignments  : ${remainingOrphans[0].c}`);
  console.log(`  result                              : ${stillTamil.length === 0 && remainingOrphans[0].c === 0 ? 'OK' : 'CHECK REPORT'}`);

  db.close();
})().catch((err) => {
  console.error('Conversion failed:', err.message);
  process.exitCode = 1;
});

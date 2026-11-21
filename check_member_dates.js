const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('d:/ANTIGRAVITY/SANGAM/sangam_final/database.sqlite');

db.all("SELECT id, name_en, dob, dob_certificate, marriage_date FROM members LIMIT 5", [], (err, rows) => {
  if (err) {
    console.error(err);
    return;
  }
  console.log("MEMBERS DATE FORMATS:");
  console.log(rows);
});

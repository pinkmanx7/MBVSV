const sqlite3 = require('sqlite3').verbose();

function checkPhotos(dbPath) {
  return new Promise((resolve) => {
    const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, () => {
      db.all("SELECT id, name_en, photo_url FROM members WHERE id IN (73, 90, 163, 229, 238, 324)", [], (err, rows) => {
        if (err) {
          console.error(err);
        } else {
          rows.forEach(r => {
            console.log(`Member ID: ${r.id} | Name: ${r.name_en} | Photo URL: "${r.photo_url}"`);
          });
        }
        db.close();
        resolve();
      });
    });
  });
}

checkPhotos("d:\\ANTIGRAVITY\\SANGAM\\sangam_final\\database.sqlite");

const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/server.js', 'utf8');
const lines = content.split('\n');
let print = false;
let count = 0;
lines.forEach((line, idx) => {
  if (line.includes("app.get('/api/settings'") || line.includes("app.get('/api/settings")) {
    print = true;
    count = 0;
  }
  if (print) {
    console.log(`${idx+1}: ${line.trim()}`);
    count++;
    if (count > 50) {
      print = false;
    }
  }
});

const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/client/src/pages/Dashboard.jsx', 'utf8');
const lines = content.split('\n');
let print = false;
let count = 0;
lines.forEach((line, idx) => {
  if (line.includes('fetch') || line.includes('/api/reports') || line.includes('summary')) {
    print = true;
    count = 0;
  }
  if (print) {
    console.log(`${idx+1}: ${line.trim()}`);
    count++;
    if (count > 30) {
      print = false;
    }
  }
});

const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/server.js', 'utf8');
const lines = content.split('\n');
let print = false;
let counter = 0;
lines.forEach((line, idx) => {
  if (line.includes('/api/members/ocr')) {
    print = true;
    counter = 0;
  }
  if (print) {
    console.log(`${idx+1}: ${line.trim()}`);
    counter++;
    if (counter > 80) {
      print = false;
    }
  }
});

const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/db.js', 'utf8');
const lines = content.split('\n');
let print = false;
let count = 0;
lines.forEach((line, idx) => {
  if (line.includes('fees_receipt_no_unique') || line.includes('receipt_no') || line.includes('alter') || line.includes('migration')) {
    print = true;
    count = 0;
  }
  if (print) {
    console.log(`${idx+1}: ${line.trim()}`);
    count++;
    if (count > 25) {
      print = false;
    }
  }
});

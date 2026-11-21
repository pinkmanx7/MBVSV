const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/client/src/App.jsx', 'utf8');
const lines = content.split('\n');
let print = false;
let count = 0;
lines.forEach((line, idx) => {
  if (line.includes('token') || line.includes('verify') || line.includes('login') || line.includes('Profile')) {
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

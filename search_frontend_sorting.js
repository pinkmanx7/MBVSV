const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/client/src/pages/Members.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('sort') || line.includes('Sort') || line.includes('order') || line.includes('Order')) {
    if (line.length < 150) {
      console.log(`${idx+1}: ${line.trim()}`);
    }
  }
});

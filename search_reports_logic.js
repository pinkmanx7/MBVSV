const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/client/src/pages/Reports.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('Fee') || line.includes('fee') || line.includes('pending') || line.includes('Pending') || line.includes('receipt') || line.includes('Receipt')) {
    if (line.length < 150) {
      console.log(`${idx+1}: ${line.trim()}`);
    }
  }
});

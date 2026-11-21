const fs = require('fs');
const content = fs.readFileSync('d:\\ANTIGRAVITY\\SANGAM\\client\\src\\pages\\FeeCollection.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('Seal / Stamp') || line.includes('முத்திரை') || line.includes('Vasoolipavar')) {
    console.log(`${idx + 1}: ${line.trim()}`);
  }
});

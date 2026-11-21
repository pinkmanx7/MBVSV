const fs = require('fs');
const content = fs.readFileSync('d:\\ANTIGRAVITY\\SANGAM\\client\\src\\pages\\FeeCollection.jsx', 'utf8');

const lines = content.split('\n');
lines.forEach((line, index) => {
  if (line.includes('logo_path') || line.includes('logo_url')) {
    console.log(`${index + 1}: ${line.trim()}`);
  }
});

const fs = require('fs');
const content = fs.readFileSync('d:\\ANTIGRAVITY\\SANGAM\\client\\src\\pages\\Payments.jsx', 'utf8');

const lines = content.split('\n');
lines.forEach((line, index) => {
  if (line.includes('Receipt') || line.includes('receipt') || line.includes('Received') || line.includes('Print')) {
    console.log(`${index + 1}: ${line.trim()}`);
  }
});

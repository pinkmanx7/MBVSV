const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/client/src/pages/Reports.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('setFinancialYear') || line.includes('setLocalFinancialYear')) {
    console.log(`${idx+1}: ${line.trim()}`);
  }
});

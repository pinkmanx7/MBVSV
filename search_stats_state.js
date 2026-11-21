const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/client/src/pages/Dashboard.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('useState(') && (line.includes('stats') || line.includes('setStats'))) {
    console.log(`${idx+1}: ${line.trim()}`);
  }
});

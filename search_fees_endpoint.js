const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/server.js', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('/api/fees') || line.includes('fees') || line.includes('fee_collection')) {
    if (line.length < 150) {
      console.log(`${idx+1}: ${line.trim()}`);
    }
  }
});

const fs = require('fs');
const content = fs.readFileSync('d:/ANTIGRAVITY/SANGAM/server.js', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('uploadsDir') || line.includes('uploads')) {
    if (line.length < 150) {
      console.log(`${idx+1}: ${line.trim()}`);
    }
  }
});

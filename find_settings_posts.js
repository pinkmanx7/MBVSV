const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.git') && !file.includes('dist')) {
        results = results.concat(walk(file));
      }
    } else {
      if (file.endsWith('.jsx') || file.endsWith('.js')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('d:/ANTIGRAVITY/SANGAM/client/src');
files.forEach((file) => {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('/api/settings')) {
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      if (line.includes('fetch') && line.includes('/api/settings')) {
        console.log(`${file}:${idx + 1}: ${line.trim()}`);
      }
    });
  }
});

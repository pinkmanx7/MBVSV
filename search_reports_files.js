const fs = require('fs');
const path = require('path');

function searchDir(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      searchDir(fullPath);
    } else if (file.includes('Report') || file.includes('report')) {
      console.log(fullPath);
    }
  });
}

searchDir('d:/ANTIGRAVITY/SANGAM/client/src');

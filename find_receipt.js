const fs = require('fs');
const path = require('path');

function searchFiles(dir, query) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      searchFiles(fullPath, query);
    } else if (file.endsWith('.jsx')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes(query)) {
        console.log(`Found "${query}" in ${fullPath}`);
      }
    }
  });
}

searchFiles('d:\\ANTIGRAVITY\\SANGAM\\client\\src', 'Received with thanks');
searchFiles('d:\\ANTIGRAVITY\\SANGAM\\client\\src', 'Rupees in Words');

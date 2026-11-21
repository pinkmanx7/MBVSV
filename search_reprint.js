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
      if (content.toLowerCase().includes(query.toLowerCase())) {
        console.log(`Found "${query}" in ${fullPath}`);
      }
    }
  });
}

console.log('Searching for "reprint":');
searchFiles('d:\\ANTIGRAVITY\\SANGAM\\client\\src', 'reprint');

console.log('\nSearching for "print-area":');
searchFiles('d:\\ANTIGRAVITY\\SANGAM\\client\\src', 'print-area');

const fs = require('fs');
const path = require('path');

const walk = (dir) => {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.js')) {
      results.push(file);
    }
  });
  return results;
};

const files = walk('./src');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  content = content.replace(/bgcolor:\s*'#1a0b15'/g, "bgcolor: 'background.default'");
  content = content.replace(/bgcolor:\s*'#2d1528'/g, "bgcolor: 'background.paper'");
  content = content.replace(/color:\s*'#FFE8B4'/g, "color: 'text.primary'");
  content = content.replace(/color:\s*'#c4a88a'/g, "color: 'text.secondary'");
  content = content.replace(/color:\s*'#AA1C41'/g, "color: 'primary.main'");
  content = content.replace(/color:\s*'#E69457'/g, "color: 'secondary.main'");
  content = content.replace(/color="#FFE8B4"/g, 'color="text.primary"');
  content = content.replace(/color="#c4a88a"/g, 'color="text.secondary"');
  
  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    console.log('Updated', file);
  }
});

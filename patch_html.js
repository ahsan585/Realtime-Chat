const fs = require('fs');
const file = 'public/index.html';
let html = fs.readFileSync(file, 'utf8');

const searchStr = 'id="profile-modal">';
const replaceStr = 'id="profile-modal" style="display:none;">';

if (html.includes(replaceStr)) {
  console.log('ALREADY HAS display:none on profile-modal');
} else if (html.includes(searchStr)) {
  html = html.replace(searchStr, replaceStr);
  fs.writeFileSync(file, html, 'utf8');
  console.log('SUCCESS: profile-modal hidden by default');
} else {
  const idx = html.indexOf('profile-modal');
  console.log('Could not find exact string. Context:');
  console.log(html.substring(idx - 30, idx + 100));
}

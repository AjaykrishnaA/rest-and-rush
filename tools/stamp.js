// Lists the game's files in sw.js with a version made from their contents, so players get updates.
// Usage: node tools/stamp.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const pick = (dir, ok) => fs.readdirSync(path.join(root, dir)).filter(ok).sort().map(f => path.posix.join(dir, f));
const files = [
  'index.html', 'manifest.webmanifest',
  'data.js', 'body.js', 'why.js', 'react.js', 'micro.js', 'slides.js', 'path.js', 'game.js', 'patient.js',
  ...pick('model', () => true),
  ...pick('vendor', f => !f.endsWith('.txt')),
  ...pick('icons', f => f.endsWith('.png')),
];
const h = crypto.createHash('sha256');
for (const f of files) h.update(f).update(fs.readFileSync(path.join(root, f)));
const version = h.digest('hex').slice(0, 10), sw = path.join(root, 'sw.js');
fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8')
  .replace(/const VERSION = .*;/, `const VERSION = '${version}';`)
  .replace(/const FILES = \[[^\]]*\];/, `const FILES = ${JSON.stringify(['./', ...files], null, 2)};`));
console.log(version, files.length + 1, 'files');

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const file = path.join(root, 'dist/index.html');
let html = fs.readFileSync(file, 'utf8');
if (!html.includes('wave.css')) {
  html = html.replace('<script src="calculator.js"', '<link rel="stylesheet" href="wave.css"><script src="wave.js" defer></script>\n<script src="calculator.js"');
  html = html.replace('class="portrait-stage"', 'class="portrait-stage pixel-portrait"');
  html = html.replace(/<div class="portrait-frame cutout">[\s\S]*?<\/div>/, '<div class="portrait-frame"><div id="portrait" class="pixel-wave" role="img" aria-label="Pixel art portrait of John Paul Lacaron waving hello"></div></div>\n    <button type="button" class="wave-toggle" aria-controls="portrait" aria-pressed="false" hidden>Pause wave</button>');
  fs.writeFileSync(file, html);
}
fs.copyFileSync(path.join(root, '../Resources/Front-facing pixel man waving sprite sheet.png'), path.join(root, 'dist/assets/jp-wave.png'));

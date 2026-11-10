const fs=require('node:fs');
const s=fs.readFileSync('dist/index.html','utf8');
const panel=s.slice(s.indexOf('<div class="demo-content" id="demo-calculator"'),s.indexOf('<div class="demo-content" id="demo-phonetic"')).replace(' hidden','');
fs.writeFileSync('qa/calculator-preview.html','<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="../dist/style.css"></head><body><main data-ui style="max-width:760px;margin:auto">'+panel+'</main><script src="../dist/calculator.js"></script></body></html>');

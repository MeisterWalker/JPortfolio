const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../dist');const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
assert.equal(new Set(ids).size,ids.length,'No duplicate interactive IDs');
for(const id of ['home','about','work','learning','contact','demo-dialog','story-dialog','experience-dialog','calc-result','note-search','script-text','phonetic-input','sound','copy-email','next-room','previous-room'])assert.ok(ids.includes(id),'Missing '+id);
for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const ref=match[1];if(!/^(https?:|mailto:)/.test(ref))assert.ok(fs.existsSync(path.join(root,ref)),'Missing asset '+ref);}
for(const match of html.matchAll(/data-open="([^"]+)"/g))assert.ok(ids.includes(match[1]),'Dialog target exists');
assert.equal((html.match(/class="room /g)||[]).length,5);
assert.ok(!html.includes('src="wave.js"'));
assert.ok(html.includes('src="office.js"'));
console.log('Five rooms, dialog targets, unique IDs, demo controls, and linked assets verified.');

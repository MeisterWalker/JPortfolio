const assert=require('node:assert/strict');
const {sceneAt}=require('../dist/journey.js');
assert.equal(sceneAt(0).name,'wave');
assert.equal(sceneAt(.1).name,'turn');
assert.equal(sceneAt(.4).name,'walk');
assert.equal(sceneAt(.8).name,'arrive');
assert.equal(sceneAt(1).name,'type');
assert.equal(sceneAt(-3).name,'wave');
assert.equal(sceneAt(5).name,'type');
assert.equal(sceneAt(.2,true).name,'wave');
assert.equal(sceneAt(.8,true).name,'type');
assert.ok(sceneAt(.6).travel>sceneAt(.3).travel);
assert.ok(sceneAt(.7).frame<sceneAt(.9).frame);
for(let n=0;n<=1000;n++){const s=sceneAt(n/1000);assert.ok(s.frame>=0&&s.frame<=9);}
console.log('Journey phases, reverse scroll, travel, reduced motion, and 1001 frame boundaries passed.');

const {guideVisible,deskPlacement,deskMarks}=require('../dist/journey.js');
assert.equal(guideVisible(.4,true),true);
for(const p of [0,.7,1,1.4,2.4,3.4,4])assert.equal(guideVisible(p,true),false);
assert.equal(guideVisible(.4,false),false);
for(const [width,height] of [[600,500],[350,400],[1200,900]]){
  const base=Math.min(height/540,width/430);
  const marks=[...[].concat(...Object.values(deskMarks)),[805,264,538]];
  for(const [w,left,y] of marks){
    const table={width:w,center:left+w/2,y};
    const p=deskPlacement(width,height,table);
    assert.ok(Math.abs(p.scale*w-280*base)<1e-9);
    assert.ok(Math.abs(p.x+table.center*p.scale-width/2)<1e-9);
    assert.ok(Math.abs(p.y+y*p.scale-(height*.96-165*base))<1e-9);
  }
}
console.log('Desk width, center and tabletop stay aligned through all frames; walking is limited to first transition.');

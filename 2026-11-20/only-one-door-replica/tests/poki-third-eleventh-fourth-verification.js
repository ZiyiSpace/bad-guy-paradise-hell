'use strict';
const assert=require('assert');
const fs=require('fs');
const run=require('./poki-third-eleventh-run');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const result={source:'Visible guide beam216..252, triple teeth36px, two wheels and moving door; runtime comparisons and native input are separate evidence.',rates:[],negative:[],transit:[]};
for(const hz of [30,60,120]) {
  const {r,trace}=run(4,hz);
  assert.equal(r.status,'won');
  assert.equal(r.gravityFlips,10);
  assert(r.events.every(e=>e.fired));
  for(const id of ['left-top','right-top','middle-bottom'])assert.equal(r.findById(id).w,36);
  result.rates.push({hz,time:r.time,flips:r.gravityFlips,trace});
  for(const stage of [1,2,3])assert.equal(run(stage,hz).r.status,'won');
}
for(const omitted of [2,5,7,10,12,14,17,19,24]) {
  const {r}=run(4,60,omitted);
  assert.notEqual(r.status,'won','Omitted crossing '+omitted+' still wins');
  result.negative.push({omitted,status:r.status,cause:r.deathCause,time:r.time});
}
const L=levels.find(l=>l.id==='3-11-4'),r=new Runtime(L);
r.step(1/60,{});
const start={x:r.player.x,y:r.player.y};
for(let i=0;i<6;i++) {
  r.step(1/60,{left:true,jump:true});
  result.transit.push({time:r.time,x:r.player.x,y:r.player.y,gravity:r.gravityDir});
}
assert.equal(r.gravityFlips,1);
assert(r.player.x<start.x-15);
assert(r.player.y>start.y+30&&r.player.y<252,'No intermediate beam position');
for(let i=0;i<12;i++)r.step(1/60,{left:true,jump:true});
assert.equal(r.gravityFlips,1,'Holding jump repeatedly flips');
assert.equal(r.player.y,252);
assert.equal(r.player.groundId,'beam');
r.reset();
assert.equal(r.player.y,187);
assert.equal(r.player.surfaceTransit,null);
assert.equal(r.gravityFlips,0);
assert(r.events.every(e=>!e.fired));
assert.equal(r.findById('left-top').w,12);
assert.equal(r.findById('lower-wheel').alive,false);
const third=new Runtime(levels.find(l=>l.id==='3-11-3'));
third.player.x=450;
third.events[0].fired=true;third.events[0].firedAt=0;
for(let i=0;i<420;i++)third.step(1/60,{});
assert.equal(third.findById('wave-left').w,180);
assert.equal(third.findById('wave-right').w,180);
result.thirdWaveWidths=[third.findById('wave-left').w,third.findById('wave-right').w];
result.reset='passed';
fs.writeFileSync(__dirname+'/poki-third-eleventh-fourth-current-verification.json',JSON.stringify(result,null,2));
console.log({rates:result.rates.map(x=>({hz:x.hz,time:x.time})),negative:result.negative,thirdWaveWidths:result.thirdWaveWidths,reset:result.reset});

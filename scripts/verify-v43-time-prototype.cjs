'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js'),core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const level=levels.find(l=>l.id==='1-16-1');
assert.equal(levels.length,222);
assert.equal(levels.filter(l=>l.hellOriginal).length,78);
function replay(l,rate,route=l.route,check){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let f=0;f<12*120;f++){
  if(f%(120/rate)===0){while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<route.length?input(rt,route[phase],rt.time-start):{};}
  const prev={value:rt.timeRail.value,ground:rt.player.onGround,lastGround:rt.timeRail.lastGround,x:rt.player.x};
  rt.step(1/120,keys);
  const t=rt.timeRail;
  assert.ok(t.value>=0&&t.value<=1);
  for(const [id,track] of Object.entries(l.timeRail.tracks))for(const axis of ['x','y']){
   if(track[axis])assert.ok(Math.abs(rt.findById(id)[axis]-(track[axis][0]+(track[axis][1]-track[axis][0])*t.value))<1e-8);
  }
  if(!prev.ground||prev.lastGround!==l.timeRail.surface)assert.equal(t.value,prev.value);
  if(check)check(rt,prev);
  if(rt.status!=='playing')break;
 }
 return rt;
}
for(const rate of [30,60,120]){
 let passed=0;
 for(const spawn of [-5,0,5])for(const turn of [-7,0,7]){
  const l=structuredClone(level);l.spawn.x+=spawn;l.route[0].untilX+=turn;
  const r=replay(l,rate);
  assert.equal(r.status,'won',rate+' '+spawn+' '+turn+' '+JSON.stringify({x:r.player.x,y:r.player.y,clock:r.timeRail,cause:r.deathCause}));
  assert.ok(r.timeRail.value<.05);assert.ok(r.timeRail.backward>.95);passed++;
  r.reset();assert.equal(r.timeRail.value,1);assert.equal(r.findById('past-bridge').y,520);assert.equal(r.timeRail.backward,0);
 }
 console.log('76 '+rate+'Hz '+passed+'/9 joint positive replays');
 for(const route of [[{run:'right',for:6}],[{run:'right',jump:true,for:6}],[level.route[0],{run:'right',for:6}]]){
  const r=replay(level,rate,route);assert.notEqual(r.status,'won','wrong route '+rate);
 }
 const r=core.createRuntime(level);for(let i=0;i<12;i++)r.step(1/120,{});
 const v=r.timeRail.value;
 for(let i=0;i<60;i++)r.step(1/120,{});
 assert.equal(r.timeRail.value,v);
 // Time progresses continuously only along the designated grounded strip.
 for(let i=0;i<28;i++)r.step(1/120,{left:true});
 assert.ok(r.timeRail.value<v&&r.timeRail.value>0);
 const before=r.timeRail.value;
 for(let i=0;i<14;i++)r.step(1/120,{right:true});
 assert.ok(r.timeRail.value>before);
 for(let i=0;i<120;i++)r.step(1/120,{left:true});
 assert.equal(r.timeRail.value,0);
 const backward=r.timeRail.backward;
 for(let i=0;i<120;i++)r.step(1/120,{left:true});
 assert.equal(r.timeRail.backward,backward);
}
console.log('76: 27 joint positive variants; wrong route, actual displacement, idle, reversal, clipping and reset assertions.');

for(const rate of [30,60,120]){
 const l77=levels.find(l=>l.id==='1-16-2'),l78=levels.find(l=>l.id==='1-16-3');
 for(const baseLevel of [l77,l78]){
  let n=0;
  for(const spawn of [-5,0,5])for(const turn of [-5,0,5])for(const jump of [-8,0,8]){
   const l=structuredClone(baseLevel);l.spawn.x+=spawn;l.route[0].untilX+=turn;
   l.route[l.stage===2?2:1].untilX+=jump;
   const r=replay(l,rate,l.route,rt=>{
    if(l.stage===3)assert.equal(rt.findById('fixed-spike').y,335);
   });
   assert.equal(r.status,'won',l.id+' '+rate+' '+spawn+' '+turn+' '+jump+' '+JSON.stringify({x:r.player.x,y:r.player.y,clock:r.timeRail,cause:r.deathCause}));
   if(l.stage===2)assert.ok(r.timeRail.value>.25&&r.timeRail.value<.65);
   else assert.ok(r.timeRail.value>.95);
   n++;r.reset();assert.equal(r.timeRail.value,l.timeRail.initial);
  }
  console.log(baseLevel.id+' '+rate+'Hz '+n+'/27 joint positive replays');
 }
 for(const endpoint of [75,200]){
  const l=structuredClone(l77);l.route[0].untilX=endpoint;
  const r=replay(l,rate);assert.notEqual(r.status,'won','77 extreme clock '+endpoint);
 }
 const noForward=replay(l78,rate,[{run:'right',for:6}]);assert.equal(noForward.status,'dead');assert.equal(noForward.deathCause,'spike');
 const skipRail=replay(l78,rate,[l78.route[0],{run:'right',jump:true,untilX:245},{run:'right',for:6}]);
 assert.equal(skipRail.status,'dead');assert.equal(skipRail.deathCause,'spike');
 const noFixedJump=replay(l78,rate,[l78.route[0],{run:'right',for:6}]);
 assert.equal(noFixedJump.status,'dead');assert.equal(noFixedJump.deathCause,'spike');assert.ok(noFixedJump.timeRail.value>.95);
}
console.log('77–78: 162 joint variants, extreme clock and missed control/ordinary hazard checks.');

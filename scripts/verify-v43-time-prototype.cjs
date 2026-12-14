'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js'),core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const level=levels.find(l=>l.id==='1-16-1');
assert.equal(levels.length,222);
assert.equal(levels.filter(l=>l.hellOriginal).length,80);
function replay(l,rate,route=l.route,check){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let f=0;f<12*120;f++){
  if(f%(120/rate)===0){while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<route.length?input(rt,route[phase],rt.time-start):{};}
  const cfgs=l.timeRails||[l.timeRail];
  const prev=rt.timeRails.map(t=>({value:t.value,ground:rt.player.onGround?rt.player.groundId:null,lastGround:t.lastGround,x:rt.player.x,lastX:t.lastX}));
  rt.step(1/120,keys);
  for(let i=0;i<cfgs.length;i++){
   const cfg=cfgs[i],t=rt.timeRails[i],p=prev[i];
   assert.ok(t.value>=0&&t.value<=1);
   for(const [id,track] of Object.entries(cfg.tracks))for(const axis of ['x','y']){
    if(track[axis])assert.ok(Math.abs(rt.findById(id)[axis]-(track[axis][0]+(track[axis][1]-track[axis][0])*t.value))<1e-8);
   }
   if(p.ground!==cfg.surface||p.lastGround!==cfg.surface)assert.equal(t.value,p.value);
   else {
    const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
    const dx=clamp(p.x,...cfg.range)-clamp(p.lastX,...cfg.range);
    assert.ok(Math.abs(t.value-clamp(p.value+dx/cfg.distance,0,1))<1e-10);
   }
  }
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
   if(l.stage===2)assert.ok(r.timeRail.value>.15&&r.timeRail.value<.5);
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

for(const rate of [30,60,120]){
 const l79=levels.find(l=>l.id==='1-16-4'),l80=levels.find(l=>l.id==='1-16-5');
 assert.equal(l80.postFinale?.id,'post-finale');
 for(const baseLevel of [l79,l80]){
  let n=0,total=0;
  for(const spawn of [-5,0,5])for(const turn of [-7,0,7])for(const launch of [-8,0,8])for(const reverse of baseLevel.stage===5?[-10,0,10]:[0]){
   const l=structuredClone(baseLevel);l.spawn.x+=spawn;l.route[0].untilX+=turn;
   if(l.stage===4)l.route[1].untilX+=launch;
   else {l.route[2].untilX+=launch;l.route[4].untilX+=reverse;}
   const r=replay(l,rate);total++;
   assert.equal(r.status,'won',l.id+' '+rate+' '+spawn+' '+turn+' '+launch+' '+reverse+' '+JSON.stringify({x:r.player.x,y:r.player.y,clocks:r.timeRails,cause:r.deathCause,ground:r.player.groundId}));
   assert.ok(r.timeRails[0].value<.05);assert.ok(r.timeRails[1].value>.95);
   if(l.stage===5)assert.equal(r.player.groundId,'return-upper');
   n++;r.reset();assert.deepEqual(r.timeRails.map(t=>t.value),[1,0]);
   assert.ok(r.timeRails.every(t=>t.forward===0&&t.backward===0));
  }
  console.log(baseLevel.id+' '+rate+'Hz '+n+'/'+total+' joint positive replays');
  const blind=replay(baseLevel,rate,[{run:'right',for:10}]);assert.notEqual(blind.status,'won');
  const bypass=replay(baseLevel,rate,[...baseLevel.route.slice(0,2),{run:'right',untilX:508},{run:'right',jump:true,untilX:685},{run:'right',for:6}]);
  assert.notEqual(bypass.status,'won');assert.ok(bypass.timeRails[1].value<.5);
 }
 const noReturn=replay(l80,rate,[...l80.route.slice(0,4),{run:'right',for:6}]);
 assert.notEqual(noReturn.status,'won');
}
for(let stage=1;stage<=5;stage++){
 const l=levels.find(l=>l.id==='1-16-'+stage),r=replay(l,60);
 assert.equal(r.status,'won');console.log('Time stage '+stage+' reference time '+r.time.toFixed(2)+'s, clocks '+r.timeRails.map(t=>t.value.toFixed(3)).join('/'));
}
console.log('79–80: 324 joint route variants; independent displacement, missed rail, reversal, reset and chapter transition metadata checked.');

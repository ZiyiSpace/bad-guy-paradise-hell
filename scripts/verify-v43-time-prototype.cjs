'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js'),core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const level=levels.find(l=>l.id==='1-16-1');
assert.equal(levels.length,222);
assert.equal(levels.filter(l=>l.hellOriginal).length,76);
function replay(l,rate,route=l.route,check){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let f=0;f<12*120;f++){
  if(f%(120/rate)===0){while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<route.length?input(rt,route[phase],rt.time-start):{};}
  const prev={value:rt.timeRail.value,ground:rt.player.onGround,lastGround:rt.timeRail.lastGround,x:rt.player.x};
  rt.step(1/120,keys);
  const t=rt.timeRail;
  assert.ok(t.value>=0&&t.value<=1);
  assert.ok(Math.abs(rt.findById('past-bridge').y-(360+160*t.value))<1e-8);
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

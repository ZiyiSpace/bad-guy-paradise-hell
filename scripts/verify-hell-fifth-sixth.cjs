'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js'),core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const rooms=levels.filter(l=>l.hellBatch==='fifth-sixth-doors');
assert.equal(levels.length,222);assert.equal(rooms.length,10);assert.deepEqual(levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=6).map(l=>l.id),Array.from({length:30},(_,i)=>'1-'+(1+Math.floor(i/5))+'-'+(i%5+1)));
assert.deepEqual(rooms.map(l=>l.id),Array.from({length:10},(_,i)=>'1-'+(5+Math.floor(i/5))+'-'+(i%5+1)));
function replay(l,route,rate){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let f=0;f<24*120;f++){
  if(f%(120/rate)===0){while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<route.length?input(rt,route[phase],rt.time-start):{};}
  rt.step(1/120,keys);if(rt.status!=='playing')break;
 }
 return rt;
}
for(const l of rooms){
 for(const rate of [30,60,120]){
  const rt=replay(l,l.route,rate);assert.equal(rt.status,'won',l.id+' '+rate);
  if(['1-5-1','1-5-3','1-5-5'].includes(l.id)){assert.ok(rt.events.every(e=>e.fired));assert.equal(rt.invert,false);}
  if(['1-6-2','1-6-3','1-6-5'].includes(l.id))assert.ok(rt.events.every(e=>e.fired),l.id+' landing events');
  if(l.id==='1-5-5'){assert.equal(rt.door.x,925);assert.equal(rt.gravityDir,1);assert.equal(rt.door.locked,false);}
 }
 assert.notEqual(replay(l,[{run:'right',untilX:999}],120).status,'won',l.id+' rush must not win');
}
console.log('Doors 5/6: 30 winning replays; 10 negative rush probes; inversion, return exit and moving platform events verified.');

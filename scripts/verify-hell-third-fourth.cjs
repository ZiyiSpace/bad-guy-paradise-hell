'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js'),core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const rooms=levels.filter(l=>l.hellBatch==='third-fourth-doors');
assert.equal(levels.length,222);assert.equal(rooms.length,10);assert.equal(levels.filter(l=>l.hellOriginal).length,20);
function replay(l,route,rate){const rt=core.createRuntime(l);let phase=0,start=0,keys={};
for(let frame=0;frame<24*120;frame++){if(frame%(120/rate)===0){while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<route.length?input(rt,route[phase],rt.time-start):{};}rt.step(1/120,keys);if(rt.status!=='playing')break;}return rt;}
for(const l of rooms){
 for(const rate of [30,60,120]){
  const rt=replay(l,l.route,rate);assert.equal(rt.status,'won',l.id+' '+rate);
  if(l.id==='1-4-2'){assert.equal(rt.pickups.find(p=>p.id==='real-key').used,true);assert.ok(rt.events[0].fired);}
  if(l.id==='1-3-3')assert.ok(rt.events.every(e=>e.fired));
 }
 assert.notEqual(replay(l,[{run:'right',untilX:999}],120).status,'won',l.id+' rush must not win');
}
console.log('Doors 3/4: 30 winning routes; 10 negative rush probes (blocked or dead); key and timed ceiling states verified.');

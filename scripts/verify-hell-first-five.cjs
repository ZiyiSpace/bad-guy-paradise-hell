'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js');
const core=require(base+'outputs/js/core.js');
const condition=require(base+'tests/route-condition.js');
const input=require(base+'tests/route-input.js');
const original=levels.filter(l=>l.hellOriginal&&l.doorNo===1);
assert.equal(levels.length,222);
assert.deepEqual(original.map(l=>l.id),['1-1-1','1-1-2','1-1-3','1-1-4','1-1-5']);
function replay(level,route,rate){
 const rt=core.createRuntime(level);let phase=0,start=0,keys={};
 for(let frame=0;frame<24*120;frame++){
  if(frame%(120/rate)===0){
   while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}
   keys=phase<route.length?input(rt,route[phase],rt.time-start):{};
  }
  rt.step(1/120,keys);if(rt.status!=='playing')break;
 }
 return rt;
}
for(const lv of original){
 for(const rate of [30,60,120]){
  const rt=replay(lv,lv.route,rate);
  assert.equal(rt.status,'won',lv.id+' at '+rate+'Hz input');
  if(lv.id==='1-1-5'){assert.equal(rt.door.x,85);assert.ok(rt.events[2].fired&&rt.events[3].fired);}
 }
 assert.equal(replay(lv,[{run:'right',untilX:999}],120).status,'dead',lv.id+' direct rush');
 console.log(lv.id+' verified at 30/60/120Hz input; direct rush fails');
}
const early=replay(original[1],[{run:'right',untilX:250},{run:'right',jump:true,untilGround:true},{run:'right',untilX:999}],120);
assert.equal(early.status,'dead');assert.equal(early.deathCause,'spike');assert.ok(early.events[0].fired);
const hesitation=replay(original[3],[{run:'right',untilX:250},{for:2}],120);
assert.equal(hesitation.status,'dead');assert.equal(hesitation.deathCause,'saw');
console.log('Hell first-five: 15 winning replays, 7 negative probes; fake exit must return to true exit.');

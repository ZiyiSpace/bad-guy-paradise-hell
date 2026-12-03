'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js'),core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const ls=levels.filter(l=>l.hellOriginal&&l.hellBatch==='second-five');
assert.equal(levels.length,222);assert.ok(levels.filter(l=>l.hellOriginal).length>=10);assert.deepEqual(ls.map(l=>l.id),['1-2-1','1-2-2','1-2-3','1-2-4','1-2-5']);
function replay(l,route,rate){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let frame=0;frame<24*120;frame++){
  if(frame%(120/rate)===0){while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<route.length?input(rt,route[phase],rt.time-start):{};}
  rt.step(1/120,keys);if(rt.status!=='playing')break;
 }
 return rt;
}
for(const l of ls){
 for(const rate of [30,60,120])assert.equal(replay(l,l.route,rate).status,'won',l.id+' '+rate);
 assert.equal(replay(l,[{run:'right',untilX:999}],120).status,'dead',l.id+' direct rush');
 for(const e of l.events)for(const a of e.actions.filter(a=>a.type==='spikeUp'))for(const id of a.ids){const s=l.spikes.find(x=>x.id===id);if(s&&s.hidden&&(!s.dir||s.dir==='up')&&Object.keys(e.when).length===1&&typeof e.when.x==='number')assert.ok(s.x-e.when.x<=20,'near trigger '+l.id+' '+id);}
}
const early=replay(ls[1],[{run:'right',untilX:250},{run:'right',jump:true,untilGround:true},{run:'right',untilX:665},{run:'right',jump:true,untilGround:true},{run:'right',untilX:999}],120);
assert.equal(early.deathCause,'jumpBudget');assert.equal(early.jumpsRemaining,0);assert.ok(early.events[0].fired);
const greed=replay(ls[3],[{run:'right',untilX:410}],120);assert.equal(greed.deathCause,'keyTrap');
const badLanding=replay(ls[2],[{run:'right',untilX:171},{run:'right',jump:true,untilGround:true},{run:'right',untilX:999}],120);assert.equal(badLanding.deathCause,'fall');
console.log('Second door: 15 winning replays, 8 negative probes; reverse gear, single accepted jump budget, precision gaps and false reward.');

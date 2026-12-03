'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js'),core=require(base+'outputs/js/core.js');
const condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const originals=levels.filter(l=>l.hellOriginal&&l.doorNo===1);
const expected={'1-1-1':{'landing-bait':{axis:'x',value:475},last:{axis:'x',value:718}},'1-1-2':{'late-spike':{axis:'x',value:743,lead:20}},'1-1-3':{'third-spike':{axis:'x',value:735}},'1-1-5':{'out-spike':{axis:'x',value:600},'return-spike':{axis:'xLt',value:331,afterEvent:2}}};
let originalChecks=0,legacyChecks=0;
for(const l of originals){
 for(const [id,t] of Object.entries(expected[l.id]||{})){
  const events=l.events.filter(e=>e.actions.some(a=>a.type==='spikeUp'&&a.ids.includes(id)));
  assert.equal(events.length,1,l.id+' '+id);assert.equal(events[0].when[t.axis],t.value);
  if(t.afterEvent!==undefined)assert.equal(events[0].when.afterEvent,t.afterEvent);
  if(t.lead!==undefined){const spike=l.spikes.find(s=>s.id===id);assert.ok(spike.hidden);assert.equal(spike.x-events[0].when[t.axis],t.lead,l.id+' near ambush lead');}
  originalChecks++;
 }
 for(const rate of [30,60,120]){
  const rt=core.createRuntime(l),seen=new Set();let phase=0,start=0,keys={};
  for(let f=0;f<24*120;f++){
   if(f%(120/rate)===0){while(phase<l.route.length&&condition(rt,l.route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<l.route.length?input(rt,l.route[phase],rt.time-start):{};}
   rt.step(1/120,keys);
   const cx=rt.player.x+rt.player.w/2;
   for(const spike of rt.spikes){
    const target=(expected[l.id]||{})[spike.id];
    if(!target||seen.has(spike.id)||spike.rise<=0)continue;
    seen.add(spike.id);
    assert.ok(target.axis==='x'?cx>=target.value-8:cx<=target.value+8,l.id+' early '+spike.id);
    if(target.afterEvent!==undefined)assert.ok(rt.events[target.afterEvent].fired,'return must wait for fake exit');
   }
   if(rt.status!=='playing')break;
  }
  assert.equal(rt.status,'won',l.id+' '+rate);
  assert.equal(seen.size,Object.keys(expected[l.id]||{}).length);
 }
}
for(const l of levels){
 for(const c of l.hellAmbushTiming||[]){
  const e=l.events[c.event],s=l.spikes.find(s=>s.id===c.id);
  assert.equal(e.when[c.axis],c.next);assert.ok(s.hidden&&(!s.dir||s.dir==='up'));
  assert.equal(c.next,c.axis==='x'?s.x-c.lead:s.x+s.w+c.lead);
  assert.ok(c.axis==='x'?c.next-c.old>=5:c.old-c.next>=5);
  legacyChecks++;
 }
}
assert.equal(levels.length,222);assert.equal(originalChecks,6);assert.ok(legacyChecks>0,'legacy floor ambush scan found no candidates');
console.log(JSON.stringify({roomsAudited:levels.length,originalAmbushes:originalChecks,legacyAmbushes:legacyChecks,legacyRooms:levels.filter(l=>l.hellAmbushTiming).length,changes:levels.flatMap(l=>(l.hellAmbushTiming||[]).map(c=>({room:l.id,...c})))}));

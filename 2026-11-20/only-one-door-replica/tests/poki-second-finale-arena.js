const assert=require('node:assert/strict');
const levels=require('../outputs/js/levels.js');
const core=require('../outputs/js/core.js');
const done=require('./route-condition.js');
const input=require('./route-input.js');
const level=levels.find(l=>l.id==='2-14-final');
const r=core.createRuntime(level);
const sourceOrder=['arena-button-1416','arena-button-1920','arena-button-1632','arena-button-2136'];
const observed=[],shrink=[];
let phase=0,started=0;
while(r.time<180&&r.status==='playing'){
  while(phase<level.route.length&&done(r,level.route[phase],r.time-started+1e-9)){
    phase++;started=r.time;
  }
  r.step(1/120,input(r,level.route[phase]||{},r.time-started));
  for(const s of r.sensors)
    if(sourceOrder.includes(s.id)&&s.fired&&!observed.includes(s.id))observed.push(s.id);
  const last=r.findById(sourceOrder[3]);
  if(last.fired&&r.time-last.firedAt<1.1)
    shrink.push({age:r.time-last.firedAt,blocker:r.findById('second-tunnel-entry-blocker').y,
      circles:r.saws.filter(s=>s.id.startsWith('arena-saw-')).map(s=>({y:s.y,r:s.r,alive:s.alive}))});
}
assert.equal(r.status,'won');
assert.deepEqual(observed,sourceOrder);
const partial=shrink.find(s=>s.age>.04&&s.age<.09);
assert(partial.blocker>252&&partial.blocker<324);
assert(partial.circles.every(s=>s.alive&&s.r>0&&s.r<36));
const later=shrink.find(s=>s.age>.25);
assert(later.circles.every((s,i)=>s.y!==partial.circles[i].y&&s.r<partial.circles[i].r));
assert(shrink.at(-1).circles.every(s=>!s.alive&&s.r===0));
assert.equal(r.findById('second-tunnel-stem').alive,true);

// Source entrance blocker must prevent skipping the required arena returns.
const blocked=core.createRuntime(level);
blocked.player.x=2200;blocked.player.y=366;
for(let i=0;i<120;i++)blocked.step(1/120,{right:true});
assert.equal(blocked.status,'playing');
assert.equal(blocked.player.x,2226-blocked.player.w);
assert(!blocked.events[3].fired);
assert(!blocked.findById('arena-button-2136').fired);

// A later button cannot be activated while its predecessor is still raised.
const wrong=core.createRuntime(level);
wrong.player.x=1914;wrong.player.y=366;
for(let i=0;i<12;i++)wrong.step(1/120,{});
assert(!wrong.findById('arena-button-1920').fired);
assert(!wrong.findById('arena-button-1632').enabled);
wrong.reset();
assert(wrong.sensors.filter(s=>sourceOrder.includes(s.id)).every(s=>s.hidden&&!s.fired&&!s.enabled));
assert.equal(wrong.findById('second-tunnel-entry-blocker').y,324);
assert.equal(wrong.findById('second-tunnel-stem').alive,false);
console.log(JSON.stringify({routeSeconds:r.time,observed,partial,later,
  skippedChainBlocked:blocked.player.x,laterButtonDisabled:true,retryReset:true,
  sourceReference:'arena-button-source-r32/button-chain-manual-check.png',
  originalEquivalenceVerified:false},null,2));

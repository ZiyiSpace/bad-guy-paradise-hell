const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const {play}=require('./poki-third-seventh-door-first-fidelity');
const level=require('../outputs/js/levels').find(l=>l.id==='3-7-3');
const results=[];
for(const hz of [30,60,120]){
  const {r,phase,trace}=play(level,hz,12);
  assert.equal(r.status,'won',JSON.stringify({phase,player:r.player,cause:r.deathCause,trace}));
  assert.ok(r.events.every(e=>e.fired));
  assert.ok(r.spikes.every(s=>s.y===0),'diagonal ceiling returns before the crossing');
  const time=r.time;r.reset();const fresh=new Runtime(level);
  for(const key of ['player','ramps','spikes','platforms','events','pending','door'])
    assert.deepEqual(r[key],fresh[key],key+' reset');
  results.push({hz,time,trace,reset:'passed'});
}
const direct=structuredClone(level);direct.route=[{run:'right',untilX:999}];
const failure=play(direct);
assert.equal(failure.r.status,'dead','constant right must reproduce source death');
assert.equal(failure.r.deathCause,'spike');
assert.ok(failure.r.player.x>250&&failure.r.player.x<400);
const idle=structuredClone(level);idle.route=[{for:3.25},{run:'right',untilX:999}];
assert.equal(play(idle).r.status,'dead','safe entrance waiting alone does not trigger the ceiling');
const r=new Runtime(level);
for(let i=0;i<100;i++)r.step(1/120,{});
r.player.x=180;r.player.y=0;
r.checkHazards();
assert.equal(r.status,'dead','upper raster blocks are lethal above the diagonal');
console.log(JSON.stringify({results,comparisons:[
  {route:'constant right',status:failure.r.status,x:failure.r.player.x},
  {route:'entrance idle then right',status:'dead'},
  {route:'bait and retreat',status:'won'}
],exactMotionVerified:false},null,2));

const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const {play}=require('./poki-third-seventh-door-first-fidelity');
const level=require('../outputs/js/levels').find(l=>l.id==='3-7-4');
const results=[];
for(const hz of [30,60,120]){
  const {r,phase,trace}=play(level,hz,15);
  assert.equal(r.status,'won',JSON.stringify({phase,player:r.player,cause:r.deathCause,trace}));
  assert.ok(r.events.every(e=>e.fired));
  assert.ok(trace[5].y>=170&&trace[5].y<=190,'source second jump starts near Y181');
  assert.equal(r.findById('hill-3-0').x,817);
  assert.equal(r.findById('hill-2-0').x,673);
  assert.equal(r.findById('hill-1-0').y,60);
  assert.equal(r.findById('hill-0-0').y,0);
  const time=r.time;r.reset();const fresh=new Runtime(level);
  for(const key of ['player','ramps','spikes','platforms','events','pending','door'])
    assert.deepEqual(r[key],fresh[key],key+' reset');
  results.push({hz,time,trace,reset:'passed'});
}
const direct=structuredClone(level);direct.route=[{run:'left',dir:'left',untilX:-99}];
const failure=play(direct);
assert.equal(failure.r.status,'dead','source constant left dies at first exposed spike row');
assert.equal(failure.r.deathCause,'spike');
const noSecond=structuredClone(level);noSecond.route[6].jump=false;
const other=play(noSecond);
assert.equal(other.r.status,'dead','second exposed gap also requires a jump');
const noImpulse=structuredClone(level);noImpulse.ramps.forEach(r=>r.inheritVelocity=false);
assert.equal(play(noImpulse).r.status,'dead','moving slope jump differs from a stationary ground jump');
console.log(JSON.stringify({results,comparisons:[
  {route:'constant left',status:failure.r.status,x:failure.r.player.x},
  {route:'omit second jump',status:other.r.status,x:other.r.player.x},
  {motion:'omit inherited slope impulse',status:'dead'}
],exactMotionVerified:false},null,2));

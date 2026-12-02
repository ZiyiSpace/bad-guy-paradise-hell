const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const {play}=require('./poki-third-seventh-door-first-fidelity');
const level=require('../outputs/js/levels').find(l=>l.id==='3-7-5');
const results=[];
for(const hz of [30,60,120]){
  const {r,phase,trace}=play(level,hz,12);
  assert.equal(r.status,'won',JSON.stringify({phase,player:r.player,cause:r.deathCause,trace}));
  assert.equal(r.door.x,30,'return reaches relocated entrance door');
  assert.ok(r.events.every(e=>e.fired),'ceiling drops during return');
  const time=r.time;
  r.reset();
  const fresh=new Runtime(level);
  for(const key of ['player','ramps','spikes','platforms','events','pending','door'])
    assert.deepEqual(r[key],fresh[key],key+' reset');
  results.push({hz,time,trace,reset:'passed'});
}
const walking=structuredClone(level);
walking.route=[{run:'right',untilX:882},{run:'left',dir:'left',untilX:35}];
const walk=play(walking);
assert.equal(walk.r.status,'dead','source walking return is crushed before entrance');
const late=structuredClone(level);
late.route=[{run:'right',untilX:900},{for:1},
  {run:'left',dir:'left',hop:true,untilX:230},{run:'left',dir:'left',untilX:35}];
const delayed=play(late);
assert.equal(delayed.r.status,'dead','source closed passage cannot be crossed after waiting');
console.log(JSON.stringify({results,comparisons:[
  {route:'walk return',status:walk.r.status,x:walk.r.player.x,cause:walk.r.deathCause},
  {route:'wait at far end',status:delayed.r.status,x:delayed.r.player.x,cause:delayed.r.deathCause}
],exactMotionVerified:false},null,2));

const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const {play}=require('./poki-third-sixth-door-second-fidelity');
const level=levels.find(l=>l.id==='3-6-3');
const results=[];
for(const hz of [30,60,120]){
  const {r,phase,trace}=play(level,hz,18);
  assert.equal(r.status,'won',JSON.stringify({phase,cause:r.deathCause,player:r.player,trace}));
  assert.ok(r.events.every(e=>e.fired));
  assert.ok(trace.some(t=>t.ground==='right-pad'));
  assert.ok(trace.some(t=>t.ground==='rear-bump'));
  assert.equal(r.findById('right-pad').w,36);
  const time=r.time;r.reset();const fresh=new Runtime(level);
  for(const key of ['platforms','events','pending','player','door'])
    assert.deepEqual(r[key],fresh[key],key+' reset');
  results.push({hz,time,trace,reset:'passed'});
}
const passive=structuredClone(level);
passive.route=[{run:'right',untilX:102},{for:18}];
assert.equal(play(passive).r.status,'dead','passive rider is swept off by the front bump');
const center=structuredClone(level);
center.route=level.route.slice(0,6).concat([
  {followPlatform:'moving-floor',untilEvent:4},{for:5}]);
assert.equal(play(center).r.status,'dead','riding the center falls through the new middle gap');
const carried=structuredClone(level);
carried.route=level.route.slice(0,12).concat([{for:8}]);
assert.equal(play(carried).r.status,'dead','remaining on the rear bump misses the exit');
console.log(JSON.stringify({results,comparisons:[
  'passive rider vs front-block jump','center ride vs right pad',
  'remain on carrier vs final exit jump'],
  source:'r6 native27/27trusted keys, victory demon and fourth entry',
  referenceComplete:false},null,2));

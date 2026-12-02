const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const {play}=require('./poki-third-sixth-door-second-fidelity');
const level=levels.find(l=>l.id==='3-6-4');
const results=[];
for(const hz of [30,60,120]){
  const {r,phase,trace}=play(level,hz,25);
  assert.equal(r.status,'won',JSON.stringify({phase,cause:r.deathCause,player:r.player,trace}));
  assert.ok(r.events.every(e=>e.fired));
  assert.equal(r.findById('moving-floor').y,144);
  assert.equal(r.findById('first-roof').y,144);
  assert.equal(r.findById('middle-roof').y,144);
  assert.equal(r.pits[0].right-r.pits[0].left,0);
  const time=r.time;r.reset();const fresh=new Runtime(level);
  for(const key of ['platforms','events','pending','player','door','spikes','pits'])
    assert.deepEqual(r[key],fresh[key],key+' reset');
  results.push({hz,time,trace,reset:'passed'});
}
const passive=structuredClone(level);
passive.route=[{run:'right',untilX:102},{for:22}];
assert.equal(play(passive,60,25).r.status,'dead','passive front rider meets middle ceiling teeth');
const center=structuredClone(level);
center.route=level.route.slice(0,4).concat([
  {followPlatform:'moving-floor',untilEvent:10},{for:10}]);
assert.equal(play(center,60,25).r.status,'dead','center rider falls through the carrier gap');
const premature=structuredClone(level);
premature.route=level.route.slice(0,6).concat([{run:'right',untilX:999}]);
assert.equal(play(premature,60,25).r.status,'dead','leaving the floor before it rises misses the door');
console.log(JSON.stringify({results,comparisons:[
  'passive front vs middle clearance','center ride vs right pad',
  'early exit walk vs complete vertical lift'],
  source:'r4 native133/133trusted, victory demon and fifth entry',
  referenceComplete:false},null,2));

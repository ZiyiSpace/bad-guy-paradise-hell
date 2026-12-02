const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const {play}=require('./poki-third-sixth-door-second-fidelity');
const level=levels.find(l=>l.id==='3-6-5');
const results=[];
for(const hz of [30,60,120]){
  const {r,phase,trace}=play(level,hz,25);
  assert.equal(r.status,'won',JSON.stringify({phase,cause:r.deathCause,player:r.player,trace}));
  assert.ok(r.events.every(e=>e.fired));
  assert.ok(r.sensors.every(s=>s.fired));
  assert.equal(r.findById('moving-floor').w,36);
  assert.equal(r.player.h,18);
  assert.equal(r.findById('roof').h,72);
  const time=r.time;r.reset();const fresh=new Runtime(level);
  for(const key of ['platforms','events','pending','player','door','spikes','sensors'])
    assert.deepEqual(r[key],fresh[key],key+' reset');
  results.push({hz,time,trace,reset:'passed'});
}
const passive=structuredClone(level);
passive.route=[{run:'right',untilX:264},{for:10}];
assert.equal(play(passive,60,25).r.status,'dead','source r1 passive horizontal floor ride falls');
const carry=structuredClone(passive);
carry.platforms.find(p=>p.id==='moving-floor').carryX=true;
const withoutCarry=play(passive,60,0.6).r;
const withCarry=play(carry,60,0.6).r;
assert.equal(withoutCarry.status,'playing');
assert.equal(withCarry.status,'playing');
assert.ok(withCarry.player.x-withoutCarry.player.x>60,'horizontal carry changes the visible player position');
const forward=structuredClone(level);
forward.route=level.route.slice(0,11).concat([{run:'right',untilX:810},{for:10}]);
assert.equal(play(forward,60,25).r.status,'dead','source r3 pressing button without retreat misses shrink');
const late=structuredClone(level);
late.route=level.route.slice(0,13).concat([
  {followPlatformLeft:'moving-floor',leftMargin:70,dir:'left',untilX:630},
  {run:'left',dir:'left',jump:true,untilX:570},{for:10}]);
assert.equal(play(late,60,25).r.status,'dead','source r4 late return jump reaches column teeth first');
assert.equal(levels.filter(l=>l.id===level.id).length,1);
console.log(JSON.stringify({results,comparisons:[
  'no horizontal carry vs horizontal carry','button retreat vs constant forward input',
  'early return jump vs late jump'],source:'r7 native103/103trusted, victory demon and map',
  referenceComplete:false},null,2));

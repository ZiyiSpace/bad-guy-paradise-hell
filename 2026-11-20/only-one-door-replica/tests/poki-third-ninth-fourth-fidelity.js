const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const {play}=require('./poki-third-finale-fidelity');
const level=levels.find(l=>l.id==='3-9-4');
const results=[];
for(const hz of [30,60,120]){
  const {r,trace,phase}=play(level,hz,60);
  if(process.argv.includes('--probe')){
    console.log(JSON.stringify({hz,status:r.status,phase,cause:r.deathCause,
      player:r.player,trace,events:r.events},null,2));break;
  }
  assert.equal(r.status,'won',JSON.stringify({phase,cause:r.deathCause,player:r.player,trace}));
  assert(r.events.every(e=>e.fired));
  assert.equal(r.door.x,246);
  assert.equal(r.findById('left-teeth').enabled,false);
  assert.equal(r.findById('gap-teeth').enabled,true);
  assert.equal(r.findById('gap-teeth').state,'up');
  const time=r.time;r.reset();const fresh=new Runtime(level);
  for(const key of ['player','platforms','spikes','door','events','physics'])
    assert.deepEqual(r[key],fresh[key]);
  results.push({hz,time,trace,reset:true});
}
if(!process.argv.includes('--probe')){
  const direct=structuredClone(level);direct.route=[{untilGround:true},{run:'right',untilX:690}];
  assert.equal(play(direct,60,20).r.status,'dead','direct upper approach leaves roof shelter');
  const wrong=structuredClone(level);wrong.route[3]={run:'right',untilX:270};
  assert.equal(play(wrong,60,30).r.status,'dead','releasing past safe left gap hits teeth');
  const upper=structuredClone(level);
  upper.route=upper.route.slice(0,11).concat([{run:'left',dir:'left',untilX:258}]);
  assert.equal(play(upper,60,30).r.status,'dead','upper return misses gravity timing');
  assert.equal(levels.filter(l=>l.id===level.id).length,1);
  const report={results,comparisons:['direct upper approach','overshoot left gap','upper return'],
    exactFidelityVerified:false};
  fs.writeFileSync(__dirname+'/poki-third-ninth-fourth-current-verification.json',
    JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
}

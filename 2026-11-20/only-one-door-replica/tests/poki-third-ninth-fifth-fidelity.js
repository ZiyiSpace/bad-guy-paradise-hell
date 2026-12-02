const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const {play}=require('./poki-third-finale-fidelity');
const level=levels.find(l=>l.id==='3-9-5');
const results=[];
for(const hz of [30,60,120]){
  const {r,trace,phase}=play(level,hz,50);
  if(process.argv.includes('--probe')){
    console.log(JSON.stringify({hz,status:r.status,phase,cause:r.deathCause,
      player:r.player,trace,events:r.events},null,2));break;
  }
  assert.equal(r.status,'won',JSON.stringify({phase,cause:r.deathCause,player:r.player,trace}));
  assert.equal(r.door.x,66);
  assert.equal(r.findById('goal').x,66);
  const time=r.time;r.reset();const fresh=new Runtime(level);
  for(const key of ['player','platforms','door','events','physics','physicsCycleIndex'])
    assert.deepEqual(r[key],fresh[key]);
  results.push({hz,time,trace,reset:true});
}
if(!process.argv.includes('--probe')){
  const early=structuredClone(level);early.route[1]={for:0};
  assert.equal(play(early,60,20).r.status,'dead','early right descent falls below screen');
  const late=structuredClone(level);late.route[1]={for:2.3};
  assert.equal(play(late,60,20).r.status,'dead','late right descent rises beyond roof gap');
  const beneath=structuredClone(level);
  beneath.route=beneath.route.slice(0,8).concat([{run:'right',untilX:72},{for:10}]);
  const blocked=play(beneath,60,25).r;
  assert.equal(blocked.status,'playing','rising directly beneath goal remains blocked');
  assert.equal(levels.filter(l=>l.id===level.id).length,1);
  const report={results,comparisons:['early descent','late descent','directly beneath shifted door'],
    exactFidelityVerified:false};
  fs.writeFileSync(__dirname+'/poki-third-ninth-fifth-current-verification.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
}

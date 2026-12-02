const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const {play}=require('./poki-third-finale-fidelity');
const level=levels.find(l=>l.id==='3-9-1');
const results=[];
for(const hz of [30,60,120]){
  const {r,trace}=play(level,hz,40);
  if(process.argv.includes('--probe')){
    console.log(JSON.stringify({hz,status:r.status,cause:r.deathCause,player:r.player,
      trace,spikes:r.spikes},null,2));break;
  }
  assert.equal(r.status,'won',JSON.stringify({cause:r.deathCause,player:r.player,trace}));
  assert.equal(r.findById('lower-spikes').x,282);
  const time=r.time;r.reset();
  assert.deepEqual(r.player,new Runtime(level).player);
  assert.equal(r.findById('lower-spikes').x,390);
  assert.equal(r.physics.gravity,1800);
  results.push({hz,time,trace,reset:true});
}
if(!process.argv.includes('--probe')){
  const ordinary=structuredClone(level);delete ordinary.physicsCycle;
  ordinary.route=[{run:'right',untilX:885}];
  assert.equal(play(ordinary,60,20).r.status,'dead',
    'fixed downward gravity cannot clear the actual wide teeth');
  const old=structuredClone(level);
  old.route=[{run:'right',untilX:340},{run:'right',jump:true,for:0.65}];
  assert.equal(play(old,60,10).r.status,'dead',
    'the old ordinary-jump route does not solve the measured room');
  const idle=new Runtime(level),samples=[];
  for(let i=0;i<960;i++){
    idle.step(1/120,{});
    if(i%30===0)samples.push({time:idle.time,y:idle.player.y,vy:idle.player.vy,
      gravity:idle.physics.gravity});
  }
  assert(samples.some(s=>s.gravity<0&&s.vy<0));
  assert(samples.some(s=>s.time>4&&s.gravity>0&&s.vy>0));
  assert.equal(idle.gravityDir,1,'source actor stays upright through the cycle');
  const report={results,samples,comparisons:['fixed gravity','old ordinary-jump route'],
    sourceSolutionVerified:true,exactFidelityVerified:false};
  fs.writeFileSync(__dirname+'/poki-third-ninth-first-current-verification.json',
    JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
}

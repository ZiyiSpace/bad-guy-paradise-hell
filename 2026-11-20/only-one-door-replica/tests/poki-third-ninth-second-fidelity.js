const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const {play}=require('./poki-third-finale-fidelity');
const level=levels.find(l=>l.id==='3-9-2');
const results=[];
for(const hz of [30,60,120]){
  const {r,trace}=play(level,hz,40);
  if(process.argv.includes('--probe')){
    console.log(JSON.stringify({hz,status:r.status,cause:r.deathCause,player:r.player,
      trace,events:r.events,platforms:r.platforms},null,2));break;
  }
  assert.equal(r.status,'won',JSON.stringify({cause:r.deathCause,player:r.player,trace}));
  assert(Math.abs(r.findById('roof-first').x-210)<1e-8);
  assert(Math.abs(r.findById('roof-center').x-462)<1e-8);
  assert.equal(r.findById('roof-right').x,894);
  assert.equal(r.findById('long-shelf').w,0);
  assert.equal(r.findById('shelf-remnant').x,858);
  assert.equal(r.findById('shelf-remnant').w,36);
  assert(r.events.every(e=>e.fired));
  const time=r.time;r.reset();
  const fresh=new Runtime(level);
  for(const key of ['player','platforms','events','physics'])
    assert.deepEqual(r[key],fresh[key]);
  results.push({hz,time,trace,reset:true});
}
if(!process.argv.includes('--probe')){
  // The live controller begins after the room's intro/readiness wait.
  // This phase offset reconstructs the observed exit through the gap near578;
  // an immediate start at runtime time0 is a different input sequence.
  const direct=structuredClone(level);direct.route=[{for:0.75},{run:'right',untilX:908}];
  const failed=play(direct,60,20).r;
  assert.equal(failed.status,'dead',
    'the observed late-start Right route must die through a ceiling gap');
  assert(failed.player.x>550&&failed.player.x<610,
    'the failure occurs in the observed gap between the central and right panels');
  const early=structuredClone(level);
  early.route=early.route.slice(0,8).concat([
    {run:'left',dir:'left',untilX:690},{untilGround:true}]);
  assert.equal(play(early,60,20).r.status,'dead',
    'immediate lower-floor reversal misses the next downward phase');
  assert.equal(levels.filter(l=>l.id==='3-9-2').length,1);
  const report={results,comparisons:['late-start continuous Right','immediate lower-floor reversal'],
    sourceSolutionVerified:true,exactFidelityVerified:false};
  fs.writeFileSync(__dirname+'/poki-third-ninth-second-current-verification.json',
    JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
}

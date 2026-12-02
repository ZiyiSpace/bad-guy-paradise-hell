const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const {play}=require('./poki-third-seventh-door-first-fidelity');
const level=levels.find(l=>l.id==='3-7-2');
if(require.main===module){
  const results=[];
  for(const hz of [30,60,120]){
    const {r,phase,trace}=play(level,hz,15);
    assert.equal(r.status,'won',JSON.stringify({phase,player:r.player,cause:r.deathCause,trace}));
    assert.ok(r.events.every(e=>e.fired),'full split, sink and departing blade');
    assert.equal(r.player.groundId,'floor','return after mountains have sunk');
    assert.ok(r.ramps.every(q=>q.y===216));
    assert.ok(r.saws[0].x<-120,'blade leaves to the left');
    const time=r.time;r.reset();const fresh=new Runtime(level);
    for(const key of ['player','ramps','saws','platforms','events','pending','door'])
      assert.deepEqual(r[key],fresh[key],key+' reset');
    results.push({hz,time,trace,reset:'passed'});
  }
  const measured=structuredClone(level);measured.route[0].untilX=546;
  const measuredResult=play(measured);
  assert.equal(measuredResult.r.status,'won','source measured jump route remains playable');
  assert.ok(measuredResult.trace[0].y>=185&&measuredResult.trace[0].y<=210,'observed source valley jump height');
  const direct=structuredClone(level);direct.route=[{run:'right',untilX:999}];
  const failed=play(direct);
  assert.equal(failed.r.status,'dead');
  assert.equal(failed.r.deathCause,'saw','source constant right dies in exposed valley teeth');
  assert.ok(failed.r.player.x>530&&failed.r.player.x<590);
  const horizontal=structuredClone(level);horizontal.ramps.forEach(q=>q.projectRun=false);
  const other=play(horizontal);
  assert.ok(Math.abs(other.trace[0].y-measuredResult.trace[0].y)>35,'flat horizontal speed contradicts source jump height');
  console.log(JSON.stringify({results,comparisons:[
    {route:'constant right',status:failed.r.status,cause:failed.r.deathCause,x:failed.r.player.x},
    {movement:'no slope projection',jumpY:other.trace[0].y,sourceJumpY:192},
    {route:'source measured jump',jumpY:measuredResult.trace[0].y,status:measuredResult.r.status}
  ],referenceComplete:false,exactMotionVerified:false},null,2));
}
module.exports={level,play};

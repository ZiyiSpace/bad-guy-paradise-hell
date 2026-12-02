const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const inputFor=require('./route-input');
const done=require('./route-condition');
const level=levels.find(l=>l.id==='3-7-1');
function play(candidate=level,hz=60,limit=12){
  const r=new Runtime(candidate),trace=[];
  let phase=0,elapsed=0,bank=0;
  while(r.time<limit&&r.status==='playing'){
    bank+=1/hz;
    while(bank+1e-9>=1/120&&r.status==='playing'){
      const part=candidate.route[phase]||{};
      r.step(1/120,inputFor(r,part,elapsed));elapsed+=1/120;bank-=1/120;
      if(done(r,part,elapsed+1e-9)){
        trace.push({phase,time:r.time,x:r.player.x,y:r.player.y,status:r.status,
          balls:r.saws.map(s=>({x:s.x,y:s.y,alive:s.alive,contacts:s.ballMotion?.contacts}))});
        phase++;elapsed=0;
      }
    }
  }
  return{r,phase,trace};
}
if(require.main===module){
  const results=[];
  for(const hz of [30,60,120]){
    const {r,phase,trace}=play(level,hz);
    assert.equal(r.status,'won',JSON.stringify({phase,cause:r.deathCause,player:r.player,trace}));
    assert.ok(r.events.every(e=>e.fired));
    assert.ok(r.saws[0].ballMotion.contacts>=2);
    const time=r.time;r.reset();const fresh=new Runtime(level);
    for(const key of ['platforms','ramps','events','pending','player','saws','door'])
      assert.deepEqual(r[key],fresh[key],key+' reset');
    results.push({hz,time,trace,reset:'passed'});
  }
  const direct=structuredClone(level);direct.route=[{run:'right',untilX:999}];
  const directResult=play(direct);
  assert.equal(directResult.r.status,'dead','source constant right hits the second falling ball');
  const noRetreat=structuredClone(level);
  noRetreat.route=level.route.slice(0,2).concat([{run:'right',untilX:999}]);
  const noRetreatResult=play(noRetreat);
  assert.equal(noRetreatResult.r.status,'dead','source middle wait alone hits horizontal ball');
  const jumping=structuredClone(noRetreat);
  jumping.route=level.route.slice(0,2).concat([{run:'right',untilX:750},
    {run:'right',jump:true,untilX:999}]);
  assert.equal(play(jumping).r.status,'dead','source last jump does not clear horizontal ball');
  console.log(JSON.stringify({results,comparisons:[
    {route:'constant right',end:directResult.r.status,x:directResult.r.player.x},
    {route:'middle wait without retreat',end:noRetreatResult.r.status,x:noRetreatResult.r.player.x},
    {route:'last jump',end:'dead'}],referenceComplete:false},null,2));
}
module.exports={play,level};

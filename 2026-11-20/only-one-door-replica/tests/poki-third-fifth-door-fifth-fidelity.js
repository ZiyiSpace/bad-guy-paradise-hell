const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const inputFor=require('./route-input');
const done=require('./route-condition');
const level=levels.find(l=>l.id==='3-5-5');
function play(candidate=level,hz=60,limit=12){
  const r=new Runtime(candidate),trace=[];
  let phase=0,elapsed=0,bank=0;
  while(r.time<limit&&r.status==='playing'){
    bank+=1/hz;
    while(bank+1e-9>=1/120&&r.status==='playing'){
      const part=candidate.route[phase]||{};
      r.step(1/120,inputFor(r,part,elapsed));elapsed+=1/120;bank-=1/120;
      if(done(r,part,elapsed+1e-9)){
        trace.push({phase,time:r.time,x:r.player.x,y:r.player.y,
          ground:r.player.groundId,status:r.status,
          first:r.findById('first-bump').x,stub:r.findById('first-stub').h,
          column:r.findById('middle-column').x,late:r.findById('late-bump').x});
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
    assert.equal(r.findById('first-stub').h,0);
    assert.equal(r.findById('middle-column').x,426);
    assert.equal(r.findById('exit-step').y,324);
    assert.ok(trace.some(t=>t.ground==='first-bump'),'backtrack lands on the bump');
    const time=r.time;r.reset();const fresh=new Runtime(level);
    for(const key of ['platforms','spikes','events','pending','player','door'])
      assert.deepEqual(r[key],fresh[key],key+' reset');
    results.push({hz,time,trace,reset:'passed'});
  }
  const walk=structuredClone(level);walk.route=[{run:'right',untilX:150}];
  assert.equal(play(walk).r.status,'dead','first bump pushes ordinary walk off the platform');
  const stationary=structuredClone(walk);
  stationary.events[1].actions=[];
  assert.equal(play(stationary).r.status,'playing','same walk survives when bump does not move left');
  const early=structuredClone(level);
  early.route=level.route.slice(0,7).concat([
    {run:'right',jump:true,untilX:306},{untilGround:true}]);
  assert.equal(play(early).r.status,'dead','immediate forward jump hits the descending stub then teeth');
  const noStub=structuredClone(early);
  noStub.events[3].actions=[];
  assert.equal(play(noStub).r.status,'playing','same forward jump survives without the stub');
  assert.equal(levels.filter(l=>l.id===level.id).length,1);
  console.log(JSON.stringify({results,negatives:['first bump pushes walker off','early forward jump'],
    comparison:'stationary bump and absent stub change the corresponding source failure outcomes',
    source:'continuous native r5+r6,50/50 trusted keys and map return',
    referenceComplete:false},null,2));
}
module.exports={play,level};

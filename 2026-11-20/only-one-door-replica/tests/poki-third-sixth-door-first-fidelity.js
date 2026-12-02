const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const inputFor=require('./route-input');
const done=require('./route-condition');
const level=levels.find(l=>l.id==='3-6-1');
function play(candidate=level,hz=60,limit=16){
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
          floor:r.findById('moving-floor').x,
          second:r.findById('second-block').x,
          teeth:r.findById('last-block-teeth').rise});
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
    assert.equal(r.findById('moving-floor').w,144);
    assert.equal(r.findById('second-block').x,498);
    assert.equal(r.findById('last-block-teeth').rise,0);
    for(const id of ['first-block','second-block','third-block','last-block'])
      assert.ok(trace.some(t=>t.ground===id),id+' route landing');
    const time=r.time;r.reset();const fresh=new Runtime(level);
    for(const key of ['platforms','spikes','events','pending','player','door'])
      assert.deepEqual(r[key],fresh[key],key+' reset');
    results.push({hz,time,trace,reset:'passed'});
  }
  const rush=structuredClone(level);
  rush.route=level.route.slice(0,5).concat([{run:'right',untilX:330}]);
  assert.equal(play(rush,60,4.5).r.status,'dead','running ahead of the moving floor falls');
  const wider=structuredClone(rush);
  wider.events[0].actions[0].to=400;
  wider.events[1].when.entityAt.to=400;
  assert.equal(play(wider,60,4.5).r.status,'playing','same walk stays supported on a wider floor');
  const early=structuredClone(level);
  early.route=level.route.slice(0,14).concat([
    {run:'right',jump:true,untilX:792},{untilGround:true}]);
  assert.equal(play(early).r.status,'dead','forward jump lands on hidden final block teeth');
  const noTeeth=structuredClone(early);noTeeth.events[3].actions=[];
  assert.equal(play(noTeeth).r.status,'playing','same forward jump survives without teeth');
  assert.equal(levels.filter(l=>l.id===level.id).length,1);
  console.log(JSON.stringify({results,
    comparisons:['running ahead vs wider support','early forward jump vs absent teeth'],
    source:'r7+r8 native42/42 trusted events, victory demon',
    referenceComplete:false},null,2));
}
module.exports={play,level};

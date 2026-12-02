const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const inputFor=require('./route-input');
const done=require('./route-condition');
const level=levels.find(l=>l.id==='3-6-2');
function play(candidate=level,hz=60,limit=18){
  const r=new Runtime(candidate),trace=[];
  let phase=0,elapsed=0,bank=0;
  while(r.time<limit&&r.status==='playing'){
    bank+=1/hz;
    while(bank+1e-9>=1/120&&r.status==='playing'){
      const part=candidate.route[phase]||{};
      r.step(1/120,inputFor(r,part,elapsed));elapsed+=1/120;bank-=1/120;
      if(done(r,part,elapsed+1e-9)){
        trace.push({phase,time:r.time,x:r.player.x,y:r.player.y,
          ground:r.player.groundId,status:r.status,floor:r.findById('moving-floor').x});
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
    assert.equal(r.findById('moving-floor').w,108);
    assert.equal(r.findById('left-step-1').solid,false);
    assert.equal(r.findById('left-step-0').h,144);
    for(const side of ['left','right']) for(let i=0;i<5;i++)
      assert.ok(trace.some(t=>t.ground===side+'-step-'+i),side+' step '+i);
    assert.equal(trace.filter(t=>level.route[t.phase].untilGroundId==='moving-floor').length,2);
    const time=r.time;r.reset();const fresh=new Runtime(level);
    for(const key of ['platforms','events','pending','player','door'])
      assert.deepEqual(r[key],fresh[key],key+' reset');
    results.push({hz,time,trace,reset:'passed'});
  }
  const rushed=structuredClone(level);
  rushed.route[rushed.route.length-1]={run:'left',dir:'left',untilX:0};
  assert.equal(play(rushed).r.status,'dead','constant left input outruns the final moving floor');
  const closed=structuredClone(level);closed.events[2].actions=[];
  const stalled=play(closed);
  assert.equal(stalled.r.status,'playing','without the new gap the final drop is blocked');
  assert.equal(stalled.r.player.groundId,'left-step-1');
  assert.equal(levels.filter(l=>l.id===level.id).length,1);
  console.log(JSON.stringify({results,comparisons:[
    'constant left input vs passive floor carry','visible new gap vs unchanged staircase'],
    source:'r4 native51/51 trusted keys and victory demon',
    referenceComplete:false},null,2));
}
module.exports={play,level};

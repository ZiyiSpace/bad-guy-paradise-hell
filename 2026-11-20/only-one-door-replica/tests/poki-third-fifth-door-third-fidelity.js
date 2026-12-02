const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const inputFor=require('./route-input');
const done=require('./route-condition');
const level=levels.find(l=>l.id==='3-5-3');
function play(candidate=level,hz=60,limit=15){
  const r=new Runtime(candidate),trace=[];
  let phase=0,elapsed=0,bank=0;
  while(r.time<limit&&r.status==='playing'){
    bank+=1/hz;
    while(bank+1e-9>=1/120&&r.status==='playing'){
      const part=candidate.route[phase]||{};
      r.step(1/120,inputFor(r,part,elapsed));elapsed+=1/120;bank-=1/120;
      if(done(r,part,elapsed+1e-9)){
        trace.push({phase,time:r.time,x:r.player.x,y:r.player.y,
          ground:r.player.groundId,chaser:r.findById('chasing-column').x,status:r.status});
        phase++;elapsed=0;
      }
    }
  }
  return {r,phase,trace};
}
if(require.main===module){
  const results=[];
  for(const hz of [30,60,120]){
    const {r,phase,trace}=play(level,hz);
    assert.equal(r.status,'won',JSON.stringify({phase,cause:r.deathCause,player:r.player,trace}));
    assert.equal(r.door.x,138,'the route returns to the shifted door');
    assert.equal(r.player.onGround,true,'the source door requires the final landing');
    assert.ok(r.events.every(e=>e.fired),'both hidden steps appear during ascent');
    assert.equal(r.findById('chasing-column').w,36,'the moving column keeps its grid width');
    const time=r.time;r.reset();const fresh=new Runtime(level);
    for(const key of ['platforms','events','pending','player','door'])assert.deepEqual(r[key],fresh[key],key+' reset');
    results.push({hz,time,trace,reset:'passed'});
  }
  const straight=structuredClone(level);
  straight.route=level.route.slice(0,10).concat([{run:'left',dir:'left',untilX:600}]);
  const trapped=play(straight);
  assert.equal(trapped.r.status,'dead','the ceiling traps a direct leftward route');
  const stationary=structuredClone(straight);
  stationary.events[0].actions=[];
  assert.equal(play(stationary).r.status,'playing','the same trapped actor survives without the chasing wall');
  const brownSolid=structuredClone(level);
  brownSolid.platforms.push({id:'wrong-brown-base',x:246,y:288,w:36,h:36});
  assert.equal(play(brownSolid).r.status,'dead','making the source visual base solid prevents the observed lower passage');
  const unjumped=structuredClone(level);
  unjumped.route[22].jump=false;
  assert.equal(play(unjumped).r.status,'dead','walking off the high step hits the newly revealed block');
  const missingStep=structuredClone(unjumped);missingStep.events[1].actions=[];
  assert.equal(play(missingStep).r.status,'won','the same walk succeeds without the revealed block');
  assert.equal(levels.filter(l=>l.id===level.id).length,1);
  console.log(JSON.stringify({results,negatives:['direct leftward route','visual base made solid','missing revealed step'],
    comparison:'a trapped actor survives with a stationary wall and dies with the pursuing wall',
    source:'native r13,96/96 trusted keys and victory demon',
    referenceComplete:false},null,2));
}
module.exports={play,level};

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const {play}=require('./poki-third-finale-fidelity');
const level=levels.find(l=>l.id==='3-9-3');
const results=[];
for(const hz of [30,60,120]){
  const {r,trace,phase}=play(level,hz,60);
  if(process.argv.includes('--probe')){
    console.log(JSON.stringify({hz,status:r.status,phase,cause:r.deathCause,
      player:r.player,trace,sensors:r.sensors,roof:r.findById('moving-roof')},null,2));break;
  }
  assert.equal(r.status,'won',JSON.stringify({phase,cause:r.deathCause,player:r.player,trace}));
  assert(r.sensors.every(s=>s.fired));
  const times=r.sensors.map(s=>s.firedAt);
  assert(times.every((t,i)=>i===0||t>times[i-1]),'four contacts occur in source order');
  for(const id of ['bar-1','bar-2','bar-3','bar-4'])assert.equal(r.findById(id).solid,false);
  const time=r.time;r.reset();const fresh=new Runtime(level);
  for(const key of ['player','platforms','sensors','events','physics'])
    assert.deepEqual(r[key],fresh[key]);
  results.push({hz,time,trace,buttonTimes:times,reset:true});
}
if(!process.argv.includes('--probe')){
  const direct=structuredClone(level);direct.route=[{untilGround:true},{run:'right',untilX:999}];
  assert.equal(play(direct,60,20).r.status,'dead','idle at right wall leaves roof shelter');
  const closed=new Runtime(level);
  for(let i=0;i<120;i++)closed.step(1/120,{});
  assert.equal(closed.status,'playing');
  assert.equal(closed.player.y,367,'unpressed hatch supports the player');
  assert(closed.sensors.every(s=>!s.fired));
  assert.equal(closed.findById('moving-roof').x,390,'roof waits for movement');
  const early=structuredClone(level);
  early.route=early.route.slice(0,6).concat([
    {run:'left',dir:'left',untilSensor:'left-floor-button'}]);
  assert.equal(play(early,60,30).r.status,'dead','early crossing misses the moving roof');
  assert.equal(levels.filter(l=>l.id===level.id).length,1);
  const report={results,comparisons:['continuous Right','unpressed hatch',
    'immediate left after third button'],exactFidelityVerified:false};
  fs.writeFileSync(__dirname+'/poki-third-ninth-third-current-verification.json',
    JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
}

'use strict';
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const done=require('./route-condition');
const getInput=require('./route-input');
function run(stage=1,hz=60,omitJump=-1,levelOverride) {
  const level=levelOverride||levels.find(l=>l.id==='3-11-'+stage);
  const r=new Runtime(level),trace=[];
  let phase=0,started=0;
  while(r.status==='playing'&&r.time<55) {
    const part=level.route[phase]||{};
    if(done(r,part,r.time-started+1e-9)) {
      trace.push({phase,time:r.time,x:r.player.x,y:r.player.y,
        gravity:r.gravityDir,ground:r.player.groundId});
      phase++;started=r.time;continue;
    }
    const input=getInput(r,part,r.time-started);
    if(phase===omitJump)input.jump=false;
    r.step(1/hz,input);
  }
  return {r,trace,phase};
}
module.exports=run;
if(require.main===module) {
  for(const hz of [30,60,120]) {
    const {r,trace,phase}=run(Number(process.argv[2]||1),hz);
    console.log(JSON.stringify({hz,status:r.status,time:r.time,phase,
      cause:r.deathCause,player:r.player,events:r.events,trace},null,2));
  }
}

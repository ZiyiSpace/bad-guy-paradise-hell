const fs=require('fs');
const assert=require('assert/strict');
const {Runtime}=require('../outputs/js/core.js');
const levels=require('../outputs/js/levels.js');
const done=require('./route-condition.js');
const input=require('./route-input.js');
function run(level,fps=60,route=level.route) {
  const r=new Runtime(level),trace=[];let phase=0,started=0;
  while(r.status==='playing'&&r.time<100) {
    while(phase<route.length&&done(r,route[phase],r.time-started+1e-9)) {
      trace.push({phase,time:r.time,player:{...r.player},
        events:r.events.map(e=>e.fired),
        blocks:r.platforms.filter(p=>p.kind==='companion').map(p=>({id:p.id,x:p.x,y:p.y,w:p.w,h:p.h}))});
      phase++;started=r.time;
    }
    if(r.time-started>(level.routePhaseTimeout||16))break;
    r.step(1/fps,input(r,route[phase]||{},r.time-started));
  }
  return {id:level.id,fps,status:r.status,cause:r.deathCause,time:r.time,
    phase,player:{...r.player},events:r.events.map(e=>e.fired),trace};
}
if(require.main===module) {
  const selected=process.argv[2]||'all';
  const results=levels.filter(l=>l.chapter===3&&l.doorNo===12&&
    (selected==='all'||l.stage===Number(selected))).map(l=>run(l));
  fs.writeFileSync(__dirname+'/poki-third-twelfth-route-results.json',JSON.stringify(results,null,2));
  for(const r of results)console.log({id:r.id,status:r.status,phase:r.phase,time:r.time,
    cause:r.cause,player:{x:r.player.x,y:r.player.y,ground:r.player.groundId},events:r.events});
  if(process.argv.includes('--assert')) for(const r of results)assert.equal(r.status,'won',r.id);
}
module.exports={run};

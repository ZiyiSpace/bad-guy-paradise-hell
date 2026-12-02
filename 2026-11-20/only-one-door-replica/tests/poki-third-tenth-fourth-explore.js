'use strict';
const {Runtime}=require('../outputs/js/core');
const room=require('../outputs/js/levels').find(l=>l.id==='3-10-4');
const results=[];
for(const lookAhead of [0.08,0.12,0.16,0.2,0.25]){
  const r=new Runtime(room),trace=[];
  let reversed=null,jumpUntil=0,lastJump=-1;
  while(r.status==='playing'&&r.time<45){
    if(reversed===null&&r.players.every(p=>p.y>250))reversed=r.time;
    const direction=reversed===null?1:-1;
    const danger=r.players.some(p=>{
      if(!p.onGround)return false;
      const speed=p.physics.runSpeed||r.physics.runSpeed;
      const ahead=direction>0?p.x+p.w:p.x;
      const within=x=>direction*(x-ahead)>=-6&&direction*(x-ahead)<speed*lookAhead+12;
      const block=r.platforms.some(b=>b.solid&&b.alive&&b.y<p.y+p.h-5&&
        b.y+b.h>p.y+5&&within(direction>0?b.x:b.x+b.w));
      const wheel=r.saws.some(s=>s.alive&&Math.abs(s.y-p.y-p.h)<s.r+12&&
        within(s.x-direction*s.r));
      const hole=r.pits.some(h=>h.enabled&&Math.abs(h.top-p.y-p.h)<5&&
        within(direction>0?h.left:h.right));
      return block||wheel||hole;
    });
    if(danger&&r.time-lastJump>0.13){lastJump=r.time;jumpUntil=r.time+0.05;}
    const jump=r.time<jumpUntil;
    r.step(1/120,{right:reversed===null,left:reversed!==null,jump});
    if(Math.round(r.time*120)%60===0)trace.push({time:r.time,
      actors:r.players.map(p=>({x:p.x,y:p.y,ground:p.onGround})),reversed});
  }
  results.push({lookAhead,end:r.status,time:r.time,cause:r.deathCause,
    deathActor:r.deathActorIndex,actors:r.players,trace});
}
require('node:fs').writeFileSync(__dirname+'/poki-third-tenth-fourth-explore.json',
  JSON.stringify(results,null,2));
console.log(JSON.stringify(results.map(({lookAhead,end,time,cause,deathActor,actors})=>({
  lookAhead,end,time,cause,deathActor,actors:actors.map(p=>[p.x,p.y])
}))));

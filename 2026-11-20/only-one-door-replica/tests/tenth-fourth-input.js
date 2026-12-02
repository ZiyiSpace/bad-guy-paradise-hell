/* Choose ordinary keys from observed local runtime conditions; never mutate the world. */
module.exports = function tenthFourthInput(r, part, state) {
  let left=part.run==='left',right=part.run==='right';
  if(part.holdX!==undefined){
    left=r.player.x>part.holdX+4;right=r.player.x<part.holdX-4;
  }
  let jump=!!(part.jump||part.hop);
  if(part.avoidObstacles){
    const direction=right?1:-1,lookAhead=part.avoidObstacles.lookAhead;
    const danger=r.players.some(p=>{
      if(!p.onGround)return false;
      const speed=p.physics.runSpeed||r.physics.runSpeed;
      const ahead=direction>0?p.x+p.w:p.x;
      const within=x=>direction*(x-ahead)>=-6&&direction*(x-ahead)<speed*lookAhead+12;
      const block=r.platforms.some(b=>b.solid&&b.alive&&b.w<100&&b.x>30&&
        b.x+b.w<930&&b.y<p.y+p.h-5&&
        b.y+b.h>p.y+5&&within(direction>0?b.x:b.x+b.w));
      const wheel=r.saws.some(s=>s.alive&&Math.abs(s.y-p.y-p.h)<s.r+12&&
        within(s.x-direction*s.r));
      const hole=r.pits.some(h=>h.enabled&&Math.abs(h.top-p.y-p.h)<5&&
        within(direction>0?h.left:h.right));
      return block||wheel||hole;
    });
    const pitApproach=r.players.some(p=>!p.onGround&&p.vy>=0&&r.pits.some(h=>
      h.enabled&&Math.abs(h.top-p.y-p.h)<45&&
      (direction>0?p.x+p.w<=h.left&&h.left-p.x-p.w<36:
        p.x>=h.right&&p.x-h.right<36)));
    const wheelApproach=r.players.some(p=>!p.onGround&&p.vy>=0&&r.saws.some(s=>{
      if(!s.alive||p.y>=s.y)return false;
      const gap=direction>0?s.x-s.r-p.x-p.w:p.x-s.x-s.r;
      const speed=p.physics.runSpeed||r.physics.runSpeed;
      if(gap<0||gap>=speed*0.4+36)return false;
      const column=r.platforms.find(b=>b.alive&&b.solid&&b.w<100&&
        s.x>=b.x&&s.x<=b.x+b.w&&b.y<s.y);
      const target=column?(direction>0?column.x:column.x+column.w):
        s.x-direction*s.r;
      const seconds=Math.max(0,direction*(target-(direction>0?p.x+p.w:p.x))/speed);
      const physics={...r.physics,...p.physics};
      let y=p.y+p.h,vy=p.vy;
      for(let t=0;t<seconds;t+=1/120){
        const dt=Math.min(1/120,seconds-t);
        vy=Math.min(physics.maxFall,vy+physics.gravity*dt);y+=vy*dt;
      }
      return y>=(column?column.y:s.y-s.r)-2;
    }));
    if(pitApproach||wheelApproach){left=false;right=false;}
    if(danger&&r.time-(state.lastJump??-1)>0.13){
      state.lastJump=r.time;state.jumpUntil=r.time+0.05;
    }
    jump=r.time<(state.jumpUntil||0);
  }
  return {left,right,jump};
};

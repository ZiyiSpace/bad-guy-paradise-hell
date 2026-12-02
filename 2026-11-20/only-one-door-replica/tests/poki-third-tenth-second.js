'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const done=require('./route-condition');
const room=levels.find(l=>l.id==='3-10-2');
function run(hz,options={}){
  const r=new Runtime(room),trace=[];
  let phase=0,started=0;
  while(r.status==='playing'&&r.time<30){
    const part=room.route[phase]||{};
    if(done(r,part,r.time-started+1e-9)){
      trace.push({phase,time:r.time,actors:r.players.map(p=>({x:p.x,y:p.y,ground:p.onGround})),
        button:r.findById('floor-button').fired});
      phase++;started=r.time;continue;
    }
    r.step(1/hz,{left:part.run==='left',right:part.run==='right',
      jump:!!part.jump&&phase!==options.omitJump});
  }
  return {r,trace,phase};
}
const routes=[30,60,120].map(hz=>{
  const {r,trace,phase}=run(hz);
  assert.equal(r.status,'won',JSON.stringify({hz,phase,cause:r.deathCause,
    actor:r.deathActorIndex,actors:r.players,trace}));
  assert.equal(r.players.length,4);
  assert.ok(r.findById('floor-button').fired);
  assert.equal(r.findById('middle-floor').w,576);
  assert.ok(r.pits.find(p=>p.id==='bottom-pit').enabled);
  assert.ok(trace.some(t=>t.actors.every(p=>p.y>=216)));
  r.reset();
  assert.deepEqual(r.players,new Runtime(room).players);
  assert.equal(r.findById('middle-floor').w,900);
  assert.equal(r.pits.find(p=>p.id==='bottom-pit').enabled,false);
  return {hz,won:true,time:trace.at(-1).time,reset:true,trace};
});
const missed=run(120,{omitJump:18}).r;
assert.equal(missed.status,'dead','first missing lower-lane jump falls into pit');
const solidWall=JSON.parse(JSON.stringify(room));
solidWall.platforms.find(p=>p.id==='upper-wall').oneWay=false;
const solid=new Runtime(solidWall);
solid.step(1/120,{left:true});
assert.ok(solid.players[1].x>=930,
  'a fully solid initially overlapping wall ejects secondary bodies, unlike guide spacing');
assert.equal(room.reference.originalSolutionVerified,false);
assert.equal(room.reference.exactFidelityVerified,false);
const report={
  scope:'Integrated guide-derived candidate. Native source fidelity and initial spawn remain unverified.',
  routes,
  comparison:{missedLowerJumpDies:true,fullySolidEmbeddedWallBreaksSpacing:true},
  pending:room.reference.pending
};
fs.writeFileSync(__dirname+'/poki-third-tenth-second-current-verification.json',
  JSON.stringify(report,null,2));
console.log(report);

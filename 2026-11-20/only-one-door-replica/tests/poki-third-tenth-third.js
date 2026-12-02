'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const done=require('./route-condition');
const room=levels.find(l=>l.id==='3-10-3');
function run(hz,options={}){
  const r=new Runtime(room),trace=[];
  let phase=0,started=0;
  while(r.status==='playing'&&r.time<40){
    const part=room.route[phase]||{};
    if(done(r,part,r.time-started+1e-9)){
      trace.push({phase,time:r.time,actors:r.players.map(p=>({x:p.x,y:p.y,ground:p.onGround})),
        events:r.events.map(e=>e.fired)});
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
  assert.equal(r.players.length,2);
  assert.ok(r.events.every(e=>e.fired),JSON.stringify({hz,phase,
    events:r.events.map(e=>e.fired),trace}));
  assert.ok(r.players.every(p=>p.entryPassThrough.length===0));
  r.reset();
  assert.deepEqual(r.players,new Runtime(room).players);
  return {hz,won:true,time:trace.at(-1).time,reset:true,trace};
});
const noJump=run(120,{omitJump:9}).r;
assert.equal(noJump.status,'dead','mirrored right body hits its own second-lane teeth');
assert.equal(noJump.deathActorIndex,1);
const noFinal=run(120,{omitJump:20}).r;
assert.notEqual(noFinal.status,'won','walking under the pedestal cannot enter elevated door');
assert.equal(room.reference.originalSolutionVerified,false);
assert.equal(room.reference.exactFidelityVerified,false);
const report={
  scope:'Guide-derived mirrored maze candidate; original native fidelity remains pending.',
  routes,comparison:{noMirroredJumpDies:true,noFinalJumpCannotWin:true},
  pending:room.reference.pending
};
fs.writeFileSync(__dirname+'/poki-third-tenth-third-current-verification.json',
  JSON.stringify(report,null,2));
console.log(report);

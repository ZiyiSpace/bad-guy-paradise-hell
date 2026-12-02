'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const done=require('./route-condition'),input=require('./tenth-fourth-input');
const room=levels.find(l=>l.id==='3-10-4');
function run(hz,options={}){
  const r=new Runtime(room),trace=[],state={};
  let phase=0,started=0,lastJump=false;
  while(r.status==='playing'&&r.time<40){
    const part=room.route[phase]||{};
    if(done(r,part,r.time-started+1e-9)){phase++;started=r.time;}
    const keys=input(r,room.route[phase]||{},state);
    if(options.noJump)keys.jump=false;
    if(keys.jump&&!lastJump)trace.push({time:r.time,phase,
      actors:r.players.map(p=>({x:p.x,y:p.y,ground:p.onGround}))});
    lastJump=keys.jump;r.step(1/hz,keys);
  }
  return {r,trace,phase};
}
const results=[30,60,120].map(hz=>{
  const {r,trace,phase}=run(hz);
  assert.equal(r.status,'won',JSON.stringify({hz,phase,cause:r.deathCause,
    actor:r.deathActorIndex,actors:r.players,trace}));
  assert.equal(r.players.length,6);
  assert.ok(r.events.every(e=>e.fired));
  assert.equal(r.physics.runSpeed,180,'individual speeds do not overwrite shared physics');
  r.reset();assert.deepEqual(r.players,new Runtime(room).players);
  return {hz,won:true,time:trace.at(-1).time,reset:true,trace};
});
const noJump=run(120,{noJump:true}).r;
assert.equal(noJump.status,'dead');
const report={scope:'Guide candidate, independent actors with different physics.',
  results,comparison:{noJumpDies:true},sourceVerified:false,exactFidelityVerified:false};
fs.writeFileSync(__dirname+'/poki-third-tenth-fourth-current-verification.json',
  JSON.stringify(report,null,2));
console.log({results:results.map(({hz,time})=>({hz,time})),noJumpDies:true});

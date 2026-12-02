'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const done=require('./route-condition');
const room=levels.find(l=>l.id==='3-10-5');
function run(hz,options={}){
  const r=new Runtime(room),trace=[];
  let phase=0,started=0;
  while(r.status==='playing'&&r.time<25){
    const part=room.route[phase]||{};
    if(done(r,part,r.time-started+1e-9)){
      trace.push({time:r.time,phase,actors:r.players.map(p=>({
        x:p.x,y:p.y,ground:p.onGround,groundId:p.groundId
      }))});
      phase++;started=r.time;
    }
    const next=room.route[phase]||{};
    const keys={left:next.run==='left',right:next.run==='right',jump:!!next.jump};
    if(next.holdX!==undefined){
      keys.left=r.player.x>next.holdX+4;keys.right=r.player.x<next.holdX-4;
    }
    if(options.noJump)keys.jump=false;
    if(options.stayRight)keys.left=false;
    r.step(1/hz,keys);
  }
  return {r,trace,phase};
}
const results=[30,60,120].map(hz=>{
  const {r,trace,phase}=run(hz);
  assert.equal(r.status,'won',JSON.stringify({hz,phase,time:r.time,cause:r.deathCause,
    actor:r.deathActorIndex,actors:r.players,events:r.events.map(e=>e.fired),trace}));
  assert.equal(r.players.length,5);
  assert.ok(r.events.every(e=>e.fired));
  assert.ok(r.players.slice(0,4).every(p=>p.onGround&&p.y===331));
  assert.ok(r.player.y<r.level.door.y,'primary stays above door while fifth completes');
  assert.ok(trace.some(t=>t.phase===7&&t.actors.every(p=>p.y<=140)),
    'continuous jump reaches upper lane without resetting traps');
  assert.ok(r.platforms.filter(p=>p.id.startsWith('lower-block-'))
    .every((p,i)=>p.x===102+180*i));
  assert.equal(r.findById('first-floor-teeth').alive,false);
  assert.ok(r.spikes.filter(s=>s.id.startsWith('lower-teeth-')).every(s=>s.rise===1));
  r.reset();assert.deepEqual(r.players,new Runtime(room).players);
  assert.equal(r.findById('lower-block-0').alive,false);
  assert.equal(r.findById('first-floor-teeth').rise,0);
  assert.equal(r.findById('second-side-wheel').alive,false);
  return {hz,time:trace.at(-1).time,won:true,reset:true,trace};
});
const noJump=run(120,{noJump:true});
assert.equal(noJump.r.status,'playing');
assert.equal(noJump.r.player.groundId,'lower-block-0');
assert.equal(noJump.r.events[8].fired,false);
const stayRight=run(120,{stayRight:true});
assert.equal(stayRight.r.status,'dead');
const report={scope:'Integrated guide candidate; source-native verification pending.',
  results,comparison:{noJumpCannotPass:true,stayRightDies:true,
    jumpNotReset:'Guide801.6..801.9 continuous ascent; lower traps persist.'},
  sourceVerified:false,exactFidelityVerified:false};
fs.writeFileSync(__dirname+'/poki-third-tenth-fifth-current-verification.json',
  JSON.stringify(report,null,2));
console.log({results:results.map(({hz,time})=>({hz,time})),comparison:report.comparison});

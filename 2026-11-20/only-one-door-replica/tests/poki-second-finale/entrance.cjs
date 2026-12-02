const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Runtime}=require('../../outputs/js/core.js');
const levels=require('../../outputs/js/levels.js');
const inputFor=require('../route-input.js'),done=require('../route-condition.js');
const level=levels.find(l=>l.id==='2-14-final');
const runtime=new Runtime(level),frames=[],phases=[];
const route=level.route.slice(0,24).concat({run:'right',untilX:1440});
let phase=0,elapsed=0;
for(let frame=0;frame<9000&&phase<route.length&&runtime.status==='playing';frame++){
  const step=route[phase];
  runtime.step(1/120,inputFor(runtime,step,elapsed));
  elapsed+=1/120;
  if(frame%4===0)frames.push({frame,phase,status:runtime.status,
    player:{...runtime.player},camera:runtime.cameraOffsetX,
    sensors:runtime.sensors.map(s=>({id:s.id,fired:s.fired})),
    platforms:runtime.platforms.map(p=>({id:p.id,x:p.x,y:p.y,w:p.w,solid:p.solid}))});
  if(done(runtime,step,elapsed)){
    phases.push({phase,time:runtime.time,player:{...runtime.player}});
    phase++;elapsed=0;
  }
}
fs.mkdirSync(__dirname+'/evidence',{recursive:true});
fs.writeFileSync(__dirname+'/evidence/node-entrance.json',JSON.stringify({phase,phases,frames}));
assert.equal(runtime.status,'playing',`phase ${phase}: ${runtime.deathCause}`);
assert.equal(phase,route.length,`stalled phase ${phase}: ${JSON.stringify(runtime.player)}`);
assert.equal(runtime.findById('roof-switch').fired,true);
assert.equal(runtime.findById('floor-button').fired,false);
assert.equal(runtime.findById('jump-bridge').y,351);
assert.equal(runtime.findById('entry-beam').w,570);
assert.equal(runtime.findById('right-tail').w,180);
assert(runtime.cameraOffsetX>900);
const trap=new Runtime(level);
for(let frame=0;frame<1200&&trap.status==='playing';frame++)trap.step(1/120,{right:true});
assert.equal(trap.findById('floor-button').fired,true);
assert.equal(trap.status,'dead');
trap.reset();
assert.equal(trap.cameraOffsetX,0);
assert.equal(trap.findById('floor-button').fired,false);
assert.equal(trap.findById('roof-switch').fired,false);
assert.equal(trap.findById('entry-beam').w,756);
assert.equal(trap.findById('right-tail').solid,false);
assert.equal(trap.findById('jump-bridge').solid,false);
assert.equal(trap.findById('push-bump').x,102);
console.log('Entrance route, floor-button death and full retry restoration passed.');

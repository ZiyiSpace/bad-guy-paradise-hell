const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto');
const levels=require('../outputs/js/levels.js'),{Runtime}=require('../outputs/js/core.js');
const {run}=require('./poki-third-twelfth-check.js');
function savedFourth(l){
  const rt=new Runtime(l),state={};
  const done=require('./route-condition.js'),keys=require('./tenth-fourth-input.js');
  let phase=0,started=0;
  while(rt.status==='playing'&&rt.time<40){
    if(done(rt,l.route[phase]||{},rt.time-started+1e-9)){phase++;started=rt.time;}
    rt.step(1/60,keys(rt,l.route[phase]||{},state));
  }
  return {status:rt.status,cause:rt.deathCause,time:rt.time};
}
const evidence={method:'Current three frame rates, unsafe controls, data isolation and reset, opt-in orbit pause, source-tile dimensions and previous room routes.',routes:[],negative:[],regressions:[]};
const rooms=levels.filter(l=>l.chapter===3&&l.doorNo===14);
for(const l of rooms){
  for(const fps of [30,60,120]){
    const r=run(l,fps);
    evidence.routes.push({id:l.id,fps,status:r.status,time:r.time,phase:r.phase,cause:r.cause});
    console.log(evidence.routes.at(-1));assert.equal(r.status,'won',l.id+'/'+fps);
  }
  const r=run(l,60,[{run:'right',for:25}]);
  evidence.negative.push({id:l.id,status:r.status,cause:r.cause,time:r.time});
  assert.notEqual(r.status,'won',l.id+' straight movement bypass');
  const before=JSON.stringify(l),rt=new Runtime(l);
  for(let i=0;i<500;i++)rt.step(1/120,{right:true,jump:i%40<20});
  rt.reset();
  assert.equal(rt.time,0);assert.equal(rt.status,'playing');
  assert.equal(rt.player.x,l.spawn.x);assert.equal(rt.player.y,l.spawn.y);
  assert.ok(rt.events.every(e=>!e.fired));assert.equal(JSON.stringify(l),before);
}
const orbit=new Runtime(rooms[1]);
orbit.step(1/60,{});const angle=orbit.playerOrbit.angle;
orbit.step(1/60,{jump:true});assert.equal(orbit.playerOrbit.angle,angle);
orbit.step(1/60,{});assert.notEqual(orbit.playerOrbit.angle,angle);
const originalOrbit=new Runtime(levels.find(l=>l.id==='3-1-5'));
originalOrbit.step(1/60,{jump:true});const originalAngle=originalOrbit.playerOrbit.angle;
originalOrbit.step(1/60,{jump:true});assert.notEqual(originalOrbit.playerOrbit.angle,originalAngle);
evidence.orbitPause={newRoomPauses:true,previousOrbitUnaffected:true};
for(const l of levels.filter(l=>l.chapter===3&&[10,11,12,13].includes(l.doorNo))){
  const r=l.id==='3-10-4'?savedFourth(l):run(l);
  evidence.regressions.push({id:l.id,status:r.status,cause:r.cause,time:r.time});
  assert.equal(r.status,'won',l.id);
}
evidence.files={};
for(const f of ['core.js','render.js','levels.js','part-three-fourteenth.js','part-three-fourteenth-geometry.js']){
  evidence.files[f]=crypto.createHash('sha256').update(fs.readFileSync(__dirname+'/../outputs/js/'+f)).digest('hex');
}
fs.writeFileSync(__dirname+'/poki-third-fourteenth-second-round.json',JSON.stringify(evidence,null,2));
console.log('PASS: fifteen routes, five counterexamples, resets, opt-in pause and twenty previous rooms.');

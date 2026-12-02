const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto');
const levels=require('../outputs/js/levels.js'),{Runtime}=require('../outputs/js/core.js');
const {run}=require('./poki-third-twelfth-check.js');
const done=require('./route-condition.js'),keys=require('./tenth-fourth-input.js');
function savedFourth(l){
  const r=new Runtime(l),state={};let phase=0,start=0;
  while(r.status==='playing'&&r.time<40){
    if(done(r,l.route[phase]||{},r.time-start+1e-9)){phase++;start=r.time;}
    r.step(1/60,keys(r,l.route[phase]||{},state));
  }
  return {status:r.status,time:r.time,cause:r.deathCause};
}
const evidence={method:'Current frame-rate routes, unsafe controls, reset, miniature exit boundary, and previous room regression.',routes:[],negative:[],regressions:[]};
for(const l of levels.filter(l=>l.chapter===3&&l.doorNo===15)){
  for(const fps of [30,60,120]){
    const r=run(l,fps);
    evidence.routes.push({id:l.id,fps,status:r.status,time:r.time,phase:r.phase,cause:r.cause});
    console.log(evidence.routes.at(-1));assert.equal(r.status,'won',l.id+'/'+fps);
  }
  const r=run(l,60,[{run:'right',for:35}]);
  evidence.negative.push({id:l.id,status:r.status,time:r.time,cause:r.cause});
  assert.notEqual(r.status,'won',l.id+' premature straight route');
  const before=JSON.stringify(l),rt=new Runtime(l);
  for(let i=0;i<1500;i++)rt.step(1/120,{right:true,jump:i%40<20});
  rt.reset();
  assert.equal(rt.time,0);assert.equal(rt.status,'playing');
  assert.equal(rt.player.x,l.spawn.x);assert.equal(rt.player.y,l.spawn.y);
  assert.equal(rt.player.w,l.physics.playerW);assert.equal(rt.door.w,l.door.w);
  assert.ok(rt.events.every(e=>!e.fired));assert.equal(JSON.stringify(l),before);
}
const tiny=levels.find(l=>l.id==='3-15-4'),exit=new Runtime(tiny);
exit.runAction({type:'doorResize',width:8,height:8,x:730,y:280});
exit.runAction({type:'doorUnlock'});
Object.assign(exit.player,{x:733,y:283,w:1,h:3});
exit.checkDoor();assert.equal(exit.status,'won','miniature exit accepts a miniature actor');
exit.reset();exit.checkDoor();assert.equal(exit.status,'playing');
evidence.miniatureDoor={scaledEntryPass:true,resetRestoresOriginalDoor:true};
for(const l of levels.filter(l=>l.chapter===3&&[10,11,12,13,14].includes(l.doorNo))){
  const r=l.id==='3-10-4'?savedFourth(l):run(l);
  evidence.regressions.push({id:l.id,status:r.status,time:r.time,cause:r.cause});
  assert.equal(r.status,'won',l.id);
}
evidence.files={};
for(const f of ['core.js','render.js','levels.js','part-three-fifteenth.js','part-three-fifteenth-geometry.js']){
  evidence.files[f]=crypto.createHash('sha256').update(fs.readFileSync(__dirname+'/../outputs/js/'+f)).digest('hex');
}
fs.writeFileSync(__dirname+'/poki-third-fifteenth-second-round.json',JSON.stringify(evidence,null,2));
console.log('PASS: 15 frame-rate routes, 5 unsafe controls, resets, miniature door, 25 previous rooms.');

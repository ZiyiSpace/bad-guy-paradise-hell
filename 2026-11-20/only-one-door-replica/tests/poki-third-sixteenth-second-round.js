const fs=require('fs'),assert=require('assert/strict');
const levels=require('../outputs/js/levels.js'),{Runtime}=require('../outputs/js/core.js');
const {run}=require('./poki-third-twelfth-check.js');
const evidence={routes:[],negatives:[],reset:[],regressions:[]};
for(const l of levels.filter(l=>l.chapter===3&&l.doorNo===16&&l.stage<=3)){
  for(const fps of [30,60,120]){
    const r=run(l,fps);
    evidence.routes.push({id:l.id,fps,status:r.status,time:r.time});
    console.log(evidence.routes.at(-1));
    assert.equal(r.status,'won',l.id+'/'+fps);
  }
  for(const route of [[{for:12}],[{run:'right',for:30}]]){
    const r=run(l,60,route);
    evidence.negatives.push({id:l.id,status:r.status,time:r.time});
    assert.notEqual(r.status,'won',l.id+' missing climb route');
  }
  const rt=new Runtime(l),before=JSON.stringify(l);
  for(let i=0;i<2000;i++)rt.step(1/120,{right:i%300<150,jump:i%40<20});
  rt.reset();
  assert.equal(rt.time,0);assert.equal(rt.status,'playing');
  assert.equal(rt.cameraOffsetY,0);assert.equal(rt.player.x,l.spawn.x);
  assert.equal(rt.player.y,l.spawn.y);assert.equal(rt.door.y,l.door.y);
  assert.ok(rt.events.every(e=>!e.fired));assert.equal(JSON.stringify(l),before);
  evidence.reset.push({id:l.id,pass:true});
}
for(const l of levels.filter(l=>l.chapter===3&&[11,12,13,14,15].includes(l.doorNo))){
  const r=run(l);
  evidence.regressions.push({id:l.id,status:r.status,time:r.time});
  assert.equal(r.status,'won',l.id);
}
fs.writeFileSync(__dirname+'/poki-third-sixteenth-second-round.json',JSON.stringify(evidence,null,2));
fs.writeFileSync(__dirname+'/poki-third-sixteenth-static-platforms.json',
  JSON.stringify(levels.filter(l=>l.chapter===3&&l.doorNo===16&&l.stage<=3)
    .map(l=>({id:l.id,platforms:l.platforms})),null,2));
console.log('PASS: 9 frame-rate routes, 6 incomplete routes, 3 resets, 25 prior rooms.');

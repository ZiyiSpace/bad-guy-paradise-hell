const assert=require('assert/strict'),fs=require('fs'),crypto=require('crypto');
const {Runtime}=require('../outputs/js/core.js'),levels=require('../outputs/js/levels.js');
const {run}=require('./poki-third-twelfth-check.js');
const evidence={method:'Current routes at 30/60/120 Hz; straight-input counterexamples; reset/data isolation; signed scroll and upper world bound; previous rooms.',routes:[],negative:[],regressions:[]};
const rooms=levels.filter(l=>l.chapter===3&&l.doorNo===13);
for(const l of rooms){
  for(const fps of [30,60,120]){
    const r=run(l,fps);
    evidence.routes.push({id:l.id,fps,status:r.status,time:r.time,phase:r.phase,cause:r.cause});
    console.log(evidence.routes.at(-1));
    assert.equal(r.status,'won',l.id+'/'+fps);
  }
  const negative=run(l,60,l.stage===2?
    [{run:'left',dir:'left',untilX:100},{brakeX:100,untilY:{to:450,falling:true}}]:
    [{run:'right',for:25}]);
  evidence.negative.push({id:l.id,status:negative.status,cause:negative.cause,time:negative.time});
  assert.notEqual(negative.status,'won',l.id+' unsafe movement');
  const hash=JSON.stringify(l),r=new Runtime(l);
  for(let i=0;i<600;i++)r.step(1/120,{right:true});
  r.reset();
  assert.equal(r.time,0);assert.equal(r.status,'playing');
  assert.equal(r.player.x,l.spawn.x);assert.equal(r.player.y,l.spawn.y);
  assert.ok(r.events.every(e=>!e.fired));
  assert.equal(JSON.stringify(l),hash,'runtime mutated data '+l.id);
}
const down=new Runtime(rooms[3]);
down.player.y=600;
down.updateCamera(1/60);
assert.ok(down.cameraOffsetY<0);
const up=new Runtime(rooms[4]);
assert.equal(up.top,rooms[4].minY);
up.player.x=480;up.player.y=up.top-100;
up.step(1/120,{});
assert.equal(up.status,'dead');assert.equal(up.deathCause,'fall');
evidence.scroll={downwardOffset:down.cameraOffsetY,upwardWorldTop:up.top,boundCause:up.deathCause};
for(const id of ['3-10-1','3-10-5','3-11-1','3-11-2','3-11-3','3-11-4','3-11-5',
  '3-12-1','3-12-2','3-12-3','3-12-4','3-12-5']){
  const r=run(levels.find(l=>l.id===id));
  evidence.regressions.push({id,status:r.status,cause:r.cause,time:r.time});
  assert.equal(r.status,'won',id);
}
evidence.files={};
for(const f of ['core.js','part-three-thirteenth.js','part-three-thirteenth-geometry.js']){
  evidence.files[f]=crypto.createHash('sha256').update(fs.readFileSync(__dirname+'/../outputs/js/'+f)).digest('hex');
}
fs.writeFileSync(__dirname+'/poki-third-thirteenth-second-round.json',JSON.stringify(evidence,null,2));
console.log('PASS: all fps routes, counterexamples, reset, signed scroll, negative-world bound, twelve prior routes.');

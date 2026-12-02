const assert=require('assert/strict'),fs=require('fs'),crypto=require('crypto');
const {Runtime}=require('../outputs/js/core.js'),levels=require('../outputs/js/levels.js');
const {run}=require('./poki-third-twelfth-check.js');
const evidence={method:'Second round: 30/60/120fps, no-jump counterexamples, anchored growth, reset, and prior room regression.',routes:[],negative:[],regressions:[]};
const rooms=levels.filter(l=>l.chapter===3&&l.doorNo===12);
for(const l of rooms) {
  for(const fps of [30,60,120]) {
    const r=run(l,fps);
    evidence.routes.push({id:l.id,fps,status:r.status,phase:r.phase,time:r.time,cause:r.cause});
    console.log(evidence.routes.at(-1));
    assert.equal(r.status,'won',`${l.id}/${fps}`);
  }
  const r=run(l,60,[{run:'right',for:12}]);
  evidence.negative.push({id:l.id,status:r.status,cause:r.cause});
  assert.notEqual(r.status,'won',`${l.id}: unjumped route unexpectedly wins`);
}
const l=rooms.find(l=>l.stage===4),r=new Runtime(l),b=r.findById('growing-companion');
const bottom=b.y+b.h,center=b.x+b.w/2;
r.runAction({type:'stop',ids:[b.id]});b.companion.active=false;
r.runAction({type:'platformResize',ids:[b.id],axis:'w',to:116,speed:144,centered:true});
r.runAction({type:'platformResize',ids:[b.id],axis:'h',to:108,speed:144,endAnchored:true});
for(let i=0;i<60;i++)r.step(1/60,{});
assert.equal(b.w,116);assert.equal(b.h,108);
assert.ok(Math.abs(b.y+b.h-bottom)<1e-8);assert.ok(Math.abs(b.x+b.w/2-center)<1e-8);
r.reset();
const reset=r.findById('growing-companion');
assert.equal(reset.w,36);assert.equal(reset.h,36);
assert.equal(reset.companion.active,true);assert.equal(reset.companion.drift,54);
assert.equal(l.platforms.find(p=>p.id===b.id).companion.active,true);
evidence.growth={width:b.w,height:b.h,bottom,center,resetWidth:reset.w,resetHeight:reset.h};
for(const id of ['3-10-1','3-10-5','3-11-1','3-11-2','3-11-3','3-11-4','3-11-5']) {
  const l=levels.find(l=>l.id===id),result=run(l);
  evidence.regressions.push({id,status:result.status,cause:result.cause,time:result.time});
  assert.equal(result.status,'won',id);
}
evidence.files={};
for(const f of ['core.js','render.js','part-three-twelfth.js']) {
  evidence.files[f]=crypto.createHash('sha256').update(fs.readFileSync(__dirname+'/../outputs/js/'+f)).digest('hex');
}
fs.writeFileSync(__dirname+'/poki-third-twelfth-second-round.json',JSON.stringify(evidence,null,2));
console.log('PASS: fps routes, negative routes, independent anchored-growth check, reset and seven regressions.');

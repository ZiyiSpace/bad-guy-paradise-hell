'use strict';
const assert=require('assert');
const fs=require('fs');
const run=require('./poki-third-eleventh-run');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const done=require('./route-condition');
const input=require('./route-input');
const level=levels.find(l=>l.id==='3-11-5');
const evidence={scope:'Local route and visible guide comparisons; original native exact fidelity remains pending.',rates:[],negative:[]};
for(const hz of [30,60,120]) {
  const {r}=run(5,hz);
  assert.equal(r.status,'won');
  assert(r.events.every(e=>e.fired));
  assert.equal(r.findById('blade-spring').bounceCount,1);
  assert.equal(r.findById('door-spring').bounceCount,0);
  const jump=new Runtime(level);jump.step(1/hz,{});
  let minimum=223;
  for(let i=0;i<hz;i++) {
    jump.step(1/hz,{jump:i===0});minimum=Math.min(minimum,jump.player.y);
  }
  assert(Math.abs(minimum-(223-390*390/3600))<1,'Normal jump arc changes with frame rate');
  const route=new Runtime(level);
  let phase=0,started=0,springMinimum=540,raisedWheel=false,blocksPassed=[];
  while(route.status==='playing'&&route.time<40) {
    const part=level.route[phase]||{};
    if(done(route,part,route.time-started+1e-9)){phase++;started=route.time;continue;}
    route.step(1/hz,input(route,part,route.time-started));
    if(route.findById('blade-spring').bounceCount&&phase<=30)
      springMinimum=Math.min(springMinimum,route.player.y);
    if(route.findById('middle-wheel').y===198&&route.player.x<480&&route.findById('middle-wheel').alive)
      raisedWheel=true;
    if(route.player.onGround&&/-block$/.test(route.player.groundId)&&!blocksPassed.includes(route.player.groundId))
      blocksPassed.push(route.player.groundId);
  }
  assert.equal(route.status,'won');
  assert(springMinimum<110&&springMinimum>75,'Spring jump disagrees with guide94px frame');
  assert(raisedWheel,'Actor did not pass beneath raised middle wheel');
  assert.equal(blocksPassed.length,3);
  evidence.rates.push({hz,time:r.time,normalMinimum:minimum,springMinimum,blocksPassed});
}
assert(Math.max(...evidence.rates.map(r=>r.springMinimum))-
  Math.min(...evidence.rates.map(r=>r.springMinimum))<1,'Spring jump changes with frame rate');
for(const omitted of [2,5,7,10,12,15,17,20,22,24]) {
  const {r}=run(5,60,omitted);
  assert.notEqual(r.status,'won','Required jump omitted at '+omitted);
  evidence.negative.push({omitted,status:r.status,cause:r.deathCause,time:r.time});
}
evidence.alternateSpringEntries=[28,32].map(omitted=>{
  const alternate=run(5,60,omitted).r;
  assert.equal(alternate.status,'won');
  assert.equal(alternate.findById('blade-spring').bounceCount,1);
  return {omitted,status:alternate.status,bounces:alternate.pads.map(p=>p.bounceCount),
    originalInputEquivalence:'unverified'};
});
const capped=JSON.parse(JSON.stringify(level));
capped.physics.maxRise=450;
assert.equal(run(5,60,-1,capped).r.deathCause,'saw','Low rise cap still clears rotor');
const r=new Runtime(level);
for(let i=0;i<60;i++)r.step(1/60,{right:true});
r.reset();
assert.equal(r.player.x,180);
assert(r.events.every(e=>!e.fired));
assert(r.pads.every(p=>p.bounceCount===0&&!p.alive));
for(const s of [1,2,3,4])for(const hz of [30,60,120])assert.equal(run(s,hz).r.status,'won');
evidence.reset='passed';evidence.riseCapCounterexample='saw death';
fs.writeFileSync(__dirname+'/poki-third-eleventh-fifth-current-verification.json',JSON.stringify(evidence,null,2));
console.log(evidence);

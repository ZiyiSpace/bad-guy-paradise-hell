'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const run=require('./poki-third-eleventh-run');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const report={scope:'Guide reconstruction, not original source fidelity.',routes:[],comparisons:[]};
for(const stage of [1,2]) {
  const room=levels.find(l=>l.id==='3-11-'+stage);
  for(const hz of [30,60,120]) {
    const {r,phase}=run(stage,hz);
    assert.equal(r.status,'won',JSON.stringify({stage,hz,phase,cause:r.deathCause}));
    assert.ok(r.events.every(e=>e.fired),'all observed changes must occur before winning');
    assert.equal(r.door.y,180,'the door moves above its initial floor position');
    if(stage===2) {
      assert.equal(r.gravityFlips,13);
      assert.equal(r.gravityDir,-1);
      assert.equal(r.player.groundId,'ceiling');
    }
    r.reset();
    assert.deepEqual(r.player,new Runtime(room).player);
    assert.ok(r.events.every(e=>!e.fired));
    report.routes.push({stage,hz,won:true,reset:true});
  }
  const idle=new Runtime(room);
  while(idle.status==='playing'&&idle.time<5)idle.step(1/120,{});
  assert.equal(idle.status,'dead','the automatic wave reaches a stationary body');
  assert.equal(idle.deathCause,'crusher');
  const missed=run(stage,120,2).r;
  assert.equal(missed.status,'dead','omitting the first jump/flip fails');
  assert.equal(missed.deathCause,'crusher');
  assert.equal(room.reference.exactFidelityVerified,false);
  report.comparisons.push({stage,idleDies:true,missedFirstJumpDies:true});
}
const first=levels.find(l=>l.id==='3-11-1');
const tooEarly=structuredClone(first);
tooEarly.route[1].untilEntity.to=300;
let r=new Runtime(tooEarly),phase=0,started=0;
const done=require('./route-condition'),input=require('./route-input');
while(r.status==='playing'&&r.time<5) {
  const part=tooEarly.route[phase]||{};
  if(done(r,part,r.time-started)) {phase++;started=r.time;continue;}
  r.step(1/120,input(r,part,r.time-started));
}
assert.equal(r.status,'dead');
assert.equal(r.deathCause,'crusher');
report.comparisons.push({earlyJumpAt300Fails:true,correctedJumpAt258Wins:true});
// Inverted doors align to the support at the player's head. Normal doors
// still require the feet to align, and an airborne body cannot satisfy either.
for(const gravity of [1,-1]) {
  const room={spawn:{x:106,y:gravity<0?100:107},gravity:gravity,
    physics:{playerW:12,playerH:29},doorRequiresGround:true,
    door:{x:100,y:100,w:36,h:36},platforms:[]};
  const fixture=new Runtime(room);
  fixture.player.onGround=true;fixture.checkDoor();
  assert.equal(fixture.status,'won');
  fixture.reset();fixture.player.onGround=false;fixture.checkDoor();
  assert.equal(fixture.status,'playing');
}
report.invertedAndNormalGroundContact=true;
fs.writeFileSync(__dirname+'/poki-third-eleventh-first-two-current-verification.json',
  JSON.stringify(report,null,2));
console.log(report);

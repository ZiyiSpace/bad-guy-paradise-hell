'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const run=require('./poki-third-eleventh-run');
const {Runtime}=require('../outputs/js/core');
const room=require('../outputs/js/levels').find(l=>l.id==='3-11-3');
const routes=[];
for(const hz of [30,60,120]) {
  const {r,trace}=run(3,hz);
  assert.equal(r.status,'won');
  assert.ok(r.events.every(e=>e.fired));
  assert.equal(r.door.x,246);
  assert.ok(r.sensors[0].fired);
  assert.equal(r.spikes.find(s=>s.id==='return-left').rise,0);
  assert.ok(r.saws[0].alive);
  assert.ok(trace.some(t=>Math.abs(t.x-450)<8&&t.time>7));
  r.reset();
  assert.deepEqual(r.player,new Runtime(room).player);
  assert.ok(r.events.every(e=>!e.fired));
  assert.ok(!r.sensors[0].fired&&!r.saws[0].alive);
  routes.push({hz,won:true,reset:true});
}
const unsafeCenter=structuredClone(room);
unsafeCenter.route[3].holdX=516;
assert.equal(run(3,120,-1,unsafeCenter).r.deathCause,'spike');
const missedButton=structuredClone(room);
missedButton.route.splice(6,1);
assert.equal(run(3,120,-1,missedButton).r.deathCause,'spike');
// A fast button press must suppress its later reveal event; it cannot arm
// the same left teeth after the player has already cleared them.
const fastButton=structuredClone(room);
fastButton.route.splice(5,1);
const fast=run(3,120,-1,fastButton).r;
assert.equal(fast.status,'won');
assert.equal(fast.spikes.find(s=>s.id==='return-left').rise,0);
assert.equal(fast.events[8].fired,false);
const report={scope:'Guide candidate, native source verification pending.',routes,
  comparison:{unsafeCenterDies:true,missedButtonDies:true,earlyButtonRemainsClear:true}};
fs.writeFileSync(__dirname+'/poki-third-eleventh-third-current-verification.json',
  JSON.stringify(report,null,2));
console.log(report);

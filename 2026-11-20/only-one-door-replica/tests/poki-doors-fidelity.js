const assert=require('node:assert/strict');
const fs=require('node:fs');
const Core=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const done=require('./route-condition'),inputFor=require('./route-input');
const source=JSON.parse(fs.readFileSync('../only-one-door-reverse/research/poki-door-observations.json','utf8')).stages[0];
const make=()=>Core.createRuntime(levels.find(l=>l.id===source.id)),dt=1/120;
function phase(r,p){for(let t=0;t<8&&r.status==='playing';t+=dt){
  r.step(dt,inputFor(r,p,t));if(done(r,p,t+dt))return;
}}
function walkUntilDead(r){for(let t=0;t<5&&r.status==='playing';t+=dt)r.step(dt,{right:true});}
const r=make();
assert.deepEqual([r.player.x,r.player.y],source.geometry.spawn_visible);
assert.deepEqual([r.door.x,r.door.y,r.door.w,r.door.h],source.geometry.door);
assert.deepEqual(r.spikes.map(s=>[s.x,s.y,s.w,s.h]),source.geometry.spikes);
assert.ok(r.spikes.every(s=>s.state==='hidden'));
phase(r,r.level.route[0]);
assert.equal(r.door.motion.target,570);
assert.notEqual(r.spikes[0].state,'hidden');
for(const p of r.level.route.slice(1,5))phase(r,p);
assert.equal(r.status,'playing');
assert.equal(r.door.x,210);
assert.ok(r.spikes.every(s=>s.state==='up'));
assert.equal(r.events[3].fired,false,'Return chase must wait until the return approach');
for(const p of r.level.route.slice(5))phase(r,p);
assert.equal(r.status,'won');
assert.ok(r.events.every(e=>e.fired),'Win must include all four source reversals');
assert.equal(r.spikes[0].motion.target,246);
const straight=make();walkUntilDead(straight);
assert.equal(straight.status,'dead');assert.equal(straight.deathCause,'spike');
const oneJump=make();
for(const p of oneJump.level.route.slice(0,3))phase(oneJump,p);
walkUntilDead(oneJump);assert.equal(oneJump.status,'dead');assert.equal(oneJump.deathCause,'spike');
r.reset();
assert.equal(r.door.x,462);assert.ok(r.events.every(e=>!e.fired));
assert.ok(r.spikes.every(s=>s.state==='hidden'));
console.log(JSON.stringify({id:source.id,status:'won',sourceFailures:['straight-chase','only-first-jump'],
  checks:['screen-measured-door-spawn-spikes','four-reversals','return-chase','reset'],
  limits:source.unverified,ready_for_1_to_1:false},null,2));

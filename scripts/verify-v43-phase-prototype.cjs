'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js'),core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const level=levels.find(l=>l.id==='1-15-1');
function replay(l,rate,route=l.route,check){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let f=0;f<120*10;f++){
  if(f%(120/rate)===0){while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<route.length?input(rt,route[phase],rt.time-start):{};}
  rt.step(1/120,keys);if(check)check(rt);if(rt.status!=='playing')break;
 }
 return rt;
}
function consistent(r){
 const p=r.phaseState;
 for(const e of r.platforms.filter(e=>e.phaseGroup)){assert.equal(e.solid,e.phaseGroup===p.current);assert.equal(e.alpha,e.solid?1:0);assert.equal(r.solidPlatforms().some(q=>q.id===e.id),e.solid);}
 for(const e of r.spikes.filter(e=>e.phaseGroup)){assert.equal(e.enabled,e.phaseGroup===p.current);assert.equal(e.rise,e.enabled?1:0);}
}
assert.equal(levels.length,222);
for(const rate of [30,60,120]){
 for(const offset of [-15,0,15])for(const jump of [-15,0,15]){
  const l=structuredClone(level);l.spawn.x+=offset;l.route[0].untilX+=jump;
  const r=replay(l,rate,l.route,consistent);
  assert.equal(r.status,'won',rate+' '+offset+' '+jump+' '+JSON.stringify({x:r.player.x,y:r.player.y,phase:r.phaseState}));
  assert.equal(r.phaseState.jumps,1);assert.equal(r.phaseState.switches,1);assert.equal(r.phaseState.current,'B');
  r.reset();assert.equal(r.phaseState.current,'A');assert.equal(r.phaseState.jumps,0);consistent(r);
 }
 const blind=replay(level,rate,[{run:'right',for:5}]);
 assert.equal(blind.status,'playing');assert.equal(blind.phaseState.current,'A');assert.ok(blind.player.x+blind.player.w<=325.1);
 const hold=core.createRuntime(level);
 for(let f=0;f<120;f++)hold.step(1/120,{jump:true});
 assert.equal(hold.phaseState.jumps,1);assert.equal(hold.phaseState.current,'B');
 const air=core.createRuntime(level);
 for(let f=0;f<12;f++)air.step(1/120,{});
 air.step(1/120,{jump:true});
 for(let f=0;f<16;f++)air.step(1/120,{jump:f%2===0});
 assert.equal(air.phaseState.jumps,1);
 const def=structuredClone(level);
 def.platforms.push({id:'conflict',x:80,y:300,w:60,h:60});
 def.jumpPhase.groups.conflict='B';
 const r=core.createRuntime(def);
 for(let i=0;i<12;i++)r.step(1/120,{});
 r.step(1/120,{jump:true});
 assert.equal(r.phaseState.pending,'B');assert.equal(r.phaseState.current,'A');assert.equal(r.findById('conflict').solid,false);
 for(let i=0;i<40&&r.phaseState.pending;i++)r.step(1/120,{});
 assert.equal(r.phaseState.current,'B');assert.equal(r.phaseState.pending,null);consistent(r);
 assert.equal(def.platforms.at(-1).solid,undefined);
 r.reset();assert.equal(r.phaseState.current,'A');assert.equal(r.phaseState.pending,null);
 const hazard=structuredClone(level);
 hazard.spikes=[{id:'phase-spike',x:100,y:320,w:30,h:40}];hazard.jumpPhase.groups['phase-spike']='B';
 const h=core.createRuntime(hazard);h.checkHazards();assert.equal(h.status,'playing');assert.equal(h.findById('phase-spike').enabled,false);
 h.applyJumpPhase('B');h.checkHazards();assert.equal(h.status,'dead');assert.equal(h.deathCause,'spike');
}
console.log('71 phase prototype: 27 joint positive replays; blind run, long press, airborne edges, deferred activation, lethal phase and reset verified.');

for(const rate of [30,60,120]){
 const l72=levels.find(l=>l.id==='1-15-2'),l73=levels.find(l=>l.id==='1-15-3');
 for(const l0 of [l72,l73]){
  let passed=0;
  for(const offset of [-10,0,10])for(const j1 of [-10,0,10])for(const j2 of [-10,0,10]){
   const l=structuredClone(l0);l.spawn.x+=offset;l.route[0].untilX+=j1;l.route[2].untilX+=j2;
   const r=replay(l,rate,l.route,consistent);
   assert.equal(r.status,'won',l.id+' '+rate+' '+offset+' '+j1+' '+j2+' '+JSON.stringify({x:r.player.x,y:r.player.y,phase:r.phaseState,cause:r.deathCause,ground:r.player.groundId}));
   assert.equal(r.phaseState.jumps,2);assert.equal(r.phaseState.switches,2);assert.equal(r.phaseState.current,'A');
   passed++;
   r.reset();assert.equal(r.phaseState.current,'A');assert.equal(r.phaseState.jumps,0);consistent(r);
  }
  console.log(l0.id+' '+rate+'Hz '+passed+'/27 joint positive replays');
  const noJump=replay(l0,rate,[{run:'right',for:6}]);
  assert.equal(noJump.status,'dead',l0.id+' straight run must fail');
  const oneJump=replay(l0,rate,[...l0.route.slice(0,2),{run:'right',for:6}]);
  assert.equal(oneJump.status,'dead',l0.id+' missing second switch must fail');
  assert.equal(oneJump.phaseState.jumps,1);
 }
 const premature=replay(l72,rate,[...l72.route.slice(0,2),{holdX:330,untilX:329},{holdX:330,for:.15},{holdX:330,jump:true,for:1.5}]);
 assert.equal(premature.status,'dead','72 early second jump removes support');
 assert.equal(premature.phaseState.current,'A');
 const bad73=replay(l73,rate,[...l73.route.slice(0,2),{holdX:390,for:.15},{holdX:390,jump:true,for:1.5}]);
 assert.equal(bad73.status,'dead','73 early second switch restores lethal spikes');
}
console.log('72–73: 162 joint replays; 18 wrong-route checks; phase solidity, alpha, collision collection and hazard consistency verified.');

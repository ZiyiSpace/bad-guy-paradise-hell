'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js');
const core=require(base+'outputs/js/core.js');
const condition=require(base+'tests/route-condition.js');
const input=require(base+'tests/route-input.js');
const level=levels.find(l=>l.id==='1-14-1');
assert.equal(levels.length,222);
assert.equal(level.wrap.rightOnly,true);
for(const rate of [30,60,120]){
 for(const dx of [-30,0,30]){
  const l=structuredClone(level);l.spawn.x+=dx;
  const rt=core.createRuntime(l);let phase=0,start=0,keys={},crossed=false;
  for(let f=0;f<120*10;f++){
   if(f%(120/rate)===0){while(phase<l.route.length&&condition(rt,l.route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<l.route.length?input(rt,l.route[phase],rt.time-start):{};}
   const count=rt.wrapCounts.x, vx=rt.player.vx;
   rt.step(1/120,keys);
   if(rt.wrapCounts.x>count){crossed=true;assert.ok(rt.player.x>=0&&rt.player.x<12);assert.ok(Math.abs(rt.player.vx-vx)<1);assert.ok(rt.player.y<360);}
   if(rt.status!=='playing')break;
  }
  assert.equal(rt.status,'won',rate+'Hz spawn '+dx);
  assert.equal(rt.wrapCounts.x,1);assert.ok(crossed);
  rt.reset();assert.equal(rt.wrapCounts.x,0);assert.equal(rt.player.x,l.spawn.x);
 }
 const left=core.createRuntime(level);
 for(let i=0;i<120*4;i++)left.step(1/120,{left:true});
 assert.equal(left.status,'playing');assert.equal(left.wrapCounts.x,0);assert.ok(left.player.x>=500);
 const boundary=core.createRuntime(level);boundary.player.x=3;
 for(let i=0;i<120;i++)boundary.step(1/120,{left:true});
 assert.equal(boundary.player.x,0);assert.equal(boundary.wrapCounts.x,0);
 const idle=core.createRuntime(level);
 for(let i=0;i<120*4;i++)idle.step(1/120,{});
 assert.equal(idle.status,'playing');assert.equal(idle.wrapCounts.x,0);
}
console.log('Level 66 topology prototype: 9 positive replays, left/idle counterexamples and reset passed.');

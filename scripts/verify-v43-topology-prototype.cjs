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

function replayTopology(l,rate,route=l.route,onStep){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let frame=0;frame<120*12;frame++){
  if(frame%(120/rate)===0){
   while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}
   keys=phase<route.length?input(rt,route[phase],rt.time-start):{};
  }
  const before={x:rt.player.x,y:rt.player.y,vx:rt.player.vx,vy:rt.player.vy,wx:rt.wrapCounts.x,wy:rt.wrapCounts.y};
  rt.step(1/120,keys);if(onStep)onStep(rt,before);
  if(rt.status!=='playing')break;
 }
 return rt;
}
for(const rate of [30,60,120]){
 const lv67=levels.find(l=>l.id==='1-14-2');
 const lv68=levels.find(l=>l.id==='1-14-3');
 for(const dx of [-15,0,15]){
  const l=structuredClone(lv67);l.spawn.x+=dx;
  let crossings=0;
  const rt=replayTopology(l,rate,l.route,(r,b)=>{
   if(r.wrapCounts.y>b.wy){crossings++;assert.ok(r.player.y>=0&&r.player.y<18);assert.ok(r.player.x>=710&&r.player.x<=880);assert.ok(Math.abs(r.player.vy-b.vy)<=31);}
  });
  assert.equal(rt.status,'won','67 '+rate+' '+dx);
  assert.equal(crossings,1);assert.equal(rt.player.groundId,'upper');
  rt.reset();assert.equal(rt.wrapCounts.y,0);
 }
 for(const [label,route] of [['left gap',[{run:'left',for:5}]],['outside aperture',[{run:'right',untilX:680},{holdX:680,for:5}]]]){
  const r=replayTopology(lv67,rate,route);
  assert.equal(r.status,'dead','67 '+label+' '+rate+' '+JSON.stringify({x:r.player.x,y:r.player.y,wrap:r.wrapCounts}));
  assert.equal(r.wrapCounts.y,0);
 }
 const blindRight=replayTopology(lv67,rate,[{run:'right',for:5}]);
 assert.notEqual(blindRight.status,'won','67 blind run');
 for(const dx of [-30,0,30]){
  const l=structuredClone(lv68);l.spawn.x+=dx;
  let shifted=0;
  const r=replayTopology(l,rate,l.route,(rt,b)=>{
   if(rt.wrapCounts.x>b.wx){
    if(rt.wrapCounts.x===1)assert.ok(Math.abs(rt.player.y-b.y)<2);
    else if(rt.wrapCounts.x===2){
     shifted++;assert.ok(rt.player.y<100&&rt.player.x>930);
     assert.ok(Math.abs(rt.player.vx-b.vx)<1);
    }
   }
  });
  assert.equal(r.status,'won','68 '+rate+' '+dx);assert.equal(r.wrapCounts.x,2);
  assert.equal(shifted,1);assert.equal(r.player.groundId,'upper');
  r.reset();assert.equal(r.wrapCounts.x,0);
 }
 const left=replayTopology(lv68,rate,[{run:'left',for:5}]);
 assert.notEqual(left.status,'won');assert.equal(left.wrapCounts.x,0);
 const right=replayTopology(lv68,rate,[{run:'right',for:5}]);
 assert.notEqual(right.status,'won');
}
console.log('67–68: 18 successful reference replays, 12 incorrect-route checks, direction and fall semantics, reset.');

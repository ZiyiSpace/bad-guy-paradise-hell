'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const lv=require(base+'outputs/js/levels.js').find(l=>l.id==='1-1-1');
const core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
function replay(route,rate){
 const rt=core.createRuntime(lv);let phase=0,start=0,keys={};
 for(let f=0;f<24*120;f++){
  if(f%(120/rate)===0){while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<route.length?input(rt,route[phase],rt.time-start):{};}
  rt.step(1/120,keys);if(rt.status!=='playing')break;
 }
 return rt;
}
assert.equal(lv.pits.length,2);assert.equal(lv.spikes.length,2);
assert.ok(lv.spikes.every(s=>s.hidden));assert.equal(lv.physics.runSpeed,400);
for(const rate of [30,60,120]){
 const windows=[];
 for(const index of [0,2,4]){
  const valid=[];
  for(let x=lv.route[index].untilX-100;x<=lv.route[index].untilX+100;x++){
   const route=structuredClone(lv.route);route[index].untilX=x;
   if(replay(route,rate).status==='won')valid.push(x);
  }
  assert.ok(valid.length>=76,'minimum 190ms parameter window: jump '+(index/2+1)+' at '+rate+'Hz');
  assert.equal(valid.at(-1)-valid[0]+1,valid.length,'continuous window');
  windows.push({jump:index/2+1,from:valid[0],to:valid.at(-1),thresholdWindowMs:valid.length/400*1000});
 }
 assert.equal(replay([{run:'right',untilX:999}],rate).status,'dead');
 let wins=0;
 for(const x of [210,224,238])for(const y of [436,450,464])for(const z of [676,690,704]){
  const route=structuredClone(lv.route);route[0].untilX=x;route[2].untilX=y;route[4].untilX=z;
  assert.equal(replay(route,rate).status,'won',JSON.stringify({rate,x,y,z}));wins++;
 }
 console.log(JSON.stringify({rate,windows,combinedWinRoutes:wins}));
}

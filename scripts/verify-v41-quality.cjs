'use strict';
const assert=require('node:assert/strict');
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js'),core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
function replay(l,route,rate=60){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let f=0;f<8*120;f++){
  if(f%(120/rate)===0){while(phase<route.length&&condition(rt,route[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<route.length?input(rt,route[phase],rt.time-start):{};}
  rt.step(1/120,keys);if(rt.status!=='playing')break;
 }
 return rt;
}
for(const [id,min] of Object.entries({'1-1-2':7,'1-1-4':9,'1-2-3':8})){
 const l=levels.find(l=>l.id===id),windows=[];
 for(const rate of [30,60,120])assert.equal(replay(l,l.route,rate).status,'won',id+' '+rate);
 for(let i=0;i<l.route.length-1;i++){
  if(l.route[i].untilX===undefined||!l.route[i+1].jump)continue;
  let n=0;
  for(let d=-60;d<=60;d+=5){const r=structuredClone(l.route);r[i].untilX+=d;if(replay(l,r).status==='won')n++;}
  windows.push(n);
 }
 assert.ok(Math.min(...windows)>=min,id+' window '+windows);
 console.log(id+' 60Hz jump threshold scan: '+windows.join('/'));
}
const gate=levels.find(l=>l.id==='1-5-3');
for(const rate of [30,60,120]){
 const win=replay(gate,gate.route,rate);assert.equal(win.status,'won');assert.ok(win.events.every(e=>e.fired));assert.equal(win.invert,false);
 for(const route of [gate.route.filter((_,i)=>i!==1),[gate.route[0],{for:0.15},...gate.route.slice(2)],[{run:'right',untilX:999}]]){
  const rt=replay(gate,route,rate);assert.notEqual(rt.status,'won');assert.equal(rt.events[1].fired,false,'neutral gate must not open without a complete pause');
 }
 const interrupted=[gate.route[0],{for:0.19},{run:'left',for:0.04},{for:0.19},{run:'right',untilX:999}];
 assert.equal(replay(gate,interrupted,rate).events[1].fired,false,'neutral timer must reset on new input');
}
console.log('V4.1 quality: jump windows and continuous neutral gate verified.');

 // Pilot 02: mechanism counterfactuals and jump-tolerance regression.
const pilot02Run=(x,dir='right')=>({run:dir,dir,untilX:x});
const pilot02Cases=[
 {id:'1-4-2',min:15,negative:l=>[
  {route:[pilot02Run(999)],cause:'keyTrap'},
  {route:l.route.slice(1),locked:true},
  {route:[l.route[0],pilot02Run(999)],cause:'keyTrap'}
 ],positive:rt=>{assert.ok(rt.pickups.find(p=>p.id==='real-key').used);assert.ok(!rt.pickups.find(p=>p.id==='fake-key').used);assert.equal(rt.door.locked,false);}},
 {id:'1-6-3',min:17,negative:l=>[
  {route:[pilot02Run(999)],cause:'fall'},
  {route:l.route.filter((_,i)=>i!==2),cause:'fall'},
  {route:l.route.filter((_,i)=>i!==5),cause:'fall'}
 ],positive:rt=>{assert.equal(rt.findById('lift').y,420);assert.equal(rt.findById('upper').y,220);}},
 {id:'1-6-5',min:15,negative:l=>[
  {route:[pilot02Run(999)],cause:'fall'},
  {route:l.route.filter((_,i)=>i!==2),cause:'fall'}
 ],positive:rt=>{assert.ok(rt.findById('first').x<498,'ferry retreats after landing');}}
];
for(const c of pilot02Cases){
 const l=levels.find(l=>l.id===c.id),windows=[];
 for(const rate of [30,60,120]){
  const rt=replay(l,l.route,rate);
  assert.equal(rt.status,'won',c.id+' '+rate);
  assert.ok(rt.events.every(e=>e.fired),c.id+' core events');
  c.positive(rt);
  for(const n of c.negative(l)){
   const bad=replay(l,n.route,rate);assert.notEqual(bad.status,'won',c.id+' bypass '+rate);
   if(n.cause)assert.equal(bad.deathCause,n.cause);
   if(n.locked){assert.equal(bad.door.locked,true);assert.ok(!bad.pickups.find(p=>p.id==='real-key').used);}
  }
 }
 for(let i=0;i<l.route.length-1;i++){
  if(l.route[i].untilX===undefined||!l.route[i+1].jump)continue;
  let n=0;for(let d=-60;d<=60;d+=5){const r=structuredClone(l.route);r[i].untilX+=d;if(replay(l,r).status==='won')n++;}
  windows.push(n);
 }
 assert.ok(Math.min(...windows)>=c.min,c.id+' jump window '+windows);
 console.log(c.id+' pilot02: three input rates; counterfactuals blocked; jump windows '+windows.join('/'));
}
console.log('V4.1 pilot 02: 9 winning replays and 24 negative probes; 8 jump-window scans.');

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
  {route:[...l.route.slice(0,2),{run:'right',untilX:530},{run:'right',jump:true,untilGround:true},{run:'right',untilX:999}],cause:'fall'},
  {route:[...l.route.slice(0,3),{run:'right',untilX:590},{run:'right',jump:true,untilGround:true},{run:'right',untilX:999}],cause:'fall'}
 ],positive:rt=>{assert.ok(rt.findById('first').x<458,'ferry retreats after landing');assert.equal(rt.findById('second').x,655);}}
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

 // Pilot 03: turn hazards into tools; verify real state transitions and reset.
const p03ids=['1-3-5','1-5-2','1-5-4'];
const p03min={'1-3-5':22,'1-5-2':20,'1-5-4':9};
for(const id of p03ids){
 const lv=levels.find(l=>l.id===id),windows=[];
 for(const rate of [30,60,120]){
  const win=replay(lv,lv.route,rate);
  assert.equal(win.status,'won',id+' '+rate);
  assert.ok(win.events.every(e=>e.fired),id+' core events');
  const rush=replay(lv,[{run:'right',untilX:999}],rate);
  assert.equal(rush.deathCause,id==='1-3-5'?'saw':'fall');
  if(id==='1-3-5'){
   assert.equal(win.door.locked,false);assert.equal(win.findById('gate').y,-100);
   assert.equal(replay(lv,lv.route.filter((_,i)=>i!==2),rate).deathCause,'saw');
   const disabled=structuredClone(lv);disabled.events[2].actions=[];
   const blocked=replay(disabled,lv.route,rate);
   assert.notEqual(blocked.status,'won');assert.equal(blocked.door.locked,true);
   let n=0;for(let d=-45;d<=45;d+=5){const r=structuredClone(lv.route);r[1].untilEntity.to+=d;if(replay(lv,r,rate).status==='won')n++;}
   assert.ok(n>=9,id+' chase timing '+rate+' '+n);
  }
  if(id==='1-5-2'){
   assert.equal(win.physics.jumpSpeed,750);
   const weak=structuredClone(lv);weak.events[0].actions=weak.events[0].actions.filter(a=>a.type!=='physics');
   assert.equal(replay(weak,lv.route,rate).deathCause,'fall');
  }
  if(id==='1-5-4'){
   assert.equal(win.door.locked,false);assert.ok(win.findById('bridge').alive);assert.equal(win.findById('hidden-brick').concealed,false);
   const noBump=replay(lv,lv.route.filter((_,i)=>i!==1),rate);
   assert.equal(noBump.deathCause,'fall');assert.equal(noBump.door.locked,true);
   assert.equal(noBump.findById('bridge').alive,false);
  }
  const fresh=core.createRuntime(lv);assert.ok(fresh.events.every(e=>!e.fired));
  if(id==='1-3-5'){assert.equal(fresh.door.locked,true);assert.equal(fresh.findById('chase').alive,false);}
  if(id==='1-5-2')assert.equal(fresh.physics.jumpSpeed,580);
  if(id==='1-5-4'){assert.equal(fresh.door.locked,true);assert.equal(fresh.findById('hidden-brick').concealed,true);assert.equal(fresh.findById('bridge').alive,false);}
 }
 for(let i=0;i<lv.route.length-1;i++){
  if(lv.route[i].untilX===undefined||!lv.route[i+1].jump)continue;
  let n=0;for(let d=-60;d<=60;d+=5){const r=structuredClone(lv.route);r[i].untilX+=d;if(replay(lv,r).status==='won')n++;}
  windows.push(n);
 }
 assert.ok(Math.min(...windows)>=p03min[id],id+' jump window '+windows);
 console.log(id+' pilot03 jump windows '+windows.join('/'));
}
console.log('V4.1 pilot 03: nine winning replays, 21 negative probes, seven jump scans and three chase timing scans.');

 // Pilot 04: reward selection and gravity crossover.
for(const id of ['1-4-5','1-5-5']){
 const l=levels.find(l=>l.id===id),coins=id==='1-4-5';
 for(const rate of [30,60,120]){
  const win=replay(l,l.route,rate);assert.equal(win.status,'won');assert.ok(win.events.every(e=>e.fired));assert.equal(win.door.locked,false);assert.equal(win.gravityDir,1);
  if(coins){assert.ok(win.pickups.find(p=>p.id==='first').used);assert.ok(win.pickups.find(p=>p.id==='last').used);assert.ok(!win.pickups.find(p=>p.id==='bait').used);assert.equal(win.findById('vault').y,-100);}
  const negatives=coins?[[{run:'right',untilX:999}],l.route.filter((_,i)=>i!==5),l.route.filter((_,i)=>i!==1),l.route.filter((_,i)=>i!==3)]:[[{run:'right',untilX:999}],l.route.filter((_,i)=>i!==3),l.route.filter((_,i)=>i!==5)];
  if(!coins){const noGravity=structuredClone(l);noGravity.events[0].actions=[];const bad=replay(noGravity,l.route,rate);assert.equal(bad.deathCause,'fall');assert.equal(bad.door.locked,true);}
  for(const route of negatives){const bad=replay(l,route,rate);assert.notEqual(bad.status,'won');assert.equal(bad.door.locked,true);}
  const fresh=core.createRuntime(l);assert.ok(fresh.events.every(e=>!e.fired));assert.equal(fresh.gravityDir,1);assert.equal(fresh.door.locked,true);
 }
 const windows=[];for(const i of coins?[0,2,3]:[2,4,9]){
  let n=0;for(let d=-60;d<=60;d+=5){const r=structuredClone(l.route);r[i].untilX+=d;if(replay(l,r).status==='won')n++;}
  windows.push(n);
 }
 // Two bounded flip trigger regions replace ordinary jump thresholds.
 assert.ok(windows.every((n,i)=>n>=(coins?[18,18,10]:[13,10,19])[i]),id+' revised mechanism tolerance '+windows);console.log(id+' pilot04 windows '+windows.join('/'));
}
console.log('V4.1 pilot 04: six winning replays, 18 negative probes, four tolerance scans.');

 // Alpha.5: jointly perturb all fixed jump/collection thresholds, not only one at a time.
const jointThresholds={"1-1-2":[24,27,27],"1-1-4":[24,27,27],"1-2-3":[27,27,27],"1-3-5":[3,3,3],"1-4-2":[9,9,9],"1-4-5":[27,27,27],"1-5-2":[9,9,9],"1-5-3":[3,3,3],"1-5-4":[81,81,81],"1-5-5":[27,27,27],"1-6-3":[27,27,27],"1-6-5":[27,27,27]};
for(const [id,minimums] of Object.entries(jointThresholds)){
 const l=levels.find(l=>l.id===id),idx=l.route.flatMap((p,i)=>p.untilX!==undefined&&l.route[i+1]?.jump?[i]:[]);
 if(id==='1-4-5')idx.push(2,3);
 const outcomes=[];
 for(const [j,rate] of [30,60,120].entries()){
  let n=0,total=0;
  function visit(k,r){
   if(k===idx.length){total++;if(replay(l,r,rate).status==='won')n++;return;}
   for(const d of [-10,0,10]){const t=structuredClone(r);t[idx[k]].untilX+=d;visit(k+1,t);}
  }
  visit(0,l.route);assert.ok(n>=minimums[j],id+' joint '+rate+' '+n+'/'+total);
  outcomes.push(rate+':'+n+'/'+total);
 }
 console.log(id+' joint thresholds '+outcomes.join(' '));
}
for(const rate of [30,60,120]){
 const wall=[{run:'right',for:1.2},gate.route[1],...gate.route.slice(2)];
 const rt=replay(gate,wall,rate);assert.equal(rt.status,'won','release at shutter '+rate);assert.ok(rt.events[1].fired);
}
console.log('Alpha.5 joint threshold regression and release-at-wall recovery passed.');

 // Alpha.6: check actual state transitions, not adherence to one reference route.
for(const id of ['1-4-5','1-5-5','1-6-5']){
 const l=levels.find(l=>l.id===id),coin=id==='1-4-5',gravity=id==='1-5-5';
 for(const rate of [30,60,120]){
  const win=replay(l,l.route,rate);assert.equal(win.status,'won');assert.ok(win.events.every(e=>e.fired));
  const mutated=structuredClone(l);mutated.events[coin?3:gravity?4:3].actions=[];
  assert.notEqual(replay(mutated,l.route,rate).status,'won',id+' must use new mechanic');
  const noDecision=coin?l.route.filter((_,i)=>i!==3):gravity?l.route.filter((_,i)=>i!==5):[...l.route.slice(0,3),{run:'right',untilX:590},{run:'right',jump:true,untilGround:true},{run:'right',untilX:999}];
  const blocked=replay(l,noDecision,rate);assert.notEqual(blocked.status,'won');assert.equal(blocked.events[coin?3:gravity?4:3].fired,false);
  const fresh=core.createRuntime(l);assert.ok(fresh.events.every(e=>!e.fired));assert.equal(fresh.gravityDir,1);
  if(coin){assert.equal(fresh.findById('last').y,149);assert.equal(win.findById('last').used,true);}
  if(gravity)assert.equal(win.door.locked,false);
  if(!coin&&!gravity){assert.equal(fresh.findById('second').x,810);assert.equal(win.findById('second').x,655);}
 }
 let count=0,successes=[];
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24]){
  if(on>=period)continue;const rt=core.createRuntime(l);
  for(let f=0;f<8*120&&rt.status==='playing';f++)rt.step(1/120,{right:true,jump:Math.floor(f/2)*2%period<on});
  if(rt.status==='won'){assert.ok(gravity&&rt.events.every(e=>e.fired)&&rt.gravityDir===1&&!rt.door.locked,id+' core bypass');successes.push(period+'/'+on);}
  count++;
 }
 console.log(id+' Alpha.6: '+count+' blind patterns, legal accidental successes '+JSON.stringify(successes));
}

 // Alpha.7 presentation cues are edge-triggered and reset; no gameplay changes.
const fxExpected={"1-3-5":["clockImpact"],"1-4-2":[],"1-5-2":["clockCharge","clockLaunch","clockLand"],"1-6-3":["liftStart","liftArrive","liftStart","liftArrive"]};
for(const [id,sounds] of Object.entries(fxExpected)){
 const l=levels.find(l=>l.id===id);
 for(const rate of [30,60,120]){
  const rt=replay(l,l.route,rate);
  assert.equal(rt.status,'won');assert.deepEqual(rt.sfx.filter(s=>/^clock|^lift/.test(s)),sounds,id+' cue order/count '+rate);
  assert.ok(rt.mechanismFX);
  rt.reset();assert.deepEqual(rt.mechanismFX,{});assert.deepEqual(rt.sfx,[]);
  const idle=core.createRuntime(l);for(let i=0;i<120;i++)idle.step(1/120,{});
  assert.deepEqual(idle.sfx.filter(s=>/^clock|^lift/.test(s)),[],id+' idle audio');
 }
}
console.log('Alpha.7: four rooms, 12 cue/route replays and idle/reset checks.');

 // V4.2 P0: verify all four new mechanics, not merely reference path solvability.
for(const id of ['1-2-2','1-3-2','1-6-2','1-6-4']){
 const l=levels.find(l=>l.id===id),idx=l.route.flatMap((p,i)=>p.untilX!==undefined&&l.route[i+1]?.jump?[i]:[]);
 const run=x=>({run:'right',dir:'right',untilX:x}),jump=()=>({run:'right',dir:'right',jump:true,untilGround:true});
 for(const rate of [30,60,120]){
  const win=replay(l,l.route,rate);assert.equal(win.status,'won');assert.ok(win.events.every(e=>e.fired));
  const negatives=[[run(999)]];
  if(id==='1-2-2'){
   negatives.push([run(250),jump(),run(665),jump(),run(999)]);
   assert.equal(win.jumpsRemaining,0);assert.equal(replay(l,negatives[1],rate).deathCause,'jumpBudget');
  }else if(id==='1-3-2'){
   negatives.push(l.route.filter((_,i)=>i!==3));
   assert.ok(win.findById('crumb-1').falling);assert.ok(win.findById('crumb-2').solid);
  }else if(id==='1-6-2'){
   negatives.push([l.route[0],l.route[1],run(440),jump(),run(999)]);
   assert.equal(win.findById('runner').x,520);
  }else{
   negatives.push(l.route.filter((_,i)=>i!==4));assert.equal(win.findById('bridge').x,530);
  }
  for(const r of negatives)assert.notEqual(replay(l,r,rate).status,'won',id+' negative '+rate);
  const mutated=structuredClone(l);mutated.events[{'1-2-2':0,'1-3-2':1,'1-6-2':0,'1-6-4':1}[id]].actions=[];
  assert.notEqual(replay(mutated,l.route,rate).status,'won',id+' deleted mechanic');
  let n=0,total=0;function visit(i,r){if(i===idx.length){total++;if(replay(l,r,rate).status==='won')n++;return;}for(const d of [-10,0,10]){const c=structuredClone(r);c[idx[i]].untilX+=d;visit(i+1,c);}}visit(0,l.route);
  assert.equal(n,total,id+' joint '+rate);console.log(id+' joint '+rate+' '+n+'/'+total);
  win.reset();assert.ok(win.events.every(e=>!e.fired));
  if(id==='1-2-2')assert.equal(win.jumpsRemaining,1);
  if(id==='1-3-2')assert.equal(win.findById('crumb-2').alive,false);
  if(id==='1-6-2')assert.equal(win.findById('runner').x,415);
  if(id==='1-6-4')assert.equal(win.findById('bridge').x,530);
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24]){
  if(on>=period)continue;const rt=core.createRuntime(l);
  for(let f=0;f<8*120&&rt.status==='playing';f++)rt.step(1/120,{right:true,jump:Math.floor(f/2)*2%period<on});
  if(rt.status==='won')assert.ok(rt.events.every(e=>e.fired),id+' bypass '+period+'/'+on);
 }
}
console.log('V4.2 P0 four-room route, resource/reset, mechanic counterfactual, joint and blind-pattern regression passed.');

 // V4.2 P1: linked obstacles, terrain exchange, input-local time, and tradeoff pickup.
for(const id of ['1-2-5','1-3-1','1-3-4','1-4-3']){
 const l=levels.find(l=>l.id===id);
 const idx=id==='1-3-4'?[0,2]:id==='1-4-3'?[0,1]:l.route.flatMap((p,i)=>p.untilX!==undefined&&l.route[i+1]?.jump?[i]:[]);
 for(const rate of [30,60,120]){
  const win=replay(l,l.route,rate);assert.equal(win.status,'won');assert.ok(win.events.every(e=>e.fired));assert.equal(win.door.locked,false);
  const bads=[[{run:'right',untilX:999}],l.route.filter((_,i)=>i!==1)];
  if(id==='1-3-4')bads.push(l.route.filter((_,i)=>i!==3));
  if(id==='1-4-3'){bads.push(l.route.filter((_,i)=>i!==2));assert.ok(win.pickups.every(p=>p.used));}
  for(const r of bads)assert.notEqual(replay(l,r,rate).status,'won',id+' wrong operation');
  const mod=structuredClone(l);if(id==='1-4-3')mod.pickups[1].actions=[];else if(id==='1-3-4')mod.freezeOnRight=[];else mod.events[0].actions=[];
  assert.notEqual(replay(mod,l.route,rate).status,'won',id+' absent core mechanic');
  let n=0,total=0;function visit(i,r){if(i===idx.length){total++;if(replay(l,r,rate).status==='won')n++;return;}for(const d of [-10,0,10]){const c=structuredClone(r);c[idx[i]].untilX+=d;visit(i+1,c);}}visit(0,l.route);
  assert.equal(n,total,id+' joint '+rate);console.log(id+' joint '+rate+' '+n+'/'+total);
  win.reset();assert.equal(win.door.locked,true);assert.ok(win.events.every(e=>!e.fired));
  if(id==='1-4-3')assert.ok(win.findById('refund').hidden&&!win.findById('purchase').used);
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24]){
  if(on>=period)continue;const rt=core.createRuntime(l);
  for(let f=0;f<8*120&&rt.status==='playing';f++)rt.step(1/120,{right:true,jump:Math.floor(f/2)*2%period<on});
  if(rt.status==='won'){assert.ok(rt.events.every(e=>e.fired));assert.equal(rt.door.locked,false);if(id==='1-4-3')assert.ok(rt.pickups.every(p=>p.used));}
 }
}
const timeRoom=levels.find(l=>l.id==='1-3-4'),trt=core.createRuntime(timeRoom);
const before=trt.saws.map(s=>s.y);for(let f=0;f<12;f++)trt.step(1/120,{right:true});assert.deepEqual(trt.saws.map(s=>s.y),before);
for(let f=0;f<12;f++)trt.step(1/120,{});assert.ok(trt.saws.every((s,i)=>Math.abs(s.y-before[i])>10));
const resumed=trt.saws.map(s=>s.y);for(let f=0;f<12;f++)trt.step(1/120,{right:true});assert.deepEqual(trt.saws.map(s=>s.y),resumed);
console.log('V4.2 P1 four-room mechanics, freeze/resume, joint, reset and blind-pattern regression passed.');

 // V4.2 P1.2: keep existing chapter identity and test actual rule consequences.
for(const id of ['1-1-5','1-2-4','1-4-4','1-5-1','1-6-1']){
 const l=levels.find(l=>l.id===id),idx=id==='1-4-4'?[0]:l.route.flatMap((p,i)=>p.untilX!==undefined&&l.route[i+1]?.jump?[i]:[]);
 const run=x=>({run:'right',dir:'right',untilX:x}),jump=()=>({run:'right',dir:'right',jump:true,untilGround:true});
 for(const rate of [30,60,120]){
  const win=replay(l,l.route,rate);assert.equal(win.status,'won');assert.ok(win.events.every(e=>e.fired));assert.equal(win.door.locked,false);
  const bads=[[run(999)]];
  if(id==='1-1-5'){bads.push(l.route.filter((_,i)=>i!==7));assert.equal(win.door.x,85);}
  if(id==='1-2-4'){bads.push([run(160),jump(),run(999)]);assert.equal(replay(l,bads[1],rate).deathCause,'spike');}
  if(id==='1-4-4'){bads.push(l.route.filter((_,i)=>i!==1));assert.ok(win.findById('falling').used&&!win.findById('rising').used);}
  if(id==='1-5-1'){bads.push(l.route.map(({observeInvert,...r})=>r));assert.equal(win.invert,false);}
  if(id==='1-6-1'){bads.push(l.route.filter((_,i)=>i!==3));assert.ok(win.platforms.filter(p=>p.id.startsWith('moving')).every(p=>!p.motion.active));}
  for(const r of bads)assert.notEqual(replay(l,r,rate).status,'won',id+' negative '+rate);
  const mod=structuredClone(l);
  if(id==='1-1-5')mod.events[5].actions=[];
  if(id==='1-2-4')mod.spikes[0].lethal=true;
  if(id==='1-4-4')mod.pickups[0].actions=[];
  if(id==='1-6-1')mod.events[1].actions=mod.events[1].actions.filter(a=>a.type!=='doorUnlock');
  if(id!=='1-5-1')assert.notEqual(replay(mod,l.route,rate).status,'won',id+' absent rule');
  let n=0,total=0;function visit(i,r){if(i===idx.length){total++;if(replay(l,r,rate).status==='won')n++;return;}for(const d of [-10,0,10]){const c=structuredClone(r);c[idx[i]].untilX+=d;visit(i+1,c);}}visit(0,l.route);
  assert.equal(n,total,id+' joint '+rate);console.log(id+' joint '+rate+' '+n+'/'+total);
  win.reset();assert.ok(win.events.every(e=>!e.fired));assert.equal(win.invert,false);
  if(id==='1-6-1')assert.ok(win.platforms.filter(p=>p.id.startsWith('moving')).every(p=>p.motion.active));
 }
}
console.log('V4.2 P1.2 five rooms reference, joint, negative and reset regression passed.');

 // V4.3: original route mixed-position/wait tests plus independent spring reaction-delay sweeps.
function replayV43(l,r=l.route,rate=60,delays={},policy){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let f=0;f<12*120;f++){
  if(f%(120/rate)===0){while(phase<r.length&&condition(rt,r[phase],rt.time-start+1e-9)&&(!r[phase].untilBounce||rt.time-rt.lastBounce.time>=(delays[phase]||0))){phase++;start=rt.time;}keys=phase<r.length?input(rt,r[phase],rt.time-start):{};if(policy)keys=policy(f);}
  rt.step(1/120,keys);if(rt.status!=='playing')break;
 }return rt;
}
const statsV43={};
for(const id of ['1-2-1','1-3-3']){
 const l=levels.find(l=>l.id===id),dims=[];
 for(let i=0;i<l.route.length;i++){const p=l.route[i],next=l.route[i+1];if(p.untilX!==undefined&&(next?.jump||next?.for!==undefined))dims.push([i,'untilX',[-10,0,10]]);if(p.for!==undefined&&!p.run&&!p.jump)dims.push([i,'for',[-.08,0,.08]]);}
 statsV43[id]=[];
 for(const rate of [30,60,120]){
  let n=0,total=0;function visit(i,r){if(i===dims.length){total++;if(replayV43(l,r,rate).status==='won')n++;return;}const[j,key,ds]=dims[i];for(const d of ds){const c=structuredClone(r);c[j][key]+=d;visit(i+1,c);}}
  visit(0,l.route);assert.equal(n,243,id+' mixed '+rate);assert.equal(total,243);
  for(const index of [1,3]){assert.notEqual(replayV43(l,l.route.filter((_,i)=>i!==index),rate).status,'won',id+' required wait');const longer=structuredClone(l.route);longer[index].for+=1;assert.equal(replayV43(l,longer,rate).status,'won',id+' longer wait');}
  statsV43[id].push({rate,n,total});
 }
}
const springRooms=levels.filter(l=>l.hellOriginal&&l.hellBatch==='seventh-door');
assert.deepEqual(springRooms.map(l=>l.id),['1-7-1','1-7-2','1-7-3','1-7-4','1-7-5']);
function checkSpringResult(l,rt){
 assert.equal(rt.status,'won',l.id+' reference');assert.ok(rt.events.every(e=>e.fired),l.id+' event');assert.equal(rt.door.locked,false);
 const required=l.stage===2?['real']:l.pads.map(p=>p.id);assert.ok(required.every(id=>rt.findById(id).bounceCount>=1),l.id+' required bounce');
 if(l.stage===4)assert.ok(rt.findById('air-key').used,l.id+' air key');
 if(l.stage===5){assert.ok(rt.door.y>323&&rt.door.x<86,l.id+' moving exit '+rt.door.x+'/'+rt.door.y);assert.equal(rt.player.groundId,'start');}
}
for(const l of springRooms){
 const id=l.id,dims=l.stage===1?[[2,'untilX',[-10,0,10]]]:l.stage===2?[[0,'untilX',[-10,0,10]]]:l.stage===4?[[1,'holdX',[-10,0,10]]]:[],bs=l.route.flatMap((p,i)=>p.untilBounce?[i]:[]);
 const stat={rates:[],blindSuccess:0};statsV43[id]=stat;
 for(const rate of [30,60,120]){
  const win=replayV43(l,l.route,rate);checkSpringResult(l,win);if(l.stage===2)assert.equal(win.findById('bait').bounceCount,0);
  assert.notEqual(replayV43(l,[{run:'right',untilX:999}],rate).status,'won',id+' straight rush');
  const mod=structuredClone(l);const disabled=l.stage===2?'real':l.stage===5?'second':l.pads[0].id;mod.pads.find(p=>p.id===disabled).alive=false;assert.notEqual(replayV43(mod,l.route,rate).status,'won',id+' disabled spring');
  const missed=structuredClone(l);if(l.stage===4){missed.pickups[0].actions=[];assert.notEqual(replayV43(missed,l.route,rate).status,'won');}if(l.stage===5){missed.events[3].actions=[];assert.notEqual(replayV43(missed,l.route,rate).status,'won');}
  let n=0,total=0;
  function visit(i,r,d){if(i===dims.length+bs.length){total++;if(replayV43(l,r,rate,d).status==='won')n++;return;}if(i<dims.length){const[j,key,ds]=dims[i];for(const v of ds){let c=structuredClone(r);c[j][key]+=v;visit(i+1,c,d);}}else for(const v of [0,.025,.05])visit(i+1,r,{...d,[bs[i-dims.length]]:v});}
  visit(0,l.route,{});assert.equal(n,total,id+' mixed bounce/position '+rate);stat.rates.push({rate,n,total,time:+win.time.toFixed(2)});
  win.reset();assert.ok(win.events.every(e=>!e.fired));assert.ok(win.pads.every(p=>p.bounceCount===0));assert.ok(win.door.locked);
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){const rt=replayV43(l,l.route,60,{},f=>({right:true,jump:Math.floor(f/2)*2%period<on}));if(rt.status==='won'){stat.blindSuccess++;checkSpringResult(l,rt);}}
}
for(const l of levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=7))for(const rate of [30,60,120])assert.equal(replayV43(l,l.route,rate).status,'won',l.id+' cumulative reference '+rate);
console.log('V4.3 verified '+JSON.stringify(statsV43));

 // V4.3 door eight: arrival-aware portals, independent reaction delays, and no automatic bypass.
function replayPortalRoom(l,r=l.route,rate=60,delays={},policy){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let f=0;f<16*120;f++){
  if(f%(120/rate)===0){
   while(phase<r.length&&condition(rt,r[phase],rt.time-start+1e-9)&&(!r[phase].untilPortal||rt.time-(rt.lastPortal.arrivedAt||0)>=(delays[phase]||0))){phase++;start=rt.time;}
   keys=phase<r.length?input(rt,r[phase],rt.time-start):{};if(policy)keys=policy(f);
  }rt.step(1/120,keys);if(rt.status!=='playing')break;
 }return rt;
}
const portalRooms=levels.filter(l=>l.hellOriginal&&l.hellBatch==='eighth-door');
assert.deepEqual(portalRooms.map(l=>l.id),['1-8-1','1-8-2','1-8-3','1-8-4','1-8-5']);
assert.deepEqual(levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=8).map(l=>l.id),Array.from({length:40},(_,i)=>'1-'+(1+Math.floor(i/5))+'-'+(i%5+1)));
function checkPortalWin(l,rt){
 assert.equal(rt.status,'won',l.id+' reference');assert.equal(rt.door.locked,false);
 assert.ok(rt.events.every(e=>e.fired),l.id+' required events');
 assert.ok(l.portals.filter(p=>!p.trap).every(p=>rt.findById(p.id).uses>=(p.id==='repeat'?2:1)),l.id+' required portal visits');
 if(l.stage===2)assert.equal(rt.findById('bait').uses,0);
 if(l.stage===4)assert.ok(rt.findById('catch').enabled&&!rt.findById('catch').hidden);
 if(l.stage===5)assert.equal(rt.player.groundId,'exit-shelf');
}
const portalStats={};
for(const l of portalRooms){
 const id=l.id,dims=l.route.flatMap((p,i)=>p.untilX!==undefined&&l.route[i+1]?.jump?[i]:[]),ps=l.route.flatMap((p,i)=>p.untilPortal?[i]:[]),stats={rates:[],blindSuccess:0,negative:0};portalStats[id]=stats;
 for(const rate of [30,60,120]){
  const win=replayPortalRoom(l,l.route,rate);checkPortalWin(l,win);
  const wrong=replayPortalRoom(l,[{run:'right',untilX:999}],rate);assert.notEqual(wrong.status,'won',id+' rush');stats.negative++;
  if(l.stage===2)assert.equal(wrong.deathCause,'portal');
  for(const p of l.portals.filter(p=>!p.trap)){
   const mod=structuredClone(l),disabled=mod.portals.find(q=>q.id===p.id);disabled.to=null;disabled.arrivals=null;
   assert.notEqual(replayPortalRoom(mod,l.route,rate).status,'won',id+' removed '+p.id);stats.negative++;
  }
  if(l.stage===3){const mod=structuredClone(l);mod.portals[0].arrivals=mod.portals[0].arrivals.slice(0,1);assert.notEqual(replayPortalRoom(mod,l.route,rate).status,'won',id+' no second destination');stats.negative++;}
  if(l.stage===4){const mod=structuredClone(l);mod.events[0].actions=[];assert.notEqual(replayPortalRoom(mod,l.route,rate).status,'won',id+' no landing activation');stats.negative++;}
  if(l.stage===5){const mod=structuredClone(l);mod.events[3].actions=mod.events[3].actions.filter(a=>a.type!=='doorUnlock');assert.notEqual(replayPortalRoom(mod,l.route,rate).status,'won',id+' no final landing unlock');stats.negative++;}
  let n=0,total=0;function visit(i,r,d){if(i===dims.length+ps.length){total++;const rt=replayPortalRoom(l,r,rate,d);if(rt.status==='won'){checkPortalWin(l,rt);n++;}return;}if(i<dims.length){for(const x of [-10,0,10]){const c=structuredClone(r);c[dims[i]].untilX+=x;visit(i+1,c,d);}}else for(const x of [0,.025,.05])visit(i+1,r,{...d,[ps[i-dims.length]]:x});}
  visit(0,l.route,{});assert.equal(n,total,id+' mixed arrival-delay/position '+rate);stats.rates.push({rate,n,total,time:+win.time.toFixed(2)});
  win.reset();assert.ok(win.events.every(e=>!e.fired));assert.ok(win.portals.every(p=>p.uses===0));assert.ok(win.door.locked);assert.equal(win.portalTransit,null);
  if(l.stage===4){assert.ok(win.findById('catch').hidden&&!win.findById('catch').enabled);}
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){const rt=replayPortalRoom(l,l.route,60,{},f=>({right:true,jump:Math.floor(f/2)*2%period<on}));if(rt.status==='won'){stats.blindSuccess++;checkPortalWin(l,rt);}}
}
// The last room must remain recoverable when the player falls past the final shelf.
// Re-use all three portals rather than teleporting the player or auto-unlocking.
const retryPortalRoom=portalRooms[4],r=retryPortalRoom.route;
const retryRoute=[...r.slice(0,4),{untilGroundId:'start'},{run:'left',untilPortal:{id:'entry',count:2,arrived:true}},r[1],{...r[2],untilPortal:{id:'second',count:2,arrived:true}},{...r[3],untilPortal:{id:'return',count:2,arrived:true}},...r.slice(4)];
for(const rate of [30,60,120]){const rt=replayPortalRoom(retryPortalRoom,retryRoute,rate);checkPortalWin(retryPortalRoom,rt);assert.ok(rt.portals.every(p=>p.uses===2),'retry loop actually reused all entrances');}
for(const l of levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=8))for(const rate of [30,60,120])assert.equal(replayPortalRoom(l,l.route,rate).status,'won',l.id+' cumulative reference '+rate);
console.log('V4.3 portal verified '+JSON.stringify(portalStats));

 // V4.3 door nine: actual collision geometry and recovery, no invisible support multiplier.
function shapeReplay(l,r=l.route,rate=60,delays={},policy){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={},overlaps=0,maxW=rt.player.w,maxH=rt.player.h,minH=rt.player.h,unexpectedStep=0;
 for(let f=0;f<15*120&&rt.status==='playing';f++){
  if(f%(120/rate)===0){
   while(phase<r.length&&condition(rt,r[phase],rt.time-start+1e-9)&&(!r[phase].untilPortal||rt.time-(rt.lastPortal.arrivedAt||0)>=(delays[phase]||0))){phase++;start=rt.time;}
   keys=phase<r.length?input(rt,r[phase],rt.time-start):{};if(policy)keys=policy(f);
  }
  const x=rt.player.x,uses=rt.portals.reduce((n,p)=>n+p.uses,0),transit=rt.portalTransit;
  rt.step(1/120,keys);if(rt.overlapsSolid(rt.player))overlaps++;
  if(!transit&&!rt.portalTransit&&uses===rt.portals.reduce((n,p)=>n+p.uses,0))unexpectedStep=Math.max(unexpectedStep,Math.abs(rt.player.x-x));
  maxW=Math.max(maxW,rt.player.w);maxH=Math.max(maxH,rt.player.h);minH=Math.min(minH,rt.player.h);
 }return {rt,overlaps,maxW,maxH,minH,unexpectedStep};
}
const shapeRooms=levels.filter(l=>l.hellOriginal&&l.hellBatch==='ninth-door');
assert.deepEqual(shapeRooms.map(l=>l.id),['1-9-1','1-9-2','1-9-3','1-9-4','1-9-5']);
assert.deepEqual(levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=9).map(l=>l.id),Array.from({length:45},(_,i)=>'1-'+(1+Math.floor(i/5))+'-'+(i%5+1)));
function assertShapeWin(l,result,allowBait=false){
 const {rt,overlaps,maxW,maxH,minH,unexpectedStep}=result;
 assert.equal(rt.status,'won',l.id+' reference '+rt.deathCause);
 assert.equal(overlaps,0,l.id+' residual overlap');assert.ok(unexpectedStep<10,l.id+' unexplained displacement '+unexpectedStep);
 assert.ok(rt.events.every((e,i)=>l.stage===4&&i===0||e.fired),l.id+' required event');
 if(l.stage===4&&!allowBait)assert.equal(rt.events[0].fired,false,l.id+' reference avoided bait');
 if(l.stage===1||l.stage===4||l.stage===5)assert.ok(minH<=15.01,l.id+' shrink');
 if(l.stage===3||l.stage===5)assert.ok(maxW>=(l.stage===3?119.99:89.99),l.id+' width');
 if(l.stage===2||l.stage===5)assert.ok(maxH>50,l.id+' height');
 if(l.stage===3)assert.equal(rt.player.groundId,'lower');
 if(l.stage===5){assert.ok(rt.findById('bridge').alive&&rt.findById('bridge').solid);assert.equal(rt.findById('lift').enabled,false);assert.equal(rt.findById('back').uses,1);assert.equal(rt.door.locked,false);}
}
const shapeStats={};
for(const l of shapeRooms){
 const id=l.id,stat={rates:[],negative:0,blindSuccess:0,recovery:0};shapeStats[id]=stat;
 const dims=l.stage===1?[[0,'untilX',[-10,0,10]]]:l.stage===2?[[2,'untilX',[-10,0,10]],[1,'for',[0,.04,.08]]]:l.stage===3?[[0,'untilX',[-10,0,10]],[1,'for',[-.08,0,.08]]]:l.stage===4?[[0,'untilX',[-10,0,10]]]:[[0,'untilX',[-10,0,10]],[1,'for',[-.08,0,.08]],[3,'untilX',[-10,0,10]],[6,'untilX',[-10,0,10]]];
 const ps=l.stage===5?[2,5]:[],baseRoute=l.stage===2?[{run:'right',untilX:275},{for:0},...l.route]:l.route;
 for(const rate of [30,60,120]){
  const win=shapeReplay(l,l.route,rate);assertShapeWin(l,win);
  function fails(level,route,cause){const result=shapeReplay(level,route,rate);assert.notEqual(result.rt.status,'won',id+' negative '+rate);if(cause)assert.equal(result.rt.deathCause,cause,id+' cause');stat.negative++;}
  fails(l,[{run:'right',untilX:999}]);const mod=structuredClone(l);
  if(l.stage===1){mod.events[0].actions=[];fails(mod,l.route);fails(l,l.route.filter((_,i)=>i!==1),'fall');}
  if(l.stage===2)fails(l,[{run:'right',untilX:275},{for:.3},...l.route],'spike');
  if(l.stage===3){mod.events[0].actions=[];fails(mod,l.route,'fall');const wide=structuredClone(l);wide.events[1].actions=[];fails(wide,l.route);fails(l,[{run:'right',untilX:335},{run:'right',jump:true,untilGround:true},{run:'right',untilX:999}],'fall');}
  if(l.stage===4){mod.events[1].actions=[];fails(mod,l.route);const rec=[{run:'right',untilX:270},{run:'right',jump:true,untilGround:true},{run:'right',untilX:470},{run:'left',dir:'left',untilX:365},{for:.14},{jump:true,untilGround:true},{run:'right',untilX:999}];const recovered=shapeReplay(l,rec,rate);assertShapeWin(l,recovered,true);assert.ok(recovered.rt.events[0].fired);stat.recovery++;}
  if(l.stage===5){for(const idx of [0,1,6]){const removed=structuredClone(l);removed.events[idx].actions=[];fails(removed,l.route);}const bridge=structuredClone(l);bridge.events[5].actions=bridge.events[5].actions.filter(a=>a.type!=='show');fails(bridge,l.route);fails(l,l.route.filter((_,i)=>i!==4));fails(l,l.route.filter((_,i)=>i!==7));fails(l,[...l.route.slice(0,3),{run:'left',dir:'left',untilX:700},{for:.5},...l.route.slice(3)],'spike');}
  let n=0,total=0;function visit(i,r,d){if(i===dims.length+ps.length){total++;const result=shapeReplay(l,r,rate,d);if(result.rt.status==='won'){assertShapeWin(l,result);n++;}return;}if(i<dims.length){const[j,key,ds]=dims[i];for(const delta of ds){const c=structuredClone(r);c[j][key]+=delta;visit(i+1,c,d);}}else for(const delta of [0,.025,.05])visit(i+1,r,{...d,[ps[i-dims.length]]:delta});}
  visit(0,baseRoute,{});assert.equal(n,total,id+' mixed '+rate);stat.rates.push({rate,n,total,time:+win.rt.time.toFixed(2),maxW:win.maxW,maxH:win.maxH,minH:win.minH});
  win.rt.reset();assert.equal(win.rt.player.w,12);assert.equal(win.rt.player.h,29);assert.equal(win.rt.shapeTween,null);assert.ok(win.rt.events.every(e=>!e.fired));if(l.stage===5){assert.ok(!win.rt.findById('bridge').alive);assert.equal(win.rt.findById('back').enabled,false);assert.ok(win.rt.door.locked);}
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){const result=shapeReplay(l,l.route,60,{},f=>({right:true,jump:Math.floor(f/2)*2%period<on}));if(result.rt.status==='won'){assertShapeWin(l,result,true);stat.blindSuccess++;}}
}
for(const l of levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=9))for(const rate of [30,60,120])assert.equal(shapeReplay(l,l.route,rate).rt.status,'won',l.id+' cumulative reference '+rate);
console.log('V4.3 shape verified '+JSON.stringify(shapeStats));

 // V4.3 door ten: both actors are real, with opt-in simultaneous goals and delayed input.
function echoReplay(l,r=l.route,rate=60,policy){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={},maxHistory=0,shadowJump=false,primaryJump=false,waited=false,primaryAtGoalBeforeShadow=false;
 function goal(g){const p=rt.players[g.actor];return p&&p.onGround&&p.groundId===g.groundId&&p.x+p.w/2>=g.minX&&p.x+p.w/2<=g.maxX;}
 for(let f=0;f<15*120&&rt.status==='playing';f++){
  if(f%(120/rate)===0){while(phase<r.length&&condition(rt,r[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<r.length?input(rt,r[phase],rt.time-start):{};if(policy)keys=policy(f);}
  rt.step(1/120,keys);maxHistory=Math.max(maxHistory,rt.echoHistory?.length||0);
  if(rt.players[1]){shadowJump=shadowJump||rt.players[1].vy<-100;primaryJump=primaryJump||rt.players[0].vy<-100;
   waited=waited||(!keys.left&&!keys.right&&!keys.jump&&Math.abs(rt.players[0].vx)<10&&Math.abs(rt.players[1].vx)>100);
   if(l.actorGoals)primaryAtGoalBeforeShadow=primaryAtGoalBeforeShadow||!!(goal(l.actorGoals[0])&&!goal(l.actorGoals[1]));}
 }
 return {rt,maxHistory,shadowJump,primaryJump,waited,primaryAtGoalBeforeShadow};
}
const echoRooms=levels.filter(l=>l.hellOriginal&&l.hellBatch==='tenth-door');
assert.deepEqual(echoRooms.map(l=>l.id),['1-10-1','1-10-2','1-10-3','1-10-4','1-10-5']);
assert.deepEqual(levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=10).map(l=>l.id),Array.from({length:50},(_,i)=>'1-'+(1+Math.floor(i/5))+'-'+(i%5+1)));
function echoWin(l,result){
 const rt=result.rt;assert.equal(rt.status,'won',l.id+' '+rt.deathCause);assert.equal(rt.players.length,2);assert.ok(result.shadowJump&&result.primaryJump,l.id+' real jumps');
 assert.ok(l.actorGoals.every(g=>{const p=rt.players[g.actor];return p.onGround&&p.groundId===g.groundId&&p.x+p.w/2>=g.minX&&p.x+p.w/2<=g.maxX;}),l.id+' dual goal');
 assert.ok(rt.sensors.every(p=>p.fired),l.id+' sensors');
 if(l.echoDelay){assert.ok(result.maxHistory<=Math.ceil(l.echoDelay*120)+2,l.id+' bounded buffer');assert.ok(result.waited,l.id+' actual delayed movement');assert.ok(rt.findById('bridge').alive&&rt.findById('bridge').solid);}
}
const echoStats={};
for(const l of echoRooms){
 const id=l.id,stat={rates:[],negative:0,blindSuccess:0};echoStats[id]=stat;
 const dims=l.route.flatMap((p,i)=>p.untilX!==undefined&&(l.route[i+1]?.jump||l.route[i+1]?.untilSensor)?[i]:[]);
 for(const rate of [30,60,120]){
  const win=echoReplay(l,l.route,rate);echoWin(l,win);
  if(l.stage===3)assert.ok(win.primaryAtGoalBeforeShadow,id+' waiting for real second goal');
  function fails(level,route,deathActor){const result=echoReplay(level,route,rate);assert.notEqual(result.rt.status,'won',id+' negative '+rate);if(deathActor!==undefined)assert.equal(result.rt.deathActorIndex,deathActor,id+' death actor');stat.negative++;}
  fails(l,[{run:'right',untilX:999}],l.stage===1||l.stage===2?1:undefined);
  // Removing the second body must not let the primary satisfy both goals.
  const one=structuredClone(l);one.actors=[one.actors[0]];fails(one,l.route);
  if(l.stage===2){const mod=structuredClone(l);mod.sensors=[];fails(mod,l.route);}
  if(l.stage===4||l.stage===5){const mod=structuredClone(l);mod.sensors[0].actions=[];fails(mod,l.route);fails(l,l.route.filter((_,i)=>i!==1));}
  if(l.stage===5){const mod=structuredClone(l);mod.sensors[1].actions=[];fails(mod,l.route);fails(l,l.route.filter((_,i)=>i!==9));}
  let n=0,total=0;function visit(i,r){if(i===dims.length){total++;const result=echoReplay(l,r,rate);if(result.rt.status==='won'){echoWin(l,result);n++;}return;}for(const d of [-10,0,10]){const c=structuredClone(r);c[dims[i]].untilX+=d;visit(i+1,c);}}
  visit(0,l.route);assert.equal(n,total,id+' mixed '+rate);stat.rates.push({rate,n,total,time:+win.rt.time.toFixed(2),history:win.maxHistory});
  win.rt.reset();assert.equal(win.rt.players.length,2);assert.equal(win.rt.deathActorIndex,null);assert.ok(win.rt.sensors.every(s=>!s.fired));assert.ok(!win.rt.echoHistory||win.rt.echoHistory.length===0);if(l.echoDelay)assert.ok(!win.rt.findById('bridge').alive);
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){const result=echoReplay(l,l.route,60,f=>({right:true,jump:Math.floor(f/2)*2%period<on}));if(result.rt.status==='won'){assert.ok(result.rt.players.length===2);stat.blindSuccess++;}}
}
for(const l of levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=10))for(const rate of [30,60,120])assert.equal(echoReplay(l,l.route,rate).rt.status,'won',l.id+' cumulative reference '+rate);
console.log('V4.3 echo verified '+JSON.stringify(echoStats));

 // V4.3 door eleven: physical wall contact, no airborne jump without a marked wall.
function wallReplay(l,r=l.route,rate=60,policy){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={},kicks=[],badContact=0;
 for(let f=0;f<15*120&&rt.status==='playing';f++){
  if(f%(120/rate)===0){while(phase<r.length&&condition(rt,r[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<r.length?input(rt,r[phase],rt.time-start):{};if(policy)keys=policy(f);}
  const before=rt.wallState?.count||0,contact=rt.wallContact(),ground=rt.player.onGround;
  rt.step(1/120,keys);
  if((rt.wallState?.count||0)>before){kicks.push(rt.wallState.lastId);if(!contact||ground||contact.id!==rt.wallState.lastId)badContact++;}
 }
 return {rt,kicks,badContact};
}
const wallRooms=levels.filter(l=>l.hellOriginal&&l.hellBatch==='eleventh-door');
assert.deepEqual(wallRooms.map(l=>l.id),['1-11-1','1-11-2','1-11-3','1-11-4','1-11-5']);
assert.deepEqual(levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=11).map(l=>l.id),Array.from({length:55},(_,i)=>'1-'+(1+Math.floor(i/5))+'-'+(i%5+1)));
const wallStats={};
for(const l of wallRooms){
 const id=l.id,stat={rates:[],negative:0,blindSuccess:0,blindKickPaths:[]};wallStats[id]=stat;
 const dims=l.route.flatMap((p,i)=>p.untilX!==undefined&&l.route[i+1]?.jump&&!p.jump?[[i,'untilX',[-10,0,10]]]:p.for!==undefined?[[i,'for',[-.02,0,.02]]]:p.untilY?[[i,'y',[-10,0,10]]]:[]);
 function checkWin(res){assert.equal(res.rt.status,'won',id+' '+res.rt.deathCause);assert.equal(res.badContact,0,id+' invalid contact');
  assert.ok(res.kicks.length>=(l.stage>=4?2:1),id+' kick necessity');
  if(l.stage===2)assert.ok(!res.rt.findById('fake').alive&&res.kicks.includes('wall'));
  if(l.stage===3)assert.ok(res.rt.wallState.slideTime>1.5,id+' actual sliding');
  if(l.stage>=4)assert.deepEqual(res.kicks.slice(0,2),['right','left'],id+' alternating');
  if(l.stage===5)assert.ok(res.rt.findById('return').fired&&res.rt.findById('return-bridge').alive&&!res.rt.door.locked);
 }
 for(const rate of [30,60,120]){
  const win=wallReplay(l,l.route,rate);checkWin(win);
  function fails(level,route){const r=wallReplay(level,route,rate);assert.notEqual(r.rt.status,'won',id+' negative '+rate);stat.negative++;}
  fails(l,[{run:'right',untilX:999}]);const mod=structuredClone(l);delete mod.hellWallJump;fails(mod,l.route);
  if(l.stage===2){const fake=structuredClone(l);fake.events=[];fails(fake,l.route);}
  if(l.stage===3){const early=structuredClone(l.route);early[1].untilY.to=270;fails(l,early);}
  if(l.stage===5){const bridge=structuredClone(l);bridge.sensors[0].actions=bridge.sensors[0].actions.filter(a=>a.type!=='doorUnlock');fails(bridge,l.route);fails(l,l.route.filter((_,i)=>i!==8));fails(l,l.route.filter((_,i)=>i!==10));}
  let n=0,total=0,fail=[];
  function visit(i,r){if(i===dims.length){total++;const result=wallReplay(l,r,rate);if(result.rt.status==='won'){checkWin(result);n++;}else if(fail.length<2)fail.push(r);return;}const[j,key,ds]=dims[i];for(const d of ds){const c=structuredClone(r);if(key==='y')c[j].untilY.to+=d;else c[j][key]+=d;visit(i+1,c);}}
  visit(0,l.route);assert.equal(n,total,id+' mixed '+rate+' '+JSON.stringify(fail));stat.rates.push({rate,n,total,time:+win.rt.time.toFixed(2),kicks:win.kicks,slideTime:+win.rt.wallState.slideTime.toFixed(2)});
  win.rt.reset();assert.equal(win.rt.wallState.count,0);assert.equal(win.rt.wallState.lastId,null);assert.equal(win.rt.wallState.slideTime,0);assert.equal(win.rt.wallState.lockUntil,0);
  if(l.stage===5){assert.ok(!win.rt.findById('return-bridge').alive);assert.ok(win.rt.door.locked);}
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){const r=wallReplay(l,l.route,60,f=>({right:true,jump:Math.floor(f/2)*2%period<on}));if(r.rt.status==='won'){assert.equal(r.badContact,0);stat.blindSuccess++;stat.blindKickPaths.push(r.kicks);}}
 if(l.stage>=4)assert.equal(stat.blindSuccess,0,id+' fixed-direction wall spam');
}
for(const l of levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=11))for(const rate of [30,60,120])assert.equal(wallReplay(l,l.route,rate).rt.status,'won',l.id+' cumulative reference '+rate);
console.log('V4.3 wall verified '+JSON.stringify(wallStats));

 // Door twelve: persistent charge, real airborne refill, and reset.
function chargeReplay(l,r=l.route,rate=60,policy){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={},changes=[],landEmpty=false,airRefill=false,invalid=0;
 for(let f=0;f<10*120&&rt.status==='playing';f++){
  if(f%(120/rate)===0){while(phase<r.length&&condition(rt,r[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<r.length?input(rt,r[phase],rt.time-start):{};if(policy)keys=policy(f);}
  const before=rt.jumpsRemaining,ground=rt.player.onGround;rt.step(1/120,keys);const after=rt.jumpsRemaining;
  if(l.jumpChargeMax!==undefined){if(after<0||after>l.jumpChargeMax)invalid++;if(after>before&&!rt.player.onGround)airRefill=true;if(!ground&&rt.player.onGround&&after===0)landEmpty=true;if(after!==before)changes.push([before,after,rt.player.groundId||null]);}
 }return {rt,changes,landEmpty,airRefill,invalid};
}
const chargeRooms=levels.filter(l=>l.hellOriginal&&l.hellBatch==='twelfth-door');
assert.deepEqual(chargeRooms.map(l=>l.id),['1-12-1','1-12-2','1-12-3','1-12-4','1-12-5']);
assert.deepEqual(levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=12).map(l=>l.id),Array.from({length:60},(_,i)=>'1-'+(1+Math.floor(i/5))+'-'+(i%5+1)));
const chargeStats={};
for(const l of chargeRooms){
 const id=l.id,stat={rates:[],negative:0,blindSuccess:0};chargeStats[id]=stat;
 function checkWin(v){assert.equal(v.rt.status,'won',id+' '+v.rt.deathCause);assert.equal(v.invalid,0);assert.equal(v.rt.jumpsRemaining,0,id+' charge');assert.ok(v.rt.pickups.every(p=>p.trap?!p.used:p.used));assert.ok(v.rt.events.every(e=>e.fired));if(l.stage===2||l.stage===5)assert.ok(v.airRefill);if(l.stage===3||l.stage===4)assert.ok(v.landEmpty);if(l.stage===5)assert.ok(v.rt.findById('bridge').alive&&v.rt.findById('bridge2').alive&&!v.rt.door.locked);}
 const dims=l.route.flatMap((p,i)=>p.untilX!==undefined&&!p.jump&&l.route[i+1]?.jump?[[i,'untilX',[-10,0,10]]]:p.for!==undefined?[[i,'for',[-.015,0,.015]]]:[]);
 for(const rate of [30,60,120]){
  const win=chargeReplay(l,l.route,rate);checkWin(win);
  function fails(room,route,cause){const v=chargeReplay(room,route,rate);assert.notEqual(v.rt.status,'won',id+' negative '+rate);if(cause)assert.equal(v.rt.deathCause,cause,id+' cause');stat.negative++;return v;}
  fails(l,[{run:'right',untilX:999}]);
  if(l.stage===1){fails(l,l.route.filter((_,i)=>i!==3));const one=structuredClone(l);one.jumpBudget=1;fails(one,l.route,'jumpBudget');}
  if(l.stage===2){const no=structuredClone(l);no.pickups[0].actions=[];fails(no,l.route,'jumpBudget');}
  if(l.stage===3||l.stage===4){const no=structuredClone(l);no.events=[];fails(no,l.route,l.stage===4?'fall':'jumpBudget');fails(l,l.route.filter((_,i)=>i!==2),'jumpBudget');}
  if(l.stage===5){const no=structuredClone(l);no.pickups[1].actions=no.pickups[1].actions.filter(a=>a.type!=='jumpCharge');fails(no,l.route,'jumpBudget');fails(l,l.route.filter((_,i)=>i!==8));fails(l,l.route.filter((_,i)=>i!==10));}
  let n=0,total=0,fail=[];function visit(i,r){if(i===dims.length){total++;const v=chargeReplay(l,r,rate);if(v.rt.status==='won'){checkWin(v);n++;}else if(fail.length<2)fail.push({r,reason:v.rt.deathCause});return;}const[j,key,ds]=dims[i];for(const d of ds){const c=structuredClone(r);c[j][key]+=d;visit(i+1,c);}}
  visit(0,l.route);assert.equal(n,total,id+' mixed '+rate+' '+JSON.stringify(fail));stat.rates.push({rate,n,total,time:+win.rt.time.toFixed(2),changes:win.changes});
  win.rt.reset();assert.equal(win.rt.jumpsRemaining,l.jumpBudget);assert.equal(win.rt.airJumpsUsed,0);assert.ok(win.rt.pickups.every(p=>!p.used));assert.ok(win.rt.events.every(e=>!e.fired));
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){const v=chargeReplay(l,l.route,60,f=>({right:true,jump:Math.floor(f/2)*2%period<on}));if(v.rt.status==='won')stat.blindSuccess++;}
 if(l.stage>=3)assert.equal(stat.blindSuccess,0,id+' no forward-only bypass');
}
const chargeCap=core.createRuntime(chargeRooms[0]);chargeCap.runAction({type:'jumpCharge',delta:99});assert.equal(chargeCap.jumpsRemaining,3);chargeCap.runAction({type:'jumpCharge',delta:-99});assert.equal(chargeCap.jumpsRemaining,0);
for(const l of levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=12))for(const rate of [30,60,120])assert.equal(chargeReplay(l,l.route,rate).rt.status,'won',l.id+' cumulative reference '+rate);
console.log('V4.3 charge verified '+JSON.stringify(chargeStats));

function lieReplay(l,r=l.route,rate=60,policy){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={},onPanel=false;
 for(let f=0;f<12*120&&rt.status==='playing';f++){
  if(f%(120/rate)===0){while(phase<r.length&&condition(rt,r[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<r.length?input(rt,r[phase],rt.time-start):{};if(policy)keys=policy(f);}
  rt.step(1/120,keys);onPanel=onPanel||rt.player.groundId==='panel';
 }return {rt,onPanel};
}
const lieRooms=levels.filter(l=>l.hellOriginal&&l.hellBatch==='thirteenth-door');
assert.deepEqual(lieRooms.map(l=>l.id),['1-13-1','1-13-2','1-13-3','1-13-4','1-13-5']);
assert.deepEqual(levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=13).map(l=>l.id),Array.from({length:65},(_,i)=>'1-'+(1+Math.floor(i/5))+'-'+(i%5+1)));
const lieStats={};
for(const l of lieRooms){
 const id=l.id,stat={rates:[],negative:0,blindSuccess:0};lieStats[id]=stat;
 function checkWin(v){const rt=v.rt;assert.equal(rt.status,'won',id+' '+rt.deathCause);if(l.stage===1||l.stage===5)assert.ok(!rt.findById('fake-save').fired);if(l.stage===2)assert.ok(!rt.events[0].fired);else assert.ok(rt.events.every(e=>e.fired));if(l.stage===3)assert.ok(rt.findById('bridge').alive&&!rt.door.locked);if(l.stage===4)assert.ok(rt.findById('bank').rise<.02&&!rt.door.locked);if(l.stage===5)assert.ok(v.onPanel&&rt.findById('panel').y<=141&&!rt.door.locked);}
 const dims=l.route.flatMap((p,i)=>p.untilX!==undefined&&!p.jump&&l.route[i+1]?.jump?[[i,'untilX',[-10,0,10]]]:p.for!==undefined?[[i,'for',[-.015,0,.015]]]:[]);
 for(const rate of [30,60,120]){
  const win=lieReplay(l,l.route,rate);checkWin(win);
  function fails(room,route,cause){const v=lieReplay(room,route,rate);assert.notEqual(v.rt.status,'won',id+' negative '+rate);if(cause)assert.equal(v.rt.deathCause,cause,id+' cause');stat.negative++;return v;}
  fails(l,[{run:'right',untilX:999}]);
  if(l.stage===1)fails(l,l.route.filter((_,i)=>i!==1),'trap');
  if(l.stage===2){const v=fails(l,[{run:'right',untilX:270},{run:'right',jump:true,untilGround:true},...l.route]);assert.ok(v.rt.events[0].fired);}
  if(l.stage===3||l.stage===4){const no=structuredClone(l);no.events[1].actions=[];fails(no,l.route);fails(l,l.route.filter((_,i)=>i!==1));}
  if(l.stage===5){for(const idx of [1,2,3]){const no=structuredClone(l);no.events[idx].actions=[];fails(no,l.route);}fails(l,l.route.filter((_,i)=>i!==8));}
  let n=0,total=0;function visit(i,r){if(i===dims.length){total++;const v=lieReplay(l,r,rate);if(v.rt.status==='won'){checkWin(v);n++;}return;}const[j,key,ds]=dims[i];for(const d of ds){const c=structuredClone(r);c[j][key]+=d;visit(i+1,c);}}
  visit(0,l.route);assert.equal(n,total,id+' mixed '+rate);stat.rates.push({rate,n,total,time:+win.rt.time.toFixed(2)});
  win.rt.reset();assert.ok(win.rt.events.every(e=>!e.fired));assert.ok(win.rt.sensors.every(s=>!s.fired));if(l.stage===5){assert.ok(!win.rt.findById('panel').alive);assert.ok(win.rt.door.locked);}
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){const v=lieReplay(l,l.route,60,f=>({right:true,jump:Math.floor(f/2)*2%period<on}));if(v.rt.status==='won'){checkWin(v);stat.blindSuccess++;}}
 if(l.stage===4)assert.equal(stat.blindSuccess,0,id+' no forward-only bypass');
}
for(const l of levels.filter(l=>l.hellOriginal&&l.chapter===1&&l.doorNo<=13))for(const rate of [30,60,120])assert.equal(lieReplay(l,l.route,rate).rt.status,'won',l.id+' cumulative reference '+rate);
console.log('V4.3 deception verified '+JSON.stringify(lieStats));

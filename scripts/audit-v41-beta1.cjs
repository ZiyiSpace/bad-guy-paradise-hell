'use strict';
// Diagnostic baseline: measurements, not a guarantee of player difficulty.
// Run node scripts/audit-v41-beta1.cjs; output is JSON for stage comparison.
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js').filter(l=>l.hellOriginal&&l.doorNo<=6);
const core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const clone=x=>JSON.parse(JSON.stringify(x));
function replay(l,r=l.route,rate=60,policy){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={},jumps=0,prev=false;
 for(let f=0;f<8*120;f++){
  if(f%(120/rate)===0){
   while(phase<r.length&&condition(rt,r[phase],rt.time-start+1e-9)){phase++;start=rt.time;}
   keys=phase<r.length?input(rt,r[phase],rt.time-start):{};
   if(policy)keys=policy(f,rt);
   if(keys.jump&&!prev)jumps++;prev=!!keys.jump;
  }
  rt.step(1/120,keys);if(rt.status!=='playing')break;
 }
 return {status:rt.status,time:+rt.time.toFixed(2),events:rt.events.map(e=>e.fired),jumps,death:rt.deathCause};
}
if(levels.length!==30)throw Error('expected first 30 authored rooms');
const rows=[];
for(const l of levels){
 const idx=l.route.flatMap((p,i)=>p.untilX!==undefined&&l.route[i+1]?.jump?[i]:[]);
 if(l.id==='1-4-5')idx.push(2,3);
 if(l.id==='1-3-4')idx.push(0,2);
 if(l.id==='1-4-3')idx.push(0,1);
 if(l.id==='1-4-4')idx.push(0);
 const indices=[...new Set(idx)],rates=[];
 for(const rate of [30,60,120]){
  let n=0,total=0;
  function visit(k,r){if(k===indices.length){total++;if(replay(l,r,rate).status==='won')n++;return;}for(const d of [-10,0,10]){const c=clone(r);c[indices[k]].untilX+=d;visit(k+1,c);}}
  if(indices.length>5)throw Error('too many dimensions: '+l.id);
  if(indices.length)visit(0,l.route);
  const windows=indices.map(i=>{let n=0;for(let d=-60;d<=60;d+=5){const r=clone(l.route);r[i].untilX+=d;if(replay(l,r,rate).status==='won')n++;}return n;});
  rates.push({rate,reference:replay(l,l.route,rate),joint:indices.length?[n,total]:null,min:windows.length?Math.min(...windows):null});
 }
 let spam=0,skippedEvents=0;
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){
  const r=replay(l,l.route,60,f=>({right:true,jump:f%period<on}));
  if(r.status==='won'){spam++;if(r.events.some(x=>!x))skippedEvents++;}
 }
 // Probe waits in ordinary seconds. A failed perturbed route is a diagnosis, not proof of a softlock.
 const waits=l.route.flatMap((p,i)=>p.for!==undefined&&!p.run&&!p.jump?[i]:[]);
 const waitProbes=[];
 for(const i of waits)for(const d of [-.08,.08,.16]){
  const r=clone(l.route);r[i].for=Math.max(0,r[i].for+d);
  waitProbes.push({index:i,delta:d,status:replay(l,r,60).status});
 }
 rows.push({id:l.id,name:l.name,design:l.hellDesign,rates,jumps:rates[1].reference.jumps,spam,skippedEvents,rush:replay(l,[{run:'right',untilX:999}],120).status,leftInput:l.route.some(r=>r.run==='left'),waitProbes,events:(l.events||[]).map(e=>e.actions.map(a=>a.type).join('+'))});
}
console.log(JSON.stringify(rows,null,2));

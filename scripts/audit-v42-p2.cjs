'use strict';
// P2 review: combine approach position and neutral waiting time, not just jumps.
// node scripts/audit-v42-p2.cjs
const base='../2026-11-20/only-one-door-replica/';
const levels=require(base+'outputs/js/levels.js'),core=require(base+'outputs/js/core.js'),condition=require(base+'tests/route-condition.js'),input=require(base+'tests/route-input.js');
const clone=x=>JSON.parse(JSON.stringify(x));
function replay(l,r,rate,policy){
 const rt=core.createRuntime(l);let phase=0,start=0,keys={};
 for(let f=0;f<12*120;f++){
  if(f%(120/rate)===0){while(phase<r.length&&condition(rt,r[phase],rt.time-start+1e-9)){phase++;start=rt.time;}keys=phase<r.length?input(rt,r[phase],rt.time-start):{};if(policy)keys=policy(f);}
  rt.step(1/120,keys);if(rt.status!=='playing')break;
 }
 return rt;
}
function sweep(l,r,rate,dims){
 let n=0,total=0,failures={},examples=[];
 function visit(i,route){
  if(i===dims.length){total++;const rt=replay(l,route,rate);if(rt.status==='won')n++;else{const cause=rt.deathCause||rt.status;failures[cause]=(failures[cause]||0)+1;if(examples.length<2)examples.push({route:route.map(p=>p.untilX??p.for??'jump'),cause});}return;}
  const [j,key,ds]=dims[i];for(const d of ds){const c=clone(route);c[j][key]+=d;visit(i+1,c);}
 }
 visit(0,r);return {rate,n,total,failures,examples};
}
const ids=['1-1-1','1-1-3','1-2-1','1-3-3','1-4-1'],results=[];
for(const id of ids){
 const l=levels.find(l=>l.id===id),pos=l.route.flatMap((p,i)=>p.untilX!==undefined&&(l.route[i+1]?.jump||l.route[i+1]?.for!==undefined)?[i]:[]),wait=l.route.flatMap((p,i)=>p.for!==undefined&&!p.run&&!p.jump?[i]:[]);
 const dims=[...pos.map(i=>[i,'untilX',[-10,0,10]]),...wait.map(i=>[i,'for',[-.08,0,.08]])],rates=[30,60,120],row={id,dims,results:rates.map(rate=>sweep(l,l.route,rate,dims)),longWait:[],skipWait:[],spam:[]};
 for(const rate of rates)for(const i of wait){
  const route=clone(l.route);route[i].for+=1;const rt=replay(l,route,rate),sk=replay(l,l.route.filter((_,j)=>j!==i),rate);
  row.longWait.push([rate,i,rt.status,rt.deathCause]);row.skipWait.push([rate,i,sk.status,sk.deathCause]);
 }
 for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){const rt=replay(l,l.route,60,f=>({right:true,jump:f%period<on}));if(rt.status==='won')row.spam.push({period,on,events:rt.events.map(e=>e.fired)});}
 // Diagnostic candidate only. Never mutate released levels or replace baseline in this script.
 if(id==='1-2-1'||id==='1-3-3'){
  const r=clone(l.route);r[0].untilX=id==='1-2-1'?247:270;r[2].untilX=id==='1-2-1'?445:540;
  row.candidate={stopX:[r[0].untilX,r[2].untilX],results:rates.map(rate=>sweep(l,r,rate,dims))};
 }
 results.push(row);
}
const l=levels.find(l=>l.id==='1-1-2'),optionalEvents=[];
for(const period of [12,18,24,30,42,48,60,72,90,120])for(const on of [3,6,12,18,24])if(on<period){const rt=replay(l,l.route,60,f=>({right:true,jump:f%period<on}));if(rt.status==='won'&&rt.events.some(e=>!e.fired))optionalEvents.push({period,on,events:rt.events.map(e=>e.fired),conditions:l.events.map(e=>e.when)});}
console.log(JSON.stringify({results,optionalEvents},null,2));

'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const base=path.join(__dirname,'../2026-11-20/only-one-door-replica/outputs/js/');
const core=require(path.join(base,'core.js'));
const condition=require('../2026-11-20/only-one-door-replica/tests/route-condition.js'),input=require('../2026-11-20/only-one-door-replica/tests/route-input.js');
const source=fs.readFileSync(path.join(base,'render.js'),'utf8').split('  // BEGIN STACK OCCLUSION\n')[1].split('  // END STACK OCCLUSION')[0];
const f=Function(source+'\nreturn {pieces:stackVisiblePieces,banks:stackBanks,draw:drawStackPlatform};')();
// Frozen baseline sample: independent of the live Hell room at this ID.
const lv=require('./fixtures/legacy-stack-room.json'),rt=core.createRuntime(lv);
let phase=0,started=0,hidden=0,partial=0,full=0;
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function check(){
 const solids=rt.solidPlatforms(),banks=f.banks(solids);
 for(const s of solids.filter(s=>/^stack-/.test(s.id))){
  const parts=f.pieces(s,banks),area=parts.reduce((a,p)=>a+p.w*p.h,0);
  assert.ok(parts.every(p=>!banks.some(b=>overlap(p,b))));
  assert.ok(parts.every(p=>p.x>=s.x&&p.y>=s.y&&p.x+p.w<=s.x+s.w+1e-8&&p.y+p.h<=s.y+s.h+1e-8));
  let depth=0,rects=[],painted=0;
  const ctx={save(){depth++},restore(){depth--},beginPath(){},rect(x,y,w,h){rects.push({x,y,w,h})},clip(){}};
  f.draw(ctx,s,banks,(c,x,y,w,h)=>{assert.deepEqual([x,y,w,h],[s.x,s.y,s.w,s.h]);painted++;});
  assert.equal(depth,0);assert.equal(painted,parts.length?1:0);assert.deepEqual(rects,parts);
  if(!area)hidden++;else if(area<s.w*s.h-.0001)partial++;else full++;
 }
}
check();
for(let i=0;i<(lv.routeTimeout||24)*120;i++){
 while(phase<lv.route.length&&condition(rt,lv.route[phase],rt.time-started+1e-9)){phase++;started=rt.time;}
 rt.step(1/120,phase<lv.route.length?input(rt,lv.route[phase],rt.time-started):{});check();
 if(rt.status!=='playing')break;
}
assert.equal(rt.status,'won');assert.ok(hidden&&partial&&full);
console.log('Legacy stack fixture route won in '+rt.time.toFixed(3)+'s; covered/partial/exposed: '+[hidden,partial,full].join('/'));

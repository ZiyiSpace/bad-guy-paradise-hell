const assert=require('node:assert/strict');
const {Runtime}=require('../outputs/js/core');
const levels=require('../outputs/js/levels');
const inputFor=require('./route-input'),done=require('./route-condition');
const checks=[],results=[];
const level=s=>levels.find(l=>l.id==='2-1-'+s);
function run(s,route=level(s).route,observe){
 const r=new Runtime(level(s));let phase=0,e=0;
 while(r.status==='playing'&&r.time<40){
  const p=route[phase]||{};r.step(1/120,inputFor(r,p,e));e+=1/120;
  if(observe)observe(r,phase);
  if(done(r,p,e)){phase++;e=0;}
 }
 return r;
}
function check(name,f){f();checks.push(name);}
check('Current main routes enter all five doors; first stage remains an unverified playable draft',()=>{
 for(let s=1;s<=5;s++){
  const r=run(s);assert.equal(r.status,'won','stage '+s);
  results.push({id:r.level.id,time:r.time,status:r.status});
 }
 assert.ok(level(1).reconstructionPending);
 assert.equal(level(1).reference.mechanicVerified,false);
});
check('Input starts the bounce cycle once, and releasing input keeps it running',()=>{
 const r=new Runtime(level(3)),initial=r.saws.map(s=>s.y);
 for(let i=0;i<60;i++)r.step(1/120,{});
 assert.deepEqual(r.saws.map(s=>s.y),initial);
 r.step(1/120,{right:true});const after=r.saws[0].y;
 for(let i=0;i<12;i++)r.step(1/120,{});
 assert.notEqual(r.saws[0].y,after);
});
check('Giant circle has constant 450 radius, and direct running dies under it',()=>{
 const r=run(2,[{run:'right',untilX:999}]);
 assert.equal(r.deathCause,'saw');
 assert.equal(r.saws[0].r,450);
 const samples=[];
 run(2,undefined,r=>{if(r.saws[0].alive)samples.push(r.saws[0].y);});
 assert.ok(Math.max(...samples)>-60&&Math.min(...samples)<-230);
});
check('Seven-circle walking into a low phase is lethal; the main route opens exactly one late gap',()=>{
 const lowPhase=[{run:'right',for:.01},{for:2.65},{run:'right',untilX:999}];
 assert.equal(run(3,lowPhase).deathCause,'saw');
 const r=run(3);assert.equal(r.saws.length,7);assert.equal(r.pits.length,1);
 assert.equal(r.pits[0].left,642);assert.equal(r.pits[0].right,678);
 assert.equal(new Runtime(level(3)).pits[0].enabled,false);
});
check('Tiny spikes are lethal, three circles move, and the return route catches an airborne door',()=>{
 assert.equal(run(4,[{run:'right',untilX:999}]).deathCause,'spike');
 const r=run(4);assert.equal(r.player.onGround,false);assert.ok(r.door.y<330);
 assert.equal(r.saws.length,3);
 assert.ok(r.saws.every((s,i)=>Math.abs(s.x-level(4).saws[i].x)>30));
});
check('Missing the first support by continuously running lands on the bottom spikes',()=>{
 const r=run(5,[{run:'right',untilX:210},{run:'right',jump:true,untilX:999}]);
 assert.equal(r.deathCause,'spike');
});
check('Five seconds on the first circle follows multiple complete cycles without losing contact',()=>{
 const r=new Runtime(level(5));let phase=0,e=0;
 while(phase<3&&r.status==='playing'&&r.time<5){
  const p=level(5).route[phase];r.step(1/120,inputFor(r,p,e));e+=1/120;
  if(done(r,p,e)){phase++;e=0;}
 }
 assert.equal(r.player.groundId,'support-0');
 let min=Infinity,max=-Infinity;
 for(let i=0;i<600;i++){
  r.step(1/120,{});
  assert.equal(r.status,'playing');assert.equal(r.player.groundId,'support-0');
  assert.ok(Math.abs(r.player.y+r.player.h-r.saws[0].y+r.saws[0].r)<.01);
  min=Math.min(min,r.player.y);max=Math.max(max,r.player.y);
 }
 assert.ok(max-min>300);
 const rising=r.saws[0].y;
 while(r.saws[0].dy<=0)r.step(1/120,{});
 r.step(1/120,{jump:true});
 assert.equal(r.player.groundId,'support-0');assert.equal(r.player.vy,0);
 assert.notEqual(r.saws[0].y,rising);
});
check('Main fifth route lands on and jumps from each of five distinct supports',()=>{
 const contacts=new Set(),departures=new Set();let last=null;
 run(5,undefined,r=>{
  const id=r.player.groundId;
  if(id?.startsWith('support-'))contacts.add(id);
  if(last&&id!==last&&r.player.vy<0)departures.add(last);
  last=id?.startsWith('support-')?id:null;
 });
 assert.equal(contacts.size,5);assert.equal(departures.size,5);
});
check('Reset restores giant visibility, late floor cut and moving support starting phases',()=>{
 for(let s=2;s<=5;s++){
  const r=run(s);r.reset();const fresh=new Runtime(level(s));
  assert.equal(r.status,'playing');
  assert.deepEqual(r.saws,fresh.saws);assert.deepEqual(r.pits,fresh.pits);
  assert.deepEqual(r.door,fresh.door);
 }
});
console.log(JSON.stringify({checks,count:checks.length,results,ready_for_1_to_1:false,
 first_stage_fidelity_pending:true},null,2));

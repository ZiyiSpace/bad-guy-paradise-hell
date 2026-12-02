const assert=require('node:assert/strict');
const path=require('node:path');
const js=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../outputs/js');
const levels=require(path.join(js,'levels.js')),core=require(path.join(js,'core.js'));
const level=levels.find(l=>l.id==='2-14-final');
const flight=level.events.find(e=>e.actions.some(a=>a.type==='jetpack'));
const fixture={...level,width:10000,height:2000,
  spawn:{x:4909.5,y:330},events:[flight],sensors:[],saws:[],
  spikes:[],pits:[],pickups:[],door:{x:9999,y:0},
  platforms:level.platforms.filter(p=>p.id.startsWith('flight-tunnel')||p.id==='face-roof')};
const dt=1/120,r=core.createRuntime(fixture);
// Source first entry starts standing at observed4915.5 and shows flight
// particles by4926; keep the ordinary crossing and production stem action.
for(let i=0;i<9;i++)r.step(dt,{right:true,jump:true});
assert(r.jetpack,'Source visible flight before4926 must not wait for4962');
assert(r.player.x+r.player.w/2<4930,'Flight starts inside the exit corridor');
assert(r.findById('flight-tunnel-stem').alive,'Activation closes its return stem');
const brake=core.createRuntime({...fixture,platforms:[],spawn:{x:4909.5,y:200}});
for(let i=0;i<120&&!brake.jetpack;i++)brake.step(dt,{right:true});
Object.assign(brake.player,{x:5133.5,y:200,vx:135,vy:0,onGround:false,groundId:null});
const from=brake.player.x;
for(let i=0;i<72;i++)brake.step(dt,{});
assert(brake.player.x-from>=39&&brake.player.x-from<=42,
  `Independent native release drifts about40px; current ${brake.player.x-from}`);
assert.equal(brake.player.vx,0,'Native horizontal motion stops after about0.6s');
brake.reset();
assert.equal(brake.physics.airFriction,10800,'Retry restores ordinary horizontal motion');
console.log(JSON.stringify({sourceEarlyFlight:true,ordinaryCrossing:true,
  sourceBrakingDistance:true,retryReset:true,sourceExactBoundaryVerified:false}));

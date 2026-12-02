const assert=require('node:assert/strict');
const path=require('node:path');
const js=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../outputs/js');
const levels=require(path.join(js,'levels.js')),core=require(path.join(js,'core.js'));
const level=levels.find(l=>l.id==='2-14-final');
const flight=level.events.find(e=>e.actions.some(a=>a.type==='jetpack'));
const fixture={...level,width:10000,height:2000,
  spawn:{x:flight.when.x-24,y:210},events:[flight],platforms:[],sensors:[],saws:[],
  spikes:[],pits:[],pickups:[],door:{x:9999,y:0}};
const dt=1/120,r=core.createRuntime(fixture);
for(let i=0;i<120&&!r.jetpack;i++)r.step(dt,{right:true});
assert(r.jetpack,'Ordinary crossing enters production flight mode');
// Shared source first visible frame in the second independent native arc.
// Physical foot268 corresponds to observed bottom267, starting at -225.
Object.assign(r.player,{x:5062.5,y:238,vx:0,vy:-225,onGround:false,groundId:null});
const start=r.time;
while(r.time-start<.5-dt/2)r.step(dt,{});
const foot=r.player.y+r.player.h;
assert(foot>=292&&foot<=302,
  `Native release arc falls to about297; current foot ${foot}`);
assert.equal(r.player.vy,225,'Released flight reaches its observed downward limit');
const fallingFoot=foot;
for(let i=0;i<30;i++)r.step(dt,{jump:true});
assert(Math.abs(r.player.vy)<1e-6,'Held thrust reverses225 over0.25s');
assert(r.player.y+r.player.h>fallingFoot+26&&r.player.y+r.player.h<fallingFoot+29,
  'Reversal retains the measured stopping distance');
for(let i=0;i<60;i++)r.step(dt,{jump:true});
assert.equal(r.player.vy,-225,'Held flight preserves the observed upward limit');
r.reset();
assert.equal(r.jetpack,false,'Retry leaves flight mode');
assert.equal(r.physics.gravity,1800,'Retry restores ordinary gravity');
assert.equal(r.physics.jetpackThrust,undefined,'Retry clears the flight thrust override');
const legacy=core.createRuntime({...fixture,jetpack:true,events:[],
  physics:{...level.physics,gravity:900,maxRise:225,maxFall:225}});
legacy.player.vy=0;
for(let i=0;i<12;i++)legacy.step(dt,{jump:true});
assert.equal(legacy.player.vy,-90,'Other jetpack levels retain gravity-based thrust');
console.log(JSON.stringify({ordinaryFlightActivation:true,sourceReleaseArc:true,
  reversalStoppingDistance:true,velocityLimits:true,retryReset:true,
  legacyJetpackPreserved:true,sourceInputAndSpriteEquivalent:false}));

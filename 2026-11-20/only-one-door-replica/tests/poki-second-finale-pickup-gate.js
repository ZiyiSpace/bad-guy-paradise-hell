const assert=require('node:assert/strict');
const path=require('node:path');
const js=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../outputs/js');
const levels=require(path.join(js,'levels.js')),core=require(path.join(js,'core.js'));
const level=levels.find(l=>l.id==='2-14-final');
const completion=level.events.filter(e=>e.when.pickupsCollected);
const fixture={...level,spawn:{x:5652,y:324},jetpack:true,
  physics:{...level.physics,gravity:1},
  events:completion,sensors:[],saws:[],spikes:[],pits:[],
  platforms:level.platforms.filter(p=>p.id.startsWith('exit-')),
  door:{...level.door,hidden:true}};
const r=core.createRuntime(fixture),dt=1/120;
for(let n=0;n<60;n++)r.step(dt,{right:true});
assert(r.player.x+r.player.w<=5682.01,
  'Uncollected ordinary dots leave the visible entry column solid');
assert.equal(r.findById('exit-arch-top').y,252,
  'Source portal top spans252..288, leaving the observed72px entrance');
const last=r.pickups.find(p=>!p.trap);
r.pickups.forEach(p=>{if(!p.trap&&p!==last)p.used=true;});
for(let n=0;n<4;n++)r.step(dt,{});
assert(r.findById('exit-pickup-gate').solid,
  'A single remaining ordinary dot still blocks entry');
Object.assign(r.player,{x:last.x,y:last.y-8,vx:0,vy:0});
for(let n=0;n<4;n++)r.step(dt,{});
assert(last.used,'Ordinary body contact collects the last dot');
assert(r.pickups.some(p=>p.trap&&!p.used),'The trap remains uncollected');
assert(!r.findById('exit-pickup-gate').solid,
  'Collecting the last ordinary dot removes the entry column');
Object.assign(r.player,{x:5652,y:324,vx:0,vy:0});
for(let n=0;n<60;n++)r.step(dt,{right:true});
assert(r.player.x>5682,'The opened72px passage admits the actor');
assert(!r.solidPlatforms().some(p=>
  5808>p.x&&5808<p.x+p.w&&342>p.y&&342<p.y+p.h),
  'The observed far-right gap has no invented inner side wall');
r.reset();
assert(r.findById('exit-pickup-gate').solid,'Retry restores the entry column');
assert(r.pickups.every(p=>!p.used),'Retry restores all dots');
console.log(JSON.stringify({blockedBeforeCollection:true,lastOrdinaryOpensGate:true,
  trapExcluded:true,actualPassageCollision:true,retryRestoresGate:true,
  sourcePhysicsEquivalent:false}));

const assert=require('node:assert/strict');
const path=require('node:path');
const js=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../outputs/js');
const levels=require(path.join(js,'levels.js')),core=require(path.join(js,'core.js'));
const level=levels.find(l=>l.id==='2-14-final');
const bridge=level.events.find(e=>e.actions?.some(a=>a.type==='platformResize'&&a.ids?.includes('moving-island')));
const early=level.events.find(e=>e.when.x===4458&&e.actions.some(a=>a.ids?.includes('bridge-tail')));
if(early)assert.equal(early.when.afterEvent,level.events.indexOf(bridge),
  'The production fast tail trigger waits for the real bridge sequence');
const events=[bridge,...(early?[{...early,when:{...early.when,afterEvent:0}}]:[])];
const fixture={...level,width:10000,events,sensors:[],saws:[],spikes:[],pits:[],pickups:[],
  platforms:level.platforms.filter(p=>p.id==='low-gravity-floor'||p.id==='moving-island'||
    p.id==='long-moving-bridge'||p.id==='bridge-tail'||p.id.startsWith('bridge-cell-')||
    p.id==='flight-tunnel-floor'),
  spawn:{x:3704,y:366},door:{x:9999,y:0}};
const dt=1/120,r=core.createRuntime(fixture);
while(r.player.x+r.player.w/2<4462&&r.status==='playing'&&r.time<6)r.step(dt,{right:true});
assert.equal(r.status,'playing','Ordinary Right reaches the fast native tail boundary');
assert(r.events[0].fired);
assert(r.time-r.events[0].firedAt<4.4,'Fast crossing reaches the tail before7s');
assert(r.findById('bridge-tail').x>4458,'The native tail already moves at the fast crossing boundary');
assert(r.events[1]?.fired,'The positional trigger supplements the timer');
const earlyTime=r.events[1].firedAt;
for(let i=0;i<44;i++)r.step(dt,{});
assert(!r.findById('bridge-tail').alive,'The early departing tail disappears');
assert(r.time-earlyTime>.35);
r.reset();
while(!r.events[0].fired)r.step(dt,{right:true});
r.player.x=4404-r.player.w/2;r.player.y=366;r.player.vx=0;
const started=r.events[0].firedAt;
while(r.time<started+6.95)r.step(dt,{});
assert.equal(r.findById('bridge-tail').x,4458,'Stationary source take preserves the7s timer');
while(r.time<started+7.2)r.step(dt,{});
assert(r.findById('bridge-tail').x>4538);
assert.equal(r.events[1].fired,false);
r.player.x=4462-r.player.w/2;
r.step(dt,{});
assert.equal(r.events[1].fired,false,'A later crossing cannot restart a moving tail');
r.reset();
assert.equal(r.findById('bridge-tail').x,4458);
assert(r.findById('bridge-tail').alive);
assert(r.events.every(e=>!e.fired));
console.log(JSON.stringify({ordinaryFastCrossing:true,earlyDeparture:true,
  stationaryTimerPreserved:true,lateCrossingDoesNotRestart:true,retryReset:true,
  sourceCollisionEquivalent:false}));

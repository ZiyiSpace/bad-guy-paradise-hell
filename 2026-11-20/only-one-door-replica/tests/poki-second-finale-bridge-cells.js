const assert=require('node:assert/strict');
const path=require('node:path');
const js=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../outputs/js');
const levels=require(path.join(js,'levels.js'));
const core=require(path.join(js,'core.js'));
const level=levels.find(l=>l.id==='2-14-final');
const first='moving-island',last='long-moving-bridge';
const ids=Array.from({length:7},(_,i)=>i===0?first:i===6?last:'bridge-cell-'+i);
const sourcePlatforms=level.platforms.filter(p=>ids.includes(p.id)||[
  'bridge-tail','low-gravity-floor','flight-tunnel-floor'
].includes(p.id));
const fixture={...level,width:10000,platforms:sourcePlatforms,
  events:level.events.filter(e=>e.actions?.some(a=>a.type==='platformResize'&&a.ids?.includes(first))||
    e.when.x===3894||e.when.entityAt?.id===last),
  spawn:{x:3704,y:366},sensors:[],saws:[],spikes:[],pits:[],pickups:[],
  door:{x:9999,y:0}};
const r=core.createRuntime(fixture),dt=1/120;
assert.equal(r.findById(first).w,108,'The first source cell starts at108, before shrinking');
for(let i=0;i<12;i++)r.step(dt,{});
assert.equal(r.findById(first).x,3702);
assert.equal(r.findById(first).w,108,'Cells stay still before the start position');
while(r.player.x+r.player.w/2<3721)r.step(dt,{right:true});
r.step(dt,{});
const start=r.events[0].firedAt;
assert(Number.isFinite(start),'Two source takes observe onset near3719.4; crossing3721 must start the bridge');
// Isolate the source-observed stopping phase on the final cell. Full route and
// native input are separate checks; this does not certify the source trigger.
r.player.x=4392-r.player.w/2;r.player.y=366;r.player.vx=0;
function at(t){
  while(r.time<start+t-dt/2)r.step(dt,{});
  assert.equal(r.status,'playing','The final cell remains a usable support');
}
at(.3);
assert(r.findById(first).w>83&&r.findById(first).w<89);
assert.equal(r.findById('bridge-cell-1').w,108);
assert(Math.abs(r.findById(first).x+r.findById(first).w/2-3756)<1e-8);
at(1.25);
assert(r.findById(first).w<20);
assert(r.findById('bridge-cell-1').w<92);
at(1.55);
assert.equal(r.findById(first).alive,false,'Fully shrunken cells cannot remain invisible supports');
at(6.1);
assert(ids.slice(0,5).every(id=>!r.findById(id).alive));
assert(r.findById(last).w<108&&r.findById(last).w>100);
at(7.2);
assert(r.findById('bridge-tail').x>4538&&r.findById('bridge-tail').x<4556);
at(7.7);
assert.equal(r.findById('bridge-tail').alive,false);
assert.equal(r.findById(last).w,52);
assert.equal(r.player.groundId,last);
at(8.4);
assert(r.findById(last).w>112&&r.findById(last).w<128);
at(10.2);
assert.equal(r.findById(last).w,396);
assert(Math.abs(r.findById(last).x-4206)<1e-8);
assert(Math.abs(r.findById(last).x+r.findById(last).w-4602)<1e-8);
r.reset();
assert(ids.every(id=>r.findById(id).alive&&r.findById(id).w===108));
assert.equal(r.findById('bridge-tail').x,4458);
assert(r.findById('bridge-tail').alive);
console.log(JSON.stringify({sevenFixedCells:true,ordinaryStart:true,
  stoppedActorSequenceContinues:true,finalSupport:52,finalWidth:396,
  finalEdges:[4206,4602],retryRestoresCells:true,sourceEquivalenceVerified:false}));

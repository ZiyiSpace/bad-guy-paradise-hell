const assert=require('node:assert/strict');
const path=require('node:path');
const js=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../outputs/js');
const core=require(path.join(js,'core.js'));
const level=require(path.join(js,'levels.js')).find(l=>l.id==='2-14-final');
const cells=new Set(['moving-island','long-moving-bridge',
  ...Array.from({length:5},(_,i)=>'bridge-cell-'+(i+1))]);
const bridge=level.events.find(e=>e.actions?.some(a=>
  a.type==='platformResize'&&a.ids?.includes('moving-island')));
const fixture={...level,width:10000,
  platforms:level.platforms.filter(p=>cells.has(p.id)||[
    'bridge-tail','low-gravity-floor','flight-tunnel-floor'].includes(p.id)),
  sensors:[],saws:[],spikes:[],pickups:[],pits:[],
  // Normalize the observed3720 onset in the frozen baseline as well, so this
  // regression isolates contact behavior rather than its later old trigger.
  events:[{...bridge,when:{x:3720}}],spawn:{x:3676,y:366},door:{x:9999,y:0}};
const r=core.createRuntime(fixture),dt=1/120;
let released=false,maxFoot=396;
for(let i=0;i<1800&&r.status==='playing';i++){
  if(r.player.x+r.player.w/2>=4394)released=true;
  r.step(dt,{right:!released});
  maxFoot=Math.max(maxFoot,r.player.y+r.player.h);
}
assert(released,'Native source crosses the first shrinking gap with Right and no jump');
assert.equal(r.status,'playing');
assert(maxFoot<=397.5,'The reconstructed crossing cannot fall below the visible top support');
assert.equal(r.player.groundId,'long-moving-bridge');
const below=core.createRuntime({...fixture,height:1000,spawn:{x:3858,y:444}});
below.player.coyote=.1;
let minHead=444;
for(let i=0;i<36;i++){
  below.step(dt,{jump:i<24});
  minHead=Math.min(minHead,below.player.y);
}
assert(minHead>=432,'Small top steps must retain the solid bridge underside');
const side=core.createRuntime({...fixture,height:1000,events:[],
  platforms:fixture.platforms.filter(p=>p.id==='bridge-cell-1'),spawn:{x:3790,y:414}});
for(let i=0;i<12;i++)side.step(dt,{right:true});
assert(side.player.x+side.player.w<=3810+1,
  'A deeper side contact must not become a pass-through bridge');
console.log(JSON.stringify({ordinaryRightCrossing:true,maxFoot,
  lastSupport:r.player.groundId,solidUnderside:minHead,deeperSideBlocked:true,
  nativeSource:'r41 continuous three-roof/bridge take, stationary4403.5 foot395',
  sourceCollisionInternalsVerified:false}));

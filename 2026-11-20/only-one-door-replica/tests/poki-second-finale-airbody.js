const assert=require('node:assert/strict');
const path=require('node:path');
const js=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../outputs/js');
const levels=require(path.join(js,'levels.js')),core=require(path.join(js,'core.js'));
const level=levels.find(l=>l.id==='2-14-final'),dt=1/120;
const corridor={...level,spawn:{x:3600,y:366},sensors:[],events:[],
  platforms:level.platforms.filter(p=>['third-tunnel-roof','low-gravity-floor'].includes(p.id)),
  pits:[],saws:[],spikes:[],pickups:[],door:{x:9999,y:0},
  physics:{...level.physics,jumpSpeed:392.5,gravity:1800,maxRise:400,maxFall:450}};
const r=core.createRuntime(corridor);
for(let i=0;i<3;i++)r.step(dt,{});
assert(r.player.onGround);
let minHead=Infinity,minFoot=Infinity;
for(let i=0;i<70;i++){
  r.step(dt,{jump:i<55});
  if(!r.player.onGround){
    minHead=Math.min(minHead,r.player.y);
    minFoot=Math.min(minFoot,r.player.y+r.player.h);
  }
}
// The native r38 arc has a 24px airborne silhouette and its head reaches
// about330, clearing the324 underside. The frozen30px body fails this band.
assert(minHead>=330&&minHead<332,`Source tunnel head330, current ${minHead}`);
assert(minFoot>=354&&minFoot<356);
assert.equal(r.player.y+r.player.h,396);
assert.equal(r.player.h,30);
assert(r.player.onGround);

// A genuine underside contact preserves the24px body until the subsequent
// landing; it must not expand into the roof while still airborne.
const roof=core.createRuntime({...corridor,spawn:{x:3000,y:366},
  platforms:level.platforms.filter(p=>['low-gravity-roof','low-gravity-floor'].includes(p.id)),
  physics:{...corridor.physics,jumpSpeed:480,gravity:240,maxRise:480}});
for(let i=0;i<3;i++)roof.step(dt,{});
let contacted=false;
for(let i=0;i<360;i++){
  roof.step(dt,{jump:true});
  if(!roof.player.onGround&&Math.abs(roof.player.y-72)<1e-8){
    assert.equal(roof.player.y+roof.player.h,96);
    contacted=true;
  }
}
assert(contacted,'The observed high jump must reach the72px underside');
assert(roof.player.onGround);
assert.equal(roof.player.h,30);
assert.equal(roof.player.y+roof.player.h,396);

// Jetpack conversion restores the measured normal body without shifting feet.
const flying=core.createRuntime({...corridor,platforms:[],spawn:{x:4900,y:200}});
flying.step(dt,{});
const foot=flying.player.y+flying.player.h;
flying.runAction({type:'jetpack'});
flying.step(dt,{});
assert.equal(flying.player.h,30);
assert(Math.abs(flying.player.y+flying.player.h-foot)<1);
flying.reset();
assert.equal(flying.jetpack,false);
assert.equal(flying.player.h,30);
console.log(JSON.stringify({sourceTunnelMinimumHead:minHead,sourceTunnelMinimumFoot:minFoot,
  undersideFoot96:contacted,landingFeet396:true,jetpackBody30:true,retryReset:true,
  exactSourcePhysicsVerified:false}));

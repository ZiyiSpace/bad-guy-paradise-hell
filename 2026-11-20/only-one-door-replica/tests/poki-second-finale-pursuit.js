const assert=require('node:assert/strict');
const path=require('node:path');
const js=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../outputs/js');
const core=require(path.join(js,'core.js'));
const level=require(path.join(js,'levels.js')).find(l=>l.id==='2-14-final');
const r=core.createRuntime(level),dt=1/120;
const advance=n=>{for(let i=0;i<n;i++)r.step(dt,{});};
const sensor=r.findById('low-gravity-switch');
const hazard=r.findById('rotating-hazard');
r.player.x=sensor.x+sensor.w/2-r.player.w/2;
r.player.y=sensor.y+sensor.h+2;
r.player.vy=-200;r.player.onGround=false;r.player.groundId=null;
advance(10);
assert(sensor.fired);
assert.equal(hazard.alive,false,'Delayed emergence must remain delayed');
advance(60);
assert(hazard.alive);
r.player.x=3370;r.player.y=366;r.player.vx=0;r.player.vy=0;
const rightStart={x:hazard.x,y:hazard.y};
advance(60);
assert(hazard.x>rightStart.x+25,
  'The source hazard pursues an actor moving right instead of replaying leftward video motion');
assert(Math.abs(Math.hypot(hazard.x-rightStart.x,hazard.y-rightStart.y)-44)<.4);
r.player.x=2770;r.player.y=366;r.player.vx=0;r.player.vy=0;
const leftStart=hazard.x;
advance(30);
assert(hazard.x<leftStart,'Changing actor side reverses the pursuit');
r.player.x=3130;r.player.y=366;r.player.vx=0;r.player.vy=0;
advance(1);
const expected=Math.atan2(r.player.y+r.player.h/2-hazard.y,
  r.player.x+r.player.w/2-hazard.x)+1.62;
assert(Math.abs(hazard.spin-expected)<.03,'Contour heading follows the actor');
r.findById('third-tunnel-entry-blocker').y=252;
r.player.x=3650;r.player.y=366;r.player.vx=0;r.player.vy=0;
advance(2400);
assert.equal(r.findById('third-tunnel-stem').alive,true);
assert(hazard.x>3400&&hazard.x<=3504+.01,
  'The late return stem physically stops pursuit into the flight section');
assert.equal(r.status,'playing','An actor behind the solid stem remains alive');
r.reset();
assert.equal(r.findById('rotating-hazard').alive,false);
assert.equal(r.findById('low-gravity-switch').fired,false);
console.log(JSON.stringify({rightPursuit:true,leftReversal:true,
  constantTotalSpeed:true,actorHeading:true,delayedEmergence:true,
  retryRestoresDormancy:true,solidStemBlocksPursuit:true,originalFullEquivalenceVerified:false}));

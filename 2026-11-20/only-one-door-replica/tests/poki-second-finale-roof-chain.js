const assert=require('node:assert/strict');
const path=require('node:path');
const js=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../outputs/js');
const levels=require(path.join(js,'levels.js')),core=require(path.join(js,'core.js'));
const level=levels.find(l=>l.id==='2-14-final');
const r=core.createRuntime(level),dt=1/120;
const advance=(count,input={})=>{for(let i=0;i<count;i++)r.step(dt,input);};

// Source fails passage through the third entrance when the roof chain is
// missed. This ordinary collision check also fails the frozen previous build.
r.player.x=3370;r.player.y=366;
advance(60,{right:true});
assert.equal(r.player.x,3402,'The third entrance must block an incomplete roof chain');
r.reset();
const press=id=>{
  const s=r.findById(id);
  assert(s,'Missing source ceiling button '+id);
  r.player.x=s.x+s.w/2-r.player.w/2;
  r.player.y=s.y+s.h+2;r.player.vy=-200;r.player.vx=0;
  r.player.onGround=false;r.player.groundId=null;
  advance(10);
  return s;
};
assert.equal(press('low-gravity-exit-switch').fired,false,
  'The final roof button cannot be used before it appears');
assert.equal(press('low-gravity-return-switch').fired,false,
  'The return button cannot be used before the first roof contact');
assert(press('low-gravity-switch').fired);
assert.equal(r.findById('low-gravity-return-switch').hidden,false);
assert.equal(r.findById('low-gravity-exit-switch').hidden,true);
assert(r.spikes.every(s=>s.rise===0),'Forward approach alone must not reveal teeth');
assert(press('low-gravity-return-switch').fired);
assert.equal(r.findById('low-gravity-exit-switch').hidden,false);
advance(30);
assert(r.spikes.every(s=>s.rise===1));
assert(press('low-gravity-exit-switch').fired);
const blocker=r.findById('third-tunnel-entry-blocker');
assert(blocker.y<324&&blocker.y>252,'The third blocker retracts continuously');
advance(30);
assert.equal(blocker.y,252);
assert.equal(r.status,'playing','The36px central ceiling gap permits roof contact');
r.player.x=3370;r.player.y=366;r.player.vx=0;r.player.vy=0;
advance(60,{right:true});
assert(r.player.x>3440,'Completed roof chain opens ordinary passage');
r.reset();
assert.equal(r.findById('third-tunnel-entry-blocker').y,324);
assert(r.spikes.every(s=>s.rise===0));
assert.equal(r.findById('low-gravity-return-switch').hidden,true);
assert.equal(r.findById('low-gravity-exit-switch').hidden,true);
console.log(JSON.stringify({
  incompleteEntranceBlocked:true,progressiveRoofButtons:true,
  returnRequiredForTeeth:true,centralCeilingGap:true,continuousEntranceRetraction:true,
  completeEntranceOpen:true,retryRestoresChain:true,originalEquivalenceVerified:false
}));

const assert=require('node:assert/strict');
const path=require('node:path');
const js=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../outputs/js');
const levels=require(path.join(js,'levels.js')),core=require(path.join(js,'core.js'));
const ending=levels.find(l=>l.id==='2-14-final').postFinale;
const r=core.createRuntime(ending),dt=1/120;
const advance=(seconds,input={})=>{
  for(let n=0;n<Math.round(seconds/dt);n++)r.step(dt,input);
};
advance(20);
assert.equal(r.status,'playing','The source waits indefinitely without movement');
assert(r.door.hidden,'Time alone does not reveal Part 3');
const x=r.player.x;
advance(.6,{jump:true});
assert.equal(r.status,'playing');
assert.equal(r.player.x,x,'A jump alone does not trigger the map');
assert(r.door.hidden);
advance(.3);
for(let n=0;n<4800&&r.door.hidden;n++)r.step(dt,{right:true});
assert(!r.door.hidden,'Walking right reveals the return door');
assert(r.player.x+r.player.w/2>=779&&r.player.x+r.player.w/2<=781,
  'The door first appears at the measured source position');
assert.equal(r.status,'playing','Revealing the return door does not finish the scene');
assert(ending.referenceDoorPixels?.length,'The source Part 3 doorway is visible');
const returnStart=r.player.x;
advance(1,{left:true});
assert(returnStart-r.player.x>=177&&returnStart-r.player.x<=182,
  'Returning left restores the measured ordinary speed');
for(let n=0;n<1200&&r.status==='playing';n++)r.step(dt,{left:true});
assert.equal(r.status,'won','Returning to the visible Part 3 door completes the scene');
assert(r.player.x>200&&r.player.x<250,'Map completion happens at the left doorway');
r.reset();
assert(r.door.hidden,'Retry hides the return door');
assert.equal(r.status,'playing');
const farRight=core.createRuntime({...ending,spawn:{x:804,y:330}});
for(let n=0;n<480;n++)farRight.step(dt,{});
const farStart=farRight.player.x;
for(let n=0;n<120;n++)farRight.step(dt,{right:true});
assert(farRight.player.x-farStart>=11&&farRight.player.x-farStart<=12,
  'The source keeps walking slowly at the far right instead of stopping');
console.log(JSON.stringify({idleDoesNotFinish:true,timeDoesNotRevealDoor:true,
  jumpDoesNotFinish:true,rightRevealThenLeftReturn:true,returnSpeed:true,
  retryHidesDoor:true,farRightMinimumSpeed:true,fullSourceEquivalenceVerified:false}));

const fs=await import('node:fs/promises'),p=(await taskSpace(13)).page('p2');
const out='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/tests/poki-twelfth-fifth/evidence/';
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>__OOD__?.levels.find(l=>l.id==='2-12-5')
  ?.reference.reconstructionRevision==='twelfth-fifth-20261126-r1',undefined,{timeout:10000});
await p.click('loc=css:canvas',{label:'focus local tower room'});
for(const key of ['ArrowLeft','ArrowRight','ArrowUp'])await p.keyboard.up(key);
await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
    document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-12-5'));
  window.fifthNativeKeys=[];
  for(const type of ['keydown','keyup'])document.addEventListener(type,e=>{
    fifthNativeKeys.push({type,code:e.code,trusted:e.isTrusted});
  });
});
const sample=()=>p.evaluate(()=>{
  const r=__OOD__.runtime;
  return{time:r.time,status:r.status,player:{...r.player},cameraOffsetY:r.cameraOffsetY,
    projectiles:r.projectiles,events:r.events.map(e=>e.fired),
    sensors:r.sensors.map(s=>({id:s.id,fired:s.fired})),
    keyEvents:structuredClone(fifthNativeKeys)};
});
const raf=n=>p.evaluate(n=>new Promise(resolve=>{
  let count=0;function tick(){if(++count>=n)resolve();else requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}),n);
const before=await sample();await raf(15);const idle=await sample();
await p.keyboard.down('ArrowUp');await raf(30);const thrust=await sample();
await p.keyboard.down('ArrowRight');await raf(25);await p.keyboard.up('ArrowRight');
const moved=await sample();await p.keyboard.up('ArrowUp');await raf(40);
const released=await sample();await p.keyboard.press('r');const reset=await sample();
await fs.writeFile(out+'native-twelfth-fifth.json',JSON.stringify({
  method:'Native ArrowUp/ArrowRight/release/R on current browser animation.',
  before,idle,thrust,moved,released,reset,ready_for_1_to_1:false},null,2));
await p.screenshot({path:out+'native-twelfth-fifth-reset.png'});
if(idle.player.y!==402||thrust.player.y>=402||moved.player.x<=thrust.player.x||
  released.player.vy<=0||reset.player.x!==42||reset.player.y!==402||
  reset.cameraOffsetY||reset.projectiles.length||reset.events.some(Boolean)||
  reset.sensors.some(s=>s.fired)||!thrust.keyEvents.some(e=>e.code==='ArrowUp'&&e.trusted))
  throw Error('Native flight, direction, release or reset failed');
console.log({passed:true,thrust:thrust.player.y,direction:moved.player.x,
  releasedVy:released.player.vy,reset:true,trustedKeys:true});

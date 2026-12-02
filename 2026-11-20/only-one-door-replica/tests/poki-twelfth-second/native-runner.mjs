const fs=await import('node:fs/promises'),p=(await taskSpace(11)).page('p2');
await p.cdp('Page.bringToFront');
for(const k of ['ArrowLeft','ArrowRight','ArrowUp'])await p.keyboard.up(k);
await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
    document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-12-2'));
});
const sample=()=>p.evaluate(()=>{
  const r=__OOD__.runtime;
  return{time:r.time,status:r.status,player:{...r.player},
    platforms:r.platforms.map(s=>({id:s.id,solid:s.solid,h:s.h})),
    buttons:r.sensors.map(s=>({id:s.id,x:s.x,y:s.y,fired:s.fired,hidden:s.hidden})),
    events:r.events.map(e=>e.fired)};
});
const raf=n=>p.evaluate(n=>new Promise(resolve=>{
  let count=0;function tick(){if(++count>=n)resolve();else requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}),n);
const before=await sample();
await raf(15);const idle=await sample();
await p.keyboard.down('ArrowRight');await raf(5);await p.keyboard.up('ArrowRight');
const moved=await sample();
await p.keyboard.down('ArrowUp');await raf(25);const early=await sample();
await raf(25);const held=await sample();
await p.keyboard.up('ArrowUp');await raf(30);const released=await sample();
await p.keyboard.press('r');const reset=await sample();
await fs.writeFile('/tmp/eleventh-local-raw/native-twelfth-second.json',
  JSON.stringify({before,idle,moved,early,held,released,reset,ready_for_1_to_1:false,
    method:'Native direction, sustained ArrowUp, release, R; live browser animation.'},null,2));
await p.screenshot({path:'/tmp/eleventh-local-raw/native-twelfth-second-reset.png'});
const platform=(s,id)=>s.platforms.find(p=>p.id===id);
if(!platform(idle,'spawn-island').solid||platform(idle,'column').h!==108||
    moved.player.x<=before.player.x||platform(moved,'spawn-island').solid||
    platform(moved,'column').h<=108||held.player.y>=early.player.y||
    released.player.vy<=0||reset.player.x!==81||reset.player.y!==150||
    reset.buttons.some(s=>s.fired)||!platform(reset,'spawn-island').solid||
    platform(reset,'column').h!==108||reset.events.some(Boolean))
  throw Error('Native thrust, input-triggered geometry or reset check failed');
console.log({passed:true,idleStable:true,firstInputStartsColumn:true,
  heldThrust:true,releasedFalls:true,reset:true});

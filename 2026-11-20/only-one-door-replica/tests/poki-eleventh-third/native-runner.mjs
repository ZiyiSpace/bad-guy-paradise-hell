const fs=await import('node:fs/promises'),p=(await taskSpace(11)).page('p2');
await p.cdp('Page.bringToFront');
await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
    document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-11-3'));
});
const sample=()=>p.evaluate(()=>{
  const r=__OOD__.runtime;
  return {time:r.time,status:r.status,player:{...r.player},events:r.events.map(e=>e.fired),
    platforms:r.platforms.map(p=>({id:p.id,x:p.x,y:p.y,w:p.w,h:p.h}))};
});
const raf=n=>p.evaluate(n=>new Promise(resolve=>{
  let count=0;function tick(){if(++count>=n)resolve();else requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}),n);
await raf(8);const before=await sample();
await p.keyboard.down('ArrowLeft');await raf(3);await p.keyboard.up('ArrowLeft');
const moved=await sample();
await p.keyboard.down('ArrowUp');await raf(3);const jumped=await sample();
await p.keyboard.up('ArrowUp');await p.keyboard.press('r');const reset=await sample();
const idle=await p.evaluate(()=>new Promise(resolve=>{
  const out=[],beg=__OOD__.runtime.time;
  function tick(){
    const r=__OOD__.runtime;
    out.push({time:r.time,x:r.player.x,y:r.player.y,bridge:r.findById('bridge-396-0').w,
      step:r.findById('moving-step').x});
    if(r.time-beg>=2.55)resolve(out);else requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}));
await p.screenshot({path:'/tmp/eleventh-local-raw/native-third-reset.png'});
const evidence={method:'Native left, jump and R; idle bridge-width observation in live animation frames.',
  before,moved,jumped,reset,idle,ready_for_1_to_1:false};
await fs.writeFile('/tmp/eleventh-local-raw/native-third.json',JSON.stringify(evidence,null,2));
console.log({moved:moved.player,jumped:jumped.player,reset:reset.player,
  bridgeExtents:[Math.min(...idle.map(f=>f.bridge)),Math.max(...idle.map(f=>f.bridge))]});
if(moved.player.x>=before.player.x||jumped.player.vy>=0||jumped.player.y>=moved.player.y||
  reset.player.x!==42||reset.player.y!==366||reset.events.some(Boolean)||
  !idle.some(f=>f.bridge===0)||!idle.some(f=>f.bridge===36)||
  idle.some(f=>f.x!==42||f.y!==366||f.step!==570))
  throw Error('Native third-room movement, jump, reset or bridge cycle failed');

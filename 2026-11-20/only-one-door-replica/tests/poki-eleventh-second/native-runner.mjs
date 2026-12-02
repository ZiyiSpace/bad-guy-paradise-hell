const fs=await import('node:fs/promises');
const p=(await taskSpace(11)).page('p2');
await p.cdp('Page.bringToFront');
await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
    document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-11-2'));
});
const sample=()=>p.evaluate(()=>{
  const r=__OOD__.runtime;
  return {time:r.time,status:r.status,player:{...r.player},physics:{...r.physics},
    saws:r.saws.map(s=>({id:s.id,x:s.x,alive:s.alive})),
    platforms:r.platforms.map(s=>({id:s.id,x:s.x,w:s.w})),
    events:r.events.map(e=>e.fired)};
});
const raf=n=>p.evaluate(n=>new Promise(resolve=>{
  let count=0;function tick(){if(++count>=n)resolve();else requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}),n);
await raf(8);
const before=await sample();
await p.keyboard.down('ArrowRight');await raf(7);await p.keyboard.up('ArrowRight');
const moved=await sample();
await p.keyboard.down('ArrowUp');await raf(3);
const jumped=await sample();
await p.keyboard.up('ArrowUp');
await p.keyboard.press('r');
const reset=await sample();
const idle=await p.evaluate(()=>new Promise(resolve=>{
  const out=[],beg=__OOD__.runtime.time;
  function tick(){
    const r=__OOD__.runtime;
    out.push({time:r.time,runSpeed:r.physics.runSpeed,x:r.player.x,y:r.player.y,
      events:r.events.map(e=>e.fired)});
    if(r.time-beg>=2.55)resolve(out);else requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}));
await p.screenshot({path:'/tmp/eleventh-local-raw/native-second-reset.png'});
const evidence={method:'Native page.keyboard right, jump and R; idle browser animation frames.',
  before,moved,jumped,reset,idle,ready_for_1_to_1:false};
await fs.writeFile('/tmp/eleventh-local-raw/native-second.json',JSON.stringify(evidence,null,2));
console.log({before,moved,jumped,reset,idleRates:[...new Set(idle.map(f=>f.runSpeed))]});
if(moved.player.x<=before.player.x||jumped.player.y>=moved.player.y||jumped.player.vy>=0||
  reset.player.x!==81||reset.player.y!==78||reset.physics.runSpeed!==75||
  reset.events.some(Boolean)||reset.saws.some(s=>s.alive)||
  !idle.some(f=>f.runSpeed===75)||!idle.some(f=>f.runSpeed===450)||
  idle.some(f=>f.x!==81||f.y!==78||f.events.some(Boolean)))
  throw Error('Native movement, jump, reset or idle cycle failed');

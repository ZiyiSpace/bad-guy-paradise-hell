const fs=await import('node:fs/promises'),p=(await taskSpace(11)).page('p2');
await p.cdp('Page.bringToFront');
await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-11-4'));
});
const sample=()=>p.evaluate(()=>{
  const r=__OOD__.runtime;
  return{time:r.time,status:r.status,player:{...r.player},events:r.events.map(e=>e.fired),
    spikes:r.spikes.map(s=>({id:s.id,rise:s.rise,enabled:s.enabled})),
    platforms:r.platforms.map(q=>({id:q.id,x:q.x,y:q.y,alive:q.alive}))};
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
    out.push({time:r.time,x:r.player.x,y:r.player.y,spike:r.findById('upper-bank-0').rise,
      trap:r.findById('pillar-teeth').rise,trapEnabled:r.findById('pillar-teeth').enabled});
    if(r.time-beg>=2.55)resolve(out);else requestAnimationFrame(tick);
  }requestAnimationFrame(tick);
}));
const result={before,moved,jumped,reset,idle,ready_for_1_to_1:false,
  method:'Native arrow keys, jump and R, followed by live idle spike-cycle sampling.'};
await fs.writeFile('/tmp/eleventh-local-raw/native-fourth.json',JSON.stringify(result,null,2));
await p.screenshot({path:'/tmp/eleventh-local-raw/native-fourth-reset.png'});
if(moved.player.x>=before.player.x||jumped.player.vy>=0||jumped.player.y>=moved.player.y||
  reset.player.x!==906||reset.player.y!==114||reset.events.some(Boolean)||
  !idle.some(f=>f.spike===0)||!idle.some(f=>f.spike===1)||
  idle.some(f=>f.x!==906||f.y!==114||f.trap!==0||f.trapEnabled!==false))
  throw Error('Native movement, jump, reset, spike-cycle or dormant trap check failed');
console.log({passed:true,nativeInput:true,reset:true,spikeExtents:[0,1],dormantTrap:true});

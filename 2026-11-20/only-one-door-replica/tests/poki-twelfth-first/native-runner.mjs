const fs=await import('node:fs/promises'),p=(await taskSpace(11)).page('p2');
await p.cdp('Page.bringToFront');
for(const k of ['ArrowLeft','ArrowRight','ArrowUp'])await p.keyboard.up(k);
await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
    document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-12-1'));
});
const sample=()=>p.evaluate(()=>{
  const r=__OOD__.runtime;
  return{time:r.time,status:r.status,player:{...r.player},
    buttons:r.sensors.map(s=>({id:s.id,fired:s.fired,hidden:s.hidden})),
    door:{...r.door},spikes:r.spikes.map(s=>({id:s.id,rise:s.rise}))};
});
const raf=n=>p.evaluate(n=>new Promise(resolve=>{
  let count=0;function tick(){if(++count>=n)resolve();else requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}),n);
const before=await sample();
await p.keyboard.down('ArrowRight');await raf(3);await p.keyboard.up('ArrowRight');
const moved=await sample();
await p.keyboard.down('ArrowUp');await raf(35);const early=await sample();
await raf(35);const held=await sample();
await p.keyboard.up('ArrowUp');await raf(30);const released=await sample();
await p.keyboard.press('r');const reset=await sample();
await fs.writeFile('/tmp/eleventh-local-raw/native-twelfth-first.json',
  JSON.stringify({before,moved,early,held,released,reset,ready_for_1_to_1:false,
    method:'Native direction, sustained ArrowUp, release, R; live browser animation.'},null,2));
await p.screenshot({path:'/tmp/eleventh-local-raw/native-twelfth-first-reset.png'});
if(moved.player.x<=before.player.x||early.player.y>=moved.player.y||
    held.player.y>=early.player.y||released.player.vy<=0||
    reset.player.x!==81||reset.player.y!==294||!reset.door.hidden||
    reset.buttons.some(s=>s.fired)||reset.spikes.some(s=>s.rise>0))
  throw Error('Native thrust, release, movement or reset check failed');
console.log({passed:true,heldThrust:true,releasedFalls:true,reset:true});

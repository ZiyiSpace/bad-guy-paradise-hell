const fs=await import('node:fs/promises'),p=(await taskSpace(13)).page('p2');
const out='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/tests/poki-twelfth-fourth/evidence/';
await p.cdp('Page.bringToFront');
await p.click('loc=css:canvas',{label:'focus local fourth room'});
for(const key of ['ArrowLeft','ArrowRight','ArrowUp'])await p.keyboard.up(key);
await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
    document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-12-4'));
  window.fourthNativeKeys=[];
  for(const type of ['keydown','keyup'])document.addEventListener(type,e=>{
    fourthNativeKeys.push({type,code:e.code,trusted:e.isTrusted});
  });
});
const sample=()=>p.evaluate(()=>{
  const r=__OOD__.runtime;
  return {time:r.time,status:r.status,player:{...r.player},door:{...r.door},
    input:{...__OOD__.state.input},physics:{...r.physics},projectiles:r.projectiles,
    sensors:r.sensors.map(s=>({id:s.id,hidden:s.hidden,fired:s.fired})),
    keyEvents:structuredClone(fourthNativeKeys)};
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
await fs.writeFile(out+'native-twelfth-fourth.json',JSON.stringify({
  method:'Native ArrowUp/ArrowRight/release/R on current browser animation.',
  before,idle,thrust,moved,released,reset,ready_for_1_to_1:false},null,2));
await p.screenshot({path:out+'native-twelfth-fourth-reset.png'});
if(idle.player.y!==186||idle.projectiles.length||
  thrust.player.y>=186||moved.player.x<=thrust.player.x||released.player.vy<=0||
  reset.player.x!==42||reset.player.y!==186||reset.projectiles.length||
  reset.physics.runSpeed!==180||reset.sensors.some(s=>s.fired)||!reset.door.hidden||
  !thrust.keyEvents.some(e=>e.code==='ArrowUp'&&e.trusted))
  throw Error('Native thrust, direction, release or reset failed');
console.log({passed:true,thrust:thrust.player.y,direction:moved.player.x,
  releasedVy:released.player.vy,reset:true,trustedKeys:true});

const fs=await import('node:fs/promises'),p=(await taskSpace(11)).page('p2');
await p.cdp('Page.bringToFront');
await p.click('loc=css:canvas',{label:'focus local game canvas'});
for(const k of ['ArrowLeft','ArrowRight','ArrowUp'])await p.keyboard.up(k);
await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
    document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-12-3'));
  window.thirdNativeKeys=[];
  for(const type of ['keydown','keyup'])document.addEventListener(type,e=>{
    thirdNativeKeys.push({type,code:e.code,trusted:e.isTrusted,time:performance.now()});
  });
});
const sample=()=>p.evaluate(()=>{
  const r=__OOD__.runtime;
  return{time:r.time,status:r.status,player:{...r.player},door:{...r.door},
    input:{...__OOD__.state.input},keyEvents:structuredClone(thirdNativeKeys),
    events:r.events.map(e=>e.fired),saws:r.saws.map(s=>({id:s.id,x:s.x,y:s.y,r:s.r,alive:s.alive}))};
});
const raf=n=>p.evaluate(n=>new Promise(resolve=>{
  let count=0;function tick(){if(++count>=n)resolve();else requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}),n);
const before=await sample();await raf(15);const idle=await sample();
await p.keyboard.down('ArrowRight');await raf(30);await p.keyboard.up('ArrowRight');
const blocked=await sample();
await p.keyboard.up('ArrowUp');await p.keyboard.down('ArrowUp');await raf(50);const underside=await sample();
await p.keyboard.down('ArrowLeft');await raf(50);await p.keyboard.up('ArrowLeft');
const left=await sample();
await p.keyboard.up('ArrowUp');await raf(15);const released=await sample();
await p.keyboard.press('r');const reset=await sample();
await fs.writeFile('/tmp/eleventh-local-raw/native-twelfth-third.json',
  JSON.stringify({before,idle,blocked,underside,left,released,reset,ready_for_1_to_1:false,
    method:'Native direction, sustained ArrowUp, solid underside, release, R; live browser animation.'},null,2));
await p.screenshot({path:'/tmp/eleventh-local-raw/native-twelfth-third-reset.png'});
console.log({input:underside.input,keys:underside.keyEvents,underside:underside.player,
  left:left.player,released:released.player});
if(idle.player.y!==366||idle.events.some(Boolean)||idle.saws.some(s=>s.alive)||
    blocked.player.x!==414||underside.player.y!==324||
    left.player.x>=underside.player.x||released.player.vy<=0||
    reset.player.x!==402||reset.player.y!==366||reset.door.x!==534||
    reset.saws.some(s=>s.alive)||reset.events.some(Boolean))
  throw Error('Native solid T, thrust, release or reset check failed');
console.log({passed:true,idleStable:true,solidStemAndUnderside:true,
  flightDirection:true,releasedFalls:true,reset:true});

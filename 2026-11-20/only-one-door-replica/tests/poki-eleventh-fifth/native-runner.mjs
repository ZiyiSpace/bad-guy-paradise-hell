const fs=await import('node:fs/promises'),p=(await taskSpace(11)).page('p2');
await p.cdp('Page.bringToFront');
for(const k of ['ArrowLeft','ArrowRight','ArrowUp'])await p.keyboard.up(k);
await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
    document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-11-5'));
});
const sample=()=>p.evaluate(()=>{
  const r=__OOD__.runtime;
  return{time:r.time,status:r.status,player:{...r.player},invert:r.invert};
});
const raf=n=>p.evaluate(n=>new Promise(resolve=>{
  let count=0;function tick(){if(++count>=n)resolve();else requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}),n);
await raf(8);const before=await sample();
await p.keyboard.down('ArrowRight');await raf(3);await p.keyboard.up('ArrowRight');
const moved=await sample();
await p.keyboard.down('ArrowUp');await raf(3);const jumped=await sample();
await p.keyboard.up('ArrowUp');await p.keyboard.press('r');const reset=await sample();
await p.waitForFunction(()=>__OOD__.runtime.invert,undefined,{timeout:4000});
const inverseBefore=await sample();
await p.keyboard.down('ArrowRight');await raf(3);await p.keyboard.up('ArrowRight');
const inverseMoved=await sample();
await p.keyboard.press('r');
const idle=await p.evaluate(()=>new Promise(resolve=>{
  const out=[],beg=__OOD__.runtime.time;
  function tick(){
    const r=__OOD__.runtime;
    out.push({time:r.time,x:r.player.x,y:r.player.y,invert:r.invert});
    if(r.time-beg>=2.55)resolve(out);else requestAnimationFrame(tick);
  }requestAnimationFrame(tick);
}));
const result={before,moved,jumped,reset,inverseBefore,inverseMoved,idle,ready_for_1_to_1:false,
  method:'Native right/jump/R; same right key in inverted phase; live idle cycle sampling.'};
await fs.writeFile('/tmp/eleventh-local-raw/native-fifth.json',JSON.stringify(result,null,2));
await p.screenshot({path:'/tmp/eleventh-local-raw/native-fifth-reset.png'});
if(moved.player.x<=before.player.x||jumped.player.vy>=0||jumped.player.y>=moved.player.y||
  reset.player.x!==42||reset.player.y!==258||reset.invert||
  inverseMoved.player.x>=inverseBefore.player.x||
  !idle.some(f=>f.invert)||!idle.some(f=>!f.invert)||
  idle.some(f=>f.x!==42||f.y!==258))
  throw Error('Native movement, jump, reset or periodic inversion check failed');
console.log({passed:true,nativeInput:true,reset:true,sameRightKeyReverses:true,idleCycles:true});

const fs=await import('node:fs/promises'),p=(await taskSpace(13)).page('p2');
const out='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/tests/poki-thirteenth/evidence/';
await p.cdp('Page.bringToFront');
await p.click('loc=css:canvas',{label:'focus local tooth room'});
for(const key of ['ArrowLeft','ArrowRight','ArrowUp'])await p.keyboard.up(key);
await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
    document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-13-1'));
  window.toothNativeKeys=[];
  for(const type of ['keydown','keyup'])document.addEventListener(type,e=>{
    toothNativeKeys.push({type,code:e.code,trusted:e.isTrusted});
  });
});
const sample=()=>p.evaluate(()=>{
  const r=__OOD__.runtime;
  return{time:r.time,status:r.status,player:{...r.player},events:r.events.map(e=>e.fired),
    keys:structuredClone(toothNativeKeys)};
});
const raf=n=>p.evaluate(n=>new Promise(resolve=>{
  let count=0;function tick(){if(++count>=n)resolve();else requestAnimationFrame(tick);}
  requestAnimationFrame(tick);
}),n);
const before=await sample();
await p.keyboard.down('ArrowRight');await raf(10);await p.keyboard.up('ArrowRight');
const moved=await sample();
await p.keyboard.down('ArrowUp');await raf(8);const jumped=await sample();
await p.keyboard.up('ArrowUp');await raf(40);const landed=await sample();
await p.keyboard.press('r');const reset=await sample();
await fs.writeFile(out+'native-teeth.json',JSON.stringify({
  method:'Native direction/jump/release/R on current browser animation.',
  before,moved,jumped,landed,reset,ready_for_1_to_1:false},null,2));
await p.screenshot({path:out+'native-teeth-reset.png'});
if(moved.player.x<=before.player.x||jumped.player.y>=258||
  !landed.player.onGround||landed.player.y!==258||reset.player.x!==42||
  reset.player.y!==258||reset.events.some(Boolean)||
  !jumped.keys.some(e=>e.code==='ArrowUp'&&e.trusted))
  throw Error('Native tooth-room movement, jump, landing or reset failed');
console.log({passed:true,moved:moved.player.x,jumped:jumped.player.y,landed:true,reset:true});

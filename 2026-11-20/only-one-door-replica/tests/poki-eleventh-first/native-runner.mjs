const fs=await import('node:fs/promises'),p=(await taskSpace(11)).page('p2');
await p.cdp('Page.bringToFront');
await p.evaluate(()=>{
 for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
  document.dispatchEvent(new KeyboardEvent('keyup',{code}));
 __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-11-1'));
});
const sample=()=>p.evaluate(()=>{
 const r=__OOD__.runtime;
 return {id:r.level.id,time:r.time,status:r.status,player:{...r.player},
  spikes:r.spikes.map(s=>({id:s.id,x:s.x,rise:s.rise})),events:r.events.map(e=>e.fired)};
});
const raf=n=>p.evaluate(n=>new Promise(resolve=>{
 let count=0;function tick(){if(++count>=n)resolve();else requestAnimationFrame(tick);}
 requestAnimationFrame(tick);
}),n);
await raf(8);
const before=await sample();
await p.keyboard.down('ArrowLeft');
await raf(14);
await p.keyboard.up('ArrowLeft');
const moved=await sample();
await raf(45);
const grounded=await sample();
await p.keyboard.down('ArrowUp');
await raf(7);
const jumped=await sample();
await p.keyboard.up('ArrowUp');
await p.keyboard.press('r');
const reset=await sample();
await raf(4);
await p.screenshot({path:'/tmp/eleventh-local-raw/native-first-reset.png'});
const evidence={method:'Native page.keyboard direction, jump and R; browser animation frames only.',
 before,moved,grounded,jumped,reset,ready_for_1_to_1:false};
await fs.writeFile('/tmp/eleventh-local-raw/native-first.json',JSON.stringify(evidence,null,2));
console.log(evidence);
if(moved.player.x>=before.player.x||!grounded.player.onGround||grounded.player.y!==222||
 jumped.player.y>=grounded.player.y||jumped.player.vy>=0||
 reset.player.x!==222||reset.player.y!==114||reset.status!=='playing')
 throw Error('Native direction, landing, jump or reset failed');

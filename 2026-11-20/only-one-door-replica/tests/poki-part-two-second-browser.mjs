const fs=await import('node:fs/promises'),task=await taskSpace(4),p=task.page('p2');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
 .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const code={input:await load('route-input'),condition:await load('route-condition')};
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__?.levels.find(l=>l.id==='2-2-2')?.platforms.some(q=>q.pushable)&&
 __OOD__.runtime.stepPushable.toString().includes('block.motion'),undefined,{timeout:10000});
const results=[];
for(const mode of ['main','walk','bypass']){
 await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-2-2'));
 });
 await p.evaluate(async({code,mode})=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const inputFor=(0,eval)('('+code.input+')'),done=(0,eval)('('+code.condition+')');
  const r=__OOD__.runtime,step=r.step,held={};
  const log=window.actualSecondShape={mode,phase:0,elapsed:0,jumped:false,gapJumped:false,jumpLeft:0,
   mounted:false,returnObserved:false,frames:[],images:{}};
  log.images.start=document.querySelector('canvas').toDataURL('image/png');
  r.step=function(dt,input){
   let desired=r.status==='playing'?inputFor(r,r.level.route[log.phase]||r.level.route.at(-1),log.elapsed):{};
   if(mode==='walk')desired={right:true};
   if(mode==='bypass'){
    if(!log.jumped&&r.player.x>=240){log.jumped=true;log.jumpLeft=.18;}
    if(!log.gapJumped&&r.player.x>=690&&r.player.onGround){log.gapJumped=true;log.jumpLeft=.18;}
    desired={right:true,jump:log.jumpLeft>0};log.jumpLeft-=dt;
   }
   for(const [name,code]of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
    if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
     document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));
     held[name]=desired[name];
    }
   }
   step.call(r,dt,input);
   const block=r.findById('bridge-block');
   log.mounted ||= r.player.groundId==='bridge-block';
   log.returnObserved ||= !!block.motion?.active&&block.motion.target<block.x;
   log.frames.push({time:r.time,phase:log.phase,player:{...r.player},input:{...input},
    block:{x:block.x,y:block.y,vx:block.pushVx,vy:block.pushVy,returning:!!block.motion?.active},
    events:r.events.map(e=>!!e.fired),hole:r.pits.map(h=>({left:h.left,right:h.right,bottom:h.bottom}))});
   log.elapsed+=dt;
   if(mode==='main'&&done(r,r.level.route[log.phase],log.elapsed)){log.phase++;log.elapsed=0;}
   if(r.status!=='playing'||r.time>20){
    log.end=r.status;log.cause=r.deathCause;log.images.end=document.querySelector('canvas').toDataURL('image/png');
    r.step=step;
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
   }
  };
 },{code,mode});
 await p.waitForFunction(()=>actualSecondShape.end,undefined,{timeout:25000});
 const result=await p.evaluate(()=>({...actualSecondShape,completed:!!__OOD__.save.completed['2-2-2']}));
 for(const[name,png]of Object.entries(result.images)){
  const file='2-2-2-browser-'+mode+'-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
 }
 results.push(result);
 await fs.writeFile(root+'/tests/poki-part-two-second-browser.json',JSON.stringify({
  method:'Current browser animation loop with document keyboard input; no manual physics stepping.',
  ready_for_1_to_1:false,results
 },null,2));
 console.log({mode,end:result.end,cause:result.cause,mounted:result.mounted,returnObserved:result.returnObserved});
 if(result.end!==(mode==='main'?'won':'dead'))throw Error('Source route outcome mismatch');
 if(mode==='main'&&(!result.completed||!result.mounted||!result.returnObserved))throw Error('Bridge route missed source actions');
 if(mode==='walk'&&!result.returnObserved)throw Error('Walk death did not trigger the returning block');
}
await p.evaluate(()=>{
 __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-2-2'));
 document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
 document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
});
const reset=await p.evaluate(()=>({player:__OOD__.runtime.player.x,
 block:[__OOD__.runtime.findById('bridge-block').x,__OOD__.runtime.findById('bridge-block').y],
 events:__OOD__.runtime.events.map(e=>e.fired),hole:__OOD__.runtime.pits[0].right}));
if(reset.player!==78||JSON.stringify(reset.block)!=='[266,216]'||reset.events.some(Boolean)||reset.hole!==282)
 throw Error('R did not restore second stage mechanisms');
await fs.writeFile(root+'/tests/poki-part-two-second-retry.json',JSON.stringify(reset,null,2));

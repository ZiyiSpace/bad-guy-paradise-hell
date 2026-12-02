const fs=await import('node:fs/promises'),task=await taskSpace(4),p=task.page('p2');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
 .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const code={input:await load('route-input'),condition:await load('route-condition')};
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>__OOD__?.levels.find(l=>l.id==='2-2-1')?.platforms.some(q=>q.pushable)&&
 typeof __OOD__.runtime.stepPushable==='function',undefined,{timeout:10000});
const results=[];
for(const mode of ['main','walk','early-mount','pause']){
 await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-2-1'));
 });
 await p.evaluate(async({code,mode})=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const inputFor=(0,eval)('('+code.input+')'),done=(0,eval)('('+code.condition+')');
  const r=__OOD__.runtime,step=r.step,held={};
  const log=window.actualShapesCheck={mode,phase:0,elapsed:0,jumped:false,jumpLeft:0,mounted:false,frames:[],images:{}};
  log.images.start=document.querySelector('canvas').toDataURL('image/png');
  r.step=function(dt,input){
   let desired=r.status==='playing'?inputFor(r,r.level.route[log.phase]||r.level.route.at(-1),log.elapsed):{};
   if(mode==='walk')desired={right:true};
   if(mode==='early-mount'){
    if(!log.jumped&&r.player.x>=258){log.jumped=true;log.jumpLeft=.12;}
    desired={right:true,jump:log.jumpLeft>0};log.jumpLeft-=dt;
   }
   if(mode==='pause')desired={right:r.player.x<273};
   for(const [name,code] of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
    if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
     document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));
     held[name]=desired[name];
    }
   }
   step.call(r,dt,input);
   log.mounted ||= r.player.groundId==='column-slab-0';
   log.frames.push({time:r.time,player:{...r.player},input:{...input},
    slabs:r.platforms.filter(q=>q.pushable).map(q=>({x:q.x,y:q.y,vx:q.pushVx,vy:q.pushVy}))});
   log.elapsed+=dt;
   if(mode==='main'&&done(r,r.level.route[log.phase],log.elapsed)){log.phase++;log.elapsed=0;}
   if(r.status!=='playing'||(mode==='pause'&&r.time>3)||r.time>15){
    log.end=r.status;log.cause=r.deathCause;
    log.images.end=document.querySelector('canvas').toDataURL('image/png');
    r.step=step;
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
   }
  };
 },{code,mode});
 await p.waitForFunction(()=>actualShapesCheck.end,undefined,{timeout:20000});
 await p.evaluate(()=>actualShapesCheck.images.end=document.querySelector('canvas').toDataURL('image/png'));
 const result=await p.evaluate(()=>({...actualShapesCheck,completed:!!__OOD__.save.completed['2-2-1']}));
 for(const [name,png]of Object.entries(result.images)){
  const file='2-2-1-actual-shapes-'+mode+'-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
 }
 results.push(result);
 await fs.writeFile(root+'/tests/poki-part-two-shapes-browser.json',JSON.stringify({
  method:'Actual browser animation loop with DOM keyboard input; no manual physics stepping.',
  ready_for_1_to_1:false,results
 },null,2));
 const expected=mode==='main'?'won':mode==='pause'?'playing':'dead';
 console.log({mode,end:result.end,cause:result.cause,mounted:result.mounted});
 if(result.end!==expected||(mode==='main'&&!result.completed))throw Error('Actual Shapes browser route mismatch');
 if(mode==='early-mount'&&!result.mounted)throw Error('Early jump did not mount the stationary block');
}
await p.evaluate(()=>{
 __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-2-1'));
 document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
 document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
});
const reset=await p.evaluate(()=>({player:__OOD__.runtime.player.x,
 slabs:__OOD__.runtime.platforms.filter(q=>q.pushable).map(q=>[q.x,q.y,q.pushVx,q.pushVy])}));
if(reset.player!==78||JSON.stringify(reset.slabs)!=='[[138,216,0,0],[534,216,0,0]]')throw Error('R did not restore both blocks');
await fs.writeFile(root+'/tests/poki-part-two-shapes-retry.json',JSON.stringify(reset,null,2));

const task=await taskSpace(4),p=task.page('p2'),fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
 .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const code={input:await load('route-input'),condition:await load('route-condition')};
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>__OOD__?.levels.find(l=>l.id==='1-6-1')?.platforms.some(p=>p.id==='ferry-left'),undefined,{timeout:10000});
const results=[];
for(const {id,mode} of [
 ...['main','walk-off','ride-falling-left'].map(mode=>({id:'1-6-1',mode})),
 ...['main','walk-off','ride-forever'].map(mode=>({id:'1-6-2',mode}))
 ,...['main','center-wait','tower-wait'].map(mode=>({id:'1-6-3',mode}))
 ,...['main','walk-off','rush-chain'].map(mode=>({id:'1-6-4',mode}))
 ,...['main','wait-lower-stair','last-stair'].map(mode=>({id:'1-6-5',mode}))
]){
 await p.evaluate(id=>{
  for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
 },id);
 await p.evaluate(async({code,mode})=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const inputFor=(0,eval)('('+code.input+')'),done=(0,eval)('('+code.condition+')');
  const r=__OOD__.runtime,step=r.step,held={};
  const log=window.shapesCheck={id:r.level.id,mode,phase:0,elapsed:0,frames:[],images:{}};
  const capture=name=>{if(!log.images[name])log.images[name]=document.querySelector('canvas').toDataURL('image/png');};
  capture('start');
  r.step=function(dt,input){
   const phase=r.level.route[log.phase],playing=r.status==='playing';
   let desired=playing&&phase?inputFor(r,phase,log.elapsed):{};
   if(mode==='walk-off')desired=r.level.stage===2?{left:true}:{right:true};
   if(mode==='ride-falling-left'&&log.phase>=3)desired=inputFor(r,{followPlatform:'ferry-left'},0);
   if(mode==='ride-forever')desired=!r.platformTrain.active?{left:true}:{};
   if(mode==='center-wait'&&log.phase>=2)desired={};
   if(mode==='tower-wait'&&log.phase>=18)desired={};
   if(mode==='rush-chain')desired={right:true,jump:r.player.onGround&&r.player.x>=258&&!r.prevJump};
   if(mode==='wait-lower-stair'&&log.phase>=12)desired={};
   if(mode==='last-stair'&&log.phase>=18)desired={right:true,jump:r.player.onGround&&!r.prevJump};
   for(const [name,code] of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
    if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
     document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));held[name]=desired[name];
    }
   }
   step.call(r,dt,input);
   log.frames.push({time:r.time,phase:log.phase,input:{...input},player:{...r.player},
    platforms:r.platforms.map(p=>({id:p.id,x:p.x,y:p.y,w:p.w,h:p.h})),events:r.events.map(e=>e.fired),
    train:{...r.platformTrain}});
   if(playing&&phase){
    log.elapsed+=dt;
    if(done(r,phase,log.elapsed)){const oldPhase=log.phase;requestAnimationFrame(()=>capture('phase-'+oldPhase));log.phase++;log.elapsed=0;}
   }
   if(r.status!=='playing')log.end=r.status;
   if(r.time>25)log.end='timeout';
   if(log.end){r.step=step;for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));}
  };
 },{code,mode});
 await p.waitForFunction(()=>shapesCheck.end,undefined,{timeout:40000});
 const result=await p.evaluate(()=>({...shapesCheck,cause:__OOD__.runtime.deathCause,
  completed:!!__OOD__.save.completed[shapesCheck.id]}));
 for(const [name,png] of Object.entries(result.images)){
  const file=id+'-shapes-'+mode+'-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
 }
 results.push(result);
 await fs.writeFile(root+'/tests/poki-platforms-refresh-browser.json',JSON.stringify({
  method:'Actual browser animation loop and DOM keyboard events; no manual physics steps or terrain modifications.',
  ready_for_1_to_1:false,results
 },null,2));
 console.log({id,mode,end:result.end,cause:result.cause});
 if(mode==='main'&&result.end!=='won')throw Error('Current browser ferry route failed');
 if(mode!=='main'&&result.end!=='dead')throw Error('Wrong ferry route unexpectedly survived');
}
const retries=[];
for(const id of ['1-6-1','1-6-2','1-6-3','1-6-4','1-6-5']){
await p.evaluate(id=>{
 __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
 document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
 document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
},id);
const fresh=await p.evaluate(()=>({spawn:__OOD__.runtime.player.x,
 id:__OOD__.runtime.level.id,train:{...__OOD__.runtime.platformTrain},
 platforms:__OOD__.runtime.platforms.map(p=>({id:p.id,x:p.x,y:p.y})),
 events:__OOD__.runtime.events.map(e=>e.fired)}));
if(fresh.spawn!==({'1-6-1':114,'1-6-2':834,'1-6-3':222,'1-6-4':114,'1-6-5':222}[id])||fresh.events.some(Boolean)||fresh.train.offset!==0)throw Error('Retry did not restore source initial geometry');
retries.push(fresh);
}
await fs.writeFile(root+'/tests/poki-platforms-refresh-retry.json',JSON.stringify(retries,null,2));

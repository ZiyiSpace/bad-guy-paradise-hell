const task=await taskSpace(1), p=task.page('p2'), fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const code={input:await load('route-input'),condition:await load('route-condition')};
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__?.levels.find(l=>l.id==='2-1-5')?.saws.length===5,undefined,{timeout:10000});
const results=[];
for(let s=1;s<=5;s++){
 const id='2-1-'+s;
 await p.evaluate(id=>{
  for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
 },id);
 await p.evaluate(async code=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const r=__OOD__.runtime, step=r.step, held={};
  const inputFor=(0,eval)('('+code.input+')'), done=(0,eval)('('+code.condition+')');
  const log=window.ballsCheck={id:r.level.id,phase:0,elapsed:0,frames:[],images:{}};
  const capture=name=>{if(!log.images[name])log.images[name]=document.querySelector('canvas').toDataURL('image/png');};
  capture('start');
  r.step=function(dt,input){
   const phase=r.level.route[log.phase],playing=r.status==='playing';
   const desired=playing&&phase?inputFor(r,phase,log.elapsed):{};
   for(const [name,code] of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
    if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
     document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));
     held[name]=desired[name];
    }
   }
   step.call(r,dt,input);
   log.frames.push({time:r.time,phase:log.phase,input:{...input},player:{...r.player},
    door:{x:r.door.x,y:r.door.y,hidden:r.door.hidden},
    saws:r.saws.map(s=>({id:s.id,x:s.x,y:s.y,r:s.r,dy:s.dy,support:s.support})),
    events:r.events.map(e=>e.fired),sensors:r.sensors.map(s=>({id:s.id,fired:s.fired})),
    pits:r.pits.map(p=>({id:p.id,enabled:p.enabled,left:p.left,right:p.right}))});
   if(r.player.groundId)requestAnimationFrame(()=>capture('support-'+r.player.groundId));
   if(playing&&phase){
    log.elapsed+=dt;
    if(done(r,phase,log.elapsed)){const completedPhase=log.phase;requestAnimationFrame(()=>capture('phase-'+completedPhase));log.phase++;log.elapsed=0;}
   }
   if(r.status!=='playing')log.end=r.status;
   if(r.time>r.level.routeTimeout)log.end='timeout';
   if(log.end){
    r.step=step;
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
   }
  };
 },code);
 await p.waitForFunction(()=>window.ballsCheck.end,undefined,{timeout:60000});
 await p.waitForFunction(()=>ballsCheck.end!=='won'||__OOD__.save.completed[ballsCheck.id],undefined,{timeout:3000});
 const result=await p.evaluate(()=>({...ballsCheck,cause:__OOD__.runtime.deathCause,
  completed:!!__OOD__.save.completed[ballsCheck.id],
  png:document.querySelector('canvas').toDataURL('image/png')}));
 for(const [name,png] of Object.entries({...result.images,end:result.png})){
  const file=id+'-balls-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
 }
 delete result.png;results.push(result);
 await fs.writeFile(root+'/tests/poki-balls-browser.json',JSON.stringify({
  method:'Current browser animation loop and ordinary DOM keyboard events, no manual physics stepping or world changes.',
  first_stage_source_fidelity_pending:true,ready_for_1_to_1:false,results
 },null,2));
 console.log({id,end:result.end,completed:result.completed,cause:result.cause});
 if(result.end!=='won'||!result.completed)throw Error(id+' current browser route failed');
 if(s===4&&result.frames.at(-1).player.onGround)throw Error('Stage4 must catch an airborne door');
 if(s===5&&!Array.from({length:5},(_,i)=>'support-'+i).every(id=>result.frames.some(f=>f.player.groundId===id)))
  throw Error('Stage5 skipped a moving support');
}

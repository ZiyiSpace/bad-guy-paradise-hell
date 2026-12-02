const task=await taskSpace(1),p=task.page('p2'),fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/tests/';
const output={method:'Current browser loop, ordinary direction/jump input, visible death and keyboard R restart.',
 results:[],ready_for_1_to_1:false};
await p.cdp('Page.bringToFront');
for(let stage=2;stage<=5;stage++){
 const id='2-1-'+stage;
 await p.evaluate(id=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id)),id);
 await p.evaluate(stage=>{
  const r=__OOD__.runtime,step=r.step,held={},log=window.ballsWrong={id:r.level.id,frames:[]};
  const codes={left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'};
  r.step=function(dt,input){
   const desired=r.status==='playing'?{right:true,jump:stage===5&&r.player.x>=210}:{};
   for(const [name,code]of Object.entries(codes))if(!!held[name]!==!!desired[name]){
    document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));held[name]=desired[name];
   }
   step.call(r,dt,input);
   log.frames.push({time:r.time,player:{...r.player},status:r.status});
   if(r.status!=='playing'){
    log.end=r.status;log.cause=r.deathCause;r.step=step;
    for(const code of Object.values(codes))document.dispatchEvent(new KeyboardEvent('keyup',{code}));
   }
  };
 },stage);
 await p.waitForFunction(()=>window.ballsWrong.end,undefined,{timeout:10000});
 const result=await p.evaluate(()=>({...ballsWrong,png:document.querySelector('canvas').toDataURL('image/png')}));
 const file=id+'-balls-wrong.png';
 await fs.writeFile(root+file,Buffer.from(result.png.split(',')[1],'base64'));delete result.png;result.image=file;
 if(result.end!=='dead')throw Error(id+' wrong route unexpectedly won');
 await p.evaluate(()=>{
  document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR',key:'r',cancelable:true}));
  document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR',key:'r'}));
 });
 await p.waitForFunction(()=>__OOD__.runtime.status==='playing'&&__OOD__.runtime.time<.5,undefined,{timeout:2000});
 result.restart=await p.evaluate(()=>({id:__OOD__.runtime.level.id,status:__OOD__.runtime.status,
  events:__OOD__.runtime.events.map(e=>e.fired),pits:__OOD__.runtime.pits.map(p=>p.enabled),
  saws:__OOD__.runtime.saws.map(s=>({id:s.id,x:s.x,y:s.y,r:s.r,alive:s.alive})),
  door:{x:__OOD__.runtime.door.x,y:__OOD__.runtime.door.y},
  motionStarted:__OOD__.runtime.motionStarted}));
 if(result.restart.id!==id||result.restart.events.some(Boolean)||result.restart.motionStarted||
  result.restart.pits.some(Boolean))throw Error(id+' restart kept a trap state');
 output.results.push(result);
 await fs.writeFile(root+'poki-balls-browser-negative.json',JSON.stringify(output,null,2));
 console.log({id,wrong:result.end,cause:result.cause,restart:result.restart.id});
}
await p.evaluate(()=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-1-5')));

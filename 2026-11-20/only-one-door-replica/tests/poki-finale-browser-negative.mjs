const task=await taskSpace(1), p=task.page('p2'), fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/tests/';
const output={method:'Current animation loop with ordinary DOM keyboard inputs, visible death/restart and ending menu.',
  gateway:null,results:[],ready_for_1_to_1:false};
await p.cdp('Page.bringToFront');
await p.waitForFunction(()=>__OOD__.runtime.level.id==='post-finale',undefined,{timeout:5000});
await p.evaluate(()=>{
  const r=__OOD__.runtime, step=r.step, held={}, log=window.gatewayCheck={phase:0,frames:[]};
  r.step=function(dt,input){
    const desired=r.status==='playing' ? (r.portalTransit?{}:log.phase===0?{right:true}:{left:true}) : {};
    for(const [name,code]of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
      if(!!held[name]!==!!desired[name]){
        document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));
        held[name]=desired[name];
      }
    }
    step.call(r,dt,input);
    if(r.findById('landscape-rejection').uses)log.phase=1;
    log.frames.push({time:r.time,player:{...r.player},status:r.status,portal:r.findById('landscape-rejection').uses,
      transit:!!r.portalTransit,doorHidden:r.door.hidden});
    if(r.status!=='playing'){
      log.end=r.status;r.step=step;
      for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
    }
  };
});
await p.waitForFunction(()=>window.gatewayCheck.end,undefined,{timeout:12000});
await p.waitForFunction(()=>!document.querySelector('#menu').classList.contains('hidden'),undefined,{timeout:4000});
output.gateway=await p.evaluate(()=>({...gatewayCheck,numberedCount:__OOD__.levels.length,
  mainComplete:!!__OOD__.save.completed['1-16-5'],postNumbered:!!__OOD__.save.completed['post-finale'],
  menuVisible:!document.querySelector('#menu').classList.contains('hidden')}));
await p.screenshot({path:root+'poki-finale-part-two-menu.png'});
if(output.gateway.end!=='won'||output.gateway.numberedCount!==222||output.gateway.postNumbered||
  !output.gateway.menuVisible)throw Error('Unnumbered ending did not return to the map');
console.log({gateway:output.gateway.end,menu:output.gateway.menuVisible});
for(let stage=1;stage<=5;stage++){
  const id='1-16-'+stage;
  await p.evaluate(id=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id)),id);
  await p.evaluate(()=>{
    const r=__OOD__.runtime, step=r.step, log=window.wrongCheck={id:r.level.id,frames:[]};
    const codes=['ArrowLeft','ArrowRight','KeyW'];
    for(const code of codes)document.dispatchEvent(new KeyboardEvent('keyup',{code}));
    r.step=function(dt,input){
      document.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',cancelable:true}));
      step.call(r,dt,input);
      log.frames.push({time:r.time,player:{...r.player},events:r.events.map(e=>e.fired),
        sensors:r.sensors.map(s=>s.fired),status:r.status});
      if(r.status!=='playing'){
        log.end=r.status;log.cause=r.deathCause;r.step=step;
        for(const code of codes)document.dispatchEvent(new KeyboardEvent('keyup',{code}));
      }
    };
  });
  await p.waitForFunction(()=>window.wrongCheck.end,undefined,{timeout:35000});
  const result=await p.evaluate(()=>({...wrongCheck,deathVisible:__OOD__.runtime.status==='dead',
    png:document.querySelector('canvas').toDataURL('image/png')}));
  await fs.writeFile(root+id+'-finale-wrong.png',Buffer.from(result.png.split(',')[1],'base64'));
  delete result.png;
  if(result.end!=='dead')throw Error(id+' direct wrong route unexpectedly won');
  await p.evaluate(()=>{
    document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR',key:'r',cancelable:true}));
    document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR',key:'r'}));
  });
  await p.waitForFunction(()=>__OOD__.runtime.status==='playing'&&__OOD__.runtime.time<0.5,
    undefined,{timeout:2000});
  result.restart=await p.evaluate(()=>({id:__OOD__.runtime.level.id,
    player:{...__OOD__.runtime.player},door:{...__OOD__.runtime.door},
    sensors:__OOD__.runtime.sensors.map(s=>({id:s.id,fired:s.fired,hidden:s.hidden})),
    portals:__OOD__.runtime.portals.map(s=>({id:s.id,uses:s.uses})),
    events:__OOD__.runtime.events.map(e=>e.fired)}));
  if(result.restart.id!==id||result.restart.sensors.some(s=>s.fired)||result.restart.events.some(Boolean)||
    result.restart.portals.some(s=>s.uses))throw Error(id+' restart retained trap state');
  output.results.push(result);
  await fs.writeFile(root+'poki-finale-browser-negative.json',JSON.stringify(output,null,2));
  console.log({id,wrong:result.end,cause:result.cause,restart:result.restart.id});
}

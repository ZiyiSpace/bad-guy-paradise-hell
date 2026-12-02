const fs=await import('node:fs/promises');
const session=JSON.parse(await fs.readFile('/tmp/stair-browser-session.json','utf8'));
const task=await taskSpace(session.spaceId),page=task.page(session.page);
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const config=JSON.parse(await fs.readFile('/tmp/stair-browser-config.json','utf8'));
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers={input:await load('route-input'),condition:await load('route-condition')};
await page.cdp('Page.bringToFront');
await page.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await page.reload();
await page.waitForFunction(()=>__OOD__?.levels.find(l=>l.id==='2-9-5')?.reference?.reconstructionRevision==='ninth-20261126-r6',
  undefined,{timeout:10000});
const results=[];
for(const [id,variant] of config.cases){
  await page.evaluate(id=>{
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])
      document.dispatchEvent(new KeyboardEvent('keyup',{code}));
    __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
  },id);
  await page.evaluate(({helpers,variant})=>{
    const inputFor=(0,eval)('('+helpers.input+')'),done=(0,eval)('('+helpers.condition+')');
    const log=window.stairPlay={variant,stages:[],images:{}};
    const release=()=>{for(const code of ['ArrowLeft','ArrowRight','KeyW'])
      document.dispatchEvent(new KeyboardEvent('keyup',{code}));};
    let attached;
    const capture=name=>{
      if(log.images[name])return;
      requestAnimationFrame(()=>{log.images[name]=document.querySelector('canvas').toDataURL('image/png');});
    };
    function watch(){
      const r=__OOD__.runtime;
      if(variant==='continuous'&&r.level.id==='2-10-1'){
        release();log.end='won';log.successor=r.level.id;capture('successor');
        requestAnimationFrame(()=>{log.finished=true;});return;
      }
      if(r!==attached){
        attached=r;
        const original=r.step,route=structuredClone(r.level.route),held={};
        if(variant==='straight')route.splice(0,route.length,{run:'right',untilX:999});
        if(variant==='idle')route.splice(0,route.length,{for:25});
        if(variant==='held-jump')route.splice(0,route.length,{jump:true,for:3});
        if(variant==='top-walk'){
          const index=route.findIndex(p=>p.run==='left'&&p.jumpFor&&p.untilX===432);
          route[index]={run:'left',dir:'left',untilX:432};
        }
        if(variant==='second-shaft'||variant==='second-shaft-right'){
          const index=route.findIndex(p=>p.holdX===444&&p.jumpFor);
          route.splice(index,route.length-index,{holdX:variant==='second-shaft'?402:414,untilGroundId:'floor'},
            {run:'right',untilX:999});
        }
        if(variant==='top-teeth'){
          const index=route.findIndex(p=>p.holdX===366);
          route.splice(index,route.length-index,{run:'left',dir:'left',untilX:210});
        }
        if(variant==='early-final')route[25]={holdX:714,untilGroundAtX:714};
        if(variant==='left-upper')route.splice(8,route.length-8,
          {holdX:318,jumpFor:0.16,untilGround:true},{for:4});
        if(variant==='early-saw')route[20]={holdX:585,untilGroundAtX:585};
        if(variant==='no-hurdle'){
          const index=route.findIndex(p=>p.untilX===732);
          route[index]={run:'left',dir:'left',untilX:732};
        }
        if(variant==='bar-idle'){
          const index=route.findIndex(p=>p.holdX===234&&p.jumpFor);
          route.splice(index+1,route.length-index-1,{for:25});
        }
        const stage={id:r.level.id,phase:0,elapsed:0,frames:[],route};
        log.stages.push(stage);capture(r.level.id+'-initial');
        const inputStartsAt=r.time+0.15;
        r.step=function(dt,input){
          if(r.time<inputStartsAt){original.call(r,dt,input);return;}
          const phase=route[stage.phase]||route.at(-1);
          const desired=r.status==='playing'?inputFor(r,phase,stage.elapsed):{};
          for(const[name,code]of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
            if(!!held[name]!==!!desired[name]||desired[name]&&!input[name]){
              document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));
              held[name]=desired[name];
            }
          }
          original.call(r,dt,input);
          stage.frames.push({time:r.time,phase:stage.phase,status:r.status,player:{...r.player},
            events:r.events.map(e=>e.fired),platforms:r.platforms.map(p=>({id:p.id,x:p.x,y:p.y,w:p.w,solid:p.solid})),
            hazards:r.crushers.map(p=>({id:p.id,x:p.x,y:p.y,alive:p.alive})),
            saws:r.saws.map(p=>({id:p.id,x:p.x,y:p.y,alive:p.alive})),door:{...r.door}});
          stage.elapsed+=dt;
          if(done(r,phase,stage.elapsed)){
            capture(r.level.id+'-phase-'+stage.phase);stage.phase++;stage.elapsed=0;
          }
          if(r.status!=='playing'||r.time>65||
              variant==='no-hurdle'&&stage.phase===44&&stage.elapsed>=4||
              variant!=='main'&&variant!=='continuous'&&stage.phase>=route.length){
            stage.end=r.status;stage.cause=r.deathCause;capture(r.level.id+'-end');
            r.step=original;release();
            if(variant!=='continuous'||r.status!=='won'){
              log.end=r.status;requestAnimationFrame(()=>{log.finished=true;});
            }
          }
        };
      }
      if(!log.finished)requestAnimationFrame(watch);
    }
    watch();
  },{helpers,variant});
  await page.waitForFunction(()=>stairPlay.finished,undefined,{timeout:variant==='continuous'?120000:75000});
  const result=await page.evaluate(()=>structuredClone(stairPlay));
  for(const[name,png]of Object.entries(result.images)){
    const file=name+'-stair-browser-'+variant+'.png';
    await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));
    result.images[name]=file;
  }
  if(variant!=='continuous')result.reset=await page.evaluate(id=>{
    const r=__OOD__.runtime,same=r.level.id===id,before={time:r.time,status:r.status};
    if(!same)__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
    document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
    document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
    const now=__OOD__.runtime;
    return {fromTestedRoom:same,before,time:now.time,status:now.status,
      player:[now.player.x,now.player.y],spawn:[now.level.spawn.x,now.level.spawn.y],
      events:now.events.map(e=>e.fired),platforms:now.platforms.map(p=>[p.id,p.x,p.y,p.w,p.solid]),
      sourcePlatforms:now.level.platforms.map(p=>[p.id,p.x,p.y,p.w,p.solid!==false]),
      hazards:now.crushers.map(p=>[p.id,p.x,p.y,p.alive]),
      sourceHazards:now.level.crushers.map(p=>[p.id,p.x,p.y,p.alive!==false]),
      saws:now.saws.map(p=>[p.id,p.x,p.y,p.alive]),
      sourceSaws:(now.level.saws||[]).map(p=>[p.id,p.x,p.y,p.alive!==false])};
  },id);
  results.push(result);
  await fs.writeFile(root+'/tests/poki-part-two-stair-browser-'+config.mode+'.json',
    JSON.stringify({method:'Document keyboard events in the current animation loop; no manual stepping.',
      reconstruction_revision:'ninth-20261126-r6',task_space:session.spaceId,page:session.page,
      ready_for_1_to_1:false,results},null,2));
  const s=result.stages.at(-1),last=s.frames.at(-1);
  console.log({id,variant,end:result.end,cause:s.cause,phase:s.phase,time:last.time,
    x:last.player.x,y:last.player.y,successor:result.successor});
  if(variant==='main'&&result.end!=='won')throw Error('Main browser route failed');
  if(variant==='continuous'&&(result.successor!=='2-10-1'||result.stages.length!==5||
      result.stages.some(s=>s.end!=='won')))throw Error('Five-room successor failed');
  const q=result.reset;
  if(q&&(!q.fromTestedRoom||q.time||q.events.some(Boolean)||
      JSON.stringify(q.player)!==JSON.stringify(q.spawn)||
      JSON.stringify(q.platforms)!==JSON.stringify(q.sourcePlatforms)||
      JSON.stringify(q.hazards)!==JSON.stringify(q.sourceHazards)||
      JSON.stringify(q.saws)!==JSON.stringify(q.sourceSaws)))throw Error('R reset failed');
}
console.log({passed:true,cases:results.length});

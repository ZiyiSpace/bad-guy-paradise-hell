const fs=await import('node:fs/promises');
const task=await taskSpace(11),page=task.page('p2');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const config=JSON.parse(await fs.readFile('/tmp/poki-tenth-browser-config.json','utf8'));
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers={input:await load('route-input'),condition:await load('route-condition')};
await page.cdp('Page.bringToFront');
await page.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await page.reload();
await page.waitForFunction(()=>window.__OOD__?.levels.find(l=>l.id==='2-10-5')
  ?.reference?.reconstructionRevision==='tenth-20261126-r1',undefined,{timeout:10000});
const results=[];
for(const [id,variant]of config.cases){
  await page.evaluate(id=>{
    for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
      document.dispatchEvent(new KeyboardEvent('keyup',{code}));
    __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
  },id);
  await page.evaluate(({helpers,variant})=>{
    const inputFor=(0,eval)('('+helpers.input+')'),done=(0,eval)('('+helpers.condition+')');
    const log=window.tenthPlay={variant,stages:[],images:{}};
    let attached;
    const release=()=>{for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
      document.dispatchEvent(new KeyboardEvent('keyup',{code}));};
    const capture=name=>requestAnimationFrame(()=>{
      log.images[name]=document.querySelector('canvas').toDataURL('image/png');
    });
    function watch(){
      const r=__OOD__.runtime;
      if(variant==='continuous'&&r.level.id==='2-11-1'){
        release();log.end='won';log.successor=r.level.id;capture('successor');
        requestAnimationFrame(()=>{log.finished=true;});return;
      }
      if(r!==attached){
        attached=r;
        const original=r.step,route=structuredClone(r.level.route),held={};
        if(variant==='straight')route.splice(0,route.length,{run:'right',for:15});
        if(variant==='left-straight')route.splice(0,route.length,{run:'left',for:15});
        if(variant==='idle')route.splice(0,route.length,{for:3});
        if(variant==='skip-final-wait')route.splice(1,2,{run:'left',untilX:0});
        if(variant==='third-left')route[10]={holdX:618,jumpFor:0.16,for:2};
        const stage={id:r.level.id,phase:0,elapsed:0,frames:[],route};
        log.stages.push(stage);capture(r.level.id+'-initial');
        const inputStartsAt=r.time+0.15;
        r.step=function(dt,input){
          if(r.time<inputStartsAt){original.call(r,dt,input);return;}
          const phase=route[stage.phase]||route.at(-1);
          const desired=r.status==='playing'?inputFor(r,phase,stage.elapsed):{};
          for(const[name,code]of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'ArrowUp'})){
            if(!!held[name]!==!!desired[name]||desired[name]&&!input[name]){
              document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));
              held[name]=desired[name];
            }
          }
          original.call(r,dt,input);
          stage.frames.push({time:r.time,phase:stage.phase,status:r.status,player:{...r.player},
            input:{...input},events:r.events.map(e=>e.fired),
            platforms:r.platforms.map(p=>({id:p.id,x:p.x,y:p.y,w:p.w,solid:p.solid})),
            pits:r.pits.map(p=>({...p})),saws:r.saws.map(p=>({id:p.id,x:p.x,y:p.y,alive:p.alive})),
            portals:r.portals.map(p=>({id:p.id,x:p.x,y:p.y,uses:p.uses,hidden:p.hidden,enabled:p.enabled})),
            door:{x:r.door.x,y:r.door.y,hidden:r.door.hidden}});
          stage.elapsed+=dt;
          if(done(r,phase,stage.elapsed)){capture(r.level.id+'-phase-'+stage.phase);stage.phase++;stage.elapsed=0;}
          if(r.status!=='playing'||r.time>60||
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
  await page.waitForFunction(()=>tenthPlay.finished,undefined,
    {timeout:variant==='continuous'?80000:65000});
  const result=await page.evaluate(()=>structuredClone(tenthPlay));
  await fs.mkdir('/tmp/tenth-local-raw',{recursive:true});
  for(const[name,png]of Object.entries(result.images)){
    const file=name+'-tenth-browser-'+variant+'.png';
    await fs.writeFile('/tmp/tenth-local-raw/'+file,Buffer.from(png.split(',')[1],'base64'));
    result.images[name]=file;
  }
  result.reset=await page.evaluate(id=>{
    __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
    const r=__OOD__.runtime;
    r.step(0.2,{right:true});
    document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
    document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
    const q=__OOD__.runtime;
    return {time:q.time,status:q.status,player:[q.player.x,q.player.y],
      spawn:[q.level.spawn.x,q.level.spawn.y],events:q.events.map(e=>e.fired),
      portalUses:q.portals.map(p=>p.uses),gravity:q.gravityDir};
  },id);
  results.push(result);
  await fs.writeFile('/tmp/tenth-local-raw/browser-'+config.mode+'.json',
    JSON.stringify({method:'Document keyboard events in current browser animation loop; no manual stepping of gameplay routes.',
      reconstruction_revision:'tenth-20261126-r1',ready_for_1_to_1:false,results},null,2));
  const last=result.stages.at(-1),frame=last.frames.at(-1);
  console.log({id,variant,end:result.end,cause:last.cause,phase:last.phase,
    x:frame.player.x,y:frame.player.y,time:frame.time,successor:result.successor});
  if(variant==='continuous'&&(result.successor!=='2-11-1'||result.stages.length!==5||
      result.stages.some(s=>s.end!=='won')))throw Error('Continuous five-room passage failed');
  if(variant==='main'&&result.end!=='won')throw Error('Main browser route failed');
  if(result.reset.time||result.reset.events.some(Boolean)||result.reset.portalUses.some(Boolean)||
      JSON.stringify(result.reset.player)!==JSON.stringify(result.reset.spawn)||
      result.reset.gravity!==-1)throw Error('Reset did not restore the room');
}
console.log({passed:true,cases:results.length});

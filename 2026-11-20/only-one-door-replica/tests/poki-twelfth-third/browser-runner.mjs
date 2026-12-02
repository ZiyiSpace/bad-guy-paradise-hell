const fs=await import('node:fs/promises');
const task=await taskSpace(11),page=task.page('p2');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const config=JSON.parse(await fs.readFile('/tmp/poki-twelfth-third-browser-config.json','utf8'));
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers={input:await load('route-input'),condition:await load('route-condition')};
await page.cdp('Page.bringToFront');
await page.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await page.reload();
await page.waitForFunction(()=>window.__OOD__?.levels.find(l=>l.id==='2-11-1')
  ?.reference?.reconstructionRevision==='eleventh-20261126-r1',undefined,{timeout:10000});
await page.waitForFunction(({id,revision})=>window.__OOD__?.levels.find(l=>l.id===id)
  ?.reference?.reconstructionRevision===revision,
  {id:config.revisionId||'2-11-1',revision:config.revision||'eleventh-20261126-r1'},{timeout:10000});
const results=[];
for(const [id,variant]of config.cases){
  await page.evaluate(id=>{
    for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
      document.dispatchEvent(new KeyboardEvent('keyup',{code}));
    __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
  },id);
  await page.evaluate(({helpers,variant,successor})=>{
    const inputFor=(0,eval)('('+helpers.input+')'),done=(0,eval)('('+helpers.condition+')');
    const log=window.corridorPlay={variant,stages:[],images:{}};
    let attached;
    const release=()=>{for(const code of ['ArrowLeft','ArrowRight','ArrowUp'])
      document.dispatchEvent(new KeyboardEvent('keyup',{code}));};
    const capture=name=>requestAnimationFrame(()=>{
      log.images[name]=document.querySelector('canvas').toDataURL('image/png');
    });
    function watch(){
      const r=__OOD__.runtime;
      if(variant==='continuous'&&r.level.id===successor){
        release();log.end='won';log.successor=r.level.id;capture('successor');
        requestAnimationFrame(()=>{log.finished=true;});return;
      }
      if(r!==attached){
        attached=r;
        const original=r.step,route=structuredClone(r.level.route),held={};
        if(variant==='straight')route.splice(0,route.length,{run:'right',for:4});
        if(variant==='left-straight')route.splice(0,route.length,{run:'left',for:15});
        if(variant==='idle')route.splice(0,route.length,{for:3});
        if(variant==='stay-fourth')route.splice(6,route.length,
          {brakeX:480,jump:true,for:3});
        if(variant==='wrong-final')route.splice(12,route.length,
          {brakeX:447,jetSensor:'column-left-5',for:5});
        if(variant==='wrong-door')route.splice(5,route.length,
          {brakeX:543,jetBrakeY:366,for:5});
        if(variant==='no-jumps')route.splice(0,route.length,
          {run:'left',dir:'left',untilX:177},{holdX:177,for:0.65},{run:'right',for:15});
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
            platforms:r.platforms.map(p=>({id:p.id,x:p.x,y:p.y,w:p.w,h:p.h,solid:p.solid})),
            sensors:r.sensors.map(s=>({id:s.id,x:s.x,y:s.y,fired:s.fired,hidden:s.hidden})),
            saws:r.saws.map(s=>({id:s.id,x:s.x,y:s.y,r:s.r,alive:s.alive})),
            spikes:r.spikes.map(s=>({id:s.id,x:s.x,y:s.y,rise:s.rise,state:s.state})),
            door:{x:r.door.x,y:r.door.y,hidden:r.door.hidden},physics:{...r.physics}});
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
  },{helpers,variant,successor:config.successor||'2-12-1'});
  await page.waitForFunction(()=>corridorPlay.finished,undefined,
    {timeout:variant==='continuous'?180000:65000});
  const result=await page.evaluate(()=>structuredClone(corridorPlay));
  await fs.mkdir('/tmp/eleventh-local-raw',{recursive:true});
  for(const[name,png]of Object.entries(result.images)){
    const file=name+'-corridor-browser-'+variant+'.png';
    await fs.writeFile('/tmp/eleventh-local-raw/'+file,Buffer.from(png.split(',')[1],'base64'));
    result.images[name]=file;
  }
  result.reset=await page.evaluate(id=>{
    __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
    document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
    document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
    const q=__OOD__.runtime;
    return {time:q.time,status:q.status,player:[q.player.x,q.player.y],
      spawn:[q.level.spawn.x,q.level.spawn.y],events:q.events.map(e=>e.fired),
      spikes:q.spikes.map(s=>({id:s.id,rise:s.rise})),gravity:q.gravityDir};
  },id);
  results.push(result);
  await fs.writeFile('/tmp/eleventh-local-raw/browser-'+config.mode+'.json',
    JSON.stringify({method:'Document keyboard events in the browser animation loop; no manual stepping of gameplay routes.',
      reconstruction_revision:config.revision||'eleventh-20261126-r1',ready_for_1_to_1:false,results},null,2));
  const last=result.stages.at(-1),frame=last.frames.at(-1);
  console.log({id,variant,end:result.end,cause:last.cause,phase:last.phase,
    x:frame.player.x,y:frame.player.y,time:frame.time,successor:result.successor});
  if(variant==='continuous'&&(result.successor!==(config.successor||'2-12-1')||result.stages.length!==(config.stageCount||5)||
      result.stages.some(s=>s.end!=='won')))throw Error('Continuous five-room passage failed');
  if(variant==='main'&&result.end!=='won')throw Error('Main browser route failed');
  if(result.reset.time||result.reset.events.some(Boolean)||
      JSON.stringify(result.reset.player)!==JSON.stringify(result.reset.spawn)||
      result.reset.gravity!==1)throw Error('Reset did not restore the room');
}
console.log({passed:true,cases:results.length});

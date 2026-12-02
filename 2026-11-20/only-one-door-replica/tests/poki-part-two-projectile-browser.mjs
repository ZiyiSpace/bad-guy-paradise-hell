const fs = await import('node:fs/promises'), t = await taskSpace(4), p = t.page('p8');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load = async name => (await fs.readFile(root+'/tests/'+name+'.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers = {input:await load('route-input'),condition:await load('route-condition')};
const config = JSON.parse(await fs.readFile('/tmp/projectile-browser-config.json','utf8'));
await p.cdp('Page.bringToFront');
await p.reload();
await p.waitForFunction(()=>window.__OOD__?.levels.find(l=>l.id==='2-7-5')?.launchPads,undefined,{timeout:10000});
const results = config.appendResults ?
  JSON.parse(await fs.readFile(root+'/tests/poki-part-two-projectile-browser-'+config.mode+'.json','utf8')).results
    .filter(r=>!config.cases.some(([id])=>r.stages[0].id===id)) : [];
for (const [id,variant] of config.cases) {
  await p.evaluate(id=>{
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
    __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
  },id);
  await p.evaluate(({helpers,variant})=>{
    const inputFor=(0,eval)('('+helpers.input+')'),done=(0,eval)('('+helpers.condition+')');
    const log=window.projectilePlay={variant,stages:[],images:{}};
    const release=()=>{for(const code of ['ArrowLeft','ArrowRight','KeyW'])
      document.dispatchEvent(new KeyboardEvent('keyup',{code}));};
    let attached;
    function watch(){
      const r=__OOD__.runtime;
      if(variant==='continuous'&&r.level.id==='2-8-1'){
        release();log.end='won';log.successor=r.level.id;
        requestAnimationFrame(()=>{log.images.successor=document.querySelector('canvas').toDataURL('image/png');log.finished=true;});
        return;
      }
      if(r!==attached){
        attached=r;
        const original=r.step,route=structuredClone(r.level.route),held={};
        if(variant==='straight')route.splice(0,route.length,{run:'right',untilX:999});
        if(variant==='early-lower')route.splice(16,route.length-16,{run:'right',untilX:999});
        if(variant==='direct-wall')route.splice(5,route.length-5,{run:'right',untilX:999});
        if(variant==='old-gap')route.splice(6,route.length-6,{run:'left',dir:'left',untilX:222},{untilGround:true},{for:4});
        if(variant==='false-gap')route.splice(10,route.length-10,{for:1.5});
        if(variant==='old-door')route[13]={run:'right',untilX:999};
        if(variant==='early-button')route.splice(0,route.length,{run:'left',dir:'left',untilX:264},{for:7});
        if(variant==='no-stair-jumps')route.splice(11,route.length-11,{run:'left',dir:'left',untilX:0});
        if(variant==='wrong-button')route.splice(0,route.length,{run:'right',untilX:804},{for:4});
        if(variant==='skip-third')route.splice(9,route.length-9,{run:'right',untilX:477},{holdX:474,for:10});
        if(variant==='central-pad')route[9]={run:'left',dir:'left',untilX:225};
        const stage={id:r.level.id,phase:0,elapsed:0,frames:[],route};log.stages.push(stage);
        const capture=name=>{
          const key=r.level.id+'-'+name;if(log.images[key])return;
          requestAnimationFrame(()=>{log.images[key]=document.querySelector('canvas').toDataURL('image/png');});
        };
        capture('initial');
        r.step=function(dt,input){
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
            shots:r.projectiles.map(b=>({...b})),impacts:{...r.projectileImpacts},sequence:r.projectileSequenceStep,
            sensors:r.sensors.map(s=>({id:s.id,fired:s.fired,hidden:s.hidden})),
            platforms:r.platforms.map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,h:q.h,alive:q.alive,solid:q.solid})),
            pits:r.pits.map(q=>({id:q.id,left:q.left,right:q.right,top:q.top,bottom:q.bottom})),
            events:r.events.map(e=>e.fired),door:{...r.door}});
          stage.elapsed+=dt;
          if(done(r,phase,stage.elapsed)){capture('phase-'+stage.phase);stage.phase++;stage.elapsed=0;}
          if(r.status!=='playing'||r.time>55||variant!=='main'&&variant!=='continuous'&&stage.phase>=route.length){
            stage.end=r.status;stage.cause=r.deathCause;capture('end');r.step=original;release();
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
  await p.waitForFunction(()=>projectilePlay.finished,undefined,{timeout:variant==='continuous'?150000:65000});
  const result=await p.evaluate(()=>structuredClone(projectilePlay));
  for(const[name,png]of Object.entries(result.images)){
    const file=name+'-projectile-browser-'+variant+'.png';
    await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
  }
  results.push(result);
  await fs.writeFile(root+'/tests/poki-part-two-projectile-browser-'+config.mode+'.json',JSON.stringify({
    method:'Document keyboard input in the running browser animation loop. Observation wrapper; no manual physics stepping.',
    ready_for_1_to_1:false,results},null,2));
  const stage=result.stages.at(-1),last=stage.frames.at(-1);
  console.log({id,variant,end:result.end,cause:stage.cause,time:last.time,phase:stage.phase,x:last.player.x,y:last.player.y});
  if(variant==='main'&&result.end!=='won')throw Error('Main browser route failed');
  if(variant==='continuous'&&(result.successor!=='2-8-1'||result.stages.length!==5||result.stages.some(s=>s.end!=='won')))
    throw Error('Five-room automatic chain failed');
  if(variant!=='continuous'){
    const reset=await p.evaluate(id=>{
      const altered=__OOD__.runtime.level.id===id;
      if(!altered)__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
      const r=__OOD__.runtime;
      document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
      document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
      return {id:r.level.id,fromTestedRoom:altered,beforeTime:r.time,beforeStatus:r.status,
        currentId:__OOD__.runtime.level.id,time:__OOD__.runtime.time,
        shots:__OOD__.runtime.projectiles.length,sequence:__OOD__.runtime.projectileSequenceStep,
        impacts:__OOD__.runtime.projectileImpacts,player:[__OOD__.runtime.player.x,__OOD__.runtime.player.y],
        spawn:[r.level.spawn.x,r.level.spawn.y],events:__OOD__.runtime.events.map(e=>e.fired),
        platforms:__OOD__.runtime.platforms.map(q=>[q.x,q.y,q.w,q.h]),
        sourcePlatforms:r.level.platforms.map(q=>[q.x,q.y,q.w,q.h])};
    },id);
    if(reset.time||reset.shots||reset.sequence||Object.keys(reset.impacts).length||reset.events.some(Boolean)||
      JSON.stringify(reset.player)!==JSON.stringify(reset.spawn)||
      JSON.stringify(reset.platforms)!==JSON.stringify(reset.sourcePlatforms))throw Error('R did not restore room');
    result.reset=reset;
    await fs.writeFile(root+'/tests/poki-part-two-projectile-browser-'+config.mode+'.json',
      JSON.stringify({ready_for_1_to_1:false,results},null,2));
  }
}
console.log({passed:true,mode:config.mode,cases:results.length});

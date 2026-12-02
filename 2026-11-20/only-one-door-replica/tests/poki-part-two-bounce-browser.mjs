const fs = await import('node:fs/promises'), task = await taskSpace(4), page = task.page('p8');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load = async name => (await fs.readFile(root+'/tests/'+name+'.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers = {input:await load('route-input'),condition:await load('route-condition')};
const config = JSON.parse(await fs.readFile('/tmp/bounce-browser-config.json','utf8'));
await page.cdp('Page.bringToFront');
await page.reload();
await page.waitForFunction(()=>window.__OOD__?.levels.find(l=>l.id==='2-8-3')?.automaticBounce,
  undefined,{timeout:10000});
const results=[];
for (const [id,variant] of config.cases) {
  await page.evaluate(id=>{
    for(const code of ['ArrowLeft','ArrowRight','KeyW']) document.dispatchEvent(new KeyboardEvent('keyup',{code}));
    __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
  },id);
  await page.evaluate(({helpers,variant,successor})=>{
    const inputFor=(0,eval)('('+helpers.input+')'),done=(0,eval)('('+helpers.condition+')');
    const log=window.bouncePlay={variant,stages:[],images:{}};
    const release=()=>{for(const code of ['ArrowLeft','ArrowRight','KeyW'])
      document.dispatchEvent(new KeyboardEvent('keyup',{code}));};
    let attached;
    function watch(){
      const r=__OOD__.runtime;
      const chainEnd=successor;
      if(variant==='continuous'&&r.level.id===chainEnd){
        release();log.end='won';log.successor=r.level.id;
        requestAnimationFrame(()=>{log.images.successor=document.querySelector('canvas').toDataURL('image/png');log.finished=true;});
        return;
      }
      if(r!==attached){
        attached=r;
        const original=r.step,route=structuredClone(r.level.route),held={};
        if(variant==='straight')route.splice(0,route.length,{run:'right',untilX:999});
        if(variant==='early-last')route.splice(10,route.length-10,{run:'right',for:4});
        if(variant==='wrong-first')route.splice(0,route.length,{holdX:186,for:4});
        if(variant==='skip-left')route.splice(1,route.length-1,{holdX:798,for:4});
        if(variant==='direct-left')route.splice(7,route.length-7,{run:'left',dir:'left',untilX:-99});
        if(variant==='manual-jump')route.splice(7,route.length-7,{run:'left',dir:'left',jump:true,untilX:-99});
        if(variant==='idle'||variant==='held-jump')route.splice(0,route.length,{jump:variant==='held-jump',for:3});
        if(variant==='shaft-idle')route.splice(0,route.length,{for:25});
        if(variant==='shaft-no-shift')route.splice(6,2,
          {holdX:300,untilY:{to:294,compare:'gte',falling:true,xRange:[285,309]}});
        if(variant==='late-third')route.splice(6,2,
          {holdX:336,untilGroundAtX:336},
          {holdX:372,jumpFor:0.04,untilY:{to:114,compare:'lte',falling:true}});
        if(variant==='stop-central')route.splice(8,1,{holdX:426,untilGroundAtX:426});
        if(variant==='open-sky')route.splice(0,route.length,{for:0.1},{jump:true,for:4});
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
            bounce:{...r.automaticBounce},sensors:r.sensors.map(s=>({id:s.id,fired:s.fired,hidden:s.hidden})),
            events:r.events.map(e=>e.fired),pits:r.pits.map(q=>({id:q.id,left:q.left,right:q.right,top:q.top,bottom:q.bottom})),
            hazards:r.crushers.map(q=>({id:q.id,x:q.x,y:q.y,alive:q.alive})),
            platforms:r.platforms.map(q=>({id:q.id,x:q.x,y:q.y,solid:q.solid})),door:{...r.door}});
          stage.elapsed+=dt;
          if(done(r,phase,stage.elapsed)){capture('phase-'+stage.phase);stage.phase++;stage.elapsed=0;}
          if(r.status!=='playing'||r.time>55||
              variant!=='main'&&variant!=='continuous'&&stage.phase>=route.length){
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
  },{helpers,variant,successor:config.successor||'2-8-4'});
  await page.waitForFunction(()=>bouncePlay.finished,undefined,{timeout:variant==='continuous'?90000:60000});
  const result=await page.evaluate(()=>structuredClone(bouncePlay));
  for(const[name,png]of Object.entries(result.images)){
    const file=name+'-bounce-browser-'+variant+'.png';
    await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
  }
  if(variant!=='continuous'){
    result.reset=await page.evaluate(id=>{
      const r=__OOD__.runtime,same=r.level.id===id;
      const before={time:r.time,status:r.status};
      if(!same)__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
      document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
      document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
      const now=__OOD__.runtime;
      return {fromTestedRoom:same,before,time:now.time,status:now.status,
        player:[now.player.x,now.player.y],spawn:[now.level.spawn.x,now.level.spawn.y],
        bounce:now.automaticBounce,initialBounce:now.level.automaticBounce?.height,
        events:now.events.map(e=>e.fired),sensors:now.sensors.map(s=>({id:s.id,fired:s.fired,hidden:s.hidden})),
        sourceSensors:now.level.sensors.map(s=>({id:s.id,fired:false,hidden:!!s.hidden})),
        hazards:now.crushers.map(q=>({id:q.id,alive:q.alive,x:q.x})),
        sourceHazards:(now.level.crushers||[]).map(q=>({id:q.id,alive:q.alive!==false,x:q.x})),
        pits:now.pits.map(q=>[q.left,q.right,q.enabled]),
        sourcePits:(now.level.pits||[]).map(q=>[q.x,q.x+q.w,q.open!==false]),
        platforms:now.platforms.map(q=>[q.id,q.x,q.y,q.solid]),
        sourcePlatforms:now.level.platforms.map(q=>[q.id,q.x,q.y,q.solid!==false])};
    },id);
  }
  results.push(result);
  await fs.writeFile(root+'/tests/poki-part-two-bounce-browser-'+config.mode+'.json',JSON.stringify({
    method:'Document keyboard events in the current browser animation loop; no manual stepping.',
    ready_for_1_to_1:false,results},null,2));
  const stage=result.stages.at(-1),last=stage.frames.at(-1);
  console.log({id,variant,end:result.end,cause:stage.cause,time:last.time,phase:stage.phase,
    x:last.player.x,y:last.player.y,successor:result.successor});
  if(variant==='main'&&result.end!=='won')throw Error('Main browser route failed');
  if(variant==='open-sky'&&!stage.frames.some(f=>f.player.y<390))
    throw Error('Open-sky probe did not initiate its jump');
  if(variant==='continuous'&&(result.successor!==(config.successor||'2-8-4')||
      result.stages.length!==(config.chainLength||3)||
      result.stages.some(s=>s.end!=='won')))throw Error('Automatic room chain failed');
  if(result.reset){
    const q=result.reset;
    if(!q.fromTestedRoom||q.time||q.bounce&&(q.bounce.count||q.bounce.height!==q.initialBounce)||
        q.events.some(Boolean)||JSON.stringify(q.player)!==JSON.stringify(q.spawn)||
        JSON.stringify(q.sensors)!==JSON.stringify(q.sourceSensors)||
        JSON.stringify(q.hazards)!==JSON.stringify(q.sourceHazards)||
        JSON.stringify(q.pits)!==JSON.stringify(q.sourcePits)||
        JSON.stringify(q.platforms)!==JSON.stringify(q.sourcePlatforms))throw Error('R reset failed');
  }
}
console.log({passed:true,mode:config.mode,cases:results.length});

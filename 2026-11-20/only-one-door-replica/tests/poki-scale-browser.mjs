const t=await taskSpace(6),p=t.page('p5'),fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const source=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const code={condition:await source('route-condition'),input:await source('route-input')};
await p.cdp('Page.bringToFront');await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
const results=[];
try{
  for(let stage=1;stage<=5;stage++){
    const id='1-9-'+stage;
    await p.evaluate(id=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id)),id);
    const png=await p.evaluate(async()=>{
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      return document.querySelector('canvas').toDataURL('image/png');
    });
    await fs.writeFile(root+'/tests/'+id+'-scale-start.png',Buffer.from(png.split(',')[1],'base64'));
    await p.evaluate(code=>{
      const done=(0,eval)('('+code.condition+')'),inputFor=(0,eval)('('+code.input+')');
      const r=__OOD__.runtime,step=r.step,held={};
      const log=window.scaleCheck={id:r.level.id,phase:0,elapsed:0,frames:[],images:[],seen:[],recoveries:0};
      r.step=function(dt,input){
        const phase=r.level.route[log.phase],playing=r.status==='playing';
        const desired=playing&&phase?inputFor(r,phase,log.elapsed):{};
        for(const [name,code] of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
          if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
            if(held[name]&&desired[name]&&!input[name])log.recoveries++;
            document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));
            held[name]=desired[name];
          }
        }
        step.call(r,dt,input);
        const fired=r.sensors.filter(s=>s.fired).map(s=>s.id);
        for(const id of fired)if(!log.seen.includes(id)){
          log.seen.push(id);log.images.push({id,png:document.querySelector('canvas').toDataURL('image/png')});
        }
        if(log.frames.length%6===0||log.lastPhase!==log.phase){
          log.frames.push({time:r.time,phase:log.phase,player:{...r.player},buttons:fired,
            bounces:r.pads.map(p=>({id:p.id,count:p.bounceCount}))});
          log.lastPhase=log.phase;
        }else log.frames.push({time:r.time});
        if(!phase||!playing)return;
        log.elapsed+=dt;
        if(done(r,phase,log.elapsed)){log.phase++;log.elapsed=0;}
        if(r.status!=='playing')log.end=r.status;
      };
    },code);
    await p.waitForFunction(()=>window.scaleCheck.end,undefined,{timeout:20000});
    const result=await p.evaluate(()=>({...scaleCheck,cause:__OOD__.runtime.deathCause,
      completed:!!__OOD__.save.completed[scaleCheck.id]}));
    for(const image of result.images){
      image.file=result.id+'-'+image.id+'.png';
      await fs.writeFile(root+'/tests/'+image.file,Buffer.from(image.png.split(',')[1],'base64'));delete image.png;
    }
    results.push(result);
    const end=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/png'));
    await fs.writeFile(root+'/tests/'+id+'-scale-end.png',Buffer.from(end.split(',')[1],'base64'));
    console.log({id,end:result.end,completed:result.completed,buttons:result.seen});
    if(result.end!=='won'||!result.completed)throw Error('Visible scale route failed '+id);
    const expected=[['tall-button','short-button','giant-button'],
      ['grow-left','tiny-ceiling','grow-right','restore-middle'],
      ['narrow-top','wide-bottom','restore-top'],['wide-first','wide-second'],
      ['small-entry','middle-top','left-top','right-top']][stage-1];
    if(JSON.stringify(result.seen)!==JSON.stringify(expected))throw Error('Skipped source button '+id);
  }
}finally{
  await fs.writeFile(root+'/tests/poki-scale-browser.json',JSON.stringify({results,
    method:'Visible Chromium application loop; DOM keyboard events; wrapped step observes route phases, no manual stepping',
    ready_for_1_to_1:false},null,2)+'\n');
}

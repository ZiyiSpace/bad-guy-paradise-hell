const t = await taskSpace(6), p = t.page('p5'), fs = await import('node:fs/promises');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const functionSource = async name => (await fs.readFile(root+'/tests/'+name+'.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const code = {condition:await functionSource('route-condition'),input:await functionSource('route-input')};
await p.cdp('Page.bringToFront');
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
const results = [];
try {
  for(let stage=1;stage<=5;stage++) {
    const id='1-8-'+stage;
    await p.evaluate(id=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id)),id);
    const saveCanvas = async suffix => {
      const png=await p.evaluate(async()=>{
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        return document.querySelector('canvas').toDataURL('image/png');
      });
      await fs.writeFile(root+'/tests/'+id+'-portal-'+suffix+'.png',Buffer.from(png.split(',')[1],'base64'));
    };
    await saveCanvas('start');
    await p.evaluate(code=>{
      const done=(0,eval)('('+code.condition+')'),inputFor=(0,eval)('('+code.input+')');
      const r=__OOD__.runtime,step=r.step,held={};
      const log=window.portalCheck={id:r.level.id,phase:0,elapsed:0,entries:[],last:null,inputRecoveries:0};
      r.step=function(dt,input) {
        const phase=r.level.route[log.phase],playing=r.status==='playing';
        const desired=playing&&phase?inputFor(r,phase,log.elapsed):{};
        for(const [name,code] of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})) {
          if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])) {
            if(held[name]&&desired[name]&&!input[name])log.inputRecoveries++;
            document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));
            held[name]=desired[name];
          }
        }
        step.call(r,dt,input);
        if(r.lastPortal?.time!==log.last) {
          log.last=r.lastPortal?.time;
          if(r.lastPortal)log.entries.push({...r.lastPortal});
        }
        if(!phase||!playing)return;
        log.elapsed+=dt;
        if(done(r,phase,log.elapsed)){log.phase++;log.elapsed=0;}
        if(r.status!=='playing')log.end=r.status;
      };
    },code);
    await p.waitForFunction(()=>window.portalCheck.end,undefined,{timeout:15000});
    const result=await p.evaluate(()=>({...portalCheck,cause:__OOD__.runtime.deathCause,
      completed:!!__OOD__.save.completed[portalCheck.id]}));
    results.push(result);await saveCanvas('end');
    console.log({id,end:result.end,completed:result.completed,entries:result.entries.map(p=>p.id)});
    if(result.end!=='won'||!result.completed)throw Error('Portal route failed '+id);
  }
} finally {
  await fs.writeFile(root+'/tests/poki-portals-browser.json',JSON.stringify({results,
    method:'Visible Chromium application loop and DOM keyboard events; wrapper observes route phases, no manual stepping',
    parity:'Mechanic and solution checks; exact source parameters remain uncalibrated'},null,2)+'\n');
}

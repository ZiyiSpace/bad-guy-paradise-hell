const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const p=(await taskSpace(13)).page('p2');
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
if(!await p.evaluate(()=>__OOD__.levels.find(l=>l.id==='3-1-2').saws.length===8))
  throw Error('Browser did not load the rebuilt second stage');
await p.evaluate(()=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='3-1-2')));
await p.click('loc=css:canvas',{label:'play rebuilt shaft stage'});
await p.keyboard.down('ArrowRight');
await p.waitForFunction(()=>__OOD__.runtime.player.x>838,undefined,{timeout:3000});
await p.keyboard.up('ArrowRight');
const moved=await p.evaluate(()=>({x:__OOD__.runtime.player.x,status:__OOD__.runtime.status}));
await p.keyboard.down('Space');
await p.waitForFunction(()=>__OOD__.runtime.player.y<65,undefined,{timeout:3000});
await p.keyboard.up('Space');
const jumped=await p.evaluate(()=>({y:__OOD__.runtime.player.y,status:__OOD__.runtime.status}));
await p.keyboard.press('r');
await p.waitForFunction(()=>Math.abs(__OOD__.runtime.player.x-834)<2,undefined,{timeout:3000});
const reset=await p.evaluate(()=>({x:__OOD__.runtime.player.x,status:__OOD__.runtime.status}));
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers={input:await load('route-input'),condition:await load('route-condition')};
await p.evaluate(code=>{
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='3-1-2'));
  const r=__OOD__.runtime,step=r.step,held={};
  const inputFor=(0,eval)('('+code.input+')'),done=(0,eval)('('+code.condition+')');
  const log=window.thirdSecondCheck={phase:0,elapsed:0,id:r.level.id,frames:[],images:{}};
  const capture=name=>{if(!log.images[name])
    log.images[name]=document.querySelector('canvas').toDataURL('image/png');};
  requestAnimationFrame(()=>capture('start'));
  r.step=function(dt,input){
    const part=r.level.route[log.phase]||{},desired=r.status==='playing'?inputFor(r,part,log.elapsed):{};
    for(const [name,code] of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'Space'})){
      if(!!held[name]!==!!desired[name]){
        document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',
          {code,bubbles:true,cancelable:true}));held[name]=desired[name];
      }
    }
    step.call(r,dt,input);
    log.frames.push({time:r.time,phase:log.phase,status:r.status,x:r.player.x,y:r.player.y,
      input:{...input}});
    if(r.player.y>150&&r.player.y<260)requestAnimationFrame(()=>capture('ladder'));
    if(r.player.y>290)requestAnimationFrame(()=>capture('bottom'));
    if(r.findById('hidden-block').solid)requestAnimationFrame(()=>capture('block'));
    log.elapsed+=dt;
    if(done(r,part,log.elapsed+1e-9)){log.phase++;log.elapsed=0;}
    if(r.status!=='playing'||r.time>15){
      log.end=r.status;requestAnimationFrame(()=>capture('end'));
    }
  };
},helpers);
await p.waitForFunction(()=>thirdSecondCheck.end,undefined,{timeout:25000});
await p.waitForFunction(()=>thirdSecondCheck.images.end,undefined,{timeout:3000});
const result=await p.evaluate(()=>({...thirdSecondCheck,
  cause:__OOD__.runtime.deathCause,completed:!!__OOD__.save.completed['3-1-2']}));
for(const [name,png] of Object.entries(result.images)){
  const file='3-1-2-measured-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));
  result.images[name]=file;
}
Object.assign(result,{native:{moved,jumped,reset},
  method:'Native movement, Space jump and R reset; browser animation with DOM keyboard route. No manual physics stepping.',
  referenceComplete:false});
await fs.writeFile(root+'/tests/poki-third-second-browser.json',JSON.stringify(result,null,2));
console.log({end:result.end,cause:result.cause,completed:result.completed,
  native:result.native,images:result.images});
if(result.end!=='won'||!result.completed)throw Error('Rebuilt second stage browser route failed');
await p.evaluate(()=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='1-1-1')));
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});

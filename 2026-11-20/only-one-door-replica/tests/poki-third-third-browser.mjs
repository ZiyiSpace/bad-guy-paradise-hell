const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const p=(await taskSpace(13)).page('p2');
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
if(!await p.evaluate(()=>__OOD__.levels.find(l=>l.id==='3-1-3').saws.length===12))
  throw Error('Browser did not load the rebuilt third stage');
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers={input:await load('route-input'),condition:await load('route-condition')};
await p.evaluate(()=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='3-1-3')));
await p.click('loc=css:canvas',{label:'play rebuilt double ring stage'});
const keys={left:['ArrowLeft',37],right:['ArrowRight',39],jump:['Space',32]};
const send=async(name,down)=>{
  const [code,n]=keys[name];
  await p.cdp('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,
    key:code==='Space'?' ':code,windowsVirtualKeyCode:n,nativeVirtualKeyCode:n});
};
for(const name of Object.keys(keys))await send(name,false);
await p.evaluate(code=>{
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='3-1-3'));
  const inputFor=(0,eval)('('+code.input+')'),done=(0,eval)('('+code.condition+')');
  const log=window.thirdThirdCheck={phase:0,elapsed:0,lastTime:0,id:'3-1-3',
    frames:[],images:{},inputAudit:[]};
  const audit=e=>log.inputAudit.push({type:e.type,code:e.code,trusted:e.isTrusted});
  document.addEventListener('keydown',audit,true);
  document.addEventListener('keyup',audit,true);
  const capture=name=>{if(!log.images[name])
    log.images[name]=document.querySelector('canvas').toDataURL('image/png');};
  window.thirdThirdAdvance=async held=>{
    for(let frame=0;frame<10;frame++){
      await new Promise(requestAnimationFrame);
      const r=__OOD__.runtime,part=r.level.route[log.phase]||{};
      log.elapsed+=Math.max(0,r.time-log.lastTime);log.lastTime=r.time;
      if(done(r,part,log.elapsed+1e-9)){log.phase++;log.elapsed=0;}
      const desired=r.status==='playing'?inputFor(r,r.level.route[log.phase]||{},log.elapsed):{};
      log.frames.push({time:r.time,phase:log.phase,status:r.status,
        x:r.player.x,y:r.player.y,door:{x:r.door.x,y:r.door.y},input:desired});
      if(!log.images.start)capture('start');
      if(log.phase===3)capture('wait');
      if(r.status!=='playing'||r.time>12){
        log.end=r.status;capture('end');return {stop:true,held:[]};
      }
      const next=Object.keys(keysInPage).filter(name=>desired[name]).sort();
      if(next.join(',')!==held.join(','))return {held:next};
    }
    return {held};
  };
  const keysInPage={left:1,right:1,jump:1};
  window.thirdThirdFinish=()=>{
    document.removeEventListener('keydown',audit,true);
    document.removeEventListener('keyup',audit,true);
    return {...log,cause:__OOD__.runtime.deathCause,
      completed:!!__OOD__.save.completed['3-1-3']};
  };
},helpers);
let held=[];
try{
  for(let calls=0;calls<800;calls++){
    const step=await p.evaluate(h=>thirdThirdAdvance(h),held);
    for(const name of held)if(!step.held.includes(name))await send(name,false);
    for(const name of step.held)if(!held.includes(name))await send(name,true);
    held=step.held;
    if(step.stop)break;
  }
}finally{for(const name of Object.keys(keys))await send(name,false);}
const result=await p.evaluate(()=>thirdThirdFinish());
for(const [name,png] of Object.entries(result.images)){
  const file='3-1-3-measured-native-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));
  result.images[name]=file;
}
Object.assign(result,{method:'Continuous native trusted keyboard route in the production browser loop; no DOM key route or manual physics stepping.',
  referenceComplete:false});
await fs.writeFile(root+'/tests/poki-third-third-browser.json',JSON.stringify(result,null,2));
console.log({end:result.end,cause:result.cause,completed:result.completed,
  trusted:result.inputAudit.filter(e=>e.trusted).length,total:result.inputAudit.length,
  images:result.images});
if(result.end!=='won'||!result.completed||!result.inputAudit.every(e=>e.trusted))
  throw Error('Rebuilt third stage native browser route failed');
await p.evaluate(()=>__OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='1-1-1')));
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});

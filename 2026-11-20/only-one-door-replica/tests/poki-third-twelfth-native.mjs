const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const session=JSON.parse(await fs.readFile('/tmp/poki-browser-session.json','utf8'));
const p=(await taskSpace(session.taskSpaceId)).page(session.local);
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
const asFunction=code=>code.replace(/^\/\*[\s\S]*?\*\//,'').replace('module.exports = ','').trim().replace(/;$/,'');
const condition=asFunction(await fs.readFile(root+'tests/route-condition.js','utf8'));
const input=asFunction(await fs.readFile(root+'tests/route-input.js','utf8'));
const stages=JSON.parse(await fs.readFile(root+'tests/poki-twelfth-native-stages.json','utf8'));
const held=new Set(),codes={ArrowLeft:37,ArrowRight:39,Space:32};
const send=async(code,down)=>{
  await p.cdp('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,
    key:code==='Space'?' ':code,windowsVirtualKeyCode:codes[code],nativeVirtualKeyCode:codes[code]});
  if(down)held.add(code);else held.delete(code);
};
try {
  for(const stage of stages) {
    await p.evaluate(({stage,condition,input})=>{
      __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='3-12-'+stage));
      document.querySelector('canvas').focus();
      const log=window.__twelfthNative={phase:0,started:0,trace:[],audit:[],
        done:(0,eval)('('+condition+')'),input:(0,eval)('('+input+')')};
      log.listener=e=>log.audit.push({type:e.type,code:e.code,trusted:e.isTrusted});
      window.addEventListener('keydown',log.listener,true);
      window.addEventListener('keyup',log.listener,true);
      log.read=()=>{
        const r=__OOD__.runtime;
        if(r.status!=='playing'||r.time>100||r.time-log.started>18)
          return {end:r.status,cause:r.deathCause,time:r.time,phase:log.phase,level:r.level.id};
        while(log.phase<r.level.route.length&&log.done(r,r.level.route[log.phase],r.time-log.started+1e-9)) {
          log.trace.push({phase:log.phase,time:r.time,player:{...r.player},
            events:r.events.map(e=>e.fired),
            blocks:r.platforms.filter(p=>p.kind==='companion').map(p=>({
              id:p.id,x:p.x,y:p.y,w:p.w,h:p.h,alive:p.alive}))});
          log.phase++;log.started=r.time;
        }
        const keys=log.input(r,r.level.route[log.phase]||{},r.time-log.started);
        return {keys:[...(keys.left?['ArrowLeft']:[]),...(keys.right?['ArrowRight']:[]),
          ...(keys.jump?['Space']:[])],phase:log.phase};
      };
    },{stage,condition,input});
    let last=await p.evaluate(()=>__twelfthNative.read());
    while(!last.end) {
      for(const code of [...held])if(!last.keys.includes(code))await send(code,false);
      for(const code of last.keys)if(!held.has(code))await send(code,true);
      last=await p.evaluate(async previous=>{
        for(let i=0;i<180;i++) {
          await new Promise(requestAnimationFrame);
          const next=__twelfthNative.read();
          if(next.end||JSON.stringify(next.keys)!==JSON.stringify(previous.keys))return next;
        }
        return __twelfthNative.read();
      },last);
    }
    for(const code of [...held])await send(code,false);
    const result=await p.evaluate(last=>{
      const r=__OOD__.runtime,log=__twelfthNative;
      window.removeEventListener('keydown',log.listener,true);
      window.removeEventListener('keyup',log.listener,true);
      return {...last,player:{...r.player},events:r.events.map(e=>({fired:e.fired,at:e.firedAt})),
        trace:log.trace,audit:log.audit,png:document.querySelector('canvas').toDataURL('image/png'),
        method:'Current local browser animation loop and trusted native keyboard. Ordinary level selection; no manual physics steps or world mutation during the route.',
        originalNativeEquivalenceVerified:false};
    },last);
    const stamp=Date.now(),prefix='poki-third-twelfth-'+stage+'-native-'+stamp;
    result.finalImage=prefix+'.png';
    await fs.writeFile(root+'tests/'+result.finalImage,Buffer.from(result.png.split(',')[1],'base64'));
    delete result.png;
    await fs.writeFile(root+'tests/'+prefix+'.json',JSON.stringify(result,null,2));
    console.log({level:result.level,end:result.end,time:result.time,phase:result.phase,
      events:result.events.filter(e=>e.fired).length,audit:result.audit.length,
      allTrusted:result.audit.every(e=>e.trusted),finalImage:result.finalImage});
    if(result.end!=='won'||!result.audit.length||result.audit.some(e=>!e.trusted))
      throw Error('Native route failed for '+result.level);
  }
} finally {
  for(const code of [...held])await send(code,false);
  await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});
}

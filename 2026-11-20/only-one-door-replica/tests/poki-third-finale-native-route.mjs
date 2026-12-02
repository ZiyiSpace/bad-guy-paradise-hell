const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const session=JSON.parse(await fs.readFile('/tmp/poki-browser-session.json','utf8'));
const p=(await taskSpace(session.taskSpaceId)).page(session.local);
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
const condition=(await fs.readFile(root+'tests/route-condition.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').replace('module.exports = ','').trim().replace(/;$/,'');
await p.evaluate(condition=>{
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='3-8-final'));
  document.querySelector('canvas').focus();
  window.__nativeFinale={phase:0,started:0,trace:[],audit:[],images:[],
    done:(0,eval)('('+condition+')')};
  __nativeFinale.listener=e=>__nativeFinale.audit.push({type:e.type,code:e.code,trusted:e.isTrusted});
  window.addEventListener('keydown',__nativeFinale.listener,true);
  window.addEventListener('keyup',__nativeFinale.listener,true);
  __nativeFinale.read=()=>{
    const log=__nativeFinale,r=__OOD__.runtime;
    if(r.status!=='playing'||r.time>80)return {end:r.status,cause:r.deathCause,time:r.time,
      phase:log.phase,player:{...r.player},level:r.level.id};
    let part=r.level.route[log.phase]||{};
    if(log.done(r,part,r.time-log.started+1e-9)){
      log.trace.push({phase:log.phase,time:r.time,player:{...r.player}});
      log.images.push({phase:log.phase,png:document.querySelector('canvas').toDataURL('image/png')});
      log.phase++;log.started=r.time;part=r.level.route[log.phase]||{};
    }
    let left=part.run==='left',right=part.run==='right';
    if(part.holdX!==undefined){
      left=r.player.x>part.holdX+4;right=r.player.x<part.holdX-4;
    }
    return {keys:[...(left?['ArrowLeft']:[]),...(right?['ArrowRight']:[]),
      ...(part.jump||part.hop?['Space']:[])],phase:log.phase};
  };
},condition);
const held=new Set(),keyCodes={ArrowLeft:37,ArrowRight:39,Space:32};
const send=async(code,down)=>{
  await p.cdp('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code,
    key:code==='Space'?' ':code,windowsVirtualKeyCode:keyCodes[code],nativeVirtualKeyCode:keyCodes[code]});
  if(down)held.add(code);else held.delete(code);
};
let result,last;
try{
  last=await p.evaluate(()=>__nativeFinale.read());
  while(!last.end){
    const desired=last.keys;
    for(const code of [...held])if(!desired.includes(code))await send(code,false);
    for(const code of desired)if(!held.has(code))await send(code,true);
    last=await p.evaluate(async previous=>{
      for(let i=0;i<240;i++){
        await new Promise(requestAnimationFrame);
        const next=__nativeFinale.read();
        if(next.end||JSON.stringify(next.keys)!==JSON.stringify(previous.keys))return next;
      }
      return __nativeFinale.read();
    },last);
  }
  result=await p.evaluate(last=>({
    ...last,trace:__nativeFinale.trace,audit:__nativeFinale.audit,images:__nativeFinale.images,
    png:document.querySelector('canvas').toDataURL('image/png'),
    method:'Actual local animation loop and trusted native keyboard. No manual runtime steps or world mutation after normal level selection.'
  }),last);
}finally{
  for(const code of [...held])await send(code,false);
  await p.evaluate(()=>{
    window.removeEventListener('keydown',__nativeFinale.listener,true);
    window.removeEventListener('keyup',__nativeFinale.listener,true);
  });
  await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});
}
const stamp=Date.now();
for(const image of result.images){
  image.file='3-8-final-native-route-'+stamp+'-phase-'+image.phase+'.png';
  await fs.writeFile(root+'tests/'+image.file,Buffer.from(image.png.split(',')[1],'base64'));
  delete image.png;
}
result.finalImage='3-8-final-native-route-'+stamp+'-end.png';
await fs.writeFile(root+'tests/'+result.finalImage,Buffer.from(result.png.split(',')[1],'base64'));
delete result.png;
await fs.writeFile(root+'tests/poki-third-finale-native-route-'+stamp+'.json',JSON.stringify(result,null,2));
console.log({end:result.end,cause:result.cause,phase:result.phase,time:result.time,
  player:result.player,audit:result.audit.length,allTrusted:result.audit.every(e=>e.trusted),
  finalImage:result.finalImage});
if(result.end!=='won')throw Error('Native finale route did not win');

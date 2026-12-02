const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const p=(await taskSpace(17)).page('p2');
await p.cdp('Page.bringToFront');await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
await p.evaluate(()=>{
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='3-8-final'));
  document.querySelector('canvas').focus();
  window.__finalNativeAudit=[];
  window.__finalNativeListener=e=>__finalNativeAudit.push({code:e.code,type:e.type,trusted:e.isTrusted});
  window.addEventListener('keydown',__finalNativeListener,true);
  window.addEventListener('keyup',__finalNativeListener,true);
});
const held=new Set(),codes={ArrowRight:39,Space:32,KeyR:82};
const send=async(k,down)=>{
  await p.cdp('Input.dispatchKeyEvent',{type:down?'keyDown':'keyUp',code:k,
    key:k==='Space'?' ':k==='KeyR'?'r':k,windowsVirtualKeyCode:codes[k],nativeVirtualKeyCode:codes[k]});
  if(down)held.add(k);else held.delete(k);
};
const wait=async n=>p.evaluate(async n=>{for(let i=0;i<n;i++)await new Promise(requestAnimationFrame)},n);
const capture=async name=>{
  const q=await p.evaluate(()=>{
    const r=__OOD__.runtime;
    return {id:r.level.id,status:r.status,player:{x:r.player.x,y:r.player.y},
      png:document.querySelector('canvas').toDataURL('image/png')};
  });
  await fs.writeFile(root+'tests/3-8-final-native-'+name+'.png',Buffer.from(q.png.split(',')[1],'base64'));
  delete q.png;return q;
};
const images=[];
try{
  await wait(3);images.push(await capture('initial'));
  await send('ArrowRight',true);await wait(10);await send('ArrowRight',false);
  await send('Space',true);await wait(10);images.push(await capture('jump'));
  await send('Space',false);await wait(25);
  await send('KeyR',true);await wait(2);await send('KeyR',false);await wait(4);
  images.push(await capture('reset'));
}finally{for(const k of [...held])await send(k,false);}
const audit=await p.evaluate(()=>{
  window.removeEventListener('keydown',__finalNativeListener,true);
  window.removeEventListener('keyup',__finalNativeListener,true);
  return __finalNativeAudit;
});
const result={images,audit,method:'Actual local browser runtime, native direction/jump/R inputs.',
  fullRouteVerified:false};
await fs.writeFile(root+'tests/poki-third-finale-browser.json',JSON.stringify(result,null,2));
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});console.log(result);

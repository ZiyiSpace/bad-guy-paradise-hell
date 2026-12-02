const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const cases=JSON.parse(await fs.readFile(root+'/tests/poki-third-sixth-door-second-pixel-cases.json','utf8'));
const p=(await taskSpace(13)).page('p2');
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
for(const c of cases){
  const png=await p.evaluate(c=>{
    const level=__OOD__.levels.find(l=>l.id==='3-6-2'),r=new OODCore.Runtime(level);
    const floor=r.findById('moving-floor');floor.x=c.floorX;floor.w=c.floorW;
    if(c.gap) r.runAction({type:'hide',ids:['left-step-1']});
    r.findById('left-step-0').h=c.firstH;
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
    OODRender.draw(canvas.getContext('2d'),r,0,{shakeX:0,shakeY:0});
    return canvas.toDataURL('image/png');
  },c);
  await fs.writeFile(root+'/tests/3-6-2-controlled-'+c.name+'.png',
    Buffer.from(png.split(',')[1],'base64'));
}
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});
console.log({cases:cases.length,method:'current renderer aligned to source pixel row bounds; timing not asserted'});

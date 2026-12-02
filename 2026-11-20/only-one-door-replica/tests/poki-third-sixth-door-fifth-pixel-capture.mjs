const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const cases=JSON.parse(await fs.readFile(root+'/tests/poki-third-sixth-door-fifth-pixel-cases.json','utf8'));
const p=(await taskSpace(13)).page('p2');
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
for(const c of cases){
  const png=await p.evaluate(c=>{
    const r=new OODCore.Runtime(__OOD__.levels.find(l=>l.id==='3-6-5'));
    const floor=r.findById('moving-floor');
    [floor.x,floor.y,floor.w,floor.h]=c.floor;
    ['first','middle','last'].forEach((name,i)=>{
      const column=r.findById(name+'-column'),spike=r.findById(name+'-teeth');
      column.solid=!!c.columns[i];column.h=c.columns[i];column.y=430-column.h;
      spike.y=column.y-10;spike.rise=c.columns[i]?1:0;
    });
    r.findById('right-button').fired=c.rightPressed;
    r.findById('left-button').hidden=!c.leftVisible;
    r.findById('left-button').fired=c.leftPressed;
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
    OODRender.draw(canvas.getContext('2d'),r,0,{shakeX:0,shakeY:0});
    return canvas.toDataURL('image/png');
  },c);
  await fs.writeFile(root+'/tests/3-6-5-controlled-'+c.name+'.png',
    Buffer.from(png.split(',')[1],'base64'));
}
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});
console.log({cases:cases.length,method:'current renderer aligned to measured visible rectangle bounds; timing not asserted'});

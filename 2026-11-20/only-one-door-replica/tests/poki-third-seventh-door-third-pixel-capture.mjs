const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const p=(await taskSpace(13)).page('p2');
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
for(const c of [{name:'initial',diagonal:0,roof:72},{name:'closed',diagonal:72,roof:108}]){
  const png=await p.evaluate(c=>{
    const r=new OODCore.Runtime(__OOD__.levels.find(l=>l.id==='3-7-3'));
    r.spikes.forEach(s=>s.y=c.diagonal);r.findById('summit-roof').y=c.roof-540;
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
    OODRender.draw(canvas.getContext('2d'),r,0,{shakeX:0,shakeY:0});
    return canvas.toDataURL('image/png');
  },c);
  await fs.writeFile(root+'/tests/3-7-3-controlled-'+c.name+'.png',Buffer.from(png.split(',')[1],'base64'));
}
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});
console.log({cases:2,method:'Measured visible ceiling offsets, no source state read; timing excluded'});

const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const observed=JSON.parse(await fs.readFile(root+'/tests/poki-third-seventh-door-first-observed.json','utf8'));
const cases=[{name:'initial',source:'poki3-seventh-door-first-source-entry-0-entry.png',circles:[]}];
for(const frame of [60,102,144,162,180,216]){
  const entry=observed.find(c=>c.route==='r6-early-retreat'&&c.frame===frame);
  cases.push({...entry,name:'frame-'+frame});
}
const p=(await taskSpace(13)).page('p2');
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
for(const c of cases){
  const png=await p.evaluate(c=>{
    const r=new OODCore.Runtime(__OOD__.levels.find(l=>l.id==='3-7-1'));
    for(let i=0;i<r.saws.length;i++){
      const s=r.saws[i],circle=c.circles[i];s.alive=!!circle;
      if(circle){s.x=circle.x;s.y=circle.y;}
    }
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
    OODRender.draw(canvas.getContext('2d'),r,0,{shakeX:0,shakeY:0});
    return canvas.toDataURL('image/png');
  },c);
  await fs.writeFile(root+'/tests/3-7-1-controlled-'+c.name+'.png',Buffer.from(png.split(',')[1],'base64'));
}
await fs.writeFile(root+'/tests/poki-third-seventh-door-first-pixel-cases.json',JSON.stringify(cases,null,2));
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});
console.log({cases:cases.length,method:'Measured visible ball positions; current renderer, timing not asserted'});

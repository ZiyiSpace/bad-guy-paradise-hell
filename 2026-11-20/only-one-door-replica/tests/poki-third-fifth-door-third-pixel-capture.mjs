const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const p=(await taskSpace(13)).page('p2');
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
const cases=[
  {name:'initial',x:893,w:37,hidden:0,door:66},
  {name:'first-hidden',x:630,w:36,hidden:1,door:66},
  {name:'second-hidden',x:398,w:36,hidden:2,door:66},
  {name:'door-shifted',x:219,w:36,hidden:2,door:138}
];
for(const c of cases){
  const png=await p.evaluate(c=>{
    const level=__OOD__.levels.find(l=>l.id==='3-5-3'),r=new OODCore.Runtime(level);
    Object.assign(r.findById('chasing-column'),{x:c.x,w:c.w});
    for(let i=1;i<=c.hidden;i++)r.runAction({type:'show',ids:['hidden-high-step-'+i]});
    r.door.x=c.door;
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
    OODRender.draw(canvas.getContext('2d'),r,0,{shakeX:0,shakeY:0});
    return canvas.toDataURL('image/png');
  },c);
  const file=root+'/tests/3-5-3-controlled-'+c.name+'.png';
  await fs.writeFile(file,Buffer.from(png.split(',')[1],'base64'));
  console.log({case:c.name,file,method:'current renderer at measured geometry; timing is checked separately'});
}
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});

const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const p=(await taskSpace(13)).page('p2');
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
const cases=[
  {name:'initial',frame:1,h:0,button:0,step:360},
  {name:'raised',frame:12,h:0,button:1,step:360},
  {name:'pressed',frame:48,h:12,button:2,step:360},
  {name:'right-raised',frame:72,h:49,button:3,step:360},
  {name:'left-pressed',frame:120,h:110,button:4,step:360},
  {name:'exit-step',frame:192,h:192,button:4,step:324}
];
for(const c of cases){
  const png=await p.evaluate(c=>{
    const level=__OOD__.levels.find(l=>l.id==='3-5-4'),r=new OODCore.Runtime(level);
    r.findById('falling-ceiling').h=c.h;
    const first=r.findById('start-button'),right=r.findById('right-button'),
      left=r.findById('left-button'),step=r.findById('exit-step');
    if(c.button>=1)first.hidden=false;
    if(c.button>=2)first.fired=true;
    if(c.button===3)right.hidden=false;
    if(c.button>=4){left.hidden=false;left.fired=true;}
    step.y=c.step;step.h=432-c.step;
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
    OODRender.draw(canvas.getContext('2d'),r,0,{shakeX:0,shakeY:0});
    return canvas.toDataURL('image/png');
  },c);
  const file=root+'/tests/3-5-4-controlled-'+c.name+'.png';
  await fs.writeFile(file,Buffer.from(png.split(',')[1],'base64'));
  console.log({case:c.name,file,sourceFrame:c.frame,method:'current renderer at source pixel geometry; timing checked separately'});
}
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});

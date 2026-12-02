const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const session=JSON.parse(await fs.readFile('/tmp/poki-browser-session.json','utf8'));
const p=(await taskSpace(session.taskSpaceId)).page(session.local);
await p.cdp('Page.bringToFront');await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
for(const c of [{name:'initial',first:0,second:0,grown:false},
  {name:'first-shifted',first:36,second:0,grown:false},
  {name:'grown',first:36,second:72,grown:true}]){
  const png=await p.evaluate(c=>{
    const r=new OODCore.Runtime(__OOD__.levels.find(l=>l.id==='3-7-4'));
    r.ramps.forEach(q=>{
      if(q.id.startsWith('hill-3-'))q.x+=c.first;
      if(q.id.startsWith('hill-2-'))q.x+=c.second;
      if(c.grown&&q.id.startsWith('hill-0-'))q.y=0;
      if(c.grown&&q.id.startsWith('hill-1-'))q.y=60;
    });
    r.spikes[0].rise=c.first?1:0;r.spikes[1].rise=c.second?1:0;
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
    OODRender.draw(canvas.getContext('2d'),r,0,{shakeX:0,shakeY:0});
    return canvas.toDataURL('image/png');
  },c);
  await fs.writeFile(root+'/tests/3-7-4-controlled-'+c.name+'.png',Buffer.from(png.split(',')[1],'base64'));
}
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});
console.log({cases:3,method:'Measured visible hill positions; timing and door occlusion remain unverified'});

const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const p=(await taskSpace(13)).page('p2');
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
const cases=[
  {name:'initial',source:'source-entry-3-5-5-after-fourth-0-entry.png'},
  {name:'backtrack',route:'r5-backtrack-bump',frame:90,first:174,stub:36},
  {name:'column',route:'r6-middle-exit-resume',frame:36,first:174,column:426},
  {name:'late-raised',route:'r6-middle-exit-resume',frame:60,first:174,column:426,late:714,lateY:335},
  {name:'exit-raised',route:'r6-middle-exit-resume',frame:78,first:174,column:426,late:642,lateY:324,step:324,teeth:678},
  {name:'final',route:'r6-middle-exit-resume',frame:96,first:174,column:426,late:491,lateW:37,lateY:324,step:324,teeth:786}
];
// Partial-height and in-motion states use the actual source rectangle bounds.
const source=root.replace('only-one-door-replica','only-one-door-reverse')+'/research/poki-live/third-fifth-door/';
for(const c of cases){
  if(c.route){
    const record=JSON.parse(await fs.readFile(source+'poki3-fifth-door-fifth-native-'+c.route+'.json','utf8'));
    c.source=record.images.find(i=>i.frame===c.frame&&i.state==='frame-'+c.frame).file;
  }
  const png=await p.evaluate(c=>{
    const level=__OOD__.levels.find(l=>l.id==='3-5-5'),r=new OODCore.Runtime(level);
    if(c.first!==undefined){
      const b=r.findById('first-bump');b.x=c.first;b.y=324;b.h=36;
    }
    r.findById('first-stub').h=c.stub||0;
    if(c.column!==undefined){const b=r.findById('middle-column');b.x=c.column;b.h=72;}
    if(c.late!==undefined){const b=r.findById('late-bump');b.x=c.late;b.w=c.lateW||36;b.y=c.lateY;b.h=360-c.lateY;}
    if(c.step!==undefined){const b=r.findById('exit-step');b.y=c.step;b.h=360-c.step;}
    if(c.teeth!==undefined)r.findById('last-teeth').x=c.teeth;
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
    OODRender.draw(canvas.getContext('2d'),r,0,{shakeX:0,shakeY:0});
    return canvas.toDataURL('image/png');
  },c);
  await fs.writeFile(root+'/tests/3-5-5-controlled-'+c.name+'.png',Buffer.from(png.split(',')[1],'base64'));
}
await fs.writeFile(root+'/tests/poki-third-fifth-door-fifth-pixel-cases.json',JSON.stringify(cases,null,2));
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});
console.log({cases:cases.length,method:'current renderer aligned to measured source geometry; not a timing claim'});

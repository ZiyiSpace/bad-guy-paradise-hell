const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const session=JSON.parse(await fs.readFile('/tmp/poki-browser-session.json','utf8'));
const p=(await taskSpace(session.taskSpaceId)).page(session.local);
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
const dir=root.replace('only-one-door-replica','only-one-door-reverse')+
  '/research/poki-live/third-seventh-door/';
const run=JSON.parse(await fs.readFile(dir+
  'poki3-seventh-door-fifth-native-r9-turn-on-relocation.json','utf8'));
const image=run.images.find(i=>i.label==='phase-49-659');
const record=run.records.find(r=>r.label===image.label);
const cases=[
  {name:'initial',offset:0,source:'poki3-seventh-door-fifth-source-entry-0-entry.png',doorX:894},
  {name:'closing',offset:record.ceiling[0]-220,source:image.file,doorX:30}
];
for(const c of cases){
  const png=await p.evaluate(c=>{
    const r=new OODCore.Runtime(__OOD__.levels.find(l=>l.id==='3-7-5'));
    r.spikes[0].y=c.offset;r.door.x=c.doorX;
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
    OODRender.draw(canvas.getContext('2d'),r,0,{shakeX:0,shakeY:0});
    return canvas.toDataURL('image/png');
  },c);
  await fs.writeFile(root+'/tests/3-7-5-controlled-'+c.name+'.png',
    Buffer.from(png.split(',')[1],'base64'));
}
await fs.writeFile(root+'/tests/poki-third-seventh-door-fifth-pixel-cases.json',
  JSON.stringify(cases,null,2));
await p.cdp('Network.setCacheDisabled',{cacheDisabled:false});
console.log({cases,method:'Controlled rendering at visually observed ceiling offsets; no timing claim.'});

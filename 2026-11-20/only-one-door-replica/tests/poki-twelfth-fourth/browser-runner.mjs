const fs=await import('node:fs/promises');
const config=JSON.parse(await fs.readFile('/tmp/twelfth-fourth-browser-config.json','utf8'));
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
await fs.mkdir(root+'/tests/poki-twelfth-fourth/evidence',{recursive:true});
let script=await fs.readFile(root+'/tests/poki-twelfth-third/browser-runner.mjs','utf8');
script=script.replace('taskSpace(11)','taskSpace(13)')
  .replace('/tmp/poki-twelfth-third-browser-config.json','/tmp/twelfth-fourth-browser-config.json')
  .replaceAll('/tmp/eleventh-local-raw',root+'/tests/poki-twelfth-fourth/evidence')
  .replace("const stage={id:r.level.id",`if(variant==='high-return')route.splice(10,route.length,
    {brakeX:108,jetBrakeY:90,for:10});
  if(variant==='decoy')route.splice(4,route.length,
    {brakeX:447,jetBrakeY:219,untilSensor:'island-left-decoy'},
    {run:'right',jump:true,for:2});
  const stage={id:r.level.id`)
  .replace('door:{x:r.door.x',`projectiles:r.projectiles.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy})),
    door:{x:r.door.x`);
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
await new AsyncFunction('taskSpace',script)(taskSpace);

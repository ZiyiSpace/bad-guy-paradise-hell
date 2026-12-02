const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const out=root+'/tests/poki-twelfth-fifth/evidence';
await fs.mkdir(out,{recursive:true});
let script=await fs.readFile(root+'/tests/poki-twelfth-third/browser-runner.mjs','utf8');
script=script.replace('taskSpace(11)','taskSpace(13)')
  .replace('/tmp/poki-twelfth-third-browser-config.json','/tmp/twelfth-fifth-browser-config.json')
  .replaceAll('/tmp/eleventh-local-raw',out)
  .replace("const stage={id:r.level.id",`if(variant==='direct-corridor')route.splice(12,4);
  if(variant==='wrong-maze')route.splice(24,route.length,
    {brakeX:510,jump:true,for:4});
  const stage={id:r.level.id`)
  .replace('door:{x:r.door.x',`cameraOffsetY:r.cameraOffsetY,
    projectiles:r.projectiles.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy})),
    door:{x:r.door.x`);
await new (Object.getPrototypeOf(async function(){}).constructor)('taskSpace',script)(taskSpace);

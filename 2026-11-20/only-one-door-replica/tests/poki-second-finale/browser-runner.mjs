const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const out=root+'/tests/poki-second-finale/evidence';
await fs.mkdir(out,{recursive:true});
let script=await fs.readFile(root+'/tests/poki-twelfth-third/browser-runner.mjs','utf8');
script=script.replace('taskSpace(11)','taskSpace(13)')
  .replace('/tmp/poki-twelfth-third-browser-config.json','/tmp/second-finale-browser-config.json')
  .replaceAll('/tmp/eleventh-local-raw',out)
  .replace("solid:p.solid}","solid:p.solid,concealed:p.concealed}")
  .replace("door:{x:r.door.x","camera:r.cameraOffsetX,door:{x:r.door.x")
  .replace('gravity:q.gravityDir','camera:q.cameraOffsetX,gravity:q.gravityDir')
  .replace('if(result.reset.time||','if(result.reset.camera||result.reset.time||')
  .replace("if(variant==='main'&&result.end!=='won')",
    "if(variant==='straight'&&(result.end!=='dead'||!last.frames.some(f=>f.sensors.some(s=>s.id==='floor-button'&&s.fired))))throw Error('Floor-button negative did not fall');\nif(variant==='main'&&result.end!=='won')");
await new (Object.getPrototypeOf(async function(){}).constructor)('taskSpace',script)(taskSpace);

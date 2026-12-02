const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const out=root+'/tests/poki-thirteenth/evidence';
await fs.mkdir(out,{recursive:true});
const gate=await fs.readFile(root+'/../only-one-door-reverse/research/poki-source-input-gate.js','utf8');
let script=await fs.readFile(root+'/tests/poki-twelfth-third/browser-runner.mjs','utf8');
script=script.replace('taskSpace(11)','taskSpace(13)')
  .replace('/tmp/poki-twelfth-third-browser-config.json','/tmp/thirteenth-browser-config.json')
  .replaceAll('/tmp/eleventh-local-raw',out)
  .replace('const results=[];',`await page.evaluate(${JSON.stringify(gate)});\nconst results=[];`)
  .replace('const result=await page.evaluate(()=>structuredClone(corridorPlay));',
    'const result=await page.evaluate(()=>({...structuredClone(corridorPlay),blockedExternalInput:structuredClone(window.__pokiSourceInputGate.log)}));')
  // A full960px floor at180px/s needs more than four seconds.
  .replace('r.time>60','r.time>25||stage.elapsed>6')
  .replace("solid:p.solid}","solid:p.solid,concealed:p.concealed,revealOnHead:p.revealOnHead}")
  .replace("door:{x:r.door.x",
    "portals:r.portals.map(p=>({id:p.id,x:p.x,y:p.y,uses:p.uses,enabled:p.enabled})),invert:r.invert,portalTransit:!!r.portalTransit,door:{x:r.door.x")
  .replace('gravity:q.gravityDir',
    'portals:q.portals.map(p=>({id:p.id,uses:p.uses})),invert:q.invert,runSpeed:q.physics.runSpeed,concealedCeilings:q.platforms.filter(p=>p.revealOnHead).map(p=>p.concealed),gravity:q.gravityDir')
  .replace('if(result.reset.time||',
    "if(result.reset.concealedCeilings.some(value=>!value))throw Error('Reset retained a revealed ceiling');\nif(result.reset.portals.some(p=>p.uses)||result.reset.invert||result.reset.runSpeed!==180)throw Error('Reset retained portal or reversed physics state');\nif(result.reset.time||")
  .replace("const stage={id:r.level.id",
    `if(variant==='no-toe-jump')route.splice(10,route.length,{run:'left',for:4});
     if(variant==='late-jump')route.splice(0,route.length,
       {run:'right',untilX:330},{run:'right',jump:true,for:0.5},
       {run:'right',untilX:999});
     if(variant==='late-return')route.splice(3,0,{for:2});
     if(variant==='fourth-fake-gap')route.splice(6,route.length,
       {run:'left',dir:'left',untilX:255},{holdX:255,for:4});
     if(variant==='fourth-no-bottom-jumps')route.splice(9,route.length,
       {run:'left',for:6});
     if(variant==='fourth-top-jump')route.splice(0,route.length,
       {jump:true,for:1});
     if(variant==='fifth-no-feint')route.splice(11,route.length,
       {holdX:726,untilPortal:{id:'floating-square',arrived:true}});
     if(variant==='fifth-wrong-final')route.splice(13,route.length,
       {run:'left',for:5});
     const stage={id:r.level.id`)
  .replace("if(variant==='main'&&result.end!=='won')",
    `if(['left-straight','no-toe-jump','straight','late-jump','late-return'].includes(variant)&&(result.end!=='dead'||last.cause!=='spike'))throw Error('Expected spike death in negative route');
     if(variant==='late-jump'&&!last.frames.some(f=>f.platforms.some(p=>p.revealOnHead&&!p.concealed)))throw Error('Head bump did not reveal a ceiling tile');
     if(['fourth-fake-gap','fourth-no-bottom-jumps'].includes(variant)&&(result.end!=='dead'||last.cause!=='saw'))throw Error('Expected fourth-room saw death');
     if(variant==='fourth-top-jump'&&(result.end!=='dead'||last.cause!=='spike'))throw Error('Expected top-jump spike death');
     if(['fifth-no-feint','fifth-wrong-final'].includes(variant)&&(result.end!=='dead'||last.cause!=='crusher'))throw Error('Expected spike wall death');
     if(last.id==='2-13-5'&&['main','continuous'].includes(variant)&&(!frame.invert||frame.physics.runSpeed!==90||frame.portals.some(p=>!p.uses)))throw Error('Five teleports and reversed slow controls were not exercised');
     if(variant==='main'&&result.end!=='won')`);
await new (Object.getPrototypeOf(async function(){}).constructor)('taskSpace',script)(taskSpace);

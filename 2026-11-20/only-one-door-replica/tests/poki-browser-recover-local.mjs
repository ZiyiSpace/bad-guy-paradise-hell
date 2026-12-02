const fs=await import('node:fs/promises');
const old=JSON.parse(await fs.readFile('/tmp/poki-browser-session.json','utf8'));
const spaces=await listTaskSpaces();
if(spaces.some(s=>s.id===old.taskSpaceId))throw Error('Previous task space still exists; use it.');
const task=await taskSpace('Level Devil mainline replica verification');
const p=(await task.pages())[0];
await p.goto('http://127.0.0.1:8775/');
await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
await fs.writeFile('/tmp/poki-browser-session-before-recovery.json',JSON.stringify(old));
await fs.writeFile('/tmp/poki-browser-session.json',JSON.stringify({
  taskSpaceId:task.spaceId,local:p.label,source:null,guide:null
}));
console.log({space:task.spaceId,page:p.label,url:await p.url()});

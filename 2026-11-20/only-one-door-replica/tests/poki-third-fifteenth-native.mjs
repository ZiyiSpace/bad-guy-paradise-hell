const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
// Use the existing native controller's received-key check and trusted event audit.
let parent=await fs.readFile(root+'tests/poki-third-twelfth-native.mjs','utf8');
parent=parent.replaceAll('twelfth','fifteenth').replaceAll('Twelfth','Fifteenth')
  .replaceAll("'3-12-'","'3-15-'")
  .replace('r.time-log.started>18','r.time-log.started>40')
  .replace('return {keys:[...(keys.left?',`return {actualKeys:[
    ...(r.currentInput.left?['ArrowLeft']:[]),...(r.currentInput.right?['ArrowRight']:[]),
    ...(r.currentInput.jump?['Space']:[])],keys:[...(keys.left?`)
  .replace("for(const code of last.keys)if(!held.has(code))await send(code,true);",
    `for(const code of last.keys)if(!held.has(code)||!last.actualKeys.includes(code))await send(code,true);`)
  .replace("if(next.end||JSON.stringify(next.keys)!==JSON.stringify(previous.keys))return next;",
    `if(next.end||JSON.stringify(next.keys)!==JSON.stringify(previous.keys)||
      i>3&&next.keys.some(k=>!next.actualKeys.includes(k)))return next;`);
await new Function('taskSpace','return (async()=>{'+parent+'})()')(taskSpace);

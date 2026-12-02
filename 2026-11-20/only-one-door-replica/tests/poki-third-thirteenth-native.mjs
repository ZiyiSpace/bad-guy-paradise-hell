const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
let code=await fs.readFile(root+'tests/poki-third-twelfth-native.mjs','utf8');
code=code.replaceAll('twelfth','thirteenth').replaceAll('Twelfth','Thirteenth')
  .replaceAll("'3-12-'","'3-13-'")
  .replace('r.time-log.started>18','r.time-log.started>50');
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

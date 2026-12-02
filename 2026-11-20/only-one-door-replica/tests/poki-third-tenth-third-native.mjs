const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const code=(await fs.readFile(root+'tests/poki-third-tenth-first-native.mjs','utf8'))
  .replaceAll('3-10-1','3-10-3')
  .replaceAll('tenth-first','tenth-third')
  .replaceAll('first room','third room')
  .replaceAll('===4','===2')
  .replaceAll('Four','Two')
  .replaceAll('four','two');
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
let code=(await fs.readFile(root+'tests/poki-third-tenth-first-native.mjs','utf8'))
  .replaceAll('3-10-1','3-10-5')
  .replaceAll('tenth-first','tenth-fifth')
  .replaceAll('first room','fifth room')
  .replaceAll('===4','===5')
  .replaceAll('Four','Five')
  .replaceAll('fourPhysicalActors','fivePhysicalActors')
  .replaceAll('fourVisibleActors','fiveVisibleActors');
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

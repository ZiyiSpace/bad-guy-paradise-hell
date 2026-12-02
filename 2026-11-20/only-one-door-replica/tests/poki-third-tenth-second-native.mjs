const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const code=(await fs.readFile(root+'tests/poki-third-tenth-first-native.mjs','utf8'))
  .replaceAll('3-10-1','3-10-2')
  .replaceAll('tenth-first','tenth-second')
  .replaceAll('first room','second room');
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

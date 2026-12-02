const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
let code=(await fs.readFile(root+'tests/poki-third-eleventh-first-native.mjs','utf8'))
  .replaceAll('3-11-1','3-11-3')
  .replaceAll('eleventh-first','eleventh-third')
  .replaceAll('eleventh first','eleventh third')
  .replace('result.phase<14','result.phase<7')
  .replace('Moving pedestal or final jump was omitted','Corridor wave or right button was omitted');
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

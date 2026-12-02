const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const source=await fs.readFile(root+'tests/poki-third-finale-native-route.mjs','utf8');
const code=source.replaceAll('3-8-final','3-9-2')
  .replaceAll('poki-third-finale-native-route-','poki-third-ninth-second-native-route-')
  .replaceAll('Native finale route did not win','Native ninth second route did not win');
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
let code=(await fs.readFile(root+'tests/poki-third-finale-native-route.mjs','utf8'))
  .replaceAll('3-8-final','3-11-1')
  .replaceAll('poki-third-finale-native-route-','poki-third-eleventh-first-native-')
  .replace('log.trace.push({phase:log.phase,time:r.time,player:{...r.player}});',
    'log.trace.push({phase:log.phase,time:r.time,player:{...r.player},events:r.events.map(e=>({fired:e.fired,at:e.firedAt})),door:{x:r.door.x,y:r.door.y}});')
  .replace("await p.cdp('Page.bringToFront');",`
    await p.cdp('Page.bringToFront');
  `)
  .replace('...last,trace:__nativeFinale.trace,',
    "...last,scope:'Local eleventh first reconstruction; native original fidelity remains pending.',trace:__nativeFinale.trace,")
  .replace("if(result.end!=='won')throw Error('Native finale route did not win');",`
    if(result.end!=='won')throw Error('Eleventh first native local route did not win');
    if(!result.audit.length||result.audit.some(e=>!e.trusted))
      throw Error('Trusted key audit failed');
    if(result.phase<14)throw Error('Moving pedestal or final jump was omitted');
  `);
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

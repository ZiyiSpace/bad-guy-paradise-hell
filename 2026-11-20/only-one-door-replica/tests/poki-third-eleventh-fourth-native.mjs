const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
let code=(await fs.readFile(root+'tests/poki-third-finale-native-route.mjs','utf8'))
  .replaceAll('3-8-final','3-11-4')
  .replaceAll('poki-third-finale-native-route-','poki-third-eleventh-fourth-native-')
  .replace('trace:[],audit:[],images:[],','trace:[],audit:[],images:[],crossings:[],')
  .replace('let part=r.level.route[log.phase]||{};',`
    if(r.player.surfaceTransit && r.player.surfaceTransit.elapsed>=0.07 &&
        !log.crossings.some(c=>c.flip===r.gravityFlips)){
      log.crossings.push({flip:r.gravityFlips,time:r.time,player:{...r.player}});
      log.images.push({phase:'cross-'+r.gravityFlips,png:document.querySelector('canvas').toDataURL('image/png')});
    }
    let part=r.level.route[log.phase]||{};
  `)
  .replace('log.trace.push({phase:log.phase,time:r.time,player:{...r.player}});',
    'log.trace.push({phase:log.phase,time:r.time,player:{...r.player},gravity:r.gravityDir,events:r.events.map(e=>({fired:e.fired,at:e.firedAt})),saws:r.saws.map(s=>({id:s.id,x:s.x,y:s.y,alive:s.alive})),door:{x:r.door.x,y:r.door.y}});')
  .replace('...last,trace:__nativeFinale.trace,',
    "...last,scope:'Local eleventh fourth reconstruction. Original native and exact fidelity remain pending.',crossings:__nativeFinale.crossings,flips:__OOD__.runtime.gravityFlips,trace:__nativeFinale.trace,")
  .replace("if(result.end!=='won')throw Error('Native finale route did not win');",`
    if(result.end!=='won')throw Error('Eleventh fourth native local route did not win');
    if(!result.audit.length||result.audit.some(e=>!e.trusted))throw Error('Trusted key audit failed');
    if(result.flips!==10||result.crossings.length!==10)throw Error('Continuous beam crossings were omitted');
  `);
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

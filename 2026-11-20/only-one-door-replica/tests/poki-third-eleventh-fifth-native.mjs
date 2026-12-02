const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
let code=(await fs.readFile(root+'tests/poki-third-finale-native-route.mjs','utf8'))
  .replaceAll('3-8-final','3-11-5')
  .replaceAll('poki-third-finale-native-route-','poki-third-eleventh-fifth-native-')
  .replace('trace:[],audit:[],images:[],','trace:[],audit:[],images:[],springMinY:540,apex:false,')
  .replace('let part=r.level.route[log.phase]||{};',`
    if(r.findById('blade-spring').bounceCount && log.phase<=30){
      log.springMinY=Math.min(log.springMinY,r.player.y);
      if(!log.apex&&r.player.vy>=-40&&r.player.y<130){
        log.apex=true;
        log.images.push({phase:'spring-apex',png:document.querySelector('canvas').toDataURL('image/png')});
      }
    }
    let part=r.level.route[log.phase]||{};
  `)
  .replace('log.trace.push({phase:log.phase,time:r.time,player:{...r.player}});',
    "log.trace.push({phase:log.phase,time:r.time,player:{...r.player},events:r.events.map(e=>({fired:e.fired,at:e.firedAt})),bounces:r.pads.map(p=>({id:p.id,count:p.bounceCount})),door:{x:r.door.x,y:r.door.y}});")
  .replace('...last,trace:__nativeFinale.trace,',
    "...last,scope:'Local eleventh fifth reconstruction; native original exact fidelity remains pending.',springMinY:__nativeFinale.springMinY,bounces:__OOD__.runtime.pads.map(p=>({id:p.id,count:p.bounceCount})),trace:__nativeFinale.trace,")
  .replace("if(result.end!=='won')throw Error('Native finale route did not win');",`
    if(result.end!=='won')throw Error('Eleventh fifth native local route did not win');
    if(!result.audit.length||result.audit.some(e=>!e.trusted))throw Error('Trusted key audit failed');
    if(result.phase<32||result.springMinY>=130)throw Error('Spring-assisted rotor crossing omitted');
    if(result.bounces[0].count!==1||result.bounces[1].count!==0)throw Error('Spring sequence differs');
  `);
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

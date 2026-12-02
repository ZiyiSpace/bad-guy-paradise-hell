const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const visible=await fs.readFile(root+'../only-one-door-reverse/research/poki-visible-actors.js','utf8');
let code=await fs.readFile(root+'tests/poki-third-finale-native-route.mjs','utf8');
code=code.replaceAll('3-8-final','3-10-1')
  .replaceAll('poki-third-finale-native-route-','poki-third-tenth-first-native-')
  .replace('await p.evaluate(condition=>{',`
    await p.evaluate(${JSON.stringify(visible)});
    await p.evaluate(condition=>{
  `)
  .replace("log.trace.push({phase:log.phase,time:r.time,player:{...r.player}});",`
    const canvas=document.querySelector('canvas');
    const observed=new PokiVisibleActors.Tracker().read(
      canvas.getContext('2d').getImageData(0,0,960,540).data,960,540,r.time*1000);
    log.trace.push({phase:log.phase,time:r.time,player:{...r.player},
      actors:r.players.map(p=>({...p})),visibleActors:observed.actors,
      wheels:r.saws.map(s=>({x:s.x,alive:s.alive}))});
  `)
  .replace('...last,trace:__nativeFinale.trace,',`
    ...last,scope:'Integrated tenth first room reconstructed from guide; original native fidelity pending.',
    trace:__nativeFinale.trace,
  `)
  .replace("if(result.end!=='won')throw Error('Native finale route did not win');",`
    if(result.end!=='won')throw Error('Integrated tenth first room native route did not win');
    if(!result.trace.some(t=>t.visibleActors.length===4&&t.actors.length===4))
      throw Error('Four rendered physical actors were not observed');
    if(!result.audit.length||result.audit.some(e=>!e.trusted))
      throw Error('Native key audit failed');
    console.log({fourPhysicalActors:true,fourVisibleActors:true,nativeLocalWon:true,
      originalSolutionVerified:false,exactFidelityVerified:false});
  `);
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

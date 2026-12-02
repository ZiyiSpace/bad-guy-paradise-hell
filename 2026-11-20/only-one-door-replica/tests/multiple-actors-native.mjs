const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const fixture={
  id:'multiple-actor-native-fixture',chapter:3,doorNo:10,stage:1,
  name:'Multiple physical actors verification fixture',theme:'poki-reference',
  spawn:{x:114,y:43},actors:[0,1,2,3].map(i=>({x:114,y:43+i*108})),
  door:{x:858,y:252,w:36,h:36},doorActor:2,doorRequiresGround:true,
  fullJump:true,shapeAnimation:true,motionBody:{w:20,h:24,y:-2,retainInAir:true},
  referenceColors:{background:'#859a7d',solid:'#911723'},
  physics:{playerW:12,playerH:29,runSpeed:180,jumpSpeed:420,gravity:1800,
    maxFall:450,maxRise:450,acceleration:10800,friction:1080},
  platforms:[0,1,2,3].map(i=>({id:'lane-'+i,x:0,y:72+i*108,w:960,h:36})),
  route:[{untilGround:true},{run:'right',untilX:300},
    {run:'right',jump:true,for:0.08},{run:'right',untilGround:true},
    {run:'right',untilX:999}]
};
const browserActors=await fs.readFile(root+'../only-one-door-reverse/research/poki-visible-actors.js','utf8');
let code=await fs.readFile(root+'tests/poki-third-finale-native-route.mjs','utf8');
code=code.replaceAll('3-8-final',fixture.id)
  .replaceAll('poki-third-finale-native-route-','multiple-actors-native-')
  .replace('await p.evaluate(condition=>{',`
    await p.evaluate(${JSON.stringify(browserActors)});
    await p.evaluate(fixture=>__OOD__.levels.push(fixture),${JSON.stringify(fixture)});
    await p.evaluate(condition=>{
  `)
  .replace("log.trace.push({phase:log.phase,time:r.time,player:{...r.player}});",`
    const c=document.querySelector('canvas'),ctx=c.getContext('2d');
    const visible=new PokiVisibleActors.Tracker().read(ctx.getImageData(0,0,960,540).data,960,540,r.time*1000);
    log.trace.push({phase:log.phase,time:r.time,player:{...r.player},
      actors:r.players.map(p=>({...p})),visibleActors:visible.actors});
  `)
  .replace('...last,trace:__nativeFinale.trace,',`
    ...last,scope:'Native four-actor fixture, not source tenth-room verification.',
    harnessCorrection:'Observe the initial jump at .08s; at .2s lower actors have struck upper-lane ceilings and the first sprite clips the top edge. Those are expected independent contacts.',
    trace:__nativeFinale.trace,
  `)
  .replace("if(result.end!=='won')throw Error('Native finale route did not win');",`
    if(result.end!=='won')throw Error('Native multi-actor fixture did not win');
    if(!result.trace.some(t=>t.actors.every(p=>p.vy<0)&&t.visibleActors.length===4))
      throw Error('Four visible jumping actors were not verified');
    if(result.trace.some(t=>t.visibleActors.length!==4))
      throw Error('A physical actor was missing from the rendered fixture');
    console.log({fourPhysicalBodies:true,fourVisibleBodies:true,synchronizedNativeJump:true,
      evidenceScope:'Native local fixture; not source tenth-room fidelity'});
  `);
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

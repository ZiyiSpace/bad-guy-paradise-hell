const p=(await taskSpace(6)).page('p5'),fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
await p.cdp('Page.bringToFront');
await p.evaluate(()=>{
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='1-8-4'));
  window.nativePortal=__OOD__.runtime;
});
const codes={left:'ArrowLeft',right:'ArrowRight',jump:'ArrowUp'},held=new Set(),recoveries=[];
const key=async(name,down)=>{
  down?held.add(name):held.delete(name);
  await p.keyboard[down?'down':'up'](codes[name]);
};
const waitFor=async condition=>{
  const limit=Date.now()+15000;
  while(Date.now()<limit){
    const observation=await p.evaluate(async({condition,names})=>{
      const check=(0,eval)('('+condition+')'),begin=performance.now();
      while(performance.now()-begin<4500){
        if(check()||nativePortal.status!=='playing')return{done:true};
        const lost=names.filter(name=>!__OOD__.state.input[name]);
        if(lost.length)return{lost,x:nativePortal.player.x,y:nativePortal.player.y};
        await new Promise(r=>requestAnimationFrame(r));
      }
      return{timeout:true,x:nativePortal.player.x,y:nativePortal.player.y};
    },{condition:condition.toString(),names:[...held]});
    if(observation.done)return;
    if(observation.lost){
      recoveries.push(observation);
      for(const name of observation.lost)await key(name,true);
    }else throw Error('Native portal wait timed out '+JSON.stringify(observation));
  }
  throw Error('Native portal input did not retain focus');
};
const saveCanvas=async suffix=>{
  const png=await p.evaluate(async()=>{
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    return document.querySelector('canvas').toDataURL('image/png');
  });
  await fs.writeFile(root+'/tests/1-8-4-native-'+suffix+'.png',Buffer.from(png.split(',')[1],'base64'));
};
try{
  await key('right',true);
  await waitFor(()=>nativePortal.findById('repeated-entry').uses>=6);
  await key('right',false);
  await waitFor(()=>nativePortal.player.onGround&&nativePortal.player.groundId==='lower-pad');
  await saveCanvas('lower-pad');
  const departure=await p.evaluate(()=>({...nativePortal.player}));
  await p.evaluate(()=>{
    window.nativePortalFrames=[];
    const observe=()=>{
      nativePortalFrames.push({time:nativePortal.time,player:{...nativePortal.player},
        input:{...__OOD__.state.input},status:nativePortal.status});
      if(nativePortal.status==='playing')requestAnimationFrame(observe);
    };
    requestAnimationFrame(observe);
  });
  // Press both keys together so the native jump and lateral tap share their start time.
  const leftTapMs=Math.max(20,(departure.x-348)/400*1000+7.5);
  await p.keyboard.press('ArrowUp+ArrowLeft',{delay:leftTapMs});
  await waitFor(()=>nativePortal.findById('return-entry').uses>=1);
  await waitFor(()=>!nativePortal.portalTransit);
  await saveCanvas('return');
  await key('right',true);
  await waitFor(()=>nativePortal.status!=='playing');
  const result=await p.evaluate(()=>({id:nativePortal.level.id,status:nativePortal.status,
    player:{...nativePortal.player},cause:nativePortal.deathCause,
    wrappedStep:Object.hasOwn(nativePortal,'step'),
    completed:!!__OOD__.save.completed[nativePortal.level.id],
    portals:nativePortal.portals.map(p=>({id:p.id,uses:p.uses,x:p.x,y:p.y}))}));
  await saveCanvas('door');
  const frames=await p.evaluate(()=>nativePortalFrames);
  await fs.writeFile(root+'/tests/poki-portals-native.json',JSON.stringify({result,recoveries,departure,leftTapMs,frames,
    method:'Native ArrowRight/ArrowLeft/ArrowUp; unwrapped runtime and real application loop; reissue only after observed input loss'},null,2)+'\n');
  console.log(result);
  if(result.status!=='won'||result.wrappedStep)throw Error('Native portal route failed');
}finally{for(const name of [...held])await key(name,false);}

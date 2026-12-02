const p=(await taskSpace(6)).page('p5'),fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
await p.cdp('Page.bringToFront');
await p.evaluate(()=>{
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='1-9-4'));
  window.scaleNative=__OOD__.runtime;window.scaleNativeFrames=[];
  const observe=()=>{
    scaleNativeFrames.push({time:scaleNative.time,player:{...scaleNative.player},
      input:{...__OOD__.state.input},status:scaleNative.status,
      buttons:scaleNative.sensors.filter(s=>s.fired).map(s=>s.id)});
    if(scaleNative.status==='playing')requestAnimationFrame(observe);
  };
  requestAnimationFrame(observe);
});
const names={left:'ArrowLeft',right:'ArrowRight',jump:'ArrowUp'},held=new Set(),recoveries=[];
const key=async(name,down)=>{
  down?held.add(name):held.delete(name);
  await p.keyboard[down?'down':'up'](names[name]);
};
const waitFor=async condition=>{
  const limit=Date.now()+15000;
  while(Date.now()<limit){
    const state=await p.evaluate(async({condition,names})=>{
      const check=(0,eval)('('+condition+')'),start=performance.now();
      while(performance.now()-start<4500){
        if(check()||scaleNative.status!=='playing')return{done:true};
        const lost=names.filter(n=>!__OOD__.state.input[n]);
        if(lost.length)return{lost};
        await new Promise(r=>requestAnimationFrame(r));
      }
      return{timeout:true};
    },{condition:condition.toString(),names:[...held]});
    if(state.done)return;
    if(state.lost){recoveries.push(state);for(const n of state.lost)await key(n,true);}
    else throw Error('Native scale phase timeout');
  }
  throw Error('Native scale input did not retain focus');
};
const image=async suffix=>{
  const png=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/png'));
  await fs.writeFile(root+'/tests/1-9-4-native-'+suffix+'.png',Buffer.from(png.split(',')[1],'base64'));
};
try{
  await key('left',true);await waitFor(()=>scaleNative.findById('wide-first').fired);
  await key('left',false);await key('jump',true);await key('right',true);
  await waitFor(()=>scaleNative.findById('wide-second').fired);await image('second-button');
  await key('right',false);await key('left',true);
  await waitFor(()=>scaleNative.player.groundId==='exit-ledge');await image('left-ledge');
  await key('jump',false);await waitFor(()=>scaleNative.status!=='playing');await image('door');
}finally{
  for(const n of [...held])await key(n,false);
  const result=await p.evaluate(()=>({id:scaleNative.level.id,status:scaleNative.status,
    player:{...scaleNative.player},cause:scaleNative.deathCause,
    wrappedStep:Object.hasOwn(scaleNative,'step'),
    buttons:scaleNative.sensors.filter(s=>s.fired).map(s=>s.id),
    completed:!!__OOD__.save.completed[scaleNative.level.id]}));
  const frames=await p.evaluate(()=>scaleNativeFrames);
  await fs.writeFile(root+'/tests/poki-scale-native.json',JSON.stringify({result,recoveries,frames,
    method:'Native ArrowLeft/ArrowRight/ArrowUp; unwrapped runtime and actual application loop',
    ready_for_1_to_1:false},null,2)+'\n');
  console.log(result);
  if(result.status!=='won'||result.wrappedStep||result.buttons.length!==2)throw Error('Native scale route failed');
}

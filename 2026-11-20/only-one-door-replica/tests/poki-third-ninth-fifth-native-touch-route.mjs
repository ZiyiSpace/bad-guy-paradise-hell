const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
let source=await fs.readFile(root+'tests/poki-third-finale-native-route.mjs','utf8');
source=source.replaceAll('3-8-final','3-9-5')
  .replaceAll('3-9-5-native-route-','3-9-5-native-touch-route-')
  .replaceAll('poki-third-finale-native-route-','poki-third-ninth-fifth-native-touch-route-')
  .replaceAll('Native finale route did not win','Native ninth fifth touch route did not win')
  .replace("await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});",
    `await p.waitForFunction(()=>window.__OOD__,undefined,{timeout:10000});
await p.cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});
await p.cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});`)
  .replaceAll("code:e.code,trusted:e.isTrusted","code:e.target.dataset.key,pointerId:e.pointerId,trusted:e.isTrusted")
  .replaceAll("'keydown',__nativeFinale.listener","'pointerdown',__nativeFinale.listener")
  .replaceAll("'keyup',__nativeFinale.listener","'pointerup',__nativeFinale.listener")
  .replace('Actual local animation loop and trusted native keyboard.',
    'Actual local animation loop and trusted native multi-touch in 844x390 browser emulation. Observation stops left at60 to allow native touch release latency; physics and world are unchanged. No physical phone claim.')
  .replace('if(log.done(r,part,r.time-log.started+1e-9)){',
    `if(log.phase===6)part=Object.assign({},part,{untilX:60});
    if(log.done(r,part,r.time-log.started+1e-9)){`);
const start=source.indexOf('const held=new Set(),keyCodes=');
const end=source.indexOf('let result,last;',start);
if(start<0||end<0)throw Error('Native route harness signature changed');
source=source.slice(0,start)+`
const held=new Set(),points=new Map(),ids={ArrowLeft:10,ArrowRight:11,Space:12};
const boxes=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.touch-btn')].map(b=>[b.dataset.key,b.getBoundingClientRect().toJSON()])));
const send=async(code,down)=>{
  const previous=points.get(code);
  if(down){
    const box=boxes[code==='ArrowLeft'?'left':code==='ArrowRight'?'right':'jump'];
    points.set(code,{id:ids[code],x:box.x+box.width/2,y:box.y+box.height/2,radiusX:5,radiusY:5,force:1});
    held.add(code);
  }else{points.delete(code);held.delete(code);}
  await p.cdp('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',
    touchPoints:down?[...points.values()]:points.size&&previous?[previous]:[]});
};
`+source.slice(end);
await new Function('taskSpace','return (async()=>{'+source+'})()')(taskSpace);

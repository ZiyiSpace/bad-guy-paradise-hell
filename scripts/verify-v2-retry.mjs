const p=(await taskSpace(74)).page('p1');
await p.cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,mobile:true,deviceScaleFactor:1});
await p.cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
await p.goto('http://127.0.0.1:18880');
await p.click('.v2-primary');
await p.evaluate(()=>__OOD__.startLevel(0));
await p.keyboard.down('ArrowRight');
await p.waitForFunction(()=>__OOD__.runtime.status==='dead');
await p.keyboard.up('ArrowRight');
const point=await p.evaluate(()=>{let b=document.querySelector('[data-key=jump]').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}});
await p.cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,id:1}]});
await p.cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await p.waitForFunction(()=>__OOD__.runtime.status==='playing');
console.log('Real pit death and touch retry passed');
// Exercise the win transition via existing route inputs at the normal input entry.
await p.evaluate(()=>new Promise(resolve=>{
  __OOD__.startLevel(0);
  const rt=__OOD__.runtime;let phase=0,start=0,previous={};
  const timer=setInterval(()=>{
    if(rt.status!=='playing'){clearInterval(timer);for(const code of ['ArrowRight','Space'])document.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}));resolve(rt.status);return;}
    if(phase===0&&rt.player.x>=620){phase=1;start=rt.time;}
    if(phase===1&&rt.time-start>=.22){phase=2;start=rt.time;}
    if(phase===2&&rt.time-start>=.18){phase=3;}
    const keys={ArrowRight:phase!==2,Space:phase===1||phase===2};
    for(const code in keys)if(keys[code]!==previous[code])document.dispatchEvent(new KeyboardEvent(keys[code]?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
    previous=keys;
  },4);
}));
await p.waitForFunction(()=>document.body.dataset.screen==='victory');
console.log('Win panel reached');
await p.click('text=下一关');
console.log(await p.evaluate(()=>({next:__OOD__.runtime.level.id,screen:document.body.dataset.screen,paused:__OOD__.state.paused})));

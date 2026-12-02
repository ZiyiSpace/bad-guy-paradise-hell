const fs=await import('node:fs/promises'),t=await taskSpace(4),p=t.page('p2');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
 .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers={input:await load('route-input'),condition:await load('route-condition')};
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__?.levels.find(l=>l.id==='2-3-5')?.saws,undefined,{timeout:10000});
const results=[],resets=[];
for(const mode of ['main','early-center','wall-ride','no-refuge-jump']){
 await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-3-5'));
 });
 await p.evaluate(async({helpers,mode})=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const routeInput=(0,eval)('('+helpers.input+')'),done=(0,eval)('('+helpers.condition+')');
  const r=__OOD__.runtime,original=r.step,held={},route=structuredClone(r.level.route);
  if(mode==='early-center')route.splice(0,route.length,
   {run:'right',untilX:330},{holdX:330,untilEntity:{id:'lift-left',axis:'y',to:72}},{run:'right',untilX:999});
  if(mode==='wall-ride')route.splice(0,route.length,
   {run:'right',untilX:378},{untilEntity:{id:'lift-left',axis:'y',to:72}},{run:'right',untilX:999});
  if(mode==='no-refuge-jump')route[7].jump=false;
  const log=window.fifthTunnelPlay={id:'2-3-5',mode,phase:0,elapsed:0,frames:[],images:{},route};
  const capture=name=>{if(!log.images[name])log.images[name]=document.querySelector('canvas').toDataURL('image/png');};
  capture('start');
  r.step=function(dt,input){
   const phase=route[log.phase]||route.at(-1);
   const desired=r.status==='playing'?routeInput(r,phase,log.elapsed):{};
   for(const [name,code]of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
    if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
     document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));held[name]=desired[name];
    }
   }
   original.call(r,dt,input);
   if(r.pits[0].right-r.pits[0].left===36)capture('center-gap-open');
   if(r.spikes[0].rise===1)capture('side-spikes');
   if(r.findById('rising-ball').alive&&r.findById('rising-ball').y>280)capture('ball-emerging');
   if(r.player.groundId==='recess-base')capture('refuge-safe');
   if(r.findById('rising-ball').y<-60)capture('ball-above-room');
   log.frames.push({time:r.time,phase:log.phase,player:{...r.player},input:{...input},
    entities:r.platforms.filter(q=>q.motion||q.id==='recess-panel').map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,alive:q.alive})),
    gap:{left:r.pits[0].left,right:r.pits[0].right,bottom:r.pits[0].bottom},
    ball:{x:r.saws[0].x,y:r.saws[0].y,alive:r.saws[0].alive},events:r.events.map(e=>!!e.fired)});
   log.elapsed+=dt;
   if(done(r,phase,log.elapsed)){log.phase++;log.elapsed=0;}
   if(r.status!=='playing'||r.time>r.level.routeTimeout){
    log.end=r.status;log.cause=r.deathCause;capture('end');r.step=original;
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
   }
  };
 },{helpers,mode});
 await p.waitForFunction(()=>fifthTunnelPlay.end,undefined,{timeout:50000});
 const result=await p.evaluate(()=>({...fifthTunnelPlay,completed:!!__OOD__.save.completed['2-3-5']}));
 for(const [name,png]of Object.entries(result.images)){
  const file='2-3-5-browser-'+mode+'-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
 }
 results.push(result);
 await fs.writeFile(root+'/tests/poki-part-two-fifth-tunnel-browser.json',JSON.stringify({
  method:'Current browser animation loop with document keyboard input, no manual physics stepping.',
  ready_for_1_to_1:false,results
 },null,2));
 console.log({mode,end:result.end,cause:result.cause,time:result.frames.at(-1).time,phase:result.phase});
 const expected={'early-center':'fall','wall-ride':'spike','no-refuge-jump':'saw'};
 if(mode==='main'?(result.end!=='won'||!result.completed):(result.end!=='dead'||result.cause!==expected[mode]))
  throw Error('Fifth tunnel '+mode+' route failed');
 const reset=await p.evaluate(()=>{
  document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
  document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
  const r=__OOD__.runtime;
  return{id:r.level.id,time:r.time,player:[r.player.x,r.player.y],
   platforms:r.platforms.map(q=>[q.id,q.x,q.y,q.w,q.h,q.alive]),
   spikes:r.spikes.map(q=>q.rise),ball:[r.saws[0].y,r.saws[0].alive],
   gap:[r.pits[0].left,r.pits[0].right,r.pits[0].bottom,r.pits[0].enabled],
   events:r.events.map(e=>!!e.fired)};
 });
 const initial=await p.evaluate(()=>__OOD__.runtime.level.platforms.map(q=>[q.id,q.x,q.y,q.w,q.h,true]));
 if(reset.id!=='2-3-5'||reset.time!==0||reset.events.some(Boolean)||reset.spikes.some(Boolean)||
   JSON.stringify(reset.player)!==JSON.stringify([114,402])||JSON.stringify(reset.ball)!==JSON.stringify([306,false])||
   JSON.stringify(reset.gap)!==JSON.stringify([318,318,0,false])||
   JSON.stringify(initial)!==JSON.stringify(reset.platforms))throw Error('Retry did not restore fifth tunnel');
 resets.push({...reset,mode});
}
await fs.writeFile(root+'/tests/poki-part-two-fifth-tunnel-retry.json',JSON.stringify(resets,null,2));
console.log({resets:resets.length,passed:true});

const fs=await import('node:fs/promises'),t=await taskSpace(4),p=t.page('p2');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
 .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers={input:await load('route-input'),condition:await load('route-condition')};
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__?.levels.find(l=>l.id==='2-3-3')?.reference,undefined,{timeout:10000});
const results=[],resets=[];
for(const mode of ['main','walk','early-jump','long-wait','old-final-edge']){
 await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-3-3'));
 });
 await p.evaluate(async({helpers,mode})=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const routeInput=(0,eval)('('+helpers.input+')'),done=(0,eval)('('+helpers.condition+')');
  const r=__OOD__.runtime,original=r.step,held={},route=structuredClone(r.level.route);
  if(mode==='long-wait')route[15]={for:1.1};
  if(mode==='old-final-edge')route[22].untilX=216;
  if(mode==='early-jump')route.splice(0,route.length,
   {run:'left',dir:'left',untilX:756},{run:'left',jump:true,for:1.5});
  const log=window.thirdTunnelPlay={id:'2-3-3',mode,phase:0,elapsed:0,frames:[],images:{},route};
  const capture=name=>{if(!log.images[name])log.images[name]=document.querySelector('canvas').toDataURL('image/png');};
  capture('start');
  r.step=function(dt,input){
   const phase=route[log.phase]||route.at(-1);
   let desired=r.status==='playing'?routeInput(r,phase,log.elapsed):{};
   if(mode==='walk')desired={left:true};
   for(const [name,code]of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
    if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
     document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));held[name]=desired[name];
    }
   }
   original.call(r,dt,input);
   if(r.findById('rear-pusher').x<450&&r.findById('rear-pusher').y<250)capture('rear-pushing');
   if(r.findById('widening-edge').x===246)capture('last-gap-widened');
   log.frames.push({time:r.time,phase:log.phase,player:{...r.player},input:{...input},
    platforms:r.platforms.filter(q=>q.motion).map(q=>({id:q.id,x:q.x,y:q.y})),
    events:r.events.map(e=>!!e.fired)});
   log.elapsed+=dt;
   if(done(r,phase,log.elapsed)){log.phase++;log.elapsed=0;}
   if(r.status!=='playing'||r.time>r.level.routeTimeout){
    log.end=r.status;log.cause=r.deathCause;capture('end');r.step=original;
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
   }
  };
 },{helpers,mode});
 await p.waitForFunction(()=>thirdTunnelPlay.end,undefined,{timeout:35000});
 const result=await p.evaluate(()=>({...thirdTunnelPlay,completed:!!__OOD__.save.completed['2-3-3']}));
 for(const [name,png]of Object.entries(result.images)){
  const file='2-3-3-browser-'+mode+'-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
 }
 results.push(result);
 await fs.writeFile(root+'/tests/poki-part-two-third-tunnel-browser.json',JSON.stringify({
  method:'Current browser animation loop with document keyboard input, no manual physics stepping.',
  ready_for_1_to_1:false,results
 },null,2));
 console.log({mode,end:result.end,cause:result.cause,time:result.frames.at(-1).time,phase:result.phase});
 if(mode==='main'?(result.end!=='won'||!result.completed):(result.end!=='dead'||result.cause!=='fall'))
  throw Error('Third tunnel '+mode+' route failed');
 const reset=await p.evaluate(()=>{
  document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
  document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
  const r=__OOD__.runtime;
  return{id:r.level.id,time:r.time,player:[r.player.x,r.player.y],
   platforms:r.platforms.map(q=>[q.id,q.x,q.y]),events:r.events.map(e=>e.fired)};
 });
 if(reset.id!=='2-3-3'||reset.time!==0||reset.events.some(Boolean))throw Error('Retry did not restore third tunnel');
 const initial=await p.evaluate(()=>__OOD__.runtime.level.platforms.map(q=>[q.id,q.x,q.y]));
 if(JSON.stringify(initial)!==JSON.stringify(reset.platforms))throw Error('Retry left a tunnel piece displaced');
 resets.push({...reset,mode});
}
await fs.writeFile(root+'/tests/poki-part-two-third-tunnel-retry.json',JSON.stringify(resets,null,2));
console.log({resets:resets.length,passed:true});

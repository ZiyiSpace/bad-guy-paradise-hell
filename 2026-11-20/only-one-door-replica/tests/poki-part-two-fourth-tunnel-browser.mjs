const fs=await import('node:fs/promises'),t=await taskSpace(4),p=t.page('p2');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
 .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers={input:await load('route-input'),condition:await load('route-condition')};
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__?.levels.find(l=>l.id==='2-3-4')?.referenceSpikePixels,undefined,{timeout:10000});
const results=[],resets=[];
for(const mode of ['main','well-walk','shaft-walk','late-release']){
 await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-3-4'));
 });
 await p.evaluate(async({helpers,mode})=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const routeInput=(0,eval)('('+helpers.input+')'),done=(0,eval)('('+helpers.condition+')');
  const r=__OOD__.runtime,original=r.step,held={},route=structuredClone(r.level.route);
  if(mode==='shaft-walk')route.splice(10,3,
   {run:'right',untilX:867},{for:2});
  if(mode==='late-release')route[11].untilX=867;
  const log=window.fourthTunnelPlay={id:'2-3-4',mode,phase:0,elapsed:0,frames:[],images:{},route};
  const capture=name=>{if(!log.images[name])log.images[name]=document.querySelector('canvas').toDataURL('image/png');};
  capture('start');
  r.step=function(dt,input){
   const phase=route[log.phase]||route.at(-1);
   let desired=r.status==='playing'?routeInput(r,phase,log.elapsed):{};
   if(mode==='well-walk')desired={right:true};
   for(const [name,code]of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
    if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
     document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));held[name]=desired[name];
    }
   }
   original.call(r,dt,input);
   if(log.phase===11)capture('shaft-jump');
   if(r.player.y>180&&r.player.x>850)capture('shaft-descending');
   log.frames.push({time:r.time,phase:log.phase,player:{...r.player},input:{...input}});
   log.elapsed+=dt;
   if(done(r,phase,log.elapsed)){log.phase++;log.elapsed=0;}
   if(r.status!=='playing'||r.time>r.level.routeTimeout||(mode==='late-release'&&r.time>6)){
    log.end=r.status;log.cause=r.deathCause;capture('end');r.step=original;
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
   }
  };
 },{helpers,mode});
 await p.waitForFunction(()=>fourthTunnelPlay.end,undefined,{timeout:35000});
 const result=await p.evaluate(()=>({...fourthTunnelPlay,completed:!!__OOD__.save.completed['2-3-4']}));
 for(const [name,png]of Object.entries(result.images)){
  const file='2-3-4-browser-'+mode+'-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
 }
 results.push(result);
 await fs.writeFile(root+'/tests/poki-part-two-fourth-tunnel-browser.json',JSON.stringify({
  method:'Current browser animation loop with document keyboard input, no manual physics stepping.',
  ready_for_1_to_1:false,results
 },null,2));
 console.log({mode,end:result.end,cause:result.cause,time:result.frames.at(-1).time,phase:result.phase,
  player:result.frames.at(-1).player});
 const last=result.frames.at(-1).player;
 const failed=mode==='main'?(result.end!=='won'||!result.completed):
  mode==='late-release'?(result.end!=='playing'||last.groundId!=='shaft-right-wall'):
  (result.end!=='dead'||result.cause!=='spike');
 if(failed)
  throw Error('Fourth tunnel '+mode+' route failed');
 const reset=await p.evaluate(()=>{
  document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
  document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
  const r=__OOD__.runtime;
  return{id:r.level.id,time:r.time,player:[r.player.x,r.player.y],
   platforms:r.platforms.map(q=>[q.id,q.x,q.y]),events:r.events.map(e=>e.fired)};
 });
 if(reset.id!=='2-3-4'||reset.time!==0||reset.events.some(Boolean)||
   JSON.stringify(reset.player)!==JSON.stringify([78,114]))throw Error('Retry did not restore fourth tunnel');
 const initial=await p.evaluate(()=>__OOD__.runtime.level.platforms.map(q=>[q.id,q.x,q.y]));
 if(JSON.stringify(initial)!==JSON.stringify(reset.platforms))throw Error('Retry left a tunnel piece displaced');
 resets.push({...reset,mode});
}
await fs.writeFile(root+'/tests/poki-part-two-fourth-tunnel-retry.json',JSON.stringify(resets,null,2));
console.log({resets:resets.length,passed:true});

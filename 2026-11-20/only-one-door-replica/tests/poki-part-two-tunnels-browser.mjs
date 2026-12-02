const fs=await import('node:fs/promises'),t=await taskSpace(4),p=t.page('p2');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
 .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const helpers={input:await load('route-input'),condition:await load('route-condition')};
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__?.levels.find(l=>l.id==='2-3-2')?.reference,undefined,{timeout:10000});
const results=[],resets=[];
for(const [id,mode] of [['2-3-1','main'],['2-3-1','walk'],['2-3-2','main'],['2-3-2','walk'],['2-3-2','no-final-jump']]){
 await p.evaluate(id=>{
  for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
 },id);
 await p.evaluate(async({helpers,id,mode})=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const routeInput=(0,eval)('('+helpers.input+')'),done=(0,eval)('('+helpers.condition+')');
  const r=__OOD__.runtime,original=r.step,held={};
  const log=window.tunnelsPlay={id,mode,phase:0,elapsed:0,frames:[],images:{},landings:[]};
  const capture=name=>{if(!log.images[name])log.images[name]=document.querySelector('canvas').toDataURL('image/png');};
  capture('start');
  r.step=function(dt,input){
   let desired=r.status==='playing'?routeInput(r,r.level.route[log.phase]||r.level.route.at(-1),log.elapsed):{};
   if(mode==='walk')desired=id==='2-3-1'?{left:true}:{right:true};
   if(mode==='no-final-jump'&&log.phase>=12)desired={right:true};
   for(const [name,code]of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
    if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
     document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));held[name]=desired[name];
    }
   }
   original.call(r,dt,input);
   if(r.player.onGround&&!log.landings.includes(r.player.groundId))log.landings.push(r.player.groundId);
   if(id==='2-3-1'&&r.findById('falling-ceiling').y===396)capture('pit-filled');
   if(id==='2-3-2'&&r.player.x>780&&r.player.y<310)capture('last-lift');
   log.frames.push({time:r.time,phase:log.phase,player:{...r.player},input:{...input},
    platforms:r.platforms.filter(q=>q.motion).map(q=>({id:q.id,x:q.x,y:q.y,oneWay:q.oneWay})),
    events:r.events.map(e=>!!e.fired)});
   log.elapsed+=dt;
   if(r.level.route[log.phase]&&done(r,r.level.route[log.phase],log.elapsed)){log.phase++;log.elapsed=0;}
   if(r.status!=='playing'||r.time>r.level.routeTimeout){
    log.end=r.status;log.cause=r.deathCause;capture('end');r.step=original;
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
   }
  };
 },{helpers,id,mode});
 await p.waitForFunction(()=>tunnelsPlay.end,undefined,{timeout:35000});
 const result=await p.evaluate(()=>({...tunnelsPlay,completed:!!__OOD__.save.completed[tunnelsPlay.id]}));
 for(const [name,png]of Object.entries(result.images)){
  const file=id+'-browser-'+mode+'-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
 }
 results.push(result);
 await fs.writeFile(root+'/tests/poki-part-two-tunnels-browser.json',JSON.stringify({
  method:'Current browser animation loop with document keyboard input, no manual physics stepping.',
  ready_for_1_to_1:false,results
 },null,2));
 console.log({id,mode,end:result.end,cause:result.cause,time:result.frames.at(-1).time,landings:result.landings});
 if(mode==='main'?(result.end!=='won'||!result.completed):
  (result.end!=='dead'||result.cause!==(id==='2-3-1'?'spike':'fall')))throw Error(id+' '+mode+' route failed');
 const reset=await p.evaluate(()=>{
  document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
  document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
  const r=__OOD__.runtime;
  return{id:r.level.id,time:r.time,player:[r.player.x,r.player.y],
   platforms:r.platforms.map(q=>[q.id,q.x,q.y]),events:r.events.map(e=>e.fired)};
 });
 if(reset.id!==id||reset.time!==0||reset.events.some(Boolean))throw Error('Retry did not restore '+id);
 const initial=await p.evaluate(()=>__OOD__.runtime.level.platforms.map(q=>[q.id,q.x,q.y]));
 if(JSON.stringify(initial)!==JSON.stringify(reset.platforms))throw Error('Retry left a moving tunnel piece displaced');
 resets.push({...reset,mode});
}
await fs.writeFile(root+'/tests/poki-part-two-tunnels-retry.json',JSON.stringify(resets,null,2));
console.log({resets:resets.length,passed:true});

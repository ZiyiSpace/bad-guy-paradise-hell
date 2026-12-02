const fs=await import('node:fs/promises'),task=await taskSpace(4),p=task.page('p2');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
 .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const code={input:await load('route-input'),condition:await load('route-condition')};
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__?.levels.some(l=>l.id==='2-2-5'),undefined,{timeout:10000});
const results=[];
for(const mode of ['main','miss-box','wait-return']){
 await p.evaluate(()=>{
  for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id==='2-2-5'));
 });
 await p.evaluate(async({code,mode})=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const inputFor=(0,eval)('('+code.input+')'),done=(0,eval)('('+code.condition+')');
  const r=__OOD__.runtime,step=r.step,held={};
  const log=window.actualShapes5={id:'2-2-5',mode,phase:0,elapsed:0,
   frames:[],images:{},landings:[],filled:false,returned:false};
  const capture=name=>{if(!log.images[name])log.images[name]=document.querySelector('canvas').toDataURL('image/png');};
  capture('start');
  r.step=function(dt,input){
   let desired=r.status==='playing'?inputFor(r,r.level.route[log.phase]||r.level.route.at(-1),log.elapsed):{};
   if(mode==='wait-return'&&log.returned)desired={};
   for(const [name,code]of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
    if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
     document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));
     held[name]=desired[name];
    }
   }
   step.call(r,dt,input);
   if(r.player.onGround&&!log.landings.includes(r.player.groundId))log.landings.push(r.player.groundId);
   if(r.findById('filled-pit').alive&&!log.filled){log.filled=true;capture('pit-filled');}
   if(r.portalTransit)capture('portal-transit');
   if(r.lastPortal&&!r.portalTransit&&!log.returned){log.returned=true;capture('returned-top');}
   const box=r.findById('delivery-box');
   log.frames.push({time:r.time,phase:log.phase,player:{...r.player},input:{...input},
    box:{x:box.x,y:box.y,vx:box.pushVx,vy:box.pushVy,alive:box.alive},
    bridge:r.findById('filled-pit').alive,portal:{...r.findById('return-spiral')},
    transit:!!r.portalTransit,saws:r.saws.map(q=>({x:q.x,y:q.y,r:q.r})),
    events:r.events.map(e=>!!e.fired)});
   log.elapsed+=dt;
   if(r.level.route[log.phase]&&done(r,r.level.route[log.phase],log.elapsed)){
    log.phase++;log.elapsed=0;
    if(mode==='miss-box'&&log.phase===4)log.phase=5;
   }
   if(r.status!=='playing'||r.time>r.level.routeTimeout){
    log.end=r.status;log.cause=r.deathCause;capture('end');r.step=step;
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
   }
  };
 },{code,mode});
 await p.waitForFunction(()=>actualShapes5.end,undefined,{timeout:45000});
 const result=await p.evaluate(()=>({...actualShapes5,completed:!!__OOD__.save.completed['2-2-5']}));
 for(const[name,png]of Object.entries(result.images)){
  const file='2-2-5-browser-'+mode+'-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
 }
 results.push(result);
 await fs.writeFile(root+'/tests/poki-part-two-fifth-browser.json',JSON.stringify({
  method:'Current browser animation loop with document keyboard input; no manual physics stepping.',
  ready_for_1_to_1:false,results
 },null,2));
 console.log({id:'2-2-5',mode,end:result.end,cause:result.cause,time:result.frames.at(-1).time,
  filled:result.filled,returned:result.returned,landings:result.landings});
 if(mode==='main'){
  if(result.end!=='won'||!result.completed||!result.filled||!result.returned)throw Error('Main passage or preserved bridge missing');
  const arrival=result.frames.find(f=>f.bridge&&!f.transit&&f.portal.uses===1);
  if(!arrival||!arrival.portal.hidden||arrival.portal.enabled||arrival.box.alive)throw Error('Portal returned with incorrect world state');
 }else if(result.end!=='dead'||result.cause!==(mode==='miss-box'?'spike':'saw'))
  throw Error('Wrong route did not fail for the observed cause: '+mode);
}
const reset=await p.evaluate(()=>{
 document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
 document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
 const r=__OOD__.runtime,box=r.findById('delivery-box'),portal=r.findById('return-spiral');
 return {id:r.level.id,player:[r.player.x,r.player.y],box:[box.x,box.y,box.pushVx,box.pushVy,box.alive],
  bridge:r.findById('filled-pit').alive,portal:{uses:portal.uses,hidden:portal.hidden,enabled:portal.enabled},
  saws:r.saws.map(q=>[q.x,q.r]),time:r.time,events:r.events.map(e=>e.fired)};
});
if(reset.id!=='2-2-5'||JSON.stringify(reset.box)!=='[750,36,0,0,true]'||reset.bridge||
 reset.portal.uses||!reset.portal.hidden||!reset.portal.enabled||reset.events.some(Boolean)||
 reset.time!==0||reset.saws.some(s=>s[0]!==-180||s[1]!==57))throw Error('R did not restore box, pit, portal and saw train');
await fs.writeFile(root+'/tests/poki-part-two-fifth-retry.json',JSON.stringify(reset,null,2));
console.log({reset:'passed'});

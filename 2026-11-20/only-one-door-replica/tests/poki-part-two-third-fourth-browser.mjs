const fs=await import('node:fs/promises'),task=await taskSpace(4),p=task.page('p2');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load=async name=>(await fs.readFile(root+'/tests/'+name+'.js','utf8'))
 .replace(/^\/\*[\s\S]*?\*\//,'').trim().replace('module.exports = ','').replace(/;$/,'');
const code={input:await load('route-input'),condition:await load('route-condition')};
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled',{cacheDisabled:true});
await p.reload();
await p.waitForFunction(()=>window.__OOD__?.levels.some(l=>l.id==='2-2-4'),undefined,{timeout:10000});
const results=[];
for(const id of ['2-2-3','2-2-4'])for(const mode of ['main','walk','shortcut']){
 await p.evaluate(id=>{
  for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
 },id);
 await p.evaluate(async({code,id,mode})=>{
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const inputFor=(0,eval)('('+code.input+')'),done=(0,eval)('('+code.condition+')');
  const r=__OOD__.runtime,step=r.step,held={};
  const log=window.actualShapes34={id,mode,phase:0,elapsed:0,jumped:false,jumpLeft:0,
   frames:[],images:{},landings:[],escaped:false};
  const capture=name=>{if(!log.images[name])log.images[name]=document.querySelector('canvas').toDataURL('image/png');};
  capture('start');
  r.step=function(dt,input){
   let desired=r.status==='playing'?inputFor(r,r.level.route[log.phase]||r.level.route.at(-1),log.elapsed):{};
   if(mode==='walk')desired=id==='2-2-3'?{left:true}:{right:true};
   if(mode==='shortcut'){
    if(id==='2-2-3'){
     if(!log.jumped&&r.player.x<=890){log.jumped=true;log.jumpLeft=.18;}
     desired={left:true,jump:log.jumpLeft>0};log.jumpLeft-=dt;
    }else desired=r.events[4].fired?{right:true}:{left:true};
   }
   for(const [name,code]of Object.entries({left:'ArrowLeft',right:'ArrowRight',jump:'KeyW'})){
    if(!!held[name]!==!!desired[name]||(desired[name]&&!input[name])){
     document.dispatchEvent(new KeyboardEvent(desired[name]?'keydown':'keyup',{code,cancelable:true}));
     held[name]=desired[name];
    }
   }
   step.call(r,dt,input);
   if(r.player.onGround&&!log.landings.includes(r.player.groundId)){
    log.landings.push(r.player.groundId);
    if(['small-square','right-wall-step','middle-cap','left-cap','falling-block-0'].includes(r.player.groundId))
     capture(r.player.groundId);
   }
   if(id==='2-2-4'&&r.door.x>750&&!log.escaped){log.escaped=true;capture('door-escaped');}
   log.frames.push({time:r.time,phase:log.phase,player:{...r.player},input:{...input},
    shapes:r.platforms.filter(q=>q.pushable).map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,vx:q.pushVx,vy:q.pushVy})),
    events:r.events.map(e=>!!e.fired),door:{x:r.door.x,y:r.door.y}});
   log.elapsed+=dt;
   if(mode==='main'&&r.level.route[log.phase]&&done(r,r.level.route[log.phase],log.elapsed)){
    log.phase++;log.elapsed=0;
   }
   if(r.status!=='playing'||r.time>r.level.routeTimeout||(id==='2-2-3'&&mode==='walk'&&r.time>4)){
    log.end=r.status;log.cause=r.deathCause;
    capture('end');r.step=step;
    for(const code of ['ArrowLeft','ArrowRight','KeyW'])document.dispatchEvent(new KeyboardEvent('keyup',{code}));
   }
  };
 },{code,id,mode});
 await p.waitForFunction(()=>actualShapes34.end,undefined,{timeout:35000});
 const result=await p.evaluate(()=>({...actualShapes34,completed:!!__OOD__.save.completed[actualShapes34.id]}));
 for(const[name,png]of Object.entries(result.images)){
  const file=id+'-browser-'+mode+'-'+name+'.png';
  await fs.writeFile(root+'/tests/'+file,Buffer.from(png.split(',')[1],'base64'));result.images[name]=file;
 }
 results.push(result);
 await fs.writeFile(root+'/tests/poki-part-two-third-fourth-browser.json',JSON.stringify({
  method:'Current browser animation loop with document keyboard input; no manual physics stepping.',
  ready_for_1_to_1:false,results
 },null,2));
 console.log({id,mode,end:result.end,cause:result.cause,landings:result.landings,escaped:result.escaped});
 const expected=mode==='main'?'won':id==='2-2-3'&&mode==='walk'?'playing':'dead';
 if(result.end!==expected)throw Error('Browser route outcome mismatch: '+id+' '+mode);
 if(expected==='playing'&&(Math.abs(result.frames.at(-1).player.x-777)>2||result.frames.at(-1).player.y!==402))
  throw Error('Blind walk did not remain blocked below the bottom cap');
 if(mode==='main'&&!result.completed)throw Error('Browser did not record the current passage');
 if(mode==='main'&&id==='2-2-3'&&!['small-square','right-wall-step','middle-cap','left-cap'].every(q=>result.landings.includes(q)))
  throw Error('Third stage skipped a source route landing');
 if(mode==='main'&&id==='2-2-4'&&(!result.escaped||!result.frames.some(f=>f.shapes.every(q=>q.w===144)&&f.door.x===174)))
  throw Error('Fourth stage did not widen before the door escaped');
}
const resets=[];
for(const id of ['2-2-3','2-2-4']){
 const reset=await p.evaluate(id=>{
  __OOD__.startLevel(__OOD__.levels.findIndex(l=>l.id===id));
  const r=__OOD__.runtime;
  r.platforms.filter(q=>q.pushable).forEach(q=>{q.x+=47;q.w+=17;q.pushVx=200;});
  r.door.x+=100;
  document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));
  document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}));
  const current=__OOD__.runtime;
  return {id,player:[current.player.x,current.player.y],door:[current.door.x,current.door.y],
   shapes:current.platforms.filter(q=>q.pushable).map(q=>[q.x,q.y,q.w,q.pushVx,q.pushVy]),
   expected:current.level.platforms.filter(q=>q.pushable).map(q=>[q.x,q.y,q.w,0,0]),
   events:current.events.map(e=>e.fired)};
 },id);
 if(JSON.stringify(reset.shapes)!==JSON.stringify(reset.expected)||reset.events.some(Boolean)||
  reset.door[0]!== (id==='2-2-3'?66:174))throw Error('R did not restore shape widths, positions and door');
 resets.push(reset);
}
await fs.writeFile(root+'/tests/poki-part-two-third-fourth-retry.json',JSON.stringify(resets,null,2));
console.log({resets:resets.length});

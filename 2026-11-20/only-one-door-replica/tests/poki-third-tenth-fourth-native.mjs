const fs=await import('node:fs/promises');
const root='/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/';
const input=(await fs.readFile(root+'tests/tenth-fourth-input.js','utf8'))
  .replace(/^\/\*[\s\S]*?\*\//,'').replace('module.exports = ','').trim().replace(/;$/,'');
let code=(await fs.readFile(root+'tests/poki-third-tenth-first-native.mjs','utf8'))
  .replaceAll('3-10-1','3-10-4')
  .replaceAll('tenth-first','tenth-fourth')
  .replaceAll('first room','fourth room')
  .replaceAll('===4','===6')
  .replaceAll('Four','Six')
  .replaceAll('fourPhysicalActors','sixPhysicalActors')
  .replaceAll('fourVisibleActors','sixVisibleActors');
const edit=`
code=code.replace(
  /    let left=part\\.run==='left',right=part\\.run==='right';[\\s\\S]*?phase:log\\.phase};/,
  ${JSON.stringify(`
    const keys=(${input})(r,part,log);
    return {keys:[...(keys.left?['ArrowLeft']:[]),...(keys.right?['ArrowRight']:[]),
      ...(keys.jump?['Space']:[])],phase:log.phase};
  `)}
).replace('const log=__nativeFinale,r=__OOD__.runtime;',${JSON.stringify(`
    const log=__nativeFinale,r=__OOD__.runtime;
    if(!log.seenSix&&r.time>0.1){
      const c=document.querySelector('canvas');
      const visible=new PokiVisibleActors.Tracker().read(
        c.getContext('2d').getImageData(0,0,960,540).data,960,540,r.time*1000);
      if(visible.actors.length===6){
        log.seenSix=true;
        log.trace.push({phase:log.phase,time:r.time,
          actors:r.players.map(p=>({...p})),visibleActors:visible.actors});
        log.images.push({phase:'six-visible',png:c.toDataURL('image/png')});
      }
    }
  `)}).replace('type:e.type,code:e.code,trusted:e.isTrusted',
  'type:e.type,code:e.code,trusted:e.isTrusted,time:__OOD__.runtime.time,actors:__OOD__.runtime.players.map(p=>({x:p.x,y:p.y,ground:p.onGround}))');
`;
code=code.replace("await new Function('taskSpace'",edit+"\nawait new Function('taskSpace'");
await new Function('taskSpace','return (async()=>{'+code+'})()')(taskSpace);

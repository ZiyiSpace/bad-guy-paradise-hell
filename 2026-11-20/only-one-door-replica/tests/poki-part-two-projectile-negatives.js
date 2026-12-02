const fs=require('fs'),levels=require('../outputs/js/levels'),{Runtime}=require('../outputs/js/core');
const inputFor=require('./route-input'),done=require('./route-condition');
const cases=[['2-7-1','straight'],['2-7-1','early-lower'],['2-7-2','direct-wall'],
  ['2-7-3','old-gap'],['2-7-3','false-gap'],['2-7-3','old-door'],
  ['2-7-4','early-button'],['2-7-4','no-stair-jumps'],
  ['2-7-5','wrong-button'],['2-7-5','skip-third'],['2-7-5','central-pad']];
const results=[];
for(const[id,variant]of cases){
  const l=levels.find(l=>l.id===id),r=new Runtime(l),route=structuredClone(l.route);
  if(variant==='straight')route.splice(0,route.length,{run:'right',untilX:999});
  if(variant==='early-lower')route.splice(16,route.length-16,{run:'right',untilX:999});
  if(variant==='direct-wall')route.splice(5,route.length-5,{run:'right',untilX:999});
  if(variant==='old-gap')route.splice(6,route.length-6,{run:'left',dir:'left',untilX:222},{untilGround:true},{for:4});
  if(variant==='false-gap')route.splice(10,route.length-10,{for:1.5});
  if(variant==='old-door')route[13]={run:'right',untilX:999};
  if(variant==='early-button')route.splice(0,route.length,{run:'left',dir:'left',untilX:264},{for:7});
  if(variant==='no-stair-jumps')route.splice(11,route.length-11,{run:'left',dir:'left',untilX:0});
  if(variant==='wrong-button')route.splice(0,route.length,{run:'right',untilX:804},{for:4});
  if(variant==='skip-third')route.splice(9,route.length-9,{run:'right',untilX:477},{holdX:474,for:10});
  if(variant==='central-pad')route[9]={run:'left',dir:'left',untilX:225};
  let phase=0,elapsed=0;
  for(let f=0;f<55*120&&r.status==='playing'&&phase<route.length;f++){
    const q=route[phase];r.step(1/120,inputFor(r,q,elapsed));elapsed+=1/120;
    if(done(r,q,elapsed)){phase++;elapsed=0;}
  }
  const result={id,variant,end:r.status,cause:r.deathCause,time:r.time,phase,
    player:r.player,sequence:r.projectileSequenceStep,impacts:r.projectileImpacts};
  results.push(result);console.log({id,variant,end:r.status,cause:r.deathCause,time:r.time,
    phase,x:r.player.x,y:r.player.y,sequence:r.projectileSequenceStep});
}
fs.writeFileSync(__dirname+'/poki-part-two-projectile-negatives.json',JSON.stringify(results,null,2));

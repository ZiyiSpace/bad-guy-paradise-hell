const fs=require('fs'),levels=require('../outputs/js/levels.js'),{run}=require('./poki-third-twelfth-check.js');
const candidates=[];
for(const y of [150,155,165,180]){
  const l=levels.find(l=>l.id==='3-15-2'),route=JSON.parse(JSON.stringify(l.route));
  route[0].jetBrakeY=y;route[1].jetBrakeY=190;
  const r=run(l,60,route);candidates.push({id:l.id,variant:{parkingY:y},status:r.status,cause:r.cause,time:r.time,route});
}
for(const wait of [5,5.5,6,7]){
  const l=levels.find(l=>l.id==='3-15-5'),route=JSON.parse(JSON.stringify(l.route));
  route[1].for=wait;
  const r=run(l,60,route);candidates.push({id:l.id,variant:{leftWait:wait},status:r.status,cause:r.cause,time:r.time,route});
}
function fine(x,y,condition){return Object.assign({brakeX:x,jetBrakeY:y,brakeTolerance:0.3,jetTolerance:0.2},
  condition||{untilStopX:x,stopTolerance:0.5});}
for(const strategy of ['upper-stair','upper-right','lower-stair']){
  const l=levels.find(l=>l.id==='3-15-4');
  const prefix=l.route.slice(0,3),routes={
    'upper-stair':[fine(328,160,{for:3.6}),fine(676,160),fine(676,219,{for:1.9}),
      fine(716,219),fine(716,272,{for:1.9}),fine(732,272),fine(732,282,{for:3})],
    'upper-right':[fine(328,160,{for:3.6}),fine(784,160),fine(784,219,{for:1.9}),
      fine(716,219),fine(716,272,{for:1.9}),fine(732,272),fine(732,282,{for:3})],
    'lower-stair':l.route.slice(3)
  };
  const route=prefix.concat(routes[strategy]),r=run(l,60,route);
  candidates.push({id:l.id,variant:{strategy},status:r.status,cause:r.cause,time:r.time,phase:r.phase,
    player:{x:r.player.x,y:r.player.y},route});
}
fs.writeFileSync(__dirname+'/poki-third-fifteenth-search.json',JSON.stringify(candidates,null,2));
for(const r of candidates)console.log({id:r.id,variant:r.variant,status:r.status,cause:r.cause,time:r.time,phase:r.phase,player:r.player});

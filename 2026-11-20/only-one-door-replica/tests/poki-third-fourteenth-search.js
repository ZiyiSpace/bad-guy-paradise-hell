const fs=require('fs'),levels=require('../outputs/js/levels.js');
const {run}=require('./poki-third-twelfth-check.js');
const level=levels.find(l=>l.id==='3-14-3'),results=[];
for(const x of [240,330,420,550,640,730])for(const y of [140,220,300,390]){
  const route=[{brakeX:x,jetBrakeY:y,for:10.5},
    {brakeX:714,jetBrakeY:101,untilStopX:714},{holdX:724,jump:true,for:10}];
  const r=run(level,60,route);
  results.push({x,y,status:r.status,time:r.time,phase:r.phase,cause:r.cause,route});
}
fs.writeFileSync(__dirname+'/poki-third-fourteenth-search.json',JSON.stringify(results,null,2));
console.log(results.filter(r=>r.status==='won'));
console.log('longest',results.sort((a,b)=>b.time-a.time).slice(0,4));

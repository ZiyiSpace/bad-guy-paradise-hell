const fs=require('fs'),assert=require('assert/strict');
const levels=require('../outputs/js/levels.js'),{run}=require('./poki-third-twelfth-check.js');
const result=levels.filter(l=>l.chapter===3&&l.doorNo===15).map(l=>run(l));
fs.writeFileSync(__dirname+'/poki-third-fifteenth-first-round.json',JSON.stringify(result,null,2));
for(const r of result)console.log({id:r.id,status:r.status,cause:r.cause,time:r.time,phase:r.phase,
  player:{x:r.player.x,y:r.player.y,w:r.player.w,h:r.player.h}});
if(process.argv.includes('--assert'))for(const r of result)assert.equal(r.status,'won',r.id);

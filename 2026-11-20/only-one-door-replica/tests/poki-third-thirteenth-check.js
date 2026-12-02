const fs=require('fs'),assert=require('assert/strict');
const levels=require('../outputs/js/levels.js');
const {run}=require('./poki-third-twelfth-check.js');
const chosen=process.argv[2]||'all';
const results=levels.filter(l=>l.chapter===3&&l.doorNo===13&&
  (chosen==='all'||l.stage===Number(chosen))).map(l=>run(l));
fs.writeFileSync(__dirname+'/poki-third-thirteenth-route-results.json',JSON.stringify(results,null,2));
for(const r of results)console.log({id:r.id,status:r.status,phase:r.phase,time:r.time,
  cause:r.cause,player:{x:r.player.x,y:r.player.y,ground:r.player.groundId},events:r.events});
if(process.argv.includes('--assert'))for(const r of results)assert.equal(r.status,'won',r.id);

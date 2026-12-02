const fs=require('fs');
const levels=require('../outputs/js/levels.js'),{run}=require('./poki-third-twelfth-check.js');
const rows=levels.filter(l=>l.chapter===3&&l.doorNo===16&&!l.generated&&l.reference).map(l=>run(l));
fs.writeFileSync(__dirname+'/poki-third-sixteenth-first-round.json',JSON.stringify(rows,null,2));
for(const r of rows)console.log({id:r.id,status:r.status,time:r.time,phase:r.phase,
  cause:r.cause,player:{x:r.player.x,y:r.player.y,ground:r.player.groundId},
  trace:r.trace.map(t=>({phase:t.phase,time:t.time,x:t.player.x,y:t.player.y,ground:t.player.groundId}))});
if(process.argv.includes('--assert'))for(const r of rows)require('assert/strict').equal(r.status,'won',r.id);

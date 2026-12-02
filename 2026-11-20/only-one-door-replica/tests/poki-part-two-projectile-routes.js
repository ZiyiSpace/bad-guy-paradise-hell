const fs = require('fs');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const results = [];
for (const l of levels.filter(l => /^2-7-/.test(l.id))) {
  const r = new Runtime(l), trace = [];
  let phase = 0, elapsed = 0;
  for (let f = 0; f < 55 * 120 && r.status === 'playing'; f++) {
    const q = l.route[phase] || l.route.at(-1);
    r.step(1/120, inputFor(r,q,elapsed)); elapsed += 1/120;
    if (f%12===0)trace.push({time:r.time,phase,player:{...r.player},
      shots:r.projectiles.map(b=>({...b})),sequence:r.projectileSequenceStep,
      impacts:{...r.projectileImpacts}});
    if(done(r,q,elapsed)){phase++;elapsed=0;}
  }
  const result = {id:l.id,end:r.status,cause:r.deathCause,time:r.time,phase,player:r.player,
    impacts:r.projectileImpacts,sequence:r.projectileSequenceStep,trace};
  results.push(result);
  console.log({id:l.id,end:r.status,cause:r.deathCause,time:r.time,phase,x:r.player.x,y:r.player.y});
}
fs.writeFileSync(__dirname+'/poki-part-two-projectile-routes.json',JSON.stringify(results,null,2));
if(results.some(r=>r.end!=='won'))process.exitCode=1;

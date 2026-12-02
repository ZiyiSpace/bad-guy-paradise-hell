// node scripts/verify-v23-progression.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../2026-11-20/only-one-door-replica/outputs/js/game.js'),'utf8').split('  // BEGIN PROGRESSION POLICY\n')[1].split('  // END PROGRESSION POLICY')[0];
const policy=Function(source+'\nreturn {progressionKind,progressionDelay};')();
const cases=[[{"chapter":1,"doorNo":1},{"chapter":1,"doorNo":1},false,"stage",0.32],[{"chapter":1,"doorNo":1},{"chapter":1,"doorNo":2},false,"door",0.48],[{"chapter":1,"doorNo":16},{"chapter":2,"doorNo":1},false,"chapter",1.05],[{"chapter":3,"doorNo":20},null,false,"finale",1.05],[{"chapter":1,"doorNo":1},{"chapter":1,"doorNo":1},true,"finale",1.05]];
for(const [a,b,f,k,d] of cases){assert.equal(policy.progressionKind(a,b,f),k);assert.equal(policy.progressionDelay(k),d);}
console.log('Five progression policy cases passed; actual game and browser tests separate.');

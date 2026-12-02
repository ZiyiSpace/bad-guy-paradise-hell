const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input');
const done = require('./route-condition');
const level = levels.find(l => l.id === '3-4-4');
function play(hz = 60, alternate = level) {
  const r = new Runtime(alternate), trace = [], observed = [0,1,2,3].map(() => [Infinity,-Infinity]);
  let phase = 0, elapsed = 0, bank = 0;
  while (r.time < 12 && r.status === 'playing') {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = alternate.route[phase] || {};
      r.step(1 / 120, inputFor(r, part, elapsed));
      r.spikes.forEach((s,i) => {
        observed[i][0] = Math.min(observed[i][0],s.x);
        observed[i][1] = Math.max(observed[i][1],s.x);
      });
      bank -= 1 / 120; elapsed += 1 / 120;
      if (done(r, part, elapsed + 1e-9)) {
        trace.push({ phase, time: r.time, x: r.player.x, y: r.player.y,
          status: r.status, pit: [r.pits[0].left,r.pits[0].right] });
        elapsed = 0; phase++;
      }
    }
  }
  return { r, trace, phase, observed };
}
const results = [];
for (const hz of [30,60,120]) {
  const { r, trace, phase, observed } = play(hz);
  assert.equal(r.status, 'won', JSON.stringify({ phase, cause: r.deathCause, player: r.player, trace }));
  assert.equal(r.pits[0].left,354); assert.equal(r.pits[0].right,390);
  assert.ok(trace.find(t => t.phase === 5).pit[0] === 390, 'pit closed before second jump');
  assert.ok(trace.find(t => t.phase === 7).pit[0] === 354, 'pit open after second jump');
  assert.equal(observed[1][1],408,'second teeth move right then return');
  assert.equal(observed[2][0],516,'third teeth move left then return');
  assert.equal(observed[3][0],560,'last teeth retreat to the measured lower turnaround');
  assert.ok(observed[3][1] >= 710,'last teeth first move slowly right');
  const finishTime = r.time; r.reset(); const fresh = new Runtime(level);
  for (const key of ['platforms','spikes','events','pending','pits','player','door'])
    assert.deepEqual(r[key],fresh[key],key + ' reset');
  results.push({ hz, status: 'won', time: finishTime, trace, observed, reset: 'passed' });
}
const walk = structuredClone(level); walk.route = [{ run: 'right',untilX:870 }];
assert.equal(play(60,walk).r.deathCause,'spike','walking into the first teeth fails');
const noSecond = structuredClone(level); noSecond.route[6].jump = false;
assert.equal(play(60,noSecond).r.deathCause,'spike','second teeth also require a jump');
function dropIntoGap(open) {
  const r = new Runtime(level);
  r.player.x = 366; r.player.y = 187;
  if (open) r.runAction({ type:'pitMorph',ids:['behind-gap'],left:354,right:390,bottom:620 });
  for (let i=0;i<90 && r.status === 'playing';i++) r.step(1/120,{});
  return r;
}
assert.equal(dropIntoGap(false).player.y,187,'closed floor supports the actor');
assert.ok(dropIntoGap(true).player.y > 324,'open pit removes the entire floor thickness');
assert.equal(levels.filter(l => l.id === level.id).length,1);
console.log(JSON.stringify({ results, negatives:['first teeth walk','second teeth walk'],
  comparison:'closed floor supports vs open pit drops',referenceComplete:false },null,2));

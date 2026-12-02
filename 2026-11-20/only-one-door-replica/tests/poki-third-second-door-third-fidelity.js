const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const level = levels.find(l => l.id === '3-2-3');
function play(route = level.route, hz = 60) {
  const r = new Runtime(level);
  let phase = 0, elapsed = 0, bank = 0;
  while (r.status === 'playing' && r.time < 15) {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = route[phase] || {};
      r.step(1 / 120, inputFor(r, part, elapsed));
      bank -= 1 / 120; elapsed += 1 / 120;
      if (done(r, part, elapsed + 1e-9)) { phase++; elapsed = 0; }
    }
  }
  return { r, phase };
}
const result = [];
for (const hz of [30,60,120]) {
  const { r, phase } = play(undefined, hz);
  assert.equal(r.status, 'won', r.deathCause + ', phase ' + phase);
  assert.equal(r.door.y, 288);
  assert.equal(r.findById('first-column').y, 324);
  assert.equal(r.findById('flying-column').y, 324);
  assert.equal(r.findById('exit-column').y, 324);
  assert.ok(r.pits.every(p => p.right - p.left === 36));
  r.reset();
  assert.ok(r.events.every(e => !e.fired));
  assert.equal(r.pending.length, 0);
  assert.equal(r.door.y, 324);
  assert.equal(r.findById('exit-side-spike').rise, 0);
  for (const p of level.platforms) {
    const actual = r.findById(p.id);
    assert.deepEqual([actual.x,actual.y,actual.w,actual.h], [p.x,p.y,p.w,p.h]);
  }
  result.push({ hz, status: 'won', phase, reset: 'passed' });
}
assert.equal(play([{ run: 'left', for: 15 }]).r.deathCause, 'fall');
const noExitJump = level.route.slice(0, -1).concat({ run: 'left', for: 2 });
assert.equal(play(noExitJump).r.deathCause, 'spike');
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ result, negatives: ['first shaft', 'raised exit side spike'],
  referenceComplete: false },null,2));

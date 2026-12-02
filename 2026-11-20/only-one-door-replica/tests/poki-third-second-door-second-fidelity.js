const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const level = levels.find(l => l.id === '3-2-2');
function play(route = level.route, hz = 60) {
  const r = new Runtime(level);
  let phase = 0, elapsed = 0, bank = 0, jumps = 0;
  while (r.status === 'playing' && r.time < 15) {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = route[phase] || {}, input = inputFor(r, part, elapsed);
      if (input.jump && !r.prevJump && r.player.onGround) jumps++;
      r.step(1 / 120, input); bank -= 1 / 120; elapsed += 1 / 120;
      if (done(r, part, elapsed + 1e-9)) { phase++; elapsed = 0; }
    }
  }
  return { r, phase, jumps };
}
const result = [];
for (const hz of [30,60,120]) {
  const { r, phase, jumps } = play(undefined, hz);
  assert.equal(r.status, 'won', r.deathCause + ', phase ' + phase);
  assert.equal(jumps, 4);
  assert.equal(r.findById('first-column').x, 210);
  assert.equal(r.findById('middle-column').w, 0);
  assert.equal(r.findById('sinking-floor').y, 720);
  assert.equal(r.findById('second-shutter').y, 720);
  assert.equal(r.findById('right-shutter').w, 36);
  r.reset();
  assert.ok(r.events.every(e => !e.fired));
  assert.equal(r.pending.length, 0);
  for (const p of level.platforms) {
    const actual = r.findById(p.id);
    assert.deepEqual([actual.x,actual.y,actual.w,actual.h], [p.x,p.y,p.w,p.h]);
    assert.equal(actual.resize, undefined);
  }
  result.push({ hz, status: 'won', phase, jumps, reset: 'passed' });
}
const straight = play([{ run: 'right', for: 15 }]).r;
assert.equal(straight.deathCause, 'fall');
const noSinkJump = level.route.map((p,i) => i === 7 ? { run: 'right', for: .21 } : p);
assert.equal(play(noSinkJump).r.deathCause, 'fall');
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ result, negatives: ['initial shaft', 'sinking floor without jump'],
  referenceComplete: false },null,2));

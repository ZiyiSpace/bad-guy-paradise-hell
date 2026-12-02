const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const level = levels.find(l => l.id === '3-2-4');
function play(route = level.route, hz = 60) {
  const r = new Runtime(level);
  let phase = 0, elapsed = 0, bank = 0;
  const trace = [];
  while (r.status === 'playing' && r.time < 20) {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = route[phase] || {};
      r.step(1 / 120, inputFor(r, part, elapsed));
      bank -= 1 / 120; elapsed += 1 / 120;
      if (done(r, part, elapsed + 1e-9)) {
        trace.push({ phase, time: r.time, x: r.player.x, y: r.player.y });
        phase++; elapsed = 0;
      }
    }
  }
  return { r, phase, trace };
}
const result = [];
for (const hz of [30, 60, 120]) {
  const { r, phase, trace } = play(undefined, hz);
  assert.equal(r.status, 'won', JSON.stringify({ cause: r.deathCause, phase,
    x: r.player.x, y: r.player.y, trace }));
  assert.equal(r.findById('first-fill').w, 36);
  assert.equal(r.findById('new-ceiling').alive, true);
  assert.equal(r.findById('moving-column').x, 546);
  assert.equal(r.findById('moving-column').y, 324);
  assert.equal(r.findById('right-pillar').x, 750);
  assert.equal(r.findById('right-pillar').y, 252);
  assert.equal(r.findById('last-lift').y, 360);
  r.reset();
  assert.ok(r.events.every(e => !e.fired));
  assert.equal(r.pending.length, 0);
  for (const p of level.platforms) {
    const actual = r.findById(p.id);
    assert.deepEqual([actual.x, actual.y, actual.w, actual.h, actual.alive, actual.solid],
      [p.x, p.y, p.w, p.h, p.alive !== false, p.solid !== false]);
  }
  result.push({ hz, status: 'won', phase, trace, reset: 'passed' });
}
assert.equal(play([{ run: 'right', for: 20 }]).r.deathCause, 'fall');
assert.equal(play([{ run: 'right', untilX: 135 },
  { run: 'right', jump: true, for: 3 }]).r.deathCause, 'fall');
const withoutColumnJump = level.route.slice(0, 7).concat({ run: 'right', for: 10 });
const failed = play(withoutColumnJump).r;
assert.equal(failed.findById('new-ceiling').alive, false);
assert.ok(failed.findById('moving-column').y > 432);
assert.equal(failed.deathCause, 'fall');
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ result, negatives: ['first shaft', 'jump above viewport',
  'column sinks without revealing overhead'], referenceComplete: false }, null, 2));

const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const level = levels.find(l => l.id === '3-3-2');
function play(route = level.route, hz = 60, limit = 12) {
  const r = new Runtime(level);
  let phase = 0, elapsed = 0, bank = 0;
  const trace = [];
  while (r.status === 'playing' && r.time < limit) {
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
const results = [];
for (const hz of [30, 60, 120]) {
  const { r, phase, trace } = play(undefined, hz);
  assert.equal(r.status, 'won', JSON.stringify({ phase, cause: r.deathCause,
    player: r.player, trace, column: r.findById('pushing-column'), events: r.events }));
  assert.equal(r.findById('pushing-column').x, 606);
  assert.equal(r.findById('column-barbs').rise, 0);
  assert.equal(r.findById('upper-spike').rise, 1);
  assert.equal(r.findById('exit-saw').x, 102);
  assert.ok(r.events.slice(1).every(e => e.fired));
  assert.equal(r.events[0].fired, false);
  const fresh = new Runtime(level);
  r.reset();
  for (const name of ['platforms', 'pits', 'saws', 'spikes', 'events', 'pending'])
    assert.deepEqual(r[name], fresh[name], name + ' reset');
  results.push({ hz, status: 'won', phase, trace, reset: 'passed' });
}
assert.equal(play([{ run: 'right', for: 1 }]).r.deathCause, 'right-input');
assert.equal(play([{ run: 'left', for: 4 }]).r.deathCause, 'spike');
assert.equal(play(level.route.slice(0, 2).concat({ for: 8 })).r.deathCause, 'spike');
const neutral = play([{ for: 3 }], 60, 4).r;
assert.equal(neutral.status, 'playing');
assert.equal(neutral.findById('pushing-column').x, 31);
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ results, negatives: ['right input', 'walk into column barbs',
  'pushed upper spike without jump', 'neutral does not trigger column'],
  referenceComplete: false }, null, 2));

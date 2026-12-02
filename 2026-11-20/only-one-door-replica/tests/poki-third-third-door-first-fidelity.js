const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const level = levels.find(l => l.id === '3-3-1');
function play(route = level.route, hz = 60, limit = 15) {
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
    player: r.player, trace, column: r.findById('return-column'), events: r.events }));
  for (let i = 0; i < 24; i++) r.step(1 / 120, {});
  assert.equal(r.findById('return-column').x, 174);
  assert.equal(r.findById('return-column').motion.active, false);
  assert.ok(r.events.slice(1).every(e => e.fired));
  assert.equal(r.events[0].fired, false);
  assert.equal(r.pits[0].bottom, 288);
  assert.equal(r.findById('return-spike').rise, 1);
  const fresh = new Runtime(level);
  r.reset();
  for (const name of ['platforms', 'pits', 'saws', 'spikes', 'events', 'pending'])
    assert.deepEqual(r[name], fresh[name], name + ' reset');
  results.push({ hz, status: 'won', phase, trace, reset: 'passed' });
}
const left = play([{ run: 'left', for: 1 }]).r;
assert.equal(left.status, 'dead');
assert.equal(left.events[0].fired, true);
const straight = play([{ run: 'right', for: 3 }]).r;
assert.equal(straight.deathCause, 'saw');
const noJump = play(level.route.slice(0, 5).concat({ for: 8 })).r;
assert.equal(noJump.deathCause, 'spike');
const neutral = play([{ for: 3 }], 60, 4).r;
assert.equal(neutral.status, 'playing');
assert.equal(neutral.findById('return-column').x, 893);
assert.equal(levels.filter(l => l.id === level.id).length, 1);
for (const prior of levels.filter(l => l.events?.some(e => e.when?.input === true))) {
  for (const key of ['left', 'right', 'jump']) {
    const r = new Runtime(prior);
    r.checkEvents({});
    assert.ok(r.events.filter(e => e.when.input === true).every(e => !e.fired));
    r.checkEvents({ [key]: true });
    assert.ok(r.events.filter(e => e.when.input === true).every(e => e.fired));
  }
}
console.log(JSON.stringify({ results, negatives: ['left input', 'straight saw',
  'push without spike jump', 'neutral leaves wall still'], referenceComplete: false }, null, 2));

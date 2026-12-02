const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const level = levels.find(l => l.id === '3-3-4');
function play(route = level.route, hz = 60, limit = 15) {
  const r = new Runtime(level), trace = [];
  let phase = 0, elapsed = 0, bank = 0;
  while (r.status === 'playing' && r.time < limit) {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = route[phase] || {};
      r.step(1 / 120, inputFor(r, part, elapsed));
      bank -= 1 / 120; elapsed += 1 / 120;
      if (done(r, part, elapsed + 1e-9)) {
        trace.push({ phase, time: r.time, x: r.player.x, y: r.player.y,
          ground: r.player.groundId });
        phase++; elapsed = 0;
      }
    }
  }
  return { r, phase, trace };
}
const results = [];
for (const hz of [30, 60, 120]) {
  const { r, phase, trace } = play(undefined, hz);
  assert.equal(r.status, 'won', JSON.stringify({ phase, cause: r.deathCause, player: r.player, trace }));
  assert.equal(r.findById('lower-floor').y, 216);
  assert.ok(r.sensors.every(s => s.fired));
  assert.equal(trace.find(t => t.phase === 3).y, 187);
  assert.equal(trace.find(t => t.phase === 9).y, 79);
  assert.equal(r.currentInput.left, false);
  assert.equal(r.currentInput.right, false);
  const fresh = new Runtime(level);
  r.reset();
  for (const name of ['platforms', 'sensors', 'pits', 'events', 'pending', 'player',
    'previousInput', 'currentInput', 'door'])
    assert.deepEqual(r[name], fresh[name], name + ' reset');
  results.push({ hz, status: 'won', trace, reset: 'passed' });
}
// Compare the source-confirmed early turn against the full button traversal.
const premature = play(level.route.slice(0, 4).concat([
  { run: 'right', untilX: 696 }, { for: 0.25 }, { run: 'left', dir: 'left', for: 0.5 }
])).r;
assert.equal(premature.deathCause, 'left-before-right-button');
const noLadder = play(level.route.slice(0, 8).concat([{ for: 3 }]), 60, 7).r;
assert.equal(noLadder.status, 'playing');
assert.equal(noLadder.player.y, 187);
assert.equal(noLadder.door.locked, true);
const neutral = play([{ for: 2 }], 60, 2).r;
assert.equal(neutral.player.y, 79);
assert.equal(neutral.pits[0].enabled, false);
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ results, negatives: ['source-confirmed early lower turn dies',
  'buttons alone do not open exit', 'neutral spawn leaves terrain intact'],
  referenceComplete: false }, null, 2));

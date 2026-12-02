const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const level = levels.find(l => l.id === '3-3-3');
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
        trace.push({ phase, time: r.time, x: r.player.x, y: r.player.y, ground: r.player.groundId });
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
  assert.deepEqual(trace.filter(t => [1, 3, 5, 7, 9, 11, 13, 15].includes(t.phase))
    .map(t => Math.round(t.y)), [115, 151, 187, 223, 259, 295, 331, 439]);
  assert.ok(r.findById('third-moving-teeth').x > 606);
  assert.ok(r.events.every(e => e.fired));
  const fresh = new Runtime(level);
  r.reset();
  for (const name of ['platforms', 'spikes', 'events', 'pending', 'player', 'droppedSurface'])
    assert.deepEqual(r[name], fresh[name], name + ' reset');
  results.push({ hz, status: 'won', trace, reset: 'passed' });
}
assert.equal(play([{ run: 'right', untilX: 800 }, { for: 3 }]).r.deathCause, 'spike');
const single = play([{ run: 'right', untilX: 732 }, { jump: true, for: 2 }], 60, 4).r;
assert.equal(single.status, 'playing');
assert.equal(single.player.y, 115);
assert.equal(single.player.groundId, 'upper-floor-bottom');
assert.equal(play([{ run: 'right', untilX: 600 },
  { jump: true, untilGroundId: 'upper-floor-bottom' }, { for: 0.12 },
  { jump: true, for: 2 }]).r.deathCause, 'spike');
const neutral = play([{ for: 3 }], 60, 3).r;
assert.equal(neutral.player.y, 79);
assert.equal(neutral.events[0].fired, false);
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ results, negatives: ['right opening lands on teeth',
  'held jump drops one surface only', 'wrong first safe gap', 'neutral stays on spawn bank'],
  referenceComplete: false }, null, 2));

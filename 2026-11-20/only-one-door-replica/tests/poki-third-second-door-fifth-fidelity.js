const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const level = levels.find(l => l.id === '3-2-5');
function play(route = level.route, hz = 60, limit = 25) {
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
        trace.push({ phase, time: r.time, x: r.player.x, y: r.player.y,
          ground: r.player.groundId });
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
    x: r.player.x, y: r.player.y, trace, events: r.events.map(e => e.fired) }));
  for (let i = 0; i < 8; i++) {
    const p = r.findById('stair-' + i);
    assert.equal(p.w, 36);
    assert.ok(Math.abs(p.x - (156 + i * 72)) < 1e-8);
    assert.equal(p.y, i === 0 ? 720 : 108 + i * 36);
  }
  assert.equal(r.findById('hidden-lift').y, 108);
  assert.equal(r.findById('wall-bump').x, 889);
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
const climb = play([{ run: 'left', hop: true, for: 20 }]).r;
assert.equal(climb.deathCause, 'fall');
const waiting = play(level.route.slice(0, 7).concat({ for: 12 })).r;
assert.equal(waiting.status, 'playing');
assert.equal(waiting.findById('stair-7').w, 0);
assert.equal(waiting.events[2].fired, false);
const noTrial = play(level.route.slice(0, 17).concat(
  { run: 'left', jump: true, for: 1 })).r;
assert.equal(noTrial.deathCause, 'fall');
const noLift = play(level.route.slice(0, 30).concat(
  { run: 'left', jump: true, for: 2 })).r;
assert.equal(noLift.deathCause, 'fall');
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ result, negatives: ['continuous climb', 'wait does not restore',
  'middle bounce without trial and return', 'first pillar sinks without lift'],
  referenceComplete: false }, null, 2));

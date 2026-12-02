const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const level = require('../outputs/js/levels').find(l => l.id === '3-1-3');
const inputFor = require('./route-input'), done = require('./route-condition');
function run(displayDt, route = level.route) {
  const r = new Runtime(level);
  let phase = 0, elapsed = 0, doorMoved = false, waited = false, jumps = 0;
  while (r.status === 'playing' && r.time < 12) {
    for (let i = 0; i < Math.round(displayDt * 120) && r.status === 'playing'; i++) {
      const part = route[phase] || {}, input = inputFor(r, part, elapsed);
      if (input.jump && !r.prevJump && r.player.onGround) jumps++;
      r.step(1 / 120, input);
      doorMoved ||= Math.abs(r.door.x - 822) > 20;
      waited ||= phase === 3;
      elapsed += 1 / 120;
      if (done(r, part, elapsed + 1e-9)) { phase++; elapsed = 0; }
    }
  }
  return { r, phase, doorMoved, waited, jumps };
}
const results = [1 / 30, 1 / 60, 1 / 120].map(dt => {
  const { r, phase, doorMoved, waited, jumps } = run(dt);
  return { dt, status: r.status, cause: r.deathCause, time: r.time,
    x: r.player.x, y: r.player.y, phase, doorMoved, waited, jumps };
});
console.log(JSON.stringify({ results, referenceComplete: false }, null, 2));
assert.ok(results.every(r => r.status === 'won' && r.doorMoved && r.waited && r.jumps >= 2),
  JSON.stringify(results));
const straight = run(1 / 30, [{ run: 'right', for: 12 }]).r;
assert.equal(straight.status, 'dead');
assert.equal(straight.deathCause, 'saw');
const r = run(1 / 30).r;
r.reset();
assert.equal(r.door.x, 822);
assert.equal(r.door.y, 216);
assert.equal(r.door.orbit.active, false);
assert.equal(r.door.orbit.elapsed, 0);
assert.equal(r.saws[8].orbit.radius, 270);
console.log(JSON.stringify({ negative: straight.deathCause, reset: 'passed' }));

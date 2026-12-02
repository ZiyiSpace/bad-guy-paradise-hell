const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const level = require('../outputs/js/levels').find(l => l.id === '3-1-2');
const inputFor = require('./route-input'), done = require('./route-condition');
function run(displayDt, route = level.route) {
  const r = new Runtime(level);
  let phase = 0, elapsed = 0, ladder = false, bottom = false, block = false;
  while (r.status === 'playing' && r.time < 15) {
    for (let i = 0; i < Math.round(displayDt * 120) && r.status === 'playing'; i++) {
      const part = route[phase] || {};
      r.step(1 / 120, inputFor(r, part, elapsed));
      elapsed += 1 / 120;
      ladder ||= r.player.y >= 151;
      bottom ||= r.player.y >= 291;
      block ||= r.findById('hidden-block').solid;
      if (done(r, part, elapsed + 1e-9)) { phase++; elapsed = 0; }
    }
  }
  return { r, ladder, bottom, block };
}
const results = [1 / 30, 1 / 60, 1 / 120].map(dt => {
  const { r, ladder, bottom, block } = run(dt);
  return { dt, status: r.status, cause: r.deathCause, time: r.time,
    x: r.player.x, y: r.player.y, ladder, bottom, block };
});
assert.ok(results.every(r => r.status === 'won' && r.ladder && r.bottom && r.block),
  JSON.stringify(results));
const straight = run(1 / 30, [{ run: 'left', for: 15 }]).r;
assert.equal(straight.status, 'dead');
assert.equal(straight.deathCause, 'saw');
const r = run(1 / 30).r;
r.reset();
assert.equal(r.findById('hidden-block').solid, false);
assert.equal(r.saws[0].orbit.x, 660);
assert.equal(r.saws[0].orbit.y, 90);
assert.equal(r.saws[0].orbit.radius, 144);
assert.equal(r.saws[0].orbit.speed, -Math.PI / 4);
assert.equal(r.saws[0].orbit.centerTween, undefined);
console.log(JSON.stringify({ results, negative: straight.deathCause, reset: 'passed',
  referenceComplete: false }, null, 2));

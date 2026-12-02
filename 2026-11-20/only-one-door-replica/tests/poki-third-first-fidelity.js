const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const level = require('../outputs/js/levels').find(l => l.id === '3-1-1');
const inputFor = require('./route-input'), done = require('./route-condition');
const results = [];
function run(dt, route = level.route) {
  const r = new Runtime(level);
  let phase = 0, elapsed = 0, enteredMiddle = false, enteredBottom = false;
  while (r.status === 'playing' && r.time < 15) {
    const part = route[phase] || {};
    for (let i = 0; i < Math.round(dt * 120) && r.status === 'playing'; i++)
      r.step(1 / 120, inputFor(r, part, elapsed));
    elapsed += dt;
    if (r.player.y > 150) enteredMiddle = true;
    if (r.player.y > 300) enteredBottom = true;
    if (done(r, part, elapsed + 1e-9)) { phase++; elapsed = 0; }
  }
  return { r, enteredMiddle, enteredBottom };
}
assert.deepEqual(level.spawn, { x: 150, y: 79 });
assert.deepEqual(level.platforms.find(p => p.id === 'top-beam'),
  { id: 'top-beam', x: 102, y: 108, w: 720, h: 36 });
assert.deepEqual(level.platforms.find(p => p.id === 'middle-beam'),
  { id: 'middle-beam', x: 138, y: 252, w: 720, h: 36 });
assert.equal(level.saws.filter(s => s.alive).length, 8);
for (const s of level.saws) {
  const radius = Math.hypot(s.x - 480, s.y - 252);
  assert.ok(Math.abs(radius - (s.alive ? 144 : 72)) < 0.01);
}
for (const dt of [1 / 120, 1 / 60, 1 / 30]) {
  const { r, enteredMiddle, enteredBottom } = run(dt);
  results.push({ dt, status: r.status, cause: r.deathCause, time: r.time,
    x: r.player.x, y: r.player.y, enteredMiddle, enteredBottom });
}
assert.equal(results[0].status, 'won', 'planned route must win at its recorded step');
assert.ok(results.every(r => r.status === 'won'), 'route must win at 30, 60 and 120 frames per second');
assert.ok(results[0].enteredMiddle && results[0].enteredBottom);
const straight = run(1 / 120, [{ run: 'right', for: 15 }]).r;
assert.equal(straight.status, 'dead');
assert.equal(straight.deathCause, 'saw');
const r = new Runtime(level);
r.runAction({ type: 'show', ids: ['orbit-8', 'orbit-9'] });
r.runAction({ type: 'orbitRadius', ids: ['orbit-8', 'orbit-9'], to: 720, speed: 320 });
for (let i = 0; i < 30 && r.status === 'playing'; i++) r.step(1 / 120, {});
assert.ok(r.findById('orbit-8').orbit.radius > 72);
r.reset();
assert.equal(r.findById('orbit-8').alive, false);
assert.equal(r.findById('orbit-8').orbit.radius, 72);
assert.equal(r.findById('orbit-8').orbit.elapsed, 0);
console.log(JSON.stringify({ results, negative: straight.deathCause, reset: 'passed',
  referenceComplete: false }, null, 2));

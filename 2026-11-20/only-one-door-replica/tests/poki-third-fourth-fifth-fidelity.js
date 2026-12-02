const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
function play(level, route = level.route) {
  const r = new Runtime(level);
  let phase = 0, elapsed = 0, jumps = 0;
  while (r.status === 'playing' && r.time < 15) {
    const part = route[phase] || {}, input = inputFor(r, part, elapsed);
    if (input.jump && !r.prevJump && r.player.onGround) jumps++;
    r.step(1 / 120, input);
    elapsed += 1 / 120;
    if (done(r, part, elapsed + 1e-9)) { phase++; elapsed = 0; }
  }
  return { r, phase, jumps };
}
const result = [];
for (const id of ['3-1-4', '3-1-5']) {
  const level = levels.find(l => l.id === id);
  const { r, phase, jumps } = play(level);
  assert.equal(r.status, 'won', id + ': ' + r.deathCause);
  if (id === '3-1-4') {
    assert.ok(r.events[1].fired && r.saws[0].orbit.fall.velocity > 0);
    assert.equal(r.saws[0].orbit.speed, 0);
    assert.equal(r.saws[12].y, 444);
    assert.ok(jumps >= 6);
  } else {
    assert.ok(r.playerOrbit.active && r.playerOrbit.x > 700);
    const observed = new Runtime(level);
    observed.step(.01, {});
    assert.equal(observed.playerOrbit.active, false);
    for (let i = 0; i < 24; i++) observed.step(1 / 120, { right: true });
    const center = observed.playerOrbit.x, angle = observed.playerOrbit.angle;
    for (let i = 0; i < 24; i++) observed.step(1 / 120, {});
    assert.equal(observed.playerOrbit.x, center);
    assert.ok(observed.playerOrbit.angle > angle);
  }
  const negative = play(level, [{ run: 'left', for: 15 }]).r;
  assert.equal(negative.status, 'dead');
  r.reset();
  assert.equal(r.status, 'playing');
  assert.equal(r.player.x, level.spawn.x);
  assert.equal(r.player.y, level.spawn.y);
  if (r.playerOrbit) {
    assert.equal(r.playerOrbit.active, false);
    assert.equal(r.playerOrbit.speed, 0);
    assert.equal(r.playerOrbit.x, 192);
    assert.equal(r.player.h, 29);
  } else {
    assert.equal(r.saws[0].orbit.fall, undefined);
    assert.equal(r.saws[0].orbit.speed, -1.464);
    assert.equal(r.saws[12].y, 432);
  }
  result.push({ id, status: 'won', phase, jumps, negative: negative.deathCause, reset: 'passed' });
}
console.log(JSON.stringify({ result, referenceComplete: false }, null, 2));

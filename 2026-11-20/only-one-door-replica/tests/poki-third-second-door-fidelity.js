const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const level = levels.find(l => l.id === '3-2-1');
function play(route = level.route, displayHz = 60) {
  const r = new Runtime(level);
  let phase = 0, elapsed = 0, bank = 0, jumps = 0;
  while (r.status === 'playing' && r.time < 15) {
    bank += 1 / displayHz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = route[phase] || {}, input = inputFor(r, part, elapsed);
      if (input.jump && !r.prevJump && r.player.onGround) jumps++;
      r.step(1 / 120, input);
      elapsed += 1 / 120; bank -= 1 / 120;
      if (done(r, part, elapsed + 1e-9)) { phase++; elapsed = 0; }
    }
  }
  return { r, phase, jumps };
}
const result = [];
for (const hz of [30, 60, 120]) {
  const { r, phase, jumps } = play(undefined, hz);
  assert.equal(r.status, 'won', 'route: ' + r.deathCause + ', phase ' + phase);
  assert.equal(jumps, 4);
  assert.ok(r.events.every(e => e.fired));
  assert.deepEqual(r.pits.map(p => [p.left, p.right]), [[606,642],[714,750],[318,354],[210,246]]);
  assert.equal(r.sensors[1].hidden, false);
  assert.equal(r.door.hidden, false);
  r.reset();
  assert.ok(r.pits.every(p => !p.enabled && p.left === p.right));
  assert.ok(r.events.every(e => !e.fired));
  assert.equal(r.door.hidden, true);
  assert.equal(r.sensors[0].hidden, false);
  assert.equal(r.sensors[1].hidden, true);
  assert.ok(r.sensors.every(s => !s.fired));
  result.push({ hz, status: 'won', phase, jumps, reset: 'passed' });
}
const straight = play([{ run: 'right', for: 15 }]).r;
assert.equal(straight.status, 'dead');
assert.equal(straight.deathCause, 'fall');
const rightDoor = play([
  { run: 'right', untilX: 582 }, { run: 'right', jump: true, for: .205 },
  { untilGround: true }, { run: 'right', untilX: 690 },
  { run: 'right', jump: true, for: .205 }, { run: 'right', for: 5 }
]).r;
assert.equal(rightDoor.status, 'dead');
assert.equal(rightDoor.deathCause, 'false-door');
const leftDoor = new Runtime(level);
leftDoor.runAction({ type: 'show', ids: ['false-door-1'] });
leftDoor.player.x = 190; leftDoor.player.y = 331;
leftDoor.step(1 / 120, {});
assert.equal(leftDoor.deathCause, 'false-door');
console.log(JSON.stringify({ result, negatives: ['shaft fall', 'right false door', 'left false door'],
  referenceComplete: false }, null, 2));

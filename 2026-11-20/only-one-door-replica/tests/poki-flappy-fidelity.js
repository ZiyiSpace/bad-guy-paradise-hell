const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const checks = [], dt = 1 / 120;
function run(stage, controller, duration = 30) {
  const r = new Runtime(levels.find(l => l.id === '1-12-' + stage)), frames = [];
  while (r.time < duration && r.status === 'playing') {
    r.step(dt, controller(r));
    frames.push({ x: r.player.x, y: r.player.y, rate: r.flight.rate, turns: r.flight.turns,
      flaps: r.flight.flaps, doorX: r.door.x, doorY: r.door.y,
      sensors: r.sensors.filter(s => s.fired).map(s => s.id) });
  }
  return { r, frames };
}
function route(stage, duration = 30) {
  let phase = 0, elapsed = 0;
  return run(stage, r => {
    const p = r.level.route[Math.min(phase, r.level.route.length - 1)];
    const input = inputFor(r, p, elapsed);
    elapsed += dt;
    // Check the previous frame; only issue inputs, never alter the world.
    if (done(r, p, elapsed)) { phase++; elapsed = 0; }
    return input;
  }, duration);
}
const held = run(1, () => ({ jump: true }));
assert.equal(held.r.status, 'dead');
assert.equal(held.r.flight.flaps, 1);
checks.push({ name: 'Held jump gives one flap and falls', cause: held.r.deathCause, flaps: held.r.flight.flaps });
const taps = route(1);
assert.equal(taps.r.status, 'won');
assert.ok(taps.r.flight.flaps > 2);
assert.equal(taps.r.door.y, 216);
assert.equal(taps.r.findById('exit-base').y, 252);
checks.push({ name: 'Repeated flaps cross open pit and reach raised exit', flaps: taps.r.flight.flaps });
const unchangedHeight = run(1, r => ({ jump: !r.prevJump && (!r.flight.active || r.player.y >= 340) }), 5);
assert.notEqual(unchangedHeight.r.status, 'won');
assert.ok(unchangedHeight.r.player.y > unchangedHeight.r.door.y + unchangedHeight.r.door.h);
checks.push({ name: 'Flying at old exit height misses raised platform', x: unchangedHeight.r.player.x });
const leftInput = run(1, r => ({ left: true, jump: !r.prevJump && (!r.flight.active || r.player.y >= 340) }), 1);
const rightInput = run(1, r => ({ right: true, jump: !r.prevJump && (!r.flight.active || r.player.y >= 340) }), 1);
assert.equal(leftInput.r.player.x, rightInput.r.player.x);
assert.ok(leftInput.r.player.x > 350);
checks.push({ name: 'Direction keys do not override automatic bird flight', x: leftInput.r.player.x });
const second = route(2);
assert.equal(second.r.status, 'won');
assert.equal(second.r.flight.turns, 3);
assert.equal(second.r.findById('spawn-column').y, 252);
assert.equal(second.r.findById('spawn-column').h, 36);
checks.push({ name: 'Three buttons retract column and return left', turns: second.r.flight.turns });
const wrongHeight = run(2, r => ({ jump: !r.prevJump && (!r.flight.active || r.player.y >= 170) }), 4);
assert.equal(wrongHeight.r.flight.turns, 0);
assert.equal(wrongHeight.r.findById('left-low').hidden, true);
checks.push({ name: 'Wrong first-button height does not unlock next button', turns: wrongHeight.r.flight.turns });
const third = route(3);
assert.equal(third.r.status, 'won');
assert.equal(third.r.flight.turns, 1);
assert.ok(third.r.flight.rate <= 0.321);
assert.equal(third.r.door.x, 822);
assert.ok(third.r.findById('ceiling-teeth').y > 120 && third.r.findById('floor-teeth').y < 410);
checks.push({ name: 'Return slows, spikes squeeze, door shifts right', rate: third.r.flight.rate, doorX: third.r.door.x });
const stoppedFlaps = run(3, r => {
  return { jump: !r.prevJump && !r.findById('left-turn').fired && (!r.flight.active || r.player.y >= 270) };
});
assert.equal(stoppedFlaps.r.status, 'dead');
assert.equal(stoppedFlaps.r.flight.turns, 1);
checks.push({ name: 'Stopping flaps on squeeze return dies', cause: stoppedFlaps.r.deathCause });
const fourth = route(4);
assert.equal(fourth.r.status, 'won');
assert.equal(fourth.r.flight.turns, 1);
assert.equal(fourth.r.door.x, 30);
assert.ok(fourth.frames.some(f => f.turns === 1 && f.x > 870));
assert.ok(fourth.frames.some(f => f.turns === 1 && f.x < 180));
checks.push({ name: 'Right button turns back through seven pipes to swapped left exit', turns: fourth.r.flight.turns });
const pipeMiss = run(4, r => ({ jump: !r.prevJump && (!r.flight.active || r.player.y >= 265) }), 5);
assert.notEqual(pipeMiss.r.status, 'won');
assert.equal(pipeMiss.r.flight.turns, 0);
assert.ok(pipeMiss.r.player.x < 600);
checks.push({ name: 'Fixed flight height stalls at wrong pipe gap', x: pipeMiss.r.player.x });
const fifth = route(5);
assert.equal(fifth.r.status, 'won');
assert.equal(fifth.r.flight.turns, 5);
const finalContact = fifth.frames.find(f => f.turns === 5);
assert.ok(finalContact.x > 660 && finalContact.x < 770);
assert.equal(fifth.r.findById('left-middle-block').y, 288);
assert.equal(fifth.r.findById('right-top-block').y, 108);
checks.push({ name: 'Five reversals climb and catch final block before right wall', contactX: finalContact.x });
fifth.r.reset();
assert.equal(fifth.r.flight.active, false);
assert.equal(fifth.r.flight.flaps, 0);
assert.equal(fifth.r.player.w, 11);
assert.equal(fifth.r.findById('right-top').hidden, true);
checks.push({ name: 'Restart restores humanoid, buttons and flight state' });
console.log(JSON.stringify({ checks, sourceConstantsVerified: false, readyFor1To1: false }, null, 2));

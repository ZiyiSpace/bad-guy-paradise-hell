/* The door receives normal controls; the protagonist stays at the left edge. */
const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const level = require('../outputs/js/levels').find(l => l.id === '1-10-5');
const inputFor = require('./route-input'), done = require('./route-condition');
const dt = 1 / 120, checks = [];
function advance(r, input, seconds) {
  for (let i = 0; i < seconds / dt && r.status === 'playing'; i++) {
    r.step(dt, input);
    assert.equal(r.player.x, 150);
    assert.equal(r.player.y, 331);
    assert.equal(r.player.vx, 0);
    assert.equal(r.player.vy, 0);
  }
}
const idle = new Runtime(level);
advance(idle, {}, 2);
assert.equal(idle.status, 'playing');
assert.equal(idle.door.x, 786);
checks.push('no-input-keeps-both-door-and-player-still');
advance(idle, { left: true }, 0.25);
assert(idle.door.x < 700 && idle.door.x > 675);
const stoppedAt = idle.door.x;
advance(idle, {}, 0.25);
assert(Math.abs(idle.door.x - stoppedAt) < 10);
checks.push('left-moves-door-and-release-stops-it');
const jump = new Runtime(level);
advance(jump, { jump: true }, 0.13);
assert(jump.door.y < 295);
assert.equal(jump.player.y, 331);
advance(jump, { jump: true }, 0.5);
assert.equal(jump.door.y, 324);
checks.push('jump-key-lifts-door-and-held-key-does-not-repeat');
const left = new Runtime(level);
advance(left, { left: true }, 2);
assert.equal(left.status, 'dead');
assert.equal(left.deathCause, 'spike');
assert(left.door.x > 565 && left.door.x < 606);
checks.push('door-driven-directly-left-dies-at-spike');
const right = new Runtime(level);
advance(right, { right: true }, 2);
assert.equal(right.status, 'dead');
assert.equal(right.deathCause, 'fall');
checks.push('door-driven-right-falls-off-floor');
const win = new Runtime(level), frames = [];
let phase = 0, elapsed = 0;
while (win.time < 4 && win.status === 'playing') {
  const p = level.route[phase], input = inputFor(win, p, elapsed);
  win.step(dt, input); elapsed += dt;
  frames.push({ phase, x: win.door.x, y: win.door.y, playerX: win.player.x, playerY: win.player.y });
  if (done(win, p, elapsed)) { phase++; elapsed = 0; }
}
assert.equal(win.status, 'won');
assert(frames.every(f => f.playerX === 150 && f.playerY === 331));
assert(frames.some(f => f.x < 605 && f.x > 565 && f.y < 305));
assert.equal(win.controlledDoor.onGround, true);
checks.push('door-jumps-spike-and-returns-to-player-to-win');
win.reset();
assert.equal(win.door.x, 786);
assert.equal(win.door.y, 324);
assert.equal(win.controlledDoor.vx, 0);
assert.equal(win.controlledDoor.vy, 0);
assert.equal(win.player.x, 150);
checks.push('retry-restores-controlled-door-and-stationary-player');
console.log(JSON.stringify({ id: level.id, status: 'won', checks, ready_for_1_to_1: false }, null, 2));

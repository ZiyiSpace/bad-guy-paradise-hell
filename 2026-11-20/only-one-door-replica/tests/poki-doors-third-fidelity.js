/* Source maze, triggered middle spike, and airborne entry over the spike strip. */
const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const done = require('./route-condition');
const inputFor = require('./route-input');
const level = levels.find(l => l.id === '1-10-3');
const dt = 1 / 120, checks = [];
function route(stopPhase = Infinity, replace) {
  const r = new Runtime(level), floors = [];
  for (let phase = 0; phase < level.route.length && phase < stopPhase && r.status === 'playing'; phase++) {
    const p = replace?.(phase, level.route[phase]) || level.route[phase];
    let elapsed = 0;
    while (elapsed < 14 && r.status === 'playing') {
      r.step(dt, inputFor(r, p, elapsed));
      if (r.player.onGround && !floors.includes(r.player.groundId)) floors.push(r.player.groundId);
      elapsed += dt;
      if (done(r, p, elapsed)) break;
    }
    assert(elapsed < 14, `Route did not reach phase ${phase}`);
  }
  return { r, floors };
}
const idle = new Runtime(level);
for (let i = 0; i < 240; i++) idle.step(dt, {});
assert.equal(idle.door.x, 354);
assert.equal(idle.events[0].fired, false);
checks.push('door-waits-for-first-input');
const upper = route(3);
assert.equal(upper.r.status, 'playing');
assert.equal(upper.r.events[1].fired, false);
assert.deepEqual(upper.floors, ['first-divider', 'second-divider', 'third-divider', 'fourth-divider']);
checks.push('four-upper-dividers-without-middle-spike');
const walk = route(6, (phase, p) => phase === 5 ? { run: 'right', untilX: 644 } : p);
assert.equal(walk.r.status, 'dead');
assert.equal(walk.r.deathCause, 'spike');
assert(walk.r.events[1].fired);
assert(walk.r.player.x > 440 && walk.r.player.x < 498);
checks.push('bottom-direct-pursuit-dies-at-revealed-middle-spike');
const strip = route(10, (phase, p) => phase === 9 ? { run: 'right', untilX: 740 } : p);
assert.equal(strip.r.status, 'dead');
assert.equal(strip.r.deathCause, 'spike');
assert(strip.r.player.x > 660);
checks.push('walking-into-exit-strip-dies');
const win = route();
assert.equal(win.r.status, 'won');
assert.equal(win.r.player.onGround, false);
assert.deepEqual(win.r.events.map(e => e.fired), [true, true]);
checks.push('full-folded-route-and-two-jumps-win-in-air');
win.r.reset();
assert.equal(win.r.door.x, 354);
assert.equal(win.r.spikes[0].state, 'hidden');
assert(win.r.events.every(e => !e.fired));
checks.push('retry-restores-door-and-hidden-spike');
console.log(JSON.stringify({ id: level.id, status: 'won', checks, ready_for_1_to_1: false }, null, 2));

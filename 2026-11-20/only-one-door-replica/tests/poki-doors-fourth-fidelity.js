/* Contact bounce, missed support, late collapse, and the source-style final leap. */
const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const level = require('../outputs/js/levels').find(l => l.id === '1-10-4');
const inputFor = require('./route-input'), done = require('./route-condition');
const dt = 1 / 120, checks = [];
function play(replace, maxTime = 8) {
  const r = new Runtime(level), bounces = [];
  let phase = 0, elapsed = 0, count = 0, highest = 540;
  while (r.time < maxTime && r.status === 'playing') {
    const original = level.route[phase], p = replace?.(phase, original) || original;
    const input = inputFor(r, p, elapsed);
    assert.equal(input.jump, false);
    r.step(dt, input); elapsed += dt;
    const door = r.findById('carrier-door');
    if (door.bounceCount > count) {
      count = door.bounceCount;
      bounces.push({ time: r.time, x: door.x, playerX: r.player.x, y: r.player.y });
    }
    if (count > 0) highest = Math.min(highest, r.player.y + r.player.h);
    if (done(r, p, elapsed)) { phase++; elapsed = 0; }
    if (phase >= level.route.length) break;
  }
  return { r, bounces, highest };
}
const idle = new Runtime(level);
for (let i = 0; i < 240; i++) idle.step(dt, {});
assert.equal(idle.findById('carrier-door').x, 282);
assert.equal(idle.findById('carrier-door').bounceCount, 0);
assert.equal(idle.door.hidden, true);
checks.push('carrier-waits-for-first-top-contact');
const miss = play((phase, p) => phase === 1 ? { untilBounce: { id: 'carrier-door', count: 6 } } : p);
assert.equal(miss.r.status, 'dead');
assert.equal(miss.r.deathCause, 'fall');
assert.equal(miss.bounces.length, 1);
assert(miss.r.events[0].fired && !miss.r.events[1].fired);
checks.push('no-jump-auto-bounce-then-stationary-player-misses-moving-top');
const early = play((phase, p) => phase === 1 ?
  { followPlatform: 'carrier-door', untilBounce: { id: 'carrier-door', count: 2 } } : p);
assert.equal(early.r.status, 'dead');
assert.equal(early.r.deathCause, 'fall');
checks.push('second-bounce-cannot-reach-distant-right-bank');
const stay = play((phase, p) => phase === 2 ?
  { followPlatform: 'carrier-door', for: 4 } : p);
assert.equal(stay.r.status, 'dead');
assert.equal(stay.r.deathCause, 'fall');
assert(stay.r.events[1].fired && !stay.r.door.hidden);
checks.push('following-old-door-through-collapse-fails-locally');
const win = play();
assert.equal(win.r.status, 'won');
assert.equal(win.r.player.groundId, 'right-bank');
assert.equal(win.bounces.length, 6);
assert(win.bounces[5].x > 710 && win.bounces[5].x < 724);
assert(win.highest > 220 && win.highest < 232);
assert(win.r.events.every(e => e.fired));
assert.equal(win.r.findById('carrier-base').x, win.r.findById('carrier-door').x);
assert(Math.abs(win.r.findById('carrier-base').y - win.r.findById('carrier-door').y - 36) < 1e-6);
checks.push('six-auto-bounces-and-final-right-run-win-without-jump');
win.r.reset();
assert.equal(win.r.door.hidden, true);
assert.equal(win.r.findById('carrier-door').bounceCount, 0);
assert.equal(win.r.findById('carrier-base').y, 396);
assert(win.r.events.every(e => !e.fired));
checks.push('retry-restores-carrier-and-hidden-right-exit');
console.log(JSON.stringify({ id: level.id, status: 'won', checks,
  bounces: win.bounces, highestFoot: win.highest, ready_for_1_to_1: false }, null, 2));

/* Source-backed failures distinguish Springs from ordinary bounce-platform levels. */
const assert = require('node:assert/strict');
const CORE = require('../outputs/js/core');
const LEVELS = require('../outputs/js/levels');
const condition = require('./route-condition');
const inputFor = require('./route-input');
const dt = 1 / 120;
const make = stage => CORE.createRuntime(LEVELS.find(l => l.id === '1-7-' + stage));
function phase(r, p) {
  for (let elapsed = 0; elapsed < 12; elapsed += dt) {
    if (r.status !== 'playing') return;
    r.step(dt, inputFor(r, p, elapsed));
    if (condition(r, p, elapsed + dt)) return;
  }
  assert.fail('Spring route timeout: ' + JSON.stringify(p));
}
function until(r, predicate, input, limit = 12) {
  for (let t = 0; t < limit; t += dt) {
    if (predicate(r)) return;
    assert.equal(r.status, 'playing');
    r.step(dt, typeof input === 'function' ? input(r) : input);
  }
  assert.ok(predicate(r), 'Spring observation timed out');
}
const results = [];
for (let stage = 1; stage <= 5; stage++) {
  const r = make(stage);
  for (const p of r.level.route) phase(r, p);
  assert.equal(r.status, 'won', 'Observed solution must win ' + r.level.id);
  results.push({ id: r.level.id, status: r.status,
    bounces: r.pads.map(p => ({ id: p.id, count: p.bounceCount, x: p.x, baseX: p.baseX })) });
  r.reset();
  assert.equal(r.status, 'playing');
  assert.equal(r.lastBounce, null);
  assert.ok(r.pads.every(p => p.bounceCount === 0 && p.pressedAt === null && p.baseAttached && p.baseX === p.x));
  assert.ok(r.events.every(e => !e.fired));
}

const lastSpring = make(1);
for (const p of lastSpring.level.route.slice(0, 2)) phase(lastSpring, p);
until(lastSpring, r => r.status === 'dead', { right: true });
assert.equal(lastSpring.deathCause, 'spike');
assert.ok(lastSpring.findById('last-spring').bounceCount > 0,
  'Running across the final spring must launch into the new ceiling spikes');
assert.equal(results[0].bounces.find(p => p.id === 'last-spring').count, 0,
  'The solution jumps over the final spring');
assert.deepEqual(make(1).spikes.slice(1, 3).map(s => [s.x, s.w]), [[282, 72], [498, 72]]);
assert.equal(make(1).findById('last-ceiling').x, 678);

const emptySecond = make(2);
until(emptySecond, r => r.status === 'dead', { right: true });
assert.equal(emptySecond.deathCause, 'fall');
assert.ok(emptySecond.player.x >= 426 && emptySecond.player.x < 462,
  'Repeating the first pit experience must fall through the empty second slot');
assert.equal(emptySecond.findById('raised-spring').alive, false,
  'The raised spring must not block the approach to the third pit');
const directThird = make(2);
for (const p of directThird.level.route.slice(0, 5)) phase(directThird, p);
until(directThird, r => r.status === 'dead', { right: true });
assert.equal(directThird.deathCause, 'spike');
assert.ok(directThird.findById('pit-third').bounceCount > 0);
assert.equal(directThird.findById('raised-spring').alive, true);
assert.equal(directThird.findById('third-extension').rise, 1);
assert.ok(results[1].bounces.find(p => p.id === 'raised-spring').count > 0,
  'The return-left route must use the newly raised spring');

const fastFerry = make(3);
until(fastFerry, r => r.status === 'dead', { right: true });
assert.equal(fastFerry.deathCause, 'spike');
const split = make(3);
for (const p of split.level.route.slice(0, 2)) phase(split, p);
const ferry = split.findById('ferry-spring');
assert.ok(Math.abs(ferry.x - 714) < 0.01);
assert.equal(ferry.baseAttached, false);
assert.equal(ferry.baseX, 194);
assert.ok(ferry.bounceCount >= 5, 'The moving bar must permit repeated landings');
assert.equal(split.status, 'playing');
const chaseBase = make(3);
phase(chaseBase, chaseBase.level.route[0]);
until(chaseBase, r => !r.findById('ferry-spring').baseAttached,
  r => inputFor(r, { followSpring: 'ferry-spring' }, 0));
until(chaseBase, r => r.findById('ferry-spring').baseX < 340, r => {
  const delta = r.findById('ferry-spring').baseX + 18 - (r.player.x + 6);
  return { left: delta < -6, right: delta > 6 };
});
assert.ok(chaseBase.findById('ferry-spring').x - chaseBase.player.x > 200);
until(chaseBase, r => r.status === 'dead', r => inputFor(r, { followSpring: 'ferry-spring' }, 0));
assert.equal(chaseBase.deathCause, 'spike', 'Following the old base and then chasing the distant bar must lose the landing');

const missRetreat = make(4);
until(missRetreat, r => r.status === 'dead', { right: true });
assert.equal(missRetreat.deathCause, 'fall');
assert.equal(missRetreat.findById('retreat-spring').x, 66);
assert.equal(missRetreat.findById('retreat-spring').bounceCount, 0);
const exitBait = make(4);
for (const p of exitBait.level.route.slice(0, 13)) phase(exitBait, p);
until(exitBait, r => r.status === 'dead', { right: true });
assert.equal(exitBait.deathCause, 'spike');
assert.ok(exitBait.findById('exit-spring').bounceCount > 0);
assert.equal(results[3].bounces.find(p => p.id === 'exit-spring').count, 0);

const missGroup = make(5);
until(missGroup, r => r.status === 'dead', { right: true });
assert.equal(missGroup.deathCause, 'fall');
assert.ok(missGroup.pads.every(p => p.bounceCount === 0));
const rushGroup = make(5);
for (const p of rushGroup.level.route.slice(0, 3)) phase(rushGroup, p);
until(rushGroup, r => r.status === 'dead', { right: true });
assert.equal(rushGroup.deathCause, 'fall', 'Moving on immediately must miss a shifting landing');
assert.deepEqual(results[4].bounces.map(p => p.x), [354, 462, 570, 678]);
assert.ok(results[4].bounces.every(p => p.count >= 2));
console.log(JSON.stringify({ results, failures: ['1-final-ceiling', '2-empty-slot', '2-direct-third',
  '3-blind-run', '3-chase-base', '4-miss-retreat', '4-final-ceiling', '5-blind-run', '5-rush-group'],
  method: 'Runtime checks against frozen source geometry, observed solution and observed wrong routes',
  parity: 'Mechanic checks only; exact spring law and timing remain uncalibrated' }, null, 2));

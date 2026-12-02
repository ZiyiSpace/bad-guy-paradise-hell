const assert = require('node:assert/strict');
const fs = require('node:fs');
const Core = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const done = require('./route-condition'), inputFor = require('./route-input');
const source = JSON.parse(fs.readFileSync('../only-one-door-reverse/research/poki-door-observations.json', 'utf8')).stages[1];
const make = () => Core.createRuntime(levels.find(l => l.id === source.id)), dt = 1 / 120;
function phase(r, p) {
  for (let t = 0; t < 6 && r.status === 'playing'; t += dt) {
    r.step(dt, inputFor(r, p, t));
    if (done(r, p, t + dt)) return;
  }
  assert.notEqual(r.status, 'dead', 'Route phase must remain alive');
}
function wait(r, seconds, input = {}) {
  for (let t = 0; t < seconds && r.status === 'playing'; t += dt) r.step(dt, input);
}
const r = make();
assert.equal(source.original_solution_verified, true);
assert.deepEqual([r.player.x, r.player.y], source.geometry.spawn_visible);
assert.deepEqual([r.spikes[0].x, r.spikes[0].y, r.spikes[0].w, r.spikes[0].h],
  source.geometry.spike_strip_visible);
const roofs = () => r.platforms.filter(p => p.kind === 'door');
assert.deepEqual(roofs().map(p => p.x), [534, ...source.geometry.appearing_doors_x]);
assert.equal(roofs().filter(p => p.alive && p.solid).length, 1);
assert.equal(r.door.hidden, true);
for (const p of r.level.route.slice(0, 20)) phase(r, p);
assert.equal(r.player.groundId, 'door-roof-174');
assert.equal(r.door.hidden, true, 'Early turnaround must not create the right exit');
assert.equal(r.events[6].fired, false);
for (const p of r.level.route.slice(20, 23)) phase(r, p);
assert.equal(r.player.groundId, 'door-roof-102');
assert.equal(r.door.hidden, false);
assert.equal(r.door.x, source.geometry.right_exit_x);
assert.ok(roofs().every(p => p.alive && p.solid && p.motion.active && p.motion.axis === 'y'));
const lastRoofY = r.findById('door-roof-102').y;
for (const p of r.level.route.slice(23)) phase(r, p);
assert.equal(r.status, 'won');
assert.ok(r.events.every(e => e.fired));
assert.ok(r.findById('door-roof-102').y > lastRoofY, 'Win must include actual sinking movement');
const straight = make(); wait(straight, 4, { left: true });
assert.equal(straight.status, 'dead'); assert.equal(straight.deathCause, 'spike');
const late = make();
for (const p of late.level.route.slice(0, 23)) phase(late, p);
wait(late, 4);
assert.equal(late.status, 'dead'); assert.equal(late.deathCause, 'spike');
r.reset();
assert.equal(r.door.hidden, true);
assert.ok(r.events.every(e => !e.fired));
assert.ok(roofs().every((p, i) => p.y === 324 && p.alive === (i === 0) && p.solid === (i === 0)));
console.log(JSON.stringify({ id: source.id, status: 'won',
  checks: ['measured-spawn-strip-roofs', 'early-turnaround-no-exit', 'last-roof-opens-exit',
    'return-during-sinking', 'walk-on-strip-dies', 'late-return-dies', 'reset'],
  limits: source.unverified, ready_for_1_to_1: false }, null, 2));

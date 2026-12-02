const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const checks = [];
function check(name, fn) { fn(); checks.push(name); }
const level = s => levels.find(l => l.id === '1-15-' + s);
const route = s => structuredClone(level(s).route);
function run(s, a, observe) {
  const r = new Runtime(level(s));
  a ||= r.level.route;
  let phase = 0, elapsed = 0;
  while (r.status === 'playing' && r.time < 50) {
    const part = a[phase] || {};
    r.step(1 / 120, inputFor(r, part, elapsed)); elapsed += 1 / 120;
    if (observe) observe(r, phase);
    if (done(r, part, elapsed)) { phase++; elapsed = 0; }
  }
  return r;
}
check('All five measured routes reach their exits', () => {
  for (let s = 1; s <= 5; s++) assert.equal(run(s).status, 'won', 'stage ' + s);
});
check('The first door changes sides; successful return uses both wrap axes', () => {
  const r = run(1);
  assert.equal(r.door.x, 498);
  assert.ok(r.findById('old-door-spikes').rise > 0);
  assert.ok(r.wrapCounts.x >= 2 && r.wrapCounts.y > 0);
});
check('Continuing into the former door support hits its revealed spikes', () => {
  const r = run(1, [{ run: 'right', untilWrap: { axis: 'x', count: 1 } },
    { run: 'right', untilX: 440 }, { for: 2 }]);
  assert.equal(r.deathCause, 'spike');
});
check('Direct continuous left movement in the second cage hits a saw', () => {
  assert.equal(run(2, [{ run: 'left', untilX: 0, dir: 'left' }]).deathCause, 'saw');
});
check('Second row rises before sliding; the successful fall passes between its teeth', () => {
  let rose = false, gap = false;
  const r = run(2, null, (r, phase) => {
    const saw = r.findById('row-0');
    if (saw.y === 450 && saw.x === 12) rose = true;
    if (phase === 1 && r.player.y > 400 && r.player.y < 460) {
      const a = r.findById('row-0'), b = r.findById('row-1');
      gap = r.player.x > a.x + a.r && r.player.x + r.player.w < b.x - b.r;
    }
  });
  assert.equal(r.status, 'won'); assert.ok(rose && gap);
});
check('Third cage blocks the immediate right route', () => {
  const r = run(3, [{ run: 'right', for: 1 }]);
  assert.equal(r.findById('partition').alive, true);
  assert.equal(r.player.x, 90);
  assert.notEqual(r.status, 'won');
});
check('Third safe-platform detour opens the cage and raises the other traps', () => {
  const r = run(3);
  assert.equal(r.findById('partition').alive, false);
  assert.ok(['spikes-2', 'spikes-3', 'spikes-4', 'lower-trap'].every(id => r.findById(id).rise > 0));
});
check('Continuing left underneath the third door hits the wide lower trap', () => {
  const a = route(3).slice(0, 2).concat([{ run: 'left', untilX: 220, dir: 'left' }, { for: 3 }]);
  assert.equal(run(3, a).deathCause, 'spike');
});
check('Maze presses all four buttons and opens four bounded column gaps', () => {
  const r = run(4);
  assert.ok(r.sensors.every(b => b.fired));
  assert.ok(r.pits.every(p => p.top === 324 && p.bottom === 432));
});
check('A long pause in the first gap approach loses to the bottom saw wave', () => {
  const a = route(4).slice(0, 3).concat([{ run: 'right', untilX: 168 }, { for: 40 }]);
  assert.equal(run(4, a).deathCause, 'saw');
});
check('Upper hatch traversal lands on each lower line before its upper line', () => {
  const supports = [];
  const r = run(5, null, r => {
    const id = r.player.groundId;
    if (id && /^hatch-/.test(id) && supports.at(-1) !== id) supports.push(id);
  });
  assert.equal(r.status, 'won');
  assert.deepEqual(supports, ['hatch-0-upper',
    ...[1, 2, 3, 4].flatMap(i => ['hatch-' + i + '-lower', 'hatch-' + i + '-upper'])]);
});
check('Direct second-corridor left traversal loses to its revealed saw', () => {
  const a = route(5).slice(0, 8).concat([{ run: 'left', untilX: 0, dir: 'left' }]);
  assert.equal(run(5, a).deathCause, 'saw');
});
check('Waiting until the rear saw reaches seventy loses the final hatch race', () => {
  const a = route(5); a.find(p => p.untilEntity?.id === 'rear-saw').untilEntity.to = 70;
  assert.equal(run(5, a).deathCause, 'saw');
});
check('Turning at 682 misses the giant trigger; direct top-door return meets the giant', () => {
  const a = route(5); a[27].untilX = 682;
  assert.notEqual(run(5, a).status, 'won');
  const b = route(5).slice(0, 27).concat([{ run: 'left', untilX: 210, dir: 'left' }]);
  assert.equal(run(5, b).deathCause, 'saw');
});
check('Restart restores doors, wraps, hatch supports, gaps and inactive saws', () => {
  for (let s = 1; s <= 5; s++) {
    const r = run(s); r.reset();
    assert.deepEqual(r.wrapCounts, { x: 0, y: 0 });
    assert.equal(r.door.x, level(s).door.x);
    assert.ok(r.sensors.every(b => !b.fired) && r.events.every(e => !e.fired));
    assert.ok(r.pits.every(p => !p.enabled));
    for (const saw of level(s).saws || []) {
      const actual = r.findById(saw.id);
      assert.equal(actual.x, saw.x); assert.equal(actual.y, saw.y); assert.equal(actual.r, saw.r);
      assert.equal(actual.alive, saw.alive !== false);
    }
  }
});
console.log(JSON.stringify({ count: checks.length, checks, ready_for_1_to_1: false }, null, 2));

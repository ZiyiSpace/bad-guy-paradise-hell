const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const checks = [];
function check(name, fn) { fn(); checks.push(name); }
const level = stage => levels.find(l => l.id === '1-14-' + stage);
const route = stage => structuredClone(level(stage).route);
function run(stage, a, observe) {
  const r = new Runtime(level(stage));
  a ||= r.level.route;
  let phase = 0, elapsed = 0;
  while (r.status === 'playing' && r.time < 45) {
    const part = a[phase] || {};
    r.step(1 / 120, inputFor(r, part, elapsed)); elapsed += 1 / 120;
    if (observe) observe(r, phase);
    if (done(r, part, elapsed)) { phase++; elapsed = 0; }
  }
  return r;
}
check('Five observed main routes enter their exits', () => {
  for (let s = 1; s <= 5; s++) assert.equal(run(s).status, 'won', 'stage ' + s);
});
check('First lower blind run hits its revealed spike', () => {
  assert.equal(run(1, [{ run: 'right', untilX: 999 }]).deathCause, 'spike');
});
check('Turning late after the spring does not reach the upper return', () => {
  const a = route(1); a[2].untilY.to = 145;
  assert.notEqual(run(1, a).status, 'won');
});
check('Skipping the last door jump hits the third concealed spike', () => {
  const a = route(1); a[9].jump = false;
  assert.equal(run(1, a).deathCause, 'spike');
});
check('Center landing is lethal; the side columns are necessary for the observed route', () => {
  assert.equal(run(2, [{ untilGround: true }, { run: 'right', jump: true, untilX: 462 },
    { for: 5 }]).deathCause, 'spike');
});
check('The three descending saws catch an unbroken ride', () => {
  const a = route(2).slice(0, 8).concat([{ for: 8 }]);
  assert.equal(run(2, a).deathCause, 'saw');
});
check('Steering into the door underside before rising misses the exit', () => {
  const a = route(2); a[16].run = 'right';
  assert.notEqual(run(2, a).status, 'won');
});
check('Upper retreat succeeds but a delayed retreat loses to the saw', () => {
  const a = route(3); a.splice(1, 0, { for: 2 });
  assert.equal(run(3, a).deathCause, 'saw');
  const r = run(3);
  assert.ok(r.findById('upper-button').fired && r.findById('right-button').fired);
});
check('The middle center button alone never opens the second left exit', () => {
  const a = route(3).slice(0, 3).concat([{ run: 'right', untilX: 490 },
    { run: 'left', untilX: 73, dir: 'left' }, { for: 2 }]);
  const r = run(3, a);
  assert.ok(r.findById('middle-button').fired);
  assert.equal(r.pits.find(p => p.id === 'middle-left-hole').enabled, false);
});
check('Fourth-stage button order is right left right right; waiting never removes the giant saw', () => {
  const r = run(4);
  assert.ok(r.sensors.every(s => s.fired));
  assert.equal(r.findById('giant').alive, false);
  const idle = run(4, [{ for: 8 }]);
  assert.equal(idle.findById('giant').alive, true);
  // Original entry frames885.3/885.4 show the support before any button use.
  // Waiting preserves this visible support and still cannot remove the saw.
  assert.equal(idle.findById('bottom-support').alive, true);
  assert.equal(idle.findById('giant').r, 150);
  assert.notEqual(idle.status, 'won');
});
check('Five separate platforms are boarded in source order, with no raft changing into a lift', () => {
  const boarded = [], r = run(5, null, r => {
    const id = r.player.groundId;
    if (/^(raft-|lift-)/.test(id || '') && boarded.at(-1) !== id) boarded.push(id);
  });
  assert.equal(r.status, 'won');
  assert.deepEqual(boarded, ['raft-a', 'lift-b', 'raft-c', 'lift-d', 'raft-e']);
  assert.equal(r.findById('raft-a').y, 396);
  assert.equal(r.findById('raft-c').y, 252);
});
check('Early apparent-door jump and early final-raft hop both fail', () => {
  assert.notEqual(run(5, [{ untilGround: true }, { run: 'right', jump: true, untilX: 999 }]).status, 'won');
  const a = route(5);
  a.find(p => p.untilEntity?.id === 'raft-e').untilEntity.to = -100;
  assert.notEqual(run(5, a).status, 'won');
});
check('Restart restores physics, pits, platforms, widths and hidden buttons', () => {
  for (let s = 1; s <= 5; s++) {
    const r = run(s); r.reset();
    assert.equal(r.physics.runSpeed, level(s).physics.runSpeed);
    assert.ok(r.events.every(e => !e.fired) && r.sensors.every(b => !b.fired));
    assert.ok(r.pits.every(p => !p.enabled));
    for (const p of level(s).platforms) {
      const actual = r.findById(p.id);
      assert.equal(actual.x, p.x); assert.equal(actual.y, p.y); assert.equal(actual.w, p.w);
    }
  }
});
console.log(JSON.stringify({ count: checks.length, checks, ready_for_1_to_1: false }, null, 2));

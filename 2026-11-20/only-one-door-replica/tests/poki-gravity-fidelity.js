const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const checks = [];
function check(name, fn) { fn(); checks.push(name); }
function run(stage, route, observe) {
  const l = levels.find(l => l.id === '1-13-' + stage), r = new Runtime(l);
  let phase = 0, elapsed = 0;
  route = route || l.route;
  while (r.time < 30 && r.status === 'playing') {
    const part = route[phase] || {}, input = inputFor(r, part, elapsed);
    r.step(1 / 120, input); elapsed += 1 / 120;
    if (observe) observe(r, phase, input);
    if (done(r, part, elapsed)) { phase++; elapsed = 0; }
  }
  return r;
}
const route = stage => structuredClone(levels.find(l => l.id === '1-13-' + stage).route);
check('Five main routes cross their real moving/grounded exits', () => {
  for (let stage = 1; stage <= 5; stage++) assert.equal(run(stage).status, 'won', 'stage ' + stage);
});
check('Walking off the first footing dies; holding first flip does not auto alternate', () => {
  assert.equal(run(1, [{ run: 'right', untilX: 999 }]).deathCause, 'fall');
  assert.equal(run(1, [{ untilGround: true }, { run: 'right', jump: true, untilX: 999 }]).deathCause, 'fall');
});
check('Airborne fresh jump after support grace does not flip or buffer a future flip', () => {
  const l = levels.find(l => l.id === '1-13-1'), r = new Runtime(l);
  r.step(1 / 120, {}); r.step(1 / 120, { jump: true, right: true });
  for (let i = 0; i < 18; i++) r.step(1 / 120, { right: true });
  assert.equal(r.player.onGround, false);
  const n = r.gravityFlips;
  r.step(1 / 120, { right: true, jump: true });
  assert.equal(r.gravityFlips, n); assert.equal(r.player.buffer, 0);
});
check('The third floor sinks and the final ceiling stub moves', () => {
  let sunk = false, moved = false;
  run(1, null, r => {
    sunk ||= r.findById('floor-2').y > 360;
    moved ||= r.findById('moving-stub').x < 822;
  });
  assert.ok(sunk && moved);
});
check('Second ceiling narrows; dropping before its last edge loses the post route', () => {
  const a = route(2); a[15].untilX = 690;
  const r = run(2, a);
  assert.notEqual(r.status, 'won');
  assert.equal(r.findById('ceiling-1').w, 36);
  assert.ok(r.pits[0].enabled);
});
check('Horizontal launch rotates body and both door/base rise together', () => {
  let horizontal = false;
  const r = run(3, null, r => {
    horizontal ||= r.gravityAxis === 'x' && r.player.w === 29 && r.player.h === 11;
    if (r.door.motion.active) assert.ok(Math.abs(r.findById('door-base').y - r.door.y - 36) < 0.001);
  });
  assert.ok(horizontal); assert.equal(r.status, 'won');
});
check('Launching too early or too late misses the rising door', () => {
  for (const y of [80, 287]) {
    const a = route(3); a[15].untilY.to = y;
    assert.equal(run(3, a).status, 'dead', 'launch y ' + y);
  }
});
check('Left ceiling wrong landing hits teeth; hidden top gap kills straight crossing', () => {
  const a = route(4); a[1].flipTo = 218;
  assert.equal(run(4, a).deathCause, 'crusher');
  const b = route(4).slice(0, 7).concat([{ run: 'right', untilX: 999 }]);
  assert.equal(run(4, b).deathCause, 'fall');
});
check('Wall contact opens center/right; correct route avoids both descending teeth', () => {
  const r = run(4);
  assert.equal(r.status, 'won');
  assert.ok(r.findById('left-button').fired && r.findById('center-button').fired);
  assert.ok(r.findById('new-center').alive && r.findById('new-right').alive);
});
check('Wrong lower flip reaches lethal wheel; rightmost ascent goes through new ceiling hole', () => {
  const a = route(5); a[1].flipTo = 220; a[3].flipTo = 264;
  assert.equal(run(5, a).deathCause, 'saw');
  const b = route(5);
  const top = b.findIndex(p => p.flipTo === 834);
  b[top].flipTo = 891;
  assert.equal(run(5, b).deathCause, 'fall');
});
check('Waiting during upper return loses pursuit; dropping over hidden pit misses exit', () => {
  const a = route(5), top = a.findIndex(p => p.flipTo === 834);
  a[top + 1].for = 1;
  assert.equal(run(5, a).deathCause, 'saw');
  const b = route(5); b.find(p => p.untilX === 145).untilX = 194;
  assert.notEqual(run(5, b).status, 'won');
});
check('Restart restores gravity, body, moving platforms, buttons and pursuit', () => {
  for (const stage of [1, 3, 4, 5]) {
    const r = run(stage); r.reset();
    assert.equal(r.gravityAxis, 'y'); assert.equal(r.gravityDir, 1); assert.equal(r.gravityFlips, 0);
    assert.equal(r.player.w, 11); assert.equal(r.player.h, 29);
    assert.ok(r.events.every(e => !e.fired)); assert.ok(r.sensors.every(s => !s.fired));
    if (stage === 5) assert.equal(r.findById('pursuit').alive, false);
  }
});
console.log(JSON.stringify({ checks, count: checks.length, ready_for_1_to_1: false }, null, 2));

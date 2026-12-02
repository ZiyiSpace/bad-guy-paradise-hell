const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const dt = 1 / 120, checks = [];
const runtime = stage => new Runtime(levels.find(l => l.id === '1-11-' + stage));
function advance(r, input, seconds) {
  for (let n = 0; n < seconds / dt && r.status === 'playing'; n++) r.step(dt, input);
}
function route(stage, override) {
  const r = runtime(stage), frames = [];
  let phase = 0, elapsed = 0;
  while (r.time < 15 && r.status === 'playing') {
    const q = r.level.route[phase] || {};
    const input = override ? override(r, phase, inputFor(r, q, elapsed)) : inputFor(r, q, elapsed);
    r.step(dt, input); elapsed += dt;
    frames.push({ time: r.time, phase, player: { ...r.player },
      saws: r.saws.map(s => ({ ...s, motion: s.motion && { ...s.motion } })) });
    if (done(r, q, elapsed)) { phase++; elapsed = 0; }
  }
  return { r, frames };
}
const idle = runtime(1), firstX = idle.saws[0].x;
advance(idle, {}, 1.3);
assert.equal(idle.status, 'playing');
assert.notEqual(idle.saws[0].x, firstX);
assert.equal(idle.saws[0].r, 18);
assert.equal(idle.events[0].fired, false);
checks.push('idle-saw-oscillates-without-growth-or-player-input');
const walk = runtime(1);
advance(walk, { right: true }, 3);
assert.equal(walk.deathCause, 'saw');
checks.push('ground-walk-into-first-saw-dies');
const one = route(1);
assert.equal(one.r.status, 'won');
assert(one.frames.some(f => !f.saws[0].motion.active && f.saws[0].r === 18));
assert(one.frames.some(f => f.saws[0].r === 38 && f.saws[0].motion.speed === 660));
one.r.reset();
assert.equal(one.r.saws[0].r, 18); assert.equal(one.r.events[0].fired, false);
checks.push('jump-freezes-saw-before-delayed-growth-and-rear-chase-and-retry-restores-it');
const twoBad = route(2, (r, phase, input) => phase >= 5 ? { right: true } : input);
assert.equal(twoBad.r.status, 'dead'); assert.equal(twoBad.r.deathCause, 'saw');
const two = route(2);
assert.equal(two.r.status, 'won');
assert(two.frames.some(f => f.saws[0].motion.speed === 1060 && f.saws[0].x < f.player.x));
assert(two.frames.some(f => f.saws[0].motion.speed === 1060 && f.saws[0].x > f.player.x + f.player.w));
checks.push('second-jump-dodges-fast-rear-charge-while-one-jump-dies');
const wait = runtime(3);
advance(wait, { right: true }, 0.08);
advance(wait, { right: true, jump: true }, 0.35);
while (wait.player.x < 335 && wait.status === 'playing') wait.step(dt, { right: true });
advance(wait, {}, 0.3);
assert.equal(wait.saws[0].r, 18);
advance(wait, {}, 3);
assert.equal(wait.status, 'dead'); assert.equal(wait.deathCause, 'saw');
assert(wait.saws[0].r > 100);
assert.equal(route(3).r.status, 'won');
checks.push('approach-shrinks-center-saw-but-waiting-allows-giant-growth-and-left-charge');
const wrongSide = runtime(4);
advance(wrongSide, { right: true }, 2);
assert.equal(wrongSide.status, 'dead'); assert.equal(wrongSide.deathCause, 'saw');
const stalled = route(4, (r, phase, input) => phase >= 13 ? {} : input);
assert.equal(stalled.r.status, 'dead'); assert.equal(stalled.r.deathCause, 'saw');
const maze = route(4);
assert.equal(maze.r.status, 'won');
assert(new Set(maze.frames.map(f => f.player.groundId).filter(x => x?.includes('-bar-'))).size >= 6);
assert(maze.r.saws.find(s => s.id === 'upper-wall').alive);
assert(maze.r.saws.find(s => s.id === 'exit-saw').alive);
checks.push('maze-requires-shaft-side-switching-ladder-escape-and-final-saw-jump');
const wheelIdle = runtime(5);
advance(wheelIdle, {}, 2);
assert(wheelIdle.saws.every(s => !s.alive));
advance(wheelIdle, { left: true }, 1);
assert.equal(wheelIdle.player.x, 0); assert.equal(wheelIdle.status, 'playing');
const drop = runtime(5);
advance(drop, { right: true }, 3);
assert.equal(drop.deathCause, 'fall');
checks.push('wheel-room-idle-does-not-launch-cycle-left-edge-blocks-and-direct-run-falls');
const five = route(5);
assert.equal(five.r.status, 'won');
assert(five.frames.some(f => f.player.groundId === 'upper-wheel' && f.player.y === 97));
assert(five.frames.some(f => f.player.groundId === 'lower-wheel' && f.player.y === 385));
assert(five.frames.some(f => f.player.groundId === 'upper-wheel' && f.saws[0].motion.target < 0));
assert(five.frames.some(f => !f.player.onGround && f.phase === 5 && f.player.y > 200));
const noTransfer = route(5, (r, phase, input) => phase >= 3 ? {} : input);
assert.notEqual(noTransfer.r.status, 'won');
assert(noTransfer.frames.some(f => f.player.groundId === 'upper-wheel' && f.saws[0].motion.target < 0));
five.r.reset();
assert(five.r.saws.every(s => !s.alive));
checks.push('upper-wheel-carries-and-reverses-then-transfer-lands-on-lower-wheel-continuous-riding-does-not-win');
console.log(JSON.stringify({ checks, stages: 5, ready_for_1_to_1: false,
  limitations: ['Wheel side-contact semantics and exact trigger boundaries remain source measurement gaps.'] }, null, 2));

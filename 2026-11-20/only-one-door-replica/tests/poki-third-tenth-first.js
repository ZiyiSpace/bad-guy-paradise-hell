'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {Runtime} = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const done = require('./route-condition');
const room = levels.find(l => l.id === '3-10-1');
function run(level, hz, options = {}) {
  const r = new Runtime(level), trace = [];
  let phase = 0, started = 0;
  while (r.status === 'playing' && r.time < 40) {
    const part = level.route[phase] || {};
    if (done(r, part, r.time - started + 1e-9)) {
      trace.push({phase, time:r.time, actors:r.players.map(p => ({x:p.x,y:p.y})),
        wheels:r.saws.map(s => ({x:s.x,alive:s.alive}))});
      phase++; started = r.time; continue;
    }
    r.step(1 / hz, {left:part.run === 'left', right:part.run === 'right',
      jump:!!part.jump && phase !== options.omitJump});
  }
  return {r, trace, phase};
}
const routes = [30,60,120].map(hz => {
  const {r, trace, phase} = run(room, hz);
  assert.equal(r.status, 'won', JSON.stringify({hz,phase,cause:r.deathCause,
    deathActor:r.deathActorIndex,players:r.players}));
  assert.equal(r.players.length, 4);
  assert.ok(r.events.every(e => e.fired), 'route includes all observed trap changes');
  assert.ok(r.saws.every(s => !s.alive), 'all four wheels retreat out of the room');
  assert.ok(r.platforms.find(p => p.id === 'fourth-block').alive);
  assert.ok(trace.some(t => t.wheels.every(s => s.alive && s.x === 552)));
  r.reset();
  assert.deepEqual(r.players, new Runtime(room).players);
  return {hz,won:true,time:trace.at(-1).time,allTrapChanges:true,reset:true};
});
// Compare with continuous right: only the third physical body hits the first teeth.
const walking = new Runtime(room);
while (walking.status === 'playing' && walking.time < 10)
  walking.step(1/120, {right:true});
assert.equal(walking.status, 'dead');
assert.equal(walking.deathCause, 'spike');
assert.equal(walking.deathActorIndex, 2);
// The final teeth belong to the fourth body, even while the goal body is safe.
const noFinalJump = run(room, 120, {omitJump:17}).r;
assert.equal(noFinalJump.status, 'dead');
assert.equal(noFinalJump.deathCause, 'spike');
assert.equal(noFinalJump.deathActorIndex, 3);
const idle = new Runtime(room);
for (let i=0;i<600;i++) idle.step(1/120,{});
assert.equal(idle.status, 'playing');
assert.ok(idle.players.every(p=>p.onGround));
assert.ok(idle.events.every(e=>!e.fired));
assert.equal(room.reference.originalSolutionVerified,false);
assert.equal(room.reference.exactFidelityVerified,false);
assert.equal(levels.filter(l=>l.id==='3-10-1').length,1);
const report = {
  scope:'Integrated guide reconstruction; not native source fidelity.',
  routes, comparison:{continuousRightDiesOnThirdBody:true,
    missingFinalJumpDiesOnFourthBody:true,idleDoesNotTriggerTraps:true},
  correction:'Initial534px right jump and630px return jump died at120Hz on falling contact with570..606 teeth. Start546px right/618px left, and final jump762px, preserving physics and hazards.',
  pending:'Native source actor rules, trap control, geometry, timing, full animation and physical phone.'
};
fs.writeFileSync(__dirname+'/poki-third-tenth-first-current-verification.json',
  JSON.stringify(report,null,2));
console.log(report);

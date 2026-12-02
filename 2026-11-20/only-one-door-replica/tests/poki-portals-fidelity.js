/* Distinguish the observed portal puzzles from fixed instant-teleport shortcuts. */
const assert = require('node:assert/strict');
const CORE = require('../outputs/js/core');
const LEVELS = require('../outputs/js/levels');
const done = require('./route-condition');
const inputFor = require('./route-input');
const dt = 1 / 120;
const make = stage => CORE.createRuntime(LEVELS.find(l => l.id === '1-8-' + stage));
function phase(r, p) {
  for (let elapsed = 0; elapsed < 12; elapsed += dt) {
    if (r.status !== 'playing') return;
    r.step(dt, inputFor(r, p, elapsed));
    if (done(r, p, elapsed + dt)) return;
  }
  assert.fail('Portal phase timeout ' + JSON.stringify(p));
}
function until(r, check, input, limit = 12) {
  for (let t = 0; t < limit; t += dt) {
    if (check(r)) return;
    assert.equal(r.status, 'playing', JSON.stringify({x:r.player.x,y:r.player.y,cause:r.deathCause}));
    r.step(dt, typeof input === 'function' ? input(r) : input);
  }
  assert.ok(check(r), 'Portal condition timed out');
}
const results = [];
for (let stage = 1; stage <= 5; stage++) {
  const r = make(stage), entries = [];
  let last = null;
  const step = r.step;
  r.step = function(dt, input) {
    step.call(r, dt, input);
    if (this.lastPortal?.time !== last) {
      last = this.lastPortal?.time;
      if (this.lastPortal) entries.push({...this.lastPortal});
    }
  };
  for (const p of r.level.route) phase(r, p);
  assert.equal(r.status, 'won', 'Observed solution must finish ' + r.level.id);
  results.push({id: r.level.id, status:r.status, entries,
    portals:r.portals.map(p => ({id:p.id,x:p.x,y:p.y,uses:p.uses,hidden:p.hidden}))});
  r.reset();
  assert.equal(r.lastPortal, null);
  assert.equal(r.portalTransit, null);
  assert.ok(r.portals.every(p => p.uses === 0));
  assert.ok(r.events.every(e => !e.fired));
}
const straight = make(1);
for (const p of straight.level.route.slice(0,3)) phase(straight,p);
until(straight, r => r.status === 'dead', {right:true});
assert.equal(straight.deathCause, 'spike');
assert.equal(straight.findById('second-entry').uses, 1);
assert.equal(straight.findById('bottom-entry').uses, 0);
assert.equal(results[0].portals.find(p => p.id === 'bottom-entry').uses, 1);

const middle = make(2);
for (const p of middle.level.route.slice(0,2)) phase(middle,p);
phase(middle, {run:'right',untilX:474});
until(middle, r => r.status === 'dead', {});
assert.equal(middle.deathCause, 'fall');
assert.equal(middle.findById('flee-entry').uses, 0);
assert.ok(middle.findById('flee-entry').y > 540);
assert.equal(results[1].portals.find(p => p.id === 'moving-entry').uses, 2);
assert.equal(results[1].portals.find(p => p.id === 'last-entry').x, 767);

const bait = make(3);
until(bait, r => r.status === 'dead', {left:true});
assert.equal(bait.findById('bait-entry').uses, 1);
assert.equal(bait.deathCause, 'fall');
assert.equal(results[2].portals.find(p => p.id === 'bait-entry').uses, 0);
assert.equal(results[2].portals.find(p => p.id === 'upper-entry').x, 84);
assert.equal(results[2].portals.find(p => p.id === 'last-entry').x, 731);

const sixth = make(4);
phase(sixth, sixth.level.route[0]);
assert.equal(sixth.findById('repeated-entry').uses, 6);
phase(sixth, sixth.level.route[1]);
assert.equal(sixth.player.groundId, 'lower-pad');
assert.equal(sixth.pits[0].right, 462);
assert.equal(sixth.pits[0].bottom, 288);
assert.equal(sixth.findById('lower-pad').x, 390);
assert.equal(sixth.findById('return-entry').x, 354);
assert.equal(results[3].portals.find(p => p.id === 'return-entry').uses, 1);

const wrongLeft = make(5);
for (const p of wrongLeft.level.route.slice(0,3)) phase(wrongLeft,p);
phase(wrongLeft, {run:'left',dir:'left',jump:true,untilX:330});
until(wrongLeft, r => r.status === 'dead', r => inputFor(r,{followPortal:'left-entry'},0));
assert.equal(wrongLeft.deathCause, 'portal');
assert.equal(wrongLeft.findById('roaming-entry').x, 336);
assert.equal(wrongLeft.findById('left-entry').uses, 0);
assert.deepEqual(results[4].entries.map(p=>p.id),
  ['start-entry','right-entry','left-entry','last-left-entry','final-entry']);
assert.equal(results[4].portals.find(p=>p.id==='roaming-entry').uses,0);

// A real transit must suppress movement and consume a buffered jump.
const transit = make(1);
until(transit, r => !!r.portalTransit, {right:true});
const before = {...transit.player}, used = transit.findById('first-entry').uses;
transit.step(dt, {right:true,jump:true});
assert.equal(transit.player.x,before.x);
assert.equal(transit.player.y,before.y);
assert.equal(transit.findById('first-entry').uses,used);
until(transit, r => !r.portalTransit, {right:true,jump:true});
assert.equal(transit.player.x,438);
assert.equal(transit.player.vx,0);
assert.equal(transit.player.buffer,0);
console.log(JSON.stringify({results,sourceFailures:['1-straight-after-second','2-fleeing-middle',
  '3-lower-bait','5-skip-first-right'],
  additionalChecks:['4-sixth-lower-pad-and-left-return','transit-input','retry-state'],
  method:'Runtime behavior against frozen original success routes, screenshots and observed failures',
  parity:'Exact movement law, some destinations, wrong branches and native device behavior still need calibration'},null,2));

/* Compare reference geometry and observed failures independently of route wins. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const CORE = require('../outputs/js/core');
const LEVELS = require('../outputs/js/levels');
const done = require('./route-condition');
const inputFor = require('./route-input');
const source = JSON.parse(fs.readFileSync(
  '../only-one-door-reverse/research/poki-scale-observations.json', 'utf8'));
const dt = 1 / 120;
const make = stage => CORE.createRuntime(LEVELS.find(l => l.id === '1-9-' + stage));
function until(r, check, input = {}, limit = 12) {
  for (let t = 0; t < limit; t += dt) {
    if (check(r)) return;
    assert.equal(r.status, 'playing', JSON.stringify({id:r.level.id, x:r.player.x, y:r.player.y, cause:r.deathCause}));
    r.step(dt, typeof input === 'function' ? input(r) : input);
  }
  assert.ok(check(r), 'Condition timeout ' + r.level.id);
}
function phase(r, p) {
  for (let t = 0; t < 12; t += dt) {
    if (r.status !== 'playing') return;
    r.step(dt, inputFor(r, p, t));
    if (done(r, p, t + dt)) return;
  }
  assert.fail('Phase timeout ' + JSON.stringify(p));
}
const results = [];
for (let stage = 1; stage <= 5; stage++) {
  const r = make(stage), observed = source.stages[stage - 1], fired = [];
  assert.deepEqual([r.door.x,r.door.y,r.door.w,r.door.h], observed.geometry.door);
  assert.equal(r.player.x, observed.geometry.spawn_visible[0]);
  assert.equal(r.player.y, observed.geometry.spawn_visible[1]);
  for (const b of observed.geometry.buttons) {
    const button = r.sensors.find(s => s.face === b.face &&
      s.x + (s.face === 'left' ? s.w : s.w / 2) === b.center[0] &&
      (s.face === 'up' ? s.y + s.h : s.face === 'left' ? s.y + s.h / 2 : s.y) === b.center[1]);
    assert.ok(button, 'Source button missing ' + JSON.stringify(b));
  }
  for (const p of r.level.route) {
    phase(r,p);
    for (const s of r.sensors) if (s.fired && !fired.includes(s.id)) fired.push(s.id);
  }
  assert.equal(r.status,'won',r.level.id);
  results.push({id:r.level.id, status:r.status, buttons:fired,
    bounces:r.pads.map(p=>({id:p.id,count:p.bounceCount}))});
  r.reset();
  assert.equal(r.shapeTween,null);
  assert.ok(r.sensors.every(s=>!s.fired && s.firedAt === null));
  assert.ok(r.events.every(e=>!e.fired));
  assert.ok(r.pads.every(p=>p.bounceCount===0));
  assert.deepEqual([r.player.w,r.player.h],[12,29]);
}
const tall = make(1);
phase(tall,tall.level.route[0]);
const before = {...tall.player};
tall.step(dt,{});
assert.ok(tall.player.h > before.h && tall.player.h < 100,'Growth must be gradual');
assert.ok(Math.abs(tall.player.y+tall.player.h-before.y-before.h)<0.001,'Growth keeps the feet');
until(tall,r=>!r.shapeTween);
assert.deepEqual([tall.player.w,tall.player.h],[12,100]);
until(tall,r=>r.status==='dead',{right:true});
assert.equal(tall.deathCause,'spike','Waiting tall then crossing ceiling must fail');
const giant = make(1);
for (const p of giant.level.route.slice(0,4)) phase(giant,p);
until(giant,r=>r.findById('giant-button').fired,{right:true});
until(giant,r=>!r.shapeTween);
until(giant,r=>r.status==='dead',{right:true});
assert.equal(giant.deathCause,'spike','Late giant must hit the right-side trap');

const tiny = make(2);
assert.equal(tiny.findById('middle-floor').solid,false);
assert.equal(tiny.findById('restore-middle').hidden,true);
for (const p of tiny.level.route.slice(0,5)) phase(tiny,p);
assert.equal(tiny.findById('middle-floor').solid,true);
assert.deepEqual([tiny.pits[0].left,tiny.pits[0].right],[102,138]);
assert.deepEqual([tiny.player.w,tiny.player.h],[3,7]);

const back = make(3);
for (const p of back.level.route.slice(0,4)) phase(back,p);
until(back,r=>r.status==='dead',{left:true});
assert.equal(back.deathCause,'fall','Walking back without jumping enters the new pit');
const noJump = make(3);
for (const p of noJump.level.route.slice(0,8)) phase(noJump,p);
for(let t=0;t<4 && noJump.status==='playing';t+=dt) noJump.step(dt,{right:true});
assert.equal(noJump.pads.reduce((n,p)=>n+p.bounceCount,0),0,'Bars require jump input');
assert.notEqual(noJump.status,'won');
assert.equal(results[2].bounces.length,3);
assert.ok(results[2].bounces.every(p=>p.count>=1));

const stairs = make(4);
for(const p of stairs.level.route.slice(0,2)) phase(stairs,p);
until(stairs,r=>r.status==='dead',{},5);
assert.equal(stairs.deathCause,'spike','Waiting on the right step must fail');
const walkLeft = make(4);
for(const p of walkLeft.level.route.slice(0,2)) phase(walkLeft,p);
until(walkLeft,r=>r.status==='dead',{left:true},5);
assert.equal(walkLeft.deathCause,'spike','Returning without jumping must fail');

assert.deepEqual(results[4].buttons,['small-entry','middle-top','left-top','right-top']);
assert.deepEqual(results[1].buttons,['grow-left','tiny-ceiling','grow-right','restore-middle'],
  'A win that skips right growth and the return button does not verify the source solution');
const wall = make(5);
for(const p of wall.level.route.slice(0,6)) phase(wall,p);
until(wall,r=>r.status==='dead',{left:true});
assert.equal(wall.deathCause,'spike','The next button is on the ceiling, not the left wall');
const side = make(5);
side.runAction({type:'show',ids:['middle-top']});
side.player.x=474;side.player.y=334;side.player.vy=0;side.contactVy=0;
side.interactWorld();
assert.equal(side.findById('middle-top').fired,false,'A side touch does not press a downward button');
console.log(JSON.stringify({results, sourceFailures:[
  '1-wait-first-growth','1-wait-final-growth','3-walk-back-without-jump',
  '3-stop-jump-on-bars','4-wait-right-step','4-return-without-jump','5-left-wall'],
  additionalChecks:['source-door-spawn-buttons','continuous-shape-and-feet-anchor',
    'tiny-floor-rewrite','directional-ceiling-contact','retry-state'],
  limitations:['Screen bounds do not prove collision bounds',
    'Third spring clearance and right-foot shrinking anchor require source calibration',
    'Fourth-stage 1.8 wide running support is an implementation hypothesis',
    'Exact size timing, hazard margins and native devices remain unverified'],
  ready_for_1_to_1:false},null,2));

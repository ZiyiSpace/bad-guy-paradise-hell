const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input'), done = require('./route-condition');
const checks = [], traces = [];
function check(name, fn) { fn(); checks.push(name); }
const level = s => levels.find(l => l.id === '1-16-' + s);
function run(s, route, observe) {
  const r = new Runtime(level(s));
  route ||= r.level.route;
  let phase = 0, elapsed = 0;
  while (r.status === 'playing' && r.time < 55) {
    const part = route[phase] || {};
    r.step(1/120, inputFor(r, part, elapsed)); elapsed += 1/120;
    if (observe) observe(r, phase);
    if (done(r,part,elapsed)) { phase++; elapsed = 0; }
  }
  return r;
}
check('All five complete routes reach the door', () => {
  for (let s = 1; s <= 5; s++) {
    const r = run(s);
    assert.equal(r.status,'won','stage ' + s);
    traces.push({ id:r.level.id, status:r.status, time:r.time,
      events:r.events.map(e=>e.fired), portals:r.portals.map(p=>[p.id,p.uses]) });
  }
});
check('First main route lures both saws, survives a return portal and jumps the left pit', () => {
  const r = run(1);
  assert.ok(r.events.every(e=>e.fired));
  assert.equal(r.findById('return-portal').uses,1);
  assert.equal(r.door.x,30);
  assert.ok(r.pits[0].bottom > 540);
});
check('Jumping under the lowest ceiling cannot clear the saw', () => {
  assert.equal(run(1,[{ run:'right',untilX:148 },
    { run:'right',jump:true,for:1 },{ run:'right',untilX:999 }]).status,'dead');
});
check('The long platform punishes direct walking into its first cut', () => {
  assert.equal(run(2,[{ run:'right',untilX:999 }]).deathCause,'fall');
});
check('Second route is pushed left, then restores the extra tile and reaches the shifted door', () => {
  let pushed = false;
  const r = run(2,null,r=>{
    if (r.events[3].fired && r.player.x < 300) pushed = true;
  });
  assert.ok(pushed);
  assert.ok(r.events.every(e=>e.fired));
  assert.equal(r.pits.find(p=>p.id==='extra-cut').bottom,216);
  assert.equal(r.door.x,894);
});
check('Ground markers one and two are harmless; the third approach is a ground trap', () => {
  const r = run(3,[{ run:'right',untilX:999 }]);
  assert.equal(r.deathCause,'ground-trap');
  assert.ok(r.player.x >= 204);
  assert.ok(r.pickups[0].used && r.pickups[1].used);
});
check('Rising tile bounces without held jump and three hidden steps supply support', () => {
  const supports = new Set();
  let automatic = false;
  const r = run(3,null,r=>{
    if (r.player.groundId) supports.add(r.player.groundId);
    if (r.lastBounce && !r.currentInput.jump) automatic = true;
  });
  assert.ok(automatic && r.findById('bounce-tile').bounceCount > 1);
  for (const id of ['hidden-step-1','hidden-step-2','hidden-step-3']) assert.ok(supports.has(id));
});
check('Third route uses one upper and three lower transports with the recorded arrival offsets', () => {
  const r = run(3);
  assert.equal(r.findById('upper-portal').uses,1);
  assert.equal(r.findById('lower-portal').uses,3);
  assert.deepEqual(r.findById('lower-portal').arrivals.map(a=>a.to.x),[435,543,651]);
});
check('Running right after the upper arrival misses repeated lower transports', () => {
  const route = structuredClone(level(3).route).slice(0,19);
  route.push({ run:'right',untilX:999 });
  const r = run(3,route);
  assert.equal(r.status,'dead');
  assert.ok(r.findById('lower-portal').uses < 3);
});
check('Six beam buttons activate in order and reveal three trap groups', () => {
  const order = [];
  const r = run(4,null,r=>{
    for (const s of r.sensors) if(s.fired && !order.includes(s.id)) order.push(s.id);
  });
  assert.deepEqual(order,[0,1,2,3,4,5].map(i=>'button-'+i));
  assert.ok(r.gravityFlips >= 14 && r.wrapCounts.y >= 14);
  assert.ok(r.spikes.every(s=>s.rise===1));
  assert.ok(r.saws.every(s=>s.r===42));
});
check('Direct beam traversal without the six-button detour loses to a saw', () => {
  assert.equal(run(4,[{ run:'right',untilX:999 }]).deathCause,'saw');
});
check('Walking straight along the underside after the fourth button hits the new left spikes', () => {
  const a = structuredClone(level(4).route).slice(0,25);
  a.push({ run:'right',untilX:999 });
  assert.equal(run(4,a).deathCause,'spike');
});
check('A longer final delay meets the returning upper saw', () => {
  const a = structuredClone(level(4).route);
  a.find(p=>p.for===0.3).for=0.82;
  assert.equal(run(4,a).deathCause,'saw');
});
check('Six slowing buttons all fire before the return; continuing right meets the giant', () => {
  const r = run(5);
  assert.ok(r.sensors.every(s=>s.fired));
  assert.ok(r.physics.runSpeed < 100 && r.shakePower >= 10);
  assert.equal(r.door.x,30);
  assert.equal(run(5,[{ run:'right',untilX:999 }]).deathCause,'saw');
});
check('Restart restores all initial doors, buttons, saws, portals and physics', () => {
  for (let s=1;s<=5;s++) {
    const r=run(s), fresh=new Runtime(level(s));
    r.reset();
    assert.deepEqual(r.player,fresh.player);
    assert.deepEqual(r.physics,fresh.physics);
    assert.deepEqual(r.wrapCounts,{x:0,y:0});
    for(const key of ['door','sensors','saws','portals','pits','platforms'])
      assert.deepEqual(r[key],fresh[key],key+' stage '+s);
  }
});
check('Unnumbered finale rejection transports rather than killing and exposes the purple door', () => {
  const r = new Runtime(level(5).postFinale);
  while(r.time<2.5 && !r.portalTransit) r.step(1/120,{right:true});
  assert.ok(r.portalTransit);
  assert.equal(r.status,'playing');
  while(r.portalTransit) r.step(1/120,{});
  assert.equal(r.player.x,270);
  assert.equal(r.door.hidden,false);
  while(r.status==='playing' && r.time<8) r.step(1/120,{left:true});
  assert.equal(r.status,'won');
});
console.log(JSON.stringify({count:checks.length,checks,traces,ready_for_1_to_1:false},null,2));

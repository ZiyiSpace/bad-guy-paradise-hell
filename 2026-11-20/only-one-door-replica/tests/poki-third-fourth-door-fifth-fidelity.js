const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input');
const done = require('./route-condition');
const level = levels.find(l => l.id === '3-4-5');
function play(hz = 60, candidate = level) {
  const r = new Runtime(candidate), trace = [], floor = [Infinity,-Infinity];
  let phase = 0, elapsed = 0, bank = 0;
  while (r.time < 12 && r.status === 'playing') {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = candidate.route[phase] || {};
      r.step(1 / 120, inputFor(r, part, elapsed));
      const lift = r.findById('sinking-floor');
      floor[0] = Math.min(floor[0],lift.y); floor[1] = Math.max(floor[1],lift.y);
      bank -= 1 / 120; elapsed += 1 / 120;
      if (done(r, part, elapsed + 1e-9)) {
        trace.push({ phase, time: r.time, x: r.player.x, y: r.player.y,
          floor: lift.y, status: r.status, teeth: r.findById('ceiling-teeth').rise });
        elapsed = 0; phase++;
      }
    }
  }
  return { r, trace, phase, floor };
}
const results = [];
for (const hz of [30,60,120]) {
  const { r, trace, phase, floor } = play(hz);
  assert.equal(r.status,'won',JSON.stringify({ phase,cause:r.deathCause,player:r.player,trace }));
  assert.deepEqual(floor,[72,432],'floor must descend and rise above the original hallway');
  assert.equal(r.findById('sinking-floor').y,108,'floor returns to the original hallway');
  assert.ok(trace.find(t => t.phase === 3).y === 403,'first safe bottom landing');
  assert.ok(trace.find(t => t.phase === 12).teeth > 0,'ceiling teeth appear before return');
  const time = r.time; r.reset(); const fresh = new Runtime(level);
  for (const key of ['platforms','spikes','events','pending','player','door'])
    assert.deepEqual(r[key],fresh[key],key + ' reset');
  results.push({ hz,status:'won',time,trace,floor,reset:'passed' });
}
const walking = structuredClone(level); walking.route = [{ run:'right',untilX:870 }];
assert.equal(play(60,walking).r.deathCause,'spike','entrance teeth require a jump');
const wrongPosition = structuredClone(level); wrongPosition.route[10].untilX = 650;
assert.equal(play(60,wrongPosition).r.deathCause,'spike','standing under the rising ceiling teeth fails');
const noCeiling = structuredClone(wrongPosition);
noCeiling.spikes.find(s => s.id === 'ceiling-teeth').lethal = false;
assert.equal(play(60,noCeiling).r.status,'won','same route succeeds when overhead teeth are harmless');
function risingContact(candidate) {
  const r = new Runtime(candidate), lift = r.findById('sinking-floor');
  lift.y = 396;
  Object.assign(r.player,{ x:633,y:365,vx:0,vy:0,onGround:false,groundId:null });
  r.events.forEach(e => { e.fired = true; e.firedAt = r.time; });
  r.runAction({ type:'move',ids:['sinking-floor'],axis:'y',to:72,speed:450 });
  r.step(1/120,{});
  return r;
}
const caught = risingContact(level);
assert.equal(caught.player.x,633,'rising floor must lift airborne actor without pushing it sideways');
assert.equal(caught.player.y,caught.findById('sinking-floor').y - 29,'rising floor catches the feet');
const sideContact = structuredClone(level); sideContact.risingSolidSupport = false;
assert.equal(risingContact(sideContact).player.x,858,'ordinary side resolution reproduces the incorrect shortcut');
assert.equal(levels.filter(l => l.id === level.id).length,1);
console.log(JSON.stringify({ results,negatives:['entrance teeth walk','unsafe lift standing position'],
  comparison:'unsafe lift position dies with overhead teeth and wins without them',
  referenceComplete:false },null,2));

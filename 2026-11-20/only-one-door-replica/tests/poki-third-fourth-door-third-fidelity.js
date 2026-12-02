const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input');
const done = require('./route-condition');
const level = levels.find(l => l.id === '3-4-3');
function play(hz = 60, alternate = level) {
  const r = new Runtime(alternate), trace = [];
  let phase = 0, elapsed = 0, bank = 0;
  while (r.time < 15 && r.status === 'playing') {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = alternate.route[phase] || {};
      r.step(1 / 120, inputFor(r, part, elapsed));
      bank -= 1 / 120; elapsed += 1 / 120;
      if (done(r, part, elapsed + 1e-9)) {
        trace.push({ phase, time: r.time, x: r.player.x, y: r.player.y,
          ground: r.player.groundId, status: r.status });
        elapsed = 0; phase++;
      }
    }
  }
  return { r, trace, phase };
}
const results = [];
for (const hz of [30,60,120]) {
  const { r, trace, phase } = play(hz);
  assert.equal(r.status, 'won', JSON.stringify({ phase, cause: r.deathCause, player: r.player, trace }));
  for (const ground of ['pit-bottom', 'pit-first-step', 'pit-second-step'])
    assert.ok(trace.some(t => t.ground === ground), ground + ' reached');
  assert.equal(r.findById('closing-roof-left').x, 570);
  assert.equal(r.findById('closing-roof-right').x, 714);
  const finishTime = r.time;
  r.reset();
  const fresh = new Runtime(level);
  for (const key of ['platforms','spikes','events','pending','player','door'])
    assert.deepEqual(r[key], fresh[key], key + ' reset');
  results.push({ hz, status: 'won', time: finishTime, trace, reset: 'passed' });
}
const ordinaryFloor = structuredClone(level);
ordinaryFloor.platforms.push({ id: 'unbroken-floor', x: 426, y: 288, w: 144, h: 252 });
assert.notEqual(play(60, ordinaryFloor).r.status, 'won', 'a solid painted floor loses the hidden-pit route');
const noSteps = structuredClone(level);
noSteps.platforms = noSteps.platforms.filter(p => !p.oneWay);
assert.notEqual(play(60, noSteps).r.status, 'won', 'the concealed landing surfaces are necessary');
const noFirstDodge = structuredClone(level);
noFirstDodge.route.splice(7, 1, { for: 0.225 });
assert.equal(play(60, noFirstDodge).r.deathCause, 'spike', 'standing still loses to the incoming field');
const lateExit = structuredClone(level);
lateExit.route.splice(14, 0, { for: 1.5 });
assert.equal(play(60, lateExit).r.deathCause, 'spike', 'waiting under the closing roof fails');
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ results, negatives: ['solid floor comparison', 'no concealed steps',
  'no incoming spike jump', 'wait under final roof'], referenceComplete: false }, null, 2));

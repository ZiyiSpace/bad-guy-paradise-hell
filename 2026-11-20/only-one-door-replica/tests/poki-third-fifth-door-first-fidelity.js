const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input');
const done = require('./route-condition');
const level = levels.find(l => l.id === '3-5-1');
function play(candidate = level, hz = 60, limit = 10) {
  const r = new Runtime(candidate), trace = [], events = [];
  let phase = 0, elapsed = 0, bank = 0, maxGap = 0;
  while (r.time < limit && r.status === 'playing') {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = candidate.route[phase] || {};
      r.step(1 / 120, inputFor(r, part, elapsed));
      bank -= 1 / 120; elapsed += 1 / 120;
      maxGap = Math.max(maxGap,r.pits[0].right - r.pits[0].left);
      r.events.forEach((e,i) => {
        if (e.fired && !events.some(q => q.i === i)) events.push({
          i, time: r.time, phase, x:r.player.x, y:r.player.y,
          left:r.findById('left-column').x, right:r.findById('right-column').x });
      });
      if (done(r,part,elapsed + 1e-9)) {
        trace.push({ phase, time:r.time, x:r.player.x, y:r.player.y,
          gap:r.pits[0].right, status:r.status });
        elapsed = 0; phase++;
      }
    }
  }
  return {r,phase,trace,events,maxGap};
}
if (require.main === module) {
  const results = [];
  for (const hz of [30,60,120]) {
    const result = play(level,hz), {r,phase,trace,maxGap} = result;
    assert.equal(r.status,'won',JSON.stringify({phase,cause:r.deathCause,player:r.player,trace,events:result.events}));
    assert.equal(maxGap,108,'pit expands to the right column');
    assert.equal(r.pits[0].right,498,'pit returns to its original gap');
    assert.equal(r.findById('left-column').x,354,'left column stops after three backtracks');
    assert.equal(r.findById('right-column').y,360,'right column descends');
    const time = r.time; r.reset(); const fresh = new Runtime(level);
    for (const key of ['platforms','pits','events','pending','player','door'])
      assert.deepEqual(r[key],fresh[key],key + ' reset');
    results.push({hz,time,phase,trace,events:result.events,reset:'passed'});
  }
  const walk = structuredClone(level); walk.route = [{run:'right',untilX:870}];
  assert.equal(play(walk).r.deathCause,'fall','walking into the gap fails');
  const pause = structuredClone(level); pause.route = level.route.slice(0,4).concat([{for:5}]);
  const paused = play(pause,60,3);
  assert.equal(paused.r.deathCause,'fall','waiting on the first right landing is pushed into the pit');
  const noPush = structuredClone(pause);
  noPush.events.forEach(e => e.actions = e.actions.filter(a => a.type !== 'move' || a.axis !== 'x'));
  assert.equal(play(noPush,60,3).r.status,'playing','the same landing survives when columns do not push before the late pit expansion');
  assert.equal(levels.filter(l => l.id === level.id).length,1);
  console.log(JSON.stringify({results,negatives:['walking into gap','waiting at first right landing'],
    comparison:'same right landing falls with moving columns and survives with stationary columns',
    referenceComplete:false},null,2));
}
module.exports = {play,level};

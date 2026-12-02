const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input');
const done = require('./route-condition');
const level = levels.find(l => l.id === '3-4-2');
function play(hz = 60, alternate = level) {
  const r = new Runtime(alternate), trace = [];
  let phase = 0, elapsed = 0, bank = 0;
  while (r.time < 20 && r.status === 'playing') {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = alternate.route[phase] || {};
      r.step(1 / 120, inputFor(r, part, elapsed));
      bank -= 1 / 120; elapsed += 1 / 120;
      if (done(r, part, elapsed + 1e-9)) {
        trace.push({ phase, time: r.time, x: r.player.x, y: r.player.y,
          ground: r.player.groundId, status: r.status,
          block: r.findById('moving-upper-block').x });
        elapsed = 0; phase++;
      }
    }
  }
  return { r, trace, phase };
}
const results = [];
for (const hz of [30, 60, 120]) {
  const { r, trace, phase } = play(hz);
  assert.equal(r.status, 'won', JSON.stringify({ phase, cause: r.deathCause, player: r.player, trace }));
  assert.equal(r.findById('moving-upper-block').x, 390);
  for (const ground of ['bottom-right-stub', 'fourth-floor', 'fourth-left-stub',
    'third-floor', 'third-right-stub', 'second-floor', 'moving-upper-block', 'top-floor'])
    assert.ok(trace.some(t => t.ground === ground), ground + ' reached');
  assert.ok(r.findById('wave-button').fired);
  assert.ok(r.pits[0].right - r.pits[0].left < 0.01, 'backtrack closes middle pit');
  assert.equal(r.pits[1].left, 354);
  const finishTime = r.time;
  r.reset();
  const fresh = new Runtime(level);
  for (const key of ['platforms', 'spikes', 'sensors', 'events', 'pending', 'pits', 'player', 'door'])
    assert.deepEqual(r[key], fresh[key], key + ' reset');
  results.push({ hz, status: 'won', time: finishTime, trace, reset: 'passed' });
}
const slow = structuredClone(level);
slow.route.splice(22, 0, { for: 2 });
assert.equal(play(60, slow).r.deathCause, 'spike', 'late upper arrival loses to the spike wave');
const noBacktrack = structuredClone(level);
noBacktrack.route.splice(14, 2);
assert.notEqual(play(60, noBacktrack).r.status, 'won', 'walking into the open middle pit fails');
const staticBlock = structuredClone(level);
staticBlock.events[2].actions = staticBlock.events[2].actions.filter(a => a.type !== 'move');
assert.notEqual(play(60, staticBlock).r.status, 'won', 'static block cannot replace the observed push');
const oldContact = structuredClone(level);
oldContact.relativeSideContacts = false;
assert.equal(play(60, oldContact).r.deathCause, 'spike',
  'old direction-only side collision pushes the jumping actor off the moving block');
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ results, negatives: ['slow upper arrival', 'no middle backtrack',
  'static block comparison', 'old side collision fails source route'], referenceComplete: false }, null, 2));

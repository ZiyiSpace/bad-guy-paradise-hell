const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input');
const done = require('./route-condition');
const level = levels.find(l => l.id === '3-4-1');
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
          ground: r.player.groundId, status: r.status });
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
  assert.equal(r.findById('moving-bump').x, 462);
  assert.ok(trace.some(t => t.ground === 'moving-bump'));
  assert.ok(trace.some(t => t.ground === 'third-stair'));
  assert.ok(trace.some(t => t.x > 822 && t.x < 858 && t.y === 259));
  r.reset();
  const fresh = new Runtime(level);
  for (const key of ['platforms', 'spikes', 'events', 'pending', 'player', 'door'])
    assert.deepEqual(r[key], fresh[key], key + ' reset');
  results.push({ hz, status: 'won', trace, reset: 'passed' });
}
const safe = structuredClone(level);
safe.route = [{ run: 'right', untilX: 145 }, { for: 1 }];
const safeRun = play(60, safe);
assert.equal(safeRun.r.status, 'playing');
assert.equal(safeRun.r.player.y, 259);
assert.ok(safeRun.r.player.x > 102 && safeRun.r.player.x + 12 < 174);
const walk = structuredClone(level);
walk.route = [{ run: 'right', untilX: 220 }];
assert.equal(play(60, walk).r.deathCause, 'spike', 'first blank kills walking actor');
const last = structuredClone(level);
last.route[20] = { run: 'right', jump: true, untilX: 791 };
assert.equal(play(60, last).r.deathCause, 'spike', 'last drawn spike stays lethal');
const allReal = structuredClone(level);
allReal.spikes.filter(s => s.id.startsWith('safe-teeth')).forEach(s => { s.lethal = true; });
assert.equal(play(60, allReal).r.deathCause, 'spike', 'ordinary spike behavior fails the source-safe route');
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ results, negatives: ['early teeth safe without jump',
  'first blank kills', 'last visible teeth kill', 'ordinary lethal teeth fail source route'],
  comparison: 'Terrain-relative invisible floor hazards keep the moving raised bump safe without actor scripting.',
  referenceComplete: false }, null, 2));

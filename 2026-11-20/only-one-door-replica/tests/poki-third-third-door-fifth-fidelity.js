const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const level = levels.find(l => l.id === '3-3-5');
function play(hz = 60, delay = 0, input = 'jump', alternate = level) {
  const r = new Runtime(alternate), trace = [];
  let bank = 0, last = '';
  while (r.time < 18 + delay && r.status === 'playing') {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const keys = {};
      if (r.time >= delay && r.time < delay + 0.25 && input) keys[input] = true;
      r.step(1 / 120, keys); bank -= 1 / 120;
      const ground = r.player.groundId;
      if (ground !== last) {
        trace.push({ time: r.time, ground, x: r.player.x, y: r.player.y });
        last = ground;
      }
    }
  }
  return { r, trace };
}
const results = [];
for (const hz of [30, 60, 120]) {
  const { r, trace } = play(hz);
  assert.equal(r.status, 'won', JSON.stringify({ cause: r.deathCause, player: r.player, trace }));
  assert.ok(trace.some(t => t.ground === 'lower-floor' && t.x < 210 && t.y === 331), 'column pushes off middle board');
  assert.ok(trace.some(t => t.ground === 'right-lift' && t.x >= 760 && t.y === 403), 'wheel pushes into lower lift');
  assert.ok(r.player.x >= 760 && r.player.y === 115, 'neutral actor stays on upper lift');
  assert.ok(r.door.x > 738, 'door travels to actor');
  assert.equal(r.findById('lower-floor').x, 174);
  assert.equal(r.findById('lower-floor').w, 576);
  assert.equal(r.findById('right-lift').y, 144);
  assert.ok(!r.currentInput.left && !r.currentInput.right && !r.currentInput.jump);
  const fresh = new Runtime(level);
  r.reset();
  for (const key of ['platforms', 'saws', 'spikes', 'sensors', 'events', 'pending',
    'player', 'door', 'previousInput', 'currentInput'])
    assert.deepEqual(r[key], fresh[key], key + ' reset');
  results.push({ hz, status: 'won', trace, reset: 'passed' });
}
const right = play(60, 0, 'right').r;
assert.equal(right.status, 'dead');
assert.equal(right.deathCause, 'right-input');
const idle = play(60, 0, null).r;
assert.equal(idle.status, 'playing');
assert.equal(idle.player.x, 474);
assert.equal(idle.player.y, 223);
assert.ok(!idle.sensors[0].fired && idle.pending.length === 0);
assert.ok(!idle.findById('transport-wheel').alive);
assert.equal(play(60, 2).r.status, 'won', 'button-relative sequence survives idle before jumping');
// Distinguish an ordinary lethal saw from the source-confirmed transport wheel.
const lethal = structuredClone(level);
lethal.saws[0].push = false;
assert.equal(play(60, 0, 'jump', lethal).r.deathCause, 'saw');
assert.equal(levels.filter(l => l.id === level.id).length, 1);
console.log(JSON.stringify({ results, negatives: ['native-source right input dies',
  'no jump leaves room unchanged', 'ordinary saw kills on the same route'],
  comparison: 'solid hub contact transports actor; no scripted actor coordinates',
  referenceComplete: false }, null, 2));

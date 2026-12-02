const assert = require('node:assert/strict');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const inputFor = require('./route-input');
const done = require('./route-condition');
const level = levels.find(l => l.id === '3-8-final');
function play(candidate = level, hz = 60, limit = 80) {
  const r = new Runtime(candidate), trace = [];
  let phase = 0, elapsed = 0, bank = 0;
  while (r.time < limit && r.status === 'playing') {
    bank += 1 / hz;
    while (bank + 1e-9 >= 1 / 120 && r.status === 'playing') {
      const part = candidate.route[phase] || {};
      r.step(1 / 120, inputFor(r, part, elapsed));
      elapsed += 1 / 120; bank -= 1 / 120;
      if (done(r, part, elapsed + 1e-9)) {
        trace.push({ phase, time: r.time, x: r.player.x, y: r.player.y,
          ground: r.player.groundId, status: r.status });
        phase++; elapsed = 0;
      }
    }
  }
  return { r, phase, trace };
}
if (require.main === module) {
  const results = [];
  for (const hz of [30, 60, 120]) {
    const result = play(level, hz);
    const { r, phase, trace } = result;
    if (process.argv.includes('--probe')) {
      console.log(JSON.stringify({ hz, status: r.status, phase, cause: r.deathCause,
        player: r.player, saws: r.saws.map(s => ({ id: s.id, x: s.x, y: s.y })),
        events: r.events.map(e => ({ fired: e.fired, at: e.firedAt })), trace }, null, 2));
      break;
    }
    assert.equal(r.status, 'won', JSON.stringify({
      phase, cause: r.deathCause, player: r.player, trace }));
    assert.ok(r.events.every(e => e.fired), 'source trap sequence activates');
    assert.equal(r.findById('lift').y, 108);
    assert.equal(r.findById('hall-roof').h, 288);
    assert.equal(r.findById('bottom-pusher').x, 2262);
    assert.equal(r.fakeDoors[0].used, false, 'jump bypasses the lethal first door');
    assert.ok(r.pits[0].enabled, 'final gap opens');
    const time = r.time; r.reset();
    const fresh = new Runtime(level);
    for (const key of ['platforms', 'saws', 'events', 'pending', 'player', 'door', 'forcedRun'])
      assert.deepEqual(r[key], fresh[key], key + ' resets');
    results.push({ hz, time, trace, reset: 'passed' });
  }
  if (!process.argv.includes('--probe')) {
    const safe = new Runtime(level);
    safe.player.x = 884; safe.player.y = 403; safe.player.onGround = true;
    safe.checkHazards();
    assert.equal(safe.status, 'playing', 'native idle survives the visible ring floor teeth');
    safe.findById('ring-floor-teeth').lethal = true;
    safe.checkHazards();
    assert.equal(safe.status, 'dead', 'old floor-teeth assumption reproduces the wrong death');
    for (const id of ['ring-1', 'ring-2']) {
      const contact = new Runtime(level), star = contact.findById(id);
      contact.player.x = star.x - 6; contact.player.y = star.y - 12;
      contact.checkHazards();
      assert.equal(contact.status, id === 'ring-1' ? 'playing' : 'dead',
        id === 'ring-1' ? 'native fall crosses this star' : 'other ring star stays lethal');
      if (id === 'ring-1') {
        star.lethal = true; contact.checkHazards();
        assert.equal(contact.status, 'dead', 'old solid-star assumption reproduces the wrong death');
      }
    }
    const land = new Runtime(level);
    land.player.x = 942; land.player.y = 367; land.player.onGround = true;
    land.checkHazards();
    assert.equal(land.status, 'dead', 'stopping on the first real stair teeth remains lethal');
    const fake = new Runtime(level);
    fake.player.x = 2406; fake.player.y = 295;
    fake.player.onGround = true; fake.interactWorld();
    assert.equal(fake.status, 'dead', 'walking into the first door is lethal');
    const wrong = structuredClone(level);
    wrong.route[wrong.route.length - 2] = { run: 'right', untilX: 3306 };
    assert.equal(play(wrong).r.status, 'dead', 'walking misses the final gap and teeth');
    assert.equal(levels.filter(l => l.id === level.id).length, 1);
    console.log(JSON.stringify({ results, comparisons: [
      'jump across the first door vs floor entry',
      'jump across the final opening vs continued walking'
    ], sourceSolutionVerified: true, exactFidelityVerified: false }, null, 2));
  }
}
module.exports = { play, level };

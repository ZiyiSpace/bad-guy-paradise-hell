const fs = require('fs');
const { Runtime } = require('../outputs/js/core.js');
const levels = require('../outputs/js/levels.js');
const inputFor = require('./route-input'), done = require('./route-condition');
const results = [];
for (const id of ['2-6-1', '2-6-2', '2-6-3', '2-6-4', '2-6-5']) {
  const level = levels.find(l => l.id === id), r = new Runtime(level);
  let phase = 0, elapsed = 0;
  const trace = [];
  for (let frame = 0; frame < 40 * 120 && r.status === 'playing'; frame++) {
    const step = level.route[phase] || level.route.at(-1);
    r.step(1 / 120, inputFor(r, step, elapsed)); elapsed += 1 / 120;
    if (done(r, step, elapsed)) {
      trace.push({ phase, time: r.time, player: { ...r.player }, bodies: r.fallingBodies.map(b => ({ id: b.id, x: b.x, y: b.y, state: b.state })) });
      phase++; elapsed = 0;
    }
  }
  const result = { id, end: r.status, cause: r.deathCause, time: r.time,
    phase, player: r.player, bodies: r.fallingBodies, trace };
  results.push(result);
  console.log({ id, end: result.end, cause: result.cause, phase, time: r.time, x: r.player.x, y: r.player.y });
}
fs.writeFileSync(__dirname + '/poki-part-two-falling-routes.json', JSON.stringify(results, null, 2));
if (results.some(q => q.end !== 'won')) process.exitCode = 1;

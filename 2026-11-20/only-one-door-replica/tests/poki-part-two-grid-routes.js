/* First-round deterministic route check; browser evidence remains separate. */
const { Runtime } = require('../outputs/js/core.js');
const levels = require('../outputs/js/levels.js');
const inputFor = require('./route-input.js'), done = require('./route-condition.js');
const results = [];
for (const level of levels.filter(l => l.id.startsWith('2-5-'))) {
  const r = new Runtime(level);
  let phase = 0, elapsed = 0;
  const trace = [];
  for (let frame = 0; frame < level.routeTimeout * 120 && r.status === 'playing'; frame++) {
    const step = level.route[phase] || level.route.at(-1);
    r.step(1 / 120, inputFor(r, step, elapsed));
    elapsed += 1 / 120;
    if (done(r, step, elapsed)) { trace.push({ phase, time: r.time, x: r.player.x, y: r.player.y }); phase++; elapsed = 0; }
  }
  const result = { id: level.id, end: r.status, cause: r.deathCause, time: r.time,
    phase, x: r.player.x, y: r.player.y, activeMap: r.activeGridMap,
    groups: r.portalGroupUses, trace };
  results.push(result);
  console.log(JSON.stringify(result));
}
require('fs').writeFileSync(__dirname + '/poki-part-two-grid-routes.json', JSON.stringify(results, null, 2) + '\n');
if (results.some(r => r.end !== 'won')) process.exitCode = 1;

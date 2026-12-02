'use strict';
const levels = require('../2026-11-20/only-one-door-replica/outputs/js/levels.js');
const { play } = require('../2026-11-20/only-one-door-replica/tests/play.js');
let passed = 0;
for (const level of levels) {
  const result = play(level.id, level.route, level.routeTimeout || 18);
  if (result.ok) passed++;
  else console.error(JSON.stringify(result));
}
console.log(`Route checks: ${passed}/${levels.length} passed`);
if (levels.length !== 222 || passed !== levels.length) process.exitCode = 1;

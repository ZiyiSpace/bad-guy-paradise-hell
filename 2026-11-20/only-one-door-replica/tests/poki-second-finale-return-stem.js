const assert = require('node:assert/strict');
const path = require('node:path');
const js = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '../outputs/js');
const levels = require(path.join(js, 'levels.js'));
const core = require(path.join(js, 'core.js'));
const level = levels.find(l => l.id === '2-14-final');
const r = core.createRuntime(level);
const stem = r.findById('second-tunnel-stem');

// Native source capture shows clear passage at2462, then a partial stem after
// leaving the tunnel. The previous2376 trigger fails this first observation.
r.player.x = 2462 - r.player.w / 2;
r.player.y = 366;
for (let i = 0; i < 12; i++) r.step(1 / 120, {});
assert.equal(stem.alive, false, 'The source still has no return column here');
r.player.x = 2511 - r.player.w / 2;
for (let i = 0; i < 4; i++) r.step(1 / 120, {});
assert(stem.alive && stem.h > 0 && stem.h < 40,
  'The return column must extend rather than appear at full height');
const partial = stem.h;
for (let i = 0; i < 36; i++) r.step(1 / 120, {});
assert.equal(stem.h, 72);
r.player.x = 2390;
r.player.y = 366;
for (let i = 0; i < 60; i++) r.step(1 / 120, { left: true });
assert.equal(r.status, 'playing');
assert.equal(r.player.x, 2370, 'The completed column blocks return passage');
r.reset();
assert.equal(r.findById('second-tunnel-stem').alive, false);
console.log(JSON.stringify({
  absentBeforeExit: true, partialHeight: partial, completedHeight: 72,
  returnBlocked: true, retryClearsColumn: true, originalEquivalenceVerified: false
}));

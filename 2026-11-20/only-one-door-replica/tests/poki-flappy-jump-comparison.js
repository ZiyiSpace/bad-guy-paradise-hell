const fs = require('node:fs'), path = require('node:path');
const { Runtime } = require('../outputs/js/core');
const base = require('../outputs/js/levels').find(l => l.id === '1-12-1');
const research = path.resolve(__dirname, '../../only-one-door-reverse/research');
const fit = JSON.parse(fs.readFileSync(path.join(research, 'poki-flappy-jump-fit.json')));
const candidates = [
  { name: 'previous-ground-physics', offset: 5, gravity: 1600, flapSpeed: 565 },
  { name: 'fit-offset-five', offset: 5, gravity: base.physics.gravity, flapSpeed: base.flight.flapSpeed },
  { name: 'fit-observed-transform-offset', offset: 10, gravity: base.physics.gravity, flapSpeed: base.flight.flapSpeed }
];
for (const candidate of candidates) {
  const level = JSON.parse(JSON.stringify(base));
  level.flight.transformOffsetX = candidate.offset;
  level.flight.flapSpeed = candidate.flapSpeed;
  level.physics.gravity = candidate.gravity;
  level.events = [];
  const r = new Runtime(level), frames = [{ x: level.spawn.x + candidate.offset, y: level.spawn.y }];
  while (r.player.x < 178 && r.status === 'playing') {
    r.step(1 / 120, { jump: true });
    frames.push({ x: r.player.x, y: r.player.y });
  }
  let error = 0;
  for (const target of fit.samples) {
    const i = frames.findIndex(f => f.x >= target.x);
    if (i < 1) throw Error('Comparison did not cover source sample');
    const a = frames[i - 1], b = frames[i];
    const y = a.y + (b.y - a.y) * (target.x - a.x) / (b.x - a.x);
    error += (y - target.y) ** 2;
  }
  candidate.rmse_visible_y = Math.sqrt(error / fit.samples.length);
  candidate.peak_y = Math.min(...frames.map(f => f.y));
}
const result = {
  method: 'Normal held-jump runtime at 120 Hz; interpolate visible y at identical source x positions.',
  source: fit.source, candidates,
  selected: candidates.reduce((a, b) => a.rmse_visible_y < b.rmse_visible_y ? a : b).name,
  caveat: 'Initial arc and sprite offset only; this does not prove original constants, turn easing or collision boxes.'
};
fs.writeFileSync(path.join(research, 'poki-flappy-jump-comparison.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));

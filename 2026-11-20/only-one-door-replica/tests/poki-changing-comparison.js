const fs = require('node:fs'), path = require('node:path');
const { Runtime } = require('../outputs/js/core');
const research = path.resolve(__dirname, '../../only-one-door-reverse/research');
const probes = [
  { stage: 1, source: 'poki14-1-door-spike-complete-route.json', first: 64, last: 73,
    start: { x: 438, y: 331 }, direction: 1,
    candidates: [360, 400, 440].map(runSpeed => ({ runSpeed, jumpSpeed: 800, gravity: 8000, maxFall: 1900 })) },
  { stage: 2, source: 'poki14-2-rise-before-door-step.json', first: 3, last: 42,
    start: { x: 43, y: 367 }, direction: 1,
    candidates: [1100, 1350, 1600].map(gravity => ({ runSpeed: 400, jumpSpeed: 650, gravity, maxFall: 240 })) },
  { stage: 3, source: 'poki14-3-middle-end-button-return.json', first: 38, last: 41,
    start: { x: 622, y: 259 }, direction: 1,
    candidates: [400, 800, 1000].map(runSpeed => ({ runSpeed, jumpSpeed: 800, gravity: 8000, maxFall: 1900 })) },
  { stage: 5, source: 'poki14-5-emerging-right-platform-complete-route.json', first: 39, last: 46,
    start: { x: 676, y: 151 }, direction: -1,
    candidates: [8000, 12000, 16000].map(gravity => ({ runSpeed: 360, jumpSpeed: 565, gravity, maxFall: 1900 })) }
];
const results = [];
for (const probe of probes) {
  const records = JSON.parse(fs.readFileSync(path.join(research, 'poki-live/fourteenth-door-raw', probe.source))).records;
  const samples = records.filter(r => r.frame > probe.first && r.frame <= probe.last && r.player)
    .map(r => ({ frame: r.frame, x: r.player.x + r.player.w / 2, y: r.player.y }));
  const candidates = [];
  for (const physics of probe.candidates) {
    const level = { spawn: probe.start, door: { x: -100, y: -100, w: 10, h: 10 }, fullJump: true,
      physics: { playerW: 12, playerH: 29, maxRise: 1900, acceleration: 100000, friction: 100000, ...physics },
      platforms: [{ id: 'floor', x: probe.stage === 5 ? 678 : 0,
        y: probe.start.y + 29, w: probe.stage === 5 ? 72 : 960, h: 36 }] };
    const r = new Runtime(level);
    r.step(1 / 120, {});
    const trace = [{ x: r.player.x + 6, y: r.player.y }];
    while (r.time < 3 && r.status === 'playing') {
      r.step(1 / 120, { right: probe.direction > 0, left: probe.direction < 0, jump: true });
      trace.push({ x: r.player.x + 6, y: r.player.y });
    }
    const errors = samples.map(s => {
      const i = trace.findIndex(p => probe.direction > 0 ? p.x >= s.x : p.x <= s.x);
      if (i < 1) return null;
      const a = trace[i-1], b = trace[i];
      return a.y + (b.y-a.y) * (s.x-a.x) / (b.x-a.x) - s.y;
    }).filter(e => e !== null);
    candidates.push({ ...physics, matched_samples: errors.length,
      rmse_visible_y: Math.sqrt(errors.reduce((n, e) => n + e*e, 0) / errors.length) });
  }
  results.push({ stage: probe.stage, source: probe.source, samples, candidates,
    selected: candidates.reduce((a,b) => a.rmse_visible_y < b.rmse_visible_y ? a : b) });
}
const report = { method: 'Ordinary input on isolated flat support; compare visible y at equal sprite-center x, no source engine access.',
  results, caveat: 'Animation/body-center offsets and input-edge latency affect fit. This compares trajectory curvature, not absolute source frame timing or all colliders.',
  ready_for_1_to_1: false };
fs.writeFileSync(path.join(research, 'poki-changing-physics-comparison.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));

const fs = require('node:fs'), path = require('node:path');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const research = path.resolve(__dirname, '../../only-one-door-reverse/research');
const raw = JSON.parse(fs.readFileSync(path.join(research,
  'poki-live/fifteenth-door-raw/poki15-1-door-swap-return-route.json')));
let lap = 0, lastX = 0;
const samples = [];
for (const q of raw.records.filter(q => q.frame >= 20 && q.frame <= 120 && q.player)) {
  const x = q.player.x + q.player.w / 2;
  if (lastX > 800 && x < 100) lap++;
  samples.push({ frame: q.frame, x: x + 960 * lap, y: q.player.y });
  lastX = x;
}
const candidates = [];
for (const airSpeed of [180, 400]) for (const gravity of [1600, 3200, 8000])
  for (const maxFall of (airSpeed === 180 ? [420, 440, 480] : [920, 980, 1060])) {
    const level = structuredClone(levels.find(l => l.id === '1-15-1'));
    Object.assign(level.physics, { airSpeed, gravity, maxFall });
    level.events = []; level.spikes = []; level.door.x = -100;
    const r = new Runtime(level);
    r.step(1 / 120, {});
    const trace = [];
    while (r.time < 15 && r.wrapCounts.x < 2) {
      r.step(1 / 120, { right: true });
      trace.push({ x: r.player.x + 6 + r.wrapCounts.x * 960, y: r.player.y });
      if (r.wrapCounts.x === 1 && r.player.x >= 412) break;
    }
    const errors = samples.map(s => {
      const i = trace.findIndex(p => p.x >= s.x);
      if (i < 1) return null;
      const a = trace[i - 1], b = trace[i], dy = b.y - a.y;
      // The discontinuity itself is not a smooth interpolation sample.
      if (Math.abs(dy) > 100) return null;
      const error = a.y + dy * (s.x - a.x) / (b.x - a.x) - s.y;
      return ((error + 270) % 540 + 540) % 540 - 270;
    }).filter(e => e !== null);
    candidates.push({ airSpeed, gravity, maxFall, samples: errors.length,
      rmse_y: Math.sqrt(errors.reduce((n, e) => n + e * e, 0) / errors.length) });
  }
candidates.sort((a, b) => a.rmse_y - b.rmse_y);
const extra = [];
for (const probe of [
  { stage: 2, source: 'poki15-2-saw-gap-loop-route.json', first: 20, last: 104, direction: -1 },
  { stage: 3, source: 'poki15-3-last-platform-return-through-opened-cage.json',
    first: 140, last: 205, direction: 1, start: { x: 342, y: 331 } }
]) {
  const records = JSON.parse(fs.readFileSync(path.join(research, 'poki-live/fifteenth-door-raw', probe.source))).records;
  const samples = records.filter(q => q.frame >= probe.first && q.frame <= probe.last && q.player)
    .map(q => ({ x: q.player.x + q.player.w / 2, y: q.player.y }));
  const fits = [];
  for (const runSpeed of [340, 360, 380, 400]) for (const gravity of [3200, 6000, 8000])
    for (const maxFall of [900, 980, 1060]) {
      const l = structuredClone(levels.find(l => l.id === '1-15-' + probe.stage));
      Object.assign(l.physics, { runSpeed, airSpeed: runSpeed, gravity, maxFall });
      if (probe.start) l.spawn = probe.start;
      l.events = []; l.spikes = []; l.saws = []; l.door.x = -100;
      const r = new Runtime(l); r.step(1 / 120, {});
      const trace = [];
      while (r.time < 5 && r.player.x > 100 && (probe.direction < 0 || r.player.x < 912)) {
        r.step(1 / 120, { left: probe.direction < 0, right: probe.direction > 0 });
        trace.push({ x: r.player.x + 6, y: r.player.y });
      }
      const errors = samples.map(s => {
        const i = trace.findIndex(p => probe.direction > 0 ? p.x >= s.x : p.x <= s.x);
        if (i < 1) return null;
        const a = trace[i - 1], b = trace[i];
        if (Math.abs(b.y - a.y) > 100) return null;
        const e = a.y + (b.y - a.y) * (s.x - a.x) / (b.x - a.x) - s.y;
        return ((e + 270) % 540 + 540) % 540 - 270;
      }).filter(e => e !== null);
      if (errors.length) fits.push({ runSpeed, gravity, maxFall, samples: errors.length,
        rmse_y: Math.sqrt(errors.reduce((n, e) => n + e * e, 0) / errors.length) });
    }
  fits.sort((a, b) => a.rmse_y - b.rmse_y);
  extra.push({ ...probe, samples, candidates: fits, selected: fits[0] });
}
const report = { source: 'poki15-1-door-swap-return-route.json',
  method: 'Compare source visible sprite y at equal unwrapped sprite-center x; test two horizontal-speed families and three gravity/fall limits.',
  samples, candidates, selected: candidates[0], extra,
  limitation: 'Pixel sprite differs from collider. This fits the path, not absolute time, input latency or all branch parameters.',
  ready_for_1_to_1: false };
fs.writeFileSync(path.join(research, 'poki-loop-physics-comparison.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));

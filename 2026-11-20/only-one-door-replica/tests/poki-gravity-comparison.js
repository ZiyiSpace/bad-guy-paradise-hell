const fs = require('node:fs'), path = require('node:path');
const { Runtime } = require('../outputs/js/core');
const levels = require('../outputs/js/levels');
const research = path.resolve(__dirname, '../../only-one-door-reverse/research');
const sourceName = 'poki-live/thirteenth-door-raw/poki13-1-controlled-landing-route.json';
const records = JSON.parse(fs.readFileSync(path.join(research, sourceName))).records;
const samples = records.filter(r => r.state === 'up-2' && r.player && r.player.x >= 283 &&
  r.player.x < 370 && r.player.y > 100).map(r => ({
    x: r.player.x + r.player.w / 2, y: r.player.y, frame: r.frame
  }));
const candidates = [4000, 8000, 12000].map(gravity => ({ gravity }));
// Use source first input edge, not an inaccessible original engine clock.
for (const c of candidates) {
  const l = { ...structuredClone(levels.find(l => l.id === '1-13-1')) };
  l.events = []; l.platforms = [{ id: 'probe-floor', x: 0, y: 360, w: 960, h: 36 }];
  l.spawn.x = 282.5; l.physics.gravity = c.gravity;
  const r = new Runtime(l);
  r.step(1 / 120, {});
  c.trace = [{ x: r.player.x + r.player.w / 2, y: r.player.y }];
  while (r.player.x < 385 && r.status === 'playing' && r.time < 2) {
    r.step(1 / 120, { right: true, jump: true });
    c.trace.push({ x: r.player.x + r.player.w / 2, y: r.player.y });
  }
  c.rmse_visible_y = Math.sqrt(samples.reduce((sum, s) => {
    const i = c.trace.findIndex(p => p.x >= s.x);
    if (i < 1) throw Error('Source samples not covered');
    const a = c.trace[i - 1], b = c.trace[i];
    const y = a.y + (b.y - a.y) * (s.x - a.x) / (b.x - a.x);
    return sum + (y - s.y) ** 2;
  }, 0) / samples.length);
  delete c.trace;
}
const result = { source: sourceName, samples, candidates,
  selected: candidates.reduce((a, b) => a.rmse_visible_y < b.rmse_visible_y ? a : b),
  method: '120Hz ordinary flip/right input; visible top y interpolated at identical body-center x.',
  caveat: 'One flight segment; run speed, animation offsets, activation latency and colliders remain provisional.' };
const edgeSource = 'poki-live/thirteenth-door-raw/poki13-2-full-speed-last-drop.json';
const edgeSamples = JSON.parse(fs.readFileSync(path.join(research, edgeSource))).records
  .filter(r => r.frame >= 31 && r.frame <= 38 && r.player && r.player.h >= 24)
  .map(r => ({ x: r.player.x + r.player.w / 2, y: r.player.y, frame: r.frame }));
result.edge = { source: edgeSource, samples: edgeSamples, candidates: [] };
for (const speed of [0, 565, 800, 880, 1120]) {
  const l = structuredClone(levels.find(l => l.id === '1-13-2'));
  l.gravity = -1; l.spawn = { x: 680, y: 72 }; l.events = []; l.pits = [];
  l.platforms = [{ id: 'edge-ceiling', x: 606, y: 36, w: 108, h: 36 }];
  l.gravityFlip.jumpImpulse = speed > 0;
  l.physics.jumpSpeed = speed || 565;
  const r = new Runtime(l); r.step(1 / 120, {});
  while (r.player.x < 714 && r.time < 1) r.step(1 / 120, { right: true });
  const trace = [{ x: r.player.x + r.player.w / 2, y: r.player.y }];
  while (r.player.x < 865 && r.time < 2 && r.status === 'playing') {
    r.step(1 / 120, { right: true, jump: true });
    trace.push({ x: r.player.x + r.player.w / 2, y: r.player.y });
  }
  const rmse = Math.sqrt(edgeSamples.reduce((sum, s) => {
    const i = trace.findIndex(p => p.x >= s.x);
    if (i < 1) throw Error('Edge source samples not covered');
    const a = trace[i - 1], b = trace[i];
    const y = a.y + (b.y - a.y) * (s.x - a.x) / (b.x - a.x);
    return sum + (y - s.y) ** 2;
  }, 0) / edgeSamples.length);
  result.edge.candidates.push({ jumpImpulse: speed > 0, jumpSpeed: speed, rmse_visible_y: rmse });
}
result.edge.selected = result.edge.candidates.reduce((a, b) => a.rmse_visible_y < b.rmse_visible_y ? a : b);
result.edge.caveat = 'Unoccluded descent samples only; exact input grace and head/feet collider mapping remain unverified.';
fs.writeFileSync(path.join(research, 'poki-gravity-physics-comparison.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));

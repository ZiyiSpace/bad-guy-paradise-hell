const fs = require('node:fs'), path = require('node:path');
const { Runtime } = require('../outputs/js/core');
const base = require('../outputs/js/levels').find(l => l.id === '1-11-3');
const research = path.resolve(__dirname, '../../only-one-door-reverse/research');
const fit = JSON.parse(fs.readFileSync(path.join(research, 'poki-saws-jump-fit.json')));
const source = JSON.parse(fs.readFileSync(path.join(research,
  'poki-live/eleventh-door-raw/poki11-3-continuous-top-route.json')));
const targets = source.records.filter(f => f.frame >= 94 && f.frame <= 106)
  .map(f => ({ dx: f.player.x - 430, y: f.player.y }));
const candidates = [
  { name: 'previous', jumpSpeed: 565, gravity: 3200 },
  { name: 'horizontal-trajectory-fit', jumpSpeed: fit.candidate_jump_speed, gravity: fit.candidate_gravity },
  { name: 'fit-with-discrete-step', jumpSpeed: fit.candidate_jump_speed + fit.candidate_gravity / 240,
    gravity: fit.candidate_gravity }
];
for (const candidate of candidates) {
  const level = JSON.parse(JSON.stringify(base));
  Object.assign(level.physics, candidate);
  level.spawn = { x: 430, y: 259 };
  level.events = []; level.saws = []; level.door.x = 9000;
  const r = new Runtime(level), frames = [];
  r.step(1 / 120, {});
  r.player.vx = 400;
  while (r.time < 0.45) {
    r.step(1 / 120, { right: true, jump: true });
    frames.push({ dx: r.player.x - 430, y: r.player.y, grounded: r.player.onGround });
  }
  let total = 0;
  for (const target of targets) {
    const frame = frames.reduce((a, b) => Math.abs(a.dx - target.dx) < Math.abs(b.dx - target.dx) ? a : b);
    total += (frame.y - target.y) ** 2;
  }
  candidate.rmse_visible_y_without_sprite = Math.sqrt(total / targets.length);
  candidate.peak_physical_y = Math.min(...frames.map(f => f.y));
  candidate.airborne_horizontal_travel = frames.find(f => f.grounded).dx;
}
const result = { method: 'Same platform and horizontal speed; normal jump inputs in local runtime; source y(x) sampled without wall-clock assumptions',
  candidates, selected: candidates.reduce((a, b) =>
    a.rmse_visible_y_without_sprite < b.rmse_visible_y_without_sprite ? a : b).name,
  caveat: 'Source bounding pixels have animated sprite offsets; this improves travel and envelope, not exact original physics.' };
fs.writeFileSync(path.join(research, 'poki-saws-jump-comparison.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));

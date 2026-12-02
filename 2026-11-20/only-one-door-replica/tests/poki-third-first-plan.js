const fs = require('node:fs');
const { Runtime } = require('../outputs/js/core');
const level = require('../outputs/js/levels').find(l => l.id === '3-1-1');
const controls = [{ right: true }, { right: true, jump: true }, {},
  { left: true }, { left: true, jump: true }, { jump: true }];
const clone = r => Object.assign(Object.create(Runtime.prototype), structuredClone(r));
let frontier = [{ r: new Runtime(level), path: [], lane: 0 }];
let best = null;
for (let depth = 0; depth < 240 && !best; depth++) {
  const candidates = new Map();
  for (const node of frontier) {
    for (let control = 0; control < controls.length; control++) {
      const r = clone(node.r);
      for (let tick = 0; tick < 12 && r.status === 'playing'; tick++)
        r.step(1 / 120, controls[control]);
      if (r.status === 'dead') continue;
      const path = node.path.concat(control);
      if (r.status === 'won') { best = { r, path }; break; }
      let lane = node.lane;
      if (lane === 0 && r.player.y > 155) lane = 1;
      if (lane === 1 && r.player.y > 300) lane = 2;
      const p = r.player;
      const score = lane * 1200 + (lane === 1 ? 858 - p.x : p.x) -
        (p.onGround ? 0 : 10);
      const key = [lane, Math.round(p.x / 8), Math.round(p.y / 8),
        Math.round(p.vy / 150), Math.sign(p.vx), p.onGround, p.jumpCut].join(',');
      const old = candidates.get(key);
      if (!old || old.score < score) candidates.set(key, { r, path, lane, score });
    }
    if (best) break;
  }
  frontier = [...candidates.values()].sort((a, b) => b.score - a.score).slice(0, 180);
  if (depth % 20 === 0) console.log({ depth, states: frontier.length,
    best: frontier[0] && { lane: frontier[0].lane, x: frontier[0].r.player.x,
      y: frontier[0].r.player.y } });
  if (!frontier.length) break;
}
if (!best) throw Error('No collision-free local route found');
const route = [];
for (const n of best.path) {
  const input = controls[n], run = input.right ? 'right' : input.left ? 'left' : undefined;
  const last = route.at(-1);
  if (last && last.run === run && !!last.jump === !!input.jump) last.for += 0.1;
  else route.push({ ...(run ? { run } : {}), ...(input.jump ? { jump: true } : {}), for: 0.1 });
}
for (const part of route) part.for = Math.round(part.for * 1000) / 1000;
fs.writeFileSync(__dirname + '/poki-third-first-planned-route.json',
  JSON.stringify({ status: best.r.status, time: best.r.time, route }, null, 2));
console.log({ status: best.r.status, time: best.r.time, phases: route.length, route });

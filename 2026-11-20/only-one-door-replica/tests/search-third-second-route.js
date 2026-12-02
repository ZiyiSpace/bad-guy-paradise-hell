const fs = require('node:fs');
const { Runtime } = require('../outputs/js/core');
const level = require('../outputs/js/levels').find(l => l.id === '3-1-2');
const inputFor = require('./route-input'), done = require('./route-condition');
const prefix = level.route.slice(0, -1);
const initial = new Runtime(level);
let phase = 0, elapsed = 0;
while (initial.status === 'playing' && phase < prefix.length && initial.time < 12) {
  const part = prefix[phase];
  initial.step(1 / 120, inputFor(initial, part, elapsed));
  elapsed += 1 / 120;
  if (done(initial, part, elapsed + 1e-9)) { phase++; elapsed = 0; }
}
if (initial.status !== 'playing' || phase !== prefix.length)
  throw Error('The existing ladder route did not reach the bottom');
const actions = [
  { right: true }, { right: true, jump: true },
  {}, { jump: true }, { left: true }, { left: true, jump: true }
];
let beam = [{ r: initial, path: [] }], winner;
for (let depth = 0; depth < 180 && beam.length && !winner; depth++) {
  const next = new Map();
  for (const node of beam) for (let action = 0; action < actions.length; action++) {
    const r = structuredClone(node.r);
    Object.setPrototypeOf(r, Runtime.prototype);
    for (let i = 0; i < 4 && r.status === 'playing'; i++) r.step(1 / 120, actions[action]);
    if (r.status === 'dead') continue;
    const candidate = { r, path: node.path.concat(action) };
    if (r.status === 'won') { winner = candidate; break; }
    const p = r.player;
    const key = [Math.round(p.x / 4), Math.round(p.y / 6), Math.round(p.vx / 50),
      Math.round(p.vy / 100), r.prevJump, r.events.map(e => +e.fired).join('')].join('/');
    const prior = next.get(key);
    if (!prior || p.x > prior.r.player.x) next.set(key, candidate);
  }
  beam = [...next.values()].sort((a, b) => b.r.player.x - a.r.player.x).slice(0, 160);
  if (depth % 15 === 0) console.log({ depth, candidates: beam.length,
    furthest: beam[0]?.r.player.x });
}
if (!winner) throw Error('No bottom route found with the unchanged level and physics');
const tail = [];
for (const action of winner.path) {
  const input = actions[action], run = input.right ? 'right' : input.left ? 'left' : undefined;
  const last = tail.at(-1);
  if (last && last.run === run && !!last.jump === !!input.jump) last.for += 1 / 30;
  else tail.push({ ...(run ? { run } : {}), ...(input.jump ? { jump: true } : {}), for: 1 / 30 });
}
const result = { prefix, tail, status: winner.r.status, time: winner.r.time,
  x: winner.r.player.x, y: winner.r.player.y, method: 'Ordinary input search with unchanged runtime and level' };
fs.writeFileSync(__dirname + '/poki-third-second-route-candidate.json', JSON.stringify(result, null, 2));
console.log({ status: result.status, time: result.time, phases: tail.length, x: result.x });

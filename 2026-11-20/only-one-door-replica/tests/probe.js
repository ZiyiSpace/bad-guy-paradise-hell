/* 临时探针：验证物理与关卡几何 */
const path = require('path');
const LEVELS = require('../outputs/js/levels.js');
const CORE = require('../outputs/js/core.js');

const dt = 1 / 120;
const lv = LEVELS.find(l => l.id === process.argv[2] || '1-1-1');
const rt = CORE.createRuntime(lv);

function sim(seconds, inputFn, label) {
  const n = Math.round(seconds / dt);
  let last = {};
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    const input = inputFn(t, rt) || {};
    rt.step(dt, input);
    if (i % 30 === 0) last = { t: t.toFixed(2), x: rt.player.x.toFixed(1), y: rt.player.y.toFixed(1), vx: rt.player.vx.toFixed(0), vy: rt.player.vy.toFixed(0), g: rt.player.onGround, st: rt.status };
    if (rt.status !== 'playing') { last = { t: t.toFixed(2), x: rt.player.x.toFixed(1), y: rt.player.y.toFixed(1), st: rt.status }; break; }
  }
  console.log(label, last);
}

console.log('level', lv.id, 'spawn', lv.spawn, 'door', lv.door, 'platforms', lv.platforms.length);
// 1) 静置 1s
sim(1, () => ({}), 'idle');
// 2) 向右跑 2s
sim(2, () => ({ right: true }), 'run');
// 3) 跳一下
let jumped = false;
sim(1.5, (t) => {
  const inp = { right: false, jump: false };
  if (!jumped) { inp.jump = true; jumped = true; }
  if (t < 0.25) inp.jump = true;
  return inp;
}, 'jump');
console.log('final', rt.status, rt.player.x, rt.player.y);

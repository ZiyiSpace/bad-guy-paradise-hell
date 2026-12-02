/* 无头脚本通关验收：用显式输入序列验证各关可通。 */
const LEVELS = require('../outputs/js/levels.js');
const CORE = require('../outputs/js/core.js');
const routeCondition = require('./route-condition');
const routeInput = require('./route-input');
const obstacleInput = require('./tenth-fourth-input');

const dt = 1 / 120;

function play(levelId, script, maxTime = 18) {
  const lv = LEVELS.find(l => l.id === levelId);
  if (!lv) throw new Error('no level ' + levelId);
  const rt = CORE.createRuntime(lv);
  let phase = 0;
  let phaseStarted = 0;
  let t = 0;
  let deathAt = null;
  const trace = [];
  const inputState = {};
  while (t < maxTime) {
    // The browser observes and changes its input before the next physics
    // step. Keep timed phases at the same 120Hz boundary.
    while (phase < script.length &&
        routeCondition(rt, script[phase], rt.time - phaseStarted + 1e-9)) {
      trace.push({ phase, t: t.toFixed(2), x: rt.player.x.toFixed(0), y: rt.player.y.toFixed(0) });
      phase++;
      phaseStarted = rt.time;
    }
    const p = script[phase];
    // A completed explicit route releases input. It must not append a walk
    // toward a guessed door or replay the last phase.
    const input = !p ? {} : p.avoidObstacles ? obstacleInput(rt, p, inputState) :
      routeInput(rt, p, rt.time - phaseStarted);
    rt.step(dt, input);
    t = rt.time;
    if (rt.status === 'dead' && deathAt === null) {
      deathAt = { t: t.toFixed(2), x: rt.player.x.toFixed(1), y: rt.player.y.toFixed(1), cause: rt.deathCause, phase };
      break;
    }
    if (rt.status === 'won') {
      return { id: levelId, ok: true, time: t.toFixed(2), deaths: 0, maxTime };
    }
  }
  return {
    id: levelId,
    ok: false,
    time: t.toFixed(2),
    death: deathAt,
    x: rt.player.x.toFixed(1),
    y: rt.player.y.toFixed(1),
    status: rt.status,
    phase,
    maxTime,
    trace
  };
}

const SCRIPTS = {
  '1-1-1': [
    { run: 'right', untilX: 575 },
    { run: 'right', jumpFor: 0.5, for: 0.5 },
    { run: 'right', untilX: 999 }
  ],
  '1-1-2': [
    { run: 'right', untilX: 560 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 765 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 999 }
  ],
  '1-1-3': [
    { run: 'right', untilX: 452 },
    { run: 'right', jumpFor: 0.5, for: 0.6 },
    { run: 'right', untilX: 999 }
  ],
  '1-1-4': [
    { run: 'right', untilX: 745 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 999 }
  ],
  '1-1-5': [
    { run: 'right', untilX: 232 },
    { run: 'right', jumpFor: 0.5, for: 0.5 },
    { run: 'right', untilX: 606 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 782 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 999 }
  ],
  '1-2-1': [
    { run: 'left', untilX: 675, dir: 'left' },
    { run: 'left', jumpFor: 0.5, for: 0.55 },
    { run: 'left', untilX: 400, dir: 'left' },
    { run: 'left', jumpFor: 0.5, for: 0.55 },
    { run: 'left', untilX: -10, dir: 'left' }
  ],
  '1-2-2': [
    { run: 'right', untilX: 285 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 495 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 690 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 999 }
  ],
  '1-2-3': [
    { run: 'right', untilX: 380 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 555 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 725 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 999 }
  ],
  '1-2-4': [
    { run: 'right', untilX: 255 },
    { run: 'right', untilX: 510 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 615 },
    { run: 'right', jumpFor: 0.45, for: 0.5 },
    { run: 'right', untilX: 700 },
    { run: 'right', for: 0.4 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 999 }
  ],
  '1-2-5': [
    { run: 'left', untilX: 710, dir: 'left' },
    { run: 'left', jumpFor: 0.5, for: 0.55 },
    { run: 'left', untilX: 540, dir: 'left' },
    { run: 'left', jumpFor: 0.5, for: 0.55 },
    { run: 'left', untilX: 360, dir: 'left' },
    { run: 'left', jumpFor: 0.5, for: 0.55 },
    { run: 'left', untilX: 190, dir: 'left' },
    { run: 'left', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 120 }
  ],
  '1-3-1': [
    { run: 'right', untilX: 385 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'left', untilX: 505, dir: 'left' },
    { run: 'left', jumpFor: 0.5, for: 0.55 },
    { for: 2.5 },
    { run: 'right', untilX: 385 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 999 }
  ],
  '1-3-2': [
    { run: 'right', untilX: 640 },
    { run: 'right', jumpFor: 0.55, for: 0.6 },
    { run: 'right', untilX: 999 }
  ],
  '1-3-3': [
    { run: 'right', untilX: 195 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 580 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 740 },
    { run: 'right', jumpFor: 0.55, for: 0.6 },
    { run: 'right', untilX: 999 }
  ],
  '1-3-4': [
    { run: 'right', untilX: 225 },
    { run: 'right', jumpFor: 0.55, for: 0.6 },
    { run: 'right', untilX: 405 },
    { run: 'right', jumpFor: 0.55, for: 0.6 },
    { run: 'right', untilX: 600 },
    { run: 'right', jumpFor: 0.5, for: 0.55 },
    { run: 'right', untilX: 999 }
  ],
  '1-3-5': [
    { run: 'left', untilX: 325, dir: 'left' },
    { run: 'left', jumpFor: 0.55, for: 0.6 },
    { run: 'left', untilX: -10, dir: 'left' }
  ]
};

module.exports = { play };
if (require.main === module) {
let ok = 0;
for (const lv of LEVELS) {
  if ((!SCRIPTS[lv.id] || lv.reference) && lv.route) {
    SCRIPTS[lv.id] = lv.route.slice();
  }
}

for (const [id, script] of Object.entries(SCRIPTS)) {
  if (process.argv[2] && id !== process.argv[2]) continue;
  const res = play(id, script, LEVELS.find(l => l.id === id).routeTimeout);
  console.log(JSON.stringify(res));
  if (res.ok) ok++;
}
const total = process.argv[2] ? Number(!!SCRIPTS[process.argv[2]]) : Object.keys(SCRIPTS).length;
console.log('passed', ok, '/', total);
if (!total || ok !== total) process.exitCode = 1;
}

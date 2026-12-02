/* 录像机关回归：除了可通关，还要证明误判和触发后的结果不同。 */
const assert = require('node:assert/strict');
const CORE = require('../outputs/js/core');
const LEVELS = require('../outputs/js/levels');
const routeCondition = require('./route-condition');
const routeInput = require('./route-input');
const dt = 1 / 120;
const right = { right: true };
const make = id => CORE.createRuntime(LEVELS.find(l => l.id === id));

function until(r, condition, input, max = 7) {
  for (let i = 0; i < max / dt; i++) {
    if (condition(r)) return;
    assert.equal(r.status, 'playing');
    r.step(dt, input);
  }
  assert.ok(condition(r), 'condition timed out at x=' + r.player.x);
}

function segment(r, p) {
  for (let t = 0; t < 12; t += dt) {
    if (r.status !== 'playing' || routeCondition(r, p, t)) return;
    r.step(dt, routeInput(r, p, t));
  }
  assert.fail('reference route condition timed out: ' + JSON.stringify(p));
}

for (const id of ['1-1-1', '1-1-2', '1-1-3', '1-1-4', '1-1-5']) {
  const fail = make(id);
  until(fail, r => r.status === 'dead', right);
  assert.equal(fail.deathCause, 'fall', id + ' must catch a blind run');
  const solved = make(id);
  for (const phase of solved.level.route) segment(solved, phase);
  assert.equal(solved.status, 'won', id + ' must accept the reference solution');
  assert.equal(make(id).pits[0].enabled, id === '1-1-3', 'retry restores the original pit state');
}
for (const id of ['1-6-1', '1-6-2', '1-6-3', '1-6-4', '1-6-5']) {
  const r = make(id);
  for (const phase of r.level.route) segment(r, phase);
  assert.equal(r.status, 'won', id + ' accepts the observed platform solution');
}
const tongue = make('1-6-1');
segment(tongue, { for: 1 });
assert.equal(tongue.findById('ferry-left').x, 174, 'the first carrier waits for boarding');
segment(tongue, tongue.level.route[0]);
const riderX = tongue.player.x;
segment(tongue, { for: 1 });
assert.ok(tongue.player.x > riderX + 80 && tongue.player.onGround, 'releasing input still carries the 90-unit carrier');
const blindTongue = make('1-6-1');
until(blindTongue, r => r.status === 'dead', right);
assert.equal(blindTongue.deathCause, 'fall', 'running straight leaves the carrier before the exit');

const train = make('1-6-2');
segment(train, { for: 1 });
assert.equal(train.findById('train-4').x, 786, 'all five carriers are idle until player input');
segment(train, train.level.route[0]);
const trainRiderX = train.player.x;
segment(train, { for: 1 });
assert.ok(train.player.x < trainRiderX - 100, 'the first trip carries left with input released');
segment(train, { untilTrainReversed: true });
const reversalX = train.player.x;
segment(train, { for: 1 });
assert.ok(train.player.x > reversalX + 100 && train.findById('train-4').w < 108,
  'the return trip reverses direction and narrows every carrier');
until(train, r => r.status === 'dead', {}, 12);
assert.equal(train.deathCause, 'fall', 'passive riding after reversal must fail');
assert.equal(make('1-6-2').findById('train-4').w, 108, 'restart restores platform width and direction');

const pushed = make('1-6-3');
for (const phase of pushed.level.route.slice(0, 2)) segment(pushed, phase);
const baseX = pushed.player.x;
until(pushed, r => r.status === 'dead', {});
assert.ok(pushed.player.x < baseX - 40, 'the incoming slab pushes a stationary rider off the low stack');
const sunken = make('1-6-3');
for (const phase of sunken.level.route.slice(0, 18)) segment(sunken, phase);
segment(sunken, { untilEntity: { id: 'stack-4', to: 426 } });
const towerTop = sunken.findById('stack-4').y;
segment(sunken, { for: 0.6 });
assert.ok(sunken.findById('stack-4').y > towerTop + 90, 'the final stack sinks as a whole');

const reappear = make('1-6-4');
segment(reappear, { run: 'right', for: 0.1 });
segment(reappear, { for: 0.3 });
assert.ok(reappear.platforms.filter(p => p.id.startsWith('vanishing-pad-')).every(p => p.w === 0),
  'all five narrow pads shrink out after first input');
for (const phase of reappear.level.route) {
  if (reappear.player.groundId === 'vanishing-pad-4') break;
  segment(reappear, phase);
}
segment(reappear, { for: 2 });
assert.equal(reappear.findById('vanishing-pad-4').solid, true, 'current Poki evidence preserves the last pad');
assert.equal(reappear.findById('vanishing-pad-0').solid, false, 'used pads disappear behind the player');
assert.equal(make('1-6-4').findById('vanishing-pad-0').w, 36);

const stairs = make('1-6-5');
for (const phase of stairs.level.route.slice(0, 20)) segment(stairs, phase);
segment(stairs, { untilEntity: { id: 'stair-5', axis: 'y', to: 144 } });
assert.equal(stairs.player.groundId, 'stair-5');
assert.ok(Math.abs(stairs.player.y - 114) < 0.01, 'waiting on the penultimate lift reaches the exit height');
for (const phase of stairs.level.route.slice(20)) segment(stairs, phase);
assert.ok(stairs.findById('stair-6').y > 216, 'the apparent last stair sinks instead');
const wrongStairs = make('1-6-5');
for (const phase of wrongStairs.level.route.slice(0, 20)) segment(wrongStairs, phase);
segment(wrongStairs, { run: 'right', jump: true, for: 0.25 });
until(wrongStairs, r => r.status === 'dead', {});
assert.equal(wrongStairs.deathCause, 'fall', 'continuing the ordinary staircase rhythm fails');

const twoPits = make('1-1-2');
until(twoPits, r => r.player.x >= 565, right);
assert.equal(twoPits.pits[0].enabled, true);
assert.equal(twoPits.pits[1].enabled, false, 'second pit is a new trap after the first jump');

const movingPit = make('1-1-3');
until(movingPit, r => r.player.x >= 482, right);
until(movingPit, r => r.status === 'dead', {});
assert.equal(movingPit.pits[0].left, 426);
assert.equal(movingPit.pits[0].right, 498);
assert.ok(movingPit.player.x < 510, 'a moving pit must not carry the player as a platform');
assert.equal(movingPit.door.hidden, false, 'the original door does not disappear');

const growingPit = make('1-1-4');
segment(growingPit, growingPit.level.route[0]);
until(growingPit, r => r.player.x >= 396, right);
until(growingPit, r => r.status === 'dead', {});
assert.equal(growingPit.pits[0].left, 174);
assert.ok(growingPit.pits[0].right > 396, 'waiting after crossing the small pit must lose the landing floor');

const fifth = make('1-1-5');
until(fifth, r => r.player.x >= 235, right);
until(fifth, r => r.status === 'dead', {});
assert.equal(fifth.pits[1].enabled, false, 'left growth can kill before the final trap');
const fifthSafe = make('1-1-5');
segment(fifthSafe, fifthSafe.level.route[0]);
segment(fifthSafe, fifthSafe.level.route[1]);
assert.equal(fifthSafe.status, 'playing', 'growth must stop and leave a place to wait');
assert.equal(fifthSafe.pits[0].right, 498);
assert.equal(fifthSafe.pits[1].enabled, false);
segment(fifthSafe, fifthSafe.level.route[2]);
assert.equal(fifthSafe.pits[1].enabled, true, 'the door pit appears separately');
for (const p of fifthSafe.level.route.slice(3)) segment(fifthSafe, p);
assert.equal(fifthSafe.status, 'won');

for (const id of ['1-2-1', '1-2-2', '1-2-3', '1-2-4', '1-2-5']) {
  const fail = make(id);
  if (id === '1-2-1') {
    for (const p of fail.level.route.slice(0, 2)) segment(fail, p);
  }
  until(fail, r => r.status === 'dead',
    id === '1-2-1' || id === '1-2-5' ? { left: true } : right);
  assert.equal(fail.deathCause, 'spike', id + ' must punish walking through its trap');
  const solved = make(id);
  for (const p of solved.level.route) segment(solved, p);
  assert.equal(solved.status, 'won', id + ' reference route must reach the exit');
  const reset = make(id);
  assert.ok(reset.events.every(e => !e.fired), id + ' must reset the trigger sequence');
}

const upperStart = make('1-2-1');
assert.equal(upperStart.player.y + upperStart.player.h, 216,
  'the first spike stage starts on the upper ledge');
for (const p of upperStart.level.route.slice(0, 6)) segment(upperStart, p);
assert.equal(upperStart.findById('moving-spike').x, 390,
  'the second spike moves left one 36-pixel grid cell');
assert.equal(make('1-2-1').findById('moving-spike').x, 426);

const retreatTrap = make('1-2-2');
for (const p of retreatTrap.level.route.slice(0, 2)) segment(retreatTrap, p);
until(retreatTrap, r => r.player.x >= 418, right);
until(retreatTrap, r => r.status === 'dead', {});
assert.equal(retreatTrap.deathCause, 'spike',
  'standing beside the old position must be caught when the middle spike retreats');

const lowCeiling = make('1-2-3');
for (const p of lowCeiling.level.route.slice(0, 2)) segment(lowCeiling, p);
until(lowCeiling, r => r.status === 'dead', { jump: true });
assert.equal(lowCeiling.deathCause, 'spike',
  'jumping under a column cannot replace retreating to the open room');
assert.equal(lowCeiling.findById('chasing-spike').state, 'up');
assert.equal(make('1-2-3').findById('chasing-spike').state, 'hidden');

const refuge = make('1-2-5');
for (const p of refuge.level.route.slice(0, 3)) segment(refuge, p);
segment(refuge, { for: 5 });
assert.equal(refuge.status, 'playing', 'the right-hand recess must shelter the player');
assert.equal(refuge.player.y + refuge.player.h, 360);
assert.ok(refuge.player.x >= 894 && refuge.player.x + refuge.player.w <= 930);
assert.equal(refuge.events[2].fired, false, 'the return wave must not start in the recess');
assert.equal(refuge.findById('outward-spike').x, 960);
for (const p of refuge.level.route.slice(3)) segment(refuge, p);
assert.equal(refuge.status, 'won');
assert.equal(refuge.events[2].fired, true, 'a separate wave follows the return sprint');
assert.equal(make('1-2-5').findById('outward-spike').state, 'hidden');

const level = '3-8-final';
for (const id of ['1-3-1', '1-3-2', '1-3-3', '1-3-4', '1-3-5']) {
  const fail = make(id);
  until(fail, r => r.status === 'dead', id === '1-3-5' ? { left: true } : right);
  assert.equal(fail.deathCause, 'fall', id + ' blind walking must lose the floor');
  const solved = make(id);
  for (const p of solved.level.route) segment(solved, p);
  assert.equal(solved.status, 'won', id + ' accepts the observed source route');
  solved.reset();
  assert.ok(solved.events.every(e => !e.fired), id + ' clears all positional triggers');
  assert.equal(solved.pending.length, 0, id + ' clears delayed column moves');
  const initial = solved.level.platforms[solved.level.platforms.length - 1];
  assert.equal(solved.findById(initial.id).x, initial.x);
  assert.equal(solved.findById(initial.id).y, initial.y);
}

const retreatColumn = make('1-3-1');
assert.equal(retreatColumn.findById('retreat-column').y, 360, 'the column is initially buried');
for (const p of retreatColumn.level.route.slice(0, 3)) segment(retreatColumn, p);
until(retreatColumn, r => r.status === 'dead', {});
assert.equal(retreatColumn.findById('retreat-column').x, 498,
  'the column sweeps toward the crossed pit while the player waits');
assert.ok(retreatColumn.player.x < 498, 'the column must push the waiting player back over the pit');

const chaseColumn = make('1-3-2');
assert.equal(chaseColumn.pits[0].enabled, false, 'the second stage initially has flat ground');
segment(chaseColumn, chaseColumn.level.route[0]);
until(chaseColumn, r => r.status === 'dead', {});
assert.ok(chaseColumn.findById('chasing-column').x > 462,
  'waiting near the door pit must be caught by the advancing column');
chaseColumn.reset();
assert.equal(chaseColumn.pits[0].enabled, false);

const sweepColumn = make('1-3-3');
segment(sweepColumn, { for: 3 });
assert.equal(sweepColumn.status, 'playing', 'the original spawn is safe while no movement input is given');
assert.equal(sweepColumn.events[0].fired, false, 'the sweeping column starts after leaving spawn');
assert.equal(sweepColumn.findById('sweeping-column').y, 360);
for (const p of sweepColumn.level.route.slice(0, 4)) segment(sweepColumn, p);
assert.equal(sweepColumn.findById('sweeping-column').x, 606);
assert.equal(sweepColumn.player.groundId, 'sweeping-column',
  'the stopped sweeping column must support the second jump');
assert.equal(sweepColumn.player.y + sweepColumn.player.h, 324);
assert.equal(sweepColumn.platforms.filter(p => p.kind === 'column').length, 1,
  'one column travels from spawn to the last pit');

const carrier = make('1-3-4');
for (const p of carrier.level.route.slice(0, 3)) segment(carrier, p);
assert.equal(carrier.player.groundId, 'carrier-column', 'jumping back boards the carrier');
const boardX = carrier.player.x;
segment(carrier, { for: 0.4 });
assert.ok(carrier.player.x > boardX + 130, 'the carrier transports a player with no directional input');
assert.equal(carrier.player.groundId, 'carrier-column');
for (const p of carrier.level.route.slice(3)) segment(carrier, p);
assert.equal(carrier.status, 'won');
assert.equal(carrier.findById('exit-ledge').x, 642);
const forwardBoard = make('1-3-4');
segment(forwardBoard, forwardBoard.level.route[0]);
segment(forwardBoard, { run: 'right', jump: true, for: 0.35 });
until(forwardBoard, r => r.status === 'dead', {});
assert.equal(forwardBoard.deathCause, 'fall', 'jumping away from the carrier misses the crossing');

const tooEarly = make('1-3-5');
segment(tooEarly, tooEarly.level.route[0]);
segment(tooEarly, tooEarly.level.route[2]);
segment(tooEarly, tooEarly.level.route[3]);
until(tooEarly, r => r.status === 'dead', {});
assert.equal(tooEarly.deathCause, 'fall', 'jumping before the left column sinks is blocked');
const narrowWait = make('1-3-5');
for (const p of narrowWait.level.route.slice(0, 2)) segment(narrowWait, p);
segment(narrowWait, { for: 5 });
assert.equal(narrowWait.status, 'playing', 'the closing wall must leave the narrow waiting space');
assert.equal(narrowWait.findById('closing-wall').x, 318);
assert.equal(narrowWait.findById('blocking-column').y, 360);
assert.ok(narrowWait.player.x >= 282 && narrowWait.player.x + narrowWait.player.w <= 318);
for (const p of narrowWait.level.route.slice(2)) segment(narrowWait, p);
assert.equal(narrowWait.status, 'won');

const straight = make(level);
until(straight, r => r.status === 'dead', right);
assert.equal(straight.deathCause, 'saw', 'straight run must hit the star ring');

function toFakeDoor() {
  const r = make(level);
  assert.equal(r.findById('extended-hall').alive, false);
  assert.equal(r.door.hidden, true);
  for (const phase of r.level.route.slice(0, -3)) segment(r, phase);
  until(r, r => r.fakeDoors[0].used, right);
  assert.equal(r.status, 'playing', 'the first door must not complete the level');
  assert.equal(r.findById('end-wall').solid, false);
  assert.equal(r.findById('extended-hall').solid, true);
  assert.equal(r.findById('last-gap').solid, true);
  assert.equal(r.door.hidden, false);
  return r;
}

const blind = toFakeDoor();
until(blind, r => r.status === 'dead', right);
assert.equal(blind.findById('last-gap').solid, false);
assert.equal(blind.deathCause, 'fall', 'the newly revealed exit must still require a jump');
const retry = make(level);
assert.equal(retry.fakeDoors[0].used, false);
assert.equal(retry.door.hidden, true);
assert.equal(retry.findById('end-wall').solid, true);
assert.equal(retry.findById('extended-hall').alive, false);

const solved = toFakeDoor();
for (const phase of solved.level.route.slice(-3)) segment(solved, phase);
assert.equal(solved.status, 'won');
assert.ok(solved.player.x >= solved.findById('real-exit-floor').x);

const lower = make('3-9-1');
const spikes = lower.findById('lower-spikes');
assert.equal(spikes.x, 391);
for (const phase of lower.level.route.slice(0, 4)) segment(lower, phase);
assert.ok(lower.player.y > 300);
assert.ok(lower.sensors[0].fired);
for (const phase of lower.level.route.slice(4)) segment(lower, phase);
assert.equal(spikes.x, 285);
assert.equal(lower.status, 'won');

const shelf = make('3-9-2');
until(shelf, r => r.player.x >= 670, right);
assert.equal(shelf.findById('long-shelf').solid, true, 'walking directly over the door must not unlock it');
assert.equal(shelf.findById('shelf-remnant').alive, false);
assert.equal(shelf.status, 'playing');
for (const phase of shelf.level.route) segment(shelf, phase);
assert.equal(shelf.findById('long-shelf').solid, false);
assert.equal(shelf.findById('shelf-remnant').solid, true);
assert.equal(shelf.status, 'won');
assert.equal(make('3-9-2').findById('long-shelf').solid, true);
for (const id of ['1-4-1', '1-4-2', '1-4-3', '1-4-4']) {
  const current = make(id);
  for (const phase of current.level.route) segment(current, phase);
  assert.equal(current.status, 'won', id + ' accepts the observed original route');
  assert.ok(make(id).pickups.every(k => !k.used), 'restart restores collected dots');
}
const collectionPit = make('1-4-1');
until(collectionPit, r => r.status === 'dead', right);
assert.equal(collectionPit.deathCause, 'fall', 'first circle stage must not turn dots into saws');
assert.ok(collectionPit.pickups.some(k => k.used));
const leaveBait = make('1-4-1');
for (const phase of leaveBait.level.route) segment(leaveBait, phase);
assert.ok(leaveBait.pickups.some(k => !k.used && !k.hidden), 'remaining bait must not lock the exit');
assert.equal(leaveBait.findById('dot-10').x, 618, 'the last dot moves back above the new pit');
const onBridge = make('1-4-2');
for (const phase of onBridge.level.route) segment(onBridge, phase);
assert.ok(onBridge.findById('bridge-0').alive, 'early bridge dots do not crumble');
assert.equal(onBridge.findById('bridge-7').alive, false);
assert.equal(onBridge.findById('bridge-8').alive, false);
const touchHigh = make('1-4-3');
assert.equal(touchHigh.pickups.length, 11, 'the raised dot replaces the ground dot in that column');
until(touchHigh, r => r.player.x >= 475, right);
segment(touchHigh, { run: 'right', jump: true, for: 0.22 });
until(touchHigh, r => r.status === 'dead', {});
assert.equal(touchHigh.findById('high-bait').used, true);
assert.equal(touchHigh.findById('middle-floor').solid, false);
assert.equal(make('1-4-3').findById('middle-floor').solid, true);
const missSparseDot = make('1-4-4');
for (const phase of missSparseDot.level.route.slice(0, 5)) segment(missSparseDot, phase);
segment(missSparseDot, { run: 'right', jump: true, for: 0.18 });
until(missSparseDot, r => r.status === 'dead', {});
assert.equal(missSparseDot.deathCause, 'fall', 'last sparse dot must escape the same short jump');
assert.equal(missSparseDot.findById('dot-support-3').x, 570);
const waveInitial = make('1-4-5');
for (let i = 0; i < 3 / dt; i++) waveInitial.step(dt, {});
assert.ok(waveInitial.pickups.every(k => !k.used && !k.motion),
  'the original dots stay still before the third stair group');
const touchLethalDot = make('1-4-5');
until(touchLethalDot, r => r.status === 'dead', { left: true });
assert.equal(touchLethalDot.deathCause, 'keyTrap',
  'the last dot stage changes the collectible-looking circles into lethal traps');

const safeMiddleStep = make('1-4-5');
for (const phase of safeMiddleStep.level.route.slice(0, 37)) segment(safeMiddleStep, phase);
assert.equal(safeMiddleStep.player.y + safeMiddleStep.player.h, 252);
assert.ok(safeMiddleStep.pickups.every(k => !k.motion),
  'waiting on the third group middle step must not prematurely start the pursuit');
segment(safeMiddleStep, { for: 0.5 });
assert.equal(safeMiddleStep.status, 'playing');
segment(safeMiddleStep, safeMiddleStep.level.route[37]);
segment(safeMiddleStep, safeMiddleStep.level.route[38]);
assert.ok(safeMiddleStep.findById('chase-dot-3').motion.active);
const firstSpeed = safeMiddleStep.findById('chase-dot-3').motion.speed;
segment(safeMiddleStep, { for: 0.2 });
assert.ok(safeMiddleStep.findById('chase-dot-3').motion.speed > firstSpeed);
const column = safeMiddleStep.pickups.filter(k => k.id.startsWith('dot-column-'));
assert.equal(column.length, 7);
assert.ok(column.every(k => k.x === column[0].x));
assert.deepEqual(column.map(k => k.y + k.h / 2), [90, 126, 162, 198, 234, 270, 306]);

const waveSolved = make('1-4-5');
for (const phase of waveSolved.level.route) segment(waveSolved, phase);
assert.equal(waveSolved.status, 'won', 'the original climb, pause and descent must reach the door');
assert.equal(waveSolved.pickups.filter(k => k.used).length, 0, 'touching no circles is a valid win');
waveSolved.reset();
assert.equal(waveSolved.status, 'playing');
assert.ok(waveSolved.events.every(e => !e.fired));
assert.ok(waveSolved.pickups.every(k => !k.used && !k.motion));

const waitingForColumn = make('1-4-5');
for (const phase of waitingForColumn.level.route.slice(0, 52)) segment(waitingForColumn, phase);
assert.equal(waitingForColumn.player.y + waitingForColumn.player.h, 252);
until(waitingForColumn, r => r.findById('dot-column-0').x > 600, {});
assert.equal(waitingForColumn.status, 'playing', 'the low middle step avoids the upper row');
until(waitingForColumn, r => r.status === 'dead', {});
assert.equal(waitingForColumn.deathCause, 'keyTrap', 'the full height column eventually closes that refuge');
for (const id of ['1-5-1', '1-5-2', '1-5-3', '1-5-4', '1-5-5']) {
  const solved = make(id);
  for (const phase of solved.level.route) segment(solved, phase);
  assert.equal(solved.status, 'won', id + ' accepts the observed original solution');
}
const wrongDirection = make('1-5-1');
until(wrongDirection, r => r.status === 'dead', right);
assert.equal(wrongDirection.deathCause, 'fall');

const movingReverseSpike = make('1-5-2');
until(movingReverseSpike, r => r.player.x <= 780, right);
assert.equal(movingReverseSpike.findById('sliding-first').x, 678);
until(movingReverseSpike, r => r.status === 'dead', right);
assert.ok(movingReverseSpike.findById('sliding-first').x > 678);
assert.deepEqual(movingReverseSpike.spikes.slice(0, 3).map(s => s.x), [246, 390, 534]);

const jumpingSpikes = make('1-5-3');
segment(jumpingSpikes, { run: 'left', untilX: 250 });
const groundedY = jumpingSpikes.player.y;
segment(jumpingSpikes, { jump: true, for: 0.12 });
assert.equal(jumpingSpikes.player.y, groundedY, 'jump moves the spikes while the player stays grounded');
assert.ok(jumpingSpikes.spikes[0].y < 160);
segment(jumpingSpikes, { jump: true, for: 0.38 });
assert.equal(jumpingSpikes.spikeWave.offset, 0, 'a held input does not keep the spikes overhead');
until(jumpingSpikes, r => r.status === 'dead', { left: true, jump: true });
assert.equal(jumpingSpikes.deathCause, 'spike');
jumpingSpikes.reset();
assert.equal(jumpingSpikes.spikeWave.offset, 0);
assert.equal(jumpingSpikes.findById('lift-last').state, 'hidden');
for (const phase of jumpingSpikes.level.route.slice(0, 8)) segment(jumpingSpikes, phase);
assert.ok(jumpingSpikes.findById('lift-last').rise > 0);
assert.equal(jumpingSpikes.findById('lift-last').y, jumpingSpikes.findById('lift-first').y,
  'the late fourth spike shares the current group motion');

const highJump = make('1-5-4');
assert.equal(highJump.cardinal(right), 1, 'the high jump stage restores normal controls');
segment(highJump, { run: 'right', untilX: 246 });
until(highJump, r => r.status === 'dead', { right: true, jump: true });
assert.equal(highJump.deathCause, 'spike', 'running during the ascent hits the ceiling spikes');
const verticalSafe = make('1-5-4');
segment(verticalSafe, { run: 'right', untilX: 246 });
segment(verticalSafe, { jump: true, for: 0.13 });
assert.ok(verticalSafe.player.y < 100 && verticalSafe.player.vy > 0);
assert.equal(verticalSafe.status, 'playing', 'the ceiling gap permits a stationary vertical jump');

const wrongOldKey = make('1-5-5');
segment(wrongOldKey, { run: 'left', untilX: 234 });
until(wrongOldKey, r => r.events[0].fired, { left: true, jump: true });
wrongOldKey.step(dt, { left: true, jump: true });
assert.equal(wrongOldKey.player.onGround, false, 'the direction region can activate during a jump');
assert.equal(wrongOldKey.invert, false);
until(wrongOldKey, r => r.status === 'dead', { left: true, jump: true });
assert.equal(wrongOldKey.deathCause, 'fall');
const finalDirection = make('1-5-5');
for (const phase of finalDirection.level.route.slice(0, -1)) segment(finalDirection, phase);
assert.equal(finalDirection.invert, false, 'the final platform keeps the fourth gap input');
assert.equal(finalDirection.cardinal(right), 1);
until(finalDirection, r => r.status === 'dead', { left: true });
assert.equal(finalDirection.status, 'dead', 'an extra expected reversal returns to the last gap');
finalDirection.reset();
assert.equal(finalDirection.invert, true);
assert.ok(finalDirection.events.every(e => !e.fired));
console.log('fidelity checks passed: 1-1-1..5, 1-2-1..5, 1-3-1..5, 1-4-1..5, 1-5-1..5, 1-6-1..5, 3-8-final, 3-9-1, 3-9-2');

/* Part II sixth door; measured terrain and source-retained falling footholds. */
(function (root) {
  'use strict';
  var bag = [[3,0,27,3],[9,3,18,6],[6,9,24,3],[3,12,27,15],
    [6,27,24,3],[9,30,18,3],[12,33,9,3]];
  var outlines = [
    [[3,9,27,3],[9,12,18,6],[6,18,24,3],[3,21,27,18],[9,39,18,3]],
    [[6,12,24,3],[9,15,18,6],[6,21,24,9]],
    [[6,9,24,3],[9,12,18,3],[6,15,24,21]],
    [[6,6,27,6],[12,12,15,3],[9,15,21,3],[6,18,27,18],[9,36,21,3],[15,39,9,3]]
  ];
  function floor(id, x, w, y) { return { id: id, x: x, y: y, w: w, h: 540 - y }; }
  function pot(id, x, landY, retain, outline) {
    return { id: id, x: x, y: -36, w: 36, h: 36, landY: landY, speed: 180,
      retain: retain, pixels: bag, fallBox: [3, 0, 27, 36],
      restPixels: retain ? outlines[outline] : null,
      restBox: retain ? [[3,9,27,33],[6,12,24,18],[6,9,24,27],[6,6,27,36]][outline] : null };
  }
  function start(ids, delay) { return { type: 'fallingStart', ids: ids, delay: delay || 0 }; }
  function left(x, jump) { return { run: 'left', dir: 'left', untilX: x, jump: !!jump }; }
  function hopOn(id, x) { return [left(x, true), { untilGroundId: id }, { for: 0.55 }]; }
  function base(stage, name, spawn, door) {
    return { id: '2-6-' + stage, chapter: 2, doorNo: 6, stage: stage, name: name,
      theme: 'poki-reference', inferred: true, retryOnInput: true, routeTimeout: 40,
      referenceColors: { background: '#c6bd79', solid: '#24717e' },
      reference: { url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-25',
        geometry: 'frozen-visible-pixels', timing: 'reconstructed', mechanicVerified: true,
        originalSolutionVerified: true, originalSolutionRecordingComplete: true, exactMotionVerified: false },
      reconstructionPending: 'Falling motion, fragments, player outline, HUD and phone require exact comparison.',
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 1100, acceleration: 10000, friction: 10000 },
      spawn: spawn, door: door };
  }
  var one = base(1, '退到左侧躲过成排碎裂', { x: 78, y: 330 }, { x: 858, y: 324, w: 36, h: 36 });
  one.platforms = [floor('floor', 0, 960, 360),
    { id: 'rising-refuge', x: 228, y: 360, w: 72, h: 18 }];
  one.fallingBodies = Array.from({ length: 11 }, function (_, n) {
    var b = pot('rain-' + n, 93 + n * 72, 324, false);
    b.landOnPlatforms = true;
    return b;
  });
  one.events = [{ when: { x: 390 }, actions: [
    { type: 'move', ids: ['rising-refuge'], axis: 'y', to: 261, speed: 120 },
    start(one.fallingBodies.map(function (b) { return b.id; }), 0.15)
  ] }];
  one.route = [{ run: 'right', untilX: 408 }, left(27), { for: 4.6 }, { run: 'right', untilX: 999 }];

  var two = base(2, '踩保留落物升阶，末级退开等碎裂', { x: 870, y: 330 }, { x: 30, y: 108, w: 36, h: 36 });
  two.platforms = [[0,174,144],[174,318,216],[318,498,288],[498,606,360],
    [606,750,288],[750,894,360],[894,960,288]].map(function (s, i) { return floor('stair-' + i, s[0], s[1] - s[0], s[2]); });
  two.spikes = [{ id: 'pit-spikes', x: 498, y: 348, w: 108, h: 12, dir: 'up', alive: true }];
  two.referenceSpikePixels = { 'pit-spikes': [[6,0,3,6],[15,0,6,9],[27,0,3,6],[42,0,3,6],[51,0,6,9],
    [63,0,3,6],[78,0,3,6],[87,0,6,9],[99,0,3,6],[3,6,9,3],[24,6,9,3],[39,6,9,3],
    [60,6,9,3],[75,6,9,3],[96,6,9,3],[0,9,108,3]] };
  two.fallingBodies = [
    pot('first-foot',750,318,true,0), pot('first-break',858,324,false),
    pot('pit-foot',534,318,true,1), pot('pit-travel',714,252,false),
    pot('upper-foot',318,252,true,2), pot('upper-break',462,252,false),
    pot('last-break',174,180,false), pot('last-foot',174,174,true,3)
  ];
  two.fallingBodies[3].travel = { to: 609, speed: 90 };
  two.events = [
    { when: { xLt: 822 }, actions: [start(['first-foot','first-break'])] },
    { when: { xLt: 630 }, actions: [start(['pit-foot','pit-travel'])] },
    { when: { xLt: 402 }, actions: [start(['upper-foot','upper-break'])] },
    { when: { xLt: 252 }, actions: [start(['last-break']), start(['last-foot'], 1.7)] }
  ];
  two.route = [left(807), { untilEntity: { id: 'first-foot', axis: 'y', to: 318, compare: 'gte' } }]
    .concat(hopOn('first-foot',756), [left(708,true), { for: 0.4 }, left(606),
      { untilEntity: { id: 'pit-foot', axis: 'y', to: 204, compare: 'gte' } }],
      hopOn('pit-foot',546), [left(471,true), { for: 0.4 }, left(384),
      { untilEntity: { id: 'upper-foot', axis: 'y', to: 252, compare: 'gte' } }],
      hopOn('upper-foot',330), [left(279,true), { for: 0.4 }, left(240),
      { run: 'right', untilX: 294 }, { for: 5 }, left(222), { for: 0.25 }],
      hopOn('last-foot',186), [left(132,true), { for: 0.4 }, left(-99)]);
  var three = base(3, '四轮空缺，横移诱骗后跳过滚罐', { x: 42, y: 294 }, { x: 894, y: 288, w: 36, h: 36 });
  var firstRainPixels = [[3,0,27,6],[6,6,18,3],[3,9,24,3],[3,12,27,18],[3,30,24,3],[6,33,18,3]];
  var laterRainPixels = [[3,3,27,3],[6,6,18,6],[3,12,27,18],[3,30,24,3],[6,33,18,3]];
  three.platforms = [{ id: 'floor', x: 0, y: 324, w: 960, h: 36 }];
  three.fallingBodies = [];
  var rows = [
    [33,105,177,249,429,501,573,645,717,789,861],
    [-3,69,141,213,285,357,429,609,681,753,825],
    [-3,69,141,213,285,357,429,609,681,753,825],
    [-3,69,141,213,285,357,429,501,573,753,825]
  ];
  rows.forEach(function (xs, row) {
    xs.forEach(function (x, n) {
      var b = pot('wave-' + (row + 1) + '-' + n, x, 288, false);
      b.pixels = row === 0 ? firstRainPixels : laterRainPixels;
      b.speed = 72; b.acceleration = 360; b.maxSpeed = 162;
      if (row === 1 && (n === 5 || n === 6))
        b.travel = { startY: 120, to: x + 108, speed: 216 };
      if (row === 3 && n === 10) b.roll = { y: 294, to: -48, speed: 330,
        pixels: [[9,0,21,3],[6,3,30,6],[3,9,33,6],[6,15,30,6],[9,21,21,3],[36,0,3,24]],
        box: [3,0,36,24] };
      three.fallingBodies.push(b);
    });
  });
  function rowIds(row) { return three.fallingBodies.filter(function (b) {
    return b.id.indexOf('wave-' + row + '-') === 0; }).map(function (b) { return b.id; }); }
  three.events = [{ when: { x: 108 }, actions: [start(rowIds(1))] }];
  [1,2,3].forEach(function (row) {
    three.events.push({ when: { entityAt: { id: 'wave-' + row + '-0', axis: 'y', to: 288 } },
      actions: [start(rowIds(row + 1))] });
  });
  three.route = [{ run: 'right', untilX: 354 }, { untilEvent: 1 }, { for: 0.6 },
    { run: 'right', untilX: 390 }, { untilEvent: 2 }, { for: 0.6 },
    { run: 'right', untilX: 534 }, { untilEvent: 3 }, { for: 0.6 },
    { run: 'right', untilX: 642 },
    { untilEntity: { id: 'wave-4-10', axis: 'x', to: 720, compare: 'lte' } },
    { run: 'right', jump: true, for: 0.26 }, { run: 'right', untilX: 999 }];
  var four = base(4, '双按钮改向加速，第四轮后跳过出口挡块',
    { x: 906, y: 366 }, { x: 30, y: 360, w: 36, h: 36 });
  four.physics.runSpeed = 190;
  four.platforms = [floor('floor', 30, 900, 396),
    { id: 'exit-wall', x: 102, y: 396, w: 36, h: 36 }];
  four.fallingBodies = [];
  var fourthRows = [
    [180,252,324,396,468,648,720,792,864],
    [72,144,216,288,468,540,612,684,756,828,900],
    [72,144,216,288,360,432,612,684,756,828,900],
    [108,180,252,324,396,468,720,792,864],
    [72,144,216,288,360,432,504,576,648,720,792,864]
  ];
  fourthRows.forEach(function (xs, row) {
    xs.forEach(function (x, n) {
      var b = pot('button-rain-' + (row + 1) + '-' + n, x - 3, 360, false);
      b.y = row === 4 ? -162 + n * 18 : 0;
      b.pixels = [[3,0,27,6],[6,6,18,3],[6,9,21,3],[3,12,27,18],
        [6,30,21,3],[12,33,9,3]];
      b.speed = 108;
      b.shatter = row === 2 ? { life: 0.85, speed: 24, velocityStep: 12 } :
        { life: 0.65, speed: 12, velocityStep: 4 };
      four.fallingBodies.push(b);
    });
  });
  function fourthIds(row) { return four.fallingBodies.filter(function (b) {
    return b.id.indexOf('button-rain-' + row + '-') === 0; }).map(function (b) { return b.id; }); }
  four.sensors = [
    { id: 'reverse-button', x: 684, y: 381, w: 24, h: 15, kind: 'button',
      hitBox: { x: 696, y: 360, w: 12, h: 36 },
      actions: [{ type: 'invert', on: true }, { type: 'physics', runSpeed: 66 }] },
    { id: 'restore-button', x: 648, y: 381, w: 24, h: 15, kind: 'button',
      hidden: true, enabled: false, hitBox: { x: 642, y: 381, w: 18, h: 15 },
      actions: [{ type: 'invert', on: false }, { type: 'physics', runSpeed: 270 }] }
  ];
  four.referenceSensorPixels = {
    'reverse-button': { raised: [[0,12,24,3],[3,3,18,9],[6,0,12,3]], pressed: [[0,12,24,3]] },
    'restore-button': { raised: [[0,12,24,3],[3,3,18,9],[6,0,12,3]], pressed: [[0,12,24,3]] }
  };
  four.events = [
    { when: { xLt: 774 }, actions: [start(fourthIds(1))] },
    { when: { entityAt: { id: 'button-rain-1-0', axis: 'y', to: 252, compare: 'gte' } },
      actions: [start(fourthIds(2))] },
    { when: { entityAt: { id: 'button-rain-2-0', axis: 'y', to: 288, compare: 'gte' } },
      actions: [start(fourthIds(3))] },
    { when: { entityAt: { id: 'button-rain-3-0', axis: 'y', to: 288, compare: 'gte' } },
      actions: [start(fourthIds(4)), { type: 'hide', ids: ['reverse-button'] },
        { type: 'show', ids: ['restore-button'] }] },
    { when: { entityAt: { id: 'button-rain-4-0', axis: 'y', to: 360 } }, actions: [] },
    { when: { entityAt: { id: 'button-rain-4-0', axis: 'y', to: 252, compare: 'gte' } },
      actions: [start(fourthIds(5))] },
    { when: { xLt: 222 }, actions: [
      { type: 'move', ids: ['exit-wall'], axis: 'y', to: 360, speed: 180 }] },
    { when: { entityAt: { id: 'button-rain-1-0', axis: 'y', to: 300, compare: 'gte' } }, actions: [] },
    { when: { entityAt: { id: 'button-rain-2-0', axis: 'y', to: 300, compare: 'gte' } }, actions: [] },
    { when: { entityAt: { id: 'button-rain-3-0', axis: 'y', to: 300, compare: 'gte' } }, actions: [] }
  ];
  four.route = [
    left(750), left(690, true), { run: 'right', untilSensor: 'reverse-button' },
    { run: 'right', dir: 'left', untilX: 588 },
    { untilEvent: 7 },
    { run: 'right', dir: 'left', untilX: 390 },
    { untilEvent: 8 },
    { run: 'left', untilX: 534 },
    { untilEvent: 9 },
    { for: 1.2 }, { run: 'left', untilSensor: 'restore-button' }, left(576),
    { untilEvent: 4 }, { for: 0.7 }, left(190), left(36, true), left(-99)
  ];
  var five = base(5, '交替缺口、移位掩护和退开的出口',
    { x: 474, y: 78 }, { id: 'exit', x: 174, y: 360, w: 36, h: 36 });
  five.platforms = [
    { id: 'left-upper-wall', x: 0, y: 0, w: 138, h: 288 },
    { id: 'left-retreat-wall', x: 0, y: 288, w: 138, h: 108 },
    { id: 'left-lower-wall', x: 0, y: 396, w: 138, h: 144 },
    { id: 'right-wall', x: 822, y: 0, w: 138, h: 540 }
  ];
  [36,108,180,252,324,396].forEach(function (y, i) {
    five.platforms.push({ id: 'band-' + i, x: 138, y: y, w: 684, h: 36 });
  });
  five.fallingBodies = [];
  five.events = [];
  function resize(id, to, speed, delay, centered) {
    return { type: 'platformResize', ids: [id], to: to, speed: speed,
      delay: delay || 0, centered: centered !== false };
  }
  function position(id, x, delay) { return { type: 'position', ids: [id], x: x, delay: delay || 0 }; }
  function shift(id, x, speed, delay) {
    return { type: 'move', ids: [id], axis: 'x', to: x, speed: speed, delay: delay || 0 };
  }
  var corridorTriggers = [
    { input: true, yLt: 108 },
    { x: 360, y: 111, yLt: 180 },
    { xLt: 540, y: 183, yLt: 252 },
    { x: 450, y: 255, yLt: 324 },
    { xLt: 714, y: 327, yLt: 396 }
  ];
  corridorTriggers.forEach(function (when, row) {
    var ceiling = 'band-' + row, floorId = 'band-' + (row + 1);
    var y = 36 + row * 72, event = row * 3;
    var tracker = pot('tracking-' + row, 462, y + 36, false);
    tracker.landOnPlatforms = true;
    tracker.trackPlayer = { minX: 138, maxX: 786 };
    tracker.shatter = { life: 0.45, speed: 12, velocityStep: 4 };
    five.fallingBodies.push(tracker);
    var actions = [start([tracker.id], row < 3 ? 1.2 : 1.5)];
    if (row < 3) {
      actions.push(resize(ceiling, 108, 480));
      if (row === 1) actions.push(shift(ceiling, 462, 180, 1.25));
      if (row === 2) actions.push(shift(ceiling, 390, 180, 1.25),
        shift(ceiling, 318, 180, 1.65));
    } else {
      actions.push(resize(ceiling, 0, 480));
      if (row === 3) actions.push(position(ceiling, 318, 1.6),
        resize(ceiling, 108, 360, 1.6, false));
      else actions.push(position(ceiling, 294, 1.45),
        resize(ceiling, 12, 360, 1.45, false), resize(ceiling, 0, 360, 1.65, false),
        position(ceiling, 516, 1.8), resize(ceiling, 144, 480, 1.8, false),
        shift('exit', 102, 180, 2.1), resize('left-retreat-wall', 66, 180, 2.1, false));
    }
    if (row < 4) {
      var holeX = row % 2 ? 786 : 138;
      var side = pot('side-' + row, holeX, y + 36, false);
      side.shatter = { life: 0.45, speed: 12, velocityStep: 4 };
      five.fallingBodies.push(side);
      actions.push(start([side.id], 2));
    }
    five.events.push({ when: when, actions: actions });
    five.events.push({ when: { afterEvent: event,
      entityAt: { id: tracker.id, axis: 'y', to: y - 36, compare: 'gte' } },
      actions: [resize(ceiling, 0, 240, 0.7)] });
    five.events.push({ when: row < 4 ? { afterEvent: event,
      entityAt: { id: 'side-' + row, axis: 'y', to: y + 36 } } :
      { afterEvent: event + 1, elapsed: 1.4 },
      actions: row < 4 ? [position(floorId, row % 2 ? 138 : 174),
        { type: 'platformResize', ids: [floorId], to: 648, speed: 4320 }] : [] });
  });
  five.route = [{ run: 'right', untilX: 486 }, { untilEvent: 2 }, { for: 0.8 },
    left(144), { untilY: { to: 111, falling: true } }, { run: 'right', untilX: 486 },
    { untilEvent: 5 }, { for: 0.8 }, { run: 'right', untilX: 798 },
    { untilY: { to: 183, falling: true } }, left(360), { untilEvent: 8 }, { for: 0.8 },
    left(144), { untilY: { to: 255, falling: true } }, { run: 'right', untilX: 486 },
    left(354), { untilEvent: 11 }, { for: 0.8 }, { run: 'right', untilX: 798 },
    { untilY: { to: 327, falling: true } }, left(576), { untilEvent: 14 }, left(-99)];
  five.reconstructionPending = 'Source fifth success is recorded across two continued captures; a single reset-to-success source replay, exact motion, fragments, door/player pixels, HUD and phones remain pending.';
  five.reference.originalSolutionRecordingComplete = true;
  function append(levels) {
    [one, two, three, four, five].forEach(function (l) { levels[levels.findIndex(function (p) { return p.id === l.id; })] = l; });
  }
  if (typeof module === 'object' && module.exports) module.exports = append;
  else root.appendPartTwoFalling = append;
})(typeof globalThis !== 'undefined' ? globalThis : this);

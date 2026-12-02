/* Green Part II third door, measured from visible source play. */
(function (root) {
  'use strict';
  function base(id, stage, name, spawn, door) {
    return {
      id: id, chapter: 2, doorNo: 3, stage: stage, name: name,
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      doorRequiresGround: true, fullJump: true, routeTimeout: 25,
      referenceSpikeSteps: true,
      referenceColors: { background: '#a2de83', solid: '#408a45' },
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        originalSolutionRecordingComplete: stage >= 2, exactMotionVerified: false
      },
      reconstructionPending: 'Visible source passage and trap behavior are recorded. Trigger thresholds, motion speed, collision windows, animation and input timing remain reconstructed; no exact 1:1 or phone verification is asserted.',
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      spawn: spawn, door: door
    };
  }
  function rect(id, x, y, w, h) { return { id: id, x: x, y: y, w: w, h: h }; }
  function appendPartTwoTunnels(levels) {
    var first = base('2-3-1', 1, '跳登升块后折返，顶棚下降填坑',
      { x: 798, y: 150 }, { x: 750, y: 360, w: 36, h: 36 });
    first.platforms = [
      rect('left-wall', 0, 0, 138, 540),
      rect('ceiling', 138, 0, 822, 72),
      rect('upper-left', 210, 180, 216, 144),
      rect('upper-pit-base', 426, 252, 108, 72),
      rect('upper-right-left', 534, 180, 72, 144),
      rect('falling-ceiling', 606, 180, 108, 144),
      rect('upper-right-right', 714, 180, 246, 144),
      rect('upper-lift', 426, 252, 108, 72),
      rect('lower-left', 138, 396, 468, 144),
      rect('lower-pit-base', 606, 468, 108, 72),
      rect('lower-right', 714, 396, 246, 144),
      rect('right-wall', 822, 324, 138, 72)
    ];
    first.spikes = [
      rect('upper-spikes', 426, 240, 108, 12),
      rect('lower-spikes', 606, 456, 108, 12)
    ];
    first.events = [
      { when: { xLt: 750, yLt: 180 }, actions: [
        { type: 'move', ids: ['upper-lift'], axis: 'y', to: 108, speed: 90 },
        { type: 'move', ids: ['upper-lift'], axis: 'x', to: 1002, speed: 500, delay: 2.1 }
      ] },
      { when: { y: 190, xLt: 210 }, actions: [
        { type: 'move', ids: ['falling-ceiling'], axis: 'y', to: 396, speed: 120 }
      ] },
      { when: { entityAt: { id: 'falling-ceiling', axis: 'y', to: 396 } }, actions: [
        { type: 'hide', ids: ['lower-spikes'] }
      ] }
    ];
    first.route = [
      { run: 'left', dir: 'left', untilX: 579 },
      { run: 'left', jump: true, for: 0.22 },
      { run: 'left', dir: 'left', untilX: 174 },
      { untilY: { to: 345, falling: true } },
      { run: 'right', untilX: 999 }
    ];
    levels.push(first);

    var second = base('2-3-2', 2, '触发退开窄升台，宽台连跳脱身',
      { x: 114, y: 330 }, { x: 822, y: 324, w: 36, h: 36 });
    second.autoJump = true;
    second.risingPassThrough = true;
    second.killAbove = 0;
    second.doorRequiresGround = false;
    second.physics.jumpSpeed = 400;
    second.platforms = [
      rect('ceiling-left', 0, 0, 210, 252),
      rect('ceiling-two', 246, 0, 72, 252),
      rect('ceiling-three', 390, 0, 108, 252),
      rect('ceiling-four-left', 606, 0, 72, 252),
      rect('ceiling-four-lift', 678, 0, 144, 252),
      rect('ceiling-right', 822, 0, 138, 252),
      rect('floor-left', 0, 360, 210, 144),
      rect('lift-one', 210, 360, 36, 144),
      rect('floor-two', 246, 360, 72, 144),
      rect('lift-two', 318, 360, 72, 144),
      rect('floor-three', 390, 360, 108, 144),
      rect('lift-three', 498, 360, 108, 144),
      rect('floor-four', 606, 360, 72, 144),
      rect('lift-four', 678, 360, 144, 144),
      rect('floor-right', 822, 360, 138, 144)
    ];
    second.platforms.forEach(function (p) {
      if (p.id.indexOf('lift-') === 0) p.oneWay = true;
    });
    second.events = [
      { when: { x: 222 }, actions: [
        { type: 'move', ids: ['lift-one'], axis: 'y', to: -144, speed: 108 }
      ] },
      { when: { x: 330 }, actions: [
        { type: 'move', ids: ['lift-two'], axis: 'y', to: -144, speed: 135 }
      ] },
      { when: { x: 510 }, actions: [
        { type: 'move', ids: ['lift-three'], axis: 'y', to: -144, speed: 135 }
      ] },
      { when: { x: 702 }, actions: [
        { type: 'move', ids: ['lift-four'], axis: 'y', to: -144, speed: 180 },
        { type: 'move', ids: ['ceiling-four-lift'], axis: 'y', to: -504, speed: 180 }
      ] }
    ];
    second.route = [
      { run: 'right', untilX: 324 },
      { run: 'left', dir: 'left', untilX: 294 },
      { for: 3.8 },
      { run: 'right', untilX: 300 },
      { run: 'right', jump: true, for: 0.2 },
      { run: 'right', untilX: 532 },
      { run: 'right', jump: true, for: 0.45 },
      { untilGroundId: 'floor-four' }, { for: 0.15 },
      { run: 'right', untilX: 662 },
      { run: 'right', jump: true, for: 0.2 },
      { run: 'right', untilGroundId: 'lift-four' },
      { run: 'right', untilX: 744 },
      { run: 'right', jump: true, for: 0.45 },
      { run: 'right', untilX: 999 }
    ];
    levels.push(second);

    var third = base('2-3-3', 3, '诱发升柱快跳，避背推与末段扩坑',
      { x: 906, y: 258 }, { x: 30, y: 252, w: 36, h: 36 });
    third.platforms = [
      rect('door-floor', 0, 288, 174, 72),
      rect('widening-edge', 210, 288, 36, 72),
      rect('floor-two', 246, 288, 72, 72),
      rect('front-three', 318, 288, 36, 72),
      rect('floor-three', 390, 288, 72, 72),
      rect('rear-pusher', 462, 288, 36, 72),
      rect('front-two', 498, 288, 36, 72),
      rect('floor-four', 570, 288, 108, 72),
      rect('front-one', 678, 288, 36, 72),
      rect('spawn-floor', 750, 288, 210, 72)
    ];
    third.events = [750, 570, 390].map(function (edge, i) {
      var id = ['front-one', 'front-two', 'front-three'][i];
      return { when: { xLt: edge, yLt: 300 }, actions: [
        { type: 'move', ids: [id], axis: 'y', to: 216, speed: 450 },
        { type: 'move', ids: [id], axis: 'y', to: 288, speed: 450, delay: 0.48 }
      ] };
    });
    third.events.push(
      { when: { afterEvent: 2, elapsed: 0.7 }, actions: [
        { type: 'move', ids: ['rear-pusher'], axis: 'y', to: 216, speed: 450 },
        { type: 'move', ids: ['rear-pusher'], axis: 'x', to: 390, speed: 330, delay: 0.32 },
        { type: 'move', ids: ['rear-pusher'], axis: 'y', to: 288, speed: 450, delay: 0.95 }
      ] },
      { when: { xLt: 210, yLt: 300 }, actions: [
        { type: 'move', ids: ['widening-edge'], axis: 'x', to: 246, speed: 450, delay: 0.32 }
      ] }
    );
    third.route = [];
    [750, 570, 390, 210].forEach(function (edge, i) {
      third.route.push(
        { run: 'left', dir: 'left', untilX: edge + 6 },
        { run: 'left', jump: true, dir: 'left', untilX: edge - 9 },
        { run: 'right', untilX: edge + 27 }
      );
      third.route.push(i === 3 ? { for: 0.5 } :
        { untilEntity: { id: ['front-one', 'front-two', 'front-three'][i], axis: 'y', to: 288 } });
      third.route.push(
        { run: 'left', dir: 'left', untilX: (i === 3 ? 246 : edge) + 6 },
        { run: 'left', jump: true, dir: 'left', untilX: edge - 100 }
      );
    });
    third.route.push({ run: 'left', dir: 'left', untilX: -30 });
    levels.push(third);

    var fourth = base('2-3-4', 4, '五井连跳，提前松键落入窄刺门槽',
      { x: 78, y: 114 }, { x: 858, y: 288, w: 36, h: 36 });
    // Source shows a noticeable coast after releasing right at the shaft.
    // This is a local fit, not a measurement of the source physics constants.
    fourth.physics.friction = 1300;
    fourth.physics.airFriction = 1300;
    fourth.platforms = [
      rect('ceiling', 0, 0, 960, 72),
      rect('left-wall', 0, 72, 30, 360),
      rect('right-wall', 930, 72, 30, 360),
      rect('bottom-floor', 0, 432, 960, 108),
      rect('floor-one', 30, 144, 144, 288),
      rect('floor-two', 210, 144, 108, 288),
      rect('floor-three', 354, 144, 108, 288),
      rect('floor-four', 498, 144, 108, 288),
      rect('floor-five', 642, 144, 108, 288),
      rect('floor-six', 786, 144, 72, 288),
      rect('shaft-right-wall', 894, 144, 36, 288),
      rect('door-base', 858, 324, 36, 108)
    ];
    fourth.spikes = [174, 318, 462, 606, 750].map(function (x, i) {
      return rect('well-spike-' + i, x, 420, 36, 12);
    });
    fourth.spikes.push(
      Object.assign(rect('shaft-left-spikes', 858, 144, 12, 36), { dir: 'right' }),
      Object.assign(rect('shaft-right-spikes', 882, 144, 12, 36), { dir: 'left' })
    );
    // Rectangular bands transcribed from the visible source PNG.
    // Collision still uses the shared inset rectangles; exact contact is pending.
    fourth.referenceSpikePixels = {};
    fourth.spikes.slice(0, 5).forEach(function (s) {
      fourth.referenceSpikePixels[s.id] = [[9, 0, 18, 9], [6, 9, 24, 3]];
    });
    var sideBands = [[0, 3], [3, 6], [6, 12], [9, 6], [12, 3],
      [15, 12], [18, 12], [21, 3], [24, 6], [27, 12], [30, 6], [33, 3]];
    fourth.referenceSpikePixels['shaft-left-spikes'] = sideBands.map(function (b) {
      return [0, b[0], b[1], 3];
    });
    fourth.referenceSpikePixels['shaft-right-spikes'] = sideBands.map(function (b) {
      return [12 - b[1], b[0], b[1], 3];
    });
    fourth.route = [];
    [174, 318, 462, 606, 750].forEach(function (edge) {
      fourth.route.push(
        { run: 'right', untilX: edge - 18 },
        { run: 'right', jump: true, untilX: edge + 48 }
      );
    });
    fourth.route.push(
      { run: 'right', untilX: 840 },
      { run: 'right', jump: true, untilX: 855 },
      { for: 2 }
    );
    levels.push(fourth);

    var fifth = base('2-3-5', 5, '升台先避中洞再穿刺，跳入凹室躲升球',
      { x: 114, y: 402 }, { x: 858, y: 396, w: 36, h: 36 });
    fifth.routeTimeout = 45;
    fifth.physics.friction = 1300;
    fifth.physics.airFriction = 1300;
    fifth.platforms = [
      rect('left-wall', 0, 0, 282, 396),
      rect('left-floor', 0, 432, 282, 108),
      rect('lift-left', 282, 432, 36, 108),
      rect('lift-center', 318, 432, 36, 108),
      rect('lift-right', 354, 432, 36, 108),
      rect('central-wall', 390, 72, 144, 468),
      rect('descending-lift', 534, 72, 108, 108),
      rect('recess-top', 642, 0, 36, 144),
      rect('recess-panel', 642, 144, 36, 72),
      rect('recess-base', 642, 216, 36, 180),
      rect('right-wall', 678, 0, 282, 396),
      rect('exit-wall', 930, 396, 30, 36),
      rect('right-floor', 642, 432, 318, 108)
    ];
    fifth.spikes = [
      Object.assign(rect('lift-left-spikes', 282, 144, 12, 36), { dir: 'right', hidden: true }),
      Object.assign(rect('lift-right-spikes', 378, 144, 12, 36), { dir: 'left', hidden: true })
    ];
    fifth.referenceSpikePixels = {
      'lift-left-spikes': sideBands.map(function (b) { return [0, b[0], b[1], 3]; }),
      'lift-right-spikes': sideBands.map(function (b) { return [12 - b[1], b[0], b[1], 3]; })
    };
    fifth.saws = [{ id: 'rising-ball', x: 588, y: 306, r: 54, round: true,
      collisionScale: 1, alive: false }];
    // Cut a gap in the lift instead of moving its surface sideways. Moving
    // that surface would incorrectly carry a centered player onto the edge.
    fifth.pits = [{ id: 'lift-gap', x: 318, y: 0, w: 0, open: false, bottom: 540 }];
    fifth.events = [
      { when: { x: 330, y: 350 }, actions: [
        { type: 'move', ids: ['lift-left', 'lift-center', 'lift-right'], axis: 'y', to: 72, speed: 30 }
      ] },
      { when: { entityAt: { id: 'lift-left', axis: 'y', to: 366, compare: 'lte' } }, actions: [
        { type: 'pitMorph', ids: ['lift-gap'], right: 354, speed: 120, bottom: 540, depthSpeed: 10000 }
      ] },
      { when: { entityAt: { id: 'lift-left', axis: 'y', to: 336, compare: 'lte' } }, actions: [
        { type: 'pitMorph', ids: ['lift-gap'], right: 318, speed: 120, bottom: 540 }
      ] },
      { when: { entityAt: { id: 'lift-left', axis: 'y', to: 198, compare: 'lte' } }, actions: [
        { type: 'spikeUp', ids: ['lift-left-spikes', 'lift-right-spikes'] }
      ] },
      { when: { entityAt: { id: 'lift-left', axis: 'y', to: 144, compare: 'lte' } }, actions: [
        { type: 'spikeDown', ids: ['lift-left-spikes', 'lift-right-spikes'] }
      ] },
      { when: { x: 546, yLt: 90 }, actions: [
        { type: 'move', ids: ['descending-lift'], axis: 'y', to: 540, speed: 30 }
      ] },
      { when: { entityAt: { id: 'descending-lift', axis: 'y', to: 216, compare: 'gte' } }, actions: [
        { type: 'hide', ids: ['recess-panel'] }
      ] },
      { when: { entityAt: { id: 'descending-lift', axis: 'y', to: 240, compare: 'gte' } }, actions: [
        { type: 'show', ids: ['rising-ball'] },
        { type: 'move', ids: ['rising-ball'], axis: 'y', to: -108, speed: 180 }
      ] },
      { when: { entityAt: { id: 'rising-ball', axis: 'y', to: -60, compare: 'lte' }, xLt: 642, y: 144 }, actions: [
        { type: 'show', ids: ['recess-panel'] }
      ] }
    ];
    fifth.route = [
      { run: 'right', untilX: 378 },
      { untilEntity: { id: 'lift-left', axis: 'y', to: 270, compare: 'lte' } },
      { run: 'left', dir: 'left', untilX: 330 },
      { untilEntity: { id: 'lift-left', axis: 'y', to: 72 } },
      { run: 'right', untilX: 582 },
      { untilY: { to: 144 } },
      { run: 'right', untilY: { to: 213 } },
      { run: 'right', jump: true, untilX: 651 },
      { untilGroundId: 'recess-base' },
      { untilEntity: { id: 'rising-ball', axis: 'y', to: -108, compare: 'lte' } },
      { run: 'left', dir: 'left', untilX: 618 },
      { untilY: { to: 240, falling: true } },
      { run: 'right', untilX: 999 }
    ];
    levels.push(fifth);
  }
  if (typeof module === 'object' && module.exports) module.exports = appendPartTwoTunnels;
  else root.appendPartTwoTunnels = appendPartTwoTunnels;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Part II fourth door: visible source passage; motion and contacts reconstructed. */
(function (root) {
  'use strict';
  function base(stage, name, spawn, door) {
    return { id: '2-4-' + stage, chapter: 2, doorNo: 4, stage: stage, name: name,
      theme: 'poki-reference', inferred: true, retryOnInput: true, doorRequiresGround: true,
      fullJump: true, routeTimeout: 15,
      referenceColors: { background: '#b0d663', solid: '#3a6955' },
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed', mechanicVerified: true,
        originalSolutionVerified: true, originalSolutionRecordingComplete: true, exactMotionVerified: false },
      reconstructionPending: 'Source passage is recorded. Angular timing, slope contacts, crush windows, HUD and phone play remain unverified for exact 1:1.',
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 400,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000, airFriction: 5000 },
      spawn: spawn, door: door };
  }
  function rect(id, x, y, w, h) { return { id: id, x: x, y: y, w: w, h: h }; }
  function appendPartTwoRotations(levels) {
    var first = base(1, '左墙旋转扫房，及早折返进左门',
      { x: 186, y: 330 }, { id: 'door', x: 750, y: 324, w: 36, h: 36, locked: true });
    first.platforms = [rect('floor', 0, 360, 822, 72), rect('right-wall', 822, 0, 138, 540)];
    // PNG line fits: centre (12, 197.25), half-width 125.98 at 3px sampling.
    // Height extends beyond the viewport and cannot be measured from this room.
    first.rotors = [{ id: 'sweeping-wall', x: 12, y: 198, w: 252, h: 2400, hazardous: true }];
    first.referenceDecoyDoors = [{ x: 750, y: 324, w: 36, h: 36 }];
    first.events = [
      { when: { x: 300 }, actions: [
        { type: 'move', ids: ['sweeping-wall'], axis: 'angle', to: 120, speed: 25 }
      ] },
      { when: { entityAt: { id: 'sweeping-wall', axis: 'angle', to: 44, compare: 'gte' } }, actions: [
        { type: 'position', ids: ['door'], x: 30 }, { type: 'doorUnlock' }
      ] }
    ];
    first.route = [{ run: 'right', untilX: 360 },
      { run: 'left', dir: 'left', untilX: -999 }];
    levels.push(first);

    var second = base(2, '三板相向旋转，末板反转前跳上门台',
      { x: 42, y: 330 }, { x: 894, y: 324, w: 36, h: 36 });
    second.platforms = [rect('start-floor', 0, 360, 102, 36), rect('door-floor', 858, 360, 102, 36)];
    second.rotors = [228, 480, 732].map(function (x, i) {
      return { id: 'board-' + (i + 1), x: x, y: 378, w: 252, h: 36 };
    });
    second.events = [
      { when: { x: 114 }, actions: [{ type: 'move', ids: ['board-1'], axis: 'angle', to: -180, speed: 10 }] },
      { when: { x: 366 }, actions: [{ type: 'move', ids: ['board-2'], axis: 'angle', to: 180, speed: 10 }] },
      { when: { x: 624 }, actions: [{ type: 'move', ids: ['board-3'], axis: 'angle', to: -10, speed: 10 }] },
      { when: { x: 750 }, actions: [{ type: 'move', ids: ['board-3'], axis: 'angle', to: 180, speed: 60 }] }
    ];
    second.route = [
      { run: 'right', untilX: 90 }, { run: 'right', jump: true, for: 0.4 },
      { run: 'right', untilX: 555 }, { run: 'right', jump: true, for: 0.45 },
      { run: 'right', untilX: 804 }, { run: 'right', jump: true, for: 0.45 },
      { run: 'right', untilX: 999 }
    ];
    levels.push(second);

    var third = base(3, '抬升桥撤走，旋转方块上等门台伸桥',
      { x: 78, y: 258 }, { x: 858, y: 252, w: 36, h: 36 });
    third.routeTimeout = 40;
    third.platforms = [rect('start-floor', 0, 288, 102, 252),
      rect('door-floor', 858, 288, 102, 252), rect('exit-extension', 858, 288, 0, 18)];
    third.rotors = [
      { id: 'rising-bridge', x: 228, y: 297, w: 252, h: 18, pivot: { x: 84, y: 297 } },
      { id: 'square', x: 480, y: 306, w: 252, h: 252 }
    ];
    third.events = [
      { when: { x: 96 }, actions: [{ type: 'move', ids: ['rising-bridge'], axis: 'angle', to: -30, speed: 20 }] },
      { when: { entityAt: { id: 'rising-bridge', axis: 'angle', to: -30 } }, actions: [] },
      { when: { afterEvent: 1, elapsed: 1.5 }, actions: [
        { type: 'move', ids: ['rising-bridge'], axis: 'x', to: -260, speed: 180 }
      ] },
      { when: { x: 480 }, actions: [{ type: 'move', ids: ['square'], axis: 'angle', to: -60, speed: 20 }] },
      { when: { entityAt: { id: 'square', axis: 'angle', to: -60 } }, actions: [
        { type: 'move', ids: ['square'], axis: 'angle', to: -100000, speed: 60 }
      ] },
      { when: { afterEvent: 4, elapsed: 1 }, actions: [
        { type: 'move', ids: ['exit-extension'], axis: 'x', to: 678, speed: 12 },
        { type: 'move', ids: ['exit-extension'], axis: 'w', to: 180, speed: 12, parallel: true }
      ] }
    ];
    third.route = [
      { run: 'right', untilX: 285 }, { run: 'right', jump: true, for: 0.25 },
      { run: 'right', untilX: 480 },
      { holdX: 480, hop: true, untilEntity: { id: 'exit-extension', axis: 'x', to: 678, compare: 'lte' } },
      { run: 'right', hop: true, untilX: 696 }, { run: 'right', untilX: 999 }
    ];
    third.reconstructionPending = 'Full visible source passage and successor recorded. Initial geometry is measured; hinge, angular speed transition, bridge retreat/extension timing, collision, HUD and phone need exact comparison.';
    levels.push(third);

    var fourth = base(4, '竖柱退开下移，触发下板后跳回等翻转',
      { x: 798, y: 150 }, { x: 498, y: 360, w: 36, h: 36 });
    fourth.routeTimeout = 30;
    fourth.platforms = [
      rect('left-wall', 0, 0, 30, 540), rect('right-wall', 930, 0, 30, 540),
      rect('upper-left-fixed', 282, 180, 183, 36), rect('upper-right-fixed', 606, 180, 72, 36),
      rect('middle-top', 498, 180, 180, 180), rect('middle-door-right', 534, 360, 144, 36),
      rect('middle-bottom', 498, 396, 180, 36), rect('lower-fixed', 30, 396, 183, 36),
      rect('lower-link', 465, 396, 33, 36), rect('retreating-pillar', 570, -72, 36, 252),
      { id: 'left-switch', x: 39, y: 168, w: 18, h: 9, oneWay: true },
      { id: 'left-switch-base', x: 36, y: 177, w: 24, h: 3, oneWay: true },
      { id: 'right-switch', x: 903, y: 168, w: 18, h: 9, oneWay: true },
      { id: 'right-switch-base', x: 900, y: 177, w: 24, h: 3, oneWay: true },
      { id: 'lower-switch', x: 183, y: 384, w: 18, h: 9, oneWay: true },
      { id: 'lower-switch-cap', x: 186, y: 381, w: 12, h: 3, oneWay: true },
      { id: 'lower-switch-base', x: 180, y: 393, w: 24, h: 3, oneWay: true }
    ];
    fourth.rotors = [
      { id: 'upper-left-board', x: 156, y: 198, w: 252, h: 36, carryMaxSlope: 60 },
      { id: 'upper-right-board', x: 804, y: 198, w: 252, h: 36, carryMaxSlope: 60 },
      { id: 'lower-board', x: 339, y: 414, w: 252, h: 36, carryMaxSlope: 60 }
    ];
    fourth.events = [
      { when: { xLt: 616, yLt: 180 }, actions: [
        { type: 'move', ids: ['retreating-pillar'], axis: 'x', to: 462, speed: 120 }
      ] },
      { when: { entityAt: { id: 'retreating-pillar', axis: 'x', to: 462 } }, actions: [
        { type: 'move', ids: ['retreating-pillar'], axis: 'y', to: 180, speed: 400 }
      ] },
      { when: { xLt: 60, yLt: 180 }, actions: [
        { type: 'hide', ids: ['left-switch', 'left-switch-base'] },
        { type: 'move', ids: ['upper-left-board'], axis: 'angle', to: -180, speed: 400 }
      ] },
      { when: { x: 900, yLt: 180 }, actions: [
        { type: 'hide', ids: ['right-switch', 'right-switch-base'] },
        { type: 'move', ids: ['upper-right-board'], axis: 'angle', to: 180, speed: 400 }
      ] },
      { when: { afterEvent: 2, x: 180, xLt: 213, y: 300 }, actions: [
        { type: 'position', ids: ['lower-switch'], x: 39 },
        { type: 'position', ids: ['lower-switch-cap'], x: 42 },
        { type: 'position', ids: ['lower-switch-base'], x: 36 },
        { type: 'move', ids: ['retreating-pillar'], axis: 'y', to: 432, speed: 400 }
      ] },
      { when: { afterEvent: 4, x: 276, y: 300 }, actions: [
        { type: 'move', ids: ['lower-board'], axis: 'angle', to: -180, speed: 400 }
      ] }
    ];
    fourth.route = [
      { run: 'left', untilY: { to: 348 } }, { for: 0.25 },
      { run: 'right', untilX: 174 }, { for: 1.5 },
      { run: 'right', untilX: 255 }, { run: 'right', jump: true, untilX: 270 },
      { run: 'left', dir: 'left', untilX: 204 },
      { for: 1.5 }, { run: 'right', untilX: 438 },
      { run: 'right', jump: true, for: 0.44 }, { run: 'right', untilX: 999 }
    ];
    fourth.reconstructionPending = 'Source passage and stable fifth room are recorded. Three boards rotate, while the pillar translates left then down. Exact trigger windows, angular/translation rates, bump shape, collision, HUD and phone play remain unverified.';
    levels.push(fourth);

    var fifth = base(5, '移动长板绕行，齿轮移位反追与放大消失',
      { x: 78, y: 375 }, { x: 30, y: 144, w: 36, h: 36 });
    fifth.routeTimeout = 40;
    fifth.referenceSawTeeth = 18;
    fifth.platforms = [rect('door-base', 30, 180, 36, 36)];
    fifth.rotors = [{ id: 'travelling-plank', x: 84, y: 414, w: 252, h: 18, slopeDrift: 40 }];
    fifth.saws = [[228, 198], [480, 198], [732, 198], [480, 342], [264, 450], [696, 450]]
      .map(function (q, i) {
        return { id: ['upper-left', 'upper-middle', 'upper-right', 'lower-middle',
          'lower-left', 'lower-right'][i], x: q[0], y: q[1], r: 18, collisionScale: 0.9 };
      });
    // Rates and thresholds remain candidates from visible source frames.
    // Translation and angle use separate movers so neither erases the other.
    fifth.events = [
      { when: { input: true }, actions: [
        { type: 'move', ids: ['travelling-plank'], axis: 'x', to: 876, speed: 180 },
        { type: 'move', ids: ['travelling-plank'], axis: 'angle', to: 30, speed: 30, parallel: true }
      ] },
      { when: { entityAt: { id: 'travelling-plank', axis: 'x', to: 876 } }, actions: [
        { type: 'move', ids: ['travelling-plank'], axis: 'y', to: 198, speed: 120 },
        { type: 'move', ids: ['travelling-plank'], axis: 'angle', to: -33, speed: 60, parallel: true }
      ] },
      { when: { afterEvent: 1, entityAt: { id: 'travelling-plank', axis: 'y', to: 198 } }, actions: [] },
      { when: { afterEvent: 2, elapsed: 1.2 }, actions: [
        { type: 'move', ids: ['travelling-plank'], axis: 'x', to: 228, speed: 60 },
        { type: 'move', ids: ['travelling-plank'], axis: 'angle', to: -1.5, speed: 30, parallel: true }
      ] },
      { when: { afterEvent: 3, entityAt: { id: 'travelling-plank', axis: 'x', to: 690, compare: 'lte' } }, actions: [
        { type: 'move', ids: ['upper-middle'], axis: 'x', to: 552, speed: 72 }
      ] },
      { when: { afterEvent: 4, xLt: 450 }, actions: [
        { type: 'move', ids: ['upper-middle'], axis: 'x', to: 264, speed: 96 }
      ] },
      { when: { afterEvent: 4, xLt: 516 }, actions: [
        { type: 'sawResize', ids: ['upper-left'], to: 75, speed: 30 }
      ] },
      { when: { afterEvent: 6, entityAt: { id: 'upper-left', axis: 'r', to: 75 } }, actions: [
        { type: 'sawResize', ids: ['upper-left'], to: 0, speed: 300 }
      ] },
      { when: { afterEvent: 7, entityAt: { id: 'upper-left', axis: 'r', to: 0 } }, actions: [
        { type: 'hide', ids: ['upper-left'] }
      ] }
    ];
    fifth.route = [
      { run: 'right', untilX: 120 },
      { untilX: 651 }, { run: 'right', jump: true, untilX: 738 },
      { followRotor: 'travelling-plank', untilEntity: { id: 'travelling-plank', axis: 'y', to: 198 } },
      { followRotor: 'travelling-plank', untilEvent: 3 },
      { followRotor: 'travelling-plank', untilRelative: { id: 'upper-right', to: 39, compare: 'lte' } },
      { run: 'left', jump: true, dir: 'left', untilX: 687 },
      { untilEntity: { id: 'travelling-plank', axis: 'x', to: 702, compare: 'lte' } },
      { followRotor: 'travelling-plank', untilRotorCentered: 'travelling-plank' },
      { untilRelative: { id: 'upper-middle', to: 39, compare: 'lte' } },
      { run: 'left', jump: true, untilRelative: { id: 'upper-middle', to: -45, compare: 'lte' } },
      { untilEntity: { id: 'travelling-plank', axis: 'x', to: 522, compare: 'lte' } },
      { followRotor: 'travelling-plank', untilRotorCentered: 'travelling-plank' },
      { untilRelative: { id: 'upper-middle', returning: true, to: -48 } },
      { run: 'right', jump: true, untilRelative: { id: 'upper-middle', to: 39 } },
      { untilEntity: { id: 'travelling-plank', axis: 'x', to: 228 } },
      { run: 'left', dir: 'left', untilX: 303 },
      { run: 'left', jump: true, dir: 'left', untilX: 219 },
      { untilGround: true },
      { run: 'left', dir: 'left', untilX: 114 },
      { run: 'left', jump: true, dir: 'left', untilX: 48 }, { for: 1 }
    ];
    fifth.reconstructionPending = 'Source passage is recorded in three continuous segments. Plank translation/rotation and moving, growing gears are reconstructed; exact motion, trigger windows, collision, gear outline, HUD and phone play remain unverified.';
    levels.push(fifth);
  }
  if (typeof module === 'object' && module.exports) module.exports = appendPartTwoRotations;
  else root.appendPartTwoRotations = appendPartTwoRotations;
})(typeof globalThis !== 'undefined' ? globalThis : this);

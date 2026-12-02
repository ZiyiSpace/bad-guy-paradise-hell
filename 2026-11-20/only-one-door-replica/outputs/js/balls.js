/* Balls: current Poki geometry and observed routes. Motion/colliders are inferred. */
(function (root) {
  'use strict';
  function bounce(min, max, initial, period, rising) {
    var q = Math.sqrt((initial - min) / (max - min));
    return { axis: 'y', curve: 'bounce', min: min, max: max, period: period,
      phase: (1 + (rising ? -q : q)) / 2, auto: true };
  }
  function circle(id, x, y, min, max, period, rising, extra) {
    return Object.assign({ id: id, x: x, y: y, r: 36, round: true,
      collisionScale: 1, bounce: bounce(min, max, y, period, rising) }, extra || {});
  }
  function room(ceiling, floor) {
    return [
      { id: 'left-wall', x: 0, y: 0, w: 30, h: 540 },
      { id: 'right-wall', x: 930, y: 0, w: 30, h: 540 },
      { id: 'ceiling', x: 30, y: 0, w: 900, h: ceiling },
      { id: 'floor', x: 30, y: floor, w: 900, h: 540 - floor }
    ];
  }
  function appendBalls(levels) {
    function circleVideoReference(stage) {
      return { url: 'https://poki.com/zh/g/level-devil',
        sourceVideo: 'https://www.bilibili.com/video/BV1wuMQ6qEec/',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-29',
        geometry: 'screen-measured', timing: 'video-pixel-fitted',
        samples: ['circle-phase-r26', 'circle-phase-holdout-r26'], stage: stage,
        mechanicVerified: false, originalSolutionVerified: false,
        exactMotionVerified: false, startupClockVerified: false };
    }
    function add(stage, name, data) {
      levels.push(Object.assign({
        id: '2-1-' + stage, chapter: 2, doorNo: 1, stage: stage, name: name,
        theme: 'poki-reference', inferred: true, retryOnInput: true,
        moversStartOnInput: true,
        referenceColors: { background: '#97e5d7', solid: '#729c22' },
        referenceSpikeSteps: true,
        reference: { url: 'https://poki.com/zh/g/level-devil',
          build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
          geometry: 'screen-measured', timing: 'reconstructed',
          mechanicVerified: true, originalSolutionVerified: true,
          exactMotionVerified: false },
        physics: { playerW: 12, playerH: 30, runSpeed: 400, jumpSpeed: 565,
          gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 5000,
          airFriction: 5000 },
        fullJump: true, routeTimeout: 40
      }, data));
    }
    add(1, '踏钮薄梁、追随圆与返程移门', {
      fullJump: false,
      reconstructionPending: 'Follower uses provisional slower horizontal tracking to keep this draft playable; source tracks the player more closely. Vertical/contact dynamics and complete original input route remain unresolved.',
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'unresolved', mechanicVerified: false,
        originalSolutionVerified: true, exactMotionVerified: false },
      spawn: { x: 798, y: 366 }, doorRequiresGround: true,
      door: { id: 'door', x: 102, y: 360, w: 36, h: 36, hidden: true,
        motion: { axis: 'x', from: 102, to: 282, speed: 72, pingpong: true } },
      platforms: room(72, 396).concat([
        { id: 'beam', x: 66, y: 234, w: 828, h: 72 }
      ]),
      saws: [circle('follower', 156, 198, 108, 198, 1.1, true,
        { bounceSurface: 'beam', follow: { sensor: 'left-button', speed: 320 } })],
      sensors: [
        { id: 'left-button', x: 144, y: 381, w: 24, h: 15, actions: [
          { type: 'platformResize', ids: ['beam'], axis: 'h', to: 0, speed: 48, centered: true }
        ] },
        { id: 'right-button', x: 804, y: 381, w: 24, h: 15, hidden: true,
          enabled: false, actions: [
            { type: 'doorShow' },
            { type: 'doorMove', to: 282, speed: 72, pingpong: true }
          ] }
      ],
      events: [
        { when: { sensor: 'left-button' }, actions: [
          { type: 'show', ids: ['right-button'] }
        ] },
        { when: { x: 786, sensor: 'left-button' }, actions: [
          { type: 'doorShow' }, { type: 'doorMove', to: 282, speed: 72, pingpong: true }
        ] }
      ],
      route: [{ run: 'left', untilX: 144, dir: 'left' },
        { run: 'right', hop: true, untilX: 804 },
        { run: 'left', hop: true, untilX: 330, dir: 'left' },
        { followDoor: true, untilX: -999, dir: 'left' }]
    });
    add(2, '顶部固定半径巨圆的抬升窗口', {
      spawn: { x: 78, y: 366 }, doorRequiresGround: true,
      door: { x: 858, y: 360, w: 36, h: 36 }, platforms: room(0, 396),
      saws: [{ id: 'giant', x: 480, y: -234, r: 450, round: true,
        collisionScale: 1, alive: false,
        bounce: Object.assign(bounce(-234, -54, -234, 0.93, false), { auto: false }) }],
      events: [{ when: { x: 282 }, actions: [
        { type: 'show', ids: ['giant'] }, { type: 'bounceStart', ids: ['giant'] }
      ] }],
      route: [{ run: 'right', untilX: 306 },
        { run: 'left', untilX: 184, dir: 'left' },
        { untilEntity: { id: 'giant', axis: 'y', compare: 'gte', to: -60 } },
        { untilEntity: { id: 'giant', axis: 'y', compare: 'lte', to: -225 } },
        { untilEntity: { id: 'giant', axis: 'y', compare: 'gte', to: -213 } },
        { run: 'right', untilX: 999 }]
    });
    add(3, '七圆交错弹跳与末段新坑', {
      reference: circleVideoReference(3),
      reconstructionPending: 'Video circle silhouettes support a 3.04s parabolic cycle and entry parity. Source input clock, actor physics, contacts and pit trigger are still unverified.',
      spawn: { x: 114, y: 402 }, doorRequiresGround: true,
      door: { x: 822, y: 396, w: 36, h: 36 }, platforms: room(36, 432),
      saws: [264, 336, 408, 480, 552, 624, 696].map(function (x, i) {
        return circle('ball-' + i, x, i % 2 ? 90 : 378, 90, 396, 3.04, !(i % 2));
      }),
      pits: [{ id: 'last-gap', x: 642, y: 432, w: 0, open: false }],
      events: [{ when: { x: 615 }, actions: [
        { type: 'pitMorph', ids: ['last-gap'], right: 678, speed: 600 }
      ] }],
      route: [{ run: 'right', untilX: 120 },
        { untilEntity: { id: 'ball-0', axis: 'y', compare: 'gte', to: 390 } },
        { run: 'right', untilX: 250 },
        { untilEntity: { id: 'ball-1', axis: 'y', compare: 'gte', to: 360 } },
        { untilEntity: { id: 'ball-1', axis: 'y', compare: 'lte', to: 264 } },
        { run: 'right', untilX: 450 },
        { untilEntity: { id: 'ball-4', axis: 'y', compare: 'gte', to: 360 } },
        { untilEntity: { id: 'ball-4', axis: 'y', compare: 'lte', to: 264 } },
        { run: 'right', untilX: 530 },
        { untilEntity: { id: 'ball-5', axis: 'y', compare: 'gte', to: 360 } },
        { untilEntity: { id: 'ball-5', axis: 'y', compare: 'lte', to: 264 } },
        { run: 'right', untilX: 606 }, { run: 'right', jump: true, for: 0.12 },
        { run: 'right', untilX: 999 }]
    });
    add(4, '移动弹跳圆、三小刺与空中返程门', {
      spawn: { x: 42, y: 366 },
      door: { id: 'door', x: 714, y: 360, w: 36, h: 36,
        bounce: Object.assign(bounce(150, 360, 360, 1.07, true), { auto: false }) },
      platforms: room(0, 396).concat([
        { id: 'left-overhang', x: 0, y: 0, w: 66, h: 360 }
      ]),
      saws: [156, 492, 852].map(function (x, i) {
        return circle('roamer-' + i, x, 186, 162, 360, 1.02, true,
          { motion: { axis: 'x', from: 102, to: 894, speed: 167, pingpong: true, auto: true } });
      }),
      spikes: [150, 438, 726].map(function (x, i) {
        return { id: 'tiny-spike-' + i, x: x, y: 384, w: 12, h: 12 };
      }),
      events: [{ when: { x: 492 }, actions: [
        { type: 'move', ids: ['door'], from: 468, to: 894, speed: 167, pingpong: true },
        { type: 'bounceStart', ids: ['door'] }
      ] }],
      route: [{ run: 'right', untilX: 108 },
        { run: 'right', jump: true, for: 0.2 }, { run: 'right', untilX: 390 },
        { run: 'right', jump: true, for: 0.2 }, { run: 'right', untilX: 582 },
        { untilEntity: { id: 'roamer-2', axis: 'y', compare: 'gte', to: 330 } },
        { untilEntity: { id: 'roamer-2', axis: 'y', compare: 'lte', to: 240 } },
        { run: 'right', untilX: 678 }, { run: 'right', jump: true, for: 0.2 },
        { run: 'right', untilX: 882 },
        { untilEntity: { id: 'roamer-1', axis: 'y', compare: 'gte', to: 330 } },
        { untilEntity: { id: 'roamer-1', axis: 'y', compare: 'lte', to: 240 } },
        { run: 'left', untilX: 792, dir: 'left' },
        { run: 'left', jump: true, untilX: -999, dir: 'left' }]
    });
    add(5, '五个弹跳圆上升起跳到右台', {
      reference: circleVideoReference(5),
      reconstructionPending: 'Video circle silhouettes support a 3.092s parabolic cycle and floor contact at center y432. Source input clock, actor physics, support contact and rising jump remain unverified.',
      spawn: { x: 114, y: 150 }, doorRequiresGround: true,
      door: { x: 786, y: 144, w: 36, h: 36 },
      platforms: [
        { id: 'left-ledge', x: 0, y: 180, w: 246, h: 36 },
        { id: 'right-ledge', x: 714, y: 180, w: 246, h: 36 },
        { id: 'bottom', x: 0, y: 468, w: 960, h: 72 }
      ],
      spikes: [{ id: 'bottom-spikes', x: 0, y: 456, w: 960, h: 12 }],
      saws: [309, 399, 489, 579, 669].map(function (x, i) {
        return circle('support-' + i, x, i % 2 ? 108 : 432, 108, 432, 3.092, !(i % 2),
          { support: true, supportWidth: 1.6, supportRisingJump: true });
      }),
      route: [{ run: 'right', untilX: 210 },
        { run: 'right', jump: true, untilX: 303 },
        { holdX: 303, untilGroundId: 'support-0' }]
        .concat([0, 1, 2, 3, 4].flatMap(function (i) {
          return [{ holdX: 303 + i * 90, untilRisingSupport: { id: 'support-' + i, top: 180 } },
            { run: 'right', jump: true, untilX: i === 4 ? 738 : 393 + i * 90 },
            i === 4 ? { untilGroundId: 'right-ledge' } :
              { holdX: 393 + i * 90, untilGroundId: 'support-' + (i + 1) }];
        })).concat([{ run: 'right', untilX: 999 }])
    });
  }
  if (typeof module === 'object' && module.exports) module.exports = appendBalls;
  else root.appendPokiBalls = appendBalls;
})(typeof globalThis !== 'undefined' ? globalThis : this);

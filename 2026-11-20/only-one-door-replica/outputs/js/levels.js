/*
 * 关卡数据（纯数据，不含引擎逻辑）
 * 坐标系：960×540，y 向下。地面顶面默认 y=450。
 * 新增关卡只需往 LEVELS 里追加对象，不需要改引擎。
 */
(function (root) {
  'use strict';

  var GY = 450;
  var DOOR_W = 46;
  var DOOR_H = 66;

  function floor(x, w, y, extra) {
    y = y === undefined ? GY : y;
    var p = { x: x, y: y, w: w, h: 540 - y, kind: 'floor' };
    if (extra) for (var k in extra) p[k] = extra[k];
    return p;
  }
  function thin(x, y, w, extra) {
    var p = { x: x, y: y, w: w, h: 16, kind: 'ledge' };
    if (extra) for (var k in extra) p[k] = extra[k];
    return p;
  }
  function crumble(x, w, y, extra) {
    var p = floor(x, w, y);
    p.crumble = true;
    p.kind = 'crumble';
    if (extra) for (var k in extra) p[k] = extra[k];
    return p;
  }
  function door(x, topY, extra) {
    var d = { x: x, y: topY - DOOR_H, w: DOOR_W, h: DOOR_H };
    if (extra) for (var k in extra) d[k] = extra[k];
    return d;
  }
  function spawn(x, topY) {
    return { x: x, y: topY - 34 };
  }
  function spike(x, topY, w, extra) {
    var s = { x: x, y: topY - 26, w: w, h: 26, dir: 'up' };
    if (extra) for (var k in extra) s[k] = extra[k];
    return s;
  }
  function ceilSpike(x, y, w, extra) {
    var s = { x: x, y: y, w: w, h: 26, dir: 'down' };
    if (extra) for (var k in extra) s[k] = extra[k];
    return s;
  }

  var LEVELS = [];

  function pokiFirst(stage, ceiling, left, right, startX, exitX, pits, events, route) {
    LEVELS.push({
      id: '1-1-' + stage, chapter: 1, doorNo: 1, stage: stage,
      name: ['门前开坑', '落脚后再开第二坑', '坑朝玩家移回来', '越过小坑后地面追来', '大坑停下后门前再开坑'][stage - 1],
      theme: 'poki-reference', inferred: true, doorRequiresGround: true, retryOnInput: true,
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
        observedAt: '2026-11-24',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true
      },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
        gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: { x: startX, y: 331 },
      door: { x: exitX, y: 324, w: 36, h: 36 },
      // The opening level needs only ground: its ceiling is above the normal
      // jump envelope and carries no mechanism. Keep the pit/door route intact,
      // extend ground to the viewport edges and use the existing world bounds.
      platforms: stage === 1 ? [floor(0, 960, 360, { id: 'room-floor' })] : [
        { id: 'room-left', x: 0, y: 0, w: left, h: 540 },
        { id: 'room-right', x: right, y: 0, w: 960 - right, h: 540 },
        { id: 'room-ceiling', x: left, y: 0, w: right - left, h: ceiling },
        floor(left, right - left, 360, { id: 'room-floor' })
      ],
      pits: pits, events: events, route: route
    });
  }

  /* ───────────────────────── 第 1 道门 ───────────────────────── */

  pokiFirst(1, 252, 102, 858, 150, 724,
    [{ id: 'door-pit', x: 642, y: 360, w: 36, open: false }],
    [{ when: { x: 620 }, actions: [{ type: 'pitOpen', ids: ['door-pit'] }] }],
    [{ run: 'right', untilX: 620 }, { run: 'right', jump: true, for: 0.22 },
      { jump: true, for: 0.18 }, { run: 'right', untilX: 999 }]);

  pokiFirst(2, 216, 102, 858, 223, 750,
    [{ id: 'first-pit', x: 606, y: 360, w: 36, open: false },
      { id: 'second-pit', x: 714, y: 360, w: 36, open: false }],
    [{ when: { x: 540 }, actions: [{ type: 'pitOpen', ids: ['first-pit'] }] },
      { when: { x: 696 }, actions: [{ type: 'pitOpen', ids: ['second-pit'] }] }],
    [{ run: 'right', untilX: 582 }, { run: 'right', jump: true, untilX: 658 },
      { jump: true, for: 0.2 }, { run: 'right', untilX: 690 },
      { run: 'right', jump: true, untilX: 752 }, { jump: true, for: 0.25 },
      { run: 'right', untilX: 999 }]);

  pokiFirst(3, 252, 210, 750, 295, 642,
    [{ id: 'sliding-pit', x: 570, y: 360, w: 72 }],
    [{ when: { x: 480 }, actions: [{ type: 'pitMorph', ids: ['sliding-pit'],
      left: 426, right: 498, speed: 360 }] }],
    [{ run: 'right', untilX: 468 }, { run: 'right', jump: true, for: 0.36 },
      { run: 'right', untilX: 999 }]);

  pokiFirst(4, 180, 174, 786, 223, 714,
    [{ id: 'growing-pit', x: 246, y: 360, w: 36, open: false }],
    [{ when: { x: 240 }, actions: [{ type: 'pitMorph', ids: ['growing-pit'],
      left: 174, right: 282, speed: 720 }] },
      { when: { x: 360 }, actions: [{ type: 'pitMorph', ids: ['growing-pit'],
        right: 714, speed: 360 }] }],
    [{ run: 'right', jump: true, untilX: 330 }, { run: 'right', untilX: 999 }]);

  // 连续录像 37–42 秒与独立攻略 GIF：初始是一条平地。
  // 深槽从左墙向右吞地，停在中部；门前随后另开一条窄缝。
  pokiFirst(5, 180, 102, 858, 150, 790,
    [{ id: 'left-growth', x: 102, y: 360, w: 0, open: false },
      { id: 'last-pit', x: 678, y: 360, w: 36, open: false }],
    [{ when: { x: 192 }, actions: [{ type: 'pitMorph', ids: ['left-growth'],
      right: 498, speed: 340 }] },
      { when: { x: 630 }, actions: [{ type: 'pitOpen', ids: ['last-pit'] }] }],
    [{ run: 'right', untilX: 540 }, { for: 0.45 },
      { run: 'right', untilX: 650 }, { for: 0.18 },
      { run: 'right', jump: true, untilX: 735 }, { jump: true, for: 0.2 },
      { run: 'right', untilX: 999 }]);
  LEVELS[LEVELS.length - 1].reference.geometry = 'screen-measured';
  LEVELS[LEVELS.length - 1].reference.sources = [
    'https://www.bilibili.com/video/BV1gzGA64EvM/?t=37',
    'https://m.ghzs666.com/bbs/thread-313082'
  ];

  /* ───────────────────────── 第 2 道门 ───────────────────────── */

  LEVELS.push({
    id: '1-2-1', chapter: 1, doorNo: 2, stage: 1,
    name: '落台后地刺向左挪',
    theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
    reference: {
      url: 'https://poki.com/zh/g/level-devil',
      build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
      observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
      mechanicVerified: true, originalSolutionVerified: true
    },
    // Native first/second jumps and short-walk braking support this local
    // family. Capture timing still leaves 185..190 indistinguishable.
    physics: { playerW: 12, playerH: 29, runSpeed: 185, jumpSpeed: 400,
      gravity: 1800, maxFall: 1900, acceleration: 10000, friction: 1800 },
    // Lift the whole starting assembly by 144 px. Its ceiling ends at the
    // viewport top; both ledges and the spawn retain their relative offsets.
    spawn: { x: 582, y: 43 },
    door: { x: 246, y: 324, w: 36, h: 36 },
    platforms: [
      { x: 0, y: 0, w: 174, h: 540 },
      { x: 750, y: 0, w: 210, h: 540 },
      { x: 174, y: -144, w: 576, h: 144 },
      { x: 174, y: 0, w: 324, h: 108 },
      { x: 498, y: 72, w: 144, h: 36 },
      floor(174, 576, 360)
    ],
    spikes: [
      { id: 'first-spike', x: 606, y: 348, w: 36, h: 12 },
      { id: 'moving-spike', x: 426, y: 348, w: 36, h: 12 }
    ],
    events: [{
      when: { xLt: 480 },
      actions: [{ type: 'move', ids: ['moving-spike'], to: 390, speed: 360 }]
    }],
    route: [
      { run: 'right', untilX: 722 }, { for: 0.35 },
      { run: 'left', dir: 'left', untilX: 660 },
      { run: 'left', jump: true, for: 0.36 },
      { run: 'left', dir: 'left', untilX: 474 }, { for: 0.18 },
      { run: 'left', dir: 'left', untilX: 442 },
      { run: 'left', jump: true, for: 0.36 },
      { run: 'left', dir: 'left', untilX: 0 }
    ]
  });

  // Visible source pixel bands; collision dimensions remain independently
  // defined above. Ground animation and airborne pose use separate samples.
  var firstSpikeRoom = LEVELS[LEVELS.length - 1];
  firstSpikeRoom.referenceActorPixels = {
    idleLeft: {w:12,h:29,pixels:[[2,0,7,6],[0,6,12,16],[0,22,5,7],[7,22,5,7]]},
    airLeft: {w:20,h:24,topOffset:-2,pixels:[[7,0,7,6],[5,6,14,9],
      [5,15,11,2],[0,17,16,3],[0,20,20,2],[0,22,5,2],[12,22,8,2]]},
    runFrameDuration: 1 / 15,
    runLeft: [
      {w:16,h:29,topOffset:0,pixels:[[5,0,6,6],[2,6,12,12],[0,18,14,4],
        [0,22,5,5],[9,22,5,3],[11,25,5,4]]},
      {w:20,h:24,topOffset:-2,pixels:[[7,0,6,6],[4,6,14,9],[4,15,12,2],
        [0,17,16,3],[0,20,20,2],[0,22,4,2],[11,22,9,2]]},
      {w:16,h:29,topOffset:-2,pixels:[[2,0,7,6],[0,6,11,16],[0,22,5,7],
        [7,22,6,2],[9,24,7,3],[11,27,2,2]]}
    ]
  };
  function reflectedActor(sprite) {
    return {w:sprite.w,h:sprite.h,topOffset:sprite.topOffset,
      pixels:sprite.pixels.map(function (band) {
        return [sprite.w-band[0]-band[2],band[1],band[2],band[3]];
      })};
  }
  firstSpikeRoom.referenceActorPixels.idleRight =
    reflectedActor(firstSpikeRoom.referenceActorPixels.idleLeft);
  firstSpikeRoom.referenceActorPixels.airRight =
    reflectedActor(firstSpikeRoom.referenceActorPixels.airLeft);
  firstSpikeRoom.referenceActorPixels.runRight =
    firstSpikeRoom.referenceActorPixels.runLeft.map(reflectedActor);
  var firstSpikeBands = [[5,1,4,4],[16,1,4,4],[27,1,5,4],
    [2,5,10,5],[14,5,8,5],[25,5,9,5],[0,10,36,2]];
  firstSpikeRoom.referenceSpikePixels = {
    'first-spike': firstSpikeBands, 'moving-spike': firstSpikeBands
  };
  firstSpikeRoom.reference.nativeCalibration = {
    observedAt: '2026-11-29',
    samples: ['source-live-jump-1795903099812',
      'source-second-spike-approach-1795903689336',
      'source-second-spike-short-walk-1795903757118',
      'source-second-spike-jump-1795903778163'],
    motion: 'local-family-reconstruction', trigger: 'needs-native-refinement',
    fullEquivalenceVerified: false
  };

  LEVELS.push({
    id: '1-2-2', chapter: 1, doorNo: 2, stage: 2,
    name: '中刺退来末刺挪走',
    theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
    fullJump: true,
    // Native standing at the first spike end survives; the inherited full
    // actor contact box killed that pose. This local inset meets that observed
    // constraint, but the exact contact boundary remains unverified.
    hazardInset: 2,
    reference: {
      url: 'https://poki.com/zh/g/level-devil',
      build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
      observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
      mechanicVerified: true, originalSolutionVerified: true
    },
    // No-gap native left motion selects 180 over 185/190/200/400. Short
    // release/braking samples retain frame-phase uncertainty.
    physics: { playerW: 12, playerH: 29, runSpeed: 180, jumpSpeed: 400,
      gravity: 1800, maxFall: 1900, acceleration: 10000, friction: 1800 },
    spawn: { x: 114, y: 295 },
    door: { x: 822, y: 288, w: 36, h: 36 },
    platforms: [
      { x: 0, y: 0, w: 66, h: 540 },
      { x: 894, y: 0, w: 66, h: 540 },
      { x: 66, y: 0, w: 828, h: 216 },
      floor(66, 828, 324)
    ],
    spikes: [
      { id: 'first-spike', x: 246, y: 312, w: 36, h: 12 },
      { id: 'retreat-spike', x: 462, y: 312, w: 36, h: 12 },
      { id: 'last-spike', x: 678, y: 312, w: 36, h: 12 }
    ],
    events: [
      { when: { x: 414 }, actions: [{ type: 'move', ids: ['retreat-spike'], to: 426, speed: 180 }] },
      { when: { x: 648 }, actions: [{ type: 'move', ids: ['last-spike'], to: 714, speed: 360 }] }
    ],
    route: [
      { run: 'right', untilX: 222 }, { run: 'right', jump: true, for: 0.36 },
      { run: 'right', untilX: 408 }, { run: 'left', dir: 'left', untilX: 396 },
      { for: 0.25 }, { run: 'right', jump: true, for: 0.36 },
      { run: 'right', untilX: 646 }, { for: 0.18 },
      { run: 'right', untilX: 690 }, { run: 'left', dir: 'left', untilX: 682 },
      { run: 'right', jump: true, for: 0.36 }, { run: 'right', untilX: 999 }
    ]
  });

  var secondSpikeRoom = LEVELS[LEVELS.length - 1];
  secondSpikeRoom.referenceActorPixels = firstSpikeRoom.referenceActorPixels;
  secondSpikeRoom.reference.nativeCalibration = {
    observedAt: '2026-11-29',
    samples: ['source-screencast-jump-r23-1795908491832',
      'source-screencast-walk-r23-1795908544660',
      'source-fresh-Space-r24-1795908964086',
      'source-fresh-ArrowRight-r24-1795908965013',
      'source-contact-left-r25-1795909230714'],
    motion: 'native-screen-frame-local-reconstruction',
    jumpRelease: 'full-jump-supported-by-short-and-long-native-presses',
    contact: 'standing-end-constraint-local-inset; exact-boundary-pending',
    trigger: 'needs-native-refinement',
    fullEquivalenceVerified: false
  };

  LEVELS.push({
    id: '1-2-3', chapter: 1, doorNo: 2, stage: 3,
    name: '退到柱外跨过追刺',
    theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
    reference: {
      url: 'https://poki.com/zh/g/level-devil',
      build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
      observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
      mechanicVerified: true, originalSolutionVerified: true
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
      gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 474, y: 43 },
    door: { x: 642, y: 360, w: 36, h: 36 },
    platforms: [
      floor(0, 714, 396),
      { x: 714, y: 0, w: 246, h: 540 },
      { x: 0, y: 0, w: 534, h: 36 },
      { x: 390, y: 0, w: 36, h: 360, kind: 'column' },
      { x: 462, y: 72, w: 36, h: 288, kind: 'column' },
      { x: 534, y: 0, w: 36, h: 360, kind: 'column' },
      { x: 570, y: 0, w: 144, h: 324 }
    ],
    spikes: [
      { id: 'leading-spike', x: 498, y: 384, w: 36, h: 12 },
      { id: 'chasing-spike', x: 714, y: 384, w: 36, h: 12, hidden: true }
    ],
    events: [{
      when: { x: 500 },
      actions: [
        { type: 'move', ids: ['leading-spike'], to: -36, speed: 240 },
        { type: 'spikeUp', ids: ['chasing-spike'] },
        { type: 'move', ids: ['chasing-spike'], to: -36, speed: 240 }
      ]
    }],
    route: [
      { run: 'right', untilX: 510 }, { for: 0.45 },
      { run: 'left', dir: 'left', untilX: 320 }, { for: 0.4 },
      { run: 'right', jump: true, for: 0.08 }, { jump: true, for: 0.28 },
      { run: 'right', untilX: 999 }
    ]
  });

  (function () {
    var steps = [
      [0, 210, 252], [210, 36, 288], [246, 36, 324],
      [282, 36, 360], [318, 36, 396], [354, 252, 432],
      [606, 36, 396], [642, 36, 360], [678, 36, 324],
      [714, 36, 288], [750, 210, 252]
    ];
    var platforms = [{ x: 0, y: 0, w: 960, h: 144 }];
    var spikes = [], wave = [], route = [{ run: 'right', untilX: 594 }];
    steps.forEach(function (step) {
      platforms.push(floor(step[0], step[1], step[2]));
      for (var x = step[0]; x < step[0] + step[1]; x += 12) {
        var id = 'wave-' + x;
        spikes.push({ id: id, x: x, y: step[2] - 12, w: 12, h: 12, hidden: true });
        wave.push({ type: 'spikeUp', ids: [id], delay: x / 360 });
      }
    });
    for (var i = 0; i < 5; i++) {
      route.push({ run: 'right', jump: true, for: 0.27 });
      route.push({ run: 'right', for: 0.025 });
    }
    route.push({ run: 'right', untilX: 999 });
    LEVELS.push({
      id: '1-2-4', chapter: 1, doorNo: 2, stage: 4,
      name: '下谷后追刺爬上阶梯',
      theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
        observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true
      },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
        gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: { x: 150, y: 223 },
      door: { x: 786, y: 216, w: 36, h: 36 },
      platforms: platforms, spikes: spikes,
      events: [{ when: { x: 354 }, actions: wave }], route: route
    });
  })();

  (function () {
    var spikes = [{ id: 'outward-spike', x: 30, y: 312, w: 144, h: 12, hidden: true }];
    var wave = [];
    for (var x = 66; x < 894; x += 12) {
      var id = 'return-wave-' + x;
      spikes.push({ id: id, x: x, y: 312, w: 12, h: 12, hidden: true });
      wave.push({ type: 'spikeUp', ids: [id], delay: (882 - x) / 600 });
    }
    LEVELS.push({
      id: '1-2-5', chapter: 1, doorNo: 2, stage: 5,
      name: '回凹槽避刺再冲左门',
      theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
        observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true
      },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
        gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: { x: 866, y: 295 },
      door: { x: 66, y: 288, w: 36, h: 36 },
      platforms: [
        { x: 0, y: 0, w: 30, h: 540 },
        { x: 30, y: 0, w: 108, h: 252 },
        { x: 138, y: 0, w: 822, h: 288 },
        floor(30, 864, 324), floor(894, 36, 360), floor(930, 30, 324)
      ],
      spikes: spikes,
      events: [
        { when: { xLt: 660 }, actions: [
          { type: 'spikeUp', ids: ['outward-spike'] },
          { type: 'move', ids: ['outward-spike'], to: 960, speed: 480 }
        ] },
        { when: { x: 900 }, actions: [] },
        { when: { afterEvent: 1, xLt: 570 }, actions: wave }
      ],
      route: [
        { run: 'left', dir: 'left', untilX: 650 },
        { run: 'right', untilX: 918 }, { for: 1.6 },
        { run: 'left', jump: true, for: 0.35 },
        { run: 'left', dir: 'left', untilX: 0 }
      ]
    });
  })();

  /* ───────────────────────── 第 3 道门 ───────────────────────── */

  function pokiPillar(stage, startX, startFloor, exitX, exitFloor, platforms, pits, events, route) {
    LEVELS.push({
      id: '1-3-' + stage, chapter: 1, doorNo: 3, stage: stage,
      name: ['退过窄坑让柱子过去', '跑赢后柱跨过新坑', '越过扫柱再借柱跨坑',
        '跳回移动柱上再换乘门台', '停在窄地等挡柱沉下'][stage - 1],
      theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
        observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true
      },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
        gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: { x: startX, y: startFloor - 29 },
      door: { x: exitX, y: exitFloor - 36, w: 36, h: 36 },
      platforms: platforms, pits: pits, events: events, route: route
    });
  }
  function pillarRoom(left, right, floorY) {
    return [
      { id: 'room-left', x: 0, y: 0, w: left, h: 540 },
      { id: 'room-right', x: right, y: 0, w: 960 - right, h: 540 },
      { id: 'room-ceiling', x: left, y: 0, w: right - left, h: 180 },
      floor(left, right - left, floorY, { id: 'room-floor' })
    ];
  }

  pokiPillar(1, 223, 360, 714, 360,
    pillarRoom(174, 786, 360).concat([
      { id: 'retreat-column', x: 570, y: 360, w: 36, h: 180, kind: 'column' }
    ]),
    [{ id: 'visible-pit', x: 462, y: 360, w: 36 }],
    [{ when: { x: 534 }, actions: [
      { type: 'move', ids: ['retreat-column'], axis: 'y', to: 288, speed: 720 },
      { type: 'move', ids: ['retreat-column'], axis: 'x', to: 498, speed: 240, delay: 0.35 },
      { type: 'move', ids: ['retreat-column'], axis: 'y', to: 360, speed: 360, delay: 0.95 }
    ] }],
    [
      { run: 'right', untilX: 438 }, { run: 'right', jump: true, untilX: 542 },
      { jump: true, for: 0.12 },
      { run: 'left', dir: 'left', untilX: 518 },
      { run: 'left', jump: true, for: 0.35 }, { for: 1.2 },
      { run: 'right', untilX: 438 }, { run: 'right', jump: true, for: 0.35 },
      { run: 'right', untilX: 999 }
    ]);

  pokiPillar(2, 223, 360, 714, 360,
    pillarRoom(174, 786, 360).concat([
      { id: 'chasing-column', x: 462, y: 360, w: 36, h: 180, kind: 'column' }
    ]),
    [{ id: 'new-pit', x: 570, y: 360, w: 72, open: false }],
    [{ when: { x: 510 }, actions: [
      { type: 'pitOpen', ids: ['new-pit'] },
      { type: 'move', ids: ['chasing-column'], axis: 'y', to: 324, speed: 720 },
      { type: 'move', ids: ['chasing-column'], axis: 'x', to: 606, speed: 400, delay: 0.2 },
      { type: 'move', ids: ['chasing-column'], axis: 'y', to: 360, speed: 360, delay: 1.1 }
    ] }],
    [
      { run: 'right', untilX: 550 }, { run: 'right', jump: true, for: 0.36 },
      { run: 'right', untilX: 999 }
    ]);

  pokiPillar(3, 223, 360, 714, 360,
    pillarRoom(174, 786, 360).concat([
      { id: 'sweeping-column', x: 210, y: 360, w: 36, h: 180,
        kind: 'column', topContactStep: 1 }
    ]),
    [{ id: 'left-pit', x: 174, y: 360, w: 36 },
      { id: 'door-pit', x: 642, y: 360, w: 72 }],
    [{ when: { x: 236 }, actions: [
      { type: 'move', ids: ['sweeping-column'], axis: 'y', to: 324, speed: 360 },
      { type: 'move', ids: ['sweeping-column'], axis: 'x', to: 606, speed: 900, delay: 0.11 }
    ] }],
    [
      { run: 'right', jump: true, for: 0.32 }, { run: 'right', untilX: 584 },
      { run: 'right', jump: true, untilX: 620 }, { jump: true, for: 0.28 },
      { for: 0.04 }, { run: 'right', jump: true, untilX: 724 }, { jump: true, for: 0.3 },
      { run: 'right', untilX: 999 }
    ]);
  // The column rises beneath the actor, then overtakes it from behind.
  // Resolve the rising top vertically and the side using relative motion.
  Object.assign(LEVELS[LEVELS.length - 1], {
    risingSolidSupport: true, relativeSideContacts: true
  });

  pokiPillar(4, 223, 432, 750, 360,
    [
      { id: 'room-left', x: 0, y: 0, w: 174, h: 540 },
      { id: 'room-ceiling', x: 174, y: 0, w: 648, h: 180 },
      { id: 'room-right', x: 822, y: 0, w: 138, h: 360 },
      floor(174, 180, 432, { id: 'start-floor' }),
      { id: 'exit-ledge', x: 714, y: 360, w: 246, h: 36, kind: 'ledge' },
      { id: 'carrier-column', x: 210, y: 432, w: 72, h: 36, kind: 'column' }
    ],
    [{ id: 'departing-floor', x: 354, y: 432, w: 0, open: false }],
    [{ when: { x: 306 }, actions: [
      { type: 'move', ids: ['carrier-column'], axis: 'y', to: 396, speed: 360 },
      { type: 'move', ids: ['carrier-column'], axis: 'x', to: 774, speed: 360, delay: 0.15 },
      { type: 'pitMorph', ids: ['departing-floor'], left: 174, right: 354, speed: 360, delay: 0.4 },
      { type: 'move', ids: ['exit-ledge'], axis: 'x', to: 642, speed: 360, delay: 1.3 }
    ] }],
    [
      { run: 'right', untilX: 302 },
      { run: 'left', jump: true, for: 0.055 }, { jump: true, for: 0.3 },
      { untilX: 618 }, { run: 'right', jump: true, for: 0.4 },
      { run: 'right', untilX: 999 }
    ]);

  pokiPillar(5, 834, 360, 66, 360,
    [
      { id: 'room-left', x: 0, y: 0, w: 30, h: 540 },
      { id: 'room-ceiling', x: 30, y: 0, w: 864, h: 180 },
      floor(30, 864, 360, { id: 'room-floor' }),
      { id: 'closing-wall', x: 894, y: 0, w: 960, h: 540 },
      { id: 'blocking-column', x: 174, y: 360, w: 36, h: 180, kind: 'column' }
    ],
    [{ id: 'visible-pit', x: 210, y: 360, w: 72 }],
    [{ when: { xLt: 786 }, actions: [
      { type: 'move', ids: ['blocking-column'], axis: 'y', to: 288, speed: 720 },
      { type: 'move', ids: ['closing-wall'], axis: 'x', to: 318, speed: 440 },
      { type: 'move', ids: ['blocking-column'], axis: 'y', to: 360, speed: 144, delay: 1.35 }
    ] }],
    [
      { run: 'left', dir: 'left', untilX: 306 }, { for: 0.8 },
      { run: 'left', dir: 'left', untilX: 294 }, { run: 'left', jump: true, for: 0.36 },
      { run: 'left', dir: 'left', untilX: 0 }
    ]);

  /* ───────────────────────── 第 4 道门：圆点含义逐关改变 ───────────────────────── */

  function referenceDot(id, x, y, extra) {
    var dot = { id: id, x: x - 6, y: y - 6, w: 12, h: 12, kind: 'dot', drawRadius: 6 };
    if (extra) for (var k in extra) dot[k] = extra[k];
    return dot;
  }
  function pokiDots(stage, name, startX, top, exitX, platforms, pickups, events, route) {
    LEVELS.push({
      id: '1-4-' + stage, chapter: 1, doorNo: 4, stage: stage, name: name,
      theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-24',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true
      },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
        gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: { x: startX, y: top - 29 }, door: { x: exitX, y: top - 36, w: 36, h: 36 },
      platforms: platforms, pickups: pickups, events: events, route: route
    });
  }
  var firstDots = [];
  for (var dotNo = 0; dotNo < 11; dotNo++) firstDots.push(referenceDot('dot-' + dotNo, 300 + 36 * dotNo, 270));
  for (var baitNo = 0; baitNo < 3; baitNo++) firstDots.push(referenceDot('bait-' + baitNo, 624, 306 + 36 * baitNo, { hidden: true }));
  pokiDots(1, '坑里圆点诱人回头', 186, 288, 750,
    [{ id: 'dot-floor', x: 0, y: 288, w: 960, h: 108 }], firstDots,
    [{ when: { x: 600 }, actions: [
      { type: 'pitOpen', ids: ['late-dot-pit'] },
      { type: 'move', ids: ['dot-10'], to: 618, speed: 720 },
      { type: 'show', ids: ['bait-0', 'bait-1', 'bait-2'] }
    ] }],
    [{ run: 'right', untilX: 586 }, { run: 'right', jump: true, for: 0.34 },
      { for: 0.12 }, { run: 'right', untilX: 999 }]);
  LEVELS[LEVELS.length - 1].pits = [{ id: 'late-dot-pit', x: 606, y: 288, w: 36, open: false }];

  var bridgeDots = [{ x: 0, y: 252, w: 282, h: 108 }, { x: 606, y: 252, w: 354, h: 108 }];
  for (var bridgeNo = 0; bridgeNo < 9; bridgeNo++) bridgeDots.push({
    id: 'bridge-' + bridgeNo, x: 282 + 36 * bridgeNo, y: 224, w: 36, h: 20, kind: 'dot'
  });
  pokiDots(2, '最后两颗承重圆点消失', 186, 252, 750, bridgeDots, [],
    [{ when: { x: 528 }, actions: [{ type: 'hide', ids: ['bridge-7', 'bridge-8'] }] }],
    [{ run: 'right', untilX: 254 }, { run: 'right', jump: true, for: 0.22 }, { for: 0.15 },
      { run: 'right', untilX: 510 }, { run: 'right', jump: true, for: 0.34 },
      { for: 0.16 }, { run: 'right', untilX: 999 }]);

  var lowDots = [];
  for (var lowNo = 0; lowNo < 11; lowNo++) {
    if (lowNo === 6) continue;
    lowDots.push(referenceDot('low-' + lowNo, 300 + 36 * lowNo, 234));
  }
  lowDots.push(referenceDot('high-bait', 516, 198, { actions: [{ type: 'drop', ids: ['middle-floor'] }] }));
  pokiDots(3, '高处圆点让中段整块掉落', 186, 252, 750,
    [{ x: 0, y: 252, w: 210, h: 108 }, { id: 'middle-floor', x: 210, y: 252, w: 540, h: 108 },
      { x: 750, y: 252, w: 210, h: 108 }], lowDots, [], [{ run: 'right', untilX: 999 }]);

  pokiDots(4, '最后一颗圆点向右逃开', 66, 252, 858,
    [{ x: 0, y: 252, w: 354, h: 108 }, { x: 606, y: 252, w: 354, h: 108 },
      { id: 'dot-support-1', x: 390, y: 252, w: 36, h: 108, kind: 'invisible' },
      { id: 'dot-support-2', x: 462, y: 252, w: 36, h: 108, kind: 'invisible' },
      { id: 'dot-support-3', x: 534, y: 252, w: 36, h: 108, kind: 'invisible' }],
    [referenceDot('sparse-1', 408, 234), referenceDot('sparse-2', 480, 234), referenceDot('sparse-3', 552, 234)],
    [{ when: { x: 510 }, actions: [
      { type: 'move', ids: ['sparse-3'], to: 582, speed: 360 },
      { type: 'move', ids: ['dot-support-3'], to: 570, speed: 360 }
    ] }],
    [{ run: 'right', untilX: 328 }, { run: 'right', jump: true, for: 0.18 }, { for: 0.2 },
      { run: 'right', jump: true, for: 0.18 }, { for: 0.2 },
      { run: 'right', jump: true, for: 0.34 }, { for: 0.15 },
      { run: 'right', untilX: 999 }]);

  var dotStairs = [floor(0, 960, 324)];
  [138, 318, 498, 678].forEach(function (start, group) {
    var count = group === 3 ? 5 : 3;
    for (var step = 0; step < count; step++) dotStairs.push({
      id: 'dot-stair-' + group + '-' + step,
      x: start + step * 36, y: 288 - step * 36, w: 36, h: 36 + step * 36
    });
  });
  var chaseDots = [];
  [[48, 306], [444, 306], [660, 306], [156, 198], [336, 198], [516, 198]].forEach(function (pos, i) {
    chaseDots.push(referenceDot('chase-dot-' + i, pos[0], pos[1], { trap: true }));
  });
  for (var columnNo = 0; columnNo < 7; columnNo++) {
    chaseDots.push(referenceDot('dot-column-' + columnNo, -132, 90 + 36 * columnNo, { trap: true }));
  }
  var chaseActions = chaseDots.map(function (dot) {
    return { type: 'move', ids: [dot.id], to: dot.x + 1600, speed: 90, acceleration: 120, maxSpeed: 300 };
  });
  var stairRoute = [];
  function climbDotStep(edge, target) {
    stairRoute.push({ run: 'right', untilX: edge - 13 },
      { run: 'right', jump: true, untilX: target }, { jump: true, for: 0.22 }, { for: 0.04 });
  }
  climbDotStep(138, 156); climbDotStep(174, 192); climbDotStep(210, 228);
  stairRoute.push({ run: 'right', untilX: 292 }, { for: 0.25 });
  climbDotStep(318, 336); climbDotStep(354, 372); climbDotStep(390, 408);
  stairRoute.push({ run: 'right', jump: true, untilX: 470 }, { jump: true, for: 0.35 }, { for: 0.04 });
  climbDotStep(498, 516); climbDotStep(534, 552); climbDotStep(570, 588);
  stairRoute.push({ run: 'right', jump: true, untilX: 640 }, { jump: true, for: 0.35 }, { for: 0.04 });
  climbDotStep(678, 696); climbDotStep(714, 732);
  stairRoute.push({ for: 0.18 });
  climbDotStep(750, 768); climbDotStep(786, 804); climbDotStep(822, 840);
  stairRoute.push({ for: 0.3 }, { run: 'right', untilX: 904 }, { for: 0.5 });
  pokiDots(5, '圆点追着玩家翻过阶梯', 66, 324, 894, dotStairs, chaseDots,
    [{ when: { x: 576 }, actions: chaseActions }], stairRoute);

  /* ───────────────────────── 第 5 道门：输入误判 ───────────────────────── */

  function pokiControls(stage, name, startX, top, exitX, platforms, spikes, events, route, extra) {
    var level = {
      id: '1-5-' + stage, chapter: 1, doorNo: 5, stage: stage, name: name,
      theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
      referenceColors: { background: '#e4c448', solid: '#e36821' },
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
        observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true
      },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
        gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: { x: startX, y: top - 29 },
      door: { x: exitX, y: top - 36, w: 36, h: 36 },
      platforms: platforms, spikes: spikes, events: events, route: route
    };
    if (extra) for (var k in extra) level[k] = extra[k];
    LEVELS.push(level);
  }
  function controlRoom(ceiling) {
    return [
      { x: 0, y: 0, w: 30, h: 540 },
      { x: 930, y: 0, w: 30, h: 540 },
      { x: 30, y: 0, w: 900, h: ceiling }
    ];
  }
  function controlSpike(id, x, top, extra) {
    return Object.assign({ id: id, x: x, y: top - 12, w: 36, h: 12 }, extra || {});
  }

  pokiControls(1, '按右掉下柱顶，按左进门', 394, 252, 534,
    controlRoom(36).concat([floor(390, 180, 252)]), [], [],
    [{ run: 'left', untilX: 999 }], { startInvert: true });

  pokiControls(2, '反向跨刺，第一组向人滑来', 834, 324, 102,
    [{ x: 0, y: 0, w: 960, h: 72 }, floor(102, 756, 324)],
    [controlSpike('last-left', 246, 324), controlSpike('third', 390, 324),
      controlSpike('second', 534, 324), controlSpike('sliding-first', 678, 324)],
    [{ when: { xLt: 774 }, actions: [{ type: 'move', ids: ['sliding-first'], to: 714, speed: 360 }] }],
    [
      { run: 'right', dir: 'left', untilX: 775 },
      { run: 'right', jump: true, for: 0.28 }, { for: 0.2 },
      { run: 'right', dir: 'left', untilX: 610 },
      { run: 'right', jump: true, for: 0.28 }, { for: 0.2 },
      { run: 'right', dir: 'left', untilX: 462 },
      { run: 'right', jump: true, for: 0.28 }, { for: 0.2 },
      { run: 'right', dir: 'left', untilX: 318 },
      { run: 'right', jump: true, for: 0.28 }, { for: 0.2 },
      { run: 'right', dir: 'left', untilX: 0 }
    ], { startInvert: true });

  var liftIds = ['lift-first', 'lift-second', 'lift-third', 'lift-last'];
  pokiControls(3, '跳跃键让地刺升起，门前还有一组', 114, 288, 822,
    [{ x: 0, y: 0, w: 960, h: 144 }, floor(102, 756, 288)],
    [controlSpike(liftIds[0], 282, 288), controlSpike(liftIds[1], 462, 288),
      controlSpike(liftIds[2], 642, 288), controlSpike(liftIds[3], 786, 288, { hidden: true })],
    [{ when: { x: 648 }, actions: [{ type: 'spikeUp', ids: [liftIds[3]] }] }],
    [
      { run: 'left', untilX: 250 }, { run: 'left', jump: true, untilX: 350 }, { for: 0.45 },
      { run: 'left', untilX: 430 }, { run: 'left', jump: true, untilX: 530 }, { for: 0.45 },
      { run: 'left', untilX: 610 }, { run: 'left', jump: true, untilX: 710 }, { for: 0.45 },
      { run: 'left', untilX: 754 }, { run: 'left', jump: true, untilX: 999 }
    ], { startInvert: true, jumpControlsSpikes: { ids: liftIds, distance: 240, speed: 1200 } });

  pokiControls(4, '先竖直冲顶，再下降跨刺', 42, 360, 858,
    controlRoom(36).concat([
      { x: 30, y: 36, w: 180, h: 288 },
      floor(30, 648, 360), floor(786, 144, 360)
    ]),
    [controlSpike('ground-first', 282, 360), controlSpike('ground-second', 534, 360),
      { id: 'ceiling-first', x: 282, y: 36, w: 72, h: 12, dir: 'down' },
      { id: 'ceiling-second', x: 480, y: 36, w: 36, h: 12, dir: 'down' },
      { id: 'ceiling-third', x: 588, y: 36, w: 36, h: 12, dir: 'down' }],
    [],
    [
      { run: 'right', untilX: 246 },
      { jump: true, for: 0.13 }, { run: 'right', jump: true, for: 0.24 }, { for: 0.16 },
      { run: 'right', untilX: 520 },
      { jump: true, for: 0.13 }, { run: 'right', jump: true, for: 0.24 }, { for: 0.16 },
      { run: 'right', untilX: 660 },
      { run: 'right', jump: true, for: 0.41 }, { for: 0.15 },
      { run: 'right', untilX: 999 }
    ], {
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 2800,
        gravity: 3200, maxFall: 3000, acceleration: 10000, friction: 10000 },
      fixedJump: { fallSpeed: 1000 }
    });

  pokiControls(5, '前三段换向，最后仍按右', 66, 180, 858,
    controlRoom(36).concat([
      floor(30, 216, 180), floor(282, 108, 180), floor(426, 108, 180),
      floor(570, 108, 180), floor(714, 216, 180)
    ]), [],
    [
      { when: { x: 300 }, actions: [{ type: 'invert', on: false }] },
      { when: { x: 444 }, actions: [{ type: 'invert', on: true }] },
      { when: { x: 588 }, actions: [{ type: 'invert', on: false }] }
    ],
    [
      { run: 'left', untilX: 214 }, { run: 'left', jump: true, untilX: 294 }, { for: 0.25 },
      { run: 'right', untilX: 358 }, { run: 'right', jump: true, untilX: 438 }, { for: 0.25 },
      { run: 'left', untilX: 502 }, { run: 'left', jump: true, untilX: 582 }, { for: 0.25 },
      { run: 'right', untilX: 646 }, { run: 'right', jump: true, untilX: 726 }, { for: 0.25 },
      { run: 'right', untilX: 999 }
    ], { startInvert: true });

  /* ───────────────────────── 第 6 道门：Poki Platforms 实玩记录 ───────────────────────── */

  function pokiPlatform(stage, left, right, ceiling, start, exit, platforms, events, route, extra) {
    var level = {
      id: '1-6-' + stage, chapter: 1, doorNo: 6, stage: stage,
      name: ['薄舌向右载人', '载人折返再缩窄', '左右叠台，末层下沉',
        '窄台逐个重现', '倒数第二台升到门边'][stage - 1],
      theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
        observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true
      },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
        gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: start, door: exit,
      platforms: [
        { id: 'room-left', x: 0, y: 0, w: left, h: 540 },
        { id: 'room-right', x: right, y: 0, w: 960 - right, h: 540 },
        { id: 'room-ceiling', x: left, y: 0, w: right - left, h: ceiling }
      ].concat(platforms),
      events: events, route: route, routeTimeout: 24
    };
    if (extra) Object.assign(level, extra);
    LEVELS.push(level);
  }
  function platform(id, x, y, w, extra) {
    return Object.assign({ id: id, x: x, y: y, w: w, h: 36, kind: 'bridge' }, extra || {});
  }
  pokiPlatform(1, 66, 894, 144, { x: 114, y: 331 }, { x: 822, y: 324, w: 36, h: 36 },
    [floor(66, 108, 360), platform('tongue', 174, 360, 108), floor(786, 108, 360)],
    [{ when: { groundId: 'tongue' }, actions: [{ type: 'move', ids: ['tongue'], to: 750, speed: 120 }] }],
    [{ run: 'right', untilX: 214 }, { untilEntity: { id: 'tongue', axis: 'x', to: 750 } },
      { run: 'right', untilX: 999 }]);

  var trainIds = ['train-0', 'train-1', 'train-2', 'train-3'];
  pokiPlatform(2, 66, 894, 144, { x: 834, y: 331 }, { x: 102, y: 324, w: 36, h: 36 },
    [floor(66, 108, 360)].concat(trainIds.map(function (id, n) {
      return platform(id, 246 + n * 180, 360, 108);
    })), [],
    [{ run: 'left', dir: 'left', untilX: 798 }, { untilTrainReversed: true },
      { run: 'left', jump: true, for: 0.2 }, { jump: true, for: 0.15 }, { for: 0.04 },
      { run: 'left', dir: 'left', untilX: 258 },
      { run: 'left', jump: true, for: 0.23 }, { jump: true, for: 0.12 },
      { for: 0.05 }, { run: 'left', dir: 'left', untilX: 0 }],
    { platformTrain: { ids: trainIds, left: 174, right: 894, travel: 468,
      speed: 120, shrinkDelay: 0.65, minW: 54, shrinkSpeed: 24 } });

  var stackIds = ['stack-base', 'stack-1', 'stack-2', 'stack-3', 'stack-4', 'stack-5'];
  var stackPlatforms = [floor(174, 180, 252), floor(606, 180, 252),
    platform('stack-base', 426, 432, 108)];
  var stackEvents = [], stackRoute = [
    { run: 'right', untilX: 328 }, { run: 'right', jump: true, untilX: 466 },
    { untilGroundId: 'stack-base' }
  ];
  for (var si = 1; si <= 5; si++) {
    var fromRight = si % 2 === 1, incoming = 'stack-' + si;
    stackPlatforms.push(platform(incoming, fromRight ? 606 : 246, 432 - si * 36, 108,
      { solid: false, alive: false }));
    stackEvents.push({
      when: si === 1 ? { groundId: 'stack-base' } :
        { afterEvent: si - 2, entityAt: { id: 'stack-' + (si - 1), to: 426 }, elapsed: 0.9 },
      actions: [{ type: 'show', ids: [incoming] },
        { type: 'move', ids: [incoming], to: 426, speed: 300, delay: si === 1 ? 0.6 : 0 }]
    });
    stackRoute.push({ untilEntity: { id: incoming, axis: 'x',
      to: fromRight ? 528 : 324, compare: fromRight ? 'lte' : 'gte' } });
    stackRoute.push(si === 5 ? { run: 'right', jump: true, untilX: 520 } : { jump: true, for: 0.31 });
    stackRoute.push({ untilGroundId: incoming });
  }
  stackEvents.push({ when: { afterEvent: 4, entityAt: { id: 'stack-5', to: 426 } },
    actions: stackIds.map(function (id, n) {
      return { type: 'move', ids: [id], axis: 'y', to: 700 + (5 - n) * 36, speed: 180 };
    }) });
  stackRoute.push({ run: 'right', jump: true, for: 0.35 }, { run: 'right', untilX: 999 });
  pokiPlatform(3, 174, 786, 144, { x: 223, y: 223 }, { x: 714, y: 216, w: 36, h: 36 },
    stackPlatforms, stackEvents, stackRoute);

  var reappearIds = ['return-0', 'return-1', 'return-2', 'return-3', 'return-4'];
  var returnEvents = [{ when: { input: true }, actions: [{ type: 'hide', ids: reappearIds }] }];
  var returnRoute = [{ run: 'right', untilX: 260 }];
  for (var ri = 0; ri < 5; ri++) {
    returnEvents.push({
      when: ri === 0 ? { afterEvent: 0, elapsed: 1.0 } : { groundId: reappearIds[ri - 1] },
      actions: [{ type: 'show', ids: [reappearIds[ri]], delay: ri === 0 ? 0 : 0.35 },
        { type: 'platformResize', ids: [reappearIds[ri]], to: 40, speed: 72, delay: ri === 0 ? 0 : 0.35 }]
        .concat(ri > 1 ? [{ type: 'hide', ids: [reappearIds[ri - 2]], delay: 0.35 }] : [])
    });
    returnRoute.push({ untilVisible: reappearIds[ri] },
      { run: 'right', jump: true, untilX: 322 + ri * 72 },
      { untilGroundId: reappearIds[ri] });
  }
  returnRoute.push({ run: 'right', jump: true, untilX: 714 }, { run: 'right', untilX: 999 });
  pokiPlatform(4, 102, 858, 36, { x: 114, y: 223 }, { x: 786, y: 216, w: 36, h: 36 },
    [floor(102, 180, 252), floor(678, 180, 252)].concat(reappearIds.map(function (id, n) {
      return platform(id, 318 + n * 72, 252, 36);
    })), returnEvents, returnRoute);

  var stairPlatforms = [floor(102, 180, 432), floor(786, 72, 144, { id: 'exit-floor' })];
  var stairEvents = [], stairRoute = [{ run: 'right', untilX: 264 }];
  for (var ti = 0; ti < 7; ti++) {
    stairPlatforms.push(floor(282 + ti * 72, 72, 396 - ti * 36, { id: 'stair-' + ti }));
    if (ti < 6) {
      stairRoute.push({ run: 'right', jump: true, untilX: 304 + ti * 72 }, { untilGroundId: 'stair-' + ti });
    }
    if (ti < 5) stairEvents.push({ when: { groundId: 'stair-' + (ti + 1) },
      actions: [{ type: 'move', ids: ['stair-' + ti], axis: 'y', to: 650, speed: 180 }] });
  }
  stairEvents.push({ when: { groundId: 'stair-5' }, actions: [
    { type: 'move', ids: ['stair-5'], axis: 'y', to: 144, speed: 144 },
    { type: 'move', ids: ['stair-6'], axis: 'y', to: 650, speed: 180 }
  ] });
  stairRoute.push({ untilEntity: { id: 'stair-5', axis: 'y', to: 144 } },
    { run: 'right', untilX: 690 }, { run: 'right', jump: true, untilX: 805 },
    { untilGroundId: 'exit-floor' },
    { run: 'right', untilX: 999 });
  pokiPlatform(5, 102, 858, 36, { x: 223, y: 403 }, { x: 786, y: 108, w: 36, h: 36 },
    stairPlatforms, stairEvents, stairRoute);

  /* ───────────────────────── 第 7 道门：Poki Springs 实玩记录 ───────────────────────── */

  function spring(id, x, y, extra) {
    return Object.assign({ id: id, x: x, y: y, w: 36, spring: true,
      baseH: 0, barW: 36, power: 1440, flightGravity: 7000, compressionTime: 0.04 }, extra || {});
  }
  function pokiSpring(stage, name, ceiling, start, exit, platforms, pads, spikes, events, route) {
    LEVELS.push({
      id: '1-7-' + stage, chapter: 1, doorNo: 7, stage: stage, name: name,
      theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
      referenceColors: { background: '#ffce2c', solid: '#ce4c27' },
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-24',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true },
      physics: { playerW: 12, playerH: 29, runSpeed: 360, jumpSpeed: 800,
        gravity: 7000, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: start, door: exit,
      platforms: [
        { id: 'room-left', x: 0, y: 0, w: 30, h: 540 },
        { id: 'room-right', x: 930, y: 0, w: 30, h: 540 },
        { id: 'room-ceiling', x: 30, y: 0, w: 900, h: ceiling }
      ].concat(platforms),
      pads: pads, spikes: spikes, events: events, route: route, routeTimeout: 24
    });
  }
  pokiSpring(1, '弹簧后冒刺，最后一块要跳过', 36,
    { x: 331, y: 187 }, { x: 822, y: 396, w: 36, h: 36 },
    [{ id: 'upper-floor', x: 66, y: 216, w: 864, h: 36 },
      { x: 354, y: 36, w: 576, h: 180 }, floor(30, 900, 432)],
    [spring('upper-spring', 138, 216), spring('lower-1', 246, 432),
      spring('lower-2', 462, 432), spring('last-spring', 678, 432)],
    [{ id: 'upper-bait', x: 66, y: 204, w: 72, h: 12, hidden: true },
      { id: 'first-bait', x: 282, y: 420, w: 72, h: 12, hidden: true },
      { id: 'second-bait', x: 498, y: 420, w: 72, h: 12, hidden: true },
      { id: 'last-ceiling', x: 678, y: 252, w: 108, h: 12, dir: 'down', hidden: true }],
    [{ when: { bounce: { id: 'upper-spring' } }, actions: [{ type: 'spikeUp', ids: ['upper-bait'] }] },
      { when: { bounce: { id: 'lower-1' } }, actions: [{ type: 'spikeUp', ids: ['first-bait'] }] },
      { when: { bounce: { id: 'lower-2' } }, actions: [{ type: 'spikeUp', ids: ['second-bait'] }] },
      { when: { x: 678, y: 300 }, actions: [{ type: 'spikeUp', ids: ['last-ceiling'] }] }],
    [{ run: 'left', dir: 'left', untilX: 38 }, { for: 0.5 },
      { run: 'right', untilX: 638 }, { untilGround: true },
      { run: 'right', jump: true, untilX: 735 }, { jump: true, for: 0.2 },
      { run: 'right', untilX: 999 }]);

  pokiSpring(2, '第一槽救人，第二槽空，第三槽要弹回', 72,
    { x: 79, y: 295 }, { x: 822, y: 288, w: 36, h: 36 },
    [floor(30, 216, 324), floor(282, 144, 324), floor(462, 144, 324), floor(642, 288, 324)],
    [spring('pit-first', 246, 396, { baseH: 36 }),
      spring('pit-third', 606, 396, { baseH: 36 }),
      spring('raised-spring', 570, 324, { baseH: 36, alive: false, solid: false })],
    [{ id: 'pit-spike-1', x: 282, y: 312, w: 72, h: 12 },
      { id: 'pit-spike-2', x: 462, y: 312, w: 72, h: 12 },
      { id: 'pit-spike-3', x: 642, y: 312, w: 72, h: 12 },
      { id: 'third-extension', x: 714, y: 312, w: 24, h: 12, hidden: true }],
    [{ when: { x: 390 }, actions: [{ type: 'spikeDown', ids: ['pit-spike-2'] }] },
      { when: { bounce: { id: 'pit-third' } }, actions: [{ type: 'show', ids: ['raised-spring'] },
        { type: 'move', ids: ['raised-spring'], axis: 'y', to: 288, speed: 180 },
        { type: 'spikeUp', ids: ['third-extension'] }] }],
    [{ run: 'right', untilX: 396 }, { untilGround: true },
      { run: 'right', jump: true, untilX: 498 },
      { jump: true, for: 0.12 }, { run: 'right', untilX: 614 },
      { untilBounce: { id: 'pit-third', count: 1 } }, { untilY: { to: 245, compare: 'lte' } },
      { run: 'left', dir: 'left', untilX: 581 }, { untilY: { to: 248, compare: 'gte', falling: true } },
      { run: 'right', untilX: 999 }]);

  pokiSpring(3, '跟随移动弹簧反复落脚', 72,
    { x: 115, y: 259 }, { x: 822, y: 252, w: 36, h: 36 },
    [floor(30, 180, 288), floor(750, 180, 288), floor(210, 540, 432)],
    [spring('ferry-spring', 246, 396, { baseH: 36, barW: 54,
      baseTravel: { detachAt: 480, to: 194, speed: 180 } })],
    [{ id: 'spike-pit', x: 210, y: 420, w: 540, h: 12 }],
    [{ when: { bounce: { id: 'ferry-spring' } }, actions: [
      { type: 'move', ids: ['ferry-spring'], to: 714, speed: 108 }] }],
    [{ run: 'right', untilX: 250 }, { followSpring: 'ferry-spring',
      untilEntity: { id: 'ferry-spring', to: 714 } },
      { followSpring: 'ferry-spring', untilY: { to: 245, compare: 'lte' } },
      { run: 'right', untilX: 999 }]);

  pokiSpring(4, '出生弹簧左退，出口冒弹簧顶刺', 36,
    { x: 79, y: 43 }, { x: 858, y: 432, w: 36, h: 36 },
    [{ x: 30, y: 72, w: 72, h: 36 }, { x: 30, y: 36, w: 36, h: 36 },
      { x: 138, y: 36, w: 36, h: 180 },
      floor(174, 216, 288), floor(390, 216, 216), floor(606, 216, 144),
      floor(822, 108, 468)],
    [spring('retreat-spring', 102, 396, { baseH: 144 }),
      spring('middle-spring', 318, 288), spring('high-spring', 534, 216),
      spring('exit-spring', 750, 144, { alive: false, solid: false })],
    [{ id: 'exit-ceiling', x: 714, y: 36, w: 108, h: 12, dir: 'down', hidden: true }],
    [{ when: { x: 102 }, actions: [{ type: 'move', ids: ['retreat-spring'], to: 66, speed: 180 }] },
      { when: { x: 702, yLt: 144 }, actions: [{ type: 'show', ids: ['exit-spring'] },
        { type: 'spikeUp', ids: ['exit-ceiling'] }] }],
    [{ run: 'right', untilX: 108 }, { run: 'left', dir: 'left', untilX: 75 },
      { untilY: { to: 348, compare: 'gte' } }, { run: 'right', untilX: 205 },
      { untilGround: true }, { run: 'right', untilX: 330 },
      { untilBounce: { id: 'middle-spring', count: 1 } },
      { run: 'right', untilX: 426 }, { untilGround: true },
      { run: 'right', untilX: 545 }, { untilBounce: { id: 'high-spring', count: 1 } },
      { run: 'right', untilX: 640 }, { untilGround: true },
      { run: 'right', untilX: 715 }, { run: 'right', jump: true, untilX: 800 },
      { jump: true, for: 0.1 }, { run: 'right', untilX: 886 }, { untilGround: true },
      { run: 'left', dir: 'left', untilX: 858 }]);

  var groupSpringIds = ['group-0', 'group-1', 'group-2', 'group-3'];
  function shiftSprings(offset) {
    return groupSpringIds.map(function (id, n) {
      return { type: 'move', ids: [id], to: 282 + n * 108 + offset, speed: 360 };
    });
  }
  pokiSpring(5, '四弹簧整组错位，稳定后再换落点', 108,
    { x: 115, y: 295 }, { x: 858, y: 288, w: 36, h: 36 },
    [floor(30, 216, 324), floor(714, 216, 324)],
    groupSpringIds.map(function (id, n) { return spring(id, 282 + n * 108, 396, { baseH: 36, barW: 54 }); }),
    [],
    [{ when: { x: 246 }, actions: shiftSprings(36) },
      { when: { x: 374 }, actions: shiftSprings(0) },
      { when: { x: 476 }, actions: shiftSprings(36) },
      { when: { x: 614 }, actions: shiftSprings(72) }],
    [{ run: 'right', untilX: 215 }, { run: 'right', jump: true, untilX: 328 },
      { followSpring: 'group-0', untilBounce: { id: 'group-0', count: 2 } },
      { run: 'right', untilX: 403 }, { followSpring: 'group-1', untilBounce: { id: 'group-1', count: 2 } },
      { run: 'right', untilX: 549 }, { followSpring: 'group-2', untilBounce: { id: 'group-2', count: 2 } },
      { run: 'right', untilX: 690 }, { followSpring: 'group-3', untilBounce: { id: 'group-3', count: 2 } },
      { run: 'right', untilX: 999 }]);

  /* ───────────────────────── 第 8 道门：旋涡/传送 ───────────────────────── */

  function pokiPortal(stage, name, ceiling, start, exit, platforms, portals, spikes, events, route, extra) {
    var lv = {
      id: '1-8-' + stage, chapter: 1, doorNo: 8, stage: stage, name: name,
      theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
      referenceColors: { background: '#ed9970', solid: '#b44d2a' },
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-24',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        parameterStatus: 'portal destinations and trigger windows still require calibration' },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
        gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: start, door: exit,
      platforms: [
        { id: 'room-left', x: 0, y: 0, w: 30, h: 540 },
        { id: 'room-right', x: 930, y: 0, w: 30, h: 540 },
        { id: 'room-ceiling', x: 30, y: 0, w: 900, h: ceiling }
      ].concat(platforms),
      portals: portals, spikes: spikes, events: events, route: route, routeTimeout: 24
    };
    if (extra) Object.assign(lv, extra);
    LEVELS.push(lv);
  }
  // 入口用圆心；实玩量得的出生坐标用角色左上角，不能混用。
  function portal(id, x, y, to, extra) {
    var p = { id: id, x: x, y: y, r: 18, to: to,
      topLeft: true, transitTime: 0.35 };
    if (extra) Object.assign(p, extra);
    return p;
  }

  pokiPortal(1, '两次上层传送后回头落入刺坑窄缝', 72,
    { x: 43, y: 223 }, { x: 858, y: 216, w: 36, h: 36 },
    [{ x: 30, y: 72, w: 180, h: 144 },
      floor(30, 180, 252), floor(426, 144, 252, { id: 'center-floor' }), floor(822, 108, 252),
      floor(30, 900, 396)],
    [portal('first-entry', 192, 234, { x: 438, y: 72 }),
      portal('second-entry', 552, 234, { x: 690, y: 72 }, { actions: [
        { type: 'spikeDown', ids: ['shaft-spikes'] },
        { type: 'pitOpen', ids: ['portal-shaft'] },
        { type: 'portalConfigure', ids: ['bottom-entry'], hidden: false }] }),
      portal('bottom-entry', 624, 486, { x: 834, y: 223 }, { hidden: true })],
    [{ id: 'left-pit-spikes', x: 210, y: 384, w: 216, h: 12 },
      { id: 'right-pit-left', x: 570, y: 384, w: 36, h: 12 },
      { id: 'shaft-spikes', x: 606, y: 384, w: 36, h: 12 },
      { id: 'right-pit-right', x: 642, y: 384, w: 180, h: 12 }],
    [],
    [{ run: 'right', untilPortal: { id: 'first-entry', arrived: true } },
      { untilGroundId: 'center-floor' }, { run: 'right', untilPortal: { id: 'second-entry', arrived: true } },
      { run: 'left', dir: 'left', untilX: 618 },
      { followPortal: 'bottom-entry', untilPortal: { id: 'bottom-entry', arrived: true } },
      { run: 'right', untilX: 999 }],
    { pits: [{ id: 'portal-shaft', x: 606, y: 396, w: 36, open: false }] });

  pokiPortal(2, '等旧点移到中缝再用一次，避开下逃点', 72,
    { x: 79, y: 79 }, { x: 858, y: 288, w: 36, h: 36 },
    [{ id: 'start-ledge', x: 30, y: 108, w: 108, h: 36 },
      { id: 'second-ledge', x: 282, y: 108, w: 180, h: 36 },
      { id: 'third-ledge', x: 498, y: 108, w: 180, h: 36 },
      { x: 786, y: 72, w: 36, h: 288 },
      { id: 'right-shelf', x: 858, y: 216, w: 72, h: 36 },
      { x: 822, y: 324, w: 108, h: 36 }],
    [portal('moving-entry', 210, 378, null, { arrivals: [
        { to: { x: 438, y: 79 }, actions: [{ type: 'move', ids: ['moving-entry'], to: 506, speed: 120 }] },
        { to: { x: 654, y: 79 } }] }),
      portal('flee-entry', 480, 270, { x: 654, y: 79 }),
      portal('last-entry', 695, 378, { x: 870, y: 187 })],
    [],
    [{ when: { x: 450, xLt: 510, y: 150 }, actions: [
        { type: 'move', ids: ['flee-entry'], axis: 'y', to: 700, speed: 1900 }] },
      { when: { x: 680, y: 260 }, actions: [
        { type: 'move', ids: ['last-entry'], to: 767, speed: 360 }] }],
    [{ run: 'right', untilX: 204 },
      { followPortal: 'moving-entry', untilPortal: { id: 'moving-entry', count: 1, arrived: true } },
      { untilEntity: { id: 'moving-entry', to: 450, compare: 'gte' } },
      { followPortal: 'moving-entry', untilPortal: { id: 'moving-entry', count: 2, arrived: true } },
      { run: 'right', untilX: 694 },
      { followPortal: 'last-entry', untilPortal: { id: 'last-entry', arrived: true } },
      { run: 'left', dir: 'left', untilX: 840 },
      { untilGround: true }, { run: 'right', untilX: 999 }]);

  pokiPortal(3, '避开下层诱饵，追左移点并跨新坑', 72,
    { x: 259, y: 367 }, { x: 858, y: 360, w: 36, h: 36 },
    [{ x: 30, y: 72, w: 468, h: 180 }, { x: 498, y: 72, w: 36, h: 468 },
      { x: 606, y: 72, w: 36, h: 468 }, { x: 642, y: 0, w: 72, h: 72 },
      { x: 714, y: 72, w: 36, h: 72 }, { x: 750, y: 72, w: 72, h: 360 },
      { x: 822, y: 72, w: 36, h: 72 }, { x: 894, y: 72, w: 36, h: 72 },
      { id: 'upper-ledge', x: 30, y: 324, w: 432, h: 36 },
      { id: 'lower-ledge', x: 30, y: 396, w: 432, h: 36 },
      { id: 'step', x: 462, y: 360, w: 36, h: 36 },
      { id: 'middle-ledge', x: 642, y: 108, w: 36, h: 36 },
      { id: 'right-shelf', x: 858, y: 288, w: 72, h: 36 },
      { id: 'exit-floor', x: 822, y: 396, w: 108, h: 36 }],
    [portal('bait-entry', 156, 378, { x: 562, y: 72 }),
      portal('upper-entry', 264, 306, { x: 656, y: 79 }),
      portal('last-entry', 695, 378, { x: 872, y: 259 })],
    [],
    [{ when: { x: 420, y: 350 }, actions: [
        { type: 'platformResize', ids: ['upper-ledge'], to: 396, speed: 360 }] },
      { when: { xLt: 330, yLt: 324 }, actions: [
        { type: 'move', ids: ['upper-entry'], to: 84, speed: 360 },
        { type: 'pitOpen', ids: ['upper-gap'], bottom: 360 }] },
      { when: { x: 680, y: 260 }, actions: [
        { type: 'move', ids: ['last-entry'], to: 731, speed: 360 }] }],
    [{ run: 'right', untilX: 444 }, { run: 'right', jump: true, untilX: 473 },
      { jump: true, untilGroundId: 'step' }, { for: 0.05 },
      { run: 'left', jump: true, untilX: 392, dir: 'left' },
      { jump: true, untilGroundId: 'upper-ledge' },
      { run: 'left', untilX: 204, dir: 'left' },
      { run: 'left', jump: true, untilX: 100, dir: 'left' },
      { followPortal: 'upper-entry', untilPortal: { id: 'upper-entry', arrived: true } },
      { run: 'right', untilX: 694 },
      { followPortal: 'last-entry', untilPortal: { id: 'last-entry', arrived: true } },
      { run: 'left', dir: 'left', untilX: 840 }, { untilGround: true },
      { run: 'right', untilX: 999 }],
    { pits: [{ id: 'upper-gap', x: 138, y: 324, w: 36, bottom: 360, open: false }] });

  var repeatedArrivals = [];
  for (var repeat = 0; repeat < 6; repeat++) {
    repeatedArrivals.push({ to: { x: 43 + repeat * 72, y: 223 }, actions: [
      { type: 'move', ids: ['repeated-entry'], to: 210 + repeat * 72, speed: 360 },
      { type: 'pitMorph', ids: ['retreat-floor'], right: 30 + repeat * 72, bottom: 288, speed: 720 }
    ].concat(repeat >= 1 ? [
      { type: 'show', ids: ['lower-pad'] },
      { type: 'move', ids: ['lower-pad'], to: repeat * 72 - 42, speed: 720 },
      { type: 'portalConfigure', ids: ['return-entry'], hidden: false },
      { type: 'move', ids: ['return-entry'], to: repeat * 72 - 78, speed: 720 }
    ] : []).concat(repeat === 5 ? [
      { type: 'pitMorph', ids: ['retreat-floor'], right: 462, bottom: 288, speed: 720, delay: 0.43 },
      { type: 'move', ids: ['lower-pad'], to: 390, speed: 720, delay: 0.43 },
      { type: 'move', ids: ['return-entry'], to: 354, speed: 720, delay: 0.43 }
    ] : []) });
  }
  pokiPortal(4, '传送六次地面退走，落下后跳左回去', 180,
    { x: 43, y: 223 }, { x: 858, y: 216, w: 36, h: 36 },
    [{ x: 0, y: 252, w: 960, h: 36 },
      { id: 'lower-pad', x: -42, y: 432, w: 72, h: 36, alive: false, solid: false }],
    [portal('repeated-entry', 138, 227, null, { arrivals: repeatedArrivals }),
      portal('return-entry', 354, 414, { x: 729, y: 223 }, { hidden: true })],
    [], [],
    [{ run: 'right', untilPortal: { id: 'repeated-entry', count: 6, arrived: true } },
      { untilGroundId: 'lower-pad' },
      { run: 'left', jump: true, untilX: 348, dir: 'left' },
      { followPortal: 'return-entry', untilPortal: { id: 'return-entry', arrived: true } },
      { run: 'right', untilX: 999 }],
    { pits: [{ id: 'retreat-floor', x: 0, y: 252, w: 0, bottom: 288, open: false }] });
  LEVELS[LEVELS.length - 1].platforms[0].h = 252;
  LEVELS[LEVELS.length - 1].platforms[1].h = 252;

  pokiPortal(5, '空中窄台按右左右选点', 36,
    { x: 43, y: 79 }, { x: 894, y: 144, w: 36, h: 36 },
    [{ x: 30, y: 36, w: 36, h: 36 }, { x: 30, y: 108, w: 36, h: 288 },
      { id: 'first-block', x: 390, y: 72, w: 36, h: 36 },
      { id: 'second-block', x: 750, y: 72, w: 36, h: 36 }, floor(894, 36, 180)],
    [portal('roaming-entry', 120, 342, null, { trap: true }),
      portal('start-entry', 192, 414, { x: 405, y: 43 }, { oneUse: true, hideOnUse: true,
        actions: [{ type: 'move', ids: ['roaming-entry'], to: 480, speed: 1800 }] }),
      portal('left-entry', 336, 414, { x: 762, y: 43 }, { oneUse: true, hideOnUse: true }),
      portal('right-entry', 480, 414, { x: 403, y: 43 }, { oneUse: true, hideOnUse: true,
        actions: [{ type: 'move', ids: ['roaming-entry'], to: 696, speed: 1800 }] }),
      portal('last-left-entry', 696, 414, { x: 834, y: 187 }, { oneUse: true, hideOnUse: true,
        actions: [{ type: 'move', ids: ['roaming-entry'], to: -30, speed: 960 }] }),
      portal('final-entry', 840, 414, { x: 906, y: 151 })],
    [],
    [{ when: { portal: { id: 'start-entry', arrived: true }, y: 72 }, actions: [
        { type: 'move', ids: ['roaming-entry'], to: 336, speed: 1440 }] },
      { when: { portal: { id: 'left-entry', arrived: true }, y: 72 }, actions: [
        { type: 'move', ids: ['roaming-entry'], to: 840, speed: 1440 }] }],
    [{ run: 'right', jump: true, untilX: 186 },
      { followPortal: 'start-entry', untilPortal: { id: 'start-entry', arrived: true } },
      { untilGroundId: 'first-block' },
      { run: 'right', jump: true, untilX: 474 },
      { followPortal: 'right-entry', untilPortal: { id: 'right-entry', arrived: true } },
      { untilGroundId: 'first-block' },
      { run: 'left', jump: true, untilX: 330, dir: 'left' },
      { followPortal: 'left-entry', untilPortal: { id: 'left-entry', arrived: true } },
      { untilGroundId: 'second-block' },
      { run: 'left', jump: true, untilX: 690, dir: 'left' },
      { followPortal: 'last-left-entry', untilPortal: { id: 'last-left-entry', arrived: true } },
      { followPortal: 'final-entry', untilPortal: { id: 'final-entry', arrived: true } },
      { run: 'right', untilX: 999 }]);
  LEVELS[LEVELS.length - 1].platforms[0].h = 396;
  LEVELS[LEVELS.length - 1].reference.parameterStatus =
    'Moving trap and wrong-first-left route observed; final warp coordinates, trap animation and exact trigger windows remain uncalibrated';

  /* ───────────────────────── 第 9 道门：人物变形 ───────────────────────── */

  function shapeButton(id, x, y, face, actions, hidden) {
    return { id: id, x: x - 10, y: face === 'up' ? y - 12 : y,
      w: 20, h: 12, kind: 'shape', face: face, once: true,
      hideOnUse: true, hidden: !!hidden, enabled: !hidden, actions: actions };
  }
  function shape(width, height, duration) {
    return { type: 'resize', width: width, height: height, duration: duration };
  }
  function pokiScale(stage, name, start, exit, geometry, sensors, spikes, pads, pits, events, route) {
    LEVELS.push({
      id: '1-9-' + stage, chapter: 1, doorNo: 9, stage: stage, name: name,
      theme: 'poki-reference', retryOnInput: true, doorRequiresGround: true, autoJump: true,
      shapeAnimation: true, hazardInset: 4, referenceColors: { background: '#ccb67d', solid: '#a24728' },
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-24',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        parameterStatus: 'Size targets, tween anchors/durations, spike schedules and collision bounds remain provisional',
        readyFor1To1: false },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
        gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: start, door: exit,
      platforms: [{ id: 'room-left', x: 0, y: 0, w: 30, h: 540 },
        { id: 'room-right', x: 930, y: 0, w: 30, h: 540 }].concat(geometry),
      sensors: sensors, spikes: spikes, pads: pads, pits: pits, events: events,
      route: route, routeTimeout: 24
    });
  }
  pokiScale(1, '先抢过顶刺，再缩矮穿柱，最后抢在长满前进门',
    { x: 115, y: 259 }, { x: 894, y: 360, w: 36, h: 36 },
    [{ x: 30, y: 0, w: 252, h: 180 }, { x: 282, y: 0, w: 144, h: 144 },
      { x: 426, y: 0, w: 72, h: 360 }, floor(30, 360, 288), floor(390, 540, 396)],
    [shapeButton('tall-button', 48, 288, 'up', [shape(12, 100, 1.3)]),
      shapeButton('short-button', 354, 144, 'down', [shape(12, 15, 0.25)]),
      shapeButton('giant-button', 552, 396, 'up', [shape(6, 351, 2.2)])],
    [{ id: 'low-ceiling', x: 138, y: 180, w: 144, h: 12, dir: 'down' },
      { id: 'drop-edge', x: 390, y: 384, w: 36, h: 12 },
      { id: 'column-tip', x: 426, y: 360, w: 72, h: 12, dir: 'down' },
      { id: 'giant-side', x: 882, y: 36, w: 48, h: 36, dir: 'left' }],
    [], [], [],
    [{ run: 'left', untilSensor: 'tall-button' }, { run: 'right', untilX: 337 },
      { jump: true, untilSensor: 'short-button' }, { for: 0.3 },
      { run: 'right', untilX: 999 }]);

  pokiScale(2, '放大碰顶，缩小跨坑，再回跳恢复尺寸',
    { x: 151, y: 403 }, { x: 894, y: 396, w: 36, h: 36 },
    [{ x: 30, y: 0, w: 900, h: 72 }, { x: 30, y: 72, w: 36, h: 108 },
      { x: 30, y: 180, w: 108, h: 36 },
      { x: 858, y: 0, w: 72, h: 360 }, floor(30, 216, 432, { id: 'left-floor' }),
      floor(282, 360, 432, { id: 'middle-floor', alive: false, solid: false }),
      floor(678, 252, 432)],
    [shapeButton('grow-left', 48, 432, 'up', [shape(68, 175, 0.6)]),
      shapeButton('tiny-ceiling', 120, 216, 'down', [shape(3, 7, 0.45),
        { type: 'show', ids: ['middle-floor'] }, { type: 'pitOpen', ids: ['left-gap'] }]),
      shapeButton('grow-right', 696, 432, 'up', [shape(136, 351, 1.1),
        { type: 'show', ids: ['restore-middle'] }]),
      shapeButton('restore-middle', 462, 432, 'up', [shape(12, 29, 0.35)], true)],
    [{ id: 'upper-spikes', x: 66, y: 72, w: 792, h: 12, dir: 'down' }],
    [], [{ id: 'left-gap', x: 102, y: 432, w: 36, open: false }], [],
    [{ run: 'left', untilSensor: 'grow-left' }, { run: 'right', untilX: 91 },
      { jump: true, untilSensor: 'tiny-ceiling' }, { run: 'right', untilX: 150 }, { for: 0.5 },
      { run: 'right', untilX: 224 }, { run: 'right', jump: true, untilX: 300 },
      { for: 0.25 }, { run: 'right', untilX: 626 },
      { run: 'right', jump: true, untilX: 685 }, { untilSensor: 'grow-right' },
      { run: 'left', jump: true, untilSensor: 'restore-middle' },
      { for: 0.4 }, { run: 'right', untilX: 622 },
      { run: 'right', jump: true, untilX: 700 }, { for: 0.25 },
      { run: 'right', untilX: 999 }]);

  pokiScale(3, '变窄落井，回程开坑，变宽跳三根横线',
    { x: 115, y: 187 }, { x: 858, y: 72, w: 36, h: 36 },
    [{ x: 30, y: 0, w: 252, h: 72 }, { x: 30, y: 216, w: 252, h: 72 },
      { x: 174, y: 180, w: 36, h: 36 }, { x: 210, y: 144, w: 36, h: 72 },
      { x: 246, y: 108, w: 36, h: 108 }, { x: 318, y: 0, w: 36, h: 288 },
      { x: 354, y: 0, w: 576, h: 36 }, { x: 30, y: 396, w: 756, h: 72, id: 'lower-floor' },
      floor(0, 246, 468), { x: 786, y: 108, w: 144, h: 36 }],
    [shapeButton('narrow-top', 48, 216, 'up', [shape(3, 29, 0.45)]),
      shapeButton('wide-bottom', 48, 396, 'up', [shape(112, 29, 0.7),
        { type: 'show', ids: ['first-line'] }]),
      shapeButton('restore-top', 804, 108, 'up', [Object.assign(shape(12, 29, 0.35), { anchor: 'feet-right' })]),
      { id: 'unobserved-wall', x: 918, y: 332, w: 12, h: 20, face: 'left', kind: 'shape', enabled: false }],
    [{ id: 'shaft-side', x: 282, y: 144, w: 22, h: 36, dir: 'right' }],
    [spring('first-line', 498, 396, { requiresJump: true, alive: false, solid: false }),
      spring('second-line', 606, 288, { requiresJump: true, baseH: 36 }),
      spring('third-line', 714, 180, { requiresJump: true, baseH: 36 })],
    [{ id: 'return-gap', x: 246, y: 396, w: 144, open: false }],
    [{ when: { groundId: 'lower-floor', xLt: 390 }, actions: [{ type: 'pitOpen', ids: ['return-gap'] }] }],
    [{ run: 'left', untilSensor: 'narrow-top' }, { for: 0.5 },
      { run: 'right', jump: true, untilX: 307 }, { untilGroundId: 'lower-floor' },
      { run: 'left', dir: 'left', jump: true, untilX: 208 }, { for: 0.2 },
      { run: 'left', untilSensor: 'wide-bottom' }, { for: 0.75 },
      { run: 'right', jump: true, untilBounce: { id: 'third-line', count: 1 } },
      { run: 'left', dir: 'left', jump: true, untilX: 657 },
      { jump: true, untilY: { compare: 'lte', to: 79 } },
      { run: 'right', jump: true, untilSensor: 'restore-top' },
      { for: 0.4 }, { run: 'right', untilX: 999 }]);

  var scaleStairSpikes = [
    { id: 'late-floor', x: 30, y: 420, w: 504, h: 12, hidden: true }
  ];
  [534, 642, 750, 858].forEach(function (x, i) {
    scaleStairSpikes.push({ id: 'late-step-' + i, x: x, y: 384 - i * 36, w: 36, h: 12, hidden: true });
  });
  pokiScale(4, '两次加宽，跳回左长台，身后阶梯长刺',
    { x: 510, y: 403 }, { x: 66, y: 216, w: 36, h: 36 },
    [{ x: 30, y: 0, w: 900, h: 216 }, { x: 30, y: 252, w: 432, h: 36, id: 'exit-ledge' },
      floor(30, 540, 432), { x: 534, y: 396, w: 36, h: 36 },
      { x: 642, y: 360, w: 36, h: 36 }, { x: 750, y: 324, w: 36, h: 36 },
      { x: 858, y: 288, w: 36, h: 36 }],
    [shapeButton('wide-first', 444, 432, 'up', [shape(100, 29, 1.5)]),
      shapeButton('wide-second', 876, 288, 'up', [shape(315, 29, 0.7)])],
    scaleStairSpikes, [], [],
    [{ when: { sensor: 'wide-second', elapsed: 0.7 }, actions: [{ type: 'spikeUp', ids: ['late-floor'] }] },
      { when: { sensor: 'wide-second', elapsed: 1.2 }, actions: [{ type: 'spikeUp', ids: ['late-step-0'] }] },
      { when: { sensor: 'wide-second', elapsed: 1.6 }, actions: [{ type: 'spikeUp', ids: ['late-step-1'] }] },
      { when: { sensor: 'wide-second', elapsed: 2 }, actions: [{ type: 'spikeUp', ids: ['late-step-2'] }] },
      { when: { sensor: 'wide-second', elapsed: 2.4 }, actions: [{ type: 'spikeUp', ids: ['late-step-3'] }] }],
    [{ run: 'left', untilSensor: 'wide-first' },
      { run: 'right', jump: true, untilSensor: 'wide-second' },
      { run: 'left', jump: true, untilGroundId: 'exit-ledge' },
      { run: 'left', dir: 'left', untilX: -999 }]);
  LEVELS[LEVELS.length - 1].wideSupportScale = 1.8;
  LEVELS[LEVELS.length - 1].reference.parameterStatus +=
    '; wide running foot support uses a provisional 1.8 multiplier inferred from visible 315/566 bounds';

  pokiScale(5, '缩小落井，中左右顶按钮，弹回上井',
    { x: 331, y: 259 }, { x: 606, y: 252, w: 36, h: 36 },
    [{ x: 0, y: 0, w: 282, h: 540 }, { x: 678, y: 0, w: 282, h: 540 },
      { x: 282, y: 0, w: 396, h: 216 }, { x: 282, y: 216, w: 108, h: 36 },
      { x: 606, y: 216, w: 72, h: 36 },
      { x: 282, y: 288, w: 126, h: 36 }, { id: 'entry-gate', x: 408, y: 288, w: 18, h: 36 },
      { x: 426, y: 288, w: 108, h: 36 }, { id: 'exit-gate', x: 534, y: 288, w: 36, h: 36 },
      { x: 570, y: 288, w: 108, h: 36 },
      { x: 282, y: 324, w: 72, h: 72 }, { x: 606, y: 324, w: 72, h: 72 },
      floor(282, 396, 396)],
    [shapeButton('small-entry', 300, 288, 'up', [shape(6, 15, 0.8),
        { type: 'hide', ids: ['entry-gate'] }, { type: 'show', ids: ['middle-top'] }]),
      shapeButton('middle-top', 480, 324, 'down', [shape(24, 15, 0.5),
        { type: 'show', ids: ['left-top'], delay: 0.3 }, { type: 'spikeUp', ids: ['room-left-spike', 'room-right-spike'] }], true),
      shapeButton('left-top', 444, 324, 'down', [shape(112, 20, 0.8),
        { type: 'show', ids: ['right-top'], delay: 0.3 }], true),
      shapeButton('right-top', 516, 324, 'down', [shape(12, 29, 0.4),
        { type: 'hide', ids: ['exit-gate'] }, { type: 'show', ids: ['exit-line'] }], true)],
    [{ id: 'upper-tip', x: 354, y: 252, w: 36, h: 12, dir: 'down' },
      { id: 'room-left-spike', x: 354, y: 360, w: 12, h: 36, dir: 'right', hidden: true },
      { id: 'room-right-spike', x: 594, y: 360, w: 12, h: 36, dir: 'left', hidden: true }],
    [spring('exit-line', 534, 396, { requiresJump: true, alive: false, solid: false })],
    [], [],
    [{ run: 'left', untilSensor: 'small-entry' }, { for: 0.85 },
      { run: 'right', untilX: 411 }, { untilGround: true },
      { run: 'right', untilX: 474 }, { jump: true, untilSensor: 'middle-top' },
      { for: 0.55 }, { run: 'left', dir: 'left', untilX: 432 },
      { jump: true, untilSensor: 'left-top' }, { for: 0.85 },
      { run: 'right', untilX: 416 }, { jump: true, untilSensor: 'right-top' }, { for: 0.45 },
      { run: 'right', untilX: 546 }, { jump: true, untilY: { compare: 'lte', to: 252 } },
      { run: 'right', untilX: 999 }]);

  /* ───────────────────────── 第 10 道门：会移动的门 ───────────────────────── */

  LEVELS.push({
    id: '1-10-1', chapter: 1, doorNo: 10, stage: 1,
    name: '追门两次后折返避追刺',
    theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
    shapeAnimation: true, referenceColors: { background: '#f48b7c', solid: '#844934' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil',
      build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
      observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
      mechanicVerified: true, originalSolutionVerified: true,
      uncertainties: 'Door trigger bounds, disappearance, return spike timing and physics need calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
      gravity: 4000, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 223, y: 331 },
    door: { x: 462, y: 324, w: 36, h: 36 },
    platforms: [
      { id: 'room-left', x: 0, y: 0, w: 102, h: 540 },
      { id: 'room-right', x: 858, y: 0, w: 102, h: 540 },
      { id: 'room-ceiling', x: 102, y: 0, w: 756, h: 252 },
      floor(102, 756, 360, { id: 'room-floor' })
    ],
    spikes: [
      { id: 'first-door-spike', x: 462, y: 348, w: 36, h: 12, hidden: true },
      { id: 'second-door-spike', x: 570, y: 348, w: 36, h: 12, hidden: true }
    ],
    events: [
      { when: { x: 402 }, actions: [
        { type: 'doorMove', to: 570, speed: 360 },
        { type: 'spikeUp', ids: ['first-door-spike'] }
      ] },
      { when: { x: 510 }, actions: [
        { type: 'doorMove', to: 678, speed: 360 },
        { type: 'spikeUp', ids: ['second-door-spike'] }
      ] },
      { when: { x: 606 }, actions: [
        { type: 'doorHide' },
        { type: 'doorMove', to: 210, speed: 99999, delay: 0.18 },
        { type: 'doorShow', delay: 0.25 }
      ] },
      { when: { afterEvent: 2, xLt: 420 }, actions: [
        { type: 'move', ids: ['first-door-spike'], to: 246, speed: 360 }
      ] }
    ],
    route: [
      { run: 'right', untilX: 422 },
      { run: 'right', jump: true, untilX: 526 }, { for: 0.03 },
      { run: 'right', jump: true, for: 0.27 },
      { run: 'right', untilX: 810 }, { for: 0.12 },
      { run: 'left', dir: 'left', untilX: 633 },
      { run: 'left', jump: true, dir: 'left', untilX: 527 }, { for: 0.03 },
      { run: 'left', jump: true, for: 0.27 },
      { run: 'left', dir: 'left', untilX: 0 }
    ]
  });

  (function () {
    var roofs = [534, 462, 390, 318, 246, 174, 102];
    var platforms = [
      { id: 'room-left', x: 0, y: 0, w: 102, h: 540 },
      { id: 'room-right', x: 858, y: 0, w: 102, h: 540 },
      { id: 'room-ceiling', x: 102, y: 0, w: 756, h: 216 },
      floor(102, 756, 360, { id: 'room-floor' })
    ];
    var events = [], route = [{ run: 'left', dir: 'left', untilX: 621 }, { for: 0.03 }];
    roofs.forEach(function (x, i) {
      platforms.push({ id: 'door-roof-' + x, kind: 'door', x: x, y: 324, w: 36, h: 36,
        alive: i === 0, solid: i === 0 });
      route.push({ run: 'left', dir: 'left', jump: true, untilX: x + 12 },
        { jump: true, untilGroundId: 'door-roof-' + x }, { for: 0.03 });
      if (i < roofs.length - 1) events.push({
        when: { groundId: 'door-roof-' + x },
        actions: [{ type: 'show', ids: ['door-roof-' + roofs[i + 1]] }]
      });
    });
    events.push({ when: { groundId: 'door-roof-102' }, actions: [
      { type: 'doorShow' },
      { type: 'move', ids: roofs.map(function (x) { return 'door-roof-' + x; }),
        axis: 'y', to: 360, speed: 8 }
    ] });
    roofs.slice(0, -1).reverse().forEach(function (x) {
      route.push({ run: 'right', jump: true, untilX: x + 6 },
        { jump: true, untilGroundId: 'door-roof-' + x }, { for: 0.03 });
    });
    route.push({ run: 'right', jump: true, untilX: 642 }, { run: 'right', untilX: 999 });
    LEVELS.push({
      id: '1-10-2', chapter: 1, doorNo: 10, stage: 2,
      name: '踩门顶去最左再趁下沉折返',
      theme: 'poki-reference', doorRequiresGround: true, retryOnInput: true,
      shapeAnimation: true, referenceColors: { background: '#f48b7c', solid: '#844934' },
      referenceDoorFloor: 360,
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
        observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        uncertainties: 'Appearance/contact bounds, sink speed 8 and physics remain local calibration.'
      },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
        gravity: 4000, maxFall: 1900, acceleration: 10000, friction: 10000 },
      spawn: { x: 798, y: 331 },
      door: { x: 786, y: 324, w: 36, h: 36, hidden: true },
      platforms: platforms,
      spikes: [{ id: 'long-spike-strip', x: 102, y: 348, w: 504, h: 12 }],
      events: events, route: route
    });
  })();

  LEVELS.push({
    id: '1-10-3', chapter: 1, doorNo: 10, stage: 3,
    name: '蛇形长廊后跃刺追门',
    theme: 'poki-reference', retryOnInput: true,
    shapeAnimation: true, referenceColors: { background: '#f48b7c', solid: '#844934' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil',
      build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
      observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
      mechanicVerified: true, originalSolutionVerified: true,
      uncertainties: 'Door speed/start, spike trigger, physics and the observed exit-face transition need calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
      gravity: 4000, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 474, y: 43 },
    door: { x: 354, y: 396, w: 36, h: 36 },
    platforms: [
      { id: 'room-left', x: 0, y: 0, w: 102, h: 540 },
      { id: 'room-right', x: 858, y: 0, w: 102, h: 540 },
      { id: 'room-ceiling', x: 102, y: 0, w: 756, h: 36 },
      { id: 'spawn-left', x: 102, y: 36, w: 360, h: 36 },
      { id: 'first-divider', x: 102, y: 72, w: 720, h: 36 },
      { id: 'second-divider', x: 138, y: 144, w: 720, h: 36 },
      { id: 'third-divider', x: 102, y: 216, w: 720, h: 36 },
      { id: 'fourth-divider', x: 138, y: 288, w: 720, h: 36 },
      floor(102, 756, 432, { id: 'room-floor' })
    ],
    spikes: [
      { id: 'middle-floor-spike', x: 462, y: 420, w: 36, h: 12, hidden: true },
      { id: 'exit-spike-strip', x: 678, y: 420, w: 180, h: 12 }
    ],
    events: [
      { when: { input: true }, actions: [{ type: 'doorMove', to: 678, speed: 40 }] },
      { when: { y: 360, x: 414 }, actions: [{ type: 'spikeUp', ids: ['middle-floor-spike'] }] }
    ],
    route: [
      { run: 'right', untilGroundId: 'second-divider' },
      { run: 'left', dir: 'left', untilGroundId: 'third-divider' },
      { run: 'right', untilGroundId: 'fourth-divider' },
      { run: 'left', dir: 'left', untilGroundId: 'room-floor' },
      { run: 'right', untilX: 428 },
      { run: 'right', jump: true, untilX: 523 },
      { jump: true, untilGroundId: 'room-floor' }, { for: 0.03 },
      { run: 'right', untilX: 644 },
      { run: 'right', jump: true, untilX: 690 },
      { jump: true, for: 0.5 }
    ]
  });

  LEVELS.push({
    id: '1-10-4', chapter: 1, doorNo: 10, stage: 4,
    name: '自动弹门顶后跃向右岸',
    theme: 'poki-reference', retryOnInput: true, doorRequiresGround: true,
    shapeAnimation: true, referenceColors: { background: '#f48b7c', solid: '#844934' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil',
      build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
      observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
      mechanicVerified: true, originalSolutionVerified: true,
      uncertainties: 'Bounce power 1040, carrier speed 168, drop x738 and physics are local calibration. Exit-face transition remains unbuilt.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
      gravity: 4000, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 115, y: 115 },
    door: { x: 894, y: 360, w: 36, h: 36, hidden: true },
    platforms: [
      { id: 'room-left', x: 0, y: 0, w: 66, h: 540 },
      { id: 'room-right', x: 930, y: 0, w: 30, h: 540 },
      { id: 'room-ceiling', x: 66, y: 0, w: 864, h: 72 },
      floor(66, 216, 144, { id: 'high-left-floor' }),
      floor(858, 72, 396, { id: 'right-bank' }),
      { id: 'carrier-door', kind: 'door', x: 282, y: 360, w: 36, h: 36, bouncePower: 1040 },
      { id: 'carrier-base', x: 282, y: 396, w: 36, h: 36 }
    ],
    events: [
      { when: { bounce: { id: 'carrier-door' } }, actions: [
        { type: 'move', ids: ['carrier-door', 'carrier-base'], to: 738, speed: 168 }
      ] },
      { when: { entityAt: { id: 'carrier-door', to: 738 } }, actions: [
        { type: 'drop', ids: ['carrier-door', 'carrier-base'] }, { type: 'doorShow' }
      ] }
    ],
    route: [
      { run: 'right', untilX: 292 },
      { followPlatform: 'carrier-door', untilBounce: { id: 'carrier-door', count: 6 } },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '1-10-5', chapter: 1, doorNo: 10, stage: 5,
    name: '控制门跳刺回到角色',
    theme: 'poki-reference', controlDoor: true, retryOnInput: true, doorRequiresGround: true,
    referenceSpikeSteps: true,
    referenceColors: { background: '#f48b7c', solid: '#844934' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil',
      build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
      observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
      mechanicVerified: true, originalSolutionVerified: true,
      uncertainties: 'Door movement/collision physics remain calibrated locally; exit-face and world-map transition are unbuilt.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
      gravity: 4000, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 150, y: 331 },
    door: { id: 'controlled-door', x: 786, y: 324, w: 36, h: 36 },
    platforms: [
      { id: 'room-left', x: 0, y: 0, w: 102, h: 540 },
      { id: 'room-right', x: 858, y: 0, w: 102, h: 540 },
      { id: 'room-ceiling', x: 102, y: 0, w: 756, h: 72 },
      floor(138, 684, 360, { id: 'room-floor' })
    ],
    spikes: [{ id: 'middle-spike', x: 570, y: 348, w: 36, h: 12 }],
    route: [
      { run: 'left', untilEntity: { id: 'controlled-door', compare: 'lte', to: 638 } },
      { run: 'left', jump: true, untilEntity: { id: 'controlled-door', compare: 'lte', to: 520 } },
      { run: 'left', untilEntity: { id: 'controlled-door', compare: 'lte', to: 0 } }
    ]
  });

  /* ───────────────────────── 第 11 道门：圆形锯齿 ───────────────────────── */

  function pokiSaw(stage, name, data) {
    var level = {
      id: '1-11-' + stage, chapter: 1, doorNo: 11, stage: stage, name: name,
      theme: 'poki-reference', shapeAnimation: true, retryOnInput: true, doorRequiresGround: true,
      referenceColors: { background: '#f9be77', solid: '#724f3a' },
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
        observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true, exactFidelityVerified: false
      },
      // y(x)来自第3关可见跳弧；加上本地半隐式积分的半步补偿，非原引擎常量。
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 893.41684546,
        gravity: 8569.11870782, maxFall: 1000, acceleration: 10000, friction: 10000 },
      spawn: { x: 142, y: 331 }, door: { x: 822, y: 324, w: 36, h: 36 }
    };
    Object.keys(data).forEach(function (key) { level[key] = data[key]; });
    LEVELS.push(level);
  }
  function sawRoom(leftFloor, floorWidth) {
    return [
      { x: 0, y: 0, w: 30, h: 540 }, { x: 930, y: 0, w: 30, h: 540 },
      { x: 30, y: 0, w: 900, h: 36 },
      { x: leftFloor, y: 360, w: floorWidth, h: 108 }
    ];
  }
  // 原作锯轮会自动来回；越过后停住，再变大从背后追来。
  pokiSaw(1, '越过停锯后大锯追来', {
    platforms: sawRoom(66, 828),
    saws: [{ id: 'floor-saw', x: 480, y: 360, r: 18,
      motion: { from: 282, to: 678, speed: 360, auto: true, pingpong: true } }],
    events: [
      { when: { overEntity: 'floor-saw' }, actions: [
        { type: 'stop', ids: ['floor-saw'] },
        { type: 'sawGrow', ids: ['floor-saw'], r: 38, speed: 160, delay: 0.28 },
        { type: 'move', ids: ['floor-saw'], to: 858, speed: 660, pingpong: false, delay: 0.5 }
      ] }
    ],
    route: [
      { run: 'right', untilRelative: { id: 'floor-saw', compare: 'gte', to: -90 } },
      { run: 'right', jump: true, for: 0.35 },
      { run: 'right', untilX: 999 }
    ]
  });
  pokiSaw(2, '停锯再从背后高速冲刺', {
    platforms: sawRoom(102, 756),
    saws: [{ id: 'floor-saw', x: 318, y: 360, r: 18,
      motion: { to: 426, speed: 340, auto: true, pingpong: true } }],
    events: [
      { when: { overEntity: 'floor-saw' }, actions: [{ type: 'stop', ids: ['floor-saw'] }] },
      { when: { afterEvent: 0, x: 564 }, actions: [
        { type: 'move', ids: ['floor-saw'], to: 822, speed: 1060, pingpong: false }
      ] },
      { when: { entityAt: { id: 'floor-saw', to: 738, compare: 'gte' }, afterEvent: 1 },
        actions: [{ type: 'sawShrink', ids: ['floor-saw'], r: 9, speed: 1000 }] },
      { when: { entityAt: { id: 'floor-saw', to: 822 }, afterEvent: 1 }, actions: [
        { type: 'position', ids: ['floor-saw'], x: 694 },
        { type: 'sawGrow', ids: ['floor-saw'], r: 64, speed: 145 }
      ] }
    ],
    route: [
      { run: 'right', untilX: 264 },
      { untilEntity: { id: 'floor-saw', compare: 'gte', to: 412, movingRight: true } },
      { run: 'right', untilX: 310 }, { run: 'right', jump: true, for: 0.34 },
      { run: 'right', untilX: 636 }, { run: 'right', jump: true, for: 0.34 },
      { run: 'right', untilX: 999 }
    ]
  });
  pokiSaw(3, '靠近缩锯稍后暴长左移', {
    spawn: { x: 70, y: 259 }, door: { x: 858, y: 252, w: 36, h: 36 },
    // 右下弹板外观已量到；支路弹跳行为尚未在原作实测，暂只画可见横条与底座。
    referenceDecorations: [
      { x: 786, y: 389, w: 36, h: 2 }, { x: 800, y: 391, w: 8, h: 5 }
    ],
    platforms: [
      { x: 0, y: 0, w: 30, h: 540 }, { x: 930, y: 0, w: 30, h: 540 },
      { x: 30, y: 0, w: 900, h: 36 },
      floor(0, 138, 288), { x: 174, y: 288, w: 612, h: 72 },
      floor(138, 684, 396), floor(822, 138, 288)
    ],
    saws: [{ id: 'middle-saw', x: 480, y: 288, r: 18 }],
    events: [
      { when: { time: 0.05 }, actions: [{ type: 'sawGrow', ids: ['middle-saw'], r: 64, speed: 100 }] },
      { when: { x: 336 }, actions: [
        { type: 'sawShrink', ids: ['middle-saw'], r: 18, speed: 200 },
        { type: 'sawGrow', ids: ['middle-saw'], r: 134, speed: 380, delay: 0.85 },
        { type: 'move', ids: ['middle-saw'], to: 174, speed: 240, delay: 1.6 }
      ] }
    ],
    route: [
      { run: 'right', untilX: 108 }, { run: 'right', jump: true, for: 0.35 },
      { run: 'right', untilX: 330 },
      { untilEntity: { id: 'middle-saw', axis: 'r', to: 18 } },
      { run: 'right', untilX: 427 }, { run: 'right', jump: true, for: 0.35 },
      { run: 'right', untilX: 757 }, { run: 'right', jump: true, untilX: 841 },
      { jump: true, untilGround: true },
      { run: 'right', untilX: 999 }
    ]
  });
  // 地形为三层蛇形窄廊，两组横条从下方可跳穿，上方可落脚。
  pokiSaw(4, '下井换边爬梯躲伏击', {
    spawn: { x: 106, y: 43 }, door: { x: 858, y: 396, w: 36, h: 36 },
    platforms: [
      { x: 0, y: 0, w: 960, h: 36 }, { x: 0, y: 36, w: 30, h: 36 },
      { x: 210, y: 36, w: 750, h: 72 }, { x: 0, y: 72, w: 138, h: 360 },
      { x: 210, y: 108, w: 36, h: 288 },
      { x: 282, y: 144, w: 324, h: 108 },
      { x: 246, y: 288, w: 288, h: 108 },
      { x: 570, y: 144, w: 36, h: 288 },
      { x: 642, y: 108, w: 318, h: 216 },
      { x: 930, y: 324, w: 30, h: 108 }, floor(0, 960, 432)
    ].concat([288, 324, 360, 396].map(function (y, i) {
      return { id: 'right-bar-' + i, x: 534, y: y, w: 36, h: 4, oneWay: true, kind: 'ladder' };
    }), [144, 180, 216, 252].map(function (y, i) {
      return { id: 'left-bar-' + i, x: 246, y: y, w: 36, h: 4, oneWay: true, kind: 'ladder' };
    })),
    saws: [
      { id: 'shaft-upper', x: 210, y: 144, r: 28 },
      { id: 'shaft-lower', x: 138, y: 342, r: 28 },
      { id: 'ladder-ambush', x: 606, y: 342, r: 28, alive: false },
      { id: 'upper-wall', x: 578, y: 180, r: 28, alive: false },
      { id: 'exit-saw', x: 714, y: 432, r: 18, alive: false }
    ],
    events: [
      { when: { input: true }, actions: [
        { type: 'move', ids: ['shaft-upper'], to: 138, speed: 500 },
        { type: 'move', ids: ['shaft-lower'], to: 210, speed: 500 }
      ] },
      { when: { x: 528, yLt: 275, afterEvent: 0 }, actions: [
        { type: 'show', ids: ['ladder-ambush'] },
        { type: 'move', ids: ['ladder-ambush'], to: 570, speed: 180 },
        { type: 'move', ids: ['ladder-ambush'], axis: 'y', to: 270, speed: 360, delay: 0.2 }
      ] },
      { when: { x: 606, y: 212, afterEvent: 1 }, actions: [
        { type: 'show', ids: ['upper-wall'] },
        { type: 'move', ids: ['upper-wall'], to: 606, speed: 180 }
      ] },
      { when: { x: 646, y: 340 }, actions: [{ type: 'show', ids: ['exit-saw'] }] }
    ],
    route: [
      { run: 'right', untilX: 191 },
      { untilY: { to: 204 } }, { run: 'left', dir: 'left', untilX: 138 },
      { untilGround: true }, { run: 'right', untilX: 544 }, { for: 0.05 },
      { jump: true, untilGroundId: 'right-bar-3' }, { for: 0.06 },
      { jump: true, untilGroundId: 'right-bar-2' }, { for: 0.06 },
      { jump: true, untilGroundId: 'right-bar-1' }, { for: 0.06 },
      { jump: true, untilY: { compare: 'lte', to: 259 } },
      { run: 'left', dir: 'left', untilX: 254 }, { for: 0.06 },
      { jump: true, untilGroundId: 'left-bar-3' }, { for: 0.06 },
      { jump: true, untilGroundId: 'left-bar-2' }, { for: 0.06 },
      { jump: true, untilGroundId: 'left-bar-1' }, { for: 0.06 },
      { jump: true, untilY: { compare: 'lte', to: 115 } },
      { run: 'right', untilX: 662 }, { untilGround: true },
      { run: 'right', jump: true, for: 0.35 }, { run: 'right', untilX: 999 }
    ],
    routeTimeout: 25
  });
  pokiSaw(5, '上层折返落到下层载轮', {
    doorRequiresGround: false,
    spawn: { x: 142, y: 115 }, door: { x: 858, y: 396, w: 36, h: 36 },
    platforms: [
      { x: 0, y: 0, w: 174, h: 108 }, { x: 0, y: 144, w: 210, h: 252 },
      floor(0, 210, 432), { x: 174, y: 0, w: 612, h: 36 },
      { x: 786, y: 0, w: 174, h: 180 },
      { x: 786, y: 216, w: 174, h: 144 },
      { x: 930, y: 360, w: 30, h: 36 }, floor(822, 138, 432)
    ],
    saws: [
      { id: 'upper-wheel', x: -72, y: 162, r: 38, support: true, supportInset: 2, alive: false },
      { id: 'middle-wheel', x: 1032, y: 234, r: 38, support: true, supportInset: 2, alive: false },
      { id: 'lower-wheel', x: -72, y: 450, r: 38, support: true, supportInset: 2, alive: false }
    ],
    events: [
      { when: { x: 184 }, actions: [
        { type: 'show', ids: ['upper-wheel'] },
        { type: 'move', ids: ['upper-wheel'], to: 750, speed: 280 },
        { type: 'show', ids: ['middle-wheel'], delay: 1.45 },
        { type: 'move', ids: ['middle-wheel'], to: -72, speed: 480, delay: 1.45 },
        { type: 'show', ids: ['lower-wheel'], delay: 2.65 },
        { type: 'move', ids: ['lower-wheel'], to: 1032, speed: 360, delay: 2.65 }
      ] },
      { when: { entityAt: { id: 'upper-wheel', to: 750 } },
        actions: [{ type: 'move', ids: ['upper-wheel'], to: -72, speed: 320 }] }
    ],
    route: [
      { run: 'right', untilX: 190 },
      { untilEntity: { id: 'upper-wheel', compare: 'gte', to: 116 } },
      { jump: true, untilGroundId: 'upper-wheel' },
      { untilRelative: { id: 'lower-wheel', compare: 'lte', to: 107 },
        note: '上层折返后，下层轮位于玩家左侧约百像素。' },
      { run: 'right', for: 0.06 }, { untilGroundId: 'lower-wheel' },
      { untilX: 795 }, { run: 'right', untilX: 999 }
    ],
    routeTimeout: 20
  });

  /* 第12门：指定Poki五关的可见实玩。触发阈值和物理仍是重建参数。 */
  function pokiFlappy(stage, name, data) {
    var level = {
      id: '1-12-' + stage, chapter: 1, doorNo: 12, stage: stage, name: name,
      theme: 'poki-reference', retryOnInput: true, doorRequiresGround: false,
      referenceColors: { background: '#f49e7c', solid: '#624c40' },
      reference: {
        url: 'https://poki.com/zh/g/level-devil', build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
        observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true, exactFidelityVerified: false
      },
      flight: { direction: 1, playerW: 20, playerH: 24, transformOffsetX: 10, flapSpeed: 1043.1516731140653 },
      physics: { playerW: 11, playerH: 29, runSpeed: 333.3333333333, jumpSpeed: 1092.46707615,
        gravity: 11835.696728486208, maxFall: 2200, acceleration: 10000, friction: 10000 },
      routeTimeout: 30
    };
    Object.keys(data).forEach(function (key) { level[key] = data[key]; });
    LEVELS.push(level);
  }
  function flightButton(id, cx, cy, actions, extra) {
    var button = { id: id, x: cx - 14, y: cy - 14, w: 28, h: 28, r: 14,
      kind: 'flightbutton', hideOnUse: true, actions: [{ type: 'flightTurn' }].concat(actions || []) };
    Object.keys(extra || {}).forEach(function (key) { button[key] = extra[key]; });
    return button;
  }
  pokiFlappy(1, '飞向门台时出口抬高', {
    spawn: { x: 79, y: 331 }, door: { x: 858, y: 324, w: 36, h: 36 },
    platforms: [
      { x: 0, y: 0, w: 960, h: 36 }, { x: 0, y: 36, w: 30, h: 504 },
      { x: 0, y: 360, w: 102, h: 36 }, { id: 'exit-base', x: 822, y: 360, w: 108, h: 36 }
    ],
    events: [{ when: { x: 700 }, actions: [
      { type: 'move', ids: ['exit-base'], axis: 'y', to: 252, speed: 900 },
      { type: 'doorMove', toY: 216, speed: 900 }
    ] }],
    route: [{ flapAtY: 340, untilX: 620 }, { flapAtY: 229, untilX: 999 }]
  });
  pokiFlappy(2, '三次碰壁转向后回左门', {
    spawn: { x: 81, y: 79 }, door: { x: 30, y: 216, w: 36, h: 36 },
    platforms: [
      { x: 0, y: 0, w: 960, h: 36 }, { x: 0, y: 252, w: 30, h: 144 },
      { x: 30, y: 252, w: 72, h: 36 }, { id: 'spawn-column', x: 66, y: 108, w: 36, h: 180 },
      { x: 750, y: 144, w: 36, h: 36 }, { x: 750, y: 252, w: 36, h: 36 },
      { x: 750, y: 360, w: 36, h: 36 }
    ],
    sensors: [
      flightButton('right-middle', 750, 270, [{ type: 'show', ids: ['left-low'] }]),
      flightButton('left-low', 30, 342, [
        { type: 'move', ids: ['spawn-column'], axis: 'y', to: 252, speed: 900 },
        { type: 'platformResize', ids: ['spawn-column'], axis: 'h', to: 36, speed: 900 },
        { type: 'show', ids: ['right-high'] }
      ], { hidden: true }),
      flightButton('right-high', 750, 162, [], { hidden: true })
    ],
    route: [
      { flapAtY: 275, untilSensor: 'right-middle' }, { flapAtY: 330, untilSensor: 'left-low' },
      { flapAtY: 150, untilSensor: 'right-high' }, { flapAtY: 230, untilX: -99, dir: 'left' }
    ]
  });
  pokiFlappy(3, '返程变慢夹刺且门再右移', {
    // 两条带的阶梯齿横截面取自原作可见初始图，运动位置仍由spikes控制。
    referenceSpikeProfile: {
      wide: [[0,5],[8,9],[19,9],[33,8],[44,8],[55,9],[69,9],[80,9],[91,9],[105,8],[116,9],[127,9],[141,8],[152,8],[163,9],[177,8],[188,9],[199,9],[213,8],[224,9],[235,9],[249,8],[260,8],[271,9],[285,8],[296,8],[307,8],[321,8],[332,9],[343,9],[356,9],[368,8],[379,9],[393,8],[404,8],[415,8],[429,8],[440,8],[451,9],[464,9],[476,8],[487,9],[500,9],[512,8],[523,8],[537,8],[548,8],[559,8],[572,9],[584,8],[595,9],[608,9],[619,9],[631,8],[645,8],[656,8],[667,8],[680,9],[692,8],[703,8],[716,9],[727,9],[739,8],[752,9],[763,9],[775,8],[788,9],[800,8],[811,8],[824,9],[835,9],[847,8],[860,9],[871,9],[882,9],[896,9],[908,8],[919,8],[932,9],[943,9],[955,5]],
      narrow: [[0,3],[10,4],[22,4],[35,4],[46,5],[57,5],[71,4],[82,4],[93,5],[107,4],[118,4],[130,3],[143,4],[154,4],[166,4],[179,4],[190,4],[201,5],[215,4],[226,4],[237,4],[251,4],[262,4],[274,3],[287,4],[298,4],[309,5],[323,4],[334,4],[345,4],[359,4],[370,4],[382,3],[395,4],[406,4],[417,4],[431,4],[442,4],[453,4],[467,4],[478,4],[489,4],[503,4],[514,4],[525,4],[539,4],[550,4],[561,4],[575,3],[586,4],[597,4],[611,4],[622,4],[633,4],[646,5],[658,4],[669,4],[683,3],[694,4],[705,4],[719,4],[730,4],[741,4],[754,5],[766,4],[777,4],[790,4],[802,4],[813,4],[827,3],[838,4],[849,4],[862,5],[874,4],[885,4],[898,5],[909,5],[921,4],[934,4],[946,4],[957,3]]
    },
    flight: { direction: -1, playerW: 20, playerH: 24, transformOffsetX: 10, flapSpeed: 1043.1516731140653 },
    spawn: { x: 760, y: 259 }, door: { x: 786, y: 252, w: 36, h: 36 },
    platforms: [
      { id: 'ceiling-band', x: 0, y: -100, w: 960, h: 172 },
      { id: 'floor-band', x: 0, y: 468, w: 960, h: 172 },
      { x: 0, y: 252, w: 30, h: 36 },
      { id: 'spawn-left', x: 750, y: 288, w: 36, h: 36 },
      { id: 'exit-base', x: 786, y: 288, w: 36, h: 36 },
      { id: 'spawn-right', x: 822, y: 288, w: 36, h: 36 }
    ],
    spikes: [
      { id: 'ceiling-teeth', x: 0, y: 72, w: 960, h: 12, dir: 'down' },
      { id: 'floor-teeth', x: 0, y: 456, w: 960, h: 12 }
    ],
    sensors: [flightButton('left-turn', 30, 270, [
      { type: 'flightSlow', to: 0.32, speed: 0.32, delay: 0.4 },
      { type: 'move', ids: ['ceiling-band'], axis: 'y', to: 38, speed: 32 },
      { type: 'move', ids: ['ceiling-teeth'], axis: 'y', to: 210, speed: 32 },
      { type: 'move', ids: ['floor-band'], axis: 'y', to: 330, speed: 32 },
      { type: 'move', ids: ['floor-teeth'], axis: 'y', to: 318, speed: 32 }
    ])],
    events: [
      { when: { input: true }, actions: [{ type: 'hide', ids: ['spawn-left', 'spawn-right'] }] },
      { when: { sensor: 'left-turn', x: 700 }, actions: [
        { type: 'doorMove', to: 822, speed: 600 },
        { type: 'move', ids: ['exit-base'], to: 822, speed: 600 }
      ] }
    ],
    route: [
      { flapAtY: 270, untilSensor: 'left-turn' }, { flapAtY: 230, untilX: 740 },
      { flapAtY: 263, untilX: 999 }
    ]
  });
  var flappyPipes = [], pipeXs = [174, 282, 390, 498, 606, 714, 822];
  var pipeGaps = [[216, 288], [252, 324], [144, 216], [360, 432], [216, 288], [252, 324], [252, 324]];
  pipeXs.forEach(function (x, i) {
    flappyPipes.push({ id: 'pipe-top-' + i, x: x, y: 0, w: 36, h: pipeGaps[i][0] });
    flappyPipes.push({ id: 'pipe-bottom-' + i, x: x, y: pipeGaps[i][1], w: 36, h: 540 - pipeGaps[i][1] });
  });
  pokiFlappy(4, '门换到左边再穿七管', {
    spawn: { x: 43, y: 259 }, door: { x: 894, y: 252, w: 36, h: 36 },
    platforms: [
      { x: 0, y: 0, w: 30, h: 252 }, { x: 0, y: 288, w: 66, h: 36 },
      { x: 0, y: 324, w: 30, h: 216 }, { x: 894, y: 288, w: 66, h: 36 }
    ].concat(flappyPipes),
    sensors: [flightButton('right-turn', 912, 288, [], { hidden: true })],
    events: [{ when: { x: 870 }, actions: [
      { type: 'position', ids: ['exit'], x: 30 }, { type: 'show', ids: ['right-turn'] }
    ] }],
    route: [
      { flightPipes: true, untilSensor: 'right-turn' },
      { flightPipes: true, untilX: -99, dir: 'left' }
    ]
  });
  LEVELS[LEVELS.length - 1].door.id = 'exit';
  pokiFlappy(5, '交替升高末按钮迎面左移', {
    spawn: { x: 7, y: 403 }, door: { x: -6, y: 72, w: 36, h: 36 },
    // 原作末次返程的鸟从x65/y97连续飞入墙色区域，到x22/y78过门。
    // 这段墙色不能作为整块实心墙；其余碰撞支路仍待实测。
    referenceDecorations: [{ x: 0, y: 36, w: 66, h: 108 }],
    platforms: [
      { x: 0, y: 0, w: 960, h: 36 },
      { x: 0, y: 216, w: 30, h: 36 }, { id: 'left-middle-block', x: 0, y: 324, w: 30, h: 36 },
      { x: 0, y: 432, w: 30, h: 36 }, { id: 'right-top-block', x: 930, y: 144, w: 30, h: 36 },
      { x: 930, y: 252, w: 30, h: 36 }, { x: 930, y: 360, w: 30, h: 36 }
    ],
    sensors: [
      flightButton('right-low', 930, 378, [{ type: 'show', ids: ['left-middle'] }]),
      flightButton('left-middle', 30, 342, [
        { type: 'show', ids: ['right-middle'] },
        { type: 'move', ids: ['left-middle-block'], axis: 'y', to: 288, speed: 600 }
      ], { hidden: true }),
      flightButton('right-middle', 930, 270, [{ type: 'show', ids: ['left-high'] }], { hidden: true }),
      flightButton('left-high', 30, 234, [
        { type: 'show', ids: ['right-top'] },
        { type: 'move', ids: ['right-top-block'], axis: 'y', to: 108, speed: 600 }
      ], { hidden: true }),
      flightButton('right-top', 930, 126, [], {
        hidden: true, attachTo: 'right-top-block', offsetX: -14, offsetY: 4
      })
    ],
    events: [{ when: { sensor: 'left-high', x: 500 }, actions: [
      { type: 'move', ids: ['right-top-block'], axis: 'x', to: 714, speed: 333.3333333333 }
    ] }],
    route: [
      { flapAtY: 390, untilSensor: 'right-low' }, { flapAtY: 354, untilSensor: 'left-middle' },
      { flapAtY: 282, untilSensor: 'right-middle' }, { flapAtY: 246, untilSensor: 'left-high' },
      { flapAtY: 138, untilSensor: 'right-top' }, { flapAtY: 82, untilX: -99, dir: 'left' }
    ]
  });

  /* 第13门：指定Poki五关正常输入/可见像素重建。
   * 地形为画面测量；物理与触发边界仍是重建参数，未声明精确1:1。
   */
  function gravityRect(id, x, y, w, h, extra) {
    return Object.assign({ id: id, x: x, y: y, w: w, h: h }, extra || {});
  }
  function gravityLeg(x, y, wait) {
    return [{ flipTo: x, groundY: y }, { for: wait === undefined ? 0.12 : wait }];
  }
  function pokiGravity(stage, name, data) {
    LEVELS.push(Object.assign({
      id: '1-13-' + stage, chapter: 1, doorNo: 13, stage: stage, name: name,
      theme: 'poki-reference', inferred: true, retryOnInput: true, doorRequiresGround: true,
      gravityFlip: { coyote: true, jumpImpulse: true }, routeTimeout: 30,
      referenceColors: { background: '#ea7851', solid: '#4a3b34' },
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-24',
        geometry: 'screen-measured', timing: 'reconstructed', mechanicVerified: true,
        originalSolutionVerified: true, exactPhysicsVerified: false },
      physics: { playerW: 11, playerH: 29, runSpeed: 360, jumpSpeed: 800, gravity: 8000,
        maxFall: 1120, acceleration: 20000, friction: 20000 },
      spawn: { x: 43, y: 331 }, door: { x: 858, y: 324, w: 36, h: 36 }
    }, data));
  }
  function gravityWalls(right) {
    var walls = [gravityRect('left-wall', 0, 0, 30, 540)];
    if (right !== false) walls.push(gravityRect('right-wall', 930, 0, 30, 540));
    return walls;
  }
  pokiGravity(1, '翻转落脚后地面沉下，末顶块横推', {
    platforms: gravityWalls().concat(
      [30, 210, 426, 642, 822].map(function(x, i) { return gravityRect('floor-' + i, x, 360, 108, 36); }),
      [gravityRect('ceiling-0', 138, 0, 108, 36), gravityRect('ceiling-1', 282, 0, 180, 36),
        gravityRect('ceiling-2', 498, 0, 180, 36), gravityRect('ceiling-3', 714, 0, 216, 36),
        gravityRect('moving-stub', 822, 36, 36, 36)]),
    events: [
      { when: { groundId: 'floor-2' }, actions: [
        { type: 'move', ids: ['floor-2'], axis: 'y', to: 600, speed: 230 }] },
      { when: { x: 780, yLt: 150 }, actions: [
        { type: 'move', ids: ['moving-stub'], to: 714, speed: 250 }] }
    ],
    route: [{ untilGround: true }].concat(gravityLeg(215, 36), gravityLeg(280, 331),
      gravityLeg(420, 36), gravityLeg(490), gravityLeg(630, 36), gravityLeg(700, 331),
      gravityLeg(875, 36), gravityLeg(875, 331), [{ run: 'right', untilX: 999 }])
  });
  pokiGravity(2, '天花板收窄，末柱前开坑', {
    door: { x: 876, y: 324, w: 36, h: 36 },
    platforms: gravityWalls().concat([
      gravityRect('top', 30, 0, 900, 36), gravityRect('left-inset', 30, 288, 36, 36),
      gravityRect('floor', 30, 360, 900, 180)
    ], [66, 246, 426, 606].map(function(x, i) { return gravityRect('ceiling-' + i, x, 36, 108, 36); }),
    [102, 282, 462, 642, 822].map(function(x, i) { return gravityRect('post-' + i, x, 288, 36, 72); })),
    pits: [{ id: 'late-pit', x: 714, y: 360, w: 72, open: false }],
    events: [
      { when: { x: 200 }, actions: [{ type: 'hide', ids: ['top'] },
        { type: 'position', ids: ['ceiling-1'], x: 282 },
        { type: 'platformResize', ids: ['ceiling-1'], to: 36, speed: 720 }] },
      { when: { groundId: 'ceiling-3' }, actions: [{ type: 'pitOpen', ids: ['late-pit'] }] }
    ],
    route: [{ untilGround: true }].concat(gravityLeg(145, 72), gravityLeg(220, 331),
      gravityLeg(296, 72), gravityLeg(400, 331), gravityLeg(505, 72), gravityLeg(580, 331),
      gravityLeg(680, 72), [{ run: 'right', untilX: 714 },
        { run: 'right', jumpFor: 0.04, untilGround: true }, { run: 'right', untilX: 875 },
        { untilGround: true }, { run: 'right', untilX: 999 }])
  });
  pokiGravity(3, '载顶台下降，向右重力追上升门', {
    gravityFlip: { horizontalOn: 'last-ceiling', coyote: true, jumpImpulse: true }, doorRequiresGround: false,
    spawn: { x: 43, y: 367 }, door: { id: 'rising-door', x: 858, y: 360, w: 36, h: 36 },
    platforms: gravityWalls(false).concat([
      gravityRect('start', 30, 396, 36, 36), gravityRect('ceiling-0', 66, 36, 108, 36),
      gravityRect('ceiling-1', 282, 36, 108, 36), gravityRect('ceiling-2', 498, 36, 108, 36),
      gravityRect('last-ceiling', 714, 36, 108, 36), gravityRect('door-base', 858, 396, 36, 36)
    ], [174, 390, 606].map(function(x, i) { return gravityRect('floor-' + i, x, 432, 108, 36); })),
    events: [{ when: { groundId: 'last-ceiling' }, actions: [
      { type: 'move', ids: ['last-ceiling'], axis: 'y', to: 432, speed: 140 },
      { type: 'move', ids: ['rising-door'], axis: 'y', to: -36, speed: 140, delay: 0.36 },
      { type: 'move', ids: ['door-base'], axis: 'y', to: 0, speed: 140, delay: 0.36 }
    ] }],
    route: [{ untilGround: true }].concat(gravityLeg(125, 72), gravityLeg(230, 403),
      gravityLeg(338, 72), gravityLeg(448, 403), gravityLeg(555, 72), gravityLeg(660, 403),
      gravityLeg(796, undefined, 0), [{ untilY: { to: 228 } }, { jump: true, untilX: 999 }])
  });
  pokiGravity(4, '左墙开新顶台，落回绕开下伸齿块', {
    spawn: { x: 475, y: 475 }, door: { x: 858, y: 360, w: 36, h: 36 },
    platforms: gravityWalls().concat([
      gravityRect('left-ledge', 30, 396, 144, 36), gravityRect('right-ledge', 786, 396, 144, 36),
      gravityRect('middle-upper', 318, 432, 288, 36), gravityRect('middle-lower', 318, 504, 288, 36),
      gravityRect('upper-left', 138, 0, 108, 36),
      gravityRect('hidden-left-ceiling', 30, 0, 36, 36, { alive: false, solid: false }),
      gravityRect('new-center', 462, 0, 36, 36, { alive: false, solid: false }),
      gravityRect('new-right', 678, 0, 108, 36, { alive: false, solid: false })
    ]),
    sensors: [{ id: 'left-button', x: 30, y: 186, w: 12, h: 24, kind: 'round',
      hideOnUse: true, actions: [{ type: 'show', ids: ['hidden-left-ceiling', 'new-center', 'new-right', 'center-button'] }] },
      { id: 'center-button', x: 468, y: 36, w: 24, h: 12, kind: 'round', hidden: true,
        hideOnUse: true, actions: [{ type: 'show', ids: ['center-teeth'], delay: 0.25 },
          { type: 'position', ids: ['center-teeth'], y: 36, delay: 0.25 },
          { type: 'move', ids: ['center-teeth'], axis: 'y', to: 360, speed: 170, delay: 0.25 }] }],
    crushers: [{ id: 'left-teeth', x: 210, y: 36, w: 36, h: 36, alive: false },
      { id: 'center-teeth', x: 462, y: -36, w: 36, h: 36, alive: false }],
    events: [{ when: { groundId: 'upper-left' }, actions: [
      { type: 'show', ids: ['left-teeth'] },
      { type: 'move', ids: ['left-teeth'], axis: 'y', to: 360, speed: 170, delay: 0.2 }] }],
    route: [{ untilGround: true }].concat(gravityLeg(166, 36), gravityLeg(125, 367),
      gravityLeg(34, 36), gravityLeg(125, 367), gravityLeg(196, 36), gravityLeg(400, 403),
      gravityLeg(479, 36), gravityLeg(560, 403), gravityLeg(730, 36),
      gravityLeg(875, 367), [{ run: 'right', untilX: 999 }])
  });
  pokiGravity(5, '六轮穿廊，右顶开洞后返程逃追锯', {
    spawn: { x: 79, y: 367 }, door: { x: 66, y: 144, w: 36, h: 36 },
    platforms: gravityWalls().concat([
      gravityRect('top', 30, 0, 900, 72), gravityRect('middle', 30, 180, 792, 108),
      gravityRect('floor', 30, 396, 900, 144)
    ], [318, 534, 750].map(function(x, i) { return gravityRect('top-post-' + i, x, 72, 36, 36); }),
    [210, 426, 642].map(function(x, i) { return gravityRect('middle-post-' + i, x, 144, 36, 36); })),
    pits: [{ id: 'top-hole', x: 858, y: 0, w: 0, bottom: 72, open: false },
      { id: 'door-pit', x: 102, y: 180, w: 72, bottom: 252, open: false }],
    saws: [264, 480, 696].map(function(x, i) { return { id: 'lower-wheel-' + i, x: x, y: 396, r: 18 }; })
      .concat([372, 588, 804].map(function(x, i) { return { id: 'upper-wheel-' + i, x: x, y: 288, r: 18 }; }),
      [{ id: 'pursuit', x: 984, y: 126, r: 54, alive: false }]),
    events: [
      { when: { x: 850 }, actions: [{ type: 'pitMorph', ids: ['top-hole'], right: 930, bottom: 72, speed: 120 }] },
      { when: { groundId: 'top' }, actions: [{ type: 'show', ids: ['pursuit'] },
        { type: 'move', ids: ['pursuit'], to: -54, speed: 360 }] },
      { when: { xLt: 240, yLt: 144 }, actions: [{ type: 'pitOpen', ids: ['door-pit'], bottom: 252 }] },
      { when: { entityAt: { id: 'pursuit', to: 220, compare: 'lte' } }, actions: [
        { type: 'move', ids: ['pursuit'], axis: 'y', to: 152, speed: 120, parallel: true }] }
    ],
    route: [{ untilGround: true }].concat(gravityLeg(280, 288), gravityLeg(330, 367),
      [{ run: 'right', untilX: 409 }, { for: 0.12 }], gravityLeg(500, 288),
      gravityLeg(570, 367), [{ run: 'right', untilX: 621 }, { for: 0.12 }],
      gravityLeg(740, 288), gravityLeg(875, 367), gravityLeg(834, 72, 0),
      [{ run: 'left', jumpFor: 0.04, untilGround: true },
        { run: 'left', jumpFor: 0.04, untilGround: true },
        { run: 'left', untilX: 615, dir: 'left' },
        { run: 'left', jumpFor: 0.04, untilGround: true },
        { run: 'left', jumpFor: 0.04, untilGround: true },
        { run: 'left', untilX: 397, dir: 'left' },
        { run: 'left', jumpFor: 0.04, untilGround: true },
        { run: 'left', jumpFor: 0.04, untilGround: true },
        { run: 'left', untilX: 145, dir: 'left' },
        { run: 'left', jumpFor: 0.04, untilGround: true },
        { run: 'left', untilX: -99, dir: 'left' }])
  });

  /* ───────────────────────── 第 14 道门：平台变化 ───────────────────────── */

  function changingRect(id, x, y, w, h, extra) {
    return Object.assign({ id: id, x: x, y: y, w: w, h: h }, extra || {});
  }
  function changingWalls() {
    return [changingRect('left-wall', 0, 0, 30, 540),
      changingRect('right-wall', 930, 0, 30, 540)];
  }
  function pokiChanging(stage, name, data) {
    LEVELS.push(Object.assign({
      id: '1-14-' + stage, chapter: 1, doorNo: 14, stage: stage, name: name,
      theme: 'poki-reference', retryOnInput: true, doorRequiresGround: true,
      fullJump: true, routeTimeout: 45,
      referenceColors: { background: '#cd7748', solid: '#40322b' },
      referenceSawTeeth: 64,
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-24',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 800,
        gravity: 8000, maxFall: 1900, acceleration: 10000, friction: 10000 }
    }, data));
  }
  pokiChanging(1, '弹上右侧后折返，连跳三刺和暗洞', {
    spawn: { x: 70, y: 331 }, door: { x: 66, y: 216, w: 36, h: 36 },
    platforms: changingWalls().concat([
      changingRect('ceiling', 30, 0, 900, 36),
      changingRect('upper', 30, 252, 828, 36),
      changingRect('floor', 30, 360, 900, 72)
    ]),
    pads: [{ id: 'right-launch', x: 894, y: 360, w: 36, h: 6, power: 1700 }],
    spikes: [
      { id: 'lower-spike', x: 462, y: 348, w: 36, h: 12, hidden: true },
      { id: 'upper-spike', x: 534, y: 240, w: 36, h: 12, hidden: true },
      { id: 'door-spike', x: 102, y: 240, w: 36, h: 12, hidden: true }
    ],
    pits: [{ id: 'upper-gap', x: 426, y: 252, w: 36, bottom: 288, open: false }],
    events: [
      { when: { x: 420 }, actions: [{ type: 'spikeUp', ids: ['lower-spike'] }] },
      { when: { groundId: 'upper', xLt: 640 }, actions: [{ type: 'spikeUp', ids: ['upper-spike'] }] },
      { when: { groundId: 'upper', xLt: 510 }, actions: [
        { type: 'pitOpen', ids: ['upper-gap'], bottom: 288 }] },
      { when: { groundId: 'upper', xLt: 210 }, actions: [{ type: 'spikeUp', ids: ['door-spike'] }] }
    ],
    route: [{ run: 'right', untilX: 428 }, { run: 'right', jump: true, for: 0.22 },
      { run: 'right', untilY: { to: 320, compare: 'lte' } },
      { run: 'left', untilGroundId: 'upper' },
      { run: 'left', untilX: 605, dir: 'left' }, { run: 'left', jump: true, for: 0.22 },
      { run: 'left', untilX: 491, dir: 'left' }, { run: 'left', jump: true, for: 0.22 },
      { run: 'left', untilX: 170, dir: 'left' }, { run: 'left', jump: true, for: 0.22 },
      { run: 'left', untilX: -99, dir: 'left' }]
  });
  pokiChanging(2, '侧柱沉下，避升降锯再跳消失台', {
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 650,
      gravity: 1350, maxFall: 240, maxRise: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 43, y: 367 }, door: { x: 894, y: 72, w: 36, h: 36 },
    platforms: changingWalls().concat([
      changingRect('ceiling', 30, 0, 900, 36),
      changingRect('start', 30, 396, 36, 36),
      changingRect('center', 426, 432, 72, 108),
      changingRect('door-base', 858, 108, 72, 36),
      changingRect('left-column', 300, 441, 72, 99, { alive: false, solid: false }),
      changingRect('right-column', 552, 441, 72, 99, { alive: false, solid: false }),
      changingRect('left-lift', 174, 432, 108, 36, { alive: false, solid: false }),
      changingRect('right-lift-1', 642, 540, 108, 36, { alive: false, solid: false }),
      changingRect('right-lift-2', 750, 540, 108, 36, { alive: false, solid: false })
    ]),
    spikes: [{ id: 'center-spike', x: 426, y: 420, w: 72, h: 12, hidden: true }],
    saws: [192, 228, 264].map(function(x, i) {
      return { id: 'lift-saw-' + i, x: x, y: -36, r: 18, alive: false };
    }),
    events: [
      { when: { x: 250 }, actions: [{ type: 'show', ids: ['left-column', 'right-column'] },
        { type: 'spikeUp', ids: ['center-spike'] }] },
      { when: { groundId: 'left-column' }, actions: [] },
      { when: { afterEvent: 1, x: 414 }, actions: [
        { type: 'move', ids: ['left-column', 'right-column'], axis: 'y', to: 600, speed: 120 },
        { type: 'show', ids: ['left-lift'] },
        { type: 'move', ids: ['left-lift'], axis: 'y', to: 140, speed: 144 }] },
      { when: { entityAt: { id: 'left-lift', axis: 'y', to: 226, compare: 'lte' } }, actions: [
        { type: 'show', ids: ['lift-saw-0', 'lift-saw-1', 'lift-saw-2'] },
        { type: 'move', ids: ['lift-saw-0', 'lift-saw-1', 'lift-saw-2'], axis: 'y', to: 450, speed: 300 }] },
      { when: { entityAt: { id: 'left-lift', axis: 'y', to: 140 } }, actions: [
        { type: 'show', ids: ['right-lift-1'] },
        { type: 'move', ids: ['right-lift-1'], axis: 'y', to: -100, speed: 144 },
        { type: 'show', ids: ['right-lift-2'], delay: 0.9375 },
        { type: 'move', ids: ['right-lift-2'], axis: 'y', to: -100, speed: 144, delay: 0.9375 }] },
      { when: { entityAt: { id: 'right-lift-2', axis: 'y', to: 220, compare: 'lte' } }, actions: [
        { type: 'platformResize', ids: ['right-lift-2'], to: 0, speed: 70, centered: true }] }
    ],
    route: [{ untilGround: true }, { run: 'right', jump: true, untilX: 340 },
      { untilGroundId: 'left-column' }, { for: 0.1 },
      { run: 'right', jump: true, untilX: 414 }, { run: 'left', untilX: 211, dir: 'left' },
      { untilGroundId: 'left-lift' }, { untilY: { to: 200, compare: 'lte' } },
      { run: 'right', jump: true, untilX: 322 }, { for: 0.22 },
      { run: 'left', untilX: 246, dir: 'left' }, { untilGroundId: 'left-lift' },
      { for: 0.12 }, { run: 'right', jump: true, untilX: 810 },
      { untilGroundId: 'right-lift-2' }, { untilY: { to: 200, compare: 'lte' } },
      { jump: true, untilY: { to: 75, compare: 'lte' } },
      { run: 'right', untilX: 911 }, { untilGroundId: 'door-base' },
      { run: 'right', untilX: 999 }]
  });
  pokiChanging(3, '按钮减速追锯，右端按钮才开回程洞', {
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 800,
      gravity: 8000, maxFall: 1900, acceleration: 100000, friction: 100000 },
    spawn: { x: 70, y: 79 }, door: { x: 858, y: 360, w: 36, h: 36 },
    platforms: changingWalls().concat([
      changingRect('ceiling', 30, 0, 900, 72), changingRect('start', 30, 108, 72, 36),
      changingRect('left-inset', 30, 144, 38, 288),
      changingRect('left-bottom', 30, 432, 36, 108),
      changingRect('bottom-right', 894, 432, 36, 108),
      changingRect('upper', 68, 180, 826, 36), changingRect('middle', 68, 288, 862, 36),
      changingRect('lower', 68, 396, 862, 36),
      changingRect('stub-upper', 462, 72, 36, 72),
      changingRect('stub-middle', 462, 216, 36, 36),
      changingRect('stub-lower', 462, 324, 36, 36)
    ]),
    pits: [{ id: 'upper-left-hole', x: 68, y: 180, w: 35, bottom: 216, open: false },
      { id: 'middle-left-hole', x: 68, y: 288, w: 35, bottom: 324, open: false }],
    spikes: [{ id: 'middle-spike', x: 642, y: 276, w: 36, h: 12, hidden: true }],
    saws: [{ id: 'upper-pursuit', x: 984, y: 162, r: 36, alive: false },
      { id: 'lower-pursuit', x: 0, y: 378, r: 36, alive: false }],
    sensors: [
      { id: 'upper-button', x: 468, y: 144, w: 24, h: 14, kind: 'round', hideOnUse: true,
        hitBox: { x: 480, y: 144, w: 1, h: 14 },
        actions: [{ type: 'pitOpen', ids: ['upper-left-hole'], bottom: 216 },
          { type: 'physics', runSpeed: 180 },
          { type: 'show', ids: ['upper-pursuit'] },
          { type: 'move', ids: ['upper-pursuit'], to: -54, speed: 360 }] },
      { id: 'middle-button', x: 468, y: 252, w: 24, h: 14, kind: 'round', hideOnUse: true,
        actions: [{ type: 'spikeUp', ids: ['middle-spike'] }] },
      { id: 'right-button', x: 918, y: 258, w: 12, h: 24, kind: 'round', hideOnUse: true,
        actions: [{ type: 'pitOpen', ids: ['middle-left-hole'], bottom: 324 },
          { type: 'spikeDown', ids: ['middle-spike'] }] },
      { id: 'lower-button', x: 468, y: 360, w: 24, h: 14, kind: 'round', hideOnUse: true,
        actions: [{ type: 'show', ids: ['lower-pursuit'] },
          { type: 'move', ids: ['lower-pursuit'], to: 1014, speed: 360 }] }
    ],
    events: [{ when: { groundId: 'middle' }, actions: [{ type: 'physics', runSpeed: 800 }] },
      { when: { groundId: 'lower' }, actions: [{ type: 'physics', runSpeed: 400 }] }],
    route: [{ run: 'right', untilSensor: 'upper-button' },
      { run: 'left', untilX: 73, dir: 'left' }, { holdX: 73, untilGroundId: 'middle' },
      { run: 'right', untilX: 610 }, { run: 'right', jump: true, for: 0.22 },
      { run: 'right', untilSensor: 'right-button' },
      { run: 'left', untilX: 73, dir: 'left' }, { holdX: 73, untilGroundId: 'lower' },
      { run: 'right', untilX: 609 }, { run: 'right', jump: true, for: 0.25 },
      { run: 'right', untilX: 999 }]
  });
  pokiChanging(4, '慢落中按右左右右，缩锯露出底门', {
    // The visible guide advances ~45px horizontally and ~4px vertically per
    // 0.1s after departure. This local profile is not propagated to other rooms.
    physics: { playerW: 12, playerH: 29, runSpeed: 450, jumpSpeed: 800,
      gravity: 120, maxFall: 40, acceleration: 30000, friction: 30000 },
    spawn: { x: 475, y: 43 }, door: { x: 462, y: 468, w: 36, h: 36 },
    referenceDoorsBehindSaws: true,
    referenceSawHubColor: '#c8c8c8', referenceSawHubScale: 0.24,
    referenceSawHubCutout: true,
    referenceSawHubOutline: {
      rotation: Math.PI / 4,
      points: [[-.25,-.5],[.25,-.5],[.25,-.25],[.5,-.25],
        [.5,.25],[.25,.25],[.25,.5],[-.25,.5],
        [-.25,.25],[-.5,.25],[-.5,-.25],[-.25,-.25]]
    },
    referenceDoorPixels: [
      [3,0,30,1,'#40322b'],[3,1,4,1,'#40322b'],[30,1,4,1,'#40322b'],
      [1,2,6,1,'#40322b'],[30,2,6,1,'#40322b'],[1,3,3,29,'#40322b'],
      [32,3,4,30,'#40322b'],[1,32,4,1,'#40322b'],[1,33,35,3,'#40322b'],
      [8,2,21,2,'#c8c8c8'],[5,4,26,28,'#c8c8c8']
    ],
    referenceSensorPixels: {
      'right-1': {
        raised: [[11,1,1,2],[3,3,9,1],[2,4,10,1],[1,5,11,1],[0,6,12,1],
          [-1,7,13,11],[1,18,11,1],[2,19,10,1],[10,20,2,1],[11,21,1,2]],
        pressed: [[11,1,1,2],[9,3,3,1],[8,4,4,16],[10,20,2,1],[11,21,1,1]]
      },
      'left-2': {
        raised: [[0,1,1,1],[0,2,2,1],[0,3,11,3],[0,6,13,12],[0,18,11,2],
          [0,20,2,2],[0,22,1,1]],
        pressed: [[0,1,1,1],[0,2,2,1],[0,3,4,17],[0,20,2,2],[0,22,1,1]]
      },
      'right-3': {
        raised: [[11,1,1,1],[10,2,2,1],[2,3,10,1],[1,4,11,1],[-1,5,13,12],
          [1,17,11,1],[2,18,10,2],[11,20,1,2]],
        pressed: [[11,1,1,1],[10,2,2,1],[8,3,4,16],[9,19,3,1],[11,20,1,2]]
      },
      'right-4': {
        raised: [[11,0,1,2],[10,2,2,1],[2,3,10,1],[1,4,11,1],[0,5,12,1],
          [-1,6,13,11],[1,17,11,1],[2,18,10,1],[4,19,8,1],[11,20,1,1]],
        pressed: [[11,1,1,1],[10,2,2,1],[8,3,4,16],[9,19,3,1],[11,20,1,1]]
      }
    },
    referencePlatformPixels: {
      'left-fourth-decoy': [[0,0,1,1],[0,1,2,2],[0,3,11,2],[0,5,13,12],
        [0,17,11,2],[0,19,4,1],[0,20,2,1],[0,21,1,1]]
    },
    platforms: changingWalls().concat([changingRect('ceiling', 30, 0, 900, 36),
      changingRect('start', 462, 72, 36, 36),
      changingRect('bottom-support', 462, 504, 36, 36),
      changingRect('left-fourth-decoy', 30, 366, 12, 24,
        { alive: false, solid: false })]),
    // Dense presented frames resolve the coarse-sampling spin alias. The
    // initial angle uses the midpoint of the visible birth interval, not an
    // asserted source clock. Outline coordinates are from one visible frame.
    saws: [{ id: 'giant', x: 480, y: 486, r: 18,
      spinSpeed: Math.PI * 2, initialSpin: 2.8203116959827206 }],
    // Two visible quarters preserve the long diagonal edges that an
    // eight-sector average erased. Completion and birth clock remain local
    // reconstructions; collision is independently defined by the core.
    referenceSawOutlines: { giant: { symmetry: 4, sector: [
      [-0.949321,-0.001036],[-0.946999,-0.005165],[-0.959927,-0.028280],
      [-0.959993,-0.045062],[-0.947195,-0.071428],[-0.946526,-0.081770],
      [-0.949185,-0.092441],[-0.957000,-0.103752],[-0.964134,-0.130142],
      [-0.962427,-0.136331],[-0.949898,-0.147264],[-0.948619,-0.166200],
      [-0.959802,-0.185480],[-0.966789,-0.211015],[-0.952427,-0.234159],
      [-0.925113,-0.257644],[-0.919221,-0.271195],[-0.905454,-0.280068],
      [-0.909861,-0.301128],[-0.926223,-0.331408],[-0.925945,-0.342747],
      [-0.908182,-0.361180],[-0.903452,-0.373068],[-0.878212,-0.394454],
      [-0.863407,-0.412981],[-0.854688,-0.418014],[-0.827535,-0.445815],
      [-0.827582,-0.459917],[-0.843605,-0.498162],[-0.840818,-0.519046],
      [-0.830830,-0.525483],[-0.784037,-0.581482],[-0.765151,-0.593779],
      [-0.719033,-0.640353],[-0.672338,-0.697748],[-0.652365,-0.710374],
      [-0.628331,-0.734058],[-0.607481,-0.762000],[-0.599722,-0.765885],
      [-0.578827,-0.791229],[-0.560086,-0.805483],[-0.544412,-0.824470],
      [-0.531349,-0.824097],[-0.516646,-0.816858],[-0.496751,-0.812613],
      [-0.474271,-0.811211],[-0.444168,-0.841994],[-0.424797,-0.868557],
      [-0.378380,-0.910678],[-0.366089,-0.914708],[-0.348062,-0.903783],
      [-0.334343,-0.903241],[-0.315710,-0.894638],[-0.308156,-0.898130],
      [-0.283377,-0.923282],[-0.273938,-0.928516],[-0.249338,-0.959799],
      [-0.235762,-0.958946],[-0.217386,-0.946309],[-0.190113,-0.939683],
      [-0.155562,-0.961801],[-0.129865,-0.946500],[-0.108447,-0.942686],
      [-0.078704,-0.959861],[-0.063824,-0.957755],[-0.042234,-0.943690],
      [-0.027713,-0.940671],[-0.021567,-0.941340],[-0.007289,-0.954518],
      [0.001036,-0.949321]
    ] } },
    // Birth is bounded by video885.266..885.300. The wheel begins expanding
    // around886.2 while the actor remains still, reaching150 around887.7.
    events: [{ when: { time: 0.9 },
      actions: [{ type: 'sawResize', ids: ['giant'], to: 150, speed: 90 }] },
      { when: { x: 606 }, actions: [{ type: 'show', ids: ['right-1'] }] }],
    sensors: [
      { id: 'right-1', x: 918, y: 150, w: 12, h: 24, kind: 'round', hidden: true,
        actions: [{ type: 'sawResize', ids: ['giant'], to: 112.5, speed: 37.5 },
          { type: 'show', ids: ['left-2'] }] },
      { id: 'left-2', x: 30, y: 222, w: 12, h: 24, kind: 'round', hidden: true,
        actions: [{ type: 'sawResize', ids: ['giant'], to: 75, speed: 37.5 },
          { type: 'show', ids: ['right-3', 'bottom-support'] }] },
      { id: 'right-3', x: 918, y: 294, w: 12, h: 24, kind: 'round', hidden: true,
        actions: [{ type: 'sawResize', ids: ['giant'], to: 37.5, speed: 37.5 },
          { type: 'show', ids: ['left-fourth-decoy'], delay: 0.1 },
          { type: 'show', ids: ['right-4'], delay: 0.8 },
          { type: 'move', ids: ['right-4'], to: 918, speed: 60, delay: 0.8 },
          { type: 'hide', ids: ['left-fourth-decoy'], delay: 1 }] },
      { id: 'right-4', x: 930, y: 366, w: 12, h: 24, kind: 'round', hidden: true,
        actions: [{ type: 'sawResize', ids: ['giant'], to: 0, speed: 37.5 },
          { type: 'hide', ids: ['giant'], delay: 1 }, { type: 'doorShow', delay: 1 }] }
    ],
    route: [{ run: 'right', untilSensor: 'right-1' },
      { run: 'left', untilSensor: 'left-2' }, { run: 'right', untilSensor: 'right-3' },
      { run: 'right', untilSensor: 'right-4' }, { run: 'left', untilX: 477, dir: 'left' },
      { untilGroundId: 'bottom-support' }]
  });
  LEVELS[LEVELS.length - 1].reference.onsetCalibration = {
    samples: ['first-chapter-14-4-giant-onset', 'first-chapter-14-4-followup-r16'],
    method: 'visible video frames and adjacent chronology',
    automaticGrowthObserved: true, doorOcclusionObserved: true,
    buttonRevealThreshold: 'candidate606; bounded by visible actor travel',
    horizontalAndTerminalFall: 'video-measured candidate',
    accelerationAndExactBirthClockVerified: false,
    outlineCalibration: {
      sample: 'giant-teeth-source-r27/guide-887.85.png',
      clockSamples: 'giant-clock-dense-r27',
      method: 'visible contour, quarter-turn completion and door-clipped rotating opening; dense-frame spin alias comparison',
      measuredSpinPerSecond: 6.294577337749045,
      selectedSpinPerSecond: Math.PI * 2,
      doorSample: 'giant-shrunk-source-r28/guide-900.png',
      trainingComparison: 'giant-quarter-door-candidates-r28',
      originalCollisionAndFullFrameVerified: false
    },
    shrinkCalibration: {
      samples: ['giant-shrink-detail-r28', 'giant-last-buttons-r29'],
      comparison: 'giant-shrink-candidates-r29/comparison.json',
      method: 'visible quarter-radius plateaus, continuous final shrink and presented button outlines',
      targets: [112.5, 75, 37.5, 0], speed: 37.5,
      fourthButtonReveal: 'candidate0.8-delay and0.2-second wall emergence',
      originalContactBoundsAndExactInputVerified: false
    },
    fullEquivalenceVerified: false
  };
  pokiChanging(5, '五跳下阶，再换乘五块独立平台回门', {
    doorRequiresGround: false,
    physics: { playerW: 12, playerH: 29, runSpeed: 360, jumpSpeed: 565,
      gravity: 12000, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 717, y: 151 }, door: { x: 822, y: 144, w: 36, h: 36 },
    platforms: changingWalls().concat([
      changingRect('ceiling-right', 246, 0, 684, 36),
      changingRect('start', 678, 180, 72, 360),
      changingRect('door-column', 786, 180, 108, 360)
    ], [606, 534, 462, 390, 318].map(function(x, i) {
      return changingRect('stair-' + i, x, 216 + i * 36, 36, 36);
    }), [
      changingRect('raft-a', 678, 396, 108, 36, { alive: false, solid: false, oneWay: true }),
      changingRect('lift-b', 102, 540, 108, 36, { alive: false, solid: false, oneWay: true }),
      changingRect('raft-c', 786, 252, 108, 36, { alive: false, solid: false, oneWay: true }),
      changingRect('lift-d', 102, 540, 108, 36, { alive: false, solid: false, oneWay: true }),
      changingRect('raft-e', -108, 108, 108, 36, { alive: false, solid: false, oneWay: true })
    ]),
    events: [
      { when: { xLt: 500 }, actions: [{ type: 'move', ids: ['start'], axis: 'y', to: 600, speed: 120 },
        { type: 'show', ids: ['raft-a'] },
        { type: 'move', ids: ['raft-a'], to: -108, speed: 120 }] },
      { when: { entityAt: { id: 'raft-a', to: 340, compare: 'lte' } }, actions: [
        { type: 'move', ids: ['stair-0', 'stair-1', 'stair-2', 'stair-3', 'stair-4'],
          axis: 'y', to: 600, speed: 120 }] },
      { when: { entityAt: { id: 'raft-a', to: 392, compare: 'lte' } }, actions: [
        { type: 'show', ids: ['raft-c'] },
        { type: 'move', ids: ['raft-c'], to: -108, speed: 120 }] },
      { when: { entityAt: { id: 'raft-a', to: 284, compare: 'lte' } }, actions: [
        { type: 'show', ids: ['lift-b'] },
        { type: 'move', ids: ['lift-b'], axis: 'y', to: -100, speed: 120 }] },
      { when: { entityAt: { id: 'raft-c', to: 210, compare: 'lte' } }, actions: [
        { type: 'show', ids: ['lift-d'] },
        { type: 'move', ids: ['lift-d'], axis: 'y', to: 72, speed: 72 }] },
      { when: { entityAt: { id: 'lift-d', axis: 'y', to: 72 } }, actions: [
        { type: 'show', ids: ['raft-e'] },
        { type: 'move', ids: ['raft-e'], to: 930, speed: 120 }] }
    ],
    route: [{ untilGround: true }].concat([0, 1, 2, 3, 4].flatMap(function(i) {
      return [{ run: 'left', untilX: 685 - i * 72, dir: 'left' },
        { run: 'left', jump: true, untilX: 622 - i * 72, dir: 'left' },
        { untilGroundId: 'stair-' + i }, { for: 0.1 }];
    }), [
      { untilGroundId: 'raft-a' }, { untilGroundId: 'lift-b' },
      { untilY: { to: 125, compare: 'lte' } },
      { run: 'right', jump: true, untilX: 244 }, { untilGroundId: 'raft-c' },
      { untilX: 172, dir: 'left' }, { jump: true, for: 0.05 },
      { holdX: 164, untilGroundId: 'lift-d' },
      { untilEntity: { id: 'lift-d', axis: 'y', to: 72 } },
      { untilEntity: { id: 'raft-e', to: 140, compare: 'gte' } },
      { run: 'right', jump: true, untilX: 238 }, { untilGroundId: 'raft-e' },
      { untilX: 762 }, { run: 'right', untilX: 999 }
    ])
  });

  /* ───────────────────────── 第 15 道门：循环边界 ───────────────────────── */

  function pokiLoop(stage, data) {
    LEVELS.push(Object.assign({
      id: '1-15-' + stage, chapter: 1, doorNo: 15, stage: stage,
      theme: 'poki-reference', referenceColors: { background: '#ab7050', solid: '#3d1e0f' },
      doorRequiresGround: true, retryOnInput: true, fullJump: true,
      wrap: { x: true, y: true, periodic: true }, routeTimeout: 50,
      reference: {
        url: 'https://poki.com/zh/g/level-devil', build: '1cadebb3-d6cc-49ba-872b-a78291c7b895',
        observedAt: '2026-11-24', geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true, readyFor1To1: false
      },
      physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
        jumpSpeed: 800, gravity: 8000, maxFall: 980, acceleration: 10000,
        friction: 10000, airFriction: 10000 }
    }, data));
  }
  pokiLoop(1, {
    name: '门换到柱后，开刺逼玩家再绕回来',
    spawn: { x: 510, y: 187 }, door: { id: 'exit', x: 426, y: 180, w: 36, h: 36 },
    platforms: [
      { id: 'column', x: 461, y: 0, w: 38, h: 540 },
      { id: 'crossbar', x: 426, y: 216, w: 108, h: 36 }
    ],
    spikes: [{ id: 'old-door-spikes', x: 426, y: 204, w: 36, h: 12, hidden: true }],
    events: [{ when: { x: 418, xLt: 462 }, actions: [
      { type: 'position', ids: ['exit'], x: 498 }, { type: 'spikeUp', ids: ['old-door-spikes'] }] }],
    route: [{ run: 'right', untilWrap: { axis: 'x', count: 1 } },
      { run: 'right', untilEvent: 0 }, { run: 'left', untilWrap: { axis: 'x', count: 2 } },
      { run: 'left', untilX: 506, dir: 'left' }, { holdX: 510, untilGroundId: 'crossbar' }]
  });
  pokiLoop(2, {
    name: '逃出右侧笼子，在横锯间循环落回左门',
    physics: { playerW: 12, playerH: 29, runSpeed: 380, airSpeed: 380,
      jumpSpeed: 800, gravity: 8000, maxFall: 900, acceleration: 10000,
      friction: 10000, airFriction: 10000 },
    spawn: { x: 890, y: 187 }, door: { x: 30, y: 324, w: 36, h: 36 },
    platforms: [
      { id: 'right-wall', x: 930, y: 0, w: 30, h: 540 },
      { id: 'roof', x: 786, y: 108, w: 174, h: 36 },
      { id: 'partition', x: 786, y: 144, w: 36, h: 108 },
      { id: 'start', x: 858, y: 216, w: 72, h: 36 },
      { id: 'door-base', x: 0, y: 360, w: 66, h: 36 }
    ],
    spikes: [{ id: 'roof-spikes', x: 786, y: 96, w: 144, h: 12, hidden: true }],
    saws: [0, 1, 2, 3, 4].map(function(i) {
      return { id: 'row-' + i, x: 12 + i * 108, y: 558, r: 18, alive: false };
    }),
    events: [{ when: { xLt: 784 }, actions: [
      { type: 'spikeUp', ids: ['roof-spikes'] },
      { type: 'show', ids: ['row-0', 'row-1', 'row-2', 'row-3', 'row-4'] }
    ].concat([0, 1, 2, 3, 4].map(function(i) {
      return { type: 'move', ids: ['row-' + i], axis: 'y', to: 450, speed: 180 };
    })) }, { when: { xLt: 360 }, actions: [0, 1, 2, 3, 4].map(function(i) {
      return { type: 'move', ids: ['row-' + i], axis: 'x', to: 990 + i * 108, speed: 100 };
    }) }],
    route: [{ run: 'left', untilX: 134, dir: 'left' },
      { untilY: { to: 80, compare: 'lte' } },
      { run: 'left', untilX: 42, dir: 'left' }, { holdX: 42, untilGroundId: 'door-base' }]
  });
  pokiLoop(3, {
    name: '到最后安全台，再折返绕回打开的出生笼',
    physics: { playerW: 12, playerH: 29, runSpeed: 380, airSpeed: 380,
      jumpSpeed: 800, gravity: 8000, maxFall: 1060, acceleration: 10000,
      friction: 10000, airFriction: 10000 },
    spawn: { x: 43, y: 331 }, door: { x: 174, y: 324, w: 36, h: 36 },
    platforms: [
      { id: 'left-upper', x: 0, y: 0, w: 30, h: 324 },
      { id: 'left-lower', x: 0, y: 396, w: 30, h: 144 },
      { id: 'right-upper', x: 930, y: 0, w: 30, h: 324 },
      { id: 'right-lower', x: 930, y: 396, w: 30, h: 144 },
      { id: 'roof', x: 0, y: 288, w: 138, h: 36 },
      { id: 'partition', x: 102, y: 324, w: 36, h: 36 },
      { id: 'door-base', x: 0, y: 360, w: 210, h: 36 },
      { id: 'safe', x: 318, y: 360, w: 72, h: 36 },
      { id: 'platform-2', x: 498, y: 360, w: 72, h: 36 },
      { id: 'platform-3', x: 678, y: 360, w: 72, h: 36 },
      { id: 'platform-4', x: 858, y: 360, w: 102, h: 36 },
      { id: 'lower-trap-base', x: 174, y: 456, w: 180, h: 12, alive: false }
    ],
    spikes: [
      { id: 'spikes-2', x: 498, y: 348, w: 72, h: 12, hidden: true },
      { id: 'spikes-3', x: 678, y: 348, w: 72, h: 12, hidden: true },
      { id: 'spikes-4', x: 858, y: 348, w: 36, h: 12, hidden: true },
      { id: 'lower-trap', x: 174, y: 432, w: 180, h: 24, hidden: true }
    ],
    events: [{ when: { x: 318, xLt: 390 }, actions: [
      { type: 'hide', ids: ['partition'] },
      { type: 'spikeUp', ids: ['spikes-2', 'spikes-3', 'spikes-4', 'lower-trap'] },
      { type: 'show', ids: ['lower-trap-base'] }] }],
    route: [{ run: 'left', untilWrap: { axis: 'x', count: 1 } },
      { run: 'left', untilX: 338, dir: 'left' }, { holdX: 338, untilGroundId: 'safe' },
      { run: 'right', untilWrap: { axis: 'x', count: 2 } },
      { run: 'right', untilX: 999 }]
  });
  pokiLoop(4, {
    name: '四按钮开柱洞，交错横台与底部追锯',
    spawn: { x: 43, y: 187 }, door: { x: 912, y: 252, w: 36, h: 36 },
    platforms: [
      { id: 'left-wall', x: 0, y: 0, w: 30, h: 540 },
      { id: 'start', x: 0, y: 216, w: 138, h: 36 },
      { id: 'middle-1', x: 0, y: 108, w: 138, h: 36 },
      { id: 'door-base', x: 894, y: 288, w: 66, h: 36 },
      { id: 'right-lower', x: 930, y: 324, w: 30, h: 216 }
    ].concat([210, 426, 642, 858].map(function(x, i) {
      return { id: 'column-' + (i + 1), x: x, y: 0, w: 36, h: 540 };
    }), [[246, 36, 144], [462, 36, 144], [678, 36, 144],
      [318, 108, 108], [498, 108, 144], [714, 108, 144],
      [246, 180, 72], [462, 180, 144], [678, 180, 144]].map(function(a, i) {
      return { id: (i < 3 ? 'top-' : i < 6 ? 'middle-' : 'lower-') + (i % 3 + 2),
        x: a[0], y: a[1], w: a[2], h: 36 };
    })),
    pits: [210, 426, 642, 858].map(function(x, i) {
      return { id: 'gap-' + (i + 1), x: x, y: 432, w: 36, bottom: 432, open: false };
    }),
    sensors: [[43, 102], [372, 102], [552, 174], [768, 102]].map(function(a, i) {
      return { id: 'button-' + (i + 1), kind: 'button', x: a[0] - 12, y: a[1] - 6, w: 24, h: 12,
        hitBox: { x: a[0] - 12, y: a[1] - 12, w: 24, h: 18 }, actions: [
          { type: 'pitMorph', ids: ['gap-' + (i + 1)], top: 324, bottom: 432, depthSpeed: 216 }] };
    }),
    saws: [0, 1, 2, 3, 4, 5].map(function(i) {
      return { id: 'bottom-saw-' + i, x: -18 - i * 108, y: 486, r: 18, alive: false };
    }),
    events: [{ when: { sensor: 'button-1', elapsed: 6 }, actions: [
      { type: 'show', ids: [0, 1, 2, 3, 4, 5].map(function(i) { return 'bottom-saw-' + i; }) }
    ].concat([0, 1, 2, 3, 4, 5].map(function(i) {
      return { type: 'move', ids: ['bottom-saw-' + i], to: 1020 - i * 108, speed: 90 };
    })) }],
    route: [{ run: 'right', untilX: 168 }, { run: 'left', untilX: 43, dir: 'left' },
      { holdX: 43, untilPit: { id: 'gap-1', top: 324 } },
      { run: 'right', untilX: 266 }, { untilGroundId: 'top-2' },
      { run: 'right', untilX: 400 }, { run: 'right', untilY: { to: 72, compare: 'gte' } },
      { run: 'left', untilX: 300, dir: 'left' }, { untilGroundId: 'lower-2' },
      { run: 'right', untilX: 476 }, { untilGroundId: 'top-3' },
      { run: 'right', untilX: 618 }, { run: 'right', untilY: { to: 72, compare: 'gte' } },
      { run: 'left', untilX: 476, dir: 'left' }, { untilGroundId: 'lower-3' },
      { run: 'right', untilSensor: 'button-3' }, { run: 'right', untilX: 692 },
      { untilGroundId: 'top-4' }, { run: 'right', untilX: 834 },
      { run: 'right', untilY: { to: 72, compare: 'gte' } },
      { run: 'left', untilX: 694, dir: 'left' }, { untilGroundId: 'lower-4' },
      { run: 'right', untilX: 922 }, { holdX: 922, untilGroundId: 'door-base' }]
  });
  var loopHatches = [[426, 396], [642, 324], [210, 252], [426, 180], [714, 108]];
  function hatchJumps(i) {
    return [{ jump: true, for: 0.18 }, { untilGroundId: 'hatch-' + i + '-lower' },
      { jump: true, for: 0.18 }, { untilGroundId: 'hatch-' + i + '-upper' }];
  }
  pokiLoop(5, {
    name: '双层单向跳口、前后锯夹行、诱巨锯后绕屏回门',
    spawn: { x: 474, y: 404 }, door: { x: 210, y: 72, w: 36, h: 36 },
    physics: { playerW: 12, playerH: 28, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 800, gravity: 8000, maxFall: 980, acceleration: 10000, friction: 10000, airFriction: 10000 },
    platforms: [{ id: 'start', x: 426, y: 432, w: 108, h: 72 }].concat(
      loopHatches.flatMap(function(a, i) {
        return [{ id: 'row-' + i + '-left', x: 0, y: a[1], w: a[0], h: 36 },
          { id: 'row-' + i + '-right', x: a[0] + 108, y: a[1], w: 852 - a[0], h: 36 },
          { id: 'hatch-' + i + '-upper', x: a[0], y: a[1], w: 108, h: 2, kind: 'hatch', oneWay: true }
        ].concat(i ? [{ id: 'hatch-' + i + '-lower', x: a[0], y: a[1] + 36,
          w: 108, h: 2, kind: 'hatch', oneWay: true }] : []);
      })),
    saws: [
      { id: 'second-saw', x: -18, y: 306, r: 18, alive: false },
      { id: 'third-saw', x: -18, y: 234, r: 18, alive: false },
      { id: 'front-saw', x: 990, y: 162, r: 18, alive: false },
      { id: 'rear-saw', x: -18, y: 162, r: 18, alive: false },
      { id: 'giant', x: -18, y: 0, r: 18, alive: false }
    ],
    events: [
      { when: { yLt: 297, y: 280, xLt: 420 }, actions: [
        { type: 'show', ids: ['second-saw'] },
        { type: 'move', ids: ['second-saw'], to: 990, speed: 300 }] },
      { when: { yLt: 225, y: 210, x: 390 }, actions: [
        { type: 'show', ids: ['third-saw'] },
        { type: 'move', ids: ['third-saw'], to: 990, speed: 300 }] },
      { when: { groundId: 'hatch-3-upper' }, actions: [
        { type: 'show', ids: ['front-saw'] },
        { type: 'move', ids: ['front-saw'], to: 480, speed: 300 }] },
      { when: { entityAt: { id: 'front-saw', to: 480 }, afterEvent: 2 }, actions: [
        { type: 'show', ids: ['rear-saw'], delay: 0.8 },
        { type: 'move', ids: ['rear-saw'], to: 990, speed: 500, delay: 0.8 },
        { type: 'move', ids: ['front-saw'], to: 990, speed: 350, delay: 0.8 }] },
      { when: { yLt: 82, xLt: 642 }, actions: [
        { type: 'show', ids: ['giant'] },
        { type: 'sawResize', ids: ['giant'], to: 108, speed: 180 },
        { type: 'move', ids: ['giant'], to: 1080, speed: 500 }] }
    ],
    route: [{ jump: true, for: 0.18 }, { untilGroundId: 'hatch-0-upper' },
      { run: 'left', untilWrap: { axis: 'x', count: 1 } }, { run: 'left', untilX: 694, dir: 'left' }
    ].concat(hatchJumps(1), [
      { run: 'left', untilX: 402, dir: 'left' }, { run: 'right', untilWrap: { axis: 'x', count: 2 } },
      { run: 'right', untilX: 264 }
    ], hatchJumps(2), [{ run: 'right', untilX: 480 }], hatchJumps(3), [
      { run: 'left', untilX: 216, dir: 'left' },
      { untilEntity: { id: 'rear-saw', to: 0, compare: 'gte' } },
      { run: 'right', untilX: 730 }
    ], hatchJumps(4), [
      { run: 'left', untilX: 590, dir: 'left' }, { run: 'right', untilWrap: { axis: 'x', count: 3 } },
      { run: 'right', untilX: 999 }
    ])
  });

  /* 终门数据由同目录 finale.js 追加，仍使用相同的数据驱动运行时。 */
  var appendFinale = typeof module === 'object' && module.exports ?
    require('./finale.js') : root.appendPokiFinale;
  appendFinale(LEVELS, floor);

  /* ═════════════════════════ 第二章 · 可玩近似 ═════════════════════════
   * 以下依据 level-spec.md 第二章各门的相对布局与可见机关重建；
   * 所有速度、触发阈值、碰撞为可玩化推断，不是原作参数，也不宣称 1:1。
   */

  /* ── 2-1：Balls，当前 Poki 实玩重建，精确运动仍待标定 ── */
  var appendBalls = typeof module === 'object' && module.exports ?
    require('./balls.js') : root.appendPokiBalls;
  appendBalls(LEVELS);

  /* ── 1-6：按地图归位的 Platforms 复核结果 ── */

  var appendShapes = typeof module === 'object' && module.exports ?
    require('./shapes.js') : root.appendPokiShapes;
  var refreshedPlatforms = [];
  appendShapes(refreshedPlatforms);
  refreshedPlatforms.forEach(function (level) {
    var index = LEVELS.findIndex(function (old) { return old.id === level.id; });
    if (index < 0) throw new Error('Missing canonical Platforms level ' + level.id);
    LEVELS[index] = level;
  });
  var appendPartTwoShapes = typeof module === 'object' && module.exports ?
    require('./part-two-shapes.js') : root.appendPartTwoShapes;
  appendPartTwoShapes(LEVELS);

  /* ── 2-3：横向通道重组 ── */

  var appendPartTwoTunnels = typeof module === 'object' && module.exports ?
    require('./part-two-tunnels.js') : root.appendPartTwoTunnels;
  appendPartTwoTunnels(LEVELS);

  /* ── 2-5：刺廊升高 ── */

  LEVELS.push({
    id: '2-5-1', chapter: 2, doorNo: 5, stage: 1,
    name: '刺廊升高',
    spawn: spawn(70, GY),
    door: door(880, GY),
    platforms: [floor(0, 960)],
    spikes: [
      spike(330, GY, 60, { hidden: true }),
      spike(530, GY, 60, { hidden: true }),
      spike(730, GY, 60, { hidden: true })
    ],
    events: [
      { when: { x: 270 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 470 }, actions: [{ type: 'spikeUp', ids: ['s2'] }] },
      { when: { x: 670 }, actions: [{ type: 'spikeUp', ids: ['s3'] }] }
    ],
    route: [
      { run: 'right', untilX: 260 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 460 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 660 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-5-2', chapter: 2, doorNo: 5, stage: 2,
    name: '折返通道生长',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    spikes: [
      spike(280, GY, 60),
      spike(500, GY, 60),
      spike(720, GY, 60)
    ],
    route: [
      { run: 'right', untilX: 250 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 470 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 690 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-5-3', chapter: 2, doorNo: 5, stage: 3,
    name: '上升圆形物排与迷宫',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    spikes: [
      spike(200, GY, 60),
      spike(420, GY, 60),
      spike(640, GY, 60)
    ],
    route: [
      { run: 'right', untilX: 170 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 390 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 610 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-5-4', chapter: 2, doorNo: 5, stage: 4,
    name: '方形符号与移门',
    spawn: spawn(70, GY),
    door: door(700, GY, { flee: { range: 260, speed: 120, minX: 600, maxX: 880 } }),
    platforms: [floor(0, 960)],
    spikes: [
      spike(300, GY, 55),
      spike(500, GY, 55),
      spike(700, GY, 55)
    ],
    route: [
      { run: 'right', untilX: 260 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 460 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 620 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-5-5', chapter: 2, doorNo: 5, stage: 5,
    name: '狭竖房短片段',
    spawn: spawn(70, GY),
    door: door(880, 250),
    platforms: [
      floor(0, 240),
      floor(300, 120, 400),
      floor(480, 120, 350),
      floor(660, 120, 300),
      floor(840, 120, 250)
    ],
    spikes: [
      spike(820, 250, 40, { hidden: true })
    ],
    events: [
      { when: { x: 770 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] }
    ],
    route: [
      { run: 'right', untilX: 220 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 380 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 560 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 740 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  /* ── 2-6：成排下落物 ── */

  LEVELS.push({
    id: '2-6-1', chapter: 2, doorNo: 6, stage: 1,
    name: '成排下落物',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    crushers: [
      { x: 420, y: -80, w: 70, h: 70 },
      { x: 620, y: -80, w: 70, h: 70 },
      { x: 820, y: -80, w: 70, h: 70 }
    ],
    events: [
      { when: { x: 250 }, actions: [{ type: 'move', ids: ['c1'], axis: 'y', to: 450, speed: 900 }] },
      { when: { x: 450 }, actions: [{ type: 'move', ids: ['c2'], axis: 'y', to: 450, speed: 900 }] },
      { when: { x: 650 }, actions: [{ type: 'move', ids: ['c3'], axis: 'y', to: 450, speed: 900 }] }
    ],
    route: [
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-6-2', chapter: 2, doorNo: 6, stage: 2,
    name: '阶梯与下落物',
    spawn: spawn(70, GY),
    door: door(900, 250),
    platforms: [
      floor(0, 240),
      floor(300, 120, 400),
      floor(480, 120, 350),
      floor(660, 120, 300),
      floor(840, 120, 250)
    ],
    route: [
      { run: 'right', untilX: 220 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 380 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 560 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 740 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-6-3', chapter: 2, doorNo: 6, stage: 3,
    name: '整排落物的缺口',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    crushers: [
      { x: 380, y: -80, w: 80, h: 80 },
      { x: 520, y: -80, w: 80, h: 80 },
      { x: 720, y: -80, w: 80, h: 80 }
    ],
    events: [
      {
        when: { x: 200 },
        actions: [
          { type: 'move', ids: ['c1'], axis: 'y', to: 450, speed: 760 },
          { type: 'move', ids: ['c2'], axis: 'y', to: 450, speed: 760, delay: 0.18 },
          { type: 'move', ids: ['c3'], axis: 'y', to: 450, speed: 760, delay: 0.36 }
        ]
      }
    ],
    route: [
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-6-4', chapter: 2, doorNo: 6, stage: 4,
    name: '向左路线与补录钥匙',
    spawn: spawn(880, GY),
    door: door(60, GY),
    platforms: [floor(0, 960)],
    crushers: [
      { x: 700, y: -80, w: 70, h: 70 },
      { x: 480, y: -80, w: 70, h: 70 },
      { x: 260, y: -80, w: 70, h: 70 }
    ],
    events: [
      { when: { xLt: 760 }, actions: [{ type: 'move', ids: ['c1'], axis: 'y', to: 450, speed: 900 }] },
      { when: { xLt: 540 }, actions: [{ type: 'move', ids: ['c2'], axis: 'y', to: 450, speed: 900 }] },
      { when: { xLt: 320 }, actions: [{ type: 'move', ids: ['c3'], axis: 'y', to: 450, speed: 900 }] }
    ],
    route: [
      { run: 'left', untilX: -10, dir: 'left' }
    ]
  });

  LEVELS.push({
    id: '2-6-5', chapter: 2, doorNo: 6, stage: 5,
    name: '折返多层廊与落物',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    crushers: [
      { x: 360, y: -80, w: 70, h: 70 },
      { x: 600, y: -80, w: 70, h: 70 },
      { x: 820, y: -80, w: 70, h: 70 }
    ],
    spikes: [
      spike(460, GY, 50, { hidden: true })
    ],
    events: [
      { when: { x: 340 }, actions: [{ type: 'move', ids: ['c1'], axis: 'y', to: 450, speed: 880 }] },
      { when: { x: 430 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 580 }, actions: [{ type: 'move', ids: ['c2'], axis: 'y', to: 450, speed: 880 }] },
      { when: { x: 800 }, actions: [{ type: 'move', ids: ['c3'], axis: 'y', to: 450, speed: 880 }] }
    ],
    route: [
      { run: 'right', untilX: 400 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  /* ── 2-10：倒挂 ── */

  LEVELS.push({
    id: '2-10-1', chapter: 2, doorNo: 10, stage: 1,
    name: '倒挂与横板开口',
    spawn: spawn(70, GY),
    door: door(880, 126),
    platforms: [
      floor(0, 960),
      { x: 0, y: 20, w: 960, h: 40, kind: 'ledge' }
    ],
    saws: [
      { x: 560, y: 84, r: 24 }
    ],
    events: [
      { when: { x: 280 }, actions: [{ type: 'gravity', dir: -1 }] }
    ],
    route: [
      { run: 'right', untilX: 280 },
      { for: 1.1 },
      { run: 'right', untilX: 490 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-10-2', chapter: 2, doorNo: 10, stage: 2,
    name: '倒挂折返与顶刺',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [
      floor(0, 360),
      floor(560, 400),
      { x: 0, y: 20, w: 960, h: 40, kind: 'ledge' }
    ],
    spikes: [
      ceilSpike(470, 60, 60, { hidden: true })
    ],
    events: [
      { when: { x: 330 }, actions: [{ type: 'gravity', dir: -1 }] },
      { when: { x: 430 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 640 }, actions: [{ type: 'gravity', dir: 1 }] }
    ],
    route: [
      { run: 'right', untilX: 330 },
      { for: 1.0 },
      { run: 'right', untilX: 400 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 640 },
      { for: 1.1 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-10-3', chapter: 2, doorNo: 10, stage: 3,
    name: '倒挂圆形物短片段',
    spawn: spawn(70, GY),
    door: door(880, 126),
    platforms: [
      floor(0, 960),
      { x: 0, y: 20, w: 960, h: 40, kind: 'ledge' }
    ],
    saws: [
      { x: 620, y: 84, r: 26 },
      { x: 380, y: 84, r: 26 }
    ],
    events: [
      { when: { x: 260 }, actions: [{ type: 'gravity', dir: -1 }] }
    ],
    route: [
      { run: 'right', untilX: 260 },
      { for: 1.1 },
      { run: 'right', untilX: 290 },
      { run: 'right', jumpFor: 0.55, for: 0.6 },
      { run: 'right', untilX: 530 },
      { run: 'right', jumpFor: 0.55, for: 0.6 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-10-4', chapter: 2, doorNo: 10, stage: 4,
    name: '倒挂移门与圆形物',
    spawn: spawn(70, GY),
    door: door(880, 126, { motion: { axis: 'x', to: 700, speed: 60, auto: true, pingpong: true, endWait: 0.4 } }),
    platforms: [
      floor(0, 960),
      { x: 0, y: 20, w: 960, h: 40, kind: 'ledge' }
    ],
    saws: [
      { x: 480, y: 84, r: 24 }
    ],
    events: [
      { when: { x: 260 }, actions: [{ type: 'gravity', dir: -1 }] }
    ],
    route: [
      { run: 'right', untilX: 260 },
      { for: 1.1 },
      { run: 'right', untilX: 400 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-10-5', chapter: 2, doorNo: 10, stage: 5,
    name: '倒挂悬柱与符号',
    spawn: spawn(70, GY),
    door: door(900, 126),
    platforms: [
      floor(0, 960),
      { x: 0, y: 20, w: 960, h: 40, kind: 'ledge' }
    ],
    spikes: [
      ceilSpike(520, 60, 60, { hidden: true }),
      ceilSpike(760, 60, 60, { hidden: true })
    ],
    events: [
      { when: { x: 260 }, actions: [{ type: 'gravity', dir: -1 }] },
      { when: { x: 490 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 730 }, actions: [{ type: 'spikeUp', ids: ['s2'] }] }
    ],
    route: [
      { run: 'right', untilX: 260 },
      { for: 1.1 },
      { run: 'right', untilX: 460 },
      { run: 'right', jumpFor: 0.55, for: 0.6 },
      { run: 'right', untilX: 700 },
      { run: 'right', jumpFor: 0.55, for: 0.6 },
      { run: 'right', untilX: 999 }
    ]
  });

  /* ── 2-4：当前原作实玩后的旋转几何 ── */
  var appendPartTwoRotations = typeof module === 'object' && module.exports ?
    require('./part-two-rotations.js') : root.appendPartTwoRotations;
  appendPartTwoRotations(LEVELS);
  var appendPartTwoGrid = typeof module === 'object' && module.exports ?
    require('./part-two-grid.js') : root.appendPartTwoGrid;
  appendPartTwoGrid(LEVELS);
  var appendPartTwoFalling = typeof module === 'object' && module.exports ?
    require('./part-two-falling.js') : root.appendPartTwoFalling;
  appendPartTwoFalling(LEVELS);

  /* ── 2-7：按五关原作通过记录重建 ── */
  var appendPartTwoProjectiles = typeof module === 'object' && module.exports ?
    require('./part-two-projectiles.js') : root.appendPartTwoProjectiles;
  appendPartTwoProjectiles(LEVELS);

  /* ── 2-8：底部深缝与悬柱 ── */

  LEVELS.push({
    id: '2-8-1', chapter: 2, doorNo: 8, stage: 1,
    name: '底部深缝与悬柱',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [
      floor(0, 700),
      floor(800, 160),
      { x: 250, y: 0, w: 50, h: 250, kind: 'column' },
      { x: 450, y: 0, w: 50, h: 250, kind: 'column' },
      { x: 650, y: 0, w: 50, h: 250, kind: 'column' }
    ],
    spikes: [
      spike(300, GY, 60),
      spike(520, GY, 60)
    ],
    route: [
      { run: 'right', untilX: 260 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 480 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 680 },
      { run: 'right', jumpFor: 0.55, for: 0.6 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-8-2', chapter: 2, doorNo: 8, stage: 2,
    name: '阶梯顶与中央高门',
    spawn: spawn(70, GY),
    door: door(880, 250),
    platforms: [
      floor(0, 240),
      floor(300, 120, 400),
      floor(480, 120, 350),
      floor(660, 120, 300),
      floor(840, 120, 250)
    ],
    spikes: [
      spike(420, 400, 40, { hidden: true })
    ],
    events: [
      { when: { x: 380 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] }
    ],
    route: [
      { run: 'right', untilX: 220 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 380 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 560 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 740 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-8-3', chapter: 2, doorNo: 8, stage: 3,
    name: '阶梯刺顶与地面凸点',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    spikes: [
      spike(300, GY, 60, { hidden: true }),
      spike(560, GY, 60, { hidden: true }),
      ceilSpike(200, 180, 140),
      ceilSpike(420, 220, 140)
    ],
    events: [
      { when: { x: 250 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 510 }, actions: [{ type: 'spikeUp', ids: ['s2'] }] }
    ],
    route: [
      { run: 'right', untilX: 240 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 500 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-8-4', chapter: 2, doorNo: 8, stage: 4,
    name: '下压刺顶与虚线台',
    spawn: spawn(70, GY),
    door: door(760, 300),
    platforms: [
      floor(0, 260),
      floor(320, 120, 400),
      floor(500, 120, 350),
      floor(680, 140, 300)
    ],
    crushers: [
      { x: 330, y: -140, w: 380, h: 70 }
    ],
    events: [
      { when: { x: 280 }, actions: [{ type: 'move', ids: ['c1'], axis: 'y', to: 250, speed: 90 }] }
    ],
    route: [
      { run: 'right', untilX: 240 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 420 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 620 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-8-5', chapter: 2, doorNo: 8, stage: 5,
    name: '悬块与宽坑',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [
      floor(0, 300),
      floor(360, 80, 400),
      { x: 440, y: 360, w: 220, h: 16, kind: 'ledge' },
      floor(760, 200)
    ],
    route: [
      { run: 'right', untilX: 280 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 400 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 620 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  /* ── 2-9：虚线台上升与顶板分裂 ── */

  LEVELS.push({
    id: '2-9-1', chapter: 2, doorNo: 9, stage: 1,
    name: '虚线台上升与左刺墙',
    spawn: spawn(70, GY),
    door: door(880, 250),
    platforms: [
      floor(0, 240),
      floor(300, 120, 400),
      floor(480, 120, 350),
      floor(660, 120, 300),
      floor(840, 120, 250)
    ],
    route: [
      { run: 'right', untilX: 220 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 380 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 560 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 740 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-9-2', chapter: 2, doorNo: 9, stage: 2,
    name: '竖井虚线梯与柱顶刺',
    spawn: spawn(70, GY),
    door: door(900, 380),
    platforms: [
      floor(0, 300),
      floor(360, 140, 380),
      floor(540, 140, 320),
      floor(720, 240, 380)
    ],
    saws: [
      { x: 520, y: 240, r: 24 }
    ],
    route: [
      { run: 'right', untilX: 280 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 480 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 680 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-9-3', chapter: 2, doorNo: 9, stage: 3,
    name: '虚线台间连接',
    spawn: spawn(70, GY),
    door: door(900, 380),
    platforms: [
      floor(0, 300),
      { x: 340, y: 430, w: 260, h: 16, kind: 'bridge' },
      floor(660, 160, 430),
      floor(780, 180, 380)
    ],
    route: [
      { run: 'right', untilX: 280 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 540 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 740 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-9-4', chapter: 2, doorNo: 9, stage: 4,
    name: '左侧逼近刺墙与移门',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    crushers: [
      { x: -120, y: 330, w: 90, h: 120, motion: { axis: 'x', to: 260, speed: 90, auto: true } }
    ],
    spikes: [
      spike(450, GY, 55, { hidden: true }),
      spike(650, GY, 55, { hidden: true })
    ],
    events: [
      { when: { x: 410 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 610 }, actions: [{ type: 'spikeUp', ids: ['s2'] }] }
    ],
    route: [
      { run: 'right', untilX: 400 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 600 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-9-5', chapter: 2, doorNo: 9, stage: 5,
    name: '虚线环与中央高门',
    spawn: spawn(70, GY),
    door: door(480, 290),
    platforms: [
      floor(0, 960),
      floor(200, 160, 370),
      floor(610, 160, 350),
      floor(410, 140, 290)
    ],
    route: [
      { run: 'right', untilX: 170 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 340 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });



  /* ── 2-11：双层刺道 ── */

  LEVELS.push({
    id: '2-11-1', chapter: 2, doorNo: 11, stage: 1,
    name: '双层刺道与末段圆形物',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [
      floor(0, 960),
      thin(0, 300, 400)
    ],
    spikes: [
      spike(300, GY, 60, { hidden: true }),
      spike(550, GY, 60, { hidden: true }),
      spike(800, GY, 60, { hidden: true })
    ],
    events: [
      { when: { x: 260 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 510 }, actions: [{ type: 'spikeUp', ids: ['s2'] }] },
      { when: { x: 760 }, actions: [{ type: 'spikeUp', ids: ['s3'] }] }
    ],
    route: [
      { run: 'right', untilX: 250 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 500 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 750 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-11-2', chapter: 2, doorNo: 11, stage: 2,
    name: '四层缺口重组',
    spawn: spawn(70, 370),
    door: door(900, 300),
    platforms: [
      floor(0, 960),
      floor(0, 420, 370),
      floor(520, 440, 370),
      floor(600, 360, 300)
    ],
    route: [
      { run: 'right', untilX: 380 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 520 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-11-3', chapter: 2, doorNo: 11, stage: 3,
    name: '分段阶梯与钥匙补录',
    spawn: spawn(70, GY),
    door: door(880, 250),
    platforms: [
      floor(0, 240),
      floor(300, 120, 400),
      floor(480, 120, 350),
      floor(660, 120, 300),
      floor(840, 120, 250)
    ],
    spikes: [
      spike(560, 350, 50, { hidden: true })
    ],
    events: [
      { when: { x: 520 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] }
    ],
    route: [
      { run: 'right', untilX: 220 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 380 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 520 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 740 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-11-4', chapter: 2, doorNo: 11, stage: 4,
    name: '双层间歇刺槽',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    spikes: [
      spike(260, GY, 60),
      spike(520, GY, 60),
      spike(760, GY, 60)
    ],
    saws: [
      { x: 840, y: 430, r: 24 }
    ],
    route: [
      { run: 'right', untilX: 220 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 480 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 720 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-11-5', chapter: 2, doorNo: 11, stage: 5,
    name: '短台与斜向弹体',
    spawn: spawn(70, GY),
    door: door(880, 250),
    platforms: [
      floor(0, 240),
      floor(300, 120, 400),
      floor(480, 120, 350),
      floor(660, 120, 300),
      floor(840, 120, 250)
    ],
    saws: [
      { x: 380, y: 280, r: 20 },
      { x: 560, y: 230, r: 20 },
      { x: 740, y: 180, r: 20 }
    ],
    route: [
      { run: 'right', untilX: 220 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 380 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 560 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 740 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  /* ── 2-12：大空隙与空中反复改向 ── */

  LEVELS.push({
    id: '2-12-1', chapter: 2, doorNo: 12, stage: 1,
    name: '大空隙与空中反复改向',
    spawn: spawn(70, GY),
    door: door(900, 380),
    airJumps: 2,
    platforms: [
      floor(0, 260),
      floor(340, 120, 380),
      floor(560, 120, 300),
      floor(780, 180, 380)
    ],
    route: [
      { run: 'right', untilX: 220 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 440 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 660 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-12-2', chapter: 2, doorNo: 12, stage: 2,
    name: '伸长悬柱与门栅打开',
    spawn: spawn(70, GY),
    door: door(900, 380),
    platforms: [
      floor(0, 300),
      { x: 340, y: 520, w: 260, h: 16, kind: 'bridge', motion: { axis: 'y', to: 420, speed: 44, auto: true } },
      floor(700, 260, 380)
    ],
    route: [
      { run: 'right', untilX: 280 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { for: 2.2 },
      { run: 'right', untilX: 560 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-12-3', chapter: 2, doorNo: 12, stage: 3,
    name: 'T形刺顶、移门与追踪圆形物',
    spawn: spawn(70, GY),
    door: door(700, GY, { flee: { range: 260, speed: 120, minX: 600, maxX: 880 } }),
    platforms: [floor(0, 960)],
    saws: [
      { x: -100, y: 420, r: 60, motion: { axis: 'x', to: 1000, speed: 110, auto: true } }
    ],
    spikes: [
      spike(500, GY, 55, { hidden: true })
    ],
    events: [
      { when: { x: 460 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] }
    ],
    route: [
      { run: 'right', untilX: 450 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-12-4', chapter: 2, doorNo: 12, stage: 4,
    name: '小台突出与移门',
    spawn: spawn(70, GY),
    door: door(700, GY, { flee: { range: 260, speed: 120, minX: 600, maxX: 880 } }),
    platforms: [
      floor(0, 960),
      floor(300, 120, 400),
      floor(500, 120, 400)
    ],
    saws: [
      { x: 400, y: 430, r: 24 }
    ],
    route: [
      { run: 'right', untilX: 260 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 460 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-12-5', chapter: 2, doorNo: 12, stage: 5,
    name: '长综合路线',
    spawn: spawn(70, GY),
    door: door(880, 250),
    platforms: [
      floor(0, 240),
      floor(300, 120, 400),
      floor(480, 120, 350),
      floor(660, 120, 300),
      floor(840, 120, 250)
    ],
    route: [
      { run: 'right', untilX: 220 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 380 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 560 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 740 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  /* ── 2-13：地面细节与阶梯山 ── */

  LEVELS.push({
    id: '2-13-1', chapter: 2, doorNo: 13, stage: 1,
    name: '少量地面细节',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    spikes: [
      spike(300, GY, 55, { hidden: true }),
      spike(600, GY, 55, { hidden: true })
    ],
    events: [
      { when: { x: 260 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 560 }, actions: [{ type: 'spikeUp', ids: ['s2'] }] }
    ],
    route: [
      { run: 'right', untilX: 250 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 550 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-13-2', chapter: 2, doorNo: 13, stage: 2,
    name: '下降阶梯山',
    spawn: spawn(70, 250),
    door: door(900, GY),
    platforms: [
      floor(0, 300, 250),
      floor(360, 140, 330),
      floor(560, 140, 400),
      floor(760, 200, GY)
    ],
    spikes: [
      spike(820, GY, 50, { hidden: true })
    ],
    events: [
      { when: { x: 760 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] }
    ],
    route: [
      { run: 'right', untilX: 760 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-13-3', chapter: 2, doorNo: 13, stage: 3,
    name: '地面小刺换位',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    spikes: [
      spike(300, GY, 55, { hidden: true }),
      spike(520, GY, 55, { hidden: true }),
      spike(740, GY, 55, { hidden: true })
    ],
    events: [
      { when: { x: 260 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 480 }, actions: [{ type: 'spikeUp', ids: ['s2'] }] },
      { when: { x: 700 }, actions: [{ type: 'spikeUp', ids: ['s3'] }] }
    ],
    route: [
      { run: 'right', untilX: 250 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 470 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 690 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-13-4', chapter: 2, doorNo: 13, stage: 4,
    name: '折返长道与追赶圆形物',
    spawn: spawn(70, GY),
    door: door(900, GY),
    platforms: [floor(0, 960)],
    saws: [
      { x: -120, y: 420, r: 60, motion: { axis: 'x', to: 1000, speed: 120, auto: true } }
    ],
    spikes: [
      spike(400, GY, 55, { hidden: true }),
      spike(700, GY, 55, { hidden: true })
    ],
    events: [
      { when: { x: 360 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 660 }, actions: [{ type: 'spikeUp', ids: ['s2'] }] }
    ],
    route: [
      { run: 'right', untilX: 350 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 650 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '2-13-5', chapter: 2, doorNo: 13, stage: 5,
    name: '虚线台与移刺墙',
    spawn: spawn(70, GY),
    door: door(880, 400),
    platforms: [
      floor(0, 300),
      { x: 340, y: 430, w: 280, h: 16, kind: 'bridge' },
      floor(660, 300, 400)
    ],
    crushers: [
      { x: -140, y: 340, w: 90, h: 110, motion: { axis: 'x', to: 240, speed: 90, auto: true } }
    ],
    route: [
      { run: 'right', untilX: 280 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 590 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  /* ── 2-14-final：连续末门（单屏压缩版） ── */

  LEVELS.push({
    id: '2-14-final', chapter: 2, doorNo: 14, stage: 1,
    name: '连续末门：变形走廊与收集圆点',
    spawn: spawn(70, GY),
    door: door(700, GY, { flee: { range: 260, speed: 120, minX: 600, maxX: 880 } }),
    platforms: [floor(0, 960)],
    saws: [
      { x: -140, y: 420, r: 64, motion: { axis: 'x', to: 1000, speed: 100, auto: true } }
    ],
    spikes: [
      spike(300, GY, 55, { hidden: true }),
      spike(520, GY, 55, { hidden: true })
    ],
    events: [
      { when: { x: 260 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
      { when: { x: 480 }, actions: [{ type: 'spikeUp', ids: ['s2'] }] }
    ],
    route: [
      { run: 'right', untilX: 250 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 470 },
      { run: 'right', jumpFor: 0.5, for: 0.55 },
      { run: 'right', untilX: 999 }
    ]
  });

  /* ═════════════════════════ 第三章 · 逐关实玩核对中 ═════════════════════════ */

  LEVELS.push({
    id: '3-1-1', chapter: 3, doorNo: 1, stage: 1,
    name: '旋转星形物与三层折返',
    theme: 'poki-reference', retryOnInput: true, doorRequiresGround: true,
    inferred: true, referenceColors: { background: '#fead4c', solid: '#ab7d50' },
    referencePlatformPixels: {
      'top-beam': [[0, 0, 719, 36], [719, 0, 1, 36, '#c28a4f']],
      'middle-beam': [[1, 0, 719, 36], [0, 0, 1, 36, '#c28a4f']]
    },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: false,
      evidence: 'poki3-first-continuous-r14; source-after-door-r14 shows 3-1-2',
      pending: 'Inner orbit reveal/expansion triggers, angular timing, star animation, continuous native route comparison.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
      gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 150, y: 79 },
    door: { x: 786, y: 360, w: 36, h: 36 },
    platforms: [
      { id: 'room-left', x: 0, y: 0, w: 102, h: 540 },
      { id: 'room-right', x: 858, y: 0, w: 102, h: 540 },
      { id: 'top-beam', x: 102, y: 108, w: 720, h: 36 },
      { id: 'middle-beam', x: 138, y: 252, w: 720, h: 36 },
      floor(102, 756, 396, { id: 'room-floor' })
    ],
    saws: Array.from({ length: 10 }, function (_, i) {
      var radius = i < 8 ? 144 : 72;
      var phase = 0.49 + (i < 8 ? i * Math.PI / 4 : (i - 8) * Math.PI);
      return { id: 'orbit-' + i, x: 480 + Math.cos(phase) * radius,
        y: 252 + Math.sin(phase) * radius, r: 18, star: true, alive: i < 8,
        orbit: { x: 480, y: 252, radius: radius, phase: phase, speed: -Math.PI / 6 } };
    }),
    events: [
      { when: { xLt: 606, y: 150, yLt: 260 },
        actions: [{ type: 'show', ids: ['orbit-8', 'orbit-9'] }] },
      { when: { x: 606, y: 350 },
        actions: [{ type: 'orbitRadius', ids: ['orbit-8', 'orbit-9'], to: 720, speed: 320 }] }
    ],
    route: [
      { run: 'right', for: 0.7 },
      { run: 'right', jump: true, for: 0.1 },
      { run: 'right', for: 0.2 },
      { run: 'right', jump: true, for: 0.2 },
      { run: 'right', for: 0.1 },
      { run: 'right', jump: true, for: 0.3 },
      { run: 'right', for: 0.1 },
      { run: 'left', for: 0.4 },
      { run: 'left', jump: true, for: 0.1 },
      { run: 'left', for: 1 },
      { run: 'left', jump: true, for: 0.2 },
      { run: 'left', for: 0.2 },
      { run: 'right', for: 0.2 },
      { run: 'right', jump: true, for: 0.2 },
      { run: 'right', for: 0.1 },
      { run: 'right', jump: true, for: 0.3 },
      { run: 'right', for: 0.2 },
      { run: 'right', jump: true, for: 0.1 },
      { run: 'right', for: 0.7 }
    ]
  });

  LEVELS.push({
    id: '3-1-2', chapter: 3, doorNo: 1, stage: 2,
    name: '虚线竖梯与星形物',
    theme: 'poki-reference', retryOnInput: true, doorRequiresGround: true,
    inferred: true, referenceColors: { background: '#fead4c', solid: '#ab7d50' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: false,
      evidence: 'poki3-second-continuous-r19; source-entry-after-second-r19 shows 3-1-3',
      pending: 'Exact orbit triggers, normalized angular and translation timing, star animation, native local route.'
    },
    referencePlatformPixels: {
      'room-left': [[1, 0, 35, 432]],
      'room-right': [[0, 0, 35, 432]],
      'ladder-0': [[2, 0, 10, 4], [14, 0, 9, 4], [25, 0, 9, 4]],
      'ladder-1': [[3, 0, 8, 4], [14, 0, 9, 4], [25, 0, 9, 4]],
      'ladder-2': [[2, 0, 10, 4], [14, 0, 9, 4], [25, 0, 9, 4]],
      'ladder-3': [[3, 0, 8, 4], [14, 0, 9, 4], [25, 0, 9, 4]]
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
      gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 834, y: 79 },
    door: { x: 786, y: 288, w: 36, h: 36 },
    platforms: [
      { id: 'room-left', x: 66, y: 0, w: 36, h: 432 },
      { id: 'room-right', x: 858, y: 0, w: 36, h: 432 },
      { id: 'top-beam', x: 138, y: 108, w: 720, h: 36 },
      { id: 'partition', x: 174, y: 144, w: 36, h: 144 },
      { id: 'room-floor', x: 102, y: 324, w: 756, h: 108 },
      { id: 'ladder-0', x: 102, y: 180, w: 36, h: 4 },
      { id: 'ladder-1', x: 138, y: 216, w: 36, h: 4 },
      { id: 'ladder-2', x: 102, y: 252, w: 36, h: 4 },
      { id: 'ladder-3', x: 138, y: 288, w: 36, h: 4 },
      { id: 'hidden-block', x: 498, y: 288, w: 36, h: 36,
        hidden: true, solid: false }
    ],
    saws: Array.from({ length: 8 }, function (_, i) {
      var phase = i * Math.PI / 4;
      return { id: 'shaft-orbit-' + i, x: 660 + Math.cos(phase) * 144,
        y: 90 + Math.sin(phase) * 144, r: 18, star: true,
        orbit: { x: 660, y: 90, radius: 144, phase: phase, speed: -Math.PI / 4 } };
    }),
    events: [
      { when: { xLt: 680 }, actions: [
        { type: 'orbitRadius', ids: Array.from({ length: 8 }, function (_, i) { return 'shaft-orbit-' + i; }), to: 108, speed: 360 },
        { type: 'orbitSpeed', ids: Array.from({ length: 8 }, function (_, i) { return 'shaft-orbit-' + i; }), speed: -Math.PI * 2 },
        { type: 'orbitCenter', ids: Array.from({ length: 8 }, function (_, i) { return 'shaft-orbit-' + i; }), x: 138, y: 90, speed: 330 }
      ] },
      { when: { y: 144 }, actions: [
        { type: 'orbitCenter', ids: Array.from({ length: 8 }, function (_, i) { return 'shaft-orbit-' + i; }), x: 138, y: 306, speed: 180 }
      ] },
      { when: { y: 291, x: 198 }, actions: [
        { type: 'orbitCenter', ids: Array.from({ length: 8 }, function (_, i) { return 'shaft-orbit-' + i; }), x: 804, y: 306, speed: 330 }
      ] },
      { when: { x: 360, y: 250 }, actions: [{ type: 'show', ids: ['hidden-block'] }] }
    ],
    route: [
      { for: 0.3 },
      { run: 'left', untilX: 755, dir: 'left' },
      { orbitFollowLeft: 105, untilX: 110, dir: 'left' },
      { brakeX: 108, for: 0.8 },
      { run: 'right', untilX: 140 },
      { run: 'left', untilX: 113, dir: 'left' },
      { brakeX: 113, untilY: { to: 223 } },
      { run: 'right', untilX: 145 },
      { brakeX: 145, untilGroundId: 'ladder-3' },
      { run: 'left', untilX: 113, dir: 'left' },
      { run: 'right', untilX: 212 },
      { run: 'right', for: 7 / 30 },
      { for: 2 / 30 },
      { run: 'right', for: 10 / 30 },
      { for: 1 / 30 },
      { run: 'right', for: 1 / 30 },
      { run: 'right', jump: true, for: 3 / 30 },
      { for: 1 / 30 },
      { run: 'right', for: 1 / 30 },
      { run: 'right', jump: true, for: 1 / 30 },
      { for: 1 / 30 },
      { run: 'right', for: 6 / 30 },
      { run: 'right', jump: true, for: 1 / 30 },
      { run: 'right', for: 5 / 30 },
      { run: 'right', jump: true, for: 1 / 30 },
      { for: 1 / 30 },
      { run: 'right', for: 3 / 30 },
      { for: 1 / 30 },
      { run: 'right', for: 4 / 30 }
    ]
  });

  LEVELS.push({
    id: '3-1-3', chapter: 3, doorNo: 1, stage: 3,
    name: '双环星形物与绕行门',
    theme: 'poki-reference', retryOnInput: true, doorRequiresGround: true,
    inferred: true, referenceColors: { background: '#fead4c', solid: '#ab7d50' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: false,
      evidence: 'poki3-third-continuous-r3; source-entry-after-third-r3 confirms four progress squares and 3-1-4',
      pending: 'Exact trigger coordinate, angular timing, ring expansion timing and star animation.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
      gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 150, y: 223 },
    door: { id: 'orbit-door', x: 822, y: 216, w: 36, h: 36,
      orbit: { x: 462, y: 234, radius: Math.hypot(360, 18),
        phase: Math.atan2(-18, 360), speed: -2, active: false } },
    platforms: [{ id: 'long-beam', x: 0, y: 252, w: 960, h: 36 }],
    saws: Array.from({ length: 12 }, function (_, i) {
      var outer = i >= 8, radius = outer ? 270 : 144;
      var phase = outer ? (i - 8) * Math.PI / 2 : i * Math.PI / 4;
      return { id: 'double-ring-' + i, x: 480 + Math.cos(phase) * radius,
        y: 252 + Math.sin(phase) * radius, r: 18, star: true,
        orbit: { x: 480, y: 252, radius: radius, phase: phase, speed: outer ? 1.2 : -1.2 } };
    }),
    events: [
      { when: { x: 540 }, actions: [
        { type: 'orbitRadius', ids: ['double-ring-8', 'double-ring-9', 'double-ring-10', 'double-ring-11'], to: 324, speed: 180 },
        { type: 'orbitSpeed', ids: ['double-ring-8', 'double-ring-9', 'double-ring-10', 'double-ring-11'], speed: 2 },
        { type: 'orbitStart', ids: ['orbit-door'] },
        { type: 'orbitRadius', ids: ['orbit-door'], to: 324, speed: 120 }
      ] }
    ],
    route: [
      { for: 0.15 },
      { run: 'right', orbitFloorCross: 65, untilX: 838 },
      { brakeX: 846, for: 0.1 },
      { holdX: 846, untilDoorReturn: { x: 780, y: 205 } },
      { followDoor: true, for: 6 }
    ]
  });

  LEVELS.push({
    id: '3-1-4', chapter: 3, doorNo: 1, stage: 4,
    name: '诱落星环再跨断台',
    theme: 'poki-reference', retryOnInput: true, doorRequiresGround: true,
    fullJump: true, inferred: true,
    referenceColors: { background: '#fead4c', solid: '#ab7d50' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: false,
      evidence: 'poki3-fourth-continuous-r13, native 76/76; independent fifth entry',
      pending: 'Exact clock rate, trigger boundary, small-star sink and sprite animation.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 800,
      gravity: 8000, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 834, y: 115 },
    door: { x: 822, y: 396, w: 36, h: 36 },
    platforms: [
      { id: 'left-wall', x: 0, y: 0, w: 102, h: 468 },
      { id: 'right-wall', x: 858, y: 0, w: 102, h: 468 },
      { id: 'top-dashes', x: 138, y: 144, w: 720, h: 5, kind: 'hatch', oneWay: true },
      { id: 'left-post', x: 246, y: 144, w: 36, h: 36 },
      { id: 'right-post', x: 642, y: 144, w: 36, h: 36 },
      { id: 'first-ledge', x: 174, y: 432, w: 180, h: 36 },
      { id: 'second-ledge', x: 426, y: 432, w: 72, h: 36 },
      { id: 'third-ledge', x: 570, y: 432, w: 180, h: 36 },
      { id: 'last-ledge', x: 822, y: 432, w: 138, h: 36 }
    ],
    referencePlatformPixels: { 'top-dashes': [
      [3,0,8,5],[14,0,9,5],[25,0,9,5],[38,0,9,5],[50,0,9,5],[61,0,9,5],
      [74,0,10,5],[86,0,9,5],[97,0,9,5],[108,0,36,5],[146,0,9,5],[158,0,9,5],
      [169,0,9,5],[182,0,10,5],[194,0,8,5],[205,0,9,5],[219,0,8,5],[229,0,10,5],
      [241,0,9,5],[254,0,9,5],[266,0,9,5],[277,0,9,5],[290,0,10,5],[302,0,8,5],
      [313,0,9,5],[326,0,9,5],[337,0,10,5],[349,0,9,5],[362,0,9,5],[374,0,8,5],
      [384,0,10,5],[398,0,9,5],[409,0,9,5],[421,0,9,5],[434,0,9,5],[445,0,10,5],
      [457,0,8,5],[470,0,9,5],[482,0,8,5],[492,0,10,5],[504,0,36,5],[542,0,9,5],
      [553,0,9,5],[565,0,8,5],[578,0,9,5],[589,0,9,5],[600,0,10,5],[614,0,9,5],
      [625,0,9,5],[637,0,9,5],[650,0,9,5],[661,0,9,5],[673,0,8,5],[686,0,9,5],
      [697,0,9,5],[708,0,10,5]
    ] },
    saws: Array.from({ length: 12 }, function (_, i) {
      var phases = i < 6 ? [0.1801, 0.7770, 1.3474, 3.3148, 3.9025, 4.4896] :
        [1.7401, 2.3305, 2.9211, 4.8865, 5.4759, 6.0660];
      var cx = i < 6 ? 264 : 660, phase = phases[i % 6];
      return { id: 'ledge-ring-' + i, x: cx + Math.cos(phase) * 135,
        y: 126 + Math.sin(phase) * 135, r: 18, star: true, collisionScale: 2 / 3,
        orbit: { x: cx, y: 126, radius: 135, phase: phase, speed: -1.464 } };
    }).concat([
      { id: 'first-small-star', x: 336, y: 432, r: 18, star: true, collisionScale: 2 / 3 },
      { id: 'second-small-star', x: 660, y: 432, r: 18, star: true, collisionScale: 2 / 3 }
    ]),
    events: [
      { when: { x: 300, y: 330 }, actions: [
        { type: 'move', ids: ['first-small-star'], axis: 'y', to: 444, speed: 120 }
      ] },
      { when: { x: 324, y: 330 }, actions: [
        { type: 'orbitFall', ids: Array.from({ length: 6 }, function (_, i) {
          return 'ledge-ring-' + i;
        }), gravity: 8000 }
      ] }
    ],
    route: [
      { for: 0.15 },
      { orbitFollowLeft: 80, orbitTopRows: true, dir: 'left', untilX: 143 },
      { run: 'left', dir: 'left', untilX: 108 },
      { holdX: 110, untilY: { to: 147 } },
      { holdX: 194, untilGroundId: 'first-ledge' },
      { run: 'right', untilX: 282 },
      { for: 0.08 },
      { run: 'right', jump: true, untilX: 318 },
      { run: 'left', dir: 'left', untilX: 194 },
      { for: 0.9 },
      { run: 'right', untilX: 294 },
      { run: 'right', jump: true, untilX: 330 },
      { jump: true, for: 0.25 },
      { run: 'right', untilX: 346 },
      { run: 'right', jump: true, untilGroundId: 'second-ledge' },
      { run: 'right', untilX: 486 },
      { run: 'right', jump: true, untilGroundId: 'third-ledge' },
      { run: 'right', untilX: 618 },
      { run: 'right', jump: true, for: 0.22 },
      { run: 'right', untilX: 738 },
      { run: 'right', jump: true, untilGroundId: 'last-ledge' },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '3-1-5', chapter: 3, doorNo: 1, stage: 5,
    name: '移动圆心绕过悬空星阵',
    theme: 'poki-reference', retryOnInput: true, inferred: true,
    referenceColors: { background: '#fead4c', solid: '#ab7d50' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: false,
      evidence: 'poki3-fifth-native-r2, 60/60 trusted; independent map after r2',
      pending: 'Precise orbit clock, marker pixel profile, jump effect and turning behavior.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 800,
      gravity: 8000, maxFall: 1900, acceleration: 10000, friction: 10000 },
    spawn: { x: 78, y: 223 },
    door: { x: 858, y: 216, w: 36, h: 42 },
    platforms: [{ id: 'orbit-spawn-pad', x: 67, y: 252, w: 35, h: 36 }],
    // Visible source r2 entry: the fixed stars retain this contour in frames
    // 24, 48, 72 and 96. Coordinates are relative to each star center.
    // This profile changes drawing only; contact radius and orbit stay intact.
    referenceSawPixels: { star: [
      [-9,-18,5,5],[5,-18,4,5],[-11,-13,9,2],[2,-13,10,2],
      [-13,-11,27,2],[-18,-9,36,5],[-13,-4,27,2],[-11,-2,23,4],
      [-13,2,27,2],[-18,4,36,5],[-13,9,27,2],
      [-11,11,9,3],[2,11,10,3],[-9,14,5,4],[5,14,4,4]
    ] },
    playerOrbit: { x: 192, y: 234, radius: 108, angle: Math.PI,
      moveSpeed: 100, angularSpeed: 4, acceleration: 40 },
    saws: [54, 414].flatMap(function (y) {
      return Array.from({ length: 9 }, function (_, i) {
        return { id: 'orbit-row-' + y + '-' + i, x: 48 + i * 108, y: y,
          r: 18, star: true };
      });
    }).concat([156, 336, 480, 624, 768].map(function (x, i) {
      return { id: 'orbit-middle-' + i, x: x, y: 234, r: 18, star: true };
    })),
    route: [{ run: 'right', for: 10 }]
  });

  LEVELS.push({
    id: '3-2-1', chapter: 3, doorNo: 2, stage: 1,
    name: '两侧是假门，折返等中间出口',
    theme: 'poki-reference', retryOnInput: true, doorRequiresGround: true,
    inferred: true, fullJump: true, shapeAnimation: true,
    referenceColors: { background: '#feb076', solid: '#9e7842' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'poki3-second-door-first-native-r8-center-wait:44/44 trusted inputs; source-after-first-r8 confirms 3-2-2.',
      pending: 'Reveal delays, trigger bounds, character animation and phone fidelity remain unverified.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 800, gravity: 8000, maxFall: 900,
      acceleration: 10000, friction: 10000, airFriction: 10000 },
    spawn: { x: 258, y: 331 },
    door: { id: 'exit', x: 462, y: 324, w: 36, h: 36, hidden: true },
    platforms: [
      { id: 'room-left', x: 0, y: 0, w: 102, h: 540 },
      { id: 'room-right', x: 858, y: 0, w: 102, h: 540 },
      { id: 'room-ceiling', x: 102, y: 0, w: 756, h: 216 },
      floor(102, 756, 360, { id: 'room-floor' })
    ],
    pits: [606, 714, 318, 210].map(function (x, i) {
      return { id: 'shaft-' + i, x: x, y: 360, w: 0, open: false };
    }),
    sensors: [750, 174].map(function (x, i) {
      return { id: 'false-door-' + i, kind: 'decoy-door',
        x: x, y: 324, w: 36, h: 36, hidden: i === 1,
        hitBox: { x: x + 6, y: 330, w: 24, h: 30 },
        actions: [{ type: 'kill', cause: 'false-door' }] };
    }),
    events: [
      { when: { x: 540 }, actions: [
        { type: 'pitMorph', ids: ['shaft-0'], right: 642, speed: 480, depthSpeed: 99999 }
      ] },
      { when: { x: 678 }, actions: [
        { type: 'pitMorph', ids: ['shaft-1'], right: 750, speed: 480, depthSpeed: 99999 },
        { type: 'show', ids: ['false-door-1'], delay: 0.75 }
      ] },
      { when: { afterEvent: 1, xLt: 402 }, actions: [
        { type: 'pitMorph', ids: ['shaft-2'], right: 354, speed: 480, depthSpeed: 99999 }
      ] },
      { when: { afterEvent: 2, xLt: 300 }, actions: [
        { type: 'pitMorph', ids: ['shaft-3'], right: 246, speed: 480, depthSpeed: 99999 },
        { type: 'doorShow', delay: 1 }
      ] }
    ],
    route: [
      { run: 'right', untilX: 582 },
      { run: 'right', jump: true, for: 0.205 }, { untilGround: true },
      { run: 'right', untilX: 675 }, { for: 0.03 },
      { run: 'left', dir: 'left', untilX: 669 },
      { run: 'left', jump: true, for: 0.205 }, { untilGround: true },
      { run: 'left', dir: 'left', untilX: 378 },
      { run: 'left', jump: true, for: 0.205 }, { untilGround: true },
      { brakeX: 288, untilStopX: 288 }, { brakeX: 288, for: 1.1 },
      { run: 'right', jump: true, for: 0.245 }, { untilGround: true },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '3-2-2', chapter: 3, doorNo: 2, stage: 2,
    name: '移柱开槽，趁地面下沉跃上右岸',
    theme: 'poki-reference', retryOnInput: true, doorRequiresGround: true,
    inferred: true, fullJump: true, shapeAnimation: true,
    referenceColors: { background: '#feb076', solid: '#9e7842' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'poki3-second-door-second-native-r3 and contiguous r3-exit; source-after-second-r3-exit confirms 3-2-3.',
      pending: 'Movement timing, trigger/contact bounds, column shrink and character animation require further calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 800, gravity: 8000, maxFall: 900,
      acceleration: 10000, friction: 10000, airFriction: 10000 },
    spawn: { x: 186, y: 331 },
    door: { x: 750, y: 324, w: 36, h: 36 },
    platforms: [
      { id: 'room-left', x: 0, y: 0, w: 102, h: 540 },
      { id: 'room-right', x: 858, y: 0, w: 102, h: 540 },
      { id: 'room-ceiling', x: 102, y: 0, w: 756, h: 180 },
      floor(102, 108, 360, { id: 'left-bank' }),
      floor(210, 36, 360, { id: 'first-shutter' }),
      floor(246, 36, 360, { id: 'first-column' }),
      floor(282, 72, 360, { id: 'middle-column' }),
      floor(354, 36, 360, { id: 'second-shutter' }),
      floor(390, 288, 360, { id: 'sinking-floor' }),
      floor(678, 72, 360, { id: 'right-shutter' }),
      floor(750, 108, 360, { id: 'door-bank' })
    ],
    events: [
      { when: { x: 198 }, actions: [
        { type: 'move', ids: ['first-shutter'], to: 174, speed: 480 }
      ] },
      { when: { x: 252 }, actions: [
        { type: 'move', ids: ['first-column'], to: 210, speed: 480 }
      ] },
      { when: { x: 336 }, actions: [
        { type: 'move', ids: ['second-shutter'], to: 390, speed: 480 }
      ] },
      { when: { x: 600 }, actions: [
        { type: 'move', ids: ['sinking-floor', 'second-shutter'], axis: 'y', to: 720, speed: 480 }
      ] },
      { when: { x: 690 }, actions: [
        { type: 'move', ids: ['middle-column'], to: 678, speed: 200 }
      ] },
      { when: { x: 702 }, actions: [
        { type: 'platformResize', ids: ['right-shutter'], axis: 'w', to: 36, speed: 480 }
      ] },
      { when: { entityAt: { id: 'middle-column', to: 462, compare: 'gte' } }, actions: [
        { type: 'platformResize', ids: ['middle-column'], axis: 'w', to: 0, speed: 200 / 3 }
      ] }
    ],
    route: [
      { run: 'right', untilX: 198 },
      { run: 'right', jump: true, for: 0.24 }, { untilGround: true },
      { run: 'right', untilX: 330 },
      { run: 'right', jump: true, for: 0.21 }, { untilGround: true },
      { run: 'right', untilX: 594 },
      { run: 'right', jump: true, for: 0.21 }, { untilGround: true },
      { run: 'right', untilX: 702 },
      { run: 'right', jump: true, for: 0.21 }, { untilGround: true },
      { run: 'right', untilX: 810 }, { brakeX: 810, for: 2.2 },
      { run: 'left', dir: 'left', untilX: 740 }
    ]
  });

  LEVELS.push({
    id: '3-2-3', chapter: 3, doorNo: 2, stage: 3,
    name: '开槽、升柱，跃过抬高出口的侧刺',
    theme: 'poki-reference', retryOnInput: true,
    inferred: true, fullJump: true, shapeAnimation: true,
    referenceColors: { background: '#feb076', solid: '#9e7842' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'poki3-second-door-third-native-r3-final-hop:32/32 trusted inputs; source-after-third-r3 shows 3-2-4.',
      pending: 'Trigger bounds, brief middle-block flight, side-spike animation and phone fidelity need calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 800, gravity: 8000, maxFall: 900,
      acceleration: 10000, friction: 10000, airFriction: 10000 },
    spawn: { x: 798, y: 331 },
    door: { x: 138, y: 324, w: 36, h: 36 },
    referenceSpikePixels: { 'exit-side-spike': [
      [0,0,2,2], [0,2,7,3], [0,5,11,4], [0,9,7,2], [0,11,2,2],
      [0,13,7,3], [0,16,11,4], [0,20,7,2], [0,22,2,3],
      [0,25,7,2], [0,27,11,5], [0,32,7,2], [0,34,2,2]
    ] },
    platforms: [
      { id: 'room-left', x: 0, y: 0, w: 102, h: 540 },
      { id: 'room-right', x: 858, y: 0, w: 102, h: 540 },
      { id: 'room-ceiling', x: 102, y: 0, w: 756, h: 144 },
      floor(102, 756, 360, { id: 'room-floor' }),
      { id: 'first-column', x: 498, y: 360, w: 36, h: 36 },
      { id: 'flying-column', x: 354, y: 360, w: 36, h: 36 },
      { id: 'exit-column', x: 138, y: 360, w: 36, h: 36 }
    ],
    pits: [678, 534, 390, 246].map(function (x, i) {
      return { id: 'shaft-' + i, x: x, y: 360, w: 0, open: false };
    }),
    spikes: [
      { id: 'exit-side-spike', x: 174, y: 324, w: 12, h: 36,
        dir: 'right', hidden: true, collisionBox: [2, 3, 10, 31] }
    ],
    events: [
      { when: { xLt: 756 }, actions: [
        { type: 'pitMorph', ids: ['shaft-0'], right: 714, speed: 480, depthSpeed: 99999 }
      ] },
      { when: { xLt: 564 }, actions: [
        { type: 'move', ids: ['first-column'], axis: 'y', to: 324, speed: 480 }
      ] },
      { when: { xLt: 546 }, actions: [
        { type: 'pitMorph', ids: ['shaft-1'], right: 570, speed: 480, depthSpeed: 99999 }
      ] },
      { when: { xLt: 432 }, actions: [
        { type: 'move', ids: ['flying-column'], axis: 'y', to: 288, speed: 480 }
      ] },
      { when: { xLt: 402, entityAt: {
        id: 'flying-column', axis: 'y', to: 300, compare: 'lte'
      } }, actions: [
        { type: 'pitMorph', ids: ['shaft-2'], right: 426, speed: 480, depthSpeed: 99999 }
      ] },
      { when: { entityAt: { id: 'flying-column', axis: 'y', to: 288, compare: 'lte' } },
        actions: [{ type: 'move', ids: ['flying-column'], axis: 'y',
          to: 324, speed: 480, delay: 0.13 }] },
      { when: { xLt: 324 }, actions: [
        { type: 'pitMorph', ids: ['shaft-3'], right: 282, speed: 480, depthSpeed: 99999 }
      ] },
      { when: { xLt: 222 }, actions: [
        { type: 'move', ids: ['exit-column'], axis: 'y', to: 324, speed: 480 },
        { type: 'doorMove', toY: 288, speed: 480 },
        { type: 'spikeUp', ids: ['exit-side-spike'] }
      ] }
    ],
    route: [
      { run: 'left', dir: 'left', untilX: 738 },
      { run: 'left', jump: true, for: 0.21 }, { untilGround: true },
      { run: 'left', dir: 'left', untilX: 540 },
      { run: 'left', jump: true, for: 0.24 }, { untilGround: true },
      { run: 'left', dir: 'left', untilX: 396 },
      { run: 'left', for: 0.21 }, { untilGround: true },
      { run: 'left', dir: 'left', untilX: 300 },
      { run: 'left', jump: true, for: 0.21 }, { untilGround: true },
      { brakeX: 204, untilStopX: 204 },
      { run: 'left', jump: true, untilX: 0, dir: 'left' }
    ]
  });

  LEVELS.push({
    id: '3-2-4', chapter: 3, doorNo: 2, stage: 4,
    name: '等裂缝合拢，借顶板跃坑，再乘隐藏升降台',
    theme: 'poki-reference', retryOnInput: true, inferred: true,
    fullJump: true, shapeAnimation: true,
    referenceColors: { background: '#feb076', solid: '#9e7842' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'poki3-second-door-fourth-native-r13-column-jump:34/34 trusted inputs; source-after-fourth-r13 shows 3-2-5.',
      pending: 'Exact trigger bounds, jump impulse, moving frames and phone fidelity need calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 2800, gravity: 8000, maxFall: 900, maxRise: 3200,
      acceleration: 10000, friction: 10000, airFriction: 10000 },
    killAbove: 0,
    spawn: { x: 42, y: 331 },
    door: { x: 894, y: 324, w: 36, h: 36 },
    platforms: [
      floor(0, 174, 360, { id: 'first-bank' }),
      floor(174, 0, 360, { id: 'first-fill' }),
      floor(210, 108, 360, { id: 'second-bank' }),
      floor(354, 216, 360, { id: 'middle-bank' }),
      floor(642, 144, 360, { id: 'right-bank' }),
      floor(822, 138, 360, { id: 'exit-bank' }),
      { id: 'first-ceiling', x: 282, y: 216, w: 72, h: 36 },
      { id: 'second-ceiling', x: 462, y: 216, w: 72, h: 36 },
      { id: 'moving-column', x: 498, y: 324, w: 36, h: 36 },
      { id: 'new-ceiling', x: 534, y: 144, w: 108, h: 36, solid: false, alive: false },
      { id: 'right-pillar', x: 642, y: 360, w: 36, h: 108 },
      { id: 'last-lift', x: 786, y: 432, w: 36, h: 36, solid: false, alive: false }
    ],
    events: [
      { when: { x: 162, xLt: 186, groundId: 'first-bank' }, actions: [
        { type: 'platformResize', ids: ['first-fill'], to: 36, speed: 480, delay: 0.6 }
      ] },
      { when: { x: 486 }, actions: [
        { type: 'move', ids: ['moving-column'], to: 579, speed: 480 }
      ] },
      { when: { x: 534, xLt: 582, yLt: 300 }, actions: [
        { type: 'stop', ids: ['moving-column'] },
        { type: 'position', ids: ['moving-column'], x: 546 },
        { type: 'show', ids: ['new-ceiling'] }
      ] },
      { when: { entityAt: { id: 'moving-column', to: 579 }, y: 300 }, actions: [
        { type: 'move', ids: ['moving-column'], axis: 'y', to: 720, speed: 480 }
      ] },
      { when: { x: 708 }, actions: [
        { type: 'move', ids: ['right-pillar'], axis: 'y', to: 252, speed: 1080 }
      ] },
      { when: { x: 768 }, actions: [
        { type: 'move', ids: ['right-pillar'], axis: 'x', to: 750, speed: 216 }
      ] },
      { when: { x: 786, xLt: 828, y: 395 }, actions: [
        { type: 'show', ids: ['last-lift'] }
      ] },
      { when: { groundId: 'last-lift' }, actions: [
        { type: 'move', ids: ['last-lift'], axis: 'y', to: 360, speed: 480, delay: 1.5 }
      ] }
    ],
    route: [
      { run: 'right', untilX: 153 }, { brakeX: 168, untilStopX: 168 },
      { untilEntity: { id: 'first-fill', axis: 'w', to: 36 } },
      { run: 'right', untilX: 300 },
      { run: 'right', jump: true, for: 0.24 }, { untilGround: true },
      { run: 'right', untilX: 519 },
      { run: 'right', jump: true, for: 0.33 }, { untilGround: true },
      { run: 'right', untilX: 771 }, { brakeX: 783, untilStopX: 783 },
      { untilEntity: { id: 'last-lift', axis: 'y', to: 360 } },
      { run: 'right', untilX: 999 }
    ]
  });

  var fifthStairs = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) {
    return floor(138 + i * 72, 72, 108 + i * 36, { id: 'stair-' + i });
  });
  var fifthStairIds = fifthStairs.map(function (p) { return p.id; });
  LEVELS.push({
    id: '3-2-5', chapter: 3, doorNo: 2, stage: 5,
    name: '折返撞壁恢复细柱，试跳避升柱，再等暗台',
    theme: 'poki-reference', retryOnInput: true, inferred: true,
    fullJump: true, shapeAnimation: true,
    referenceColors: { background: '#feb076', solid: '#9e7842' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Contiguous native r13/r14/r15:134/134 trusted inputs; source-after-fifth-r15 shows third map with next door selected.',
      pending: 'Exact jump impulse, trigger bounds, animation and phone fidelity need calibration.'
    },
    referencePlatformPixels: {
      'wall-bump': { shiftAtX: 889,
        initial: [[13, 1, 1, 2], [3, 3, 11, 2], [1, 5, 13, 14],
          [3, 19, 11, 2], [13, 21, 1, 2]],
        shifted: [[3, 1, 1, 2], [0, 3, 4, 18], [3, 21, 1, 2]] }
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 100000, airFriction: 100000 },
    spawn: { x: 870, y: 367 },
    door: { x: 102, y: 72, w: 36, h: 36 },
    platforms: [
      { id: 'left-wall', x: 0, y: 0, w: 102, h: 540 },
      floor(102, 36, 108, { id: 'exit-stub' }),
      { id: 'right-wall', x: 893, y: 0, w: 67, h: 540 },
      floor(714, 179, 396, { id: 'right-bank' })
    ].concat(fifthStairs, [
      { id: 'wall-bump', x: 879, y: 330, w: 14, h: 24, solid: false, alive: false },
      { id: 'hidden-lift', x: 192, y: 396, w: 36, h: 36, solid: false, alive: false }
    ]),
    events: [
      { when: { xLt: 642, yLt: 330 }, actions: [
        { type: 'platformResize', ids: fifthStairIds, to: 0, speed: 72, centered: true }
      ] },
      { when: { afterEvent: 0, entityAt: { id: 'stair-7', axis: 'w', to: 0 } }, actions: [
        { type: 'show', ids: ['wall-bump'] }
      ] },
      { when: { afterEvent: 1, x: 870, yLt: 354 }, actions: [
        { type: 'platformResize', ids: fifthStairIds, to: 36, speed: 72, centered: true },
        { type: 'move', ids: ['wall-bump'], to: 889, speed: 480 }
      ] },
      { when: { afterEvent: 2, xLt: 516, yLt: 246 }, actions: [
        { type: 'move', ids: ['stair-4'], axis: 'y', to: 216, speed: 480 }
      ] },
      { when: { afterEvent: 3, entityAt: { id: 'stair-4', axis: 'y', to: 216 } }, actions: [
        { type: 'move', ids: ['stair-4'], axis: 'y', to: 252, speed: 480, delay: 0.07 }
      ] },
      { when: { afterEvent: 2, xLt: 204 }, actions: [
        { type: 'move', ids: ['stair-0'], axis: 'y', to: 720, speed: 900 },
        { type: 'show', ids: ['hidden-lift'], delay: 0.3 },
        { type: 'move', ids: ['hidden-lift'], axis: 'y', to: 108, speed: 480, delay: 0.6 }
      ] }
    ],
    route: [
      { run: 'left', dir: 'left', untilX: 747 },
      { run: 'left', jump: true, untilGround: true },
      { run: 'left', dir: 'left', untilX: 675 },
      { run: 'left', jump: true, dir: 'left', untilX: 633 },
      { run: 'right', untilX: 810 }, { brakeX: 822, untilStopX: 822 },
      { untilEntity: { id: 'stair-7', axis: 'w', to: 0 } },
      { run: 'right', untilX: 873 }, { jump: true, untilEvent: 2 },
      { untilEntity: { id: 'stair-7', axis: 'w', to: 36 } },
      { run: 'left', dir: 'left', untilX: 738 },
      { run: 'left', jump: true, untilGround: true },
      { run: 'left', dir: 'left', untilX: 675 },
      { run: 'left', jump: true, untilGround: true },
      { run: 'left', dir: 'left', untilX: 603 },
      { run: 'left', jump: true, untilGround: true },
      { run: 'left', dir: 'left', untilX: 531 },
      { run: 'left', jump: true, dir: 'left', untilX: 507 },
      { run: 'right', untilX: 537 }, { brakeX: 543, untilStopX: 543 },
      { untilEntity: { id: 'stair-4', axis: 'y', to: 252 } },
      { run: 'left', dir: 'left', untilX: 531 },
      { run: 'left', jump: true, untilGround: true },
      { run: 'left', dir: 'left', untilX: 459 },
      { run: 'left', jump: true, untilGround: true },
      { run: 'left', dir: 'left', untilX: 387 },
      { run: 'left', jump: true, untilGround: true },
      { run: 'left', dir: 'left', untilX: 315 },
      { run: 'left', jump: true, untilGround: true },
      { run: 'left', dir: 'left', untilX: 243 },
      { run: 'left', jump: true, dir: 'left', untilX: 198 },
      { run: 'right', untilX: 231 }, { brakeX: 237, untilStopX: 237 },
      { untilEntity: { id: 'hidden-lift', axis: 'y', to: 108 } },
      { run: 'left', jump: true, dir: 'left', untilX: 207 },
      { brakeX: 207, untilStopX: 207 }, { untilGroundId: 'hidden-lift' },
      { run: 'left', jump: true, dir: 'left', untilX: 100 }
    ]
  });

  LEVELS.push({
    id: '3-3-1', chapter: 3, doorNo: 3, stage: 1,
    name: '等双锯退去，再让墙推回左门',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    referenceColors: { background: '#ffb963', solid: '#c8835d' },
    referenceSawTeeth: 64,
    referenceSpikePixels: {
      'return-spike': [[5, 1, 4, 4], [16, 1, 4, 4], [27, 1, 5, 4],
        [3, 5, 8, 5], [13, 5, 10, 5], [25, 5, 9, 5], [0, 10, 36, 2]]
    },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Native r9 column push:20/20 trusted inputs; source-after-first-r9 shows second stage. Independent ArrowLeft and A probes both die at spawn.',
      pending: 'Saw turn curve, input and opening timing, jump impulse and phone fidelity remain uncalibrated.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 100000, airFriction: 100000 },
    spawn: { x: 150, y: 223 },
    door: { x: 138, y: 324, w: 36, h: 36 },
    platforms: [
      { id: 'left-wall', x: 0, y: 0, w: 67, h: 540 },
      { id: 'right-wall', x: 893, y: 0, w: 67, h: 540 },
      { id: 'upper-floor', x: 67, y: 252, w: 826, h: 36 },
      { id: 'lower-floor', x: 67, y: 360, w: 826, h: 36 },
      { id: 'return-column', x: 893, y: 288, w: 36, h: 72, settleAfterWin: true }
    ],
    pits: [{ id: 'upper-opening', x: 606, y: 252, w: 36, open: false,
      bottom: 288, edgeSpeed: 480, depthSpeed: 10000 }],
    saws: [
      { id: 'upper-saw', x: 926, y: 198, r: 32 },
      { id: 'lower-saw', x: 926, y: 246, r: 32 }
    ],
    spikes: [{ id: 'return-spike', x: 354, y: 348, w: 36, h: 12, hidden: true }],
    events: [
      { when: { input: 'left' }, actions: [{ type: 'kill', cause: 'left-input' }] },
      { when: { x: 321 }, actions: [
        { type: 'move', ids: ['upper-saw', 'lower-saw'], to: 366, speed: 1000 }
      ] },
      { when: { afterEvent: 1, entityAt: { id: 'lower-saw', to: 366 } }, actions: [
        { type: 'move', ids: ['upper-saw', 'lower-saw'], to: 926, speed: 1000, delay: 0.1 }
      ] },
      { when: { x: 612 }, actions: [
        { type: 'pitOpen', ids: ['upper-opening'], bottom: 288, delay: 0.12 }
      ] },
      { when: { y: 270 }, actions: [
        { type: 'move', ids: ['return-column'], to: 174, speed: 480 }
      ] },
      { when: { afterEvent: 4, xLt: 486 }, actions: [
        { type: 'spikeUp', ids: ['return-spike'] }
      ] }
    ],
    route: [
      { run: 'right', untilX: 315 },
      { untilEntity: { id: 'lower-saw', to: 814, compare: 'gte', movingRight: true } },
      { run: 'right', untilX: 618 },
      { untilY: { to: 300 } },
      { dir: 'left', untilX: 420 },
      { jump: true, for: 0.35 },
      { for: 3 }
    ]
  });

  LEVELS.push({
    id: '3-3-2', chapter: 3, doorNo: 3, stage: 2,
    name: '左行引出刺墙，松键等推过上层，再从下层回门',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    referenceColors: { background: '#ffb963', solid: '#c8835d' },
    referenceSawTeeth: 64,
    referencePlatformPixels: { 'small-bump': [[2, 0, 18, 2], [0, 2, 23, 2]] },
    referenceSpikePixels: {
      'upper-spike': [[5, 1, 4, 4], [15, 1, 5, 4], [27, 1, 5, 4],
        [2, 5, 9, 5], [13, 5, 9, 5], [25, 5, 9, 5], [0, 10, 36, 2]]
    },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Native r6 column push:24/24 trusted inputs; r7 entry visibly confirms third stage. r1/r5 right input deaths, r2 left probe survives. Bili walkthrough193..204 independently agrees.',
      pending: 'Moving barb pixels, exit gear profile, timing and phone fidelity remain uncalibrated.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 100000, airFriction: 100000 },
    spawn: { x: 438, y: 223 },
    door: { x: 138, y: 324, w: 36, h: 36 },
    platforms: [
      { id: 'left-wall', x: 0, y: 0, w: 67, h: 540 },
      { id: 'right-wall', x: 893, y: 0, w: 67, h: 540 },
      { id: 'ceiling', x: 67, y: 0, w: 826, h: 144 },
      { id: 'upper-floor', x: 67, y: 252, w: 826, h: 36 },
      floor(67, 826, 360, { id: 'lower-floor' }),
      { id: 'pushing-column', x: 31, y: 144, w: 36, h: 108 },
      { id: 'small-bump', x: 253, y: 248, w: 23, h: 4, alive: false, solid: false }
    ],
    pits: [{ id: 'upper-opening', x: 642, y: 252, w: 72, bottom: 288 }],
    saws: [{ id: 'exit-saw', x: -6, y: 350, r: 72 }],
    spikes: [
      { id: 'column-barbs', x: 67, y: 144, w: 12, h: 108, dir: 'right', hidden: true },
      { id: 'upper-spike', x: 534, y: 240, w: 36, h: 12, hidden: true }
    ],
    events: [
      { when: { input: 'right' }, actions: [{ type: 'kill', cause: 'right-input' }] },
      { when: { xLt: 282, yLt: 250 }, actions: [
        { type: 'spikeUp', ids: ['column-barbs'] },
        { type: 'move', ids: ['pushing-column'], to: 174, speed: 720, delay: 0.08 },
        { type: 'move', ids: ['column-barbs'], to: 210, speed: 720, delay: 0.08 }
      ] },
      { when: { afterEvent: 1, entityAt: { id: 'pushing-column', to: 174 } }, actions: [
        { type: 'spikeDown', ids: ['column-barbs'], delay: 0.36 },
        { type: 'move', ids: ['pushing-column'], to: 606, speed: 720, delay: 0.5 }
      ] },
      { when: { afterEvent: 2, x: 294 }, actions: [
        { type: 'show', ids: ['small-bump'] }
      ] },
      { when: { afterEvent: 2, x: 486 }, actions: [
        { type: 'spikeUp', ids: ['upper-spike'] }
      ] },
      { when: { y: 327, xLt: 300 }, actions: [
        { type: 'move', ids: ['exit-saw'], to: 102, speed: 720 }
      ] }
    ],
    route: [
      { run: 'left', dir: 'left', untilX: 270 },
      { untilX: 498 },
      { jump: true, for: 0.35 },
      { untilGroundId: 'lower-floor' },
      { run: 'left', dir: 'left', untilX: 0 }
    ]
  });

  var thirdDoorPixels = typeof module === 'object' && module.exports ?
    require('./part-three-third-door-pixels.js') : root.partThreeThirdDoorPixels;
  LEVELS.push({
    id: '3-3-3', chapter: 3, doorNo: 3, stage: 3,
    name: '按跳跃键逐层下穿，再沿板内绕开地刺',
    theme: 'poki-reference', retryOnInput: true, inferred: true, downwardJump: true,
    referenceColors: { background: '#ffb963', solid: '#c8835d' },
    referencePlatformPixels: thirdDoorPixels.platforms,
    referenceSpikePixels: thirdDoorPixels.spikes,
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Native r6:54/54 trusted inputs; source-after-third-r6 visibly confirms fourth stage. R4 jump probe falls through the spawn bank; r5 single input rests inside the upper board at y115. Independent Bili209..221 agrees with traversal inside boards.',
      pending: 'Drop animation, bridge support and input timing, moving tooth endpoint and phone fidelity remain uncalibrated.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900,
      acceleration: 100000, friction: 100000, airFriction: 100000 },
    spawn: { x: 186, y: 79 },
    door: { x: 822, y: 432, w: 36, h: 36 },
    platforms: [
      { id: 'left-wall', x: 0, y: 0, w: 67, h: 540 },
      { id: 'right-wall', x: 893, y: 0, w: 67, h: 540 },
      { id: 'ceiling', x: 67, y: 0, w: 826, h: 36 },
      { id: 'left-bank', x: 67, y: 108, w: 179, h: 432, dropSurface: true },
      { id: 'upper-bridge', x: 246, y: 108, w: 108, h: 9, dropSurface: true, alive: false },
      { id: 'upper-floor', x: 354, y: 108, w: 434, h: 36, dropSurface: true },
      { id: 'upper-right-stub', x: 822, y: 108, w: 71, h: 36, dropSurface: true },
      { id: 'ceiling-bump', x: 144, y: 36, w: 24, h: 14 },
      { id: 'right-bump', x: 864, y: 94, w: 24, h: 14 },
      { id: 'first-shelf', x: 498, y: 180, w: 395, h: 36, dropSurface: true },
      { id: 'second-shelf', x: 498, y: 252, w: 395, h: 36, dropSurface: true },
      { id: 'third-shelf', x: 498, y: 324, w: 395, h: 36, dropSurface: true },
      { id: 'exit-floor', x: 642, y: 468, w: 251, h: 72, dropSurface: true }
    ],
    spikes: [
      { id: 'first-left-teeth', x: 498, y: 168, w: 216, h: 12, hidden: true },
      { id: 'first-right-teeth', x: 750, y: 168, w: 143, h: 12, hidden: true },
      { id: 'second-left-teeth', x: 498, y: 240, w: 72, h: 12, hidden: true },
      { id: 'second-right-teeth', x: 606, y: 240, w: 287, h: 12, hidden: true },
      { id: 'third-left-teeth', x: 498, y: 312, w: 108, h: 12, hidden: true },
      { id: 'third-moving-teeth', x: 606, y: 312, w: 36, h: 12, hidden: true }
    ],
    events: [
      { when: { x: 246 }, actions: [{ type: 'show', ids: ['upper-bridge'] }] },
      { when: { y: 120, x: 498 }, actions: [
        { type: 'hide', ids: ['right-bump'] },
        { type: 'move', ids: ['upper-floor'], axis: 'w', to: 432, speed: 120 },
        { type: 'spikeUp', ids: ['first-left-teeth', 'first-right-teeth',
          'second-left-teeth', 'second-right-teeth', 'third-left-teeth', 'third-moving-teeth'] }
      ] },
      { when: { y: 270 }, actions: [
        { type: 'move', ids: ['third-moving-teeth'], to: 858, speed: 144 }
      ] }
    ],
    route: [
      { run: 'right', untilX: 726 },
      { jump: true, untilGroundId: 'upper-floor-bottom' }, { for: 0.12 },
      { jump: true, untilGroundId: 'first-shelf' }, { for: 0.12 },
      { jump: true, untilGroundId: 'first-shelf-bottom' },
      { run: 'left', dir: 'left', untilX: 588 },
      { jump: true, untilGroundId: 'second-shelf' }, { for: 0.12 },
      { jump: true, untilGroundId: 'second-shelf-bottom' },
      { run: 'right', untilX: 714 },
      { jump: true, untilGroundId: 'third-shelf' }, { for: 0.12 },
      { jump: true, untilGroundId: 'third-shelf-bottom' }, { for: 0.12 },
      { jump: true, untilGroundId: 'exit-floor' },
      { run: 'right', untilX: 999 }
    ]
  });

  LEVELS.push({
    id: '3-3-4', chapter: 3, doorNo: 3, stage: 4,
    name: '踩两端按钮换向，爬右梯后松键等墙推回门',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    referenceColors: { background: '#ffb963', solid: '#c8835d' },
    referenceSensorPixels: {
      'upper-button': {
        raised: [[5, 1, 14, 2], [3, 3, 18, 9], [1, 12, 23, 2]],
        pressed: [[3, 9, 18, 3], [1, 12, 23, 2]]
      },
      'right-button': {
        raised: [[5, 0, 13, 2], [3, 2, 18, 9], [1, 11, 22, 2]],
        pressed: [[3, 8, 18, 3], [1, 11, 22, 2]]
      },
      'left-button': {
        raised: [[6, 0, 13, 2], [3, 2, 18, 9], [1, 11, 22, 2]],
        pressed: [[3, 8, 18, 3], [1, 11, 22, 2]]
      }
    },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Native r4 button route:58/58 trusted inputs; r5 ladder:16/16 trusted. Neutral wall push then r6 entry confirms fifth stage. Independent Bili227..243 agrees. Source success spans consecutive recordings.',
      pending: 'Initial right-input restriction, fresh versus held direction gates, button animation, pusher tempo and phone fidelity remain uncalibrated.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 100000, airFriction: 100000 },
    spawn: { x: 478, y: 79 },
    door: { x: 642, y: 72, w: 36, h: 36, locked: true },
    platforms: [
      { id: 'ceiling', x: 0, y: 0, w: 960, h: 36 },
      { id: 'upper-floor', x: 138, y: 108, w: 684, h: 36 },
      { id: 'lower-floor', x: 210, y: 216, w: 612, h: 36, alive: false },
      { id: 'return-column', x: 858, y: 144, w: 35, h: 36, alive: false, settleAfterWin: true }
    ].concat([108, 144, 180, 216, 252].map(function(y, i) {
      return { id: 'right-ladder-' + i, x: 822, y: y, w: 36, h: i === 2 ? 4 : 5,
        oneWay: true, alive: false };
    })),
    referencePlatformPixels: [0, 1, 2, 3, 4].reduce(function(pixels, i) {
      pixels['right-ladder-' + i] = [[2, 0, 9, i === 2 ? 4 : 5],
        [13, 0, 9, i === 2 ? 4 : 5], [24, 0, 10, i === 2 ? 4 : 5]];
      return pixels;
    }, {}),
    sensors: [
      { id: 'upper-button', kind: 'button', x: 144, y: 94, w: 24, h: 14, hidden: true,
        actions: [] },
      { id: 'right-button', kind: 'button', x: 720, y: 203, w: 24, h: 13, hidden: true,
        actions: [] },
      { id: 'left-button', kind: 'button', x: 216, y: 203, w: 24, h: 13, hidden: true,
        actions: [] }
    ],
    pits: [{ id: 'upper-opening', x: 318, y: 108, w: 36, bottom: 144, open: false,
      edgeSpeed: 10000, depthSpeed: 10000 }],
    events: [
      { when: { input: 'left', xLt: 300 }, actions: [
        { type: 'pitOpen', ids: ['upper-opening'], bottom: 144 },
        { type: 'show', ids: ['upper-button'] }
      ] },
      { when: { y: 145 }, actions: [
        { type: 'show', ids: ['lower-floor', 'left-button', 'right-ladder-0',
          'right-ladder-1', 'right-ladder-2', 'right-ladder-3', 'right-ladder-4'] }
      ] },
      { when: { inputPressed: 'right', yLt: 144, beforeSensor: 'upper-button' }, actions: [
        { type: 'kill', cause: 'right-before-upper-button' }
      ] },
      { when: { inputPressed: 'left', y: 145, beforeSensor: 'right-button' }, actions: [
        { type: 'kill', cause: 'left-before-right-button' }
      ] },
      { when: { x: 600, y: 145 }, actions: [{ type: 'show', ids: ['right-button'] }] },
      { when: { inputPressed: 'right', y: 145, sensor: 'right-button', beforeSensor: 'left-button' },
        actions: [{ type: 'kill', cause: 'right-before-left-button' }] },
      { when: { sensor: 'left-button', x: 822 }, actions: [
        { type: 'show', ids: ['return-column'] },
        { type: 'move', ids: ['return-column'], axis: 'y', to: 108, speed: 120 }
      ] },
      { when: { sensor: 'left-button', x: 822, yLt: 80 }, actions: [
        { type: 'doorUnlock' },
        { type: 'move', ids: ['return-column'], axis: 'y', to: 72, speed: 120 }
      ] },
      { when: { afterEvent: 7, entityAt: { id: 'return-column', axis: 'y', to: 72 } },
        actions: [{ type: 'move', ids: ['return-column'], axis: 'x', to: 660, speed: 240 }] }
    ],
    route: [
      { run: 'left', dir: 'left', untilSensor: 'upper-button' },
      { for: 0.25 },
      { run: 'right', untilX: 330 },
      { untilGroundId: 'lower-floor' },
      { run: 'right', untilSensor: 'right-button' },
      { for: 0.25 },
      { run: 'left', dir: 'left', untilSensor: 'left-button' },
      { for: 0.25 },
      { run: 'right', untilX: 834 },
      { hop: true, untilGroundId: 'right-ladder-0' },
      { for: 3 }
    ]
  });

  LEVELS.push({
    id: '3-3-5', chapter: 3, doorNo: 3, stage: 5,
    name: '顶按钮后松键，等柱子齿轮升降台送进门',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    referenceColors: { background: '#ffb963', solid: '#c8835d' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Native r3:8/8 trusted keys, jump then neutral, column/gear/lift/moving door, settled map confirms win. Independent Bili246..260 agrees with automatic transport.',
      pending: 'Motion curves, gear contact radius and rotating silhouette, spike collision boxes, left input and phone fidelity need calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 100000, airFriction: 100000 },
    spawn: { x: 474, y: 223 },
    door: { id: 'auto-exit', x: 462, y: 108, w: 36, h: 36 },
    platforms: [
      { id: 'left-wall', x: 0, y: 0, w: 102, h: 540 },
      { id: 'right-wall', x: 858, y: 0, w: 102, h: 540 },
      { id: 'upper-floor', x: 210, y: 144, w: 540, h: 36 },
      { id: 'middle-floor', x: 210, y: 252, w: 540, h: 36 },
      { id: 'lower-floor', x: 210, y: 360, w: 540, h: 36 },
      { id: 'pushing-column', x: 714, y: 216, w: 36, h: 36, alive: false },
      { id: 'right-lift', x: 858, y: 432, w: 108, h: 36, alive: false }
    ],
    sensors: [{ id: 'upper-button', kind: 'button', face: 'down',
      x: 468, y: 180, w: 24, h: 14, actions: [] }],
    referenceSensorPixels: { 'upper-button': {
      raised: [[1, 0, 22, 2], [3, 2, 18, 9], [5, 11, 14, 3]],
      pressed: [[1, 0, 22, 2], [3, 2, 18, 2]]
    } },
    saws: [{ id: 'transport-wheel', x: 48, y: 342, r: 54,
      alive: false, push: true, pushRadius: 32, hubSize: 12 }],
    spikes: [
      { id: 'column-barbs', x: 702, y: 216, w: 12, h: 36, dir: 'left',
        hidden: true, collisionBox: [12, 0, 1, 36] },
      { id: 'left-teeth', x: 174, y: 348, w: 36, h: 12,
        hidden: true, collisionBox: [0, 12, 36, 1] },
      { id: 'right-teeth', x: 498, y: 348, w: 252, h: 12,
        hidden: true, collisionBox: [0, 12, 252, 1] },
      { id: 'lift-teeth', x: 858, y: 420, w: 108, h: 12,
        hidden: true, collisionBox: [0, 12, 108, 1] }
    ],
    referenceSpikePixels: {
      'column-barbs': [[10, 0, 2, 2], [5, 2, 7, 3], [1, 5, 11, 4],
        [5, 9, 7, 2], [10, 11, 2, 3], [5, 14, 7, 2], [1, 16, 11, 4],
        [5, 20, 7, 2], [10, 22, 2, 3], [5, 25, 7, 2], [1, 27, 11, 5],
        [5, 32, 7, 2], [10, 34, 2, 2]],
      'left-teeth': [[5, 1, 4, 4], [16, 1, 5, 4], [27, 1, 5, 4],
        [2, 5, 9, 5], [14, 5, 9, 5], [25, 5, 9, 5], [0, 10, 36, 2]],
      'right-teeth': [[4, 1, 5, 4], [16, 1, 4, 4], [27, 1, 4, 4],
        [41, 1, 4, 4], [51, 1, 5, 4], [63, 1, 5, 4], [76, 1, 5, 4],
        [88, 1, 4, 4], [99, 1, 4, 4], [112, 1, 5, 4], [124, 1, 4, 4],
        [135, 1, 4, 4], [148, 1, 5, 4], [160, 1, 4, 4], [171, 1, 4, 4],
        [184, 1, 5, 4], [196, 1, 4, 4], [207, 1, 4, 4], [220, 1, 5, 4],
        [232, 1, 4, 4], [243, 1, 4, 4],
        [2, 5, 9, 5], [14, 5, 8, 5], [24, 5, 10, 5], [38, 5, 9, 5],
        [49, 5, 9, 5], [61, 5, 9, 5], [74, 5, 9, 5], [85, 5, 10, 5],
        [97, 5, 8, 5], [110, 5, 9, 5], [122, 5, 8, 5], [132, 5, 10, 5],
        [146, 5, 9, 5], [158, 5, 8, 5], [168, 5, 10, 5], [182, 5, 9, 5],
        [194, 5, 8, 5], [204, 5, 10, 5], [218, 5, 9, 5], [230, 5, 8, 5],
        [240, 5, 10, 5], [0, 10, 252, 2]]
    },
    events: [
      { when: { input: 'right' }, actions: [{ type: 'kill', cause: 'right-input' }] },
      { when: { sensor: 'upper-button', elapsed: 1.05 }, actions: [
        { type: 'show', ids: ['pushing-column'] }, { type: 'spikeUp', ids: ['column-barbs'] },
        { type: 'move', ids: ['pushing-column'], axis: 'x', to: 246, speed: 480 },
        { type: 'move', ids: ['column-barbs'], axis: 'x', to: 234, speed: 480 }
      ] },
      { when: { sensor: 'upper-button', elapsed: 2.5,
          entityAt: { id: 'pushing-column', to: 246 } }, actions: [
        { type: 'move', ids: ['pushing-column'], axis: 'x', to: 210, speed: 240 },
        { type: 'move', ids: ['column-barbs'], axis: 'x', to: 198, speed: 240 },
        { type: 'position', ids: ['lower-floor'], x: 174 },
        { type: 'platformResize', ids: ['lower-floor'], to: 576, speed: 4320 }
      ] },
      { when: { sensor: 'upper-button', elapsed: 3.05 }, actions: [
        { type: 'show', ids: ['transport-wheel'] },
        { type: 'move', ids: ['transport-wheel'], axis: 'x', to: 742,
          speed: 300, acceleration: 900, maxSpeed: 840 }
      ] },
      { when: { afterEvent: 3, x: 216, y: 320 }, actions: [
        { type: 'spikeUp', ids: ['left-teeth'] }
      ] },
      { when: { afterEvent: 3, x: 696, y: 320 }, actions: [
        { type: 'spikeUp', ids: ['right-teeth', 'lift-teeth'] },
        { type: 'show', ids: ['right-lift'] },
        { type: 'move', ids: ['right-lift'], axis: 'x', to: 750, speed: 540 },
        { type: 'move', ids: ['lift-teeth'], axis: 'x', to: 750, speed: 540 }
      ] },
      { when: { afterEvent: 3, entityAt: { id: 'transport-wheel', to: 742 } },
        actions: [{ type: 'move', ids: ['transport-wheel'], to: 696,
          speed: 180, acceleration: 0 }] },
      { when: { groundId: 'right-lift', entityAt: { id: 'right-lift', to: 750 } }, actions: [
        { type: 'move', ids: ['right-lift'], axis: 'y', to: 144, speed: 480, wait: 0.4 },
        { type: 'move', ids: ['lift-teeth'], axis: 'y', to: 132, speed: 480, wait: 0.4 }
      ] },
      { when: { afterEvent: 7, entityAt: { id: 'right-lift', axis: 'y', to: 144 } },
        actions: [{ type: 'spikeDown', ids: ['lift-teeth'] },
          { type: 'move', ids: ['auto-exit'], axis: 'x', to: 786, speed: 900, wait: 0.4 }] }
    ],
    route: [{ jump: true, for: 0.25 }, { for: 15 }]
  });

  /* ═══════════════ 第三章 第 2–16 门：按门级主题生成的可玩近似 ═══════════════
   * 录像与攻略只给出相对布局和可见机关，精确几何/触发未核实。
   * 这里把每一门的主题映射到已验证的模板，并用每小关参数生成数据；
   * 全部 inferred/generated，仅用于补足可玩关卡与门级节奏，不宣称逐关还原。
   */

  var CH3_NAMES = {
    2: ['开深槽与双门', '柱段消失', '深槽与左门升高', '浮台与深槽变形', '阶梯裂成细柱'],
    3: ['双层通道开口', '刺通道与左墙破口', '满刺折返道', '两板与右虚线梯', '三板变刺与圆形物'],
    4: ['刺地面与高凸块', '折返楼梯长刺', '底刺与短台连接', '四处地刺与新深缝', '深坑填平'],
    5: ['裂缝与移柱', '分段平台单帧', '斜小块与悬柱', '低顶压下', '双板刺道与柱连接'],
    6: ['可移动承载台', '移动台穿阶梯通道', '移动台与新增方块', '移动台与悬柱底刺', '满刺房升降台'],
    7: ['斜坡滚动物', '尖山消失', '斜道刺顶', '多山改变与地刺', '锯齿通道与换门'],
    9: ['新增段：方向变化 1', '新增段：方向变化 2', '新增段：方向变化 3', '新增段：方向变化 4', '新增段：方向变化 5'],
    10: ['多角色折返通道', '多角色合流与换层', '对称迷宫多角色', '角色分裂与双层绕行', '五竖井同步角色'],
    11: ['窄横板消失凸块', '低顶与倒挂', '极低廊刺段与换门', '上下边界改位', '地刺、圆物与末门'],
    12: ['方形物与满刺折返', '方形物、虚线梯与门栅', '成排方形物下落', '巨大方形物上升', '方形物与横板消失'],
    13: ['升降方台与卷动刺廊', '圆物阵扩张', '左壁圆物梯', '阶梯斜刺道', '框形台与竖缝'],
    14: ['两侧刺墙与改位台', '八边形房与旋转星形物', '多星形物扩张', '倾斜角色绕复杂几何', '砖墙逐块消失'],
    15: ['小房、倒挂与换门', '小房地刺与刺墙', '无台空房', '小房遮挡与场景重组', '袋形落物与换门'],
    16: ['无显刺折返廊', '虚线梯与长板重组', '卷动竖井方台', '双柱竖梯与符号', '长卷动综合路线']
  };

  function make3(doorNo, stage, name, build, idOverride) {
    var lv = {
      id: idOverride || ('3-' + doorNo + '-' + stage),
      chapter: 3, doorNo: doorNo, stage: stage, name: name,
      inferred: true, generated: true, spec: idOverride || ('3-' + doorNo + '-' + stage)
    };
    build(lv);
    LEVELS.push(lv);
  }

  function spikeRun3(doorNo, stage, name, variant, visible) {
    var xs = [[280, 520, 760], [260, 500, 740], [300, 540, 780], [270, 510, 750], [290, 530, 770]][variant % 5];
    var spikes = [], events = [], route = [];
    xs.forEach(function (x, i) {
      spikes.push(spike(x, GY, 60, visible ? undefined : { hidden: true }));
      if (!visible) {
        events.push({ when: { x: x - 40 }, actions: [{ type: 'spikeUp', ids: ['s' + (i + 1)] }] });
      }
      route.push({ run: 'right', untilX: x - 40 });
      route.push({ run: 'right', jumpFor: 0.5, for: 0.55 });
    });
    route.push({ run: 'right', untilX: 999 });
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(70, GY);
      lv.door = door(900, GY);
      lv.platforms = [floor(0, 960)];
      if (doorNo === 3) lv.platforms.push(thin(0, 300, 400));
      lv.spikes = spikes;
      lv.events = events;
      lv.route = route;
    });
  }

  function sawRun3(doorNo, stage, name, variant) {
    var xs = [[360, 600, 820], [340, 580, 800], [380, 620, 840], [350, 590, 810], [370, 610, 830]][variant % 5];
    var saws = [], route = [];
    xs.forEach(function (x, i) {
      saws.push({ x: x, y: 430, r: i === 1 ? 24 : 22 });
      route.push({ run: 'right', untilX: x - 75 });
      route.push({ run: 'right', jumpFor: 0.5, for: 0.55 });
    });
    route.push({ run: 'right', untilX: 999 });
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(70, GY);
      lv.door = door(900, GY);
      lv.platforms = [floor(0, 960)];
      lv.saws = saws;
      lv.route = route;
    });
  }

  function dropGap3(doorNo, stage, name, variant) {
    var gaps = [[400, 80, 720, 70], [380, 90, 700, 80], [420, 80, 740, 60], [390, 100, 710, 90], [410, 70, 730, 70]][variant % 5];
    var g1 = gaps[0], w1 = gaps[1], g2 = gaps[2], w2 = gaps[3];
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(70, GY);
      lv.door = door(900, GY);
      lv.platforms = [
        floor(0, g1),
        crumble(g1, w1),
        floor(g1 + w1, g2 - (g1 + w1)),
        crumble(g2, w2),
        floor(g2 + w2, 960 - (g2 + w2))
      ];
      lv.events = [
        { when: { x: g1 - 20 }, actions: [{ type: 'collapse', ids: ['p2'], hold: 0.1 }] },
        { when: { x: g2 - 20 }, actions: [{ type: 'collapse', ids: ['p4'], hold: 0.1 }] }
      ];
      lv.route = [
        { run: 'right', untilX: g1 - 35 },
        { run: 'right', jumpFor: 0.55, for: 0.6 },
        { run: 'right', untilX: g2 - 35 },
        { run: 'right', jumpFor: 0.55, for: 0.6 },
        { run: 'right', untilX: 999 }
      ];
    });
  }

  function columns3(doorNo, stage, name) {
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(70, GY);
      lv.door = door(900, GY);
      lv.platforms = [
        floor(0, 700),
        floor(800, 160),
        { x: 250, y: 0, w: 50, h: 250, kind: 'column' },
        { x: 450, y: 0, w: 50, h: 250, kind: 'column' },
        { x: 650, y: 0, w: 50, h: 250, kind: 'column' }
      ];
      lv.spikes = [spike(300, GY, 60), spike(520, GY, 60)];
      lv.route = [
        { run: 'right', untilX: 260 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 480 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 680 },
        { run: 'right', jumpFor: 0.55, for: 0.6 },
        { run: 'right', untilX: 999 }
      ];
    });
  }

  function bridge3(doorNo, stage, name) {
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(70, GY);
      lv.door = door(900, GY);
      lv.platforms = [
        floor(0, 300),
        { x: 320, y: 520, w: 240, h: 16, kind: 'bridge', motion: { axis: 'y', to: 420, speed: 46, auto: true } },
        floor(600, 160, 420),
        floor(760, 200)
      ];
      lv.route = [
        { run: 'right', untilX: 280 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { for: 2.2 },
        { run: 'right', untilX: 520 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 999 }
      ];
    });
  }

  function climb3(doorNo, stage, name) {
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(70, GY);
      lv.door = door(880, 250);
      lv.platforms = [
        floor(0, 240),
        floor(300, 120, 400),
        floor(480, 120, 350),
        floor(660, 120, 300),
        floor(840, 120, 250)
      ];
      lv.route = [
        { run: 'right', untilX: 220 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 380 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 560 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 740 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 999 }
      ];
    });
  }

  function gravity3(doorNo, stage, name, variant) {
    var flip = [280, 300, 260, 290, 270][variant % 5];
    var sawX = [560, 580, 540, 570, 550][variant % 5];
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(70, GY);
      lv.door = door(880, 126);
      lv.platforms = [
        floor(0, 960),
        { x: 0, y: 20, w: 960, h: 40, kind: 'ledge' }
      ];
      lv.saws = [{ x: sawX, y: 84, r: 24 }];
      lv.events = [{ when: { x: flip }, actions: [{ type: 'gravity', dir: -1 }] }];
      lv.route = [
        { run: 'right', untilX: flip },
        { for: 1.1 },
        { run: 'right', untilX: sawX - 70 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 999 }
      ];
    });
  }

  function wrap3(doorNo, stage, name, variant) {
    var wallX = [620, 600, 640, 610, 630][variant % 5];
    var spikeX = [780, 760, 800, 770, 790][variant % 5];
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(700, GY);
      lv.door = door(80, GY);
      lv.wrap = { x: true };
      lv.platforms = [
        floor(-80, 1120),
        { x: wallX, y: 0, w: 50, h: 450, kind: 'column' }
      ];
      lv.spikes = [spike(spikeX, GY, 60, { hidden: true })];
      lv.events = [{ when: { x: spikeX - 40 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] }];
      lv.route = [
        { run: 'right', untilX: spikeX - 60 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 999 }
      ];
    });
  }

  function falling3(doorNo, stage, name, variant) {
    var xs = [[420, 620, 820], [400, 600, 800], [440, 640, 840], [410, 610, 810], [430, 630, 830]][variant % 5];
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(70, GY);
      lv.door = door(900, GY);
      lv.platforms = [floor(0, 960)];
      lv.crushers = xs.map(function (x) { return { x: x, y: -80, w: 70, h: 70 }; });
      lv.events = xs.map(function (x, i) {
        return { when: { x: x - 170 }, actions: [{ type: 'move', ids: ['c' + (i + 1)], axis: 'y', to: 450, speed: 900 }] };
      });
      lv.route = [{ run: 'right', untilX: 999 }];
    });
  }

  function resize3(doorNo, stage, name) {
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(70, GY);
      lv.door = door(880, GY);
      lv.platforms = [floor(0, 960), { x: 260, y: 300, w: 300, h: 130, kind: 'beam' }];
      lv.sensors = [
        { x: 160, y: 444, w: 60, h: 12, kind: 'resize', actions: [{ type: 'resize', size: 'short' }] },
        { x: 660, y: 444, w: 60, h: 12, kind: 'resize', actions: [{ type: 'resize', size: 'normal' }] }
      ];
      lv.route = [{ run: 'right', untilX: 999 }];
    });
  }

  function chase3(doorNo, stage, name) {
    make3(doorNo, stage, name, function (lv) {
      lv.spawn = spawn(70, GY);
      lv.door = door(900, GY);
      lv.platforms = [floor(0, 960)];
      lv.saws = [{ x: -120, y: 420, r: 60, motion: { axis: 'x', to: 1000, speed: 120, auto: true } }];
      lv.spikes = [
        spike(400, GY, 55, { hidden: true }),
        spike(700, GY, 55, { hidden: true })
      ];
      lv.events = [
        { when: { x: 360 }, actions: [{ type: 'spikeUp', ids: ['s1'] }] },
        { when: { x: 660 }, actions: [{ type: 'spikeUp', ids: ['s2'] }] }
      ];
      lv.route = [
        { run: 'right', untilX: 350 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 650 },
        { run: 'right', jumpFor: 0.5, for: 0.55 },
        { run: 'right', untilX: 999 }
      ];
    });
  }

  var fourthDoorPixels = typeof module === 'object' && module.exports ?
    require('./part-three-fourth-door-pixels.js') : root.partThreeFourthDoorPixels;
  LEVELS.push({
    id: '3-4-1', chapter: 3, doorNo: 4, stage: 1,
    name: '踩假刺避空白，末尾真刺要跳过',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    referenceColors: { background: '#d7ae5f', solid: '#a96744' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Native r16:62/62 trusted keys, next stage visually confirmed. No-jump r10/r11 distinguishes safe early teeth from lethal first blank; r15/r16 distinguishes lethal last teeth from safe last blank. Bili267..274 corroborates.',
      pending: 'Unvisited blank collision edges, moving bump trigger and speed, friction and phone fidelity need calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 10000, airFriction: 10000 },
    spawn: { x: 78, y: 223 },
    door: { x: 858, y: 216, w: 36, h: 36 },
    platforms: [
      { id: 'room-floor', x: 0, y: 288, w: 960, h: 252 },
      { id: 'spawn-ledge', x: 66, y: 252, w: 36, h: 36 },
      { id: 'moving-bump', x: 426, y: 252, w: 36, h: 36 },
      { id: 'first-stair', x: 606, y: 252, w: 36, h: 36 },
      { id: 'second-stair', x: 642, y: 216, w: 36, h: 72 },
      { id: 'third-stair', x: 678, y: 180, w: 36, h: 108 },
      { id: 'door-pillar', x: 858, y: 252, w: 36, h: 36 }
    ],
    referencePlatformPixels: fourthDoorPixels.platforms,
    referenceSpikePixels: fourthDoorPixels.spikes,
    spikes: [
      { id: 'safe-teeth-0', x: 102, y: 276, w: 72, h: 12, lethal: false },
      { id: 'safe-teeth-1', x: 210, y: 276, w: 36, h: 12, lethal: false },
      { id: 'safe-teeth-2', x: 282, y: 276, w: 36, h: 12, lethal: false },
      { id: 'safe-teeth-3', x: 354, y: 276, w: 72, h: 12, lethal: false },
      { id: 'safe-teeth-4', x: 498, y: 276, w: 72, h: 12, lethal: false },
      { id: 'bump-teeth', x: 426, y: 240, w: 36, h: 12, lethal: false },
      { id: 'first-stair-teeth', x: 606, y: 240, w: 36, h: 12, lethal: false },
      { id: 'second-stair-teeth', x: 642, y: 204, w: 36, h: 12, lethal: false },
      { id: 'third-stair-teeth', x: 678, y: 168, w: 36, h: 12, lethal: false },
      { id: 'last-real-teeth', x: 786, y: 276, w: 36, h: 12 },
      { id: 'first-blank', x: 174, y: 276, w: 36, h: 12, visible: false,
        collisionBox: [0, 11, 36, 1] },
      { id: 'second-blank', x: 246, y: 276, w: 36, h: 12, visible: false,
        collisionBox: [0, 11, 36, 1] },
      { id: 'third-blank', x: 318, y: 276, w: 36, h: 12, visible: false,
        collisionBox: [0, 11, 36, 1] },
      { id: 'bump-blank', x: 426, y: 276, w: 72, h: 12, visible: false,
        collisionBox: [0, 11, 72, 1] },
      { id: 'pre-stair-blank', x: 570, y: 276, w: 36, h: 12, visible: false,
        collisionBox: [0, 11, 36, 1] },
      { id: 'post-stair-blank', x: 714, y: 276, w: 72, h: 12, visible: false,
        collisionBox: [0, 11, 72, 1] }
    ],
    events: [{ when: { x: 402, xLt: 462, inputPressed: 'jump' }, actions: [
      { type: 'move', ids: ['moving-bump', 'bump-teeth'], axis: 'x', to: 462, speed: 480 }
    ] }],
    route: [
      { run: 'right', untilX: 135 }, { for: 0.35 },
      { run: 'right', jump: true, untilX: 205 }, { for: 0.35 },
      { run: 'right', jump: true, untilX: 277 }, { for: 0.35 },
      { run: 'right', jump: true, untilX: 358 }, { for: 0.35 },
      { run: 'right', untilX: 399 }, { for: 0.35 },
      { run: 'right', jump: true, untilX: 454 }, { for: 0.35 },
      { run: 'right', untilX: 536 }, { for: 0.35 },
      { run: 'right', jump: true, untilX: 599 }, { for: 0.35 },
      { run: 'right', jump: true, untilX: 640 }, { for: 0.35 },
      { run: 'right', jump: true, untilX: 686 }, { for: 0.35 },
      { run: 'right', jump: true, untilX: 823 }, { for: 0.35 },
      { run: 'right', jump: true, untilX: 870 }, { for: 0.5 }
    ]
  });

  var fourthSecondPixels = typeof module === 'object' && module.exports ?
    require('./part-three-fourth-door-second-pixels.js') : root.partThreeFourthDoorSecondPixels;
  LEVELS.push({
    id: '3-4-2', chapter: 3, doorNo: 4, stage: 2,
    name: '按下底层按钮，赶在地刺前逐层上行',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    relativeSideContacts: true,
    referenceColors: { background: '#d7ae5f', solid: '#a96744' },
    referencePlatformPixels: fourthSecondPixels.platforms,
    referenceSpikePixels: fourthSecondPixels.spikes,
    referenceSensorPixels: fourthSecondPixels.sensors,
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Full native r25:56/56 trusted keys; victory demon and source-after-fourth-door-second-r25 confirm third stage. Adaptive landings solve the upper timer; r24 observes block pushing actor into the ceiling gap. Bili277..295 independently agrees.',
      pending: 'Spike wave interval, trigger bounds, block delay, pit reversal timing, friction and phone fidelity need exact calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 10000, airFriction: 10000 },
    spawn: { x: 222, y: 403 },
    door: { x: 714, y: 108, w: 36, h: 36 },
    platforms: [
      { id: 'bottom-floor', x: 210, y: 432, w: 540, h: 108 },
      { id: 'bottom-right-stub', x: 714, y: 396, w: 36, h: 36 },
      { id: 'fourth-floor', x: 210, y: 360, w: 468, h: 36 },
      { id: 'fourth-left-stub', x: 210, y: 324, w: 36, h: 36 },
      { id: 'third-floor', x: 282, y: 288, w: 468, h: 36 },
      { id: 'third-right-stub', x: 714, y: 252, w: 36, h: 36 },
      { id: 'second-floor', x: 210, y: 216, w: 468, h: 36 },
      { id: 'second-left-stub', x: 210, y: 180, w: 36, h: 36 },
      { id: 'top-floor', x: 282, y: 144, w: 468, h: 36 },
      { id: 'moving-upper-block', x: 210, y: 180, w: 36, h: 36, alive: false, solid: false }
    ],
    pits: [
      { id: 'middle-opening', x: 678, y: 288, w: 0, open: false, bottom: 324,
        speed: 480, depthSpeed: 10000 },
      { id: 'top-opening', x: 426, y: 144, w: 0, open: false, bottom: 180,
        speed: 480, depthSpeed: 10000 }
    ],
    spikes: [
      { id: 'bottom-floor-teeth', x: 210, y: 420, w: 504, h: 12, hidden: true },
      { id: 'bottom-stub-teeth', x: 714, y: 384, w: 36, h: 12, hidden: true },
      { id: 'fourth-floor-teeth', x: 246, y: 348, w: 432, h: 12, hidden: true },
      { id: 'fourth-stub-teeth', x: 210, y: 312, w: 36, h: 12, hidden: true },
      { id: 'third-floor-teeth', x: 282, y: 276, w: 432, h: 12, hidden: true },
      { id: 'third-stub-teeth', x: 714, y: 240, w: 36, h: 12, hidden: true },
      { id: 'second-floor-teeth', x: 246, y: 204, w: 432, h: 12, hidden: true },
      { id: 'second-stub-teeth', x: 210, y: 168, w: 36, h: 12, hidden: true }
    ],
    sensors: [{ id: 'wave-button', kind: 'button', x: 288, y: 346, w: 24, h: 14,
      hitBox: { x: 288, y: 348, w: 12, h: 12 }, hideOnUse: true, actions: [
        { type: 'spikeUp', ids: ['bottom-floor-teeth'] },
        { type: 'spikeUp', ids: ['bottom-stub-teeth'], delay: 0.875 },
        { type: 'spikeUp', ids: ['fourth-floor-teeth'], delay: 1.75 },
        { type: 'spikeUp', ids: ['fourth-stub-teeth'], delay: 2.625 },
        { type: 'spikeUp', ids: ['third-floor-teeth'], delay: 3.5 },
        { type: 'spikeUp', ids: ['third-stub-teeth'], delay: 4.375 },
        { type: 'spikeUp', ids: ['second-floor-teeth'], delay: 5.25 },
        { type: 'spikeUp', ids: ['second-stub-teeth'], delay: 6.125 }
      ] }],
    events: [
      { when: { groundId: 'third-floor', x: 600 }, actions: [
        { type: 'pitMorph', ids: ['middle-opening'], left: 642, right: 678, bottom: 324 }
      ] },
      { when: { afterEvent: 0, xLt: 600, yLt: 264 }, actions: [
        { type: 'pitMorph', ids: ['middle-opening'], left: 678, right: 678, bottom: 324 }
      ] },
      { when: { groundId: 'second-floor', xLt: 390 }, actions: [
        { type: 'pitMorph', ids: ['top-opening'], left: 354, right: 426, bottom: 180 },
        { type: 'show', ids: ['moving-upper-block'], delay: 0.25 },
        { type: 'move', ids: ['moving-upper-block'], to: 390, speed: 480, delay: 0.25 }
      ] }
    ],
    route: [
      { run: 'right', untilX: 690 }, { for: 0.08 },
      { run: 'right', jump: true, untilX: 706 }, { untilGroundId: 'bottom-right-stub' },
      { run: 'left', dir: 'left', jump: true, untilX: 658 }, { untilGroundId: 'fourth-floor' },
      { run: 'left', dir: 'left', untilX: 262 }, { for: 0.08 },
      { run: 'left', dir: 'left', jump: true, untilX: 240 }, { untilGroundId: 'fourth-left-stub' },
      { run: 'right', jump: true, untilX: 284 }, { untilGroundId: 'third-floor' },
      { run: 'right', untilX: 610 }, { for: 0.08 },
      { run: 'left', dir: 'left', untilX: 594 }, { for: 0.08 },
      { run: 'right', jumpFor: 0.12, untilX: 690 },
      { run: 'right', jump: true, untilX: 710 }, { untilGroundId: 'third-right-stub' },
      { run: 'left', dir: 'left', jump: true, untilX: 660 }, { untilGroundId: 'second-floor' },
      { run: 'left', dir: 'left', untilX: 348 },
      { untilX: 367 },
      { jump: true, for: 0.025 },
      { run: 'right', jump: true, untilX: 396 }, { untilGroundId: 'moving-upper-block' },
      { run: 'right', jump: true, untilX: 438 }, { untilGroundId: 'top-floor' },
      { run: 'right', untilX: 720 }
    ]
  });

  var fourthThirdPixels = typeof module === 'object' && module.exports ?
    require('./part-three-fourth-door-third-pixels.js') : root.partThreeFourthDoorThirdPixels;
  LEVELS.push({
    id: '3-4-3', chapter: 3, doorNo: 4, stage: 3,
    name: '隐藏凹坑与两次迎面跳刺',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    referenceColors: { background: '#d7ae5f', solid: '#a96744' },
    referencePlatformPixels: fourthThirdPixels.platforms,
    referenceSpikePixels: fourthThirdPixels.spikes,
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Full native r6:20/20 trusted keys, source-after-fourth-door-third-r6 confirms four filled squares and fourth stage. Native r4 neutral jumps land at330/294/258 without horizontal travel. r5 fails by waiting under the closing roof; r6 clears two incoming fields then runs into the door. Bili297..309 independently agrees.',
      pending: 'Concealed support shapes, spike emission intervals, collision bounds, roof trigger, friction and phone fidelity need exact calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 10000, airFriction: 10000 },
    spawn: { x: 42, y: 259 },
    door: { x: 894, y: 252, w: 36, h: 36 },
    platforms: [
      { id: 'left-floor', x: 0, y: 288, w: 426, h: 252, concealed: true },
      { id: 'pit-bottom', x: 426, y: 360, w: 144, h: 180, concealed: true },
      { id: 'pit-overhang', x: 462, y: 288, w: 72, h: 36, concealed: true },
      { id: 'pit-first-step', x: 534, y: 324, w: 36, h: 1, oneWay: true, concealed: true },
      { id: 'pit-second-step', x: 534, y: 288, w: 36, h: 1, oneWay: true, concealed: true },
      { id: 'right-floor', x: 570, y: 288, w: 390, h: 252, concealed: true },
      { id: 'ceiling-0', x: 0, y: 216, w: 66, h: 36 },
      { id: 'ceiling-1', x: 138, y: 216, w: 72, h: 36 },
      { id: 'ceiling-2', x: 282, y: 216, w: 72, h: 36 },
      { id: 'ceiling-3', x: 426, y: 216, w: 72, h: 36 },
      { id: 'ceiling-4', x: 570, y: 216, w: 72, h: 36 },
      { id: 'closing-roof-left', x: 714, y: 216, w: 72, h: 36 },
      { id: 'closing-roof-right', x: 858, y: 216, w: 102, h: 36 }
    ],
    referenceDecorations: [{ x: 0, y: 288, w: 960, h: 252 }],
    spikes: [0,1,2].map(function(i) {
      return { id: 'stream-teeth-' + i, x: 822, y: 276, w: 36, h: 12, hidden: i > 0,
        motion: { axis: 'x', to: -348, speed: 260, loop: true, auto: false } };
    }),
    events: [
      { when: { x: 66 }, actions: [0,1,2].flatMap(function(i) {
        return [{ type: 'spikeUp', ids: ['stream-teeth-' + i], delay: i * 1.5 },
          { type: 'move', ids: ['stream-teeth-' + i], to: -348, speed: 260, delay: i * 1.5 }];
      }) },
      { when: { x: 738 }, actions: [
        { type: 'move', ids: ['closing-roof-left'], to: 570, speed: 480 },
        { type: 'platformResize', ids: ['closing-roof-left'], to: 216, speed: 480 },
        { type: 'move', ids: ['closing-roof-right'], to: 714, speed: 480 },
        { type: 'platformResize', ids: ['closing-roof-right'], to: 246, speed: 480 }
      ] }
    ],
    route: [
      { run: 'right', untilX: 552 }, { untilGroundId: 'pit-bottom' },
      { jump: true, for: 0.22 }, { untilGroundId: 'pit-first-step' },
      { jump: true, for: 0.22 }, { untilGroundId: 'pit-second-step' },
      { untilRelative: { id: 'stream-teeth-1', to: -18 } },
      { jump: true, for: 0.225 }, { untilGround: true },
      { run: 'right', untilX: 658 }, { for: 0.04 },
      { untilRelative: { id: 'stream-teeth-2', to: -18 } },
      { jump: true, for: 0.225 }, { untilGround: true },
      { run: 'right', untilX: 906 }
    ]
  });

  var fourthFourthPixels = typeof module === 'object' && module.exports ?
    require('./part-three-fourth-door-fourth-pixels.js') : root.partThreeFourthDoorFourthPixels;
  LEVELS.push({
    id: '3-4-4', chapter: 3, doorNo: 4, stage: 4,
    name: '会挪动的地刺与身后打开的地面',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    referenceColors: { background: '#d7ae5f', solid: '#a96744' },
    referenceSpikePixels: fourthFourthPixels.spikes,
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Full native fourth r3:40/40 trusted keys, source-after-fourth-door-fourth-r3 confirms five filled squares and fifth stage. Pit354..390 opens behind actor after second teeth crossing. Bili314..318 independently agrees.',
      pending: 'Spike pulse triggers and timing, final field turnaround and acceleration, collision bounds, pit speed, friction and phone fidelity need exact calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 10000, airFriction: 10000 },
    spawn: { x: 78, y: 187 },
    door: { x: 858, y: 180, w: 36, h: 36 },
    platforms: [{ id: 'room-floor', x: 0, y: 216, w: 960, h: 108 }],
    pits: [{ id: 'behind-gap', x: 390, y: 216, w: 0, open: false, bottom: 620,
      speed: 480, depthSpeed: 10000 }],
    spikes: [246,390,534,678].map(function(x,i) {
      return { id: 'floor-teeth-' + i, x: x, y: 204, w: 36, h: 12 };
    }),
    events: [
      { when: { x: 426 }, actions: [
        { type: 'pitMorph', ids: ['behind-gap'], left: 354, right: 390, bottom: 620 }
      ] },
      { when: { x: 342, inputPressed: 'jump' }, actions: [
        { type: 'move', ids: ['floor-teeth-1'], to: 408, speed: 480 },
        { type: 'move', ids: ['floor-teeth-1'], to: 390, speed: 480, delay: 0.05 }
      ] },
      { when: { x: 480 }, actions: [
        { type: 'move', ids: ['floor-teeth-2'], to: 516, speed: 480 },
        { type: 'move', ids: ['floor-teeth-2'], to: 534, speed: 480, delay: 0.05 }
      ] },
      { when: { x: 630 }, actions: [
        { type: 'move', ids: ['floor-teeth-3'], to: 822, speed: 140 }
      ] },
      { when: { afterEvent: 3, elapsed: 0.25 }, actions: [
        { type: 'move', ids: ['floor-teeth-3'], to: 560, speed: 480 }
      ] },
      { when: { afterEvent: 4, entityAt: { id: 'floor-teeth-3', to: 560, compare: 'lte' } },
        actions: [{ type: 'move', ids: ['floor-teeth-3'], to: 822, speed: 1,
          acceleration: 7200, maxSpeed: 720, delay: 0.1 }] }
    ],
    route: [
      { run: 'right', untilX: 212 }, { for: 0.08 },
      { run: 'right', jump: true, untilX: 288 }, { for: 0.30 },
      { run: 'right', untilX: 336 }, { for: 0.08 },
      { run: 'right', jump: true, untilX: 420 }, { for: 0.30 },
      { run: 'right', untilX: 504 }, { for: 0.08 },
      { run: 'right', jump: true, untilX: 576 }, { for: 0.30 },
      { run: 'right', untilX: 648 }, { for: 0.08 },
      { run: 'right', jump: true, untilX: 720 }, { for: 0.30 },
      { run: 'right', untilX: 870 }
    ]
  });

  var fourthFifthPixels = typeof module === 'object' && module.exports ?
    require('./part-three-fourth-door-fifth-pixels.js') : root.partThreeFourthDoorFifthPixels;
  var fourthFifthBottomIds = [0,1,2,3,4,5].map(function(i) { return 'bottom-teeth-' + i; });
  LEVELS.push({
    id: '3-4-5', chapter: 3, doorNo: 4, stage: 5,
    name: '下沉的地面与升起后的天花板尖刺',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    risingSolidSupport: true,
    referenceColors: { background: '#d7ae5f', solid: '#a96744' },
    referenceSpikePixels: fourthFifthPixels.spikes,
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Full native source r4:34/34 trusted keys and victory demon. Bili322..330 independently shows descent, bottom jumps, raising floor, overhead teeth and return.',
      pending: 'Exact floor and overhead triggers, hold duration, collision edges, friction and phone fidelity need calibration.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 10000, airFriction: 10000 },
    spawn: { x: 78, y: 79 },
    door: { x: 858, y: 72, w: 36, h: 36 },
    platforms: [
      { id: 'ceiling', x: 0, y: 0, w: 960, h: 36 },
      { id: 'left-wall', x: 0, y: 36, w: 30, h: 72 },
      { id: 'right-wall', x: 930, y: 36, w: 30, h: 72 },
      { id: 'left-floor', x: 0, y: 108, w: 282, h: 432 },
      { id: 'right-floor', x: 822, y: 108, w: 138, h: 432 },
      { id: 'sinking-floor', x: 246, y: 108, w: 612, h: 540 }
    ],
    spikes: [{ id: 'entrance-teeth', x: 246, y: 96, w: 36, h: 12 }]
      .concat([[282,108],[462,36],[534,36],[606,36],[678,36],[750,36]].map(function(pair,i) {
        return { id: fourthFifthBottomIds[i], x: pair[0], y: 420, w: pair[1], h: 12 };
      }))
      .concat([{ id: 'ceiling-teeth', x: 642, y: 36, w: 288, h: 12,
        dir: 'down', hidden: true, collisionBox: [0,0,288,9] }]),
    events: [
      { when: { x: 264 }, actions: [
        { type: 'move', ids: ['sinking-floor'], axis: 'y', to: 432, speed: 900 }
      ] },
      { when: { x: 606, y: 330 }, actions: [
        { type: 'spikeDown', ids: fourthFifthBottomIds },
        { type: 'move', ids: ['sinking-floor'], axis: 'y', to: 72, speed: 450 }
      ] },
      { when: { afterEvent: 1, entityAt: { id: 'sinking-floor', axis: 'y', to: 72 } },
        actions: [{ type: 'spikeUp', ids: ['ceiling-teeth'] }] },
      { when: { afterEvent: 2, elapsed: 0.72 }, actions: [
        { type: 'spikeDown', ids: ['ceiling-teeth'] },
        { type: 'move', ids: ['sinking-floor'], axis: 'y', to: 108, speed: 450 }
      ] }
    ],
    route: [
      { run: 'right', untilX: 210 }, { for: 0.08 },
      { run: 'right', jump: true, untilX: 396 }, { untilGround: true },
      { run: 'right', untilX: 426 }, { for: 0.08 },
      { run: 'right', jump: true, untilX: 492 }, { untilGround: true },
      { run: 'right', jump: true, untilX: 564 }, { untilGround: true },
      { run: 'right', jump: true, untilX: 612 }, { for: 0.15 },
      { untilEvent: 3 }, { untilEntity: { id: 'sinking-floor', axis: 'y', to: 108 } },
      { for: 0.15 }, { run: 'right', untilX: 870 }
    ]
  });

  /* Native source r5 and guide340..354: three backtracks, then wait on the left.
   * A source render advances one physics tick; wall/pit timings are reconstructed
   * from movement and frame intervals rather than the recorder's wall clock.
   */
  var fifthFirstEvents = [{ when: { x: 480 }, actions: [
    { type: 'move', ids: ['left-column', 'right-column'], axis: 'y', to: 252, speed: 675 }
  ] }];
  [0.45, 0.9166666667, 1.3833333333, 1.85, 2.3166666667, 2.7833333333].forEach(function(delay,i) {
    var goingLeft = i % 2 === 0;
    var actions = [{ type: 'move', ids: ['right-column'], axis: 'x',
      to: goingLeft ? 498 : 570, speed: 432 }];
    if (i > 0 && i < 5) actions.push({ type: 'move', ids: ['left-column'], axis: 'x',
      to: goingLeft ? 354 : 426, speed: 432 });
    fifthFirstEvents.push({ when: { afterEvent: 0, elapsed: delay }, actions: actions });
  });
  fifthFirstEvents.push({ when: { afterEvent: 0, elapsed: 3.2833333333 }, actions: [
    { type: 'pitMorph', ids: ['middle-gap'], right: 570, speed: 720 }
  ] });
  fifthFirstEvents.push({ when: { afterEvent: 0, elapsed: 4.25 }, actions: [
    { type: 'move', ids: ['right-column'], axis: 'y', to: 360, speed: 720 },
    { type: 'pitMorph', ids: ['middle-gap'], right: 498, speed: 288 }
  ] });
  fifthFirstEvents.push({ when: { afterEvent: 8,
    entityAt: { id: 'right-column', axis: 'y', to: 360 } }, actions: [] });
  LEVELS.push({
    id: '3-5-1', chapter: 3, doorNo: 5, stage: 1,
    name: '双柱反复推近坑口，三次折返后等坑恢复',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    referenceColors: { background: '#cfc93d', solid: '#a25a32' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Native source r5:48/48 trusted keys, victory demon and next-stage entry. Independent guide340..354 shows three backtracks, expanding pit, column descent and exit.',
      pending: 'Exact trigger, motion phases, collision edges and phone fidelity remain to calibrate.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 10000, airFriction: 10000 },
    spawn: { x: 78, y: 331 }, door: { x: 858, y: 324, w: 36, h: 36 },
    platforms: [
      { id: 'floor', x: 0, y: 360, w: 960, h: 180 },
      { id: 'left-column', x: 354, y: 360, w: 36, h: 108 },
      { id: 'right-column', x: 570, y: 360, w: 36, h: 108 }
    ],
    pits: [{ id: 'middle-gap', x: 462, y: 360, w: 36 }],
    events: fifthFirstEvents,
    route: [
      { run: 'right', untilX: 426 }, { for: 0.08 },
      { run: 'right', jump: true, untilX: 504 }, { untilGround: true }, { for: 0.15 },
      { run: 'left', jump: true, untilX: 432, dir: 'left' }, { untilGround: true }, { untilEvent: 2 },
      { run: 'right', jump: true, untilX: 504 }, { untilGround: true }, { untilEvent: 3 },
      { run: 'left', jump: true, untilX: 432, dir: 'left' }, { untilGround: true }, { untilEvent: 4 },
      { run: 'right', jump: true, untilX: 504 }, { untilGround: true }, { untilEvent: 5 },
      { run: 'left', jump: true, untilX: 432, dir: 'left' }, { untilGround: true },
      { untilEvent: 9 }, { for: 0.15 },
      { run: 'right', jump: true, untilX: 504 }, { untilGround: true },
      { run: 'right', untilX: 870 }
    ]
  });

  var fifthSecondBumps = ['moving-bump-0','moving-bump-1','moving-bump-2'];
  function fifthSecondRise() {
    return [
      { type: 'move', ids: fifthSecondBumps, axis: 'y', to: 252, speed: 450 },
      { type: 'platformResize', ids: fifthSecondBumps, axis: 'h', to: 72, speed: 450 }
    ];
  }
  function fifthSecondLower() {
    return [
      { type: 'move', ids: fifthSecondBumps, axis: 'y', to: 288, speed: 450 },
      { type: 'platformResize', ids: fifthSecondBumps, axis: 'h', to: 36, speed: 450 }
    ];
  }
  function fifthSecondAcross(left) {
    return fifthSecondBumps.map(function(id,i) {
      return { type: 'move', ids: [id], axis: 'x', to: (left ? 174 : 318) + i * 216, speed: 900 };
    });
  }
  var fifthSecondEvents = [
    { when: { x: 246 }, actions: fifthSecondRise() },
    { when: { afterEvent: 0, elapsed: 0.2666666667 }, actions: fifthSecondAcross(true) },
    { when: { afterEvent: 0, elapsed: 0.5333333333 }, actions: fifthSecondLower() }
  ];
  for (var bumpCycle = 0; bumpCycle < 20; bumpCycle++) {
    var bumpStart = 1.1166666667 + bumpCycle * 0.9666666667;
    var bumpReposition = fifthSecondBumps.map(function(id,i) {
      return { type: 'position', ids: [id], x: 174 + i * 216 };
    });
    fifthSecondEvents.push({ when: { afterEvent: 0, elapsed: bumpStart },
      actions: bumpReposition.concat(fifthSecondRise()) });
    fifthSecondEvents.push({ when: { afterEvent: 0, elapsed: bumpStart + 0.2666666667 },
      actions: fifthSecondAcross(false) });
    fifthSecondEvents.push({ when: { afterEvent: 0, elapsed: bumpStart + 0.5666666667 },
      actions: fifthSecondLower() });
  }
  var fifthSecondExitEvent = fifthSecondEvents.length;
  fifthSecondEvents.push({ when: { x: 798 }, actions: [
    { type: 'move', ids: ['exit-column'], axis: 'y', to: 234, speed: 675 },
    { type: 'platformResize', ids: ['exit-column'], axis: 'h', to: 90, speed: 675 }
  ] });
  fifthSecondEvents.push({ when: { afterEvent: fifthSecondExitEvent, elapsed: 0.2333333333 },
    actions: [{ type: 'move', ids: ['exit-column'], axis: 'x', to: 822, speed: 720 },
      { type: 'platformResize', ids: ['exit-column'], to: 36, speed: 10 }] });
  fifthSecondEvents.push({ when: { afterEvent: fifthSecondExitEvent, elapsed: 0.3833333333 }, actions: [
    { type: 'move', ids: ['exit-column'], axis: 'y', to: 288, speed: 675 },
    { type: 'platformResize', ids: ['exit-column'], axis: 'h', to: 36, speed: 675 }
  ] });
  LEVELS.push({
    id: '3-5-2', chapter: 3, doorNo: 5, stage: 2,
    name: '凸块在台阶两端切换，门前高柱推回来',
    theme: 'poki-reference', retryOnInput: true, inferred: true, fullJump: true,
    risingSolidSupport: true,
    referenceColors: { background: '#cfc93d', solid: '#a25a32' },
    reference: {
      url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
      geometry: 'screen-measured', timing: 'reconstructed',
      originalSolutionVerified: true, mechanicVerified: true, exactFidelityVerified: false,
      evidence: 'Native source r2:32/32 trusted keys and victory demon. Guide358..364 independently confirms disappearing/reappearing moving bumps and doorway column.',
      pending: 'Exact trigger, cycle intervals, collision edges and phone fidelity remain to calibrate.'
    },
    physics: { playerW: 12, playerH: 29, runSpeed: 400, airSpeed: 400,
      jumpSpeed: 850, gravity: 8000, maxFall: 900, maxRise: 1200,
      acceleration: 100000, friction: 10000, airFriction: 10000 },
    spawn: { x: 42, y: 259 }, door: { x: 894, y: 252, w: 36, h: 36 },
    platforms: [[0,138],[174,180],[390,180],[606,180],[822,138]].map(function(pair,i) {
      return { id: 'floor-' + i, x: pair[0], y: 288, w: pair[1], h: 36 };
    }).concat(fifthSecondBumps.map(function(id,i) {
      return { id: id, x: 318 + i * 216, y: 288, w: 36, h: 36 };
    }), [{ id: 'exit-column', x: 893, y: 288, w: 37, h: 36 }]),
    events: fifthSecondEvents,
    route: [
      { run: 'right', untilX: 108 }, { for: 0.08 },
      { run: 'right', jump: true, untilX: 198 }, { untilGround: true },
      { run: 'right', untilX: 258 },
      { run: 'right', jump: true, untilX: 324 }, { untilGround: true },
      { run: 'right', jump: true, untilX: 420 }, { untilGround: true },
      { run: 'right', untilX: 534 },
      { run: 'right', jump: true, untilX: 636 }, { untilGround: true },
      { run: 'right', untilX: 702 },
      { untilEntity: { id: 'moving-bump-2', axis: 'x', to: 684,
        compare: 'gte', movingRight: true } },
      { run: 'right', jump: true, untilX: 756 }, { untilGround: true },
      { run: 'right', jump: true, untilX: 846 }, { untilGround: true },
      { untilEntity: { id: 'exit-column', axis: 'x', to: 846, compare: 'lte' } },
      { run: 'right', jump: true, untilX: 870 }, { untilGround: true },
      { run: 'right', untilX: 906 }
    ]
  });

  /* Source third room: the brown base at246/288 is visual only. Native
   * source r13 walks through it before hopping onto the final bottom pillar.
   * Two higher steps appear on ascent; the door moves right on the last drop.
   */
  var fifthThirdSteps = [
    ['left',864],['left',834,true],['left',798,true],['left',762,true],
    ['left',696,true],['right',732],['left',648],['left',618,true],
    ['left',582,true],['left',546,true],['left',516,true],['left',444,true],
    ['right',480],['right',516],['left',432],['left',402,true],
    ['left',366,true],['left',330,true],['left',300,true],['left',228,true],
    ['right',264],['right',300],['left',216],['left',186,true],
    ['left',150,true],['left',114,true],['left',84],['right',150]
  ];
  var fifthThirdRoute = [];
  fifthThirdSteps.forEach(function(part) {
    fifthThirdRoute.push({run:part[0],dir:part[0],untilX:part[1],jump:!!part[2]});
    fifthThirdRoute.push({untilGround:true});
  });
  LEVELS.push({
    id:'3-5-3',chapter:3,doorNo:5,stage:3,
    name:'高柱追来，越过隐藏高阶后从下方折返追门',
    theme:'poki-reference',retryOnInput:true,inferred:true,fullJump:true,doorRequiresGround:true,
    relativeSideContacts:true,movingSideCrush:true,
    referenceColors:{background:'#cfc93d',solid:'#a25a32'},
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,mechanicVerified:true,exactFidelityVerified:false,
      evidence:'Native source r13:96/96 trusted keys and victory demon; independent guide367..379 confirms stair backtracks, two appearing high steps, visual base passage and door shift.',
      pending:'Exact trigger/timing, moving-column contacts, small floor bump and phone fidelity remain to calibrate.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,airSpeed:400,
      jumpSpeed:850,gravity:8000,maxFall:900,maxRise:1200,
      acceleration:100000,friction:10000,airFriction:10000},
    spawn:{x:870,y:295},door:{x:66,y:288,w:36,h:36},
    platforms:[{id:'floor',x:0,y:324,w:960,h:36}].concat(
      [174,390,606].flatMap(function(x,i) {
        return [{id:'ceiling-column-'+i,x:x,y:0,w:36,h:216},
          {id:'bottom-column-'+i,x:x,y:288,w:36,h:36}];
      }),
      [[102,216],[138,252],[210,216],[246,252],[282,180],[318,216],
        [354,252],[426,216],[462,252],[498,180],[534,216],[570,252],
        [642,216],[678,252],[714,180],[750,216],[786,252],[822,288]].map(function(pair,i) {
        return {id:'stair-'+i,x:pair[0],y:pair[1],w:36,h:36};
      }),
      [{id:'chasing-column',x:893,y:0,w:37,h:540},
        {id:'hidden-high-step-1',x:462,y:144,w:36,h:36,alive:false},
        {id:'hidden-high-step-2',x:246,y:144,w:36,h:36,alive:false}]),
    referenceDecorations:[{x:246,y:288,w:36,h:36}].concat(
      [[365,310,14,3],[363,313,18,9],[361,322,23,2]].map(function(rect) {
        return {x:rect[0],y:rect[1],w:rect[2],h:rect[3],
          visibleWhen:{entity:'hidden-high-step-2',axis:'alive',min:1}};
      })),
    events:[
      {when:{xLt:858},actions:[
        {type:'move',ids:['chasing-column'],axis:'x',to:-36,speed:120},
        {type:'platformResize',ids:['chasing-column'],to:36,speed:120}]},
      {when:{xLt:546,yLt:169},actions:[{type:'show',ids:['hidden-high-step-1']}]},
      {when:{xLt:330,yLt:169},actions:[{type:'show',ids:['hidden-high-step-2']}]},
      {when:{xLt:90},actions:[{type:'doorMove',to:138,speed:450}]}
    ],
    route:fifthThirdRoute
  });

  /* Source fourth: the first button starts a flat falling ceiling. The raised
   * button moves from480 to192; catching it on the left preserves time to exit.
   * Walking straight presses it on the right and the ceiling overtakes the actor.
   */
  var fifthFourthButtonPixels = {
    raised:[[6,0,13,3],[3,3,18,9],[1,12,22,2]],
    pressed:[[3,10,18,2],[1,12,22,2]]
  };
  function fifthFourthCeiling(speed) {
    return {type:'move',ids:['falling-ceiling'],axis:'h',to:360,speed:speed};
  }
  LEVELS.push({
    id:'3-5-4',chapter:3,doorNo:5,stage:4,
    name:'追随转到左侧的按钮，再跳入门前凹槽',
    theme:'poki-reference',retryOnInput:true,inferred:true,fullJump:true,
    referenceColors:{background:'#cfc93d',solid:'#a25a32'},
    referenceFlatCrushers:['falling-ceiling'],
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,mechanicVerified:true,exactFidelityVerified:false,
      evidence:'Native source r4:18/18 trusted keys, recessed door entry and victory demon, followed by five-square fifth-stage entry. Straight source r1 is crushed; guide384..393 independently shows the left return and final hop.',
      pending:'Button contact bounds, relocation timers, ceiling speeds and phone fidelity remain to calibrate.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,airSpeed:400,
      jumpSpeed:850,gravity:8000,maxFall:900,maxRise:1200,
      acceleration:100000,friction:10000,airFriction:10000},
    spawn:{x:78,y:331},door:{x:858,y:396,w:36,h:36},
    platforms:[
      {id:'left-floor',x:0,y:360,w:858,h:180},
      {id:'right-floor',x:893,y:360,w:67,h:180},
      {id:'door-floor',x:0,y:432,w:960,h:108},
      {id:'exit-step',x:822,y:360,w:36,h:72}
    ],
    crushers:[{id:'falling-ceiling',x:0,y:0,w:960,h:0}],
    referenceSensorPixels:{
      'start-button':fifthFourthButtonPixels,
      'right-button':{
        raised:[[5,0,14,3],[3,3,18,9],[1,12,22,2]],
        pressed:fifthFourthButtonPixels.pressed
      },
      'left-button':fifthFourthButtonPixels
    },
    sensors:[
      {id:'start-button',x:324,y:346,w:24,h:14,kind:'button',
        hidden:true,once:true,face:'up',
        hitBox:{x:318,y:346,w:36,h:14},actions:[fifthFourthCeiling(90)]},
      {id:'right-button',x:468,y:346,w:24,h:14,kind:'button',
        hidden:true,once:true,face:'up',
        hitBox:{x:462,y:346,w:36,h:14},actions:[fifthFourthCeiling(450)]},
      {id:'left-button',x:180,y:346,w:24,h:14,kind:'button',
        hidden:true,once:true,face:'up',
        hitBox:{x:174,y:346,w:36,h:14},actions:[fifthFourthCeiling(70)]}
    ],
    events:[
      {when:{x:120},actions:[{type:'show',ids:['start-button']}]},
      {when:{sensor:'start-button',elapsed:0.3166666667},
        actions:[{type:'show',ids:['right-button']}]},
      {when:{sensor:'start-button',elapsed:0.8},actions:[
        {type:'hide',ids:['right-button']},{type:'show',ids:['left-button']}]},
      {when:{x:750},actions:[
        {type:'move',ids:['exit-step'],axis:'y',to:324,speed:720},
        {type:'platformResize',ids:['exit-step'],axis:'h',to:108,speed:720}]}
    ],
    route:[
      {run:'right',untilX:348},{for:0.05},
      {run:'left',dir:'left',untilX:186},
      {untilSensor:'left-button',holdX:186},
      {run:'right',untilX:786},{for:0.05},
      {run:'right',jump:true,untilX:828},{untilGround:true},
      {run:'right',untilX:864},{for:0.5}
    ]
  });

  /* Source r5+r6: trigger the hanging stub, backtrack onto the first bump,
   * wait for it to retract, then cross the closing column and moving teeth.
   * Geometry comes from the visible canvas; trigger times remain reconstructed.
   */
  LEVELS.push({
    id:'3-5-5',chapter:3,doorNo:5,stage:5,
    name:'回到凸块等顶柱缩回，再越过移刺和门前台阶',
    theme:'poki-reference',retryOnInput:true,inferred:true,fullJump:true,
    doorRequiresGround:true,relativeSideContacts:true,
    referenceColors:{background:'#cfc93d',solid:'#a25a32'},
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,mechanicVerified:true,exactFidelityVerified:false,
      evidence:'Continuous source r5 prefix and r6 resume:50/50 trusted native keys, victory demon and return to third map. Guide396..407 independently confirms the backtrack and exit.',
      pending:'Trigger boundaries, motion speeds, collision bounds and phone fidelity remain to calibrate.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,airSpeed:400,
      jumpSpeed:850,gravity:8000,maxFall:900,maxRise:1200,
      acceleration:100000,friction:10000,airFriction:10000},
    spawn:{x:78,y:331},door:{x:858,y:324,w:36,h:36},
    platforms:[
      {id:'room-floor',x:67,y:360,w:826,h:72},
      {id:'room-roof',x:67,y:216,w:826,h:72},
      {id:'first-bump',x:138,y:360,w:36,h:0},
      {id:'first-stub',x:282,y:288,w:36,h:0},
      {id:'middle-column',x:354,y:288,w:36,h:0},
      {id:'late-bump',x:714,y:360,w:36,h:0},
      {id:'exit-step',x:822,y:360,w:36,h:0}
    ],
    spikes:[
      {id:'first-teeth',x:246,y:348,w:36,h:12},
      {id:'middle-teeth',x:462,y:348,w:36,h:12},
      {id:'last-teeth',x:678,y:348,w:36,h:12}
    ],
    referenceSpikePixels:{
      'first-teeth':[[5,1,4,4],[16,1,4,4],[27,1,5,4],
        [3,5,8,5],[14,5,9,5],[25,5,9,5],[0,10,36,2]],
      'middle-teeth':[[5,1,4,4],[16,1,4,4],[27,1,4,4],
        [2,5,9,5],[13,5,10,5],[25,5,9,5],[0,10,36,2]],
      'last-teeth':{
        shiftAtX:786,
        initial:[[4,1,5,4],[16,1,4,4],[27,1,4,4],
          [2,5,9,5],[13,5,9,5],[25,5,8,5],[0,10,36,2]],
        shifted:[[4,1,5,4],[16,1,4,4],[27,1,4,4],
          [2,5,9,5],[13,5,9,5],[25,5,8,5],[0,10,36,2]]
      }
    },
    events:[
      {when:{x:96},actions:[
        {type:'move',ids:['first-bump'],axis:'y',to:324,speed:540},
        {type:'platformResize',ids:['first-bump'],axis:'h',to:36,speed:540}]},
      {when:{afterEvent:0,elapsed:0.0833333333},actions:[
        {type:'move',ids:['first-bump'],axis:'x',to:66,speed:540}]},
      {when:{afterEvent:0,elapsed:0.8},actions:[
        {type:'move',ids:['first-bump'],axis:'x',to:174,speed:675}]},
      {when:{x:234},actions:[
        {type:'platformResize',ids:['first-stub'],axis:'h',to:36,speed:720}]},
      {when:{afterEvent:3,elapsed:0.4333333333},actions:[
        {type:'platformResize',ids:['first-stub'],axis:'h',to:0,speed:720}]},
      {when:{x:414},actions:[
        {type:'platformResize',ids:['middle-column'],axis:'h',to:72,speed:900}]},
      {when:{afterEvent:5,elapsed:0.1333333333},actions:[
        {type:'move',ids:['middle-column'],axis:'x',to:426,speed:540}]},
      {when:{x:666},actions:[
        {type:'move',ids:['late-bump'],axis:'y',to:324,speed:540},
        {type:'platformResize',ids:['late-bump'],axis:'h',to:36,speed:540}]},
      {when:{afterEvent:7,elapsed:0.0833333333},actions:[
        {type:'move',ids:['late-bump'],axis:'x',to:642,speed:450}]},
      {when:{x:750},actions:[
        {type:'move',ids:['exit-step'],axis:'y',to:324,speed:720},
        {type:'platformResize',ids:['exit-step'],axis:'h',to:36,speed:720}]},
      {when:{x:810},actions:[
        {type:'move',ids:['late-bump'],axis:'x',to:462,speed:675},
        {type:'move',ids:['last-teeth'],axis:'x',to:786,speed:675}]}
    ],
    route:[
      {run:'right',untilX:102},{for:0.05},
      {run:'right',jump:true,untilX:186},{untilGround:true},
      {untilEntity:{id:'first-bump',to:174}},
      {run:'right',untilX:222},{for:0.05},
      {run:'left',dir:'left',jump:true,untilX:186},{untilGround:true},
      {untilEntity:{id:'first-stub',axis:'h',to:0}},
      {run:'right',untilX:222},{for:0.15},
      {run:'right',jump:true,untilX:306},{untilGround:true},
      {run:'right',untilX:426},{for:0.05},
      {run:'right',jump:true,untilX:516},{untilGround:true},
      {run:'right',untilX:642},{for:0.05},
      {run:'right',jump:true,untilX:732},{untilGround:true},
      {run:'right',untilX:798},{for:0.05},
      {run:'right',jump:true,untilX:840},{untilGround:true},
      {run:'right',untilX:864}
    ]
  });

  LEVELS.push({
    id:'3-6-1',chapter:3,doorNo:6,stage:1,
    name:'随移动地板越过方块，回跳等末块地刺收回',
    theme:'poki-reference',retryOnInput:true,inferred:true,fullJump:true,
    doorRequiresGround:true,relativeSideContacts:true,
    referenceColors:{background:'#b5bd5a',solid:'#994626'},
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,mechanicVerified:true,exactFidelityVerified:false,
      evidence:'Continuous source r7 and r8:42/42 trusted native keys, backward jump triggers final teeth, safe crossing and victory demon. Guide412..427 independently shows the moving floor, shifted second block and retreat.',
      pending:'Input trigger boundaries, motion timing, actor and door pixels, and phone fidelity remain to calibrate.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,airSpeed:400,
      jumpSpeed:850,gravity:8000,maxFall:900,maxRise:1200,
      acceleration:100000,friction:10000,airFriction:10000},
    spawn:{x:42,y:187},door:{x:893,y:180,w:37,h:36},
    platforms:[
      {id:'moving-floor',x:0,y:216,w:102,h:36},
      {id:'first-block',x:138,y:180,w:36,h:36},
      {id:'second-block',x:354,y:180,w:36,h:36},
      {id:'third-block',x:570,y:180,w:36,h:36},
      {id:'last-block',x:786,y:180,w:36,h:36},
      {id:'exit-column',x:893,y:216,w:37,h:36}
    ],
    spikes:[{id:'last-block-teeth',x:786,y:168,w:36,h:12,hidden:true}],
    referenceSpikePixels:{
      'last-block-teeth':[[4,1,5,4],[16,1,4,4],[27,1,4,4],
        [2,5,9,5],[13,5,9,5],[25,5,8,5],[0,10,36,2]]
    },
    events:[
      {when:{input:true},actions:[
        {type:'platformResize',ids:['moving-floor'],axis:'w',to:144,speed:120}]},
      {when:{entityAt:{id:'moving-floor',axis:'w',to:144}},actions:[
        {type:'move',ids:['moving-floor'],axis:'x',to:750,speed:120}]},
      {when:{x:450},actions:[
        {type:'move',ids:['second-block'],axis:'x',to:498,speed:540}]},
      {when:{x:714,inputPressed:'jump'},actions:[
        {type:'spikeUp',ids:['last-block-teeth']}]},
      {when:{afterEvent:3,elapsed:0.55},actions:[
        {type:'spikeDown',ids:['last-block-teeth']}]}
    ],
    route:[
      {run:'right',untilX:78},{for:0.025},
      {run:'right',jump:true,untilX:144},{untilGround:true},
      {untilEntity:{id:'moving-floor',to:104,compare:'gte'}},
      {followPlatformFront:'moving-floor',frontMargin:90,untilX:300},
      {run:'right',jump:true,untilX:360},{untilGround:true},
      {untilEntity:{id:'moving-floor',to:320,compare:'gte'}},
      {followPlatformFront:'moving-floor',frontMargin:90,untilX:516},
      {run:'right',jump:true,untilX:576},{untilGround:true},
      {untilEntity:{id:'moving-floor',to:536,compare:'gte'}},
      {followPlatformFront:'moving-floor',frontMargin:90,untilX:750},
      {run:'left',dir:'left',jump:true,untilX:726},{untilGround:true},
      {untilEvent:4},{untilEntity:{id:'last-block-teeth',axis:'rise',to:0}},
      {run:'right',untilX:768},
      {run:'right',jump:true,untilX:792},{untilGround:true},
      {run:'right',untilX:999}
    ]
  });

  var sixthSecondPlatforms = [
    {id:'ceiling',x:0,y:0,w:960,h:72},
    {id:'left-roof',x:0,y:72,w:138,h:216},
    {id:'middle-roof',x:390,y:72,w:144,h:216},
    {id:'right-roof',x:786,y:72,w:174,h:216},
    {id:'exit-wall',x:0,y:288,w:30,h:36},
    {id:'exit-floor',x:0,y:324,w:67,h:36},
    {id:'moving-floor',x:858,y:324,w:108,h:36}
  ];
  [0,396].forEach(function(offset,group){
    for(var i=0;i<4;i++) sixthSecondPlatforms.push({
      id:'roof-stair-'+group+'-'+i,x:246+offset+i*36,y:72+i*36,
      w:144-i*36,h:36
    });
    for(var j=0;j<5;j++) sixthSecondPlatforms.push({
      id:(group?'right-step-':'left-step-')+j,
      x:174+offset+j*36,y:144+j*36,w:36,h:180-j*36
    });
  });
  var sixthSecondRoute=[
    {followPlatformLeft:'moving-floor',leftMargin:42,dir:'left',untilX:780}
  ];
  [0,1].forEach(function(group){
    for(var i=0;i<5;i++) sixthSecondRoute.push(
      {run:'left',dir:'left',jump:true,untilX:738-group*396-i*36},
      {untilGroundId:(group?'left-step-':'right-step-')+(4-i)}
    );
    sixthSecondRoute.push(
      {untilEntity:{id:'moving-floor',to:group?210:522,compare:'lte'}},
      group?{run:'right',untilX:210}:{run:'left',dir:'left',untilX:546},
      {untilGroundId:'moving-floor'}
    );
    if(!group) sixthSecondRoute.push(
      {followPlatformLeft:'moving-floor',leftMargin:90,dir:'left',untilX:384}
    );
  });
  sixthSecondRoute.push({
    followPlatformLeft:'moving-floor',leftMargin:90,exitAt:66,dir:'left',untilX:0
  });
  LEVELS.push({
    id:'3-6-2',chapter:3,doorNo:6,stage:2,
    name:'爬过两组楼梯，从新缺口落回移动地板',
    theme:'poki-reference',retryOnInput:true,inferred:true,fullJump:true,
    doorRequiresGround:true,relativeSideContacts:true,
    referenceColors:{background:'#b5bd5a',solid:'#994626'},
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,mechanicVerified:true,exactFidelityVerified:false,
      evidence:'Source r4:51/51 trusted native keys and visible victory; independent guide442..450 shows the gap drop and passive floor ride into the door.',
      pending:'Floor reset threshold and hold timing, gap trigger boundaries, actor and door pixels, and phone fidelity remain to calibrate.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,airSpeed:400,
      jumpSpeed:850,gravity:8000,maxFall:900,maxRise:1200,
      acceleration:100000,friction:10000,airFriction:10000},
    spawn:{x:906,y:295},door:{x:30,y:288,w:37,h:36},
    platforms:sixthSecondPlatforms,
    events:[
      {when:{input:true},actions:[
        {type:'move',ids:['moving-floor'],to:552,speed:120}]},
      {when:{entityAt:{id:'moving-floor',to:552}},actions:[
        {type:'position',ids:['moving-floor'],x:570},
        {type:'move',ids:['moving-floor'],to:-108,speed:100,wait:0.6666666667}]},
      {when:{xLt:210,yLt:145},actions:[
        {type:'hide',ids:['left-step-1']}]},
      {when:{afterEvent:2,elapsed:0.4},actions:[
        {type:'platformResize',ids:['left-step-0'],axis:'h',to:144,speed:900}]}
    ],
    route:sixthSecondRoute
  });

  var sixthThirdParts=[
    {id:'moving-floor',x:0,y:324,w:174,h:36},
    {id:'front-bump',x:180,y:324,w:36,h:36,solid:false,alive:false},
    {id:'center-drop',x:72,y:324,w:36,h:36,solid:false,alive:false},
    {id:'right-pad',x:108,y:324,w:72,h:36,solid:false,alive:false},
    {id:'rear-bump',x:0,y:324,w:36,h:36,solid:false,alive:false},
    {id:'tail-pad',x:36,y:324,w:36,h:36,solid:false,alive:false},
    {id:'last-pad',x:144,y:324,w:36,h:36,solid:false,alive:false},
    {id:'exit-column',x:893,y:324,w:37,h:36}
  ];
  LEVELS.push({
    id:'3-6-3',chapter:3,doorNo:6,stage:3,
    name:'越过前推块，站右半地板，借后方冲块跳到门前',
    theme:'poki-reference',retryOnInput:true,inferred:true,fullJump:true,
    doorRequiresGround:true,relativeSideContacts:true,
    referenceColors:{background:'#b5bd5a',solid:'#994626'},
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,mechanicVerified:true,exactFidelityVerified:false,
      evidence:'Source r6:27/27 trusted keys, victory demon and subsequent fourth-room entry. Guide454..466 independently shows both push blocks, split pads and final leap.',
      pending:'Precise rise/hold/fall timers and triggers, actor and door pixels, and phone fidelity remain to calibrate.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,airSpeed:400,
      jumpSpeed:850,gravity:8000,maxFall:900,maxRise:1200,
      acceleration:100000,friction:10000,airFriction:10000},
    spawn:{x:60,y:295},door:{x:893,y:288,w:37,h:36},
    platforms:sixthThirdParts,
    events:[
      {when:{input:true},actions:[
        {type:'platformResize',ids:['moving-floor'],axis:'w',to:216,speed:120}]},
      {when:{entityAt:{id:'moving-floor',axis:'w',to:216}},actions:
        sixthThirdParts.filter(function(p){return p.id!=='exit-column';}).map(function(p){
          return {type:'move',ids:[p.id],to:1080+p.x,speed:120};
        })},
      {when:{x:246},actions:[
        {type:'platformResize',ids:['moving-floor'],axis:'w',to:180,speed:100000},
        {type:'show',ids:['front-bump']},
        {type:'move',ids:['front-bump'],axis:'y',to:288,speed:90,parallel:true}]},
      {when:{entityAt:{id:'front-bump',axis:'y',to:288}},actions:[
        {type:'move',ids:['front-bump'],axis:'x',to:-36,speed:720,wait:0.2}]},
      {when:{x:432},actions:[
        {type:'platformResize',ids:['moving-floor'],axis:'w',to:72,speed:100000},
        {type:'show',ids:['center-drop','right-pad']},
        {type:'move',ids:['center-drop'],axis:'y',to:720,speed:480,parallel:true}]},
      {when:{x:642},actions:[
        {type:'hide',ids:['moving-floor']},
        {type:'show',ids:['rear-bump','tail-pad']},
        {type:'move',ids:['rear-bump'],axis:'y',to:288,speed:90,parallel:true}]},
      {when:{entityAt:{id:'rear-bump',axis:'y',to:288}},actions:[
        {type:'move',ids:['rear-bump'],axis:'x',to:1080,speed:720,wait:0.2}]},
      {when:{x:786},actions:[
        {type:'platformResize',ids:['right-pad'],axis:'w',to:36,speed:100000},
        {type:'show',ids:['last-pad']},
        {type:'move',ids:['right-pad'],axis:'y',to:720,speed:480,parallel:true},
        {type:'move',ids:['tail-pad'],axis:'y',to:720,speed:480,parallel:true}]}
    ],
    route:[
      {run:'right',untilX:102},
      {followPlatform:'moving-floor',untilEvent:2},
      {followPlatform:'moving-floor',untilEntity:{id:'front-bump',axis:'y',to:288}},
      {untilRelative:{id:'front-bump',to:-60,compare:'gte'}},
      {run:'right',jump:true,for:0.1},{untilGroundId:'moving-floor'},
      {followPlatformFront:'moving-floor',frontMargin:30,untilEvent:4},
      {followPlatform:'right-pad',untilEvent:5},
      {followPlatform:'right-pad',untilRelative:{id:'rear-bump',to:126,compare:'lte'}},
      {jump:true,for:0.1},{untilGroundId:'rear-bump'},
      {untilX:810},{run:'right',jump:true,untilX:884},
      {untilGroundId:'exit-column'}
    ]
  });

  function sixthFourthRoofMove(prefix, y) {
    return [
      {type:'move',ids:[prefix+'-roof'],axis:'y',to:y,speed:120},
      {type:'move',ids:prefix==='first'?['first-teeth']:
        ['middle-left-teeth','middle-right-teeth'],axis:'y',to:y+36,speed:120}
    ];
  }
  LEVELS.push({
    id:'3-6-4',chapter:3,doorNo:6,stage:4,
    name:'避开下降吊顶，站右端等地板开缝，再随载台升到门口',
    theme:'poki-reference',retryOnInput:true,inferred:true,fullJump:true,
    doorRequiresGround:true,relativeSideContacts:true,
    referenceColors:{background:'#b5bd5a',solid:'#994626'},
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,mechanicVerified:true,exactFidelityVerified:false,
      evidence:'Source r4:133/133 trusted native keys, victory demon and fresh fifth-room entry. Source r1 passive front rider dies under the middle teeth. Guide472..490 independently shows the middle clearance, right-pad ride and exit lift.',
      pending:'Precise hold and roof timers, gap triggers, actor and door pixels, and phone fidelity remain to calibrate.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,airSpeed:400,
      jumpSpeed:850,gravity:8000,maxFall:900,maxRise:1200,
      acceleration:100000,friction:10000,airFriction:10000},
    spawn:{x:78,y:115},door:{x:822,y:108,w:37,h:36},
    platforms:[
      {id:'left-wall',x:0,y:0,w:30,h:180},
      {id:'moving-floor',x:30,y:144,w:108,h:36},
      {id:'first-roof-upper',x:138,y:0,w:108,h:144},
      {id:'first-roof',x:138,y:144,w:108,h:36},
      {id:'middle-roof-upper',x:354,y:0,w:108,h:144},
      {id:'middle-roof',x:354,y:144,w:108,h:36},
      {id:'last-roof',x:570,y:0,w:108,h:180},
      {id:'exit-roof',x:786,y:0,w:174,h:72},
      {id:'right-wall',x:893,y:72,w:67,h:72},
      {id:'exit-floor',x:786,y:144,w:174,h:36}
    ],
    pits:[{id:'carrier-gap',x:606,y:252,w:36,open:false}],
    spikes:[
      {id:'first-teeth',x:174,y:180,w:36,h:12,dir:'down'},
      {id:'middle-left-teeth',x:354,y:180,w:36,h:12,dir:'down'},
      {id:'middle-right-teeth',x:426,y:180,w:36,h:12,dir:'down'},
      {id:'last-teeth',x:570,y:180,w:108,h:12,dir:'down'}
    ],
    referenceSpikePixels:{
      'first-teeth':[[0,0,36,2],[2,2,9,5],[14,2,9,5],[25,2,9,5],
        [5,7,4,4],[16,7,5,4],[27,7,5,4]],
      'middle-left-teeth':[[0,0,36,2],[3,2,8,5],[13,2,10,5],[25,2,9,5],
        [5,7,4,4],[16,7,4,4],[27,7,5,4]],
      'middle-right-teeth':[[0,0,36,2],[2,2,10,5],[14,2,8,5],[25,2,9,5],
        [5,7,4,4],[16,7,4,4],[27,7,5,4]],
      'last-teeth':[[0,0,108,2],[2,2,9,5],[13,2,10,5],[25,2,8,5],
        [38,2,9,5],[50,2,8,5],[60,2,10,5],[74,2,9,5],[85,2,9,5],[97,2,9,5],
        [4,7,5,4],[16,7,4,4],[27,7,4,4],[40,7,5,4],[52,7,4,4],
        [63,7,4,4],[77,7,4,4],[87,7,5,4],[99,7,4,4]]
    },
    events:[
      {when:{input:true},actions:[
        {type:'move',ids:['moving-floor'],axis:'y',to:252,speed:120}]},
      {when:{entityAt:{id:'moving-floor',axis:'y',to:252}},actions:[
        {type:'move',ids:['moving-floor'],axis:'x',to:138,speed:120}]},
      {when:{entityAt:{id:'moving-floor',to:138}},actions:[
        {type:'stop',ids:['moving-floor']}]},
      {when:{afterEvent:2,elapsed:0.5},actions:sixthFourthRoofMove('first',180)},
      {when:{afterEvent:3,elapsed:0.6},actions:sixthFourthRoofMove('first',144)},
      {when:{afterEvent:4,elapsed:0.4},actions:[
        {type:'move',ids:['moving-floor'],axis:'x',to:354,speed:120}]},
      {when:{entityAt:{id:'moving-floor',to:354}},actions:[
        {type:'stop',ids:['moving-floor']}]},
      {when:{afterEvent:6,elapsed:0.5},actions:sixthFourthRoofMove('middle',180)},
      {when:{afterEvent:7,elapsed:0.6},actions:sixthFourthRoofMove('middle',144)},
      {when:{afterEvent:8,elapsed:0.4},actions:[
        {type:'move',ids:['moving-floor'],axis:'x',to:570,speed:120}]},
      {when:{entityAt:{id:'moving-floor',to:570}},actions:[
        {type:'stop',ids:['moving-floor']}]},
      {when:{afterEvent:10,elapsed:0.5},actions:[
        {type:'pitOpen',ids:['carrier-gap']}]},
      {when:{afterEvent:11,elapsed:0.8},actions:[
        {type:'pitMorph',ids:['carrier-gap'],right:606,speed:120}]},
      {when:{afterEvent:12,elapsed:0.4},actions:[
        {type:'move',ids:['moving-floor'],axis:'x',to:678,speed:120}]},
      {when:{entityAt:{id:'moving-floor',to:678}},actions:[
        {type:'move',ids:['moving-floor'],axis:'y',to:144,speed:120}]}
    ],
    route:[
      {run:'right',untilX:102},
      {untilEntity:{id:'moving-floor',to:330,compare:'gte'}},
      {holdX:402,untilGroundAtX:402},{holdX:402,untilEvent:9},
      {followPlatformFront:'moving-floor',frontMargin:30,untilEvent:10},
      {untilEvent:13},
      {untilEntity:{id:'moving-floor',axis:'y',to:144}},
      {run:'right',untilX:999}
    ]
  });

  var sixthFifthRoute = [];
  for (var sixthHop = 0; sixthHop < 3; sixthHop++) {
    sixthFifthRoute.push(
      {followPlatformFront:'moving-floor',frontMargin:84,untilX:282+sixthHop*144},
      {run:'right',jump:true,untilX:366+sixthHop*144},{untilGround:true});
  }
  sixthFifthRoute.push(
    {followPlatformFront:'moving-floor',frontMargin:48,untilX:774},
    {run:'right',untilSensor:'right-button'},
    {run:'left',dir:'left',untilX:750},
    {untilEntity:{id:'moving-floor',axis:'y',to:252}});
  for (var sixthBackHop = 0; sixthBackHop < 3; sixthBackHop++) {
    sixthFifthRoute.push(
      {followPlatformLeft:'moving-floor',leftMargin:70,dir:'left',untilX:678-sixthBackHop*144},
      {run:'left',dir:'left',jump:true,untilX:570-sixthBackHop*144},{untilGround:true});
  }
  sixthFifthRoute.push(
    {followPlatformLeft:'moving-floor',leftMargin:30,dir:'left',untilX:174},
    {run:'left',dir:'left',untilSensor:'left-button'},
    {run:'right',untilX:198},
    {untilEntity:{id:'moving-floor',axis:'y',to:108}},
    {followPlatform:'moving-floor',followPlatformBrake:true,
      untilEntity:{id:'moving-floor',to:774,compare:'gte'}},
    {run:'right',untilX:999});
  var sixthFifthPixels = typeof module === 'object' && module.exports ?
    require('./part-three-sixth-door-fifth-pixels.js') : root.partThreeSixthDoorFifthPixels;
  LEVELS.push({
    id:'3-6-5',chapter:3,doorNo:6,stage:5,
    name:'随不带人的地板往返按两侧按钮，缩小后走到上层门口',
    theme:'poki-reference',retryOnInput:true,inferred:true,fullJump:true,
    doorRequiresGround:true,relativeSideContacts:true,
    referenceColors:{background:'#b5bd5a',solid:'#994626'},
    referenceSpikePixels:sixthFifthPixels.spikes,
    referenceSensorPixels:sixthFifthPixels.sensors,
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,mechanicVerified:true,exactFidelityVerified:false,
      evidence:'Source r7:103/103 trusted native keys, victory demon and third-map advancement. Passive horizontal floor ride fails; both button presses require retreat before the centered shrink. Guide493..517 independently shows three traversals and the final small actor.',
      pending:'Exact column triggers, button and shrink timers, actor and door sprites, and phone fidelity remain to calibrate.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,airSpeed:400,
      jumpSpeed:850,gravity:8000,maxFall:900,maxRise:1200,
      acceleration:100000,friction:10000,airFriction:10000},
    spawn:{x:222,y:331},door:{x:822,y:72,w:37,h:36},
    platforms:[
      {id:'left-wall',x:0,y:0,w:138,h:540},
      {id:'roof',x:138,y:0,w:822,h:72},
      {id:'right-wall',x:822,y:108,w:138,h:432},
      {id:'door-right-wall',x:858,y:72,w:102,h:36},
      {id:'bottom',x:138,y:430,w:684,h:110},
      {id:'moving-floor',x:138,y:360,w:180,h:36,carryX:false},
      {id:'first-column',x:318,y:358,w:36,h:72,solid:false},
      {id:'middle-column',x:462,y:358,w:36,h:72,solid:false},
      {id:'last-column',x:606,y:358,w:36,h:72,solid:false}
    ],
    spikes:[
      {id:'bottom-teeth',x:138,y:420,w:684,h:10},
      {id:'first-teeth',x:318,y:348,w:36,h:10,hidden:true},
      {id:'middle-teeth',x:462,y:348,w:36,h:10,hidden:true},
      {id:'last-teeth',x:606,y:348,w:36,h:10,hidden:true}
    ],
    sensors:[
      {id:'right-button',kind:'button',x:808,y:331,w:14,h:22,actions:[
        {type:'stop',ids:['moving-floor']},
        {type:'platformResize',ids:['moving-floor'],to:144,speed:90,centered:true},
        {type:'move',ids:['moving-floor'],axis:'y',to:252,speed:360,delay:0.4},
        {type:'show',ids:['first-column','middle-column','last-column']},
        {type:'move',ids:['first-column','middle-column','last-column'],axis:'y',to:250,speed:360},
        {type:'platformResize',ids:['first-column','middle-column','last-column'],axis:'h',to:180,speed:360},
        {type:'spikeUp',ids:['first-teeth','middle-teeth','last-teeth']},
        {type:'move',ids:['first-teeth','middle-teeth','last-teeth'],axis:'y',to:240,speed:360}
      ]},
      {id:'left-button',kind:'button',x:138,y:223,w:12,h:22,hidden:true,actions:[
        {type:'stop',ids:['moving-floor']},
        {type:'platformResize',ids:['moving-floor'],to:108,speed:90,centered:true},
        {type:'move',ids:['moving-floor'],axis:'y',to:108,speed:100,delay:0.4}
      ]}
    ],
    events:[
      {when:{input:true},actions:[
        {type:'move',ids:['moving-floor'],axis:'x',to:642,speed:180}]},
      {when:{x:360},actions:[
        {type:'show',ids:['middle-column']},{type:'spikeUp',ids:['middle-teeth']}]},
      {when:{sensor:'right-button',entityAt:{id:'moving-floor',axis:'y',to:252}},actions:[
        {type:'move',ids:['moving-floor'],axis:'x',to:138,speed:180}]},
      {when:{sensor:'right-button',entityAt:{id:'moving-floor',to:282,compare:'lte'}},actions:[
        {type:'show',ids:['left-button']}]},
      {when:{sensor:'left-button',entityAt:{id:'moving-floor',axis:'y',to:108}},actions:[
        {type:'move',ids:['moving-floor'],axis:'x',to:426,speed:180}]},
      {when:{afterEvent:4,entityAt:{id:'moving-floor',to:426}},actions:[
        {type:'stop',ids:['moving-floor']},
        {type:'platformResize',ids:['moving-floor'],to:72,speed:60,centered:true}]},
      {when:{afterEvent:5,entityAt:{id:'moving-floor',axis:'w',to:72}},actions:[
        {type:'move',ids:['moving-floor'],axis:'x',to:642,speed:180}]},
      {when:{afterEvent:6,entityAt:{id:'moving-floor',to:642}},actions:[
        {type:'stop',ids:['moving-floor']},
        {type:'platformResize',ids:['moving-floor'],to:36,speed:90,centered:true}]},
      {when:{afterEvent:7,entityAt:{id:'moving-floor',axis:'w',to:36}},actions:[
        {type:'resize',height:18,duration:0.05,anchor:'feet-center'},
        {type:'move',ids:['moving-floor'],axis:'x',to:786,speed:180}]}
    ],
    route:sixthFifthRoute
  });

  var seventhFirstPixels = typeof module === 'object' && module.exports ?
    require('./part-three-seventh-door-first-pixels.js') : root.partThreeSeventhDoorFirstPixels;
  LEVELS.push({
    id:'3-7-1',chapter:3,doorNo:7,stage:1,name:'上坡躲落球，退下让横球通过',
    theme:'poki-reference',retryOnInput:true,doorRequiresGround:true,moversStartOnInput:true,
    referenceColors:{background:'#c7ce6e',solid:'#a1311b'},
    referenceRampPixels:seventhFirstPixels,
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',mechanicVerified:true,
      originalSolutionVerified:true,exactMotionVerified:false,
      pending:'Ball launch thresholds, reflected trajectories and contact radius still require exact calibration.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,jumpSpeed:850,gravity:8000,
      maxFall:1900,acceleration:10000,friction:10000,airFriction:10000},
    spawn:{x:78,y:331},door:{x:858,y:108,w:36,h:36},
    ramps:[{id:'long-slope',x:120,w:702,y0:360,y1:144}],
    platforms:[
      {id:'left-wall',x:0,y:144,w:30,h:396},
      {id:'floor',x:30,y:360,w:90,h:180},
      {id:'exit-floor',x:822,y:144,w:138,h:396}
    ],
    saws:[0,1].map(function(i){return{
      id:'falling-ball-'+i,x:770,y:-90,r:36,round:true,collisionScale:1,alive:false,
      ballMotion:{gravity:1600,restitution:0.75,tangentRetention:0.62,
        floor:'floor',left:30,wallRestitution:0.9}
    };}).concat([{
      id:'horizontal-ball',x:1032,y:108,r:36,round:true,collisionScale:1,alive:false
    }]),
    events:[
      {when:{x:210},actions:[{type:'show',ids:['falling-ball-0']}]},
      {when:{afterEvent:0,elapsed:0.8333333333},actions:[{type:'show',ids:['falling-ball-1']}]},
      {when:{x:774},actions:[{type:'show',ids:['horizontal-ball']},
        {type:'move',ids:['horizontal-ball'],axis:'x',to:-72,speed:1120}]}
    ],
    route:[{run:'right',untilX:450},{for:0.75},{run:'right',untilX:774},
      {run:'left',dir:'left',untilX:642},{for:0.6},{run:'right',untilX:999}]
  });

  var seventhSecondPixels = typeof module === 'object' && module.exports ?
    require('./part-three-seventh-door-second-pixels.js') : root.partThreeSeventhDoorSecondPixels;
  LEVELS.push({
    id:'3-7-2',chapter:3,doorNo:7,stage:2,name:'山体分开后跳过谷底刀片',
    theme:'poki-reference',retryOnInput:true,doorRequiresGround:true,moversStartOnInput:true,
    referenceColors:{background:'#c7ce6e',solid:'#a1311b'},
    referenceRampPixels:seventhSecondPixels.ramps,
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',mechanicVerified:true,
      originalSolutionVerified:true,exactMotionVerified:false,
      pending:'Mountain triggers, slope projection, fan outline, center, rotation and collision need exact calibration.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,jumpSpeed:850,gravity:8000,
      maxFall:1900,acceleration:10000,friction:10000,airFriction:10000},
    spawn:{x:78,y:331},door:{x:858,y:324,w:36,h:36},
    platforms:[{id:'floor',x:0,y:360,w:960,h:180}],
    ramps:['left','right'].flatMap(function(group){
      return [0,1].map(function(side){return {
        id:'mountain-'+group+'-'+side,x:384+side*204,w:204,
        y0:side?156:360,y1:side?360:156,projectRun:true
      };});
    }),
    saws:[{id:'valley-fan',x:588,y:360,r:150,collisionScale:1,
      bladeVertices:seventhSecondPixels.bladeVertices,bladeContours:seventhSecondPixels.bladeContours,
      spinSpeed:-2.5}],
    events:[
      {when:{x:480},actions:[
        {type:'move',ids:['mountain-left-0'],axis:'x',to:168,speed:150},
        {type:'move',ids:['mountain-left-1'],axis:'x',to:372,speed:150},
        {type:'move',ids:['mountain-right-0'],axis:'x',to:600,speed:150},
        {type:'move',ids:['mountain-right-1'],axis:'x',to:804,speed:150}]},
      {when:{x:800},actions:[{type:'move',axis:'y',parallel:true,to:216,speed:300,
        ids:['mountain-left-0','mountain-left-1','mountain-right-0','mountain-right-1']}]},
      {when:{afterEvent:1,elapsed:0.55},actions:[
        {type:'move',ids:['valley-fan'],axis:'x',to:-180,speed:1560}]}
    ],
    route:[{run:'right',untilX:546},{run:'right',jump:true,untilX:654},
      {run:'right',untilX:890},{untilGround:true},{for:0.85},
      {run:'left',dir:'left',untilX:858}]
  });

  var seventhThirdPixels = typeof module === 'object' && module.exports ?
    require('./part-three-seventh-door-third-pixels.js') : root.partThreeSeventhDoorThirdPixels;
  LEVELS.push({
    id:'3-7-3',chapter:3,doorNo:7,stage:3,name:'诱发压顶后退回入口，复位后翻山',
    theme:'poki-reference',retryOnInput:true,doorRequiresGround:true,
    referenceColors:{background:'#c7ce6e',solid:'#a1311b'},
    referenceRampPixels:seventhThirdPixels.ramps,
    referenceSpikePixels:seventhThirdPixels.spikes,
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',mechanicVerified:true,
      originalSolutionVerified:true,exactMotionVerified:false,
      pending:'Ceiling trigger boundaries, delay, motion speeds and slope timing require exact calibration.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,jumpSpeed:850,gravity:8000,
      maxFall:1900,acceleration:10000,friction:10000,airFriction:10000},
    spawn:{x:78,y:403},door:{x:858,y:396,w:36,h:36},
    platforms:[
      {id:'floor',x:0,y:432,w:960,h:108},
      {id:'upper-fill',x:0,y:0,w:960,h:72},
      {id:'summit',x:426,y:144,w:108,h:288},
      {id:'summit-roof',x:414,y:-468,w:135,h:540}
    ],
    ramps:[
      {id:'up-slope',x:138,w:288,y0:432,y1:144,projectRun:true,projectDownhill:true},
      {id:'down-slope',x:534,w:288,y0:144,y1:432,projectRun:true,projectDownhill:true}
    ],
    spikes:['left','right'].map(function(side){return{
      id:side+'-ceiling',x:0,y:0,w:960,h:360,dir:'down',
      collisionPixels:seventhThirdPixels.spikes[side+'-ceiling']
    };}),
    events:[
      {when:{x:204},actions:[]},
      {when:{afterEvent:0,elapsed:0.65},actions:[
        {type:'move',ids:['left-ceiling','right-ceiling'],axis:'y',to:72,speed:720},
        {type:'move',ids:['summit-roof'],axis:'y',to:-432,speed:360}]},
      {when:{afterEvent:1,elapsed:0.45},actions:[
        {type:'move',ids:['left-ceiling','right-ceiling'],axis:'y',to:0,speed:720},
        {type:'move',ids:['summit-roof'],axis:'y',to:-468,speed:360}]},
      {when:{afterEvent:2,x:588},actions:[
        {type:'move',ids:['summit-roof'],axis:'y',to:-396,speed:720,delay:0.25}]},
      {when:{afterEvent:3,elapsed:0.65},actions:[
        {type:'move',ids:['summit-roof'],axis:'y',to:-468,speed:720}]}
    ],
    route:[{run:'right',untilX:216},{run:'left',dir:'left',untilX:108},
      {for:2.5},{run:'right',untilX:999}]
  });

  var seventhFourthPixels = typeof module === 'object' && module.exports ?
    require('./part-three-seventh-door-fourth-pixels.js') : root.partThreeSeventhDoorFourthPixels;
  LEVELS.push({
    id:'3-7-4',chapter:3,doorNo:7,stage:4,name:'越过横移山后的地刺，再翻过升高的大山',
    theme:'poki-reference',retryOnInput:true,doorRequiresGround:true,
    referenceColors:{background:'#c7ce6e',solid:'#a1311b'},
    referenceRampPixels:seventhFourthPixels.ramps,
    referenceSpikePixels:seventhFourthPixels.spikes,
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',mechanicVerified:true,
      originalSolutionVerified:true,exactMotionVerified:false,
      pending:'Hill trigger positions, partial carried actor motion, inherited ramp velocity, growing mountain raster and door occlusion need exact calibration.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,jumpSpeed:850,gravity:8000,
      maxFall:1900,acceleration:10000,friction:10000,airFriction:10000},
    spawn:{x:906,y:223},door:{x:30,y:216,w:36,h:36},
    platforms:[{id:'floor',x:0,y:252,w:960,h:288}],
    ramps:[0,1,2,3].flatMap(function(hill){
      return [0,1].map(function(side){return hill===0 ? {
        id:'hill-0-'+side,x:side?300.5:42,w:258.5,y:198,
        y0:side?-6.5:252,y1:side?252:-6.5,projectRun:true,projectDownhill:true
      } : {
        id:'hill-'+hill+'-'+side,x:421+(hill-1)*180+side*60,w:60,
        y0:side?192:252,y1:side?252:192,projectRun:true,projectDownhill:true,
        carryX:hill===2?0.5:1,inheritVelocity:hill===2
      };});
    }),
    spikes:[
      {id:'first-teeth',x:787,y:240,w:32,h:12,hidden:true},
      {id:'second-teeth',x:610,y:240,w:72,h:12,hidden:true}
    ],
    events:[
      {when:{xLt:870},actions:[
        {type:'move',ids:['hill-3-0'],axis:'x',to:817,speed:180},
        {type:'move',ids:['hill-3-1'],axis:'x',to:877,speed:180},
        {type:'spikeUp',ids:['first-teeth']}]},
      {when:{xLt:702},actions:[
        {type:'move',ids:['hill-2-0'],axis:'x',to:673,speed:150},
        {type:'move',ids:['hill-2-1'],axis:'x',to:733,speed:150},
        {type:'spikeUp',ids:['second-teeth']}]},
      {when:{xLt:528},actions:[
        {type:'move',ids:['hill-1-0','hill-1-1'],axis:'y',to:60,speed:480}]},
      {when:{xLt:354},actions:[
        {type:'move',ids:['hill-0-0','hill-0-1'],axis:'y',to:0,speed:360}]}
    ],
    route:[{run:'left',dir:'left',untilX:840},{for:0.2},
      {run:'left',dir:'left',jump:true,untilX:762},{for:0.05},
      {run:'left',dir:'left',untilX:692},{for:0.2},
      {run:'left',dir:'left',jump:true,untilX:582},{for:0.05},
      {run:'left',dir:'left',untilX:516},{for:0.15},
      {run:'left',dir:'left',untilX:-99}]
  });

  var seventhFifthPixels = typeof module === 'object' && module.exports ?
    require('./part-three-seventh-door-fifth-pixels.js') : root.partThreeSeventhDoorFifthPixels;
  LEVELS.push({
    id:'3-7-5',chapter:3,doorNo:7,stage:5,name:'门换到入口后立即折返，跳过山体再走下最后一坡',
    theme:'poki-reference',retryOnInput:true,doorRequiresGround:true,
    referenceColors:{background:'#c7ce6e',solid:'#a1311b'},
    referenceRampPixels:seventhFifthPixels.ramps,
    referenceSpikePixels:seventhFifthPixels.spikes,
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',mechanicVerified:true,
      originalSolutionVerified:true,exactMotionVerified:false,
      pending:'Door trigger, ceiling delay, descent speed, hidden end raster and slope collision still need exact calibration.'
    },
    physics:{playerW:12,playerH:29,runSpeed:400,jumpSpeed:850,gravity:8000,
      maxFall:1900,acceleration:10000,friction:10000,airFriction:10000},
    spawn:{x:42,y:331},door:{x:894,y:324,w:36,h:36},
    platforms:[
      {id:'floor',x:0,y:390,w:960,h:150},
      {id:'entry-floor',x:0,y:360,w:60,h:30},
      {id:'exit-floor',x:900,y:360,w:60,h:30},
      {id:'left-cap',x:0,y:0,w:150,h:216},
      {id:'right-cap',x:810,y:0,w:150,h:216},
      {id:'upper-fill',x:0,y:0,w:960,h:150}
    ],
    ramps:[[60,360,120,300],[120,300,210,390],[210,390,300,300],
      [300,300,390,390],[390,390,480,300],[480,300,570,390],
      [570,390,660,300],[660,300,750,390],[750,390,840,300],
      [840,300,900,360]].map(function(p,i){return{
        id:'zigzag-'+i,x:p[0],w:p[2]-p[0],y0:p[1],y1:p[3],
        projectRun:true,projectDownhill:true
      };}),
    spikes:[{id:'closing-roof',x:0,y:0,w:960,h:276,dir:'down',
      collisionPixels:seventhFifthPixels.collision}],
    events:[
      {when:{x:876},actions:[{type:'doorMove',to:30,speed:120000}]},
      {when:{afterEvent:0,elapsed:1.5},actions:[
        {type:'move',ids:['closing-roof'],axis:'y',to:114,speed:72}]}
    ],
    route:[{run:'right',untilX:882},
      {run:'left',dir:'left',hop:true,untilX:270},
      {run:'left',dir:'left',untilX:35}]
  });

  [2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16].forEach(function (doorNo) {
    for (var s = 1; s <= 5; s++) {
      if (doorNo === 2 && s <= 5) continue;
      if (doorNo === 3 && s <= 5) continue;
      if (doorNo === 4 && s <= 5) continue;
      if (doorNo === 5 && s <= 5) continue;
      if (doorNo === 6 && s <= 5) continue;
      if (doorNo === 7 && s <= 5) continue;
      if (doorNo === 9 && s <= 5) continue;
      var name = CH3_NAMES[doorNo][s - 1];
      var v = s - 1;
      if (doorNo === 2 || doorNo === 11) dropGap3(doorNo, s, name, v);
      else if (doorNo === 3) spikeRun3(doorNo, s, name, v, false);
      else if (doorNo === 4) spikeRun3(doorNo, s, name, v, true);
      else if (doorNo === 5) columns3(doorNo, s, name);
      else if (doorNo === 6 || doorNo === 13) bridge3(doorNo, s, name);
      else if (doorNo === 7 || doorNo === 14) sawRun3(doorNo, s, name, v);
      else if (doorNo === 9 && s > 4) wrap3(doorNo, s, name, v);
      else if (doorNo === 10 || doorNo === 16) climb3(doorNo, s, name);
      else if (doorNo === 12) falling3(doorNo, s, name, v);
      else if (doorNo === 15) gravity3(doorNo, s, name, v);
    }
  });

  // Native 3-9-1: gravity alternates without any jump input. A held jump is
  // still the ordinary short jump; it cannot clear the 180px upper teeth.
  var ninthFirstPixels = typeof module === 'object' && module.exports ?
    require('./part-three-ninth-first-pixels.js') : root.partThreeNinthFirstPixels;
  LEVELS.push({
    id:'3-9-1',chapter:3,doorNo:9,stage:1,name:'等待重力升起，折返诱发地刺左移',
    theme:'poki-reference',retryOnInput:true,doorRequiresGround:true,
    fullJump:true,shapeAnimation:true,
    motionBody:{w:20,h:24,y:-2,retainInAir:true},
    referenceColors:{background:'#859a7d',solid:'#911723'},
    referenceSpikeSteps:true,
    referenceSpikePixels:{
      'upper-spikes':ninthFirstPixels.upper,'lower-spikes':ninthFirstPixels.lower
    },
    referencePlatformPixels:{
      roof:[[0,0,960,36]],
      'upper-ledge':[[0,0,828,36]]
    },
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,localSolutionVerified:true,exactFidelityVerified:false,
      evidence:'Native gravity-cycle-route-r2 crosses both 180px spike groups and enters the second room using10 trusted direction events and no jump events. Full-release-cycle-r1 records two autonomous ascent/descent cycles. Ordinary held Up/Space and a second airborne press all fail to clear the upper teeth.',
      pending:'Gravity phase at reset, actor animation and lower spike trigger need exact timing comparison; phone not verified.'
    },
    physics:{playerW:12,playerH:29,runSpeed:180,airSpeed:180,jumpSpeed:420,
      gravity:1800,maxFall:450,maxRise:450,acceleration:10800,friction:1080,airFriction:1080},
    physicsCycle:{steps:[
      {duration:2,values:{gravity:1800}},
      {duration:2,values:{gravity:-180}}
    ]},
    spawn:{x:78,y:187},door:{x:66,y:360,w:36,h:36},
    platforms:[
      {id:'roof',x:0,y:0,w:960,h:40},
      {id:'left-wall',x:0,y:0,w:30,h:540},
      {id:'right-wall',x:930,y:0,w:30,h:540},
      {id:'upper-ledge',x:30,y:216,w:828,h:40},
      {id:'bottom-floor',x:0,y:396,w:960,h:144}
    ],
    spikes:[
      {id:'upper-spikes',x:390,y:204,w:180,h:12,dir:'up'},
      {id:'lower-spikes',x:390,y:384,w:180,h:12,dir:'up'}
    ],
    events:[{when:{xLt:510,y:252},actions:[
      {type:'move',ids:['lower-spikes'],axis:'x',to:282,speed:168}
    ]}],
    route:[
      {run:'right',untilX:300},
      {untilY:{to:167,compare:'lte',rising:true}},
      {run:'right',untilX:620},{run:'right',untilX:885},
      {untilY:{to:367}},
      {run:'left',dir:'left',untilX:600},
      {untilY:{to:342,compare:'lte',rising:true}},
      {run:'left',dir:'left',untilX:500},
      {untilY:{to:362}},
      {untilY:{to:342,compare:'lte',rising:true}},
      {run:'left',dir:'left',untilX:210},
      {run:'left',dir:'left',untilX:75},{untilGround:true}
    ]
  });

  // Native 3-9-2: three ceiling panels narrow around fixed centres. The
  // underside contact retracts the shelf, then its roof remnant slides right.
  var ninthSecondPixels = typeof module === 'object' && module.exports ?
    require('./part-three-ninth-second-pixels.js') : root.partThreeNinthSecondPixels;
  LEVELS.push({
    id:'3-9-2',chapter:3,doorNo:9,stage:2,
    name:'在缩小的顶台下等待，再从右下折返',
    theme:'poki-reference',retryOnInput:true,doorRequiresGround:true,
    killAbove:0,
    fullJump:true,shapeAnimation:true,
    motionBody:{w:20,h:24,y:-2,retainInAir:true},
    referenceColors:{background:'#859a7d',solid:'#911723'},
    referenceDoorPixels:ninthSecondPixels.door,
    referencePlatformPixels:{'shelf-remnant':ninthSecondPixels.remnant},
    referencePlatformHeights:{
      'roof-left':36,'roof-first':36,'roof-center':36,'roof-right':36,
      'long-shelf':36,'shelf-remnant':36
    },
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,localSolutionVerified:true,exactFidelityVerified:false,
      evidence:'Native lower-shelter-route-r2 enters the third room with10 trusted direction events. DirectRight dies through a ceiling gap; immediate left from the lower floor also dies. Roof panels narrow to210..246,462..498,750..786. The lower shelf retracts toward642 while a36px remnant stays858..894, then the right roof remnant slides to894.',
      pending:'Exact reset phase, underside trigger, actor animation and phone remain to compare.'
    },
    physics:{playerW:12,playerH:29,runSpeed:180,airSpeed:144,jumpSpeed:420,
      gravity:1800,maxFall:450,maxRise:450,acceleration:10800,friction:2160,airFriction:2160},
    physicsCycle:{steps:[
      {duration:2,values:{gravity:1800}},
      {duration:2,values:{gravity:-180}}
    ]},
    spawn:{x:78,y:187},door:{x:678,y:396,w:36,h:36},
    platforms:[
      {id:'left-wall',x:0,y:0,w:30,h:540},
      {id:'right-wall',x:930,y:0,w:30,h:540},
      {id:'roof-left',x:30,y:0,w:72,h:40},
      {id:'roof-first',x:102,y:0,w:252,h:40},
      {id:'roof-center',x:354,y:0,w:252,h:40},
      {id:'roof-right',x:606,y:0,w:324,h:40},
      {id:'left-floor',x:0,y:324,w:642,h:216},
      {id:'long-shelf',x:642,y:324,w:216,h:40,carryX:false},
      {id:'shelf-remnant',x:858,y:324,w:36,h:40},
      {id:'pit-floor',x:642,y:432,w:108,h:108},
      {id:'right-floor',x:750,y:396,w:180,h:144}
    ],
    events:[
      {when:{x:102},actions:[
        {type:'platformResize',ids:['roof-first'],to:36,speed:144,centered:true}]},
      {when:{x:318},actions:[
        {type:'platformResize',ids:['roof-center'],to:36,speed:144,centered:true}]},
      {when:{x:570},actions:[
        {type:'platformResize',ids:['roof-right'],to:36,speed:192,centered:true}]},
      {when:{x:642,y:360,yLt:364},actions:[
        {type:'platformResize',ids:['long-shelf'],to:0,speed:228}]},
      {when:{afterEvent:3,entityAt:{id:'long-shelf',axis:'w',to:0}},actions:[
        {type:'move',ids:['roof-right'],axis:'x',to:894,speed:228}]}
    ],
    route:[
      {run:'right',untilX:474},
      {untilY:{to:200,compare:'lte',rising:true}},
      {untilY:{to:290}},
      {run:'right',untilX:762},
      {untilY:{to:200,compare:'lte',rising:true}},
      {untilY:{to:290}},
      {run:'right',untilX:908},
      {untilY:{to:367}},
      {run:'left',dir:'left',untilX:868},
      {untilY:{to:364,compare:'lte'}},
      {untilY:{to:367}},
      {run:'left',dir:'left',untilX:690},
      {untilGround:true}
    ]
  });

  var ninthThirdPixels = typeof module === 'object' && module.exports ?
    require('./part-three-ninth-third-pixels.js') : root.partThreeNinthThirdPixels;
  LEVELS.push({
    id:'3-9-3',chapter:3,doorNo:9,stage:3,name:'依次按两侧墙与地面按钮，从中央落入出口',
    theme:'poki-reference',retryOnInput:true,killAbove:0,
    fullJump:true,shapeAnimation:true,moversStartOnInput:true,
    motionBody:{w:20,h:24,y:-2,retainInAir:true},
    referenceColors:{background:'#859a7d',solid:'#911723'},
    referenceDoorPixels:ninthThirdPixels.door,
    referenceSensorPixels:ninthThirdPixels,
    referencePlatformHeights:{'moving-roof':36},
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,localSolutionVerified:true,exactFidelityVerified:false,
      evidence:'Native four-buttons-route-r5 plus connected last-button-continuation-r1 opens four bars bottom-up and enters room4.18 trusted direction events, ordinary pause/resume and no reset between segments.',
      pending:'Exact roof reversal phase, button reveal thresholds, actor animation and phone need comparison.'
    },
    physics:{playerW:12,playerH:29,runSpeed:180,airSpeed:180,jumpSpeed:420,
      gravity:1800,maxFall:450,maxRise:450,acceleration:10800,friction:1080,airFriction:1080},
    physicsCycle:{steps:[
      {duration:2,values:{gravity:1800}},
      {duration:2,values:{gravity:-180}}
    ]},
    spawn:{x:474,y:295},door:{x:462,y:432,w:36,h:36},
    platforms:[
      {id:'left-wall',x:0,y:0,w:174,h:540},
      {id:'right-wall',x:786,y:0,w:174,h:540},
      {id:'moving-roof',x:390,y:36,w:180,h:40,carryX:false,
        motion:{axis:'x',from:174,to:606,speed:90,pingpong:true}},
      {id:'left-floor',x:174,y:396,w:288,h:144},
      {id:'right-floor',x:498,y:396,w:288,h:144},
      {id:'exit-floor',x:462,y:468,w:36,h:72},
      {id:'bar-1',x:462,y:423,w:36,h:4},
      {id:'bar-2',x:462,y:414,w:36,h:4},
      {id:'bar-3',x:462,y:405,w:36,h:4},
      {id:'bar-4',x:462,y:396,w:36,h:4}
    ],
    sensors:[
      {id:'right-wall-button',x:772,y:222,w:14,h:24,hidden:true,kind:'button',
        actions:[{type:'hide',ids:['bar-1']},{type:'show',ids:['left-wall-button']}]},
      {id:'left-wall-button',x:174,y:222,w:14,h:24,hidden:true,kind:'button',
        actions:[{type:'hide',ids:['bar-2']},{type:'show',ids:['right-floor-button']}]},
      {id:'right-floor-button',x:684,y:382,w:24,h:14,hidden:true,kind:'button',
        hitBox:{x:684,y:380,w:24,h:18},
        actions:[{type:'hide',ids:['bar-3']},{type:'show',ids:['left-floor-button']}]},
      {id:'left-floor-button',x:252,y:382,w:24,h:14,hidden:true,kind:'button',
        hitBox:{x:252,y:380,w:24,h:18},
        actions:[{type:'hide',ids:['bar-4']}]}
    ],
    events:[
      {when:{input:true},actions:[
        {type:'move',ids:['moving-roof'],axis:'x',from:174,to:606,speed:90,pingpong:true}]},
      {when:{x:650},actions:[{type:'show',ids:['right-wall-button']}]}
    ],
    route:[
      {untilGround:true},
      {run:'right',untilX:764},{run:'right',untilSensor:'right-wall-button'},
      {run:'left',dir:'left',untilX:176},{run:'left',dir:'left',untilSensor:'left-wall-button'},
      {run:'right',untilX:690},
      {run:'left',dir:'left',untilX:486},{run:'right',untilX:594},
      {untilY:{to:90,falling:true}},
      {run:'left',dir:'left',untilX:258},
      {run:'right',untilX:462},{untilGround:true}
    ]
  });

  var ninthFourthPixels = typeof module === 'object' && module.exports ?
    require('./part-three-ninth-fourth-pixels.js') : root.partThreeNinthFourthPixels;
  LEVELS.push({
    id:'3-9-4',chapter:3,doorNo:9,stage:4,name:'从两处安全缺口往返，升入移到左侧的出口',
    // Verifier observation limit; retained native route takes 24.442s.
    routeTimeout:30,
    theme:'poki-reference',retryOnInput:true,doorRequiresGround:true,killAbove:0,
    fullJump:true,shapeAnimation:true,
    motionBody:{w:20,h:24,y:-2,retainInAir:true},
    referenceColors:{background:'#859a7d',solid:'#911723'},
    referenceDoorPixels:ninthFourthPixels.door,
    referencePlatformPixels:{shelf:ninthFourthPixels.shelf},
    referencePlatformHeights:{'retracting-roof':108,shelf:72},
    referenceSpikePixels:{
      'left-teeth':ninthFourthPixels.left,'center-teeth':ninthFourthPixels.center,
      'gap-teeth':ninthFourthPixels.gap,'right-teeth':ninthFourthPixels.right
    },
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,localSolutionVerified:true,exactFidelityVerified:false,
      evidence:'Native lower-return-r2 wins through final left door with16 trusted direction events and no jumps. Distinct fifth room confirmed by source-paused-current-1795819021044.png. Direct upper approach and upper return both die above screen.',
      pending:'Upward gravity135 reconstructs the observed free apex near74. Exact force and cycle timing, moving-door and safe-gap triggers, roof speed, post-door ground restriction, actor animation and phone remain to calibrate.'
    },
    physics:{playerW:12,playerH:29,runSpeed:180,airSpeed:180,jumpSpeed:420,
      gravity:1800,maxFall:450,maxRise:450,acceleration:10800,friction:1080,airFriction:1080},
    physicsCycle:{steps:[
      {duration:2,values:{gravity:1800}},
      {duration:2,values:{gravity:-135}}
    ]},
    spawn:{x:258,y:151},door:{x:678,y:144,w:36,h:36},
    platforms:[
      {id:'retracting-roof',x:246,y:0,w:468,h:112},
      {id:'shelf',x:246,y:180,w:468,h:76},
      {id:'floor',x:0,y:396,w:960,h:144}
    ],
    spikes:[
      {id:'left-teeth',x:246,y:252,w:36,h:12,dir:'down',hidden:true},
      {id:'center-teeth',x:282,y:252,w:288,h:12,dir:'down',hidden:true},
      {id:'gap-teeth',x:570,y:252,w:36,h:12,dir:'down',hidden:true},
      {id:'right-teeth',x:606,y:252,w:108,h:12,dir:'down',hidden:true}
    ],
    events:[
      {when:{input:true},actions:[
        {type:'move',ids:['retracting-roof'],axis:'y',to:-112,speed:360}]},
      {when:{x:246,y:300},actions:[
        {type:'spikeUp',ids:['center-teeth','gap-teeth','right-teeth']}]},
      {when:{x:318,y:300,afterEvent:1},actions:[
        {type:'spikeUp',ids:['left-teeth']},{type:'hide',ids:['gap-teeth']}]},
      {when:{x:720,yLt:216},actions:[
        {type:'doorMove',to:246,speed:360}]},
      {when:{xLt:550,y:300,afterEvent:3},actions:[
        {type:'hide',ids:['left-teeth']},{type:'show',ids:['gap-teeth']},
        {type:'spikeUp',ids:['gap-teeth']}]},
      // Two native upper returns stop after landing, then resume moving only
      // in the upward phase. Lower-floor movement remains180 throughout.
      {when:{afterEvent:3,x:246,xLt:714,yLt:160},actions:[
        {type:'physics',runSpeed:0}]},
      {when:{afterEvent:0,entityAt:{id:'retracting-roof',axis:'y',to:-112}},actions:[
        {type:'hide',ids:['retracting-roof']}]}
    ],
    route:[
      {untilGround:true},
      {run:'left',dir:'left',untilX:212},{untilY:{to:362}},
      {run:'right',untilX:246},
      {untilY:{to:275,compare:'lte',rising:true}},
      {untilY:{to:362,falling:true,allowLanded:true}},
      {run:'right',untilX:570},
      {untilY:{to:275,compare:'lte',rising:true}},
      {untilY:{to:362,falling:true,allowLanded:true}},
      {run:'right',untilX:726},
      {untilY:{to:192,compare:'lte',rising:true}},
      {untilY:{to:362,falling:true,allowLanded:true}},
      {run:'left',dir:'left',untilX:600},
      {untilY:{to:275,compare:'lte',rising:true}},
      {untilY:{to:362,falling:true,allowLanded:true}},
      {run:'left',dir:'left',untilX:270},
      {untilY:{to:275,compare:'lte',rising:true}},
      {untilY:{to:362,falling:true,allowLanded:true}},
      {run:'left',dir:'left',untilX:212},
      {untilY:{to:192,compare:'lte',rising:true}},
      {run:'right',untilX:252},{untilGround:true}
    ]
  });

  var ninthFifthPixels = typeof module === 'object' && module.exports ?
    require('./part-three-ninth-fifth-pixels.js') : root.partThreeNinthFifthPixels;
  var ninthFifthPlatforms = [
    {id:'left-wall',x:174,y:0,w:36,h:292},
    {id:'right-wall',x:678,y:0,w:36,h:292},
    {id:'middle-roof',x:426,y:0,w:36,h:76},
    {id:'right-high-block',x:786,y:36,w:36,h:40},
    {id:'right-roof',x:894,y:108,w:66,h:40},
    {id:'right-floor',x:894,y:216,w:66,h:40},
    {id:'middle-block',x:426,y:252,w:36,h:40,oneWay:true},
    {id:'goal',x:30,y:108,w:36,h:40},
    {id:'left-landing',x:30,y:252,w:72,h:4,oneWay:true,kind:'hatch'},
    {id:'right-bottom',x:894,y:396,w:66,h:4,oneWay:true,kind:'hatch'}
  ];
  [['left',[320,282,246,210,174]],['right',[498,534,570,606,642]]].forEach(function(side){
    side[1].forEach(function(x,i){
      ninthFifthPlatforms.push({id:side[0]+'-step-'+i,x:x,y:216+i*36,
        w:72,h:4,oneWay:true,kind:'hatch'});
    });
  });
  LEVELS.push({
    id:'3-9-5',chapter:3,doorNo:9,stage:5,name:'对齐重力穿过悬空柱，从侧面升入横移的门',
    theme:'poki-reference',retryOnInput:true,doorRequiresGround:false,
    killAbove:0,killBelow:540,fullJump:true,shapeAnimation:true,
    motionBody:{w:20,h:24,y:-2,retainInAir:true},
    referenceColors:{background:'#859a7d',solid:'#911723'},
    referenceDoorPixels:ninthFifthPixels.door,
    referencePlatformPixels:ninthFifthPixels.platforms,
    referencePlatformHeights:{'middle-roof':72,'right-high-block':36},
    referencePlayerOccluders:['middle-block'],
    reference:{
      url:'https://poki.com/zh/g/level-devil',observedAt:'2026-11-26',
      geometry:'screen-measured',timing:'reconstructed',
      originalSolutionVerified:true,localSolutionVerified:true,exactFidelityVerified:false,
      evidence:'Native complete-route-r2 wins with6 trusted directions, no jumps. Door disappears, then source-paused-current-1795820676011.png shows chapter3 map. Local native1795821294768 wins11.55s;30/60/120Hz/reset/three source negatives pass; both native solid-mask states match with0differences.',
      pending:'Exact gravity phase and force, moving-door threshold/speed, initial entry360px columns versus fresh retry288px columns, fractional edge masks, full actor animation and phone. Middle-block occlusion is native-verified.'
    },
    physics:{playerW:12,playerH:29,runSpeed:180,airSpeed:180,jumpSpeed:420,
      gravity:1800,maxFall:450,maxRise:450,acceleration:10800,friction:1080,airFriction:1080},
    physicsCycle:{delay:0.25,resetVelocity:true,steps:[
      {duration:2,values:{gravity:1800}},
      {duration:2,values:{gravity:-180}}
    ]},
    spawn:{x:906,y:187},door:{x:30,y:72,w:36,h:36},
    platforms:ninthFifthPlatforms,
    events:[
      {when:{xLt:102,yLt:216},actions:[
        {type:'doorMove',to:66,speed:360},
        {type:'move',ids:['goal'],axis:'x',to:66,speed:360}]}
    ],
    route:[
      {untilGround:true},{for:1.25},
      {run:'left',dir:'left',untilX:630},
      {run:'left',dir:'left',untilX:330},
      {untilGround:true},{for:0.6},
      {run:'left',dir:'left',untilX:42},
      {untilGround:true},
      {untilY:{to:140,compare:'lte',rising:true}},
      {run:'right',untilX:72},{untilGround:true}
    ]
  });

  // 3-8-final：重建两份录像可见的行进顺序。几何和触发阈值仍为推断。
  make3(8, 1, '旧版连续最终路线', function (lv) {
    delete lv.generated;
    lv.width = 3650;
    lv.scrollX = true;
    lv.spawn = spawn(70, GY);
    lv.door = door(3570, 292, { hidden: true });
    lv.ramps = [{ id: 'approach-slope', x: 350, w: 355, y0: 450, y1: 220 }];
    lv.platforms = [
      floor(0, 362), floor(701, 100, 220),
      floor(800, 460, 465),
      floor(1160, 164, 429), floor(1338, 123, 387), floor(1474, 118, 349),
      floor(1652, 83, 349),
      thin(1735, 349, 103, { id: 'lift' }),
      thin(1820, 135, 595),
      thin(1920, 252, 604),
      floor(1843, 796, 367),
      { x: 1820, y: 250, w: 24, h: 150, kind: 'column' },
      { x: 2510, y: 75, w: 24, h: 230, kind: 'column' },
      floor(2639, 30, 343, { kind: 'ledge' }),
      floor(2669, 30, 319, { kind: 'ledge' }),
      floor(2699, 163, 292),
      floor(2862, 558, 292, { id: 'extended-hall', alive: false, solid: false }),
      { id: 'hall-roof', x: 2892, y: 0, w: 428, h: 213, kind: 'column', alive: false, solid: false },
      floor(3420, 92, 292, { id: 'last-gap', alive: false, solid: false }),
      floor(3512, 138, 292, { id: 'real-exit-floor', alive: false, solid: false }),
      { id: 'end-wall', x: 2862, y: 125, w: 30, h: 190, kind: 'column' }
    ];
    lv.saws = [
      { x: 880, y: 284, r: 19 }, { x: 924, y: 255, r: 20 },
      { x: 957, y: 270, r: 20 }, { x: 995, y: 318, r: 18 },
      { x: 997, y: 380, r: 18 }, { x: 945, y: 416, r: 18 },
      { x: 871, y: 388, r: 18 },
      { x: 2130, y: 362, r: 14 }
    ];
    lv.spikes = [
      spike(1045, 465, 53), spike(1283, 429, 31), spike(1421, 387, 31),
      ceilSpike(2160, 65, 40)
    ];
    lv.sensors = [
      { x: 1772, y: 340, w: 44, h: 14, kind: 'hidden', actions: [
        { type: 'move', ids: ['lift'], axis: 'y', to: 150, speed: 112 }
      ] }
    ];
    lv.fakeDoors = [
      door(2785, 292, { usedAlpha: 1, actions: [
        { type: 'hide', ids: ['end-wall'] },
        { type: 'show', ids: ['extended-hall', 'hall-roof', 'last-gap', 'real-exit-floor'] },
        { type: 'doorShow' }
      ] })
    ];
    lv.events = [
      { when: { x: 3390 }, actions: [{ type: 'hide', ids: ['last-gap'] }] }
    ];
    lv.routeTimeout = 40;
    lv.route = [
      { run: 'right', untilX: 795 }, { for: 0.7 },
      { run: 'right', untilX: 1016 }, { run: 'right', jump: true, for: 0.6 },
      { run: 'right', untilX: 1227 }, { run: 'right', jump: true, for: 0.6 },
      { run: 'right', untilX: 1379 }, { run: 'right', jump: true, for: 0.6 },
      { run: 'right', untilX: 1560 }, { run: 'right', jump: true, for: 0.72 },
      { run: 'right', untilX: 1780 }, { for: 2 },
      { run: 'right', jump: true, for: 0.65 },
      { run: 'right', untilX: 2445 }, { for: 0.65 },
      { run: 'left', untilX: 1880, dir: 'left' }, { for: 0.6 },
      { run: 'right', untilX: 2080 }, { run: 'right', jump: true, for: 0.36 },
      { run: 'right', untilX: 2612 }, { run: 'right', jump: true, for: 0.66 },
      { run: 'right', untilX: 3378 }, { run: 'right', jump: true, for: 0.65 },
      { run: 'right', untilX: 3650 }
    ];
  }, '3-8-final');

  var replacePartTwoBounces = typeof module === 'object' && module.exports ?
    require('./part-two-bounces.js') : root.replacePartTwoBounces;
  replacePartTwoBounces(LEVELS);

  var replacePartTwoStairs = typeof module === 'object' && module.exports ?
    require('./part-two-stairs.js') : root.replacePartTwoStairs;
  replacePartTwoStairs(LEVELS);

  var replacePartTwoInverted = typeof module === 'object' && module.exports ?
    require('./part-two-inverted.js') : root.replacePartTwoInverted;
  replacePartTwoInverted(LEVELS);

  var replacePartTwoCorridors = typeof module === 'object' && module.exports ?
    require('./part-two-corridors.js') : root.replacePartTwoCorridors;
  replacePartTwoCorridors(LEVELS);

  var replacePartTwoJetpacks = typeof module === 'object' && module.exports ?
    require('./part-two-jetpacks.js') : root.replacePartTwoJetpacks;
  replacePartTwoJetpacks(LEVELS);

  var replacePartTwoTeeth = typeof module === 'object' && module.exports ?
    require('./part-two-teeth.js') : root.replacePartTwoTeeth;
  replacePartTwoTeeth(LEVELS);

  var replacePartTwoFinale = typeof module === 'object' && module.exports ?
    require('./part-two-finale.js') : root.replacePartTwoFinale;
  replacePartTwoFinale(LEVELS);

  var replacePartThreeFinale = typeof module === 'object' && module.exports ?
    require('./part-three-finale.js') : root.replacePartThreeFinale;
  replacePartThreeFinale(LEVELS);

  var replacePartThreeTenth = typeof module === 'object' && module.exports ?
    require('./part-three-tenth.js') : root.replacePartThreeTenth;
  replacePartThreeTenth(LEVELS);

  var replacePartThreeEleventh = typeof module === 'object' && module.exports ?
    require('./part-three-eleventh.js') : root.replacePartThreeEleventh;
  replacePartThreeEleventh(LEVELS);

  var replacePartThreeTwelfth = typeof module === 'object' && module.exports ?
    require('./part-three-twelfth.js') : root.replacePartThreeTwelfth;
  replacePartThreeTwelfth(LEVELS);

  var replacePartThreeThirteenth = typeof module === 'object' && module.exports ?
    require('./part-three-thirteenth.js') : root.replacePartThreeThirteenth;
  replacePartThreeThirteenth(LEVELS);

  var replacePartThreeFourteenth = typeof module === 'object' && module.exports ?
    require('./part-three-fourteenth.js') : root.replacePartThreeFourteenth;
  replacePartThreeFourteenth(LEVELS);

  var replacePartThreeFifteenth = typeof module === 'object' && module.exports ?
    require('./part-three-fifteenth.js') : root.replacePartThreeFifteenth;
  replacePartThreeFifteenth(LEVELS);

  var replacePartThreeSixteenth = typeof module === 'object' && module.exports ?
    require('./part-three-sixteenth.js') : root.replacePartThreeSixteenth;
  replacePartThreeSixteenth(LEVELS);

  // HELL ALPHA FIRST FIVE: original deterministic levels, scoped to this repository.
  var hellAlphaFirstFive = [
    {
      "id": "1-1-1",
      "chapter": 1,
      "doorNo": 1,
      "stage": 1,
      "name": "欢迎来到安全乐园",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 880,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "hell-floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pits": [
        {
          "id": "first",
          "x": 290,
          "w": 64,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        },
        {
          "id": "second",
          "x": 515,
          "w": 55,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        }
      ],
      "spikes": [
        {
          "id": "landing-bait",
          "x": 495,
          "y": 344,
          "w": 20,
          "h": 16,
          "hidden": true
        },
        {
          "id": "last",
          "x": 738,
          "y": 344,
          "w": 32,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 245
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "first"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 376
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "second"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 718
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "last"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 475
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "landing-bait"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 224
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 450
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 690
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "双坑欺骗、落脚诱刺、门前伏击；首关加宽起跳容错与落脚区"
    },
    {
      "id": "1-1-2",
      "chapter": 1,
      "doorNo": 1,
      "stage": 2,
      "name": "跳啊，你继续跳",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 895,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "hell-floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pits": [
        {
          "id": "late-pit",
          "x": 592,
          "w": 72,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        }
      ],
      "spikes": [
        {
          "id": "bait",
          "x": 325,
          "y": 344,
          "w": 32,
          "h": 16,
          "hidden": false
        },
        {
          "id": "early-ceiling",
          "x": 270,
          "y": 235,
          "w": 90,
          "h": 46,
          "dir": "down",
          "hidden": true
        },
        {
          "id": "late-spike",
          "x": 763,
          "y": 344,
          "w": 28,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 215,
            "xLt": 280,
            "inputPressed": "jump"
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "early-ceiling"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 405
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "late-pit"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 743
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "late-spike"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 290
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 530
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 730
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "提前起跳触发顶刺；越过中段坑后留出落地恢复空间，最后一刺保持近身触发；扩大首个正确起跳窗口，保留早跳死亡"
    },
    {
      "id": "1-1-3",
      "chapter": 1,
      "doorNo": 1,
      "stage": 3,
      "name": "地板长腿了",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 880,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "hell-floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pits": [
        {
          "id": "sliding",
          "x": 420,
          "w": 90,
          "y": 360,
          "open": true,
          "depthSpeed": 2200
        },
        {
          "id": "landing",
          "x": 560,
          "w": 80,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        }
      ],
      "spikes": [
        {
          "id": "third-spike",
          "x": 755,
          "y": 344,
          "w": 30,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 250
          },
          "actions": [
            {
              "type": "pitMorph",
              "ids": [
                "sliding"
              ],
              "left": 315,
              "right": 405,
              "speed": 520
            }
          ]
        },
        {
          "when": {
            "x": 435
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "landing"
              ]
            },
            {
              "type": "pitMorph",
              "ids": [
                "landing"
              ],
              "left": 522,
              "right": 640,
              "speed": 420
            }
          ]
        },
        {
          "when": {
            "x": 735
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "third-spike"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 283
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 490
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 713
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "可见深坑向左追来，落脚后第二坑向左扩张"
    },
    {
      "id": "1-1-4",
      "chapter": 1,
      "doorNo": 1,
      "stage": 4,
      "name": "谁让你回头的",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 145,
        "y": 331
      },
      "door": {
        "x": 875,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "hell-floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pits": [
        {
          "id": "ambush",
          "x": 370,
          "w": 55,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        },
        {
          "id": "last-gap",
          "x": 710,
          "w": 90,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        }
      ],
      "spikes": [
        {
          "id": "middle",
          "x": 560,
          "y": 344,
          "w": 18,
          "h": 16,
          "hidden": false
        }
      ],
      "saws": [
        {
          "id": "pursuer",
          "x": 65,
          "y": 335,
          "r": 24,
          "alive": false,
          "round": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 190
          },
          "actions": [
            {
              "type": "show",
              "ids": [
                "pursuer"
              ]
            },
            {
              "type": "move",
              "ids": [
                "pursuer"
              ],
              "to": 950,
              "speed": 335
            }
          ]
        },
        {
          "when": {
            "x": 310
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "ambush"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 460
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "middle"
              ],
              "to": 545,
              "speed": 130
            }
          ]
        },
        {
          "when": {
            "x": 590
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "last-gap"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 285
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 480
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 685
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "身后齿轮追击，中间窄刺移动，末段开坑；保持追击节奏而非像素级起跳；调整坑宽和尖刺移动节奏，降低低频输入误差累积"
    },
    {
      "id": "1-1-5",
      "chapter": 1,
      "doorNo": 1,
      "stage": 5,
      "name": "恭喜通关，才怪",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 140,
        "y": 331
      },
      "door": {
        "x": 850,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "hell-floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pits": [
        {
          "id": "outbound",
          "x": 410,
          "w": 92,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        },
        {
          "id": "return",
          "x": 665,
          "w": 80,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        }
      ],
      "spikes": [
        {
          "id": "out-spike",
          "x": 620,
          "y": 344,
          "w": 26,
          "h": 16,
          "hidden": true
        },
        {
          "id": "return-spike",
          "x": 285,
          "y": 344,
          "w": 26,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 355
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "outbound"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 600
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "out-spike"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 815
          },
          "actions": [
            {
              "type": "doorLock"
            },
            {
              "type": "doorMove",
              "to": 85,
              "speed": 1200
            },
            {
              "type": "toast",
              "text": "恭喜！……骗你的。",
              "duration": 0.9
            },
            {
              "type": "pitOpen",
              "ids": [
                "return"
              ]
            },
            {
              "type": "spikeDown",
              "ids": [
                "out-spike"
              ]
            }
          ]
        },
        {
          "when": {
            "afterEvent": 2,
            "elapsed": 0.8
          },
          "actions": [
            {
              "type": "pitMorph",
              "ids": [
                "outbound"
              ],
              "bottom": 360
            }
          ]
        },
        {
          "when": {
            "afterEvent": 2,
            "xLt": 331
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "return-spike"
              ]
            }
          ]
        },
        {
          "when": {
            "afterEvent": 4,
            "xLt": 200
          },
          "actions": [
            {
              "type": "doorUnlock"
            },
            {
              "type": "toast",
              "text": "这次是真的。"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 375
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 575
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 825
        },
        {
          "for": 0.08
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 770
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 330
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 0
        }
      ],
      "hellDesign": "保留假出口撤离与回程新陷阱，真门抵达左侧后保持锁定，回程触发伏击并越过最后区域才开启；四个起跳点重新校准。"
    }
  ];
  hellAlphaFirstFive.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  // Original Hell door two: distinct trap families and narrow landing routes.
  var hellAlphaSecondFive = [
    {
      "id": "1-2-1",
      "chapter": 1,
      "doorNo": 2,
      "stage": 1,
      "name": "齿轮不听重力",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "second-five",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 880,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "saws": [
        {
          "id": "rising-gear",
          "x": 310,
          "y": 410,
          "r": 23,
          "alive": false
        },
        {
          "id": "falling-gear",
          "x": 550,
          "y": 112,
          "r": 24
        },
        {
          "id": "side-gear",
          "x": 780,
          "y": 335,
          "r": 21,
          "alive": false
        }
      ],
      "events": [
        {
          "when": {
            "x": 250
          },
          "actions": [
            {
              "type": "show",
              "ids": [
                "rising-gear"
              ]
            },
            {
              "type": "move",
              "ids": [
                "rising-gear"
              ],
              "axis": "y",
              "to": 85,
              "speed": 700
            }
          ]
        },
        {
          "when": {
            "x": 435
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "falling-gear"
              ],
              "axis": "y",
              "to": 335,
              "speed": 700
            }
          ]
        },
        {
          "when": {
            "x": 700
          },
          "actions": [
            {
              "type": "show",
              "ids": [
                "side-gear"
              ]
            },
            {
              "type": "move",
              "ids": [
                "side-gear"
              ],
              "axis": "x",
              "to": 665,
              "speed": 210
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 247
        },
        {
          "for": 0.48
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 465
        },
        {
          "for": 0.4
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 690
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "地下飞出的齿轮、坠落的齿轮、门前横向突袭；跳跃与绕行；实际坠落齿轮右移20，保持原参考路线，增加起跳空间"
    },
    {
      "id": "1-2-2",
      "chapter": 1,
      "doorNo": 2,
      "stage": 2,
      "name": "跳跃只剩一次",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "second-five",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pits": [
        {
          "id": "decoy",
          "x": 325,
          "w": 70,
          "y": 360,
          "open": true,
          "depthSpeed": 2200
        },
        {
          "id": "real",
          "x": 700,
          "w": 100,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        }
      ],
      "spikes": [],
      "events": [
        {
          "when": {
            "x": 260
          },
          "actions": [
            {
              "type": "pitMorph",
              "ids": [
                "decoy"
              ],
              "bottom": 360
            },
            {
              "type": "toast",
              "text": "省着点跳！"
            }
          ]
        },
        {
          "when": {
            "x": 650
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "real"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 665
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "可见假坑在靠近时填平，末段地面打开真坑；仅一次实际起跳资源，提前浪费后第二跳失败，资源显示始终可见。",
      "jumpBudget": 1
    },
    {
      "id": "1-2-3",
      "chapter": 1,
      "doorNo": 2,
      "stage": 3,
      "name": "针尖上的舞蹈",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "second-five",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 210,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "needle-1",
          "x": 275,
          "y": 360,
          "w": 180,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "needle-2",
          "x": 555,
          "y": 360,
          "w": 185,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "exit",
          "x": 842,
          "y": 360,
          "w": 118,
          "h": 180,
          "kind": "floor"
        }
      ],
      "spikes": [
        {
          "id": "start-edge",
          "x": 198,
          "y": 344,
          "w": 16,
          "h": 16,
          "hidden": false
        },
        {
          "id": "exit-edge",
          "x": 844,
          "y": 344,
          "w": 16,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 824
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "exit-edge"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 140
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 415
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 715
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "三段宽落脚台路线替代四次紧凑跳跃；保留可见起点刺、深坑与近身出口刺"
    },
    {
      "id": "1-2-4",
      "chapter": 1,
      "doorNo": 2,
      "stage": 4,
      "name": "越安全越危险",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "second-five",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 880,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "spikes": [
        {
          "id": "fake-teeth",
          "x": 230,
          "y": 344,
          "w": 68,
          "h": 16,
          "hidden": false,
          "lethal": false
        },
        {
          "id": "real-teeth",
          "x": 650,
          "y": 344,
          "w": 32,
          "h": 16,
          "hidden": true
        },
        {
          "id": "ceiling",
          "x": 180,
          "y": 235,
          "w": 155,
          "h": 46,
          "hidden": false,
          "dir": "down"
        }
      ],
      "pickups": [
        {
          "id": "bait-seed",
          "x": 420,
          "y": 332,
          "w": 20,
          "h": 20,
          "kind": "dot",
          "drawRadius": 10,
          "trap": true
        }
      ],
      "pits": [
        {
          "id": "greed-gap",
          "x": 682,
          "w": 45,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        }
      ],
      "events": [
        {
          "when": {
            "x": 630
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "real-teeth"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 640
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "greed-gap"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 365
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 620
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "可见地刺无害，但上方真顶刺惩罚试图跳过它的习惯；安全地刺只能走过，随后避开毒钟种与近身真刺；保留观察与反直觉选择。"
    },
    {
      "id": "1-2-5",
      "chapter": 1,
      "doorNo": 2,
      "stage": 5,
      "name": "尖刺听齿轮的",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "second-five",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 930,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "saws": [
        {
          "id": "switch-gear",
          "x": 365,
          "y": 338,
          "r": 19
        }
      ],
      "spikes": [
        {
          "id": "bank",
          "x": 530,
          "y": 326,
          "w": 210,
          "h": 34,
          "hidden": false
        },
        {
          "id": "last",
          "x": 825,
          "y": 344,
          "w": 25,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "overEntity": "switch-gear"
          },
          "actions": [
            {
              "type": "spikeDown",
              "ids": [
                "bank"
              ]
            },
            {
              "type": "toast",
              "text": "齿轮是开关！"
            },
            {
              "type": "doorUnlock"
            }
          ]
        },
        {
          "when": {
            "x": 805
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "last"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 290
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 775
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "跨越可见齿轮触发远处宽刺阵收回与门解锁；最后近身地刺作为反转，替代独立陷阱堆叠。"
    }
  ];
  hellAlphaSecondFive.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  // Original Hell doors three and four: living architecture and deceitful clock seeds.
  var hellAlphaThirdFourthDoors = [
    {
      "id": "1-3-1",
      "chapter": 1,
      "doorNo": 3,
      "stage": 1,
      "name": "台阶交换了",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "third-fourth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 270,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "step-a",
          "x": 320,
          "y": 305,
          "w": 160,
          "h": 55,
          "kind": "ledge"
        },
        {
          "id": "step-b",
          "x": 560,
          "y": 130,
          "w": 180,
          "h": 45,
          "kind": "ledge"
        },
        {
          "id": "end",
          "x": 780,
          "y": 360,
          "w": 180,
          "h": 180,
          "kind": "floor"
        }
      ],
      "spikes": [],
      "events": [
        {
          "when": {
            "groundId": "step-a"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "step-a"
              ],
              "axis": "y",
              "to": 360,
              "speed": 240
            },
            {
              "type": "move",
              "ids": [
                "step-b"
              ],
              "axis": "y",
              "to": 305,
              "speed": 500
            },
            {
              "type": "toast",
              "text": "台阶交换！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "groundId": "step-b"
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 225
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "untilEntity": {
            "id": "step-b",
            "axis": "y",
            "compare": "gte",
            "to": 304
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 438
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 685
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "落在第一台触发两台高度重新分配，原本过高的第二台降到可达位置；落到第二台开门。可等待或连续通过，不强制脚本时机。"
    },
    {
      "id": "1-3-2",
      "chapter": 1,
      "doorNo": 3,
      "stage": 2,
      "name": "离开才有路",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "third-fourth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 230,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "crumb-1",
          "x": 315,
          "y": 360,
          "w": 165,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "crumb-2",
          "x": 580,
          "y": 360,
          "w": 150,
          "h": 22,
          "kind": "ledge",
          "alive": false,
          "solid": false
        },
        {
          "id": "finish",
          "x": 815,
          "y": 360,
          "w": 145,
          "h": 180,
          "kind": "floor"
        }
      ],
      "events": [
        {
          "when": {
            "groundId": "crumb-1"
          },
          "actions": [
            {
              "type": "toast",
              "text": "离开才会变路"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "yLt": 310
          },
          "actions": [
            {
              "type": "drop",
              "ids": [
                "crumb-1"
              ]
            },
            {
              "type": "show",
              "ids": [
                "crumb-2"
              ]
            }
          ]
        },
        {
          "when": {
            "groundId": "crumb-2",
            "afterEvent": 1
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 195
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 430
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 690
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "落脚台不会按时间坍塌；踩上之后跃离才使原台落下并显现下一台，落到新台解锁出口，三次宽容跳跃替代四次紧凑跳跃。"
    },
    {
      "id": "1-3-3",
      "chapter": 1,
      "doorNo": 3,
      "stage": 3,
      "name": "钟楼夹心饼干",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "third-fourth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "first-roof",
          "x": 310,
          "y": 180,
          "w": 132,
          "h": 54,
          "kind": "ledge"
        },
        {
          "id": "second-roof",
          "x": 610,
          "y": 180,
          "w": 126,
          "h": 54,
          "kind": "ledge"
        }
      ],
      "spikes": [
        {
          "id": "roof-first",
          "x": 310,
          "y": 234,
          "w": 132,
          "h": 20,
          "hidden": true,
          "dir": "down"
        },
        {
          "id": "roof-second",
          "x": 610,
          "y": 234,
          "w": 126,
          "h": 20,
          "hidden": true,
          "dir": "down"
        },
        {
          "id": "floor-trap",
          "x": 810,
          "y": 344,
          "w": 24,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 250
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "first-roof"
              ],
              "axis": "y",
              "to": 270,
              "speed": 600
            },
            {
              "type": "move",
              "ids": [
                "roof-first"
              ],
              "axis": "y",
              "to": 324,
              "speed": 600
            },
            {
              "type": "spikeUp",
              "ids": [
                "roof-first"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 540
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "second-roof"
              ],
              "axis": "y",
              "to": 270,
              "speed": 650
            },
            {
              "type": "move",
              "ids": [
                "roof-second"
              ],
              "axis": "y",
              "to": 324,
              "speed": 650
            },
            {
              "type": "spikeUp",
              "ids": [
                "roof-second"
              ]
            }
          ]
        },
        {
          "when": {
            "afterEvent": 1,
            "elapsed": 0.4
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "second-roof"
              ],
              "axis": "y",
              "to": 180,
              "speed": 650
            },
            {
              "type": "move",
              "ids": [
                "roof-second"
              ],
              "axis": "y",
              "to": 234,
              "speed": 650
            },
            {
              "type": "spikeDown",
              "ids": [
                "roof-second"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 790
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "floor-trap"
              ]
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "elapsed": 0.42
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "first-roof"
              ],
              "axis": "y",
              "to": 180,
              "speed": 650
            },
            {
              "type": "move",
              "ids": [
                "roof-first"
              ],
              "axis": "y",
              "to": 234,
              "speed": 650
            },
            {
              "type": "spikeDown",
              "ids": [
                "roof-first"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 260
        },
        {
          "for": 0.64
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 540
        },
        {
          "for": 0.65
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 767
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "两段下压顶刺，先等再钻，错误节奏被夹；首段压顶提前14触发，保持原路线，减少误等待"
    },
    {
      "id": "1-3-4",
      "chapter": 1,
      "doorNo": 3,
      "stage": 4,
      "name": "右键冻结时间",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "third-fourth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "saws": [
        {
          "id": "clock-a",
          "x": 365,
          "y": 335,
          "r": 25,
          "motion": {
            "axis": "y",
            "to": 120,
            "speed": 200,
            "pingpong": true,
            "auto": true
          }
        },
        {
          "id": "clock-b",
          "x": 665,
          "y": 120,
          "r": 25,
          "motion": {
            "axis": "y",
            "to": 335,
            "speed": 200,
            "pingpong": true,
            "auto": true
          }
        }
      ],
      "events": [
        {
          "when": {
            "x": 200
          },
          "actions": [
            {
              "type": "toast",
              "text": "按右键，齿轮就停！",
              "duration": 1.8
            }
          ]
        },
        {
          "when": {
            "x": 480
          },
          "actions": [
            {
              "type": "toast",
              "text": "松手换时机！",
              "duration": 1.3
            }
          ]
        },
        {
          "when": {
            "x": 410,
            "xLt": 500,
            "entityAt": {
              "id": "clock-a",
              "axis": "y",
              "compare": "lte",
              "to": 160
            }
          },
          "actions": []
        },
        {
          "when": {
            "afterEvent": 2,
            "x": 710,
            "entityAt": {
              "id": "clock-b",
              "axis": "y",
              "compare": "lte",
              "to": 160
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 255
        },
        {
          "untilEntity": {
            "id": "clock-a",
            "axis": "y",
            "compare": "lte",
            "to": 145
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 540
        },
        {
          "untilEntity": {
            "id": "clock-b",
            "axis": "y",
            "compare": "lte",
            "to": 145
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "仅两个齿轮的位移受右键控制，按住冻结、松开恢复；两齿轮初始相位相反，必须分别选择安全状态穿越，出口验证两段安全穿越。",
      "freezeOnRight": [
        "clock-a",
        "clock-b"
      ],
      "spikes": []
    },
    {
      "id": "1-3-5",
      "chapter": 1,
      "doorNo": 3,
      "stage": 5,
      "name": "钟楼开始生气",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "third-fourth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "gate",
          "x": 535,
          "y": 0,
          "w": 38,
          "h": 360,
          "kind": "ledge"
        }
      ],
      "saws": [
        {
          "id": "chase",
          "x": 70,
          "y": 335,
          "r": 23,
          "alive": false
        }
      ],
      "spikes": [
        {
          "id": "needle",
          "x": 730,
          "y": 344,
          "w": 25,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 170
          },
          "actions": [
            {
              "type": "show",
              "ids": [
                "chase"
              ]
            },
            {
              "type": "move",
              "ids": [
                "chase"
              ],
              "axis": "x",
              "to": 570,
              "speed": 310
            }
          ]
        },
        {
          "when": {
            "x": 420
          },
          "actions": [
            {
              "type": "toast",
              "text": "别急，等它来开门",
              "duration": 1.5
            }
          ]
        },
        {
          "when": {
            "entityAt": {
              "id": "chase",
              "to": 570,
              "compare": "gte"
            }
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "gate"
              ],
              "axis": "y",
              "to": -100,
              "speed": 650
            },
            {
              "type": "hide",
              "ids": [
                "chase"
              ]
            },
            {
              "type": "doorUnlock"
            }
          ]
        },
        {
          "when": {
            "x": 710
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "needle"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 815
          },
          "actions": [
            {
              "type": "doorMove",
              "to": 925,
              "speed": 900
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 430
        },
        {
          "untilEntity": {
            "id": "chase",
            "axis": "x",
            "compare": "gte",
            "to": 380
          }
        },
        {
          "jump": true,
          "untilGround": true
        },
        {
          "untilEntity": {
            "id": "gate",
            "axis": "y",
            "compare": "lte",
            "to": -98
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 675
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "追击齿轮也是开门配重；在墙前停下，原地跳过齿轮，让它撞开闸门后再前进"
    },
    {
      "id": "1-4-1",
      "chapter": 1,
      "doorNo": 4,
      "stage": 1,
      "name": "不要捡便宜",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "third-fourth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pickups": [
        {
          "id": "bait-a",
          "x": 320,
          "y": 331,
          "w": 20,
          "h": 20,
          "drawRadius": 10,
          "kind": "dot",
          "trap": true
        },
        {
          "id": "bait-b",
          "x": 550,
          "y": 331,
          "w": 20,
          "h": 20,
          "drawRadius": 10,
          "kind": "dot",
          "trap": true
        },
        {
          "id": "bait-c",
          "x": 780,
          "y": 331,
          "w": 20,
          "h": 20,
          "drawRadius": 10,
          "kind": "dot",
          "trap": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 290
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "bait-a"
              ],
              "axis": "x",
              "to": 270,
              "speed": 190
            }
          ]
        },
        {
          "when": {
            "x": 490
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "bait-b"
              ],
              "axis": "x",
              "to": 475,
              "speed": 240
            }
          ]
        },
        {
          "when": {
            "x": 730
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "bait-c"
              ],
              "axis": "y",
              "to": 255,
              "speed": 500
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 250
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 470
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 725
        },
        {
          "for": 0.25
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "金色诱饵迎面滑来，最后一个违反重力上升"
    },
    {
      "id": "1-4-2",
      "chapter": 1,
      "doorNo": 4,
      "stage": 2,
      "name": "钥匙的代价",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "third-fourth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 185,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pickups": [
        {
          "id": "real-key",
          "x": 80,
          "y": 332,
          "w": 20,
          "h": 20,
          "drawRadius": 10,
          "kind": "key",
          "trap": false,
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        },
        {
          "id": "fake-key",
          "x": 340,
          "y": 332,
          "w": 20,
          "h": 20,
          "drawRadius": 10,
          "kind": "key",
          "trap": true
        },
        {
          "id": "fake-air",
          "x": 735,
          "y": 260,
          "w": 20,
          "h": 20,
          "drawRadius": 10,
          "kind": "dot",
          "trap": true
        }
      ],
      "spikes": [
        {
          "id": "key-teeth",
          "x": 565,
          "y": 344,
          "w": 30,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "pickupsCollected": true,
            "x": 545
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "key-teeth"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "left",
          "dir": "left",
          "untilX": 80
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 280
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 510
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "出生点背后是真钥匙，门方向有外观相同的假钥匙；先折返取钥匙再避开假货和近身地刺"
    },
    {
      "id": "1-4-3",
      "chapter": 1,
      "doorNo": 4,
      "stage": 3,
      "name": "钥匙要退货",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "third-fourth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pickups": [
        {
          "id": "purchase",
          "x": 365,
          "y": 332,
          "w": 24,
          "h": 24,
          "kind": "key",
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "price"
              ]
            },
            {
              "type": "show",
              "ids": [
                "refund"
              ]
            },
            {
              "type": "toast",
              "text": "钥匙的代价：路没了！"
            }
          ]
        },
        {
          "id": "refund",
          "x": 230,
          "y": 250,
          "w": 35,
          "h": 35,
          "drawRadius": 17,
          "kind": "dot",
          "hidden": true,
          "actions": [
            {
              "type": "pitMorph",
              "ids": [
                "price"
              ],
              "bottom": 360
            },
            {
              "type": "doorUnlock"
            },
            {
              "type": "toast",
              "text": "退货成功！"
            }
          ]
        }
      ],
      "events": [],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 380
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 300
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "第一把钥匙实际打开宽坑并显示身后退款钟种；折返跃取钟种才填平地面与解锁门。道具改变地形而非重复毒道具追击。",
      "pits": [
        {
          "id": "price",
          "x": 600,
          "w": 200,
          "y": 360,
          "open": false,
          "depthSpeed": 2400
        }
      ]
    },
    {
      "id": "1-4-4",
      "chapter": 1,
      "doorNo": 4,
      "stage": 4,
      "name": "馅饼真的会掉",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "third-fourth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pickups": [
        {
          "id": "falling",
          "x": 325,
          "y": 95,
          "w": 28,
          "h": 28,
          "drawRadius": 14,
          "kind": "dot",
          "actions": [
            {
              "type": "spikeDown",
              "ids": [
                "bank"
              ]
            },
            {
              "type": "doorUnlock"
            },
            {
              "type": "toast",
              "text": "这次是真的奖励！"
            }
          ]
        },
        {
          "id": "rising",
          "x": 520,
          "y": 332,
          "w": 24,
          "h": 24,
          "drawRadius": 12,
          "kind": "dot",
          "trap": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 230
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "falling"
              ],
              "axis": "y",
              "to": 332,
              "speed": 400
            },
            {
              "type": "toast",
              "text": "别急，等它落下"
            }
          ]
        },
        {
          "when": {
            "x": 470
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "rising"
              ],
              "axis": "y",
              "to": 252,
              "speed": 450
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 270
        },
        {
          "untilEntity": {
            "id": "falling",
            "axis": "y",
            "compare": "gte",
            "to": 330
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "前三关教过玩家警惕钟种，此关必须等待真奖励落地并取得，毒钟种主动升起形成反向选择；收集真钟种解除宽刺阵并开门。",
      "spikes": [
        {
          "id": "bank",
          "x": 680,
          "y": 326,
          "w": 150,
          "h": 34,
          "hidden": false
        }
      ]
    },
    {
      "id": "1-4-5",
      "chapter": 1,
      "doorNo": 4,
      "stage": 5,
      "name": "钟种不想被收集",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "third-fourth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "vault",
          "x": 710,
          "y": 0,
          "w": 32,
          "h": 360,
          "kind": "ledge"
        }
      ],
      "pickups": [
        {
          "id": "first",
          "x": 250,
          "y": 332,
          "w": 20,
          "h": 20,
          "drawRadius": 10,
          "kind": "dot",
          "trap": false
        },
        {
          "id": "bait",
          "x": 450,
          "y": 332,
          "w": 20,
          "h": 20,
          "drawRadius": 10,
          "kind": "dot",
          "trap": true
        },
        {
          "id": "last",
          "x": 610,
          "y": 149,
          "w": 56,
          "h": 56,
          "drawRadius": 28,
          "kind": "dot",
          "trap": false,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 280
          },
          "actions": [
            {
              "type": "show",
              "ids": [
                "last"
              ]
            },
            {
              "type": "toast",
              "text": "它怕你追它！",
              "duration": 1.3
            }
          ]
        },
        {
          "when": {
            "x": 520,
            "input": "right"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "last"
              ],
              "axis": "x",
              "to": 650,
              "speed": 160
            }
          ]
        },
        {
          "when": {
            "pickupsCollected": true
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "vault"
              ],
              "axis": "y",
              "to": -100,
              "speed": 650
            },
            {
              "type": "doorUnlock"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 1,
            "x": 515,
            "xLt": 665,
            "input": "left",
            "groundId": "floor"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "last"
              ],
              "axis": "x",
              "to": 574,
              "speed": 220
            },
            {
              "type": "move",
              "ids": [
                "last"
              ],
              "axis": "y",
              "to": 242,
              "speed": 220,
              "parallel": true
            },
            {
              "type": "toast",
              "text": "它跟过来了！",
              "duration": 1.2
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 385
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 620
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 590
        },
        {
          "untilEntity": {
            "id": "last",
            "axis": "y",
            "compare": "gte",
            "to": 241
          }
        },
        {
          "jump": true,
          "untilGround": true
        },
        {
          "untilEntity": {
            "id": "vault",
            "axis": "y",
            "compare": "lte",
            "to": -98
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "真钟种、假钟种、受玩家方向影响的最后钟种；追它就逃到高处，反向退让才降下并靠近，跳取后开启闸门。"
    }
  ];
  hellAlphaThirdFourthDoors.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  // Original Hell doors five and six: deceptive input and living platforms.
  var hellAlphaFifthSixthDoors = [
    {
      "id": "1-5-1",
      "chapter": 1,
      "doorNo": 5,
      "stage": 1,
      "name": "左右是个谎言",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "fifth-sixth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pits": [
        {
          "id": "first",
          "x": 380,
          "w": 100,
          "y": 360,
          "open": false,
          "depthSpeed": 2200
        }
      ],
      "spikes": [
        {
          "id": "last",
          "x": 820,
          "y": 344,
          "w": 25,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 205
          },
          "actions": [
            {
              "type": "invert",
              "on": true
            },
            {
              "type": "toast",
              "text": "左右键交换了！",
              "duration": 1.1
            }
          ]
        },
        {
          "when": {
            "x": 325
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "first"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 540,
            "groundId": "floor"
          },
          "actions": [
            {
              "type": "invert",
              "on": false
            },
            {
              "type": "toast",
              "text": "恢复正常"
            }
          ]
        },
        {
          "when": {
            "x": 800
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "last"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 345,
          "observeInvert": true
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true,
          "observeInvert": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 770,
          "observeInvert": true
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true,
          "observeInvert": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999,
          "observeInvert": true
        }
      ],
      "hellDesign": "反向输入教学关，先切换方向再跨一段宽坑，落地抵达恢复区后正常输入；取消第二个重复坑，常驻提示实际输入规则，保留末段伏击。"
    },
    {
      "id": "1-5-2",
      "chapter": 1,
      "doorNo": 5,
      "stage": 2,
      "name": "发条上满了",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "fifth-sixth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 580,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 300,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "power",
          "x": 355,
          "y": 360,
          "w": 190,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "end",
          "x": 800,
          "y": 360,
          "w": 160,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pits": [],
      "spikes": [],
      "events": [
        {
          "when": {
            "groundId": "power"
          },
          "actions": [
            {
              "type": "physics",
              "jumpSpeed": 1450
            },
            {
              "type": "toast",
              "text": "发条上满了！",
              "duration": 1.2
            }
          ]
        },
        {
          "when": {
            "groundId": "end"
          },
          "actions": [
            {
              "type": "physics",
              "jumpSpeed": 750
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 250
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 505
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "先用弱跳跨小坑，踩发条平台获得超强跳跃以跨越宽坑，落地恢复正常；重复起跳套路改为能力反转"
    },
    {
      "id": "1-5-3",
      "chapter": 1,
      "doorNo": 5,
      "stage": 3,
      "name": "松手才是答案",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "fifth-sixth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "shutter",
          "x": 370,
          "y": 0,
          "w": 42,
          "h": 360,
          "kind": "ledge"
        }
      ],
      "spikes": [
        {
          "id": "late",
          "x": 670,
          "y": 344,
          "w": 32,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 265
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "shutter"
              ],
              "axis": "y",
              "to": -12,
              "speed": 600
            },
            {
              "type": "toast",
              "text": "别急，松开按键",
              "duration": 1.1
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "x": 265,
            "xLt": 370,
            "groundId": "floor",
            "idleFor": 0.35
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "shutter"
              ],
              "axis": "y",
              "to": -72,
              "speed": 600
            }
          ]
        },
        {
          "when": {
            "x": 510
          },
          "actions": [
            {
              "type": "invert",
              "on": true
            },
            {
              "type": "toast",
              "text": "反方向",
              "duration": 1.1
            }
          ]
        },
        {
          "when": {
            "x": 745
          },
          "actions": [
            {
              "type": "invert",
              "on": false
            }
          ]
        },
        {
          "when": {
            "x": 650
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "late"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 282,
          "observeInvert": true
        },
        {
          "untilEntity": {
            "id": "shutter",
            "axis": "y",
            "compare": "lte",
            "to": -70
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 620,
          "observeInvert": true
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true,
          "observeInvert": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999,
          "observeInvert": true
        }
      ],
      "hellDesign": "闸门只在地面停稳并松开所有按键后抬升；途中方向反转；停到闸门跟前也可松手开启，显示连续松手进度"
    },
    {
      "id": "1-5-4",
      "chapter": 1,
      "doorNo": 5,
      "stage": 4,
      "name": "请相信说明书",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "fifth-sixth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 420,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "hidden-brick",
          "x": 270,
          "y": 270,
          "w": 82,
          "h": 20,
          "kind": "ledge",
          "concealed": true,
          "revealOnHead": true
        },
        {
          "id": "bridge",
          "x": 500,
          "y": 360,
          "w": 210,
          "h": 22,
          "kind": "ledge",
          "alive": false,
          "solid": false
        },
        {
          "id": "end",
          "x": 710,
          "y": 360,
          "w": 250,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pits": [],
      "spikes": [
        {
          "id": "needle",
          "x": 820,
          "y": 344,
          "w": 25,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 185
          },
          "actions": [
            {
              "type": "toast",
              "text": "头顶什么都没有",
              "duration": 1.3
            }
          ]
        },
        {
          "when": {
            "revealed": "hidden-brick"
          },
          "actions": [
            {
              "type": "show",
              "ids": [
                "bridge"
              ],
              "reveal": true
            },
            {
              "type": "doorUnlock"
            },
            {
              "type": "toast",
              "text": "撞出来的路！",
              "duration": 1.3
            }
          ]
        },
        {
          "when": {
            "x": 800
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "needle"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 300
        },
        {
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 375
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 570
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 780
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "说明书撒谎：主动撞出隐藏砖才显示桥并解锁门，曾经的陷阱成为造路工具；撞砖生成更完整桥面，与对岸连通，保留末段近身伏击"
    },
    {
      "id": "1-5-5",
      "chapter": 1,
      "doorNo": 5,
      "stage": 5,
      "name": "钟楼倒过来了",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "fifth-sixth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 345,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "ceiling",
          "x": 300,
          "y": 65,
          "w": 440,
          "h": 35,
          "kind": "ledge"
        },
        {
          "id": "island",
          "x": 410,
          "y": 360,
          "w": 225,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 675,
          "y": 360,
          "w": 285,
          "h": 180,
          "kind": "floor"
        }
      ],
      "pits": [],
      "spikes": [
        {
          "id": "roof-spike",
          "x": 480,
          "y": 100,
          "w": 100,
          "h": 18,
          "dir": "down",
          "hidden": false
        },
        {
          "id": "last",
          "x": 820,
          "y": 344,
          "w": 25,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "x": 250
          },
          "actions": [
            {
              "type": "gravity",
              "dir": -1
            },
            {
              "type": "toast",
              "text": "地板在上面！",
              "duration": 1.3
            }
          ]
        },
        {
          "when": {
            "afterEvent": 4,
            "groundId": "ceiling",
            "x": 655
          },
          "actions": [
            {
              "type": "gravity",
              "dir": 1
            },
            {
              "type": "doorUnlock"
            },
            {
              "type": "toast",
              "text": "欢迎回到地面",
              "duration": 1.3
            }
          ]
        },
        {
          "when": {
            "x": 800
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "last"
              ]
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "groundId": "ceiling",
            "x": 385,
            "xLt": 475,
            "inputPressed": "jump"
          },
          "actions": [
            {
              "type": "gravity",
              "dir": 1
            },
            {
              "type": "toast",
              "text": "换条路！",
              "duration": 1
            }
          ]
        },
        {
          "when": {
            "afterEvent": 3,
            "groundId": "island",
            "x": 555,
            "inputPressed": "jump"
          },
          "actions": [
            {
              "type": "gravity",
              "dir": -1
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 360
        },
        {
          "untilGroundId": "ceiling"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 430
        },
        {
          "jump": true,
          "run": "right",
          "untilGroundId": "island"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 600
        },
        {
          "jump": true,
          "run": "right",
          "untilX": 665
        },
        {
          "untilGroundId": "ceiling"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 710
        },
        {
          "untilGroundId": "end"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 770
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "倒挂后利用标记区跳跃改变重力，落到孤岛，再跳回天花板，最后恢复正常重力解锁出口。"
    },
    {
      "id": "1-6-1",
      "chapter": 1,
      "doorNo": 6,
      "stage": 1,
      "name": "站稳了就停",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "fifth-sixth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 235,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "moving-a",
          "x": 305,
          "y": 360,
          "w": 150,
          "h": 22,
          "kind": "ledge",
          "motion": {
            "axis": "x",
            "to": 345,
            "speed": 70,
            "pingpong": true,
            "auto": true
          }
        },
        {
          "id": "moving-b",
          "x": 545,
          "y": 360,
          "w": 150,
          "h": 22,
          "kind": "ledge",
          "motion": {
            "axis": "x",
            "to": 570,
            "speed": 60,
            "pingpong": true,
            "auto": true
          }
        },
        {
          "id": "end",
          "x": 780,
          "y": 360,
          "w": 180,
          "h": 180,
          "kind": "floor"
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 200
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 440
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 665
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "移动台在首次踩踏时停止，两个台依次稳定，出口验证落脚；为下一关主动召回教学，不再持续漂移压缩操作窗口。",
      "events": [
        {
          "when": {
            "groundId": "moving-a"
          },
          "actions": [
            {
              "type": "stop",
              "ids": [
                "moving-a"
              ]
            },
            {
              "type": "toast",
              "text": "踩住就停！"
            }
          ]
        },
        {
          "when": {
            "groundId": "moving-b",
            "afterEvent": 0
          },
          "actions": [
            {
              "type": "stop",
              "ids": [
                "moving-b"
              ]
            },
            {
              "type": "doorUnlock"
            }
          ]
        }
      ]
    },
    {
      "id": "1-6-2",
      "chapter": 1,
      "doorNo": 6,
      "stage": 2,
      "name": "跳一下，它就来了",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "fifth-sixth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 240,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "runner",
          "x": 415,
          "y": 360,
          "w": 145,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "end",
          "x": 735,
          "y": 360,
          "w": 225,
          "h": 180,
          "kind": "floor"
        }
      ],
      "events": [
        {
          "when": {
            "x": 180,
            "groundId": "start",
            "inputPressed": "jump"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "runner"
              ],
              "axis": "x",
              "to": 315,
              "speed": 300
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "groundId": "runner"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "runner"
              ],
              "axis": "x",
              "to": 520,
              "speed": 200
            }
          ]
        },
        {
          "when": {
            "afterEvent": 1,
            "entityAt": {
              "id": "runner",
              "to": 518,
              "compare": "gte"
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 205
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "untilEntity": {
            "id": "runner",
            "axis": "x",
            "compare": "gte",
            "to": 518
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 610
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "看似太远的落脚台由起跳召回，踩上后反向运送到对岸；通过一次跳跃召回和一次乘坐教学，替代窄台逃跑与收窄叠加。"
    },
    {
      "id": "1-6-3",
      "chapter": 1,
      "doorNo": 6,
      "stage": 3,
      "name": "搭错电梯",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "fifth-sixth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 271
      },
      "door": {
        "x": 925,
        "y": 184,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 300,
          "w": 235,
          "h": 240,
          "kind": "floor"
        },
        {
          "id": "lift",
          "x": 310,
          "y": 300,
          "w": 120,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "upper",
          "x": 520,
          "y": 420,
          "w": 140,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "end",
          "x": 730,
          "y": 220,
          "w": 230,
          "h": 320,
          "kind": "floor"
        },
        {
          "id": "low-beam",
          "x": 435,
          "y": 0,
          "w": 75,
          "h": 320,
          "kind": "ledge"
        }
      ],
      "events": [
        {
          "when": {
            "groundId": "lift"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "lift"
              ],
              "axis": "y",
              "to": 420,
              "speed": 180
            },
            {
              "type": "toast",
              "text": "电梯下行，请勿跳车",
              "duration": 1.4
            }
          ]
        },
        {
          "when": {
            "groundId": "upper"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "upper"
              ],
              "axis": "y",
              "to": 220,
              "speed": 180
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 190
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "untilEntity": {
            "id": "lift",
            "axis": "y",
            "compare": "gte",
            "to": 418
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 410
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "untilEntity": {
            "id": "upper",
            "axis": "y",
            "compare": "lte",
            "to": 222
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 615
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "先乘下降电梯从低梁下通过，再乘上升电梯；两段提前跳车均有风险"
    },
    {
      "id": "1-6-4",
      "chapter": 1,
      "doorNo": 6,
      "stage": 4,
      "name": "跳跃会换轨",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "fifth-sixth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 925,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 235,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "switch",
          "x": 315,
          "y": 360,
          "w": 160,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "bridge",
          "x": 530,
          "y": 360,
          "w": 200,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "end",
          "x": 805,
          "y": 360,
          "w": 155,
          "h": 180,
          "kind": "floor"
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 195
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "for": 0.08
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 390
        },
        {
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 435
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 680
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "第一跳让桥远离，须在开关台原地跳一次再向前跳，使桥回位；两次独立按键边沿驱动换轨，不是时间坍塌。",
      "events": [
        {
          "when": {
            "groundId": "switch",
            "inputPressed": "jump"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "bridge"
              ],
              "axis": "x",
              "to": 720,
              "speed": 700
            },
            {
              "type": "toast",
              "text": "跳跃会换轨！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "elapsed": 0.2,
            "groundId": "switch",
            "inputPressed": "jump"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "bridge"
              ],
              "axis": "x",
              "to": 530,
              "speed": 850
            }
          ]
        },
        {
          "when": {
            "groundId": "bridge",
            "afterEvent": 1
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ]
    },
    {
      "id": "1-6-5",
      "chapter": 1,
      "doorNo": 6,
      "stage": 5,
      "name": "钟楼大搬家",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "fifth-sixth-doors",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 220,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "first",
          "x": 315,
          "y": 360,
          "w": 145,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "second",
          "x": 810,
          "y": 360,
          "w": 130,
          "h": 22,
          "kind": "ledge"
        },
        {
          "id": "end",
          "x": 850,
          "y": 360,
          "w": 110,
          "h": 180,
          "kind": "floor"
        }
      ],
      "events": [
        {
          "when": {
            "x": 185
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "first"
              ],
              "axis": "x",
              "to": 330,
              "speed": 120
            }
          ]
        },
        {
          "when": {
            "groundId": "first"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "first"
              ],
              "axis": "x",
              "to": 460,
              "speed": 120
            },
            {
              "type": "toast",
              "text": "搭上搬家车！",
              "duration": 1.1
            }
          ]
        },
        {
          "when": {
            "groundId": "second"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "first"
              ],
              "axis": "x",
              "to": 100,
              "speed": 200
            },
            {
              "type": "toast",
              "text": "后路没了！",
              "duration": 1.1
            }
          ]
        },
        {
          "when": {
            "afterEvent": 1,
            "groundId": "first",
            "entityAt": {
              "id": "first",
              "to": 458,
              "compare": "gte"
            },
            "input": "left"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "second"
              ],
              "axis": "x",
              "to": 655,
              "speed": 200
            },
            {
              "type": "toast",
              "text": "倒着开，桥过来！",
              "duration": 1.3
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 195
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "untilEntity": {
            "id": "first",
            "axis": "x",
            "compare": "gte",
            "to": 458
          }
        },
        {
          "run": "left",
          "for": 0.035
        },
        {
          "untilEntity": {
            "id": "second",
            "axis": "x",
            "compare": "lte",
            "to": 657
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 530
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 740
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "hellDesign": "乘摆渡抵达断桥，在平台上反向按键召来第二块平台，空间重组后跨越，落到第二块后撤走旧平台。"
    }
  ];
  hellAlphaFifthSixthDoors.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  var hellAlphaSeventhDoor = [
    {
      "id": "1-7-1",
      "chapter": 1,
      "doorNo": 7,
      "stage": 1,
      "name": "弹簧借你一双翅膀",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "seventh-door",
      "hellDesign": "弹射进入高台，再处理前六门已学过的末段近身伏击",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 174,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 390,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 490,
          "y": 210,
          "w": 470,
          "h": 330,
          "kind": "floor"
        }
      ],
      "pads": [
        {
          "id": "lift",
          "x": 285,
          "y": 360,
          "w": 85,
          "spring": true,
          "barW": 85,
          "power": 1350,
          "flightGravity": 3600,
          "compressionTime": 0.06
        }
      ],
      "spikes": [
        {
          "id": "last",
          "x": 820,
          "y": 194,
          "w": 24,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "bounce": {
              "id": "lift"
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        },
        {
          "when": {
            "x": 800
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "last"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "untilBounce": {
            "id": "lift",
            "count": 1
          }
        },
        {
          "run": "right",
          "untilGroundId": "end"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 770
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-7-2",
      "chapter": 1,
      "doorNo": 7,
      "stage": 2,
      "name": "弹簧也会说谎",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "seventh-door",
      "hellDesign": "跃过将玩家送入顶刺的假弹簧，选择第二块真正的弹簧",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 174,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 550,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 640,
          "y": 210,
          "w": 320,
          "h": 330,
          "kind": "floor"
        }
      ],
      "pads": [
        {
          "id": "bait",
          "x": 225,
          "y": 360,
          "w": 65,
          "spring": true,
          "barW": 65,
          "power": 1350,
          "flightGravity": 3600,
          "compressionTime": 0.06
        },
        {
          "id": "real",
          "x": 450,
          "y": 360,
          "w": 85,
          "spring": true,
          "barW": 85,
          "power": 1350,
          "flightGravity": 3600,
          "compressionTime": 0.06
        }
      ],
      "spikes": [
        {
          "id": "roof",
          "x": 170,
          "y": 135,
          "w": 200,
          "h": 24,
          "dir": "down"
        }
      ],
      "events": [
        {
          "when": {
            "bounce": {
              "id": "real"
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 180
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "untilBounce": {
            "id": "real",
            "count": 1
          }
        },
        {
          "run": "right",
          "untilGroundId": "end"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-7-3",
      "chapter": 1,
      "doorNo": 7,
      "stage": 3,
      "name": "弹回去才有路",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "seventh-door",
      "hellDesign": "弹起后反向进入左侧高台，继续向右会碰到顶刺",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 70,
        "y": 174,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "balcony",
          "x": 30,
          "y": 210,
          "w": 380,
          "h": 20,
          "kind": "ledge"
        }
      ],
      "pads": [
        {
          "id": "reverse",
          "x": 520,
          "y": 360,
          "w": 80,
          "spring": true,
          "barW": 80,
          "power": 1350,
          "flightGravity": 3600,
          "compressionTime": 0.06
        }
      ],
      "spikes": [
        {
          "id": "forward-trap",
          "x": 665,
          "y": 85,
          "w": 155,
          "h": 24,
          "dir": "down",
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "bounce": {
              "id": "reverse"
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            },
            {
              "type": "spikeUp",
              "ids": [
                "forward-trap"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "untilBounce": {
            "id": "reverse",
            "count": 1
          }
        },
        {
          "run": "left",
          "untilGroundId": "balcony"
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 0
        }
      ]
    },
    {
      "id": "1-7-4",
      "chapter": 1,
      "doorNo": 7,
      "stage": 4,
      "name": "空中签收",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "seventh-door",
      "hellDesign": "弹射后空中调整水平速度取钥匙再落地；漏取可从高台左缘返回",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 174,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 385,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 415,
          "y": 210,
          "w": 545,
          "h": 330,
          "kind": "floor"
        }
      ],
      "pads": [
        {
          "id": "lift",
          "x": 285,
          "y": 360,
          "w": 85,
          "spring": true,
          "barW": 85,
          "power": 1350,
          "flightGravity": 3600,
          "compressionTime": 0.06
        }
      ],
      "spikes": [],
      "events": [
        {
          "when": {
            "bounce": {
              "id": "lift"
            }
          },
          "actions": [
            {
              "type": "toast",
              "text": "空中签收！"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "untilBounce": {
            "id": "lift",
            "count": 1
          }
        },
        {
          "holdX": 330,
          "untilY": {
            "to": 104,
            "compare": "lte"
          }
        },
        {
          "run": "right",
          "untilGroundId": "end"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "pickups": [
        {
          "id": "air-key",
          "x": 305,
          "y": 75,
          "w": 65,
          "h": 55,
          "kind": "key",
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ]
    },
    {
      "id": "1-7-5",
      "chapter": 1,
      "doorNo": 7,
      "stage": 5,
      "name": "门也会弹跳",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "seventh-door",
      "hellDesign": "两级接力、空中反向、高台触发出口下落，再回到地面解锁；复用首门折返并扩展垂直路线",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "id": "exit",
        "x": 270,
        "y": 24,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 340,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "middle",
          "x": 450,
          "y": 210,
          "w": 220,
          "h": 20,
          "kind": "ledge"
        },
        {
          "id": "end",
          "x": 230,
          "y": 60,
          "w": 230,
          "h": 20,
          "kind": "ledge"
        }
      ],
      "pads": [
        {
          "id": "first",
          "x": 250,
          "y": 360,
          "w": 80,
          "spring": true,
          "barW": 80,
          "power": 1350,
          "flightGravity": 3600,
          "compressionTime": 0.06
        },
        {
          "id": "second",
          "x": 565,
          "y": 210,
          "w": 85,
          "spring": true,
          "barW": 85,
          "power": 1350,
          "flightGravity": 3600,
          "compressionTime": 0.06
        }
      ],
      "spikes": [],
      "events": [
        {
          "when": {
            "bounce": {
              "id": "first"
            }
          },
          "actions": [
            {
              "type": "toast",
              "text": "接力！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "bounce": {
              "id": "second"
            }
          },
          "actions": [
            {
              "type": "toast",
              "text": "出口在后面！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 1,
            "groundId": "end"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "exit"
              ],
              "axis": "x",
              "to": 85,
              "speed": 800
            },
            {
              "type": "move",
              "ids": [
                "exit"
              ],
              "axis": "y",
              "to": 324,
              "speed": 800,
              "parallel": true
            },
            {
              "type": "toast",
              "text": "门也跳下去了！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 2,
            "groundId": "start",
            "xLt": 225
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "untilBounce": {
            "id": "first",
            "count": 1
          }
        },
        {
          "run": "right",
          "untilBounce": {
            "id": "second",
            "count": 1
          }
        },
        {
          "run": "left",
          "untilGroundId": "end"
        },
        {
          "run": "left",
          "untilGroundId": "start"
        },
        {
          "followDoor": true,
          "untilX": 999
        }
      ]
    }
  ];
  hellAlphaSeventhDoor.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  var hellAlphaEighthDoor = [
    {
      "id": "1-8-1",
      "chapter": 1,
      "doorNo": 8,
      "stage": 1,
      "name": "送到了，不等于到了",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "eighth-door",
      "hellDesign": "传送不是直接通关：真实落点是中间高台，需要跨缺口和处理近身伏击，延续前门空中控制与跳跃。",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 174,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 345,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "landing",
          "x": 480,
          "y": 210,
          "w": 175,
          "h": 330,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 765,
          "y": 210,
          "w": 195,
          "h": 330,
          "kind": "floor"
        }
      ],
      "portals": [
        {
          "id": "entry",
          "x": 260,
          "y": 345,
          "r": 28,
          "to": {
            "x": 510,
            "y": 181
          },
          "topLeft": true,
          "transitTime": 0.25,
          "oneUse": true,
          "hideOnUse": true
        }
      ],
      "spikes": [
        {
          "id": "last",
          "x": 865,
          "y": 194,
          "w": 24,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "portal": {
              "id": "entry",
              "arrived": true
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        },
        {
          "when": {
            "x": 845
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "last"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "untilPortal": {
            "id": "entry",
            "count": 1,
            "arrived": true
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 610
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 815
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-8-2",
      "chapter": 1,
      "doorNo": 8,
      "stage": 2,
      "name": "门里不是路",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "eighth-door",
      "hellDesign": "第一扇旋涡是致死诱饵，需跳过它再进入真正的高台入口，随后避开出口伏击；不把所有传送门都当作奖励。",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 174,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 590,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 700,
          "y": 210,
          "w": 260,
          "h": 330,
          "kind": "floor"
        }
      ],
      "portals": [
        {
          "id": "bait",
          "x": 265,
          "y": 345,
          "r": 28,
          "to": null,
          "topLeft": true,
          "transitTime": 0.25,
          "trap": true
        },
        {
          "id": "real",
          "x": 500,
          "y": 345,
          "r": 28,
          "to": {
            "x": 740,
            "y": 181
          },
          "topLeft": true,
          "transitTime": 0.25,
          "oneUse": true,
          "hideOnUse": true
        }
      ],
      "spikes": [
        {
          "id": "last",
          "x": 860,
          "y": 194,
          "w": 24,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "portal": {
              "id": "real",
              "arrived": true
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        },
        {
          "when": {
            "x": 840
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "last"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 190
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "untilPortal": {
            "id": "real",
            "count": 1,
            "arrived": true
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 810
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-8-3",
      "chapter": 1,
      "doorNo": 8,
      "stage": 3,
      "name": "同一扇门，两种答案",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "eighth-door",
      "hellDesign": "同一入口第一次送回原区域的右侧，第二次才抵达高台。必须折返再次使用；真实使用次数决定目的地。",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 174,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 615,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 770,
          "y": 210,
          "w": 190,
          "h": 330,
          "kind": "floor"
        }
      ],
      "portals": [
        {
          "id": "repeat",
          "x": 350,
          "y": 345,
          "r": 28,
          "to": null,
          "topLeft": true,
          "transitTime": 0.25,
          "arrivals": [
            {
              "to": {
                "x": 500,
                "y": 331
              }
            },
            {
              "to": {
                "x": 800,
                "y": 181
              }
            }
          ]
        }
      ],
      "spikes": [],
      "events": [
        {
          "when": {
            "portal": {
              "id": "repeat",
              "arrived": true
            }
          },
          "actions": [
            {
              "type": "toast",
              "text": "怎么还在这儿？"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "portal": {
              "id": "repeat",
              "count": 2,
              "arrived": true
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "untilPortal": {
            "id": "repeat",
            "count": 1,
            "arrived": true
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 540
        },
        {
          "run": "left",
          "untilPortal": {
            "id": "repeat",
            "count": 2,
            "arrived": true
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-8-4",
      "chapter": 1,
      "doorNo": 8,
      "stage": 4,
      "name": "落点不是出口",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "eighth-door",
      "hellDesign": "第一扇门将玩家送到半空，必须向左落在中间台；落脚触发隐藏回程入口，进入第二扇门才开出口，再跳过末段伏击。",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 174,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 300,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "landing",
          "x": 350,
          "y": 325,
          "w": 220,
          "h": 20,
          "kind": "ledge"
        },
        {
          "id": "end",
          "x": 710,
          "y": 210,
          "w": 250,
          "h": 330,
          "kind": "floor"
        }
      ],
      "portals": [
        {
          "id": "drop",
          "x": 250,
          "y": 345,
          "r": 28,
          "to": {
            "x": 625,
            "y": 60
          },
          "topLeft": true,
          "transitTime": 0.25
        },
        {
          "id": "catch",
          "x": 375,
          "y": 310,
          "r": 28,
          "to": {
            "x": 740,
            "y": 181
          },
          "topLeft": true,
          "transitTime": 0.25,
          "enabled": false,
          "hidden": true
        }
      ],
      "spikes": [
        {
          "id": "last",
          "x": 860,
          "y": 194,
          "w": 24,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "portal": {
              "id": "drop",
              "arrived": true
            },
            "groundId": "landing"
          },
          "actions": [
            {
              "type": "portalConfigure",
              "ids": [
                "catch"
              ],
              "enabled": true,
              "hidden": false
            },
            {
              "type": "toast",
              "text": "回程通道打开！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "portal": {
              "id": "catch",
              "arrived": true
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 1,
            "x": 840
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "last"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "untilPortal": {
            "id": "drop",
            "count": 1,
            "arrived": true
          }
        },
        {
          "run": "left",
          "untilGroundId": "landing"
        },
        {
          "run": "left",
          "untilPortal": {
            "id": "catch",
            "count": 1,
            "arrived": true
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 810
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-8-5",
      "chapter": 1,
      "doorNo": 8,
      "stage": 5,
      "name": "三次传送才算数",
      "theme": "poki-reference",
      "doorRequiresGround": true,
      "retryOnInput": true,
      "hellOriginal": true,
      "hellBatch": "eighth-door",
      "hellDesign": "三次传送组合：第一站高台反向跳过缺口，第二站右侧寻找回程入口，第三站空中向左落脚并跳过最后伏击。可重用入口防止漏落点后软锁。",
      "routeTimeout": 24,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 0,
        "y": 94,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 330,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "middle-left",
          "x": 345,
          "y": 200,
          "w": 130,
          "h": 20,
          "kind": "ledge"
        },
        {
          "id": "middle-right",
          "x": 550,
          "y": 200,
          "w": 140,
          "h": 20,
          "kind": "ledge"
        },
        {
          "id": "right",
          "x": 710,
          "y": 360,
          "w": 250,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "exit-shelf",
          "x": 0,
          "y": 130,
          "w": 280,
          "h": 20,
          "kind": "ledge"
        }
      ],
      "portals": [
        {
          "id": "entry",
          "x": 250,
          "y": 345,
          "r": 28,
          "to": {
            "x": 630,
            "y": 171
          },
          "topLeft": true,
          "transitTime": 0.25
        },
        {
          "id": "second",
          "x": 385,
          "y": 185,
          "r": 28,
          "to": {
            "x": 760,
            "y": 331
          },
          "topLeft": true,
          "transitTime": 0.25
        },
        {
          "id": "return",
          "x": 880,
          "y": 345,
          "r": 28,
          "to": {
            "x": 280,
            "y": 0
          },
          "topLeft": true,
          "transitTime": 0.25
        }
      ],
      "spikes": [
        {
          "id": "high-bait",
          "x": 105,
          "y": 114,
          "w": 24,
          "h": 16,
          "hidden": true
        }
      ],
      "events": [
        {
          "when": {
            "portal": {
              "id": "entry",
              "arrived": true
            }
          },
          "actions": [
            {
              "type": "toast",
              "text": "第二站在身后！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "portal": {
              "id": "second",
              "arrived": true
            }
          },
          "actions": [
            {
              "type": "toast",
              "text": "回程入口在前面"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 1,
            "portal": {
              "id": "return",
              "arrived": true
            }
          },
          "actions": [
            {
              "type": "toast",
              "text": "往左！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 2,
            "groundId": "exit-shelf"
          },
          "actions": [
            {
              "type": "doorUnlock"
            },
            {
              "type": "spikeUp",
              "ids": [
                "high-bait"
              ]
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "untilPortal": {
            "id": "entry",
            "count": 1,
            "arrived": true
          }
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 590
        },
        {
          "run": "left",
          "untilPortal": {
            "id": "second",
            "count": 1,
            "arrived": true
          },
          "jump": true
        },
        {
          "run": "right",
          "untilPortal": {
            "id": "return",
            "count": 1,
            "arrived": true
          }
        },
        {
          "run": "left",
          "untilGroundId": "exit-shelf"
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 165
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 0
        }
      ]
    }
  ];
  hellAlphaEighthDoor.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  var hellAlphaNinthDoor = [
    {
      "id": "1-9-1",
      "chapter": 1,
      "doorNo": 9,
      "stage": 1,
      "name": "你怎么漏下去了？",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "ninth-door",
      "hellDesign": "缩矮穿过低顶后地面突然打开90单位缺口，主动跳过并恢复体型。",
      "routeTimeout": 24,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": false
      },
      "doorRequiresGround": true,
      "retryOnInput": true,
      "shapeAnimation": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "roof",
          "x": 300,
          "y": 0,
          "w": 170,
          "h": 340
        }
      ],
      "events": [
        {
          "when": {
            "x": 160
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 15,
              "duration": 0.25
            },
            {
              "type": "toast",
              "text": "身体变矮了！"
            }
          ]
        },
        {
          "when": {
            "x": 495
          },
          "actions": [
            {
              "type": "pitOpen",
              "ids": [
                "gap"
              ]
            }
          ]
        },
        {
          "when": {
            "x": 740
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 29,
              "duration": 0.25
            }
          ]
        }
      ],
      "spikes": [],
      "pits": [
        {
          "id": "gap",
          "x": 560,
          "y": 360,
          "w": 90,
          "open": false,
          "depthSpeed": 2400
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 520
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-9-2",
      "chapter": 1,
      "doorNo": 9,
      "stage": 2,
      "name": "长高不一定是好事",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "ninth-door",
      "hellDesign": "渐进长高造成顶刺时间压力，穿过后恢复体型并跨坑。",
      "routeTimeout": 24,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": false
      },
      "doorRequiresGround": true,
      "retryOnInput": true,
      "shapeAnimation": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 690,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 790,
          "y": 360,
          "w": 170,
          "h": 180,
          "kind": "floor"
        }
      ],
      "events": [
        {
          "when": {
            "x": 210
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 100,
              "duration": 1.5
            },
            {
              "type": "toast",
              "text": "越来越高！"
            }
          ]
        },
        {
          "when": {
            "x": 595
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 29,
              "duration": 0.22
            }
          ]
        }
      ],
      "spikes": [
        {
          "id": "roof-spike",
          "x": 300,
          "y": 265,
          "w": 240,
          "h": 20,
          "dir": "down",
          "hidden": false
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 650
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-9-3",
      "chapter": 1,
      "doorNo": 9,
      "stage": 3,
      "name": "胖子的优势",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "ninth-door",
      "hellDesign": "先反向变宽，真实120宽跨90缝；低顶阻止正常跳。远端缩窄才能落入下层出口，宽体会被阻挡。",
      "routeTimeout": 24,
      "spawn": {
        "x": 210,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 424,
        "w": 36,
        "h": 36,
        "locked": false
      },
      "doorRequiresGround": true,
      "retryOnInput": true,
      "shapeAnimation": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 390,
          "h": 180
        },
        {
          "id": "upper",
          "x": 480,
          "y": 360,
          "w": 230,
          "h": 30
        },
        {
          "id": "roof",
          "x": 290,
          "y": 0,
          "w": 290,
          "h": 325
        },
        {
          "id": "block",
          "x": 770,
          "y": 200,
          "w": 190,
          "h": 210
        },
        {
          "id": "lower",
          "x": 610,
          "y": 460,
          "w": 350,
          "h": 80,
          "kind": "floor"
        }
      ],
      "events": [
        {
          "when": {
            "xLt": 145
          },
          "actions": [
            {
              "type": "resize",
              "width": 120,
              "height": 29,
              "duration": 0.25
            },
            {
              "type": "toast",
              "text": "变宽才能跨缝！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "x": 645
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 29,
              "duration": 0.25
            },
            {
              "type": "toast",
              "text": "这次要掉下去"
            }
          ]
        }
      ],
      "spikes": [],
      "route": [
        {
          "run": "left",
          "dir": "left",
          "untilX": 120
        },
        {
          "for": 0.3
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-9-4",
      "chapter": 1,
      "doorNo": 9,
      "stage": 4,
      "name": "谁让你变大的？",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "ninth-door",
      "hellDesign": "第一块跳跃触发区长高，第二块才缩矮；提前误跳可回到正确区域重新起跳恢复。",
      "routeTimeout": 24,
      "spawn": {
        "x": 210,
        "y": 331
      },
      "door": {
        "x": 900,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": false
      },
      "doorRequiresGround": true,
      "retryOnInput": true,
      "shapeAnimation": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "roof",
          "x": 500,
          "y": 0,
          "w": 170,
          "h": 340
        }
      ],
      "events": [
        {
          "when": {
            "x": 245,
            "xLt": 295,
            "inputPressed": "jump",
            "groundId": "floor"
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 65,
              "duration": 0.22
            },
            {
              "type": "toast",
              "text": "怎么变高了！"
            }
          ]
        },
        {
          "when": {
            "x": 330,
            "xLt": 420,
            "inputPressed": "jump",
            "groundId": "floor"
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 15,
              "duration": 0.2
            },
            {
              "type": "toast",
              "text": "这次对了"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 1,
            "x": 740
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 29,
              "duration": 0.25
            }
          ]
        }
      ],
      "spikes": [],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 365
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-9-5",
      "chapter": 1,
      "doorNo": 9,
      "stage": 5,
      "name": "身体失控",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "ninth-door",
      "hellDesign": "宽体跨缝、矮体通行、传送后反向渐进长高、跳过上层缺口，随后矮体回到底层，原缺口填平，最终近身伏击。",
      "routeTimeout": 24,
      "spawn": {
        "x": 210,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "doorRequiresGround": true,
      "retryOnInput": true,
      "shapeAnimation": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 390,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 450,
          "y": 360,
          "w": 510,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "bridge",
          "x": 390,
          "y": 360,
          "w": 60,
          "h": 180,
          "kind": "floor",
          "alive": false,
          "solid": false
        },
        {
          "id": "wide-roof",
          "x": 290,
          "y": 270,
          "w": 250,
          "h": 45
        },
        {
          "id": "short-roof",
          "x": 680,
          "y": 310,
          "w": 100,
          "h": 30
        },
        {
          "id": "upper-left",
          "x": 0,
          "y": 200,
          "w": 200,
          "h": 22
        },
        {
          "id": "upper-right",
          "x": 280,
          "y": 200,
          "w": 680,
          "h": 22
        }
      ],
      "events": [
        {
          "when": {
            "xLt": 145
          },
          "actions": [
            {
              "type": "resize",
              "width": 90,
              "height": 29,
              "duration": 0.25
            },
            {
              "type": "toast",
              "text": "先变宽！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "x": 610
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 15,
              "duration": 0.24
            }
          ]
        },
        {
          "when": {
            "afterEvent": 1,
            "portal": {
              "id": "lift",
              "arrived": true
            }
          },
          "actions": [
            {
              "type": "toast",
              "text": "现在往回走！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 2,
            "xLt": 760,
            "yLt": 200
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 100,
              "duration": 1.9
            }
          ]
        },
        {
          "when": {
            "afterEvent": 3,
            "xLt": 345,
            "yLt": 200
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 29,
              "duration": 0.2
            }
          ]
        },
        {
          "when": {
            "afterEvent": 4,
            "groundId": "upper-left"
          },
          "actions": [
            {
              "type": "resize",
              "width": 12,
              "height": 15,
              "duration": 0.2
            },
            {
              "type": "portalConfigure",
              "ids": [
                "lift"
              ],
              "enabled": false,
              "hidden": true
            },
            {
              "type": "portalConfigure",
              "ids": [
                "back"
              ],
              "enabled": true,
              "hidden": false
            },
            {
              "type": "show",
              "ids": [
                "bridge"
              ]
            },
            {
              "type": "toast",
              "text": "变矮了！回到第一层"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 5,
            "portal": {
              "id": "back",
              "arrived": true
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            },
            {
              "type": "toast",
              "text": "这次地板能走了"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 6,
            "x": 850
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "return-spike"
              ]
            }
          ]
        }
      ],
      "spikes": [
        {
          "id": "upper-needles",
          "x": 380,
          "y": 105,
          "w": 290,
          "h": 20,
          "dir": "down",
          "hidden": false
        },
        {
          "id": "missed-shelf",
          "x": 200,
          "y": 230,
          "w": 80,
          "h": 12,
          "hidden": false
        },
        {
          "id": "return-spike",
          "x": 875,
          "y": 344,
          "w": 25,
          "h": 16,
          "hidden": true
        }
      ],
      "portals": [
        {
          "id": "lift",
          "x": 860,
          "y": 345,
          "r": 28,
          "to": {
            "x": 830,
            "y": 185
          },
          "topLeft": true,
          "transitTime": 0.25
        },
        {
          "id": "back",
          "x": 60,
          "y": 185,
          "r": 28,
          "to": {
            "x": 110,
            "y": 345
          },
          "topLeft": true,
          "transitTime": 0.25,
          "enabled": false,
          "hidden": true
        }
      ],
      "route": [
        {
          "run": "left",
          "dir": "left",
          "untilX": 120
        },
        {
          "for": 0.3
        },
        {
          "run": "right",
          "untilPortal": {
            "id": "lift",
            "count": 1,
            "arrived": true
          }
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 330
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "untilPortal": {
            "id": "back",
            "count": 1,
            "arrived": true
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 815
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    }
  ];
  hellAlphaNinthDoor.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  var hellAlphaTenthDoor = [
    {
      "id": "1-10-1",
      "chapter": 1,
      "doorNo": 10,
      "stage": 1,
      "name": "别只看自己",
      "hellDesign": "上下双轨同步移动，第一次跳跃只为影子，第二次为主角。任何一个死亡均失败，必须同时抵达目标。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "tenth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "actors": [
        {
          "x": 100,
          "y": 331
        },
        {
          "x": 100,
          "y": 151
        }
      ],
      "door": {
        "x": 924,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "doorActor": 0,
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "platforms": [
        {
          "id": "low",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "upper",
          "x": 0,
          "y": 180,
          "w": 960,
          "h": 20,
          "kind": "floor"
        }
      ],
      "spikes": [
        {
          "id": "upper-needle",
          "x": 390,
          "y": 164,
          "w": 70,
          "h": 16
        },
        {
          "id": "lower-needle",
          "x": 680,
          "y": 344,
          "w": 60,
          "h": 16
        }
      ],
      "actorGoals": [
        {
          "actor": 0,
          "groundId": "low",
          "minX": 900,
          "maxX": 960
        },
        {
          "actor": 1,
          "groundId": "upper",
          "minX": 900,
          "maxX": 960
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 350
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 640
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-10-2",
      "chapter": 1,
      "doorNo": 10,
      "stage": 2,
      "name": "它跟你唱反调",
      "hellDesign": "影子反向运动；上层先跨刺，随后下层跨刺，影子在左侧实际触发解锁板。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "tenth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "actors": [
        {
          "x": 100,
          "y": 331
        },
        {
          "x": 848,
          "y": 151,
          "inputDirection": -1
        }
      ],
      "door": {
        "x": 924,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "doorActor": 0,
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "platforms": [
        {
          "id": "low",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "upper",
          "x": 0,
          "y": 180,
          "w": 960,
          "h": 20,
          "kind": "floor"
        }
      ],
      "spikes": [
        {
          "id": "upper-needle",
          "x": 500,
          "y": 164,
          "w": 70,
          "h": 16
        },
        {
          "id": "lower-needle",
          "x": 680,
          "y": 344,
          "w": 60,
          "h": 16
        }
      ],
      "actorGoals": [
        {
          "actor": 0,
          "groundId": "low",
          "minX": 900,
          "maxX": 960
        },
        {
          "actor": 1,
          "groundId": "upper",
          "minX": 0,
          "maxX": 80
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 350
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 640
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "sensors": [
        {
          "id": "mirror-plate",
          "x": 55,
          "y": 165,
          "w": 85,
          "h": 16,
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ]
    },
    {
      "id": "1-10-3",
      "chapter": 1,
      "doorNo": 10,
      "stage": 3,
      "name": "别跑那么快",
      "hellDesign": "影子速度只有主角的75%，两次不等距离跳跃需要匹配二者节奏，主角先到终点也必须等待影子。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "tenth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "actors": [
        {
          "x": 100,
          "y": 331
        },
        {
          "x": 100,
          "y": 151,
          "physics": {
            "runSpeed": 300,
            "airSpeed": 300
          }
        }
      ],
      "door": {
        "x": 924,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "doorActor": 0,
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "platforms": [
        {
          "id": "low",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "upper",
          "x": 0,
          "y": 180,
          "w": 960,
          "h": 20,
          "kind": "floor"
        }
      ],
      "spikes": [
        {
          "id": "l",
          "x": 390,
          "y": 344,
          "w": 60,
          "h": 16
        },
        {
          "id": "u",
          "x": 320,
          "y": 164,
          "w": 45,
          "h": 16
        },
        {
          "id": "l2",
          "x": 680,
          "y": 344,
          "w": 60,
          "h": 16
        },
        {
          "id": "u2",
          "x": 540,
          "y": 164,
          "w": 45,
          "h": 16
        }
      ],
      "actorGoals": [
        {
          "actor": 0,
          "groundId": "low",
          "minX": 900,
          "maxX": 960
        },
        {
          "actor": 1,
          "groundId": "upper",
          "minX": 900,
          "maxX": 960
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 350
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 640
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-10-4",
      "chapter": 1,
      "doorNo": 10,
      "stage": 4,
      "name": "等一等自己",
      "hellDesign": "影子延迟0.4秒执行同样输入。先停下来让影子踩桥板并同步动作，再共享跳跃越过双轨尖刺；省略等待会使影子提前撞刺。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "tenth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "actors": [
        {
          "x": 100,
          "y": 331
        },
        {
          "x": 100,
          "y": 151
        }
      ],
      "door": {
        "x": 924,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "doorActor": 0,
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "platforms": [
        {
          "id": "low",
          "x": 0,
          "y": 360,
          "w": 530,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 665,
          "y": 360,
          "w": 295,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "bridge",
          "x": 530,
          "y": 360,
          "w": 135,
          "h": 180,
          "kind": "floor",
          "alive": false,
          "solid": false
        },
        {
          "id": "upper",
          "x": 0,
          "y": 180,
          "w": 960,
          "h": 20,
          "kind": "floor"
        }
      ],
      "spikes": [
        {
          "id": "l",
          "x": 745,
          "y": 344,
          "w": 55,
          "h": 16
        },
        {
          "id": "u",
          "x": 745,
          "y": 164,
          "w": 55,
          "h": 16
        }
      ],
      "actorGoals": [
        {
          "actor": 0,
          "groundId": "end",
          "minX": 900,
          "maxX": 960
        },
        {
          "actor": 1,
          "groundId": "upper",
          "minX": 900,
          "maxX": 960
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 500
        },
        {
          "untilSensor": "echo-plate"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 700
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "echoDelay": 0.4,
      "sensors": [
        {
          "id": "echo-plate",
          "x": 490,
          "y": 165,
          "w": 35,
          "h": 16,
          "actions": [
            {
              "type": "show",
              "ids": [
                "bridge"
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "1-10-5",
      "chapter": 1,
      "doorNo": 10,
      "stage": 5,
      "name": "影子不肯回家",
      "hellDesign": "镜像且延迟0.4秒；上层第一板开桥，第二板解锁左侧出口并升起回程刺。主角必须等待影子、往返跳跃且双角色同时回家。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "tenth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "actors": [
        {
          "x": 100,
          "y": 331
        },
        {
          "x": 848,
          "y": 151,
          "inputDirection": -1
        }
      ],
      "door": {
        "x": 0,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "doorActor": 0,
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "platforms": [
        {
          "id": "low",
          "x": 0,
          "y": 360,
          "w": 530,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 665,
          "y": 360,
          "w": 295,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "bridge",
          "x": 530,
          "y": 360,
          "w": 135,
          "h": 180,
          "kind": "floor",
          "alive": false,
          "solid": false
        },
        {
          "id": "upper",
          "x": 0,
          "y": 180,
          "w": 960,
          "h": 20,
          "kind": "floor"
        }
      ],
      "spikes": [
        {
          "id": "l",
          "x": 745,
          "y": 344,
          "w": 55,
          "h": 16
        },
        {
          "id": "u",
          "x": 165,
          "y": 164,
          "w": 55,
          "h": 16
        },
        {
          "id": "return-needle",
          "x": 310,
          "y": 344,
          "w": 45,
          "h": 16,
          "hidden": true
        }
      ],
      "actorGoals": [
        {
          "actor": 0,
          "groundId": "low",
          "minX": 0,
          "maxX": 40
        },
        {
          "actor": 1,
          "groundId": "upper",
          "minX": 900,
          "maxX": 960
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 500
        },
        {
          "untilSensor": "echo-plate"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 700
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 890
        },
        {
          "untilSensor": "return-plate"
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 840
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 390
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 0
        }
      ],
      "echoDelay": 0.4,
      "sensors": [
        {
          "id": "echo-plate",
          "x": 425,
          "y": 165,
          "w": 40,
          "h": 16,
          "actions": [
            {
              "type": "show",
              "ids": [
                "bridge"
              ]
            }
          ]
        },
        {
          "id": "return-plate",
          "x": 40,
          "y": 165,
          "w": 95,
          "h": 16,
          "actions": [
            {
              "type": "doorUnlock"
            },
            {
              "type": "spikeUp",
              "ids": [
                "return-needle"
              ]
            }
          ]
        }
      ]
    }
  ];
  hellAlphaTenthDoor.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  var hellAlphaEleventhDoor = [
    {
      "id": "1-11-1",
      "chapter": 1,
      "doorNo": 11,
      "stage": 1,
      "name": "墙不是终点",
      "hellDesign": "普通跳跃不能够到高处出口，接触右墙后二次起跳，向左反弹到高台。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "eleventh-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 260,
        "y": 331
      },
      "door": {
        "x": 50,
        "y": 164,
        "w": 36,
        "h": 36
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "hellWallJump": {
        "ids": [
          "wall"
        ],
        "kickY": 1000,
        "kickX": 400,
        "slideSpeed": 120
      },
      "platforms": [
        {
          "id": "floor",
          "x": 200,
          "y": 360,
          "w": 230,
          "h": 180
        },
        {
          "id": "wall",
          "x": 430,
          "y": 80,
          "w": 30,
          "h": 280
        },
        {
          "id": "exit",
          "x": 0,
          "y": 200,
          "w": 300,
          "h": 20
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 350
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilX": 418
        },
        {
          "run": "right",
          "for": 0.04
        },
        {
          "run": "left",
          "jump": true,
          "untilGroundId": "exit"
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 0
        }
      ],
      "events": [],
      "spikes": []
    },
    {
      "id": "1-11-2",
      "chapter": 1,
      "doorNo": 11,
      "stage": 2,
      "name": "这墙不讲信用",
      "hellDesign": "靠近第一面墙时它消失，必须越过原先墙位，利用真正的墙反向弹回高台。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "eleventh-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 260,
        "y": 331
      },
      "door": {
        "x": 50,
        "y": 164,
        "w": 36,
        "h": 36
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "hellWallJump": {
        "ids": [
          "fake",
          "wall"
        ],
        "kickY": 1000,
        "kickX": 400,
        "slideSpeed": 120
      },
      "platforms": [
        {
          "id": "floor",
          "x": 200,
          "y": 360,
          "w": 400,
          "h": 180
        },
        {
          "id": "fake",
          "x": 430,
          "y": 80,
          "w": 30,
          "h": 280
        },
        {
          "id": "wall",
          "x": 600,
          "y": 80,
          "w": 30,
          "h": 280
        },
        {
          "id": "exit",
          "x": 0,
          "y": 200,
          "w": 470,
          "h": 20
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 520
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilX": 588
        },
        {
          "run": "right",
          "for": 0.04
        },
        {
          "run": "left",
          "jump": true,
          "untilGroundId": "exit"
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 0
        }
      ],
      "events": [
        {
          "when": {
            "x": 390
          },
          "actions": [
            {
              "type": "hide",
              "ids": [
                "fake"
              ]
            },
            {
              "type": "toast",
              "text": "这面墙没了！"
            }
          ]
        }
      ],
      "spikes": []
    },
    {
      "id": "1-11-3",
      "chapter": 1,
      "doorNo": 11,
      "stage": 3,
      "name": "别急着离开墙",
      "hellDesign": "靠墙减缓下坠，观察左边顶部尖刺，到下方安全高度才反弹至出口。过早反弹撞刺，持续滑落会坠毁。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "eleventh-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 360,
        "y": 56
      },
      "door": {
        "x": 60,
        "y": 314,
        "w": 36,
        "h": 36
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "hellWallJump": {
        "ids": [
          "wall"
        ],
        "kickY": 1000,
        "kickX": 400,
        "slideSpeed": 120
      },
      "platforms": [
        {
          "id": "start",
          "x": 300,
          "y": 85,
          "w": 100,
          "h": 20
        },
        {
          "id": "wall",
          "x": 430,
          "y": 0,
          "w": 30,
          "h": 470
        },
        {
          "id": "exit",
          "x": 0,
          "y": 350,
          "w": 300,
          "h": 20
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 418
        },
        {
          "run": "right",
          "untilY": {
            "compare": "gte",
            "to": 345
          }
        },
        {
          "run": "left",
          "jump": true,
          "untilGroundId": "exit"
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 0
        }
      ],
      "events": [],
      "spikes": [
        {
          "id": "ceiling-needles",
          "x": 100,
          "y": 150,
          "w": 245,
          "h": 20,
          "dir": "down"
        }
      ]
    },
    {
      "id": "1-11-4",
      "chapter": 1,
      "doorNo": 11,
      "stage": 4,
      "name": "左右都得借力",
      "hellDesign": "狭窄竖井内右墙反弹、左墙再反弹，越过普通跳跃无法到达的高层。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "eleventh-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 325,
        "y": 331
      },
      "door": {
        "x": 850,
        "y": 44,
        "w": 36,
        "h": 36
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "hellWallJump": {
        "ids": [
          "left",
          "right"
        ],
        "kickY": 1000,
        "kickX": 400,
        "slideSpeed": 120,
        "alternate": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 280,
          "y": 360,
          "w": 150,
          "h": 180
        },
        {
          "id": "left",
          "x": 250,
          "y": 80,
          "w": 30,
          "h": 280
        },
        {
          "id": "right",
          "x": 430,
          "y": 80,
          "w": 30,
          "h": 280
        },
        {
          "id": "exit",
          "x": 460,
          "y": 80,
          "w": 500,
          "h": 20
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 350
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilX": 418
        },
        {
          "run": "right",
          "for": 0.04
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilX": 280
        },
        {
          "run": "left",
          "for": 0.04
        },
        {
          "run": "right",
          "jump": true,
          "untilGroundId": "exit"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "events": [],
      "spikes": []
    },
    {
      "id": "1-11-5",
      "chapter": 1,
      "doorNo": 11,
      "stage": 5,
      "name": "爬上去只是开始",
      "hellDesign": "交替墙跳出井后，踩远端压板填平竖井顶部并升起回程尖刺；出口在出发侧，必须返回越过新危险。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "eleventh-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 325,
        "y": 331
      },
      "door": {
        "x": 40,
        "y": 44,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "hellWallJump": {
        "ids": [
          "left",
          "right"
        ],
        "kickY": 1000,
        "kickX": 400,
        "slideSpeed": 120,
        "alternate": true
      },
      "platforms": [
        {
          "id": "floor",
          "x": 280,
          "y": 360,
          "w": 150,
          "h": 180
        },
        {
          "id": "left",
          "x": 250,
          "y": 80,
          "w": 30,
          "h": 280
        },
        {
          "id": "right",
          "x": 430,
          "y": 80,
          "w": 30,
          "h": 280
        },
        {
          "id": "exit",
          "x": 460,
          "y": 80,
          "w": 500,
          "h": 20
        },
        {
          "id": "left-exit",
          "x": 0,
          "y": 80,
          "w": 250,
          "h": 20
        },
        {
          "id": "return-bridge",
          "x": 280,
          "y": 80,
          "w": 150,
          "h": 20,
          "alive": false,
          "solid": false
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 350
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilX": 418
        },
        {
          "run": "right",
          "for": 0.04
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilX": 280
        },
        {
          "run": "left",
          "for": 0.04
        },
        {
          "run": "right",
          "jump": true,
          "untilGroundId": "exit"
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 850
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 735
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 390
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 0
        }
      ],
      "events": [],
      "spikes": [
        {
          "id": "return-spike",
          "x": 650,
          "y": 64,
          "w": 45,
          "h": 16,
          "hidden": true
        },
        {
          "id": "bridge-spike",
          "x": 300,
          "y": 64,
          "w": 40,
          "h": 16,
          "hidden": true
        }
      ],
      "sensors": [
        {
          "id": "return",
          "x": 815,
          "y": 65,
          "w": 45,
          "h": 16,
          "actions": [
            {
              "type": "show",
              "ids": [
                "return-bridge"
              ]
            },
            {
              "type": "doorUnlock"
            },
            {
              "type": "spikeUp",
              "ids": [
                "return-spike",
                "bridge-spike"
              ]
            },
            {
              "type": "toast",
              "text": "真正的出口在左边！"
            }
          ]
        }
      ]
    }
  ];
  hellAlphaEleventhDoor.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  var hellAlphaTwelfthDoor = [
    {
      "id": "1-12-1",
      "chapter": 1,
      "doorNo": 12,
      "stage": 1,
      "name": "第二跳才是真的",
      "hellDesign": "235单位缺口超过单跳；释放跳键再用第二格空中资源。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "twelfth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "fullJump": true,
      "jumpBudget": 2,
      "jumpChargeMax": 3,
      "airJumps": 1,
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 300,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 535,
          "y": 360,
          "w": 425,
          "h": 180,
          "kind": "floor"
        }
      ],
      "events": [],
      "pickups": [],
      "spikes": [],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 265
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 345,
          "jump": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 385
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-12-2",
      "chapter": 1,
      "doorNo": 12,
      "stage": 2,
      "name": "别乱吃补给",
      "hellDesign": "一格初始资源，空中真补给恢复一格，低处假补给致死。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "twelfth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "fullJump": true,
      "jumpBudget": 1,
      "jumpChargeMax": 3,
      "airJumps": 1,
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 300,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 555,
          "y": 360,
          "w": 405,
          "h": 180,
          "kind": "floor"
        }
      ],
      "events": [],
      "pickups": [
        {
          "id": "cell",
          "x": 365,
          "y": 235,
          "w": 55,
          "h": 55,
          "kind": "dot",
          "drawRadius": 27.5,
          "actions": [
            {
              "type": "jumpCharge",
              "delta": 1
            }
          ]
        },
        {
          "id": "bait",
          "x": 340,
          "y": 313,
          "w": 32,
          "h": 32,
          "kind": "dot",
          "drawRadius": 16,
          "actions": [
            {
              "type": "jumpCharge",
              "delta": 0
            }
          ],
          "trap": true
        }
      ],
      "spikes": [],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 265
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 345,
          "jump": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 395
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-12-3",
      "chapter": 1,
      "doorNo": 12,
      "stage": 3,
      "name": "落地也不充能",
      "hellDesign": "第一跳耗尽，普通平台不充能，回头取补给再跳。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "twelfth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "fullJump": true,
      "jumpBudget": 1,
      "jumpChargeMax": 3,
      "airJumps": 0,
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 260,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "middle",
          "x": 350,
          "y": 360,
          "w": 230,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 680,
          "y": 360,
          "w": 280,
          "h": 180,
          "kind": "floor"
        }
      ],
      "events": [
        {
          "when": {
            "groundId": "middle",
            "chargeAtMost": 0
          },
          "actions": [
            {
              "type": "show",
              "ids": [
                "cell"
              ]
            },
            {
              "type": "toast",
              "text": "落地没有恢复跳跃！"
            }
          ]
        }
      ],
      "pickups": [
        {
          "id": "cell",
          "x": 355,
          "y": 330,
          "w": 22,
          "h": 22,
          "kind": "dot",
          "drawRadius": 11,
          "actions": [
            {
              "type": "jumpCharge",
              "delta": 1
            }
          ],
          "hidden": true
        }
      ],
      "spikes": [],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 240
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 355
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 530
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-12-4",
      "chapter": 1,
      "doorNo": 12,
      "stage": 4,
      "name": "把你的跳跃还给我",
      "hellDesign": "第一次跨坑后回程桥出现，原出生处生成两格资源，折返取回再过两个缺口。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "twelfth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 210,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 324,
        "w": 36,
        "h": 36
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "fullJump": true,
      "jumpBudget": 1,
      "jumpChargeMax": 3,
      "airJumps": 0,
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 320,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "middle",
          "x": 420,
          "y": 360,
          "w": 145,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "next",
          "x": 650,
          "y": 360,
          "w": 110,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 850,
          "y": 360,
          "w": 110,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "refund-bridge",
          "x": 320,
          "y": 360,
          "w": 100,
          "h": 180,
          "kind": "floor",
          "alive": false,
          "solid": false
        }
      ],
      "events": [
        {
          "when": {
            "groundId": "middle",
            "chargeAtMost": 0
          },
          "actions": [
            {
              "type": "show",
              "ids": [
                "refund"
              ]
            },
            {
              "type": "show",
              "ids": [
                "refund-bridge"
              ]
            },
            {
              "type": "toast",
              "text": "跳跃掉在出发点了！"
            }
          ]
        }
      ],
      "pickups": [
        {
          "id": "refund",
          "x": 210,
          "y": 325,
          "w": 40,
          "h": 40,
          "kind": "dot",
          "drawRadius": 20,
          "actions": [
            {
              "type": "jumpCharge",
              "delta": 2
            }
          ],
          "hidden": true
        }
      ],
      "spikes": [],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 280
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 210
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 525
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "for": 0.05
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 735
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ]
    },
    {
      "id": "1-12-5",
      "chapter": 1,
      "doorNo": 12,
      "stage": 5,
      "name": "最后一次跳跃",
      "hellDesign": "空中补给换来第二跳与后续跨坑，远端补给填平缺口并打开回程，恰好两格资源应对两处新伏击。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "twelfth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 0,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "fullJump": true,
      "jumpBudget": 1,
      "jumpChargeMax": 3,
      "airJumps": 1,
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 250,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "middle",
          "x": 490,
          "y": 360,
          "w": 190,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "end",
          "x": 780,
          "y": 360,
          "w": 180,
          "h": 180,
          "kind": "floor"
        },
        {
          "id": "bridge",
          "x": 250,
          "y": 360,
          "w": 240,
          "h": 180,
          "kind": "floor",
          "alive": false,
          "solid": false
        },
        {
          "id": "bridge2",
          "x": 680,
          "y": 360,
          "w": 100,
          "h": 180,
          "kind": "floor",
          "alive": false,
          "solid": false
        }
      ],
      "events": [],
      "pickups": [
        {
          "id": "air",
          "x": 310,
          "y": 230,
          "w": 65,
          "h": 65,
          "kind": "dot",
          "drawRadius": 32.5,
          "actions": [
            {
              "type": "jumpCharge",
              "delta": 2
            }
          ]
        },
        {
          "id": "return",
          "x": 865,
          "y": 325,
          "w": 35,
          "h": 35,
          "kind": "dot",
          "drawRadius": 17.5,
          "actions": [
            {
              "type": "jumpCharge",
              "delta": 2
            },
            {
              "type": "show",
              "ids": [
                "bridge",
                "bridge2"
              ]
            },
            {
              "type": "doorUnlock"
            },
            {
              "type": "spikeUp",
              "ids": [
                "a",
                "b"
              ]
            },
            {
              "type": "toast",
              "text": "只剩两次跳跃，回去！"
            }
          ]
        }
      ],
      "spikes": [
        {
          "id": "a",
          "x": 570,
          "y": 344,
          "w": 35,
          "h": 16,
          "hidden": true
        },
        {
          "id": "b",
          "x": 170,
          "y": 344,
          "w": 35,
          "h": 16,
          "hidden": true
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 215
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 295,
          "jump": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 345
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 635
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 880
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 640
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 240
        },
        {
          "run": "left",
          "dir": "left",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 0
        }
      ]
    }
  ];
  hellAlphaTwelfthDoor.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  var hellAlphaThirteenthDoor = [
    {
      "id": "1-13-1",
      "chapter": 1,
      "doorNo": 13,
      "stage": 1,
      "name": "存档点是假的",
      "hellDesign": "假存档实体触碰即死；不触碰真实存档数据。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "thirteenth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": false
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "fullJump": true,
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180
        }
      ],
      "events": [],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 270
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 635
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "spikes": [
        {
          "id": "last",
          "x": 690,
          "y": 344,
          "w": 45,
          "h": 16,
          "hidden": false
        }
      ],
      "sensors": [
        {
          "id": "fake-save",
          "x": 325,
          "y": 330,
          "w": 60,
          "h": 30,
          "actions": [
            {
              "type": "kill"
            }
          ]
        }
      ]
    },
    {
      "id": "1-13-2",
      "chapter": 1,
      "doorNo": 13,
      "stage": 2,
      "name": "请在此处跳跃",
      "hellDesign": "假跳跃提示触发顶刺，地面通过才安全；后方缺口需要起跳。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "thirteenth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": false
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "fullJump": true,
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 620,
          "h": 180
        },
        {
          "id": "end",
          "x": 730,
          "y": 360,
          "w": 230,
          "h": 180
        }
      ],
      "events": [
        {
          "when": {
            "x": 235,
            "xLt": 440,
            "inputPressed": "jump"
          },
          "actions": [
            {
              "type": "spikeUp",
              "ids": [
                "ceiling"
              ]
            },
            {
              "type": "toast",
              "text": "提示是假的！"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 580
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "spikes": [
        {
          "id": "ceiling",
          "x": 230,
          "y": 245,
          "w": 245,
          "h": 55,
          "dir": "down",
          "hidden": true
        }
      ],
      "sensors": []
    },
    {
      "id": "1-13-3",
      "chapter": 1,
      "doorNo": 13,
      "stage": 3,
      "name": "你以为结束了？",
      "hellDesign": "假结算后在提示区原地跳，出现桥并解锁门。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "thirteenth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "fullJump": true,
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 435,
          "h": 180
        },
        {
          "id": "end",
          "x": 600,
          "y": 360,
          "w": 360,
          "h": 180
        },
        {
          "id": "bridge",
          "x": 435,
          "y": 360,
          "w": 165,
          "h": 180,
          "alive": false,
          "solid": false
        }
      ],
      "events": [
        {
          "when": {
            "x": 300
          },
          "actions": [
            {
              "type": "toast",
              "text": "通关成功？"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "x": 310,
            "xLt": 410,
            "inputPressed": "jump",
            "groundId": "start"
          },
          "actions": [
            {
              "type": "show",
              "ids": [
                "bridge"
              ]
            },
            {
              "type": "doorUnlock"
            },
            {
              "type": "toast",
              "text": "还没结束！"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 355
        },
        {
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 640
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "spikes": [
        {
          "id": "last",
          "x": 695,
          "y": 344,
          "w": 45,
          "h": 16,
          "hidden": false
        }
      ],
      "sensors": []
    },
    {
      "id": "1-13-4",
      "chapter": 1,
      "doorNo": 13,
      "stage": 4,
      "name": "请继续向右",
      "hellDesign": "假指令引诱直冲尖刺墙；反向撤销指令。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "thirteenth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 324,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "fullJump": true,
      "platforms": [
        {
          "id": "floor",
          "x": 0,
          "y": 360,
          "w": 960,
          "h": 180
        }
      ],
      "events": [
        {
          "when": {
            "x": 435
          },
          "actions": [
            {
              "type": "toast",
              "text": "请继续向右"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "x": 290,
            "xLt": 425,
            "input": "left"
          },
          "actions": [
            {
              "type": "doorUnlock"
            },
            {
              "type": "spikeDown",
              "ids": [
                "bank"
              ]
            },
            {
              "type": "toast",
              "text": "指令撤销！"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 470
        },
        {
          "run": "left",
          "dir": "left",
          "untilX": 365
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 735
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "spikes": [
        {
          "id": "bank",
          "x": 545,
          "y": 300,
          "w": 160,
          "h": 60,
          "hidden": false
        },
        {
          "id": "last",
          "x": 785,
          "y": 344,
          "w": 45,
          "h": 16,
          "hidden": false
        }
      ],
      "sensors": []
    },
    {
      "id": "1-13-5",
      "chapter": 1,
      "doorNo": 13,
      "stage": 5,
      "name": "结算界面叛变",
      "hellDesign": "跳过假存档，违反禁止跳跃指令，结算板实体化；实际踩上后升至上层。",
      "theme": "poki-reference",
      "hellOriginal": true,
      "hellBatch": "thirteenth-door",
      "routeTimeout": 24,
      "retryOnInput": true,
      "spawn": {
        "x": 100,
        "y": 331
      },
      "door": {
        "x": 920,
        "y": 104,
        "w": 36,
        "h": 36,
        "locked": true
      },
      "doorRequiresGround": true,
      "physics": {
        "playerW": 12,
        "playerH": 29,
        "runSpeed": 400,
        "airSpeed": 400,
        "jumpSpeed": 750,
        "gravity": 3600,
        "maxFall": 1900,
        "acceleration": 10000,
        "friction": 10000,
        "airFriction": 10000
      },
      "fullJump": true,
      "platforms": [
        {
          "id": "start",
          "x": 0,
          "y": 360,
          "w": 700,
          "h": 180
        },
        {
          "id": "upper",
          "x": 780,
          "y": 140,
          "w": 180,
          "h": 20
        },
        {
          "id": "panel",
          "x": 545,
          "y": 305,
          "w": 160,
          "h": 22,
          "alive": false,
          "solid": false
        }
      ],
      "events": [
        {
          "when": {
            "x": 435
          },
          "actions": [
            {
              "type": "toast",
              "text": "结算完成，请勿跳跃"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 0,
            "x": 455,
            "xLt": 520,
            "inputPressed": "jump",
            "groundId": "start"
          },
          "actions": [
            {
              "type": "show",
              "ids": [
                "panel"
              ]
            },
            {
              "type": "toast",
              "text": "结算板居然是平台！"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 1,
            "groundId": "panel"
          },
          "actions": [
            {
              "type": "move",
              "ids": [
                "panel"
              ],
              "axis": "y",
              "to": 140,
              "speed": 90
            },
            {
              "type": "toast",
              "text": "系统正在修复…"
            }
          ]
        },
        {
          "when": {
            "afterEvent": 2,
            "entityAt": {
              "id": "panel",
              "axis": "y",
              "to": 141,
              "compare": "lte"
            }
          },
          "actions": [
            {
              "type": "doorUnlock"
            }
          ]
        }
      ],
      "route": [
        {
          "run": "right",
          "dir": "right",
          "untilX": 265
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 475
        },
        {
          "run": "right",
          "jump": true,
          "untilGroundId": "panel"
        },
        {
          "untilEntity": {
            "id": "panel",
            "axis": "y",
            "to": 141,
            "compare": "lte"
          }
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 660
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "for": 0.05
        },
        {
          "run": "right",
          "dir": "right",
          "jump": true,
          "untilGround": true
        },
        {
          "run": "right",
          "dir": "right",
          "untilX": 999
        }
      ],
      "spikes": [
        {
          "id": "last",
          "x": 910,
          "y": 124,
          "w": 15,
          "h": 16,
          "hidden": false
        }
      ],
      "sensors": [
        {
          "id": "fake-save",
          "x": 310,
          "y": 330,
          "w": 55,
          "h": 30,
          "actions": [
            {
              "type": "kill"
            }
          ]
        }
      ]
    }
  ];
  hellAlphaThirteenthDoor.forEach(function(lv){var index=LEVELS.findIndex(function(old){return old.id===lv.id;});if(index<0)throw new Error('Missing baseline level '+lv.id);LEVELS[index]=lv;});

  // V4.3 Alpha.8 isolated topology prototype (66 only).
  var topologyPrototype = {
  "id": "1-14-1",
  "chapter": 1,
  "doorNo": 14,
  "stage": 1,
  "name": "世界的另一端",
  "hellDesign": "右边界与左侧连通，但左边界是实体边界；从出生侧向右跨接缝，落到隔墙另一侧后抵达出口。",
  "hellOriginal": true,
  "hellBatch": "fourteenth-door-prototype",
  "theme": "poki-reference",
  "retryOnInput": true,
  "doorRequiresGround": true,
  "fullJump": true,
  "routeTimeout": 12,
  "wrap": {
    "x": true,
    "periodic": true,
    "rightOnly": true
  },
  "physics": {
    "playerW": 12,
    "playerH": 29,
    "runSpeed": 400,
    "airSpeed": 400,
    "jumpSpeed": 750,
    "gravity": 3600,
    "maxFall": 1900,
    "acceleration": 10000,
    "friction": 10000,
    "airFriction": 10000
  },
  "spawn": {
    "x": 580,
    "y": 331
  },
  "door": {
    "x": 190,
    "y": 324,
    "w": 36,
    "h": 36
  },
  "platforms": [
    {
      "id": "floor",
      "x": 0,
      "y": 360,
      "w": 960,
      "h": 180
    },
    {
      "id": "partition",
      "x": 455,
      "y": 0,
      "w": 45,
      "h": 360
    }
  ],
  "spikes": [],
  "events": [],
  "route": [
    {
      "run": "right",
      "untilWrap": {
        "axis": "x",
        "count": 1
      }
    },
    {
      "run": "right",
      "untilX": 999
    }
  ]
};
  var topologyIndex = LEVELS.findIndex(function(lv){return lv.id===topologyPrototype.id;});
  if(topologyIndex<0)throw new Error('Missing topology baseline');
  LEVELS[topologyIndex]=topologyPrototype;
  var topologyNext = [
  {
    "id": "1-14-2",
    "chapter": 1,
    "doorNo": 14,
    "stage": 2,
    "name": "下面才是上面",
    "hellDesign": "右侧底部仅有一段空间接缝；从出生台落入指定范围，保留速度从顶部进入高台。普通坠落仍然死亡。",
    "hellOriginal": true,
    "hellBatch": "fourteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 18,
    "wrap": {
      "y": true,
      "periodic": true,
      "bottomRange": [
        720,
        880
      ]
    },
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "spawn": {
      "x": 560,
      "y": 331
    },
    "door": {
      "x": 700,
      "y": 109,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "start",
        "x": 500,
        "y": 360,
        "w": 160,
        "h": 180
      },
      {
        "id": "upper",
        "x": 690,
        "y": 145,
        "w": 260,
        "h": 35
      }
    ],
    "spikes": [],
    "events": [],
    "route": [
      {
        "run": "right",
        "untilX": 800
      },
      {
        "holdX": 800,
        "untilWrap": {
          "axis": "y",
          "count": 1
        }
      },
      {
        "holdX": 800,
        "untilGroundId": "upper"
      },
      {
        "run": "left",
        "untilX": 695,
        "dir": "left"
      }
    ]
  },
  {
    "id": "1-14-3",
    "chapter": 1,
    "doorNo": 14,
    "stage": 3,
    "name": "回头不是回去",
    "hellDesign": "右下边界连接左下区域；左下边界反向连接右上区域，而不是回到右下。隔墙与高度阻止直接到达终点。",
    "hellOriginal": true,
    "hellBatch": "fourteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 18,
    "wrap": {
      "x": true,
      "periodic": true,
      "leftOffsetY": -260,
      "leftRangeY": [
        300,
        400
      ]
    },
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "spawn": {
      "x": 580,
      "y": 331
    },
    "door": {
      "x": 700,
      "y": 114,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "floor",
        "x": 0,
        "y": 360,
        "w": 960,
        "h": 180
      },
      {
        "id": "partition",
        "x": 455,
        "y": 0,
        "w": 45,
        "h": 360
      },
      {
        "id": "upper",
        "x": 640,
        "y": 150,
        "w": 320,
        "h": 35
      }
    ],
    "spikes": [],
    "events": [],
    "route": [
      {
        "run": "right",
        "untilWrap": {
          "axis": "x",
          "count": 1
        }
      },
      {
        "run": "left",
        "untilWrap": {
          "axis": "x",
          "count": 2
        }
      },
      {
        "run": "left",
        "untilX": 695,
        "dir": "left"
      }
    ]
  },
  {
    "chapter": 1,
    "doorNo": 14,
    "hellOriginal": true,
    "hellBatch": "fourteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 24,
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "spikes": [],
    "events": [
      {
        "when": {
          "groundId": "inner"
        },
        "actions": [
          {
            "type": "topologyContext",
            "leftOffsetY": -260
          }
        ]
      }
    ],
    "id": "1-14-4",
    "stage": 4,
    "name": "房间里的房间",
    "hellDesign": "进入左侧内层高台后，左侧接缝的实际邻接由右下切换为右上；不进内层只会回到原处。",
    "wrap": {
      "x": true,
      "periodic": true,
      "contextual": true,
      "leftRangeY": [
        300,
        400
      ]
    },
    "spawn": {
      "x": 580,
      "y": 331
    },
    "door": {
      "x": 700,
      "y": 114,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "floor",
        "x": 0,
        "y": 360,
        "w": 960,
        "h": 180
      },
      {
        "id": "partition",
        "x": 455,
        "y": 0,
        "w": 45,
        "h": 360
      },
      {
        "id": "inner",
        "x": 115,
        "y": 300,
        "w": 150,
        "h": 18
      },
      {
        "id": "upper",
        "x": 640,
        "y": 150,
        "w": 320,
        "h": 35
      }
    ],
    "route": [
      {
        "run": "right",
        "untilWrap": {
          "axis": "x",
          "count": 1
        }
      },
      {
        "run": "right",
        "untilX": 50
      },
      {
        "run": "right",
        "jump": true,
        "untilGroundId": "inner"
      },
      {
        "run": "left",
        "untilWrap": {
          "axis": "x",
          "count": 2
        }
      },
      {
        "run": "left",
        "dir": "left",
        "untilX": 695
      }
    ]
  },
  {
    "chapter": 1,
    "doorNo": 14,
    "hellOriginal": true,
    "hellBatch": "fourteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 24,
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "spikes": [
      {
        "id": "first",
        "x": 100,
        "y": 129,
        "w": 45,
        "h": 16,
        "hidden": false
      },
      {
        "id": "last",
        "x": 790,
        "y": 234,
        "w": 35,
        "h": 16,
        "hidden": false
      }
    ],
    "events": [],
    "id": "1-14-5",
    "stage": 5,
    "name": "地图不再是地图",
    "hellDesign": "右侧横向接缝进入左下层；控制落点从局部底部接缝进入左上层，跨刺后反向越界接至右中层，再跨末段尖刺抵达出口。",
    "wrap": {
      "x": true,
      "y": true,
      "periodic": true,
      "bottomRange": [
        280,
        390
      ],
      "leftOffsetY": 105,
      "leftRangeY": [
        90,
        170
      ]
    },
    "spawn": {
      "x": 580,
      "y": 331
    },
    "door": {
      "x": 655,
      "y": 214,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "right-floor",
        "x": 500,
        "y": 360,
        "w": 460,
        "h": 180
      },
      {
        "id": "left-floor",
        "x": 0,
        "y": 360,
        "w": 190,
        "h": 180
      },
      {
        "id": "partition",
        "x": 455,
        "y": 0,
        "w": 45,
        "h": 360
      },
      {
        "id": "left-upper",
        "x": 0,
        "y": 145,
        "w": 420,
        "h": 35
      },
      {
        "id": "right-upper",
        "x": 640,
        "y": 250,
        "w": 320,
        "h": 35
      }
    ],
    "route": [
      {
        "run": "right",
        "untilWrap": {
          "axis": "x",
          "count": 1
        }
      },
      {
        "run": "right",
        "untilX": 330
      },
      {
        "holdX": 330,
        "untilWrap": {
          "axis": "y",
          "count": 1
        }
      },
      {
        "holdX": 330,
        "untilGroundId": "left-upper"
      },
      {
        "run": "left",
        "dir": "left",
        "untilX": 190
      },
      {
        "run": "left",
        "jump": true,
        "untilGroundId": "left-upper"
      },
      {
        "run": "left",
        "untilWrap": {
          "axis": "x",
          "count": 2
        }
      },
      {
        "run": "left",
        "dir": "left",
        "untilX": 875
      },
      {
        "run": "left",
        "jump": true,
        "untilGroundId": "right-upper"
      },
      {
        "run": "left",
        "dir": "left",
        "untilX": 645
      }
    ]
  }
];
  topologyNext.forEach(function(candidate){var i=LEVELS.findIndex(function(lv){return lv.id===candidate.id;});if(i<0)throw new Error('Missing topology baseline '+candidate.id);LEVELS[i]=candidate;});

  // Alpha.9 pilot — one static phase room only.
  var phasePrototype = {
  "id": "1-15-1",
  "chapter": 1,
  "doorNo": 15,
  "stage": 1,
  "name": "跳一下，墙没了",
  "hellOriginal": true,
  "hellBatch": "fifteenth-door-prototype",
  "hellDesign": "每次真正起跳切换房间的固体相位：A墙挡住前进，切换至B后墙变为空影，桥获得真实碰撞。",
  "theme": "poki-reference",
  "retryOnInput": true,
  "doorRequiresGround": true,
  "fullJump": true,
  "routeTimeout": 12,
  "physics": {
    "playerW": 12,
    "playerH": 29,
    "runSpeed": 400,
    "airSpeed": 400,
    "jumpSpeed": 750,
    "gravity": 3600,
    "maxFall": 1900,
    "acceleration": 10000,
    "friction": 10000,
    "airFriction": 10000
  },
  "jumpPhase": {
    "initial": "A",
    "groups": {
      "phase-wall": "A",
      "phase-bridge": "B"
    }
  },
  "spawn": {
    "x": 100,
    "y": 331
  },
  "door": {
    "x": 820,
    "y": 324,
    "w": 36,
    "h": 36
  },
  "platforms": [
    {
      "id": "start",
      "x": 0,
      "y": 360,
      "w": 355,
      "h": 180
    },
    {
      "id": "phase-wall",
      "x": 325,
      "y": 0,
      "w": 30,
      "h": 360
    },
    {
      "id": "phase-bridge",
      "x": 355,
      "y": 360,
      "w": 270,
      "h": 32
    },
    {
      "id": "exit-floor",
      "x": 625,
      "y": 360,
      "w": 335,
      "h": 180
    }
  ],
  "spikes": [],
  "events": [],
  "route": [
    {
      "run": "right",
      "untilX": 245
    },
    {
      "run": "right",
      "jump": true,
      "untilGroundId": "phase-bridge"
    },
    {
      "run": "right",
      "untilX": 999
    }
  ]
};
  var phaseIndex=LEVELS.findIndex(function(lv){return lv.id===phasePrototype.id;});
  if(phaseIndex<0)throw new Error('Missing phase prototype baseline');
  LEVELS[phaseIndex]=phasePrototype;
  var phaseNext = [
  {
    "chapter": 1,
    "doorNo": 15,
    "hellOriginal": true,
    "hellBatch": "fifteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 18,
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "events": [],
    "id": "1-15-2",
    "stage": 2,
    "name": "落地才是陷阱",
    "hellDesign": "先跳入B桥；桥上再次起跳会使脚下整段桥消失。走到中立岛后才可以切换到A桥。稳定地面允许重新调整相位。",
    "jumpPhase": {
      "initial": "A",
      "groups": {
        "bridge-b": "B",
        "bridge-a": "A"
      }
    },
    "spawn": {
      "x": 80,
      "y": 331
    },
    "door": {
      "x": 875,
      "y": 324,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "start",
        "x": 0,
        "y": 360,
        "w": 230,
        "h": 180
      },
      {
        "id": "bridge-b",
        "x": 230,
        "y": 360,
        "w": 220,
        "h": 32
      },
      {
        "id": "island",
        "x": 450,
        "y": 360,
        "w": 110,
        "h": 180
      },
      {
        "id": "bridge-a",
        "x": 560,
        "y": 360,
        "w": 240,
        "h": 32
      },
      {
        "id": "exit-floor",
        "x": 800,
        "y": 360,
        "w": 160,
        "h": 180
      }
    ],
    "spikes": [],
    "route": [
      {
        "run": "right",
        "untilX": 120
      },
      {
        "run": "right",
        "jump": true,
        "untilGroundId": "bridge-b"
      },
      {
        "run": "right",
        "untilX": 490
      },
      {
        "run": "right",
        "jump": true,
        "untilGroundId": "bridge-a"
      },
      {
        "run": "right",
        "untilX": 999
      }
    ]
  },
  {
    "chapter": 1,
    "doorNo": 15,
    "hellOriginal": true,
    "hellBatch": "fifteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 18,
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "events": [],
    "id": "1-15-3",
    "stage": 3,
    "name": "尖刺也有阵营",
    "hellDesign": "A与B的长刺阵交替生效，两段均长于普通跳跃的水平跨越范围；先让A刺失效，通过后在中立地面起跳恢复A，同时关闭前方B刺。",
    "jumpPhase": {
      "initial": "A",
      "groups": {
        "bank-a": "A",
        "bank-b": "B"
      }
    },
    "spawn": {
      "x": 100,
      "y": 331
    },
    "door": {
      "x": 900,
      "y": 324,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "floor",
        "x": 0,
        "y": 360,
        "w": 960,
        "h": 180
      }
    ],
    "spikes": [
      {
        "id": "bank-a",
        "x": 300,
        "y": 335,
        "w": 190,
        "h": 25
      },
      {
        "id": "bank-b",
        "x": 630,
        "y": 335,
        "w": 190,
        "h": 25
      }
    ],
    "route": [
      {
        "run": "right",
        "untilX": 200
      },
      {
        "run": "right",
        "jump": true,
        "untilX": 365
      },
      {
        "run": "right",
        "untilX": 540
      },
      {
        "run": "right",
        "jump": true,
        "untilX": 705
      },
      {
        "run": "right",
        "untilX": 999
      }
    ]
  },
  {
    "chapter": 1,
    "doorNo": 15,
    "hellOriginal": true,
    "hellBatch": "fifteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 24,
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "events": [],
    "id": "1-15-4",
    "stage": 4,
    "name": "别把自己的路跳没",
    "hellDesign": "两段错层相位平台：B桥上A刺关闭，必须走到中立高台才可跳向A高桥，同时关闭B刺；盲跳会让支撑消失或恢复尖刺。",
    "jumpPhase": {
      "initial": "A",
      "groups": {
        "b-ledge": "B",
        "a-ledge": "A",
        "a-bank": "A",
        "b-bank": "B"
      }
    },
    "spawn": {
      "x": 80,
      "y": 331
    },
    "door": {
      "x": 865,
      "y": 224,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "start",
        "x": 0,
        "y": 360,
        "w": 210,
        "h": 180
      },
      {
        "id": "b-ledge",
        "x": 210,
        "y": 310,
        "w": 215,
        "h": 30
      },
      {
        "id": "neutral",
        "x": 425,
        "y": 310,
        "w": 110,
        "h": 230
      },
      {
        "id": "a-ledge",
        "x": 535,
        "y": 260,
        "w": 230,
        "h": 30
      },
      {
        "id": "exit-floor",
        "x": 765,
        "y": 260,
        "w": 195,
        "h": 280
      }
    ],
    "spikes": [
      {
        "id": "a-bank",
        "x": 275,
        "y": 286,
        "w": 120,
        "h": 24
      },
      {
        "id": "b-bank",
        "x": 590,
        "y": 236,
        "w": 130,
        "h": 24
      }
    ],
    "route": [
      {
        "run": "right",
        "untilX": 145
      },
      {
        "run": "right",
        "jump": true,
        "untilGroundId": "b-ledge"
      },
      {
        "run": "right",
        "untilX": 485
      },
      {
        "run": "right",
        "jump": true,
        "untilGroundId": "a-ledge"
      },
      {
        "run": "right",
        "untilX": 999
      }
    ]
  },
  {
    "chapter": 1,
    "doorNo": 15,
    "hellOriginal": true,
    "hellBatch": "fifteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 24,
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "events": [],
    "id": "1-15-5",
    "stage": 5,
    "name": "世界只剩一半",
    "hellDesign": "B低桥→中立台→A高桥→右侧中立台→向左起跳回到B上层，出口在身后。不同相位同时改变支撑和危险，末段必须反向起跳。",
    "jumpPhase": {
      "initial": "A",
      "groups": {
        "low-b": "B",
        "mid-a": "A",
        "return-b": "B",
        "low-a-spikes": "A",
        "mid-b-spikes": "B",
        "return-a-spikes": "A"
      }
    },
    "spawn": {
      "x": 75,
      "y": 331
    },
    "door": {
      "x": 550,
      "y": 164,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "start",
        "x": 0,
        "y": 360,
        "w": 200,
        "h": 180
      },
      {
        "id": "low-b",
        "x": 200,
        "y": 310,
        "w": 200,
        "h": 30
      },
      {
        "id": "neutral-one",
        "x": 400,
        "y": 310,
        "w": 100,
        "h": 230
      },
      {
        "id": "mid-a",
        "x": 500,
        "y": 260,
        "w": 200,
        "h": 30
      },
      {
        "id": "neutral-two",
        "x": 700,
        "y": 260,
        "w": 260,
        "h": 280
      },
      {
        "id": "return-b",
        "x": 530,
        "y": 200,
        "w": 290,
        "h": 24
      }
    ],
    "spikes": [
      {
        "id": "low-a-spikes",
        "x": 255,
        "y": 286,
        "w": 100,
        "h": 24
      },
      {
        "id": "mid-b-spikes",
        "x": 550,
        "y": 236,
        "w": 115,
        "h": 24
      },
      {
        "id": "return-a-spikes",
        "x": 610,
        "y": 176,
        "w": 100,
        "h": 24
      }
    ],
    "route": [
      {
        "run": "right",
        "untilX": 140
      },
      {
        "run": "right",
        "jump": true,
        "untilGroundId": "low-b"
      },
      {
        "run": "right",
        "untilX": 450
      },
      {
        "run": "right",
        "jump": true,
        "untilGroundId": "mid-a"
      },
      {
        "run": "right",
        "untilX": 850
      },
      {
        "run": "left",
        "jump": true,
        "untilGroundId": "return-b"
      },
      {
        "run": "left",
        "dir": "left",
        "untilX": 545
      }
    ]
  }
];
  phaseNext.forEach(function(candidate){var i=LEVELS.findIndex(function(lv){return lv.id===candidate.id;});if(i<0)throw new Error('Missing phase baseline '+candidate.id);LEVELS[i]=candidate;});

  // Alpha.10: original finale, local time prototype.
  var timePrototype = {
  "id": "1-16-1",
  "chapter": 1,
  "doorNo": 16,
  "stage": 1,
  "name": "昨天的桥",
  "hellOriginal": true,
  "hellBatch": "sixteenth-door-prototype",
  "hellDesign": "站在时间轨上向左走，沉桥倒退到原来的高度；向右步行会让桥再次下沉。跳过时间轨，保持桥的时间状态，再前进通关。",
  "theme": "poki-reference",
  "retryOnInput": true,
  "doorRequiresGround": true,
  "fullJump": true,
  "routeTimeout": 18,
  "physics": {
    "playerW": 12,
    "playerH": 29,
    "runSpeed": 400,
    "airSpeed": 400,
    "jumpSpeed": 750,
    "gravity": 3600,
    "maxFall": 1900,
    "acceleration": 10000,
    "friction": 10000,
    "airFriction": 10000
  },
  "timeRail": {
    "initial": 1,
    "surface": "start",
    "range": [
      50,
      190
    ],
    "distance": 95,
    "tracks": {
      "past-bridge": {
        "y": [
          360,
          520
        ]
      }
    }
  },
  "spawn": {
    "x": 190,
    "y": 331
  },
  "door": {
    "x": 850,
    "y": 324,
    "w": 36,
    "h": 36
  },
  "platforms": [
    {
      "id": "start",
      "x": 0,
      "y": 360,
      "w": 340,
      "h": 180
    },
    {
      "id": "past-bridge",
      "x": 340,
      "y": 520,
      "w": 320,
      "h": 20
    },
    {
      "id": "exit-floor",
      "x": 660,
      "y": 360,
      "w": 300,
      "h": 180
    }
  ],
  "spikes": [],
  "events": [],
  "route": [
    {
      "run": "left",
      "dir": "left",
      "untilX": 75
    },
    {
      "run": "right",
      "jump": true,
      "untilX": 245
    },
    {
      "run": "right",
      "untilX": 999
    }
  ]
};
  var timeIndex=LEVELS.findIndex(function(lv){return lv.id===timePrototype.id;});
  if(timeIndex<0)throw new Error('Missing time prototype baseline');
  LEVELS[timeIndex]=timePrototype;
  var timeNext = [
  {
    "chapter": 1,
    "doorNo": 16,
    "hellOriginal": true,
    "hellBatch": "sixteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 18,
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "events": [],
    "id": "1-16-2",
    "stage": 2,
    "name": "不能回到最初",
    "hellDesign": "两块桥沿相反的时间轨迹升降；完全倒回或完全前进均留下不可跨越的高度差，选择中间刻度并跳离控制轨，再跳上出口台。",
    "timeRail": {
      "initial": 1,
      "surface": "start",
      "range": [
        50,
        200
      ],
      "distance": 125,
      "tracks": {
        "left-bridge": {
          "y": [
            350,
            500
          ]
        },
        "right-bridge": {
          "y": [
            500,
            350
          ]
        }
      }
    },
    "spawn": {
      "x": 200,
      "y": 331
    },
    "door": {
      "x": 885,
      "y": 374,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "start",
        "x": 0,
        "y": 360,
        "w": 320,
        "h": 180
      },
      {
        "id": "left-bridge",
        "x": 320,
        "y": 500,
        "w": 200,
        "h": 25
      },
      {
        "id": "right-bridge",
        "x": 520,
        "y": 350,
        "w": 200,
        "h": 25
      },
      {
        "id": "exit-floor",
        "x": 720,
        "y": 410,
        "w": 240,
        "h": 130
      }
    ],
    "spikes": [],
    "route": [
      {
        "run": "left",
        "dir": "left",
        "untilX": 122
      },
      {
        "run": "right",
        "jump": true,
        "untilX": 300
      },
      {
        "run": "right",
        "untilX": 655
      },
      {
        "run": "right",
        "jump": true,
        "untilX": 810
      },
      {
        "run": "right",
        "untilX": 999
      }
    ]
  },
  {
    "chapter": 1,
    "doorNo": 16,
    "hellOriginal": true,
    "hellBatch": "sixteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 18,
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "events": [],
    "id": "1-16-3",
    "stage": 3,
    "name": "危险也有昨天",
    "hellDesign": "初始时间为零，必须先退回控制轨左侧，再步行向右推进时间使长刺阵下沉。普通末段尖刺不受时间轨影响，仍然需要跳过。",
    "timeRail": {
      "initial": 0,
      "surface": "floor",
      "range": [
        50,
        190
      ],
      "distance": 95,
      "tracks": {
        "time-bank": {
          "y": [
            335,
            435
          ]
        }
      }
    },
    "spawn": {
      "x": 190,
      "y": 331
    },
    "door": {
      "x": 880,
      "y": 324,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "floor",
        "x": 0,
        "y": 360,
        "w": 960,
        "h": 180
      }
    ],
    "spikes": [
      {
        "id": "time-bank",
        "x": 350,
        "y": 335,
        "w": 220,
        "h": 25
      },
      {
        "id": "fixed-spike",
        "x": 710,
        "y": 335,
        "w": 36,
        "h": 25
      }
    ],
    "route": [
      {
        "run": "left",
        "dir": "left",
        "untilX": 75
      },
      {
        "run": "right",
        "untilX": 650
      },
      {
        "run": "right",
        "jump": true,
        "untilX": 815
      },
      {
        "run": "right",
        "untilX": 999
      }
    ]
  },
  {
    "chapter": 1,
    "doorNo": 16,
    "hellOriginal": true,
    "hellBatch": "sixteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 24,
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "events": [],
    "id": "1-16-4",
    "stage": 4,
    "name": "两只钟不同步",
    "hellDesign": "第一条控制轨倒退恢复桥，第二条控制轨向前沉下长刺；两者独立，不应让后段时间变化重置前段桥。",
    "timeRails": [
      {
        "initial": 1,
        "surface": "start",
        "range": [
          50,
          190
        ],
        "distance": 95,
        "tracks": {
          "first-bridge": {
            "y": [
              360,
              520
            ]
          }
        }
      },
      {
        "initial": 0,
        "surface": "far-floor",
        "range": [
          515,
          650
        ],
        "distance": 100,
        "tracks": {
          "second-bank": {
            "y": [
              335,
              435
            ]
          }
        }
      }
    ],
    "spawn": {
      "x": 190,
      "y": 331
    },
    "door": {
      "x": 910,
      "y": 324,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "start",
        "x": 0,
        "y": 360,
        "w": 300,
        "h": 180
      },
      {
        "id": "first-bridge",
        "x": 300,
        "y": 520,
        "w": 200,
        "h": 25
      },
      {
        "id": "far-floor",
        "x": 500,
        "y": 360,
        "w": 460,
        "h": 180
      }
    ],
    "spikes": [
      {
        "id": "second-bank",
        "x": 690,
        "y": 335,
        "w": 200,
        "h": 25
      }
    ],
    "route": [
      {
        "run": "left",
        "dir": "left",
        "untilX": 75
      },
      {
        "run": "right",
        "jump": true,
        "untilX": 245
      },
      {
        "run": "right",
        "untilX": 999
      }
    ]
  },
  {
    "chapter": 1,
    "doorNo": 16,
    "hellOriginal": true,
    "hellBatch": "sixteenth-door-prototype",
    "theme": "poki-reference",
    "retryOnInput": true,
    "doorRequiresGround": true,
    "fullJump": true,
    "routeTimeout": 24,
    "physics": {
      "playerW": 12,
      "playerH": 29,
      "runSpeed": 400,
      "airSpeed": 400,
      "jumpSpeed": 750,
      "gravity": 3600,
      "maxFall": 1900,
      "acceleration": 10000,
      "friction": 10000,
      "airFriction": 10000
    },
    "events": [],
    "id": "1-16-5",
    "stage": 5,
    "name": "时间没有终点",
    "hellDesign": "倒退第一条时间轨恢复桥并关闭局部危险，步行推进第二条时间轨，改变上层平台及后方刺阵；跳上右侧高台再反向起跳回到上层终点。保留原章末承接流程。",
    "timeRails": [
      {
        "initial": 1,
        "surface": "start",
        "range": [
          50,
          190
        ],
        "distance": 95,
        "tracks": {
          "first-bridge": {
            "y": [
              360,
              520
            ]
          },
          "first-bank": {
            "y": [
              390,
              335
            ]
          }
        }
      },
      {
        "initial": 0,
        "surface": "mid",
        "range": [
          515,
          650
        ],
        "distance": 100,
        "tracks": {
          "return-upper": {
            "y": [
              90,
              250
            ]
          },
          "right-bank": {
            "y": [
              285,
              395
            ]
          }
        }
      }
    ],
    "spawn": {
      "x": 190,
      "y": 331
    },
    "door": {
      "x": 550,
      "y": 214,
      "w": 36,
      "h": 36
    },
    "platforms": [
      {
        "id": "start",
        "x": 0,
        "y": 360,
        "w": 290,
        "h": 180
      },
      {
        "id": "first-bridge",
        "x": 290,
        "y": 520,
        "w": 210,
        "h": 25
      },
      {
        "id": "mid",
        "x": 500,
        "y": 360,
        "w": 180,
        "h": 180
      },
      {
        "id": "right-floor",
        "x": 680,
        "y": 310,
        "w": 280,
        "h": 230
      },
      {
        "id": "return-upper",
        "x": 530,
        "y": 90,
        "w": 290,
        "h": 20
      }
    ],
    "spikes": [
      {
        "id": "first-bank",
        "x": 335,
        "y": 335,
        "w": 120,
        "h": 25
      },
      {
        "id": "right-bank",
        "x": 725,
        "y": 285,
        "w": 175,
        "h": 25
      }
    ],
    "route": [
      {
        "run": "left",
        "dir": "left",
        "untilX": 75
      },
      {
        "run": "right",
        "jump": true,
        "untilX": 245
      },
      {
        "run": "right",
        "untilX": 635
      },
      {
        "run": "right",
        "jump": true,
        "untilX": 800
      },
      {
        "run": "right",
        "untilX": 865
      },
      {
        "run": "left",
        "jump": true,
        "untilGroundId": "return-upper"
      },
      {
        "run": "left",
        "dir": "left",
        "untilX": 545
      }
    ]
  }
];
  timeNext.forEach(function(candidate){var i=LEVELS.findIndex(function(lv){return lv.id===candidate.id;});if(i<0)throw new Error('Missing time baseline '+candidate.id);if(candidate.id==='1-16-5'&&LEVELS[i].postFinale)candidate.postFinale=LEVELS[i].postFinale;LEVELS[i]=candidate;});

  // 按章节、门号、小关排序，保证流程与选关顺序一致（数据追加顺序不影响）
  LEVELS.sort(function (a, b) {
    var ca = a.chapter || 1, cb = b.chapter || 1;
    if (ca !== cb) return ca - cb;
    if (a.doorNo !== b.doorNo) return a.doorNo - b.doorNo;
    return a.stage - b.stage;
  });

  // 逆向资料中所有关卡 ready_for_1_to_1=false；数据层显式标注推断
  LEVELS.forEach(function (lv) {
    if (lv.inferred === undefined) lv.inferred = true;
    if (!lv.spec && lv.chapter) lv.spec = lv.id;
  });

  // 给所有实体补上稳定 id（事件按 p1.. / s1.. / b1.. 引用）
  LEVELS.forEach(function (lv) {
    (lv.platforms || []).forEach(function (p, i) { if (!p.id) p.id = 'p' + (i + 1); });
    (lv.spikes || []).forEach(function (s, i) { if (!s.id) s.id = 's' + (i + 1); });
    (lv.blocks || []).forEach(function (b, i) { if (!b.id) b.id = 'b' + (i + 1); });
    (lv.saws || []).forEach(function (s, i) { if (!s.id) s.id = 'x' + (i + 1); });
    (lv.crushers || []).forEach(function (c, i) { if (!c.id) c.id = 'c' + (i + 1); });
    (lv.pickups || []).forEach(function (k, i) { if (!k.id) k.id = 'k' + (i + 1); });
    (lv.pads || []).forEach(function (k, i) { if (!k.id) k.id = 'a' + (i + 1); });
    (lv.portals || []).forEach(function (k, i) { if (!k.id) k.id = 'w' + (i + 1); });
    (lv.sensors || []).forEach(function (k, i) { if (!k.id) k.id = 'e' + (i + 1); });
    (lv.fakeDoors || []).forEach(function (k, i) { if (!k.id) k.id = 'f' + (i + 1); });
  });

  var applyOpenScenery = typeof module === 'object' && module.exports ?
    require('./open-scenery.js') : root.applyOpenScenery;
  applyOpenScenery(LEVELS);

  // BEGIN HELL NEAR-SPIKE TIMING
  // Keep distant floor ambushes hidden until a local approach. Do not change
  // timed sequences, joint triggers, moving spikes, or scripted reversals.
  // This is a data-only pass after stable entity IDs and room composition.
  function retimeIndependentFloorAmbushes(lv) {
    if (lv.hellOriginal || lv.gravity === -1 || lv.gravityAxis === 'x' ||
        lv.jumpControlsSpikes || lv.spikeWave || lv.controlledDoor ||
        (lv.players || []).length > 1) return;
    var events=lv.events||[], spikes=lv.spikes||[], physics=lv.physics||{};
    var speed=Math.max(physics.runSpeed||236, physics.airSpeed||0);
    var playerW=physics.playerW||22;
    // Allow the existing 15/s rise to become lethal before a runner has
    // crossed the hazard. Higher-speed or wider-body rooms need more lead.
    var lead=Math.max(20,Math.ceil(playerW/2+speed*.033));
    var changes=[];
    events.forEach(function(e,index){
      var w=e.when||{},actions=e.actions||[];
      if(Object.keys(w).length!==1||actions.length!==1)return;
      var axis=typeof w.x==='number'?'x':typeof w.xLt==='number'?'xLt':null;
      var act=actions[0];
      if(!axis||act.type!=='spikeUp'||act.delay||!Array.isArray(act.ids)||act.ids.length!==1)return;
      var spike=spikes.find(function(s){return s.id===act.ids[0];});
      if(!spike||!spike.hidden||(spike.dir&&spike.dir!=='up')||spike.motion||spike.blink||
         spike.enabled===false||spike.lethal===false||spike.visible===false)return;
      // Only standalone ground traps: no trigger dependents or other commands
      // referring to this entity (including switches, pickups, pads and portals).
      if(events.some(function(other,j){return j!==index&&other.when&&other.when.afterEvent===index;}))return;
      var idToken=JSON.stringify(spike.id);
      var others=events.filter(function(_,j){return j!==index;}).concat(lv.sensors||[],lv.pickups||[],lv.pads||[],lv.portals||[],lv.autoActions||[]);
      if(JSON.stringify(others).indexOf(idToken)!==-1)return;
      var base=spike.y+(spike.h||26);
      if(!(lv.platforms||[]).some(function(p){
        return !p.motion&&!p.concealed&&p.kind!=='invisible'&&Math.abs(p.y-base)<=2&&
          p.x<=spike.x+1&&p.x+p.w>=spike.x+spike.w-1;
      }))return;
      var old=w[axis], next=axis==='x'?spike.x-lead:spike.x+spike.w+lead;
      var spawn=lv.spawn&&lv.spawn.x;
      if(!Number.isFinite(spawn)|| (axis==='x'?spawn+playerW/2>=old:spawn+playerW/2<=old))return;
      // Do not change the meaning of a trigger on the opposite side, or
      // move a trigger earlier. Near-distance rules remain deterministic.
      if(axis==='x'?next-old<5:old-next<5)return;
      w[axis]=next;
      changes.push({id:spike.id,event:index,axis:axis,old:old,next:next,lead:lead});
    });
    if(changes.length)lv.hellAmbushTiming=changes;
  }
  LEVELS.forEach(retimeIndependentFloorAmbushes);
  // END HELL NEAR-SPIKE TIMING

  if (typeof module === 'object' && module.exports) {
    module.exports = LEVELS;
  } else {
    root.LEVELS = LEVELS;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

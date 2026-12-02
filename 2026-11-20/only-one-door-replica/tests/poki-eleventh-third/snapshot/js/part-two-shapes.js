/* Actual purple-map second door; source timing and physics remain reconstructed. */
(function (root) {
  'use strict';
  function appendPartTwoShapes(levels) {
    levels.push({
      id: '2-2-1', chapter: 2, doorNo: 2, stage: 1,
      name: '推方柱下截填坑后跨剩余窄缝',
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      doorRequiresGround: true, fullJump: true, routeTimeout: 15,
      referenceSpikeSteps: true,
      referenceColors: { background: '#99d8bb', solid: '#579675' },
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        originalSolutionRecordingComplete: false, exactMotionVerified: false
      },
      reconstructionPending: 'Source route is recorded in three successive segments. Side contact pushes the lower slab; mounting it stops the push and can leave the spike pit unfilled. Block friction, gravity, reverse pushing and collision windows remain reconstructed.',
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      spawn: { x: 78, y: 222 }, door: { x: 858, y: 216, w: 36, h: 36 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 30, h: 540 },
        { id: 'right-wall', x: 930, y: 0, w: 30, h: 540 },
        { id: 'ceiling', x: 30, y: 0, w: 900, h: 72 },
        { id: 'left-floor', x: 30, y: 252, w: 288, h: 288 },
        { id: 'first-pit-floor', x: 318, y: 288, w: 108, h: 252 },
        { id: 'middle-floor', x: 426, y: 252, w: 216, h: 288 },
        { id: 'second-pit-floor', x: 642, y: 288, w: 108, h: 252 },
        { id: 'right-floor', x: 750, y: 252, w: 180, h: 288 }
      ].concat([138,534].flatMap(function(x,i) {
        return [
          { id: 'column-cap-'+i, x: x, y: 180, w: 72, h: 36 },
          { id: 'column-slab-'+i, x: x, y: 216, w: 72, h: 36,
            pushable: true, pushFriction: 5000 }
        ];
      })),
      spikes: [
        { id: 'first-pit-spikes', x: 318, y: 276, w: 108, h: 12 },
        { id: 'second-pit-spikes', x: 642, y: 276, w: 108, h: 12 }
      ],
      route: [
        { run: 'right', untilX: 306 },
        { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 630 },
        { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 999 }
      ]
    });
    levels.push({
      id: '2-2-2', chapter: 2, doorNo: 2, stage: 2,
      name: '避开方块回挤再推到断梁上起跳',
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      doorRequiresGround: true, fullJump: true, routeTimeout: 20,
      referenceColors: { background: '#99d8bb', solid: '#579675' },
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        originalSolutionRecordingComplete: true, exactMotionVerified: false
      },
      reconstructionPending: 'Continuous source inputs reach the next room and three HUD marks. The pillar rises, joins the leftward block return, then retracts; a temporary hole opens at 282. The block must be pushed again and mounted before falling at the beam edge. Return speed, friction, pillar sequencing and collision windows remain reconstructed.',
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      spawn: { x: 78, y: 222 }, door: { x: 858, y: 180, w: 36, h: 36 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 30, h: 540 },
        { id: 'right-wall', x: 930, y: 0, w: 30, h: 540 },
        { id: 'ceiling', x: 30, y: 0, w: 900, h: 72 },
        { id: 'left-base', x: 30, y: 252, w: 108, h: 288 },
        { id: 'long-beam', x: 138, y: 252, w: 576, h: 72 },
        { id: 'high-right-floor', x: 822, y: 216, w: 108, h: 324 },
        { id: 'bridge-block', x: 266, y: 216, w: 104, h: 36,
          pushable: true, pushFriction: 900 },
        { id: 'return-pillar', x: 534, y: 252, w: 36, h: 36,
          solid: false, alive: false }
      ],
      pits: [{ id: 'return-hole', x: 282, y: 252, w: 0, open: false }],
      events: [
        { when: { entityAt: { id: 'bridge-block', to: 342, compare: 'gte' } }, actions: [
          { type: 'show', ids: ['return-pillar'] },
          { type: 'move', ids: ['return-pillar'], axis: 'y', to: 216, speed: 180 }
        ] },
        { when: { entityAt: { id: 'bridge-block', to: 429, compare: 'gte' } }, actions: [
          { type: 'move', ids: ['bridge-block'], axis: 'x', to: 318, speed: 180 },
          { type: 'move', ids: ['return-pillar'], axis: 'x', to: 422, speed: 180 },
          { type: 'pitMorph', ids: ['return-hole'], right: 318, speed: 180 },
          { type: 'move', ids: ['return-pillar'], axis: 'y', to: 252, speed: 180, delay: 0.72 },
          { type: 'hide', ids: ['return-pillar'], delay: 0.98 },
          { type: 'position', ids: ['return-pillar'], x: 534, y: 252, delay: 1.02 },
          { type: 'pitMorph', ids: ['return-hole'], right: 282, speed: 180, delay: 1.02 }
        ] },
        { when: { afterEvent: 1, elapsed: 1.3,
          entityAt: { id: 'bridge-block', to: 650, compare: 'gte' } }, actions: [
          { type: 'show', ids: ['return-pillar'] },
          { type: 'move', ids: ['return-pillar'], axis: 'y', to: 216, speed: 180 }
        ] }
      ],
      route: [
        { run: 'right', untilX: 396 },
        { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 490 }, { for: 0.12 },
        { run: 'left', dir: 'left', untilX: 450 },
        { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 270 }, { for: 0.45 },
        { run: 'right', untilX: 642 },
        { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilGroundId: 'bridge-block' },
        { run: 'right', untilX: 747 },
        { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 999 }
      ]
    });
    levels.push({
      id: '2-2-3', chapter: 2, doorNo: 2, stage: 3,
      name: '错层侧推到右墙再折返左门',
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      doorRequiresGround: true, fullJump: true, routeTimeout: 30,
      referenceColors: { background: '#99d8bb', solid: '#579675' },
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        originalSolutionRecordingComplete: true, exactMotionVerified: false
      },
      reconstructionPending: 'Continuous source route reaches four HUD marks and the next room. Side pushing and the return route are observed; cap shrinking, disappearance, push bounds, inertia and the right ledge trigger remain unverified. Bounds here reconstruct the observed traversable cap positions; no waiting-triggered disappearance is asserted.',
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      spawn: { x: 906, y: 402 }, door: { x: 66, y: 360, w: 36, h: 36 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 30, h: 540 },
        { id: 'right-wall', x: 930, y: 0, w: 30, h: 540 },
{ id: 'ceiling', x: 30, y: 0, w: 900, h: 36 },
        { id: 'left-door-floor', x: 30, y: 396, w: 108, h: 144 },
        { id: 'bottom-support', x: 750, y: 432, w: 180, h: 36 },
        { id: 'small-square', x: 570, y: 360, w: 72, h: 36 },
        { id: 'lower-lip', x: 678, y: 324, w: 108, h: 36 },
        { id: 'upper-lip', x: 750, y: 216, w: 108, h: 36 },
        { id: 'middle-lip', x: 462, y: 144, w: 180, h: 36 },
        { id: 'left-lip', x: 282, y: 324, w: 36, h: 36 },
        { id: 'right-wall-step', x: 894, y: 252, w: 36, h: 36 },
        { id: 'bottom-cap', x: 732, y: 396, w: 144, h: 36,
          pushable: true, pushFriction: 5000, pushMinX: 633, pushMaxX: 786 },
        { id: 'lower-cap', x: 696, y: 288, w: 144, h: 36,
          pushable: true, pushFriction: 5000, pushMinX: 678, pushMaxX: 756 },
        { id: 'upper-cap', x: 696, y: 180, w: 144, h: 36,
          pushable: true, pushFriction: 5000, pushMinX: 639, pushMaxX: 750 },
        { id: 'middle-cap', x: 480, y: 108, w: 144, h: 36,
          pushable: true, pushFriction: 5000, pushMinX: 384, pushMaxX: 498 },
        { id: 'left-cap', x: 174, y: 288, w: 144, h: 36,
          pushable: true, pushFriction: 5000, pushMinX: 174, pushMaxX: 282 }
      ],
      route: [
        { run: 'left', dir: 'left', untilX: 779 },
        { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 660 }, { for: 0.3 },
        { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 600 }, { for: 0.35 },
        { run: 'right', untilX: 624 },
        { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 741 }, { for: 0.35 },
        { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 876 }, { for: 0.35 },
        { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 910 }, { for: 0.35 },
        { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 786 }, { for: 0.35 },
        { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 660 }, { for: 0.35 },
        { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 540 }, { for: 0.35 },
        { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 402 },
        { run: 'left', dir: 'left', untilX: 240 }, { for: 0.35 },
        { run: 'left', dir: 'left', untilX: 192 },
        { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 72 }
      ]
    });
    levels.push({
      id: '2-2-4', chapter: 2, doorNo: 2, stage: 4,
      name: '推落窄块变宽桥再追回逃门',
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      fullJump: true, routeTimeout: 25,
      referenceSpikeSteps: true,
      referenceColors: { background: '#99d8bb', solid: '#579675' },
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        originalSolutionRecordingComplete: true, exactMotionVerified: false
      },
      reconstructionPending: 'Source route reaches five HUD marks and the staggered five-shelf room. Fallen blocks widen before the door escapes. The exact widening trigger, horizontal alignment, speed, friction, spike activation and fleeing threshold are reconstructed; source passage is not exact-motion verification.',
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      spawn: { x: 189, y: 150 }, door: { id: 'door', x: 174, y: 360, w: 36, h: 36 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 138, h: 540 },
        { id: 'upper-right-wall', x: 822, y: 0, w: 138, h: 180 },
        { id: 'lower-right-wall', x: 894, y: 252, w: 66, h: 144 },
        { id: 'right-upper-shelf', x: 714, y: 180, w: 246, h: 72 },
        { id: 'left-floor', x: 138, y: 396, w: 108, h: 144 },
        { id: 'right-floor', x: 786, y: 396, w: 174, h: 144 },
        { id: 'spike-floor', x: 246, y: 432, w: 540, h: 108 }
      ].concat([174,354,534].map(function(x,i) {
        return { id: 'upper-base-'+i, x: x, y: 180, w: 144, h: 72 };
      }),[249,429,609].map(function(x,i) {
        return { id: 'falling-block-'+i, x: x, y: 144, w: 30, h: 36,
          pushable: true, pushFriction: 5000 };
      })),
      spikes: [{ id: 'bottom-spikes', x: 246, y: 420, w: 540, h: 12, hidden: true }],
      events: [0,1,2].map(function(i) {
        return { when: { entityAt: { id: 'falling-block-'+i, axis: 'y', to: 396, compare: 'gte' } },
          actions: [
            { type: 'position', ids: ['falling-block-'+i], x: 270+i*180 },
            { type: 'platformResize', ids: ['falling-block-'+i], to: 144, speed: 720 }
          ] };
      }).concat([
        { when: { y: 252 }, actions: [{ type: 'spikeUp', ids: ['bottom-spikes'] }] },
        { when: { xLt: 240, y: 360, groundId: 'left-floor' }, actions: [
          { type: 'position', ids: ['door'], x: 822 },
          { type: 'platformResize', ids: ['left-floor'], to: 42, speed: 180 }
        ] }
      ]),
      route: [
        { run: 'right', untilX: 300 }, { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 480 }, { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 660 }, { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 750 }, { for: 0.45 },
        { run: 'left', dir: 'left', untilX: 726 }, { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 546 }, { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 339 }, { for: 1 },
        { run: 'left', dir: 'left', untilX: 285 }, { run: 'left', jump: true, for: 0.18 },
        { run: 'left', dir: 'left', untilX: 234 }, { untilGroundId: 'left-floor' },
        { run: 'left', untilEvent: 4 },
        { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 399 }, { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 579 }, { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 759 }, { run: 'right', jump: true, for: 0.18 },
        { run: 'right', untilX: 858 }
      ]
    });
    levels.push({
      id: '2-2-5', chapter: 2, doorNo: 2, stage: 5,
      name: '运箱填坑后传回顶层，再抢跑下楼',
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      doorRequiresGround: true, fullJump: true, routeTimeout: 36,
      referenceSpikeSteps: true,
      referenceColors: { background: '#99d8bb', solid: '#579675' },
      reference: {
        url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        originalSolutionRecordingComplete: true, exactMotionVerified: false
      },
      reconstructionPending: 'Continuous source play returns to the purple map. One box fills the pit; the initially invisible square spiral returns the player to the top without resetting the bridge or saw train and disappears. The empty second descent must outrun growing saws. Exact airborne box friction, fill alignment, saw activation/growth, spiral reveal trigger, portal animation and timing remain reconstructed.',
      physics: { playerW: 12, playerH: 30, runSpeed: 180, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      spawn: { x: 870, y: 42 }, door: { id: 'door', x: 858, y: 396, w: 36, h: 36 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 30, h: 540 },
        { id: 'right-wall', x: 930, y: 0, w: 30, h: 540 },
        { id: 'ceiling', x: 606, y: 0, w: 324, h: 36 },
        { id: 'shelf-backbone', x: 606, y: 36, w: 36, h: 288 },
        { id: 'top-shelf', x: 750, y: 72, w: 180, h: 36 },
        { id: 'second-shelf', x: 642, y: 144, w: 180, h: 36 },
        { id: 'third-shelf', x: 750, y: 216, w: 180, h: 36 },
        { id: 'fourth-shelf', x: 642, y: 288, w: 180, h: 36 },
        { id: 'last-shelf', x: 642, y: 360, w: 288, h: 36 },
        { id: 'left-floor', x: 30, y: 432, w: 642, h: 108 },
        { id: 'right-floor', x: 720, y: 432, w: 210, h: 108 },
        { id: 'pit-floor', x: 672, y: 468, w: 48, h: 72 },
        { id: 'filled-pit', x: 672, y: 432, w: 48, h: 108, solid: false, alive: false },
        { id: 'delivery-box', x: 750, y: 36, w: 36, h: 36,
          pushable: true, pushFriction: 5000, pushAirFriction: 500, pushGravity: 3600 }
      ],
      spikes: [{ id: 'pit-spikes', x: 672, y: 456, w: 48, h: 12, state: 'up' }],
      portals: [{ id: 'return-spiral', x: 840, y: 414, r: 21, square: true, hidden: true,
        topLeft: true, to: { x: 870, y: 42 }, transitTime: 0.9,
        oneUse: true, hideOnUse: true }],
      saws: [18,126,234,342,450].map(function(y,i) {
        return { id: 'pursuit-'+i, x: -180, y: y, r: 57, collisionScale: 0.92,
          motion: { axis: 'x', from: -180, to: 1050, speed: 48, delay: 7, active: true } };
      }),
      events: [
        { when: { entityAt: { id: 'delivery-box', axis: 'y', to: 399, compare: 'gte' } }, actions: [
          { type: 'hide', ids: ['delivery-box','pit-spikes'] },
          { type: 'show', ids: ['filled-pit','return-spiral'] }
        ] },
        { when: { time: 17 }, actions: [
          { type: 'sawGrow', ids: [0,1,2,3,4].map(function(i){return 'pursuit-'+i;}), r: 85, speed: 28 }
        ] }
      ],
      route: [
        { run: 'left', untilGroundId: 'second-shelf' }, { for: 0.5 },
        { run: 'right', untilGroundId: 'third-shelf' },
        { run: 'right', jump: true, for: 0.18 }, { run: 'right', untilGroundId: 'third-shelf' },
        { run: 'left', untilGroundId: 'fourth-shelf' }, { for: 0.08 },
        { run: 'right', untilGroundId: 'last-shelf' },
        { run: 'right', jump: true, for: 0.18 }, { run: 'right', untilGroundId: 'last-shelf' },
        { run: 'left', untilGroundId: 'left-floor' },
        { run: 'left', untilRelative: { id: 'delivery-box', to: -24, compare: 'lte' } },
        { run: 'right', untilPortal: { id: 'return-spiral', arrived: true } },
        { run: 'left', untilGroundId: 'second-shelf' },
        { run: 'right', untilY: { to: 150, falling: true } },
        { run: 'left', untilY: { to: 222, falling: true } },
        { run: 'right', untilY: { to: 294, falling: true } },
        { run: 'left', untilY: { to: 366, falling: true } },
        { run: 'right', untilX: 888 }
      ]
    });
  }
  if (typeof module === 'object' && module.exports) module.exports = appendPartTwoShapes;
  else root.appendPartTwoShapes = appendPartTwoShapes;
})(typeof globalThis !== 'undefined' ? globalThis : this);

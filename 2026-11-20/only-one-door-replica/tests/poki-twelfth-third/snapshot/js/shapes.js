/* First campaign Platforms replay. Historical 2-2 filenames belong to 1-6. */
(function (root) {
  'use strict';
  function appendShapes(levels) {
    levels.push({
      id: '1-6-1', chapter: 1, doorNo: 6, stage: 1,
      name: '载人台左截落下、右截落下后留中截过门',
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      referenceColors: { background: '#fd8e57', solid: '#d95b2b' },
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        exactMotionVerified: false },
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      fullJump: true, routeTimeout: 25, doorRequiresGround: true,
      spawn: { x: 114, y: 330 }, door: { x: 822, y: 324, w: 36, h: 36 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 66, h: 540 },
        { id: 'right-wall', x: 894, y: 0, w: 66, h: 540 },
        { id: 'ceiling', x: 66, y: 0, w: 828, h: 144 },
        { id: 'left-base', x: 66, y: 360, w: 108, h: 180 },
        { id: 'right-base', x: 786, y: 360, w: 108, h: 180 },
        { id: 'ferry-left', x: 174, y: 360, w: 36, h: 36 },
        { id: 'ferry-middle', x: 210, y: 360, w: 36, h: 36 },
        { id: 'ferry-right', x: 246, y: 360, w: 36, h: 36 }
      ],
      events: [
        { when: { x: 174 }, actions: [
          { type: 'move', ids: ['ferry-left'], to: 858, speed: 90 },
          { type: 'move', ids: ['ferry-middle'], to: 894, speed: 90 },
          { type: 'move', ids: ['ferry-right'], to: 930, speed: 90 }
        ] },
        { when: { entityAt: { id: 'ferry-left', to: 360, compare: 'gte' } },
          actions: [{ type: 'move', ids: ['ferry-left'], axis: 'y', to: 660, speed: 270, parallel: true }] },
        { when: { entityAt: { id: 'ferry-middle', to: 552, compare: 'gte' } },
          actions: [{ type: 'move', ids: ['ferry-right'], axis: 'y', to: 660, speed: 270, parallel: true }] }
      ],
      route: [
        { run: 'right', untilX: 222 },
        { run: 'right', jump: true, for: 0.22 },
        { followPlatform: 'ferry-left', untilGroundId: 'ferry-left' },
        { followPlatform: 'ferry-left', untilEntity: { id: 'ferry-left', to: 345, compare: 'gte' } },
        { run: 'right', jump: true, for: 0.24 },
        { followPlatform: 'ferry-middle', untilGroundId: 'ferry-middle' },
        { followPlatform: 'ferry-middle', untilEntity: { id: 'ferry-middle', to: 702, compare: 'gte' } },
        { run: 'right', jump: true, for: 0.32 },
        { run: 'right', untilX: 999 }
      ]
    });
    levels.push({
      id: '1-6-2', chapter: 1, doorNo: 6, stage: 2,
      name: '随台左移、等全排折返后向左连跳',
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      referenceColors: { background: '#fd8e57', solid: '#d95b2b' },
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        exactMotionVerified: false },
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      fullJump: true, routeTimeout: 25, doorRequiresGround: true,
      spawn: { x: 834, y: 330 }, door: { x: 102, y: 324, w: 36, h: 36 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 66, h: 540 },
        { id: 'right-wall', x: 894, y: 0, w: 66, h: 540 },
        { id: 'ceiling', x: 66, y: 0, w: 828, h: 144 },
        { id: 'left-base', x: 66, y: 360, w: 108, h: 180 }
      ].concat([66,246,426,606,786].map(function (x,i) {
        return { id: 'train-'+i, x: x, y: 360, w: 108, h: 36 };
      })),
      platformTrain: { ids: ['train-0','train-1','train-2','train-3','train-4'],
        left: 66, right: 966, travel: 480, speed: 108,
        shrinkDelay: 1, shrinkSpeed: 12, minW: 36 },
      route: [
        { run: 'left', for: 0.01 }, { untilTrainReversed: true },
        { run: 'left', jump: true, for: 0.24 },
        { run: 'left', movingLeftEdgeHop: true, untilX: -999, dir: 'left' }
      ]
    });
    levels.push({
      id: '1-6-3', chapter: 1, doorNo: 6, stage: 3,
      name: '落到中央后跳上左右交替推来的五层台',
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      referenceColors: { background: '#fd8e57', solid: '#d95b2b' },
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        exactMotionVerified: false },
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      fullJump: true, routeTimeout: 20, doorRequiresGround: true,
      spawn: { x: 222, y: 222 }, door: { x: 714, y: 216, w: 36, h: 36 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 174, h: 540 },
        { id: 'right-wall', x: 786, y: 0, w: 174, h: 540 },
        { id: 'ceiling', x: 174, y: 0, w: 612, h: 144 },
        { id: 'left-bank', x: 174, y: 252, w: 180, h: 288 },
        { id: 'right-bank', x: 606, y: 252, w: 180, h: 288 },
        { id: 'center-pad', x: 426, y: 432, w: 108, h: 36 }
      ].concat([396,360,324,288,252].map(function(y,i) {
        return { id: 'stack-'+i, x: i%2 ? 246 : 606, y: y, w: 108, h: 36 };
      })),
      events: [0,1,2,3,4].map(function(i) {
        return { when: { groundId: i===0 ? 'center-pad' : 'stack-'+(i-1) },
          actions: [{ type: 'move', ids: ['stack-'+i], to: 426,
            speed: 300, delay: i===0 ? 0 : 0.65 }] };
      }).concat([{
        when: { afterEvent: 4, entityAt: { id: 'stack-4', to: 426 } },
        actions: ['center-pad','stack-0','stack-1','stack-2','stack-3','stack-4'].map(function(id) {
          return { type: 'move', ids: [id], axis: 'y', to: 700, speed: 180 };
        })
      }]),
      route: [
        { run: 'right', untilX: 474 }, { untilGroundId: 'center-pad' }
      ].concat([0,1,2,3,4].flatMap(function(i) {
        return [
          { untilEntity: { id: 'stack-'+i, to: i%2 ? 297 : 561,
            compare: i%2 ? 'gte' : 'lte' } },
          { run: i===4 ? 'right' : undefined, jump: true, for: 0.08 }
        ].concat(i===4 ? [{ run: 'right', untilX: 519 }] : []).concat([
          { untilGroundId: 'stack-'+i }
        ]);
      })).concat([
        { run: 'right', untilX: 519 },
        { run: 'right', jump: true, for: 0.46 },
        { run: 'right', untilX: 999 }
      ])
    });
    levels.push({
      id: '1-6-4', chapter: 1, doorNo: 6, stage: 4,
      name: '五块落脚台先缩没再从左到右恢复',
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      referenceColors: { background: '#fd8e57', solid: '#d95b2b' },
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        exactMotionVerified: false },
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      fullJump: true, routeTimeout: 20, doorRequiresGround: true,
      spawn: { x: 114, y: 222 }, door: { x: 786, y: 216, w: 36, h: 36 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 102, h: 540 },
        { id: 'right-wall', x: 858, y: 0, w: 102, h: 540 },
        { id: 'ceiling', x: 102, y: 0, w: 756, h: 36 },
        { id: 'left-bank', x: 102, y: 252, w: 180, h: 288 },
        { id: 'right-bank', x: 678, y: 252, w: 180, h: 288 }
      ].concat([318,390,462,534,606].map(function(x,i) {
        return { id: 'vanishing-pad-'+i, x: x, y: 252, w: 36, h: 36 };
      })),
      events: [
        { when: { input: true }, actions: [
          { type: 'platformResize', ids: [0,1,2,3,4].map(function(i) {
            return 'vanishing-pad-'+i;
          }), to: 0, speed: 120, centered: true }
        ].concat([0,1,2,3,4].map(function(i) {
          return { type: 'platformResize', ids: ['vanishing-pad-'+i],
            to: 36, speed: 120, centered: true, delay: 0.6 + 1.4*i };
        })) }
      ].concat([2,3,4].map(function(i) {
        return { when: { groundId: 'vanishing-pad-'+i }, actions: [
          { type: 'hide', ids: ['vanishing-pad-'+(i-2)], delay: 0.35 }
        ] };
      })),
      route: [
        { run: 'right', for: 0.02 },
        { untilEntity: { id: 'vanishing-pad-4', axis: 'w', to: 36, compare: 'gte' } },
        { run: 'right', untilX: 258 }
      ].concat([0,1,2,3,4].flatMap(function(i) {
        return [
          { run: 'right', jump: true, for: 0.06 },
          { run: 'right', untilX: 330 + i*72 },
          { untilGroundId: 'vanishing-pad-'+i }
        ];
      })).concat([
        { run: 'right', jump: true, for: 0.45 },
        { run: 'right', untilX: 999 }
      ])
    });
    levels.push({
      id: '1-6-5', chapter: 1, doorNo: 6, stage: 5,
      name: '楼梯追落后乘倒数第二阶上升并助跑过门',
      theme: 'poki-reference', inferred: true, retryOnInput: true,
      referenceColors: { background: '#fd8e57', solid: '#d95b2b' },
      reference: { url: 'https://poki.com/zh/g/level-devil',
        build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
        geometry: 'screen-measured', timing: 'reconstructed',
        mechanicVerified: true, originalSolutionVerified: true,
        exactMotionVerified: false },
      physics: { playerW: 12, playerH: 30, runSpeed: 200, jumpSpeed: 420,
        gravity: 1800, maxFall: 950, acceleration: 5000, friction: 5000,
        airFriction: 5000 },
      fullJump: true, routeTimeout: 20, doorRequiresGround: true,
      spawn: { x: 222, y: 402 }, door: { x: 786, y: 108, w: 36, h: 36 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 102, h: 540 },
        { id: 'right-wall', x: 858, y: 0, w: 102, h: 540 },
        { id: 'ceiling', x: 102, y: 0, w: 756, h: 36 },
        { id: 'left-bank', x: 102, y: 432, w: 180, h: 108 },
        { id: 'right-bank', x: 786, y: 144, w: 72, h: 396 }
      ].concat([396,360,324,288,252,216,180].map(function(y,i) {
        return { id: 'stair-'+i, x: 282+i*72, y: y, w: 72, h: 36 };
      })),
      events: [
        { when: { x: 510 }, actions: [0,1,2,3,4].map(function(i) {
          return { type: 'move', ids: ['stair-'+i], axis: 'y',
            to: 660, speed: 240, delay: i*0.35 };
        }) },
        { when: { x: 690 }, actions: [
          { type: 'move', ids: ['stair-5'], axis: 'y', to: 144, speed: 108 }
        ] },
        { when: { x: 720 }, actions: [
          { type: 'move', ids: ['stair-6'], axis: 'y', to: 660, speed: 240 }
        ] }
      ],
      route: [0,1,2,3,4,5].flatMap(function(i) {
        return [
          { run: 'right', untilX: 252+i*72 },
          { run: 'right', jump: true, for: 0.06 },
          { run: 'right', untilGroundId: 'stair-'+i }
        ];
      }).concat([
        { run: 'right', untilX: 684 },
        { untilEntity: { id: 'stair-5', axis: 'y', to: 144, compare: 'lte' } },
        { run: 'left', untilX: 672, dir: 'left' },
        { run: 'right', untilX: 702 },
        { run: 'right', jump: true, for: 0.46 },
        { run: 'right', untilX: 999 }
      ])
    });
  }
  if (typeof module === 'object' && module.exports) module.exports = appendShapes;
  else root.appendPokiShapes = appendShapes;
})(typeof globalThis !== 'undefined' ? globalThis : this);

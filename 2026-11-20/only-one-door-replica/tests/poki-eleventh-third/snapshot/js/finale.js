/* Poki 终门的可见画面与输入记录重建；时序、碰撞仍为推断参数。 */
(function(root) {
  'use strict';
  function appendFinale(LEVELS, floor) {
    function add(stage, name, data) {
      LEVELS.push(Object.assign({
        id: '1-16-' + stage, chapter: 1, doorNo: 16, stage: stage, name: name,
        theme: 'poki-reference', inferred: true, retryOnInput: true,
        doorRequiresGround: true, routeTimeout: 55,
        referenceColors: { background: '#cc7546', solid: '#2e1408' },
        reference: { url: 'https://poki.com/zh/g/level-devil',
          build: '1cadebb3-d6cc-49ba-872b-a78291c7b895', observedAt: '2026-11-25',
          geometry: 'screen-measured', timing: 'reconstructed', mechanicVerified: true,
          originalSolutionVerified: true, exactPhysicsVerified: false },
        physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
          gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
        spawn: { x: 78, y: 259 }, door: { x: 858, y: 252, w: 36, h: 36 }
      }, data));
    }
    add(1, '低顶双锯、顶刺传送与移门返程坑', {
      door: { x: 858, y: 252, w: 36, h: 36, locked: true },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 30, h: 540 },
        { id: 'right-wall', x: 930, y: 0, w: 30, h: 540 },
        { id: 'ceiling-0', x: 30, y: 0, w: 900, h: 144 },
        { id: 'ceiling-1', x: 66, y: 144, w: 828, h: 36 },
        { id: 'ceiling-2', x: 102, y: 180, w: 756, h: 36 },
        { id: 'ceiling-3', x: 138, y: 216, w: 684, h: 36 },
        floor(30, 900, 288)
      ],
      pits: [{ id: 'return-pit', x: 66, y: 288, w: 36, open: false }],
      saws: [
        { id: 'outgoing-saw', x: 30, y: 306, r: 18, alive: false },
        { id: 'returning-saw', x: 840, y: 306, r: 18, alive: false }
      ],
      spikes: [{ id: 'ceiling-wave', x: 174, y: 252, w: 0, h: 12, dir: 'down', hidden: true }],
      portals: [{ id: 'return-portal', x: 804, y: 270, r: 22, hidden: true,
        to: { x: 78, y: 259 }, topLeft: true, transitTime: 0.55,
        oneUse: true, hideOnUse: true,
        actions: [{ type: 'spikeDown', ids: ['ceiling-wave'] }] }],
      events: [
        { when: { x: 198 }, actions: [
          { type: 'show', ids: ['outgoing-saw'] },
          { type: 'move', ids: ['outgoing-saw'], axis: 'y', to: 288, speed: 240 },
          { type: 'move', ids: ['outgoing-saw'], axis: 'x', to: 552, speed: 400, delay: 0.13 }
        ] },
        { when: { entityAt: { id: 'outgoing-saw', to: 450, compare: 'gte' } }, actions: [
          { type: 'show', ids: ['returning-saw'] },
          { type: 'move', ids: ['returning-saw'], axis: 'y', to: 288, speed: 240 },
          { type: 'move', ids: ['returning-saw'], axis: 'x', to: 192, speed: 240, delay: 0.65 }
        ] },
        { when: { entityAt: { id: 'outgoing-saw', to: 552 } }, actions: [
          { type: 'move', ids: ['outgoing-saw'], axis: 'y', to: 324, speed: 120, delay: 0.2 },
          { type: 'hide', ids: ['outgoing-saw'], delay: 0.55 }
        ] },
        { when: { entityAt: { id: 'returning-saw', to: 192 } }, actions: [
          { type: 'move', ids: ['returning-saw'], axis: 'x', to: 18, speed: 760, delay: 0.25 },
          { type: 'move', ids: ['returning-saw'], axis: 'y', to: 324, speed: 180, delay: 0.53 },
          { type: 'hide', ids: ['returning-saw'], delay: 0.8 }
        ] },
        { when: { afterEvent: 3, elapsed: 0.82, x: 174 }, actions: [
          { type: 'spikeUp', ids: ['ceiling-wave'] },
          { type: 'platformResize', ids: ['ceiling-wave'], to: 612, speed: 300 },
          { type: 'show', ids: ['return-portal'] }
        ] },
        { when: { portal: { id: 'return-portal', arrived: true }, x: 780 }, actions: [
          { type: 'doorMove', to: 30, speed: 2400 },
          { type: 'doorUnlock', delay: 0.4 },
          { type: 'pitOpen', ids: ['return-pit'] }
        ] }
      ],
      route: [
        { untilGround: true }, { run: 'right', untilX: 194 },
        { run: 'left', untilX: 122, dir: 'left' },
        { run: 'left', jump: true, untilX: 48, dir: 'left' },
        { untilGround: true }, { untilEntity: { id: 'returning-saw', to: 138, compare: 'lte' } },
        { jump: true, for: 0.3 }, { for: 0.3 },
        { run: 'right', untilPortal: { id: 'return-portal', arrived: true } },
        { run: 'right', untilEvent: 5 },
        { run: 'left', untilX: 120, dir: 'left' },
        { run: 'left', jump: true, untilX: -999, dir: 'left' }
      ]
    });
    add(2, '长台切回、横推柱与扩坑诱发后再跳', {
      spawn: { x: 78, y: 187 }, door: { x: 858, y: 180, w: 36, h: 36 },
      platforms: [
        { id: 'ceiling', x: 0, y: 0, w: 960, h: 108 },
        { id: 'main-platform', x: 66, y: 216, w: 828, h: 180 },
        { id: 'exit-support', x: 894, y: 216, w: 36, h: 180, alive: false, solid: false },
        { id: 'first-column', x: 210, y: 396, w: 36, h: 216, alive: false, solid: false },
        { id: 'second-column', x: 498, y: 396, w: 36, h: 252, alive: false, solid: false },
        { id: 'last-column', x: 714, y: 396, w: 36, h: 252, alive: false, solid: false }
      ],
      pits: [
        { id: 'first-cut', x: 102, y: 216, w: 36, open: false },
        { id: 'middle-cut', x: 282, y: 216, w: 36, open: false },
        { id: 'last-cut', x: 642, y: 216, w: 72, open: false },
        { id: 'extra-cut', x: 606, y: 216, w: 36, open: false },
        { id: 'exit-cut', x: 858, y: 216, w: 36, open: false }
      ],
      events: [
        { when: { x: 90 }, actions: [{ type: 'pitOpen', ids: ['first-cut'] },
          { type: 'pitMorph', ids: ['first-cut'], bottom: 216, delay: 1.2 }] },
        { when: { x: 150 }, actions: [
          { type: 'show', ids: ['first-column'] },
          { type: 'move', ids: ['first-column'], axis: 'y', to: 180, speed: 900 },
          { type: 'move', ids: ['first-column'], axis: 'x', to: 102, speed: 300, delay: 0.25 },
          { type: 'move', ids: ['first-column'], axis: 'y', to: 396, speed: 900, delay: 0.85 },
          { type: 'hide', ids: ['first-column'], delay: 1.15 }
        ] },
        { when: { x: 252 }, actions: [
          { type: 'pitOpen', ids: ['middle-cut'] },
          { type: 'pitMorph', ids: ['middle-cut'], bottom: 216, delay: 0.95 }
        ] },
        { when: { x: 420 }, actions: [
          { type: 'show', ids: ['second-column'] },
          { type: 'move', ids: ['second-column'], axis: 'y', to: 144, speed: 1200 },
          { type: 'move', ids: ['second-column'], axis: 'x', to: 102, speed: 430, delay: 0.35 },
          { type: 'move', ids: ['second-column'], axis: 'y', to: 396, speed: 1200, delay: 1.45 },
          { type: 'hide', ids: ['second-column'], delay: 1.75 }
        ] },
        { when: { x: 594 }, actions: [{ type: 'pitOpen', ids: ['last-cut'] }] },
        { when: { x: 618 }, actions: [
          { type: 'show', ids: ['last-column'] },
          { type: 'pitOpen', ids: ['extra-cut'], depthSpeed: 300 },
          { type: 'pitMorph', ids: ['extra-cut'], bottom: 216, depthSpeed: 1400, delay: 1.25 },
          { type: 'move', ids: ['last-column'], axis: 'y', to: 144, speed: 1200 },
          { type: 'move', ids: ['last-column'], axis: 'y', to: 396, speed: 1200, delay: 0.95 },
          { type: 'hide', ids: ['last-column'], delay: 1.25 }
        ] },
        { when: { x: 810 }, actions: [
          { type: 'show', ids: ['exit-support'] },
          { type: 'doorMove', to: 894, speed: 260 },
          { type: 'pitOpen', ids: ['exit-cut'] }
        ] }
      ],
      route: [
        { untilGround: true }, { run: 'right', jump: true, untilX: 142 },
        { for: 1.05 }, { run: 'right', jump: true, untilX: 250 }, { for: 0.04 },
        { run: 'right', jump: true, for: 0.34 }, { run: 'right', untilX: 414 },
        { for: 1.7 }, { run: 'right', untilX: 615 },
        { run: 'left', jump: true, untilX: 546, dir: 'left' }, { for: 1.4 },
        { run: 'right', untilX: 624 }, { run: 'right', jump: true, for: 0.36 },
        { run: 'right', untilX: 816 }, { run: 'right', jump: true, untilX: 900 },
        { holdX: 906, untilGround: true }, { run: 'right', untilX: 999 }
      ]
    });
    add(3, '升台弹跳、隐形阶梯与移动传送门四次下落', {
      spawn: { x: 26, y: 367 }, door: { x: 858, y: 360, w: 36, h: 36 },
      platforms: [
        { id: 'ceiling', x: 0, y: 0, w: 960, h: 36 },
        floor(0, 246, 396), floor(714, 246, 396),
        { id: 'upper-platform', x: 318, y: 180, w: 324, h: 36 },
        { id: 'bounce-tile', x: 246, y: 432, w: 36, h: 36, bouncePower: 565, oneWay: true },
        { id: 'hidden-step-1', kind: 'invisible', x: 534, y: 144, w: 36, h: 36 },
        { id: 'hidden-step-2', kind: 'invisible', x: 570, y: 108, w: 36, h: 72 },
        { id: 'hidden-step-3', kind: 'invisible', x: 606, y: 72, w: 36, h: 108 }
      ],
      pickups: [[84,378],[156,378],[228,378],[552,162],[588,162],[624,162],
        [588,126],[624,126],[624,90]].map(function(p, i) {
          return { id: 'marker-' + i, kind: 'dot', x: p[0] - 6, y: p[1] - 6,
            w: 12, h: 12, drawRadius: 6 };
        }),
      sensors: [{ id: 'third-marker-trap', x: 216, y: 384, w: 30, h: 12,
        face: 'up', kind: 'hidden', actions: [{ type: 'kill', cause: 'ground-trap' }] }],
      pits: [{ id: 'upper-cut', x: 462, y: 180, w: 36, open: false, bottom: 216 }],
      portals: [
        { id: 'upper-portal', x: 660, y: 54, r: 22, topLeft: true,
          to: { x: 327, y: 258 }, transitTime: 0.55, oneUse: true,
          actions: [{ type: 'show', ids: ['lower-portal'] },
            { type: 'move', ids: ['lower-portal'], to: 696, speed: 120, from: 270, pingpong: true }] },
        { id: 'lower-portal', x: 270, y: 486, r: 22, hidden: true, topLeft: true, square: true,
          transitTime: 0.38, arrivals: [435,543,651].map(function(x) {
            return { to: { x: x, y: 258 } };
          }), to: { x: 651, y: 258 } }
      ],
      events: [
        { when: { x: 246 }, actions: [
          { type: 'move', ids: ['bounce-tile'], axis: 'y', to: 180, speed: 360 }] },
        { when: { x: 414, yLt: 181 }, actions: [
          { type: 'pitOpen', ids: ['upper-cut'], bottom: 216 }] }
      ],
      route: [
        { untilGround: true }, { run: 'right', untilX: 48 },
        { run: 'right', jump: true, untilX: 114 }, { untilGround: true },
        { run: 'right', jump: true, untilX: 168 }, { untilGround: true },
        { run: 'right', jump: true, untilX: 246 },
        { holdX: 252, untilY: { to: 190, compare: 'lte' } },
        { run: 'right', untilGroundId: 'upper-platform' },
        { run: 'right', untilX: 432 }, { run: 'right', jump: true, untilX: 508 },
        { holdX: 508, untilGround: true },
        { run: 'right', jump: true, untilGroundId: 'hidden-step-1' }, { for: 0.04 },
        { run: 'right', jump: true, untilGroundId: 'hidden-step-2' }, { for: 0.04 },
        { run: 'right', jump: true, untilGroundId: 'hidden-step-3' }, { for: 0.04 },
        { run: 'right', untilPortal: { id: 'upper-portal', arrived: true } },
        { followPortal: 'lower-portal', untilPortal: { id: 'lower-portal', count: 3, arrived: true } },
        { run: 'right', untilX: 999 }
      ]
    });
    function flip(x, y) { return [{ flipTo: x, groundY: y }, { for: 0.055 }]; }
    var buttons = [[228,288,'down'],[336,240,'up'],[840,288,'down'],
      [228,240,'up'],[444,288,'down'],[606,240,'up']];
    add(4, '反重力绕梁六按钮、新刺折返与门槽追锯', {
      spawn: { x: 42, y: 223 }, door: { x: 894, y: 216, w: 36, h: 36, hidden: true },
      gravityFlip: {}, wrap: { y: true, periodic: true },
      physics: { playerW: 12, playerH: 29, runSpeed: 180, jumpSpeed: 565,
        gravity: 1000, maxFall: 1100, acceleration: 4000, friction: 1800 },
      platforms: [
        { id: 'left-wall', x: 0, y: 0, w: 30, h: 540 },
        { id: 'beam', x: 30, y: 252, w: 828, h: 36 },
        { id: 'inner-column', x: 858, y: 36, w: 36, h: 252 },
        { id: 'outer-column', x: 894, y: 0, w: 36, h: 324 },
        { id: 'door-base', x: 894, y: 252, w: 36, h: 72 },
        { id: 'right-wall', x: 930, y: 0, w: 30, h: 540 }
      ],
      saws: [
        { id: 'upper-saw', x: 996, y: 252, r: 24,
          motion: { to: -40, from: 996, speed: 180, pingpong: true, auto: true } },
        { id: 'lower-saw', x: -230, y: 288, r: 24,
          motion: { to: 990, from: 30, speed: 180, pingpong: true, auto: true } }
      ],
      spikes: [
        { id: 'return-top-spikes', x: 246, y: 240, w: 36, h: 12, hidden: true },
        { id: 'button-left-spikes', x: 390, y: 288, w: 36, h: 12, dir: 'down', hidden: true },
        { id: 'button-right-spikes', x: 462, y: 288, w: 36, h: 12, dir: 'down', hidden: true }
      ],
      sensors: buttons.map(function(b, i) {
        var actions = [
          { type: 'sawResize', ids: ['upper-saw','lower-saw'], to: 27 + i * 3, speed: 12 }
        ];
        if (i < 5) actions.push({ type: 'show', ids: ['button-' + (i + 1)] });
        if (i === 0) actions.push({ type: 'doorShow' });
        if (i === 2) actions.push({ type: 'spikeUp', ids: ['return-top-spikes'] });
        if (i === 3) actions.push({ type: 'spikeUp', ids: ['button-left-spikes','button-right-spikes'] });
        if (i === 5) actions.push(
          { type: 'platformResize', ids: ['outer-column'], axis: 'h', to: 0, speed: 400 });
        return { id: 'button-' + i, kind: 'round', x: b[0] - 12, y: b[1], w: 24, h: 12,
          face: b[2], hidden: i > 0, hideOnUse: true, actions: actions };
      }),
      route: [{ untilGround: true }, { run: 'right', untilX: 220 }, { for: 0.07 }]
        .concat(flip(222,288), flip(330,223),
          [{ jumpFor: 0.03, untilY: { to: 165, compare: 'lte' } },
            { run: 'right', untilX: 540 }, { untilGround: true }],
          [{ jumpFor: 0.03, untilY: { to: 360, compare: 'gte', falling: true } },
            { run: 'right', untilX: 832 }, { untilGround: true }, { for: 0.055 }],
          flip(834,288), flip(666,223), flip(666,288),
          [{ run: 'left', untilX: 354, dir: 'left' }],
          flip(222,223), flip(222,288),
          [{ untilEntity: { id: 'upper-saw', to: 496, compare: 'lte' } }],
          flip(438,223),
          flip(438,288),
          [{ jumpFor: 0.03, untilY: { to: 360, compare: 'gte', falling: true } },
            { run: 'right', untilX: 594 }, { untilGround: true }, { for: 0.055 }],
          flip(600,288),
          [{ jumpFor: 0.03, untilY: { to: 360, compare: 'gte', falling: true } },
            { run: 'right', untilX: 828 }, { untilGround: true }, { for: 0.055 }],
          [{ for: 0.3 }], flip(834,288),
          [{ run: 'right', jumpFor: 0.04, untilX: 906 }, { for: 3 }])
    });
    add(5, '六凸钮减速抖屏、左移门与巨型锯齿压墙', {
      spawn: { x: 78, y: 259 }, platforms: [floor(0, 960, 288)],
      saws: [{ id: 'giant-wall', x: 1420, y: 288, r: 480, alive: false }],
      sensors: [228,336,444,552,660,768].map(function(x, i) {
        return { id: 'slow-button-' + i, kind: 'round', face: 'up', x: x - 12, y: 276,
          w: 24, h: 12, actions: [
            { type: 'physics', runSpeed: 400 * Math.pow(0.75, i + 1) },
            { type: 'shake', power: 2 + i * 2, duration: 30 }
          ] };
      }),
      events: [{ when: { x: 756 }, actions: [
        { type: 'doorMove', to: 30, speed: 12000 },
        { type: 'hide', ids: [0,1,2,3,4,5].map(function(i) { return 'slow-button-' + i; }) },
        { type: 'show', ids: ['giant-wall'] },
        { type: 'move', ids: ['giant-wall'], to: 330, speed: 50 }
      ] }],
      route: [{ run: 'right', untilEvent: 0 }, { run: 'left', untilX: -999, dir: 'left' }],
      postFinale: {
        id: 'post-finale', chapter: 1, doorNo: 16, stage: 5, name: '景色门拒绝与 Part2 入口',
        theme: 'poki-reference', retryOnInput: true, doorRequiresGround: true,
        referenceColors: { background: '#cc7546', solid: '#2e1408' },
        physics: { playerW: 12, playerH: 29, runSpeed: 400, jumpSpeed: 565,
          gravity: 3200, maxFall: 1900, acceleration: 10000, friction: 10000 },
        spawn: { x: 150, y: 295 }, platforms: [floor(0, 960, 324)],
        door: { x: 72, y: 288, w: 36, h: 36, hidden: true, color: '#983ee4', label: 'Part2!' },
        portals: [{ id: 'landscape-rejection', x: 822, y: 306, r: 32,
          to: { x: 270, y: 180 }, topLeft: true, transitTime: 0.5,
          actions: [{ type: 'doorShow' }] }],
        referenceDecorations: [{ x: 858, y: 288, w: 36, h: 36, color: '#bfeef4' }],
        angryEyesAfter: 'landscape-rejection'
      }
    });
  }
  if (typeof module === 'object' && module.exports) module.exports = appendFinale;
  else root.appendPokiFinale = appendFinale;
})(typeof globalThis !== 'undefined' ? globalThis : this);

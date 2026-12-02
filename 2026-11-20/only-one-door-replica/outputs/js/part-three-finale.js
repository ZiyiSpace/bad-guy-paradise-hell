/* Third horn door, reconstructed from continuous native play and canvas pixels.
 * Geometry replaces the former invented layout. Timings still need calibration. */
(function (root) {
  'use strict';
  function replacePartThreeFinale(levels) {
    var index = levels.findIndex(function (l) { return l.id === '3-8-final'; });
    if (index < 0) throw Error('Third horn door missing');
    var pixels = typeof module === 'object' && module.exports ?
      require('./part-three-finale-pixels.js') : root.partThreeFinalePixels;
    var rect = function (id, x, y, w, h, extra) {
      return Object.assign({ id: id, x: x, y: y, w: w, h: h }, extra);
    };
    var platforms = [
      rect('entry-floor', 0, 324, 390, 216),
      rect('entry-left-roof', 0, 0, 498, 36),
      rect('entry-right-roof', 606, 0, 684, 36),
      rect('ramp-cap', 642, 72, 72, 36),
      rect('ramp-inner-wall', 570, 216, 36, 216),
      rect('ring-floor', 606, 432, 324, 108),
      rect('step-one', 930, 396, 72, 144),
      rect('step-two', 1002, 360, 72, 180),
      rect('step-three', 1074, 324, 180, 216),
      rect('lift-foundation', 1290, 360, 288, 180),
      rect('lift', 1290, 324, 288, 36),
      rect('lift-roof', 1290, 0, 288, 72),
      rect('upper-beam', 1578, 108, 576, 36),
      rect('upper-foundation', 1614, 144, 540, 36),
      rect('upper-gate', 1938, 0, 36, 108),
      rect('upper-pusher', 1614, 0, 36, 72),
      rect('left-column', 1614, 180, 36, 144),
      rect('middle-floor', 1686, 252, 504, 72),
      rect('right-shaft', 2190, 0, 108, 324),
      rect('bottom-floor', 1614, 396, 720, 144),
      rect('bottom-pusher', 1614, 324, 36, 72),
      rect('ladder-inner-wall', 2262, 324, 36, 72),
      rect('ladder-right-block', 2334, 216, 36, 108),
      rect('exit-floor', 2334, 324, 972, 216),
      rect('hall-roof', 2478, 0, 648, 324),
      rect('end-wall', 3306, 0, 66, 540)
    ];
    [360, 324, 288, 252, 216].forEach(function (y, i) {
      platforms.push(rect('ladder-' + i, 2298, y, 36, 4,
        { oneWay: true, kind: 'hatch' }));
    });
    var ladderPixels = {};
    [0, 1, 2, 3, 4].forEach(function (i) {
      ladderPixels['ladder-' + i] = [[2, 0, 9, 4], [13, 0, 9, 4], [25, 0, 9, 4]];
    });
    var saws = [
      { id: 'falling-ball', x: 564, y: -36, r: 36, round: true, alive: false,
        collisionScale: 1, ballMotion: { vy: 240, gravity: 180, restitution: 0.4,
          tangentRetention: 1, wallRestitution: 0, floor: 'entry-floor' } },
      { id: 'bottom-gear', x: 1998, y: 396, r: 18, spinSpeed: 4.5 }
    ];
    [-145, -100, -55, 35, 80, 125].forEach(function (degrees, i) {
      var phase = degrees * Math.PI / 180;
      saws.push({ id: 'ring-' + i, x: 768 + Math.cos(phase) * 108,
        y: 270 + Math.sin(phase) * 108, r: 18, star: true, spinSpeed: 0,
        // Native fall-10..12 crosses ring-1's center without dying.
        lethal: i !== 1,
        collisionScale: 1, bladeVertices: pixels.starContours[0],
        bladeContours: pixels.starContours,
        orbit: { x: 768, y: 270, radius: 108, phase: phase, speed: -0.5 } });
    });
    levels[index] = {
      id: '3-8-final', chapter: 3, doorNo: 8, stage: 1,
      name: '长门：斜坡落球、星环、升降台与假门',
      width: 3372, horizontalScroll: { focusX: 480 },
      theme: 'poki-reference', fullJump: true, shapeAnimation: true, autoJump: true,
      motionBody: { w: 20, h: 24, y: -2, retainInAir: true },
      motionHazardBody: true,
      retryOnInput: true, relativeSideContacts: true, risingSolidSupport: true,
      doorRequiresGround: true,
      referenceColors: { background: '#979a7e', solid: '#980c0b' },
      referencePlatformPixels: Object.assign(ladderPixels, {
        'ramp-cap': [], 'ramp-inner-wall': [],
        'upper-pusher': [[0, 0, 36, 72]]
      }),
      referenceRampPixels: { 'approach-slope': pixels.ramp },
      referenceSpikeSteps: true,
      reference: {
        url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-26',
        geometry: 'screen-measured', timing: 'reconstructed',
        originalSolutionVerified: true, localSolutionVerified: true,
        exactFidelityVerified: false,
        evidence: 'Source finale ladder1795810561110 and final-jump1795810720301 won and unlocked the next ordinary door. Source continuous fall/idle1795812897220 establishes a harmless ring star and floor teeth. Local native-route1795813884749 wins with40 trusted key events; full30/60/120Hz route, reset and negative contact checks pass.',
        pending: 'Compare current moving frames, falling-ball timing, complete actor animation, ladder placement and phone behavior against retained source pixels. Upper pusher and one-time lift roof are reconstructed from native image sequences; exactFidelityVerified remains false.'
      },
      physics: { playerW: 12, playerH: 29, runSpeed: 180, airSpeed: 180,
        jumpSpeed: 420, gravity: 1800, maxRise: 1200, maxFall: 450,
        acceleration: 10800, friction: 1080, airFriction: 1080 },
      spawn: { x: 78, y: 295 },
      door: { x: 3234, y: 288, w: 36, h: 36 },
      ramps: [{ id: 'approach-slope', x: 390, w: 252, y0: 324, y1: 72,
        projectRun: true, projectLength: true }],
      platforms: platforms, saws: saws,
      spikes: [
        rect('first-teeth', 30, 312, 36, 12, { dir: 'up' }),
        rect('moving-teeth', 318, 312, 36, 12, { dir: 'up' }),
        // Native crossing and a 0.6s idle at x884 both survive these visible teeth.
        rect('ring-floor-teeth', 822, 420, 108, 12, { dir: 'up', lethal: false }),
        rect('first-step-teeth', 930, 384, 36, 12, { dir: 'up' }),
        rect('second-step-teeth', 1002, 348, 36, 12, { dir: 'up' }),
        rect('third-step-teeth', 1074, 312, 36, 12, { dir: 'up' }),
        rect('third-step-extra', 1146, 312, 36, 12, { dir: 'up' }),
        rect('lift-roof-teeth', 1326, 72, 252, 12,
          { dir: 'down', hidden: true }),
        rect('upper-pusher-teeth', 1650, 0, 12, 72,
          { dir: 'right', hidden: true, lethal: false }),
        rect('exit-teeth', 3198, 312, 36, 12, { dir: 'up', hidden: true })
      ],
      pits: [{ id: 'exit-pit', x: 3162, y: 324, w: 36, open: false }],
      sensors: [
        { id: 'upper-button', x: 1908, y: 95, w: 18, h: 13, face: 'up',
          hideOnUse: true, actions: [
            { type: 'platformResize', ids: ['upper-gate'], axis: 'h', to: 36, speed: 360 },
            { type: 'spikeUp', ids: ['upper-pusher-teeth'] },
            { type: 'move', ids: ['upper-pusher', 'upper-pusher-teeth'],
              axis: 'y', to: 15, speed: 75 },
            { type: 'move', ids: ['upper-pusher'], axis: 'x', to: 2118, speed: 340, delay: 1.55 },
            { type: 'move', ids: ['upper-pusher-teeth'], axis: 'x', to: 2154, speed: 340, delay: 1.55 }
          ] }
      ],
      fakeDoors: [{ id: 'false-door', x: 2406, y: 288, w: 36, h: 36,
        usedAlpha: 1, actions: [{ type: 'kill', cause: 'false-door' }] }],
      events: [
        { when: { x: 150 }, actions: [
          { type: 'move', ids: ['moving-teeth'], to: 246, speed: 60 }] },
        { when: { x: 240 }, actions: [
          { type: 'move', ids: ['first-teeth'], to: 246,
            speed: 0.1, acceleration: 1440, maxSpeed: 432 }] },
        { when: { x: 470 }, actions: [{ type: 'show', ids: ['falling-ball'] }] },
        { when: { x: 1416 }, actions: [
          { type: 'move', ids: ['lift'], axis: 'y', to: 216, speed: 108 }] },
        { when: { y: 360, x: 1614 }, actions: [
          { type: 'move', ids: ['bottom-pusher'], to: 2262, speed: 225 }] },
        { when: { x: 2360 }, actions: [
          { type: 'platformResize', ids: ['hall-roof'], axis: 'h', to: 288, speed: 900 }] },
        { when: { x: 3144 }, actions: [{ type: 'spikeUp', ids: ['exit-teeth'] }] },
        { when: { x: 3162 }, actions: [{ type: 'pitOpen', ids: ['exit-pit'] }] },
        { when: { afterEvent: 3, entityAt: { id: 'lift', axis: 'y', to: 216, compare: 'lte' } },
          actions: [{ type: 'move', ids: ['lift'], axis: 'y', to: 108, speed: 240 }] },
        // Native roof mask is clear below the lift, appears near actor y172,
        // then retracts once about 0.95s later and stays clear during the exit.
        { when: { afterEvent: 3, yLt: 180 }, actions: [
          { type: 'spikeUp', ids: ['lift-roof-teeth'] },
          { type: 'spikeDown', ids: ['lift-roof-teeth'], delay: 0.9 }] }
      ],
      routeTimeout: 80,
      route: [
        { run: 'right', untilX: 220 },
        { run: 'right', jump: true, untilX: 380 },
        { run: 'right', untilX: 504 },
        { run: 'left', dir: 'left', jump: true, untilX: 430 },
        { run: 'right', untilX: 680 }, { untilGround: true },
        { untilRingPhase: { id: 'ring-0', angle: -141.5 * Math.PI / 180, tolerance: 0.012 } },
        { run: 'right', untilX: 710 }, { for: 0.45 },
        { run: 'right', untilX: 917 },
        { run: 'left', dir: 'left', untilX: 900 }, { for: 0.17 },
        { run: 'right', hop: true, untilX: 1330 }, { untilGround: true },
        { run: 'right', untilY: { to: 280, compare: 'lte' } },
        { run: 'left', dir: 'left', untilX: 1316 },
        { untilY: { to: 82, compare: 'lte' } },
        { untilEntity: { id: 'lift-roof-teeth', axis: 'rise', to: 0 } },
        { run: 'right', untilX: 1905 }, { untilY: { to: 185, compare: 'gte' } },
        { run: 'left', dir: 'left', untilX: 2048 },
        { run: 'left', dir: 'left', untilX: 1678 },
        { untilY: { to: 365, compare: 'gte' } }, { untilX: 1944 },
        { jump: true, untilX: 2040 }, { untilX: 2298 },
        { holdX: 2302, for: 0.4 },
        { hop: true, untilY: { to: 185, compare: 'lte' } },
        { run: 'right', hop: true, untilX: 2342 },
        { run: 'right', untilX: 2455 }, { untilGround: true },
        { run: 'right', untilX: 3132 }, { for: 0.12 },
        { run: 'right', jump: true, untilX: 3250 }, { untilGround: true }
      ]
    };
  }
  if (typeof module === 'object' && module.exports) module.exports = replacePartThreeFinale;
  else root.replacePartThreeFinale = replacePartThreeFinale;
})(typeof globalThis !== 'undefined' ? globalThis : this);

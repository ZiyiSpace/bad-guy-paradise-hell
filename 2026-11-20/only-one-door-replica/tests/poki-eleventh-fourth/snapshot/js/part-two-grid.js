/* Part II fifth door: committed cells and source-recorded evolving passages. */
(function (root) {
  'use strict';
  var maps = typeof module === 'object' && module.exports ?
    require('./part-two-grid-geometry.js') : root.partTwoGridGeometry;
  function rect(id, x, y, w, h) { return { id: id, x: x, y: y, w: w, h: h }; }
  function walls(name) {
    var out = [rect('left-boundary', 0, 0, 30, 540), rect('right-boundary', 930, 0, 30, 540)];
    maps[name].forEach(function (line, row) {
      for (var col = 0; col < line.length;) {
        if (line[col] !== '#') { col++; continue; }
        var start = col;
        while (line[col] === '#') col++;
        out.push(rect('grid-' + row + '-' + start, 30 + start * 36, row * 36, (col - start) * 36, 36));
      }
    });
    return out;
  }
  function base(stage, name, spawn, door, map) {
    return { id: '2-5-' + stage, chapter: 2, doorNo: 5, stage: stage, name: name,
      theme: 'poki-reference', inferred: true, retryOnInput: true, routeTimeout: 35,
      referenceColors: { background: '#c7d98e', solid: '#308176' },
      reference: { url: 'https://poki.com/zh/g/level-devil', observedAt: '2026-11-25',
        geometry: 'frozen-visible-grid', timing: 'reconstructed', mechanicVerified: true,
        originalSolutionVerified: true, originalSolutionRecordingComplete: true, exactMotionVerified: false },
      reconstructionPending: 'Source passage recorded; step cadence, obstacle rates, outline, HUD and phone remain unverified for exact 1:1.',
      physics: { playerW: 12, playerH: 30 },
      gridMovement: { cell: 36, stepTime: 0.13, pause: 0.07 },
      gridMaps: maps, spawn: spawn, door: door, platforms: walls(map) };
  }
  function change(map) { return { type: 'gridMap', map: map }; }
  function cutWall(platforms, zone) {
    return platforms.flatMap(function (p) {
      if (p.x >= zone.x + zone.w || p.x + p.w <= zone.x ||
          p.y >= zone.y + zone.h || p.y + p.h <= zone.y) return [p];
      var pieces = [];
      if (p.x < zone.x) pieces.push(Object.assign({}, p, { w: zone.x - p.x }));
      if (p.x + p.w > zone.x + zone.w)
        pieces.push(Object.assign({}, p, { id: p.id + '-right', x: zone.x + zone.w,
          w: p.x + p.w - zone.x - zone.w }));
      return pieces;
    });
  }
  function up(y) { return { jump: true, untilY: { to: y, compare: 'lte' } }; }
  function left(x) { return { run: 'left', dir: 'left', untilX: x }; }
  function right(x) { return { run: 'right', untilX: x }; }
  function portal(id, x, y, to, extra) {
    return Object.assign({ id: id, x: x, y: y, r: 18, square: true, topLeft: true,
      transitTime: 0.35, to: to }, extra || {});
  }
  function replace(levels, level) {
    var index = levels.findIndex(function (l) { return l.id === level.id; });
    if (index < 0) throw new Error('Missing grid stage: ' + level.id);
    levels[index] = level;
  }
  function appendPartTwoGrid(levels) {
    var one = base(1, '格子升行，绕过折返刺条进门所在行',
      { x: 330, y: 402 }, { x: 246, y: 72, w: 36, h: 36 }, 'one');
    [{ x: 606, y: 108, w: 36, h: 36 }, { x: 570, y: 216, w: 36, h: 36 },
      { x: 606, y: 324, w: 36, h: 36 }].forEach(function (zone) { one.platforms = cutWall(one.platforms, zone); });
    maps.oneDetails.forEach(function (q, i) { one.platforms.push(Object.assign({ id: 'stair-teeth-' + i }, q)); });
    one.crushers = [{ id: 'pursuing-bar', x: 522, y: 420, w: 168, h: 60, spiked: true, alive: true }];
    one.events = [
      { when: { x: 636, yLt: 366 }, actions: [
        { type: 'move', ids: ['pursuing-bar'], axis: 'x', to: 600, speed: 120 },
        { type: 'move', ids: ['pursuing-bar'], axis: 'y', to: 216, speed: 70, parallel: true }] },
      { when: { yLt: 180 }, actions: [
        { type: 'move', ids: ['pursuing-bar'], axis: 'x', to: 534, speed: 90 },
        { type: 'move', ids: ['pursuing-bar'], axis: 'y', to: 108, speed: 70, parallel: true }] },
      { when: { yLt: 96 }, actions: [
        { type: 'move', ids: ['pursuing-bar'], axis: 'x', to: 174, speed: 230, delay: 1.6 },
        { type: 'move', ids: ['pursuing-bar'], axis: 'y', to: 42, speed: 100, parallel: true }] }
    ];
    one.route = [up(366), right(654), up(258), left(546), up(150),
      right(654), up(78), left(246)];
    replace(levels, one);

    var two = base(2, '通道逐段生长，错位缝折返与上块下砸',
      { x: 510, y: 438 }, { x: 498, y: 72, w: 36, h: 36 }, 'two0');
    two.platforms.push(Object.assign(rect('dropping-solid', 426, 144, 108, 72), { alive: false, solid: false }));
    two.saws = [{ id: 'left-round', x: 90, y: 378, r: 18, alive: false },
      { id: 'right-round', x: 618, y: 378, r: 18, alive: false }];
    two.events = [
      { when: { x: 548, y: 430 }, actions: [change('two1')] },
      { when: { yLt: 402, x: 600 }, actions: [change('two2')] },
      { when: { xLt: 315, yLt: 378, y: 354 }, actions: [change('two3')] },
      { when: { yLt: 310, x: 534 }, actions: [change('two4'),
        { type: 'show', ids: ['dropping-solid'] }] },
      { when: { afterEvent: 3, xLt: 522, yLt: 234 }, actions: [
        change('two5'), { type: 'move', ids: ['dropping-solid'], axis: 'y', to: 216, speed: 144, delay: 0.25 },
        { type: 'move', ids: ['left-round'], axis: 'x', to: 306, speed: 90 },
        { type: 'move', ids: ['right-round'], axis: 'x', to: 342, speed: 90 }] },
      { when: { xLt: 414, yLt: 378, y: 354 }, actions: [
        { type: 'show', ids: ['left-round', 'right-round'] },
        { type: 'move', ids: ['left-round'], axis: 'x', to: 306, speed: 45 },
        { type: 'move', ids: ['right-round'], axis: 'x', to: 342, speed: 45 }] }
    ];
    two.route = [right(618), up(366), left(294), right(330), up(294),
      right(546), up(222), left(510), right(546), up(150), left(402), up(78), right(510)];
    replace(levels, two);

    var three = base(3, '上升齿轮迷宫改写，从左侧上升进门',
      { x: 474, y: 438 }, { x: 462, y: 36, w: 36, h: 36 }, 'three0');
    three.saws = [156, 372, 588, 804, 1020].map(function (x, i) {
      return { id: 'rising-round-' + i, x: x, y: 650 + (i % 2) * 36, r: 108, collisionScale: 1, alive: true };
    });
    three.events = [
      { when: { input: true }, actions: three.saws.map(function (q) {
        return { type: 'move', ids: [q.id], axis: 'y', to: -180, speed: 44 };
      }) },
      { when: { x: 756, yLt: 216 }, actions: [change('three2')] },
      { when: { afterEvent: 1, xLt: 420, yLt: 144 }, actions: [change('three3')] },
      // Source central-room bait seals the narrow upper exits.
      { when: { x: 396, xLt: 564, yLt: 378, y: 300 }, actions: [
        { type: 'show', ids: ['central-left-seal', 'central-right-seal', 'central-top-seal'] }] }
    ];
    three.platforms.push(Object.assign(rect('central-left-seal', 390, 324, 36, 108), { alive: false }),
      Object.assign(rect('central-right-seal', 534, 324, 36, 108), { alive: false }),
      Object.assign(rect('central-top-seal', 462, 288, 36, 36), { alive: false }));
    three.route = [right(762), up(186), right(906), up(114), left(402), up(42), right(474)];
    replace(levels, three);

    var four = base(4, '符号循环传送，抓住移门进入刺区前的窗口',
      { x: 438, y: 186 }, { x: 498, y: 180, w: 36, h: 36 }, 'four');
    // The connector opens on the first approach to the upper corridor.
    four.platforms.push(Object.assign(rect('isolated-spike-chamber', 282, 324, 72, 12),
      { alive: false, solid: false }));
    four.portals = [
      portal('start-left', 228, 198, { x: 294, y: 294 }),
      portal('upper-right', 660, 126, { x: 114, y: 366 }),
      portal('left-L', 120, 306, { x: 618, y: 366 }),
      portal('middle-left', 408, 270, null, { arrivalGroup: 'middle', groupArrivals: [
        { to: { x: 618, y: 366 } }, { to: { x: 618, y: 438 } }] }),
      portal('middle-right', 732, 270, null, { arrivalGroup: 'middle', groupArrivals: [
        { to: { x: 618, y: 366 } }, { to: { x: 618, y: 438 } }] }),
      portal('lower-left', 444, 342, { x: 618, y: 366 }),
      portal('far-right', 804, 270, { x: 510, y: 186 })
    ];
    var upper = maps.four.slice();
    upper[4] = upper[4].slice(0, 8) + '.' + upper[4].slice(9);
    four.gridMaps = Object.assign({}, maps, { fourOpen: upper });
    four.spikes = [{ id: 'door-zone', x: 786, y: 180, w: 108, h: 12, dir: 'down' },
      { id: 'door-zone-lower', x: 786, y: 204, w: 108, h: 12, dir: 'up' },
      { id: 'isolated-teeth', x: 282, y: 312, w: 72, h: 12, hidden: true }];
    four.referenceSpikePixels = {
      'door-zone': maps.fourDetails.filter(function (q) { return q.y < 198; })
        .map(function (q) { return [q.x - 786, q.y - 180, q.w, q.h]; }),
      'door-zone-lower': maps.fourDetails.filter(function (q) { return q.y >= 198; })
        .map(function (q) { return [q.x - 786, q.y - 204, q.w, q.h]; })
    };
    four.saws = [{ id: 'lower-round', x: 408, y: 450, r: 60, alive: false }];
    four.events = [
      { when: { xLt: 348, yLt: 216 }, actions: [change('fourOpen')] },
      { when: { portal: { id: 'start-left', arrived: true } }, actions: [
        { type: 'spikeUp', ids: ['isolated-teeth'] }] },
      { when: { xLt: 504, y: 324 }, actions: [{ type: 'show', ids: ['lower-round'] }] },
      { when: { x: 618, yLt: 144 }, actions: [
        { type: 'doorMove', to: 822, speed: 18 }] }
    ];
    four.route = [left(330), up(114), { run: 'right', untilPortal: { id: 'upper-right' } },
      { untilPortal: { id: 'upper-right', count: 1, arrived: true } },
      right(186), up(294), { run: 'left', untilPortal: { id: 'left-L' } },
      { untilPortal: { id: 'left-L', count: 1, arrived: true } },
      up(258), { run: 'right', untilPortal: { id: 'middle-right' } },
      { untilPortal: { id: 'middle-right', count: 1, arrived: true } },
      up(258), { run: 'left', untilPortal: { id: 'middle-left' } },
      { untilPortal: { id: 'middle-left', count: 1, arrived: true } },
      right(690), up(366), right(798), { jump: true, untilPortal: { id: 'far-right' } },
      { untilPortal: { id: 'far-right', count: 1, arrived: true } }, right(999)];
    replace(levels, four);

    var five = base(5, '升主块，借上方伴随块侧推，再撤块落门',
      { x: 438, y: 294 }, { x: 606, y: 360, w: 36, h: 36 }, 'five');
    five.gridMovement.controlledPlatform = {
      id: 'lift-block', minX: 282, maxX: 642, minY: 72,
      companions: [{ id: 'upper-pusher', offsetX: -36, offsetY: -36,
        activateY: 108, size: 36, growthSpeed: 120, pushInset: 12 }]
    };
    five.platforms.push(rect('lift-block', 426, 324, 36, 36),
      Object.assign(rect('upper-pusher', 402, 84, 12, 12), { alive: false }),
      rect('door-base', 606, 396, 36, 36));
    five.moversStartOnInput = true;
    five.referenceDecorations = maps.fiveDetails.map(function (q) {
      return Object.assign({}, q, { visibleWhen: q.x < 300 ? { inputStarted: false } :
        { entity: 'lift-block', axis: 'y', min: 108.001 } });
    }).concat(maps.fiveTopRetracted.map(function (q) {
      return Object.assign({}, q, { visibleWhen: { entity: 'lift-block', axis: 'y', max: 108 } });
    }));
    five.route = [
      { jump: true, untilEntity: { id: 'lift-block', axis: 'y', to: 108, compare: 'lte' } },
      { for: 0.4 },
      { run: 'right', untilEntity: { id: 'lift-block', to: 606, compare: 'gte' } },
      { for: 0.4 },
      { run: 'left', untilEntity: { id: 'lift-block', to: 570, compare: 'lte' } },
      { for: 3 }
    ];
    replace(levels, five);
  }
  if (typeof module === 'object' && module.exports) module.exports = appendPartTwoGrid;
  else root.appendPartTwoGrid = appendPartTwoGrid;
})(typeof globalThis !== 'undefined' ? globalThis : this);

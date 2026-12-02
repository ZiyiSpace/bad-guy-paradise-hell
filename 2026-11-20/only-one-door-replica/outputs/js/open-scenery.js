/* 开放构图：只拆除已审查的无用围墙；必要机关与接触面保持原样。 */
(function (root) {
  'use strict';
  // These sides have no contact along the complete original solution. Removal
  // also requires a static adjacent floor, no mounted hazard and no event use.
  var SIDES = {
    '1-1-2': 'room-left|room-right',
    '1-1-3': 'room-left|room-right',
    '1-1-4': 'room-left|room-right',
    '1-1-5': 'room-left|room-right',
    '1-2-1': 'p1|p2', '1-2-2': 'p1|p2', '1-2-3': 'p2',
    '1-3-1': 'room-left|room-right', '1-3-2': 'room-left|room-right',
    '1-3-3': 'room-left|room-right', '1-3-4': 'room-left', '1-3-5': 'room-left',
    '1-5-1': 'p1|p2', '1-5-4': 'p1|p2', '1-5-5': 'p1|p2',
    '1-6-1': 'left-wall|right-wall', '1-6-2': 'left-wall|right-wall',
    '1-6-3': 'left-wall|right-wall', '1-6-4': 'left-wall|right-wall',
    '1-6-5': 'left-wall|right-wall',
    '1-9-1': 'room-left', '1-9-2': 'room-left|room-right', '1-9-4': 'room-right',
    '1-10-1': 'room-left|room-right', '1-10-2': 'room-right',
    '1-10-4': 'room-left', '1-10-5': 'room-left|room-right',
    '1-11-1': 'p1|p2', '1-11-2': 'p1|p2', '1-11-3': 'p1|p2',
    '1-13-1': 'left-wall|right-wall', '1-13-2': 'left-wall|right-wall',
    '1-13-3': 'left-wall', '1-13-4': 'left-wall|right-wall',
    '1-13-5': 'left-wall|right-wall',
    '1-14-2': 'left-wall', '1-14-4': 'left-wall',
    '1-14-5': 'left-wall|right-wall', '1-15-4': 'left-wall',
    '1-16-4': 'left-wall|right-wall',
    '2-1-1': 'left-wall|right-wall', '2-1-3': 'left-wall|right-wall',
    '2-2-1': 'left-wall|right-wall', '2-2-2': 'left-wall|right-wall',
    '2-2-3': 'left-wall|right-wall', '2-2-4': 'left-wall', '2-3-1': 'left-wall',
    '2-4-1': 'right-wall', '2-4-4': 'right-wall',
    '2-5-1': 'left-boundary|right-boundary', '2-5-2': 'left-boundary|right-boundary',
    '2-5-3': 'left-boundary|right-boundary', '2-5-5': 'left-boundary|right-boundary',
    '2-6-5': 'right-wall', '2-8-2': 'left-wall|right-wall',
    '2-8-4': 'right-wall', '2-8-5': 'left-wall|right-wall', '2-9-2': 'wall-left',
    '2-10-2': 'left-wall|right-wall', '2-11-1': 'left-wall|right-wall',
    '3-1-1': 'room-right', '3-1-4': 'right-wall',
    '3-2-1': 'room-left|room-right', '3-2-2': 'room-left|room-right',
    '3-2-3': 'room-left|room-right', '3-2-5': 'left-wall|right-wall',
    '3-3-1': 'left-wall|right-wall', '3-3-2': 'right-wall', '3-3-3': 'left-wall',
    '3-3-5': 'left-wall|right-wall', '3-9-1': 'left-wall|right-wall',
    '3-9-2': 'left-wall|right-wall', '3-11-3': 'right-wall',
    '3-11-4': 'left-wall|right-wall', '3-12-2': 'left-wall', '3-12-5': 'left-wall',
    '3-13-3': 'left-wall', '3-14-2': 'room-left|room-right',
    '3-16-1': 'left-wall|right-wall'
  };
  // Required overhead masses use a continuous, quiet ceiling material. The
  // former bottom beam + end piers exposed sky inside an impassable collider.
  var CEILINGS = {
    '1-2-1': 'p3', '1-2-5': 'p3', '1-9-2': 'p3', '1-9-4': 'p3',
    '1-10-4': 'room-ceiling', '2-3-4': 'ceiling', '2-11-1': 'roof',
    '3-3-2': 'ceiling', '3-6-2': 'ceiling', '3-6-5': 'roof',
    '3-7-3': 'upper-fill', '3-11-3': 'ceiling',
    '3-12-1': 'ceiling-left|ceiling-right'
  };
  // Independently audited upper starting assemblies. Lower routes stay in
  // place; translate the spawn, ledges and mounted mechanisms together.
  var TOP_STARTS = {
    '2-11-1': { dy: -108, platforms: ['roof', 'upper-end-roof', 'spawn-ledge'] },
    '3-3-2': { dy: -144, platforms: ['ceiling', 'upper-floor', 'pushing-column', 'small-bump'],
      spikes: ['column-barbs', 'upper-spike'], pits: ['upper-opening'] }
  };
  function listed(table, level, id) {
    return (table[level.id] || '').split('|').indexOf(id) >= 0;
  }
  function dynamic(p) {
    return p.motion || p.crumble || p.touchCrumble || p.falling || p.pushable ||
      p.companion || p.blink || p.oneWay || p.bouncePower || p.revealOnHead ||
      p.concealed || p.solid === false || p.alive === false;
  }
  function apply(levels) {
    levels.forEach(function (level) {
      var W = level.width || 960, H = level.height || 540;
      var original = level.platforms || [], removed = [], additions = [], ceilings = {};
      var other = Object.assign({}, level);
      delete other.platforms; delete other.reference; delete other.referencePlatformPixels;
      delete other.referencePlatformHeights; delete other.referenceActorPixels;
      var refs = JSON.stringify(other);
      var special = level.flight || level.jetpack || level.verticalScroll || level.horizontalScroll ||
        level.gravity === -1 || level.gravityDir === -1 || level.gravityAxis === 'x' ||
        level.gravityFlip || level.downwardJump || level.physicsCycle || level.airJumps ||
        level.playerOrbit || level.gridMovement || level.automaticBounce ||
        (level.pads || []).length || (level.portals || []).length || (level.launchPads || []).length ||
        (level.events || []).some(function (e) {
          return (e.actions || []).some(function (a) {
            return /gravity|jetpack|physics|rotate|flight|launch|bounce/i.test(a.type);
          });
        });
      var hazards = [].concat(level.spikes || [], level.saws || [], level.crushers || []);
      function protectedSolid(p) {
        return dynamic(p) || refs.indexOf(JSON.stringify(p.id)) >= 0 ||
          level.referencePlatformPixels && level.referencePlatformPixels[p.id];
      }
      function mounted(p) {
        return hazards.some(function (h) {
          return h.x < p.x + p.w && h.x + (h.w || h.r || 0) > p.x &&
            Math.abs(h.y - p.y - p.h) < 10 ||
            h.y < p.y + p.h && h.y + (h.h || h.r || 0) > p.y &&
            (Math.abs(h.x - p.x - p.w) < 10 || Math.abs(h.x + (h.w || 0) - p.x) < 10);
        });
      }
      original.forEach(function (p) {
        if (protectedSolid(p) || special) return;
        var side = p.y <= 0 && p.h >= H * 0.7 && (p.x <= 0 || p.x + p.w >= W);
        if (side && listed(SIDES, level, p.id) && !mounted(p)) {
          var left = p.x <= 0;
          var supports = original.filter(function (q) {
            return q !== p && !dynamic(q) && q.y > 100 && q.y < H &&
              q.y + q.h >= H && (!q.kind || q.kind === 'floor') &&
              refs.indexOf(JSON.stringify(q.id)) < 0 &&
              !(level.referencePlatformPixels && level.referencePlatformPixels[q.id]) &&
              Math.abs((left ? q.x : q.x + q.w) - (left ? p.x + p.w : p.x)) < 0.01;
          });
          if (supports.length) {
            var floor = supports.sort(function (a, b) { return a.y - b.y; })[0];
            additions.push({ id: 'open-edge-' + p.id, x: p.x, y: floor.y,
              w: p.w, h: H - floor.y, kind: 'floor' });
            removed.push(p.id);
          }
        } else if (p.y <= 0 && p.h >= 48 && p.w >= W * 0.35 && p.y + p.h < H * 0.75) {
          var bottom = p.y + p.h;
          var supportsBelow = original.filter(function (q) {
            return q !== p && !q.concealed && q.solid !== false &&
              q.y >= bottom && q.y < H && q.w > 10;
          });
          var minTop = supportsBelow.length ? Math.min.apply(null,
            supportsBelow.map(function (q) { return q.y; })) : H;
          var physics = level.physics || {};
          var minHead = minTop - (physics.playerH || 29) -
            Math.pow(physics.jumpSpeed || 565, 2) / (2 * (physics.gravity || 3200));
          if (!mounted(p) && minHead > bottom + 5) removed.push(p.id);
          else if (listed(CEILINGS, level, p.id)) ceilings[p.id] = true;
        }
      });
      level.platforms = original.filter(function (p) { return removed.indexOf(p.id) < 0; }).concat(additions);
      var top = TOP_STARTS[level.id];
      if (top) {
        level.spawn.y += top.dy;
        level.platforms.forEach(function (p) {
          if (top.platforms.indexOf(p.id) >= 0) p.y += top.dy;
        });
        (level.spikes || []).forEach(function (s) {
          if ((top.spikes || []).indexOf(s.id) >= 0) s.y += top.dy;
        });
        (level.pits || []).forEach(function (p) {
          if ((top.pits || []).indexOf(p.id) < 0) return;
          p.y += top.dy;
          if (p.bottom !== undefined) p.bottom += top.dy;
        });
        // This upper-room condition belongs to the translated pushing column.
        // Keep the lower exit-saw trigger at its original y=327.
        if (level.id === '3-3-2') level.events[1].when.yLt += top.dy;
      }
      level.openScenery = { version: 2, removed: removed, edgeFloors: additions.map(function (p) {
        return p.id;
      }), beams: {}, ceilings: ceilings, topStart: top ? {
        dy: top.dy, platforms: top.platforms.slice(), spikes: (top.spikes || []).slice(),
        pits: (top.pits || []).slice()
      } : null };
    });
  }
  if (typeof module === 'object' && module.exports) module.exports = apply;
  else root.applyOpenScenery = apply;
})(typeof globalThis !== 'undefined' ? globalThis : this);

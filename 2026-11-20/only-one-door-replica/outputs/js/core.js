/*
 * 《只有一道门》复刻原型 — 物理与关卡运行时
 * 纯数据驱动：关卡数据见 levels.js，本文件不含任何具体关卡。
 * 同时支持浏览器（window.OODCore）与 Node（module.exports），便于跑无头验收。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OODCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VIEW_W = 960;
  var VIEW_H = 540;

  var PLAYER_W = 22;
  var PLAYER_H = 34;

  var GRAVITY = 1600;
  var MAX_FALL = 980;
  var RUN_SPEED = 236;
  var ACCEL_GROUND = 2800;
  var ACCEL_AIR = 1900;
  var FRICTION_GROUND = 3400;
  var FRICTION_AIR = 420;
  var JUMP_V = 565;
  var COYOTE = 0.095;
  var BUFFER = 0.13;
  var PROJECTILES = typeof module === 'object' && module.exports ?
    require('./projectiles.js') : globalThis.OODProjectiles;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function approach(v, target, step) {
    if (v < target) return Math.min(v + step, target);
    if (v > target) return Math.max(v - step, target);
    return target;
  }
  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function rotorVertices(body, previous) {
    var angle = (previous ? body.previousAngle : body.angle) * Math.PI / 180;
    var cx = previous ? body.previousX : body.x, cy = previous ? body.previousY : body.y;
    var c = Math.cos(angle), s = Math.sin(angle);
    return [[-body.w / 2, -body.h / 2], [body.w / 2, -body.h / 2],
      [body.w / 2, body.h / 2], [-body.w / 2, body.h / 2]].map(function (v) {
      return { x: cx + v[0] * c - v[1] * s, y: cy + v[0] * s + v[1] * c };
    });
  }
  function rotorSupports(body) {
    var slope = Math.abs(((body.angle + 90) % 180 + 180) % 180 - 90);
    return body.carryMaxSlope === undefined || slope <= body.carryMaxSlope;
  }
  function polygonContact(rect, vertices) {
    var axes = [{ x: 1, y: 0 }, { x: 0, y: 1 }], best = null;
    for (var i = 0; i < vertices.length; i++) {
      var a = vertices[i], b = vertices[(i + 1) % vertices.length];
      var len = Math.hypot(b.x - a.x, b.y - a.y);
      axes.push({ x: -(b.y - a.y) / len, y: (b.x - a.x) / len });
    }
    var corners = [{ x: rect.x, y: rect.y }, { x: rect.x + rect.w, y: rect.y },
      { x: rect.x + rect.w, y: rect.y + rect.h }, { x: rect.x, y: rect.y + rect.h }];
    for (var j = 0; j < axes.length; j++) {
      var n = axes[j], pa = vertices.map(function (v) { return v.x * n.x + v.y * n.y; });
      var pb = corners.map(function (v) { return v.x * n.x + v.y * n.y; });
      var al = Math.min.apply(null, pa), ar = Math.max.apply(null, pa);
      var bl = Math.min.apply(null, pb), br = Math.max.apply(null, pb);
      if (ar <= bl + 1e-7 || br <= al + 1e-7) return null;
      var distance = Math.abs(al - br) < Math.abs(ar - bl) ? al - br : ar - bl;
      if (!best || Math.abs(distance) < best.depth)
        best = { x: n.x * distance, y: n.y * distance, depth: Math.abs(distance) };
    }
    return best;
  }
  function polygonTop(vertices, x) {
    var ys = [];
    for (var i = 0; i < vertices.length; i++) {
      var a = vertices[i], b = vertices[(i + 1) % vertices.length];
      if (Math.abs(b.x - a.x) < 1e-8 || x < Math.min(a.x, b.x) || x > Math.max(a.x, b.x)) continue;
      ys.push(a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x));
    }
    return ys.length ? Math.min.apply(null, ys) : null;
  }
  function circleRect(cx, cy, r, rect) {
    var nx = clamp(cx, rect.x, rect.x + rect.w);
    var ny = clamp(cy, rect.y, rect.y + rect.h);
    var dx = cx - nx, dy = cy - ny;
    return dx * dx + dy * dy < r * r;
  }
  function outlineRect(contours, rect) {
    var corners = [[rect.x, rect.y], [rect.x + rect.w, rect.y],
      [rect.x + rect.w, rect.y + rect.h], [rect.x, rect.y + rect.h]];
    function cross(a, b, c) {
      return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    }
    for (var k = 0; k < corners.length; k++) {
      var corner = corners[k], inside = false;
      for (var contour = 0; contour < contours.length; contour++) {
        var vertices = contours[contour];
        for (var i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
          var a = vertices[j], b = vertices[i];
          if (a[0] > rect.x && a[0] < rect.x + rect.w &&
              a[1] > rect.y && a[1] < rect.y + rect.h) return true;
          if ((a[1] > corner[1]) !== (b[1] > corner[1]) &&
              corner[0] < (b[0] - a[0]) * (corner[1] - a[1]) / (b[1] - a[1]) + a[0])
            inside = !inside;
          var edge = corners[(k + 1) % 4];
          if (cross(a, b, corner) * cross(a, b, edge) < 0 &&
              cross(corner, edge, a) * cross(corner, edge, b) < 0) return true;
        }
      }
      if (inside) return true;
    }
    return false;
  }
  function cloneMotion(m, ent) {
    if (!m) return null;
    var axis = m.axis || 'x';
    var start = ent[axis];
    var out = {
      axis: axis,
      speed: m.speed || 120,
      acceleration: m.acceleration || 0,
      maxSpeed: m.maxSpeed === undefined ? Infinity : m.maxSpeed,
      to: (m.to === undefined ? start : m.to),
      origin: m.from === undefined ? start : m.from,
      from: m.from,
      target: (m.to === undefined ? start : m.to),
      pingpong: !!m.pingpong,
      loop: !!m.loop,
      endWait: m.endWait || 0,
      wait: 0,
      active: !!m.auto,
      delay: m.delay || 0,
      curve: m.curve || null,
      period: m.period || 1,
      phase: m.phase || 0,
      elapsed: 0,
      min: m.min,
      max: m.max,
      firstFall: m.firstFall || null
    };
    if (m.auto && m.delay) {
      out.active = false;
      out.delay = m.delay;
    }
    return out;
  }

  function stepMover(ent, dt, motion) {
    if (!motion && ent.parallelMotion) stepMover(ent, dt, ent.parallelMotion);
    var m = motion || ent.motion;
    if (!m) return;
    if (m.delay > 0) {
      m.delay -= dt;
      if (m.delay > 0) return;
      m.active = true;
    }
    if (!m.active) return;
    if (m.curve === 'bounce') {
      m.elapsed += dt;
      var bounceTime = m.elapsed;
      if (m.firstFall) {
        var fallDuration = (m.max - m.firstFall.from) / m.firstFall.speed;
        if (bounceTime < fallDuration) {
          ent[m.axis] = m.firstFall.from + m.firstFall.speed * bounceTime;
          return;
        }
        // Some first-contact reference sequences pause at the floor before
        // entering the repeating arc. Ordinary bounce motions keep zero hold.
        var contactHold = m.firstFall.hold || 0;
        if (bounceTime < fallDuration + contactHold) {
          ent[m.axis] = m.max;
          return;
        }
        bounceTime -= fallDuration + contactHold;
      }
      var phase = ((bounceTime / m.period + m.phase) % 1 + 1) % 1;
      ent[m.axis] = m.min + (m.max - m.min) * Math.pow(2 * phase - 1, 2);
      return;
    }
    if (m.wait > 0) { m.wait -= dt; return; }
    var axis = m.axis;
    var cur = ent[axis];
    var target = m.target;
    var delta = target - cur;
    if (m.acceleration) m.speed = Math.min(m.maxSpeed, Math.max(0, m.speed + m.acceleration * dt));
    var step = m.speed * dt;
    if (Math.abs(delta) <= step) {
      ent[axis] = target;
      if (m.loop) {
        ent[axis] = m.origin;
        m.target = m.to;
      } else if (m.pingpong) {
        m.target = (Math.abs(target - m.to) < 0.001) ? m.origin : m.to;
        m.wait = m.endWait;
      } else {
        m.active = false;
      }
    } else {
      ent[axis] = cur + (delta > 0 ? step : -step);
    }
  }

  function Runtime(level) {
    this.level = level;
    this.reset();
  }

  Runtime.prototype.reset = function () {
    var L = this.level;
    this.width = L.width || VIEW_W;
    this.height = L.height || VIEW_H;
    this.top = L.minY === undefined ? 0 : L.minY;
    this.time = 0;
    this.cameraOffsetX = 0;
    this.cameraOffsetY = L.verticalScroll && Number.isFinite(L.verticalScroll.initialOffset) ?
      L.verticalScroll.initialOffset : 0;
    this.motionStarted = !L.moversStartOnInput;
    this.jetpack = !!L.jetpack;
    this.status = 'playing';
    this.statusT = 0;
    this.invert = !!L.startInvert;
    this.prevJump = false;
    this.droppedSurface = null;
    this.spikeWave = { offset: 0, direction: 0 };
    this.platformTrain = { active: false, offset: 0, direction: -1, reversedAt: null };
    this.pending = [];
    this.particles = [];
    this.sfx = [];
    // Presentation-only state; reset along with the room, never used by collisions.
    this.mechanismFX = L.hellOriginal && ['1-3-5','1-4-2','1-5-2','1-6-3'].indexOf(L.id) >= 0 ? {} : null;
    this.toast = null;
    this.shakePower = 0;
    this.shakeTime = 0;
    this.shakeTotal = 0;
    this.deathCause = '';
    this.gravityDir = L.gravity === -1 ? -1 : 1;
    this.gravityAxis = 'y';
    this.gravityFlips = 0;
    this.physicsCycleIndex = null;
    this.airJumps = L.airJumps || 0;
    // Opt-in resource: only an accepted jump consumes a charge. Reset per attempt.
    this.jumpsRemaining = L.jumpBudget === undefined ? null : L.jumpBudget;
    this.airJumpsUsed = 0;
    this.playerOrbit = L.playerOrbit ? Object.assign({ active: false, angle: Math.PI, speed: 0 },
      L.playerOrbit) : null;
    this.flight = { active: false, direction: L.flight && L.flight.direction || 1,
      turns: 0, flaps: 0, rate: 1, targetRate: 1, slowdown: 0 };
    this.wrap = L.wrap ? Object.assign({}, L.wrap) : null;
    this.wrapCounts = { x: 0, y: 0 };
    this.padCd = 0;
    this.lastBounce = null;
    this.automaticBounce = L.automaticBounce ? {
      height: L.automaticBounce.height, delay: L.automaticBounce.delay || 0,
      landedAt: null, count: 0
    } : null;
    this.lastPortal = null;
    this.portalTransit = null;
    this.portalGroupUses = {};
    this.gridStep = { target: null, wait: 0, elapsed: 0 };
    this.shapeTween = null;
    this.currentInput = {};
    this.previousInput = {};
    var physics = L.physics || {};
    this.physics = {
      runSpeed: physics.runSpeed || RUN_SPEED,
      airSpeed: physics.airSpeed,
      jumpSpeed: physics.jumpSpeed || JUMP_V,
      gravity: physics.gravity || GRAVITY,
      maxFall: physics.maxFall || MAX_FALL,
      maxRise: physics.maxRise || physics.maxFall || MAX_FALL,
      jetpackThrust: physics.jetpackThrust,
      acceleration: physics.acceleration || 0,
      friction: physics.friction || 0,
      airFriction: physics.airFriction
    };

    this.forcedRun = null;
    this.wallState = L.hellWallJump ? {count:0,lastId:null,chainWall:null,lockUntil:0,away:0,slideTime:0} : null;
    this.player = {
      x: L.spawn.x,
      y: L.spawn.y,
      w: physics.playerW || PLAYER_W,
      h: physics.playerH || PLAYER_H,
      vx: 0,
      vy: 0,
      onGround: false,
      groundId: null,
      face: 1,
      coyote: 0,
      buffer: 0,
      jumpCut: false,
      flightGravity: 0,
      surfaceTransit: null,
      runT: 0,
      landT: 0,
      size: 'normal'
    };
    var basePlayer = this.player;
    this.players = (L.actors || [L.spawn]).map(function (actor) {
      return Object.assign({}, basePlayer, {
        x: actor.x, y: actor.y, inputDirection: actor.inputDirection || 1,
        physics: Object.assign({}, actor.physics || {}),
        entryPassThrough: (actor.entryPassThrough || []).slice()
      });
    });
    this.player = this.players[0];
    this.playerStates = this.players.map(function () {
      return {airJumpsUsed: 0, currentInput: {}, previousInput: {}};
    });
    this.multiActorStepping = false;
    this.echoHistory = L.echoDelay ? [] : null;
    this.deathActorIndex = null;

    var self = this;
    this.platforms = (L.platforms || []).map(function (p) {
      var o = {
        id: p.id || ('p' + Math.random().toString(36).slice(2, 7)),
        x: p.x, y: p.y, w: p.w, h: p.h,
        kind: p.kind || 'floor',
        settleAfterWin: !!p.settleAfterWin,
        pushable: !!p.pushable,
        pushVx: 0, pushVy: 0, pushGrounded: false,
        pushFriction: p.pushFriction === undefined ? 800 : p.pushFriction,
        pushAirFriction: p.pushAirFriction || 0,
        pushGravity: p.pushGravity,
        pushMinX: p.pushMinX, pushMaxX: p.pushMaxX,
        companion: p.companion ? Object.assign({}, p.companion) : null,
        oneWay: !!p.oneWay,
        topContactStep: p.topContactStep || 0,
        carryX: p.carryX !== false,
        dropSurface: !!p.dropSurface,
        bouncePower: p.bouncePower || 0,
        bounceCount: 0,
        solid: p.solid !== false,
        alive: p.alive !== false,
        concealed: !!p.concealed,
        revealOnHead: !!p.revealOnHead,
        crumble: !!p.crumble,
        touchCrumble: p.touchCrumble || 0,
        blink: p.blink || null,
        armed: false,
        crumbleTimer: 0,
        falling: false,
        fallVy: 0,
        alpha: 1,
        shake: 0,
        dx: 0, dy: 0,
        fadeTo: 1,
        motion: cloneMotion(p.motion, p)
      };
      return o;
    });

    this.rotors = (L.rotors || []).map(function (r) {
      var body = { id: r.id, x: r.x, y: r.y, w: r.w, h: r.h, angle: r.angle || 0,
        previousX: r.x, previousY: r.y, previousAngle: r.angle || 0,
        solid: r.solid !== false, alive: r.alive !== false, alpha: 1, hazardous: !!r.hazardous,
        carryMaxSlope: r.carryMaxSlope, slopeDrift: r.slopeDrift || 0 };
      if (r.pivot) {
        body.pivot = { x: r.pivot.x, y: r.pivot.y };
        var initialAngle = -body.angle * Math.PI / 180;
        var offsetX = r.x - r.pivot.x, offsetY = r.y - r.pivot.y;
        body.pivotOffset = { x: offsetX * Math.cos(initialAngle) - offsetY * Math.sin(initialAngle),
          y: offsetX * Math.sin(initialAngle) + offsetY * Math.cos(initialAngle) };
      }
      body.motion = cloneMotion(r.motion, body);
      body.vertices = rotorVertices(body);
      return body;
    });
    this.ramps = (L.ramps || []).map(function (r) {
      var body = { id: r.id, x: r.x, originX: r.x, y: r.y || 0, w: r.w, y0: r.y0, y1: r.y1,
        alive: r.alive !== false, projectRun: !!r.projectRun, projectLength: !!r.projectLength,
        projectDownhill: !!r.projectDownhill, carryX: r.carryX === undefined ? 1 : r.carryX,
        inheritVelocity: !!r.inheritVelocity,
        dx: 0, dy: 0 };
      body.motion = cloneMotion(r.motion, body);
      return body;
    });
    this.pits = (L.pits || []).map(function (p, i) {
      return {
        id: p.id || ('h' + (i + 1)), top: p.y, topTarget: p.y,
        left: p.x, right: p.x + p.w, bottom: p.open === false ? p.y : (p.bottom || self.height + 80),
        enabled: p.open !== false, leftTarget: p.x, rightTarget: p.x + p.w,
        bottomTarget: p.open === false ? p.y : (p.bottom || self.height + 80),
        edgeSpeed: p.speed || 360, depthSpeed: p.depthSpeed || 1400
      };
    });

    this.spikes = (L.spikes || []).map(function (s) {
      var o = {
        id: s.id,
        x: s.x, y: s.y, w: s.w, h: s.h || 26,
        dir: s.dir || 'up',
        rise: s.hidden ? 0 : 1,
        state: s.hidden ? 'hidden' : 'up',
        enabled: s.enabled !== false,
        lethal: s.lethal !== false,
        visible: s.visible !== false,
        baseY: s.y,
        collisionBox: s.collisionBox || null,
        collisionPixels: s.collisionPixels || null,
        blink: s.blink || null,
        motion: cloneMotion(s.motion, s)
      };
      return o;
    });

    this.blocks = (L.blocks || []).map(function (b) {
      return {
        id: b.id,
        x: b.x, y: b.y, w: b.w, h: b.h,
        kind: b.kind || 'pillar',
        motion: cloneMotion(b.motion, b)
      };
    });

    this.saws = (L.saws || []).map(function (s) {
      return {
        id: s.id,
        x: s.x, y: s.y, r: s.r || 21,
        alive: s.alive !== false,
        lethal: s.lethal !== false,
        support: !!s.support,
        supportInset: s.supportInset || 0,
        supportWidth: s.supportWidth || 1.64,
        supportRisingJump: !!s.supportRisingJump,
        push: !!s.push,
        pushRadius: s.pushRadius || s.r || 21,
        hubSize: s.hubSize || 6,
        collisionScale: s.collisionScale === undefined ? 0.82 : s.collisionScale,
        round: !!s.round,
        star: !!s.star,
        bladeVertices: s.bladeVertices || null,
        bladeContours: s.bladeContours || null,
        spinSpeed: s.spinSpeed === undefined ? 9 : s.spinSpeed,
        spin: s.initialSpin || 0,
        orbit: s.orbit ? Object.assign({ elapsed: 0 }, s.orbit) : null,
        bounceSurface: s.bounceSurface || null,
        ballMotion: s.ballMotion ? Object.assign({ vx: 0, vy: 0, contacts: 0 }, s.ballMotion) : null,
        follow: s.follow || null,
        trajectory: s.trajectory ? Object.assign({ elapsed: 0, active: false }, s.trajectory) : null,
        dx: 0, dy: 0,
        motion: cloneMotion(s.motion, s),
        parallelMotion: cloneMotion(s.bounce, s)
      };
    });

    this.crushers = (L.crushers || []).map(function (c) {
      return {
        id: c.id,
        x: c.x, y: c.y, w: c.w, h: c.h,
        alive: c.alive !== false,
        spiked: !!c.spiked,
        motion: cloneMotion(c.motion, c)
      };
    });

    this.fallingBodies = (L.fallingBodies || []).map(function (b) {
      return Object.assign({}, b, { state: 'waiting', alive: false, dx: 0, dy: 0,
        oneWay: true, movingSupport: true, solid: !!b.retain, alpha: 1,
        collisionX: b.x, collisionY: b.y, kind: 'falling-body' });
    });
    this.shards = [];
    PROJECTILES.init(this);

    var d = L.door;
    this.door = {
      id: d.id || null,
      x: d.x, y: d.y, w: d.w || 46, h: d.h || 66,
      hidden: !!d.hidden,
      locked: !!d.locked,
      color: d.color, label: d.label,
      alpha: d.hidden ? 0 : 1,
      openT: 0,
      flee: d.flee || null,
      orbit: d.orbit ? Object.assign({ elapsed: 0 }, d.orbit) : null,
      motion: cloneMotion(d.motion, d) || {
        axis: 'x', speed: 140, origin: d.x, to: d.x, target: d.x,
        pingpong: false, loop: false, endWait: 0, wait: 0, active: false, delay: 0
      }
    };
    this.door.parallelMotion = cloneMotion(d.bounce, d);

    this.pickups = (L.pickups || []).map(function (k) {
      return {
        id: k.id, x: k.x, y: k.y, w: k.w || 24, h: k.h || 30,
        kind: k.kind || 'key', used: false, trap: !!k.trap,
        drawRadius: k.drawRadius || 6, actions: k.actions || [],
        hidden: !!k.hidden, motion: cloneMotion(k.motion, k)
      };
    });

    this.pads = (L.pads || []).map(function (k) {
      return {
        id: k.id, x: k.x, y: k.y, w: k.w || 70, h: k.h || 14,
        power: k.power || 800, cooldown: 0, flightGravity: k.flightGravity || 0,
        spring: !!k.spring, baseH: k.baseH || 0, barW: k.barW || k.w || 70,
        requiresJump: !!k.requiresJump,
        compressionTime: k.compressionTime || 0.08, compression: 0,
        pressedAt: null, bounceCount: 0,
        alive: k.alive !== false, solid: k.solid !== false,
        dx: 0, dy: 0,
        baseX: k.x, baseDx: 0, baseAttached: true, baseTravel: k.baseTravel || null, baseMotion: null,
        motion: cloneMotion(k.motion, k)
      };
    });

    this.portals = (L.portals || []).map(function (k) {
      return {
        id: k.id, x: k.x, y: k.y, r: k.r || 24,
        to: k.to, cooldown: 0, spin: 0, uses: 0,
        hidden: !!k.hidden, enabled: k.enabled !== false,
        arrivals: k.arrivals || null, arrivalGroup: k.arrivalGroup || null,
        groupArrivals: k.groupArrivals || null, oneUse: !!k.oneUse,
        hideOnUse: !!k.hideOnUse, trap: !!k.trap,
        transitTime: k.transitTime || 0, topLeft: !!k.topLeft,
        square: !!k.square,
        actions: k.actions || [],
        motion: cloneMotion(k.motion, k)
      };
    });

    this.sensors = (L.sensors || []).map(function (k) {
      return {
        id: k.id, x: k.x, y: k.y, w: k.w || 44, h: k.h || 12,
        once: k.once !== false, fired: false, cooldown: 0,
        kind: k.kind || 'plate', actions: k.actions || [],
        hitBox: k.hitBox || null,
        face: k.face || null, hidden: !!k.hidden, enabled: k.enabled !== false,
        hideOnUse: !!k.hideOnUse, firedAt: null,
        resetOnLeave: !!k.resetOnLeave, touching: false,
        r: k.r || 8, attachTo: k.attachTo || null,
        attachBottom: !!k.attachBottom,
        offsetX: k.offsetX || 0, offsetY: k.offsetY || 0,
        motion: cloneMotion(k.motion, k)
      };
    });

    this.fakeDoors = (L.fakeDoors || []).map(function (k) {
      return {
        id: k.id, x: k.x, y: k.y, w: k.w || 46, h: k.h || 66,
        used: false, alpha: 1, usedAlpha: k.usedAlpha === undefined ? 0.22 : k.usedAlpha,
        actions: k.actions || []
      };
    });

    this.events = (L.events || []).map(function (e) {
      return { when: e.when || {}, actions: e.actions || [], fired: false };
    });

    // Local timeline: actual grounded displacement on a designated strip,
    // not input duration, drives bounded reversible object positions.
    var rails = L.timeRails || (L.timeRail ? [L.timeRail] : []);
    this.timeRails = rails.map(function(rail){
      return { value: clamp(rail.initial,0,1), lastX:self.player.x,
        lastGround:null, forward:0, backward:0 };
    });
    this.timeRail = this.timeRails[0] || null;
    if (this.timeRail) this.platforms.concat(this.spikes).forEach(function(e){
      self.positionTimeRail(e);
    });

    // Static phase groups are opt-in, and never mutate authored data.
    this.phaseState = L.jumpPhase ? { current: L.jumpPhase.initial === 'B' ? 'B' : 'A', pending: null, jumps: 0, switches: 0 } : null;
    if (this.phaseState) {
      var phaseGroups = L.jumpPhase.groups || {};
      this.platforms.concat(this.spikes).forEach(function(e) {
        if (phaseGroups[e.id] === 'A' || phaseGroups[e.id] === 'B') e.phaseGroup = phaseGroups[e.id];
      });
      this.applyJumpPhase(this.phaseState.current);
    }

    // Auto 动作在关卡开始时立即启用
    var all = this.movers();
    for (var i = 0; i < all.length; i++) {
      var m = all[i].motion;
      if (m && m.active && m.from === undefined) { m.origin = all[i][m.axis]; }
    }
    this.sfx.length = 0;
    this.stationaryPlayer = null;
    this.controlledDoor = null;
    if (L.controlDoor) {
      this.stationaryPlayer = this.player;
      this.player.onGround = true;
      this.controlledDoor = Object.assign({}, this.player, {
        x: this.door.x, y: this.door.y, w: this.door.w, h: this.door.h,
        onGround: false, groundId: null, coyote: 0
      });
    }
    self = this;
  };

  // Atomic phase change. Static solid groups must not overlap the actor when
  // activated. A blocked transition remains pending until the actor clears it.
  Runtime.prototype.applyJumpPhase = function (target) {
    var state = this.phaseState;
    if (!state) return false;
    var p = this.player;
    if (this.platforms.some(function(e){return e.phaseGroup === target && rectsOverlap(p,e);})) {
      state.pending = target;
      return false;
    }
    this.platforms.forEach(function(e){
      if (!e.phaseGroup) return;
      e.solid = e.phaseGroup === target;
      // The shared collision collector rejects alpha <= .12; restore it atomically.
      e.alpha = e.solid ? 1 : 0;
      e.fadeTo = e.alpha;
    });
    this.spikes.forEach(function(e){
      if (!e.phaseGroup) return;
      e.enabled = e.phaseGroup === target;
      e.rise = e.enabled ? 1 : 0;
      e.state = e.enabled ? 'up' : 'hidden';
    });
    if (state.current !== target) state.switches++;
    state.current = target;
    state.pending = null;
    var support = p.groundId && this.findById(p.groundId);
    if (support && support.phaseGroup && !support.solid) {
      p.onGround = false; p.groundId = null; p.coyote = 0;
    }
    return true;
  };

  Runtime.prototype.positionTimeRail = function (e) {
    if (!this.timeRail) return;
    var configs=this.level.timeRails || [this.level.timeRail];
    for(var i=0;i<configs.length;i++){
      var track=configs[i].tracks[e.id];
      if(!track)continue;
      var t=this.timeRails[i].value;
      if(track.x)e.x=track.x[0]+(track.x[1]-track.x[0])*t;
      if(track.y)e.y=track.y[0]+(track.y[1]-track.y[0])*t;
    }
  };

  Runtime.prototype.stepTimeRail = function () {
    if(!this.timeRail)return;
    var configs=this.level.timeRails || [this.level.timeRail],p=this.player;
    var ground=p.onGround?p.groundId:null;
    for(var i=0;i<configs.length;i++){
      var state=this.timeRails[i],cfg=configs[i];
      if(ground===cfg.surface && state.lastGround===cfg.surface){
        var dx=clamp(p.x,cfg.range[0],cfg.range[1])-clamp(state.lastX,cfg.range[0],cfg.range[1]);
        var next=clamp(state.value+dx/cfg.distance,0,1),change=next-state.value;
        if(change>0)state.forward+=change;
        if(change<0)state.backward-=change;
        state.value=next;
      }
      state.lastX=p.x;state.lastGround=ground;
    }
  };

  Runtime.prototype.movers = function () {
    return [].concat(this.platforms, this.ramps, this.rotors, this.spikes, this.blocks, this.saws, this.crushers, this.fallingBodies, this.launchPads,
      this.pickups, this.pads, this.portals, this.sensors, [this.door]);
  };

  Runtime.prototype.findById = function (id) {
    var list = this.movers().concat(this.sensors);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  };

  Runtime.prototype.solidPlatforms = function () {
    var out = [];
    for (var i = 0; i < this.platforms.length; i++) {
      var p = this.platforms[i];
      if (!(p.solid && p.alive && !p.falling && p.alpha > 0.12 && p.w > 0 && p.h > 0)) continue;
      var pieces = [p];
      for (var j = 0; j < this.pits.length; j++) {
        var h = this.pits[j], next = [];
        if (!h.enabled || h.bottom <= h.top || h.right <= h.left) continue;
        for (var k = 0; k < pieces.length; k++) {
          var q = pieces[k];
          var left = Math.max(q.x, h.left), right = Math.min(q.x + q.w, h.right);
          var top = Math.max(q.y, h.top), bottom = Math.min(q.y + q.h, h.bottom);
          if (left >= right || top >= bottom) { next.push(q); continue; }
          // 保留缺口四周的真实实体；缺口只切地面，不作为承载玩家的移动台。
          function part(x, y, w, height) {
            if (w > 0 && height > 0) next.push(Object.assign({}, q, { x: x, y: y, w: w, h: height }));
          }
          part(q.x, q.y, left - q.x, q.h);
          part(right, q.y, q.x + q.w - right, q.h);
          part(left, q.y, right - left, top - q.y);
          part(left, bottom, right - left, q.y + q.h - bottom);
        }
        pieces = next;
      }
      out = out.concat(pieces);
    }
    for (var n = 0; n < this.pads.length; n++) {
      var pad = this.pads[n];
      if (pad.spring && pad.alive && pad.solid && pad.baseH) {
        out.push({ id: pad.id + '-base', x: pad.baseX, y: pad.y, w: pad.w, h: pad.baseH, kind: 'spring' });
      }
    }
    this.fallingBodies.forEach(function (b) {
      if (!b.alive || !b.retain) return;
      var box = b.state === 'settled' ? b.restBox : b.fallBox;
      box = box || [3, 0, b.w - 6, b.h];
      out.push({ id: b.id, x: b.x + box[0], y: b.y + box[1], w: box[2], h: box[3],
        dy: b.dy, dx: b.dx, oneWay: b.state !== 'settled', movingSupport: true, kind: 'falling-body' });
    });
    return out;
  };

  Runtime.prototype.play = function (name) {
    this.sfx.push(name);
  };

  Runtime.prototype.queueAction = function (a, extraDelay) {
    var t = this.time + (a.delay || 0) + (extraDelay || 0);
    this.pending.push({ t: t, action: a });
  };

  Runtime.prototype.processPending = function () {
    for (var i = 0; i < this.pending.length; i++) {
      var p = this.pending[i];
      if (!p.done && p.t <= this.time) {
        p.done = true;
        this.runAction(p.action);
      }
    }
    this.pending = this.pending.filter(function (p) { return !p.done; });
  };

  Runtime.prototype.runAction = function (a) {
    if (PROJECTILES.action(this, a)) return;
    var self = this;
    var i, ent, list;
    switch (a.type) {
      case 'fallingStart':
        (a.ids || []).forEach(function (id) {
          var b = self.findById(id);
          if (b && b.state === 'waiting') { b.alive = true; b.state = 'falling'; b.startedAt = self.time; }
        });
        break;
      case 'gridMap':
        this.setGridMap(a.map);
        break;
      case 'collapse':
        (a.ids || []).forEach(function (id) {
          var p = self.findById(id);
          if (p && p.crumble !== false && !p.falling && !p.armed) {
            p.armed = true;
            p.crumbleTimer = a.hold === undefined ? 0.12 : a.hold;
            p.shake = 1;
          }
        });
        break;
      case 'drop':
        (a.ids || []).forEach(function (id) {
          var p = self.findById(id);
          if (p && !p.falling) {
            p.falling = true;
            p.solid = false;
            p.fallVy = 40;
            self.spawnDust(p.x + p.w / 2, p.y, 10);
            self.play('crumble');
            self.addShake(a.power || 4, 0.22);
          }
        });
        break;
      case 'hide':
        (a.ids || []).forEach(function (id) {
          var p = self.findById(id);
          if (p) { p.solid = false; p.alive = false; p.alpha = 0; if ('hidden' in p) p.hidden = true; if ('enabled' in p) p.enabled = false; }
        });
        break;
      case 'show':
        (a.ids || []).forEach(function (id) {
          var p = self.findById(id);
          if (p) { p.solid = true; p.alive = true; p.alpha = 1; p.falling = false; if ('hidden' in p) p.hidden = false; if ('enabled' in p) p.enabled = true; }
          if (p && a.reveal) p.concealed = false;
          if (p && p.resetOnLeave) { p.touching = false; p.fired = false; }
        });
        break;
      case 'spikeUp':
        (a.ids || []).forEach(function (id) {
          var s = self.findById(id);
          if (s && s.dir) {
            s.state = 'rising';
            s.rise = Math.max(s.rise, 0.001);
            self.play('spike');
          }
        });
        break;
      case 'spikeDown':
        (a.ids || []).forEach(function (id) {
          var s = self.findById(id);
          if (s) s.state = 'retracting';
        });
        break;
      case 'move':
        (a.ids || []).forEach(function (id) {
          var e = self.findById(id);
          if (!e) return;
          var axis = a.axis || (e.motion && e.motion.axis) || 'x';
          if (a.parallel && e.motion && axis !== e.motion.axis) {
            e.parallelMotion = cloneMotion({ axis: axis, to: a.to, speed: a.speed,
              acceleration: a.acceleration, maxSpeed: a.maxSpeed, auto: true }, e);
            return;
          }
          if (!e.motion) {
            e.motion = {
              axis: axis, speed: 120, origin: e[axis], to: e[axis],
              target: e[axis], pingpong: false, loop: false, endWait: 0,
              wait: 0, active: false, delay: 0, acceleration: 0, maxSpeed: Infinity
            };
          }
          e.motion.axis = axis;
          if (a.speed) e.motion.speed = a.speed;
          if (a.acceleration !== undefined) e.motion.acceleration = a.acceleration;
          if (a.maxSpeed !== undefined) e.motion.maxSpeed = a.maxSpeed;
          if (a.to !== undefined) e.motion.to = a.to;
          if (a.to !== undefined) e.motion.target = a.to;
          if (a.from !== undefined) e.motion.origin = a.from;
          if (a.wait !== undefined) e.motion.wait = a.wait;
          if (a.pingpong !== undefined) e.motion.pingpong = a.pingpong;
          e.motion.active = true;
        });
        break;
      case 'stop':
        (a.ids || []).forEach(function (id) {
          var e = self.findById(id);
          if (e && e.motion) { e.motion.active = false; e.motion.delay = 0; }
        });
        break;
      case 'position':
        (a.ids || []).forEach(function (id) {
          var e = self.findById(id);
          if (!e) return;
          if (a.x !== undefined) e.x = a.x;
          if (a.y !== undefined) e.y = a.y;
        });
        break;
      case 'platformResize':
        (a.ids || []).forEach(function (id) {
          var e = self.findById(id);
          if (e) {
            // A split can crop the initial extent before the remaining part
            // starts its centered tween. Apply it in this action so a queued
            // tween cannot replace the crop before the next physics tick.
            if (a.from !== undefined) e[a.axis || 'w'] = a.from;
            var key = e.resize && e.resize.axis !== (a.axis || 'w') ? 'parallelResize' : 'resize';
            e[key] = { to: a.to, axis: a.axis || 'w', speed: a.speed || 120,
              centered: !!a.centered, endAnchored: !!a.endAnchored, carry: a.carry !== false };
          }
        });
        break;
      case 'companionActivate':
        (a.ids || []).forEach(function (id) {
          var body = self.findById(id);
          if (body && body.companion) body.companion.active = true;
        });
        break;
      case 'bounceStart':
        (a.ids || []).forEach(function (id) {
          var e = self.findById(id);
          if (e && e.parallelMotion) e.parallelMotion.active = true;
        });
        break;
      case 'trajectoryStart':
        (a.ids || []).forEach(function (id) {
          var body = self.findById(id);
          if (body && body.trajectory) body.trajectory.active = true;
        });
        break;
      case 'jetpack':
        this.jetpack = a.enabled !== false;
        break;
      case 'sawResize':
        (a.ids || []).forEach(function (id) {
          var saw = self.saws.find(function (s) { return s.id === id; });
          if (saw) saw.radiusTween = { to: a.to, speed: a.speed || 120 };
        });
        break;
      case 'orbitStart':
        (a.ids || []).forEach(function (id) {
          var body = self.findById(id);
          if (body && body.orbit) body.orbit.active = true;
        });
        break;
      case 'orbitFall':
        (a.ids || []).forEach(function (id) {
          var body = self.findById(id);
          if (!body || !body.orbit) return;
          var orbit = body.orbit;
          orbit.phase += orbit.speed * orbit.elapsed;
          orbit.elapsed = 0;
          orbit.speed = 0;
          orbit.fall = { velocity: a.velocity || 0, gravity: a.gravity || 2000 };
        });
        break;
      case 'orbitRadius':
        (a.ids || []).forEach(function (id) {
          var saw = self.saws.find(function (s) { return s.id === id; });
          if (saw && saw.orbit) {
            if (a.speed) saw.orbit.radiusTween = { to: a.to, speed: a.speed };
            else saw.orbit.radius = a.to;
          }
        });
        break;
      case 'orbitCenter':
        (a.ids || []).forEach(function (id) {
          var saw = self.saws.find(function (s) { return s.id === id; });
          if (saw && saw.orbit) saw.orbit.centerTween = {
            x: a.x === undefined ? saw.orbit.x : a.x,
            y: a.y === undefined ? saw.orbit.y : a.y,
            speed: a.speed || 180
          };
        });
        break;
      case 'orbitSpeed':
        (a.ids || []).forEach(function (id) {
          var saw = self.saws.find(function (s) { return s.id === id; });
          if (saw && saw.orbit) {
            saw.orbit.phase += saw.orbit.speed * saw.orbit.elapsed;
            saw.orbit.elapsed = 0;
            saw.orbit.speed = a.speed;
          }
        });
        break;
      case 'physics':
        ['runSpeed', 'airSpeed', 'jumpSpeed', 'gravity', 'jetpackThrust', 'maxFall', 'maxRise', 'acceleration', 'friction', 'airFriction'].forEach(function (key) {
          if (a[key] !== undefined) self.physics[key] = a[key];
        });
        break;
      case 'jumpCharge':
        if(this.level.jumpChargeMax!==undefined && this.jumpsRemaining!==null){
          this.jumpsRemaining=clamp(this.jumpsRemaining+(a.delta||0),0,this.level.jumpChargeMax);
          if(a.refreshAir)this.airJumpsUsed=0;
        }
        break;
      case 'forcedRun':
        this.forcedRun = { direction: a.direction, speed: a.speed, untilX: a.untilX };
        break;
      case 'automaticBounce':
        if (this.automaticBounce) this.automaticBounce.height = a.height;
        break;
      case 'topologyContext':
        // Room-local, opt-in topology mutation; reset restores the data baseline.
        if (this.wrap && this.wrap.contextual && Number.isFinite(a.leftOffsetY)) {
          this.wrap.leftOffsetY = a.leftOffsetY;
          this.wrap.contextChanged = true;
        }
        break;
      case 'portalConfigure':
        (a.ids || []).forEach(function (id) {
          var portal = self.portals.find(function (q) { return q.id === id; });
          if (!portal) return;
          if (a.to !== undefined) portal.to = a.to;
          if (a.enabled !== undefined) portal.enabled = a.enabled;
          if (a.hidden !== undefined) portal.hidden = a.hidden;
        });
        break;
      case 'pitOpen':
      case 'pitMorph':
        this.pits.forEach(function (h) {
          if ((a.ids || []).indexOf(h.id) < 0) return;
          h.enabled = true;
          if (a.top !== undefined) h.topTarget = a.top;
          if (a.left !== undefined) h.leftTarget = a.left;
          if (a.right !== undefined) h.rightTarget = a.right;
          h.bottomTarget = a.bottom === undefined ? self.height + 80 : a.bottom;
          if (a.speed !== undefined) h.edgeSpeed = a.speed;
          if (a.depthSpeed !== undefined) h.depthSpeed = a.depthSpeed;
        });
        break;
      case 'doorMove':
        if (a.to !== undefined) this.door.motion.target = a.to;
        if (a.toY !== undefined) { this.door.motion.axis = 'y'; this.door.motion.target = a.toY; }
        if (a.speed) this.door.motion.speed = a.speed;
        this.door.motion.active = true;
        this.play('doormove');
        break;
      case 'doorHide':
        this.door.hidden = true;
        this.play('doorhide');
        break;
      case 'doorShow':
        this.door.hidden = false;
        this.play('doorshow');
        break;
      case 'doorResize':
        if (a.width !== undefined) this.door.w = a.width;
        if (a.height !== undefined) this.door.h = a.height;
        if (a.x !== undefined) this.door.x = a.x;
        if (a.y !== undefined) this.door.y = a.y;
        break;
      case 'doorLock':
        this.door.locked = true;
        break;
      case 'doorUnlock':
        this.door.locked = false;
        break;
      case 'invert':
        this.invert = !!a.on;
        this.play(this.invert ? 'invertOn' : 'invertOff');
        break;
      case 'resize':
        if (a.width !== undefined || a.height !== undefined) this.beginShapeTween(a);
        else this.resizePlayer(a.size);
        break;
      case 'gravity':
        this.setGravity(a.dir === -1 ? -1 : 1, a.axis);
        break;
      case 'sawGrow':
        (a.ids || []).forEach(function (id) {
          var s = self.findById(id);
          if (s && s.r !== undefined) {
            s.targetR = a.r || 34;
            s.growSpeed = a.speed || 45;
            self.play('sawgrow');
          }
        });
        break;
      case 'sawShrink':
        (a.ids || []).forEach(function (id) {
          var s = self.findById(id);
          if (s && s.r !== undefined) {
            s.targetR = a.r || 20;
            s.growSpeed = a.speed || 45;
          }
        });
        break;
      case 'doorFlee':
        this.door.flee = {
          range: a.range || 230,
          speed: a.speed || 110,
          minX: a.minX === undefined ? 20 : a.minX,
          maxX: a.maxX === undefined ? this.width - 70 : a.maxX
        };
        break;
      case 'toast':
        this.toast = { text: a.text || '', life: a.duration || 2.6, max: a.duration || 2.6 };
        break;
      case 'shake':
        this.addShake(a.power || 7, a.duration || 0.35);
        break;
      case 'kill':
        this.die(a.cause || 'trap');
        break;
      case 'finishCutscene':
        if ((this.level.mainlineEnding || this.level.secondFinaleEnding) && this.status === 'playing') {
          this.status = 'won';
          this.statusT = 0;
        }
        break;
      case 'spawnCrusher':
        this.crushers.push({
          id: a.id || ('c' + Date.now()),
          x: a.x, y: a.y, w: a.w || 60, h: a.h || 60,
          motion: a.motion ? cloneMotion(a.motion, a) : null
        });
        break;
      case 'speed':
        this.speedBoost = a.value || 1;
        break;
      case 'flightTurn':
        if (this.flight.active) {
          this.flight.direction = a.direction || -this.flight.direction;
          this.flight.turns++;
        }
        break;
      case 'flightSlow':
        this.flight.targetRate = a.to;
        this.flight.slowdown = a.speed;
        break;
      default:
        break;
    }
  };

  Runtime.prototype.addShake = function (power, duration) {
    this.shakePower = Math.max(this.shakePower, power);
    this.shakeTime = Math.max(this.shakeTime, duration);
    this.shakeTotal = Math.max(this.shakeTotal, duration);
  };

  var SIZE_MAP = {
    normal: [22, 34],
    short: [22, 18],
    tall: [16, 58],
    wide: [38, 18],
    tiny: [12, 12]
  };

  Runtime.prototype.overlapsSolid = function (rect) {
    var solids = this.solidPlatforms();
    for (var i = 0; i < solids.length; i++) {
      if (rectsOverlap(rect, solids[i])) return true;
    }
    return false;
  };

  // Opt-in entry bodies may start behind a solid. Once outside, normal contact
  // applies permanently; rendering continues to use the complete solid list.
  Runtime.prototype.ignoresEntryPlatform = function (platform) {
    if (this.player.surfaceTransit && this.player.surfaceTransit.id === platform.id) return true;
    var ids = this.player.entryPassThrough || [];
    var index = ids.indexOf(platform.id);
    if (index < 0) return false;
    if (rectsOverlap(this.player, platform)) return true;
    ids.splice(index, 1);
    return false;
  };

  Runtime.prototype.resizePlayer = function (size) {
    var p = this.player;
    var dims = SIZE_MAP[size] || SIZE_MAP.normal;
    var old = { x: p.x, y: p.y, w: p.w, h: p.h };
    var feet = this.gravityDir > 0 ? p.y + p.h : p.y;
    p.w = dims[0];
    p.h = dims[1];
    p.y = this.gravityDir > 0 ? feet - p.h : feet;
    var tryRects = [0, 10, -10, 20, -20, 32, -32];
    for (var i = 0; i < tryRects.length; i++) {
      p.y = (this.gravityDir > 0 ? feet - p.h : feet) + tryRects[i] * this.gravityDir;
      if (!this.overlapsSolid(p)) {
        p.size = size;
        p.onGround = false;
        p.groundId = null;
        p.vy = 0;
        p.jumpCut = false;
        this.play('resize');
        this.spawnDust(p.x + p.w / 2, p.y + (this.gravityDir > 0 ? p.h : 0), 8);
        return true;
      }
    }
    p.x = old.x; p.y = old.y; p.w = old.w; p.h = old.h;
    return false;
  };

  // Shape buttons change each axis independently without teleporting or stopping
  // the player. Screen measurements are provisional collision dimensions.
  Runtime.prototype.beginShapeTween = function (action) {
    var p = this.player;
    this.shapeTween = {
      fromW: p.w, fromH: p.h,
      toW: action.width === undefined ? p.w : action.width,
      toH: action.height === undefined ? p.h : action.height,
      duration: action.duration === undefined ? 0.5 : action.duration,
      elapsed: 0, anchor: action.anchor || 'feet-center',
      size: action.size || 'custom'
    };
    p.size = this.shapeTween.size;
    this.play('resize');
  };

  Runtime.prototype.stepShapeTween = function (dt) {
    var s = this.shapeTween;
    if (!s) return;
    var p = this.player, center = p.x + p.w / 2, right = p.x + p.w;
    var feet = this.gravityDir > 0 ? p.y + p.h : p.y;
    var head = p.y;
    s.elapsed += dt;
    var t = s.duration > 0 ? clamp(s.elapsed / s.duration, 0, 1) : 1;
    p.w = s.fromW + (s.toW - s.fromW) * t;
    p.h = s.fromH + (s.toH - s.fromH) * t;
    p.x = s.anchor === 'feet-right' ? right - p.w : center - p.w / 2;
    p.y = s.anchor === 'head-center' ? head : (this.gravityDir > 0 ? feet - p.h : feet);
    if (t === 1) this.shapeTween = null;
  };

  Runtime.prototype.setGravity = function (dir, axis) {
    axis = axis || 'y';
    if (dir === this.gravityDir && axis === this.gravityAxis) return;
    var p = this.player;
    if (axis !== this.gravityAxis) {
      var cx = p.x + p.w / 2, cy = p.y + p.h / 2;
      var w = p.w;
      p.w = p.h; p.h = w;
      p.x = cx - p.w / 2; p.y = cy - p.h / 2;
      p.vx = p.vy = 0;
    }
    this.gravityAxis = axis;
    this.gravityDir = dir;
    if (axis === 'y') p.vy = 0;
    else p.vx = 0;
    p.onGround = false;
    p.groundId = null;
    p.jumpCut = false;
    this.airJumpsUsed = 0;
    if (!this.level.gravityFlip) this.spawnDust(p.x + p.w / 2, p.y + p.h / 2, 12);
    this.play('gravity');
  };

  Runtime.prototype.spawnDust = function (x, y, n) {
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = 30 + Math.random() * 110;
      this.particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 40,
        r: 1.5 + Math.random() * 3,
        life: 0.45 + Math.random() * 0.35,
        max: 0.8,
        color: 'rgba(150,150,160,0.85)',
        gravity: 500
      });
    }
  };

  Runtime.prototype.spawnDeath = function () {
    var p = this.player;
    var colors = ['#ff5a5f', '#ffcf4a', '#f4f4f4', '#8b8f99'];
    for (var i = 0; i < 22; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = 80 + Math.random() * 260;
      this.particles.push({
        x: p.x + p.w / 2,
        y: p.y + p.h / 2,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 120,
        r: 2 + Math.random() * 4,
        life: 0.55 + Math.random() * 0.6,
        max: 1.15,
        color: colors[(Math.random() * colors.length) | 0],
        gravity: 900
      });
    }
  };

  Runtime.prototype.checkEvents = function (input) {
    var p = this.player;
    var cx = p.x + p.w / 2;
    for (var i = 0; i < this.events.length; i++) {
      var e = this.events[i];
      if (e.fired) continue;
      var w = e.when || {};
      var ok = true;
      if (w.x !== undefined) ok = ok && cx >= w.x;
      if (w.xLt !== undefined) ok = ok && cx <= w.xLt;
      if (w.time !== undefined) ok = ok && this.time >= w.time;
      if (w.pickupsCollected) ok = ok && this.pickups.every(function (pickup) {
        return pickup.trap || pickup.used;
      });
      if (w.input) ok = ok && !!(input && (typeof w.input === 'string' ?
        input[w.input] : (input.left || input.right || input.jump)));
      // Opt-in observation of a revealed platform, not an artificial input shortcut.
      if (w.revealed !== undefined) {
        var revealed = this.platforms.find(function (q) { return q.id === w.revealed; });
        ok = ok && !!revealed && revealed.alive && !revealed.concealed;
      }
      if (w.inputPressed) ok = ok && !!input[w.inputPressed] && !this.previousInput[w.inputPressed];
      if (w.groundId !== undefined) ok = ok && p.onGround && p.groundId === w.groundId;
      if(w.chargeAtMost!==undefined)ok=ok&&this.jumpsRemaining!==null&&this.jumpsRemaining<=w.chargeAtMost;
      if (w.gravityFlips !== undefined) ok = ok && this.gravityFlips >= w.gravityFlips;
      if (w.y !== undefined) ok = ok && p.y >= w.y;
      if (w.yLt !== undefined) ok = ok && p.y <= w.yLt;
      if (w.bounce) {
        var spring = this.findById(w.bounce.id);
        ok = ok && !!spring && spring.bounceCount >= (w.bounce.count || 1);
      }
      if (w.portal) {
        var portal = this.findById(w.portal.id);
        ok = ok && !!portal && portal.uses >= (w.portal.count || 1) &&
          (!w.portal.arrived || !this.portalTransit);
      }
      if (w.sensor) {
        var sensor = this.sensors.find(function (q) { return q.id === w.sensor; });
        ok = ok && !!sensor && sensor.fired;
        if (w.elapsed !== undefined) ok = ok && this.time - sensor.firedAt >= w.elapsed;
      }
      if (w.beforeSensor) {
        var unpressed = this.sensors.find(function (q) { return q.id === w.beforeSensor; });
        ok = ok && !!unpressed && !unpressed.fired;
      }
      if (w.entityAt) {
        var entity = this.findById(w.entityAt.id);
        var coordinate = entity && entity[w.entityAt.axis || 'x'];
        ok = ok && !!entity && (w.entityAt.compare === 'gte' ? coordinate >= w.entityAt.to :
          w.entityAt.compare === 'lte' ? coordinate <= w.entityAt.to :
          Math.abs(coordinate - w.entityAt.to) < 0.01);
      }
      if (w.belowEntity) {
        var overhead = this.findById(w.belowEntity);
        ok = ok && !!overhead && p.y >= overhead.y + overhead.h;
      }
      if (w.overEntity) {
        var obstacle = this.findById(w.overEntity);
        ok = ok && !!obstacle && cx >= obstacle.x - obstacle.r &&
          cx <= obstacle.x + obstacle.r && p.y + p.h < obstacle.y - obstacle.r;
      }
      if (w.afterEvent !== undefined) {
        var prerequisite = this.events[w.afterEvent];
        ok = ok && !!(prerequisite && prerequisite.fired);
        if (w.elapsed !== undefined) ok = ok && this.time - prerequisite.firedAt >= w.elapsed;
      }
      // Opt-in continuous neutral input. Reset on any input, movement or zone exit.
      if (w.idleFor !== undefined) {
        var neutral = !input || !(input.left || input.right || input.jump);
        if (!ok || !neutral || !p.onGround || Math.abs(p.vx) > 10) {
          e.idleSince = undefined;
          ok = false;
        } else {
          if (e.idleSince === undefined) e.idleSince = this.time;
          ok = this.time - e.idleSince + 1e-9 >= w.idleFor;
        }
      }
      if (ok) {
        e.fired = true;
        e.firedAt = this.time;
        for (var j = 0; j < e.actions.length; j++) this.queueAction(e.actions[j], 0);
      }
    }
  };

  Runtime.prototype.cardinal = function (input) {
    var dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    return this.invert ? -dir : dir;
  };

  Runtime.prototype.step = function (dt, input) {
    var maxStep = this.level.maxPhysicsStep;
    if (maxStep && dt > maxStep + 1e-9) {
      var remaining = dt;
      while (remaining > 1e-9) {
        var substep = Math.min(remaining, maxStep);
        this.step(substep, input);
        remaining -= substep;
      }
      return;
    }
    if (this.players.length > 1) {
      this.stepPlayers(dt, input || {});
      this.updateCamera(dt);
      return;
    }
    if (!this.controlledDoor) {
      var fxGround = this.mechanismFX && this.player.groundId;
      var fxPlaying = this.mechanismFX && this.status === 'playing';
      this.stepActor(dt, input);
      if (fxPlaying && this.status === 'playing') this.stepMechanismFX(fxGround);
      this.updateCamera(dt);
      return;
    }
    this.player = this.controlledDoor;
    try {
      this.stepActor(dt, input);
    } finally {
      this.player = this.stationaryPlayer;
    }
    this.updateCamera(dt);
  };

  // Cue only committed gameplay transitions, once per actual action.
  Runtime.prototype.stepMechanismFX = function (previousGround) {
    var f = this.mechanismFX, p = this.player, id = this.level.id, self = this;
    function cue(key, sound) {
      if (f[key] !== undefined) return;
      f[key] = self.time; self.play(sound);
    }
    if (id === '1-3-5' && this.events[2].fired && !this.findById('chase').alive && !this.door.locked) {
      cue('impactAt','clockImpact');
    }
    if (id === '1-5-2') {
      if (this.physics.jumpSpeed === 1450) cue('chargeAt','clockCharge');
      if (previousGround === 'power' && !p.onGround && p.vy < -1000 && this.physics.jumpSpeed === 1450) {
        f.launchAt = this.time; f.launchX = p.x + p.w/2; f.launchY = 360; this.play('clockLaunch');
      }
      if (p.onGround && p.groundId === 'end' && f.launchAt !== undefined) cue('landAt','clockLand');
    }
    if (id === '1-6-3') {
      [['lift',420,0],['upper',220,1]].forEach(function(spec) {
        var lift = self.findById(spec[0]);
        if (self.events[spec[2]].fired && lift.motion && lift.motion.active) cue(spec[0]+'StartAt','liftStart');
        if (f[spec[0]+'StartAt'] !== undefined && Math.abs(lift.y-spec[1]) < .01) cue(spec[0]+'ArriveAt','liftArrive');
      });
    }
  };

  Runtime.prototype.stepPlayers = function (dt, input) {
    if (this.status !== 'playing') {
      this.stepActor(dt, input);
      return;
    }
    var primary = this.players[0], previousJump = this.prevJump;
    var previousCycle = this.physicsCycleIndex;
    // Only echo rooms keep a bounded, simulation-time input history.
    if (this.level.echoDelay) {
      this.echoHistory.push({at:this.time,input:Object.assign({},input)});
      while(this.echoHistory.length>1&&this.echoHistory[1].at<=this.time-this.level.echoDelay+1e-9)this.echoHistory.shift();
    }
    this.multiActorStepping = true;
    try {
      for (var i = 0; i < this.players.length && this.status === 'playing'; i++) {
        var actor = this.players[i];
        this.player = actor;
        this.prevJump = previousJump;
        this.airJumpsUsed = this.playerStates[i].airJumpsUsed;
        this.currentInput = this.playerStates[i].currentInput;
        this.previousInput = this.playerStates[i].previousInput;
        if (i && this.level.physicsCycle && this.level.physicsCycle.resetVelocity &&
            previousCycle !== null && previousCycle !== this.physicsCycleIndex) actor.vy = 0;
        var sourceInput = i && this.level.echoDelay ? (this.echoHistory[0].at <= this.time-dt-this.level.echoDelay+1e-9 ? this.echoHistory[0].input : {}) : input;
        if(i && this.level.echoDelay) this.prevJump=!!this.playerStates[i].currentInput.jump;
        var actorInput = actor.inputDirection < 0 ?
          Object.assign({}, sourceInput, {left: sourceInput.right, right: sourceInput.left}) : sourceInput;
        this.stepActor(dt, actorInput, i > 0);
        this.playerStates[i].airJumpsUsed = this.airJumpsUsed;
        this.playerStates[i].currentInput = this.currentInput;
        this.playerStates[i].previousInput = this.previousInput;
        if (this.status === 'dead') this.deathActorIndex = i;
      }
    } finally {
      this.multiActorStepping = false;
      this.player = primary;
      this.airJumpsUsed = this.playerStates[0].airJumpsUsed;
      this.currentInput = this.playerStates[0].currentInput;
      this.previousInput = this.playerStates[0].previousInput;
      this.prevJump = !!input.jump;
    }
    // All bodies encounter hazards before any body can complete the room.
    if (this.status === 'playing') {
      var candidates = this.level.doorActor === undefined ? this.players :
        [this.players[this.level.doorActor]];
      try {
        for (var candidate of candidates) {
          if (!candidate || this.status !== 'playing') continue;
          this.player = candidate; this.checkDoor();
        }
      } finally { this.player = primary; }
    }
    this.updateParticles(dt);
    this.updateShake(dt);
    if (this.toast) {
      this.toast.life -= dt;
      if (this.toast.life <= 0) this.toast = null;
    }
    if (this.status === 'won') this.door.openT += dt;
  };

  Runtime.prototype.updateCamera = function (dt) {
    var horizontal = this.level.horizontalScroll;
    if (horizontal) {
      var focusX = horizontal.focusX === undefined ? VIEW_W / 2 : horizontal.focusX;
      var targetX = clamp(this.player.x + this.player.w / 2 - focusX, 0,
        Math.max(0, this.width - VIEW_W));
      this.cameraOffsetX = horizontal.followRate ?
        this.cameraOffsetX + (targetX - this.cameraOffsetX) *
          (1 - Math.exp(-horizontal.followRate * dt)) : targetX;
    }
    var scroll = this.level.verticalScroll;
    if (!scroll) return;
    var target = clamp(scroll.focusY - this.player.y,
      scroll.minOffset === undefined ? 0 : scroll.minOffset,
      scroll.maxOffset === undefined ? 0 : scroll.maxOffset);
    this.cameraOffsetY += (target - this.cameraOffsetY) *
      (1 - Math.exp(-(scroll.followRate || 3.6) * dt));
  };

  Runtime.prototype.stepActor = function (dt, input, actorOnly) {
    input = input || {};
    if (this.level.secondFinaleEnding && this.time < this.level.endingPixels.timeline.openEnd)
      input = {};
    var player = this.player;
    var wave = this.level.jumpControlsSpikes;
    var i, p, m, ox, oy;
    this.motionDt = dt;
    this.previousInput = this.currentInput;
    this.currentInput = Object.assign({}, input);
    if (!actorOnly) {
    this.statusT += dt;

    if (this.status !== 'playing') {
      if (this.status === 'won') {
        this.platforms.forEach(function (platform) {
          if (platform.settleAfterWin) stepMover(platform, dt);
        });
      }
      this.updateParticles(dt);
      this.updateShake(dt);
      if (this.toast) {
        this.toast.life -= dt;
        if (this.toast.life <= 0) this.toast = null;
      }
      return;
    }

    this.time += dt;
    if (this.level.invertCycle) {
      var invertCycle = this.level.invertCycle;
      var invertPeriod = invertCycle.normal + invertCycle.inverted;
      var invertTime = ((this.time + (invertCycle.phase || 0)) % invertPeriod + invertPeriod) % invertPeriod;
      this.invert = invertTime >= invertCycle.normal;
    }
    if (this.level.physicsCycle) {
      var physicsCycle = this.level.physicsCycle;
      var cycleDuration = physicsCycle.steps.reduce(function (sum, phase) {
        return sum + phase.duration;
      }, 0);
      var cycleClock = Math.max(0, this.time - (physicsCycle.delay || 0));
      var cycleTime = ((cycleClock + (physicsCycle.phase || 0)) % cycleDuration + cycleDuration) % cycleDuration;
      for (var ci = 0; ci < physicsCycle.steps.length; ci++) {
        var physicsPhase = physicsCycle.steps[ci];
        if (cycleTime < physicsPhase.duration) {
          if (physicsCycle.resetVelocity && this.physicsCycleIndex !== null &&
              this.physicsCycleIndex !== ci) this.player.vy = 0;
          this.physicsCycleIndex = ci;
          Object.keys(physicsPhase.values).forEach(function (key) {
            this.physics[key] = physicsPhase.values[key];
          }, this);
          break;
        }
        cycleTime -= physicsPhase.duration;
      }
    }
    if (input.left || input.right || input.jump) this.motionStarted = true;
    this.processPending();
    this.checkEvents(input);
    this.stepShapeTween(dt);
    this.stepRotors(dt);
    if (this.status !== 'playing') return;
    this.syncAirborneBodyHeight();
    for (var hi = 0; hi < this.pits.length; hi++) {
      var hole = this.pits[hi];
      hole.left = approach(hole.left, hole.leftTarget, hole.edgeSpeed * dt);
      hole.right = approach(hole.right, hole.rightTarget, hole.edgeSpeed * dt);
      hole.top = approach(hole.top, hole.topTarget, hole.depthSpeed * dt);
      hole.bottom = approach(hole.bottom, hole.bottomTarget, hole.depthSpeed * dt);
    }

    var train = this.level.platformTrain, trainState = this.platformTrain;
    if (train && !trainState.active && (input.left || input.right || input.jump)) trainState.active = true;
    if (train && trainState.active) {
      trainState.offset += trainState.direction * train.speed * dt;
      if (trainState.direction < 0 && trainState.offset <= -train.travel) {
        trainState.offset = -train.travel;
        trainState.direction = 1;
        trainState.reversedAt = this.time;
      }
    }
    this.stepTimeRail();
    // 1) 各类可移动装置的位移
    for (i = 0; i < this.platforms.length; i++) {
      p = this.platforms[i];
      ox = p.x; oy = p.y;
      var resizeShiftX = 0, resizeShiftY = 0;
      if (p.pushable) this.stepPushable(p, dt);
      else stepMover(p, dt);
      for (var resizeKey of ['resize', 'parallelResize']) {
        if (!p[resizeKey]) continue;
        var resize = p[resizeKey], resizeAxis = resize.axis;
        var oldExtent = p[resizeAxis];
        p[resizeAxis] = approach(p[resizeAxis], resize.to, resize.speed * dt);
        var extentShift = (oldExtent - p[resizeAxis]) *
          (resize.centered ? .5 : resize.endAnchored ? 1 : 0);
        p[resizeAxis === 'w' ? 'x' : 'y'] += extentShift;
        if (!resize.carry) {
          if (resizeAxis === 'w') resizeShiftX += extentShift;
          else resizeShiftY += extentShift;
        }
        if (p[resizeAxis] === resize.to) p[resizeKey] = null;
      }
      if (train && trainState.active && train.ids.indexOf(p.id) !== -1) {
        var initial = this.level.platforms.find(function (q) { return q.id === p.id; });
        var period = train.right - train.left;
        p.x = train.left + ((initial.x + trainState.offset - train.left) % period + period) % period;
        if (trainState.reversedAt !== null && this.time - trainState.reversedAt >= train.shrinkDelay) {
          p.w = approach(p.w, train.minW, train.shrinkSpeed * dt);
        }
      }
      this.positionTimeRail(p);
      p.dx = p.x - ox - resizeShiftX;
      // 循环的台在另一边重现，承载位移仍是这一帧的真实行进量。
      if (train && train.ids.indexOf(p.id) !== -1 && Math.abs(p.dx) > (train.right - train.left) / 2) {
        p.dx += p.dx < 0 ? train.right - train.left : train.left - train.right;
      }
      p.dy = p.y - oy - resizeShiftY;
    }
    var others = [].concat(this.ramps, this.spikes, this.blocks, this.saws, this.crushers, this.pickups, this.pads, this.portals, this.sensors, [this.door]);
    for (i = 0; i < others.length; i++) {
      ox = others[i].x; oy = others[i].y;
      if (others[i].bounceSurface && others[i].parallelMotion) {
        var surface = this.findById(others[i].bounceSurface);
        var base = this.findById('floor');
        if (surface && base) others[i].parallelMotion.max = surface.h > 0 ?
          surface.y - others[i].r : base.y - others[i].r;
      }
      // Room-local time rule: only opted-in mover translation is frozen by right input.
      if (this.motionStarted && !(input.right && this.level.freezeOnRight && this.level.freezeOnRight.indexOf(others[i].id) >= 0)) stepMover(others[i], dt);
      this.positionTimeRail(others[i]);
      if (others[i].resize) {
        var otherResize = others[i].resize, otherAxis = otherResize.axis;
        var oldSize = others[i][otherAxis];
        others[i][otherAxis] = approach(oldSize, otherResize.to, otherResize.speed * dt);
        if (otherResize.centered)
          others[i][otherAxis === 'w' ? 'x' : 'y'] += (oldSize - others[i][otherAxis]) / 2;
        if (others[i][otherAxis] === otherResize.to) others[i].resize = null;
      }
      if (others[i].alive && others[i].ballMotion && this.motionStarted)
        this.stepBall(others[i], dt);
      var trajectory = others[i].trajectory;
      if (trajectory && trajectory.active && others[i].alive && this.motionStarted) {
        trajectory.elapsed += dt;
        var points = trajectory.points;
        var nextIndex = points.findIndex(function (point) { return point.t >= trajectory.elapsed; });
        if (nextIndex < 0) nextIndex = points.length - 1;
        var after = points[nextIndex], before = points[Math.max(0, nextIndex - 1)];
        var fraction = after.t === before.t ? 1 :
          clamp((trajectory.elapsed - before.t) / (after.t - before.t), 0, 1);
        ['x', 'y', 'spin'].forEach(function (axis) {
          if (after[axis] !== undefined && before[axis] !== undefined)
            others[i][axis] = before[axis] + (after[axis] - before[axis]) * fraction;
        });
        if (trajectory.elapsed >= points[points.length - 1].t) trajectory.active = false;
      }
      var orbit = others[i].orbit;
      if (orbit && orbit.active !== false && this.motionStarted) {
        orbit.elapsed += dt;
        if (orbit.fall) {
          orbit.y += orbit.fall.velocity * dt + orbit.fall.gravity * dt * dt / 2;
          orbit.fall.velocity += orbit.fall.gravity * dt;
        }
        if (orbit.centerTween) {
          var centerTween = orbit.centerTween;
          var centerDx = centerTween.x - orbit.x, centerDy = centerTween.y - orbit.y;
          var centerDistance = Math.sqrt(centerDx * centerDx + centerDy * centerDy);
          var centerStep = Math.min(centerDistance, centerTween.speed * dt);
          if (centerDistance) {
            orbit.x += centerDx / centerDistance * centerStep;
            orbit.y += centerDy / centerDistance * centerStep;
          }
          if (centerStep === centerDistance) orbit.centerTween = null;
        }
        if (orbit.radiusTween) {
          orbit.radius = approach(orbit.radius, orbit.radiusTween.to, orbit.radiusTween.speed * dt);
          if (orbit.radius === orbit.radiusTween.to) orbit.radiusTween = null;
        }
        var orbitAngle = orbit.phase + orbit.speed * orbit.elapsed;
        others[i].x = orbit.x + Math.cos(orbitAngle) * orbit.radius;
        others[i].y = orbit.y + Math.sin(orbitAngle) * orbit.radius;
      }
      var follower = others[i].follow;
      var followerSensor = follower && this.findById(follower.sensor);
      if (followerSensor && followerSensor.fired) {
        if (follower.axes === 'xy') {
          if (others[i].alive) {
            var followX = this.player.x + this.player.w / 2 - others[i].x;
            var followY = this.player.y + this.player.h / 2 - others[i].y;
            var followDistance = Math.sqrt(followX * followX + followY * followY);
            var followStep = Math.min(followDistance, follower.speed * dt);
            if (followDistance) {
              var followedBody = others[i];
              var followedOldX = followedBody.x, followedOldY = followedBody.y;
              var followedRadius = followedBody.r || 0;
              followedBody.x += followX / followDistance * followStep;
              if (follower.collideSolids) {
                this.platforms.forEach(function (solid) {
                  if (!solid.alive || !solid.solid || solid.oneWay) return;
                  var gapY = Math.max(solid.y - followedBody.y, 0,
                    followedBody.y - solid.y - solid.h);
                  if (gapY >= followedRadius) return;
                  var extentX = Math.sqrt(followedRadius * followedRadius - gapY * gapY);
                  if (followedOldX <= solid.x - extentX && followedBody.x > solid.x - extentX)
                    followedBody.x = Math.min(followedBody.x, solid.x - extentX);
                  else if (followedOldX >= solid.x + solid.w + extentX &&
                      followedBody.x < solid.x + solid.w + extentX)
                    followedBody.x = Math.max(followedBody.x, solid.x + solid.w + extentX);
                });
              }
              followedBody.y += followY / followDistance * followStep;
              if (follower.collideSolids) {
                this.platforms.forEach(function (solid) {
                  if (!solid.alive || !solid.solid || solid.oneWay) return;
                  var gapX = Math.max(solid.x - followedBody.x, 0,
                    followedBody.x - solid.x - solid.w);
                  if (gapX >= followedRadius) return;
                  var extentY = Math.sqrt(followedRadius * followedRadius - gapX * gapX);
                  if (followedOldY <= solid.y - extentY && followedBody.y > solid.y - extentY)
                    followedBody.y = Math.min(followedBody.y, solid.y - extentY);
                  else if (followedOldY >= solid.y + solid.h + extentY &&
                      followedBody.y < solid.y + solid.h + extentY)
                    followedBody.y = Math.max(followedBody.y, solid.y + solid.h + extentY);
                });
              }
              if (follower.headingOffset !== undefined)
                followedBody.spin = Math.atan2(followY, followX) + follower.headingOffset;
            }
          }
        } else {
          others[i].x = approach(others[i].x, this.player.x + this.player.w / 2,
            follower.speed * dt);
        }
      }
      if (others[i].radiusTween) {
        var radiusTween = others[i].radiusTween;
        others[i].r = approach(others[i].r, radiusTween.to, radiusTween.speed * dt);
        if (others[i].r === radiusTween.to) others[i].radiusTween = null;
      }
      if (others[i].r !== undefined || others[i].y0 !== undefined) {
        others[i].dx = others[i].x - ox;
        others[i].dy = others[i].y - oy;
      }
      if (others[i].spring) {
        others[i].dx = others[i].x - ox;
        others[i].dy = others[i].y - oy;
        var movingSpring = others[i];
        var oldBaseX = movingSpring.baseX;
        if (movingSpring.baseAttached) {
          movingSpring.baseX = movingSpring.x;
          if (movingSpring.baseTravel && movingSpring.x >= movingSpring.baseTravel.detachAt) {
            movingSpring.baseAttached = false;
            movingSpring.baseMotion = { x: movingSpring.baseX,
              motion: cloneMotion({ axis: 'x', to: movingSpring.baseTravel.to,
                speed: movingSpring.baseTravel.speed, auto: true }, { x: movingSpring.baseX }) };
          }
        } else if (movingSpring.baseMotion) {
          stepMover(movingSpring.baseMotion, dt);
          movingSpring.baseX = movingSpring.baseMotion.x;
        }
        movingSpring.baseDx = movingSpring.baseX - oldBaseX;
      }
    }
    for (i = 0; i < this.sensors.length; i++) {
      var attached = this.sensors[i], anchor = attached.attachTo && this.findById(attached.attachTo);
      if (anchor) {
        attached.x = anchor.x + attached.offsetX;
        attached.y = anchor.y + (attached.attachBottom ? anchor.h : 0) + attached.offsetY;
      }
    }
    for (i = 0; i < this.saws.length; i++) {
      var saw = this.saws[i];
      if (this.motionStarted) saw.spin += dt * saw.spinSpeed;
      if (saw.targetR) {
        var grow = (saw.growSpeed || 45) * dt;
        if (saw.r < saw.targetR) saw.r = Math.min(saw.targetR, saw.r + grow);
        else if (saw.r > saw.targetR) saw.r = Math.max(saw.targetR, saw.r - grow);
      }
    }
    for (i = 0; i < this.portals.length; i++) this.portals[i].spin += dt * 2.2;
    for (i = 0; i < this.portals.length; i++) this.portals[i].cooldown = Math.max(0, this.portals[i].cooldown - dt);
    for (i = 0; i < this.pads.length; i++) this.pads[i].cooldown = Math.max(0, this.pads[i].cooldown - dt);
    this.stepFallingBodies(dt);
    PROJECTILES.step(this, dt);
    } else {
      if (this.status !== 'playing') return;
      this.checkEvents(input);
    }

    // 2) 让站在移动平台上的玩家跟着走
    if (player.groundId && !this.level.gridMovement) {
      for (i = 0; i < this.platforms.length; i++) {
        p = this.platforms[i];
        if (p.id === player.groundId && p.solid && !p.falling) {
          if (p.carryX) player.x += p.dx;
          player.y += p.dy;
          if (this.level.gravityFlip && this.gravityAxis === 'y' && (p.dx || p.dy)) {
            player.y = this.gravityDir > 0 ? p.y - player.h : p.y + p.h;
          }
          break;
        }
      }
      var carrier = this.pads.find(function (q) { return q.spring && q.alive &&
        (q.id === player.groundId || q.id + '-base' === player.groundId); });
      if (carrier) {
        player.x += player.groundId === carrier.id ? carrier.dx : carrier.baseDx;
        player.y += carrier.dy;
      }
      var wheel = this.saws.find(function (q) { return q.support && q.alive && q.id === player.groundId; });
      if (wheel) { player.x += wheel.dx; player.y += wheel.dy; }
      var fallingCarrier = this.fallingBodies.find(function (q) { return q.alive && q.id === player.groundId; });
      if (fallingCarrier) { player.x += fallingCarrier.dx; player.y += fallingCarrier.dy; }
      var rampCarrier = this.ramps.find(function (q) { return q.alive && q.id === player.groundId; });
      if (rampCarrier) {
        var carrierFoot = player.y + player.h;
        player.x += rampCarrier.dx * rampCarrier.carryX; player.y += rampCarrier.dy;
        if (rampCarrier.dy > 0) {
          var landingSurfaces = this.solidPlatforms();
          for (var surfaceIndex = 0; surfaceIndex < landingSurfaces.length; surfaceIndex++) {
            var landingSurface = landingSurfaces[surfaceIndex];
            if (player.x + player.w <= landingSurface.x ||
                player.x >= landingSurface.x + landingSurface.w ||
                carrierFoot > landingSurface.y + 1 ||
                player.y + player.h < landingSurface.y) continue;
            player.y = landingSurface.y - player.h;
            player.groundId = landingSurface.id;
          }
        }
      }
    }

    // 3) 崩塌/碎裂计时
    if (!actorOnly) {
    for (i = 0; i < this.platforms.length; i++) {
      p = this.platforms[i];
      if (p.blink && !p.falling) {
        var bt = (this.time + (p.blink.phase || 0)) % (p.blink.on + p.blink.off);
        var bOn = bt < p.blink.on;
        p.solid = bOn;
        p.alpha = bOn ? 1 : 0.16;
      }
      if (p.armed) {
        p.crumbleTimer -= dt;
        if (p.crumbleTimer <= 0) {
          p.armed = false;
          p.falling = true;
          p.solid = false;
          p.fallVy = 30;
          this.spawnDust(p.x + p.w / 2, p.y, 9);
          this.play('crumble');
          this.addShake(5, 0.3);
        }
      }
      if (p.falling) {
        p.fallVy += 2200 * dt;
        p.y += p.fallVy * dt;
        if (p.y > this.height + 120) { p.alive = false; p.alpha = 0; }
      }
      // 玩家踩上即开始碎裂的小圆台
      if (p.touchCrumble && !p.armed && !p.falling && player.onGround && player.groundId === p.id) {
        p.armed = true;
        p.crumbleTimer = p.touchCrumble;
        p.shake = 1;
        this.play('crack');
      }
      // 自动消失/出现的平台渐变
      if (!p.solid) p.alpha = Math.max(0, p.alpha - dt * 3);
    }

    // 某些关卡将跳跃输入映射为整组地刺往返；新出现的刺共用同一位移。
    if (wave) {
      if (input.jump && !this.prevJump && this.spikeWave.direction === 0) {
        this.spikeWave.direction = -1;
        this.play('jump');
      }
      if (this.spikeWave.direction !== 0) {
        var targetOffset = this.spikeWave.direction < 0 ? -wave.distance : 0;
        this.spikeWave.offset = approach(this.spikeWave.offset, targetOffset, wave.speed * dt);
        if (this.spikeWave.offset === targetOffset) {
          this.spikeWave.direction = this.spikeWave.direction < 0 ? 1 : 0;
        }
      }
      for (i = 0; i < this.spikes.length; i++) {
        if (wave.ids.indexOf(this.spikes[i].id) !== -1) {
          this.spikes[i].y = this.spikes[i].baseY + this.spikeWave.offset;
        }
      }
    }

    // 4) 尖刺升降
    for (i = 0; i < this.spikes.length; i++) {
      var s = this.spikes[i];
      if (s.enabled === false) { s.rise = 0; s.state = 'hidden'; continue; }
      if (s.blink) {
        var cycle = s.blink.on + s.blink.off;
        var phase = ((this.time + (s.blink.phase || 0)) % cycle + cycle) % cycle;
        var spikeOn = phase < s.blink.on;
        s.rise = approach(s.rise, spikeOn ? 1 : 0, dt / (s.blink.fade || 0.08));
        s.state = s.rise <= 0 ? 'hidden' : s.rise >= 1 ? 'up' :
          spikeOn ? 'rising' : 'retracting';
        continue;
      }
      if (s.state === 'rising') {
        s.rise = Math.min(1, s.rise + dt * 15);
        if (s.rise >= 1) s.state = 'up';
      } else if (s.state === 'retracting') {
        s.rise = Math.max(0, s.rise - dt * 8);
        if (s.rise <= 0) s.state = 'hidden';
      }
    }

    // 5) 门淡入淡出
    var d = this.door;
    var target = d.hidden ? 0 : 1;
    d.alpha += (target - d.alpha) * Math.min(1, dt * 10);
    if (d.alpha < 0.02 && d.hidden) d.alpha = 0;
    if (d.alpha > 0.98 && !d.hidden) d.alpha = 1;

    // 门会躲人：靠近时向远离玩家的方向挪
    if (d.flee && d.alpha > 0.3) {
      var pcx = player.x + player.w / 2;
      var dcx = d.x + d.w / 2;
      if (Math.abs(pcx - dcx) < d.flee.range) {
        var away = pcx < dcx ? 1 : -1;
        d.x = clamp(d.x + away * d.flee.speed * dt, d.flee.minX, d.flee.maxX);
      }
    }
    }

    // 传送动画期间装置继续移动，玩家停止积分；落点用同一坐标契约恢复。
    if (this.portalTransit) {
      this.portalTransit.remaining -= dt;
      if (this.portalTransit.remaining <= 0) {
        this.arrivePortal(this.portalTransit);
        this.portalTransit = null;
      }
      this.updateParticles(dt);
      this.updateShake(dt);
      this.prevJump = !!input.jump;
      return;
    }

    if (this.playerOrbit) {
      var playerOrbit = this.playerOrbit;
      if (input.left || input.right || input.jump) playerOrbit.active = true;
      if (playerOrbit.active) {
        var orbitDirection = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        var oldOrbitX = player.x, oldOrbitY = player.y;
        playerOrbit.x += orbitDirection * playerOrbit.moveSpeed * dt;
        playerOrbit.speed = playerOrbit.acceleration ?
          approach(playerOrbit.speed, playerOrbit.angularSpeed, playerOrbit.acceleration * dt) :
          playerOrbit.angularSpeed;
        playerOrbit.angle += playerOrbit.speed * dt *
          (playerOrbit.freezeOnJump && input.jump ? 0 : 1);
        player.x = playerOrbit.x + Math.cos(playerOrbit.angle) * playerOrbit.radius - player.w / 2;
        player.y = playerOrbit.y + Math.sin(playerOrbit.angle) * playerOrbit.radius - 12;
        player.h = 24;
        player.vx = (player.x - oldOrbitX) / dt;
        player.vy = (player.y - oldOrbitY) / dt;
        player.face = player.vx < 0 ? -1 : 1;
        player.onGround = false;
        player.runT += dt;
        this.checkHazards();
        if (this.status === 'playing') this.checkDoor();
        if (this.status === 'playing' && (player.x < -60 || player.x > this.width + 60 ||
            player.y < -60 || player.y > this.height + 60)) this.die('fall');
      }
      this.updateParticles(dt);
      this.updateShake(dt);
      this.prevJump = !!input.jump;
      return;
    }

    if (this.level.gridMovement) {
      if (this.level.gridMovement.controlledPlatform) this.stepGridPlatform(dt, input);
      else this.stepGridPlayer(dt, input);
      for (var movingSolid of this.platforms) {
        if (movingSolid.alive && movingSolid.solid && movingSolid.motion &&
            rectsOverlap(player, movingSolid)) this.die('crush');
      }
      this.interactWorld();
      if (!this.portalTransit) {
        this.checkHazards();
        if (this.status === 'playing') this.checkDoor();
      }
      this.updateParticles(dt);
      this.updateShake(dt);
      this.prevJump = !!input.jump;
      return;
    }

    // 6) 玩家输入与跳跃
    // Actor overrides affect this body's motion; world actions retain shared physics.
    var bodyPhysics = Object.assign({}, this.physics, player.physics);
    var dir = this.cardinal(input);
    if (this.forcedRun) {
      var drive = this.forcedRun;
      var reached = drive.direction > 0 ? player.x >= drive.untilX : player.x <= drive.untilX;
      if (reached) this.forcedRun = null;
      else dir = drive.direction;
    }
    var flightMode = this.level.flight, flight = this.flight;
    if (flightMode && input.jump && !this.prevJump && !flight.active) {
      flight.active = true;
      player.x += (flightMode.transformOffsetX || 0) * flight.direction;
      player.w = flightMode.playerW || 20;
      player.h = flightMode.playerH || 24;
      player.size = 'bird';
    }
    if (flightMode && flight.active) {
      flight.rate = approach(flight.rate, flight.targetRate, flight.slowdown * dt);
      dir = flight.direction;
    }
    var onInputSpring = this.pads.some(function (pad) {
      return pad.requiresJump && (player.groundId === pad.id || player.groundId === pad.id + '-base');
    });
    var flipMode = this.level.gravityFlip;
    if (this.level.downwardJump && input.jump && !this.prevJump && player.onGround) {
      this.droppedSurface = player.groundId;
      player.onGround = false; player.groundId = null;
      player.vy = 0; player.coyote = 0; player.buffer = 0;
      this.play('jump');
    }
    if (flipMode && input.jump && !this.prevJump &&
        (player.onGround || (flipMode.coyote && player.coyote > 0))) {
      var crossingSurface = flipMode.crossSurface === player.groundId &&
        this.findById(player.groundId);
      var crossingFrom = player.y;
      var horizontal = flipMode.horizontalOn === player.groundId && this.gravityAxis === 'y';
      this.setGravity(horizontal ? 1 : -this.gravityDir, horizontal ? 'x' : this.gravityAxis);
      if (crossingSurface) {
        player.surfaceTransit = {id:crossingSurface.id,from:crossingFrom,
          to:this.gravityDir < 0 ? crossingSurface.y + crossingSurface.h : crossingSurface.y - player.h,
          elapsed:0,duration:flipMode.crossDuration || 0.16};
      }
      if (!horizontal && flipMode.jumpImpulse) {
        player.vy = -bodyPhysics.jumpSpeed * this.gravityDir;
      }
      this.gravityFlips++;
      player.coyote = 0;
    }
    if (!this.jetpack && !this.level.manualJumpDisabled && !this.level.downwardJump && !flipMode && input.jump && (!this.prevJump || (this.level.autoJump && player.onGround && !onInputSpring)) && !wave) {
      player.buffer = BUFFER;
    }
    player.buffer = Math.max(0, player.buffer - dt);

    var horizontalGravity = this.gravityAxis === 'x';
    var velocity = horizontalGravity ? 'vy' : 'vx';
    var runSpeed = !player.onGround && bodyPhysics.airSpeed !== undefined ?
      bodyPhysics.airSpeed : bodyPhysics.runSpeed;
    if (this.level.secondFinaleEnding) {
      var slowdown = this.level.endingPixels.motion;
      runSpeed = dir < 0 ? this.level.physics.returnSpeed :
        Math.max(this.level.physics.minimumRunSpeed,slowdown.initialSpeed -
          slowdown.distanceSlope * (player.x + player.w / 2 - slowdown.originX));
    }
    if (this.forcedRun) runSpeed = this.forcedRun.speed;
    var accel = bodyPhysics.acceleration || (player.onGround ? ACCEL_GROUND : ACCEL_AIR);
    if (flightMode && flight.active) {
      player.vx = dir * bodyPhysics.runSpeed * flight.rate;
      player.face = dir;
    } else if (dir !== 0) {
      player[velocity] = approach(player[velocity], dir * runSpeed, accel * dt);
      player.face = dir;
    } else {
      var friction = !player.onGround && bodyPhysics.airFriction !== undefined ?
        bodyPhysics.airFriction : (bodyPhysics.friction || (player.onGround ? FRICTION_GROUND : FRICTION_AIR));
      player[velocity] = approach(player[velocity], 0, friction * dt);
    }

    if(this.wallState && player.onGround) this.wallState.chainWall=null;
    var wall=this.wallState && this.wallContact();
    if(this.wallState && this.time<this.wallState.lockUntil) player.vx=this.wallState.away*(this.level.hellWallJump.kickX||400);
    if(wall && !player.onGround && player.coyote<=0 && player.buffer>0 && this.time>=this.wallState.lockUntil && (!this.level.hellWallJump.alternate || this.wallState.chainWall!==wall.id)){
      var wc=this.level.hellWallJump;
      player.vx=wall.away*(wc.kickX||400);player.vy=-(wc.kickY||900);
      player.buffer=0;player.coyote=0;player.jumpCut=false;player.flightGravity=0;
      this.wallState.count++;this.wallState.lastId=wall.id;this.wallState.chainWall=wall.id;this.wallState.away=wall.away;this.wallState.lockUntil=this.time+(wc.lock||.10);
      this.play('jump');
    }
    if (player.buffer > 0) {
      var jumpingWheel = this.saws.find(function (s) { return s.id === player.groundId; });
      var groundJump = player.coyote > 0 && !onInputSpring &&
        !(jumpingWheel && jumpingWheel.supportRisingJump && jumpingWheel.dy >= 0);
      var airJump = !groundJump && (flightMode && flight.active || this.airJumpsUsed < this.airJumps);
      if (groundJump || airJump) {
        if (this.jumpsRemaining !== null) {
          if (this.jumpsRemaining <= 0) { this.die('jumpBudget'); return; }
          this.jumpsRemaining--;
        }
        if (airJump) {
          this.airJumpsUsed++;
          this.play('airjump');
          if (!flightMode) this.spawnDust(player.x + player.w / 2, player.y + player.h, 5);
        } else {
          this.airJumpsUsed = 0;
        }
        // Flight fits continuous y(x); compensate the current semi-implicit step,
        // keeping the same arc when the browser uses 120 Hz rather than 60 Hz.
        var jumpSpeed = flightMode ? flightMode.flapSpeed + bodyPhysics.gravity * dt / 2 :
          bodyPhysics.jumpSpeed + (this.level.ballisticJump ? bodyPhysics.gravity * dt / 2 : 0);
        var jumpingRamp = groundJump && this.ramps.find(function (ramp) {
          return ramp.id === player.groundId && ramp.inheritVelocity;
        });
        if (jumpingRamp) {
          var jumpSlope = (jumpingRamp.y1 - jumpingRamp.y0) / jumpingRamp.w;
          jumpSpeed -= (jumpingRamp.dy - jumpSlope * jumpingRamp.dx) / dt;
        }
        player.vy = -jumpSpeed * this.gravityDir;
        if (this.phaseState) {
          this.phaseState.jumps++;
          // Another accepted jump reverses the requested phase, even when
          // a previous switch was deferred. Airborne key edges alone do not count.
          var requested = this.phaseState.pending || this.phaseState.current;
          this.applyJumpPhase(requested === 'A' ? 'B' : 'A');
        }
        if (flightMode) flight.flaps++;
        player.onGround = false;
        player.groundId = null;
        player.buffer = 0;
        player.coyote = 0;
        player.jumpCut = false;
        player.flightGravity = 0;
        this.play('jump');
      }
    }
    if (!input.jump && !this.jetpack && !flipMode && !flightMode && !this.level.fullJump && !this.level.fixedJump && player.vy * this.gravityDir < 0 && !player.jumpCut) {
      player.vy *= 0.52;
      player.jumpCut = true;
    }

    // Accepted jumps change pose before head/side contacts. Keep the feet fixed;
    // only levels with measured airborne dimensions opt into this behavior.
    this.syncAirborneBodyHeight();

    // 水平移动与碰撞
    var oldX = player.x + player.w / 2;
    var oldFoot = player.y + player.h;
    var oldGroundId = player.groundId;
    this.previousFoot = oldFoot;
    var wasGrounded = player.onGround;
    if (dir !== 0) player.runT += dt; else player.runT = 0;
    var slope = null;
    if (horizontalGravity) {
      // Tangential movement first, then acceleration toward the supporting wall.
      player.y += player.vy * dt;
      this.resolveY();
      player.onGround = false; player.groundId = null;
      player.vx = clamp(player.vx + bodyPhysics.gravity * this.gravityDir * dt,
        -bodyPhysics.maxFall, bodyPhysics.maxFall);
      player.x += player.vx * dt;
      this.resolveX();
    } else {
      var runRamp = wasGrounded && this.ramps.find(function (q) {
        return q.alive && q.projectRun && q.id === oldGroundId;
      });
      var rampSlope = runRamp ? (runRamp.y1 - runRamp.y0) / runRamp.w : 0;
      var climbing = player.vx * rampSlope < 0 || runRamp && runRamp.projectDownhill;
      var rampDivisor = climbing ? 1 + rampSlope * rampSlope : 1;
      if (climbing && runRamp.projectLength) rampDivisor = Math.sqrt(rampDivisor);
      player.x += player.vx * dt / rampDivisor;
      slope = this.followRamp(oldX, oldFoot, wasGrounded);
      this.resolveX(slope);
      player.onGround = false;
      player.groundId = null;
      if (player.surfaceTransit) {
        var transit = player.surfaceTransit;
        transit.elapsed = Math.min(transit.duration, transit.elapsed + dt);
        player.vy = (transit.to - transit.from) / transit.duration;
        player.y = transit.from + (transit.to - transit.from) * transit.elapsed / transit.duration;
      } else if (this.jetpack) {
        var jetAcceleration = input.jump ?
          -(bodyPhysics.jetpackThrust === undefined ? bodyPhysics.gravity : bodyPhysics.jetpackThrust) :
          bodyPhysics.gravity;
        player.vy = clamp(player.vy + jetAcceleration * dt,
          -bodyPhysics.maxRise, bodyPhysics.maxFall);
      } else if (this.level.fixedJump) {
        player.vy = player.vy < 0 ? -bodyPhysics.jumpSpeed : this.level.fixedJump.fallSpeed;
      } else {
        player.vy += (player.flightGravity || bodyPhysics.gravity) * this.gravityDir * dt;
        player.vy = clamp(player.vy, -bodyPhysics.maxRise, bodyPhysics.maxFall);
      }
      var slide=this.wallState && !wasGrounded && this.wallContact();
      if(slide && dir===-slide.away && player.vy>0 && this.time>=this.wallState.lockUntil){
        player.vy=Math.min(player.vy,this.level.hellWallJump.slideSpeed||120);this.wallState.slideTime+=dt;
      }
      if (!player.surfaceTransit)
        player.y += player.vy * dt * (flightMode && flight.active ? flight.rate : 1);
      this.contactVy = player.vy;
      this.resolveY();
      if (player.surfaceTransit && player.surfaceTransit.elapsed >= player.surfaceTransit.duration) {
        var crossed = this.findById(player.surfaceTransit.id);
        player.surfaceTransit = null;
        player.vy = 0;
        if (crossed && crossed.alive && crossed.solid &&
            player.x + player.w > crossed.x && player.x < crossed.x + crossed.w) {
          player.onGround = true; player.groundId = crossed.id;
        }
      }
    }
    if (player.vy >= 0 && this.gravityDir > 0) {
      for (i = 0; i < this.fallingBodies.length; i++) {
        var fallingSupport = this.fallingBodies[i];
        if (!fallingSupport.alive || !fallingSupport.retain) continue;
        var supportBox = fallingSupport.state === 'settled' ? fallingSupport.restBox : fallingSupport.fallBox;
        var supportTop = fallingSupport.y + supportBox[1];
        if (player.x + player.w > fallingSupport.x + supportBox[0] &&
            player.x < fallingSupport.x + supportBox[0] + supportBox[2] &&
            (oldFoot <= supportTop - fallingSupport.dy + 1 || oldGroundId === fallingSupport.id) &&
            (player.y + player.h >= supportTop || oldGroundId === fallingSupport.id)) {
          player.y = supportTop - player.h; player.vy = 0;
          player.onGround = true; player.groundId = fallingSupport.id;
          player.jumpCut = false; this.airJumpsUsed = 0;
        }
      }
      for (i = 0; i < this.saws.length; i++) {
        var supportSaw = this.saws[i];
        if (!supportSaw.alive || !supportSaw.support) continue;
        var supportY = supportSaw.y - supportSaw.r + supportSaw.supportInset;
        var halfSupport = supportSaw.r * supportSaw.supportWidth / 2;
        if (player.x + player.w > supportSaw.x - halfSupport &&
            player.x < supportSaw.x + halfSupport &&
            (oldFoot <= supportY - supportSaw.dy + 3 || oldGroundId === supportSaw.id) &&
            player.y + player.h >= supportY) {
          player.y = supportY - player.h; player.vy = 0;
          player.onGround = true; player.groundId = supportSaw.id;
          player.flightGravity = 0; player.jumpCut = false;
          this.airJumpsUsed = 0;
        }
      }
    }
    // Spring bars are one-way surfaces; their narrow bases remain ordinary solids.
    if (player.vy >= 0 && this.gravityDir > 0) {
      for (i = 0; i < this.pads.length; i++) {
        var springPad = this.pads[i];
        if (!springPad.spring || !springPad.alive || !springPad.solid ||
            (springPad.requiresJump && !input.jump)) continue;
        var barX = springPad.x + (springPad.w - springPad.barW) / 2;
        var barY = springPad.y - 6 + springPad.compression * 6;
        if (player.x + player.w > barX && player.x < barX + springPad.barW &&
            oldFoot <= barY + 6 && player.y + player.h >= barY) {
          player.y = barY - player.h;
          player.vy = 0; player.onGround = true; player.groundId = springPad.id;
          player.flightGravity = 0;
          player.jumpCut = false;
        }
      }
    }
    this.resolveRamp(oldFoot, slope);
    this.resolveRotors(oldFoot, oldGroundId);
    // Some wheels push from the side with a smaller solid hub.
    // Their visible teeth can overlap the actor without becoming a hazard.
    for (i = 0; i < this.saws.length; i++) {
      var pushingSaw = this.saws[i];
      if (!pushingSaw.alive || !pushingSaw.push || !pushingSaw.dx) continue;
      var gapY = pushingSaw.y - clamp(pushingSaw.y, player.y, player.y + player.h);
      if (Math.abs(gapY) >= pushingSaw.pushRadius) continue;
      var extent = Math.sqrt(pushingSaw.pushRadius * pushingSaw.pushRadius - gapY * gapY);
      if (pushingSaw.dx > 0 && player.x >= pushingSaw.x - pushingSaw.dx &&
          player.x < pushingSaw.x + extent) {
        player.x = pushingSaw.x + extent;
        if (player.vx < 0) player.vx = 0;
      } else if (pushingSaw.dx < 0 && player.x + player.w <= pushingSaw.x - pushingSaw.dx &&
          player.x + player.w > pushingSaw.x - extent) {
        player.x = pushingSaw.x - extent - player.w;
        if (player.vx > 0) player.vx = 0;
      }
    }

    // 边界 / 循环
    if (this.wrap && this.wrap.x) {
      var didWrap = false;
      if (this.wrap.rightOnly && player.x < 0) {
        // Opt-in asymmetric topology: the left edge is a normal boundary.
        player.x = 0; if (player.vx < 0) player.vx = 0;
      } else if (player.x + player.w < 0) {
        player.x = this.wrap.periodic ? player.x + this.width : this.width;
        this.wrapCounts.x++; didWrap = true;
        if (Number.isFinite(this.wrap.leftOffsetY) &&
            (!this.wrap.leftRangeY || (player.y + player.h / 2 >= this.wrap.leftRangeY[0] &&
              player.y + player.h / 2 <= this.wrap.leftRangeY[1]))) {
          // A directional seam changes the vertical neighbor, not velocity.
          player.y += this.wrap.leftOffsetY;
          player.onGround = false; player.groundId = null; player.coyote = 0;
          this.previousFoot = player.y + player.h;
        }
        this.spawnDust(0, player.y + player.h / 2, 6);
      }
      else if (player.x > this.width) { player.x = this.wrap.periodic ? player.x - this.width : -player.w; this.wrapCounts.x++; didWrap = true; this.spawnDust(this.width, player.y + player.h / 2, 6); }
      if (didWrap && this.wrap.periodic) this.resolveY();
    } else if (!horizontalGravity) {
      if (player.x < 0) { player.x = 0; if (player.vx < 0) player.vx = 0; }
      if (player.x + player.w > this.width) { player.x = this.width - player.w; if (player.vx > 0) player.vx = 0; }
    }
    if (this.wrap && this.wrap.y && this.wrap.bottomRange) {
      // Only the declared bottom aperture connects to the upper region.
      // Other gaps retain the normal fall-death rule.
      var seamCenter = player.x + player.w / 2;
      if (player.y > this.height && seamCenter >= this.wrap.bottomRange[0] &&
          seamCenter <= this.wrap.bottomRange[1]) {
        player.y -= this.height; this.wrapCounts.y++;
        player.onGround = false; player.groundId = null; player.coyote = 0;
        this.previousFoot = player.y + player.h;
        this.spawnDust(seamCenter, this.height, 6);
      }
    } else if (this.wrap && this.wrap.y) {
      if (player.y + player.h < 0) { player.y = this.wrap.periodic ? player.y + this.height : this.height; this.wrapCounts.y++; this.spawnDust(player.x + player.w / 2, 0, 6); }
      else if (player.y > this.height) { player.y = this.wrap.periodic ? player.y - this.height : -player.h; this.wrapCounts.y++; this.spawnDust(player.x + player.w / 2, this.height, 6); }
    }

    this.syncAirborneBodyHeight();

    // 土狼时间
    if (player.onGround) player.coyote = COYOTE;
    else player.coyote = Math.max(0, player.coyote - dt);

    // 弹跳台 / 传送门 / 触发板 / 假门
    this.interactWorld();
    PROJECTILES.interact(this);
    this.syncAirborneBodyHeight();

    if (this.phaseState && this.phaseState.pending)
      this.applyJumpPhase(this.phaseState.pending);

    // 7) 危险与胜利判定
    if (this.controlledDoor) {
      this.door.x = player.x; this.door.y = player.y;
    }
    if (!this.portalTransit) this.checkHazards();
    if (this.status === 'playing' && !this.portalTransit) this.checkDoor();
    if (this.status === 'playing' && !this.portalTransit && !(this.wrap && this.wrap.y && !this.wrap.bottomRange)) {
      if (horizontalGravity) {
        if (player.x > this.width + 60 || player.x + player.w < -60 ||
            player.y > this.height + 60 || player.y + player.h < -60) this.die('fall');
      } else {
        if (this.gravityDir > 0 && player.y > this.height + 60) this.die('fall');
        if (this.gravityDir < 0 && player.y + player.h < this.top - 60) this.die('fall');
        if (this.level.killAbove !== undefined &&
            player.y + player.h <= this.level.killAbove) this.die('fall');
        if (this.level.killBelow !== undefined &&
            player.y >= this.level.killBelow) this.die('fall');
      }
    }

    // 8) 粒子、震动、提示
    if (!this.multiActorStepping) {
    this.updateParticles(dt);
    this.updateShake(dt);
    if (this.toast) {
      this.toast.life -= dt;
      if (this.toast.life <= 0) this.toast = null;
    }
    if (this.status === 'won') this.door.openT += dt;
    }

    this.prevJump = !!input.jump;
  };

  Runtime.prototype.syncAirborneBodyHeight = function () {
    var physics = this.level.physics || {};
    if (!Number.isFinite(physics.airborneBodyHeight) || this.flight.active) return;
    var p = this.player;
    var height = this.jetpack || p.onGround ?
      (physics.playerH || PLAYER_H) : physics.airborneBodyHeight;
    if (p.h === height) return;
    var foot = p.y + p.h;
    p.h = height;
    p.y = foot - height;
  };

  Runtime.prototype.setGridMap = function (name) {
    var rows = this.level.gridMaps[name];
    if (!rows) throw new Error('Unknown grid map: ' + name);
    this.platforms = this.platforms.filter(function (p) { return p.id.indexOf('grid-') !== 0; });
    for (var row = 0; row < rows.length; row++) {
      for (var col = 0; col < rows[row].length;) {
        if (rows[row][col] !== '#') { col++; continue; }
        var start = col;
        while (rows[row][col] === '#') col++;
        this.platforms.push({ id: 'grid-' + row + '-' + start, x: 30 + start * 36,
          y: row * 36, w: (col - start) * 36, h: 36, kind: 'floor',
          solid: true, alive: true, alpha: 1, dx: 0, dy: 0 });
      }
    }
    this.activeGridMap = name;
  };

  Runtime.prototype.stepGridPlayer = function (dt, input) {
    var grid = this.level.gridMovement, state = this.gridStep, p = this.player;
    if (state.wait > 0) state.wait = Math.max(0, state.wait - dt);
    if (!state.target && state.wait === 0) {
      var dir = this.cardinal(input), dy = input.jump ? -1 : 0;
      if (dir || dy) {
        var target = { x: p.x + (dy ? 0 : dir * grid.cell), y: p.y + dy * grid.cell };
        var rect = { x: target.x, y: target.y, w: p.w, h: p.h };
        if (target.x >= 30 && target.x + p.w <= 930 && target.y >= 0 &&
            !this.overlapsSolid(rect)) {
          state.target = target;
          state.from = { x: p.x, y: p.y };
          state.elapsed = 0;
          if (dir && !dy) p.face = dir;
        }
      }
    }
    p.vx = 0; p.vy = 0; p.onGround = false; p.groundId = null;
    if (!state.target) return;
    state.elapsed += dt;
    var fraction = Math.min(1, state.elapsed / grid.stepTime);
    p.x = state.from.x + (state.target.x - state.from.x) * fraction;
    p.y = state.from.y + (state.target.y - state.from.y) * fraction;
    p.vx = (state.target.x - state.from.x) / grid.stepTime;
    p.vy = (state.target.y - state.from.y) / grid.stepTime;
    p.runT += dt;
    if (fraction === 1) {
      state.target = null;
      state.wait = grid.pause;
      p.vx = 0; p.vy = 0;
    }
  };

  // Input moves a committed platform cell; the actor only responds to contacts
  // and gravity. A companion can push sideways without enabling platform carry.
  Runtime.prototype.stepGridPlatform = function (dt, input) {
    var grid = this.level.gridMovement, control = grid.controlledPlatform;
    var state = this.gridStep, body = this.findById(control.id), p = this.player;
    var companions = (control.companions || []).map(function (c) { return c.id; });
    var oldX = body.x, oldY = body.y, oldFoot = p.y + p.h;
    if (state.wait > 0) state.wait = Math.max(0, state.wait - dt);
    if (!state.target && state.wait === 0) {
      var dir = this.cardinal(input), dy = input.jump ? -1 : 0;
      if (dir || dy) {
        var target = { x: body.x + (dy ? 0 : dir * grid.cell), y: body.y + dy * grid.cell };
        var rect = { x: target.x, y: target.y, w: body.w, h: body.h };
        var blocked = this.solidPlatforms().some(function (q) {
          return q.id !== body.id && companions.indexOf(q.id) < 0 && rectsOverlap(rect, q);
        });
        if (!blocked && target.x >= control.minX && target.x <= control.maxX && target.y >= control.minY) {
          state.target = target; state.from = { x: body.x, y: body.y }; state.elapsed = 0;
        }
      }
    }
    if (state.target) {
      state.elapsed += dt;
      var fraction = Math.min(1, state.elapsed / grid.stepTime);
      body.x = state.from.x + (state.target.x - state.from.x) * fraction;
      body.y = state.from.y + (state.target.y - state.from.y) * fraction;
      if (fraction === 1) { state.target = null; state.wait = grid.pause; }
    }
    body.dx = body.x - oldX; body.dy = body.y - oldY;
    for (var c of control.companions || []) {
      var q = this.findById(c.id), qx = q.x, qy = q.y;
      if (body.y <= c.activateY) q.alive = true;
      if (!q.alive) continue;
      q.w = q.h = approach(q.w, c.size, c.growthSpeed * dt);
      q.x = body.x + c.offsetX + (c.size - q.w) / 2;
      q.y = body.y + c.offsetY + (c.size - q.h) / 2;
      q.dx = q.x - qx; q.dy = q.y - qy;
      var contact = { x: q.x, y: q.y, w: q.w + (c.pushInset || 0), h: q.h };
      if (body.dx && rectsOverlap(p, contact)) {
        p.x = body.dx > 0 ? contact.x + contact.w : contact.x - p.w;
        p.face = body.dx > 0 ? 1 : -1;
      }
    }
    p.vx = 0;
    if (body.dy < 0 && p.x < body.x + body.w && p.x + p.w > body.x &&
        oldFoot <= oldY + 1 && p.y + p.h >= body.y) {
      p.y = body.y - p.h; p.vy = 0;
      if (this.solidPlatforms().some(function (q) {
        return q.id !== body.id && companions.indexOf(q.id) < 0 && rectsOverlap(p, q);
      })) { this.die('crush'); return; }
    }
    p.onGround = false; p.groundId = null;
    this.previousFoot = p.y + p.h;
    p.vy = Math.min(this.physics.maxFall, p.vy + this.physics.gravity * dt);
    p.y += p.vy * dt; this.contactVy = p.vy;
    this.resolveY();
    if (p.y > this.height + 90) this.die('fall');
  };

  Runtime.prototype.arrivePortal = function (arrival) {
    this.gridStep = { target: null, wait: 0, elapsed: 0 };
    var p = this.player;
    p.x = arrival.topLeft ? arrival.x : arrival.x - p.w / 2;
    p.y = arrival.topLeft ? arrival.y : arrival.y - p.h / 2;
    if (!arrival.topLeft && this.overlapsSolid(p)) {
      for (var k = 4; k <= 60; k += 4) {
        p.y = arrival.y - p.h / 2 - this.gravityDir * k;
        if (!this.overlapsSolid(p)) break;
      }
    }
    p.vx = 0; p.vy = 0;
    p.onGround = false; p.groundId = null;
    p.coyote = 0; p.buffer = 0;
    p.flightGravity = 0;
    this.airJumpsUsed = 0;
    this.spawnDust(p.x + p.w / 2, p.y + p.h / 2, 12);
    this.lastPortal.arrivedAt = this.time;
    this.lastPortal.arrival = { x: p.x, y: p.y };
    for (var j = 0; j < this.portals.length; j++) this.portals[j].cooldown = 0.35;
  };

  Runtime.prototype.stepRotors = function (dt) {
    var p = this.player;
    for (var i = 0; i < this.rotors.length; i++) {
      var body = this.rotors[i];
      body.previousX = body.x; body.previousY = body.y; body.previousAngle = body.angle;
      if (this.motionStarted) stepMover(body, dt);
      if (body.pivot && body.angle !== body.previousAngle) {
        var pivotAngle = body.angle * Math.PI / 180;
        body.x = body.pivot.x + body.pivotOffset.x * Math.cos(pivotAngle) -
          body.pivotOffset.y * Math.sin(pivotAngle);
        body.y = body.pivot.y + body.pivotOffset.x * Math.sin(pivotAngle) +
          body.pivotOffset.y * Math.cos(pivotAngle);
      }
      body.vertices = rotorVertices(body);
      if (!body.solid || !body.alive) continue;
      if (p.onGround && p.groundId === body.id) {
        if (rotorSupports(body)) {
          var angle = (body.angle - body.previousAngle) * Math.PI / 180;
          var dx = p.x + p.w / 2 - body.previousX, dy = p.y + p.h - body.previousY;
          p.x = body.x + dx * Math.cos(angle) - dy * Math.sin(angle) - p.w / 2;
          p.y = body.y + dx * Math.sin(angle) + dy * Math.cos(angle) - p.h;
          // Some source planks let a passive rider creep downhill.
          // Opt in per body; existing rotating rooms keep their contact behavior.
          p.x += body.slopeDrift * Math.sin(body.angle * Math.PI / 180) * dt;
        } else {
          p.onGround = false; p.groundId = null;
        }
      }
      // A rotating ceiling overtaking the actor is a crush, before contact resolution.
      if (body.hazardous && Math.abs(body.angle - body.previousAngle) > 1e-8 &&
          polygonContact({ x: p.x + 1, y: p.y + 1, w: p.w - 2, h: p.h - 2 }, body.vertices)) {
        this.die('rotor'); return;
      }
    }
  };

  Runtime.prototype.resolveRotors = function (oldFoot, oldGroundId) {
    var p = this.player;
    for (var i = 0; i < this.rotors.length; i++) {
      var body = this.rotors[i];
      if (!body.solid || !body.alive) continue;
      var x = p.x + p.w / 2, top = polygonTop(body.vertices, x);
      var previousTop = polygonTop(rotorVertices(body, true), x);
      var follow = oldGroundId === body.id && rotorSupports(body);
      if (!body.hazardous && rotorSupports(body) && top !== null && p.vy >= 0 &&
          (follow || (previousTop !== null && oldFoot <= previousTop + 3 && p.y + p.h >= top))) {
        if (!p.onGround || p.y + p.h >= top - 1) {
          p.y = top - p.h; p.vy = 0; p.onGround = true; p.groundId = body.id;
          p.jumpCut = false; this.airJumpsUsed = 0;
        }
        continue;
      }
      var contact = polygonContact(p, body.vertices);
      if (contact) {
        if (body.hazardous && contact.x > 1e-7) {
          // Keep feet on the floor while blocking entry into the slanted wall.
          // A normal displacement would push them into the rectangular floor.
          p.x += contact.depth * contact.depth / contact.x; p.vx = 0;
          continue;
        }
        p.x += contact.x; p.y += contact.y;
        if (Math.abs(contact.x) > Math.abs(contact.y)) p.vx = 0;
        else {
          p.vy = 0;
          if (contact.y < 0) { p.onGround = true; p.groundId = body.id; p.jumpCut = false; }
        }
      }
    }
  };

  Runtime.prototype.pushBlockX = function (block, target) {
    var oldX = block.x, direction = target - oldX;
    if (block.pushMinX !== undefined) target = Math.max(block.pushMinX, target);
    if (block.pushMaxX !== undefined) target = Math.min(block.pushMaxX, target);
    if (block.companion && block.companion.bounds) {
      target = clamp(target, block.companion.bounds[0], block.companion.bounds[1] - block.w);
    }
    var solids = this.solidPlatforms();
    for (var i = 0; i < solids.length; i++) {
      var q = solids[i];
      if (q.id === block.id || q.oneWay ||
          block.y >= q.y + q.h || block.y + block.h <= q.y) continue;
      if (direction > 0 && oldX + block.w <= q.x + 0.01 && target + block.w > q.x)
        target = Math.min(target, q.x - block.w);
      if (direction < 0 && oldX >= q.x + q.w - 0.01 && target < q.x + q.w)
        target = Math.max(target, q.x + q.w);
    }
    block.x = target;
    if (Math.abs(block.x - oldX - direction) > 0.01) block.pushVx = 0;
    return block.x - oldX;
  };

  Runtime.prototype.stepPushable = function (block, dt) {
    if (!block.alive) return;
    var companion = block.companion;
    if (companion && companion.active) {
      var velocity = companion.drift || 0;
      if (companion.followActor) {
        var gap = this.player.x + this.player.w / 2 - block.x - block.w / 2;
        velocity = Math.abs(gap) <= 3 ? 0 : Math.sign(gap) * companion.speed;
      }
      var requestedX = block.x + velocity * dt;
      this.pushBlockX(block, requestedX);
      if (companion.pingpong && Math.abs(block.x - requestedX) > 0.01)
        companion.drift = -companion.drift;
      block.pushVx = 0;
      if (companion.jumpOnInput && this.currentInput.jump && !this.previousInput.jump &&
          block.pushGrounded) block.pushVy = -(companion.jumpSpeed || this.physics.jumpSpeed);
    }
    if (block.motion && block.motion.active) {
      block.pushVx = 0;
      stepMover(block, dt);
    } else {
      if (block.pushGrounded) block.pushVx = approach(block.pushVx, 0, block.pushFriction * dt);
      else if (block.pushAirFriction) block.pushVx = approach(block.pushVx, 0, block.pushAirFriction * dt);
      this.pushBlockX(block, block.x + block.pushVx * dt);
    }
    var oldBottom = block.y + block.h;
    block.pushVy = Math.min(block.pushVy + (block.pushGravity === undefined ?
      this.physics.gravity : block.pushGravity) * dt, this.physics.maxFall);
    var nextY = block.y + block.pushVy * dt;
    block.pushGrounded = false;
    var solids = this.solidPlatforms();
    for (var i = 0; i < solids.length; i++) {
      var q = solids[i];
      if (q.id === block.id || block.x + block.w <= q.x || block.x >= q.x + q.w) continue;
      if (oldBottom <= q.y + 0.01 && nextY + block.h >= q.y) {
        nextY = Math.min(nextY, q.y - block.h);
        block.pushGrounded = true; block.pushVy = 0;
      }
    }
    block.y = nextY;
  };

  // Only explicitly marked, currently solid walls grant an airborne kick.
  Runtime.prototype.wallContact = function () {
    if (!this.level.hellWallJump || this.gravityAxis !== 'y' || this.gravityDir !== 1) return null;
    var p=this.player, cfg=this.level.hellWallJump;
    for (var q of this.solidPlatforms()) {
      if(q.oneWay || cfg.ids.indexOf(q.id)<0 || p.y+p.h<=q.y+3 || p.y>=q.y+q.h-3) continue;
      if(Math.abs(p.x+p.w-q.x)<= (cfg.reach||4)) return {id:q.id,away:-1};
      if(Math.abs(p.x-q.x-q.w)<= (cfg.reach||4)) return {id:q.id,away:1};
    }
    return null;
  };
  Runtime.prototype.resolveX = function (ramp) {
    var p = this.player;
    var solids = this.solidPlatforms();
    for (var i = 0; i < solids.length; i++) {
      var q = solids[i];
      if (this.ignoresEntryPlatform(q)) continue;
      if (this.level.downwardJump && q.dropSurface) continue;
      if (q.oneWay) continue;
      // A small descending top contact can land vertically before its side
      // blocks the actor. Keep the underside and deeper side contacts solid.
      if (q.topContactStep && this.gravityAxis === 'y' && this.gravityDir > 0 &&
          p.vy >= 0 && this.previousFoot >= q.y - 1 &&
          this.previousFoot <= q.y + q.topContactStep) continue;
      // A top rising from below the feet is resolved vertically. Resolving
      // its side first would push the actor out before that top can lift it.
      if (this.level.risingSolidSupport && this.gravityAxis === 'y' &&
          this.gravityDir > 0 && q.dy < 0 &&
          this.previousFoot <= q.y - q.dy + 1) continue;
      if (ramp && p.vx > 0 && q.x <= ramp.x + ramp.w &&
          q.x >= ramp.x + ramp.w - p.w && q.y === ramp.y1) continue;
      if (!rectsOverlap(p, q)) continue;
      if (q.pushable && !(q.motion && q.motion.active) &&
          p.vx !== 0 && this.gravityAxis === 'y') {
        var target = p.vx > 0 ? p.x + p.w : p.x - q.w;
        var amount = this.pushBlockX(q, target);
        q.dx += amount;
        if (amount !== 0) {
          q.pushVx = p.vx;
          p.x = p.vx > 0 ? q.x - p.w : q.x + q.w;
          continue;
        }
      }
      if (this.gravityAxis === 'x' && p.vx * this.gravityDir > 0) {
        p.onGround = true; p.groundId = q.id; p.jumpCut = false;
      }
      var sideVelocity = p.vx;
      if (this.level.relativeSideContacts && q.dx && this.motionDt)
        sideVelocity -= q.dx / this.motionDt;
      if (sideVelocity > 0) {
        p.x = q.x - p.w;
      } else if (sideVelocity < 0) {
        p.x = q.x + q.w;
      } else {
        if (p.x + p.w / 2 < q.x + q.w / 2) p.x = q.x - p.w;
        else p.x = q.x + q.w;
      }
      p.vx = 0;
      if (this.level.movingSideCrush && q.dx && solids.some(function(other) {
        return other.id !== q.id && !other.oneWay && rectsOverlap(p, other);
      })) {
        this.die('crush');
        return;
      }
    }
  };

  Runtime.prototype.resolveY = function () {
    var p = this.player;
    var solids = this.solidPlatforms();
    for (var i = 0; i < solids.length; i++) {
      var q = solids[i];
      if (this.ignoresEntryPlatform(q)) continue;
      if (this.level.downwardJump && q.dropSurface) {
        var edges = [q.y, q.y + q.h];
        for (var edgeIndex = 0; edgeIndex < edges.length; edgeIndex++) {
          var surfaceId = q.id + (edgeIndex ? '-bottom' : '');
          if (surfaceId === this.droppedSurface || this.contactVy <= 0 ||
              this.previousFoot > edges[edgeIndex] + 1 ||
              p.y + p.h < edges[edgeIndex] ||
              p.x + p.w <= q.x || p.x >= q.x + q.w) continue;
          p.y = edges[edgeIndex] - p.h;
          p.vy = 0; p.onGround = true; p.groundId = surfaceId;
          p.jumpCut = false; p.flightGravity = 0;
          this.airJumpsUsed = 0;
        }
        continue;
      }
      // Resolve against the platform's previous top. Another support in this
      // loop may already have zeroed vy, while this moving top still overtakes it.
      // A rising bounce tile may overtake a player who is still moving upward.
      // Contact is relative to that top, rather than world-space fall direction.
      var contactVelocity = this.contactVy;
      if (q.oneWay && (q.movingSupport || q.bouncePower && q.dy < 0))
        contactVelocity -= q.dy / this.motionDt;
      var oneWayTop = q.y - (q.dy || 0);
      if (this.level.risingPassThrough && q.dy < 0) oneWayTop = q.y;
      if (q.oneWay && (contactVelocity <= 0 || this.previousFoot > oneWayTop + 1)) continue;
      var hit = rectsOverlap(p, q);
      var wideSupport = this.level.wideSupportScale;
      if (!hit && wideSupport && p.w > 30 && p.vy > 0 &&
          this.previousFoot <= q.y && p.y + p.h >= q.y && Math.abs(p.vx) > 20) {
        var extra = p.w * (wideSupport - 1) / 2;
        hit = p.x - extra < q.x + q.w && p.x + p.w + extra > q.x;
      }
      if (!hit) continue;
      if (this.gravityAxis === 'x') {
        p.y = p.vy > 0 ? q.y - p.h : q.y + q.h;
        p.vy = 0;
        continue;
      }
      var risingTop = this.level.risingSolidSupport && this.gravityDir > 0 &&
        q.dy < 0 && this.previousFoot <= oneWayTop + 1;
      if (risingTop || (q.oneWay ? contactVelocity : p.vy) * this.gravityDir > 0) {
        p.y = this.gravityDir > 0 ? q.y - p.h : q.y + q.h;
        p.vy = 0;
        p.onGround = true;
        p.jumpCut = false;
        p.flightGravity = 0;
        p.groundId = q.id;
        this.airJumpsUsed = 0;
      } else if (p.vy * this.gravityDir < 0) {
        if (q.revealOnHead) {
          var revealed = this.findById(q.id);
          if (revealed) revealed.concealed = false;
        }
        p.y = this.gravityDir > 0 ? q.y + q.h : q.y - p.h;
        p.vy = 0;
        p.jumpCut = true;
      } else {
        if (this.gravityDir > 0) {
          if (p.y + p.h / 2 < q.y + q.h / 2) p.y = q.y - p.h;
          else p.y = q.y + q.h;
        } else {
          if (p.y + p.h / 2 > q.y + q.h / 2) p.y = q.y + q.h;
          else p.y = q.y - p.h;
        }
        p.onGround = true;
        p.groundId = q.id;
      }
    }
  };

  Runtime.prototype.rampY = function (r, x) {
    return r.y + r.y0 + (r.y1 - r.y0) * clamp((x - r.x) / r.w, 0, 1);
  };

  Runtime.prototype.stepBall = function (ball, dt) {
    var m = ball.ballMotion, remaining = dt;
    while (remaining > 1e-9) {
      var step = Math.min(remaining, 1 / 240);
      remaining -= step;
      ball.x += m.vx * step;
      ball.y += m.vy * step + m.gravity * step * step / 2;
      m.vy += m.gravity * step;
      var slope = 0, surface = null;
      for (var i = 0; i < this.ramps.length; i++) {
        var ramp = this.ramps[i];
        if (ball.x >= ramp.x && ball.x <= ramp.x + ramp.w) {
          slope = (ramp.y1 - ramp.y0) / ramp.w;
          surface = this.rampY(ramp, ball.x);
          break;
        }
      }
      if (surface === null) {
        var floor = this.findById(m.floor);
        if (floor && ball.x >= floor.x && ball.x <= floor.x + floor.w) surface = floor.y;
      }
      if (surface !== null) {
        var norm = Math.sqrt(1 + slope * slope), top = surface - ball.r * norm;
        var normalVelocity = (slope * m.vx - m.vy) / norm;
        if (ball.y > top && normalVelocity < 0) {
          ball.y = top;
          var tangentVelocity = (m.vx + slope * m.vy) / norm;
          tangentVelocity *= m.tangentRetention;
          normalVelocity *= -m.restitution;
          m.vx = (tangentVelocity + slope * normalVelocity) / norm;
          m.vy = (slope * tangentVelocity - normalVelocity) / norm;
          m.contacts++;
        }
      }
      if (m.left !== undefined && ball.x < m.left + ball.r) {
        ball.x = m.left + ball.r;
        m.vx = Math.abs(m.vx) * m.wallRestitution;
      }
    }
  };

  Runtime.prototype.followRamp = function (oldX, oldFoot, grounded) {
    var p = this.player, x = p.x + p.w / 2;
    if (this.gravityDir < 0 || !grounded || p.vy < 0) return null;
    var best = null;
    for (var i = 0; i < this.ramps.length; i++) {
      var r = this.ramps[i];
      if (!r.alive) continue;
      if (x < r.x || x > r.x + r.w) continue;
      if (Math.abs(oldFoot - this.rampY(r, oldX)) > 3) continue;
      if (!best || this.rampY(r, x) < this.rampY(best, x)) best = r;
    }
    var flatSupport = this.platforms.find(function (q) {
      return q.id === p.groundId && q.solid && q.alive;
    });
    if (best && flatSupport && flatSupport.y < this.rampY(best, x)) best = null;
    if (best) p.y = this.rampY(best, x) - p.h;
    return best;
  };

  Runtime.prototype.resolveRamp = function (oldFoot, followed) {
    var p = this.player, x = p.x + p.w / 2;
    if (this.gravityDir < 0 || p.vy < 0) return;
    for (var i = 0; i < this.ramps.length; i++) {
      var r = this.ramps[i];
      if (!r.alive) continue;
      if (x < r.x || x > r.x + r.w) continue;
      var y = this.rampY(r, x);
      if (r !== followed && (oldFoot > y + 3 || p.y + p.h < y)) continue;
      if (p.onGround && p.y + p.h < y - 0.1) continue;
      p.y = y - p.h;
      p.vy = 0;
      p.onGround = true;
      p.groundId = r.id;
      p.jumpCut = false;
      this.airJumpsUsed = 0;
      return;
    }
  };

  Runtime.prototype.interactWorld = function () {
    var p = this.player;
    var i, j;
    // A solid top can launch the player on contact, without a jump input.
    var top = p.onGround && this.findById(p.groundId);
    if (top && top.bouncePower) {
      p.vy = -top.bouncePower * this.gravityDir;
      p.onGround = false; p.groundId = null;
      p.coyote = 0; p.buffer = 0; p.jumpCut = true;
      this.airJumpsUsed = 0;
      top.bounceCount++;
      this.lastBounce = { id: top.id, count: top.bounceCount, time: this.time };
      this.play('bounce');
    }
    // 弹跳台
    for (i = 0; i < this.pads.length; i++) {
      var pad = this.pads[i];
      if (!pad.alive || !pad.solid) continue;
      if (pad.spring) {
        if (pad.requiresJump && !this.currentInput.jump) {
          pad.pressedAt = null; pad.compression = 0;
          continue;
        }
        var grounded = p.onGround && p.groundId === pad.id;
        if (grounded && pad.pressedAt === null && pad.cooldown === 0) pad.pressedAt = this.time;
        if (pad.pressedAt !== null) {
          pad.compression = clamp((this.time - pad.pressedAt) / pad.compressionTime, 0, 1);
          if (pad.compression === 1) {
            pad.pressedAt = null; pad.compression = 0;
            var barLeft = pad.x + (pad.w - pad.barW) / 2;
            if (p.x + p.w > barLeft && p.x < barLeft + pad.barW &&
                Math.abs(p.y + p.h - pad.y) < 40) {
              p.vy = -(pad.power + (this.level.ballisticJump ?
                this.physics.gravity * this.motionDt / 2 : 0));
              p.flightGravity = pad.flightGravity;
              p.onGround = false; p.groundId = null;
              p.coyote = 0; p.buffer = 0; p.jumpCut = true;
              pad.cooldown = 0.18; pad.bounceCount++;
              this.lastBounce = { id: pad.id, count: pad.bounceCount, time: this.time };
              this.play('bounce');
            }
          }
        }
        continue;
      }
      if (pad.cooldown > 0) continue;
      var trig = {
        x: pad.x + 4,
        y: this.gravityDir > 0 ? pad.y - 10 : pad.y - 4,
        w: pad.w - 8,
        h: 16
      };
      if (rectsOverlap(p, trig)) {
        p.vy = -pad.power * this.gravityDir;
        p.onGround = false;
        p.groundId = null;
        p.jumpCut = true;
        this.airJumpsUsed = 0;
        pad.cooldown = 0.25;
        this.play('bounce');
        this.spawnDust(p.x + p.w / 2, p.y + p.h, 8);
      }
    }
    // 传送门
    for (i = 0; i < this.portals.length; i++) {
      var pa = this.portals[i];
      if (pa.hidden || !pa.enabled || pa.cooldown > 0 || this.portalTransit) continue;
      var pcx = p.x + p.w / 2;
      var pcy = p.y + p.h / 2;
      var dx = pcx - pa.x;
      var dy = pcy - pa.y;
      if (pa.square) {
        if (!rectsOverlap(p, { x: pa.x - 18, y: pa.y - 18, w: 36, h: 36 })) continue;
      } else if (dx * dx + dy * dy > (pa.r * 0.82) * (pa.r * 0.82)) continue;
      if (pa.trap) {
        pa.uses++;
        this.die('portal');
        break;
      }
      var groupCount = pa.arrivalGroup ? this.portalGroupUses[pa.arrivalGroup] || 0 : 0;
      var arrival = pa.groupArrivals ? pa.groupArrivals[Math.min(groupCount, pa.groupArrivals.length - 1)] :
        pa.arrivals ? pa.arrivals[pa.uses] : null;
      var target = arrival && arrival.to ? arrival.to : pa.to;
      var tx = null, ty = null;
      if (typeof target === 'string') {
        var dest = this.portals.find(function (q) { return q.id === target; });
        if (dest) { tx = dest.x; ty = dest.y; }
      } else if (target) {
        tx = target.x; ty = target.y;
      }
      if (tx === null) continue;
      pa.uses++;
      if (pa.arrivalGroup) this.portalGroupUses[pa.arrivalGroup] = groupCount + 1;
      this.lastPortal = { from: { x: pcx, y: pcy }, to: { x: tx, y: ty },
        id: pa.id, count: pa.uses, time: this.time };
      this.spawnDust(pcx, pcy, 12);
      var transit = { x: tx, y: ty, topLeft: pa.topLeft,
        remaining: pa.transitTime };
      if (pa.oneUse || (pa.arrivals && pa.uses >= pa.arrivals.length)) pa.enabled = false;
      if (pa.hideOnUse) pa.hidden = true;
      var actions = pa.actions.concat(arrival && arrival.actions || []);
      for (j = 0; j < actions.length; j++) this.queueAction(actions[j], 0);
      if (transit.remaining > 0) this.portalTransit = transit;
      else this.arrivePortal(transit);
      this.play('portal');
      break;
    }
    // 触发板
    for (i = 0; i < this.sensors.length; i++) {
      var sen = this.sensors[i];
      if (sen.hidden || !sen.enabled) continue;
      if (sen.resetOnLeave) {
        var touching = rectsOverlap(p, sen.hitBox || sen) &&
          (sen.face !== 'up' || p.onGround);
        if (!touching) { sen.touching = false; sen.fired = false; sen.cooldown = 0; continue; }
        if (sen.touching) continue;
        sen.touching = true;
      }
      if (!sen.once && sen.cooldown > 0) { sen.cooldown -= 1 / 120; continue; }
      if (sen.once && sen.fired) continue;
      if (sen.kind === 'flightbutton') {
        if (!this.flight.active || !circleRect(sen.x + sen.r, sen.y + sen.r, sen.r, p)) continue;
      } else {
        if (!rectsOverlap(p, sen.hitBox || sen)) continue;
        if (sen.face === 'up' && (!p.onGround || p.y + p.h > sen.y + sen.h + 2)) continue;
        if (sen.face === 'down' && !(this.contactVy < 0)) continue;
      }
      sen.fired = true;
      sen.firedAt = this.time;
      if (sen.hideOnUse) sen.hidden = true;
      sen.cooldown = 0.8;
      for (j = 0; j < sen.actions.length; j++) {
        if (sen.actions[j].delay) this.queueAction(sen.actions[j]);
        else this.runAction(sen.actions[j]);
      }
    }
    // 假门
    for (i = 0; i < this.fakeDoors.length; i++) {
      var fd = this.fakeDoors[i];
      if (fd.used) continue;
      if (!rectsOverlap(p, fd)) continue;
      fd.used = true;
      fd.alpha = fd.usedAlpha;
      this.play('doorhide');
      for (j = 0; j < fd.actions.length; j++) this.runAction(fd.actions[j]);
    }
    // Automatic rooms change the next floor rebound through ordinary sensors.
    // Process contacts first so a disappearing floor button affects this launch.
    var bounce = this.automaticBounce;
    if (bounce) {
      p.buffer = 0; p.coyote = 0;
      if (!p.onGround) bounce.landedAt = null;
      else {
        if (bounce.landedAt === null) bounce.landedAt = this.time;
        if (bounce.height > 0 && this.time - bounce.landedAt >= bounce.delay) {
          p.vy = -(Math.sqrt(2 * this.physics.gravity * bounce.height) +
            this.physics.gravity * this.motionDt / 2);
          p.onGround = false; p.groundId = null; p.jumpCut = true;
          bounce.landedAt = null; bounce.count++;
          this.play('bounce');
        }
      }
    }
  };

  Runtime.prototype.visualBody = function (player) {
    var p = player || this.player, body = this.level.motionBody;
    if (!body || !(Math.abs(p.vx) > 20 || body.retainInAir && !p.onGround)) return p;
    var offsetY = this.level.referenceGravitySprite && this.gravityDir < 0 ?
      p.h - body.h - body.y : body.y;
    return { x: p.x + (p.w - body.w) / 2, y: p.y + offsetY,
      w: body.w, h: body.h };
  };

  Runtime.prototype.spikeRect = function (s) {
    if (s.enabled === false || s.lethal === false) return null;
    if (s.rise < 0.42) return null;
    var h = s.h * s.rise;
    var y;
    if (s.dir === 'up') y = s.y + s.h - h;
    else if (s.dir === 'down') y = s.y - s.h + h;
    else y = s.y;
    if (s.collisionBox) {
      var box = s.collisionBox;
      return {x:s.x+box[0],y:y+box[1],w:box[2],h:box[3]*s.rise};
    }
    return { x: s.x + 4, y: y + 6, w: s.w - 8, h: Math.max(1, h - 7) };
  };

  Runtime.prototype.checkHazards = function () {
    PROJECTILES.hazards(this);
    if (this.status !== 'playing') return;
    var visual = this.visualBody(), body = this.player;
    var p = this.level.motionHazardBody ?
      { x: body.x, y: visual.y, w: body.w, h: visual.h } : body;
    var inset = this.level.hazardInset || 0;
    var dx = Math.min(inset, p.w * 0.4), dy = Math.min(inset, p.h * 0.25);
    var spikePlayer = inset ? { x: p.x + dx, y: p.y + dy, w: p.w - 2 * dx, h: p.h - 2 * dy } : p;
    var i, r;
    for (i = 0; i < this.fallingBodies.length; i++) {
      var body = this.fallingBodies[i];
      if (!body.alive || !['falling', 'rolling'].includes(body.state)) continue;
      var box = body.fallBox || [3, 0, body.w - 6, body.h];
      r = { x: body.x + box[0], y: body.y + box[1], w: box[2], h: box[3] };
      if (body.retain && (p.groundId === body.id ||
          this.previousFoot <= r.y - body.dy + 1)) continue;
      if (rectsOverlap(p, r)) { this.die(body.state === 'rolling' ? 'rolling-body' : 'falling-body'); return; }
    }
    for (i = 0; i < this.shards.length; i++) {
      var shard = this.shards[i];
      if (shard.life > 0 && rectsOverlap(p, shard)) { this.die('shard'); return; }
    }
    for (i = 0; i < this.spikes.length; i++) {
      var spike = this.spikes[i];
      if (spike.collisionPixels) {
        if (spike.enabled === false || spike.lethal === false || spike.rise < 0.42) continue;
        for (var bandIndex = 0; bandIndex < spike.collisionPixels.length; bandIndex++) {
          var band = spike.collisionPixels[bandIndex];
          if (spikePlayer.y >= spike.y + band[1] + band[3] ||
              spikePlayer.y + spikePlayer.h <= spike.y + band[1]) continue;
          if (rectsOverlap(spikePlayer, {x:spike.x+band[0],y:spike.y+band[1],w:band[2],h:band[3]})) {
            this.die('spike'); return;
          }
        }
        continue;
      }
      r = this.spikeRect(spike);
      if (r && rectsOverlap(spikePlayer, r)) { this.die('spike'); return; }
    }
    for (i = 0; i < this.blocks.length; i++) {
      var b = this.blocks[i];
      r = { x: b.x + 5, y: b.y + 5, w: b.w - 10, h: b.h - 10 };
      if (rectsOverlap(p, r)) { this.die('block'); return; }
    }
    for (i = 0; i < this.crushers.length; i++) {
      var c = this.crushers[i];
      if (!c.alive) continue;
      if (rectsOverlap(p, { x: c.x + 3, y: c.y + 3, w: c.w - 6, h: c.h - 6 })) {
        this.die('crusher');
        return;
      }
    }
    for (i = 0; i < this.saws.length; i++) {
      var s = this.saws[i];
      if (!s.alive || s.lethal === false || s.support || s.push) continue;
      if (!circleRect(s.x, s.y, s.r * s.collisionScale, p)) continue;
      if (s.bladeVertices) {
        var cosine = Math.cos(s.spin), sine = Math.sin(s.spin);
        var contours = (s.bladeContours || [s.bladeVertices]).map(function (contour) {
          return contour.map(function (v) {
            return [s.x + v[0] * cosine - v[1] * sine,
              s.y + v[0] * sine + v[1] * cosine];
          });
        });
        if (!outlineRect(contours, p)) continue;
      }
      this.die('saw'); return;
    }
    for (i = 0; i < this.pickups.length; i++) {
      var k = this.pickups[i];
      var pickupHit = k.kind === 'dot' && k.trap ?
        circleRect(k.x + k.w / 2, k.y + k.h / 2, k.drawRadius, p) : rectsOverlap(p, k);
      if (!k.used && !k.hidden && pickupHit) {
        k.used = true;
        this.play('key');
        if (k.trap) {
          this.die('keyTrap');
          return;
        }
        for (var ki = 0; ki < k.actions.length; ki++) this.queueAction(k.actions[ki]);
      }
    }
  };

  Runtime.prototype.stepFallingBodies = function (dt) {
    var self = this;
    this.fallingBodies.forEach(function (b) {
      b.dx = b.dy = 0;
      if (!b.alive) return;
      var ox = b.x, oy = b.y;
      if (b.state === 'rolling') {
        b.x = approach(b.x, b.roll.to, b.roll.speed * dt);
        b.dx = b.x - ox;
        if (b.x === b.roll.to) { b.alive = false; b.state = 'cleared'; }
        return;
      }
      if (b.state !== 'falling') return;
      if (b.trackPlayer) {
        var targetX = self.player.x + self.player.w / 2 - b.w / 2;
        if (b.trackPlayer.minX !== undefined) targetX = Math.max(targetX, b.trackPlayer.minX);
        if (b.trackPlayer.maxX !== undefined) targetX = Math.min(targetX, b.trackPlayer.maxX);
        b.x = b.trackPlayer.speed === undefined ? targetX :
          approach(b.x, targetX, b.trackPlayer.speed * dt);
      }
      if (b.acceleration) b.fallVelocity = approach(b.fallVelocity === undefined ? b.speed : b.fallVelocity,
        b.maxSpeed || 180, b.acceleration * dt);
      b.y = approach(b.y, b.landY, (b.fallVelocity === undefined ? (b.speed || 180) : b.fallVelocity) * dt);
      if (b.travel && (b.travel.startY === undefined || b.y >= b.travel.startY))
        b.x = approach(b.x, b.travel.to, b.travel.speed * dt);
      var surfaceHit = false;
      if (b.landOnPlatforms) self.platforms.forEach(function (surface) {
        if (!surface.solid || !surface.alive || surface.falling || surface.w <= 0 || surface.h <= 0 ||
            b.x + b.w <= surface.x || b.x >= surface.x + surface.w) return;
        if (oy + b.h <= surface.y - (surface.dy || 0) + 1 &&
            b.y + b.h >= surface.y) {
          b.y = Math.min(b.y, surface.y - b.h); surfaceHit = true;
        }
      });
      b.dx = b.x - ox; b.dy = b.y - oy;
      if (b.y !== b.landY && !surfaceHit) return;
      if (b.retain) { b.state = 'settled'; return; }
      if (b.roll) {
        b.state = 'rolling'; b.y = b.roll.y;
        b.pixels = b.roll.pixels; b.fallBox = b.roll.box || [3, 0, b.w - 6, 24];
        b.dy = b.y - oy;
        return;
      }
      b.state = 'shattered'; b.alive = false;
      var spread = b.shatter || {};
      // The same deterministic spread is used after every restart.
      [-1, 1].forEach(function (sign) {
        for (var n = 0; n < 4; n++) self.shards.push({
          x: b.x + b.w / 2, y: b.y + b.h - 9, w: 6, h: 6,
          vx: sign * ((spread.speed || 24) + n * (spread.velocityStep === undefined ? 12 : spread.velocityStep)),
          vy: -80 - n * 22, life: spread.life || 0.85
        });
      });
      self.play('crumble');
    });
    this.shards.forEach(function (s) {
      s.life -= dt; s.vy += 420 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    });
    this.shards = this.shards.filter(function (s) { return s.life > 0; });
  };

  Runtime.prototype.checkDoor = function () {
    if (this.multiActorStepping) return;
    var d = this.door;
    if (d.hidden || d.locked || d.alpha < 0.35) return;
    if (this.level.doorRequiresPickups &&
        this.pickups.some(function (pickup) { return !pickup.trap && !pickup.used; })) return;
    // Opt-in simultaneous grounded goals, checked after every actor's hazards.
    if (this.level.actorGoals && !this.level.actorGoals.every(function(g){
      var a=this.players[g.actor];
      return a&&a.onGround&&a.groundId===g.groundId&&a.x+a.w/2>=g.minX&&a.x+a.w/2<=g.maxX;
    },this)) return;
    var p = this.stationaryPlayer || this.player;
    var goalSupportDistance = this.gravityDir < 0 ?
      Math.abs(p.y - d.y) : Math.abs(p.y + p.h - d.y - d.h);
    if (this.level.doorRequiresGround &&
        ((!p.onGround && !this.automaticBounce) ||
          goalSupportDistance > (this.automaticBounce ? 0.01 : 3))) return;
    var insetX=this.level.doorScalesHitbox?Math.min(6,d.w/6):6;
    var insetY=this.level.doorScalesHitbox?Math.min(4,d.h/9):4;
    var hit = { x: d.x + insetX, y: d.y + insetY, w: d.w - insetX*2, h: d.h - insetY };
    if (rectsOverlap(p, hit)) {
      if (this.level.hideWinningActor) p.hiddenAfterWin = true;
      this.status = 'won';
      this.statusT = 0;
      this.play('win');
      for (var i = 0; i < 26; i++) {
        var ang = Math.random() * Math.PI * 2;
        var sp = 40 + Math.random() * 150;
        this.particles.push({
          x: d.x + d.w / 2, y: d.y + d.h / 2,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60,
          r: 1.5 + Math.random() * 3,
          life: 0.6 + Math.random() * 0.8, max: 1.4,
          color: ['#ffcf4a', '#fff3c4', '#ff9f43'][(Math.random() * 3) | 0],
          gravity: 280
        });
      }
    }
  };

  Runtime.prototype.die = function (cause) {
    if (this.status !== 'playing') return;
    this.status = 'dead';
    this.statusT = 0;
    this.deathCause = cause || 'trap';
    // Visual snapshot only: the dying actor may be a secondary body.
    this.deathVisual = {x:this.player.x,y:this.player.y,w:this.player.w,h:this.player.h,face:this.player.face};
    this.spawnDeath();
    this.play('death');
    this.addShake(11, 0.45);
  };

  Runtime.prototype.updateParticles = function (dt) {
    for (var i = this.particles.length - 1; i >= 0; i--) {
      var p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      p.vy += (p.gravity || 600) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= (1 - Math.min(1, dt * 1.2));
    }
  };

  Runtime.prototype.updateShake = function (dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakePower = 0;
    }
  };

  return {
    Runtime: Runtime,
    createRuntime: function (level) { return new Runtime(level); },
    VIEW_W: VIEW_W,
    VIEW_H: VIEW_H,
    PLAYER_W: PLAYER_W,
    PLAYER_H: PLAYER_H,
    RUN_SPEED: RUN_SPEED,
    JUMP_V: JUMP_V
  };
});

/* Visible-source projectile reconstruction. Timing and steering remain estimates. */
(function (root) {
  'use strict';
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function init(r) {
    r.projectiles = [];
    r.projectileSerial = 0;
    r.projectileImpacts = {};
    r.projectileSequenceStep = 0;
    r.emitters = (r.level.projectileEmitters || []).map(function (e) {
      return Object.assign({}, e, { nextAt: e.start || 0, emitted: 0 });
    });
    r.launchPads = (r.level.launchPads || []).map(function (p) {
      return Object.assign({}, p, { bounceCount: 0, cooldown: 0 });
    });
  }
  function fire(r, shot) {
    r.projectiles.push(Object.assign({ id: 'shot-' + (++r.projectileSerial),
      w: 36, h: 24, vx: 180, vy: 0, age: 0, alive: true }, shot));
    r.play('bounce');
  }
  function action(r, a) {
    if (a.type === 'projectileFire') { fire(r, a.shot); return true; }
    if (a.type === 'projectileEmitter') {
      r.emitters.filter(function (e) { return a.ids.includes(e.id); }).forEach(function (e) {
        Object.assign(e, a.values);
        if (a.restart) { e.nextAt = r.time + (a.wait || 0); e.emitted = 0; }
      });
      if (a.clear) r.projectiles.forEach(function (b) { b.alive = false; });
      return true;
    }
    if (a.type === 'projectileDamage') {
      var wall = r.findById(a.id);
      if (!wall || !wall.alive) return true;
      r.projectileImpacts[a.id] = (r.projectileImpacts[a.id] || 0) + 1;
      if (a.amount) {
        var removed = Math.min(wall.w, a.amount);
        wall.x += removed; wall.w -= removed;
      } else wall.w = 0;
      if (!wall.w) { wall.solid = false; wall.alive = false; wall.alpha = 0; }
      r.play('crumble'); r.addShake(3, 0.12);
      return true;
    }
    if (a.type === 'projectileSequence') {
      var sequence = r.level.projectileSequence, step = r.projectileSequenceStep;
      if (!sequence || sequence.ids[step] !== a.id) return true;
      r.projectileSequenceStep++;
      sequence.wallIds.forEach(function (id) {
        var wall = r.findById(id);
        wall.h = sequence.bottoms[r.projectileSequenceStep];
        if (!wall.h) { wall.alive = false; wall.solid = false; wall.alpha = 0; }
      });
      (sequence.actions[step] || []).forEach(function (command) { r.queueAction(command); });
      return true;
    }
    return false;
  }
  function step(r, dt) {
    r.emitters.forEach(function (e) {
      if (e.enabled === false || e.count !== undefined && e.emitted >= e.count) return;
      if (r.time >= e.nextAt) {
        fire(r, e.shot); e.emitted++;
        e.nextAt += e.period;
      }
    });
    r.projectiles.forEach(function (b) {
      if (!b.alive) return;
      b.age += dt;
      if (b.homing && b.age >= (b.homing.delay || 0)) {
        var dx = r.player.x + r.player.w / 2 - b.x - b.w / 2;
        var dy = r.player.y + r.player.h / 2 - b.y - b.h / 2;
        var length = Math.hypot(dx, dy) || 1, speed = b.homing.speed;
        var blend = Math.min(1, b.homing.turn * dt);
        b.vx += (dx / length * speed - b.vx) * blend;
        b.vy += (dy / length * speed - b.vy) * blend;
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      var wall = b.target && r.findById(b.target);
      if (wall && wall.alive && overlap(b, wall)) {
        b.alive = false;
        (b.onImpact || []).forEach(function (command) { r.runAction(command); });
      }
      var top = r.level.verticalScroll ? -r.level.verticalScroll.maxOffset - 90 : -90;
      if (b.x < -60 || b.x > 1020 || b.y < top || b.y > 630 ||
          b.age > (b.life || 25)) b.alive = false;
    });
    r.projectiles = r.projectiles.filter(function (b) { return b.alive; });
  }
  function interact(r) {
    var p = r.player;
    r.launchPads.forEach(function (pad) {
      pad.cooldown = Math.max(0, pad.cooldown - r.motionDt);
      if (pad.cooldown || !overlap(p, { x: pad.x - 3, y: pad.y - 6,
          w: pad.w + 6, h: 9 })) return;
      p.vy = -pad.power; p.onGround = false; p.groundId = null;
      p.coyote = 0; p.buffer = 0; p.jumpCut = true;
      pad.cooldown = 0.2; pad.bounceCount++;
      r.lastBounce = { id: pad.id, count: pad.bounceCount, time: r.time };
      r.play('bounce');
    });
  }
  function hazards(r) {
    var actor = r.player, p = { x: actor.x + 2, y: actor.y + 3,
      w: actor.w - 4, h: actor.h - 6 };
    for (var b of r.projectiles) {
      // A narrow capsule approximates the visible rounded projectile.
      if (overlap(p, { x: b.x + 3, y: b.y + 6, w: b.w - 6, h: b.h - 12 })) {
        r.die('projectile'); return;
      }
    }
  }
  var api = { init: init, action: action, step: step, interact: interact, hazards: hazards };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OODProjectiles = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

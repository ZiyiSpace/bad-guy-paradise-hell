/* Observation conditions for reference routes; no physics or world changes. */
module.exports = function routeCondition(r, phase, elapsed) {
  if (phase.collectDots) return r.pickups.every(p=>p.trap||p.used);
  if (phase.untilGroundPrefix) return elapsed > 0.05 && r.player.onGround &&
    typeof r.player.groundId === 'string' && r.player.groundId.startsWith(phase.untilGroundPrefix);
  if (phase.untilLanding) {
    const c=phase.untilLanding;
    return elapsed>0.05&&r.player.onGround&&r.player.groundId===c.id&&
      Math.abs(r.player.x-c.x)<=(c.tolerance||7)&&(!c.stop||Math.abs(r.player.vx)<60);
  }
  if (phase.untilPlayerOrbit) {
    const c=phase.untilPlayerOrbit,angle=r.playerOrbit.angle;
    const delta=Math.atan2(Math.sin(angle-c.angle),Math.cos(angle-c.angle));
    return Math.abs(delta)<c.tolerance;
  }
  if (phase.untilPlatformEdge) {
    const c = phase.untilPlatformEdge, body = r.findById(c.id);
    const x = c.edge === 'left' ? body.x + 3 : body.x + body.w - r.player.w - 3;
    return r.player.onGround && r.player.groundId === body.id &&
      Math.abs(r.player.x - x) <= 5 &&
      (c.minX === undefined || body.x >= c.minX) &&
      (c.maxX === undefined || body.x <= c.maxX);
  }
  if (phase.untilActorsBelow !== undefined)
    return r.players.every(p=>p.y>phase.untilActorsBelow);
  if (phase.untilRingPhase) {
    const c = phase.untilRingPhase, saw = r.findById(c.id);
    const angle = Math.atan2(saw.y - saw.orbit.y, saw.x - saw.orbit.x);
    const delta = Math.atan2(Math.sin(angle - c.angle), Math.cos(angle - c.angle));
    return Math.abs(delta) < c.tolerance;
  }
  if (phase.untilDoorReturn) return r.door.x > phase.untilDoorReturn.x &&
    r.door.y > phase.untilDoorReturn.y && r.door.y < r.player.y + 160;
  if (phase.untilBelowPlatform) {
    const platform = r.findById(phase.untilBelowPlatform);
    return !!platform && r.player.y >= platform.y + platform.h + 3;
  }
  if (phase.untilStopX !== undefined) return elapsed > 0.05 &&
    Math.abs(r.player.x - phase.untilStopX) <= (phase.stopTolerance===undefined?14:phase.stopTolerance) &&
    Math.abs(r.player.vx) < 50;
  if (phase.untilPhysics) {
    const c = phase.untilPhysics;
    return elapsed > 0.05 && r.physics[c.key] === c.value &&
      (phase.holdX === undefined || Math.abs(r.player.x - phase.holdX) <= 6);
  }
  if (phase.untilShot) {
    const c = phase.untilShot;
    return r.projectiles.some(b => (c.y === undefined || Math.abs(b.y - c.y) < 8) &&
      b.x < r.player.x && b.x > r.player.x - c.behind);
  }
  if (phase.untilRotorCentered) {
    const body = r.findById(phase.untilRotorCentered);
    return elapsed > 0.05 && r.player.onGround &&
      Math.abs(body.x - r.player.x - r.player.w / 2) < 8;
  }
  if (phase.flipTo !== undefined) return elapsed > 0.06 && r.player.onGround &&
    Math.abs(r.player.x - phase.flipTo) < 10 &&
    (phase.groundY === undefined || Math.abs(r.player.y - phase.groundY) < 2);
  if (phase.untilSensor) return !!r.findById(phase.untilSensor)?.fired;
  if (phase.untilWrap) return r.wrapCounts[phase.untilWrap.axis] >= phase.untilWrap.count;
  if (phase.untilEvent !== undefined) return !!r.events[phase.untilEvent]?.fired;
  if (phase.untilPit) {
    const p = r.pits.find(q => q.id === phase.untilPit.id);
    return !!p && p.enabled && p.top <= phase.untilPit.top;
  }
  if (phase.untilGroundAtX !== undefined) return elapsed > 0.05 && r.player.onGround &&
    Math.abs(r.player.x - phase.untilGroundAtX) <= 6;
  if (phase.untilGround && r.player.onGround && elapsed > 0.05) return true;
  if (phase.for !== undefined) return elapsed >= phase.for;
  if (phase.untilX !== undefined) return phase.dir === 'left' ? r.player.x <= phase.untilX : r.player.x >= phase.untilX;
  if (phase.untilGroundId) return elapsed > 0.05 && r.player.onGround && r.player.groundId === phase.untilGroundId;
  if (phase.untilRisingSupport) {
    const s = r.findById(phase.untilRisingSupport.id);
    return elapsed > 0.05 && r.player.onGround && r.player.groundId === s.id &&
      s.dy < 0 && s.y - s.r <= phase.untilRisingSupport.top;
  }
  if (phase.untilTrainReversed) return r.platformTrain.direction === 1;
  if (phase.untilBounce) {
    const pad = r.findById(phase.untilBounce.id);
    return !!pad && pad.bounceCount >= phase.untilBounce.count;
  }
  if (phase.untilPortal) {
    const p = r.findById(phase.untilPortal.id);
    return !!p && p.uses >= (phase.untilPortal.count || 1) &&
      (!phase.untilPortal.arrived || !r.portalTransit);
  }
  if (phase.untilY) {
    const c = phase.untilY;
    return (!c.falling || r.player.vy > 0 || c.allowLanded && r.player.onGround) &&
      (!c.rising || r.player.vy < 0) &&
      (!c.xRange || r.player.x >= c.xRange[0] && r.player.x <= c.xRange[1]) &&
      (c.compare === 'lte' ? r.player.y <= c.to : r.player.y >= c.to);
  }
  if (phase.untilVisible) {
    const p = r.findById(phase.untilVisible);
    return !!p && p.solid && p.alive;
  }
  if (phase.untilEntity) {
    const c = phase.untilEntity, p = r.findById(c.id);
    if (!p || p.alive === false) return false;
    if (c.movingRight && (!p.motion || p.motion.target <= p.x)) return false;
    const value = p[c.axis || 'x'];
    return c.compare === 'lte' ? value <= c.to : c.compare === 'gte' ? value >= c.to : Math.abs(value - c.to) < 0.01;
  }
  if (phase.untilRelative) {
    const c = phase.untilRelative, a = r.findById(c.id);
    if (!a || a.alive === false || (c.returning && (!a.motion || a.motion.target >= a.x))) return false;
    const delta = r.player.x - a.x;
    return c.compare === 'lte' ? delta <= c.to : delta >= c.to;
  }
  return !!phase.untilGround && r.player.onGround && elapsed > 0.05;
};

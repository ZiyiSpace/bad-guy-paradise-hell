/* Observe moving spring bars and issue ordinary direction inputs. */
module.exports = function routeInput(r, phase, elapsed) {
  const input = {
    left: phase.run === 'left', right: phase.run === 'right',
    jump: !!phase.jump || (phase.jumpFor !== undefined && elapsed < phase.jumpFor)
  };
  if (phase.dodgeShots) {
    input.jump = r.projectiles.some(b => b.vx < 0 && Math.abs(b.y - r.player.y) < 12 &&
      b.x > r.player.x && b.x < r.player.x + (Number(phase.dodgeShots) || 105)) && !r.prevJump && r.player.onGround;
    if (r.prevJump && r.player.vy < 0) input.jump = true;
  }
  if (phase.dodgeSaws) {
    input.jump = r.player.onGround && !r.prevJump && r.saws.some(s => {
      if (!s.alive || Math.abs(s.y - r.player.y) > 36 || !s.motion?.active) return false;
      const speed = s.motion.target > s.x ? s.motion.speed : -s.motion.speed;
      const closing = (s.x - r.player.x) * (speed - r.player.vx) < 0;
      return closing && Math.abs(s.x - r.player.x) < Number(phase.dodgeSaws);
    });
    if (r.prevJump && r.player.vy * r.gravityDir < 0) input.jump = true;
  }
  if (phase.flapAtY !== undefined || phase.flightPipes) {
    let target = phase.flapAtY;
    if (phase.flightPipes) {
      const pipes = r.platforms.filter(p => p.id.startsWith('pipe-bottom-')).sort((a, b) => a.x - b.x);
      const next = r.flight.direction > 0 ? pipes.find(p => p.x + p.w > r.player.x + 2) :
        pipes.reverse().find(p => p.x < r.player.x + r.player.w - 2);
      target = next ? next.y - 36 : 265;
    }
    input.left = input.right = false;
    input.jump = !r.prevJump && (!r.flight.active || r.player.y >= target);
  }
  if (phase.followSpring || phase.followPlatform) {
    const pad = r.findById(phase.followSpring || phase.followPlatform);
    const delta = pad.x + pad.w / 2 - (r.player.x + r.player.w / 2);
    input.left = delta < -6; input.right = delta > 6;
  }
  if (phase.followRotor) {
    const body = r.findById(phase.followRotor);
    const delta = body.x - (r.player.x + r.player.w / 2);
    input.left = delta < -6; input.right = delta > 6;
  }
  if (phase.holdX !== undefined) {
    const delta = phase.holdX - r.player.x;
    input.left = delta < -4; input.right = delta > 4;
  }
  if (phase.brakeX !== undefined) {
    const friction = r.physics.airFriction || r.physics.friction;
    const predicted = r.player.x + r.player.vx * Math.abs(r.player.vx) / (2 * friction);
    input.left = predicted > phase.brakeX + 6;
    input.right = predicted < phase.brakeX - 6;
  }
  if (phase.jetY !== undefined) {
    input.jump = r.player.y >= phase.jetY + (r.prevJump ? -30 : 30);
  }
  if (phase.jetSensor) {
    const sensor = r.findById(phase.jetSensor);
    const target = sensor.y + sensor.h / 2 - r.player.h / 2;
    input.jump = r.player.y >= target + (r.prevJump ? -30 : 30);
  }
  if (phase.jetBrakeY !== undefined) {
    const predicted = r.player.y + r.player.vy * Math.abs(r.player.vy) / r.physics.gravity;
    input.jump = predicted >= phase.jetBrakeY + (r.prevJump ? -3 : 3);
  }
  if (phase.hop) input.jump = r.player.onGround && !r.prevJump;
  if (phase.movingLeftEdgeHop) {
    const support = r.findById(r.player.groundId);
    input.jump = !!support && r.player.onGround && !r.prevJump &&
      r.player.x - support.x <= 42;
  }
  if (phase.followDoor) {
    const delta = r.door.x + r.door.w / 2 - r.player.x - r.player.w / 2;
    input.left = delta < -3; input.right = delta > 3;
  }
  if (phase.flipTo !== undefined) {
    const delta = phase.flipTo - r.player.x;
    input.left = delta < -4; input.right = delta > 4;
    input.jump = elapsed < 0.04;
  }
  if (phase.followPortal && !r.portalTransit) {
    const portal = r.findById(phase.followPortal);
    const delta = portal.x - (r.player.x + r.player.w / 2);
    input.left = delta < -4; input.right = delta > 4;
  }
  if (r.portalTransit) input.left = input.right = input.jump = false;
  if (phase.observeInvert && r.invert) {
    const left = input.left;
    input.left = input.right;
    input.right = left;
  }
  return input;
};

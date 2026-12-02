/* Observe moving spring bars and issue ordinary direction inputs. */
module.exports = function routeInput(r, phase, elapsed) {
  const input = {
    left: phase.run === 'left', right: phase.run === 'right',
    jump: !!phase.jump || (phase.jumpFor !== undefined && elapsed < phase.jumpFor)
  };
  if (phase.corridorFall || phase.corridorRise) {
    const rising=!!phase.corridorRise, look=rising?100:200;
    const sliceGaps=distance=>{
      const slice=r.player.y+(rising?-distance:distance)+(rising?0:r.player.h);
      const occupied=r.platforms.filter(p=>p.alive&&p.solid&&p.id!=='spawn'&&
        slice>=p.y&&slice<p.y+p.h).map(p=>[p.x,p.x+p.w]).sort((a,b)=>a[0]-b[0]);
      const merged=[];
      for(const a of occupied) {
        const last=merged.at(-1);
        if(last&&a[0]<=last[1])last[1]=Math.max(last[1],a[1]);
        else merged.push(a.slice());
      }
      const gaps=[];let x=30;
      for(const a of merged) {
        if(a[0]-x>=r.player.w+12)gaps.push([x+6,a[0]-r.player.w-6]);
        x=Math.max(x,a[1]);
      }
      if(930-x>=r.player.w+12)gaps.push([x+6,930-r.player.w-6]);
      return gaps;
    };
    let gaps=sliceGaps(look);
    for(const distance of (rising?[50,1]:[20,60,100,145])) {
      const near=sliceGaps(distance),joined=[];
      for(const a of gaps)for(const b of near) {
        const lo=Math.max(a[0],b[0]),hi=Math.min(a[1],b[1]);
        if(hi>=lo)joined.push([lo,hi]);
      }
      if(joined.length)gaps=joined;
    }
    gaps.sort((a,b)=>Math.abs((a[0]+a[1])/2-r.player.x)-
      Math.abs((b[0]+b[1])/2-r.player.x));
    if(gaps.length) {
      const gap=gaps[0],target=(gap[0]+gap[1])/2;
      const predicted=r.player.x+r.player.vx*Math.abs(r.player.vx)/(2*r.physics.friction);
      input.left=predicted>target+6;input.right=predicted<target-6;
    }
    if(rising)input.jump=false;
  }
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
    const target = phase.followPlatformEdge === 'left' ? pad.x + 3 :
      phase.followPlatformEdge === 'right' ? pad.x + pad.w - r.player.w - 3 :
      pad.x + pad.w / 2 - r.player.w / 2;
    const delta = target - r.player.x;
    input.left = delta < -6; input.right = delta > 6;
    if (phase.followPlatformBrake) {
      const stopping = r.player.vx * Math.abs(r.player.vx) / (2 * r.physics.friction);
      const motion = pad.motion;
      const lead = motion?.active && motion.axis === 'x' ?
        Math.sign(motion.target - pad.x) * motion.speed * 0.03 : 0;
      const predictedDelta = delta + lead - stopping;
      input.left = predictedDelta < -3; input.right = predictedDelta > 3;
    }
  }
  if (phase.followPlatformFront) {
    const platform = r.findById(phase.followPlatformFront);
    input.left = false;
    input.right = platform.x + platform.w - r.player.x >= phase.frontMargin;
  }
  if (phase.followPlatformLeft) {
    const platform = r.findById(phase.followPlatformLeft);
    input.right = false;
    input.left = r.player.x - platform.x >= phase.leftMargin ||
      (phase.exitAt !== undefined && r.player.x <= phase.exitAt);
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
    const tolerance=phase.brakeTolerance===undefined?6:phase.brakeTolerance;
    input.left = predicted > phase.brakeX + tolerance;
    input.right = predicted < phase.brakeX - tolerance;
    if (phase.brakeHoldStep) {
      const f = !r.player.onGround && r.physics.airFriction !== undefined ?
        r.physics.airFriction : r.physics.friction;
      const speed = r.player.onGround ? r.physics.runSpeed : r.physics.airSpeed;
      const approach = (v, target, amount) => v < target ?
        Math.min(target, v + amount) : Math.max(target, v - amount);
      const choices = [-1, 0, 1].map(direction => {
        let x = r.player.x, vx = r.player.vx;
        for (let t = 0; t < phase.brakeHoldStep - 1e-9; t += 1 / 120) {
          const dt = Math.min(1 / 120, phase.brakeHoldStep - t);
          vx = approach(vx, direction * speed, (direction ? r.physics.acceleration : f) * dt);
          x += vx * dt;
        }
        while (Math.abs(vx) > 1e-9) {
          vx = approach(vx, 0, f / 120);
          x += vx / 120;
        }
        const distance = Math.abs(x - phase.brakeX);
        return {direction, distance, error: Math.max(0, distance - (tolerance - 1))};
      });
      choices.sort((a, b) => a.error - b.error ||
        Number(a.direction !== 0) - Number(b.direction !== 0) || a.distance - b.distance);
      input.left = choices[0].direction < 0;
      input.right = choices[0].direction > 0;
    }
  }
  if (phase.orbitFollowLeft) {
    const edges = r.saws.filter(s => s.alive && s.x - s.r > 102 &&
      (phase.orbitTopRows ? s.y >= 99 && s.y <= 147 : s.y >= 0 && s.y <= 114) &&
      s.x + s.r < r.player.x && s.x + s.r > r.player.x - 180).map(s => s.x + s.r);
    input.left = !edges.length || r.player.x > Math.max(...edges) + phase.orbitFollowLeft;
    if (phase.orbitTopRows && r.player.x > 470 && r.player.x < 540) input.left = true;
    input.right = input.jump = false;
  }
  if (phase.orbitFloorCross) {
    input.jump = r.player.onGround && !r.prevJump && r.saws.some(s =>
      s.alive && s.x - s.r > r.player.x + r.player.w &&
      s.x - s.r < r.player.x + phase.orbitFloorCross &&
      s.y + s.r >= 234 && s.y - s.r <= 246);
    if (r.prevJump && r.player.vy < 0) input.jump = true;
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
    const tolerance=phase.jetTolerance===undefined?3:phase.jetTolerance;
    input.jump = predicted >= phase.jetBrakeY + (r.prevJump ? -tolerance : tolerance);
  }
  if (phase.collectDots) {
    const p=r.player, cx=p.x+p.w/2,cy=p.y+p.h/2;
    const target=r.pickups.filter(k=>!k.trap&&!k.used&&!k.hidden)
      .sort((a,b)=>Math.hypot(a.x+a.w/2-cx,a.y+a.h/2-cy)-
        Math.hypot(b.x+b.w/2-cx,b.y+b.h/2-cy))[0];
    if(target) {
      const x=target.x+target.w/2-p.w/2,y=target.y+target.h/2-p.h/2;
      const trap=r.pickups.find(k=>k.trap),tr=trap&&{x:trap.x+trap.w/2,y:trap.y+trap.h/2};
      let waypointX=x,waypointY=y;
      if(tr&&Math.min(cx,x+p.w/2)<tr.x+24&&Math.max(cx,x+p.w/2)>tr.x-24&&
          Math.min(cy,y+p.h/2)<tr.y+30&&Math.max(cy,y+p.h/2)>tr.y-30) {
        waypointY=tr.y+60-p.h/2;
        if(cy<tr.y+44)waypointX=p.x;
      }
      const predictedX=p.x+p.vx*Math.abs(p.vx)/(2*(r.physics.airFriction||r.physics.friction));
      input.left=predictedX>waypointX+3;input.right=predictedX<waypointX-3;
      const predictedY=p.y+p.vy*Math.abs(p.vy)/(2*r.physics.gravity);
      input.jump=predictedY>=waypointY;
    }
  }
  if (phase.hop) input.jump = r.player.onGround && !r.prevJump;
  if (phase.untilLanding && r.player.onGround && r.player.groundId===phase.untilLanding.id)
    input.jump=false;
  if (phase.noHopOnGround && r.player.groundId === phase.noHopOnGround) input.jump = false;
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

/* 奇诡机械童话：仅绘制，不写入 Runtime、关卡或碰撞数据。所有尺寸为原画面坐标。 */
(function (root) {
  'use strict';
  var W = 960, H = 540;
  var C = {
    sky: '#728ebd', mist: '#b9c4da', cloud: '#fff0d6',
    stone: '#303c61', stoneLight: '#455477', mortar: '#273252',
    edge: '#dfbd89', gold: '#d8a14f', cream: '#fff0cf',
    danger: '#171e36', accent: '#c96749'
  };
  var bricks = Object.create(null), patterns = new WeakMap(), pixelCache = new WeakMap();
  var profiles = new WeakMap(), scenes = new WeakMap();
  var backgrounds = new Map(), BACKGROUND_LIMIT = 2;
  var screenTransforms=new WeakMap(), maskLRU=new Map(), maskPixels=0, MASK_BUDGET=6000000;
  var backgroundImage = null;
  // Generated sprite crops, enabled only for the first five reviewed rooms.
  var pilotScenes = new WeakMap(), pilotAssets = Object.create(null);
  if (typeof Image !== 'undefined') {
    ['knight','stone','edge','portal','banner','knight-actions'].forEach(function(name) {
      var img = new Image(); img.src = 'assets/v22/' + name + '.webp'; pilotAssets[name] = img;
    });
  }
  function pilot(ctx) { return pilotScenes.get(ctx) === true; }
  function asset(name) {
    var img = pilotAssets[name]; return img && img.complete && img.naturalWidth ? img : null;
  }
  // BEGIN POSE POLICY
  function poseFrame(p, state, time, statusT, landing) {
    if (state === 'dead') return 7;
    if (state === 'won') return 0;
    if (!p.onGround) return p.vy < -15 ? 3 : p.vy < 80 ? 4 : 5;
    if (landing) return 6;
    if (Math.abs(p.vx || 0) > 24) return 1 + (Math.floor(time * 10) % 2);
    return 0;
  }
  // END POSE POLICY
  var actorVisuals = new WeakMap();
  function pilotKnight(ctx,p,rt) {
    var sheet = pilot(ctx) && asset('knight-actions');
    var img = pilot(ctx) && asset('knight');
    if ((!sheet && !img) || p.h < 20 || p.w < 10) return false;
    var time = rt ? rt.time : 0, state = rt ? rt.status : 'playing', statusT = rt ? rt.statusT : 0;
    var visual = actorVisuals.get(p);
    if (!visual) { visual = {ground:!!p.onGround, landedAt:-10}; actorVisuals.set(p,visual); }
    if (p.onGround && !visual.ground) visual.landedAt = time;
    visual.ground = !!p.onGround;
    var frame = poseFrame(p,state,time,statusT,time - visual.landedAt < .085);
    var h = p.h * 1.08, w = Math.min(h, p.w + 18);
    var fade = state === 'dead' ? Math.max(0,1-statusT/.55) : state === 'won' ? Math.max(0,1-statusT/.28) : 1;
    ctx.save(); ctx.translate(p.x + p.w/2,p.y+p.h);
    if (p.face < 0) ctx.scale(-1,1);
    ctx.imageSmoothingEnabled = true; ctx.globalAlpha *= fade;
    if (state === 'won') ctx.scale(1-statusT*.6,1-statusT*.6);
    if (sheet) {
      // Frames use a common 32x36 cell and identical baseline.
      ctx.drawImage(sheet,frame*32,0,32,36,-w/2,-h,w,h);
    } else if(img) ctx.drawImage(img,-w/2,-h,w,h);
    ctx.restore(); return true;
  }
  if (typeof Image !== 'undefined') {
    var suppliedBackground = new Image();
    suppliedBackground.onload = function () {
      backgroundImage = suppliedBackground;
      backgrounds.clear();
    };
    suppliedBackground.src = 'assets/cloud-clocktower-background-v2.jpg';
  }
  var reduced = typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Classify the immutable starting layout once. Triggered traps, death and
  // camera movement must never change the scenery or reveal a hidden hazard.
  function profile(level) {
    if (profiles.has(level)) return profiles.get(level);
    var solids = (level.platforms || []).filter(function (p) {
      return !p.concealed && p.kind !== 'invisible' && p.kind !== 'companion';
    });
    var hazards = [].concat(level.spikes || [], level.saws || [], level.crushers || [],
      level.projectileEmitters || [], level.rotors || []);
    var maxBands = 0, maxHazards = 0, maxCoverage = 0;
    var xs = [0], ys = [0];
    solids.concat(hazards).forEach(function (p) {
      if ((level.horizontalScroll || level.scrollX) && Number.isFinite(p.x))
        xs.push(Math.max(0, p.x - W / 2));
      if (level.verticalScroll && Number.isFinite(p.y)) ys.push(p.y - H / 2);
    });
    // Sample windows along each scroll axis, avoiding a quadratic world scan.
    var windows = xs.map(function (x) { return [x, 0]; })
      .concat(ys.map(function (y) { return [0, y]; }));
    windows.forEach(function (v) {
      var bands = 0, area = 0, danger = 0;
      solids.forEach(function (p) {
        var w = Math.max(0, Math.min(p.x + p.w, v[0] + W) - Math.max(p.x, v[0]));
        var h = Math.max(0, Math.min(p.y + p.h, v[1] + H) - Math.max(p.y, v[1]));
        area += w * h;
        if (w >= 400 && h > 0 && p.h <= 120) bands++;
      });
      hazards.forEach(function (p) {
        var r = p.r || 0;
        if (p.x + (p.w || r) >= v[0] && p.x - r <= v[0] + W &&
            p.y + (p.h || r) >= v[1] && p.y - r <= v[1] + H) danger++;
      });
      maxBands = Math.max(maxBands, bands);
      maxHazards = Math.max(maxHazards, danger);
      maxCoverage = Math.max(maxCoverage, Math.min(1, area / (W * H)));
    });
    var flight = level.flight || level.jetpack || (level.events || []).some(function (event) {
      return (event.actions || []).some(function (a) { return a.type === 'jetpack'; });
    });
    var heights = solids.filter(function (p) { return p.y > 100 && p.y < H; })
      .map(function (p) { return p.y; });
    var rise = heights.length ? Math.max.apply(null, heights) - Math.min.apply(null, heights) : 0;
    var mode = flight ? 'flight' : maxBands >= 4 || maxHazards >= 8 ? 'dense' : 'open';
    var family = flight ? 'flight' : level.verticalScroll ? 'vertical' :
      level.horizontalScroll || level.scrollX ? 'horizontal' :
      mode === 'dense' ? 'dense' : rise > 110 ? 'terraces' : 'open';
    var seed = 0;
    String(level.id).split('').forEach(function (c) { seed = (seed * 31 + c.charCodeAt(0)) >>> 0; });
    // Find a quiet skyline column using visible starting geometry. Never read
    // triggered runtime hazards: the backdrop cannot reveal a hidden mechanism.
    var scores = Array.from({ length: 7 }, function (_, i) {
      var cx = 150 + i * 110, score = 0;
      solids.concat(hazards.filter(function (p) { return !p.concealed && p.visible !== false; }))
        .forEach(function (p) {
          if (p.y < 430 && p.y + (p.h || 30) > 140 &&
              p.x < cx + 90 && p.x + (p.w || 30) > cx - 90) score += p.w > 400 ? 1 : 3;
        });
      return { x: cx, score: score };
    });
    var lowest = Math.min.apply(null, scores.map(function (s) { return s.score; }));
    var gaps = scores.filter(function (s) { return s.score === lowest; });
    var focal = gaps[seed % gaps.length].x;
    var plan = [];
    if (mode === 'open' || mode === 'corridor') {
      solids.forEach(function (p) {
        if (plan.length >= (mode === 'open' ? 3 : 1) || p.w < 150 || p.h < 85 || p.y < 120 ||
            /ceiling|roof/.test(p.id) || p.solid === false || p.alive === false ||
            p.kind && ['floor', 'column', 'ledge', 'solid'].indexOf(p.kind) < 0 ||
            level.referencePlatformPixels && level.referencePlatformPixels[p.id]) return;
        var h = level.referencePlatformHeights && level.referencePlatformHeights[p.id];
        h = h === undefined ? p.h : h;
        if (h < 85) return;
        plan.push(Object.freeze({ id: p.id, dx: Math.min(p.w * 0.45, 230),
          dy: Math.min(h * 0.65, 130), kind: plan.length === 1 ? 'banner' : 'gear' }));
      });
    }
    var result = Object.freeze({ mode: mode, family: family, seed: seed, focal: focal,
      horizon: family === 'flight' ? 500 : family === 'vertical' ? 465 : 410 + seed % 47,
      quiet: mode !== 'open',
      bands: maxBands, hazards: maxHazards, coverage: maxCoverage, decorations: Object.freeze(plan) });
    profiles.set(level, result);
    return result;
  }
  function scene(ctx, level, base) {
    scenes.set(ctx, profile(level)); pilotScenes.set(ctx, /^1-1-[1-5]$/.test(level.id || ''));
    if(base)screenTransforms.set(ctx,base);
  }
  function quiet(ctx) { return !!(scenes.get(ctx) && scenes.get(ctx).quiet); }

  function canvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function polygon(ctx, points, color) {
    ctx.beginPath();
    points.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }
  function circle(ctx, x, y, r, color) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
  }
  function line(ctx, points, color, width) {
    ctx.beginPath();
    points.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  function gear(ctx, x, y, r, angle, color, rim) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    ctx.beginPath();
    for (var i = 0; i < 48; i++) {
      var a = (i + 0.5) * Math.PI / 24, n = i % 4;
      var radius = r * (n === 0 || n === 3 ? 0.85 : 1);
      if (i) ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
      else ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    ctx.closePath(); ctx.moveTo(r * 0.66, 0);
    ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2, true);
    ctx.fillStyle = color; ctx.fill('evenodd');
    ctx.strokeStyle = rim || color; ctx.lineWidth = 1.2; ctx.stroke();
    for (var arm = 0; arm < 6; arm++) {
      ctx.rotate(Math.PI / 3);
      ctx.fillStyle = color; ctx.fillRect(r * 0.16, -r * 0.045, r * 0.54, r * 0.09);
    }
    circle(ctx, 0, 0, r * 0.23, color);
    circle(ctx, 0, 0, r * 0.07, rim || '#76819b');
    ctx.restore();
  }
  function arch(ctx, x, y, w, h, color) {
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }
  function windowLight(ctx, x, y, w, h) {
    arch(ctx, x, y, w, h, '#eed2a4');
    ctx.fillStyle = '#8491b1'; ctx.fillRect(x + w / 2 - 1, y, 2, h);
    ctx.fillRect(x, y + h * 0.6, w, 2);
  }
  function spire(ctx, x, y, w, h, color) {
    ctx.fillStyle = color; ctx.fillRect(x, y + h * 0.47, w, h * 0.53);
    polygon(ctx, [[x - 3, y + h * 0.47], [x + w / 2, y], [x + w + 3, y + h * 0.47]], color);
    polygon(ctx, [[x + w / 2, y], [x + w + 3, y + h * 0.47],
      [x + w / 2, y + h * 0.47]], '#7483a332');
    line(ctx, [[x - 3, y + h * 0.47], [x + w + 3, y + h * 0.47]], '#d4bc9666', 2);
    line(ctx, [[x + w / 2, y - 8], [x + w / 2, y + 5]], '#d5b27c', 1.5);
    circle(ctx, x + w / 2, y - 8, 2, '#e8c58b');
    if (w > 12) windowLight(ctx, x + w * 0.33, y + h * 0.6, w * 0.34, h * 0.21);
  }
  function castle(ctx, x, y, scale) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    var col = '#8998b7';
    polygon(ctx, [[-44, 20], [41, 19], [31, 53], [10, 68], [0, 106], [-12, 67], [-30, 48]], '#a4aec6');
    polygon(ctx, [[-44, 20], [7, 23], [0, 106], [-12, 67], [-30, 48]], '#94a1be');
    ctx.fillStyle = col; ctx.fillRect(-39, -12, 78, 40);
    spire(ctx, -34, -44, 17, 63, col);
    spire(ctx, -10, -75, 22, 94, col);
    spire(ctx, 21, -35, 14, 54, col);
    windowLight(ctx, -7, -9, 11, 22); windowLight(ctx, 19, 5, 9, 13);
    ctx.fillStyle = '#bdc3ce'; ctx.fillRect(-44, 19, 88, 5);
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = '#aeb6c8'; ctx.fillRect(-42 + i * 18, 14, 7, 7);
    }
    line(ctx, [[-29, 37], [-12, 48], [-9, 67]], '#d1c9bd55', 1.2);
    ctx.restore();
  }
  function cloud(ctx, x, y, w, h, color) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.moveTo(-w * 0.5, h * 0.4);
    ctx.bezierCurveTo(-w * 0.7, -h * 0.2, -w * 0.4, -h * 0.72, -w * 0.23, -h * 0.36);
    ctx.bezierCurveTo(-w * 0.18, -h * 1.05, w * 0.24, -h * 1.05, w * 0.28, -h * 0.36);
    ctx.bezierCurveTo(w * 0.62, -h * 0.64, w * 0.72, h * 0.13, w * 0.5, h * 0.4);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
    ctx.restore();
  }
  function clockTower(ctx, x, y) {
    ctx.save(); ctx.translate(x, y);
    var col = '#7f8cad';
    // Large arches are holes in the scenery layer, rather than playable surfaces.
    ctx.fillStyle = col; ctx.fillRect(-91, -28, 182, 388);
    ctx.fillStyle = '#8c98b6'; ctx.fillRect(-68, -28, 21, 388);
    ctx.fillRect(54, -28, 21, 388);
    ctx.globalCompositeOperation = 'destination-out';
    arch(ctx, -42, 132, 84, 143, '#000');
    arch(ctx, -43, 288, 86, 118, '#000');
    ctx.globalCompositeOperation = 'source-over';
    // Shallow brickwork and narrow buttresses remain in the distant scenery.
    for (var row = 0; row < 16; row++) {
      var by = -14 + row * 23;
      for (var col = -3; col < 3; col++) {
        var bx = col * 30 + (row % 2 ? 15 : 0);
        if (by > 129 && Math.abs(bx) < 48) continue;
        ctx.fillStyle = row % 3 ? '#b2b8c51c' : '#63759522';
        ctx.fillRect(bx, by, 26, 2);
      }
    }
    ctx.fillStyle = '#9ba6bf'; ctx.fillRect(-99, 72, 9, 264);
    ctx.fillRect(91, 72, 9, 264);
    // Two adjoining arcades break up the single tower silhouette.
    ctx.fillStyle = '#92a0bd'; ctx.fillRect(-240, 221, 142, 121);
    ctx.globalCompositeOperation = 'destination-out';
    arch(ctx, -226, 237, 49, 113, '#000'); arch(ctx, -163, 237, 49, 113, '#000');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#d2bb99'; ctx.fillRect(-245, 217, 147, 4);
    for (var i = 0; i < 7; i++) {
      ctx.fillStyle = '#a8b1c5'; ctx.fillRect(-240 + i * 22, 211, 8, 7);
    }
    spire(ctx, -224, 148, 23, 73, '#91a0bd');
    spire(ctx, -173, 113, 25, 106, '#92a1bf');
    ctx.fillStyle = '#8794b2'; ctx.fillRect(-150, 209, 300, 16);
    ctx.fillRect(-127, 328, 257, 12);
    ctx.fillStyle = '#cfb594'; ctx.fillRect(-152, 206, 304, 4);
    ctx.fillRect(-129, 326, 260, 3);
    spire(ctx, -125, 4, 28, 197, '#8e9bbb');
    spire(ctx, 106, 40, 27, 170, '#8694b3');
    spire(ctx, -66, -97, 34, 118, col);
    spire(ctx, 34, -122, 38, 147, col);
    spire(ctx, -15, -144, 28, 167, '#8390af');
    for (var side of [-1, 1]) {
      windowLight(ctx, side < 0 ? -84 : 61, 98, 17, 37);
      windowLight(ctx, side < 0 ? -120 : 110, 143, 14, 25);
    }
    gear(ctx, -106, 283, 82, 0.15, '#9eacc4', '#d5c4b3');
    circle(ctx, 0, 30, 91, '#7483a7');
    for (var block = 0; block < 20; block++) {
      ctx.save(); ctx.translate(0, 30); ctx.rotate(block * Math.PI / 10);
      polygon(ctx, [[-8, -94], [8, -94], [8, -87], [-8, -87]],
        block % 3 ? '#aab3c6' : '#c6b59b');
      ctx.restore();
    }
    circle(ctx, 0, 30, 84, '#d7b882');
    circle(ctx, 0, 30, 77, '#f7e3bf');
    circle(ctx, -6, 25, 71, '#fbe8c9');
    ctx.save(); ctx.translate(0, 30);
    for (var i = 0; i < 12; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 6);
      ctx.fillStyle = '#b49d85'; ctx.fillRect(-2, -65, 4, 11);
      ctx.restore();
    }
    line(ctx, [[-28, -20], [0, 0], [32, -42]], '#7c8caa', 6);
    circle(ctx, 0, 0, 7, '#8493af'); circle(ctx, 0, 0, 2, '#e7c997');
    ctx.restore();
    // Buttresses and warm roof rims.
    line(ctx, [[-97, 125], [-97, -37], [0, -70], [96, -37], [96, 125]], '#a9b2c6', 6);
    line(ctx, [[-87, -35], [0, -65], [86, -35]], '#dec196', 2);
    // A visible pendulum gives the architecture a mechanical identity.
    line(ctx, [[0, 144], [0, 208]], '#c8b591', 3);
    circle(ctx, 0, 213, 10, '#cbb596'); circle(ctx, -2, 210, 5, '#e9d3ab');
    windowLight(ctx, -73, 265, 15, 30); windowLight(ctx, 59, 265, 15, 30);
    ctx.restore();
  }
  // BEGIN CACHE DENSITY
  function cacheDensity(scale,w,h,maxPixels){
    var requested=Math.min(2,Math.max(1,Math.ceil(scale*2)/2));
    return Math.min(requested,Math.sqrt(maxPixels/Math.max(1,w*h)));
  }
  // END CACHE DENSITY
  function scaledCanvas(w,h,density){
    var a=canvas(Math.max(1,Math.floor(w*density)),Math.max(1,Math.floor(h*density)));
    var c=a.getContext('2d');c.scale(a.width/w,a.height/h);return a;
  }
  function drawBackground(ctx, rt, time) {
    scene(ctx, rt.level);
    var base=screenTransforms.get(ctx)||ctx.getTransform();
    var density=cacheDensity(Math.hypot(base.a,base.b),W+96,H+96,1800000);
    var style = profile(rt.level), built = backgrounds.get(rt.level);
    if (!built || built.density!==density) {
      built = composeBackground(style,density);
      built.density=density;
    }
    backgrounds.delete(rt.level);backgrounds.set(rt.level,built);
    if(backgrounds.size>BACKGROUND_LIMIT)backgrounds.delete(backgrounds.keys().next().value);
    ctx.save();
    // Background coordinates are screen-space. Only independent scenery moves
    // with the camera; overscan exceeds its bounded parallax in both axes.
    // Screen-space logical coordinates still need the device transform.
    ctx.setTransform(base.a,base.b,base.c,base.d,base.e,base.f);
    ctx.drawImage(built.sky, 0, 0,W,H);
    var px = reduced ? 0 : Math.tanh((rt.cameraOffsetX || 0) / 1600) * 24;
    var py = reduced ? 0 : Math.tanh((rt.cameraOffsetY || 0) / 1000) * 20;
    ctx.drawImage(built.landscape, -48 - px, -48 + py,W+96,H+96);
    ctx.drawImage(built.clouds, -48 - px * 0.35, -48 + py * 0.35,W+96,H+96);
    ctx.restore();
  }
  function composeBackground(style,density) {
    var sky = scaledCanvas(W,H,density), s = sky.getContext('2d');
    var g = s.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, style.family === 'flight' ? '#6b88b2' : '#7899c8');
    g.addColorStop(0.62, '#b4c5d9'); g.addColorStop(1, '#f3e3cb');
    s.fillStyle = g; s.fillRect(0, 0, W, H);
    var landscape = scaledCanvas(W+96,H+96,density), b = landscape.getContext('2d');
    var mist = style.quiet || style.family === 'vertical';
    var illustrated = !!backgroundImage;
    if (backgroundImage && illustrated) {
      // The supplied pure background is one source layer, never the reference
      // screenshot. Cover fitting is uniform; per-level zoom/mirror/anchor
      // keep architectural proportions while creating different compositions.
      var zoom = 1.02 + (style.seed % 4) * 0.035;
      var scale = Math.max((W+96) / backgroundImage.naturalWidth,
        (H+96) / backgroundImage.naturalHeight) * zoom;
      var dw = backgroundImage.naturalWidth * scale, dh = backgroundImage.naturalHeight * scale;
      var anchor = style.focal / W;
      var x = (W+96 - dw) * (0.22 + anchor * 0.56);
      var y = (H+96 - dh) * (style.family === 'terraces' ? 0.7 : 0.36);
      b.save(); b.globalAlpha = style.family === 'flight' ? 0.28 :
        style.quiet ? 0.26 : style.family === 'vertical' ? 0.48 : 0.86;
      b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high';
      if (style.seed % 2) { b.translate(W+96, 0); b.scale(-1, 1); }
      b.drawImage(backgroundImage, x, y, dw, dh); b.restore();
    }
    if (!illustrated || !backgroundImage) {
      b.save(); b.translate(48, 48);
      b.globalAlpha = mist ? 0.26 : 0.6;
      var towerScale = style.family === 'flight' ? 0.36 : style.family === 'corridor' ? 0.48 : 0.64;
      b.save(); b.translate(style.focal, style.horizon - 210 * towerScale);
      b.scale(towerScale, towerScale); clockTower(b, 0, 0); b.restore();
      castle(b, style.focal > W / 2 ? 170 : 760, style.horizon - 58, 0.48 + (style.seed % 3) * 0.07);
      castle(b, style.focal > W / 2 ? 340 : 590, style.horizon - 13, 0.34);
      // A distant bridge belongs to the scenery layer, with actual transparent
      // arches. It never changes or erases foreground collision silhouettes.
      var bx = style.focal > W / 2 ? 280 : 530, by = style.horizon - 65;
      b.fillStyle = '#8d9eba'; b.fillRect(bx, by, 175, 65);
      b.globalCompositeOperation = 'destination-out';
      arch(b, bx + 12, by + 10, 65, 60, '#000');
      arch(b, bx + 95, by + 10, 65, 60, '#000');
      b.globalCompositeOperation = 'source-over';
      b.fillStyle = '#d2c8b6'; b.fillRect(bx - 3, by - 3, 181, 4);
      b.restore();
    }
    var clouds = scaledCanvas(W+96,H+96,density), c = clouds.getContext('2d');
    c.translate(48, 48);
    var cg = c.createLinearGradient(0, style.horizon - 70, 0, H + 48);
    cg.addColorStop(0, '#f5e6d100'); cg.addColorStop(1, mist ? '#f3e9daaa' : '#fff0d755');
    c.fillStyle = cg; c.fillRect(-48, 0, W + 96, H + 48);
    // Overlapping clouds are shapes in one transparent layer; no rectangular
    // tiles, no fixed-level crops, no scenery drawn through solid terrain.
    c.globalAlpha = illustrated ? 0.26 : 0.7;
    for (var i = -1; i < 7; i++) {
      var cx = i * 195 + (style.seed % 81), cy = style.horizon + 85 + Math.sin(i + style.seed) * 24;
      cloud(c, cx, cy, 330, mist ? 62 : 95, i % 2 ? '#fff0d9' : '#e7e5e5');
    }
    c.globalAlpha = mist ? 0.15 : 0.5;
    cloud(c, 140 + style.seed % 300, 84 + style.seed % 47, 115, 19, '#fff0d9');
    return { sky: sky, landscape: landscape, clouds: clouds };
  }
  function banner(ctx, x, y, w, h, phase) {
    var sway = reduced ? 0 : Math.sin(phase) * 1.2;
    polygon(ctx, [[x, y], [x + w, y], [x + w - 1 + sway, y + h - 12],
      [x + w * 0.51 + sway, y + h], [x + 2, y + h - 12]], '#a84f3e');
    polygon(ctx, [[x + 2, y + 2], [x + w - 2, y + 2], [x + w - 4 + sway, y + h - 14],
      [x + w * 0.51 + sway, y + h - 3], [x + 4, y + h - 14]], C.accent);
    ctx.fillStyle = '#e9bf7b'; ctx.fillRect(x, y, w, 5);
    // Simple clockwork crown emblem, restrained to the face of the wall.
    var cy = y + h * 0.42;
    polygon(ctx, [[x + w * 0.2, cy - 5], [x + w * 0.34, cy],
      [x + w * 0.5, cy - 10], [x + w * 0.66, cy], [x + w * 0.8, cy - 5],
      [x + w * 0.72, cy + 8], [x + w * 0.28, cy + 8]], '#efd09a');
    ctx.fillStyle = '#f8d6a644'; ctx.fillRect(x + 4, y + 9, 1, Math.max(0, h - 27));
  }
  function lantern(ctx, x, y, length) {
    line(ctx, [[x, y], [x, y + length]], '#8990a7', 2);
    var ly = y + length;
    polygon(ctx, [[x - 13, ly + 8], [x, ly - 6], [x + 13, ly + 8]], '#78829d');
    ctx.fillStyle = '#697797'; ctx.fillRect(x - 11, ly + 8, 22, 28);
    ctx.fillStyle = '#f4d398'; ctx.fillRect(x - 7, ly + 11, 14, 21);
    line(ctx, [[x - 2, ly + 10], [x - 2, ly + 34]], '#7b8199', 2);
    ctx.fillStyle = '#8c91a7'; ctx.fillRect(x - 14, ly + 35, 28, 4);
  }
  // BEGIN DECORATION CLIP
  function decorationFaces(rt,id) {
    return rt.solidPlatforms().filter(function(p) {
      return p.id === id && !p.concealed && p.kind !== 'invisible' && p.w > 0 && p.h > 0;
    });
  }
  // END DECORATION CLIP
  function decorations(ctx, rt, time) {
    var style = profile(rt.level);
    style.decorations.forEach(function (detail) {
      var solid = rt.platforms.find(function (p) { return p.id === detail.id; });
      if (!solid || !solid.alive || !solid.solid || solid.falling || solid.concealed || solid.alpha <= 0.12) return;
      var faces = decorationFaces(rt,detail.id);
      if (!faces.length || detail.kind === 'gear') return;
      var h = rt.level.referencePlatformHeights && rt.level.referencePlatformHeights[solid.id];
      h = h === undefined ? solid.h : h;
      if (solid.w < 80 || h < 65) return;
      ctx.save(); ctx.globalAlpha *= solid.alpha === undefined ? 1 : solid.alpha;
      ctx.beginPath(); faces.forEach(function(face){ctx.rect(face.x,face.y,face.w,face.h);}); ctx.clip();
      ctx.beginPath(); ctx.rect(solid.x + 5, solid.y + 12, solid.w - 10, h - 12); ctx.clip();
      var x = solid.x + Math.min(detail.dx, solid.w * 0.55), y = solid.y + detail.dy;
      var flag = pilot(ctx) && asset('banner');
      if (flag) ctx.drawImage(flag,x-19,solid.y+10,38,Math.min(52,h-18));
      else banner(ctx, x - 19, solid.y + 10, 38, Math.min(94, h - 18), time * 0.3);
      ctx.restore();
    });
  }
  function hudColor(color) {
    if (color === '#fcf965' || color === '#af9af5') return C.cream;
    if (color === '#6d1102' || color === '#320f70') return '#b55b43';
    return '#643e37';
  }
  function sceneryColor(color) {
    var p = rgb(color);
    if (!p) return color;
    var light = (Math.max.apply(null, p) + Math.min.apply(null, p)) / 510;
    var warm = p[0] >= p[2] && p[1] >= p[2] || p[1] > p[0] && p[1] > p[2];
    var low = warm ? [74, 66, 73] : [52, 66, 98];
    var high = warm ? [255, 238, 207] : [216, 218, 228];
    return 'rgb(' + low.map(function (n, i) {
      return Math.round(n + (high[i] - n) * light);
    }).join(',') + ')';
  }

  function brickPattern(ctx, isQuiet) {
    var key = (isQuiet === undefined ? quiet(ctx) : isQuiet) ? 'quiet' : 'open';
    var brick = bricks[key];
    if (!brick) {
      var d=typeof DOMMatrix!=='undefined'&&typeof CanvasPattern!=='undefined'&&CanvasPattern.prototype.setTransform?2:1;
      brick = bricks[key] = scaledCanvas(144,96,d);
      var b = brick.getContext('2d');
      b.fillStyle = key === 'quiet' ? '#333f5d' : '#303b59'; b.fillRect(0, 0, 144, 96);
      var swatches = key === 'quiet' ? ['#394563', '#3b4765', '#374361', '#3c4865', '#394563', '#3a4664'] :
        ['#374467', '#3c496c', '#334061', '#404b6c', '#354363', '#39466a'];
      for (var row = 0; row < 4; row++) {
        var shift = row % 2 ? 24 : 0;
        for (var col = -1; col < 4; col++) {
          var x = col * 48 + shift, y = row * 24;
          polygon(b, [[x + 2, y + 2], [x + 44, y + 1], [x + 46, y + 5],
            [x + 46, y + 21], [x + 3, y + 22], [x + 1, y + 18]], swatches[(row * 3 + col + 8) % swatches.length]);
          line(b, [[x + 4, y + 3], [x + 43, y + 2]], key === 'quiet' ? '#6f7b9110' : '#6f7b9122', 1);
          b.fillStyle = '#1c294b33'; b.fillRect(x + 5, y + 20, 37, 2);
          if (key !== 'quiet' && (col + row) % 3 === 0) {
            polygon(b, [[x + 35, y + 1], [x + 39, y + 1], [x + 37, y + 4]], '#1e2d4c66');
            line(b, [[x + 15, y + 5], [x + 14, y + 10], [x + 18, y + 12]], '#16264040', 0.7);
          }
          if (key !== 'quiet' && row % 2 && col % 2) {
            b.fillStyle = '#7b869324'; b.fillRect(x + 5, y + 14, 14, 2);
          }
        }
      }
      for (var i = 0; i < 1400; i++) {
        b.fillStyle = i % 3 ? '#b4bad70a' : '#10213c12';
        b.fillRect((i * 71.7) % 144, (i * 17.39) % 96, 1, 1);
      }
    }
    if (!patterns.has(ctx)) patterns.set(ctx, Object.create(null));
    var entry = patterns.get(ctx);
    if (!entry[key]) {
      entry[key]=ctx.createPattern(brick,'repeat');
      if(entry[key]&&entry[key].setTransform&&brick.width!==144)entry[key].setTransform(new DOMMatrix().scale(144/brick.width));
    }
    return entry[key];
  }
  function fillStone(ctx, isQuiet) {
    var calm = isQuiet === undefined ? quiet(ctx) : isQuiet;
    // Shared cached material for open rooms. Dense rooms retain their
    // deliberately quieter low-contrast surface for hazard readability.
    if(!calm && root.OODHD){ctx.fillStyle=root.OODHD.masonry(ctx)||C.stone;return;}
    var img = pilot(ctx) && asset('stone');
    if (img) {
      if (!patterns.has(ctx)) patterns.set(ctx,Object.create(null));
      var entry = patterns.get(ctx);
      if (!entry.pilot) entry.pilot = ctx.createPattern(img,'repeat');
      ctx.fillStyle = entry.pilot || C.stone; return;
    }
    ctx.fillStyle = brickPattern(ctx, isQuiet) || C.stone;
  }
  function platform(ctx, x, y, w, h, bottomTrim) {
    if (w <= 0 || h <= 0) return;
    // Large floors and ceilings use the same opaque material as platforms.
    // A transparent four-sided frame previously exposed the backdrop inside
    // collision masses, producing artificial panels and black dividing lines.
    bottomTrim = bottomTrim || (y <= 0 && y + h <= H * 0.65);
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    fillStone(ctx); ctx.fillRect(x, y, w, h);
    // Global material lighting avoids seams where adjacent world rectangles
    // meet. Platform boundaries remain their original exact silhouettes.
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#b0bbd51a'); g.addColorStop(1, '#14203e45');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    var calm = quiet(ctx);
    var cap = h <= 9 ? Math.min(2, h) : Math.min(calm ? (bottomTrim ? 2 : 4) : 7, h * 0.22);
    var capY = bottomTrim ? y + h - cap : y;
    ctx.fillStyle = calm && bottomTrim ? '#89909e' : calm ? '#c5b69b' : C.edge;
    ctx.fillRect(x, capY, w, cap);
    var edgeImage = pilot(ctx) && asset('edge');
    if (edgeImage) {
      var tileW = Math.max(24, cap * edgeImage.naturalWidth / edgeImage.naturalHeight);
      for (var ex = Math.floor(x / tileW) * tileW; ex < x + w; ex += tileW) ctx.drawImage(edgeImage,ex,capY,tileW,cap);
    }
    ctx.fillStyle = calm ? '#eee4cd40' : '#fff2d080'; ctx.fillRect(x, capY, w, Math.min(1, cap));
    ctx.fillStyle = '#b18b6555'; ctx.fillRect(x, capY + cap - 2, w, 2);
    if(!bottomTrim&&h>cap+4){var shadow=ctx.createLinearGradient(0,capY+cap,0,capY+cap+18);shadow.addColorStop(0,'#101b375e');shadow.addColorStop(1,'#101b3700');ctx.fillStyle=shadow;ctx.fillRect(x,capY+cap,w,Math.min(18,h-cap));}
    ctx.strokeStyle = '#8d745f85'; ctx.lineWidth = 1;
    for (var tile = Math.floor(x / 76) * 76; !calm && tile < x + w; tile += 76) {
      line(ctx, [[tile, capY + 1], [tile + 1, capY + cap - 1]], '#99795988', 1);
    }
    ctx.restore();
  }
  function ceiling(ctx, x, y, w, h) {
    if (w <= 0 || h <= 0 || y + h <= 0) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    // Opaque material marks the entire solid, without a sky-filled U-frame.
    // Use global lighting so adjoining ceiling rectangles have no seams.
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#8293ae'); g.addColorStop(0.6, '#647794');
    g.addColorStop(1, '#536580');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.globalAlpha *= 0.16;
    fillStone(ctx, true); ctx.fillRect(x, y, w, h); ctx.restore();
    var edge = Math.min(4, h);
    ctx.fillStyle = '#455472'; ctx.fillRect(x, y + h - edge, w, edge);
    ctx.fillStyle = '#bfbdac'; ctx.fillRect(x, y + h - 1, w, 1);
    ctx.restore();
  }
  function rgb(value) {
    if (!value || !/^#[0-9a-f]{6}$/i.test(value)) return null;
    return [parseInt(value.slice(1, 3), 16), parseInt(value.slice(3, 5), 16), parseInt(value.slice(5, 7), 16)];
  }
  function coverage(color, original) {
    if (!color || color === original.solid) return 1;
    if (color === 'background' || color === original.background) return 0;
    var p = rgb(color), bg = rgb(original.background), fg = rgb(original.solid);
    if (!p || !bg || !fg) return 1;
    var dot = 0, length = 0;
    for (var i = 0; i < 3; i++) {
      dot += (p[i] - bg[i]) * (fg[i] - bg[i]); length += Math.pow(fg[i] - bg[i], 2);
    }
    return Math.max(0, Math.min(1, length ? dot / length : 1));
  }
  function pixels(ctx, bands, x, y, type, original) {
    if (!bands || !bands.length) return;
    var calm = quiet(ctx);
    var tr=ctx.getTransform(),scale=Math.hypot(tr.a,tr.b);
    var requested=Math.min(2,Math.max(1,Math.ceil(scale*2)/2));
    var key = type + original.background + original.solid + (calm ? ':quiet' : ':open')+':'+requested;
    var entries = pixelCache.get(bands);
    if (!entries) { entries = Object.create(null); pixelCache.set(bands, entries); }
    var asset = entries[key];
    if (!asset) {
      var left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      bands.forEach(function (b) {
        left = Math.min(left, b[0]); top = Math.min(top, b[1]);
        right = Math.max(right, b[0] + b[2]); bottom = Math.max(bottom, b[1] + b[3]);
      });
      left = Math.floor(left); top = Math.floor(top);
      var w = Math.max(1, Math.ceil(right) - left), h = Math.max(1, Math.ceil(bottom) - top);
      var density=cacheDensity(requested,w,h,1500000);
      var mask = scaledCanvas(w,h,density), m = mask.getContext('2d');
      bands.forEach(function (b) {
        var a = coverage(b[4], original);
        // Explicit background bands erase earlier pixels. Blend colors retain their measured coverage.
        m.clearRect(b[0] - left, b[1] - top, b[2], b[3]);
        if (a > 0) { m.fillStyle = 'rgba(255,255,255,' + a + ')'; m.fillRect(b[0] - left, b[1] - top, b[2], b[3]); }
      });
      var image = scaledCanvas(w,h,density), p = image.getContext('2d');
      if (type === 'stone') {
        fillStone(p, calm); p.fillRect(0, 0, w, h);
        // No decoration baked into collision masks; dynamic geometry is authoritative.
        var edge = scaledCanvas(w,h,density), e = edge.getContext('2d');
        e.drawImage(mask, 0, 0,w,h);
        e.globalCompositeOperation = 'destination-out'; e.drawImage(mask, 0, h < 12 ? 2 : calm ? 3 : 5,w,h);
        e.globalCompositeOperation = 'source-in'; e.fillStyle = calm ? '#c5b69b' : C.edge; e.fillRect(0, 0, w, h);
        p.globalCompositeOperation = 'source-over'; p.drawImage(edge, 0, 0,w,h);
        // Apply measured alpha once, after material and highlights. Drawing a
        // second edge over an already masked image thickened blended contours.
        p.globalCompositeOperation = 'destination-in'; p.drawImage(mask, 0, 0,w,h);
      } else {
        p.fillStyle = type === 'danger' ? C.danger : C.gold; p.fillRect(0, 0, w, h);
        p.globalCompositeOperation = 'destination-in'; p.drawImage(mask, 0, 0,w,h);
      }
      asset = entries[key] = { image: image, x: left, y: top,w:w,h:h,owner:entries,key:key,cost:image.width*image.height };
      maskPixels+=asset.cost;
    }
    maskLRU.delete(asset);maskLRU.set(asset,true);
    while(maskPixels>MASK_BUDGET&&maskLRU.size>1){
      var old=maskLRU.keys().next().value;maskLRU.delete(old);maskPixels-=old.cost;
      if(old.owner[old.key]===old)delete old.owner[old.key];
    }
    ctx.drawImage(asset.image, x + asset.x, y + asset.y,asset.w,asset.h);
  }
  function door(ctx, d, time, won) {
    if (d.hidden || d.alpha !== undefined && d.alpha <= 0.015) return;
    if(root.OODHD&&d.w>=12&&d.h>=20&&d.w/d.h>=.4&&d.w/d.h<=1.5){
      root.OODHD.doorLight(ctx,d,{time:time});root.OODHD.portal(ctx,d,{time:time,status:won?'won':'playing'});return;
    }
    ctx.save();
    ctx.globalAlpha *= d.alpha === undefined ? 1 : d.alpha;
    var x = d.x, y = d.y, w = d.w, h = d.h, trim = Math.min(4, w / 6);
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    var img = pilot(ctx) && asset('portal');
    if (img) {
      ctx.imageSmoothingEnabled = true; ctx.drawImage(img,x,y,w,h);
      if (won) { ctx.fillStyle = '#fff1cb50'; ctx.fillRect(x,y,w,h); }
      ctx.restore(); return;
    }
    ctx.fillStyle = '#70533c'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#e8ba70'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    var g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#acc1e2'); g.addColorStop(0.5, '#728eb6'); g.addColorStop(1, '#e5d4b4');
    ctx.fillStyle = g; ctx.fillRect(x + trim, y + trim, w - trim * 2, h - trim);
    ctx.fillStyle = '#fff0d3'; ctx.fillRect(x + trim, y, w - trim * 2, 2);
    ctx.fillStyle = '#916c43'; ctx.fillRect(x, y + h - 2, w, 2);
    for (var side of [0, 1]) {
      var sx = x + (side ? w - trim : 0);
      ctx.fillStyle = '#f8df9c'; ctx.fillRect(sx + 1, y + 7, 1, h - 12);
      circle(ctx, sx + trim / 2, y + h - 6, 0.8, '#835d3e');
    }
    var phase = reduced ? 0 : time * 0.6;
    ctx.globalAlpha *= 0.4;
    for (var i = 0; i < 5; i++) {
      var fy = ((i * 0.21 + phase * 0.12) % 1) * (h - 8);
      circle(ctx, x + w * (0.3 + (i % 3) * 0.17), y + h - 4 - fy, 0.8, C.cream);
    }
    if (won) { ctx.fillStyle = '#fff1cbaa'; ctx.fillRect(x + trim, y + trim, w - trim * 2, h - trim); }
    ctx.restore();
  }
  root.OODClockwork = {
    background: drawBackground, colors: C, platform: platform, ceiling: ceiling, pixels: pixels,
    door: door, fillStone: fillStone, gear: gear, decorations: decorations, hudColor: hudColor,
    sceneryColor: sceneryColor, scene: scene, profile: profile, pilotKnight: pilotKnight, pilotAsset: asset, isPilot: pilot
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

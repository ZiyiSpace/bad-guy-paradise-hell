/* Canvas 渲染层：只读运行时状态，不修改游戏逻辑 */
(function (root) {
  'use strict';

  var W = 960;
  var H = 540;
  var FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif';
  var ROUND_SAW_BITMAPS = Object.create(null);
  var ART = root.OODClockwork;
  var KNIGHT_BITMAPS = Object.create(null);
  var KNIGHT_COLORS = {
    ink: '#171e36', steel: '#91a6be', light: '#fff0cf',
    gold: '#d8a14f', shade: '#455477', scarf: '#c96749'
  };
  // A 12 × 29 pixel knight. The sole stays at y=29, matching the collider.
  // The scarf and armour fit inside it; only the existing jetpack projects out.
  var KNIGHT_PIXELS = [
    [3, 0, 6, 1, 'ink'], [2, 1, 8, 1, 'ink'], [1, 2, 10, 8, 'ink'],
    [2, 2, 8, 7, 'steel'], [3, 2, 6, 1, 'light'],
    [2, 4, 8, 3, 'ink'], [7, 5, 2, 1, 'gold'],
    [2, 7, 3, 2, 'light'], [6, 7, 1, 3, 'shade'],
    [0, 11, 12, 4, 'ink'], [1, 14, 10, 9, 'ink'],
    [2, 10, 8, 3, 'scarf'], [0, 12, 2, 5, 'scarf'],
    [3, 13, 6, 8, 'shade'], [3, 14, 5, 4, 'steel'],
    [3, 14, 4, 1, 'light'], [5, 17, 2, 2, 'gold'],
    [1, 13, 2, 2, 'gold'], [9, 13, 2, 2, 'gold'],
    [1, 16, 2, 5, 'steel'], [9, 16, 2, 5, 'steel'],
    [1, 20, 10, 2, 'ink'], [3, 20, 6, 1, 'gold'],
    [1, 22, 4, 4, 'ink'], [7, 22, 4, 4, 'ink'],
    [2, 22, 2, 3, 'steel'], [8, 22, 2, 3, 'steel'],
    [0, 25, 5, 4, 'ink'], [7, 25, 5, 4, 'ink'],
    [1, 25, 3, 2, 'shade'], [8, 25, 3, 2, 'shade'],
    [0, 27, 4, 1, 'steel'], [8, 27, 4, 1, 'steel']
  ];

  function paintKnight(ctx, jetpack, compact) {
    if (jetpack) {
      ctx.fillStyle = KNIGHT_COLORS.ink;
      ctx.fillRect(-2, 8, 4, 12);
      ctx.fillStyle = KNIGHT_COLORS.steel;
      ctx.fillRect(-1, 9, 2, 8);
      ctx.fillStyle = KNIGHT_COLORS.gold;
      ctx.fillRect(-2, 11, 3, 2);
      ctx.fillStyle = KNIGHT_COLORS.shade;
      ctx.fillRect(-1, 18, 2, 2);
    }
    for (var i = 0; i < KNIGHT_PIXELS.length; i++) {
      var pixel = KNIGHT_PIXELS[i];
      ctx.fillStyle = KNIGHT_COLORS[pixel[4]];
      ctx.fillRect(pixel[0], pixel[1], pixel[2], pixel[3]);
    }
    // Join the tiny boots before scaling, avoiding fractional rectangle edges.
    if (compact) {
      ctx.fillStyle = KNIGHT_COLORS.ink;
      ctx.fillRect(0, 23, 12, 6);
      ctx.fillStyle = KNIGHT_COLORS.steel;
      ctx.fillRect(0, 26, 12, 2);
    }
  }

  function knightBitmap(jetpack, compact) {
    var key = (jetpack ? 'pack' : 'body') + (compact ? '-tiny' : '');
    if (KNIGHT_BITMAPS[key]) return KNIGHT_BITMAPS[key];
    if (typeof document === 'undefined') return null;
    var bitmap = document.createElement('canvas');
    bitmap.width = jetpack ? 14 : 12;
    bitmap.height = 29;
    var bitmapCtx = bitmap.getContext('2d');
    if (jetpack) bitmapCtx.translate(2, 0);
    paintKnight(bitmapCtx, jetpack, compact);
    KNIGHT_BITMAPS[key] = bitmap;
    return bitmap;
  }

  function roundSawBitmap(color) {
    if (ROUND_SAW_BITMAPS[color]) return ROUND_SAW_BITMAPS[color];
    if (typeof document === 'undefined') return null;
    var bitmap = document.createElement('canvas');
    bitmap.width = bitmap.height = 32;
    var bitmapCtx = bitmap.getContext('2d');
    bitmapCtx.fillStyle = color;
    bitmapCtx.beginPath();
    for (var row = -16; row < 16; row++) {
      var half = Math.round(Math.sqrt(Math.max(0, 256 - Math.pow(row + 0.5, 2))));
      bitmapCtx.rect(16 - half, 16 + row, half * 2, 1);
    }
    bitmapCtx.fill();
    ROUND_SAW_BITMAPS[color] = bitmap;
    return bitmap;
  }

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ── 贴图：Aime 生成，同目录 assets/ 下 ──
   * 渲染层异步加载；未加载完成时退回纯色，不阻塞游戏。
   * 地面贴图只用于实体表面，碎裂台与普通台使用完全相同的画法。
   */
  var TEX = { wall: null, floor: null, wallPattern: null, floorPattern: null };

  function loadTextures() {
    if (ART || typeof Image === 'undefined') return;
    var wall = new Image();
    wall.src = 'assets/wall-texture-v01.png';
    wall.onload = function () { TEX.wall = wall; };
    var floor = new Image();
    floor.src = 'assets/floor-texture-v01.png';
    floor.onload = function () { TEX.floor = floor; TEX.floorPattern = null; };
  }

  function floorPattern(ctx) {
    if (!TEX.floor) return null;
    if (!TEX.floorPattern) {
      try { TEX.floorPattern = ctx.createPattern(TEX.floor, 'repeat'); } catch (e) { return null; }
    }
    return TEX.floorPattern;
  }

  function drawBackground(ctx, rt, t) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#232830');
    g.addColorStop(0.55, '#191d23');
    g.addColorStop(1, '#0d0f13');
    ctx.fillStyle = g;
    ctx.fillRect(-30, -30, W + 60, H + 60);

    if (TEX.wall) {
      ctx.save();
      ctx.globalAlpha = 0.62;
      ctx.drawImage(TEX.wall, 0, 0, W, H);
      ctx.restore();
    }

    // 压暗贴图，让前景实体保持对比
    var dg = ctx.createLinearGradient(0, 0, 0, H);
    dg.addColorStop(0, 'rgba(9,11,14,0.45)');
    dg.addColorStop(0.6, 'rgba(9,11,14,0.55)');
    dg.addColorStop(1, 'rgba(6,7,10,0.78)');
    ctx.fillStyle = dg;
    ctx.fillRect(0, 0, W, H);

    // 墙面分缝
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (var x = 0; x <= W; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, 452);
      ctx.stroke();
    }
    for (var y = 120; y <= 440; y += 160) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
      ctx.stroke();
    }

    // 顶部梁
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    ctx.fillRect(0, 0, W, 42);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 42, W, 6);

    // 背景关卡编号
    ctx.save();
    ctx.font = '800 128px ' + FONT;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(255,255,255,0.026)';
    ctx.fillText(rt.level.id, W - 26, 430);
    ctx.restore();

    // 地面暗影
    var lg = ctx.createLinearGradient(0, 440, 0, 500);
    lg.addColorStop(0, 'rgba(0,0,0,0.0)');
    lg.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 440, W, 60);
  }

  // Clock seeds: identical visual grammar for bait, lethal dots and stepping dots.
  // Every mark stays inside the original radius; no bobbing, no trap-dependent cues.
  // BEGIN CLOCK SEED
  function drawClockSeed(ctx, x, y, radius, t) {
    if (!Number.isFinite(radius) || radius <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius / 6, radius / 6);
    // An opaque navy-brown silhouette reads against both warm clouds and dark walls.
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#392b31'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 5.12, 0, Math.PI * 2);
    ctx.fillStyle = '#ffcc70'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 3.85, 0, Math.PI * 2);
    ctx.fillStyle = '#b86d2f'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 3.12, 0, Math.PI * 2);
    ctx.fillStyle = '#f6bc59'; ctx.fill();
    // The small stamped diamond belongs to every seed, not just safe ones.
    ctx.beginPath(); ctx.moveTo(0, -2.25); ctx.lineTo(1.65, 0);
    ctx.lineTo(0, 2.25); ctx.lineTo(-1.65, 0); ctx.closePath();
    ctx.fillStyle = '#995324'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -1.15); ctx.lineTo(.8, 0);
    ctx.lineTo(0, 1.15); ctx.lineTo(-.8, 0); ctx.closePath();
    ctx.fillStyle = '#fff1b7'; ctx.fill();
    // In-place material shimmer; common timing, no change to the collision silhouette.
    ctx.beginPath(); ctx.arc(0, 0, 4.55, Math.PI * 1.06, Math.PI * 1.58);
    ctx.lineWidth = .8; ctx.lineCap = 'round';
    ctx.strokeStyle = '#fff4cc'; ctx.globalAlpha *= .83 + .17 * Math.sin((Number.isFinite(t) ? t : 0) * 2.7);
    ctx.stroke();
    ctx.restore();
  }
  // END CLOCK SEED

  // BEGIN STACK OCCLUSION
  // In 1-6-3 the moving steps physically travel through the two solid banks.
  // Draw only the part outside opaque terrain; do not alter physics or expose
  // the hidden section of an incoming step as a gold line inside a wall.
  function stackVisiblePieces(step, banks) {
    var pieces=[{x:step.x,y:step.y,w:step.w,h:step.h}];
    banks.forEach(function(bank){
      var next=[];
      pieces.forEach(function(r){
        var l=Math.max(r.x,bank.x), t=Math.max(r.y,bank.y),
          right=Math.min(r.x+r.w,bank.x+bank.w), bottom=Math.min(r.y+r.h,bank.y+bank.h);
        if(l>=right||t>=bottom){next.push(r);return;}
        function part(x,y,w,h){if(w>0&&h>0)next.push({x:x,y:y,w:w,h:h});}
        part(r.x,r.y,r.w,t-r.y);
        part(r.x,bottom,r.w,r.y+r.h-bottom);
        part(r.x,t,l-r.x,bottom-t);
        part(right,t,r.x+r.w-right,bottom-t);
      });
      pieces=next;
    });
    return pieces;
  }
  function stackBanks(solids) {
    return solids.filter(function(s){
      return !s.concealed && (!s.kind||s.kind==='floor') && !/^stack-/.test(s.id||'') && s.w>0 && s.h>0;
    });
  }
  function drawStackPlatform(ctx,solid,banks,paint) {
    var parts=stackVisiblePieces(solid,banks);
    if(!parts.length)return;
    ctx.save();
    try {
      ctx.beginPath();
      parts.forEach(function(p){ctx.rect(p.x,p.y,p.w,p.h);});
      ctx.clip();
      // Keep the trim and texture registered to the original moving body.
      paint(ctx,solid.x,solid.y,solid.w,solid.h,false);
    } finally {ctx.restore();}
  }
  // END STACK OCCLUSION

  function drawPlatform(ctx, p, t) {
    if (!p.alive || p.concealed || p.alpha <= 0.02) return;
    var x = p.x;
    var y = p.y;
    ctx.save();
    ctx.globalAlpha = p.alpha;

    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    rr(ctx, x + 3, y + 5, p.w, p.h, 3);
    ctx.fill();

    // 主体
    if (p.kind === 'dot') {
      var dg = ctx.createLinearGradient(0, y, 0, y + p.h);
      dg.addColorStop(0, '#5b6270');
      dg.addColorStop(1, '#2c3038');
      ctx.fillStyle = dg;
      rr(ctx, x, y, p.w, p.h, p.h / 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1;
      rr(ctx, x, y, p.w, p.h, p.h / 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // 混凝土/钢面：所有平台同一种材质，不给碎裂台任何额外提示
    ctx.fillStyle = '#2d323a';
    ctx.fillRect(x, y, p.w, p.h);
    var pat = floorPattern(ctx);
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(x, y, p.w, p.h);
      var shade = ctx.createLinearGradient(0, y, 0, y + Math.min(p.h, 150));
      shade.addColorStop(0, 'rgba(18,21,26,0.18)');
      shade.addColorStop(0.22, 'rgba(18,21,26,0.34)');
      shade.addColorStop(1, 'rgba(10,12,15,0.62)');
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, p.w, p.h);
    } else {
      var g = ctx.createLinearGradient(0, y, 0, y + Math.min(p.h, 120));
      g.addColorStop(0, '#414752');
      g.addColorStop(0.25, '#353a44');
      g.addColorStop(1, '#252930');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, p.w, p.h);
    }

    // 顶面高光 / 侧面压暗
    ctx.fillStyle = 'rgba(160,169,184,0.55)';
    ctx.fillRect(x, y, p.w, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(x, y, p.w, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(x, y + p.h - 2, p.w, 2);

    // 正面细线
    ctx.strokeStyle = 'rgba(0,0,0,0.42)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, p.w - 1, p.h - 1);

    ctx.restore();
  }

  function drawSpike(ctx, s) {
    if (s.rise <= 0.01 || s.visible === false) return;
    var visible = s.h * s.rise;
    var baseY, tipY;
    if (s.dir === 'down') {
      baseY = s.y - (s.h - visible);
      tipY = baseY + visible;
    } else if (s.dir === 'left') {
      baseY = s.y;
      tipY = s.y;
    } else {
      baseY = s.y + s.h;
      tipY = baseY - visible;
    }
    if (s.dir === 'left' || s.dir === 'right') return;

    var teeth = Math.max(2, Math.round(s.w / 15));
    var tw = s.w / teeth;

    // 底座
    ctx.fillStyle = '#7a1c25';
    ctx.fillRect(s.x, s.dir === 'down' ? baseY - 3 : baseY - 3, s.w, 4);

    for (var i = 0; i < teeth; i++) {
      var x0 = s.x + i * tw;
      var g = ctx.createLinearGradient(0, tipY, 0, baseY);
      g.addColorStop(0, '#ff7a72');
      g.addColorStop(0.45, '#e33c3c');
      g.addColorStop(1, '#8f1b28');
      ctx.fillStyle = g;
      ctx.beginPath();
      if (s.dir === 'down') {
        ctx.moveTo(x0 + 1, baseY);
        ctx.lineTo(x0 + tw / 2, tipY);
        ctx.lineTo(x0 + tw - 1, baseY);
      } else {
        ctx.moveTo(x0 + 1, baseY);
        ctx.lineTo(x0 + tw / 2, tipY);
        ctx.lineTo(x0 + tw - 1, baseY);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(52,8,12,0.85)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      // 高光
      ctx.strokeStyle = 'rgba(255,220,210,0.35)';
      ctx.beginPath();
      ctx.moveTo(x0 + tw / 2, tipY + 2);
      ctx.lineTo(x0 + tw / 2 - 2, baseY - 2);
      ctx.stroke();
    }
  }

  // BEGIN CLOCKWORK SPRING
  function springVisual(pad,offset){
    var c=Math.max(0,Math.min(1,pad.compression||0));
    var w=pad.barW||pad.w, x=pad.x+(pad.w-w)/2;
    return {x:x,w:w,y:pad.y,top:pad.y+offset*(1-c),compression:c};
  }
  function drawClockworkSpring(ctx,pad,offset,rt,solids){
    if(!pad.spring||!pad.alive)return;
    var v=springVisual(pad,offset),x=v.x,y=v.y,w=v.w,top=v.top;
    if(!(w>0))return;
    var mid=x+w/2, cap=Math.min(3.2,Math.max(1.8,w*.12));
    var age=rt.lastBounce&&rt.lastBounce.id===pad.id?rt.time-rt.lastBounce.time:Infinity;
    var flash=age>=0&&age<.15?1-age/.15:0;
    ctx.save();
    // Inset housing only where there really is supporting masonry.
    // A moving spring can detach from its pedestal: never draw a false floor.
    var mounts=solids.filter(function(s){return !s.concealed&&s.kind!=='invisible'&&s.kind!=='dot'&&s.y<=y+.05&&s.y+s.h>=y+1&&s.x<x+w&&s.x+s.w>x;});
    if(mounts.length){
      ctx.save();ctx.beginPath();mounts.forEach(function(s){ctx.rect(s.x,s.y,s.w,s.h);});ctx.clip();
      ctx.fillStyle='#202b40';ctx.fillRect(x,y,w,9);
      ctx.fillStyle='#ad7542';ctx.fillRect(x+1,y+1,Math.max(0,w-2),7);
      ctx.fillStyle='#465268';ctx.fillRect(x+2,y+2,Math.max(0,w-4),4);
      ctx.fillStyle='#f7ce8d';
      ctx.fillRect(x+3,y+3,2,2);ctx.fillRect(x+w-5,y+3,2,2);
      // Three stamped upward chevrons are decorative, not separate sensors.
      var size=Math.min(2.1,w/12);
      ctx.strokeStyle='#f8d69b';ctx.lineWidth=.85;
      for(var k=-1;k<=1;k++){var cx=mid+k*size*3;ctx.beginPath();ctx.moveTo(cx-size,y+5);ctx.lineTo(cx,y+3);ctx.lineTo(cx+size,y+5);ctx.stroke();}
      ctx.restore();
    }
    // Exposed mechanism stays within the original width and top contact line.
    var gap=y-top, bottom=Math.max(top+cap,y+1);
    ctx.fillStyle='#263044';ctx.fillRect(mid-w*.24,top+cap,w*.48,Math.max(0,bottom-top-cap));
    if(gap>cap+.7){
      var left=mid-w*.20,right=mid+w*.20,lo=top+cap+.25,hi=y+.4;
      ctx.beginPath();ctx.moveTo(left,lo);
      for(var i=1;i<=5;i++)ctx.lineTo(i%2?right:left,lo+(hi-lo)*i/5);
      ctx.strokeStyle='#e9c58d';ctx.lineWidth=1;ctx.lineJoin='round';ctx.stroke();
    }
    ctx.fillStyle='#293144';ctx.fillRect(x,top,w,cap+1);
    ctx.fillStyle=flash>0?'#ffd994':'#cf6948';ctx.fillRect(x+1,top+.7,Math.max(0,w-2),Math.max(.8,cap-1));
    ctx.fillStyle='#fff0c4';ctx.fillRect(x+2,top+.7,Math.max(0,w-4),.75);
    ctx.fillStyle='#744332';ctx.fillRect(x+1,top+cap-.25,Math.max(0,w-2),.8);
    // A small upward accent only after an actual bounce, no predictive cue.
    if(flash>0){
      ctx.globalAlpha*=flash*.75;
      ctx.strokeStyle='#fff0c5';ctx.lineWidth=1.1;
      var lift=3+(1-flash)*9;
      for(var j=-1;j<=1;j++){var bx=mid+j*w*.27;ctx.beginPath();ctx.moveTo(bx,top-lift);ctx.lineTo(bx,top-lift-3);ctx.stroke();}
    }
    ctx.restore();
  }
  // END CLOCKWORK SPRING

  function drawPad(ctx, pad, t) {
    // 伪装成地面的一部分：只是一块略高的钢板，不发光、不脉冲
    ctx.save();
    var top = pad.y;
    var x = pad.x, w = pad.w;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(x + 3, top + 2, w, 8);
    var g = ctx.createLinearGradient(0, top - 4, 0, top + 6);
    g.addColorStop(0, '#4a505a');
    g.addColorStop(1, '#262a31');
    ctx.fillStyle = g;
    rr(ctx, x, top - 4, w, 9, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 1;
    rr(ctx, x + 0.5, top - 3.5, w - 1, 8, 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(220,226,238,0.16)';
    ctx.fillRect(x + 2, top - 4, w - 4, 1);
    // 两枚铆钉
    ctx.fillStyle = 'rgba(190,198,212,0.30)';
    ctx.beginPath();
    ctx.arc(x + 8, top, 1.5, 0, Math.PI * 2);
    ctx.arc(x + w - 8, top, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPortal(ctx, p, t) {
    ctx.save();
    ctx.translate(p.x, p.y);
    var r = p.r;
    var pulse = 0.75 + 0.25 * Math.sin(t * 4 + p.spin);
    var g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    g.addColorStop(0, 'rgba(90,230,255,0.12)');
    g.addColorStop(0.6, 'rgba(90,200,255,0.22)');
    g.addColorStop(1, 'rgba(90,200,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    for (var i = 0; i < 3; i++) {
      ctx.strokeStyle = 'rgba(130,235,255,' + (0.5 - i * 0.12) * pulse + ')';
      ctx.lineWidth = 2.5 - i * 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.42 + i * 0.22), p.spin + i * 1.8, p.spin + i * 1.8 + Math.PI * 1.25);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(180,250,255,0.65)';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSensor(ctx, s, t) {
    if (s.kind === 'hidden') return;
    // 与地面齐平的暗色触发板，不画箭头、不区分功能
    ctx.save();
    ctx.fillStyle = 'rgba(20,23,28,0.55)';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.strokeStyle = 'rgba(255,255,255,0.075)';
    ctx.lineWidth = 1;
    ctx.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);
    ctx.fillStyle = 'rgba(190,198,212,0.18)';
    ctx.beginPath();
    ctx.arc(s.x + 6, s.y + s.h / 2, 1.2, 0, Math.PI * 2);
    ctx.arc(s.x + s.w - 6, s.y + s.h / 2, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSaw(ctx, s) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.spin);
    var r = s.r;
    // 齿
    ctx.beginPath();
    var teeth = 10;
    for (var i = 0; i < teeth * 2; i++) {
      var ang = (Math.PI * 2 * i) / (teeth * 2);
      var rad = i % 2 === 0 ? r : r * 0.78;
      var px = Math.cos(ang) * rad;
      var py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    var g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.15, 0, 0, r);
    g.addColorStop(0, '#b7bdc8');
    g.addColorStop(0.7, '#6e7481');
    g.addColorStop(1, '#444a55');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#23262c';
    ctx.lineWidth = 2;
    ctx.stroke();
    // 轴心
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fillStyle = '#d93a3a';
    ctx.fill();
    ctx.strokeStyle = '#5c1111';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawBlock(ctx, b, t) {
    // 高柱只是墙的一部分：没有警示灯、没有红色尖刺
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(b.x + 4, b.y + 5, b.w, b.h);

    ctx.fillStyle = '#2b3038';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    var pat = floorPattern(ctx);
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      var sh = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0);
      sh.addColorStop(0, 'rgba(14,16,20,0.42)');
      sh.addColorStop(0.45, 'rgba(14,16,20,0.20)');
      sh.addColorStop(1, 'rgba(10,12,16,0.55)');
      ctx.fillStyle = sh;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 1;
    ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1);
    ctx.fillStyle = 'rgba(180,188,202,0.18)';
    ctx.fillRect(b.x + 2, b.y, b.w - 4, 1);
    ctx.restore();
  }

  function drawCrusher(ctx, c) {
    // 看起来像一块普通的天花板，不画黄黑警示条
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(c.x + 4, c.y + 5, c.w, c.h);
    ctx.fillStyle = '#2a2e35';
    ctx.fillRect(c.x, c.y, c.w, c.h);
    var pat = floorPattern(ctx);
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = 'rgba(12,14,18,0.45)';
      ctx.fillRect(c.x, c.y, c.w, c.h);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1;
    ctx.strokeRect(c.x + 0.5, c.y + 0.5, c.w - 1, c.h - 1);
    ctx.fillStyle = 'rgba(180,188,202,0.16)';
    ctx.fillRect(c.x + 2, c.y + 1, c.w - 4, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(c.x, c.y + c.h - 4, c.w, 4);
    ctx.restore();
  }

  function drawDoor(ctx, d, t, won) {
    if (d.alpha <= 0.015) return;
    ctx.save();
    ctx.globalAlpha = d.alpha;

    // 地面光斑
    var lg = ctx.createRadialGradient(d.x + d.w / 2, d.y + d.h, 6, d.x + d.w / 2, d.y + d.h, 110);
    lg.addColorStop(0, 'rgba(255,206,90,0.28)');
    lg.addColorStop(1, 'rgba(255,206,90,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(d.x - 90, d.y + d.h - 8, d.w + 180, 40);

    // 光晕
    ctx.shadowColor = 'rgba(255,196,64,0.85)';
    ctx.shadowBlur = 26 + Math.sin(t * 2.4) * 6;

    // 外框
    ctx.fillStyle = '#1a1c21';
    rr(ctx, d.x - 6, d.y - 7, d.w + 12, d.h + 9, 5);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 门板渐变
    var g = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y + d.h);
    g.addColorStop(0, '#ffe08a');
    g.addColorStop(0.35, '#ffc83d');
    g.addColorStop(1, '#e9971c');
    ctx.fillStyle = g;
    rr(ctx, d.x, d.y, d.w, d.h, 3);
    ctx.fill();

    // 门板内框
    ctx.strokeStyle = 'rgba(120,70,4,0.55)';
    ctx.lineWidth = 2;
    rr(ctx, d.x + 6, d.y + 7, d.w - 12, d.h - 14, 2);
    ctx.stroke();

    // 上亮条
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(d.x + 8, d.y + 6, d.w - 16, 3);

    // 把手
    ctx.fillStyle = '#5a3a06';
    ctx.beginPath();
    ctx.arc(d.x + d.w - 12, d.y + d.h * 0.56, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // 门缝
    ctx.strokeStyle = 'rgba(95,55,2,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(d.x + d.w / 2, d.y + 20);
    ctx.lineTo(d.x + d.w / 2, d.y + d.h - 10);
    ctx.stroke();

    if (won) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(d.x + d.w * 0.4, d.y + 8, 6, d.h - 16);
    }

    ctx.restore();
  }

  function drawFixedPlayer(ctx, p, gravityAxis, gravityDir, jetpack, rt) {
    if (root.OODHD && rt && root.OODHD.actor(ctx,p,rt,gravityAxis,gravityDir,jetpack)) return;
    // One pose for idle, sliding, jumping and flight. Only mechanics that
    // change the physical size or gravity direction change its transform.
    var bodyW = p.w, bodyH = p.h;
    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
    if (gravityAxis === 'x') {
      ctx.rotate(-gravityDir * Math.PI / 2);
      bodyW = p.h;
      bodyH = p.w;
    } else ctx.scale(1, gravityDir);
    ctx.translate(-bodyW / 2, -bodyH / 2);
    ctx.scale(bodyW / 12, bodyH / 29);
    if (p.face < 0) {
      ctx.translate(12, 0);
      ctx.scale(-1, 1);
    }
    // Cache at the native pixel grid so fractional sizes cannot open seams.
    // At the smallest size, sampling can select the gap between the boots.
    var compact = bodyW < 4 || bodyH < 8;
    var bitmap = knightBitmap(jetpack, compact);
    ctx.imageSmoothingEnabled = false;
    if (bitmap) ctx.drawImage(bitmap, jetpack ? -2 : 0, 0);
    else paintKnight(ctx, jetpack, compact);
    ctx.restore();
  }

  function drawParticles(ctx, particles) {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var a = Math.max(0, p.life / p.max);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawToast(ctx, toast) {
    if (!toast) return;
    var a = Math.min(1, toast.life * 3, (toast.max - toast.life) * 8);
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = '600 17px ' + FONT;
    var tw = ctx.measureText(toast.text).width;
    var w = Math.min(560, tw + 46);
    var x = (W - w) / 2;
    var y = 22;
    ctx.fillStyle = 'rgba(10,11,14,0.82)';
    rr(ctx, x, y, w, 40, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,207,74,0.55)';
    ctx.lineWidth = 1.5;
    rr(ctx, x, y, w, 40, 20);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(toast.text, W / 2, y + 21);
    ctx.restore();
  }

  function drawVignette(ctx) {
    var g = ctx.createRadialGradient(W / 2, H * 0.46, 120, W / 2, H * 0.5, 640);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.72, 'rgba(0,0,0,0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function endingContourLayers(ctx, layers) {
    for (var layer of layers) {
      ctx.fillStyle=ART ? ART.sceneryColor(layer.color) : layer.color;
      for (var row of layer.bands) for (var run of row[2])
        ctx.fillRect(run[0],row[0],run[1]-run[0],row[1]-row[0]);
    }
  }

  function endingGround(ctx, x, y, w) {
    var measured=root.OODMainlineEndingScenery;
    if (!measured) {
      ctx.fillStyle=ART ? ART.colors.edge : '#a0db49';ctx.fillRect(x,y-18,w,18);
      ctx.fillStyle=ART ? ART.colors.stone : '#b6483a';ctx.fillRect(x,y,w,36);
      for(var gx=x;gx<x+w;gx+=12) {
        ctx.fillStyle=ART ? ART.colors.edge : '#a0db49';ctx.fillRect(gx,y-2,6,3+(gx%5)*3);
      }
      return;
    }
    ctx.save();
    ctx.beginPath();ctx.rect(x,y-18,w,54);ctx.clip();
    ctx.translate(0,y-324);
    endingContourLayers(ctx,measured.ground);
    ctx.restore();
  }

  function endingLandscape(ctx, time) {
    var measured=root.OODMainlineEndingScenery;
    if (measured) {
      if (!ART) { ctx.fillStyle='#fedc77';ctx.fillRect(0,0,W,360); }
      endingContourLayers(ctx,measured.scenery.filter(function(layer){return !layer.foreground;}));
      for (var sprite of measured.sprites) {
        ctx.save();ctx.translate(Math.round(sprite.velocityX*(time-measured.referenceTime)),0);
        endingContourLayers(ctx,[sprite]);ctx.restore();
      }
      endingContourLayers(ctx,measured.scenery.filter(function(layer){return layer.foreground;}));
      return;
    }
    function shape(color, points) {
      ctx.fillStyle = ART ? ART.sceneryColor(color) : color;ctx.beginPath();
      points.forEach(function(p,i){if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);});
      ctx.closePath();ctx.fill();
    }
    ctx.fillStyle = ART ? ART.colors.mist : '#fedc77';ctx.fillRect(0,0,960,324);
    shape('#ffcb7a',[[0,105],[72,93],[144,108],[216,87],[324,90],[390,75],
      [456,60],[516,90],[600,81],[666,96],[756,72],[852,93],[960,66],[960,324],[0,324]]);
    shape('#ffbe79',[[0,174],[108,141],[180,153],[258,120],[330,111],[402,126],
      [456,153],[558,117],[660,132],[720,120],[810,147],[960,126],[960,324],[0,324]]);
    ctx.fillStyle=ART ? ART.colors.mist : '#fedc77';ctx.beginPath();ctx.arc(354,261,102,Math.PI,0);ctx.fill();
    shape('#73d0d4',[[0,111],[24,138],[66,114],[96,135],[108,216],[162,258],
      [210,243],[252,234],[288,255],[330,300],[450,291],[498,243],[546,255],
      [576,231],[606,159],[630,99],[660,69],[687,66],[711,87],[732,123],
      [759,138],[786,138],[810,123],[834,96],[864,117],[891,183],[918,135],
      [948,84],[960,75],[960,324],[0,324]]);
    shape('#76a3d4',[[0,207],[24,201],[51,174],[60,168],[66,195],[84,210],
      [117,240],[153,225],[174,270],[198,255],[240,306],[270,312],
      [558,324],[606,279],[627,270],[636,231],[654,225],[669,246],
      [690,234],[714,243],[726,282],[762,273],[795,228],[831,189],
      [855,123],[867,117],[879,138],[897,168],[930,174],[960,117],[960,324],[0,324]]);
    function cloud(x,y,w) {
      shape('#e1ffff',[[x,y+18],[x+9,y+6],[x+24,y+6],[x+36,y],[x+57,y],
        [x+69,y+12],[x+w-24,y+12],[x+w-12,y+24],[x+w,y+24],
        [x+w,y+42],[x+w-9,y+48],[x+6,y+48],[x,y+42]]);
    }
    cloud(66,30,183);cloud(273,-24,78);cloud(342,66,63);
    function tree(x,y,w) {
      shape('#a84331',[[x-6,y],[x-6,y-42],[x-w/3,y-60],[x-w/3-6,y-75],
        [x-w/3+6,y-75],[x-6,y-51],[x-6,y-87],[x+6,y-87],[x+6,y-51],
        [x+w/3-6,y-66],[x+w/3,y-84],[x+w/3+6,y-84],[x+w/3+6,y-57],
        [x+6,y-39],[x+6,y]]);
      shape('#a5d944',[[x-w/2,y-90],[x-w/2+9,y-105],[x-18,y-105],
        [x-18,y-120],[x-6,y-129],[x+12,y-129],[x+24,y-114],
        [x+24,y-96],[x+w/2,y-96],[x+w/2+3,y-78],[x+w/2-9,y-66],
        [x+15,y-63],[x-12,y-72],[x-w/2,y-72]]);
    }
    tree(144,324,72);tree(816,324,93);
    shape('#9cd64e',[[0,309],[27,303],[36,285],[54,282],[66,303],[90,297],
      [108,315],[225,306],[237,294],[252,297],[264,285],[279,297],[291,306],
      [309,309],[318,297],[327,297],[336,324],[714,315],[744,300],
      [750,309],[774,303],[789,315],[864,312],[900,291],[915,297],
      [927,309],[942,300],[960,306],[960,324],[0,324]]);
    ctx.fillStyle=ART ? ART.colors.edge : '#a0db49';ctx.fillRect(0,306,960,18);
    ctx.fillStyle=ART ? ART.colors.stone : '#b6483a';ctx.fillRect(0,324,960,36);
    for(var gx=0;gx<960;gx+=12) {
      ctx.fillStyle=ART ? ART.colors.edge : '#a0db49';ctx.fillRect(gx,322,6,3+(gx%5)*3);
    }
  }

  function continuedEnding(ctx, time) {
    ctx.fillStyle=ART ? '#141c32' : '#2b0502';ctx.fillRect(0,0,W,H);
    var fade=Math.max(0,Math.min(1,(time-15.7)/1));
    ctx.fillStyle=ART ? 'rgb('+Math.round(30+177*fade)+','+Math.round(39+139*fade)+','+Math.round(62+73*fade)+')' :
      'rgb('+Math.round(43+76*fade)+','+Math.round(5*(1-fade))+','+Math.round(2*(1-fade))+')';
    var measured=root.OODMainlineEndingPixels;
    function bands(rows) {
      for(var row of rows)for(var run of row[2])
        ctx.fillRect(run[0],row[0],run[1]-run[0],row[1]-row[0]);
    }
    var edge=[[207,99],[213,120],[222,138],[240,147],[258,153],[288,159],
      [321,159],[348,156],[384,159],[405,153],[393,174],[381,198],
      [369,222],[357,231],[330,231],[306,228],[279,219],[258,210],
      [246,192],[234,171],[222,147],[210,123]];
    if(measured)bands(measured.eyes);
    else for(var side=0;side<2;side++) {
      ctx.beginPath();
      edge.forEach(function(p,i){
        var x=side?960-p[0]:p[0];
        if(i)ctx.lineTo(x,p[1]);else ctx.moveTo(x,p[1]);
      });
      ctx.closePath();ctx.fill();
    }
    if(time>=16.7) {
      ctx.fillStyle=ART ? ART.colors.cream : '#770000';
      if(measured)bands(measured.caption);
      else {
        ctx.font='18px Arial';ctx.textAlign='center';
        ctx.fillText('To Be Continued...',489,422);
      }
    }
  }

  function secondFinaleLandscape(ctx,rt) {
    var measured=rt.level.endingPixels;
    if (ART) ART.background(ctx,rt,rt.time);
    else {ctx.fillStyle=measured.sky;ctx.fillRect(0,0,W,H);}
    endingContourLayers(ctx,measured.layers);
    for (var cloud of measured.clouds) {
      ctx.save();
      ctx.translate(Math.round(cloud.x+cloud.velocityX*(rt.time-(measured.sourceTime-1498.25))),cloud.y);
      ctx.fillStyle=ART ? ART.colors.cloud : '#ffffff';
      for(var band of cloud.bands)for(var run of band[2])
        ctx.fillRect(run[0],band[0],run[1]-run[0],band[1]-band[0]);
      ctx.restore();
    }
  }

  function secondFinaleTransition(ctx,rt,opts) {
    var measured=rt.level.endingPixels,t=rt.time,line=measured.timeline;
    var closing=t<line.closeDuration,opening=t>=line.openStart;
    if(closing&&rt.transitionOrigin) draw(ctx,rt.transitionOrigin,rt.transitionOrigin.time,opts);
    else if(opening) {
      secondFinaleLandscape(ctx,rt);
      var hud=root.OODReferenceHUD&&root.OODReferenceHUD.purple;
      for(var pixel of hud||[]){ctx.fillStyle=ART ? ART.hudColor(pixel[4]) : pixel[4];ctx.fillRect(pixel[0],pixel[1],pixel[2],pixel[3]);}
    }
    else {ctx.fillStyle=ART ? '#141c32' : measured.eyeBackground;ctx.fillRect(0,0,W,H);}
    function jaw(edge,at,top) {
      ctx.fillStyle=ART ? '#141c32' : measured.eyeBackground;ctx.beginPath();
      ctx.moveTo(0,top?0:H);ctx.lineTo(0,at+edge[0][1]);
      for(var point of edge)ctx.lineTo(point[0],at+point[1]);
      ctx.lineTo(W,at+edge[edge.length-1][1]);ctx.lineTo(W,top?0:H);
      ctx.closePath();ctx.fill();
    }
    var edgeTop=270,edgeBottom=270;
    if(closing) {
      var close=Math.min(1,t/line.closeDuration);
      edgeTop=-45+315*close;edgeBottom=585-315*close;
    }else if(opening) {
      var growth=measured.opening;
      var distance=Math.min(330,growth.initialSpeed/growth.growth*
        (Math.exp(growth.growth*(t-line.openStart))-1));
      edgeTop=270-distance;edgeBottom=268+distance;
    }
    if(closing||opening) {
      jaw(measured.shutter.top,edgeTop,true);jaw(measured.shutter.bottom,edgeBottom,false);
    }
    ctx.save();
    var blink=t>=.625&&t<.95 ? Math.min(1,Math.abs(t-.775)/.15) : 1;
    ctx.globalAlpha=blink;ctx.translate(0,Math.round(edgeTop-270));
    ctx.fillStyle=ART ? ART.colors.gold : measured.eyeColor;
    for(var band of measured.eyes)for(var run of band[2])
      ctx.fillRect(run[0],band[0],run[1]-run[0],band[1]-band[0]);
    ctx.restore();
    if(t>=line.fadeStart&&t<line.blackEnd) {
      var fade=Math.min(1,(t-line.fadeStart)/(line.fadeEnd-line.fadeStart));
      fade=fade*fade*(3-2*fade);
      ctx.fillStyle='rgba(0,0,0,'+fade+')';
      ctx.fillRect(0,0,W,H);
    }
  }

  function drawReferenceDoors(ctx, rt, referenceColors) {
    for (var door of [rt.door].concat(
      rt.sensors.filter(function (sensor) { return sensor.kind === 'decoy-door'; }),
      rt.level.referenceDecoyDoors || [])) {
      if (door.hidden) continue;
      ctx.save();
      if (rt.level.referenceDoorRotation) {
        ctx.translate(door.x + door.w / 2, door.y + door.h / 2);
        ctx.rotate(rt.level.referenceDoorRotation);
        ctx.translate(-door.x - door.w / 2, -door.y - door.h / 2);
      }
      if (rt.level.referenceInvertedDoors) {
        ctx.translate(0, 2 * door.y + door.h);
        ctx.scale(1, -1);
      }
      if (ART) {
        ART.door(ctx, door, rt.time, rt.status === 'won');
      } else if (door === rt.door && rt.level.referenceDoorPixels) {
        var doorPixels = rt.level.referenceDoorPixels;
        if (!Array.isArray(doorPixels))
          doorPixels = (doorPixels.shiftDirection === 'right' ?
            door.x >= doorPixels.shiftAtX : door.x <= doorPixels.shiftAtX) ?
            doorPixels.shifted : doorPixels.initial;
        for (var doorPixel of doorPixels) {
          ctx.fillStyle = doorPixel[4];
          ctx.fillRect(door.x + doorPixel[0], door.y + doorPixel[1],
            doorPixel[2], doorPixel[3]);
        }
      } else {
        ctx.fillStyle = door.color || referenceColors.solid;
        ctx.fillRect(door.x + 4, door.y, door.w - 8, 4);
        ctx.fillRect(door.x, door.y + 4, door.w, door.h - 4);
        ctx.fillStyle = '#c8c8c8';
        ctx.fillRect(door.x + 4, door.y + 4, door.w - 8, door.h - 4);
      }
      if (door.label) {
        ctx.fillStyle = ART ? ART.colors.cream : door.color;
        ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center';
        ctx.fillText(door.label, door.x + door.w / 2, door.y - 9);
      }
      ctx.restore();
    }
  }

  // Lightweight, deterministic, room-local feedback; no extra textures or render buffers.
  function drawMechanismFX(ctx,rt,back) {
    var f=rt.mechanismFX, id=rt.level.id;
    if(!f)return;
    var age=function(k){return f[k]===undefined?Infinity:Math.max(0,rt.time-f[k]);};
    function line(x,y,xx,yy,color,width){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();
    }
    function ring(x,y,r,color,width){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
    }
    function spark(x,y,elapsed,life,n){
      if(elapsed>=life)return;
      ctx.save();ctx.globalAlpha=1-elapsed/life;
      for(var j=0;j<n;j++){var a=j*2.39996,v=38+(j%4)*26,xx=x+Math.cos(a)*v*elapsed,yy=y+Math.sin(a)*v*elapsed+110*elapsed*elapsed;
        line(xx,yy,xx+Math.cos(a)*9,yy+Math.sin(a)*9,j%3?'#ffe3a1':'#dc8d49',2);}
      ctx.restore();
    }
    ctx.save();
    if(id==='1-3-5'){
      var gate=rt.findById('gate'), a=age('impactAt');
      if(back){
        // Rails are thin inset machinery, not fake solid platforms.
        for(var x of [gate.x-8,gate.x+gate.w+8]){
          line(x,35,x,359,'#384258',5);line(x,35,x,359,'#b09060',1.5);
          for(var y=55;y<355;y+=44){ctx.fillStyle='#bd9561';ctx.fillRect(x-2,y,4,4);}
        }
      }else{
        // Gate panel follows actual collider; impact remains at the contact point.
        var gy=Math.max(0,gate.y),bottom=Math.min(360,gate.y+gate.h);
        if(bottom>gy+8){
          ctx.fillStyle='#453a35';ctx.fillRect(gate.x+5,gy+5,gate.w-10,bottom-gy-10);
          for(var yy=gy+14;yy<bottom-6;yy+=22){line(gate.x+8,yy,gate.x+gate.w-8,yy,'#a77e49',2);}
          line(gate.x+gate.w/2,gy+8,gate.x+gate.w/2,bottom-8,'#e7bb76',2);
        }
        if(a<.38){
          ctx.globalAlpha=1-a/.38;ring(570,335,15+a*95,'#ffda90',3);ctx.globalAlpha=1;
          spark(570,335,a,.38,12);
        }
      }
    }else if(id==='1-4-2'&&!back){
      // Same golden key silhouette; a small engraved second tooth is a fair tell.
      var key=rt.findById('fake-key');
      if(!key.used&&!key.hidden){
        line(key.x+10,key.y+13,key.x+13,key.y+10,'#9b5446',1.7);
        line(key.x+12,key.y+15,key.x+15,key.y+12,'#9b5446',1.2);
      }
    }else if(id==='1-5-2'){
      var power=rt.findById('power'),charge=age('chargeAt'),launch=age('launchAt'),land=age('landAt');
      if(back){
        ctx.strokeStyle='#846748';ctx.lineWidth=2;
        for(var px=power.x+16;px<power.x+power.w;px+=28){
          ctx.beginPath();ctx.moveTo(px-7,power.y+22);ctx.lineTo(px+6,power.y+37);ctx.lineTo(px-7,power.y+50);ctx.stroke();
        }
      }else{
        var charged=rt.physics.jumpSpeed===1450;
        ctx.fillStyle='#463b3a';ctx.fillRect(power.x+8,power.y+5,power.w-16,9);
        for(var j=0;j<7;j++){
          ctx.fillStyle=charged?'#f3cd7c':'#86704e';
          ctx.fillRect(power.x+13+j*24,power.y+7,18,5);
        }
        if(charge<.28){ctx.globalAlpha=1-charge/.28;ring(power.x+power.w/2,power.y-4,12+charge*70,'#ffdf9e',2);ctx.globalAlpha=1;}
        if(launch<.52&&!rt.player.onGround){
          var p=rt.player,cx=p.x+p.w/2,cy=p.y+p.h/2;
          for(var j=1;j<=5;j++){
            var fade=(1-j/6)*Math.max(0,1-launch/.52);
            ctx.globalAlpha=fade*.6;
            line(cx-p.vx*.014*j,cy+p.h/2,cx-p.vx*.014*j-5,cy+p.h/2+12+j*3,'#ffda8c',3);
          }
          ctx.globalAlpha=1;spark(f.launchX,f.launchY,launch,.32,9);
        }
        if(land<.25)spark(rt.player.x+rt.player.w/2,360,land,.25,8);
      }
    }else if(id==='1-6-3'){
      for(var spec of [['lift',300,420],['upper',420,220]]){
        var lift=rt.findById(spec[0]),lo=Math.min(spec[1],spec[2]),hi=Math.max(spec[1],spec[2]),cx=lift.x+lift.w/2;
        if(back){
          for(var rail of [lift.x+13,lift.x+lift.w-13]){
            line(rail,lo-24,rail,hi+22,'#39445b',7);line(rail,lo-24,rail,hi+22,'#b39262',1.5);
            for(var ry=lo-18;ry<hi+18;ry+=24){ctx.fillStyle='#8f7756';ctx.fillRect(rail-4,ry,8,2);}
          }
          for(var stop of [lo,hi]){ctx.fillStyle='#98774d';ctx.fillRect(lift.x+4,stop+20,lift.w-8,3);}
        }else{
          var arrived=age(spec[0]+'ArriveAt'),moving=lift.motion&&lift.motion.active;
          ctx.fillStyle='#493e39';ctx.fillRect(lift.x+4,lift.y+5,lift.w-8,12);
          ctx.fillStyle=moving?'#e9b864':arrived<Infinity?'#b6d7a7':'#9e875d';
          ctx.fillRect(lift.x+9,lift.y+8,6,6);ctx.fillRect(lift.x+lift.w-15,lift.y+8,6,6);
          if(moving){
            var sign=spec[2]>spec[1]?1:-1,ay=lift.y-13;
            line(cx-7,ay-sign*4,cx,ay+sign*4,'#ffe4aa',2.5);line(cx,ay+sign*4,cx+7,ay-sign*4,'#ffe4aa',2.5);
          }
          if(arrived<.22){ctx.globalAlpha=1-arrived/.22;ring(cx,lift.y+11,9+arrived*75,'#d8ecc1',2);ctx.globalAlpha=1;}
        }
      }
    }
    ctx.restore();
  }

  function draw(ctx, rt, t, opts) {
    opts = opts || {};
    if (ART) ART.scene(ctx, rt.level, ctx.getTransform());
    var shake = rt.shakeTime > 0 ? rt.shakePower * Math.min(1, rt.shakeTime / (rt.shakeTotal || 0.4)) : 0;
    var sx = opts.shakeX !== undefined ? opts.shakeX : (Math.random() - 0.5) * shake;
    var sy = opts.shakeY !== undefined ? opts.shakeY : (Math.random() - 0.5) * shake;

    ctx.save();
    ctx.translate(sx, sy);

    if (rt.level.theme === 'poki-reference') {
      if(rt.level.secondFinaleEnding&&rt.time<rt.level.endingPixels.timeline.openEnd) {
        secondFinaleTransition(ctx,rt,opts);ctx.restore();return;
      }
      if (rt.level.mainlineEnding && rt.time >= 15.3) {
        continuedEnding(ctx,rt.time);
        ctx.restore();
        return;
      }
      var originalColors = rt.level.referenceColors || { background: '#f7c64f', solid: '#cc8405' };
      var referenceColors = { background: ART.colors.cream, solid: ART.colors.stone };
      root.OODClockwork.background(ctx, rt, t);
      if (rt.level.horizontalScroll) ctx.translate(-Math.round(rt.cameraOffsetX / 3) * 3, 0);
      if (rt.level.verticalScroll) ctx.translate(0, Math.round(rt.cameraOffsetY / 3) * 3);
      drawMechanismFX(ctx,rt,true);
      if (rt.level.mainlineEnding) endingLandscape(ctx,rt.time);
      if (rt.level.secondFinaleEnding) secondFinaleLandscape(ctx,rt);
      ctx.fillStyle = referenceColors.solid;
      for (var referenceRamp of rt.ramps) {
        if (!referenceRamp.alive) continue;
        var rampPixels = rt.level.referenceRampPixels && rt.level.referenceRampPixels[referenceRamp.id];
        if (rampPixels) {
          ART.pixels(ctx, rampPixels,
            Math.round((referenceRamp.x - referenceRamp.originX) / 3) * 3,
            Math.round(referenceRamp.y / 3) * 3, 'stone', originalColors);
          ctx.fillStyle = referenceColors.solid;
        } else {
          ART.fillStone(ctx);
          ctx.beginPath();
          ctx.moveTo(referenceRamp.x, referenceRamp.y0 + referenceRamp.y);
          ctx.lineTo(referenceRamp.x + referenceRamp.w, referenceRamp.y1 + referenceRamp.y);
          ctx.lineTo(referenceRamp.x + referenceRamp.w, H);
          ctx.lineTo(referenceRamp.x, H);
          ctx.closePath(); ctx.fill();
          ctx.save(); ctx.clip();
          ctx.beginPath(); ctx.moveTo(referenceRamp.x, referenceRamp.y0 + referenceRamp.y);
          ctx.lineTo(referenceRamp.x + referenceRamp.w, referenceRamp.y1 + referenceRamp.y);
          ctx.strokeStyle = ART.colors.edge; ctx.lineWidth = 8; ctx.stroke();
          ctx.restore(); ctx.fillStyle = referenceColors.solid;
        }
      }
      for (var pickup of rt.pickups) {
        if (pickup.used || pickup.hidden) continue;
        if (pickup.kind === 'key') {
          // Draw the key inside its existing pickup bounds. The renderer
          // must not make a required collision-only pickup invisible.
          ctx.save();
          ctx.translate(pickup.x + pickup.w / 2, pickup.y + pickup.h / 2);
          ctx.scale(pickup.w / 20, pickup.h / 20);
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.strokeStyle = '#392b31'; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.arc(-4, -3, 3.8, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(6, 7);
          ctx.moveTo(3, 4); ctx.lineTo(6, 1); ctx.moveTo(5, 6); ctx.lineTo(8, 3); ctx.stroke();
          ctx.strokeStyle = '#ffd17b'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(-4, -3, 3.8, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(6, 7);
          ctx.moveTo(3, 4); ctx.lineTo(6, 1); ctx.moveTo(5, 6); ctx.lineTo(8, 3); ctx.stroke();
          ctx.restore(); ctx.fillStyle = referenceColors.solid;
          continue;
        }
        if (pickup.kind !== 'dot') continue;
        var pickupPixels = rt.level.referencePickupPixels &&
          rt.level.referencePickupPixels[pickup.kind];
        if (pickupPixels) {
          // Preserve bespoke silhouettes where the original data explicitly supplies one.
          ctx.beginPath();
          for (var pickupPixel of pickupPixels)
            ctx.rect(pickup.x + pickup.w / 2 + pickupPixel[0],
              pickup.y + pickup.h / 2 + pickupPixel[1],
              pickupPixel[2], pickupPixel[3]);
          ctx.fillStyle = ART.colors.gold; ctx.fill();
        } else {
          drawClockSeed(ctx, pickup.x + pickup.w / 2, pickup.y + pickup.h / 2,
            pickup.drawRadius, t);
        }
        ctx.fillStyle = referenceColors.solid;
      }
      ctx.fillStyle = ART.colors.danger;
      for (var spike of rt.spikes) {
        if (spike.rise <= 0.01 || spike.visible === false) continue;
        var pixelBands = rt.level.referenceSpikePixels && rt.level.referenceSpikePixels[spike.id];
        if (pixelBands && !Array.isArray(pixelBands))
          pixelBands = spike.x >= pixelBands.shiftAtX ? pixelBands.shifted : pixelBands.initial;
        if (pixelBands && spike.rise === 1) {
          ART.pixels(ctx, pixelBands, spike.x, spike.y, 'danger', originalColors);
          continue;
        }
        var visibleH = spike.h * spike.rise;
        var baseY = spike.dir === 'down' ? spike.y - spike.h + visibleH : spike.y + spike.h;
        var tipY = spike.dir === 'down' ? baseY + visibleH : baseY - visibleH;
        var profile = rt.level.referenceSpikeProfile;
        if (profile && (spike.dir === 'up' || spike.dir === 'down')) {
          var down = spike.dir === 'down', top = Math.round(spike.y);
          ctx.fillRect(spike.x, top + (down ? 0 : 10), spike.w, 2);
          for (var band of profile.wide) ctx.fillRect(spike.x + band[0], top + (down ? 2 : 5), band[1], 5);
          for (var band of profile.narrow) ctx.fillRect(spike.x + band[0], top + (down ? 7 : 1), band[1], 4);
          continue;
        }
        var teeth = Math.max(1, Math.round((spike.dir === 'left' || spike.dir === 'right' ? spike.h : spike.w) / 12));
        var toothW = spike.w / teeth;
        for (var tooth = 0; tooth < teeth; tooth++) {
          var toothX = spike.x + tooth * toothW;
          if (rt.level.referenceSpikeSteps && spike.dir === 'down') {
            ctx.fillRect(toothX, baseY, toothW, visibleH / 6);
            ctx.fillRect(toothX + toothW / 6, baseY + visibleH / 6,
              toothW * 2 / 3, visibleH / 3);
            ctx.fillRect(toothX + toothW / 3, tipY - visibleH / 2,
              toothW / 3, visibleH * 5 / 12);
            continue;
          }
          if (rt.level.referenceSpikeSteps && spike.dir === 'up') {
            ctx.fillRect(toothX + toothW / 3, tipY + visibleH / 12,
              toothW / 3, visibleH * 5 / 12);
            ctx.fillRect(toothX + toothW / 6, tipY + visibleH / 2,
              toothW * 2 / 3, visibleH / 3);
            ctx.fillRect(toothX, baseY - visibleH / 6, toothW, visibleH / 6);
            continue;
          }
          ctx.beginPath();
          if (spike.dir === 'left' || spike.dir === 'right') {
            var sideTeeth = Math.max(1, Math.round(spike.h / 12));
            var sideH = spike.h / sideTeeth;
            if (tooth >= sideTeeth) continue;
            var sideBase = spike.dir === 'left' ? spike.x + spike.w : spike.x;
            var sideTip = sideBase + (spike.dir === 'left' ? -spike.w : spike.w) * spike.rise;
            ctx.moveTo(sideBase, spike.y + tooth * sideH);
            ctx.lineTo(sideTip, spike.y + (tooth + 0.5) * sideH);
            ctx.lineTo(sideBase, spike.y + (tooth + 1) * sideH);
          } else {
            ctx.moveTo(toothX, baseY);
            ctx.lineTo(toothX + toothW / 2, tipY);
            ctx.lineTo(toothX + toothW, baseY);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
      if (rt.level.referenceDoorsBehindSaws) {
        drawReferenceDoors(ctx, rt, referenceColors);
      }
      ctx.fillStyle = ART.colors.danger;
      for (var saw of rt.saws) {
        if (!saw.alive) continue;
        var referenceSawPixels = rt.level.referenceSawPixels &&
          (rt.level.referenceSawPixels[saw.id] || (saw.star && rt.level.referenceSawPixels.star));
        if (referenceSawPixels) {
          for (var sawPixel of referenceSawPixels)
            ctx.fillRect(saw.x + sawPixel[0], saw.y + sawPixel[1], sawPixel[2], sawPixel[3]);
          continue;
        }
        if (saw.bladeVertices) {
          ctx.save(); ctx.translate(saw.x, saw.y); ctx.rotate(saw.spin);
          ctx.beginPath();
          for (var bladeContour of saw.bladeContours || [saw.bladeVertices]) {
            for (var bladePoint = 0; bladePoint < bladeContour.length; bladePoint++) {
              var bladeV = bladeContour[bladePoint];
              if (bladePoint) ctx.lineTo(bladeV[0], bladeV[1]);
              else ctx.moveTo(bladeV[0], bladeV[1]);
            }
            ctx.closePath();
          }
          ctx.fill('evenodd'); ctx.restore();
          continue;
        }
        if (saw.star) {
          var vertices = [];
          for (var vertex = 0; vertex < 16; vertex++) {
            var theta = vertex * Math.PI / 8 + saw.spin;
            var radius = saw.r * (vertex % 2 ? 2 / 3 : 1);
            vertices.push([Math.cos(theta) * radius, Math.sin(theta) * radius]);
          }
          for (var py = -saw.r; py < saw.r; py += 3) {
            for (var px = -saw.r; px < saw.r; px += 3) {
              var inside = false, sampleX = px + 1.5, sampleY = py + 1.5;
              for (var vi = 0, vj = 15; vi < 16; vj = vi++) {
                var a = vertices[vi], b = vertices[vj];
                if ((a[1] > sampleY) !== (b[1] > sampleY) &&
                    sampleX < (b[0] - a[0]) * (sampleY - a[1]) / (b[1] - a[1]) + a[0])
                  inside = !inside;
              }
              if (inside) ctx.fillRect(Math.round(saw.x / 3) * 3 + px,
                Math.round(saw.y / 3) * 3 + py, 3, 3);
            }
          }
          continue;
        }
        ctx.save();
        ctx.translate(saw.round ? Math.round(saw.x / 3) * 3 : saw.x,
          saw.round ? Math.round(saw.y / 3) * 3 : saw.y);
        ctx.rotate(saw.spin);
        ctx.beginPath();
        if (saw.round) {
          ctx.rotate(-saw.spin);
          if (rt.level.referenceSmoothRoundSaws &&
              rt.level.referenceSmoothRoundSaws.includes(saw.id)) {
            var bitmap = rt.level.referenceRoundSawPixelSize === 32 ?
              roundSawBitmap(ctx.fillStyle) : null;
            if (bitmap) {
              // The measured small contour keeps its steps as the wheel shrinks.
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(bitmap, -saw.r, -saw.r, saw.r * 2, saw.r * 2);
            } else {
              ctx.arc(0, 0, saw.r, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
            continue;
          }
          for (var row = -saw.r; row < saw.r; row += 3) {
            var half = Math.round(Math.sqrt(Math.max(0,
              saw.r * saw.r - Math.pow(row + 1.5, 2))) / 3) * 3;
            ctx.fillRect(-half, row, half * 2, 3);
          }
          ctx.restore();
          continue;
        }
        var measuredOutline = rt.level.referenceSawOutlines &&
          rt.level.referenceSawOutlines[saw.id];
        if (measuredOutline) {
          var outlineStarted = false;
          for (var sector = 0; sector < measuredOutline.symmetry; sector++) {
            var sectorAngle = sector * Math.PI * 2 / measuredOutline.symmetry;
            var sectorCos = Math.cos(sectorAngle), sectorSin = Math.sin(sectorAngle);
            for (var outlinePoint of measuredOutline.sector) {
              var outlineX = saw.r * (outlinePoint[0] * sectorCos - outlinePoint[1] * sectorSin);
              var outlineY = saw.r * (outlinePoint[0] * sectorSin + outlinePoint[1] * sectorCos);
              if (outlineStarted) ctx.lineTo(outlineX, outlineY);
              else { ctx.moveTo(outlineX, outlineY); outlineStarted = true; }
            }
          }
        } else {
          var teeth = rt.level.referenceSawTeeth || 24;
          for (var point = 0; point < teeth * 2; point++) {
            var angle = point * Math.PI / teeth;
            var radius = saw.r * (point % 2 ? (rt.level.referenceSawTeeth ? 0.96 : 0.91) : 1);
            var sawX = Math.cos(angle) * radius, sawY = Math.sin(angle) * radius;
            if (!point) ctx.moveTo(sawX, sawY); else ctx.lineTo(sawX, sawY);
          }
        }
        ctx.closePath();
        var hubSize = rt.level.referenceSawHubScale === undefined ? saw.hubSize :
          saw.r * rt.level.referenceSawHubScale;
        if (rt.level.referenceSawHubCutout) {
          // A rotating opening reveals the already drawn door, whose fixed
          // frame clips the gray interior. It is not a painted rotating hub.
          var hubOutline = rt.level.referenceSawHubOutline;
          if (hubOutline) {
            var hubCos = Math.cos(hubOutline.rotation || 0);
            var hubSin = Math.sin(hubOutline.rotation || 0);
            for (var hubIndex = 0; hubIndex < hubOutline.points.length; hubIndex++) {
              var hubPoint = hubOutline.points[hubIndex];
              var hubX = hubSize * (hubPoint[0] * hubCos - hubPoint[1] * hubSin);
              var hubY = hubSize * (hubPoint[0] * hubSin + hubPoint[1] * hubCos);
              if (hubIndex) ctx.lineTo(hubX, hubY); else ctx.moveTo(hubX, hubY);
            }
            ctx.closePath();
          } else {
            ctx.rect(-hubSize / 2, -hubSize / 2, hubSize, hubSize);
          }
          ctx.fill('evenodd');
          ctx.restore();
          continue;
        }
        ctx.fill();
        ctx.fillStyle = ART.colors.gold;
        ctx.fillRect(-hubSize / 2, -hubSize / 2, hubSize, hubSize);
        ctx.restore();
      }
      ctx.fillStyle = referenceColors.solid;
      var referenceSolids=rt.solidPlatforms();
      var occludingBanks=rt.level.id==='1-6-3'?stackBanks(referenceSolids):null;
      for (var solid of referenceSolids) {
        if(rt.level.secondFinaleEnding&&solid.id==='landscape-floor') continue;
        if (solid.concealed) continue;
        if (solid.kind === 'invisible' || solid.kind === 'dot' || solid.kind === 'door' || solid.kind === 'falling-body') continue;
        if(occludingBanks && /^stack-(base|[1-5])$/.test(solid.id)){
          drawStackPlatform(ctx,solid,occludingBanks,ART.platform);
          continue;
        }
        var companionPixels = rt.level.referenceCompanionPixels &&
          (rt.level.referenceCompanionPixels[solid.id] || rt.level.referenceCompanionPixels.default);
        if (solid.kind === 'companion' && companionPixels) {
          ART.pixels(ctx, companionPixels, solid.x, solid.y, 'stone', originalColors);
          ctx.fillStyle = referenceColors.solid;
          continue;
        }
        if (solid.kind === 'companion') {
          var ghost = solid.companion && solid.companion.ghostAbove !== undefined &&
            solid.y < solid.companion.ghostAbove;
          if (ghost) {
            ctx.strokeStyle = referenceColors.background; ctx.lineWidth = 3;
            ctx.strokeRect(solid.x + 1.5, solid.y + 1.5, solid.w - 3, solid.h - 3);
          } else {
            ctx.fillRect(solid.x + 3, solid.y, solid.w - 6, solid.h - 3);
            ctx.fillRect(solid.x + 6, solid.y + solid.h - 3, solid.w - 12, 3);
          }
          ctx.fillStyle = referenceColors.background;
          var eyeW = Math.max(4, Math.round(solid.w * 0.15 / 3) * 3);
          var eyeH = Math.max(2, Math.round(solid.h * 0.06 / 3) * 3);
          ctx.fillRect(solid.x + solid.w * 0.25, solid.y + solid.h * 0.36, eyeW, eyeH);
          ctx.fillRect(solid.x + solid.w * 0.6, solid.y + solid.h * 0.36, eyeW, eyeH);
          ctx.fillStyle = referenceColors.solid;
          continue;
        }
        var platformPixels = rt.level.referencePlatformPixels && rt.level.referencePlatformPixels[solid.id];
        if (platformPixels) {
          if (!Array.isArray(platformPixels))
            platformPixels = solid.x >= platformPixels.shiftAtX ?
              platformPixels.shifted : platformPixels.initial;
          ART.pixels(ctx, platformPixels, solid.x, solid.y, 'stone', originalColors);
          continue;
        }
        if (solid.kind === 'hatch') {
          for (var tile = 0; tile < solid.w; tile += 36)
            for (var dash = 0; dash < 3; dash++)
              ctx.fillRect(solid.x + tile + 3 + dash * 11, solid.y, 8, 4);
          continue;
        }
        if (solid.kind === 'ladder') {
          for (var segment = 0; segment < 3; segment++)
            ctx.fillRect(solid.x + segment * 12 + 2, solid.y, 9, solid.h);
          continue;
        }
        var visibleHeight = rt.level.referencePlatformHeights &&
          rt.level.referencePlatformHeights[solid.id];
        var continuousCeiling = rt.level.openScenery && rt.level.openScenery.ceilings &&
          rt.level.openScenery.ceilings[solid.id];
        if (continuousCeiling) {
          ART.ceiling(ctx, solid.x, solid.y, solid.w, solid.h);
          continue;
        }
        if (rt.level.referenceSolidPixelGrid) {
          var solidHeight = visibleHeight === undefined ? solid.h : visibleHeight;
          ART.platform(ctx, Math.floor(solid.x), Math.floor(solid.y),
            Math.ceil(solid.x + solid.w) - Math.floor(solid.x),
            Math.ceil(solid.y + solidHeight) - Math.floor(solid.y), /ceiling|roof/.test(solid.id));
          continue;
        }
        ART.platform(ctx, solid.x, solid.y, solid.w,
          visibleHeight === undefined ? solid.h : visibleHeight, /ceiling|roof/.test(solid.id));
      }
      ART.decorations(ctx, rt, t);
      if (rt.playerOrbit && rt.playerOrbit.active && !rt.playerOrbit.hideMarker) {
        var orbitMarker = rt.playerOrbit;
        ctx.save();
        ctx.strokeStyle = referenceColors.solid;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(orbitMarker.x, orbitMarker.y, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillRect(orbitMarker.x - 3, orbitMarker.y - 3, 6, 6);
        ctx.restore();
      }
      for (var rotor of rt.rotors) {
        if (!rotor.alive) continue;
        // Use the source's three-pixel grid for the diagonal outline.
        ART.fillStone(ctx);
        var vertices = rotor.vertices;
        for (var row = 0; row < H; row += 3) {
          var intersections = [], scanY = row + 1.5;
          for (var edge = 0; edge < vertices.length; edge++) {
            var a = vertices[edge], b = vertices[(edge + 1) % vertices.length];
            if ((a.y <= scanY && b.y > scanY) || (b.y <= scanY && a.y > scanY))
              intersections.push(a.x + (b.x - a.x) * (scanY - a.y) / (b.y - a.y));
          }
          if (intersections.length < 2) continue;
          var left = Math.round(Math.min.apply(null, intersections) / 3) * 3;
          var right = Math.round(Math.max.apply(null, intersections) / 3) * 3;
          ctx.fillRect(left, row, right - left, 3);
        }
      }
      ctx.fillStyle = referenceColors.solid;
      for (var decoration of rt.level.referenceDecorations || []) {
        var condition = decoration.visibleWhen;
        if (condition) {
          if (condition.inputStarted !== undefined && condition.inputStarted !== rt.motionStarted) continue;
          if (condition.entity) {
            var entity = rt.findById(condition.entity), value = entity && entity[condition.axis || 'x'];
            if (!entity || condition.min !== undefined && value < condition.min ||
                condition.max !== undefined && value > condition.max) continue;
          }
        }
        ctx.fillStyle = decoration.color || referenceColors.solid;
        ctx.fillRect(decoration.x, decoration.y, decoration.w, decoration.h);
      }
      ctx.fillStyle = referenceColors.solid;
      for (var body of rt.fallingBodies) {
        if (!body.alive) continue;
        var pixels = body.state === 'settled' ? body.restPixels : body.pixels;
        ART.pixels(ctx, pixels || [[3, 0, body.w - 6, body.h]],
          Math.round(body.x / 3) * 3, Math.round(body.y / 3) * 3, 'stone', originalColors);
      }
      for (var launchPad of rt.launchPads) {
        if (launchPad.pixels) {
          ART.pixels(ctx, launchPad.pixels, launchPad.x, launchPad.y - 6, 'gold', originalColors);
          continue;
        }
        ctx.fillStyle = ART.colors.gold;
        ctx.fillRect(launchPad.x, launchPad.y - 6, launchPad.w, 3);
        ctx.fillRect(launchPad.x + launchPad.w / 2 - 3, launchPad.y - 3, 6, 3);
      }
      ctx.fillStyle = ART.colors.danger;
      for (var shot of rt.projectiles) {
        ctx.save();
        ctx.translate(Math.round((shot.x + 18) / 3) * 3, Math.round((shot.y + 12) / 3) * 3);
        if (shot.homing) ctx.rotate(Math.atan2(shot.vy, shot.vx));
        else if (shot.vx < 0) ctx.scale(-1, 1);
        for (var pixel of rt.level.referenceProjectilePixels ||
            [[-18,-12,27,3],[-18,-9,30,3],[-18,-6,33,12],[-18,6,30,3],[-18,9,27,3]])
          ctx.fillRect(pixel[0], pixel[1], pixel[2], pixel[3]);
        ctx.restore();
      }
      for (var shard of rt.shards) ctx.fillRect(Math.round(shard.x / 3) * 3,
        Math.round(shard.y / 3) * 3, shard.w, shard.h);
      for (var crusher of rt.crushers) {
        if (!crusher.alive) continue;
        if ((rt.level.referenceFlatCrushers || []).indexOf(crusher.id) !== -1) {
          ART.platform(ctx, crusher.x, crusher.y, crusher.w, crusher.h, true);
          continue;
        }
        var crusherPixels = rt.level.referenceCrusherPixels && rt.level.referenceCrusherPixels[crusher.id];
        if (crusherPixels) {
          ART.pixels(ctx, crusherPixels, crusher.x, crusher.y, 'danger', originalColors);
          continue;
        }
        if (crusher.spiked) {
          ctx.fillRect(crusher.x + 6, crusher.y + 6, crusher.w - 12, crusher.h - 12);
          for (var bx = 6; bx < crusher.w - 6; bx += 12) {
            ctx.fillRect(crusher.x + bx, crusher.y, 6, crusher.h);
          }
          for (var by = 6; by < crusher.h - 6; by += 12) {
            ctx.fillRect(crusher.x, crusher.y + by, crusher.w, 6);
          }
          continue;
        }
        ctx.fillRect(crusher.x, crusher.y, crusher.w, crusher.h - 8);
        for (var tooth = 0; tooth < crusher.w; tooth += 12) {
          ctx.fillRect(crusher.x + tooth + 2, crusher.y + crusher.h - 8, 8, 4);
          ctx.fillRect(crusher.x + tooth + 4, crusher.y + crusher.h - 4, 4, 4);
        }
      }
      for (var doorPlatform of rt.platforms) {
        if (doorPlatform.kind !== 'door' || !doorPlatform.alive ||
            (!doorPlatform.solid && !doorPlatform.falling)) continue;
        ctx.save();
        ctx.beginPath();
        ctx.rect(doorPlatform.x, doorPlatform.y, doorPlatform.w,
          Math.max(0, Math.min(doorPlatform.h, (rt.level.referenceDoorFloor || H) - doorPlatform.y)));
        ctx.clip();
        ART.door(ctx, doorPlatform, t, false);
        ctx.restore();
      }
      var springOffset = rt.level.referenceSpringTopOffset === undefined ? -6 :
        rt.level.referenceSpringTopOffset;
      for (var spring of rt.pads) {
        if (!spring.spring || !spring.alive) continue;
        drawClockworkSpring(ctx,spring,springOffset,rt,referenceSolids);
      }
      for (var dotPlatform of rt.platforms) {
        if (dotPlatform.kind !== 'dot' || !dotPlatform.alive || !dotPlatform.solid) continue;
        drawClockSeed(ctx, dotPlatform.x + dotPlatform.w / 2, dotPlatform.y + 10, 6, t);
      }
      // 原作第八门的传送标记是同色的嵌套方框。
      if (rt.level.mainlineEnding) {
        var openingLeft=rt.findById('closing-left');
        var openingRight=rt.findById('closing-right');
        ctx.fillStyle=referenceColors.solid;
        ctx.fillRect(openingLeft.x,openingLeft.y,openingLeft.w,rt.height);
        ctx.fillRect(openingRight.x,openingRight.y,openingRight.w,rt.height);
        ctx.save();ctx.beginPath();
        ctx.rect(0,0,W,rt.height);
        ctx.rect(openingLeft.x,openingLeft.y,openingLeft.w,rt.height);
        ctx.rect(openingRight.x,openingRight.y,openingRight.w,rt.height);
        ctx.clip('evenodd');
        for(var landId of ['land-left','land-right']) {
          var land=rt.findById(landId);
          endingGround(ctx,land.x,land.y,land.w);
        }
        var grassLift=rt.findById('grass-lift');
        ctx.fillStyle=referenceColors.background;
        ctx.fillRect(grassLift.x,306,grassLift.w,Math.max(0,grassLift.y-306));
        ctx.fillStyle=referenceColors.solid;
        ctx.fillRect(grassLift.x,grassLift.y+36,grassLift.w,
          Math.max(0,rt.height-grassLift.y-36));
        endingGround(ctx,grassLift.x,grassLift.y,grassLift.w);
        ctx.restore();
      }
      for (var portal of rt.portals) {
        if (portal.hidden) continue;
        ctx.lineWidth = 2;
        var portalPulse = 0.86 + 0.14 * Math.sin(portal.spin * 4);
        for (var ring = 0; ring < 3; ring++) {
          var side = (portal.r * 1.7 - ring * 8) * portalPulse;
          ctx.strokeStyle = ART.colors.gold;
          ctx.strokeRect(portal.x - side / 2, portal.y - side / 2, side, side);
        }
      }
      for (var sensor of rt.sensors) {
        if (sensor.kind === 'face-block' && !sensor.hidden) {
          ctx.fillStyle=referenceColors.solid;
          ctx.fillRect(sensor.x,sensor.y,sensor.w,sensor.h);
          ctx.fillStyle=referenceColors.background;
          ctx.fillRect(sensor.x+8,sensor.y+10,5,5);
          ctx.fillRect(sensor.x+23,sensor.y+10,5,5);
          ctx.fillRect(sensor.x+8,sensor.y+27,20,3);
          ctx.fillStyle=referenceColors.solid;
          continue;
        }
        var sensorPixels = rt.level.referenceSensorPixels && rt.level.referenceSensorPixels[sensor.id];
        if (sensorPixels && !sensor.hidden) {
          for (var pixel of sensorPixels[sensor.fired ? 'pressed' : 'raised'])
            ctx.fillRect(sensor.x + pixel[0], sensor.y + pixel[1], pixel[2], pixel[3]);
          continue;
        }
        if (sensor.kind === 'button' && !sensor.hidden) {
          ctx.fillRect(sensor.x + 3, sensor.y + (sensor.fired ? 3 : 0), sensor.w - 6,
            sensor.fired ? 3 : sensor.h);
        }
        if (sensor.kind === 'round' && !sensor.hidden) {
          if (sensor.fired) {
            ctx.fillRect(sensor.x + 3, sensor.y + sensor.h - 3, sensor.w - 6, 3);
            continue;
          }
          ctx.save();
          ctx.beginPath(); ctx.rect(sensor.x, sensor.y, sensor.w, sensor.h); ctx.clip();
          ctx.beginPath();
          ctx.arc(sensor.x + (sensor.w < sensor.h ? 0 : sensor.w / 2),
            sensor.y + (sensor.w < sensor.h ? sensor.h / 2 : 0), 12, 0, Math.PI * 2);
          ctx.fill(); ctx.restore();
        }
        if (sensor.kind === 'flightbutton' && !sensor.hidden) {
          ctx.fillStyle = referenceColors.solid;
          var buttonX = Math.round(sensor.x + sensor.r), buttonY = Math.round(sensor.y + sensor.r);
          ctx.fillRect(buttonX - 2, buttonY - 11, 4, 22);
          ctx.fillRect(buttonX - 11, buttonY - 9, 22, 18);
          ctx.fillRect(buttonX - 14, buttonY - 6, 28, 12);
        }
        if (sensor.kind !== 'shape' || sensor.hidden) continue;
        ctx.fillStyle = referenceColors.solid;
        ctx.beginPath();
        if (sensor.face === 'left' || sensor.face === 'right') {
          ctx.fillRect(sensor.x, sensor.y, sensor.w, sensor.h);
        } else {
          var buttonBase = sensor.face === 'up' ? sensor.y + sensor.h : sensor.y;
          var buttonTip = sensor.face === 'up' ? sensor.y : sensor.y + sensor.h;
          ctx.moveTo(sensor.x, buttonBase);
          ctx.lineTo(sensor.x + 3, buttonTip);
          ctx.lineTo(sensor.x + sensor.w - 3, buttonTip);
          ctx.lineTo(sensor.x + sensor.w, buttonBase);
          ctx.closePath(); ctx.fill();
        }
      }
      if (!rt.level.referenceDoorsBehindSaws)
        drawReferenceDoors(ctx, rt, referenceColors);
      var angryPortal = rt.level.angryEyesAfter && rt.findById(rt.level.angryEyesAfter);
      if (angryPortal && angryPortal.uses) {
        ctx.fillStyle = '#be171d';
        for (var eyeX of [348,552]) {
          ctx.beginPath(); ctx.moveTo(eyeX,106); ctx.lineTo(eyeX + 66,131);
          ctx.lineTo(eyeX + 50,147); ctx.lineTo(eyeX + 9,137); ctx.closePath(); ctx.fill();
        }
      }
      for (var player of rt.players || [rt.player]) {
      if (rt.level.hideWinningActor && player.hiddenAfterWin) continue;
      if (rt.status !== 'dead' && !rt.portalTransit) {
        ctx.save();
        for (var occluderId of rt.level.referencePlayerOccluders || []) {
          var occluder = rt.platforms.find(function (p) { return p.id === occluderId; });
          if (!occluder || !occluder.alive || !occluder.solid) continue;
          var occlusionPixels = rt.level.referencePlatformPixels &&
            rt.level.referencePlatformPixels[occluderId];
          var occlusionHeight = rt.level.referencePlatformHeights &&
            rt.level.referencePlatformHeights[occluderId];
          if (occlusionPixels && Array.isArray(occlusionPixels)) {
            for (var occlusionBand of occlusionPixels) {
              if (occlusionBand[4] && occlusionBand[4] !== originalColors.solid) continue;
              ctx.beginPath(); ctx.rect(-W, -H, rt.width + W * 2, rt.height + H * 2);
              ctx.rect(occluder.x + occlusionBand[0], occluder.y + occlusionBand[1],
                occlusionBand[2], occlusionBand[3]); ctx.clip('evenodd');
            }
          } else {
            ctx.beginPath(); ctx.rect(-W, -H, rt.width + W * 2, rt.height + H * 2);
            ctx.rect(occluder.x, occluder.y, occluder.w,
              occlusionHeight === undefined ? occluder.h : occlusionHeight);
            ctx.clip('evenodd');
          }
        }
        ctx.fillStyle = '#000000';
        if (rt.jetpack && rt.currentInput.jump) {
          if (rt.level.referenceJetpackExhaust) {
            // Native source PNGs show small black particles behind the pack,
            // below its nozzle. The finale has no yellow forward plume.
            ctx.fillStyle = '#000000';
            for (var smoke = 0; smoke < 3; smoke++) {
              var age = (rt.time * 5 + smoke / 3) % 1;
              var size = smoke === 1 ? 3 : 2;
              ctx.fillRect(Math.round(player.x + player.w / 2 -
                  player.face * (6 + age * 12) - size / 2),
                Math.round(player.y + 18 + age * 30), size, size);
            }
          } else {
            for (var smoke = 0; smoke < 5; smoke++) {
              var age = (rt.time * 8 + smoke / 5) % 1;
              ctx.fillStyle = smoke < 2 ? '#ffd34e' : referenceColors.solid;
              ctx.fillRect(player.x - player.face * age * 18,
                player.y + player.h + age * 20,
                smoke < 2 ? 3 : 2, smoke < 2 ? 3 : 2);
            }
          }
          ctx.fillStyle = '#000000';
        }
        drawFixedPlayer(ctx, player, rt.gravityAxis, rt.gravityDir, rt.jetpack, rt);
        ctx.restore();
      }
      }
      drawMechanismFX(ctx,rt,false);
      // Local time rail: each independent strip and trajectory has its own
      // number, color and clock readout. Physics is the source of truth.
      if (rt.timeRail) {
        var timeConfigs=rt.level.timeRails||[rt.level.timeRail];
        timeConfigs.forEach(function(tc,idx){
          ctx.save();
          var ts=rt.timeRails[idx],railSurface=rt.findById(tc.surface);
          var col=idx===0?'#78a9ad':'#bd9868';
          ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2;
          if(railSurface){
            var ry=railSurface.y-6,rx=tc.range[0],rw=tc.range[1]-rx;
            ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx+rw,ry);ctx.stroke();
            for(var tick=0;tick<=4;tick++)ctx.fillRect(rx+rw*tick/4-1,ry-6,2,7);
            ctx.fillStyle='#17202f';ctx.fillRect(rx,ry-29,rw,18);
            ctx.font='600 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
            ctx.fillStyle='#e6efea';ctx.fillText((idx+1)+'  ← 倒退  前进 →',rx+rw/2,ry-20);
          }
          Object.keys(tc.tracks).forEach(function(id){
            var e=rt.findById(id),track=tc.tracks[id];if(!e)return;
            var x0=track.x?track.x[0]:e.x,y0=track.y?track.y[0]:e.y;
            var x1=track.x?track.x[1]:e.x,y1=track.y?track.y[1]:e.y;
            ctx.strokeStyle=col;ctx.globalAlpha=.75;ctx.setLineDash([5,5]);
            ctx.beginPath();ctx.moveTo(x0+e.w/2,y0);ctx.lineTo(x1+e.w/2,y1);ctx.stroke();
            ctx.strokeRect(x0+1,y0+1,Math.max(1,e.w-2),Math.max(1,e.h-2));
            ctx.strokeRect(x1+1,y1+1,Math.max(1,e.w-2),Math.max(1,e.h-2));
            ctx.setLineDash([]);ctx.globalAlpha=1;
            ctx.fillStyle='#17202f';ctx.fillRect(e.x+e.w/2-8,Math.max(0,e.y-17),16,15);
            ctx.font='600 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
            ctx.fillStyle=col;ctx.fillText(String(idx+1),e.x+e.w/2,Math.max(7,e.y-9));
          });
          var hudX=20+idx*166;
          ctx.fillStyle='#17202f';ctx.fillRect(hudX,20,156,36);
          ctx.font='600 12px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
          ctx.fillStyle='#d4f0ed';ctx.fillText('时间 '+(idx+1)+'  '+Math.round(ts.value*100)+'%',hudX+8,30);
          ctx.fillStyle='#35484d';ctx.fillRect(hudX+8,43,140,5);
          ctx.fillStyle=col;ctx.fillRect(hudX+8,43,140*ts.value,5);
          ctx.restore();
        });
      }
      // Phase state is collision-backed. Inactive matter remains a readable
      // dashed outline; the letter glyph is redundant with color.
      if (rt.phaseState) {
        ctx.save();
        var ps=rt.phaseState;
        ctx.lineWidth=2;ctx.font='600 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
        rt.platforms.concat(rt.spikes).forEach(function(e){
          if(!e.phaseGroup)return;
          var active=e.phaseGroup===ps.current;
          ctx.strokeStyle=e.phaseGroup==='A'?'#c58b51':'#80b8b1';
          ctx.globalAlpha=active?0.95:0.65;
          ctx.setLineDash(active?[]:[7,5]);
          ctx.strokeRect(e.x+1,e.y+1,Math.max(1,e.w-2),Math.max(1,e.h-2));
          ctx.setLineDash([]);
          ctx.fillStyle='#17202f';
          var px=e.x+e.w/2,py=Math.max(12,e.y+11);
          ctx.fillRect(px-9,py-8,18,16);
          ctx.fillStyle=e.phaseGroup==='A'?'#ffd3a0':'#c1eeea';
          ctx.fillText(e.phaseGroup,px,py);
        });
        ctx.globalAlpha=1;ctx.setLineDash([]);
        ctx.fillStyle='#17202f';ctx.fillRect(20,20,112,30);
        ctx.fillStyle=ps.current==='A'?'#ffd3a0':'#c1eeea';
        ctx.fillText(ps.pending?ps.current+' → '+ps.pending+' …':'相位 '+ps.current,76,35);
        ctx.restore();
      }
      // Directional seam cues: matching notches show connected edges without
      // introducing a portal collider or covering the player's route.
      if (rt.level.hellBatch === 'fourteenth-door-prototype' && rt.wrap) {
        ctx.save();
        var seamA='#5d887d', seamB='#b78953';
        function seamVertical(x,y,color) {
          ctx.fillStyle=color;
          for(var j=0;j<4;j++)ctx.fillRect(x,y-30+j*13,5,8);
        }
        if(rt.wrap.x) {
          seamVertical(rt.width-7,330,seamA);
          seamVertical(2,330,seamA);
          if(Number.isFinite(rt.wrap.leftOffsetY)) {
            var seamY=rt.wrap.leftRangeY?(rt.wrap.leftRangeY[0]+rt.wrap.leftRangeY[1])/2:330;
            seamVertical(10,seamY,seamB);
            seamVertical(rt.width-15,seamY+rt.wrap.leftOffsetY,seamB);
          }
          if(rt.wrap.contextual) {
            var inner=rt.findById('inner');
            if(inner) {
              ctx.fillStyle=rt.wrap.contextChanged?seamB:'#8f9a99';
              for(var ix=inner.x+12;ix<inner.x+inner.w-10;ix+=18)ctx.fillRect(ix,inner.y+4,9,4);
            }
          }
        }
        if(rt.wrap.bottomRange) {
          var seamStart=rt.wrap.bottomRange[0],seamEnd=rt.wrap.bottomRange[1];
          ctx.fillStyle='#778ab0';
          for(var sx=seamStart;sx<seamEnd;sx+=18){
            var sw=Math.min(11,seamEnd-sx);
            ctx.fillRect(sx,rt.height-7,sw,5);
            ctx.fillRect(sx,2,sw,5);
          }
        }
        ctx.restore();
      }
      // V4.3: actual wait and spring state feedback (no extra collision geometry).
      if(rt.status==='playing'&&rt.level.hellOriginal){
        ctx.save();
        if(rt.level.id==='1-2-1'&&rt.events[1].fired&&rt.player.x<510){ctx.fillStyle='#ba9764';for(var mx=432;mx<=480;mx+=12)ctx.fillRect(mx,354,7,3);}
        if(rt.level.id==='1-3-3')for(var j=0;j<2;j++){var rr=rt.findById(j===0?'first-roof':'second-roof'),done=rt.events[j===0?4:2].fired;ctx.fillStyle=done?'#b9d8a7':rt.events[j].fired?'#d68b71':'#b89560';ctx.fillRect(rr.x+6,rr.y+5,8,8);ctx.fillRect(rr.x+rr.w-14,rr.y+5,8,8);}
        if(rt.level.hellBatch==='thirteenth-door'){
          ctx.save();ctx.font='600 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
          function sign(x,y,w,label){ctx.fillStyle='#17202f';ctx.fillRect(x,y,w,28);ctx.strokeStyle='#b89560';ctx.strokeRect(x+.5,y+.5,w-1,27);ctx.fillStyle='#f4ddb4';ctx.fillText(label,x+w/2,y+14);}
          var stage=rt.level.stage;
          if(stage===1||stage===5){var fake=rt.findById('fake-save');sign(fake.x-7,298,fake.w+14,'存档');}
          if(stage===2)sign(270,305,160,rt.events[0].fired?'提示失效':'↑ 在此跳跃');
          if(stage===3&&rt.events[0].fired)sign(300,265,140,rt.events[1].fired?'结算撤销':'通关成功');
          if(stage===4&&rt.events[0].fired)sign(385,270,140,rt.events[1].fired?'指令撤销':'继续向右 →');
          if(stage===5&&rt.events[0].fired){
            var panel=rt.findById('panel');if(panel.alive)sign(panel.x,panel.y+1,panel.w,rt.events[3].fired?'系统已恢复':'结算板');
            else sign(440,260,170,'结算完成 · 勿跳');
          }
          ctx.restore();
        }
        if(rt.level.hellBatch==='twelfth-door'){
          ctx.save();ctx.font='600 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
          for(var cell of rt.pickups){
            if(cell.used||cell.hidden)continue;
            var charge=cell.actions.find(function(a){return a.type==='jumpCharge';});
            if(!charge)continue;
            ctx.fillStyle='#17202f';ctx.fillRect(cell.x+cell.w/2-16,cell.y-19,32,16);
            ctx.fillStyle='#f2cb7f';ctx.fillText('+'+(cell.trap?1:charge.delta),cell.x+cell.w/2,cell.y-11);
          }
          ctx.textAlign='left';ctx.fillStyle='#e7ce9d';
          if(rt.level.stage===3||rt.level.stage===4)ctx.fillText('落地不充能',180,63);
          if(rt.level.stage===5)ctx.fillText(rt.door.locked?'保留跳跃，去取补给':'回程 · 两处伏击',180,63);
          ctx.restore();
        }
        if(rt.level.hellBatch==='eleventh-door'){
          ctx.font='600 14px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
          ctx.fillStyle='#17202f';ctx.fillRect(26,46,210,38);ctx.strokeStyle='#b89560';ctx.strokeRect(26.5,46.5,209,37);
          ctx.fillStyle='#f4ddb4';ctx.fillText((rt.level.hellWallJump.alternate?'交替借墙 · ':'贴墙再次起跳 · ')+rt.wallState.count,37,65);
          var wc=rt.wallContact();
          for(var id of rt.level.hellWallJump.ids){
            var wall=rt.findById(id);if(!wall||!wall.alive||!wall.solid)continue;
            ctx.fillStyle=wc&&wc.id===id&&!rt.player.onGround?'#b9d8a7':'#b89560';
            for(var y=wall.y+12;y<wall.y+wall.h-8;y+=18){ctx.fillRect(wall.x+2,y,3,9);ctx.fillRect(wall.x+wall.w-5,y,3,9);}
          }
          if(rt.level.stage===3){ctx.fillStyle='#b9d8a7';ctx.fillRect(415,335,15,4);ctx.textAlign='right';ctx.fillText('在此反弹 ←',410,326);}
          if(wc&&!rt.player.onGround){ctx.fillStyle='#f4ddb4';ctx.textAlign='center';ctx.fillText(rt.level.hellWallJump.alternate&&rt.wallState.chainWall===wc.id?'换另一面墙':wc.away<0?'← 跳':'跳 →',rt.player.x+rt.player.w/2+wc.away*26,rt.player.y-12);}
        }
        if(rt.level.hellBatch==='tenth-door'){
          ctx.font='600 14px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
          ctx.fillStyle='#17202f';ctx.fillRect(26,46,270,38);ctx.strokeStyle='#b89560';ctx.strokeRect(26.5,46.5,269,37);
          ctx.fillStyle='#f4ddb4';ctx.fillText(rt.level.echoDelay?'影子延迟 '+Math.round(rt.level.echoDelay*1000)+'ms':rt.players[1].inputDirection<0?'镜像：方向相反':rt.level.stage===3?'影子速度 75%':'双角色同步',37,65);
          for(var goal of rt.level.actorGoals){
            var p=rt.players[goal.actor],surface=rt.findById(goal.groundId);
            var ready=p.onGround&&p.groundId===goal.groundId&&p.x+p.w/2>=goal.minX&&p.x+p.w/2<=goal.maxX;
            ctx.fillStyle=ready?'#b9d8a7':goal.actor?'#9eaed8':'#e4ba76';
            ctx.fillRect(goal.minX,surface.y-4,goal.maxX-goal.minX,4);
          }
          for(var i=0;i<rt.players.length;i++){
            var body=rt.players[i];ctx.fillStyle=i?'#bec9f2':'#f4ddb4';ctx.textAlign='center';
            ctx.fillText(i?'影':'我',body.x+body.w/2,body.y-10);
          }
          if(rt.level.echoDelay&&!rt.findById('echo-plate').fired){
            ctx.fillStyle='#b9d8a7';ctx.textAlign='center';ctx.fillText('等影子踩板',480,310);
          }
        }
        if(rt.level.hellBatch==='ninth-door'){
          ctx.font='600 14px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
          ctx.fillStyle='#17202f';ctx.fillRect(26,46,212,42);ctx.strokeStyle='#b89560';ctx.strokeRect(26.5,46.5,211,41);
          ctx.fillStyle='#f4ddb4';ctx.fillText('体型 '+Math.round(rt.player.w)+' × '+Math.round(rt.player.h),37,61);
          ctx.fillStyle='#39414c';ctx.fillRect(37,76,190,5);
          var tween=rt.shapeTween;ctx.fillStyle=tween?'#d68b71':'#b9d8a7';ctx.fillRect(37,76,190*(tween?Math.min(1,tween.elapsed/Math.max(.001,tween.duration)):1),5);
          if((rt.level.id==='1-9-3'||rt.level.id==='1-9-5')&&!rt.events[0].fired){ctx.fillStyle='#b9d8a7';ctx.fillRect(104,354,42,4);ctx.fillText('← 变宽',93,333);}
          if(rt.level.id==='1-9-3'&&rt.events[1].fired){ctx.fillStyle='#f4ddb4';ctx.fillText('↓ 下层出口',620,405);}
          if(rt.level.id==='1-9-4')for(var zone of [{x:245,w:50,done:rt.events[0].fired,word:'Ⅰ'},{x:330,w:90,done:rt.events[1].fired,word:'Ⅱ'}]){
            ctx.fillStyle=zone.done?'#b9d8a7':'#b89560';ctx.fillRect(zone.x,354,zone.w,4);ctx.textAlign='center';ctx.fillText(zone.word+' 跳',zone.x+zone.w/2,335);
          }
        }
        if(rt.level.hellBatch==='eighth-door'){
          // Local brass portal indicators reflect live visits, not a prerecorded sequence.
          ctx.font='600 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
          for(var pp of rt.portals){if(pp.hidden||!pp.enabled)continue;ctx.fillStyle='#192332';ctx.fillRect(pp.x-19,pp.y-pp.r-21,38,17);ctx.strokeStyle='#b89560';ctx.strokeRect(pp.x-18.5,pp.y-pp.r-20.5,37,16);ctx.fillStyle='#f0d6a5';ctx.fillText(pp.uses?'已用 '+pp.uses:'旋涡',pp.x,pp.y-pp.r-12);}
          if(rt.level.id==='1-8-3'&&rt.findById('repeat').uses===1&&!rt.portalTransit){ctx.fillStyle='#f4ddb4';ctx.fillText('← 返回旋涡',475,303);}
          if(rt.level.id==='1-8-4'&&rt.events[0].fired&&rt.findById('catch').enabled&&!rt.events[1].fired){ctx.fillStyle='#b9d8a7';ctx.fillText('回程通道',375,265);}
          if(rt.level.id==='1-8-5'){ctx.fillStyle='#17202f';ctx.fillRect(26,46,126,34);ctx.strokeStyle='#b89560';ctx.strokeRect(26.5,46.5,125,33);ctx.fillStyle='#f4ddb4';ctx.textAlign='left';ctx.fillText('传送 '+rt.portals.filter(p=>p.uses>0).length+'/3',37,63);}
        }
        if(rt.level.hellBatch==='seventh-door'){
          for(var sp of rt.pads){if(!sp.alive)continue;ctx.fillStyle=sp.bounceCount?'#cbe3ab':'#efc77d';ctx.fillRect(sp.x+8,sp.y+3,6,4);ctx.fillRect(sp.x+sp.w-14,sp.y+3,6,4);}
          if(rt.level.id==='1-7-4'&&rt.player.x>550&&rt.door.locked){ctx.fillStyle='#f4ddb4';ctx.font='600 16px sans-serif';ctx.textAlign='center';ctx.fillText('钥匙还在空中',rt.door.x-85,rt.door.y-18);}
        }ctx.restore();
      }
      // V4.2 P1.2: actual input / landing / exit state, never fake collision geometry.
      if(rt.status==='playing'&&rt.level.id==='1-5-1'){
        ctx.save();ctx.fillStyle='#17202f';ctx.fillRect(26,46,198,34);
        ctx.strokeStyle=rt.invert?'#d49b7a':'#b89560';ctx.lineWidth=1.5;ctx.strokeRect(26.5,46.5,197,33);
        ctx.font='600 15px sans-serif';ctx.textBaseline='middle';ctx.textAlign='left';
        ctx.fillStyle=rt.invert?'#ffcfb0':'#f4ddb4';ctx.fillText(rt.invert?'← 向右   向左 →':'← 向左   向右 →',37,63);ctx.restore();
      }
      if(rt.status==='playing'&&rt.level.id==='1-6-1'){
        ctx.save();ctx.font='600 14px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
        for(var pid of ['moving-a','moving-b']){
          var pp=rt.findById(pid);
          if(pp&&pp.motion&&!pp.motion.active){
            ctx.fillStyle='#b9d8a7';ctx.fillRect(pp.x+7,pp.y+7,6,6);ctx.fillRect(pp.x+pp.w-13,pp.y+7,6,6);
            ctx.fillStyle='#d6eac7';ctx.fillText('已停靠',pp.x+pp.w/2,pp.y+11);
          }
        }ctx.restore();
      }
      // V4.2 P1: persistent time rule status, and causal feedback derived from live states.
      if(rt.status==='playing' && rt.level.id==='1-3-4' && rt.level.freezeOnRight){
        var frozen=!!(rt.currentInput&&rt.currentInput.right);
        ctx.save();ctx.fillStyle='#17202f';ctx.fillRect(26,46,208,34);
        ctx.strokeStyle=frozen?'#83c7d3':'#b89560';ctx.lineWidth=1.5;ctx.strokeRect(26.5,46.5,207,33);
        ctx.font='600 15px sans-serif';ctx.textBaseline='middle';ctx.textAlign='left';
        ctx.fillStyle=frozen?'#b7e4e9':'#f4ddb4';ctx.fillText(frozen?'Ⅱ 冻结 · 松手恢复':'▶ 流动 · 右键冻结',37,63);ctx.restore();
      }
      if(rt.status==='playing' && rt.level.hellOriginal){
        var tradeCue=null,tradeX=0,tradeY=0;
        if(rt.level.id==='1-2-5'&&rt.events[0].fired){tradeCue='刺阵已关闭';tradeX=635;tradeY=290;}
        if(rt.level.id==='1-3-1'&&rt.events[0].fired&&!rt.events[1].fired){tradeCue='高度交换';tradeX=625;tradeY=215;}
        if(rt.level.id==='1-4-3'&&rt.findById('purchase').used&&!rt.findById('refund').used){tradeCue='← 取回钟种';tradeX=310;tradeY=205;}
        if(tradeCue){ctx.save();ctx.font='600 16px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';var tw=ctx.measureText(tradeCue).width+22;ctx.fillStyle='rgba(18,25,39,.92)';ctx.fillRect(tradeX-tw/2,tradeY-14,tw,28);ctx.strokeStyle='#c49b62';ctx.lineWidth=1;ctx.strokeRect(tradeX-tw/2,tradeY-14,tw,28);ctx.fillStyle='#ffe5b3';ctx.fillText(tradeCue,tradeX,tradeY);ctx.restore();}
      }
      // V4.2 rule readouts are derived from runtime state, not from a scripted timer.
      if(rt.level.hellOriginal && rt.jumpsRemaining !== null){
        ctx.save();ctx.fillStyle='#17202f';ctx.fillRect(26,46,142,34);
        ctx.strokeStyle='#b89560';ctx.lineWidth=1.5;ctx.strokeRect(26.5,46.5,141,33);
        ctx.font='600 16px sans-serif';ctx.textBaseline='middle';ctx.textAlign='left';
        ctx.fillStyle='#f4ddb4';ctx.fillText('剩余跳跃',37,63);
        ctx.fillStyle=rt.jumpsRemaining>0?'#f2cb7f':'#d78d75';ctx.font='bold 20px sans-serif';
        ctx.fillText(String(rt.jumpsRemaining),138,63);ctx.restore();
      }
      if(rt.status==='playing' && rt.level.hellOriginal){
        var routeCue=null,rcx=0,rcy=0;
        if(rt.level.id==='1-3-2'&&rt.events[0].fired&&!rt.events[1].fired){routeCue='下一跳，路会变';rcx=397;rcy=290;}
        if(rt.level.id==='1-6-2'&&!rt.events[0].fired){routeCue='跳跃 · 召回';rcx=315;rcy=288;}
        if(rt.level.id==='1-6-2'&&rt.events[1].fired&&!rt.events[2].fired){routeCue='运输中';rcx=rt.findById('runner').x+72;rcy=300;}
        if(rt.level.id==='1-6-4'&&rt.events[0].fired&&!rt.events[1].fired){routeCue='再跳一次';rcx=395;rcy=287;}
        if(routeCue){
          ctx.save();ctx.font='600 16px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
          var rcw=ctx.measureText(routeCue).width+22;
          ctx.fillStyle='rgba(18,25,39,0.92)';ctx.fillRect(rcx-rcw/2,rcy-14,rcw,28);
          ctx.strokeStyle='#c49b62';ctx.lineWidth=1;ctx.strokeRect(rcx-rcw/2,rcy-14,rcw,28);
          ctx.fillStyle='#ffe5b3';ctx.fillText(routeCue,rcx,rcy);ctx.restore();
        }
      }
      // Contextual controls, drawn only after the corresponding mechanism becomes relevant.
      if (rt.status === 'playing' && ['1-4-5','1-5-5','1-6-5'].indexOf(rt.level.id) >= 0) {
        var cue = null, cueX = 0, cueY = 0;
        if (rt.level.id === '1-4-5' && rt.events[1].fired && !rt.events[3].fired) {
          cue = '← 它怕你追'; cueX = 630; cueY = 220;
        } else if (rt.level.id === '1-5-5' && rt.events[0].fired && !rt.events[3].fired) {
          cue = '跳跃 ↓'; cueX = 430; cueY = 150;
        } else if (rt.level.id === '1-5-5' && rt.events[3].fired && !rt.events[4].fired) {
          cue = '跳跃 ↑'; cueX = 595; cueY = 301;
        } else if (rt.level.id === '1-6-5' && rt.events[1].fired && !rt.events[3].fired && rt.findById('first').x >= 458) {
          cue = '← 召回平台'; cueX = 530; cueY = 286;
        }
        if (cue) {
          ctx.save();
          ctx.font = '600 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          var cw = ctx.measureText(cue).width + 22;
          ctx.fillStyle = 'rgba(18,25,39,0.92)'; ctx.fillRect(cueX-cw/2,cueY-14,cw,28);
          ctx.strokeStyle = '#c49b62'; ctx.lineWidth = 1; ctx.strokeRect(cueX-cw/2,cueY-14,cw,28);
          ctx.fillStyle = '#ffe5b3'; ctx.fillText(cue,cueX,cueY); ctx.restore();
        }
      }
      // Room-local feedback: progress is derived from the actual neutral-input timer.
      if (rt.level.id === '1-5-3' && rt.status === 'playing' && rt.events[0].fired && !rt.events[1].fired) {
        var neutralEvent = rt.events[1];
        var progress = neutralEvent.idleSince === undefined ? 0 : Math.max(0, Math.min(1, (rt.time - neutralEvent.idleSince) / neutralEvent.when.idleFor));
        ctx.save();
        ctx.fillStyle = 'rgba(15,22,35,0.92)';
        ctx.fillRect(224, 259, 136, 49);
        ctx.strokeStyle = '#c49b62'; ctx.lineWidth = 1.5;
        ctx.strokeRect(224.5, 259.5, 135, 48);
        ctx.font = '600 17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffe5b3'; ctx.fillText('松开按键', 292, 276);
        ctx.fillStyle = '#4a5060'; ctx.fillRect(236, 291, 112, 8);
        ctx.fillStyle = '#e7bc73'; ctx.fillRect(236, 291, 112 * progress, 8);
        ctx.restore();
      }
      drawParticles(ctx, rt.particles);
      if (root.OODHD && !rt.level.mainlineEnding && !rt.level.secondFinaleEnding) {
        root.OODHD.deathFeedback(ctx,rt,{left:rt.level.horizontalScroll?Math.round(rt.cameraOffsetX/3)*3:0,
          top:rt.level.verticalScroll?-Math.round(rt.cameraOffsetY/3)*3:0,viewWidth:W,viewHeight:H});
      }
      ctx.restore();
      if (rt.level.mainlineEnding) return;
      var hud = !opts.mobileHUD && root.OODReferenceHUD &&
        root.OODReferenceHUD[rt.level.chapter === 2 ? 'purple' : 'warm'];
      for (var hudPixel of hud || []) {
        ctx.fillStyle = ART.hudColor(hudPixel[4]);
        ctx.fillRect(hudPixel[0], hudPixel[1], hudPixel[2], hudPixel[3]);
      }
      ctx.fillStyle = ART.colors.cream;
      if (rt.level.referenceProgress !== false) for (var dot = 0; dot < 5; dot++) {
        var dotX = Math.round(W / 2 - 54 + dot * 22.5);
        if (dot < rt.level.stage) ctx.fillRect(dotX, 9, 18, 18);
        else {
          ctx.fillRect(dotX, 9, 18, 2); ctx.fillRect(dotX, 25, 18, 2);
          ctx.fillRect(dotX, 11, 2, 14); ctx.fillRect(dotX + 16, 11, 2, 14);
        }
      }
      if (rt.status === 'dead' && rt.statusT >= 0.6) {
        ctx.font = 'bold 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe466';
        ctx.fillText(opts.mobileHUD ? '点击跳跃重试' : 'PRESS ANY KEY', W / 2, 106);
      }
      return;
    }

    drawBackground(ctx, rt, t);
    if (rt.level.scrollX) {
      var focusX = rt.player.x + rt.player.w / 2 - W * 0.46;
      ctx.translate(-Math.max(0, Math.min(rt.width - W, focusX)), 0);
    }

    for (var ramp of rt.ramps) {
      ctx.beginPath();
      ctx.moveTo(ramp.x, ramp.y0);
      ctx.lineTo(ramp.x + ramp.w, ramp.y1);
      ctx.lineTo(ramp.x + ramp.w, H);
      ctx.lineTo(ramp.x, H);
      ctx.closePath();
      ctx.fillStyle = floorPattern(ctx) || '#353a44';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ramp.x, ramp.y0);
      ctx.lineTo(ramp.x + ramp.w, ramp.y1);
      ctx.strokeStyle = 'rgba(160,169,184,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 场景投影
    var visiblePlatforms = rt.pits.length ? rt.solidPlatforms() : rt.platforms;
    for (var i = 0; i < visiblePlatforms.length; i++) drawPlatform(ctx, visiblePlatforms[i], t);
    for (var j = 0; j < rt.blocks.length; j++) drawBlock(ctx, rt.blocks[j], t);
    for (var k = 0; k < rt.crushers.length; k++) drawCrusher(ctx, rt.crushers[k]);
    for (var m = 0; m < rt.spikes.length; m++) drawSpike(ctx, rt.spikes[m]);
    for (var n = 0; n < rt.saws.length; n++) drawSaw(ctx, rt.saws[n]);
    var padSolids=rt.pads.some(function(p){return p.spring&&p.alive;})?rt.solidPlatforms():[];
    for (var p = 0; p < rt.pads.length; p++) {
      var pad=rt.pads[p];
      if(pad.spring)drawClockworkSpring(ctx,pad,rt.level.referenceSpringTopOffset===undefined?-6:rt.level.referenceSpringTopOffset,rt,padSolids);
      else drawPad(ctx,pad,t);
    }
    for (var q = 0; q < rt.portals.length; q++) drawPortal(ctx, rt.portals[q], t);
    for (var r = 0; r < rt.sensors.length; r++) drawSensor(ctx, rt.sensors[r], t);

    for (var f = 0; f < rt.fakeDoors.length; f++) {
      var fd = rt.fakeDoors[f];
      drawDoor(ctx, {
        x: fd.x, y: fd.y, w: fd.w, h: fd.h,
        alpha: fd.alpha, hidden: false, openT: 0
      }, t, false);
    }

    drawDoor(ctx, rt.door, t, rt.status === 'won');
    if (rt.status !== 'dead' && !rt.portalTransit) {
      for (var actor of rt.players || [rt.player]) {
        if (rt.level.hideWinningActor && actor.hiddenAfterWin) continue;
        drawFixedPlayer(ctx, actor, rt.gravityAxis, rt.gravityDir, rt.jetpack, rt);
      }
    }
    drawParticles(ctx, rt.particles);
    if(root.OODHD){
      var left=rt.level.scrollX?Math.max(0,Math.min(rt.width-W,rt.player.x+rt.player.w/2-W*.46)):0;
      root.OODHD.deathFeedback(ctx,rt,{left:left,top:0,viewWidth:W,viewHeight:H});
    }

    ctx.restore();

    drawVignette(ctx);
    drawToast(ctx, rt.toast);

    // 死亡红闪
    if (!root.OODHD && rt.status === 'dead' && rt.statusT < 0.34) {
      ctx.fillStyle = 'rgba(220,40,40,' + (0.36 * (1 - rt.statusT / 0.34)) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    // 过门闪光
    if (rt.status === 'won' && rt.statusT < 0.28) {
      ctx.fillStyle = 'rgba(255,240,180,' + (0.5 * (1 - rt.statusT / 0.28)) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  // BEGIN HD PRESENTATION
  function drawHD(ctx, rt, t, view, width, height) {
    ctx.save();
    try {
      ctx.setTransform(1,0,0,1,0,0);
      ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
      var matte=ctx.createLinearGradient(0,0,0,height);
      matte.addColorStop(0,'#31486c');matte.addColorStop(.63,'#253651');matte.addColorStop(1,'#121c30');
      ctx.fillStyle=matte;ctx.fillRect(0,0,width,height);
      ctx.beginPath();ctx.rect(view.x,view.y,view.drawWidth,view.drawHeight);ctx.clip();
      ctx.translate(view.x,view.y);ctx.scale(view.scale,view.scale);ctx.translate(-view.left,-view.top);
      ctx.imageSmoothingEnabled=true;
      draw(ctx,rt,t,{shakeX:0,shakeY:0,mobileHUD:true});
    } finally {ctx.restore();}
  }
  // END HD PRESENTATION
  root.OODRender = { draw: draw, drawHD:drawHD, W: W, H: H };
  loadTextures();
})(typeof globalThis !== 'undefined' ? globalThis : this);

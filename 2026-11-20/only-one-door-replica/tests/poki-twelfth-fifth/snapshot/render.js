/* Canvas 渲染层：只读运行时状态，不修改游戏逻辑 */
(function (root) {
  'use strict';

  var W = 960;
  var H = 540;
  var FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif';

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
    if (typeof Image === 'undefined') return;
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

  function drawPlatform(ctx, p, t) {
    if (!p.alive || p.alpha <= 0.02) return;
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
    if (s.rise <= 0.01) return;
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

  function drawPlayer(ctx, p, t, dead, gravity) {
    if (dead) return;
    gravity = gravity || 1;
    var cx = p.x + p.w / 2;
    var feet = gravity > 0 ? p.y + p.h : p.y;
    var run = Math.abs(p.vx) > 30 && p.onGround;
    var bob = run ? Math.sin(p.runT * 18) * 1.6 : 0;
    var squash = 1;
    if (!p.onGround) {
      squash = 1 + Math.max(-0.12, Math.min(0.14, -p.vy * gravity * 0.00018));
    }
    var stretchX = 1 / squash;

    // 地面影子
    if (p.onGround) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(cx, feet + (gravity > 0 ? 2 : -2), Math.max(8, p.w * 0.6), 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, feet + bob * gravity);
    ctx.scale((p.w / 22) * stretchX, (p.h / 34) * squash * gravity);

    // 腿
    var swing = run ? Math.sin(p.runT * 18) * 5 : 0;
    ctx.strokeStyle = '#08090b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.lineTo(-5 - swing, 0);
    ctx.moveTo(4, -10);
    ctx.lineTo(5 + swing, 0);
    ctx.stroke();

    // 身体
    ctx.fillStyle = '#08090b';
    rr(ctx, -9, -26, 18, 18, 5);
    ctx.fill();

    // 手臂
    ctx.strokeStyle = '#08090b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-7, -21);
    ctx.lineTo(-10 - swing * 0.6, -13);
    ctx.moveTo(7, -21);
    ctx.lineTo(10 + swing * 0.6, -13);
    ctx.stroke();

    // 头
    ctx.beginPath();
    ctx.arc(0, -30, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#08090b';
    ctx.fill();

    // 眼睛
    var dir = p.face >= 0 ? 1 : -1;
    ctx.fillStyle = '#f5f7fa';
    ctx.beginPath();
    ctx.arc(1.5 * dir, -31, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(5.5 * dir, -31, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // 头顶轮廓光
    ctx.strokeStyle = 'rgba(180,200,230,0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, -30, 7.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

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

  function draw(ctx, rt, t, opts) {
    opts = opts || {};
    var shake = rt.shakeTime > 0 ? rt.shakePower * Math.min(1, rt.shakeTime / (rt.shakeTotal || 0.4)) : 0;
    var sx = opts.shakeX !== undefined ? opts.shakeX : (Math.random() - 0.5) * shake;
    var sy = opts.shakeY !== undefined ? opts.shakeY : (Math.random() - 0.5) * shake;

    ctx.save();
    ctx.translate(sx, sy);

    if (rt.level.theme === 'poki-reference') {
      var referenceColors = rt.level.referenceColors || { background: '#f7c64f', solid: '#cc8405' };
      ctx.fillStyle = referenceColors.background;
      ctx.fillRect(0, 0, W, H);
      if (rt.level.verticalScroll) ctx.translate(0, Math.round(rt.cameraOffsetY / 3) * 3);
      ctx.fillStyle = referenceColors.solid;
      for (var pickup of rt.pickups) {
        if (pickup.kind !== 'dot' || pickup.used || pickup.hidden) continue;
        ctx.beginPath();
        ctx.arc(pickup.x + pickup.w / 2, pickup.y + pickup.h / 2, pickup.drawRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      for (var spike of rt.spikes) {
        if (spike.rise <= 0.01) continue;
        var pixelBands = rt.level.referenceSpikePixels && rt.level.referenceSpikePixels[spike.id];
        if (pixelBands && spike.rise === 1) {
          for (var pixelBand of pixelBands) {
            ctx.fillRect(spike.x + pixelBand[0], spike.y + pixelBand[1],
              pixelBand[2], pixelBand[3]);
          }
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
      for (var saw of rt.saws) {
        if (!saw.alive) continue;
        ctx.save();
        ctx.translate(saw.x, saw.y);
        ctx.rotate(saw.spin);
        ctx.beginPath();
        if (saw.round) {
          ctx.rotate(-saw.spin);
          for (var row = -saw.r; row < saw.r; row += 3) {
            var half = Math.round(Math.sqrt(Math.max(0,
              saw.r * saw.r - Math.pow(row + 1.5, 2))) / 3) * 3;
            ctx.fillRect(-half, row, half * 2, 3);
          }
          ctx.restore();
          continue;
        }
        var teeth = rt.level.referenceSawTeeth || 24;
        for (var point = 0; point < teeth * 2; point++) {
          var angle = point * Math.PI / teeth;
          var radius = saw.r * (point % 2 ? (rt.level.referenceSawTeeth ? 0.96 : 0.91) : 1);
          var sawX = Math.cos(angle) * radius, sawY = Math.sin(angle) * radius;
          if (!point) ctx.moveTo(sawX, sawY); else ctx.lineTo(sawX, sawY);
        }
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = referenceColors.background;
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
      }
      for (var solid of rt.solidPlatforms()) {
        if (solid.kind === 'invisible' || solid.kind === 'dot' || solid.kind === 'door' || solid.kind === 'falling-body') continue;
        var platformPixels = rt.level.referencePlatformPixels && rt.level.referencePlatformPixels[solid.id];
        if (platformPixels) {
          if (!Array.isArray(platformPixels))
            platformPixels = solid.x >= platformPixels.shiftAtX ?
              platformPixels.shifted : platformPixels.initial;
          for (var pixel of platformPixels)
            ctx.fillRect(solid.x + pixel[0], solid.y + pixel[1], pixel[2], pixel[3]);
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
        ctx.fillRect(solid.x, solid.y, solid.w, solid.h);
      }
      for (var rotor of rt.rotors) {
        if (!rotor.alive) continue;
        // Use the source's three-pixel grid for the diagonal outline.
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
        for (var pixel of pixels || [[3, 0, body.w - 6, body.h]])
          ctx.fillRect(Math.round(body.x / 3) * 3 + pixel[0],
            Math.round(body.y / 3) * 3 + pixel[1], pixel[2], pixel[3]);
      }
      for (var launchPad of rt.launchPads) {
        if (launchPad.pixels) {
          for (var pixel of launchPad.pixels) {
            ctx.fillStyle = pixel[4];
            ctx.fillRect(launchPad.x + pixel[0], launchPad.y - 6 + pixel[1], pixel[2], pixel[3]);
          }
          continue;
        }
        ctx.fillStyle = '#768d7e';
        ctx.fillRect(launchPad.x, launchPad.y - 6, launchPad.w, 3);
        ctx.fillRect(launchPad.x + launchPad.w / 2 - 3, launchPad.y - 3, 6, 3);
      }
      ctx.fillStyle = referenceColors.solid;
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
        var crusherPixels = rt.level.referenceCrusherPixels && rt.level.referenceCrusherPixels[crusher.id];
        if (crusherPixels) {
          for (var pixel of crusherPixels)
            ctx.fillRect(crusher.x + pixel[0], crusher.y + pixel[1], pixel[2], pixel[3]);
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
        ctx.fillStyle = referenceColors.solid;
        ctx.fillRect(doorPlatform.x + 4, doorPlatform.y, doorPlatform.w - 8, 4);
        ctx.fillRect(doorPlatform.x, doorPlatform.y + 4, doorPlatform.w, doorPlatform.h - 4);
        ctx.fillStyle = '#c8c8c8';
        ctx.fillRect(doorPlatform.x + 4, doorPlatform.y + 4, doorPlatform.w - 8, doorPlatform.h - 4);
        ctx.restore();
      }
      for (var spring of rt.pads) {
        if (!spring.spring || !spring.alive) continue;
        var springTop = spring.y - 6 + spring.compression * 6;
        ctx.fillRect(spring.x + (spring.w - spring.barW) / 2, springTop, spring.barW, 2);
        ctx.fillRect(spring.x + spring.w / 2 - 4, springTop + 2, 8, spring.y - springTop);
      }
      for (var dotPlatform of rt.platforms) {
        if (dotPlatform.kind !== 'dot' || !dotPlatform.alive || !dotPlatform.solid) continue;
        ctx.beginPath();
        ctx.arc(dotPlatform.x + dotPlatform.w / 2, dotPlatform.y + 10, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      // 原作第八门的传送标记是同色的嵌套方框。
      for (var portal of rt.portals) {
        if (portal.hidden) continue;
        ctx.lineWidth = 2;
        var portalPulse = 0.86 + 0.14 * Math.sin(portal.spin * 4);
        for (var ring = 0; ring < 3; ring++) {
          var side = (portal.r * 1.7 - ring * 8) * portalPulse;
          ctx.strokeStyle = referenceColors.solid;
          ctx.strokeRect(portal.x - side / 2, portal.y - side / 2, side, side);
        }
      }
      for (var sensor of rt.sensors) {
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
      for (var door of [rt.door].concat(rt.level.referenceDecoyDoors || [])) {
      if (!door.hidden) {
        ctx.save();
        if (rt.level.referenceInvertedDoors) {
          ctx.translate(0, 2 * door.y + door.h);
          ctx.scale(1, -1);
        }
        ctx.fillStyle = door.color || referenceColors.solid;
        ctx.fillRect(door.x + 4, door.y, door.w - 8, 4);
        ctx.fillRect(door.x, door.y + 4, door.w, door.h - 4);
        ctx.fillStyle = '#c8c8c8';
        ctx.fillRect(door.x + 4, door.y + 4, door.w - 8, door.h - 4);
        if (door.label) {
          ctx.fillStyle = door.color;
          ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center';
          ctx.fillText(door.label, door.x + door.w / 2, door.y - 9);
        }
        ctx.restore();
      }
      }
      var angryPortal = rt.level.angryEyesAfter && rt.findById(rt.level.angryEyesAfter);
      if (angryPortal && angryPortal.uses) {
        ctx.fillStyle = '#be171d';
        for (var eyeX of [348,552]) {
          ctx.beginPath(); ctx.moveTo(eyeX,106); ctx.lineTo(eyeX + 66,131);
          ctx.lineTo(eyeX + 50,147); ctx.lineTo(eyeX + 9,137); ctx.closePath(); ctx.fill();
        }
      }
      var player = rt.player;
      if (rt.status !== 'dead' && !rt.portalTransit) {
        ctx.fillStyle = '#000000';
        var pw = player.w, ph = player.h, px = player.x, py = player.y;
        if (rt.level.shapeAnimation && Math.abs(player.vx) > 20) {
          var squash = (Math.sin(player.runT * 34) + 1) / 2;
          pw *= 1 + 0.8 * squash; ph *= 1 - 0.17 * squash;
          px = player.x + (player.w - pw) / 2;
          py = player.y + player.h - ph;
        }
        if (rt.flight.active) {
          ctx.save();
          ctx.translate(px + pw / 2, py);
          ctx.scale(player.face, 1);
          ctx.fillRect(-3, 0, 5, 6);
          ctx.fillRect(-5, 6, 10, 12);
          ctx.fillRect(-8, 12, 14, 7);
          ctx.fillRect(5, 9, 5, 4);
          ctx.fillRect(-10, 19, 7, 5);
          ctx.fillRect(3, 19, 7, 5);
          ctx.restore();
        } else if (rt.level.shapeAnimation) {
          ctx.fillRect(px + pw * 0.25, py, pw * 0.5, ph * 0.21);
          ctx.fillRect(px + pw * 0.08, py + ph * 0.21, pw * 0.84, ph * 0.59);
          ctx.fillRect(px, py + ph * 0.8, pw * 0.33, ph * 0.2);
          ctx.fillRect(px + pw * 0.67, py + ph * 0.8, pw * 0.33, ph * 0.2);
        } else {
          ctx.save();
          var bodyW = player.w, bodyH = player.h;
          ctx.translate(player.x + bodyW / 2, player.y + bodyH / 2);
          if (rt.gravityAxis === 'x') {
            ctx.rotate(-rt.gravityDir * Math.PI / 2);
            bodyW = rt.level.gravityFlip ? 20 : player.h;
            bodyH = rt.level.gravityFlip ? 24 : player.w;
          } else ctx.scale(1, rt.gravityDir);
          ctx.translate(-bodyW / 2, -bodyH / 2);
          ctx.fillRect(3, 0, bodyW - 6, 6);
          ctx.fillRect(1, 6, bodyW - 2, bodyH - 12);
          ctx.fillRect(0, bodyH - 6, 4, 6);
          ctx.fillRect(bodyW - 4, bodyH - 6, 4, 6);
          ctx.restore();
        }
      }
      drawParticles(ctx, rt.particles);
      ctx.restore();
      ctx.fillStyle = '#000000';
      for (var dot = 0; dot < 5; dot++) {
        var dotX = W / 2 - 54 + dot * 23;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(dotX, 12, 16, 16);
        if (dot < rt.level.stage) ctx.fillRect(dotX, 12, 16, 16);
      }
      if (rt.status === 'dead' && rt.statusT >= 0.6) {
        ctx.font = 'bold 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe466';
        ctx.fillText('PRESS ANY KEY', W / 2, 106);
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
    for (var p = 0; p < rt.pads.length; p++) drawPad(ctx, rt.pads[p], t);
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
    drawPlayer(ctx, rt.player, t, rt.status === 'dead', rt.gravityDir);
    drawParticles(ctx, rt.particles);

    ctx.restore();

    drawVignette(ctx);
    drawToast(ctx, rt.toast);

    // 死亡红闪
    if (rt.status === 'dead' && rt.statusT < 0.34) {
      ctx.fillStyle = 'rgba(220,40,40,' + (0.36 * (1 - rt.statusT / 0.34)) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    // 过门闪光
    if (rt.status === 'won' && rt.statusT < 0.28) {
      ctx.fillStyle = 'rgba(255,240,180,' + (0.5 * (1 - rt.statusT / 0.28)) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  root.OODRender = { draw: draw, W: W, H: H };
  loadTextures();
})(typeof globalThis !== 'undefined' ? globalThis : this);

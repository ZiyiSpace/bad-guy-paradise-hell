/* 游戏外壳：输入、循环、存档、选关、音效 */
(function () {
  'use strict';

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var STEP = 1 / 120;
  var SAVE_KEY = 'ood-replica-save-v1';
  var LEVELS = window.LEVELS || [];
  var CORE = window.OODCore;
  var RENDER = window.OODRender;

  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function chapterNo(lv) { return lv.chapter || 1; }
  var CH_CN = { 1: '一', 2: '二', 3: '三' };

  function defaultSave() {
    return { unlocked: 0, completed: {}, deaths: {}, muted: false, current: 0 };
  }
  function loadSave() {
    var base = defaultSave();
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return base;
      var o = JSON.parse(raw);
      base.unlocked = clamp(o.unlocked || 0, 0, Math.max(0, LEVELS.length - 1));
      base.completed = o.completed && typeof o.completed === 'object' ? o.completed : {};
      base.deaths = o.deaths && typeof o.deaths === 'object' ? o.deaths : {};
      base.muted = !!o.muted;
      base.current = clamp(o.current || 0, 0, Math.max(0, LEVELS.length - 1));
    } catch (e) { /* file:// 下可能不可用，退回内存存档 */ }
    return base;
  }
  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
  }

  var save = loadSave();
  var state = {
    index: LEVELS.length ? clamp(save.current, 0, LEVELS.length - 1) : 0,
    rt: null,
    input: { left: false, right: false, jump: false },
    deathCounted: false,
    wonCounted: false,
    paused: false,
    ending: false,
    acc: 0,
    last: 0,
    captionTimer: 0
  };

  /* ── 音效（WebAudio 合成，无外部资源） ── */
  var audio = (function () {
    var AC = null;
    var master = null;
    var noiseBuf = null;
    var lastPlay = {};

    function init() {
      if (AC) return;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      AC = new Ctx();
      master = AC.createGain();
      master.gain.value = save.muted ? 0 : 0.22;
      master.connect(AC.destination);
      var len = Math.floor(AC.sampleRate * 1.0);
      noiseBuf = AC.createBuffer(1, len, AC.sampleRate);
      var data = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    function unlock() {
      init();
      if (AC && AC.state === 'suspended') AC.resume();
    }
    function tone(freq, dur, type, vol, slideTo, delay) {
      if (!AC || save.muted) return;
      var t0 = AC.currentTime + (delay || 0);
      var o = AC.createOscillator();
      var g = AC.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(24, slideTo), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol || 0.15, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(master);
      o.start(t0);
      o.stop(t0 + dur + 0.03);
    }
    function noise(dur, vol, cutoff, delay) {
      if (!AC || save.muted || !noiseBuf) return;
      var t0 = AC.currentTime + (delay || 0);
      var src = AC.createBufferSource();
      src.buffer = noiseBuf;
      var f = AC.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = cutoff || 900;
      var g = AC.createGain();
      g.gain.setValueAtTime(vol || 0.2, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f);
      f.connect(g);
      g.connect(master);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    }
    function play(name) {
      if (!AC || save.muted) return;
      var now = AC.currentTime;
      if (lastPlay[name] && now - lastPlay[name] < 0.05) return;
      lastPlay[name] = now;
      switch (name) {
        case 'jump':
          tone(250, 0.12, 'square', 0.13, 430);
          break;
        case 'death':
          noise(0.36, 0.26, 1100);
          tone(190, 0.42, 'sawtooth', 0.18, 54);
          break;
        case 'win':
          [523, 659, 784, 1046].forEach(function (f, i) {
            tone(f, 0.18, 'triangle', 0.13, null, i * 0.09);
          });
          break;
        case 'spike':
          tone(1150, 0.055, 'square', 0.07, 480);
          break;
        case 'crack':
          noise(0.055, 0.12, 2200);
          break;
        case 'crumble':
          noise(0.32, 0.2, 320);
          tone(90, 0.22, 'sine', 0.1, 50);
          break;
        case 'doormove':
          noise(0.22, 0.12, 500);
          break;
        case 'doorhide':
          tone(520, 0.34, 'sine', 0.12, 110);
          break;
        case 'doorshow':
          tone(620, 0.2, 'triangle', 0.12, 980);
          break;
        case 'invertOn':
          tone(330, 0.09, 'square', 0.1);
          tone(466, 0.1, 'square', 0.1, null, 0.09);
          break;
        case 'invertOff':
          tone(466, 0.09, 'square', 0.1);
          tone(330, 0.1, 'square', 0.1, null, 0.09);
          break;
        case 'key':
          tone(1180, 0.14, 'sine', 0.11, 1560);
          break;
        case 'airjump':
          tone(430, 0.1, 'triangle', 0.11, 660);
          break;
        case 'bounce':
          tone(240, 0.2, 'sine', 0.15, 760);
          break;
        case 'portal':
          tone(520, 0.26, 'sine', 0.1, 1250);
          tone(880, 0.22, 'triangle', 0.07, 1500, 0.08);
          break;
        case 'gravity':
          tone(320, 0.42, 'sawtooth', 0.09, 70);
          noise(0.3, 0.1, 500);
          break;
        case 'resize':
          tone(520, 0.12, 'square', 0.08, 280);
          break;
        case 'sawgrow':
          noise(0.24, 0.12, 1500);
          tone(140, 0.24, 'sawtooth', 0.08, 80);
          break;
        default:
          break;
      }
    }
    function setMuted(m) {
      if (AC && master) master.gain.value = m ? 0 : 0.22;
    }
    return { unlock: unlock, play: play, setMuted: setMuted };
  })();

  function drainSfx(rt) {
    if (!rt.sfx.length) return;
    var n = Math.min(4, rt.sfx.length);
    for (var i = 0; i < n; i++) audio.play(rt.sfx[i]);
    rt.sfx.length = 0;
  }

  /* ── HUD ── */
  function completedCount() {
    var n = 0;
    for (var i = 0; i < LEVELS.length; i++) {
      if (save.completed[LEVELS[i].id]) n++;
    }
    return n;
  }
  function totalDeaths() {
    var n = 0;
    for (var k in save.deaths) if (save.deaths.hasOwnProperty(k)) n += save.deaths[k] || 0;
    return n;
  }
  function currentLevel() { return LEVELS[state.index]; }

  function updateHUD() {
    var lv = currentLevel();
    if (!lv) return;
    $('level-id').textContent = lv.id;
    // 不在开局透露关卡主题或机关类型，只报章节和门号
    $('level-name').textContent = '第' + (CH_CN[chapterNo(lv)] || chapterNo(lv)) + '章 · 第 ' + lv.doorNo + ' 道门';
    $('progress').textContent = completedCount() + ' / ' + LEVELS.length;
    var d = save.deaths[lv.id] || 0;
    $('death-count').textContent = d;
    $('hint').textContent = d > 0 ? '再试一次，慢一点。' : '走到门前。';
    $('invert-badge').classList.toggle('show', !!(state.rt && state.rt.invert));
    $('mute-icon').textContent = save.muted ? '×' : '♪';
    $('btn-mute').title = save.muted ? '取消静音' : '静音';
  }

  function showCaption() {
    var lv = currentLevel();
    if (!lv) return;
    $('cap-door').textContent = '第' + (CH_CN[chapterNo(lv)] || chapterNo(lv)) + '章 · 第 ' + lv.doorNo + ' 道门 · ' + lv.id;
    $('cap-name').textContent = '';
    $('cap-hint').textContent = '';
    var el = $('caption');
    el.classList.remove('show');
    // 强制 reflow 让动画重新播放
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(state.captionTimer);
    state.captionTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2400);
  }

  function resetInput() {
    state.input.left = false;
    state.input.right = false;
    state.input.jump = false;
    document.querySelectorAll('.touch-btn.active').forEach(function (b) {
      b.classList.remove('active');
    });
  }

  /* ── 关卡流程 ── */
  function startLevel(i) {
    if (!LEVELS.length) return;
    state.index = clamp(i, 0, LEVELS.length - 1);
    state.rt = CORE.createRuntime(LEVELS[state.index]);
    state.deathCounted = false;
    state.wonCounted = false;
    state.acc = 0;
    state.ending = false;
    state.postFinale = false;
    state.paused = false;
    resetInput();
    save.current = state.index;
    persist();
    $('menu').classList.add('hidden');
    $('ending').classList.add('hidden');
    updateHUD();
    showCaption();
  }

  function restartLevel() {
    if (state.ending) return;
    if (state.postFinale) {
      state.rt = CORE.createRuntime(currentLevel().postFinale);
      state.deathCounted = state.wonCounted = false;
      resetInput();
      return;
    }
    startLevel(state.index);
  }

  function markCompleted() {
    var lv = currentLevel();
    if (!save.completed[lv.id]) save.completed[lv.id] = true;
    if (state.index + 1 < LEVELS.length) {
      save.unlocked = Math.max(save.unlocked, state.index + 1);
    }
    persist();
    updateHUD();
  }

  function showEnding() {
    state.ending = true;
    state.paused = true;
    var all = completedCount() >= LEVELS.length;
    $('ending-stats').textContent = '共 ' + LEVELS.length + ' 关 · 累计死亡 ' + totalDeaths() + ' 次' +
      (all ? ' · 全部门已通过' : '');
    $('ending').classList.remove('hidden');
    $('caption').classList.remove('show');
  }

  function tick(dt) {
    var rt = state.rt;
    if (!rt) return;

    if (rt.status === 'playing') {
      rt.step(dt, state.input);
      drainSfx(rt);
      return;
    }

    rt.step(dt, { left: false, right: false, jump: false });
    drainSfx(rt);

    if (rt.status === 'dead') {
      if (!state.deathCounted) {
        var id = currentLevel().id;
        save.deaths[id] = (save.deaths[id] || 0) + 1;
        state.deathCounted = true;
        persist();
        updateHUD();
      }
      if (!rt.level.retryOnInput && rt.statusT >= 0.72) restartLevel();
    } else if (rt.status === 'won') {
      if (!state.wonCounted) {
        state.wonCounted = true;
        if (!state.postFinale) markCompleted();
      }
      if (state.ending) return;
      if (rt.statusT >= 1.05) {
        if (state.postFinale) {
          state.paused = true;
          buildMenu();
          $('menu').classList.remove('hidden');
          $('caption').classList.remove('show');
        } else if (rt.level.postFinale) {
          state.rt = CORE.createRuntime(rt.level.postFinale);
          state.postFinale = true;
          state.wonCounted = state.deathCounted = false;
          resetInput();
          $('hint').textContent = '走到景色门前。';
        } else if (state.index + 1 < LEVELS.length) startLevel(state.index + 1);
        else showEnding();
      }
    }
  }

  function draw() {
    var rt = state.rt;
    if (!rt) return;
    var s = rt.shakeTime > 0 ? rt.shakePower * Math.min(1, rt.shakeTime / (rt.shakeTotal || 0.4)) : 0;
    var sx = (Math.random() - 0.5) * s;
    var sy = (Math.random() - 0.5) * s;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#08090c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    RENDER.draw(ctx, rt, rt.time, { shakeX: sx, shakeY: sy });
    var badge = $('invert-badge');
    if (badge.classList.contains('show') !== !!rt.invert) {
      badge.classList.toggle('show', !!rt.invert);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!state.last) state.last = now;
    var dt = (now - state.last) / 1000;
    state.last = now;
    if (dt > 0.25) dt = 0.25;
    if (!state.paused && state.rt) {
      state.acc += dt;
      var guard = 0;
      while (state.acc >= STEP && guard < 10) {
        tick(STEP);
        state.acc -= STEP;
        guard++;
      }
      if (guard >= 10) state.acc = 0;
    }
    draw();
  }

  /* ── 选关 ── */
  function buildMenu() {
    var root = $('level-groups');
    root.innerHTML = '';
    var groups = [];
    var byDoor = {};
    LEVELS.forEach(function (lv, i) {
      var key = chapterNo(lv) + '-' + lv.doorNo;
      if (!byDoor[key]) {
        byDoor[key] = { chapter: chapterNo(lv), doorNo: lv.doorNo, items: [] };
        groups.push(byDoor[key]);
      }
      byDoor[key].items.push({ lv: lv, index: i });
    });

    groups.forEach(function (g) {
      var wrap = document.createElement('div');
      wrap.className = 'level-group';
      var label = document.createElement('div');
      label.className = 'group-label';
      var strong = document.createElement('strong');
      strong.textContent = '第' + (CH_CN[g.chapter] || g.chapter) + '章 · 第 ' + g.doorNo + ' 道门';
      var theme = document.createElement('span');
      theme.textContent = g.items.length + ' 关';
      label.appendChild(strong);
      label.appendChild(theme);
      wrap.appendChild(label);

      var grid = document.createElement('div');
      grid.className = 'level-grid';
      g.items.forEach(function (it) {
        var b = document.createElement('button');
        b.className = 'level-btn';
        b.textContent = it.lv.id;
        b.title = '第' + (CH_CN[chapterNo(it.lv)] || chapterNo(it.lv)) + '章 · 第 ' + it.lv.doorNo + ' 道门 · 第 ' + it.lv.stage + ' 小关';
        if (save.completed[it.lv.id]) b.classList.add('completed');
        if (it.index === state.index) b.classList.add('current');
        if (it.index > save.unlocked) b.disabled = true;
        b.addEventListener('click', function () {
          audio.unlock();
          startLevel(it.index);
        });
        grid.appendChild(b);
      });
      wrap.appendChild(grid);
      root.appendChild(wrap);
    });

    $('menu-stats').textContent = '已过 ' + completedCount() + ' / ' + LEVELS.length + ' 关 · 累计死亡 ' + totalDeaths() + ' 次';
  }

  function openMenu() {
    if (!LEVELS.length) return;
    buildMenu();
    $('menu').classList.remove('hidden');
    $('caption').classList.remove('show');
    resetInput();
    state.paused = true;
  }
  function closeMenu() {
    $('menu').classList.add('hidden');
    if (!state.ending) state.paused = false;
  }

  /* ── 输入 ── */
  function keyDown(e) {
    var code = e.code;
    var menuOpen = !$('menu').classList.contains('hidden');
    var endingOpen = !$('ending').classList.contains('hidden');
    if (code === 'Escape') {
      e.preventDefault();
      if (endingOpen) {
        $('ending').classList.add('hidden');
        openMenu();
        return;
      }
      if (menuOpen) closeMenu(); else openMenu();
      return;
    }
    if (code === 'KeyM') {
      toggleMute();
      return;
    }
    if (code === 'KeyR') {
      if (!menuOpen && !endingOpen) {
        audio.unlock();
        restartLevel();
      }
      return;
    }
    if (menuOpen || endingOpen) return;
    if (state.rt && state.rt.level.retryOnInput &&
        state.rt.status === 'dead' && state.rt.statusT >= 0.6) {
      e.preventDefault();
      audio.unlock();
      restartLevel();
      return;
    }
    if (code === 'ArrowLeft' || code === 'KeyA') {
      state.input.left = true;
      e.preventDefault();
      audio.unlock();
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      state.input.right = true;
      e.preventDefault();
      audio.unlock();
    } else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      state.input.jump = true;
      e.preventDefault();
      audio.unlock();
    }
  }
  function keyUp(e) {
    var code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') state.input.left = false;
    else if (code === 'ArrowRight' || code === 'KeyD') state.input.right = false;
    else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') state.input.jump = false;
  }

  function setupTouch() {
    document.querySelectorAll('.touch-btn').forEach(function (btn) {
      var key = btn.getAttribute('data-key');
      function down(e) {
        e.preventDefault();
        audio.unlock();
        state.input[key] = true;
        btn.classList.add('active');
        if (btn.setPointerCapture && e.pointerId !== undefined) {
          try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        }
      }
      function up(e) {
        if (e) e.preventDefault();
        state.input[key] = false;
        btn.classList.remove('active');
      }
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointercancel', up);
      btn.addEventListener('lostpointercapture', up);
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    document.getElementById('stage').addEventListener('touchmove', function (e) {
      e.preventDefault();
    }, { passive: false });
  }

  function toggleMute() {
    save.muted = !save.muted;
    audio.setMuted(save.muted);
    persist();
    updateHUD();
  }

  /* ── 绑定 ── */
  document.addEventListener('keydown', keyDown, { passive: false });
  document.addEventListener('keyup', keyUp);
  window.addEventListener('blur', resetInput);
  document.addEventListener('visibilitychange', function () {
    state.last = 0;
    state.acc = 0;
    if (document.hidden) resetInput();
  });

  $('btn-restart').addEventListener('click', function () {
    audio.unlock();
    if (!$('menu').classList.contains('hidden')) return;
    restartLevel();
  });
  $('btn-menu').addEventListener('click', function () {
    audio.unlock();
    openMenu();
  });
  $('btn-close-menu').addEventListener('click', closeMenu);
  $('btn-close-menu-2').addEventListener('click', closeMenu);
  $('btn-mute').addEventListener('click', toggleMute);
  $('btn-reset-progress').addEventListener('click', function () {
    if (!window.confirm('确定清空关卡进度和死亡计数吗？')) return;
    save = defaultSave();
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    startLevel(0);
    openMenu();
  });
  $('btn-again').addEventListener('click', function () {
    $('ending').classList.add('hidden');
    state.ending = false;
    startLevel(0);
  });
  $('btn-ending-menu').addEventListener('click', function () {
    $('ending').classList.add('hidden');
    openMenu();
  });
  $('menu').addEventListener('click', function (e) {
    if (e.target === $('menu')) closeMenu();
  });
  canvas.addEventListener('pointerdown', function () { audio.unlock(); });

  setupTouch();

  if (!LEVELS.length) {
    document.body.innerHTML = '<p style="color:#fff;font:16px sans-serif;padding:40px">关卡数据没有加载成功。</p>';
    return;
  }

  audio.setMuted(save.muted);
  startLevel(state.index);
  requestAnimationFrame(frame);

  // 调试/自动化验收用的小接口（不影响正常玩法）
  window.__OOD__ = {
    levels: LEVELS,
    get state() { return state; },
    get runtime() { return state.rt; },
    get save() { return save; },
    startLevel: startLevel,
    restart: restartLevel
  };
})();

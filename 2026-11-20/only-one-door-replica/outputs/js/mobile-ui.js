/* Mobile page shell only. Runtime, collision, score and level data stay in game.js. */
(function () {
  'use strict';
  var root = document.documentElement, callbacks = null;
  var portraitPaused = false, portraitWasPaused = false, menuWasPaused = false;
  var menu = document.getElementById('mobile-menu');
  var rotate = document.getElementById('rotate-screen');
  var noticeTimer;
  function $(id) { return document.getElementById(id); }
  function isTouch() { return root.classList.contains('touch-device'); }
  function isPortrait() { return isTouch() && callbacks && callbacks.inGame() && window.innerHeight > window.innerWidth; }
  function notice(text) {
    $('mobile-notice').textContent = text;
    $('mobile-notice').classList.remove('hidden');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(function () { $('mobile-notice').classList.add('hidden'); }, 5500);
  }
  function orientation() {
    root.classList.toggle('mobile-portrait', isPortrait());
    rotate.classList.toggle('hidden', !isPortrait());
    if (!callbacks) return;
    // A toolbar resize or fullscreen resize is not a touch cancellation.
    // Only orientation transitions should clear live contacts.
    if (isPortrait() && !portraitPaused) {
      callbacks.resetInput();
      portraitWasPaused = callbacks.isPaused();
      portraitPaused = true;
      callbacks.pause();
    } else if (!isPortrait() && portraitPaused) {
      callbacks.resetInput();
      portraitPaused = false;
      if (!portraitWasPaused && menu.classList.contains('hidden')) callbacks.resume();
    }
  }
  // BEGIN THUMB LAYOUT PREFS
  var TOUCH_LAYOUT_KEY = 'ood-hell-touch-layout-v2';
  var TOUCH_DEFAULT = {size:72, inset:6, lift:11};
  function bounded(value, fallback, min, max, step) {
    if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value))) return fallback;
    return Math.max(min, Math.min(max, Math.round(Number(value) / step) * step));
  }
  function normalizeLayout(p) {
    p = p && typeof p === 'object' ? p : {};
    return {size:bounded(p.size,72,56,100,4), inset:bounded(p.inset,6,2,12,.5), lift:bounded(p.lift,11,5,22,1)};
  }
  var layout = normalizeLayout();
  function setLayout(p, persist) {
    layout = normalizeLayout(Object.assign({},layout,p));
    root.style.setProperty('--touch-size', layout.size+'px');
    root.style.setProperty('--touch-inset', layout.inset+'vw');
    var heightUnit=window.CSS&&CSS.supports('height','100dvh')?'dvh':'vh';
    root.style.setProperty('--touch-lift', layout.lift+heightUnit);
    $('touch-size').value = layout.size;
    $('touch-size-value').textContent = layout.size+'px';
    if(persist)try{localStorage.setItem(TOUCH_LAYOUT_KEY,JSON.stringify(layout));}catch(e){}
    return Object.assign({},layout);
  }
  function setSize(size) { return setLayout({size:size},true); }
  function mountTouchSettings(parent) {
    var panel=document.createElement('section'); panel.className='touch-layout-settings';
    var title=document.createElement('h2');title.textContent='触控布局';
    var hint=document.createElement('p');hint.textContent='双手横握，拇指自然落在操作区。左右可连续滑动，右手独立跳跃；小屏幕自动限制最大尺寸。';
    panel.append(title,hint);
    var controls=[];
    [['size','按钮大小',56,100,4,'px'],['inset','向屏幕内侧移动',2,12,.5,'%'],['lift','向上抬高',5,22,1,'%']].forEach(function(spec){
      var label=document.createElement('label'),name=document.createElement('span'),out=document.createElement('output'),slider=document.createElement('input');
      name.textContent=spec[1];slider.type='range';slider.min=spec[2];slider.max=spec[3];slider.step=spec[4];slider.dataset.touchPref=spec[0];slider.setAttribute('aria-label',spec[1]);
      function refresh(){slider.value=layout[spec[0]];out.textContent=layout[spec[0]]+spec[5];}
      slider.addEventListener('input',function(){var p={};p[spec[0]]=Number(slider.value);setLayout(p,true);refresh();});
      controls.push(refresh);refresh();label.append(name,out,slider);panel.appendChild(label);
    });
    var reset=document.createElement('button');reset.type='button';reset.textContent='恢复推荐布局';
    reset.addEventListener('click',function(){setLayout(TOUCH_DEFAULT,true);controls.forEach(function(fn){fn();});});
    panel.appendChild(reset);parent.appendChild(panel);
  }
  // END THUMB LAYOUT PREFS
  function refreshMenu() {
    $('mobile-level').textContent = '关卡 ' + $('level-id').textContent;
    $('mobile-progress').textContent = '已通过 ' + $('progress').textContent;
    $('mobile-challenge').textContent = $('challenge-hud').textContent;
    $('mobile-save').textContent = $('save-status').textContent;
    $('mobile-save').classList.toggle('failed', $('save-status').classList.contains('failed'));
    $('mobile-mute-state').textContent = callbacks.isMuted() ? '已关闭' : '已开启';
  }
  function openMenu() {
    if (callbacks && callbacks.openPause) { callbacks.openPause(); return; }
    if (!callbacks || !isTouch() || !menu.classList.contains('hidden')) return;
    menuWasPaused = callbacks.isPaused();
    callbacks.pause();
    callbacks.resetInput();
    refreshMenu();
    menu.classList.remove('hidden');
    $('btn-mobile-continue').focus({preventScroll:true});
  }
  function closeMenu() {
    if (menu.classList.contains('hidden')) return;
    menu.classList.add('hidden');
    callbacks.resetInput();
    if (!menuWasPaused && !isPortrait()) callbacks.resume();
  }
  function navigate(action) {
    // Open the destination while still paused, then hide the menu. Feature
    // dialogs remember the prior pause state, so resume before their open.
    closeMenu();
    action();
  }
  async function fullscreen() {
    if ((document.fullscreenElement || document.webkitFullscreenElement) && !isPortrait()) {
      var exit = document.exitFullscreen || document.webkitExitFullscreen;
      try { if (exit) await exit.call(document); } catch (e) { /* Browser UI can also exit. */ }
      if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
      orientation();
      return;
    }
    var request = document.documentElement.requestFullscreen ||
      document.documentElement.webkitRequestFullscreen;
    if (!document.fullscreenElement && !document.webkitFullscreenElement && request) {
      try { await request.call(document.documentElement); } catch (e) { /* Manual rotation remains available. */ }
    }
    if (screen.orientation && screen.orientation.lock) {
      try { await screen.orientation.lock('landscape'); }
      catch (e) { if (isPortrait()) notice('请关闭手机的方向锁定，再把手机横过来。'); }
    } else if (isPortrait()) notice('请关闭手机的方向锁定，再把手机横过来。');
    else if (!request) notice('当前浏览器不支持网页全屏，可以在系统浏览器中打开。');
    orientation();
  }
  $('btn-landscape').addEventListener('click', fullscreen);
  $('btn-fullscreen').addEventListener('click', fullscreen);
  $('btn-mobile-menu').addEventListener('click', openMenu);
  $('btn-mobile-continue').addEventListener('click', closeMenu);
  $('btn-close-mobile-menu').addEventListener('click', closeMenu);
  $('btn-mobile-levels').addEventListener('click', function () { navigate(callbacks.openLevels); });
  $('btn-mobile-ranking').addEventListener('click', function () { navigate(callbacks.openRanking); });
  $('btn-mobile-player').addEventListener('click', function () { navigate(callbacks.openPlayer); });
  $('btn-mobile-mute').addEventListener('click', function () { callbacks.toggleMute(); refreshMenu(); });
  $('touch-size').addEventListener('input', function () {
    setSize(this.value);
  });
  document.addEventListener('keydown', function (e) {
    if (!menu.classList.contains('hidden')) {
      e.stopImmediatePropagation();
      if (e.code === 'Escape') { e.preventDefault(); closeMenu(); }
      if (e.code === 'Tab') {
        var controls = menu.querySelectorAll('button,input');
        var first = controls[0], last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    } else if (isPortrait() && callbacks) {
      if (e.code !== 'Tab' && e.code !== 'Enter') e.stopImmediatePropagation();
    }
  }, true);
  window.addEventListener('resize', orientation);
  window.addEventListener('orientationchange', orientation);
  document.addEventListener('fullscreenchange', orientation);
  window.OODMobile = {
    isTouch: isTouch,
    refresh: orientation,
    mountTouchSettings: mountTouchSettings,
    getTouchLayout: function(){return Object.assign({},layout);},
    attach: function (handlers) { callbacks = handlers; orientation(); }
  };
  try {
    var previous=localStorage.getItem(TOUCH_LAYOUT_KEY);
    if(previous) setLayout(normalizeLayout(JSON.parse(previous)),false);
    else {
      var oldSize=localStorage.getItem('ood-hell-touch-size-v1');
      setLayout(oldSize===null?TOUCH_DEFAULT:{size:oldSize},false);
    }
  } catch(e){setLayout(TOUCH_DEFAULT,false);}
  orientation();
})();

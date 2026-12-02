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
  function setSize(size) {
    size = Math.min(88, Math.max(56, Number(size) || 64));
    root.style.setProperty('--touch-size', size + 'px');
    $('touch-size').value = size;
    $('touch-size-value').textContent = size < 64 ? '小' : size > 64 ? '大' : '标准';
    window.dispatchEvent(new Event('resize'));
  }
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
    try { localStorage.setItem('ood-hell-touch-size-v1', this.value); } catch (e) { /* Session setting still works. */ }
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
    attach: function (handlers) { callbacks = handlers; orientation(); }
  };
  try { setSize(localStorage.getItem('ood-hell-touch-size-v1')); } catch (e) { setSize(64); }
  orientation();
})();

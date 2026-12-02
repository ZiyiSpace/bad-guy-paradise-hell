/* 仅计算页面显示尺寸；画布坐标、关卡和输入逻辑保持 960 × 540。 */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var wrap = document.getElementById('stage-wrap');
  var hud = document.getElementById('hud');
  var footer = document.getElementById('footer');
  var playerBar = document.querySelector('.player-bar');
  var portrait = window.matchMedia('(orientation: portrait) and (max-width: 720px)');
  var touchPortrait = window.matchMedia(
    '(hover: none) and (orientation: portrait), (pointer: coarse) and (orientation: portrait)'
  );
  var queued = false;
  var lastWidth = 0;
  var root = document.documentElement;

  function isTouch() {
    return root.classList.contains('touch-device');
  }

  function fit() {
    queued = false;
    if (isTouch()) {
      // Mobile owns the whole viewport. The canvas keeps its 960 x 540
      // coordinate space while CSS maps the visible surface to the screen.
      app.style.setProperty('--stage-width', '100vw');
      lastWidth = window.innerWidth;
      return;
    }
    var style = window.getComputedStyle(wrap);
    var availableWidth = wrap.clientWidth -
      parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    var width = availableWidth;
    if (!portrait.matches && !touchPortrait.matches) {
      // Size from the app budget, not the stage row itself. Auto-sized rows
      // pack HUD/stage/footer together even when viewport width is limiting.
      var appStyle = window.getComputedStyle(app);
      var height = app.clientHeight - parseFloat(appStyle.paddingTop) -
        parseFloat(appStyle.paddingBottom) - hud.getBoundingClientRect().height -
        footer.getBoundingClientRect().height - playerBar.getBoundingClientRect().height -
        parseFloat(appStyle.rowGap) - 2;
      width = Math.min(width, Math.max(0, height - 2) * 16 / 9 + 2);
    }
    width = Math.max(2, Math.floor(width * 16) / 16);
    if (Math.abs(width - lastWidth) < 0.125) return;
    lastWidth = width;
    app.style.setProperty('--stage-width', width + 'px');
  }

  function schedule() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(fit);
  }

  if (window.ResizeObserver) {
    var observer = new ResizeObserver(schedule);
    [app, wrap, hud, footer, playerBar].forEach(function (element) {
      observer.observe(element);
    });
  }
  window.addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', schedule);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', schedule);
  fit();
})();

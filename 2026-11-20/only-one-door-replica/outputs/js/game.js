/* 游戏外壳：输入、循环、存档、选关、音效 */
(function () {
  'use strict';

  var canvas = document.getElementById('game');
  var displayContext = canvas.getContext('2d');
  var lastPaint = -Infinity;
  var STEP = 1 / 120;
  var LEVELS = window.LEVELS || [];
  var CORE = window.OODCore;
  var RENDER = window.OODRender;

  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function chapterNo(lv) { return lv.chapter || 1; }
  var CH_CN = { 1: '一', 2: '二', 3: '三' };

  var storage = null;
  try { storage = window.localStorage; } catch (e) { /* 使用内存并明确显示未保存 */ }
  var playerStore = window.OODPlayerStore.createStore({
    storage: storage, crypto: window.crypto,
    levelIds: LEVELS.map(function (lv) { return lv.id; }),
    scoreVersion: 'hell-alpha-first-five-score-v1'
  });
  function persist() {
    var stored = playerStore.save(save);
    updateStorageStatus();
    return stored;
  }

  var save = playerStore.progress();
  var challenge = null;
  var featureDialog = null;
  var featureWasPaused = false;
  var featureReturnFocus = null;
  var pendingImport = null;
  var importSequence = 0;
  var rankingKind = 'deaths';
  var rankingSequence = 0;
  // Hell alpha is local-only on every hostname.
  var previewOnly = true;
  var sharedBoard = window.OODSharedBoard.createClient({store:playerStore});
  function syncScores() { return sharedBoard.sync(false); }
  var lastChallengeHUD = 0;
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
  var heldKeys = new Set();
  var touchPointers = new Map();
  var pendingRetry = false;

  var playedProfiles = new Set();
  var screenState = 'home';
  var selectedChapter = 1;
  var shellReturn = 'home';
  function played() {
    var evidence = playedProfiles.has(playerStore.active().id) || save.current > 0 || save.unlocked > 0 ||
      Object.values(save.completed).some(Boolean) || totalDeaths() > 0;
    try { return evidence || storage.getItem('ood-hell-played-' + playerStore.active().id) === '1'; }
    catch (e) { return evidence; }
  }
  function markPlayed() {
    if (playedProfiles.has(playerStore.active().id)) return;
    playedProfiles.add(playerStore.active().id);
    try { var key = 'ood-hell-played-' + playerStore.active().id; if (storage.getItem(key) !== '1') storage.setItem(key, '1'); } catch (e) {}
  }
  function action(label, handler, primary) {
    var b = document.createElement('button');
    b.textContent = label;
    if (primary) b.className = 'v2-primary';
    b.onclick = handler;
    return b;
  }
  function enterGame(index) {
    audio.unlock();
    startLevel(index);
    if (window.OODMobile) window.OODMobile.refresh();
  }
  function showScreen(next) {
    resetInput();
    state.paused = true;
    state.last = 0;
    state.acc = 0;
    screenState = next;
    document.body.dataset.screen = next;
    $('app').inert = true;
    if (next === 'home') {
      if (challenge) challenge.cancel();
      challenge = null;
      state.rt = null;
      state.ending = false;
      state.postFinale = false;
      state.index = clamp(save.current, 0, LEVELS.length - 1);
      updateHUD();
    }
    $('v2-shell').hidden = false;
    $('v2-shell').scrollTop = 0;
    $('mobile-menu').classList.add('hidden');
    $('menu').classList.add('hidden');
    $('ending').classList.add('hidden');
    var content = $('v2-content');
    content.replaceChildren();
    $('v2-back').hidden = next === 'home';
    $('v2-settings').hidden = next === 'settings';
    $('v2-back').textContent = next === 'settings' ? '返回' : next === 'levels' ? '返回章节' : '返回首页';
    var title = document.createElement('h1');
    title.textContent = {home:'坏蛋乐园', chapters:'云海之上的旅程', levels:'选择一道门', pause:'歇一会儿', settings:'按你的习惯', victory:'章节通关'}[next];
    content.appendChild(title);
    if (next === 'home') {
      var returning = played(), resumeIndex = clamp(save.current, 0, Math.min(save.unlocked, LEVELS.length - 1));
      var brand = document.createElement('div'); brand.className = 'home-brand';
      var sigil = document.createElement('div'); sigil.className = 'home-sigil'; sigil.setAttribute('aria-hidden','true');
      sigil.innerHTML = '<svg viewBox="0 0 40 40" fill="none"><path d="M9 34V17a11 11 0 0 1 22 0v17M5 34h30M14 34V17a6 6 0 0 1 12 0v17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M20 2v4M3 12l4 2M37 12l-4 2M22 24h1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
      title.className = 'home-title';
      var word1 = document.createElement('span'); word1.textContent='坏蛋';
      var word2 = document.createElement('span'); word2.textContent='乐园';
      title.replaceChildren(word1,word2);
      var tagline = document.createElement('p'); tagline.className='home-tagline'; tagline.textContent='地狱模式 Alpha · 钟楼不再演了。';
      brand.append(sigil,title,tagline);
      var actions=document.createElement('div'); actions.className='home-actions';
      var detail=document.createElement('div'); detail.className='home-journey';
      var detailLabel=document.createElement('span'); detailLabel.textContent=returning?'冒险进度':'新的冒险';
      var detailValue=document.createElement('strong'); detailValue.textContent=returning?completedCount()+' / '+LEVELS.length:LEVELS.filter(function(lv){return lv.hellOriginal;}).length+' 道原创挑战 · '+LEVELS.filter(function(lv){return !lv.hellOriginal;}).length+' 道基线';
      detail.append(detailLabel,detailValue);
      var progress=document.createElement('div'); progress.className='home-progress';
      if(returning){progress.setAttribute('role','progressbar');progress.setAttribute('aria-label','关卡完成进度');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(LEVELS.length));progress.setAttribute('aria-valuenow',String(completedCount()));var fill=document.createElement('span');fill.style.width=(100*completedCount()/LEVELS.length)+'%';progress.appendChild(fill);}
      var play=action(returning?'继续游戏':'开始游戏',function(){enterGame(returning?resumeIndex:0);},true);
      play.classList.add('home-play');
      var playLabel=document.createElement('span');playLabel.textContent=returning?'继续游戏':'开始游戏';
      var arrow=document.createElement('span');arrow.className='home-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='→';
      play.replaceChildren(playLabel,arrow);
      var hint=document.createElement('p');hint.className='home-hint';hint.textContent=returning?'继续挑战 '+LEVELS[resumeIndex].id:'从第一道门开始';
      var secondary=document.createElement('div');secondary.className='home-secondary';
      function menuItem(label,icon,handler){
        var b=action(label,handler);
        var mark=document.createElement('span');mark.className='home-menu-icon';mark.textContent=icon;mark.setAttribute('aria-hidden','true');
        var name=document.createElement('span');name.textContent=label;
        b.replaceChildren(mark,name);return b;
      }
      if(returning){var replay=menuItem('从头开始','↺',function(){enterGame(0);});replay.title='保留已解锁关卡和历史记录';secondary.appendChild(replay);}
      secondary.append(menuItem('选择章节','◇',function(){showScreen('chapters');}),menuItem('排行榜','≡',function(){openFeature('ranking-dialog');}));
      actions.appendChild(detail);if(returning)actions.appendChild(progress);
      actions.append(play,hint,secondary);
      var controls=document.createElement('p');controls.className='home-controls';controls.textContent=window.OODMobile.isTouch()?'左手移动 · 右手跳跃':'方向键 / A D 移动 · 空格跳跃 · Esc 暂停';
      content.replaceChildren(brand,actions,controls);
    } else if (next === 'chapters') {
      var chapterGrid = document.createElement('div'); chapterGrid.className = 'v2-chapter-grid'; content.appendChild(chapterGrid);
      [1,2,3].forEach(function (chapter) {
        var rows = LEVELS.filter(function (lv) { return chapterNo(lv) === chapter; });
        var first = LEVELS.indexOf(rows[0]);
        var count = rows.filter(function (lv) { return save.completed[lv.id]; }).length;
        var card = action(['云海钟楼','倒转工坊','奇诡深处'][chapter-1] + ' · ' + count + ' / ' + rows.length, function () {
          selectedChapter = chapter; showScreen('levels');
        });
        card.className = 'v2-chapter chapter-' + chapter;
        card.disabled = first > save.unlocked;
        var name = document.createElement('strong'); name.textContent = ['云海钟楼','倒转工坊','奇诡深处'][chapter-1];
        var progress = document.createElement('span'); progress.textContent = card.disabled ? '尚未解锁' : count + ' / ' + rows.length + ' 关';
        var chapterIndex = document.createElement('span'); chapterIndex.className = 'v2-chapter-index'; chapterIndex.textContent = '第' + CH_CN[chapter] + '章';
        var bar = document.createElement('span'); bar.className = 'v2-progress-track'; bar.setAttribute('aria-hidden','true');
        var fill = document.createElement('span'); fill.style.width = (100 * count / Math.max(1, rows.length)) + '%'; bar.appendChild(fill);
        card.replaceChildren(chapterIndex, name, progress, bar);
        chapterGrid.appendChild(card);
      });
    } else if (next === 'levels') {
      var chapterRows = LEVELS.filter(function (lv) { return chapterNo(lv) === selectedChapter; });
      title.textContent = ['云海钟楼','倒转工坊','奇诡深处'][selectedChapter - 1];
      var chapterDetail = document.createElement('p'); chapterDetail.className = 'v2-section-detail';
      chapterDetail.textContent = '第' + CH_CN[selectedChapter] + '章 · 已通关 ' + chapterRows.filter(function(lv){ return save.completed[lv.id]; }).length + ' / ' + chapterRows.length;
      content.appendChild(chapterDetail);
      var doorGrid = document.createElement('div'); doorGrid.className = 'v2-door-grid'; content.appendChild(doorGrid);
      var doors = new Map();
      LEVELS.forEach(function (lv, index) {
        if (chapterNo(lv) !== selectedChapter) return;
        if (!doors.has(lv.doorNo)) {
          var group = document.createElement('div'); group.className = 'v2-door';
          var heading = document.createElement('h2'); heading.textContent = '第 ' + lv.doorNo + ' 道门';
          var stages = document.createElement('div'); stages.className = 'v2-stages';
          group.append(heading, stages); doors.set(lv.doorNo, stages); doorGrid.appendChild(group);
        }
        var b = action((save.completed[lv.id] ? '✓ ' : '') + lv.stage, function () { enterGame(index); });
        b.disabled = index > save.unlocked;
        b.classList.toggle('is-completed', !!save.completed[lv.id]);
        b.classList.toggle('is-current', index === save.current && !b.disabled);
        if (index === save.current && !b.disabled) b.setAttribute('aria-current', 'true');
        b.setAttribute('aria-label', '关卡 ' + lv.id);
        doors.get(lv.doorNo).appendChild(b);
      });
    } else if (next === 'pause') {
      var pauseDetail = document.createElement('p'); pauseDetail.className = 'v2-section-detail';
      pauseDetail.textContent = '关卡 ' + currentLevel().id + ' · 死亡 ' + (save.deaths[currentLevel().id] || 0) + ' 次';
      content.appendChild(pauseDetail);
      content.appendChild(action('继续游戏', resumeGame, true));
      content.appendChild(action('重新挑战', function () { resumeGame(); restartLevel(true); }));
      content.appendChild(action('选择章节', function () { showScreen('chapters'); }));
      var note = document.createElement('p'); note.textContent = '本次挑战计时继续'; content.appendChild(note);
    } else if (next === 'victory') {
      var victoryDetail = document.createElement('p'); victoryDetail.className = 'v2-section-detail';
      victoryDetail.textContent = '第' + CH_CN[chapterNo(currentLevel())] + '章完成 · 下一站：' + (['云海钟楼','倒转工坊','奇诡深处'][chapterNo(LEVELS[state.index+1] || currentLevel())-1]);
      content.appendChild(victoryDetail);
      content.appendChild(action('进入下一章', function () { enterGame(Math.min(state.index + 1, LEVELS.length - 1)); }, true));
      content.appendChild(action('再挑战一次', function () { enterGame(state.index); }));
      content.appendChild(action('选择章节', function () { showScreen('chapters'); }));
    } else if (next === 'settings') {
      content.appendChild(action(musicEnabled ? '音乐 · 开启' : '音乐 · 关闭', function () { audio.setMusic(!musicEnabled); showScreen('settings'); }));
      content.appendChild(action(save.muted ? '音效 · 关闭' : '音效 · 开启', function () { toggleMute(); showScreen('settings'); }));
      content.appendChild(action('玩家与存档', function () { openFeature('player-dialog'); }));
      window.OODMobile.mountTouchSettings(content);
    }
    if (window.OODMobile) window.OODMobile.refresh();
    var first = content.querySelector('button:not(:disabled)');
    if (first && (next !== 'home' || !window.OODMobile.isTouch())) first.focus({preventScroll:true});
  }
  function resumeGame() {
    resetInput();
    screenState = 'playing';
    document.body.dataset.screen = 'playing';
    $('app').inert = false;
    $('v2-shell').hidden = true;
    state.paused = false; state.last = 0; state.acc = 0;
    canvas.focus({preventScroll:true});
    if (window.OODMobile) window.OODMobile.refresh();
  }
  $('v2-shell').addEventListener('keydown', function (e) {
    if (e.code !== 'Tab') return;
    var controls = Array.from($('v2-shell').querySelectorAll('button:not(:disabled),input')).filter(function (el) { return el.getClientRects().length; });
    var first = controls[0], last = controls[controls.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  $('v2-back').onclick = function () {
    if (screenState === 'settings') showScreen(shellReturn);
    else if (screenState === 'levels') showScreen('chapters');
    else { if (challenge) challenge.cancel(); showScreen('home'); }
  };
  $('btn-rotate-home').onclick = function () { if (challenge) challenge.cancel(); showScreen('home'); };
  $('btn-camera').classList.add('hidden');
  $('v2-settings').onclick = function () { shellReturn = screenState; showScreen('settings'); };

  // BEGIN CLOCKWORK SCORE
  var musicScore = [
    [50,[62,65,69,74,69,65],[74,-1,77,76,74,-1]],
    [46,[58,62,65,70,65,62],[70,69,-1,65,67,-1]],
    [48,[60,64,67,72,67,64],[72,-1,76,74,72,-1]],
    [45,[57,61,64,69,64,61],[69,73,76,-1,73,-1]],
    [50,[62,65,69,74,69,65],[77,76,74,-1,69,65]],
    [43,[55,58,62,67,62,58],[67,-1,70,69,67,-1]],
    [46,[58,62,65,70,65,62],[70,74,77,76,74,70]],
    [45,[57,61,64,69,64,61],[73,-1,69,64,73,-1]]
  ];
  function scoreAt(step) {
    var n=((step%48)+48)%48, row=musicScore[Math.floor(n/6)], beat=n%6;
    return {bass:beat===0?row[0]:beat===3?row[0]+7:-1,arp:row[1][beat],melody:row[2][beat],tick:beat===0||beat===3};
  }
  // END CLOCKWORK SCORE

  /* ── 音效（WebAudio 合成，无外部资源） ── */
  var musicEnabled = true;
  try { musicEnabled = storage.getItem('ood-hell-music-v1') !== 'off'; } catch(e) {}
  var audio = (function () {
    var AC = null;
    var master = null;
    var noiseBuf = null;
    var lastPlay = {};
    var pendingAudio = [], resumePromise = null;
    var musicBus = null, nextNote = 0, scoreStep = 0, musicMode = '', lastPump = -Infinity;
    var ambience = null, ambienceGain = null;

    function init() {
      if (AC) return;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try { AC = new Ctx(); } catch(e) { AC = null; return; }
      master = AC.createGain();
      master.gain.value = save.muted ? 0 : 0.34;
      master.connect(AC.destination);
      musicBus=AC.createGain(); musicBus.gain.value=0; musicBus.connect(AC.destination);
      var len = Math.floor(AC.sampleRate * 1.0);
      noiseBuf = AC.createBuffer(1, len, AC.sampleRate);
      var data = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    function hz(midi){return 440*Math.pow(2,(midi-69)/12);}
    function musicVoice(midi,t,dur,vol,type){
      if(midi<0)return;
      var o=AC.createOscillator(),g=AC.createGain();
      o.type=type; o.frequency.value=hz(midi);
      g.gain.setValueAtTime(.0001,t);
      g.gain.linearRampToValueAtTime(vol,t+.009);
      g.gain.exponentialRampToValueAtTime(.0001,t+dur);
      o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+dur+.01);
      o.onended=function(){o.disconnect();g.disconnect();};
    }
    function ensureAmbience(){
      if(ambience || !noiseBuf)return;
      ambience=AC.createBufferSource();ambience.buffer=noiseBuf;ambience.loop=true;
      var low=AC.createBiquadFilter();low.type='lowpass';low.frequency.value=320;
      ambienceGain=AC.createGain();ambienceGain.gain.value=.035;
      ambience.connect(low);low.connect(ambienceGain);ambienceGain.connect(musicBus);
      ambience.start();
    }
    function pump(now,mode){
      if(!AC||AC.state!=='running'||!musicBus)return;
      var active=musicEnabled&&!document.hidden;
      var wanted=active?(mode==='playing'?0.31:mode==='pause'?0.09:0.22):0;
      var modeKey=String(wanted);
      if(musicMode!==modeKey){
        musicMode=modeKey;
        musicBus.gain.cancelScheduledValues(AC.currentTime);
        musicBus.gain.setTargetAtTime(wanted,AC.currentTime,.08);
      }
      if(!active){nextNote=0;return;}
      if(now-lastPump<60)return;lastPump=now;
      ensureAmbience();
      var t=AC.currentTime;
      if(!nextNote||nextNote<t-.08)nextNote=t+.035;
      // Schedule a short window against the audio clock, not game time.
      // Restarting a Runtime cannot restart the tune.
      var guard=0;
      while(nextNote<t+.18&&guard++<4){
        var n=scoreAt(scoreStep++),at=nextNote;
        musicVoice(n.bass,at,.48,.12,'triangle');
        musicVoice(n.arp,at,.18,.055,'triangle');
        musicVoice(n.melody,at,.28,.105,'sine');
        if(n.melody>=0)musicVoice(n.melody+12,at,.10,.018,'sine');
        if(n.tick)musicVoice(84,at,.035,.015,'triangle');
        nextNote+=.225;
      }
    }
    function flushAudio() {
      if (!AC || AC.state !== 'running' || save.muted) return;
      var now = Date.now(), queued = pendingAudio.splice(0);
      queued.forEach(function(e) { if (now-e.at <= 400) play(e.name); });
    }
    function unlock() {
      init();
      if (!AC || (save.muted && !musicEnabled)) return;
      if (AC.state === 'running') { flushAudio(); return; }
      if (AC.state === 'closed' || resumePromise) return;
      try {
        // iOS may use "interrupted" instead of "suspended".
        var result = AC.resume();
        resumePromise = Promise.resolve(result).then(function(){resumePromise=null;flushAudio();},function(){resumePromise=null;});
      } catch(e) { resumePromise=null; }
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
      if (save.muted) return;
      if (!AC || AC.state !== 'running') {
        // Retain only recent, relevant effects while a trusted input resumes audio.
        pendingAudio.push({name:name,at:Date.now()});
        if (pendingAudio.length > 6) pendingAudio.shift();
        return;
      }
      var now = AC.currentTime;
      if (lastPlay[name] && now - lastPlay[name] < 0.05) return;
      lastPlay[name] = now;
      switch (name) {
        case 'step':
          noise(.036,.075,1050+Math.random()*650);
          tone(110+Math.random()*32,.047,'sine',.075,65);
          break;
        case 'land':
          noise(.075,.14,1150);
          tone(125,.085,'triangle',.13,63);
          break;
        case 'pit':
          noise(.15,.26,1550);
          tone(145,.14,'triangle',.16,58);
          break;
        case 'jump':
          tone(280, 0.115, 'triangle', 0.25, 630);
          tone(620, 0.06, 'sine', 0.09, 920, .025);
          break;
        case 'death':
          noise(0.24, 0.40, 1800);
          tone(200, 0.26, 'triangle', 0.34, 45);
          tone(95, 0.12, 'sine', 0.22, 40, .025);
          break;
        case 'win':
          [523, 784, 1046].forEach(function (f, i) {
            tone(f, 0.13, 'triangle', 0.22, null, i * 0.055);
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
        // Original synthesized mechanical cues; share existing mute/rate-limit path.
        case 'clockImpact':
          noise(.18,.23,1700); tone(122,.21,'triangle',.18,54); tone(690,.13,'sine',.08,300,.018); break;
        case 'clockCharge':
          [330,440,587].forEach(function(f,i){tone(f,.07,'triangle',.10,null,i*.035);}); break;
        case 'clockLaunch':
          tone(180,.23,'triangle',.19,1080); noise(.10,.09,1900); break;
        case 'clockLand':
          noise(.09,.15,1000); tone(135,.12,'triangle',.15,60); break;
        case 'liftStart':
          tone(165,.20,'triangle',.09,245); noise(.15,.07,650); break;
        case 'liftArrive':
          tone(180,.08,'triangle',.10,92); tone(784,.13,'sine',.09,null,.035); break;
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
      pendingAudio.length=0;
      if (AC && master) master.gain.value = m ? 0 : 0.34;
    }
    function setMusic(on){musicEnabled=on;try{storage.setItem('ood-hell-music-v1',on?'on':'off');}catch(e){}if(on)unlock();pump(performance.now(),screenState);}
    return { unlock: unlock, play: play, setMuted: setMuted, setMusic:setMusic, pump:pump };
  })();

  function drainSfx(rt) {
    if (!rt.sfx.length) return;
    var events = rt.sfx.splice(0);
    // Result cues must never be discarded behind a burst of trap sounds.
    var important = events.filter(function(name){return name==='death'||name==='win';});
    var ordinary = events.filter(function(name){return name!=='death'&&name!=='win';});
    Array.from(new Set(important.concat(ordinary))).slice(0,5).forEach(audio.play);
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

  function formatTime(ms) {
    if (ms == null) return '—';
    var secs = ms / 1000;
    if (secs < 60) return secs.toFixed(3) + ' 秒';
    var mins = Math.floor(secs / 60);
    return mins + ' 分 ' + (secs - mins * 60).toFixed(3) + ' 秒';
  }
  function updateStorageStatus() {
    var info = playerStore.status();
    $('save-status').textContent = info.persistent ? '已保存到本机' : '未保存到本机 · 请导出备份';
    $('save-status').classList.toggle('failed', !info.persistent);
    var mobileWarning = $('mobile-save-warning');
    if (mobileWarning) mobileWarning.classList.toggle('hidden', info.persistent);
    $('save-status').title = info.error || info.notice || '保存在当前浏览器和网址';
    $('player-storage-note').textContent = (info.notice ? info.notice + ' ' : '') +
      (info.persistent ? '已保存到本机。清除浏览器数据会删除本机存档，建议定期导出备份。' :
        '浏览器存储不可用，当前进度仅在本次打开期间保留。请导出存档备份。');
  }
  function updateChallengeHUD() {
    var run = challenge && challenge.snapshot();
    $('challenge-hud').textContent = !run || !run.started || run.cancelled ? '首次操作开始计时' :
      (run.finished ? '本次通关' : '本次挑战') + ' · ' + run.deaths + ' 次失败 · ' + formatTime(run.timeMs);
  }
  function updateHUD() {
    var lv = currentLevel();
    if (!lv) return;
    $('level-id').textContent = lv.id;
    $('mobile-level-id').textContent = lv.id;
    // 不在开局透露关卡主题或机关类型，只报章节和门号
    $('level-name').textContent = '第' + (CH_CN[chapterNo(lv)] || chapterNo(lv)) + '章 · 第 ' + lv.doorNo + ' 道门';
    $('progress').textContent = completedCount() + ' / ' + LEVELS.length;
    var d = save.deaths[lv.id] || 0;
    $('death-count').textContent = d;
    $('mobile-death-count').textContent = d;
    $('hint').textContent = d > 0 ? '再试一次，慢一点。' : '走到门前。';
    $('invert-badge').classList.toggle('show', !!(state.rt && state.rt.invert));
    $('mute-icon').textContent = save.muted ? '×' : '♪';
    $('btn-mute').title = save.muted ? '取消静音' : '静音';
    $('player-name').textContent = playerStore.active().nickname;
    updateStorageStatus();
    updateChallengeHUD();
  }

  function showCaption(kind) {
    var lv = currentLevel();
    if (!lv) return;
    $('cap-door').textContent = kind === 'door' ? '第 ' + lv.doorNo + ' 道门' : '第' + (CH_CN[chapterNo(lv)] || chapterNo(lv)) + '章 · 第 ' + lv.doorNo + ' 道门';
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
    }, kind === 'door' ? 800 : 1000);
  }

  function resetInput() {
    heldKeys.clear();
    touchPointers.clear();
    pendingRetry = false;
    state.input.left = false;
    state.input.right = false;
    state.input.jump = false;
    document.querySelectorAll('.touch-btn.active').forEach(function (b) {
      b.classList.remove('active');
    });
  }

  /* ── 关卡流程 ── */
  function startLevel(i, keepChallenge, transition) {
    if (!LEVELS.length) return;
    screenState = 'playing';
    document.body.dataset.screen = 'playing';
    $('app').inert = false;
    $('v2-shell').hidden = true;
    lastPaint = -Infinity;
    if (!keepChallenge) {
      if (challenge) challenge.cancel();
      challenge = window.OODPlayerStore.createChallenge({ levelId: LEVELS[clamp(i, 0, LEVELS.length - 1)].id });
    }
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
    if (!keepChallenge && transition !== 'stage') showCaption(transition);
    else { clearTimeout(state.captionTimer); $('caption').classList.remove('show'); }
    canvas.focus({preventScroll:true});
  }

  function restartLevel(manual) {
    if (state.ending) return;
    if (state.postFinale) {
      state.rt = CORE.createRuntime(currentLevel().postFinale);
      state.deathCounted = state.wonCounted = false;
      resetInput();
      return;
    }
    // 死亡已经计过；主动放弃仍在玩的这一条命才额外计一次失败。
    if (manual && state.rt && state.rt.status === 'playing' && challenge.snapshot().started) {
      challenge.failure();
    }
    startLevel(state.index, state.rt && state.rt.status !== 'won');
  }

  // Re-arm contacts already held at the moment the retry is accepted.
  // A tap released during the death animation still requests one restart,
  // but must not inject a phantom jump or direction into the new attempt.
  function restartFromHeldInput() {
    var keys = Array.from(heldKeys), pointers = Array.from(touchPointers.entries());
    restartLevel();
    keys.forEach(function(code) { heldKeys.add(code); });
    pointers.forEach(function(entry) { touchPointers.set(entry[0], entry[1]); });
    syncInput();
  }

  function markCompleted() {
    var lv = currentLevel();
    if (!save.completed[lv.id]) save.completed[lv.id] = true;
    if (state.index + 1 < LEVELS.length) {
      save.unlocked = Math.max(save.unlocked, state.index + 1);
      // 通关动画期间关闭页面，下一次也从新解锁的下一关继续。
      save.current = state.index + 1;
    }
    var run = challenge && challenge.finish();
    persist();
    if (run) {
      playerStore.recordRun(lv.id, run);
      syncScores();
    }
    updateHUD();
  }

  function countResult(rt) {
    if (rt.status === 'dead' && !state.deathCounted) {
      var id = currentLevel().id;
      save.deaths[id] = (save.deaths[id] || 0) + 1;
      if (!state.postFinale && challenge) challenge.failure();
      state.deathCounted = true;
      persist();
      updateHUD();
    } else if (rt.status === 'won' && !state.wonCounted) {
      state.wonCounted = true;
      if (!state.postFinale) markCompleted();
    }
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

  // BEGIN PROGRESSION POLICY
  function progressionKind(current, next, isFinale) {
    if (isFinale || !next) return 'finale';
    if ((current.chapter || 1) !== (next.chapter || 1)) return 'chapter';
    if (current.doorNo !== next.doorNo) return 'door';
    return 'stage';
  }
  function progressionDelay(kind) {
    return kind === 'stage' ? .32 : kind === 'door' ? .48 : 1.05;
  }
  // END PROGRESSION POLICY

  function advanceImmediately(kind) {
    // Carry direction only while it is physically held; never auto-jump
    // into a new room. The next run starts with real movement.
    var keys = Array.from(heldKeys).filter(function(code){ return inputKey(code) !== 'jump'; });
    var pointers = Array.from(touchPointers.entries()).filter(function(entry){ return entry[1] !== 'jump'; });
    startLevel(state.index + 1, false, kind);
    keys.forEach(function(code){ heldKeys.add(code); });
    pointers.forEach(function(entry){ touchPointers.set(entry[0],entry[1]); });
    syncInput();
    if (state.input.left || state.input.right) { challenge.start(); markPlayed(); }
  }

  // Ground travel drives footfalls. State resets with each Runtime, not
  // with the audio track, and never changes simulation or scoring.
  var foleyStates=new WeakMap();
  function foley(rt,before,dt){
    if(!rt.level||rt.level.mainlineEnding||rt.level.secondFinaleEnding||rt.status!=='playing')return;
    var p=rt.player, s=foleyStates.get(rt);
    if(!s){s={distance:0,air:0,lastPitCheck:-10,lastPit:-10};foleyStates.set(rt,s);}
    // Pit sound is sampled only for actual pit mechanics, independently of
    // whether the player is airborne. Avoid scanning all solids at 120 Hz.
    if(rt.pits&&rt.pits.length&&rt.time-s.lastPitCheck>=.075){
      s.lastPitCheck=rt.time;
      var area=rt.solidPlatforms().reduce(function(a,f){return a+(f.concealed?0:f.w*f.h);},0);
      if(s.area!==undefined&&area<s.area-10&&rt.time-s.lastPit>.22){s.lastPit=rt.time;audio.play('pit');}
      s.area=area;
    }
    if(rt.jetpack||rt.playerOrbit||rt.level.gridMovement||rt.portalTransit){s.distance=0;s.air=0;return;}
    if(!p.onGround){s.air+=dt;s.distance=0;return;}
    if(!before.ground&&s.air>.075){audio.play('land');s.distance=0;}
    s.air=0;
    var horizontal=rt.gravityAxis==='x';
    var dx=Math.abs(horizontal?p.y-before.y:p.x-before.x),speed=Math.abs(horizontal?p.vy||0:p.vx||0);
    if(dx>0&&dx<40&&speed>20){
      s.distance+=dx;
      if(s.distance>=32){s.distance%=32;audio.play('step');}
    }else if(speed<10)s.distance=0;
  }
  function tick(dt) {
    var rt = state.rt;
    if (!rt) return;

    if (rt.status === 'playing') {
      var before={x:rt.player.x,y:rt.player.y,ground:rt.player.onGround};
      rt.step(dt, state.input);
      drainSfx(rt);
      foley(rt,before,dt);
      countResult(rt);
      return;
    }

    rt.step(dt, { left: false, right: false, jump: false });
    drainSfx(rt);

    if (rt.status === 'dead') {
      countResult(rt);
      if (pendingRetry && rt.statusT >= 0.6) restartFromHeldInput();
      else if (!rt.level.retryOnInput && rt.statusT >= 0.72) restartLevel();
    } else if (rt.status === 'won') {
      countResult(rt);
      if (state.ending) return;
      var kind = progressionKind(currentLevel(), LEVELS[state.index + 1], state.postFinale || rt.level.postFinale);
      if (rt.statusT >= progressionDelay(kind)) {
        if (state.postFinale) {
          if (rt.level.mainlineEnding) {
            state.ending = true;
            state.paused = true;
            $('caption').classList.remove('show');
            $('hint').textContent = '主线通关 · To Be Continued… · 点击「选关」继续';
          } else {
            state.paused = true;
            buildMenu();
            $('menu').classList.remove('hidden');
            $('caption').classList.remove('show');
          }
        } else if (rt.level.postFinale) {
          state.rt = CORE.createRuntime(rt.level.postFinale);
          if (rt.level.postFinale.secondFinaleEnding) state.rt.transitionOrigin = rt;
          state.postFinale = true;
          state.wonCounted = state.deathCounted = false;
          resetInput();
          $('hint').textContent = rt.level.postFinale.mainlineEnding ? '……' :
            rt.level.postFinale.secondFinaleEnding ? '← → 移动 · 空格跳跃' : '走到景色门前。';
        } else if (kind === 'stage' || kind === 'door') advanceImmediately(kind);
        else if (state.index + 1 < LEVELS.length) showScreen('victory');
        else showEnding();
      }
    }
  }

  // Fixed composition: never follow the player or change horizontal framing.
  // Wide opening rooms may crop only the decorative top/bottom of the world.
  // BEGIN VIEW FIT
  function fitView(width, height, ratio, touchSize, opening, playerX, previousLeft, desktop) {
    var viewWidth = 960;
    var viewHeight = opening && !desktop ? Math.max(360, Math.min(540, 960 * height / width)) : 540;
    var top = opening && !desktop ? Math.max(0, Math.min(540-viewHeight,360-viewHeight*.73)) : 0;
    var scale = Math.min(width / viewWidth, height / viewHeight);
    return {left:0,top:top,viewWidth:viewWidth,viewHeight:viewHeight,
      x:(width-viewWidth*scale)/2,y:(height-viewHeight*scale)/2,
      drawWidth:viewWidth*scale,drawHeight:viewHeight*scale,playHeight:height,scale:scale};
  }
  function renderRatio(width,height,dpr,mobile){
    return Math.min(dpr||1,mobile?1.5:2,Math.sqrt((mobile?950000:1600000)/Math.max(1,width*height)));
  }
  // END VIEW FIT

  function draw() {
    var rt = state.rt;
    if (!rt) return;
    var bounds = canvas.getBoundingClientRect();
    var mobile = window.OODMobile.isTouch();
    var opening = !state.postFinale && !!(window.OODHD && window.OODHD.eligible(rt));
    var ratio = renderRatio(bounds.width,bounds.height,window.devicePixelRatio,mobile);
    var width = Math.max(1, Math.round(bounds.width * ratio));
    var height = Math.max(1, Math.round(bounds.height * ratio));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    var view = fitView(width,height,ratio,0,opening,0,null,!mobile);
    if (opening) {
      // Draw vectors and the existing full-size illustrated backdrop directly
      // into device pixels. No 960x540 raster intermediate in the pilot.
      window.OODHD.draw(displayContext, rt, view, width, height, ratio, 0, 0);
    } else {
      // All remaining rooms, including finales, paint directly in display pixels.
      RENDER.drawHD(displayContext, rt, rt.time, view, width, height);
    }
    var badge = $('invert-badge');
    if (badge.classList.contains('show') !== !!rt.invert) {
      badge.classList.toggle('show', !!rt.invert);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    audio.pump(now, state.paused&&screenState==='playing'?'pause':screenState);
    if (!state.last) state.last = now;
    var dt = (now - state.last) / 1000;
    state.last = now;
    if (dt > 0.25) dt = 0.25;
    if (!state.paused && state.rt) {
      state.acc += dt;
      var guard = 0;
      while (state.acc >= STEP && guard < 10) {
        state.acc -= STEP;
        tick(STEP);
        guard++;
        if (state.paused) { state.acc = 0; break; }
      }
      if (guard >= 10) state.acc = 0;
    }
    // Keep the existing 120 Hz simulation. On high-refresh displays avoid
    // painting an identical static room more than ~60 times per second.
    if (screenState === 'playing' && now-lastPaint >= 15.2) { draw(); lastPaint=now; }
    if (now - lastChallengeHUD >= 100) {
      updateChallengeHUD();
      lastChallengeHUD = now;
    }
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

  function openMenu() { showScreen('chapters'); }
  function closeMenu() { showScreen('home'); }

  /* ── 本机身份、存档和榜单（不改变关卡运行时） ── */
  function message(text, error) {
    $('player-message').textContent = text || '';
    $('player-message').classList.toggle('error', !!error);
  }
  function openFeature(id) {
    if (featureDialog) closeFeature();
    featureWasPaused = state.paused;
    featureReturnFocus = document.activeElement;
    featureDialog = $(id);
    state.paused = true;
    resetInput();
    featureDialog.classList.remove('hidden');
    if (id === 'player-dialog') {
      message('');
      renderProfiles();
      $('btn-close-player').focus();
    } else {
      $('ranking-level').value = currentLevel().id;
      renderRanking();
      $('btn-close-ranking').focus();
    }
  }
  function closeFeature() {
    if (!featureDialog) return;
    featureDialog.classList.add('hidden');
    featureDialog = null;
    rankingSequence++;
    state.paused = screenState !== 'playing' || featureWasPaused || state.ending;
    state.last = 0;
    state.acc = 0;
    resetInput();
    if (featureReturnFocus && featureReturnFocus.isConnected) featureReturnFocus.focus({ preventScroll: true });
  }
  function confirmAbandon() {
    var run = challenge && challenge.snapshot();
    return !run || !run.started || run.finished || run.cancelled ||
      window.confirm('切换后会结束本次未完成的挑战；已经保存的进度和最佳成绩会保留。继续吗？');
  }
  function resumeProfile() {
    save = playerStore.progress();
    var wasOpen = !!featureDialog;
    audio.setMuted(save.muted);
    showScreen('home');
    if (wasOpen) {
      state.paused = true;
      featureWasPaused = true;
    }
    renderProfiles();
    syncScores();
  }
  function renderProfiles() {
    var profile = playerStore.active();
    $('profile-name').textContent = profile.nickname;
    $('profile-id').textContent = 'ID · ' + profile.id;
    $('profile-progress').textContent = '已过 ' + completedCount() + ' / ' + LEVELS.length + ' 关 · 累计死亡 ' + totalDeaths() + ' 次';
    $('rename-name').value = profile.nickname;
    $('profile-list').replaceChildren();
    playerStore.profiles().forEach(function (p) {
      var button = document.createElement('button');
      button.className = 'profile-choice' + (p.id === profile.id ? ' active' : '');
      button.dataset.profileId = p.id;
      var label = document.createElement('span');
      label.textContent = p.nickname;
      var id = document.createElement('small');
      id.textContent = p.id;
      label.appendChild(id);
      var action = document.createElement('em');
      action.textContent = p.id === profile.id ? '当前玩家' : '切换';
      button.append(label, action);
      button.addEventListener('click', function () {
        if (p.id === playerStore.active().id || !confirmAbandon()) return;
        persist();
        playerStore.selectProfile(p.id);
        resumeProfile();
        clearImport();
        message('已切换玩家。');
      });
      $('profile-list').appendChild(button);
    });
    updateHUD();
  }
  function bestCard(label, run, kind) {
    var card = document.createElement('div');
    card.className = 'best-card';
    var title = document.createElement('span');
    title.textContent = label;
    var value = document.createElement('strong');
    value.textContent = run ? (kind === 'deaths' ? run.deaths + ' 次' : formatTime(run.timeMs)) : '暂无成绩';
    var paired = document.createElement('small');
    paired.textContent = run ? (kind === 'deaths' ? '同次通关 · ' + formatTime(run.timeMs) : '同次通关 · ' + run.deaths + ' 次失败') :
      (save.completed[$('ranking-level').value] ? '已通过；完成一次新挑战可记录成绩' : '通关后记录');
    card.append(title, value, paired);
    return card;
  }
  async function renderRanking() {
    var sequence = ++rankingSequence;
    var id = $('ranking-level').value;
    var kind = rankingKind;
    var profileId = playerStore.active().id;
    var publicScope = $('ranking-scope').value === 'public';
    var best = playerStore.best(id);
    $('my-best').replaceChildren(bestCard('我的最佳 · 死亡次数', best.deaths, 'deaths'), bestCard('我的最佳 · 通关时间', best.time, 'time'));
    ['deaths', 'time'].forEach(function (kind) {
      $('tab-' + kind).classList.toggle('selected', rankingKind === kind);
      $('tab-' + kind).setAttribute('aria-selected', String(rankingKind === kind));
    });
    $('ranking-results').setAttribute('aria-labelledby', 'tab-' + rankingKind);
    $('ranking-sync-status').textContent = sharedBoard.status().message;
    $('ranking-sync-status').classList.toggle('failed', sharedBoard.status().state === 'failed');
    $('ranking-mine').textContent = '';
    $('ranking-empty').textContent = publicScope ? '正在读取公网榜…' : '本关还没有本机通关成绩。完成一次挑战后记录。';
    $('ranking-rows').replaceChildren();
    $('ranking-empty').classList.remove('hidden');
    var rows;
    if (publicScope) {
      await syncScores();
      try {
        var result = await sharedBoard.leaderboard(id, kind, profileId);
        if (sequence !== rankingSequence || profileId !== playerStore.active().id) return;
        rows = result.rows;
        $('ranking-empty').textContent = '本关还没有公网成绩。完成一次挑战并同步后就会上榜。';
        $('ranking-mine').textContent = result.mine ? '我的公网名次 · 第 ' + result.mine.rank + ' 名（本榜共 ' + result.total + ' 位玩家）' :
          '当前玩家暂无本关公网成绩。';
      } catch (error) {
        if (sequence !== rankingSequence) return;
        $('ranking-empty').textContent = '公网榜读取失败：' + error.message + '。可重试，或切换本机榜查看已保存成绩。';
        return;
      }
    } else rows = playerStore.leaderboard(id, kind);
    if (sequence !== rankingSequence) return;
    $('ranking-empty').classList.toggle('hidden', !!rows.length);
    $('ranking-rows').replaceChildren();
    rows.forEach(function (row) {
      var tr = document.createElement('tr');
      if (row.isMe) tr.className = 'me';
      [row.rank, row.nickname, row.deaths, formatTime(row.timeMs)].forEach(function (value, index) {
        var td = document.createElement('td');
        td.textContent = value;
        if (index === 1) {
          td.title = 'ID · ' + row.id;
          if (row.isMe) {
            var tag = document.createElement('span');
            tag.className = 'me-tag';
            tag.textContent = '我';
            td.appendChild(tag);
          }
        }
        tr.appendChild(td);
      });
      $('ranking-rows').appendChild(tr);
    });
  }
  function clearImport() {
    importSequence++;
    pendingImport = null;
    $('import-preview').classList.add('hidden');
    $('import-file').value = '';
  }
  function editable(target) {
    return target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
  }

  /* ── 输入 ── */
  function inputKey(code) {
    if (code === 'ArrowLeft' || code === 'KeyA') return 'left';
    if (code === 'ArrowRight' || code === 'KeyD') return 'right';
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') return 'jump';
    return null;
  }
  function syncInput() {
    state.input.left = state.input.right = state.input.jump = false;
    heldKeys.forEach(function (code) {
      var key = inputKey(code);
      if (key) state.input[key] = true;
    });
    touchPointers.forEach(function (key) { if (key) state.input[key] = true; });
    document.querySelectorAll('.touch-btn').forEach(function (btn) {
      var pressed = false;
      touchPointers.forEach(function (key) { if (key === btn.dataset.key) pressed = true; });
      btn.classList.toggle('active', pressed);
    });
  }
  function queueRetry() {
    if (!state.rt || !state.rt.level.retryOnInput || state.rt.status !== 'dead') return;
    pendingRetry = true;
    if (state.rt.statusT >= 0.6) restartFromHeldInput();
  }
  function keyDown(e) {
    var code = e.code;
    if (featureDialog) {
      if (code === 'Escape') { e.preventDefault(); closeFeature(); }
      if (code === 'Tab') {
        var focusable = Array.from(featureDialog.querySelectorAll('button:not(:disabled), input, select, [tabindex="0"]')).filter(function (el) { return el.getClientRects().length; });
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (e.isComposing || editable(e.target)) return;
    if (e.target && e.target.tagName === 'BUTTON' && (code === 'Space' || code === 'Enter')) return;
    var menuOpen = !$('menu').classList.contains('hidden');
    var endingOpen = !$('ending').classList.contains('hidden');
    if (screenState !== 'playing') {
      if (code === 'Escape') { e.preventDefault(); if (screenState === 'pause') resumeGame(); else $('v2-back').click(); }
      return;
    }
    if (code === 'Escape') {
      e.preventDefault();
      if (endingOpen || state.ending) { showScreen('chapters'); return; }
      showScreen('pause');
      return;
    }
    if (code === 'KeyM') {
      toggleMute();
      return;
    }
    if (state.paused) return;
    if (code === 'KeyR') {
      if (!menuOpen && !endingOpen) {
        audio.unlock();
        if (!e.repeat) restartLevel(true);
      }
      return;
    }
    if (menuOpen || endingOpen || state.paused || !state.rt) return;
    if (inputKey(code)) {
      e.preventDefault();
      audio.unlock();
      if (state.rt.status === 'dead') {
        if (!state.rt.level.retryOnInput) return;
        var fresh = !e.repeat && !heldKeys.has(code);
        heldKeys.add(code); syncInput();
        if (fresh) queueRetry();
        return;
      }
      if (!state.postFinale && state.rt.status === 'playing') { challenge.start(); markPlayed(); }
      heldKeys.add(code);
      syncInput();
    }
  }
  function keyUp(e) {
    heldKeys.delete(e.code);
    syncInput();
  }

  // BEGIN THUMB ROCKER
  // Keep a digital left/right mapping: no analog acceleration or jump changes.
  // A captured thumb can glide over the seam and slightly past the visual pad.
  function rockerDirection(rect, x, y, previous) {
    var tolerance = Math.max(14, Math.min(24, rect.height * .32));
    if (x < rect.left - tolerance || x > rect.right + tolerance ||
        y < rect.top - tolerance || y > rect.bottom + tolerance) return null;
    var midpoint = (rect.left + rect.right) / 2;
    if (Math.abs(x - midpoint) <= 3 && (previous === 'left' || previous === 'right')) return previous;
    return x < midpoint ? 'left' : 'right';
  }
  // END THUMB ROCKER
  function setupTouch() {
    var pad = document.querySelector('#touch .touch-pad');
    document.querySelectorAll('.touch-btn').forEach(function (btn) {
      var key = btn.getAttribute('data-key');
      function down(e, touchId) {
        e.preventDefault();
        if (screenState !== 'playing' || state.paused || state.ending || !state.rt) return;
        if (state.rt.status === 'dead' && !state.rt.level.retryOnInput) return;
        audio.unlock();
        if (!state.postFinale && state.rt.status === 'playing') { challenge.start(); markPlayed(); }
        touchPointers.set(touchId === undefined ? e.pointerId : touchId, key);
        syncInput();
        if (btn.setPointerCapture && e.pointerId !== undefined) {
          try { btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        }
        if (state.rt.status === 'dead') queueRetry();
      }
      function up(e, touchId) {
        if (e) e.preventDefault();
        touchPointers.delete(touchId === undefined ? e.pointerId : touchId);
        syncInput();
      }
      function slide(id, x, y) {
        if (key === 'jump' || !touchPointers.has(id)) return;
        var next = rockerDirection(pad.getBoundingClientRect(), x, y, touchPointers.get(id));
        if (touchPointers.get(id) !== next) {
          touchPointers.set(id, next);
          syncInput();
        }
      }
      if (window.PointerEvent) {
        btn.addEventListener('pointermove', function (e) { slide(e.pointerId, e.clientX, e.clientY); });
        btn.addEventListener('pointerdown', down);
        btn.addEventListener('pointerup', up);
        btn.addEventListener('pointercancel', up);
        btn.addEventListener('lostpointercapture', up);
      } else {
        btn.addEventListener('touchmove', function (e) {
          Array.from(e.changedTouches).forEach(function (t) { slide('touch-' + t.identifier, t.clientX, t.clientY); });
        }, { passive: true });
        btn.addEventListener('touchstart', function (e) {
          Array.from(e.changedTouches).forEach(function (touch) { down(e, 'touch-' + touch.identifier); });
        }, { passive: false });
        ['touchend', 'touchcancel'].forEach(function (type) {
          btn.addEventListener(type, function (e) {
            Array.from(e.changedTouches).forEach(function (touch) { up(e, 'touch-' + touch.identifier); });
          }, { passive: false });
        });
      }
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    document.getElementById('stage').addEventListener('touchmove', function (e) {
      if (e.target.closest('.overlay')) return;
      e.preventDefault();
    }, { passive: false });
  }

  function toggleMute() {
    save.muted = !save.muted;
    audio.setMuted(save.muted);
    if (!save.muted) { audio.unlock(); audio.play('key'); }
    persist();
    updateHUD();
  }

  /* ── 绑定 ── */
  document.addEventListener('pointerdown',function(){if(!save.muted||musicEnabled) audio.unlock();},{capture:true,passive:true});
  document.addEventListener('touchend',function(){if(!save.muted||musicEnabled) audio.unlock();},{capture:true,passive:true});
  document.addEventListener('keydown',function(){if(!save.muted||musicEnabled) audio.unlock();},{capture:true});
  document.addEventListener('keydown', keyDown, { passive: false });
  document.addEventListener('keyup', keyUp);
  window.addEventListener('blur', function () { resetInput(); if (screenState === 'playing') showScreen('pause'); });
  document.addEventListener('visibilitychange', function () {
    state.last = 0;
    state.acc = 0;
    if (document.hidden) resetInput();
    audio.pump(performance.now(),screenState);
  });

  $('btn-restart').addEventListener('click', function () {
    audio.unlock();
    if (state.paused || featureDialog) return;
    restartLevel(true);
  });
  $('btn-menu').addEventListener('click', function () {
    audio.unlock();
    openMenu();
  });
  $('btn-close-menu').addEventListener('click', closeMenu);
  $('btn-close-menu-2').addEventListener('click', closeMenu);
  $('btn-mute').addEventListener('click', toggleMute);
  $('btn-reset-progress').addEventListener('click', function () {
    if (!window.confirm('确定清空当前玩家的关卡进度、死亡计数和最佳成绩吗？其他玩家的存档会保留。')) return;
    save = playerStore.resetProgress();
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
  $('btn-player').addEventListener('click', function () { openFeature('player-dialog'); });
  $('btn-ranking').addEventListener('click', function () { openFeature('ranking-dialog'); });
  $('btn-close-player').addEventListener('click', closeFeature);
  $('btn-close-ranking').addEventListener('click', closeFeature);
  ['player-dialog', 'ranking-dialog'].forEach(function (id) {
    $(id).addEventListener('click', function (e) { if (e.target === $(id)) closeFeature(); });
  });
  $('rename-form').addEventListener('submit', function (e) {
    e.preventDefault();
    try {
      playerStore.renameProfile($('rename-name').value);
      renderProfiles();
      syncScores();
      message('昵称已更新。');
    } catch (err) { message(err.message, true); }
  });
  $('create-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!confirmAbandon()) return;
    try {
      persist();
      playerStore.createProfile($('create-name').value);
      resumeProfile();
      $('create-name').value = '';
      clearImport();
      message('已创建独立玩家。');
    } catch (err) { message(err.message, true); }
  });
  $('btn-export').addEventListener('click', function () {
    try {
      persist();
      var blob = new Blob([playerStore.exportProfile()], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'only-one-door-' + playerStore.active().id + '.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
      message('已发起存档下载，请保留该 JSON 文件。');
    } catch (err) { message(err.message, true); }
  });
  $('import-file').addEventListener('change', async function () {
    var file = $('import-file').files[0];
    clearImport();
    var sequence = importSequence;
    if (!file) return;
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('存档文件超过 2 MB。');
      var text = await file.text();
      if (sequence !== importSequence) return;
      var preview = playerStore.inspectImport(text);
      pendingImport = text;
      $('import-summary').textContent = '玩家：' + preview.nickname + ' · ID：' + preview.id + '。' +
        (preview.merge ? '将合并这个玩家已有的进度与最佳成绩。' : '将添加为独立玩家。') + '导入后切换到该玩家。';
      $('import-preview').classList.remove('hidden');
      message('请核对存档后确认导入。');
    } catch (err) { if (sequence === importSequence) message('导入失败：' + err.message, true); }
  });
  $('btn-import-confirm').addEventListener('click', function () {
    if (!pendingImport || !confirmAbandon()) return;
    try {
      persist();
      playerStore.importProfile(pendingImport);
      resumeProfile();
      clearImport();
      message('存档已导入。');
    } catch (err) { message('导入失败：' + err.message, true); }
  });
  $('btn-import-cancel').addEventListener('click', function () { clearImport(); message('已取消导入。'); });
  LEVELS.forEach(function (lv) {
    var option = document.createElement('option');
    option.value = lv.id;
    option.textContent = lv.id + ' · 第' + (CH_CN[chapterNo(lv)] || chapterNo(lv)) + '章 · 第 ' + lv.doorNo + ' 道门';
    $('ranking-level').appendChild(option);
  });
  $('ranking-level').addEventListener('change', renderRanking);
  if (previewOnly) {
    $('ranking-scope').value = 'local';
    $('ranking-scope').querySelector('option[value=public]').disabled = true;
  }
  $('ranking-scope').addEventListener('change', renderRanking);
  $('btn-ranking-refresh').addEventListener('click', async function () {
    await sharedBoard.sync(true);
    if (featureDialog === $('ranking-dialog')) renderRanking();
  });
  window.addEventListener('online', function () {
    sharedBoard.sync(true).then(function () {
      if (featureDialog === $('ranking-dialog')) renderRanking();
    });
  });
  // Retry after temporary network failures without blocking the game loop.
  setInterval(function () {
    if (sharedBoard.status().state === 'failed' && navigator.onLine) syncScores();
  }, 60000);
  ['deaths', 'time'].forEach(function (kind) {
    $('tab-' + kind).addEventListener('click', function () { rankingKind = kind; renderRanking(); });
  });
  setupTouch();

  if (!LEVELS.length) {
    document.body.innerHTML = '<p style="color:#fff;font:16px sans-serif;padding:40px">关卡数据没有加载成功。</p>';
    return;
  }

  audio.setMuted(save.muted);
  updateHUD();
  showScreen('home');
  if (window.OODMobile) window.OODMobile.attach({
    inGame: function () { return screenState === 'playing'; },
    openPause: function () { showScreen('pause'); },
    isPaused: function () { return state.paused; },
    pause: function () { state.paused = true; },
    resume: function () { if (screenState === 'playing' && !state.ending && !featureDialog &&
      $('menu').classList.contains('hidden')) state.paused = false;
      state.last = 0; state.acc = 0; },
    resetInput: resetInput,
    isMuted: function () { return save.muted; },
    toggleMute: toggleMute,
    openLevels: openMenu,
    openRanking: function () { openFeature('ranking-dialog'); },
    openPlayer: function () { openFeature('player-dialog'); }
  });
  syncScores();
  requestAnimationFrame(frame);
  if (window.OODBoot) window.OODBoot.ready();

  // 调试/自动化验收用的小接口（不影响正常玩法）
  window.__OOD__ = {
    levels: LEVELS,
    get state() { return state; },
    get runtime() { return state.rt; },
    get save() { return save; },
    get playerStore() { return playerStore; },
    get sharedBoard() { return sharedBoard; },
    get challenge() { return challenge && challenge.snapshot(); },
    startLevel: startLevel,
    restart: restartLevel
  };
})();

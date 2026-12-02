/* 真实浏览器端到端验收：CDP 注入键盘事件，验证前 5 关可玩、死亡可重开 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..', 'outputs');
const PORT = 8765;
const CDP_PORT = 9333;
const PROFILE = '/tmp/ood-e2e-profile';

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png' };

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
  const server = await serve();
  fs.rmSync(PROFILE, { recursive: true, force: true });
  const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--remote-debugging-port=' + CDP_PORT,
    '--user-data-dir=' + PROFILE,
    '--window-size=1200,820',
    'http://127.0.0.1:' + PORT + '/index.html'
  ], { stdio: ['ignore', 'ignore', 'ignore'] });

  let targets = null;
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch('http://127.0.0.1:' + CDP_PORT + '/json/list');
      targets = await r.json();
      if (targets.some(t => t.type === 'page' && t.url.includes('index.html'))) break;
    } catch (e) { /* not ready */ }
    await sleep(200);
  }
  const page = targets && targets.find(t => t.type === 'page' && t.url.includes('index.html'));
  if (!page) throw new Error('no page target');

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let msgId = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description || ''));
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push(msg.params.args.map(a => a.value || a.description).join(' '));
    }
  };
  function send(method, params) {
    msgId++;
    const id = msgId;
    ws.send(JSON.stringify({ id, method, params: params || {} }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  }
  async function evaluate(expr) {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
    return r.result.value;
  }
  async function shot(name) {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('/tmp/' + name, Buffer.from(r.data, 'base64'));
  }
  async function key(type, code, key, vk) {
    await send('Input.dispatchKeyEvent', {
      type, code, key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk
    });
  }
  async function state() {
    return evaluate(`(() => {
      const o = window.__OOD__;
      if (!o || !o.runtime) return null;
      const r = o.runtime;
      const lv = o.levels[o.state.index];
      return {
        idx: o.state.index, id: lv.id, status: r.status,
        x: +r.player.x.toFixed(1), y: +r.player.y.toFixed(1),
        deaths: o.save.deaths[lv.id] || 0, unlocked: o.save.unlocked,
        completed: !!o.save.completed[lv.id], invert: r.invert
      };
    })()`);
  }

  await send('Runtime.enable');
  await send('Page.enable');
  for (let i = 0; i < 50; i++) {
    if (await evaluate('!!(window.__OOD__ && __OOD__.runtime)')) break;
    await sleep(100);
  }
  await evaluate('localStorage.clear(); __OOD__.startLevel(0);');
  await sleep(900);
  await shot('ood-1-1-1-start.png');
  const results = [];

  let currentDir = null;
  async function setDir(dir) {
    if (dir === currentDir) return;
    if (currentDir === 'left') await key('keyUp', 'ArrowLeft', 'ArrowLeft', 37);
    if (currentDir === 'right') await key('keyUp', 'ArrowRight', 'ArrowRight', 39);
    currentDir = dir;
    if (dir === 'left') await key('keyDown', 'ArrowLeft', 'ArrowLeft', 37);
    if (dir === 'right') await key('keyDown', 'ArrowRight', 'ArrowRight', 39);
  }
  async function releaseDir() {
    if (currentDir === 'left') await key('keyUp', 'ArrowLeft', 'ArrowLeft', 37);
    if (currentDir === 'right') await key('keyUp', 'ArrowRight', 'ArrowRight', 39);
    currentDir = null;
  }
  async function doJump(hold) {
    await key('keyDown', 'Space', ' ', 32);
    await sleep(hold || 420);
    await key('keyUp', 'Space', ' ', 32);
  }
  async function playPlan(plan) {
    await setDir(plan.dir || 'right');
    for (const ph of plan.phases) {
      if (ph.dir) await setDir(ph.dir);
      if (ph.untilX !== undefined) {
        const dir = ph.dir || plan.dir || 'right';
        const t0 = Date.now();
        while (Date.now() - t0 < 9000) {
          const s = await state();
          if (s.status !== 'playing') return { won: s.status === 'won', s };
          if ((dir === 'right' && s.x >= ph.untilX) || (dir === 'left' && s.x <= ph.untilX)) break;
          await sleep(20);
        }
      }
      if (ph.wait) {
        const resumeDir = currentDir;
        if (ph.stop) await releaseDir();
        await sleep(ph.wait);
        if (ph.stop) await setDir(resumeDir);
      }
      if (ph.jump) {
        await doJump(ph.hold || 420);
        if (!shotTaken && plan.id === '1-1-1') { await shot('ood-e2e-jump.png'); shotTaken = true; }
      }
    }
    const t0 = Date.now();
    while (Date.now() - t0 < 10000) {
      const s = await state();
      if (s.status === 'won') return { won: true, s };
      if (s.status === 'dead') return { won: false, s };
      await sleep(28);
    }
    return { won: false, s: await state() };
  }

  async function playInputRoute() {
    const won = await evaluate(`new Promise((resolve) => {
      const r = __OOD__.runtime, step = r.step, held = {};
      let phase = 0, elapsed = 0;
      const timeout = setTimeout(() => { r.step = step; resolve(false); }, 12000);
      r.step = function(dt, input) {
        const p = r.level.route[phase];
        const desired = { left: p?.run === 'left', right: p?.run === 'right',
          jump: !!p?.jump || (p?.jumpFor !== undefined && elapsed < p.jumpFor) };
        for (const [name, code] of Object.entries({ left: 'ArrowLeft', right: 'ArrowRight', jump: 'Space' })) {
          if (!!held[name] !== !!desired[name]) {
            document.dispatchEvent(new KeyboardEvent(desired[name] ? 'keydown' : 'keyup', { code, cancelable: true }));
            held[name] = desired[name];
          }
        }
        step.call(r, dt, input);
        elapsed += dt;
        if (p && (elapsed >= p.for || (p.dir === 'left' ? r.player.x <= p.untilX : r.player.x >= p.untilX))) {
          phase++; elapsed = 0;
        }
        if (r.status !== 'playing') {
          clearTimeout(timeout);
          r.step = step;
          for (const code of ['ArrowLeft', 'ArrowRight', 'Space']) {
            document.dispatchEvent(new KeyboardEvent('keyup', { code }));
          }
          resolve(r.status === 'won');
        }
      };
    })`);
    return { won, s: await state() };
  }

  const plans = [
    { id: '1-1-1', inputRoute: true },
    { id: '1-1-2', inputRoute: true },
    { id: '1-1-3', inputRoute: true },
    { id: '1-1-4', inputRoute: true },
    { id: '1-1-5', inputRoute: true },
    { id: '1-2-1', inputRoute: true },
    { id: '1-2-2', inputRoute: true },
    { id: '1-2-3', inputRoute: true },
    { id: '1-2-4', inputRoute: true },
    { id: '1-2-5', inputRoute: true },
    { id: '1-3-1', inputRoute: true },
    { id: '1-3-2', inputRoute: true },
    { id: '1-3-3', inputRoute: true },
    { id: '1-3-4', inputRoute: true },
    { id: '1-3-5', inputRoute: true }
  ];

  let shotTaken = false;
  for (const plan of plans) {
    const before = await state();
    if (before.id !== plan.id) {
      for (let i = 0; i < 40 && (await state()).id !== plan.id; i++) await sleep(100);
    }
    if (!plan.inputRoute) await setDir(plan.dir || 'right');
    const res = plan.inputRoute ? await playInputRoute() : await playPlan(plan);
    await releaseDir();
    if (res.won) {
      await sleep(120);
      const s = await state();
      results.push({ id: plan.id, ok: true, completed: s.completed, unlocked: s.unlocked });
      await shot('ood-e2e-won-' + plan.id + '.png');
      await sleep(1150);
    } else {
      results.push({ id: plan.id, ok: false, reason: res.s.status, at: res.s });
      await shot('ood-e2e-fail-' + plan.id + '.png');
      // 从当前关卡重开，避免后续全乱
      await evaluate('__OOD__.startLevel(' + (res.s.idx + 1) + ');');
      await sleep(300);
    }
  }

  // 死亡/重开验证
  await evaluate('__OOD__.startLevel(0);');
  await sleep(200);
  await key('keyDown', 'ArrowRight', 'ArrowRight', 39);
  let dead = null;
  const td = Date.now();
  while (Date.now() - td < 8000) {
    const s = await state();
    if (s.status === 'dead') { dead = s; break; }
    await sleep(50);
  }
  await key('keyUp', 'ArrowRight', 'ArrowRight', 39);
  if (dead) {
    await shot('ood-e2e-death.png');
    await sleep(1100);
    const waiting = await state();
    await key('keyDown', 'KeyW', 'w', 87);
    await key('keyUp', 'KeyW', 'w', 87);
    await sleep(100);
    const after = await state();
    const resetPit = await evaluate('__OOD__.runtime.pits[0].enabled');
    results.push({ id: 'death-loop', ok: waiting.status === 'dead' && after.status === 'playing' &&
      after.idx === 0 && after.deaths >= 1 && !resetPit, dead, waiting, after });
  } else {
    results.push({ id: 'death-loop', ok: false, reason: 'never died' });
  }

  // 选关弹层存在性
  const menu = await evaluate(`(() => {
    document.getElementById('btn-menu').click();
    const open = !document.getElementById('menu').classList.contains('hidden');
    const btns = document.querySelectorAll('.level-btn').length;
    const locked = document.querySelectorAll('.level-btn:disabled').length;
    document.getElementById('btn-close-menu').click();
    return { open, btns, locked };
  })()`);
  results.push({ id: 'menu', ok: menu.open && menu.btns === 222, menu });

  // 章节切换：每章抽一关实际创建运行时
  const chapters = await evaluate(`(() => {
    const ids = ['1-1-1', '1-16-5', '2-1-1', '2-10-5', '2-14-final', '3-1-5', '3-8-final', '3-16-5'];
    return ids.map(function (id) {
      const i = __OOD__.levels.findIndex(function (l) { return l.id === id; });
      __OOD__.startLevel(i);
      return { id: id, idx: i, ok: !!__OOD__.runtime && __OOD__.levels[i].id === id };
    });
  })()`);
  results.push({ id: 'chapters', ok: chapters.every(function (c) { return c.ok; }), chapters });
  await sleep(300);
  await shot('ood-chapter3-3-1-5.png');

  // 第二、三章抽样实机通关（含重力翻转关）
  const samples = [];
  const samplePlans = [
    { id: '2-1-1', inputRoute: true },
    { id: '2-10-1', inputRoute: true },
    { id: '3-1-1', inputRoute: true }
  ];
  for (const sp of samplePlans) {
    const idx = await evaluate(`__OOD__.levels.findIndex(function (l) { return l.id === '${sp.id}'; })`);
    await evaluate(`__OOD__.startLevel(${idx});`);
    await sleep(300);
    const res = sp.inputRoute ? await playInputRoute() : await playPlan(sp);
    await releaseDir();
    samples.push({ id: sp.id, ok: res.won, at: res.s });
    await sleep(300);
  }
  results.push({ id: 'chapter-samples', ok: samples.every(function (s) { return s.ok; }), samples });

  // 触屏虚拟按键：pointerdown 应直接写入输入状态并让角色移动
  await evaluate('__OOD__.startLevel(0);');
  await sleep(250);
  const touchStartX = await evaluate('__OOD__.runtime.player.x');
  const touchDown = await evaluate(`(() => {
    const btn = document.querySelector('.touch-btn[data-key="right"]');
    btn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7, pointerType: 'touch' }));
    return { right: __OOD__.state.input.right, active: btn.classList.contains('active') };
  })()`);
  await sleep(420);
  const touchMoved = await evaluate('({ x: +__OOD__.runtime.player.x.toFixed(1), input: __OOD__.state.input.right })');
  const touchUp = await evaluate(`(() => {
    const btn = document.querySelector('.touch-btn[data-key="right"]');
    btn.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, pointerType: 'touch' }));
    return { right: __OOD__.state.input.right };
  })()`);
  results.push({
    id: 'touch',
    ok: touchDown.right && touchDown.active && touchMoved.x > touchStartX + 20 && !touchUp.right,
    touchDown, touchMoved, touchUp
  });

  await shot('ood-e2e-final.png');
  console.log(JSON.stringify({ results, errors, menu }, null, 2));
  if (results.some(r => !r.ok) || errors.length) process.exitCode = 1;
  ws.close();
  chrome.kill('SIGKILL');
  server.close();
}

main().catch((e) => { console.error('E2E FAILED', e); process.exit(1); });

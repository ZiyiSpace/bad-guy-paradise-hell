const fs = await import('node:fs/promises');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const session=JSON.parse(await fs.readFile('/tmp/poki-browser-session.json','utf8')
  .catch(()=>'{"taskSpaceId":13,"local":"p2"}'));
const p = (await taskSpace(session.taskSpaceId)).page(session.local);
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled', { cacheDisabled: true });
await p.reload();
await p.waitForFunction(() => window.__OOD__, undefined, { timeout: 10000 });
const load = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const helpers = { input: await load('route-input'), condition: await load('route-condition') };
const keys = { left: ['ArrowLeft', 37], right: ['ArrowRight', 39], jump: ['Space', 32] };
const send = async (name, down) => {
  const [code, n] = keys[name];
  await p.cdp('Input.dispatchKeyEvent', { type: down ? 'keyDown' : 'keyUp', code,
    key: code === 'Space' ? ' ' : code, windowsVirtualKeyCode: n, nativeVirtualKeyCode: n });
};
const config = JSON.parse(await fs.readFile('/tmp/poki-third-local-browser.json', 'utf8')
  .catch(() => '{"ids":["3-1-4","3-1-5"]}'));
for (const id of config.ids) {
  for (const name of Object.keys(keys)) await send(name, false);
  await p.evaluate(id => __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === id)), id);
  await p.click('loc=css:canvas', { label: 'play measured third map stage' });
  await p.evaluate(({ id, helpers, jumpLeadX }) => {
    __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === id));
    const inputFor = (0, eval)('(' + helpers.input + ')');
    const done = (0, eval)('(' + helpers.condition + ')');
    const log = window.thirdMeasuredCheck = { id, phase: 0, elapsed: 0, lastTime: 0,
      frames: [], images: {}, inputAudit: [] };
    const audit = e => log.inputAudit.push({ type: e.type, code: e.code, trusted: e.isTrusted });
    document.addEventListener('keydown', audit, true);
    document.addEventListener('keyup', audit, true);
    const capture = name => {
      if (!log.images[name]) log.images[name] = document.querySelector('canvas').toDataURL('image/png');
    };
    window.thirdMeasuredAdvance = async held => {
      const observeFrames = id.startsWith('3-5-') || id.startsWith('3-6-') || id.startsWith('3-7-') ? 1 : id === '3-4-5' ? 3 :
        id === '3-4-2' && log.phase >= 22 && log.phase <= 25 ? 1 : 10;
      for (let frame = 0; frame < observeFrames; frame++) {
        await new Promise(requestAnimationFrame);
        const r = __OOD__.runtime;
        log.elapsed += Math.max(0, r.time - log.lastTime); log.lastTime = r.time;
        const part = r.level.route[log.phase] || {};
        const jumpNext = jumpLeadX && part.run === 'right' && part.untilX !== undefined &&
          r.level.route[log.phase + 1]?.jump && r.player.x >= part.untilX - jumpLeadX;
        if (jumpNext || done(r, part, log.elapsed + 1e-9)) {
          log.phase++; log.elapsed = 0;
        }
        const desired = r.status === 'playing' ? inputFor(r, r.level.route[log.phase] || {}, log.elapsed) : {};
        log.frames.push({ time: r.time, phase: log.phase, status: r.status,
          x: r.player.x, y: r.player.y, input: desired, orbit: r.playerOrbit,
          floor: log.id === '3-6-5' ? (() => {
            const f=r.findById('moving-floor');return {x:f.x,y:f.y,w:f.w};
          })() : undefined,
          dropped: !!r.saws[0]?.orbit?.fall });
        capture('start');
        if (log.id === '3-1-4' && log.phase === 9) capture('ring-fell');
        if (log.id === '3-2-1' && !r.door.hidden) capture('center-ready');
        if (log.id === '3-2-2' && r.findById('middle-column').w < 0.1) capture('room-final');
        if (log.id === '3-2-3' && r.findById('exit-column').y === 324) capture('room-final');
        if (log.id === '3-2-4' && r.findById('last-lift').y === 360) capture('room-final');
        if (log.id === '3-2-5' && r.findById('hidden-lift').y === 108) capture('room-final');
        if (log.id === '3-3-2' && r.findById('pushing-column').x === 606 &&
            r.player.y >= 327) capture('room-final');
        if (log.id === '3-3-3' && r.player.groundId === 'first-shelf-bottom' &&
            r.findById('third-moving-teeth').x === 606) capture('room-final');
        if (log.id === '3-3-4' && r.sensors.every(s => s.fired) &&
            r.findById('return-column').y === 108) capture('room-final');
        if (log.id === '3-3-5' && r.findById('right-lift').y === 144 &&
            r.findById('lift-teeth').rise === 0) capture('room-final');
        if (log.id === '3-4-1' && r.findById('moving-bump').x === 462 &&
            r.player.onGround && r.player.x > 822 && r.player.x < 858) capture('room-final');
        if (log.id === '3-4-2' && r.findById('moving-upper-block').x === 390 &&
            r.findById('third-stub-teeth').rise === 1 && r.findById('second-floor-teeth').rise === 0 &&
            r.player.onGround && r.player.y === 115 && r.player.x > 550 && r.player.x < 680)
          capture('room-final');
        if (log.id === '3-4-3' && r.findById('closing-roof-left').x === 570 &&
            r.findById('closing-roof-right').x === 714 && r.player.x > 870 &&
            r.status === 'playing') capture('room-final');
        if (log.id === '3-4-4' && r.pits[0].left === 354 &&
            r.findById('floor-teeth-3').x === 560 && r.player.onGround)
          capture('room-final');
        if (log.id === '3-4-5' && r.findById('sinking-floor').y === 432 &&
            r.player.onGround && r.player.x > 390 && r.player.x < 462)
          capture('room-bottom');
        if (log.id === '3-4-5' && r.findById('sinking-floor').y === 72 &&
            r.findById('ceiling-teeth').rise === 1 && r.player.onGround)
          capture('room-final');
        if (log.id === '3-5-1' && r.findById('left-column').y === 252 &&
            r.findById('left-column').x === 354 && r.findById('right-column').x === 570 &&
            r.pits[0].right === 498 && r.player.x > 498 && r.player.onGround)
          capture('room-raised');
        if (log.id === '3-5-1' && r.pits[0].right === 570 &&
            r.findById('right-column').y === 252 && r.player.onGround)
          capture('room-expanded');
        if (log.id === '3-5-1' && r.events[9].fired && r.pits[0].right === 498 &&
            r.player.onGround && r.player.x < 462)
          capture('room-final');
        if (log.id === '3-5-2' && r.findById('moving-bump-0').y === 252 &&
            r.findById('moving-bump-0').x === 318 && !r.events[1].fired)
          capture('room-raised');
        if (log.id === '3-5-2' && r.findById('moving-bump-0').y === 252 &&
            r.findById('moving-bump-0').x === 174 && !r.events[2].fired)
          capture('room-shifted');
        if (log.id === '3-5-2' && r.findById('moving-bump-0').y === 288 &&
            r.events[2].fired && !r.events[3].fired)
          capture('room-lowered');
        if (log.id === '3-5-2' && r.findById('exit-column').y === 234 &&
            r.findById('exit-column').x === 893 &&
            r.findById('moving-bump-0').y === 288)
          capture('room-exit-raised');
        if (log.id === '3-5-3' && r.events[1].fired && !r.events[2].fired)
          capture('room-first-hidden');
        if (log.id === '3-5-3' && r.events[2].fired)
          capture('room-second-hidden');
        if (log.id === '3-5-3' && r.door.x === 138 && r.player.onGround)
          capture('room-door-shifted');
        if (log.id === '3-5-4' && !r.findById('right-button').hidden)
          capture('room-right-button');
        if (log.id === '3-5-4' && r.findById('left-button').fired)
          capture('room-left-button');
        if (log.id === '3-5-4' && r.player.groundId === 'exit-step')
          capture('room-exit-step');
        if (log.id === '3-5-5' && r.player.groundId === 'first-bump' &&
            r.findById('first-stub').h === 36)
          capture('room-backtrack');
        if (log.id === '3-5-5' && r.findById('middle-column').x === 426)
          capture('room-column');
        if (log.id === '3-5-5' && r.findById('last-teeth').x === 786)
          capture('room-final');
        if (r.status !== 'playing' || r.time > 25) {
          if (r.status === 'won') {
            for (let saved = 0; saved < 2; saved++) await new Promise(requestAnimationFrame);
          }
          if (log.id === '3-3-1' && r.status === 'won') {
            for (let settle = 0; settle < 15 && r.findById('return-column').x !== 174; settle++)
              await new Promise(requestAnimationFrame);
            await new Promise(requestAnimationFrame);
            capture('room-final');
          }
          log.end = r.status; capture('end'); return { stop: true, held: [] };
        }
        const next = ['left', 'right', 'jump'].filter(name => desired[name]).sort();
        if (next.join(',') !== held.join(',')) return { held: next };
      }
      return { held };
    };
    window.thirdMeasuredFinish = () => {
      document.removeEventListener('keydown', audit, true);
      document.removeEventListener('keyup', audit, true);
      return { ...log, cause: __OOD__.runtime.deathCause, completed: !!__OOD__.save.completed[id] };
    };
  }, { id, helpers, jumpLeadX: config.jumpLeadX || 0 });
  let held = [];
  try {
    for (let calls = 0; calls < 900; calls++) {
      const step = await p.evaluate(h => thirdMeasuredAdvance(h), held);
      for (const name of held) if (!step.held.includes(name)) await send(name, false);
      for (const name of step.held) if (!held.includes(name)) await send(name, true);
      held = step.held;
      if (step.stop) break;
    }
  } finally { for (const name of Object.keys(keys)) await send(name, false); }
  const result = await p.evaluate(() => thirdMeasuredFinish());
  for (const [name, png] of Object.entries(result.images)) {
    const file = id + '-measured-native-' + name + '.png';
    await fs.writeFile(root + '/tests/' + file, Buffer.from(png.split(',')[1], 'base64'));
    result.images[name] = file;
  }
  result.method = 'Native trusted keyboard in production browser loop; no DOM key route or manual stepping.';
  result.referenceComplete = false;
  await fs.writeFile(root + '/tests/poki-' + id + '-browser.json', JSON.stringify(result, null, 2));
  console.log({ id, end: result.end, cause: result.cause, completed: result.completed,
    trusted: result.inputAudit.filter(e => e.trusted).length, total: result.inputAudit.length });
  if (result.end !== 'won' || !result.completed || !result.inputAudit.every(e => e.trusted))
    throw Error(id + ' native browser play failed');
}
await p.evaluate(() => __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === '1-1-1')));
await p.cdp('Network.setCacheDisabled', { cacheDisabled: false });

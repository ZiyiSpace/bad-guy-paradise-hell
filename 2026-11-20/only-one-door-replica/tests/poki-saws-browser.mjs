const t = await taskSpace(11), p = t.page('p2'), fs = await import('node:fs/promises');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const loadFunction = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const code = { condition: await loadFunction('route-condition'), input: await loadFunction('route-input') };
await p.cdp('Page.bringToFront');
await p.reload();
await p.waitForFunction(() => window.__OOD__, undefined, { timeout: 10000 });
const results = [];
for (let stage = 1; stage <= 5; stage++) {
  const id = '1-11-' + stage;
  await p.evaluate(id => {
    for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW'])
      document.dispatchEvent(new KeyboardEvent('keyup', { code }));
    __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === id));
  }, id);
  await p.evaluate(async code => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const done = (0, eval)('(' + code.condition + ')'), inputFor = (0, eval)('(' + code.input + ')');
    const r = __OOD__.runtime, step = r.step, held = {};
    const log = window.sawCheck = { id: r.level.id, phase: 0, elapsed: 0, frames: [], images: {} };
    const capture = name => {
      if (!log.images[name]) log.images[name] = document.querySelector('canvas').toDataURL('image/png');
    };
    capture('start');
    r.step = function(dt, input) {
      const phase = r.level.route[log.phase], playing = r.status === 'playing';
      const desired = playing && phase ? inputFor(r, phase, log.elapsed) : {};
      for (const [name, code] of Object.entries({ left: 'ArrowLeft', right: 'ArrowRight', jump: 'KeyW' })) {
        if (!!held[name] !== !!desired[name] || (desired[name] && !input[name])) {
          document.dispatchEvent(new KeyboardEvent(desired[name] ? 'keydown' : 'keyup', { code, cancelable: true }));
          held[name] = desired[name];
        }
      }
      step.call(r, dt, input);
      for (let i = 0; i < r.events.length; i++) if (r.events[i].fired)
        requestAnimationFrame(() => capture('event-' + i));
      if (r.player.groundId === 'upper-wheel') requestAnimationFrame(() => capture('upper-ride'));
      if (r.player.groundId === 'lower-wheel') requestAnimationFrame(() => capture('lower-ride'));
      if (r.level.stage === 5 && log.phase === 5) requestAnimationFrame(() => capture('transfer'));
      log.frames.push({ time: r.time, phase: log.phase, input: { ...input }, player: { ...r.player },
        saws: r.saws.map(s => ({ id: s.id, x: s.x, y: s.y, r: s.r, alive: s.alive,
          target: s.motion?.target, active: s.motion?.active })), events: r.events.map(e => e.fired) });
      if (playing && phase) {
        log.elapsed += dt;
        if (done(r, phase, log.elapsed)) { log.phase++; log.elapsed = 0; }
      }
      if (r.status !== 'playing') log.end = r.status;
      if (r.time > (r.level.routeTimeout || 15)) log.end = 'timeout';
    };
  }, code);
  await p.waitForFunction(() => window.sawCheck.end, undefined, { timeout: 30000 });
  await p.waitForFunction(() => sawCheck.end !== 'won' || !!__OOD__.save.completed[sawCheck.id],
    undefined, { timeout: 3000 });
  const result = await p.evaluate(() => ({ ...sawCheck, cause: __OOD__.runtime.deathCause,
    completed: !!__OOD__.save.completed[sawCheck.id],
    png: document.querySelector('canvas').toDataURL('image/png') }));
  await fs.writeFile(root + '/tests/' + id + '-saws-end.png', Buffer.from(result.png.split(',')[1], 'base64'));
  delete result.png;
  for (const [name, png] of Object.entries(result.images)) {
    const file = id + '-saws-' + name + '.png';
    await fs.writeFile(root + '/tests/' + file, Buffer.from(png.split(',')[1], 'base64'));
    result.images[name] = file;
  }
  results.push(result);
  await fs.writeFile(root + '/tests/poki-saws-browser.json', JSON.stringify({
    method: 'Visible Chromium loop and DOM keyboard inputs, current source-based local levels, no manual physics stepping',
    results, ready_for_1_to_1: false
  }, null, 2));
  console.log({ id, end: result.end, cause: result.cause, completed: result.completed, images: result.images });
  if (result.end !== 'won' || !result.completed) throw Error(id + ' browser route failed');
}

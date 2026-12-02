const t = await taskSpace(11), p = t.page('p4'), fs = await import('node:fs/promises');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const code = { condition: await load('route-condition'), input: await load('route-input') };
await p.cdp('Page.bringToFront');
await p.reload();
await p.waitForFunction(() => window.__OOD__, undefined, { timeout: 10000 });
const results = [];
for (let stage = 1; stage <= 5; stage++) {
  const id = '1-14-' + stage;
  await p.evaluate(id => {
    for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW'])
      document.dispatchEvent(new KeyboardEvent('keyup', { code }));
    __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === id));
  }, id);
  await p.evaluate(async code => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const done = (0, eval)('(' + code.condition + ')'), inputFor = (0, eval)('(' + code.input + ')');
    const r = __OOD__.runtime, step = r.step, held = {};
    const log = window.changingCheck = { id: r.level.id, phase: 0, elapsed: 0, frames: [], images: {} };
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
      for (const sensor of r.sensors) if (sensor.fired)
        requestAnimationFrame(() => capture('button-' + sensor.id));
      if (r.player.groundId) requestAnimationFrame(() => capture('support-' + r.player.groundId));
      log.frames.push({ time: r.time, phase: log.phase, input: { ...input }, player: { ...r.player },
        physics: { ...r.physics }, platforms: r.platforms.map(q => ({
          id: q.id, x: q.x, y: q.y, w: q.w, alive: q.alive })),
        events: r.events.map(e => e.fired), sensors: r.sensors.map(s => ({ id: s.id, fired: s.fired })) });
      if (playing && phase) {
        log.elapsed += dt;
        if (done(r, phase, log.elapsed)) { log.phase++; log.elapsed = 0; }
      }
      if (r.status !== 'playing') log.end = r.status;
      if (r.time > r.level.routeTimeout) log.end = 'timeout';
      if (log.end) {
        r.step = step;
        for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW'])
          document.dispatchEvent(new KeyboardEvent('keyup', { code }));
      }
    };
  }, code);
  await p.waitForFunction(() => window.changingCheck.end, undefined, { timeout: 55000 });
  await p.waitForFunction(() => changingCheck.end !== 'won' || !!__OOD__.save.completed[changingCheck.id],
    undefined, { timeout: 3000 });
  const result = await p.evaluate(() => ({ ...changingCheck, cause: __OOD__.runtime.deathCause,
    completed: !!__OOD__.save.completed[changingCheck.id],
    png: document.querySelector('canvas').toDataURL('image/png') }));
  const endFile = id + '-changing-end.png';
  await fs.writeFile(root + '/tests/' + endFile, Buffer.from(result.png.split(',')[1], 'base64'));
  delete result.png;
  for (const [name, png] of Object.entries(result.images)) {
    const file = id + '-changing-' + name + '.png';
    await fs.writeFile(root + '/tests/' + file, Buffer.from(png.split(',')[1], 'base64'));
    result.images[name] = file;
  }
  result.images.end = endFile;
  results.push(result);
  await fs.writeFile(root + '/tests/poki-changing-browser.json', JSON.stringify({
    method: 'Visible Chromium animation loop and DOM keyboard input; no manual physics stepping or world changes.',
    results, ready_for_1_to_1: false
  }, null, 2));
  console.log({ id, end: result.end, cause: result.cause, completed: result.completed, images: result.images });
  if (result.end !== 'won' || !result.completed) throw Error(id + ' visible browser route failed');
}

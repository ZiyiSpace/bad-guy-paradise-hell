const fs = await import('node:fs/promises'), t = await taskSpace(4), p = t.page('p2');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const helpers = { input: await load('route-input'), condition: await load('route-condition') };
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled', { cacheDisabled: true });
await p.reload();
await p.waitForFunction(() => window.__OOD__?.levels.find(l => l.id === '2-4-4')?.rotors,
  undefined, { timeout: 10000 });
const results = [], resets = [];
for (const mode of ['main', 'right', 'no-retreat']) {
  await p.evaluate(() => {
    for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW'])
      document.dispatchEvent(new KeyboardEvent('keyup', { code }));
    __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === '2-4-4'));
  });
  await p.evaluate(async ({ helpers, mode }) => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const routeInput = (0, eval)('(' + helpers.input + ')'), done = (0, eval)('(' + helpers.condition + ')');
    const r = __OOD__.runtime, original = r.step, held = {}, route = structuredClone(r.level.route);
    if (mode === 'right') route.splice(0, route.length, { run: 'right', untilX: 999 });
    if (mode === 'no-retreat') route.splice(5, route.length - 5, { run: 'right', untilX: 999 });
    const log = window.descentPlay = { id: r.level.id, mode, phase: 0, elapsed: 0,
      frames: [], images: {}, route };
    const capture = name => {
      if (!log.images[name]) log.images[name] = document.querySelector('canvas').toDataURL('image/png');
    };
    capture('start');
    r.step = function (dt, input) {
      const phase = route[Math.min(log.phase, route.length - 1)];
      const desired = r.status === 'playing' ? routeInput(r, phase, log.elapsed) : {};
      for (const [name, code] of Object.entries({ left: 'ArrowLeft', right: 'ArrowRight', jump: 'KeyW' })) {
        if (!!held[name] !== !!desired[name] || (desired[name] && !input[name])) {
          document.dispatchEvent(new KeyboardEvent(desired[name] ? 'keydown' : 'keyup', { code, cancelable: true }));
          held[name] = desired[name];
        }
      }
      original.call(r, dt, input);
      const pillar = r.findById('retreating-pillar');
      if (pillar.x === 462 && pillar.y === 180) capture('pillar-down');
      if (pillar.y === 432) capture('lower-passage-open');
      if (r.rotors[0].angle <= -40 && r.rotors[0].angle >= -80) capture('left-board-tilted');
      if (r.rotors[1].angle >= 40 && r.rotors[1].angle <= 80) capture('right-board-tilted');
      if (r.rotors[2].angle <= -40 && r.rotors[2].angle >= -80) capture('lower-board-tilted');
      if (r.rotors[2].angle === -180) capture('lower-board-settled');
      log.frames.push({ time: r.time, phase: log.phase, player: { ...r.player }, input: { ...input },
        rotors: r.rotors.map(q => ({ id: q.id, x: q.x, y: q.y, angle: q.angle })),
        pillar: { x: pillar.x, y: pillar.y }, events: r.events.map(e => !!e.fired) });
      log.elapsed += dt;
      if (done(r, phase, log.elapsed)) { log.phase++; log.elapsed = 0; }
      if (r.status !== 'playing' || r.time > r.level.routeTimeout) {
        log.end = r.status; log.cause = r.deathCause; capture('end'); r.step = original;
        for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW'])
          document.dispatchEvent(new KeyboardEvent('keyup', { code }));
      }
    };
  }, { helpers, mode });
  await p.waitForFunction(() => descentPlay.end, undefined, { timeout: 45000 });
  const result = await p.evaluate(() => ({ ...descentPlay, completed: !!__OOD__.save.completed[descentPlay.id] }));
  for (const [name, png] of Object.entries(result.images)) {
    const file = '2-4-4-descent-browser-' + mode + '-' + name + '.png';
    await fs.writeFile(root + '/tests/' + file, Buffer.from(png.split(',')[1], 'base64'));
    result.images[name] = file;
  }
  results.push(result);
  await fs.writeFile(root + '/tests/poki-part-two-descent-browser.json', JSON.stringify({
    method: 'Current browser animation loop and document keyboard input; no manual physics stepping.',
    ready_for_1_to_1: false, results
  }, null, 2));
  console.log({ mode, end: result.end, cause: result.cause, time: result.frames.at(-1).time });
  if (mode === 'main' ? result.end !== 'won' || !result.completed :
      result.end !== 'dead' || result.cause !== 'fall') throw Error('Descent route failed: ' + mode);
  const reset = await p.evaluate(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' }));
    document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyR' }));
    const r = __OOD__.runtime;
    return { time: r.time, player: [r.player.x, r.player.y],
      rotors: r.rotors.map(q => [q.id, q.x, q.y, q.w, q.h, q.angle]),
      platforms: r.platforms.map(q => [q.id, q.x, q.y, q.w, q.h]),
      door: [r.door.x, r.door.y, r.door.locked], events: r.events.map(e => !!e.fired) };
  });
  const initial = await p.evaluate(() => {
    const l = __OOD__.runtime.level;
    return { player: [l.spawn.x, l.spawn.y],
      rotors: l.rotors.map(q => [q.id, q.x, q.y, q.w, q.h, q.angle || 0]),
      platforms: l.platforms.map(q => [q.id, q.x, q.y, q.w, q.h]),
      door: [l.door.x, l.door.y, !!l.door.locked] };
  });
  if (reset.time !== 0 || reset.events.some(Boolean) ||
      ['player', 'rotors', 'platforms', 'door'].some(k => JSON.stringify(reset[k]) !== JSON.stringify(initial[k])))
    throw Error('Descent retry failed');
  resets.push({ mode, ...reset });
}
await fs.writeFile(root + '/tests/poki-part-two-descent-retry.json', JSON.stringify(resets, null, 2));
console.log({ resets: resets.length, passed: true });

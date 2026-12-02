const fs = await import('node:fs/promises'), t = await taskSpace(4), p = t.page('p2');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const helpers = { input: await load('route-input'), condition: await load('route-condition') };
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled', { cacheDisabled: true });
await p.reload();
await p.waitForFunction(() => window.__OOD__?.levels.find(l => l.id === '2-4-5')?.rotors,
  undefined, { timeout: 10000 });
const results = [], resets = [];
for (const mode of ['main', 'straight', 'passive', 'no-return-dodge']) {
  await p.evaluate(() => {
    for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW'])
      document.dispatchEvent(new KeyboardEvent('keyup', { code }));
    __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === '2-4-5'));
  });
  await p.evaluate(async ({ helpers, mode }) => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const routeInput = (0, eval)('(' + helpers.input + ')'), done = (0, eval)('(' + helpers.condition + ')');
    const r = __OOD__.runtime, original = r.step, held = {}, route = structuredClone(r.level.route);
    if (mode === 'straight') route.splice(0, route.length, { run: 'right', untilX: 999 });
    if (mode === 'passive') route.splice(1, route.length - 1, { for: 30 });
    if (mode === 'no-return-dodge') route.splice(14, 1, { untilEntity: { id: 'travelling-plank', axis: 'x', to: 228 } });
    const log = window.plankPlay = { id: r.level.id, mode, phase: 0, elapsed: 0, frames: [], images: {}, route };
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
      const board = r.rotors[0], middle = r.saws[1];
      if (board.x >= 335 && board.x <= 345 && board.y === 414) capture('lower-angle30');
      if (board.y >= 334 && board.y <= 344 && board.x === 876) capture('lifting');
      if (r.events[3].fired && board.x >= 783 && board.x <= 795) capture('upper-return');
      if (r.saws[0].r >= 70 && r.saws[0].alive) capture('left-gear-grown');
      if (!r.saws[0].alive) capture('left-gear-gone');
      if (r.events[5].fired && middle.x >= 380 && middle.x <= 400) capture('middle-return');
      if (board.x === 228 && board.y === 198 && r.events[3].fired) capture('board-stopped');
      original.call(r, dt, input);
      log.frames.push({ time: r.time, phase: log.phase, player: { ...r.player }, input: { ...input },
        board: { x: board.x, y: board.y, angle: board.angle },
        saws: r.saws.map(q => ({ id: q.id, x: q.x, y: q.y, r: q.r, alive: q.alive })),
        events: r.events.map(e => !!e.fired) });
      log.elapsed += dt;
      if (done(r, phase, log.elapsed)) { log.phase++; log.elapsed = 0; }
      if (r.status !== 'playing' || r.time > r.level.routeTimeout) {
        log.end = r.status; log.cause = r.deathCause; capture('end'); r.step = original;
        for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW'])
          document.dispatchEvent(new KeyboardEvent('keyup', { code }));
      }
    };
  }, { helpers, mode });
  await p.waitForFunction(() => plankPlay.end, undefined, { timeout: 55000 });
  const result = await p.evaluate(() => ({ ...plankPlay, completed: !!__OOD__.save.completed[plankPlay.id] }));
  for (const [name, png] of Object.entries(result.images)) {
    const file = '2-4-5-plank-browser-' + mode + '-' + name + '.png';
    await fs.writeFile(root + '/tests/' + file, Buffer.from(png.split(',')[1], 'base64'));
    result.images[name] = file;
  }
  results.push(result);
  await fs.writeFile(root + '/tests/poki-part-two-plank-browser.json', JSON.stringify({
    method: 'Current browser animation loop and document keyboard input; no manual physics stepping.',
    ready_for_1_to_1: false, results
  }, null, 2));
  console.log({ mode, end: result.end, cause: result.cause, time: result.frames.at(-1).time,
    phase: result.frames.at(-1).phase });
  if (mode === 'main' ? result.end !== 'won' || !result.completed :
      result.end !== 'dead' || result.cause !== (mode === 'straight' ? 'fall' : 'saw'))
    throw Error('Plank route failed: ' + mode);
  if (['passive', 'no-return-dodge'].includes(mode)) {
    const last = result.frames.at(-1), actor = last.player;
    const nearest = last.saws.filter(q => q.alive).sort((a, b) =>
      Math.hypot(a.x - actor.x - actor.w / 2, a.y - actor.y - actor.h / 2) -
      Math.hypot(b.x - actor.x - actor.w / 2, b.y - actor.y - actor.h / 2))[0];
    if (nearest.id !== (mode === 'passive' ? 'lower-right' : 'upper-middle'))
      throw Error('Wrong source failure obstacle: ' + mode);
  }
  const reset = await p.evaluate(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' }));
    document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyR' }));
    const r = __OOD__.runtime;
    return { time: r.time, player: [r.player.x, r.player.y],
      board: r.rotors.map(q => [q.x, q.y, q.w, q.h, q.angle]),
      saws: r.saws.map(q => [q.x, q.y, q.r, q.alive, !!q.motion?.active, !!q.radiusTween]),
      door: [r.door.x, r.door.y, r.door.locked], events: r.events.map(e => !!e.fired) };
  });
  const initial = await p.evaluate(() => {
    const l = __OOD__.runtime.level;
    return { player: [l.spawn.x, l.spawn.y], board: l.rotors.map(q => [q.x, q.y, q.w, q.h, q.angle || 0]),
      saws: l.saws.map(q => [q.x, q.y, q.r, q.alive !== false, false, false]),
      door: [l.door.x, l.door.y, !!l.door.locked] };
  });
  if (reset.time !== 0 || reset.events.some(Boolean) ||
      ['player', 'board', 'saws', 'door'].some(k => JSON.stringify(reset[k]) !== JSON.stringify(initial[k])))
    throw Error('Plank retry failed');
  resets.push({ mode, ...reset });
  await fs.writeFile(root + '/tests/poki-part-two-plank-retry.json', JSON.stringify(resets, null, 2));
}
console.log({ resets: resets.length, passed: true });

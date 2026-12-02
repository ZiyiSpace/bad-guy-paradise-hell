const fs = await import('node:fs/promises'), t = await taskSpace(4), p = t.page('p2');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const helpers = { input: await load('route-input'), condition: await load('route-condition') };
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled', { cacheDisabled: true });
await p.reload();
await p.waitForFunction(() => window.__OOD__?.levels.find(l => l.id === '2-5-4')?.gridMovement, undefined, { timeout: 10000 });
const fifth = process.argv.includes('--fifth');
const cases = fifth ? [['2-5-5', 'main'], ['2-5-5', 'initial-right'],
  ['2-5-5', 'low-right'], ['2-5-5', 'no-withdraw'], ['2-5-5', 'ceiling']] : process.argv.includes('--negative') ?
  [['2-5-1', 'above-door'], ['2-5-2', 'skip-gap-return'], ['2-5-2', 'no-drop-retreat'],
   ['2-5-3', 'center-bait'], ['2-5-4', 'start-left'], ['2-5-4', 'late-door'], ['2-5-4', 'middle-left-twice']] :
  [['2-5-1', 'main'], ['2-5-2', 'main'], ['2-5-3', 'main'], ['2-5-4', 'main']];
const results = [], resets = [];
for (const [id, mode] of cases) {
  await p.evaluate(id => {
    for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW']) document.dispatchEvent(new KeyboardEvent('keyup', { code }));
    __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === id));
  }, id);
  await p.evaluate(async ({ helpers, id, mode }) => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const routeInput = (0, eval)('(' + helpers.input + ')'), done = (0, eval)('(' + helpers.condition + ')');
    const r = __OOD__.runtime, original = r.step, held = {}, route = structuredClone(r.level.route);
    if (mode === 'above-door') route[6].untilY.to = 42;
    if (mode === 'skip-gap-return') route.splice(3, 1);
    if (mode === 'no-drop-retreat') route[8] = { for: 1 };
    if (mode === 'center-bait') route.splice(0, route.length, { run: 'right', untilX: 546 },
      { jump: true, untilY: { to: 366, compare: 'lte' } }, { run: 'left', dir: 'left', untilX: 474 }, { for: 14 });
    if (mode === 'start-left') route.splice(0, route.length, { run: 'left', untilPortal: { id: 'start-left' } }, { for: 2 });
    if (mode === 'late-door') route.splice(route.length - 1, 0, { for: 20 });
    if (mode === 'middle-left-twice') {
      route[9] = { run: 'left', untilPortal: { id: 'middle-left', count: 1 } };
      route[10].untilPortal.id = 'middle-left';
      route[12].untilPortal.count = 2; route[13].untilPortal.count = 2;
    }
    if (mode === 'initial-right') route.splice(0, route.length, { run: 'right', for: 1 }, { for: 3 });
    if (mode === 'low-right') {
      route[0].untilEntity.to = 216;
      route.splice(2, route.length - 2, { run: 'right', for: 1 }, { for: 3 });
    }
    if (mode === 'no-withdraw') route.splice(4, 2, { for: 6 });
    if (mode === 'ceiling') route.splice(0, route.length, { jump: true, for: 4 });
    const log = window.gridPlay = { id, mode, phase: 0, elapsed: 0, frames: [], images: {}, route };
    const capture = name => { if (!log.images[name]) log.images[name] = document.querySelector('canvas').toDataURL('image/png'); };
    capture('start');
    r.step = function(dt, input) {
      const phase = route[log.phase] || route.at(-1);
      const desired = r.status === 'playing' ? routeInput(r, phase, log.elapsed) : {};
      for (const [name, code] of Object.entries({ left: 'ArrowLeft', right: 'ArrowRight', jump: 'KeyW' })) {
        if (!!held[name] !== !!desired[name] || (desired[name] && !input[name])) {
          document.dispatchEvent(new KeyboardEvent(desired[name] ? 'keydown' : 'keyup', { code, cancelable: true }));
          held[name] = desired[name];
        }
      }
      original.call(r, dt, input);
      capture('map-' + (r.activeGridMap || 'initial'));
      log.frames.push({ time: r.time, phase: log.phase, player: { ...r.player }, input: { ...input },
        grid: structuredClone(r.gridStep), map: r.activeGridMap, groups: { ...r.portalGroupUses },
        door: { x: r.door.x, y: r.door.y }, events: r.events.map(e => !!e.fired),
        platforms: r.platforms.filter(q => q.motion || ['lift-block', 'upper-pusher'].includes(q.id))
          .map(q => ({ id: q.id, x: q.x, y: q.y, w: q.w, h: q.h, alive: q.alive })),
        portals: r.portals.map(q => ({ id: q.id, uses: q.uses })), transit: !!r.portalTransit });
      log.elapsed += dt;
      if (done(r, phase, log.elapsed)) { capture('phase-' + log.phase); log.phase++; log.elapsed = 0; }
      const limit = mode === 'no-withdraw' ? 10 : mode === 'skip-gap-return' ? 4 : mode === 'center-bait' ? 17 : 35;
      if (r.status !== 'playing' || r.time > limit) {
        log.end = r.status; log.cause = r.deathCause; capture('end'); r.step = original;
        for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW']) document.dispatchEvent(new KeyboardEvent('keyup', { code }));
      }
    };
  }, { helpers, id, mode });
  await p.waitForFunction(() => gridPlay.end &&
    (gridPlay.end !== 'won' || __OOD__.save.completed[gridPlay.id]), undefined, { timeout: 45000 });
  const result = await p.evaluate(() => ({ ...gridPlay, completed: !!__OOD__.save.completed[gridPlay.id] }));
  for (const [name, png] of Object.entries(result.images)) {
    const file = id + '-grid-browser-' + mode + '-' + name + '.png';
    await fs.writeFile(root + '/tests/' + file, Buffer.from(png.split(',')[1], 'base64')); result.images[name] = file;
  }
  results.push(result);
  const filename = fifth ? 'poki-part-two-grid-fifth-browser.json' :
    cases.length === 4 ? 'poki-part-two-grid-browser.json' : 'poki-part-two-grid-browser-negative.json';
  await fs.writeFile(root + '/tests/' + filename, JSON.stringify({
    method: 'Current browser animation loop with document keyboard events; no manual stepping.', ready_for_1_to_1: false, results
  }, null, 2));
  const last = result.frames.at(-1);
  console.log({ id, mode, end: result.end, cause: result.cause, time: last.time, phase: result.phase, x: last.player.x, y: last.player.y });
  const expected = { 'above-door': 'crusher', 'no-drop-retreat': 'crush', 'center-bait': 'saw',
    'start-left': 'spike', 'late-door': 'spike', 'initial-right': 'fall', 'low-right': 'fall', 'ceiling': 'crush' };
  if (mode === 'main' || mode === 'middle-left-twice') {
    if (result.end !== 'won' || !result.completed) throw Error('Browser grid passage failed: ' + id + ' ' + mode);
  } else if (mode === 'no-withdraw') {
    const block = last.platforms.find(q => q.id === 'lift-block');
    if (result.end !== 'playing' || block.x !== 606 || block.y !== 108 ||
        last.player.x !== 618 || last.player.y !== 78 || !last.player.onGround)
      throw Error('Unwithdrawn block must keep the actor above the door');
  } else if (mode === 'skip-gap-return') {
    if (result.end !== 'playing' || last.player.x !== 294 || last.player.y !== 366) throw Error('Gap return counterexample failed');
  } else if (result.end !== 'dead' || result.cause !== expected[mode]) throw Error('Grid counterexample failed: ' + id + ' ' + mode);
  const reset = await p.evaluate(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR' }));
    document.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyR' }));
    const r = __OOD__.runtime;
    return { id: r.level.id, time: r.time, player: [r.player.x, r.player.y], target: r.gridStep.target,
      groups: r.portalGroupUses, portals: r.portals.map(q => q.uses),
      platforms: r.platforms.map(q => [q.id, q.x, q.y, q.w, q.h, q.alive, q.solid]),
      door: [r.door.x, r.door.y], events: r.events.map(e => !!e.fired) };
  });
  const initial = await p.evaluate(() => {
    const l = __OOD__.runtime.level;
    return { player: [l.spawn.x, l.spawn.y], door: [l.door.x, l.door.y],
      platforms: l.platforms.map(q => [q.id, q.x, q.y, q.w, q.h, q.alive !== false, q.solid !== false]) };
  });
  if (reset.id !== id || reset.time !== 0 || reset.target || reset.events.some(Boolean) ||
      reset.portals.some(Boolean) || Object.keys(reset.groups).length ||
      ['player', 'platforms', 'door'].some(k => JSON.stringify(reset[k]) !== JSON.stringify(initial[k])))
    throw Error('R did not restore grid room ' + id);
  resets.push({ ...reset, mode });
}
await fs.writeFile(root + '/tests/poki-part-two-grid-retry' + (fifth ? '-fifth' : cases.length === 4 ? '' : '-negative') + '.json',
  JSON.stringify(resets, null, 2));
console.log({ passed: true, cases: results.length, resets: resets.length });

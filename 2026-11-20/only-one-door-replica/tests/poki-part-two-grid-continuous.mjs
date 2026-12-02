const fs = await import('node:fs/promises'), t = await taskSpace(4), p = t.page('p2');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const load = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const helpers = { input: await load('route-input'), condition: await load('route-condition') };
await p.cdp('Page.bringToFront');
await p.cdp('Network.setCacheDisabled', { cacheDisabled: true });
await p.reload();
await p.waitForFunction(() => window.__OOD__?.levels.find(l => l.id === '2-5-1')?.gridMovement, undefined, { timeout: 10000 });
await p.evaluate(() => __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === '2-5-3')));
await p.evaluate(() => {
  const r = __OOD__.runtime, original = r.step;
  const log = window.gridRelease = { start: [r.player.x, r.player.y], frames: [] };
  document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', cancelable: true }));
  r.step = function(dt, input) {
    original.call(r, dt, input);
    log.frames.push({ time: r.time, x: r.player.x, y: r.player.y, right: input.right, target: structuredClone(r.gridStep.target) });
    if (!log.released && r.time >= 0.035) {
      log.released = [r.player.x, r.player.y];
      document.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' }));
    }
    if (r.time >= 0.5) {
      log.end = [r.player.x, r.player.y]; r.step = original;
    }
  };
});
await p.waitForFunction(() => gridRelease.end, undefined, { timeout: 5000 });
const release = await p.evaluate(() => gridRelease);
if (release.end[0] - release.start[0] !== 36 || release.end[1] !== release.start[1] ||
    release.released[0] >= release.end[0]) throw Error('Release failed to complete exactly one cell');
await fs.writeFile(root + '/tests/poki-part-two-grid-release.json', JSON.stringify(release, null, 2));
await p.evaluate(() => {
  for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW']) document.dispatchEvent(new KeyboardEvent('keyup', { code }));
  __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === '2-5-1'));
});
await p.evaluate(({ helpers }) => {
  const inputFor = (0, eval)('(' + helpers.input + ')'), done = (0, eval)('(' + helpers.condition + ')');
  const log = window.gridContinuous = { method: 'One start at 2-5-1, ordinary document keyboard events, native loop and automatic successors.', stages: [], images: {} };
  let attached;
  function releaseKeys() {
    for (const code of ['ArrowLeft', 'ArrowRight', 'KeyW']) document.dispatchEvent(new KeyboardEvent('keyup', { code }));
  }
  function watch() {
    const r = __OOD__.runtime;
    if (r.level.id === '2-6-1') {
      releaseKeys(); log.successor = r.level.id;
      log.images.successor = document.querySelector('canvas').toDataURL('image/png');
      log.end = true; return;
    }
    if (r !== attached) {
      attached = r;
      const original = r.step, stage = { id: r.level.id, phase: 0, elapsed: 0, frames: [] }, held = {};
      log.stages.push(stage);
      r.step = function(dt, input) {
        const phase = r.level.route[stage.phase] || r.level.route.at(-1);
        const desired = r.status === 'playing' ? inputFor(r, phase, stage.elapsed) : {};
        for (const [name, code] of Object.entries({ left: 'ArrowLeft', right: 'ArrowRight', jump: 'KeyW' })) {
          if (!!held[name] !== !!desired[name] || (desired[name] && !input[name])) {
            document.dispatchEvent(new KeyboardEvent(desired[name] ? 'keydown' : 'keyup', { code, cancelable: true }));
            held[name] = desired[name];
          }
        }
        original.call(r, dt, input);
        stage.frames.push({ time: r.time, phase: stage.phase, x: r.player.x, y: r.player.y, status: r.status });
        stage.elapsed += dt;
        if (done(r, phase, stage.elapsed)) { stage.phase++; stage.elapsed = 0; }
        if (r.status !== 'playing' || r.time > r.level.routeTimeout) {
          stage.end = r.status; stage.cause = r.deathCause;
          log.images[r.level.id] = document.querySelector('canvas').toDataURL('image/png');
          r.step = original; releaseKeys();
          if (r.status !== 'won') log.end = true;
        }
      };
    }
    requestAnimationFrame(watch);
  }
  watch();
}, { helpers });
await p.waitForFunction(() => gridContinuous.end, undefined, { timeout: 60000 });
const result = await p.evaluate(() => gridContinuous);
for (const [name, png] of Object.entries(result.images)) {
  const filename = name + '-grid-continuous.png';
  await fs.writeFile(root + '/tests/' + filename, Buffer.from(png.split(',')[1], 'base64'));
  result.images[name] = filename;
}
await fs.writeFile(root + '/tests/poki-part-two-grid-five-continuous.json', JSON.stringify(result, null, 2));
console.log({ release: { start: release.start, released: release.released, end: release.end },
  stages: result.stages.map(q => ({ id: q.id, end: q.end, time: q.frames.at(-1).time })), successor: result.successor });
if (result.stages.length !== 5 || result.stages.some(q => q.end !== 'won') || result.successor !== '2-6-1')
  throw Error('Native automatic grid passage chain failed');

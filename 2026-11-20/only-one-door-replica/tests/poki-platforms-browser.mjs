const task = await taskSpace(6);
const p = task.page('p5');
const fs = await import('node:fs/promises');
const conditionSource = (await fs.readFile('/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/tests/route-condition.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
await p.cdp('Page.bringToFront');
await p.reload();
await p.waitForFunction(() => window.__OOD__, undefined, { timeout: 10000 });
const results = [];
for (const id of ['1-6-1', '1-6-2', '1-6-3', '1-6-4', '1-6-5']) {
  await p.evaluate(id => __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === id)), id);
  await p.screenshot({ path: '/tmp/poki-replica-platforms-' + id + '-start.png' });
  await p.evaluate(source => {
    const done = (0, eval)('(' + source + ')');
    const r = __OOD__.runtime, step = r.step, held = {};
    const log = window.platformsCheck = { phase: 0, elapsed: 0, trace: [] };
    r.step = function(dt, input) {
      const phase = r.level.route[log.phase], playing = r.status === 'playing';
      const desired = {
        left: playing && phase?.run === 'left', right: playing && phase?.run === 'right',
        jump: playing && (!!phase?.jump || (phase?.jumpFor !== undefined && log.elapsed < phase.jumpFor))
      };
      for (const [name, code] of Object.entries({ left: 'ArrowLeft', right: 'ArrowRight', jump: 'KeyW' })) {
        if (!!held[name] !== !!desired[name]) {
          document.dispatchEvent(new KeyboardEvent(desired[name] ? 'keydown' : 'keyup', { code, cancelable: true }));
          held[name] = desired[name];
        }
      }
      step.call(r, dt, input);
      if (!phase || !playing) return;
      log.elapsed += dt;
      if (done(r, phase, log.elapsed)) {
        log.trace.push({ phase: log.phase, x: r.player.x, y: r.player.y, time: r.time,
          groundId: r.player.groundId, train: {...r.platformTrain},
          platforms: r.platforms.filter(p => p.kind === 'bridge' || p.id.startsWith('stair-'))
            .map(p => ({id:p.id, x:p.x, y:p.y, w:p.w, solid:p.solid})) });
        log.phase++; log.elapsed = 0;
      }
      if (r.status !== 'playing') log.end = r.status;
    };
  }, conditionSource);
  try {
    await p.waitForFunction(() => window.platformsCheck.end, undefined, { timeout: 18000 });
  } catch (e) {
    console.log(await p.evaluate(() => ({...window.platformsCheck, player:__OOD__.runtime.player, status:__OOD__.runtime.status})));
    await p.screenshot({path:'/tmp/poki-replica-platforms-failure.png'});
    throw e;
  }
  const result = await p.evaluate(() => ({id: __OOD__.runtime.level.id, ...window.platformsCheck,
    cause: __OOD__.runtime.deathCause, completed: !!__OOD__.save.completed[__OOD__.runtime.level.id]}));
  results.push(result);
  await p.screenshot({ path: '/tmp/poki-replica-platforms-' + id + '-end.png' });
  console.log({id, end:result.end, completed:result.completed});
  if (result.end !== 'won' || !result.completed) throw Error('Visible browser route failed: ' + id);
}
await fs.writeFile('/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/tests/poki-platforms-browser.json',
  JSON.stringify({results, method:'Visible Chromium; actual application loop with DOM keyboard input; wrapper records steps without manual stepping'},null,2)+'\n');

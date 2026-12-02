const p = (await taskSpace(6)).page('p3');
const fs = await import('node:fs/promises');
await p.cdp('Page.bringToFront');
await p.reload();
await p.waitForFunction(() => window.__OOD__, undefined, { timeout: 10000 });
const results = [];
const ids = ['1-5-1', '1-5-2', '1-5-3', '1-5-4', '1-5-5'];
for (const id of ids) {
  await p.evaluate(id => {
    const o = __OOD__;
    o.startLevel(o.levels.findIndex(l => l.id === id));
  }, id);
  await p.screenshot({ path: '/tmp/poki-replica-controls-' + id + '-start.png' });
  await p.evaluate(() => {
    const r = __OOD__.runtime, step = r.step, held = {};
    const log = window.controlsCheck = { phase: 0, elapsed: 0, trace: [] };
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
      if (log.elapsed >= phase.for ||
        (phase.dir === 'left' ? r.player.x <= phase.untilX : r.player.x >= phase.untilX)) {
        log.trace.push({ phase: log.phase, x: r.player.x, y: r.player.y, time: r.time,
          invert: r.invert, spikeOffset: r.spikeWave.offset });
        log.phase++; log.elapsed = 0;
      }
      if (r.status !== 'playing') log.end = r.status;
    };
  });
  await p.waitForFunction(() => window.controlsCheck.end, undefined, { timeout: 16000 });
  const result = await p.evaluate(() => ({
    id: __OOD__.runtime.level.id, ...window.controlsCheck,
    cause: __OOD__.runtime.deathCause, completed: !!__OOD__.save.completed[__OOD__.runtime.level.id]
  }));
  results.push(result);
  await p.screenshot({ path: '/tmp/poki-replica-controls-' + id + '-end.png' });
  console.log({ id, end: result.end, completed: result.completed });
  if (result.end !== 'won' || !result.completed) throw Error('Current browser route failed: ' + id);
}
await fs.writeFile('/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica/tests/poki-controls-browser.json',
  JSON.stringify({ results, method: 'Visible Chromium; actual game loop and DOM KeyboardEvent input; no direct runtime stepping' }, null, 2) + '\n');

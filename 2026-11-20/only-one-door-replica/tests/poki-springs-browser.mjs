const t = await taskSpace(6), p = t.page('p5'), fs = await import('node:fs/promises');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const functionSource = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const code = { condition: await functionSource('route-condition'), input: await functionSource('route-input') };
await p.cdp('Page.bringToFront');
await p.reload();
await p.waitForFunction(() => window.__OOD__, undefined, {timeout: 10000});
const results = [];
try {
  for (let stage = 1; stage <= 5; stage++) {
    const id = '1-7-' + stage;
    await p.evaluate(id => __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === id)), id);
    await p.screenshot({path: '/tmp/poki-replica-springs-' + id + '-start.png'});
    await p.evaluate(code => {
      const done = (0, eval)('(' + code.condition + ')'), inputFor = (0, eval)('(' + code.input + ')');
      const r = __OOD__.runtime, step = r.step, held = {};
      const log = window.springsCheck = {id: r.level.id, phase: 0, elapsed: 0, trace: [], lastBounce: null, inputRecoveries: 0};
      r.step = function(dt, input) {
        const phase = r.level.route[log.phase], playing = r.status === 'playing';
        const desired = playing && phase ? inputFor(r, phase, log.elapsed) : {};
        for (const [name, code] of Object.entries({left: 'ArrowLeft', right: 'ArrowRight', jump: 'KeyW'})) {
          if (!!held[name] !== !!desired[name] || (desired[name] && !input[name])) {
            if (held[name] && desired[name] && !input[name]) log.inputRecoveries++;
            document.dispatchEvent(new KeyboardEvent(desired[name] ? 'keydown' : 'keyup', {code, cancelable: true}));
            held[name] = desired[name];
          }
        }
        step.call(r, dt, input);
        if (!phase || !playing) return;
        log.elapsed += dt;
        if (done(r, phase, log.elapsed) || r.lastBounce?.time !== log.lastBounce) {
          log.trace.push({phase: log.phase, player: {...r.player}, time: r.time,
            pads: r.pads.map(p => ({id: p.id, x: p.x, baseX: p.baseX, y: p.y,
              bounceCount: p.bounceCount, alive: p.alive, compression: p.compression}))});
          log.lastBounce = r.lastBounce?.time;
        }
        if (done(r, phase, log.elapsed)) {log.phase++; log.elapsed = 0;}
        if (r.status !== 'playing') log.end = r.status;
      };
    }, code);
    await p.waitForFunction(() => window.springsCheck.end, undefined, {timeout: 15000});
    const result = await p.evaluate(() => ({...springsCheck, cause: __OOD__.runtime.deathCause,
      completed: !!__OOD__.save.completed[springsCheck.id]}));
    results.push(result);
    await p.screenshot({path: '/tmp/poki-replica-springs-' + id + '-end.png'});
    console.log({id, end: result.end, completed: result.completed});
    if (result.end !== 'won' || !result.completed) throw Error('Visible spring route failed ' + id);
  }
} finally {
  await fs.writeFile(root + '/tests/poki-springs-browser.json', JSON.stringify({results,
    method: 'Visible Chromium and actual application loop; DOM keyboard input; wrapper observes phases without manual stepping',
    parity: 'Mechanic and solution checks; exact physics and trigger windows remain uncalibrated'}, null, 2) + '\n');
}

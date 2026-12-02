const t = await taskSpace(11), p = t.page('p2'), fs = await import('node:fs/promises');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const source = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const code = { condition: await source('route-condition'), input: await source('route-input') };
await p.cdp('Page.bringToFront');
await p.reload();
await p.waitForFunction(() => window.__OOD__, undefined, { timeout: 10000 });
await p.evaluate(() => __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === '1-10-2')));
await p.evaluate(code => {
  const done = (0, eval)('(' + code.condition + ')'), inputFor = (0, eval)('(' + code.input + ')');
  const r = __OOD__.runtime, step = r.step, held = {};
  const log = window.doorSecondCheck = { id: r.level.id, phase: 0, elapsed: 0, frames: [], events: [] };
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
    r.events.forEach((e, i) => { if (e.fired && !log.events.includes(i)) log.events.push(i); });
    log.frames.push({ time: r.time, phase: log.phase, player: { ...r.player },
      door: { x: r.door.x, hidden: r.door.hidden }, events: log.events.slice(),
      roofs: r.platforms.filter(p => p.kind === 'door').map(p => ({ x: p.x, y: p.y, solid: p.solid })) });
    if (playing && phase) {
      log.elapsed += dt;
      if (done(r, phase, log.elapsed)) { log.phase++; log.elapsed = 0; }
    }
    if (r.status !== 'playing') log.end = r.status;
  };
}, code);
await p.waitForFunction(() => window.doorSecondCheck.end, undefined, { timeout: 15000 });
const result = await p.evaluate(() => ({ ...doorSecondCheck, cause: __OOD__.runtime.deathCause,
  completed: !!__OOD__.save.completed[doorSecondCheck.id],
  png: document.querySelector('canvas').toDataURL('image/png') }));
await fs.writeFile(root + '/tests/1-10-2-door-end.png', Buffer.from(result.png.split(',')[1], 'base64'));
delete result.png;
await fs.writeFile(root + '/tests/poki-doors-second-browser.json', JSON.stringify({ result,
  method: 'Visible Chromium application loop; DOM keyboard; wrapped step observes phases; no manual stepping',
  ready_for_1_to_1: false }, null, 2));
if (result.end !== 'won' || !result.completed || result.events.join() !== '0,1,2,3,4,5,6')
  throw Error('Incomplete sinking-door route: ' + JSON.stringify({ end: result.end, cause: result.cause, phase: result.phase }));
console.log({ id: result.id, end: result.end, completed: result.completed, events: result.events });

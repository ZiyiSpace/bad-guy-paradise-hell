const t = await taskSpace(11), p = t.page('p2'), fs = await import('node:fs/promises');
const root = '/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-replica';
const source = async name => (await fs.readFile(root + '/tests/' + name + '.js', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\//, '').trim().replace('module.exports = ', '').replace(/;$/, '');
const code = { condition: await source('route-condition'), input: await source('route-input') };
await p.cdp('Page.bringToFront');
await p.reload();
await p.waitForFunction(() => window.__OOD__, undefined, { timeout: 10000 });
await p.evaluate(() => __OOD__.startLevel(__OOD__.levels.findIndex(l => l.id === '1-10-4')));
await p.evaluate(async code => {
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const done = (0, eval)('(' + code.condition + ')'), inputFor = (0, eval)('(' + code.input + ')');
  const r = __OOD__.runtime, step = r.step, held = {};
  const log = window.doorFourthCheck = { id: r.level.id, phase: 0, elapsed: 0,
    frames: [], events: [], images: {}, bounces: 0 };
  const capture = name => { log.images[name] = document.querySelector('canvas').toDataURL('image/png'); };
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
    const carrier = r.findById('carrier-door'), base = r.findById('carrier-base');
    r.events.forEach((e, i) => { if (e.fired && !log.events.includes(i)) log.events.push(i); });
    if (carrier.bounceCount > log.bounces) {
      log.bounces = carrier.bounceCount;
      if (log.bounces === 6) requestAnimationFrame(() => capture('final-bounce'));
    }
    if (carrier.falling && carrier.y > 396 && !log.images.collapse) requestAnimationFrame(() => capture('collapse'));
    log.frames.push({ time: r.time, phase: log.phase, input: { ...input }, player: { ...r.player },
      carrier: { x: carrier.x, y: carrier.y, bounces: carrier.bounceCount, falling: carrier.falling },
      base: { x: base.x, y: base.y }, exitHidden: r.door.hidden, events: log.events.slice() });
    if (playing && phase) {
      log.elapsed += dt;
      if (done(r, phase, log.elapsed)) { log.phase++; log.elapsed = 0; }
    }
    if (r.status !== 'playing') log.end = r.status;
  };
}, code);
await p.waitForFunction(() => window.doorFourthCheck.end, undefined, { timeout: 15000 });
const result = await p.evaluate(() => ({ ...doorFourthCheck, cause: __OOD__.runtime.deathCause,
  completed: !!__OOD__.save.completed[doorFourthCheck.id],
  png: document.querySelector('canvas').toDataURL('image/png') }));
await fs.writeFile(root + '/tests/1-10-4-door-end.png', Buffer.from(result.png.split(',')[1], 'base64'));
delete result.png;
for (const [name, png] of Object.entries(result.images)) {
  await fs.writeFile(root + '/tests/1-10-4-door-' + name + '.png', Buffer.from(png.split(',')[1], 'base64'));
  result.images[name] = '1-10-4-door-' + name + '.png';
}
await fs.writeFile(root + '/tests/poki-doors-fourth-browser.json', JSON.stringify({ result,
  method: 'Visible Chromium loop, DOM direction keys, wrapped step observes contact bounces; no manual stepping',
  ready_for_1_to_1: false }, null, 2));
if (result.end !== 'won' || !result.completed || result.events.join() !== '0,1' ||
    result.bounces !== 6 || result.frames.some(f => f.input.jump))
  throw Error('Fourth door route failed: ' + JSON.stringify({ end: result.end, cause: result.cause, phase: result.phase }));
console.log({ id: result.id, end: result.end, completed: result.completed, events: result.events,
  bounces: result.bounces, jumpInput: false, images: result.images });
